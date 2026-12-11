// "Lies cost years" props: a teacher laptop that can shatter, a plate of burnt dinner, an old man's
// cane, and a rising golden "years returned" aura.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl } from "./props";
import { makeTexture } from "./textures";

import type { V3 } from "./Character";
type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const screenTex = (crack: boolean) =>
  makeTexture(crack ? "laptop-crack" : "laptop-ok", 512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#2f6bff");
    g.addColorStop(1, "#7a3cff");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 4; i++) ctx.fillRect(40, 50 + i * 60, 60, 40);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(0, h - 26, w, 26);
    if (!crack) return;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 3;
    const cx = w * 0.46;
    const cy = h * 0.42;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      let x = cx;
      let y = cy;
      for (let s = 0; s < 4; s++) {
        x += Math.cos(a + (s % 2 ? 0.25 : -0.2)) * (40 + s * 25);
        y += Math.sin(a + (s % 2 ? 0.25 : -0.2)) * (40 + s * 25);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let r = 20; r < 90; r += 30) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // dead-pixel colour bars
    ["#ff2bd6", "#2bffea", "#ffe62b"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(w * (0.7 + i * 0.05), 0, 8, h);
    });
  });

/** laptop on a desk: hinge at origin, screen tilts open. crack: shattered screen + bent lid */
export const Laptop: React.FC<G & { crack?: boolean; open?: number }> = ({ crack = false, open = 1, ...g }) => {
  const tex = useMemo(() => screenTex(crack), [crack]);
  const lid = -0.25 - open * 1.1 + (crack ? 0.35 : 0);
  return (
    <group {...g}>
      <Box size={[1.6, 0.07, 1.1]} color="#c9ccd1" metal={0.8} rough={0.3} position={[0, 0.035, 0.55]} />
      <Box size={[1.4, 0.01, 0.5]} color="#26282c" position={[0, 0.075, 0.42]} />
      <Box size={[0.5, 0.01, 0.28]} color="#9da1a8" position={[0, 0.075, 0.88]} />
      <group rotation={[lid, crack ? 0.12 : 0, crack ? 0.08 : 0]}>
        <Box size={[1.6, 1.05, 0.05]} color="#c9ccd1" metal={0.8} rough={0.3} position={[0, 0.52, -0.03]} />
        <mesh position={[0, 0.54, 0.0]}>
          <planeGeometry args={[1.46, 0.9]} />
          <meshBasicMaterial map={tex} toneMapped={false} color={crack ? "#777" : "#fff"} />
        </mesh>
      </group>
      {!crack && <pointLight position={[0, 0.6, 0.6]} color="#6a8cff" intensity={2.5} distance={3} decay={2} />}
    </group>
  );
};

/** flying shards when the laptop smashes */
export const Shards: React.FC<G & { t: number; n?: number }> = ({ t, n = 18, ...g }) => {
  if (t < 0 || t > 1.4) return null;
  return (
    <group {...g}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const v = 2.2 + (i % 5) * 0.6;
        const x = Math.cos(a) * v * t;
        const z = Math.sin(a) * v * t * 0.7;
        const y = 0.4 + (3.2 + (i % 3)) * t - 6 * t * t;
        return (
          <mesh key={i} position={[x, Math.max(-2.2, y), z]} rotation={[t * 9 + i, t * 7, i]}>
            <boxGeometry args={[0.14, 0.02, 0.1 + (i % 3) * 0.05]} />
            <meshStandardMaterial color={i % 4 ? "#b9c2d0" : "#3c63ff"} metalness={0.6} roughness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
};

/** plate of charred dinner with smoke wisps */
export const BurntPlate: React.FC<G & { t?: number }> = ({ t = 0, ...g }) => (
  <group {...g}>
    <Cyl r={0.62} r2={0.48} h={0.08} color="#f4f4f4" rough={0.3} position={[0, 0.04, 0]} seg={32} />
    {[[-0.15, 0.08], [0.18, -0.06], [0.02, 0.2]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.16, z]} scale={[1.2, 0.6, 1]} rotation={[0, i, 0]}>
        <dodecahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#1a1410" roughness={1} />
      </mesh>
    ))}
    {[0, 1, 2].map((i) => {
      const p = (t * 0.5 + i / 3) % 1;
      return (
        <mesh key={i} position={[Math.sin(p * 6 + i) * 0.15, 0.3 + p * 1.4, 0]} scale={0.18 + p * 0.35}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#555" transparent opacity={0.35 * (1 - p)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** old man's wooden cane, held at the hand: origin = grip */
export const Cane: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[0.12, 0.045, 8, 16, Math.PI]} />
      <meshStandardMaterial color="#6b4226" roughness={0.6} />
    </mesh>
    <Cyl r={0.045} h={2.0} color="#6b4226" rough={0.6} position={[0.24, -1.0, 0]} />
    <Cyl r={0.06} h={0.08} color="#222" position={[0.24, -2.0, 0]} />
  </group>
);

/** golden aura: rising motes + soft column glow + light (years being given back) */
export const GoldenAura: React.FC<G & { t: number; k?: number; h?: number }> = ({ t, k = 1, h = 4, ...g }) => {
  if (k <= 0.01) return null;
  return (
    <group {...g}>
      {Array.from({ length: 26 }).map((_, i) => {
        const p = (t * 0.45 + (i * 0.618) % 1) % 1;
        const a = i * 2.4 + t * 0.8;
        const r = 0.7 + (i % 4) * 0.18;
        return (
          <mesh key={i} position={[Math.cos(a) * r, p * h, Math.sin(a) * r]} scale={0.05 + (i % 3) * 0.02}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={new THREE.Color(4, 3, 1.2)} transparent opacity={k * Math.sin(p * Math.PI)} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[1.1, 1.3, h, 24, 1, true]} />
        <meshBasicMaterial color={new THREE.Color(1.3, 0.62, 0.18)} transparent opacity={0.07 * k} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <pointLight position={[0, h * 0.75, 1.8]} color="#ffc65a" intensity={7 * k} distance={8} decay={2} />
    </group>
  );
};
