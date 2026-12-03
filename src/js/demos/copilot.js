import { gsap, MOTION_OK, cssMs, playWhileVisible } from "../lib/core.js";

/**
 * Copiloto: transitions.dev "thinking states" narra o que a IA está fazendo,
 * "streaming text" escreve a sugestão, e a atendente usa e envia.
 */
export default function copilot(app) {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const box = app.querySelector("[data-think]");
    const stream = app.querySelector("[data-stream]");
    const useBtn = app.querySelector("[data-copilot-use]");
    const sent = app.querySelector("[data-copilot-sent]");
    const original = stream.textContent.trim();
    let live = box.querySelector(".t-think-text");

    // Palavras em spans (receita streaming text)
    const words = original.split(/\s+/);
    stream.textContent = "";
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.className = "t-stream-w";
      s.textContent = w;
      stream.appendChild(s);
      if (i < words.length - 1) stream.appendChild(document.createTextNode(" "));
      return s;
    });

    const swap = (text) => () => {
      if (live.textContent === text) return;
      const gap = cssMs("--think-gap", 50);
      const leaving = live;
      leaving.classList.add("is-exit");
      const next = document.createElement("span");
      next.className = "t-think-text is-enter-start";
      next.textContent = text;
      next.setAttribute("data-text", text);
      box.appendChild(next);
      live = next;
      setTimeout(() => { void next.offsetWidth; next.classList.remove("is-enter-start"); }, gap);
      setTimeout(() => leaving.remove(), cssMs("--think-swap", 150) + gap);
    };
    const wipe = () => {
      spans.forEach((s) => { s.style.transition = "none"; s.classList.remove("is-in"); });
      void stream.offsetWidth;
      spans.forEach((s) => { s.style.transition = ""; });
    };

    const gapS = cssMs("--stream-gap", 55) / 1000;
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.8, paused: true });
    tl.call(wipe, null, 0)
      .set(sent, { opacity: 0, y: 10 }, 0)
      .call(swap("Lendo a conversa"), null, 0.05)
      .call(swap("Consultando a base de conhecimento"), null, 1.35)
      .call(swap("Escrevendo sugestão"), null, 2.65);
    spans.forEach((s, i) => tl.call(() => s.classList.add("is-in"), null, 3.1 + i * gapS));
    const done = 3.1 + spans.length * gapS + 0.6;
    tl.call(swap("Sugestão pronta"), null, done)
      .to(useBtn, { scale: 0.93, duration: 0.12, ease: "power2.out" }, done + 0.9)
      .to(useBtn, { scale: 1, duration: 0.45, ease: "back.out(3)" }, done + 1.02)
      .to(sent, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, done + 1.1)
      .call(swap("Sugestão usada"), null, done + 1.2);

    wipe();
    gsap.set(sent, { opacity: 0, y: 10 });
    const st = playWhileVisible(app, tl);

    return () => {
      st.kill();
      tl.kill();
      stream.textContent = original;
      box.querySelectorAll(".t-think-text").forEach((t, i) => i && t.remove());
      live = box.querySelector(".t-think-text");
      live.className = "t-think-text";
      live.textContent = "Sugestão pronta";
      live.setAttribute("data-text", "Sugestão pronta");
    };
  });
}
