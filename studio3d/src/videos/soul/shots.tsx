// "In this world, a number above your head shows how far away your soulmate is." — 32 shots.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam, Sky, Reflections } from "../../engine/Stage";
import { Sun } from "../../engine/Polish";
import { Fence, Lamppost, Tree } from "../../engine/props";
import { Door } from "../../engine/props2";
import { HouseHD } from "../../engine/props3";
import { Puppy } from "../../engine/props4";
import { HeartBurst } from "../../engine/props11";
import { LivingRoomHD } from "../../engine/sets3";
import { SunClassroom } from "../../engine/sets4";
import { CandyTown } from "../../engine/props20";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { concreteTex, grassTex, roadTex } from "../../engine/textures";
import { BED_L, BED_R, fmtDist, KnockRipple, SoulTag, TwinRooms } from "../../engine/props24";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const NARPJ: LookHD = { ...NAR, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long" };
const GIRL: LookHD = { ...castHD.promGirl, size: 0.8, head: 1.14, shirt: "#ff8fab", pants: "#ffd6e0", decal: "heart", hairColor: "#7a3b1f", lips: undefined, pony: true, skin: "#f1c48f", iris: "#3a7d44" };
const GIRLPJ: LookHD = { ...GIRL, shirt: "#ffc2dc", pants: "#ffc2dc", sleeves: "long", decal: "heart" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };
const BABY: LookHD = castHD.baby;
const KIDS: LookHD[] = [
  { ...castHD.classmate, shirt: "#06d6a0" },
  { ...castHD.artKid, shirt: "#ff70c8" },
  { ...castHD.kid5, size: 0.8, head: 1.14, shirt: "#ff9f1c" },
  { ...castHD.nerd, shirt: "#b15cff" },
];
const WALKERS: LookHD[] = [MOM, DAD, castHD.teacher, castHD.classmate, castHD.artKid, castHD.grandma, castHD.nerd];

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.15, sat: 0.45, contrast: 0.14, vignette: 0.38, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.22, sat: 0.4, contrast: 0.14, vignette: 0.42, exposure: 0.95 };
const LOVE: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.3, sat: 0.55, contrast: 0.16, vignette: 0.45, exposure: 0.9 };
const ALARM: PostProps = { bloom: 0.9, threshold: 0.8, warm: 0.1, sat: 0.3, contrast: 0.22, vignette: 0.55, exposure: 0.95 };
const EVE: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.2, sat: 0.4, contrast: 0.16, vignette: 0.5, exposure: 0.98 };
const NIGHT: PostProps = { bloom: 1.05, threshold: 0.76, warm: -0.1, sat: 0.35, contrast: 0.22, vignette: 0.6, exposure: 0.98 };
const MORN: PostProps = { bloom: 0.85, threshold: 0.84, warm: 0.3, sat: 0.5, contrast: 0.14, vignette: 0.4, exposure: 0.95 };

/** where a person's tag floats */
const over = (look: LookHD, pos: V3, up = 0.9): V3 => [pos[0], pos[1] + headTopHD(look) + up, pos[2]];
const NAR_EYE = (pos: V3): V3 => [pos[0], pos[1] + headTopHD(NAR) * 0.86, pos[2]];

/* ================================ STREET ================================ */
// 1 — "In this world, a number above your head…" : candy street, every passer-by has a glowing distance tag
const STREET: [number, number, string][] = [
  [-9, 2.6, "34 m"],
  [-4.5, -0.4, "2.1 km"],
  [0.5, 1.8, "860 km"],
  [5, -1, "12 m"],
  [9.5, 2.2, "4,500 km"],
  [-13, 0.6, "150 km"],
  [13.5, 0.2, "9 m"],
];
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.0));
  return (
    <CandyTown fence={false}>
      {STREET.map(([x, z, txt], i) => {
        const dir = i % 2 ? -1 : 1;
        const p: V3 = [x + dir * t * 0.9, 0, z];
        const look = WALKERS[i % WALKERS.length];
        return (
          <group key={i}>
            <C look={look} position={p} rotation={[0, dir * Math.PI / 2, 0]} pose={m.walk(t + i * 0.4, 0.8)} expression="neutral" blinkSeed={i} />
            <SoulTag position={over(look, p)} text={txt} t={t + i} size={1.45} pop={ease.outBack(clamp((t - 0.15 - i * 0.08) / 0.4))} light={false} />
          </group>
        );
      })}
      <Cam pos={[lerp(-1.5, 1.0, k), lerp(6.8, 6.2, k), lerp(19, 16, k)]} look={[0, 5.0, 0]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 2 — "…shows how far away your soulmate is." : two strangers walk toward each other, tags count down to 0 m
export const S02: React.FC<P> = ({ t, shake }) => {
  const meet = 1.15;
  const w = clamp(t / meet);
  const A: V3 = [lerp(-4.5, -1.0, w), 0, 0];
  const B: V3 = [lerp(4.5, 1.0, w), 0, 0];
  const d = Math.max(0, lerp(12, 0, ease.in(w)));
  const hit = t - meet;
  const kind = hit > 0 ? "pink" : "dark";
  const la = castHD.classmate;
  const lb: LookHD = { ...castHD.promGirl, shirt: "#ffd23f" };
  return (
    <CandyTown fence={false}>
      <C look={la} position={A} rotation={[0, hit > 0 ? 0.6 : Math.PI / 2, 0]} pose={hit > 0 ? m.idle(t, 1) : m.walk(t, 0.8)} expression={hit > 0 ? "love" : "neutral"} blinkSeed={1} />
      <C look={lb} position={B} rotation={[0, hit > 0 ? -0.6 : -Math.PI / 2, 0]} pose={hit > 0 ? m.idle(t, 2) : m.walk(t + 0.3, 0.8)} expression={hit > 0 ? "love" : "neutral"} blinkSeed={2} />
      <SoulTag position={over(la, A)} text={fmtDist(d)} kind={kind} t={t} size={0.9} hearts={hit > 0} />
      <SoulTag position={over(lb, B)} text={fmtDist(d)} kind={kind} t={t + 1} size={0.9} hearts={hit > 0} />
      {hit > 0 && <HeartBurst t={hit} position={[0, 5.2, 0]} n={14} size={1.6} />}
      <Cam pos={[0, 5.2, lerp(12, 10, ease.inOut(clamp(t / 2.4)))]} look={[0, 4.6, 0]} fov={46} shake={shake} />
      <PostFX {...(hit > 0 ? LOVE : DAY)} />
    </CandyTown>
  );
};

/* ================================ HOME ================================ */
const BATH: V3 = [9.85, 0, -1.5]; // bathroom door on the right wall
const MP: V3 = [2.2, 0, -3.2];
const DP: V3 = [4.0, 0, -3.4];

const Home: React.FC<{ children: React.ReactNode; door?: number }> = ({ children, door = 0 }) => (
  <LivingRoomHD sign={false}>
    <Door position={BATH} rotation={[0, -Math.PI / 2, 0]} open={door} />
    {children}
  </LivingRoomHD>
);

// 3 — "My mom and dad? Zero meters. Always." : side hug, both tags glow pink "0 m"
export const S03: React.FC<P> = ({ t, shake }) => (
  <Home>
    <C look={MOM} position={MP} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 2), { rShoulder: [-0.4, 0, -1.2] })} expression="smile" blinkSeed={2} />
    <C look={DAD} position={DP} rotation={[0, -0.35, 0]} pose={layer(m.idle(t, 4), { lShoulder: [-0.4, 0, 1.2] })} expression="grin" blinkSeed={4} />
    <SoulTag position={over(MOM, MP, 0.7)} text="0 m" kind="pink" t={t} size={0.9} hearts />
    <SoulTag position={over(DAD, DP, 0.7)} text="0 m" kind="pink" t={t + 1} size={0.9} hearts />
    <Cam pos={[lerp(3.4, 3.1, t / 2.5), 5.6, lerp(9.5, 8.0, t / 2.5)]} look={[3.1, 4.9, -3.3]} fov={44} shake={shake} />
    <PostFX {...LOVE} />
  </Home>
);

// 4 — "When Mom goes to the bathroom," : mom walks to the bathroom door, dad watches her go
export const S04: React.FC<P> = ({ t, shake }) => {
  const w = ease.inOut(prog(t, 0.1, 1.5));
  const mp: V3 = [lerp(MP[0], 8.6, w), 0, lerp(MP[2], -1.6, w)];
  const open = t < 1.4 ? ease.out(prog(t, 0.9, 1.3)) : 1 - ease.in(prog(t, 1.4, 1.6));
  return (
    <Home door={open}>
      {t < 1.5 && <C look={MOM} position={mp} rotation={[0, Math.PI / 2 - 0.2, 0]} pose={m.walk(t, 0.8)} expression="smile" blinkSeed={2} />}
      {t < 1.5 && <SoulTag position={over(MOM, mp, 0.7)} text={fmtDist(lerp(0, 3, w))} kind={w > 0.25 ? "dark" : "pink"} t={t} size={0.85} light={false} />}
      <C look={DAD} position={DP} rotation={[0, 0.8 + w * 0.5, 0]} pose={m.idle(t, 4)} expression={w > 0.5 ? "sad" : "neutral"} blinkSeed={4} />
      <SoulTag position={over(DAD, DP, 0.7)} text={fmtDist(lerp(0, 3, w))} kind={w > 0.25 ? "dark" : "pink"} t={t + 1} size={0.85} />
      <Cam pos={[2.0, 5.2, 9.0]} look={[6.0, 4.0, -2.4]} fov={50} shake={shake} />
      <PostFX {...HOME} />
    </Home>
  );
};

// 5 — "Dad's number says three meters… and he panics." : red "3 m" glitches over dad, he freaks out at the door
export const S05: React.FC<P> = ({ t, shake }) => {
  const panic = t > 2.0;
  const j = panic ? Math.sin(t * 40) * 0.08 : 0;
  const dp: V3 = panic ? [lerp(DP[0], 7.2, ease.out(prog(t, 2.0, 2.6))) + j, 0, lerp(DP[2], -1.8, ease.out(prog(t, 2.0, 2.6)))] : DP;
  return (
    <Home>
      <C
        look={DAD}
        position={dp}
        rotation={[0, panic ? 0.9 : 0.3, 0]}
        pose={panic ? layer(m.run(t, 1.4), { lShoulder: [-0.4, 0, 2.5], rShoulder: [-0.4, 0, -2.5] }) : layer(m.idle(t, 4), m.nervous())}
        expression={panic ? "shock" : "sad"}
        blinkSeed={4}
      />
      <SoulTag position={over(DAD, dp, 0.7)} text="3 m" kind="red" t={t} size={1.0} flicker={panic ? 0.8 : 0.3} pop={ease.outBack(clamp(t / 0.35))} />
      <Cam pos={[lerp(3.6, 4.4, t / 3), 4.3, lerp(8.4, 7.4, t / 3)]} look={[dp[0] + 0.2, 4.5, dp[2]]} fov={42} shake={shake + (panic ? 0.05 : 0)} />
      <PostFX {...ALARM} />
    </Home>
  );
};

// baby on the rug next to the dog
const BB: V3 = [1.4, 0, -2.6];
const DOG: V3 = [3.6, 0, -2.8];
const Baby: React.FC<{ t: number; hug?: number; expr?: "neutral" | "smile" | "grin" | "love" }> = ({ t, hug = 0, expr = "smile" }) => (
  <C look={BABY} position={[BB[0] + hug * 0.7, 0, BB[2]]} rotation={[0, 0.5 + hug * 0.6, 0]} pose={hug > 0 ? layer(m.idle(t, 6), m.hug()) : layer(m.idle(t, 6), { rShoulder: [-1.3 - Math.sin(t * 5) * 0.2, 0, -0.6] })} expression={expr} blinkSeed={6} />
);

// 6 — "My baby sister's number says one meter." : the baby on the rug, "1 m"
export const S06: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Baby t={t} />
    <SoulTag position={over(BABY, BB, 0.55)} text="1 m" t={t} size={0.75} pop={ease.outBack(clamp(t / 0.4))} />
    <Puppy position={DOG} rotation={[0, -1.4, 0]} t={t} scale={0.9} wag={0.4} />
    <Cam pos={[0.2, 2.6, 4.2]} look={[BB[0] + 0.4, 2.0, BB[2]]} fov={46} shake={shake} />
    <PostFX {...HOME} />
  </Home>
);

// 7 — "It's pointing at the dog." : an arrow under her tag swings toward the dog; camera pans
export const S07: React.FC<P> = ({ t, shake }) => {
  const a = ease.outBack(clamp((t - 0.2) / 0.6));
  const k = ease.inOut(prog(t, 0.3, 1.6));
  return (
    <Home>
      <Baby t={t} />
      <SoulTag position={over(BABY, BB, 0.55)} text="1 m" t={t} size={0.75} arrow={a * 1.45} />
      <Puppy position={DOG} rotation={[0, -1.4, 0]} t={t} scale={0.9} wag={1} />
      <Cam pos={[lerp(0.6, 2.6, k), 2.4, 4.4]} look={[lerp(BB[0], DOG[0], k), 1.7, -2.7]} fov={46} shake={shake} />
      <PostFX {...HOME} />
    </Home>
  );
};

// 8 — "Goo gaga." : close on the baby, cheeky grin
export const S08: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Baby t={t} expr="grin" />
    <SoulTag position={over(BABY, BB, 0.55)} text="1 m" t={t} size={0.75} arrow={1.45} light={false} />
    <Puppy position={DOG} rotation={[0, -1.4, 0]} t={t} scale={0.9} wag={1} />
    <Cam pos={[BB[0] - 0.4, 1.9, BB[2] + 2.6]} look={[BB[0], 1.85, BB[2]]} fov={42} shake={shake} />
    <PostFX {...HOME} />
  </Home>
);

// 9 — "That means: he's mine." : she hugs the dog; both tags flip pink "0 m"
export const S09: React.FC<P> = ({ t, shake }) => {
  const hug = ease.out(prog(t, 0.2, 0.6));
  const hit = t - 0.9;
  return (
    <Home>
      <Baby t={t} hug={hug} expr={hit > 0 ? "love" : "grin"} />
      <Puppy position={[DOG[0] - 0.6, 0, DOG[2]]} rotation={[0, -1.0, 0]} t={t} scale={0.9} wag={1} />
      <SoulTag position={over(BABY, [BB[0] + 0.7, 0, BB[2]], 0.55)} text={hit > 0 ? "0 m" : "1 m"} kind={hit > 0 ? "pink" : "dark"} t={t} size={0.75} hearts={hit > 0} />
      <SoulTag position={[DOG[0] - 0.6, 3.0, DOG[2]]} text={hit > 0 ? "0 m" : "1 m"} kind={hit > 0 ? "pink" : "dark"} t={t + 1} size={0.65} pop={ease.outBack(clamp((t - 0.5) / 0.3))} />
      {hit > 0 && <HeartBurst t={hit} position={[2.6, 2.6, -2.6]} n={14} size={1.2} />}
      <Cam pos={[2.3, 2.6, 3.2]} look={[2.4, 1.9, -2.7]} fov={48} shake={shake} />
      <PostFX {...(hit > 0 ? LOVE : HOME)} />
    </Home>
  );
};

/* ================================ MY ROOM ================================ */
const ME: V3 = [-4.6, 0, 2.2];

// 10 — "But my number? One meter. Since the day I was born." : evening, he looks up at his "1 m"
export const S10: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3));
  return (
    <TwinRooms lampL={1} moon={0.6} showRight={false}>
      <C look={NAR} position={ME} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 1), { neck: [-0.35, 0, 0] })} expression="sad" blinkSeed={1} />
      <SoulTag position={over(NAR, ME)} text="1 m" t={t} size={1.0} pop={ease.outBack(clamp(t / 0.4))} />
      <Cam pos={[lerp(-3.4, -3.8, k), 4.6, lerp(9.5, 8.0, k)]} look={[-4.4, 4.1, 2]} fov={46} shake={shake} />
      <PostFX {...EVE} />
    </TwinRooms>
  );
};

// 11 — "And there's never anyone there." : wide, the kid alone in his room, the empty metre beside him
export const S11: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.8));
  return (
    <TwinRooms lampL={1} moon={0.6} showRight={false}>
      <C look={NAR} position={ME} rotation={[0, 0.4 - k * 0.9, 0]} pose={m.idle(t, 1)} expression="sad" blinkSeed={1} />
      <SoulTag position={over(NAR, ME)} text="1 m" t={t} size={1.0} />
      <mesh position={[ME[0] + 1.6, 0.03, ME[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.85, 40]} />
        <meshBasicMaterial color={new THREE.Color("#8fb0ff").multiplyScalar(1.5)} transparent opacity={0.6} toneMapped={false} />
      </mesh>
      <Cam pos={[lerp(-6.8, -6.0, k), 7.2, 12.5]} look={[-4.4, 2.6, 0.5]} fov={52} shake={shake} />
      <PostFX {...EVE} />
    </TwinRooms>
  );
};

// 12 — "I checked under my bed." : on his knees by the bed, flashlight under the frame
export const S12: React.FC<P> = ({ t, shake }) => {
  const kp: V3 = [-5.2, 0, -0.4];
  return (
    <TwinRooms lampL={0.8} moon={0.6} showRight={false}>
      <C look={NAR} position={kp} rotation={[0, Math.PI, 0]} pose={layer(m.kneel(), { torso: [0.5, 0, 0], neck: [0.3, 0, 0], rShoulder: [-1.4, 0, 0] })} expression="neutral" blinkSeed={1} />
      <spotLight position={[kp[0] + 0.3, 1.4, kp[2] - 0.6]} target-position={[kp[0] + Math.sin(t * 2) * 1.5, 0.2, -4]} color="#fff4d6" intensity={40} angle={0.35} penumbra={0.6} distance={10} />
      <SoulTag position={over(NAR, [kp[0], -0.9, kp[2]])} text="1 m" t={t} size={0.9} />
      <Cam pos={[-2.2, 2.6, 3.4]} look={[-5.0, 1.8, -1.0]} fov={50} shake={shake} />
      <PostFX {...EVE} />
    </TwinRooms>
  );
};

// 13 — "In my closet." : the wardrobe swings open — only clothes
export const S13: React.FC<P> = ({ t, shake }) => {
  const o = ease.out(prog(t, 0.05, 0.5));
  const p: V3 = [-8.0, 0, 3.2];
  return (
    <TwinRooms lampL={0.8} moon={0.6} wardrobe={o} showRight={false}>
      <C look={NAR} position={p} rotation={[0, -Math.PI / 2 + 0.6, 0]} pose={layer(m.idle(t, 1), { lShoulder: [-1.4, 0, 0.4], rShoulder: [-1.4, 0, -0.4] })} expression="shock" blinkSeed={1} />
      <SoulTag position={over(NAR, p)} text="1 m" t={t} size={0.9} light={false} />
      <Cam pos={[-5.2, 4.6, 8.2]} look={[-9.4, 3.8, 1.6]} fov={50} shake={shake} />
      <PostFX {...EVE} />
    </TwinRooms>
  );
};

// 14 — "Behind the curtains." : he yanks the curtains open — just the moon
export const S14: React.FC<P> = ({ t, shake }) => {
  const o = ease.out(prog(t, 0.1, 0.5));
  const p: V3 = [-7.2, 0, -5.6];
  return (
    <TwinRooms lampL={0.6} moon={0.6 + o * 0.6} curtains={o} showRight={false}>
      <C look={NAR} position={p} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { lShoulder: [-2.0, 0, 1.0 * o], rShoulder: [-2.0, 0, -1.0 * o] })} expression="neutral" blinkSeed={1} />
      <SoulTag position={over(NAR, p)} text="1 m" t={t} size={0.9} />
      <Cam pos={[-6.0, 4.6, 1.6]} look={[-7.2, 4.6, -7.8]} fov={52} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

// 15 — "One meter. Nobody." : shrug, the tag pulses
export const S15: React.FC<P> = ({ t, shake }) => (
  <TwinRooms lampL={1} moon={0.6} showRight={false}>
    <C look={NAR} position={ME} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 1), m.shrug())} expression="sad" blinkSeed={1} />
    <SoulTag position={over(NAR, ME)} text="1 m" t={t} size={1.0} pop={1 + 0.15 * Math.exp(-Math.max(0, t - 0.9) * 6) * (t > 0.9 ? 1 : 0)} />
    <Cam pos={[-4.2, 5.2, 7.6]} look={[-4.5, 4.8, 2.2]} fov={44} shake={shake} />
    <PostFX {...EVE} />
  </TwinRooms>
);

/* ================================ SCHOOL ================================ */
const Ghost: React.FC<{ position: V3; t: number }> = ({ position, t }) => (
  <group position={position} rotation={[0, 0, Math.sin(t * 3) * 0.06]}>
    <mesh position={[0, 2.5, 0]} castShadow>
      <latheGeometry args={[[0, 4.4, 0.8, 4.2, 1.2, 3.6, 1.35, 2.4, 1.5, 1.0, 1.75, 0.0].reduce<THREE.Vector2[]>((a, v, i, arr) => (i % 2 ? a : [...a, new THREE.Vector2(v, arr[i + 1] - 2.4)]), []), 24]} />
      <meshStandardMaterial color="#ffffff" roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
    {[-0.35, 0.35].map((x) => (
      <mesh key={x} position={[x, 3.9, 0.82]} scale={[1, 1.4, 0.4]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshBasicMaterial color="#111" />
      </mesh>
    ))}
  </group>
);

// 16 — "Kids at school said my soulmate was a ghost." : kids point and laugh, one wobbles in a bedsheet
export const S16: React.FC<P> = ({ t, shake }) => {
  const me: V3 = [0.6, 0, 3.0];
  const ghost = t > 1.6;
  return (
    <SunClassroom sun={0.9} board="SOULMATES 101">
      <C look={NAR} position={me} rotation={[0, 0.1, 0]} pose={m.idle(t, 1)} expression="sad" blinkSeed={1} />
      <SoulTag position={over(NAR, me)} text="1 m" t={t} size={0.9} />
      {KIDS.map((k, i) => {
        const p: V3 = [[-2.2, 5.0, -1.4, 4.4][i], 0, [2.0, 2.2, -0.4, -0.2][i]];
        return <C key={i} look={k} position={p} rotation={[0, Math.atan2(me[0] - p[0], me[2] - p[2]), 0]} pose={layer(m.idle(t + i, i), i % 2 ? m.pointCam() : { rShoulder: [-1.5, 0.2, -0.1], torso: [0.1 + Math.sin(t * 14 + i) * 0.05, 0, 0] })} expression="grin" blinkSeed={i + 3} />;
      })}
      {ghost && <Ghost position={[lerp(4.6, 3.4, ease.out(prog(t, 1.6, 2.0))), 0, 0.4]} t={t} />}
      <Cam pos={[1.8, 5.4, 13.0]} look={[1.8, 3.8, 1.2]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

/* ================================ NIGHT ================================ */
/** the narrator lying in bed, head against the shared wall (+x) */
const SleepNar: React.FC<{ t: number; expr?: "sleep" | "shock" | "neutral" | "sad"; sitUp?: number }> = ({ t, expr = "sleep", sitUp = 0 }) => (
  <group position={[-3.6, 2.05, BED_L[2]]} rotation={[0, -Math.PI / 2, 0]}>
    <C look={NARPJ} pose={{ ...m.lie(t, expr === "sleep"), rootRot: [-Math.PI / 2 + sitUp * 1.1, 0, 0] }} expression={expr} blinkSeed={1} />
  </group>
);
const SleepGirl: React.FC<{ t: number; expr?: "sleep" | "smile" | "neutral" }> = ({ t, expr = "sleep" }) => (
  <group position={[3.6, 2.05, BED_R[2]]} rotation={[0, Math.PI / 2, 0]}>
    <C look={GIRLPJ} pose={m.lie(t + 1, expr === "sleep")} expression={expr} blinkSeed={7} />
  </group>
);
// narrator head in bed (world)
const NHEAD: V3 = [-1.6, 2.6, BED_L[2]];
const NTAG: V3 = [-1.9, 4.5, BED_L[2] - 1.7];

// 17 — "Then last night, I woke up…" : dark room, his eyes snap open
export const S17: React.FC<P> = ({ t, shake }) => (
  <TwinRooms lampL={0} moon={0.9} showRight={false}>
    <SleepNar t={t} expr={t > 0.75 ? "neutral" : "sleep"} />
    <SoulTag position={NTAG} text="1 m" t={t} size={0.8} glow={0.8} />
    <Cam pos={[-2.1, 7.6, BED_L[2] + 2.8]} look={[-1.85, 3.6, BED_L[2] - 1.0]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </TwinRooms>
);

/** tag value during the countdown, by absolute time T */
const countdown = (T: number) => {
  if (T < 34.1) return 1;
  if (T < 35.4) return lerp(1, 0.5, ease.inOut(clamp((T - 34.1) / 1.2)));
  if (T < 36.6) return 0.5;
  if (T < 37.0) return lerp(0.5, 0.2, (T - 36.6) / 0.4);
  if (T < 37.55) return 0.2;
  if (T < 37.8) return lerp(0.2, 0.1, (T - 37.55) / 0.25);
  return 0.1;
};

// 18 — "…and my number was moving." : the tag starts ticking down, glitching
export const S18: React.FC<P> = ({ t, T, shake }) => (
  <TwinRooms lampL={0} moon={0.9} showRight={false}>
    <SleepNar t={t} expr="shock" />
    <SoulTag position={NTAG} text={fmtDist(countdown(T))} t={t} size={0.8} flicker={0.35} />
    <Cam pos={[-2.0, lerp(7.6, 7.0, t / 1.6), BED_L[2] + lerp(2.8, 2.3, t / 1.6)]} look={[-1.85, 3.7, BED_L[2] - 1.1]} fov={48} shake={shake} />
    <PostFX {...NIGHT} />
  </TwinRooms>
);

// 19/20/21 — "Fifty centimeters. Twenty. Ten." : big close-ups on the tag, his eyes in the glow
const TagClose: React.FC<P & { zoom: number; red?: boolean }> = ({ t, T, shake, zoom, red }) => (
  <TwinRooms lampL={0} moon={0.7} showRight={false}>
    <SleepNar t={t} expr="shock" />
    <SoulTag position={NTAG} text={fmtDist(countdown(T))} kind={red ? "red" : "dark"} t={t} size={0.8} flicker={red ? 0.25 : 0.1} pop={1 + 0.12 * Math.exp(-t * 8)} />
    <Cam pos={[-2.0, lerp(6.9, 6.2, zoom) - t * 0.15, BED_L[2] + lerp(2.2, 1.7, zoom)]} look={[-1.85, 3.9, BED_L[2] - 1.2]} fov={46} shake={shake} />
    <PostFX {...NIGHT} />
  </TwinRooms>
);
export const S19: React.FC<P> = (p) => <TagClose {...p} zoom={0} />;
export const S20: React.FC<P> = (p) => <TagClose {...p} zoom={0.5} />;
export const S21: React.FC<P> = (p) => <TagClose {...p} zoom={1} red />;

// 22 — "Something was right behind my wall." : slow push into the wall above his headboard
export const S22: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.2));
  return (
    <TwinRooms lampL={0} moon={0.8} showRight={false}>
      <SleepNar t={t} expr="shock" />
      <SoulTag position={NTAG} text="10 cm" kind="red" t={t} size={0.8} flicker={0.2} />
      <Cam pos={[lerp(-7.5, -3.6, k), lerp(6.6, 5.4, k), lerp(2.0, -1.0, k)]} look={[0, 4.4, BED_L[2] - 0.2]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

// 23 — "Knock. Knock." : the wall thuds twice — ripples and dust on his side
export const S23: React.FC<P> = ({ t, T, shake }) => {
  const k1 = T - 40.75;
  const k2 = T - 41.12;
  return (
    <TwinRooms lampL={0} moon={0.8} showRight={false}>
      <SleepNar t={t} expr="shock" sitUp={ease.out(prog(T, 40.75, 41.0)) * 0.35} />
      <SoulTag position={NTAG} text="10 cm" kind="red" t={t} size={0.8} flicker={0.2} />
      <KnockRipple t={k1} position={[-0.32, 4.4, BED_L[2] + 0.3]} side={-1} />
      <KnockRipple t={k2} position={[-0.32, 4.0, BED_L[2] - 0.5]} side={-1} />
      <Cam pos={[-3.9, 6.6, 0.8]} look={[-0.7, 3.8, BED_L[2] - 0.2]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

// 24 — "I froze. Then I knocked back." : he turns to the wall, raises his fist
export const S24: React.FC<P> = ({ t, shake }) => {
  const up = ease.out(prog(t, 0.9, 1.6));
  const p: V3 = [-1.6, 0, BED_L[2] + 3.2];
  return (
    <TwinRooms lampL={0} moon={0.8} showRight={false}>
      <C look={NARPJ} position={p} rotation={[0, Math.PI / 2 - 0.7, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.6 * up, 0, -0.3 * up], neck: [0.1, 0, 0] })} expression={t < 0.8 ? "shock" : "neutral"} blinkSeed={1} />
      <SoulTag position={over(NARPJ, p, 0.6)} text="10 cm" kind="red" t={t} size={0.8} flicker={0.15} />
      <Cam pos={[-3.0, 3.5, p[2] + 4.6]} look={[-1.1, 4.3, p[2] - 0.2]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

// 25 — "Knock. Knock." : his knuckles hit the wall; ripples answer on his side
export const S25: React.FC<P> = ({ t, T, shake }) => {
  const p: V3 = [-1.6, 0, BED_L[2] + 3.2];
  const hit = (T > 44.05 && T < 44.25) || (T > 44.41 && T < 44.61);
  return (
    <TwinRooms lampL={0} moon={0.8} showRight={false}>
      <C look={NARPJ} position={p} rotation={[0, Math.PI / 2 - 0.7, 0]} pose={layer(m.idle(t, 1), { rShoulder: [hit ? -1.35 : -1.6, 0, -0.3] })} expression="neutral" blinkSeed={1} />
      <SoulTag position={over(NARPJ, p, 0.6)} text="10 cm" kind="red" t={t} size={0.8} flicker={0.1} />
      <KnockRipple t={T - 44.05} position={[-0.32, 4.3, p[2] - 0.4]} side={-1} color="#8fd0ff" />
      <KnockRipple t={T - 44.41} position={[-0.32, 4.1, p[2] - 0.2]} side={-1} color="#8fd0ff" />
      <Cam pos={[-2.8, 3.5, p[2] + 4.0]} look={[-0.9, 4.3, p[2] - 0.4]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

/* ================================ MORNING ================================ */
const ND: V3 = [-11.5, 0.8, -9.85]; // my front door (house at x = -8)
const GD: V3 = [4.5, 0.8, -9.85]; // her front door (house at x = +8): the two houses share one wall at x = 0

const TwinStreet: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Sky top="#7ec8ff" bottom="#ffe1ec" fog={[50, 170]} />
    <Reflections intensity={0.2} />
    <hemisphereLight args={["#cfe6ff", "#8a6f5a", 0.6]} />
    <Sun dir={[0.6, 0.55, 0.7]} color="#ffe2b8" intensity={4.6} size={30} dist={55} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial map={grassTex([50, 50])} color="#b8f0a0" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -5]} receiveShadow>
      <planeGeometry args={[200, 5]} />
      <meshStandardMaterial map={concreteTex([40, 1], "#f3e6dc")} roughness={0.8} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 3]} receiveShadow>
      <planeGeometry args={[200, 10]} />
      <meshStandardMaterial map={roadTex()} roughness={0.7} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * 8 - 3.5, 0.025, -8.6]} receiveShadow>
        <planeGeometry args={[2.2, 2.6]} />
        <meshStandardMaterial map={concreteTex([1, 1], "#e9dccf")} roughness={0.85} />
      </mesh>
    ))}
    <HouseHD position={[-8, 0, -15]} wall="#bde0fe" roof="#3a5a9b" door="#3a86ff" garage={false} />
    <HouseHD position={[8, 0, -15]} wall="#ffc8dd" roof="#c9184a" door="#ff5fa2" garage={false} />
    <HouseHD position={[-28, 0, -15]} wall="#caffbf" roof="#2d6a4f" door="#ffd23f" garage={false} />
    <HouseHD position={[28, 0, -15]} wall="#fdffb6" roof="#e76f51" door="#118ab2" garage={false} />
    <Fence position={[-30, 0, -7.6]} length={14} color="#ffffff" />
    <Fence position={[30, 0, -7.6]} length={14} color="#ffffff" />
    <Lamppost position={[-17.5, 0, -6.4]} />
    <Lamppost position={[17.5, 0, -6.4]} />
    {[[-19, -24, 2], [19, -24, 4], [-40, -10, 6], [40, -10, 1]].map(([x, z, s], i) => (
      <Tree key={i} position={[x, 0, z]} seed={s} />
    ))}
    {children}
  </group>
);

// 26 — "This morning, I ran next door." : out of the blue door, along the path, to the pink door
export const S26: React.FC<P> = ({ t, shake }) => {
  const w = ease.inOut(prog(t, 0.1, 1.8));
  const p: V3 = [lerp(ND[0], GD[0] - 0.4, w), 0, -7.4];
  return (
    <TwinStreet>
      <Door position={[ND[0], 0.8, ND[2]]} open={0.9} />
      <C look={NAR} position={p} rotation={[0, Math.PI / 2, 0]} pose={m.run(t, 1.2)} expression="grin" blinkSeed={1} />
      <SoulTag position={over(NAR, p)} text="1 m" t={t} size={0.9} />
      <Cam pos={[lerp(-6, 1.5, w), 6.5, 13]} look={[lerp(-6, 2.5, w), 4.4, -8]} fov={50} shake={shake} />
      <PostFX {...MORN} />
    </TwinStreet>
  );
};

const NP: V3 = [GD[0] - 1.0, 0, -6.4];
const GP: V3 = [GD[0] + 0.6, 0.8, -9.0];

// 27 — "A girl opened the door." : the pink door swings open; a girl in pyjamas
export const S27: React.FC<P> = ({ t, shake }) => {
  const o = ease.out(prog(t, 0.1, 0.6));
  return (
    <TwinStreet>
      <Door position={GD} open={o} />
      <C look={GIRLPJ} position={[GP[0], GP[1], GP[2] - 0.8 + o * 0.8]} rotation={[0, 0, 0]} pose={m.idle(t, 7)} expression="neutral" blinkSeed={7} />
      <C look={NAR} position={NP} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
      <SoulTag position={over(NAR, NP)} text="1 m" t={t} size={0.85} />
      <Cam pos={[GD[0] + 5.6, 5.6, 1.4]} look={[GD[0] - 0.2, 4.3, -8.0]} fov={44} shake={shake} />
      <PostFX {...MORN} />
    </TwinStreet>
  );
};

// 28 — "Her number said zero." : her tag pops in at "0 m", both flip pink, heart burst
export const S28: React.FC<P> = ({ t, T, shake }) => {
  const hit = T - 49.08;
  const kind = hit > 0 ? "pink" : "dark";
  return (
    <TwinStreet>
      <Door position={GD} open={1} />
      <C look={GIRLPJ} position={GP} rotation={[0, 0, 0]} pose={m.idle(t, 7)} expression={hit > 0 ? "smile" : "neutral"} blinkSeed={7} />
      <C look={NAR} position={NP} rotation={[0, Math.PI, 0]} pose={hit > 0 ? layer(m.idle(t, 1), m.nervous()) : m.idle(t, 1)} expression={hit > 0 ? "love" : "neutral"} blinkSeed={1} />
      <SoulTag position={over(GIRLPJ, GP, 0.6)} text={hit > 0 ? "0 m" : "1 m"} kind={kind} t={t} size={0.85} pop={ease.outBack(clamp((t - 0.05) / 0.35))} hearts={hit > 0} />
      <SoulTag position={over(NAR, NP, 0.6)} text={hit > 0 ? "0 m" : "1 m"} kind={kind} t={t + 1} size={0.85} hearts={hit > 0} />
      {hit > 0 && <HeartBurst t={hit} position={[GD[0] + 0.6, 5.6, -7.8]} n={16} size={1.6} />}
      <Cam pos={[GD[0] + 4.8, 5.6, 1.2]} look={[GD[0] - 0.2, 4.6, -7.8]} fov={44} shake={shake} />
      <PostFX {...(hit > 0 ? LOVE : MORN)} />
    </TwinStreet>
  );
};

// 29 — "For twelve years, our beds were on opposite sides of the same wall." : dollhouse cutaway, beds head to head
export const S29: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.4));
  return (
    <TwinRooms lampL={0.35} lampR={0.35} moon={1} cut={1}>
      <SleepNar t={t} />
      <SleepGirl t={t} />
      <SoulTag position={[-2.0, 4.6, BED_L[2] + 0.6]} text="60 cm" t={t} size={0.8} />
      <SoulTag position={[2.0, 4.6, BED_R[2] + 0.6]} text="60 cm" t={t + 1} size={0.8} />
      <mesh position={[0, 4.6, BED_L[2]]}>
        <boxGeometry args={[0.7, 9.2, 0.12]} />
        <meshBasicMaterial color={new THREE.Color("#ffd27a").multiplyScalar(0.6 + 0.4 * Math.sin(t * 4))} transparent opacity={0.0} toneMapped={false} />
      </mesh>
      <Cam pos={[lerp(-1.5, 0, k), lerp(4.6, 7.5, k), lerp(3.5, 24, k)]} look={[lerp(-0.8, 0, k), lerp(3.2, 4.6, k), -3.4]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </TwinRooms>
  );
};

// 30 — "She said I snore." : at her door, arms crossed, smug; he is mortified
export const S30: React.FC<P> = ({ t, shake }) => (
  <TwinStreet>
    <Door position={GD} open={1} />
    <C look={GIRLPJ} position={GP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 7), m.crossArms())} expression="smug" blinkSeed={7} />
    <C look={NAR} position={NP} rotation={[0, Math.PI - 0.3, 0]} pose={layer(m.idle(t, 1), m.facepalm())} expression="shock" blinkSeed={1} />
    <SoulTag position={over(GIRLPJ, GP, 0.6)} text="0 m" kind="pink" t={t} size={0.85} />
    <SoulTag position={over(NAR, NP, 0.6)} text="0 m" kind="pink" t={t + 1} size={0.85} />
    <Cam pos={[GD[0] + 5.0, 5.4, 1.0]} look={[GD[0] - 0.2, 4.4, -7.8]} fov={44} shake={shake} />
    <PostFX {...MORN} />
  </TwinStreet>
);

// 31 — "Now we knock three times every night. It means goodnight." : cutaway, both knock, ripples both sides
const KNOCKS = [0.45, 0.75, 1.05];
export const S31: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.2));
  const glow = t > 2.4 ? 1 : 0;
  return (
    <TwinRooms lampL={0.5} lampR={0.5} moon={1} cut={1}>
      <SleepNar t={t} expr="neutral" />
      <SleepGirl t={t} expr="smile" />
      {KNOCKS.map((d, i) => (
        <group key={i}>
          <KnockRipple t={t - d} position={[-0.32, 3.6, BED_L[2] - 0.6]} side={-1} color="#8fd0ff" />
          <KnockRipple t={t - d - 0.08} position={[0.32, 3.6, BED_R[2] - 0.6]} side={1} color="#ff8fc4" />
        </group>
      ))}
      <SoulTag position={[-2.0, 4.6, BED_L[2] + 0.6]} text="60 cm" kind={glow ? "pink" : "dark"} t={t} size={0.8} hearts={glow > 0} />
      <SoulTag position={[2.0, 4.6, BED_R[2] + 0.6]} text="60 cm" kind={glow ? "pink" : "dark"} t={t + 1} size={0.8} hearts={glow > 0} />
      {glow > 0 && <HeartBurst t={t - 2.4} position={[0, 6.2, BED_L[2]]} n={16} size={1.6} />}
      <Cam pos={[0, lerp(7.5, 6.2, k), lerp(24, 18, k)]} look={[0, 4.4, -3.4]} fov={50} shake={shake} />
      <PostFX {...(glow ? LOVE : NIGHT)} />
    </TwinRooms>
  );
};

// 32 — "Comment your number." : the two of them on the sidewalk, tags spinning through numbers to "???"
const ROLL = ["0 m", "34 m", "2.1 km", "860 km", "9 m", "???"];
export const S32: React.FC<P> = ({ t, shake }) => {
  const idx = Math.min(ROLL.length - 1, Math.floor(t * 8));
  const a: V3 = [-1.0, 0, -6.6];
  const b: V3 = [1.2, 0, -6.6];
  return (
    <TwinStreet>
      <C look={NAR} position={a} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="grin" blinkSeed={1} />
      <C look={GIRL} position={b} rotation={[0, -0.15, 0]} pose={m.idle(t, 7)} expression="smile" blinkSeed={7} />
      <SoulTag position={[0.1, headTopHD(NAR) + 1.3, -6.6]} text={ROLL[idx]} kind={idx === ROLL.length - 1 ? "gold" : "dark"} t={t} size={1.1} />
      <Cam pos={[0.1, 3.6, 5.0]} look={[0.1, 2.8, -6.6]} fov={50} shake={shake} />
      <PostFX {...MORN} />
    </TwinStreet>
  );
};

export { NAR_EYE, NHEAD };
