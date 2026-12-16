const BUILTIN_MANIFESTS = ["/addons/public-domain.json", "/addons/trailers.json"];

export async function loadBuiltinAddons() {
  const results = await Promise.allSettled(BUILTIN_MANIFESTS.map(async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Falha ao carregar ${url}: HTTP ${response.status}`);
    return validateManifest(await response.json(), url);
  }));

  const loaded = results
    .filter((result) => result.status === "fulfilled")
    .map((result) => ({ ...result.value, enabled: true, builtin: true }));
  const failed = results.filter((result) => result.status === "rejected");
  if (failed.length) console.warn("Alguns add-ons internos não foram carregados:", failed.map((item) => item.reason));
  return loaded;
}

export function validateManifest(data, sourceUrl = "") {
  if (!data || typeof data.id !== "string" || typeof data.name !== "string" || !Array.isArray(data.catalogs)) {
    throw new Error("Manifesto inválido: informe id, name e catalogs[].");
  }
  for (const catalog of data.catalogs) {
    if (!Array.isArray(catalog.items)) throw new Error(`Catálogo inválido em ${data.name}: items deve ser uma lista.`);
  }
  return { ...data, sourceUrl };
}

export async function loadAddonFromUrl(url) {
  const cleanUrl = url.trim();
  if (!/^https?:\/\//i.test(cleanUrl)) throw new Error("Use uma URL http:// ou https:// válida.");
  const response = await fetch(cleanUrl);
  if (!response.ok) throw new Error(`O servidor respondeu com HTTP ${response.status}.`);
  return { ...validateManifest(await response.json(), cleanUrl), enabled: true, builtin: false };
}

export function collectAddonItems(addons) {
  const items = [];
  for (const addon of addons.filter((entry) => entry.enabled)) {
    for (const catalog of addon.catalogs || []) {
      for (const item of catalog.items || []) {
        items.push({ ...item, addonId: addon.id, addonName: addon.name });
      }
    }
  }
  return items;
}