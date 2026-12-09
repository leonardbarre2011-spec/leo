// "Mood hair" props: lego brick, dark smoky aura, 3D heart burst, mood flare ring, tiny crown,
// a detention chalkboard with written lines, baby bib.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box, Cyl } from "./props";
import { makeTexture, rng } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

export const LegoBrick: React.FC<G & { color?: string }> = ({ color = "#e3262b", ...g }) => (
  <group {...g}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.64, 0.38, 0.32]} />
      <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
    </mesh>
    {[-0.24, -0.08, 0.08, 0.24].map((x) =>
      [-0.08, 0.08].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.22, z]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.07, 16]} />
          <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} />
        </mesh>
      )),
    )}
  </group>
);

const smokeTex = () =>
  makeTexture("dark-smoke", 128, 128, (ctx, w, h) => {
    const r = rng(77);
    for (let i = 0; i < 9; i++) {
      const x = w / 2 + (r() - 0.5) * 40;
      const y = h / 2 + (r() - 0.5) * 40;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 30 + r() * 20);
      g.addColorStop(0, "rgba(255,255,255,0.5)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  });

/** black-mood aura: dark purple smoke puffs rising off a head, with a few violet embers */
export const DarkAura: React.FC<{ t: number; position: V3; k?: number; spread?: number }> = ({ t, position, k = 1, spread = 1 }) => {
  const puffs = useMemo(() => {
    const r = rng(13);
    return Array.from({ length: 16 }).map(() => ({ a: r() * Math.PI * 2, rad: 0.4 + r() * 0.6, sp: 0.5 + r() * 0.6, ph: r(), s: 0.6 + r() * 0.8 }));
  }, []);
  if (k <= 0.01) return null;
  return (
    <group position={position}>
      {puffs.map((p, i) => {
        const life = (t * p.sp + p.ph) % 1;
        const y = life * 2.2;
        const o = Math.sin(life * Math.PI) * 0.75 * k;
        const s = (p.s + life * 0.9) * spread;
        return (
          <sprite key={i} position={[Math.cos(p.a + t * 0.6) * p.rad * spread, y, Math.sin(p.a + t * 0.6) * p.rad * spread]} scale={[s, s, s]}>
            <spriteMaterial map={smokeTex()} color={i % 3 ? "#120818" : "#2a0f3a"} transparent opacity={o} depthWrite={false} />
          </sprite>
        );
      })}
      {puffs.slice(0, 7).map((p, i) => {
        const life = (t * p.sp * 1.4 + p.ph) % 1;
        return (
          <mesh key={`e${i}`} position={[Math.cos(p.a) * p.rad * 0.8 * spread, life * 2.6, Math.sin(p.a) * p.rad * 0.8 * spread]} scale={0.05 * (1 - life) * k}>
            <sphereGeometry args={[1, 6, 6]} />
            <meshBasicMaterial color={new THREE.Color(1.6, 0.4, 2.4)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const heartShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.1, -0.35, -0.55, -0.1, -0.55, 0.18);
  s.bezierCurveTo(-0.55, 0.45, -0.2, 0.55, 0, 0.3);
  s.bezierCurveTo(0.2, 0.55, 0.55, 0.45, 0.55, 0.18);
  s.bezierCurveTo(0.55, -0.1, 0.1, -0.35, 0, -0.5);
  return s;
})();

export const Heart3D: React.FC<G & { color?: string; glow?: number }> = ({ color = "#ff5fa2", glow = 1.6, ...g }) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(heartShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 16 }), []);
  return (
    <mesh {...g} geometry={geo}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} toneMapped={false} roughness={0.3} />
    </mesh>
  );
};

/** hearts popping out and floating up */
export const HeartBurst: React.FC<{ t: number; position: V3; n?: number; color?: string; size?: number }> = ({ t, position, n = 10, color = "#ff5fa2", size = 1 }) => {
  if (t < 0) return null;
  return (
    <group position={position}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i * 0.7;
        const life = Math.min(1, t / 1.6);
        const r = (0.6 + (i % 3) * 0.4) * Math.min(1, t * 3) * size;
        const pop = Math.min(1, t * 4) * (1 - Math.max(0, (t - 1.4) / 0.6));
        if (pop <= 0) return null;
        return (
          <Heart3D
            key={i}
            color={color}
            position={[Math.cos(a) * r, life * 1.6 * size + Math.sin(t * 3 + i) * 0.1, Math.sin(a) * r * 0.5]}
            rotation={[0, Math.sin(t * 2 + i) * 0.5, Math.sin(t * 3 + i) * 0.3]}
            scale={0.32 * size * pop * (0.7 + (i % 3) * 0.2)}
          />
        );
      })}
    </group>
  );
};

/** expanding coloured shock ring + flash sphere at a mood change */
export const MoodFlare: React.FC<{ t: number; position: V3; color: string; size?: number }> = ({ t, position, color, size = 1 }) => {
  if (t < 0 || t > 0.8) return null;
  const k = 1 - t / 0.8;
  const c = new THREE.Color(color).multiplyScalar(2.5 * k);
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={(0.5 + t * 7) * size}>
        <torusGeometry args={[1, 0.05, 8, 48]} />
        <meshBasicMaterial color={c} transparent opacity={k} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh scale={(0.3 + t * 2) * size}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial color={c} transparent opacity={k * 0.35} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <pointLight color={color} intensity={40 * k} distance={14} decay={2} />
    </group>
  );
};

export const TinyCrown: React.FC<G> = (g) => (
  <group {...g}>
    <Cyl r={0.42} r2={0.42} h={0.22} color="#f2c230" metal={1} rough={0.2} />
    {Array.from({ length: 5 }).map((_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <group key={i} position={[Math.cos(a) * 0.4, 0.22, Math.sin(a) * 0.4]}>
          <mesh>
            <coneGeometry args={[0.1, 0.3, 6]} />
            <meshStandardMaterial color="#f2c230" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={i % 2 ? "#e63946" : "#3a86ff"} emissive={i % 2 ? "#e63946" : "#3a86ff"} emissiveIntensity={0.6} />
          </mesh>
        </group>
      );
    })}
  </group>
);

const linesTex = (n: number) =>
  makeTexture(`lines-${n}`, 512, 384, (ctx, w, h) => {
    ctx.fillStyle = "#24493a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `30px "Luckiest Guy", sans-serif`;
    for (let i = 0; i < n; i++) ctx.fillText("I WILL NOT TALK", 30, 46 + i * 40);
  });

/** small chalkboard on an easel with "I WILL NOT TALK" written `lines` times */
export const LinesBoard: React.FC<G & { lines?: number }> = ({ lines = 6, ...g }) => (
  <group {...g}>
    <Box size={[3.4, 2.6, 0.12]} color="#6a4a2a" position={[0, 3.4, 0]} r={0.04} />
    <mesh position={[0, 3.4, 0.07]}>
      <planeGeometry args={[3.1, 2.3]} />
      <meshStandardMaterial map={linesTex(lines)} roughness={0.95} />
    </mesh>
    {[-1.3, 1.3].map((x) => (
      <Cyl key={x} r={0.06} h={4.2} color="#6a4a2a" position={[x, 2.0, -0.3]} rotation={[0.12, 0, 0]} />
    ))}
  </group>
);
