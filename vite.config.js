import { defineConfig } from "vite";
import { resolve } from "node:path";

// Páginas: a landing (/), os documentos legais (/termos e /privacidade) e a página 404
export default defineConfig({
  // Sem cair na página inicial quando um endereço não existe
  appType: "mpa",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        termos: resolve(import.meta.dirname, "termos/index.html"),
        privacidade: resolve(import.meta.dirname, "privacidade/index.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
