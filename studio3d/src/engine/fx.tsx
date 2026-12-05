// Visual effects, all driven by time (seconds since the effect started).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import type { V3 } from "./Character";
import { clamp, ease } from "./anim";
import { rng } from "./textures";

/** Fireball + debris + smoke. `t` = seconds since detonation (negative = nothing). */
export const Explosion: React.FC<{ t: number; position?: V3; size?: number; seed?: number }> = ({ t, position = [0, 0, 0], size = 1, seed = 1 }) => {
  const parts = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 46 }).map(() => {
      const th = r() * Math.PI * 2;
      const up = 0.2 + r() * 0.9;
      const sp = 6 + r() * 10;
      return {
        dir: [Math.cos(th) * (1 - up * 0.5), up, Math.sin(th) * (1 - up * 0.5)] as V3,
        sp,
        s: 0.15 + r() * 0.35,
        c: r() > 0.5 ? "#ffb21e" : r() > 0.5 ? "#ff5a1f" : "#5a5550",
        rot: r() * 10,
      };
    });
  }, [seed]);
  if (t < 0 || t > 2.2) return null;
  const fb = ease.out(clamp(t / 0.35));
  const fade = 1 - clamp((t - 0.25) / 0.9);
  return (
    <group position={position} scale={size}>
      <pointLight color="#ffae42" intensity={60 * fade} distance={30} decay={1.5} position={[0, 2, 0]} />
      <mesh position={[0, 1.5, 0]} scale={0.4 + fb * 2.4}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial color="#ffd36a" transparent opacity={0.9 * fade} />
      </mesh>
      <mesh position={[0, 1.5, 0]} scale={0.5 + fb * 3.0}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial color="#ff6a1f" transparent opacity={0.55 * fade} />
      </mesh>
      {/* smoke */}
      {[0, 1, 2, 3, 4].map((i) => {
        const st = clamp((t - 0.15) / 2);
        return (
          <mesh key={i} position={[Math.cos(i * 1.3) * 1.6, 2 + st * 6 + i * 0.4, Math.sin(i * 1.3) * 1.6]} scale={1.2 + st * 3}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#6a6560" transparent opacity={0.55 * (1 - st)} roughness={1} flatShading />
          </mesh>
        );
      })}
      {parts.map((p, i) => {
        const x = p.dir[0] * p.sp * t;
        const y = p.dir[1] * p.sp * t - 9.8 * t * t + 1;
        const z = p.dir[2] * p.sp * t;
        return (
          <mesh key={i} position={[x, Math.max(0.1, y), z]} rotation={[p.rot * t, p.rot * t * 0.7, 0]} scale={p.s * (1 - clamp(t / 2.2))}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={p.c} emissive={p.c === "#5a5550" ? "#000" : p.c} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Small spark/star burst for impacts (e.g. CLANK). */
export const Sparks: React.FC<{ t: number; position?: V3; color?: string; count?: number }> = ({ t, position = [0, 0, 0], color = "#fff27a", count = 14 }) => {
  if (t < 0 || t > 0.6) return null;
  const k = ease.out(clamp(t / 0.6));
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const d = 0.3 + k * 1.8;
        return (
          <mesh key={i} position={[Math.cos(a) * d, Math.sin(a) * d, 0.2]} rotation={[0, 0, a]} scale={[0.5 * (1 - k) + 0.05, 0.08, 0.08]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Little "magnetic field" arcs around the magnet kid */
export const MagnetWaves: React.FC<{ t: number; position?: V3; strength?: number }> = ({ t, position = [0, 0, 0], strength = 1 }) => {
  if (strength <= 0) return null;
  return (
    <group position={position}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 1.4 + i / 3) % 1;
        return (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} scale={1 + ph * 3}>
            <torusGeometry args={[1, 0.03, 6, 48]} />
            <meshBasicMaterial color="#7fd4ff" transparent opacity={(1 - ph) * 0.7 * strength} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------- 2D overlays (HTML, on top of the 3D canvas) ---------- */

export const Flash: React.FC<{ t: number; color?: string; dur?: number }> = ({ t, color = "#fff", dur = 0.25 }) => {
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{ backgroundColor: color, opacity: 1 - t / dur, pointerEvents: "none" }} />;
};

/** Anime-style speed lines converging to the centre */
export const SpeedLines: React.FC<{ opacity: number; seed?: number; frame: number }> = ({ opacity, seed = 3, frame }) => {
  if (opacity <= 0) return null;
  const r = rng(seed + (frame % 4));
  const lines = Array.from({ length: 70 }).map(() => {
    const a = r() * Math.PI * 2;
    const w = 0.004 + r() * 0.012;
    const inner = 0.32 + r() * 0.15;
    return { a, w, inner };
  });
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <svg viewBox="-1 -1 2 2" preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
        {lines.map((l, i) => {
          const x1 = Math.cos(l.a) * l.inner;
          const y1 = Math.sin(l.a) * l.inner;
          const x2 = Math.cos(l.a - l.w) * 1.6;
          const y2 = Math.sin(l.a - l.w) * 1.6;
          const x3 = Math.cos(l.a + l.w) * 1.6;
          const y3 = Math.sin(l.a + l.w) * 1.6;
          return <polygon key={i} points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`} fill="white" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Vignette for a cinematic look */
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)", pointerEvents: "none" }} />
);
