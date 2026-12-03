import { defineConfig } from "vite";
import { resolve } from "node:path";

// Três páginas: a landing (/) e os documentos legais (/termos e /privacidade)
export default defineConfig({
  // Sem cair na página inicial quando um endereço não existe
  appType: "mpa",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        termos: resolve(import.meta.dirname, "termos/index.html"),
        privacidade: resolve(import.meta.dirname, "privacidade/index.html"),
      },
    },
  },
});
