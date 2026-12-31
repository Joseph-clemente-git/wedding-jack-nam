"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Art, Butterfly, Icon } from "@/components/art";
import { PERSPECTIVE } from "@/components/perspective";
import { SceneLayer } from "@/components/SceneLayer";
import { Photo } from "@/components/ui";
import { couple, date, photos, rsvpUrl } from "@/content";

const InviteScene = dynamic(() => import("@/components/three/InviteScene"), { ssr: false });

/** Center x, center y and width, in % of the board. */
type Spot = [x: number, y: number, w: number];
type Sheet = { model: "Date" | "Ticket" | "Rsvp" | "Tag" | "Instant"; ratio: number; x?: number; y?: number; w?: number; r?: number; z?: number; photo?: string };
export type Piece = {
  id: string;
  tall: Spot;
  wide: Spot;
  turn: number;
  sheets: Sheet[];
  /** Position in px and degrees. GSAP changes it; the HTML and the 3D paper both follow it. */
  state: { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
  el: HTMLElement | null;
};

const small = (src: string) => getImageProps({ src, alt: "", width: 640, height: 640 }).props.src;
const piece = (id: string, tall: Spot, wide: Spot, turn: number, ...sheets: Sheet[]): Piece =>
  ({ id, tall, wide, turn, sheets, el: null, state: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: turn, s: 1 } });

const [first, second] = photos.gallery;
const makePieces = () => [
  piece("envelope", [68.5, 18.6, 41], [49.6, 27.6, 29], 0),
  piece("portrait", [28.5, 19, 37], [19.6, 35, 23], -6, { model: "Instant", ratio: 595 / 461, photo: small(photos.envelope) }),
  piece("date", [50, 41.5, 36], [82.3, 35, 20.5], 3, { model: "Date", ratio: 552 / 456 }),
  piece("entourage", [27.5, 62.8, 44], [17.8, 75.5, 23], -3, { model: "Ticket", ratio: 378 / 558 }),
  piece("rsvp", [74, 62.6, 32], [38.7, 76, 17], 1, { model: "Rsvp", ratio: 556 / 445 }),
  piece("details", [27.5, 82.5, 39], [58.2, 75.2, 19], 0, { model: "Tag", ratio: 567 / 484 }),
  piece("gallery", [72, 82, 46], [81.6, 74.5, 27], 1,
    { model: "Instant", ratio: 595 / 461, x: 0.23, y: -0.03, w: 0.5, r: -5, photo: small(second.src) },
    { model: "Instant", ratio: 595 / 461, x: -0.21, y: 0.02, w: 0.56, r: 7, z: 0.03, photo: small(first.src) }),
];

const css = ({ x, y, z, rx, ry, rz, s }: Piece["state"]) =>
  `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;
const rad = Math.PI / 180;

/** When each piece leaves the envelope and how it lands, in the order of makePieces. Heavy pieces stop softly, light ones overshoot. */
const arrival = [
  { at: 0, time: 0.5, land: "power2.out" },
  { at: 0.15, time: 1.1, land: "power3.out" },
  { at: 0.35, time: 1, land: "power2.out" },
  ...[0.55, 0.65, 0.75, 0.85].map((at) => ({ at, time: 0.95, land: "back.out(1.4)" })),
];
const LANDED = 1.85; // seconds, just after the last piece

export function InviteBoard() {
  const router = useRouter();
  const board = useRef<HTMLDivElement>(null);
  const leaving = useRef<gsap.core.Timeline>(null);
  const [pieces] = useState(makePieces);
  // The scene reads radians. Same objects, so there is nothing to keep in sync.
  const [forScene] = useState(() => pieces.map((p) => new Proxy(p, {
    get: (t, k: keyof Piece) => (k === "state" ? { ...t.state, rx: t.state.rx * rad, ry: t.state.ry * rad, rz: t.state.rz * rad } : t[k]),
  })));
  const [landed, setLanded] = useState(false);
  const [show3D, setShow3D] = useState(false);

  const paint = (p: Piece) => { if (p.el) p.el.style.transform = css(p.state); };
  const move = (p: Piece, to: gsap.TweenVars) =>
    gsap.to(p.state, { duration: 0.45, ease: "power2.out", overwrite: "auto", ...to, onUpdate: () => paint(p) });

  // The pieces fly out of the envelope. This also resets them for a guest who comes back.
  useLayoutEffect(() => {
    const from = pieces[0].el!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    board.current!.style.animation = "none"; // the fade is for the time before this script runs
    // Building the 3D scene stops the page for a moment, so do it when no card is in the air.
    const rest3D = gsap.delayedCall(LANDED, () => { if (!leaving.current) setLanded(true); });
    pieces.forEach((p, i) => {
      const rest = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: p.turn, s: 1 };
      Object.assign(p.state, rest);
      paint(p);
      if (calm || !p.el) return;
      const { at, time, land } = arrival[i];
      Object.assign(p.state, i ? { x: from.offsetLeft - p.el.offsetLeft, y: from.offsetTop - p.el.offsetTop, z: -60, s: 0.25, rz: p.turn + (i % 2 ? -40 : 40), rx: 30 } : { y: 12 });
      paint(p);
      gsap.fromTo(p.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay: at });
      // Sideways first, then down: two eases on one path make an arc.
      gsap.timeline({ delay: at, onUpdate: () => paint(p) })
        .to(p.state, { x: 0, duration: time, ease: "power3.out" }, 0)
        .to(p.state, { y: 0, duration: time, ease: "power1.inOut" }, 0)
        .to(p.state, { z: 0, rx: 0, rz: p.turn, s: 1, duration: time, ease: land }, 0);
    });
    return () => {
      rest3D.kill();
      setLanded(false);
      leaving.current?.kill();
      leaving.current = null;
      pieces.forEach((p) => { gsap.killTweensOf(p.state); gsap.killTweensOf(p.el); });
      gsap.set("[data-invite-veil]", { autoAlpha: 0 });
    };
  }, [pieces]);

  const tilt = (p: Piece) => (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || leaving.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    move(p, { rx: (0.5 - (e.clientY - r.top) / r.height) * 16, ry: ((e.clientX - r.left) / r.width - 0.5) * 18 });
  };
  const lift = (p: Piece) => () => { if (!leaving.current) move(p, { z: 55, s: 1.02, rz: p.turn + (p.turn > 0 ? 2 : -2) }); };
  const drop = (p: Piece) => () => { if (!leaving.current) move(p, { z: 0, rx: 0, ry: 0, s: 1, rz: p.turn, duration: 0.7 }); };

  // The chosen piece comes up to the guest, then the next page opens on the same paper.
  const choose = (p: Piece, href: string) => (e: MouseEvent) => {
    const plainClick = e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
    if (!plainClick || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (leaving.current || !board.current || !p.el) return;
    const b = board.current;
    const tl = gsap.timeline({ onComplete: () => router.push(href), onUpdate: () => pieces.forEach(paint) });
    leaving.current = tl;
    pieces.forEach((q) => gsap.killTweensOf(q.state));
    const seen = b.getBoundingClientRect(); // aim for the middle of the screen, also after a scroll
    tl.to(p.state, { x: b.offsetWidth / 2 - p.el.offsetLeft, y: innerHeight / 2 - seen.top - p.el.offsetTop, z: PERSPECTIVE * 0.6, rx: 0, ry: 0, duration: 0.75, ease: "power2.in" }, 0)
      .to(p.state, { s: 1.08, rz: 0, duration: 0.25, ease: "power2.out" }, 0) // an answer to the tap at once
      .to(pieces.filter((q) => q !== p).map((q) => q.state), { x: 0, y: 0, z: -90, rx: 0, ry: 0, s: 1, duration: 0.5, ease: "power2.out" }, 0)
      .to("[data-invite-veil]", { autoAlpha: 1, duration: 0.3, ease: "none" }, 0.5);
  };

  const place = (p: Piece) => ({
    "--x": `${p.tall[0]}%`, "--y": `${p.tall[1]}%`, "--w": `${p.tall[2]}%`,
    "--lx": `${p.wide[0]}%`, "--ly": `${p.wide[1]}%`, "--lw": `${p.wide[2]}%`,
    transform: css({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: p.turn, s: 1 }),
  }) as CSSProperties;
  const spot = "absolute left-(--x) top-(--y) block w-(--w) landscape:left-(--lx) landscape:top-(--ly) landscape:w-(--lw)";

  const card = (id: string, children: ReactNode, href?: string, label?: string) => {
    const p = pieces.find((q) => q.id === id)!;
    const shared = {
      ref: (el: HTMLElement | null) => { p.el = el; },
      style: place(p),
      className: `${spot} @container`,
      onPointerEnter: lift(p), onPointerMove: tilt(p), onPointerLeave: drop(p), onFocus: lift(p), onBlur: drop(p),
    };
    if (!href) return <div {...shared}>{children}</div>;
    if (href.startsWith("/")) return <Link {...shared} href={href} aria-label={label} onClick={choose(p, href)}>{children}</Link>;
    return <a {...shared} href={href} aria-label={label} target="_blank" rel="noreferrer">{children}</a>;
  };

  // PNG paper. It steps back when the 3D paper is on the screen.
  const paper = `w-full transition-opacity duration-500 ${show3D ? "opacity-0" : "drop-shadow-[0_8px_10px_rgb(91_70_50/0.28)]"}`;
  const go = <span className="grid size-[15cqw] min-h-8 min-w-8 place-items-center rounded-full bg-olive text-ivory"><Icon name="arrow" className="size-[60%]" /></span>;
  const label = "absolute inset-x-0 flex flex-col items-center text-center text-olive leading-none";

  return (
    <>
      <div ref={board} className="appear relative mx-auto aspect-[1/2] w-[min(100%,max(21rem,50svh))] landscape:aspect-[1.6] landscape:w-[min(100%,max(58rem,160svh))]" style={{ perspective: PERSPECTIVE }}>
        {landed && <SceneLayer className="-inset-x-[14%] -inset-y-[7%]" onShow={setShow3D}>
          {(scene) => <InviteScene {...scene} pieces={forScene} board={board} />}
        </SceneLayer>}

        {card("envelope", <Art id="envelopes/open" eager sizes="(orientation: portrait) 44vw, 30vw" className={paper} />)}

        {card("portrait", <>
          <Instant src={photos.envelope} alt={`${couple.groom} and ${couple.bride}`} hidden={show3D} />
          <p className={`${label} script names bottom-[5%] text-[14cqw]`}>{couple.groom} &amp; {couple.bride}</p>
        </>)}

        {card("date", <>
          <Art id="stationery/date" eager sizes="(orientation: portrait) 40vw, 22vw" className={paper} />
          <p className={`${label} top-[36%] text-[12.5cqw] font-semibold italic leading-[1.12]!`}>
            <span>{date.long.split(", ")[0]},</span>
            <span>{date.long.split(", ").slice(1).join(", ")}</span>
            <span className="my-[5cqw] h-px w-[58%] bg-olive/50" />
            <span className="px-[14%] text-[10.5cqw]">{date.time}</span>
          </p>
        </>)}

        {card("entourage", <>
          <Art id="stationery/ticket" eager sizes="(orientation: portrait) 46vw, 24vw" className={paper} />
          <span className={`${label} top-[43%] gap-[3cqw]`}><span className="text-[15.5cqw] font-semibold italic">Entourage</span><span className="contents *:size-[13cqw]">{go}</span></span>
        </>, "/entourage", "Entourage: the people who stand with us")}

        {card("rsvp", <>
          <Art id="stationery/rsvp" eager sizes="(orientation: portrait) 36vw, 18vw" className={paper} />
          <span className={`${label} top-[37%] text-[23cqw] font-semibold`}>RSVP</span>
          <span className={`${label} bottom-[4.5%]`}>{go}</span>
        </>, rsvpUrl, "RSVP (opens the form in a new tab)")}

        {card("details", <>
          <Art id="stationery/tag" eager sizes="(orientation: portrait) 42vw, 20vw" className={paper} />
          <span className={`${label} top-[51%] gap-[5cqw]`}><span className="text-[19cqw] font-semibold italic">Details</span>{go}</span>
        </>, "/details", "Details: venue, dress code, timeline and questions")}

        {card("gallery", <>
          <span className="block aspect-[1.32]" />
          <span className="absolute left-[73%] top-1/2 block w-1/2 @container" style={{ transform: "translate(-50%,-46%) rotate(5deg)" }}><Instant src={second.src} hidden={show3D} /></span>
          <span className="absolute left-[29%] top-1/2 block w-[56%] @container" style={{ transform: "translate(-50%,-52.5%) rotate(-7deg)" }}><Instant src={first.src} hidden={show3D} /></span>
          <span className={`${label} top-[81.5%] gap-[1.5cqw]`}><span className="text-[8.8cqw] font-semibold italic">Pre-Nup Photos</span><span className="contents *:size-[10cqw]">{go}</span></span>
        </>, "/gallery", "Pre-nup photos")}

        {!show3D && <>
          <Butterfly className="left-[4%] top-[33%] w-[9%] landscape:left-[3%] landscape:top-[48%] landscape:w-[4%]" />
          <Butterfly className="right-[6%] top-[37%] w-[10%] landscape:right-[24%] landscape:top-[5%] landscape:w-[4.5%]" />
        </>}
      </div>
      <div data-invite-veil aria-hidden className="paper invisible fixed inset-0 z-40 opacity-0" />
    </>
  );
}

function Instant({ src, alt = "", hidden }: { src: string; alt?: string; hidden: boolean }) {
  return (
    <span className={`relative block transition-opacity duration-500 ${hidden ? "opacity-0" : "drop-shadow-[0_8px_10px_rgb(91_70_50/0.28)]"}`}>
      <Art id="frames/instant" eager sizes="(orientation: portrait) 38vw, 23vw" className="w-full" />
      <span className="absolute bottom-[20.5%] left-[7.2%] right-[7.9%] top-[5.8%]"><Photo src={src} alt={alt} eager sizes="(orientation: portrait) 34vw, 21vw" /></span>
    </span>
  );
}
