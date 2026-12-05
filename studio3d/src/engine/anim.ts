// Animation helpers + pose library. Everything is a pure function of time,
// as Remotion requires (no self-running animation).
import type { Pose, V3, Joint } from "./Character";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  in: (t: number) => t * t * t,
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t: number) => {
    const c1 = 1.9;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outElastic: (t: number) =>
    t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1,
};
export const v3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Smooth pseudo-noise in [-1,1], deterministic */
export const noise = (x: number) => (Math.sin(x * 1.7) * 0.5 + Math.sin(x * 3.1 + 1.3) * 0.3 + Math.sin(x * 7.3 + 2.1) * 0.2);

const JOINTS: Joint[] = ["neck", "waist", "lShoulder", "lElbow", "rShoulder", "rElbow", "lHip", "lKnee", "rHip", "rKnee"];

/** Blend two poses */
export const mix = (a: Pose, b: Pose, t: number): Pose => {
  const out: Pose = { bob: lerp(a.bob ?? 0, b.bob ?? 0, t) };
  for (const j of JOINTS) {
    const pa = a[j] ?? [0, 0, 0];
    const pb = b[j] ?? [0, 0, 0];
    out[j] = v3(pa, pb, t);
  }
  return out;
};

/** Layer: add offsets of b on top of a */
export const add = (a: Pose, b: Pose): Pose => {
  const out: Pose = { ...a, bob: (a.bob ?? 0) + (b.bob ?? 0) };
  for (const j of JOINTS) {
    if (!b[j]) continue;
    const pa = a[j] ?? [0, 0, 0];
    const pb = b[j]!;
    out[j] = [pa[0] + pb[0], pa[1] + pb[1], pa[2] + pb[2]];
  }
  return out;
};

const P = Math.PI;

export const poses = {
  idle: (t: number): Pose => ({
    lShoulder: [0.02 * Math.sin(t * 2), 0, 0.09 + 0.02 * Math.sin(t * 2.2)],
    rShoulder: [-0.02 * Math.sin(t * 2), 0, -0.09 - 0.02 * Math.sin(t * 2.2)],
    lElbow: [-0.12, 0, 0],
    rElbow: [-0.12, 0, 0],
    neck: [0.03 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 0.7), 0],
    bob: 0.025 * Math.sin(t * 2.4),
  }),
  walk: (t: number, speed = 1): Pose => {
    const p = t * 7 * speed;
    const s = Math.sin(p);
    return {
      lHip: [-0.55 * s, 0, 0],
      rHip: [0.55 * s, 0, 0],
      lKnee: [Math.max(0, Math.sin(p + 1.6)) * 0.9, 0, 0],
      rKnee: [Math.max(0, Math.sin(p + 1.6 + P)) * 0.9, 0, 0],
      lShoulder: [0.5 * s, 0, 0.08],
      rShoulder: [-0.5 * s, 0, -0.08],
      lElbow: [-0.35, 0, 0],
      rElbow: [-0.35, 0, 0],
      bob: Math.abs(Math.cos(p)) * 0.12,
      neck: [0, 0.04 * s, 0],
    };
  },
  run: (t: number, speed = 1): Pose => {
    const p = t * 11 * speed;
    const s = Math.sin(p);
    return {
      waist: [0.22, 0.12 * s, 0],
      lHip: [-0.95 * s, 0, 0],
      rHip: [0.95 * s, 0, 0],
      lKnee: [Math.max(0, Math.sin(p + 1.4)) * 1.5, 0, 0],
      rKnee: [Math.max(0, Math.sin(p + 1.4 + P)) * 1.5, 0, 0],
      lShoulder: [0.9 * s, 0, 0.1],
      rShoulder: [-0.9 * s, 0, -0.1],
      lElbow: [-1.3, 0, 0],
      rElbow: [-1.3, 0, 0],
      bob: Math.abs(Math.cos(p)) * 0.25,
      neck: [-0.15, 0, 0],
    };
  },
  raiseR: (): Pose => ({ rShoulder: [-2.75, 0, -0.15], rElbow: [-0.15, 0, 0], lShoulder: [0, 0, 0.12], lElbow: [-0.1, 0, 0] }),
  pointCam: (): Pose => ({ rShoulder: [-1.45, 0, -0.1], rElbow: [-0.05, 0, 0], lShoulder: [0, 0, 0.1], lElbow: [-0.15, 0, 0] }),
  armsUp: (): Pose => ({ lShoulder: [0, 0, 2.7], rShoulder: [0, 0, -2.7], lElbow: [-0.2, 0, 0], rElbow: [-0.2, 0, 0] }),
  spread: (): Pose => ({
    lShoulder: [0, 0, 1.45],
    rShoulder: [0, 0, -1.45],
    lHip: [0, 0, 0.55],
    rHip: [0, 0, -0.55],
  }),
  reachUp: (): Pose => ({ lShoulder: [-2.9, 0, 0.25], rShoulder: [-2.9, 0, -0.25], lElbow: [-0.2, 0, 0], rElbow: [-0.2, 0, 0], neck: [-0.4, 0, 0] }),
  holdOut: (): Pose => ({ lShoulder: [-0.45, 0, 0.25], rShoulder: [-0.45, 0, -0.25], lElbow: [-0.9, 0, 0], rElbow: [-0.9, 0, 0] }),
  shrug: (): Pose => ({ lShoulder: [-0.2, 0, 0.55], rShoulder: [-0.2, 0, -0.55], lElbow: [-1.4, 0.6, 0], rElbow: [-1.4, -0.6, 0], neck: [0, 0, 0.15] }),
  smug: (): Pose => ({
    // hands on hips
    lShoulder: [0, 0, 0.75],
    rShoulder: [0, 0, -0.75],
    lElbow: [0, 0, -1.65],
    rElbow: [0, 0, 1.65],
    neck: [-0.08, 0, 0.1],
  }),
  flex: (): Pose => ({ lShoulder: [0, 0, 1.5], rShoulder: [0, 0, -1.5], lElbow: [0, 0, 1.6], rElbow: [0, 0, -1.6] }),
  sit: (): Pose => ({ lHip: [-1.55, 0, 0.05], rHip: [-1.55, 0, -0.05], lKnee: [1.55, 0, 0], rKnee: [1.55, 0, 0] }),
  sneezeBack: (): Pose => ({ waist: [-0.35, 0, 0], neck: [-0.4, 0, 0], lShoulder: [0, 0, 0.3], rShoulder: [0, 0, -0.3] }),
  sneezeFwd: (): Pose => ({ waist: [0.45, 0, 0], neck: [0.35, 0, 0], lShoulder: [-0.5, 0, 0.2], rShoulder: [-0.5, 0, -0.2], lElbow: [-1.2, 0, 0], rElbow: [-1.2, 0, 0] }),
  flail: (t: number): Pose => ({
    lShoulder: [-1 + Math.sin(t * 20) * 0.8, 0, 1.2],
    rShoulder: [-1 + Math.cos(t * 19) * 0.8, 0, -1.2],
    lHip: [Math.sin(t * 15) * 0.4, 0, 0.2],
    rHip: [-Math.sin(t * 15) * 0.4, 0, -0.2],
  }),
  lean: (amount: number): Pose => ({ waist: [amount, 0, 0], neck: [-amount * 0.5, 0, 0] }),
};
