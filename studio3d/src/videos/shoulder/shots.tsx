// "In this world, when you cry, the shoulder of the person who loves you most gets wet." — 24 shots.
// Max's shoulder soaks every Sunday at seven… it was Grandpa, waiting for a call that stopped.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom, SunsetStreet } from "../../engine/sets4";
import { BedroomHD } from "../../engine/sets3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Desk, TV } from "../../engine/props";
import { Puppy } from "../../engine/props4";
import { Mug } from "../../engine/props9";
import { SmartPhone } from "../../engine/props12";
import { WallClock } from "../../engine/props13";
import { DripRain, Steam, Tears, WetShoulder } from "../../engine/props19";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;
const talk = (t: number, frame: number) => m.talk(t, mouthAt(frame));

const MAX: LookHD = { ...castHD.leo, shirt: "#5d8fc9", decal: "none", hairColor: "#3a2414", iris: "#5a3a1f" };
const GPA: LookHD = { ...castHD.dadHome, hairColor: "#ededed", shirt: "#8a7356", pattern: undefined, pants: "#4a4a54", skin: "#e2b597", beard: true, jacket: "#5e4b3a" };
const MOM = castHD.mom;
const DAD = castHD.dadHome;
const BABY = castHD.baby;
const LILY: LookHD = { ...castHD.promGirl };
const FRIEND = castHD.classmate;
const KIDS: LookHD[] = [castHD.nerd, castHD.cloneKid, castHD.artKid];
const GIRL: LookHD = { ...castHD.artKid };
const ADULT_B: LookHD = { ...castHD.mom, hair: "short", hairColor: "#c7602b", shirt: "#f4a261" };

const GOLD: PostProps = { bloom: 0.85, threshold: 0.92, warm: 0.8, sat: 0.28, contrast: 0.18, vignette: 0.45, exposure: 0.95 };
const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.45, sat: 0.16, contrast: 0.16, vignette: 0.55, lift: 1.3 };
const BLUE: PostProps = { bloom: 0.7, threshold: 0.92, warm: -0.1, sat: 0.05, contrast: 0.22, vignette: 0.6, lift: 1.0, exposure: 0.74 };
const CLASSP: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.55, sat: 0.24, contrast: 0.16, vignette: 0.42 };
const MEMORY: PostProps = { bloom: 1.1, threshold: 0.8, warm: 1.1, sat: -0.35, contrast: 0.1, vignette: 0.65, lift: 1.2, grain: 0.06 };
const WARMN: PostProps = { bloom: 1.1, threshold: 0.82, warm: 0.9, sat: 0.22, contrast: 0.14, vignette: 0.5, lift: 1.35 };

/* ================================ OPENING ================================ */
const GPOS: V3 = [-0.9, 0, 0.6];
const MAPOS: V3 = [1.3, 0, -0.6];
// 1 — premise: a little girl cries… her mom's shoulder darkens (boom 4.02)
export const W01: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 1.2, 4.0));
  return (
    <SunsetStreet>
      <C look={GIRL} position={GPOS} rotation={[0, 0.4, 0]} pose={layer(m.idle(t, 2), { neck: [0.25, 0, 0] })} expression="sad" blinkSeed={2} />
      <Tears look={GIRL} at={GPOS} ry={0.4} k={prog(t, 0.3, 1.0)} t={t} />
      <C look={ADULT_B} position={MAPOS} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 5), t > 3.2 ? { neck: [0.35, 0, 0.5] } : {})} expression={t > 3.4 ? "shock" : "neutral"} blinkSeed={5} />
      <WetShoulder look={ADULT_B} at={MAPOS} ry={-0.5} k={k} t={t} side={1} />
      <Cam pos={[lerp(0.6, 0.3, t / 5), 4.6, lerp(9.6, 8.0, ease.inOut(prog(t, 0, 5)))]} look={[0.3, 3.8, 0]} fov={46} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

const BED: V3 = [5, 0, -5.6];
const MBED: V3 = [1.6, 0, -3.0];
const BBED: V3 = [2.7, 0, -1.6];
// 2 — "A baby cries in the night. Her mom's shoulder gets soaked."
export const W02: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD night>
    <C look={BABY} position={BBED} rotation={[0, -0.6, 0]} pose={m.idle(t * 2, 1)} expression="sad" mouth={(Math.sin(t * 9) + 1) * 0.3} blinkSeed={3} />
    <Tears look={BABY} at={BBED} ry={-0.6} k={1} t={t} />
    <C look={MOM} position={MBED} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 2), m.holdOut())} expression="sad" blinkSeed={2} />
    <WetShoulder look={MOM} at={MBED} ry={0.5} k={ease.inOut(prog(t, 0.6, 2.6))} t={t} side={1} />
    <Cam pos={[2.6, 5.0, lerp(8.6, 7.8, t / 3.3)]} look={[2.6, 3.0, -3.4]} fov={48} shake={shake} />
    <PostFX {...BLUE} />
  </BedroomHD>
);

const SOFA_D: V3 = [2.4, 0, -6.4];
const SOFA_M: V3 = [4.6, 0, -6.4];
// 3 — "Dad cried when his team lost." : TV glow, dad sobbing, mom next to him
export const W03: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.7} keyTarget={[3, 2, -6]}>
    <TV position={[3.4, 3.4, 4.6]} rotation={[0, Math.PI, 0]} />
    <C look={DAD} position={SOFA_D} rotation={[0, 0, 0]} pose={layer(m.idle(t, 4), m.cover())} expression="sad" blinkSeed={4} />
    <Tears look={DAD} at={SOFA_D} k={1} t={t} />
    <C look={MOM} position={SOFA_M} rotation={[0, -0.15, 0]} pose={m.idle(t, 2)} expression="neutral" blinkSeed={2} />
    <pointLight position={[3.4, 3.6, -2]} color="#7ec8ff" intensity={14} distance={9} decay={2} />
    <Cam pos={[3.5, 4.8, lerp(4.8, 4.0, t / 1.8)]} look={[3.5, 3.9, -6.4]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 4 — "Mom checked her shoulder." : she turns her head to look
export const W04: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.1, 0.8));
  return (
    <NightLivingRoom lamp={0.7} keyTarget={[3, 2, -6]}>
      <C look={MOM} position={SOFA_M} rotation={[0, -0.15, 0]} pose={layer(m.idle(t, 2), { neck: [0.35 * k, 0, 0.55 * k] })} expression="neutral" blinkSeed={2} />
      <C look={DAD} position={SOFA_D} rotation={[0, 0, 0]} pose={layer(m.idle(t, 4), m.cover())} expression="sad" blinkSeed={4} />
      <pointLight position={[4.6, 3.6, -2]} color="#7ec8ff" intensity={12} distance={9} decay={2} />
      <Cam pos={[3.5, 4.8, lerp(4.0, 3.4, t / 1.7)]} look={[3.7, 3.9, -6.4]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 5 — "Dry." (boom) : deadpan close on the dry shoulder
export const W05: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.7} keyTarget={[3, 2, -6]}>
    <C look={MOM} position={SOFA_M} rotation={[0, -0.15, 0]} pose={layer(m.idle(t, 2), { neck: [0.3, 0, 0.5] })} expression="angry" blinkSeed={2} />
    <pointLight position={[4.6, 3.6, -2]} color="#7ec8ff" intensity={12} distance={9} decay={2} />
    <Cam pos={[4.6, 4.7, -2.2]} look={[4.8, 4.3, -6.4]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

const DOG: V3 = [0.6, 0, -4.6];
// 6 — "The dog was soaking wet." (fahhh) : the drenched dog, dripping
export const W06: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.7} keyTarget={[1, 1, -5]}>
    <Puppy position={DOG} rotation={[0, 0.5, 0]} scale={1.3} t={t} color="#6b4a2c" wag={0.2} />
    <DripRain at={[DOG[0], 0, DOG[2]]} t={t} w={1.6} h={1.6} n={18} />
    <Cam pos={[DOG[0] + 0.8, 2.2, DOG[2] + lerp(4.4, 3.8, t / 2)]} look={[DOG[0], 1.1, DOG[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

/* ================================ MAX ================================ */
const MROOM: V3 = [0.4, 0, -3.0];
const CLOCK: V3 = [-6.0, 7.0, -9.85];
// 7 — "And then there was Max. Twelve years old." : his bedroom at dusk
export const W07: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD>
    <C look={MAX} position={MROOM} rotation={[0, 0.2, 0]} pose={m.idle(t, 1)} expression="smile" blinkSeed={1} />
    <Cam pos={[MROOM[0] + 0.6, 4.2, MROOM[2] + lerp(7.2, 6.0, ease.inOut(prog(t, 0, 2.3)))]} look={[MROOM[0], 3.5, MROOM[2]]} fov={44} shake={shake} />
    <PostFX {...GOLD} warm={0.6} />
  </BedroomHD>
);

// 8 — "Every Sunday, at seven o'clock sharp..." : the clock ticks onto 7:00
export const W08: React.FC<ShotProps> = ({ t, shake }) => {
  const min = t < 1.0 ? 59 : 0;
  const hr = t < 1.0 ? 6 : 7;
  return (
    <BedroomHD night>
      <WallClock position={CLOCK} h={hr} m={min} scale={1.2} />
      <Cam pos={[CLOCK[0], CLOCK[1], CLOCK[2] + lerp(4.2, 3.4, t / 1.8)]} look={CLOCK} fov={40} shake={shake} />
      <PostFX {...BLUE} bloom={0.3} exposure={0.6} />
    </BedroomHD>
  );
};

// 9 — "...his shoulder got soaked." (boom 0.96) : the patch blooms on Max's shoulder
export const W09: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD night>
    <C look={MAX} position={MROOM} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), t > 1.0 ? { neck: [0.3, 0, 0.5] } : {})} expression={t > 1.0 ? "shock" : "neutral"} blinkSeed={1} />
    <WetShoulder look={MAX} at={MROOM} ry={0.2} k={ease.out(prog(t, 0.2, 1.0))} t={t} side={1} />
    <Cam pos={[MROOM[0] + 1.6, 4.0, MROOM[2] + 3.6]} look={[MROOM[0] + 0.4, 3.4, MROOM[2]]} fov={44} shake={shake} />
    <PostFX {...BLUE} />
  </BedroomHD>
);

// 10 — "Somewhere, someone was crying. And nobody in the world loved them more than Max." : at the window
export const W10: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [-6.0 + 1.6, 0, -1.2];
  return (
    <BedroomHD night>
      <C look={MAX} position={at} rotation={[0, -1.4, 0]} pose={m.idle(t * 0.6, 1)} expression="sad" blinkSeed={1} />
      <WetShoulder look={MAX} at={at} ry={-1.4} k={1} t={t} side={1} />
      <Cam pos={[at[0] + 4.6, 4.2, at[2] + lerp(3.4, 2.4, t / 4.2)]} look={[at[0], 3.6, at[2]]} fov={lerp(44, 38, t / 4.2)} shake={shake} />
      <PostFX {...BLUE} />
    </BedroomHD>
  );
};

/* ================================ SCHOOL ================================ */
const LPOS: V3 = [3.8, 0, -3.0];
const MSCH: V3 = [0.4, 0, -1.0];
const FPOS: V3 = [-1.6, 0, -1.6];
// 11 — "His friends were sure it was Lily." : the friends point across the classroom
export const W11: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0.85} board="LOVE NOTES?">
    <C look={LILY} position={LPOS} rotation={[0, -0.8, 0]} pose={m.idle(t, 6)} expression="smile" blinkSeed={6} />
    <C look={FRIEND} position={FPOS} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 3), m.pointCam())} expression="grin" blinkSeed={3} />
    <C look={KIDS[0]} position={[-0.2, 0, -3.4]} rotation={[0, 0.7, 0]} pose={m.idle(t, 4)} expression="grin" blinkSeed={4} />
    <C look={MAX} position={MSCH} rotation={[0, 0.3, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
    <Cam pos={[1.0, 5.0, lerp(8.6, 8.0, t / 1.6)]} look={[1.0, 3.6, -2.0]} fov={50} shake={shake} />
    <PostFX {...CLASSP} />
  </SunClassroom>
);

// 12 — FRIEND: "Max has a secret girlfriend!" : Max blushes
export const W12: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunClassroom sun={0.85} board="LOVE NOTES?">
    <C look={FRIEND} position={FPOS} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 3), layer(talk(t, frame), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={3} />
    <C look={MAX} position={MSCH} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="love" blinkSeed={1} />
    <Cam pos={[-0.4, 4.4, lerp(5.6, 5.0, t / 2)]} look={[-0.5, 3.8, -1.3]} fov={46} shake={shake} />
    <PostFX {...CLASSP} />
  </SunClassroom>
);

// 13 — "But Lily never cried. Not once." : Lily laughing with her friends
export const W13: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0.85} board="LOVE NOTES?">
    <C look={LILY} position={LPOS} rotation={[0, -0.2, 0]} pose={layer(m.idle(t * 2, 6), { torso: [-0.1 + Math.sin(t * 9) * 0.04, 0, 0] })} expression="grin" mouth={(Math.sin(t * 11) + 1) * 0.3} blinkSeed={6} />
    <C look={KIDS[2]} position={[LPOS[0] + 1.8, 0, LPOS[2] - 0.6]} rotation={[0, -0.7, 0]} pose={m.idle(t * 2, 7)} expression="grin" blinkSeed={7} />
    <Cam pos={[LPOS[0] + 0.4, 4.2, LPOS[2] + lerp(5.4, 4.8, t / 2.5)]} look={[LPOS[0] + 0.5, 3.7, LPOS[2]]} fov={44} shake={shake} />
    <PostFX {...CLASSP} />
  </SunClassroom>
);

/* ================================ THE MEMORY ================================ */
// 14 — "Then one Sunday, at seven, Max remembered something." (riser → boom 1.9)
export const W14: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.9;
  return (
    <BedroomHD night>
      <WallClock position={CLOCK} h={7} m={0} scale={1.2} />
      <C look={MAX} position={MROOM} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), hit > 0 ? { neck: [-0.1, 0, 0] } : { neck: [0.3, 0, 0.5] })} expression={hit > 0 ? "shock" : "sad"} blinkSeed={1} />
      <WetShoulder look={MAX} at={MROOM} ry={0.2} k={1} t={t} side={1} />
      <Cam pos={[MROOM[0] + 0.5, 4.0, MROOM[2] + lerp(5.4, 3.6, ease.inOut(prog(t, 0, 2.2)))]} look={[MROOM[0], 3.8, MROOM[2]]} fov={42} shake={shake} />
      <PostFX {...BLUE} />
    </BedroomHD>
  );
};

const GP_HOME: V3 = [5.6, 0, -6.6];
// 15 — "Sunday at seven... was when he used to call Grandpa." : warm, faded memory, phone to his ear
export const W15: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD>
    <C look={MAX} position={MROOM} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), m.holdItem())} expression="grin" mouth={(Math.sin(t * 8) + 1) * 0.25} blinkSeed={1} holdR={<SmartPhone rotation={[0, Math.PI, 0]} scale={0.45} call="GRANDPA" />} />
    <Cam pos={[MROOM[0] + 0.4, 4.3, MROOM[2] + lerp(6.0, 5.2, t / 3.1)]} look={[MROOM[0], 3.8, MROOM[2]]} fov={44} shake={shake} />
    <PostFX {...MEMORY} />
  </BedroomHD>
);

// 16 — "He hadn't called in three months." (boom 1.2) : the phone screen: last call, 3 months ago
export const W16: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD night>
    <C look={MAX} position={MROOM} rotation={[0, 0.2, 0]} pose={layer(m.idle(t * 0.5, 1), layer(m.holdItem(), { neck: [0.35, 0, 0] }))} expression="sad" blinkSeed={1} holdR={<SmartPhone rotation={[0, Math.PI, 0]} scale={0.45} call="GRANDPA" />} />
    <WetShoulder look={MAX} at={MROOM} ry={0.2} k={1} t={t} side={1} />
    <Cam pos={[MROOM[0] - 0.2, 4.0, MROOM[2] + lerp(5.0, 4.4, t / 1.8)]} look={[MROOM[0], 3.5, MROOM[2]]} fov={42} shake={shake} />
    <PostFX {...BLUE} />
  </BedroomHD>
);

// 17 — "He ran all the way there." : sprinting down the street at dusk
export const W17: React.FC<ShotProps> = ({ t, shake }) => {
  const x = -5 + t * 4.2;
  return (
    <SunsetStreet>
      <C look={MAX} position={[x, 0, 0.8]} rotation={[0, 1.5, 0]} pose={m.run(t, 1.3)} expression="sad" blinkSeed={1} />
      <WetShoulder look={MAX} at={[x, 0, 0.8]} ry={1.5} k={1} t={t} side={1} />
      <Cam pos={[x + 2.6, 3.4, 7.0]} look={[x + 0.6, 3.0, 0.8]} fov={46} shake={shake + 0.04} />
      <PostFX {...GOLD} exposure={0.75} warm={0.4} />
    </SunsetStreet>
  );
};

// 18 — "Grandpa was sitting by the window." : alone at the moonlit window, back to us
export const W18: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.55} keyTarget={[5.6, 2, -7]}>
    <C look={GPA} position={GP_HOME} rotation={[0, Math.PI - 0.25, 0]} pose={layer(m.idle(t * 0.5, 9), { torso: [0.15, 0, 0], neck: [0.15, 0, 0] })} expression="sad" blinkSeed={9} />
    <Desk position={[2.6, 0, -6.2]} />
    <Mug position={[2.3, 2.38, -6.0]} color="#e9e2d0" />
    <Mug position={[3.0, 2.38, -6.1]} color="#b5523b" />
    <Cam pos={[lerp(1.2, 1.6, t / 2), 5.0, lerp(1.8, 1.0, t / 2)]} look={[4.4, 4.2, -7.0]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 19 — "Two cups of cocoa. One was cold." : one mug steams, the other doesn't
export const W19: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.55} keyTarget={[2.6, 2, -6]}>
    <Desk position={[2.6, 0, -6.2]} />
    <Mug position={[2.3, 2.38, -6.0]} color="#e9e2d0" />
    <Mug position={[3.0, 2.38, -6.1]} color="#b5523b" />
    <Steam at={[2.3, 2.85, -6.0]} t={t} k={1 - prog(t, 1.1, 1.6) * 0.0} />
    <Cam pos={[2.65, 3.4, lerp(-4.2, -4.6, t / 2.5)]} look={[2.65, 2.7, -6.05]} fov={40} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

const GP_STAND: V3 = [3.6, 0, -5.3];
const MX_ARR: V3 = [3.6, 0, -1.0];
// 20 — GRANDPA: "I thought you forgot about me." : he turns, tears in his eyes
export const W20: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom lamp={0.6} keyTarget={[4.4, 3, -5.4]}>
    <C look={GPA} position={GP_STAND} rotation={[0, 0.1, 0]} pose={layer(m.idle(t * 0.6, 9), layer(talk(t, frame), { torso: [0.12, 0, 0] }))} mouth={mouthAt(frame)} expression="sad" blinkSeed={9} />
    <Tears look={GPA} at={GP_STAND} ry={0.1} k={ease.out(prog(t, 0.3, 1.2))} t={t} />
    <Cam pos={[GP_STAND[0] + 0.4, 4.9, GP_STAND[2] + lerp(4.0, 3.4, t / 2.6)]} look={[GP_STAND[0], 4.6, GP_STAND[2]]} fov={42} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

const HUG_M: V3 = [GP_STAND[0] - 0.75, 0, GP_STAND[2] + 1.1];
const GP_HUG = (t: number, k: number): R6Pose => layer(m.idle(t * 0.6, 9), layer(m.hug(), { torso: [0.16 * k, 0, 0], neck: [-0.12 * k, 0, 0] }));
// 21 — MAX: "I'm sorry, Grandpa. I'm here now." : he runs into the hug (from behind Max)
export const W21: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = ease.inOut(prog(t, 0, 0.9));
  const mx: V3 = [lerp(GP_STAND[0], HUG_M[0], k), 0, lerp(MX_ARR[2], HUG_M[2], k)];
  return (
    <NightLivingRoom lamp={0.6} keyTarget={[3.6, 3, -5.3]}>
      <C look={GPA} position={GP_STAND} rotation={[0, 0, 0]} pose={t > 0.8 ? GP_HUG(t, 1) : layer(m.idle(t, 9), m.holdOut())} expression="sad" blinkSeed={9} />
      <Tears look={GPA} at={GP_STAND} k={1} t={t} dy={t > 0.8 ? -0.25 : 0} />
      <C look={MAX} position={mx} rotation={[0, Math.PI, 0]} pose={layer(t < 0.9 ? m.run(t, 1) : m.hug(), talk(t, frame))} mouth={mouthAt(frame)} expression="sad" blinkSeed={1} />
      <Cam pos={[5.2, 5.8, lerp(2.6, 1.8, t / 2.7)]} look={[3.4, 4.3, -5.0]} fov={44} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 22 — "That night, Max's shoulder got wet one more time." : the hug, the patch spreads over his back
export const W22: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.6} keyTarget={[3.6, 3, -5.3]}>
    <C look={GPA} position={GP_STAND} rotation={[0, 0, 0]} pose={GP_HUG(t, 1)} expression="sad" blinkSeed={9} />
    <C look={MAX} position={HUG_M} rotation={[0, Math.PI, 0]} pose={m.hug()} expression="sad" blinkSeed={1} />
    <WetShoulder look={MAX} at={HUG_M} ry={Math.PI} k={ease.inOut(prog(t, 0.3, 2.6))} t={t} side={1} />
    <Cam pos={[5.2, 5.6, lerp(0.8, 0.0, t / 3)]} look={[3.3, 4.0, -4.6]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 23 — "But this time... Grandpa was smiling." (soft boom 1.36) : his face over Max's shoulder, warm glow
export const W23: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={1.0} keyTarget={[3.6, 3, -5.3]}>
    <C look={GPA} position={GP_STAND} rotation={[0, 0, 0]} pose={GP_HUG(t, 1)} expression={t > 1.2 ? "smile" : "sad"} blinkSeed={9} />
    <Tears look={GPA} at={GP_STAND} k={1 - prog(t, 1.6, 2.6) * 0.5} t={t} dy={-0.25} />
    <C look={MAX} position={HUG_M} rotation={[0, Math.PI, 0]} pose={m.hug()} expression="sad" blinkSeed={1} />
    <WetShoulder look={MAX} at={HUG_M} ry={Math.PI} k={1} t={t} side={1} />
    <pointLight position={[GP_STAND[0] + 0.6, 5.6, GP_STAND[2] + 3]} color="#ffbf73" intensity={6 + 10 * prog(t, 1.2, 2)} distance={7} decay={2} />
    <Cam pos={[5.0, 5.5, lerp(-0.4, -1.0, t / 2.8)]} look={[3.6, 4.6, -5.3]} fov={42} shake={shake} />
    <PostFX {...WARMN} />
  </NightLivingRoom>
);

// 24 — "Now Max calls every Sunday. Seven o'clock sharp." : 7:00, phone, big smile
export const W24: React.FC<ShotProps> = ({ t, shake }) => (
  <BedroomHD>
    <WallClock position={CLOCK} h={7} m={0} scale={1.2} />
    <C look={MAX} position={MROOM} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), m.holdItem())} expression="grin" mouth={(Math.sin(t * 8) + 1) * 0.25} blinkSeed={1} holdR={<SmartPhone rotation={[0, Math.PI, 0]} scale={0.45} call="GRANDPA" />} />
    <Cam pos={[MROOM[0] - 1.6, 4.6, MROOM[2] + lerp(7.4, 6.6, t / 3.4)]} look={[MROOM[0] - 1.6, 4.6, MROOM[2] - 2]} fov={50} shake={shake} />
    <PostFX {...GOLD} warm={0.6} />
  </BedroomHD>
);

// 25 — "Whose shoulder would get wet for you? Comment below." : the two of them at the window
export const W25: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.9} keyTarget={[4.4, 2, -6]}>
    <C look={GPA} position={[4.6, 0, -6.6]} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 9), { lShoulder: [-0.3, 0, -0.6] })} expression="smile" blinkSeed={9} />
    <C look={MAX} position={[3.0, 0, -6.2]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="grin" blinkSeed={1} />
    <Desk position={[0.6, 0, -6.2]} />
    <Mug position={[0.3, 2.38, -6.0]} color="#e9e2d0" />
    <Mug position={[1.0, 2.38, -6.1]} color="#b5523b" />
    <Steam at={[0.3, 2.85, -6.0]} t={t} />
    <Steam at={[1.0, 2.85, -6.1]} t={t + 0.4} />
    <Cam pos={[3.4, 4.6, lerp(1.2, 0.2, ease.inOut(prog(t, 0, 2.7)))]} look={[3.4, 3.9, -6.4]} fov={46} shake={shake} />
    <PostFX {...WARMN} />
  </NightLivingRoom>
);

export type { R6Pose };
export { BED };
