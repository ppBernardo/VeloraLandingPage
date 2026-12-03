import { gsap, MOTION_OK } from "../lib/core.js";
import { SplitText } from "../lib/split.js";

/** Hero: o título sobe letra a letra; o conteúdo recua de leve quando o hero sai da tela. */
export function initHero() {
  const hero = document.querySelector("[data-hero-section]");
  if (!hero) return;
  const root = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add(MOTION_OK, () => {
    const q = (k) => hero.querySelector(`[data-hero="${k}"]`);
    const inner = hero.querySelector(".hero__inner");
    const split = SplitText.create(q("title"), { type: "words,chars", mask: "words", wordsClass: "word", aria: "auto" });
    gsap.set("[data-hero]", { opacity: 1 });
    root.classList.add("motion-ready");

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(split.chars, { yPercent: 118, rotate: 8, duration: 1.15, stagger: 0.024 }, 0.05)
      .from(q("eyebrow"), { y: 14, opacity: 0, duration: 0.8 }, 0.35)
      .from(q("lead"), { y: 20, opacity: 0, duration: 0.9 }, 0.7)
      .from(q("cta"), { y: 20, opacity: 0, duration: 0.9 }, 0.8)
      .from(q("hint"), { opacity: 0, duration: 0.8 }, 1.4);

    gsap.to(inner, {
      yPercent: -14, opacity: 0, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom 20%", scrub: true },
    });

    return () => split.revert();
  });
}
