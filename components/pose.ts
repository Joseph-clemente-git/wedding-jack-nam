/** Everything the envelope can do, as 0..1 values. GSAP moves these numbers and the 3D scene reads them. */
export const closedPose = () => ({ approach: 0, press: 0, seal: 0, flap: 0, bend: 0, card: 0, clear: 0, forward: 0, bouquet: 0, scatter: 0 });
export type Pose = ReturnType<typeof closedPose>;
export const openPose = (): Pose => ({ ...closedPose(), seal: 1, flap: 1, bouquet: 1 });
