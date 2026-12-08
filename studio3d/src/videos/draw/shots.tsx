// "Everything my son DRAWS becomes real" – shot list (CharacterHD, 29 shots).
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog, v3 } from "../../engine/anim";
import { blend, into, layer, m, wobble } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { BedroomHD, ClassroomHD, Driveway, Hawaii, HomeKitchen, LivingRoomHD } from "../../engine/sets3";
import { BankStreet, SchoolFront } from "../../engine/sets";
import { CarHD, ShockRing } from "../../engine/props3";
import { BillRain, Crumbs, Easel, Eraser, GiantCookie, Jet, Materialize, Palm, Pan, Pencil, Puppy, Sketchbook, TRex } from "../../engine/props4";
import { Sparks } from "../../engine/fx";
import { Dust } from "../../engine/fx2";
import { signTex } from "../../engine/textures";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const SON = castHD.artKid;
const KID = castHD.kid5;
const DADH = castHD.dadHome;
const NEW = castHD.newDad;
const hc = (l: LookHD) => headCenterHD(l);

/** close-up framing: head in the upper third, captions land on the chest */
const faceCam = (pos: V3, l: LookHD, dist: number, yaw = 0, up = 0.15): { pos: V3; look: V3 } => {
  const h = pos[1] + hc(l);
  const sgn = dist < 0 ? -1 : 1;
  const d = sgn * Math.max(Math.abs(dist) * 1.3, 4.6 * Math.max(0.75, l.size));
  return { pos: [pos[0] + Math.sin(yaw) * d, h + up + 0.1, pos[2] + Math.cos(yaw) * d], look: [pos[0], h - 0.75 * l.size, pos[2]] };
};

/** pencil scribbling over a page centred at `c` (page in the xz plane) */
const scribble = (t: number, c: V3, w = 1.4): V3 => [c[0] + Math.sin(t * 13) * w * 0.6 + Math.sin(t * 3.1) * w * 0.3, c[1], c[2] + Math.cos(t * 9) * w * 0.35];

/* ---- bedroom desk ---- */
const DESK_BOOK: V3 = [-3.5, 2.73, -8.0];
const SONB: V3 = [-3.5, 0, -5.6];

// 1 — "Everything my son" : top-down on the sketchbook, pencil drawing a T-Rex
export const D01: React.FC<ShotProps> = ({ t, shake }) => {
  const tip = scribble(t, [DESK_BOOK[0] + 2.0, DESK_BOOK[1] + 0.25, DESK_BOOK[2]]);
  return (
    <BedroomHD>
      <Sketchbook position={DESK_BOOK} doodle="trex" p={0.3 + t * 0.9} left="puppy" scale={0.55} />
      <Pencil position={[tip[0] - 1.5 + 0.55 * 0, tip[1] - 0.1, tip[2]]} rotation={[0.5, 0, -0.5]} scale={0.6} />
      <Cam pos={[-2.4, 7.4, lerp(-6.4, -6.9, t / 0.73)]} look={[-2.4, 2.7, -8.1]} fov={34} shake={shake} />
    </BedroomHD>
  );
};

// 2 — "draws becomes" : son at his desk, the page starts glowing
export const D02: React.FC<ShotProps> = ({ t, shake }) => {
  const g = prog(t, 0.2, 0.73);
  return (
    <BedroomHD>
      <Sketchbook position={DESK_BOOK} doodle="trex" p={1} glow={g} left="puppy" scale={0.55} />
      <C look={SON} position={SONB} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.35 + Math.sin(t * 20) * 0.05, 0.2, 0.1], lShoulder: [-1.1, -0.2, 0], neck: [0.35, 0, 0], torso: [0.12, 0, 0] })} expression="grin" holdR={<Pencil rotation={[1.2, 0, 0]} scale={0.6} />} blinkSeed={1} />
      <Cam pos={[lerp(1.6, 1.2, t / 0.73), 5.6, -3.2]} look={[-3.2, 3.0, -7.4]} fov={42} shake={shake} />
    </BedroomHD>
  );
};

// 3 — "real." (boom) : a T-Rex head bursts out of the page
export const D03: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.48;
  const p = prog(t, 0.1, hit);
  return (
    <BedroomHD>
      <Sketchbook position={DESK_BOOK} doodle="trex" p={1} glow={1 - p * 0.5} left="puppy" scale={0.55} />
      <Materialize p={p} t={t} position={[DESK_BOOK[0] + 1.1, DESK_BOOK[1] - 0.6, DESK_BOOK[2] + 1.4]} size={3}>
        <TRex scale={0.42} t={t} roar={prog(t, hit - 0.1, hit + 0.1)} rotation={[0, 0.3, 0]} />
      </Materialize>
      <C look={SON} position={SONB} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), blend({}, m.armsUp(), into(t, hit, 0.25)), { root: [0, 0, -0.3 * prog(t, hit, hit + 0.2)] })} expression={t > hit ? "shock" : "grin"} blinkSeed={1} />
      <ShockRing t={t - hit} position={[DESK_BOOK[0] + 1, DESK_BOOK[1] + 0.2, DESK_BOOK[2]]} size={0.5} />
      <Cam pos={[lerp(3.4, 2.8, t), lerp(5.4, 5.0, t), lerp(1.5, 0.8, t)]} look={[-2.4, 3.8, -7.0]} fov={46} shake={shake} />
    </BedroomHD>
  );
};

/* ---- puppy ---- */
const FLOOR_BOOK: V3 = [0.5, 0.02, -3.2];
const KIDL: V3 = [-1.6, 0, -3.2];

// 4 — "When he was four," : little kid drawing with a crayon on the floor
export const D04: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <Sketchbook position={FLOOR_BOOK} doodle="puppy" p={0.2 + t * 0.6} scale={0.5} rotation={[0, -0.2, 0]} />
    <C look={KID} position={KIDL} rotation={[0, Math.PI / 2, 0]} pose={layer(m.idle(t, 3), { root: [0, -0.9, 0], lHip: [-1.5, 0, 0.2], rHip: [-1.5, 0, -0.2], rShoulder: [-1.0 + Math.sin(t * 18) * 0.12, 0, -0.2], neck: [0.3, 0, 0], torso: [0.25, 0, 0] })} expression="grin" holdR={<Pencil color="#d9480f" rotation={[1.4, 0, 0]} scale={0.5} />} blinkSeed={3} />
    <Cam pos={[lerp(1.8, 1.2, t / 0.75), 3.4, lerp(2.6, 1.8, t / 0.75)]} look={[-0.6, 1.1, -3.3]} fov={42} shake={shake} />
  </LivingRoomHD>
);

// 5 — "he drew a puppy." : crayon puppy finished, page glowing
export const D05: React.FC<ShotProps> = ({ t, shake }) => (
  <LivingRoomHD sign={false}>
    <Sketchbook position={FLOOR_BOOK} doodle="puppy" p={1} glow={prog(t, 0.4, 1)} scale={0.5} rotation={[0, -0.2, 0]} />
    <Cam pos={[1.6, lerp(4.2, 3.6, t), -2.8]} look={[1.5, 0, -3.25]} fov={36} shake={shake} />
  </LivingRoomHD>
);

// 6 — "Now we have a puppy." : puppy pops out and jumps on the kid
export const D06: React.FC<ShotProps> = ({ t, shake }) => {
  const p = prog(t, 0, 0.35);
  return (
    <LivingRoomHD sign={false}>
      <Sketchbook position={FLOOR_BOOK} doodle="puppy" p={1} glow={1 - p} scale={0.5} rotation={[0, -0.2, 0]} />
      <Materialize p={p} t={t} position={[1.2, 0, -2.6]} size={1.4}>
        <Puppy t={t} jump={1} rotation={[0, -1.2, 0]} />
      </Materialize>
      <C look={KID} position={[-1.8, 0, -3]} rotation={[0, 1.3, 0]} pose={layer(m.idle(t, 3), blend({}, m.armsUp(), into(t, 0.3, 0.25)))} expression="love" blinkSeed={3} />
      <Cam pos={[lerp(0.5, -0.2, t), 3.0, lerp(4.5, 3.8, t)]} look={[-0.2, 1.6, -2.8]} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

/* ---- cookie ---- */
// 7 — "Then he drew a cookie the size of" : drawing a cookie at the kitchen table
export const D07: React.FC<ShotProps> = ({ t, shake }) => {
  const tip = scribble(t, [1.2, 2.75, 0.2], 1.0);
  return (
    <HomeKitchen>
      <Sketchbook position={[0, 2.62, 0.2]} doodle="cookie" p={0.15 + t * 1.1} scale={0.55} />
      <Pencil position={[tip[0], tip[1], tip[2]]} rotation={[0.5, 0, -0.5]} scale={0.6} color="#d9480f" />
      <C look={KID} position={[0, 0, 2.6]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 3), { rShoulder: [-1.4, 0, 0.1], neck: [0.4, 0, 0] })} expression="grin" blinkSeed={3} />
      <Cam pos={[0.8, 6.4, 3.4]} look={[0.6, 2.6, -0.2]} fov={38} shake={shake} />
    </HomeKitchen>
  );
};

const COOKIE: V3 = [-1, 0, 10];
// 8 — "…size of a" : it grows in the driveway
export const D08: React.FC<ShotProps> = ({ t, shake }) => (
  <Driveway>
    <CarHD position={[-12.5, 0, 9]} />
    <Materialize p={prog(t, 0, 0.44)} t={t} position={[COOKIE[0], 6 * (1 - prog(t, 0, 0.44)), COOKIE[2]]} size={4}>
      <GiantCookie radius={4.5} rotation={[0.4 * (1 - prog(t, 0, 0.44)), 0, 0]} />
    </Materialize>
    <Cam pos={[-5, 3.2, 26]} look={[-6, 2.2, 9]} fov={40} shake={shake} />
  </Driveway>
);

// 9 — "car." (boom) : the cookie slams down next to the car — same size
export const D09: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.25;
  const y = t < hit ? lerp(3, 0, ease.in(t / hit)) : Math.abs(wobble(t, hit, 0.4, 20, 8));
  return (
    <Driveway>
      <CarHD position={[-12.5, 0, 9]} rotation={[0, 0, t > hit ? wobble(t, hit, 0.05) : 0]} />
      <GiantCookie position={[COOKIE[0], y, COOKIE[2]]} radius={4.5} />
      <Dust t={t - hit} position={COOKIE} size={1.8} />
      <C look={KID} position={[-6.5, 0, 16]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 3), m.armsUp())} expression="grin" blinkSeed={3} />
      <Cam pos={[-3, 2.6, 30]} look={[-6.5, 2, 9.5]} fov={38} shake={shake} />
    </Driveway>
  );
};

// 10 — "We ate it for a month." : the family eating around the half-eaten cookie
export const D10: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const chew = (Math.sin(t * 14) + 1) / 2;
  return (
    <Driveway>
      <GiantCookie position={COOKIE} radius={4.5} bitten={0.5 + t * 0.3} rotation={[0, 0.6, 0]} />
      <C look={DADH} position={[COOKIE[0] + 4.6, 0, COOKIE[2] + 3.4]} rotation={[0, -2.3, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.9 + chew * 0.3, 0.3, 0] })} expression="grin" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={castHD.mom} position={[COOKIE[0] - 4.4, 0, COOKIE[2] + 3.2]} rotation={[0, 2.3, 0]} pose={layer(m.idle(t, 2), { lShoulder: [-1.8 + chew * 0.3, -0.3, 0] })} expression="smile" mouth={chew * 0.5} blinkSeed={2} />
      <C look={KID} position={[COOKIE[0] + 0.4, 0, COOKIE[2] + 5.2]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 3), m.hug())} expression="love" blinkSeed={3} />
      <Cam pos={[lerp(6, 3, t / 1.12), lerp(9, 7, t / 1.12), 24]} look={[COOKIE[0], 1.6, COOKIE[2] + 1.5]} fov={38} shake={shake} />
    </Driveway>
  );
};

/* ---- art class / T-Rex ---- */
const EASEL: V3 = [3.2, 0, -2.5];
const SONE: V3 = [3.2, 0, 0.3];

// 11 — "In art class, he drew a T-" : son at the easel
export const D11: React.FC<ShotProps> = ({ t, shake }) => (
  <ClassroomHD board="ART CLASS">
    <Easel position={EASEL} doodle="trex" p={0.3 + t * 0.7} />
    <Easel position={[-3.5, 0, -2.5]} doodle="cookie" p={1} />
    <C look={SON} position={SONE} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.0 + Math.sin(t * 16) * 0.15, 0.2, 0.2 + Math.cos(t * 12) * 0.15] })} expression="grin" holdR={<Pencil rotation={[1.4, 0, 0]} scale={0.6} />} blinkSeed={1} />
    <C look={castHD.classmate} position={[-3.5, 0, 0.6]} rotation={[0, Math.PI - 0.5, 0]} pose={m.idle(t, 6)} expression="neutral" blinkSeed={6} />
    <Cam pos={[lerp(-2.5, -1.8, t), 5.2, 6.5]} look={[2.8, 3.6, -2.2]} fov={42} shake={shake} />
  </ClassroomHD>
);

// 12 — "Rex." (riser) : the canvas starts to glow, everyone leans in
export const D12: React.FC<ShotProps> = ({ t, shake }) => {
  const g = prog(t, 0, 0.92);
  return (
    <ClassroomHD board="ART CLASS">
      <Easel position={[EASEL[0] + Math.sin(t * 50) * 0.04 * g, 0, EASEL[2]]} doodle="trex" p={1} glow={g} />
      <C look={SON} position={SONE} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), blend({}, m.cover(), into(t, 0.5, 0.3)))} expression="shock" blinkSeed={1} />
      <C look={castHD.classmate} position={[-2.6, 0, 0.6]} rotation={[0, Math.PI - 0.9, 0]} pose={m.idle(t, 6)} expression="shock" blinkSeed={6} />
      <Cam pos={[lerp(-0.5, 0.6, ease.in(g)), lerp(5.2, 4.6, g), lerp(6.5, 5.0, ease.in(g))]} look={[3.2, 3.6, -2.3]} fov={40} shake={shake + g * 0.05} />
    </ClassroomHD>
  );
};

const REX: V3 = [1, 0, -5.5];
// 13 — "School" (boom) : the T-Rex bursts out of the canvas, roaring
export const D13: React.FC<ShotProps> = ({ t, shake }) => {
  const p = prog(t, 0, 0.25);
  return (
    <ClassroomHD board="ART CLASS">
      <Materialize p={p} t={t} position={REX} size={6}>
        <TRex t={t} roar={prog(t, 0.1, 0.3)} scale={0.95} rotation={[0, 0.5, 0]} />
      </Materialize>
      <C look={SON} position={[5.5, 0, 3.4]} rotation={[0, -2.6, 0]} pose={layer(m.run(t, 1), m.armsUp())} expression="shock" blinkSeed={1} />
      <C look={castHD.classmate} position={[-4, 0, lerp(2, 5, t)]} rotation={[0, 0.3, 0]} pose={layer(m.run(t + 0.3, 1), m.armsUp())} expression="shock" blinkSeed={6} />
      <Cam pos={[lerp(6, 6.8, t), 2.4, 12.5]} look={[1, 5.2, -4]} fov={46} shake={shake} />
    </ClassroomHD>
  );
};

const cancelled = () => signTex("SCHOOL CANCELLED", "#c62828", "#ffffff", 1024, 256);
// 14 — "got canceled. Forever." : the T-Rex roaring on the school lawn
export const D14: React.FC<ShotProps> = ({ t, shake }) => (
  <SchoolFront showDetector={false}>
    <TRex position={[4, 0, -4]} t={t} roar={0.6 + Math.sin(t * 6) * 0.3} rotation={[0, -0.4, 0]} />
    <mesh position={[0, 15.8, -13.2]} rotation={[0, 0, Math.sin(t * 3) * 0.03]}>
      <planeGeometry args={[16, 4]} />
      <meshStandardMaterial map={cancelled()} />
    </mesh>
    <Cam pos={[lerp(-6, -3, t), 4, 30]} look={[0, 7, -6]} fov={44} shake={shake} />
  </SchoolFront>
);

/* ---- erase the teacher ---- */
const TEACH: V3 = [-3.4, 0, -3.2];
const SONT: V3 = [1.2, 0, -1.8];

// 15 — "The teacher told him to erase it." : teacher wags her finger
export const D15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const f = faceCam(TEACH, castHD.teacher, 4.4, 0.7);
  return (
    <ClassroomHD board="ART CLASS">
      <C look={castHD.teacher} position={TEACH} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 7), blend({}, m.wag(t), into(t, 0.1, 0.2)))} expression="angry" mouth={mouthAt(frame)} blinkSeed={7} />
      <TRex position={[4, 0, -6.5]} t={t} roar={0} scale={0.9} rotation={[0, -0.6, 0]} />
      <Cam pos={f.pos} look={f.look} fov={40} shake={shake} />
    </ClassroomHD>
  );
};

// 16 — "…So" : son pulls out a giant eraser, smirking
export const D16: React.FC<ShotProps> = ({ t, shake }) => {
  const f = faceCam(SONT, SON, 4.4, -0.9);
  return (
    <ClassroomHD board="ART CLASS">
      <C look={SON} position={SONT} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 1), blend({}, m.holdItem(), into(t, 0.1, 0.3)))} expression="smug" holdR={<Eraser rotation={[0, Math.PI / 2, 0.3]} scale={0.7} />} glow={0.3} blinkSeed={1} />
      <Cam pos={f.pos} look={f.look} fov={40} shake={shake} />
    </ClassroomHD>
  );
};

// 17 — "he erased the" : rubbing her out, she shrinks into crumbs
export const D17: React.FC<ShotProps> = ({ t, shake }) => {
  const e = prog(t, 0.05, 0.64);
  return (
    <ClassroomHD board="ART CLASS">
      <C look={castHD.teacher} position={TEACH} rotation={[0, 0.9, 0]} squash={[1, Math.max(0.02, 1 - e), 1]} pose={m.idle(t, 7)} expression="shock" blinkSeed={7} />
      <C look={SON} position={[TEACH[0] + 2.2, 0, TEACH[2] + 1.2]} rotation={[0, -2.1, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.5 + Math.sin(t * 30) * 0.35, 0.2, 0] })} expression="grin" holdR={<Eraser rotation={[0, Math.PI / 2, 0.3]} scale={0.7} />} blinkSeed={1} />
      <Crumbs t={t} position={[TEACH[0], 0, TEACH[2]]} />
      <Cam pos={[TEACH[0] - 2.5, 4.4, TEACH[2] + 8]} look={[TEACH[0] + 0.8, 2.6, TEACH[2]]} fov={40} shake={shake} />
    </ClassroomHD>
  );
};

// 18 — "teacher." (boom) : gone. Just a pile of crumbs. Classmates frozen.
export const D18: React.FC<ShotProps> = ({ t, shake }) => (
  <ClassroomHD board="ART CLASS">
    <Crumbs t={2} position={[TEACH[0], 0, TEACH[2]]} />
    <Sparks t={(t - 0.25) * 0.8} position={[TEACH[0], 1, TEACH[2]]} color="#f78fb3" count={16} />
    <C look={SON} position={[TEACH[0] + 2.2, 0, TEACH[2] + 1.2]} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), m.holdItem())} expression="smug" holdR={<Eraser rotation={[0, Math.PI / 2, 0.3]} scale={0.7} />} blinkSeed={1} />
    <C look={castHD.classmate} position={[2.6, 0, 1.5]} rotation={[0, -1.9, 0]} pose={layer(m.idle(t, 6), m.cover())} expression="shock" blinkSeed={6} />
    <C look={castHD.promGirl} position={[-0.5, 0, 3.2]} rotation={[0, Math.PI - 0.4, 0]} pose={layer(m.idle(t, 5), m.armsUp())} expression="shock" blinkSeed={5} />
    <Cam pos={[lerp(2, 1, t), 5.4, 12]} look={[-1, 2.6, -1.5]} fov={42} shake={shake} />
  </ClassroomHD>
);

// 19 — "She's fine. She lives in the sketchbook now." : the doodle teacher on the page
export const D19: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.06));
  return (
    <BedroomHD>
      <Sketchbook position={DESK_BOOK} doodle="teacher" p={1} left="trex" scale={0.55} />
      <Cam pos={[lerp(-1.6, -2.3, k), lerp(6.4, 5.0, k), lerp(-7.0, -7.7, k)]} look={[-2.36, 2.73, -8.0]} fov={lerp(38, 30, k)} roll={Math.sin(t * 2) * 0.02} shake={shake} />
    </BedroomHD>
  );
};

/* ---- bank + jet ---- */
// 20 — "The bank caught him drawing money." : bills raining, guard pointing
export const D20: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <BankStreet>
    <C look={SON} position={[0, 0, 2]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.4 + Math.sin(t * 18) * 0.12, 0.2, 0], lShoulder: [-1.2, -0.3, 0] })} expression="grin" holdR={<Pencil rotation={[1.4, 0, 0]} scale={0.6} />} blinkSeed={1} />
    <BillRain t={t + 0.6} position={[0, 0, 2]} area={9} />
    <C look={castHD.guard} position={[-4.2, 0, 1]} rotation={[0, 1.1, 0]} pose={layer(m.idle(t, 9), blend({}, m.pointCam(), into(t, 0.2, 0.25)), { rShoulder: [0, -0.7, 0] })} expression="angry" mouth={mouthAt(frame) * 0.5} blinkSeed={9} />
    <Cam pos={[lerp(5, 3.5, t / 1.37), 5, 17]} look={[-1.2, 3, 1.5]} fov={40} shake={shake} />
  </BankStreet>
);

// 21 — "So he drew a jet" : a jet materializes on the street
export const D21: React.FC<ShotProps> = ({ t, shake }) => (
  <BankStreet>
    <BillRain t={t + 2} position={[0, 0, 2]} area={9} />
    <Materialize p={prog(t, 0, 0.5)} t={t} position={[3, 1.2, 5.5]} size={5}>
      <Jet rotation={[0, Math.PI / 2, 0]} scale={0.8} />
    </Materialize>
    <C look={SON} position={[-4.5, 0, 6]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 1), blend({}, m.pointCam(), into(t, 0.4, 0.3)))} expression="grin" blinkSeed={1} />
    <Cam pos={[-8, 5.5, 24]} look={[1, 2.5, 5]} fov={42} shake={shake} />
  </BankStreet>
);

// 22 — "and flew to Hawaii." : chase cam over the ocean, palms on the beach
export const D22: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(-40, 6, t / 1.01);
  return (
    <Hawaii t={t}>
      {[-24, -12, 8, 20, 32].map((x, i) => (
        <Palm key={x} position={[x, 0, 8 + (i % 2) * 6]} t={t} seed={i + 1} />
      ))}
      <group position={[0, 14 + Math.sin(t * 3) * 0.6, z]} rotation={[0.05, Math.PI, Math.sin(t * 2) * 0.2]}>
        <Jet flame={1} />
        <C look={SON} position={[0, -0.4, 5.6]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.6, 0, 0.3 + Math.sin(t * 14) * 0.4] })} expression="grin" squash={[0.8, 0.8, 0.8]} blinkSeed={1} />
      </group>
      <Cam pos={[9, 17, z - 20]} look={[0, 14, z]} fov={44} shake={shake} />
    </Hawaii>
  );
};

/* ---- no more drawing / new dad ---- */
const SONN: V3 = [-3.5, 0, -5.6];
const DADB: V3 = [0.5, 0, -3.4];

// 23 — "Last night, I told him," : dad walks in at night
export const D23: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const x = lerp(5, DADB[0], ease.out(prog(t, 0, 0.8)));
  return (
    <BedroomHD night>
      <Sketchbook position={DESK_BOOK} doodle="money" p={1} left="jet" scale={0.55} />
      <C look={SON} position={SONN} rotation={[0, Math.PI - 0.6, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" blinkSeed={1} />
      <C look={DADH} position={[x, 0, DADB[2]]} rotation={[0, -1.2, 0]} pose={t < 0.8 ? m.walk(t, 0.9) : layer(m.idle(t, 4), m.handsHips())} expression="angry" mouth={mouthAt(frame)} blinkSeed={4} />
      <Cam pos={[-1, 5.2, 9]} look={[-1.5, 3.2, -4.5]} fov={42} shake={shake} />
    </BedroomHD>
  );
};

// 24 — "no more drawing." : finger wag, confiscates the pencil
export const D24: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const f = faceCam(DADB, DADH, 4.4, -0.7);
  return (
    <BedroomHD night>
      <C look={DADH} position={DADB} rotation={[0, -1.1, 0]} pose={layer(m.idle(t, 4), blend({}, m.wag(t), into(t, 0.05, 0.2)), { lShoulder: [-1.2, -0.2, 0.1] })} expression="angry" mouth={mouthAt(frame)} holdL={<Pencil rotation={[1.4, 0, 0]} scale={0.6} />} blinkSeed={4} />
      <Cam pos={f.pos} look={f.look} fov={40} shake={shake} />
    </BedroomHD>
  );
};

// 25 — "So he drew a new dad" (riser) : drawing under the lamp, sly smile
export const D25: React.FC<ShotProps> = ({ t, shake }) => {
  const g = prog(t, 0.2, 0.77);
  return (
    <BedroomHD night>
      <Sketchbook position={DESK_BOOK} doodle="dad" p={0.5 + t * 0.8} glow={g} left="jet" scale={0.55} />
      <C look={SON} position={SONB} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.35 + Math.sin(t * 22) * 0.06, 0.2, 0.1], neck: [0.3, 0, 0], torso: [0.12, 0, 0] })} expression="smug" holdR={<Pencil rotation={[1.2, 0, 0]} scale={0.6} />} glow={g * 0.5} blinkSeed={1} />
      <Cam pos={[lerp(1.4, 0.9, g), 5.4, lerp(-3.0, -3.6, g)]} look={[-3.2, 3.0, -7.4]} fov={40} shake={shake + g * 0.04} />
    </BedroomHD>
  );
};

const NEWP: V3 = [-1.2, 0, -3.6];
// 26 — "dad." (boom) : the new dad materializes
export const D26: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.31;
  const p = prog(t, 0, hit);
  return (
    <BedroomHD night>
      <Sketchbook position={DESK_BOOK} doodle="dad" p={1} glow={1 - p} left="jet" scale={0.55} />
      <Materialize p={p} t={t} position={NEWP} size={6}>
        <C look={NEW} pose={layer(m.idle(t, 8), blend({}, m.flex(), into(t, hit, 0.25)))} expression="grin" blinkSeed={8} />
      </Materialize>
      <ShockRing t={t - hit} position={[NEWP[0], 0.05, NEWP[2]]} />
      <Cam pos={[lerp(1.5, 0.5, t), 3.2, lerp(9.5, 7.5, ease.out(prog(t, hit, 0.7)))]} look={[NEWP[0], 4.6, NEWP[2]]} fov={44} shake={shake} />
    </BedroomHD>
  );
};

// 27 — "He's taller than me…" : the two dads side by side
export const D27: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <BedroomHD night>
    <C look={NEW} position={NEWP} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 8), m.handsHips())} expression="smile" blinkSeed={8} />
    <C look={DADH} position={[NEWP[0] + 3, 0, NEWP[2] + 0.4]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 4), { neck: [-0.35, -0.3, 0] })} expression="sad" mouth={mouthAt(frame)} blinkSeed={4} />
    <Cam pos={[lerp(1.2, 0.8, t / 1.37), 4.2, lerp(9.5, 8.5, t / 1.37)]} look={[0.3, 4.4, NEWP[2]]} fov={42} shake={shake} />
  </BedroomHD>
);

// 28 — "…and honestly, he's a better cook." : pancake flips, happy family, sad dad
export const D28: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const flip = prog(t, 0.5, 1.2);
  return (
    <HomeKitchen table={false}>
      <C look={NEW} position={[-3, 0, -6.4]} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 8), { rShoulder: [-1.3 - Math.sin(flip * Math.PI) * 0.4, 0.2, 0] })} expression="grin" holdR={<Pan flip={flip} rotation={[0, Math.PI / 2, 0]} scale={1.1} />} blinkSeed={8} />
      <C look={castHD.mom} position={[0.6, 0, -4.4]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 2), blend({}, m.armsUp(), into(t, 1.1, 0.3)))} expression="love" blinkSeed={2} />
      <C look={SON} position={[2.6, 0, -3.4]} rotation={[0, -0.7, 0]} pose={layer(m.idle(t, 1), blend({}, m.armsUp(), into(t, 1.15, 0.3)))} expression="grin" blinkSeed={1} />
      <C look={DADH} position={[6.2, 0, -1.4]} rotation={[0, -1.0, 0]} pose={layer(m.idle(t, 4), m.nervous(), { neck: [0.3, 0, 0] })} expression="sad" mouth={mouthAt(frame)} blinkSeed={4} />
      <Cam pos={[lerp(3.6, 2.4, t / 1.69), 5, lerp(8.5, 7.5, t / 1.69)]} look={[0.6, 3.6, -4]} fov={44} shake={shake} />
    </HomeKitchen>
  );
};

// 29 — "Comment what YOU would draw." : son holds up the sketchbook, both dads behind
export const D29: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <LivingRoomHD sign={false}>
    <C look={SON} position={[0.4, 0, -2]} pose={layer(m.idle(t, 1), blend({}, m.pointCam(), into(t, 0.1, 0.3)))} expression="grin" holdR={<Pencil rotation={[1.4, 0, 0]} scale={0.7} />} glow={0.25} blinkSeed={1} />
    <C look={NEW} position={[3.6, 0, -5.4]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 8), m.handsHips())} expression="smile" blinkSeed={8} />
    <C look={DADH} position={[-3, 0, -5]} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="smug" mouth={mouthAt(frame)} blinkSeed={4} />
    <Cam pos={[0.4, 4.8, lerp(8, 7, t / 1.25)]} look={[0.4, 3.3, -3.4]} fov={46} shake={shake} />
  </LivingRoomHD>
);

export { v3, clamp };
