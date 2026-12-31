"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import type { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from "three";
import type { Piece } from "@/components/InviteBoard";
import { openPose } from "@/components/pose";
import type { SceneProps } from "@/components/SceneLayer";
import { Butterfly } from "./butterfly";
import { Envelope, ENVELOPE_WIDTH, SoftShadow, useShadow } from "./envelope";
import { keepBusy, loadTexture, part, Stage, useModel } from "./stage";

type Props = { pieces: Piece[]; board: RefObject<HTMLElement | null> };

/** Center and width of an HTML element, measured from the middle of the board, before any transform. */
function measure(el: HTMLElement, board: HTMLElement) {
  return { x: el.offsetLeft - board.offsetWidth / 2, y: board.offsetHeight / 2 - el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
}

/** One sheet of paper. It copies the transform of its HTML twin, which GSAP moves. */
function Paper({ piece, board }: { piece: Piece; board: RefObject<HTMLElement | null> }) {
  const stationery = useModel("stationery");
  const root = useRef<Group>(null);
  const shadows = useRef<(Mesh | null)[]>([]);
  const size = useThree((s) => s.size);
  const box = useRef({ x: 0, y: 0, w: 1, h: 1 });
  const texture = useShadow(piece.sheets[0].model.toLowerCase());
  const sheets = useMemo(() => piece.sheets.map((s) => ({ ...s, mesh: part(stationery, s.model).clone(true) })), [piece, stationery]);

  useEffect(() => {
    if (piece.el && board.current) box.current = measure(piece.el, board.current);
  }, [piece, board, size]);

  useEffect(() => {
    const loaded = sheets.filter((s) => s.photo).map((s) => loadTexture(s.photo!, (map) => {
      const window = s.mesh.getObjectByName("Instant_Photo") as Mesh;
      const material = (window.material as MeshStandardMaterial).clone();
      map.flipY = true;
      // The photo UVs start at the bottom left. Crop the picture to the window, like object-fit: cover.
      const img = map.image as HTMLImageElement, ratio = img.width / img.height, target = 0.849 / 0.951;
      map.repeat.set(Math.min(1, target / ratio), -Math.min(1, ratio / target));
      map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) / 2);
      material.map = map;
      material.color.set("#fff");
      window.material = material;
    }));
    return () => loaded.forEach((t) => t.dispose());
  }, [sheets]);

  useFrame(() => {
    const { x, y, w } = box.current, s = piece.state;
    if (s.z !== 0 || s.s !== 1) keepBusy(); // this sheet is off the table
    root.current?.position.set(x + s.x, y - s.y, s.z);
    root.current?.rotation.set(-s.rx, s.ry, -s.rz);
    root.current?.scale.setScalar(w * s.s);
    // A higher sheet has a shadow that is larger, softer and farther away. The paper below it is at z = 0.
    shadows.current.forEach((shadow) => {
      if (!shadow) return;
      const lift = Math.max(0, s.z) / w;
      shadow.position.x = 0.02 + lift * 0.22;
      shadow.position.y = shadow.userData.y - 0.03 - lift * 0.3;
      shadow.position.z = -0.03 - lift;
      shadow.scale.setScalar(1 + lift * 0.25);
      (shadow.material as MeshBasicMaterial).opacity = 0.42 * Math.max(0.35, 1 - lift * 0.9);
    });
  });

  return (
    <group ref={root}>
      {sheets.map(({ mesh, x = 0, y = 0, w = 1, r = 0, ratio, z = 0 }, i) => (
        <group key={i} position={[x, y, z]} rotation-z={(r * Math.PI) / 180} scale={w}>
          <mesh ref={(m) => { shadows.current[i] = m; if (m) m.userData.y = 0; }} renderOrder={-1}>
            <planeGeometry args={[1.3, ratio * 1.3]} />
            <meshBasicMaterial map={texture} transparent depthWrite={false} />
          </mesh>
          <primitive object={mesh} />
        </group>
      ))}
    </group>
  );
}

function Table({ pieces, board }: Props) {
  const envelope = useRef<Group>(null);
  const flights = useRef<Group>(null);
  const size = useThree((s) => s.size);
  const pose = useMemo(() => openPose(), []);
  const slot = pieces.find((p) => p.id === "envelope")!;
  const portrait = size.width < size.height;

  useFrame(({ clock }) => {
    if (!slot.el || !board.current) return;
    const { x, y, w, h } = measure(slot.el, board.current), s = slot.state, t = clock.elapsedTime;
    const unit = w / ENVELOPE_WIDTH;
    // The painted open envelope is taller than its pocket. The model is centered on the pocket.
    envelope.current?.position.set(x + s.x, y - s.y - (h / 2 - unit * 0.9), s.z);
    envelope.current?.scale.setScalar(unit * s.s);
    envelope.current?.rotation.set(Math.sin(t * 0.6) * 0.02, Math.sin(t * 0.45) * 0.05, -s.rz);
    flights.current?.scale.setScalar(unit);
  });

  // Flight paths are in envelope units from the middle of the board. The canvas is 1.28 x 1.14 boards (see InviteBoard).
  const boardWidth = size.width / 1.28;
  const unit = (boardWidth * (portrait ? slot.tall : slot.wide)[2]) / 100 / ENVELOPE_WIDTH;
  const half = { x: boardWidth / 2 / unit, y: size.height / 1.14 / 2 / unit };
  return (
    <>
      <ambientLight intensity={2.15} color="#fffaf2" />
      <directionalLight position={[-300, 420, 900]} intensity={1.3} color="#fff4e2" />
      <group ref={envelope}>
        <SoftShadow name="envelope" width={3} height={1.8} offset={[0.05, -0.07, -0.05]} />
        <Envelope pose={pose} />
      </group>
      {pieces.filter((p) => p.sheets.length).map((p) => <Paper key={p.id} piece={p} board={board} />)}
      <group ref={flights}>
        <Butterfly seed={1} size={0.62} home={portrait ? [half.x * 0.78, half.y * 0.2, 0.7] : [half.x * 0.5, half.y * 0.84, 0.7]} />
        <Butterfly seed={2.6} size={0.54} home={portrait ? [-half.x * 0.7, half.y * 0.24, 0.7] : [-half.x * 0.78, half.y * -0.06, 0.7]} />
      </group>
    </>
  );
}

export default function InviteScene({ pieces, board, ...scene }: Props & SceneProps) {
  return (
    <Stage {...scene}>
      <Table pieces={pieces} board={board} />
    </Stage>
  );
}
