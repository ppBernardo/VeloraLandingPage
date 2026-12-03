/** transitions.dev · Accordion expand. O CSS cuida da altura e da seta; aqui só alternamos o estado. */
export function initFaq() {
  document.querySelectorAll("[data-faq] .t-acc").forEach((acc) => {
    const head = acc.querySelector(".t-acc-head");
    const panel = acc.querySelector(".t-acc-panel");
    panel.inert = true;
    head.addEventListener("click", () => {
      const open = acc.getAttribute("data-open") === "true";
      acc.setAttribute("data-open", String(!open));
      head.setAttribute("aria-expanded", String(!open));
      panel.inert = open;
    });
  });
}
