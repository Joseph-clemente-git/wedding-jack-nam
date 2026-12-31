"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";

/**
 * Scroll motion for the reading pages. The page is complete without it.
 *   data-reveal            fades up when it enters the screen
 *   data-parallax="-40"    moves by that many px while its section passes
 *   data-draw              a line that draws itself downward with the scroll. It is complete when its list is fully on screen
 *   data-step              rows beside that line: each one comes in when the line reaches its dot
 */
export function Motion() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hidden routes stay in the document, so work only with elements that are on the current page.
      const all = (q: string) => gsap.utils.toArray<HTMLElement>(q).filter((el) => el.getClientRects().length > 0);
      const below = all("[data-reveal]").filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
      if (below.length) {
        gsap.set(below, { autoAlpha: 0, y: 16 });
        ScrollTrigger.batch(below, { start: "top 90%", once: true, onEnter: (els) => {
          // After a fast scroll, the blocks that the guest skipped must not hold up the ones on the screen.
          const passed = (el: Element) => el.getBoundingClientRect().bottom < 0;
          const seen = els.filter((el) => !passed(el));
          gsap.set(els.filter(passed), { autoAlpha: 1, y: 0 });
          if (seen.length) gsap.to(seen, { autoAlpha: 1, y: 0, duration: 0.6, stagger: Math.min(0.09, 0.3 / seen.length), ease: "power2.out" });
        } });
      }
      for (const el of all("[data-parallax]")) {
        const by = Number(el.dataset.parallax);
        gsap.fromTo(el, { y: -by }, { y: by, ease: "none", scrollTrigger: { trigger: el.closest("section, footer") ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      }
      for (const el of all("[data-draw]")) {
        const waiting = [...el.parentElement!.querySelectorAll<HTMLElement>("[data-step]")].map((row) => ({
          row,
          enter: gsap.timeline({ paused: true })
            .from(row.querySelector("[data-dot]"), { scale: 0, duration: 0.3, ease: "back.out(2.5)" }, 0)
            .from(row.querySelector("img"), { autoAlpha: 0, scale: 0.7, rotate: -7, duration: 0.55, ease: "back.out(1.5)" }, 0)
            .from(row.querySelectorAll("p"), { autoAlpha: 0, x: 14, duration: 0.45, ease: "power2.out" }, 0),
        }));
        const line = gsap.timeline({
          scrollTrigger: { trigger: el.parentElement, start: "top 78%", end: "bottom bottom", scrub: 0.3 },
          onUpdate: () => {
            const tip = el.offsetTop + el.offsetHeight * line.progress();
            while (waiting.length && waiting[0].row.offsetTop + waiting[0].row.offsetHeight / 2 <= tip) waiting.shift()!.enter.play();
          },
        }).from(el, { scaleY: 0, transformOrigin: "top", ease: "none" });
      }
    });
    return () => mm.revert();
  }, []);
  return null;
}
