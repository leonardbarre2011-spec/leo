// "In this town" kit: candy rain, a glowing glass jar, a cute sleepy moon that can come down to a hill,
// kid stars, toys (teddy, robot, duck) + a tiny toy hospital, a magic rainbow door, a golden key,
// a cosy night kid room and a night hill over the town.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Sky, Reflections } from "./Stage";
import { Box } from "./props";
import { Bed, Nightstand, Rug } from "./props2";
import { HouseHD, NightStars } from "./props3";
import { MoodRoom, BackWindow, nightSkyTex } from "./sets4";
import { Shaft, Spot } from "./Polish";
import { grassTex, makeTexture, rng, woodTex } from "./textures";
import { RAINBOW } from "./props20";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glowCol = (c: string, k: number) => new THREE.Color(c).multiplyScalar(k);

/* ================================ candy rain ================================ */
export type CandyKind = "gummy" | "choc" | "broccoli" | "mixed";
const GUMMY = ["#ff4d6d", "#ffd23f", "#06d6a0", "#ff9f1c", "#b15cff", "#2ec4ff"];
const Piece: React.FC<{ kind: Exclude<CandyKind, "mixed">; color: string; s: number }> = ({ kind, color, s }) => {
  if (kind === "choc")
    return (
      <group scale={s}>
        <Box size={[0.7, 0.22, 0.5]} color="#5a3220" r={0.05} rough={0.4} />
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.72, 0.06, 0.3]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    );
  if (kind === "broccoli")
    return (
      <group scale={s}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.1, 0.13, 0.45, 8]} />
          <meshStandardMaterial color="#9bc46a" roughness={0.7} />
        </mesh>
        {[[0, 0.12, 0], [0.18, 0.05, 0.05], [-0.17, 0.06, -0.04], [0.03, 0.06, 0.18], [-0.03, 0.05, -0.18]].map((p, i) => (
          <mesh key={i} position={p as V3}>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshStandardMaterial color="#2f8a2f" roughness={0.85} />
          </mesh>
        ))}
      </group>
    );
  // gummy bear: translucent jelly body + head + ears
  const mat = <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} emissive={color} emissiveIntensity={0.4} />;
  return (
    <group scale={s}>
      <mesh scale={[1, 1.2, 0.8]}>
        <sphereGeometry args={[0.22, 14, 10]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.16, 14, 10]} />
        {mat}
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * 0.11, 0.43, 0]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          {mat}
        </mesh>
      ))}
      {[-1, 1].map((k) => (
        <mesh key={`l${k}`} position={[k * 0.13, -0.22, 0.02]}>
          <sphereGeometry args={[0.09, 8, 6]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
};

/** Candy falling inside a box area (centre, half-width x, half-depth z), from `top` to the ground (piles up a bit). */
export const CandyRain: React.FC<{ t: number; kind: CandyKind; center?: V3; hw?: number; hd?: number; top?: number; n?: number; k?: number; size?: number }> = ({ t, kind, center = [0, 0, 0], hw = 6, hd = 4, top = 16, n = 90, k = 1, size = 1 }) => {
  if (k <= 0.001) return null;
  const items = [];
  const m = Math.round(n * clamp01(k));
  for (let i = 0; i < m; i++) {
    const kk: Exclude<CandyKind, "mixed"> = kind === "mixed" ? (["gummy", "choc", "gummy"] as const)[i % 3] : kind;
    const per = 2.2 + hash(i + 7) * 1.2;
    const ph = ((t + hash(i) * per) % per) / per;
    const y = center[1] + top * (1 - ph) + 0.2;
    const x = center[0] + (hash(i + 1) - 0.5) * 2 * hw;
    const z = center[2] + (hash(i + 2) - 0.5) * 2 * hd;
    const col = kk === "choc" ? ["#d9b25a", "#e04b4b", "#3a7bd5"][i % 3] : GUMMY[i % GUMMY.length];
    items.push(
      <group key={i} position={[x, y, z]} rotation={[t * (1 + hash(i + 3) * 3), t * 2 + i, t * hash(i + 4) * 2]}>
        <Piece kind={kk} color={col} s={size * (0.9 + hash(i + 5) * 0.5)} />
      </group>,
    );
  }
  // pile on the ground
  const pile = [];
  const pm = Math.round(24 * clamp01(k * 1.2));
  for (let i = 0; i < pm; i++) {
    const kk: Exclude<CandyKind, "mixed"> = kind === "mixed" ? (["gummy", "choc"] as const)[i % 2] : kind;
    const col = kk === "choc" ? ["#d9b25a", "#e04b4b", "#3a7bd5"][i % 3] : GUMMY[(i + 2) % GUMMY.length];
    pile.push(
      <group key={`p${i}`} position={[center[0] + (hash(i + 40) - 0.5) * 2 * hw, center[1] + 0.15, center[2] + (hash(i + 41) - 0.5) * 2 * hd]} rotation={[hash(i) * 3, hash(i + 1) * 6, Math.PI / 2 * (i % 2)]}>
        <Piece kind={kk} color={col} s={size} />
      </group>,
    );
  }
  return (
    <group>
      {items}
      {pile}
    </group>
  );
};

/** A sparkling little rain cloud (the birthday cloud) */
export const CandyCloud: React.FC<G & { glow?: number }> = ({ glow = 0.4, ...g }) => (
  <group {...g}>
    {[[0, 0, 0, 1.6], [1.6, -0.2, 0.2, 1.2], [-1.6, -0.25, 0.1, 1.2], [0.7, 0.7, -0.2, 1.1], [-0.8, 0.6, 0.2, 1.0]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 18, 14]} />
        <meshStandardMaterial color="#fff6fb" emissive="#ffd1ec" emissiveIntensity={glow} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/* ================================ glass jar ================================ */
/** Glass jar with a cork lid; inside: glowing sparkles (`fill` colours) or a star. open 0..1 lifts the lid. */
export const GlassJar: React.FC<G & { t: number; glow?: number; open?: number; palette?: string[]; star?: string; release?: number }> = ({ t, glow = 1, open = 0, palette = RAINBOW, star, release = 0, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.55, 0]}>
      <cylinderGeometry args={[0.42, 0.42, 1.1, 24, 1, true]} />
      <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.28} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.42, 24]} />
      <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.4} roughness={0.05} />
    </mesh>
    <group position={[open * 0.5, 1.16 + open * 0.9, 0]} rotation={[0, 0, -open * 0.9]}>
      <mesh>
        <cylinderGeometry args={[0.36, 0.33, 0.24, 18]} />
        <meshStandardMaterial color="#b8875a" roughness={0.9} />
      </mesh>
    </group>
    {star ? (
      <group position={[0, 0.6 + release * 1.5, 0]} rotation={[0, Math.sin(t * 1.2) * 0.6, Math.sin(t * 0.8) * 0.15]} scale={0.42}>
        <KidStarMesh color={star} glow={glow} />
      </group>
    ) : (
      Array.from({ length: 22 }).map((_, i) => {
        const r = 0.28 * Math.sqrt(hash(i + 3));
        const a = hash(i) * 6.28 + t * (0.6 + hash(i + 1));
        const up = release * (2 + hash(i + 8) * 6);
        return (
          <mesh key={i} position={[Math.cos(a) * r * (1 + release * 3), 0.2 + hash(i + 2) * 0.8 + Math.sin(t * 2 + i) * 0.05 + up, Math.sin(a) * r * (1 + release * 3)]}>
            <sphereGeometry args={[0.055 + hash(i + 4) * 0.04, 8, 6]} />
            <meshBasicMaterial color={glowCol(palette[i % palette.length], 1.4 * glow + Math.sin(t * 6 + i) * 0.4)} toneMapped={false} />
          </mesh>
        );
      })
    )}
    {glow > 0.05 && <pointLight position={[0, 0.7 + release * 1.5, 0.9]} color={star ?? "#ffd6f0"} intensity={3.5 * glow} distance={7} decay={2} />}
  </group>
);

/* ================================ moon ================================ */
const moonFaceTex = (awake: number) =>
  makeTexture(`cute-moon-${awake > 0.5 ? 1 : 0}`, 512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.42, h * 0.4, 20, w / 2, h / 2, w * 0.55);
    g.addColorStop(0, "#fffbe8");
    g.addColorStop(1, "#f1e2b2");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = `rgba(200,180,130,${0.25 + r() * 0.25})`;
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 6 + r() * 26, 0, Math.PI * 2);
      ctx.fill();
    }
    // face in the middle of the texture (u=0.5 faces +z when the sphere is rotated -PI/2 on y)
    ctx.strokeStyle = "#5b4a32";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    const cx = w * 0.5;
    const cy = h * 0.5;
    if (awake > 0.5) {
      ctx.fillStyle = "#3a2c1c";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + s * 46, cy - 14, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cx, cy + 22, 22, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + s * 46, cy - 20, 16, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      // small sad mouth
      ctx.beginPath();
      ctx.arc(cx, cy + 44, 18, 1.2 * Math.PI, 1.8 * Math.PI);
      ctx.stroke();
      // a tear
      ctx.fillStyle = "#7fc8ff";
      ctx.beginPath();
      ctx.ellipse(cx + 52, cy + 8, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,150,150,0.45)";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + s * 78, cy + 16, 20, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

/** A big cute glowing moon with a face (sad, or smiling when `happy`). Faces +z. */
export const CuteMoon: React.FC<G & { radius?: number; glow?: number; happy?: number; light?: number }> = ({ radius = 4, glow = 1, happy = 0, light = 1, ...g }) => {
  const tex = moonFaceTex(happy);
  return (
    <group {...g}>
      <mesh rotation={[0, -Math.PI / 2, 0]}>
        <sphereGeometry args={[radius, 48, 32]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#fff3c8" emissiveIntensity={0.55 * glow} roughness={0.9} />
      </mesh>
      {[1.12, 1.3, 1.6].map((s, i) => (
        <mesh key={i}>
          <sphereGeometry args={[radius * s, 32, 20]} />
          <meshBasicMaterial color={glowCol("#fff1b8", 1)} transparent opacity={(0.16 - i * 0.045) * glow} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {light > 0 && <pointLight color="#ffe9b0" intensity={60 * light * glow} distance={radius * 9} decay={2} />}
    </group>
  );
};

/* ================================ stars ================================ */
const starShape = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
})();
export const KidStarMesh: React.FC<{ color: string; glow?: number }> = ({ color, glow = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(starShape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
    g.center();
    return g;
  }, []);
  const off = glow < 0.05;
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color={off ? "#2a2a33" : color} emissive={color} emissiveIntensity={off ? 0 : 1.6 * glow} roughness={0.35} metalness={0.1} />
      </mesh>
      {!off && (
        <mesh>
          <sphereGeometry args={[1.5, 20, 14]} />
          <meshBasicMaterial color={glowCol(color, 1)} transparent opacity={0.12 * glow} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};
/** Kid star hanging in the sky with a soft twinkle. glow 0 = dead grey star. */
export const KidStar: React.FC<G & { color: string; glow?: number; t: number; seed?: number }> = ({ color, glow = 1, t, seed = 0, ...g }) => (
  <group {...g}>
    <group rotation={[0, Math.sin(t * 0.7 + seed) * 0.4, Math.sin(t * 0.5 + seed) * 0.15]} scale={1 + Math.sin(t * 3 + seed) * 0.05 * glow}>
      <KidStarMesh color={color} glow={glow} />
    </group>
  </group>
);

/* ================================ toys ================================ */
const fur = (c: string) => <meshStandardMaterial color={c} roughness={0.95} />;
/** Teddy bear (~1.6 tall at scale 1), facing +z. walk = phase for a waddle; bandage shows a plaster + arm sling. */
export const Teddy: React.FC<G & { color?: string; walk?: number; bandage?: boolean; mud?: boolean; wave?: number }> = ({ color = "#b07a4a", walk, bandage, mud, wave = 0, ...g }) => {
  const sw = walk !== undefined ? Math.sin(walk * 8) : 0;
  const light = new THREE.Color(color).lerp(new THREE.Color("#ffe9cf"), 0.45).getStyle();
  return (
    <group {...g}>
      <group rotation={[0, 0, sw * 0.08]} position={[0, Math.abs(sw) * 0.06, 0]}>
        <mesh position={[0, 0.62, 0]} scale={[1, 1.15, 0.9]}>
          <sphereGeometry args={[0.42, 20, 16]} />
          {fur(color)}
        </mesh>
        <mesh position={[0, 0.62, 0.3]} scale={[1, 1.1, 0.5]}>
          <sphereGeometry args={[0.26, 16, 12]} />
          {fur(light)}
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <sphereGeometry args={[0.34, 20, 16]} />
          {fur(color)}
        </mesh>
        <mesh position={[0, 1.18, 0.28]} scale={[1, 0.8, 0.7]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          {fur(light)}
        </mesh>
        <mesh position={[0, 1.22, 0.39]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#1a1210" roughness={0.3} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.27, 1.52, 0]}>
              <sphereGeometry args={[0.12, 12, 10]} />
              {fur(color)}
            </mesh>
            <mesh position={[s * 0.13, 1.32, 0.29]}>
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshStandardMaterial color="#0c0c0c" roughness={0.15} />
            </mesh>
            <mesh position={[s * 0.4, 0.78 + (s > 0 ? wave * 0.35 : 0), 0.05]} rotation={[0, 0, s * (0.9 + (s > 0 ? wave * 1.4 : 0)) + sw * 0.3 * s]}>
              <capsuleGeometry args={[0.1, 0.26, 4, 8]} />
              {fur(color)}
            </mesh>
            <mesh position={[s * 0.2, 0.2, 0.08]} rotation={[sw * 0.5 * s, 0, 0]}>
              <capsuleGeometry args={[0.13, 0.18, 4, 8]} />
              {fur(color)}
            </mesh>
          </group>
        ))}
        {bandage && (
          <>
            <mesh position={[0.12, 1.4, 0.29]} rotation={[0, 0, 0.6]}>
              <boxGeometry args={[0.26, 0.08, 0.02]} />
              <meshStandardMaterial color="#f6d2b0" roughness={0.8} />
            </mesh>
            <mesh position={[-0.4, 0.78, 0.06]} rotation={[0, 0, -0.9]}>
              <cylinderGeometry args={[0.115, 0.115, 0.2, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
          </>
        )}
        {mud && (
          <mesh position={[0.1, 0.5, 0.33]} scale={[1, 0.6, 0.3]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color="#4a3320" roughness={1} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Retro tin robot (~1.5 tall), facing +z. angry tints the eyes red. */
export const ToyRobot: React.FC<G & { walk?: number; angry?: boolean; color?: string; bandage?: boolean }> = ({ walk, angry, color = "#8fb8d6", bandage, ...g }) => {
  const sw = walk !== undefined ? Math.sin(walk * 8) : 0;
  const metal = <meshStandardMaterial color={color} metalness={0.65} roughness={0.32} />;
  const eye = angry ? "#ff3b3b" : "#7dfcff";
  return (
    <group {...g}>
      <group position={[0, Math.abs(sw) * 0.05, 0]}>
        <Box size={[0.75, 0.7, 0.5]} color={color} position={[0, 0.75, 0]} r={0.08} />
        <mesh position={[0, 0.78, 0.26]}>
          <planeGeometry args={[0.4, 0.28]} />
          <meshStandardMaterial color="#ffd23f" emissive="#ff9f1c" emissiveIntensity={0.6} />
        </mesh>
        <Box size={[0.6, 0.48, 0.48]} color={color} position={[0, 1.38, 0]} r={0.08} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.14, 1.42, 0.25]}>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshBasicMaterial color={glowCol(eye, 2.2)} toneMapped={false} />
            </mesh>
            <mesh position={[s * 0.48, 0.78, 0]} rotation={[sw * 0.6 * s, 0, s * 0.15]}>
              <cylinderGeometry args={[0.07, 0.07, 0.55, 8]} />
              {metal}
            </mesh>
            <mesh position={[s * 0.18, 0.2, 0]} rotation={[sw * 0.5 * s, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.1, 0.42, 8]} />
              {metal}
            </mesh>
          </group>
        ))}
        {angry && (
          <mesh position={[0, 1.55, 0.25]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.42, 0.05, 0.02]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        )}
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.25, 6]} />
          {metal}
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshBasicMaterial color={glowCol("#ff4d6d", 2)} toneMapped={false} />
        </mesh>
        {bandage && (
          <mesh position={[0.12, 1.3, 0.25]} rotation={[0, 0, -0.5]}>
            <boxGeometry args={[0.3, 0.08, 0.02]} />
            <meshStandardMaterial color="#f6d2b0" roughness={0.8} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** Rubber duck (~0.8 tall). */
export const RubberDuck: React.FC<G & { walk?: number }> = ({ walk, ...g }) => {
  const sw = walk !== undefined ? Math.sin(walk * 9) : 0;
  return (
    <group {...g}>
      <group rotation={[0, 0, sw * 0.12]}>
        <mesh position={[0, 0.3, 0]} scale={[1, 0.75, 1.25]}>
          <sphereGeometry args={[0.36, 20, 14]} />
          <meshPhysicalMaterial color="#ffd23f" roughness={0.25} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0.66, 0.12]}>
          <sphereGeometry args={[0.22, 18, 14]} />
          <meshPhysicalMaterial color="#ffd23f" roughness={0.25} clearcoat={0.8} />
        </mesh>
        <mesh position={[0, 0.62, 0.36]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.11, 12, 8]} />
          <meshStandardMaterial color="#ff8c1a" roughness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.09, 0.74, 0.29]}>
            <sphereGeometry args={[0.035, 8, 6]} />
            <meshStandardMaterial color="#111" roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Doll-house size hospital bed for toys (~1.4 long), with a white sheet and a red cross flag. */
export const TinyBed: React.FC<G & { sheet?: string }> = ({ sheet = "#ffffff", ...g }) => (
  <group {...g}>
    <Box size={[0.8, 0.12, 1.4]} color="#d9dde3" position={[0, 0.3, 0]} r={0.03} />
    {[[-0.36, -0.66], [0.36, -0.66], [-0.36, 0.66], [0.36, 0.66]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.15, z]}>
        <cylinderGeometry args={[0.025, 0.025, 0.3, 6]} />
        <meshStandardMaterial color="#b0b6bf" metalness={0.6} roughness={0.3} />
      </mesh>
    ))}
    <Box size={[0.78, 0.08, 1.0]} color={sheet} position={[0, 0.4, 0.18]} r={0.03} />
    <Box size={[0.5, 0.1, 0.28]} color="#ffffff" position={[0, 0.42, -0.5]} r={0.05} />
    <Box size={[0.8, 0.4, 0.05]} color="#d9dde3" position={[0, 0.5, -0.7]} r={0.02} />
  </group>
);

/** Red-cross sign glowing softly. */
export const RedCross: React.FC<G & { glow?: number }> = ({ glow = 1, ...g }) => (
  <group {...g}>
    <Box size={[0.9, 0.9, 0.05]} color="#ffffff" r={0.05} />
    <mesh position={[0, 0, 0.04]}>
      <boxGeometry args={[0.6, 0.18, 0.02]} />
      <meshBasicMaterial color={glowCol("#ff3b4d", 1.4 * glow)} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0, 0.04]}>
      <boxGeometry args={[0.18, 0.6, 0.02]} />
      <meshBasicMaterial color={glowCol("#ff3b4d", 1.4 * glow)} toneMapped={false} />
    </mesh>
  </group>
);

/* ================================ magic door + key ================================ */
/** A door set into a wall (wall plane at z = 0, facing +z). Rainbow light leaks from the cracks (`glow`) and
 *  floods out when `open` 0..1 swings it inward. */
export const MagicDoor: React.FC<G & { t: number; glow?: number; open?: number; shafts?: boolean; color?: string }> = ({ t, glow = 1, open = 0, shafts = true, color, ...g }) => {
  const hue = (t * 0.25) % 1;
  const c = color ? new THREE.Color(color) : new THREE.Color().setHSL(hue, 0.9, 0.6);
  const c2 = new THREE.Color().setHSL((hue + 0.33) % 1, 0.9, 0.6);
  const lightC = `#${c.getHexString()}`;
  return (
    <group {...g}>
      {/* rainbow light plane behind */}
      <mesh position={[0, 2.7, -0.08]}>
        <planeGeometry args={[2.7, 5.4]} />
        <meshBasicMaterial color={c.clone().multiplyScalar(0.5 + glow * 1.3)} toneMapped={false} />
      </mesh>
      {/* frame */}
      <Box size={[0.35, 5.9, 0.4]} color="#f4d9a8" position={[-1.45, 2.95, 0.05]} r={0.06} />
      <Box size={[0.35, 5.9, 0.4]} color="#f4d9a8" position={[1.45, 2.95, 0.05]} r={0.06} />
      <Box size={[3.25, 0.4, 0.4]} color="#f4d9a8" position={[0, 5.85, 0.05]} r={0.06} />
      {/* door leaf, hinged left, swings inward */}
      <group position={[-1.25, 0, -0.02]} rotation={[0, open * 1.7, 0]}>
        <Box size={[2.5, 5.5, 0.18]} color="#7a4fd6" position={[1.25, 2.75, 0]} r={0.05} map={woodTex("#8a5fe0", [1, 2])} />
        <mesh position={[2.2, 2.7, 0.12]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color="#ffd23f" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* glowing star window */}
        <mesh position={[1.25, 4.3, 0.1]} scale={0.35}>
          <circleGeometry args={[1, 5]} />
          <meshBasicMaterial color={c2.clone().multiplyScalar(0.8 + glow * 1.5)} toneMapped={false} />
        </mesh>
      </group>
      {/* crack glow lines */}
      {open < 0.05 &&
        [[0, 0.03, 2.6, 0.04], [-1.27, 2.75, 0.04, 5.4], [1.27, 2.75, 0.04, 5.4], [0, 5.5, 2.5, 0.04]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.09]}>
            <planeGeometry args={[w + 0.06, h + 0.06]} />
            <meshBasicMaterial color={c.clone().multiplyScalar(1 + glow * 3)} toneMapped={false} />
          </mesh>
        ))}
      {glow > 0.05 && <pointLight position={[0, 2.8, 1.2]} color={lightC} intensity={(12 + open * 30) * glow} distance={16} decay={2} />}
      {shafts && glow > 0.05 && <Shaft from={[0, 2.8, 0.2]} to={[0, 0, 7]} width={2.6 + open * 2} color={lightC} opacity={(0.06 + open * 0.12) * glow} />}
    </group>
  );
};

/** Golden key with a name tag. */
export const GoldenKey: React.FC<G & { glow?: number; tag?: string }> = ({ glow = 1, tag, ...g }) => {
  const tagTex = useMemo(
    () =>
      tag
        ? makeTexture(`keytag-${tag}`, 256, 128, (ctx, w, h) => {
            ctx.fillStyle = "#fff4dc";
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = "#3a2a10";
            ctx.font = "bold 64px 'Luckiest Guy', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(tag, w / 2, h / 2 + 4);
          })
        : null,
    [tag],
  );
  const gold = <meshStandardMaterial color="#ffc531" metalness={0.95} roughness={0.18} emissive="#ff9f1c" emissiveIntensity={0.3 * glow} />;
  return (
    <group {...g}>
      <mesh position={[0, 0.5, 0]}>
        <torusGeometry args={[0.28, 0.08, 10, 24]} />
        {gold}
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 1.0, 10]} />
        {gold}
      </mesh>
      <mesh position={[0.12, -0.5, 0]}>
        <boxGeometry args={[0.22, 0.1, 0.08]} />
        {gold}
      </mesh>
      <mesh position={[0.1, -0.3, 0]}>
        <boxGeometry args={[0.16, 0.08, 0.08]} />
        {gold}
      </mesh>
      {tagTex && (
        <group position={[0.55, 0.62, 0.02]} rotation={[0, 0, -0.25]}>
          <mesh>
            <planeGeometry args={[0.8, 0.4]} />
            <meshStandardMaterial map={tagTex} roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
      {glow > 0.05 && (
        <mesh>
          <sphereGeometry args={[0.9, 16, 12]} />
          <meshBasicMaterial color={glowCol("#ffd76a", 1)} transparent opacity={0.12 * glow} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {glow > 0.05 && <pointLight color="#ffd27a" intensity={4 * glow} distance={5} decay={2} />}
    </group>
  );
};

/* ================================ sets ================================ */
export const kidWallTex = () =>
  makeTexture("kid-wall-stars", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3d4f8a";
    ctx.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = ["#ffd23f", "#ffffff", "#9fd8ff"][i % 3];
      const x = r() * w;
      const y = r() * h;
      const s = 4 + r() * 6;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const rr = k % 2 ? s * 0.45 : s;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.fill();
    }
  }, { repeat: [5, 3] });

/** Cosy kid bedroom at night: star wallpaper, bed against the back-left, nightstand lamp (`lamp`), a moonlit
 *  window back-right, rug, and a door on the right wall (z ≈ 2). Room x ±10, back wall z = -9. */
export const NightKidRoom: React.FC<{ children?: React.ReactNode; lamp?: number; moon?: number; bed?: boolean; quilt?: [string, string]; blanket?: number; door?: number; hall?: number }> = ({ children, lamp = 1, moon = 1, bed = true, quilt = ["#ff8fab", "#ffd6e0"], blanket = 0.7, door = 0, hall = 0 }) => (
  <MoodRoom w={20} d={18} h={10} floor={woodTex("#a0703f", [4, 6])} wall={kidWallTex()} fill={0.1} fillSky="#5a6ea8" env={0.15} ceiling="#3a3f60" trim="#e8dcc8">
    {bed && <Bed position={[-5, 0, -4.6]} quilt={quilt} blanket={blanket} />}
    <Nightstand position={[-1.6, 0, -8]} />
    <group position={[-1.6, 2.4, -8]}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.1, 0.25, 1, 10]} />
        <meshStandardMaterial color="#e8dcc8" />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <coneGeometry args={[0.6, 0.7, 16, 1, true]} />
        <meshStandardMaterial color="#ffd89a" emissive="#ffb04a" emissiveIntensity={1.2 * lamp} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 1.1, 0.4]} color="#ffb766" intensity={26 * lamp} distance={16} decay={2} castShadow />
    </group>
    <BackWindow position={[5, 5.6, -8.95]} sky={nightSkyTex()} glow={0.7 * moon + 0.2} trim="#e8dcc8" />
    <Spot pos={[5, 7, -8]} target={[1, 0, 2]} color="#7fa2ff" intensity={130 * moon} angle={0.6} penumbra={1} shadow={false} />
    <Shaft from={[5, 6.8, -8.6]} to={[2, 0, 0]} width={3.4} color="#8fb0ff" opacity={0.07 * moon} />
    <Rug position={[1, 0.02, -1]} color="#5e60ce" />
    <group position={[9.9, 0, 2]} rotation={[0, -Math.PI / 2, 0]}>
      <Box size={[3.2, 5.6, 0.3]} color="#e8dcc8" position={[0, 2.8, -0.05]} />
      <mesh position={[0, 2.6, 0.0]}>
        <planeGeometry args={[2.5, 5.2]} />
        <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.05 + hall * 1.6)} toneMapped={false} />
      </mesh>
      <group position={[-1.25, 0, 0.05]} rotation={[0, -door * 1.3, 0]}>
        <Box size={[2.5, 5.2, 0.18]} color="#c4935f" position={[1.25, 2.6, 0]} map={woodTex("#c4935f", [1, 1])} />
      </group>
      {hall > 0.02 && <pointLight position={[0, 3, 1.5]} color="#ffcf8a" intensity={30 * hall * door} distance={14} decay={2} />}
      {hall > 0.02 && door > 0.05 && <Shaft from={[0, 2.8, 0.2]} to={[0, 0, 7]} width={1.8 + door} color="#ffd9a0" opacity={0.1 * hall * door} />}
    </group>
    {children}
  </MoodRoom>
);

/** Night hill above the town: big grassy dome, town lights below, stars, fireflies. Hill top at (0, 0, 0). */
export const NightHill: React.FC<{ children?: React.ReactNode; t: number; warm?: number }> = ({ children, t, warm = 0 }) => (
  <group>
    <Sky top="#060a24" bottom={warm > 0.5 ? "#6a4a9a" : "#2a3d78"} fog={[60, 220]} />
    <Reflections intensity={0.15} />
    <hemisphereLight args={["#6b7fd6", "#14182a", 0.6]} />
    <directionalLight position={[-20, 30, -40]} intensity={1.0} color="#b6c4ff" />
    <NightStars />
    <mesh position={[0, -60, 0]} receiveShadow>
      <sphereGeometry args={[60, 64, 32]} />
      <meshStandardMaterial map={grassTex([30, 30])} color="#4f7a5a" roughness={0.95} />
    </mesh>
    {/* a lone tree on the hilltop */}
    <group position={[-5, -0.2, -2]}>
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[0.25, 0.4, 4, 8]} />
        <meshStandardMaterial color="#4a3426" roughness={0.9} />
      </mesh>
      {[[0, 4.6, 0, 2], [1.2, 4, 0.4, 1.4], [-1.1, 4.1, -0.2, 1.5]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 14, 12]} />
          <meshStandardMaterial color="#2f5a3f" roughness={0.9} />
        </mesh>
      ))}
    </group>
    {/* town far below */}
    {Array.from({ length: 10 }).map((_, i) => (
      <HouseHD key={i} position={[-60 + i * 13, -26, -70 - hash(i) * 20]} wall={["#ffc8dd", "#bde0fe", "#cdeac0", "#fff1a8"][i % 4]} roof={["#c9184a", "#3a5a9b", "#2d6a4f", "#e07a00"][i % 4]} lit garage={false} />
    ))}
    {Array.from({ length: 60 }).map((_, i) => (
      <mesh key={`l${i}`} position={[(hash(i) - 0.5) * 140, -24 + hash(i + 3) * 4, -60 - hash(i + 5) * 40]}>
        <sphereGeometry args={[0.25, 6, 4]} />
        <meshBasicMaterial color={glowCol(i % 3 ? "#ffcf7a" : "#ff9fd0", 2.2)} toneMapped={false} />
      </mesh>
    ))}
    {Array.from({ length: 36 }).map((_, i) => (
      <mesh key={`f${i}`} position={[(hash(i + 9) - 0.5) * 20 + Math.sin(t * 0.7 + i) * 0.6, 0.6 + hash(i + 2) * 4 + Math.sin(t * 1.1 + i) * 0.3, 4 - hash(i + 5) * 16]}>
        <sphereGeometry args={[0.05, 6, 4]} />
        <meshBasicMaterial color={glowCol("#fff3a0", 1.5 + Math.sin(t * 5 + i * 3) * 1.2)} toneMapped={false} />
      </mesh>
    ))}
    {children}
  </group>
);
