// "In this world, you are as tall as you feel." — 12 shots, sunny classroom → school front.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { SunClassroom } from "../../engine/sets4";
import { SchoolFront } from "../../engine/sets";
import { Pencil } from "../../engine/props4";
import { HeartBurst } from "../../engine/props11";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Pops } from "../../engine/props26";
import type { TownShotProps as P } from "../../engine/townKit";

type Expr = "smile" | "neutral" | "grin" | "love" | "smug" | "shock" | "sad";
const MAX: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const GIRL0: LookHD = { ...castHD.promGirl, shirt: "#b15cff", pants: "#3c096c", decal: "star" };
const BULLY0: LookHD = { ...castHD.bully };
const BABY: LookHD = castHD.baby;
const TEACH: LookHD = castHD.teacher;
const KIDS: LookHD[] = [castHD.classmate, castHD.artKid, castHD.liarKid, castHD.nerd, castHD.cloneKid];
const sized = (l: LookHD, s: number): LookHD => ({ ...l, size: s });

const DAY: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.2, sat: 0.45, contrast: 0.15, vignette: 0.42, exposure: 0.95 };
const MEAN: PostProps = { bloom: 0.7, threshold: 0.86, warm: -0.05, sat: 0.25, contrast: 0.22, vignette: 0.58, exposure: 0.92 };
const GOLD: PostProps = { bloom: 1.05, threshold: 0.72, warm: 0.35, sat: 0.6, contrast: 0.16, vignette: 0.42, exposure: 0.98 };

const DESK_Y = 2.38;
const GD: V3 = [1.5, DESK_Y, 2.6]; // tiny girl standing on the front-middle desk
const TINY = 0.2;

const Class: React.FC<{ children: React.ReactNode; sun?: number; board?: string }> = ({ children, sun = 0.7, board = "WELCOME NEW STUDENT" }) => (
  <SunClassroom sun={sun} board={board}>
    {children}
  </SunClassroom>
);
const Laugh = (t: number, seed: number) => layer(m.idle(t, seed), { torso: [0.1 + Math.abs(Math.sin(t * 9 + seed)) * 0.12, 0, 0], lShoulder: [-0.6, 0, 0.3], rShoulder: [-0.6, 0, -0.3] });
const laughMouth = (t: number, seed: number) => 0.4 + Math.abs(Math.sin(t * 11 + seed)) * 0.5;

const TinyGirl: React.FC<{ t: number; expr?: Expr; p?: V3; ry?: number; s?: number; glow?: number }> = ({ t, expr = "sad", p = GD, ry = 0.2, s = TINY, glow = 0 }) => (
  <>
    <C look={sized(GIRL0, s)} position={p} rotation={[0, ry, 0]} pose={expr === "sad" ? layer(m.idle(t, 5), { neck: [0.3, 0, 0] }) : m.idle(t, 5)} expression={expr} blinkSeed={5} />
    {glow > 0 && <pointLight position={[p[0], p[1] + 5.4 * s * 0.7, p[2] + 1.2 * s + 0.4]} intensity={1.2 * glow} distance={2 + s * 6} color="#ffd27a" />}
  </>
);

/* ============================== 1 — RULE ============================== */
// "In this world, you are as tall as you feel." : a class of wildly different heights
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.3));
  const sizes = [1.4, 0.45, 0.9, 0.3, 1.15];
  const pos: V3[] = [[-2.6, 0, 3.2], [-0.6, 0, 7.4], [1.4, 0, 5.4], [3.0, 0, 7.8], [4.6, 0, 3.6]];
  return (
    <Class>
      {KIDS.map((l, i) => (
        <C key={i} look={sized(l, sizes[i])} position={pos[i]} rotation={[0, [0.3, 0.1, 0, -0.1, -0.3][i], 0]} pose={m.idle(t, i)} expression={sizes[i] > 1 ? "smug" : sizes[i] < 0.5 ? "sad" : "smile"} blinkSeed={i} />
      ))}
      <Cam pos={[lerp(0.6, 1.0, k), lerp(5.6, 5.0, k), lerp(25, 22, k)]} look={[1.0, 3.8, 5.4]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </Class>
  );
};

/* ============================== 2 — BULLY ============================== */
const BP: V3 = [5.5, 0, 6.5];
const BULLY = sized(BULLY0, 1.95);
// "The bully at my school is ten feet tall." : low angle — he ducks under the ceiling, knuckles cracking
export const S02: React.FC<P> = ({ t, shake }) => (
  <Class sun={0.5}>
    <C look={BULLY} position={BP} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 8), m.crossArms(), { neck: [0.25, 0, 0], torso: [0.18, 0, 0] })} expression="smug" blinkSeed={8} />
    <C look={sized(castHD.nerd, 0.8)} position={[2.2, 0, 8.8]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 3), m.nervous())} expression="shock" blinkSeed={3} />
    <Cam pos={[lerp(1.2, 0.8, t / 2.3), 1.6, lerp(15.5, 14.5, t / 2.3)]} look={[4.6, 6.8, 6.5]} fov={52} shake={shake} />
    <PostFX {...MEAN} />
  </Class>
);

/* ============================== 3–4 — TINY GIRL ============================== */
// "The new girl? She's the size of a pencil." : close on the desk — a girl no taller than the pencil beside her
export const S03: React.FC<P> = ({ t, shake }) => (
  <Class>
    <TinyGirl t={t} expr="sad" />
    <Pencil position={[GD[0] + 0.5, DESK_Y + 0.08, GD[2] + 0.15]} rotation={[0, 0, 0.12]} scale={0.48} />
    <Pencil position={[GD[0] - 0.7, DESK_Y + 0.1, GD[2] + 0.4]} rotation={[0, 0.4, Math.PI / 2]} scale={0.48} color="#ff70c8" />
    <Cam pos={[GD[0] + 0.3, DESK_Y + 0.75, GD[2] + lerp(2.6, 2.2, t / 2.3)]} look={[GD[0] + 0.25, DESK_Y + 0.55, GD[2]]} fov={44} shake={shake} />
    <PostFX {...DAY} />
  </Class>
);

// "Everyone laughs at her. Even the teacher." : over her tiny shoulder — the whole class (and teacher) laughing down at her
export const S04: React.FC<P> = ({ t, shake }) => (
  <Class sun={0.45}>
    <TinyGirl t={t} expr="sad" ry={Math.PI} />
    {KIDS.slice(0, 4).map((l, i) => (
      <C key={i} look={l} position={[[-2.5, 0.3, 3.0, 5.6][i], 0, [-0.6, -1.8, -1.6, -0.4][i]]} rotation={[0, [0.6, 0.25, -0.2, -0.6][i], 0]} pose={Laugh(t, i)} expression="grin" mouth={laughMouth(t, i)} blinkSeed={i} />
    ))}
    <C look={TEACH} position={[1.6, 0, -5.4]} rotation={[0, 0, 0]} pose={Laugh(t, 9)} expression="grin" mouth={laughMouth(t, 9)} blinkSeed={9} />
    <Cam pos={[GD[0] - 0.2, DESK_Y + 0.9, GD[2] + 1.6]} look={[1.4, 3.8, -2.5]} fov={50} shake={shake} />
    <PostFX {...MEAN} />
  </Class>
);

/* ============================== 5–7 — BABY ============================== */
const crawl = (t: number) => layer(m.kneel(), { torso: [0.9, 0, 0], lShoulder: [-1.2 + Math.sin(t * 8) * 0.4, 0, 0], rShoulder: [-1.2 - Math.sin(t * 8) * 0.4, 0, 0], neck: [-0.6, 0, 0] });
// "Then my baby sister crawled into class." : floor level — the baby crawls in between the desk legs
export const S05: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [lerp(-8, -1.0, t / 2.3), 0, 6.2];
  return (
    <Class>
      <C look={BABY} position={p} rotation={[0, Math.PI / 2, 0]} pose={crawl(t)} expression="smile" blinkSeed={6} />
      {KIDS.slice(0, 3).map((l, i) => (
        <C key={i} look={l} position={[[1.5, 4.4, -3.6][i], 0, [8.4, 7.4, 9.0][i]]} rotation={[0, -1.2, 0]} pose={m.idle(t, i)} expression="shock" blinkSeed={i} />
      ))}
      <Cam pos={[p[0] + 3.2, 1.0, p[2] + 4.2]} look={[p[0] + 0.6, 0.9, p[2]]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </Class>
  );
};

const BBD: V3 = [GD[0] - 0.85, DESK_Y, GD[2] + 0.2];
// "Goo gaga." : the baby has climbed onto the desk, face to face with the tiny girl
export const S06: React.FC<P> = ({ t, shake }) => (
  <Class>
    <C look={BABY} position={BBD} rotation={[0, 1.0, 0]} pose={m.idle(t, 6)} expression="grin" mouth={t < 0.8 ? (Math.sin(t * 14) + 1) * 0.3 : 0} blinkSeed={6} />
    <TinyGirl t={t} expr="shock" ry={-0.9} />
    <Cam pos={[GD[0] - 0.2, DESK_Y + 1.7, GD[2] + 5.4]} look={[GD[0] - 0.45, DESK_Y + 1.25, GD[2]]} fov={44} shake={shake} />
    <PostFX {...DAY} />
  </Class>
);

// "That means: she's my best friend." : the baby hugs her gently — hearts
export const S07: React.FC<P> = ({ t, shake }) => (
  <Class>
    <C look={BABY} position={[GD[0] - 0.55, DESK_Y, GD[2] + 0.15]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 6), m.hug())} expression="love" blinkSeed={6} />
    <TinyGirl t={t} expr={t > 0.7 ? "smile" : "shock"} ry={-1.1} />
    <HeartBurst t={t - 0.3} position={[GD[0] - 0.3, DESK_Y + 2.0, GD[2]]} n={9} size={0.45} />
    <Cam pos={[GD[0] + 0.7, DESK_Y + 1.7, GD[2] + 5.0]} look={[GD[0] - 0.3, DESK_Y + 1.2, GD[2]]} fov={44} shake={shake} />
    <PostFX {...GOLD} />
  </Class>
);

/* ============================== 8–9 — GROW ============================== */
// "The new girl smiled…" : extreme close — her face lights up, a warm golden glow
export const S08: React.FC<P> = ({ t, shake }) => {
  const hd = DESK_Y + 5.4 * TINY * 0.82;
  return (
    <Class>
      <TinyGirl t={t} expr={t > 0.4 ? "grin" : "smile"} ry={0} glow={clamp(t / 1.2)} />
      <Cam pos={[GD[0] + 0.05, hd + 0.05, GD[2] + lerp(1.4, 1.05, t / 1.5)]} look={[GD[0], hd - 0.02, GD[2]]} fov={38} shake={shake} />
      <PostFX {...GOLD} />
    </Class>
  );
};

const GF: V3 = [1.5, 0, 6.2];
// "…and grew. And grew. And grew." : three POPs — 0.2 → 0.6 → 1.2 → 1.9, bonking the ceiling
export const S09: React.FC<P> = ({ t, shake }) => {
  const steps = [0.0, 0.41, 0.87];
  const sz = [0.2, 0.62, 1.2, 1.92];
  let s = sz[0];
  steps.forEach((st, i) => {
    const u = ease.outBack(clamp((t - st) / 0.28));
    if (t >= st) s = lerp(sz[i], sz[i + 1], u);
  });
  const look = sized(GIRL0, s);
  return (
    <Class>
      <C look={look} position={GF} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), s > 1.8 ? { neck: [0.35, 0, 0], torso: [0.12, 0, 0] } : m.armsUp())} expression="grin" blinkSeed={5} />
      <pointLight position={[GF[0], headTopHD(look) * 0.6, GF[2] + 2 + s]} intensity={18} distance={14} color="#ffd27a" />
      {steps.map((st, i) => (
        <Pops key={i} t={t - st} at={[GF[0], headTopHD(sized(GIRL0, sz[i + 1])) * 0.6, GF[2]]} color="#ffd27a" n={16} r={1 + sz[i + 1] * 1.4} />
      ))}
      {KIDS.slice(0, 3).map((l, i) => (
        <C key={i} look={l} position={[[-3.2, 5.6, -5.4][i], 0, [8.6, 8.2, 5.6][i]]} rotation={[0, [0.9, -0.9, 1.2][i], 0]} pose={layer(m.idle(t, i), { neck: [-0.5, 0, 0] })} expression="shock" blinkSeed={i} />
      ))}
      <Cam pos={[GF[0] + 0.4, lerp(2.0, 5.2, ease.inOut(clamp(t / 1.5))), GF[2] + lerp(6, 13.5, ease.inOut(clamp(t / 1.5)))]} look={[GF[0], lerp(1.2, 6.2, ease.inOut(clamp(t / 1.5))), GF[2]]} fov={50} shake={shake} />
      <PostFX {...GOLD} />
    </Class>
  );
};

/* ============================== 10 — SCHOOL ============================== */
const GIANT = sized(GIRL0, 4.6);
// "Now she's taller than the school." : outside — she towers over the roof, waving; kids cheer below
export const S10: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.8));
  return (
    <SchoolFront showDetector={false} fog={[90, 260]} groundSize={400}>
      <C look={GIANT} position={[3, 0, -22]} rotation={[0, -0.1, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-2.9, 0, -0.3 + Math.sin(t * 6) * 0.25] })} expression="grin" blinkSeed={5} />
      <pointLight position={[3, 18, -10]} intensity={60} distance={40} color="#ffe1a8" />
      {KIDS.map((l, i) => (
        <C key={i} look={l} position={[-5 + i * 2.6, 0, 3 + (i % 2) * 1.4]} rotation={[0, Math.PI + (i - 2) * 0.12, 0]} pose={layer(m.idle(t, i), m.armsUp())} expression="grin" blinkSeed={i} />
      ))}
      <Cam pos={[lerp(-1, 0.5, k), lerp(2.6, 4.0, k), lerp(17, 22, k)]} look={[1.5, lerp(9, 13, k), -10]} fov={54} shake={shake} />
      <PostFX {...GOLD} />
    </SchoolFront>
  );
};

/* ============================== 11 — POCKET ============================== */
const MXP: V3 = [0, 0, 0];
// "And the bully? He fits in my pocket." : close on Max's chest — the shrunken bully peeks out of the shirt pocket (fahhh)
export const S11: React.FC<P> = ({ t, shake }) => {
  const s = MAX.size;
  const px = 0.42 * s;
  const py = 3.05 * s;
  const pz = 0.55 * s;
  const tiny = sized(BULLY0, 0.085);
  const peek = ease.outBack(clamp((t - 0.35) / 0.4));
  return (
    <SchoolFront showDetector={false}>
      <C look={MAX} position={MXP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), { neck: [0.35, 0, 0] })} expression="smug" blinkSeed={1} />
      {/* the pocket */}
      <mesh position={[px, py - 0.22, pz + 0.04]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.06]} />
        <meshStandardMaterial color="#f2b705" roughness={0.8} />
      </mesh>
      <mesh position={[px, py + 0.03, pz + 0.075]}>
        <boxGeometry args={[0.52, 0.05, 0.03]} />
        <meshStandardMaterial color="#d89a00" roughness={0.8} />
      </mesh>
      <C look={tiny} position={[px, py - 0.42 + peek * 0.15, pz]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 8), { lShoulder: [-2.6, 0, 0.2], rShoulder: [-2.6, 0, -0.2] })} expression={t > 1.0 ? "sad" : "shock"} blinkSeed={8} />
      <Cam pos={[px + 0.6, py + 0.8, pz + lerp(3.6, 3.1, t / 2.2)]} look={[px - 0.2, py + 0.45, pz]} fov={40} shake={shake} />
      <PostFX {...DAY} />
    </SchoolFront>
  );
};

/* ============================== 12 — CTA ============================== */
// "Comment how tall YOU would feel today." : Max (bully in pocket), the baby, the girl (now big) kneeling with them
export const S12: React.FC<P> = ({ t, shake }) => {
  const G = sized(GIRL0, 1.5);
  return (
    <SchoolFront showDetector={false}>
      <C look={G} position={[1.9, 0, 0]} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 5), m.kneel())} expression="grin" blinkSeed={5} />
      <C look={MAX} position={[-1.6, 0, 0.6]} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.9, 0, -0.2] })} expression="grin" blinkSeed={1} />
      <C look={BABY} position={[0.1, 0, 1.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 6), m.armsUp())} expression="grin" blinkSeed={6} />
      <Cam pos={[0, 4.0, 12]} look={[0.2, 3.0, 0]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SchoolFront>
  );
};
