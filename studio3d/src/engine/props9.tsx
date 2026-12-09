// Props for "Every time my son hiccups… gravity turns off": floating cereal + milk blobs, toast,
// pancakes, coffee mug, soda can (with fizz), bed straps, hiccup shockwave ring, zero-g drift helper.
import React from "react";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { makeTexture, rng } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode }> = ({ size, r, children, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow receiveShadow {...g}>
    {children}
  </RoundedBox>
);
const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;

/** zero-g drift: offset + slow tumble for anything floating. k = 0 (on the ground) … 1 (fully floating) */
export const drift = (t: number, seed: number, k: number, amp = 0.35): { p: V3; r: V3 } => {
  const s = seed * 1.913;
  return {
    p: [Math.sin(t * 0.9 + s) * amp * k, (Math.sin(t * 1.3 + s * 2.1) * amp + amp) * k, Math.cos(t * 0.7 + s * 1.3) * amp * k],
    r: [Math.sin(t * 0.6 + s) * 0.5 * k, t * 0.4 * k * Math.sign(Math.sin(s) || 1), Math.cos(t * 0.5 + s) * 0.4 * k],
  };
};

const LOOP_COLS = ["#e63946", "#ffbe0b", "#7cb518", "#3a86ff", "#ff7f11", "#c77dff"];

/** A cloud of cereal loops and wobbling milk blobs floating in a box `area` around `position`. */
export const CerealCloud: React.FC<{ t: number; position?: V3; area?: V3; count?: number; blobs?: number; k?: number; seed?: number }> = ({ t, position = [0, 0, 0], area = [4, 3, 3], count = 60, blobs = 7, k = 1, seed = 1 }) => {
  const r = rng(seed);
  const loops = Array.from({ length: count }, () => ({ p: [(r() - 0.5) * area[0], r() * area[1], (r() - 0.5) * area[2]] as V3, c: LOOP_COLS[Math.floor(r() * LOOP_COLS.length)], s: r() * 6, sz: 0.85 + r() * 0.4 }));
  const bl = Array.from({ length: blobs }, () => ({ p: [(r() - 0.5) * area[0], r() * area[1], (r() - 0.5) * area[2]] as V3, s: r() * 6, sz: 0.12 + r() * 0.22 }));
  return (
    <group position={position}>
      {loops.map((l, i) => {
        const d = drift(t, l.s + i, k, 0.25);
        return (
          <mesh key={i} position={[l.p[0] + d.p[0], l.p[1] * k + d.p[1], l.p[2] + d.p[2]]} rotation={[d.r[0] + l.s, d.r[1] * 4, d.r[2]]} scale={l.sz} castShadow>
            <torusGeometry args={[0.09, 0.045, 8, 14]} />
            {std(l.c, 0.75)}
          </mesh>
        );
      })}
      {bl.map((b, i) => {
        const w = Math.sin(t * 5 + b.s) * 0.15;
        const d = drift(t, b.s + 40 + i, k, 0.3);
        return (
          <mesh key={`b${i}`} position={[b.p[0] + d.p[0], b.p[1] * k + d.p[1], b.p[2] + d.p[2]]} scale={[b.sz * (1 + w), b.sz * (1 - w), b.sz * (1 + w * 0.5)]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshPhysicalMaterial color="#fbfbf6" roughness={0.12} clearcoat={1} transmission={0.05} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Cereal bowl (can be empty) */
export const CerealBowl: React.FC<G & { full?: boolean }> = ({ full = true, ...g }) => (
  <group {...g}>
    <mesh castShadow scale={[1, 0.55, 1]}>
      <sphereGeometry args={[0.55, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshPhysicalMaterial color="#3a86ff" roughness={0.25} clearcoat={0.8} side={2} />
    </mesh>
    {full && (
      <>
        <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.5, 24]} />
          {std("#fbfbf6", 0.2)}
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.3 * ((i % 3) / 3 + 0.4), -0.02, Math.sin(i * 2.4) * 0.3 * ((i % 3) / 3 + 0.4)]} rotation={[-Math.PI / 2 + i, 0, 0]}>
            <torusGeometry args={[0.07, 0.035, 6, 12]} />
            {std(LOOP_COLS[i % LOOP_COLS.length], 0.75)}
          </mesh>
        ))}
      </>
    )}
  </group>
);

const toastTex = () =>
  makeTexture("toast-face", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#c8874a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f3d9a4";
    ctx.beginPath();
    ctx.roundRect(10, 12, w - 20, h - 22, 18);
    ctx.fill();
    const r = rng(9);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = `rgba(160,100,40,${0.15 + r() * 0.25})`;
      ctx.fillRect(14 + r() * (w - 28), 16 + r() * (h - 30), 2, 2);
    }
    // butter
    ctx.fillStyle = "#ffe066";
    ctx.fillRect(w * 0.38, h * 0.38, w * 0.24, h * 0.18);
  });

export const Toast: React.FC<G> = (g) => (
  <group {...g}>
    <RB size={[0.62, 0.62, 0.1]} r={0.04}>
      {std("#b97a3e", 0.8)}
    </RB>
    <mesh position={[0, 0, 0.052]}>
      <planeGeometry args={[0.6, 0.6]} />
      <meshStandardMaterial map={toastTex()} roughness={0.8} />
    </mesh>
  </group>
);

export const Pancakes: React.FC<G & { n?: number }> = ({ n = 4, ...g }) => (
  <group {...g}>
    {Array.from({ length: n }).map((_, i) => (
      <mesh key={i} position={[Math.sin(i) * 0.03, i * 0.13, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.5, 0.12, 28]} />
        {std(i % 2 ? "#d79a52" : "#e0a861", 0.6)}
      </mesh>
    ))}
    <mesh position={[0, n * 0.13 - 0.02, 0]} scale={[1, 0.25, 1]}>
      <sphereGeometry args={[0.38, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshPhysicalMaterial color="#9a4f12" roughness={0.1} clearcoat={1} transparent opacity={0.85} />
    </mesh>
    <RB size={[0.2, 0.1, 0.2]} position={[0, n * 0.13 + 0.08, 0]} r={0.03}>
      {std("#ffe680", 0.4)}
    </RB>
  </group>
);

export const Mug: React.FC<G & { color?: string; coffee?: boolean }> = ({ color = "#e76f51", coffee = true, ...g }) => (
  <group {...g}>
    <mesh castShadow position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.24, 0.22, 0.5, 22, 1, true]} />
      <meshStandardMaterial color={color} roughness={0.35} side={2} />
    </mesh>
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.22, 22]} />
      {std(color, 0.35)}
    </mesh>
    {coffee && (
      <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.225, 22]} />
        {std("#3b2414", 0.15)}
      </mesh>
    )}
    <mesh position={[0.26, 0.26, 0]}>
      <torusGeometry args={[0.12, 0.035, 8, 16, Math.PI * 1.2]} />
      {std(color, 0.35)}
    </mesh>
  </group>
);

/** floating coffee "blob" */
export const CoffeeBlob: React.FC<G & { t?: number }> = ({ t = 0, ...g }) => {
  const w = Math.sin(t * 4) * 0.18;
  return (
    <mesh {...g} scale={[0.3 * (1 + w), 0.26 * (1 - w), 0.3]}>
      <sphereGeometry args={[1, 18, 14]} />
      <meshPhysicalMaterial color="#4a2c17" roughness={0.1} clearcoat={1} />
    </mesh>
  );
};

const sodaTex = () =>
  makeTexture("soda-label", 256, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#d90429");
    g.addColorStop(1, "#8d0801");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.font = "bold italic 54px Arial";
    ctx.textAlign = "center";
    ctx.fillText("FIZZ", w / 2, h * 0.58);
    ctx.font = "bold 18px Arial";
    ctx.fillText("EXTRA BUBBLES", w / 2, h * 0.84);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.16);
    ctx.bezierCurveTo(w * 0.3, h * 0.05, w * 0.6, h * 0.28, w, h * 0.12);
    ctx.stroke();
  });

/** Soda can, `fizz` 0..1 spawns rising bubbles above the opening. */
export const SodaCan: React.FC<G & { t?: number; fizz?: number }> = ({ t = 0, fizz = 0, ...g }) => (
  <group {...g}>
    <mesh castShadow position={[0, 0.42, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.76, 26]} />
      <meshStandardMaterial map={sodaTex()} roughness={0.25} metalness={0.55} />
    </mesh>
    {[0.03, 0.81].map((y, i) => (
      <mesh key={i} position={[0, y, 0]}>
        <cylinderGeometry args={[i ? 0.17 : 0.19, i ? 0.22 : 0.17, 0.06, 26]} />
        {std("#cfd4da", 0.25, 1)}
      </mesh>
    ))}
    <mesh position={[0.05, 0.845, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.05, 12]} />
      {std("#111", 0.5)}
    </mesh>
    {fizz > 0 &&
      Array.from({ length: 14 }).map((_, i) => {
        const ph = (t * 1.4 + i / 14) % 1;
        return (
          <mesh key={i} position={[0.05 + Math.sin(i * 3.1 + t * 6) * 0.12 * ph, 0.9 + ph * 1.2 * fizz, 0.04 + Math.cos(i * 2.3) * 0.1 * ph]} scale={0.04 + 0.03 * (i % 3)}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshPhysicalMaterial color="#ffd6d6" roughness={0.05} transparent opacity={0.7 * (1 - ph)} />
          </mesh>
        );
      })}
  </group>
);

/** Ratchet strap across a bed (length along x) with a buckle. */
export const Strap: React.FC<G & { length?: number; color?: string }> = ({ length = 4.8, color = "#ff9f1c", ...g }) => (
  <group {...g}>
    <mesh>
      <boxGeometry args={[length, 0.06, 0.42]} />
      {std(color, 0.7)}
    </mesh>
    <RB size={[0.5, 0.16, 0.55]} position={[length * 0.22, 0.06, 0]} r={0.04}>
      {std("#9aa3ab", 0.25, 1)}
    </RB>
  </group>
);

/** Expanding shockwave ring for a hiccup. */
export const HicRing: React.FC<{ t: number; position?: V3; size?: number; color?: string }> = ({ t, position = [0, 0, 0], size = 1, color = "#9be7ff" }) => {
  if (t < 0 || t > 0.7) return null;
  const k = t / 0.7;
  return (
    <group position={position}>
      {[0, 0.12].map((dl, i) => {
        const kk = Math.max(0, Math.min(1, (t - dl) / 0.6));
        if (kk <= 0) return null;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} scale={(0.4 + kk * 6) * size}>
            <torusGeometry args={[1, 0.05 / (0.4 + kk * 2), 8, 48]} />
            <meshBasicMaterial color={color} transparent opacity={(1 - kk) * 0.85} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh scale={(0.3 + k * 2.2) * size}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.25} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};
