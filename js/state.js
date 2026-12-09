export const STORAGE_KEY = "moodworld-draft";

export const DEMO_STATE = Object.freeze({
  name: "moodWorld",
  slogan: "Выходим за привычные рамки",
  sphere: "Создание эстетики и визуальных стилей для разных продуктов",
  goal: "Помогать творческим людям экспериментировать с визуальным образом продукта",
  audience: "Творческие молодые люди, которым нравятся эксперименты",
  character: "Креативный, дерзкий, многогранный, эргономичный",
  style: "gothic",
  palette: "velvet",
  headingFont: "gothic-editorial",
  bodyFont: "gothic-readable",
  fontSize: 100,
  fontWeight: 700,
  previewText: "Выходим за привычные рамки",
  layout: "ritual"
});

export function makeInitialState() {
  return { ...DEMO_STATE };
}
