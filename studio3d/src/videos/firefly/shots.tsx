// "In this town, every kid gets a firefly… it glows when you're brave. My brother's never glows." — 15 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Box } from "../../engine/props";
import { LivingRoomHD } from "../../engine/sets3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { NightKidRoom } from "../../engine/props21";
import { Firefly, NightForest } from "../../engine/props22";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const NARJ: LookHD = { ...NAR, shirt: "#e63946", sleeves: "long" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#9fd8ff", hairColor: "#3b2416" };
const BROJ: LookHD = { ...BRO, shirt: "#06d6a0", sleeves: "long" };
const DAD: LookHD = { ...castHD.dadHome };
const KIDA: LookHD = { ...castHD.classmate, shirt: "#ff9f1c" };
const KIDB: LookHD = { ...castHD.artKid, shirt: "#ff70c8" };
const KIDC: LookHD = { ...castHD.nerd, shirt: "#b15cff" };

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.12, sat: 0.4, contrast: 0.12, vignette: 0.38, exposure: 1.0 };
const DUSK: PostProps = { bloom: 1.0, threshold: 0.78, warm: 0.3, sat: 0.45, contrast: 0.15, vignette: 0.5, exposure: 0.98 };
const NIGHTP: PostProps = { bloom: 1.1, threshold: 0.75, warm: -0.1, sat: 0.35, contrast: 0.2, vignette: 0.6, exposure: 0.95 };
const STORM: PostProps = { bloom: 1.1, threshold: 0.72, warm: -0.3, sat: 0.1, contrast: 0.25, vignette: 0.72, exposure: 0.9 };

/** Where someone's firefly hovers: just over their right shoulder. */
const fly = (look: LookHD, pos: V3, ry: number, t: number, seed = 0): V3 => {
  const h = headTopHD(look);
  const ox = -1.0 * look.size;
  return [pos[0] + ox * Math.cos(ry) + Math.sin(t * 1.7 + seed) * 0.12, pos[1] + h * 0.92 + Math.sin(t * 2.3 + seed) * 0.12, pos[2] - ox * Math.sin(ry) + 0.3];
};

const Spider: React.FC<{ position: V3; t: number; squash?: number }> = ({ position, t, squash = 0 }) => (
  <group position={position} scale={[1, 1 - squash * 0.85, 1]}>
    <mesh position={[0, 0.18, 0]}>
      <sphereGeometry args={[0.2, 12, 10]} />
      <meshStandardMaterial color="#111" roughness={0.5} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => {
      const s = i < 4 ? 1 : -1;
      const k = i % 4;
      return (
        <mesh key={i} position={[s * 0.25, 0.12, -0.15 + k * 0.1]} rotation={[0, 0, s * (0.6 + Math.sin(t * 20 + i) * 0.15)]}>
          <cylinderGeometry args={[0.015, 0.015, 0.4, 4]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      );
    })}
    {[-1, 1].map((s) => (
      <mesh key={`e${s}`} position={[s * 0.07, 0.25, 0.17]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    ))}
  </group>
);

const Slide: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Box size={[2, 7, 2]} color="#4361ee" position={[0, 3.5, 0]} />
    <Box size={[2.4, 0.3, 2.4]} color="#ffd23f" position={[0, 7.1, 0]} />
    <mesh position={[0, 3.6, 4.4]} rotation={[0.9, 0, 0]}>
      <boxGeometry args={[1.6, 0.2, 9.2]} />
      <meshStandardMaterial color="#ff4d8d" roughness={0.3} />
    </mesh>
    {[-0.85, 0.85].map((x) => (
      <mesh key={x} position={[x, 3.85, 4.4]} rotation={[0.9, 0, 0]}>
        <boxGeometry args={[0.15, 0.4, 9.2]} />
        <meshStandardMaterial color="#ff4d8d" roughness={0.3} />
      </mesh>
    ))}
  </group>
);

// 1 — "In this town, every kid gets a firefly when they're born." : golden-hour street, every kid has a glowing firefly
export const F01: React.FC<P> = ({ t, shake }) => {
  const kids: [LookHD, V3, number][] = [[KIDA, [-3.4, 0, 0.8], 0.5], [KIDB, [0, 0, -1.2], 0], [KIDC, [3.2, 0, 0.4], -0.5]];
  return (
    <CandyTown dusk={1}>
      {kids.map(([L, p, ry], i) => (
        <group key={i}>
          <C look={L} position={p} rotation={[0, ry, 0]} pose={layer(m.idle(t, i), { neck: [-0.1, ry * -0.6, 0] })} expression="smile" blinkSeed={i + 2} />
          <Firefly position={fly(L, p, ry, t, i)} t={t} seed={i} glow={0.9} scale={1.4} />
        </group>
      ))}
      <Cam pos={[lerp(-1, 1, t / 3.4), 5, lerp(13, 11.5, t / 3.4)]} look={[0, 4, 0]} fov={50} shake={shake} />
      <PostFX {...DUSK} />
    </CandyTown>
  );
};

// 2 — "It glows when you're brave." : a kid steps up to a barking dog — her firefly blazes
export const F02: React.FC<P> = ({ t, shake }) => {
  const g = 0.2 + ease.out(prog(t, 0.5, 1.1)) * 1.2;
  const p: V3 = [0, 0, 0];
  return (
    <CandyTown dusk={1}>
      <C look={KIDB} position={p} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), m.handsHips())} expression={g > 0.8 ? "grin" : "neutral"} blinkSeed={4} />
      <Firefly position={fly(KIDB, p, 0.2, t, 1)} t={t} glow={g} scale={1.8} />
      <Cam pos={[1.2, 5.2, 7]} look={[0, 4.8, 0]} fov={48} shake={shake} />
      <PostFX {...DUSK} />
    </CandyTown>
  );
};

// 3 — "Mine glows when I jump off the big slide." : the narrator whooshes down a huge slide, firefly blazing
export const F03: React.FC<P> = ({ t, shake }) => {
  const k = ease.in(prog(t, 0.2, 1.8));
  const z = lerp(0.5, 8.5, k);
  const y = lerp(7.5, 1.0, k);
  const p: V3 = [0, y, z];
  return (
    <CandyTown park dusk={1}>
      <Slide position={[0, 0, -1]} />
      <C look={NAR} position={p} rotation={[0, 0, 0]} pose={layer(m.sit(), m.armsUp(), { root: [0, -1.4, 0] })} expression="grin" blinkSeed={1} />
      <Firefly position={[p[0] - 1.0, y + 3.8, z + 0.4]} t={t} glow={1.2} scale={1.6} />
      <Cam pos={[6.5, 5, 12]} look={[0, lerp(6, 3, k), lerp(2, 8, k)]} fov={52} shake={shake} />
      <PostFX {...DUSK} />
    </CandyTown>
  );
};

// 4 — "My dad's glows… when he finally kills a spider." : dad on a chair, shrieking at a tiny spider; slipper SMACK; one feeble flicker
export const F04: React.FC<P> = ({ t, shake }) => {
  const smack = t > 2.15;
  const g = smack ? 0.35 * Math.max(0, Math.sin((t - 2.15) * 12)) : 0;
  return (
    <LivingRoomHD sign={false}>
      <Box size={[2, 0.3, 2]} color="#6b4a32" position={[1, 2.0, -3.6]} />
      {[[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].map(([x, z], i) => (
        <Box key={i} size={[0.2, 2, 0.2]} color="#5a3b22" position={[1 + x, 1, -3.6 + z]} />
      ))}
      <C look={DAD} position={[1, 2.15, -3.6]} rotation={[0, 0.2, 0]} pose={smack ? layer(m.idle(t, 7), { rShoulder: [-1.0, 0, -0.3], torso: [0.25, 0, 0] }) : layer(m.nervous(), { root: [0, Math.abs(Math.sin(t * 9)) * 0.15, 0] })} expression={smack ? "smug" : "shock"} blinkSeed={7} />
      <Firefly position={[-0.3, 2.15 + headTopHD(DAD) * 0.9, -3.3]} t={t} glow={g} scale={1.3} light={0.6} />
      <Spider position={[-1.2, 0.02, -1.6]} t={t} squash={smack ? 1 : 0} />
      {smack && <Box size={[0.9, 0.2, 2]} color="#3a5a9b" position={[-1.2, 0.15, -1.6]} r={0.08} />}
      <Cam pos={[3.2, 4.6, 8.5]} look={[0, 4.2, -2.8]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </LivingRoomHD>
  );
};

// 5 — "But my little brother's firefly never glows. Not once." : the brother in his room, a dull grey firefly on his finger
export const F05: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.5} moon={0.8} quilt={["#ffb703", "#ffd6a5"]}>
    <C look={BROJ} position={[1, 0, -3]} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-1.2, -0.4, -0.1], neck: [0.35, -0.4, 0] })} expression="sad" blinkSeed={5} />
    <Firefly position={[-0.6, 2.0, -2.0]} rotation={[0, -0.6, 0]} t={t} glow={0} scale={1.3} />
    <Cam pos={[lerp(-1.5, -1.0, t / 3.7), 3.6, lerp(3.6, 2.8, t / 3.7)]} look={[0.8, 2.8, -2.6]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 6 — "Kids at school call him the scaredy cat." : three kids point and laugh, fireflies blazing; his stays dark
export const F06: React.FC<P> = ({ t, shake }) => {
  const kids: [LookHD, V3, number][] = [[KIDA, [-3.6, 0, -1], 0.6], [KIDB, [-1.2, 0, -2.4], 0.3], [KIDC, [3.6, 0, -1.4], -0.6]];
  const B: V3 = [1.2, 0, 1.2];
  return (
    <CandyTown>
      {kids.map(([L, p, ry], i) => (
        <group key={i}>
          <C look={L} position={p} rotation={[0, ry, 0]} pose={layer(m.idle(t * 2, i), i === 1 ? m.pointCam() : { rShoulder: [-1.4, 0, 0], torso: [0.05 + Math.abs(Math.sin(t * 9 + i)) * 0.06, 0, 0] })} expression="grin" blinkSeed={i + 2} />
          <Firefly position={fly(L, p, ry, t, i)} t={t} seed={i} glow={0.9} scale={1.3} light={0.5} />
        </group>
      ))}
      <C look={BRO} position={B} rotation={[0, Math.PI - 0.1, 0]} pose={layer(m.idle(t, 5), { neck: [0.4, 0, 0] })} expression="sad" blinkSeed={5} />
      <Firefly position={fly(BRO, B, Math.PI, t, 5)} t={t} glow={0} scale={1.2} />
      <Cam pos={[2.4, 3.6, 7.5]} look={[0, 3.2, -1]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 7 — "Then one night, I got lost in the woods." : the narrator alone on a forest path, his firefly a small glow
export const F07: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [0, 0, lerp(-6, -3.5, t / 2.2)];
  return (
    <NightForest t={t} storm={0} moon={0.5}>
      <C look={NARJ} position={p} rotation={[0, 0.2 + Math.sin(t * 2) * 0.4, 0]} pose={layer(m.walk(t, 0.35), { neck: [0, Math.sin(t * 2.4) * 0.4, 0] })} expression="sad" blinkSeed={1} />
      <Firefly position={fly(NARJ, p, 0, t, 1)} t={t} glow={0.6} scale={1.3} />
      <Cam pos={[2.4, 6.5, 6]} look={[0, 3, -4]} fov={50} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightForest>
  );
};

// 8 — "It was dark. And it started to storm." : rain sheets in, lightning cracks over the pines
export const F08: React.FC<P> = ({ t, shake }) => {
  const flash = t > 1.2 && t < 1.38 ? 1 : 0;
  const p: V3 = [0, 0, -3.5];
  return (
    <NightForest t={t} storm={prog(t, 0.2, 1.0)} flash={flash} moon={0.3}>
      <C look={NARJ} position={p} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 1), flash || t > 1.2 ? m.cover() : { neck: [-0.4, 0, 0] })} expression="shock" blinkSeed={1} />
      <Firefly position={fly(NARJ, p, 0, t, 1)} t={t} glow={0.4} scale={1.3} />
      <Cam pos={[0, 2.2, 5]} look={[0, 6, -10]} fov={56} shake={shake} />
      <PostFX {...STORM} />
    </NightForest>
  );
};

// 9 — "I couldn't see anything." : he curls up against a tree trunk, his firefly fading out
export const F09: React.FC<P> = ({ t, shake }) => {
  const g = lerp(0.3, 0.03, prog(t, 0, 1.4));
  return (
    <NightForest t={t} storm={1} moon={0.15}>
      <C look={NARJ} position={[1.5, 0, -6]} rotation={[0, -0.3, 0]} pose={layer(m.sit(), { root: [0, -1.9 * NARJ.size, 0] }, m.cover())} expression="sad" blinkSeed={1} />
      <Firefly position={[0.6, 2.4, -5]} t={t} glow={g} scale={1.2} />
      <Cam pos={[-0.5, 3, 0]} look={[1.4, 1.8, -6]} fov={46} shake={shake} />
      <PostFX {...{ ...STORM, exposure: 0.8 }} />
    </NightForest>
  );
};

// 10 — "Then I saw a light. Far away. Getting closer." : a warm light bobbing between the trees, growing
export const F10: React.FC<P> = ({ t, shake }) => {
  const k = prog(t, 0, 3.1);
  const L: V3 = [Math.sin(t * 2.5) * 1.2, 2.6 + Math.abs(Math.sin(t * 5)) * 0.3, lerp(-40, -14, k)];
  return (
    <NightForest t={t} storm={1} moon={0.15}>
      <Firefly position={L} t={t} glow={lerp(0.8, 2, k)} scale={lerp(1.4, 2.4, k)} />
      <C look={NARJ} position={[2.8, 0, -1.2]} rotation={[0, Math.PI, 0]} pose={layer(m.sit(), { root: [0, -1.9 * NARJ.size, 0], neck: [-0.1, 0, 0] })} expression="shock" blinkSeed={1} />
      <Cam pos={[0.6, 2.6, 3.2]} look={[0, 2.6, -20]} fov={46} shake={shake} />
      <PostFX {...STORM} />
    </NightForest>
  );
};

// 11 — "It was my brother. Running through the rain." : the little brother sprints down the path, soaked, firefly blazing
export const F11: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-18, -6, t / 2.5);
  const p: V3 = [0, 0, z];
  return (
    <NightForest t={t} storm={1} moon={0.2}>
      <C look={BROJ} position={p} rotation={[0, 0, 0]} pose={m.run(t, 1.3)} expression="angry" blinkSeed={5} />
      <Firefly position={fly(BROJ, p, 0, t, 3)} t={t} glow={1.6} scale={1.6} />
      <Cam pos={[1.6, 2.4, z + 7]} look={[0, 2.4, z]} fov={48} shake={shake + 0.04} />
      <PostFX {...STORM} />
    </NightForest>
  );
};

// 12 — "And his firefly was glowing brighter than the moon." : the firefly flares into a blazing sun, lighting the whole forest
export const F12: React.FC<P> = ({ t, shake }) => {
  const g = lerp(1.4, 3.2, ease.inOut(prog(t, 0.6, 2.0)));
  const B: V3 = [0, 0, -5];
  return (
    <NightForest t={t} storm={1} moon={0.2}>
      <C look={BROJ} position={B} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), m.raiseR())} expression="grin" blinkSeed={5} />
      <Firefly position={[-0.4, headTopHD(BROJ) + 1.6, -4.8]} t={t} glow={g} scale={lerp(1.8, 3, prog(t, 0.6, 2.0))} light={2.2} />
      <hemisphereLight args={["#fff6b0", "#3a5a2a", (g - 1.4) * 0.5]} />
      <Cam pos={[lerp(1.5, 2.5, t / 2.9), lerp(3, 2.4, t / 2.9), lerp(4, 6, t / 2.9)]} look={[0, 4.2, -5]} fov={52} shake={shake} />
      <PostFX {...{ ...NIGHTP, warm: 0.2 }} />
    </NightForest>
  );
};

// 13 — "He wasn't brave for himself." : he kneels by his big brother and holds out his hand
export const F13: React.FC<P> = ({ t, shake }) => (
  <NightForest t={t} storm={0.7} moon={0.3}>
    <C look={NARJ} position={[1.5, 0, -6]} rotation={[0, -0.6, 0]} pose={layer(m.sit(), { root: [0, -1.9 * NARJ.size, 0], neck: [-0.2, -0.3, 0] })} expression="sad" blinkSeed={1} />
    <C look={BROJ} position={[-0.6, 0, -4.8]} rotation={[0, 2.2, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-1.3, 0, 0] })} expression="smile" blinkSeed={5} />
    <Firefly position={[-0.9, 3.4, -4.4]} t={t} glow={2.2} scale={1.8} light={1.4} />
    <Cam pos={[-3, 3.2, 1]} look={[0.6, 2.4, -5.6]} fov={46} shake={shake} />
    <PostFX {...{ ...NIGHTP, warm: 0.15 }} />
  </NightForest>
);

// 14 — "He was brave for me." : they hug in the rain, both fireflies glowing together
export const F14: React.FC<P> = ({ t, shake }) => (
  <NightForest t={t} storm={0.5} moon={0.3}>
    <C look={NARJ} position={[0.9, 0, -5]} rotation={[0, -Math.PI / 2 + 0.5, 0]} pose={layer(m.kneel(), m.hug())} expression="smile" blinkSeed={1} />
    <C look={BROJ} position={[-0.6, 0, -4.4]} rotation={[0, Math.PI / 2 + 0.5, 0]} pose={m.hug()} expression="smile" blinkSeed={5} />
    <Firefly position={[-0.6 + Math.sin(t * 2) * 0.3, 4.6, -4.6]} t={t} glow={2.2} scale={1.6} light={1.2} />
    <Firefly position={[0.9 + Math.sin(t * 2 + 2) * 0.3, 4.9, -4.8]} t={t} glow={lerp(0.3, 1.8, ease.out(prog(t, 0.5, 1.2)))} scale={1.5} seed={3} light={1.2} />
    <Cam pos={[0.1, lerp(3.8, 4.4, t / 1.9), lerp(3.2, 4.2, t / 1.9)]} look={[0.1, 3.4, -5]} fov={40} shake={shake} />
    <PostFX {...{ ...NIGHTP, warm: 0.25 }} />
  </NightForest>
);

// 15 — CTA : the two brothers walk home down the path, two fireflies lighting the way
export const F15: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-4, -10, t / 1.9);
  const A: V3 = [0.9, 0, z];
  const B: V3 = [-0.8, 0, z];
  return (
    <NightForest t={t} storm={0} moon={0.5}>
      <C look={NARJ} position={A} rotation={[0, Math.PI, 0]} pose={layer(m.walk(t, 0.35), { lShoulder: [-0.4, 0, 0.3] })} expression="smile" blinkSeed={1} />
      <C look={BROJ} position={B} rotation={[0, Math.PI, 0]} pose={layer(m.walk(t + 0.4, 0.4), { rShoulder: [-0.6, 0, -0.3] })} expression="smile" blinkSeed={5} />
      <Firefly position={[0.2, 4.8, z - 0.6]} t={t} glow={2} scale={1.6} light={1.4} />
      <Firefly position={[1.4, 5.6, z - 0.4]} t={t} glow={1.6} scale={1.5} seed={2} light={1.2} />
      <Cam pos={[0.5, 5, z + 9]} look={[0, 3.4, z - 2]} fov={50} shake={shake} />
      <PostFX {...{ ...NIGHTP, warm: 0.15 }} />
    </NightForest>
  );
};
