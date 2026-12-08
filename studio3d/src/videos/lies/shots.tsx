// "My son grows a foot taller every time he lies" – shot list (CharacterHD, 23 shots).
// Loop: the last shot (giant above the clouds, crumbs on his lips) matches the first.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, into, layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { ClassroomHD, Driveway, HomeKitchen } from "../../engine/sets3";
import { SchoolFront } from "../../engine/sets";
import { Jet, Crumbs } from "../../engine/props4";
import { CloudLayer, CookieJar, Debris, GrowPulse, Microphone, NewsCamera, Toothbrush } from "../../engine/props6";
import { Dust } from "../../engine/fx2";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const KID = castHD.liarKid;
const DAD = castHD.dadHome;
const hc = (l: LookHD) => headCenterHD(l);
/** the kid at a growth factor (1 = normal) */
const big = (s: number): LookHD => ({ ...KID, size: KID.size * s });
/** bouncy growth from a → b starting at t0 */
const grow = (t: number, t0: number, a: number, b: number, dur = 0.28) => a + (b - a) * ease.outBack(prog(t, t0, t0 + dur));

const faceCam = (pos: V3, l: LookHD, dist: number, yaw = 0, up = 0.15): { pos: V3; look: V3 } => {
  const h = pos[1] + hc(l);
  const sgn = dist < 0 ? -1 : 1;
  const d = sgn * Math.max(Math.abs(dist) * 1.3, 4.6 * Math.max(0.75, l.size));
  return { pos: [pos[0] + Math.sin(yaw) * d, h + up * l.size + 0.1, pos[2] + Math.cos(yaw) * d], look: [pos[0], h - 0.75 * l.size, pos[2]] };
};

/* ------------------------------ giant above the clouds ------------------------------ */
const GP: V3 = [-18, 0, 4];
const GIANT = 60;
const SKYFOG: [number, number] = [700, 4000];

/** shared hook / loop shot: giant face above the clouds, cookie crumbs on his lips, smug "nope" head shake */
const AboveClouds: React.FC<{ t: number; frame: number; shake: number; speaking: boolean; jet?: number }> = ({ t, frame, shake, speaking, jet = -1 }) => {
  const L = big(GIANT);
  const H = hc(L);
  const D = 300;
  const f = { pos: [GP[0] + Math.sin(0.25) * D, H * 1.0, GP[2] + Math.cos(0.25) * D] as V3, look: [GP[0], H * 0.9, GP[2]] as V3 };
  return (
    <Driveway fog={SKYFOG} ground={4000}>
      <CloudLayer y={H * 0.64} area={[2400, 2400]} count={200} size={140} center={GP} t={t} sea />
      <C look={L} position={GP} pose={layer(m.idle(t, 1), { neck: [0.12, Math.sin(t * 7) * 0.18, 0] })} expression={"smug"} mouth={speaking ? mouthAt(frame) : 0} blinkSeed={1} />
      <FaceCrumbs pos={GP} l={L} />
      {jet >= 0 && (
        <group position={[GP[0] + lerp(-160, 160, jet), H - 20, GP[2] + 80]} rotation={[0, Math.PI / 2, 0.15]}>
          <Jet flame={1} scale={1.6} />
        </group>
      )}
      <Cam pos={f.pos} look={f.look} fov={42} shake={shake} far={3000} />
    </Driveway>
  );
};

// 1 — "My son grows a foot taller" : HOOK – a giant face above the clouds
export const L01: React.FC<ShotProps> = ({ t, frame, shake }) => <AboveClouds t={t + 1.5} frame={frame} shake={shake} speaking={false} />;

// 2 — "every time he lies." : the dad, tiny, next to a sneaker the size of a house
export const L02: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const L = big(GIANT);
  return (
    <Driveway fog={SKYFOG} ground={4000}>
      <C look={L} position={GP} pose={m.idle(t, 1)} expression="smug" blinkSeed={1} />
      <C look={DAD} position={[GP[0] + 40, 0, GP[2] + 58]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 4), { neck: [-0.6, 0, 0] }, blend({}, m.shrug(), into(t, 0.3, 0.3)))} expression="sad" mouth={mouthAt(frame)} blinkSeed={4} />
      <Cam pos={[GP[0] + 50, 2.2, GP[2] + 78]} look={[GP[0] + 20, lerp(14, 30, t), GP[2] + 20]} fov={50} shake={shake} far={3000} />
    </Driveway>
  );
};

/* ------------------------------ kitchen ------------------------------ */
const KP: V3 = [2.4, 0, 2.6];
const DP: V3 = [-2.4, 0, 2.4];
const JAR: V3 = [0, 2.62, 0];

// 3 — "time he lies." : the kitchen – empty cookie jar, the kid with crumbs on his face
export const L03: React.FC<ShotProps> = ({ t, shake }) => (
  <HomeKitchen jar={false}>
    <CookieJar position={JAR} count={0} lid={0} scale={0.8} />
    <C look={KID} position={KP} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="smile" blinkSeed={1} />
    <Crumbs t={1.5} position={[KP[0], 0, KP[2]]} count={14} />
    <C look={DAD} position={DP} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 4), m.handsHips())} expression="angry" blinkSeed={4} />
    <Cam pos={[lerp(0.6, 0.2, t), 5.6, lerp(14, 13, t / 1.24)]} look={[0, 3.4, 1.4]} fov={44} shake={shake} />
  </HomeKitchen>
);

// 4 — "Did you eat the cookies?" : dad holds up the empty jar
export const L04: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const f = faceCam(DP, DAD, 4.6, 0.75);
  return (
    <HomeKitchen jar={false}>
      <C look={DAD} position={DP} rotation={[0, 0.75, 0]} pose={layer(m.idle(t, 4), m.holdItem())} expression="angry" mouth={mouthAt(frame)} holdR={<CookieJar count={0} scale={0.55} position={[0, -0.6, 0.3]} rotation={[-Math.PI / 2, 0, 0]} />} blinkSeed={4} />
      <Cam pos={f.pos} look={f.look} fov={40} shake={shake} />
    </HomeKitchen>
  );
};

/** crumbs stuck around the kid's mouth (works at any size) */
const FaceCrumbs: React.FC<{ pos: V3; l: LookHD; ry?: number }> = ({ pos, l, ry = 0 }) => {
  const H = hc(l);
  const s = l.size / KID.size;
  return (
    <group position={[pos[0], pos[1] + H - 0.33 * s, pos[2]]} rotation={[0, ry, 0]}>
      {[-0.28, -0.1, 0.12, 0.3, 0.02].map((x, i) => (
        <mesh key={i} position={[x * s, (i % 2) * 0.12 * s - 0.05 * s, 0.6 * s]}>
          <boxGeometry args={[0.07 * s, 0.06 * s, 0.05 * s]} />
          <meshStandardMaterial color="#a66a2c" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

// 5 — "No." (boom 0.26) : crumbs on his lips… he GROWS
export const L05: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const s = grow(t, 0.24, 1, 1.3);
  const L = big(s);
  const f0 = faceCam(KP, KID, 4.4, -0.75);
  const k = ease.out(prog(t, 0.24, 0.5));
  return (
    <HomeKitchen jar={false}>
      <C look={L} position={KP} rotation={[0, -0.75, 0]} pose={layer(m.idle(t, 1), { neck: [0, Math.sin(t * 18) * 0.15 * (t < 0.3 ? 1 : 0), 0] })} expression={t < 0.3 ? "smile" : "shock"} mouth={mouthAt(frame)} blinkSeed={1} />
      <FaceCrumbs pos={KP} l={L} ry={-0.75} />
      <GrowPulse t={t - 0.24} position={[KP[0], 0.02, KP[2]]} />
      <Cam pos={[f0.pos[0], lerp(f0.pos[1], f0.pos[1] + 1.4, k), f0.pos[2]]} look={[f0.look[0], lerp(f0.look[1], f0.look[1] + 1.3, k), f0.look[2]]} fov={lerp(40, 46, k)} shake={shake} />
    </HomeKitchen>
  );
};

// 6 — "Did you brush your teeth?" : dad holds up a bone-dry toothbrush
export const L06: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={DAD} position={DP} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-2.4, 0.2, -0.2] })} expression="angry" mouth={mouthAt(frame)} holdR={<Toothbrush rotation={[Math.PI, 0, 0]} position={[0, -0.3, 0.2]} scale={1.2} />} blinkSeed={4} />
    <C look={big(1.3)} position={KP} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="smile" blinkSeed={1} />
    <Cam pos={[lerp(-4.2, -3.6, t / 1.26), 5.2, 9.5]} look={[-1.4, 4.2, 1.5]} fov={42} shake={shake} />
  </HomeKitchen>
);

// 7 — "Yes!" (boom 0.27) : big grin… taller again
export const L07: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const s = grow(t, 0.25, 1.3, 1.65);
  const L = big(s);
  const f = faceCam(KP, big(1.3), 4.4, -0.6);
  const k = ease.out(prog(t, 0.25, 0.5));
  return (
    <HomeKitchen jar={false}>
      <C look={L} position={KP} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="grin" mouth={mouthAt(frame)} blinkSeed={1} />
      <GrowPulse t={t - 0.25} position={[KP[0], 0.02, KP[2]]} />
      <Cam pos={[f.pos[0], lerp(f.pos[1], f.pos[1] + 1.6, k), f.pos[2] + k * 1.5]} look={[f.look[0], lerp(f.look[1], f.look[1] + 1.5, k), f.look[2]]} fov={42} shake={shake} />
    </HomeKitchen>
  );
};

// 8 — "By breakfast, his head was" : hunched giant at the breakfast table, mom & dad tiny
export const L08: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={big(2.35)} position={[3.5, 0, -1]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), { neck: [0.45, 0, 0], torso: [0.12, 0, 0] }, m.holdItem())} expression="grin" blinkSeed={1} />
    <C look={castHD.mom} position={[-2.6, 0, 2.6]} rotation={[0, 0.8, 0]} pose={layer(m.idle(t, 2), m.cover())} expression="shock" blinkSeed={2} />
    <C look={DAD} position={[-0.6, 0, 3.8]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 4), { neck: [-0.45, 0, 0] })} expression="shock" mouth={mouthAt(frame)} blinkSeed={4} />
    <Cam pos={[lerp(-3.5, -2.8, t / 1.19), 4.6, 13]} look={[1.4, 5.6, -0.5]} fov={48} shake={shake} />
  </HomeKitchen>
);

// 9 — "in the ceiling." (boom 0.48) : his head punches through the ceiling
export const L09: React.FC<ShotProps> = ({ t, shake }) => {
  const s = grow(t, 0.42, 2.35, 2.75, 0.2);
  const KPb: V3 = [3.5, 0, -1];
  return (
    <HomeKitchen jar={false}>
      <C look={big(s)} position={KPb} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), { neck: [0.45 * (1 - prog(t, 0.42, 0.6)), 0, 0] })} expression={t > 0.48 ? "shock" : "grin"} blinkSeed={1} />
      <Debris t={t - 0.48} position={[KPb[0], 10.8, KPb[2]]} spread={3} up={-1} size={0.55} count={30} />
      <Dust t={t - 0.48} position={[KPb[0], 10.6, KPb[2]]} color="#f2efe8" size={0.7} />
      <Cam pos={[KPb[0] - 5, 2.6, KPb[2] + 13]} look={[KPb[0], 8.4, KPb[2]]} fov={50} shake={shake} />
    </HomeKitchen>
  );
};

/* ------------------------------ school ------------------------------ */
const SEAT: V3 = [0, 0, 1];

// 10 — "At school," : the huge kid squeezed into a tiny desk, classmates staring
export const L10: React.FC<ShotProps> = ({ t, shake }) => (
  <ClassroomHD board="HOMEWORK DUE TODAY">
    <C look={big(2.0)} position={SEAT} pose={layer(m.sit(), { lHip: [-1.9, 0, 0.3], rHip: [-1.9, 0, -0.3], root: [0, -3.0, 0], neck: [0.25, 0, 0] })} expression="smile" blinkSeed={1} />
    <mesh position={[SEAT[0], 2.4, SEAT[2] + 2.6]} castShadow>
      <boxGeometry args={[3.2, 0.18, 2]} />
      <meshStandardMaterial color="#c79a5c" roughness={0.6} />
    </mesh>
    <C look={castHD.classmate} position={[-4.5, 0, 3]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 6), { neck: [-0.3, 0, 0] })} expression="shock" blinkSeed={6} />
    <C look={castHD.promGirl} position={[4.6, 0, 3.4]} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 5), { neck: [-0.3, 0, 0] })} expression="shock" blinkSeed={5} />
    <Cam pos={[lerp(1.5, 0.5, t / 0.49), 7.6, 13]} look={[0, 4.4, 0]} fov={48} shake={shake} />
  </ClassroomHD>
);

// 11 — "his teacher asked…" / "Where is your homework?" : teacher close-up
const TP: V3 = [-3.8, 0, -4];
export const L11: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const f = faceCam(TP, castHD.teacher, 4.6, 0.6);
  return (
    <ClassroomHD board="HOMEWORK DUE TODAY">
      <C look={castHD.teacher} position={TP} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 7), blend({}, m.handsHips(), into(t, 0.1, 0.3)))} expression="angry" mouth={mouthAt(frame)} blinkSeed={7} />
      <Cam pos={f.pos} look={f.look} fov={lerp(42, 38, t / 1.9)} shake={shake} />
    </ClassroomHD>
  );
};

// 12 — "My dog ate it." (riser) : sweaty fib… he starts swelling, desk creaking
export const L12: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const s = lerp(2.0, 2.4, ease.in(prog(t, 0.6, 1.4)));
  const L = big(s);
  const f = faceCam(SEAT, big(2.0), 4.4, 0.3);
  return (
    <ClassroomHD board="HOMEWORK DUE TODAY">
      <C look={L} position={[SEAT[0], 0, SEAT[2]]} pose={layer(m.sit(), { lHip: [-1.9, 0, 0.3], rHip: [-1.9, 0, -0.3], root: [Math.sin(t * 40) * 0.03 * prog(t, 0.6, 1.4), -3.0, 0], neck: [0.1, 0, 0] }, m.nervous())} expression="smile" mouth={mouthAt(frame)} gaze={Math.sin(t * 6) > 0 ? 1 : -1} blinkSeed={1} />
      <Cam pos={[f.pos[0], f.pos[1] - 2.2, f.pos[2]]} look={[f.look[0], f.look[1] - 2.6, f.look[2]]} fov={lerp(42, 34, prog(t, 0, 1.4))} shake={shake + prog(t, 0.6, 1.4) * 0.05} />
    </ClassroomHD>
  );
};

/* ------------------------------ school exterior: the roof goes ------------------------------ */
const SP: V3 = [0, 0, -20];
const SCHOOLFOG: [number, number] = [200, 900];

// 13 — "The school" (boom 0.05) : he bursts up through the roof
export const L13: React.FC<ShotProps> = ({ t, shake }) => {
  const s = grow(t, 0.02, 2.4, 5.5, 0.3);
  return (
    <SchoolFront showDetector={false} fog={SCHOOLFOG} groundSize={600}>
      <C look={big(s)} position={SP} pose={layer(m.idle(t, 1), blend({}, m.armsUp(), prog(t, 0.05, 0.3)))} expression="shock" blinkSeed={1} />
      <Debris t={t - 0.05} position={[0, 14, -15]} spread={9} up={14} size={1.3} count={46} colors={["#8a3b2c", "#b5523b", "#efe9df"]} />
      <Dust t={t - 0.05} position={[0, 13.5, -15]} color="#d8cbb5" size={3.5} />
      <Cam pos={[lerp(3, 6, t), 4, lerp(34, 40, t)]} look={[0, 14, -14]} fov={50} shake={shake} />
    </SchoolFront>
  );
};

// 14 — "doesn't have a roof anymore." (fahhh) : wide, giant kid standing in the school, kids fleeing
export const L14: React.FC<ShotProps> = ({ t, shake }) => (
  <SchoolFront showDetector={false} fog={SCHOOLFOG} groundSize={600}>
    <C look={big(5.5)} position={SP} pose={layer(m.idle(t, 1), m.shrug())} expression="smile" blinkSeed={1} />
    {[-6, -2.5, 2.5, 6].map((x, i) => (
      <C key={x} look={i % 2 ? castHD.classmate : castHD.kid5} position={[x + (x > 0 ? 1 : -1) * t * 4, 0, -4 + t * 7]} rotation={[0, x > 0 ? 0.6 : -0.6, 0]} pose={layer(m.run(t + i * 0.2, 1.3), m.armsUp())} expression="shock" blinkSeed={i + 3} />
    ))}
    <Cam pos={[-14, 6, 44]} look={[0, 13, -14]} fov={48} shake={shake} />
  </SchoolFront>
);

/* ------------------------------ the news ------------------------------ */
const REP: V3 = [3, 0, 2];
const CAMM: V3 = [7, 0, 9];

// 15 — "Then the news showed up." : reporter + cameraman stride in
export const L15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = ease.out(prog(t, 0, 0.9));
  return (
    <SchoolFront showDetector={false} fog={SCHOOLFOG} groundSize={600}>
      <C look={big(5.5)} position={SP} pose={layer(m.idle(t, 1), { neck: [0.3, 0.2, 0] })} expression="shock" blinkSeed={1} />
      <C look={castHD.reporter} position={[REP[0] + (1 - k) * 8, 0, REP[2] + (1 - k) * 6]} rotation={[0, Math.PI + 0.5, 0]} pose={k < 1 ? m.walk(t, 1.2) : layer(m.idle(t, 9), m.holdItem())} expression="smile" holdR={<Microphone rotation={[1.4, 0, 0]} scale={1.1} />} blinkSeed={9} />
      <C look={castHD.guard} position={[CAMM[0] + (1 - k) * 8, 0, CAMM[2] + (1 - k) * 6]} rotation={[0, Math.PI - 0.3, 0]} pose={k < 1 ? layer(m.walk(t + 0.3, 1.2), { rShoulder: [-2.6, 0.3, 0.6] }) : layer(m.idle(t, 3), { rShoulder: [-2.6, 0.3, 0.6] })} expression="neutral" mouth={mouthAt(frame) * 0} blinkSeed={3} />
      <NewsCamera position={[CAMM[0] + (1 - k) * 8 + 0.6, 6.2, CAMM[2] + (1 - k) * 6]} rotation={[0.2, Math.PI - 0.3, 0]} />
      <Cam pos={[16, 3.6, 22]} look={[2, 6, -4]} fov={46} shake={shake} />
    </SchoolFront>
  );
};

// 16 — "Young man… are you a giant?" : reporter yelling up with the mic
export const L16: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SchoolFront showDetector={false} fog={SCHOOLFOG} groundSize={600}>
    <C look={big(5.5)} position={SP} pose={layer(m.idle(t, 1), { neck: [0.35, 0, 0] })} expression="shock" blinkSeed={1} />
    <C look={castHD.reporter} position={REP} rotation={[0, Math.PI - 0.15, 0]} pose={layer(m.idle(t, 9), { rShoulder: [-2.5, 0, 0.1], neck: [-0.5, 0, 0] })} expression="smile" mouth={mouthAt(frame)} holdR={<Microphone rotation={[1.4, 0, 0]} scale={1.1} />} blinkSeed={9} />
    <Cam pos={[REP[0] + 2.6, 2.4, REP[2] + 5.5]} look={[REP[0] - 1, lerp(9, 12, t / 1.06), -14]} fov={54} shake={shake} />
  </SchoolFront>
);

// 17 — (pause, riser) : the giant's face, sweating, eyes darting
export const L17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const L = big(5.5);
  const f = faceCam(SP, L, 3.4, 0.15);
  const k = prog(t, 0, 1.11);
  return (
    <SchoolFront showDetector={false} fog={SCHOOLFOG} groundSize={600}>
      <C look={L} position={SP} pose={layer(m.idle(t, 1), m.nervous(), { neck: [0.2, 0, 0] })} expression="smile" mouth={mouthAt(frame)} gaze={Math.sin(t * 7) > 0 ? 1 : -1} blinkSeed={1} />
      <Cam pos={[f.pos[0], f.pos[1], lerp(f.pos[2], f.pos[2] - 8, ease.in(k))]} look={f.look} fov={lerp(40, 34, k)} shake={shake + k * 0.06} />
    </SchoolFront>
  );
};

// 18 — "No." (BOOM 0.21) : he rockets up past the clouds, camera yanked back
export const L18: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const s = grow(t, 0.2, 5.5, GIANT, 0.45);
  const L = big(s);
  const f = faceCam(SP, big(5.5), 3.4, 0.15);
  const k = ease.out(prog(t, 0.2, 0.75));
  const fb = { pos: [SP[0] + Math.sin(0.15) * 520, hc(big(GIANT)) * 0.97, SP[2] + Math.cos(0.15) * 520] as V3, look: [SP[0], hc(big(GIANT)) * 0.86, SP[2]] as V3 };
  return (
    <SchoolFront showDetector={false} fog={SKYFOG} groundSize={4000}>
      <CloudLayer y={hc(big(GIANT)) * 0.58} area={[2400, 2400]} count={120} size={150} center={SP} opacity={k} />
      <C look={L} position={SP} pose={layer(m.idle(t, 1), { neck: [0.2, 0, 0] })} expression={t > 0.25 ? "shock" : "smile"} mouth={mouthAt(frame)} blinkSeed={1} />
      <Debris t={t - 0.2} position={[0, 14, -15]} spread={14} up={18} size={1.6} count={40} colors={["#8a3b2c", "#b5523b", "#efe9df"]} seed={7} />
      <Cam pos={[lerp(f.pos[0], fb.pos[0], k), lerp(f.pos[1], fb.pos[1], k), lerp(f.pos[2], fb.pos[2], k)]} look={[lerp(f.look[0], fb.look[0], k), lerp(f.look[1], fb.look[1], k), lerp(f.look[2], fb.look[2], k)]} fov={44} shake={shake} far={3000} />
    </SchoolFront>
  );
};

// 19 — "Now he's taller than the clouds" : above the clouds, a jet whooshes past his face
export const L19: React.FC<ShotProps> = ({ t, frame, shake }) => <AboveClouds t={t} frame={frame} shake={shake} speaking={false} jet={prog(t, 0.2, 0.9)} />;

// 20 — (wide) : the whole town is tiny around his feet
export const L20: React.FC<ShotProps> = ({ t, shake }) => {
  const L = big(GIANT);
  const k = ease.inOut(prog(t, 0, 0.82));
  return (
    <Driveway fog={SKYFOG} ground={4000}>
      <CloudLayer y={hc(L) * 0.58} area={[2400, 2400]} count={140} size={150} center={GP} t={t} opacity={0.75} />
      <C look={L} position={GP} pose={layer(m.idle(t, 1), m.handsHips())} expression="smug" blinkSeed={1} />
      <Cam pos={[GP[0] + lerp(120, 150, k), lerp(14, 22, k), GP[2] + lerp(190, 220, k)]} look={[GP[0], 120, GP[2]]} fov={60} shake={shake} far={3000} />
    </Driveway>
  );
};

// 21 — "and he STILL says" : dad on the lawn holding the empty jar, shouting up
export const L21: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Driveway fog={SKYFOG} ground={4000}>
    <C look={big(GIANT)} position={GP} pose={m.idle(t, 1)} expression="smug" blinkSeed={1} />
    <C look={DAD} position={[GP[0] + 44, 0, GP[2] + 64]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 4), m.holdItem(), { neck: [-0.55, 0, 0] })} expression="angry" mouth={mouthAt(frame)} holdR={<CookieJar count={0} scale={0.55} position={[0, -0.6, 0.3]} rotation={[-Math.PI / 2, 0, 0]} />} blinkSeed={4} />
    <Cam pos={[GP[0] + 50, 2.4, GP[2] + 76]} look={[GP[0] + 30, 14, GP[2] + 30]} fov={50} shake={shake} far={3000} />
  </Driveway>
);

// 22 — "he didn't eat the cookies." : LOOP – giant face, crumbs, smug head shake (same framing as shot 1)
export const L22: React.FC<ShotProps> = ({ t, frame, shake }) => <AboveClouds t={t + 0.5} frame={frame} shake={shake} speaking={false} />;
