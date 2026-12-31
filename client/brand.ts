import { loadEnv, type HtmlTagDescriptor, type Plugin } from "vite";

const OPTIONAL = [
  "VITE_COMPANY_NAME",
  "VITE_COMPANY_URL",
  "VITE_REPO_URL",
  "VITE_SITE_URL",
  "VITE_ANALYTICS_URL",
];

const meta = (key: "name" | "property", id: string, content: string): HtmlTagDescriptor => ({
  tag: "meta",
  attrs: { [key]: id, content },
});

export function brand(appName: string, optional: string[] = []): Plugin {
  let title = "";
  let logo = "";
  let site = "";
  let analytics = "";

  return {
    name: "brand",
    config(config, { mode }) {
      const env = loadEnv(mode, config.root ?? ".", "VITE_");
      const name = env.VITE_APP_NAME || appName;
      title = [env.VITE_COMPANY_NAME, name].filter(Boolean).join(" ");
      logo = env.VITE_LOGO_URL || "/logo.svg";
      site = (env.VITE_SITE_URL ?? "").replace(/\/+$/, "");
      analytics = env.VITE_ANALYTICS_URL ?? "";

      const values: Record<string, string> = { VITE_APP_NAME: name, VITE_LOGO_URL: logo, VITE_TITLE: title };
      for (const key of [...OPTIONAL, ...optional]) values[key] = env[key] ?? "";
      return {
        define: Object.fromEntries(
          Object.entries(values).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
        ),
      };
    },
    transformIndexHtml(_html, { path }) {
      if (path !== "/index.html") return;
      const tags: HtmlTagDescriptor[] = [
        { tag: "title", children: title.replace(/&/g, "&amp;").replace(/</g, "&lt;") },
        { tag: "link", attrs: { rel: "icon", href: logo } },
        meta("property", "og:title", title),
      ];
      if (site) tags.push({ tag: "link", attrs: { rel: "canonical", href: site } }, meta("property", "og:url", site));
      if (analytics) tags.push({ tag: "script", attrs: { async: true, src: analytics } });
      return tags.map((tag) => ({ ...tag, injectTo: "head" as const }));
    },
  };
}
