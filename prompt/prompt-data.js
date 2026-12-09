const familyProfiles = {
  Google: { id: "nano-banana", title: "Nano Banana", sources: ["gemini-images"] },
  OpenAI: { id: "gpt-image", title: "GPT Image", sources: ["openai-images"] },
  "Black Forest Labs": { id: "flux", title: "FLUX", sources: ["bfl-flux2", "bfl-endpoints"] },
  Midjourney: { id: "midjourney", title: "Midjourney", sources: ["midjourney-versions", "midjourney-parameters"] },
  ByteDance: { id: "seedream", title: "Seedream", sources: ["ark-image-api"] }
};

export function groupModels(models) {
  const families = new Map();
  const byVersion = new Map();
  for (const version of models) {
    const profile = Object.hasOwn(familyProfiles, version.provider) ? familyProfiles[version.provider] : null;
    const id = profile?.id ?? `provider:${version.provider}`;
    if (!families.has(id)) {
      const title = profile?.title ?? version.provider;
      families.set(id, {
        id, title, english: title, provider: version.provider, category: "图像模型", icon: profile?.id,
        tags: [], capabilities: [], sources: [...(profile?.sources ?? [])]
      });
    }
    const family = families.get(id);
    if (!profile) family.sources = [...new Set([...family.sources, ...version.sources])];
    family.capabilities = [...new Set([...family.capabilities, ...(version.capabilities ?? version.tags.slice(1))])];
    family.tags = [...new Set([version.provider, ...family.tags, version.title, version.id, ...version.tags])];
    byVersion.set(version.id, family);
  }
  const order = Object.values(familyProfiles).map(({ id }) => id);
  return {
    families: [...order.map((id) => families.get(id)).filter(Boolean), ...[...families.values()].filter(({ icon }) => !icon)],
    byVersion
  };
}

export function filterEntries(entries, { query, category, model, family, favoritesOnly }, favorites, modelName, modelFamily) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (category && entry.category !== category) return false;
    if (model && entry.model !== model) return false;
    if (family && modelFamily(entry.model)?.id !== family) return false;
    if (favoritesOnly && !favorites.has(entry.id)) return false;
    if (!terms.length) return true;
    const text = [entry.title, entry.english, entry.id, entry.description, entry.category, ...entry.tags,
      entry.model, entry.model && modelName(entry.model), entry.model && modelFamily?.(entry.model)?.title].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function renderTemplate(template, values) {
  return template.replace(/\{\{([a-z][a-z0-9-]*)\}\}/g, (part, id) => values.get(id) ?? part);
}
