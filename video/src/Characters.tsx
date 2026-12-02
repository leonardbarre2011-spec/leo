import * as THREE from "three";
import React, { useMemo } from "react";

export type Expr = "happy" | "sad" | "angry" | "scared" | "neutral" | "shock" | "laugh" | "determined";
export type Accessory = "crown" | "ice" | "halo" | "hood" | "pixel" | "void";

export type CharCfg = {
  body: string;
  head: string;
  limbs: string;
  aura: string;
  accessory: Accessory;
  particles: "fire" | "snow" | "sparkle" | "wisp" | "none";
  metal?: number;
  opacity?: number;
};

export const CHARS: Record<string, CharCfg> = {
  blaze: { body: "#c22a1c", head: "#e8503a", limbs: "#8f1d14", aura: "#ff5a1f", accessory: "crown", particles: "fire" },
  frost: { body: "#8fdcff", head: "#c9f1ff", limbs: "#5cb8e6", aura: "#4fc8ff", accessory: "ice", particles: "snow", opacity: 0.9, metal: 0.1 },
  pixel: { body: "#7f7f86", head: "#b8b8bd", limbs: "#6c6c72", aura: "#ffffff", accessory: "pixel", particles: "none" },
  sunny: { body: "#f0be2c", head: "#ffd955", limbs: "#d9a21c", aura: "#ffcf3a", accessory: "halo", particles: "sparkle", metal: 0.55 },
  shade: { body: "#4c2482", head: "#9a6ad6", limbs: "#3a1a66", aura: "#a24dff", accessory: "hood", particles: "wisp" },
  void: { body: "#0c0c10", head: "#16161c", limbs: "#08080a", aura: "#3dff5a", accessory: "void", particles: "none" },
};

const GREY = new THREE.Color("#8b8b90");
export const drainColor = (c: string, d: number) => new THREE.Color(c).lerp(GREY, Math.min(1, Math.max(0, d)));

let glowTex: THREE.Texture | null = null;
export const getGlowTexture = () => {
  if (glowTex) return glowTex;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.55)");
  g.addColorStop(0.6, "rgba(255,255,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(cv);
  return glowTex;
};

export const Glow: React.FC<{ color: THREE.ColorRepresentation; scale: number; opacity: number; position?: [number, number, number] }> = ({ color, scale, opacity, position }) => {
  const tex = useMemo(() => getGlowTexture(), []);
  if (opacity <= 0.001) return null;
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );
};

type BoxProps = {
  p?: [number, number, number];
  s: [number, number, number];
  c: THREE.ColorRepresentation;
  e?: THREE.ColorRepresentation;
  ei?: number;
  r?: [number, number, number];
  op?: number;
  metal?: number;
  rough?: number;
};
export const Box: React.FC<BoxProps> = ({ p, s, c, e, ei = 0, r, op, metal = 0, rough = 0.55 }) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={op !== undefined && op < 1} opacity={op ?? 1} metalness={metal} roughness={rough} />
  </mesh>
);

const Face: React.FC<{ expr: Expr; eyeGlow?: string; drain: number }> = ({ expr, eyeGlow }) => {
  const z = 0.556;
  const pupil = eyeGlow ?? "#111114";
  const pe = eyeGlow ? 3 : 0;
  const browR: Record<Expr, number> = { angry: 0.45, sad: -0.4, scared: -0.5, happy: 0, laugh: 0, neutral: 0.05, shock: -0.15, determined: 0.12 };
  const browY: Record<Expr, number> = { angry: 0.24, sad: 0.3, scared: 0.36, happy: 0.33, laugh: 0.34, neutral: 0.3, shock: 0.38, determined: 0.27 };
  const mouth: Record<Expr, [number, number, number]> = {
    happy: [0.42, 0.12, -0.24],
    laugh: [0.4, 0.2, -0.24],
    sad: [0.24, 0.05, -0.26],
    angry: [0.38, 0.14, -0.26],
    scared: [0.2, 0.2, -0.27],
    shock: [0.18, 0.24, -0.27],
    neutral: [0.22, 0.05, -0.24],
    determined: [0.3, 0.05, -0.25],
  };
  const closedEyes = expr === "laugh";
  const br = browR[expr];
  const [mw, mh, my] = mouth[expr];
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.22, 0.04, 0]}>
          {closedEyes ? (
            <Box s={[0.24, 0.06, 0.01]} c="#111114" />
          ) : (
            <>
              <Box s={[0.22, 0.27, 0.01]} c="#ffffff" />
              <Box p={[side * -0.02, -0.02, 0.006]} s={[0.13, 0.17, 0.01]} c={pupil} e={pupil} ei={pe} />
              <Box p={[side * -0.05, 0.04, 0.012]} s={[0.04, 0.05, 0.01]} c="#ffffff" e="#ffffff" ei={0.6} />
            </>
          )}
          <Box p={[0, browY[expr] - 0.04, 0.004]} s={[0.26, 0.055, 0.012]} c="#2a1f1a" r={[0, 0, side * br]} />
        </group>
      ))}
      <Box p={[0, my, 0]} s={[mw, mh, 0.01]} c={expr === "happy" || expr === "laugh" ? "#5a1220" : "#1a1214"} />
      {(expr === "happy" || expr === "laugh") && <Box p={[0, my - mh * 0.2, 0.004]} s={[mw * 0.6, mh * 0.45, 0.01]} c="#e86a7a" />}
      {expr === "sad" && (
        <Box p={[0.26, -0.12, 0.004]} s={[0.05, 0.16, 0.01]} c="#7fd6ff" e="#7fd6ff" ei={0.4} />
      )}
    </group>
  );
};

export type CharState = {
  pos: [number, number, number];
  rotY: number;
  drain: number; // 0 = full color, 1 = grey
  expr: Expr;
  armRaise?: number; // radians (forward raise)
  bounce?: number; // 0..1 amount of bouncing (laughing/cheering)
  tremble?: number;
  scale?: number;
  heart?: THREE.Color | null;
  heartPower?: number;
  haloShatter?: number; // 0..1
  auraBoost?: number;
  walk?: number;
};

const frac = (x: number) => x - Math.floor(x);

const Particles: React.FC<{ kind: CharCfg["particles"]; t: number; power: number; color: string }> = ({ kind, t, power, color }) => {
  if (kind === "none" || power <= 0.02) return null;
  const n = kind === "fire" ? 16 : 14;
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const a = i * 2.39996;
        const r = 0.7 + frac(i * 0.618) * 0.6;
        let y = 0;
        let s = 0.12;
        let x = Math.cos(a) * r;
        let z = Math.sin(a) * r * 0.7;
        let col = color;
        if (kind === "fire") {
          const ph = frac(i * 0.37 + t * 0.9);
          y = 0.9 + ph * 3.2;
          s = 0.18 * (1 - ph);
          x *= 1 - ph * 0.4;
          col = ph < 0.4 ? "#ffd04a" : "#ff4a14";
        } else if (kind === "snow") {
          const ph = frac(i * 0.37 + t * 0.35);
          y = 4.4 - ph * 4.4;
          x += Math.sin(t * 1.5 + i) * 0.15;
          s = 0.08;
          col = "#ffffff";
        } else if (kind === "sparkle") {
          y = 0.6 + frac(i * 0.53) * 3.2;
          s = 0.12 * Math.max(0, Math.sin(t * 5 + i * 1.7));
          r && (x *= 1.2);
          col = "#fff3b0";
        } else if (kind === "wisp") {
          const ph = frac(i * 0.29 + t * 0.25);
          y = ph * 3.5;
          x *= 1.1 + ph * 0.5;
          s = 0.2 * (1 - ph);
          col = "#b066ff";
        }
        if (s <= 0.005) return null;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[t + i, t * 0.7 + i, 0]} scale={s * power}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.2} transparent opacity={kind === "wisp" ? 0.7 : 1} />
          </mesh>
        );
      })}
    </group>
  );
};

export const BlockyCharacter: React.FC<{ cfg: CharCfg; st: CharState; t: number; phase?: number }> = ({ cfg, st, t, phase = 0 }) => {
  const d = st.drain;
  const power = 1 - d;
  const body = drainColor(cfg.body, d);
  const head = drainColor(cfg.head, d);
  const limbs = drainColor(cfg.limbs, d);
  const aura = drainColor(cfg.aura, d);
  const bounce = st.bounce ?? 0;
  const bob = Math.sin(t * 2.2 + phase) * 0.03 + Math.abs(Math.sin(t * 9 + phase)) * 0.35 * bounce;
  const tr = st.tremble ?? 0;
  const shakeX = tr * Math.sin(t * 60 + phase) * 0.03;
  const armSway = Math.sin(t * 2 + phase) * 0.06;
  const raise = st.armRaise ?? 0;
  const cheer = bounce * (1.2 + Math.sin(t * 9 + phase) * 0.6);
  const walk = st.walk ?? 0;
  const legSwing = Math.sin(t * 10) * 0.6 * walk;
  const op = cfg.opacity;
  const metal = (cfg.metal ?? 0) * power;
  const isVoid = cfg.accessory === "void";

  return (
    <group position={st.pos} rotation={[0, st.rotY, 0]} scale={st.scale ?? 1}>
      {/* contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.95, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <group position={[shakeX, bob, 0]}>
        {/* legs */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.26, 1.0, 0]} rotation={[side * legSwing, 0, 0]}>
            <Box p={[0, -0.5, 0]} s={[0.48, 1.0, 0.5]} c={limbs} op={op} metal={metal} />
          </group>
        ))}
        {/* torso */}
        <Box p={[0, 1.5, 0]} s={[1.02, 1.0, 0.52]} c={body} op={op} metal={metal} rough={0.4} />
        {/* arms */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.76, 1.95, 0]} rotation={[-(raise > 0 && side === 1 ? raise : 0) - (side === -1 ? cheer * 0 : 0) + armSway * side, 0, side * (0.06 + cheer * 0.9)]}>
            <Box p={[0, -0.47, 0]} s={[0.46, 0.98, 0.48]} c={side === 1 && cfg.accessory === "crown" ? drainColor("#ff6a2a", d) : body} op={op} metal={metal} />
            <Box p={[0, -0.92, 0]} s={[0.44, 0.12, 0.46]} c={head} op={op} />
          </group>
        ))}
        {/* head */}
        <group position={[0, 2.58, 0]}>
          <Box s={[1.1, 1.1, 1.1]} c={head} op={op} metal={metal * 0.6} rough={0.35} />
          <Face expr={st.expr} drain={d} eyeGlow={isVoid ? "#3dff5a" : undefined} />
        </group>
        {/* accessories */}
        {cfg.accessory === "crown" && (
          <group position={[0, 3.2, 0]}>
            <Box s={[1.15, 0.16, 1.15]} c={drainColor("#ffb020", d)} metal={0.6 * power} />
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              const fl = 1 + 0.25 * Math.sin(t * 18 + i * 2);
              return (
                <mesh key={i} position={[Math.cos(a) * 0.42, 0.25 * fl, Math.sin(a) * 0.42]} scale={[1, fl, 1]}>
                  <coneGeometry args={[0.16, 0.55, 4]} />
                  <meshStandardMaterial color={drainColor("#ff8a1f", d)} emissive={drainColor("#ff5a00", d)} emissiveIntensity={2.5 * power} />
                </mesh>
              );
            })}
          </group>
        )}
        {cfg.accessory === "ice" && (
          <group>
            {[
              [-0.75, 2.2, 0, 0.5],
              [0.75, 2.2, 0, -0.5],
              [-0.3, 3.25, 0, 0.25],
              [0.2, 3.3, 0, -0.2],
            ].map(([x, y, z, rz], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[0, 0, rz]}>
                <coneGeometry args={[0.18, 0.7, 5]} />
                <meshStandardMaterial color={drainColor("#e6fbff", d)} emissive={drainColor("#5fd3ff", d)} emissiveIntensity={0.9 * power} transparent opacity={0.85} />
              </mesh>
            ))}
          </group>
        )}
        {cfg.accessory === "halo" && (
          <group position={[0, 3.55, 0]}>
            {(st.haloShatter ?? 0) <= 0 ? (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.5, 0.07, 12, 40]} />
                <meshStandardMaterial color={drainColor("#ffe27a", d)} emissive={drainColor("#ffcf3a", d)} emissiveIntensity={3 * power} />
              </mesh>
            ) : (
              Array.from({ length: 10 }).map((_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const k = st.haloShatter ?? 0;
                return (
                  <mesh key={i} position={[Math.cos(a) * (0.5 + k * 2.5), -k * k * 3.2, Math.sin(a) * (0.5 + k * 2.5)]} rotation={[k * 8 + i, k * 5, 0]}>
                    <boxGeometry args={[0.18, 0.06, 0.1]} />
                    <meshStandardMaterial color="#cfcfcf" transparent opacity={1 - k * 0.6} />
                  </mesh>
                );
              })
            )}
          </group>
        )}
        {(cfg.accessory === "hood" || cfg.accessory === "pixel") && (
          <group>
            <Box p={[0, 2.62, -0.42]} s={[1.24, 1.26, 0.4]} c={body} op={op} />
            <Box p={[0, 3.18, 0]} s={[1.24, 0.18, 1.2]} c={body} op={op} />
            {cfg.accessory === "pixel" && (
              <>
                {/* hoodie strings + pocket */}
                <Box p={[-0.15, 1.75, 0.27]} s={[0.04, 0.4, 0.02]} c="#d9d9dc" />
                <Box p={[0.15, 1.75, 0.27]} s={[0.04, 0.4, 0.02]} c="#d9d9dc" />
                <Box p={[0, 1.22, 0.27]} s={[0.6, 0.26, 0.02]} c="#707077" />
                {/* the heart */}
                <group position={[0.24, 1.72, 0.27]} scale={1.5 + (st.heartPower ?? 0) * 0.8}>
                  <Box p={[-0.06, 0.04, 0]} s={[0.12, 0.12, 0.03]} c={st.heart ?? "#9a9aa0"} e={st.heart ?? "#000"} ei={1.4 * (st.heartPower ?? 0)} />
                  <Box p={[0.06, 0.04, 0]} s={[0.12, 0.12, 0.03]} c={st.heart ?? "#9a9aa0"} e={st.heart ?? "#000"} ei={1.4 * (st.heartPower ?? 0)} />
                  <Box p={[0, -0.04, 0]} s={[0.1, 0.1, 0.03]} r={[0, 0, Math.PI / 4]} c={st.heart ?? "#9a9aa0"} e={st.heart ?? "#000"} ei={1.4 * (st.heartPower ?? 0)} />
                </group>
                {st.heart && (st.heartPower ?? 0) > 0 && <Glow color={st.heart} scale={1.2 + 7 * (st.heartPower ?? 0) * (st.auraBoost ?? 1)} opacity={0.5} position={[0.24, 1.72, 0.4]} />}
              </>
            )}
          </group>
        )}
        {isVoid && (
          <group>
            {[
              [0.2, 1.6, 0.27, 0.6, 0.05, 0.4],
              [-0.25, 1.3, 0.27, 0.5, 0.05, -0.6],
              [0.0, 1.85, 0.27, 0.3, 0.04, 1.2],
              [-0.35, 2.9, 0.56, 0.35, 0.04, 0.8],
              [0.35, 2.3, 0.56, 0.3, 0.04, -0.7],
            ].map(([x, y, z, w, h, r], i) => (
              <Box key={i} p={[x, y, z]} s={[w, h, 0.02]} r={[0, 0, r]} c="#3dff5a" e="#3dff5a" ei={3 + Math.sin(t * 3 + i) * 1.2} />
            ))}
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.6, 3.1, 0]} rotation={[0, 0, side * -0.5]}>
                <coneGeometry args={[0.2, 0.9, 4]} />
                <meshStandardMaterial color="#0c0c10" />
              </mesh>
            ))}
          </group>
        )}
        <Particles kind={cfg.particles} t={t + phase} power={power} color={cfg.aura} />
        {!isVoid && <Glow color={aura} scale={5.5 * (st.auraBoost ?? 1)} opacity={0.45 * power * (cfg.accessory === "pixel" ? 0 : 1)} position={[0, 1.8, -0.6]} />}
        {isVoid && <Glow color="#2bff4a" scale={6} opacity={0.35} position={[0, 1.8, -0.8]} />}
        {power > 0.05 && !isVoid && cfg.accessory !== "pixel" && <pointLight position={[0, 2, 1.2]} color={aura} intensity={6 * power} distance={6} decay={2} />}
      </group>
    </group>
  );
};
