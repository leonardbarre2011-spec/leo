// "In this town, the moon follows the saddest kid home." — 17 shots.
import React from "react";

import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom } from "../../engine/sets4";
import { NightTown } from "../../engine/sets3";
import { Tree } from "../../engine/props";
import { Puppy } from "../../engine/props4";
import { Pancakes } from "../../engine/props9";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { CuteMoon, NightHill, NightKidRoom } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#7b6cff", sleeves: "long", pants: "#2b2d52", hairColor: "#3b2416" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#e63946" };
const LILY: LookHD = { ...castHD.promGirl, shirt: "#ffb3c6" };

const NIGHTP: PostProps = { bloom: 1.0, threshold: 0.78, warm: -0.05, sat: 0.4, contrast: 0.2, vignette: 0.55, exposure: 0.95 };
const MOONP: PostProps = { bloom: 1.15, threshold: 0.72, warm: 0.1, sat: 0.45, contrast: 0.18, vignette: 0.5, exposure: 0.95 };
const DAYP: PostProps = { bloom: 0.7, threshold: 0.92, warm: 0.25, sat: 0.45, contrast: 0.2, vignette: 0.38, exposure: 0.85 };

const sitPose = (size: number, extra: R6Pose = {}): R6Pose => layer(m.sit(), { root: [0, -1.9 * size, 0] }, extra);
const sad = (t: number, s = 0) => layer(m.walk(t, 0.35), { neck: [0.45, 0, 0] }, s ? {} : {});

/** A sad kid walking home toward the camera, followed by the moon. */
const WalkHome: React.FC<{ t: number; look: LookHD; extra?: React.ReactNode; moonR?: number; expr?: "sad" | "neutral" }> = ({ t, look, extra, moonR = 2.4, expr = "sad" }) => {
  const z = lerp(-6, 2, t / 3.5);
  return (
    <NightTown>
      <C look={look} position={[0.5, 0, z]} rotation={[0, 0, 0]} pose={sad(t)} expression={expr} blinkSeed={3} />
      <CuteMoon position={[0.2 + Math.sin(t * 1.2) * 0.4, 7.2 + Math.sin(t * 2) * 0.25, z - 5]} radius={moonR} />
      {extra}
      <Cam pos={[3.2, 3, z + 10]} look={[0.4, 4.6, z - 2]} fov={50} />
      <PostFX {...MOONP} />
    </NightTown>
  );
};

// 1 — "In this town, the moon follows the saddest kid home." : crane down a night street, a kid trailed by a little moon
export const M01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.9));
  const z = lerp(-8, -2, t / 2.9);
  return (
    <NightTown>
      <C look={castHD.nerd} position={[0.5, 0, z]} rotation={[0, 0, 0]} pose={sad(t)} expression="sad" blinkSeed={3} />
      <CuteMoon position={[0.2, 7 + Math.sin(t * 2) * 0.3, z - 5]} radius={2.4} />
      <Cam pos={[lerp(-6, 3, k), lerp(22, 4, k), z + lerp(22, 11, k)]} look={[0.4, lerp(4, 5, k), z - 3]} fov={50} shake={shake} />
      <PostFX {...MOONP} />
    </NightTown>
  );
};

// 2 — "Last week, it followed Lily. Her goldfish died." : Lily carries an empty fishbowl
export const M02: React.FC<P> = ({ t }) => (
  <WalkHome
    t={t}
    look={LILY}
    extra={
      <mesh position={[0.5, 2.6, lerp(-6, 2, t / 3.5) + 0.9]}>
        <sphereGeometry args={[0.55, 20, 16]} />
        <meshPhysicalMaterial color="#cfefff" transparent opacity={0.35} roughness={0.05} clearcoat={1} />
      </mesh>
    }
  />
);

// 3 — "Before that, it followed my dad… because his team lost." : dad in a jersey with a drooping foam finger
export const M03: React.FC<P> = ({ t }) => {
  const k = prog(t, 1.6, 2.6);
  return (
    <WalkHome
      t={t}
      look={DAD}
      moonR={2.8}
      extra={
        <group position={[-0.7, 3.4 - k * 0.8, lerp(-6, 2, t / 3.5) + 0.6]} rotation={[0, 0, 0.3 + k * 1.2]}>
          <mesh>
            <boxGeometry args={[0.5, 1.4, 0.15]} />
            <meshStandardMaterial color="#ffd23f" roughness={0.7} />
          </mesh>
          <mesh position={[0.08, 0.95, 0]}>
            <boxGeometry args={[0.18, 0.6, 0.15]} />
            <meshStandardMaterial color="#ffd23f" roughness={0.7} />
          </mesh>
        </group>
      }
    />
  );
};

// 4 — "But tonight, it followed my little brother." : the moon drifts down behind the brother, bigger than ever
export const M04: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-4, 0, t / 2.3);
  const k = ease.out(prog(t, 1.2, 2.2));
  return (
    <NightTown>
      <C look={BRO} position={[0.5, 0, z]} rotation={[0, 0, 0]} pose={sad(t)} expression="sad" blinkSeed={5} />
      <CuteMoon position={[0.4, lerp(14, 6.2, k), z - lerp(14, 5, k)]} radius={lerp(3, 3.4, k)} />
      <Cam pos={[1.6, 1.8, z + 7.5]} look={[0.5, 4.2, z - 3]} fov={54} shake={shake} />
      <PostFX {...MOONP} />
    </NightTown>
  );
};

// 5 — "And it never stopped. Every night. For a whole month." : the moon pressed against his bedroom window
export const M05: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.15} moon={0.6} quilt={["#7b6cff", "#b8b0ff"]}>
    <C look={BRO} position={[-5, 2.3, -6.2]} rotation={[-1.4, 0, 0]} pose={{}} expression="sad" blinkSeed={5} />
    <CuteMoon position={[1.6, 5.2, -7.4]} radius={1.6} light={0.8} />
    <Cam pos={[lerp(-3.4, -2.6, t / 2.9), 6.4, 4.5]} look={[-1.6, 3.4, -6.5]} fov={56} shake={shake} />
    <PostFX {...MOONP} />
  </NightKidRoom>
);

// 6 — "Mom made him pancakes. Dad bought him a puppy." : mom and dad try, the brother stays sad
export const M06: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={1}>
    <C look={BRO} position={[1.6, 0, -3.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), { neck: [0.4, 0, 0] })} expression="sad" blinkSeed={5} />
    <C look={MOM} position={[-1.8, 0, -2.4]} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 2), m.holdOut())} expression="smile" blinkSeed={2} />
    <Pancakes position={[-0.6, 3.2, -1.6]} scale={0.8} />
    <C look={DAD} position={[4.8, 0, -2]} rotation={[0, -0.7, 0]} pose={layer(m.idle(t, 7), m.holdOut())} expression="grin" blinkSeed={7} />
    {t > 1.2 && <Puppy position={[3.3, 0, -1.3]} rotation={[0, -0.9, 0]} t={t} wag={1} />}
    <CuteMoon position={[6.5, 6.4, -12.4]} radius={1.6} light={0.4} />
    <Cam pos={[lerp(1.2, 1.8, t / 2.8), 5, 9]} look={[1.4, 3.6, -3]} fov={52} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightLivingRoom>
);

// 7 — "Nothing worked. The moon kept following him." : broad daylight, the moon still hangs behind him on the way to school
export const M07: React.FC<P> = ({ t, shake }) => {
  const x = lerp(-6, 2, t / 2.6);
  return (
    <CandyTown>
      <C look={BRO} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} pose={sad(t)} expression="sad" blinkSeed={5} />
      <C look={NAR} position={[x - 2.6, 0, -0.8]} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t, 0.4)} expression="neutral" blinkSeed={2} />
      <CuteMoon position={[x - 3.4, 7.2 + Math.sin(t * 2) * 0.3, -2.5]} radius={2.2} light={0} />
      <Cam pos={[x + 0.5, 3.6, 13]} look={[x - 0.8, 4.6, -1]} fov={50} shake={shake} />
      <PostFX {...DAYP} />
    </CandyTown>
  );
};

// 8 — "So one night, I followed them both." : the narrator sneaks behind a tree, brother and moon ahead
export const M08: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-4, -10, t / 2.1);
  return (
    <NightTown>
      <C look={BRO} position={[1.5, 0, z]} rotation={[0, Math.PI, 0]} pose={m.walk(t, 0.4)} expression="sad" blinkSeed={5} />
      <CuteMoon position={[1.2, 6.8, z - 2]} radius={2.0} />
      <Tree position={[-5.5, 0, 0.5]} seed={4} />
      <C look={NAR} position={[-2.9, 0, 3.4]} rotation={[0, Math.PI - 0.5, 0]} pose={layer(m.idle(t, 2), { torso: [0.25, 0, 0] })} expression="neutral" blinkSeed={2} />
      <Cam pos={[-8.5, 3.6, 7]} look={[0, 3.4, -4]} fov={54} shake={shake} />
      <PostFX {...MOONP} />
    </NightTown>
  );
};

// 9 — "He climbed all the way up the big hill." : wide: tiny brother climbing the hill, the moon over his shoulder
export const M09: React.FC<P> = ({ t, shake }) => {
  const z = lerp(14, 4, t / 2.2);
  const y = -((z * z) / 120);
  return (
    <NightHill t={t}>
      <C look={BRO} position={[1, y, z]} rotation={[0, Math.PI, 0]} pose={m.walk(t, 0.4)} expression="sad" blinkSeed={5} />
      <CuteMoon position={[3, 9, z - 6]} radius={2.4} />
      <Cam pos={[-6, 2, 26]} look={[1, 3, 0]} fov={48} shake={shake} />
      <PostFX {...MOONP} />
    </NightHill>
  );
};

// 10 — "He sat down on the grass…" : brother sits on the hilltop, town lights far below
export const M10: React.FC<P> = ({ t, shake }) => (
  <NightHill t={t}>
    <C look={BRO} position={[0, 0, 0]} rotation={[0, Math.PI, 0]} pose={sitPose(BRO.size, { neck: [0.3, 0, 0] })} expression="sad" blinkSeed={5} />
    <CuteMoon position={[2.5, 8.5, -4]} radius={2.4} />
    <Cam pos={[lerp(1.5, 0.5, t / 1.6), 2.2, 6]} look={[0, 2, -8]} fov={50} shake={shake} />
    <PostFX {...MOONP} />
  </NightHill>
);

// 11 — "and the moon came down, and sat right next to him." : the moon lowers itself onto the grass beside him
export const M11: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.8));
  return (
    <NightHill t={t}>
      <C look={BRO} position={[0, 0, 0]} rotation={[0, 0, 0]} pose={sitPose(BRO.size, { neck: [-0.3 * k, -0.4 * k, 0] })} expression={k > 0.8 ? "shock" : "sad"} blinkSeed={5} />
      <CuteMoon position={[lerp(4, 3.1, k), lerp(11, 2.05, k), lerp(-6, -0.4, k)]} radius={lerp(2.4, 2.0, k)} />
      <Cam pos={[1.6, 2.4, 9.5]} look={[1.4, 2.6, -1]} fov={50} shake={shake} />
      <PostFX {...MOONP} />
    </NightHill>
  );
};

// 12 — "That's when I understood." : the narrator behind the hilltop tree, lit by moonlight
export const M12: React.FC<P> = ({ t, shake }) => (
  <NightHill t={t}>
    <C look={NAR} position={[-4.2, -0.15, -0.4]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 2), { neck: [0.05, 0.3, 0] })} expression="shock" blinkSeed={2} />
    <CuteMoon position={[3.1, 2.05, -0.4]} radius={2} light={1.2} />
    <Cam pos={[lerp(-1.6, -1.2, t / 1.6), 4.4, 4.2]} look={[-4, 4, -0.5]} fov={42} shake={shake} />
    <PostFX {...MOONP} />
  </NightHill>
);

// 13 — "The moon wasn't following my brother." : close on the moon's sad face, the boy beside it
export const M13: React.FC<P> = ({ t, shake }) => (
  <NightHill t={t}>
    <C look={BRO} position={[0, 0, 0]} rotation={[0, 0.5, 0]} pose={sitPose(BRO.size, { neck: [-0.2, 0.3, 0] })} expression="sad" blinkSeed={5} />
    <CuteMoon position={[3.1, 2.05, -0.4]} radius={2} />
    <Cam pos={[lerp(2.4, 2.0, t / 2), 2.4, 6.4]} look={[2.4, 2.2, -0.4]} fov={46} shake={shake} />
    <PostFX {...MOONP} />
  </NightHill>
);

// 14 — "He was keeping it company." : the boy leans his head on the moon; the moon smiles
export const M14: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 0.6));
  return (
    <NightHill t={t}>
      <C look={BRO} position={[0.4, 0, 0]} rotation={[0, 0.3, 0]} pose={sitPose(BRO.size, { neck: [0, 0, -0.4 * k], torso: [0, 0, -0.2 * k], rShoulder: [-1.2 * k, 0, 0] })} expression="smile" blinkSeed={5} />
      <CuteMoon position={[3.0, 2.05, -0.4]} radius={2} happy={t > 0.65 ? 1 : 0} glow={t > 0.65 ? 1.3 : 1} />
      <Cam pos={[1.6, 2.6, 6.8]} look={[1.6, 2.3, -0.4]} fov={46} shake={shake} />
      <PostFX {...MOONP} />
    </NightHill>
  );
};

// 15 — "Because the saddest one in this town…" : slow pull back: two small silhouettes over the town lights
export const M15: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.2));
  return (
    <NightHill t={t}>
      <C look={BRO} position={[0.4, 0, 0]} rotation={[0, Math.PI, 0]} pose={sitPose(BRO.size)} expression="smile" blinkSeed={5} />
      <CuteMoon position={[3.0, 2.05, -0.4]} radius={2} />
      <Cam pos={[lerp(1, 4, k), lerp(3, 7, k), lerp(8, 20, k)]} look={[1.5, lerp(2, -6, k), -20]} fov={50} shake={shake} />
      <PostFX {...MOONP} />
    </NightHill>
  );
};

// 16 — "was the moon." : tight on the moon's face: a tear, then it smiles and glows
export const M16: React.FC<P> = ({ t, shake }) => (
  <NightHill t={t}>
    <CuteMoon position={[3.0, 2.05, -0.4]} radius={2} happy={t > 0.3 ? 1 : 0} glow={t > 0.3 ? 1.4 : 1} />
    <C look={BRO} position={[0.4, 0, 0]} rotation={[0, 0.3, 0]} pose={sitPose(BRO.size, { neck: [0, 0, -0.4], torso: [0, 0, -0.2] })} expression="smile" blinkSeed={5} />
    <Cam pos={[3.0, 2.2, lerp(5.2, 4.6, t / 1.5)]} look={[3.0, 2.1, -0.4]} fov={44} shake={shake} />
    <PostFX {...MOONP} />
  </NightHill>
);

// 17 — CTA : wide, the boy and the moon sitting together under the stars
export const M17: React.FC<P> = ({ t, shake }) => (
  <NightHill t={t}>
    <C look={BRO} position={[0.4, 0, 0]} rotation={[0, 0.3, 0]} pose={sitPose(BRO.size, { neck: [0, 0, -0.4], torso: [0, 0, -0.2] })} expression="smile" blinkSeed={5} />
    <CuteMoon position={[3.0, 2.05, -0.4]} radius={2} happy={1} glow={1.2} />
    <Cam pos={[1.6, lerp(3, 5, t / 2), 13]} look={[1.6, 4.5, -2]} fov={50} shake={shake} />
    <PostFX {...MOONP} />
  </NightHill>
);

