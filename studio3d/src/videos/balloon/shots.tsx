// "In this town, every kid is born with a balloon… my brother's is black" — 22 shots.
// Candy-coloured, childlike town with a mystery: the light-eating black balloon that follows the little brother.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import type { Expression } from "../../engine/faces";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Balloon, CandyTown, ColorOrbs, NightFair, RAINBOW, balloonAbove, handAt } from "../../engine/props20";

export type ShotProps = { t: number; T: number; frame: number; shake: number };

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#2b2d42", sleeves: "long", pants: "#1b1b28", shoes: "#16141c", hairColor: "#0e0b10", freckles: false, iris: "#7b6cff" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.artKid, castHD.promGirl, castHD.cloneKid];
const KCOL = ["#ff4d6d", "#2ec4ff", "#06d6a0", "#ff9f1c", "#b15cff"];

const YEL = "#ffd23f";
const PINK = "#ff70c8";
const GREEN = "#7bd84a";

const CANDY: PostProps = { bloom: 0.7, threshold: 0.94, warm: 0.3, sat: 0.5, contrast: 0.2, vignette: 0.36, exposure: 0.84 };
const DRAIN: PostProps = { bloom: 0.7, threshold: 0.92, warm: -0.1, sat: -0.35, contrast: 0.24, vignette: 0.55, exposure: 0.9 };
const NIGHTP: PostProps = { bloom: 1.05, threshold: 0.8, warm: -0.05, sat: 0.32, contrast: 0.2, vignette: 0.58, exposure: 0.92 };
const RELEASE: PostProps = { bloom: 1.35, threshold: 0.66, warm: 0.15, sat: 0.6, contrast: 0.16, vignette: 0.45, exposure: 0.98 };

type Who = { look: LookHD; pos: V3; ry: number; color?: string; black?: boolean; seed?: number; pose?: R6Pose; expr?: Expression; free?: boolean; glow?: number; pop?: number; bh?: number; blink?: number; light?: boolean };

/** A character with its balloon (tied to the right wrist, or drifting free behind for the black one). */
const Kid: React.FC<Who & { t: number }> = ({ look, pos, ry, color = YEL, black, seed = 0, pose, expr = "neutral", free, glow, pop = -1, bh = 3.0, blink, light = true, t }) => {
  const hand = handAt(pos, ry, look.size, 1);
  const behind: V3 = [pos[0] - Math.sin(ry) * 1.6 + Math.sin(t * 0.8 + seed) * 0.2, pos[1] + headTopHD(look) + 1.2 + Math.sin(t * 1.3) * 0.12, pos[2] - Math.cos(ry) * 1.6];
  const at = free ? behind : balloonAbove(hand, t, seed, bh * Math.max(0.75, look.size));
  return (
    <>
      <C look={look} position={pos} rotation={[0, ry, 0]} pose={pose ?? m.idle(t, seed)} expression={expr} blinkSeed={blink ?? seed + 3} />
      <Balloon at={at} hand={free ? null : hand} color={color} black={black} t={t} seed={seed} glow={glow} pop={pop} light={light} />
    </>
  );
};

/* ================================ TOWN (day) ================================ */
const ROW: V3[] = [
  [-7.5, 0, -1.2],
  [-3.8, 0, 0.6],
  [0.2, 0, -0.8],
  [4.2, 0, 0.4],
  [8.0, 0, -1.4],
];

// 1 — "In this town, every kid is born with a balloon tied to their wrist." : crane down over the candy street
export const B01: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 4.0));
  return (
    <CandyTown>
      {ROW.map((p, i) => (
        <Kid key={i} t={t} look={KIDS[i]} pos={[p[0] + Math.sin(t * 0.6 + i) * 0.2, 0, p[2]]} ry={0.2 * (i - 2) * -0.4} color={KCOL[i]} seed={i + 1} pose={m.walk(t + i, 0.25)} expr="smile" />
      ))}
      <Kid t={t} look={NAR} pos={[0.6, 0, 3.2]} ry={0.1} color={YEL} seed={9} expr="grin" />
      <Cam pos={[0.4, lerp(15, 6.2, k), lerp(22, 16, k)]} look={[0.3, lerp(8, 4.0, k), -1]} fov={50} shake={shake} />
      <PostFX {...CANDY} />
    </CandyTown>
  );
};

// 2 — "The color tells you who you really are." : close row of bobbing balloons, colours shimmer
export const B02: React.FC<ShotProps> = ({ t, shake }) => (
  <CandyTown>
    {ROW.slice(1, 4).map((p, i) => (
      <Kid key={i} t={t} look={KIDS[i + 1]} pos={p} ry={0} color={KCOL[i + 1]} seed={i + 2} expr="smile" glow={0.35 + 0.25 * Math.sin(t * 3 + i)} />
    ))}
    <Cam pos={[lerp(-2.5, 2.5, t / 2.3), 5.6, 7.5]} look={[0.2, 5.0, 0]} fov={48} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

const NPOS: V3 = [0.2, 0, 0.6];
// 3 — "Mine is yellow. That means happy." : narrator beaming, his yellow balloon glowing warm
export const B03: React.FC<ShotProps> = ({ t, shake }) => (
  <CandyTown>
    <Kid t={t} look={NAR} pos={NPOS} ry={0.15} color={YEL} seed={9} expr="grin" glow={0.5 + 0.2 * prog(t, 0.6, 1.2)} pose={layer(m.idle(t, 9), t > 0.9 ? { lShoulder: [-0.2, 0, 2.4] } : {})} />
    <Cam pos={[NPOS[0] + 1.2, 4.6, NPOS[2] + lerp(7.4, 6.6, t / 1.9)]} look={[NPOS[0] + 0.6, 4.6, NPOS[2]]} fov={46} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

const MOMP: V3 = [-1.2, 0, 0.2];
// 4 — "My mom's is pink. Kind." : mom waving at a neighbour, then a little hug
export const B04: React.FC<ShotProps> = ({ t, shake }) => (
  <CandyTown>
    <Kid t={t} look={MOM} pos={MOMP} ry={0.25} color={PINK} seed={4} expr="smile" pose={layer(m.idle(t, 4), t < 1.3 ? m.wag(t) : m.hug())} glow={0.4} />
    {t > 1.2 && <Kid t={t} look={NAR} pos={[MOMP[0] + 1.9, 0, MOMP[2] + 0.7]} ry={-1.1} color={YEL} seed={9} expr="grin" />}
    <Cam pos={[MOMP[0] + 1.8, 5.4, MOMP[2] + lerp(8.6, 7.8, t / 2)]} look={[MOMP[0] + 0.8, 5.0, MOMP[2]]} fov={46} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

const DADP: V3 = [1.0, 0, -0.6];
// 5 — "My dad's is green. That means… lazy." (fahhh) : dad asleep on the lawn, balloon drooping lower
export const B05: React.FC<ShotProps> = ({ t, shake }) => {
  const droop = ease.inOut(prog(t, 1.4, 3.0));
  const hand = handAt(DADP, 0.2, 1, 1);
  return (
    <CandyTown>
      <C look={DAD} position={DADP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t * 0.3, 6), { torso: [0.25 * droop, 0, 0], neck: [0.45 * droop, 0, 0.25 * droop] })} expression={droop > 0.3 ? "sad" : "neutral"} blinkSeed={droop > 0.4 ? 99 : 6} />
      <Balloon at={[hand[0] + 0.5, hand[1] + lerp(3.2, 0.9, droop), hand[2] + 0.3]} hand={hand} color={GREEN} t={t * (1 - droop * 0.8)} seed={6} glow={0.25} tilt={droop * 0.4} />
      <Cam pos={[DADP[0] + 1.4, 4.6, DADP[2] + lerp(8.2, 7.4, t / 3.8)]} look={[DADP[0] + 0.6, lerp(4.8, 4.0, droop), DADP[2]]} fov={46} shake={shake} />
      <PostFX {...CANDY} />
    </CandyTown>
  );
};

const BROP: V3 = [0.4, 0, -0.4];
// 6 — "But my little brother? His balloon is black." (boom 1.95) : slow push from behind, colour drains
export const B06: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.95;
  const turn = ease.inOut(prog(t, 1.6, 2.3));
  return (
    <CandyTown>
      <Kid t={t} look={BRO} pos={BROP} ry={lerp(Math.PI, 0.25, turn)} black free seed={2} expr="neutral" blink={99} />
      <Cam pos={[BROP[0] + 0.6, 3.2, BROP[2] + lerp(7.2, 5.0, ease.inOut(prog(t, 0, 2.7)))]} look={[BROP[0] + 0.1, 3.2, BROP[2]]} fov={46} shake={shake} />
      <PostFX {...(hit > 0 ? DRAIN : CANDY)} />
    </CandyTown>
  );
};

// 7 — "And it's not tied to anything. It just… follows him." : tracking side shot, the balloon trails him string dangling
export const B07: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(-4, 3.5, t / 3.5);
  return (
    <CandyTown>
      <Kid t={t} look={BRO} pos={[x, 0, 0.4]} ry={Math.PI / 2} black free seed={2} pose={m.walk(t, 0.5)} blink={99} />
      {[-9, 8].map((px, i) => (
        <Kid key={i} t={t} look={KIDS[i + 2]} pos={[px, 0, -1.6]} ry={px > 0 ? -1.2 : 1.2} color={KCOL[i + 2]} seed={i + 5} expr="shock" />
      ))}
      <Cam pos={[x + 0.4, 3.6, 8.4]} look={[x - 0.2, 3.2, 0]} fov={46} shake={shake} />
      <PostFX {...DRAIN} sat={-0.15} />
    </CandyTown>
  );
};

/* ================================ SCHOOL ================================ */
// 8 — "At school, nobody sits next to him." : he sits alone, the other kids crowd the far side
const SEAT: V3 = [-0.6, 0, 2.2];
export const B08: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0.7} board="WELCOME!">
    <Kid t={t} look={BRO} pos={SEAT} ry={Math.PI} black free seed={2} blink={99} />
    {[[4.2, 0, 1.6], [6.4, 0, 0.6], [5.0, 0, -1.2]].map((p, i) => (
      <Kid key={i} t={t} look={KIDS[i]} pos={p as V3} ry={Math.PI + 0.6} color={KCOL[i]} seed={i + 1} expr="shock" bh={2.4} />
    ))}
    <Cam pos={[1.6, 7.0, lerp(13.4, 12.6, t / 2.6)]} look={[1.6, 3.6, -0.5]} fov={56} shake={shake} />
    <PostFX {...DRAIN} sat={0.0} warm={0.15} />
  </SunClassroom>
);

/* ================================ PARK ================================ */
const PK: V3[] = [
  [-4.6, 0, -1.4],
  [-1.2, 0, -2.4],
  [2.4, 0, -1.6],
  [5.6, 0, -2.6],
];
// 9 — "At the park, every balloon he walks past… pops." (pop 2.87 for the first)
export const B09: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(-7, -2.4, t / 3.55);
  return (
    <CandyTown park>
      {PK.map((p, i) => (
        <Kid key={i} t={t} look={KIDS[i]} pos={p} ry={0.3} color={KCOL[i]} seed={i + 1} expr={i === 0 && t > 2.87 ? "shock" : "smile"} pop={i === 0 ? t - 2.87 : -1} />
      ))}
      <Kid t={t} look={BRO} pos={[x, 0, 0.8]} ry={Math.PI / 2} black free seed={2} pose={m.walk(t, 0.45)} blink={99} />
      <Cam pos={[x + 4.0, 4.4, 10.5]} look={[x + 3.4, 3.6, -1]} fov={50} shake={shake} />
      <PostFX {...CANDY} sat={0.25} />
    </CandyTown>
  );
};

// 10 — "Pop. Pop. Pop." (0.14 / 0.81 / 1.08) : three balloons along the path burst in sequence
export const B10: React.FC<ShotProps> = ({ t, shake }) => {
  const P = [0.14, 0.81, 1.08];
  return (
    <CandyTown park>
      {PK.slice(1).map((p, i) => (
        <Kid key={i} t={t} look={KIDS[i + 1]} pos={p} ry={0.3} color={KCOL[i + 1]} seed={i + 2} expr={t > P[i] ? "shock" : "smile"} pop={t - P[i] >= 0 ? t - P[i] : -1} />
      ))}
      <Kid t={t} look={BRO} pos={[lerp(-1.6, 3.2, t / 1.95), 0, 0.8]} ry={Math.PI / 2} black free seed={2} pose={m.walk(t, 0.45)} blink={99} />
      <Cam pos={[2.0, 5.2, 10.0]} look={[2.0, 4.6, -1.6]} fov={50} shake={shake} />
      <PostFX {...CANDY} sat={0.1} />
    </CandyTown>
  );
};

/* ================================ NIGHT ================================ */
// 11 — "Mom says it's nothing. But last night, I couldn't sleep." : at the moonlit window, yellow balloon as a nightlight
const WIN: V3 = [6.4, 0, -6.8];
export const B11: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.15}>
    <Kid t={t} look={NAR} pos={WIN} ry={Math.PI + 0.35} color={YEL} seed={9} glow={0.45} expr="sad" />
    <pointLight position={[6.5, 6.0, -9.0]} intensity={8} distance={8} decay={2} color="#8fb4ff" />
    <Cam pos={[lerp(0.8, 1.4, t / 3.4), 4.7, -9.5]} look={[WIN[0] + 0.2, 4.1, WIN[2]]} fov={50} shake={shake} />
    <PostFX {...NIGHTP} exposure={0.85} />
  </NightLivingRoom>
);

// 12 — "So I followed him." : the fair path at night, the little brother ahead, narrator sneaking behind
export const B12: React.FC<ShotProps> = ({ t, shake }) => (
  <NightFair t={t}>
    <Kid t={t} look={BRO} pos={[0.6, 0, lerp(-6, -9, t / 1.4)]} ry={Math.PI} black free seed={2} pose={m.walk(t, 0.45)} blink={99} />
    <Kid t={t} look={NAR} pos={[-1.8, 0, lerp(2.2, 0.6, t / 1.4)]} ry={Math.PI + 0.2} color={YEL} seed={9} pose={layer(m.walk(t, 0.3), { torso: [0.3, 0, 0] })} glow={0.8} expr="shock" />
    <Cam pos={[-2.6, 3.8, 6.6]} look={[-0.6, 3.2, -6]} fov={50} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightFair>
);

// 13 — "He went to the old fair at the end of town." : wide, dead Ferris wheel looming, tiny boy walks in
export const B13: React.FC<ShotProps> = ({ t, shake }) => (
  <NightFair t={t}>
    <Kid t={t} look={BRO} pos={[0.4, 0, lerp(-12, -16, t / 2.25)]} ry={Math.PI} black free seed={2} pose={m.walk(t, 0.45)} blink={99} />
    <Cam pos={[0, lerp(3.4, 5.0, t / 2.25), lerp(14, 12, t / 2.25)]} look={[0, 9, -30]} fov={54} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightFair>
);

const LET: V3 = [0.4, 0, -16];
// 14 — "And he let his balloon go." : he reaches up, the black balloon rises past the wheel
export const B14: React.FC<ShotProps> = ({ t, shake }) => {
  const up = ease.in(prog(t, 0.6, 1.95));
  const top = headTopHD(BRO);
  return (
    <NightFair t={t}>
      <C look={BRO} position={LET} rotation={[0, Math.PI + 0.2, 0]} pose={layer(m.idle(t, 2), { rShoulder: [-2.9 + up * 0.4, 0, -0.1] })} expression="neutral" blinkSeed={99} />
      <Balloon at={[LET[0] + 0.3, top + 1.2 + up * 9, LET[2] - 0.4]} hand={up < 0.05 ? [LET[0] + 0.3, top + 0.6, LET[2] - 0.2] : null} black t={t} seed={2} />
      <Cam pos={[LET[0] + 1.4, 2.6, LET[2] + 6.4]} look={[LET[0] + 0.2, lerp(3.2, 7.4, up), LET[2] - 2]} fov={52} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightFair>
  );
};

const OPEN: V3 = [0.4, 22, -26];
// 15 — "It floated up… and opened." (riser → boom 1.29) : the black balloon splits, a burst of colour
export const B15: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.29;
  return (
    <NightFair t={t} lit={hit > 0 ? 0.2 : 0}>
      {hit < 0.05 && <Balloon at={[OPEN[0], OPEN[1] - 3 + ease.out(prog(t, 0, 1.29)) * 3, OPEN[2]]} black t={t} seed={2} r={0.72 + prog(t, 0.6, 1.29) * 0.5} />}
      {hit >= 0 && <ColorOrbs at={OPEN} t={hit} n={700} spread={18} />}
      {hit >= 0 && <pointLight position={OPEN} intensity={200 * Math.exp(-hit * 1.2)} distance={60} decay={1.5} color="#ffd6f6" />}
      <Cam pos={[0.4, 6, 4]} look={[OPEN[0], OPEN[1], OPEN[2]]} fov={lerp(38, 54, ease.out(prog(t, 1.29, 2.1)))} shake={shake} />
      <PostFX {...(hit > 0 ? RELEASE : NIGHTP)} />
    </NightFair>
  );
};

// 16 — "And inside… there were thousands of colors." : the sky fills, the Ferris wheel lights up
export const B16: React.FC<ShotProps> = ({ t, shake }) => (
  <NightFair t={t + 10} lit={0.2 + ease.inOut(prog(t, 0.2, 2.6)) * 0.8}>
    <ColorOrbs at={OPEN} t={2.1 + t} n={1200} spread={34} />
    <Kid t={t} look={BRO} pos={LET} ry={Math.PI - 0.2} black free={false} seed={2} pose={layer(m.idle(t, 2), { neck: [-0.5, 0, 0] })} blink={99} />
    <Cam pos={[2.4, 2.6, lerp(-4, -6, t / 3.2)]} look={[0, 12, -30]} fov={60} shake={shake} />
    <PostFX {...RELEASE} />
  </NightFair>
);

// 17 — "Every color this town had lost." : the orbs drift over the pastel rooftops at night
export const B17: React.FC<ShotProps> = ({ t, shake }) => (
  <CandyTown dusk={1}>
    <ColorOrbs at={[0, 14, -16]} t={6 + t} n={1200} spread={34} size={0.2} />
    <Cam pos={[lerp(-6, 4, t / 2.2), 9, 18]} look={[0, 10, -14]} fov={56} shake={shake} />
    <PostFX {...RELEASE} exposure={0.85} />
  </CandyTown>
);

// 18 — "The sad ones. The scared ones. The ones nobody wanted." : close on his face lit by passing blues, purples, greys
export const B18: React.FC<ShotProps> = ({ t, shake }) => {
  const pal = t < 1.3 ? ["#3a6ea5", "#4f8fd6", "#6bb6ff"] : t < 2.6 ? ["#6a4c93", "#9d6bd6", "#4b2e83"] : ["#9a9aa6", "#c9c9d6", "#6e6e7a"];
  const lc = t < 1.3 ? "#4f8fd6" : t < 2.6 ? "#9d6bd6" : "#c9c9d6";
  return (
    <NightFair t={t + 12} lit={1}>
      <C look={BRO} position={LET} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 2), { neck: [-0.35, 0, 0] })} expression="sad" blinkSeed={4} />
      <ColorOrbs key={lc} at={[LET[0], 5.6, LET[2] + 1]} t={2 + t * 0.5} n={160} spread={3.2} size={0.08} palette={pal} />
      <pointLight position={[LET[0] + 0.4, 4.6, LET[2] + 1.6]} intensity={14} distance={5} decay={2} color={lc} />
      <Cam pos={[LET[0] + 0.4, 3.4, LET[2] + lerp(3.6, 3.0, t / 4)]} look={[LET[0] + 0.1, 3.3, LET[2]]} fov={42} shake={shake} />
      <PostFX {...NIGHTP} sat={0.4} />
    </NightFair>
  );
};

// 19 — "My brother wasn't popping balloons. He was saving them." (boom 2.47) : narrator hiding behind a tent, awed
const HIDE: V3 = [-9.6, 0, -15.2];
export const B19: React.FC<ShotProps> = ({ t, shake }) => (
  <NightFair t={t + 14} lit={1}>
    <ColorOrbs at={OPEN} t={9 + t} n={900} spread={34} />
    <Kid t={t} look={NAR} pos={HIDE} ry={0.9} color={YEL} seed={9} glow={0.9} expr={t > 2.47 ? "smile" : "shock"} />
    <Cam pos={[HIDE[0] + 4.2, 4.0, HIDE[2] + lerp(4.6, t > 2.47 ? 2.6 : 3.8, ease.inOut(prog(t, 0, 3.0)))]} look={[HIDE[0] + 0.2, 4.0, HIDE[2]]} fov={46} shake={shake} />
    <PostFX {...RELEASE} exposure={0.92} />
  </NightFair>
);

// 20 — "Then he turned around… and looked right at me." : slow turn to camera, eyes catch the light
export const B20: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0.3, 1.9));
  return (
    <NightFair t={t + 17} lit={1}>
      <C look={BRO} position={LET} rotation={[0, lerp(Math.PI, -0.55, turn), 0]} pose={m.idle(t * 0.4, 2)} expression="neutral" blinkSeed={99} />
      <ColorOrbs at={OPEN} t={12 + t} n={700} spread={34} />
      <Cam pos={[LET[0] - 1.6, 3.4, LET[2] + lerp(5.0, 3.4, ease.inOut(prog(t, 0.8, 2.9)))]} look={[LET[0], 3.4, LET[2]]} fov={42} shake={shake} />
      <PostFX {...NIGHTP} sat={0.25} />
    </NightFair>
  );
};

// 21 — "And my balloon… wasn't yellow anymore." (riser → boom 1.86) : he looks up; yellow fades… to black with a rainbow rim
export const B21: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.86;
  const hand = handAt(HIDE, 0.9, NAR.size, 1);
  const at = balloonAbove(hand, t, 9, 3.0 * NAR.size);
  return (
    <NightFair t={t + 20} lit={1}>
      <C look={NAR} position={HIDE} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 9), { neck: [-0.45 * prog(t, 0.2, 0.9), 0.25, 0] })} expression={hit > 0 ? "shock" : "neutral"} blinkSeed={9} />
      <Balloon at={at} hand={hand} color={YEL} black={hit > 0} t={t} seed={9} glow={hit > 0 ? 0 : 0.9 * (1 - prog(t, 0.6, 1.86))} />
      {hit > 0 && (
        <group position={at}>
          {RAINBOW.map((c, i) => (
            <pointLight key={c} position={[Math.cos(i + t * 2) * 1.1, Math.sin(i + t * 2) * 1.1, 0.6]} intensity={3 * Math.min(1, hit * 4)} distance={3} decay={2} color={c} />
          ))}
        </group>
      )}
      <Cam pos={[HIDE[0] + 5.2, 4.4, HIDE[2] + 3.6]} look={[HIDE[0] - 0.4, lerp(4.0, 4.8, prog(t, 0.3, 1.4)), HIDE[2]]} fov={52} shake={shake} />
      <PostFX {...(hit > 0 ? RELEASE : NIGHTP)} exposure={0.9} />
    </NightFair>
  );
};

// 22 — "Comment what color YOUR balloon would be." : the two brothers from behind under a sky of colour
export const B22: React.FC<ShotProps> = ({ t, shake }) => (
  <NightFair t={t + 23} lit={1}>
    <ColorOrbs at={OPEN} t={14 + t} n={1200} spread={34} />
    <Kid t={t} look={BRO} pos={[0.9, 0, -10]} ry={Math.PI} black free seed={2} blink={99} />
    <Kid t={t} look={NAR} pos={[-1.2, 0, -10]} ry={Math.PI} color={YEL} black seed={9} />
    <Cam pos={[0, 3.6, lerp(-2, -3.2, t / 2.4)]} look={[0, 9, -30]} fov={58} shake={shake} />
    <PostFX {...RELEASE} />
  </NightFair>
);
