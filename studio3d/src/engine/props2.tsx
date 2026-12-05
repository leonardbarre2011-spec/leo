// More props: bedroom, desert, food, gadgets.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box, Cyl, Mat } from "./props";
import { makeTexture, rng, woodTex } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const quiltTex = (a: string, b: string) =>
  makeTexture(`quilt-${a}-${b}`, 256, 256, (ctx, w, h) => {
    const n = 4;
    const s = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = (x + y) % 2 ? a : b;
        ctx.fillRect(x * s, y * s, s, s);
      }
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    for (let i = 1; i < n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  });

/** Bed, 4 x 7.5 footprint, head at -z. Mattress top at y = 2.1. `blanket` 0..1 how far it covers. */
export const Bed: React.FC<G & { quilt?: [string, string]; blanket?: number; frame?: string }> = ({ quilt = ["#4f7cd6", "#7fa3ea"], blanket = 1, frame = "#8a5a2e", ...g }) => (
  <group {...g}>
    <Box size={[4.4, 1, 7.8]} map={woodTex(frame, [1, 1])} position={[0, 0.9, 0]} />
    <Box size={[4.4, 3.4, 0.4]} map={woodTex(frame, [1, 1])} position={[0, 1.7, -3.9]} r={0.12} />
    <Box size={[4.4, 1.8, 0.35]} map={woodTex(frame, [1, 1])} position={[0, 1.0, 3.9]} r={0.12} />
    <Box size={[4.1, 0.7, 7.4]} color="#f7f7f2" position={[0, 1.75, 0]} r={0.2} />
    <Box size={[2.6, 0.55, 1.2]} color="#ffffff" position={[0, 2.35, -3.0]} r={0.25} />
    {blanket > 0 ? (
      <Box size={[4.25, 0.32, 5.4 * blanket]} map={quiltTex(quilt[0], quilt[1])} position={[0, 2.8, 3.7 - (5.4 * blanket) / 2]} r={0.14} rough={0.95} />
    ) : null}
  </group>
);

export const Nightstand: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[2, 2.4, 1.8]} map={woodTex("#a77443", [1, 1])} position={[0, 1.2, 0]} />
    <Box size={[1.7, 0.8, 0.1]} color="#94643a" position={[0, 1.6, 0.9]} />
    <Cyl r={0.08} h={0.12} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.6, 0.98]}>{Mat.chrome}</Cyl>
  </group>
);

const clockFaceTex = () =>
  makeTexture("clockface", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fffdf4";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillRect(w / 2 + Math.cos(a) * 100 - 5, h / 2 + Math.sin(a) * 100 - 5, 10, 10);
    }
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w / 2, h / 2);
    ctx.lineTo(w / 2, h / 2 - 70);
    ctx.moveTo(w / 2, h / 2);
    ctx.lineTo(w / 2 + 50, h / 2 + 20);
    ctx.stroke();
  });

/** Twin-bell alarm clock. `ring` 0..1 makes it shake + hammer move. `t` seconds. */
export const AlarmClock: React.FC<G & { ring?: number; t?: number }> = ({ ring = 0, t = 0, ...g }) => {
  const sh = ring * Math.sin(t * 60) * 0.12;
  const hop = ring * Math.abs(Math.sin(t * 30)) * 0.08;
  return (
    <group {...g}>
      <group position={[0, hop, 0]} rotation={[0, 0, sh]}>
        <Cyl r={0.55} h={0.35} color="#d62828" rotation={[Math.PI / 2, 0, 0]} position={[0, 0.75, 0]} metal={0.4} rough={0.3} />
        <mesh position={[0, 0.75, 0.18]}>
          <circleGeometry args={[0.47, 32]} />
          <meshStandardMaterial map={clockFaceTex()} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.38, 1.28, 0]} rotation={[0, 0, -s * 0.5]}>
            <mesh>
              <sphereGeometry args={[0.24, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              {Mat.chrome}
            </mesh>
          </group>
        ))}
        <Box size={[0.06, 0.35, 0.06]} position={[Math.sin(t * 70) * 0.2 * ring, 1.25, 0]}>{Mat.chrome}</Box>
        {[-1, 1].map((s) => (
          <Cyl key={`l${s}`} r={0.04} h={0.35} position={[s * 0.35, 0.28, 0]} rotation={[0, 0, s * 0.3]}>{Mat.chrome}</Cyl>
        ))}
      </group>
    </group>
  );
};

/** Air horn: can + plastic trumpet. Origin = grip. */
export const AirHorn: React.FC<G & { broken?: number }> = ({ broken = 0, ...g }) => (
  <group {...g}>
    <Cyl r={0.28} h={1.1} color="#e63946" position={[0, -0.2, 0]} metal={0.5} rough={0.3} />
    <Cyl r={0.29} h={0.15} color="#f1f1f1" position={[0, 0.35, 0]} />
    <group position={[0, 0.5 + broken * 0.6, 0]} rotation={[broken * 2, broken * 1.5, 0]}>
      <Box size={[0.3, 0.25, 0.3]} color="#222" />
      <mesh position={[0, 0.1, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.08, 0.9, 20, 1, true]} />
        <meshStandardMaterial color="#f4d03f" side={THREE.DoubleSide} roughness={0.4} />
      </mesh>
    </group>
  </group>
);

const pizzaTex = () =>
  makeTexture("pizza", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#d9963f";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 34, 0, Math.PI * 2);
    ctx.fill();
    const r = rng(77);
    ctx.fillStyle = "#f7d774";
    for (let i = 0; i < 60; i++) {
      ctx.beginPath();
      const a = r() * Math.PI * 2;
      const d = r() * (w / 2 - 50);
      ctx.ellipse(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 30 + r() * 30, 20 + r() * 20, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#a8261c";
    for (let i = 0; i < 12; i++) {
      const a = r() * Math.PI * 2;
      const d = 40 + r() * (w / 2 - 110);
      ctx.beginPath();
      ctx.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(90,40,10,0.35)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * w * 0.48, h / 2 + Math.sin(a) * h * 0.48);
      ctx.lineTo(w / 2 - Math.cos(a) * w * 0.48, h / 2 - Math.sin(a) * h * 0.48);
      ctx.stroke();
    }
  });

export const Pizza: React.FC<G & { box?: boolean }> = ({ box = true, ...g }) => (
  <group {...g}>
    {box ? <Box size={[3, 0.25, 3]} color="#c9a26b" position={[0, 0.12, 0]} r={0.03} /> : null}
    <mesh position={[0, box ? 0.28 : 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[1.3, 48]} />
      <meshStandardMaterial map={pizzaTex()} roughness={0.7} />
    </mesh>
    <mesh position={[0, box ? 0.26 : 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.3, 0.09, 8, 48]} />
      <meshStandardMaterial color="#c98a3a" roughness={0.8} />
    </mesh>
  </group>
);

export const Cactus: React.FC<G & { seed?: number }> = ({ seed = 1, ...g }) => {
  const r = rng(seed);
  const h = 4 + r() * 3;
  const c = "#3f8f4a";
  return (
    <group {...g}>
      <Cyl r={0.55} h={h} color={c} position={[0, h / 2, 0]} rough={0.8} seg={12} />
      <mesh position={[0, h, 0]}>
        <sphereGeometry args={[0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => {
        const y = h * (0.4 + r() * 0.25);
        return (
          <group key={s} position={[s * 0.5, y, 0]}>
            <Cyl r={0.35} h={1} color={c} rotation={[0, 0, Math.PI / 2]} position={[s * 0.5, 0, 0]} seg={10} />
            <Cyl r={0.35} h={1.6} color={c} position={[s * 1, 0.7, 0]} seg={10} />
          </group>
        );
      })}
    </group>
  );
};

export const Mesa: React.FC<G & { w?: number; h?: number }> = ({ w = 30, h = 12, ...g }) => (
  <group {...g}>
    <Box size={[w, h, w * 0.4]} color="#c2643a" position={[0, h / 2, 0]} r={0.6} rough={0.95} />
    <Box size={[w * 1.05, h * 0.12, w * 0.42]} color="#a9512d" position={[0, h * 0.62, 0]} r={0.3} rough={0.95} />
    <Box size={[w * 1.02, h * 0.1, w * 0.41]} color="#d77b4c" position={[0, h * 0.3, 0]} r={0.3} rough={0.95} />
  </group>
);

export const Rug: React.FC<G & { color?: string }> = ({ color = "#e07a5f", ...g }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow {...g}>
    <circleGeometry args={[3.5, 48]} />
    <meshStandardMaterial color={color} roughness={1} />
  </mesh>
);

export const Poster: React.FC<G & { text: string; bg: string }> = ({ text, bg, ...g }) => {
  const tex = makeTexture(`poster-${text}-${bg}`, 256, 384, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = `64px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(text, w / 2, h / 2);
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.75, 40, 0, Math.PI * 2);
    ctx.fill();
  });
  return (
    <mesh {...g}>
      <planeGeometry args={[2, 3]} />
      <meshStandardMaterial map={tex} roughness={0.6} />
    </mesh>
  );
};

export const Door: React.FC<G & { open?: number }> = ({ open = 0, ...g }) => (
  <group {...g}>
    <Box size={[3.2, 5.6, 0.3]} color="#f3efe7" position={[0, 2.8, -0.05]} />
    <group position={[-1.25, 0, 0.1]} rotation={[0, -open * 1.4, 0]}>
      <Box size={[2.5, 5.2, 0.18]} color="#c4935f" position={[1.25, 2.6, 0]} map={woodTex("#c4935f", [1, 1])} />
      <Cyl r={0.1} h={0.2} rotation={[Math.PI / 2, 0, 0]} position={[2.2, 2.6, 0.15]}>{Mat.chrome}</Cyl>
    </group>
  </group>
);
