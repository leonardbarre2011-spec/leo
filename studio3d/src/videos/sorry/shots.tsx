// "In this world, every time you say sorry, a flower grows on your head." — 14 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Door } from "../../engine/props2";
import { HeartBurst } from "../../engine/props11";
import { LivingRoomHD } from "../../engine/sets3";
import { CandyTown } from "../../engine/props20";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { BeeSwarm, FlowerHead } from "../../engine/props25";
import type { TownShotProps as P } from "../../engine/townKit";

const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, hair: "bald", shirt: "#80b918", pattern: undefined };
const BABY: LookHD = castHD.baby;
const KID_A: LookHD = { ...castHD.classmate, shirt: "#06d6a0" };
const KID_B: LookHD = { ...castHD.artKid, shirt: "#ff70c8" };
const WALKERS: LookHD[] = [MOM, castHD.teacher, castHD.classmate, castHD.grandma, castHD.artKid, castHD.nerd, castHD.leo];

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.15, sat: 0.5, contrast: 0.14, vignette: 0.38, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.22, sat: 0.45, contrast: 0.14, vignette: 0.42, exposure: 0.95 };
const TENSE: PostProps = { bloom: 0.8, threshold: 0.82, warm: 0.05, sat: 0.3, contrast: 0.22, vignette: 0.58, exposure: 0.92 };
const LOVE: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.3, sat: 0.6, contrast: 0.16, vignette: 0.45, exposure: 0.92 };

const MP: V3 = [1.6, 0, -3.0];
const DP: V3 = [4.4, 0, -3.0];
const MOM_GARDEN = 44;
const BATH: V3 = [9.85, 0, -1.5];

const Home: React.FC<{ children: React.ReactNode; door?: number }> = ({ children, door = 0 }) => (
  <LivingRoomHD sign={false}>
    <Door position={BATH} rotation={[0, -Math.PI / 2, 0]} open={door} />
    {children}
  </LivingRoomHD>
);
const Mom: React.FC<{ t: number; p?: V3; rot?: number; pose?: ReturnType<typeof m.idle>; expr?: "smile" | "neutral" | "grin" | "love" | "smug" | "shock" | "sad" }> = ({ t, p = MP, rot = 0.35, pose, expr = "smile" }) => (
  <>
    <C look={MOM} position={p} rotation={[0, rot, 0]} pose={pose ?? m.idle(t, 2)} expression={expr} blinkSeed={2} />
    <FlowerHead look={MOM} position={p} rotation={[0, rot, 0]} count={MOM_GARDEN} seed={2} />
  </>
);

/* ================================ STREET ================================ */
// 1 — "In this world…" : candy street, everyone has a different little garden on their head
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.2));
  return (
    <CandyTown fence={false}>
      {WALKERS.map((look, i) => {
        const dir = i % 2 ? -1 : 1;
        const p: V3 = [[-9, -4.5, 0.5, 5, 9.5, -13, 13.5][i] + dir * t * 0.9, 0, [2.6, -0.4, 1.8, -1, 2.2, 0.6, 0.2][i]];
        return (
          <group key={i}>
            <C look={look} position={p} rotation={[0, (dir * Math.PI) / 2, 0]} pose={m.walk(t + i * 0.4, 0.8)} expression="smile" blinkSeed={i} />
            <FlowerHead look={look} position={p} rotation={[0, (dir * Math.PI) / 2, 0]} count={[14, 3, 8, 22, 1, 5, 11][i]} seed={i + 4} />
          </group>
        );
      })}
      <Cam pos={[lerp(-1.0, 0.6, k), lerp(5.8, 5.4, k), lerp(13.5, 11.5, k)]} look={[0, 4.4, 0.5]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 2 — "…every time you say sorry, a flower grows on your head." : a kid bumps another, says sorry — pop!
export const S02: React.FC<P> = ({ t, shake }) => {
  const bump = 0.35;
  const pa: V3 = [lerp(-3.2, -1.1, ease.out(clamp(t / bump))), 0, 0];
  const pb: V3 = [1.1, 0, 0];
  const n = 2 + (t > 0.85 ? clamp((t - 0.85) * 3) : 0);
  return (
    <CandyTown fence={false}>
      <C look={KID_A} position={pa} rotation={[0, t < bump ? Math.PI / 2 : 0.9, 0]} pose={t < bump ? m.run(t, 1.2) : layer(m.idle(t, 1), { neck: [0.25, 0, 0], torso: [0.25, 0, 0] })} expression={t > 0.85 ? "smile" : "sad"} mouth={t > 0.5 && t < 1.0 ? 0.6 : 0} blinkSeed={1} />
      <FlowerHead look={KID_A} position={pa} rotation={[0, 0.9, 0]} count={n} seed={11} />
      <C look={KID_B} position={pb} rotation={[0, -0.9, 0]} pose={t < bump + 0.15 ? layer(m.idle(t, 3), { torso: [-0.3, 0, 0] }) : m.idle(t, 3)} expression={t < 0.9 ? "shock" : "smile"} blinkSeed={3} />
      <FlowerHead look={KID_B} position={pb} rotation={[0, -0.9, 0]} count={6} seed={12} />
      {t > 0.85 && <HeartBurst t={t - 0.85} position={[pa[0], headTopHD(KID_A) + 0.8, 0]} n={8} size={0.7} />}
      <Cam pos={[lerp(-0.6, -0.2, t / 2), 4.2, lerp(7.5, 6.4, t / 2)]} look={[-0.2, 3.6, 0]} fov={44} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

/* ================================ HOME ================================ */
// 3 — "My mom has a whole garden up there." : slow tilt up mom's flower garden
export const S03: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.1));
  return (
    <Home>
      <Mom t={t} rot={0.15} expr="grin" />
      <BeeSwarm center={[MP[0], headTopHD(MOM) + 1.0, MP[2]]} t={t} n={3} radius={1.6} />
      <Cam pos={[MP[0] + 0.4, lerp(4.2, 5.6, k), MP[2] + lerp(4.6, 5.4, k)]} look={[MP[0], lerp(3.6, 4.9, k), MP[2]]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </Home>
  );
};

// 4 — "My dad? Bald." : dad's shiny bald head, a glint pings
export const S04: React.FC<P> = ({ t, shake }) => {
  const g = Math.exp(-Math.max(0, t - 0.35) * 5) * (t > 0.35 ? 1 : 0);
  return (
    <Home>
      <C look={DAD} position={DP} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="smug" blinkSeed={4} />
      <mesh position={[DP[0] - 0.35, headTopHD(DAD) + 0.05, DP[2] + 0.5]} scale={0.1 + g * 0.9}>
        <octahedronGeometry args={[0.6, 0]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={g} toneMapped={false} />
      </mesh>
      <pointLight position={[DP[0], headTopHD(DAD) + 1.2, DP[2] + 1]} intensity={8 + g * 40} distance={5} color="#ffffff" />
      <Cam pos={[DP[0] - 0.2, 5.6, DP[2] + 3.6]} look={[DP[0], 4.9, DP[2]]} fov={42} shake={shake} />
      <PostFX {...HOME} />
    </Home>
  );
};

// 5 — "He has never said sorry. Not once." : dad arms crossed, mom glaring beside him
export const S05: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Mom t={t} rot={0.6} pose={layer(m.idle(t, 2), m.crossArms())} expr="smug" />
    <C look={DAD} position={DP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 4), m.crossArms(), { neck: [-0.15, 0.4, 0] })} expression="smug" blinkSeed={4} />
    <Cam pos={[lerp(3.4, 3.0, t / 2.4), 5.0, lerp(9.8, 8.6, t / 2.4)]} look={[3.0, 4.4, -3.0]} fov={44} shake={shake} />
    <PostFX {...HOME} />
  </Home>
);

// baby crawling on the rug
const BB0: V3 = [0.2, 0, 1.2];
const BB1: V3 = [3.4, 0, -1.7];
const Baby: React.FC<{ t: number; p: V3; crawl?: boolean; rot?: number; expr?: "grin" | "smile" | "smug"; point?: boolean }> = ({ t, p, crawl = false, rot = 0.6, expr = "smile", point = false }) => (
  <C
    look={BABY}
    position={p}
    rotation={[0, rot, 0]}
    pose={crawl ? layer(m.kneel(), { torso: [0.9, 0, 0], lShoulder: [-1.2 + Math.sin(t * 8) * 0.4, 0, 0], rShoulder: [-1.2 - Math.sin(t * 8) * 0.4, 0, 0], neck: [-0.6, 0, 0] }) : point ? layer(m.idle(t, 6), { rShoulder: [-1.6, 0, -0.2] }) : m.idle(t, 6)}
    expression={expr}
    blinkSeed={6}
  />
);

// 6 — "Then my baby sister crawled up to him." : she crawls across the rug to dad's feet
export const S06: React.FC<P> = ({ t, shake }) => {
  const w = ease.inOut(prog(t, 0, 2.0));
  const p: V3 = [lerp(BB0[0], BB1[0], w), 0, lerp(BB0[2], BB1[2], w)];
  return (
    <Home>
      <C look={DAD} position={DP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="smug" blinkSeed={4} />
      <Baby t={t} p={p} crawl rot={Math.atan2(BB1[0] - BB0[0], BB1[2] - BB0[2])} />
      <Cam pos={[lerp(-0.5, 1.4, w), 2.8, lerp(5.6, 3.6, w)]} look={[lerp(1.0, 3.6, w), 1.6, lerp(0, -2.4, w)]} fov={50} shake={shake} />
      <PostFX {...HOME} />
    </Home>
  );
};

// 7 — "Goo gaga." : close on the baby looking up, cheeky grin
export const S07: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Baby t={t} p={BB1} rot={0.2} expr="grin" />
    <C look={DAD} position={DP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="neutral" blinkSeed={4} />
    <Cam pos={[BB1[0] - 0.3, 1.7, BB1[2] + 2.5]} look={[BB1[0], 1.75, BB1[2]]} fov={42} shake={shake} />
    <PostFX {...HOME} />
  </Home>
);

// 8 — "That means: say it." : she points up at dad; dad sweats
export const S08: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Baby t={t} p={BB1} rot={0.6} expr="smug" point />
    <C look={DAD} position={DP} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 4), m.nervous())} expression="shock" blinkSeed={4} />
    <Cam pos={[1.0, 2.4, 3.4]} look={[3.8, 3.2, -2.6]} fov={52} shake={shake} />
    <PostFX {...TENSE} />
  </Home>
);

// 9 — "He looked at Mom. He took a deep breath…" : two-shot, slow push in, the room dims
export const S09: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.3));
  const breath = Math.sin(clamp((t - 0.9) / 1.2) * Math.PI);
  return (
    <Home>
      <Mom t={t} rot={0.9} pose={layer(m.idle(t, 2), m.crossArms())} expr="neutral" />
      <C look={DAD} position={DP} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 4), { torso: [-0.12 * breath, 0, 0], lShoulder: [0, 0, 0.25 * breath], rShoulder: [0, 0, -0.25 * breath] })} expression="sad" blinkSeed={4} />
      <Cam pos={[lerp(3.0, 3.1, k), lerp(5.0, 4.8, k), lerp(9.0, 6.0, k)]} look={[3.0, 4.4, -3.0]} fov={42} shake={shake} />
      <PostFX {...TENSE} />
    </Home>
  );
};

// 10 — "…and said it." : close on dad, "sorry" — a tiny sprout breaks out of the bald head
export const S10: React.FC<P> = ({ t, shake }) => (
  <Home>
    <C look={DAD} position={DP} rotation={[0, -0.7, 0]} pose={m.idle(t, 4)} expression={t > 0.5 ? "smile" : "sad"} mouth={t > 0.15 && t < 0.55 ? 0.7 : 0} blinkSeed={4} />
    <FlowerHead look={DAD} position={DP} rotation={[0, -0.7, 0]} count={t > 0.3 ? clamp((t - 0.3) * 2.2) : 0} seed={21} />
    <Cam pos={[DP[0] - 2.2, 5.0, DP[2] + 3.2]} look={[DP[0], 4.6, DP[2]]} fov={40} shake={shake} />
    <PostFX {...LOVE} />
  </Home>
);

// 11 — "One flower popped out. Then ten. Then a hundred." : the count explodes into a tower
const dadCount = (t: number) => (t < 1.3 ? 1 : t < 2.05 ? lerp(1, 10, ease.out(clamp((t - 1.3) / 0.35))) : lerp(10, 110, ease.out(clamp((t - 2.05) / 0.6))));
export const S11: React.FC<P> = ({ t, shake }) => {
  const n = dadCount(t);
  const k = ease.inOut(prog(t, 1.9, 2.8));
  return (
    <Home>
      <C look={DAD} position={DP} rotation={[0, -0.3, 0]} pose={t > 2.1 ? layer(m.idle(t, 4), { lShoulder: [-0.3, 0, 1.2], rShoulder: [-0.3, 0, -1.2] }) : m.idle(t, 4)} expression={t > 2.1 ? "shock" : "smile"} blinkSeed={4} />
      <FlowerHead look={DAD} position={DP} rotation={[0, -0.3, 0]} count={n} seed={21} />
      {t > 2.05 && <HeartBurst t={t - 2.05} position={[DP[0], headTopHD(DAD) + 1.6, DP[2]]} n={16} size={1.4} />}
      <Cam pos={[DP[0] - 0.6, lerp(5.4, 6.4, k), DP[2] + lerp(4.0, 8.2, k)]} look={[DP[0], lerp(4.8, 5.4, k), DP[2]]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </Home>
  );
};

// 12 — "Now he can't fit through the door." : the bouquet tower jams in the bathroom doorway
export const S12: React.FC<P> = ({ t, shake }) => {
  const push = Math.sin(t * 7) * 0.08;
  const p: V3 = [8.4 + push, 0, -1.5];
  return (
    <Home door={1}>
      <C look={DAD} position={p} rotation={[0, Math.PI / 2, 0]} pose={layer(m.walk(t, 0.6), { torso: [0.25, 0, 0] })} expression="shock" blinkSeed={4} />
      <FlowerHead look={DAD} position={p} rotation={[0, Math.PI / 2, 0]} count={110} seed={21} />
      <Mom t={t} p={[4.0, 0, 0.6]} rot={1.1} pose={layer(m.idle(t, 2), { torso: [0.15 + Math.sin(t * 16) * 0.05, 0, 0] })} expr="grin" />
      <Cam pos={[3.0, 5.6, 9.0]} look={[7.6, 5.0, -1.4]} fov={50} shake={shake} />
      <PostFX {...HOME} />
    </Home>
  );
};

// 13 — "And the bees follow him everywhere." : dad running down the candy street, a swarm behind
export const S13: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [lerp(-7, 5, t / 2.1), 0, 1.0];
  return (
    <CandyTown fence={false}>
      <C look={DAD} position={p} rotation={[0, Math.PI / 2, 0]} pose={layer(m.run(t, 1.4), { lShoulder: [-0.4, 0, 2.4], rShoulder: [-0.4, 0, -2.4] })} expression="shock" blinkSeed={4} />
      <FlowerHead look={DAD} position={p} rotation={[0, Math.PI / 2, 0]} count={110} seed={21} />
      <BeeSwarm center={[p[0] - 1.6, headTopHD(DAD) + 2.2, p[2]]} t={t * 1.4} n={16} radius={2.2} seed={9} />
      <Cam pos={[p[0] + 1.5, 5.6, 13]} look={[p[0], 5.0, 0.5]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 14 — CTA : mom & dad side hug, two gardens, hearts drifting
export const S14: React.FC<P> = ({ t, shake }) => (
  <Home>
    <Mom t={t} p={[2.3, 0, -3.0]} rot={0.35} pose={layer(m.idle(t, 2), { rShoulder: [-0.4, 0, -1.2] })} expr="love" />
    <C look={DAD} position={DP} rotation={[0, -0.35, 0]} pose={layer(m.idle(t, 4), { lShoulder: [-0.4, 0, 1.2] })} expression="love" blinkSeed={4} />
    <FlowerHead look={DAD} position={DP} rotation={[0, -0.35, 0]} count={110} seed={21} />
    <BeeSwarm center={[3.4, headTopHD(DAD) + 3.0, -3.0]} t={t} n={6} radius={2.4} />
    <HeartBurst t={(t % 1.6) + 0.1} position={[3.4, 6.0, -2.6]} n={10} size={1.2} />
    <Cam pos={[3.4, 4.4, lerp(12.5, 11.5, t / 3)]} look={[3.4, 3.4, -3.0]} fov={50} shake={shake} />
    <PostFX {...LOVE} />
  </Home>
);
