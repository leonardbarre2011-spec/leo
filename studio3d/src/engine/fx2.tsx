// More effects: Zzz, sound waves, tornado, dust puff.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { clamp, ease } from "./anim";
import { makeTexture, rng } from "./textures";

const zTex = () =>
  makeTexture("zzz-letter", 128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = `110px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#1b2a4a";
    ctx.strokeText("Z", w / 2, h / 2 + 6);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Z", w / 2, h / 2 + 6);
  });

/** Floating "Z" letters rising from a sleeper's head. */
export const Zzz: React.FC<{ t: number; position?: V3; scale?: number; strength?: number }> = ({ t, position = [0, 0, 0], scale = 1, strength = 1 }) => {
  if (strength <= 0) return null;
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.6 + i / 3) % 1;
        const x = Math.sin(ph * Math.PI * 2 + i) * 0.4 + ph * 1.2;
        return (
          <sprite key={i} position={[x, ph * 2.6, 0]} scale={[0.5 + ph * 0.9, 0.5 + ph * 0.9, 1]}>
            <spriteMaterial map={zTex()} transparent opacity={Math.sin(ph * Math.PI) * strength} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Expanding sound rings (alarm, air horn). Faces +z unless rotated. */
export const SoundWaves: React.FC<{ t: number; position?: V3; rotation?: V3; color?: string; strength?: number; speed?: number; size?: number }> = ({
  t,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = "#ffd166",
  strength = 1,
  speed = 2.2,
  size = 1,
}) => {
  if (strength <= 0) return null;
  return (
    <group position={position} rotation={rotation} scale={size}>
      {[0, 1, 2, 3].map((i) => {
        const ph = (t * speed + i / 4) % 1;
        return (
          <mesh key={i} scale={0.3 + ph * 2.4}>
            <torusGeometry args={[1, 0.05, 6, 48, Math.PI * 0.8]} />
            <meshBasicMaterial color={color} transparent opacity={(1 - ph) * strength} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Tornado: stacked translucent funnels + orbiting debris. Origin = ground. */
export const Tornado: React.FC<{ t: number; position?: V3; height?: number; strength?: number }> = ({ t, position = [0, 0, 0], height = 22, strength = 1 }) => {
  const debris = useMemo(() => {
    const r = rng(44);
    return Array.from({ length: 40 }).map(() => ({ h: r(), sp: 2 + r() * 3, ph: r() * 6.28, s: 0.15 + r() * 0.4, c: r() > 0.5 ? "#6d5a45" : "#4f6b3a" }));
  }, []);
  if (strength <= 0) return null;
  const layers = 9;
  return (
    <group position={position} scale={[strength, 1, strength]}>
      {Array.from({ length: layers }).map((_, i) => {
        const y = (i / layers) * height;
        const rBot = 1.2 + (i / layers) ** 1.6 * 9;
        const rTop = 1.2 + ((i + 1) / layers) ** 1.6 * 9;
        const wob = Math.sin(t * 3 + i * 0.7) * (0.3 + i * 0.12);
        return (
          <mesh key={i} position={[wob, y + height / layers / 2, Math.cos(t * 2.6 + i) * 0.3 * i * 0.2]} rotation={[0, -t * (6 - i * 0.3), 0]}>
            <cylinderGeometry args={[rTop, rBot, height / layers + 0.2, 28, 1, true]} />
            <meshStandardMaterial color="#8d8f93" transparent opacity={0.55 - i * 0.025} side={THREE.DoubleSide} depthWrite={false} roughness={1} />
          </mesh>
        );
      })}
      {debris.map((d, i) => {
        const y = d.h * height * 0.9;
        const rad = 1.5 + (y / height) ** 1.6 * 9 + 0.6;
        const a = d.ph + t * d.sp;
        return (
          <mesh key={`d${i}`} position={[Math.cos(a) * rad, y, Math.sin(a) * rad]} rotation={[a, a * 0.5, 0]} scale={d.s}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={d.c} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Dust puff when something lands. `t` seconds since impact. */
export const Dust: React.FC<{ t: number; position?: V3; color?: string; size?: number }> = ({ t, position = [0, 0, 0], color = "#d8b98a", size = 1 }) => {
  if (t < 0 || t > 1.6) return null;
  const k = ease.out(clamp(t / 1.6));
  return (
    <group position={position} scale={size}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const d = 1 + k * 4;
        return (
          <mesh key={i} position={[Math.cos(a) * d, 0.4 + k * 1.2, Math.sin(a) * d]} scale={0.6 + k * 1.6}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={color} transparent opacity={0.7 * (1 - k)} flatShading depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
