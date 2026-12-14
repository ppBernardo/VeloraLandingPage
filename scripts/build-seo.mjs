// Depois do `vite build`: gera dist/sitemap.xml e dist/robots.txt com o domínio de VITE_SITE_URL
// e avisa se algum endereço ainda está com o domínio de exemplo (PREENCHER-DOMINIO).
import { readFileSync, writeFileSync } from "node:fs";
import { loadEnv } from "vite";

const env = loadEnv(process.env.NODE_ENV === "development" ? "development" : "production", process.cwd(), "VITE_");
const site = (env.VITE_SITE_URL || "").replace(/\/+$/, "");
const pages = ["/", "/termos/", "/privacidade/"];
const hoje = new Date().toISOString().slice(0, 10);

const urls = pages.map((p) => `  <url><loc>${site}${p}</loc><lastmod>${hoje}</lastmod></url>`).join("\n");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);

const html = ["dist/index.html", "dist/termos/index.html", "dist/privacidade/index.html", "dist/404.html"]
  .map((f) => { try { return readFileSync(f, "utf8"); } catch { return ""; } }).join("\n");
const pendentes = [...new Set(html.match(/https?:\/\/[^"'\s<]*PREENCHER[^"'\s<]*/g) || [])];
if (pendentes.length) {
  console.warn("\n\x1b[33m[aviso] Endereços ainda com domínio de exemplo. Defina VITE_SITE_URL e VITE_SIGNUP_URL na hospedagem:\x1b[0m");
  pendentes.forEach((u) => console.warn("  - " + u));
  // Em produção na Vercel, um link quebrado no botão de teste grátis não pode ir ao ar
  if (process.env.VERCEL_ENV === "production") {
    console.error("Build de produção interrompido: configure as variáveis de ambiente acima.");
    process.exit(1);
  }
}
