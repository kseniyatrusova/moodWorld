import { DEMO_STATE } from "./state.js";
import { getStyleOptions, STYLE_OPTIONS } from "./styles.js";
import { loadState, resetSavedState, saveState } from "./storage.js";
import * as gothicEffects from "./effects/gothic.js";
import * as neoEffects from "./effects/neo.js";
import * as cyberpunkEffects from "./effects/cyberpunk.js";

const effects = { gothic: gothicEffects, neo: neoEffects, cyberpunk: cyberpunkEffects };
const { state, canSave: initialCanSave, notice: initialNotice } = loadState();
let canSave = initialCanSave;
let activeEffects = null;
let saveNotice = initialNotice;

const briefForm = document.querySelector("#brief-form");
const builderForm = document.querySelector("#builder-form");
const saveStatus = document.querySelector("#save-status");
const styleSelect = document.querySelector("#style-select");
const paletteSelect = document.querySelector("#palette-select");
const headingFontSelect = document.querySelector("#heading-font-select");
const bodyFontSelect = document.querySelector("#body-font-select");
const layoutSelect = document.querySelector("#layout-select");

fillSelect(styleSelect, Object.entries(STYLE_OPTIONS).map(([id, options]) => ({ id, name: options.label })), state.style);

function fillSelect(select, items, selectedId) {
  select.replaceChildren(...items.map((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name;
    return option;
  }));
  select.value = items.some((item) => item.id === selectedId) ? selectedId : items[0]?.id;
  return select.value;
}

function normalizeStyleChoices() {
  if (!STYLE_OPTIONS[state.style]) state.style = DEMO_STATE.style;
  const options = getStyleOptions(state.style);
  if (!options.palettes.some((item) => item.id === state.palette)) state.palette = options.palettes[0].id;
  if (!options.headingFonts.some((item) => item.id === state.headingFont)) state.headingFont = options.headingFonts[0].id;
  if (!options.bodyFonts.some((item) => item.id === state.bodyFont)) state.bodyFont = options.bodyFonts[0].id;
  if (!options.layouts.some((item) => item.id === state.layout)) state.layout = options.layouts[0].id;
}

function updateTextBindings() {
  document.querySelectorAll("[data-bind]").forEach((node) => {
    const key = node.dataset.bind;
    node.textContent = state[key]?.trim() || (key === "name" ? "Название бренда" : "Добавьте текст в бриф");
  });
  document.querySelectorAll("[data-bind-initial]").forEach((node) => {
    node.textContent = (state.name.trim()[0] || "m").toLocaleUpperCase("ru-RU");
  });
}

function setPaletteVariables(palette) {
  const root = document.documentElement;
  const names = { page: "page", surface: "surface", surface2: "surface-2", text: "text", muted: "muted", accent: "accent", accentText: "accent-text", line: "line" };
  Object.entries(names).forEach(([key, variable]) => root.style.setProperty(`--${variable}`, palette.vars[key]));
  document.querySelector("meta[name='theme-color']")?.setAttribute("content", palette.vars.page);
}

function updateBookSelections(options) {
  const palette = options.palettes.find((item) => item.id === state.palette);
  const heading = options.headingFonts.find((item) => item.id === state.headingFont);
  const body = options.bodyFonts.find((item) => item.id === state.bodyFont);
  const layout = options.layouts.find((item) => item.id === state.layout);
  document.querySelectorAll("[data-selection='style']").forEach((node) => { node.textContent = options.label; });
  document.querySelectorAll("[data-selection='palette']").forEach((node) => { node.textContent = palette.name; });
  document.querySelectorAll("[data-selection='fonts']").forEach((node) => { node.textContent = `${heading.name} / ${body.name}`; });
  document.querySelectorAll("[data-selection='layout']").forEach((node) => { node.textContent = layout.name; });
}

function render({ restartEffects = false } = {}) {
  normalizeStyleChoices();
  const options = getStyleOptions(state.style);
  document.body.dataset.style = state.style;
  styleSelect.value = state.style;
  state.palette = fillSelect(paletteSelect, options.palettes, state.palette);
  state.headingFont = fillSelect(headingFontSelect, options.headingFonts, state.headingFont);
  state.bodyFont = fillSelect(bodyFontSelect, options.bodyFonts, state.bodyFont);
  state.layout = fillSelect(layoutSelect, options.layouts, state.layout);

  const palette = options.palettes.find((item) => item.id === state.palette);
  const heading = options.headingFonts.find((item) => item.id === state.headingFont);
  const body = options.bodyFonts.find((item) => item.id === state.bodyFont);
  setPaletteVariables(palette);
  document.documentElement.style.setProperty("--heading-font", heading.css);
  document.documentElement.style.setProperty("--body-font", body.css);
  document.documentElement.style.setProperty("--heading-scale", String(Number(state.fontSize) / 100));
  document.documentElement.style.setProperty("--heading-weight", String(state.fontWeight));
  document.querySelectorAll(".mockups").forEach((node) => { node.dataset.layout = state.layout; });
  document.querySelector("#style-badge").textContent = options.label;

  briefForm.elements.name.value = state.name;
  briefForm.elements.slogan.value = state.slogan;
  briefForm.elements.sphere.value = state.sphere;
  briefForm.elements.goal.value = state.goal;
  briefForm.elements.audience.value = state.audience;
  briefForm.elements.character.value = state.character;
  builderForm.elements.previewText.value = state.previewText;
  builderForm.elements.fontSize.value = state.fontSize;
  builderForm.elements.fontWeight.value = state.fontWeight;
  document.querySelector("#size-output").value = `${state.fontSize}%`;
  document.querySelector("#weight-output").value = state.fontWeight;
  document.querySelector("#type-sample").textContent = state.previewText || "Ваш текст появится здесь";
  document.querySelector("#type-sample").style.fontFamily = heading.css;
  document.querySelector("#type-sample").style.fontSize = `calc(clamp(1.25rem, 4vw, 2.8rem) * ${Number(state.fontSize) / 100})`;
  document.querySelector("#type-sample").style.fontWeight = String(state.fontWeight);

  const swatches = document.querySelector("#palette-swatches");
  swatches.replaceChildren(...palette.colors.map((color, index) => {
    const chip = document.createElement("span");
    chip.className = "swatch";
    chip.style.backgroundColor = color;
    chip.setAttribute("aria-label", `Цвет ${index + 1}: ${color}`);
    chip.title = color;
    return chip;
  }));
  updateTextBindings();
  updateBookSelections(options);
  saveStatus.textContent = saveNotice;

  if (restartEffects || activeEffects !== effects[state.style]) {
    activeEffects?.deactivate();
    activeEffects = effects[state.style];
    activeEffects?.activate();
  }
}

function persist() {
  if (!canSave) return;
  const result = saveState(state);
  canSave = result.ok;
  saveNotice = result.notice;
  saveStatus.textContent = saveNotice;
}

function handleBuilderInput(event) {
  const field = event.target;
  if (field.tagName === "SELECT") return;
  if (!field.name || !(field.name in state)) return;
  state[field.name] = field.type === "range" ? Number(field.value) : field.value;
  render();
  persist();
}

function handleBuilderChange(event) {
  const field = event.target;
  if (!field.name || !(field.name in state)) return;
  if (field.name === "style") {
    changeStyle(field.value);
    return;
  }
  state[field.name] = field.type === "range" ? Number(field.value) : field.value;
  render();
  persist();
}

function changeStyle(styleId) {
  if (!STYLE_OPTIONS[styleId]) return;
  state.style = styleId;
  const options = getStyleOptions(styleId);
  state.palette = options.palettes[0].id;
  state.headingFont = options.headingFonts[0].id;
  state.bodyFont = options.bodyFonts[0].id;
  state.layout = options.layouts[0].id;
  render({ restartEffects: true });
  persist();
}

function resetDemo() {
  Object.assign(state, DEMO_STATE);
  resetSavedState();
  canSave = true;
  saveNotice = "Демонстрационный бренд и настройки восстановлены.";
  render({ restartEffects: true });
  persist();
}

briefForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(briefForm);
  for (const key of ["name", "slogan", "sphere", "goal", "audience", "character"]) {
    state[key] = String(values.get(key) ?? "").trim();
  }
  updateTextBindings();
  saveNotice = "Бриф применён и обновлён во всех макетах.";
  persist();
  document.querySelector("#builder").scrollIntoView({ behavior: "smooth", block: "start" });
});
builderForm.addEventListener("input", handleBuilderInput);
builderForm.addEventListener("change", handleBuilderChange);
document.querySelector("#reset-button").addEventListener("click", resetDemo);
document.querySelector("#footer-reset").addEventListener("click", resetDemo);
document.querySelector("#print-button").addEventListener("click", () => window.print());
render({ restartEffects: true });
