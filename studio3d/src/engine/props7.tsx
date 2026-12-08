// Props for "My son freezes time when someone yells his name": layered cake (eaten),
// milk carton + glass + frozen milk stream, ball, wall clock, cobwebs, tied shoelace.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { clamp } from "./anim";
import { makeTexture, rng } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;

/* ------------------------------ cake ------------------------------ */

const spongeTex = () =>
  makeTexture("cake-side", 512, 256, (ctx, w, h) => {
    const r = rng(14);
    ctx.fillStyle = "#6b3a1e";
    ctx.fillRect(0, 0, w, h);
    // sponge layers + cream stripes
    const bands: [number, number, string][] = [
      [0, 0.28, "#5a2f16"],
      [0.28, 0.36, "#fff3e6"],
      [0.36, 0.64, "#5a2f16"],
      [0.64, 0.72, "#fff3e6"],
      [0.72, 1, "#5a2f16"],
    ];
    for (const [a, b, c] of bands) {
      ctx.fillStyle = c;
      ctx.fillRect(0, a * h, w, (b - a) * h);
    }
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.18})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  });

/** Two-layer chocolate cake with pink frosting drips + strawberries. `eaten` 0..1 removes wedges. */
export const Cake: React.FC<G & { eaten?: number; candles?: boolean }> = ({ eaten = 0, candles = true, ...g }) => {
  const left = 1 - clamp(eaten);
  if (left <= 0.01)
    return (
      <group {...g}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.08, 40]} />
          {std("#f4f4f4", 0.3)}
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh key={i} position={[Math.sin(i * 2.3) * 0.8, 0.12, Math.cos(i * 1.9) * 0.8]}>
            <boxGeometry args={[0.1, 0.06, 0.08]} />
            {std("#5a2f16", 0.9)}
          </mesh>
        ))}
      </group>
    );
  const theta = Math.PI * 2 * left;
  return (
    <group {...g}>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.5, 0.08, 40]} />
        {std("#f4f4f4", 0.3)}
      </mesh>
      <group rotation={[0, 0, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[1.15, 1.15, 1.1, 48, 1, false, 0, theta]} />
          <meshStandardMaterial map={spongeTex()} roughness={0.8} />
        </mesh>
        {/* cut faces */}
        {left < 0.999 &&
          [0, theta].map((a, i) => (
            <mesh key={`c${i}`} position={[Math.sin(a) * 0.575, 0.65, Math.cos(a) * 0.575]} rotation={[0, a + Math.PI / 2, 0]}>
              <planeGeometry args={[1.15, 1.1]} />
              <meshStandardMaterial map={spongeTex()} side={THREE.DoubleSide} roughness={0.8} />
            </mesh>
          ))}
        {/* frosting top */}
        <mesh position={[0, 1.24, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.12, 48, 1, false, 0, theta]} />
          {std("#ff8fb8", 0.35)}
        </mesh>
        {/* drips */}
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.1;
          if (a > theta) return null;
          return (
            <mesh key={i} position={[Math.sin(a) * 1.17, 1.05 - (i % 3) * 0.08, Math.cos(a) * 1.17]} scale={[1, 1.6 + (i % 3) * 0.4, 1]}>
              <sphereGeometry args={[0.1, 10, 8]} />
              {std("#ff8fb8", 0.35)}
            </mesh>
          );
        })}
        {/* strawberries + candles on the remaining part */}
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          if (a > theta) return null;
          return (
            <group key={i} position={[Math.sin(a) * 0.8, 1.36, Math.cos(a) * 0.8]}>
              <mesh scale={[1, 1.2, 1]}>
                <sphereGeometry args={[0.13, 12, 10]} />
                {std("#d62828", 0.3)}
              </mesh>
              {candles && i % 2 === 0 && (
                <group position={[0, 0.1, 0]}>
                  <mesh position={[0, 0.35, 0]}>
                    <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
                    {std(["#3a86ff", "#ffd166", "#06d6a0"][i % 3], 0.5)}
                  </mesh>
                  <mesh position={[0, 0.72, 0]} scale={[1, 1.7, 1]}>
                    <sphereGeometry args={[0.05, 8, 6]} />
                    <meshBasicMaterial color="#ffcc33" />
                  </mesh>
                </group>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};

/* ------------------------------ milk ------------------------------ */

const cartonTex = () =>
  makeTexture("milk-carton", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#3a86ff";
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = "#3a86ff";
    ctx.font = "bold 64px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MILK", w / 2, 110);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(70, 205, 34, 22, 0, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(62, 200, 6, 0, 6.28);
    ctx.fill();
  });

/** Milk carton, ~0.6 x 1.3; spout at +y, pouring side +z. */
export const MilkCarton: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[0.6, 1, 0.6]} />
      <meshStandardMaterial map={cartonTex()} roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.43, 0.3, 4]} />
      {std("#ffffff", 0.6)}
    </mesh>
    <mesh position={[0, 1.33, 0]}>
      <boxGeometry args={[0.62, 0.1, 0.08]} />
      {std("#f2f2f2", 0.6)}
    </mesh>
  </group>
);

/** Glass tumbler, optional milk fill 0..1. */
export const Glass: React.FC<G & { fill?: number }> = ({ fill = 0.5, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.3, 0.25, 0.9, 24, 1, true]} />
      <meshPhysicalMaterial color="#e8f6ff" roughness={0.04} transparent opacity={0.35} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.25, 0.25, 0.05, 24]} />
      <meshPhysicalMaterial color="#e8f6ff" roughness={0.04} transparent opacity={0.5} />
    </mesh>
    {fill > 0 && (
      <mesh position={[0, 0.05 + fill * 0.4, 0]}>
        <cylinderGeometry args={[0.24 + fill * 0.04, 0.24, fill * 0.8, 24]} />
        {std("#fbfbf7", 0.25)}
      </mesh>
    )}
  </group>
);

/** A milk stream from `from` to `to` (a falling arc) with droplets & a splash crown, frozen at progress p (0..1 how far it reached). */
export const MilkStream: React.FC<{ from: V3; to: V3; p?: number; seed?: number }> = ({ from, to, p = 1, seed = 2 }) => {
  const curve = useMemo(() => {
    const mid: V3 = [(from[0] + to[0]) / 2 + (to[0] - from[0]) * 0.2, Math.max(from[1], to[1]) + 0.25, (from[2] + to[2]) / 2];
    return new THREE.QuadraticBezierCurve3(new THREE.Vector3(...from), new THREE.Vector3(...mid), new THREE.Vector3(...to));
  }, [from, to]);
  const geo = useMemo(() => {
    const pts = curve.getPoints(40).slice(0, Math.max(2, Math.round(41 * clamp(p))));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.07, 10, false);
  }, [curve, p]);
  const drops = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 16 }, () => ({ u: r(), o: [(r() - 0.5) * 0.5, (r() - 0.5) * 0.4, (r() - 0.5) * 0.5] as V3, s: 0.03 + r() * 0.05 }));
  }, [seed]);
  const end = curve.getPoint(clamp(p));
  return (
    <group>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial color="#fbfbf7" roughness={0.15} clearcoat={0.8} />
      </mesh>
      {drops.map((d, i) => {
        const q = curve.getPoint(d.u * clamp(p));
        return (
          <mesh key={i} position={[q.x + d.o[0], q.y + d.o[1], q.z + d.o[2]]}>
            <sphereGeometry args={[d.s, 10, 8]} />
            <meshPhysicalMaterial color="#fbfbf7" roughness={0.1} clearcoat={1} />
          </mesh>
        );
      })}
      {p >= 0.98 &&
        Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * 6.28;
          return (
            <mesh key={`s${i}`} position={[end.x + Math.cos(a) * 0.22, end.y + 0.12 + (i % 2) * 0.08, end.z + Math.sin(a) * 0.22]}>
              <sphereGeometry args={[0.05, 8, 6]} />
              <meshPhysicalMaterial color="#fbfbf7" roughness={0.1} clearcoat={1} />
            </mesh>
          );
        })}
    </group>
  );
};

/** Striped rubber ball. */
export const Ball: React.FC<G & { r?: number }> = ({ r = 0.35, ...g }) => (
  <group {...g}>
    <mesh castShadow>
      <sphereGeometry args={[r, 24, 18]} />
      <meshStandardMaterial map={ballTex()} roughness={0.4} />
    </mesh>
  </group>
);
const ballTex = () =>
  makeTexture("ball-stripes", 256, 128, (ctx, w, h) => {
    const cols = ["#e63946", "#ffd166", "#06d6a0", "#118ab2"];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = cols[i % 4];
      ctx.fillRect((i * w) / 8, 0, w / 8 + 1, h);
    }
  });

/* ------------------------------ wall clock ------------------------------ */

const clockFace = () =>
  makeTexture("clock-face", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fffdf6";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 4, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * 6.28;
      ctx.fillText(String(i), w / 2 + Math.sin(a) * 98, h / 2 - Math.cos(a) * 98);
    }
  });

/** Wall clock facing +z; `time` in hours (hands follow it). */
export const WallClock: React.FC<G & { time?: number }> = ({ time = 3, ...g }) => {
  const hA = -(time / 12) * Math.PI * 2;
  const mA = -(time % 1) * Math.PI * 2;
  return (
    <group {...g}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1, 1, 0.16, 40]} />
        {std("#2b2d42", 0.4, 0.3)}
      </mesh>
      <mesh position={[0, 0, 0.085]}>
        <circleGeometry args={[0.9, 40]} />
        <meshStandardMaterial map={clockFace()} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.1]} rotation={[0, 0, hA]}>
        <boxGeometry args={[0.07, 0.5, 0.02]} />
        {std("#111")}
      </mesh>
      <mesh position={[0, 0, 0.11]} rotation={[0, 0, mA]}>
        <boxGeometry args={[0.04, 0.75, 0.02]} />
        {std("#c1121f")}
      </mesh>
    </group>
  );
};

/* ------------------------------ cobweb ------------------------------ */

const webTex = () =>
  makeTexture("cobweb", 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.5;
    const spokes = 9;
    for (let i = 0; i < spokes; i++) {
      const a = (i / (spokes - 1)) * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * w, Math.sin(a) * h);
      ctx.stroke();
    }
    for (let r = 30; r < w; r += 26) {
      ctx.beginPath();
      for (let i = 0; i < spokes; i++) {
        const a = (i / (spokes - 1)) * (Math.PI / 2);
        const rr = r + Math.sin(i * 3 + r) * 4;
        const x = Math.cos(a) * rr,
          y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.quadraticCurveTo(Math.cos(a - 0.1) * (rr - 8), Math.sin(a - 0.1) * (rr - 8), x, y);
      }
      ctx.stroke();
    }
  });

/** Corner cobweb plane (corner at the group origin, web spreading to +x/-y). */
export const Cobweb: React.FC<G & { size?: number }> = ({ size = 1.5, ...g }) => (
  <group {...g}>
    <mesh position={[size / 2, -size / 2, 0]} rotation={[0, 0, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={webTex()} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  </group>
);

/** Thin grey dust coat (a translucent shell) over a box-ish region – reads as "nobody moved for days". */
export const DustMotes: React.FC<{ t: number; position?: V3; area?: V3; count?: number }> = ({ t, position = [0, 0, 0], area = [8, 6, 6], count = 60 }) => {
  const ps = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: count }, () => [r(), r(), r(), r() * 6] as const);
  }, [count]);
  return (
    <group position={position}>
      {ps.map(([x, y, z, ph], i) => (
        <mesh key={i} position={[(x - 0.5) * area[0] + Math.sin(t * 0.3 + ph) * 0.2, y * area[1] + Math.sin(t * 0.2 + ph) * 0.15, (z - 0.5) * area[2]]}>
          <sphereGeometry args={[0.025, 6, 4]} />
          <meshBasicMaterial color="#fff6d8" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
};

/** Shoelace tying two points together (a sagging tube with a bow at the middle). */
export const Shoelace: React.FC<{ a: V3; b: V3; color?: string }> = ({ a, b, color = "#ffffff" }) => {
  const geo = useMemo(() => {
    const mid = new THREE.Vector3((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.12, (a[2] + b[2]) / 2);
    const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), mid, new THREE.Vector3(...b));
    return new THREE.TubeGeometry(c, 24, 0.035, 6, false);
  }, [a, b]);
  const m: V3 = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.06, (a[2] + b[2]) / 2];
  return (
    <group>
      <mesh geometry={geo}>{std(color, 0.7)}</mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[m[0] + s * 0.12, m[1] + 0.04, m[2]]} rotation={[0, 0, s * 0.6]}>
          <torusGeometry args={[0.1, 0.03, 6, 12]} />
          {std(color, 0.7)}
        </mesh>
      ))}
    </group>
  );
};
