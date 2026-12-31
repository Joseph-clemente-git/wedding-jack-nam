"use client";

import gsap from "gsap";
import type { StaticImageData } from "next/image";
import { type KeyboardEvent, useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Art, Icon } from "@/components/art";
import { Photo } from "@/components/ui";

type Shot = { src: StaticImageData; alt: string; focus: string; verse: string; ref: string };

// One set of keepsakes per photo, repeated when there are more than six.
const keepsakes = [
  <><Art id="keepsakes/tape" sizes="9rem" className="absolute -top-[7%] left-[34%] w-[32%] -rotate-3" /><Art id="botanicals/cosmos-peach" sizes="6rem" className="absolute -bottom-[9%] -left-[6%] w-[24%]" /></>,
  <><Art id="keepsakes/clip" sizes="3rem" className="absolute -top-[9%] left-[8%] w-[8%] rotate-12" /><Art id="botanicals/forget-me-not" sizes="6rem" className="absolute -bottom-[12%] -right-[5%] w-[25%]" /></>,
  <><Art id="keepsakes/tape" sizes="9rem" className="absolute -top-[6%] left-[38%] w-[30%] rotate-6" /><Art id="keepsakes/heart-seal" sizes="5rem" className="absolute -bottom-[7%] -right-[3%] w-[18%] drop-shadow-md" /></>,
  <><Art id="keepsakes/clip" sizes="3rem" className="absolute -bottom-[7%] left-[7%] w-[8%] rotate-[170deg]" /><Art id="botanicals/leaf-sprig" sizes="6rem" className="absolute -right-[6%] -top-[9%] w-[22%]" /></>,
  <><Art id="keepsakes/tape" sizes="9rem" className="absolute -top-[7%] left-[33%] w-[32%] -rotate-2" /><Art id="keepsakes/bow" sizes="8rem" className="absolute -bottom-[13%] -right-[7%] z-10 w-[30%] drop-shadow-md" /></>,
  <><Art id="keepsakes/clip" sizes="3rem" className="absolute -top-[9%] right-[8%] w-[8%] -rotate-12" /><Art id="keepsakes/stamp" sizes="5rem" className="absolute -bottom-[8%] left-[4%] w-[17%] -rotate-6 drop-shadow-md" /></>,
];
const turns = [-4, 0.5, 4, -5, 1, 4.5];

export function Gallery({ shots }: { shots: Shot[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  // 0..1 values that GSAP moves: the photo is in its frame or fully open, and how much of the paper and the words shows.
  const view = useRef({ open: 0, paper: 0, words: 0 });
  const held = useRef<HTMLImageElement>(null); // the small photo whose frame is empty now

  const home = useRef<HTMLButtonElement>(null); // gets the focus when the viewer closes. `current` can still change during a scroll

  /** Ends any movement and puts everything back to its normal look. */
  const settle = useCallback(() => {
    gsap.killTweensOf(view.current);
    if (held.current) held.current.style.visibility = "";
    held.current = null;
    for (const name of ["--paper", "--words"]) dialog.current?.style.removeProperty(name);
    strip.current?.querySelectorAll("img").forEach((img) => { img.style.transform = img.style.clipPath = ""; });
  }, []);

  // Close the viewer when the guest leaves the page: Next keeps the page and its state.
  useLayoutEffect(() => {
    const d = dialog.current;
    return () => { settle(); d?.close(); };
  }, [settle]);

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smallPhoto = (i: number) => thumbs.current[i]!.querySelector("img")!;

  /** Takes the small photo out of its frame. Returns a function that draws the large one at view.open. */
  const pickUp = (i: number) => {
    if (held.current) held.current.style.visibility = "";
    const small = smallPhoto(i), large = strip.current!.children[i].querySelector("img")!;
    held.current = small;
    small.style.visibility = "hidden";
    // On a slow connection one of the two files can still be missing. The other one stands in for it. With both missing, the blurred previews stay.
    if (!large.naturalWidth && small.naturalWidth) large.style.background = `url("${small.currentSrc}") center / contain no-repeat`;
    if (!small.naturalWidth && large.naturalWidth) small.style.background = `url("${large.currentSrc}") ${shots[i].focus} / cover no-repeat`;

    const a = small.getBoundingClientRect(), b = large.parentElement!.getBoundingClientRect();
    const { naturalWidth: W, naturalHeight: H } = [small, large].find((img) => img.naturalWidth) ?? { naturalWidth: 4, naturalHeight: 3 };
    const cover = Math.max(small.offsetWidth / W, small.offsetHeight / H), contain = Math.min(b.width / W, b.height / H);
    // The part of the picture that the frame shows (object-fit: cover), as a box inside the large picture (contain).
    const [fx, fy] = shots[i].focus.split(" ").map((f) => parseFloat(f) / 100);
    const w = (small.offsetWidth / cover) * contain, h = (small.offsetHeight / cover) * contain;
    const left = (b.width - W * contain) / 2 + (W * contain - w) * fx, top = (b.height - H * contain) / 2 + (H * contain - h) * fy;
    const crop = [top, b.width - left - w, b.height - top - h, left];
    // Put the middle of that box on the middle of the frame, with the same tilt.
    const scale = cover / contain, turn = turns[i % turns.length], angle = (turn * Math.PI) / 180;
    const ox = (left + w / 2 - b.width / 2) * scale, oy = (top + h / 2 - b.height / 2) * scale;
    const x = a.left + a.width / 2 - b.left - b.width / 2 - ox * Math.cos(angle) + oy * Math.sin(angle);
    const y = a.top + a.height / 2 - b.top - b.height / 2 - ox * Math.sin(angle) - oy * Math.cos(angle);

    return () => {
      const { open: k, paper, words } = view.current, away = 1 - k;
      large.style.transform = `translate(${x * away}px,${y * away}px) rotate(${turn * away}deg) scale(${scale * away + k})`;
      large.style.clipPath = `inset(${crop.map((c) => `${c * away - 40 * k}px`).join(" ")})`; // past the edge when open, for the shadow
      dialog.current!.style.setProperty("--paper", String(paper));
      dialog.current!.style.setProperty("--words", String(words));
    };
  };

  function show(i: number) {
    home.current = thumbs.current[i];
    flushSync(() => { setOpen(true); setCurrent(i); }); // the large photo must exist before it can move
    dialog.current!.showModal();
    strip.current!.scrollTo({ left: i * strip.current!.clientWidth, behavior: "instant" });
    if (calm()) return;
    const draw = pickUp(i);
    Object.assign(view.current, { open: 0, paper: 0, words: 0 });
    draw();
    gsap.timeline({ onUpdate: draw })
      .to(view.current, { open: 1, duration: 0.55, ease: "power3.out" }, 0)
      .to(view.current, { paper: 1, duration: 0.3, ease: "none" }, 0)
      .to(view.current, { words: 1, duration: 0.25, ease: "none" }, 0.25);
  }

  function close() {
    const d = dialog.current!, thumb = thumbs.current[current]!;
    home.current = thumb;
    // The guest may have moved on to a photo that is off the screen, or that has not come in yet (see Motion).
    gsap.set(thumb.parentElement, { autoAlpha: 1, y: 0 });
    const { top, bottom } = thumb.getBoundingClientRect();
    if (top < 0 || bottom > innerHeight) thumb.scrollIntoView({ block: "center", behavior: "instant" });
    if (calm()) return d.close();
    strip.current!.scrollTo({ left: current * strip.current!.clientWidth, behavior: "instant" }); // a swipe can still be running
    gsap.killTweensOf(view.current);
    const draw = pickUp(current);
    gsap.timeline({ onUpdate: draw, onComplete: () => { settle(); d.close(); } })
      .to(view.current, { words: 0, duration: 0.12, ease: "none" }, 0)
      .to(view.current, { open: 0, duration: 0.4, ease: "power2.inOut" }, 0)
      .to(view.current, { paper: 0, duration: 0.3, ease: "none" }, 0.05);
  }

  const step = (by: number) => {
    const next = Math.min(shots.length - 1, Math.max(0, current + by));
    strip.current!.scrollTo({ left: next * strip.current!.clientWidth, behavior: calm() ? "instant" : "smooth" });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, Home: -shots.length, End: shots.length }[e.key];
    if (by) { e.preventDefault(); step(by); }
  };

  const round = "grid size-12 cursor-pointer place-items-center rounded-full bg-olive text-ivory shadow-paper transition hover:bg-olive-deep disabled:cursor-default disabled:opacity-35";
  return (
    <>
      <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-x-5 gap-y-11 sm:gap-x-10 sm:gap-y-16 lg:grid-cols-3">
        {shots.map((shot, i) => (
          <li key={i} data-reveal>
            <button type="button" ref={(el) => { thumbs.current[i] = el; }} onClick={() => show(i)} aria-label={`Open photo ${i + 1}: ${shot.alt}`} style={{ rotate: `${turns[i % turns.length]}deg` }} className="paper relative block w-full cursor-zoom-in p-[3.5%] shadow-paper transition duration-300 hover:z-10 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-[0_2px_3px_rgb(91_70_50/0.18),0_22px_34px_-8px_rgb(91_70_50/0.4)] focus-visible:-translate-y-1.5">
              <span className="relative block aspect-[4/3] shadow-[inset_0_0_3px_rgb(91_70_50/0.5)]"><Photo src={shot.src} alt="" sizes="(max-width: 1024px) 46vw, 20rem" focus={shot.focus} eager={i < 2} /></span>
              <span aria-hidden className="pointer-events-none absolute inset-0">{keepsakes[i % keepsakes.length]}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onKeyDown={onKeyDown}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClose={() => { setOpen(false); settle(); home.current?.focus({ preventScroll: true }); }}
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-olive backdrop:bg-transparent"
      >
        <div className="paper absolute inset-0 opacity-[calc(var(--paper,1)*0.97)]" />
        {/* A native scroll strip: swipe, trackpad and momentum come from the browser. */}
        <div ref={strip} tabIndex={-1} onScroll={(e) => { const w = e.currentTarget.clientWidth; if (w && open) setCurrent(Math.round(e.currentTarget.scrollLeft / w)); }} className="viewer absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-contain">
          {shots.map((shot, i) => (
            <figure key={i} className="flex h-full w-full shrink-0 snap-center snap-always flex-col items-center justify-center gap-5 px-4 pb-26 pt-20 sm:px-24 [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:pb-22 [@media(max-height:500px)]:pt-4" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
              {/* The dialog is always in the page, so load the large files only when it is open. */}
              <span className="relative min-h-0 w-full max-w-5xl flex-1">{open && Math.abs(i - current) < 2 ? <Photo src={shot.src} alt={shot.alt} sizes="100vw" eager className="bg-contain! object-contain! drop-shadow-xl" /> : null}</span>
              <figcaption className="text-balance text-center text-[clamp(1.25rem,5.6vw,1.5rem)] leading-snug opacity-[var(--words,1)]"><q className="italic">{shot.verse}</q> <cite className="mt-1 block text-lg leading-snug not-italic">{shot.ref}</cite></figcaption>
            </figure>
          ))}
        </div>
        <div className="opacity-[var(--words,1)]">
          <button type="button" onClick={close} aria-label="Close photo viewer" className={`${round} absolute right-4 top-4 sm:right-10 sm:top-8`}><Icon name="close" /></button>
          <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-6">
            <button type="button" onClick={() => step(-1)} disabled={current === 0} aria-label="Previous photo" className={round}><Icon name="back" /></button>
            <p aria-live="polite" className="min-w-16 text-center text-xl tabular-nums lining-nums">{current + 1} / {shots.length}</p>
            <button type="button" onClick={() => step(1)} disabled={current === shots.length - 1} aria-label="Next photo" className={round}><Icon name="arrow" /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}
