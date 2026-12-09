// "Price tag" props: holographic price tags (glowing, bloom-ready), a sunny school cafeteria
// (window wall + blinds, serving line with heat lamps, long tables), lunch trays, diapers,
// a changing table, coins.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box, Cyl } from "./props";
import { makeTexture, paintTex, tilesTex } from "./textures";
import { LeftWindowWall, MoodRoom, SunKey, Blinds, WIN_Z, daySkyTex } from "./sets4";
import { Practical, Shaft } from "./Polish";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

/* ------------------------------ price tag ------------------------------ */
export type TagKind = "gold" | "green" | "red" | "rainbow" | "sold" | "blue";
const TAG: Record<TagKind, { a: string; b: string; ink: string; glow: string; rim: string }> = {
  gold: { a: "#fff1b8", b: "#ffc53d", ink: "#5a3a00", glow: "#ffcf5a", rim: "#e0a526" },
  green: { a: "#e4ffd8", b: "#6ee05a", ink: "#0d3b12", glow: "#7dff8a", rim: "#3faa3a" },
  red: { a: "#ffd6d6", b: "#ff4d4d", ink: "#4a0000", glow: "#ff5a5a", rim: "#c42020" },
  rainbow: { a: "#ffffff", b: "#ffffff", ink: "#ffffff", glow: "#ffd1ff", rim: "#ff7ad9" },
  sold: { a: "#ffe3e3", b: "#ff6b6b", ink: "#ffffff", glow: "#ff7a7a", rim: "#b81d1d" },
  blue: { a: "#dff2ff", b: "#5ab8ff", ink: "#05264a", glow: "#7fd0ff", rim: "#2a7fd0" },
};

const tagTex = (text: string, kind: TagKind, sub = "") =>
  makeTexture(`ptag-${kind}-${text}-${sub}`, 768, 320, (ctx, w, h) => {
    const c = TAG[kind];
    const r = 70;
    ctx.clearRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(w - r, 0);
    ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r);
    ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h);
    ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    let g: CanvasGradient;
    if (kind === "rainbow") {
      g = ctx.createLinearGradient(0, 0, w, h);
      ["#ff6b6b", "#ffd93d", "#6bff95", "#5ad1ff", "#b46bff", "#ff6bd8"].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col));
    } else {
      g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, c.a);
      g.addColorStop(1, c.b);
    }
    ctx.fillStyle = g;
    ctx.fill();
    // inner border
    ctx.lineWidth = 12;
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.stroke();
    // glossy top band
    ctx.save();
    ctx.clip();
    const gl = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    gl.addColorStop(0, "rgba(255,255,255,0.55)");
    gl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.restore();
    // hole
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(w / 2, 34, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // text, auto-fit
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = sub ? 150 : 170;
    ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    while (ctx.measureText(text).width > w - 90 && size > 40) {
      size -= 6;
      ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    }
    const ty = sub ? h * 0.47 : h * 0.6;
    ctx.lineWidth = size * 0.12;
    ctx.strokeStyle = kind === "sold" || kind === "rainbow" ? "rgba(60,0,40,0.9)" : "rgba(255,255,255,0.9)";
    ctx.strokeText(text, w / 2, ty);
    ctx.fillStyle = c.ink;
    ctx.fillText(text, w / 2, ty);
    if (sub) {
      ctx.font = `56px "Luckiest Guy", sans-serif`;
      ctx.fillStyle = c.ink;
      ctx.fillText(sub, w / 2, h * 0.82);
    }
  });

const SALE = () =>
  makeTexture("ptag-sale", 256, 256, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.25);
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 ? 100 : 124;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d61f1f";
    ctx.font = `64px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SALE!", 0, 6);
  });

/** Holographic price tag floating above a head. `glow` scales the emissive (bloom), `flicker` 0..1 glitches it. */
export const PriceTag: React.FC<G & { text: string; kind?: TagKind; sub?: string; t?: number; glow?: number; flicker?: number; sale?: boolean; light?: boolean; size?: number }> = ({
  text,
  kind = "green",
  sub = "",
  t = 0,
  glow = 1,
  flicker = 0,
  sale = false,
  light = true,
  size = 1,
  position,
  rotation,
  scale,
}) => {
  const c = TAG[kind];
  const fl = flicker > 0 ? (Math.sin(t * 61) * Math.sin(t * 23.7) > 0.3 - flicker * 0.6 ? 0.35 : 1) : 1;
  const e = Math.min(1.25, (kind === "rainbow" ? 0.92 : 1.12) + 0.08 * Math.sin(t * 5)) * Math.min(glow, 1.15) * fl;
  const W = 2.2 * size;
  const H = W * (320 / 768);
  const bob = Math.sin(t * 2.2) * 0.07;
  const sway = Math.sin(t * 1.7) * 0.06;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, bob, 0]} rotation={[0, sway, Math.sin(t * 1.3) * 0.04]}>
        {/* string up to a little ring */}
        <mesh position={[0, H / 2 + 0.22 * size, 0]}>
          <cylinderGeometry args={[0.012 * size, 0.012 * size, 0.44 * size, 6]} />
          <meshBasicMaterial color={new THREE.Color(c.glow).multiplyScalar(1.4 * glow)} toneMapped={false} />
        </mesh>
        <mesh position={[0, H / 2 + 0.45 * size, 0]}>
          <torusGeometry args={[0.07 * size, 0.018 * size, 8, 20]} />
          <meshStandardMaterial color={c.rim} metalness={0.9} roughness={0.25} />
        </mesh>
        {/* thick card: a glass body with the printed face on both sides */}
        <mesh>
          <boxGeometry args={[W * 0.985, H * 0.965, 0.05 * size]} />
          <meshPhysicalMaterial color={c.rim} metalness={0.6} roughness={0.25} clearcoat={1} transparent opacity={0.55} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, 0, s * 0.028 * size]} rotation={[0, s < 0 ? Math.PI : 0, 0]}>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial map={tagTex(text, kind, sub)} transparent alphaTest={0.05} color={new THREE.Color(e, e, e)} toneMapped={false} />
          </mesh>
        ))}
        {/* halo */}
        <mesh position={[0, 0, -0.06 * size]}>
          <planeGeometry args={[W * 1.35, H * 1.6]} />
          <meshBasicMaterial map={haloTex()} color={new THREE.Color(c.glow).multiplyScalar(0.55 * glow * fl)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        {sale && (
          <mesh position={[W * 0.42, H * 0.42, 0.05 * size]} rotation={[0, 0, 0.2]}>
            <planeGeometry args={[0.8 * size, 0.8 * size]} />
            <meshBasicMaterial map={SALE()} transparent alphaTest={0.05} toneMapped={false} color={new THREE.Color(1.15, 1.15, 1.15)} />
          </mesh>
        )}
        {light && <pointLight position={[0, -0.2, 0.4]} color={c.glow} intensity={2.2 * glow * fl} distance={3.2 * size} decay={2} />}
      </group>
    </group>
  );
};

const haloTex = () =>
  makeTexture("ptag-halo", 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.45, "rgba(255,255,255,0.25)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

/** shards / sparkles flying off a tag when it drops in value */
export const TagShards: React.FC<{ t: number; position: V3; color?: string; n?: number }> = ({ t, position, color = "#ff5a5a", n = 14 }) => {
  if (t < 0.04 || t > 1.2) return null;
  return (
    <group position={position}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const v = 2.2 + (i % 4) * 0.6;
        const x = Math.cos(a) * v * t;
        const y = Math.sin(a) * v * t * 0.8 - 4 * t * t + 0.6 * t;
        const k = 1 - t / 1.2;
        return (
          <mesh key={i} position={[x, y, Math.sin(a * 3) * 0.5 * t]} rotation={[t * 9 + i, t * 7, i]} scale={0.08 * k + 0.015}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------ coins / money ------------------------------ */
export const Coin: React.FC<G> = (g) => (
  <group {...g}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.22, 0.05, 28]} />
      <meshStandardMaterial color="#e8b93a" metalness={1} roughness={0.22} />
    </mesh>
    <mesh position={[0, 0, 0.027]}>
      <circleGeometry args={[0.16, 24]} />
      <meshStandardMaterial color="#f7d36a" metalness={1} roughness={0.35} />
    </mesh>
  </group>
);

/* ------------------------------ cafeteria ------------------------------ */
const trayTex = () =>
  makeTexture("lunch-tray", 256, 192, (ctx, w, h) => {
    ctx.fillStyle = "#e9eef2";
    ctx.fillRect(0, 0, w, h);
    const cell = (x: number, y: number, cw: number, ch: number, col: string) => {
      ctx.fillStyle = "#c9d3db";
      ctx.fillRect(x, y, cw, ch);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x + cw / 2, y + ch / 2, cw * 0.36, ch * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    cell(12, 12, 132, 168, "#d9a441");
    cell(156, 12, 88, 78, "#6fbf4a");
    cell(156, 102, 88, 78, "#e8524a");
  });

export const LunchTray: React.FC<G & { food?: boolean }> = ({ food = true, ...g }) => (
  <group {...g}>
    <Box size={[1.5, 0.08, 1.05]} color="#d9dfe4" r={0.04} />
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.4, 0.95]} />
      <meshStandardMaterial map={trayTex()} roughness={0.5} />
    </mesh>
    {food && (
      <>
        <mesh position={[-0.33, 0.12, 0]} scale={[1, 0.45, 1.2]} castShadow>
          <sphereGeometry args={[0.24, 14, 10]} />
          <meshStandardMaterial color="#e3b04b" roughness={0.6} />
        </mesh>
        <mesh position={[0.4, 0.1, -0.22]} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.15, 12, 8]} />
          <meshStandardMaterial color="#5fae3e" roughness={0.7} />
        </mesh>
        <mesh position={[0.4, 0.12, 0.22]}>
          <boxGeometry args={[0.18, 0.2, 0.18]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>
      </>
    )}
  </group>
);

/** stainless serving line with food pans, sneeze guard and glowing heat lamps */
export const ServingLine: React.FC<G & { w?: number }> = ({ w = 12, ...g }) => {
  const pans = ["#e3b04b", "#c9493c", "#6fbf4a", "#f3e2b3", "#8a5a34", "#f2c14e"];
  const n = Math.floor(w / 2);
  return (
    <group {...g}>
      <Box size={[w, 2.7, 2.2]} color="#c7ccd1" metal={0.75} rough={0.32} position={[0, 1.35, 0]} />
      <Box size={[w + 0.2, 0.12, 2.4]} color="#e2e6ea" metal={0.85} rough={0.2} position={[0, 2.76, 0]} />
      {/* tray slide rails */}
      {[0, 0.25].map((y) => (
        <Cyl key={y} r={0.05} h={w} color="#d9dde1" metal={0.9} rough={0.2} rotation={[0, 0, Math.PI / 2]} position={[0, 2.4 + y, 1.3]} />
      ))}
      {Array.from({ length: n }).map((_, i) => {
        const x = -w / 2 + 1 + i * 2;
        return (
          <group key={i} position={[x, 2.82, -0.1]}>
            <Box size={[1.7, 0.12, 1.2]} color="#aeb4ba" metal={0.9} rough={0.25} />
            <mesh position={[0, 0.1, 0]} scale={[1, 0.25, 0.7]}>
              <sphereGeometry args={[0.75, 18, 10]} />
              <meshStandardMaterial color={pans[i % pans.length]} roughness={0.55} />
            </mesh>
            {/* heat lamp */}
            <group position={[0, 2.1, -0.1]}>
              <Cyl r={0.02} h={1.6} color="#333" position={[0, 0.85, 0]} />
              <mesh rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.32, 0.4, 20, 1, true]} />
                <meshStandardMaterial color="#3a3f45" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} />
              </mesh>
              <Practical position={[0, -0.12, 0]} color="#ff9a3c" intensity={5} r={0.09} distance={3.2} />
            </group>
          </group>
        );
      })}
      {/* sneeze guard */}
      <mesh position={[0, 3.9, 0.55]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[w, 1.6, 0.04]} />
        <meshPhysicalMaterial color="#e8f4ff" roughness={0.04} metalness={0} transparent opacity={0.22} clearcoat={1} />
      </mesh>
      {[-w / 2 + 0.1, 0, w / 2 - 0.1].map((x) => (
        <Cyl key={x} r={0.04} h={1.6} color="#d9dde1" metal={0.9} rough={0.2} position={[x, 3.6, 0.4]} />
      ))}
    </group>
  );
};

export const CafTable: React.FC<G & { len?: number; trays?: number[] }> = ({ len = 8, trays = [], ...g }) => (
  <group {...g}>
    <Box size={[len, 0.16, 2.2]} color="#f2efe8" rough={0.35} position={[0, 2.25, 0]} r={0.06} />
    <Box size={[len - 0.4, 0.08, 2.0]} color="#3a7ca5" position={[0, 2.15, 0]} />
    {[-len / 2 + 0.7, len / 2 - 0.7].map((x) => (
      <Cyl key={x} r={0.09} h={2.1} color="#8b9298" metal={0.8} rough={0.3} position={[x, 1.07, 0]} />
    ))}
    {/* benches */}
    {[-1.75, 1.75].map((z) => (
      <group key={z}>
        <Box size={[len, 0.18, 0.75]} color="#3a7ca5" r={0.06} rough={0.4} position={[0, 1.3, z]} />
        {[-len / 2 + 0.7, len / 2 - 0.7].map((x) => (
          <Cyl key={x} r={0.07} h={1.25} color="#8b9298" metal={0.8} rough={0.3} position={[x, 0.63, z]} />
        ))}
      </group>
    ))}
    {trays.map((x, i) => (
      <LunchTray key={i} position={[x, 2.38, i % 2 ? -0.5 : 0.5]} rotation={[0, (i % 3) * 0.2 - 0.2, 0]} />
    ))}
  </group>
);

const cafWallTex = () =>
  makeTexture("caf-wall", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e9e4d4";
    ctx.fillRect(0, 0, w, h);
    // lower tiled wainscot band
    const y0 = h * 0.62;
    for (let y = y0; y < h; y += 32)
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = ((x + y) / 32) % 2 ? "#5d9fc4" : "#6aaed2";
        ctx.fillRect(x + 1, y + 1, 30, 30);
      }
    ctx.fillStyle = "#2f6e93";
    ctx.fillRect(0, y0 - 10, w, 10);
  });

/** Noon cafeteria: window wall left (blinds open, hard sun stripes), serving line on the back wall,
 *  warm heat lamps, cool fill, long blue tables. */
export const SunCafeteria: React.FC<{ children?: React.ReactNode; sun?: number; tables?: boolean }> = ({ children, sun = 1, tables = true }) => {
  const W = 26;
  const k = sun;
  return (
    <MoodRoom w={W} floor={tilesTex("#efe7d6", "#c94f4f", [10, 14], "#d8d0c2")} wall={cafWallTex()} fill={0.4} fillSky="#e8eeff" fillGround="#8a6a50" env={0.2} leftWall={<LeftWindowWall W={W} />} ceiling="#f3efe6">
      {WIN_Z.map((z) => (
        <group key={z}>
          <mesh position={[-W / 2 + 0.02, 5.8, z]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[4.6, 4.6]} />
            <meshBasicMaterial map={daySkyTex()} toneMapped={false} color={new THREE.Color(1.4, 1.4, 1.4)} />
          </mesh>
          <Blinds position={[-W / 2 + 0.35, 5.8, z]} rotation={[0, Math.PI / 2, 0]} w={4.6} h={4.6} open={0.85} />
          <Shaft from={[-W / 2 + 0.5, 6.2, z]} to={[-W / 2 + 17, 0.6, z + 1.3]} width={4.4} color="#ffe2a8" opacity={0.12 * k} />
        </group>
      ))}
      <SunKey k={k} />
      <ServingLine w={14} position={[3, 0, -8.6]} />
      {/* menu board */}
      <group position={[3, 8.4, -9.9]}>
        <Box size={[8.4, 1.7, 0.2]} color="#2b2b2b" r={0.05} />
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[8, 1.4]} />
          <meshBasicMaterial map={menuTex()} toneMapped={false} color={new THREE.Color(1.3, 1.3, 1.3)} />
        </mesh>
      </group>
      {/* pendant lights */}
      {[-6, 3, 10].map((x) =>
        [-2, 5].map((z) => (
          <group key={`${x}${z}`} position={[x, 9.2, z]}>
            <Cyl r={0.02} h={1.6} color="#222" position={[0, 0.9, 0]} />
            <mesh rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.6, 0.5, 24, 1, true]} />
              <meshStandardMaterial color="#2f6e93" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
            <Practical position={[0, -0.15, 0]} color="#ffe0b0" intensity={7} r={0.12} distance={9} />
          </group>
        )),
      )}
      {tables && (
        <>
          <CafTable position={[-3.5, 0, 0]} trays={[-2.4, 0.2, 2.6]} />
          <CafTable position={[7.5, 0, 0]} trays={[-1.8, 1.2]} />
          <CafTable position={[-3.5, 0, 7]} trays={[-1, 2]} />
          <CafTable position={[7.5, 0, 7]} trays={[0.5]} />
        </>
      )}
      <WallPoster position={[W / 2 - 0.08, 6, -3]} />
      {/* front wall with double doors + glowing EXIT sign */}
      <mesh position={[0, 5.5, 16.6]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[W, 11]} />
        <meshStandardMaterial map={cafWallTex()} roughness={0.8} />
      </mesh>
      <group position={[2, 0, 16.5]} rotation={[0, Math.PI, 0]}>
        {[-1, 1].map((s2) => (
          <group key={s2}>
            <Box size={[2.1, 6.2, 0.15]} color="#3a7ca5" position={[s2 * 1.1, 3.1, 0]} r={0.04} rough={0.4} />
            <Box size={[1.2, 1.8, 0.05]} color="#bfe0ff" position={[s2 * 1.1, 4.4, 0.09]} rough={0.05} />
            <Box size={[1.4, 0.12, 0.12]} color="#d9dde1" metal={0.9} rough={0.2} position={[s2 * 1.1, 3.0, 0.15]} />
          </group>
        ))}
        <Box size={[4.6, 0.3, 0.25]} color="#f1ece3" position={[0, 6.35, 0]} />
        <mesh position={[0, 7.1, 0.05]}>
          <planeGeometry args={[1.6, 0.6]} />
          <meshBasicMaterial map={exitTex()} toneMapped={false} color={new THREE.Color(1.6, 1.6, 1.6)} />
        </mesh>
      </group>
      {children}
    </MoodRoom>
  );
};

const exitTex = () =>
  makeTexture("caf-exit", 256, 96, (ctx, w, h) => {
    ctx.fillStyle = "#b3001b";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = `64px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", w / 2, h / 2 + 4);
  });

const menuTex = () =>
  makeTexture("caf-menu", 1024, 180, (ctx, w, h) => {
    ctx.fillStyle = "#1e1e1e";
    ctx.fillRect(0, 0, w, h);
    ctx.font = `92px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd23f";
    ctx.fillText("TODAY: PIZZA  ·  TACOS  ·  $2", w / 2, h / 2 + 4);
  });

const posterTex = () =>
  makeTexture("caf-poster", 256, 360, (ctx, w, h) => {
    ctx.fillStyle = "#ff8fab";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = `46px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("BE", w / 2, 90);
    ctx.fillText("KIND", w / 2, 150);
    ctx.font = `120px sans-serif`;
    ctx.fillText("♥", w / 2, 290);
  });

const WallPoster: React.FC<G> = (g) => (
  <group {...g} rotation={[0, -Math.PI / 2, 0]}>
    <mesh>
      <planeGeometry args={[2, 2.8]} />
      <meshStandardMaterial map={posterTex()} roughness={0.8} />
    </mesh>
  </group>
);

/* ------------------------------ nursery bits ------------------------------ */
export const Diaper: React.FC<G & { dirty?: boolean }> = ({ dirty = false, ...g }) => (
  <group {...g}>
    <mesh scale={[1, 0.55, 0.8]} castShadow>
      <sphereGeometry args={[0.42, 20, 14]} />
      <meshPhysicalMaterial color="#fbfbf7" roughness={0.85} sheen={0.6} sheenColor="#ffffff" />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.4, 0.06, 0]} rotation={[0, 0, s * 0.4]}>
        <boxGeometry args={[0.2, 0.12, 0.22]} />
        <meshStandardMaterial color="#8fd3ff" roughness={0.6} />
      </mesh>
    ))}
    {dirty && (
      <group position={[0, 0.5, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.sin(i * 2.1) * 0.25, i * 0.22, Math.cos(i * 2.1) * 0.1]} rotation={[0, 0, Math.sin(i) * 0.6]}>
            <torusGeometry args={[0.08, 0.018, 6, 14, Math.PI * 1.3]} />
            <meshBasicMaterial color={new THREE.Color(0.55, 1.3, 0.35)} toneMapped={false} />
          </mesh>
        ))}
      </group>
    )}
  </group>
);

export const ChangingTable: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[3.4, 2.6, 1.8]} color="#f4efe6" position={[0, 1.3, 0]} r={0.08} />
    {[0.7, 1.7].map((y) => (
      <group key={y}>
        <Box size={[3.1, 0.75, 0.06]} color="#e9e1d2" position={[0, y, 0.92]} r={0.04} />
        <Cyl r={0.06} h={0.08} color="#c9a46a" metal={0.8} rough={0.3} rotation={[Math.PI / 2, 0, 0]} position={[0, y, 0.98]} />
      </group>
    ))}
    <Box size={[3.2, 0.3, 1.6]} color="#bfe3ff" position={[0, 2.75, 0]} r={0.14} />
    <Box size={[3.4, 0.5, 0.12]} color="#f4efe6" position={[0, 3.0, -0.84]} r={0.05} />
  </group>
);

export const Hairnet: React.FC<G> = (g) => (
  <mesh {...g} scale={[1, 0.6, 1]}>
    <sphereGeometry args={[0.7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
    <meshStandardMaterial color="#ffffff" roughness={0.9} transparent opacity={0.55} wireframe />
  </mesh>
);

export const nurseryWall = () => paintTex("#f8d9e6", [2, 2]);
