import { gsap, ScrollTrigger, MOTION_OK, posIn, playWhileVisible } from "../lib/core.js";

/** Atendimento: cada conversa aparece na entrada e é encaminhada para a fila e o atendente certos. */
export default function route(app) {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const entry = app.querySelector("[data-route-entry]");
    const hint = entry.querySelector("span");
    const chips = [...app.querySelectorAll("[data-chip]")];
    const order = [0, 2, 4, 1, 3]; // alterna as filas, como numa distribuição real

    const toEntry = (chip) => {
      const e = posIn(entry, app);
      const c = posIn(chip, app);
      return { x: e.x + (e.w - c.w) / 2 - c.x, y: e.y + (e.h - c.h) / 2 - c.y };
    };

    gsap.set(chips, { opacity: 0 });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });
    order.forEach((ci, n) => {
      const chip = chips[ci];
      const at = n * 1.35;
      tl.fromTo(chip,
        { x: () => toEntry(chip).x, y: () => toEntry(chip).y, opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }, at)
        .to(hint, { opacity: 0, duration: 0.15 }, at)
        .to(chip, { x: 0, y: 0, duration: 0.75, ease: "power3.inOut" }, at + 0.5)
        .to(hint, { opacity: 1, duration: 0.2 }, at + 0.95);
    });
    tl.to(chips, { opacity: 0, duration: 0.35, stagger: 0.04 }, "+=1.6");

    const refresh = () => { const p = tl.progress(); tl.progress(0).invalidate().progress(p); };
    ScrollTrigger.addEventListener("refresh", refresh);
    const st = playWhileVisible(app, tl);

    return () => {
      ScrollTrigger.removeEventListener("refresh", refresh);
      st.kill();
      tl.kill();
    };
  });
}
