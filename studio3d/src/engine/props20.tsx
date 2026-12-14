// "Balloon town" props: glossy string balloons tied to a wrist (or drifting free), a matte light-eating
// black balloon, pop shreds, thousands of released colour orbs, a pastel candy town and an old night fair.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { ease } from "./anim";
import { Sky, Reflections } from "./Stage";
import { Sun } from "./Polish";
import { Fence, Tree, Lamppost } from "./props";
import { Bench } from "./props8";
import { HouseHD, MoonHD, NightStars } from "./props3";
import { grassTex, concreteTex, roadTex } from "./textures";

const Plane: React.FC<{ size: [number, number]; map?: THREE.Texture | null; color?: string; position?: V3 }> = ({ size, map, color = "#ffffff", position }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map ?? null} color={color} roughness={0.9} />
  </mesh>
);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** World position of a character's hand hanging at its side (side 1 = its right hand). */
export const handAt = (pos: V3, ry: number, size: number, side: 1 | -1 = 1, lift = 0): V3 => {
  const lx = -1.45 * size * side;
  const lz = 0.15 * size;
  const c = Math.cos(ry),
    s = Math.sin(ry);
  return [pos[0] + lx * c + lz * s, pos[1] + (2.0 + lift) * size, pos[2] - lx * s + lz * c];
};

/** Where a balloon floats for a hand: up and slightly out. */
export const balloonAbove = (hand: V3, t: number, seed = 0, h = 3.2, out: V3 = [0.4, 0, 0]): V3 => [
  hand[0] + out[0] + Math.sin(t * 1.3 + seed) * 0.12,
  hand[1] + h + Math.sin(t * 1.7 + seed * 2) * 0.08,
  hand[2] + out[2] + Math.cos(t * 1.1 + seed) * 0.1,
];

const BlackRim: React.FC<{ r: number }> = ({ r }) => (
  <mesh scale={[1.06, 1.06, 1.06]}>
    <sphereGeometry args={[r, 40, 30]} />
    <meshBasicMaterial color="#5a2a8a" transparent opacity={0.22} side={THREE.BackSide} toneMapped={false} />
  </mesh>
);

export const Balloon: React.FC<{
  at: V3;
  hand?: V3 | null;
  color?: string;
  t: number;
  seed?: number;
  k?: number;
  black?: boolean;
  glow?: number;
  r?: number;
  pop?: number;
  light?: boolean;
  tilt?: number;
}> = ({ at, hand, color = "#ffd23f", t, seed = 0, k = 1, black = false, glow = 0.25, r = 0.72, pop = -1, light = true, tilt = 0 }) => {
  const knot: V3 = [at[0], at[1] - r * 1.18 * k, at[2]];
  const end: V3 = hand ?? [knot[0] + Math.sin(t * 2 + seed) * 0.25, knot[1] - 1.8, knot[2] + Math.cos(t * 1.6 + seed) * 0.2];
  const key = [...knot, ...end].map((v) => v.toFixed(2)).join(",") + (t * 3).toFixed(0);
  const tube = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const sag = Math.sin(u * Math.PI) * 0.25;
      const wig = Math.sin(u * 9 + t * 3 + seed) * 0.05 * Math.sin(u * Math.PI);
      pts.push(new THREE.Vector3(lerpN(knot[0], end[0], u) + sag * 0.6 + wig, lerpN(knot[1], end[1], u), lerpN(knot[2], end[2], u) + wig));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.018, 5, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (pop >= 0) return <PopShreds at={at} t={pop} color={black ? "#151018" : color} />;
  const c = new THREE.Color(color);
  return (
    <group>
      <group position={at} rotation={[Math.sin(t * 1.2 + seed) * 0.08, 0, Math.sin(t * 0.9 + seed) * 0.1 + tilt]} scale={[k, k, k]}>
        <mesh scale={[1, 1.16, 1]} castShadow>
          <sphereGeometry args={[r, 40, 30]} />
          {black ? (
            <meshStandardMaterial color="#07060a" roughness={0.95} metalness={0} />
          ) : (
            <meshPhysicalMaterial color={c} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} sheen={0.4} emissive={c} emissiveIntensity={glow} transmission={0} />
          )}
        </mesh>
        {black && <BlackRim r={r * 1.0} />}
        {/* specular highlight dot */}
        {!black && (
          <mesh position={[-r * 0.38, r * 0.48, r * 0.72]}>
            <sphereGeometry args={[r * 0.12, 12, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
          </mesh>
        )}
        {/* knot */}
        <mesh position={[0, -r * 1.2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[r * 0.13, r * 0.18, 10]} />
          <meshStandardMaterial color={black ? "#07060a" : c} roughness={0.4} />
        </mesh>
        {light && !black && <pointLight color={c} intensity={2.2 + glow * 6} distance={4.5} decay={2} />}
      </group>
      <mesh geometry={tube}>
        <meshStandardMaterial color={black ? "#151018" : "#f4f1ea"} roughness={0.6} />
      </mesh>
    </group>
  );
};
const lerpN = (a: number, b: number, u: number) => a + (b - a) * u;

/** Popped balloon: rubber shreds + a little ring puff. t = seconds since the pop. */
export const PopShreds: React.FC<{ at: V3; t: number; color: string; n?: number }> = ({ at, t, color, n = 12 }) => {
  if (t > 1.4) return null;
  const k = ease.out(clamp01(t / 0.6));
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i) * 0.5;
        const b = (hash(i + 7) - 0.4) * 1.6;
        const d = 1.6 * k * (0.6 + hash(i + 3) * 0.6);
        return (
          <mesh key={i} position={[Math.cos(a) * d, Math.sin(b) * d - t * t * 2.2, Math.sin(a) * d]} rotation={[t * 9 + i, t * 7 + i * 2, i]} scale={1 - clamp01((t - 0.8) / 0.6)}>
            <planeGeometry args={[0.28, 0.16]} />
            <meshStandardMaterial color={color} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <mesh scale={0.4 + k * 2.2} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.05, 6, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6 * (1 - k)} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const RAINBOW = ["#ff4d6d", "#ff9f1c", "#ffd23f", "#06d6a0", "#2ec4ff", "#4361ee", "#b15cff", "#ff70c8"];

/** Thousands of glowing colour orbs bursting out of `at` and drifting over the sky. t = seconds since release. */
export const ColorOrbs: React.FC<{ at: V3; t: number; n?: number; spread?: number; rise?: number; size?: number; palette?: string[] }> = ({ at, t, n = 900, spread = 28, rise = 6, size = 0.16, palette = RAINBOW }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      col.set(palette[i % palette.length]).multiplyScalar(1.6 + hash(i + 50) * 1.4);
      m.setColorAt(i, col);
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [n, palette]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const burst = ease.out(clamp01(t / 2.2));
    for (let i = 0; i < n; i++) {
      const th = hash(i) * Math.PI * 2;
      const ph = Math.acos(2 * hash(i + 1) - 1);
      const rr = spread * Math.cbrt(hash(i + 2)) * burst;
      const x = Math.sin(ph) * Math.cos(th) * rr + Math.sin(t * 0.6 + i) * 0.4;
      const y = Math.cos(ph) * rr * 0.55 + t * rise * 0.15 * hash(i + 3) + Math.sin(t * 0.9 + i * 0.3) * 0.3;
      const z = Math.sin(ph) * Math.sin(th) * rr;
      const tw = 0.6 + 0.4 * Math.sin(t * 4 + i);
      dummy.position.set(at[0] + x, at[1] + y, at[2] + z);
      dummy.scale.setScalar(size * (0.5 + hash(i + 4) * 1.2) * tw * Math.min(1, t * 4));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  if (t < 0) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
};

/* ================================ SETS ================================ */
const PASTEL: [string, string, string][] = [
  ["#ffc8dd", "#c9184a", "#ff4d6d"],
  ["#bde0fe", "#3a5a9b", "#4361ee"],
  ["#fff3b0", "#e09f3e", "#9b2226"],
  ["#caffbf", "#2d6a4f", "#1d3557"],
  ["#e0c3fc", "#6a4c93", "#3a0ca3"],
  ["#ffd6a5", "#bc4749", "#2b9348"],
];

/** Pastel daytime street lined with candy-coloured houses. `park` swaps the fence for trees & benches. */
export const CandyTown: React.FC<{ children?: React.ReactNode; park?: boolean; dusk?: number; fence?: boolean }> = ({ children, park = false, dusk = 0, fence = true }) => (
  <group>
    <Sky top={dusk > 0.5 ? "#3b2f7a" : "#6ec6ff"} bottom={dusk > 0.5 ? "#ff9fb6" : "#ffe1f0"} fog={[50, 160]} />
    <Reflections intensity={0.2} />
    <hemisphereLight args={["#cfe6ff", "#8a6f5a", 0.6 - dusk * 0.2]} />
    <Sun dir={[-0.5, 0.75, 0.6]} target={[0, 0, 0]} color={dusk > 0.5 ? "#ff9d6a" : "#fff1d6"} intensity={5 - dusk * 1.5} size={26} dist={50} />
    <Plane size={[300, 300]} map={grassTex([50, 50])} color="#b8f0a0" position={[0, -0.01, 0]} />
    {!park && (
      <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
          <planeGeometry args={[200, 7]} />
          <meshStandardMaterial map={concreteTex([40, 2], "#f3e6dc")} roughness={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 9]} receiveShadow>
          <planeGeometry args={[200, 10]} />
          <meshStandardMaterial map={roadTex()} roughness={0.7} />
        </mesh>
        {PASTEL.map(([wall, roof, door], i) => (
          <HouseHD key={i} position={[-45 + i * 18, 0, -15]} wall={wall} roof={roof} door={door} garage={false} />
        ))}
        {fence && <Fence position={[0, 0, -5]} length={60} color="#ffffff" />}
        <Lamppost position={[-9, 0, -3.8]} />
        <Lamppost position={[11, 0, -3.8]} />
      </>
    )}
    {park && (
      <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
          <ringGeometry args={[6, 9, 48]} />
          <meshStandardMaterial map={concreteTex([6, 6], "#f6e7d0")} roughness={0.85} />
        </mesh>
        <Bench position={[-7.5, 0, -4]} rotation={[0, 0.5, 0]} />
        <Bench position={[7.5, 0, -4]} rotation={[0, -0.5, 0]} />
        {[[-14, -12, 1], [12, -14, 3], [-4, -20, 5], [22, -6, 6], [-22, -4, 8], [4, -26, 2]].map(([x, z, s], i) => (
          <Tree key={i} position={[x, 0, z]} seed={s} />
        ))}
        <HouseHD position={[-30, 0, -40]} wall="#ffc8dd" roof="#c9184a" garage={false} />
        <HouseHD position={[26, 0, -42]} wall="#bde0fe" roof="#3a5a9b" garage={false} />
      </>
    )}
    {/* stray balloons drifting high in the sky */}
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[-40 + i * 10 + hash(i) * 6, 22 + hash(i + 9) * 14, -40 - hash(i + 3) * 30]} scale={[1, 1.16, 1]}>
        <sphereGeometry args={[1.0, 16, 12]} />
        <meshStandardMaterial color={RAINBOW[i % RAINBOW.length]} roughness={0.3} emissive={RAINBOW[i % RAINBOW.length]} emissiveIntensity={0.25} />
      </mesh>
    ))}
    {children}
  </group>
);

const stripeTex = (a: string, b: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 16;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? a : b;
    g.fillRect(i * 32, 0, 32, 16);
  }
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = THREE.RepeatWrapping;
  return tx;
};

const Tent: React.FC<{ position: V3; a: string; b: string; s?: number }> = ({ position, a, b, s = 1 }) => {
  const tx = useMemo(() => stripeTex(a, b), [a, b]);
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3, 3, 4.4, 24, 1, true]} />
        <meshStandardMaterial map={tx} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 5.6, 0]} castShadow>
        <coneGeometry args={[3.4, 2.8, 24, 1, true]} />
        <meshStandardMaterial map={tx} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 7.3, 0]}>
        <coneGeometry args={[0.08, 1.2, 6]} />
        <meshStandardMaterial color="#d9c27a" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Big Ferris wheel; `lit` 0..1 turns on rainbow rim bulbs. */
export const FerrisWheel: React.FC<{ position: V3; t: number; lit?: number; R?: number }> = ({ position, t, lit = 0, R = 11 }) => {
  const rot = t * 0.08 * lit;
  const N = 12;
  return (
    <group position={position}>
      {/* A-frame legs */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * R * 0.32, R * 0.62, sz * 0.9]} rotation={[sz * 0.06, 0, sx * 0.42]} castShadow>
            <boxGeometry args={[0.35, R * 1.38, 0.35]} />
            <meshStandardMaterial color="#5c5a66" metalness={0.6} roughness={0.5} />
          </mesh>
        )),
      )}
      <group position={[0, R * 1.25, 0]} rotation={[0, 0, rot]}>
        {[-0.7, 0.7].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <torusGeometry args={[R, 0.14, 8, 72]} />
            <meshStandardMaterial color="#6a6878" metalness={0.6} roughness={0.45} />
          </mesh>
        ))}
        {Array.from({ length: N }).map((_, i) => {
          const a = (i / N) * Math.PI * 2;
          return (
            <group key={i}>
              <mesh rotation={[0, 0, a]} position={[Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, 0]}>
                <boxGeometry args={[R, 0.1, 0.1]} />
                <meshStandardMaterial color="#6a6878" metalness={0.6} roughness={0.45} />
              </mesh>
              {/* gondola (stays upright) */}
              <group position={[Math.cos(a) * R, Math.sin(a) * R, 0]} rotation={[0, 0, -rot]}>
                <mesh position={[0, -1.1, 0]} castShadow>
                  <cylinderGeometry args={[0.9, 0.7, 1.2, 12]} />
                  <meshStandardMaterial color={lit > 0.3 ? RAINBOW[i % RAINBOW.length] : "#3b3946"} roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.2, 0]}>
                  <coneGeometry args={[1.0, 0.6, 12]} />
                  <meshStandardMaterial color="#2c2a33" roughness={0.6} />
                </mesh>
              </group>
            </group>
          );
        })}
        {/* rim bulbs */}
        {Array.from({ length: 48 }).map((_, i) => {
          const a = (i / 48) * Math.PI * 2;
          const on = clamp01(lit * 1.6 - hash(i) * 0.6);
          const c = new THREE.Color(RAINBOW[i % RAINBOW.length]).multiplyScalar(0.15 + on * 2.6);
          return (
            <mesh key={i} position={[Math.cos(a) * R, Math.sin(a) * R, 0.85]}>
              <sphereGeometry args={[0.16, 8, 6]} />
              <meshBasicMaterial color={c} toneMapped={false} />
            </mesh>
          );
        })}
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 1.8, 16]} />
          <meshStandardMaterial color="#4a4856" metalness={0.7} roughness={0.4} />
        </mesh>
      </group>
      {lit > 0 && <pointLight position={[0, R * 1.25, 3]} intensity={60 * lit} distance={40} decay={1.6} color="#ffb3e6" />}
    </group>
  );
};

/** Abandoned fair at night: Ferris wheel, striped tents, dead string lights; `lit` brings it all back to life. */
export const NightFair: React.FC<{ children?: React.ReactNode; t: number; lit?: number }> = ({ children, t, lit = 0 }) => (
  <group>
    <Sky top="#070723" bottom={lit > 0.3 ? "#5a2f8a" : "#2a2350"} fog={[45, 170]} />
    <Reflections intensity={0.18} />
    <hemisphereLight args={["#6b6fd6", "#1a1426", 0.55 + lit * 0.3]} />
    <directionalLight position={[-20, 40, -50]} intensity={1.2} color="#b6c4ff" />
    <directionalLight position={[10, 14, 30]} intensity={0.45} color="#a99cff" />
    <NightStars />
    <MoonHD position={[-40, 46, -130]} radius={12} />
    <Plane size={[300, 300]} map={grassTex([40, 40])} color={lit > 0.3 ? "#6c8a6a" : "#3d4a56"} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -6]} receiveShadow>
      <planeGeometry args={[6, 60]} />
      <meshStandardMaterial map={concreteTex([2, 20], "#a49a8e")} roughness={0.9} />
    </mesh>
    <FerrisWheel position={[0, 0, -34]} t={t} lit={lit} />
    <Tent position={[-14, 0, -20]} a={lit > 0.3 ? "#ff4d6d" : "#5a3a48"} b="#f2ead8" />
    <Tent position={[15, 0, -24]} a={lit > 0.3 ? "#2ec4ff" : "#3a4a5a"} b="#f2ead8" s={1.2} />
    <Tent position={[-24, 0, -40]} a={lit > 0.3 ? "#ffd23f" : "#5a5238"} b="#f2ead8" s={1.3} />
    {/* string-light poles + bulbs along the path */}
    {[-1, 1].map((side) =>
      Array.from({ length: 6 }).map((_, i) => {
        const z = 4 - i * 6;
        return (
          <group key={`${side}${i}`}>
            <mesh position={[side * 4.2, 3.5, z]}>
              <cylinderGeometry args={[0.08, 0.1, 7, 6]} />
              <meshStandardMaterial color="#3a3640" roughness={0.6} />
            </mesh>
            {Array.from({ length: 6 }).map((__, j) => {
              const u = (j + 0.5) / 6;
              const on = clamp01(lit * 1.5 - hash(i * 7 + j + (side > 0 ? 40 : 0)) * 0.5);
              const c = new THREE.Color(RAINBOW[(i + j) % RAINBOW.length]).multiplyScalar(0.12 + on * 2.4);
              return (
                <mesh key={j} position={[side * 4.2, 6.8 - Math.sin(u * Math.PI) * 0.7, z - u * 6]}>
                  <sphereGeometry args={[0.11, 8, 6]} />
                  <meshBasicMaterial color={c} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        );
      }),
    )}
    {/* fireflies */}
    {Array.from({ length: 40 }).map((_, i) => (
      <mesh key={i} position={[(hash(i) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 0.8, 1 + hash(i + 2) * 6 + Math.sin(t * 1.1 + i) * 0.4, 6 - hash(i + 5) * 40]}>
        <sphereGeometry args={[0.05, 6, 4]} />
        <meshBasicMaterial color={new THREE.Color("#fff3a0").multiplyScalar(1.5 + Math.sin(t * 5 + i * 3) * 1.2)} toneMapped={false} />
      </mesh>
    ))}
    {children}
  </group>
);
