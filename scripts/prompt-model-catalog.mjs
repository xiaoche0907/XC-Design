export const sources = {
  "gemini-native-alpha": { title: "Google · 原生 Alpha 透明输出", url: "https://aistudio.google.com/docs/image-generation#native-alpha-transparency" },
  "gemini-segmentation": { title: "Google · 主体分割", url: "https://aistudio.google.com/docs/image-generation#object-segmentation" },
  "gemini-layers": { title: "Google · 海报图层拆解", url: "https://aistudio.google.com/docs/image-generation#decompose-poster-layers" },
  "gemini-depth": { title: "Google · 单目深度与可视化", url: "https://aistudio.google.com/docs/image-generation#promptable-dense-visual-perception" },
  "gemini-normals": { title: "Google · 相机空间表面法线", url: "https://aistudio.google.com/docs/image-generation#surface-normals" },
  "gemini-nb3": { title: "Google · Nano Banana 3", url: "https://aistudio.google.com/docs/models/gemini-nano-banana-3" },
  "gemini-nb21": { title: "Google · Nano Banana 2.1", url: "https://aistudio.google.com/docs/models/gemini-nano-banana-2.1" },
  "gemini-nbpro": { title: "Google · Nano Banana Pro", url: "https://aistudio.google.com/docs/models/gemini-3-pro-image" },
  "openai-flare": { title: "OpenAI · GPT-Image-2.6 Flare", url: "https://developers.openai.com/api/docs/models/gpt-image-2.6-flare" },
  "openai-sunburst": { title: "OpenAI · GPT-Image-2.6 Sunburst", url: "https://developers.openai.com/api/docs/models/gpt-image-2.6-sunburst" },
  "bfl-flux2": { title: "Black Forest Labs · FLUX.2 提示词指南", url: "https://docs.bfl.ai/guides/prompting_guide_flux2" },
  "bfl-endpoints": { title: "Black Forest Labs · API 端点与字段", url: "https://github.com/black-forest-labs/skills/blob/master/skills/bfl-api/references/endpoints.md" },
  "midjourney-versions": { title: "Midjourney · 版本与能力", url: "https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version" },
  "midjourney-parameters": { title: "Midjourney · 指令参数", url: "https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List" },
  "ark-seed45": { title: "火山引擎 · Seedream 4.5 发布记录", url: "https://docs.volcengine.com/docs/ark/model-release-announcement-2025?lang=en" },
  "ark-seed55": { title: "火山引擎 · Seedream 5.5 与透明输出", url: "https://docs.volcengine.com/docs/ark/seedream-5-5?lang=zh" },
  "ark-image-api": { title: "火山引擎 · 图像生成 API", url: "https://docs.volcengine.com/docs/ark/image-generation-api?lang=zh&redirect=1" },
  "ark-seed-guide": { title: "火山引擎 · Seedream 4.0–5.0 提示词指南", url: "https://docs.volcengine.com/docs/ark/seedream-4-0-5-0-prompt-guide?lang=en" }
};

const imageTasks = ["图像生成", "图像编辑"];
const gemini = (id, title, version, source, description, capabilities = imageTasks) => ({
  id, title, version, provider: "Google", apiModelId: id, license: "Gemini API 服务条款", description, capabilities,
  sources: [source, "gemini-images"], channel: "Gemini Interactions API v1beta",
  parameters: { "端点": "POST /v1beta/interactions", model: id, "response_format.type": "image" }
});
const openai = (id, title, source, description) => ({
  id, title, version: "2.6", provider: "OpenAI", apiModelId: id, license: "OpenAI 服务条款", description,
  capabilities: [...imageTasks, "标注辅助编辑"], sources: [source, "openai-images"], channel: "OpenAI Images API",
  parameters: { model: id }
});
const flux = (id, title, description) => ({
  id, title, version: "2", provider: "Black Forest Labs", license: "Black Forest Labs API 服务条款", description,
  capabilities: [...imageTasks, "多参考图"], sources: ["bfl-flux2", "bfl-endpoints"], channel: `POST /v1/${id} · BFL API`,
  parameters: { "端点": `POST /v1/${id}` }
});
const seedream = (id, title, version, source, description, capabilities = imageTasks) => ({
  id, title, version, provider: "ByteDance", apiModelId: id, license: "火山引擎 API 服务条款", description, capabilities,
  sources: [source, "ark-image-api"], channel: "火山方舟 Images API",
  parameters: { "端点": "POST /api/v3/images/generations", model: id }
});

export const models = {
  nb3: gemini("gemini-nano-banana-3", "Nano Banana 3", "3", "gemini-nb3", "支持原生透明 PNG、可提示的主体分割、图层拆解与稠密视觉预测。", [...imageTasks, "原生 Alpha", "主体分割", "图层拆解", "稠密视觉预测"]),
  nb21: gemini("gemini-nano-banana-2.1", "Nano Banana 2.1", "2.1", "gemini-nb21", "适合高频生成及多轮图像编辑。"),
  nbpro: gemini("gemini-3-pro-image", "Nano Banana Pro", "3 Pro", "gemini-nbpro", "用于复杂指令、品牌一致性与多参考图编辑。"),
  gptflare: openai("gpt-image-2.6-flare", "GPT-Image-2.6 Flare", "openai-flare", "适合快速迭代、图像生成和带标注的局部编辑。"),
  gptsun: openai("gpt-image-2.6-sunburst", "GPT-Image-2.6 Sunburst", "openai-sunburst", "适合需要控制画面细节、排版和局部编辑的任务。"),
  flux: flux("flux-2-pro", "FLUX.2 Pro", "支持图像生成、编辑和多参考图，使用正向描述。"),
  fluxmax: flux("flux-2-max", "FLUX.2 Max", "FLUX.2 系列图像模型，适用于细节密集和多参考图任务。"),
  mj81: {
    id: "midjourney-v8.1", title: "Midjourney V8.1", version: "8.1", provider: "Midjourney", license: "Midjourney 服务条款",
    description: "通过 --v 8.1 选用的历史版本，适用于这批文生图模板。", status: "历史版本",
    capabilities: ["图像生成", "Raw 模式"], sources: ["midjourney-versions", "midjourney-parameters"], channel: "Midjourney Imagine",
    parameters: { "使用入口": "Midjourney Imagine", "版本指令": "--v 8.1" }
  },
  seed45: seedream("doubao-seedream-4-5-251128", "Seedream 4.5", "4.5", "ark-seed45", "支持参考图编辑和多图输入，常用于商品与视觉设计场景。"),
  seed55: seedream("doubao-seedream-5-5-261028", "Seedream 5.5", "5.5", "ark-seed55", "支持多轮编辑、图层拆解和原生 RGBA 图像输出。", [...imageTasks, "原生 Alpha", "图层拆解"])
};

export const sourceAliases = {
  google: "gemini-images", alpha: "gemini-segmentation", openai: "openai-images", flux: "bfl-flux2",
  mj: "midjourney-parameters", mjversion: "midjourney-versions", seed: "ark-seed-guide", seedapi: "ark-image-api"
};
