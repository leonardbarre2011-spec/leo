// Props for "Everything my son draws becomes real": sketchbook + doodles, pencil,
// easel, puppy, giant cookie, T-Rex, eraser, jet, palm tree, pan, materialize fx.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { clamp, ease } from "./anim";
import { makeTexture, rng, woodTex } from "./textures";
import { cashTex } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode }> = ({ size, r, children, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow receiveShadow {...g}>
    {children}
  </RoundedBox>
);
const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;

/* ------------------------------ doodles ------------------------------ */

export type Doodle = "puppy" | "cookie" | "trex" | "teacher" | "money" | "jet" | "dad" | "none";

/** Pencil/crayon line drawing on paper. `p` 0..1 = how much has been drawn. */
export const doodleTex = (kind: Doodle, p = 1, crayon = false) => {
  const q = Math.round(clamp(p) * 10) / 10;
  return makeTexture(`doodle-${kind}-${q}-${crayon}`, 1024, 768, (ctx, w, h) => {
    // paper
    ctx.fillStyle = "#fbf8ef";
    ctx.fillRect(0, 0, w, h);
    const r = rng(kind.length * 31);
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = `rgba(120,100,60,${r() * 0.05})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
    if (!crayon) {
      ctx.strokeStyle = "rgba(90,140,220,0.25)";
      ctx.lineWidth = 2;
      for (let y = 80; y < h; y += 46) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }
    // collect strokes, then draw only the first q of them (progressive drawing)
    const strokes: (() => void)[] = [];
    const L = (pts: [number, number][], close = false) =>
      strokes.push(() => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + (r() - 0.5) * 2, y + (r() - 0.5) * 2) : ctx.moveTo(x, y)));
        if (close) ctx.closePath();
        ctx.stroke();
      });
    const E = (x: number, y: number, rx: number, ry: number, fill?: string) =>
      strokes.push(() => {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        ctx.stroke();
      });
    const cx = w / 2;
    const cy = h / 2;
    if (kind === "puppy") {
      E(cx - 40, cy + 40, 170, 110, crayon ? "rgba(200,140,80,0.55)" : undefined);
      E(cx + 150, cy - 70, 95, 85, crayon ? "rgba(200,140,80,0.55)" : undefined);
      L([[cx + 90, cy - 140], [cx + 60, cy - 40], [cx + 110, cy - 90]]);
      L([[cx + 210, cy - 140], [cx + 240, cy - 40], [cx + 190, cy - 90]]);
      E(cx + 125, cy - 85, 10, 10, "#222");
      E(cx + 185, cy - 85, 10, 10, "#222");
      E(cx + 215, cy - 55, 16, 12, "#222");
      L([[cx + 160, cy - 30], [cx + 185, cy - 15], [cx + 210, cy - 30]]);
      [-150, -60, 40, 110].forEach((x) => L([[cx + x, cy + 120], [cx + x, cy + 220]]));
      L([[cx - 200, cy + 10], [cx - 290, cy - 80]]);
    } else if (kind === "cookie") {
      E(cx, cy, 260, 250, crayon ? "rgba(214,160,90,0.6)" : undefined);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        const d = 60 + (i % 4) * 45;
        E(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 22, 18, "#4a2a14");
      }
    } else if (kind === "trex") {
      L([[cx - 360, cy + 60], [cx - 150, cy - 20], [cx + 40, cy - 140], [cx + 120, cy - 260], [cx + 330, cy - 250], [cx + 360, cy - 170], [cx + 200, cy - 150], [cx + 340, cy - 120], [cx + 160, cy - 90], [cx + 120, cy + 60], [cx + 60, cy + 160], [cx - 40, cy + 170], [cx - 160, cy + 80], [cx - 360, cy + 60]]);
      L([[cx + 60, cy + 160], [cx + 80, cy + 300], [cx + 140, cy + 300]]);
      L([[cx - 40, cy + 170], [cx - 60, cy + 300], [cx, cy + 300]]);
      L([[cx + 150, cy - 40], [cx + 200, cy - 10], [cx + 190, cy + 20]]);
      E(cx + 250, cy - 215, 12, 12, "#222");
      for (let i = 0; i < 6; i++) L([[cx + 210 + i * 22, cy - 150], [cx + 220 + i * 22, cy - 130], [cx + 230 + i * 22, cy - 150]]);
    } else if (kind === "teacher") {
      E(cx, cy - 170, 80, 85, crayon ? undefined : "rgba(255,220,190,0.5)");
      E(cx - 28, cy - 185, 9, 9, "#222");
      E(cx + 28, cy - 185, 9, 9, "#222");
      L([[cx - 30, cy - 135], [cx, cy - 120], [cx + 30, cy - 135]]);
      E(cx, cy - 270, 60, 30);
      L([[cx - 90, cy - 80], [cx + 90, cy - 80], [cx + 110, cy + 150], [cx - 110, cy + 150]], true);
      L([[cx - 90, cy - 70], [cx - 200, cy - 200]]);
      L([[cx - 200, cy - 200], [cx - 220, cy - 240]]);
      L([[cx + 90, cy - 70], [cx + 170, cy + 40]]);
      L([[cx - 50, cy + 150], [cx - 50, cy + 300]]);
      L([[cx + 50, cy + 150], [cx + 50, cy + 300]]);
      // speech bubble "HELP"... no: "I'M FINE!"
      strokes.push(() => {
        ctx.beginPath();
        ctx.ellipse(cx + 280, cy - 260, 170, 80, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = `56px "Luckiest Guy", sans-serif`;
        ctx.fillStyle = "#2b2b2b";
        ctx.textAlign = "center";
        ctx.fillText("I'M FINE!", cx + 280, cy - 245);
      });
    } else if (kind === "money") {
      for (let i = 0; i < 3; i++) {
        const y = cy - 180 + i * 170;
        L([[cx - 300, y - 60], [cx + 300, y - 60], [cx + 300, y + 60], [cx - 300, y + 60]], true);
        E(cx, y, 45, 45);
        strokes.push(() => {
          ctx.font = `80px "Luckiest Guy", sans-serif`;
          ctx.fillStyle = "#2e7d32";
          ctx.textAlign = "center";
          ctx.fillText("$", cx, y + 28);
          ctx.fillText("100", cx - 210, y + 28);
        });
      }
    } else if (kind === "jet") {
      L([[cx - 380, cy + 20], [cx + 320, cy - 10], [cx + 400, cy + 10], [cx + 320, cy + 40], [cx - 380, cy + 50]], true);
      L([[cx - 40, cy + 20], [cx - 200, cy - 200], [cx - 120, cy - 200], [cx + 80, cy + 10]]);
      L([[cx - 40, cy + 45], [cx - 200, cy + 260], [cx - 120, cy + 260], [cx + 80, cy + 40]]);
      L([[cx - 330, cy + 20], [cx - 400, cy - 120], [cx - 340, cy - 120], [cx - 270, cy + 20]]);
      E(cx + 250, cy + 5, 40, 16);
    } else if (kind === "dad") {
      E(cx, cy - 150, 90, 95, "rgba(255,220,190,0.5)");
      E(cx - 32, cy - 165, 9, 9, "#222");
      E(cx + 32, cy - 165, 9, 9, "#222");
      L([[cx - 40, cy - 110], [cx, cy - 90], [cx + 40, cy - 110]]);
      L([[cx - 70, cy - 240], [cx - 90, cy - 330], [cx, cy - 300], [cx + 90, cy - 330], [cx + 70, cy - 240]]);
      L([[cx - 160, cy - 50], [cx + 160, cy - 50], [cx + 130, cy + 200], [cx - 130, cy + 200]], true);
      L([[cx - 160, cy - 50], [cx - 260, cy + 100]]);
      L([[cx + 160, cy - 50], [cx + 260, cy + 100]]);
      L([[cx - 70, cy + 200], [cx - 70, cy + 340]]);
      L([[cx + 70, cy + 200], [cx + 70, cy + 340]]);
      strokes.push(() => {
        ctx.font = `60px "Luckiest Guy", sans-serif`;
        ctx.fillStyle = "#c62828";
        ctx.textAlign = "center";
        ctx.fillText("NEW DAD", cx, cy + 90);
      });
    }
    const n = Math.round(strokes.length * q);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = crayon ? "#d9480f" : "#2b2b2b";
    ctx.lineWidth = crayon ? 14 : 7;
    for (let i = 0; i < n; i++) strokes[i]();
  });
};

/** Open sketchbook (spiral bound), lying flat. Page size ~4 x 3. */
export const Sketchbook: React.FC<G & { doodle?: Doodle; p?: number; glow?: number; left?: Doodle }> = ({ doodle = "none", p = 1, glow = 0, left = "none", ...g }) => (
  <group {...g}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 2.08, 0, 0]}>
        <RB size={[4.1, 0.12, 3.2]} position={[0, 0.06, 0]} r={0.03}>
          {std("#2b2b2b", 0.7)}
        </RB>
        <RB size={[4.0, 0.12, 3.1]} position={[0, 0.16, 0]} r={0.02}>
          {std("#f6f2e6", 0.9)}
        </RB>
        <mesh position={[0, 0.225, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.9, 3.0]} />
          <meshStandardMaterial map={doodleTex(s === 1 ? doodle : left, s === 1 ? p : 1)} roughness={0.9} emissive="#ffd27a" emissiveIntensity={s === 1 ? glow * 0.6 : 0} emissiveMap={doodleTex(s === 1 ? doodle : left, s === 1 ? p : 1)} />
        </mesh>
      </group>
    ))}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[0, 0.2, -1.4 + i * 0.255]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.14, 0.025, 6, 16]} />
        {std("#c0c4c8", 0.25, 1)}
      </mesh>
    ))}
    {glow > 0 ? <pointLight position={[2, 1.5, 0]} color="#ffd27a" intensity={glow * 25} distance={8} /> : null}
  </group>
);

/** Yellow pencil, tip at origin pointing -y. */
export const Pencil: React.FC<G & { color?: string }> = ({ color = "#f4c430", ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.15, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.09, 1.7, 6]} />
      {std(color, 0.5)}
    </mesh>
    <mesh position={[0, 0.17, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.09, 0.3, 6]} />
      {std("#e9c9a0", 0.8)}
    </mesh>
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.035, 0.1, 6]} />
      {std("#222", 0.5)}
    </mesh>
    <mesh position={[0, 2.05, 0]}>
      <cylinderGeometry args={[0.095, 0.095, 0.12, 12]} />
      {std("#c0c4c8", 0.3, 1)}
    </mesh>
    <mesh position={[0, 2.2, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.2, 12]} />
      {std("#ff8fab", 0.7)}
    </mesh>
  </group>
);

export const Easel: React.FC<G & { doodle?: Doodle; p?: number; glow?: number }> = ({ doodle = "none", p = 1, glow = 0, ...g }) => (
  <group {...g}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 1.1, 2.6, 0.2]} rotation={[0.12, 0, -s * 0.12]} castShadow>
        <boxGeometry args={[0.18, 5.4, 0.18]} />
        <meshStandardMaterial map={woodTex("#b07a4a", [1, 2])} />
      </mesh>
    ))}
    <mesh position={[0, 2.5, -0.6]} rotation={[-0.3, 0, 0]}>
      <boxGeometry args={[0.18, 5.2, 0.18]} />
      <meshStandardMaterial map={woodTex("#b07a4a", [1, 2])} />
    </mesh>
    <RB size={[3.2, 0.15, 0.4]} position={[0, 2.0, 0.35]} r={0.03}>
      <meshStandardMaterial map={woodTex("#b07a4a", [1, 1])} />
    </RB>
    <group position={[0, 3.55, 0.3]} rotation={[-0.12, 0, 0]}>
      <RB size={[3.3, 2.6, 0.12]} r={0.03}>
        {std("#f2f2ee", 0.9)}
      </RB>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[3.1, 2.4]} />
        <meshStandardMaterial map={doodleTex(doodle, p)} emissive="#ffd27a" emissiveIntensity={glow * 0.8} emissiveMap={doodleTex(doodle, p)} roughness={0.9} />
      </mesh>
    </group>
    {glow > 0 ? <pointLight position={[0, 3.6, 1.5]} color="#ffd27a" intensity={glow * 30} distance={9} /> : null}
  </group>
);

/* ------------------------------ creatures ------------------------------ */

/** Puppy (~1.6 tall), facing +z. */
export const Puppy: React.FC<G & { t?: number; color?: string; wag?: number; jump?: number; talk?: number }> = ({ t = 0, color = "#c98a4b", wag = 1, jump = 0, talk = 0, ...g }) => {
  const fur = <meshPhysicalMaterial color={color} roughness={0.7} sheen={0.8} sheenColor="#ffe7c7" sheenRoughness={0.5} />;
  const light = <meshPhysicalMaterial color="#f3dfc4" roughness={0.7} sheen={0.6} />;
  const hop = Math.abs(Math.sin(t * 8)) * 0.3 * jump;
  return (
    <group {...g}>
      <group position={[0, hop, 0]}>
        <RB size={[0.95, 0.8, 1.5]} position={[0, 0.95, 0]} r={0.35}>
          {fur}
        </RB>
        <RB size={[0.7, 0.4, 1.1]} position={[0, 0.68, 0.05]} r={0.18}>
          {light}
        </RB>
        {[
          [-0.3, 0.5],
          [0.3, 0.5],
          [-0.3, -0.5],
          [0.3, -0.5],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.7, z]} rotation={[Math.sin(t * 16 + i * 1.7) * 0.4 * jump, 0, 0]}>
            <RB size={[0.26, 0.7, 0.28]} position={[0, -0.32, 0]} r={0.11}>
              {fur}
            </RB>
            <RB size={[0.3, 0.14, 0.34]} position={[0, -0.64, 0.04]} r={0.06}>
              {light}
            </RB>
          </group>
        ))}
        {/* head */}
        <group position={[0, 1.45, 0.75]} rotation={[Math.sin(t * 3) * 0.08 - talk * 0.15, Math.sin(t * 2) * 0.15, Math.sin(t * 2.5) * 0.12]}>
          {talk > 0.02 && (
            <mesh position={[0, -0.3, 0.5]} scale={[1, Math.max(0.05, talk), 1]}>
              <boxGeometry args={[0.34, 0.22, 0.2]} />
              <meshStandardMaterial color="#3a0d12" roughness={0.6} />
            </mesh>
          )}
          <RB size={[0.85, 0.75, 0.75]} r={0.32}>
            {fur}
          </RB>
          <RB size={[0.48, 0.36, 0.42]} position={[0, -0.15, 0.42]} r={0.16}>
            {light}
          </RB>
          <mesh position={[0, -0.05, 0.64]} scale={[1.3, 1, 1]}>
            <sphereGeometry args={[0.08, 12, 8]} />
            <meshPhysicalMaterial color="#1a1110" roughness={0.1} clearcoat={1} />
          </mesh>
          <mesh position={[0, -0.33 - talk * 0.1, 0.55]} rotation={[0.4, 0, 0]} scale={[1, 1.4, 0.5]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            {std("#e85d75", 0.4)}
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.2, 0.1, 0.36]}>
                <sphereGeometry args={[0.09, 14, 10]} />
                <meshPhysicalMaterial color="#120c08" roughness={0.05} clearcoat={1} />
              </mesh>
              <mesh position={[s * 0.18, 0.14, 0.44]}>
                <sphereGeometry args={[0.025, 8, 6]} />
                <meshBasicMaterial color="#fff" />
              </mesh>
              <RB size={[0.16, 0.5, 0.3]} position={[s * 0.45, 0.0, -0.05]} rotation={[0, 0, s * (0.25 + Math.sin(t * 6) * 0.08)]} r={0.07}>
                <meshPhysicalMaterial color="#7a4a24" roughness={0.7} sheen={0.6} />
              </RB>
            </group>
          ))}
        </group>
        {/* collar */}
        <mesh position={[0, 1.25, 0.6]} rotation={[1.2, 0, 0]}>
          <torusGeometry args={[0.36, 0.05, 8, 24]} />
          {std("#e63946", 0.4)}
        </mesh>
        <mesh position={[0, 1.0, 0.9]}>
          <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
          {std("#e8c25a", 0.2, 1)}
        </mesh>
        {/* tail */}
        <group position={[0, 1.2, -0.72]} rotation={[0.8, Math.sin(t * 22) * 0.6 * wag, 0]}>
          <RB size={[0.14, 0.5, 0.14]} position={[0, 0.22, 0]} r={0.06}>
            {fur}
          </RB>
        </group>
      </group>
    </group>
  );
};

/** Giant chocolate-chip cookie, lying flat. radius r. */
export const GiantCookie: React.FC<G & { radius?: number; bitten?: number }> = ({ radius = 4.5, bitten = 0, ...g }) => {
  const tex = useMemo(
    () =>
      makeTexture("p4-cookie", 1024, 1024, (ctx, w, h) => {
        ctx.fillStyle = "#c98a4b";
        ctx.fillRect(0, 0, w, h);
        const r = rng(8);
        for (let i = 0; i < 9000; i++) {
          ctx.fillStyle = r() > 0.5 ? `rgba(120,70,30,${r() * 0.25})` : `rgba(255,220,160,${r() * 0.25})`;
          ctx.beginPath();
          ctx.arc(r() * w, r() * h, 1 + r() * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        // cracks
        ctx.strokeStyle = "rgba(110,60,25,0.55)";
        ctx.lineWidth = 4;
        for (let i = 0; i < 18; i++) {
          let x = r() * w;
          let y = r() * h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let k = 0; k < 5; k++) {
            x += (r() - 0.5) * 80;
            y += (r() - 0.5) * 80;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }),
    [],
  );
  const chips = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 34 }).map(() => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * radius * 0.88;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, s: 0.25 + r() * 0.25, ry: r() * 6 };
    });
  }, [radius]);
  return (
    <group {...g}>
      <mesh castShadow receiveShadow scale={[1, 0.22, 1]} position={[0, radius * 0.1, 0]}>
        <sphereGeometry args={[radius, 48, 24]} />
        <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={3} roughness={0.85} />
      </mesh>
      {chips.map((c, i) =>
        Math.hypot(c.x - radius * 0.7, c.z) < radius * 0.6 * bitten ? null : (
          <mesh key={i} position={[c.x, radius * 0.1 + radius * 0.2 * Math.sqrt(Math.max(0, 1 - (c.x * c.x + c.z * c.z) / (radius * radius))) + 0.05, c.z]} rotation={[0, c.ry, 0]} scale={[c.s, c.s * 0.7, c.s]}>
            <dodecahedronGeometry args={[1, 0]} />
            {std("#3b1f0e", 0.35)}
          </mesh>
        ),
      )}
      {/* bite: a dark cylinder cut look */}
      {bitten > 0 ? (
        <mesh position={[radius * 0.95, radius * 0.1, 0]} scale={[1, 0.24, 1]}>
          <sphereGeometry args={[radius * 0.42 * bitten, 24, 12]} />
          {std("#e9c9a0", 0.9)}
        </mesh>
      ) : null}
    </group>
  );
};

/** T-Rex (~9 tall), facing +z. `roar` 0..1 opens the jaw, `t` animates. */
export const TRex: React.FC<G & { t?: number; roar?: number; walk?: number; color?: string }> = ({ t = 0, roar = 0, walk = 0, color = "#4f7a3a", ...g }) => {
  const skinTex = useMemo(
    () =>
      makeTexture(`p4-trex-${color}`, 512, 512, (ctx, w, h) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, w, h);
        const r = rng(5);
        for (let i = 0; i < 1400; i++) {
          const x = r() * w;
          const y = r() * h;
          const s = 4 + r() * 10;
          ctx.fillStyle = r() > 0.5 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.08)";
          ctx.beginPath();
          ctx.ellipse(x, y, s, s * 0.8, r() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        // stripes on the back
        ctx.fillStyle = "rgba(30,50,20,0.35)";
        for (let i = 0; i < 10; i++) ctx.fillRect(i * 54, 0, 22, h * 0.35);
      }),
    [color],
  );
  const skin = <meshStandardMaterial map={skinTex} bumpMap={skinTex} bumpScale={1.2} roughness={0.75} />;
  const belly = <meshStandardMaterial color="#c9b98a" roughness={0.8} />;
  const step = Math.sin(t * 5) * walk;
  const breath = Math.sin(t * 2.2) * 0.05;
  return (
    <group {...g}>
      {/* legs */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.2, 4.4, -0.3]} rotation={[s * step * 0.45, 0, 0]}>
          <RB size={[1.3, 2.6, 2.0]} position={[0, -0.9, 0.2]} rotation={[-0.25, 0, 0]} r={0.55}>
            {skin}
          </RB>
          <RB size={[0.8, 2.2, 0.8]} position={[0, -2.9, -0.3]} rotation={[0.35, 0, 0]} r={0.3}>
            {skin}
          </RB>
          <RB size={[1.0, 0.4, 1.6]} position={[0, -4.15, 0.25]} r={0.15}>
            {skin}
          </RB>
          {[-0.3, 0, 0.3].map((x) => (
            <mesh key={x} position={[x, -4.2, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.1, 0.35, 6]} />
              {std("#e9e1cf", 0.4)}
            </mesh>
          ))}
        </group>
      ))}
      {/* body */}
      <group position={[0, 5.4, 0]} rotation={[0.25 + breath, 0, Math.sin(t * 1.3) * 0.03]}>
        <RB size={[2.8, 3.0, 4.6]} r={1.2}>
          {skin}
        </RB>
        <RB size={[2.2, 1.6, 3.6]} position={[0, -0.8, 0.5]} r={0.7}>
          {belly}
        </RB>
        {/* tiny arms */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 1.1, 0.1, 2.0]} rotation={[0.6 + Math.sin(t * 9 + s) * 0.2 * roar, 0, s * 0.2]}>
            <RB size={[0.35, 1.0, 0.35]} position={[0, -0.45, 0]} r={0.15}>
              {skin}
            </RB>
            {[-0.08, 0.08].map((x) => (
              <mesh key={x} position={[x, -1.0, 0.05]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.05, 0.2, 5]} />
                {std("#e9e1cf")}
              </mesh>
            ))}
          </group>
        ))}
        {/* neck + head */}
        <group position={[0, 1.4, 2.0]} rotation={[-0.45 - roar * 0.25, Math.sin(t * 1.7) * 0.2, 0]}>
          <RB size={[1.7, 2.0, 1.9]} position={[0, 0.8, 0.2]} r={0.7}>
            {skin}
          </RB>
          <group position={[0, 1.9, 0.6]}>
            {/* skull */}
            <RB size={[1.9, 1.5, 3.2]} position={[0, 0.2, 0.9]} r={0.55}>
              {skin}
            </RB>
            {/* brow ridges + eyes */}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.78, 0.75, 0.6]}>
                <RB size={[0.45, 0.25, 0.8]} position={[0, 0.15, 0]} rotation={[0, 0, -s * 0.3]} r={0.1}>
                  {skin}
                </RB>
                <mesh position={[s * 0.15, -0.08, 0.1]}>
                  <sphereGeometry args={[0.2, 16, 12]} />
                  <meshPhysicalMaterial color="#f2b705" roughness={0.1} clearcoat={1} emissive="#a06a00" emissiveIntensity={0.4} />
                </mesh>
                <mesh position={[s * 0.3, -0.08, 0.12]} scale={[0.4, 1, 1]}>
                  <sphereGeometry args={[0.12, 10, 8]} />
                  {std("#111", 0.2)}
                </mesh>
              </group>
            ))}
            {/* nostrils */}
            {[-1, 1].map((s) => (
              <mesh key={`n${s}`} position={[s * 0.4, 0.55, 2.45]}>
                <sphereGeometry args={[0.1, 8, 6]} />
                {std("#1d2a14")}
              </mesh>
            ))}
            {/* upper teeth */}
            {Array.from({ length: 9 }).map((_, i) => {
              const k = i / 8;
              const x = Math.sin(k * Math.PI - Math.PI / 2) * 0.82;
              const z = 2.35 - Math.abs(k - 0.5) * 2.6;
              return (
                <mesh key={`u${i}`} position={[x, -0.6, z]} rotation={[Math.PI, 0, 0]}>
                  <coneGeometry args={[0.1, 0.4, 6]} />
                  {std("#f4efe1", 0.4)}
                </mesh>
              );
            })}
            {/* mouth interior */}
            <RB size={[1.6, 0.2, 2.6]} position={[0, -0.6, 1.0]} r={0.1}>
              {std("#7a1f28", 0.6)}
            </RB>
            {/* jaw */}
            <group position={[0, -0.55, -0.3]} rotation={[0.15 + roar * 0.75, 0, 0]}>
              <RB size={[1.7, 0.6, 2.9]} position={[0, -0.25, 1.3]} r={0.25}>
                {skin}
              </RB>
              <RB size={[1.3, 0.12, 2.4]} position={[0, 0.06, 1.3]} r={0.05}>
                {std("#a3323f", 0.5)}
              </RB>
              {Array.from({ length: 8 }).map((_, i) => {
                const k = i / 7;
                const x = Math.sin(k * Math.PI - Math.PI / 2) * 0.72;
                const z = 2.55 - Math.abs(k - 0.5) * 2.2;
                return (
                  <mesh key={`l${i}`} position={[x, 0.2, z]}>
                    <coneGeometry args={[0.09, 0.34, 6]} />
                    {std("#f4efe1", 0.4)}
                  </mesh>
                );
              })}
            </group>
          </group>
        </group>
        {/* tail */}
        <group position={[0, 0.2, -2.2]} rotation={[-0.35, Math.sin(t * 2) * 0.25, 0]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <RB key={i} size={[2.2 - i * 0.38, 2.0 - i * 0.34, 1.8]} position={[0, -i * 0.18, -0.8 - i * 1.45]} rotation={[0.06 * i, Math.sin(t * 2 + i * 0.6) * 0.1 * i, 0]} r={Math.max(0.12, 0.8 - i * 0.14)}>
              {skin}
            </RB>
          ))}
        </group>
        {/* back spikes */}
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`s${i}`} position={[0, 1.45 - i * 0.05, 1.4 - i * 0.9]} rotation={[-0.3, 0, 0]}>
            <coneGeometry args={[0.2, 0.55, 4]} />
            {std("#2f4a22", 0.7)}
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Giant pink eraser in a paper sleeve. Long axis = x. */
export const Eraser: React.FC<G> = (g) => (
  <group {...g}>
    <RB size={[2.2, 0.7, 1.0]} r={0.18}>
      <meshPhysicalMaterial color="#f78fb3" roughness={0.6} sheen={0.4} />
    </RB>
    <RB size={[1.2, 0.74, 1.04]} position={[0.55, 0, 0]} r={0.04}>
      <meshStandardMaterial map={sleeveTex()} roughness={0.7} />
    </RB>
  </group>
);
const sleeveTex = () =>
  makeTexture("p4-sleeve", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.font = `48px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("ERASE", w / 2, h / 2 + 16);
  });

/** Eraser crumbs falling. `t` seconds since start. */
export const Crumbs: React.FC<{ t: number; position?: V3; count?: number }> = ({ t, position = [0, 0, 0], count = 40 }) => {
  const c = useMemo(() => {
    const r = rng(17);
    return Array.from({ length: count }).map(() => ({ x: (r() - 0.5) * 2.4, y: r() * 5, vx: (r() - 0.5) * 1.5, s: 0.06 + r() * 0.1, d: r() }));
  }, [count]);
  if (t < 0) return null;
  return (
    <group position={position}>
      {c.map((k, i) => {
        const tt = Math.max(0, t - k.d * 0.5);
        const y = k.y - 4 * tt * tt;
        if (y < 0.05 && tt > 0) return <mesh key={i} position={[k.x + k.vx * tt, 0.05, (i % 5) * 0.2]} scale={k.s}><boxGeometry args={[1, 0.5, 1]} />{std("#f78fb3", 0.7)}</mesh>;
        return (
          <mesh key={i} position={[k.x + k.vx * tt, y, (i % 5) * 0.2]} rotation={[tt * 5, tt * 3, 0]} scale={k.s}>
            <boxGeometry args={[1, 0.5, 1]} />
            {std(i % 3 ? "#f78fb3" : "#9e9e9e", 0.7)}
          </mesh>
        );
      })}
    </group>
  );
};

/** Private jet (~14 long), nose +z. */
export const Jet: React.FC<G & { flame?: number; color?: string }> = ({ flame = 0, color = "#f2f2f2", ...g }) => {
  const paint = <meshPhysicalMaterial color={color} roughness={0.25} metalness={0.3} clearcoat={1} />;
  return (
    <group {...g}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[1.2, 10, 12, 24]} />
        {paint}
      </mesh>
      <mesh position={[0, 0, 7.4]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.9]}>
        <coneGeometry args={[1.18, 2.2, 24]} />
        {paint}
      </mesh>
      {/* cockpit glass */}
      <mesh position={[0, 0.65, 5.7]} rotation={[0.35, 0, 0]} scale={[1, 0.5, 1.4]}>
        <sphereGeometry args={[0.8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#1c2a38" roughness={0.03} clearcoat={1} metalness={0.3} />
      </mesh>
      {/* windows */}
      {[-1, 1].map((s) =>
        Array.from({ length: 6 }).map((_, i) => (
          <mesh key={`${s}${i}`} position={[s * 1.19, 0.3, 3.2 - i * 1.1]} rotation={[0, (s * Math.PI) / 2, 0]}>
            <circleGeometry args={[0.22, 16]} />
            <meshPhysicalMaterial color="#1c2a38" roughness={0.05} clearcoat={1} />
          </mesh>
        )),
      )}
      {/* stripe */}
      <mesh position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.215, 1.215, 9, 24, 1, true, Math.PI * 0.35, Math.PI * 0.3]} />
        {std("#c62828", 0.3)}
      </mesh>
      {/* wings */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 4, -0.5, 0.2]} rotation={[0, s * 0.35, 0]} castShadow>
            <boxGeometry args={[7, 0.22, 2.4]} />
            {paint}
          </mesh>
          <mesh position={[s * 7.4, 0.1, -0.9]} rotation={[0, 0, s * 0.35]}>
            <boxGeometry args={[0.15, 1.4, 1.2]} />
            {std("#c62828", 0.3)}
          </mesh>
          {/* engines */}
          <group position={[s * 1.9, 0.5, -3.8]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.55, 0.5, 2.6, 20]} />
              {std("#d0d4d8", 0.3, 0.8)}
            </mesh>
            <mesh position={[0, 0, -1.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1 + flame * 2, 1]}>
              <coneGeometry args={[0.4, 1.2, 16]} />
              <meshBasicMaterial color="#ffb347" transparent opacity={flame * 0.85} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}
      {/* tail fin + stabilisers */}
      <mesh position={[0, 2.0, -5.2]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[0.22, 3, 1.8]} />
        {paint}
      </mesh>
      <mesh position={[0, 3.2, -5.9]}>
        <boxGeometry args={[3.6, 0.18, 1.2]} />
        {paint}
      </mesh>
    </group>
  );
};

/** Palm tree (~10 tall). */
export const Palm: React.FC<G & { t?: number; seed?: number }> = ({ t = 0, seed = 1, ...g }) => {
  const lean = (seed % 3) * 0.08 - 0.08;
  return (
    <group {...g} rotation={[0, seed, lean]}>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[i * i * 0.012, 0.55 + i * 1.05, 0]} rotation={[0, 0, -i * 0.02]} castShadow>
          <cylinderGeometry args={[0.36 - i * 0.015, 0.42 - i * 0.015, 1.1, 10]} />
          <meshStandardMaterial color={i % 2 ? "#8b6a45" : "#7a5c3a"} roughness={0.9} />
        </mesh>
      ))}
      <group position={[1.0, 9.8, 0]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <group key={i} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
            <group rotation={[0, 0, -0.5 - Math.sin(t * 1.5 + i) * 0.05]}>
              <mesh position={[2.0, 0, 0]} scale={[2.4, 0.08, 0.6]} castShadow>
                <sphereGeometry args={[1, 12, 6]} />
                <meshStandardMaterial color={i % 2 ? "#2d6a4f" : "#40916c"} roughness={0.7} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        ))}
        {[0, 1, 2].map((i) => (
          <mesh key={`c${i}`} position={[Math.cos(i * 2) * 0.35, -0.4, Math.sin(i * 2) * 0.35]}>
            <sphereGeometry args={[0.3, 12, 8]} />
            {std("#5a3b22", 0.6)}
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Frying pan with a pancake that flips (`flip` 0..1). Handle along -x. */
export const Pan: React.FC<G & { flip?: number }> = ({ flip = 0, ...g }) => (
  <group {...g}>
    <mesh>
      <cylinderGeometry args={[0.6, 0.5, 0.15, 28]} />
      {std("#222", 0.3, 0.7)}
    </mesh>
    <mesh position={[-1.0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.06, 0.06, 1.0, 10]} />
      {std("#5a3b22", 0.6)}
    </mesh>
    <mesh position={[0, 0.12 + Math.sin(flip * Math.PI) * 1.6, 0]} rotation={[flip * Math.PI * 2, 0, 0]} scale={[1, 0.18, 1]}>
      <sphereGeometry args={[0.45, 24, 12]} />
      {std("#e0a458", 0.6)}
    </mesh>
  </group>
);

/** Rain of bills (from above, falling to y=0). */
export const BillRain: React.FC<{ t: number; position?: V3; area?: number; count?: number }> = ({ t, position = [0, 0, 0], area = 8, count = 60 }) => {
  const b = useMemo(() => {
    const r = rng(29);
    return Array.from({ length: count }).map(() => ({ x: (r() - 0.5) * area, z: (r() - 0.5) * area, y: 3 + r() * 10, sp: 1.5 + r() * 1.5, ph: r() * 6 }));
  }, [area, count]);
  return (
    <group position={position}>
      {b.map((k, i) => {
        const y = Math.max(0.03, k.y - t * k.sp * 2);
        return (
          <mesh key={i} position={[k.x + Math.sin(t * 3 + k.ph) * 0.4, y, k.z]} rotation={[y > 0.05 ? Math.sin(t * 5 + k.ph) : -Math.PI / 2, k.ph, y > 0.05 ? Math.cos(t * 4 + k.ph) * 0.6 : 0]}>
            <planeGeometry args={[1.1, 0.5]} />
            <meshStandardMaterial map={cashTex()} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Materialize: object pops out of a drawing. p 0..1 (scale + pencil spiral + sparkles). */
export const Materialize: React.FC<{ p: number; t: number; position?: V3; size?: number; children: React.ReactNode }> = ({ p, t, position = [0, 0, 0], size = 3, children }) => {
  const k = clamp(p);
  const s = Math.max(0.001, ease.outBack(k));
  return (
    <group position={position}>
      <group scale={s}>{children}</group>
      {k > 0 && k < 1 ? (
        <>
          {/* scribble rings */}
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, size * (0.2 + i * 0.3), 0]} rotation={[Math.PI / 2 + Math.sin(t * 6 + i) * 0.3, 0, t * (8 + i * 2)]} scale={size * (1.1 - k * 0.4)}>
              <torusGeometry args={[0.6, 0.02, 4, 48, Math.PI * 1.6]} />
              <meshBasicMaterial color="#2b2b2b" transparent opacity={1 - k} />
            </mesh>
          ))}
          {Array.from({ length: 16 }).map((_, i) => {
            const a = i * 2.4 + t * 3;
            const d = size * (0.4 + k * 0.8);
            return (
              <mesh key={`s${i}`} position={[Math.cos(a) * d, size * (0.2 + ((i * 0.37) % 1)), Math.sin(a) * d]} scale={0.12 * (1 - k) + 0.04}>
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color={i % 2 ? "#ffd166" : "#ffffff"} toneMapped={false} />
              </mesh>
            );
          })}
          <pointLight position={[0, size * 0.6, 0]} color="#ffe6a0" intensity={(1 - k) * 40} distance={size * 4} />
        </>
      ) : null}
    </group>
  );
};
