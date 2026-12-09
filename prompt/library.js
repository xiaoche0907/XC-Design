import { filterEntries, groupModels, renderTemplate } from "./prompt-data.js";

const byId = (id) => document.getElementById(id);
const tabs = byId("library-tabs");
const query = byId("resource-search");
const category = byId("category-filter");
const modelPicker = byId("model-filter");
const modelTrigger = modelPicker.querySelector("summary");
const modelOptions = byId("model-options");
const modelSelection = byId("model-selection");
const favoritesOnly = byId("favorites-filter");
const list = byId("resource-list");
const dialog = byId("resource-dialog");
const detail = byId("resource-detail");
const closeDetail = byId("resource-close");
const resultStatus = byId("result-status");
const storageKey = "xc-prompt-library-v1";
const plates = {
  "主体分割": "cutout", "商业精修": "retouch", "服装创作": "form", "摄影与场景": "lens",
  "产品摄影": "form", "商业摄影": "form", "图像编辑": "retouch", "角色一致性": "lens",
  "视觉设计": "composition", "图像生成": "composition", "艺术创作": "composition", "空间设计": "form",
  "高级模型玩法": "layers", "图像模型": "layers", "创作流程": "layers", "官方文档": "composition", "官方规范": "composition"
};

let library;
let modelGroups;
let activeFamily = "";
let section = "prompts";
let selectionVersion = 0;
let galleryNeedsRefresh = false;
let drafts = {};
let favorites = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.drafts && typeof saved.drafts === "object") drafts = saved.drafts;
  if (Array.isArray(saved?.favorites)) favorites = new Set(saved.favorites);
} catch {
  // The library still works when browser storage is unavailable.
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ drafts, favorites: [...favorites] }));
    return true;
  } catch {
    return false;
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, handler, className) {
  const node = element("button", label, className);
  node.type = "button";
  node.addEventListener("click", handler);
  return node;
}

function options(select, all, items) {
  select.replaceChildren(new Option(all, ""), ...items.map(([id, title]) => new Option(title, id)));
}

function modelName(id) {
  return library.models.find((entry) => entry.id === id)?.title || id;
}

function modelIcon(family) {
  if (family?.icon) {
    const icon = element("img", undefined, "prompt-model-icon");
    icon.src = new URL(`assets/model-icons/${family.icon}.svg`, import.meta.url).href;
    icon.alt = "";
    icon.width = 18;
    icon.height = 18;
    return icon;
  }
  const icon = element("span", undefined, "prompt-model-icon prompt-model-icon-all");
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function modelBadge(group, text) {
  const badge = element("span", undefined, "prompt-model-badge");
  badge.append(modelIcon(group), element("span", text));
  return badge;
}

function selectFamily(id) {
  activeFamily = id;
  const family = modelGroups.families.find((entry) => entry.id === id);
  modelSelection.replaceChildren(modelBadge(family, family?.title ?? "全部模型"));
  modelOptions.querySelectorAll("button").forEach((option) => {
    option.setAttribute("aria-pressed", String(option.dataset.family === id));
  });
}

function renderModelOptions() {
  modelOptions.replaceChildren(...[null, ...modelGroups.families].map((family) => {
    const option = button(undefined, () => {
      selectFamily(option.dataset.family);
      modelPicker.open = false;
      modelTrigger.focus({ preventScroll: true });
      renderResults();
    });
    option.dataset.family = family?.id ?? "";
    option.append(modelBadge(family, family?.title ?? "全部模型"));
    return option;
  }));
}

function positionModelOptions() {
  if (!modelPicker.open) return;
  const bounds = modelTrigger.getBoundingClientRect();
  const above = bounds.top - document.querySelector(".prompt-nav").getBoundingClientRect().bottom - 12;
  const below = window.innerHeight - bounds.bottom - 12;
  const openAbove = below < modelOptions.scrollHeight && above > below;
  modelPicker.dataset.placement = openAbove ? "above" : "below";
  modelOptions.style.setProperty("--prompt-menu-height", `${Math.max(84, openAbove ? above : below)}px`);
}

function sectionEntries() {
  return section === "models" ? modelGroups.families : library[section];
}

function changeSection(next, family = "") {
  section = next;
  query.value = "";
  favoritesOnly.checked = false;
  const categories = [...new Set(sectionEntries().map((entry) => entry.category))];
  options(category, "全部任务", categories.map((name) => [name, name]));
  selectFamily(family);
  modelPicker.open = false;
  const isPrompt = section === "prompts";
  byId("model-control").hidden = !isPrompt;
  byId("favorites-control").hidden = !isPrompt;
  tabs.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.section === section)));
  renderResults();
}

function openDetail(entry, resourceSection) {
  renderDetail(entry, resourceSection);
  if (dialog.open) closeDetail.focus({ preventScroll: true });
  else dialog.showModal();
  dialog.scrollTop = 0;
}

function renderResults() {
  const entries = filterEntries(sectionEntries(), {
    query: query.value, category: category.value, family: activeFamily, favoritesOnly: favoritesOnly.checked
  }, favorites, modelName, (id) => modelGroups.byVersion.get(id));

  resultStatus.textContent = entries.length ? `${entries.length} 项资源` : "没有匹配的资源。试试其他关键词或清除筛选。";
  list.hidden = !entries.length;
  list.replaceChildren(...entries.map((entry) => {
    const row = element("li");
    const card = button(undefined, () => openDetail(entry, section), "prompt-card");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", [entry.title, entry.category, entry.model && modelName(entry.model)].filter(Boolean).join("，"));

    const plate = element("span", undefined, "prompt-card-plate");
    plate.dataset.design = plates[entry.category] ?? "composition";
    plate.setAttribute("aria-hidden", "true");
    const art = element("span", undefined, "prompt-card-art");
    plate.append(element("span", entry.category, "prompt-card-category"), art);

    const caption = element("span", undefined, "prompt-card-caption");
    const isFamily = section === "models";
    const preview = entry.text ? renderTemplate(entry.text.zh, new Map(entry.variables.map(({ id, zh }) => [id, zh])))
      : isFamily ? entry.capabilities.join(" / ") : entry.description;
    caption.append(element("strong", entry.title), element("span", preview, "prompt-card-preview"));
    const footer = element("span", undefined, "prompt-card-footer");
    const arrow = element("span", "↗", "prompt-card-arrow");
    arrow.setAttribute("aria-hidden", "true");
    const attribution = isFamily ? modelBadge(entry, entry.provider)
      : entry.model ? modelBadge(modelGroups.byVersion.get(entry.model), modelName(entry.model)) : element("span", entry.status);
    footer.append(attribution, arrow);
    card.append(plate, caption, footer);
    row.append(card);
    return row;
  }));
}

function link(label, href) {
  const node = element("a", label);
  node.href = href;
  return node;
}

function metadata(values) {
  const description = element("dl");
  for (const [label, value] of Object.entries(values)) {
    const row = element("div");
    const definition = element("dd");
    definition.append(value);
    row.append(element("dt", label), definition);
    description.append(row);
  }
  return description;
}

function labeledList(title, values, ordered = false) {
  const group = element("section");
  const items = element(ordered ? "ol" : "ul");
  items.append(...values.map((value) => element("li", value)));
  group.append(element("h3", title), items);
  return group;
}

function renderDetail(entry, resourceSection) {
  const version = ++selectionVersion;
  detail.replaceChildren();
  const title = element("h2", entry.title);
  title.id = "resource-title";
  detail.append(element("p", `${entry.english.toUpperCase()} / ${entry.category}`, "prompt-meta"), title);
  if (entry.description) detail.append(element("p", entry.description));
  if (entry.status) detail.append(element("p", `${entry.status} · ${entry.version} · ${entry.license}`, "prompt-meta"));

  if (resourceSection === "prompts") {
    const references = labeledList("参考图顺序", entry.references, true);
    const updateReferences = (language) => {
      const descriptions = language === "en" && entry.referencesEn ? entry.referencesEn : entry.references;
      references.querySelector("ol").replaceChildren(...descriptions.map((text) => element("li", text)));
    };
    detail.append(metadata({ "提示词 ID": entry.id, "适用模型": modelBadge(modelGroups.byVersion.get(entry.model), modelName(entry.model)) }));
    renderEditor(entry, updateReferences);
    detail.append(references, element("h3", "调用参数"), metadata(entry.parameters),
      element("h3", "使用限制"), element("p", entry.limits));
    if (entry.evaluation) detail.append(labeledList("实测验收项", entry.evaluation));
    detail.append(labeledList("版本记录", entry.history));
  } else if (resourceSection === "skills") {
    renderSkill(entry, version);
  } else if (resourceSection === "models") {
    detail.append(metadata({ "厂商": modelBadge(entry, entry.provider), "兼容任务": entry.capabilities.join("、") }));
    if (library.prompts.some((prompt) => modelGroups.byVersion.get(prompt.model)?.id === entry.id)) {
      const actions = element("div", undefined, "prompt-actions");
      actions.append(button("浏览该系列提示词 ↗", () => {
        dialog.close();
        changeSection("prompts", entry.id);
        byId("library").scrollIntoView({ block: "start", behavior: "instant" });
        modelTrigger.focus({ preventScroll: true });
      }, "prompt-primary"));
      detail.append(actions);
    }
  } else if (resourceSection === "workflows") {
    detail.append(labeledList("操作步骤", entry.steps, true));
    renderRelated(library.prompts.filter((prompt) => entry.related.includes(prompt.id)));
  }

  const sources = element("ul");
  for (const sourceId of entry.sources) {
    const source = library.sources[sourceId];
    if (!source) continue;
    const item = element("li");
    item.append(link(`${source.title} ↗`, source.url));
    sources.append(item);
  }
  detail.append(element("h3", "参考来源"), sources);
}

function renderRelated(entries) {
  if (!entries.length) return;
  const related = element("div", undefined, "prompt-actions");
  related.append(...entries.map((entry) => button(entry.title, () => openDetail(entry, "prompts"))));
  detail.append(element("h3", "关联提示词"), related);
}

function renderEditor(entry, updateReferences) {
  const editor = element("div", undefined, "prompt-editor");
  const languageLabel = element("label", "语言");
  const language = element("select");
  language.append(new Option("中文", "zh"), new Option("English", "en"));
  languageLabel.append(language);
  const fields = element("fieldset", undefined, "prompt-variables");
  fields.append(element("legend", "模板变量"));
  const inputs = entry.variables.map((variable) => {
    const label = element("label", variable.label);
    const input = element("input");
    input.type = "text";
    label.append(input);
    fields.append(label);
    return input;
  });
  const textLabel = element("label", "编辑提示词");
  const text = element("textarea");
  text.rows = 6;
  textLabel.append(text);
  const feedback = element("p", "", "prompt-live");
  feedback.setAttribute("role", "status");

  const applyVariables = () => {
    const values = new Map(entry.variables.map(({ id }, index) => [id, inputs[index].value]));
    text.value = renderTemplate(entry.text[language.value], values);
  };
  const draftKey = () => `${entry.id}:${language.value}`;
  const load = () => {
    const draft = drafts[draftKey()];
    entry.variables.forEach((variable, index) => { inputs[index].value = draft?.values?.[index] ?? variable[language.value]; });
    text.lang = language.value === "zh" ? "zh-CN" : "en";
    if (typeof draft?.text === "string") text.value = draft.text;
    else applyVariables();
    updateReferences(language.value);
    feedback.textContent = "";
  };
  const persistDraft = () => {
    drafts[draftKey()] = { text: text.value, values: inputs.map(({ value }) => value) };
    if (!save()) feedback.textContent = "浏览器无法保存这次编辑。";
  };
  text.addEventListener("input", persistDraft);
  language.addEventListener("change", load);

  const actions = element("div", undefined, "prompt-actions");
  const copy = button("复制提示词", async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      feedback.textContent = "已复制提示词。";
    } catch {
      text.focus();
      text.select();
      feedback.textContent = "已选中提示词，可使用浏览器的复制命令。";
    }
  }, "prompt-primary");
  const favorite = button(favorites.has(entry.id) ? "已收藏" : "收藏", () => {
    if (favorites.has(entry.id)) favorites.delete(entry.id);
    else favorites.add(entry.id);
    favorite.textContent = favorites.has(entry.id) ? "已收藏" : "收藏";
    favorite.setAttribute("aria-pressed", String(favorites.has(entry.id)));
    const saved = save();
    if (favoritesOnly.checked) galleryNeedsRefresh = true;
    feedback.textContent = saved ? (favorites.has(entry.id) ? "已收藏。" : "已取消收藏。") : "浏览器无法保存收藏。";
  });
  favorite.setAttribute("aria-pressed", String(favorites.has(entry.id)));
  fields.append(button("应用变量到模板", () => {
    applyVariables();
    feedback.textContent = "已使用当前变量生成提示词。";
    persistDraft();
  }));
  actions.append(copy, favorite);
  editor.append(languageLabel);
  if (inputs.length) editor.append(fields);
  editor.append(textLabel, actions, feedback);
  detail.append(editor);
  load();
}

function renderMarkdown(container, markdown) {
  let items;
  for (const line of markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").split(/\r?\n/)) {
    if (line.startsWith("- ")) {
      if (!items) {
        items = element("ul");
        container.append(items);
      }
      items.append(element("li", line.slice(2)));
      continue;
    }
    items = undefined;
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) container.append(element("h3", heading[1]));
    else if (line.trim()) container.append(element("p", line));
  }
}

async function renderSkill(entry, version) {
  const base = `skills/${entry.id}`;
  const download = link("下载 ZIP ↓", `${base}.zip`);
  download.download = "";
  const files = element("div", undefined, "prompt-actions");
  files.append(download, link("SKILL.md", `${base}/SKILL.md`), link("LICENSE.txt", `${base}/LICENSE.txt`));
  const preview = element("section");
  preview.append(element("p", "正在载入 SKILL.md…"));
  detail.append(metadata({ "兼容性": entry.compatibility, "安装": entry.install }), element("h3", "技能文件"), files, preview);
  try {
    const response = await fetch(`${base}/SKILL.md`);
    if (!response.ok) throw new Error("Markdown request failed");
    const markdown = await response.text();
    if (version !== selectionVersion) return;
    preview.replaceChildren();
    renderMarkdown(preview, markdown);
  } catch {
    if (version === selectionVersion) preview.replaceChildren(element("p", "预览加载失败，可以通过 SKILL.md 链接查看原文件。"));
  }
}

async function loadLibrary() {
  resultStatus.textContent = "正在载入资源…";
  try {
    const response = await fetch(new URL("data/library.json", import.meta.url));
    if (!response.ok) throw new Error("Library request failed");
    library = await response.json();
    library.prompts = library.prompts.filter(({ status }) => status !== "retired");
    modelGroups = groupModels(library.models);
    renderModelOptions();
    for (const key of ["prompts", "skills"]) {
      byId(`summary-${key}`).textContent = String(library[key].length).padStart(2, "0");
    }
    byId("summary-models").textContent = String(modelGroups.families.length).padStart(2, "0");
    changeSection(section);
    byId("archive-summary").hidden = false;
    tabs.hidden = false;
    byId("library-filters").hidden = false;
  } catch {
    resultStatus.textContent = "资源加载失败。 ";
    resultStatus.append(button("重试", loadLibrary));
  }
}

tabs.querySelectorAll("button").forEach((item) => item.addEventListener("click", () => changeSection(item.dataset.section)));
query.addEventListener("input", () => renderResults());
for (const control of [category, favoritesOnly]) control.addEventListener("change", () => renderResults());
modelPicker.addEventListener("toggle", positionModelOptions);
window.addEventListener("resize", positionModelOptions, { passive: true });
window.addEventListener("scroll", positionModelOptions, { passive: true });
modelPicker.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modelPicker.open) {
    event.preventDefault();
    modelPicker.open = false;
    modelTrigger.focus();
    return;
  }
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const choices = [...modelOptions.querySelectorAll("button")];
  if (!choices.length) return;
  event.preventDefault();
  modelPicker.open = true;
  positionModelOptions();
  const index = choices.indexOf(document.activeElement);
  const current = choices.findIndex((choice) => choice.dataset.family === activeFamily);
  const offset = event.key === "ArrowDown" ? 1 : -1;
  const next = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1
    : index < 0 ? Math.max(0, current) : (index + offset + choices.length) % choices.length;
  choices[next].focus();
});
modelPicker.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !modelPicker.contains(event.relatedTarget)) modelPicker.open = false;
});
document.addEventListener("click", (event) => {
  if (!modelPicker.contains(event.target)) modelPicker.open = false;
});
closeDetail.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  selectionVersion++;
  if (!galleryNeedsRefresh) return;
  galleryNeedsRefresh = false;
  const focusedCard = document.activeElement;
  const index = [...list.querySelectorAll("button")].indexOf(focusedCard);
  renderResults();
  const cards = list.querySelectorAll("button");
  (cards[Math.min(index, cards.length - 1)] ?? favoritesOnly).focus({ preventScroll: true });
});
loadLibrary();
