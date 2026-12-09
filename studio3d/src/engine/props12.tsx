// "Voice copy" props: neon voice waves out of a mouth, holographic voice-ID badges, a smartphone
// in-call, a gooseneck intercom mic with an ON AIR light, a school PA horn speaker, pizza box towers.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box, Cyl } from "./props";
import { makeTexture } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

/** sound rings travelling forward (+z local) from a mouth, plus a little bar spectrum */
export const VoiceWave: React.FC<G & { t: number; color?: string; k?: number; n?: number; speed?: number }> = ({ t, color = "#3ad1ff", k = 1, n = 5, speed = 1.6, ...g }) => {
  if (k <= 0.01) return null;
  return (
    <group {...g}>
      {Array.from({ length: n }).map((_, i) => {
        const life = (t * speed + i / n) % 1;
        const z = 0.3 + life * 2.6;
        const s = 0.15 + life * 0.75;
        const o = Math.sin(life * Math.PI) * k;
        return (
          <mesh key={i} position={[0, 0, z]} scale={s}>
            <torusGeometry args={[1, 0.045, 8, 40]} />
            <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1.7)} transparent opacity={o * 0.85} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
      <pointLight position={[0, 0, 1.2]} color={color} intensity={2.2 * k} distance={4} decay={2} />
    </group>
  );
};

const badgeTex = (label: string, color: string) =>
  makeTexture(`vbadge-${label}-${color}`, 640, 256, (ctx, w, h) => {
    const r = 56;
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, r);
    ctx.fillStyle = "rgba(8,14,28,0.72)";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = `38px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("VOICE:", 40, 70);
    ctx.fillStyle = "#ffffff";
    let size = 92;
    ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    while (ctx.measureText(label).width > w - 200 && size > 40) {
      size -= 4;
      ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    }
    ctx.fillText(label, 40, 160);
    // check mark disc
    ctx.beginPath();
    ctx.arc(w - 90, h / 2, 56, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#0a1020";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w - 118, h / 2 + 2);
    ctx.lineTo(w - 96, h / 2 + 24);
    ctx.lineTo(w - 60, h / 2 - 22);
    ctx.stroke();
  });

/** holographic "VOICE: MOM ✓" badge with a live spectrum under it */
export const VoiceBadge: React.FC<G & { label: string; color?: string; t: number; k?: number; size?: number }> = ({ label, color = "#3ad1ff", t, k = 1, size = 1, ...g }) => {
  if (k <= 0.01) return null;
  const W = 2.1 * size;
  const H = W * 0.4;
  const e = 1.15 * k;
  return (
    <group {...g}>
      <group position={[0, Math.sin(t * 2.3) * 0.06, 0]} rotation={[0, Math.sin(t * 1.4) * 0.1, 0]} scale={[1, k < 1 ? k : 1, 1]}>
        <mesh>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={badgeTex(label, color)} transparent toneMapped={false} color={new THREE.Color(e, e, e)} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {/* spectrum bars */}
        {Array.from({ length: 13 }).map((_, i) => {
          const hgt = 0.08 + Math.abs(Math.sin(t * 11 + i * 1.7) * Math.sin(t * 4.3 + i)) * 0.42 * size;
          return (
            <mesh key={i} position={[(-6 + i) * 0.14 * size, -H / 2 - 0.1 * size - hgt / 2, 0]}>
              <planeGeometry args={[0.08 * size, hgt]} />
              <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(1.8 * k)} toneMapped={false} transparent opacity={0.9} depthWrite={false} />
            </mesh>
          );
        })}
        {/* scanline shimmer */}
        <mesh position={[0, ((t * 1.3) % 1) * H - H / 2, 0.01]}>
          <planeGeometry args={[W * 0.96, 0.03 * size]} />
          <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2.5 * k)} toneMapped={false} transparent opacity={0.6} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
};

const callTex = (name: string) =>
  makeTexture(`phone-call-${name}`, 256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1c2a4a");
    g.addColorStop(1, "#0b0f1a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `34px "Luckiest Guy", sans-serif`;
    ctx.fillText(name, w / 2, 170);
    ctx.font = `22px sans-serif`;
    ctx.fillStyle = "#9fb3d9";
    ctx.fillText("00:07", w / 2, 205);
    ctx.beginPath();
    ctx.arc(w / 2, 100, 40, 0, Math.PI * 2);
    ctx.fillStyle = "#5a6b8a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w / 2, 430, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#ff3b30";
    ctx.fill();
  });

export const SmartPhone: React.FC<G & { call?: string }> = ({ call = "SCHOOL", ...g }) => (
  <group {...g}>
    <mesh castShadow>
      <boxGeometry args={[0.5, 1.0, 0.07]} />
      <meshStandardMaterial color="#16181c" metalness={0.5} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0.037]}>
      <planeGeometry args={[0.44, 0.92]} />
      <meshBasicMaterial map={callTex(call)} toneMapped={false} />
    </mesh>
  </group>
);

/** desk intercom: base, gooseneck, mic head, and an ON AIR box light */
export const IntercomMic: React.FC<G & { on?: number }> = ({ on = 0, ...g }) => (
  <group {...g}>
    <Box size={[0.9, 0.18, 0.7]} color="#22252b" metal={0.4} rough={0.4} position={[0, 0.09, 0]} r={0.05} />
    <mesh position={[0.25, 0.2, 0.25]}>
      <sphereGeometry args={[0.06, 10, 8]} />
      <meshBasicMaterial color={on > 0.5 ? new THREE.Color(2.5, 0.2, 0.15) : new THREE.Color(0.3, 0.05, 0.05)} toneMapped={false} />
    </mesh>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = (i / 8) * 1.2;
      return <Cyl key={i} r={0.04} h={0.16} color="#2b2e35" metal={0.7} rough={0.35} position={[0, 0.25 + Math.sin(a) * 0.9, Math.cos(a) * 0.12 - 0.12 + (1 - Math.cos(a)) * 0.4]} rotation={[-a * 0.9, 0, 0]} />;
    })}
    <mesh position={[0, 1.15, 0.45]} rotation={[1.1, 0, 0]}>
      <cylinderGeometry args={[0.1, 0.08, 0.36, 16]} />
      <meshStandardMaterial color="#3a3d44" metalness={0.8} roughness={0.3} />
    </mesh>
  </group>
);

const onAirTex = () =>
  makeTexture("on-air", 256, 96, (ctx, w, h) => {
    ctx.fillStyle = "#2a0000";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = `60px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ON AIR", w / 2, h / 2 + 4);
  });

export const OnAirSign: React.FC<G & { on?: number }> = ({ on = 0, ...g }) => (
  <group {...g}>
    <Box size={[1.9, 0.8, 0.2]} color="#1b1b1b" r={0.04} />
    <mesh position={[0, 0, 0.105]}>
      <planeGeometry args={[1.7, 0.62]} />
      <meshBasicMaterial map={onAirTex()} toneMapped={false} color={on > 0 ? new THREE.Color(2.4, 0.6, 0.6).multiplyScalar(on) : new THREE.Color(0.25, 0.1, 0.1)} />
    </mesh>
    {on > 0 && <pointLight position={[0, 0, 0.6]} color="#ff2a2a" intensity={8 * on} distance={6} decay={2} />}
  </group>
);

/** school PA horn speaker on a wall bracket; `pulse` > 0 emits rings */
export const PAHorn: React.FC<G & { t?: number; pulse?: number; color?: string }> = ({ t = 0, pulse = 0, color = "#ffcc33", ...g }) => (
  <group {...g}>
    <Box size={[0.2, 0.9, 0.2]} color="#9aa1a8" metal={0.6} rough={0.4} position={[0, 0.3, -0.35]} />
    <mesh rotation={[Math.PI / 2 + 0.25, 0, 0]} position={[0, 0, 0.1]}>
      <coneGeometry args={[0.55, 1.1, 24, 1, true]} />
      <meshStandardMaterial color="#d9dde1" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
    </mesh>
    <mesh rotation={[0.25, 0, 0]} position={[0, -0.13, 0.62]}>
      <circleGeometry args={[0.5, 24]} />
      <meshStandardMaterial color="#2b2e35" roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
    {pulse > 0 && <VoiceWave t={t} color={color} k={pulse} position={[0, -0.15, 0.7]} rotation={[0.25, 0, 0]} n={6} speed={1.2} scale={1.6} />}
  </group>
);

const pizzaBoxTex = () =>
  makeTexture("pizza-box-top", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#e9d2a6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#c6a77a";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#d62828";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 10, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `40px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("PIZZA", w / 2, h / 2 + 4);
    ctx.fillStyle = "#d62828";
    ctx.font = `26px "Luckiest Guy", sans-serif`;
    ctx.fillText("HOT & FRESH", w / 2, h - 40);
  });

/** stacks of pizza boxes; `count` stacks of `h` boxes each, jittered */
export const PizzaTower: React.FC<G & { stacks?: number; h?: number; spread?: number }> = ({ stacks = 6, h = 10, spread = 3, ...g }) => (
  <group {...g}>
    {Array.from({ length: stacks }).map((_, s) => {
      const x = (s % 3) * 1.7 - 1.7 + ((s * 7) % 3) * 0.1;
      const z = Math.floor(s / 3) * 1.7 - (spread / 2) * 0.5;
      const n = h - (s % 3) * 2;
      return (
        <group key={s} position={[x, 0, z]}>
          {Array.from({ length: n }).map((_, i) => (
            <group key={i} position={[Math.sin(i * 1.7 + s) * 0.08, 0.13 + i * 0.27, Math.cos(i * 2.3 + s) * 0.08]} rotation={[0, Math.sin(i + s) * 0.12, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.5, 0.25, 1.5]} />
                <meshStandardMaterial color="#e9d2a6" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.126, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.48, 1.48]} />
                <meshStandardMaterial map={pizzaBoxTex()} roughness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      );
    })}
  </group>
);
