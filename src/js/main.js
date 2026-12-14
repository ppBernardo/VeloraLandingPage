import { gsap, ScrollTrigger, yieldTask, prefersReduced } from "./lib/core.js";
import { initFaq } from "./ui/faq.js";
import { initBilling } from "./ui/billing.js";

// Cada parte é um módulo separado: o navegador avalia um por vez, em tarefas curtas.
// A ordem segue a página de cima para baixo, porque os ScrollTriggers são calculados nessa ordem.
initFaq();
initBilling();
const root = document.documentElement;

(async () => {
  clearTimeout(window.__introFallback);
  try {
    // No desktop o 3D começa a baixar já, em paralelo com a intro; no celular, depois do texto
    const loadSwarm = () => import("./webgl/swarm.js");
    const eager = !prefersReduced() && matchMedia("(min-width: 900px)").matches ? loadSwarm() : null;
    const swarmModule = prefersReduced() ? null : () => eager || loadSwarm();
    const [{ runPreloader }, { initScroll }, { initHero }] = await Promise.all([
      import("./ui/preloader.js"), import("./lib/scroll.js"), import("./sections/hero.js"),
    ]);
    const lenis = initScroll();
    lenis?.stop();
    await runPreloader();
    lenis?.start();
    initHero();
    const stage = import("./sections/stage.js");
    await yieldTask();

    const [{ initHeader }, { initMicro }, { initCursor }] = await Promise.all([
      import("./ui/header.js"), import("./ui/micro.js"), import("./ui/cursor.js"),
    ]);
    initHeader();
    initMicro();
    initCursor();
    await yieldTask();

    const story = await import("./sections/story.js");
    story.initManifesto();
    story.initShowreel();
    story.initReveal();
    await yieldTask();
    (await import("./sections/chaos.js")).initChaos();
    story.initMarquee();
    await yieldTask();
    (await import("./sections/demos.js")).initDemos();
    story.initPillars();
    story.initDemoTilt();
    await yieldTask();
    (await import("./sections/steps.js")).initSteps();
    (await import("./lib/split.js")).initLines();
    story.initEnding();
    story.initPlans();
    (await stage).initStage({ swarmModule });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  } catch (err) {
    // Se algo falhar, a página continua inteira e legível
    console.error(err);
    root.classList.add("motion-ready", "intro-done");
    document.querySelector("[data-preloader]")?.remove();
  }
})();

// Só em desenvolvimento: acesso para testes no navegador
if (import.meta.env.DEV) Object.assign(window, { __gsap: gsap, __ST: ScrollTrigger });
