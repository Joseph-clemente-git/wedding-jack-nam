"use client";

import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, useLayoutEffect, useRef, useState } from "react";
import { Art, Butterfly, Corners, Icon } from "@/components/art";
import { playMusic } from "@/components/Music";
import { closedPose } from "@/components/pose";
import { SceneLayer } from "@/components/SceneLayer";
import { Photo, pill } from "@/components/ui";
import { couple, date, photos } from "@/content";

const CoverScene = dynamic(() => import("@/components/three/CoverScene"), { ssr: false });

const names = `${couple.groom} & ${couple.bride}`;
const day = date.long.split(", ").slice(1).join(", "); // without the weekday
const print = { top: "The wedding of", names, bottom: day };

export default function Cover() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const [pose] = useState(closedPose);
  const [show3D, setShow3D] = useState(false);

  // Next keeps this page in the document after navigation. Close the envelope for a guest who comes back.
  useLayoutEffect(() => () => {
    timeline.current?.revert();
    timeline.current = null;
    Object.assign(pose, closedPose());
  }, [pose]);

  function open(e: MouseEvent) {
    const plainClick = e.button === 0 && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
    if (!plainClick) return; // a new tab or window
    playMusic();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // a normal link
    e.preventDefault();
    if (timeline.current) return;
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({ onComplete: () => router.push("/invite") });
    timeline.current = tl;
    tl.to(q("[data-words], [data-photo]"), { autoAlpha: 0, y: -14, duration: 0.55, stagger: 0.05, ease: "power1.in" }, 0);
    if (show3D) {
      tl.to(pose, { approach: 1, duration: 1.7, ease: "power2.inOut" }, 0)
        .to(pose, { press: 1, duration: 0.2, ease: "power2.out" }, 0.25)
        .to(pose, { press: 0, duration: 0.25, ease: "sine.inOut" }, 0.5)
        .to(pose, { seal: 1, duration: 0.9, ease: "power2.in" }, 0.5)
        .to(pose, { flap: 1, duration: 1.15, ease: "power2.inOut" }, 1)
        .to(pose, { bend: 1, duration: 0.5, ease: "sine.out" }, 1)
        .to(pose, { bend: 0.12, duration: 0.8, ease: "sine.inOut" }, 1.5)
        .to(pose, { card: 1, duration: 1.1, ease: "power3.out" }, 1.7)
        .to(pose, { bouquet: 1, duration: 1.25, ease: "back.out(1.3)" }, 1.95)
        .to(pose, { scatter: 1, duration: 1.5, ease: "power1.in" }, 1)
        // The card and the flowers part first, because the card changes from behind them to in front in one step.
        .to(pose, { clear: 1, duration: 0.35, ease: "sine.inOut" }, 2.7)
        .to(pose, { forward: 1, duration: 0.85, ease: "power2.in" }, 3.05)
        .to(q("[data-veil]"), { autoAlpha: 1, duration: 0.3, ease: "none" }, 3.6);
    } else {
      tl.to(q("[data-closed]"), { autoAlpha: 0, duration: 0.7 }, 0.4)
        .to(q("[data-open]"), { autoAlpha: 1, duration: 0.7 }, 0.4)
        .to(slot.current, { scale: 1.12, duration: 1.8, ease: "power1.inOut" }, 0.2)
        .to(q("[data-veil]"), { autoAlpha: 1, duration: 0.5 }, 1.7);
    }
  }

  return (
    <div ref={root} data-stage className="paper appear relative flex min-h-svh flex-col items-center justify-center gap-[clamp(1.25rem,6svh,4.5rem)] overflow-hidden px-4 py-[clamp(1.25rem,5svh,4rem)] text-center portrait:gap-0">
      <Corners eager parallax={false} className="max-[361px]:*:max-w-[25vw]" />

      <header data-words className="relative z-10 landscape:mb-[4svh]">
        <h1>
          <span className="caps rise block text-[clamp(1rem,2.6svh,1.75rem)] font-semibold text-olive">The wedding of</span>
          <span className="script names rise block whitespace-nowrap text-[clamp(2.75rem,min(15.8vw,15svh),9.5rem)] leading-[1.15]! landscape:text-[clamp(2.75rem,min(15.8vw,13.2svh),9rem)]">{names}</span>
        </h1>
        <p className="rise landscape:-mt-[1.5svh] text-[clamp(1.4rem,3.7svh,2.4rem)] font-semibold italic text-olive">{day}</p>
      </header>

      {/* Phones: the couple looks out from behind the envelope. */}
      <div data-photo className="relative -mb-[min(14vw,3.5rem)] mt-[2svh] hidden h-[min(34svh,82vw)] w-[min(84vw,34rem)] portrait:block">
        <div className="appear absolute inset-0">
          <Photo src={photos.cover} alt={names} eager sizes="(max-width: 700px) 84vw, 34rem" focus="50% 6%" className="[mask-composite:intersect] [mask-image:linear-gradient(90deg,#0000,#000_18%,#000_82%,#0000),linear-gradient(#0000,#000_16%,#000_72%,#0000)]" />
        </div>
      </div>

      <Link href="/invite" onClick={open} aria-label="Open the envelope" tabIndex={-1} className="relative z-10 block w-[min(52vw,24rem)] landscape:w-[min(30vw,45svh)] [@media(orientation:landscape)_and_(max-height:500px)]:translate-y-3.5">
        <span ref={slot} className="appear block">
          <span aria-hidden className={`relative block transition-opacity duration-500 ${show3D ? "opacity-0" : ""}`}>
            <Art data-closed id="envelopes/closed" eager sizes="(orientation: portrait) 52vw, 31vw" className="w-full drop-shadow-xl" />
            <Art id="envelopes/open" sizes="(orientation: portrait) 52vw, 31vw" className="invisible absolute bottom-0 left-0 w-full opacity-0" data-open />
            <span data-closed className="absolute inset-0">
              <Art id="keepsakes/heart-seal" eager sizes="100px" className="absolute left-1/2 top-[56%] w-[21%] -translate-x-1/2 -translate-y-1/2" />
              <Art id="florals/left-spray" eager sizes="45vw" className="absolute left-[-51%] top-1/2 w-[87%] max-w-none -translate-y-[53%]" />
              <Art id="florals/right-spray" eager sizes="45vw" className="absolute right-[-46%] top-1/2 w-[78%] max-w-none -translate-y-[53%]" />
            </span>
          </span>
        </span>
      </Link>

      <Link href="/invite" onClick={open} data-words className={`${pill} rise relative z-30 mt-[clamp(0.5rem,2svh,1.5rem)] min-h-14 text-[clamp(1.25rem,2.8svh,1.75rem)] font-semibold portrait:mt-[7svh] portrait:min-w-60 landscape:min-w-72`}>
        <Icon name="envelope" className="size-8" />
        Open Invitation
      </Link>

      {!show3D && <>
        <Butterfly className="right-[16%] top-[30%] w-12 portrait:top-[27%]" />
        <Butterfly className="left-[12%] top-[52%] w-10 portrait:top-[46%]" flip />
      </>}

      <SceneLayer className="inset-0 z-20" onShow={setShow3D}>
        {(scene) => <CoverScene {...scene} pose={pose} slot={slot} print={print} />}
      </SceneLayer>
      <div data-veil aria-hidden className="paper invisible fixed inset-0 z-40 opacity-0" />
    </div>
  );
}
