// R15-style blocky character: 15 body parts on a joint hierarchy
// (LowerTorso, UpperTorso, Head, L/R UpperArm, LowerArm, Hand,
//  L/R UpperLeg, LowerLeg, Foot). Every joint can be posed per frame.
import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { decalTex, faceTex, type Decal, type Expression } from "./faces";
import { makeTexture, rng } from "./textures";

export type V3 = [number, number, number];

export type Joint =
  | "neck"
  | "waist"
  | "lShoulder"
  | "lElbow"
  | "rShoulder"
  | "rElbow"
  | "lHip"
  | "lKnee"
  | "rHip"
  | "rKnee";

export type Pose = Partial<Record<Joint, V3>> & { bob?: number };

export type HairStyle = "short" | "spiky" | "long" | "bald" | "cap" | "beanie" | "baby" | "bun" | "cowboy";

export type Look = {
  skin: string;
  shirt: string;
  sleeves: "short" | "long";
  pants: string;
  shoes: string;
  hair: HairStyle;
  hairColor: string;
  decal: Decal;
  braces?: boolean;
  lashes?: boolean;
  mask?: boolean;
  beard?: boolean;
  sunglasses?: boolean;
  /** overall size (adult = 1, kid ~0.78, baby ~0.42) */
  size: number;
  /** head size multiplier, kids have bigger heads */
  head: number;
  /** body width multiplier (bullies are wider) */
  bulk?: number;
};

const fabricTex = () =>
  makeTexture("fabric", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`;
      ctx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.06})`;
      ctx.fillRect(r() * w, r() * h, 1, 1);
    }
  });

const denimTex = () =>
  makeTexture("denim", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,0,30,0.12)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    // seam
    ctx.strokeStyle = "rgba(200,140,40,0.7)";
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(w * 0.85, 0);
    ctx.lineTo(w * 0.85, h);
    ctx.stroke();
  });

const Part: React.FC<{
  size: V3;
  color: string;
  position?: V3;
  radius?: number;
  kind?: "skin" | "cloth" | "denim" | "shoe" | "hair";
}> = ({ size, color, position = [0, 0, 0], radius, kind = "cloth" }) => {
  const map = kind === "cloth" ? fabricTex() : kind === "denim" ? denimTex() : null;
  const r = radius ?? Math.min(size[0], size[1], size[2]) * 0.18;
  return (
    <RoundedBox args={size} radius={r} smoothness={3} position={position} castShadow receiveShadow>
      <meshStandardMaterial
        color={color}
        map={map}
        roughness={kind === "skin" ? 0.5 : kind === "shoe" ? 0.45 : kind === "hair" ? 0.6 : 0.85}
        metalness={0}
      />
    </RoundedBox>
  );
};

const Hair: React.FC<{ style: HairStyle; color: string; h: number }> = ({ style, color, h }) => {
  const w = 1.25 * h;
  const top = 0.6 * h;
  const k = "hair" as const;
  switch (style) {
    case "bald":
      return null;
    case "baby":
      return <Part kind={k} size={[0.25 * h, 0.2 * h, 0.25 * h]} color={color} position={[0, top + 0.05 * h, 0.1 * h]} />;
    case "short":
      return (
        <group>
          <Part kind={k} size={[w * 1.06, 0.32 * h, 1.24 * h]} color={color} position={[0, top - 0.02 * h, -0.02 * h]} />
          <Part kind={k} size={[w * 1.06, 0.75 * h, 0.3 * h]} color={color} position={[0, 0.25 * h, -0.5 * h]} />
          <Part kind={k} size={[0.14 * h, 0.5 * h, 0.9 * h]} color={color} position={[w * 0.52, 0.3 * h, -0.1 * h]} />
          <Part kind={k} size={[0.14 * h, 0.5 * h, 0.9 * h]} color={color} position={[-w * 0.52, 0.3 * h, -0.1 * h]} />
          <Part kind={k} size={[w * 0.9, 0.18 * h, 0.3 * h]} color={color} position={[0.1 * h, top - 0.14 * h, 0.5 * h]} />
        </group>
      );
    case "spiky": {
      const spikes: V3[] = [
        [-0.4, 0, 0.35],
        [0, 0.05, 0.4],
        [0.4, 0, 0.3],
        [-0.3, 0.05, -0.1],
        [0.25, 0.08, -0.05],
        [0, 0, -0.4],
      ];
      return (
        <group>
          <Part kind={k} size={[w * 1.06, 0.3 * h, 1.24 * h]} color={color} position={[0, top - 0.02 * h, -0.02 * h]} />
          <Part kind={k} size={[w * 1.06, 0.7 * h, 0.3 * h]} color={color} position={[0, 0.25 * h, -0.5 * h]} />
          {spikes.map((p, i) => (
            <mesh key={i} position={[p[0] * h, top + 0.2 * h + p[1] * h, p[2] * h]} rotation={[p[2] * 0.9, 0, -p[0] * 0.9]} castShadow>
              <coneGeometry args={[0.2 * h, 0.5 * h, 4]} />
              <meshStandardMaterial color={color} roughness={0.6} />
            </mesh>
          ))}
        </group>
      );
    }
    case "long":
      return (
        <group>
          <Part kind={k} size={[w * 1.08, 0.34 * h, 1.26 * h]} color={color} position={[0, top - 0.02 * h, -0.02 * h]} />
          <Part kind={k} size={[w * 1.12, 1.5 * h, 0.35 * h]} color={color} position={[0, -0.1 * h, -0.5 * h]} />
          <Part kind={k} size={[0.2 * h, 1.3 * h, 0.7 * h]} color={color} position={[w * 0.55, -0.05 * h, -0.15 * h]} />
          <Part kind={k} size={[0.2 * h, 1.3 * h, 0.7 * h]} color={color} position={[-w * 0.55, -0.05 * h, -0.15 * h]} />
          <Part kind={k} size={[w * 0.95, 0.22 * h, 0.3 * h]} color={color} position={[-0.08 * h, top - 0.14 * h, 0.5 * h]} />
        </group>
      );
    case "bun":
      return (
        <group>
          <Part kind={k} size={[w * 1.06, 0.32 * h, 1.24 * h]} color={color} position={[0, top - 0.02 * h, -0.02 * h]} />
          <Part kind={k} size={[w * 1.06, 0.7 * h, 0.3 * h]} color={color} position={[0, 0.25 * h, -0.5 * h]} />
          <mesh position={[0, top + 0.3 * h, -0.25 * h]} castShadow>
            <sphereGeometry args={[0.32 * h, 20, 16]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
        </group>
      );
    case "cap":
      return (
        <group>
          <mesh position={[0, top - 0.05 * h, 0]} castShadow>
            <sphereGeometry args={[0.7 * h, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={color} roughness={0.7} map={fabricTex()} />
          </mesh>
          <Part kind="cloth" size={[0.95 * h, 0.07 * h, 0.6 * h]} color={color} position={[0, top - 0.05 * h, 0.75 * h]} />
        </group>
      );
    case "beanie":
      return (
        <group>
          <Part kind="cloth" size={[w * 1.08, 0.55 * h, 1.28 * h]} color={color} position={[0, top + 0.02 * h, 0]} radius={0.25 * h} />
          <Part kind="cloth" size={[w * 1.12, 0.2 * h, 1.3 * h]} color={new THREE.Color(color).multiplyScalar(0.8).getStyle()} position={[0, top - 0.2 * h, 0]} />
        </group>
      );
    default:
      return null;
  }
};

const r3 = (v?: V3): V3 => v ?? [0, 0, 0];

export const Character: React.FC<{
  look: Look;
  pose?: Pose;
  expression?: Expression;
  mouth?: number;
  position?: V3;
  rotation?: V3;
  blinkSeed?: number;
  /** stretch/squash on the whole body, e.g. [1,0.2,1] when flattened */
  squash?: V3;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  onHead?: React.ReactNode;
}> = ({ look, pose = {}, expression = "neutral", mouth = 0, position = [0, 0, 0], rotation = [0, 0, 0], blinkSeed = 0, squash = [1, 1, 1], holdR, holdL, onHead }) => {
  const frame = useCurrentFrame();
  const blink = (frame + blinkSeed * 37) % 97 < 3;
  const b = look.bulk ?? 1;
  const H = look.head;

  // dimensions (adult units)
  const foot: V3 = [0.95, 0.32, 1.15];
  const lowerLeg: V3 = [0.9, 1.0, 0.9];
  const upperLeg: V3 = [0.95 * b, 1.05, 0.95];
  const lowerTorso: V3 = [1.95 * b, 0.45, 0.98 * b];
  const upperTorso: V3 = [2.0 * b, 1.55, 1.0 * b];
  const upperArm: V3 = [0.9 * b, 1.05, 0.9];
  const lowerArm: V3 = [0.85 * b, 0.95, 0.85];
  const hand: V3 = [0.85, 0.36, 0.85];
  const head: V3 = [1.25 * H, 1.2 * H, 1.2 * H];
  const legLen = foot[1] + lowerLeg[1] + upperLeg[1];
  const armX = upperTorso[0] / 2 + upperArm[0] / 2 + 0.03;
  const legX = lowerTorso[0] / 4 + 0.02;

  const face = useMemo(
    () =>
      faceTex({
        expression,
        mouth,
        blink,
        braces: look.braces,
        lashes: look.lashes,
        mask: look.mask,
        beard: look.beard,
      }),
    [expression, mouth, blink, look.braces, look.lashes, look.mask, look.beard],
  );
  const decal = look.decal !== "none" ? decalTex(look.decal) : null;
  const sleeve = look.sleeves === "long" ? look.shirt : look.skin;

  const Arm = (side: 1 | -1) => {
    const sh = side === 1 ? pose.lShoulder : pose.rShoulder;
    const el = side === 1 ? pose.lElbow : pose.rElbow;
    const hold = side === 1 ? holdL : holdR;
    return (
      <group position={[side * armX, upperTorso[1] - 0.12, 0]} rotation={r3(sh)}>
        <Part size={upperArm} color={look.shirt} position={[0, -upperArm[1] / 2 + 0.1, 0]} />
        <group position={[0, -upperArm[1] + 0.1, 0]} rotation={r3(el)}>
          <Part kind={look.sleeves === "long" ? "cloth" : "skin"} size={lowerArm} color={sleeve} position={[0, -lowerArm[1] / 2, 0]} />
          <group position={[0, -lowerArm[1], 0]}>
            <Part kind="skin" size={hand} color={look.skin} position={[0, -hand[1] / 2 + 0.02, 0]} />
            {hold ? <group position={[0, -hand[1], 0.1]}>{hold}</group> : null}
          </group>
        </group>
      </group>
    );
  };

  const Leg = (side: 1 | -1) => {
    const hp = side === 1 ? pose.lHip : pose.rHip;
    const kn = side === 1 ? pose.lKnee : pose.rKnee;
    return (
      <group position={[side * legX, 0, 0]} rotation={r3(hp)}>
        <Part kind="denim" size={upperLeg} color={look.pants} position={[0, -upperLeg[1] / 2, 0]} />
        <group position={[0, -upperLeg[1], 0]} rotation={r3(kn)}>
          <Part kind="denim" size={lowerLeg} color={look.pants} position={[0, -lowerLeg[1] / 2, 0]} />
          <group position={[0, -lowerLeg[1], 0]}>
            <Part kind="shoe" size={foot} color={look.shoes} position={[0, -foot[1] / 2, 0.1]} />
            <Part kind="shoe" size={[foot[0] * 1.02, 0.08, foot[2] * 1.02]} color="#f4f4f4" position={[0, -foot[1] + 0.04, 0.1]} />
          </group>
        </group>
      </group>
    );
  };

  return (
    <group position={position} rotation={rotation} scale={[look.size * squash[0], look.size * squash[1], look.size * squash[2]]}>
      <group position={[0, legLen + (pose.bob ?? 0), 0]}>
        {/* LowerTorso */}
        <Part size={lowerTorso} color={look.pants} kind="denim" position={[0, lowerTorso[1] / 2, 0]} />
        <Part size={[lowerTorso[0] * 1.01, 0.1, lowerTorso[2] * 1.01]} color="#3a2a1e" kind="shoe" position={[0, lowerTorso[1] - 0.05, 0]} />
        {Leg(1)}
        {Leg(-1)}
        {/* UpperTorso */}
        <group position={[0, lowerTorso[1], 0]} rotation={r3(pose.waist)}>
          <Part size={upperTorso} color={look.shirt} position={[0, upperTorso[1] / 2, 0]} />
          {decal ? (
            <mesh position={[0, upperTorso[1] / 2, upperTorso[2] / 2 + 0.006]}>
              <planeGeometry args={[upperTorso[0] * 0.8, upperTorso[1] * 0.8]} />
              <meshStandardMaterial map={decal} transparent roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          ) : null}
          {Arm(1)}
          {Arm(-1)}
          {/* Head */}
          <group position={[0, upperTorso[1], 0]} rotation={r3(pose.neck)}>
            <Part kind="skin" size={[0.6, 0.2, 0.6]} color={look.skin} position={[0, 0.08, 0]} />
            <group position={[0, head[1] / 2 + 0.12, 0]}>
              <Part kind="skin" size={head} color={look.mask ? "#1b1b1f" : look.skin} radius={0.32 * H} />
              <mesh position={[0, -0.02 * H, head[2] / 2 + 0.008]}>
                <planeGeometry args={[head[0] * 0.92, head[1] * 0.92]} />
                <meshStandardMaterial map={face} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
              {look.sunglasses ? (
                <group position={[0, 0.07 * H, head[2] / 2 + 0.05]}>
                  <RoundedBox args={[0.42 * H, 0.22 * H, 0.06]} radius={0.03} position={[-0.25 * H, 0, 0]}>
                    <meshStandardMaterial color="#0a0a0a" metalness={0.6} roughness={0.15} />
                  </RoundedBox>
                  <RoundedBox args={[0.42 * H, 0.22 * H, 0.06]} radius={0.03} position={[0.25 * H, 0, 0]}>
                    <meshStandardMaterial color="#0a0a0a" metalness={0.6} roughness={0.15} />
                  </RoundedBox>
                  <mesh position={[0, 0.06 * H, 0]}>
                    <boxGeometry args={[1.2 * H, 0.04, 0.04]} />
                    <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.25} />
                  </mesh>
                </group>
              ) : null}
              <Hair style={look.hair} color={look.hairColor} h={H} />
              {onHead}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
