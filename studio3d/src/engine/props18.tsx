// "Thoughts" props: a camera-facing 3D thought cloud anchored above a head (handwritten text,
// trailing puffs down to the head), with pop-in, burst-out and a red glitch variant.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { ease } from "./anim";

type Style = "white" | "red";
const W = 1024;
const H = 720;

const cache = new Map<string, THREE.Texture>();
const cloudTex = (text: string, style: Style, flip: boolean) => {
  const key = `${text}|${style}|${flip}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const red = style === "red";
  const fill = red ? "#14040a" : "#ffffff";
  const fx = (x: number) => (flip ? W - x : x);
  // cloud body: overlapping puffs
  const puffs: [number, number, number][] = [
    [250, 300, 170], [420, 220, 190], [610, 215, 185], [780, 290, 170],
    [720, 420, 160], [520, 450, 175], [320, 430, 160], [200, 380, 120], [860, 380, 110],
  ];
  const tails: [number, number, number][] = [
    [300, 600, 44],
    [225, 672, 26],
  ];
  const drawShape = () => {
    ctx.beginPath();
    for (const [x, y, r] of puffs) {
      ctx.moveTo(fx(x) + r, y);
      ctx.arc(fx(x), y, r, 0, Math.PI * 2);
    }
    for (const [x, y, r] of tails) {
      ctx.moveTo(fx(x) + r, y);
      ctx.arc(fx(x), y, r, 0, Math.PI * 2);
    }
  };
  // soft outer glow / shadow
  ctx.save();
  ctx.shadowColor = red ? "rgba(255,30,50,0.95)" : "rgba(0,0,0,0.35)";
  ctx.shadowBlur = red ? 46 : 28;
  ctx.shadowOffsetY = red ? 0 : 10;
  ctx.fillStyle = fill;
  drawShape();
  ctx.fill();
  ctx.restore();
  // outline
  ctx.lineWidth = red ? 10 : 7;
  ctx.strokeStyle = red ? "#ff2a3a" : "#2a2a33";
  drawShape();
  ctx.stroke();
  // re-fill to hide inner arcs of the outline
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [x, y, r] of puffs) {
    ctx.moveTo(fx(x) + r - 7, y);
    ctx.arc(fx(x), y, r - 7, 0, Math.PI * 2);
  }
  ctx.fill();
  // subtle inner shading
  if (!red) {
    const g = ctx.createLinearGradient(0, 80, 0, 620);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(150,170,210,0.22)");
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }
  // text, wrapped
  const font = '"Luckiest Guy", "Arial Black", sans-serif';
  let size = red ? 118 : 92;
  const maxW = 660;
  let lines: string[] = [];
  for (; size > 40; size -= 6) {
    ctx.font = `${size}px ${font}`;
    lines = [];
    let cur = "";
    for (const w of text.split(" ")) {
      const tryLine = cur ? cur + " " + w : w;
      if (ctx.measureText(tryLine).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else cur = tryLine;
    }
    lines.push(cur);
    if (lines.length * size * 1.05 < 330 && lines.every((l) => ctx.measureText(l).width <= maxW)) break;
  }
  ctx.fillStyle = red ? "#ff3344" : "#1d2340";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (red) {
    ctx.shadowColor = "rgba(255,40,60,0.9)";
    ctx.shadowBlur = 24;
  }
  const cy = 330 - ((lines.length - 1) * size * 1.05) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, cy + i * size * 1.05));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
};

const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _r = new THREE.Vector3();
const _u = new THREE.Vector3();

/**
 * at: top of the head. k: appear 0..1 (pops with overshoot). burst: 0..1 bursts and fades out.
 * side: 1 = cloud drifts up-right, -1 = up-left. glitch: 0..1 flickers between text and alt (red).
 */
export const ThoughtCloud: React.FC<{
  at: V3;
  text: string;
  t: number;
  k?: number;
  burst?: number;
  size?: number;
  side?: 1 | -1;
  style?: Style;
  alt?: string;
  glitch?: number;
  frame?: number;
}> = ({ at, text, t, k = 1, burst = 0, size = 2.2, side = 1, style = "white", alt, glitch = 0, frame = 0 }) => {
  const ref = useRef<THREE.Mesh>(null);
  const flick = glitch > 0 && alt !== undefined && (glitch >= 1 || (Math.sin(frame * 2.7) + Math.sin(frame * 1.3)) * 0.5 + glitch * 1.4 > 0.9);
  const map = useMemo(() => (flick ? cloudTex(alt!, "red", side < 0) : cloudTex(text, style, side < 0)), [flick, alt, text, style, side]);
  const a = Math.max(0, Math.min(1, k));
  const s = (a < 1 ? ease.outBack(a) : 1) * (1 + burst * 0.45);
  const op = Math.min(1, a * 3) * (1 - burst);
  const jx = glitch > 0 && glitch < 1 ? (Math.sin(frame * 9.1) * 0.06 + (flick ? 0.04 : 0)) : 0;
  const bob = Math.sin(t * 1.6) * 0.04;
  const sc = size / W;
  const offR = 282 * sc * side * s + jx;
  const offU = (315 * sc + 0.18) * s + bob;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    mesh.onBeforeRender = (_r0, _s0, cam) => {
      _r.set(1, 0, 0).applyQuaternion(cam.quaternion);
      _u.set(0, 1, 0).applyQuaternion(cam.quaternion);
      _p.set(at[0], at[1], at[2]).addScaledVector(_r, offR).addScaledVector(_u, offU);
      const par = mesh.parent;
      if (par) {
        par.updateWorldMatrix(true, false);
        par.getWorldQuaternion(_q).invert();
        mesh.quaternion.copy(_q).multiply(cam.quaternion);
        par.worldToLocal(_p);
      } else mesh.quaternion.copy(cam.quaternion);
      mesh.position.copy(_p);
      mesh.updateMatrixWorld(true);
    };
  });
  if (op <= 0.001 || s <= 0.001) return null;
  return (
    <mesh ref={ref} scale={[size * s, (size * H) / W * s, 1]} renderOrder={50} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={map} transparent opacity={op} depthTest={false} depthWrite={false} toneMapped={false} color={style === "red" || flick ? "#ffffff" : "#f2f2f2"} />
    </mesh>
  );
};

/** small burst of white puffs (when a thought pops) */
export const PuffBurst: React.FC<{ at: V3; t: number; color?: string }> = ({ at, t, color = "#ffffff" }) => {
  if (t < 0 || t > 0.8) return null;
  const k = ease.out(t / 0.8);
  return (
    <group position={at}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r = 0.3 + k * 1.6;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.9 + Math.sin(a) * r * 0.7, 0]} scale={0.22 * (1 - k) + 0.02}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={1 - k} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
