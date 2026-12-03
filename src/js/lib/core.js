import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** Condição de movimento usada em todo o site. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const prefersReduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lê um token de duração (ms) do :root. */
export function cssMs(name, fallback) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

/**
 * Posição de `el` dentro de `ancestor` somando offsets.
 * Ignora transforms, então funciona no meio de uma animação.
 */
export function posIn(el, ancestor) {
  let x = 0, y = 0, node = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** Devolve o controle ao navegador entre tarefas, para não criar uma tarefa longa. */
export const yieldTask = () => new Promise((r) => setTimeout(r, 0));

export const formatBR = (n, pad = 0) => {
  const s = Math.round(n).toLocaleString("pt-BR");
  return pad ? s.padStart(pad, "0") : s;
};

/** Tween que conta um número de 0 até data-countup (pausável dentro de timelines). */
export function countTween(el, { duration = 1.6, ease = "power2.out", from = 0 } = {}) {
  const target = parseFloat(el.dataset.countup);
  const pad = parseInt(el.dataset.pad || "0", 10);
  const proxy = { v: from };
  return gsap.fromTo(proxy, { v: from }, {
    v: target, duration, ease,
    onUpdate: () => { el.textContent = formatBR(proxy.v, pad); },
  });
}

/**
 * transitions.dev · Number subtle change.
 * Troca só os dígitos que mudaram, subindo ou descendo com o valor.
 */
export function setSubtleNumber(el, prevValue, nextValue) {
  const prev = formatBR(prevValue);
  const str = formatBR(nextValue);
  const sameLength = prev.length === str.length;
  el.style.setProperty("--subtle-dir", nextValue >= prevValue ? "1" : "-1");
  el.classList.remove("is-animating");
  el.replaceChildren();
  [...str].forEach((ch, i) => {
    if (sameLength && prev[i] === ch) { el.append(ch); return; }
    const slot = document.createElement("span");
    slot.className = "t-subtle-slot";
    if (sameLength) {
      const old = document.createElement("span");
      old.className = "t-subtle-old";
      old.setAttribute("aria-hidden", "true");
      old.textContent = prev[i];
      slot.appendChild(old);
    }
    const fresh = document.createElement("span");
    fresh.className = "t-subtle-new";
    fresh.textContent = ch;
    slot.appendChild(fresh);
    el.appendChild(slot);
  });
  void el.offsetHeight;
  el.classList.add("is-animating");
}

/**
 * Toca uma timeline só enquanto o elemento está visível.
 * Fora da tela ela pausa, para não gastar CPU.
 */
export function playWhileVisible(el, tl) {
  const st = ScrollTrigger.create({
    trigger: el,
    start: "top 88%",
    end: "bottom 12%",
    onToggle: (self) => {
      el.classList.toggle("is-playing", self.isActive);
      self.isActive ? tl.play() : tl.pause();
    },
  });
  if (st.isActive) { el.classList.add("is-playing"); tl.play(); }
  return st;
}
