/**
 * Chave Mensal/Anual dos planos. Sem JS a página mostra o mensal, com o valor anual logo abaixo.
 * Os preços vêm dos atributos data-mensal e data-anual do HTML, iguais ao catálogo da plataforma.
 * Os botões de cada plano levam o plano e a periodicidade para o cadastro (?plano=...&periodicidade=...).
 */
export function initBilling() {
  const group = document.querySelector("[data-billing]");
  if (!group) return;
  const opts = [...group.querySelectorAll("[data-billing-opt]")];
  const status = document.querySelector("[data-billing-status]");
  const prices = [...document.querySelectorAll("[data-price]")];
  const notes = [...document.querySelectorAll("[data-annual-note]")];
  const ctas = [...document.querySelectorAll("[data-plan-cta]")];

  const apply = (per, announce) => {
    opts.forEach((o) => {
      const on = o.dataset.billingOpt === per;
      o.setAttribute("aria-checked", String(on));
      o.tabIndex = on ? 0 : -1;
    });
    group.dataset.value = per;
    prices.forEach((p) => { p.querySelector("b").textContent = p.dataset[per]; });
    notes.forEach((n) => { n.textContent = n.dataset[per]; });
    ctas.forEach((a) => {
      try {
        const url = new URL(a.href);
        url.searchParams.set("plano", a.dataset.planCta);
        url.searchParams.set("periodicidade", per);
        a.href = url.toString();
      } catch { /* href fora do padrão: mantém como está */ }
    });
    if (announce && status) {
      status.textContent = per === "anual"
        ? "Mostrando preços com cobrança anual, 2 meses grátis."
        : "Mostrando preços com cobrança mensal.";
    }
  };

  opts.forEach((o, i) => {
    o.addEventListener("click", () => apply(o.dataset.billingOpt, true));
    // Setas trocam a opção, como num grupo de rádio
    o.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const next = opts[(i + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + opts.length) % opts.length];
      next.focus();
      apply(next.dataset.billingOpt, true);
    });
  });

  // ?periodicidade=anual no endereço abre já no anual (útil em campanhas e links diretos)
  const inicial = new URLSearchParams(location.search).get("periodicidade") === "anual" ? "anual" : "mensal";
  apply(inicial, false);
}
