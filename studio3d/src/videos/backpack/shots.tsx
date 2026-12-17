// "In this world, your backpack is as heavy as your worries." — 13 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { HeartBurst } from "../../engine/props11";
import { LivingRoomHD } from "../../engine/sets3";
import { SunClassroom } from "../../engine/sets4";
import { CandyTown } from "../../engine/props20";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Backpack, BackpackOn, FloorCracks } from "../../engine/props25";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const NEW: LookHD = { ...castHD.nerd, shirt: "#8d99ae", pants: "#4a4e69", tie: undefined };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };
const BABY: LookHD = castHD.baby;
const KIDS: LookHD[] = [
  { ...castHD.classmate, shirt: "#06d6a0" },
  { ...castHD.artKid, shirt: "#ff70c8" },
  { ...castHD.kid5, size: 0.8, head: 1.14, shirt: "#ff9f1c" },
  { ...castHD.promGirl, size: 0.8, head: 1.14, shirt: "#b15cff", lips: undefined },
  { ...castHD.classmate, shirt: "#ef476f", skin: "#f1c48f", hairColor: "#c98b2b" },
];
const PACK_COLORS: [string, string][] = [["#e63946", "#1d3557"], ["#3a86ff", "#ffbe0b"], ["#06d6a0", "#073b4c"], ["#ff70c8", "#6a00f4"], ["#ff9f1c", "#2b2d42"], ["#8338ec", "#ffd23f"]];
const NEWPACK: [string, string] = ["#6c7a9c", "#3d348b"];

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.15, sat: 0.5, contrast: 0.14, vignette: 0.38, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.22, sat: 0.45, contrast: 0.14, vignette: 0.42, exposure: 0.95 };
const GLOOM: PostProps = { bloom: 0.7, threshold: 0.86, warm: -0.05, sat: 0.22, contrast: 0.2, vignette: 0.6, exposure: 0.9 };
const WARM: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.3, sat: 0.55, contrast: 0.16, vignette: 0.42, exposure: 0.95 };

/* ================================ STREET ================================ */
// 1 — "In this world, your backpack is as heavy as your worries." : candy street, packs of every size
const STREET: [LookHD, number, number, number][] = [
  [castHD.classmate, -9, 2.6, 0.7],
  [castHD.teacher, -4.5, -0.4, 1.6],
  [castHD.artKid, 0.5, 1.8, 0.45],
  [castHD.grandma, 5, -1, 2.2],
  [castHD.nerd, 9.5, 2.2, 1.0],
  [castHD.mom, -13, 0.6, 1.3],
];
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.9));
  return (
    <CandyTown fence={false}>
      {STREET.map(([look, x, z, sz], i) => {
        const dir = i % 2 ? -1 : 1;
        const p: V3 = [x + dir * t * 0.8, 0, z];
        const ry = (dir * Math.PI) / 2;
        return (
          <group key={i}>
            <C look={look} position={p} rotation={[0, ry, 0]} pose={layer(m.walk(t + i * 0.4, 0.7), { torso: [sz > 1.5 ? 0.3 : 0, 0, 0] })} expression={sz > 1.5 ? "sad" : "smile"} blinkSeed={i} />
            <BackpackOn look={look} position={p} rotY={ry} size={sz} color={PACK_COLORS[i][0]} accent={PACK_COLORS[i][1]} t={t} />
          </group>
        );
      })}
      <Cam pos={[lerp(-0.6, 0.8, k), lerp(5.6, 5.0, k), lerp(12.5, 10.5, k)]} look={[0.2, 3.4, 0.8]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

/* ================================ HOME ================================ */
// 2 — "My baby sister's is the size of a peanut." : the baby toddles by with a teeny pink pack; push in on it
export const S02: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [lerp(0.6, 2.2, t / 2.6), 0, -1.8];
  const k = ease.inOut(prog(t, 1.1, 2.2));
  return (
    <LivingRoomHD sign={false}>
      <C look={BABY} position={p} rotation={[0, Math.PI / 2 + 0.7, 0]} pose={m.walk(t, 0.5)} expression="grin" blinkSeed={6} />
      <BackpackOn look={BABY} position={p} rotY={Math.PI / 2 + 0.7} size={0.4} color="#ff8fab" accent="#ffffff" patch="#ffd23f" t={t} />
      <Cam pos={[lerp(p[0] - 3.8, p[0] - 2.6, k), lerp(2.6, 2.0, k), lerp(p[2] + 3.4, p[2] + 2.0, k)]} look={[p[0] - 0.2, 1.3, p[2]]} fov={lerp(42, 36, k)} shake={shake} />
      <PostFX {...HOME} />
    </LivingRoomHD>
  );
};

// 3 — "My dad's? Taxes." : dad flattened on all fours under a gigantic red "TAXES" pack
export const S03: React.FC<P> = ({ t, shake }) => {
  const dp: V3 = [3.0, 0, -3.0];
  const sq = ease.out(prog(t, 0.55, 0.8));
  return (
    <LivingRoomHD sign={false}>
      <C look={DAD} position={dp} rotation={[0, 0.2, 0]} pose={layer(m.kneel(), { torso: [0.7 + sq * 0.5, 0, 0], neck: [-0.7, 0, 0], lShoulder: [-1.2, 0, 0.3], rShoulder: [-1.2, 0, -0.3] })} expression={sq > 0.2 ? "shock" : "sad"} blinkSeed={4} />
      <Backpack position={[dp[0] + 0.1, lerp(3.4, 2.2, sq), dp[2] - 2.2]} rotation={[0.25, 1.1, 0]} scale={2.6} color="#3d405b" accent="#22223b" label="TAXES" strain={1} t={t} />
      <Cam pos={[dp[0] + 5.0, 3.8, dp[2] + 8.0]} look={[dp[0] + 0.2, 2.4, dp[2] - 1.0]} fov={48} shake={shake} />
      <PostFX {...HOME} />
    </LivingRoomHD>
  );
};

/* ================================ CLASSROOM ================================ */
const NK: V3 = [7.0, 0, 5.4];
const SEATED: V3[] = [[1.5, 0, 4.0], [-4.5, 0, 4.0], [1.5, 0, -1.6], [7.5, 0, -1.6], [-4.5, 0, -1.6]];
const towardRot = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const Kids: React.FC<{ t: number; away?: number; expr?: "neutral" | "shock" | "smug" | "grin"; skip?: number }> = ({ t, away = 0, expr = "neutral", skip = -1 }) => (
  <>
    {KIDS.map((k, i) => {
      if (i === skip) return null;
      const base = SEATED[i];
      const look = towardRot(base, NK);
      const p: V3 = [base[0] - away * 1.4, 0, base[2] - away * 0.6];
      return (
        <group key={i}>
          <C look={k} position={p} rotation={[0, look + away * 2.2, 0]} pose={m.idle(t + i, i)} expression={expr} blinkSeed={i + 3} />
          <BackpackOn look={k} position={p} rotY={look + away * 2.2} size={0.6 + (i % 3) * 0.15} color={PACK_COLORS[i][0]} accent={PACK_COLORS[i][1]} t={t} />
        </group>
      );
    })}
  </>
);
const NewKid: React.FC<{ t: number; p?: V3; rot?: number; size: number; walk?: boolean; expr?: "sad" | "neutral" | "smile" | "grin" | "shock"; strain?: number }> = ({ t, p = NK, rot = -0.6, size, walk = false, expr = "sad", strain = 0 }) => (
  <>
    <C look={NEW} position={p} rotation={[0, rot, 0]} pose={walk ? layer(m.walk(t, 0.45), { torso: [0.45, 0, 0], neck: [-0.3, 0, 0] }) : layer(m.idle(t, 7), { torso: [size > 2 ? 0.35 : 0, 0, 0] })} expression={expr} blinkSeed={7} />
    <BackpackOn look={NEW} position={p} rotY={rot} size={size} color={NEWPACK[0]} accent={NEWPACK[1]} strain={strain} t={t} />
  </>
);

// 4 — "But the new kid at school… his backpack dragged on the floor." : he enters, a huge grey pack grinding along
export const S04: React.FC<P> = ({ t, shake }) => {
  const w = clamp(t / 3.4);
  const p: V3 = [lerp(11.5, NK[0], w), 0, NK[2]];
  return (
    <SunClassroom sun={0.4} board="WELCOME!">
      <Kids t={t} expr="shock" />
      <NewKid t={t} p={p} rot={-Math.PI / 2} size={3.4} walk strain={0.5} />
      <Cam pos={[p[0] - 0.6, 5.0, p[2] + 8.0]} look={[p[0] + 0.4, 3.0, p[2] - 0.6]} fov={52} shake={shake} />
      <PostFX {...GLOOM} />
    </SunClassroom>
  );
};

// 5 — "It cracked the tiles." : low floor shot, the pack thumps down and the tiles split
export const S05: React.FC<P> = ({ t, shake }) => (
  <SunClassroom sun={0.4} board="WELCOME!">
    <NewKid t={t} size={3.4} strain={1} rot={-1.2} />
    <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={6.5} grow={prog(t, 0.1, 0.5)} />
    <Cam pos={[NK[0] - 2.2, 1.1, NK[2] + 5.2]} look={[NK[0] + 1.0, 1.4, NK[2]]} fov={50} shake={shake} />
    <PostFX {...GLOOM} />
  </SunClassroom>
);

// 6 — "Nobody would sit next to him." : the kids turn their backs and shuffle away
export const S06: React.FC<P> = ({ t, shake }) => (
  <SunClassroom sun={0.4} board="WELCOME!">
    <Kids t={t} away={ease.inOut(prog(t, 0.1, 1.2))} expr="smug" />
    <NewKid t={t} size={3.4} />
    <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={6.5} />
    <Cam pos={[NK[0] + 2.0, 6.4, NK[2] + 7.5]} look={[NK[0] - 2.4, 2.4, NK[2] - 3.5]} fov={52} shake={shake} />
    <PostFX {...GLOOM} />
  </SunClassroom>
);

const MEP: V3 = [NK[0] - 2.2, 0, NK[2] + 0.6];
const NARP: V3 = [NK[0] + 2.7, 0, NK[2] - 0.6];

// 7 — "So I asked him what was wrong." : the narrator walks over, the only one who does
export const S07: React.FC<P> = ({ t, shake }) => {
  const w = ease.inOut(prog(t, 0, 1.0));
  const p: V3 = [lerp(MEP[0] - 3.5, MEP[0], w), 0, MEP[2]];
  return (
    <SunClassroom sun={0.5} board="WELCOME!">
      <Kids t={t} away={1} expr="smug" skip={0} />
      <C look={NAR} position={p} rotation={[0, w < 1 ? Math.PI / 2 : 1.2, 0]} pose={w < 1 ? m.walk(t, 0.8) : m.idle(t, 1)} expression="neutral" mouth={t > 1.1 && t < 1.6 ? 0.5 : 0} blinkSeed={1} />
      <BackpackOn look={NAR} position={p} rotY={w < 1 ? Math.PI / 2 : 1.2} size={0.7} color="#ffbe0b" accent="#3a86ff" t={t} />
      <NewKid t={t} size={3.4} rot={-1.4} />
      <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={6.5} />
      <Cam pos={[NK[0] - 0.6, 4.2, NK[2] + 7.0]} look={[NK[0] - 0.6, 3.0, NK[2]]} fov={50} shake={shake} />
      <PostFX {...GLOOM} />
    </SunClassroom>
  );
};

// 8 — "He said he didn't have a single friend." : close on the new kid; the pack sags heavier, cracks spread
export const S08: React.FC<P> = ({ t, shake }) => {
  const hit = ease.out(prog(t, 1.15, 1.5));
  return (
    <SunClassroom sun={0.3} board="WELCOME!">
      <NewKid t={t} size={3.4 + hit * 0.5} rot={-1.4} strain={0.6 + hit} />
      <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={6.5 + hit * 3} seed={6} />
      <Cam pos={[NK[0] - 4.2, 3.9, NK[2] + 2.6]} look={[NK[0] + 0.3, 3.0, NK[2] - 0.2]} fov={46} shake={shake} />
      <PostFX {...GLOOM} />
    </SunClassroom>
  );
};

// 9 — "So I picked up one strap." : the narrator hoists a strap; the pack lifts a little off the floor
export const S09: React.FC<P> = ({ t, shake }) => {
  const up = ease.out(prog(t, 0.3, 0.9));
  return (
    <SunClassroom sun={0.6} board="WELCOME!">
      <C look={NAR} position={NARP} rotation={[0, -Math.PI / 2 + 0.3, 0]} pose={layer(m.idle(t, 1), up > 0 ? m.liftOne() : {})} expression="grin" blinkSeed={1} />
      <NewKid t={t} size={3.4 - up * 0.2} rot={-1.4} expr={up > 0.6 ? "neutral" : "sad"} />
      <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={7.5} seed={6} />
      <Cam pos={[NK[0] + 0.4, 4.4, NK[2] + 8.0]} look={[NK[0] + 1.2, 3.0, NK[2] - 0.2]} fov={50} shake={shake} />
      <PostFX {...(up > 0.6 ? HOME : GLOOM)} />
    </SunClassroom>
  );
};

// 10 — "And his backpack… got lighter." : the pack shrinks with a sparkle, his head comes up
export const S10: React.FC<P> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 0.95, 1.35));
  return (
    <SunClassroom sun={0.8} board="WELCOME!">
      <C look={NAR} position={NARP} rotation={[0, -Math.PI / 2 + 0.3, 0]} pose={layer(m.idle(t, 1), m.liftOne())} expression="grin" blinkSeed={1} />
      <NewKid t={t} size={lerp(3.2, 1.9, k)} rot={-1.4} expr={k > 0.5 ? "smile" : "neutral"} />
      {t > 0.95 && <HeartBurst t={t - 0.95} position={[NK[0] + 1.2, 3.4, NK[2]]} n={12} size={1.0} />}
      <FloorCracks position={[NK[0] + 1.6, 0, NK[2] + 0.6]} size={7.5} seed={6} />
      <Cam pos={[NK[0] + 0.4, 4.2, NK[2] + 7.4]} look={[NK[0] + 1.2, 3.0, NK[2] - 0.2]} fov={50} shake={shake} />
      <PostFX {...WARM} />
    </SunClassroom>
  );
};

// 11 — "Then the whole class grabbed a strap." : everybody crowds round, hands on the pack
const RING: V3[] = [[NK[0] + 0.8, 0, NK[2] - 2.6], [NK[0] + 3.0, 0, NK[2] + 1.5], [NK[0] - 2.0, 0, NK[2] - 1.8], [NK[0] + 2.6, 0, NK[2] - 2.8], [NK[0] - 2.6, 0, NK[2] + 0.2]];
export const S11: React.FC<P> = ({ t, shake }) => {
  const w = ease.inOut(prog(t, 0, 0.6));
  const k = ease.outBack(prog(t, 0.35, 0.8));
  return (
    <SunClassroom sun={1} board="WELCOME!">
      {KIDS.map((look, i) => {
        const from: V3 = [SEATED[i][0] - 1.4, 0, SEATED[i][2] - 0.6];
        const p: V3 = [lerp(from[0], RING[i][0], w), 0, lerp(from[2], RING[i][2], w)];
        return <C key={i} look={look} position={p} rotation={[0, towardRot(p, NK), 0]} pose={w < 1 ? m.run(t + i, 1) : layer(m.idle(t, i), i % 2 ? m.lift() : m.liftOne())} expression="grin" blinkSeed={i + 3} />;
      })}
      <C look={NAR} position={NARP} rotation={[0, -Math.PI / 2 + 0.3, 0]} pose={layer(m.idle(t, 1), m.liftOne())} expression="grin" blinkSeed={1} />
      <NewKid t={t} size={lerp(1.9, 1.0, k)} rot={-1.4} expr="grin" />
      {t > 0.35 && <HeartBurst t={t - 0.35} position={[NK[0], 4.4, NK[2]]} n={14} size={1.2} />}
      <Cam pos={[NK[0] + 0.6, 9.0, NK[2] + 9.0]} look={[NK[0] + 0.8, 2.4, NK[2] - 0.4]} fov={52} shake={shake} />
      <PostFX {...WARM} />
    </SunClassroom>
  );
};

// 12 — "Now his backpack is the size of a peanut too." : it shrinks to a teeny pack; the class cheers
export const S12: React.FC<P> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 1.35, 1.75));
  return (
    <SunClassroom sun={1} board="WELCOME!">
      {KIDS.map((look, i) => (
        <C key={i} look={look} position={RING[i]} rotation={[0, towardRot(RING[i], NK), 0]} pose={t > 1.5 ? layer(m.idle(t * 2, i), m.armsUp()) : layer(m.idle(t, i), m.liftOne())} expression="grin" blinkSeed={i + 3} />
      ))}
      <NewKid t={t} size={lerp(1.0, 0.35, k)} rot={1.9} expr="grin" />
      {t > 1.4 && <HeartBurst t={t - 1.4} position={[NK[0], 3.6, NK[2]]} n={18} size={1.4} />}
      <Cam pos={[NK[0] - 1.2, 4.0, NK[2] + 6.0]} look={[NK[0] + 0.2, 2.8, NK[2] - 1]} fov={52} shake={shake} />
      <PostFX {...WARM} />
    </SunClassroom>
  );
};

// 13 — CTA : walking home together down the candy street, tiny packs bouncing
export const S13: React.FC<P> = ({ t, shake }) => {
  const x0 = -1.5 + t * 0.7;
  const crew: [LookHD, number, number, number][] = [[NEW, 0, 0.8, 0.35], [NAR, -2.0, 0.2, 0.6], [KIDS[0], 2.0, 0.0, 0.55], [KIDS[1], -4.0, -0.6, 0.5], [KIDS[3], 4.0, -0.6, 0.5]];
  return (
    <CandyTown fence={false}>
      {crew.map(([look, dx, z, sz], i) => {
        const p: V3 = [x0 + dx, 0, z];
        return (
          <group key={i}>
            <C look={look} position={p} rotation={[0, Math.PI / 2 - 0.5, 0]} pose={m.walk(t + i * 0.3, 0.7)} expression="grin" blinkSeed={i + 1} />
            <BackpackOn look={look} position={p} rotY={Math.PI / 2 - 0.5} size={sz} color={i === 0 ? NEWPACK[0] : PACK_COLORS[i][0]} accent={i === 0 ? NEWPACK[1] : PACK_COLORS[i][1]} t={t} />
          </group>
        );
      })}
      <Cam pos={[x0 + 0.5, 3.6, 12.5]} look={[x0 + 0.5, 2.2, 0]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};
