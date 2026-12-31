import { Github } from "lucide-react";
import type { ReactNode } from "react";
import { COOKED } from "../lib/kitchen";
import type { Lang } from "../lib/lang";
import { LangMenu } from "./LangMenu";
import { APP, COMPANY, COMPANY_URL, LOGO, REPO } from "../brand";

const link =
  "flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-(--text-secondary) transition-colors hover:bg-white/5 hover:text-(--text-primary)";

export function TopBar({
  lang,
  setLang,
  children,
}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-(--border) bg-(--bg)/80 px-4 text-sm backdrop-blur-md">
      <a href="/" className="flex min-w-0 items-center gap-2">
        <img src={LOGO} alt="" className="size-7 shrink-0" />
        <span className="truncate font-bold tracking-tight text-(--text-primary)">
          {COMPANY ? (
            <>
              {COMPANY} <span className="font-medium text-(--text-secondary)">{APP}</span>
            </>
          ) : (
            APP
          )}
        </span>
      </a>
      <nav className="flex shrink-0 items-center">
        {children}
        <LangMenu lang={lang} setLang={setLang} />
        {REPO && (
          <a href={REPO} target="_blank" rel="noreferrer" className={link}>
            <Github className="size-4" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        )}
        {COMPANY_URL && (
          <a href={COMPANY_URL} className={link}>
            {new URL(COMPANY_URL).host}
          </a>
        )}
      </nav>
    </header>
  );
}

export function Cooked({ lang }: { lang: Lang }) {
  const [before, after] = COOKED[lang];
  if (!COMPANY) return null;
  return (
    <p>
      {before}
      {COMPANY_URL ? (
        <a href={COMPANY_URL} className="text-(--text-primary) underline underline-offset-4 hover:text-[#4f8ef7]">
          {COMPANY}
        </a>
      ) : (
        COMPANY
      )}
      {after}
    </p>
  );
}
