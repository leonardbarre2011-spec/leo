// "My son is a human MAGNET!" – shot list.
// Every shot gets `t` (seconds since the shot started) and `T` (global seconds).
import React, { useMemo } from "react";
import { Character, type V3 } from "../../engine/Character";
import { cast } from "../../engine/cast";
import { add, clamp, ease, lerp, mix, noise, poses, prog, v3 } from "../../engine/anim";
import { Cam } from "../../engine/Stage";
import { BankStreet, Classroom, HospitalRoom, Kitchen, LivingRoom, Playground, SchoolFront, Space, Suburb, TV } from "../../engine/sets";
import { Bill, Bowl, Car, CerealBox, Fork, MoneyBag, Satellite, Spoon, Box } from "../../engine/props";
import { Explosion, MagnetWaves, Sparks } from "../../engine/fx";
import { rng } from "../../engine/textures";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };

const mouthAt = (frame: number) => (mouthData as number[])[Math.min(frame, (mouthData as number[]).length - 1)] ?? 0;

/* ---------- flying cutlery helper ---------- */

type Flyer = { from: V3; to: V3; delay: number; kind: "fork" | "spoon"; spin: V3; end: V3 };

const makeFlyers = (seed: number, n: number, targets: V3[], spread = 14, height = 6, start = 0, stagger = 0.6): Flyer[] => {
  const r = rng(seed);
  return Array.from({ length: n }).map((_, i) => {
    const side = r() > 0.5 ? 1 : -1;
    const to = targets[i % targets.length];
    return {
      from: [side * (spread * 0.6 + r() * spread), 1 + r() * height, (r() - 0.6) * spread] as V3,
      to: [to[0] + (r() - 0.5) * 0.25, to[1] + (r() - 0.5) * 0.25, to[2]] as V3,
      delay: start + r() * stagger,
      kind: r() > 0.45 ? "fork" : "spoon",
      spin: [r() * 12, r() * 12, r() * 12] as V3,
      end: [(r() - 0.5) * 0.6, (r() - 0.5) * 0.6, Math.PI / 2 + (r() - 0.5) * 1.2] as V3,
    };
  });
};

const Flyers: React.FC<{ t: number; items: Flyer[]; dur?: number }> = ({ t, items, dur = 0.38 }) => (
  <>
    {items.map((f, i) => {
      const p = prog(t, f.delay, f.delay + dur);
      if (t < f.delay - 0.02) return null;
      const k = ease.in(p);
      const pos = v3(f.from, f.to, k);
      const landed = p >= 1;
      const wob = landed ? Math.sin((t - f.delay - dur) * 40) * Math.exp(-(t - f.delay - dur) * 8) * 0.3 : 0;
      const rot: V3 = landed ? [f.end[0] + wob, f.end[1], f.end[2]] : [f.spin[0] * t, f.spin[1] * t, f.spin[2] * t];
      return f.kind === "fork" ? <Fork key={i} position={pos} rotation={rot} scale={0.8} /> : <Spoon key={i} position={pos} rotation={rot} scale={0.8} />;
    })}
  </>
);

// points on the kid's body (kid standing at origin, facing +z), front surface
const kidFront = (x: number, z: number): V3[] => [
  [x - 0.45, 2.9, z + 0.45],
  [x + 0.4, 2.6, z + 0.45],
  [x, 3.2, z + 0.45],
  [x - 0.2, 2.3, z + 0.45],
  [x + 0.55, 3.1, z + 0.45],
  [x - 0.6, 2.4, z + 0.45],
  [x + 0.2, 4.2, z + 0.6],
  [x - 0.35, 1.6, z + 0.4],
  [x + 0.35, 1.2, z + 0.4],
  [x - 1.05, 2.8, z + 0.3],
  [x + 1.05, 2.5, z + 0.3],
  [x, 2.0, z + 0.45],
];

/* ================================================================== */

// 1 — "My son is a human magnet."
export const S01_Intro: React.FC<ShotProps> = ({ t, shake }) => {
  const items = useMemo(() => makeFlyers(1, 12, kidFront(0, 2), 12, 5, 0.3, 1.0), []);
  return (
    <Suburb>
      <Character look={cast.son} position={[0, 0, 2]} pose={add(poses.idle(t), t > 0.5 ? { lShoulder: [0, 0, 0.3], rShoulder: [0, 0, -0.3] } : {})} expression={t > 0.9 ? "grin" : "smile"} />
      <MagnetWaves t={t} position={[0, 2.8, 2]} strength={0.8} />
      <Flyers t={t} items={items} />
      <Cam pos={[lerp(1.5, 0.6, ease.out(prog(t, 0, 1.7))), 3.6, lerp(15, 10.5, ease.inOut(prog(t, 0, 1.7)))]} look={[0, 2.9, 2]} fov={40} shake={shake} />
    </Suburb>
  );
};

// 2 — "When he was born, every fork in the hospital flew at him."
export const S02_Born: React.FC<ShotProps> = ({ t, shake }) => {
  const babyPos: V3 = [-3, 1.9, -4];
  const targets: V3[] = [
    [-3.25, 3.0, -3.55],
    [-2.75, 2.75, -3.55],
    [-3, 3.3, -3.55],
    [-3.5, 2.6, -3.6],
    [-2.5, 3.1, -3.6],
    [-3.1, 3.7, -3.45],
  ];
  const items = useMemo(() => makeFlyers(2, 14, targets, 14, 8, 1.15, 1.4), []);
  return (
    <HospitalRoom fanSpin={t * 4}>
      <Character look={cast.babySon} position={babyPos} pose={add(poses.idle(t), poses.raiseR())} expression={t > 1.2 ? "shock" : "smile"} />
      <Character look={cast.nurse} position={[3.2, 0, -2.5]} rotation={[0, -0.6, 0]} pose={t > 1.3 ? poses.armsUp() : poses.idle(t)} expression={t > 1.3 ? "shock" : "smile"} blinkSeed={3} />
      <Flyers t={t} items={items} />
      <Cam pos={[lerp(2, -0.5, ease.inOut(prog(t, 0, 3))), lerp(6, 4.6, ease.inOut(prog(t, 0, 3))), lerp(13, 4.2, ease.inOut(prog(t, 0, 3)))]} look={[-2.2, 2.8, -4]} fov={38} shake={shake} />
    </HospitalRoom>
  );
};

// 3 — "The nurse had to peel him off the ceiling fan."
export const S03_Fan: React.FC<ShotProps> = ({ t, shake }) => {
  const spin = t * 5.5;
  const R = 2.3;
  return (
    <HospitalRoom fanSpin={spin}>
      <group position={[0, 12 - 1.45, -1]} rotation={[0, spin, 0]}>
        <Character look={cast.babySon} position={[R, -1.6, 0]} rotation={[0, Math.PI / 2, 0]} pose={poses.spread()} expression={t > 1.4 ? "dizzy" : "grin"} />
      </group>
      <Character
        look={cast.nurse}
        position={[2.8, 0, 1.6]}
        rotation={[0, -0.5 + 0.2 * Math.sin(t * 5.5), 0]}
        pose={add(poses.reachUp(), { bob: Math.abs(Math.sin(t * 7)) * 0.35, lKnee: [0.3, 0, 0], rKnee: [0.3, 0, 0] })}
        expression="shock"
        blinkSeed={3}
      />
      <Cam pos={[3.2, 1.2, 11]} look={[0, 8.2, -1]} fov={46} shake={shake} />
    </HospitalRoom>
  );
};

// 4 — "At breakfast, he doesn't grab his spoon. The spoon grabs him."
export const S04_Breakfast: React.FC<ShotProps> = ({ t, shake }) => {
  // spoon jumps at ~T=8.95 (t=2.15) and hits the cheek at t=2.45
  const jump = prog(t, 2.1, 2.45);
  const spoonStart: V3 = [0.6, 2.55, -1.2];
  const cheek: V3 = [0.42, 4.08, -1.98];
  const k = ease.in(jump);
  const spoonPos: V3 = jump <= 0 ? spoonStart : v3(spoonStart, cheek, k);
  const arc = Math.sin(k * Math.PI) * 0.8;
  const hit = t - 2.45;
  const lean = hit > 0 ? Math.exp(-hit * 6) * 0.25 : 0;
  const push = ease.out(prog(t, 2.2, 2.6));
  return (
    <Kitchen>
      <Character
        look={cast.son}
        position={[0, 0.05, -2.4]}
        pose={add(poses.sit(), { lShoulder: [-0.3, 0, 0.2], rShoulder: [-0.3, 0, -0.2], lElbow: [-1.2, 0, 0], rElbow: [-1.2, 0, 0], neck: [0, 0, lean] })}
        expression={hit > 0 ? "shock" : "smug"}
      />
      <Bowl position={[0, 2.5, -1]} />
      <CerealBox position={[-2, 2.5, -0.6]} rotation={[0, 0.4, 0]} />
      <Box size={[0.6, 1, 0.6]} color="#ffffff" position={[1.9, 3, -0.5]} r={0.1} />
      <Spoon position={[spoonPos[0], spoonPos[1] + arc, spoonPos[2]]} rotation={hit > 0 ? [0, 0, 1.2] : jump > 0 ? [k * 9, 0, k * 6] : [-Math.PI / 2, 0, 0.3]} scale={0.8} />
      {hit > 0 ? <Sparks t={hit} position={cheek} /> : null}
      <Cam pos={[lerp(0.5, 0.3, push), lerp(4.6, 4.3, push), lerp(7.5, 3.4, push)]} look={[0.15, 3.6, -2]} fov={38} shake={shake} />
    </Kitchen>
  );
};

// 5 — "First day of school, he walked through the metal detector."
export const S05_School: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(-9, -1.6, prog(t, 0, 2.2));
  const walking = t < 2.2;
  return (
    <SchoolFront alarm={t > 1.9 ? 1 : 0}>
      <Character look={cast.son} position={[0, 0, z]} pose={walking ? poses.walk(t) : poses.idle(t)} expression={t > 1.9 ? "shock" : "smile"} />
      <Cam pos={[3, 3.2, lerp(12, 9, ease.inOut(prog(t, 0, 2.6)))]} look={[0, 3, -3]} fov={40} shake={shake} />
    </SchoolFront>
  );
};

// 5b — "It exploded."
export const S05b_Explode: React.FC<ShotProps> = ({ t, shake }) => {
  const tb = t - 0.32; // detonation
  return (
    <SchoolFront alarm={1} showDetector={tb < 0.02}>
      <Explosion t={tb} position={[0, 0, -2]} size={0.75} />
      <Character
        look={cast.son}
        position={[0, 0, -1.6 + (tb > 0 ? Math.min(tb, 0.2) * 4 : 0)]}
        pose={tb > 0 ? add(poses.armsUp(), { bob: Math.sin(clamp(tb / 0.5) * Math.PI) * 1.2 }) : poses.idle(t)}
        expression={tb > 0.1 ? "dizzy" : "shock"}
      />
      <Cam pos={[6, 5, 21]} look={[0, 4, -2]} fov={44} shake={shake} />
    </SchoolFront>
  );
};

// 6 — "Then Kevin, the bully, cornered him at recess."
export const S06_Kevin: React.FC<ShotProps> = ({ t, shake }) => {
  const kz = lerp(-4, -11.4, ease.out(prog(t, 0, 1.9)));
  const walking = t < 1.9;
  return (
    <Playground>
      <Character look={cast.son} position={[0, 0, -14]} pose={add(poses.idle(t), { lShoulder: [-0.3, 0, 0.3], rShoulder: [-0.3, 0, -0.3], lElbow: [-1.4, 0, 0], rElbow: [-1.4, 0, 0] })} expression="shock" />
      <Character look={cast.kevin} position={[0, 0, kz]} rotation={[0, Math.PI, 0]} pose={walking ? poses.walk(t, 0.8) : add(poses.idle(t), poses.flex())} expression="grin" blinkSeed={2} />
      <Cam pos={[lerp(14, 12, prog(t, 0, 2.3)), 5, lerp(-5, -7, prog(t, 0, 2.3))]} look={[0, 3.2, -12.2]} fov={38} shake={shake} />
    </Playground>
  );
};

// 6b — "Kevin had braces."
export const S06b_Braces: React.FC<ShotProps> = ({ t, shake }) => {
  const glint = Math.max(0, 1 - Math.abs(t - 0.55) * 5);
  return (
    <Playground>
      <Character look={cast.kevin} position={[0, 0, -11.4]} rotation={[0, Math.PI, 0]} pose={add(poses.idle(t), poses.lean(0.15))} expression="grin" blinkSeed={2} />
      {/* glint on the braces */}
      <group position={[0.25, 4.0, -12.62]} scale={glint * 0.16} rotation={[0, 0, t * 4]}>
        <mesh>
          <octahedronGeometry args={[0.5, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh scale={[3, 0.12, 0.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh scale={[0.12, 3, 0.12]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      <Cam pos={[0.2, 4.35, lerp(-16.2, -15.4, t)]} look={[0, 4.3, -11.4]} fov={30} shake={shake} />
    </Playground>
  );
};

// 7 — "CLANK. Kevin's face got stuck to my son's forehead."
export const S07_Clank: React.FC<ShotProps> = ({ t, shake }) => {
  const snap = ease.outBack(prog(t, 0, 0.12));
  const struggle = t > 0.5 ? Math.sin(t * 9) * 0.06 : 0;
  return (
    <Playground>
      <Character look={cast.son} position={[0, 0, -14]} pose={add(poses.idle(t), { neck: [-0.15, 0, 0] })} expression={t > 1.2 ? "smug" : "shock"} />
      <Character
        look={cast.kevin}
        position={[struggle, 0, lerp(-11.0, -11.35, snap)]}
        rotation={[0, Math.PI, 0]}
        pose={{ waist: [0.62 * snap, 0, 0], neck: [0.25 * snap, 0, 0], lShoulder: [0.9 + Math.sin(t * 14) * 0.25 * clamp(t - 0.4), 0, 0.2], rShoulder: [0.9 + Math.cos(t * 13) * 0.25 * clamp(t - 0.4), 0, -0.2], lElbow: [-0.4, 0, 0], rElbow: [-0.4, 0, 0], lHip: [-0.1, 0, 0], rHip: [0.15, 0, 0] }}
        expression={t > 0.3 ? "shock" : "grin"}
        blinkSeed={2}
      />
      <Sparks t={t - 0.02} position={[0.4, 4.2, -13.4]} count={18} />
      <Cam pos={[lerp(8.6, 7.6, prog(t, 0, 2.7)), 4.5, -9.3]} look={[0, 4, -13.3]} fov={34} shake={shake} />
    </Playground>
  );
};

// 7b — "All day."
export const S07b_AllDay: React.FC<ShotProps> = ({ t, shake }) => (
  <Classroom>
    <Character look={cast.son} position={[0, 0, -2.4]} pose={poses.idle(t)} expression="smug" />
    <Character look={cast.kevin} position={[0, 0, 0.25]} rotation={[0, Math.PI, 0]} pose={add(poses.idle(t), { waist: [0.62, 0, 0], neck: [0.25, 0, 0], lShoulder: [0.9, 0, 0.2], rShoulder: [0.9, 0, -0.2], lElbow: [-0.4, 0, 0], rElbow: [-0.4, 0, 0] })} expression="sad" blinkSeed={2} />
    <Character look={cast.teacher} position={[-6.5, 0, -6]} rotation={[0, 0.7, 0]} pose={add(poses.idle(t), poses.shrug())} expression="shock" blinkSeed={5} />
    <Cam pos={[8, 4.5, 2.6]} look={[-0.3, 3.9, -1.8]} fov={40} shake={shake} />
  </Classroom>
);

// 8 — "I said, bro, you wanted to get in his face? Congrats."
export const S08_DadBro: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const point = t > 2.55;
  const pushIn = ease.out(prog(t, 2.55, 2.8));
  return (
    <LivingRoom>
      <Character
        look={cast.dad}
        position={[0, 0, -2]}
        pose={point ? add(poses.idle(t), poses.pointCam()) : add(poses.idle(t), poses.smug())}
        expression={point ? "grin" : "smug"}
        mouth={mouthAt(frame)}
      />
      <Cam pos={[lerp(0.8, 0.3, t / 3.4), lerp(5.2, 5.0, pushIn), lerp(9.5, 8.4, t / 3.4) - pushIn * 2.4]} look={[0, 4.7, -2]} fov={36} shake={shake} />
    </LivingRoom>
  );
};

// 9 — "Then two robbers sped out of the bank."
export const S09_Robbers: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(-8, 34, ease.in(prog(t, 0.1, 2.15)));
  const bills = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 16 }).map(() => ({ d: r() * 1.6, vx: -3 - r() * 4, vy: 2 + r() * 3, vz: (r() - 0.5) * 4, s: r() * 10 }));
  }, []);
  return (
    <BankStreet>
      <Car position={[x, 0, 4]} rotation={[0, Math.PI / 2, 0]} wheelSpin={-t * 20} />
      {bills.map((b, i) => {
        const tt = t - 0.1 - b.d;
        if (tt < 0) return null;
        const cx = lerp(-8, 34, ease.in(prog(0.1 + b.d, 0.1, 2.15)));
        return <Bill key={i} position={[cx + b.vx * tt, Math.max(0.05, 3 + b.vy * tt - 4.9 * tt * tt), 4 + b.vz * tt]} rotation={[b.s * tt, b.s * tt * 0.6, 0]} />;
      })}
      <Cam pos={[2, 3.4, 22]} look={[Math.min(x, 14) * 0.7, 2.6, 3]} fov={42} shake={shake} />
    </BankStreet>
  );
};

// 10 — "My son raised one hand."
export const S10_Raise: React.FC<ShotProps> = ({ t, shake }) => {
  const raise = ease.outBack(prog(t, 0.25, 0.6));
  return (
    <BankStreet>
      <Character look={cast.son} position={[0, 0, 12]} pose={mix(poses.idle(t), poses.raiseR(), raise)} expression={raise > 0.5 ? "smug" : "neutral"} />
      <MagnetWaves t={t} position={[-1.1, 5.2, 12]} strength={raise} />
      <Cam pos={[1.2, 3.4, lerp(19.5, 18.4, t / 1.5)]} look={[0, 3.4, 12]} fov={40} shake={shake} />
    </BankStreet>
  );
};

// 11 — "The getaway car flew backwards down the street and stuck to him like a fridge magnet."
export const S11_CarFly: React.FC<ShotProps> = ({ t, shake }) => {
  const back = ease.in(prog(t, 0.05, 2.0)); // reversing along the road
  const pull = ease.in(prog(t, 2.0, 2.55)); // flies to his back
  const roadPos: V3 = [lerp(38, 7, back), 0, 4];
  const stuckPos: V3 = [0, 1.4, 9.45];
  const pos = pull > 0 ? v3(roadPos, stuckPos, pull) : roadPos;
  const lift = Math.sin(pull * Math.PI) * 2.5;
  const hit = t - 2.55;
  const squash = hit > 0 ? 1 - Math.exp(-hit * 10) * Math.sin(hit * 30) * 0.08 : 1;
  return (
    <BankStreet>
      <Character look={cast.son} position={[0, 0, 12]} pose={hit > 0 ? add(poses.idle(t), poses.smug()) : mix(poses.idle(t), poses.raiseR(), 1 - pull)} expression={hit > 0 ? "smug" : "neutral"} squash={[1, squash, 1]} />
      <Car position={[pos[0], pos[1] + lift, pos[2]]} rotation={[0, Math.PI / 2, pull * 0.0]} wheelSpin={t * 18} />
      <MagnetWaves t={t} position={[0, 3, 12]} strength={1 - clamp(hit)} />
      {hit > 0 ? <Sparks t={hit} position={[0, 3, 10.4]} count={20} /> : null}
      <Cam pos={[lerp(14, 5, ease.inOut(prog(t, 0, 3))), lerp(6, 4.6, prog(t, 0, 4.3)), lerp(30, 25, prog(t, 0, 4.3))]} look={[lerp(12, 0, ease.inOut(prog(t, 0.4, 2.6))), 2.8, 9]} fov={40} shake={shake} />
    </BankStreet>
  );
};

// 12 — "The robbers climbed out and handed ME the money."
export const S12_Money: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const give = ease.inOut(prog(t, 1.15, 1.6));
  const bagFrom: V3 = [2.1, 2.6, -1.0];
  const bagTo: V3 = [1.0, 1.9, 2.3];
  const bag2From: V3 = [-2.1, 2.6, -1.0];
  const bag2To: V3 = [-1.0, 1.9, 2.3];
  return (
    <BankStreet>
      <Character look={cast.dad} position={[0, 0, 1]} pose={add(poses.idle(t), poses.holdOut())} expression={give > 0.5 ? "grin" : "smug"} mouth={mouthAt(frame)} />
      <Character look={cast.robber} position={[2.4, 0, -1.6]} rotation={[0, -0.7, 0]} pose={add(poses.idle(t), poses.holdOut())} expression="sad" blinkSeed={4} />
      <Character look={cast.robber} position={[-2.4, 0, -1.6]} rotation={[0, 0.7, 0]} pose={add(poses.idle(t), poses.holdOut())} expression="sad" blinkSeed={6} />
      <MoneyBag position={v3(bagFrom, bagTo, give)} scale={0.8} />
      <MoneyBag position={v3(bag2From, bag2To, give)} scale={0.8} />
      <Cam pos={[0.5, 4.6, lerp(13, 11, t / 2.9)]} look={[0, 3.6, 0]} fov={40} shake={shake} />
    </BankStreet>
  );
};

// 13 — "Then he sneezed."
export const S13_Sneeze: React.FC<ShotProps> = ({ t, shake }) => {
  const back = ease.out(prog(t, 0.1, 0.55));
  const fwd = ease.outBack(prog(t, 0.62, 0.72));
  const pose = fwd > 0 ? mix(poses.sneezeBack(), poses.sneezeFwd(), fwd) : mix(poses.idle(t), poses.sneezeBack(), back);
  return (
    <Suburb>
      <Character look={cast.son} position={[0, 0, 4]} pose={pose} expression="sneeze" />
      <MagnetWaves t={t * 3} position={[0, 3.5, 4]} strength={fwd * 1.5} />
      <Cam pos={[0.6, 4.1, lerp(9.5, 8.6, t)]} look={[0, 3.6, 4]} fov={38} shake={shake} />
    </Suburb>
  );
};

// 13b — "A satellite fell out of the sky."
export const S13b_Satellite: React.FC<ShotProps> = ({ t, shake }) => {
  const fall = ease.in(prog(t, 0.25, 1.9));
  return (
    <Space earthSpin={t * 0.05}>
      <Satellite position={[lerp(-2, 3, fall), lerp(4, -14, fall), lerp(0, -6, fall)]} rotation={[t * 1.5 * fall, 0.4 + t * 0.4, t * 2 * fall]} burn={fall} scale={0.8} />
      <Cam pos={[0, 2, 18]} look={[0, lerp(1, -3, fall), 0]} fov={46} shake={shake} />
    </Space>
  );
};

// 14 — "It's on our roof now."
export const S14_Roof: React.FC<ShotProps> = ({ t, shake }) => (
  <Suburb
    satellite={
      <group position={[-1.5, 12.4, -6.5]} rotation={[0.6, 0.5, -0.5]}>
        <Satellite scale={1.25} />
      </group>
    }
  >
    {/* smoke from the crash */}
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[-1.5 + Math.sin(i + t) * 0.4, 14 + ((t * 1.2 + i * 0.7) % 2.2) * 1.6, -8]} scale={0.6 + ((t * 1.2 + i * 0.7) % 2.2) * 0.5}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#8d8a86" transparent opacity={0.5 * (1 - ((t * 1.2 + i * 0.7) % 2.2) / 2.2)} flatShading />
      </mesh>
    ))}
    <Character look={cast.son} position={[2, 0, 3]} rotation={[0, -0.3, 0]} pose={add(poses.idle(t), poses.smug())} expression="smug" />
    <Character look={cast.dad} position={[-2.2, 0, 2.6]} rotation={[0, 0.3, 0]} pose={add(poses.idle(t), poses.shrug())} expression="grin" blinkSeed={2} />
    <Cam pos={[0, lerp(6, 4.5, ease.inOut(prog(t, 0, 1))), 18]} look={[0, lerp(11.5, 6, ease.inOut(prog(t, 0, 0.95))), -4]} fov={46} shake={shake} />
  </Suburb>
);

// 14b — "We get four hundred channels."
export const S14b_Channels: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <LivingRoom>
    <TV position={[0, 4.2, 6]} rotation={[0, Math.PI, 0]} />
    <pointLight position={[0, 4.2, 5]} intensity={18} distance={14} color="#bcd8ff" />
    <Character look={cast.dad} position={[-1.7, 0.1, -6.8]} pose={add(poses.sit(), poses.smug())} expression="grin" mouth={mouthAt(frame)} />
    <Character look={cast.son} position={[1.7, 0.4, -6.8]} pose={add(poses.sit(), { lShoulder: [-0.3, 0, 0.2], rShoulder: [-0.3, 0, -0.2] })} expression="love" blinkSeed={3} />
    <Cam pos={[2.5, 4.2, 3]} look={[0, 2.4, -7]} fov={44} shake={shake} />
  </LivingRoom>
);

// 15 — "But there's one thing my son will never attract..."
export const S15_Girl: React.FC<ShotProps> = ({ t, shake }) => {
  const gx = lerp(-12, 2.5, t / 2.55);
  return (
    <Suburb>
      <Character look={cast.son} position={[1.5, 0, 6]} rotation={[0, -0.5, 0]} pose={add(poses.idle(t), poses.flex())} expression="smug" />
      <MagnetWaves t={t} position={[1.5, 2.8, 6]} strength={0.7} />
      <Character look={cast.girl} position={[gx, 0, 8.4]} rotation={[0, Math.PI / 2, 0]} pose={poses.walk(t)} expression="neutral" blinkSeed={4} />
      <Cam pos={[lerp(3, 2.2, t / 2.55), 3.8, lerp(19, 14.5, ease.in(t / 2.55))]} look={[-0.3, 3, 7]} fov={44} shake={shake} />
    </Suburb>
  );
};

// 16 — "Girls."
export const S16_Girls: React.FC<ShotProps> = ({ t, shake }) => {
  const items = useMemo(() => makeFlyers(16, 14, kidFront(1.5, 6), 12, 6, 0.05, 0.5), []);
  return (
    <Suburb>
      <Character look={cast.son} position={[1.5, 0, 6]} pose={add(poses.idle(t), { lShoulder: [0, 0, 0.5], rShoulder: [0, 0, -0.5] })} expression="sad" />
      <Character look={cast.girl} position={[lerp(3.5, 9, t / 0.7), 0, 8.4]} rotation={[0, Math.PI / 2, 0]} pose={poses.walk(t)} expression="neutral" blinkSeed={4} />
      <Flyers t={t} items={items} dur={0.25} />
      <Cam pos={[1.8, 4, 11.5]} look={[1.5, 3.2, 6]} fov={40} shake={shake} />
    </Suburb>
  );
};

// 17 — "Comment what he should pull next."
export const S17_CTA: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <LivingRoom>
    <Character look={cast.dad} position={[-1.2, 0, -2]} rotation={[0, 0.15, 0]} pose={add(poses.idle(t), poses.pointCam())} expression="grin" mouth={mouthAt(frame)} />
    <Character look={cast.son} position={[2.4, 0, -3]} rotation={[0, -0.2, 0]} pose={add(poses.idle(t), poses.armsUp())} expression="grin" blinkSeed={2} />
    <MagnetWaves t={t} position={[2.4, 2.8, -3]} strength={0.6} />
    <Cam pos={[0.4, 4.6, lerp(12, 10.5, t / 1.9)]} look={[0.4, 3.9, -2.5]} fov={40} shake={shake} />
  </LivingRoom>
);

export const _noise = noise;
