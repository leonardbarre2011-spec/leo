// "My brother can copy ANY voice!" – 17 shots. Every copied voice is a coloured neon wave from the
// mouth + a holographic VOICE badge (bloom), so the gag reads with the sound off.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom, SunsetStreet } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Desk, Bill, Crib } from "../../engine/props";
import { LunchTray, SunCafeteria } from "../../engine/props10";
import { IntercomMic, OnAirSign, PAHorn, PizzaTower, SmartPhone, VoiceBadge, VoiceWave } from "../../engine/props12";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#e63946", decal: "none", hairColor: "#2b1a10", iris: "#5a3a1f" };
const LIL: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "star", hairColor: "#6b3f1f", size: 0.68, head: 1.2, iris: "#2a8df4" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const BULLY = castHD.bully;
const SEC = castHD.teacher;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid];

/* voice colours */
const MOMC = "#ff5fb0";
const DADC = "#3aa8ff";
const PRINC = "#ffc233";

const NIGHT: PostProps = { bloom: 0.95, threshold: 0.85, warm: 0.4, sat: 0.14, contrast: 0.15, vignette: 0.5, lift: 1.3 };
const DAY: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.3, sat: 0.15, contrast: 0.12, vignette: 0.36 };
const GOLD: PostProps = { bloom: 0.85, threshold: 0.95, warm: 0.6, sat: 0.18, contrast: 0.12, vignette: 0.42, exposure: 0.92 };

/** a wave coming out of a character's mouth (character facing ry) */
const Wave: React.FC<{ look: LookHD; at: V3; ry?: number; t: number; color: string; k?: number }> = ({ look, at, ry = 0, t, color, k = 1 }) => {
  const y = at[1] + headCenterHD(look) - 0.18 * look.size;
  const f = 0.55 * look.size * look.head;
  // rings fly off to the character's right so they never cover the face
  const d = ry + 1.25;
  return <VoiceWave t={t} color={color} k={k} position={[at[0] + Math.sin(ry) * f, y, at[2] + Math.cos(ry) * f]} rotation={[0, d, 0]} scale={look.size * 1.1} />;
};
const Badge: React.FC<{ look: LookHD; at: V3; label: string; color: string; t: number; k?: number; ry?: number; dx?: number; size?: number }> = ({ look, at, label, color, t, k = 1, ry = 0, dx = 0, size = 0.8 }) => (
  <VoiceBadge label={label} color={color} t={t} k={k} size={size} position={[at[0] + dx, at[1] + headTopHD(look) + 0.85, at[2]]} rotation={[0, ry, 0]} />
);
const phoneHand = { rShoulder: [-2.6, 0.2, 0.55] as V3, neck: [0, 0, -0.08] as V3 };

/* ================================ HOME (night) ================================ */
const LP: V3 = [0.6, 0, -4.4];
const MEP: V3 = [-2.4, 0, -4.8];

// 1 — "My little brother can copy ANY voice." : hook – voice badges orbiting his head
export const V01: React.FC<ShotProps> = ({ t, shake }) => {
  const labels: [string, string][] = [["MOM", MOMC], ["DAD", DADC], ["PRINCIPAL", PRINC], ["DOG", "#7dff8a"]];
  return (
    <NightLivingRoom lamp={0.6} keyTarget={[LP[0], 2, LP[2]]}>
      <C look={LIL} position={LP} pose={layer(m.idle(t, 1), m.handsHips())} expression="smug" blinkSeed={7} />
      {labels.map(([l, c], i) => {
        const a = t * 1.4 + (i / labels.length) * Math.PI * 2;
        return <VoiceBadge key={l} label={l} color={c} t={t + i} size={0.6} position={[LP[0] + Math.cos(a) * 2.0, headTopHD(LIL) + 0.6 + Math.sin(a * 2) * 0.25, LP[2] + Math.sin(a) * 1.2]} />;
      })}
      <Cam pos={[LP[0] + 0.2, 3.9, lerp(3.6, 2.4, ease.inOut(prog(t, 0, 1.8)))]} look={[LP[0], 3.6, LP[2]]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 2 — "Watch this." : he cracks his knuckles, picks up the phone; me watching
export const V02: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom lamp={0.7} keyTarget={[LP[0], 2, LP[2]]}>
    <C look={LIL} position={LP} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), t > 0.4 ? phoneHand : m.holdOut()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={7} holdR={t > 0.4 ? <SmartPhone call="SCHOOL" rotation={[0, Math.PI / 2, 0]} /> : null} />
    <C look={ME} position={MEP} rotation={[0, 0.6, 0]} pose={m.idle(t, 3)} expression="smile" blinkSeed={1} />
    <Cam pos={[-0.6, 3.8, 3.4]} look={[-0.6, 3.0, -4.6]} fov={46} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 3 — "Hi, my son is very sick today. No school." (MOM voice) : pink wave, MOM badge
export const V03: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.45} keyTarget={[LP[0], 2, LP[2]]}>
    <C look={LIL} position={LP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 1), phoneHand)} mouth={0.3 + Math.abs(Math.sin(t * 13)) * 0.6} expression="smug" blinkSeed={7} holdR={<SmartPhone call="SCHOOL" rotation={[0, Math.PI / 2, 0]} />} />
    <Wave look={LIL} at={LP} ry={-0.25} t={t} color={MOMC} />
    <Badge look={LIL} at={LP} label="MOM" color={MOMC} t={t} k={ease.outBack(prog(t, 0, 0.3))} />
    <Cam pos={[LP[0] - 0.4, 3.4, LP[2] + lerp(4.4, 3.4, ease.inOut(prog(t, 0, 2.5)))]} look={[LP[0], 3.4, LP[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

/* ================================ SCHOOL OFFICE ================================ */
const DESK: V3 = [2.0, 0, -5.4];

// 4 — "The school believed him." : the secretary on the phone, tearing up, stamping ABSENT
export const V04: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0.75} board="SCHOOL OFFICE">
    <Desk position={DESK} />
    <C look={SEC} position={[DESK[0], 0, DESK[2] - 1.6]} pose={layer(m.idle(t, 2), { rShoulder: [-2.6, 0.2, 0.55], lShoulder: [-1.3 + Math.abs(Math.sin(t * 6)) * 0.3, 0, 0.1] })} expression="sad" blinkSeed={2} holdR={<SmartPhone call="MOM" rotation={[0, Math.PI / 2, 0]} />} />
    <Cam pos={[DESK[0] + 1.6, 4.6, DESK[2] + 5.2]} look={[DESK[0], 3.6, DESK[2] - 1.4]} fov={44} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

/* ================================ HOME: pizza ================================ */
// 5 — "Hello? One hundred pizzas, please." (DAD voice) : blue wave, DAD badge, big grin
export const V05: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.45} keyTarget={[LP[0], 2, LP[2]]}>
    <C look={LIL} position={LP} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 1), phoneHand)} mouth={0.3 + Math.abs(Math.sin(t * 12)) * 0.6} expression="grin" blinkSeed={7} holdR={<SmartPhone call="PIZZA" rotation={[0, Math.PI / 2, 0]} />} />
    <Wave look={LIL} at={LP} ry={0.3} t={t} color={DADC} />
    <Badge look={LIL} at={LP} label="DAD" color={DADC} t={t} k={ease.outBack(prog(t, 0, 0.3))} ry={0.3} />
    <Cam pos={[LP[0] + 1.4, 3.6, LP[2] + lerp(3.6, 2.8, ease.inOut(prog(t, 0, 2.2)))]} look={[LP[0], 3.4, LP[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 6 — "WHO ORDERED ALL THIS?!" : sunset driveway, dad dwarfed by a tower of pizza boxes
export const V06: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunsetStreet>
    <PizzaTower position={[1.0, 0, -1.4]} stacks={9} h={14} />
    <C look={DAD} position={[-2.4, 0, 1.6]} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 4), layer(m.talk(t, mouthAt(frame)), { lShoulder: [-0.3, 0, 2.4], rShoulder: [-0.3, 0, -2.4] }))} mouth={mouthAt(frame)} expression="shock" blinkSeed={4} />
    <Cam pos={[-3.0, 2.2, lerp(9.4, 8.2, t / 1.65)]} look={[-0.4, 4.8, -1]} fov={52} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

/* ================================ CAFETERIA ================================ */
const MEc: V3 = [1.2, 0, 3.6];
const BUc: V3 = [3.4, 0, 3.0];

// 7 — "Then a bully stole my lunch." : snatch
export const V07: React.FC<ShotProps> = ({ t, shake }) => {
  const grab = ease.inOut(prog(t, 0.35, 0.4));
  const tray: V3 = [lerp(MEc[0] + 0.3, BUc[0] - 0.4, grab), 2.9 + Math.sin(grab * Math.PI) * 0.6, lerp(MEc[2] + 0.9, BUc[2] + 0.8, grab)];
  return (
    <SunCafeteria>
      <C look={ME} position={MEc} rotation={[0, 0.9, 0]} pose={grab < 0.3 ? layer(m.idle(t, 3), m.holdOut()) : layer(m.idle(t, 3), m.shrug())} expression={grab > 0.5 ? "sad" : "smile"} blinkSeed={1} />
      <C look={BULLY} position={BUc} rotation={[0, -1.6, 0]} pose={layer(m.idle(t, 6), { rShoulder: [-1.6 + grab * 0.4, 0, 0] })} expression="smug" blinkSeed={6} />
      <LunchTray position={tray} rotation={[0, grab * 1.2, 0]} />
      <Cam pos={[-1.6, 4.2, 9.6]} look={[2.3, 3.2, 3.3]} fov={44} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 8 — "What are you gonna do? Cry?" : bully close, eating my fries
export const V08: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={BULLY} position={BUc} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 6), layer(m.talk(t, mouthAt(frame)), m.holdOut()))} mouth={mouthAt(frame)} expression="smug" blinkSeed={6} />
    <LunchTray position={[BUc[0] - 0.3, 2.85, BUc[2] + 0.9]} rotation={[0, -0.5, 0]} />
    <Cam pos={[BUc[0] - 2.0, 4.8, BUc[2] + lerp(4.6, 3.8, t / 1.65)]} look={[BUc[0], 4.9, BUc[2]]} fov={42} shake={shake} />
    <PostFX {...DAY} />
  </SunCafeteria>
);

/* ================================ OFFICE: intercom ================================ */
const MIC: V3 = [DESK[0], 2.38, DESK[2] + 0.2];
const LIL_O: V3 = [DESK[0] + 0.1, 0, DESK[2] + 1.8];

const Office: React.FC<{ t: number; on: number; children: React.ReactNode }> = ({ on, children }) => (
  <SunClassroom sun={0.35} board="PRINCIPAL ONLY">
    <Desk position={DESK} />
    <IntercomMic position={MIC} on={on} rotation={[0, Math.PI, 0]} />
    <OnAirSign position={[DESK[0], 8.6, -9.8]} on={on} />
    {children}
  </SunClassroom>
);

// 9 — "So my brother grabbed the school intercom." (riser) : he climbs onto the chair, ON AIR flickers on
export const V09: React.FC<ShotProps> = ({ t, shake }) => {
  const on = t > 1.5 ? 1 : t > 1.2 ? (Math.sin(t * 50) > 0 ? 1 : 0.2) : 0;
  const z = lerp(LIL_O[2] + 4, LIL_O[2], ease.out(prog(t, 0, 0.9)));
  return (
    <Office t={t} on={on}>
      <C look={LIL} position={[LIL_O[0], 0, z]} rotation={[0, Math.PI, 0]} pose={t < 0.9 ? m.run(t, 1) : layer(m.idle(t, 1), { lShoulder: [-1.4, 0, 0], rShoulder: [-1.4, 0, 0] })} expression="smug" blinkSeed={7} />
      <Cam pos={[DESK[0] + 5.2, 4.4, DESK[2] + 1.8]} look={[DESK[0], 3.2, DESK[2] + 1.2]} fov={48} shake={shake} />
      <PostFX {...DAY} exposure={0.85} />
    </Office>
  );
};

// 10 — "Attention." (boom, PRINCIPAL voice) : mic close-up from the front, gold wave + badge
export const V10: React.FC<ShotProps> = ({ t, shake }) => (
  <Office t={t} on={1}>
    <C look={LIL} position={LIL_O} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { lShoulder: [-1.5, 0, 0.1], rShoulder: [-1.5, 0, -0.1], torso: [0.2, 0, 0] })} mouth={0.4 + Math.abs(Math.sin(t * 10)) * 0.5} expression="smug" blinkSeed={7} />
    <Wave look={LIL} at={LIL_O} ry={Math.PI} t={t} color={PRINC} />
    <Badge look={LIL} at={LIL_O} label="PRINCIPAL" color={PRINC} t={t} k={ease.outBack(prog(t, 0.05, 0.25))} ry={Math.PI} size={0.95} />
    <Cam pos={[DESK[0] - 0.4, 3.6, DESK[2] - lerp(1.6, 1.9, t)]} look={[LIL_O[0], 3.0, LIL_O[2]]} fov={46} shake={shake} />
    <PostFX {...DAY} exposure={0.85} bloom={1} />
  </Office>
);

/* ================================ CAFETERIA: the announcement ================================ */
const SPK: V3 = [-12.6, 8.6, 1.5];
const Crowd: React.FC<{ t: number; look?: V3; expr?: "shock" | "smile" | "grin" | "neutral" }> = ({ t, look = SPK, expr = "shock" }) => (
  <>
    {([[-5.5, 2.6], [-2.6, 3.0], [5.6, 2.9], [8.4, 3.2], [-4.0, 9.6]] as [number, number][]).map(([x, z], i) => (
      <C key={i} look={KIDS[i]} position={[x, 0, z]} rotation={[0, Math.atan2(look[0] - x, look[2] - z), 0]} pose={layer(m.idle(t + i, i), { neck: [-0.35, 0, 0] })} expression={expr} blinkSeed={i + 3} />
    ))}
  </>
);

// 11 — "The bully must give everyone his lunch money." : the PA horn booms gold rings, everyone looks up
export const V11: React.FC<ShotProps> = ({ t, shake }) => (
  <SunCafeteria>
    <PAHorn position={SPK} rotation={[0, Math.PI / 2, 0]} t={t} pulse={1} color={PRINC} scale={1.4} />
    <Crowd t={t} />
    <C look={BULLY} position={BUc} rotation={[0, -1.2, 0]} pose={layer(m.idle(t, 6), { neck: [-0.4, 0, 0] })} expression="shock" blinkSeed={6} />
    <Cam pos={[-11.2, lerp(4.6, 5.2, t / 2.15), 8.8]} look={[-2, 5.0, 1.5]} fov={60} shake={shake} />
    <PostFX {...DAY} />
  </SunCafeteria>
);

// 12 — "Forever." (boom) : crash zoom on the bully, knees buckle
export const V12: React.FC<ShotProps> = ({ t, shake }) => {
  const z = ease.out(prog(t, 0, 0.25));
  return (
    <SunCafeteria>
      <C look={BULLY} position={BUc} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 6), { root: [0, -0.4 * ease.out(prog(t, 0.2, 0.4)), 0], lHip: [-0.4, 0, 0], rHip: [-0.4, 0, 0] })} expression="shock" blinkSeed={6} />
      <PAHorn position={SPK} rotation={[0, Math.PI / 2, 0]} t={t} pulse={0.6} color={PRINC} scale={1.4} />
      <Cam pos={[BUc[0] - 1.4, 4.6, BUc[2] + lerp(7, 3.4, z)]} look={[BUc[0], 4.6, BUc[2]]} fov={lerp(50, 38, z)} shake={shake} />
      <PostFX {...DAY} contrast={0.2} />
    </SunCafeteria>
  );
};

// 13 — "Here... take it all..." : bully crying, handing bills down a line of kids
export const V13: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const line: V3[] = [[0.2, 0, 4.4], [-1.4, 0, 5.2], [-3.0, 0, 6.0], [-4.6, 0, 6.8]];
  return (
    <SunCafeteria>
      <C look={BULLY} position={[1.8, 0, 3.4]} rotation={[0, -1.2, 0]} pose={layer(m.idle(t, 6), layer(m.talk(t, mouthAt(frame)), { rShoulder: [-1.5, 0, 0], neck: [0.3, 0, 0] }))} mouth={mouthAt(frame)} expression="sad" blinkSeed={6} />
      {line.map((p, i) => (
        <C key={i} look={i === 0 ? ME : KIDS[i]} position={p} rotation={[0, 2.0, 0]} pose={layer(m.idle(t + i, i), i === 0 ? { rShoulder: [-1.5, 0, 0] } : {})} expression="grin" blinkSeed={i + 1} />
      ))}
      {[0, 1, 2].map((i) => {
        const k = ((t * 1.2 + i / 3) % 1);
        return <Bill key={i} position={[lerp(1.3, 0.5, k), 3.0 + Math.sin(k * Math.PI) * 0.4, lerp(3.6, 4.4, k)]} rotation={[0.3, k * 3, 0.2]} scale={0.6} />;
      })}
      <Cam pos={[-2.4, 4.8, 11.4]} look={[0.6, 3.2, 4.2]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

/* ================================ HOME: the baby ================================ */
const CRIB: V3 = [-0.6, 0, -6.4];
const BBP: V3 = [CRIB[0], 1.9, CRIB[2]];

// 14 — "But then our baby sister learned it too." : brother leans over the crib, coaching
export const V14: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.6} keyTarget={[CRIB[0], 2, CRIB[2]]}>
    <Crib position={CRIB} scale={1.1} />
    <C look={BABY} position={BBP} pose={m.idle(t, 1)} expression="neutral" blinkSeed={3} />
    <C look={LIL} position={[CRIB[0] + 2.4, 0, CRIB[2] + 1.0]} rotation={[0, -1.9, 0]} pose={layer(m.idle(t, 1), m.wag(t))} expression="grin" blinkSeed={7} />
    <C look={ME} position={[CRIB[0] - 2.6, 0, CRIB[2] + 1.4]} rotation={[0, 1.8, 0]} pose={m.idle(t, 3)} expression="shock" blinkSeed={1} />
    <Cam pos={[CRIB[0] + 0.2, 4.8, CRIB[2] + lerp(7.6, 6.6, t / 1.65)]} look={[CRIB[0], 3.0, CRIB[2]]} fov={48} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 15 — "Goo gaga. You're grounded." (DAD voice out of the baby, boom) : blue wave, DAD badge
export const V15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const dad = t > 0.95;
  return (
    <NightLivingRoom lamp={0.45} keyTarget={[CRIB[0], 2, CRIB[2]]}>
      <Crib position={CRIB} scale={1.1} />
      <C look={BABY} position={BBP} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression={dad ? "angry" : "smug"} blinkSeed={3} />
      <Wave look={BABY} at={BBP} t={t} color={DADC} k={dad ? 1 : 0} />
      <Badge look={BABY} at={BBP} label="DAD" color={DADC} t={t} k={dad ? ease.outBack(prog(t, 0.95, 0.25)) : 0} size={0.7} />
      <Cam pos={[CRIB[0] + 0.2, 3.9, CRIB[2] + lerp(4.2, 3.4, ease.inOut(prog(t, 0, 1.9)))]} look={[CRIB[0], 4.1, CRIB[2]]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 16 — "Now nobody knows who's real." : family face-off, badges flickering "???"
export const V16: React.FC<ShotProps> = ({ t, shake }) => {
  const fam: [LookHD, V3, number][] = [
    [DAD, [-3.2, 0, -5.0], 0.7],
    [MOM, [3.6, 0, -5.2], -0.7],
    [LIL, [-0.6, 0, -3.0], 0.2],
    [ME, [1.6, 0, -2.6], -0.3],
  ];
  return (
    <NightLivingRoom lamp={0.5} keyTarget={[0, 2, -5]}>
      <Crib position={CRIB} scale={1.1} />
      <C look={BABY} position={BBP} pose={m.idle(t, 1)} expression="smug" blinkSeed={3} />
      {fam.map(([look, p, r], i) => (
        <group key={i}>
          <C look={look} position={p} rotation={[0, r + Math.sin(t * 4 + i) * 0.4, 0]} pose={layer(m.idle(t, i), m.crossArms())} expression="angry" blinkSeed={i + 1} />
          <Badge look={look} at={p} label="???" color={["#3aa8ff", "#ff5fb0", "#ffc233", "#7dff8a"][i]} t={t + i} k={Math.sin(t * 17 + i * 2) > -0.3 ? 1 : 0.2} size={0.55} />
        </group>
      ))}
      <Cam pos={[0.2, 7.4, 4.4]} look={[0.2, 2.4, -4.6]} fov={52} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 17 — "Comment whose voice YOU would copy." : brother to camera, badges orbiting
export const V17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const labels: [string, string][] = [["MOM", MOMC], ["DAD", DADC], ["PRINCIPAL", PRINC], ["YOU?", "#ff7a3a"]];
  return (
    <NightLivingRoom lamp={0.5} keyTarget={[LP[0], 2, LP[2]]}>
      <C look={LIL} position={LP} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={7} />
      {labels.map(([l, c], i) => {
        const a = t * 1.6 + (i / labels.length) * Math.PI * 2;
        return <VoiceBadge key={l} label={l} color={c} t={t + i} size={0.55} position={[LP[0] + Math.cos(a) * 1.8, headTopHD(LIL) + 0.3 + Math.sin(a * 2) * 0.2, LP[2] + Math.sin(a) * 1.1]} />;
      })}
      <Cam pos={[LP[0] + 0.2, 3.4, lerp(2.6, 1.9, ease.inOut(prog(t, 0, 1.7)))]} look={[LP[0], 3.2, LP[2]]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};
