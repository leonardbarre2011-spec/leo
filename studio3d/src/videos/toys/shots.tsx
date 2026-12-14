// "In this town, lost toys walk home by themselves at night." — 16 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightTown } from "../../engine/sets3";
import { HouseHD } from "../../engine/props3";
import { Bed } from "../../engine/props2";
import { Box } from "../../engine/props";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { NightKidRoom, RedCross, RubberDuck, Teddy, TinyBed, ToyRobot } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long", decal: "none" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#ffd6a5", sleeves: "long", pants: "#ffd6a5", hairColor: "#3b2416" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#6c757d" };

const NIGHTP: PostProps = { bloom: 1.0, threshold: 0.78, warm: -0.05, sat: 0.4, contrast: 0.2, vignette: 0.55, exposure: 0.95 };
const WARM: PostProps = { bloom: 0.9, threshold: 0.82, warm: 0.3, sat: 0.5, contrast: 0.18, vignette: 0.5, exposure: 0.98 };
const DARKP: PostProps = { bloom: 0.9, threshold: 0.78, warm: -0.2, sat: 0.1, contrast: 0.26, vignette: 0.68, exposure: 0.9 };

const TEDDY_C = ["#b07a4a", "#e8b4d0", "#c9a27a", "#8ec5ff", "#f4d35e", "#a0d995"];
const ROBO_C = ["#8fb8d6", "#d6a38f", "#b8d68f", "#c9b8ff"];
const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** One toy of the parade, by index. */
const Toy: React.FC<{ i: number; t: number; position: V3; ry: number; s?: number; bandage?: boolean; still?: boolean }> = ({ i, t, position, ry, s = 1, bandage, still }) => {
  const w = still ? undefined : t + hash(i) * 3;
  const kind = i % 3;
  if (kind === 0) return <Teddy position={position} rotation={[0, ry, 0]} scale={0.9 * s} color={TEDDY_C[i % TEDDY_C.length]} walk={w} bandage={bandage} />;
  if (kind === 1) return <ToyRobot position={position} rotation={[0, ry, 0]} scale={0.85 * s} color={ROBO_C[i % ROBO_C.length]} walk={w} bandage={bandage} />;
  return <RubberDuck position={position} rotation={[0, ry, 0]} scale={1.1 * s} walk={w} />;
};

/** A marching column of toys going toward -z (toward a house door). */
const Parade: React.FC<{ t: number; n: number; z0: number; speed?: number; width?: number; x0?: number }> = ({ t, n, z0, speed = 1.2, width = 3, x0 = 0 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const z = z0 + row * 1.5 - t * speed + hash(i + 2) * 0.6;
      return <Toy key={i} i={i} t={t} position={[x0 + (col - 1.5) * (width / 3) + (hash(i) - 0.5) * 0.5, 0, z]} ry={Math.PI} />;
    })}
  </>
);

const HOME: V3 = [0, 0, -16];
const DOORZ = HOME[2] + 7.6;

// 1 — "In this town, lost toys walk home by themselves at night." : a teddy, a robot and a duck waddle down a moonlit street
export const T01: React.FC<P> = ({ t, shake }) => {
  const z = lerp(3, -1, t / 3.4);
  return (
    <NightTown>
      <Teddy position={[-1.4, 0, z]} rotation={[0, Math.PI, 0]} color="#b07a4a" walk={t} />
      <ToyRobot position={[0.2, 0, z - 0.6]} rotation={[0, Math.PI, 0]} walk={t + 0.3} />
      <RubberDuck position={[1.6, 0, z + 0.3]} rotation={[0, Math.PI, 0]} scale={1.2} walk={t + 0.6} />
      <Cam pos={[lerp(2.5, 1.2, t / 3.4), lerp(1.4, 2.2, t / 3.4), z + 5]} look={[0, 1.6, z - 4]} fov={50} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightTown>
  );
};

// 2 — "My teddy came back last week. Covered in mud." : the narrator opens the door: a muddy teddy waves
export const T02: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={HOME} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
    <C look={{ ...castHD.leo, decal: "none" }} position={[0.8, 0.6, DOORZ - 0.4]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 2), { neck: [0.5, 0, 0] })} expression="shock" blinkSeed={2} />
    <Teddy position={[0.9, 0.6, DOORZ + 1.8]} rotation={[0, Math.PI, 0]} scale={1.3} color="#b07a4a" mud wave={Math.max(0, Math.sin(t * 6))} />
    <Cam pos={[3.4, 3.0, DOORZ + 9.5]} look={[0.8, 2.8, DOORZ + 0.5]} fov={48} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 3 — "My dad's old robot came back after thirty years… and it was still mad at him." : dad at the door, a dusty robot glares red
export const T03: React.FC<P> = ({ t, shake }) => {
  const mad = t > 2.9;
  return (
    <NightTown>
      <HouseHD position={HOME} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
      <C look={DAD} position={[0.8, 0.6, DOORZ - 0.4]} rotation={[0, 0, 0]} pose={mad ? layer(m.idle(t, 7), m.cover()) : layer(m.idle(t, 7), { neck: [0.45, 0, 0], lShoulder: [-1.0, 0, 0.2], rShoulder: [-1.0, 0, -0.2] })} expression={mad ? "shock" : "grin"} blinkSeed={7} />
      <ToyRobot position={[0.9, 0.6, DOORZ + 1.8]} rotation={[0, Math.PI, 0]} scale={1.1} color="#9a8f7a" angry={mad} />
      <Cam pos={[lerp(-2.8, -2, t / 5.7), 3.0, DOORZ + 9.5]} look={[0.8, 3, DOORZ + 0.5]} fov={48} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightTown>
  );
};

// 4 — "But last night, something weird happened." : high, slow, eerie drift over the dark street
export const T04: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={HOME} wall="#ffc8dd" roof="#c9184a" lit={false} garage={false} />
    <Cam pos={[lerp(-6, 4, t / 2.2), 16, 18]} look={[0, 2, -8]} fov={50} shake={shake} />
    <PostFX {...DARKP} />
  </NightTown>
);

// 5 — "Every lost toy in town walked to our house." : a whole parade of toys marching up to the door
export const T05: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={HOME} wall="#ffc8dd" roof="#c9184a" lit={false} garage={false} />
    <Parade t={t} n={44} z0={DOORZ + 2} speed={1.1} width={4.4} x0={0.8} />
    <Cam pos={[lerp(7, 5, t / 2.6), 7, DOORZ + 24]} look={[0.8, 2, DOORZ + 6]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 6 — "Hundreds of them. Teddies. Robots. Rubber ducks." : low tracking past the column: teddies, robots, ducks
export const T06: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    {Array.from({ length: 51 }).map((_, i) => {
      const x = -9 + (i % 17) * 1.05 + (Math.floor(i / 17) % 2) * 0.5;
      const z = Math.floor(i / 17) * -1.3;
      const kind = t < 1.3 ? 0 : t < 1.7 ? 1 : 2;
      const ii = kind + 3 * i;
      return <Toy key={i} i={ii} t={t} position={[x, 0, z]} ry={-Math.PI / 2 + 0.3} />;
    })}
    <Cam pos={[lerp(-6, 6, t / 2.8), 1.3, 5.5]} look={[lerp(-6, 6, t / 2.8), 1.1, -1]} fov={48} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 7 — "And they all went into my little brother's room." : toys file in through the bedroom door
export const T07: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.5} bed={false} door={0.9} hall={0.7}>
    <RaisedBed />
    {Array.from({ length: 12 }).map((_, i) => {
      const u = t * 1.6 - i * 0.25;
      if (u < 0) return null;
      const x = lerp(9.6, -3, Math.min(1, u / 4.5));
      return <Toy key={i} i={i} t={t} s={1.3} position={[x, 0, 2 - (i % 3) * 1.2 + Math.min(1, u / 4.5) * -4]} ry={-Math.PI / 2 - 0.4} />;
    })}
    <Cam pos={[1.5, 3.2, 8]} look={[5.5, 1.4, 0]} fov={54} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

const BED: V3 = [-5, 2.4, -4.6];
/** Bed raised on tall legs so the brother fits underneath (the "under the bed" hospital). */
const RaisedBed: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group>
    <Bed position={BED} quilt={["#ffb703", "#ffd6a5"]} blanket={0.9} />
    {[[-2, -3.7], [2, -3.7], [-2, 3.7], [2, 3.7]].map(([x, z], i) => (
      <Box key={i} size={[0.3, BED[1] + 0.5, 0.3]} color="#8a5a2e" position={[BED[0] + x, (BED[1] + 0.5) / 2, BED[2] + z]} />
    ))}
    {glow > 0.01 && (
      <>
        <pointLight position={[BED[0], 1.6, BED[2] - 1.5]} color="#ffbf69" intensity={16 * glow} distance={9} decay={2} />
        <mesh position={[BED[0], 0.03, BED[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.2, 32]} />
          <meshBasicMaterial color="#ffcf8a" transparent opacity={0.22 * glow} toneMapped={false} depthWrite={false} />
        </mesh>
      </>
    )}
  </group>
);

// 8 — "At midnight, I opened his door." : from inside: the door swings open, the narrator peeks in
export const T08: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.5} bed={false} door={ease.inOut(prog(t, 0.1, 1.2)) * 0.9} hall={0.25}>
    <RaisedBed glow={0.3} />
    <C look={NAR} position={[9.3, 0, 2.4]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.idle(t, 2), { torso: [0.15, 0, 0] })} expression="neutral" blinkSeed={2} />
    <Cam pos={[2, 4.4, 5]} look={[9, 3.6, 2.2]} fov={48} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

// 9 — "Nobody. Just a light… under his bed." : the empty room; a warm glow pulses under the bed
export const T09: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.4} bed={false} door={0.9} hall={0.5}>
    <RaisedBed glow={t > 0.65 ? 0.7 + Math.sin(t * 4) * 0.2 : 0.15} />
    <Cam pos={[lerp(3, 2, t / 2.2), 4.2, 6]} look={[-4.5, 1.6, -4.6]} fov={48} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

// 10 — "So I looked." : the narrator gets down on the floor and peeks under the bed
export const T10: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 0.9));
  return (
    <NightKidRoom lamp={0} moon={0.4} bed={false} door={0.9} hall={0.5}>
      <RaisedBed glow={0.8} />
      <C look={NAR} position={[-1.4, 0, -4.2]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.idle(t, 2), { root: [0, -1.4 * k, 0], torso: [0.9 * k, 0, 0], lHip: [-1.5 * k, 0, 0], rHip: [-1.5 * k, 0, 0], neck: [-0.7 * k, 0, 0] })} expression="shock" blinkSeed={2} />
      <Cam pos={[1.5, 1.6, 2.5]} look={[-3.5, 1.6, -4.4]} fov={50} shake={shake} />
      <PostFX {...WARM} />
    </NightKidRoom>
  );
};

/** The tiny under-bed toy hospital. */
const Hospital: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <TinyBed position={[BED[0] - 1.2, 0, BED[2] - 1.8]} rotation={[0, 0.3, 0]} scale={1.1} />
    <Teddy position={[BED[0] - 1.2, 0.48, BED[2] - 1.6]} rotation={[-1.2, 0.3, 0]} scale={0.55} color="#e8b4d0" bandage />
    <TinyBed position={[BED[0] + 1.3, 0, BED[2] - 1.9]} rotation={[0, -0.3, 0]} scale={1.1} />
    <ToyRobot position={[BED[0] + 1.3, 0.48, BED[2] - 1.7]} rotation={[-1.2, -0.3, 0]} scale={0.5} color="#c9b8ff" bandage />
    <TinyBed position={[BED[0] + 1.5, 0, BED[2] + 1.2]} rotation={[0, -0.9, 0]} scale={1.1} />
    <RubberDuck position={[BED[0] + 1.5, 0.48, BED[2] + 1.2]} scale={0.7} />
    <RedCross position={[BED[0], 1.9, BED[2] - 3.4]} scale={0.9} glow={1 + Math.sin(t * 3) * 0.15} />
    {/* fairy-light string under the bed slats */}
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh key={i} position={[BED[0] - 2 + (i % 7) * 0.66, 2.55 - Math.sin(((i % 7) / 6) * Math.PI) * 0.18, BED[2] - 2.5 + Math.floor(i / 7) * 4]}>
        <sphereGeometry args={[0.06, 8, 6]} />
        <meshBasicMaterial color={["#ffcf7a", "#ff9fd0", "#9fe8ff"][i % 3]} toneMapped={false} />
      </mesh>
    ))}
    {/* waiting line of toys */}
    {Array.from({ length: 6 }).map((_, i) => (
      <Toy key={i} i={i + 1} t={t} position={[BED[0] + 5.2 + i * 0.9, 0, BED[2] + 2.0 - i * 0.5]} ry={-Math.PI / 2 - 0.3} still bandage={i % 2 === 0} />
    ))}
  </group>
);
const STITCH = (t: number): R6Pose => layer(m.sit(), { root: [0, -1.06, 0], lShoulder: [-1.2, 0, 0.3], rShoulder: [-1.2 + Math.sin(t * 9) * 0.25, 0, -0.3], neck: [0.35, 0, 0] });

// 11 — "And under his bed… there was a tiny hospital." : floor-level reveal of the glowing toy hospital
export const T11: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.4));
  return (
    <NightKidRoom lamp={0} moon={0.3} bed={false}>
      <RaisedBed glow={1} />
      <Hospital t={t} />
      <C look={BRO} position={[BED[0], 0, BED[2] + 0.4]} rotation={[0, 0.7, 0]} pose={STITCH(t)} expression="smile" blinkSeed={5} holdR={<Teddy scale={0.4} color="#c9a27a" rotation={[0, Math.PI, 0]} />} />
      <Cam pos={[lerp(3.2, 1.2, k), lerp(1.8, 1.4, k), lerp(3, 1.6, k)]} look={[BED[0] + 0.4, 1.1, BED[2] - 0.6]} fov={56} shake={shake} />
      <PostFX {...WARM} />
    </NightKidRoom>
  );
};

// 12 — "With tiny beds. And tiny bandages." : close on a bandaged teddy in a tiny bed, then a robot with a plaster
export const T12: React.FC<P> = ({ t, shake }) => {
  const first = t < 0.8;
  const target: V3 = first ? [BED[0] - 1.2, 0.7, BED[2] - 1.6] : [BED[0] + 1.3, 0.7, BED[2] - 1.7];
  return (
    <NightKidRoom lamp={0} moon={0.3} bed={false}>
      <RaisedBed glow={1} />
      <Hospital t={t} />
      <Cam pos={[target[0] + 0.5, 1.6, target[2] + 2.2]} look={target} fov={42} shake={shake} />
      <PostFX {...WARM} />
    </NightKidRoom>
  );
};

// 13 — "My brother was fixing every toy that nobody wanted anymore." : the brother sews a teddy, a queue of toys waits
export const T13: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} bed={false}>
    <RaisedBed glow={1} />
    <Hospital t={t} />
    <C look={BRO} position={[BED[0], 0, BED[2] + 0.4]} rotation={[0, 0.7, 0]} pose={STITCH(t)} expression="smile" blinkSeed={5} holdR={<Teddy scale={0.4} color="#c9a27a" rotation={[0, Math.PI, 0]} />} />
    <Cam pos={[lerp(-0.8, 0, t / 3.9), 1.9, 2.4]} look={[BED[0] + 1.6, 1.2, BED[2] + 0.6]} fov={52} shake={shake} />
    <PostFX {...WARM} />
  </NightKidRoom>
);

// 14 — "He looked at me and whispered:" : the brother turns and puts a finger to his lips
export const T14: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 0.8));
  return (
    <NightKidRoom lamp={0} moon={0.3} bed={false}>
      <RaisedBed glow={1} />
      <Hospital t={t} />
      <C look={BRO} position={[BED[0], 0, BED[2] + 0.4]} rotation={[0, lerp(0.7, 1.35, k), 0]} pose={layer(m.sit(), { root: [0, -1.06, 0], lShoulder: [-1.2, 0, 0.3], rShoulder: [lerp(-1.2, -2.2, k), 0, lerp(-0.3, 0.35, k)], neck: [lerp(0.35, 0, k), 0, 0] })} expression="smile" blinkSeed={5} />
      <Cam pos={[BED[0] + 3, 1.6, BED[2] + 1.6]} look={[BED[0], 1.5, BED[2] + 0.4]} fov={42} shake={shake} />
      <PostFX {...WARM} />
    </NightKidRoom>
  );
};

// 15 — "Shh. They just want someone to love them again." : the toys gather and hug the brother
export const T15: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} bed={false}>
    <RaisedBed glow={1.1} />
    <Hospital t={t} />
    <C look={BRO} position={[BED[0], 0, BED[2] + 0.4]} rotation={[0, 1.2, 0]} pose={layer(m.sit(), { root: [0, -1.06, 0], lShoulder: [-1.4, 0, 0.6], rShoulder: [-1.4, 0, -0.6] })} expression="smile" blinkSeed={5} />
    {[0, 1, 2, 3].map((i) => (
      <Toy key={i} i={i} t={t} position={[BED[0] + 1.2 + (i % 2) * 0.8, 0, BED[2] + 0.4 + (i - 1.5) * 0.7]} ry={-Math.PI / 2} still />
    ))}
    <Cam pos={[BED[0] + 4.4, lerp(1.7, 2.1, t / 3), BED[2] + 2.4]} look={[BED[0] + 0.6, 1.3, BED[2] + 0.2]} fov={46} shake={shake} />
    <PostFX {...WARM} />
  </NightKidRoom>
);

// 16 — CTA : pull back from under the bed, the room glowing warm
export const T16: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.3} bed={false}>
    <RaisedBed glow={1.1} />
    <Hospital t={t} />
    <C look={BRO} position={[BED[0], 0, BED[2] + 0.4]} rotation={[0, 0.7, 0]} pose={STITCH(t)} expression="smile" blinkSeed={5} />
    <Cam pos={[lerp(2, 3, t / 1.8), lerp(2.4, 4, t / 1.8), lerp(4, 7, t / 1.8)]} look={[BED[0] + 1, 1.6, BED[2]]} fov={50} shake={shake} />
    <PostFX {...WARM} />
  </NightKidRoom>
);
