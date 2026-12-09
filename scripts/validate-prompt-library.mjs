import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const schema = JSON.parse(await readFile(new URL("../prompt/data/library.schema.json", import.meta.url), "utf8"));

// Validate the JSON Schema keywords used by this registry.
function validate(value, rule, location) {
  if (rule.$ref) validate(value, schema.$defs[rule.$ref.split("/").at(-1)], location);
  for (const requirement of rule.allOf ?? []) validate(value, requirement, location);
  if (rule.type === "string") {
    assert.equal(typeof value, "string", location);
    assert(value.trim().length >= (rule.minLength ?? 0) && value.length <= (rule.maxLength ?? Infinity), location);
    if (rule.pattern) assert(new RegExp(rule.pattern).test(value), `${location}: invalid format`);
  } else if (rule.type === "array") {
    assert(Array.isArray(value) && value.length >= (rule.minItems ?? 0), location);
    value.forEach((item, index) => validate(item, rule.items, `${location}[${index}]`));
  } else if (rule.type === "object") {
    assert(value && typeof value === "object" && !Array.isArray(value), location);
    for (const field of rule.required ?? []) assert(Object.hasOwn(value, field), `${location}.${field}: missing`);
    for (const [field, item] of Object.entries(value)) {
      const property = Object.hasOwn(rule.properties ?? {}, field) ? rule.properties[field] : rule.additionalProperties;
      assert.notEqual(property, false, `${location}.${field}: unexpected field`);
      if (property) validate(item, property, `${location}.${field}`);
    }
  }
}

export function validateLibrary(library) {
  validate(library, schema, "library");
  const ids = new Set();
  for (const section of ["prompts", "skills", "models", "workflows", "docs"]) {
    for (const entry of library[section]) {
      const id = entry.id.toLowerCase();
      assert(!ids.has(id), `Duplicate asset ID: ${entry.id}`);
      ids.add(id);
      for (const source of entry.sources) assert(Object.hasOwn(library.sources, source), `${entry.id}: unknown source ${source}`);
    }
  }
  for (const { url } of Object.values(library.sources)) assert.equal(new URL(url).protocol, "https:");
  for (const prompt of library.prompts) {
    assert(library.models.some(({ id }) => id === prompt.model), `${prompt.id}: unknown model ${prompt.model}`);
    const variableIds = new Set(prompt.variables.map(({ id }) => id));
    assert.equal(variableIds.size, prompt.variables.length, `${prompt.id}: duplicate template variables`);
    for (const text of Object.values(prompt.text)) {
      const tokens = [...text.matchAll(/\{\{([^{}]+)\}\}/g)].map((match) => match[1]);
      assert.deepEqual(new Set(tokens), variableIds, `${prompt.id}: template variables do not match`);
    }
    if (prompt.referencesEn) assert.equal(prompt.references.length, prompt.referencesEn.length, `${prompt.id}: reference translations do not match`);
    if (prompt.output === "rgba-png") {
      const fields = prompt.parameters;
      const background = fields["response_format.background"] ?? fields.background;
      const format = fields["response_format.mime_type"] ?? fields.output_format;
      assert.equal(background, "transparent", `${prompt.id}: native alpha required`);
      assert(["image/png", "png"].includes(format), `${prompt.id}: PNG required for native alpha`);
      assert(Object.values(prompt.text).every((text) => /RGBA/i.test(text)), `${prompt.id}: prompt must request RGBA`);
    }
  }
  for (const workflow of library.workflows) {
    for (const related of workflow.related) {
      assert(library.prompts.some(({ id }) => id === related), `${workflow.id}: unknown prompt ${related}`);
    }
  }
  return ids;
}
