// "In this world, a glowing string connects your heart to your best friend." — 13 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { FridgeHD } from "../../engine/props5";
import { HeartBurst } from "../../engine/props11";
import { LivingRoomHD, NightTown } from "../../engine/sets3";
import { CandyTown } from "../../engine/props20";
import { NightKidRoom } from "../../engine/props21";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { chestOf, GlowString, HeartKnot, NightShelter, Puppy } from "../../engine/props25";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const BRO: LookHD = { ...castHD.kid5, size: 0.66, head: 1.22, shirt: "#4cc9f0", pants: "#2b2d42", decal: "star" };
const BROPJ: LookHD = { ...BRO, shirt: "#a0c4ff", pants: "#a0c4ff", sleeves: "long" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };

const PINK = "#ff5fa2";
const GOLD = "#ffc531";
const BLUE = "#4cc9f0";

const DAY: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.15, sat: 0.5, contrast: 0.14, vignette: 0.38, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.85, threshold: 0.83, warm: 0.22, sat: 0.45, contrast: 0.14, vignette: 0.42, exposure: 0.95 };
const EVE: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.28, sat: 0.45, contrast: 0.16, vignette: 0.5, exposure: 0.95 };
const NIGHT: PostProps = { bloom: 1.1, threshold: 0.74, warm: -0.1, sat: 0.4, contrast: 0.22, vignette: 0.6, exposure: 1.0 };
const LOVE: PostProps = { bloom: 1.0, threshold: 0.78, warm: 0.25, sat: 0.55, contrast: 0.16, vignette: 0.5, exposure: 0.98 };

const mid = (a: V3, b: V3, sag = 0.6): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2];

/* ================================ STREET ================================ */
// 1 — "In this world, a glowing string connects your heart to your best friend." : pairs walking, joined by glowing strings
const PAIRS: [LookHD, LookHD, number, number, string][] = [
  [castHD.classmate, castHD.artKid, -8, 2.2, PINK],
  [castHD.grandma, castHD.teacher, 1.5, -0.6, GOLD],
  [castHD.nerd, { ...castHD.kid5, shirt: "#06d6a0" }, 9, 1.6, BLUE],
];
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.8));
  return (
    <CandyTown fence={false}>
      {PAIRS.map(([a, b, x, z, col], i) => {
        const dir = i % 2 ? -1 : 1;
        const pa: V3 = [x + dir * t * 0.8, 0, z];
        const pb: V3 = [x + 2.4 + dir * t * 0.8, 0, z + 0.3];
        const ry = (dir * Math.PI) / 2;
        const ca = chestOf(a, pa, ry, 0.2);
        const cb = chestOf(b, pb, ry, 0.2);
        return (
          <group key={i}>
            <C look={a} position={pa} rotation={[0, ry, 0]} pose={m.walk(t + i * 0.3, 0.8)} expression="smile" blinkSeed={i} />
            <C look={b} position={pb} rotation={[0, ry, 0]} pose={m.walk(t + i * 0.3 + 0.5, 0.8)} expression="smile" blinkSeed={i + 5} />
            <GlowString pts={[ca, mid(ca, cb, 0.5), cb]} t={t + i} color={col} reveal={ease.out(clamp((t - 0.6 - i * 0.25) / 0.5))} width={0.045} />
          </group>
        );
      })}
      <Cam pos={[lerp(-0.5, 1.0, k), lerp(5.4, 5.0, k), lerp(12, 10, k)]} look={[0.8, 3.6, 0.8]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

/* ================================ HOME ================================ */
const NP: V3 = [0.8, 0, -2.6];
const MP: V3 = [2.9, 0, -2.9];

// 2 — "Mine goes to my mom. Short and pink." : a short sagging pink string between him and mom
export const S02: React.FC<P> = ({ t, shake }) => {
  const a = chestOf(NAR, NP, 0.6);
  const b = chestOf(MOM, MP, -0.6);
  return (
    <LivingRoomHD sign={false}>
      <C look={NAR} position={NP} rotation={[0, 0.6, 0]} pose={m.idle(t, 1)} expression="grin" blinkSeed={1} />
      <C look={MOM} position={MP} rotation={[0, -0.6, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} />
      <GlowString pts={[a, mid(a, b, 0.35), b]} t={t} color={PINK} reveal={ease.out(clamp((t - 0.2) / 0.6))} />
      <HeartKnot position={a} t={t} color={PINK} />
      <HeartKnot position={b} t={t + 1} color={PINK} />
      <Cam pos={[1.9, 4.4, lerp(6.8, 6.0, t / 2.4)]} look={[1.9, 3.6, -2.8]} fov={46} shake={shake} />
      <PostFX {...HOME} />
    </LivingRoomHD>
  );
};

// 3 — "My dad's goes to the fridge." : dad hugging the fridge, a golden string into the door
const FR: V3 = [7.2, 0, -8.6];
export const S03: React.FC<P> = ({ t, shake }) => {
  const dp: V3 = [7.2, 0, -6.9];
  const a = chestOf(DAD, dp, Math.PI, 0.5);
  const b: V3 = [7.0, 3.6, -7.4];
  return (
    <LivingRoomHD sign={false}>
      <FridgeHD position={FR} />
      <C look={DAD} position={dp} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 4), m.hug())} expression="love" blinkSeed={4} />
      <GlowString pts={[a, mid(a, b, 0.1), b]} t={t} color={GOLD} />
      <HeartKnot position={b} t={t} color={GOLD} />
      <Cam pos={[2.2, 4.8, -4.4]} look={[7.0, 3.8, -7.6]} fov={50} shake={shake} />
      <PostFX {...HOME} />
    </LivingRoomHD>
  );
};

/* the brother's string: from his chest, out the back window, and on into the distance */
const BP: V3 = [-4.6, 0, -4.2];
const WIN: V3 = [-7, 6.2, -10.2];
const broString = (p: V3, ry = Math.PI): V3[] => {
  const c = chestOf(BRO, p, ry, 0.3);
  return [c, [c[0] - 0.8, c[1] + 1.6, c[2] - 2.0], [WIN[0] + 0.2, WIN[1] - 0.2, WIN[2] + 0.6], WIN, [WIN[0] - 1, WIN[1] + 0.4, WIN[2] - 8], [WIN[0] - 6, WIN[1] + 1.2, WIN[2] - 40]];
};

// 4 — "But my little brother's string… goes out the window." : camera follows his blue string up and out the window
export const S04: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.6, 2.4));
  return (
    <LivingRoomHD sign={false}>
      <C look={BRO} position={BP} rotation={[0, Math.PI + 0.3, 0]} pose={layer(m.idle(t, 3), { neck: [-0.3, 0, 0] })} expression="neutral" blinkSeed={3} />
      <GlowString pts={broString(BP)} t={t} color={BLUE} reveal={ease.inOut(prog(t, 0.2, 2.0))} width={0.055} />
      <Cam pos={[lerp(-1.2, -0.8, k), lerp(3.2, 4.8, k), lerp(2.0, -2.8, k)]} look={[lerp(-4.6, -6.2, k), lerp(2.4, 4.8, k), lerp(-4.2, -8.8, k)]} fov={50} shake={shake} />
      <PostFX {...HOME} />
    </LivingRoomHD>
  );
};

// 5 — "Down the street. Past the school. Past the whole town." : aerial chase along the string
const TOWN_STRING: V3[] = [[10, 5, -10], [5, 2.6, 0.5], [-8, 2.4, 1.6], [-26, 2.6, 0.4], [-50, 2.8, 1.8], [-80, 3.0, 0.2], [-130, 3.6, 1.0]];
export const S05: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.0));
  const x = lerp(8, -34, k);
  return (
    <CandyTown fence={false}>
      <GlowString pts={TOWN_STRING} t={t} color={BLUE} width={0.16} sparks={18} light={false} />
      <pointLight position={[x - 4, 3, 1]} color={BLUE} intensity={20} distance={12} />
      <Cam pos={[x + 5, lerp(7.5, 6, k), 8]} look={[x - 8, 2.6, 0.8]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 6 — "Nobody knew where it ended." : dusk, the boy on the pavement, his string vanishing over the horizon
export const S06: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [2.0, 0, 2.4];
  const c = chestOf(BRO, p, -Math.PI / 2 - 0.4, 0.3);
  return (
    <CandyTown fence={false} dusk={1}>
      <C look={BRO} position={p} rotation={[0, -Math.PI / 2 - 0.4, 0]} pose={layer(m.idle(t, 3), { neck: [-0.15, 0, 0] })} expression="sad" blinkSeed={3} />
      <GlowString pts={[c, [c[0] - 3, 2.6, 1.6], [-14, 3.2, 0.6], [-40, 4.5, 0.4], [-120, 9, 0]]} t={t} color={BLUE} width={0.07} sparks={10} />
      <Cam pos={[lerp(7.8, 7.2, t / 2), 4.2, lerp(9.8, 9.0, t / 2)]} look={[-1, 3.0, 1.2]} fov={50} shake={shake} />
      <PostFX {...EVE} />
    </CandyTown>
  );
};

/* ================================ NIGHT ================================ */
// 7 — "So last night, we followed it." : the two brothers walk the glowing string through the sleeping town
export const S07: React.FC<P> = ({ t, shake }) => {
  const w = t * 1.1;
  const bp: V3 = [-2 - w, 0, 2.8];
  const np: V3 = [-0.4 - w, 0, 0.8];
  const c = chestOf(BRO, bp, -Math.PI / 2, 0.3);
  return (
    <NightTown>
      <C look={BRO} position={bp} rotation={[0, -Math.PI / 2, 0]} pose={m.walk(t, 0.8)} expression="neutral" blinkSeed={3} />
      <C look={NAR} position={np} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.walk(t + 0.4, 0.8), { rShoulder: [-1.3, 0, 0] })} expression="neutral" blinkSeed={1} />
      <spotLight position={[np[0] - 0.8, 2.6, np[2]]} target-position={[np[0] - 10, 0, np[2] - 1]} color="#fff4d6" intensity={60} angle={0.35} penumbra={0.6} distance={24} />
      <GlowString pts={[c, [c[0] - 3, 2.2, 2.4], [c[0] - 12, 2.6, 1.6], [c[0] - 40, 3.0, 0]]} t={t} color={BLUE} width={0.06} sparks={10} />
      <Cam pos={[bp[0] + 5, 4.6, 12.5]} look={[bp[0] - 1.5, 3.0, 1.5]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightTown>
  );
};

// shelter geography: road at z ≈ 9, kennel hole at ~[2.6, 0.75, -0.8]
const HOLE: V3 = [2.64, 0.8, -0.8];
const shelterString = (from: V3): V3[] => [from, [from[0] - 2, 2.0, from[2] - 1.2], [5.5, 1.4, 2.0], [3.2, 0.9, 0.2], HOLE];

// 8 — "Through the dark… all the way to the old shelter at the end of the road." : string turns off the road, the sign lights up
export const S08: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.4));
  const bp: V3 = [lerp(13, 8.6, k), 0, 8.6];
  const np: V3 = [bp[0] + 1.6, 0, 9.8];
  const lamp = t > 1.8 ? 1 : 0.25;
  return (
    <NightShelter lamp={lamp}>
      <C look={BRO} position={bp} rotation={[0, -Math.PI / 2 - 0.3, 0]} pose={m.walk(t, 0.7)} expression="neutral" blinkSeed={3} />
      <C look={NAR} position={np} rotation={[0, -Math.PI / 2 - 0.3, 0]} pose={m.walk(t + 0.4, 0.7)} expression="shock" blinkSeed={1} />
      <GlowString pts={shelterString(chestOf(BRO, bp, -Math.PI / 2 - 0.3, 0.3))} t={t} color={BLUE} width={0.06} />
      <Cam pos={[lerp(17, 13, k), lerp(6, 6.4, k), lerp(21, 19, k)]} look={[lerp(8, 2, k), 3.4, lerp(6, -2, k)]} fov={52} shake={shake} />
      <PostFX {...NIGHT} />
    </NightShelter>
  );
};

// 9 — "And at the end of the string…" : slow push into the black kennel door, the string disappearing inside
export const S09: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.8));
  return (
    <NightShelter>
      <GlowString pts={shelterString([9.0, 2.0, 8.0])} t={t} color={BLUE} width={0.06} />
      <Cam pos={[lerp(6.5, 3.6, k), lerp(2.8, 1.6, k), lerp(6.5, 2.6, k)]} look={[HOLE[0], 0.9, HOLE[2]]} fov={48} shake={shake} />
      <PostFX {...NIGHT} vignette={0.75} />
    </NightShelter>
  );
};

// the dog: steps out of the kennel, string tied to its heart
const dogAt = (k: number): V3 => [lerp(2.7, 2.4, k), 0, lerp(-1.4, 0.9, k)];
const dogChest = (p: V3): V3 => [p[0], 0.95, p[2] + 0.7];

// 10 — "…was a dog. Waiting. Alone." : a scruffy dog steps into the light, tail down
export const S10: React.FC<P> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0.1, 1.0));
  const dp = dogAt(k);
  return (
    <NightShelter>
      <Puppy position={dp} rotation={[0, 0.25, 0]} t={t} scale={0.9} wag={0} color="#8a6a4a" />
      <GlowString pts={[[9.0, 2.0, 8.0], [5.5, 1.4, 4.0], [3.4, 1.2, 2.2], dogChest(dp)]} t={t} color={BLUE} width={0.06} />
      <HeartKnot position={dogChest(dp)} t={t} color={BLUE} />
      <Cam pos={[3.4, 1.8, 4.6]} look={[2.5, 1.2, 0.2]} fov={42} shake={shake} />
      <PostFX {...NIGHT} />
    </NightShelter>
  );
};

// 11 — "He had been waiting for my brother for three years." : the boy kneels, hugs the dog; the string shrinks to a knot
export const S11: React.FC<P> = ({ t, shake }) => {
  const dp = dogAt(1);
  const bp: V3 = [dp[0] - 1.3, 0, dp[2] + 0.5];
  const hug = ease.out(prog(t, 0.2, 0.8));
  const a = chestOf(BRO, bp, Math.PI / 2, 0.3);
  const b = dogChest(dp);
  return (
    <NightShelter>
      <Puppy position={dp} rotation={[0, 0.1, 0]} t={t} scale={0.9} wag={hug} color="#8a6a4a" jump={0} />
      <C look={BRO} position={bp} rotation={[0, Math.PI / 2, 0]} pose={layer(m.kneel(), hug > 0.2 ? m.hug() : {})} expression={hug > 0.5 ? "love" : "sad"} blinkSeed={3} />
      <GlowString pts={[a, mid(a, b, 0.2), b]} t={t} color={BLUE} width={0.06} />
      {t > 1.8 && <HeartBurst t={t - 1.8} position={[dp[0], 2.4, dp[2] + 0.6]} n={14} size={1.1} />}
      <Cam pos={[dp[0] - 0.4, 2.4, dp[2] + 4.8]} look={[dp[0] - 0.6, 1.3, dp[2] + 0.3]} fov={46} shake={shake} />
      <PostFX {...(t > 1.8 ? LOVE : NIGHT)} />
    </NightShelter>
  );
};

// 12 — "Now he sleeps at the end of my brother's bed." : cozy night room, dog curled at the foot of the bed
export const S12: React.FC<P> = ({ t, shake }) => {
  const head: V3 = [-5, 2.35, -4.2];
  const dp: V3 = [-5, 1.95, -1.6];
  const a: V3 = [head[0], 2.6, head[2] + 1.6];
  const b: V3 = [dp[0], 2.7, dp[2]];
  return (
    <NightKidRoom lamp={0.6} moon={1}>
      <C look={BROPJ} position={head} rotation={[-Math.PI / 2, 0, 0]} pose={{}} expression="sleep" blinkSeed={3} />
      <Puppy position={dp} rotation={[0, Math.PI / 2, 0]} t={t * 0.2} scale={0.85} wag={0.1} color="#8a6a4a" />
      <GlowString pts={[a, mid(a, b, -0.2), b]} t={t} color={BLUE} width={0.04} light={false} />
      <Cam pos={[lerp(-1.6, -2.0, t / 2.6), 6.4, lerp(1.4, 0.8, t / 2.6)]} look={[-5.0, 2.2, -3.4]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightKidRoom>
  );
};

// 13 — CTA : morning street, the boy walking his dog, every string in town glowing
export const S13: React.FC<P> = ({ t, shake }) => {
  const bp: V3 = [-1.2 + t * 0.6, 0, 1.0];
  const dp: V3 = [bp[0] + 1.8, 0, 1.3];
  const a = chestOf(BRO, bp, Math.PI / 2, 0.3);
  const b = dogChest(dp);
  const np: V3 = [bp[0] - 2.0, 0, 0.4];
  return (
    <CandyTown fence={false}>
      <C look={BRO} position={bp} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t, 0.7)} expression="grin" blinkSeed={3} />
      <Puppy position={dp} rotation={[0, Math.PI / 2, 0]} t={t} scale={0.9} wag={1} color="#8a6a4a" />
      <C look={NAR} position={np} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t + 0.3, 0.7)} expression="smile" blinkSeed={1} />
      <GlowString pts={[a, mid(a, b, 0.3), b]} t={t} color={BLUE} width={0.05} />
      <Cam pos={[bp[0] + 0.4, 3.4, 10.5]} look={[bp[0] + 0.4, 2.0, 0.5]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};
