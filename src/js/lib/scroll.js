import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReduced } from "./core.js";

/** Scroll suave (Lenis) sincronizado com o ScrollTrigger. No toque, o scroll continua nativo. */
export let lenis = null;

export function initScroll() {
  // Em telas de toque o scroll nativo já é suave; o Lenis só entra com mouse
  if (prefersReduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return null;
  lenis = new Lenis({ lerp: 0.11 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Links internos rolam com o mesmo scroll suave
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    const id = a?.getAttribute("href");
    if (!id || id.length < 2) return;
    let target = null;
    try { target = document.querySelector(id); } catch { return; }
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: id === "#topo" ? 0 : -72, duration: 1.4 });
    history.replaceState(null, "", id);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
  return lenis;
}
