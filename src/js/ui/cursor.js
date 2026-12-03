import { gsap, prefersReduced } from "../lib/core.js";

/**
 * Cursor que acompanha o mouse (o cursor nativo continua visível) e botões magnéticos.
 * Só em aparelhos com mouse.
 */
export function initCursor() {
  if (prefersReduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const c = document.querySelector("[data-cursor]");
  if (!c) return;
  const label = c.querySelector("[data-cursor-label]");
  const REST = 0.16;
  gsap.set(c, { scale: REST, xPercent: -50, yPercent: -50 });
  const x = gsap.quickTo(c, "x", { duration: 0.35, ease: "power3" });
  const y = gsap.quickTo(c, "y", { duration: 0.35, ease: "power3" });
  let shown = false;

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x(e.clientX);
    y(e.clientY);
    if (!shown) { shown = true; gsap.to(c, { opacity: 1, duration: 0.3 }); }
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { shown = false; gsap.to(c, { opacity: 0, duration: 0.2 }); });

  let state = "";
  const set = (next, scale, text = "") => {
    if (next === state) return;
    state = next;
    label.textContent = text;
    gsap.to(c, { scale, duration: 0.4, ease: "power3.out", overwrite: "auto" });
    gsap.to(label, { opacity: text ? 1 : 0, duration: 0.2, overwrite: true });
  };
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest?.("[data-cursor-hide], a, button, [data-cursor-text]");
    if (!t) return set("rest", REST);
    if (t.matches("[data-cursor-hide]")) return set("hide", 0);
    if (t.matches("a, button")) return set("link", 0.5);
    set("text:" + t.dataset.cursorText, 1, t.dataset.cursorText);
  });

  // Botões magnéticos: o botão é puxado na direção do mouse
  document.querySelectorAll("[data-magnetic]").forEach((m) => {
    const k = m.classList.contains("magnet--big") ? 0.38 : 0.28;
    const mx = gsap.quickTo(m, "x", { duration: 0.6, ease: "power3" });
    const my = gsap.quickTo(m, "y", { duration: 0.6, ease: "power3" });
    m.addEventListener("pointermove", (e) => {
      const r = m.getBoundingClientRect();
      const cx = r.left - gsap.getProperty(m, "x") + r.width / 2;
      const cy = r.top - gsap.getProperty(m, "y") + r.height / 2;
      mx((e.clientX - cx) * k);
      my((e.clientY - cy) * k);
    });
    m.addEventListener("pointerleave", () => { mx(0); my(0); });
  });
}
