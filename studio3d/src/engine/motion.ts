// Motion library for R6 characters. Principles used:
//  - weight shift & counter-balance (hips sway toward the stance leg, torso twists against the legs)
//  - follow-through (arms lag the legs slightly, head stabilises against the body)
//  - anticipation + overshoot on gestures (small move the other way, then overshoot, then settle)
//  - nothing is perfectly still (breathing, micro head motion, irregular blinking in CharacterR6)
import type { V3 } from "./Character";
import type { R6Joint, R6Pose } from "./CharacterR6";
import { clamp, ease, lerp, noise } from "./anim";

const J: (R6Joint | "root" | "rootRot")[] = ["neck", "torso", "lShoulder", "rShoulder", "lHip", "rHip", "root", "rootRot"];
const Z: V3 = [0, 0, 0];

export const blend = (a: R6Pose, b: R6Pose, k: number): R6Pose => {
  const o: R6Pose = {};
  for (const j of J) {
    const pa = a[j] ?? Z;
    const pb = b[j] ?? Z;
    o[j] = [lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)];
  }
  return o;
};

/** Add offsets of every layer on top of the first */
export const layer = (...ps: R6Pose[]): R6Pose => {
  const o: R6Pose = {};
  for (const j of J) {
    let x = 0;
    let y = 0;
    let z = 0;
    for (const p of ps) {
      const v = p[j];
      if (v) {
        x += v[0];
        y += v[1];
        z += v[2];
      }
    }
    o[j] = [x, y, z];
  }
  return o;
};

/** 0→1 with anticipation (dips below 0) and overshoot (passes 1) then settles */
export const antic = (p: number, amount = 0.12) => {
  const q = clamp(p);
  if (q < 0.22) return -amount * ease.inOut(q / 0.22);
  return lerp(-amount, 1, ease.outBack((q - 0.22) / 0.78));
};

/** Transition helper: k for going into a pose at `start` over `dur` seconds */
export const into = (t: number, start: number, dur = 0.35, withAntic = true) => (withAntic ? antic((t - start) / dur) : ease.inOut(clamp((t - start) / dur)));

/** Damped wobble after an impact at `t0` */
export const wobble = (t: number, t0: number, amp = 0.2, freq = 22, decay = 7) => (t < t0 ? 0 : Math.sin((t - t0) * freq) * Math.exp(-(t - t0) * decay) * amp);

/* ------------------------------------------------------------------ */

export const m = {
  /** standing idle with breathing and slow weight shift */
  idle: (t: number, seed = 0): R6Pose => {
    const s = t + seed * 1.7;
    const shift = Math.sin(s * 0.9) * 0.5 + noise(s * 0.3) * 0.5; // -1..1 slow
    const breath = Math.sin(s * 2.1);
    return {
      root: [shift * 0.05, breath * 0.012, 0],
      rootRot: [0, 0, -shift * 0.025],
      lHip: [0, 0, shift * 0.025],
      rHip: [0, 0, shift * 0.025],
      torso: [0.01 * breath, noise(s * 0.4) * 0.03, shift * 0.02],
      neck: [noise(s * 0.7 + 3) * 0.04, noise(s * 0.5 + 7) * 0.08, -shift * 0.03],
      lShoulder: [0.03 * breath + noise(s * 0.6) * 0.03, 0, 0.06 + 0.01 * breath],
      rShoulder: [0.03 * breath + noise(s * 0.6 + 2) * 0.03, 0, -0.06 - 0.01 * breath],
    };
  },

  /** walk cycle. speed 1 = normal stroll */
  walk: (t: number, speed = 1): R6Pose => {
    const p = t * 6.4 * speed;
    const s = Math.sin(p);
    const sLag = Math.sin(p - 0.35); // arms follow a bit later
    const contact = Math.abs(Math.cos(p));
    return {
      root: [s * 0.06, 0.1 * (1 - contact) - 0.02, 0],
      rootRot: [0.05, 0, -s * 0.03],
      lHip: [-0.68 * s, 0, 0.02],
      rHip: [0.68 * s, 0, -0.02],
      torso: [0.03, 0.09 * s, 0],
      neck: [-0.03, -0.07 * s, s * 0.02],
      lShoulder: [0.55 * sLag, 0, 0.07],
      rShoulder: [-0.55 * sLag, 0, -0.07],
    };
  },

  run: (t: number, speed = 1): R6Pose => {
    const p = t * 10 * speed;
    const s = Math.sin(p);
    const sLag = Math.sin(p - 0.3);
    return {
      root: [s * 0.05, 0.28 * Math.abs(Math.sin(p)) - 0.05, 0],
      rootRot: [0.22, 0, -s * 0.04],
      lHip: [-1.05 * s, 0, 0.03],
      rHip: [1.05 * s, 0, -0.03],
      torso: [0.08, 0.14 * s, 0],
      neck: [-0.22, -0.1 * s, 0],
      lShoulder: [1.0 * sLag, 0, 0.12],
      rShoulder: [-1.0 * sLag, 0, -0.12],
    };
  },

  /* ---- static target poses (blend into them with `into`) ---- */
  raiseR: (): R6Pose => ({ rShoulder: [-2.9, 0, -0.12], torso: [-0.04, 0, 0.04], neck: [-0.12, 0, 0] }),
  pointCam: (): R6Pose => ({ rShoulder: [-1.5, 0.15, -0.05], torso: [0.04, -0.12, 0], neck: [0.02, 0.1, 0] }),
  armsUp: (): R6Pose => ({ lShoulder: [-0.2, 0, 2.6], rShoulder: [-0.2, 0, -2.6], neck: [-0.15, 0, 0], torso: [-0.05, 0, 0] }),
  shrug: (): R6Pose => ({ lShoulder: [-0.5, 0, 0.45], rShoulder: [-0.5, 0, -0.45], neck: [0, 0, 0.18], root: [0, 0.05, 0] }),
  handsHips: (): R6Pose => ({ lShoulder: [0.15, 0, 0.42], rShoulder: [0.15, 0, -0.42], torso: [-0.05, 0, 0], neck: [-0.1, 0, 0.06] }),
  holdOut: (): R6Pose => ({ lShoulder: [-1.1, 0, 0.12], rShoulder: [-1.1, 0, -0.12] }),
  facepalm: (): R6Pose => ({ rShoulder: [-2.35, 0, 0.55], neck: [0.35, 0, 0], torso: [0.12, 0, 0] }),
  flex: (): R6Pose => ({ lShoulder: [0, 0, 1.6], rShoulder: [0, 0, -1.6], torso: [-0.08, 0, 0], neck: [-0.1, 0, 0] }),
  cover: (): R6Pose => ({ lShoulder: [-2.4, 0, -0.35], rShoulder: [-2.4, 0, 0.35], neck: [0.3, 0, 0], torso: [0.2, 0, 0] }),
  /** finger wag "no" (right arm forward, forearm wag via shoulder roll) */
  wag: (t: number): R6Pose => ({ rShoulder: [-1.75, 0.25, -0.2 + Math.sin(t * 16) * 0.22], torso: [0.05, -0.1, 0], neck: [0.05, 0.08, Math.sin(t * 16) * 0.05] }),
  crossArms: (): R6Pose => ({ lShoulder: [-1.25, -0.9, 0.2], rShoulder: [-1.15, 0.9, -0.2], torso: [-0.04, 0, 0], neck: [-0.06, 0, 0] }),
  /** one knee down (proposal) — R6 has no knees: one leg forward, the other back, body lowered */
  kneel: (): R6Pose => ({ root: [0, -0.95, 0], lHip: [-1.5, 0, 0.04], rHip: [1.2, 0, -0.04], torso: [0.06, 0, 0] }),
  salute: (): R6Pose => ({ rShoulder: [-2.5, 0.2, 0.95], torso: [-0.05, 0, 0], neck: [-0.08, 0, 0] }),
  /** both arms straight up holding something heavy */
  lift: (): R6Pose => ({ lShoulder: [-3.05, 0, -0.08], rShoulder: [-3.05, 0, 0.08], torso: [-0.06, 0, 0], neck: [-0.25, 0, 0] }),
  liftOne: (): R6Pose => ({ rShoulder: [-3.1, 0, 0.05], lShoulder: [0.1, 0, 0.35], torso: [-0.04, 0, -0.05], neck: [-0.2, 0, 0.05] }),
  punchUp: (): R6Pose => ({ rShoulder: [-3.12, 0, 0.0], lShoulder: [0.5, 0, 0.3], lHip: [0.35, 0, 0.05], rHip: [-0.2, 0, -0.05], torso: [-0.08, 0, 0], neck: [-0.4, 0, 0] }),
  reachUp: (): R6Pose => ({ lShoulder: [-2.2, 0, -0.2], rShoulder: [-2.2, 0, 0.2], neck: [-0.35, 0, 0], torso: [-0.06, 0, 0] }),
  nervous: (): R6Pose => ({ lShoulder: [-0.6, -0.45, 0.1], rShoulder: [-0.6, 0.45, -0.1], neck: [0.12, 0, 0], torso: [0.06, 0, 0] }),
  holdItem: (): R6Pose => ({ rShoulder: [-1.35, 0.1, -0.05], neck: [0.15, 0.08, 0] }),
  hug: (): R6Pose => ({ lShoulder: [-1.5, -0.5, 0.1], rShoulder: [-1.5, 0.5, -0.1], torso: [0.1, 0, 0] }),
  plead: (): R6Pose => ({ lShoulder: [-1.2, -0.55, 0.05], rShoulder: [-1.2, 0.55, -0.05], neck: [-0.15, 0, 0.12], torso: [0.08, 0, 0] }),
  /** power stance: fists clenched down, chest out */
  power: (t: number): R6Pose => ({ lShoulder: [0.1, 0, 0.45 + Math.sin(t * 30) * 0.02], rShoulder: [0.1, 0, -0.45 - Math.sin(t * 30) * 0.02], lHip: [0, 0, 0.18], rHip: [0, 0, -0.18], torso: [-0.1, 0, 0], neck: [0.08, 0, 0], root: [Math.sin(t * 40) * 0.02, -0.05, 0] }),
  /** sitting on a chair (legs forward) – place the character so the hips are on the seat */
  sit: (): R6Pose => ({ lHip: [-1.57, 0, 0.03], rHip: [-1.57, 0, -0.03] }),
  /** lying on the back; put the character at bed height, rotation x = -PI/2 handled here */
  lie: (t: number, snore = true): R6Pose => {
    const br = snore ? Math.sin(t * 2.2) : 0;
    return {
      rootRot: [-Math.PI / 2, 0, 0],
      torso: [0, 0, 0],
      neck: [0.05 + br * 0.03, 0.25, 0],
      lShoulder: [0, 0, 0.12 + br * 0.03],
      rShoulder: [-0.3, 0, -0.5],
      lHip: [0, 0, 0.06],
      rHip: [-0.15, 0, -0.08],
      root: [0, br * 0.02, 0],
    };
  },
  /** small "talking" arm beats driven by mouth openness */
  talk: (t: number, mouth: number): R6Pose => ({
    rShoulder: [-0.35 - mouth * 0.35 + noise(t * 2) * 0.08, 0.1, -0.15],
    lShoulder: [-0.1 - mouth * 0.15, 0, 0.12],
    neck: [mouth * 0.06 - 0.03, noise(t * 1.3) * 0.08, 0],
    torso: [mouth * 0.03, 0, 0],
  }),
  /** knocked back / tumbling */
  tumble: (t: number): R6Pose => ({
    rootRot: [t * 9, 0, t * 4],
    lShoulder: [-1 + Math.sin(t * 18) * 0.6, 0, 1.2],
    rShoulder: [-1 + Math.cos(t * 17) * 0.6, 0, -1.2],
    lHip: [Math.sin(t * 14) * 0.5, 0, 0.3],
    rHip: [-Math.sin(t * 14) * 0.5, 0, -0.3],
  }),
};

/** Head lag: the head lags behind torso rotation (call with the same pose fn) */
export const headLag = (fn: (t: number) => R6Pose, t: number, lag = 0.09, k = 0.7): R6Pose => {
  const now = fn(t);
  const past = fn(t - lag);
  const tn = now.torso ?? Z;
  const tp = past.torso ?? Z;
  const n = now.neck ?? Z;
  return { ...now, neck: [n[0] + (tp[0] - tn[0]) * k, n[1] + (tp[1] - tn[1]) * k, n[2] + (tp[2] - tn[2]) * k] };
};
