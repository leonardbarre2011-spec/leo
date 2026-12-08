// "Every time my son sneezes, he clones himself" – shot list (CharacterHD, 22 shots).
import React, { useMemo } from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, into, layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Backyard, ClassroomHD, Driveway, HomeKitchen, LivingRoomHD } from "../../engine/sets3";
import { SchoolFront } from "../../engine/sets";
import { Bouquet, ShockRing } from "../../engine/props3";
import { Materialize } from "../../engine/props4";
import { CloneCrowd, crowdSpots, FridgeHD, Pollen, SneezeBurst, TestPaper } from "../../engine/props5";
import { Sparks } from "../../engine/fx";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const MAX = castHD.cloneKid;
const DAD = castHD.dadHome;
const hc = (l: LookHD) => headCenterHD(l);

/** close-up framing: head in the upper third, captions land on the chest */
const faceCam = (pos: V3, l: LookHD, dist: number, yaw = 0, up = 0.15): { pos: V3; look: V3 } => {
  const h = pos[1] + hc(l);
  const sgn = dist < 0 ? -1 : 1;
  const d = sgn * Math.max(Math.abs(dist) * 1.3, 4.6 * Math.max(0.75, l.size));
  return { pos: [pos[0] + Math.sin(yaw) * d, h + up + 0.1, pos[2] + Math.cos(yaw) * d], look: [pos[0], h - 0.75 * l.size, pos[2]] };
};

/** sneeze pose: wind-up (head back) then snap forward. k: 0 rest → 1 wound up; snap 0..1 */
const sneezePose = (k: number, snap: number) => ({
  neck: [-0.5 * k + 0.55 * snap, 0, 0] as V3,
  torso: [-0.15 * k + 0.3 * snap, 0, 0] as V3,
  lShoulder: [-0.4 * k - 1.6 * snap, -0.3 * snap, 0] as V3,
  rShoulder: [-0.4 * k - 1.6 * snap, 0.3 * snap, 0] as V3,
});
const snapAt = (t: number, s: number) => (t < s ? 0 : Math.exp(-(t - s) * 6) * 1);
const windAt = (t: number, a: number, s: number) => (t < s ? ease.in(prog(t, a, s)) : 0);

/** head-height sneeze burst for a character standing at pos facing ry */
const Achoo: React.FC<{ t: number; pos: V3; ry: number; l?: LookHD; size?: number; seed?: number; reach?: number }> = ({ t, pos, ry, l = MAX, size = 1, seed, reach }) => (
  <group position={[pos[0], pos[1] + hc(l) - 0.25, pos[2]]} rotation={[0, ry, 0]}>
    <SneezeBurst t={t} position={[0, 0, 0.7]} rotation={[0.25, 0, 0]} size={size} seed={seed} reach={reach} />
  </group>
);

/* ------------------------------- living room ------------------------------- */
const MAXP: V3 = [0, 0, -3];

// 1 — "Every time my son" : pollen tickles his nose, he winds up
export const K01: React.FC<ShotProps> = ({ t, shake }) => {
  const k = windAt(t, 0.25, 0.9);
  const f = faceCam(MAXP, MAX, 5.2, 0.35);
  return (
    <LivingRoomHD sign={false}>
      <Pollen t={t} position={[0, 2.5, -3]} area={[6, 4, 5]} count={50} />
      <C look={MAX} position={MAXP} pose={layer(m.idle(t, 1), sneezePose(k, 0))} expression={k > 0.4 ? "sneeze" : "smile"} blinkSeed={1} />
      <Cam pos={[f.pos[0] * lerp(1, 0.85, t), f.pos[1], lerp(f.pos[2] + 1, f.pos[2] - 0.6, t / 0.9)]} look={f.look} fov={40} shake={shake} />
    </LivingRoomHD>
  );
};

// 2 — "sneezes," : ACHOO close-up, mist burst toward camera side
export const K02: React.FC<ShotProps> = ({ t, shake }) => {
  const s = 0.12;
  const f = faceCam(MAXP, MAX, 4.6, 1.45);
  return (
    <LivingRoomHD sign={false}>
      <C look={MAX} position={MAXP} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), sneezePose(windAt(t, -0.5, s), snapAt(t, s)))} expression="sneeze" blinkSeed={1} />
      <Achoo t={t - s} pos={MAXP} ry={0} size={0.9} reach={0.4} />
      <Cam pos={f.pos} look={[f.look[0], f.look[1] + 0.3, f.look[2] + 0.8]} fov={48} shake={shake + snapAt(t, s) * 0.15} />
    </LivingRoomHD>
  );
};

// 3 — "he clones himself." (boom 0.54) : a second Max pops out of the mist
export const K03: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = 0.54;
  const p = prog(t, 0.05, hit);
  return (
    <LivingRoomHD sign={false}>
      <SneezeBurst t={t + 0.25} position={[0.3, 3.6, -2.6]} rotation={[0.2, 0.6, 0]} size={1.3} />
      <C look={MAX} position={[-1.6, 0, -3]} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 1), blend({}, { neck: [0, 0.6, 0], torso: [0, 0.2, 0] }, prog(t, 0.4, 0.7)))} expression={t > hit ? "shock" : "sneeze"} blinkSeed={1} />
      <Materialize p={p} t={t} position={[1.8, 0, -3]} size={2.2}>
        <C look={MAX} rotation={[0, -0.35, 0]} pose={layer(m.idle(t, 7), blend({}, m.armsUp(), into(t, hit, 0.25)))} expression="grin" blinkSeed={7} />
      </Materialize>
      <ShockRing t={t - hit} position={[1.8, 0.05, -3]} />
      <Cam pos={[lerp(0.6, 0.2, t), 4.2, lerp(7.5, 6.4, ease.out(prog(t, 0, 1)))]} look={[0, 2.9, -3]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

// 4 — "One sneeze," : dad between two identical sons, looking from one to the other
export const K04: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const look = Math.sin(t * 9) > 0 ? 0.55 : -0.55;
  return (
    <LivingRoomHD sign={false}>
      <C look={DAD} position={[0, 0, -4]} pose={layer(m.idle(t, 4), { neck: [0.15, look, 0] })} expression="shock" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={MAX} position={[-2.9, 0, -2.6]} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="grin" blinkSeed={1} />
      <C look={MAX} position={[2.9, 0, -2.6]} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="grin" blinkSeed={1} />
      <Cam pos={[0, 5.4, lerp(7.5, 7, t * 2)]} look={[0, 4.1, -3.5]} fov={44} shake={shake} />
    </LivingRoomHD>
  );
};

// 5 — "two sons." : both flex in perfect sync
export const K05: React.FC<ShotProps> = ({ t, shake }) => {
  const pose = layer(m.idle(t, 1), blend({}, m.flex(), into(t, 0.05, 0.25)));
  return (
    <LivingRoomHD sign={false}>
      <C look={MAX} position={[-1.3, 0, -3]} rotation={[0, 0.2, 0]} pose={pose} expression="smug" blinkSeed={1} />
      <C look={MAX} position={[1.3, 0, -3]} rotation={[0, -0.2, 0]} pose={pose} expression="smug" blinkSeed={1} />
      <Sparks t={t * 0.8} position={[0, 4.5, -2.8]} color="#ffd23f" count={12} />
      <Cam pos={[0, 4.1, lerp(5.6, 5, t)]} look={[0, 3.3, -3]} fov={42} shake={shake} />
    </LivingRoomHD>
  );
};

/* ------------------------------- backyard ------------------------------- */
// 6 — "Then allergy season hit." (riser) : pollen storm, sneeze → clone, sneeze → clone
const YARD_POPS: [number, V3, number][] = [
  [0.25, [3.2, 0, 1], -0.4],
  [0.62, [-3.4, 0, 0.6], 0.5],
  [0.95, [1.2, 0, -3.4], 0.1],
  [1.2, [-1.6, 0, -4.2], 0.3],
];
export const K06: React.FC<ShotProps> = ({ t, shake }) => {
  const sn = YARD_POPS.reduce((a, [s]) => (t >= s - 0.05 ? s : a), -9);
  return (
    <Backyard>
      <Pollen t={t} position={[0, 0.5, 0]} area={[16, 8, 14]} count={130} />
      <C look={MAX} position={[0, 0, 0]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), sneezePose(0, snapAt(t, sn)))} expression="sneeze" blinkSeed={1} />
      {YARD_POPS.map(([s, p, ry], i) => (
        <React.Fragment key={i}>
          <Achoo t={t - s} pos={[0, 0, 0]} ry={Math.atan2(p[0], p[2])} size={0.8} seed={i + 3} />
          <Materialize p={prog(t, s, s + 0.22)} t={t - s} position={p} size={2}>
            <C look={MAX} rotation={[0, ry, 0]} pose={layer(m.idle(t, i + 2), m.armsUp())} expression="grin" blinkSeed={i + 2} />
          </Materialize>
        </React.Fragment>
      ))}
      <Cam pos={[lerp(2, -2, t / 1.39), lerp(5.5, 7.5, t / 1.39), lerp(12, 15, t / 1.39)]} look={[0, 2.6, -1]} fov={42} shake={shake + t * 0.03} />
    </Backyard>
  );
};

/* ------------------------------- driveway crowd ------------------------------- */
const LAWN: V3 = [-2, 0, 9];

// 7 — "Now we have 47." (boom @ 0.64) : dad CU at the door, then crane up over the lawn of clones
export const K07: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const spots = useMemo(() => crowdSpots(44, { center: LAWN, rect: [24, 13], inner: 2.6, seed: 3, face: [0, 0, 30] }), []);
  const up = ease.inOut(prog(t, 0.3, 1.3));
  const dadP: V3 = [0.8, 0.6, 2.2];
  return (
    <Driveway>
      <C look={DAD} position={dadP} pose={layer(m.idle(t, 4), m.facepalm())} expression="shock" mouth={mouthAt(frame)} blinkSeed={4} />
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.45} arms={t > 0.64 ? 1 : 0} />
      <C look={MAX} position={[-3.5, 0, 12.5]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 2), m.armsUp())} expression="grin" blinkSeed={2} />
      <C look={MAX} position={[2.5, 0, 13]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 5), m.flex())} expression="grin" blinkSeed={5} />
      <Cam pos={[lerp(1.2, -2, up), lerp(4.6, 26, up), lerp(8.5, 34, up)]} look={[lerp(0.8, -2, up), lerp(4.4, 1, up), lerp(2.2, 7, up)]} fov={lerp(40, 46, up)} shake={shake} />
    </Driveway>
  );
};

/* ------------------------------- kitchen ------------------------------- */
const FR: V3 = [-10.2, 0, -8.6];

// 8 — "They emptied the fridge" : clones swarm the open fridge
export const K08: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => crowdSpots(9, { center: [-4, 0, -3.5], rect: [6, 5], seed: 8, face: FR }), []);
  return (
    <HomeKitchen fridge={false} jar={false}>
      <FridgeHD position={FR} open={prog(t, 0, 0.25)} full={1 - prog(t, 0.2, 0.69)} />
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.5} arms={0.4} />
      <C look={MAX} position={[-9.6, 0, -5.4]} rotation={[0, Math.PI - 0.2, 0]} pose={layer(m.idle(t, 1), m.reachUp())} expression="grin" blinkSeed={1} />
      <C look={MAX} position={[-7.4, 0, -5.8]} rotation={[0, -2.4, 0]} pose={layer(m.idle(t, 3), m.holdOut())} expression="grin" blinkSeed={3} />
      <Cam pos={[-1, 8.5, 7]} look={[-8, 3.2, -6.6]} fov={46} shake={shake} />
    </HomeKitchen>
  );
};

// 9 — "in 8 seconds." : empty fridge, one clone chewing, dad holds up the empty milk
export const K09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen fridge={false} jar={false}>
    <FridgeHD position={FR} open={1} full={0} />
    <C look={MAX} position={[-9.2, 0, -4.8]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="smug" mouth={(Math.sin(t * 16) + 1) * 0.25} blinkSeed={1} />
    <C look={DAD} position={[-5.4, 0, -4.4]} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 4), m.shrug())} expression="sad" mouth={mouthAt(frame)} blinkSeed={4} />
    <Cam pos={[lerp(-5.6, -6.2, t / 1.15), 5.4, lerp(4.2, 3.4, t / 1.15)]} look={[-7.8, 3.6, -6]} fov={42} shake={shake} />
  </HomeKitchen>
);

/* ------------------------------- school ------------------------------- */
// 10 — "So we sent them all to school." : a parade of identical kids marching in
export const K10: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => crowdSpots(36, { center: [0, 0, 4], rect: [14, 16], seed: 12, face: [0, 0, -14] }), []);
  const moved = spots.map((s) => ({ ...s, p: [s.p[0], 0, s.p[2] - t * 2.6] as V3 }));
  return (
    <SchoolFront showDetector={false}>
      <CloneCrowd look={MAX} spots={moved} t={t} jump={0.35} />
      {[-5.5, 5.5].map((x, i) => (
        <C key={x} look={MAX} position={[x, 0, 12.5 - t * 2.6]} rotation={[0, Math.PI, 0]} pose={m.walk(t + i * 0.3, 1.2)} expression="grin" blinkSeed={i} />
      ))}
      <Cam pos={[lerp(5, 3, t / 1.31), 7.5, 26]} look={[0, 3.5, 0]} fov={46} shake={shake} />
    </SchoolFront>
  );
};

// 11 — "Same face. Same name." : truck along a row of identical faces
export const K11: React.FC<ShotProps> = ({ t, shake }) => {
  const xs = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5];
  const cx = lerp(-5.5, 4.5, t / 1.29);
  return (
    <ClassroomHD board="ROLL CALL:  MAX  MAX  MAX  MAX">
      {xs.map((x, i) => (
        <C key={x} look={MAX} position={[x, 0, 0.5]} pose={layer(m.idle(t, i), m.raiseR())} expression="grin" blinkSeed={1} />
      ))}
      <Cam pos={[cx, hc(MAX) + 0.6, 8.5]} look={[cx + 0.6, hc(MAX) - 0.6, 0]} fov={40} shake={shake} />
    </ClassroomHD>
  );
};

// 12 — "Same desk." : six of them piled on ONE desk
const DESK: V3 = [0, 0, 0];
export const K12: React.FC<ShotProps> = ({ t, shake }) => {
  const stack: [V3, V3][] = [
    [[-1.3, 0, 1.6], [0, 0.2, 0]],
    [[1.4, 0, 1.6], [0, -0.2, 0]],
    [[0, 2.6, 0.2], [0, 0, 0]],
    [[-1.6, 2.6, -0.1], [0, 0.3, 0.12]],
    [[1.6, 2.6, -0.1], [0, -0.3, -0.12]],
    [[0, 5.3, -0.3], [0, 0, 0]],
  ];
  return (
    <ClassroomHD board="ROLL CALL:  MAX  MAX  MAX  MAX">
      <group position={DESK}>
        <mesh position={[0, 2.5, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.2, 2.6]} />
          <meshStandardMaterial color="#c79a5c" roughness={0.6} />
        </mesh>
        {[[-2.1, -1.1], [2.1, -1.1], [-2.1, 0.9], [2.1, 0.9]].map(([x, z], i) => (
          <mesh key={i} position={[x, 1.2, z]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 2.4, 8]} />
            <meshStandardMaterial color="#8a8f96" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>
      {stack.map(([p, r], i) => (
        <C key={i} look={MAX} position={[p[0], p[1] + Math.abs(Math.sin(t * 5 + i)) * 0.06, p[2]]} rotation={r} pose={i >= 2 ? layer(m.sit(), { neck: [0, 0, Math.sin(t * 4 + i) * 0.1] }) : m.idle(t, i)} expression={i % 2 ? "grin" : "smug"} blinkSeed={1} />
      ))}
      <Cam pos={[lerp(2, 1.2, t / 0.61), 6.6, 15]} look={[0, 5.2, 0]} fov={46} shake={shake} />
    </ClassroomHD>
  );
};

// 13 — "Every single one got an A PLUS." : rows of clones holding up A+ tests
export const K13: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => {
    const out = [] as { p: V3; ry: number; ph: number }[];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) out.push({ p: [-7.5 + c * 3, 0, -1 - r * 2.4] as V3, ry: 0, ph: r * 1.7 + c });
    return out;
  }, []);
  const papers = into(t, 0.55, 0.3);
  return (
    <ClassroomHD board="TEST RESULTS:  A+  A+  A+">
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.25 * papers} arms={papers} />
      {spots.map((s, i) => (
        <TestPaper key={i} position={[s.p[0], s.p[1] + lerp(3.2, 6.6, papers) * MAX.size + Math.abs(Math.sin(t * 7 + s.ph)) * 0.2 * papers, s.p[2] + 0.5]} scale={1.1} rotation={[0, 0, Math.sin(t * 5 + s.ph) * 0.1]} />
      ))}
      <C look={MAX} position={[0, 0, 3.4]} pose={layer(m.idle(t, 1), blend({}, m.raiseR(), papers))} expression="grin" holdR={<TestPaper position={[0, -0.2, 0.3]} rotation={[-Math.PI / 2, 0, 0]} scale={1.2} />} blinkSeed={1} />
      <Cam pos={[0, 5.6, lerp(11.5, 10.2, t / 1.7)]} look={[0, 4.4, -2]} fov={46} shake={shake} />
    </ClassroomHD>
  );
};

// 14 — "The teacher quit." (boom @ 0.52) : she throws the papers in the air and storms off
export const K14: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = 0.52;
  const TP: V3 = [0, 0, 0];
  const f = faceCam(TP, castHD.teacher, 5.2, 0.2);
  const papers = Array.from({ length: 10 }, (_, i) => i);
  return (
    <ClassroomHD board="TEST RESULTS:  A+  A+  A+">
      <C look={castHD.teacher} position={[TP[0] + (t > hit + 0.25 ? (t - hit - 0.25) * 9 : 0), 0, TP[2]]} rotation={[0, t > hit + 0.25 ? 1.5 : 0, 0]} pose={t > hit + 0.25 ? m.walk(t, 1.6) : layer(m.idle(t, 7), blend({}, m.armsUp(), into(t, hit - 0.15, 0.2)))} expression="angry" mouth={mouthAt(frame) * 0.6} blinkSeed={7} />
      {papers.map((i) => {
        const tt = Math.max(0, t - hit + 0.05);
        return <TestPaper key={i} position={[Math.sin(i * 2.3) * tt * 3, 6.5 + tt * 3 - tt * tt * 2.2, Math.cos(i * 1.7) * tt * 2]} rotation={[tt * (i + 2), tt * 3, i]} scale={tt > 0 ? 1 : 0.001} />;
      })}
      <Cam pos={[f.pos[0], f.pos[1] + 0.4, f.pos[2] + lerp(1.5, 0, t)]} look={[f.look[0], f.look[1] + 0.4, f.look[2]]} fov={44} shake={shake} />
    </ClassroomHD>
  );
};

/* ------------------------------- grandma ------------------------------- */
const DOOR: V3 = [0.8, 0.6, 1.8];
const GMA: V3 = [0.8, 0, 6.2];

// 15 — "Then grandma came over" : grandma walks up the path with flowers, Max opens the door
export const K15: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(10, GMA[2], ease.out(prog(t, 0, 0.8)));
  return (
    <Driveway>
      <C look={castHD.grandma} position={[GMA[0], 0, z]} rotation={[0, Math.PI, 0]} pose={t < 0.8 ? layer(m.walk(t, 0.8), { rShoulder: [-1.2, 0, 0] }) : layer(m.idle(t, 9), m.holdItem())} expression="smile" holdR={<Bouquet rotation={[1.2, 0, 0]} scale={0.9} />} blinkSeed={9} />
      <C look={MAX} position={DOOR} pose={layer(m.idle(t, 1), m.raiseR())} expression="grin" blinkSeed={1} />
      <Cam pos={[9, 6, 19]} look={[0.8, 3.2, 4]} fov={40} shake={shake} />
    </Driveway>
  );
};

// 16 — "with flowers." (riser) : bouquet close-up, pollen puffing, Max's nose twitching
export const K16: React.FC<ShotProps> = ({ t, shake }) => {
  const k = prog(t, 0.4, 1.49);
  const f = faceCam(DOOR, MAX, 4.0, 0.5);
  return (
    <Driveway>
      <Bouquet position={[DOOR[0] + 0.2, DOOR[1] + 3.3, DOOR[2] + 1.6]} rotation={[0.9, 0.3, 0]} scale={1.1} />
      <Pollen t={t} position={[DOOR[0], DOOR[1] + 3, DOOR[2] + 1.2]} area={[2.4, 2.4, 2.4]} count={28} />
      <C look={MAX} position={DOOR} pose={layer(m.idle(t, 1), { neck: [Math.sin(t * 22) * 0.04 * k, 0, 0] })} expression={k > 0.5 ? "sneeze" : "shock"} blinkSeed={1} />
      <Cam pos={[f.pos[0], f.pos[1], lerp(f.pos[2], f.pos[2] - 1.2, ease.in(k))]} look={f.look} fov={lerp(40, 34, k)} shake={shake + k * 0.03} />
    </Driveway>
  );
};

// 17 — "Ah... ah..." : Max and a dozen clones behind him all wind up together
export const K17: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => crowdSpots(14, { center: [0.8, 0, 9], rect: [16, 8], inner: 2.5, seed: 21, face: [0.8, 0, 30] }), []);
  const k = ease.inOut(prog(t, 0, 0.45));
  return (
    <Driveway>
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0} expression="sneeze" />
      <C look={MAX} position={[0.8, 0, 9]} pose={layer(m.idle(t, 1), sneezePose(k, 0))} expression="sneeze" blinkSeed={1} />
      <C look={castHD.grandma} position={[0.8, 0, 14]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 9), m.holdItem())} expression="shock" holdR={<Bouquet rotation={[1.2, 0, 0]} scale={0.9} />} blinkSeed={9} />
      <Cam pos={[8, 3.6, 21]} look={[0.8, 3.6, 9]} fov={40} shake={shake} />
    </Driveway>
  );
};

// 18 — "ACHOO!" (big boom) : everyone sneezes at once, grandma blown back
export const K18: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => crowdSpots(14, { center: [0.8, 0, 9], rect: [16, 8], inner: 2.5, seed: 21, face: [0.8, 0, 30] }), []);
  const s = 0.03;
  const blown = ease.out(prog(t, s, 0.5));
  return (
    <Driveway>
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.2} expression="sneeze" />
      {spots.slice(0, 8).map((sp, i) => (
        <Achoo key={i} t={t - s - i * 0.02} pos={sp.p} ry={sp.ry} size={0.9} seed={i + 4} />
      ))}
      <C look={MAX} position={[0.8, 0, 9]} pose={layer(m.idle(t, 1), sneezePose(0, snapAt(t, s)))} expression="sneeze" blinkSeed={1} />
      <Achoo t={t - s} pos={[0.8, 0, 9]} ry={0} size={1.6} />
      <C look={castHD.grandma} position={[0.8, 0, 14 + blown * 3.5]} rotation={[-0.4 * blown, Math.PI, 0]} pose={layer(m.idle(t, 9), m.armsUp())} expression="shock" blinkSeed={9} />
      <Cam pos={[3.6, 3.2, lerp(23, 25, blown)]} look={[0.8, 3.4, 9]} fov={44} shake={shake} />
    </Driveway>
  );
};

// 19 — "Now there are 300." : aerial, the whole street flooded with clones
export const K19: React.FC<ShotProps> = ({ t, shake }) => {
  const spots = useMemo(() => crowdSpots(300, { center: [0, 0, 6], rect: [76, 44], inner: 0, seed: 33 }).filter((s) => !(Math.abs(s.p[0]) < 9 && s.p[2] < 0)), []);
  const k = ease.inOut(prog(t, 0, 1.39));
  return (
    <Driveway>
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.6} arms={0.8} />
      <Cam pos={[lerp(14, 22, k), lerp(30, 44, k), lerp(46, 58, k)]} look={[0, 0, 4]} fov={46} shake={shake} />
    </Driveway>
  );
};

// 20 — "Comment if I should buy a bigger house." : dad in front, clones everywhere behind
export const K20: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const spots = useMemo(() => crowdSpots(60, { center: [0, 0, 4], rect: [40, 12], inner: 3.2, seed: 44, face: [0, 0, 40] }), []);
  const dadP: V3 = [0, 0, 12];
  return (
    <Driveway>
      <CloneCrowd look={MAX} spots={spots} t={t} jump={0.5} arms={0.6} />
      <C look={DAD} position={dadP} pose={layer(m.idle(t, 4), blend({}, m.pointCam(), into(t, 0.15, 0.3)))} expression="smug" mouth={mouthAt(frame)} blinkSeed={4} />
      <C look={MAX} position={[-3, 0, 13]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 2), m.armsUp())} expression="grin" blinkSeed={2} />
      <C look={MAX} position={[3, 0, 13]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 6), m.armsUp())} expression="grin" blinkSeed={6} />
      <Cam pos={[0, 5.6, lerp(23, 21.5, t / 1.6)]} look={[0, 5, 6]} fov={46} shake={shake} />
    </Driveway>
  );
};
