// Cyberpunk-only adapter: decorates the shared controls without changing app.js
// or the common theme registry. Values are keyed to the IDs already in styles.js.
const paletteLabels = {
  signal: "Неон Токио · синий / розовый",
  afterglow: "Неон Сигнал · жёлтый / голубой",
  ultraviolet: "Лайм / чёрный"
};

const headingLabels = {
  "cyber-grid": "Zenter SP Demo · Black",
  "cyber-terminal": "ST Norilsk",
  "cyber-signal": "Zvezda NHZDN · Bold Italic"
};

const bodyLabels = {
  "cyber-readable": "Экранный гротеск · Segoe UI",
  "cyber-mono": "Нейтральный гротеск · Verdana"
};

const layoutLabels = {
  transmission: "Неоновая передача",
  "glitch-grid": "Глитч-сетка"
};

let form;
let observer;
let nameObserver;
let faviconLink;
let faviconWasCreated = false;
let previousFavicon = null;
let cleanups = [];

function enableCyberpunkFavicon() {
  faviconLink = document.querySelector("link[rel~='icon']");
  faviconWasCreated = !faviconLink;
  if (!faviconLink) {
    faviconLink = document.createElement("link");
    faviconLink.rel = "icon";
    document.head.append(faviconLink);
  } else {
    previousFavicon = {
      href: faviconLink.getAttribute("href"),
      type: faviconLink.getAttribute("type")
    };
  }

  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#02050b" d="M10 2h52v52L54 62H2V10z"/><path fill="none" stroke="#00efff" stroke-width="2" d="M10 4h50v49L53 60H4V10z"/><ellipse cx="32" cy="32" rx="22" ry="11" fill="none" stroke="#ff00d4" stroke-width="1.5" transform="rotate(-35 32 32)"/><ellipse cx="32" cy="32" rx="22" ry="11" fill="none" stroke="#00efff" stroke-width="1.5" transform="rotate(35 32 32)"/><text x="32" y="39" fill="#f5f4ff" font-family="Arial,sans-serif" font-size="19" font-weight="900" text-anchor="middle">MW</text><circle cx="52" cy="14" r="2.5" fill="#CCFF6E"/></svg>`;
  faviconLink.type = "image/svg+xml";
  faviconLink.href = `data:image/svg+xml,${encodeURIComponent(icon)}`;
}

function disableCyberpunkFavicon() {
  if (faviconWasCreated) {
    faviconLink?.remove();
  } else if (faviconLink && previousFavicon) {
    if (previousFavicon.href === null) faviconLink.removeAttribute("href");
    else faviconLink.setAttribute("href", previousFavicon.href);
    if (previousFavicon.type === null) faviconLink.removeAttribute("type");
    else faviconLink.setAttribute("type", previousFavicon.type);
  }
  faviconLink = undefined;
  faviconWasCreated = false;
  previousFavicon = null;
}

function splitCamelCaseName(title) {
  if (!title || title.querySelector("br")) return;

  const name = title.textContent.trim();
  const match = name.match(/^([\p{Ll}\d]+)([\p{Lu}].*)$/u);
  if (!match) return;

  title.replaceChildren(
    document.createTextNode(match[1]),
    document.createElement("br"),
    document.createTextNode(match[2])
  );
}

function observeBrandNames() {
  const titles = document.querySelectorAll(".hero h1 [data-bind='name'], .mock [data-bind='name'], .book-cover [data-bind='name']");
  if (!titles.length) return;

  nameObserver = new MutationObserver((records) => {
    records.forEach(({ target }) => splitCamelCaseName(target));
  });
  titles.forEach((title) => {
    nameObserver.observe(title, { childList: true });
    splitCamelCaseName(title);
  });
}

function renameOptions(selectId, labels) {
  const select = document.getElementById(selectId);
  if (!select) return;
  for (const option of select.options) {
    const label = labels[option.value];
    if (label && option.textContent !== label) option.textContent = label;
  }
}

function syncCyberpunkControls() {
  if (document.body.dataset.style !== "cyberpunk") return;
  const paletteId = document.getElementById("palette-select")?.value ?? "signal";
  const headingId = document.getElementById("heading-font-select")?.value ?? "cyber-grid";
  const bodyId = document.getElementById("body-font-select")?.value ?? "cyber-readable";
  const layoutId = document.getElementById("layout-select")?.value ?? "transmission";

  document.body.dataset.cyberPalette = paletteId;
  document.body.dataset.cyberHeading = headingId;
  document.body.dataset.cyberBody = bodyId;
  document.body.dataset.cyberLayout = layoutId;
  applyHeadingOpacity();

  renameOptions("palette-select", paletteLabels);
  renameOptions("heading-font-select", headingLabels);
  renameOptions("body-font-select", bodyLabels);
  renameOptions("layout-select", layoutLabels);

  const paletteText = paletteLabels[paletteId];
  const headingText = headingLabels[headingId];
  const bodyText = bodyLabels[bodyId];
  const layoutText = layoutLabels[layoutId];
  if (paletteText) document.querySelectorAll("[data-selection='palette']").forEach((node) => { node.textContent = paletteText; });
  if (headingText && bodyText) document.querySelectorAll("[data-selection='fonts']").forEach((node) => { node.textContent = `${headingText} / ${bodyText}`; });
  if (layoutText) document.querySelectorAll("[data-selection='layout']").forEach((node) => { node.textContent = layoutText; });
}

function applyHeadingOpacity() {
  const control = document.querySelector("#builder-form [name='fontWeight']");
  if (!control) return;
  const minimum = Number(control.min || 400);
  const maximum = Number(control.max || 900);
  const value = Math.min(maximum, Math.max(minimum, Number(control.value)));
  const progress = maximum === minimum ? 1 : (value - minimum) / (maximum - minimum);
  const opacity = 0.45 + progress * 0.55;
  document.body.style.setProperty("--cyber-heading-opacity", opacity.toFixed(2));
}

function pointerGlow(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--glow-x", `${Math.round(((event.clientX - rect.left) / rect.width) * 100)}%`);
  card.style.setProperty("--glow-y", `${Math.round(((event.clientY - rect.top) / rect.height) * 100)}%`);
}

function clearPointerGlow(event) {
  event.currentTarget.style.removeProperty("--glow-x");
  event.currentTarget.style.removeProperty("--glow-y");
}

function addCardHud(card, index) {
  const isPoster = card.classList.contains("poster");
  const code = document.createElement("span");
  code.className = "cyber-hud-tag";
  code.setAttribute("aria-hidden", "true");
  code.textContent = `${isPoster ? "PSTR" : "SOC"} // MW-${String(index + 1).padStart(2, "0")} / LIVE`;

  const signalStack = document.createElement("span");
  signalStack.className = "cyber-signal-stack";
  signalStack.setAttribute("aria-hidden", "true");
  for (let bar = 0; bar < 5; bar += 1) {
    const line = document.createElement("i");
    line.style.setProperty("--signal-level", `${35 + ((bar * 19 + index * 11) % 66)}%`);
    line.style.setProperty("--signal-delay", `${(bar * 110 + index * 170) % 900}ms`);
    signalStack.append(line);
  }
  card.append(code, signalStack);
  return () => { code.remove(); signalStack.remove(); };
}

export function activate() {
  deactivate();
  form = document.getElementById("builder-form");
  if (!form) return;

  enableCyberpunkFavicon();
  observeBrandNames();

  const onChange = () => syncCyberpunkControls();
  const onInput = (event) => {
    if (event.target.name === "fontWeight") applyHeadingOpacity();
  };
  form.addEventListener("change", onChange);
  form.addEventListener("input", onInput);
  cleanups.push(() => {
    form?.removeEventListener("change", onChange);
    form?.removeEventListener("input", onInput);
  });

  observer = new MutationObserver(syncCyberpunkControls);
  observer.observe(form, { childList: true, subtree: true });

  document.querySelectorAll(".mock").forEach((card, index) => {
    cleanups.push(addCardHud(card, index));
    card.addEventListener("pointermove", pointerGlow);
    card.addEventListener("pointerleave", clearPointerGlow);
    cleanups.push(() => {
      card.removeEventListener("pointermove", pointerGlow);
      card.removeEventListener("pointerleave", clearPointerGlow);
      card.style.removeProperty("--glow-x");
      card.style.removeProperty("--glow-y");
    });
  });

  syncCyberpunkControls();
}

export function deactivate() {
  disableCyberpunkFavicon();
  observer?.disconnect();
  observer = undefined;
  nameObserver?.disconnect();
  nameObserver = undefined;
  document.querySelectorAll(".hero h1 [data-bind='name'], .mock [data-bind='name'], .book-cover [data-bind='name']").forEach((title) => {
    if (title.querySelector("br")) title.textContent = title.textContent;
  });
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
  form = undefined;
  delete document.body.dataset.cyberPalette;
  delete document.body.dataset.cyberHeading;
  delete document.body.dataset.cyberBody;
  delete document.body.dataset.cyberLayout;
  document.body.style.removeProperty("--cyber-heading-opacity");
}
