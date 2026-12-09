// "Every time my son hiccups… gravity turns off" – shot list (CharacterHD, 22 shots).
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { BedroomHD, ClassroomHD, HomeKitchen, LivingRoomHD } from "../../engine/sets3";
import { Chair, Table } from "../../engine/props";
import { Pencil, Puppy } from "../../engine/props4";
import { TestPaper } from "../../engine/props5";
import { Glass, WallClock } from "../../engine/props7";
import { CerealBowl, CerealCloud, CoffeeBlob, drift, HicRing, Mug, Pancakes, SodaCan, Strap, Toast } from "../../engine/props9";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const KID: LookHD = { ...castHD.leo, shirt: "#06d6a0", decal: "none", hairColor: "#c8742a", iris: "#3a6ea5" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const GRAN = castHD.grandma;
const TEACH = castHD.teacher;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid, castHD.bully];

/** zero-g body pose: arms out, slow swim, legs dangling */
const floatPose = (t: number, s = 0): R6Pose => ({
  lShoulder: [-0.3 + Math.sin(t * 2 + s) * 0.35, 0, 1.2 + Math.sin(t * 1.7 + s) * 0.3],
  rShoulder: [-0.3 + Math.cos(t * 2.1 + s) * 0.35, 0, -1.2 - Math.sin(t * 1.5 + s) * 0.3],
  lHip: [Math.sin(t * 1.6 + s) * 0.4, 0, 0.15],
  rHip: [-Math.sin(t * 1.6 + s) * 0.4, 0, -0.15],
  neck: [-0.1, 0, 0],
});
/** hiccup jolt: 0 → quick squash-and-stretch over ~0.25 s */
const hicSquash = (t: number): V3 => {
  if (t < 0 || t > 0.3) return [1, 1, 1];
  const k = Math.sin((t / 0.3) * Math.PI);
  return [1 - k * 0.08, 1 + k * 0.14, 1 - k * 0.08];
};
const hicPose = (t: number): R6Pose => {
  const k = t >= 0 && t < 0.3 ? Math.sin((t / 0.3) * Math.PI) : 0;
  return { torso: [-0.25 * k, 0, 0], neck: [-0.35 * k, 0, 0], lShoulder: [0, 0, 0.5 * k], rShoulder: [0, 0, -0.5 * k] };
};

/* ------------------------------ kitchen ------------------------------ */
const KK: V3 = [-0.6, 0, -2.6];
const KD: V3 = [2.6, 0, -2.4];
const KM: V3 = [-3.9, 0, -0.6];
const TABLE_Y = 2.55;
const KDOG: V3 = [3.6, 0, 2.6];

const Kitchen: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <HomeKitchen jar={false} table={false}>
    <Table position={[0, 0, 0]} w={7} d={3.6} />
    <Chair position={[-3.0, 0, 2.6]} rotation={[0, Math.PI, 0]} />
    {children}
  </HomeKitchen>
);

/** breakfast things, lifted by k (0 = on the table) */
const Breakfast: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const items: [React.ReactNode, V3, number][] = [
    [<CerealBowl full={k < 0.3} />, [-0.6, TABLE_Y, -0.6], 1],
    [<Mug />, [2.2, TABLE_Y, -0.4], 2],
    [<Pancakes />, [0.9, TABLE_Y, 0.4], 3],
    [<Toast rotation={[-Math.PI / 2, 0, 0]} />, [-2.2, TABLE_Y + 0.05, 0.3], 4],
    [<Glass fill={0.6} />, [-1.7, TABLE_Y, -0.9], 5],
  ];
  return (
    <>
      {items.map(([node, p, s]) => {
        const d = drift(t, s, k, 0.5);
        return (
          <group key={s} position={[p[0] + d.p[0], p[1] + d.p[1] + k * (1.2 + s * 0.35), p[2] + d.p[2]]} rotation={d.r}>
            {node}
          </group>
        );
      })}
      {k > 0.2 && <CerealCloud t={t} position={[-0.6, TABLE_Y + 0.3, -0.6]} area={[3, 3.5 * k, 2.4]} count={50} k={k} seed={2} />}
      {k > 0.2 && <CoffeeBlob t={t} position={[2.3, TABLE_Y + 1.6 * k + 0.6, -0.2]} />}
    </>
  );
};

/** whole family floating around the kitchen at lift k */
const FloatingKitchen: React.FC<{ t: number; k: number; kidRot?: V3; kidExpr?: "grin" | "smug" | "shock" }> = ({ t, k, kidRot = [0, 0, 0], kidExpr = "grin" }) => {
  const dk = drift(t, 1, k, 0.5);
  const dd = drift(t, 2, k, 0.5);
  const dm = drift(t, 3, k, 0.5);
  const dg = drift(t, 4, k, 0.4);
  return (
    <>
      <Breakfast t={t} k={k} />
      <C look={KID} position={[KK[0] + dk.p[0], KK[1] + dk.p[1] + k * 3.2, KK[2] + dk.p[2]]} rotation={[kidRot[0] + dk.r[0] * 0.3, kidRot[1], kidRot[2] + dk.r[2] * 0.3]} pose={blend(m.idle(t, 1), floatPose(t, 0), k)} expression={kidExpr} blinkSeed={1} />
      <C look={DAD} position={[KD[0] + dd.p[0], dd.p[1] + k * 2.4, KD[2] + dd.p[2]]} rotation={[dd.r[0] * 0.5, -0.4, dd.r[2] * 0.6 + k * 0.3]} pose={blend(m.idle(t, 4), floatPose(t, 2), k)} expression={k > 0.3 ? "shock" : "smile"} blinkSeed={4} />
      <C look={MOM} position={[KM[0] + dm.p[0], dm.p[1] + k * 1.8, KM[2] + dm.p[2]]} rotation={[dm.r[0] * 0.5, 0.6, -k * 0.35]} pose={blend(m.idle(t, 2), floatPose(t, 4), k)} expression={k > 0.3 ? "shock" : "smile"} blinkSeed={2} />
      <group position={[KDOG[0] + dg.p[0], dg.p[1] + k * 2.6, KDOG[2] + dg.p[2]]} rotation={[0, -0.6 + dg.r[1] * 0.3, dg.r[2] * 0.5]}>
        <Puppy t={t} jump={k} wag={1} />
      </group>
    </>
  );
};

// 1 — "Every time my son" : HOOK (flash-forward) – the kitchen in zero-g, kid upside down slurping cereal
export const H01: React.FC<ShotProps> = ({ t, shake }) => (
  <Kitchen>
    <FloatingKitchen t={t + 3} k={1} kidRot={[Math.PI * 0.85, 0.4, 0.2]} />
    <Cam pos={[lerp(-1.2, -0.4, t / 0.85), 5.2, lerp(9.5, 8.6, t / 0.85)]} look={[0, 4.6, -1]} fov={50} shake={shake} />
  </Kitchen>
);

// 2 — "...hiccups..." : before – normal breakfast, kid's chest twitches
export const H02: React.FC<ShotProps> = ({ t, shake }) => {
  const tw = Math.max(0, Math.sin(t * 22)) * (t > 0.5 ? 0.04 : 0);
  return (
    <Kitchen>
      <Breakfast t={t} k={0} />
      <C look={KID} position={KK} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), { torso: [-tw * 3, 0, 0], neck: [0.15, 0, 0] })} squash={[1, 1 + tw, 1]} expression="neutral" blinkSeed={1} />
      <C look={DAD} position={KD} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.2, 0.3, 0] })} expression="smile" holdR={<Mug position={[0, -0.3, 0.3]} />} blinkSeed={4} />
      <Cam pos={[lerp(-0.4, -0.5, t / 0.9), 4.7, lerp(5.2, 4.5, t / 0.9)]} look={[-0.6, 3.6, -2.6]} fov={40} shake={shake} />
    </Kitchen>
  );
};

// 3 — "HIC!" (boom t=0) : the jolt + shockwave, everything on the table hops
export const H03: React.FC<ShotProps> = ({ t, shake }) => (
  <Kitchen>
    <Breakfast t={t} k={Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.12 + ease.out(prog(t, 0.3, 0.57)) * 0.08} />
    <C look={KID} position={KK} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), hicPose(t))} squash={hicSquash(t)} expression="shock" mouth={t < 0.2 ? 0.8 : 0.2} blinkSeed={1} />
    <HicRing t={t} position={[KK[0], 3.1, KK[2]]} size={0.9} />
    <Cam pos={[-0.5, 4.5, 4.4]} look={[-0.6, 3.6, -2.6]} fov={lerp(36, 40, ease.out(prog(t, 0, 0.3)))} shake={shake} />
  </Kitchen>
);

// 4 — "gravity turns off." : everyone slowly lifts off the floor
export const H04: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.2));
  return (
    <Kitchen>
      <FloatingKitchen t={t} k={k} kidExpr="smug" />
      <Cam pos={[lerp(0.2, 0, t / 1.25), lerp(4.6, 5.4, t / 1.25), lerp(13, 12, t / 1.25)]} look={[0, lerp(3.2, 4.4, k), -1]} fov={46} shake={shake} />
    </Kitchen>
  );
};

// 5 — "Breakfast? On the ceiling." : worm's-eye view – food plastered on the ceiling, dad pinned up there
const CEIL = 11;
export const H05: React.FC<ShotProps> = ({ t, shake }) => {
  const dd = drift(t, 2, 1, 0.12);
  return (
    <Kitchen>
      <group position={[-1.2, CEIL - 0.08, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <Toast />
      </group>
      <group position={[1.6, CEIL - 0.06, -0.2]} rotation={[Math.PI, 0, 0]}>
        <Pancakes n={3} />
      </group>
      <group position={[0.3, CEIL - 0.3, -2.4]} rotation={[Math.PI, 0, 0]}>
        <CerealBowl />
      </group>
      <CerealCloud t={t} position={[0, CEIL - 1.6, -1.2]} area={[5, 1.4, 3]} count={70} blobs={9} seed={5} />
      <CoffeeBlob t={t} position={[-2.4, CEIL - 1.2, 0.2]} />
      {/* dad pinned flat against the ceiling, face down */}
      <group position={[2.4, CEIL - 0.25, -3.6]} rotation={[Math.PI, 0, 0]}>
        <C look={DAD} position={[0, 0, 0]} pose={layer(m.lie(t, false), { lShoulder: [0, 0, 1.4], rShoulder: [0, 0, -1.4] })} expression="sad" blinkSeed={4} />
      </group>
      <C look={KID} position={[-1.8 + dd.p[0], 6.4 + dd.p[1], -0.6]} rotation={[0.2, 0.5, 0.4]} pose={floatPose(t, 1)} expression="grin" blinkSeed={1} />
      <Cam pos={[0.2, 2.2, 6.5]} look={[0.2, CEIL, -2]} fov={lerp(56, 52, t / 1.5)} shake={shake} />
    </Kitchen>
  );
};

// 6 — "The dog learned to swim..." : the dog paddles across the kitchen in mid-air
export const H06: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(4.5, -1.5, t / 1.01);
  return (
    <Kitchen>
      <Breakfast t={t + 2} k={1} />
      <group position={[x, 5.4 + Math.sin(t * 6) * 0.15, 1.6]} rotation={[0.15, -1.57, Math.sin(t * 6) * 0.08]}>
        <Puppy t={t * 1.4} jump={1} wag={1} />
      </group>
      <C look={MOM} position={[-4.2, 2.6, -1.6]} rotation={[0.2, 0.6, -0.3]} pose={floatPose(t, 4)} expression="shock" blinkSeed={2} />
      <Cam pos={[lerp(1.6, 0.8, t / 1.01), 5.4, 11]} look={[lerp(1.4, 0.2, t / 1.01), 5.0, 1.0]} fov={44} shake={shake} />
    </Kitchen>
  );
};

// 7 — "...in the air." : close – doggy paddle past the lens, tongue out; kid thumbs-up behind
export const H07: React.FC<ShotProps> = ({ t, shake }) => {
  const dk = drift(t, 1, 1, 0.3);
  return (
    <Kitchen>
      <Breakfast t={t + 3} k={1} />
      <group position={[lerp(1.2, -0.6, t / 1.34), 5.2 + Math.sin(t * 6) * 0.15, 3.2]} rotation={[0.1, -0.5, 0]}>
        <Puppy t={t * 1.4} jump={1} wag={1} talk={0.25} />
      </group>
      <C look={KID} position={[-1.6 + dk.p[0], 3.2 + dk.p[1], -2.4]} rotation={[0.1, 0.3, 0.2]} pose={layer(floatPose(t, 1), { rShoulder: [-1.6, 0.2, -0.3] })} expression="grin" blinkSeed={1} />
      <Cam pos={[0.6, 6.4, 8.6]} look={[0.2, 5.4, 2.6]} fov={40} shake={shake} />
    </Kitchen>
  );
};

/* ------------------------------ classroom ------------------------------ */
const HERO: V3 = [0, 0, 3.6];
const SEATS: V3[] = [
  [-6, 0, 3.6],
  [6, 0, 3.6],
  [-6, 0, -1.4],
  [0, 0, -1.4],
  [6, 0, -1.4],
];
const TPOS: V3 = [-6.5, 0, -7.4];

const Class: React.FC<{ t: number; k?: number; hero?: React.ReactNode; teacher?: React.ReactNode; papers?: number }> = ({ t, k = 0, hero, teacher, papers = 0 }) => (
  <ClassroomHD board="MATH TEST   NO TALKING">
    {[...SEATS, HERO].map((p, i) => (
      <group key={`p${i}`}>
        {(() => {
          const d = drift(t, i + 7, papers, 0.5);
          return (
            <group position={[p[0] + d.p[0], 2.42 + d.p[1] + papers * (1 + (i % 3) * 0.6), p[2] + 1.3 + d.p[2]]} rotation={[-Math.PI / 2 + d.r[0], d.r[1], d.r[2]]}>
              <TestPaper />
            </group>
          );
        })()}
        {(() => {
          const d = drift(t, i + 17, papers, 0.6);
          return <Pencil position={[p[0] + 1.25 + d.p[0], 2.45 + d.p[1] + papers * (1.4 + (i % 2)), p[2] + 1.4 + d.p[2]]} rotation={[Math.PI / 2 + d.r[0] * 3, d.r[1] * 3, 0.3]} />;
        })()}
      </group>
    ))}
    {SEATS.map((p, i) => {
      const d = drift(t, i + 3, k, 0.5);
      return <C key={i} look={KIDS[i % KIDS.length]} position={[p[0] + d.p[0], d.p[1] + k * 3, p[2] + d.p[2]]} rotation={[d.r[0] * 0.4, 0, d.r[2] * 0.5]} pose={blend(layer(m.idle(t + i, 1), { neck: [0.45, 0, 0], rShoulder: [-0.7, 0, -0.1] }), floatPose(t, i), k)} expression={k > 0.2 ? "shock" : "neutral"} blinkSeed={i + 5} />;
    })}
    {hero}
    {teacher}
  </ClassroomHD>
);

// 8 — "Then he hiccuped during a math test." : silent test, the kid red-faced holding it in
export const H08: React.FC<ShotProps> = ({ t, shake }) => (
  <>
    <Class
      t={t}
      hero={<C look={KID} position={HERO} pose={layer(m.idle(t, 1), { neck: [0.3, 0, 0], torso: [0.1, 0, 0] }, { lShoulder: [-1.2, 0, 0.3], rShoulder: [-1.2, 0, -0.3] })} squash={[1.04, 0.98, 1.04]} expression="angry" mouth={0} blinkSeed={1} />}
      teacher={<C look={TEACH} position={TPOS} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 3), m.crossArms())} expression="neutral" blinkSeed={3} />}
    />
    <Cam pos={[lerp(1.4, 0.8, t / 1.39), 5.6, lerp(13.5, 12.6, t / 1.39)]} look={[0, 3.4, 2.4]} fov={44} shake={shake} />
  </>
);

// 9 — "Pencils down!" : the teacher barks it (riser)
export const H09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <>
    <Class t={t} teacher={<C look={TEACH} position={TPOS} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 3), m.pointCam())} expression="angry" mouth={mouthAt(frame)} blinkSeed={3} />} />
    <Cam pos={[TPOS[0] + 2.4, 5.0, TPOS[2] + 5.0]} look={[TPOS[0], 4.1, TPOS[2]]} fov={lerp(40, 34, ease.inOut(prog(t, 0, 1.14)))} shake={shake} />
  </>
);

// 10 — "HIC!" (boom t=0) : kid jolts, shockwave rips through the class, papers lift
export const H10: React.FC<ShotProps> = ({ t, shake }) => (
  <>
    <Class t={t} papers={ease.out(prog(t, 0.05, 0.54)) * 0.5} hero={<C look={KID} position={HERO} pose={layer(m.idle(t, 1), hicPose(t))} squash={hicSquash(t)} expression="shock" mouth={t < 0.2 ? 0.8 : 0.3} blinkSeed={1} />} />
    <HicRing t={t} position={[HERO[0], 3.1, HERO[2]]} size={1.4} />
    <Cam pos={[-1.2, 5.4, 10.6]} look={[0, 3.7, 3.6]} fov={40} shake={shake} />
  </>
);

/** a kid lying face-down against the ceiling */
const Pinned: React.FC<{ look: LookHD; x: number; z: number; yaw: number; t: number; seed: number }> = ({ look, x, z, yaw, t, seed }) => (
  <group position={[x, CEIL - 0.3, z]} rotation={[Math.PI, yaw, 0]}>
    <C look={look} pose={layer(m.lie(t, false), { lShoulder: [0, 0, 1.2 + Math.sin(t * 3 + seed) * 0.2], rShoulder: [0, 0, -1.2 - Math.sin(t * 3 + seed) * 0.2], lHip: [0, 0, 0.3], rHip: [0, 0, -0.3] })} expression={seed % 2 ? "shock" : "sad"} blinkSeed={seed} />
  </group>
);
const PINS: [number, number, number][] = [
  [-6, -1, 0.2],
  [-2.2, 1.5, -0.3],
  [2.2, -2.5, 0.5],
  [6.2, 1.2, -0.1],
  [-4.4, 5.6, 0.9],
  [4.0, 5.2, -0.6],
  [0.4, 6.6, 0.1],
  [-8.4, 3.6, 1.4],
  [8.6, -3.6, -1.2],
];

// 11 — "Thirty kids. Stuck to the ceiling." : look up – a ceiling full of students
export const H11: React.FC<ShotProps> = ({ t, shake }) => (
  <>
    <ClassroomHD board="MATH TEST   NO TALKING">
      {PINS.map(([x, z, yaw], i) => (
        <Pinned key={i} look={i === 6 ? KID : KIDS[i % KIDS.length]} x={x} z={z} yaw={yaw} t={t} seed={i + 2} />
      ))}
      {SEATS.concat([HERO]).map((p, i) => {
        const d = drift(t, i + 30, 1, 0.6);
        return (
          <group key={i} position={[p[0] + d.p[0], 5.5 + (i % 3) * 1.1 + d.p[1], p[2] + 1.2 + d.p[2]]} rotation={[d.r[0] * 3, d.r[1] * 2, d.r[2] * 2]}>
            <TestPaper />
          </group>
        );
      })}
    </ClassroomHD>
    <Cam pos={[0, 1.6, 10.5]} look={[0, CEIL, -0.5]} fov={lerp(60, 55, t / 1.59)} shake={shake} />
  </>
);

// 12 — "For an hour." (fahhh) : clock races, the teacher floats beside it, arms crossed
export const H12: React.FC<ShotProps> = ({ t, shake }) => {
  const d = drift(t, 9, 1, 0.25);
  return (
    <>
      <ClassroomHD board="MATH TEST   NO TALKING">
        <WallClock position={[6.5, 8.6, -9.4]} time={1 + t * 1.2} scale={1.6} />
        <C look={TEACH} position={[4.0 + d.p[0], 4.6 + d.p[1], -7.6]} rotation={[0.05, 0.3, 0.25 + d.r[2] * 0.3]} pose={layer(floatPose(t * 0.5, 2), m.crossArms())} expression="angry" blinkSeed={3} />
        <Pinned look={KIDS[1]} x={2} z={-5} yaw={0.4} t={t} seed={3} />
      </ClassroomHD>
      <Cam pos={[lerp(5.4, 5.2, t / 1.05), 6.9, lerp(-0.6, -1.4, t / 1.05)]} look={[5.4, 7.2, -9]} fov={44} shake={shake} />
    </>
  );
};

/* ------------------------------ we tried everything ------------------------------ */
const LK: V3 = [3, 0, -3.6];

// 13 — "We tried everything." : family war-room around the kid
export const H13: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <C look={KID} position={LK} pose={layer(m.idle(t, 1), hicPose(t - 0.55))} squash={hicSquash(t - 0.55)} expression="sad" blinkSeed={1} />
    <C look={DAD} position={[LK[0] + 3, 0, LK[2] + 1.2]} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="angry" blinkSeed={4} />
    <C look={MOM} position={[LK[0] - 3, 0, LK[2] + 1.2]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 2), m.handsHips())} expression="neutral" blinkSeed={2} />
    <Cam pos={[LK[0] + 0.3, 5.0, lerp(8.6, 7.6, t / 0.96)]} look={[LK[0], 3.4, LK[2]]} fov={44} shake={shake} />
  </LivingRoomHD>
);

// 14 — "Water." : mom tips a glass while the kid drinks upside-down over the sofa
export const H14: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <C look={KID} position={[LK[0], 0, LK[2]]} pose={layer(m.idle(t, 1), { neck: [-0.6, 0, 0], torso: [-0.3, 0, 0] })} expression="neutral" blinkSeed={1} holdR={<Glass position={[0, -0.2, 0.3]} rotation={[-2.2, 0, 0]} fill={0.5} />} />
    <C look={MOM} position={[LK[0] - 2.6, 0, LK[2] + 1.2]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 2), { rShoulder: [-1.2, 0.2, 0] })} expression="smile" blinkSeed={2} />
    <Cam pos={[LK[0] + 0.2, 4.6, LK[2] + 8.4]} look={[LK[0] - 1.0, 3.5, LK[2]]} fov={42} shake={shake} />
  </LivingRoomHD>
);

// 15 — "Scaring him." : dad leaps from behind the sofa – the kid doesn't even blink
export const H15: React.FC<ShotProps> = ({ t, shake }) => {
  const up = ease.out(prog(t, 0, 0.18));
  return (
    <LivingRoomHD sign={false}>
      <C look={KID} position={[LK[0] - 1.2, 0, LK[2] + 1.2]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), m.crossArms())} expression="neutral" blinkSeed={1} />
      <C look={DAD} position={[LK[0] + 1.6, lerp(-2, 0.4, up), LK[2] - 1.4]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 4), m.armsUp())} expression="angry" mouth={0.9} blinkSeed={4} />
      <Cam pos={[LK[0] + 0.4, 4.6, LK[2] + 8.6]} look={[LK[0] + 0.2, 3.8, LK[2]]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

// 16 — "Holding his breath." : cheeks puffed, turning red, everyone leaning in
export const H16: React.FC<ShotProps> = ({ t, shake }) => {
  const puff = ease.out(prog(t, 0, 0.5));
  return (
    <LivingRoomHD sign={false}>
      <C look={{ ...KID, skin: puff > 0.5 ? "#f0a08a" : KID.skin }} position={LK} pose={layer(m.idle(t, 1), { torso: [-0.05, 0, 0] })} squash={[1 + puff * 0.06, 1 - puff * 0.02, 1 + puff * 0.06]} expression="angry" mouth={0} blinkSeed={1} />
      <C look={DAD} position={[LK[0] + 2.6, 0, LK[2] + 1.6]} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 4), { torso: [0.2, 0, 0], neck: [0.1, 0, 0] })} expression="shock" blinkSeed={4} />
      <C look={MOM} position={[LK[0] - 2.6, 0, LK[2] + 1.6]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 2), { torso: [0.2, 0, 0] }, m.cover())} expression="shock" blinkSeed={2} />
      <Cam pos={[LK[0], 5.0, lerp(LK[2] + 9.5, LK[2] + 8.0, ease.inOut(prog(t, 0, 1.3)))]} look={[LK[0], 3.7, LK[2]]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

// 17 — "HIC!" (boom t=0) : the whole family is launched at the ceiling
export const H17: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0.05, 0.5));
  return (
    <LivingRoomHD sign={false}>
      <C look={KID} position={[LK[0], k * 2, LK[2]]} pose={layer(blend(m.idle(t, 1), floatPose(t, 1), k), hicPose(t))} squash={hicSquash(t)} expression="shock" mouth={0.5} blinkSeed={1} />
      <C look={DAD} position={[LK[0] + 2.6, k * 5.2, LK[2] + 1.6]} rotation={[k * 0.6, -0.9, k * 0.5]} pose={blend(m.idle(t, 4), m.tumble(t * 0.25), k)} expression="shock" blinkSeed={4} />
      <C look={MOM} position={[LK[0] - 2.6, k * 4.6, LK[2] + 1.6]} rotation={[-k * 0.4, 0.9, -k * 0.6]} pose={blend(m.idle(t, 2), m.tumble(t * 0.25 + 1), k)} expression="shock" blinkSeed={2} />
      <HicRing t={t} position={[LK[0], 3.1, LK[2]]} size={1.4} />
      <Cam pos={[LK[0], 3.6, LK[2] + 11]} look={[LK[0], lerp(3.6, 6, k), LK[2]]} fov={50} shake={shake} />
    </LivingRoomHD>
  );
};

/* ------------------------------ bedtime ------------------------------ */
// 18 — "Now we sleep strapped to the bed." : parents ratchet-strapped, kid drifting asleep above them
export const H18: React.FC<ShotProps> = ({ t, shake }) => {
  const d = drift(t, 5, 1, 0.3);
  const BED: V3 = [5, 0, -5.6];
  return (
    <BedroomHD night>
      <group position={[BED[0] - 0.95, 2.15, BED[2] + 2.6]}>
        <C look={DAD} pose={m.lie(t, true)} expression="angry" blinkSeed={4} />
      </group>
      <group position={[BED[0] + 0.95, 2.15, BED[2] + 2.6]}>
        <C look={MOM} pose={m.lie(t + 1, true)} expression="sleep" blinkSeed={2} />
      </group>
      {[-1.6, 0.2, 2.0].map((z, i) => (
        <Strap key={i} position={[BED[0], 2.75, BED[2] + z]} />
      ))}
      <group position={[BED[0] + d.p[0], 6.2 + d.p[1], BED[2] + 0.6 + d.p[2]]} rotation={[0.2 + d.r[0] * 0.3, 0.3, 0.2]}>
        <C look={KID} pose={m.lie(t, true)} expression="sleep" blinkSeed={1} />
      </group>
      <Cam pos={[lerp(-2.2, -1.8, t / 1.74), 8.6, lerp(5.6, 5.0, t / 1.74)]} look={[BED[0], 4.6, BED[2] + 0.6]} fov={52} shake={shake} />
    </BedroomHD>
  );
};

/* ------------------------------ grandma ------------------------------ */
const GP: V3 = [1.6, 0, 2.4];
const GK: V3 = [-0.8, 0, 2.6];

// 19 — "And grandma just gave him a soda." : sweet old grandma, giant smile; dad freezes in the back
export const H19: React.FC<ShotProps> = ({ t, shake }) => {
  const give = ease.inOut(prog(t, 0.2, 0.9));
  return (
    <Kitchen>
      <C look={GRAN} position={GP} rotation={[0, -1.0, 0]} pose={layer(m.idle(t, 3), blend({}, { rShoulder: [-1.3, 0.3, 0] }, give))} expression="smile" holdR={give < 0.9 ? <SodaCan position={[0, -0.35, 0.3]} rotation={[-1.5, 0, 0]} /> : undefined} blinkSeed={3} />
      <C look={KID} position={GK} rotation={[0, 1.0, 0]} pose={layer(m.idle(t, 1), blend({}, { rShoulder: [-1.2, 0.2, 0] }, prog(t, 0.8, 1.1)))} expression="grin" holdR={give >= 0.9 ? <SodaCan position={[0, -0.35, 0.3]} rotation={[-1.5, 0, 0]} /> : undefined} blinkSeed={1} />
      <C look={DAD} position={[3.2, 0, -3.2]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 4), blend({}, m.cover(), prog(t, 1.0, 1.3)))} expression="shock" holdR={<Mug position={[0, -0.3, 0.3]} />} blinkSeed={4} />
      <Cam pos={[lerp(0.6, 0.4, t / 1.81), 4.8, lerp(11.5, 10, ease.inOut(prog(t, 0, 1.81)))]} look={[0.6, 3.6, 0.6]} fov={42} shake={shake} />
    </Kitchen>
  );
};

// 20 — "Drink up, sweetie!" : grandma close-up, saying it with a smile
export const H20: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Kitchen>
    <C look={GRAN} position={GP} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 3), m.talk(t, mouthAt(frame)))} expression="smile" mouth={mouthAt(frame)} blinkSeed={3} />
    <Cam pos={[GP[0] - 2.0, 4.7, GP[2] + 4.0]} look={[GP[0], 4.0, GP[2]]} fov={38} shake={shake} />
  </Kitchen>
);

// 21 — "...sweetie" (riser) : the kid chugs the whole can, fizz everywhere
export const H21: React.FC<ShotProps> = ({ t, shake }) => (
  <Kitchen>
    <C look={KID} position={GK} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.3, 0.2, -0.3], neck: [-0.5, 0, 0] })} expression="smug" blinkSeed={1} holdR={<SodaCan position={[0, -0.3, 0.3]} rotation={[-2.4, 0, 0]} t={t} fizz={1} />} />
    <Cam pos={[GK[0] + 1.8, 4.4, GK[2] + 6.4]} look={[GK[0], 3.9, GK[2]]} fov={lerp(42, 38, t / 0.47)} shake={shake} />
  </Kitchen>
);

// 22 — "Comment if we should run." (boom t=0) : cheeks swelling, belly rumbling, everything starts to hover; parents bolt
export const H22: React.FC<ShotProps> = ({ t, shake }) => {
  const pre = Math.min(1, t / 1.6);
  const rumble = Math.sin(t * 50) * 0.02 * pre;
  return (
    <Kitchen>
      <Breakfast t={t} k={pre * 0.25 + Math.max(0, Math.sin(t * 20)) * 0.03} />
      <C look={KID} position={[GK[0] + rumble, 0, GK[2]]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), { torso: [-0.1, 0, 0] })} squash={[1 + pre * 0.08, 1 - pre * 0.02, 1 + pre * 0.12]} expression="shock" mouth={0} blinkSeed={1} holdR={<SodaCan position={[0, -0.35, 0.3]} rotation={[-1.5, 0, 0]} />} />
      <C look={DAD} position={[lerp(3.2, 9, ease.in(prog(t, 0.3, 1.5))), 0, -3.2]} rotation={[0, 1.57, 0]} pose={m.run(t, 1.6)} expression="shock" blinkSeed={4} />
      <C look={GRAN} position={GP} rotation={[0, -0.8, 0]} pose={layer(m.idle(t, 3), m.handsHips())} expression="smile" blinkSeed={3} />
      <Cam pos={[GK[0] + 1.2 + rumble * 4, lerp(5.0, 4.6, pre), lerp(GK[2] + 13, GK[2] + 8.5, ease.inOut(pre))]} look={[GK[0] + 1.6, 3.6, GK[2] - 2]} fov={46} shake={shake + pre * 0.05} />
    </Kitchen>
  );
};
