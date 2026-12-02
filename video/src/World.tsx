import * as THREE from "three";
import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { BlockyCharacter, CHARS, CharState, Expr, Glow, drainColor, Box } from "./Characters";
import { smooth, buildWords, SEGMENTS } from "./timeline";

const HEART_WORDS = (() => {
  const seg = SEGMENTS.findIndex((x) => x.start === 84.4);
  const segEnd = SEGMENTS[seg + 1].start;
  const ws = buildWords().filter((w) => w.start >= 84.4 && w.start < segEnd);
  const find = (re: RegExp) => ws.find((w) => re.test(w.text))?.start ?? 999;
  return [
    { at: find(/^Red/), c: "#ff3b30" },
    { at: find(/^blue/), c: "#2ea8ff" },
    { at: find(/^gold/), c: "#ffcc00" },
    { at: find(/^purple/), c: "#a24dff" },
    { at: find(/^every$/), c: "rainbow" },
  ];
})();

type V3 = [number, number, number];
type Shot = { from: number; to: number; p0: V3; p1: V3; t0: V3; t1?: V3; fov?: number; shake?: number };

const HEAD = 2.55;
const LINE: Record<string, V3> = {
  blaze: [-4.4, 0, 0],
  frost: [-2.2, 0, 0.6],
  pixel: [0, 0, 1],
  sunny: [2.2, 0, 0.6],
  shade: [4.4, 0, 0],
};
const CRYSTAL: V3 = [0, 0, -4];
const PODIUM: V3 = [0, 0, -2.3];
const VOID_Z = -15;

const SHOTS: Shot[] = [
  // Rules
  { from: 5.2, to: 8.6, p0: [-2.4, 2.6, 4.6], p1: [-3.0, 2.8, 3.8], t0: [-4.4, 2.2, 0] },
  { from: 8.6, to: 11.8, p0: [-0.6, 2.4, 4.8], p1: [-1.2, 2.6, 4.0], t0: [-2.2, 2.2, 0.6] },
  { from: 11.8, to: 15.0, p0: [3.6, 3.0, 4.8], p1: [3.2, 2.7, 4.0], t0: [2.2, 2.4, 0.6] },
  { from: 15.0, to: 19.5, p0: [6.2, 2.2, 4.4], p1: [5.6, 2.6, 3.6], t0: [4.4, 2.2, 0] },
  // Pixel grey
  { from: 19.5, to: 25.9, p0: [0, 2.6, 6.5], p1: [0, 2.6, 4.0], t0: [0, HEAD - 0.2, 1] },
  // Ceremony wide then each kid
  { from: 25.9, to: 28.5, p0: [0, 6, 11], p1: [0, 5, 8.5], t0: [0, 2, -3.5] },
  { from: 28.5, to: 31.5, p0: [5.6, 3.0, -0.6], p1: [5.0, 2.6, -1.2], t0: [0, 2.6, -3.3] },
  { from: 31.5, to: 34.5, p0: [-5.6, 3.0, -0.6], p1: [-5.0, 2.6, -1.2], t0: [0, 2.6, -3.3] },
  { from: 34.5, to: 40.1, p0: [4.8, 2.0, -1.0], p1: [5.6, 3.6, 0.4], t0: [0, 3, -3.3] },
  { from: 40.1, to: 43.5, p0: [3.0, 2.4, -0.2], p1: [2.2, 2.6, -1.0], t0: [0, 2.6, -3.2] },
  { from: 43.5, to: 45.6, p0: [0, 2.9, -3.0], p1: [0, 2.8, -2.6], t0: [0, 2.2, 1.5] },
  { from: 45.6, to: 46.9, p0: [2.3, 2.6, -5.0], p1: [2.0, 2.6, -4.6], t0: [0, 2.4, -2.3] },
  // Void
  { from: 46.9, to: 51.0, p0: [0, 1.0, 9], p1: [0, 1.4, 7], t0: [0, 7, -12], fov: 72, shake: 0.4 },
  { from: 51.0, to: 53.0, p0: [-3.4, 2.7, -3.5], p1: [-3.6, 2.6, -3.0], t0: [-4.4, 2.4, 0] },
  { from: 53.0, to: 55.0, p0: [-1.4, 2.7, -3.0], p1: [-1.6, 2.6, -2.5], t0: [-2.2, 2.4, 0.6] },
  { from: 55.0, to: 57.5, p0: [1.4, 3.2, -3.0], p1: [1.6, 3.4, -2.5], t0: [2.2, 3.0, 0.6] },
  { from: 57.5, to: 61.9, p0: [0, 9, 13], p1: [0, 11, 16], t0: [0, 2, -4] },
  { from: 61.9, to: 64.8, p0: [0.9, 2.6, -3.0], p1: [0.6, 2.6, -2.2], t0: [0, 2.5, 1] },
  { from: 64.8, to: 71.4, p0: [5.4, 2.6, -2.8], p1: [5.1, 2.6, -2.0], t0: [4.4, 2.5, 0] },
  { from: 71.4, to: 74.3, p0: [0, 0.6, -5.5], p1: [0, 0.4, -6.5], t0: [0, 11, -15], fov: 72, shake: 1 },
  // The turn
  { from: 74.3, to: 84.4, p0: [0, 2.7, -3.6], p1: [0, 2.6, -1.3], t0: [0, 2.5, 1] },
  { from: 84.4, to: 91.8, p0: [0.5, 2.3, -2.4], p1: [-0.3, 2.3, -1.9], t0: [0, 2.0, 1] },
  { from: 91.8, to: 97.3, p0: [-4, 2.8, -2.5], p1: [4, 3.0, -2.5], t0: [0, 2.2, 1] },
  { from: 97.3, to: 99.9, p0: [1.6, 1.4, 6], p1: [1.4, 1.2, 5], t0: [0, 7, -9], fov: 70, shake: 1 },
  { from: 99.9, to: 103.3, p0: [0, 2.6, -1.9], p1: [0, 2.6, -1.4], t0: [0, 2.4, 1] },
  // Climax
  { from: 103.3, to: 108.0, p0: [11, 3.5, -3.5], p1: [10, 4, -4.5], t0: [0, 4.5, -4.5], fov: 66, shake: 0.6 },
  { from: 108.0, to: 114.2, p0: [0, 9, 15], p1: [0, 5.5, 10], t0: [0, 2.4, 0] },
  // Payoff
  { from: 114.2, to: 121, p0: [6.0, 3.4, -6.2], p1: [5.2, 3.0, -5.4], t0: [0, 2.6, -2.8] },
];

const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const CameraRig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
    const k = smooth(t, shot.from, shot.to) * 0.85 + ((t - shot.from) / (shot.to - shot.from)) * 0.15;
    const p = lerpV(shot.p0, shot.p1, Math.min(1, Math.max(0, k)));
    const tg = lerpV(shot.t0, shot.t1 ?? shot.t0, k);
    const sh = (shot.shake ?? 0) * 0.08;
    camera.position.set(p[0] + Math.sin(t * 37) * sh, p[1] + Math.sin(t * 53) * sh, p[2]);
    camera.lookAt(tg[0], tg[1], tg[2]);
    const pc = camera as THREE.PerspectiveCamera;
    pc.fov = shot.fov ?? 62;
    pc.updateProjectionMatrix();
  }, [t, camera]);
  return null;
};

const SKY_DAY = new THREE.Color("#8fd0ff");
const SKY_VOID = new THREE.Color("#1a2a1c");
const SKY_SUNSET = new THREE.Color("#ff9e62");

const Town: React.FC<{ drain: number; t: number }> = ({ drain }) => {
  const houses = [
    { a: -0.9, r: 20, c: "#ff8fa3", h: 6 },
    { a: -0.55, r: 19, c: "#ffd27a", h: 8 },
    { a: -0.2, r: 21, c: "#8fd3ff", h: 7 },
    { a: 0.15, r: 20, c: "#b4f08a", h: 9 },
    { a: 0.5, r: 19, c: "#c9a2ff", h: 6 },
    { a: 0.85, r: 20, c: "#ffb27a", h: 7.5 },
    { a: 1.4, r: 18, c: "#7fe0d0", h: 6 },
    { a: -1.4, r: 18, c: "#ffe08a", h: 6.5 },
    { a: 2.0, r: 17, c: "#ff9ad5", h: 7 },
    { a: -2.0, r: 17, c: "#9ad0ff", h: 7 },
  ];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial color={drainColor("#e9d7b0", drain)} roughness={0.9} />
      </mesh>
      {/* plaza tiles ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1]}>
        <ringGeometry args={[8, 8.6, 48]} />
        <meshStandardMaterial color={drainColor("#c9a46a", drain)} />
      </mesh>
      {houses.map((h, i) => {
        const x = Math.sin(h.a) * h.r;
        const z = -Math.cos(h.a) * h.r - 2;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, -h.a, 0]}>
            <Box p={[0, h.h / 2, 0]} s={[5, h.h, 4]} c={drainColor(h.c, drain)} />
            <mesh position={[0, h.h + 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[3.8, 2.4, 4]} />
              <meshStandardMaterial color={drainColor("#c0453a", drain)} />
            </mesh>
            {[-1.2, 1.2].map((wx) => (
              <Box key={wx} p={[wx, h.h * 0.65, 2.01]} s={[1, 1.1, 0.05]} c={drainColor("#fff6c8", drain)} e={drainColor("#ffcf6a", drain)} ei={0.5 * (1 - drain)} />
            ))}
            <Box p={[0, 1.1, 2.01]} s={[1.1, 2.2, 0.05]} c={drainColor("#7a4a2a", drain)} />
          </group>
        );
      })}
      {/* trees */}
      {[
        [-11, -6],
        [11, -6],
        [-13, 4],
        [13, 4],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Box p={[0, 1.2, 0]} s={[0.6, 2.4, 0.6]} c={drainColor("#7a5230", drain)} />
          <Box p={[0, 3.2, 0]} s={[2.6, 2.2, 2.6]} c={drainColor("#4fc35a", drain)} />
          <Box p={[0, 4.6, 0]} s={[1.6, 1.2, 1.6]} c={drainColor("#6ad870", drain)} />
        </group>
      ))}
      {/* fountain */}
      <group position={[8, 0, 4]}>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[2, 2.2, 0.8, 24]} />
          <meshStandardMaterial color={drainColor("#d8d2c8", drain)} />
        </mesh>
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[1.8, 1.8, 0.05, 24]} />
          <meshStandardMaterial color={drainColor("#5fc8ff", drain)} emissive={drainColor("#2a8acc", drain)} emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.3, 0.4, 1.6, 12]} />
          <meshStandardMaterial color={drainColor("#d8d2c8", drain)} />
        </mesh>
      </group>
    </group>
  );
};

const Crystal: React.FC<{ t: number; color: THREE.Color; power: number }> = ({ t, color, power }) => (
  <group position={CRYSTAL}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[1.0, 1.3, 1.2, 8]} />
      <meshStandardMaterial color="#cfc7b8" />
    </mesh>
    <mesh position={[0, 2.7 + Math.sin(t * 1.5) * 0.12, 0]} rotation={[0, t * 0.6, 0]} scale={[1, 1.5, 1]}>
      <octahedronGeometry args={[1.1, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4 + 2.6 * power} metalness={0.2} roughness={0.15} transparent opacity={0.92} />
    </mesh>
    <Glow color={color} scale={4 + 10 * power} opacity={0.25 + 0.6 * power} position={[0, 2.7, 0.3]} />
    <pointLight position={[0, 2.8, 1.5]} color={color} intensity={4 + 30 * power} distance={12} decay={2} />
  </group>
);

const rainbow = (t: number, speed = 0.4) => new THREE.Color().setHSL(((t * speed) % 1 + 1) % 1, 0.9, 0.55);

export const World: React.FC<{ t: number }> = ({ t }) => {
  // ---------- drains ----------
  const drainOf = (a: number, b: number) => smooth(t, a, b) - smooth(t, 107.5, 110.5);
  const dBlaze = drainOf(51, 52.6);
  const dFrost = drainOf(53, 54.6);
  const dSunny = drainOf(55.4, 57.2);
  const dShade = drainOf(57.5, 59);
  const dWorld = drainOf(57.5, 60.5);
  const haloShatter = t >= 55.3 && t < 109 ? smooth(t, 55.3, 57.2) : 0;

  // ---------- phases ----------
  const ceremony = t >= 25.9 && t < 46.9;
  const voidPhase = t >= 46.9 && t < 107.5;
  const celebrate = t >= 108 && t < 114.2;
  const payoff = t >= 114.2;

  let active: string | null = null;
  if (t >= 28.5 && t < 31.5) active = "blaze";
  else if (t >= 31.5 && t < 34.5) active = "frost";
  else if (t >= 34.5 && t < 40.1) active = "sunny";
  else if (t >= 40.1 && t < 46.9) active = "pixel";
  if (payoff) active = "pixel";

  const laughing = t >= 43.5 && t < 46.9;

  const st = (name: string, expr: Expr, drain: number): CharState => {
    let pos: V3 = LINE[name];
    let rotY = 0;
    let armRaise = 0;
    let bounce = 0;
    let e: Expr = expr;
    if (ceremony || payoff) {
      rotY = Math.PI;
      pos = [LINE[name][0] * 1.1, 0, 1.8];
      if (active === name) {
        pos = PODIUM;
        const s0 = payoff ? 114.6 : 40.6;
        armRaise = name === "pixel" ? smooth(t, s0, s0 + 1) * 1.4 : 1.4;
      }
      if (laughing && name !== "pixel") {
        e = "laugh";
        bounce = 0.6;
      }
      if (payoff && name !== "pixel") {
        e = "happy";
        bounce = 0.35;
      }
    }
    if (voidPhase) {
      rotY = t < 74.3 ? Math.PI : name === "pixel" ? Math.PI : Math.PI;
      if (t >= 74.3 && name === "pixel") rotY = Math.PI;
    }
    if (celebrate) {
      rotY = 0;
      bounce = 0.5;
      e = "laugh";
    }
    return { pos, rotY, drain, expr: e, armRaise, bounce };
  };

  // expressions
  const pixelExpr: Expr = t < 40.1 ? "sad" : t < 46.9 ? "sad" : t < 61.9 ? "shock" : t < 84.4 ? "sad" : t < 97.3 ? "determined" : celebrate ? "laugh" : t < 108 ? "determined" : "happy";
  const frozen = voidPhase ? 1 : 0;
  const blaze = st("blaze", t < 51 ? "angry" : t < 53 ? "shock" : "neutral", dBlaze);
  const frost = st("frost", t < 53 ? "sad" : "neutral", dFrost);
  const sunny = st("sunny", t < 55.3 ? "happy" : t < 57.5 ? "shock" : "neutral", dSunny);
  const shade = st("shade", t < 57.5 ? "scared" : t < 64.8 ? "neutral" : "scared", dShade);
  sunny.haloShatter = haloShatter;
  if (voidPhase && t > 47 && t < 51) {
    [blaze, frost, sunny, shade].forEach((c) => (c.expr = "shock"));
  }
  if (t >= 64.8 && t < 71.4) shade.tremble = 1;

  // ---------- Pixel ----------
  const pixel = st("pixel", pixelExpr, 0);
  if (t >= 45.6 && t < 46.9) pixel.expr = "sad";
  const heartOn = t >= 84.4 && t < 121;
  if (heartOn) {
    const k = t - 84.4;
    const cur = [...HEART_WORDS].reverse().find((h) => t >= h.at - 0.1);
    pixel.heart = !cur ? new THREE.Color("#fff4dc") : cur.c === "rainbow" ? rainbow(t, 0.6) : new THREE.Color(cur.c);
    pixel.heartPower = Math.min(1, 0.4 + k * 0.15) * (t > 103.3 && t < 108 ? 1.4 : 1);
    pixel.auraBoost = t > 99.9 && t < 108 ? 1.8 : 1;
  }
  if (t >= 103.3 && t < 108) pixel.armRaise = 1.5;

  // ---------- Void ----------
  const voidRise = smooth(t, 46.9, 49.2);
  const lunge = smooth(t, 97.3, 99.5);
  const explode = smooth(t, 105.8, 108);
  const voidVisible = t >= 46.9 && t < 108;
  const voidState: CharState = {
    pos: [0, -15 + voidRise * 15, VOID_Z + lunge * 5],
    rotY: 0,
    drain: 0,
    expr: "angry",
    scale: 4.6,
    tremble: t > 103.3 ? 1 : 0,
  };

  // ---------- crystal ----------
  let crystalColor = new THREE.Color("#e6f3ff");
  let crystalPower = 0.15;
  if (t >= 29 && t < 31.5) [crystalColor, crystalPower] = [new THREE.Color("#ff3b1f"), 1];
  else if (t >= 32 && t < 34.5) [crystalColor, crystalPower] = [new THREE.Color("#3fb8ff"), 1];
  else if (t >= 35.2 && t < 40.1) [crystalColor, crystalPower] = [new THREE.Color("#ffcc22"), 1.3];
  else if (t >= 40.1 && t < 108) [crystalColor, crystalPower] = [new THREE.Color("#8a8a8f"), 0];
  if (t >= 115.2) [crystalColor, crystalPower] = [rainbow(t, 0.5), 0.75];

  // ---------- sky ----------
  const sky = SKY_DAY.clone()
    .lerp(SKY_VOID, smooth(t, 46.9, 50) - smooth(t, 107.5, 111))
    .lerp(SKY_SUNSET, smooth(t, 113.5, 115));

  // ---------- beam / explosion ----------
  const beamOn = t >= 104 && t < 107.2;
  const beamCol = rainbow(t, 1.5);

  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 25, 70]} />
      <ambientLight intensity={voidPhase ? 0.35 : 0.65} />
      <hemisphereLight args={[payoff ? "#ffd2a8" : "#cfe8ff", "#7a6a50", voidPhase ? 0.5 : 0.9]} />
      <directionalLight position={payoff ? [-8, 5, 6] : [6, 12, 8]} intensity={voidPhase ? 0.7 : 1.6} color={payoff ? "#ffb070" : voidPhase ? "#b8ffc0" : "#ffffff"} />
      <directionalLight position={[-6, 6, -8]} intensity={0.8} color={voidPhase ? "#3dff5a" : "#a8d8ff"} />
      <CameraRig t={t} />
      <Town drain={dWorld} t={t} />
      <Crystal t={t} color={crystalColor} power={crystalPower} />
      <BlockyCharacter cfg={CHARS.blaze} st={blaze} t={t * (1 - frozen * dBlaze)} phase={0.3} />
      <BlockyCharacter cfg={CHARS.frost} st={frost} t={t * (1 - frozen * dFrost)} phase={1.7} />
      <BlockyCharacter cfg={CHARS.sunny} st={sunny} t={t * (1 - frozen * dSunny)} phase={2.9} />
      <BlockyCharacter cfg={CHARS.shade} st={shade} t={t} phase={4.1} />
      <BlockyCharacter cfg={CHARS.pixel} st={pixel} t={t} phase={5.3} />
      {voidVisible && explode <= 0 && <BlockyCharacter cfg={CHARS.void} st={voidState} t={t} />}
      {voidVisible && explode > 0 && (
        <group position={[0, 0, VOID_Z + 5]}>
          {Array.from({ length: 90 }).map((_, i) => {
            const a = i * 2.39996;
            const el = ((i * 0.618) % 1) * 1.2 - 0.2;
            const sp = 4 + ((i * 0.37) % 1) * 14;
            const x = Math.cos(a) * Math.cos(el) * sp * explode;
            const y = 7 + Math.sin(el) * sp * explode + ((i * 0.77) % 1) * 6 - 3 - explode * explode * 4;
            const z = Math.sin(a) * Math.cos(el) * sp * explode;
            const c = new THREE.Color().setHSL((i / 90 + t * 0.3) % 1, 0.95, 0.55);
            return (
              <mesh key={i} position={[x, y, z]} rotation={[t * 3 + i, t * 2 + i, 0]} scale={0.5 * (1 - explode * 0.5)}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2.5} />
              </mesh>
            );
          })}
          <Glow color="#ffffff" scale={30 * (1 - explode) + 5} opacity={1 - explode} position={[0, 7, 0]} />
        </group>
      )}
      {beamOn && (() => {
        const S = new THREE.Vector3(0, 1.9, 1);
        const E = new THREE.Vector3(0, 7.5, VOID_Z + lunge * 5);
        const dir = E.clone().sub(S);
        const len = dir.length();
        const mid = S.clone().add(E).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const grow = smooth(t, 104, 104.5);
        return (
          <group position={[mid.x, mid.y, mid.z]} quaternion={q} scale={[1, grow, 1]}>
            <mesh>
              <cylinderGeometry args={[1.0 + Math.sin(t * 30) * 0.15, 1.3, len, 24, 1, true]} />
              <meshStandardMaterial color={beamCol} emissive={beamCol} emissiveIntensity={4} transparent opacity={0.8} side={THREE.DoubleSide} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.35, 0.45, len, 16]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={4} />
            </mesh>
            <pointLight color={beamCol} intensity={120} distance={30} decay={2} />
          </group>
        );
      })()}
      {/* returning color pixels rain */}
      {t >= 107.5 && t < 114.2 &&
        Array.from({ length: 60 }).map((_, i) => {
          const ph = (((i * 0.37 + (t - 107.5) * 0.5) % 1) + 1) % 1;
          const x = Math.cos(i * 2.39996) * (3 + (i % 7) * 2.2);
          const z = Math.sin(i * 2.39996) * (3 + (i % 7) * 2.2) - 2;
          const c = new THREE.Color().setHSL(i / 60, 0.95, 0.6);
          return (
            <mesh key={i} position={[x, 14 - ph * 14, z]} rotation={[t + i, t, 0]} scale={0.25}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={2} />
            </mesh>
          );
        })}
    </>
  );
};
