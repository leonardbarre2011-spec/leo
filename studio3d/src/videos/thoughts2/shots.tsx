// "In this world, everyone's thoughts float above their head" — PART 2 (the chase, the knock, the baby boss).
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { SunClassroom, NightLivingRoom } from "../../engine/sets4";
import { Hallway } from "../../engine/sets3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Desk } from "../../engine/props";
import { Door } from "../../engine/props2";
import { TinyCrown } from "../../engine/props11";
import { PuffBurst, ThoughtCloud } from "../../engine/props18";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const MAX: LookHD = { ...castHD.leo, shirt: "#2a9d8f", decal: "none", hairColor: "#3a2414", iris: "#5a3a1f" };
const NOVA: LookHD = { ...castHD.classmate, skin: "#f1dccd", shirt: "#1c1c26", sleeves: "long", pants: "#22222c", shoes: "#111111", hair: "long", hairColor: "#0c0c12", iris: "#8fd8ff", lashes: true, lips: "#8f5866", pattern: undefined };
const BABY = castHD.baby;
const TEACH: LookHD = { ...castHD.teacher, hair: "bun", hairColor: "#7a4a24", jacket: "#b5838d", shirt: "#ffffff", lips: "#c0405a" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.artKid, castHD.promGirl];

const top = (look: LookHD, at: V3, dy = 0): V3 => [at[0], at[1] + headTopHD(look) + dy, at[2]];
const pop = (t: number, a: number) => prog(t, a, a + 0.35);
const talk = (t: number, frame: number) => m.talk(t, mouthAt(frame));

const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});

const COLD: PostProps = { bloom: 0.75, threshold: 0.94, warm: -0.15, sat: 0.02, contrast: 0.22, vignette: 0.58, exposure: 0.88 };
const REDP: PostProps = { bloom: 1.0, threshold: 0.8, warm: 0.2, sat: 0.2, contrast: 0.26, vignette: 0.7, exposure: 0.8 };
const HALL: PostProps = { bloom: 0.85, threshold: 0.85, warm: 0.1, sat: 0.18, contrast: 0.24, vignette: 0.62, exposure: 0.82 };
const NIGHT: PostProps = { bloom: 0.9, threshold: 0.9, warm: 0.25, sat: 0.18, contrast: 0.2, vignette: 0.55, exposure: 0.92 };
const GOLDN: PostProps = { bloom: 1.0, threshold: 0.86, warm: 0.7, sat: 0.3, contrast: 0.2, vignette: 0.5, exposure: 0.95 };

const RedGlow: React.FC<{ at: V3; k?: number }> = ({ at, k = 1 }) => <pointLight position={[at[0], at[1] + 7.4, at[2] + 1.6]} intensity={30 * k} distance={9} decay={2} color="#ff2033" />;

/* ================================ SCHOOL ================================ */
const MSEAT: V3 = [2.0, 0, 2.6];
const NSEAT: V3 = [-0.6, 0, 2.6];
const TPOS: V3 = [2.0, 0, -6.4];
const DOOR: V3 = [-8.5, 0, -9.7];

const Class: React.FC<{ children: React.ReactNode; sun?: number }> = ({ children, sun = 0.25 }) => (
  <SunClassroom sun={sun} board="WELCOME BACK!">
    <Door position={DOOR} open={0.9} />
    <Desk position={[-4.6, 0, -7.2]} />
    {children}
  </SunClassroom>
);

// 1 — "Part two. The teacher's thoughts said: target found." (boom 2.04)
export const P01: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = t - 2.04;
  return (
    <Class sun={0.2}>
      <C look={TEACH} position={TPOS} rotation={[0, 0, 0]} pose={m.idle(t * 0.25, 9)} expression="neutral" blinkSeed={99} />
      <ThoughtCloud at={top(TEACH, TPOS)} text="Two more years..." alt="TARGET FOUND." t={t} k={1} size={2.1} glitch={hit > 0 ? 1 : prog(t, 0.6, 2.04)} frame={frame} />
      <RedGlow at={TPOS} k={hit > 0 ? 1 : 0.25} />
      <Cam pos={[TPOS[0] + 0.4, 5.6, TPOS[2] + lerp(8.6, 6.8, ease.inOut(prog(t, 0, 2.9)))]} look={[TPOS[0] + 0.4, 5.6, TPOS[2]]} fov={44} shake={shake} />
      <PostFX {...(hit > 0 ? REDP : COLD)} />
    </Class>
  );
};

// 2 — "And she was looking right at us." : over the kids' shoulders, she slowly turns her head to them
export const P02: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.15}>
    <C look={NOVA} position={NSEAT} rotation={[0, Math.PI + 0.15, 0]} pose={m.idle(t, 11)} blinkSeed={11} />
    <C look={MAX} position={MSEAT} rotation={[0, Math.PI - 0.15, 0]} pose={layer(m.idle(t, 1), m.nervous())} blinkSeed={1} />
    <C look={TEACH} position={TPOS} rotation={[0, lerp(0.9, 0.05, ease.inOut(prog(t, 0.2, 1.2))), 0]} pose={m.idle(t * 0.2, 9)} expression="smile" blinkSeed={99} />
    <ThoughtCloud at={top(TEACH, TPOS)} text="x" alt="TARGET FOUND." t={t} k={1} size={2.1} glitch={1} frame={frame} />
    <RedGlow at={TPOS} />
    <Cam pos={[0.7, 5.4, lerp(8.8, 8.0, t / 1.6)]} look={[1.4, 5.0, -4.5]} fov={44} shake={shake} />
    <PostFX {...REDP} exposure={0.86} />
  </Class>
);

// 3 — TEACH: "Nova, sweetie... why is your head so quiet?" — red cloud: "GOT YOU."
export const P03: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [lerp(TPOS[0], 0.6, ease.inOut(prog(t, 0, 2.6))), 0, lerp(TPOS[2], -2.4, ease.inOut(prog(t, 0, 2.6)))];
  return (
    <Class sun={0.15}>
      <C look={TEACH} position={at} rotation={[0, -0.2, 0]} pose={layer(t < 2.6 ? m.walk(t, 0.35) : m.idle(t, 9), layer(talk(t, frame), m.holdOut()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={99} />
      <ThoughtCloud at={top(TEACH, at)} text="x" alt="GOT YOU." t={t} k={1} size={1.9} side={-1} glitch={1} frame={frame} />
      <RedGlow at={at} k={0.8} />
      <Cam pos={[at[0] - 0.6, 5.3, at[2] + 6.4]} look={[at[0] - 0.3, 5.2, at[2]]} fov={44} shake={shake} />
      <PostFX {...REDP} exposure={0.88} />
    </Class>
  );
};

// 4 — NOVA: "Run."
export const P04: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.15}>
    <C look={NOVA} position={NSEAT} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 11), talk(t, frame))} mouth={mouthAt(frame)} expression="angry" blinkSeed={11} />
    <C look={MAX} position={MSEAT} rotation={[0, -0.9, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <Cam pos={[NSEAT[0] + 1.6, 4.1, NSEAT[2] + lerp(4.0, 3.4, t)]} look={[NSEAT[0] + 0.1, 4.0, NSEAT[2]]} fov={40} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 5 — "We ran." : both bolt for the door, desks behind
export const P05: React.FC<ShotProps> = ({ t, shake }) => {
  const k = prog(t, 0, 0.75);
  const n: V3 = [lerp(NSEAT[0], -5.5, k), 0, lerp(NSEAT[2], -3.0, k)];
  const mx: V3 = [lerp(MSEAT[0], -3.2, k), 0, lerp(MSEAT[2], -1.6, k)];
  return (
    <Class sun={0.15}>
      <C look={NOVA} position={n} rotation={[0, -2.3, 0]} pose={m.run(t, 1.4)} expression="angry" blinkSeed={11} />
      <C look={MAX} position={mx} rotation={[0, -2.3, 0]} pose={m.run(t + 0.3, 1.4)} expression="shock" blinkSeed={1} />
      <Cam pos={[1.8, 6.4, 11.5]} look={[-2.4, 3.8, -1.0]} fov={50} shake={shake} />
      <PostFX {...COLD} />
    </Class>
  );
};

// 6 — "And behind us... every thought in the school turned red." (boom 2.28) : hallway chase, kids' clouds flip to "FIND THEM."
const HKIDS: V3[] = [
  [-3.2, 0, -6.5],
  [0.4, 0, -7.6],
  [3.6, 0, -6.2],
  [6.6, 0, -7.8],
];
const HKID_T = ["Is it lunch yet?", "Nice shoes.", "Zzz...", "I want pizza."];
export const P06: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = t - 2.28;
  const z = lerp(-3.0, 3.6, t / 3.1);
  return (
    <Hallway>
      {HKIDS.map((p, i) => (
        <React.Fragment key={i}>
          <C look={KIDS[i]} position={p} rotation={[0, lerp(0, 0.2 * (i - 1.5), prog(hit, 0, 0.3)), 0]} pose={m.idle(t + i, i)} expression={hit > 0 ? "angry" : "neutral"} blinkSeed={hit > 0 ? 99 : i + 4} />
          <ThoughtCloud at={top(KIDS[i], p)} text={HKID_T[i]} alt="FIND THEM." t={t + i} k={1} size={2.6} side={i % 2 ? -1 : 1} glitch={hit > 0 ? 1 : prog(t, 1.2 + i * 0.15, 2.28)} frame={frame} />
          {hit > 0 && <RedGlow at={p} k={Math.min(1, hit * 5) * 0.6} />}
        </React.Fragment>
      ))}
      <C look={NOVA} position={[-1.0, 0, z + 0.6]} rotation={[0, 0, 0]} pose={m.run(t, 1.4)} expression="angry" blinkSeed={11} />
      <C look={MAX} position={[1.6, 0, z]} rotation={[0, 0, 0]} pose={m.run(t + 0.3, 1.4)} expression="shock" blinkSeed={1} />
      <Cam pos={[0.3, 6.2, z + 10.4]} look={[0.3, 5.8, z - 4]} fov={52} shake={shake} />
      <PostFX {...(hit > 0 ? REDP : HALL)} exposure={hit > 0 ? 0.74 : 0.76} />
    </Hallway>
  );
};

/* ================================ HOME ================================ */
const HDOOR: V3 = [-8.4, 0, -9.85];
const NHOME: V3 = [0.8, 0, -2.4];
const MHOME: V3 = [3.8, 0, -2.2];

const Home: React.FC<{ children: React.ReactNode; door?: number; outside?: string; lamp?: number }> = ({ children, door = 0, outside = "#0a0d1c", lamp = 0.6 }) => (
  <NightLivingRoom lamp={lamp}>
    <mesh position={[HDOOR[0], 2.6, HDOOR[2] - 0.02]}>
      <planeGeometry args={[2.5, 5.2]} />
      <meshBasicMaterial color={outside} toneMapped={false} />
    </mesh>
    <Door position={HDOOR} open={door} />
    {children}
  </NightLivingRoom>
);

// 7 — "We made it to my house." : they burst in, out of breath
export const P07: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0, 0.9));
  return (
    <Home door={1 - prog(t, 0.7, 1.0)}>
      <C look={NOVA} position={[lerp(HDOOR[0] + 0.3, NHOME[0], k), 0, lerp(-8.6, NHOME[2], k)]} rotation={[0, 0.6, 0]} pose={t < 0.9 ? m.run(t, 1.3) : layer(m.idle(t * 3, 11), { torso: [0.35, 0, 0], neck: [-0.2, 0, 0] })} expression="angry" blinkSeed={11} />
      <C look={MAX} position={[lerp(HDOOR[0] + 0.6, MHOME[0], k), 0, lerp(-8.2, MHOME[2], k)]} rotation={[0, 0.3, 0]} pose={t < 0.9 ? m.run(t + 0.3, 1.3) : layer(m.idle(t * 3, 1), { torso: [0.45, 0, 0], neck: [-0.3, 0, 0] })} expression="shock" blinkSeed={1} />
      <Cam pos={[2.6, 5.4, 7.6]} look={[-2.6, 3.6, -4.4]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 8 — NOVA: "They're not teachers. They collect secrets."
export const P08: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home>
    <C look={NOVA} position={NHOME} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 11), talk(t, frame))} mouth={mouthAt(frame)} expression="neutral" blinkSeed={11} />
    <C look={MAX} position={MHOME} rotation={[0, -0.9, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <Cam pos={[NHOME[0] + 1.5, 4.3, NHOME[2] + lerp(5.0, 4.2, t / 2.9)]} look={[NHOME[0] + 0.3, 4.1, NHOME[2]]} fov={42} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 9 — MAX: "Then why can't they read you?"
export const P09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home>
    <C look={NOVA} position={NHOME} rotation={[0, 0.9, 0]} pose={m.idle(t, 11)} expression="neutral" blinkSeed={11} />
    <C look={MAX} position={MHOME} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), layer(talk(t, frame), m.shrug()))} mouth={mouthAt(frame)} expression="neutral" blinkSeed={1} />
    <Cam pos={[MHOME[0] - 1.6, 4.2, MHOME[2] + 4.4]} look={[MHOME[0] - 0.2, 4.0, MHOME[2]]} fov={42} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 10 — NOVA: "Because I used to be one of them." (boom 1.63) : a red cloud flickers over her: "AGENT 07"
export const P10: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = t - 1.63;
  const flick = hit > 0 && hit < 0.9 ? 1 : 0;
  return (
    <Home lamp={hit > 0 ? 0.5 : 1}>
      <C look={NOVA} position={NHOME} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 11), talk(t, frame))} mouth={mouthAt(frame)} expression="neutral" blinkSeed={11} />
      {flick > 0 && <ThoughtCloud at={top(NOVA, NHOME)} text="x" alt="AGENT 07." t={t} k={prog(hit, 0, 0.15) * (1 - prog(hit, 0.7, 0.9))} size={1.5} glitch={1} frame={frame} />}
      {hit > 0 && <RedGlow at={[NHOME[0], -2.2, NHOME[2]]} k={0.6 * (1 - prog(hit, 0.6, 1.2))} />}
      <Cam pos={[NHOME[0] + 0.5, 4.3, NHOME[2] + lerp(5.0, 3.6, ease.inOut(prog(t, 0, 2.9)))]} look={[NHOME[0] + 0.2, 4.4, NHOME[2]]} fov={40} shake={shake} />
      <PostFX {...(flick ? REDP : NIGHT)} />
    </Home>
  );
};

// 11 — "Then someone knocked." : the front door shudders three times
export const P11: React.FC<ShotProps> = ({ t, shake }) => {
  const knock = [0.62, 0.86, 1.1].reduce((a, k) => a + (t > k ? Math.exp(-(t - k) * 22) : 0), 0);
  return (
    <Home lamp={0.6}>
      <group position={[0, 0, knock * 0.05]}>
        <Door position={[HDOOR[0], 0, HDOOR[2] + 0.01]} open={0} />
      </group>
      <C look={MAX} position={[HDOOR[0] + 2.6, 0, -5.2]} rotation={[0, -2.6, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
      <Cam pos={[HDOOR[0] - 2.0, 4.4, -2.2]} look={[HDOOR[0] + 0.6, 3.4, HDOOR[2]]} fov={44} shake={shake + knock * 0.15} />
      <PostFX {...COLD} />
    </Home>
  );
};

const TDOOR: V3 = [HDOOR[0] + 0.1, 0, HDOOR[2] + 0.7];
// 12 — "It was her." (boom 0.23) : door swings open, red-lit teacher in the frame
export const P12: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home door={ease.out(prog(t, 0, 0.35))} outside="#2a0508" lamp={0.5}>
    <C look={TEACH} position={TDOOR} rotation={[0, 0.25, 0]} pose={m.idle(t * 0.2, 9)} expression="grin" blinkSeed={99} />
    <ThoughtCloud at={top(TEACH, TDOOR)} text="x" alt="TARGET FOUND." t={t} k={pop(t, 0.23)} size={2.0} glitch={1} frame={frame} />
    <pointLight position={[TDOOR[0], 3.5, TDOOR[2] - 0.5]} intensity={40} distance={8} decay={2} color="#ff2a3a" />
    <RedGlow at={TDOOR} k={0.8} />
    <Cam pos={[TDOOR[0] + 1.6, 4.8, TDOOR[2] + lerp(7.4, 6.6, t)]} look={[TDOOR[0] + 0.6, 5.2, TDOOR[2]]} fov={44} shake={shake} />
    <PostFX {...REDP} exposure={0.86} />
  </Home>
);

// 13 — "Then my baby sister crawled to the door."
export const P13: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [lerp(-5.6, -7.8, prog(t, 0, 1.9)), 0, lerp(0.4, -2.6, prog(t, 0, 1.9))];
  return (
    <Home door={1} outside="#2a0508" lamp={0.7}>
      <C look={TEACH} position={TDOOR} rotation={[0, 0.25, 0]} pose={m.idle(t * 0.2, 9)} expression="grin" blinkSeed={99} />
      <pointLight position={[TDOOR[0], 3.5, TDOOR[2] - 0.5]} intensity={40} distance={8} decay={2} color="#ff2a3a" />
      <C look={BABY} position={at} rotation={[0, -2.4, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      <Cam pos={[at[0] - 2.6, 3.0, at[2] + 6.4]} look={[at[0] - 0.4, 2.2, at[2] - 3.0]} fov={48} shake={shake} />
      <PostFX {...NIGHT} warm={0.1} />
    </Home>
  );
};

const BDOOR: V3 = [-8.0, 0, -3.0];
// 14 — BABY: "Goo gaga."
export const P14: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home door={1} outside="#2a0508" lamp={0.7}>
    <C look={BABY} position={BDOOR} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 1), talk(t, frame))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
    <Cam pos={[BDOOR[0] - 0.8, 2.4, BDOOR[2] + 4.2]} look={[BDOOR[0] + 0.2, 2.3, BDOOR[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 15 — "And her thought was so big," (riser) : her cloud swells… and swells
export const P15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const g = ease.in(prog(t, 0.2, 1.6));
  return (
    <Home door={1} outside="#2a0508" lamp={0.7}>
      <C look={BABY} position={BDOOR} rotation={[0, -0.2, 0]} pose={m.handsHips()} expression="smug" blinkSeed={3} />
      <ThoughtCloud at={top(BABY, BDOOR)} text="LEAVE." t={t} k={pop(t, 0.05)} size={lerp(1.1, 2.4, g)} frame={frame} />
      <Cam pos={[BDOOR[0] - 0.2, lerp(2.6, 3.4, g), BDOOR[2] + lerp(5.0, 6.4, g)]} look={[BDOOR[0] + 0.6, lerp(2.6, 3.4, g), BDOOR[2]]} fov={46} shake={shake + Math.sin(t * 40) * g * 0.03} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 16 — "it filled the whole room." (boom 0.01) : GIANT golden cloud, the teacher tiny in the door
export const P16: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home door={1} outside="#2a0508" lamp={0.7}>
    <C look={BABY} position={BDOOR} rotation={[0, 0.0, 0]} pose={m.handsHips()} expression="smug" blinkSeed={3} />
    <C look={TEACH} position={TDOOR} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 9), m.cover())} expression="shock" blinkSeed={9} />
    <ThoughtCloud at={top(BABY, BDOOR)} text="LEAVE. MY. HOUSE." t={t} k={ease.out(prog(t, 0, 0.25))} size={lerp(10.6, 11.2, t / 1.6)} frame={frame} />
    <pointLight position={[BDOOR[0] + 2, 8, BDOOR[2] + 3]} intensity={60 * prog(t, 0, 0.2)} distance={20} decay={1.6} color="#ffd27a" />
    <Cam pos={[-5.6, 4.6, lerp(8.6, 8.0, t / 1.6)]} look={[-6.4, 5.4, -3.0]} fov={64} shake={shake} />
    <PostFX {...GOLDN} />
  </Home>
);

// 17 — "The teacher ran faster than we did." (fahhh) : "ABORT. ABORT." she bolts back out into the dark
export const P17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const go = ease.in(prog(t, 0.3, 1.1));
  const at: V3 = [TDOOR[0], 0, lerp(TDOOR[2], TDOOR[2] - 3.2, go)];
  return (
    <Home door={t < 1.5 ? 1 : 1 - prog(t, 1.5, 1.75)} outside="#2a0508">
      <C look={TEACH} position={at} rotation={[0, t < 0.3 ? 0.2 : Math.PI, 0]} pose={t < 0.3 ? layer(m.idle(t, 9), m.cover()) : layer(m.run(t, 2), { lShoulder: [-2.8, 0, 0.5], rShoulder: [-2.8, 0, -0.5] })} expression="shock" blinkSeed={9} />
      <ThoughtCloud at={top(TEACH, at)} text="ABORT. ABORT." t={t} k={pop(t, 0.0) * (1 - prog(t, 0.6, 1.0))} size={1.9} side={1} frame={frame} />
      <C look={BABY} position={BDOOR} rotation={[0, -0.6, 0]} pose={m.handsHips()} expression="smug" blinkSeed={3} />
      <Cam pos={[HDOOR[0] + 1.2, 4.6, -0.6]} look={[HDOOR[0] + 0.4, 3.6, HDOOR[2]]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 18 — NOVA: "Your sister... is the boss of all of them." (boom at 'boss' = 1.29)
export const P18: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home door={1} lamp={0.9}>
    <C look={NOVA} position={NHOME} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 11), talk(t, frame))} mouth={mouthAt(frame)} expression="shock" blinkSeed={11} />
    <C look={MAX} position={MHOME} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), t > 1.3 ? m.facepalm() : {})} expression="shock" blinkSeed={1} />
    <Cam pos={[2.4, 4.6, lerp(7.4, 6.4, t / 2.5)]} look={[2.2, 4.2, -2.3]} fov={46} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 19 — baby boss reveal: tiny crown, the golden cloud: "Goo gaga." (= "Correct.")
export const P19: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const h = top(BABY, BDOOR);
  return (
    <Home door={0} lamp={1}>
      <C look={BABY} position={BDOOR} rotation={[0, -0.1, 0]} pose={m.handsHips()} expression="smug" blinkSeed={3} />
      <TinyCrown position={[h[0], h[1] + 0.05 + (1 - ease.outBack(prog(t, 0, 0.4))) * 1.2, h[2]]} rotation={[0.1, t, 0.08]} scale={1.0} />
      <ThoughtCloud at={h} text="Correct." t={t} k={pop(t, 0.35)} size={1.3} frame={frame} />
      <pointLight position={[h[0], h[1] + 1.2, h[2] + 1.2]} intensity={8} distance={4} decay={2} color="#ffd27a" />
      <Cam pos={[BDOOR[0] - 0.4, 2.7, BDOOR[2] + lerp(4.8, 4.2, t / 1.9)]} look={[BDOOR[0] + 0.4, 2.7, BDOOR[2]]} fov={44} shake={shake} />
      <PostFX {...GOLDN} warm={0.5} />
    </Home>
  );
};

// 20 — "Part three? Comment three and follow." : the three of them, red cloud glitching in the window
export const P20: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Home door={0} lamp={0.8}>
    <C look={NOVA} position={[NHOME[0] + 0.4, 0, NHOME[2]]} rotation={[0, 0.25, 0]} pose={m.idle(t, 11)} expression="neutral" blinkSeed={11} />
    <C look={MAX} position={MHOME} rotation={[0, -0.25, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <C look={BABY} position={[2.3, 0, -0.6]} rotation={[0, 0, 0]} pose={m.handsHips()} expression="smug" blinkSeed={3} />
    <TinyCrown position={top(BABY, [2.3, 0, -0.6], 0.05)} rotation={[0.1, t, 0.08]} />
    <ThoughtCloud at={[6.5, 3.2, -9.6]} text="x" alt="PART 3..." t={t} k={pop(t, 0.6)} size={2.0} glitch={1} frame={frame} />
    <Cam pos={[2.4, 4.8, lerp(10.4, 9.4, t / 3.4)]} look={[2.4, 4.2, -2.0]} fov={46} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

export { PuffBurst };
