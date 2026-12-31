"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Icon } from "./art";

/** Swipe right to go back to the invitation. A short hint tells guests on touch screens. */
export function SwipeBack() {
  const router = useRouter();
  const path = usePathname();
  const active = path !== "/" && path !== "/invite";

  useEffect(() => {
    if (!active) return;
    let from: { x: number; y: number } | null = null;
    const start = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      const taken = e.touches.length > 1 || (visualViewport?.scale ?? 1) > 1.01 // zoom
        || x < 30 // the phone has its own swipe from the edge
        || (e.target as Element).closest("dialog, input"); // the photo viewer and the song slider
      from = taken ? null : { x, y };
    };
    const end = (e: TouchEvent) => {
      if (!from) return;
      const { clientX, clientY } = e.changedTouches[0];
      const right = clientX - from.x, down = Math.abs(clientY - from.y);
      if (right > 80 && right > down * 2) router.push("/invite");
      from = null;
    };
    const cancel = () => { from = null; };
    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", cancel);
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", cancel);
    };
  }, [active, router]);

  if (!active) return null;
  return (
    <p key={path} className="swipe-hint pointer-events-none fixed inset-x-0 bottom-4 z-30 mx-auto hidden w-fit items-center gap-2 rounded-full bg-olive px-4 py-1.5 text-base text-ivory shadow-paper pointer-coarse:flex">
      Swipe right to go back<Icon name="back" className="size-5 rotate-180" />
    </p>
  );
}
