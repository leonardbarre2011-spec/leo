// R6 character: 6 parts (Head, Torso, Left/Right Arm, Left/Right Leg), classic
// blocky proportions (torso 2x2x1, limbs 1x2x1). No elbows/knees: realism comes
// from the motion (see motion.ts): weight shift, torso lean/twist, head lag.
import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { useCurrentFrame } from "remotion";
import type { Look, V3 } from "./Character";
import { decalTex, faceTex, type Expression } from "./faces";
import { makeTexture, rng } from "./textures";

export type R6Joint = "neck" | "torso" | "lShoulder" | "rShoulder" | "lHip" | "rHip";

/** Pose for R6. `root` moves/rotates the whole body (bob, sway, lean). */
export type R6Pose = Partial<Record<R6Joint, V3>> & { root?: V3; rootRot?: V3 };

const fabric = () =>
  makeTexture("r6-fabric", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = `rgba(0,0,0,${0.025 + r() * 0.04})`;
      ctx.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = `rgba(0,0,0,${r() * 0.03})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });

const denim = () =>
  makeTexture("r6-denim", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,0,40,0.10)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(210,150,50,0.6)";
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.9, 0);
    ctx.lineTo(w * 0.9, h);
    ctx.stroke();
  });

const Block: React.FC<{ size: V3; color: string; position?: V3; kind?: "skin" | "cloth" | "denim" | "shoe" | "hair"; r?: number }> = ({
  size,
  color,
  position = [0, 0, 0],
  kind = "cloth",
  r,
}) => (
  <RoundedBox args={size} radius={r ?? Math.min(...size) * 0.12} smoothness={3} position={position} castShadow receiveShadow>
    <meshStandardMaterial
      color={color}
      map={kind === "cloth" ? fabric() : kind === "denim" ? denim() : null}
      roughness={kind === "skin" ? 0.5 : kind === "shoe" ? 0.4 : kind === "hair" ? 0.55 : 0.85}
    />
  </RoundedBox>
);

const r3 = (v?: V3): V3 => v ?? [0, 0, 0];

// R6 stud dimensions
const TORSO: V3 = [2, 2, 1];
const LIMB: V3 = [1, 2, 1];
const HEAD = 1.2;

const Hair: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hairColor;
  const H = HEAD * look.head;
  const top = H / 2;
  switch (look.hair) {
    case "bald":
      return null;
    case "baby":
      return <Block kind="hair" size={[0.3, 0.2, 0.3]} color={c} position={[0, top + 0.06, 0.15]} />;
    case "spiky":
      return (
        <group>
          <Block kind="hair" size={[H * 1.06, 0.3, H * 1.04]} color={c} position={[0, top - 0.02, -0.02]} />
          <Block kind="hair" size={[H * 1.06, H * 0.6, 0.28]} color={c} position={[0, top * 0.35, -H / 2]} />
          {[
            [-0.35, 0.3],
            [0, 0.35],
            [0.35, 0.28],
            [-0.25, -0.1],
            [0.22, -0.05],
            [0, -0.38],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x * H, top + 0.25, z * H]} rotation={[z * 0.9, 0, -x * 0.9]} castShadow>
              <coneGeometry args={[0.2 * H, 0.5 * H, 4]} />
              <meshStandardMaterial color={c} roughness={0.55} />
            </mesh>
          ))}
        </group>
      );
    case "long":
      return (
        <group>
          <Block kind="hair" size={[H * 1.08, 0.32, H * 1.06]} color={c} position={[0, top - 0.02, -0.02]} />
          <Block kind="hair" size={[H * 1.1, H * 1.4, 0.32]} color={c} position={[0, -0.15, -H / 2]} />
          <Block kind="hair" size={[0.2, H * 1.1, H * 0.6]} color={c} position={[H * 0.55, -0.1, -0.15]} />
          <Block kind="hair" size={[0.2, H * 1.1, H * 0.6]} color={c} position={[-H * 0.55, -0.1, -0.15]} />
        </group>
      );
    case "bun":
      return (
        <group>
          <Block kind="hair" size={[H * 1.06, 0.3, H * 1.04]} color={c} position={[0, top - 0.02, -0.02]} />
          <Block kind="hair" size={[H * 1.06, H * 0.6, 0.28]} color={c} position={[0, top * 0.35, -H / 2]} />
          <mesh position={[0, top + 0.3, -0.25]} castShadow>
            <sphereGeometry args={[0.32 * H, 20, 16]} />
            <meshStandardMaterial color={c} roughness={0.55} />
          </mesh>
        </group>
      );
    case "cap":
      return (
        <group>
          <mesh position={[0, top - 0.05, 0]} castShadow>
            <sphereGeometry args={[0.68 * H, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={c} roughness={0.7} map={fabric()} />
          </mesh>
          <Block size={[0.95 * H, 0.07, 0.6 * H]} color={c} position={[0, top - 0.05, 0.75 * H]} />
        </group>
      );
    case "beanie":
      return (
        <group>
          <Block size={[H * 1.08, 0.55 * H, H * 1.08]} color={c} position={[0, top + 0.02, 0]} r={0.25 * H} />
        </group>
      );
    case "cowboy":
      return (
        <group position={[0, top - 0.05, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.25 * H, 1.25 * H, 0.08, 32]} />
            <meshStandardMaterial color={c} roughness={0.75} map={fabric()} />
          </mesh>
          <mesh position={[0, 0.35 * H, 0]} castShadow scale={[1, 1, 0.85]}>
            <cylinderGeometry args={[0.5 * H, 0.62 * H, 0.7 * H, 24]} />
            <meshStandardMaterial color={c} roughness={0.75} map={fabric()} />
          </mesh>
          <mesh position={[0, 0.08 * H, 0]}>
            <cylinderGeometry args={[0.63 * H, 0.63 * H, 0.12 * H, 24]} />
            <meshStandardMaterial color="#3a2414" />
          </mesh>
        </group>
      );
    case "short":
    default:
      return (
        <group>
          <Block kind="hair" size={[H * 1.06, 0.3, H * 1.04]} color={c} position={[0, top - 0.02, -0.02]} />
          <Block kind="hair" size={[H * 1.06, H * 0.62, 0.28]} color={c} position={[0, top * 0.35, -H / 2]} />
          <Block kind="hair" size={[0.13, H * 0.45, H * 0.8]} color={c} position={[H * 0.52, top * 0.45, -0.08]} />
          <Block kind="hair" size={[0.13, H * 0.45, H * 0.8]} color={c} position={[-H * 0.52, top * 0.45, -0.08]} />
        </group>
      );
  }
};

export const CharacterR6: React.FC<{
  look: Look;
  pose?: R6Pose;
  expression?: Expression;
  mouth?: number;
  position?: V3;
  rotation?: V3;
  blinkSeed?: number;
  squash?: V3;
  holdR?: React.ReactNode;
  holdL?: React.ReactNode;
  onHead?: React.ReactNode;
}> = ({ look, pose = {}, expression = "neutral", mouth = 0, position = [0, 0, 0], rotation = [0, 0, 0], blinkSeed = 0, squash = [1, 1, 1], holdR, holdL, onHead }) => {
  const frame = useCurrentFrame();
  // irregular blinking (more natural than a fixed period)
  const cycle = 70 + ((blinkSeed * 53) % 50);
  const blink = (frame + blinkSeed * 31) % cycle < 3 || (frame + blinkSeed * 31) % (cycle * 3) === 6;
  const b = look.bulk ?? 1;
  const H = HEAD * look.head;
  const torso: V3 = [TORSO[0] * b, TORSO[1], TORSO[2] * b];
  const sleeveLen = look.sleeves === "long" ? LIMB[1] : 0.75;

  const face = useMemo(
    () => faceTex({ expression, mouth, blink, braces: look.braces, lashes: look.lashes, mask: look.mask, beard: look.beard }),
    [expression, mouth, blink, look.braces, look.lashes, look.mask, look.beard],
  );
  const decal = look.decal !== "none" ? decalTex(look.decal) : null;
  const root = pose.root ?? [0, 0, 0];

  const Arm = (side: 1 | -1) => {
    const hold = side === 1 ? holdL : holdR;
    return (
      <group position={[side * (torso[0] / 2 + LIMB[0] / 2), torso[1] - 0.25, 0]} rotation={r3(side === 1 ? pose.lShoulder : pose.rShoulder)}>
        {/* sleeve + skin, one visual block like R6 */}
        <Block size={[LIMB[0] * b, sleeveLen, LIMB[2]]} color={look.shirt} position={[0, 0.25 - sleeveLen / 2, 0]} />
        {sleeveLen < LIMB[1] ? (
          <Block kind="skin" size={[LIMB[0] * b * 0.985, LIMB[1] - sleeveLen, LIMB[2] * 0.985]} color={look.skin} position={[0, 0.25 - sleeveLen - (LIMB[1] - sleeveLen) / 2, 0]} />
        ) : null}
        {hold ? <group position={[0, 0.25 - LIMB[1], 0.1]}>{hold}</group> : null}
      </group>
    );
  };

  const Leg = (side: 1 | -1) => (
    <group position={[side * (torso[0] / 4), 0, 0]} rotation={r3(side === 1 ? pose.lHip : pose.rHip)}>
      <Block kind="denim" size={[LIMB[0] * b * 0.99, LIMB[1] - 0.35, LIMB[2]]} color={look.pants} position={[0, -(LIMB[1] - 0.35) / 2, 0]} />
      <Block kind="shoe" size={[LIMB[0] * b, 0.35, LIMB[2] * 1.06]} color={look.shoes} position={[0, -LIMB[1] + 0.175, 0.03]} />
    </group>
  );

  return (
    <group position={position} rotation={rotation} scale={[look.size * squash[0], look.size * squash[1], look.size * squash[2]]}>
      <group position={[root[0], LIMB[1] + root[1], root[2]]} rotation={r3(pose.rootRot)}>
        {Leg(1)}
        {Leg(-1)}
        {/* torso pivots at the hips so it can lean / twist */}
        <group rotation={r3(pose.torso)}>
          <Block size={torso} color={look.shirt} position={[0, torso[1] / 2, 0]} r={0.1} />
          <Block kind="shoe" size={[torso[0] * 1.005, 0.16, torso[2] * 1.01]} color="#2f241c" position={[0, 0.12, 0]} />
          {decal ? (
            <mesh position={[0, torso[1] * 0.55, torso[2] / 2 + 0.006]}>
              <planeGeometry args={[torso[0] * 0.82, torso[1] * 0.78]} />
              <meshStandardMaterial map={decal} transparent roughness={0.8} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          ) : null}
          {Arm(1)}
          {Arm(-1)}
          <group position={[0, torso[1], 0]} rotation={r3(pose.neck)}>
            <group position={[0, H / 2 + 0.02, 0]}>
              {/* classic R6 head: rounded, slightly cylindrical */}
              <RoundedBox args={[H * 1.02, H, H]} radius={0.34 * H} smoothness={5} castShadow receiveShadow>
                <meshStandardMaterial color={look.mask ? "#1b1b1f" : look.skin} roughness={0.5} />
              </RoundedBox>
              <mesh position={[0, -0.02, H / 2 + 0.008]}>
                <planeGeometry args={[H * 0.92, H * 0.92]} />
                <meshStandardMaterial map={face} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
              {look.sunglasses ? (
                <group position={[0, 0.08 * H, H / 2 + 0.05]}>
                  {[-1, 1].map((s) => (
                    <RoundedBox key={s} args={[0.42 * H, 0.22 * H, 0.06]} radius={0.03} position={[s * 0.25 * H, 0, 0]}>
                      <meshStandardMaterial color="#0a0a0a" metalness={0.6} roughness={0.15} />
                    </RoundedBox>
                  ))}
                  <mesh position={[0, 0.06 * H, 0]}>
                    <boxGeometry args={[1.2 * H, 0.04, 0.04]} />
                    <meshStandardMaterial color="#d4af37" metalness={1} roughness={0.25} />
                  </mesh>
                </group>
              ) : null}
              <Hair look={look} />
              {onHead}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/** Height of the top of the head for a look (useful to aim cameras). */
export const headTopR6 = (look: Look) => (LIMB[1] + TORSO[1] + HEAD * look.head) * look.size;
export const headCenterR6 = (look: Look) => (LIMB[1] + TORSO[1] + (HEAD * look.head) / 2) * look.size;
