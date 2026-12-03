import { gsap } from "../lib/core.js";

/**
 * Como funciona: no desktop a seção fica fixada e a linha avança;
 * a cada passo o número sobe de dentro da máscara e o texto entra.
 * No celular, a linha desce com a rolagem e cada passo entra ao aparecer.
 */
export function initSteps() {
  const section = document.querySelector("[data-steps]");
  if (!section) return;
  const fill = section.querySelector("[data-steps-fill]");
  const steps = [...section.querySelectorAll("[data-step]")];
  const parts = (step) => ({ num: step.querySelector(".step__num > span"), text: step.querySelectorAll("h3, p") });

  const mm = gsap.matchMedia();
  mm.add(
    {
      desk: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
      mob: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
    },
    (ctx) => {
      if (ctx.conditions.desk) {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "+=130%", pin: true, scrub: 0.6 },
        });
        tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 3 }, 0);
        steps.forEach((step, i) => {
          const { num, text } = parts(step);
          tl.fromTo(num, { yPercent: 105 }, { yPercent: 0, duration: 0.45, ease: "power3.out" }, i * 1.15)
            .fromTo(text, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" }, i * 1.15 + 0.12);
        });
        tl.to({}, { duration: 0.4 });
      } else {
        gsap.fromTo(fill, { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: ".steps__list", start: "top 70%", end: "bottom 60%", scrub: 0.5 },
        });
        steps.forEach((step) => {
          const { num, text } = parts(step);
          gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", toggleActions: "play none none reverse" } })
            .fromTo(num, { yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power3.out" })
            .fromTo(text, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }, 0.12);
        });
      }
    }
  );
}
