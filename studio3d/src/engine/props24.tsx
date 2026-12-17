// "Soulmate distance" kit: the glowing distance tag that floats over every head, and the twin bedrooms
// (two houses, two kids' rooms sharing one wall) with knock ripples, a wardrobe and curtains.
import React from "react";
import * as THREE from "three";
import { Billboard, RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { Reflections, Sky } from "./Stage";
import { Box, PictureFrame } from "./props";
import { Bed, Nightstand, Rug } from "./props2";
import { Heart3D } from "./props11";
import { kidWallTex } from "./props21";
import { BackWindow, nightSkyTex } from "./sets4";
import { Practical, Shaft, Spot } from "./Polish";
import { makeTexture, rng, woodTex } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
export type SoulKind = "dark" | "pink" | "red" | "gold";

const KIND: Record<SoulKind, { bg: string; edge: string; glow: string; text: string }> = {
  dark: { bg: "rgba(14,16,30,0.94)", edge: "#9fb4ff", glow: "#8fb0ff", text: "#ffffff" },
  pink: { bg: "rgba(255,72,150,0.96)", edge: "#ffd1e6", glow: "#ff5fa2", text: "#ffffff" },
  red: { bg: "rgba(200,20,40,0.96)", edge: "#ffb3b3", glow: "#ff3b3b", text: "#ffffff" },
  gold: { bg: "rgba(255,190,40,0.96)", edge: "#fff1b8", glow: "#ffc531", text: "#3a2200" },
};

const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 1.0, y - s * 0.35, x - s * 0.45, y - s * 1.05, x, y - s * 0.5);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s * 1.0, y - s * 0.35, x, y + s * 0.35);
  ctx.fill();
};

const soulTex = (text: string, kind: SoulKind) =>
  makeTexture(`soultag-${kind}-${text}`, 768, 288, (ctx, w, h) => {
    const k = KIND[kind];
    const r = h / 2 - 10;
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, r);
    ctx.fillStyle = k.bg;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = k.edge;
    ctx.stroke();
    // inner gloss
    const g = ctx.createLinearGradient(0, 8, 0, h * 0.55);
    g.addColorStop(0, "rgba(255,255,255,0.28)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath();
    ctx.roundRect(24, 20, w - 48, h * 0.42, r * 0.8);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.fillStyle = kind === "dark" ? "#ff5fa2" : "#ffffff";
    drawHeart(ctx, 118, h / 2 + 18, 58);
    ctx.fillStyle = k.text;
    ctx.font = `${text.length > 7 ? 104 : 128}px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2 + 52, h / 2 + 12);
  });

const haloTex = () =>
  makeTexture("soul-halo", 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.45, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

/** Format a distance in metres the way the tags show it. */
export const fmtDist = (mtr: number) => {
  if (mtr <= 0.004) return "0 m";
  if (mtr < 1) return `${Math.round(mtr * 100)} cm`;
  if (mtr < 1000) return `${Math.round(mtr)} m`;
  const km = mtr / 1000;
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km).toLocaleString("en-US")} km`;
};

/** The floating distance tag (always faces the camera). `pop` 0..1 scales it in, `flicker` glitches it,
 *  `arrow` (radians, screen plane) adds a little pointer under it. */
export const SoulTag: React.FC<G & { text: string; kind?: SoulKind; t?: number; size?: number; pop?: number; flicker?: number; glow?: number; light?: boolean; arrow?: number; hearts?: boolean }> = ({
  text,
  kind = "dark",
  t = 0,
  size = 1,
  pop = 1,
  flicker = 0,
  glow = 1,
  light = true,
  arrow,
  hearts = false,
  position,
  scale,
}) => {
  if (pop <= 0.001) return null;
  const k = KIND[kind];
  const fl = flicker > 0 ? (Math.sin(t * 57) * Math.sin(t * 21.3) > 0.4 - flicker * 0.7 ? 0.35 : 1) : 1;
  const e = (1.05 + 0.06 * Math.sin(t * 4)) * glow * fl;
  const W = 1.7 * size;
  const H = W * (288 / 768);
  const bob = Math.sin(t * 2.1) * 0.05 * size;
  return (
    <group position={position} scale={scale}>
      <Billboard>
        <group position={[0, bob, 0]} scale={pop}>
          <RoundedBox args={[W * 0.97, H * 0.9, 0.06 * size]} radius={H * 0.4} smoothness={4} position={[0, 0, -0.04 * size]}>
            <meshPhysicalMaterial color={kind === "dark" ? "#1a1f3a" : k.glow} metalness={0.3} roughness={0.15} clearcoat={1} transparent opacity={0.85} />
          </RoundedBox>
          <mesh>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial map={soulTex(text, kind)} transparent alphaTest={0.04} color={new THREE.Color(e, e, e)} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, -0.1 * size]}>
            <planeGeometry args={[W * 1.45, H * 2.0]} />
            <meshBasicMaterial map={haloTex()} color={new THREE.Color(k.glow).multiplyScalar(0.5 * glow * fl)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
          {arrow !== undefined && (
            <group rotation={[0, 0, arrow]} position={[0, -H * 0.5, 0]}>
              <mesh position={[0, -H * 0.55, 0]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.16 * size, 0.34 * size, 3]} />
                <meshBasicMaterial color={new THREE.Color(k.glow).multiplyScalar(1.6)} toneMapped={false} />
              </mesh>
            </group>
          )}
          {hearts &&
            [0, 1, 2].map((i) => {
              const ph = (t * 0.7 + i / 3) % 1;
              return (
                <Heart3D key={i} color="#ff5fa2" glow={1.8} position={[(i - 1) * W * 0.32 + Math.sin(t * 3 + i) * 0.08, H * 0.6 + ph * 0.9 * size, 0.05]} rotation={[0, 0, Math.PI]} scale={0.16 * size * (1 - ph) + 0.03} />
              );
            })}
        </group>
      </Billboard>
      {light && <pointLight position={[0, -0.25 * size, 0.5 * size]} color={k.glow} intensity={2.4 * glow * fl * pop} distance={3.4 * size} decay={2} />}
    </group>
  );
};

/* ================================ twin rooms ================================ */
const heartWallTex = () =>
  makeTexture("soul-heart-wall", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a3f73";
    ctx.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = ["#ff8fc4", "#ffd1e6", "#ffcf5c"][i % 3];
      drawHeart(ctx, r() * w, r() * h, 6 + r() * 6);
    }
  }, { repeat: [4, 3] });

const posterTex = (kind: "rocket" | "unicorn") =>
  makeTexture(`soul-poster-${kind}`, 256, 340, (ctx, w, h) => {
    ctx.fillStyle = kind === "rocket" ? "#1b2a5a" : "#ffd6f0";
    ctx.fillRect(0, 0, w, h);
    if (kind === "rocket") {
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % w, (i * 53) % h, 3, 3);
      ctx.fillStyle = "#e63946";
      ctx.beginPath();
      ctx.moveTo(w / 2, 50);
      ctx.lineTo(w / 2 + 40, 160);
      ctx.lineTo(w / 2 + 40, 250);
      ctx.lineTo(w / 2 - 40, 250);
      ctx.lineTo(w / 2 - 40, 160);
      ctx.fill();
      ctx.fillStyle = "#9fd8ff";
      ctx.beginPath();
      ctx.arc(w / 2, 170, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffb703";
      ctx.beginPath();
      ctx.moveTo(w / 2 - 30, 250);
      ctx.lineTo(w / 2, 320);
      ctx.lineTo(w / 2 + 30, 250);
      ctx.fill();
    } else {
      ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#6a4c93"].forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(w / 2, 250, 150 - i * 14, Math.PI, 0);
        ctx.stroke();
      });
      ctx.fillStyle = "#ff5fa2";
      drawHeart(ctx, w / 2, 150, 60);
    }
  });

const WallPlane: React.FC<{ size: [number, number]; map?: THREE.Texture; color?: string; position: V3; rotation?: V3 }> = ({ size, map, color = "#ffffff", position, rotation }) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map} color={color} roughness={0.85} />
  </mesh>
);

/** Wardrobe against a wall (faces +z locally). open 0..1 swings both doors. */
export const Wardrobe: React.FC<G & { open?: number; color?: string }> = ({ open = 0, color = "#c4935f", ...g }) => (
  <group {...g}>
    <Box size={[3.6, 6.4, 1.8]} map={woodTex(color, [1, 2])} position={[0, 3.2, 0]} r={0.08} />
    <Box size={[3.3, 5.9, 0.1]} color="#3a2a1e" position={[0, 3.25, 0.86]} />
    {/* rail + clothes */}
    <mesh position={[0, 5.6, 0.3]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 3.1, 8]} />
      <meshStandardMaterial color="#c9ccd1" metalness={0.8} roughness={0.3} />
    </mesh>
    {["#ffd23f", "#06d6a0", "#ef476f", "#118ab2", "#ffffff"].map((c, i) => (
      <Box key={i} size={[0.5, 2.4, 1.1]} color={c} position={[-1.1 + i * 0.55, 4.3, 0.3]} r={0.12} />
    ))}
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.75, 0, 0.92]} rotation={[0, s * open * 1.9, 0]}>
        <Box size={[1.72, 6.1, 0.14]} map={woodTex(color, [1, 2])} position={[-s * 0.86, 3.25, 0]} r={0.05} />
        <mesh position={[-s * 1.5, 3.4, 0.1]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#e8c070" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
    ))}
  </group>
);

/** Curtains in front of a back-wall window. open 0..1 slides them apart. */
export const Curtains: React.FC<G & { open?: number; color?: string; w?: number; h?: number }> = ({ open = 0, color = "#5e60ce", w = 5.4, h = 5.2, ...g }) => (
  <group {...g}>
    <mesh position={[0, h / 2 + 0.25, 0.15]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.06, w + 0.8, 8]} />
      <meshStandardMaterial color="#d9c49a" metalness={0.6} roughness={0.35} />
    </mesh>
    {[-1, 1].map((s) => {
      const cw = (w / 2) * (1 - open * 0.7);
      const x = s * (w / 2 - cw / 2 + open * 0.15);
      return (
        <group key={s} position={[x, 0, 0.2]}>
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh key={i} position={[(i - 2) * (cw / 5), 0, Math.sin(i * 1.7) * 0.06]} castShadow>
              <cylinderGeometry args={[cw / 9, cw / 9, h, 10]} />
              <meshStandardMaterial color={color} roughness={0.9} />
            </mesh>
          ))}
        </group>
      );
    })}
  </group>
);

/** Ripples + dust on the shared wall where someone knocks. Wall plane is x = const, ripple faces ±x. */
export const KnockRipple: React.FC<{ t: number; position: V3; side?: 1 | -1; color?: string }> = ({ t, position, side = -1, color = "#ffd27a" }) => {
  if (t < 0 || t > 1.1) return null;
  const k = t / 1.1;
  return (
    <group position={position} rotation={[0, (side * Math.PI) / 2, 0]}>
      {[0, 0.18].map((d, i) => {
        const kk = Math.max(0, (t - d) / 0.9);
        if (kk <= 0 || kk > 1) return null;
        return (
          <mesh key={i} position={[0, 0, 0.03 + i * 0.01]}>
            <ringGeometry args={[0.2 + kk * 1.6, 0.32 + kk * 1.7, 40]} />
            <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2.2 * (1 - kk))} transparent opacity={1 - kk} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = i * 2.4;
        return (
          <mesh key={i} position={[Math.cos(a) * (0.3 + k * 0.6), Math.sin(a) * 0.3 - k * k * 2.2, 0.2 + k * 0.6]} scale={0.05 * (1 - k) + 0.01}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#e8dcc8" flatShading />
          </mesh>
        );
      })}
      <pointLight position={[0, 0, 0.6]} color={color} intensity={6 * (1 - k)} distance={5} decay={2} />
    </group>
  );
};

export const TWIN = { W: 12, D: 16, H: 9, BACK: -8 } as const;
/** narrator's bed (left room, head against the shared wall at x = 0) and the girl's bed (right room) */
export const BED_L: V3 = [-4.4, 0, -3.6];
export const BED_R: V3 = [4.4, 0, -3.6];

/** Two kids' rooms side by side, sharing the wall at x = 0. Left: star wallpaper; right: hearts.
 *  `cut` 0..1 lifts the ceilings away and lights the cut edges for the dollhouse reveal. */
export const TwinRooms: React.FC<{ children?: React.ReactNode; lampL?: number; lampR?: number; moon?: number; cut?: number; wardrobe?: number; curtains?: number; showRight?: boolean }> = ({
  children,
  lampL = 0,
  lampR = 0,
  moon = 1,
  cut = 0,
  wardrobe = 0,
  curtains = 0,
  showRight = true,
}) => {
  const { W, D, H, BACK } = TWIN;
  const zc = BACK + D / 2;
  return (
    <group>
      <Sky top="#060a24" bottom="#1c2550" />
      <Reflections intensity={0.12 + 0.1 * lampL} />
      <hemisphereLight args={["#5a6ea8", "#2a2030", 0.14 + 0.1 * Math.max(lampL, lampR)]} />
      {/* floors */}
      <WallPlane size={[W, D]} map={woodTex("#a0703f", [3, 4])} position={[-W / 2, 0.001, zc]} rotation={[-Math.PI / 2, 0, 0]} />
      <WallPlane size={[W, D]} map={woodTex("#b98a5c", [3, 4])} position={[W / 2, 0.001, zc]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* back walls */}
      <WallPlane size={[W, H]} map={kidWallTex()} position={[-W / 2, H / 2, BACK]} />
      <WallPlane size={[W, H]} map={heartWallTex()} position={[W / 2, H / 2, BACK]} />
      {/* outer walls */}
      <WallPlane size={[D, H]} map={kidWallTex()} position={[-W, H / 2, zc]} rotation={[0, Math.PI / 2, 0]} />
      <WallPlane size={[D, H]} map={heartWallTex()} position={[W, H / 2, zc]} rotation={[0, -Math.PI / 2, 0]} />
      {/* the shared wall: a thick partition with each room's paper on its face and a pale cut edge */}
      <Box size={[0.6, H, D]} color="#e8dcc8" position={[0, H / 2, zc]} r={0.02} />
      <WallPlane size={[D, H]} map={kidWallTex()} position={[-0.31, H / 2, zc]} rotation={[0, -Math.PI / 2, 0]} />
      <WallPlane size={[D, H]} map={heartWallTex()} position={[0.31, H / 2, zc]} rotation={[0, Math.PI / 2, 0]} />
      {/* dollhouse cut edges (front) */}
      {cut > 0.01 && (
        <group>
          {[-W, W].map((x) => (
            <Box key={x} size={[0.6, H, 0.6]} color="#f4eee2" position={[x, H / 2, BACK + D]} />
          ))}
          <Box size={[W * 2 + 0.6, 0.6, 0.6]} color="#f4eee2" position={[0, -0.3, BACK + D]} />
          <Box size={[0.6, H, 0.6]} color="#f4eee2" position={[0, H / 2, BACK + D]} />
          {/* roof outline above the two rooms */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * W * 0.5, H + 2.4, BACK + D / 2]} rotation={[0, 0, s * -0.38]}>
              <boxGeometry args={[W * 1.1, 0.35, D + 0.4]} />
              <meshStandardMaterial color={s < 0 ? "#3a86ff" : "#ff5fa2"} roughness={0.6} />
            </mesh>
          ))}
        </group>
      )}
      {/* ceilings */}
      {cut < 0.5 && <WallPlane size={[W * 2, D]} color="#3a3f60" position={[0, H, zc]} rotation={[Math.PI / 2, 0, 0]} />}
      {/* skirting */}
      <Box size={[W * 2, 0.45, 0.14]} color="#e8dcc8" position={[0, 0.22, BACK + 0.07]} />
      {/* left room */}
      <Bed position={BED_L} rotation={[0, -Math.PI / 2, 0]} quilt={["#3a86ff", "#9fd8ff"]} blanket={0.75} />
      <Nightstand position={[-1.6, 0, -7.2]} />
      <group position={[-1.6, 2.4, -7.2]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.1, 0.25, 1, 10]} />
          <meshStandardMaterial color="#e8dcc8" />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <coneGeometry args={[0.6, 0.7, 16, 1, true]} />
          <meshStandardMaterial color="#ffd89a" emissive="#ffb04a" emissiveIntensity={0.15 + 1.2 * lampL} side={THREE.DoubleSide} />
        </mesh>
        {lampL > 0.02 && <pointLight position={[0, 1.1, 0.6]} color="#ffb766" intensity={24 * lampL} distance={15} decay={2} castShadow />}
      </group>
      <BackWindow position={[-7.2, 5.2, BACK + 0.05]} sky={nightSkyTex()} glow={0.7 * moon + 0.2} trim="#e8dcc8" />
      <Curtains position={[-7.2, 5.0, BACK + 0.1]} open={curtains} color="#5e60ce" />
      <Wardrobe position={[-W + 1.0, 0, 0.5]} rotation={[0, Math.PI / 2, 0]} open={wardrobe} />
      <Rug position={[-5.5, 0.02, 2.5]} color="#5e60ce" />
      <mesh position={[-10.4, 5.6, -7.95]}>
        <planeGeometry args={[1.8, 2.4]} />
        <meshStandardMaterial map={posterTex("rocket")} />
      </mesh>
      <Spot pos={[-7.2, 7, BACK + 0.8]} target={[-4, 0, 1]} color="#7fa2ff" intensity={110 * moon} angle={0.6} penumbra={1} shadow={false} />
      <Shaft from={[-7.2, 6.6, BACK + 0.4]} to={[-4.6, 0, 1]} width={3.2} color="#8fb0ff" opacity={0.06 * moon} />
      {/* right room */}
      {showRight && (
        <group>
          <Bed position={BED_R} rotation={[0, Math.PI / 2, 0]} quilt={["#ff5fa2", "#ffd6e0"]} blanket={0.75} />
          <Nightstand position={[1.6, 0, -7.2]} />
          <group position={[1.6, 2.4, -7.2]}>
            <mesh position={[0, 1.25, 0]}>
              <sphereGeometry args={[0.5, 16, 12]} />
              <meshStandardMaterial color="#ffd1e6" emissive="#ff8fc4" emissiveIntensity={0.15 + 1.4 * lampR} />
            </mesh>
            {lampR > 0.02 && <pointLight position={[0, 1.2, 0.6]} color="#ff9fcc" intensity={22 * lampR} distance={15} decay={2} />}
          </group>
          <BackWindow position={[7.2, 5.2, BACK + 0.05]} sky={nightSkyTex()} glow={0.7 * moon + 0.2} trim="#f6e6ee" />
          <Curtains position={[7.2, 5.0, BACK + 0.1]} open={0.6} color="#ff8fc4" />
          <Rug position={[5.5, 0.02, 2.5]} color="#ff8fab" />
          <mesh position={[10.4, 5.6, -7.95]}>
            <planeGeometry args={[1.8, 2.4]} />
            <meshStandardMaterial map={posterTex("unicorn")} />
          </mesh>
          <PictureFrame position={[9.6, 3.4, -7.9]} color="#ffcf5c" />
          <Spot pos={[7.2, 7, BACK + 0.8]} target={[4, 0, 1]} color="#7fa2ff" intensity={110 * moon} angle={0.6} penumbra={1} shadow={false} />
        </group>
      )}
      <Practical position={[-1.6, 3.65, -7.2]} color="#ffc277" intensity={0} r={0.01} />
      {children}
    </group>
  );
};
