// "In my world, we live at the bottom of a giant's toilet" kit: a full giant bathroom (glossy porcelain bowl
// with a tiny town on its ledge, reflective water pool, lid = sky, tank + chrome flush button, teal tiles,
// ceiling lamp, shelf with a toy castle + shampoo bottles, mirror, door), a lookout tower with a bronze bell,
// toothpaste tube + mint bread, party banner + string lights + big cake, rule sign, rubber duck, giant finger.
import React, { useMemo } from "react";
import * as THREE from "three";
import { MeshReflectorMaterial } from "@react-three/drei";
import type { V3 } from "./Character";
import { Reflections } from "./Stage";
import { Sun } from "./Polish";
import { HouseHD } from "./props3";
import { Tree } from "./props";
import { makeTexture } from "./textures";
import { RAINBOW } from "./props20";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glow = (c: string, k: number) => new THREE.Color(c).multiplyScalar(k);

/* ================================ dimensions ================================ */
export const POOL_R = 20; // water pool radius (centre of town)
export const LEDGE_R = 60; // flat porcelain ledge the town sits on
export const RIM_R = 95; // inner rim radius
export const RIM_Y = 70; // rim height
export const FLOOR_Y = -142; // bathroom floor
export const TANK_Z = -135;
export const BUTTON: V3 = [0, 340, TANK_Z];
export const SHELF: V3 = [-250, 190, -140]; // top of bathroom shelf (centre)
/** polar → world on the town ledge (φ = 0 points at +z, toward the usual camera side) */
export const onLedge = (r: number, phi: number, y = 0): V3 => [r * Math.sin(phi), y, r * Math.cos(phi)];
/** rotation (y) that makes something at angle φ face the pool */
export const faceIn = (phi: number) => phi + Math.PI;

/* ================================ textures ================================ */
const tileTex = (base: string, grout: string, rep: [number, number]) =>
  makeTexture(`tile-${base}-${rep.join("x")}`, 256, 256, (g, w, h) => {
    g.fillStyle = grout;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) {
        const c = new THREE.Color(base).offsetHSL(0, 0, (hash(x * 7 + y * 13) - 0.5) * 0.05);
        g.fillStyle = `#${c.getHexString()}`;
        g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
        g.fillStyle = "rgba(255,255,255,0.16)";
        g.fillRect(x * 64 + 6, y * 64 + 6, 50, 6);
      }
  }, { repeat: rep });

const textTex = (key: string, lines: string[], o: { w?: number; h?: number; bg?: string; fg?: string; stroke?: string; size?: number; border?: string } = {}) => {
  const { w = 1024, h = 512, bg = "#fff4d6", fg = "#2b1a10", stroke, size = 120, border } = o;
  return makeTexture(`txt-${key}`, w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (border) {
      g.strokeStyle = border;
      g.lineWidth = 24;
      g.strokeRect(14, 14, w - 28, h - 28);
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `900 ${size}px "Luckiest Guy", "Trebuchet MS", Arial, sans-serif`;
    lines.forEach((l, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.08;
      if (stroke) {
        g.lineWidth = size * 0.16;
        g.strokeStyle = stroke;
        g.strokeText(l, w / 2, y);
      }
      g.fillStyle = fg;
      g.fillText(l, w / 2, y);
    });
  });
};

const rippleTex = () =>
  makeTexture("ripple-normal", 256, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const a = Math.sin((x / w) * Math.PI * 6 + Math.sin((y / h) * Math.PI * 4) * 1.4);
        const b = Math.sin((y / h) * Math.PI * 8 + Math.cos((x / w) * Math.PI * 2) * 1.2);
        const i = (y * w + x) * 4;
        img.data[i] = 128 + a * 30;
        img.data[i + 1] = 128 + b * 30;
        img.data[i + 2] = 255;
        img.data[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
  }, { repeat: [6, 6], srgb: false });

const bowlTex = () =>
  makeTexture("bowl-streaks", 1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0);
    gr.addColorStop(0, "#b9c2c4");
    gr.addColorStop(0.18, "#e4e6e4");
    gr.addColorStop(1, "#ffffff");
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // flush-jet streaks of blue cleaner running down from the rim
    for (let i = 0; i < 34; i++) {
      const x = hash(i) * w;
      const len = h * (0.25 + hash(i + 7) * 0.6);
      const sg = g.createLinearGradient(0, 0, 0, len);
      sg.addColorStop(0, "rgba(40,150,220,0.14)");
      sg.addColorStop(1, "rgba(40,150,220,0)");
      g.fillStyle = sg;
      g.fillRect(x, 0, 1 + hash(i + 3) * 3, len);
    }
    // waterline ring near the bottom
    g.fillStyle = "rgba(120,170,190,0.35)";
    g.fillRect(0, h - 16, w, 6);
  }, { repeat: [3, 1] });

/* ================================ materials ================================ */
const Porcelain: React.FC<{ color?: string; rough?: number; side?: THREE.Side }> = ({ color = "#e6e4de", rough = 0.14, side = THREE.FrontSide }) => (
  <meshPhysicalMaterial color={color} roughness={rough} metalness={0} clearcoat={1} clearcoatRoughness={0.06} envMapIntensity={1.3} side={side} />
);
const Chrome: React.FC<{ color?: string }> = ({ color = "#e9eef2" }) => <meshStandardMaterial color={color} metalness={1} roughness={0.12} envMapIntensity={1.6} />;

/* ================================ bowl ================================ */
const lathe = (pts: [number, number][], seg = 96) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

const BowlInside: React.FC = () => {
  const wall = useMemo(() => {
    const p: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * (Math.PI / 2);
      p.push([LEDGE_R + (RIM_R - LEDGE_R) * Math.sin(a), RIM_Y * (1 - Math.cos(a))]);
    }
    return lathe(p);
  }, []);
  const basin = useMemo(() => lathe([[0.01, -9], [8, -9], [15, -6], [19, -2], [POOL_R, 0]]), []);
  const outside = useMemo(() => lathe([[RIM_R + 8, RIM_Y - 1], [RIM_R + 8, RIM_Y - 20], [RIM_R - 4, 10], [RIM_R - 28, -50], [55, -110], [58, FLOOR_Y]]), []);
  return (
    <group>
      <mesh geometry={wall} receiveShadow castShadow>
        <meshPhysicalMaterial map={bowlTex()} color="#f0eee9" roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={basin} receiveShadow>
        <Porcelain color="#e9eef0" />
      </mesh>
      {/* drain hole */}
      <mesh position={[0, -8.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 32]} />
        <meshStandardMaterial color="#1b2a33" roughness={0.6} />
      </mesh>
      {/* ledge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[POOL_R, LEDGE_R + 0.5, 96, 1]} />
        <Porcelain color="#dcd8cf" rough={0.2} />
      </mesh>
      {/* rim + seat */}
      <mesh position={[0, RIM_Y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[RIM_R + 4, 4.6, 24, 120]} />
        <Porcelain />
      </mesh>
      <mesh position={[0, RIM_Y + 6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[RIM_R + 5, 4.2, 20, 120]} />
        <Porcelain color="#eeece8" rough={0.1} />
      </mesh>
      <mesh geometry={outside} castShadow receiveShadow>
        <Porcelain />
      </mesh>
    </group>
  );
};

/** Reflective water in the middle of town (+ slow ripples). */
export const Pool: React.FC<{ t: number; night?: number; reflect?: boolean; tint?: string }> = ({ t, night = 0, reflect = true, tint = "#2aa7e8" }) => {
  const nm = useMemo(() => rippleTex(), []);
  nm.offset.set(t * 0.02, t * 0.013);
  const col = new THREE.Color(tint).lerp(new THREE.Color("#1d3b5a"), night * 0.7);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
      <circleGeometry args={[POOL_R + 0.2, 64]} />
      {reflect ? (
        <MeshReflectorMaterial
          resolution={512}
          mirror={0.75}
          mixBlur={0.6}
          mixStrength={2.2}
          blur={[120, 40]}
          color={col}
          roughness={0.15}
          metalness={0.2}
          normalMap={nm}
          normalScale={new THREE.Vector2(0.25, 0.25)}
          depthScale={0}
        />
      ) : (
        <meshPhysicalMaterial color={col} roughness={0.05} metalness={0.1} clearcoat={1} normalMap={nm} normalScale={new THREE.Vector2(0.3, 0.3)} envMapIntensity={1.8} />
      )}
    </mesh>
  );
};

/** Lid: 0 = open (leaning on the tank), 1 = closed (night sky with glow-in-the-dark star stickers). */
const Lid: React.FC<{ lid: number }> = ({ lid }) => {
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => [(hash(i) - 0.5) * 170, (hash(i + 50) - 0.5) * 170, 0.6 + hash(i + 9) * 1.4] as V3).filter(([x, z]) => x * x + z * z < 85 * 85), []);
  return (
    <group position={[0, RIM_Y + 10, -RIM_R - 4]} rotation={[lerpN(-1.5, 0, lid), 0, 0]}>
      <group position={[0, 0, RIM_R + 4]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[RIM_R + 9, RIM_R + 9, 5, 96]} />
          <Porcelain color="#fbfbf8" />
        </mesh>
        {/* glow star stickers on the underside */}
        {stars.map(([x, z, s], i) => (
          <mesh key={i} position={[x, -2.6, z]} rotation={[Math.PI / 2, 0, hash(i) * 3]}>
            <circleGeometry args={[s, 5]} />
            <meshBasicMaterial color={glow(i % 4 ? "#d8ffb0" : "#fff3a8", 0.6 + lid * 1.6)} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* hinges */}
      {[-40, 40].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[3, 3, 14, 16]} />
          <Chrome />
        </mesh>
      ))}
    </group>
  );
};
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

const Tank: React.FC<{ press?: number }> = ({ press = 0 }) => (
  <group>
    <mesh position={[0, 200, TANK_Z]} castShadow receiveShadow>
      <boxGeometry args={[180, 270, 56]} />
      <Porcelain />
    </mesh>
    <mesh position={[0, 336, TANK_Z]} castShadow receiveShadow>
      <boxGeometry args={[188, 8, 62]} />
      <Porcelain color="#ffffff" rough={0.1} />
    </mesh>
    {/* chrome dual flush button */}
    <mesh position={[BUTTON[0], BUTTON[1] - 2 - press * 2, BUTTON[2]]}>
      <cylinderGeometry args={[23, 23, 2, 48]} />
      <Chrome color="#b9c3ca" />
    </mesh>
    <mesh position={[BUTTON[0], BUTTON[1] - press * 2, BUTTON[2]]} castShadow>
      <cylinderGeometry args={[20, 20, 3, 48]} />
      <Chrome />
    </mesh>
    <mesh position={[BUTTON[0] + 4, BUTTON[1] + 1.6 - press * 2.6, BUTTON[2]]}>
      <boxGeometry args={[1.2, 1.4, 38]} />
      <Chrome color="#cfd6dc" />
    </mesh>
  </group>
);

/* ================================ bathroom ================================ */
const Bathroom: React.FC<{ light: number; t: number; door?: number }> = ({ light, door = 0 }) => {
  const wallT = useMemo(() => tileTex("#4fb7b0", "#e8f3f1", [30, 22]), []);
  const floorT = useMemo(() => tileTex("#f2efe8", "#b9b2a6", [24, 24]), []);
  const W = 460;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 120]} receiveShadow>
        <planeGeometry args={[W * 2, 900]} />
        <meshStandardMaterial map={floorT} roughness={0.25} metalness={0.05} />
      </mesh>
      {/* back wall */}
      <mesh position={[0, 210, -168]} receiveShadow>
        <planeGeometry args={[W * 2, 720]} />
        <meshStandardMaterial map={wallT} roughness={0.3} />
      </mesh>
      {/* side walls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * W, 210, 120]} rotation={[0, -s * Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[900, 720]} />
          <meshStandardMaterial map={wallT} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 210, 560]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W * 2, 720]} />
        <meshStandardMaterial map={wallT} roughness={0.3} />
      </mesh>
      {/* ceiling + lamp */}
      <mesh position={[0, 570, 120]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W * 2, 900]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.9} />
      </mesh>
      <mesh position={[0, 566, 40]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[55, 48]} />
        <meshBasicMaterial color={glow("#fff2d6", 0.25 + light * 2.4)} toneMapped={false} />
      </mesh>
      <mesh position={[0, 568, 40]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[57, 3, 12, 64]} />
        <Chrome />
      </mesh>
      {/* mirror on the back wall */}
      <group position={[230, 300, -166]}>
        <mesh>
          <boxGeometry args={[170, 220, 3]} />
          <Chrome color="#cdd6da" />
        </mesh>
        <mesh position={[0, 0, 2]}>
          <planeGeometry args={[158, 208]} />
          <meshStandardMaterial color="#cfe3ea" metalness={1} roughness={0.03} envMapIntensity={2} />
        </mesh>
      </group>
      {/* towel bar */}
      <group position={[-W + 2, 150, 300]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[2.5, 2.5, 150, 12]} />
          <Chrome />
        </mesh>
        <mesh position={[0, -60, 4]}>
          <boxGeometry args={[120, 120, 6]} />
          <meshStandardMaterial color="#ff8fab" roughness={1} />
        </mesh>
      </group>
      {/* door on the right wall */}
      <group position={[W - 2, FLOOR_Y, 300]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 230, -1]}>
          <planeGeometry args={[220, 470]} />
          <meshBasicMaterial color={glow("#ffe2b0", 0.9 + door * 0.4)} toneMapped={false} />
        </mesh>
        <group position={[-110, 0, 0]} rotation={[0, -door * 1.3, 0]}>
          <mesh position={[110, 230, 3]} castShadow>
            <boxGeometry args={[220, 470, 8]} />
            <meshStandardMaterial color="#f6f0e4" roughness={0.6} />
          </mesh>
          <mesh position={[200, 230, 10]}>
            <sphereGeometry args={[7, 16, 12]} />
            <meshStandardMaterial color="#d4a24c" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Wooden shelf on the back wall with a toy castle (the town's new home), shampoo bottles, a toothbrush cup. */
export const Shelf: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <group position={SHELF}>
    <mesh position={[0, -5, 0]} castShadow receiveShadow>
      <boxGeometry args={[330, 10, 56]} />
      <meshStandardMaterial color="#c58b53" roughness={0.55} />
    </mesh>
    {[-130, 130].map((x) => (
      <mesh key={x} position={[x, -30, -18]} castShadow>
        <boxGeometry args={[8, 40, 16]} />
        <Chrome />
      </mesh>
    ))}
    <ToyCastle position={[-30, 0, 0]} t={t} />
    <Bottle position={[95, 0, -6]} color="#ff70a6" cap="#ffffff" h={95} label="SHAMPOO" />
    <Bottle position={[128, 0, 4]} color="#70d6ff" cap="#1d3557" h={78} label="BUBBLES" />
    <Bottle position={[150, 0, -10]} color="#ffd670" cap="#ff9770" h={62} label="KIDS" />
    <group position={[-140, 0, -4]}>
      <mesh position={[0, 18, 0]} castShadow>
        <cylinderGeometry args={[11, 9, 36, 28]} />
        <meshPhysicalMaterial color="#a0f0d0" roughness={0.1} transmission={0} clearcoat={1} />
      </mesh>
      {[[-3, 0.2, "#ff4d6d"], [4, -0.25, "#4361ee"]].map(([x, r, c], i) => (
        <group key={i} position={[x as number, 30, 0]} rotation={[0, 0, r as number]}>
          <mesh position={[0, 18, 0]}>
            <cylinderGeometry args={[1.6, 1.6, 44, 10]} />
            <meshStandardMaterial color={c as string} roughness={0.3} />
          </mesh>
          <mesh position={[0, 41, 1.6]}>
            <boxGeometry args={[3.4, 9, 3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
    {children}
  </group>
);

const Bottle: React.FC<G & { color: string; cap: string; h: number; label: string }> = ({ color, cap, h, label, ...g }) => {
  const tx = useMemo(() => textTex(`lbl-${label}`, [label], { w: 512, h: 256, bg: "#ffffff", fg: color, size: 90 }), [label, color]);
  return (
    <group {...g}>
      <mesh position={[0, h * 0.42, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[h * 0.2, h * 0.5, 8, 28]} />
        <meshPhysicalMaterial color={color} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[0, h * 0.42, h * 0.2 + 0.2]}>
        <planeGeometry args={[h * 0.32, h * 0.16]} />
        <meshStandardMaterial map={tx} roughness={0.5} />
      </mesh>
      <mesh position={[0, h * 0.92, 0]} castShadow>
        <cylinderGeometry args={[h * 0.09, h * 0.11, h * 0.14, 20]} />
        <meshStandardMaterial color={cap} roughness={0.35} />
      </mesh>
    </group>
  );
};

/** Pastel toy castle (~130 tall) with crenellations, cone roofs, flags and lit windows. */
export const ToyCastle: React.FC<G & { t: number }> = ({ t, ...g }) => {
  const walls = ["#e0c3fc", "#bde0fe", "#ffc8dd", "#caffbf"];
  return (
    <group {...g}>
      <mesh position={[0, 30, 0]} castShadow receiveShadow>
        <boxGeometry args={[110, 60, 40]} />
        <meshStandardMaterial color="#f1e6ff" roughness={0.5} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-48 + i * 12, 61.6, 18.5]} castShadow>
          <boxGeometry args={[7, 3.2, 3]} />
          <meshStandardMaterial color="#f1e6ff" roughness={0.5} />
        </mesh>
      ))}
      {/* gate */}
      <mesh position={[0, 16, 20.2]}>
        <planeGeometry args={[26, 32]} />
        <meshStandardMaterial color="#6a4c93" roughness={0.6} />
      </mesh>
      {[-62, 62, -30, 30].map((x, i) => {
        const big = i < 2;
        const h = big ? 100 : 80;
        const z = big ? 4 : -14;
        return (
          <group key={x} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[big ? 16 : 12, big ? 17 : 13, h, 28]} />
              <meshStandardMaterial color={walls[i]} roughness={0.45} />
            </mesh>
            <mesh position={[0, h + 14, 0]} castShadow>
              <coneGeometry args={[big ? 20 : 15, 30, 28]} />
              <meshPhysicalMaterial color={["#ff4d8d", "#4361ee", "#ff9f1c", "#06d6a0"][i]} roughness={0.25} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, h + 34, 0]}>
              <cylinderGeometry args={[0.6, 0.6, 12, 6]} />
              <meshStandardMaterial color="#555" />
            </mesh>
            <mesh position={[5, h + 37 + Math.sin(t * 5 + i) * 0.4, 0]} rotation={[0, Math.sin(t * 3 + i) * 0.3, 0]}>
              <planeGeometry args={[10, 6]} />
              <meshStandardMaterial color={RAINBOW[i * 2]} side={THREE.DoubleSide} />
            </mesh>
            {[0.35, 0.65].map((k) => (
              <mesh key={k} position={[0, h * k, (big ? 16 : 12) + 0.3]}>
                <planeGeometry args={[5, 8]} />
                <meshBasicMaterial color={glow("#ffd27a", 1.6)} toneMapped={false} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/* ================================ the world ================================ */
const HOUSE_COLS: [string, string, string][] = [
  ["#ffc8dd", "#c9184a", "#ff4d6d"],
  ["#bde0fe", "#3a5a9b", "#4361ee"],
  ["#fff3b0", "#e09f3e", "#9b2226"],
  ["#caffbf", "#2d6a4f", "#1d3557"],
  ["#e0c3fc", "#6a4c93", "#3a0ca3"],
  ["#ffd6a5", "#bc4749", "#2b9348"],
];
/** angles (deg) around the ledge with a house; gaps leave room for the plaza (0), bakery (-50) and tower (140) */
const HOUSE_ANGLES = [35, 65, 95, 120, 165, 195, 220, 250, 275, 300];
const HOUSE_ANGLES2 = [-20, 15, 50, 80, 108, 178, 208, 236, 262, 288, 318];

/** The famous blue rim-cleaner block hanging over the edge (a giant landmark for the town). */
const RimBlock: React.FC<{ phi: number }> = ({ phi }) => {
  const r = RIM_R + 1;
  return (
    <group position={onLedge(r, phi, RIM_Y + 4)} rotation={[0, faceIn(phi), 0]}>
      {/* hook over the rim */}
      <mesh position={[0, 6, -4]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[6, 1.1, 10, 24, Math.PI]} />
        <meshStandardMaterial color="#e8eef2" roughness={0.3} />
      </mesh>
      <mesh position={[0, -8, 1.5]} castShadow>
        <boxGeometry args={[2.2, 22, 2.2]} />
        <meshStandardMaterial color="#e8eef2" roughness={0.3} />
      </mesh>
      {/* cage + blue block */}
      <group position={[0, -26, 6]}>
        <mesh castShadow>
          <boxGeometry args={[18, 16, 10]} />
          <meshPhysicalMaterial color="#1f6fe0" roughness={0.25} clearcoat={0.6} transmission={0} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[-9 + i * 3, 0, 5.4]}>
            <boxGeometry args={[0.8, 17, 0.8]} />
            <meshStandardMaterial color="#f2f5f7" roughness={0.3} />
          </mesh>
        ))}
        {[-6, 0, 6].map((y) => (
          <mesh key={y} position={[0, y, 5.4]}>
            <boxGeometry args={[19, 0.8, 0.8]} />
            <meshStandardMaterial color="#f2f5f7" roughness={0.3} />
          </mesh>
        ))}
      </group>
      {/* blue drip trail down the wall */}
      <mesh position={[0, -48, 2]} rotation={[0.25, 0, 0]}>
        <planeGeometry args={[6, 30]} />
        <meshBasicMaterial color="#2f8fe8" transparent opacity={0.35} />
      </mesh>
    </group>
  );
};

const StreetLamp: React.FC<G & { on: number }> = ({ on, ...g }) => (
  <group {...g}>
    <mesh position={[0, 3.2, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.16, 6.4, 10]} />
      <meshStandardMaterial color="#2f3439" metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh position={[0, 6.7, 0]}>
      <sphereGeometry args={[0.45, 16, 12]} />
      <meshBasicMaterial color={glow("#ffd58a", 0.8 + on * 2.2)} toneMapped={false} />
    </mesh>
    {on > 0.05 && <pointLight position={[0, 6.4, 0]} color="#ffc070" intensity={on * 60} distance={16} decay={2} />}
  </group>
);

/**
 * The town at the bottom of the giant's toilet, inside the full bathroom.
 * `lid` 0 open → 1 closed (night); `light` 0..1 giant's ceiling light; `press` flush button travel;
 * `town` hides the houses (after the town has been lifted out); `reflect` mirror water.
 */
export const ToiletWorld: React.FC<{
  t: number;
  lid?: number;
  light?: number;
  press?: number;
  town?: boolean;
  reflect?: boolean;
  door?: number;
  shadowAt?: V3;
  shadowSize?: number;
  children?: React.ReactNode;
}> = ({ t, lid = 0, light = 1, press = 0, town = true, reflect = true, door = 0, shadowAt = [0, 0, 0], shadowSize = 80, children }) => {
  const night = clamp01(Math.max(lid, 1 - light));
  const day = 1 - night;
  return (
    <group>
      <color attach="background" args={[new THREE.Color("#0c1424").lerp(new THREE.Color("#cfe9ee"), day)]} />
      <Reflections intensity={0.12 + day * 0.18} />
      <hemisphereLight args={[new THREE.Color("#9bb8ff").lerp(new THREE.Color("#fff6e8"), day), new THREE.Color("#1a2238").lerp(new THREE.Color("#7fa8a2"), day), 0.22 + day * 0.28]} />
      {day > 0.02 && <Sun dir={[0.45, 1, 0.3]} target={shadowAt} color="#fff2dc" intensity={2.6 * day} size={shadowSize} dist={420} />}
      {night > 0.02 && <directionalLight position={[60, 200, 80]} intensity={0.35 * night} color="#8fa8ff" />}
      <BowlInside />
      <Pool t={t} night={night} reflect={reflect} />
      <Lid lid={lid} />
      <Tank press={press} />
      <Bathroom light={light} t={t} door={door} />
      <Shelf t={t} />
      <RimBlock phi={(205 * Math.PI) / 180} />
      {town && (
        <group>
          {HOUSE_ANGLES2.map((a, i) => {
            const phi = (a * Math.PI) / 180;
            const [wall, roof, doorC] = HOUSE_COLS[(i + 3) % HOUSE_COLS.length];
            return <HouseHD key={`b${a}`} position={onLedge(55.5, phi)} rotation={[0, faceIn(phi), 0]} scale={0.42} wall={wall} roof={roof} door={doorC} garage={false} lit={night > 0.3} />;
          })}
          {HOUSE_ANGLES.map((a, i) => {
            const phi = (a * Math.PI) / 180;
            const [wall, roof, doorC] = HOUSE_COLS[i % HOUSE_COLS.length];
            return <HouseHD key={a} position={onLedge(44 + (i % 2) * 4, phi)} rotation={[0, faceIn(phi), 0]} scale={0.5} wall={wall} roof={roof} door={doorC} garage={false} lit={night > 0.3} />;
          })}
          {[10, 50, 80, 108, 150, 180, 208, 235, 262, 288, 325, 350].map((a, i) => (
            <StreetLamp key={a} position={onLedge(29, (a * Math.PI) / 180)} on={night} />
          ))}
          {[25, 62, 92, 140, 170, 205, 245, 290, 330].map((a, i) => (
            <Tree key={a} position={onLedge(i % 2 ? 50 : 39, (a * Math.PI) / 180 + 0.08)} seed={i + 2} scale={0.5} />
          ))}
          {[...HOUSE_ANGLES.map((a) => [a, 45.5, 7.5]), ...HOUSE_ANGLES2.map((a) => [a, 55.5, 6])].map(([a, r, rr], i) => (
            <mesh key={`g${i}`} rotation={[-Math.PI / 2, 0, 0]} position={onLedge(r, (a * Math.PI) / 180, 0.03 + (i % 3) * 0.004)} receiveShadow>
              <circleGeometry args={[rr, 28]} />
              <meshStandardMaterial color={["#8fd16a", "#7cc95a", "#9edb78"][i % 3]} roughness={0.95} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]} receiveShadow>
            <ringGeometry args={[35.5, 38.5, 120, 1]} />
            <meshStandardMaterial color="#b8aea0" roughness={0.8} />
          </mesh>
          {Array.from({ length: 24 }).map((_, i) => {
            const phi = (i / 24) * Math.PI * 2 + 0.13;
            return (
              <mesh key={`f${i}`} position={onLedge(31 + (i % 3) * 1.4, phi, 0.35)} castShadow>
                <sphereGeometry args={[0.55, 10, 8]} />
                <meshStandardMaterial color={RAINBOW[i % RAINBOW.length]} roughness={0.6} />
              </mesh>
            );
          })}
          {/* little stone path ring around the pool */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
            <ringGeometry args={[POOL_R, POOL_R + 2.4, 96, 1]} />
            <meshStandardMaterial color="#cfc6b8" roughness={0.7} />
          </mesh>
        </group>
      )}
      {children}
    </group>
  );
};

/* ================================ town props ================================ */
/** Wooden lookout tower with a bronze bell; `ring` swings the bell. Platform top at y = 14. */
export const LookoutTower: React.FC<G & { ring?: number; t?: number }> = ({ ring = 0, t = 0, ...g }) => {
  const wood = "#9c6b3f";
  const sw = Math.sin(t * 18) * 0.5 * ring;
  return (
    <group {...g}>
      {[[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 7, z]} castShadow>
          <boxGeometry args={[0.5, 14, 0.5]} />
          <meshStandardMaterial color={wood} roughness={0.8} />
        </mesh>
      ))}
      {[3.5, 7, 10.5].map((y) =>
        [0, 1].map((k) => (
          <mesh key={`${y}${k}`} position={[0, y, 0]} rotation={[0, k * Math.PI / 2, 0.5]} castShadow>
            <boxGeometry args={[6, 0.25, 0.25]} />
            <meshStandardMaterial color="#7d5230" roughness={0.85} />
          </mesh>
        )),
      )}
      {/* ladder */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[0, 1 + i * 1.1, 2.6]}>
          <boxGeometry args={[1.6, 0.14, 0.14]} />
          <meshStandardMaterial color="#b9895a" roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 14, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.5, 6.4]} />
        <meshStandardMaterial color="#b9895a" roughness={0.8} />
      </mesh>
      {[[-3, 0], [3, 0], [0, -3]].map(([x, z], i) => (
        <mesh key={i} position={[x, 15, z]} rotation={[0, x ? Math.PI / 2 : 0, 0]}>
          <boxGeometry args={[6.4, 1.6, 0.2]} />
          <meshStandardMaterial color={wood} roughness={0.8} />
        </mesh>
      ))}
      {/* roof + bell */}
      {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z], i) => (
        <mesh key={i} position={[x, 17.5, z]}>
          <boxGeometry args={[0.3, 6.5, 0.3]} />
          <meshStandardMaterial color={wood} />
        </mesh>
      ))}
      <mesh position={[0, 21.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.4, 2.8, 4]} />
        <meshStandardMaterial color="#c0392b" roughness={0.6} />
      </mesh>
      <group position={[0, 20, 0]} rotation={[sw, 0, 0]}>
        <mesh position={[0, -1.3, 0]} castShadow>
          <cylinderGeometry args={[0.55, 1.35, 2.2, 28, 1, true]} />
          <meshStandardMaterial color="#c9963a" metalness={0.95} roughness={0.22} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.15, 0]}>
          <sphereGeometry args={[0.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c9963a" metalness={0.95} roughness={0.22} />
        </mesh>
        <mesh position={[0, -2.5, 0]}>
          <sphereGeometry args={[0.28, 12, 10]} />
          <meshStandardMaterial color="#6b4a1a" metalness={0.8} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

export const Binoculars: React.FC<G> = (g) => (
  <group {...g}>
    {[-0.17, 0.17].map((x) => (
      <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.12, 0.5, 14]} />
        <meshStandardMaterial color="#1d1d24" roughness={0.4} metalness={0.3} />
      </mesh>
    ))}
  </group>
);

/** Giant toothpaste tube lying in the bakery yard; `squeeze` 0..1 pushes a mint ribbon out. */
export const Toothpaste: React.FC<G & { squeeze?: number }> = ({ squeeze = 0, ...g }) => {
  const tx = useMemo(() => textTex("tp", ["MINT"], { w: 512, h: 256, bg: "#ffffff", fg: "#1f7a5a", size: 140 }), []);
  return (
    <group {...g}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow scale={[1, 1, 1 - squeeze * 0.25]}>
        <cylinderGeometry args={[1.8, 2.4, 13, 28]} />
        <meshPhysicalMaterial color="#f4f8f6" roughness={0.3} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0, 2.2]} rotation={[0, 0, 0]}>
        <planeGeometry args={[6, 2.4]} />
        <meshStandardMaterial map={tx} transparent roughness={0.5} />
      </mesh>
      <mesh position={[-6.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.6, 4.8, 1.2]} />
        <meshStandardMaterial color="#e6ece8" roughness={0.5} />
      </mesh>
      <mesh position={[7.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.9, 0.9, 1.4, 20]} />
        <meshStandardMaterial color="#1f9d76" roughness={0.3} />
      </mesh>
      {squeeze > 0.02 && (
        <mesh position={[7.8 + squeeze * 1.6, -0.4 - squeeze * 0.6, 0]} rotation={[0, 0, -0.6]}>
          <capsuleGeometry args={[0.6, squeeze * 3.4, 6, 14]} />
          <meshPhysicalMaterial color="#7ff0c4" roughness={0.2} clearcoat={1} />
        </mesh>
      )}
    </group>
  );
};

export const MintBread: React.FC<G> = (g) => (
  <group {...g}>
    <mesh scale={[1.3, 0.62, 0.72]} castShadow>
      <sphereGeometry args={[0.6, 20, 14]} />
      <meshStandardMaterial color="#9ee6c2" roughness={0.7} />
    </mesh>
    {[-0.35, 0, 0.35].map((x) => (
      <mesh key={x} position={[x, 0.33, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.07, 0.04, 0.6]} />
        <meshStandardMaterial color="#5fbf94" />
      </mesh>
    ))}
  </group>
);

/** Little market stall / bakery front with a sign. */
export const Bakery: React.FC<G & { t?: number }> = (g) => {
  const tx = useMemo(() => textTex("bakery", ["MINT BAKERY"], { w: 1024, h: 256, bg: "#1f9d76", fg: "#ffffff", size: 150, border: "#ffffff" }), []);
  return (
    <group {...g}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[7, 2.2, 2.6]} />
        <meshStandardMaterial color="#f6e2c4" roughness={0.6} />
      </mesh>
      {[-3.3, 3.3].map((x) => (
        <mesh key={x} position={[x, 2.8, 1.1]}>
          <boxGeometry args={[0.25, 5.6, 0.25]} />
          <meshStandardMaterial color="#8a5a32" />
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-3.06 + i * 0.875, 5.4, 1.2]} rotation={[0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.875, 0.1, 2.8]} />
          <meshStandardMaterial color={i % 2 ? "#ffffff" : "#5fd4a6"} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 6.6, 0.5]}>
        <planeGeometry args={[6.4, 1.6]} />
        <meshStandardMaterial map={tx} roughness={0.5} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <MintBread key={i} position={[-2.4 + i * 0.95, 2.45, 0.3 + (i % 2) * 0.4]} rotation={[0, i * 0.4, 0]} scale={0.9} />
      ))}
    </group>
  );
};

/** Wooden sign on a post. */
export const RuleSign: React.FC<G & { lines?: string[] }> = ({ lines = ["RULE #1", "SHHH!"], ...g }) => {
  const tx = useMemo(() => textTex(`rule-${lines.join("|")}`, lines, { w: 1024, h: 768, bg: "#fff4d6", fg: "#c1121f", size: 230, border: "#7d5230" }), [lines]);
  return (
    <group {...g}>
      <mesh position={[0, 2.4, -0.1]} castShadow>
        <boxGeometry args={[0.35, 4.8, 0.35]} />
        <meshStandardMaterial color="#7d5230" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.6, 0.12]} castShadow>
        <boxGeometry args={[4.6, 3.45, 0.2]} />
        <meshStandardMaterial color="#9c6b3f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.6, 0.23]}>
        <planeGeometry args={[4.3, 3.2]} />
        <meshStandardMaterial map={tx} roughness={0.6} />
      </mesh>
    </group>
  );
};

/** Party banner between two poles + bunting. */
export const PartyBanner: React.FC<G & { text?: string[]; t?: number; w?: number }> = ({ text = ["50 YEARS", "WITHOUT A FLUSH!"], t = 0, w = 16, ...g }) => {
  const tx = useMemo(() => textTex(`ban-${text.join("|")}`, text, { w: 1536, h: 512, bg: "#ff4d8d", fg: "#fff7d6", stroke: "#7a0c3a", size: 180 }), [text]);
  return (
    <group {...g}>
      {[-w / 2, w / 2].map((x) => (
        <mesh key={x} position={[x, 4.5, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 9, 10]} />
          <meshStandardMaterial color="#f2f2f2" metalness={0.4} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 7.6 + Math.sin(t * 2) * 0.05, 0]} rotation={[Math.sin(t * 1.7) * 0.04, 0, 0]}>
        <planeGeometry args={[w - 0.6, (w - 0.6) / 3]} />
        <meshStandardMaterial map={tx} side={THREE.DoubleSide} roughness={0.7} emissive="#ff4d8d" emissiveIntensity={0.08} />
      </mesh>
    </group>
  );
};

/** Sagging string of glowing bulbs from a to b. */
export const StringLights: React.FC<{ a: V3; b: V3; n?: number; sag?: number; on?: number; t?: number }> = ({ a, b, n = 16, sag = 1.6, on = 1, t = 0 }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const k = i / (n - 1);
      const p: V3 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k];
      const c = RAINBOW[i % RAINBOW.length];
      const tw = 0.75 + 0.25 * Math.sin(t * 5 + i * 1.7);
      return (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshBasicMaterial color={glow(c, 0.5 + on * 2.2 * tw)} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

/** Big three-tier party cake with a "50" topper and candles. */
export const BigCake: React.FC<G & { t?: number; lit?: number }> = ({ t = 0, lit = 1, ...g }) => {
  const tiers: [number, number, string][] = [[2.6, 1.4, "#ffc8dd"], [1.9, 1.2, "#bde0fe"], [1.25, 1.0, "#fff3b0"]];
  let y = 0;
  return (
    <group {...g}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.1, 3.1, 0.3, 40]} />
        <meshStandardMaterial color="#f2f2f2" metalness={0.5} roughness={0.25} />
      </mesh>
      {tiers.map(([r, h, c], i) => {
        const yy = 0.3 + y + h / 2;
        y += h;
        return (
          <group key={i}>
            <mesh position={[0, yy, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[r, r, h, 40]} />
              <meshStandardMaterial color={c} roughness={0.55} />
            </mesh>
            {/* drips */}
            {Array.from({ length: 14 }).map((_, k) => {
              const a = (k / 14) * Math.PI * 2;
              return (
                <mesh key={k} position={[Math.sin(a) * r, yy + h / 2 - 0.25 - (k % 3) * 0.08, Math.cos(a) * r]} scale={[1, 1.6 + (k % 3) * 0.5, 1]}>
                  <sphereGeometry args={[0.18, 10, 8]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.35} />
                </mesh>
              );
            })}
            <mesh position={[0, yy + h / 2, 0]}>
              <torusGeometry args={[r - 0.05, 0.12, 8, 40]} />
              <meshStandardMaterial color="#ffffff" roughness={0.35} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const top = 0.3 + 3.6;
        return (
          <group key={i} position={[Math.sin(a) * 0.9, top, Math.cos(a) * 0.9]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.7, 8]} />
              <meshStandardMaterial color={RAINBOW[i]} />
            </mesh>
            {lit > 0.05 && (
              <mesh position={[0, 0.82 + Math.sin(t * 13 + i) * 0.02, 0]} scale={[1, 1.6, 1]}>
                <sphereGeometry args={[0.09 * lit, 8, 8]} />
                <meshBasicMaterial color={glow("#ffb347", 3)} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
      {lit > 0.05 && <pointLight position={[0, 5.2, 0]} color="#ffb347" intensity={lit * 25} distance={12} decay={2} />}
    </group>
  );
};

/** Classic yellow rubber duck (glossy). ~1 unit = whatever scale you give it; base ~ 2 long. */
export const RubberDuck: React.FC<G & { t?: number; bob?: number }> = ({ t = 0, bob = 0, ...g }) => {
  const body = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 40, 28);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const tail = x < 0 ? Math.max(0, -x - 0.4) * Math.max(0, y + 0.2) * 1.3 : 0;
      p.setXYZ(i, x * 1.35, y * 0.72 * (y < 0 ? 0.75 : 1) + tail, z * 0.95);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  const yel = "#ffd21f";
  return (
    <group {...g}>
      <group position={[0, Math.sin(t * 2.2) * 0.05 * bob, 0]} rotation={[Math.sin(t * 1.7) * 0.04 * bob, 0, Math.sin(t * 2.1) * 0.05 * bob]}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshPhysicalMaterial color={yel} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />
        </mesh>
        {/* wing bumps */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[-0.15, 0.08, s * 0.82]} scale={[0.6, 0.32, 0.18]} rotation={[0, 0, 0.25]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color="#ffc400" roughness={0.2} clearcoat={1} />
          </mesh>
        ))}
        <group position={[0.75, 0.95, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.62, 36, 24]} />
            <meshPhysicalMaterial color={yel} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} />
          </mesh>
          <mesh position={[0.55, -0.1, 0]} scale={[0.5, 0.2, 0.42]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color="#ff7a1a" roughness={0.22} clearcoat={1} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[0.38, 0.16, s * 0.36]}>
              <mesh>
                <sphereGeometry args={[0.13, 16, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </mesh>
              <mesh position={[0.08, 0.01, s * 0.03]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshStandardMaterial color="#111111" roughness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

/** A giant's index finger (+ hand edge) pointing down along -y; tip at origin. Scale freely. */
export const GiantFinger: React.FC<G & { skin?: string }> = ({ skin = "#f1c48f", ...g }) => (
  <group {...g}>
    <mesh position={[0, 9, 0]} castShadow>
      <capsuleGeometry args={[3, 16, 10, 24]} />
      <meshStandardMaterial color={skin} roughness={0.55} />
    </mesh>
    <mesh position={[0, 1.2, 1.6]} rotation={[0.2, 0, 0]} scale={[1, 1.2, 0.3]}>
      <sphereGeometry args={[2.1, 20, 14]} />
      <meshPhysicalMaterial color="#ffd9c8" roughness={0.25} clearcoat={0.6} />
    </mesh>
    {[8, 14].map((y) => (
      <mesh key={y} position={[0, y, 2.8]} rotation={[0, 0, 0]} scale={[1, 0.25, 0.3]}>
        <torusGeometry args={[1.8, 0.25, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#d99a72" roughness={0.7} />
      </mesh>
    ))}
    <mesh position={[0, 30, -4]} castShadow scale={[1.6, 1, 1]}>
      <boxGeometry args={[12, 18, 9]} />
      <meshStandardMaterial color={skin} roughness={0.55} />
    </mesh>
    <mesh position={[-4, 22, 1]} castShadow rotation={[0.9, 0, 0]}>
      <capsuleGeometry args={[2.6, 6, 8, 18]} />
      <meshStandardMaterial color={skin} roughness={0.55} />
    </mesh>
  </group>
);

/** Little ring of fear lines / "!" for screaming crowds. */
export const Exclaim: React.FC<G & { t: number; color?: string }> = ({ t, color = "#ff3b3b", ...g }) => {
  const k = clamp01(t * 6);
  return (
    <group {...g} scale={k}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.22, 0.8, 0.1]} />
        <meshBasicMaterial color={glow(color, 1.4)} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[0.22, 0.22, 0.1]} />
        <meshBasicMaterial color={glow(color, 1.4)} toneMapped={false} />
      </mesh>
    </group>
  );
};
