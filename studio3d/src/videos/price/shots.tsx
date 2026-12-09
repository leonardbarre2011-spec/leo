// "In this world, everyone has a price tag over their head" – 21 shots, cinematic lighting,
// holographic price tags (emissive → bloom) as the hero prop.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunsetStreet } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { ChangingTable, Coin, Diaper, Hairnet, LunchTray, PriceTag, SunCafeteria, TagShards, type TagKind } from "../../engine/props10";
import { Bill, Crib } from "../../engine/props";
import { BillRain } from "../../engine/props4";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#e63946", decal: "none", hairColor: "#2b1a10", iris: "#5a3a1f" };
const RICH: LookHD = { ...castHD.leo, shirt: "#ffffff", jacket: "#1b1b1b", tie: "#ffcc33", decal: "none", hair: "short", hairColor: "#3a2414", skin: "#f2c9a0", iris: "#2a8df4", freckles: false, pants: "#1b1b1b", shoes: "#ffcc33", sunglasses: true, size: 0.86 };
const RICH_NOSHADES: LookHD = { ...RICH, sunglasses: false };
const LUNCH: LookHD = { ...castHD.grandma, shirt: "#ffffff", jacket: "#f4f4f4", pants: "#3a5a7a", size: 0.95 };
const BABY = castHD.baby;
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid, castHD.bully];

const NIGHT: PostProps = { bloom: 0.95, threshold: 0.85, warm: 0.45, sat: 0.14, contrast: 0.14, vignette: 0.5, lift: 1.4 };
const DAY: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.3, sat: 0.16, contrast: 0.12, vignette: 0.36 };
const GOLD: PostProps = { bloom: 0.85, threshold: 0.95, warm: 0.6, sat: 0.18, contrast: 0.12, vignette: 0.42, exposure: 0.92 };
const SAD: PostProps = { bloom: 0.7, threshold: 0.9, warm: -0.25, sat: -0.1, contrast: 0.14, vignette: 0.55, exposure: 0.9 };

/** price tag floating above a character's head */
const Tag: React.FC<{ look: LookHD; at: V3; text: string; kind?: TagKind; t: number; sub?: string; size?: number; glow?: number; flicker?: number; sale?: boolean; light?: boolean; dy?: number; ry?: number }> = ({ look, at, dy = 0, ry = 0, size = 1, ...p }) => (
  <PriceTag position={[at[0], at[1] + headTopHD(look) + 0.75 * size + dy, at[2]]} rotation={[0, ry, 0]} size={size} {...p} />
);

const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});

/* ================================ STREET (hook) ================================ */
// 1 — "In this world, everyone has a price tag over their head." : golden-hour street, every head has a glowing tag
export const P01: React.FC<ShotProps> = ({ t, shake }) => {
  const people: [LookHD, number, number, number, string, TagKind][] = [
    [KIDS[0], -5, 1.6, 1, "$12", "green"],
    [castHD.reporter, 5.5, -0.6, -1, "$40K", "green"],
    [castHD.grandma, -2.5, -2.4, 1, "$900K", "gold"],
    [castHD.teacher, 3.5, 3.0, -1, "$7", "green"],
    [KIDS[5], -7.5, -1.2, 1, "$0.50", "red"],
  ];
  return (
    <SunsetStreet>
      {people.map(([look, x0, z, dir, text, kind], i) => {
        const x = x0 + dir * t * 1.3;
        return (
          <group key={i}>
            <C look={look} position={[x, 0, z]} rotation={[0, dir * 1.45, 0]} pose={m.walk(t + i * 0.3, 0.9)} expression={kind === "red" ? "sad" : "smile"} blinkSeed={i} />
            <Tag look={look} at={[x, 0, z]} text={text} kind={kind} t={t + i} />
          </group>
        );
      })}
      <Cam pos={[lerp(0.5, 0.2, t / 2.6), lerp(4.4, 5.6, ease.inOut(prog(t, 0, 2.6))), lerp(17, 14.5, ease.inOut(prog(t, 0, 2.6)))]} look={[0, 4.6, -1]} fov={54} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

/* ================================ HOME (night) ================================ */
const MP: V3 = [-1.2, 0, -5.4];
const DP: V3 = [3.6, 0, -6.0];
const CRIB: V3 = [-1, 0, -6.4];

// 2 — "My mom is worth a million dollars." : mom glows gold, sparkles
export const P02: React.FC<ShotProps> = ({ t, shake }) => {
  const pop = ease.outBack(prog(t, 0.6, 0.95));
  return (
    <NightLivingRoom keyTarget={[MP[0], 2, MP[2]]}>
      <C look={MOM} position={MP} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 2), m.handsHips())} expression="smug" blinkSeed={2} />
      <Tag look={MOM} at={MP} text="$1,000,000" kind="gold" t={t} size={0.4 + 0.75 * pop} glow={1.2} />
      <Cam pos={[MP[0] + 0.6, 5.4, lerp(4.4, 3.4, ease.inOut(prog(t, 0, 1.9)))]} look={[MP[0], 5.4, MP[2]]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 3 — "My dad? Three dollars." : dad on the couch eating chips, a sad little tag
export const P03: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom keyTarget={[DP[0], 2, DP[2]]}>
    <C look={DAD} position={DP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 4), m.shrug())} expression="neutral" blinkSeed={4} />
    <Tag look={DAD} at={DP} text="$3" kind="green" t={t} size={0.55} glow={0.7} flicker={0.4} />
    <Cam pos={[DP[0] - 0.8, 4.2, lerp(2.2, 1.6, t / 1.25)]} look={[DP[0], 5.0, DP[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 4 — "It was on sale!" : dad points at his own tag, a SALE sticker slaps on
export const P04: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom keyTarget={[DP[0], 2, DP[2]]}>
    <C look={DAD} position={DP} rotation={[0, -0.1, 0]} pose={layer(m.idle(t, 4), layer(m.talk(t, mouthAt(frame)), { rShoulder: [-2.9, 0.1, 0.25] }))} mouth={mouthAt(frame)} expression="grin" blinkSeed={4} />
    <Tag look={DAD} at={DP} text="$3" kind="green" t={t} size={0.75} glow={0.8} sale={t > 0.25} />
    <Cam pos={[DP[0] + 0.3, 4.6, lerp(1.6, 1.0, t / 1.3)]} look={[DP[0], 5.6, DP[2]]} fov={42} shake={shake + (t > 0.25 && t < 0.4 ? 0.15 : 0)} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 5 — "My baby sister's tag just says: priceless." (boom) : crib, rainbow tag erupts
export const P05: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 1.7, 2.05));
  const BP: V3 = [CRIB[0], 1.9, CRIB[2]];
  return (
    <NightLivingRoom keyTarget={[CRIB[0], 2, CRIB[2]]}>
      <Crib position={CRIB} scale={1.1} />
      <C look={BABY} position={BP} rotation={[0, 0.1, 0]} pose={m.idle(t, 1)} expression={k > 0.5 ? "smug" : "neutral"} blinkSeed={3} />
      <Tag look={BABY} at={BP} text={k > 0.01 ? "PRICELESS" : "..."} kind={k > 0.01 ? "rainbow" : "blue"} t={t} size={0.5 + 0.55 * k} glow={0.7 + k * 0.9} />
      {k > 0.01 && <TagShards t={t - 1.7} position={[BP[0], BP[1] + headTopHD(BABY) + 1, BP[2]]} color="#ffd1ff" n={18} />}
      <Cam pos={[CRIB[0] + 0.4, lerp(4.4, 5.0, t / 2.5), lerp(2.6, 1.4, ease.inOut(prog(t, 0, 2.5)))]} look={[CRIB[0], 4.4, CRIB[2]]} fov={46} shake={shake} />
      <PostFX {...NIGHT} bloom={1.1} />
    </NightLivingRoom>
  );
};

// 6 — "Goo gaga." : close-up baby talking, tag reflection on her face
export const P06: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const BP: V3 = [CRIB[0], 1.9, CRIB[2]];
  return (
    <NightLivingRoom keyTarget={[CRIB[0], 2, CRIB[2]]}>
      <Crib position={CRIB} scale={1.1} />
      <C look={BABY} position={BP} rotation={[0, 0.05, 0]} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
      <Tag look={BABY} at={BP} text="PRICELESS" kind="rainbow" t={t} size={1.05} glow={1.4} />
      <Cam pos={[CRIB[0] + 0.15, 4.4, lerp(-1.4, -2.0, t)]} look={[CRIB[0], 4.6, CRIB[2]]} fov={42} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 7 — "That means: pay me." : baby holds her hand out, dad drops a bill in it
export const P07: React.FC<ShotProps> = ({ t, shake }) => {
  const BP: V3 = [CRIB[0], 1.9, CRIB[2]];
  const drop = prog(t, 0.6, 1.2);
  return (
    <NightLivingRoom keyTarget={[CRIB[0], 2, CRIB[2]]}>
      <Crib position={CRIB} scale={1.1} />
      <C look={BABY} position={BP} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.5, 0, 0] })} expression="smug" blinkSeed={3} />
      <C look={DAD} position={[CRIB[0] + 3.2, 0, CRIB[2] + 1.2]} rotation={[0, -1.6, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.3, 0, 0] })} expression="sad" blinkSeed={4} />
      <Tag look={BABY} at={BP} text="PRICELESS" kind="rainbow" t={t} size={0.8} />
      <Tag look={DAD} at={[CRIB[0] + 3.2, 0, CRIB[2] + 1.2]} text="$3" kind="green" t={t} size={0.55} glow={0.6} />
      <Bill position={[lerp(CRIB[0] + 1.6, CRIB[0] + 0.9, drop), lerp(4.6, 3.3, drop * drop), CRIB[2] + lerp(1.0, 0.8, drop)]} rotation={[drop * 2, drop * 3, 0.3]} scale={0.8} />
      <Cam pos={[CRIB[0] + 1.2, 4.6, CRIB[2] + 7]} look={[CRIB[0] + 1.2, 3.8, CRIB[2]]} fov={44} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

/* ================================ CAFETERIA (noon) ================================ */
const KID_SPOTS: [number, number, number][] = [
  [-5.5, 2.6, 0.2],
  [-2.6, 3.0, -0.1],
  [0.4, 4.6, 0.6],
  [5.6, 2.9, -0.3],
  [8.4, 3.2, -0.6],
  [-4.0, 9.6, 0.4],
];
const Crowd: React.FC<{ t: number; face?: V3; expr?: "neutral" | "shock" | "smile" | "grin" | "angry"; pose?: (t: number, i: number) => R6Pose; tags?: boolean; skip?: number[] }> = ({ t, face, expr = "neutral", pose, tags = true, skip = [] }) => (
  <>
    {KID_SPOTS.map(([x, z, r], i) => {
      if (skip.includes(i)) return null;
      const ry = face ? Math.atan2(face[0] - x, face[2] - z) : r;
      const look = KIDS[i % KIDS.length];
      const tags$ = ["$20", "$15", "$8", "$45", "$30", "$12"];
      return (
        <group key={i}>
          <C look={look} position={[x, 0, z]} rotation={[0, ry, 0]} pose={pose ? pose(t, i) : m.idle(t + i * 0.6, i)} expression={expr} blinkSeed={i + 5} />
          {tags && <Tag look={look} at={[x, 0, z]} text={tags$[i]} kind="green" t={t + i} size={0.55} glow={0.8} light={false} ry={ry} />}
        </group>
      );
    })}
  </>
);

const RP: V3 = [2.0, 0, 3.4]; // rich kid mark in the aisle
const LP: V3 = [2.0, 0, -6.1]; // lunch lady at the serving line
const LUNCH_TAG: [string, TagKind] = ["$2", "green"];

// 8 — "Then the richest kid in school showed up." : he struts down the aisle, a golden glow
export const P08: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(13, RP[2] + 1.2, ease.out(prog(t, 0, 1.8)));
  const at: V3 = [RP[0], 0, z];
  return (
    <SunCafeteria>
      <Crowd t={t} face={at} expr="shock" />
      <C look={RICH} position={at} rotation={[0, Math.PI, 0]} pose={m.walk(t, 0.75)} expression="smug" blinkSeed={9} />
      <Tag look={RICH} at={at} text="$$$" kind="gold" t={t} size={0.8} />
      <Cam pos={[lerp(2.6, 2.2, t / 1.9), 3.4, -4.5]} look={[2.0, 4.0, 6]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 9 — "One BILLION dollars." (boom) : low angle hero shot, giant gold tag, bills rain
export const P09: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const pop = ease.outBack(prog(t, 0.35, 0.65));
  return (
    <SunCafeteria>
      <C look={RICH} position={RP} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), m.flex()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={9} />
      <Tag look={RICH} at={RP} text="$1,000,000,000" kind="gold" t={t} size={0.6 + 1.0 * pop} glow={1.3} dy={0.3 * pop} />
      {t > 0.35 && <BillRain t={t - 0.35} position={[RP[0], 0, RP[2]]} area={9} count={50} />}
      <Cam pos={[RP[0] + 0.8, 1.6, RP[2] - 6.2]} look={[RP[0], 5.4, RP[2]]} fov={lerp(54, 48, t / 1.35)} shake={shake} />
      <PostFX {...GOLD} bloom={1.05} />
    </SunCafeteria>
  );
};

// 10 — "Bow down, peasants." : the whole cafeteria kneels
export const P10: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const kneel = ease.out(prog(t, 0.25, 0.75));
  return (
    <SunCafeteria>
      <Crowd t={t} face={RP} expr="shock" pose={(tt, i) => (kneel > 0.5 ? layer(m.kneel(), { neck: [0.3, 0, 0], torso: [0.25, 0, 0] }) : m.idle(tt + i, i))} />
      <C look={RICH} position={RP} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), m.crossArms()))} mouth={mouthAt(frame)} expression="smug" blinkSeed={9} />
      <Tag look={RICH} at={RP} text="$1,000,000,000" kind="gold" t={t} size={1.2} glow={1.2} />
      <Cam pos={[RP[0] + 1.2, 8.6, RP[2] + 8.5]} look={[RP[0] - 0.4, 2.8, RP[2] - 2]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 11 — "But then he pushed the lunch lady." (boom) : shove, tray flies
export const P11: React.FC<ShotProps> = ({ t, shake }) => {
  const shove = prog(t, 0.35, 0.53);
  const fall = ease.out(prog(t, 0.45, 0.95));
  const at: V3 = [LP[0] + 2.3, 0, LP[2] + 0.7];
  const tray = prog(t, 0.45, 1.35);
  return (
    <SunCafeteria>
      <C look={LUNCH} position={[LP[0] - fall * 0.8, 0, LP[2] - fall * 0.2]} rotation={[0, 1.2 - fall * 0.4, fall * 0.9]} pose={fall > 0 ? layer(m.tumble(t), m.armsUp()) : layer(m.idle(t, 2), m.holdOut())} expression={fall > 0 ? "shock" : "smile"} blinkSeed={2} />
      <Hairnet position={[LP[0] - fall * 0.8, headTopHD(LUNCH) - 0.35, LP[2] - fall * 0.2]} />
      <Tag look={LUNCH} at={[LP[0] - fall * 0.8, 0, LP[2] - fall * 0.2]} text={LUNCH_TAG[0]} kind={LUNCH_TAG[1]} t={t} size={0.55} glow={0.9} />
      <C look={RICH} position={at} rotation={[0, -1.7, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.5 * (shove > 0 ? 1 : 0.3), 0, 0], lShoulder: [-1.5 * (shove > 0 ? 1 : 0.3), 0, 0], torso: [0.25 * shove, 0, 0] })} expression="angry" blinkSeed={9} />
      <Tag look={RICH} at={at} text="$1,000,000,000" kind="gold" t={t} size={0.8} />
      {tray < 1 && t > 0.45 ? (
        <LunchTray position={[LP[0] - 1.2 - tray * 1.5, 3.2 + tray * 2.6 - tray * tray * 5.2, LP[2] + 0.5]} rotation={[tray * 5, 0, tray * 3]} />
      ) : null}
      {t <= 0.45 && <LunchTray position={[LP[0] + 0.1, 3.0, LP[2] + 0.9]} />}
      <Cam pos={[LP[0] + 0.2, 4.8, LP[2] + 9.5]} look={[LP[0] + 0.1, 3.0, LP[2]]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 12 — "And his tag started dropping." (riser) : close on the tag – it flickers red, numbers spin down
const spinDown = (t: number) => {
  const v = Math.round(1_000_000_000 * Math.pow(10, -t * 2.6));
  return "$" + v.toLocaleString("en-US");
};
export const P12: React.FC<ShotProps> = ({ t, shake }) => {
  const red = prog(t, 0.3, 0.9);
  return (
    <SunCafeteria>
      <C look={RICH} position={RP} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { neck: [-0.45, 0, 0] })} expression="shock" blinkSeed={9} />
      <Tag look={RICH} at={RP} text={t < 0.3 ? "$1,000,000,000" : spinDown(t - 0.3)} kind={red > 0.5 ? "red" : "gold"} t={t} size={1.1} flicker={red} glow={1.2} />
      <Cam pos={[RP[0] + 0.5, lerp(4.8, 5.2, t / 1.6), RP[2] - lerp(8.0, 6.4, ease.inOut(prog(t, 0, 1.6)))]} look={[RP[0], 5.4, RP[2]]} fov={42} shake={shake + red * 0.04} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 13/14/15 — "A million..." / "a thousand..." / "ninety nine cents." : the tag crashes in steps, each a little sadder
const Drop: React.FC<ShotProps & { text: string; step: number; grade: PostProps }> = ({ t, shake, text, step, grade }) => {
  const k = prog(t, 0, 0.12);
  return (
    <SunCafeteria>
      <C look={step >= 2 ? RICH_NOSHADES : RICH} position={RP} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), step >= 2 ? m.nervous() : { neck: [-0.4, 0, 0] })} expression={step >= 2 ? "sad" : "shock"} blinkSeed={9} />
      {step >= 2 && <Coin position={[RP[0] + 0.5, 0.05, RP[2] - 1]} rotation={[Math.PI / 2, 0, 0.4]} />}
      <Tag look={RICH} at={RP} text={text} kind="red" t={t} size={1.1 - step * 0.18} glow={1.2 - step * 0.25} flicker={0.2 + step * 0.2} dy={-step * 0.15} />
      <TagShards t={t} position={[RP[0], headTopHD(RICH) + 0.9, RP[2]]} n={10 + step * 4} />
      <Cam pos={[RP[0] + [1.4, -1.6, 0.3][step], [5.0, 5.4, 4.4][step], RP[2] - [6.6, 6.2, 5.4][step] + k * 0.4]} look={[RP[0], [5.4, 5.1, 4.8][step], RP[2]]} fov={[42, 44, 40][step]} shake={shake + (1 - k) * 0.12} />
      <PostFX {...grade} />
    </SunCafeteria>
  );
};
export const P13: React.FC<ShotProps> = (p) => <Drop {...p} text="$1,000,000" step={0} grade={DAY} />;
export const P14: React.FC<ShotProps> = (p) => <Drop {...p} text="$1,000" step={1} grade={{ ...DAY, sat: 0.02, warm: 0.05 }} />;
export const P15: React.FC<ShotProps> = (p) => <Drop {...p} text="$0.99" step={2} grade={SAD} />;

// 16 — "No, no, NO!" : he grabs at his tag, crane up and away; everyone laughs
export const P16: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <Crowd t={t} face={RP} expr="grin" pose={(tt, i) => layer(m.idle(tt + i, i), { torso: [Math.abs(Math.sin(tt * 9 + i)) * 0.18, 0, 0], neck: [-0.2, 0, 0] })} />
    <C look={RICH_NOSHADES} position={RP} rotation={[0, Math.PI, 0]} pose={layer(m.reachUp(), layer(m.talk(t, mouthAt(frame)), { root: [Math.sin(t * 20) * 0.04, 0, 0] }))} mouth={mouthAt(frame)} expression="angry" blinkSeed={9} />
    <Tag look={RICH} at={RP} text="$0.99" kind="red" t={t} size={0.75} glow={0.8} flicker={0.6} dy={Math.sin(t * 12) * 0.15} />
    <Cam pos={[RP[0] + 0.4, lerp(5.2, 13, ease.inOut(prog(t, 0.2, 1.8))), RP[2] - lerp(3.2, 6, ease.inOut(prog(t, 0.2, 1.8)))]} look={[RP[0], lerp(5.0, 1.0, ease.inOut(prog(t, 0.2, 1.8))), RP[2]]} fov={48} shake={shake} />
    <PostFX {...DAY} />
  </SunCafeteria>
);

// 17 — "Then my baby sister crawled over..." : low dolly with the baby, rainbow tag leading
export const P17: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(12, RP[2] + 2.0, ease.out(prog(t, 0, 1.6)));
  const at: V3 = [RP[0] + 0.3, 0, z];
  return (
    <SunCafeteria>
      <Crowd t={t} face={at} expr="shock" skip={[0, 1, 2, 3, 4]} />
      <C look={BABY} position={at} rotation={[0, Math.PI, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      <PriceTag position={[at[0], 2.1, at[2] - 0.4]} text="PRICELESS" kind="rainbow" t={t} size={0.6} rotation={[0, Math.PI, 0]} />
      <Cam pos={[at[0] + 0.5, 1.9, at[2] - 3.4]} look={[at[0], 1.4, at[2]]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 18 — "and bought him." (boom) : she slaps a coin down, his tag stamps SOLD
export const P18: React.FC<ShotProps> = ({ t, shake }) => {
  const slap = prog(t, 0.35, 0.47);
  const sold = t > 0.5;
  const BPp: V3 = [RP[0] + 0.3, 0, RP[2] + 2.0];
  return (
    <SunCafeteria>
      <C look={BABY} position={BPp} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.4 - (1 - slap) * 1.4, 0, 0] })} expression="smug" blinkSeed={3} />
      <Coin position={[BPp[0] - 0.2, lerp(1.6, 0.05, slap), BPp[2] - 0.8]} rotation={[Math.PI / 2, 0, 0]} />
      <C look={RICH_NOSHADES} position={RP} rotation={[0, 0, 0]} pose={sold ? layer(m.idle(t, 1), m.cover()) : m.nervous()} expression="shock" blinkSeed={9} />
      <Tag look={RICH} at={RP} text={sold ? "SOLD" : "$0.99"} kind={sold ? "sold" : "red"} t={t} size={sold ? 1.15 : 0.8} glow={sold ? 1.5 : 0.7} />
      {sold && <TagShards t={t - 0.5} position={[RP[0], headTopHD(RICH) + 0.9, RP[2]]} color="#ffd23f" n={20} />}
      <Cam pos={[RP[0] + 5.2, 6.2, RP[2] + 4.4]} look={[RP[0] + 0.2, 2.6, RP[2] + 1.2]} fov={50} shake={shake} />
      <PostFX {...DAY} bloom={1.0} />
    </SunCafeteria>
  );
};

/* ================================ NURSERY (night) ================================ */
const CT: V3 = [-1.2, 0, -6.6];
const BT: V3 = [CT[0] - 0.2, 3.0, CT[2] + 0.1];
const RN: V3 = [CT[0] + 3.0, 0, CT[2] + 0.9];

// 19 — "Now he changes her diapers." : held at arm's length, fumes
export const P19: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom keyTarget={[CT[0], 2, CT[2]]}>
    <ChangingTable position={CT} />
    <C look={BABY} position={BT} rotation={[0, 0, 0]} pose={m.idle(t, 1)} expression="smug" blinkSeed={3} />
    <Tag look={BABY} at={BT} text="PRICELESS" kind="rainbow" t={t} size={0.6} dy={-0.1} />
    <C look={RICH_NOSHADES} position={RN} rotation={[0, -1.35, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.6, 0.1, 0], neck: [0, 0.6, 0], torso: [-0.1, 0.25, 0] })} expression="sad" blinkSeed={9} />
    <Diaper position={[RN[0] - 1.5, 3.5, RN[2] + 0.4]} dirty rotation={[0, 0, Math.sin(t * 6) * 0.15]} />
    <Tag look={RICH} at={RN} text="SOLD" kind="sold" t={t} size={0.7} glow={0.9} />
    <Cam pos={[CT[0] + 3.0, 5.0, CT[2] + 8.8]} look={[CT[0] + 1.9, 4.4, CT[2] + 0.4]} fov={lerp(46, 42, t / 0.95)} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 20 — "Every. Single. Day." : three hard cuts, a day counter tag above the changing table
export const P20: React.FC<ShotProps> = ({ t, shake }) => {
  const cut = t < 0.6 ? 0 : t < 0.95 ? 1 : 2;
  const day = ["DAY 1", "DAY 2", "DAY 365"][cut];
  const cams: [V3, V3, number][] = [
    [[CT[0] - 1.6, 4.6, CT[2] + 7.0], [CT[0] + 1.2, 4.2, CT[2] + 0.6], 46],
    [[CT[0] + 5.6, 5.4, CT[2] + 6.0], [CT[0] + 1.2, 4.0, CT[2] + 0.4], 44],
    [[CT[0] + 1.4, 5.2, CT[2] + 9.0], [CT[0] + 1.4, 5.0, CT[2]], 46],
  ];
  const [p, l, f] = cams[cut];
  return (
    <NightLivingRoom keyTarget={[CT[0], 2, CT[2]]} lamp={cut === 2 ? 0.7 : 1}>
      <ChangingTable position={CT} />
      <C look={BABY} position={BT} pose={m.idle(t, 1)} expression={cut === 2 ? "grin" : "smug"} blinkSeed={3} />
      <C look={RICH_NOSHADES} position={RN} rotation={[0, -1.35, 0]} pose={layer(m.idle(t, 1), cut === 2 ? m.facepalm() : { rShoulder: [-1.6, 0.1, 0], neck: [0, 0.6, 0] })} expression={cut === 2 ? "dizzy" : "sad"} blinkSeed={9} />
      <Diaper position={[RN[0] - 1.5, 3.5, RN[2] + 0.4]} dirty />
      {cut === 2 &&
        [0, 1, 2, 3, 4].map((i) => <Diaper key={i} position={[RN[0] - 2.5 + i * 0.5, 0.3 + (i % 2) * 0.5, RN[2] - 0.6 + (i % 3) * 0.3]} rotation={[0, i, 0]} />)}
      <PriceTag position={[CT[0] + 0.3, 7.6, CT[2] + 0.5]} text={day} kind="blue" t={t} size={1.1} />
      <Cam pos={p} look={l} fov={f} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 21 — "Comment what YOUR price tag would be." : me to camera, my tag spins through values → "?"
export const P21: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const vals = ["$5", "$1M", "$0.01", "$42", "$9,999"];
  const settle = t > 1.05;
  const text = settle ? "???" : vals[Math.floor(t * 9) % vals.length];
  const MEP: V3 = [0.4, 0, -3.4];
  return (
    <NightLivingRoom keyTarget={[MEP[0], 2, MEP[2]]}>
      <C look={ME} position={MEP} pose={layer(m.idle(t, 2), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} />
      <Tag look={ME} at={MEP} text={text} kind={settle ? "rainbow" : "blue"} t={t} size={1.0} glow={1.2} />
      <C look={MOM} position={[-3.4, 0, -6.6]} rotation={[0, 0.4, 0]} pose={m.idle(t, 3)} expression="smile" blinkSeed={2} />
      <Tag look={MOM} at={[-3.4, 0, -6.6]} text="$1,000,000" kind="gold" t={t} size={0.6} light={false} />
      <C look={DAD} position={[4.2, 0, -6.8]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 4), m.shrug())} expression="grin" blinkSeed={4} />
      <Tag look={DAD} at={[4.2, 0, -6.8]} text="$3" kind="green" t={t} size={0.5} sale light={false} />
      <Cam pos={[MEP[0] + 0.2, 4.4, lerp(3.6, 2.6, ease.inOut(prog(t, 0, 1.9)))]} look={[MEP[0], 4.7, MEP[2] - 2]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};
