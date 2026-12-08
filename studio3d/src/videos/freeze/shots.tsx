// "My son freezes time every time someone yells his name" – shot list (CharacterHD, 22 shots).
// Everyone except Leo uses a frozen clock (tf) while time is stopped.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, into, layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { ClassroomHD, Hallway, HomeKitchen, LivingRoomHD } from "../../engine/sets3";
import { Puppy } from "../../engine/props4";
import { TestPaper } from "../../engine/props5";
import { Ball, Cake, Cobweb, DustMotes, Glass, MilkCarton, MilkStream, Shoelace, WallClock } from "../../engine/props7";
import { Dust } from "../../engine/fx2";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const LEO = castHD.leo;
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const hc = (l: LookHD) => headCenterHD(l);

const faceCam = (pos: V3, l: LookHD, dist: number, yaw = 0, up = 0.15): { pos: V3; look: V3 } => {
  const h = pos[1] + hc(l);
  const sgn = dist < 0 ? -1 : 1;
  const d = sgn * Math.max(Math.abs(dist) * 1.3, 4.6 * Math.max(0.75, l.size));
  return { pos: [pos[0] + Math.sin(yaw) * d, h + up + 0.1, pos[2] + Math.cos(yaw) * d], look: [pos[0], h - 0.75 * l.size, pos[2]] };
};

/* ------------------------------ kitchen ------------------------------ */
const MOMP: V3 = [-3.6, 0, 2.2];
const DADP: V3 = [3.4, 0, 1.8];
const CAKE: V3 = [0.2, 2.62, -0.4];
const GLASS: V3 = [2.0, 2.62, 0.7];
const POUR_FROM: V3 = [2.75, 4.7, 1.1];
const POUR_TO: V3 = [2.0, 3.25, 0.7];
const DOG: V3 = [-1.8, 0, 4.8];

/** mom mid-yell pose (frozen or live) */
const momYell = (t: number) => layer(m.idle(t, 2), { neck: [-0.15, 0, 0], torso: [-0.06, 0, 0] }, m.handsHips());
const dadPour = (t: number) => layer(m.idle(t, 4), { rShoulder: [-1.45, 0.35, 0], neck: [0.25, 0, 0] });

/** the frozen breakfast tableau. tf = the clock the family is stuck at, leoT = Leo's live clock */
const Breakfast: React.FC<{ tf: number; frozen: boolean; momMouth?: number; cakeEaten?: number; dogY?: number; children?: React.ReactNode }> = ({ tf, frozen, momMouth = 0.9, cakeEaten = 0, dogY = 1.6, children }) => (
  <HomeKitchen jar={false}>
    <Cake position={CAKE} eaten={cakeEaten} />
    <Glass position={GLASS} fill={0.55} />
    <C look={MOM} position={MOMP} rotation={[0, 0.7, 0]} pose={momYell(tf)} expression="angry" mouth={momMouth} frozen={frozen} blinkSeed={2} />
    <C look={DAD} position={DADP} rotation={[0, -0.9, 0]} pose={dadPour(tf)} expression="smile" holdR={<MilkCarton position={[0, -0.1, 0.4]} rotation={[1.9, 0, 0]} scale={1} />} frozen={frozen} blinkSeed={4} />
    <MilkStream from={POUR_FROM} to={POUR_TO} p={1} />
    <group position={[DOG[0], dogY, DOG[2]]} rotation={[-0.35, 2.4, 0]}>
      <Puppy t={tf} jump={1} wag={frozen ? 0 : 1} />
    </group>
    <Ball position={[DOG[0] - 0.8, dogY + 1.6, DOG[2] - 0.9]} />
    {children}
  </HomeKitchen>
);

// 1 — "My son freezes time" : HOOK – frozen kitchen, Leo strolls through and waves at mom's face
export const Z01: React.FC<ShotProps> = ({ t, shake }) => {
  const LP: V3 = [lerp(-1.2, -2.6, ease.inOut(prog(t, 0, 1.1))), 0, lerp(-2.6, 0.2, ease.inOut(prog(t, 0, 1.1)))];
  return (
    <Breakfast tf={0} frozen>
      <C look={LEO} position={LP} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.6, 0.4, Math.sin(t * 14) * 0.35] })} expression="grin" blinkSeed={1} />
      <Cam pos={[lerp(1.2, 0.4, t / 1.15), 5.6, 14]} look={[-0.6, 3.4, 1.4]} fov={46} shake={shake} />
    </Breakfast>
  );
};

// 2 — "every time someone yells" : live breakfast, Leo tiptoes toward the cake
export const Z02: React.FC<ShotProps> = ({ t, shake }) => {
  const LP: V3 = [lerp(4.5, 1.8, prog(t, 0, 1.57)), 0, -3.4];
  return (
    <HomeKitchen jar={false}>
      <Cake position={CAKE} />
      <Glass position={GLASS} fill={0.1} />
      <C look={MOM} position={MOMP} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="smile" blinkSeed={2} />
      <C look={DAD} position={DADP} rotation={[0, -0.9, 0]} pose={m.idle(t, 4)} expression="smile" holdR={<MilkCarton position={[0, -0.6, 0.2]} />} blinkSeed={4} />
      <C look={LEO} position={LP} rotation={[0, -1.4, 0]} pose={layer(m.walk(t, 0.6), { neck: [0.2, 0.4, 0], torso: [0.25, 0, 0] })} expression="smug" blinkSeed={1} />
      <Cam pos={[lerp(6, 5, t / 1.57), 5.8, 9.5]} look={[1.2, 3.2, -1.2]} fov={42} shake={shake} />
    </HomeKitchen>
  );
};

// 3 — "his name." : mom spots him, inhales
export const Z03: React.FC<ShotProps> = ({ t, shake }) => {
  const f = faceCam(MOMP, MOM, 4.4, 0.7);
  return (
    <HomeKitchen jar={false}>
      <Cake position={CAKE} />
      <C look={MOM} position={MOMP} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 2), blend({}, { neck: [-0.15, 0.3, 0], torso: [-0.1, 0, 0] }, prog(t, 0, 0.4)))} expression="shock" blinkSeed={2} />
      <Cam pos={[f.pos[0], f.pos[1], f.pos[2]]} look={f.look} fov={lerp(40, 36, t / 0.5)} shake={shake} />
    </HomeKitchen>
  );
};

// 4 — "LEO!" (boom 0.23 → FREEZE) : mom yelling, then she locks mid-shout
export const Z04: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const t0 = 0.23;
  const frozen = t >= t0;
  const tf = Math.min(t, t0);
  const f = faceCam(MOMP, MOM, 3.6, 0.6);
  return (
    <HomeKitchen jar={false}>
      <C look={MOM} position={MOMP} rotation={[0, 0.7, 0]} pose={momYell(tf)} expression="angry" mouth={frozen ? 0.9 : mouthAt(frame)} frozen={frozen} blinkSeed={2} />
      <Cam pos={f.pos} look={f.look} fov={frozen ? 36 : 40} shake={shake} />
    </HomeKitchen>
  );
};

// 5 — "The milk stops in mid-air." : the pour, frozen solid
export const Z05: React.FC<ShotProps> = ({ t, shake }) => (
  <Breakfast tf={0} frozen>
    <C look={LEO} position={[-0.6, 0, 2.2]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.5, 0.1, 0], neck: [0.15, 0.3, 0] })} expression="grin" blinkSeed={1} />
    <Cam pos={[lerp(0.9, 1.1, t / 1.53), 4.4, lerp(5.2, 4.6, t / 1.53)]} look={[2.2, 3.7, 0.8]} fov={42} shake={shake} />
  </Breakfast>
);

// 6 — "The dog stops mid-jump." : puppy hanging in the air, Leo pokes it
export const Z06: React.FC<ShotProps> = ({ t, shake }) => (
  <Breakfast tf={0} frozen>
    <C look={LEO} position={[DOG[0] + 1.8, 0, DOG[2] + 0.6]} rotation={[0, -1.4, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.5 - Math.sin(t * 8) * 0.12, 0.1, 0] })} expression="grin" blinkSeed={1} />
    <Cam pos={[DOG[0] + 2.4, 2.6, DOG[2] + 7]} look={[DOG[0], 2.1, DOG[2]]} fov={40} shake={shake} />
  </Breakfast>
);

// 7 — "And he eats the whole cake." : Leo inhales the cake, parents frozen behind
export const Z07: React.FC<ShotProps> = ({ t, shake }) => {
  const eaten = prog(t, 0.15, 1.35);
  return (
    <Breakfast tf={0} frozen cakeEaten={eaten}>
      <C look={LEO} position={[0.2, 0, -2.6]} pose={layer(m.idle(t, 1), { rShoulder: [-1.4 - Math.max(0, Math.sin(t * 14)) * 0.5, 0.1, 0], lShoulder: [-1.4 - Math.max(0, Math.sin(t * 14 + 1.5)) * 0.5, -0.1, 0], neck: [0.15, 0, 0] })} expression="grin" mouth={(Math.sin(t * 16) + 1) * 0.35} blinkSeed={1} />
      <Cam pos={[lerp(-2.2, -1.8, t / 1.5), 5.4, 5.6]} look={[0.2, 3.4, -1.6]} fov={44} shake={shake} />
    </Breakfast>
  );
};

/* ------------------------------ classroom ------------------------------ */
const LEOD: V3 = [2.6, 0, 1.4];
const NERD: V3 = [-2.6, 0, 1.4];
const TEACH: V3 = [0, 0, -4.4];
const Desk: React.FC<{ position: V3; paper?: boolean; grade?: string }> = ({ position, paper = true, grade = "A+" }) => (
  <group position={position}>
    <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.16, 1.7]} />
      <meshStandardMaterial color="#c79a5c" roughness={0.6} />
    </mesh>
    {[[-1.15, -0.7], [1.15, -0.7], [-1.15, 0.7], [1.15, 0.7]].map(([x, z], i) => (
      <mesh key={i} position={[x, 1.15, z]}>
        <cylinderGeometry args={[0.07, 0.07, 2.3, 8]} />
        <meshStandardMaterial color="#8a8f96" metalness={0.7} roughness={0.3} />
      </mesh>
    ))}
    {paper && <TestPaper position={[0, 2.4, 0]} rotation={[-Math.PI / 2, 0, 0]} grade={grade} />}
  </group>
);
const Class: React.FC<{ tf: number; frozen: boolean; leoGrade?: string; teacherMouth?: number; children?: React.ReactNode }> = ({ tf, frozen, leoGrade = "?", teacherMouth = 0.8, children }) => (
  <ClassroomHD board="POP QUIZ TODAY">
    <Desk position={[NERD[0], 0, NERD[2] - 1.6]} />
    <Desk position={[LEOD[0], 0, LEOD[2] - 1.6]} grade={leoGrade} />
    <C look={castHD.nerd} position={NERD} rotation={[0, Math.PI, 0]} pose={layer(m.idle(tf, 6), m.sit(), { rShoulder: [-1.2, 0, 0], neck: [0.35, 0, 0], root: [0, -1.3, 0] })} expression="smile" frozen={frozen} blinkSeed={6} />
    <C look={castHD.teacher} position={TEACH} pose={layer(m.idle(tf, 7), m.wag(tf))} expression="angry" mouth={teacherMouth} frozen={frozen} blinkSeed={7} />
    {children}
  </ClassroomHD>
);

// 8 — "At school, his teacher yelled," : Leo daydreams, teacher steams
export const Z08: React.FC<ShotProps> = ({ t, shake }) => (
  <Class tf={t} frozen={false} teacherMouth={0}>
    <C look={LEO} position={LEOD} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.sit(), { root: [0, -1.3, 0], neck: [-0.35, 0.3, 0] })} expression="smile" blinkSeed={1} />
    <Cam pos={[lerp(5, 4, t / 1.41), 5.2, 9]} look={[0, 3.4, -0.5]} fov={44} shake={shake} />
  </Class>
);

// 9 — "LEO! Where is your test?" (boom 0.17 → FREEZE) : teacher CU, locks mid-yell
export const Z09: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const t0 = 0.17;
  const frozen = t >= t0;
  const f = faceCam(TEACH, castHD.teacher, 4.2, 0.2);
  return (
    <Class tf={Math.min(t, t0)} frozen={frozen} teacherMouth={frozen ? 0.85 : mouthAt(frame)}>
      <Cam pos={f.pos} look={f.look} fov={frozen ? 36 : 40} shake={shake} />
    </Class>
  );
};

// 10 — "So he copied the smartest kid in class." : Leo leans over the frozen nerd's test
export const Z10: React.FC<ShotProps> = ({ t, shake }) => (
  <Class tf={0} frozen>
    <C look={LEO} position={[NERD[0] + 1.4, 0, NERD[2] - 0.2]} rotation={[0, -2.4, 0]} pose={layer(m.idle(t, 1), { neck: [0.45, 0, 0], torso: [0.3, 0, 0], rShoulder: [-1.2 + Math.sin(t * 20) * 0.1, 0, 0] })} expression="smug" holdR={<TestPaper rotation={[-1.2, 0, 0]} position={[0, -0.4, 0.4]} grade="?" scale={0.8} />} blinkSeed={1} />
    <Cam pos={[NERD[0] - 2.6, 5.2, NERD[2] - 5.6]} look={[NERD[0] + 0.6, 3.0, NERD[2]]} fov={42} shake={shake} />
  </Class>
);

// 11 — "…class." : back at his desk, A+ in hand, teacher still frozen mid-yell
export const Z11: React.FC<ShotProps> = ({ t, shake }) => (
  <Class tf={0} frozen leoGrade="A+">
    <C look={LEO} position={LEOD} rotation={[0, Math.PI - 0.3, 0]} pose={layer(m.idle(t, 1), blend({}, m.raiseR(), into(t, 0.1, 0.25)))} expression="grin" holdR={<TestPaper position={[0, 0.2, 0.3]} rotation={[0, Math.PI, 0]} grade="A+" scale={1.3} />} blinkSeed={1} />
    <Cam pos={[LEOD[0] - 1.5, 4.6, LEOD[2] - 6.5]} look={[LEOD[0], 4.2, LEOD[2]]} fov={44} shake={shake} />
  </Class>
);

/* ------------------------------ hallway / bully ------------------------------ */
const BULLY: V3 = [-1.4, 0, -2];
const LEOH: V3 = [2, 0, 1];

// 12 — "Then the bully yelled," : bully stomps down the hall
export const Z12: React.FC<ShotProps> = ({ t, shake }) => (
  <Hallway>
    <C look={castHD.bully} position={[BULLY[0], 0, lerp(-7, BULLY[2], prog(t, 0, 0.92))]} pose={t < 0.92 ? m.walk(t, 0.9) : layer(m.idle(t, 8), m.crossArms())} expression="angry" blinkSeed={8} />
    <C look={LEO} position={LEOH} rotation={[0, -2.6, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" blinkSeed={1} />
    <Cam pos={[5.5, 4.6, 9]} look={[0, 3.6, -2]} fov={44} shake={shake} />
  </Hallway>
);

// 13 — "Yo, LEO!" (boom 0.61 → FREEZE) : bully CU, mid-shout, locked
export const Z13: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const t0 = 0.61;
  const frozen = t >= t0;
  const f = faceCam(BULLY, castHD.bully, 4, 0.4);
  return (
    <Hallway>
      <C look={castHD.bully} position={BULLY} rotation={[0, 0.4, 0]} pose={layer(m.idle(Math.min(t, t0), 8), m.pointCam())} expression="angry" mouth={frozen ? 0.8 : mouthAt(frame)} frozen={frozen} blinkSeed={8} />
      <Cam pos={f.pos} look={f.look} fov={frozen ? 36 : 40} shake={shake} />
    </Hallway>
  );
};

/* bully feet (world): R6 legs at x ±0.5·size·bulk-ish */
const feet = (p: V3, s: number): [V3, V3] => [
  [p[0] - 0.5 * s, 0.18, p[2] + 0.35 * s],
  [p[0] + 0.5 * s, 0.18, p[2] + 0.35 * s],
];

// 14 — "He tied his shoes together." : Leo kneels and ties the frozen bully's laces
export const Z14: React.FC<ShotProps> = ({ t, shake }) => {
  const [a, b] = feet(BULLY, castHD.bully.size);
  return (
    <Hallway>
      <C look={castHD.bully} position={BULLY} rotation={[0, 0, 0]} pose={layer(m.idle(0, 8), m.pointCam())} expression="angry" mouth={0.8} frozen blinkSeed={8} />
      <C look={LEO} position={[BULLY[0] + 0.3, 0, BULLY[2] + 2.6]} rotation={[0, Math.PI, 0]} pose={layer(m.kneel(), { rShoulder: [-1.2 + Math.sin(t * 18) * 0.25, 0, 0], lShoulder: [-1.2 - Math.sin(t * 18) * 0.25, 0, 0], neck: [0.5, 0, 0], torso: [0.3, 0, 0] })} expression="smug" blinkSeed={1} />
      {t > 0.35 && <Shoelace a={a} b={b} />}
      <Cam pos={[BULLY[0] - 5.5, 2.2, BULLY[2] + 3.4]} look={[BULLY[0], 1.0, BULLY[2] + 1]} fov={44} shake={shake} />
    </Hallway>
  );
};

// 15 — (unfreeze, boom 0.24) : bully steps… faceplants. Leo whistles away.
export const Z15: React.FC<ShotProps> = ({ t, shake }) => {
  const fall = ease.in(prog(t, 0.02, 0.24));
  const [a, b] = feet(BULLY, castHD.bully.size);
  return (
    <Hallway>
      <group position={[BULLY[0], 0, BULLY[2]]} rotation={[fall * 1.45, 0, 0]}>
        <C look={castHD.bully} pose={layer(m.idle(t, 8), blend({}, m.armsUp(), fall))} expression="shock" blinkSeed={8} />
      </group>
      <Shoelace a={[a[0], a[1], a[2]]} b={[b[0], b[1], b[2]]} />
      <Dust t={t - 0.24} position={[BULLY[0], 0, BULLY[2] + 5]} color="#d9d4c7" size={1.4} />
      <C look={LEO} position={[LEOH[0] + t * 1.5, 0, LEOH[2] + 1]} rotation={[0, 1.2, 0]} pose={m.walk(t, 0.7)} expression="smug" blinkSeed={1} />
      <Cam pos={[6.5, 3.6, 10]} look={[0, 2, 1]} fov={44} shake={shake} />
    </Hallway>
  );
};

/* ------------------------------ baby ------------------------------ */
const MOML: V3 = [-1.4, 0, -3];
const BABYP: V3 = [0.4, 0, -1.2];

// 16 — "Then we had a baby…" : mom with the baby, Leo peeks over
export const Z16: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <C look={MOM} position={MOML} pose={layer(m.idle(t, 2), m.handsHips())} expression="love" blinkSeed={2} />
    <C look={castHD.baby} position={BABYP} rotation={[0, -0.2, 0]} pose={m.idle(t, 11)} expression="smile" blinkSeed={11} />
    <C look={LEO} position={[1.6, 0, -1.6]} rotation={[0, -0.8, 0]} pose={layer(m.idle(t, 1), { neck: [0.3, -0.2, 0] })} expression="smile" blinkSeed={1} />
    <C look={DAD} position={[-4.6, 0, -2]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="smile" blinkSeed={4} />
    <Cam pos={[lerp(0.5, 0, t / 1.71), 4.8, 8.5]} look={[-1, 3.4, -2.4]} fov={44} shake={shake} />
  </LivingRoomHD>
);

// 17 — "…and her first word was…" (riser) : baby close-up, mouth opening
export const Z17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = prog(t, 0, 0.89);
  const f = faceCam(BABYP, castHD.baby, 3.2, -0.2);
  return (
    <LivingRoomHD sign={false}>
      <C look={castHD.baby} position={BABYP} rotation={[0, -0.2, 0]} pose={m.idle(t, 11)} expression={k > 0.6 ? "shock" : "smile"} mouth={k * 0.6 + mouthAt(frame) * 0} blinkSeed={11} />
      <Cam pos={[f.pos[0], f.pos[1], lerp(f.pos[2] + 0.6, f.pos[2] - 0.6, ease.in(k))]} look={f.look} fov={lerp(40, 32, k)} shake={shake + k * 0.03} />
    </LivingRoomHD>
  );
};

// 18 — "LEO!" (boom 0 → FREEZE) : the baby yells… everyone locks, Leo facepalms
export const Z18: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <C look={MOM} position={MOML} pose={layer(m.idle(0, 2), m.handsHips())} expression="shock" frozen blinkSeed={2} />
    <C look={castHD.baby} position={BABYP} rotation={[0, -0.2, 0]} pose={layer(m.idle(0, 11), m.armsUp())} expression="angry" mouth={0.9} frozen blinkSeed={11} />
    <C look={DAD} position={[-4.6, 0, -2]} rotation={[0, 0.6, 0]} pose={layer(m.idle(0, 4), m.crossArms())} expression="shock" frozen blinkSeed={4} />
    <C look={LEO} position={[1.6, 0, -1.6]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), blend({}, m.facepalm(), into(t, 0.15, 0.3)))} expression="sad" blinkSeed={1} />
    <Cam pos={[0.4, 4.6, lerp(8, 7.2, t / 0.72)]} look={[-0.6, 3.4, -2.2]} fov={44} shake={shake} />
  </LivingRoomHD>
);

// 19 — "She's been saying it for six hours." : the clock spins, Leo bored on the floor
export const Z19: React.FC<ShotProps> = ({ t, shake }) => {
  const live = Math.floor(t / 0.3) % 2 === 1;
  return (
    <LivingRoomHD sign={false}>
      <WallClock position={[-3, 7.4, -9.8]} time={3 + t * 3} scale={1.1} />
      <C look={MOM} position={MOML} pose={layer(m.idle(0, 2), m.handsHips())} expression="shock" frozen blinkSeed={2} />
      <C look={castHD.baby} position={BABYP} rotation={[0, -0.2, 0]} pose={layer(m.idle(0, 11), m.armsUp())} expression="angry" mouth={live ? 0.9 : 0.5} frozen blinkSeed={11} />
      <C look={LEO} position={[2, 0, -0.6]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 1), m.sit(), { root: [0, -2.0, 0], neck: [0.2, 0, 0.25] }, m.crossArms())} expression="sad" blinkSeed={1} />
      <Cam pos={[1.2, 4.2, 9]} look={[-0.6, 4, -3]} fov={46} shake={shake} />
    </LivingRoomHD>
  );
};

// 20 — "We haven't moved since Tuesday." : cobwebs on the frozen family; Leo spoon-feeds dad
export const Z20: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <DustMotes t={t} position={[-1.5, 0.5, -2]} area={[9, 7, 5]} />
    <C look={MOM} position={MOML} pose={layer(m.idle(0, 2), m.handsHips())} expression="shock" frozen blinkSeed={2} />
    <C look={castHD.baby} position={BABYP} rotation={[0, -0.2, 0]} pose={layer(m.idle(0, 11), m.armsUp())} expression="angry" mouth={0.9} frozen blinkSeed={11} />
    <C look={DAD} position={[-4.6, 0, -2]} rotation={[0, 0.6, 0]} pose={layer(m.idle(0, 4), m.crossArms())} expression="shock" frozen blinkSeed={4} />
    <Cobweb position={[MOML[0] - 0.6, 5.6, MOML[2] + 0.6]} size={1.6} />
    <Cobweb position={[-5.4, 5.5, -1.6]} rotation={[0, 0.6, 0]} size={1.5} />
    <Cobweb position={[-11.8, 10.8, -9.8]} size={3} />
    <C look={LEO} position={[-3.2, 0, -0.6]} rotation={[0, -2.2, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.9 + Math.sin(t * 6) * 0.15, 0.3, 0] })} expression="smile" blinkSeed={1} />
    <Cam pos={[2.5, 5, 7]} look={[-2.6, 4, -2]} fov={44} shake={shake} />
  </LivingRoomHD>
);

// 21 — "Whatever you do…" : Leo looks straight into the camera, finger to his lips
export const Z21: React.FC<ShotProps> = ({ t, shake }) => {
  const P: V3 = [0.6, 0, 0.5];
  const f = faceCam(P, LEO, 4, 0);
  return (
    <LivingRoomHD sign={false}>
      <C look={LEO} position={P} pose={layer(m.idle(t, 1), blend({}, { rShoulder: [-2.3, 0, 0.55], neck: [0.05, 0, 0] }, into(t, 0.3, 0.3)))} expression="smug" blinkSeed={1} />
      <Cam pos={[f.pos[0], f.pos[1], lerp(f.pos[2] + 0.8, f.pos[2] - 0.4, t / 1.4)]} look={f.look} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

// 22 — "don't comment his name." (boom 0.81 → FINAL FREEZE) : dad warns the viewer, then everything locks
export const Z22: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const t0 = 0.81;
  const frozen = t >= t0;
  const P: V3 = [-1, 0, 0];
  const f = faceCam(P, DAD, 4.2, 0.15);
  return (
    <LivingRoomHD sign={false}>
      <C look={DAD} position={P} rotation={[0, 0.15, 0]} pose={layer(m.idle(Math.min(t, t0), 4), blend({}, m.pointCam(), into(t, 0.1, 0.25)))} expression={frozen ? "shock" : "angry"} mouth={frozen ? 0.4 : mouthAt(frame)} frozen={frozen} blinkSeed={4} />
      <C look={LEO} position={[2.6, 0, -3]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="grin" blinkSeed={1} />
      <Cam pos={[f.pos[0] + 0.8, f.pos[1], f.pos[2] + lerp(0.6, 0, Math.min(t, t0))]} look={[f.look[0] + 0.8, f.look[1], f.look[2]]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};
