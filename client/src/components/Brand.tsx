import { Github } from "lucide-react";
import type { ReactNode } from "react";
import { COOKED } from "../lib/kitchen";
import type { Lang } from "../lib/lang";
import { LangMenu } from "./LangMenu";

const REPO = "https://github.com/nodiry/smart-study-scheduler";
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
      <a href="https://glasscube.uz" className="flex min-w-0 items-center gap-2">
        <img src="/favicon.png" alt="" className="size-7 shrink-0" />
        <span className="truncate font-bold tracking-tight text-(--text-primary)">
          glasscube <span className="font-medium text-(--text-secondary)">Study</span>
        </span>
      </a>
      <nav className="flex shrink-0 items-center">
        {children}
        <LangMenu lang={lang} setLang={setLang} />
        <a href={REPO} target="_blank" rel="noreferrer" className={link}>
          <Github className="size-4" />
          <span className="hidden sm:inline">GitHub</span>
        </a>
        <a href="https://glasscube.uz" className={link}>
          glasscube.uz
        </a>
      </nav>
    </header>
  );
}

export function Cooked({ lang }: { lang: Lang }) {
  const [before, after] = COOKED[lang];
  return (
    <p>
      {before}
      <a
        href="https://github.com/nodiry"
        target="_blank"
        rel="noreferrer"
        className="text-(--text-primary) underline underline-offset-4 hover:text-[#4f8ef7]"
      >
        Nodiry
      </a>
      {after}
    </p>
  );
}
