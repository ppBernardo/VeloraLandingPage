import { animate } from "motion/mini";
import { ScrollTrigger, cssMs, prefersReduced } from "../lib/core.js";

/** Cabeçalho: borda ao rolar, some ao descer e volta ao subir. Menu do celular com a receita "menu dropdown". */
export function initHeader() {
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (!header) return;

  let hidden = false;
  const setHidden = (next) => {
    if (next === hidden) return;
    hidden = next;
    if (prefersReduced()) return;
    animate(header, { transform: next ? "translateY(-100%)" : "translateY(0%)" }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  };

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle("is-scrolled", y > 8);
      if (menu && !menu.hidden) return;
      if (y < 400) setHidden(false);
      else setHidden(self.direction === 1);
    },
  });

  header.addEventListener("focusin", () => setHidden(false));

  if (!toggle || !menu) return;
  const closeMs = cssMs("--dropdown-close-dur", 150);
  let closeTimer;

  const open = () => {
    clearTimeout(closeTimer);
    menu.hidden = false;
    menu.classList.remove("is-closing");
    void menu.offsetWidth;
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.querySelector(".visually-hidden").textContent = "Fechar menu";
    menu.querySelector("a")?.focus();
  };
  const close = (returnFocus = false) => {
    if (menu.hidden) return;
    menu.classList.remove("is-open");
    menu.classList.add("is-closing");
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector(".visually-hidden").textContent = "Abrir menu";
    closeTimer = setTimeout(() => {
      menu.classList.remove("is-closing");
      menu.hidden = true;
    }, prefersReduced() ? 0 : closeMs);
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => (menu.hidden ? open() : close()));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) close();
  });
}
