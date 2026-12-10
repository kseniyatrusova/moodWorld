// moodWorld — Gothic-only controls and decorative effects.
// Shared app.js/state.js/styles.js and every other theme remain untouched.

const STORAGE_KEY = "moodworld-gothic-options-v3";

const PALETTES = [
  {
    id: "crimson-cathedral",
    name: "Кровавый собор · чёрный / пергамент / бордо",
    colors: ["#171313", "#E8DDC9", "#A52D35", "#642329", "#82776A"],
    vars: { page: "#171313", surface: "#241B1A", surface2: "#382321", text: "#E8DDC9", muted: "#C0B3A3", accent: "#A52D35", accentText: "#FFF4E5", line: "#80645B" }
  },
  {
    id: "velvet-nocturne",
    name: "Бархатная ночь · чёрный / сливовый / пыльная роза",
    colors: ["#17131B", "#E8DCE8", "#9C5574", "#503047", "#A18A9B"],
    vars: { page: "#17131B", surface: "#251C29", surface2: "#39283D", text: "#E8DCE8", muted: "#C5B4C3", accent: "#B66B8C", accentText: "#FFF1F7", line: "#76566E" }
  },
  {
    id: "sacred-stone",
    name: "Священный камень · уголь / камень / старое золото",
    colors: ["#20201D", "#E4E0D1", "#9D987C", "#77766B", "#B7A98B"],
    vars: { page: "#20201D", surface: "#2D2C27", surface2: "#3C3931", text: "#E4E0D1", muted: "#C2BDAE", accent: "#B7A98B", accentText: "#211E17", line: "#77715F" }
  }
];

// The three supplied display faces are offered first. Playfair Display SC is
// PT Serif and Georgia supply Cyrillic glyphs when a local display face omits them.
const HEADING_FONTS = [
  { id: "gothicg", name: "GothicG · готическая антиква (кириллица в резерве)", css: "'GothicG', 'PT Serif', Georgia, 'Times New Roman', serif", weight: 700 },
  { id: "ds-kork", name: "DS Kork · декоративная готика (кириллица в резерве)", css: "'DS Kork', 'PT Serif', Georgia, 'Times New Roman', serif", weight: 700 },
  { id: "lombardia", name: "Lombardia · каллиграфическая антиква (кириллица в резерве)", css: "'Lombardia', 'PT Serif', Georgia, 'Times New Roman', serif", weight: 700 }
];

const BODY_FONTS = [
  { id: "eb-garamond", name: "EB Garamond · книжная антиква", css: "'EB Garamond', Georgia, serif" },
  { id: "pt-serif", name: "PT Serif · классическая кириллическая антиква", css: "'PT Serif', Georgia, serif" }
];

const LAYOUTS = [
  { id: "ritual", name: "01 · Священный ритуал — симметрия" },
  { id: "archive", name: "02 · Тёмный архив — асимметрия" }
];

const DEFAULTS = {
  palette: PALETTES[0].id,
  heading: HEADING_FONTS[0].id,
  body: BODY_FONTS[0].id,
  layout: LAYOUTS[0].id
};

let active = false;
let observer = null;
let builderForm = null;
let resetButton = null;
let weightSlider = null;
let weightOutput = null;
let weightLabel = null;
let originalWeightLabel = "";
let options = { ...DEFAULTS };
let applying = false;
let scheduled = false;

function safeLoadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return { ...DEFAULTS };
    return {
      palette: PALETTES.some((item) => item.id === saved.palette) ? saved.palette : DEFAULTS.palette,
      heading: HEADING_FONTS.some((item) => item.id === saved.heading) ? saved.heading : DEFAULTS.heading,
      body: BODY_FONTS.some((item) => item.id === saved.body) ? saved.body : DEFAULTS.body,
      layout: LAYOUTS.some((item) => item.id === saved.layout) ? saved.layout : DEFAULTS.layout
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveOptions() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(options)); }
  catch { /* Gothic controls continue working for this session without storage. */ }
}

function fillSelect(select, items, selectedId) {
  if (!select) return;
  const signature = (list) => list.map((item) => `${item.id}\u0000${item.name}`).join("\u0001");
  if (signature([...select.options].map((option) => ({ id: option.value, name: option.textContent }))) !== signature(items)) {
    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      fragment.append(option);
    });
    select.replaceChildren(fragment);
  }
  if (select.value !== selectedId) select.value = selectedId;
}

function updateSwatches(palette) {
  const container = document.querySelector("#palette-swatches");
  if (!container) return;
  const current = [...container.children].map((node) => node.title || "");
  if (current.length === palette.colors.length && current.every((color, index) => color === palette.colors[index])) return;
  const fragment = document.createDocumentFragment();
  palette.colors.forEach((color, index) => {
    const chip = document.createElement("span");
    chip.className = "swatch";
    chip.style.backgroundColor = color;
    chip.title = color;
    chip.setAttribute("aria-label", `Цвет ${index + 1}: ${color}`);
    fragment.append(chip);
  });
  container.replaceChildren(fragment);
}

function updateBookLabels(palette, heading, body, layout) {
  const labels = {
    palette: palette.name,
    fonts: `${heading.name} / ${body.name}`,
    layout: layout.name
  };
  Object.entries(labels).forEach(([key, value]) => {
    document.querySelectorAll(`[data-selection="${key}"]`).forEach((node) => {
      if (node.textContent !== value) node.textContent = value;
    });
  });
}

function applyOptions() {
  if (!active || applying) return;
  applying = true;
  try {
    const palette = PALETTES.find((item) => item.id === options.palette) || PALETTES[0];
    const heading = HEADING_FONTS.find((item) => item.id === options.heading) || HEADING_FONTS[0];
    const body = BODY_FONTS.find((item) => item.id === options.body) || BODY_FONTS[0];
    const layout = LAYOUTS.find((item) => item.id === options.layout) || LAYOUTS[0];
    const root = document.documentElement;
    const vars = { page: "page", surface: "surface", surface2: "surface-2", text: "text", muted: "muted", accent: "accent", accentText: "accent-text", line: "line" };

    Object.entries(vars).forEach(([key, name]) => root.style.setProperty(`--${name}`, palette.vars[key]));
    root.style.setProperty("--heading-font", heading.css);
    root.style.setProperty("--body-font", body.css);
    root.style.setProperty("--gothic-heading-weight", String(heading.weight));
    document.body.dataset.gothicPalette = palette.id;

    fillSelect(document.querySelector("#palette-select"), PALETTES, options.palette);
    fillSelect(document.querySelector("#heading-font-select"), HEADING_FONTS, options.heading);
    fillSelect(document.querySelector("#body-font-select"), BODY_FONTS, options.body);
    fillSelect(document.querySelector("#layout-select"), LAYOUTS, options.layout);

    document.querySelectorAll(".mockups").forEach((node) => { node.dataset.layout = options.layout; });
    const sample = document.querySelector("#type-sample");
    if (sample) sample.style.fontFamily = heading.css;
    updateHeadingOpacity();
    updateSwatches(palette);
    updateBookLabels(palette, heading, body, layout);
  } finally {
    applying = false;
  }
}

function updateHeadingOpacity() {
  if (!weightSlider) return;
  const percent = Math.max(0, Math.min(100, Math.round(Number(weightSlider.value) / 10)));
  document.documentElement.style.setProperty("--heading-opacity", String(percent / 100));
  if (weightOutput && weightOutput.textContent !== `${percent}%`) weightOutput.textContent = `${percent}%`;
  if (weightLabel?.firstChild && weightLabel.firstChild.nodeValue !== "Прозрачность заголовка ") {
    weightLabel.firstChild.nodeValue = "Прозрачность заголовка ";
  }
}

function onWeightInput(event) {
  if (!active || event.target !== weightSlider) return;
  updateHeadingOpacity();
}

function onSelectChange(event) {
  if (!active || applying) return;
  const field = event.target;
  if (!(field instanceof HTMLSelectElement)) return;
  const map = {
    "palette-select": ["palette", PALETTES],
    "heading-font-select": ["heading", HEADING_FONTS],
    "body-font-select": ["body", BODY_FONTS],
    "layout-select": ["layout", LAYOUTS]
  };
  const entry = map[field.id];
  if (!entry) return;
  const [key, allowed] = entry;
  if (!allowed.some((item) => item.id === field.value)) return;

  // Capture phase prevents shared app.js from replacing Gothic-only choices
  // with the generic starter options. All other form controls stay untouched.
  event.stopImmediatePropagation();
  options[key] = field.value;
  saveOptions();
  applyOptions();
}

function scheduleReapply() {
  if (!active || scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    if (active) applyOptions();
  });
}

function onResetCapture(event) {
  if (!active) return;
  // app.js handles the actual demo reset. Clear Gothic's private settings first,
  // so its subsequent activate() starts from the Gothic defaults too.
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  options = { ...DEFAULTS };
}

export function activate() {
  if (active) return;
  active = true;
  options = safeLoadOptions();
  builderForm = document.querySelector("#builder-form");
  resetButton = document.querySelector("#reset-button");
  weightSlider = document.querySelector("#font-weight");
  weightOutput = document.querySelector("#weight-output");
  weightLabel = weightSlider?.closest("label") || null;
  originalWeightLabel = weightLabel?.firstChild?.nodeValue || "";
  weightSlider?.addEventListener("input", onWeightInput, true);
  builderForm?.addEventListener("change", onSelectChange, true);
  resetButton?.addEventListener("click", onResetCapture, true);
  applyOptions();

  // app.js re-renders shared selects and swatches after slider/sample changes.
  // Reapply Gothic choices without editing the shared app module.
  observer = new MutationObserver(scheduleReapply);
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
}

export function deactivate() {
  active = false;
  observer?.disconnect();
  observer = null;
  builderForm?.removeEventListener("change", onSelectChange, true);
  resetButton?.removeEventListener("click", onResetCapture, true);
  weightSlider?.removeEventListener("input", onWeightInput, true);
  if (weightLabel?.firstChild && originalWeightLabel) weightLabel.firstChild.nodeValue = originalWeightLabel;
  if (weightOutput && weightSlider) weightOutput.textContent = weightSlider.value;
  document.documentElement.style.removeProperty("--heading-opacity");
  builderForm = null;
  resetButton = null;
  weightSlider = null;
  weightOutput = null;
  weightLabel = null;
  originalWeightLabel = "";
  delete document.body.dataset.gothicPalette;
}
