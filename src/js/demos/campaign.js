import { gsap, MOTION_OK, countTween, playWhileVisible } from "../lib/core.js";

/** Campanhas: o botão dispara, as mensagens saem e os contadores de envio, entrega, leitura e resposta sobem. */
export default function campaign(app) {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const btn = app.querySelector("[data-campaign-btn]");
    const status = app.querySelector("[data-campaign-status]");
    const label = status.lastChild;
    const bar = app.querySelector("[data-campaign-bar]");
    const fan = app.querySelectorAll("[data-campaign-fan] i");
    const wrap = app.querySelector("[data-campaign-wrap]");
    const counters = [...app.querySelectorAll("[data-countup]")];
    const setStatus = (t) => () => { label.textContent = t; };

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.2, paused: true });
    tl.call(setStatus("Rascunho"), null, 0)
      .set(bar, { scaleX: 0 }, 0)
      .add(() => counters.forEach((c) => { c.textContent = "0"; }), 0)
      .to(btn, { scale: 0.93, duration: 0.12, ease: "power2.out" }, 0.9)
      .to(btn, { scale: 1, duration: 0.45, ease: "back.out(3)" }, 1.02)
      .call(setStatus("Enviando"), null, 1.05)
      .fromTo(fan,
        { x: 0, y: 0, opacity: 0, scale: 0.6 },
        {
          keyframes: [
            { opacity: 1, scale: 1, duration: 0.15 },
            { x: (i) => wrap.offsetWidth * (0.55 + (i % 3) * 0.15), y: (i) => ((i % 2) ? -2 : 4), duration: 0.8, ease: "power2.out" },
            { opacity: 0, duration: 0.2 },
          ],
          stagger: { each: 0.12, repeat: 2 },
        }, 1.05)
      .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 2.6, ease: "power1.inOut" }, 1.1);

    counters.forEach((c, i) => {
      tl.add(countTween(c, { duration: 2.4 + i * 0.35, ease: "power2.out" }), 1.1 + i * 0.25);
    });
    tl.call(setStatus("Concluída"), null, 4.2);

    // Estado inicial do primeiro ciclo
    gsap.set(bar, { scaleX: 0 });
    counters.forEach((c) => { c.textContent = "0"; });
    label.textContent = "Rascunho";

    const st = playWhileVisible(app, tl);
    return () => {
      st.kill();
      tl.kill();
      label.textContent = "Concluída";
    };
  });
}
