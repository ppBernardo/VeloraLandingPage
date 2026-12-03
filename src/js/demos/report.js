import { gsap, ScrollTrigger, MOTION_OK, countTween, setSubtleNumber } from "../lib/core.js";

/** Relatórios: números contam e barras crescem ao entrar na tela; depois o total segue "ao vivo" com troca sutil de dígitos. */
export default function report(app) {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const counters = [...app.querySelectorAll("[data-countup]")];
    const bars = app.querySelectorAll(".bars i");
    const splits = app.querySelectorAll(".split i");
    const live = app.querySelector('.kpi dd[data-countup="1386"]');
    let liveValue = 1386;
    let ticker;

    counters.forEach((c) => { c.textContent = "0".padStart(parseInt(c.dataset.pad || "1", 10), "0"); });
    const tl = gsap.timeline({ paused: true });
    counters.forEach((c) => tl.add(countTween(c, { duration: 1.8, ease: "power3.out" }), 0));
    tl.from(bars, { scaleY: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" }, 0.1)
      .from(splits, { scaleX: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, 0.35);

    const tick = () => {
      const next = liveValue + 1 + Math.floor(Math.random() * 2);
      live.classList.add("t-subtle-number");
      setSubtleNumber(live, liveValue, next);
      liveValue = next;
      ticker = gsap.delayedCall(2.4, tick);
    };

    const st = ScrollTrigger.create({
      trigger: app,
      start: "top 78%",
      end: "bottom top",
      onEnter: () => tl.play(),
      onToggle: (self) => {
        if (self.isActive && tl.progress() === 1) ticker = ticker || gsap.delayedCall(2.4, tick);
        if (!self.isActive) { ticker?.kill(); ticker = null; }
      },
    });
    tl.eventCallback("onComplete", () => { if (st.isActive) ticker = gsap.delayedCall(2.4, tick); });
    if (st.isActive) tl.play();
    else tl.progress(0);

    return () => {
      ticker?.kill();
      st.kill();
      tl.progress(1).kill();
    };
  });
}
