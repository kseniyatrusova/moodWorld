import { STYLE_OPTIONS } from "../styles.js";

// Keep the existing Disket Mono option when present; replace the other Neo-only options.
const disketteFont = STYLE_OPTIONS.neo.headingFonts.find((font) => /disket\s*mono/i.test(`${font.name} ${font.id}`))
  ?? { id: "neo-disket-mono", name: "Disket Mono", css: "'Disket Mono', 'Courier New', monospace" };
STYLE_OPTIONS.neo.headingFonts = [
  disketteFont,
  { id: "neo-seymour-one", name: "Seymour One", css: "'Seymour One', sans-serif" },
  { id: "neo-pixelify-sans", name: "Pixelify Sans", css: "'Pixelify Sans', sans-serif" }
];

STYLE_OPTIONS.neo.bodyFonts = [
  { id: "neo-jura", name: "Jura", css: "'Jura', sans-serif" },
  { id: "neo-courier-new", name: "Courier New", css: "'Courier New', monospace" }
];

const firstLightBluePalette = STYLE_OPTIONS.neo.palettes[0];
STYLE_OPTIONS.neo.palettes = [
  firstLightBluePalette,
  {
    id: "leopolds-dreams",
    name: "Leopold’s Dreams",
    colors: ["#372134", "#474476", "#4888b7", "#6dbcb9", "#8cefb6"],
    vars: { page: "#372134", surface: "#474476", surface2: "#4888b7", text: "#8cefb6", muted: "#6dbcb9", accent: "#8cefb6", accentText: "#372134", line: "#6dbcb9" }
  },
  {
    id: "dull-aquatic",
    name: "Dull Aquatic",
    colors: ["#372f3a", "#464459", "#545e72", "#5d7680", "#6a9395", "#7bad9f", "#8eb29a", "#b3c6b4", "#c5d2ce", "#d3d8d9"],
    vars: { page: "#d3d8d9", surface: "#c5d2ce", surface2: "#b3c6b4", text: "#372f3a", muted: "#545e72", accent: "#5d7680", accentText: "#ffffff", line: "#8eb29a" }
  }
];

let heroMark;
let handlePointerMove;
let handlePointerLeave;
const fingerprintButtons = [];

const fingerprintPaths = [
  "M50 12c-18 0-32 14-32 32",
  "M50 20c-13 0-24 11-24 24",
  "M50 28c-9 0-16 7-16 16 0 19-3 31-10 42",
  "M50 36c-4 0-8 4-8 8 0 20-2 35-8 48",
  "M50 12c18 0 32 14 32 32 0 18-2 33-8 47",
  "M50 20c13 0 24 11 24 24 0 20-2 36-8 51",
  "M50 28c9 0 16 7 16 16 0 21-2 37-8 53",
  "M50 36c4 0 8 4 8 8 0 21-2 38-7 54",
  "M34 49c0 17-2 31-7 43",
  "M42 50c0 17-1 31-5 45",
  "M58 50c0 18-1 32-4 46",
  "M66 49c0 18-1 32-5 45"
];

function addFingerprintBadges() {
  document.querySelectorAll("#mockup-previews > .mock").forEach((card, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "neo-fingerprint";
    button.setAttribute("aria-label", "Нажать на рельефный отпечаток");
    button.setAttribute("aria-pressed", "false");
    button.title = "Нажмите на отпечаток";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    fingerprintPaths.forEach((pathData) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", pathData);
      path.setAttribute("class", "fingerprint-ridge");
      svg.append(path);
    });
    button.append(svg);

    const toggle = () => {
      const pressed = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(pressed));
      button.setAttribute("aria-label", pressed ? "Отпечаток вдавлен; нажать, чтобы отпустить" : "Нажать на рельефный отпечаток");
      button.title = pressed ? "Нажмите ещё раз, чтобы отпустить" : "Нажмите на отпечаток";
      card.classList.toggle("fingerprint-pressed", pressed);
    };
    button.addEventListener("click", toggle);
    button.dataset.neoFingerprint = String(index);
    card.append(button);
    fingerprintButtons.push({ button, card, toggle });
  });
}

export function activate() {
  deactivate();
  addFingerprintBadges();
  heroMark = document.querySelector(".hero-art");
  if (!heroMark || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const bounds = heroMark.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroMark.style.setProperty("--neo-tilt-x", `${(-y * 18).toFixed(1)}deg`);
    heroMark.style.setProperty("--neo-tilt-y", `${(x * 22).toFixed(1)}deg`);
  };
  handlePointerLeave = () => {
    heroMark.style.setProperty("--neo-tilt-x", "0deg");
    heroMark.style.setProperty("--neo-tilt-y", "0deg");
  };

  heroMark.addEventListener("pointermove", handlePointerMove);
  heroMark.addEventListener("pointerleave", handlePointerLeave);
}

export function deactivate() {
  if (heroMark && handlePointerMove) heroMark.removeEventListener("pointermove", handlePointerMove);
  if (heroMark && handlePointerLeave) heroMark.removeEventListener("pointerleave", handlePointerLeave);
  handlePointerLeave?.();
  fingerprintButtons.forEach(({ button, card, toggle }) => {
    button.removeEventListener("click", toggle);
    button.remove();
    card.classList.remove("fingerprint-pressed");
  });
  fingerprintButtons.length = 0;
  heroMark = null;
  handlePointerMove = null;
  handlePointerLeave = null;
}
