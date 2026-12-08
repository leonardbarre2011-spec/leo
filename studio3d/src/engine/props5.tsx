// Props for "Every time my son sneezes, he clones himself": sneeze burst, pollen,
// instanced clone crowd (hundreds of kids), detailed fridge, graded test paper.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { clamp, ease } from "./anim";
import { makeTexture, rng } from "./textures";
import { faceHDTex } from "./faceHD";
import type { LookHD } from "./CharacterHD";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode }> = ({ size, r, children, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow receiveShadow {...g}>
    {children}
  </RoundedBox>
);
const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;

/* ------------------------------ sneeze ------------------------------ */

const mistTex = () =>
  makeTexture("sneeze-mist2", 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(215,248,232,1)");
    g.addColorStop(0.45, "rgba(170,225,215,0.7)");
    g.addColorStop(1, "rgba(170,225,215,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

/** A sneeze: a cone of soft mist puffs + droplets shooting along local +z. t in seconds since the sneeze. */
export const SneezeBurst: React.FC<G & { t: number; size?: number; seed?: number; reach?: number }> = ({ t, size = 1, seed = 2, reach = 1, ...g }) => {
  const parts = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 34 }, () => ({ a: r() * Math.PI * 2, s: r() * 0.55, v: 2.4 + r() * 4, sz: 0.5 + r() * 0.8, d: r() < 0.3 }));
  }, [seed]);
  if (t < 0 || t > 1.6) return null;
  const map = mistTex();
  return (
    <group {...g} scale={size}>
      {parts.map((p, i) => {
        const k = 1 - Math.exp(-t * 4);
        const dist = p.v * k * 0.8 * reach;
        const spread = p.s * dist;
        const x = Math.cos(p.a) * spread;
        const y = Math.sin(p.a) * spread - (p.d ? t * t * 2 : 0);
        const fade = clamp(1 - t / 1.4);
        if (p.d)
          return (
            <mesh key={i} position={[x, y, dist * 1.2]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              <meshStandardMaterial color="#dff3ff" roughness={0.05} metalness={0.2} transparent opacity={fade} />
            </mesh>
          );
        return (
          <sprite key={i} position={[x, y, dist]} scale={(p.sz + k * 1.6) * (0.6 + p.s)}>
            <spriteMaterial map={map} transparent opacity={0.85 * fade} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Drifting pollen specks in a box around `position`. */
export const Pollen: React.FC<{ t: number; position?: V3; area?: V3; count?: number; color?: string }> = ({ t, position = [0, 0, 0], area = [10, 6, 10], count = 90, color = "#ffd23f" }) => {
  const ps = useMemo(() => {
    const r = rng(17);
    return Array.from({ length: count }, () => [r(), r(), r(), r() * 6.28, 0.04 + r() * 0.06] as const);
  }, [count]);
  return (
    <group position={position}>
      {ps.map(([x, y, z, ph, s], i) => (
        <mesh key={i} position={[(x - 0.5) * area[0] + Math.sin(t * 0.9 + ph) * 0.6, y * area[1] + Math.sin(t * 1.3 + ph * 2) * 0.3, (z - 0.5) * area[2] + t * 0.8 - Math.floor((z * area[2] + t * 0.8) / area[2]) * area[2]]}>
          <sphereGeometry args={[s, 6, 5]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

/* --------------------------- clone crowd --------------------------- */

export type Spot = { p: V3; ry: number; ph: number };

/** Grid / ring layout helpers for a crowd. */
export const crowdSpots = (n: number, opts: { center?: V3; inner?: number; outer?: number; seed?: number; face?: V3; rect?: [number, number] } = {}): Spot[] => {
  const { center = [0, 0, 0], inner = 0, outer = 20, seed = 5, face, rect } = opts;
  const r = rng(seed);
  const out: Spot[] = [];
  let tries = 0;
  while (out.length < n && tries < n * 60) {
    tries++;
    let x: number, z: number;
    if (rect) {
      x = (r() - 0.5) * rect[0];
      z = (r() - 0.5) * rect[1];
    } else {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(inner * inner + r() * (outer * outer - inner * inner));
      x = Math.cos(a) * d;
      z = Math.sin(a) * d;
    }
    if (rect && Math.hypot(x, z) < inner) continue;
    const p: V3 = [center[0] + x, center[1], center[2] + z];
    if (out.some((o) => Math.hypot(o.p[0] - p[0], o.p[2] - p[2]) < 2.3)) continue;
    const ry = face ? Math.atan2(face[0] - p[0], face[2] - p[2]) + (r() - 0.5) * 0.5 : r() * 6.28;
    out.push({ p, ry, ph: r() * 6.28 });
  }
  return out;
};

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpV = new THREE.Vector3();
const tmpQ2 = new THREE.Quaternion();
const tmpE2 = new THREE.Euler();

type Part = { geo: THREE.BufferGeometry; mat: THREE.Material; off: V3; swing?: number };

/** Hundreds of identical low-detail kids (same silhouette & colours as a CharacterHD look),
 *  bobbing / cheering. One draw call per body part. `jump` 0..1 makes them hop, `arms` raises arms. */
export const CloneCrowd: React.FC<{ look: LookHD; spots: Spot[]; t: number; jump?: number; arms?: number; expression?: "grin" | "smile" | "shock" | "sneeze" }> = ({ look, spots, t, jump = 0.3, arms = 0, expression = "grin" }) => {
  const H = 1.2 * look.head;
  const parts = useMemo<Part[]>(() => {
    const m = (c: string, rough = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
    const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
    const face = faceHDTex({ expression, mouth: 0, blink: 0, iris: look.iris, brow: "#3a2414", freckles: look.freckles });
    const faceMat = new THREE.MeshStandardMaterial({ map: face, transparent: true, roughness: 0.7 });
    const hair = m(look.hairColor, 0.9);
    return [
      { geo: box(0.96, 2, 0.96), mat: m(look.pants), off: [-0.5, 1, 0], swing: 1 },
      { geo: box(0.96, 2, 0.96), mat: m(look.pants), off: [0.5, 1, 0], swing: -1 },
      { geo: box(2, 2, 1), mat: m(look.shirt), off: [0, 3, 0] },
      { geo: box(0.94, 2, 0.94), mat: m(look.skin, 0.6), off: [-1.5, 3, 0], swing: -2 },
      { geo: box(0.94, 2, 0.94), mat: m(look.skin, 0.6), off: [1.5, 3, 0], swing: 2 },
      { geo: box(1.0, 0.8, 1.0), mat: m(look.shirt), off: [-1.5, 3.62, 0], swing: -2 },
      { geo: box(1.0, 0.8, 1.0), mat: m(look.shirt), off: [1.5, 3.62, 0], swing: 2 },
      { geo: box(H, H, H), mat: m(look.skin, 0.6), off: [0, 4.08 + H / 2, 0] },
      { geo: new THREE.PlaneGeometry(H * 0.98, H * 0.98), mat: faceMat, off: [0, 4.08 + H / 2, H / 2 + 0.012] },
      { geo: box(H * 1.08, H * 0.3, H * 1.08), mat: hair, off: [0, 4.08 + H * 1.02, -0.02] },
      { geo: new THREE.ConeGeometry(H * 0.2, H * 0.45, 4), mat: hair, off: [0, 4.08 + H * 1.3, 0] },
      { geo: new THREE.ConeGeometry(H * 0.17, H * 0.4, 4), mat: hair, off: [-H * 0.3, 4.08 + H * 1.25, 0.1] },
      { geo: new THREE.ConeGeometry(H * 0.17, H * 0.4, 4), mat: hair, off: [H * 0.3, 4.08 + H * 1.25, -0.1] },
      { geo: box(1.02, 0.35, 1.3), mat: m(look.shoes, 0.5), off: [-0.5, 0.18, 0.12], swing: 1 },
      { geo: box(1.02, 0.35, 1.3), mat: m(look.shoes, 0.5), off: [0.5, 0.18, 0.12], swing: -1 },
    ];
  }, [look, H, expression]);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  useLayoutEffect(() => {
    const s = look.size;
    parts.forEach((part, pi) => {
      const im = refs.current[pi];
      if (!im) return;
      spots.forEach((sp, i) => {
        const hop = Math.max(0, Math.sin(t * 7 + sp.ph)) * jump * 0.9;
        const lean = Math.sin(t * 3 + sp.ph) * 0.06;
        // arms: swing up for cheering
        const armUp = part.swing && Math.abs(part.swing) === 2 ? arms * (2.7 + Math.sin(t * 9 + sp.ph) * 0.25) : 0;
        let [ox, oy] = part.off;
        const oz = part.off[2];
        if (armUp) {
          // rotate the arm part about its shoulder pivot (y = 3.9) around z
          const ang = Math.sign(part.swing!) * armUp;
          const dy = oy - 3.9;
          ox = part.off[0] - dy * Math.sin(ang);
          oy = 3.9 + dy * Math.cos(ang);
        }
        tmpE.set(lean, sp.ry, 0);
        tmpQ.setFromEuler(tmpE);
        tmpP.set(ox * s, oy * s, oz * s).applyQuaternion(tmpQ).add(tmpV.set(sp.p[0], sp.p[1] + hop * s, sp.p[2]));
        tmpS.set(s, s, s);
        if (armUp) tmpQ.multiply(tmpQ2.setFromEuler(tmpE2.set(0, 0, Math.sign(part.swing!) * armUp)));
        tmpM.compose(tmpP, tmpQ, tmpS);
        im.setMatrixAt(i, tmpM);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
    });
  });
  return (
    <group>
      {parts.map((part, i) => (
        <instancedMesh key={i} ref={(el) => (refs.current[i] = el)} args={[part.geo, part.mat, spots.length]} castShadow receiveShadow frustumCulled={false} />
      ))}
    </group>
  );
};

/* ------------------------------- fridge ------------------------------- */

const fridgeArtTex = () =>
  makeTexture("fridge-art", 256, 320, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#2a9d8f";
    ctx.strokeRect(30, 150, 190, 120);
    ctx.strokeStyle = "#e63946";
    ctx.beginPath();
    ctx.moveTo(20, 155);
    ctx.lineTo(125, 70);
    ctx.lineTo(230, 155);
    ctx.stroke();
    ctx.fillStyle = "#ffb703";
    ctx.beginPath();
    ctx.arc(210, 40, 24, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = "#264653";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("MY HOUSE", 50, 305);
  });

const Food: React.FC<{ kind: number; position: V3 }> = ({ kind, position }) => {
  const k = kind % 7;
  if (k === 0)
    return (
      <group position={position}>
        <RB size={[0.5, 0.9, 0.5]} r={0.05} position={[0, 0.45, 0]}>{std("#ffffff", 0.5)}</RB>
        <RB size={[0.52, 0.3, 0.52]} r={0.04} position={[0, 0.55, 0]}>{std("#3a86ff", 0.5)}</RB>
      </group>
    );
  if (k === 1)
    return (
      <mesh position={[position[0], position[1] + 0.55, position[2]]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 1.1, 14]} />
        {std("#2d6a4f", 0.15, 0, { transparent: true, opacity: 0.85 })}
      </mesh>
    );
  if (k === 2)
    return (
      <mesh position={[position[0], position[1] + 0.25, position[2]]} rotation={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.5, 3]} />
        {std("#ffd166", 0.55)}
      </mesh>
    );
  if (k === 3)
    return (
      <mesh position={[position[0], position[1] + 0.22, position[2]]} castShadow>
        <sphereGeometry args={[0.24, 14, 10]} />
        {std("#d62828", 0.35)}
      </mesh>
    );
  if (k === 4)
    return (
      <group position={position}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.5, 20]} />
          {std("#f7d6e0", 0.6)}
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <sphereGeometry args={[0.1, 10, 8]} />
          {std("#c1121f", 0.3)}
        </mesh>
      </group>
    );
  if (k === 5)
    return (
      <RB size={[0.8, 0.35, 0.5]} r={0.05} position={[position[0], position[1] + 0.18, position[2]]}>
        {std("#f4a261", 0.6)}
      </RB>
    );
  return (
    <mesh position={[position[0], position[1] + 0.4, position[2]]} castShadow>
      <cylinderGeometry args={[0.16, 0.16, 0.8, 12]} />
      {std("#e76f51", 0.3)}
    </mesh>
  );
};

/** Detailed two-door fridge. Hinge on the left; `open` 0..1 swings the main door; `full` 0..1 how much food is left. */
export const FridgeHD: React.FC<G & { open?: number; full?: number }> = ({ open = 0, full = 1, ...g }) => {
  const W = 3.2,
    Hh = 7,
    D = 2.6;
  const ang = -ease.out(clamp(open)) * 1.9;
  const shelves = [1.2, 2.5, 3.8];
  const items: [number, V3][] = [];
  shelves.forEach((y, si) => [-1.05, -0.35, 0.35, 1.05].forEach((x, xi) => items.push([si * 4 + xi, [x, y + 0.05, 0.15 + ((si + xi) % 2) * 0.35]])));
  const keep = Math.round(full * items.length);
  return (
    <group {...g}>
      {/* carcass */}
      <RB size={[W, Hh, 0.15]} r={0.05} position={[0, Hh / 2, -D / 2 + 0.08]}>{std("#e9eef2", 0.35, 0.2)}</RB>
      <RB size={[0.15, Hh, D]} r={0.05} position={[-W / 2 + 0.08, Hh / 2, 0]}>{std("#e9eef2", 0.35, 0.2)}</RB>
      <RB size={[0.15, Hh, D]} r={0.05} position={[W / 2 - 0.08, Hh / 2, 0]}>{std("#e9eef2", 0.35, 0.2)}</RB>
      <RB size={[W, 0.15, D]} r={0.05} position={[0, Hh - 0.08, 0]}>{std("#e9eef2", 0.35, 0.2)}</RB>
      <RB size={[W, 0.4, D]} r={0.05} position={[0, 0.2, 0]}>{std("#d5dbe0", 0.35, 0.2)}</RB>
      {/* inner white + light */}
      <mesh position={[0, Hh / 2, -D / 2 + 0.17]}>
        <planeGeometry args={[W - 0.3, Hh - 0.4]} />
        <meshStandardMaterial color="#f8fbff" emissive="#dff1ff" emissiveIntensity={open > 0.05 ? 0.35 : 0} />
      </mesh>
      {open > 0.05 && <pointLight position={[0, 4.2, 0.2]} intensity={6 * clamp(open * 2)} distance={6} color="#e8f6ff" />}
      {/* shelves (glass) + freezer divider */}
      {shelves.map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[W - 0.3, 0.05, D - 0.3]} />
          <meshStandardMaterial color="#cfefff" transparent opacity={0.5} roughness={0.05} />
        </mesh>
      ))}
      <RB size={[W - 0.2, 0.2, D - 0.1]} r={0.03} position={[0, 5.0, 0]}>{std("#e9eef2", 0.35, 0.2)}</RB>
      {items.slice(0, keep).map(([k, p]) => (
        <Food key={k} kind={k * 3 + 1} position={p} />
      ))}
      {/* freezer door (closed) */}
      <group position={[-W / 2, 0, D / 2]}>
        <RB size={[W, 1.9, 0.22]} r={0.08} position={[W / 2, 6.0, 0.1]}>{std("#eef2f5", 0.3, 0.25)}</RB>
        <RB size={[0.14, 0.9, 0.18]} r={0.05} position={[W - 0.3, 5.8, 0.32]}>{std("#b9c2ca", 0.2, 0.9)}</RB>
      </group>
      {/* main door: hinge left */}
      <group position={[-W / 2, 0, D / 2]} rotation={[0, ang, 0]}>
        <RB size={[W, 4.6, 0.22]} r={0.08} position={[W / 2, 2.62, 0.1]}>{std("#eef2f5", 0.3, 0.25)}</RB>
        <RB size={[0.14, 1.6, 0.18]} r={0.05} position={[W - 0.3, 4.1, 0.32]}>{std("#b9c2ca", 0.2, 0.9)}</RB>
        {/* kid's drawing + magnets */}
        <mesh position={[W / 2 - 0.2, 2.6, 0.22]} rotation={[0, 0, 0.06]}>
          <planeGeometry args={[1.3, 1.6]} />
          <meshStandardMaterial map={fridgeArtTex()} roughness={0.8} />
        </mesh>
        {[["#e63946", -0.4, 3.35], ["#3a86ff", 0.95, 3.3], ["#ffb703", 0.5, 1.2]].map(([c, x, y], i) => (
          <mesh key={i} position={[W / 2 - 0.2 + (x as number), y as number, 0.25]}>
            <cylinderGeometry args={[0.1, 0.1, 0.06, 12]} />
            <meshStandardMaterial color={c as string} roughness={0.3} />
          </mesh>
        ))}
        {/* door shelves on the inside */}
        {[1.4, 2.6, 3.8].map((y) => (
          <RB key={y} size={[W - 0.5, 0.35, 0.4]} r={0.04} position={[W / 2, y, -0.2]}>
            {std("#dfe8ef", 0.3, 0, { transparent: true, opacity: 0.85 })}
          </RB>
        ))}
        {full > 0.3 && (
          <mesh position={[W / 2 - 0.6, 2.95, -0.2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.7, 10]} />
            {std("#ffd23f", 0.3)}
          </mesh>
        )}
      </group>
    </group>
  );
};

/* ------------------------------ test paper ------------------------------ */

const paperTex = (grade: string) =>
  makeTexture(`paper-${grade}`, 384, 512, (ctx, w, h) => {
    ctx.fillStyle = "#fbfbf6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#a9c6ea";
    ctx.lineWidth = 2;
    for (let y = 70; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#f19c9c";
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.lineTo(48, h);
    ctx.stroke();
    ctx.fillStyle = "#334";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("NAME: MAX", 60, 50);
    const r = rng(4);
    ctx.fillStyle = "#556";
    for (let y = 120; y < h - 30; y += 28) {
      const len = 120 + r() * 180;
      ctx.fillRect(62, y - 10, len, 4);
      ctx.strokeStyle = "#2e9e44";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w - 50, y - 10);
      ctx.lineTo(w - 42, y - 2);
      ctx.lineTo(w - 28, y - 22);
      ctx.stroke();
    }
    ctx.fillStyle = "#d62828";
    ctx.font = "bold 120px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(grade, w * 0.62, 190);
    ctx.strokeStyle = "#d62828";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(w * 0.62, 150, 110, 78, -0.1, 0, 6.28);
    ctx.stroke();
  });

/** A graded test (double sided plane), ~1 x 1.33. */
export const TestPaper: React.FC<G & { grade?: string }> = ({ grade = "A+", ...g }) => (
  <group {...g}>
    <mesh castShadow>
      <planeGeometry args={[1, 1.33]} />
      <meshStandardMaterial map={paperTex(grade)} side={THREE.DoubleSide} roughness={0.85} />
    </mesh>
  </group>
);
