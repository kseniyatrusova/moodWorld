export const STYLE_OPTIONS = {
  gothic: {
    label: "Готика",
    palettes: [
      { id: "velvet", name: "Бархатная ночь", colors: ["#19131d", "#eee4d4", "#b67a9b"], vars: { page: "#19131d", surface: "#261c2c", surface2: "#35263a", text: "#eee4d4", muted: "#c1afc0", accent: "#d5a4bf", accentText: "#20131e", line: "#59445d" } },
      { id: "cathedral", name: "Соборный камень", colors: ["#242326", "#ece5d5", "#b79b69"], vars: { page: "#242326", surface: "#302e31", surface2: "#403a3c", text: "#ece5d5", muted: "#c5bdaf", accent: "#c3a875", accentText: "#211c13", line: "#625957" } },
      { id: "thorn", name: "Тёмный сад", colors: ["#17201c", "#e5e9dc", "#a6b47c"], vars: { page: "#17201c", surface: "#222d27", surface2: "#303b32", text: "#e5e9dc", muted: "#b7c2b2", accent: "#b4c482", accentText: "#182017", line: "#4b5e4f" } }
    ],
    headingFonts: [
      { id: "gothic-editorial", name: "Антиква", css: "'Palatino Linotype', 'Book Antiqua', Georgia, serif" },
      { id: "gothic-classic", name: "Классическая антиква", css: "'Times New Roman', Georgia, serif" },
      { id: "gothic-modern", name: "Контрастная антиква", css: "Georgia, 'Times New Roman', serif" }
    ],
    bodyFonts: [
      { id: "gothic-readable", name: "Читаемый гротеск", css: "Arial, sans-serif" },
      { id: "gothic-book", name: "Книжная антиква", css: "Georgia, 'Times New Roman', serif" }
    ],
    layouts: [{ id: "ritual", name: "Ритуал" }, { id: "archive", name: "Архив" }]
  },
  neo: {
    label: "Неоморфизм",
    palettes: [
      { id: "cloud", name: "Облачный свет", colors: ["#e7e9ef", "#303442", "#6876c8"], vars: { page: "#e7e9ef", surface: "#e7e9ef", surface2: "#dde0e9", text: "#303442", muted: "#62697b", accent: "#596ac1", accentText: "#ffffff", line: "#c9cdd8" } },
      { id: "peach", name: "Персиковый воздух", colors: ["#f1e6df", "#433833", "#bd7358"], vars: { page: "#f1e6df", surface: "#f1e6df", surface2: "#eadbd2", text: "#433833", muted: "#76645d", accent: "#a9543b", accentText: "#ffffff", line: "#d8c4b9" } },
      { id: "mint", name: "Мятная форма", colors: ["#dcebe5", "#263a36", "#3b8270"], vars: { page: "#dcebe5", surface: "#dcebe5", surface2: "#d2e3dc", text: "#263a36", muted: "#536b64", accent: "#347562", accentText: "#ffffff", line: "#b8d0c6" } }
    ],
    headingFonts: [
      { id: "neo-round", name: "Мягкий гротеск", css: "'Trebuchet MS', Arial, sans-serif" },
      { id: "neo-geometric", name: "Геометричный", css: "'Century Gothic', 'Trebuchet MS', sans-serif" },
      { id: "neo-bold", name: "Сильный гротеск", css: "'Arial Black', Arial, sans-serif" }
    ],
    bodyFonts: [
      { id: "neo-readable", name: "Нейтральный", css: "Arial, sans-serif" },
      { id: "neo-humanist", name: "Гуманистический", css: "'Trebuchet MS', Arial, sans-serif" }
    ],
    layouts: [{ id: "soft-grid", name: "Мягкая сетка" }, { id: "floating", name: "Парящие блоки" }]
  },
  cyberpunk: {
    label: "Киберпанк",
    palettes: [
      { id: "signal", name: "Неоновый сигнал", colors: ["#11131a", "#f3f0e9", "#c8ff00"], vars: { page: "#11131a", surface: "#191d27", surface2: "#222735", text: "#f3f0e9", muted: "#b2b5c2", accent: "#c8ff00", accentText: "#11131a", line: "#41485a" } },
      { id: "afterglow", name: "Розовый импульс", colors: ["#1b1024", "#f6eaf7", "#ff4fc3"], vars: { page: "#1b1024", surface: "#261633", surface2: "#352044", text: "#f6eaf7", muted: "#c8b2d2", accent: "#ff4fc3", accentText: "#220d20", line: "#694171" } },
      { id: "ultraviolet", name: "Ультрафиолет", colors: ["#111427", "#e9edff", "#6f8cff"], vars: { page: "#111427", surface: "#191e35", surface2: "#252d4c", text: "#e9edff", muted: "#b4bddb", accent: "#8fa5ff", accentText: "#10152b", line: "#47547e" } }
    ],
    headingFonts: [
      { id: "cyber-grid", name: "Техно моно", css: "Consolas, 'Courier New', monospace" },
      { id: "cyber-terminal", name: "Терминал", css: "'Lucida Console', Monaco, monospace" },
      { id: "cyber-signal", name: "Цифровой гротеск", css: "'Arial Black', Arial, sans-serif" }
    ],
    bodyFonts: [
      { id: "cyber-readable", name: "Экранный гротеск", css: "Arial, sans-serif" },
      { id: "cyber-mono", name: "Моноширинный", css: "Consolas, 'Courier New', monospace" }
    ],
    layouts: [{ id: "transmission", name: "Передача сигнала" }, { id: "glitch-grid", name: "Глитч-сетка" }]
  }
};

export function getStyleOptions(styleId) {
  return STYLE_OPTIONS[styleId] ?? STYLE_OPTIONS.gothic;
}
