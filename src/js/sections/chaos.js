import { gsap, ScrollTrigger, posIn } from "../lib/core.js";

/**
 * Assinatura da página: as bolhas soltas (caos) voam para as filas (ordem).
 * O HTML já está no estado "ordem", que é a versão estática completa.
 * Aqui cada bolha recebe um deslocamento até sua posição de caos e a rolagem a traz de volta.
 */
const SCALES = [1.06, 0.94, 1, 1.12, 0.96, 1.08, 0.92, 1.02, 1.1, 0.95, 1.04, 0.9];

export function initChaos() {
  const section = document.querySelector("[data-chaos]");
  if (!section) return;
  const board = section.querySelector("[data-chaos-board]");
  const lineA = section.querySelector("[data-chaos-a]");
  const lineB = section.querySelector("[data-chaos-b]");
  const pains = section.querySelectorAll("[data-chaos-pains] li");
  const resolve = section.querySelector("[data-chaos-resolve]");
  const heads = section.querySelectorAll("[data-queue-head]");
  const eyebrow = section.querySelector("[data-chaos-eb]");
  const [ebA, ebB] = eyebrow.children;

  const mm = gsap.matchMedia();
  mm.add(
    {
      desk: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      mob: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
    },
    (ctx) => {
      const { desk } = ctx.conditions;
      const bubs = [...board.querySelectorAll(".bub")].filter((b) => b.offsetParent !== null);
      const chaosFaces = bubs.map((b) => b.querySelector(".bub__chaos"));
      const orderFaces = bubs.map((b) => b.querySelector(".bub__order"));

      let cache = new Map();
      const onRefreshInit = () => { cache = new Map(); };
      ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
      const target = (b, i) => {
        if (!cache.has(b)) cache.set(b, measure(b, i));
        return cache.get(b);
      };
      const measure = (b, i) => {
        const p = posIn(b, board);
        // O caos ocupa uma área maior que o quadro final, centrada nele
        const W = board.clientWidth * (desk ? 1.08 : 1);
        const H = Math.max(board.clientHeight, window.innerHeight * (desk ? 0.74 : 0.5));
        const ox = (W - board.clientWidth) / 2;
        const oy = (H - board.clientHeight) / 2;
        const sc = SCALES[i % SCALES.length] * (desk ? 1 : 0.86);
        // O balão do caos tem a largura do texto; a origem do transform é a borda esquerda
        const fw = Math.min(b.querySelector(".bub__chaos").offsetWidth, p.w);
        const left = (b.dataset.cx / 100) * Math.max(0, W - fw * sc);
        const cy = (p.h * sc) / 2 + (b.dataset.cy / 100) * Math.max(0, H - p.h * sc);
        return {
          x: left - ox - p.x,
          y: cy - oy - (p.y + p.h / 2),
          r: parseFloat(b.dataset.cr) * (desk ? 1 : 0.6),
          s: sc,
        };
      };
      const chaosVars = {
        x: (i, b) => target(b, i).x,
        y: (i, b) => target(b, i).y,
        rotation: (i, b) => target(b, i).r,
        scale: (i, b) => target(b, i).s,
      };

      gsap.set(chaosFaces, { opacity: 1 });
      gsap.set(orderFaces, { opacity: 0 });

      if (desk) {
        gsap.set(heads, { opacity: 0, y: 8 });
        gsap.set(ebB, { visibility: "visible", opacity: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=190%",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        // 1. O caos se acumula enquanto as dores aparecem
        tl.fromTo(bubs, { ...chaosVars, opacity: 0, scale: 0.4 }, {
          ...chaosVars, opacity: 1, duration: 0.5, stagger: 0.16, ease: "back.out(1.6)",
        }, 0)
          .from(pains, { opacity: 0, y: 14, duration: 0.5, stagger: 0.55, ease: "power2.out" }, 0.2)

        // 2. A virada: a fala muda de caos para ordem
          .to([lineA, ...pains], { opacity: 0, y: -18, duration: 0.5, stagger: 0.04, ease: "power2.in" }, 3.1)
          .to(eyebrow, { y: () => lineA.offsetHeight - lineB.offsetHeight, duration: 0.7, ease: "power3.inOut" }, 3.2)
          .to(ebA, { opacity: 0, duration: 0.3 }, 3.2)
          .to(ebB, { opacity: 1, duration: 0.3 }, 3.45)
          .fromTo(lineB, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 3.45)
          .fromTo(resolve, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 3.6)

        // 3. Cada bolha voa para sua fila e vira uma linha organizada
          .to(bubs, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.4, stagger: 0.12, ease: "power3.inOut" }, 3.4)
          .to(chaosFaces, { opacity: 0, duration: 0.5, stagger: 0.12 }, 3.9)
          .to(orderFaces, { opacity: 1, duration: 0.5, stagger: 0.12 }, 3.9)
          .to(heads, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 5.4)
          .to({}, { duration: 0.8 });

      } else {
        // Celular: sem fixar a tela. A ordem acontece enquanto o quadro passa pela rolagem.
        gsap.set(heads, { opacity: 0, y: 6 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: board,
            start: "top 68%",
            end: "center 42%",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(bubs, chaosVars, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1, stagger: 0.08, ease: "power3.inOut", immediateRender: true }, 0)
          .to(chaosFaces, { opacity: 0, duration: 0.4, stagger: 0.08 }, 0.35)
          .to(orderFaces, { opacity: 1, duration: 0.4, stagger: 0.08 }, 0.35)
          .to(heads, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06 }, 1.05)
          .fromTo([lineB, resolve], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.08 }, 1.1);
      }
      return () => ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
    }
  );
}
