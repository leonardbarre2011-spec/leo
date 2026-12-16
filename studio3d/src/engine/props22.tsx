// "In this town" kit 2: a little mood cloud over your head (sun / rain / rainbow), a glowing firefly,
// a stormy night forest, paper boats + a sunny river, a snow globe + a snowy street, an ice-cream truck,
// a bunny, ice-cream cones and a night park.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Sky, Reflections } from "./Stage";
import { Sun } from "./Polish";
import { Box, Tree, Lamppost, Fence } from "./props";
import { HouseHD, NightStars } from "./props3";
import { Bench } from "./props8";
import { Shaft } from "./Polish";
const Plane: React.FC<{ size: [number, number]; map?: THREE.Texture | null; color?: string; position?: V3 }> = ({ size, map, color = "#ffffff", position }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map ?? null} color={color} roughness={0.95} />
  </mesh>
);
import { grassTex, makeTexture, rng } from "./textures";
import { RAINBOW } from "./props20";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glowCol = (c: string, k: number) => new THREE.Color(c).multiplyScalar(k);

/* ================================ head cloud ================================ */
const PUFFS: [number, number, number, number][] = [
  [0, 0, 0, 0.62], [-0.6, -0.1, 0.05, 0.48], [0.62, -0.08, 0, 0.5], [-0.28, 0.32, -0.05, 0.45], [0.3, 0.3, 0.06, 0.48],
  [-1.0, -0.22, 0, 0.34], [1.02, -0.2, 0.02, 0.36], [0, -0.22, 0.3, 0.45], [0, -0.15, -0.3, 0.45],
];

/** A little cloud that floats over someone's head. `rain` 0..1 drizzle → downpour, `dark` greys it,
 *  `sun` puts a small glowing sun behind it, `rainbow` grows a rainbow arc out of it. Cloud is ~2.6 wide. */
export const HeadCloud: React.FC<G & { t: number; rain?: number; dark?: number; sun?: number; rainbow?: number; seed?: number }> = ({ t, rain = 0, dark = 0, sun = 0, rainbow = 0, seed = 0, ...g }) => {
  const col = new THREE.Color("#ffffff").lerp(new THREE.Color("#7d8597"), dark);
  const bob = Math.sin(t * 1.6 + seed) * 0.08;
  const drops = Math.round(26 * clamp01(rain));
  return (
    <group {...g}>
      <group position={[0, bob, 0]}>
        {PUFFS.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y + Math.sin(t * 2 + i) * 0.015, z]} scale={[1, 0.86, 0.9]}>
            <sphereGeometry args={[r, 20, 14]} />
            <meshStandardMaterial color={col} roughness={0.95} emissive={col} emissiveIntensity={0.18 + (1 - dark) * 0.12} />
          </mesh>
        ))}
        {/* flat soft underside */}
        <mesh position={[0, -0.36, 0]} scale={[1, 0.22, 0.6]}>
          <sphereGeometry args={[1.15, 20, 10]} />
          <meshStandardMaterial color={col.clone().multiplyScalar(0.92)} roughness={1} />
        </mesh>
        {sun > 0.02 && (
          <group position={[0.75, 0.55, -0.45]} scale={0.4 + sun * 0.6}>
            <mesh>
              <sphereGeometry args={[0.5, 20, 14]} />
              <meshBasicMaterial color={glowCol("#ffd23f", 1.6)} toneMapped={false} />
            </mesh>
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (i / 10) * Math.PI * 2 + t * 0.6;
              return (
                <mesh key={i} position={[Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                  <coneGeometry args={[0.1, 0.32, 6]} />
                  <meshBasicMaterial color={glowCol("#ffb703", 1.4)} toneMapped={false} />
                </mesh>
              );
            })}
            <pointLight color="#ffd27a" intensity={6 * sun} distance={6} decay={2} />
          </group>
        )}
        {rainbow > 0.02 && (
          <group position={[0.2, -0.1, -0.2]} rotation={[0, 0, 0]}>
            {RAINBOW.slice(0, 6).map((c, i) => (
              <mesh key={i} rotation={[0, 0, 0]}>
                <torusGeometry args={[1.9 - i * 0.14, 0.075, 8, 48, Math.PI * clamp01(rainbow)]} />
                <meshBasicMaterial color={glowCol(c, 1.35)} toneMapped={false} />
              </mesh>
            ))}
            <pointLight position={[0, 1.4, 0.5]} color="#ffd6f0" intensity={5 * rainbow} distance={7} decay={2} />
          </group>
        )}
      </group>
      {Array.from({ length: drops }).map((_, i) => {
        const sp = 3.2 + hash(i + seed) * 1.2;
        const y = -0.4 - (((t * sp + hash(i * 3 + seed) * 3) % 3) as number);
        return (
          <mesh key={`d${i}`} position={[(hash(i + 11) - 0.5) * 2.1, y + bob, (hash(i + 23) - 0.5) * 0.9]}>
            <capsuleGeometry args={[0.025, 0.16, 2, 6]} />
            <meshStandardMaterial color="#9fd8ff" emissive="#4cc9f0" emissiveIntensity={0.5} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A small umbrella (open) held overhead. */
export const KidUmbrella: React.FC<G & { color?: string }> = ({ color = "#ffd23f", ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.6, 0]}>
      <sphereGeometry args={[1.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.8, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 1.7, 6]} />
      <meshStandardMaterial color="#444" metalness={0.5} />
    </mesh>
  </group>
);

/** A framed photo held in the hands (texture is a simple painted dad portrait). */
const photoTex = () =>
  makeTexture("dad-photo", 128, 160, (ctx, w, h) => {
    ctx.fillStyle = "#fff8ec";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#8ecae6";
    ctx.fillRect(8, 8, w - 16, h - 36);
    ctx.fillStyle = "#5e60ce";
    ctx.fillRect(34, 86, 60, 40);
    ctx.fillStyle = "#e7b08a";
    ctx.beginPath();
    ctx.arc(64, 64, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3b2416";
    ctx.fillRect(40, 38, 48, 12);
    ctx.fillStyle = "#222";
    ctx.fillRect(54, 62, 5, 5);
    ctx.fillRect(70, 62, 5, 5);
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(64, 72, 9, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = "#555";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DAD", w / 2, h - 12);
  });
export const Photo: React.FC<G> = (g) => {
  const tx = useMemo(photoTex, []);
  return (
    <group {...g}>
      <Box size={[0.9, 1.12, 0.06]} color="#b07a4a" />
      <mesh position={[0, 0, 0.035]}>
        <planeGeometry args={[0.8, 1.0]} />
        <meshStandardMaterial map={tx} roughness={0.5} />
      </mesh>
    </group>
  );
};

/** Tally marks scratched on a wall: `n` marks in groups of five (chalk white). Width ≈ n*0.18. */
export const Tally: React.FC<G & { n: number; color?: string }> = ({ n, color = "#f8f4e3", ...g }) => (
  <group {...g}>
    {Array.from({ length: n }).map((_, i) => {
      const grp = Math.floor(i / 5);
      const k = i % 5;
      const x = grp * 1.1 + k * 0.18;
      return k < 4 ? (
        <mesh key={i} position={[x, 0, 0]}>
          <planeGeometry args={[0.05, 0.6]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ) : (
        <mesh key={i} position={[grp * 1.1 + 0.27, 0, 0.002]} rotation={[0, 0, -1.1]}>
          <planeGeometry args={[0.05, 0.95]} />
          <meshBasicMaterial color={color} />
        </mesh>
      );
    })}
  </group>
);

/* ================================ firefly ================================ */
/** A cute firefly: dark head + body, flapping wings and a glowing lantern belly. `glow` 0..1 (>1 = super bright). */
export const Firefly: React.FC<G & { t: number; glow?: number; color?: string; seed?: number; light?: number }> = ({ t, glow = 1, color = "#d8ff5c", seed = 0, light = 1, ...g }) => {
  const flap = Math.sin(t * 38 + seed) * 0.6;
  const pulse = glow * (0.85 + Math.sin(t * 4 + seed) * 0.15);
  return (
    <group {...g}>
      <mesh position={[0, 0, 0.18]}>
        <sphereGeometry args={[0.12, 14, 10]} />
        <meshStandardMaterial color="#2b2d42" roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.05, 0.03, 0.29]}>
          <sphereGeometry args={[0.035, 8, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`a${s}`} position={[s * 0.05, 0.16, 0.24]} rotation={[0.5, 0, s * 0.4]}>
          <cylinderGeometry args={[0.008, 0.008, 0.2, 4]} />
          <meshStandardMaterial color="#2b2d42" />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.1, 0.18, 4, 10]} />
        <meshStandardMaterial color="#e63946" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.02, -0.25]} scale={[1, 0.9, 1.3]}>
        <sphereGeometry args={[0.15, 16, 12]} />
        {pulse > 0.05 ? <meshBasicMaterial color={glowCol(color, 0.6 + pulse * 1.8)} toneMapped={false} /> : <meshStandardMaterial color="#8a8f5a" roughness={0.6} />}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`w${s}`} position={[s * 0.12, 0.1, -0.02]} rotation={[0.2, 0, s * (0.5 + flap)]}>
          <planeGeometry args={[0.36, 0.18]} />
          <meshStandardMaterial color="#e8f4ff" transparent opacity={0.55} side={THREE.DoubleSide} roughness={0.2} />
        </mesh>
      ))}
      {pulse > 0.05 && (
        <>
          {[0.3, 0.45].map((r, i) => (
            <mesh key={i} position={[0, -0.02, -0.25]}>
              <sphereGeometry args={[r + Math.min(2, pulse) * 0.08, 16, 12]} />
              <meshBasicMaterial color={glowCol(color, 1)} transparent opacity={(i ? 0.05 : 0.1) * Math.min(1.5, pulse)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          ))}
          {light > 0 && <pointLight position={[0, 0, -0.3]} color={color} intensity={8 * pulse * light} distance={6 + pulse * 6} decay={2} />}
        </>
      )}
    </group>
  );
};

/* ================================ stormy forest ================================ */
const Pine: React.FC<{ position: V3; s?: number; c?: string }> = ({ position, s = 1, c = "#1f3d33" }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.25, 0.35, 2.4, 7]} />
      <meshStandardMaterial color="#3a2a20" roughness={0.9} />
    </mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 3 + i * 1.6, 0]} castShadow>
        <coneGeometry args={[2.4 - i * 0.6, 2.8, 9]} />
        <meshStandardMaterial color={c} roughness={0.9} flatShading />
      </mesh>
    ))}
  </group>
);

/** Rain streaks over an area around the camera. */
export const RainStreaks: React.FC<{ t: number; center?: V3; hw?: number; hd?: number; top?: number; n?: number; color?: string; slant?: number }> = ({ t, center = [0, 0, 0], hw = 12, hd = 10, top = 14, n = 260, color = "#a9c6ff", slant = 0.15 }) => (
  <group position={center}>
    {Array.from({ length: n }).map((_, i) => {
      const y = top - (((t * (16 + hash(i) * 6) + hash(i + 7) * top) % top) as number);
      return (
        <mesh key={i} position={[(hash(i + 3) - 0.5) * 2 * hw + y * slant, y, (hash(i + 5) - 0.5) * 2 * hd]} rotation={[0, 0, slant]}>
          <boxGeometry args={[0.025, 0.7, 0.025]} />
          <meshBasicMaterial color={color} transparent opacity={0.45} />
        </mesh>
      );
    })}
  </group>
);

/** Dark stormy woods: pines all around a small clearing at the origin, a path, rain, and lightning
 *  (`flash` 0..1 brightens everything for a frame). `storm` 0..1 adds rain + dark clouds. */
export const NightForest: React.FC<{ children?: React.ReactNode; t: number; storm?: number; flash?: number; moon?: number }> = ({ children, t, storm = 1, flash = 0, moon = 0.4 }) => {
  const trees = useMemo(() => {
    const out: [number, number, number, number][] = [];
    const r = rng(42);
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2;
      const d = 7 + r() * 38;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d - 6;
      if (Math.abs(x) < 3.2 && z > -30) continue; // keep the path free
      out.push([x, z, 0.8 + r() * 0.9, i]);
    }
    return out;
  }, []);
  return (
    <group>
      <Sky top={flash > 0.3 ? "#5a6aa8" : "#070b1c"} bottom={flash > 0.3 ? "#b0b8ff" : "#22305a"} fog={[22, 80]} />
      <Reflections intensity={0.12 + flash * 0.4} />
      <hemisphereLight args={["#6a7ac8", "#1a2030", 0.95 + flash * 2.5]} />
      <directionalLight position={[12, 20, 14]} intensity={0.55} color="#8fa6ff" />
      <directionalLight position={[-10, 30, -20]} intensity={0.5 * moon + flash * 6} color="#b6c4ff" />
      <Plane size={[200, 200]} map={grassTex([40, 40])} color="#2a3a32" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -12]}>
        <planeGeometry args={[3.6, 50]} />
        <meshStandardMaterial color="#4a3b2e" roughness={0.95} />
      </mesh>
      {trees.map(([x, z, s, i]) => (
        <Pine key={i} position={[x, 0, z]} s={s} c={i % 3 ? "#1f3d33" : "#26473a"} />
      ))}
      {/* low glowing mushrooms for colour */}
      {Array.from({ length: 14 }).map((_, i) => (
        <group key={i} position={[(hash(i) - 0.5) * 14, 0, -2 - hash(i + 4) * 16]} scale={0.6 + hash(i + 8) * 0.5}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.5, 6]} />
            <meshStandardMaterial color="#f1e3c8" />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color={glowCol(["#ff70c8", "#2ec4ff", "#b15cff"][i % 3], 0.9)} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {storm > 0.02 && <RainStreaks t={t} center={[0, 0, -2]} hw={14} hd={12} n={Math.round(320 * storm)} />}
      {flash > 0.3 && (
        <mesh position={[8, 22, -40]} rotation={[0, 0, 0.2]}>
          <planeGeometry args={[0.6, 30]} />
          <meshBasicMaterial color={glowCol("#e8f0ff", 3)} toneMapped={false} />
        </mesh>
      )}
      {children}
    </group>
  );
};

/* ================================ paper boats + river ================================ */
const paperTex = (lined: boolean, tint: string) =>
  makeTexture(`paper-${lined}-${tint}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    if (lined) {
      ctx.strokeStyle = "rgba(80,120,200,0.45)";
      ctx.lineWidth = 2;
      for (let y = 14; y < h; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(230,80,90,0.5)";
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(18, h);
      ctx.stroke();
      ctx.fillStyle = "rgba(40,40,60,0.55)";
      for (let y = 24; y < h - 10; y += 14) ctx.fillRect(24, y - 5, 40 + ((y * 7) % 50), 3);
    }
  });

const boatGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    // hull: a folded-paper trough (two slanted sides + two end triangles), sail: a tall tent in the middle
    const L = 1.0, B = 0.38, T = 0.42, H = 0.42;
    const v: number[] = [];
    const tri = (a: number[], b: number[], c: number[]) => v.push(...a, ...b, ...c);
    const p = { kl: [-L * 0.55, 0, 0], kr: [L * 0.55, 0, 0], fl: [-L, H, B], fr: [L, H, B], bl: [-L, H, -B], br: [L, H, -B], sp: [0, H + T * 1.6, 0], sl: [-L * 0.5, H, 0], sr: [L * 0.5, H, 0] };
    tri(p.kl, p.kr, p.fr); tri(p.kl, p.fr, p.fl); // front side
    tri(p.kr, p.kl, p.bl); tri(p.kr, p.bl, p.br); // back side
    tri(p.kl, p.fl, p.bl); tri(p.kr, p.br, p.fr); // ends
    // sail: two faces + a little depth
    tri(p.sl, p.sr, p.sp); tri(p.sr, p.sl, p.sp);
    tri([-L * 0.5, H, 0.12], [L * 0.5, H, 0.12], [0, H + T * 1.5, 0.02]);
    tri([L * 0.5, H, -0.12], [-L * 0.5, H, -0.12], [0, H + T * 1.5, -0.02]);
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    const uv: number[] = [];
    for (let i = 0; i < v.length; i += 3) uv.push(v[i] / (2 * L) + 0.5, v[i + 1] / (H + T * 1.6));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  };
})();

/** A folded paper boat (≈2 long). `lined` gives it notebook lines + scribbles (a wish written inside). */
export const PaperBoat: React.FC<G & { tint?: string; lined?: boolean; glow?: number }> = ({ tint = "#fffdf5", lined = true, glow = 0, ...g }) => {
  const tx = useMemo(() => paperTex(lined, tint), [lined, tint]);
  return (
    <group {...g}>
      <mesh geometry={boatGeo()} castShadow>
        <meshStandardMaterial map={tx} roughness={0.85} side={THREE.DoubleSide} emissive={tint} emissiveIntensity={0.08 + glow * 0.5} />
      </mesh>
      {glow > 0.05 && <pointLight position={[0, 0.8, 0]} color="#ffe9a8" intensity={3 * glow} distance={4} decay={2} />}
    </group>
  );
};

/** An unfolded wish note: lined paper with handwritten text (canvas). ~2.4 × 1.8. */
export const WishNote: React.FC<G & { lines: string[]; w?: number }> = ({ lines, w = 2.4, ...g }) => {
  const tx = useMemo(
    () =>
      makeTexture(`wish-${lines.join("|")}`, 512, 384, (ctx, W, H) => {
        ctx.fillStyle = "#fffdf5";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(80,120,200,0.45)";
        ctx.lineWidth = 3;
        for (let y = 60; y < H; y += 52) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(230,80,90,0.6)";
        ctx.beginPath();
        ctx.moveTo(56, 0);
        ctx.lineTo(56, H);
        ctx.stroke();
        // fold creases
        ctx.strokeStyle = "rgba(0,0,0,0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.moveTo(0, 0);
        ctx.lineTo(W, H);
        ctx.moveTo(W, 0);
        ctx.lineTo(0, H);
        ctx.stroke();
        ctx.fillStyle = "#0b1a66";
        ctx.font = "bold 54px 'Trebuchet MS', 'Verdana', sans-serif";
        lines.forEach((l, i) => ctx.fillText(l, 72, 100 + i * 52, W - 90));
      }),
    [lines],
  );
  return (
    <mesh {...g}>
      <planeGeometry args={[w, w * 0.75]} />
      <meshStandardMaterial map={tx} color="#c9c2b4" roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
};

const waterTex = () =>
  makeTexture("river-water", 256, 256, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, "#2a9fd6");
    gr.addColorStop(0.5, "#3cc3ef");
    gr.addColorStop(1, "#2a9fd6");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    const r = rng(9);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 6, y + 10, x, y + 22);
      ctx.stroke();
    }
  }, { repeat: [1, 12] });

/** Height of the river surface (boats sit on it). */
export const RIVER_Y = 0.25;
/** A boat bobbing on the water at (x, z): position + gentle roll. */
export const boatOn = (x: number, z: number, t: number, seed = 0): { position: V3; rotation: V3 } => ({
  position: [x, RIVER_Y - 0.05 + Math.sin(t * 2.2 + seed) * 0.05, z],
  rotation: [Math.sin(t * 1.7 + seed) * 0.08, Math.sin(seed * 3) * 0.4 + Math.PI / 2, Math.sin(t * 2.1 + seed) * 0.08],
});

/** Sunny river through the candy town: the river runs along z (flowing toward +z) at x = 0, ~8 wide;
 *  grassy banks with flowers, trees, a little wooden bridge at z = -18 and pastel houses beyond.
 *  `end` turns the far end into a wide still pond (where the boats gather) instead. `dusk` 0..1 golden hour. */
export const RiverSet: React.FC<{ children?: React.ReactNode; t: number; dusk?: number; bridge?: boolean }> = ({ children, t, dusk = 0, bridge = true }) => {
  const wt = useMemo(waterTex, []);
  wt.offset.y = -t * 0.12;
  return (
    <group>
      <Sky top={dusk > 0.5 ? "#4a3a8a" : "#6ec6ff"} bottom={dusk > 0.5 ? "#ffb38a" : "#ffe1f0"} fog={[60, 180]} />
      <Reflections intensity={0.3} />
      <hemisphereLight args={["#cfe6ff", "#6f8a5a", 0.6]} />
      <Sun dir={[-0.4, 0.7 - dusk * 0.4, 0.6]} target={[0, 0, 0]} color={dusk > 0.5 ? "#ffa66a" : "#fff1d6"} intensity={5 - dusk * 1.5} size={30} dist={50} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 54, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[100, 300]} />
          <meshStandardMaterial map={grassTex([30, 60])} color="#b8f0a0" roughness={0.95} />
        </mesh>
      ))}
      {/* banks */}
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * 4.3, 0.2, 0]} rotation={[0, 0, s * 0.5]}>
          <boxGeometry args={[1.2, 0.5, 300]} />
          <meshStandardMaterial color="#c9a77a" roughness={0.95} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RIVER_Y, 0]} receiveShadow>
        <planeGeometry args={[8, 300]} />
        <meshStandardMaterial map={wt} color="#ffffff" roughness={0.12} metalness={0.15} envMapIntensity={1.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
        <planeGeometry args={[9, 300]} />
        <meshStandardMaterial color="#1a6f9a" />
      </mesh>
      {/* stones on the banks */}
      {Array.from({ length: 30 }).map((_, i) => (
        <mesh key={`s${i}`} position={[(i % 2 ? 1 : -1) * (4.6 + hash(i) * 1.2), 0.35, 20 - i * 3.3]} scale={[1, 0.6, 1]}>
          <icosahedronGeometry args={[0.35 + hash(i + 2) * 0.35, 0]} />
          <meshStandardMaterial color="#a8a39a" roughness={0.9} flatShading />
        </mesh>
      ))}
      {/* flowers */}
      {Array.from({ length: 80 }).map((_, i) => (
        <mesh key={`f${i}`} position={[(i % 2 ? 1 : -1) * (6 + hash(i + 3) * 14), 0.55, 24 - hash(i + 9) * 70]}>
          <sphereGeometry args={[0.16, 8, 6]} />
          <meshStandardMaterial color={RAINBOW[i % RAINBOW.length]} emissive={RAINBOW[i % RAINBOW.length]} emissiveIntensity={0.25} />
        </mesh>
      ))}
      {[[-10, 4, 1], [11, -2, 3], [-12, -14, 5], [13, -22, 6], [-9, -30, 8], [10, 12, 2], [-14, 16, 4], [16, -40, 7], [-16, -46, 9]].map(([x, z, s], i) => (
        <Tree key={i} position={[x, 0.4, z]} seed={s} />
      ))}
      {bridge && (
        <group position={[0, 0, -18]}>
          {Array.from({ length: 11 }).map((_, i) => (
            <Box key={i} size={[1.0, 0.18, 3]} color={i % 2 ? "#b07a4a" : "#a06a3c"} position={[-5 + i, 1.6 + Math.sin((i / 10) * Math.PI) * 0.8, 0]} />
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Box key={i} size={[0.15, 1.2, 0.15]} color="#8a5a32" position={[-5 + i * 2, 2.3 + Math.sin((i / 5) * Math.PI) * 0.8, s * 1.4]} />
              ))}
            </group>
          ))}
        </group>
      )}
      {Array.from({ length: 6 }).map((_, i) => (
        <HouseHD key={`h${i}`} position={[(i % 2 ? 1 : -1) * (26 + hash(i) * 8), 0.4, -40 - i * 10]} rotation={[0, (i % 2 ? -1 : 1) * 0.6, 0]} wall={["#ffc8dd", "#bde0fe", "#cdeac0", "#fff1a8", "#e0c3fc", "#ffd6a5"][i]} roof={["#c9184a", "#3a5a9b", "#2d6a4f", "#e07a00", "#7b2cbf", "#d1495b"][i]} garage={false} />
      ))}
      {children}
    </group>
  );
};

/** A crowd of paper boats on still water (the end of the river), packed in a disc. Glowing softly at dusk. */
export const BoatFlock: React.FC<{ t: number; center: V3; radius?: number; n?: number; glow?: number; reveal?: number }> = ({ t, center, radius = 7, n = 160, glow = 0.3, reveal = 1 }) => (
  <group position={center}>
    {Array.from({ length: Math.round(n * clamp01(reveal)) }).map((_, i) => {
      const a = i * 2.39996;
      const d = Math.sqrt((i + 0.5) / n) * radius;
      const b = boatOn(Math.cos(a) * d, Math.sin(a) * d, t, i);
      return <PaperBoat key={i} position={[b.position[0], b.position[1] - RIVER_Y, b.position[2]]} rotation={[b.rotation[0], a * 1.7, b.rotation[2]]} scale={0.55} glow={i % 9 === 0 ? glow : 0} tint={i % 7 === 0 ? "#fff1d0" : "#fffdf5"} />;
    })}
  </group>
);

/* ================================ snow globe + snowy street ================================ */
/** Snowflakes falling (or swirling, `swirl` > 0) in a box around `center`. */
export const Snowfall: React.FC<{ t: number; center?: V3; hw?: number; hd?: number; top?: number; n?: number; size?: number; swirl?: number; speed?: number }> = ({ t, center = [0, 0, 0], hw = 12, hd = 10, top = 14, n = 260, size = 0.07, swirl = 0, speed = 1 }) => (
  <group position={center}>
    {Array.from({ length: n }).map((_, i) => {
      const y = top - (((t * (1.4 + hash(i) * 1.2) * speed + hash(i + 7) * top) % top) as number);
      const a = t * swirl * (1 + hash(i + 2)) + i;
      return (
        <mesh key={i} position={[(hash(i + 3) - 0.5) * 2 * hw + Math.sin(t * 1.3 + i) * 0.3 + Math.cos(a) * swirl * 0.4, y, (hash(i + 5) - 0.5) * 2 * hd + Math.sin(a) * swirl * 0.4]}>
          <icosahedronGeometry args={[size * (0.7 + hash(i + 9) * 0.6), 0]} />
          <meshStandardMaterial color="#ffffff" emissive="#dfefff" emissiveIntensity={0.6} roughness={0.6} />
        </mesh>
      );
    })}
  </group>
);

/** A snow globe on a wooden base with a tiny house inside. `shake` 0..1 swirls the snow and tilts it;
 *  `glow` lights it from within. Sphere radius 1 (globe ≈ 2.6 tall). */
export const SnowGlobe: React.FC<G & { t: number; shake?: number; glow?: number; wall?: string; roof?: string; snow?: number }> = ({ t, shake = 0, glow = 0.5, wall = "#ffc8dd", roof = "#c9184a", snow = 1, ...g }) => {
  const tilt = Math.sin(t * 22) * 0.12 * shake;
  return (
    <group {...g}>
      <group rotation={[0, 0, tilt]}>
        {/* base */}
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.95, 1.15, 0.5, 32]} />
          <meshStandardMaterial color="#7a4a2a" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <torusGeometry args={[0.9, 0.05, 8, 32]} />
          <meshStandardMaterial color="#d9b44a" metalness={0.85} roughness={0.25} />
        </mesh>
        <group position={[0, 1.35, 0]}>
          {/* snowy ground disc */}
          <mesh position={[0, -0.55, 0]} scale={[1, 0.22, 1]}>
            <sphereGeometry args={[0.82, 24, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.8} emissive="#e8f4ff" emissiveIntensity={0.25} />
          </mesh>
          {/* tiny house */}
          <group position={[0, -0.38, 0]} scale={0.6}>
            <Box size={[0.8, 0.6, 0.6]} color={wall} position={[0, 0.3, 0]} />
            <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[0.66, 0.5, 4]} />
              <meshStandardMaterial color={roof} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.88, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.02, 0.5, 1.02]}>
              <coneGeometry args={[0.5, 0.4, 4]} />
              <meshStandardMaterial color="#ffffff" roughness={0.8} />
            </mesh>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 0.36, 0.305]}>
                <planeGeometry args={[0.14, 0.14]} />
                <meshBasicMaterial color={glowCol("#ffcf7a", 1.8)} toneMapped={false} />
              </mesh>
            ))}
            <Box size={[0.16, 0.28, 0.02]} color="#7a3b2a" position={[0, 0.14, 0.305]} />
            {[[-0.45, 0.25], [0.48, -0.2]].map(([x, z], i) => (
              <mesh key={i} position={[x, 0.3, z]}>
                <coneGeometry args={[0.14, 0.5, 7]} />
                <meshStandardMaterial color="#2d6a4f" />
              </mesh>
            ))}
          </group>
          {/* flakes inside */}
          {Array.from({ length: Math.round(70 * snow) }).map((_, i) => {
            const sp = shake > 0.05 ? t * (2 + hash(i) * 2) * shake : t * 0.15;
            const r = 0.25 + hash(i + 1) * 0.6;
            const a = i * 2.4 + sp;
            const y = shake > 0.05 ? Math.sin(sp * 1.3 + i) * 0.5 : 0.6 - ((t * 0.12 + hash(i + 4)) % 1.1);
            return (
              <mesh key={i} position={[Math.cos(a) * r * 0.9, y, Math.sin(a) * r * 0.9]}>
                <icosahedronGeometry args={[0.022, 0]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            );
          })}
          {/* glass */}
          <mesh>
            <sphereGeometry args={[1, 40, 28]} />
            <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.16} roughness={0.02} metalness={0} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={2.2} depthWrite={false} />
          </mesh>
          {glow > 0.02 && <pointLight position={[0, 0.2, 0.3]} color="#cfe8ff" intensity={6 * glow} distance={6} decay={2} />}
        </group>
      </group>
    </group>
  );
};

/** The candy town buried in snow, at cold dawn: snowy ground + roofs, flakes falling. Houses as in CandyTown
 *  (x = -45 + i·18, z = -15; front at z = -10). `day` 0 = blue dawn, 1 = bright snowy day. */
export const SnowTown: React.FC<{ children?: React.ReactNode; t: number; day?: number; falling?: number; houses?: number }> = ({ children, t, day = 0, falling = 1, houses = 6 }) => (
  <group>
    <Sky top={day > 0.5 ? "#5aa9e6" : "#1d2b5a"} bottom={day > 0.5 ? "#cfe4ff" : "#ffb8c6"} fog={[50, 170]} />
    <Reflections intensity={0.35} />
    <hemisphereLight args={["#d6e6ff", "#a8b8d8", 0.75 + day * 0.4]} />
    <Sun dir={[-0.5, 0.45 + day * 0.3, 0.6]} target={[0, 0, 0]} color={day > 0.5 ? "#fff6e8" : "#ffb38a"} intensity={2.5 + day * 2.5} size={26} dist={50} />
    <Plane size={[300, 300]} color="#dde6f2" position={[0, 0.01, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 9]}>
      <planeGeometry args={[200, 10]} />
      <meshStandardMaterial color="#e6eef8" roughness={0.9} />
    </mesh>
    {Array.from({ length: houses }).map((_, i) => {
      const P = [["#ffc8dd", "#c9184a", "#9b2226"], ["#bde0fe", "#3a5a9b", "#1d3557"], ["#cdeac0", "#2d6a4f", "#bc4749"], ["#fff1a8", "#e07a00", "#6a4c93"], ["#e0c3fc", "#7b2cbf", "#2a9d8f"], ["#ffd6a5", "#d1495b", "#3d5a80"]][i % 6];
      return (
        <group key={i} position={[-45 + i * 18, 0, -15]}>
          <HouseHD wall={P[0]} roof={P[1]} door={P[2]} garage={false} lit={day < 0.5} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 12.1 + 0.35, s * (2.85 + 0.2)]} rotation={[s * 0.62, 0, 0]}>
              <boxGeometry args={[17.8, 0.45, 7.4]} />
              <meshStandardMaterial color="#ffffff" roughness={0.85} emissive="#e8f2ff" emissiveIntensity={0.15} />
            </mesh>
          ))}
          {/* snow drifts against the house */}
          {[-6, -2, 4.5].map((x, k) => (
            <mesh key={k} position={[x, 0, 6.2]} scale={[2.2, 0.9, 1.4]}>
              <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
          ))}
        </group>
      );
    })}
    <Fence position={[0, 0, -5]} length={60} color="#ffffff" />
    <Lamppost position={[-9, 0, -3.8]} />
    <Lamppost position={[11, 0, -3.8]} />
    {day < 0.5 && <pointLight position={[-8, 8.8, -3.8]} intensity={14} distance={14} color="#ffd59a" />}
    {day < 0.5 && <pointLight position={[12, 8.8, -3.8]} intensity={14} distance={14} color="#ffd59a" />}
    {falling > 0.02 && <Snowfall t={t} center={[0, 0, 0]} hw={22} hd={14} top={18} n={Math.round(320 * falling)} size={0.09} />}
    {children}
  </group>
);

/** A car buried under a snow mound: only the roof + a mirror peek out. */
export const BuriedCar: React.FC<G & { color?: string; depth?: number }> = ({ color = "#c1121f", depth = 1, ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.2, 0]} castShadow>
      <boxGeometry args={[3.0, 1.0, 1.9]} />
      <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0]} scale={[3.4, 1.2 + depth * 1.1, 1.7]}>
      <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} emissive="#e8f2ff" emissiveIntensity={0.1} />
    </mesh>
    <mesh position={[0, 2.1 + depth * 0.3, 0]} scale={[1.6, 0.35, 1.0]}>
      <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} />
    </mesh>
  </group>
);

/* ================================ ice cream truck ================================ */
const truckSignTex = () =>
  makeTexture("icecream-sign", 512, 128, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ff4d8d";
    ctx.font = "bold 78px 'Comic Sans MS', 'Chalkboard SE', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ICE CREAM", w / 2, h / 2 + 4);
  });
const truckStripeTex = () =>
  makeTexture("icecream-stripe", 256, 64, (ctx, w, h) => {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = ["#ff8fab", "#ffffff", "#9fd8ff", "#ffffff"][i % 4];
      ctx.fillRect(i * 16, 0, 16, h);
    }
  });

/** An ice-cream cone: wafer cone + 1-3 scoops + a cherry. ~0.9 tall at scale 1. */
export const IceCream: React.FC<G & { scoops?: string[] }> = ({ scoops = ["#ffb3c6"], ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.25, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.16, 0.5, 12]} />
      <meshStandardMaterial color="#d9a35b" roughness={0.8} />
    </mesh>
    {scoops.map((c, i) => (
      <mesh key={i} position={[0, 0.55 + i * 0.22, 0]}>
        <sphereGeometry args={[0.19 - i * 0.015, 16, 12]} />
        <meshStandardMaterial color={c} roughness={0.55} />
      </mesh>
    ))}
    <mesh position={[0, 0.55 + scoops.length * 0.22 - 0.02, 0]}>
      <sphereGeometry args={[0.06, 10, 8]} />
      <meshStandardMaterial color="#d00000" roughness={0.3} />
    </mesh>
  </group>
);

/** A pastel ice-cream truck (≈10 long, 6 tall), driver cab at +x, serving window on its +z side.
 *  `lights` 0..1 = flashing rainbow roof bulbs, `wheel` spins the wheels, `head` headlights on. */
export const IceCreamTruck: React.FC<G & { t: number; lights?: number; wheel?: number; head?: boolean; server?: React.ReactNode }> = ({ t, lights = 1, wheel = 0, head = true, server, ...g }) => {
  const sign = useMemo(truckSignTex, []);
  const stripe = useMemo(truckStripeTex, []);
  return (
    <group {...g}>
      {/* box body */}
      <mesh position={[-1, 3.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 4.6, 4.2]} />
        <meshStandardMaterial color="#fff4f8" roughness={0.4} metalness={0.05} />
      </mesh>
      {/* stripe band */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[-1, 1.4, s * 2.105]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[7.4, 0.7]} />
          <meshStandardMaterial map={stripe} roughness={0.5} />
        </mesh>
      ))}
      {/* cab */}
      <mesh position={[3.9, 2.4, 0]} castShadow>
        <boxGeometry args={[2.6, 3.0, 4.0]} />
        <meshStandardMaterial color="#ff8fab" roughness={0.4} />
      </mesh>
      <mesh position={[4.0, 4.2, 0]} castShadow>
        <boxGeometry args={[2.2, 1.0, 3.8]} />
        <meshStandardMaterial color="#ff8fab" roughness={0.4} />
      </mesh>
      <mesh position={[5.1, 3.7, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.4, 1.4]} />
        <meshStandardMaterial color="#9fd8ff" roughness={0.05} metalness={0.4} emissive="#6fb8ff" emissiveIntensity={0.15} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={`cw${s}`} position={[4.0, 3.8, s * 2.01]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[1.6, 1.2]} />
          <meshStandardMaterial color="#9fd8ff" roughness={0.05} metalness={0.4} />
        </mesh>
      ))}
      {/* bumper + headlights */}
      <Box size={[0.4, 0.5, 4.2]} color="#d9dde3" position={[5.3, 0.9, 0]} />
      {[1, -1].map((s) => (
        <group key={`hl${s}`} position={[5.22, 1.7, s * 1.4]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.32, 0.15, 16]} />
            <meshBasicMaterial color={head ? glowCol("#fff6d8", 2.2) : new THREE.Color("#ddd")} toneMapped={!head} />
          </mesh>
        </group>
      ))}
      {head && <Shaft from={[5.4, 1.7, 0]} to={[16, 0, 0]} width={3.4} color="#fff3c4" opacity={0.08} />}
      {/* serving window on +z: awning + counter + glow */}
      <mesh position={[-1.2, 3.4, 2.11]}>
        <planeGeometry args={[3.6, 1.9]} />
        <meshBasicMaterial color={glowCol("#ffe2b8", 0.6)} toneMapped={false} />
      </mesh>
      <Box size={[3.8, 0.15, 0.9]} color="#d9dde3" position={[-1.2, 2.4, 2.5]} />
      <Box size={[3.8, 1.5, 0.8]} color="#ffd6e8" position={[-1.2, 1.6, 2.45]} />
      {server && <group position={[-1.2, -1.75, 2.45]}>{server}</group>}
      <group position={[-1.2, 4.6, 2.5]} rotation={[0.5, 0, 0]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Box key={i} size={[0.5, 0.06, 1.1]} color={i % 2 ? "#ffffff" : "#ff4d8d"} position={[-1.75 + i * 0.5, 0, 0]} />
        ))}
      </group>
      <pointLight position={[-1.2, 4.2, 4.2]} color="#ffd9a8" intensity={5} distance={8} decay={2} />
      {/* sign panel */}
      {[1, -1].map((s) => (
        <mesh key={`sg${s}`} position={[-1, 5.0, s * 2.11]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[4.4, 1.0]} />
          <meshStandardMaterial map={sign} roughness={0.5} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.3} />
        </mesh>
      ))}
      {/* giant cone on the roof */}
      <IceCream position={[-1.5, 5.4, 0]} scale={2.6} scoops={["#ffb3c6", "#c7f9cc", "#9fd8ff"]} />
      {/* rainbow bulbs around the roof edge */}
      {Array.from({ length: 18 }).map((_, i) => {
        const on = lights > 0.05 && Math.floor(t * 6 + i) % 3 !== 0;
        const c = RAINBOW[i % RAINBOW.length];
        const x = -4.6 + (i % 9) * 0.9;
        const z = i < 9 ? 2.15 : -2.15;
        return (
          <mesh key={`bl${i}`} position={[x, 5.55, z]}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshBasicMaterial color={on ? glowCol(c, 1.4 + lights) : new THREE.Color(c).multiplyScalar(0.4)} toneMapped={!on} />
          </mesh>
        );
      })}
      {lights > 0.05 && (
        <>
          <pointLight position={[-1, 6.5, 3]} color={RAINBOW[Math.floor(t * 3) % RAINBOW.length]} intensity={14 * lights} distance={14} decay={2} />
          <pointLight position={[-1, 6.5, -3]} color={RAINBOW[(Math.floor(t * 3) + 4) % RAINBOW.length]} intensity={10 * lights} distance={12} decay={2} />
        </>
      )}
      {/* wheels */}
      {[[3.6, 2.05], [3.6, -2.05], [-3.0, 2.05], [-3.0, -2.05]].map(([x, z], i) => (
        <group key={`w${i}`} position={[x, 0.75, z]} rotation={[Math.PI / 2, wheel, 0]}>
          <mesh>
            <cylinderGeometry args={[0.75, 0.75, 0.5, 20]} />
            <meshStandardMaterial color="#1d1f25" roughness={0.8} />
          </mesh>
          <mesh position={[0, z > 0 ? 0.26 : -0.26, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.05, 16]} />
            <meshStandardMaterial color="#d9dde3" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** A fluffy bunny: round body, big ears, cotton tail. `hop` 0..1 hop height phase. ~1.1 tall. */
export const Bunny: React.FC<G & { t?: number; color?: string; hop?: number; eat?: number }> = ({ t = 0, color = "#f4ede4", hop = 0, eat = 0, ...g }) => {
  const h = Math.abs(Math.sin(hop * Math.PI)) * 0.5;
  const ear = Math.sin(t * 3) * 0.08;
  return (
    <group {...g}>
      <group position={[0, h, 0]}>
        <mesh position={[0, 0.42, 0]} scale={[0.95, 0.85, 1.15]}>
          <sphereGeometry args={[0.45, 20, 14]} />
          <meshStandardMaterial color={color} roughness={0.95} />
        </mesh>
        <group position={[0, 0.85 - eat * 0.15, 0.38 + eat * 0.08]} rotation={[eat * 0.4, 0, 0]}>
          <mesh>
            <sphereGeometry args={[0.32, 20, 14]} />
            <meshStandardMaterial color={color} roughness={0.95} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.13, 0.25, -0.05]} rotation={[-0.15, 0, s * (-0.12 + ear * s)]}>
              <mesh position={[0, 0.32, 0]} scale={[1, 1, 0.5]}>
                <capsuleGeometry args={[0.09, 0.5, 4, 10]} />
                <meshStandardMaterial color={color} roughness={0.95} />
              </mesh>
              <mesh position={[0, 0.32, 0.04]} scale={[0.6, 0.85, 0.3]}>
                <capsuleGeometry args={[0.09, 0.5, 4, 10]} />
                <meshStandardMaterial color="#ffb3c6" roughness={0.9} />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`e${s}`} position={[s * 0.13, 0.05, 0.27]}>
              <sphereGeometry args={[0.055, 10, 8]} />
              <meshStandardMaterial color="#111" roughness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, -0.06, 0.31]}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#ff8fab" />
          </mesh>
        </group>
        <mesh position={[0, 0.4, -0.5]}>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshStandardMaterial color="#ffffff" roughness={1} />
        </mesh>
      </group>
    </group>
  );
};

/** A dark old park at midnight: dark grass, a rusty swing set and slide, benches, trees, two warm lampposts
 *  (lit), stars + moon glow. Clearing at the origin; the street runs along z = 10. */
export const NightPark: React.FC<{ children?: React.ReactNode; t: number; lamps?: number }> = ({ children, t, lamps = 1 }) => (
  <group>
    <Sky top="#060a24" bottom="#2a2f6a" fog={[40, 140]} />
    <Reflections intensity={0.16} />
    <hemisphereLight args={["#6b7fd6", "#14182a", 0.55]} />
    <directionalLight position={[-20, 30, -40]} intensity={0.8} color="#b6c4ff" />
    <NightStars />
    <Plane size={[300, 300]} map={grassTex([50, 50])} color="#4a6a58" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10]}>
      <planeGeometry args={[200, 8]} />
      <meshStandardMaterial color="#2c2f3a" roughness={0.7} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
      <circleGeometry args={[7, 40]} />
      <meshStandardMaterial color="#6a5f55" roughness={0.95} />
    </mesh>
    {/* swing set */}
    <group position={[-9, 0, -9]} rotation={[0, 0.4, 0]}>
      {[-3, 3].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.5, 0.8]} rotation={[0.3, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 5.2, 8]} />
            <meshStandardMaterial color="#b5523b" metalness={0.5} roughness={0.6} />
          </mesh>
          <mesh position={[x, 2.5, -0.8]} rotation={[-0.3, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 5.2, 8]} />
            <meshStandardMaterial color="#b5523b" metalness={0.5} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.95, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 6.2, 8]} />
        <meshStandardMaterial color="#b5523b" metalness={0.5} roughness={0.6} />
      </mesh>
      {[-1.4, 1.4].map((x, i) => (
        <group key={x} position={[x, 4.95, 0]} rotation={[Math.sin(t * 1.2 + i) * 0.15, 0, 0]}>
          {[-0.4, 0.4].map((dx) => (
            <mesh key={dx} position={[dx, -1.6, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 3.2, 4]} />
              <meshStandardMaterial color="#888" metalness={0.6} />
            </mesh>
          ))}
          <Box size={[1.0, 0.1, 0.4]} color="#ffb703" position={[0, -3.2, 0]} />
        </group>
      ))}
    </group>
    {/* slide */}
    <group position={[10, 0, -10]} rotation={[0, -0.5, 0]}>
      <Box size={[1.6, 4, 1.6]} color="#4361ee" position={[0, 2, 0]} />
      <mesh position={[0, 2, 2.6]} rotation={[0.75, 0, 0]}>
        <boxGeometry args={[1.2, 0.15, 5.2]} />
        <meshStandardMaterial color="#ff4d8d" roughness={0.3} />
      </mesh>
    </group>
    <Bench position={[-6, 0, -3]} rotation={[0, 0.6, 0]} />
    <Bench position={[6.5, 0, -3.5]} rotation={[0, -0.6, 0]} />
    {[[-15, -16, 1], [14, -18, 3], [-3, -22, 5], [20, -6, 6], [-20, -4, 8], [5, -28, 2], [-26, -20, 4], [26, -24, 9]].map(([x, z, s], i) => (
      <Tree key={i} position={[x, 0, z]} seed={s} />
    ))}
    <Lamppost position={[-4, 0, 6.5]} />
    <Lamppost position={[9, 0, 6.5]} />
    {lamps > 0 && <pointLight position={[-3, 8.6, 6.5]} intensity={26 * lamps} distance={20} color="#ffd59a" decay={2} />}
    {lamps > 0 && <pointLight position={[10, 8.6, 6.5]} intensity={26 * lamps} distance={20} color="#ffd59a" decay={2} />}
    {Array.from({ length: 30 }).map((_, i) => (
      <mesh key={`ff${i}`} position={[(hash(i + 9) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 0.6, 0.6 + hash(i + 2) * 4 + Math.sin(t * 1.1 + i) * 0.3, 2 - hash(i + 5) * 20]}>
        <sphereGeometry args={[0.05, 6, 4]} />
        <meshBasicMaterial color={glowCol("#fff3a0", 1.5 + Math.sin(t * 5 + i * 3) * 1.2)} toneMapped={false} />
      </mesh>
    ))}
    {children}
  </group>
);
