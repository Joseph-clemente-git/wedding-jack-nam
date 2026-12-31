"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { type DirectionalLight, type Group, MathUtils } from "three";
import type { Pose } from "@/components/pose";
import type { SceneProps } from "@/components/SceneLayer";
import { Butterfly, type Flight } from "./butterfly";
import { Envelope, ENVELOPE_WIDTH, SoftShadow } from "./envelope";
import { homeOf, keepBusy, part, smooth, Stage, useModel } from "./stage";

type Props = { pose: Pose; slot: RefObject<HTMLElement | null>; print: { top: string; names: string; bottom: string } };

function Cover({ pose, slot, print }: Props) {
  const root = useRef<Group>(null);
  const light = useRef<DirectionalLight>(null);
  const size = useThree((s) => s.size);
  const pointer = useRef({ x: 0, y: 0 });
  const place = useRef({ x: 0, y: 0, scale: 1 });
  const flowers = useModel("floral-arrangements");
  const portrait = size.width < size.height;
  const [shadowMap] = useState(Math.min(size.width, size.height) < 600 ? 512 : 1024); // the envelope is small on phones. Fixed, because three cannot resize it

  // Rendering a spray takes it out of `flowers`, so look it up only once for each model.
  // z keeps the lowest petals and leaves in front of the flap (0.124), also when the spray sways.
  const sprays = useMemo(() => [
    { spray: part<Group>(flowers, "Spray_Left"), x: -1.72, y: 0.12, z: 0.33, scale: 1.5, side: -1, weight: { value: 0 } },
    { spray: part<Group>(flowers, "Spray_Right"), x: 1.72, y: 0.12, z: 0.13, scale: 1.34, side: 1, weight: { value: 0 } },
  ], [flowers]);
  const flights = useMemo<Flight[]>(() => [
    { home: portrait ? [1.9, 2.1] : [2.85, 1.45], size: 0.66, seed: 1, perch: { spot: part(sprays[1].spray, "Spray_Right_Land"), weight: sprays[1].weight } },
    { home: portrait ? [-2.05, 1.9] : [-3.2, 0.1], size: 0.46, seed: 2.3, perch: { spot: part(sprays[0].spray, "Spray_Left_Land"), weight: sprays[0].weight } },
    { home: portrait ? [2.1, -1.55] : [3.1, -0.85], size: 0.42, seed: 3.9 },
  ], [sprays, portrait]);

  // The HTML layout decides where the envelope goes, on every screen size.
  useEffect(() => {
    if (!slot.current) return;
    const a = slot.current.getBoundingClientRect(), b = slot.current.closest("[data-stage]")!.getBoundingClientRect(); // Fiber hides its own container while models load
    place.current = {
      x: a.left + a.width / 2 - b.left - b.width / 2,
      y: b.top + b.height / 2 - a.top - a.height / 2,
      scale: a.width / ENVELOPE_WIDTH,
    };
    // The shadow camera works in pixels, so it follows the envelope size.
    const cam = light.current!.shadow.camera, r = place.current.scale * 3.2;
    Object.assign(cam, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 6 });
    cam.updateProjectionMatrix();
  }, [size, slot]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
      keepBusy(700); // the envelope needs this long to follow the pointer
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame(({ clock }, raw) => {
    const g = root.current;
    if (!g) return;
    const t = clock.elapsedTime, delta = Math.min(raw, 0.05), { x, y, scale } = place.current;
    const near = pose.approach;
    if (near > 0) keepBusy(); // the opening runs
    const zoom = 1 + (Math.min(1.55, (size.width * 0.86) / (scale * ENVELOPE_WIDTH), (size.height * 0.27) / scale) - 1) * near;
    const settle = 1 - smooth(0, 1.4, t); // the envelope lands on the paper
    g.position.set(x * (1 - near), MathUtils.lerp(y, -scale * zoom * 0.85, near) + settle * 26 + Math.sin(t * 0.9) * 3 * (1 - near), settle * 90);
    g.scale.setScalar(scale * zoom);
    const calm = 1 - near * 0.75;
    g.rotation.x = MathUtils.damp(g.rotation.x, (pointer.current.y * 0.13 + Math.sin(t * 0.7) * 0.02) * calm - settle * 0.25, 5, delta);
    g.rotation.y = MathUtils.damp(g.rotation.y, (pointer.current.x * 0.2 + Math.sin(t * 0.5) * 0.045) * calm, 5, delta);

    sprays.forEach(({ spray, x, y, z, scale, side, weight }, i) => {
      const out = smooth(0, 1, pose.scatter);
      spray.position.set(x + side * out * 0.9, y - out * 0.35, z + out * 0.3);
      spray.scale.setScalar(scale);
      spray.rotation.z = homeOf(spray).rotation.z + Math.sin(t * 0.75 + i * 2) * 0.018 - side * (weight.value * 0.03 + out * 0.4);
      spray.rotation.y = Math.sin(t * 0.6 + i) * 0.05 + side * pointer.current.x * 0.04;
    });
  });

  return (
    <>
      <ambientLight intensity={2.05} color="#fffaf2" />
      <group ref={root}>
        <directionalLight ref={light} castShadow position={[-2.4, 3.4, 5]} intensity={1.5} color="#fff4e2" shadow-mapSize={[shadowMap, shadowMap]} shadow-bias={-0.0008} shadow-normalBias={1.2} shadow-radius={(5 * shadowMap) / 1024} shadow-intensity={0.8} />
        <SoftShadow name="envelope" width={3} height={1.8} />
        <Envelope pose={pose} print={print} />
        {sprays.map(({ spray }) => <primitive key={spray.name} object={spray} />)}
        {flights.map((f) => <Butterfly key={f.seed} {...f} pose={pose} />)}
      </group>
    </>
  );
}

export default function CoverScene({ pose, slot, print, ...scene }: Props & SceneProps) {
  return (
    <Stage {...scene} shadows>
      <Cover pose={pose} slot={slot} print={print} />
    </Stage>
  );
}
