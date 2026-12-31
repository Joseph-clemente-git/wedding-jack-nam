"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { DoubleSide, type Mesh, type MeshStandardMaterial, type Object3D, type PerspectiveCamera, SRGBColorSpace, type Texture, TextureLoader } from "three";
import { PERSPECTIVE } from "@/components/perspective";
import type { SceneProps } from "@/components/SceneLayer";

// Import this file only from the lazy scenes: it pulls in three.

/** Full frame rate while something moves on purpose, 30 fps for the idle sway. */
let busyUntil = 0;
export const keepBusy = (ms = 250) => { busyUntil = Math.max(busyUntil, performance.now() + ms); };

function Pace({ active, onReady }: { active: boolean; onReady: () => void }) {
  const invalidate = useThree((s) => s.invalidate);
  const setDpr = useThree((s) => s.setDpr);
  const frames = useRef({ count: 0, slow: 0, total: 0 });
  const running = useRef(false);

  useEffect(() => {
    if (!active) return;
    running.current = true;
    let id = 0, last = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last > 31) { last = now; invalidate(); }
    };
    id = requestAnimationFrame(tick);
    return () => { running.current = false; cancelAnimationFrame(id); };
  }, [active, invalidate]);

  useFrame((_, delta) => {
    // Fiber draws the next screen frame only if the request comes from inside useFrame.
    if (running.current && performance.now() < busyUntil) invalidate();
    const f = frames.current;
    if (f.total++ === 1) onReady(); // the first frame has reached the screen
    if (f.total < 30 || performance.now() > busyUntil) return;
    f.count++;
    if (delta > 1 / 28) f.slow++;
    if (f.count === 40) {
      if (f.slow > 20) setDpr(1); // a slow phone gets fewer pixels
      f.count = f.slow = 0;
    }
  });
  return null;
}

/** One unit is one CSS pixel at z = 0. CSS `perspective: PERSPECTIVE px` gives the same view, so HTML and 3D line up. */
function PixelCamera() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const height = useThree((s) => s.size.height);
  useLayoutEffect(() => {
    camera.fov = (2 * Math.atan(height / 2 / PERSPECTIVE) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }, [camera, height]);
  return null;
}

export function Stage({ active, onReady, onFail, shadows, children }: SceneProps & { shadows?: boolean; children: ReactNode }) {
  return (
    <Canvas
      flat // no tone mapping, so the painted colors stay as they are
      shadows={shadows ? "percentage" : false}
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0, PERSPECTIVE], near: 20, far: PERSPECTIVE * 2 }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        // Fiber also forces a context loss on normal teardown. That one is not a failure.
        gl.domElement.addEventListener("webglcontextlost", () => gl.domElement.isConnected && onFail());
      }}
    >
      <PixelCamera />
      <Pace active={active} onReady={onReady} />
      {children}
    </Canvas>
  );
}

// Painted layers are drawn back to front in this order, the way an illustrator stacks them.
const ORDER: [RegExp, number][] = [[/^Card/, 2], [/^Bloom_(\d+)/, 3], [/^(Panel|Pocket)/, 20], [/^Seal/, 30], [/^Spray/, 40], [/^(Wing|Body)/, 50]];

function dress(root: Object3D) {
  root.traverse((o) => {
    o.userData.home = { position: o.position.clone(), rotation: o.rotation.clone(), scale: o.scale.clone() };
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const mat = (mesh.material as MeshStandardMaterial).clone(); // each copy fades on its own; the textures stay shared
    const painted = mat.transparent; // art with a see-through background
    if (mat.map) mat.map.anisotropy = 4;
    if (painted) { mat.depthWrite = false; mat.alphaTest = 0.02; mat.side = DoubleSide; }
    if (/Tag$/.test(mat.name)) mat.alphaTest = 0.5; // the punched hole
    const rule = ORDER.find(([name]) => name.test(o.name));
    if (rule) {
      const [, index] = rule[0].exec(o.name) ?? [];
      mesh.renderOrder = rule[1] + (Number(index) || 0) + (o.name.endsWith("_heart") ? 0.5 : 0);
      mat.transparent = true; // three sorts opaque and transparent objects apart, so these must share one list
    }
    mesh.material = mat;
    mesh.castShadow = !/^(Back|Panel|Pocket|Bloom)/.test(o.name); // blooms sit inside the pocket, so they must not shade its front
    mesh.receiveShadow = !painted;
  });
  return root;
}

export const modelUrl = (name: string) => `/models/${name}.glb`;

export function useModel(name: string) {
  const { scene } = useGLTF(modelUrl(name), false, false);
  return useMemo(() => dress(scene.clone(true)), [scene]);
}

export function part<T extends Object3D = Mesh>(root: Object3D, name: string) {
  return root.getObjectByName(name) as T;
}

export const homeOf = (o: Object3D) => o.userData.home as Pick<Object3D, "position" | "rotation" | "scale">;

export const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function loadTexture(url: string, done: (t: Texture) => void) {
  return new TextureLoader().load(url, (t) => { t.colorSpace = SRGBColorSpace; done(t); keepBusy(); });
}
