import { ScrollTrigger } from "../lib/core.js";

/** Cada demonstração é um módulo separado, carregado só quando a seção se aproxima da tela. */
const LOADERS = {
  atendimento: () => import("../demos/route.js"),
  campanhas: () => import("../demos/campaign.js"),
  chatbot: () => import("../demos/bot.js"),
  copiloto: () => import("../demos/copilot.js"),
  relatorios: () => import("../demos/report.js"),
};

export function initDemos() {
  document.querySelectorAll("[data-demo]").forEach((section) => {
    const load = LOADERS[section.dataset.demo];
    if (!load) return;
    ScrollTrigger.create({
      trigger: section,
      start: "top bottom+=60%",
      once: true,
      onEnter: () => load().then((m) => m.default(section.querySelector(".app"))),
    });
  });
}
