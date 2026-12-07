import { DICT } from "./dict";
import { detectLang, saveLang, type Lang } from "./lang";

let current: Lang = detectLang();
document.documentElement.lang = current;

export const getLang = () => current;

export function setLang(lang: Lang) {
  current = lang;
  saveLang(lang);
  document.documentElement.lang = lang;
}

export function t(text: string): string {
  return current === "en" ? text : DICT[text]?.[current] ?? text;
}
