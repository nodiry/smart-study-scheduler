import type { Lang } from "./lang";

export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  ko: "한국어",
  ru: "Русский",
  uz: "O'zbekcha",
};

export const COOKED: Record<Lang, [string, string]> = {
  en: ["Cooked in Glasscube kitchen with love by ", " (chef) ♥️"],
  ko: ["Glasscube 키친에서 ", " (셰프)가 사랑을 담아 요리했습니다 ♥️"],
  ru: ["Приготовлено с любовью на кухне Glasscube от ", " (шеф) ♥️"],
  uz: ["Glasscube oshxonasida ", " (oshpaz) tomonidan mehr bilan pishirildi ♥️"],
};
