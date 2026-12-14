// "In this town, every kid has their own star in the sky… my brother's went out." — 18 shots.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom } from "../../engine/sets4";
import { NightTown } from "../../engine/sets3";
import { HouseHD } from "../../engine/props3";
import { Microphone } from "../../engine/props6";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { GlassJar, KidStar, NightKidRoom } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#4cc9f0", decal: "none", pants: "#2b2d42" };
const NARPJ: LookHD = { ...NAR, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#06d6a0", sleeves: "long", pants: "#2b4a5a", hairColor: "#3b2416" };
const BROPJ: LookHD = { ...BRO, shirt: "#b8f5d8", pants: "#b8f5d8" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ffd23f" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#ff9f1c" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.artKid, castHD.promGirl];

const BLUE = "#4cc9f0";
const GOLD = "#ffd23f";
const DADC = "#ff9f1c";
const GREEN = "#2dffb3";
const SKY_STARS: [V3, string][] = [
  [[-14, 30, -40], "#ff4d6d"], [[-6, 36, -46], "#b15cff"], [[4, 33, -42], BLUE], [[13, 38, -48], GOLD], [[22, 31, -44], "#ff70c8"],
  [[-20, 40, -52], "#2ec4ff"], [[9, 26, -38], "#ffd23f"], [[-2, 28, -36], GREEN], [[18, 24, -36], "#06d6a0"], [[-11, 23, -34], "#ff9f1c"],
];
const BRO_STAR: V3 = [-2, 28, -36];

const NIGHTP: PostProps = { bloom: 1.05, threshold: 0.76, warm: -0.05, sat: 0.4, contrast: 0.2, vignette: 0.55, exposure: 0.95 };
const STARP: PostProps = { bloom: 1.25, threshold: 0.7, warm: 0.05, sat: 0.5, contrast: 0.18, vignette: 0.5, exposure: 0.98 };
const DARKP: PostProps = { bloom: 0.8, threshold: 0.8, warm: -0.25, sat: -0.2, contrast: 0.28, vignette: 0.7, exposure: 0.85 };

const Sky: React.FC<{ t: number; broGlow?: number; skip?: number }> = ({ t, broGlow = 1, skip = -1 }) => (
  <>
    {SKY_STARS.map(([p, c], i) => (i === skip ? null : <KidStar key={i} position={p} color={c} t={t} seed={i} glow={p === BRO_STAR ? broGlow : 1} scale={1.6} />))}
  </>
);
const lookUp = (t: number, s: number) => layer(m.idle(t, s), { neck: [-0.6, 0, 0] });

// 1 — "In this town, every kid has their own star in the sky." : crane up from kids looking up to the starry sky
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.2));
  return (
    <NightTown>
      <Sky t={t} />
      {KIDS.map((l, i) => (
        <C key={i} look={l} position={[-4.5 + i * 3, 0, -1 + (i % 2) * 1.5]} rotation={[0, 0, 0]} pose={lookUp(t, i)} expression="smile" blinkSeed={i} />
      ))}
      <Cam pos={[0.5, lerp(3, 6, k), lerp(11, 14, k)]} look={[0.5, lerp(4, 22, k), lerp(-2, -30, k)]} fov={54} shake={shake} />
      <PostFX {...STARP} />
    </NightTown>
  );
};

// 2 — "When you're happy, it shines." : a kid jumps for joy; his star flares above him
export const S02: React.FC<P> = ({ t, shake }) => {
  const j = Math.max(0, Math.sin(t * 6)) * 0.8;
  return (
    <NightTown>
      <C look={KIDS[1]} position={[0, j, 0]} rotation={[0, 0, 0]} pose={m.armsUp()} expression="grin" blinkSeed={2} />
      <KidStar position={[0, 10, -3]} color="#b15cff" t={t} glow={1 + Math.sin(t * 6) * 0.5} scale={1.4} />
      <Cam pos={[0.4, 3.2, 10]} look={[0, 6, -1]} fov={52} shake={shake} />
      <PostFX {...STARP} />
    </NightTown>
  );
};

// 3 — "Mine is blue. My mom's is gold." : narrator and mom point up at their stars
export const S03: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <C look={NAR} position={[-1.6, 0, 0]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.7, 0, -0.2], neck: [-0.3, 0, 0] })} expression="grin" blinkSeed={1} />
    <C look={MOM} position={[1.8, 0, -0.6]} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 2), { lShoulder: [-2.7, 0, 0.2], neck: [-0.3, 0, 0] })} expression="smile" blinkSeed={2} />
    <KidStar position={[-3, 11, -4]} color={BLUE} t={t} glow={t > 0.1 ? 1.2 : 0.4} scale={1.3} />
    <KidStar position={[3.4, 12, -5]} color={GOLD} t={t} glow={t > 1.1 ? 1.2 : 0.3} scale={1.3} />
    <Cam pos={[0.2, 3.4, 11]} look={[0.2, 6.5, -2]} fov={56} shake={shake} />
    <PostFX {...STARP} />
  </NightTown>
);

// 4 — "And my dad's… only shines on payday." : dad's tiny star sputters, then lights when he waves his paycheck
export const S04: React.FC<P> = ({ t, shake }) => {
  const pay = t > 1.85;
  return (
    <NightTown>
      <C look={DAD} position={[0, 0, 0]} rotation={[0, 0, 0]} pose={pay ? layer(m.armsUp(), { rShoulder: [-0.2, 0, -2.6 - Math.sin(t * 10) * 0.3] }) : layer(m.idle(t, 7), { neck: [-0.4, 0, 0] })} expression={pay ? "grin" : "sad"} blinkSeed={7} holdR={pay ? <mesh rotation={[0, 0, 0.3]}><boxGeometry args={[0.9, 0.45, 0.03]} /><meshStandardMaterial color="#9be39b" /></mesh> : undefined} />
      <KidStar position={[0.5, 10.5, -3]} color={DADC} t={t} glow={pay ? 1.5 : Math.max(0, Math.sin(t * 17)) * 0.15} scale={0.6} />
      <Cam pos={[0.4, 3.4, 9.5]} look={[0.2, 6, -1]} fov={54} shake={shake} />
      <PostFX {...STARP} />
    </NightTown>
  );
};

// 5 — "But last night, my little brother's star went out." : the brother looks up; his green star dies
export const S05: React.FC<P> = ({ t, shake }) => {
  const g = 1 - prog(t, 1.5, 2.0);
  return (
    <NightTown>
      <C look={BRO} position={[0, 0, 0]} rotation={[0, Math.PI, 0]} pose={lookUp(t, 5)} expression="neutral" blinkSeed={5} />
      <KidStar position={[0.6, 10, -6]} color={GREEN} t={t} glow={g + (g < 0.02 ? 0 : Math.sin(t * 30) * 0.2 * (1 - g))} scale={1.6} />
      <Cam pos={[0.6, 1.4, 4]} look={[0.4, 7, -6]} fov={58} shake={shake} />
      <PostFX {...(t > 1.95 ? DARKP : STARP)} />
    </NightTown>
  );
};

// 6 — "The whole town came outside to look." : wide street full of people looking up at the dark spot
export const S06: React.FC<P> = ({ t, shake }) => {
  const crowd: [LookHD, V3][] = [
    [KIDS[0], [-7, 0, 1]], [castHD.teacher, [-4, 0, -1]], [KIDS[2], [-1.5, 0, 2]], [castHD.grandma, [1.5, 0, -0.5]], [KIDS[3], [4, 0, 1.5]], [castHD.reporter, [7, 0, -0.5]], [KIDS[1], [9.5, 0, 2]], [MOM, [-9.5, 0, -1]],
  ];
  return (
    <NightTown>
      <Sky t={t} broGlow={0} />
      {crowd.map(([l, p], i) => (
        <C key={i} look={l} position={p} rotation={[0, Math.PI + (i - 3.5) * 0.06, 0]} pose={lookUp(t, i)} expression="shock" blinkSeed={i} />
      ))}
      <Cam pos={[0, lerp(3, 4.5, t / 2), lerp(14, 16, t / 2)]} look={[0, 12, -20]} fov={60} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightTown>
  );
};

// 7 — "The news said no star had ever gone dark before." : reporter live in the street, the dark gap in the sky behind
export const S07: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <Sky t={t} broGlow={0} />
    <C look={castHD.reporter} position={[0, 0, 0]} rotation={[0, 0.15, 0]} pose={layer(m.talk(t, 4), m.holdItem())} expression="shock" mouth={0.3 + Math.abs(Math.sin(t * 11)) * 0.5} holdR={<Microphone rotation={[1.3, 0, 0]} scale={0.8} />} blinkSeed={4} />
    <Cam pos={[0.8, 3.6, 7.5]} look={[0, 6.5, -6]} fov={54} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 8 — "My mom cried. My dad called a doctor." : living room, mom in tears, dad on the phone
export const S08: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.8}>
    <C look={MOM} position={[-1.5, 0, -3]} rotation={[0, 0.4, 0]} pose={m.cover()} expression="sad" blinkSeed={2} />
    <C look={DAD} position={[2.8, 0, -2.6]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 7), { rShoulder: [-2.4, 0, 0.5] })} expression="shock" mouth={0.3 + Math.abs(Math.sin(t * 9)) * 0.4} blinkSeed={7} holdR={<mesh rotation={[0, 0, 0]}><boxGeometry args={[0.2, 0.42, 0.06]} /><meshStandardMaterial color="#222" /></mesh>} />
    <Cam pos={[lerp(0.2, 0.8, t / 2.5), 4.6, 8]} look={[0.6, 4, -2.8]} fov={50} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightLivingRoom>
);

// 9 — "But my brother just smiled, and went to bed early." : the brother walks off to his room, smiling, with a little wave
export const S09: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.8}>
    <C look={BROPJ} position={[lerp(0, 5, t / 2.9), 0, -3]} rotation={[0, Math.PI / 2 - 0.4, 0]} pose={layer(m.walk(t, 0.4), { lShoulder: [-1.6, 0, 0.6 + Math.sin(t * 8) * 0.3] })} expression="smile" blinkSeed={5} />
    <C look={MOM} position={[-3, 0, -2]} rotation={[0, 0.8, 0]} pose={m.idle(t, 2)} expression="sad" blinkSeed={2} />
    <Cam pos={[0.5, 3.4, 8]} look={[2.2, 2.8, -3]} fov={48} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightLivingRoom>
);

const NarInBed: React.FC<{ t: number; expr: "shock" | "sad" | "smile" | "neutral"; look?: number }> = ({ t, expr, look = 0 }) => (
  <C look={NARPJ} position={[-5, 2.35, -2.6]} rotation={[-Math.PI / 2, 0, 0]} pose={{ neck: [0, look, 0], lShoulder: [0, 0, 0.1], rShoulder: [0, 0, -0.1 + Math.sin(t) * 0.02] }} expression={expr} blinkSeed={1} />
);

// 10 — "That night, I couldn't sleep. I'm scared of the dark." : narrator wide awake in bed, room very dark
export const S10: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.35} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55}>
    <NarInBed t={t} expr="shock" look={Math.sin(t * 2) * 0.4} />
    <Cam pos={[-5, 8.5, 1.5]} look={[-5, 2.4, -5.2]} fov={44} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

// 11 — "Then my door opened… slowly." : the bedroom door creaks open, warm hall light spills in
export const S11: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.35} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55} door={ease.inOut(prog(t, 0.4, 2.2)) * 0.8} hall={1}>
    <NarInBed t={t} expr="shock" look={-0.6} />
    <Cam pos={[-3.5, 5, 6]} look={[8, 3, 1.5]} fov={52} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

// 12 — "It was my brother. Holding a jar." : brother in the doorway, a soft green glow in his hands
export const S12: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.35} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55} door={0.8} hall={1}>
    <C look={BROPJ} position={[lerp(8.6, 6.4, t / 2.2), 0, 2.6]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.walk(t, 0.25), m.holdOut())} expression="smile" blinkSeed={5} />
    <GlassJar t={t} star={GREEN} glow={0.5} position={[lerp(8.6, 6.4, t / 2.2) - 0.9, 1.6, 2.6]} scale={0.6} />
    <Cam pos={[1.5, 3.4, 6.5]} look={[7, 2.6, 2.4]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 13 — "And inside the jar… was his star." : macro on the jar, the green star turning inside
export const S13: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} door={0.8} hall={0.6}>
    <GlassJar t={t} star={GREEN} glow={t > 1.3 ? 0.65 : 0.4} position={[4, 1.6, 2]} scale={0.9} />
    <Cam pos={[4 + Math.sin(t * 0.6) * 0.5, 2.3, 4.2 - t * 0.2]} look={[4, 2.1, 2]} fov={40} shake={shake} />
    <PostFX {...{ ...STARP, bloom: 0.9, threshold: 0.82 }} />
  </NightKidRoom>
);

// 14 — "He put it next to my bed and whispered:" : the jar goes onto the nightstand, the room turns green-gold
export const S14: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.2));
  return (
    <NightKidRoom lamp={0} moon={0.3} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55} door={0.8} hall={0.5}>
      <NarInBed t={t} expr="neutral" look={0.5} />
      <C look={BROPJ} position={[-0.6, 0, -6.4]} rotation={[0, -Math.PI / 2 + 0.3, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-1.3 * (1 - k * 0.6), 0, 0] })} expression="smile" blinkSeed={5} />
      <GlassJar t={t} star={GREEN} glow={1.1} position={[lerp(-0.9, -1.6, k), lerp(1.7, 2.45, k), -8]} scale={0.6} />
      <Cam pos={[-0.5, 6.5, 2.5]} look={[-3, 2.8, -6.5]} fov={50} shake={shake} />
      <PostFX {...STARP} />
    </NightKidRoom>
  );
};

// 15 — "Now you don't have to be scared." : close on the brother, lit green from the jar, whispering
export const S15: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} door={0.8} hall={0.5}>
    <C look={BROPJ} position={[-0.6, 0, -6.4]} rotation={[0, -Math.PI / 2 + 0.3, 0]} pose={layer(m.idle(t, 5), { neck: [0.2, 0, 0] })} expression="smile" mouth={Math.abs(Math.sin(t * 9)) * 0.3} blinkSeed={5} />
    <GlassJar t={t} star={GREEN} glow={1.1} position={[-1.6, 2.45, -8]} scale={0.6} />
    <Cam pos={[-3.2, 2.9, -4.2]} look={[-0.7, 2.7, -6.4]} fov={40} shake={shake} />
    <PostFX {...STARP} />
  </NightKidRoom>
);

// 16 — "His star never went out." : narrator in bed smiling, the jar glowing on the nightstand
export const S16: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55} door={0.8} hall={0.4}>
    <NarInBed t={t} expr="smile" look={0.5} />
    <GlassJar t={t} star={GREEN} glow={1.2} position={[-1.6, 2.45, -8]} scale={0.6} />
    <Cam pos={[lerp(-2.5, -2, t / 1.7), 7, -1]} look={[-3.4, 2.6, -6.6]} fov={46} shake={shake} />
    <PostFX {...STARP} />
  </NightKidRoom>
);

// 17 — "He gave it to me." : outside: one bedroom window glows like a star over the sleeping town
export const S17: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.8));
  return (
    <NightTown>
      <Sky t={t} broGlow={0} />
      <HouseHD position={[0, 0, -8]} wall="#cfe0f0" roof="#3f4f6b" lit garage={false} />
      <mesh position={[-4.5, 7.6, -2.75]}>
        <planeGeometry args={[2.6, 2.6]} />
        <meshBasicMaterial color={new THREE.Color(GREEN).multiplyScalar(1.4 + (t > 0.55 ? 1.0 : 0))} toneMapped={false} />
      </mesh>
      <KidStar position={[-4.5, 7.6, -2.2]} color={GREEN} t={t} glow={t > 0.55 ? 1.4 : 0.8} scale={0.9} />
      <pointLight position={[-4.5, 7.6, -1.5]} color={GREEN} intensity={40} distance={14} decay={2} />
      <Cam pos={[lerp(-1, 1, k), lerp(4, 9, k), lerp(12, 22, k)]} look={[-2, 8, -6]} fov={52} shake={shake} />
      <PostFX {...STARP} />
    </NightTown>
  );
};

// 18 — CTA : the brothers asleep, the star jar glowing between them
export const S18: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55}>
    <NarInBed t={t} expr="smile" look={0.3} />
    <GlassJar t={t} star={GREEN} glow={1.2} position={[-1.6, 2.45, -8]} scale={0.6} />
    <Cam pos={[-2.5, lerp(7, 8, t / 2), 2]} look={[-3.4, 3, -6]} fov={50} shake={shake} />
    <PostFX {...STARP} />
  </NightKidRoom>
);

