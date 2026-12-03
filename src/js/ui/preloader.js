import { gsap, prefersReduced } from "../lib/core.js";

/**
 * Intro: o símbolo se desenha, o contador vai a 100 e a cortina sobe.
 * Resolve quando a cortina começa a subir, para a entrada do hero acontecer junto.
 * No celular não há intro: o conteúdo aparece direto, o que mantém o carregamento rápido.
 */
export function runPreloader() {
  return new Promise((resolve) => {
    const root = document.documentElement;
    const el = document.querySelector("[data-preloader]");
    const big = matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)").matches;
    if (!el || !big || prefersReduced() || root.classList.contains("intro-done")) {
      root.classList.add("intro-done");
      el?.remove();
      return resolve(false);
    }
    const count = el.querySelector("[data-preloader-count]");
    const paths = el.querySelectorAll("path");
    paths.forEach((p) => p.setAttribute("pathLength", "1"));
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    const o = { v: 0 };

    gsap.timeline({ onComplete: () => { root.classList.add("intro-done"); el.remove(); } })
      .to(o, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => { count.textContent = Math.round(o.v); } }, 0)
      .to(paths, { strokeDashoffset: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" }, 0.1)
      .add(() => resolve(true), 1.35)
      .to(el, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1.35);
  });
}
