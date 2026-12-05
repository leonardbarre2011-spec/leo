// Props library. Each prop is built at real-ish proportions relative to the
// characters (adult ~5.6 units tall). Origin = bottom centre unless noted.
import React from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { V3 } from "./Character";
import {
  cashTex,
  cerealBoxTex,
  cloudsTex,
  earthTex,
  foilTex,
  moneyTex,
  rng,
  signTex,
  solarTex,
  tvScreenTex,
  windowTex,
  woodTex,
  paintTex,
} from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

/* ---------- material + primitive helpers ---------- */

export const Mat = {
  chrome: <meshStandardMaterial color="#e6eaee" metalness={1} roughness={0.18} />,
  steel: <meshStandardMaterial color="#aab2ba" metalness={0.9} roughness={0.35} />,
  glass: <meshPhysicalMaterial color="#9fc6e8" metalness={0} roughness={0.05} transmission={0} transparent opacity={0.55} />,
  rubber: <meshStandardMaterial color="#1a1a1a" roughness={0.9} />,
};

export const Box: React.FC<G & { size: V3; color?: string; r?: number; map?: THREE.Texture | null; rough?: number; metal?: number; emissive?: string; children?: React.ReactNode }> = ({
  size,
  color = "#fff",
  r = 0.06,
  map = null,
  rough = 0.7,
  metal = 0,
  emissive,
  children,
  ...g
}) => (
  <RoundedBox args={size} radius={Math.min(r, Math.min(...size) / 2.01)} smoothness={2} castShadow receiveShadow {...g}>
    {children ?? <meshStandardMaterial color={color} map={map} roughness={rough} metalness={metal} emissive={emissive ?? "#000"} emissiveIntensity={emissive ? 1.2 : 0} />}
  </RoundedBox>
);

export const Cyl: React.FC<G & { r: number; h: number; color?: string; seg?: number; rough?: number; metal?: number; r2?: number; children?: React.ReactNode }> = ({
  r,
  h,
  r2,
  color = "#fff",
  seg = 24,
  rough = 0.6,
  metal = 0,
  children,
  ...g
}) => (
  <mesh castShadow receiveShadow {...g}>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
    {children ?? <meshStandardMaterial color={color} roughness={rough} metalness={metal} />}
  </mesh>
);

/* ---------- cutlery ---------- */

export const Fork: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[0.09, 0.9, 0.04]} r={0.02} position={[0, -0.25, 0]}>{Mat.chrome}</Box>
    <Box size={[0.26, 0.12, 0.04]} r={0.02} position={[0, 0.25, 0]}>{Mat.chrome}</Box>
    {[-0.1, -0.035, 0.035, 0.1].map((x) => (
      <Box key={x} size={[0.04, 0.32, 0.035]} r={0.015} position={[x, 0.45, 0]}>{Mat.chrome}</Box>
    ))}
  </group>
);

export const Spoon: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[0.09, 0.9, 0.04]} r={0.02} position={[0, -0.25, 0]}>{Mat.chrome}</Box>
    <mesh position={[0, 0.35, 0]} scale={[0.17, 0.25, 0.06]} castShadow>
      <sphereGeometry args={[1, 20, 14]} />
      {Mat.chrome}
    </mesh>
  </group>
);

/* ---------- hospital ---------- */

export const Crib: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[3, 0.25, 1.8]} color="#f7f7f7" position={[0, 1.5, 0]} />
    <Box size={[2.8, 0.3, 1.6]} color="#cfe9ff" position={[0, 1.75, 0]} r={0.12} />
    {[-1.45, 1.45].map((x) =>
      [-0.85, 0.85].map((z) => <Cyl key={`${x}${z}`} r={0.08} h={2.6} color="#f2f2f2" position={[x, 1.3, z]} />),
    )}
    {Array.from({ length: 13 }).map((_, i) => (
      <Cyl key={`a${i}`} r={0.035} h={1} color="#f2f2f2" position={[-1.35 + i * 0.225, 2.2, 0.85]} />
    ))}
    {Array.from({ length: 13 }).map((_, i) => (
      <Cyl key={`b${i}`} r={0.035} h={1} color="#f2f2f2" position={[-1.35 + i * 0.225, 2.2, -0.85]} />
    ))}
    <Box size={[3, 0.1, 0.1]} color="#f2f2f2" position={[0, 2.7, 0.85]} />
    <Box size={[3, 0.1, 0.1]} color="#f2f2f2" position={[0, 2.7, -0.85]} />
    {[-1.2, 1.2].map((x) => (
      <Cyl key={x} r={0.15} h={0.1} color="#555" rotation={[Math.PI / 2, 0, 0]} position={[x, 0.15, 0.7]} />
    ))}
  </group>
);

export const CeilingFan: React.FC<G & { spin: number }> = ({ spin, ...g }) => (
  <group {...g}>
    <Cyl r={0.06} h={1.2} color="#d9d2c5" position={[0, -0.6, 0]} metal={0.4} rough={0.4} />
    <group position={[0, -1.25, 0]} rotation={[0, spin, 0]}>
      <Cyl r={0.35} h={0.3} color="#efe8da" metal={0.3} rough={0.35} />
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <Box size={[2.6, 0.06, 0.55]} map={woodTex("#9a6a3c", [1, 1])} position={[1.55, 0, 0]} rotation={[0.12, 0, 0]} />
        </group>
      ))}
      <mesh position={[0, -0.3, 0]}>
        <sphereGeometry args={[0.3, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#fff6dc" emissive="#ffe9a8" emissiveIntensity={0.8} />
      </mesh>
    </group>
  </group>
);

export const HospitalBed: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[3.2, 0.4, 6.5]} color="#d6dbe0" position={[0, 1.4, 0]} metal={0.5} rough={0.35} />
    <Box size={[3, 0.5, 6.2]} color="#ffffff" position={[0, 1.85, 0]} r={0.2} />
    <Box size={[2.6, 0.4, 1.2]} color="#f4f8ff" position={[0, 2.25, -2.4]} r={0.2} />
    <Box size={[3.05, 0.25, 3.4]} color="#8fc3e6" position={[0, 2.15, 1.2]} r={0.1} />
    <Box size={[3.2, 2.2, 0.15]} color="#cfd6dd" position={[0, 2, -3.2]} metal={0.4} rough={0.4} />
    {[-1.4, 1.4].map((x) => [-2.9, 2.9].map((z) => <Cyl key={`${x}${z}`} r={0.08} h={1.3} color="#b8c0c8" metal={0.8} rough={0.3} position={[x, 0.65, z]} />))}
  </group>
);

/* ---------- kitchen / home ---------- */

export const Table: React.FC<G & { color?: string; w?: number; d?: number; h?: number }> = ({ color = "#a0703f", w = 6, d = 3.5, h = 2.4, ...g }) => (
  <group {...g}>
    <Box size={[w, 0.2, d]} map={woodTex(color, [1, 1])} position={[0, h, 0]} r={0.05} />
    {[-1, 1].map((sx) => [-1, 1].map((sz) => <Box key={`${sx}${sz}`} size={[0.22, h, 0.22]} map={woodTex(color, [1, 1])} position={[sx * (w / 2 - 0.3), h / 2, sz * (d / 2 - 0.3)]} />))}
  </group>
);

export const Chair: React.FC<G & { color?: string }> = ({ color = "#8a5a2e", ...g }) => (
  <group {...g}>
    <Box size={[1.7, 0.16, 1.6]} map={woodTex(color, [1, 1])} position={[0, 1.45, 0]} />
    <Box size={[1.7, 1.8, 0.14]} map={woodTex(color, [1, 1])} position={[0, 2.4, -0.75]} />
    {[-0.7, 0.7].map((x) => [-0.65, 0.65].map((z) => <Box key={`${x}${z}`} size={[0.14, 1.45, 0.14]} color={color} position={[x, 0.72, z]} />))}
  </group>
);

export const Bowl: React.FC<G & { milk?: boolean }> = ({ milk = true, ...g }) => (
  <group {...g}>
    <mesh castShadow position={[0, 0.35, 0]}>
      <sphereGeometry args={[0.55, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#f2f6fa" roughness={0.25} side={THREE.DoubleSide} />
    </mesh>
    {milk ? <Cyl r={0.5} h={0.02} color="#fffdf5" position={[0, 0.3, 0]} /> : null}
    {milk
      ? Array.from({ length: 10 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.3 * ((i % 3) / 2 + 0.3), 0.33, Math.sin(i * 2.4) * 0.3 * ((i % 3) / 2 + 0.3)]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.07, 0.03, 8, 14]} />
            <meshStandardMaterial color="#e6a640" roughness={0.6} />
          </mesh>
        ))
      : null}
  </group>
);

export const CerealBox: React.FC<G> = (g) => (
  <group {...g}>
    <mesh castShadow position={[0, 0.9, 0]}>
      <boxGeometry args={[1.2, 1.8, 0.45]} />
      <meshStandardMaterial attach="material-0" color="#ff7a30" />
      <meshStandardMaterial attach="material-1" color="#ff7a30" />
      <meshStandardMaterial attach="material-2" color="#ffb627" />
      <meshStandardMaterial attach="material-3" color="#ffb627" />
      <meshStandardMaterial attach="material-4" map={cerealBoxTex()} roughness={0.5} />
      <meshStandardMaterial attach="material-5" color="#ff7a30" />
    </mesh>
  </group>
);

export const Fridge: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[2.6, 6.4, 2.4]} color="#e9edf0" position={[0, 3.2, 0]} metal={0.3} rough={0.3} r={0.15} />
    <Box size={[2.62, 0.05, 2.42]} color="#9aa3ab" position={[0, 4.2, 0]} />
    <Box size={[0.12, 1.4, 0.15]} position={[-1.05, 5.1, 1.25]}>{Mat.chrome}</Box>
    <Box size={[0.12, 1.8, 0.15]} position={[-1.05, 3.2, 1.25]}>{Mat.chrome}</Box>
  </group>
);

export const Counter: React.FC<G & { w?: number }> = ({ w = 8, ...g }) => (
  <group {...g}>
    <Box size={[w, 2.6, 2.2]} color="#f4efe6" position={[0, 1.3, 0]} />
    <Box size={[w + 0.2, 0.2, 2.4]} color="#3a3d44" position={[0, 2.7, 0]} rough={0.25} metal={0.1} />
    {Array.from({ length: Math.floor(w / 2) }).map((_, i) => (
      <Box key={i} size={[0.6, 0.08, 0.08]} position={[-w / 2 + 1 + i * 2, 2.2, 1.12]}>{Mat.chrome}</Box>
    ))}
  </group>
);

export const Sofa: React.FC<G & { color?: string }> = ({ color = "#5b6c8f", ...g }) => (
  <group {...g}>
    <Box size={[7, 1.2, 2.8]} color={color} position={[0, 0.9, 0]} r={0.3} />
    <Box size={[7, 2.2, 0.8]} color={color} position={[0, 2, -1.1]} r={0.35} />
    <Box size={[0.8, 1.9, 2.8]} color={color} position={[-3.5, 1.5, 0]} r={0.35} />
    <Box size={[0.8, 1.9, 2.8]} color={color} position={[3.5, 1.5, 0]} r={0.35} />
    <Box size={[3.1, 0.4, 2]} color={new THREE.Color(color).offsetHSL(0, 0, 0.06).getStyle()} position={[-1.6, 1.65, 0.2]} r={0.18} />
    <Box size={[3.1, 0.4, 2]} color={new THREE.Color(color).offsetHSL(0, 0, 0.06).getStyle()} position={[1.6, 1.65, 0.2]} r={0.18} />
  </group>
);

export const TV: React.FC<G & { on?: boolean }> = ({ on = true, ...g }) => (
  <group {...g}>
    <Box size={[5, 3, 0.25]} color="#111" position={[0, 0, 0]} rough={0.3} />
    <mesh position={[0, 0, 0.13]}>
      <planeGeometry args={[4.7, 2.7]} />
      <meshStandardMaterial map={on ? tvScreenTex() : null} color={on ? "#fff" : "#050505"} emissive={on ? "#ffffff" : "#000"} emissiveMap={on ? tvScreenTex() : null} emissiveIntensity={on ? 0.8 : 0} />
    </mesh>
  </group>
);

export const Lamp: React.FC<G> = (g) => (
  <group {...g}>
    <Cyl r={0.5} h={0.1} color="#222" position={[0, 0.05, 0]} />
    <Cyl r={0.06} h={4.5} color="#c9a227" metal={1} rough={0.3} position={[0, 2.3, 0]} />
    <Cyl r={0.5} r2={0.8} h={1} color="#fff1d0" position={[0, 4.8, 0]}>
      <meshStandardMaterial color="#fff1d0" emissive="#ffd88a" emissiveIntensity={0.6} side={THREE.DoubleSide} />
    </Cyl>
  </group>
);

export const PictureFrame: React.FC<G & { color?: string }> = ({ color = "#e0a96d", ...g }) => (
  <group {...g}>
    <Box size={[2, 1.5, 0.1]} color="#5a3b22" />
    <mesh position={[0, 0, 0.06]}>
      <planeGeometry args={[1.7, 1.2]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </group>
);

/* ---------- school ---------- */

export const MetalDetector: React.FC<G & { alarm?: number }> = ({ alarm = 0, ...g }) => (
  <group {...g}>
    <Box size={[0.6, 6.5, 1.2]} color="#c8ccd0" position={[-2.1, 3.25, 0]} metal={0.4} rough={0.35} />
    <Box size={[0.6, 6.5, 1.2]} color="#c8ccd0" position={[2.1, 3.25, 0]} metal={0.4} rough={0.35} />
    <Box size={[4.8, 0.7, 1.3]} color="#b5babf" position={[0, 6.8, 0]} metal={0.4} rough={0.35} />
    <Box size={[1.6, 0.3, 0.1]} color="#111" position={[0, 6.8, 0.66]} />
    <Box size={[0.5, 0.2, 0.1]} color="#2e7d32" emissive={alarm > 0 ? undefined : "#33ff66"} position={[-0.4, 6.8, 0.72]} />
    <Box size={[0.5, 0.2, 0.1]} color="#7a1010" emissive={alarm > 0 ? "#ff2020" : undefined} position={[0.4, 6.8, 0.72]} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Box key={i} size={[0.62, 0.05, 1.22]} color="#8a9096" position={[-2.1, 0.8 + i, 0]} />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Box key={`r${i}`} size={[0.62, 0.05, 1.22]} color="#8a9096" position={[2.1, 0.8 + i, 0]} />
    ))}
  </group>
);

export const Desk: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[3, 0.15, 2]} map={woodTex("#c08a52", [1, 1])} position={[0, 2.3, 0]} />
    <Box size={[2.9, 0.9, 1.9]} color="#6a7580" metal={0.4} rough={0.4} position={[0, 1.75, 0]} />
    {[-1.35, 1.35].map((x) => [-0.85, 0.85].map((z) => <Cyl key={`${x}${z}`} r={0.06} h={2.2} color="#7d868f" metal={0.7} rough={0.3} position={[x, 1.1, z]} />))}
  </group>
);

export const Fence: React.FC<G & { length?: number; color?: string }> = ({ length = 20, color = "#f4f4f4", ...g }) => (
  <group {...g}>
    <Box size={[length, 0.25, 0.15]} color={color} position={[0, 1.4, 0]} />
    <Box size={[length, 0.25, 0.15]} color={color} position={[0, 2.6, 0]} />
    {Array.from({ length: Math.floor(length / 0.9) }).map((_, i) => (
      <Box key={i} size={[0.5, 3.2, 0.12]} color={color} position={[-length / 2 + 0.45 + i * 0.9, 1.6, 0.1]} />
    ))}
  </group>
);

export const Tree: React.FC<G & { seed?: number }> = ({ seed = 1, ...g }) => {
  const r = rng(seed);
  return (
    <group {...g}>
      <Cyl r={0.45} r2={0.35} h={4} color="#6b4a2f" position={[0, 2, 0]} rough={0.9} />
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[(r() - 0.5) * 2.2, 5 + r() * 1.8, (r() - 0.5) * 2.2]} castShadow>
          <icosahedronGeometry args={[1.6 + r() * 0.7, 1]} />
          <meshStandardMaterial color={new THREE.Color("#3f8a3a").offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.1)} roughness={0.85} flatShading />
        </mesh>
      ))}
    </group>
  );
};

export const Lamppost: React.FC<G> = (g) => (
  <group {...g}>
    <Cyl r={0.18} h={9} color="#2f3439" metal={0.6} rough={0.4} position={[0, 4.5, 0]} />
    <Box size={[1.6, 0.25, 0.4]} color="#2f3439" position={[0.7, 9, 0]} />
    <Box size={[0.8, 0.15, 0.5]} color="#fffbe6" emissive="#fff3c4" position={[1.2, 8.85, 0]} />
  </group>
);

/* ---------- buildings ---------- */

export const Facade: React.FC<
  G & { w: number; h: number; map: THREE.Texture; windows?: [number, number]; sign?: { text: string; bg: string; fg: string }; door?: string; trim?: string }
> = ({ w, h, map, windows = [3, 2], sign, door = "#6b3f22", trim = "#efe9df", ...g }) => {
  const [cols, rows] = windows;
  return (
    <group {...g}>
      <Box size={[w, h, 1]} map={map} position={[0, h / 2, -0.5]} r={0.02} rough={0.9} />
      <Box size={[w + 0.4, 0.5, 1.4]} color={trim} position={[0, h, -0.4]} />
      {Array.from({ length: cols }).map((_, cx) =>
        Array.from({ length: rows }).map((__, ry) => {
          const x = -w / 2 + (w / cols) * (cx + 0.5);
          const y = h * 0.42 + ry * (h * 0.3);
          if (door && ry === 0 && cx === Math.floor(cols / 2)) return null;
          return (
            <group key={`${cx}-${ry}`} position={[x, y, 0.02]}>
              <Box size={[2.1, 2.3, 0.2]} color={trim} />
              <mesh position={[0, 0, 0.11]}>
                <planeGeometry args={[1.8, 2]} />
                <meshStandardMaterial map={windowTex(false)} roughness={0.1} metalness={0.2} />
              </mesh>
              <Box size={[2.3, 0.2, 0.5]} color={trim} position={[0, -1.15, 0.15]} />
            </group>
          );
        }),
      )}
      {door ? (
        <group position={[-w / 2 + (w / cols) * (Math.floor(cols / 2) + 0.5), 0, 0.05]}>
          <Box size={[3, 4.6, 0.3]} color={trim} position={[0, 2.3, 0]} />
          <Box size={[2.5, 4.2, 0.2]} color={door} position={[0, 2.1, 0.12]} />
          <Cyl r={0.12} h={0.15} rotation={[Math.PI / 2, 0, 0]} position={[0.9, 2.1, 0.3]}>{Mat.chrome}</Cyl>
        </group>
      ) : null}
      {sign ? (
        <mesh position={[0, h - 1.4, 0.06]}>
          <planeGeometry args={[Math.min(w * 0.6, 10), Math.min(w * 0.15, 2.5)]} />
          <meshStandardMaterial map={signTex(sign.text, sign.bg, sign.fg)} roughness={0.4} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Bank: React.FC<G> = (g) => (
  <group {...g}>
    <Box size={[22, 12, 2]} map={paintTex("#e8e0d0")} position={[0, 6, -1]} />
    {/* pediment */}
    <group position={[0, 13.3, 0.6]} scale={[1, 0.16, 1]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[12.5, 12.5, 2.2, 3, 1]} />
        <meshStandardMaterial color="#efe8da" />
      </mesh>
    </group>
    <Box size={[22.5, 0.8, 3.5]} color="#f1ebdf" position={[0, 12, 0.3]} />
    {[-8, -4.8, -1.6, 1.6, 4.8, 8].map((x) => (
      <group key={x} position={[x, 0, 1.2]}>
        <Cyl r={0.7} h={10} color="#f5f0e6" position={[0, 6.2, 0]} seg={18} rough={0.5} />
        <Box size={[1.8, 0.4, 1.8]} color="#e6dfd1" position={[0, 11.3, 0]} />
        <Box size={[1.8, 0.4, 1.8]} color="#e6dfd1" position={[0, 1.2, 0]} />
      </group>
    ))}
    {[0, 1, 2].map((i) => (
      <Box key={i} size={[22 + (2 - i) * 1.2, 0.35, 2 + (2 - i) * 1]} color="#d8d2c6" position={[0, 0.17 + i * 0.35, 2 + (2 - i) * 0.5]} />
    ))}
    <mesh position={[0, 10.6, 2.2]}>
      <planeGeometry args={[8, 1.8]} />
      <meshStandardMaterial map={signTex("CITY BANK", "#1f3b6e", "#ffd54a")} roughness={0.4} />
    </mesh>
    <Box size={[3.2, 5, 0.3]} color="#3a2a1a" position={[0, 3.6, 0.1]} />
  </group>
);

export const House: React.FC<G & { wall?: string; roof?: string }> = ({ wall = "#f1e3c8", roof = "#9b3d32", ...g }) => (
  <group {...g}>
    <Box size={[14, 8, 10]} map={paintTex(wall, [2, 2])} position={[0, 4, 0]} r={0.05} />
    {/* roof: triangular prism */}
    <group position={[0, 10.2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.1, 0.75, 1]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[6.2, 6.2, 15.5, 3, 1]} />
        <meshStandardMaterial color={roof} roughness={0.8} flatShading />
      </mesh>
    </group>
    <group position={[0, 0, 5.02]}>
      <Box size={[2.6, 4.4, 0.25]} color="#2f5d8a" position={[0, 2.2, 0]} />
      <Cyl r={0.12} h={0.15} rotation={[Math.PI / 2, 0, 0]} position={[0.9, 2.2, 0.2]}>{Mat.chrome}</Cyl>
      {[-4.2, 4.2].map((x) => (
        <group key={x} position={[x, 4.4, 0]}>
          <Box size={[2.8, 2.6, 0.2]} color="#ffffff" />
          <mesh position={[0, 0, 0.11]}>
            <planeGeometry args={[2.4, 2.2]} />
            <meshStandardMaterial map={windowTex(true)} emissive="#ffcf6b" emissiveIntensity={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  </group>
);

/* ---------- vehicles / money ---------- */

export const Car: React.FC<G & { color?: string; wheelSpin?: number; crumple?: number }> = ({ color = "#1d1f25", wheelSpin = 0, crumple = 0, ...g }) => (
  <group {...g}>
    <group scale={[1, 1, 1 - crumple * 0.25]}>
      <Box size={[4.2, 1.5, 9]} color={color} position={[0, 1.6, 0]} r={0.45} rough={0.25} metal={0.6} />
      <Box size={[3.8, 1.5, 4.6]} color={color} position={[0, 3, -0.5]} r={0.5} rough={0.25} metal={0.6} />
      {/* windows */}
      <mesh position={[0, 3.05, 1.82]} rotation={[-0.35, 0, 0]}>
        <planeGeometry args={[3.4, 1.4]} />
        <meshStandardMaterial color="#1b2a3a" roughness={0.05} metalness={0.8} />
      </mesh>
      <mesh position={[0, 3.05, -2.82]} rotation={[0.35 + Math.PI, 0, 0]}>
        <planeGeometry args={[3.4, 1.3]} />
        <meshStandardMaterial color="#1b2a3a" roughness={0.05} metalness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.91, 3.05, -0.5]} rotation={[0, (s * Math.PI) / 2, 0]}>
          <planeGeometry args={[4, 1.1]} />
          <meshStandardMaterial color="#1b2a3a" roughness={0.05} metalness={0.8} />
        </mesh>
      ))}
      {/* lights */}
      {[-1.5, 1.5].map((x) => (
        <Box key={x} size={[0.9, 0.4, 0.1]} color="#fffbe0" emissive="#fff6c8" position={[x, 1.85, 4.5]} />
      ))}
      {[-1.5, 1.5].map((x) => (
        <Box key={`t${x}`} size={[0.9, 0.35, 0.1]} color="#ff2a2a" emissive="#ff1a1a" position={[x, 1.85, -4.5]} />
      ))}
      <Box size={[4.3, 0.4, 0.4]} position={[0, 1, 4.45]}>{Mat.chrome}</Box>
      <Box size={[4.3, 0.4, 0.4]} position={[0, 1, -4.45]}>{Mat.chrome}</Box>
      <Box size={[1.6, 0.5, 0.06]} color="#f5f5f5" position={[0, 1.4, -4.55]} />
    </group>
    {[-1, 1].map((sx) =>
      [-2.9, 2.9].map((z) => (
        <group key={`${sx}${z}`} position={[sx * 2.05, 0.85, z]} rotation={[wheelSpin, 0, Math.PI / 2]}>
          <Cyl r={0.85} h={0.7} color="#151515" rough={0.9} />
          <Cyl r={0.5} h={0.72} rough={0.2} metal={1} color="#c9cdd2" />
          <Box size={[0.9, 0.74, 0.12]} color="#8a9096" metal={1} rough={0.3} />
        </group>
      )),
    )}
  </group>
);

export const MoneyBag: React.FC<G> = (g) => (
  <group {...g}>
    <mesh castShadow position={[0, 0.75, 0]} scale={[1, 0.95, 0.9]}>
      <sphereGeometry args={[0.8, 28, 20]} />
      <meshStandardMaterial map={moneyTex()} roughness={0.95} />
    </mesh>
    <Cyl r={0.22} r2={0.35} h={0.4} color="#b8945e" position={[0, 1.6, 0]} rough={1} />
    <mesh position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.25, 0.06, 8, 20]} />
      <meshStandardMaterial color="#6d4c2f" />
    </mesh>
  </group>
);

export const Bill: React.FC<G> = (g) => (
  <mesh {...g} castShadow>
    <planeGeometry args={[0.9, 0.45]} />
    <meshStandardMaterial map={cashTex()} side={THREE.DoubleSide} />
  </mesh>
);

/* ---------- space ---------- */

export const Earth: React.FC<G & { spin?: number; radius?: number }> = ({ spin = 0, radius = 30, ...g }) => (
  <group {...g}>
    <mesh rotation={[-1.1, spin, 0]}>
      <sphereGeometry args={[radius, 64, 48]} />
      <meshStandardMaterial map={earthTex()} roughness={1} metalness={0} envMapIntensity={0} />
    </mesh>
    <mesh rotation={[-1.1, spin * 1.3, 0]}>
      <sphereGeometry args={[radius * 1.012, 64, 48]} />
      <meshStandardMaterial map={cloudsTex()} transparent depthWrite={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[radius * 1.06, 48, 32]} />
      <meshBasicMaterial color="#7fb8ff" transparent opacity={0.18} side={THREE.BackSide} />
    </mesh>
  </group>
);

export const Stars: React.FC<{ count?: number }> = ({ count = 1500 }) => {
  const pos = React.useMemo(() => {
    const r = rng(5);
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = r() * Math.PI * 2;
      const ph = Math.acos(2 * r() - 1);
      const R = 150;
      a[i * 3] = R * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = R * Math.sin(ph) * Math.sin(th);
      a[i * 3 + 2] = R * Math.cos(ph);
    }
    return a;
  }, [count]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={0.6} sizeAttenuation />
    </points>
  );
};

export const Satellite: React.FC<G & { burn?: number }> = ({ burn = 0, ...g }) => (
  <group {...g}>
    <Box size={[2, 2.4, 2]} map={foilTex()} metal={0.9} rough={0.3} r={0.1} />
    <Cyl r={0.15} h={1.6} color="#ccc" metal={1} rough={0.2} position={[0, 2, 0]} />
    <mesh position={[0, 2.9, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[1, 0.6, 24, 1, true]} />
      <meshStandardMaterial color="#f0f0f0" side={THREE.DoubleSide} metalness={0.5} roughness={0.3} />
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 3.6, 0, 0]}>
        <Cyl r={0.08} h={1.6} color="#bbb" metal={1} rotation={[0, 0, Math.PI / 2]} position={[-s * 1.8, 0, 0]} />
        <Box size={[4.2, 1.8, 0.08]} map={solarTex()} metal={0.6} rough={0.2} r={0.02} />
      </group>
    ))}
    {burn > 0 ? (
      <mesh position={[0, -1.6, 0]} scale={[1.2 * burn, 2.5 * burn, 1.2 * burn]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color="#ff8a2a" transparent opacity={0.65} />
      </mesh>
    ) : null}
  </group>
);

export const Dish: React.FC<G> = (g) => (
  <group {...g}>
    <Cyl r={0.08} h={1.2} color="#ddd" metal={0.8} position={[0, 0.6, 0]} />
    <mesh position={[0, 1.3, 0.2]} rotation={[-0.9, 0, 0]}>
      <sphereGeometry args={[0.9, 24, 12, 0, Math.PI * 2, 0, 0.9]} />
      <meshStandardMaterial color="#f2f2f2" side={THREE.DoubleSide} metalness={0.3} roughness={0.4} />
    </mesh>
  </group>
);
