// "My son CAN'T be woken up!" – shot list (R6 characters).
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterR6 as C } from "../../engine/CharacterR6";
import { cast } from "../../engine/cast";
import { clamp, ease, lerp, prog, v3 } from "../../engine/anim";
import { blend, headLag, into, layer, m, wobble } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Classroom, HospitalRoom, Kitchen, LivingRoom, Suburb } from "../../engine/sets";
import { Bedroom, Desert, Storm } from "../../engine/sets2";
import { AirHorn, AlarmClock, Bed, Pizza } from "../../engine/props2";
import { Chair, Table } from "../../engine/props";
import { Sparks } from "../../engine/fx";
import { Dust, SoundWaves, Tornado, Zzz } from "../../engine/fx2";
import { grassTex } from "../../engine/textures";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const mouthAt = (f: number) => (mouthData as number[])[Math.min(f, (mouthData as number[]).length - 1)] ?? 0;

const BED: V3 = [0, 0, -5.6];
const KID = cast.sleepySon;
// sleeper on the bed: hips pivot so the head rests on the pillow
const sleeperPos = (bed: V3): V3 => [bed[0], bed[1] + 0.95, bed[2] - 0.7];
const snore = (t: number) => (Math.sin(t * 2.2) + 1) / 2;
// head position of the sleeper (for Zzz / props)
const sleeperHead = (bed: V3): V3 => [bed[0], bed[1] + 2.9, bed[2] - 2.75];

const Sleeper: React.FC<{ t: number; bed?: V3; expression?: "sleep" | "shock"; z?: boolean }> = ({ t, bed = BED, expression = "sleep", z = true }) => (
  <>
    <C look={KID} position={sleeperPos(bed)} pose={m.lie(t)} expression={expression} mouth={expression === "sleep" ? snore(t) : 0} />
    {z ? <Zzz t={t} position={[sleeperHead(bed)[0] + 0.6, sleeperHead(bed)[1] + 0.4, sleeperHead(bed)[2]]} /> : null}
  </>
);

/* ================================================================== */

// 1 — "My son can sleep through ANYTHING."
export const S01: React.FC<ShotProps> = ({ t, shake }) => (
  <Bedroom>
    <Sleeper t={t} />
    <AlarmClock position={[3.6, 2.4, -8.4]} ring={1} t={t} scale={1.2} />
    <SoundWaves t={t} position={[3.6, 3.6, -8.2]} strength={0.9} />
    <Cam pos={[lerp(4.5, 2.8, ease.inOut(prog(t, 0, 1.8))), lerp(8, 6.4, ease.inOut(prog(t, 0, 1.8))), lerp(2.5, -1, ease.inOut(prog(t, 0, 1.8)))]} look={[0.8, 2.6, -7.2]} fov={40} shake={shake} />
  </Bedroom>
);

// 2 — "When he was born, the doctor tickled him to make him cry."
export const S02: React.FC<ShotProps> = ({ t, shake }) => {
  const tickle = t > 0.8 ? 1 : 0;
  const wig = Math.sin(t * 26) * 0.18 * tickle;
  return (
    <HospitalRoom fanSpin={t * 3}>
      <C look={cast.babySon} position={[-2.6, 1.15, -4]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.lie(t, false), { lShoulder: [0, 0, 0.3 + wig], rShoulder: [0, 0, -0.3 - wig] })} expression={tickle ? "grin" : "neutral"} blinkSeed={2} />
      <C
        look={cast.doctor}
        position={[-3, 0, -6.4]}
        pose={layer(m.idle(t, 1), blend({}, { lShoulder: [-1.25 + wig, 0, 0.25], rShoulder: [-1.25 - wig, 0, -0.25], torso: [0.3, 0, 0], neck: [0.25, 0, 0] }, into(t, 0.4, 0.4)))}
        expression="grin"
        blinkSeed={3}
      />
      <Cam pos={[lerp(1.2, 0, t / 2.4), 7.2, lerp(4.5, 3.4, t / 2.4)]} look={[-2.9, 2.4, -4.8]} fov={40} shake={shake} />
    </HospitalRoom>
  );
};

// 3 — "He started snoring."
export const S03: React.FC<ShotProps> = ({ t, shake }) => (
  <HospitalRoom fanSpin={t * 3}>
    <C look={cast.babySon} position={[-2.6, 1.15, -4]} rotation={[0, Math.PI / 2, 0]} pose={m.lie(t)} expression="sleep" mouth={snore(t * 1.6)} />
    <C look={cast.doctor} position={[-3, 0, -6.4]} pose={layer(m.idle(t, 1), blend({ lShoulder: [-1.25, 0, 0.25], rShoulder: [-1.25, 0, -0.25], torso: [0.3, 0, 0] }, m.facepalm(), into(t, 0.55, 0.4)))} expression="shock" blinkSeed={3} />
    <Zzz t={t * 1.4} position={[-3.6, 3.2, -4]} scale={0.8} />
    <Cam pos={[-2.4, 6.4, lerp(-1.2, -1.8, t / 1.2)]} look={[-3.5, 2.1, -4]} fov={36} shake={shake} />
  </HospitalRoom>
);

// 4 — "His alarm clock is so loud…"
export const S04: React.FC<ShotProps> = ({ t, shake }) => (
  <Bedroom>
    <Sleeper t={t} />
    <AlarmClock position={[3.6, 2.4, -8.4]} ring={1} t={t} scale={1.2} />
    <SoundWaves t={t} position={[3.6, 3.6, -8.1]} strength={1} size={1.3} />
    <Cam pos={[lerp(5.6, 5.2, t / 1.4), 3.6, lerp(-4.6, -5.2, t / 1.4)]} look={[3.4, 3.1, -8.4]} fov={34} shake={shake} />
  </Bedroom>
);

// 5 — "…the NEIGHBOURS wake up for school."
export const S05: React.FC<ShotProps> = ({ t, shake }) => {
  const x1 = lerp(-26, -12, ease.out(prog(t, 0, 1.6)));
  const x2 = lerp(-28, -15, ease.out(prog(t, 0.2, 1.75)));
  return (
    <Suburb>
      <SoundWaves t={t} position={[0, 9, -2]} strength={1} size={4} color="#ffe066" />
      <C look={cast.neighborKid} position={[x1, 0, 8.5]} rotation={[0, Math.PI / 2, 0]} pose={headLag((tt) => m.run(tt), t)} expression="shock" blinkSeed={1} />
      <C look={cast.girl} position={[x2, 0, 10.5]} rotation={[0, Math.PI / 2, 0]} pose={headLag((tt) => m.run(tt, 0.95), t)} expression="shock" blinkSeed={4} />
      <Cam pos={[-8, 4.5, 24]} look={[-13, 3, 4]} fov={42} shake={shake} />
    </Suburb>
  );
};

// 6 — "Then Kevin, the bully, blew an air horn right in his ear."
export const S06: React.FC<ShotProps> = ({ t, shake }) => {
  const walk = prog(t, 0, 1.3);
  const kx = lerp(-7, -2.4, ease.inOut(walk));
  const kz = lerp(-1, -7.6, ease.inOut(walk));
  const lean = into(t, 1.35, 0.45);
  const blast = t > 2.0;
  return (
    <Bedroom>
      <Sleeper t={t} />
      <C
        look={cast.kevin}
        position={[kx, 0, kz]}
        rotation={[0, lerp(2.3, Math.PI / 2 + 0.1, ease.inOut(walk)), 0]}
        pose={walk < 1 ? headLag((tt) => m.walk(tt, 0.9), t) : layer(m.idle(t, 2), blend({}, { torso: [0.35, 0, 0], rShoulder: [-1.4, 0, 0.1], neck: [0.2, 0, 0] }, lean))}
        expression="grin"
        blinkSeed={2}
        holdR={<AirHorn rotation={[Math.PI / 2, 0, Math.PI]} scale={0.9} position={[0, -0.2, 0]} />}
      />
      <SoundWaves t={t} position={[-0.6, 3.3, -8.2]} rotation={[0, Math.PI / 2, 0]} strength={blast ? 1 : 0} color="#ff6b6b" speed={3.5} />
      <Cam pos={[lerp(8, 7, t / 2.9), 5.6, lerp(-1, -3, t / 2.9)]} look={[-1.2, 3, -7.6]} fov={40} shake={shake + (blast ? 0.06 : 0)} />
    </Bedroom>
  );
};

// 7 — "The air horn broke."
export const S07: React.FC<ShotProps> = ({ t, shake }) => {
  const br = clamp((t - 0.45) / 0.3);
  return (
    <Bedroom>
      <Sleeper t={t} />
      <C
        look={cast.kevin}
        position={[-2.4, 0, -7.6]}
        rotation={[0, Math.PI / 2 + 0.1, 0]}
        pose={layer(m.idle(t, 2), br > 0 ? blend({ torso: [0.35, 0, 0], rShoulder: [-1.4, 0, 0.1] }, { torso: [-0.25, 0, 0], rShoulder: [-0.6, 0, -0.3], lShoulder: [-0.6, 0, 0.3], neck: [-0.2, 0, 0] }, ease.outBack(br)) : { torso: [0.35, 0, 0], rShoulder: [-1.4, 0, 0.1], neck: [0.2, 0, 0] })}
        expression={br > 0 ? "shock" : "grin"}
        blinkSeed={2}
        holdR={<AirHorn rotation={[Math.PI / 2, 0, Math.PI]} scale={0.9} position={[0, -0.2, 0]} broken={br} />}
      />
      <Sparks t={t - 0.48} position={[-1.2, 3.4, -8]} count={20} color="#ffd166" />
      <Cam pos={[6, 5, -3.6]} look={[-1.4, 3.2, -8]} fov={38} shake={shake} />
    </Bedroom>
  );
};

// 8 — "Kevin couldn't hear for a week."
export const S08: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Classroom>
    <C look={cast.kevin} position={[1.5, 0, -1]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 2), blend({}, { rShoulder: [-2.5, 0, -0.55], neck: [0, 0, 0.25] }, into(t, 0.25)))} expression="dizzy" blinkSeed={2} />
    <C look={cast.teacher} position={[-3, 0, -3]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 5), m.talk(t, mouthAt(frame) * 1.5), { torso: [0.15, 0, 0] })} expression="angry" mouth={0.4 + Math.abs(Math.sin(t * 12)) * 0.6} blinkSeed={5} />
    <Cam pos={[3, 4.6, 7]} look={[-0.6, 3.6, -2]} fov={40} shake={shake} />
  </Classroom>
);

// 9 — "Then an earthquake hit our town."
export const S09: React.FC<ShotProps> = ({ t, shake }) => {
  const q = Math.min(1, t / 0.4);
  return (
    <Suburb houseTilt={Math.sin(t * 17) * 0.025 * q} houseX={Math.sin(t * 23) * 0.15 * q}>
      <Cam pos={[6, 6, 30]} look={[0, 5, -6]} fov={44} shake={shake + 0.35 * q} />
    </Suburb>
  );
};

// 10 — "Our house slid two blocks down the street."
export const S10: React.FC<ShotProps> = ({ t, shake }) => {
  const slide = ease.inOut(prog(t, 0.35, 2.1));
  const hx = slide * 38;
  return (
    <Suburb houseX={hx} houseTilt={Math.sin(t * 14) * 0.02}>
      <Dust t={(t - 0.35) % 0.8} position={[hx - 7, 0, -3]} size={1.2} color="#9c8f7a" />
      <C look={cast.dad} position={[lerp(-3, 10, ease.in(prog(t, 0.7, 2.2))), 0, 4]} rotation={[0, Math.PI / 2, 0]} pose={t > 0.7 ? headLag((tt) => m.run(tt), t) : layer(m.idle(t), m.armsUp())} expression="shock" />
      <Cam pos={[lerp(2, 26, slide), 6, 30]} look={[lerp(0, 34, slide), 5, -6]} fov={44} shake={shake + 0.25} />
    </Suburb>
  );
};

// 11 — "He didn't even roll over."
export const S11: React.FC<ShotProps> = ({ t, shake }) => (
  <Bedroom>
    <Sleeper t={t} />
    <AlarmClock position={[3.6, 2.4, -8.4]} t={t} scale={1.2} rotation={[0, 0, 0.6]} />
    <Cam pos={[3.5, 6.5, -1]} look={[0, 2.6, -7]} fov={38} shake={shake + 0.12} roll={Math.sin(t * 9) * 0.06} />
  </Bedroom>
);

// 12 — "Then a tornado grabbed his bed and spun him across three states."
export const S12: React.FC<ShotProps> = ({ t, shake }) => {
  const lift = ease.inOut(prog(t, 0.3, 2.2));
  const a = t * 5;
  const R = lerp(0, 5, lift);
  const bed: V3 = [Math.cos(a) * R + 2, lift * 12, Math.sin(a) * R - 6];
  return (
    <Storm
      ground={
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial map={grassTex([30, 30])} color="#9aa58f" />
        </mesh>
      }
    >
      <Tornado t={t} position={[2, 0, -6]} strength={1} />
      <group position={bed} rotation={[Math.sin(t * 6) * 0.5 * lift, a, Math.cos(t * 5) * 0.4 * lift]}>
        <Bed position={[0, 0, 0]} />
        <C look={KID} position={sleeperPos([0, 0, 0])} pose={m.lie(t)} expression="sleep" mouth={snore(t)} />
      </group>
      <Cam pos={[0, lerp(4, 9, lift), 30]} look={[2, lerp(4, 12, lift), -6]} fov={46} shake={shake + 0.1} />
    </Storm>
  );
};

// 13 — "He landed in Texas."
export const S13: React.FC<ShotProps> = ({ t, shake }) => {
  const fall = prog(t, 0, 0.55);
  const y = lerp(26, 0, ease.in(fall));
  const land = t - 0.55;
  const sq = land > 0 ? 1 - wobble(t, 0.55, 0.18, 25, 8) : 1;
  return (
    <Desert>
      <group position={[0, y, -2]} rotation={[0, 0.5 + (1 - fall) * 3, (1 - fall) * 0.6]} scale={[1, sq, 1]}>
        <Bed position={[0, 0, 0]} quilt={["#4f7cd6", "#7fa3ea"]} blanket={0.4} />
        <C look={KID} position={sleeperPos([0, 0, 0])} pose={m.lie(t)} expression="sleep" mouth={snore(t)} />
      </group>
      <Dust t={land} position={[0, 0, -2]} size={1.4} />
      <Zzz t={t} position={[1.5, 3.4, -4.5]} strength={land > 0.3 ? 1 : 0} />
      <Cam pos={[6, 4.5, 13]} look={[0, 2.5, -2]} fov={42} shake={shake + (land > 0 && land < 0.4 ? 0.3 : 0)} />
    </Desert>
  );
};

// 14 — "A cowboy tucked him in."
export const S14: React.FC<ShotProps> = ({ t, shake }) => {
  const walk = prog(t, 0, 0.6);
  const tuck = ease.inOut(prog(t, 0.6, 1.1));
  return (
    <Desert>
      <group position={[0, 0, -2]} rotation={[0, 0.5, 0]}>
        <Bed position={[0, 0, 0]} blanket={lerp(0.4, 1, tuck)} />
        <C look={KID} position={sleeperPos([0, 0, 0])} pose={m.lie(t)} expression="sleep" mouth={snore(t)} />
        <C
          look={cast.cowboy}
          position={[lerp(6, 3.1, ease.out(walk)), 0, -1.2]}
          rotation={[0, -Math.PI / 2, 0]}
          pose={walk < 1 ? headLag((tt) => m.walk(tt, 0.8), t) : layer(m.idle(t, 3), { torso: [0.35, 0, 0], lShoulder: [-1.3 + tuck * 0.3, 0, 0.1], rShoulder: [-1.3 + tuck * 0.3, 0, -0.1], neck: [0.2, 0, 0] })}
          expression="smile"
          blinkSeed={6}
        />
      </group>
      <Zzz t={t} position={[-0.6, 3.4, -4.4]} />
      <Cam pos={[lerp(-5, -4, t / 1.4), 5, 9]} look={[0.4, 2.7, -2.5]} fov={40} shake={shake} />
    </Desert>
  );
};

// 15 — "I said, bro, you've travelled more asleep than I have awake."
export const S15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const point = into(t, 2.35, 0.3);
  const mo = mouthAt(frame);
  return (
    <LivingRoom>
      <C look={cast.dad} position={[0, 0, -2]} pose={layer(m.idle(t, 4), blend(m.talk(t, mo), m.pointCam(), point))} expression={point > 0.5 ? "grin" : "smug"} mouth={mo} />
      <Cam pos={[lerp(0.8, 0.3, t / 3.2), 5, lerp(9.5, 8.2, t / 3.2) - point * 2]} look={[0, 4.6, -2]} fov={36} shake={shake} />
    </LivingRoom>
  );
};

// 16 — "So I tried the one thing nobody had ever tried…"
export const S16: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const walk = prog(t, 0, 1.8);
  const crouch = into(t, 1.85, 0.6, false);
  return (
    <Bedroom night>
      <Sleeper t={t} z={false} />
      <C
        look={cast.dad}
        position={[lerp(-8, -2.6, ease.inOut(walk)), 0, lerp(-2, -8.1, ease.inOut(walk))]}
        rotation={[0, lerp(2.4, Math.PI / 2, ease.inOut(walk)), 0]}
        pose={walk < 1 ? layer(headLag((tt) => m.walk(tt, 0.55), t), { torso: [0.25, 0, 0], lShoulder: [-0.5, 0, 0.2], rShoulder: [-0.5, 0, -0.2] }) : layer(m.idle(t, 4), { torso: [0.5 * crouch, 0, 0], neck: [0.3 * crouch, 0, 0], rShoulder: [-0.9 * crouch, 0, 0.3] })}
        expression="smug"
        mouth={mouthAt(frame) * 0.4}
      />
      <Cam pos={[lerp(6, 4.5, ease.inOut(prog(t, 0, 3.1))), lerp(5.8, 5, prog(t, 0, 3.1)), lerp(3, -2.5, ease.inOut(prog(t, 0, 3.1)))]} look={[-1.8, 3.4, -7.6]} fov={40} shake={shake} />
    </Bedroom>
  );
};

// 17 — "Free pizza."
export const S17: React.FC<ShotProps> = ({ t, shake }) => {
  const open = t > 0.12;
  return (
    <Bedroom night>
      <C look={KID} position={sleeperPos(BED)} pose={m.lie(t, !open)} expression={open ? "shock" : "sleep"} mouth={open ? 0 : snore(t)} />
      <Cam pos={[0.1, lerp(5.2, 4.9, t), lerp(-7.4, -7.9, ease.out(clamp(t / 0.3)))]} look={[0, 2.9, -8.4]} fov={30} shake={shake} />
    </Bedroom>
  );
};

// 18 — "He was at the table before I finished saying pizza."
export const S18: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const dadWalk = prog(t, 0, 1.2);
  const eat = Math.max(0, Math.sin(t * 5));
  return (
    <Kitchen>
      <Pizza position={[0, 2.5, -0.8]} />
      <C look={KID} position={[0, 0.05, -2.45]} pose={layer(m.sit(), { lShoulder: [-1.4 - eat * 0.4, 0, 0.2], rShoulder: [-1.2, 0, -0.25], neck: [0.1, 0, 0] })} expression="love" />
      <C
        look={cast.dad}
        position={[lerp(-8, -2.9, ease.out(dadWalk)), 0, 1.6]}
        rotation={[0, Math.PI / 2 - 0.4, 0]}
        pose={dadWalk < 1 ? headLag((tt) => m.walk(tt), t) : layer(m.idle(t, 4), blend({}, m.shrug(), into(t, 1.2)))}
        expression="shock"
        mouth={mouthAt(frame)}
      />
      <Cam pos={[1.5, 5, 10.5]} look={[-1, 3.2, -0.5]} fov={42} shake={shake} />
    </Kitchen>
  );
};

// 19 — "Comment what YOU would whisper to wake him up."
export const S19: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const mo = mouthAt(frame);
  return (
    <Kitchen>
      <Pizza position={[0, 2.5, -0.8]} />
      <C look={KID} position={[0, 0.05, -2.45]} pose={layer(m.sit(), { lShoulder: [-1.4, 0, 0.2], rShoulder: [-1.2, 0, -0.25] })} expression="sleep" mouth={snore(t)} />
      <Zzz t={t} position={[0.7, 5.1, -2.4]} />
      <C look={cast.dad} position={[-1.9, 0, 2.6]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), blend({}, m.pointCam(), into(t, 0.1)))} expression="grin" mouth={mo} />
      <Cam pos={[-0.6, 5, lerp(13, 11.5, t / 1.9)]} look={[-0.8, 3.6, 0]} fov={40} shake={shake} />
    </Kitchen>
  );
};

export const _unused = { Chair, Table, v3 };
