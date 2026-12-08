// "My son gets STRONGER every time you say NO" – shot list (CharacterHD, 39 shots).
import React, { useMemo } from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog, v3 } from "../../engine/anim";
import { blend, into, layer, m, wobble } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { ArmyStreet, Backyard, ClassroomHD, Driveway, Hallway, HomeKitchen, LivingRoomHD, NightTown } from "../../engine/sets3";
import { Aura, Bouquet, Calendar, CandyJar, CarHD, Keys, MoonHD, PonyHD, ShockRing, TankHD } from "../../engine/props3";
import { Sparks } from "../../engine/fx";
import { Dust } from "../../engine/fx2";
import { rng } from "../../engine/textures";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const SON = castHD.strongSon;
const KID = castHD.kid5;
const DAD = castHD.dad;
const DADH = castHD.dadHome;
const hc = (l: LookHD) => headCenterHD(l);

/** camera framing a head: from `dist` in front (+ angle around y) */
const faceCam = (pos: V3, l: LookHD, dist: number, yaw = 0, up = 0.15): { pos: V3; look: V3 } => {
  // head sits in the upper third (captions are at 64% of the height), shoulders visible
  const h = pos[1] + hc(l);
  const sgn = dist < 0 ? -1 : 1;
  const d = sgn * Math.max(Math.abs(dist) * 1.3, 4.6 * Math.max(0.75, l.size));
  return { pos: [pos[0] + Math.sin(yaw) * d, h + up + 0.1, pos[2] + Math.cos(yaw) * d], look: [pos[0], h - 0.75 * l.size, pos[2]] };
};

const Rifle: React.FC = () => (
  <group rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]}>
    <mesh position={[0, 0.2, 0]}>
      <boxGeometry args={[0.16, 1.6, 0.28]} />
      <meshStandardMaterial color="#1f1f1f" roughness={0.4} metalness={0.5} />
    </mesh>
    <mesh position={[0, 1.3, 0]}>
      <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
      <meshStandardMaterial color="#111" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.7, -0.05]}>
      <boxGeometry args={[0.14, 0.5, 0.36]} />
      <meshStandardMaterial color="#4a3a2a" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.3, 0.22]}>
      <boxGeometry args={[0.1, 0.5, 0.16]} />
      <meshStandardMaterial color="#111" />
    </mesh>
  </group>
);

const Phone: React.FC = () => (
  <group rotation={[-1.2, 0, 0]} position={[0, 0.1, 0.25]}>
    <mesh>
      <boxGeometry args={[0.45, 0.85, 0.06]} />
      <meshStandardMaterial color="#111" roughness={0.2} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.032]}>
      <planeGeometry args={[0.4, 0.78]} />
      <meshStandardMaterial color="#4cc9f0" emissive="#4cc9f0" emissiveIntensity={0.8} />
    </mesh>
  </group>
);

/* ================================================================== */
// 1 — "My son gets STRONGER" : low-angle hero shot, aura building
export const S01: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [0, 0, 8];
  const g = prog(t, 0, 0.9);
  return (
    <Driveway>
      <C look={SON} position={p} pose={layer(m.idle(t, 1), m.power(t))} expression="smug" glow={g * 0.7} blinkSeed={1} />
      <Aura t={t} position={p} strength={0.3 + g * 0.5} height={5} radius={1.5} />
      <CarHD position={[-12.5, 0, 9]} color="#c1121f" />
      <Cam pos={[lerp(2.2, 1.2, g), 1.4, lerp(15, 12.8, ease.out(g))]} look={[0, 3.2, 8]} fov={42} shake={shake} />
    </Driveway>
  );
};

// 2 — "every time someone" : orbit, muscles pumping
export const S02: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [0, 0, 8];
  const pump = 0.5 + 0.5 * Math.sin(t * 14);
  const look = { ...SON, bulk: 1 + pump * 0.12 + t * 0.08 };
  const a = lerp(-0.9, 0.5, ease.inOut(prog(t, 0, 0.9)));
  return (
    <Driveway>
      <C look={look} position={p} pose={layer(m.idle(t, 1), blend({}, m.flex(), into(t, 0, 0.3)))} expression="grin" glow={0.5} blinkSeed={1} />
      <Aura t={t} position={p} strength={0.7} height={5} radius={1.6} />
      <Cam pos={[p[0] + Math.sin(a) * 6.5, 3.6, p[2] + Math.cos(a) * 6.5]} look={[0, 3.1, 8]} fov={40} shake={shake} />
    </Driveway>
  );
};

// 3 — "tells him" : dad wags his finger at the son
export const S03: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const p: V3 = [3, 0, 10];
  const f = faceCam(p, DAD, 4.2, -0.5);
  return (
    <Driveway>
      <C look={DAD} position={p} rotation={[0, -0.7, 0]} pose={layer(m.idle(t, 2), blend({}, m.wag(t), into(t, 0, 0.18)))} expression="angry" mouth={mouthAt(frame)} blinkSeed={2} />
      <Cam pos={f.pos} look={f.look} fov={34} shake={shake} />
    </Driveway>
  );
};

// 4 — "NO." (boom) : eyes ignite, aura burst, shockwave, camera punch-in
export const S04: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [0, 0, 8];
  const hit = 0.2;
  const g = clamp((t - hit) / 0.08);
  const k = ease.out(prog(t, hit, hit + 0.18));
  const f = faceCam(p, SON, lerp(5.5, 2.6, k), 0.25, -0.1);
  return (
    <Driveway>
      <C look={{ ...SON, bulk: 1 + g * 0.18 }} position={p} pose={layer(m.power(t), { root: [0, wobble(t, hit, 0.1), 0] })} expression="angry" glow={0.4 + g} blinkSeed={1} />
      <Aura t={t} position={p} strength={0.5 + g * 1.2} height={6 + g * 2} radius={1.8} />
      <ShockRing t={t - hit} position={[0, 0.05, 8]} size={1.2} />
      <Dust t={t - hit} position={[0, 0, 8]} color="#cbbf9f" size={1.1} />
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake * 1.4} />
    </Driveway>
  );
};

// 5 — "When he was five," : little kid staring at the candy jar
export const S05: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [-4, 0, -6.2];
  return (
    <HomeKitchen>
      <C look={KID} position={p} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 3), blend({}, m.reachUp(), into(t, 0.25, 0.35)), { root: [0, Math.abs(Math.sin(t * 9)) * 0.08 * prog(t, 0.3, 0.5), 0] })} expression="love" blinkSeed={3} />
      <Cam pos={[lerp(1.8, 1.0, t / 0.72), 2.4, lerp(-0.8, -1.6, t / 0.72)]} look={[-4, 3.2, -7.8]} fov={40} shake={shake} />
    </HomeKitchen>
  );
};

// 6 — "I said no to" : dad, arms crossed, shaking his head
export const S06: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const p: V3 = [1.2, 0, -5.2];
  const f = faceCam(p, DADH, 4.6, 0.45);
  return (
    <HomeKitchen>
      <C look={DADH} position={p} rotation={[0, -0.35, 0]} pose={layer(m.idle(t, 4), m.crossArms(), { neck: [0.05, Math.sin(t * 13) * 0.22, 0] })} expression="angry" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={KID} position={[-3.4, 0, -6.4]} rotation={[0, 0.9, 0]} pose={m.idle(t, 3)} expression="sad" blinkSeed={3} />
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake} />
    </HomeKitchen>
  );
};

// 7 — "Candy." : kid's face turns furious, eyes glowing, jar in the foreground
export const S07: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [-4, 0, -6.1];
  const g = prog(t, 0.1, 0.4);
  return (
    <HomeKitchen jar={false}>
      <CandyJar position={[-5.6, 2.8, -8.2]} scale={1.1} />
      <C look={KID} position={p} rotation={[0, Math.PI, 0]} pose={layer(m.power(t), { root: [0, 0, 0] })} expression="angry" glow={g} blinkSeed={3} />
      <Aura t={t} position={p} strength={g * 0.6} height={3.4} radius={0.9} />
      <Cam pos={[-3.7, 3.7, lerp(-8.6, -8.3, t / 0.53)]} look={[-4, 2.3, -6.1]} fov={50} shake={shake} />
    </HomeKitchen>
  );
};

/* ---- car lift ---- */
const KIDP: V3 = [-9.4, 0, 9];
const carAt = (lift: number): V3 => [lerp(-12.6, KIDP[0], ease.inOut(clamp(lift))), lerp(0, 2.75, ease.outBack(clamp(lift))), 9];

// 8 — "He lifted my car" : grabs the car, it rises
export const S08: React.FC<ShotProps> = ({ t, shake }) => {
  const lift = prog(t, 0.12, 0.6);
  return (
    <Driveway>
      <CarHD position={carAt(lift)} rotation={[0, 0, (1 - lift) * 0.12 * Math.sin(lift * Math.PI)]} />
      <C look={KID} position={KIDP} rotation={[0, -Math.PI / 2 + 0.6, 0]} pose={layer(m.idle(t, 3), blend(m.reachUp(), m.liftOne(), lift))} expression="angry" glow={0.8} blinkSeed={3} />
      <Aura t={t} position={KIDP} strength={0.6} height={3.4} radius={0.9} />
      <Dust t={t - 0.15} position={[-12.6, 0, 9]} size={1.3} />
      <Cam pos={[-1.5, 1.6, 21]} look={[-10, 2.6, 9]} fov={40} shake={shake} />
    </Driveway>
  );
};

// 9 — "car." (boom) : worm's-eye view, car overhead
export const S09: React.FC<ShotProps> = ({ t, shake }) => {
  const w = wobble(t, 0.27, 0.25, 18, 6);
  return (
    <Driveway>
      <CarHD position={[KIDP[0], 2.75 + w * 0.3, 9]} rotation={[w * 0.15, 0, w * 0.2]} />
      <C look={KID} position={KIDP} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 3), m.liftOne())} expression="angry" glow={1} blinkSeed={3} />
      <Aura t={t} position={KIDP} strength={0.9} height={3.6} radius={0.9} />
      <ShockRing t={t - 0.27} position={[KIDP[0], 0.05, 9]} />
      <Cam pos={[-4.2, 0.8, lerp(18, 17, t)]} look={[-9.4, 3.6, 9]} fov={46} shake={shake} roll={-0.08} />
    </Driveway>
  );
};

// 10 — "With one hand." : dad in shock, kid casually holding the car one-handed
export const S10: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Driveway>
    <CarHD position={[KIDP[0], 2.75, 9]} />
    <C look={KID} position={KIDP} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 3), m.liftOne(), { lShoulder: [0, 0, 0.6 + Math.sin(t * 12) * 0.5] })} expression="grin" glow={0.6} blinkSeed={3} />
    <C look={DADH} position={[-4.4, 0, 14]} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 4), blend({}, m.cover(), into(t, 0.05, 0.25)))} expression="shock" mouth={mouthAt(frame)} blinkSeed={4} />
    <Cam pos={[lerp(-0.6, -1.4, t / 0.73), 4.4, lerp(25, 23.5, t / 0.73)]} look={[-7, 3.4, 10.5]} fov={40} shake={shake} />
  </Driveway>
);

/* ---- school ---- */
const SONC: V3 = [2.2, 0, 3.4];

// 11 — "At school, his teacher" : wide class, son raising his hand
export const S11: React.FC<ShotProps> = ({ t, shake }) => (
  <ClassroomHD>
    <C look={SON} position={SONC} rotation={[0, Math.PI - 0.25, 0]} pose={layer(m.idle(t, 1), blend({}, m.raiseR(), into(t, 0.1, 0.3)), { rShoulder: [0, 0, Math.sin(t * 14) * 0.12] })} expression="shock" blinkSeed={1} />
    <C look={castHD.classmate} position={[-3.5, 0, 4.8]} rotation={[0, Math.PI, 0]} pose={m.idle(t, 6)} expression="neutral" blinkSeed={6} />
    <C look={castHD.teacher} position={[-5.5, 0, -3.6]} rotation={[0, 0.45, 0]} pose={m.idle(t, 7)} expression="neutral" blinkSeed={7} />
    <Cam pos={[lerp(5.8, 5, t / 0.8), 6.2, -5.5]} look={[0.8, 3.2, 2.6]} fov={44} shake={shake} />
  </ClassroomHD>
);

// 12 — "said no to the" : teacher, finger wag
export const S12: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const p: V3 = [-5.5, 0, -3.6];
  const f = faceCam(p, castHD.teacher, 4.4, 0.6);
  return (
    <ClassroomHD>
      <C look={castHD.teacher} position={p} rotation={[0, 0.55, 0]} pose={layer(m.idle(t, 7), blend({}, m.wag(t), into(t, 0, 0.18)))} expression="angry" mouth={mouthAt(frame)} blinkSeed={7} />
      <Cam pos={f.pos} look={f.look} fov={34} shake={shake} />
    </ClassroomHD>
  );
};

// 13 — "bathroom." : son, desperate → eyes ignite
export const S13: React.FC<ShotProps> = ({ t, shake }) => {
  const g = prog(t, 0.25, 0.5);
  const f = faceCam(SONC, SON, lerp(3.6, 3.0, t / 0.57), Math.PI - 0.25);
  return (
    <ClassroomHD>
      <C look={SON} position={SONC} rotation={[0, Math.PI - 0.25, 0]} pose={layer(m.idle(t, 1), m.power(t), { root: [Math.sin(t * 50) * 0.03, 0, 0] })} expression={g > 0.3 ? "angry" : "sad"} glow={g} blinkSeed={1} />
      <Aura t={t} position={SONC} strength={g * 0.6} height={4.5} radius={1.3} />
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake} />
    </ClassroomHD>
  );
};

// 14 — "He walked through the" : marches straight at the wall
const WALL_X = 5;
export const S14: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(-5.4, -8.6, t / 0.68);
  const x = lerp(3.6, WALL_X, t / 0.68);
  return (
    <ClassroomHD>
      <C look={SON} position={[x, 0, z]} rotation={[0, Math.PI + 0.1, 0]} pose={m.walk(t, 1.15)} expression="angry" glow={0.9} blinkSeed={1} />
      <Aura t={t} position={[x, 0, z]} strength={0.6} height={4.5} radius={1.3} />
      <C look={castHD.teacher} position={[-5.5, 0, -3.6]} rotation={[0, 1.3, 0]} pose={layer(m.idle(t, 7), m.handsHips())} expression="shock" blinkSeed={7} />
      <Cam pos={[x + 2.6, 5.2, z + 9.5]} look={[WALL_X - 0.5, 3, -10]} fov={42} shake={shake} />
    </ClassroomHD>
  );
};

// 15 — "wall." (boom) : bursts through, bricks blasting outside
export const S15: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.07;
  const z = lerp(-8.6, -14, prog(t, 0, 0.6));
  return (
    <ClassroomHD wallT={t - hit}>
      <C look={SON} position={[WALL_X, 0, z]} rotation={[0, Math.PI, 0]} pose={m.walk(t, 1.15)} expression="angry" glow={0.9} blinkSeed={1} />
      <Dust t={t - hit} position={[WALL_X, 0.5, -10]} color="#cfc0a2" size={1.2} />
      <Sparks t={(t - hit) * 0.8} position={[WALL_X, 3, -10]} color="#e0cfb0" count={18} />
      <Cam pos={[lerp(1.2, 0.4, t), 4.2, lerp(1.5, 2.6, t)]} look={[WALL_X, 3, -10]} fov={46} shake={shake} />
    </ClassroomHD>
  );
};

/* ---- prom ---- */
const SONH: V3 = [-1.5, 0, -5.6];
const GIRL: V3 = [1.7, 0, -5.6];

// 16 — "Then he asked a girl to prom" : knee down with flowers
export const S16: React.FC<ShotProps> = ({ t, shake }) => (
  <Hallway>
    <C look={SON} position={SONH} rotation={[0, Math.PI / 2 - 0.5, 0]} pose={layer(m.idle(t, 1), blend({}, m.kneel(), into(t, 0, 0.3)), m.holdOut())} expression="love" holdR={<Bouquet scale={1.2} rotation={[0.6, 0, 0]} />} blinkSeed={1} />
    <C look={castHD.promGirl} position={GIRL} rotation={[0, -Math.PI / 2 + 0.5, 0]} pose={layer(m.idle(t, 5), m.nervous())} expression="smile" blinkSeed={5} />
    <Cam pos={[lerp(-0.6, 0.4, t / 0.77), 3.6, lerp(4.6, 3.6, t / 0.77)]} look={[0, 3.1, -5.6]} fov={40} shake={shake} />
  </Hallway>
);

// 17 — "prom." : girl close-up
export const S17: React.FC<ShotProps> = ({ t, shake }) => {
  const f = faceCam(GIRL, castHD.promGirl, 3.4, -0.8, 0.1);
  return (
    <Hallway>
      <C look={castHD.promGirl} position={GIRL} rotation={[0, -Math.PI / 2 + 0.5, 0]} pose={layer(m.idle(t, 5), m.nervous())} expression="neutral" gaze={-0.6} blinkSeed={5} />
      <Cam pos={f.pos} look={f.look} fov={34} shake={shake} />
    </Hallway>
  );
};

// 18 — "She said no." : turns away, hand up
export const S18: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = into(t, 0.05, 0.3);
  const f = faceCam(GIRL, castHD.promGirl, 4.2, -0.6, 0.2);
  return (
    <Hallway>
      <C look={castHD.promGirl} position={GIRL} rotation={[0, -Math.PI / 2 + 0.5 - k * 0.5, 0]} pose={layer(m.idle(t, 5), blend({}, { rShoulder: [-1.6, -0.4, -0.2], neck: [-0.15, 0.6, 0.1] }, k))} expression="smug" mouth={mouthAt(frame) * 0.6} blinkSeed={5} />
      <C look={SON} position={SONH} rotation={[0, Math.PI / 2 - 0.5, 0]} pose={layer(m.kneel(), m.holdOut())} expression="shock" holdR={<Bouquet scale={1.2} rotation={[0.6, 0, 0]} />} blinkSeed={1} />
      <Cam pos={f.pos} look={[f.look[0] - 0.6, f.look[1] - 0.3, f.look[2]]} fov={40} shake={shake} />
    </Hallway>
  );
};

// 19 — (riser) : son's slow-burning rage
export const S19: React.FC<ShotProps> = ({ t, shake }) => {
  const g = prog(t, 0, 0.59);
  const f = faceCam([SONH[0], -0.95 * SON.size, SONH[2]], SON, lerp(4.2, 2.4, ease.in(g)), Math.PI / 2 - 0.5);
  return (
    <Hallway>
      <C look={SON} position={SONH} rotation={[0, Math.PI / 2 - 0.5, 0]} pose={layer(m.kneel(), { lShoulder: [0.2, 0, 0.4], rShoulder: [0.2, 0, -0.4], root: [Math.sin(t * 60) * 0.03 * g, -0.95, 0] })} expression="angry" glow={g} blinkSeed={1} />
      <Aura t={t} position={[SONH[0], 0, SONH[2]]} strength={g} height={4 + g * 3} radius={1.4} />
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake + g * 0.08} />
    </Hallway>
  );
};

/* ---- moon ---- */
const MOON: V3 = [0, 40, -60];

// 20 — "He punched the" : launches into the night sky
export const S20: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.in(prog(t, 0, 0.44));
  const p = v3([0, 0, 0], [0, 30, -42], k);
  return (
    <NightTown moonPos={MOON} moonR={10}>
      <C look={SON} position={p} rotation={[k * -0.6, Math.PI, 0]} pose={m.punchUp()} expression="angry" glow={1} blinkSeed={1} />
      <Aura t={t} position={p} strength={1} height={6} radius={1.2} />
      <ShockRing t={t} position={[0, 0.05, 0]} size={1.3} />
      <Cam pos={[4, lerp(2, p[1] - 4, 0.9), lerp(9, p[2] + 12, 0.9)]} look={[p[0], p[1] + 3, p[2] - 2]} fov={48} shake={shake + 0.04} />
    </NightTown>
  );
};

// 21 — "moon." (boom) : fist hits the moon, it cracks and tilts
export const S21: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.02;
  const c = ease.outBack(prog(t, hit, hit + 0.22));
  const w = wobble(t, hit, 0.6, 16, 5);
  return (
    <NightTown moonPos={[0, -200, 0]} moonR={1}>
      <MoonHD position={[MOON[0] + w, MOON[1], MOON[2]]} radius={10} crack={c} />
      <C look={SON} position={[0.6, 37.2, -48.6]} rotation={[0.3, Math.PI, 0]} pose={{ rShoulder: [-1.75, 0, 0.05], lShoulder: [0.6, 0, 0.4], lHip: [0.5, 0, 0.1], rHip: [-0.3, 0, 0], neck: [-0.15, 0, 0] }} expression="angry" glow={1} blinkSeed={1} />
      <Sparks t={(t - hit) * 0.7} position={[0.8, 40.4, -50]} color="#d8d8d0" count={24} />
      <Sparks t={(t - hit) * 0.9} position={[0.8, 40.4, -50]} color="#ffd27a" count={12} />
      <Cam pos={[11, 41.5, -36]} look={[0, 40, -52]} fov={46} shake={shake} />
    </NightTown>
  );
};

// 22 — "It's still crooked." : the town under a cracked, tilted moon
export const S22: React.FC<ShotProps> = ({ t, shake }) => (
  <NightTown moonCrack={1} moonPos={[0, 44, -110]} moonR={14}>
    <Cam pos={[lerp(-4, 2, t / 0.69), 3, 22]} look={[0, 22, -70]} fov={44} shake={shake} />
  </NightTown>
);

// 23 — "Look it up." : dad, phone in hand, deadpan to camera
export const S23: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const p: V3 = [-1, 0, -3];
  const f = faceCam(p, DADH, 4.6, 0.15, 0.2);
  return (
    <LivingRoomHD>
      <C look={DADH} position={p} pose={layer(m.idle(t, 4), m.holdItem(), { lShoulder: [-1.2, 0.2, 0.2] })} expression="smug" mouth={mouthAt(frame)} holdR={<Phone />} blinkSeed={4} />
      <Cam pos={f.pos} look={[f.look[0], f.look[1] - 0.5, f.look[2]]} fov={38} shake={shake} />
    </LivingRoomHD>
  );
};

/* ---- army ---- */
const SONA: V3 = [0, 0, -2];
const soldiers = (t: number, aim: number, offset = 0) =>
  [-6.8, -4.4, -2.2, 2.2, 4.4, 6.8].map((x, i) => {
    const z = 5 + Math.abs(x) * 0.25;
    const run = 1 - aim;
    return (
      <C
        key={i}
        look={castHD.soldier}
        position={[x * (1 + run * 0.4), 0, z + run * (6 - offset)]}
        rotation={[0, Math.PI + x * 0.06, 0]}
        pose={layer(run > 0.01 ? m.run(t + i * 0.13, 0.9) : m.idle(t, i), blend({}, { rShoulder: [-1.5, 0.15, 0], lShoulder: [-1.45, -0.6, 0], neck: [0.05, 0, 0] }, aim))}
        expression="angry"
        holdR={<Rifle />}
        blinkSeed={10 + i}
      />
    );
  });

// 24 — "The army came to arrest him." : tanks + soldiers flood the street
export const S24: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0, 0.78));
  return (
    <ArmyStreet t={t}>
      <C look={SON} position={SONA} pose={layer(m.idle(t, 1), m.crossArms())} expression="smug" blinkSeed={1} />
      <TankHD position={[lerp(-40, -11, k), 0, 9]} rotation={[0, Math.PI / 2, 0]} turret={-Math.PI / 2 + 0.3} />
      <TankHD position={[lerp(42, 12, k), 0, 10]} rotation={[0, -Math.PI / 2, 0]} turret={Math.PI / 2 - 0.3} />
      {soldiers(t, prog(t, 0.45, 0.78), lerp(6, 0, k))}
      <Cam pos={[lerp(22, 18, t / 0.78), 15, 34]} look={[0, 2, 2]} fov={40} shake={shake} />
    </ArmyStreet>
  );
};

// 25 — "him." : rifles up, aimed at a calm kid
export const S25: React.FC<ShotProps> = ({ t, shake }) => (
  <ArmyStreet t={t + 0.78}>
    <C look={SON} position={SONA} pose={layer(m.idle(t, 1), m.crossArms())} expression="smug" blinkSeed={1} />
    <TankHD position={[-11, 0, 9]} rotation={[0, Math.PI / 2, 0]} turret={-Math.PI / 2 + 0.3} />
    <TankHD position={[12, 0, 10]} rotation={[0, -Math.PI / 2, 0]} turret={Math.PI / 2 - 0.3} />
    {soldiers(t, 1)}
    <Cam pos={[lerp(1.5, 0.6, t / 0.45), 7.5, 17]} look={[0, 2.6, -2]} fov={40} shake={shake} />
  </ArmyStreet>
);

const GEN: V3 = [1.6, 0, 2.6];
// 26 — "The general said," : general steps forward
export const S26: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(4.2, GEN[2], ease.out(prog(t, 0, 0.5)));
  const f = faceCam([GEN[0], 0, z], castHD.general, -4.4, 0.35, 0.3);
  return (
    <ArmyStreet t={t + 1.2}>
      <C look={castHD.general} position={[GEN[0], 0, z]} rotation={[0, Math.PI - 0.2, 0]} pose={t < 0.5 ? m.walk(t, 0.7) : layer(m.idle(t, 9), m.handsHips())} expression="angry" blinkSeed={9} />
      {soldiers(t, 1)}
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake} />
    </ArmyStreet>
  );
};

// 27 — "No way, kid." : smug finger wag
export const S27: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const f = faceCam(GEN, castHD.general, -3.2, 0.25, 0.1);
  return (
    <ArmyStreet t={t + 1.9}>
      <C look={castHD.general} position={GEN} rotation={[0, Math.PI - 0.2, 0]} pose={layer(m.idle(t, 9), blend({}, m.wag(t), into(t, 0, 0.2)))} expression="smug" mouth={mouthAt(frame)} blinkSeed={9} />
      {soldiers(t, 1)}
      <Cam pos={f.pos} look={f.look} fov={34} shake={shake} />
    </ArmyStreet>
  );
};

// 28 — "Big mistake." (boom) : aura explodes, a tank goes flying
export const S28: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.17;
  const g = clamp((t - hit) / 0.06);
  const tt = Math.max(0, t - hit);
  return (
    <ArmyStreet t={t + 2.7}>
      <C look={{ ...SON, bulk: 1 + g * 0.15 }} position={SONA} pose={layer(m.power(t), blend({}, m.punchUp(), g))} expression="angry" glow={0.5 + g} blinkSeed={1} />
      <Aura t={t} position={SONA} strength={0.4 + g * 1.4} height={6 + g * 3} radius={1.8} />
      <ShockRing t={tt} position={[0, 0.05, -2]} size={1.6} />
      <TankHD position={[-11 + tt * 6, tt * 26 - 9.8 * tt * tt * 0.6, 9 - tt * 4]} rotation={[tt * 5, Math.PI / 2, tt * 3]} />
      <TankHD position={[12, 0, 10]} rotation={[0, -Math.PI / 2, 0]} turret={Math.PI / 2 - 0.3} />
      <C look={castHD.general} position={[GEN[0] + tt * 3, tt * 6, GEN[2] + tt * 9]} rotation={[0, Math.PI, 0]} pose={g > 0 ? m.tumble(tt) : m.handsHips()} expression="shock" blinkSeed={9} />
      {soldiers(t, 1 - g * 0.5)}
      <Cam pos={[12, 6.5, 26]} look={[0, 5, 0]} fov={42} shake={shake} />
    </ArmyStreet>
  );
};

// 29 — "Now he's the general." : son in uniform, everybody salutes
export const S29: React.FC<ShotProps> = ({ t, shake }) => {
  const k = into(t, 0.1, 0.35);
  return (
    <ArmyStreet t={t + 3.5}>
      <C look={castHD.sonGeneral} position={SONA} pose={layer(m.idle(t, 1), blend({}, m.salute(), k))} expression="smug" blinkSeed={1} />
      {[-1, 1].map((side) =>
        [0, 1, 2].map((j) => {
          const i = (side + 1) * 2 + j;
          return <C key={i} look={castHD.soldier} position={[side * 3.6, 0, 1 + j * 3]} rotation={[0, -side * Math.PI / 2, 0]} pose={layer(m.idle(t, i), blend({}, m.salute(), into(t, 0.25 + i * 0.05, 0.3)))} expression="neutral" blinkSeed={10 + i} />;
        }),
      )}
      <C look={castHD.general} position={[7.5, 0, 4]} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 9), m.nervous())} expression="sad" blinkSeed={9} />
      <TankHD position={[12, 0, 10]} rotation={[0, -Math.PI / 2, 0]} turret={Math.PI / 2 - 0.3} />
      <Cam pos={[lerp(1.5, 0.5, t / 1.2), 4.8, lerp(17, 14, t / 1.2)]} look={[0, 3.2, 0]} fov={50} shake={shake} />
    </ArmyStreet>
  );
};

/* ---- house rule ---- */
const DADL: V3 = [-2.4, 0, -4.2];
const MOML: V3 = [-5, 0, -5.4];

// 30 — "So we made one rule in our house." : dad presents the sign
export const S30: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.3));
  return (
    <LivingRoomHD>
      <C look={DADH} position={DADL} rotation={[0, 0.45, 0]} pose={layer(m.idle(t, 4), blend({}, { rShoulder: [-2.2, 0.6, -0.4], neck: [-0.1, -0.5, 0], torso: [0, -0.2, 0] }, into(t, 0.3, 0.35)))} expression="smile" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={castHD.mom} position={MOML} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 2), m.nervous())} expression="smile" blinkSeed={2} />
      <Cam pos={[lerp(-1, 2.2, k), lerp(4.6, 6.2, k), lerp(6, 3.6, k)]} look={v3([-2.6, 4.2, -4.5], [3, 6.8, -9.6], k)} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

// 31 — "We say yes to everything." : forced smiles, nodding
export const S31: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const nod = Math.sin(t * 10) * 0.18;
  return (
    <LivingRoomHD>
      <C look={DADH} position={[-1.2, 0, -5]} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 4), m.nervous(), { neck: [nod, 0, 0] })} expression="grin" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={castHD.mom} position={[1.6, 0, -5.4]} rotation={[0, -0.15, 0]} pose={layer(m.idle(t, 2), m.nervous(), { neck: [nod, 0, 0] })} expression="grin" blinkSeed={2} />
      <C look={SON} position={[5.4, 0, -4.4]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 1), m.crossArms())} expression="smug" glow={0.25} blinkSeed={1} />
      <Cam pos={[lerp(2.4, 1.6, t / 1.37), lerp(7.6, 4.8, ease.inOut(prog(t, 0, 1.37))), lerp(-1, 7.5, ease.inOut(prog(t, 0, 1.37)))]} look={v3([3, 7.1, -9.6], [1.6, 4, -5], ease.inOut(prog(t, 0, 1.37)))} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

// 32 — "Yesterday, he asked for a pony." : puppy eyes, dad sweating
export const S32: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const sp: V3 = [1, 0, -3];
  const dp: V3 = [-1.8, 0, -4.4];
  return (
    <LivingRoomHD>
      <C look={SON} position={sp} rotation={[0, -1.0, 0]} pose={layer(m.idle(t, 1), m.plead())} expression="love" blinkSeed={1} />
      <C look={DADH} position={dp} rotation={[0, 1.0, 0]} pose={layer(m.idle(t, 4), m.nervous(), { neck: [Math.max(0, Math.sin(t * 9)) * 0.25 * prog(t, 0.5, 0.7), 0, 0] })} expression="grin" mouth={mouthAt(frame)} blinkSeed={4} />
      <Cam pos={[lerp(1.2, 0.2, t / 1.04), 4.8, lerp(6.5, 5.6, t / 1.04)]} look={[-0.4, 3.4, -3.8]} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

// 33 — "pony. Ha," : one pony pops in, son hugs it
export const S33: React.FC<ShotProps> = ({ t, shake }) => {
  const s = ease.outBack(prog(t, 0, 0.25));
  return (
    <Backyard>
      <PonyHD position={[0, 0, 0]} rotation={[0, 0.6, 0]} scale={Math.max(0.01, s)} t={t} color="#f1e3d3" mane="#f4a3c4" bow="#ff4d6d" />
      <C look={SON} position={[2.1, 0, 1.4]} rotation={[0, -1.6, 0]} pose={layer(m.idle(t, 1), blend({}, m.hug(), into(t, 0.25, 0.3)))} expression="love" blinkSeed={1} />
      <Sparks t={t * 0.8} position={[0, 2.5, 0]} color="#ffe066" count={16} />
      <Cam pos={[3.8, 3.6, 9.5]} look={[0.8, 2.6, 0.5]} fov={38} shake={shake} />
    </Backyard>
  );
};

// 34 — "we now own 47 ponies." : crane up over a yard full of ponies
const PONY_COLS = ["#c98f5a", "#f1e3d3", "#5a3b22", "#e0b07a", "#8d8d8d", "#ffffff", "#2b2b2b", "#d9a066"];
const MANES = ["#5a3519", "#f4a3c4", "#ffd166", "#222222", "#a0a0a0", "#8ecae6"];
export const S34: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const herd = useMemo(() => {
    const r = rng(47);
    const out: { p: V3; ry: number; c: string; m: string; g: number; s: number }[] = [];
    while (out.length < 47) {
      const p: V3 = [(r() - 0.5) * 50, 0, -26 + r() * 46];
      if (Math.hypot(p[0], p[2] - 6) < 4.5) continue;
      if (out.some((o) => Math.hypot(o.p[0] - p[0], o.p[2] - p[2]) < 4)) continue;
      out.push({ p, ry: r() * Math.PI * 2, c: PONY_COLS[Math.floor(r() * PONY_COLS.length)], m: MANES[Math.floor(r() * MANES.length)], g: r() > 0.75 ? 0.6 : 0, s: r() * 10 });
    }
    return out;
  }, []);
  const k = ease.inOut(prog(t, 0, 2));
  return (
    <Backyard>
      {herd.map((h, i) => (
        <PonyHD key={i} position={h.p} rotation={[0, h.ry, 0]} t={t + h.s} seed={i} color={h.c} mane={h.m} gallop={h.g} />
      ))}
      <C look={DADH} position={[0, 0, 6]} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 4), blend({}, m.facepalm(), into(t, 0.9, 0.3)))} expression="sad" mouth={mouthAt(frame)} blinkSeed={4} />
      <Cam pos={[lerp(1.5, 6, k), lerp(4.8, 46, k), lerp(12.5, 46, k)]} look={v3([0, 4.4, 6], [0, 0, -2], k)} fov={lerp(36, 46, k)} shake={shake} />
    </Backyard>
  );
};

// 35 — "And tomorrow," : calendar push-in
export const S35: React.FC<ShotProps> = ({ t, shake }) => (
  <HomeKitchen>
    <Calendar position={[-11.8, 6.2, -2]} rotation={[0, Math.PI / 2, 0]} />
    <Cam pos={[lerp(-3.5, -5.2, ease.out(prog(t, 0, 0.71))), 5.4, -2]} look={[-11.8, 5.6, -2]} fov={40} shake={shake} />
  </HomeKitchen>
);

// 36 — "he's going to ask" : son twirling the car keys
export const S36: React.FC<ShotProps> = ({ t, shake }) => {
  const p: V3 = [-6, 0, 15.5];
  const f = faceCam(p, SON, 4.2, 0.4, 0.1);
  return (
    <Driveway>
      <CarHD position={[-12.5, 0, 9]} />
      <C look={SON} position={p} rotation={[0, 0.4, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.9, 0.1, -0.1], neck: [0.05, 0.1, 0] })} expression="grin" glow={0.35} holdR={<group rotation={[t * 24, 0, 0]}><Keys scale={1.1} /></group>} blinkSeed={1} />
      <Cam pos={[f.pos[0], f.pos[1] - 0.3, f.pos[2]]} look={[p[0] - 0.4, f.look[1] - 0.2, p[2]]} fov={38} shake={shake} />
    </Driveway>
  );
};

const MOMK: V3 = [-1.6, 0, -6.8];
// 37 — "his mom if he can" : mom at the counter turns around, smiling
export const S37: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0.05, 0.4));
  return (
    <HomeKitchen>
      <C look={castHD.mom} position={MOMK} rotation={[0, lerp(Math.PI, 0.2, turn), 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} />
      <Cam pos={[0.4, 5, lerp(-0.4, -1.2, t / 0.62)]} look={[-1.6, 4.3, -6.8]} fov={36} shake={shake} />
    </HomeKitchen>
  );
};

// 38 — "drive." (boom) : mom's face drops, punch-in
export const S38: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.21;
  const k = ease.out(prog(t, hit, hit + 0.15));
  const f = faceCam(MOMK, castHD.mom, lerp(4.4, 2.3, k), 0.2, 0.05);
  return (
    <HomeKitchen>
      <C look={castHD.mom} position={MOMK} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 2), blend({}, m.cover(), into(t, hit + 0.1, 0.3)))} expression={t < hit ? "smile" : "shock"} blinkSeed={2} />
      <Cam pos={f.pos} look={f.look} fov={36} shake={shake} roll={k * 0.08} />
    </HomeKitchen>
  );
};

// 39 — "Comment what you would say no to." : dad points at you, son powers up behind
export const S39: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const p: V3 = [-0.6, 0, -2.4];
  const sp: V3 = [3, 0, -6.2];
  return (
    <LivingRoomHD>
      <C look={DADH} position={p} pose={layer(m.idle(t, 4), blend({}, m.pointCam(), into(t, 0.05, 0.3)))} expression="smug" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={SON} position={sp} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 1), m.flex())} expression="grin" glow={0.8} blinkSeed={1} />
      <Aura t={t} position={sp} strength={0.7} height={5} radius={1.5} />
      <Cam pos={[1, 4.6, lerp(7.5, 6.5, t / 1.4)]} look={[1, 3.4, -3.5]} fov={44} shake={shake} />
    </LivingRoomHD>
  );
};
