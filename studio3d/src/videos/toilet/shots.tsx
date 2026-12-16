// "In my world, we live at the bottom of a giant's toilet." — 26 shots in the giant bathroom.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { HouseHD } from "../../engine/props3";
import { SneezeBurst } from "../../engine/props5";
import { SoundWaves } from "../../engine/fx2";
import { PostFX, type PostProps } from "../../engine/PostFX";
import {
  Bakery, BigCake, BUTTON, Exclaim, faceIn, GiantFinger, LookoutTower, MintBread, onLedge, PartyBanner,
  RIM_Y, RubberDuck, RuleSign, SHELF, StringLights, ToiletWorld, Toothpaste, FLOOR_Y,
} from "../../engine/props23";
import type { TownShotProps as P } from "../../engine/townKit";

/* ---------------- cast ---------------- */
const NAR: LookHD = { ...castHD.leo, shirt: "#e63946", sleeves: "long", decal: "none" };
const DAD: LookHD = { ...castHD.dadHome, hair: "cap", hairColor: "#ff7b00" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ffffff", pants: "#4f9d8f" };
const BABY: LookHD = { ...castHD.baby };
const GK: LookHD = { ...castHD.kid5, shirt: "#4cc9f0", iris: "#3fbf5a", hairColor: "#c47a2c" };
const GMOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const FOLK: LookHD[] = [
  castHD.grandma,
  { ...castHD.classmate, shirt: "#06d6a0" },
  { ...castHD.nerd },
  { ...castHD.artKid, shirt: "#ffd23f" },
  { ...castHD.teacher, shirt: "#bde0fe" },
  { ...castHD.reporter },
  { ...castHD.kid5, shirt: "#b15cff" },
  { ...castHD.mom, shirt: "#ff9f1c", hairColor: "#1b120c" },
  { ...castHD.dadHome, shirt: "#3a86ff", pattern: undefined },
  { ...castHD.classmate, shirt: "#ff4d6d", hair: "beanie", hairColor: "#ffd23f" },
];

/* ---------------- grading ---------------- */
const DAY: PostProps = { bloom: 0.6, threshold: 0.9, warm: 0.14, sat: 0.42, contrast: 0.22, vignette: 0.45, exposure: 0.92 };
const NIGHT: PostProps = { bloom: 1.15, threshold: 0.72, warm: -0.04, sat: 0.45, contrast: 0.2, vignette: 0.6, exposure: 1.0 };
const PARTY: PostProps = { bloom: 1.2, threshold: 0.7, warm: 0.2, sat: 0.5, contrast: 0.18, vignette: 0.55, exposure: 1.02 };
const DRAMA: PostProps = { bloom: 0.9, threshold: 0.8, warm: -0.1, sat: 0.3, contrast: 0.24, vignette: 0.62, exposure: 0.98 };

/* ---------------- places ---------------- */
const PLAZA = onLedge(34, 0);
const TOWER_PHI = (140 * Math.PI) / 180;
const TOWER = onLedge(52, TOWER_PHI);
const BAKE_PHI = (-50 * Math.PI) / 180;
const BAKERY = onLedge(38, BAKE_PHI);
const SIGN_PHI = (25 * Math.PI) / 180;
const SIGN = onLedge(33, SIGN_PHI);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** point at distance d from p toward the pool (and h up) */
const inFrom = (r: number, phi: number, d: number, h: number): V3 => onLedge(r - d, phi, h);

/** Giant kid/mom: head centre at `head`, body hanging away; pitch < 0 leans the face down over the bowl. */
const Giant: React.FC<{ look: LookHD; head: V3; s?: number; pitch?: number; yaw?: number; expression?: React.ComponentProps<typeof C>["expression"]; mouth?: number; pose?: React.ComponentProps<typeof C>["pose"]; seed?: number }> = ({
  look, head, s = 95, pitch = 0, yaw = Math.PI, expression = "neutral", mouth = 0, pose, seed = 9,
}) => (
  <group position={head} rotation={[pitch, yaw, 0]}>
    <group scale={s} position={[0, -headCenterHD(look) * s, 0]}>
      <C look={look} pose={pose} expression={expression} mouth={mouth} blinkSeed={seed} />
    </group>
  </group>
);

/** Crowd at the plaza, facing the cake / sky. */
const Crowd: React.FC<{ t: number; mode?: "idle" | "whisper" | "scream" | "cheer" | "blown" | "look"; n?: number; k?: number }> = ({ t, mode = "idle", n = 10, k = 0 }) => (
  <group>
    {FOLK.slice(0, n).map((lk, i) => {
      const a = -1.2 + (i / (n - 1)) * 2.4;
      const r = 6 + (i % 3) * 1.6;
      const base: V3 = [PLAZA[0] + Math.sin(a) * r, 0, PLAZA[2] + Math.cos(a) * r * 0.6 - 1];
      const ry = Math.atan2(PLAZA[0] - base[0], PLAZA[2] - base[2]);
      let pose = m.idle(t, i);
      let ex: React.ComponentProps<typeof C>["expression"] = "smile";
      let pos = base;
      let rot = ry;
      if (mode === "whisper") pose = layer(m.idle(t, i), { rShoulder: [-2.1, 0, 0.55], neck: [0.1, 0, 0] });
      if (mode === "cheer") (pose = layer(m.idle(t, i), m.armsUp())), (ex = "grin");
      if (mode === "look") (pose = layer(m.idle(t, i), m.nervous(), { neck: [-0.6, 0, 0] })), (ex = "shock");
      if (mode === "scream") {
        const dir = i % 2 ? 1 : -1;
        pos = [base[0] + dir * t * 4, 0, base[2] + t * 3];
        rot = dir * 1.2;
        pose = layer(m.run(t + i * 0.1, 1.6), m.armsUp());
        ex = "shock";
      }
      if (mode === "blown") {
        const kk = ease.out(Math.min(1, k));
        pos = [base[0] * (1 + kk * 0.15), 0, base[2] + kk * 3];
        pose = layer(m.idle(t, i), m.cover(), { torso: [-0.5 * kk, 0, 0] });
        ex = "shock";
      }
      return <C key={i} look={lk} position={pos} rotation={[0, rot, 0]} pose={pose} expression={ex} blinkSeed={i + 3} />;
    })}
  </group>
);

const Party: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <PartyBanner position={add(PLAZA, [0, 0, 11])} rotation={[0, Math.PI, 0]} t={t} />
    <StringLights a={add(PLAZA, [-12, 8, 6])} b={add(PLAZA, [12, 8, 6])} t={t} n={20} sag={2.2} />
    <StringLights a={add(PLAZA, [-12, 7, -3])} b={add(PLAZA, [12, 7.5, 6])} t={t + 3} n={20} sag={1.8} />
    <BigCake position={PLAZA} t={t} />
    {[-9, 9].map((x) => <pointLight key={x} position={add(PLAZA, [x, 6, 1])} color="#ff8fd0" intensity={40} distance={22} decay={2} />)}
  </group>
);

/* ================================ shots ================================ */

// 1 — "In my world, we live at the bottom of a giant's toilet." : crane down from above the rim into the tiny town around the water
export const W01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.0));
  return (
    <ToiletWorld t={t} shadowSize={95}>
      <Crowd t={t} n={6} />
      <Cam pos={[lerp(8, 10, k), lerp(150, 30, k), lerp(30, 72, k)]} look={[0, lerp(0, 3, k), lerp(-5, 20, k)]} fov={60} shake={shake} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

// 2 — "The sky is the lid. When it closes, it's night." : from a street, looking up; the lid swings shut, glow stickers come on
export const W02: React.FC<P> = ({ t, shake }) => {
  const lid = ease.inOut(prog(t, 0.9, 2.0));
  return (
    <ToiletWorld t={t} lid={lid} shadowSize={95}>
      <C look={NAR} position={onLedge(30, 0.35)} rotation={[0, faceIn(0.35) + Math.PI, 0]} pose={layer(m.idle(t, 1), { neck: [-0.7, 0, 0] })} expression={lid > 0.9 ? "shock" : "smile"} blinkSeed={1} />
      <Cam pos={onLedge(23, 0.4, 2.2)} look={[0, 70, -20]} fov={70} shake={shake} far={2500} />
      <PostFX {...(lid > 0.5 ? NIGHT : DAY)} />
    </ToiletWorld>
  );
};

// 3 — "When the giant turns on the light, it's morning." : dark town, then the ceiling lamp clicks on and floods the bowl
export const W03: React.FC<P> = ({ t, shake }) => {
  const light = t < 1.0 ? 0 : 1;
  return (
    <ToiletWorld t={t} light={light} lid={0}>
      <Crowd t={t} n={7} mode={light ? "cheer" : "idle"} />
      <Cam pos={add(PLAZA, [4, 4, -16])} look={[0, 16, 60]} fov={64} shake={shake} far={2500} />
      <PostFX {...(light ? DAY : NIGHT)} exposure={light ? 1.0 + 0.4 * Math.exp(-(t - 1) * 4) : 1} />
    </ToiletWorld>
  );
};

// 4 — "There's only one rule in town." : the narrator stands by the town's rule sign, finger to lips
export const W04: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={SIGN} shadowSize={25}>
    <RuleSign position={SIGN} rotation={[0, faceIn(SIGN_PHI), 0]} />
    <C look={NAR} position={onLedge(30.5, SIGN_PHI - 0.09)} rotation={[0, faceIn(SIGN_PHI) - 0.3, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.2, 0.3, 0.35], neck: [0.05, 0, 0] })} expression="smug" blinkSeed={1} />
    <Cam pos={inFrom(33, SIGN_PHI - 0.07, 13, 4.4)} look={onLedge(32, SIGN_PHI - 0.04, 3.6)} fov={46} shake={shake} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 5 — "Never. Make. Noise." : the sign punches in, townsfolk tiptoe past
export const W05: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={SIGN} shadowSize={25}>
    <RuleSign position={SIGN} rotation={[0, faceIn(SIGN_PHI), 0]} />
    {[0, 1].map((i) => {
      const phi = SIGN_PHI - 0.22 + t * 0.06 + i * 0.07;
      return <C key={i} look={FOLK[i + 2]} position={onLedge(29 - i * 1.5, phi)} rotation={[0, faceIn(phi) - 0.9, 0]} pose={layer(m.walk(t * 0.6 + i, 0.5), { lShoulder: [-0.8, 0, 0.3], rShoulder: [-0.8, 0, -0.3] })} expression="shock" blinkSeed={i + 4} />;
    })}
    <Cam pos={inFrom(33, SIGN_PHI, lerp(10, 8, prog(t, 0, 1.3)), 4.8)} look={onLedge(33, SIGN_PHI, 4.6)} fov={42} shake={shake} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 6 — "Because noise wakes up the giant." : outside view — the whole bathroom, the toilet, the dark doorway where the giant sleeps
export const W06: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} light={0.35} shadowSize={260} door={0.35}>
    <Cam pos={[lerp(300, 260, t / 2), 40, 420]} look={[40, 60, 0]} fov={54} shake={shake} far={3000} />
    <PostFX {...DRAMA} />
  </ToiletWorld>
);

// 7 — "My dad is the town lookout. Bell, binoculars…" : dad proudly on top of the lookout tower, binoculars up
export const W07: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={TOWER} shadowSize={30}>
    <LookoutTower position={TOWER} rotation={[0, faceIn(TOWER_PHI), 0]} t={t} ring={t > 1.4 ? 1 : 0} />
    <C look={DAD} position={onLedge(50.2, TOWER_PHI + 0.035, 14.25)} rotation={[0, faceIn(TOWER_PHI) + 0.2, 0]} pose={layer(m.idle(t, 7), m.handsHips(), { neck: [-0.15, 0, 0] })} expression="smug" blinkSeed={7} />
    <Cam pos={inFrom(52, TOWER_PHI + 0.2, 20, lerp(12, 17, ease.out(prog(t, 0, 2.9))))} look={add(TOWER, [0, 16.5, 0])} fov={40} shake={shake} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 8 — "…and he's scared of heights." : dad clinging to the post, legs shaking, eyes squeezed
export const W08: React.FC<P> = ({ t, shake }) => {
  const sh = Math.sin(t * 40) * 0.05;
  return (
    <ToiletWorld t={t} shadowAt={TOWER} shadowSize={30}>
      <LookoutTower position={TOWER} rotation={[0, faceIn(TOWER_PHI), 0]} t={t} />
      <C look={DAD} position={add(onLedge(52 - 2.3, TOWER_PHI + 0.045), [sh, 14.25, 0])} rotation={[0, faceIn(TOWER_PHI) - 0.5, 0]} pose={layer(m.hug(), { lHip: [0.2 + sh * 3, 0, 0.1], rHip: [-0.2 - sh * 3, 0, -0.1], neck: [0.2, 0, 0] })} expression="shock" blinkSeed={7} />
      <Cam pos={inFrom(52, TOWER_PHI + 0.1, 11, 17.5)} look={add(TOWER, [0, 16.2, 0])} fov={44} shake={shake + 0.04} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

// 9 — "My mom bakes bread from the giant's toothpaste. Mint. Every day." : mom squeezes the giant tube into dough at her mint bakery
export const W09: React.FC<P> = ({ t, shake }) => {
  const sq = 0.5 + 0.5 * Math.sin(t * 2.2);
  return (
    <ToiletWorld t={t} shadowAt={BAKERY} shadowSize={25}>
      <Bakery position={BAKERY} rotation={[0, faceIn(BAKE_PHI), 0]} />
      <Toothpaste position={add(onLedge(38, BAKE_PHI + 0.27), [0, 2.4, 0])} rotation={[0, faceIn(BAKE_PHI) + Math.PI, 0]} squeeze={sq} />
      <C look={MOM} position={onLedge(33.5, BAKE_PHI + 0.05)} rotation={[0, faceIn(BAKE_PHI) - 0.25, 0]} pose={layer(m.idle(t, 2), m.holdOut())} expression="smile" blinkSeed={2} holdR={<MintBread position={[0, -1.0, 0.4]} />} />
      <C look={FOLK[1]} position={onLedge(30, BAKE_PHI - 0.12)} rotation={[0, faceIn(BAKE_PHI) + 0.6, 0]} pose={layer(m.idle(t, 5), m.holdItem())} expression="sad" blinkSeed={5} holdR={<MintBread position={[0, -1.0, 0.4]} />} />
      <Cam pos={inFrom(38, BAKE_PHI - 0.04, 15, 5.5)} look={onLedge(36, BAKE_PHI + 0.05, 3.6)} fov={46} shake={shake} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

const BABY_AT = add(PLAZA, [2.4, 0, -3.5]);
// 10 — "But my baby sister? She has never been quiet." : baby wailing, sound rings ripple out over the water
export const W10: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={BABY_AT} shadowSize={18}>
    <C look={BABY} position={BABY_AT} rotation={[0, Math.PI + 0.2, 0]} pose={layer(m.idle(t, 3), m.armsUp())} expression="angry" mouth={0.6 + 0.4 * Math.sin(t * 18)} blinkSeed={3} />
    <SoundWaves t={t} position={add(BABY_AT, [0, 2.0, -0.6])} rotation={[0, Math.PI, 0]} color="#ffd166" strength={1.2} />
    <Cam pos={add(BABY_AT, [-1.2, 2.2, -6.5])} look={add(BABY_AT, [0, 1.6, 0])} fov={44} shake={shake + 0.02} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 11 — "Not once." : the whole street covering their ears around her
export const W11: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={BABY_AT} shadowSize={25}>
    <C look={BABY} position={BABY_AT} rotation={[0, Math.PI + 0.2, 0]} pose={layer(m.idle(t, 3), m.armsUp())} expression="angry" mouth={0.8} blinkSeed={3} />
    {FOLK.slice(0, 6).map((lk, i) => {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      return <C key={i} look={lk} position={add(BABY_AT, [Math.sin(a) * 5, 0, Math.cos(a) * 5])} rotation={[0, a + Math.PI, 0]} pose={layer(m.idle(t, i), m.cover())} expression="shock" blinkSeed={i} />;
    })}
    <SoundWaves t={t} position={add(BABY_AT, [0, 2.0, 0])} rotation={[-Math.PI / 2, 0, 0]} color="#ffd166" strength={1.4} />
    <Cam pos={add(BABY_AT, [0, 12, -13])} look={add(BABY_AT, [0, 1.2, 0])} fov={46} shake={shake} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 12 — "Tonight, the town threw a party. Fifty years without a flush." : lid closed, party lights, banner
export const W12: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} lid={1} shadowAt={PLAZA}>
    <Party t={t} />
    <Crowd t={t} mode="cheer" />
    <Cam pos={add(PLAZA, [lerp(-4, 2, t / 3.5), 7, -17])} look={add(PLAZA, [0, 5.5, 4])} fov={52} shake={shake} far={2500} />
    <PostFX {...PARTY} />
  </ToiletWorld>
);

// 13 — "Cake, lights, and everyone whispering happy birthday." : candles flicker, everyone hand-to-mouth whispering
export const W13: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} lid={1} shadowAt={PLAZA}>
    <Party t={t} />
    <Crowd t={t} mode="whisper" />
    <Cam pos={add(PLAZA, [3, lerp(5.5, 4.6, t / 3), -9])} look={add(PLAZA, [0, 3.6, 1])} fov={48} shake={shake} far={2500} />
    <PostFX {...PARTY} />
  </ToiletWorld>
);

// 14 — "Then my sister sneezed." : candle-lit close-up of the baby, nose twitching… the in-breath
export const W14: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} lid={1} shadowAt={BABY_AT} shadowSize={18}>
    <Party t={t} />
    <C look={BABY} position={BABY_AT} rotation={[0, Math.PI - 0.3, 0]} pose={layer(m.idle(t, 3), { neck: [-0.3 * prog(t, 0, 1.4), 0, 0], torso: [-0.15 * prog(t, 0, 1.4), 0, 0] })} expression="sneeze" blinkSeed={3} />
    <Cam pos={add(BABY_AT, [-0.9, 2.7, lerp(-4.6, -3.4, prog(t, 0, 1.6))])} look={add(BABY_AT, [0, 2.55, 0])} fov={40} shake={shake} far={2500} />
    <PostFX {...PARTY} />
  </ToiletWorld>
);

// 15 — "Achoo!" : the sneeze blasts across the party — streamers, cake wobble, everyone blown back
export const W15: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} lid={1} shadowAt={PLAZA}>
    <Party t={t} />
    <Crowd t={t} mode="blown" k={t * 3} />
    <C look={BABY} position={BABY_AT} rotation={[0, Math.PI - 0.3, 0]} pose={layer(m.idle(t, 3), { torso: [0.3, 0, 0], neck: [0.3, 0, 0] })} expression="sneeze" blinkSeed={3} />
    <SneezeBurst position={add(BABY_AT, [0, 1.6, -0.5])} rotation={[0, Math.PI - 0.3, 0]} t={t} size={3} reach={2.4} />
    <Cam pos={add(PLAZA, [6, 6, -15])} look={add(PLAZA, [0, 3, 0])} fov={52} shake={shake + 0.12 * Math.exp(-t * 3)} far={2500} />
    <PostFX {...PARTY} />
  </ToiletWorld>
);

// 16 — "The lid opened." : from the plaza looking up — the lid swings up, blinding light pours in
export const W16: React.FC<P> = ({ t, shake }) => {
  const lid = 1 - ease.out(prog(t, 0.15, 1.1));
  return (
    <ToiletWorld t={t} lid={lid} shadowAt={PLAZA}>
      <Party t={t} />
      <Crowd t={t} mode="look" />
      <Cam pos={add(PLAZA, [0, 2.5, -14])} look={[0, 60, -60]} fov={70} shake={shake} far={2500} />
      <PostFX {...(lid > 0.5 ? PARTY : DRAMA)} exposure={1 + 0.5 * Math.exp(-Math.max(0, t - 0.6) * 3) * (lid < 0.5 ? 1 : 0)} />
    </ToiletWorld>
  );
};

// 17 — "A giant eye looked down." : a giant kid's face fills the sky over the rim, green eye blinking
export const W17: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={PLAZA}>
    <Party t={t} />
    <Giant look={GK} head={[0, lerp(165, 140, ease.out(prog(t, 0, 1.2))), 40]} pitch={-1.15} expression="neutral" />
    <Cam pos={add(PLAZA, [0, 3, -6])} look={[0, 120, 40]} fov={62} shake={shake} far={2500} />
    <PostFX {...DRAMA} />
  </ToiletWorld>
);

// 18 — "A giant kid. With his finger on the button." : outside — the huge finger hovers over the chrome flush button
export const W18: React.FC<P> = ({ t, shake }) => {
  const press = t > 1.55 ? ease.out(prog(t, 1.55, 1.75)) : 0;
  const y = BUTTON[1] + 1.6 + lerp(40, 4, ease.inOut(prog(t, 0, 1.3))) - press * 3;
  return (
    <ToiletWorld t={t} press={press} shadowAt={BUTTON} shadowSize={80}>
      <GiantFinger position={[BUTTON[0] + 2, y, BUTTON[2] + 6]} scale={3} rotation={[0.25, 0, 0]} />
      <Cam pos={[70, BUTTON[1] + 70, BUTTON[2] + 110]} look={[0, BUTTON[1] + 8, BUTTON[2]]} fov={46} shake={shake} far={2500} />
      <PostFX {...DRAMA} />
    </ToiletWorld>
  );
};

// 19 — "Everyone screamed. Dad rang the bell. Too late." : crowd scatters, dad bangs the bell at last
export const W19: React.FC<P> = ({ t, shake }) => {
  const bell = t > 1.0;
  return (
    <ToiletWorld t={t} shadowAt={bell ? TOWER : PLAZA} shadowSize={40}>
      {!bell && (
        <>
          <Party t={t} />
          <Crowd t={t} mode="scream" />
          <Cam pos={add(PLAZA, [0, 5, -15])} look={add(PLAZA, [0, 3, 2])} fov={52} shake={shake + 0.03} far={2500} />
        </>
      )}
      {bell && (
        <>
          <LookoutTower position={TOWER} rotation={[0, faceIn(TOWER_PHI), 0]} t={t} ring={1} />
          <C look={DAD} position={add(TOWER, [0, 14.25, 0])} rotation={[0, faceIn(TOWER_PHI) + 0.2, 0]} pose={layer(m.idle(t, 7), { rShoulder: [-2.9 + Math.sin(t * 18) * 0.35, 0, 0.1], neck: [-0.3, 0, 0] })} expression="shock" blinkSeed={7} />
          <Exclaim position={add(TOWER, [1.6, 22.5, 0])} t={t - 1} />
          <Cam pos={inFrom(52, TOWER_PHI + 0.1, 12, 15)} look={add(TOWER, [0, 18, 0])} fov={46} shake={shake + 0.03} far={2500} />
        </>
      )}
      <PostFX {...DRAMA} />
    </ToiletWorld>
  );
};

// 20 — "But my sister just waved." : the baby alone on the plaza, waving up at the giant
export const W20: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} shadowAt={BABY_AT} shadowSize={25}>
    <BigCake position={PLAZA} t={t} lit={0} />
    <C look={BABY} position={BABY_AT} rotation={[0, 0, 0]} pose={layer(m.idle(t, 3), m.wag(t), { neck: [-0.6, 0, 0] })} expression="grin" blinkSeed={3} />
    <Cam pos={add(BABY_AT, [0.8, 1.4, 4.2])} look={add(BABY_AT, [0, 2.3, 0])} fov={46} shake={shake} far={2500} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 21 — "Goo gaga." : close on the baby's tiny mouth, then the giant's eyes widen
export const W21: React.FC<P> = ({ t, shake }) => {
  const g = t > 0.75;
  return (
    <ToiletWorld t={t} shadowAt={BABY_AT} shadowSize={18}>
      <C look={BABY} position={BABY_AT} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 3), m.wag(t), { neck: [-0.5, 0, 0] })} expression="grin" mouth={g ? 0 : 0.5 + 0.5 * Math.sin(t * 16)} blinkSeed={3} />
      <Giant look={GK} head={[0, 140, 40]} pitch={-1.15} expression={g ? "shock" : "neutral"} />
      {!g && <Cam pos={add(BABY_AT, [0.4, 2.0, -3.2])} look={add(BABY_AT, [0, 1.7, 0])} fov={40} shake={shake} far={2500} />}
      {g && <Cam pos={add(BABY_AT, [0, 1, -1])} look={[0, 130, 50]} fov={46} shake={shake} far={2500} />}
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

// 22 — "The giant kid smiled. He lowered his rubber duck." : the giant grins, a huge glossy duck descends onto the water
export const W22: React.FC<P> = ({ t, shake }) => {
  const dy = lerp(150, 3, ease.inOut(prog(t, 0.9, 2.9)));
  return (
    <ToiletWorld t={t} shadowAt={[0, 0, 0]} shadowSize={60}>
      <Giant look={GK} head={[0, 150, 50]} pitch={-1.1} expression="grin" />
      <RubberDuck position={[0, dy, 0]} rotation={[0, -0.6, 0]} scale={9} t={t} bob={dy < 5 ? 1 : 0} />
      <Cam pos={[9, 5, -25]} look={[0, lerp(95, 25, prog(t, 0.8, 2.9)), lerp(35, 5, prog(t, 0.8, 2.9))]} fov={64} shake={shake} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

// 23 — "We all climbed on, and he lifted the whole town out." : everyone on the duck's back, rising out over the rim
export const W23: React.FC<P> = ({ t, shake }) => {
  const up = ease.inOut(prog(t, 1.0, 3.0));
  const y = lerp(0, 120, up);
  const riders: [LookHD, V3][] = [[NAR, [-2, 7.6, 2]], [DAD, [1.5, 6.8, 3.2]], [MOM, [3, 6.6, 0.5]], [BABY, [0, 7.4, -0.5]], [FOLK[0], [-4.5, 5.5, 0.2]], [FOLK[1], [-1, 7, -3]], [FOLK[3], [4.8, 4.8, -2]], [FOLK[6], [-3.6, 6.4, -2.6]]];
  return (
    <ToiletWorld t={t} shadowAt={[0, y, 0]} shadowSize={50}>
      <group position={[0, y, 0]} rotation={[0, -0.6, 0]}>
        <RubberDuck scale={9} t={t} bob={1} />
        {riders.map(([lk, p], i) => (
          <C key={i} look={lk} position={p} rotation={[0, 1.2 + (i % 3) * 0.4, 0]} pose={layer(m.idle(t, i), i % 2 ? m.wag(t + i) : m.armsUp())} expression="grin" blinkSeed={i} />
        ))}
      </group>
      <Cam pos={[38, lerp(14, 150, up), 30]} look={[0, y + 6, 0]} fov={52} shake={shake} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

/* the shelf scenes: castle at SHELF + (-30, 0, 0); battlement walk at local y 60, z ~ 12 */
const CASTLE: V3 = [SHELF[0] - 30, SHELF[1], SHELF[2]];
const onWall = (x: number): V3 => [CASTLE[0] + x, CASTLE[1] + 60, CASTLE[2] + 14];
const WALL_CREW: [LookHD, number][] = [[NAR, -6], [BABY, -1], [MOM, 4], [DAD, 9], [FOLK[0], -16], [FOLK[2], 16], [FOLK[3], -26], [FOLK[6], 26]];
const Crew: React.FC<{ t: number; wave?: boolean; ex?: React.ComponentProps<typeof C>["expression"] }> = ({ t, wave = true, ex = "grin" }) => (
  <group>
    {WALL_CREW.map(([lk, x], i) => (
      <C key={i} look={lk} position={onWall(x)} rotation={[0, (i % 2 ? -0.2 : 0.2), 0]} pose={layer(m.idle(t, i), wave && i % 2 === 0 ? m.wag(t + i) : {})} expression={ex} blinkSeed={i} />
    ))}
    <HouseHD position={[CASTLE[0] + 75, CASTLE[1], CASTLE[2] + 4]} scale={0.5} wall="#ffc8dd" roof="#c9184a" garage={false} />
    <HouseHD position={[CASTLE[0] - 85, CASTLE[1], CASTLE[2] + 6]} rotation={[0, 0.3, 0]} scale={0.5} wall="#bde0fe" roof="#3a5a9b" garage={false} />
  </group>
);

// 24 — "Now we live in his toy castle on the bathroom shelf." : push in on the pastel castle; the town waves from the battlements
export const W24: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.0));
  return (
    <ToiletWorld t={t} town={false} shadowAt={CASTLE} shadowSize={110}>
      <Crew t={t} />
      <Cam pos={[CASTLE[0] + lerp(70, 15, k), CASTLE[1] + lerp(100, 72, k), CASTLE[2] + lerp(260, 60, k)]} look={add(CASTLE, [0, lerp(55, 62, k), 10])} fov={48} shake={shake} far={2500} />
      <PostFX {...DAY} />
    </ToiletWorld>
  );
};

// 25 — "His mom thinks he's talking to his toys." : the giant kid chats to the castle; his mom watches from the door, eyebrow up
export const W25: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} town={false} door={1} shadowAt={CASTLE} shadowSize={140}>
    <Crew t={t} wave={false} />
    <Giant look={GK} head={[CASTLE[0] + 40, CASTLE[1] - 10, CASTLE[2] + 200]} pitch={0.25} expression="grin" mouth={0.5 + 0.5 * Math.sin(t * 14)} pose={m.holdOut()} />
    <Giant look={GMOM} head={[-120, FLOOR_Y + headCenterHD(GMOM) * 95, 330]} yaw={Math.PI + 0.2} expression="neutral" pose={m.crossArms()} seed={4} />
    <Cam pos={[CASTLE[0] - 20, CASTLE[1] + 85, CASTLE[2] - 10]} look={[CASTLE[0] + 70, CASTLE[1] + 40, CASTLE[2] + 290]} fov={64} shake={shake} far={3000} />
    <PostFX {...DAY} />
  </ToiletWorld>
);

// 26 — "Follow for part two. His mom found us." : the mom's huge eye peers right at the castle; the town freezes
export const W26: React.FC<P> = ({ t, shake }) => (
  <ToiletWorld t={t} town={false} door={1} shadowAt={CASTLE} shadowSize={110}>
    <Crew t={t} wave={false} ex="shock" />
    <Giant look={GMOM} head={[CASTLE[0] + 5, CASTLE[1] + 75, CASTLE[2] + lerp(170, 120, ease.out(prog(t, 0.8, 1.8)))]} pitch={-0.1} expression="shock" seed={4} />
    <Cam pos={[CASTLE[0] - 4, CASTLE[1] + 84, CASTLE[2] - 22]} look={[CASTLE[0] + 5, CASTLE[1] + 66, CASTLE[2] + 120]} fov={62} shake={shake} far={3000} />
    <PostFX {...DRAMA} />
  </ToiletWorld>
);

export { RIM_Y };
