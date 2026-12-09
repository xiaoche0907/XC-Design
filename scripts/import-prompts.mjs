import assert from "node:assert/strict";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { models, sourceAliases, sources } from "./prompt-model-catalog.mjs";
import { validateLibrary } from "./validate-prompt-library.mjs";

const libraryPath = new URL("../prompt/data/library.json", import.meta.url);
const readJson = async (path) => JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/, ""));

function flattenParameters(value, prefix = "") {
  return Object.fromEntries(Object.entries(value).flatMap(([field, setting]) => {
    const name = prefix ? `${prefix}.${field}` : field;
    if (setting === null) return [];
    if (typeof setting === "object" && !Array.isArray(setting)) return Object.entries(flattenParameters(setting, name));
    return [[name, typeof setting === "string" ? setting : JSON.stringify(setting)]];
  }));
}

function adaptPrompt(row, model) {
  assert.equal(row.provider, model.provider, `${row.id}: provider does not match the verified model`);
  assert(!row.apiModelId || row.apiModelId === model.apiModelId, `${row.id}: API model ID does not match the verified model`);
  const inputs = [...row.inputs].sort((a, b) => a.order - b.order);
  assert(inputs.every(({ order, role, description, descriptionEn }, index) =>
    order === index + 1 && role && description && descriptionEn), `${row.id}: reference images need contiguous ordering, roles and translations`);
  const references = inputs.map(({ description }) => description.replace(/^图\s*\d+\s*[：:·]\s*/, ""));
  const referencesEn = inputs.map(({ descriptionEn }) => descriptionEn.replace(/^image\s*\d+\s*[:·]\s*/i, ""));

  const sourceIds = [...row.sourceRefs.map((id) => Object.hasOwn(sourceAliases, id) ? sourceAliases[id] : id), ...model.sources];
  const parameters = { ...flattenParameters(row.parameters ?? {}), ...model.parameters };
  if (model.provider === "OpenAI") parameters["端点"] = inputs.length ? "POST /v1/images/edits" : "POST /v1/images/generations";
  if (inputs.some(({ role }) => role === "markup")) {
    assert.equal(model.provider, "OpenAI", `${row.id}: unsupported markup model`);
    parameters.markup = "图 2 · 以独立透明 PNG 文件传入";
  }
  if (model.provider === "Black Forest Labs") {
    inputs.forEach(({ order }) => { parameters[order === 1 ? "input_image" : `input_image_${order}`] = `图 ${order}`; });
  }
  if (model.provider === "Midjourney") {
    const suffix = (text) => text.match(/\s--.*$/)?.[0].trim();
    const flags = suffix(row.prompt.en);
    assert(flags && flags === suffix(row.prompt.zh) && /--v 8\.1$/.test(flags), `${row.id}: inconsistent V8.1 flags`);
    parameters["提示词后缀"] = flags;
    delete parameters["版本指令"];
  }
  if (model.provider === "ByteDance" && inputs.length) parameters.image = inputs.length === 1 ? "图 1" : "按参考图顺序传入数组";

  const alpha = row.category === "seg" || row.output === "rgba-png" || row.id === "XC-ADV-004";
  if (alpha) {
    if (model.id === "gemini-nano-banana-3") {
      Object.assign(parameters, { "response_format.background": "transparent", "response_format.mime_type": "image/png" });
      sourceIds.push("gemini-native-alpha");
      if (row.category === "seg") sourceIds.push("gemini-segmentation");
    } else if (model.id === "doubao-seedream-5-5-261028") {
      Object.assign(parameters, { background: "transparent", output_format: "png", size: parameters.size ?? "2K" });
    } else {
      throw new Error(`${row.id}: native RGBA output has not been configured for ${model.id}`);
    }
  }
  if (parameters["端点"]) delete parameters.endpoint;
  if (["XC-ADV-001", "XC-ADV-002", "XC-ADV-003"].includes(row.id)) {
    assert.equal(model.id, "gemini-nano-banana-3", `${row.id}: expected the verified Nano Banana 3 model`);
    Object.assign(parameters, { "generation_config.thinking_level": "high", "response_format.mime_type": "image/png", "response_format.image_size": "2K" });
    if (row.id === "XC-ADV-001") { parameters["response_format.background"] = "auto"; sourceIds.push("gemini-layers"); }
    if (row.id === "XC-ADV-002") sourceIds.push("gemini-depth");
    if (row.id === "XC-ADV-003") sourceIds.push("gemini-normals");
  }
  const key = `${row.id}: untested import requires pending review and empty test references and examples`;
  assert(row.testStatus === "untested" && row.reviewStatus === "pending_review" && row.testRefs?.length === 0 && row.examples?.length === 0, key);

  return {
    id: row.id, title: row.title, english: row.titleEn, category: row.categoryLabel, description: row.description, tags: row.tags,
    model: model.id, version: row.version, license: row.license ?? "许可证待确认", status: "待生图实测", sources: [...new Set(sourceIds)],
    references: references.length ? references : ["无需参考图。"], referencesEn: referencesEn.length ? referencesEn : ["No reference image required."],
    parameters,
    variables: row.variables.map((variable) => {
      assert.equal(variable.type, "text", `${row.id}: unsupported variable type`);
      return { id: variable.name, label: variable.label, zh: variable.default, en: variable.defaultEn };
    }),
    text: row.prompt, limits: row.limitations, evaluation: row.evaluation, author: row.author, reviewStatus: row.reviewStatus,
    documentationCheckedAt: row.documentationCheckedAt, ...(alpha ? { output: "rgba-png" } : {}),
    history: [`${row.version} · 导入种子资源包，待生图实测`]
  };
}

function compareVersions(a, b) {
  const older = b.split(".").map(Number);
  for (const [index, segment] of a.split(".").map(Number).entries()) {
    if (segment !== older[index]) return segment - older[index];
  }
  return 0;
}

export function importPrompts(library, input) {
  const rows = Array.isArray(input) ? input : input?.prompts;
  assert(Array.isArray(rows) && rows.length, "Expected a non-empty prompt array or a prompts field");
  const result = structuredClone(library);
  const report = { added: 0, updated: 0, duplicates: 0, skippedOlder: 0, modelsAdded: 0, modelsUpdated: 0, sourcesAdded: 0 };
  const additions = [];

  for (const row of rows) {
    assert.match(row.id, /^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/);
    assert.match(row.version, /^\d+\.\d+\.\d+$/, `${row.id}: semantic version required`);
    assert(Object.hasOwn(models, row.modelRef), `${row.id}: unregistered model ${row.modelRef}`);
    const model = models[row.modelRef];
    const incoming = adaptPrompt(row, model);
    const existing = result.prompts.find((entry) => entry.id.toLowerCase() === incoming.id.toLowerCase());
    const added = additions.find((entry) => entry.id.toLowerCase() === incoming.id.toLowerCase());
    assert(!existing || existing.id === incoming.id, `ID casing conflict: ${row.id}`);
    assert(!added || added.id === incoming.id, `ID casing conflict: ${row.id}`);
    const prior = existing ?? added;
    const payload = (entry) => { const { history, ...fields } = entry; return fields; };
    if (!prior) {
      additions.push(incoming);
      report.added++;
    } else {
      const versionOrder = compareVersions(incoming.version, prior.version);
      if (versionOrder < 0) { report.skippedOlder++; continue; }
      if (versionOrder === 0) {
        assert(isDeepStrictEqual(payload(prior), payload(incoming)), `${row.id}: same version contains different data`);
        report.duplicates++;
      } else {
        assert.equal(incoming.model, prior.model, `${row.id}: changed model requires a new prompt ID`);
        Object.assign(prior, incoming, { history: [...new Set([...prior.history, ...incoming.history])] });
        report.updated++;
      }
    }
    for (const id of incoming.sources) {
      if (!Object.hasOwn(result.sources, id)) {
        assert(Object.hasOwn(sources, id), `${row.id}: unknown source ${id}`);
        result.sources[id] = sources[id];
        report.sourcesAdded++;
      }
    }
    const { parameters, ...profile } = model;
    if (!result.models.some(({ id }) => id === profile.id)) {
      result.models.push({ ...profile, english: profile.title, category: "图像模型", status: profile.status ?? "官方条目", tags: [profile.provider, ...profile.capabilities] });
      report.modelsAdded++;
    }
  }

  result.prompts.unshift(...additions);
  const legacyModel = result.models.find(({ id }) => id === "gpt-image-1.5");
  if (legacyModel?.status === "官方条目" && result.models.some(({ id }) => id === "gpt-image-2.6-flare")) {
    legacyModel.status = "历史版本";
    report.modelsUpdated++;
  }
  validateLibrary(result);
  return { library: result, report };
}

const [inputPath, flag] = process.argv.slice(2);
assert(inputPath && (!flag || flag === "--dry-run") && process.argv.length <= 4, "Usage: npm run import:prompts -- <prompts.json> [--dry-run]");
const original = await readJson(libraryPath);
const { library, report } = importPrompts(original, await readJson(inputPath));
if (flag !== "--dry-run" && !isDeepStrictEqual(library, original)) {
  const staging = new URL(`library.json.${process.pid}.tmp`, libraryPath);
  try {
    await writeFile(staging, `${JSON.stringify(library, null, 2)}\n`, { flag: "wx" });
    assert(isDeepStrictEqual(await readJson(libraryPath), original), "The library changed during import. Rerun the import.");
    await rename(staging, libraryPath);
  } finally {
    await rm(staging, { force: true });
  }
}
console.log(JSON.stringify({ ...report, prompts: library.prompts.length, models: library.models.length, dryRun: flag === "--dry-run" }));
