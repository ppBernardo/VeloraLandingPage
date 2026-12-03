// Gera as páginas /termos e /privacidade a partir dos textos em content/legal/*.md.
// Rode de novo sempre que editar um desses arquivos: `npm run legal`.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { marked } from "marked";

const PAGES = [
  { src: "content/legal/termos.md", out: "termos/index.html", slug: "termos", description: "Termos de Uso da plataforma Velora." },
  { src: "content/legal/privacidade.md", out: "privacidade/index.html", slug: "privacidade", description: "Política de Privacidade da Velora, conforme a LGPD." },
];

const LOGO = readFileSync("index.html", "utf8").match(/<svg class="logo__svg[\s\S]*?<\/svg>/)[0];

for (const page of PAGES) {
  const md = readFileSync(page.src, "utf8");
  const title = md.match(/^# (.+)$/m)[1].trim();
  let body = marked.parse(md.replace(/^# .+\n/, ""));
  // Marcadores [PREENCHER] e [PREENCHER/CONFIRMAR] ficam destacados até serem preenchidos
  body = body.replace(/\[PREENCHER[^\]]*\]/g, (m) => `<mark class="todo">${m}</mark>`);
  // Links internos com barra no fim: abrem a pasta certa no servidor local e em qualquer hospedagem
  body = body.replace(/href="\/(termos|privacidade)"/g, 'href="/$1/"');
  // Tabelas largas rolam na horizontal no celular
  body = body.replace(/<table>/g, '<div class="legal__table"><table>').replace(/<\/table>/g, "</table></div>");

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${page.description}">
  <link rel="canonical" href="%VITE_SITE_URL%/${page.slug}/">
  <meta name="theme-color" content="#060912">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/src/styles/legal.css">
</head>
<body>
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <header class="legal-header">
    <div class="container legal-header__inner">
      <a class="logo" href="/" aria-label="Velora, voltar ao site">${LOGO}</a>
      <a class="legal-header__back" href="/">Voltar ao site</a>
    </div>
  </header>
  <main id="conteudo" class="container legal">
    <h1 class="legal__title">${title}</h1>
${body}
  </main>
  <footer class="legal-footer">
    <div class="container legal-footer__inner">
      <nav aria-label="Documentos">
        <a href="/termos/"${page.slug === "termos" ? ' aria-current="page"' : ""}>Termos de uso</a>
        <a href="/privacidade/"${page.slug === "privacidade" ? ' aria-current="page"' : ""}>Política de privacidade</a>
      </nav>
      <p>© 2026 Velora · Lucas C Gheno Desenvolvimento de Software LTDA · CNPJ 68.933.849/0001-51 · <a href="mailto:contato@izcode.com.br">contato@izcode.com.br</a></p>
      <p class="legal-footer__credit">Site feito por <a href="https://izcode.com.br" target="_blank" rel="noopener">izcode.com.br</a></p>
    </div>
  </footer>
</body>
</html>
`;
  mkdirSync(page.out.split("/")[0], { recursive: true });
  writeFileSync(page.out, html);
  console.log(`${page.out}: ${(body.match(/class="todo"/g) || []).length} marcadores a preencher`);
}
