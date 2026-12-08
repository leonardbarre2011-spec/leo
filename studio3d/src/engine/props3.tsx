// HD props (detailed geometry + textures). Origin = bottom centre, front = +z unless noted.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { clamp, ease } from "./anim";
import { brickTex, concreteTex, makeTexture, rng, signTex, woodTex } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode; shadow?: boolean }> = ({ size, r, children, shadow = true, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow={shadow} receiveShadow {...g}>
    {children}
  </RoundedBox>
);

const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;
const paint = (color: string) => <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.45} clearcoat={1} clearcoatRoughness={0.08} />;
const glass = <meshPhysicalMaterial color="#1c2a38" roughness={0.04} metalness={0.2} clearcoat={1} envMapIntensity={1.4} />;

/* ------------------------------ textures ------------------------------ */

export const treadTex = () =>
  makeTexture(
    "p3-tread",
    256,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = "#1c1c1c";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#2c2c2c";
      for (let x = 0; x < w; x += 16) {
        ctx.fillRect(x, 6, 9, h * 0.4);
        ctx.fillRect(x + 6, h * 0.55, 9, h * 0.38);
      }
    },
    { repeat: [6, 1] },
  );

const craterTex = () =>
  makeTexture("p3-moon", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#cfcfc8";
    ctx.fillRect(0, 0, w, h);
    const r = rng(77);
    // maria (dark seas)
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(90,90,95,${0.25 + r() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, h * 0.25 + r() * h * 0.5, 40 + r() * 120, 30 + r() * 70, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 260; i++) {
      const x = r() * w;
      const y = r() * h;
      const rad = 3 + r() ** 3 * 40;
      ctx.fillStyle = "rgba(70,70,72,0.35)";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = Math.max(1, rad * 0.18);
      ctx.beginPath();
      ctx.arc(x - rad * 0.1, y - rad * 0.1, rad, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (r() - 0.5) * 22;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  });

const lockerTex = (n: number, color: string) =>
  makeTexture(`p3-locker-${n}-${color}`, 128, 512, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    // vents
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    for (let i = 0; i < 6; i++) ctx.fillRect(28, 30 + i * 14, w - 56, 6);
    for (let i = 0; i < 6; i++) ctx.fillRect(28, h - 110 + i * 14, w - 56, 6);
    // number plate
    ctx.fillStyle = "#e9e9e9";
    ctx.fillRect(40, 130, 48, 22);
    ctx.fillStyle = "#222";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(100 + n), 64, 148);
    // edge shading + scratches
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "rgba(0,0,0,0.25)");
    g.addColorStop(0.08, "rgba(0,0,0,0)");
    g.addColorStop(0.92, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.3)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(n * 13);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    for (let i = 0; i < 10; i++) {
      const x = r() * w;
      const y = r() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * 30, y + r() * 10);
      ctx.stroke();
    }
  });

const plateTex = (text: string) =>
  makeTexture(`p3-plate-${text}`, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#f6f6f2";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#1d3c78";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = "#1d3c78";
    ctx.font = `64px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 6);
  });

const candyLabelTex = () =>
  makeTexture("p3-candylabel", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff4d6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d62828";
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#d62828";
    ctx.font = `110px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CANDY", w / 2, h / 2 + 8);
  });

const calendarTex = () =>
  makeTexture("p3-calendar", 512, 640, (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d62828";
    ctx.fillRect(0, 0, w, 150);
    ctx.fillStyle = "#fff";
    ctx.font = `90px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("TOMORROW", w / 2, 110);
    ctx.strokeStyle = "#ddd";
    ctx.lineWidth = 3;
    for (let i = 0; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo((w / 7) * i, 170);
      ctx.lineTo((w / 7) * i, h);
      ctx.stroke();
    }
    for (let j = 0; j <= 5; j++) {
      ctx.beginPath();
      ctx.moveTo(0, 170 + j * 94);
      ctx.lineTo(w, 170 + j * 94);
      ctx.stroke();
    }
    ctx.fillStyle = "#555";
    ctx.font = "bold 28px sans-serif";
    for (let k = 0; k < 30; k++) ctx.fillText(String(k + 1), (w / 7) * (k % 7) + 30, 205 + Math.floor(k / 7) * 94);
    // the big red circle on tomorrow
    ctx.strokeStyle = "#d62828";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse((w / 7) * 4.5, 170 + 94 * 2.5, 48, 40, 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#d62828";
    ctx.font = `34px "Luckiest Guy", sans-serif`;
    ctx.fillText("DRIVE?!", (w / 7) * 4.5, 170 + 94 * 3.5 + 8);
  });

/* ------------------------------ car ------------------------------ */

const Wheel: React.FC<G & { spin?: number }> = ({ spin = 0, ...g }) => (
  <group {...g}>
    <group rotation={[spin, 0, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.9, 0.9, 0.75, 32]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} map={treadTex()} />
      </mesh>
      {/* sidewall bulge */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[0.36, 0, 0]}>
        <torusGeometry args={[0.72, 0.16, 10, 32]} />
        <meshStandardMaterial color="#202020" roughness={0.8} />
      </mesh>
      {/* rim + 5 spokes + hub */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.3, 0, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.2, 32]} />
        <meshStandardMaterial color="#b9c0c7" metalness={1} roughness={0.22} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0.42, 0, 0]} rotation={[(i * Math.PI * 2) / 5, 0, 0]}>
          <boxGeometry args={[0.08, 0.95, 0.14]} />
          <meshStandardMaterial color="#d9dee3" metalness={1} roughness={0.18} />
        </mesh>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.45, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
        <meshStandardMaterial color="#5a5f66" metalness={1} roughness={0.3} />
      </mesh>
      {/* brake disc behind */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0.12, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.05, 24]} />
        <meshStandardMaterial color="#6d6d6d" metalness={0.8} roughness={0.5} />
      </mesh>
    </group>
  </group>
);

/** Detailed hatchback/sedan, ~4.2 x 3.6 x 9. */
export const CarHD: React.FC<G & { color?: string; wheelSpin?: number; lights?: boolean; plate?: string }> = ({ color = "#c1121f", wheelSpin = 0, lights = false, plate = "NO-WAY", ...g }) => (
  <group {...g}>
    {/* lower body */}
    <RB size={[4.1, 1.35, 8.8]} position={[0, 1.45, 0]} r={0.5}>
      {paint(color)}
    </RB>
    {/* hood slope + trunk */}
    <RB size={[3.9, 0.5, 2.6]} position={[0, 2.15, 2.9]} rotation={[0.08, 0, 0]} r={0.24}>
      {paint(color)}
    </RB>
    <RB size={[3.9, 0.5, 1.6]} position={[0, 2.15, -3.5]} rotation={[-0.05, 0, 0]} r={0.24}>
      {paint(color)}
    </RB>
    {/* cabin */}
    <RB size={[3.7, 1.45, 4.5]} position={[0, 2.85, -0.45]} r={0.55}>
      {paint(color)}
    </RB>
    {/* glass: windshield, rear, sides (inset) */}
    <mesh position={[0, 2.95, 1.72]} rotation={[-0.62, 0, 0]}>
      <planeGeometry args={[3.3, 1.5]} />
      {glass}
    </mesh>
    <mesh position={[0, 2.95, -2.62]} rotation={[0.55 + Math.PI, 0, 0]}>
      <planeGeometry args={[3.2, 1.35]} />
      {glass}
    </mesh>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh position={[s * 1.86, 3.0, -0.45]} rotation={[0, (s * Math.PI) / 2, 0]}>
          <planeGeometry args={[4.0, 1.05]} />
          {glass}
        </mesh>
        {/* B-pillar */}
        <mesh position={[s * 1.87, 3.0, -0.35]}>
          <boxGeometry args={[0.04, 1.1, 0.2]} />
          {std("#111", 0.4)}
        </mesh>
        {/* door seams */}
        {[1.2, -1.2].map((z) => (
          <mesh key={z} position={[s * 2.06, 1.6, z]}>
            <boxGeometry args={[0.02, 1.2, 0.03]} />
            {std("#0a0a0a", 0.6)}
          </mesh>
        ))}
        {/* handles */}
        {[0.6, -1.8].map((z) => (
          <RB key={`h${z}`} size={[0.08, 0.12, 0.5]} position={[s * 2.07, 2.0, z]} r={0.04}>
            {std("#d9dee3", 0.2, 1)}
          </RB>
        ))}
        {/* mirror */}
        <group position={[s * 2.15, 2.65, 1.25]}>
          <RB size={[0.4, 0.32, 0.5]} r={0.12}>
            {paint(color)}
          </RB>
          <mesh position={[0, 0, -0.26]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.3, 0.22]} />
            {std("#cfe3f5", 0.02, 1)}
          </mesh>
        </group>
        {/* wheel arches */}
        {[2.9, -2.9].map((z) => (
          <mesh key={`a${z}`} position={[s * 2.0, 1.15, z]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.05, 0.12, 8, 24, Math.PI]} />
            {std("#121212", 0.7)}
          </mesh>
        ))}
        {/* side skirt */}
        <mesh position={[s * 2.05, 0.82, 0]}>
          <boxGeometry args={[0.08, 0.18, 3.6]} />
          {std("#141414", 0.6)}
        </mesh>
      </group>
    ))}
    {/* front: grille, headlights, bumper, plate */}
    <RB size={[2.2, 0.5, 0.12]} position={[0, 1.55, 4.42]} r={0.08}>
      {std("#151515", 0.35, 0.4)}
    </RB>
    {[-0.9, -0.45, 0, 0.45, 0.9].map((x) => (
      <mesh key={x} position={[x, 1.55, 4.49]}>
        <boxGeometry args={[0.04, 0.4, 0.02]} />
        {std("#9aa0a6", 0.2, 1)}
      </mesh>
    ))}
    {[-1.45, 1.45].map((x) => (
      <group key={x} position={[x, 1.95, 4.38]}>
        <RB size={[0.95, 0.38, 0.14]} r={0.1}>
          <meshPhysicalMaterial color="#f2f6ff" emissive={lights ? "#fff6d0" : "#000"} emissiveIntensity={lights ? 3 : 0} roughness={0.05} clearcoat={1} />
        </RB>
        <mesh position={[0, 0, 0.08]}>
          <circleGeometry args={[0.13, 20]} />
          {std("#ffffff", 0.1, 0.5, { emissive: lights ? "#ffffff" : "#000", emissiveIntensity: lights ? 4 : 0 })}
        </mesh>
      </group>
    ))}
    <RB size={[4.15, 0.45, 0.5]} position={[0, 0.95, 4.3]} r={0.2}>
      {std("#1a1a1a", 0.55)}
    </RB>
    <mesh position={[0, 0.98, 4.56]}>
      <planeGeometry args={[1.3, 0.5]} />
      <meshStandardMaterial map={plateTex(plate)} roughness={0.5} />
    </mesh>
    {/* rear: tail lights, bumper */}
    {[-1.45, 1.45].map((x) => (
      <RB key={`t${x}`} size={[0.95, 0.35, 0.12]} position={[x, 2.0, -4.4]} r={0.08}>
        <meshPhysicalMaterial color="#b3001b" emissive="#ff1a2a" emissiveIntensity={lights ? 2.5 : 0.5} roughness={0.1} clearcoat={1} />
      </RB>
    ))}
    <RB size={[4.15, 0.45, 0.5]} position={[0, 0.95, -4.3]} r={0.2}>
      {std("#1a1a1a", 0.55)}
    </RB>
    <mesh position={[0, 1.05, -4.56]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[1.3, 0.5]} />
      <meshStandardMaterial map={plateTex(plate)} roughness={0.5} />
    </mesh>
    {/* underbody shadow block */}
    <mesh position={[0, 0.6, 0]}>
      <boxGeometry args={[3.6, 0.3, 7.6]} />
      {std("#0d0d0d", 1)}
    </mesh>
    {[-1, 1].map((sx) => [2.9, -2.9].map((z) => <Wheel key={`${sx}${z}`} position={[sx * 1.75, 0.9, z]} rotation={[0, sx === 1 ? 0 : Math.PI, 0]} spin={sx === 1 ? wheelSpin : -wheelSpin} />))}
  </group>
);

/* ------------------------------ small props ------------------------------ */

export const CandyJar: React.FC<G & { lid?: number }> = ({ lid = 0, ...g }) => {
  const candies = useMemo(() => {
    const r = rng(5);
    const cols = ["#ff3b6b", "#ffd166", "#06d6a0", "#118ab2", "#ff8c42", "#c77dff"];
    return Array.from({ length: 46 }).map(() => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 0.7;
      return { p: [Math.cos(a) * d, 0.2 + r() * 1.3, Math.sin(a) * d] as V3, c: cols[Math.floor(r() * 6)], s: 0.14 + r() * 0.06, w: r() > 0.6 };
    });
  }, []);
  return (
    <group {...g}>
      {candies.map((c, i) => (
        <group key={i} position={c.p}>
          <mesh scale={[1, 0.8, 0.8]}>
            <sphereGeometry args={[c.s, 14, 10]} />
            <meshPhysicalMaterial color={c.c} roughness={0.15} clearcoat={1} />
          </mesh>
          {c.w
            ? [-1, 1].map((s) => (
                <mesh key={s} position={[s * c.s * 1.2, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
                  <coneGeometry args={[c.s * 0.8, c.s * 0.8, 6]} />
                  <meshPhysicalMaterial color={c.c} roughness={0.2} clearcoat={1} transparent opacity={0.85} />
                </mesh>
              ))
            : null}
        </group>
      ))}
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 1.7, 40, 1, true]} />
        <meshPhysicalMaterial color="#e8f4ff" roughness={0.02} transparent opacity={0.22} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.9, 0.9, 0.04, 40]} />
        <meshPhysicalMaterial color="#e8f4ff" roughness={0.05} transparent opacity={0.4} />
      </mesh>
      <mesh position={[0, 0.75, 0.905]}>
        <planeGeometry args={[1.1, 0.55]} />
        <meshStandardMaterial map={candyLabelTex()} roughness={0.6} />
      </mesh>
      <group position={[lid * 0.6, 1.75 + lid * 0.8, 0]} rotation={[0, 0, -lid * 0.9]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.22, 40]} />
          {std("#d62828", 0.35)}
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <sphereGeometry args={[0.18, 16, 12]} />
          {std("#d62828", 0.35)}
        </mesh>
      </group>
    </group>
  );
};

export const Keys: React.FC<G> = (g) => (
  <group {...g}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.18, 0.03, 8, 24]} />
      {std("#d9dee3", 0.2, 1)}
    </mesh>
    <RB size={[0.32, 0.45, 0.1]} position={[0, -0.36, 0]} r={0.08}>
      {std("#111", 0.4)}
    </RB>
    <mesh position={[0, -0.37, 0.055]}>
      <circleGeometry args={[0.07, 16]} />
      {std("#c1121f", 0.3)}
    </mesh>
    <mesh position={[0.1, -0.7, 0]}>
      <boxGeometry args={[0.08, 0.5, 0.03]} />
      {std("#c0c4c8", 0.2, 1)}
    </mesh>
  </group>
);

export const Bouquet: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0, -0.3, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.35, 0.9, 16, 1, true]} />
      <meshStandardMaterial color="#f7e6f0" side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
    {[
      [0, 0.25, 0, "#e63946"],
      [0.18, 0.18, 0.08, "#ff8fab"],
      [-0.18, 0.2, 0.05, "#ffd166"],
      [0.05, 0.15, -0.18, "#ff8fab"],
      [-0.08, 0.32, 0.12, "#e63946"],
    ].map(([x, y, z, c], i) => (
      <group key={i} position={[x as number, y as number, z as number]}>
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} position={[Math.cos(k * 1.256) * 0.07, 0, Math.sin(k * 1.256) * 0.07]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            <meshStandardMaterial color={c as string} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          {std("#ffe066")}
        </mesh>
      </group>
    ))}
    {[-0.2, 0.2].map((x) => (
      <mesh key={x} position={[x, 0.05, 0.1]} rotation={[0.3, 0, x * 2]} scale={[1, 0.25, 2]}>
        <sphereGeometry args={[0.12, 8, 6]} />
        {std("#2d6a4f")}
      </mesh>
    ))}
  </group>
);

export const Calendar: React.FC<G> = (g) => (
  <group {...g}>
    <RB size={[3.3, 4.1, 0.08]} r={0.03}>
      {std("#eeeeee")}
    </RB>
    <mesh position={[0, 0, 0.05]}>
      <planeGeometry args={[3.2, 4]} />
      <meshStandardMaterial map={calendarTex()} roughness={0.7} />
    </mesh>
    {[-1.2, -0.4, 0.4, 1.2].map((x) => (
      <mesh key={x} position={[x, 2.05, 0.06]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.1, 0.02, 6, 12]} />
        {std("#888", 0.3, 1)}
      </mesh>
    ))}
  </group>
);

export const RuleSign: React.FC<G & { line1?: string; line2?: string }> = ({ line1 = "HOUSE RULE #1", line2 = "WE SAY YES", ...g }) => {
  const tex = useMemo(
    () =>
      makeTexture(`p3-rule-${line1}-${line2}`, 1024, 640, (ctx, w, h) => {
        ctx.fillStyle = "#f4ead5";
        ctx.fillRect(0, 0, w, h);
        const r = rng(4);
        for (let i = 0; i < 3000; i++) {
          ctx.fillStyle = `rgba(120,90,50,${r() * 0.08})`;
          ctx.fillRect(r() * w, r() * h, 3, 3);
        }
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#3b2a1a";
        ctx.font = `110px "Luckiest Guy", sans-serif`;
        ctx.fillText(line1, w / 2, 190);
        ctx.fillStyle = "#2a9d55";
        ctx.font = `170px "Luckiest Guy", sans-serif`;
        ctx.fillText(line2, w / 2, 420);
        ctx.strokeStyle = "#2a9d55";
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(180, 530);
        ctx.quadraticCurveTo(w / 2, 570, w - 180, 520);
        ctx.stroke();
      }),
    [line1, line2],
  );
  return (
    <group {...g}>
      <RB size={[6.4, 4.2, 0.3]} r={0.08}>
        <meshStandardMaterial map={woodTex("#7a4f2a", [2, 1])} roughness={0.6} />
      </RB>
      <mesh position={[0, 0, 0.16]}>
        <planeGeometry args={[5.8, 3.6]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.7, 1.8, 0.2]}>
          <sphereGeometry args={[0.08, 10, 8]} />
          {std("#c9a64a", 0.25, 1)}
        </mesh>
      ))}
    </group>
  );
};

/** Row of school lockers along x, backs at z=0. */
export const Lockers: React.FC<G & { count?: number; color?: string; openIdx?: number }> = ({ count = 8, color = "#2c5aa0", openIdx = -1, ...g }) => (
  <group {...g}>
    <RB size={[count * 1.6 + 0.2, 0.3, 1.8]} position={[0, 0.15, 0.9]} r={0.04}>
      {std("#3a3a3a", 0.7)}
    </RB>
    {Array.from({ length: count }).map((_, i) => {
      const x = (i - (count - 1) / 2) * 1.6;
      return (
        <group key={i} position={[x, 0.3, 0]}>
          <RB size={[1.56, 7, 1.8]} position={[0, 3.5, 0.9]} r={0.03}>
            {std(color, 0.4, 0.5)}
          </RB>
          <group position={[-0.74, 0, 1.82]} rotation={[0, i === openIdx ? -1.6 : 0, 0]}>
            <mesh position={[0.74, 3.5, 0.01]}>
              <planeGeometry args={[1.44, 6.8]} />
              <meshStandardMaterial map={lockerTex(i, color)} roughness={0.38} metalness={0.5} />
            </mesh>
            <RB size={[0.14, 0.6, 0.12]} position={[1.25, 3.4, 0.08]} r={0.04}>
              {std("#c8cdd2", 0.2, 1)}
            </RB>
          </group>
        </group>
      );
    })}
    <RB size={[count * 1.6 + 0.2, 0.3, 1.9]} position={[0, 7.45, 0.92]} r={0.04}>
      {std(color, 0.4, 0.5)}
    </RB>
  </group>
);

/** Moon. `crack` 0..1 shows a crack + tilt. */
export const MoonHD: React.FC<G & { radius?: number; crack?: number; glow?: number }> = ({ radius = 6, crack = 0, glow = 1, ...g }) => {
  const crackTex = useMemo(
    () =>
      makeTexture("p3-moon-crack", 512, 512, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const r = rng(3);
        ctx.strokeStyle = "#1a1a1a";
        ctx.lineCap = "round";
        const branch = (x: number, y: number, a: number, len: number, wd: number) => {
          if (len < 12 || wd < 1) return;
          const x2 = x + Math.cos(a) * len;
          const y2 = y + Math.sin(a) * len;
          ctx.lineWidth = wd;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          branch(x2, y2, a + (r() - 0.5) * 0.9, len * 0.78, wd * 0.75);
          if (r() > 0.5) branch(x2, y2, a + (r() > 0.5 ? 1 : -1) * (0.5 + r() * 0.6), len * 0.55, wd * 0.6);
        };
        for (let i = 0; i < 7; i++) branch(w / 2, h / 2, (i / 7) * Math.PI * 2, 70, 14);
        ctx.fillStyle = "#1a1a1a";
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 26, 0, Math.PI * 2);
        ctx.fill();
      }),
    [],
  );
  return (
    <group {...g}>
      <group rotation={[0, 0, crack * 0.32]}>
        <mesh scale={[1, 1 - crack * 0.06, 1]}>
          <sphereGeometry args={[radius, 64, 48]} />
          <meshStandardMaterial map={craterTex()} bumpMap={craterTex()} bumpScale={2} roughness={0.95} emissive="#d8dce8" emissiveIntensity={0.18 * glow} emissiveMap={craterTex()} />
        </mesh>
        {crack > 0 ? (
          <mesh position={[0, 0, radius * 0.985]} scale={crack}>
            <circleGeometry args={[radius * 0.75, 32]} />
            <meshBasicMaterial map={crackTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        ) : null}
      </group>
      {/* halo */}
      <sprite scale={[radius * 4.2, radius * 4.2, 1]}>
        <spriteMaterial map={haloTex()} transparent opacity={0.55 * glow} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
};

const haloTex = () =>
  makeTexture("p3-halo", 256, 256, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, w * 0.2, w / 2, w / 2, w / 2);
    g.addColorStop(0, "rgba(200,215,255,0.7)");
    g.addColorStop(1, "rgba(200,215,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });

/* ------------------------------ tank ------------------------------ */

export const TankHD: React.FC<G & { turret?: number; recoil?: number; flip?: number }> = ({ turret = 0, recoil = 0, ...g }) => {
  const camo = makeTexture("p3-tankcamo", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#56653a";
    ctx.fillRect(0, 0, w, h);
    const r = rng(31);
    const cols = ["#3f4b2a", "#6e6a45", "#2c3320"];
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.beginPath();
      const x = r() * w;
      const y = r() * h;
      for (let a = 0; a < Math.PI * 2; a += 0.7) ctx.lineTo(x + Math.cos(a) * (30 + r() * 40), y + Math.sin(a) * (20 + r() * 30));
      ctx.fill();
    }
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.1})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  });
  const body = <meshStandardMaterial map={camo} roughness={0.75} metalness={0.25} />;
  return (
    <group {...g}>
      {/* tracks */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 2.6, 0, 0]}>
          <RB size={[1.4, 1.7, 11]} position={[0, 0.95, 0]} r={0.75}>
            <meshStandardMaterial color="#1e1e1e" map={treadTex()} roughness={0.9} />
          </RB>
          {[-4, -2.4, -0.8, 0.8, 2.4, 4].map((z) => (
            <mesh key={z} position={[s * 0.72, 0.9, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.62, 0.62, 0.1, 24]} />
              {std("#3b4128", 0.6, 0.4)}
            </mesh>
          ))}
          {/* side skirt */}
          <RB size={[0.2, 0.9, 10.4]} position={[s * 0.75, 1.75, 0]} r={0.05}>
            {body}
          </RB>
        </group>
      ))}
      {/* hull */}
      <RB size={[5, 1.6, 10]} position={[0, 2.2, 0]} r={0.25}>
        {body}
      </RB>
      <RB size={[4.6, 0.8, 2.4]} position={[0, 2.5, 4.6]} rotation={[0.35, 0, 0]} r={0.2}>
        {body}
      </RB>
      {/* white star */}
      <mesh position={[0, 3.02, 2.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.7, 5]} />
        {std("#f2f2f2", 0.8)}
      </mesh>
      {/* turret */}
      <group position={[0, 3.0, -0.8]} rotation={[0, turret, 0]}>
        <RB size={[3.8, 1.4, 4.4]} position={[0, 0.7, 0]} r={0.45}>
          {body}
        </RB>
        <mesh position={[0, 1.5, -0.6]}>
          <cylinderGeometry args={[0.55, 0.6, 0.35, 20]} />
          {body}
        </mesh>
        <mesh position={[0.9, 1.5, -1]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 6]} />
          {std("#111")}
        </mesh>
        {/* barrel */}
        <group position={[0, 0.75, 2.2 - recoil * 0.8]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.6]}>
            <cylinderGeometry args={[0.38, 0.45, 1.4, 20]} />
            {body}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 3.4]}>
            <cylinderGeometry args={[0.2, 0.22, 5.4, 20]} />
            {std("#46532e", 0.55, 0.4)}
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 5.9]}>
            <cylinderGeometry args={[0.3, 0.3, 0.6, 20]} />
            {std("#2f371f", 0.6, 0.4)}
          </mesh>
        </group>
      </group>
      {/* headlights + tools */}
      {[-1.8, 1.8].map((x) => (
        <mesh key={x} position={[x, 2.6, 5.5]}>
          <cylinderGeometry args={[0.2, 0.2, 0.2, 16]} />
          {std("#ffe9a8", 0.1, 0.3, { emissive: "#ffe9a8", emissiveIntensity: 0.6 })}
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------ pony ------------------------------ */

/** Boxy-but-detailed pony, ~3.6 tall, facing +z. `t` drives idle/gallop. */
export const PonyHD: React.FC<G & { color?: string; mane?: string; t?: number; gallop?: number; seed?: number; bow?: string }> = ({ color = "#c98f5a", mane = "#5a3519", t = 0, gallop = 0, seed = 0, bow, ...g }) => {
  const ph = t * (gallop > 0 ? 9 : 1.5) + seed * 1.7;
  const leg = (i: number) => (gallop > 0 ? Math.sin(ph + (i % 2 ? 0 : Math.PI) + (i > 1 ? 0.6 : 0)) * 0.6 * gallop : 0);
  const bob = gallop > 0 ? Math.abs(Math.sin(ph)) * 0.25 * gallop : Math.sin(ph) * 0.03;
  const headNod = Math.sin(ph * (gallop > 0 ? 1 : 0.7)) * (gallop > 0 ? 0.15 : 0.08);
  const coat = <meshPhysicalMaterial color={color} roughness={0.6} sheen={0.6} sheenColor="#ffffff" sheenRoughness={0.5} />;
  const hair = <meshStandardMaterial color={mane} roughness={0.55} />;
  return (
    <group {...g}>
      <group position={[0, bob, 0]}>
        {/* body */}
        <RB size={[1.4, 1.35, 2.8]} position={[0, 2.05, 0]} r={0.55}>
          {coat}
        </RB>
        {/* legs */}
        {[
          [-0.45, 1.0],
          [0.45, 1.0],
          [-0.45, -1.0],
          [0.45, -1.0],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 1.65, z]} rotation={[leg(i), 0, 0]}>
            <RB size={[0.42, 1.45, 0.45]} position={[0, -0.72, 0]} r={0.18}>
              {coat}
            </RB>
            <RB size={[0.46, 0.25, 0.5]} position={[0, -1.52, 0.02]} r={0.08}>
              {std("#2b2018", 0.5)}
            </RB>
          </group>
        ))}
        {/* neck + head */}
        <group position={[0, 2.5, 1.2]} rotation={[-0.5 + headNod, 0, 0]}>
          <RB size={[0.75, 1.5, 0.8]} position={[0, 0.65, 0]} r={0.3}>
            {coat}
          </RB>
          <group position={[0, 1.35, 0.25]} rotation={[0.9, 0, 0]}>
            <RB size={[0.85, 0.75, 1.3]} position={[0, 0, 0.3]} r={0.3}>
              {coat}
            </RB>
            {/* muzzle */}
            <RB size={[0.72, 0.6, 0.5]} position={[0, -0.08, 0.95]} r={0.22}>
              <meshPhysicalMaterial color="#efd9c4" roughness={0.6} sheen={0.4} />
            </RB>
            {[-1, 1].map((s) => (
              <group key={s}>
                {/* nostrils */}
                <mesh position={[s * 0.15, -0.05, 1.21]}>
                  <sphereGeometry args={[0.05, 8, 6]} />
                  {std("#3a2a22")}
                </mesh>
                {/* eyes with catch-light */}
                <mesh position={[s * 0.43, 0.15, 0.4]}>
                  <sphereGeometry args={[0.11, 14, 10]} />
                  <meshPhysicalMaterial color="#120c08" roughness={0.05} clearcoat={1} />
                </mesh>
                <mesh position={[s * 0.5, 0.2, 0.44]}>
                  <sphereGeometry args={[0.03, 8, 6]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* ears */}
                <mesh position={[s * 0.25, 0.48, -0.05]} rotation={[-0.2, 0, -s * 0.25]}>
                  <coneGeometry args={[0.14, 0.4, 6]} />
                  {coat}
                </mesh>
              </group>
            ))}
            {/* forelock */}
            <RB size={[0.4, 0.3, 0.35]} position={[0, 0.42, 0.25]} rotation={[0.4, 0, 0]} r={0.1}>
              {hair}
            </RB>
            {bow ? (
              <group position={[0.3, 0.45, 0]}>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.12, 0, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
                    <coneGeometry args={[0.1, 0.22, 4]} />
                    {std(bow, 0.4)}
                  </mesh>
                ))}
              </group>
            ) : null}
          </group>
          {/* mane: row of strands */}
          {Array.from({ length: 6 }).map((_, i) => (
            <RB key={i} size={[0.2, 0.42, 0.3]} position={[0.05 * (i % 2 ? 1 : -1), 0.15 + i * 0.22, -0.42]} rotation={[0.3 + Math.sin(ph + i) * 0.08, 0, 0]} r={0.08}>
              {hair}
            </RB>
          ))}
        </group>
        {/* tail */}
        <group position={[0, 2.4, -1.4]} rotation={[0.6 + Math.sin(ph * 1.3) * 0.15, Math.sin(ph) * 0.2, 0]}>
          {[0, 1, 2].map((i) => (
            <RB key={i} size={[0.3 - i * 0.04, 0.6, 0.3 - i * 0.04]} position={[0, -0.25 - i * 0.45, -0.1 * i]} rotation={[-0.15 * i, 0, 0]} r={0.1}>
              {hair}
            </RB>
          ))}
        </group>
      </group>
    </group>
  );
};

/* ------------------------------ breakable wall ------------------------------ */

/** Brick wall in the x/y plane, room side at +z. `t` = seconds since impact (<0 = intact).
 *  Bricks within `hole` of `center` fly away from the room (-z, dir=-1) or into it (dir=1). */
export const BrickWallHD: React.FC<G & { w?: number; h?: number; t?: number; center?: [number, number]; hole?: number; color?: string; plaster?: string; dir?: 1 | -1 }> = ({
  w = 14,
  h = 10,
  t = -1,
  center = [0, 3],
  hole = 2.4,
  color = "#b5523b",
  plaster,
  dir = -1,
  ...g
}) => {
  const BW = 1.2;
  const BH = 0.5;
  const bricks = useMemo(() => {
    const r = rng(11);
    const out: { x: number; y: number; c: string; v: V3; spin: V3; inHole: boolean }[] = [];
    for (let row = 0; row < Math.ceil(h / BH); row++) {
      const off = row % 2 ? BW / 2 : 0;
      for (let col = -1; col < Math.ceil(w / BW) + 1; col++) {
        const x = -w / 2 + col * BW + off + BW / 2;
        if (x < -w / 2 - 0.1 || x > w / 2 + 0.1) continue;
        const y = row * BH + BH / 2;
        const d = Math.hypot(x - center[0], (y - center[1]) * 0.75);
        const inHole = d < hole * 0.92;
        const k = 0.82 + r() * 0.3;
        const base = new THREE.Color(color).multiplyScalar(k);
        out.push({
          x,
          y,
          c: `#${base.getHexString()}`,
          inHole,
          v: [(x - center[0]) * (1.2 + r() * 1.6), 2 + r() * 5, dir * (7 + r() * 9)],
          spin: [(r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 14],
        });
      }
    }
    return out;
  }, [w, h, center, hole, color, dir]);
  const broken = t >= 0;
  const holed = useMemo(() => {
    const sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)]);
    const hp = new THREE.Path();
    hp.absellipse(center[0], center[1], hole, hole / 0.75, 0, Math.PI * 2, true, 0);
    sh.holes.push(hp);
    return new THREE.ShapeGeometry(sh, 32);
  }, [w, h, center, hole]);
  const solid = useMemo(() => new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), [w, h]);
  return (
    <group {...g}>
      <mesh geometry={broken ? holed : solid} position={[0, 0, 0.0]} receiveShadow>
        {std("#cfc6b8", 0.95, 0, { side: THREE.DoubleSide })}
      </mesh>
      {bricks.map((b, i) => {
        if (b.inHole && broken) {
          const tt = Math.min(t, 1.8);
          const x = b.x + b.v[0] * tt;
          const y = b.y + b.v[1] * tt - 9.8 * tt * tt;
          const z = b.v[2] * tt;
          return (
            <mesh key={i} position={[x, Math.max(0.25, y), z]} rotation={[b.spin[0] * tt, b.spin[1] * tt, b.spin[2] * tt]} castShadow>
              <boxGeometry args={[BW - 0.06, BH - 0.06, 0.5]} />
              {std(b.c, 0.9)}
            </mesh>
          );
        }
        return (
          <mesh key={i} position={[b.x, b.y, -0.2]} castShadow receiveShadow>
            <boxGeometry args={[BW - 0.07, BH - 0.07, 0.36]} />
            {std(b.c, 0.9)}
          </mesh>
        );
      })}
      {plaster ? (
        <mesh geometry={broken ? holed : solid} position={[0, 0, 0.05]} receiveShadow>
          <meshStandardMaterial color={plaster} roughness={0.9} map={wallGrain()} />
        </mesh>
      ) : null}
      {broken && plaster ? (
        // jagged plaster edge ring
        <mesh position={[center[0], center[1], 0.07]} scale={[1, 1 / 0.75, 1]}>
          <ringGeometry args={[hole * 0.98, hole * 1.12, 20]} />
          {std("#d9cdb5", 0.95)}
        </mesh>
      ) : null}
    </group>
  );
};

const wallGrain = () =>
  makeTexture("p3-wallgrain", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(23);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
  });

/* ------------------------------ fx ------------------------------ */

/** Energy aura around a character (additive flickering flames). Origin = feet. */
export const Aura: React.FC<{ t: number; strength?: number; color?: string; height?: number; position?: V3; radius?: number }> = ({ t, strength = 1, color = "#ffb020", height = 6, position = [0, 0, 0], radius = 1.8 }) => {
  if (strength <= 0) return null;
  return (
    <group position={position}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + t * 1.5;
        const fl = 0.75 + Math.sin(t * 17 + i * 2.3) * 0.25;
        return (
          <mesh key={i} position={[Math.cos(a) * radius, (height * fl) / 2, Math.sin(a) * radius]} rotation={[0, -a, Math.sin(t * 9 + i) * 0.15]}>
            <coneGeometry args={[0.45, height * fl, 8, 1, true]} />
            <meshBasicMaterial color={color} transparent opacity={0.28 * strength} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
      <pointLight position={[0, height * 0.5, 1]} color={color} intensity={30 * strength} distance={12} decay={1.5} />
      {/* rising sparks */}
      {Array.from({ length: 18 }).map((_, i) => {
        const p = (t * 1.2 + i / 18) % 1;
        const a = i * 2.4;
        return (
          <mesh key={`s${i}`} position={[Math.cos(a) * radius * 0.9, p * height * 1.2, Math.sin(a) * radius * 0.9]}>
            <sphereGeometry args={[0.07, 6, 4]} />
            <meshBasicMaterial color="#fff2b0" transparent opacity={(1 - p) * strength} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Expanding ground shockwave ring + dust. `t` seconds since impact. */
export const ShockRing: React.FC<{ t: number; position?: V3; color?: string; size?: number }> = ({ t, position = [0, 0.05, 0], color = "#fff2c4", size = 1 }) => {
  if (t < 0 || t > 0.9) return null;
  const k = ease.out(clamp(t / 0.9));
  return (
    <group position={position} scale={size}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={1 + k * 10}>
        <ringGeometry args={[0.8, 1, 48]} />
        <meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.9} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh scale={[1 + k * 7, 0.4 + k * 1.5, 1 + k * 7]} position={[0, 0.4, 0]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshBasicMaterial color="#d9c9a8" transparent opacity={(1 - k) * 0.35} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Night sky stars as one Points object (background, far away). */
export const NightStars: React.FC<{ count?: number; radius?: number }> = ({ count = 1800, radius = 220 }) => {
  const geo = useMemo(() => {
    const r = rng(99);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = r() * Math.PI * 2;
      const ph = Math.acos(r() * 0.95);
      pos[i * 3] = Math.sin(ph) * Math.cos(th) * radius;
      pos[i * 3 + 1] = Math.cos(ph) * radius * 0.8 + 10;
      pos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * radius;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count, radius]);
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={1.1} sizeAttenuation transparent opacity={0.9} fog={false} />
    </points>
  );
};

export { signTex };

/* ------------------------------ house ------------------------------ */

const sidingTex = (base: string) =>
  makeTexture(
    `p3-siding-${base}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const r = rng(15);
      for (let y = 0; y < h; y += 32) {
        const g = ctx.createLinearGradient(0, y, 0, y + 32);
        g.addColorStop(0, "rgba(255,255,255,0.10)");
        g.addColorStop(0.85, "rgba(0,0,0,0.04)");
        g.addColorStop(1, "rgba(0,0,0,0.28)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y, w, 32);
      }
      for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
        ctx.fillRect(r() * w, r() * h, 3, 1);
      }
    },
    { repeat: [3, 2] },
  );

const shingleTex = (base: string) =>
  makeTexture(
    `p3-shingle-${base}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      const r = rng(19);
      for (let row = 0; row < h / 28; row++) {
        const off = row % 2 ? 22 : 0;
        for (let x = -off; x < w; x += 44) {
          const k = 0.8 + r() * 0.35;
          const c = new THREE.Color(base).multiplyScalar(k);
          ctx.fillStyle = `#${c.getHexString()}`;
          ctx.fillRect(x + 1, row * 28 + 1, 42, 26);
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.fillRect(x + 1, row * 28 + 24, 42, 4);
        }
      }
    },
    { repeat: [4, 3] },
  );

const HWindow: React.FC<G & { lit?: boolean; shutter?: string }> = ({ lit = false, shutter = "#2f3e5c", ...g }) => (
  <group {...g}>
    <RB size={[2.6, 3.2, 0.3]} r={0.04}>
      {std("#f7f7f2", 0.5)}
    </RB>
    <mesh position={[0, 0, 0.16]}>
      <planeGeometry args={[2.2, 2.8]} />
      <meshPhysicalMaterial color={lit ? "#ffd27a" : "#22344a"} emissive={lit ? "#ffb84a" : "#000"} emissiveIntensity={lit ? 1.4 : 0} roughness={0.05} clearcoat={1} />
    </mesh>
    <mesh position={[0, 0, 0.2]}>
      <boxGeometry args={[0.1, 2.8, 0.06]} />
      {std("#f7f7f2")}
    </mesh>
    <mesh position={[0, 0.2, 0.2]}>
      <boxGeometry args={[2.2, 0.1, 0.06]} />
      {std("#f7f7f2")}
    </mesh>
    <RB size={[3, 0.2, 0.5]} position={[0, -1.7, 0.2]} r={0.04}>
      {std("#f7f7f2")}
    </RB>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.75, 0, 0.12]}>
        <RB size={[0.85, 3.2, 0.1]} r={0.03}>
          {std(shutter, 0.6)}
        </RB>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh key={i} position={[0, -1.3 + i * 0.37, 0.06]}>
            <boxGeometry args={[0.7, 0.06, 0.03]} />
            {std(shutter, 0.5)}
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

/** Detailed two-storey suburban house, 16 wide (x), 10 deep, front at +z. */
export const HouseHD: React.FC<G & { wall?: string; roof?: string; lit?: boolean; door?: string; garage?: boolean }> = ({ wall = "#f1e3c8", roof = "#5b3a32", lit = false, door = "#9b2226", garage = true, ...g }) => (
  <group {...g}>
    {/* foundation */}
    <RB size={[16.4, 0.8, 10.4]} position={[0, 0.4, 0]} r={0.05}>
      <meshStandardMaterial map={concreteTex([3, 1], "#a8a39a")} roughness={0.95} />
    </RB>
    <RB size={[16, 9, 10]} position={[0, 5.3, 0]} r={0.05}>
      <meshStandardMaterial map={sidingTex(wall)} roughness={0.8} />
    </RB>
    {/* corner boards */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 8.02, 5.3, 5.02]}>
        <boxGeometry args={[0.35, 9, 0.1]} />
        {std("#f7f7f2")}
      </mesh>
    ))}
    {/* trim band between storeys */}
    <mesh position={[0, 5.1, 5.05]}>
      <boxGeometry args={[16.1, 0.3, 0.15]} />
      {std("#f7f7f2")}
    </mesh>
    {/* roof: two slopes with shingles + gable */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 12.1, s * 2.85]} rotation={[s * 0.62, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[17.4, 0.3, 7.2]} />
        <meshStandardMaterial map={shingleTex(roof)} roughness={0.9} />
      </mesh>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={`g${s}`} position={[s * 7.98, 9.8, 0]} rotation={[0, (s * Math.PI) / 2, 0]}>
        <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(0, 4.4)])]} />
        <meshStandardMaterial map={sidingTex(wall)} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
    ))}
    {/* fascia + gutter */}
    <mesh position={[0, 9.75, 5.6]}>
      <boxGeometry args={[17.4, 0.3, 0.25]} />
      {std("#f7f7f2")}
    </mesh>
    <mesh position={[0, 9.6, 5.8]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.14, 0.14, 17.4, 10]} />
      {std("#e9e9e4", 0.4, 0.4)}
    </mesh>
    {/* chimney */}
    <RB size={[1.6, 5, 1.6]} position={[5, 13, -1.5]} r={0.04}>
      <meshStandardMaterial map={brickTex("#8d3b2b", [1, 3])} roughness={0.9} />
    </RB>
    <RB size={[1.9, 0.3, 1.9]} position={[5, 15.6, -1.5]} r={0.04}>
      {std("#6b6b6b")}
    </RB>
    {/* windows */}
    <HWindow position={[-4.5, 7.6, 5.05]} lit={lit} />
    <HWindow position={[0, 7.6, 5.05]} lit={lit} />
    <HWindow position={[4.5, 7.6, 5.05]} lit={lit} />
    <HWindow position={[-4.5, 3.2, 5.05]} lit={lit} />
    {/* porch + door */}
    <group position={[0.8, 0, 5]}>
      <RB size={[5, 0.6, 2.4]} position={[0, 0.3, 1.2]} r={0.04}>
        <meshStandardMaterial map={concreteTex([1, 1], "#b5b0a6")} roughness={0.9} />
      </RB>
      <RB size={[4, 0.3, 1]} position={[0, 0.15, 2.8]} r={0.04}>
        <meshStandardMaterial map={concreteTex([1, 1], "#b5b0a6")} roughness={0.9} />
      </RB>
      <RB size={[2.2, 4, 0.25]} position={[0, 2.8, 0.1]} r={0.05}>
        {std("#f7f7f2")}
      </RB>
      <RB size={[1.8, 3.6, 0.2]} position={[0, 2.7, 0.22]} r={0.04}>
        <meshPhysicalMaterial color={door} roughness={0.35} clearcoat={0.8} />
      </RB>
      {[
        [-0.4, 3.5],
        [0.4, 3.5],
        [-0.4, 2.1],
        [0.4, 2.1],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.33]}>
          <boxGeometry args={[0.6, 1.0, 0.04]} />
          <meshPhysicalMaterial color={door} roughness={0.4} clearcoat={0.8} />
        </mesh>
      ))}
      <mesh position={[0.65, 2.6, 0.4]}>
        <sphereGeometry args={[0.1, 12, 8]} />
        {std("#d4af37", 0.2, 1)}
      </mesh>
      {/* porch roof + columns */}
      <RB size={[5.2, 0.3, 2.8]} position={[0, 5.0, 1.3]} r={0.05}>
        {std("#f7f7f2")}
      </RB>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 2.8, 2.4]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 4.4, 14]} />
          {std("#f7f7f2")}
        </mesh>
      ))}
      <mesh position={[1.5, 4, 0.3]}>
        <sphereGeometry args={[0.2, 12, 8]} />
        {std("#fff2c4", 0.3, 0, { emissive: "#ffd27a", emissiveIntensity: lit ? 2 : 0.4 })}
      </mesh>
    </group>
    {/* garage */}
    {garage ? (
      <group position={[-12.5, 0, 0.5]}>
        <RB size={[9, 6, 9]} position={[0, 3, 0]} r={0.05}>
          <meshStandardMaterial map={sidingTex(wall)} roughness={0.8} />
        </RB>
        <mesh position={[0, 6.4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.45, 1.15]} castShadow>
          <cylinderGeometry args={[4.2, 4.2, 9.6, 3]} />
          <meshStandardMaterial map={shingleTex(roof)} roughness={0.9} />
        </mesh>
        <RB size={[7, 4.8, 0.2]} position={[0, 2.5, 4.55]} r={0.04}>
          {std("#f2f2ee", 0.5)}
        </RB>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.8 + i * 1.15, 4.68]}>
            <boxGeometry args={[6.8, 0.06, 0.04]} />
            {std("#c9c9c4")}
          </mesh>
        ))}
      </group>
    ) : null}
    {/* bushes */}
    {[-6.5, -2.5, 5.5].map((x, i) => (
      <group key={x} position={[x, 0.8, 6.1]}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[(k - 1) * 0.7, 0.2 + (k % 2) * 0.2, 0]} castShadow>
            <icosahedronGeometry args={[0.85, 1]} />
            <meshStandardMaterial color={i % 2 ? "#2d6a4f" : "#40916c"} roughness={0.85} flatShading />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);
