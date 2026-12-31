"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";

// Shows `fallback` (the SVG art) at once, then swaps in a 3D scene if this device can run it.
// Do not import three here: it must stay in the lazy-loaded scene file.

export type SceneProps = { active: boolean; onReady: () => void; onFail: () => void };

function canRender3D() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A failed chunk download or a scene crash must not take the invitation down with it. */
class Boundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function SceneGate({ fallback, canvasClassName = "inset-0", children }: {
  fallback: ReactNode;
  /** Position of the canvas layer. Use a negative inset when the 3D art needs room outside the slot. */
  canvasClassName?: string;
  children: (scene: SceneProps) => ReactNode;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!slot.current || !canRender3D()) return;
    const io = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (entry.isIntersecting) setMounted(true);
    }, { rootMargin: "200px" });
    io.observe(slot.current);
    return () => {
      io.disconnect();
      // Next hides old routes instead of unmounting them (cacheComponents), so release the GPU here.
      setActive(false);
      setMounted(false);
      setReady(false);
    };
  }, []);

  const show3D = ready && !failed;
  return (
    <div ref={slot} className="relative">
      <div className={show3D ? "invisible" : ""}>{fallback}</div>
      {mounted && !failed && (
        <div aria-hidden className={`pointer-events-none absolute ${canvasClassName} ${show3D ? "" : "opacity-0"}`}>
          <Boundary onFail={() => setFailed(true)}>
            {children({ active, onReady: () => setReady(true), onFail: () => setFailed(true) })}
          </Boundary>
        </div>
      )}
    </div>
  );
}
