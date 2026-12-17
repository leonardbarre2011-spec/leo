// "Heart & worry" kit: flowers that sprout on a head (sorry flowers), buzzing bees, the glowing
// best-friend string, the worry backpack (wearable, any size), floor cracks and a night animal shelter.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { headCenterHD, headTopHD, type LookHD } from "./CharacterHD";
import { Reflections, Sky } from "./Stage";
import { Practical, Spot } from "./Polish";
import { Box } from "./props";
import { MoonHD, NightStars } from "./props3";
import { Puppy } from "./props4";
import { concreteTex, grassTex, makeTexture, rng, signTex, woodTex } from "./textures";
import { clamp, ease } from "./anim";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
const glowC = (c: string, k = 1.8) => new THREE.Color(c).multiplyScalar(k);

/* ================================ FLOWERS ================================ */
export const PETALS = ["#ff5fa2", "#ffd23f", "#ff8fab", "#b15cff", "#ff9f1c", "#ffffff", "#4cc9f0", "#ef476f"];

/** one flower, stem along +y; `open` 0..1 unfolds the petals */
export const Flower3D: React.FC<G & { color?: string; open?: number; petals?: number; stem?: number; lod?: boolean }> = ({ color = "#ff5fa2", open = 1, petals = 7, stem = 0.45, lod = false, ...g }) => {
  const np = lod ? 5 : petals;
  return (
    <group {...g}>
      <mesh position={[0, stem / 2, 0]}>
        <cylinderGeometry args={[0.035, 0.045, stem, 6]} />
        <meshStandardMaterial color="#3fa34d" roughness={0.6} />
      </mesh>
      {!lod && (
        <mesh position={[0.09, stem * 0.45, 0]} rotation={[0, 0, -0.9]} scale={[1, 0.28, 0.5]}>
          <sphereGeometry args={[0.13, 10, 8]} />
          <meshStandardMaterial color="#52b85f" roughness={0.55} />
        </mesh>
      )}
      <group position={[0, stem, 0]}>
        {Array.from({ length: np }).map((_, i) => {
          const a = (i / np) * Math.PI * 2;
          const tilt = 1.45 - open * 1.05;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh position={[0.17 * Math.sin(tilt + 0.2), 0.12 * Math.cos(tilt), 0]} rotation={[0, 0, -tilt]} scale={[1, 0.22, 0.62]}>
                <sphereGeometry args={[0.17, lod ? 8 : 12, lod ? 6 : 8]} />
                <meshPhysicalMaterial color={color} roughness={0.45} sheen={0.6} sheenColor="#ffffff" emissive={color} emissiveIntensity={0.12} />
              </mesh>
            </group>
          );
        })}
        <mesh position={[0, 0.05, 0]} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.1, 12, 8]} />
          <meshStandardMaterial color={color === "#ffd23f" ? "#7a3b1f" : "#ffc531"} roughness={0.7} emissive="#ffb000" emissiveIntensity={0.15} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Flowers sprouting all over a head. `count` (may be fractional) is how many are out — each new one pops.
 * Past ~24 they stack up into a towering bouquet (layers further out and higher).
 */
export const FlowerHead: React.FC<{ look: LookHD; position: V3; rotation?: V3; count: number; seed?: number; palette?: string[]; scale?: number }> = ({ look, position, rotation = [0, 0, 0], count, seed = 1, palette = PETALS, scale = 1 }) => {
  const cy = headCenterHD(look);
  const r = (headTopHD(look) - cy) * 1.02;
  const n = Math.ceil(count);
  const items = useMemo(() => {
    const rnd = rng(seed * 97 + 13);
    return Array.from({ length: 160 }).map((_, i) => {
      const layer = Math.floor(i / 24);
      const k = (i % 24) / 24;
      const th = i * 2.39996 + rnd() * 0.4;
      const phi = Math.min(Math.sin(th) > 0.2 ? 0.7 : 1.2, 0.15 + Math.sqrt(k) * 1.15 + layer * 0.04);
      const rr = r * (1 + layer * 0.32);
      const lift = layer * r * 0.45;
      const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const e = new THREE.Euler().setFromQuaternion(q);
      return { p: [dir.x * rr, dir.y * rr + lift, dir.z * rr] as V3, rot: [e.x, e.y, e.z] as V3, color: palette[Math.floor(rnd() * palette.length)], s: (0.8 + rnd() * 0.45) * (1 + layer * 0.05), stem: 0.25 + rnd() * 0.3 };
    });
  }, [seed, r, palette]);
  return (
    <group position={[position[0], position[1] + cy, position[2]]} rotation={rotation}>
      {items.slice(0, n).map((f, i) => {
        const age = clamp(count - i);
        const pop = ease.outBack(clamp(age * 2.2));
        if (pop <= 0.001) return null;
        return <Flower3D key={i} position={f.p} rotation={f.rot} color={f.color} scale={f.s * pop * look.size * scale * 1.25} open={clamp(age * 1.6)} stem={f.stem} lod={i > 30} />;
      })}
    </group>
  );
};

/* ================================ BEES ================================ */
const beeTex = () =>
  makeTexture("bee-stripes", 128, 64, (ctx, w, h) => {
    ctx.fillStyle = "#ffcb1f";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1b1410";
    for (let i = 0; i < 3; i++) ctx.fillRect(w * (0.22 + i * 0.24), 0, w * 0.1, h);
  });

export const Bee: React.FC<G & { t: number }> = ({ t, ...g }) => {
  const flap = Math.sin(t * 80) * 0.6;
  return (
    <group {...g}>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1.35, 1]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial map={beeTex()} roughness={0.5} />
      </mesh>
      <mesh position={[0.22, 0.02, 0]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#1b1410" roughness={0.4} />
      </mesh>
      {[-0.04, 0.04].map((z) => (
        <mesh key={z} position={[0.29, 0.06, z * 1.6]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.16, s * 0.1]} rotation={[s * (0.5 + flap), 0, 0.2]} scale={[1, 0.08, 0.55]}>
          <sphereGeometry args={[0.2, 12, 8]} />
          <meshPhysicalMaterial color="#e8f6ff" transparent opacity={0.55} roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
};

/** a little swarm buzzing around a point */
export const BeeSwarm: React.FC<{ center: V3; t: number; n?: number; radius?: number; seed?: number }> = ({ center, t, n = 8, radius = 1.6, seed = 3 }) => {
  const b = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: n }).map(() => ({ ph: r() * 6.28, sp: 1.2 + r() * 1.4, rr: radius * (0.6 + r() * 0.6), y: (r() - 0.5) * radius * 0.8, w: 2 + r() * 3 }));
  }, [n, radius, seed]);
  return (
    <group position={center}>
      {b.map((q, i) => {
        const a = q.ph + t * q.sp;
        const p: V3 = [Math.cos(a) * q.rr, q.y + Math.sin(t * q.w + i) * 0.25, Math.sin(a) * q.rr];
        return <Bee key={i} t={t + i} position={p} rotation={[0, -a + Math.PI, Math.sin(t * 6 + i) * 0.2]} />;
      })}
    </group>
  );
};

/* ================================ GLOWING STRING ================================ */
/** a glowing string through `pts`; `reveal` 0..1 draws it from the first point; little sparks run along it */
export const GlowString: React.FC<{ pts: V3[]; t: number; color?: string; reveal?: number; width?: number; sparks?: number; light?: boolean }> = ({ pts, t, color = "#ff5fa2", reveal = 1, width = 0.05, sparks = 6, light = true }) => {
  const key = pts.map((p) => p.map((v) => v.toFixed(2)).join(",")).join("|");
  const { curve, core, halo } = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.4);
    const seg = Math.max(40, Math.round(c.getLength() * 8));
    return { curve: c, core: new THREE.TubeGeometry(c, seg, width, 8, false), halo: new THREE.TubeGeometry(c, seg, width * 3.2, 8, false) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, width]);
  const rv = clamp(reveal);
  const cnt = (g: THREE.TubeGeometry) => Math.floor(((g.index?.count ?? 0) * rv) / 6) * 6;
  core.setDrawRange(0, cnt(core));
  halo.setDrawRange(0, cnt(halo));
  const tip = curve.getPointAt(Math.max(0.001, rv));
  return (
    <group>
      <mesh geometry={core}>
        <meshBasicMaterial color={glowC(color, 1.5)} toneMapped={false} />
      </mesh>
      <mesh geometry={halo}>
        <meshBasicMaterial color={glowC(color, 1.2)} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {Array.from({ length: sparks }).map((_, i) => {
        const u = ((t * 0.18 + i / sparks) % 1) * rv;
        const p = curve.getPointAt(u);
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[width * 2.4, 10, 8]} />
            <meshBasicMaterial color={glowC("#ffffff", 2)} toneMapped={false} />
          </mesh>
        );
      })}
      {rv < 1 && rv > 0 && (
        <mesh position={tip}>
          <sphereGeometry args={[width * 4, 12, 10]} />
          <meshBasicMaterial color={glowC(color, 2.6)} transparent opacity={0.9} toneMapped={false} />
        </mesh>
      )}
      {light && <pointLight position={tip} color={color} intensity={6} distance={7} />}
    </group>
  );
};

/** where the string leaves a character's chest */
export const chestOf = (look: LookHD, p: V3, rotY = 0, out = 0.55): V3 => [p[0] + Math.sin(rotY) * out * look.size, p[1] + headCenterHD(look) * 0.6, p[2] + Math.cos(rotY) * out * look.size];

/** a glowing heart knot on the chest */
export const HeartKnot: React.FC<{ position: V3; color?: string; t: number }> = ({ position, color = "#ff5fa2", t }) => (
  <group position={position}>
    <mesh scale={1 + Math.sin(t * 6) * 0.08}>
      <sphereGeometry args={[0.13, 14, 10]} />
      <meshBasicMaterial color={glowC(color, 2.4)} toneMapped={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[0.32, 14, 10]} />
      <meshBasicMaterial color={glowC(color, 1)} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

/* ================================ BACKPACK ================================ */
const zipTex = () =>
  makeTexture("pack-zip", 32, 256, (ctx, w, h) => {
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#9a9a9a";
    for (let y = 0; y < h; y += 8) ctx.fillRect(y % 16 ? 4 : 14, y, 14, 4);
  });

/** a chunky school backpack, back panel at z = 0 facing -z (wearer side), front pocket toward +z */
export const Backpack: React.FC<G & { color?: string; accent?: string; patch?: string; strain?: number; t?: number; label?: string }> = ({ color = "#e63946", accent = "#1d3557", patch, strain = 0, t = 0, label, ...g }) => {
  const bulge = 1 + strain * 0.12 + Math.sin(t * 9) * strain * 0.015;
  return (
    <group {...g}>
      <group scale={[bulge, 1, bulge]}>
        <RoundedBox args={[1.6, 2.0, 0.9]} radius={0.32} smoothness={4} position={[0, 1.0, 0.45]} castShadow>
          <meshPhysicalMaterial color={color} roughness={0.75} sheen={0.5} sheenColor="#ffffff" />
        </RoundedBox>
        {/* top flap */}
        <RoundedBox args={[1.5, 0.5, 0.96]} radius={0.2} smoothness={3} position={[0, 1.88, 0.47]} castShadow>
          <meshPhysicalMaterial color={accent} roughness={0.7} sheen={0.4} />
        </RoundedBox>
        {/* front pocket */}
        <RoundedBox args={[1.2, 0.9, 0.36]} radius={0.16} smoothness={3} position={[0, 0.62, 0.98]} castShadow>
          <meshPhysicalMaterial color={accent} roughness={0.72} sheen={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.98, 1.17]} rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[0.06, 1.0]} />
          <meshStandardMaterial map={zipTex()} roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.45, 0.94, 1.18]}>
          <boxGeometry args={[0.08, 0.2, 0.04]} />
          <meshStandardMaterial color="#d9dde3" metalness={0.9} roughness={0.25} />
        </mesh>
        {label && (
          <mesh position={[0, 0.62, 1.17]}>
            <planeGeometry args={[1.1, 0.42]} />
            <meshStandardMaterial map={tagTex(label, "#c1121f", "#ffffff")} roughness={0.5} />
          </mesh>
        )}
        {patch && (
          <mesh position={[0, 1.45, 0.91]}>
            <circleGeometry args={[0.22, 24]} />
            <meshStandardMaterial color={patch} roughness={0.5} emissive={patch} emissiveIntensity={0.15} />
          </mesh>
        )}
        {/* side bottle pockets */}
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[0.2, 0.7, 0.62]} radius={0.08} smoothness={2} position={[s * 0.86, 0.5, 0.45]}>
            <meshStandardMaterial color={accent} roughness={0.8} />
          </RoundedBox>
        ))}
        {/* grab handle + straps on the wearer side */}
        <mesh position={[0, 2.18, 0.2]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.18, 0.04, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#222" roughness={0.6} />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} position={[x, 1.05, -0.08]} scale={[1, 1, 0.5]}>
            <torusGeometry args={[0.8, 0.07, 6, 18, Math.PI]} />
            <meshStandardMaterial color="#2b2d42" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** a backpack on a character's back, scaled by worry; very big ones rest/drag on the floor */
export const BackpackOn: React.FC<{ look: LookHD; position: V3; rotY?: number; size?: number; color?: string; accent?: string; patch?: string; strain?: number; t?: number; tilt?: number; label?: string }> = ({ look, position, rotY = 0, size = 1, color, accent, patch, strain, t, tilt = 0, label }) => {
  const s = look.size * 0.85 * size;
  const back = -0.5 * look.size - 0.02;
  const y = Math.max(0, 3.1 * look.size - 1.1 * s);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Backpack position={[0, y, back - (size > 1.6 ? s * 0.05 : 0)]} rotation={[tilt, Math.PI, 0]} scale={s} color={color} accent={accent} patch={patch} strain={strain} t={t} label={label} />
    </group>
  );
};

/** spidery floor cracks spreading from a point (decal) */
const crackTex = (seed: number) =>
  makeTexture(`cracks-${seed}`, 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const r = rng(seed);
    ctx.strokeStyle = "rgba(25,20,18,0.95)";
    ctx.lineCap = "round";
    const branch = (x: number, y: number, a: number, len: number, wd: number, d: number) => {
      if (d > 4 || len < 8) return;
      let cx = x, cy = y;
      ctx.lineWidth = wd;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const steps = 6;
      for (let i = 0; i < steps; i++) {
        a += (r() - 0.5) * 0.7;
        cx += (Math.cos(a) * len) / steps;
        cy += (Math.sin(a) * len) / steps;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
      branch(cx, cy, a + 0.5 + r() * 0.3, len * 0.6, wd * 0.65, d + 1);
      if (r() > 0.4) branch(cx, cy, a - 0.5 - r() * 0.3, len * 0.55, wd * 0.6, d + 1);
    };
    for (let i = 0; i < 9; i++) branch(w / 2, h / 2, (i / 9) * Math.PI * 2 + r() * 0.3, 90 + r() * 60, 7, 0);
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 60);
    g.addColorStop(0, "rgba(20,15,12,0.7)");
    g.addColorStop(1, "rgba(20,15,12,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

export const FloorCracks: React.FC<{ position: V3; size?: number; grow?: number; seed?: number }> = ({ position, size = 4, grow = 1, seed = 5 }) =>
  grow <= 0 ? null : (
    <mesh position={[position[0], position[1] + 0.035, position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={size * ease.out(clamp(grow))}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial map={crackTex(seed)} transparent depthWrite={false} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );

/** a peanut-sized backpack (for the baby) is just Backpack scaled; a giant "TAXES" stamp for dad */
export const tagTex = (text: string, bg = "#1d3557", fg = "#ffffff") => signTex(text, bg, fg, 512, 192);

/* ================================ NIGHT SHELTER ================================ */
const shelterSign = () => signTex("ANIMAL SHELTER", "#2a9d8f", "#fff8e1", 1024, 256);

/** a little animal shelter at the end of a dark road: building, sign, fence, kennel, one warm lamp. Kennel at [3, 0, -2]. */
export const NightShelter: React.FC<{ children?: React.ReactNode; lamp?: number; moon?: number }> = ({ children, lamp = 1, moon = 1 }) => (
  <group>
    <Sky top="#050a22" bottom="#24306a" fog={[30, 120]} />
    <Reflections intensity={0.14} />
    <hemisphereLight args={["#5d76c4", "#141626", 0.5]} />
    <directionalLight position={[-20, 30, -30]} intensity={0.7 * moon} color="#b6c4ff" castShadow shadow-mapSize={[1024, 1024]} />
    <NightStars />
    <MoonHD position={[-30, 34, -90]} radius={7} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial map={grassTex([50, 50])} color="#40584a" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 9]} receiveShadow>
      <planeGeometry args={[200, 7]} />
      <meshStandardMaterial map={concreteTex([30, 1], "#4a4d58")} roughness={0.85} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1]} receiveShadow>
      <planeGeometry args={[18, 12]} />
      <meshStandardMaterial map={concreteTex([3, 2], "#7a7468")} roughness={0.9} />
    </mesh>
    {/* building */}
    <group position={[-2, 0, -7]}>
      <Box size={[14, 6.5, 6]} position={[0, 3.25, 0]} color="#c9b79c" map={woodTex("#b39b7a", [3, 2])} />
      <mesh position={[0, 7.1, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[15, 1.2, 7]} />
        <meshStandardMaterial color="#5b3a32" roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.4, 3.05]}>
        <planeGeometry args={[7.6, 1.9]} />
        <meshStandardMaterial map={shelterSign()} roughness={0.4} emissive="#ffffff" emissiveMap={shelterSign()} emissiveIntensity={0.25} />
      </mesh>
      <Box size={[2.2, 3.8, 0.2]} position={[3.8, 1.9, 3.05]} color="#264653" />
      {[-4.5, -1.5].map((x) => (
        <mesh key={x} position={[x, 2.8, 3.06]}>
          <planeGeometry args={[2.0, 1.6]} />
          <meshStandardMaterial color="#ffcf7a" emissive="#ffb347" emissiveIntensity={0.9 * lamp} />
        </mesh>
      ))}
      <pointLight position={[-3, 2.8, 4.5]} color="#ffb347" intensity={14 * lamp} distance={10} />
    </group>
    {/* chain fence */}
    {Array.from({ length: 9 }).map((_, i) => (
      <group key={i} position={[-10 + i * 2.6, 0, 4.2]}>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#9aa1ab" metalness={0.8} roughness={0.35} />
        </mesh>
        {i < 8 && i !== 4 && i !== 5 && (
          <mesh position={[1.3, 1.35, 0]}>
            <planeGeometry args={[2.6, 2.4]} />
            <meshStandardMaterial color="#aeb6c2" metalness={0.7} roughness={0.4} transparent opacity={0.22} side={THREE.DoubleSide} wireframe />
          </mesh>
        )}
      </group>
    ))}
    {/* kennel */}
    <group position={[3, 0, -2]} rotation={[0, -0.3, 0]}>
      <Box size={[2.6, 1.9, 2.4]} position={[0, 0.95, 0]} color="#b5523b" map={woodTex("#a0462f", [1, 1])} />
      <mesh position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.1, 1.1, 4]} />
        <meshStandardMaterial color="#3a2a20" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.75, 1.22]}>
        <circleGeometry args={[0.6, 20]} />
        <meshStandardMaterial color="#120d0a" />
      </mesh>
      <mesh position={[0, 0.06, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 20]} />
        <meshStandardMaterial color="#9aa1ab" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
    {/* lamp post with a warm pool */}
    <group position={[6.5, 0, 2.5]}>
      <mesh position={[0, 3, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 6, 8]} />
        <meshStandardMaterial color="#2b2d42" metalness={0.6} roughness={0.4} />
      </mesh>
      <Practical position={[-0.5, 5.9, 0]} color="#ffcf7a" intensity={0} r={0.3} />
    </group>
    <Spot pos={[6.0, 5.8, 2.5]} target={[3.5, 0, -0.5]} color="#ffcf7a" intensity={260 * lamp} angle={0.75} penumbra={0.7} />
    {children}
  </group>
);

export { Puppy };
