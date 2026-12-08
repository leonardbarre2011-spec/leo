// Props for "My son grows a foot every time he lies": cookie jar, cookies, toothbrush,
// news microphone + TV camera, flying debris, cloud layer, growth ring fx.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { clamp } from "./anim";
import { makeTexture, rng } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode }> = ({ size, r, children, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow receiveShadow {...g}>
    {children}
  </RoundedBox>
);
const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;

/* ------------------------------ cookies ------------------------------ */

const cookieTex = () =>
  makeTexture("cookie-small", 256, 256, (ctx, w, h) => {
    const r = rng(12);
    const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, "#e2a45c");
    g.addColorStop(0.8, "#c98238");
    g.addColorStop(1, "#9b5a22");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(${120 + r() * 60},${70 + r() * 30},20,${0.15 + r() * 0.2})`;
      ctx.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
    }
    for (let i = 0; i < 11; i++) {
      ctx.fillStyle = "#3b2010";
      ctx.beginPath();
      ctx.ellipse(30 + r() * (w - 60), 30 + r() * (h - 60), 9 + r() * 8, 7 + r() * 6, r() * 3, 0, 6.28);
      ctx.fill();
    }
  });

export const Cookie: React.FC<G & { r?: number }> = ({ r = 0.32, ...g }) => (
  <group {...g}>
    <mesh castShadow scale={[1, 0.28, 1]}>
      <sphereGeometry args={[r, 22, 12]} />
      <meshStandardMaterial map={cookieTex()} roughness={0.85} />
    </mesh>
  </group>
);

/** Glass cookie jar with a red lid. `count` cookies inside (0 = empty, crumbs only). */
export const CookieJar: React.FC<G & { count?: number; lid?: number }> = ({ count = 9, lid = 0, ...g }) => {
  const spots = useMemo(() => {
    const r = rng(8);
    return Array.from({ length: 12 }, (_, i) => ({ p: [(r() - 0.5) * 0.9, 0.25 + i * 0.12, (r() - 0.5) * 0.9] as V3, rot: [r() * 0.8 - 0.4, r() * 6, r() * 0.8 - 0.4] as V3 }));
  }, []);
  return (
    <group {...g}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.8, 1.9, 32, 1, true]} />
        <meshPhysicalMaterial color="#e8f6ff" roughness={0.05} transmission={0.85} thickness={0.2} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.06, 32]} />
        {std("#dbeaf2", 0.1)}
      </mesh>
      {spots.slice(0, count).map((s, i) => (
        <Cookie key={i} position={s.p} rotation={s.rot} r={0.34} />
      ))}
      {count === 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.sin(i * 2.1) * 0.4, 0.1, Math.cos(i * 1.7) * 0.4]}>
            <boxGeometry args={[0.08, 0.05, 0.07]} />
            {std("#a66a2c", 0.9)}
          </mesh>
        ))}
      <group position={[0, 1.95 + lid * 0.8, lid * 0.6]} rotation={[lid * 0.9, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.22, 32]} />
          {std("#d62828", 0.35)}
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <sphereGeometry args={[0.2, 16, 12]} />
          {std("#d62828", 0.35)}
        </mesh>
      </group>
    </group>
  );
};

/** Toothbrush, ~1.3 long along +y, bristles facing +z at the top. */
export const Toothbrush: React.FC<G & { color?: string; paste?: boolean }> = ({ color = "#3a86ff", paste = false, ...g }) => (
  <group {...g}>
    <RB size={[0.14, 1.1, 0.1]} r={0.05} position={[0, 0.55, 0]}>
      {std(color, 0.3)}
    </RB>
    <RB size={[0.16, 0.3, 0.12]} r={0.05} position={[0, 1.18, 0]}>
      {std(color, 0.3)}
    </RB>
    {Array.from({ length: 10 }, (_, i) => (
      <mesh key={i} position={[((i % 2) - 0.5) * 0.06, 1.07 + Math.floor(i / 2) * 0.05, 0.12]}>
        <boxGeometry args={[0.05, 0.04, 0.14]} />
        {std(i % 4 < 2 ? "#ffffff" : "#8ecae6", 0.7)}
      </mesh>
    ))}
    {paste && (
      <mesh position={[0, 1.18, 0.22]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.05, 0.18, 4, 8]} />
        {std("#f1faff", 0.4)}
      </mesh>
    )}
  </group>
);

/* ------------------------------ news crew ------------------------------ */

const micTex = () =>
  makeTexture("mic-flag", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#d62828";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 110px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("5", w / 2, 120);
    ctx.font = "bold 56px sans-serif";
    ctx.fillText("NEWS", w / 2, 200);
  });

/** Handheld reporter mic with a branded cube flag; grip along -y, head at +y. */
export const Microphone: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.07, 0.09, 0.9, 14]} />
      {std("#1b1b1b", 0.4, 0.3)}
    </mesh>
    <mesh position={[0, 0.25, 0]}>
      <boxGeometry args={[0.32, 0.26, 0.32]} />
      <meshStandardMaterial map={micTex()} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.58, 0]}>
      <sphereGeometry args={[0.17, 16, 12]} />
      {std("#5c5f66", 0.6, 0.6)}
    </mesh>
  </group>
);

/** Shoulder TV camera; lens along +z. */
export const NewsCamera: React.FC<G & { rec?: boolean }> = ({ rec = true, ...g }) => (
  <group {...g}>
    <RB size={[0.7, 0.8, 1.7]} r={0.08}>
      {std("#2b2d31", 0.45, 0.3)}
    </RB>
    <mesh position={[0, 0.05, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.28, 0.24, 0.6, 24]} />
      {std("#111111", 0.3, 0.5)}
    </mesh>
    <mesh position={[0, 0.05, 1.36]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.2, 0.2, 0.03, 24]} />
      <meshPhysicalMaterial color="#26355a" roughness={0.02} metalness={0.5} clearcoat={1} />
    </mesh>
    <RB size={[0.22, 0.3, 0.9]} r={0.06} position={[0, 0.58, 0.1]}>
      {std("#3a3d42", 0.5)}
    </RB>
    <RB size={[0.5, 0.35, 0.06]} r={0.03} position={[-0.42, 0.2, 0.5]} rotation={[0, -0.5, 0]}>
      {std("#151515", 0.3)}
    </RB>
    <mesh position={[0.36, 0.3, 0.7]}>
      <sphereGeometry args={[0.05, 10, 8]} />
      <meshStandardMaterial color="#ff2020" emissive="#ff2020" emissiveIntensity={rec ? 3 : 0} />
    </mesh>
    <mesh position={[0, 0.42, -0.6]}>
      <boxGeometry args={[0.5, 0.2, 0.4]} />
      {std("#e0b100", 0.5)}
    </mesh>
  </group>
);

/* ------------------------------ fx ------------------------------ */

/** Chunks (plaster / roof tiles / bricks) blasting outward + falling. t = seconds since impact. */
export const Debris: React.FC<{ t: number; position?: V3; count?: number; colors?: string[]; spread?: number; up?: number; size?: number; seed?: number }> = ({
  t,
  position = [0, 0, 0],
  count = 36,
  colors = ["#f5f2ec", "#d9d2c4", "#b7ab98"],
  spread = 6,
  up = 9,
  size = 0.5,
  seed = 3,
}) => {
  const ps = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => ({ a: r() * 6.28, v: 0.4 + r(), u: 0.5 + r(), s: 0.4 + r() * 0.9, rx: r() * 8, c: Math.floor(r() * 3) }));
  }, [count, seed]);
  if (t < 0 || t > 3) return null;
  return (
    <group position={position}>
      {ps.map((p, i) => {
        const x = Math.cos(p.a) * p.v * spread * t;
        const z = Math.sin(p.a) * p.v * spread * t;
        const y = p.u * up * t - 9.8 * 0.8 * t * t;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[p.rx * t, p.rx * t * 0.7, 0]} scale={size * p.s} castShadow>
            <boxGeometry args={[1, 0.5, 0.8]} />
            {std(colors[p.c % colors.length], 0.85)}
          </mesh>
        );
      })}
    </group>
  );
};

const cloudTex = () =>
  makeTexture("cloud-puff", 256, 256, (ctx, w, h) => {
    const r = rng(31);
    for (let i = 0; i < 14; i++) {
      const x = w * (0.2 + r() * 0.6);
      const y = h * (0.35 + r() * 0.3);
      const rad = w * (0.12 + r() * 0.16);
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.6, "rgba(245,248,255,0.6)");
      g.addColorStop(1, "rgba(235,242,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  });

const seaTex = () =>
  makeTexture(
    "cloud-sea",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#f4f8ff";
      ctx.fillRect(0, 0, w, h);
      const r = rng(41);
      for (let i = 0; i < 260; i++) {
        const x = r() * w,
          y = r() * h,
          rad = 18 + r() * 50;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        const c = r() > 0.5 ? "255,255,255" : "214,226,244";
        g.addColorStop(0, `rgba(${c},0.8)`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    },
    { repeat: [8, 8] },
  );

/** A sea of soft billboard clouds at height y, spanning `area` (x,z). */
export const CloudLayer: React.FC<{ y?: number; area?: [number, number]; count?: number; seed?: number; t?: number; center?: V3; size?: number; opacity?: number; sea?: boolean }> = ({
  y = 120,
  area = [600, 600],
  count = 90,
  seed = 5,
  t = 0,
  center = [0, 0, 0],
  size = 60,
  opacity = 1,
  sea = false,
}) => {
  const cs = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => ({ x: (r() - 0.5) * area[0], z: (r() - 0.5) * area[1], dy: (r() - 0.5) * size * 0.25, s: size * (0.6 + r() * 0.8) }));
  }, [count, seed, area, size]);
  const map = cloudTex();
  return (
    <group position={[center[0], y, center[2]]}>
      {sea && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -size * 0.12, 0]}>
          <planeGeometry args={[area[0] * 3, area[1] * 3]} />
          <meshBasicMaterial map={seaTex()} color="#ffffff" fog={false} />
        </mesh>
      )}
      {cs.map((c, i) => (
        <sprite key={i} position={[c.x + t * 2, c.dy, c.z]} scale={[c.s, c.s * 0.6, 1]}>
          <spriteMaterial map={map} transparent opacity={opacity} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

/** Expanding ground ring + vertical streaks: "he just grew" pulse. t = seconds since growth. */
export const GrowPulse: React.FC<{ t: number; position?: V3; size?: number; color?: string }> = ({ t, position = [0, 0, 0], size = 1, color = "#c77dff" }) => {
  if (t < 0 || t > 0.8) return null;
  const k = clamp(t / 0.8);
  return (
    <group position={position} scale={size}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1 + k * 4, 1.3 + k * 4.4, 48]} />
        <meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.8} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * 6.28;
        return (
          <mesh key={i} position={[Math.cos(a) * (1.6 + k), 1 + k * 5, Math.sin(a) * (1.6 + k)]}>
            <boxGeometry args={[0.06, 2.4, 0.06]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={(1 - k) * 0.9} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
