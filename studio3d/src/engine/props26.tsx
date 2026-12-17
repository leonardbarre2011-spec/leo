// Kit for "love umbrella", "tall as you feel" and "kindness lights":
//  - Umbrella (folds/opens, panelled canopy, rim drips, love glow) + where a hand holds it
//  - RainStreet: overcast candy street with a WET MIRROR road (real reflections), puddle ripples, rain
//  - GlowHouse: HouseHD whose windows/porch light up one by one (+ string lights)
//  - NightStreet: moonlit street for the glow houses; EarthNight: the planet from orbit with one blazing dot
import React, { useMemo } from "react";
import * as THREE from "three";
import { MeshReflectorMaterial, RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { Reflections, Sky } from "./Stage";
import { Practical, Sun } from "./Polish";
import { HouseHD, MoonHD, NightStars } from "./props3";
import { Lamppost } from "./props";
import { Cookie } from "./props6";
import { concreteTex, grassTex, makeTexture, rng } from "./textures";
import { clamp, ease } from "./anim";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
const glowC = (c: string, k = 1.8) => new THREE.Color(c).multiplyScalar(k);
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ================================ UMBRELLA ================================ */
const panelTex = (a: string, b: string) =>
  makeTexture(`umb-${a}-${b}`, 512, 64, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      const grd = g.createLinearGradient((i * w) / 8, 0, ((i + 1) * w) / 8, 0);
      const c = i % 2 ? b : a;
      grd.addColorStop(0, c);
      grd.addColorStop(0.5, new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.12).getStyle());
      grd.addColorStop(1, c);
      g.fillStyle = grd;
      g.fillRect((i * w) / 8, 0, w / 8 + 1, h);
    }
    // scalloped hem shading
    const hem = g.createLinearGradient(0, h * 0.8, 0, h);
    hem.addColorStop(0, "rgba(0,0,0,0)");
    hem.addColorStop(1, "rgba(0,0,0,0.25)");
    g.fillStyle = hem;
    g.fillRect(0, 0, w, h);
  });

/** Where the right hand is when holding an umbrella up with UMB_POSE (character at `pos`, facing `ry`). */
export const uHand = (pos: V3, ry: number, size: number): V3 => {
  const lx = -1.51 * size,
    ly = 4.83 * size,
    lz = 1.1 * size;
  const c = Math.cos(ry),
    s = Math.sin(ry);
  return [pos[0] + lx * c + lz * s, pos[1] + ly, pos[2] - lx * s + lz * c];
};
export const UMB_POSE = { rShoulder: [-2.35, 0, 0.12] as V3, neck: [-0.04, 0, 0] as V3 };

/** Umbrella; origin = the hand (handle). `open` 0 folded → 1 fully open. `glow` makes it shine (love). */
export const Umbrella: React.FC<G & { t: number; open?: number; color?: string; color2?: string; glow?: number; rain?: number; len?: number }> = ({
  t,
  open = 1,
  color = "#ff4d6d",
  color2,
  glow = 0,
  rain = 1,
  len = 1.6,
  ...g
}) => {
  const tex = useMemo(() => panelTex(color, color2 ?? new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.28).getStyle()), [color, color2]);
  const o = clamp(open);
  const R = 0.2 + o * 1.55;
  const H = 1.25 - o * 0.72;
  const top = len;
  return (
    <group {...g}>
      {/* J handle */}
      <mesh position={[0.14, -0.02, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.14, 0.05, 10, 20, Math.PI]} />
        <meshPhysicalMaterial color="#5a3420" roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.5, 12]} />
        <meshPhysicalMaterial color="#5a3420" roughness={0.35} clearcoat={0.8} />
      </mesh>
      {/* shaft */}
      <mesh position={[0, top / 2 + 0.25, 0]}>
        <cylinderGeometry args={[0.028, 0.028, top - 0.3, 8]} />
        <meshStandardMaterial color="#d9dde3" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* canopy (8 panels) */}
      <group position={[0, top + 0.1 - H, 0]}>
        <mesh position={[0, H / 2, 0]} castShadow>
          <coneGeometry args={[R, H, 8, 1, true]} />
          <meshPhysicalMaterial map={tex} side={THREE.DoubleSide} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} emissive={color} emissiveIntensity={glow * 0.9} emissiveMap={tex} />
        </mesh>
        {/* ribs + tips */}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          return (
            <mesh key={i} position={[Math.cos(a) * R, 0, Math.sin(a) * R]}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshStandardMaterial color="#e8e8e8" metalness={0.8} roughness={0.3} />
            </mesh>
          );
        })}
        {/* rim drips */}
        {rain > 0 &&
          o > 0.6 &&
          Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
            const ph = (t * 1.6 + hash(i) * 3) % 1;
            return (
              <mesh key={`d${i}`} position={[Math.cos(a) * R * 1.01, -ph * 2.2, Math.sin(a) * R * 1.01]} scale={[1, 1.6, 1]}>
                <sphereGeometry args={[0.035, 6, 5]} />
                <meshPhysicalMaterial color="#cfe6ff" transparent opacity={0.7 * (1 - ph)} roughness={0} transmission={0.5} />
              </mesh>
            );
          })}
      </group>
      {/* ferrule */}
      <mesh position={[0, top + 0.22, 0]}>
        <coneGeometry args={[0.04, 0.3, 8]} />
        <meshStandardMaterial color="#d9dde3" metalness={0.9} roughness={0.25} />
      </mesh>
      {glow > 0.02 && (
        <>
          <pointLight position={[0, top - 0.6, 0]} intensity={14 * glow} distance={7} color={color} decay={2} />
          <mesh position={[0, top - H / 2, 0]}>
            <sphereGeometry args={[R * 1.25, 20, 12]} />
            <meshBasicMaterial color={glowC(color, 1.2)} transparent opacity={0.1 * glow} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ================================ RAIN ================================ */
/** Rain streaks around `center` (instanced for density). */
export const Rain: React.FC<{ t: number; center?: V3; hw?: number; hd?: number; top?: number; n?: number; k?: number; color?: string }> = ({ t, center = [0, 0, 0], hw = 12, hd = 10, top = 16, n = 700, k = 1, color = "#c3d7ff" }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.12));
    for (let i = 0; i < n; i++) {
      const y = top - ((t * (18 + hash(i) * 8) + hash(i + 7) * top) % top);
      m.compose(new THREE.Vector3((hash(i + 3) - 0.5) * 2 * hw + y * 0.12, y, (hash(i + 5) - 0.5) * 2 * hd), q, new THREE.Vector3(1, 1, 1));
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  if (k <= 0) return null;
  return (
    <group position={center}>
      <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.02, 0.85, 0.02]} />
        <meshBasicMaterial color={color} transparent opacity={0.42 * k} depthWrite={false} />
      </instancedMesh>
    </group>
  );
};

/** Expanding ripple rings where drops hit the ground. */
export const Ripples: React.FC<{ t: number; center?: V3; hw?: number; hd?: number; n?: number; k?: number }> = ({ t, center = [0, 0, 0], hw = 8, hd = 6, n = 40, k = 1 }) => {
  if (k <= 0) return null;
  return (
    <group position={center}>
      {Array.from({ length: n }).map((_, i) => {
        const ph = (t * (1.3 + hash(i) * 0.6) + hash(i + 2)) % 1;
        const cyc = Math.floor(t * (1.3 + hash(i) * 0.6) + hash(i + 2));
        const x = (hash(i * 7 + cyc) - 0.5) * 2 * hw;
        const z = (hash(i * 13 + cyc + 1) - 0.5) * 2 * hd;
        return (
          <mesh key={i} position={[x, 0.07, z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.05 + ph * 0.45}>
            <ringGeometry args={[0.8, 1, 24]} />
            <meshBasicMaterial color="#dfeaff" transparent opacity={0.45 * (1 - ph) * k} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const PASTEL: [string, string, string][] = [
  ["#ffc8dd", "#c9184a", "#ff4d6d"],
  ["#bde0fe", "#3a5a9b", "#4361ee"],
  ["#fff3b0", "#e09f3e", "#9b2226"],
  ["#caffbf", "#2d6a4f", "#1d3557"],
  ["#e0c3fc", "#6a4c93", "#3a0ca3"],
  ["#ffd6a5", "#bc4749", "#2b9348"],
];

/** Rainy candy street at dusk with a wet, mirror-like road + sidewalk (real reflections).
 *  `rain` 0..1 (0 = after the rain, sunny), `sun` 0..1 golden sun breaking through. */
export const RainStreet: React.FC<{ children?: React.ReactNode; t: number; rain?: number; sun?: number; rc?: V3; reflect?: boolean }> = ({ children, t, rain = 1, sun = 0, rc = [0, 0, 0], reflect = true }) => {
  const wet = 0.35 + rain * 0.65;
  return (
    <group>
      <Sky top={sun > 0.5 ? "#6ec6ff" : "#4a5a7c"} bottom={sun > 0.5 ? "#ffe1c4" : "#a7b6cf"} fog={sun > 0.5 ? [50, 160] : [26, 110]} />
      <Reflections intensity={0.35} />
      <hemisphereLight args={[sun > 0.5 ? "#cfe6ff" : "#9fb3d6", "#4a4038", 0.55 + sun * 0.2]} />
      <Sun dir={[-0.5, 0.7, 0.6]} target={[0, 0, 0]} color={sun > 0.5 ? "#ffe2b0" : "#c4d2ee"} intensity={1.4 + sun * 3.4} size={26} dist={50} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial map={grassTex([50, 50])} color={sun > 0.5 ? "#b8f0a0" : "#7fa877"} />
      </mesh>
      {/* sidewalk + road: one big wet mirror */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4.5]} receiveShadow>
        <planeGeometry args={[200, 16]} />
        {reflect ? (
          <MeshReflectorMaterial
            resolution={512}
            mirror={0.55 * wet}
            mixBlur={0.8}
            mixStrength={1.6 * wet}
            blur={[200, 60]}
            color={sun > 0.5 ? "#d9cfc6" : "#5b6170"}
            roughness={0.35}
            metalness={0.25}
            depthScale={0}
          />
        ) : (
          <meshPhysicalMaterial color="#5b6170" roughness={0.2} clearcoat={1} />
        )}
      </mesh>
      {/* curb line + lane dashes on top of the mirror */}
      <mesh position={[0, 0.06, 3.5]}>
        <boxGeometry args={[200, 0.12, 0.35]} />
        <meshStandardMaterial map={concreteTex([40, 1], "#cfc8bd")} roughness={0.6} />
      </mesh>
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={i} position={[-46 + i * 4, 0.035, 8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.8, 0.18]} />
          <meshStandardMaterial color="#f2e8c9" roughness={0.4} />
        </mesh>
      ))}
      {PASTEL.map(([wall, roof, door], i) => (
        <HouseHD key={i} position={[-45 + i * 18, 0, -16]} wall={wall} roof={roof} door={door} garage={false} lit={sun < 0.5} />
      ))}
      {[-13, 13].map((x) => (
        <group key={x}>
          <Lamppost position={[x, 0, -3]} />
          {sun < 0.5 && <Practical position={[x + 1.2, 8.6, -3]} color="#ffd08a" intensity={30} distance={22} r={0.25} />}
        </group>
      ))}
      <Rain t={t} center={rc} k={rain} hw={14} hd={12} />
      <Ripples t={t} center={[rc[0], 0, 4]} hw={12} hd={5} n={60} k={rain} />
      {children}
    </group>
  );
};

/* ================================ GLOW HOUSE ================================ */
// HouseHD window spots (local, front face at z≈5): 4 windows + porch door
const WIN: V3[] = [
  [-4.5, 7.6, 5.24],
  [0, 7.6, 5.24],
  [4.5, 7.6, 5.24],
  [-4.5, 3.2, 5.24],
];
const BULBS = ["#ff4d6d", "#ffd23f", "#4cc9f0", "#06d6a0", "#ff9f1c", "#b15cff"];

/** A house whose windows light up individually. `lights` = 0..1 per window (4: top-left, top-mid, top-right, bottom-left) ; `porch` 0..1 ; `strings` 0..1 fairy lights. */
export const GlowHouse: React.FC<G & { lights?: number[]; porch?: number; strings?: number; t?: number; wall?: string; roof?: string; door?: string; warm?: string; lightsOn?: boolean }> = ({
  lights = [0, 0, 0, 0],
  porch = 0,
  strings = 0,
  t = 0,
  wall,
  roof,
  door,
  warm = "#ffc46b",
  lightsOn = true,
  ...g
}) => (
  <group {...g}>
    <HouseHD wall={wall} roof={roof} door={door} garage={false} lit={false} />
    {WIN.map((p, i) => {
      const k = clamp(lights[i] ?? 0);
      if (k <= 0.01) return null;
      return (
        <group key={i} position={p}>
          <mesh>
            <planeGeometry args={[2.2, 2.8]} />
            <meshBasicMaterial color={glowC(warm, 0.6 + k * 1.6)} transparent opacity={k} toneMapped={false} />
          </mesh>
          {/* window cross over the glow */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.1, 2.8, 0.04]} />
            <meshStandardMaterial color="#f7f7f2" />
          </mesh>
          <mesh position={[0, 0.2, 0.02]}>
            <boxGeometry args={[2.2, 0.1, 0.04]} />
            <meshStandardMaterial color="#f7f7f2" />
          </mesh>
          {lightsOn && <pointLight position={[0, -0.5, 1.6]} intensity={9 * k} distance={9} color={warm} decay={2} />}
        </group>
      );
    })}
    {porch > 0.01 && <Practical position={[0.8, 4.6, 7.0]} color={warm} intensity={22 * porch} distance={10} r={0.22} />}
    {strings > 0.01 &&
      Array.from({ length: 26 }).map((_, i) => {
        const x = -8.4 + (i / 25) * 16.8;
        const sag = Math.sin((i % 13) / 12 * Math.PI) * 0.35;
        const on = clamp((strings * 26 - i) / 2);
        const tw = 0.75 + 0.25 * Math.sin(t * 5 + i * 1.7);
        const c = BULBS[i % BULBS.length];
        return (
          <mesh key={`b${i}`} position={[x, 9.45 - sag, 5.95]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshBasicMaterial color={glowC(c, 0.4 + on * tw * 2.2)} toneMapped={false} />
          </mesh>
        );
      })}
    {strings > 0.3 && lightsOn && <pointLight position={[0, 8.5, 7.5]} intensity={18 * strings} distance={14} color="#ffb3d1" />}
  </group>
);

/** Moonlit residential street (houses supplied as children). `lamps` 0..1. */
export const NightStreet: React.FC<{ children?: React.ReactNode; lamps?: number; moonPos?: V3 }> = ({ children, lamps = 1, moonPos = [-30, 48, -130] }) => (
  <group>
    <Sky top="#070d26" bottom="#25346a" fog={[70, 230]} />
    <Reflections intensity={0.18} />
    <hemisphereLight args={["#6177c4", "#151526", 0.55]} />
    <directionalLight position={[-20, 40, -50]} intensity={1.1} color="#b9cbff" />
    <directionalLight position={[10, 14, 30]} intensity={0.35} color="#9fb4ff" />
    <NightStars />
    <MoonHD position={moonPos} radius={12} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial map={grassTex([50, 50])} color="#4b6a5a" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 9]} receiveShadow>
      <planeGeometry args={[200, 9]} />
      <MeshReflectorMaterial resolution={512} mirror={0.35} mixBlur={0.9} mixStrength={1.1} blur={[220, 70]} color="#3d4252" roughness={0.45} metalness={0.2} depthScale={0} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 3.4]} receiveShadow>
      <planeGeometry args={[200, 3]} />
      <meshStandardMaterial map={concreteTex([40, 1], "#8d8a92")} roughness={0.85} />
    </mesh>
    {[-22, 0, 22].map((x) => (
      <group key={x}>
        <Lamppost position={[x - 11, 0, 4.6]} />
        {lamps > 0 && <Practical position={[x - 9.8, 8.6, 4.6]} color="#ffcf8a" intensity={22 * lamps} distance={18} r={0.25} />}
      </group>
    ))}
    {children}
  </group>
);

/** Plate of cookies on a porch step. */
export const CookiePlate: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.75, 0.6, 0.08, 32]} />
      <meshPhysicalMaterial color="#ffffff" roughness={0.2} clearcoat={1} />
    </mesh>
    {[
      [0, 0.12, 0, 0],
      [0.32, 0.12, 0.18, 0.4],
      [-0.3, 0.12, 0.2, 1.1],
      [0.05, 0.12, -0.32, 2],
      [0.02, 0.24, 0.05, 0.7],
    ].map(([x, y, z, r], i) => (
      <Cookie key={i} position={[x, y, z]} rotation={[0, r, 0]} r={0.28} />
    ))}
  </group>
);

/* ================================ EARTH AT NIGHT ================================ */
const nightEarthTex = () =>
  makeTexture("earth-night", 1024, 512, (g, w, h) => {
    g.fillStyle = "#06122b";
    g.fillRect(0, 0, w, h);
    const r = rng(7);
    // continents (soft blobs)
    for (let i = 0; i < 26; i++) {
      const x = r() * w,
        y = h * 0.2 + r() * h * 0.6,
        rad = 30 + r() * 90;
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, "#2c4a5c");
      grd.addColorStop(1, "rgba(44,74,92,0)");
      g.fillStyle = grd;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // city lights speckles
    for (let i = 0; i < 5200; i++) {
      const x = r() * w,
        y = h * 0.22 + r() * h * 0.56;
      g.fillStyle = `rgba(255,${190 + r() * 50},${110 + r() * 60},${0.35 + r() * 0.6})`;
      g.fillRect(x, y, 1.5 + r() * 2.5, 1.5 + r() * 2.5);
    }
  });

/** The planet at night from orbit, with one super-bright light at the front (our house). */
export const EarthNight: React.FC<G & { t: number; radius?: number; beacon?: number; color?: string }> = ({ t, radius = 20, beacon = 1, color = "#ffd27a", ...g }) => {
  const tex = useMemo(() => nightEarthTex(), []);
  return (
    <group {...g}>
      <mesh rotation={[0.25, t * 0.03, 0]}>
        <sphereGeometry args={[radius, 64, 48]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={1.6} roughness={0.8} color="#3a5a9a" />
      </mesh>
      {/* atmosphere rim */}
      <mesh scale={1.04}>
        <sphereGeometry args={[radius, 48, 32]} />
        <meshBasicMaterial color="#4f8cff" transparent opacity={0.35} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* the beacon */}
      <group position={[0, radius * 0.38, radius * 0.93]}>
        <mesh>
          <sphereGeometry args={[0.35 + beacon * 0.25, 16, 12]} />
          <meshBasicMaterial color={glowC(color, 3)} toneMapped={false} />
        </mesh>
        {[1.6, 3.2, 5.5].map((s, i) => (
          <mesh key={i} scale={s * beacon * (1 + 0.08 * Math.sin(t * 6 + i))}>
            <sphereGeometry args={[0.5, 16, 12]} />
            <meshBasicMaterial color={glowC(color, 1.4)} transparent opacity={0.22 / (i + 1)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        ))}
        {/* cross flare */}
        {[0, Math.PI / 2].map((r, i) => (
          <mesh key={`f${i}`} rotation={[0, 0, r + 0.3]}>
            <planeGeometry args={[9 * beacon, 0.12]} />
            <meshBasicMaterial color={glowC(color, 2)} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Little sparkle pops (when a window lights / an umbrella clicks open). */
export const Pops: React.FC<{ t: number; at: V3; color?: string; n?: number; r?: number }> = ({ t, at, color = "#ffe08a", n = 14, r = 1.6 }) => {
  if (t < 0 || t > 1.2) return null;
  const k = ease.out(clamp(t / 1.2));
  return (
    <group position={at}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const e = hash(i) * 0.8 - 0.4;
        return (
          <mesh key={i} position={[Math.cos(a) * r * k, Math.sin(e) * r * k + k * 0.4, Math.sin(a) * r * k * 0.6]} scale={(1 - k) * 0.12 + 0.02}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={glowC(color, 2.5)} toneMapped={false} transparent opacity={1 - k} />
          </mesh>
        );
      })}
    </group>
  );
};

export { RoundedBox };
