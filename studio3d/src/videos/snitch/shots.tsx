// "My son can talk to animals… problem is, they ALL snitch" – shot list (CharacterHD, 21 shots).
// Animal mouths follow the VO envelope during their own lines (dog, cat, parrot, pigeon).
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Backyard, Driveway, HomeKitchen, LivingRoomHD } from "../../engine/sets3";
import { Outdoor } from "../../engine/sets";
import { Tree } from "../../engine/props";
import { CarHD } from "../../engine/props3";
import { Puppy } from "../../engine/props4";
import { Debris } from "../../engine/props6";
import { Bench, Bread, Cat, Parrot, Perch, PhoneVideo, Pigeon, Sandwich, Squirrel } from "../../engine/props8";
import { Dust } from "../../engine/fx2";
import { grassTex, woodTex } from "../../engine/textures";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const KID: LookHD = { ...castHD.leo, shirt: "#f77f00", decal: "none", hairColor: "#5a3416" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
/** yaw so that something facing +z looks from a to b */
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const mixYaw = (a: number, b: number, k: number) => a + (b - a) * k;

/* ------------------------------ backyard menagerie ------------------------------ */
const KP: V3 = [0, 0, 0];
const DOGP: V3 = [-2.7, 0, 1.7];
const CATP: V3 = [2.5, 1.2, 1.9];
const PERCHP: V3 = [3.9, 0, -1.4];
const PARP: V3 = [3.9, 4.15 * 0.85, -1.4];
const PIGS: V3[] = [
  [-1.1, 0, 3.3],
  [0.3, 0, 3.8],
  [1.3, 0, 3.2],
];
const SQP: V3 = [-4.6, 0, 3.0];
const KIDHEAD: V3 = [0, 3.6, 0];

const Crate: React.FC<{ position: V3 }> = ({ position }) => (
  <mesh position={[position[0], position[1] + 0.6, position[2]]} castShadow receiveShadow>
    <boxGeometry args={[1.8, 1.2, 1.6]} />
    <meshStandardMaterial map={woodTex("#b07a45", [1, 1])} roughness={0.7} />
  </mesh>
);

/** turn: 0 = everyone looks at the kid, 1 = everyone stares at the camera */
const Menagerie: React.FC<{ t: number; turn?: number; talk?: number; parrotFlap?: number; catPaw?: number; lean?: number; kid?: React.ReactNode }> = ({ t, turn = 0, talk = 0, parrotFlap = 0, catPaw = 0, lean = 0, kid }) => {
  const y = (p: V3) => mixYaw(yawTo(p, KIDHEAD), 0, turn);
  const fw = (p: V3): V3 => [p[0] * (1 - lean * 0.08), p[1], p[2] + lean * 0.6];
  return (
    <Backyard>
      {kid}
      <Puppy position={fw(DOGP)} rotation={[0, y(DOGP), 0]} scale={1.3} t={t} wag={1} talk={talk} />
      <Crate position={[CATP[0], 0, CATP[2]]} />
      <Cat position={fw(CATP)} rotation={[0, y(CATP), 0]} scale={1.6} t={t} paw={catPaw} />
      <Perch position={PERCHP} scale={0.85} />
      <Parrot position={fw(PARP)} rotation={[0, y(PARP), 0]} scale={1.6} t={t} flap={parrotFlap} />
      {PIGS.map((p, i) => (
        <Pigeon key={i} position={fw(p)} rotation={[0, y(p), 0]} scale={2} t={t} seed={i} peck={turn > 0.5 ? 0 : 0.6} />
      ))}
      <Squirrel position={fw(SQP)} rotation={[0, y(SQP), 0]} scale={2.3} t={t} arms={turn > 0.5 ? 0 : 0.4} />
    </Backyard>
  );
};

// 1 — "My son can talk to animals." : HOOK – kid and dog mid-conversation, nose to nose
export const S01: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <>
    <Menagerie
      t={t}
      talk={mouthAt(frame) * 0.8}
      kid={<C look={KID} position={KP} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 1), m.kneel(), { neck: [0.25 + Math.sin(t * 9) * 0.08, 0, 0], rShoulder: [-1.1, 0, -0.2] })} expression="grin" mouth={0.3 + Math.sin(t * 14) * 0.2} blinkSeed={1} />}
    />
    <Cam pos={[lerp(-0.6, -1.0, t / 0.83), 2.6, lerp(5.6, 5.0, t / 0.83)]} look={[-1.4, 2.0, 0.8]} fov={44} shake={shake} />
  </>
);

// 2 — "...animals" : pull back reveals the whole crew around him
export const S02: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0, 0.89));
  return (
    <>
      <Menagerie t={t} parrotFlap={0.3} kid={<C look={KID} position={KP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), blend({}, m.armsUp(), prog(t, 0, 0.3)))} expression="grin" blinkSeed={1} />} />
      <Cam pos={[lerp(0.5, 0, k), lerp(4.2, 6.2, k), lerp(9, 15.5, k)]} look={[0, 2.4, 0.8]} fov={46} shake={shake} />
    </>
  );
};

// 3 — "Problem is... they all" : heads turn slowly toward the camera (dad's POV)
export const S03: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0.1, 0.7));
  return (
    <>
      <Menagerie t={t} turn={turn} kid={<C look={KID} position={KP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" blinkSeed={1} />} />
      <Cam pos={[0, lerp(4.4, 4.0, t / 0.77), lerp(12, 10.5, t / 0.77)]} look={[0, 2.4, 1]} fov={44} shake={shake} />
    </>
  );
};

// 4 — "snitch." (boom t=0.45) : snap zoom into the staring row
export const S04: React.FC<ShotProps> = ({ t, shake }) => {
  const snap = ease.out(prog(t, 0.42, 0.55));
  return (
    <>
      <Menagerie t={t} turn={1} lean={snap} parrotFlap={snap * 0.2} kid={<C look={KID} position={KP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), m.cover())} expression="shock" blinkSeed={1} />} />
      <Cam pos={[lerp(0, 0.8, snap), lerp(4.0, 3.2, snap), lerp(10.5, 6.6, snap)]} look={[lerp(0, 0.8, snap), lerp(2.4, 2.4, snap), 1.5]} fov={lerp(44, 50, snap)} shake={shake} />
    </>
  );
};

/* ------------------------------ kitchen: the dog ------------------------------ */
const KDOG: V3 = [1.6, 0, 2.9];
const KDAD: V3 = [3.6, 0, 1.4];
const KKID: V3 = [-2.6, 0, 2.2];

// 5 — "He ate your sandwich." : the dog talks, low close-up, empty plate on the table
export const S05: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <Sandwich position={[0.9, 2.62, 1.1]} bitten={1} />
    <Puppy position={KDOG} rotation={[0, 0.25, 0]} scale={1.35} t={t} wag={0.4} talk={mouthAt(frame)} />
    <Cam pos={[lerp(2.4, 2.25, t / 0.58), 2.5, lerp(7.4, 7.0, t / 0.58)]} look={[1.8, 2.0, 3.0]} fov={40} shake={shake} />
  </HomeKitchen>
);

// 6 — "...sandwich" : dad turns, furious; kid caught holding the last bite
export const S06: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = ease.out(prog(t, 0, 0.3));
  return (
    <HomeKitchen jar={false}>
      <Sandwich position={[0.9, 2.62, 1.1]} bitten={1} />
      <Puppy position={KDOG} rotation={[0, -0.9, 0]} scale={1.35} t={t} wag={1} talk={mouthAt(frame) * 0.6} />
      <C look={DAD} position={KDAD} rotation={[0, mixYaw(0, -1.2, k), 0]} pose={layer(m.idle(t, 4), blend({}, m.pointCam(), k))} expression="angry" blinkSeed={4} />
      <C look={KID} position={KKID} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 1), m.nervous(), { rShoulder: [-1.4, 0.3, 0] })} expression="shock" holdR={<Sandwich position={[0, -0.1, 0.3]} rotation={[1.4, 0, 0]} bitten={0.75} plate={false} scale={0.7} />} blinkSeed={1} />
      <Cam pos={[lerp(0.7, 0.4, t / 1.04), 4.6, lerp(12, 11, t / 1.04)]} look={[0.4, 3.0, 1.8]} fov={42} shake={shake} />
    </HomeKitchen>
  );
};

/* ------------------------------ living room: cat + parrot ------------------------------ */
const LCAT: V3 = [4.4, 1.85, -6.9];
const LMOM: V3 = [1.6, 0, -4.4];
const LPERCH: V3 = [-4.2, 0, -5.4];
const LPAR: V3 = [-4.2, 4.15 * 0.9, -5.4];

// 7 — "He skipped school." : the cat, judging, on the sofa
export const S07: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <LivingRoomHD sign={false}>
    <Cat position={LCAT} rotation={[0, -0.25, 0]} scale={1.7} t={t} talk={mouthAt(frame)} />
    <Cam pos={[lerp(3.2, 3.4, t / 0.76), 3.5, lerp(-2.0, -2.4, t / 0.76)]} look={[4.3, 2.9, -6.9]} fov={38} shake={shake} />
  </LivingRoomHD>
);

// 8 — "Twice." : cat raises a paw; mom in front, mouth open
export const S08: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const paw = ease.out(prog(t, 0.05, 0.3));
  return (
    <LivingRoomHD sign={false}>
      <Cat position={LCAT} rotation={[0, -0.35, 0]} scale={1.7} t={t} paw={paw} talk={mouthAt(frame)} />
      <C look={MOM} position={LMOM} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 2), blend({}, m.cover(), prog(t, 0.4, 0.7)))} expression="shock" blinkSeed={2} />
      <Cam pos={[lerp(2.6, 2.8, t / 1.29), 4.4, lerp(3.6, 3.0, t / 1.29)]} look={[2.8, 3.3, -5.4]} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

const ParrotSet: React.FC<{ t: number; talk: number; flap: number; children?: React.ReactNode; muffle?: number }> = ({ t, talk, flap, children }) => (
  <LivingRoomHD sign={false}>
    <Perch position={LPERCH} scale={0.9} />
    <Parrot position={LPAR} rotation={[0, 0.35, 0]} scale={1.7} t={t} talk={talk} flap={flap} />
    {children}
  </LivingRoomHD>
);

// 9 — "He has a girlfriend!" : parrot flapping and squawking; kid sprints in the back
export const S09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <ParrotSet t={t} talk={mouthAt(frame)} flap={0.8}>
    <C look={KID} position={[lerp(4, 0, t / 0.91), 0, -7.6]} rotation={[0, -1.4, 0]} pose={layer(m.run(t, 1.4), { neck: [0, 0.6, 0] })} expression="shock" blinkSeed={1} />
    <Cam pos={[lerp(-2.4, -2.7, t / 0.91), 5.0, -0.4]} look={[-3.6, 4.6, -5.4]} fov={42} shake={shake} />
  </ParrotSet>
);

// 10 — "He has a girlfriend!" (boom t=0.54) : the kid dives and clamps the beak shut
export const S10: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const dive = ease.out(prog(t, 0.3, 0.56));
  const grab = t >= 0.54;
  const KX = lerp(0.8, -2.85, dive);
  const KY = Math.sin(Math.PI * Math.min(1, dive)) * 0.9 + (grab ? 0.55 : 0);
  return (
    <ParrotSet t={t} talk={grab ? 0.05 : mouthAt(frame)} flap={grab ? 1 : 0.8}>
      <C look={KID} position={[KX, KY, -5.2]} rotation={[0, -1.57, 0]} pose={layer(m.idle(t, 1), m.armsUp(), { lShoulder: [-2.5, 0, 0.35], rShoulder: [-2.5, 0, -0.35], lHip: [-0.5, 0, 0], rHip: [0.4, 0, 0] })} expression={grab ? "angry" : "shock"} blinkSeed={1} />
      <Cam pos={[-2.6, 5.0, -0.6]} look={[-3.6, 4.6, -5.4]} fov={grab ? 38 : 42} shake={shake} />
    </ParrotSet>
  );
};

/* ------------------------------ park: the pigeon deal ------------------------------ */
const Park: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Outdoor ground={grassTex([30, 30])} fog={[50, 140]}>
    <Bench position={[0, 0, -1]} />
    <Tree position={[-9, 0, -8]} seed={4} />
    <Tree position={[8, 0, -10]} seed={6} />
    <Tree position={[-16, 0, -20]} seed={7} />
    <Tree position={[15, 0, -22]} seed={9} />
    {/* path */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2.5]} receiveShadow>
      <planeGeometry args={[60, 3.2]} />
      <meshStandardMaterial color="#d9c9a3" roughness={0.9} />
    </mesh>
    {children}
  </Outdoor>
);
const BENCH_PIGS = [-2.4, -1.4, -0.4, 0.6, 1.6, 2.6];

// 11 — "So he made a deal with the pigeons." : handshake (wing-shake) on the bench
export const S11: React.FC<ShotProps> = ({ t, shake }) => {
  const sh = Math.sin(t * 14) * 0.15;
  return (
    <Park>
      <Pigeon position={[1.3, 1.6, -1]} rotation={[0, -1.1, 0]} scale={2.3} t={t} flap={0.15 + Math.max(0, sh)} />
      {[2.4, 3.1].map((x, i) => (
        <Pigeon key={i} position={[x, 1.6, -1.1]} rotation={[0, -0.6, 0]} scale={2.1} t={t} seed={i + 3} />
      ))}
      <C look={KID} position={[-0.6, 0, 0.3]} rotation={[0, 1.15, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.25 + sh, 0.2, 0], neck: [0.2, 0, 0] })} expression="smug" blinkSeed={1} />
      <Cam pos={[lerp(0.9, 0.6, t / 1.8), 3.6, lerp(7.6, 6.8, t / 1.8)]} look={[0.5, 2.6, -0.6]} fov={40} shake={shake} />
    </Park>
  );
};

// 12 — "Total silence." : a row of pigeons with their beaks shut; kid zips his lips
export const S12: React.FC<ShotProps> = ({ t, shake }) => (
  <Park>
    {BENCH_PIGS.map((x, i) => (
      <Pigeon key={i} position={[x, 1.6, -1]} rotation={[0, 0, 0]} scale={2} t={0} seed={i} />
    ))}
    <C look={KID} position={[4.6, 0, 0.2]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.1, 0, 0.65], neck: [0.1, 0, 0] })} expression="smug" mouth={0} blinkSeed={1} />
    <Cam pos={[lerp(1.2, 1.0, t / 1.02), 3.4, lerp(9, 8.2, t / 1.02)]} look={[1.0, 2.4, -1]} fov={44} shake={shake} />
  </Park>
);

// 13 — "For one week." : same row, dead still, days tick by (overlay in the composition)
export const S13: React.FC<ShotProps> = ({ t, shake }) => (
  <Park>
    {BENCH_PIGS.map((x, i) => (
      <Pigeon key={i} position={[x, 1.6, -1]} rotation={[0, 0, 0]} scale={2} t={0} seed={i} />
    ))}
    <Cam pos={[0, 2.7, lerp(5.6, 5.2, t / 0.89)]} look={[0, 2.4, -1]} fov={46} shake={shake} />
  </Park>
);

/* ------------------------------ the video ------------------------------ */
const SOFA_ARM: V3 = [6.5, 2.45, -7.4];
const LDAD: V3 = [3.2, 0, -3.4];

// 14 — "Then they sent me a video." : dad's phone buzzes; a pigeon on the sofa arm stares at him
export const S14: React.FC<ShotProps> = ({ t, shake }) => {
  const buzz = t > 0.3 ? Math.sin(t * 90) * 0.06 : 0;
  return (
    <LivingRoomHD sign={false}>
      <Pigeon position={SOFA_ARM} rotation={[0, -0.9, 0]} scale={2} t={t} seed={2} phone={<PhoneVideo scale={0.5} rotation={[0, -0.4, 0]} on={false} />} />
      <C look={DAD} position={LDAD} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.35, 0.35, 0], neck: [0.4, 0, 0] })} expression={t > 0.5 ? "shock" : "neutral"} holdR={<PhoneVideo position={[0, -0.25, 0.35]} rotation={[-1.2, Math.PI, buzz]} scale={0.9} on={t > 0.5} />} blinkSeed={4} />
      <Cam pos={[lerp(3.6, 3.8, t / 1.36), 4.8, lerp(5.2, 4.4, t / 1.36)]} look={[4.2, 3.4, -4.8]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

// 15 — "Coo... you need to" : the pigeon, close, holding up its phone
export const S15: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <LivingRoomHD sign={false}>
    <Pigeon position={SOFA_ARM} rotation={[0, -0.25, 0]} scale={2.2} t={t} seed={2} talk={mouthAt(frame)} />
    <PhoneVideo position={[SOFA_ARM[0] - 0.75, SOFA_ARM[1] + 0.9, SOFA_ARM[2] + 0.7]} rotation={[0, -0.15, 0.08]} scale={1.1} />
    <Cam pos={[lerp(5.1, 5.0, t / 0.94), 3.7, lerp(-3.2, -3.6, t / 0.94)]} look={[6.2, 3.3, -7.2]} fov={40} shake={shake} />
  </LivingRoomHD>
);

// 16 — "see this." : insert – the phone screen fills the frame (squirrel driving the car)
export const S16: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <PhoneVideo position={[0, 4, -4]} />
    <Cam pos={[0, 4, lerp(-2.7, -2.95, t / 0.78)]} look={[0, 4, -4]} fov={42} shake={shake} />
  </LivingRoomHD>
);

/* ------------------------------ squirrels drive ------------------------------ */
const SQROW = [-14.2, -13.1, -12.0, -10.9];

// 17 — "He taught the squirrels" : driving school in the driveway
export const S17: React.FC<ShotProps> = ({ t, shake }) => (
  <Driveway>
    <CarHD position={[-12.5, 0, 6]} color="#1d6fd8" plate="DAD-1" />
    {SQROW.map((x, i) => (
      <Squirrel key={i} position={[x, 0, 14.2]} rotation={[0, -0.15, 0]} scale={2.4} t={t + i * 0.3} arms={1} />
    ))}
    <C look={KID} position={[-16.2, 0, 12.4]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 1), m.pointCam(), { rShoulder: [-1.5 + Math.sin(t * 8) * 0.15, 0.15, -0.05] })} expression="smug" mouth={Math.max(0, Math.sin(t * 12)) * 0.5} blinkSeed={1} />
    <Cam pos={[lerp(-12.4, -12.9, t / 1.03), 3.0, lerp(22.5, 21.5, t / 1.03)]} look={[-12.8, 2.2, 11]} fov={42} shake={shake} />
  </Driveway>
);

// 18 — "to drive my car." (boom t=0.73) : car blasts down the street, squirrel at the wheel, drift
export const S18: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const T0 = 0.73;
  const pre = prog(t, 0, T0);
  const x = t < T0 ? lerp(-46, -6, ease.in(pre)) : lerp(-6, 4, ease.out(prog(t, T0, 1.46)));
  const yaw = Math.PI / 2 + (t < T0 ? 0 : ease.out(prog(t, T0, 1.2)) * 1.1);
  const z = 22 + (t < T0 ? 0 : ease.out(prog(t, T0, 1.2)) * 1.6);
  return (
    <Driveway>
      <group position={[x, 0, z]} rotation={[0, yaw, t < T0 ? 0 : -0.04]}>
        <CarHD color="#1d6fd8" plate="DAD-1" wheelSpin={frame * 0.9} />
        <Squirrel position={[0, 3.62, 0.2]} scale={2.6} t={t} arms={1} />
        <Squirrel position={[0.5, 2.42, 2.9]} rotation={[0, 0.3, 0]} scale={2.2} t={t + 0.4} arms={0.6} />
      </group>
      <Dust t={t - T0} position={[x - 1, 0.2, z]} size={2.2} />
      <Dust t={t - T0 - 0.15} position={[x - 3, 0.2, z + 1]} size={2.6} />
      <Debris t={t - T0} position={[x, 0.3, z]} count={22} colors={["#8a8a8a", "#5b7a3a", "#d9c9a3"]} spread={4} up={4} />
      <C look={DAD} position={[8.2, 0, 27.6]} rotation={[0, -1.9, 0]} pose={layer(m.idle(t, 4), blend({}, m.cover(), prog(t, T0, T0 + 0.2)))} expression="shock" blinkSeed={4} />
      <Cam pos={[11, 2.3, 32]} look={[lerp(-20, -2, ease.inOut(prog(t, 0, T0 + 0.2))), 2.0, 22]} fov={44} shake={shake} />
    </Driveway>
  );
};

/* ------------------------------ paying the pigeons ------------------------------ */
// 19 — "Now I pay the pigeons..." : dad hands over bread, pigeons lined up on the bench like a toll
export const S19: React.FC<ShotProps> = ({ t, shake }) => (
  <Park>
    {BENCH_PIGS.slice(1).map((x, i) => (
      <Pigeon key={i} position={[x, 1.6, -1]} rotation={[0, 0.5, 0]} scale={2} t={t} seed={i} peck={i === 0 ? 0.8 : 0} />
    ))}
    <C look={DAD} position={[-3.6, 0, 0.6]} rotation={[0, 1.1, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.25, 0.2, 0], neck: [0.25, 0, 0] })} expression="sad" holdR={<Bread position={[0, -0.15, 0.3]} rotation={[1.4, 0, 0]} scale={1.4} />} blinkSeed={4} />
    <Cam pos={[lerp(-0.6, -0.9, t), 4.0, lerp(8.2, 7.6, t)]} look={[-1.0, 2.8, -0.6]} fov={42} shake={shake} />
  </Park>
);

// 20 — "...in bread." (fahhh) : crane up – dad buried in a sea of pigeons
const FLOCK: V3[] = (() => {
  const out: V3[] = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996;
    const r = 1.7 + Math.sqrt(i) * 0.9;
    out.push([Math.cos(a) * r - 1, 0, Math.sin(a) * r + 1.2]);
  }
  return out;
})();
export const S20: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.2));
  const DP: V3 = [-1, 0, 1.2];
  return (
    <Park>
      {FLOCK.map((p, i) => (
        <Pigeon key={i} position={p} rotation={[0, yawTo(p, DP), 0]} scale={1.9} t={t} seed={i} peck={0.9} flap={i % 7 === 0 ? 0.6 : 0} />
      ))}
      <C look={DAD} position={DP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), m.shrug())} expression="sad" blinkSeed={4} />
      <Bread position={[-0.2, 0.06, 2.4]} rotation={[-Math.PI / 2, 0, 0.4]} scale={1.4} crumbs={0} />
      <Cam pos={[lerp(0, 0.5, k), lerp(5, 13, k), lerp(9, 13, k)]} look={[-1, 1.6, 1.2]} fov={46} shake={shake} />
    </Park>
  );
};

// 21 — "Comment which animal would snitch on YOU." : the whole crew stares at the viewer; kid facepalms
export const S21: React.FC<ShotProps> = ({ t, shake }) => {
  const lean = ease.inOut(prog(t, 1.3, 1.6));
  return (
    <>
      <Menagerie t={t} turn={1} lean={lean} parrotFlap={t > 1.3 ? 0.5 : 0} catPaw={ease.out(prog(t, 1.35, 1.55))} kid={<C look={KID} position={KP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), m.facepalm())} expression="sad" blinkSeed={1} />} />
      <Cam pos={[0, lerp(4.2, 3.6, ease.inOut(prog(t, 0, 2))), lerp(13, 8.6, ease.inOut(prog(t, 0, 2)))]} look={[0, 2.5, 1.4]} fov={46} shake={shake} />
    </>
  );
};
