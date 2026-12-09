// CharacterHD: R6 rig (same joints/poses as CharacterR6, so motion.ts works),
// but every part is modelled in detail and textured:
//  head  – rounded head, 3D nose, ears, neck, 512px face (iris, lids, lips, blush)
//  torso – woven fabric with bump, crew collar, hem band, side seams, belt + buckle
//  arms  – sleeve with cuff, forearm, hand with thumb and knuckle lines
//  legs  – trousers with seams/pockets and rolled cuffs, sneakers (sole, toe cap, laces)
//  hair  – strand texture + bump, fringe pieces
// Optional: jacket, patterns (camo, plaid, stripes), hats (general, helmet), ponytail, eye glow.
import React, { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { useCurrentFrame } from "remotion";
import type { Look, V3 } from "./Character";
import type { R6Pose } from "./CharacterR6";
import { decalTex, type Expression } from "./faces";
import { eyeGlowTex, faceHDTex } from "./faceHD";
import { makeTexture, rng } from "./textures";

export type LookHD = Look & {
  iris?: string;
  lips?: string;
  freckles?: boolean;
  jacket?: string;
  pattern?: "camo" | "plaid" | "stripes";
  hat?: "general" | "helmet" | "chef" | "none";
  pony?: boolean;
  medals?: boolean;
  tie?: string;
};

/* --------------------------- textures --------------------------- */

const weave = () =>
  makeTexture("hd-weave", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const v = 235 + ((x + y) % 4 === 0 ? -14 : 0) + r() * 14;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    // soft folds
    for (let i = 0; i < 9; i++) {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      const x = r();
      g.addColorStop(Math.max(0, x - 0.06), "rgba(0,0,0,0)");
      g.addColorStop(x, "rgba(0,0,0,0.10)");
      g.addColorStop(Math.min(1, x + 0.06), "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  });

const weaveBump = () =>
  makeTexture(
    "hd-weave-bump",
    256,
    256,
    (ctx, w, h) => {
      const r = rng(5);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const v = 128 + Math.sin(x * 1.6) * 30 + Math.sin(y * 1.6) * 30 + (r() - 0.5) * 30;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    },
    { srgb: false, repeat: [3, 3] },
  );

const patternTex = (p: "camo" | "plaid" | "stripes", base: string) =>
  makeTexture(`hd-pat-${p}-${base}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const r = rng(p.length * 7);
    if (p === "camo") {
      const cols = ["#4b5a32", "#2f3a22", "#7a6a45", "#1f241a"];
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = cols[i % 4];
        ctx.beginPath();
        const x = r() * w;
        const y = r() * h;
        for (let a = 0; a < Math.PI * 2; a += 0.6) {
          const rr = 20 + r() * 34;
          ctx.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr);
        }
        ctx.fill();
      }
    } else if (p === "plaid") {
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < w; i += 64) {
        ctx.fillStyle = "#111";
        ctx.fillRect(i, 0, 22, h);
        ctx.fillRect(0, i, w, 22);
        ctx.fillStyle = "#fff";
        ctx.fillRect(i + 40, 0, 4, h);
        ctx.fillRect(0, i + 40, w, 4);
      }
      ctx.globalAlpha = 1;
    } else {
      for (let y = 0; y < h; y += 48) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillRect(0, y, w, 18);
      }
    }
    // weave grain on top
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.08})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  });

const denimHD = () =>
  makeTexture("hd-denim", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(8);
    ctx.lineWidth = 2;
    for (let i = -h; i < w; i += 4) {
      ctx.strokeStyle = `rgba(0,0,30,${0.06 + r() * 0.08})`;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    // fading on the thighs / knees
    const g = ctx.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.45);
    g.addColorStop(0, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // contrast stitching (outer seam) + pocket
    ctx.strokeStyle = "rgba(214,150,60,0.85)";
    ctx.setLineDash([9, 6]);
    ctx.lineWidth = 3;
    [w * 0.06, w * 0.94].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(w * 0.15, 0);
    ctx.quadraticCurveTo(w * 0.2, h * 0.16, w * 0.55, h * 0.12);
    ctx.stroke();
    ctx.setLineDash([]);
  });

const skinTex = () =>
  makeTexture("hd-skin", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(12);
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(150,80,60,${r() * 0.07})`;
      ctx.fillRect(r() * w, r() * h, 1.5, 1.5);
    }
  });

const hairTex = () =>
  makeTexture("hd-hair", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(21);
    for (let i = 0; i < 4200; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.strokeStyle = r() > 0.5 ? `rgba(0,0,0,${0.05 + r() * 0.1})` : `rgba(255,255,255,${0.04 + r() * 0.08})`;
      ctx.lineWidth = 0.6 + r() * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (r() - 0.5) * 12, y + 20, x + (r() - 0.5) * 18, y + 40 + r() * 30);
      ctx.stroke();
    }
  });

const handTex = () =>
  makeTexture("hd-hand", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(120,60,45,0.35)";
    ctx.lineWidth = 4;
    // finger separations (lower half) + knuckle creases
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo((w / 4) * i, h * 0.5);
      ctx.lineTo((w / 4) * i, h);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc((w / 4) * (i + 0.5), h * 0.45, 12, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
    }
  });

const soleTex = () =>
  makeTexture("hd-sole", 256, 64, (ctx, w, h) => {
    ctx.fillStyle = "#f4f4f2";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d8d8d4";
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.strokeStyle = "#c4c4c0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.35);
    ctx.lineTo(w, h * 0.35);
    ctx.stroke();
  });

const medalsTex = () =>
  makeTexture("hd-medals", 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // ribbons rows on the left chest
    const cols = ["#c62828", "#1565c0", "#f9a825", "#2e7d32", "#6a1b9a", "#ef6c00"];
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 4; i++) {
        const x = 300 + i * 46;
        const y = 120 + row * 30;
        ctx.fillStyle = cols[(row * 4 + i) % 6];
        ctx.fillRect(x, y, 42, 24);
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.fillRect(x + 18, y, 6, 24);
      }
    // gold star medals
    [330, 400].forEach((x) => {
      ctx.fillStyle = "#c62828";
      ctx.fillRect(x - 10, 220, 20, 40);
      ctx.fillStyle = "#f2c94c";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 11 : 26;
        ctx.lineTo(x + Math.cos(a) * r, 285 + Math.sin(a) * r);
      }
      ctx.fill();
    });
    // buttons down the middle
    ctx.fillStyle = "#d4af37";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(w / 2, 90 + i * 100, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    // name tag
    ctx.fillStyle = "#111";
    ctx.fillRect(80, 160, 130, 34);
    ctx.fillStyle = "#fff";
    ctx.font = `26px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("GENERAL", 145, 188);
  });

/* --------------------------- parts --------------------------- */

/** mood-glowing hair: when set, every hair mesh emits this colour (bloom picks it up) */
const HairGlowCtx = createContext<{ c: string; k: number } | null>(null);
const HairMat: React.FC<{ color: string }> = ({ color }) => {
  const g = useContext(HairGlowCtx);
  if (g && g.k > 0)
    return <meshPhysicalMaterial color={color} map={hairTex()} bumpMap={hairTex()} bumpScale={0.25} roughness={0.45} emissive={g.c} emissiveMap={hairTex()} emissiveIntensity={g.k * 0.55} toneMapped={false} sheen={0.35} sheenColor={g.c} />;
  return <meshPhysicalMaterial color={color} map={hairTex()} bumpMap={hairTex()} bumpScale={0.25} roughness={0.5} sheen={0.35} sheenColor={color} sheenRoughness={0.35} />;
};
const Mat: React.FC<{ color: string; kind?: "cloth" | "skin" | "denim" | "hair" | "leather" | "rubber" | "metal"; map?: THREE.Texture | null }> = ({ color, kind = "cloth", map }) => {
  if (kind === "skin") return <meshPhysicalMaterial color={color} map={skinTex()} roughness={0.52} sheen={0.4} sheenColor="#ffd2c0" clearcoat={0.05} />;
  if (kind === "denim") return <meshStandardMaterial color={color} map={denimHD()} bumpMap={weaveBump()} bumpScale={0.6} roughness={0.92} />;
  if (kind === "hair") return <HairMat color={color} />;
  if (kind === "leather") return <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} />;
  if (kind === "rubber") return <meshStandardMaterial color={color} map={soleTex()} roughness={0.7} />;
  if (kind === "metal") return <meshStandardMaterial color={color} roughness={0.2} metalness={1} />;
  return <meshPhysicalMaterial color={color} map={map ?? weave()} bumpMap={weaveBump()} bumpScale={0.5} roughness={0.88} sheen={0.25} sheenRoughness={0.8} sheenColor={color} />;
};

const B: React.FC<{ size: V3; position?: V3; rotation?: V3; r?: number; children: React.ReactNode }> = ({ size, position, rotation, r, children }) => (
  <RoundedBox args={size} radius={r ?? Math.min(...size) * 0.14} smoothness={4} position={position} rotation={rotation} castShadow receiveShadow>
    {children}
  </RoundedBox>
);

const r3 = (v?: V3): V3 => v ?? [0, 0, 0];
const TORSO: V3 = [2, 2, 1];
const LIMB: V3 = [1, 2, 1];
const HEAD = 1.2;

const darker = (hex: string, k = 0.75) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c * k);
  return `#${((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0")}`;
};

const HairHD: React.FC<{ look: LookHD }> = ({ look }) => {
  const c = look.hairColor;
  const H = HEAD * look.head;
  const top = H / 2;
  const fringe = (n: number, y: number, len: number) =>
    Array.from({ length: Math.max(2, Math.round(n / 2)) }).map((_, i, arr) => {
      const k = arr.length === 1 ? 0.5 : i / (arr.length - 1);
      const x = (k - 0.5) * H * 0.55;
      return (
        <B key={`f${i}`} size={[H * 0.56, len, 0.12]} position={[x, y - k * 0.05, H * 0.485 + i * 0.012]} rotation={[0.1, 0, -0.22 + k * 0.08]} r={0.06}>
          <Mat kind="hair" color={c} />
        </B>
      );
    });
  const cap = (
    <>
      <B size={[H * 1.08, 0.34, H * 1.06]} position={[0, top - 0.02, -0.03]} r={0.15}>
        <Mat kind="hair" color={c} />
      </B>
      <B size={[H * 1.08, H * 0.66, 0.3]} position={[0, top * 0.32, -H / 2 + 0.02]} r={0.12}>
        <Mat kind="hair" color={c} />
      </B>
      <B size={[0.14, H * 0.5, H * 0.85]} position={[H * 0.53, top * 0.42, -0.1]} r={0.06}>
        <Mat kind="hair" color={c} />
      </B>
      <B size={[0.14, H * 0.5, H * 0.85]} position={[-H * 0.53, top * 0.42, -0.1]} r={0.06}>
        <Mat kind="hair" color={c} />
      </B>
    </>
  );
  if (look.hat === "general") {
    return (
      <group position={[0, top - 0.04, 0]}>
        <mesh castShadow scale={[1, 0.55, 1]} position={[0, 0.22, -0.02]}>
          <cylinderGeometry args={[0.72 * H, 0.6 * H, 0.6, 32]} />
          <meshPhysicalMaterial color="#3d4a2c" map={weave()} roughness={0.8} sheen={0.5} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.62 * H, 0.62 * H, 0.16, 32]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.0, 0.55 * H]} rotation={[0.35, 0, 0]} scale={[1, 0.12, 0.7]}>
          <sphereGeometry args={[0.5 * H, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#111" roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.25, 0.62 * H]} rotation={[-0.1, 0, 0]}>
          <circleGeometry args={[0.14, 5]} />
          <meshStandardMaterial color="#e8c25a" metalness={1} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.635 * H, 0.025, 6, 32, Math.PI]} />
          <meshStandardMaterial color="#e8c25a" metalness={1} roughness={0.25} />
        </mesh>
      </group>
    );
  }
  if (look.hat === "chef") {
    return (
      <group position={[0, top - 0.1, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.58 * H, 0.56 * H, 0.5, 32]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.8} sheen={0.4} map={weave()} />
        </mesh>
        {[
          [0, 0.75, 0, 0.5],
          [-0.32, 0.62, 0.1, 0.36],
          [0.32, 0.62, 0.1, 0.36],
          [0, 0.62, -0.3, 0.36],
          [0, 0.62, 0.3, 0.36],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x * H, y, z * H]} castShadow>
            <sphereGeometry args={[r * H, 20, 14]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.85} sheen={0.4} />
          </mesh>
        ))}
      </group>
    );
  }
  if (look.hat === "helmet") {
    return (
      <group position={[0, top - 0.25, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.72 * H, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#556b3a" map={patternTex("camo", "#556b3a")} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7 * H, 0.82 * H, 32]} />
          <meshStandardMaterial color="#4a5d33" side={THREE.DoubleSide} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <torusGeometry args={[0.66 * H, 0.04, 6, 32]} />
          <meshStandardMaterial color="#2b2b22" />
        </mesh>
      </group>
    );
  }
  switch (look.hair) {
    case "bald":
      return null;
    case "baby":
      return (
        <B size={[0.3, 0.2, 0.3]} position={[0, top + 0.06, 0.15]}>
          <Mat kind="hair" color={c} />
        </B>
      );
    case "spiky":
      return (
        <group>
          {cap}
          {[
            [-0.35, 0.32],
            [-0.05, 0.38],
            [0.3, 0.3],
            [-0.3, -0.05],
            [0.05, 0.02],
            [0.32, -0.08],
            [-0.15, -0.36],
            [0.18, -0.34],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x * H, top + 0.24, z * H]} rotation={[z * 1.1 + 0.15, i * 0.4, -x * 1.0]} castShadow>
              <coneGeometry args={[0.2 * H, 0.55 * H, 5]} />
              <Mat kind="hair" color={c} />
            </mesh>
          ))}
          {fringe(4, top * 0.62, 0.32)}
        </group>
      );
    case "long":
    case "bun":
      return (
        <group>
          {cap}
          {look.hair === "long" ? (
            <>
              <B size={[H * 1.12, H * 1.5, 0.34]} position={[0, -0.2, -H / 2 + 0.02]} r={0.14}>
                <Mat kind="hair" color={c} />
              </B>
              {[-1, 1].map((s) => (
                <B key={s} size={[0.22, H * 1.2, H * 0.55]} position={[s * H * 0.56, -0.15, -0.2]} r={0.1}>
                  <Mat kind="hair" color={c} />
                </B>
              ))}
            </>
          ) : (
            <mesh position={[0, top + 0.28, -0.3]} castShadow>
              <sphereGeometry args={[0.32 * H, 24, 16]} />
              <Mat kind="hair" color={c} />
            </mesh>
          )}
          {look.pony ? (
            <group position={[0, top * 0.5, -H / 2 - 0.12]}>
              <mesh position={[0, 0, 0]}>
                <torusGeometry args={[0.12, 0.05, 8, 16]} />
                <meshStandardMaterial color="#e91e63" />
              </mesh>
              <mesh position={[0, -0.45, -0.12]} rotation={[0.25, 0, 0]} castShadow>
                <capsuleGeometry args={[0.16, 0.7, 6, 12]} />
                <Mat kind="hair" color={c} />
              </mesh>
            </group>
          ) : null}
          {/* side-swept fringe */}
          <B size={[H * 0.75, 0.24, 0.2]} position={[-H * 0.12, top * 0.7, H * 0.46]} rotation={[0.2, 0, 0.18]} r={0.08}>
            <Mat kind="hair" color={c} />
          </B>
        </group>
      );
    case "cap":
      return (
        <group>
          <mesh position={[0, top - 0.05, 0]} castShadow>
            <sphereGeometry args={[0.68 * H, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <Mat color={c} />
          </mesh>
          <B size={[0.95 * H, 0.07, 0.6 * H]} position={[0, top - 0.05, 0.75 * H]} r={0.03}>
            <Mat color={c} />
          </B>
          <mesh position={[0, top + 0.62 * H, 0]}>
            <sphereGeometry args={[0.07, 12, 8]} />
            <Mat color={c} />
          </mesh>
          {/* panel seams */}
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, top - 0.05, 0]} rotation={[0, (i * Math.PI) / 3, 0]}>
              <torusGeometry args={[0.682 * H, 0.008, 4, 32, Math.PI]} />
              <meshStandardMaterial color={darker(c, 0.6)} />
            </mesh>
          ))}
        </group>
      );
    case "beanie":
      return (
        <B size={[H * 1.08, 0.55 * H, H * 1.08]} position={[0, top + 0.02, 0]} r={0.25 * H}>
          <Mat color={c} />
        </B>
      );
    case "cowboy":
      return (
        <group position={[0, top - 0.05, 0]}>
          <mesh castShadow scale={[1, 1, 0.9]}>
            <cylinderGeometry args={[1.25 * H, 1.25 * H, 0.08, 40]} />
            <Mat color={c} />
          </mesh>
          <mesh position={[0, 0.35 * H, 0]} castShadow scale={[1, 1, 0.85]}>
            <cylinderGeometry args={[0.5 * H, 0.62 * H, 0.7 * H, 32]} />
            <Mat color={c} />
          </mesh>
          <mesh position={[0, 0.08 * H, 0]}>
            <cylinderGeometry args={[0.63 * H, 0.63 * H, 0.12 * H, 32]} />
            <meshStandardMaterial color="#3a2414" />
          </mesh>
        </group>
      );
    case "short":
    default:
      return (
        <group>
          {cap}
          {/* textured quiff on top */}
          <B size={[H * 0.8, 0.26, H * 0.55]} position={[0.05, top + 0.14, H * 0.12]} rotation={[0.18, 0, -0.05]} r={0.1}>
            <Mat kind="hair" color={c} />
          </B>
          {fringe(5, top * 0.78, 0.22)}
        </group>
      );
  }
};

/* --------------------------- character --------------------------- */

export const CharacterHD: React.FC<{
  look: LookHD;
  pose?: R6Pose;
  expression?: Expression;
  mouth?: number;
  position?: V3;
  rotation?: V3;
  blinkSeed?: number;
  squash?: V3;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  onHead?: React.ReactNode;
  glow?: number; // 0..1 eye glow (power-up)
  glowColor?: string;
  gaze?: number;
  /** time-frozen: no blinking */
  frozen?: boolean;
  /** mood hair: emissive colour + strength (0 = off); also throws a coloured light around the head */
  hairGlow?: string;
  hairGlowK?: number;
}> = ({ look, pose = {}, expression = "neutral", mouth = 0, position = [0, 0, 0], rotation = [0, 0, 0], blinkSeed = 0, squash = [1, 1, 1], holdR, holdL, onHead, glow = 0, glowColor = "#ffb020", gaze = 0, frozen = false, hairGlow, hairGlowK = 0 }) => {
  const frame = useCurrentFrame();
  // irregular blinks with a 4-frame lid curve
  const cycle = 74 + ((blinkSeed * 53) % 50);
  const ph = (frame + blinkSeed * 31) % cycle;
  const blink = !frozen && ph < 4 ? [0.5, 1, 1, 0.5][ph] : 0;
  const b = look.bulk ?? 1;
  const H = HEAD * look.head;
  const torso: V3 = [TORSO[0] * b, TORSO[1], TORSO[2] * b];
  const sleeveLen = look.sleeves === "long" ? LIMB[1] - 0.42 : 0.8;
  const shirtMap = look.pattern ? patternTex(look.pattern, look.shirt) : null;
  const shirtCol = look.pattern ? "#ffffff" : look.shirt;
  const jacket = look.jacket;

  const face = useMemo(
    () =>
      faceHDTex({
        expression,
        mouth,
        blink,
        iris: look.iris,
        brow: darker(look.hairColor === "#f2f2f2" ? "#888888" : look.hairColor, 0.9),
        lashes: look.lashes,
        braces: look.braces,
        beard: look.beard,
        freckles: look.freckles,
        lips: look.lips,
        look: gaze,
      }),
    [expression, mouth, blink, look, gaze],
  );
  const decal = look.decal !== "none" ? decalTex(look.decal) : null;
  const root = pose.root ?? [0, 0, 0];
  const cuffCol = darker(look.shirt, 0.8);

  const Arm = (side: 1 | -1) => {
    const hold = side === 1 ? holdL : holdR;
    const sl = jacket ? LIMB[1] - 0.42 : sleeveLen;
    const sc = jacket ?? shirtCol;
    const skinLen = LIMB[1] - sl - 0.42;
    return (
      <group position={[side * (torso[0] / 2 + LIMB[0] / 2 + 0.01), torso[1] - 0.25, 0]} rotation={r3(side === 1 ? pose.lShoulder : pose.rShoulder)}>
        <B size={[LIMB[0] * b, sl, LIMB[2]]} position={[0, 0.25 - sl / 2, 0]} r={0.14}>
          <Mat color={sc} map={jacket ? null : shirtMap} />
        </B>
        {/* cuff */}
        <B size={[LIMB[0] * b * 1.03, 0.12, LIMB[2] * 1.03]} position={[0, 0.25 - sl + 0.06, 0]} r={0.05}>
          <Mat color={jacket ? darker(jacket, 0.8) : cuffCol} />
        </B>
        {skinLen > 0.02 ? (
          <B size={[LIMB[0] * b * 0.9, skinLen + 0.06, LIMB[2] * 0.9]} position={[0, 0.25 - sl - skinLen / 2, 0]} r={0.12}>
            <Mat kind="skin" color={look.skin} />
          </B>
        ) : null}
        {/* hand */}
        <group position={[0, 0.25 - LIMB[1] + 0.21, 0]}>
          <B size={[LIMB[0] * b * 0.86, 0.44, LIMB[2] * 0.82]} r={0.16}>
            <meshPhysicalMaterial color={look.skin} map={handTex()} roughness={0.5} sheen={0.4} sheenColor="#ffd2c0" />
          </B>
          {/* thumb on the inner/front side */}
          <B size={[0.2, 0.34, 0.24]} position={[-side * LIMB[0] * b * 0.36, 0.04, LIMB[2] * 0.3]} rotation={[0.2, 0, side * 0.25]} r={0.09}>
            <Mat kind="skin" color={look.skin} />
          </B>
          {hold ? <group position={[0, -0.05, 0.1]}>{hold}</group> : null}
        </group>
      </group>
    );
  };

  const Leg = (side: 1 | -1) => {
    const legW = LIMB[0] * b * 0.98;
    return (
      <group position={[side * (torso[0] / 4), 0, 0]} rotation={r3(side === 1 ? pose.lHip : pose.rHip)}>
        <B size={[legW, LIMB[1] - 0.38, LIMB[2]]} position={[0, -(LIMB[1] - 0.38) / 2, 0]} r={0.12}>
          <Mat kind="denim" color={look.pants} />
        </B>
        {/* rolled cuff */}
        <B size={[legW * 1.04, 0.14, LIMB[2] * 1.04]} position={[0, -LIMB[1] + 0.42, 0]} r={0.05}>
          <Mat kind="denim" color={darker(look.pants, 0.85)} />
        </B>
        {/* sneaker: upper, toe cap, sole, laces, heel tab */}
        <group position={[0, -LIMB[1], 0.06]}>
          <B size={[legW * 0.98, 0.26, LIMB[2] * 1.12]} position={[0, 0.22, 0]} r={0.1}>
            <meshStandardMaterial color={look.shoes} roughness={0.45} />
          </B>
          <B size={[legW, 0.12, LIMB[2] * 1.2]} position={[0, 0.06, 0.02]} r={0.05}>
            <Mat kind="rubber" color="#ffffff" />
          </B>
          <B size={[legW * 0.9, 0.16, 0.25]} position={[0, 0.17, LIMB[2] * 0.5]} r={0.07}>
            <meshStandardMaterial color={darker(look.shoes, 0.8)} roughness={0.5} />
          </B>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.36, 0.08 + i * 0.13]}>
              <boxGeometry args={[legW * 0.5, 0.03, 0.04]} />
              <meshStandardMaterial color="#f5f5f5" roughness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 0.36, -LIMB[2] * 0.56]}>
            <boxGeometry args={[0.2, 0.18, 0.05]} />
            <meshStandardMaterial color={darker(look.shoes, 0.6)} />
          </mesh>
          {/* side swoosh stripe */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * legW * 0.495, 0.22, 0]} rotation={[0, s * Math.PI / 2, 0]}>
              <planeGeometry args={[0.6, 0.06]} />
              <meshStandardMaterial color={look.shoes === "#ffffff" || look.shoes === "#f2f2f2" ? "#1e88e5" : "#ffffff"} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      </group>
    );
  };

  const hg = hairGlow && hairGlowK > 0 ? { c: hairGlow, k: hairGlowK } : null;
  return (
    <HairGlowCtx.Provider value={hg}>
    <group position={position} rotation={rotation} scale={[look.size * squash[0], look.size * squash[1], look.size * squash[2]]}>
      {hg && <pointLight position={[0, LIMB[1] + TORSO[1] + 0.08 + H + 0.4, 0.5]} color={hg.c} intensity={hg.k * 5} distance={7} decay={2} />}
      <group position={[root[0], LIMB[1] + root[1], root[2]]} rotation={r3(pose.rootRot)}>
        {Leg(1)}
        {Leg(-1)}
        <group rotation={r3(pose.torso)}>
          {/* shirt body */}
          <B size={torso} position={[0, torso[1] / 2, 0]} r={0.12}>
            <Mat color={shirtCol} map={shirtMap} />
          </B>
          {/* hem band + side seams */}
          <B size={[torso[0] * 1.01, 0.14, torso[2] * 1.01]} position={[0, 0.3, 0]} r={0.05}>
            <Mat color={cuffCol} map={shirtMap} />
          </B>
          {/* crew collar */}
          <mesh position={[0, torso[1] - 0.01, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.75, 1]}>
            <torusGeometry args={[0.36, 0.07, 10, 32]} />
            <Mat color={cuffCol} />
          </mesh>
          {/* belt + buckle + loops */}
          <B size={[torso[0] * 1.015, 0.2, torso[2] * 1.03]} position={[0, 0.12, 0]} r={0.04}>
            <Mat kind="leather" color="#2b1d14" />
          </B>
          <B size={[0.34, 0.24, 0.06]} position={[0, 0.12, torso[2] / 2 + 0.03]} r={0.03}>
            <Mat kind="metal" color="#c9c9c9" />
          </B>
          {[-0.7, 0.7].map((x) => (
            <mesh key={x} position={[x * b, 0.12, torso[2] / 2 + 0.03]}>
              <boxGeometry args={[0.07, 0.26, 0.03]} />
              <meshStandardMaterial color={darker(look.pants, 0.8)} />
            </mesh>
          ))}
          {decal ? (
            <mesh position={[0, torso[1] * 0.56, torso[2] / 2 + 0.006]}>
              <planeGeometry args={[torso[0] * 0.8, torso[1] * 0.76]} />
              <meshStandardMaterial map={decal} transparent roughness={0.75} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          ) : null}
          {look.medals ? (
            <mesh position={[0, torso[1] * 0.5, torso[2] / 2 + 0.008]}>
              <planeGeometry args={[torso[0] * 0.98, torso[1] * 0.98]} />
              <meshStandardMaterial map={medalsTex()} transparent roughness={0.4} metalness={0.2} polygonOffset polygonOffsetFactor={-3} />
            </mesh>
          ) : null}
          {look.tie ? (
            <group position={[0, torso[1] - 0.15, torso[2] / 2 + 0.03]}>
              <B size={[0.2, 0.16, 0.06]} r={0.03}>
                <Mat color={look.tie} />
              </B>
              <mesh position={[0, -0.55, 0]}>
                <boxGeometry args={[0.24, 0.9, 0.04]} />
                <Mat color={look.tie} />
              </mesh>
            </group>
          ) : null}
          {jacket ? (
            <group>
              {[-1, 1].map((s) => (
                <group key={s}>
                  <B size={[torso[0] * 0.38, torso[1] * 1.0, torso[2] * 1.1]} position={[s * torso[0] * 0.33, torso[1] / 2 + 0.02, 0]} r={0.1}>
                    <Mat color={jacket} />
                  </B>
                  {/* lapel */}
                  <mesh position={[s * 0.32, torso[1] * 0.78, torso[2] * 0.56]} rotation={[0, 0, s * 0.35]}>
                    <boxGeometry args={[0.22, 0.8, 0.04]} />
                    <Mat color={darker(jacket, 0.82)} />
                  </mesh>
                  {/* pocket flap */}
                  <mesh position={[s * torso[0] * 0.33, 0.62, torso[2] * 0.56]}>
                    <boxGeometry args={[0.5, 0.1, 0.03]} />
                    <Mat color={darker(jacket, 0.82)} />
                  </mesh>
                </group>
              ))}
              <B size={[torso[0] * 1.02, torso[1] * 1.0, torso[2] * 0.5]} position={[0, torso[1] / 2 + 0.02, -torso[2] * 0.3]} r={0.1}>
                <Mat color={jacket} />
              </B>
            </group>
          ) : null}
          {Arm(1)}
          {Arm(-1)}
          <group position={[0, torso[1], 0]} rotation={r3(pose.neck)}>
            {/* neck */}
            <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.34 * look.head, 0.38 * look.head, 0.2, 20]} />
              {/* no sheen on the neck: grazing sheen + bloom read as a glowing ring */}
              <meshStandardMaterial color={new THREE.Color(look.skin).multiplyScalar(0.62)} roughness={0.8} />
            </mesh>
            <group position={[0, H / 2 + 0.08, 0]}>
              <RoundedBox args={[H * 1.0, H, H * 0.98]} radius={0.36 * H} smoothness={6} castShadow receiveShadow>
                <Mat kind="skin" color={look.skin} />
              </RoundedBox>
              {/* face */}
              <mesh position={[0, -0.02, H * 0.49 + 0.008]}>
                <planeGeometry args={[H * 0.92, H * 0.92]} />
                <meshStandardMaterial map={face} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
              {glow > 0 ? (
                <mesh position={[0, -0.02, H * 0.49 + 0.07]}>
                  <planeGeometry args={[H * 0.92, H * 0.92]} />
                  <meshBasicMaterial map={eyeGlowTex(glowColor)} transparent opacity={glow} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
                </mesh>
              ) : null}
              {/* nose */}
              <B size={[0.12 * H, 0.16 * H, 0.09 * H]} position={[0, -0.06 * H, H * 0.49 + 0.02]} r={0.04 * H}>
                <Mat kind="skin" color={look.skin} />
              </B>
              {/* ears */}
              {[-1, 1].map((s) => (
                <group key={s} position={[s * H * 0.5, -0.02 * H, -0.02]}>
                  <B size={[0.1 * H, 0.3 * H, 0.2 * H]} r={0.04 * H}>
                    <Mat kind="skin" color={look.skin} />
                  </B>
                  <mesh position={[s * 0.045 * H, 0, 0.01]} rotation={[0, (s * Math.PI) / 2, 0]}>
                    <planeGeometry args={[0.12 * H, 0.2 * H]} />
                    <meshStandardMaterial color={darker(look.skin, 0.8)} side={THREE.DoubleSide} />
                  </mesh>
                </group>
              ))}
              {look.sunglasses ? (
                <group position={[0, 0.1 * H, H / 2 + 0.07]}>
                  {[-1, 1].map((s) => (
                    <RoundedBox key={s} args={[0.4 * H, 0.22 * H, 0.06]} radius={0.04} position={[s * 0.24 * H, 0, 0]}>
                      <meshPhysicalMaterial color="#050505" metalness={0.3} roughness={0.05} clearcoat={1} />
                    </RoundedBox>
                  ))}
                  <mesh position={[0, 0.02, 0]}>
                    <boxGeometry args={[0.12 * H, 0.04, 0.04]} />
                    <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.2} />
                  </mesh>
                  {[-1, 1].map((s) => (
                    <mesh key={`a${s}`} position={[s * 0.48 * H, 0.04, -H * 0.3]}>
                      <boxGeometry args={[0.03, 0.04, H * 0.62]} />
                      <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.2} />
                    </mesh>
                  ))}
                </group>
              ) : null}
              <HairHD look={look} />
              {onHead}
            </group>
          </group>
        </group>
      </group>
    </group>
    </HairGlowCtx.Provider>
  );
};

export const headTopHD = (look: LookHD) => (LIMB[1] + TORSO[1] + 0.08 + HEAD * look.head) * look.size;
export const headCenterHD = (look: LookHD) => (LIMB[1] + TORSO[1] + 0.08 + (HEAD * look.head) / 2) * look.size;
