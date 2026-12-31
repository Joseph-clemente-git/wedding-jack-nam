"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { type Object3D, Vector3 } from "three";
import type { Pose } from "@/components/pose";
import { part, smooth, useModel } from "./stage";

export type Flight = {
  /** Center of the flight path, in the units of the parent group. */
  home: [x: number, y: number, z?: number];
  size: number;
  /** Any number. It makes each butterfly different. */
  seed: number;
  /** Flower that it visits. `weight` tells the flower how hard it is pressed down. */
  perch?: { spot: Object3D; weight: { value: number } };
};

const CYCLE = 17; // seconds between two visits

/** Curved flight, bursts of wing beats, short glides, and now and then a rest on a flower. */
export function Butterfly({ home, size, seed, perch, pose }: Flight & { pose?: Pose }) {
  const model = useModel("butterfly");
  const wings = useMemo(() => [part(model, "Wing_L"), part(model, "Wing_R")], [model]);
  const temp = useMemo(() => new Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 7.3;
    const enter = smooth(0.3, 3.2, clock.elapsedTime - seed * 0.35);
    const side = home[0] < 0 ? -1 : 1;
    const away = (1 - enter) * 1.6 + (pose?.scatter ?? 0) * 2.6;

    const x = home[0] + Math.sin(t * 0.43) * 0.34 + Math.sin(t * 0.19 + seed) * 0.22 + side * away;
    const y = home[1] + Math.sin(t * 0.61 + seed) * 0.2 + Math.cos(t * 0.27) * 0.12 + away * 0.7;
    const z = (home[2] ?? 0.6) + Math.sin(t * 0.37) * 0.25;

    const u = t % CYCLE;
    const rest = perch ? smooth(8, 10.2, u) * (1 - smooth(13.6, 15.2, u)) * enter * (1 - smooth(0, 0.3, pose?.scatter ?? 0)) : 0;
    model.position.set(x, y, z);
    if (perch && model.parent) {
      perch.weight.value = smooth(0.85, 1, rest);
      if (rest > 0) model.position.lerp(model.parent.worldToLocal(perch.spot.getWorldPosition(temp)), rest);
    }

    // Wing beats come in bursts. At rest the wings close and open slowly.
    const burst = 0.35 + 0.65 * smooth(-0.2, 0.5, Math.sin(t * 1.3 + seed));
    const fly = 0.1 + (0.5 + 0.5 * Math.sin(t * 23)) * 1.05 * burst;
    const settle = 0.95 + Math.sin(t * 1.9) * 0.35;
    const lift = fly + (settle - fly) * rest;
    wings[0].rotation.y = lift;
    wings[1].rotation.y = -lift;
    model.position.y += Math.sin(t * 23 - 1) * 0.02 * burst * (1 - rest);

    const heading = Math.cos(t * 0.43) * 0.35;
    model.rotation.set(-0.45 + rest * 0.15, side * (0.6 - rest * 0.2), side * -0.5 - heading * (1 - rest));
    model.scale.setScalar(size * (0.6 + 0.4 * enter));
    model.visible = away < 3.4;
  });

  return <primitive object={model} />;
}
