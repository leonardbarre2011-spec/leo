// "Wet shoulder" props: a glossy soaked patch that spreads over a character's shoulder (with drips),
// tear streaks for crying faces, falling drops for a drenched dog, and cocoa steam.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import type { LookHD } from "./CharacterHD";
import { headTopHD } from "./CharacterHD";

const blobCache: Record<string, THREE.Texture> = {};
const blobTex = (seed: number) => {
  const key = String(seed);
  if (blobCache[key]) return blobCache[key];
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  ctx.fillStyle = "rgba(0,0,0,0)";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const x = 128 + (r() - 0.5) * 120;
    const y = 110 + (r() - 0.5) * 110 + i * 1.2;
    const rad = 34 + r() * 52;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.7, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // drip runs down
  for (let i = 0; i < 5; i++) {
    const x = 70 + r() * 116;
    const len = 40 + r() * 70;
    const g = ctx.createLinearGradient(0, 170, 0, 170 + len);
    g.addColorStop(0, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 5, 170, 10, len);
  }
  const t = new THREE.CanvasTexture(c);
  blobCache[key] = t;
  return t;
};

const WetMat: React.FC<{ k: number; seed: number }> = ({ k, seed }) => (
  <meshStandardMaterial color="#000a18" alphaMap={blobTex(seed)} transparent opacity={Math.min(1, k) * 0.62} roughness={0.08} metalness={0.1} depthWrite={false} polygonOffset polygonOffsetFactor={-4} envMapIntensity={1.4} />
);

/** soaked patch over one shoulder. at/ry: the character's position/rotation. side: 1 = character's left. */
export const WetShoulder: React.FC<{ look: LookHD; at: V3; ry?: number; k: number; t: number; side?: 1 | -1; drips?: boolean }> = ({ look, at, ry = 0, k, t, side = 1, drips = true }) => {
  if (k <= 0.01) return null;
  const sz = look.size;
  const bulk = (look as { bulk?: number }).bulk ?? 1;
  const hw = 1 * bulk; // half torso width
  const sx = side * hw * 0.5;
  const g = Math.min(1, k);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={sz}>
      {/* front of the torso, upper corner */}
      <mesh position={[sx * 1.15, 4 - 0.5 * (0.6 + 0.4 * g), 0.515 * bulk]} renderOrder={5}>
        <planeGeometry args={[hw * 0.85 * (0.6 + 0.4 * g), 1.0 * (0.6 + 0.4 * g)]} />
        <WetMat k={k} seed={3} />
      </mesh>
      {/* top of the torso (shoulder seam) */}
      <mesh position={[sx, 4.015, 0.05]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}>
        <planeGeometry args={[hw * 1.05 * (0.6 + 0.4 * g), 1.0 * bulk]} />
        <WetMat k={k} seed={7} />
      </mesh>
      {/* back */}
      <mesh position={[sx, 4 - 0.55 * (0.6 + 0.4 * g), -0.515 * bulk]} rotation={[0, Math.PI, 0]} renderOrder={5}>
        <planeGeometry args={[hw * 1.05 * (0.6 + 0.4 * g), 1.1 * (0.6 + 0.4 * g)]} />
        <WetMat k={k} seed={11} />
      </mesh>
      {drips &&
        k > 0.5 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (t * 1.3 + i * 0.29) % 1;
          return (
            <mesh key={i} position={[sx + (i - 1.5) * 0.22, 2.9 - ph * 2.6, 0.56 * bulk]} scale={[0.06, 0.09, 0.06]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshPhysicalMaterial color="#cfe6ff" roughness={0.02} transmission={0.6} thickness={0.2} transparent opacity={0.85 * (1 - ph)} />
            </mesh>
          );
        })}
    </group>
  );
};

/** tear streaks + falling tear drops under the eyes. k: 0..1 intensity */
export const Tears: React.FC<{ look: LookHD; at: V3; ry?: number; k: number; t: number; dy?: number }> = ({ look, at, ry = 0, k, t, dy = 0 }) => {
  if (k <= 0.01) return null;
  const sz = look.size;
  const H = 1.2 * look.head;
  const eyeY = (headTopHD(look) / sz) - H * 0.55 + dy;
  const fz = H * 0.52;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={sz}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * H * 0.2, eyeY - 0.28, fz]} renderOrder={6}>
            <planeGeometry args={[0.075, 0.5 * k]} />
            <meshStandardMaterial color="#9fd0ff" transparent opacity={0.7 * k} roughness={0.05} emissive="#4a90d0" emissiveIntensity={0.25} depthWrite={false} polygonOffset polygonOffsetFactor={-6} />
          </mesh>
          {[0, 1].map((i) => {
            const ph = (t * 1.6 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1;
            return (
              <mesh key={i} position={[s * H * 0.2, eyeY - 0.5 - ph * 1.6, fz + 0.05 + ph * 0.2]} scale={0.055 * k}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#bfe2ff" roughness={0.02} emissive="#5aa0e0" emissiveIntensity={0.35} transparent opacity={1 - ph} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/** water drops raining off something wet (dog fur), around a center point */
export const DripRain: React.FC<{ at: V3; t: number; w?: number; h?: number; n?: number }> = ({ at, t, w = 1.6, h = 1.4, n = 14 }) => (
  <group position={at}>
    {Array.from({ length: n }, (_, i) => {
      const ph = (t * 1.5 + i * 0.137) % 1;
      const x = (((i * 37) % 17) / 17 - 0.5) * w;
      const z = (((i * 53) % 13) / 13 - 0.5) * w * 0.6;
      return (
        <mesh key={i} position={[x, h - ph * h, z]} scale={[0.05, 0.08, 0.05]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#cfe6ff" roughness={0.02} emissive="#6aa8e0" emissiveIntensity={0.3} transparent opacity={0.9 * (1 - ph)} />
        </mesh>
      );
    })}
  </group>
);

/** soft rising steam wisps above a hot drink */
export const Steam: React.FC<{ at: V3; t: number; k?: number }> = ({ at, t, k = 1 }) => (
  <group position={at}>
    {Array.from({ length: 7 }, (_, i) => {
      const ph = (t * 0.45 + i / 7) % 1;
      return (
        <mesh key={i} position={[Math.sin(ph * 6 + i) * 0.12, ph * 1.4, 0]} scale={0.1 + ph * 0.22}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.22 * k * Math.sin(ph * Math.PI)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);
