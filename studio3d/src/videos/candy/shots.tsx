// "In this town, on your birthday, it rains candy… but never on my brother's." — 19 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom } from "../../engine/sets4";
import { NightTown } from "../../engine/sets3";
import { HouseHD } from "../../engine/props3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown, ColorOrbs } from "../../engine/props20";
import { CandyCloud, CandyRain, GlassJar, NightKidRoom } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#4cc9f0", sleeves: "long", pants: "#3a3a5a", hairColor: "#3b2416", freckles: true };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };
const GMA: LookHD = { ...castHD.grandma, jacket: "#8e7dbe" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.artKid, castHD.promGirl];

const CANDY: PostProps = { bloom: 0.75, threshold: 0.92, warm: 0.3, sat: 0.5, contrast: 0.2, vignette: 0.36, exposure: 0.84 };
const DRAIN: PostProps = { bloom: 0.6, threshold: 0.92, warm: -0.1, sat: -0.3, contrast: 0.24, vignette: 0.55, exposure: 0.88 };
const NIGHTP: PostProps = { bloom: 1.05, threshold: 0.78, warm: -0.05, sat: 0.35, contrast: 0.2, vignette: 0.58, exposure: 0.95 };
const MAGIC: PostProps = { bloom: 1.35, threshold: 0.66, warm: 0.2, sat: 0.6, contrast: 0.16, vignette: 0.45, exposure: 1.0 };

const cheer = (t: number) => layer(m.armsUp(), { lShoulder: [-0.2, 0, 2.6 + Math.sin(t * 8) * 0.25], rShoulder: [-0.2, 0, -2.6 - Math.sin(t * 8 + 1) * 0.25] });

const YARD: V3 = [6.4, 0, -2.6];
const jarAt = (t: number, glow = 1, open = 0, release = 0) => <GlassJar t={t} glow={glow} open={open} release={release} scale={0.7} position={[0, -0.6, 0]} />;

// 1 — "In this town, on your birthday, it rains candy." : crane from the sky down to one house where it rains candy
export const C01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.7));
  return (
    <CandyTown>
      <CandyCloud position={[YARD[0], 14, YARD[2]]} scale={1.3} glow={0.5} />
      <CandyRain t={t} kind="mixed" center={YARD} hw={4.5} hd={3} top={13} k={prog(t, 1.5, 2.0)} n={110} />
      <C look={NAR} position={YARD} rotation={[0, 0.2, 0]} pose={t > 1.6 ? cheer(t) : m.idle(t, 1)} expression={t > 1.6 ? "grin" : "smile"} blinkSeed={2} />
      <Cam pos={[lerp(-6, 4, k), lerp(26, 8, k), lerp(30, 15, k)]} look={[YARD[0] - 1, lerp(10, 5, k), YARD[2]]} fov={48} shake={shake} />
      <PostFX {...CANDY} />
    </CandyTown>
  );
};

// 2 — "Only on your house. Only for you." : side view, the rain stops exactly at the fence; neighbour kids dry
export const C02: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <CandyCloud position={[YARD[0], 14, YARD[2]]} scale={1.3} glow={0.5} />
    <CandyRain t={t + 3} kind="mixed" center={YARD} hw={4.5} hd={3} top={13} n={110} />
    <C look={NAR} position={YARD} rotation={[0, 0.3, 0]} pose={cheer(t)} expression="grin" blinkSeed={2} />
    <C look={KIDS[0]} position={[1.6, 0, -2.6]} rotation={[0, 0.6, 0]} pose={m.idle(t, 3)} expression="shock" blinkSeed={4} />
    <C look={KIDS[1]} position={[-1.4, 0, -3.2]} rotation={[0, 0.5, 0]} pose={m.crossArms()} expression="sad" blinkSeed={5} />
    <Cam pos={[lerp(2.6, 3.4, t / 2.2), 3.6, 11.5]} look={[2.8, 3.6, -3]} fov={62} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

// 3 — "On my birthday, it rained gummy bears." : close on the narrator catching gummy bears
export const C03: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <CandyRain t={t} kind="gummy" center={[YARD[0], 0, YARD[2] + 1]} hw={3} hd={2} top={9} n={70} size={0.75} />
    <C look={NAR} position={YARD} rotation={[0, 0, 0]} pose={layer(cheer(t), { neck: [-0.35, 0, 0] })} expression="grin" blinkSeed={2} />
    <Cam pos={[YARD[0] + lerp(0.8, -0.6, t / 2.3), 3.4, YARD[2] + 6.8]} look={[YARD[0], 4.4, YARD[2]]} fov={44} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

// 4 — "On my mom's, it rained chocolate." : mom twirls under a chocolate shower
export const C04: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <CandyRain t={t} kind="choc" center={[YARD[0], 0, YARD[2] + 1]} hw={3.5} hd={2} top={10} n={55} size={0.8} />
    <C look={MOM} position={YARD} rotation={[0, Math.sin(t * 2) * 0.5, 0]} pose={cheer(t)} expression="grin" blinkSeed={7} />
    <Cam pos={[YARD[0] - 1.2, 5.6, YARD[2] + 8]} look={[YARD[0], 4.6, YARD[2]]} fov={44} shake={shake} />
    <PostFX {...CANDY} />
  </CandyTown>
);

// 5 — "On my dad's… it rained broccoli." : dad waits, arms open, then broccoli rain; disgust
export const C05: React.FC<P> = ({ t, shake }) => {
  const on = t > 1.05;
  return (
    <CandyTown>
      <CandyRain t={t - 1.05} kind="broccoli" center={[YARD[0], 0, YARD[2] + 1]} hw={3} hd={2} top={10} k={on ? 1 : 0} n={45} size={0.85} />
      <C look={DAD} position={YARD} rotation={[0, 0, 0]} pose={on ? m.cover() : layer(cheer(t), { neck: [-0.4, 0, 0] })} expression={on ? "angry" : "grin"} blinkSeed={8} />
      <Cam pos={[YARD[0], lerp(3.8, 4.4, prog(t, 1, 3.5)), YARD[2] + lerp(7.5, 6, prog(t, 1, 3.5))]} look={[YARD[0], 5.2, YARD[2]]} fov={44} shake={shake} />
      <PostFX {...(on ? { ...CANDY, sat: 0.2, warm: 0.1 } : CANDY)} />
    </CandyTown>
  );
};

// 6 — "But on my little brother's birthday… nothing. Not one drop." : brother alone, party hat, under an empty sky
export const C06: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.7));
  return (
    <CandyTown>
      <C look={BRO} position={YARD} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), { neck: [-0.55, 0, 0] })} expression="sad" blinkSeed={5} />
      <Cam pos={[YARD[0] + 0.4, lerp(1.6, 12, k), YARD[2] + lerp(5.5, 9, k)]} look={[YARD[0], lerp(3.2, 2, k), YARD[2]]} fov={46} shake={shake} />
      <PostFX {...(t > 1.9 ? DRAIN : CANDY)} />
    </CandyTown>
  );
};

// 7 — "Every single year." : brother on the porch step, neighbours' houses raining candy in the background
export const C07: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <CandyCloud position={[-9, 15, -4]} glow={0.4} />
    <CandyRain t={t} kind="mixed" center={[-9, 0, -4]} hw={4} hd={2} top={14} n={70} />
    <CandyCloud position={[27, 15, -4]} glow={0.4} />
    <CandyRain t={t + 1} kind="gummy" center={[27, 0, -4]} hw={4} hd={2} top={14} n={60} />
    <C look={BRO} position={[YARD[0], 0, YARD[2]]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 5), { neck: [-0.3, -0.4, 0] })} expression="sad" blinkSeed={5} />
    <Cam pos={[YARD[0] + 3.5, 3, YARD[2] + 7]} look={[YARD[0] - 3, 3.4, YARD[2] - 2]} fov={50} shake={shake} />
    <PostFX {...DRAIN} />
  </CandyTown>
);

// 8 — "Kids at school said the sky forgot him." : kids point and laugh, brother in the middle
export const C08: React.FC<P> = ({ t, shake }) => (
  <CandyTown park>
    {KIDS.map((k, i) => {
      const a = -1.3 + i * 0.87;
      const p: V3 = [Math.sin(a) * 4.2, 0, -Math.cos(a) * 4.2 - 1];
      return <C key={i} look={k} position={p} rotation={[0, -a, 0]} pose={layer(m.idle(t, i), { rShoulder: [-1.5, 0, 0], neck: [0.1 * Math.sin(t * 9 + i), 0, 0] })} expression="grin" blinkSeed={i} />;
    })}
    <C look={BRO} position={[0, 0, -1]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), { neck: [-0.5, 0, 0] })} expression="sad" blinkSeed={5} />
    <Cam pos={[0.5, 5.5, 10]} look={[0, 3, -2.5]} fov={46} shake={shake} />
    <PostFX {...DRAIN} />
  </CandyTown>
);

// 9 — "This year, I stayed up and watched." : narrator at the bedroom window, peeking out
export const C09: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.25} moon={1}>
    <C look={{ ...NAR, shirt: "#ffe680", pants: "#ffe680" }} position={[5, 0, -6.6]} rotation={[0, Math.PI - 0.2, 0]} pose={layer(m.idle(t, 2), { neck: [0.15, 0, 0] })} expression="neutral" blinkSeed={2} />
    <Cam pos={[lerp(2.2, 2.8, t / 2), 5.2, lerp(1.5, 0.5, t / 2)]} look={[5, 4.6, -8]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 10 — "At midnight, he sneaked out with a glass jar." : brother tiptoes down the moonlit street with a glowing jar
export const C10: React.FC<P> = ({ t, shake }) => {
  const z = lerp(4, -2, t / 2.5);
  return (
    <NightTown>
      <C look={BRO} position={[2, 0, z]} rotation={[0, Math.PI, 0]} pose={layer(m.walk(t, 0.55), m.holdItem())} expression="neutral" holdR={jarAt(t)} blinkSeed={5} />
      <Cam pos={[5.5, 2.2, z + 6]} look={[2, 2.2, z - 1]} fov={48} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightTown>
  );
};

const DARK: V3 = [0, 0, -18];
// 11 — "He walked to the last house on the street. The one with no lights." : the dark house, brother walking up
export const C11: React.FC<P> = ({ t, shake }) => {
  const z = lerp(4, -5, t / 3.5);
  return (
    <NightTown>
      <HouseHD position={DARK} wall="#9a96a8" roof="#2e2a38" lit={false} garage={false} />
      <C look={BRO} position={[0.8, 0, z]} rotation={[0, Math.PI, 0]} pose={layer(m.walk(t, 0.5), m.holdItem())} expression="neutral" holdR={jarAt(t)} blinkSeed={5} />
      <Cam pos={[-1.5, 3.4, z + 10]} look={[0.5, 6, DARK[2]]} fov={50} shake={shake} />
      <PostFX {...{ ...NIGHTP, sat: 0.1 }} />
    </NightTown>
  );
};

// 12 — "An old lady lived there. All alone. Nobody remembered her birthday." : grandma alone, one unlit cupcake
export const C12: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.3}>
    <C look={GMA} position={[2.4, 0, -4.2]} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 9), { neck: [-0.35, 0, 0], lShoulder: [-0.6, 0, 0.3], rShoulder: [-0.6, 0, -0.3] })} expression="sad" blinkSeed={9} />
    <mesh position={[1.9, 2.55, -2.5]}>
      <cylinderGeometry args={[0.35, 0.28, 0.4, 16]} />
      <meshStandardMaterial color="#f2c6d6" roughness={0.6} />
    </mesh>
    <mesh position={[1.9, 2.95, -2.5]}>
      <cylinderGeometry args={[0.03, 0.03, 0.35, 6]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
    <mesh position={[1.9, 1.2, -2.5]}>
      <cylinderGeometry args={[0.9, 0.9, 2.3, 20]} />
      <meshStandardMaterial color="#6b4a32" roughness={0.6} />
    </mesh>
    <Cam pos={[lerp(-0.6, 0.4, t / 4.3), 4.6, 6.2]} look={[2.2, 3.8, -3.6]} fov={44} shake={shake} />
    <PostFX {...{ ...NIGHTP, sat: -0.1, warm: -0.1 }} />
  </NightLivingRoom>
);

const DOOR: V3 = [DARK[0] + 0.8, 0, DARK[2] + 7.6];
// 13 — "My brother opened his jar." : doorstep, grandma opens the door, the jar lid lifts, light on their faces
export const C13: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={DARK} wall="#9a96a8" roof="#2e2a38" lit={false} garage={false} />
    <C look={GMA} position={[DOOR[0], 0.6, DOOR[2] - 0.3]} rotation={[0, 0, 0]} pose={m.idle(t, 9)} expression="shock" blinkSeed={9} />
    <C look={BRO} position={[DOOR[0] + 0.4, 0, DOOR[2] + 3]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 5), m.holdOut())} expression="smile" blinkSeed={5} />
    <GlassJar t={t} glow={0.6 + prog(t, 0.3, 1.2)} open={ease.out(prog(t, 0.3, 1.2))} position={[DOOR[0] + 0.4, 2.25, DOOR[2] + 2.0]} scale={0.8} />
    <Cam pos={[DOOR[0] + 4.2, 3.4, DOOR[2] + 6.5]} look={[DOOR[0], 3.2, DOOR[2] + 1]} fov={44} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 14 — "Inside were all his birthdays. Every one he never used." : macro on the jar: swirling birthday sparkles
export const C14: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={DARK} wall="#9a96a8" roof="#2e2a38" lit={false} garage={false} />
    <GlassJar t={t * 1.5} glow={0.7} open={1} position={[DOOR[0] + 0.4, 2.25, DOOR[2] + 2.0]} scale={0.8} />
    <ColorOrbs at={[DOOR[0] + 0.4, 3.1, DOOR[2] + 2.0]} t={t} n={40} spread={0.8} rise={0.5} size={0.06} />
    <Cam pos={[DOOR[0] + 0.4 + Math.sin(t * 0.5) * 0.8, 3.3, DOOR[2] + 4.6 - t * 0.3]} look={[DOOR[0] + 0.4, 2.9, DOOR[2] + 2]} fov={40} shake={shake} />
    <PostFX {...{ ...MAGIC, bloom: 0.9, threshold: 0.8, exposure: 0.9 }} />
  </NightTown>
);

// 15 — "He gave them to her." : brother holds the jar up to grandma, she takes it
export const C15: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 0.8));
  return (
    <NightTown>
      <HouseHD position={DARK} wall="#9a96a8" roof="#2e2a38" lit={false} garage={false} />
      <C look={GMA} position={[DOOR[0], 0.6, DOOR[2] + 0.3]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 9), m.holdOut())} expression={t > 0.6 ? "love" : "shock"} blinkSeed={9} />
      <C look={BRO} position={[DOOR[0] + 0.2, 0, DOOR[2] + 3]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 5), m.holdOut())} expression="grin" blinkSeed={5} />
      <GlassJar t={t} glow={0.6} open={1} position={[DOOR[0] + 0.1, lerp(2.25, 3.2, k), DOOR[2] + lerp(2.0, 1.3, k)]} scale={0.8} />
      <Cam pos={[DOOR[0] - 3.4, 3.5, DOOR[2] + 6.2]} look={[DOOR[0] + 0.3, 3.4, DOOR[2] + 1]} fov={44} shake={shake} />
      <PostFX {...{ ...MAGIC, bloom: 0.9, threshold: 0.8, exposure: 0.9 }} />
    </NightTown>
  );
};

// 16 — "And for the first time in fifty years… it rained candy on her house." : sparkles rise, a cloud forms, candy rains, house lights up
export const C16: React.FC<P> = ({ t, shake }) => {
  const rain = t > 2.55;
  const k = ease.inOut(prog(t, 0, 4.2));
  return (
    <NightTown>
      <HouseHD position={DARK} wall={rain ? "#ffc8dd" : "#9a96a8"} roof={rain ? "#c9184a" : "#2e2a38"} lit={rain} garage={false} />
      <ColorOrbs at={[DOOR[0], 3, DOOR[2] + 1]} t={t} n={140} spread={3 + t * 2} rise={4 + t * 3} size={0.12} />
      {t > 1.5 && <CandyCloud position={[DARK[0], 20, DARK[2] + 6]} scale={1.2 + prog(t, 1.5, 2.5) * 1.3} glow={1} />}
      <CandyRain t={t - 2.55} kind="mixed" center={[DARK[0], 0, DARK[2] + 9]} hw={8} hd={4} top={18} k={rain ? 1 : 0} n={160} />
      <C look={GMA} position={[DOOR[0] - 1.5, 0, DOOR[2] + 1.6]} rotation={[0, 0.2, 0]} pose={rain ? cheer(t) : m.idle(t, 9)} expression={rain ? "grin" : "shock"} blinkSeed={9} />
      <C look={BRO} position={[DOOR[0] + 1.6, 0, DOOR[2] + 2.4]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 5), { neck: [-0.4, 0, 0] })} expression="smile" blinkSeed={5} />
      <Cam pos={[lerp(2, -2, k), lerp(4, 6, k), DOOR[2] + lerp(10, 18, k)]} look={[DOOR[0], lerp(4, 8, k), DARK[2] + 4]} fov={50} shake={shake} />
      <PostFX {...MAGIC} />
    </NightTown>
  );
};

// 17 — "Then the sky looked down at my brother…" : low angle, a small glowing cloud slides over the brother
export const C17: React.FC<P> = ({ t, shake }) => {
  const x = lerp(-10, DOOR[0] + 1.6, ease.inOut(prog(t, 0, 1.8)));
  return (
    <NightTown>
      <HouseHD position={DARK} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
      <CandyCloud position={[x, 11, DOOR[2] + 1]} glow={0.3} />
      <C look={BRO} position={[DOOR[0] + 1.6, 0, DOOR[2] + 2.4]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), { neck: [-0.6, 0, 0] })} expression={t > 1.2 ? "shock" : "smile"} blinkSeed={5} />
      <Cam pos={[DOOR[0] + 2.6, 1.4, DOOR[2] + 8.5]} look={[DOOR[0] + 1.4, 6, DOOR[2] + 1.5]} fov={58} shake={shake} />
      <PostFX {...{ ...MAGIC, bloom: 0.9, threshold: 0.8, exposure: 0.9 }} />
    </NightTown>
  );
};

// 18 — "and it rained on him too." : candy rain on the brother, he laughs with grandma
export const C18: React.FC<P> = ({ t, shake }) => {
  const on = t > 0.75;
  return (
    <NightTown>
      <HouseHD position={DARK} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
      <CandyCloud position={[DOOR[0] + 1.6, 12, DOOR[2] + 1]} glow={0.3} />
      <CandyRain t={t - 0.75} kind="gummy" center={[DOOR[0] + 1.6, 0, DOOR[2] + 2.4]} hw={2.6} hd={2} top={11} k={on ? 1 : 0} n={70} size={0.7} />
      <C look={BRO} position={[DOOR[0] + 1.6, 0, DOOR[2] + 2.4]} rotation={[0, 0, 0]} pose={on ? cheer(t) : layer(m.idle(t, 5), { neck: [-0.5, 0, 0] })} expression={on ? "grin" : "shock"} blinkSeed={5} />
      <C look={GMA} position={[DOOR[0] - 2, 0, DOOR[2] + 1.6]} rotation={[0, 0.4, 0]} pose={cheer(t + 1)} expression="grin" blinkSeed={9} />
      <Cam pos={[DOOR[0] + 1.2, 3.6, DOOR[2] + lerp(9, 7.5, t / 2)]} look={[DOOR[0] + 0.6, 3.6, DOOR[2] + 2]} fov={46} shake={shake} />
      <PostFX {...MAGIC} />
    </NightTown>
  );
};

// 19 — CTA : wide night street, candy raining on the brother and grandma, narrator watching from the window
export const C19: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={DARK} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
    <CandyCloud position={[DOOR[0], 16, DOOR[2] + 2]} scale={2} glow={1} />
    <CandyRain t={t + 4} kind="mixed" center={[DOOR[0], 0, DOOR[2] + 2]} hw={6} hd={3} top={15} n={160} />
    <C look={BRO} position={[DOOR[0] + 1.6, 0, DOOR[2] + 2.4]} rotation={[0, 0, 0]} pose={cheer(t)} expression="grin" blinkSeed={5} />
    <C look={GMA} position={[DOOR[0] - 2, 0, DOOR[2] + 1.6]} rotation={[0, 0.4, 0]} pose={cheer(t + 1)} expression="grin" blinkSeed={9} />
    <Cam pos={[DOOR[0] + 0.4, lerp(5, 9, t / 2), DOOR[2] + 15]} look={[DOOR[0], 7, DOOR[2] - 1]} fov={50} shake={shake} />
    <PostFX {...MAGIC} />
  </NightTown>
);


