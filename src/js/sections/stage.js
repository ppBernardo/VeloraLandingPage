import { gsap, ScrollTrigger, yieldTask } from "../lib/core.js";

/**
 * Palco 3D fixo atrás da página. Os mesmos balões contam a história inteira:
 *   hero: saem do caos e formam a parede de conversas;
 *   manifesto: a parede se desfaz e vira um anel girando;
 *   chamada final: o anel se fecha numa esfera que gira atrás do texto.
 * As seções do meio têm fundo opaco e cobrem o palco; enquanto ele está coberto, a simulação para.
 */
const smooth = (p) => p * p * (3 - 2 * p);
const clamp01 = gsap.utils.clamp(0, 1);

export function initStage({ swarmModule } = {}) {
  const canvas = document.querySelector("[data-swarm]");
  if (!canvas || !swarmModule) return;
  const root = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add({
    small: "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
    large: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  }, (ctx) => {
    const { small } = ctx.conditions;
    let swarm = null;
    let dead = false;
    const triggers = [];

    const load = async () => {
      // No celular o 3D só começa a baixar depois que o texto do hero já entrou
      if (small) await new Promise((r) => setTimeout(r, 1600));
      const m = await swarmModule();
      if (dead || !m) return;
      await yieldTask();
      swarm = await m.createSwarm(canvas, { mobile: small });
      if (!swarm) return;
      await swarm.ready;
      if (dead) return;
      canvas.classList.add("is-ready");
      root.classList.add("has-3d");

      const intro = { v: 1 };
      let p1 = 0, p2 = 0;
      const apply = () => {
        const s1 = smooth(p1), s2 = smooth(p2);
        swarm.state.form = p2 > 0 ? 1 + s2 : s1;
        swarm.state.bg = 0;
        swarm.state.chaos = Math.max(intro.v, Math.sin(Math.PI * p1) * 0.42, Math.sin(Math.PI * p2) * 0.36);
      };
      gsap.to(intro, { v: 0, duration: 2.2, ease: "power2.inOut", onUpdate: apply });

      // Estes gatilhos dependem das seções fixadas acima deles: são recalculados por último
      // (refreshPriority -1) e reaplicam o estado a cada recálculo, por exemplo ao redimensionar a janela.
      const LAST = -1;
      // parede → anel, do topo do hero até o meio do manifesto
      const set1 = (self) => { p1 = clamp01(self.progress); apply(); };
      triggers.push(ScrollTrigger.create({
        trigger: "[data-hero-section]", start: "top top",
        endTrigger: ".manifesto", end: "center center", refreshPriority: LAST,
        onUpdate: set1, onRefresh: set1,
      }));
      // anel → esfera, enquanto a chamada final sobe até o topo
      const set2 = (self) => { p2 = clamp01(self.progress); apply(); };
      triggers.push(ScrollTrigger.create({
        trigger: "[data-final]", start: "top bottom", end: "top top", refreshPriority: LAST,
        onUpdate: set2, onRefresh: set2,
      }));

      // a simulação só roda quando o palco aparece
      const seen = { top: true, end: false };
      const sync = () => swarm.setActive(seen.top || seen.end);
      triggers.push(ScrollTrigger.create({
        // vai até o fim do degradê no topo da seção da plataforma, onde o anel termina de sumir
        trigger: "[data-hero-section]", start: "top bottom", endTrigger: "[data-reveal-section]",
        end: () => "top+=" + Math.round(window.innerHeight * 0.4) + " top", refreshPriority: LAST,
        onToggle: (self) => { seen.top = self.isActive; sync(); },
        onRefresh: (self) => { seen.top = self.isActive; sync(); },
      }));
      triggers.push(ScrollTrigger.create({
        trigger: "[data-final]", start: "top bottom", end: "bottom top", refreshPriority: LAST,
        onToggle: (self) => { seen.end = self.isActive; sync(); },
        onRefresh: (self) => { seen.end = self.isActive; sync(); },
      }));
      sync();
      // As seções fixadas abaixo podem ter sido criadas antes ou depois; recalcula tudo na ordem da página
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    load().catch(() => {});

    return () => {
      dead = true;
      triggers.forEach((t) => t.kill());
      swarm?.destroy();
      canvas.classList.remove("is-ready");
      root.classList.remove("has-3d");
    };
  });
}
