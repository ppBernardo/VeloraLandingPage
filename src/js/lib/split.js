import { gsap, MOTION_OK } from "./core.js";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);
export { SplitText };

/**
 * Títulos marcados com [data-lines] sobem linha a linha de dentro de uma máscara
 * quando entram na tela. Sem movimento, ficam como estão no HTML.
 */
export function initLines() {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, () => {
    const splits = [...document.querySelectorAll("[data-lines]")].map((el) =>
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 120,
            rotationX: -70,
            transformPerspective: 900,
            transformOrigin: "50% 0%",
            duration: 1.25,
            stagger: 0.1,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      })
    );
    return () => splits.forEach((s) => s.revert());
  });
}
