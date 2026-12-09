import { DEMO_STATE, STORAGE_KEY, makeInitialState } from "./state.js";

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: makeInitialState(), canSave: true, notice: "Демо-настройки готовы. Черновик сохраняется в этом браузере." };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid draft");
    const state = { ...DEMO_STATE, ...parsed };
    for (const key of ["name", "slogan", "sphere", "goal", "audience", "character", "previewText", "style", "palette", "headingFont", "bodyFont", "layout"]) {
      if (typeof state[key] !== "string") state[key] = DEMO_STATE[key];
    }
    if (!Number.isFinite(Number(state.fontSize))) state.fontSize = DEMO_STATE.fontSize;
    if (!Number.isFinite(Number(state.fontWeight))) state.fontWeight = DEMO_STATE.fontWeight;
    state.fontSize = Math.min(130, Math.max(80, Number(state.fontSize)));
    state.fontWeight = Math.min(900, Math.max(400, Number(state.fontWeight)));
    return { state, canSave: true, notice: "Черновик восстановлен из этого браузера." };
  } catch {
    return { state: makeInitialState(), canSave: false, notice: "Не удалось прочитать черновик. Продолжайте работу; изменения не сохранятся." };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, notice: "Черновик сохранён в этом браузере." };
  } catch {
    return { ok: false, notice: "Не удалось сохранить черновик. Продолжайте работу без сохранения." };
  }
}

export function resetSavedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
