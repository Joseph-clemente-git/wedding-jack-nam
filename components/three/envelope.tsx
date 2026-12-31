"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo } from "react";
import { CanvasTexture, type Material, type Mesh, type MeshStandardMaterial, SRGBColorSpace, type Texture } from "three";
import type { Pose } from "@/components/pose";
import { homeOf, loadTexture, part, smooth, useModel } from "./stage";

/** Envelope width in model units (see blender/build.py). */
export const ENVELOPE_WIDTH = 3;

/** Writes the couple's names from content.ts on the 3D card. */
function printCard(card: Mesh, lines: { top: string; names: string; bottom: string }) {
  const material = card.material as MeshStandardMaterial;
  const paper = material.map as Texture;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 616;
  const ctx = canvas.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const font = (name: string) => css.getPropertyValue(name).trim() || "serif";
  ctx.drawImage(paper.image as CanvasImageSource, 0, 0, 1024, 616);
  ctx.fillStyle = "rgb(255 250 240 / 0.5)"; // lighter than the envelope, close to the page it turns into
  ctx.fillRect(0, 0, 1024, 616);
  ctx.strokeStyle = "#8d8c5a";
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, 936, 528);
  ctx.fillStyle = "#515217";
  ctx.textAlign = "center";
  ctx.font = `600 34px ${font("--font-cormorant")}`;
  ctx.letterSpacing = "9px";
  ctx.fillText(lines.top.toUpperCase(), 516, 180, 860);
  ctx.letterSpacing = "0px";
  ctx.font = `150px ${font("--font-pinyon")}`;
  ctx.fillText(lines.names, 512, 345, 880);
  ctx.font = `italic 600 46px ${font("--font-cormorant")}`;
  ctx.fillText(lines.bottom, 512, 455, 860);
  const print = new CanvasTexture(canvas);
  print.flipY = false; // glTF puts v = 0 at the top
  print.colorSpace = SRGBColorSpace;
  print.anisotropy = 4;
  material.map = print;
  return () => { material.map = paper; print.dispose(); };
}

/** The Blender envelope with its card, seal and bouquet. `pose` is read on every frame. */
export function Envelope({ pose, print, children }: { pose: Pose; print?: { top: string; names: string; bottom: string }; children?: ReactNode }) {
  const model = useModel("wedding-envelope");
  const flowers = useModel("floral-arrangements");
  const parts = useMemo(() => ({
    flap: part(model, "Flap"),
    seal: part(model, "Seal"),
    card: part(model, "Card"),
    bouquet: part(flowers, "Bouquet"),
  }), [model, flowers]);

  useEffect(() => (print ? printCard(parts.card, print) : undefined), [parts, print]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const { flap, seal, card, bouquet } = parts;
    flap.rotation.x = -Math.PI * 0.985 * pose.flap;
    if (flap.morphTargetInfluences) flap.morphTargetInfluences[0] = pose.bend;

    const s = homeOf(seal);
    seal.visible = pose.seal < 1;
    seal.scale.copy(s.scale).multiplyScalar(1 - pose.press * 0.08);
    seal.position.set(s.position.x + pose.seal * 0.25, s.position.y - pose.seal ** 2 * 1.1, s.position.z + Math.sin(pose.seal * Math.PI * 0.6) * 0.9);
    seal.rotation.set(-pose.seal * 0.5, pose.seal * 0.35, -pose.seal * 0.5);
    (seal.material as Material).opacity = 1 - smooth(0.55, 1, pose.seal);

    const c = homeOf(card);
    card.visible = !!print && pose.flap > 0.02;
    card.renderOrder = pose.forward > 0 ? 60 : 2;
    card.position.set(0, c.position.y + (pose.card * 1.75 + pose.clear * 0.15) * (1 - pose.forward), c.position.z + pose.forward * 5.2);
    card.rotation.x = -Math.sin(pose.card * Math.PI) * 0.06;

    bouquet.visible = pose.bouquet > 0;
    bouquet.children.forEach((bloom, i) => {
      const home = homeOf(bloom);
      const k = Math.min(1, Math.max(0, pose.bouquet * 1.5 - (i / bouquet.children.length) * 0.5));
      // On the cover the flowers stay low, so the names on the card can be read.
      // They start no lower than -0.5, so no petal shows below the envelope (bottom edge -0.9).
      bloom.position.set(home.position.x * (0.4 + 0.6 * k), Math.max(-0.5, (print ? home.position.y * 0.5 - 0.05 : home.position.y) - (1 - k) * 1.3 - pose.clear * 0.42), home.position.z + 0.01);
      bloom.scale.copy(home.scale).multiplyScalar(0.25 + 0.75 * k);
      bloom.rotation.z = home.rotation.z + Math.sin(t * 0.8 + i * 1.7) * 0.025 + (1 - k) * 0.5;
      bloom.visible = k > 0.02;
    });
  });

  return (
    <>
      <primitive object={model} />
      <primitive object={parts.bouquet} />
      {children}
    </>
  );
}

/** Soft contact shadow: a blurred silhouette from blender/textures.mjs. */
export function SoftShadow({ name, width, height, offset = [0.06, -0.1, -0.25] as [number, number, number], opacity = 0.32 }: {
  name: string; width: number; height: number; offset?: [number, number, number]; opacity?: number;
}) {
  const texture = useShadow(name);
  return (
    <mesh position={offset} renderOrder={-1}>
      <planeGeometry args={[width * 1.3, height * 1.3]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

export function useShadow(name: string) {
  const texture = useMemo(() => loadTexture(`/derived/shadow-${name}.webp`, () => {}), [name]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
