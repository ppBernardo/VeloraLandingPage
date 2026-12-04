import { gsap, ScrollTrigger, MOTION_OK } from "../lib/core.js";
import { SplitText } from "../lib/split.js";

/** Manifesto: as palavras acendem uma a uma conforme a rolagem. */
export function initManifesto() {
  const el = document.querySelector("[data-manifesto]");
  if (!el) return;
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const split = SplitText.create(el, { type: "words", aria: "none" });
    // Anima a cor (e não a opacidade) para o texto manter contraste AA do começo ao fim
    const inSpan = (w) => !!w.closest("span");
    gsap.fromTo(split.words, { color: (i, w) => (inSpan(w) ? "#5b61d6" : "#6f7b91") }, {
      color: (i, w) => (inSpan(w) ? "#a5b4fc" : "#f8fafc"), ease: "none", stagger: 0.1,
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: 0.4 },
    });
    return () => split.revert();
  });
}

/** Revelação do produto: a janela da plataforma começa inclinada e menor e se abre até ocupar a largura. */
export function initReveal() {
  const section = document.querySelector("[data-reveal-section]");
  if (!section) return;
  const fig = section.querySelector("[data-reveal-fig]");
  const app = fig.querySelector(".app");
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const small = matchMedia("(max-width: 899px)").matches;
    gsap.fromTo(fig,
      { scale: small ? 0.9 : 0.74, rotateX: small ? 10 : 20, y: small ? 20 : 60, transformPerspective: 1400, transformOrigin: "50% 0%" },
      { scale: 1, rotateX: 0, y: 0, ease: "none",
        scrollTrigger: { trigger: fig, start: "top 96%", end: "top 18%", scrub: 0.5 } });

    let loop = null;
    let dead = false;
    import("../demos/inbox.js").then((m) => {
      if (dead) return;
      loop = m.inboxLoop(section);
      const st = ScrollTrigger.create({
        trigger: fig, start: "top 85%", end: "bottom 10%",
        onToggle: (self) => {
          app.classList.toggle("is-playing", self.isActive);
          self.isActive ? loop.play() : loop.pause();
        },
      });
      if (st.isActive) { app.classList.add("is-playing"); loop.play(); }
    });
    return () => { dead = true; loop?.kill(); };
  });
}

/** Letreiro: duas faixas em sentidos opostos que aceleram e invertem com a rolagem. */
export function initMarquee() {
  const root = document.querySelector("[data-marquee]");
  if (!root) return;
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const tweens = [...root.querySelectorAll("[data-marquee-row]")].map((row) => {
      const track = row.querySelector(".marquee__track");
      const html = track.innerHTML;
      track.innerHTML = html.repeat(4);
      const dir = parseFloat(row.dataset.marqueeRow);
      const tw = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -25 }, { xPercent: dir > 0 ? -25 : 0, duration: 26, ease: "none", repeat: -1 });
      tw.pause();
      return { tw, track, html };
    });

    let vel = 0, sign = 1, active = false;
    const st = ScrollTrigger.create({
      trigger: root, start: "top bottom", end: "bottom top",
      onToggle: (self) => { active = self.isActive; tweens.forEach((t) => (active ? t.tw.play() : t.tw.pause())); },
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (Math.abs(v) > 20) sign = v < 0 ? -1 : 1;
        vel = Math.min(7, Math.abs(v) / 500);
      },
    });
    const tick = () => {
      if (!active) return;
      vel *= 0.93;
      const ts = sign * (1 + vel);
      tweens.forEach((t) => t.tw.timeScale(ts));
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      tweens.forEach((t) => { t.tw.kill(); t.track.innerHTML = t.html; });
    };
  });
}

/** Pilares empilhados: cada cartão cobre o anterior, que recua e escurece. */
export function initPillars() {
  const root = document.querySelector("[data-pillars]");
  if (!root) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px) and (min-height: 800px) and (prefers-reduced-motion: no-preference)", () => {
    const cards = [...root.querySelectorAll(".pillar")];
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card.querySelector(".pillar__grid"), {
        scale: 0.9, opacity: 0.2, ease: "none", transformOrigin: "50% 30%",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
      });
    });
  });
}

/** Chamada final: selo, texto e botão sobem ao entrar na tela. */
export function initEnding() {
  const cta = document.querySelector(".final__cta");
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    if (cta) {
      gsap.from([".final__badge", ".final__lead", cta.parentElement], {
        y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out",
        scrollTrigger: { trigger: ".final__inner", start: "top 70%", once: true },
      });
    }
  });
}

/**
 * Planos: os cartões viram em 3D, um após o outro, e depois inclinam seguindo o mouse.
 * A inclinação só é ligada quando a entrada termina: as duas animam a mesma rotação,
 * e rodando juntas o cartão podia terminar espelhado.
 */
export function initPlans() {
  const cards = [...document.querySelectorAll(".plan")];
  if (!cards.length) return;
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const offs = [];

    const enableTilt = (card) => {
      if (!fine) return;
      const move = (e) => {
        const r = card.getBoundingClientRect();
        const px = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width) - 0.5;
        const py = gsap.utils.clamp(0, 1, (e.clientY - r.top) / r.height) - 0.5;
        gsap.to(card, { rotationY: px * 10, rotationX: -py * 8, duration: 0.6, ease: "power3.out", overwrite: "auto" });
      };
      const leave = () => gsap.to(card, { rotationY: 0, rotationX: 0, duration: 0.8, ease: "power3.out", overwrite: "auto" });
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      offs.push(() => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); });
    };

    gsap.set(cards, { transformPerspective: 1100 });
    gsap.from(cards, {
      rotationY: -70, rotationX: 10, y: 120, opacity: 0, transformOrigin: "0% 50%",
      duration: 1.3, stagger: 0.14, ease: "expo.out",
      scrollTrigger: { trigger: ".plans__list", start: "top 82%", once: true },
      onComplete: () => cards.forEach((card) => {
        gsap.set(card, { rotationX: 0, rotationY: 0, transformOrigin: "50% 50%" });
        enableTilt(card);
      }),
    });
    return () => offs.forEach((f) => f());
  });
}

/** Demos dos pilares: entram girando em 3D e se endireitam conforme a rolagem. */
export function initDemoTilt() {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    document.querySelectorAll(".pillar__demo").forEach((demo, i) => {
      const dir = demo.closest(".pillar__grid--flip") ? 1 : -1;
      gsap.fromTo(demo,
        { rotationY: 28 * dir, rotationX: 8, z: -160, transformPerspective: 1400, transformOrigin: dir > 0 ? "0% 50%" : "100% 50%" },
        { rotationY: 0, rotationX: 0, z: 0, ease: "none",
          scrollTrigger: { trigger: demo, start: "top 95%", end: "top 30%", scrub: 0.6 } });
    });
  });
}

/**
 * Vídeo: enquanto está na tela, toca sem som e em loop como prévia (só com movimento liberado).
 * Clicar no vídeo ou em "Assistir com som" recomeça do início, já com som e controles. Fora da tela, pausa.
 * Sem JavaScript o vídeo já tem controles nativos; aqui eles só são escondidos durante a prévia.
 */
export function initShowreel() {
  const section = document.querySelector("[data-showreel]");
  if (!section) return;
  const frame = section.querySelector("[data-showreel-frame]");
  const video = section.querySelector("[data-showreel-video]");
  const btn = section.querySelector("[data-showreel-play]");
  const motion = matchMedia(MOTION_OK).matches;
  const saveData = navigator.connection?.saveData;
  let sound = false;
  let visible = false;

  const preview = () => {
    sound = false;
    section.classList.remove("is-sound");
    video.controls = false;
    video.muted = true;
    video.loop = true;
    if (motion && !saveData && visible) video.play().catch(() => {});
  };
  video.controls = false;
  video.muted = true;
  btn.hidden = false;

  const watch = () => {
    sound = true;
    section.classList.add("is-sound");
    video.muted = false;
    video.loop = false;
    video.controls = true;
    video.currentTime = 0;
    video.play().catch(() => {});
    video.focus({ preventScroll: true });
  };
  btn.addEventListener("click", watch);
  // Clicar ou tocar em qualquer ponto do vídeo durante a prévia já começa com som
  video.addEventListener("click", (e) => {
    if (sound) return;
    e.preventDefault();
    watch();
  });
  video.addEventListener("ended", () => { if (sound) { video.currentTime = 0; preview(); } });

  // Carrega e toca só perto da tela; pausa ao sair
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      if (video.preload === "none") video.preload = "auto";
      if (!sound && motion && !saveData) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  }, { rootMargin: "200px 0px" }).observe(frame);

  // A janela do vídeo cresce enquanto entra na tela
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    gsap.fromTo(frame, { scale: 0.84, y: 40 }, {
      scale: 1, y: 0, ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "top 25%", scrub: 0.5 },
    });
  });
}
