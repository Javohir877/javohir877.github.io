import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { SITES } from "../server/data.js";

const ORIGIN = "https://javohirjonnn.pages.dev";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Loyiha sahifalari: /ish/<id>/. Dev'da hammasi ish/index.html'ga yo'naltiriladi,
// build'da esa har loyiha uchun o'z sarlavhasi, tavsifi va rasmi bilan alohida HTML yoziladi
// (havola Telegram'da ulashilganda to'g'ri ko'rinishi va Google topishi uchun). sitemap.xml ham shu yerda.
function projectPages() {
  let outDir;
  return {
    name: "project-pages",
    configResolved(c) { outDir = c.build.outDir; },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/ish\/[^/.]+\/?(\?.*)?$/.test(req.url)) req.url = "/ish/index.html";
        next();
      });
    },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, "ish/index.html"), "utf8");
      for (const s of SITES) {
        const url = `${ORIGIN}/ish/${s.id}/`;
        const title = esc(`${s.name} — Javohir`);
        const desc = esc(s.text.uz);
        const html = base
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(name="description" content=")[^"]*/, `$1${desc}`)
          .replace(/(og:title" content=")[^"]*/, `$1${title}`)
          .replace(/(og:description" content=")[^"]*/, `$1${desc}`)
          .replace(/(og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(og:image" content=")[^"]*/, `$1${ORIGIN}${s.img}`)
          .replace(/(og:image:width" content=")[^"]*/, "$12880")
          .replace(/(og:image:height" content=")[^"]*/, "$11800")
          .replace(/(rel="canonical" href=")[^"]*/, `$1${url}`);
        fs.mkdirSync(path.join(outDir, "ish", s.id), { recursive: true });
        fs.writeFileSync(path.join(outDir, "ish", s.id, "index.html"), html);
      }
      const day = new Date().toISOString().slice(0, 10);
      const pages = ["/", "/haqida/", "/kvant/", "/ish/", ...SITES.map((s) => `/ish/${s.id}/`)];
      fs.writeFileSync(path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        pages.map((p) => `  <url><loc>${ORIGIN}${p}</loc><lastmod>${day}</lastmod></url>`).join("\n") +
        `\n</urlset>\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), projectPages()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:3010" },
  },
  // sahifalar: bosh, /kvant/, /haqida/, /ish/ (loyiha sahifalari build'dan keyin ko'paytiriladi)
  build: {
    rollupOptions: {
      input: { main: "index.html", kvant: "kvant/index.html", haqida: "haqida/index.html", ish: "ish/index.html" },
    },
  },
});
