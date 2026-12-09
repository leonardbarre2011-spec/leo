// "Battery" props: a glowing 3D battery HUD over a head (fill + % label, colour by level), an energy
// beam that streams particles from one body to another, jagged electric zaps, a wall clock.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Box } from "./props";
import { makeTexture, rng } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

export const levelColor = (lv: number) => (lv <= 0.15 ? "#ff3030" : lv <= 0.45 ? "#ffc21a" : lv <= 1.0 ? "#3dff6a" : "#4fd8ff");

const pctTex = (text: string, color: string) =>
  makeTexture(`batt-pct-${text}-${color}`, 512, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = 120;
    ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    while (ctx.measureText(text).width > w - 30 && size > 40) {
      size -= 6;
      ctx.font = `${size}px "Luckiest Guy", sans-serif`;
    }
    ctx.lineWidth = size * 0.16;
    ctx.strokeStyle = "rgba(0,0,0,0.85)";
    ctx.strokeText(text, w / 2, h / 2 + 6);
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h / 2 + 6);
  });

/** Battery HUD. level 0..1 (above 1 = overcharged: cyan, crackling). text e.g. "2%". */
export const BatteryHUD: React.FC<G & { level: number; text: string; t: number; size?: number; color?: string; flicker?: number; light?: boolean }> = ({ level, text, t, size = 1, color, flicker = 0, light = true, ...g }) => {
  const c = color ?? levelColor(level);
  const low = level <= 0.15;
  const blink = low ? (Math.sin(t * 12) > 0 ? 1 : 0.35) : 1;
  const fl = flicker > 0 && Math.sin(t * 57) * Math.sin(t * 21) > 0.5 - flicker ? 0.3 : 1;
  const e = (level > 1 ? 0.95 : 1.2) * blink * fl;
  const W = 1.3 * size;
  const H = 0.62 * size;
  const segs = 5;
  const filled = Math.max(0, Math.min(segs, Math.ceil(Math.min(1, level) * segs - 0.001)));
  const col = new THREE.Color(c);
  const over = level > 1;
  return (
    <group {...g}>
      <group position={[0, Math.sin(t * 2.1) * 0.05 * size, 0]} rotation={[0, Math.sin(t * 1.3) * 0.12, Math.sin(t * 1.7) * 0.03]}>
        {/* glass shell */}
        <mesh>
          <boxGeometry args={[W, H, 0.34 * size]} />
          <meshPhysicalMaterial color="#cfe8ff" roughness={0.05} metalness={0} transparent opacity={0.22} clearcoat={1} depthWrite={false} />
        </mesh>
        {/* frame */}
        {[
          [0, H / 2, W, 0.07],
          [0, -H / 2, W, 0.07],
        ].map(([x, y, w, th], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <boxGeometry args={[w + 0.06 * size, th * size, 0.36 * size]} />
            <meshStandardMaterial color="#e8edf2" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[(s * W) / 2, 0, 0]}>
            <boxGeometry args={[0.07 * size, H + 0.06 * size, 0.36 * size]} />
            <meshStandardMaterial color="#e8edf2" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        {/* + cap */}
        <mesh position={[W / 2 + 0.09 * size, 0, 0]}>
          <boxGeometry args={[0.12 * size, H * 0.42, 0.2 * size]} />
          <meshStandardMaterial color="#e8edf2" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* cells */}
        {Array.from({ length: segs }).map((_, i) => {
          const on = i < filled;
          const sw = (W - 0.16 * size) / segs;
          return (
            <mesh key={i} position={[-W / 2 + 0.08 * size + sw * (i + 0.5), 0, 0]}>
              <boxGeometry args={[sw * 0.82, H * 0.74, 0.22 * size]} />
              <meshBasicMaterial color={on ? col.clone().multiplyScalar(e) : new THREE.Color(0.06, 0.07, 0.08)} toneMapped={false} />
            </mesh>
          );
        })}
        {/* % label */}
        <mesh position={[0, H / 2 + 0.36 * size, 0]}>
          <planeGeometry args={[1.6 * size, 0.5 * size]} />
          <meshBasicMaterial map={pctTex(text, c)} transparent toneMapped={false} depthWrite={false} color={new THREE.Color(1.25 * fl, 1.25 * fl, 1.25 * fl)} />
        </mesh>
        {over && <Zaps t={t} radius={0.9 * size} n={3} color={c} />}
        {light && <pointLight position={[0, -0.3, 0.5]} color={c} intensity={(over ? 3 : 2.0) * blink * fl} distance={3.5 * size} decay={2} />}
      </group>
    </group>
  );
};

/** jagged electric arcs flickering around a point */
export const Zaps: React.FC<G & { t: number; radius?: number; n?: number; color?: string }> = ({ t, radius = 1, n = 4, color = "#4fd8ff", ...g }) => {
  const seed = Math.floor(t * 18);
  const arcs = useMemo(() => {
    const r = rng(seed + 11);
    return Array.from({ length: n }).map(() => {
      const a0 = r() * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 6; i++) {
        const a = a0 + (i / 6) * 1.6;
        const rr = radius * (0.7 + r() * 0.5);
        pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr * 0.7 + (r() - 0.5) * 0.3, (r() - 0.5) * 0.4));
      }
      return pts;
    });
  }, [seed, n, radius]);
  const c = new THREE.Color(color).multiplyScalar(2.6);
  return (
    <group {...g}>
      {arcs.map((pts, j) =>
        pts.slice(1).map((p, i) => {
          const a = pts[i];
          const mid = a.clone().add(p).multiplyScalar(0.5);
          const len = a.distanceTo(p);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().sub(a).normalize());
          return (
            <mesh key={`${j}-${i}`} position={mid} quaternion={q}>
              <cylinderGeometry args={[0.018, 0.018, len, 4]} />
              <meshBasicMaterial color={c} toneMapped={false} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

/** particle stream from A to B along an arc (energy being drained) */
export const EnergyBeam: React.FC<{ from: V3; to: V3; t: number; color?: string; k?: number; n?: number; arc?: number }> = ({ from, to, t, color = "#3dff6a", k = 1, n = 26, arc = 1.2 }) => {
  if (k <= 0.01) return null;
  const A = new THREE.Vector3(...from);
  const B = new THREE.Vector3(...to);
  const M = A.clone().add(B).multiplyScalar(0.5).add(new THREE.Vector3(0, arc, 0));
  const curve = new THREE.QuadraticBezierCurve3(A, M, B);
  const c = new THREE.Color(color).multiplyScalar(2.4);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const u = (t * 1.6 + i / n) % 1;
        const p = curve.getPoint(u);
        const s = (0.05 + Math.sin(u * Math.PI) * 0.09) * k;
        return (
          <mesh key={i} position={[p.x + Math.sin(i * 7 + t * 9) * 0.06, p.y + Math.cos(i * 5 + t * 8) * 0.06, p.z]} scale={s}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={c} toneMapped={false} transparent opacity={0.9} />
          </mesh>
        );
      })}
      <pointLight position={[M.x, M.y - arc * 0.5, M.z]} color={color} intensity={8 * k} distance={6} decay={2} />
    </group>
  );
};

const clockTex = (h: number, mnt: number) =>
  makeTexture(`wallclock-${h}-${mnt}`, 256, 256, (ctx, w) => {
    ctx.fillStyle = "#fbf7ee";
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w / 2 - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillRect(w / 2 + Math.sin(a) * 100 - 4, w / 2 - Math.cos(a) * 100 - 4, 8, 8);
    }
    const hand = (a: number, len: number, wd: number) => {
      ctx.save();
      ctx.translate(w / 2, w / 2);
      ctx.rotate(a);
      ctx.fillRect(-wd / 2, -len, wd, len);
      ctx.restore();
    };
    hand(((h % 12) / 12) * Math.PI * 2 + (mnt / 60) * (Math.PI / 6), 60, 10);
    hand((mnt / 60) * Math.PI * 2, 92, 6);
  });

export const WallClock: React.FC<G & { h?: number; m?: number }> = ({ h = 3, m = 0, ...g }) => (
  <group {...g}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.85, 0.85, 0.14, 32]} />
      <meshStandardMaterial color="#2b2e35" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0, 0.075]}>
      <circleGeometry args={[0.78, 32]} />
      <meshStandardMaterial map={clockTex(h, m)} roughness={0.6} />
    </mesh>
  </group>
);

export const MovingBox: React.FC<G & { label?: boolean }> = (g) => (
  <group {...g}>
    <Box size={[1.4, 1.1, 1.1]} color="#c89a63" r={0.04} position={[0, 0.55, 0]} />
    <Box size={[1.42, 0.06, 0.3]} color="#d9c49a" position={[0, 1.11, 0]} />
  </group>
);
