import type { Lang } from "./lang";

export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  ko: "한국어",
  ru: "Русский",
  uz: "O'zbekcha",
};

export const COOKED: Record<Lang, [string, string]> = {
  en: ["Cooked with love by ", " ♥️"],
  ko: ["", "에서 사랑을 담아 요리했어요 ♥️"],
  ru: ["Приготовлено с любовью в ", " ♥️"],
  uz: ["", " tomonidan mehr bilan tayyorlandi ♥️"],
};
