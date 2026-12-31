import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { brand } from "./brand.ts";
import path from "path";

function siteFiles(): Plugin {
  let site = "";
  return {
    name: "site-files",
    config(_config, { mode }) {
      site = loadEnv(mode, ".", "VITE_").VITE_SITE_URL?.replace(/\/+$/, "") ?? "";
    },
    generateBundle() {
      const robots = "User-agent: *\nAllow: /\n" + (site ? `\nSitemap: ${site}/sitemap.xml\n` : "");
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      if (!site) return;
      const urls = ["/", "/privacy.html"].map((page) => `  <url><loc>${site}${page}</loc></url>`).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), brand("Study", ["VITE_CONTACT_EMAIL", "VITE_CONTACT_ADDRESS"]), siteFiles()],
  build: { rollupOptions: { input: ["index.html", "privacy.html"] } },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
