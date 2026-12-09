// "In this world, your hair glows the color of your mood" – 20 shots. The hair itself is the key
// light of every shot: emissive hair (bloom) + a coloured point light spilling on faces and walls.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Puppy } from "../../engine/props4";
import { DarkAura, HeartBurst, LegoBrick, LinesBoard, MoodFlare, TinyCrown } from "../../engine/props11";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

/* mood colours */
const RED = "#ff2a1f";
const PINK = "#ff4fa0";
const GOLD = "#ffc21a";
const BLUE = "#3aa8ff";
const ORANGE = "#ff8a1f";
const VIOLET = "#7a2cff";

const tint = (look: LookHD, c: string): LookHD => ({ ...look, hairColor: c });
const ME: LookHD = { ...castHD.leo, shirt: "#2a9d8f", decal: "none", hair: "spiky", iris: "#5a3a1f" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const TEACH: LookHD = { ...castHD.teacher, hair: "long", hairColor: "#0b0b0e", jacket: "#ff9ec7", shirt: "#ffffff", lips: "#c4103a", iris: "#2b1a10", skin: "#f6d2b4" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid, castHD.bully];

const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.3, sat: 0.16, contrast: 0.16, vignette: 0.52, lift: 1.3 };
const DAY: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.3, sat: 0.14, contrast: 0.12, vignette: 0.36 };
const DARK: PostProps = { bloom: 0.9, threshold: 0.8, warm: -0.3, sat: -0.05, contrast: 0.2, vignette: 0.7, exposure: 0.78 };

const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});

/** dim the room lamp so the hair is the key light */
const Home: React.FC<{ children: React.ReactNode; lamp?: number; target?: V3 }> = ({ children, lamp = 0.45, target = [0, 2, -4] }) => (
  <NightLivingRoom lamp={lamp} keyTarget={target}>
    {children}
  </NightLivingRoom>
);

/* ================================ HOME ================================ */
const DP: V3 = [2.4, 0, -4.6];
const MP: V3 = [-2.6, 0, -5.2];
const BP: V3 = [0.2, 0, -6.6];
const MEP: V3 = [4.8, 0, -3.2];

// 1 — "In this world, your hair glows the color of your mood." : the family at night, every head a lamp
export const M01: React.FC<ShotProps> = ({ t, shake }) => (
  <Home lamp={0.25} target={[0, 2, -5]}>
    <C look={tint(DAD, BLUE)} position={DP} rotation={[0, -0.3, 0]} pose={m.idle(t, 4)} expression="neutral" blinkSeed={4} hairGlow={BLUE} hairGlowK={1.3} />
    <C look={tint(MOM, PINK)} position={MP} rotation={[0, 0.3, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} hairGlow={PINK} hairGlowK={1.3} />
    <C look={tint(BABY, GOLD)} position={BP} pose={m.idle(t, 1)} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.2} />
    <C look={tint(ME, ORANGE)} position={MEP} rotation={[0, -0.6, 0]} pose={m.idle(t, 5)} expression="grin" blinkSeed={1} hairGlow={ORANGE} hairGlowK={1.3} />
    <Cam pos={[lerp(0.6, 0.2, t / 2.3), lerp(4.6, 4.2, t / 2.3), lerp(9.5, 7.2, ease.inOut(prog(t, 0, 2.3)))]} look={[0.4, 3.2, -5]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 2 — "Dad steps on a Lego?" : low close on the floor, a red brick, his sock comes down
export const M02: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(-1.5, 0.9, prog(t, 0, 1.0));
  return (
    <Home lamp={0.6} target={[0.8, 0, -3]}>
      <LegoBrick position={[0.9, 0.19, -3]} rotation={[0, 0.4, 0]} />
      <C look={tint(DAD, BLUE)} position={[x, 0, -3.3]} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t, 0.8)} expression="neutral" blinkSeed={4} hairGlow={BLUE} hairGlowK={1.0} />
      <Cam pos={[3.4, 1.3, 0.4]} look={[0.6, 0.8, -3.1]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 3 — "AAAH!" : hopping on one foot, hair heating from blue to red
export const M03: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = prog(t, 0, 0.6);
  const col = new THREE.Color(BLUE).lerp(new THREE.Color(RED), k).getStyle();
  const hop = Math.abs(Math.sin(t * 10)) * 0.5;
  return (
    <Home lamp={0.5} target={[0.9, 2, -3.3]}>
      <C look={tint(DAD, col)} position={[0.9, hop, -3.3]} rotation={[0, 0.3, 0]} pose={layer(m.talk(t, mouthAt(frame)), { lHip: [-1.6, 0, 0.2], lShoulder: [-0.8, 0, 0.9], rShoulder: [-0.6, 0, -1.4], torso: [0.2, 0, 0] })} mouth={mouthAt(frame)} expression="shock" blinkSeed={4} hairGlow={col} hairGlowK={1.2 + k} />
      <Cam pos={[1.2, 4.4, 3.4]} look={[0.9, 3.6, -3.3]} fov={46} shake={shake + 0.05} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 4 — "Red." (boom) : hair flares red, shock ring, the room goes red
export const M04: React.FC<ShotProps> = ({ t, shake }) => {
  const DPh: V3 = [0.9, 0, -3.3];
  return (
    <Home lamp={0.2} target={[0.9, 2, -3.3]}>
      <C look={tint(DAD, RED)} position={DPh} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 4), { lShoulder: [0.2, 0, 0.5], rShoulder: [0.2, 0, -0.5], torso: [0.1, 0, 0] })} expression="angry" blinkSeed={4} hairGlow={RED} hairGlowK={3.2} />
      <MoodFlare t={t} position={[DPh[0], headTopHD(DAD) - 0.2, DPh[2]]} color={RED} />
      <pointLight position={[DPh[0], 6, DPh[2] + 1]} color={RED} intensity={30} distance={16} decay={2} />
      <Cam pos={[1.0, 4.9, lerp(0.6, 0.0, t / 0.65)]} look={[0.9, 4.9, -3.3]} fov={42} shake={shake} />
      <PostFX {...NIGHT} warm={0.6} />
    </Home>
  );
};

// 5 — "Mom sees a puppy? Pink." : puppy on the rug, mom's hair blooms pink, hearts
export const M05: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0.85, 1.15));
  const col = new THREE.Color("#3a2414").lerp(new THREE.Color(PINK), k).getStyle();
  return (
    <Home lamp={0.6} target={[MP[0], 2, MP[2]]}>
      <Puppy position={[MP[0] + 1.6, 0, MP[2] + 2.2]} rotation={[0, -2.4, 0]} t={t} wag={1} scale={0.9} />
      <C look={tint(MOM, col)} position={MP} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 2), k > 0.3 ? { lShoulder: [-2.3, 0, 0.6], rShoulder: [-2.3, 0, -0.6], neck: [0.2, 0, 0] } : {})} expression={k > 0.3 ? "love" : "neutral"} blinkSeed={2} hairGlow={PINK} hairGlowK={k * 1.8} />
      <HeartBurst t={t - 0.9} position={[MP[0], headTopHD(MOM) - 0.2, MP[2]]} n={9} />
      <Cam pos={[MP[0] + 2.8, 4.4, MP[2] + 6.6]} look={[MP[0] + 0.6, 3.0, MP[2] + 0.5]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 6 — "My baby sister's hair is always gold." (boom on gold) : golden flare lights the whole room
export const M06: React.FC<ShotProps> = ({ t, shake }) => {
  const flare = t - 1.4;
  return (
    <Home lamp={0.25} target={[BP[0], 1, BP[2]]}>
      <C look={tint(BABY, GOLD)} position={BP} pose={m.idle(t, 1)} expression={flare > 0 ? "smug" : "neutral"} blinkSeed={3} hairGlow={GOLD} hairGlowK={flare > 0 ? 3.0 : 1.6} />
      <MoodFlare t={flare} position={[BP[0], headTopHD(BABY) - 0.2, BP[2]]} color={GOLD} size={0.8} />
      <Cam pos={[BP[0] + 0.3, lerp(2.8, 2.4, t / 2), BP[2] + lerp(5.0, 2.8, ease.inOut(prog(t, 0, 2)))]} look={[BP[0], 2.0, BP[2]]} fov={44} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 7 — "Goo gaga." : close, golden rim on her cheeks
export const M07: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home lamp={0.25} target={[BP[0], 1, BP[2]]}>
    <C look={tint(BABY, GOLD)} position={BP} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.4} />
    <Cam pos={[BP[0] - 0.3, 2.3, BP[2] + lerp(2.3, 2.0, t)]} look={[BP[0], 2.1, BP[2]]} fov={40} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 8 — "That means: I'm the boss." : crowned on the sofa, mom + dad kneel
export const M08: React.FC<ShotProps> = ({ t, shake }) => {
  const S: V3 = [3.4, 1.55, -7.2];
  const bow = ease.out(prog(t, 0.4, 0.9));
  const kneel = (tt: number): R6Pose => layer(m.kneel(), { neck: [0.4 * bow, 0, 0], torso: [0.5 * bow, 0, 0], lShoulder: [-0.4, 0, 0], rShoulder: [-0.4, 0, 0] });
  return (
    <Home lamp={0.35} target={[3.4, 1, -6]}>
      <C look={tint(BABY, GOLD)} position={S} pose={m.sit()} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.2} onHead={<TinyCrown position={[0, 0.35, 0]} scale={0.9} />} />
      <C look={tint(DAD, BLUE)} position={[1.6, 0, -4.4]} rotation={[0, 2.6, 0]} pose={kneel(t)} expression="sad" blinkSeed={4} hairGlow={BLUE} hairGlowK={0.9} />
      <C look={tint(MOM, PINK)} position={[5.2, 0, -4.4]} rotation={[0, -2.6, 0]} pose={kneel(t)} expression="smile" blinkSeed={2} hairGlow={PINK} hairGlowK={0.9} />
      <Cam pos={[3.4, lerp(7.2, 6.6, t / 1.65), 0.8]} look={[3.4, 2.2, -7.0]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

/* ================================ CLASSROOM ================================ */
const TP: V3 = [2.0, 0, -6.6];
const SEATS: V3[] = [-4.5, 1.5, 7.5].flatMap((x) => [-3, 2.5].map((z) => [x, 0, z + 1.5] as V3));

const Students: React.FC<{ t: number; expr?: "neutral" | "shock" | "smile" | "sad" | "love"; cower?: number; skip?: number[]; turn?: number }> = ({ t, expr = "neutral", cower = 0, skip = [], turn = 0 }) => (
  <>
    {SEATS.map((p, i) =>
      skip.includes(i) ? null : (
        <C
          key={i}
          look={KIDS[i % KIDS.length]}
          position={p}
          rotation={[0, Math.PI + turn, 0]}
          pose={layer(m.idle(t + i * 0.7, i), { torso: [0.25 * cower, 0, 0], neck: [0.2 * cower, 0, 0], lShoulder: [-0.6 * cower, -0.4 * cower, 0], rShoulder: [-0.6 * cower, 0.4 * cower, 0], root: [Math.sin(t * 40 + i) * 0.02 * cower, 0, 0] })}
          expression={expr}
          blinkSeed={i + 5}
        />
      ),
    )}
  </>
);

// 9 — "Then we got a new teacher." : sunny class, she walks in, hair hidden in shadow
export const M09: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(12, TP[0], ease.out(prog(t, 0, 1.1)));
  return (
    <SunClassroom sun={0.9} board="WELCOME ANGELS">
      <Students t={t} />
      <C look={TEACH} position={[x, 0, TP[2]]} rotation={[0, -1.4 + prog(t, 0.9, 1.2) * 1.4, 0]} pose={m.walk(t, 0.8)} expression="smile" blinkSeed={2} />
      <Cam pos={[2.4, 7.0, 13]} look={[3.0, 3.4, -5]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 10 — "Good morning, my sweet little angels!" : sugary close-up, pink cardigan, too-wide smile
export const M10: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunClassroom sun={0.9} board="WELCOME ANGELS">
    <C look={TEACH} position={TP} pose={layer(m.idle(t, 2), layer(m.talk(t, mouthAt(frame)), { lShoulder: [-0.3, 0, 1.4], rShoulder: [-0.3, 0, -1.4] }))} mouth={mouthAt(frame)} expression="grin" blinkSeed={2} />
    <Cam pos={[TP[0] + 0.4, 5.0, TP[2] + lerp(6.8, 5.4, ease.inOut(prog(t, 0, 2.4)))]} look={[TP[0], 4.6, TP[2]]} fov={42} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

// 11 — "But her hair was pitch black." (riser → boom) : blinds snap shut, the sun dies, smoke rises off her head
export const M11: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.1));
  const hit = t - 1.12;
  return (
    <SunClassroom sun={0.9 * (1 - k)} board="WELCOME ANGELS">
      <C look={TEACH} position={TP} pose={m.idle(t, 2)} expression={hit > 0 ? "angry" : "smile"} blinkSeed={2} />
      <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={k} spread={1.1} />
      {hit > 0 && <MoodFlare t={hit} position={[TP[0], headTopHD(TEACH) + 0.2, TP[2] - 0.6]} color={VIOLET} size={0.45} />}
      <pointLight position={[TP[0], 2.5, TP[2] + 2.5]} color="#5a2a8a" intensity={k * 14} distance={8} decay={2} />
      <Cam pos={[TP[0] - 0.2, lerp(4.6, 4.2, t / 1.55), TP[2] + lerp(4.6, 3.6, ease.in(prog(t, 0, 1.55)))]} look={[TP[0], lerp(4.8, 5.1, t / 1.55), TP[2]]} fov={44} shake={shake} />
      <PostFX {...(k > 0.5 ? DARK : DAY)} />
    </SunClassroom>
  );
};

// 12 — "Black means: she hates kids." : the class shivers in the dark, violet glow
export const M12: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0} board="NO TALKING">
    <Students t={t} expr="shock" cower={1} />
    <C look={TEACH} position={TP} pose={layer(m.idle(t, 2), m.crossArms())} expression="angry" blinkSeed={2} />
    <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={1} spread={1.3} />
    <pointLight position={[TP[0], 4, TP[2] + 2]} color="#6a2aaa" intensity={22} distance={16} decay={2} />
    <Cam pos={[-3.8, 5.6, -9.0]} look={[3.2, 2.6, 3]} fov={58} shake={shake} />
    <PostFX {...DARK} exposure={0.6} />
  </SunClassroom>
);

// 13 — "Whoever talks gets detention. Forever." (boom on forever) : low angle, she looms
export const M13: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunClassroom sun={0} board="NO TALKING">
    <C look={TEACH} position={TP} pose={layer(m.idle(t, 2), layer(m.talk(t, mouthAt(frame)), m.wag(t)))} mouth={mouthAt(frame)} expression="angry" blinkSeed={2} />
    <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={1} spread={1.4} />
    {t > 1.6 && <MoodFlare t={t - 1.6} position={[TP[0], headTopHD(TEACH) - 0.3, TP[2]]} color={VIOLET} size={1.3} />}
    <pointLight position={[TP[0], 1, TP[2] + 2]} color="#7a2aff" intensity={18} distance={8} decay={2} />
    <Cam pos={[lerp(4.8, 4.2, ease.inOut(prog(t, 0, 2.35))), 2.6, lerp(-1.6, -2.6, ease.inOut(prog(t, 0, 2.35)))]} look={[TP[0], 4.6, TP[2]]} fov={48} shake={shake} />
    <PostFX {...DARK} />
  </SunClassroom>
);

// 14 — "Then my baby sister crawled into class." : a golden glow cuts through the dark room
export const M14: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(12, TP[2] + 3.4, ease.out(prog(t, 0, 1.9)));
  const at: V3 = [4.6, 0, z];
  return (
    <SunClassroom sun={0} board="NO TALKING">
      <Students t={t} expr="shock" cower={0.4} skip={[2, 3]} />
      <C look={TEACH} position={TP} pose={m.crossArms()} expression="angry" blinkSeed={2} />
      <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={0.8} />
      <C look={tint(BABY, GOLD)} position={at} rotation={[0, Math.PI, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.0} />
      <pointLight position={[at[0], 1.2, at[2]]} color={GOLD} intensity={8} distance={9} decay={2} />
      <Cam pos={[at[0] - 0.4, 2.2, at[2] - 3.4]} look={[at[0], 1.2, at[2]]} fov={50} shake={shake} />
      <PostFX {...DARK} exposure={0.9} />
    </SunClassroom>
  );
};

// 15 — "Goo gaga." : baby looks up at her, gold vs violet two-tone lighting
export const M15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const BPc: V3 = [TP[0] + 0.6, 0, TP[2] + 2.2];
  return (
    <SunClassroom sun={0} board="NO TALKING">
      <C look={TEACH} position={TP} rotation={[0, 0, 0]} pose={layer(m.crossArms(), { neck: [0.5, 0, 0] })} expression="angry" blinkSeed={2} />
      <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={0.7} />
      <C look={tint(BABY, GOLD)} position={BPc} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), { neck: [-0.5, 0, 0], lShoulder: [-2.6, 0, 0.3], rShoulder: [-2.6, 0, -0.3] }))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.8} />
      <Cam pos={[TP[0] + 4.2, 3.0, TP[2] + 5.0]} look={[TP[0] + 0.3, 2.8, TP[2] + 1.2]} fov={46} shake={shake} />
      <PostFX {...DARK} exposure={0.92} />
    </SunClassroom>
  );
};

// 16 — "One look... and her hair turned pink." (boom on pink) : flicker violet ↔ pink, then a pink explosion
export const M16: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.6;
  const flick = t > 0.9 && hit < 0 ? (Math.sin(t * 40) > 0 ? 1 : 0) : hit >= 0 ? 1 : 0;
  const col = flick ? PINK : "#0b0b0e";
  return (
    <SunClassroom sun={hit > 0 ? 0.6 : 0} board="NO TALKING">
      <C look={tint(TEACH, col)} position={TP} pose={hit > 0 ? layer(m.idle(t, 2), { lShoulder: [-2.4, 0, 0.4], rShoulder: [-2.4, 0, -0.4] }) : layer(m.crossArms(), { neck: [0.5, 0, 0] })} expression={hit > 0 ? "love" : "shock"} blinkSeed={2} hairGlow={PINK} hairGlowK={flick ? 2.4 : 0} />
      <DarkAura t={t} position={[TP[0], headTopHD(TEACH) - 0.6, TP[2]]} k={hit > 0 ? Math.max(0, 1 - hit * 3) : 0.7} />
      <MoodFlare t={hit} position={[TP[0], headTopHD(TEACH) - 0.3, TP[2]]} color={PINK} size={1.4} />
      <HeartBurst t={hit} position={[TP[0], headTopHD(TEACH) - 0.3, TP[2]]} n={12} size={1.2} />
      <Cam pos={[TP[0] + 0.3, 4.8, TP[2] + lerp(4.4, 3.4, ease.inOut(prog(t, 0, 1.6)))]} look={[TP[0], 4.9, TP[2]]} fov={42} shake={shake} />
      <PostFX {...(hit > 0 ? NIGHT : DARK)} />
    </SunClassroom>
  );
};

// 17 — "For the first time in forty years." : she cuddles the baby, the sun returns, kids' jaws drop
export const M17: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0.9} board="WELCOME ANGELS">
    <Students t={t} expr="shock" turn={0} />
    <C look={tint(TEACH, PINK)} position={TP} pose={layer(m.idle(t, 2), m.hug())} expression="love" blinkSeed={2} hairGlow={PINK} hairGlowK={2.0} holdR={<group />} />
    <C look={tint(BABY, GOLD)} position={[TP[0], 2.6, TP[2] + 0.9]} pose={m.sit()} expression="smug" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.0} />
    <HeartBurst t={t % 1.8} position={[TP[0], headTopHD(TEACH), TP[2]]} n={8} />
    <Cam pos={[8.6, 5.2, lerp(-1.8, -1.0, t / 1.95)]} look={[2.0, 3.6, -6.0]} fov={48} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

/* ================================ HOME again ================================ */
// 18 — "Now she's our nanny." : the teacher (pink) rocks the baby on our sofa, apron on
export const M18: React.FC<ShotProps> = ({ t, shake }) => (
  <Home lamp={0.6} target={[3.4, 2, -6.5]}>
    <C look={{ ...tint(TEACH, PINK), jacket: "#ffffff" }} position={[3.4, 0, -5.6]} pose={layer(m.idle(t, 2), layer(m.hug(), { torso: [0, Math.sin(t * 3) * 0.12, 0] }))} expression="love" blinkSeed={2} hairGlow={PINK} hairGlowK={1.8} />
    <C look={tint(BABY, GOLD)} position={[3.4, 2.6, -4.7]} pose={m.sit()} expression="smile" blinkSeed={3} hairGlow={GOLD} hairGlowK={2.0} />
    <C look={tint(DAD, BLUE)} position={[0.2, 0, -5.4]} rotation={[0, 0.5, 0]} pose={m.shrug()} expression="smile" blinkSeed={4} hairGlow={BLUE} hairGlowK={0.9} />
    <Cam pos={[2.4, 4.6, lerp(3.2, 2.6, t / 0.9)]} look={[2.6, 3.6, -5.6]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 19 — "And I get detention at home." (fahhh) : me at the lines board; she turns to me – instant pitch black
export const M19: React.FC<ShotProps> = ({ t, shake }) => {
  const black = t > 0.55;
  const TPh: V3 = [-1.4, 0, -5.4];
  return (
    <Home lamp={0.5} target={[-3.6, 2, -6]}>
      <LinesBoard position={[-4.4, 0, -6.6]} lines={7} rotation={[0, 0.25, 0]} />
      <C look={tint(ME, BLUE)} position={[-4.0, 0, -5.2]} rotation={[0, Math.PI + 0.25, 0]} pose={layer(m.idle(t, 3), { rShoulder: [-2.2, 0.1, Math.sin(t * 14) * 0.1] })} expression="sad" blinkSeed={1} hairGlow={BLUE} hairGlowK={1.0} />
      <C look={tint(TEACH, black ? "#0b0b0e" : PINK)} position={TPh} rotation={[0, -1.45, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression={black ? "angry" : "smile"} blinkSeed={2} hairGlow={PINK} hairGlowK={black ? 0 : 1.8} />
      <DarkAura t={t} position={[TPh[0], headTopHD(TEACH) - 0.6, TPh[2]]} k={black ? 1 : 0} />
      <Cam pos={[-1.2, 5.0, 4.2]} look={[-2.6, 4.0, -5.6]} fov={50} shake={shake} />
      <PostFX {...(black ? DARK : NIGHT)} />
    </Home>
  );
};

// 20 — "Comment what color YOUR hair would be." : me to camera, hair cycling through every mood
export const M20: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const cols = [RED, PINK, GOLD, BLUE, "#3ddc84", ORANGE, VIOLET];
  const col = cols[Math.floor(t * 6) % cols.length];
  return (
    <Home lamp={0.3} target={[0.4, 2, -3.4]}>
      <C look={tint(ME, col)} position={[0.4, 0, -3.4]} pose={layer(m.idle(t, 2), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} hairGlow={col} hairGlowK={2.0} />
      <Cam pos={[0.6, 4.2, lerp(2.6, 1.8, ease.inOut(prog(t, 0, 1.9)))]} look={[0.4, 4.0, -4]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};
