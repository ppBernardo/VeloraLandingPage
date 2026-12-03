import { animate } from "motion/mini";
import { hover, press, spring } from "motion";
import { prefersReduced } from "../lib/core.js";

/** Microinterações com Motion: hover, toque e foco em botões. (Os cartões de plano inclinam em 3D, em story.js.) */
const soft = { type: spring, bounce: 0.15, visualDuration: 0.3 };
const snappy = { type: spring, bounce: 0, visualDuration: 0.15 };

export function initMicro() {
  if (prefersReduced()) return;

  hover(".btn", (el) => {
    const arrow = el.querySelector(".btn__arrow");
    animate(el, { transform: "scale(1.03)" }, soft);
    if (arrow) animate(arrow, { transform: "translateX(4px)" }, soft);
    return () => {
      animate(el, { transform: "scale(1)" }, soft);
      if (arrow) animate(arrow, { transform: "translateX(0px)" }, soft);
    };
  });

  press(".btn, .menu-toggle", (el) => {
    animate(el, { transform: "scale(0.96)" }, snappy);
    return () => animate(el, { transform: "scale(1)" }, soft);
  });

  // Foco pelo teclado recebe o mesmo destaque do hover
  document.addEventListener("focusin", (e) => {
    const el = e.target.closest?.(".btn");
    if (el && el.matches(":focus-visible")) animate(el, { transform: "scale(1.03)" }, soft);
  });
  document.addEventListener("focusout", (e) => {
    const el = e.target.closest?.(".btn");
    if (el) animate(el, { transform: "scale(1)" }, soft);
  });
}
