"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { DoubleSide, type Group, MathUtils, Shape } from "three";
import type { SceneProps } from "./SceneGate";

// Starter scene: a paper envelope, 3 x 2 units. Its flap opens when `open` is true.
// Load it with next/dynamic and { ssr: false } from a client component.

const W = 3;
const H = 2;

const triangle = (...points: [number, number][]) => {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return shape;
};

function Envelope({ open, onReady }: { open: boolean; onReady: () => void }) {
  const root = useRef<Group>(null);
  const flap = useRef<Group>(null);
  const seal = useRef<Group>(null);
  const time = useRef(0);
  // The canvas is 2.5x the SVG slot (canvasClassName="-inset-[75%]"), so the raised flap is not cut off.
  const scale = useThree((s) => s.viewport.width) / 2.5 / W;

  const shapes = useMemo(() => ({
    left: triangle([-W / 2, -H / 2], [-0.2, -0.1], [-W / 2, H / 2]),
    right: triangle([W / 2, -H / 2], [0.2, -0.1], [W / 2, H / 2]),
    bottom: triangle([-W / 2, -H / 2], [W / 2, -H / 2], [0, 0.05]),
    flap: triangle([-W / 2, 0], [0, -1.2], [W / 2, 0]),
  }), []);

  useFrame((_, rawDelta) => {
    if (!root.current || !flap.current || !seal.current) return;
    if (time.current === 0) onReady();
    const delta = Math.min(rawDelta, 1 / 20); // no jump after a paused or slow frame
    time.current += delta;
    root.current.rotation.y = Math.sin(time.current * 0.6) * 0.12;
    root.current.rotation.x = Math.sin(time.current * 0.45) * 0.05;
    // Negative x swings the tip toward the guest, then up.
    flap.current.rotation.x = MathUtils.damp(flap.current.rotation.x, open ? -Math.PI * 0.94 : 0, 5, delta);
    seal.current.scale.setScalar(MathUtils.damp(seal.current.scale.x, open ? 0.001 : 1, 14, delta));
  });

  return (
    <group ref={root} scale={scale}>
      <mesh position-z={-0.03}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#e4dccb" side={DoubleSide} />
      </mesh>
      {([["left", "#efe9dd", 0], ["right", "#efe9dd", 0], ["bottom", "#ebe5d7", 0.01]] as const).map(([name, color, z]) => (
        <mesh key={name} position-z={z}>
          <shapeGeometry args={[shapes[name]]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      <group ref={flap} position={[0, H / 2, 0.03]}>
        <mesh>
          <shapeGeometry args={[shapes.flap]} />
          <meshStandardMaterial color="#f6f2ea" side={DoubleSide} />
        </mesh>
        <group ref={seal} position={[0, -1.15, 0.03]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.26, 0.28, 0.07, 40]} />
            <meshStandardMaterial color="#e58fb0" roughness={0.45} />
          </mesh>
          <mesh position-z={0.035}>
            <torusGeometry args={[0.17, 0.015, 10, 40]} />
            <meshStandardMaterial color="#c96c92" roughness={0.45} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function EnvelopeScene({ open, active, onReady, onFail }: SceneProps & { open: boolean }) {
  return (
    <Canvas
      flat // no tone mapping, so colors stay close to the CSS palette
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 30, position: [0, 0, 7] }}
      onCreated={({ gl }) => {
        // Fiber also forces a context loss on normal teardown. That one is not a failure.
        gl.domElement.addEventListener("webglcontextlost", () => gl.domElement.isConnected && onFail());
      }}
    >
      <ambientLight intensity={2.2} />
      <directionalLight position={[-2, 3, 4]} intensity={1.4} />
      <Envelope open={open} onReady={onReady} />
    </Canvas>
  );
}
