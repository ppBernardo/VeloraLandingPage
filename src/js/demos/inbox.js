import { gsap, setSubtleNumber } from "../lib/core.js";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

const INCOMING = [
  { n: "Carlos E.", i: "CE", m: "Boa tarde! Vocês abrem sábado?", q: "vendas", tag: "Vendas", a: "BR", av: "b" },
  { n: "Fernanda L.", i: "FL", m: "quero cancelar meu pedido", q: "suporte", tag: "Suporte", a: "CA", av: "c" },
  { n: "Rogério S.", i: "RS", m: "o pix caiu?", q: "financeiro", tag: "Financeiro", a: "DI", av: "d" },
  { n: "Paula V.", i: "PV", m: "tem desconto pra atacado?", q: "vendas", tag: "Vendas", a: "AN", av: "a" },
  { n: "Igor N.", i: "IN", m: "não recebi o código de rastreio", q: "suporte", tag: "Suporte", a: "CA", av: "c" },
];
const TAG_CLASS = { vendas: "tag--vendas", suporte: "tag--suporte", financeiro: "tag--fin" };

function makeRow(d) {
  const row = document.createElement("div");
  row.className = "row";
  row.dataset.q = d.q;
  row.innerHTML = `<b class="av av--cust">${d.i}</b>
    <span class="row__body"><span class="row__name">${d.n}</span><span class="row__msg">${d.m}</span></span>
    <span class="row__meta"><span class="tag ${TAG_CLASS[d.q]}">${d.tag}</span><b class="av av--xs av--${d.av}">${d.a}</b></span>`;
  return row;
}

/** Caixa de entrada viva: uma conversa nova chega, ganha fila e responsável, e o contador da fila sobe. */
export function inboxLoop(root) {
  const list = root.querySelector("[data-inbox-list]");
  const counters = {};
  root.querySelectorAll("[data-count]").forEach((el) => {
    counters[el.dataset.count] = { el, v: parseInt(el.textContent, 10) };
  });
  let idx = 0;

  const bump = (key) => {
    const c = counters[key];
    if (!c) return;
    const next = c.v >= 99 ? 1 : c.v + 1;
    setSubtleNumber(c.el, c.v, next);
    c.v = next;
  };

  const arrive = () => {
    const d = INCOMING[idx++ % INCOMING.length];
    const row = makeRow(d);
    const agent = row.querySelector(".av--xs");
    const state = Flip.getState(list.children);
    list.prepend(row);
    gsap.set(agent, { scale: 0, opacity: 0 });
    Flip.from(state, {
      duration: 0.6,
      ease: "power3.out",
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }),
    });
    gsap.to(agent, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2.2)", delay: 0.75 });
    gsap.delayedCall(0.75, () => { bump("all"); bump(d.q); });
    while (list.children.length > 7) list.lastElementChild.remove();
  };

  const loop = gsap.timeline({ repeat: -1, paused: true });
  loop.call(arrive, null, 2.6).to({}, { duration: 0.6 });
  return loop;
}
