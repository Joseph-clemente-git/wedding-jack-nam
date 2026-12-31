"use client";

import { Component, type ReactNode, useEffect, useRef, useState } from "react";

// Puts a 3D scene over the HTML art when this device can run it. The page keeps its PNG art until
// `onShow(true)`, and gets it back on failure. Do not import three here: it must stay in the lazy scene files.

export type SceneProps = { active: boolean; onReady: () => void; onFail: () => void };

function canRender3D() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** A failed download or a scene crash must not take the invitation down with it. */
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

export function SceneLayer({ className = "", onShow, children }: {
  className?: string;
  onShow: (visible: boolean) => void;
  children: (scene: SceneProps) => ReactNode;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"off" | "loading" | "ready">("off");
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!layer.current || !canRender3D()) return;
    let onScreen = false;
    const update = () => setActive(onScreen && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
      if (onScreen) setState((s) => (s === "off" ? "loading" : s));
    }, { rootMargin: "100px" });
    io.observe(layer.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      // Next hides old routes instead of unmounting them (cacheComponents), so release the GPU here.
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      setActive(false);
      setState("off");
      onShow(false);
    };
  }, [onShow]);

  const fail = () => { setState("off"); onShow(false); };
  return (
    <div ref={layer} aria-hidden className={`pointer-events-none absolute transition-opacity duration-500 ${state === "ready" ? "" : "opacity-0"} ${className}`}>
      {state !== "off" && (
        <Boundary onFail={fail}>
          {children({ active, onReady: () => { setState("ready"); onShow(true); }, onFail: fail })}
        </Boundary>
      )}
    </div>
  );
}
