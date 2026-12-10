// "Crown" props: a jewelled royal crown that materialises over a head (gold band, arches, velvet cap,
// glowing gems, halo ring, sparkles, warm light), a wobbling tower of crowns, a sceptre.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { ease } from "./anim";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const GEMS = ["#ff2a4a", "#2a8dff", "#2aff8a", "#ff2a4a", "#2a8dff", "#ffd02a", "#2aff8a", "#ff2a4a"];

/** crown mesh only (radius ~0.55) */
export const CrownMesh: React.FC<G & { metal?: string; gem?: number; cap?: boolean }> = ({ metal = "#ffc531", gem = 1.2, cap = true, ...g }) => {
  const N = 8;
  return (
    <group {...g}>
      {/* band */}
      <mesh castShadow>
        <cylinderGeometry args={[0.56, 0.5, 0.34, 48, 1, true]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.18} side={THREE.DoubleSide} envMapIntensity={1.6} />
      </mesh>
      {[-0.17, 0.17].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[y > 0 ? 0.565 : 0.505, 0.035, 10, 48]} />
          <meshStandardMaterial color={metal} metalness={1} roughness={0.12} />
        </mesh>
      ))}
      {/* points + gems */}
      {Array.from({ length: N }).map((_, i) => {
        const a = (i / N) * Math.PI * 2;
        const x = Math.cos(a) * 0.55;
        const z = Math.sin(a) * 0.55;
        return (
          <group key={i}>
            <mesh position={[x, 0.36, z]} castShadow>
              <coneGeometry args={[0.11, 0.42, 4]} />
              <meshStandardMaterial color={metal} metalness={1} roughness={0.15} />
            </mesh>
            <mesh position={[x * 1.0, 0.62, z * 1.0]}>
              <sphereGeometry args={[0.065, 14, 10]} />
              <meshStandardMaterial color="#fffbe8" metalness={0.3} roughness={0.1} emissive="#fff2c4" emissiveIntensity={0.4 * gem} />
            </mesh>
            <mesh position={[x * 1.03, 0, z * 1.03]} rotation={[0, -a + Math.PI / 2, 0]}>
              <octahedronGeometry args={[0.075, 0]} />
              <meshStandardMaterial color={GEMS[i]} emissive={GEMS[i]} emissiveIntensity={gem} roughness={0.05} metalness={0.2} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {/* arches */}
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} rotation={[0, r, 0]} position={[0, 0.12, 0]}>
          <torusGeometry args={[0.5, 0.03, 8, 32, Math.PI]} />
          <meshStandardMaterial color={metal} metalness={1} roughness={0.15} />
        </mesh>
      ))}
      {cap && (
        <mesh position={[0, 0.1, 0]} scale={[1, 0.75, 1]}>
          <sphereGeometry args={[0.47, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#8a0f2a" roughness={0.85} />
        </mesh>
      )}
      {/* orb + cross on top */}
      <mesh position={[0, 0.66, 0]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[0.04, 0.2, 0.04]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.14, 0.04, 0.04]} />
        <meshStandardMaterial color={metal} metalness={1} roughness={0.12} />
      </mesh>
    </group>
  );
};

const sparkTex = (() => {
  let tex: THREE.Texture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,240,200,0.6)");
    g.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(62, 4, 4, 120);
    ctx.fillRect(4, 62, 120, 4);
    tex = new THREE.CanvasTexture(c);
    return tex;
  };
})();

/** floating royal crown with halo; k = materialise 0..1 (drops in + scales), glow 0..2 */
export const RoyalCrown: React.FC<G & { t: number; k?: number; glow?: number; size?: number; light?: boolean; metal?: string }> = ({ t, k = 1, glow = 1, size = 1, light = true, metal, ...g }) => {
  const sparks = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ a: i * 2.39, r: 0.55 + (i % 3) * 0.18, y: (i % 4) * 0.2, s: 0.6 + (i % 3) * 0.3 })), []);
  if (k <= 0.001) return null;
  const e = ease.outBack(Math.min(1, k));
  const bob = Math.sin(t * 2.2) * 0.06;
  return (
    <group {...g}>
      <group position={[0, (1 - Math.min(1, k)) * 1.6 + bob, 0]} scale={size * e}>
        <group rotation={[0.08, t * 0.6, 0.05]}>
          <CrownMesh metal={metal} gem={0.9 + glow * 0.6} />
        </group>
        {/* halo ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
          <torusGeometry args={[0.75, 0.025, 8, 64]} />
          <meshBasicMaterial color={new THREE.Color("#ffd86a").multiplyScalar(1.4 + glow)} transparent opacity={0.5 * Math.min(1, glow)} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <sprite scale={[2.0, 1.5, 1]} position={[0, 0.2, -0.3]}>
          <spriteMaterial map={sparkTex()} color={new THREE.Color("#ffcf66").multiplyScalar(0.3 * glow)} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </sprite>
        {sparks.map((p, i) => {
          const tw = Math.max(0, Math.sin(t * 3 + p.a * 2)) ** 3;
          if (tw < 0.05) return null;
          const a = p.a + t * 0.5;
          return (
            <sprite key={i} position={[Math.cos(a) * p.r, 0.25 + p.y, Math.sin(a) * p.r]} scale={0.32 * p.s * tw}>
              <spriteMaterial map={sparkTex()} color={new THREE.Color("#fff3c8").multiplyScalar(2)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      </group>
      {light && <pointLight position={[0, -0.2, 0.6]} color="#ffc65a" intensity={(4 + glow * 4) * Math.min(1, k)} distance={6} decay={2} />}
    </group>
  );
};

/** wobbly tower of n crowns (each slightly smaller), sway in radians */
export const CrownTower: React.FC<G & { t: number; n: number; sway?: number }> = ({ t, n, sway = 0.06, ...g }) => {
  const items: React.ReactNode[] = [];
  let y = 0;
  for (let i = 0; i < n; i++) {
    const s = 1 - i * 0.012;
    items.push(<CrownMesh key={i} position={[Math.sin(t * 2 + i * 0.4) * sway * i * 0.3, y, 0]} rotation={[0, i * 0.7, Math.sin(t * 2 + i * 0.3) * sway]} scale={s} metal={i % 5 === 3 ? "#d9dde3" : "#ffc531"} cap={false} gem={0.9} />);
    y += 0.38 * s;
  }
  return (
    <group {...g}>
      {items}
      <pointLight position={[0, y * 0.5, 1]} color="#ffc65a" intensity={10} distance={8} decay={2} />
    </group>
  );
};

/** crowns flying along an arc from a to b; p = 0..1 progress, n crowns staggered */
export const CrownFlight: React.FC<{ t: number; from: V3; to: V3; p: number; n?: number }> = ({ t, from, to, p, n = 12 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const q = Math.max(0, Math.min(1, p * 1.6 - (i / n) * 0.6));
      if (q <= 0 || q >= 1) return null;
      const x = from[0] + (to[0] - from[0]) * q + Math.sin(i * 2.3) * 0.8 * Math.sin(q * Math.PI);
      const y = from[1] + (to[1] - from[1]) * q + Math.sin(q * Math.PI) * (2.5 + (i % 3));
      const z = from[2] + (to[2] - from[2]) * q + Math.cos(i * 1.7) * 0.8 * Math.sin(q * Math.PI);
      return <CrownMesh key={i} position={[x, y, z]} rotation={[t * 6 + i, t * 4 + i, 0]} scale={0.8} cap={false} metal={i % 5 === 3 ? "#d9dde3" : "#ffc531"} />;
    })}
  </group>
);
