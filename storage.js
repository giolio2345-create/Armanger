const PREFIX = "froststream:";
export function readStore(key, fallback) {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
export function writeStore(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (error) { console.warn("Não foi possível salvar no navegador:", error); }
}