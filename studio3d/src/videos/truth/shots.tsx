// "In this world, every lie you tell takes one year off your life" – 27 shots, warm story-edit look.
// Tyler's age is a continuous 0..1 dial: hair goes white, beard grows, back hunches, cane appears.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom, SunsetStreet } from "../../engine/sets4";
import { BedroomHD, HomeKitchen } from "../../engine/sets3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Desk } from "../../engine/props";
import { Door } from "../../engine/props2";
import { Microphone, NewsCamera } from "../../engine/props6";
import { MoodFlare } from "../../engine/props11";
import { SmartPhone } from "../../engine/props12";
import { BurntPlate, Cane, GoldenAura, Laptop, Shards } from "../../engine/props17";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const MAX: LookHD = { ...castHD.leo, shirt: "#2a9d8f", decal: "none", hairColor: "#3a2414", iris: "#5a3a1f" };
const TY0: LookHD = { ...castHD.liarKid };
const DAD = castHD.dadHome;
const DADG: LookHD = { ...DAD, hairColor: "#d6d6d6" };
const MOM = castHD.mom;
const TEACH: LookHD = { ...castHD.teacher, hair: "long", hairColor: "#7a4a24", jacket: "#b5838d", shirt: "#ffffff", lips: "#c0405a" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.artKid, castHD.promGirl];
const ADULT_A: LookHD = { ...castHD.reporter, jacket: "#5a7d5a", tie: "#ffd23f", hairColor: "#2b1a10" };
const ADULT_B: LookHD = { ...castHD.mom, hair: "short", hairColor: "#c7602b", shirt: "#f4a261" };

const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
/** Tyler at age dial a (0 = twelve, 1 = eighty) */
const tyLook = (a: number): LookHD => ({ ...TY0, hairColor: mix(TY0.hairColor, "#ececec", a * 1.15), skin: mix(TY0.skin, "#d9b49a", a), beard: a > 0.6, freckles: a < 0.5 });
const hunch = (a: number): R6Pose => ({ torso: [0.38 * a, 0, 0], neck: [-0.25 * a, 0, 0], lHip: [-0.12 * a, 0, 0], rHip: [-0.12 * a, 0, 0] });
const Ty: React.FC<{ a: number; at: V3; ry?: number; pose?: R6Pose; t: number; expr?: React.ComponentProps<typeof C>["expression"]; mouth?: number; cane?: boolean }> = ({ a, at, ry = 0, pose = {}, t, expr = "smug", mouth = 0, cane = true }) => (
  <C
    look={tyLook(a)}
    position={at}
    rotation={[0, ry, 0]}
    pose={layer(layer(m.idle(t * (1 - a * 0.6), 7), hunch(a)), pose)}
    expression={expr}
    mouth={mouth}
    blinkSeed={7}
    holdL={cane && a > 0.8 ? <Cane rotation={[0, 0, 0]} /> : undefined}
  />
);

const GOLD: PostProps = { bloom: 0.9, threshold: 0.9, warm: 0.8, sat: 0.3, contrast: 0.18, vignette: 0.45, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.8, threshold: 0.92, warm: 0.6, sat: 0.24, contrast: 0.16, vignette: 0.45 };
const CLASSP: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.55, sat: 0.24, contrast: 0.16, vignette: 0.42 };
const DARK: PostProps = { bloom: 0.7, threshold: 0.9, warm: 0.1, sat: -0.05, contrast: 0.2, vignette: 0.6, exposure: 0.82 };
const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.45, sat: 0.18, contrast: 0.16, vignette: 0.52, lift: 1.3 };

/* ================================ STREET ================================ */
// 1 — "In this world, every lie you tell takes one year off your life." : "Nice haircut!" (-1 YEAR)
export const T01: React.FC<ShotProps> = ({ t, shake }) => (
  <SunsetStreet>
    <C look={ADULT_A} position={[-1.4, 0, 0]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 3), m.pointCam())} expression="grin" mouth={t > 0.5 && t < 1.4 ? (Math.sin(t * 18) + 1) * 0.3 : 0} blinkSeed={3} />
    <C look={ADULT_B} position={[1.4, 0, 0.2]} rotation={[0, -1.2, 0]} pose={m.idle(t, 5)} expression="smile" blinkSeed={5} />
    {[-9, 8, 14].map((x, i) => (
      <C key={x} look={KIDS[i]} position={[x + t * (i % 2 ? -1 : 1), 0, -2.2]} rotation={[0, i % 2 ? -1.5 : 1.5, 0]} pose={m.walk(t + i, 0.8)} expression="neutral" blinkSeed={i} />
    ))}
    <Cam pos={[lerp(0.6, 0.2, t / 3.6), 4.2, lerp(9.5, 7.4, ease.inOut(prog(t, 0, 3.6)))]} look={[0, 3.8, 0]} fov={46} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

// 2 — "And every hard truth... gives one back." : a kid admits "I ate your fries." (+1 YEAR)
export const T02: React.FC<ShotProps> = ({ t, shake }) => (
  <SunsetStreet>
    <C look={KIDS[0]} position={[-1.2, 0, 0]} rotation={[0, 1.1, 0]} pose={layer(m.idle(t, 2), m.nervous())} expression="sad" mouth={t > 0.3 && t < 1.1 ? (Math.sin(t * 17) + 1) * 0.3 : 0} blinkSeed={2} />
    <C look={KIDS[4]} position={[1.2, 0, 0.2]} rotation={[0, -1.1, 0]} pose={layer(m.idle(t, 4), t > 1.2 ? m.handsHips() : {})} expression={t > 1.2 ? "angry" : "neutral"} blinkSeed={4} />
    <GoldenAura position={[-1.2, 0, 0]} t={t} k={prog(t, 0.8, 1.2) * (1 - prog(t, 2.0, 2.4)) * 0.7} h={3.6} />
    <Cam pos={[0.3, 3.4, lerp(6.6, 5.8, t / 2.4)]} look={[0, 3.0, 0]} fov={46} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

// 3 — "Max was twelve, and he had never told a single lie." : Max walking home, golden hour
export const T03: React.FC<ShotProps> = ({ t, shake }) => {
  const x = -3 + t * 1.3;
  return (
    <SunsetStreet>
      <C look={MAX} position={[x, 0, 0.4]} rotation={[0, 1.4, 0]} pose={m.walk(t, 0.9)} expression="smile" blinkSeed={1} />
      <GoldenAura position={[x, 0, 0.4]} t={t} k={0.35} h={3.4} />
      <Cam pos={[x + lerp(3.4, 2.2, t / 2.9), 3.0, 5.8]} look={[x + 0.4, 2.8, 0.4]} fov={44} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 4 — "A hundred and forty years left." : close on Max, big "140 YEARS LEFT"
export const T04: React.FC<ShotProps> = ({ t, shake }) => (
  <SunsetStreet>
    <C look={MAX} position={[0, 0, 0.4]} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), t > 0.8 ? m.handsHips() : {})} expression="grin" blinkSeed={1} />
    <GoldenAura position={[0, 0, 0.4]} t={t} k={0.6} h={3.6} />
    <Cam pos={[0.8, 3.2, lerp(4.4, 3.6, ease.inOut(prog(t, 0, 2.1)))]} look={[0, 3.0, 0.4]} fov={42} shake={shake} />
    <PostFX {...GOLD} bloom={1.05} />
  </SunsetStreet>
);

/* ================================ HOME ================================ */
const DPOS: V3 = [-1.2, 0, -2.4];
const MPOS: V3 = [2.4, 0, -7.2];
const PLATE: V3 = [-1.2, 2.42, -1.2];

// 5 — "His parents? Not so much." : kitchen wide, Mom proudly serves the charred dinner
export const T05: React.FC<ShotProps> = ({ t, shake }) => (
  <HomeKitchen jar={false}>
    <BurntPlate position={PLATE} t={t} />
    <C look={DAD} position={DPOS} rotation={[0, 0.2, 0]} pose={m.idle(t, 4)} expression="shock" blinkSeed={4} />
    <C look={MOM} position={MPOS} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 2), m.handsHips())} expression="grin" blinkSeed={2} />
    <Cam pos={[lerp(5.6, 5.0, t / 1.5), 5.4, 6.4]} look={[0.4, 2.8, -3.6]} fov={50} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 6 — DAD: "I love your cooking, honey." (-1 YEAR) : fake smile over the smoking plate
export const T06: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <BurntPlate position={PLATE} t={t} />
    <C look={DAD} position={DPOS} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 4), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="grin" blinkSeed={4} />
    <Cam pos={[0.8, 4.1, 2.6]} look={[-1.2, 3.4, -2.4]} fov={40} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 7 — MOM: "I'm five minutes away!" (-1 YEAR) : still in bed in her pajamas, phone to her ear
export const T07: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const BED: V3 = [5, 0, -5.6];
  return (
    <BedroomHD>
      <group position={[BED[0], 2.15, BED[2] + 2.4]}>
        <C look={{ ...MOM, shirt: "#f7b2c4" }} pose={layer(m.lie(t, false), { rShoulder: [-2.7, 0, -0.9] })} mouth={mouthAt(frame)} expression="grin" blinkSeed={2} />
      </group>
      <SmartPhone position={[BED[0] - 0.55, 2.9, BED[2] - 0.6]} rotation={[-1.2, 0, 0.3]} scale={0.5} call="BOSS" />
      <Cam pos={[BED[0] + 0.4, 7.4, BED[2] + 4.6]} look={[BED[0], 2.4, BED[2] - 0.6]} fov={44} shake={shake} />
      <PostFX {...HOME} />
    </BedroomHD>
  );
};

// 8 — "By Friday, Dad's hair was completely gray." (boom 1.79) : hair drains to gray
export const T08: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.79));
  const hit = t - 1.79;
  return (
    <HomeKitchen jar={false}>
      <C look={{ ...DAD, hairColor: mix(DAD.hairColor, "#e4e4e4", k), beard: k > 0.9 }} position={DPOS} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), hit > 0 ? m.facepalm() : {})} expression={hit > 0 ? "shock" : "neutral"} blinkSeed={4} />
      {hit > 0 && <MoodFlare t={hit} position={[DPOS[0], 6.4, DPOS[2] + 0.4]} color="#ffffff" size={1.2} />}
      <Cam pos={[-0.6, 5.6, lerp(3.6, 2.4, ease.inOut(prog(t, 0, 2.8)))]} look={[-1.2, 5.0, -2.4]} fov={40} shake={shake} />
      <PostFX {...HOME} sat={0.24 - k * 0.2} />
    </HomeKitchen>
  );
};

/* ================================ SCHOOL ================================ */
const SEATS: V3[] = [-4.5, 1.5, 7.5].flatMap((x) => [-3, 2.5].map((z) => [x, 0, z + 1.5] as V3));
const MESEAT = SEATS[3];
const TYSEAT = SEATS[5];
const TDESK: V3 = [2.0, 0, -7.4];
const LAP: V3 = [TDESK[0] + 0.3, 2.38, TDESK[2] + 0.1];
const DOOR: V3 = [-8.5, 0, -9.7];
const TPOS: V3 = [-1.6, 0, -6.4];

const Class: React.FC<{ children: React.ReactNode; sun?: number; crack?: boolean; lap?: boolean }> = ({ children, sun = 0.9, crack = false, lap = true }) => (
  <SunClassroom sun={sun} board="NO LYING">
    <Door position={DOOR} open={0.9} />
    <Desk position={TDESK} />
    {lap && <Laptop position={LAP} rotation={[0, Math.PI + 0.2, 0]} crack={crack} />}
    {children}
  </SunClassroom>
);

const Kids: React.FC<{ t: number; expr?: React.ComponentProps<typeof C>["expression"]; turn?: number; skip?: number[] }> = ({ t, expr = "neutral", turn = 0, skip = [3, 5] }) => (
  <>
    {SEATS.map((p, i) =>
      skip.includes(i) ? null : <C key={i} look={KIDS[i % KIDS.length]} position={p} rotation={[0, Math.PI + turn, 0]} pose={m.idle(t + i * 0.7, i)} expression={expr} blinkSeed={i + 5} />,
    )}
  </>
);

// 9 — "At school, there was Tyler. The biggest liar in town." : Tyler swaggers in, already graying
export const T09: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(-8.4, -4.0, prog(t, 0, 3.1));
  const at: V3 = [DOOR[0] + 1.2, 0, z];
  return (
    <Class>
      <Kids t={t} turn={-0.9} />
      <C look={MAX} position={MESEAT} rotation={[0, Math.PI - 0.9, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
      <C look={tyLook(0.35)} position={at} rotation={[0, 0.35, 0]} pose={layer(m.walk(t, 0.7), { torso: [0, 0.25, 0] })} expression="smug" blinkSeed={7} />
      <Cam pos={[DOOR[0] + 5.4, 4.2, 3.6]} look={[DOOR[0] + 1.4, 3.2, z]} fov={44} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 10 — TYLER: astronaut / lift a car / homework : each lie ages him a notch (pops at 0.78, 1.82, 2.8)
export const T10: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const a = 0.35 + 0.15 * (ease.out(prog(t, 0.78, 1.1)) + ease.out(prog(t, 1.82, 2.1)) + ease.out(prog(t, 2.8, 3.1)));
  const at: V3 = [DOOR[0] + 1.2, 0, -4.0];
  return (
    <Class>
      <Ty a={a} at={at} ry={0.45} t={t} pose={layer(m.talk(t, mouthAt(frame)), t > 1.2 && t < 1.9 ? m.flex() : {})} mouth={mouthAt(frame)} expr="grin" cane={false} />
      <Cam pos={[DOOR[0] + 3.4, 4.2, -0.2]} look={[DOOR[0] + 1.2, 3.6, -4.0]} fov={40} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 11 — "Tyler was twelve... but he looked eighty." (boom 1.6) : the full reveal, white beard + cane
export const T11: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.6;
  const a = hit > 0 ? 1 : 0.8;
  const at: V3 = [DOOR[0] + 1.6, 0, -3.6];
  return (
    <Class>
      <Ty a={a} at={at} ry={0.5} t={t} expr={hit > 0 ? "neutral" : "smug"} />
      {hit > 0 && <MoodFlare t={hit} position={[at[0], 5.4, at[2] + 0.4]} color="#ffffff" size={1.6} />}
      <Cam pos={[at[0] + lerp(3.4, 2.8, ease.out(prog(t, 1.6, 2.4))), 3.6, at[2] + lerp(6.2, 4.6, ease.out(prog(t, 1.6, 2.4)))]} look={[at[0], 3.4, at[2]]} fov={44} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 12 — "Then one day, the teacher's laptop was smashed." (boom 1.83) : laptop slammed, shards fly
export const T12: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.83;
  return (
    <Class crack={hit > 0} sun={0.7}>
      {hit > 0 && <Shards position={[LAP[0], LAP[1] + 0.3, LAP[2]]} t={hit} />}
      {hit > 0 && <MoodFlare t={hit} position={[LAP[0], LAP[1] + 0.6, LAP[2] + 0.4]} color="#9fb8ff" size={0.9} />}
      <Cam pos={[LAP[0] + lerp(0.4, 0.2, t / 2.6), LAP[1] + 1.1, LAP[2] - lerp(2.6, 1.9, ease.inOut(prog(t, 0, 1.83)))]} look={[LAP[0], LAP[1] + 0.4, LAP[2]]} fov={44} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 13 — TEACHER: "Who did this?!"
export const T13: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class crack sun={0.6}>
    <C look={TEACH} position={TPOS} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 9), layer(m.talk(t, mouthAt(frame)), m.armsUp()))} mouth={mouthAt(frame)} expression="angry" blinkSeed={9} />
    <Cam pos={[TPOS[0] + 0.6, 4.8, TPOS[2] + lerp(4.6, 3.8, t / 1.3)]} look={[TPOS[0], 4.6, TPOS[2]]} fov={44} shake={shake} />
    <PostFX {...CLASSP} />
  </Class>
);

// 14 — "Everyone knew it was Tyler." : the whole class turns to look at old Tyler
export const T14: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0.2, 0.9)) * 0.9;
  return (
    <Class crack sun={0.6}>
      <Kids t={t} turn={turn} expr="smug" />
      <C look={MAX} position={MESEAT} rotation={[0, Math.PI + turn, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
      <Ty a={1} at={TYSEAT} ry={Math.PI - 0.6} t={t} expr="shock" pose={m.nervous()} cane={false} />
      <C look={TEACH} position={TPOS} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 9), m.crossArms())} expression="angry" blinkSeed={9} />
      <Cam pos={[lerp(-2.0, -1.4, t / 1.6), 6.6, -8.2]} look={[3.6, 2.8, 3.4]} fov={58} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 15 — TYLER: "It was Max." : old Tyler points. Max loses five years (-5 YEARS)
export const T15: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class crack sun={0.6}>
    <Ty a={1} at={TYSEAT} ry={-1.75} t={t} expr="smug" pose={layer(m.talk(t, mouthAt(frame)), m.pointCam())} mouth={mouthAt(frame)} cane={false} />
    <C look={MAX} position={MESEAT} rotation={[0, 1.6, 0]} pose={m.idle(t, 1)} expression={t > 0.6 ? "shock" : "neutral"} blinkSeed={1} />
    <Cam pos={[4.6, 4.4, 9.6]} look={[4.4, 3.2, 4.0]} fov={44} shake={shake} />
    <PostFX {...CLASSP} />
  </Class>
);

// 16 — "Five years. Gone." (boom 0.61) : Max's color drains, grade goes cold
export const T16: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.61;
  return (
    <Class crack sun={0.3}>
      <C look={{ ...MAX, hairColor: hit > 0 ? "#6f625a" : MAX.hairColor }} position={MESEAT} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t * 0.5, 1), { neck: [0.3, 0, 0] })} expression="sad" blinkSeed={1} />
      <Cam pos={[MESEAT[0] + 0.3, 3.8, MESEAT[2] - lerp(3.6, 2.8, t / 1.1)]} look={[MESEAT[0], 3.4, MESEAT[2]]} fov={42} shake={shake} />
      <PostFX {...(hit > 0 ? DARK : CLASSP)} />
    </Class>
  );
};

// 17 — "Max could have lied back. It would have been easy." : slow push, Max clenches fists
export const T17: React.FC<ShotProps> = ({ t, shake }) => (
  <Class crack sun={0.3}>
    <Kids t={t} turn={0.9} />
    <C look={MAX} position={MESEAT} rotation={[0, 1.7, 0]} pose={layer(m.idle(t, 1), { lShoulder: [0, 0, 0.25], rShoulder: [0, 0, -0.25] })} expression="angry" blinkSeed={1} />
    <Ty a={1} at={TYSEAT} ry={-1.6} t={t} expr="smug" cane={false} />
    <Cam pos={[MESEAT[0] - 2.8, 4.0, MESEAT[2] + lerp(4.8, 3.6, t / 2.5)]} look={[MESEAT[0] + 2.4, 3.4, MESEAT[2]]} fov={44} shake={shake} />
    <PostFX {...DARK} exposure={0.9} />
  </Class>
);

// 18 — "But he looked at Tyler... and saw how scared he was." : old Tyler, trembling, alone
export const T18: React.FC<ShotProps> = ({ t, shake }) => (
  <Class crack sun={0.3}>
    <Ty a={1} at={TYSEAT} ry={-1.6} t={t} expr="sad" pose={layer(m.nervous(), { root: [Math.sin(t * 30) * 0.01, 0, 0] })} cane={false} />
    <Cam pos={[TYSEAT[0] - 3.4, 3.6, TYSEAT[2] + lerp(1.4, 0.8, t / 2.8)]} look={[TYSEAT[0], 3.4, TYSEAT[2]]} fov={lerp(40, 34, t / 2.8)} shake={shake} />
    <PostFX {...DARK} exposure={0.88} />
  </Class>
);

// 19 — MAX: "Tyler. You don't have to do this." : two-shot, Max steps closer
export const T19: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const x = lerp(MESEAT[0], MESEAT[0] + 2.4, ease.inOut(prog(t, 0, 0.8)));
  return (
    <Class crack sun={0.45}>
      <C look={MAX} position={[x, 0, MESEAT[2] + 1.6]} rotation={[0, 1.5, 0]} pose={layer(t < 0.8 ? m.walk(t, 0.6) : m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), m.holdOut()))} mouth={mouthAt(frame)} expression="sad" blinkSeed={1} />
      <Ty a={1} at={[TYSEAT[0], 0, TYSEAT[2] + 1.6]} ry={-1.5} t={t} expr="sad" pose={m.nervous()} cane={false} />
      <Cam pos={[(x + TYSEAT[0]) / 2 + 0.4, 3.6, MESEAT[2] + 8.6]} look={[(x + TYSEAT[0]) / 2, 3.2, MESEAT[2] + 1.6]} fov={42} shake={shake} />
      <PostFX {...CLASSP} warm={0.4} />
    </Class>
  );
};

// 20 — TYLER: "It was me. I broke it. I'm sorry." : +1, +1, +10 YEARS — the gold starts rising
export const T20: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = prog(t, 0.4, 1.8);
  const at: V3 = [TYSEAT[0], 0, TYSEAT[2] + 1.6];
  return (
    <Class crack sun={0.45}>
      <Ty a={1 - k * 0.15} at={at} ry={-0.5} t={t} expr="sad" pose={layer(m.talk(t, mouthAt(frame)), { neck: [0.25, 0, 0] })} mouth={mouthAt(frame)} cane={false} />
      <GoldenAura position={at} t={t} k={k * 0.8} h={4} />
      <C look={TEACH} position={[at[0] - 2.6, 0, at[2] - 3.4]} rotation={[0, 0.6, 0]} pose={m.idle(t, 9)} expression="shock" blinkSeed={9} />
      <Cam pos={[at[0] - 1.4, 3.8, at[2] + lerp(4.4, 3.4, t / 2.8)]} look={[at[0], 3.6, at[2]]} fov={42} shake={shake} />
      <PostFX {...CLASSP} warm={0.7} />
    </Class>
  );
};

// 21 — "And for the first time in his life... Tyler got younger." (boom 2.44) : hair darkens, beard melts
export const T21: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 2.44));
  const hit = t - 2.44;
  const at: V3 = [TYSEAT[0], 0, TYSEAT[2] + 1.6];
  return (
    <Class crack sun={0.6}>
      <Ty a={0.85 * (1 - k)} at={at} ry={-0.3} t={t} expr={hit > 0 ? "grin" : "shock"} pose={hit > 0 ? m.armsUp() : layer(m.armsUp(), { lShoulder: [0, 0, -1.6], rShoulder: [0, 0, 1.6] })} cane={false} />
      <GoldenAura position={at} t={t} k={1 - prog(t, 2.8, 3.5) * 0.6} h={4.4} />
      {hit > 0 && <MoodFlare t={hit} position={[at[0], 3.4, at[2] + 0.6]} color="#ffd36a" size={1.8} />}
      <Cam pos={[at[0] - 0.6, lerp(3.2, 3.8, t / 3.5), at[2] + lerp(5.6, 4.6, ease.inOut(prog(t, 0, 3.5)))]} look={[at[0], 3.2, at[2]]} fov={44} shake={shake} />
      <PostFX {...CLASSP} warm={0.9} bloom={1.1} />
    </Class>
  );
};

/* ================================ AFTER ================================ */
// 22 — "Now Tyler tells the truth every single day." : news crew outside, young Tyler beaming
export const T22: React.FC<ShotProps> = ({ t, shake }) => {
  const REP: V3 = [-1.8, 0, 0.4];
  return (
    <SunsetStreet>
      <C look={castHD.reporter} position={REP} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 9), { rShoulder: [-1.4, 0.4, 0.1] })} expression="smile" holdR={<Microphone rotation={[1.4, 0, 0]} scale={1.1} />} blinkSeed={9} />
      <Ty a={0} at={[0.4, 0, 0.6]} ry={-0.4} t={t} expr="grin" pose={m.handsHips()} />
      <C look={MAX} position={[2.4, 0, 0.2]} rotation={[0, -0.5, 0]} pose={m.idle(t, 1)} expression="smile" blinkSeed={1} />
      <NewsCamera position={[1.2, 5.2, 6.4]} rotation={[0.1, Math.PI + 0.1, 0]} />
      <Cam pos={[lerp(0.8, 0.2, t / 2.5), 4.0, 8.4]} look={[0.2, 3.2, 0.4]} fov={46} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 23 — TYLER: "Honestly? Your haircut is terrible." (boom 1.42) : the teacher's face
export const T23: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = t - 1.42;
  return (
    <Class sun={0.9} lap={false}>
      <Ty a={0} at={[0.6, 0, -4.2]} ry={-0.9} t={t} expr="grin" pose={layer(m.talk(t, mouthAt(frame)), m.pointCam())} mouth={mouthAt(frame)} />
      <C look={{ ...TEACH, hair: "spiky", hairColor: "#7a4a24" }} position={[-1.6, 0, -5.6]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 9), hit > 0 ? m.cover() : {})} expression={hit > 0 ? "shock" : "smile"} blinkSeed={9} />
      <GoldenAura position={[0.6, 0, -4.2]} t={t} k={hit > 0 ? 0.6 : 0.2} h={3.4} />
      <Cam pos={[1.6, 4.2, 1.6]} look={[-0.6, 3.6, -5.0]} fov={44} shake={shake} />
      <PostFX {...CLASSP} />
    </Class>
  );
};

// 24 — "And Dad? Dad's still working on it." : gray dad, gray beard, plate smoking again
export const T24: React.FC<ShotProps> = ({ t, shake }) => (
  <HomeKitchen jar={false}>
    <BurntPlate position={PLATE} t={t} />
    <C look={{ ...DADG, beard: true }} position={DPOS} rotation={[0, 0.2, 0]} pose={m.idle(t, 4)} expression="sad" blinkSeed={4} />
    <C look={MOM} position={MPOS} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 2), m.handsHips())} expression="grin" blinkSeed={2} />
    <Cam pos={[lerp(4.8, 4.2, t / 2.0), 5.0, 5.6]} look={[0.2, 3.0, -3.6]} fov={48} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 25 — DAD: "I love your cooking, honey." (fahhh) : same lie, fake smile, one more year gone
export const T25: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <BurntPlate position={PLATE} t={t} />
    <C look={{ ...DADG, beard: true }} position={DPOS} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 4), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="grin" blinkSeed={4} />
    <Cam pos={[0.8, 4.1, lerp(2.6, 2.0, t / 1.7)]} look={[-1.2, 3.4, -2.4]} fov={40} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 26 — "Would you survive in this world? Comment below." : night, the three on the sofa, golden ending
export const T26: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.9} keyTarget={[2, 2, -5]}>
    <C look={MAX} position={[1.2, 0, -4.6]} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="grin" blinkSeed={1} />
    <Ty a={0} at={[3.6, 0, -4.8]} ry={-0.2} t={t} expr="smile" pose={m.handsHips()} />
    <GoldenAura position={[1.2, 0, -4.6]} t={t} k={0.5} h={3.4} />
    <Cam pos={[2.4, 3.8, lerp(2.4, 1.0, ease.inOut(prog(t, 0, 2.7)))]} look={[2.4, 3.2, -4.6]} fov={46} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);
