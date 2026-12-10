// "Glowing heart" props: a heart that shines through the chest (pulse, halo, rays, real light),
// a wall fire alarm with red strobe, sprinkler rain, a homework notebook stack.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box } from "./props";
import { Heart3D } from "./props11";
import { makeTexture } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const glowTex = () =>
  makeTexture("heart-glow", 256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.55)");
    g.addColorStop(0.6, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

/** heart glowing through the chest. k: 0 off … 1 bright … 3 overload (rays, big light). */
export const ChestHeart: React.FC<G & { t: number; k: number; color?: string; size?: number; light?: boolean }> = ({ t, k, color = "#ff4f9a", size = 1, light = true, ...g }) => {
  const rays = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * Math.PI * 2 + (i % 2) * 0.13, l: 0.7 + ((i * 37) % 10) / 14 })), []);
  if (k <= 0.01) return null;
  const rate = 1.4 + k * 1.6;
  const ph = (t * rate) % 1;
  const beat = 1 + 0.18 * Math.exp(-ph * 9) + 0.1 * Math.exp(-Math.max(0, ph - 0.22) * 9) * (ph > 0.22 ? 1 : 0);
  const kk = Math.min(k, 3);
  const c = new THREE.Color(color);
  const halo = c.clone().multiplyScalar(0.9 + kk * 0.5);
  return (
    <group {...g} scale={size}>
      <Heart3D color={color} glow={1.3 + kk * 0.9} scale={0.5 * beat * (0.85 + Math.min(kk, 1.5) * 0.15)} position={[0, 0, 0.02]} />
      <sprite scale={[(1.6 + kk * 1.2) * beat, (1.6 + kk * 1.2) * beat, 1]} position={[0, 0, 0.1]}>
        <spriteMaterial map={glowTex()} color={halo} transparent opacity={Math.min(1, 0.45 + kk * 0.2)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
      {kk > 1.2 &&
        rays.map((r, i) => {
          const len = (1.5 + kk * 1.6) * r.l * (0.85 + 0.15 * Math.sin(t * 7 + i));
          return (
            <mesh key={i} rotation={[0, 0, r.a + t * 0.35]} position={[0, 0, 0.05]}>
              <planeGeometry args={[0.09 * kk, len * 2]} />
              <meshBasicMaterial color={c.clone().multiplyScalar(1.3)} transparent opacity={Math.min(0.55, (kk - 1.2) * 0.4)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      {light && <pointLight position={[0, 0, 0.9]} color={color} intensity={(3 + kk * 7) * beat} distance={7 + kk * 4} decay={2} />}
    </group>
  );
};

const alarmTex = () =>
  makeTexture("fire-alarm-plate", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c8141c";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = 'bold 54px "Luckiest Guy", sans-serif';
    ctx.fillText("FIRE", w / 2, 90);
    ctx.font = 'bold 36px "Luckiest Guy", sans-serif';
    ctx.fillText("PULL DOWN", w / 2, 200);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(w / 2 - 50, 115, 100, 40);
  });

/** wall fire alarm: bell + strobe. on: 0/1, t drives the strobe. Wall-mounted facing +z. */
export const FireAlarm: React.FC<G & { t: number; on: number }> = ({ t, on, ...g }) => {
  const strobe = on > 0 ? (Math.floor(t * 7) % 2 === 0 ? 1 : 0.08) : 0;
  const ring = on > 0 ? Math.sin(t * 90) * 0.04 : 0;
  return (
    <group {...g}>
      {/* bell */}
      <group position={[0, 1.6, 0]} rotation={[0, 0, ring]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.22]} castShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.35, 40, 1, true]} />
          <meshStandardMaterial color="#d3131c" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]}>
          <cylinderGeometry args={[0.62, 0.62, 0.05, 40]} />
          <meshStandardMaterial color="#9a0d12" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.3]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color="#d8d8d8" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
      {/* pull station */}
      <Box size={[0.8, 1.0, 0.22]} color="#c8141c" position={[0, 0, 0.11]} r={0.05} />
      <mesh position={[0, 0, 0.23]}>
        <planeGeometry args={[0.72, 0.9]} />
        <meshStandardMaterial map={alarmTex()} roughness={0.5} />
      </mesh>
      {/* strobe */}
      <Box size={[0.55, 0.35, 0.25]} color="#eeeeee" position={[0, 2.6, 0.12]} r={0.05} />
      <mesh position={[0, 2.6, 0.27]}>
        <boxGeometry args={[0.42, 0.24, 0.06]} />
        <meshBasicMaterial color={new THREE.Color(1, 0.12, 0.1).multiplyScalar(0.4 + strobe * 4)} toneMapped={false} />
      </mesh>
      {strobe > 0 && <pointLight position={[0, 2.6, 1.2]} color="#ff2418" intensity={40 * strobe} distance={30} decay={1.6} />}
    </group>
  );
};

/** sprinkler rain: falling streaks over an area */
export const SprinklerRain: React.FC<{ t: number; center?: V3; w?: number; d?: number; h?: number; n?: number; k?: number }> = ({ t, center = [0, 0, 0], w = 20, d = 14, h = 11, n = 220, k = 1 }) => {
  const drops = useMemo(() => Array.from({ length: n }, (_, i) => ({ x: (((i * 9301 + 49297) % 233280) / 233280 - 0.5) * w, z: (((i * 4513 + 7919) % 1000) / 1000 - 0.5) * d, o: ((i * 77) % 100) / 100 })), [n, w, d]);
  if (k <= 0) return null;
  return (
    <group position={center}>
      {drops.map((p, i) => {
        const y = h - (((t * 1.4 + p.o) % 1) * h);
        return (
          <mesh key={i} position={[p.x, y, p.z]}>
            <boxGeometry args={[0.035, 0.55, 0.035]} />
            <meshBasicMaterial color="#cfe6ff" transparent opacity={0.45 * k} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** stack of homework notebooks */
export const HomeworkStack: React.FC<G & { n?: number }> = ({ n = 5, ...g }) => (
  <group {...g}>
    {Array.from({ length: n }).map((_, i) => (
      <group key={i} position={[Math.sin(i * 2.1) * 0.08, 0.08 + i * 0.17, Math.cos(i * 1.7) * 0.06]} rotation={[0, Math.sin(i * 3.3) * 0.15, 0]}>
        <Box size={[1.6, 0.15, 2.1]} color={["#2a6fdb", "#e63946", "#2a9d8f", "#f4a261", "#8e44ad"][i % 5]} r={0.03} />
        <Box size={[1.5, 0.12, 2.0]} color="#fbfaf4" position={[0.04, 0, 0]} r={0.01} />
      </group>
    ))}
  </group>
);
