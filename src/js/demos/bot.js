import { gsap, MOTION_OK, playWhileVisible } from "../lib/core.js";

/** Chatbot: a conversa no celular avança junto com o fluxo, que destaca a etapa em execução. */
export default function bot(app) {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const nodes = [...app.querySelectorAll("[data-node]")];
    const opt = app.querySelector("[data-opt]");
    const msgs = [...app.querySelectorAll("[data-bot-msg]")];
    const activate = (i) => () => nodes.forEach((n, k) => n.classList.toggle("is-active", k === i));
    const pick = (on) => () => opt.classList.toggle("is-picked", on);
    const showMsg = (m) => ({ opacity: 1, y: 0, duration: 0.4, ease: "power3.out" });

    gsap.set(msgs, { opacity: 0, y: 10 });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.4, paused: true });
    tl.call(activate(-1), null, 0).call(pick(false), null, 0)
      .call(activate(0), null, 0.4).to(msgs[0], showMsg(), 0.4)
      .call(activate(1), null, 1.3).to(msgs[1], showMsg(), 1.5)
      .to(msgs[2], showMsg(), 2.9).call(pick(true), null, 2.9)
      .call(activate(2), null, 3.5).to(msgs[3], showMsg(), 3.8)
      .call(activate(3), null, 4.9).to(msgs[4], showMsg(), 5.1)
      .to(msgs, { opacity: 0, y: -6, duration: 0.3, stagger: 0.03 }, 7.6)
      .call(activate(-1), null, 7.6).call(pick(false), null, 7.6)
      .set(msgs, { y: 10 }, 8);

    const st = playWhileVisible(app, tl);
    return () => {
      st.kill();
      tl.kill();
      activate(-1)();
      pick(false)();
    };
  });
}
