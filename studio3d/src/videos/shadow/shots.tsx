// "In this world, your shadow shows who you really are" – shot list (22 shots), cinematic lighting.
// Special shadows are decals (dragon, bunny, thief, "?") and the owner's real shadow is switched off.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { blend, layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, NoShadow, SunClassroom, SunsetStreet, CLASS_W } from "../../engine/sets4";
import { Practical, ShadowDecal } from "../../engine/Polish";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { bunnyShadow, catShadow, dragonShadow, humanShadow, knightShadow, questionShadow, thiefShadow } from "../../engine/shadowShapes";
import { Bill } from "../../engine/props";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#e63946", decal: "none", hairColor: "#2b1a10", iris: "#5a3a1f" };
const NEW: LookHD = { ...castHD.leo, shirt: "#fbfbf8", decal: "none", hair: "short", hairColor: "#f2cf5b", skin: "#f6d2b4", iris: "#2a8df4", freckles: false, pants: "#1d3557", shoes: "#ffffff", tie: "#c1121f", size: 0.84 };
const BABY = castHD.baby;
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const TEACH = castHD.teacher;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid, castHD.bully];

/** cinematic grades per location */
const NIGHT: PostProps = { bloom: 0.9, threshold: 0.85, warm: 0.5, sat: 0.12, contrast: 0.14, vignette: 0.5, lift: 1.4 };
const DAY: PostProps = { bloom: 0.75, threshold: 0.95, warm: 0.35, sat: 0.14, contrast: 0.12, vignette: 0.36 };
const GOLD: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.6, sat: 0.18, contrast: 0.12, vignette: 0.4, exposure: 0.92 };
const COOL: PostProps = { bloom: 0.5, threshold: 1, warm: -0.2, sat: 0.02, contrast: 0.08, vignette: 0.4, exposure: 0.95 };

/** baby crawl cycle */
const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});

/* ------------------------------ living room (night) ------------------------------ */
const WALL_Z = -9.93;
const BP: V3 = [0.4, 0, -5.2];

/** decal on the back wall, feet at y=0 */
const WallShadow: React.FC<{ tex: THREE.Texture; x: number; w: number; opacity?: number; y0?: number; z?: number }> = ({ tex, x, w, opacity = 0.78, y0 = 0, z = WALL_Z }) => (
  <ShadowDecal tex={tex} position={[x, y0 + (w * 1.5) / 2, z]} size={[w, w * 1.5]} opacity={opacity} />
);

// 1 — "In this world," : HOOK – a tiny baby, a DRAGON on the wall behind her
export const A01: React.FC<ShotProps> = ({ t, shake }) => {
  const breathe = 1 + Math.sin(t * 2.6) * 0.02;
  return (
    <NightLivingRoom keyTarget={[BP[0], 1, -7]}>
      <NoShadow>
        <C look={BABY} position={BP} pose={m.idle(t, 1)} expression="smug" blinkSeed={3} />
      </NoShadow>
      <WallShadow tex={dragonShadow(0)} x={BP[0] + 0.8} w={7.4 * breathe} y0={-0.2} />
      <Cam pos={[lerp(0.8, 0.6, t), lerp(2.0, 2.3, t), lerp(4.6, 3.4, ease.inOut(t))]} look={[0.6, lerp(3.4, 3.8, t), -8]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

/* ------------------------------ sunset street ------------------------------ */
/** a long ground shadow decal from the feet along the sun direction */
const SUN_D: [number, number] = [0.55, -0.75];
const GroundShadow: React.FC<{ tex: THREE.Texture; at: V3; h: number; len?: number }> = ({ tex, at, h, len = 2.6 }) => {
  const n = Math.hypot(SUN_D[0], SUN_D[1]);
  const dx = SUN_D[0] / n;
  const dz = SUN_D[1] / n;
  const th = Math.atan2(-dx, -dz);
  const L = h * len;
  return (
    <group position={[at[0], 0.04, at[2]]} rotation={[0, th, 0]}>
      <ShadowDecal tex={tex} position={[0, 0, -L / 2]} rotation={[-Math.PI / 2, 0, 0]} size={[L / 1.5, L]} opacity={0.7} color="#1a1030" />
    </group>
  );
};

// 2 — "your shadow shows who you really are." : golden hour, people walk by, their shadows don't match
export const A02: React.FC<ShotProps> = ({ t, shake }) => {
  const x1 = lerp(-5, -1.5, t / 1.37);
  const x2 = lerp(5.5, 2.5, t / 1.37);
  const P1: V3 = [x1, 0, 1.2];
  const P2: V3 = [x2, 0, -0.4];
  return (
    <SunsetStreet>
      <NoShadow>
        <C look={DAD} position={P1} rotation={[0, 1.4, 0]} pose={m.walk(t, 1)} expression="smug" blinkSeed={4} />
        <C look={MOM} position={P2} rotation={[0, -1.4, 0]} pose={m.walk(t + 0.4, 1)} expression="smile" blinkSeed={2} />
      </NoShadow>
      <GroundShadow tex={knightShadow()} at={P1} h={4.6} />
      <GroundShadow tex={catShadow()} at={P2} h={4.4} />
      <Cam pos={[lerp(-1.5, -0.5, t / 1.37), 6.2, 13.5]} look={[0.4, 0.8, -2.5]} fov={48} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 3 — "My baby sister's shadow is a dragon." (boom on "dragon") : lamp clicks up, the dragon unfolds on the wall
export const A03: React.FC<ShotProps> = ({ t, shake }) => {
  const up = ease.out(prog(t, 1.1, 1.5));
  return (
    <NightLivingRoom keyTarget={[BP[0], 1, -7]} lamp={0.75 + up * 0.5}>
      <NoShadow>
        <C look={BABY} position={BP} pose={m.idle(t, 1)} expression={up > 0.5 ? "smug" : "smile"} blinkSeed={3} />
      </NoShadow>
      <WallShadow tex={dragonShadow(up > 0.5 ? 0.3 : 0)} x={BP[0] + 0.8} w={lerp(4.6, 8.2, up)} y0={-0.2} />
      <Cam pos={[lerp(5.5, 5.0, t / 1.88), 3.4, lerp(5, 4, t / 1.88)]} look={[0.8, lerp(2.6, 4.4, up), -8]} fov={lerp(46, 52, up)} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 4 — "Goo gaga." : baby close-up, warm lamp key, dragon looming out of focus
export const A04: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom keyTarget={[BP[0], 1, -7]}>
    <NoShadow>
      <C look={BABY} position={BP} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), { neck: [-0.1, 0, 0] })} expression="smug" mouth={mouthAt(frame)} blinkSeed={3} />
    </NoShadow>
    <WallShadow tex={dragonShadow(mouthAt(frame) * 0.6)} x={BP[0] + 0.8} w={8.2} y0={-0.2} />
    <Cam pos={[BP[0] + 1.0, 2.2, BP[2] + 3.2]} look={[BP[0], 2.1, BP[2]]} fov={lerp(36, 33, t / 1.09)} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 5 — "That means: bow down." : me and dad bow to the baby
export const A05: React.FC<ShotProps> = ({ t, shake }) => {
  const bow = ease.inOut(prog(t, 0.2, 0.7));
  const bowPose: R6Pose = { torso: [0.9 * bow, 0, 0], neck: [0.3 * bow, 0, 0], lShoulder: [-1.2 * bow, 0, 0.2], rShoulder: [-1.2 * bow, 0, -0.2] };
  return (
    <NightLivingRoom keyTarget={[0, 1, -7]}>
      <NoShadow>
        <C look={BABY} position={BP} pose={layer(m.idle(t, 1), m.handsHips())} expression="smug" blinkSeed={3} />
      </NoShadow>
      <WallShadow tex={dragonShadow(0.2)} x={BP[0] + 0.8} w={8.2} y0={-0.2} />
      <C look={ME} position={[-2.4, 0, -2.2]} rotation={[0, 2.6, 0]} pose={layer(m.idle(t, 1), m.kneel(), bowPose)} expression="sad" blinkSeed={1} />
      <C look={DAD} position={[3.2, 0, -2.0]} rotation={[0, -2.6, 0]} pose={layer(m.idle(t, 4), m.kneel(), bowPose)} expression="sad" blinkSeed={4} />
      <Cam pos={[lerp(0.4, 0.2, t / 1.41), 4.6, lerp(6.8, 6.2, t / 1.41)]} look={[0.4, 3.0, -6]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 6 — "My dad's shadow is a tiny bunny." : dad flexes like a beast… the wall shows a bunny
const DP: V3 = [0.8, 0, -6.0];
export const A06: React.FC<ShotProps> = ({ t, shake }) => {
  const flex = ease.out(prog(t, 0.1, 0.4));
  const hop = Math.abs(Math.sin(t * 6)) * 0.12;
  return (
    <NightLivingRoom keyTarget={[DP[0], 1, -8]}>
      <NoShadow>
        <C look={DAD} position={DP} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 4), blend({}, m.flex(), flex))} expression="angry" blinkSeed={4} />
      </NoShadow>
      <WallShadow tex={bunnyShadow()} x={DP[0] + 1.2} w={3.6} y0={hop} />
      <Cam pos={[lerp(-2.2, -2.6, t / 1.59), 4.4, lerp(3.4, 2.8, t / 1.59)]} look={[DP[0] + 0.6, 3.0, -8.5]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 7 — "Mom married him anyway." : mom pats his head; her (normal) shadow hugs the bunny
export const A07: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom keyTarget={[DP[0], 1, -8]}>
    <NoShadow>
      <C look={DAD} position={DP} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 4), m.crossArms())} expression="sad" blinkSeed={4} />
      <C look={MOM} position={[DP[0] + 2.4, 0, DP[2] + 0.3]} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 2), { lShoulder: [-2.3, 0.3, 0.6 + Math.sin(t * 8) * 0.12] })} expression="smile" blinkSeed={2} />
    </NoShadow>
    <WallShadow tex={bunnyShadow()} x={DP[0] + 1.2} w={3.6} />
    <WallShadow tex={humanShadow("down")} x={DP[0] + 3.9} w={3.8} opacity={0.7} />
    <Cam pos={[DP[0] + 1.4, 4.2, lerp(2.4, 1.8, t / 1.36)]} look={[DP[0] + 1.4, 3.2, -8.5]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

/* ------------------------------ classroom ------------------------------ */
const RW = CLASS_W / 2 - 0.07; // right wall x
const DESKS: V3[] = [
  [-4.5, 0, -3],
  [1.5, 0, -3],
  [7.5, 0, -3],
  [-4.5, 0, 2.5],
  [1.5, 0, 2.5],
  [7.5, 0, 2.5],
];
/** students stand behind their desk, facing the board (-z) */
const SEATS: V3[] = DESKS.map(([x, , z]) => [x, 0, z + 1.5]);
const NEWP: V3 = [10.2, 0, -0.3];

/** right-wall decal, feet at floor */
const RightWallShadow: React.FC<{ tex: THREE.Texture; z: number; w: number; opacity?: number; y0?: number }> = ({ tex, z, w, opacity = 0.8, y0 = 0 }) => (
  <ShadowDecal tex={tex} position={[RW, y0 + (w * 1.5) / 2, z]} rotation={[0, -Math.PI / 2, 0]} size={[w, w * 1.5]} opacity={opacity} color="#1a1020" />
);

const Students: React.FC<{ t: number; turn?: number; expr?: "neutral" | "love" | "shock" | "smile"; skip?: number[] }> = ({ t, turn = 0, expr = "neutral", skip = [] }) => (
  <>
    {SEATS.map((p, i) =>
      skip.includes(i) ? null : (
        <C key={i} look={KIDS[i % KIDS.length]} position={p} rotation={[0, Math.PI - turn * 1.3, 0]} pose={layer(m.idle(t + i * 0.7, 1), { neck: [0, turn * 0.4, 0] })} expression={expr} blinkSeed={i + 5} />
      ),
    )}
  </>
);

// 8 — "Then a new kid came to school." : dim cool morning – he walks in, glowing a little too much
export const A08: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(14, 9.6, ease.out(prog(t, 0, 1.3)));
  return (
    <SunClassroom sun={0}>
      <Students t={t} turn={ease.inOut(prog(t, 0.3, 0.9)) * -0.5} />
      <C look={NEW} position={[x, 0, 6.5]} rotation={[0, -1.4, 0]} pose={m.walk(t, 0.8)} expression="smile" blinkSeed={9} />
      <Practical position={[x + 0.2, 5.4, 6.3]} color="#ffe9a8" intensity={6} r={0.001} distance={6} />
      <Cam pos={[lerp(-2, -1.4, t / 1.5), 5.4, 15]} look={[6, 3.2, 3]} fov={46} shake={shake} />
      <PostFX {...COOL} />
    </SunClassroom>
  );
};

/** twinkle star sprite (blooms) */
const Twinkle: React.FC<{ p: V3; t: number; ph: number; s?: number }> = ({ p, t, ph, s = 1 }) => {
  const k = Math.max(0, Math.sin(t * 9 + ph));
  if (k < 0.05) return null;
  return (
    <group position={p} rotation={[0, 0, t * 2 + ph]} scale={k * s}>
      {[0, Math.PI / 2].map((r) => (
        <mesh key={r} rotation={[0, 0, r]}>
          <planeGeometry args={[0.5, 0.06]} />
          <meshBasicMaterial color={new THREE.Color(4, 3.6, 2.4)} toneMapped={false} transparent depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// 9 — "Perfect hair. Perfect smile." : glamour close-up, sparkles on hair + teeth
export const A09: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0}>
    <C look={NEW} position={[9.6, 0, 6.2]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.4, 0.3, -0.3], neck: [-0.08, 0, 0] })} expression="grin" blinkSeed={9} />
    <pointLight position={[8.2, 5.5, 8.6]} color="#fff1d0" intensity={18} distance={8} />
    <Twinkle p={[9.2, 5.55, 7.0]} t={t} ph={0} />
    <Twinkle p={[9.95, 5.3, 6.9]} t={t} ph={2} s={0.7} />
    <Twinkle p={[9.4, 4.28, 7.1]} t={t} ph={4} s={0.8} />
    <Cam pos={[8.6, 4.7, lerp(9.8, 9.3, t)]} look={[9.6, 4.5, 6.2]} fov={36} shake={shake} />
    <PostFX {...COOL} bloom={1.1} />
  </SunClassroom>
);

// 10 — "Everyone loved him." : the whole class, heart eyes
export const A10: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={0}>
    <Students t={t} turn={-0.1} expr="love" />
    <Cam pos={[lerp(1.2, 1.8, t / 1.17), 7.4, -8.6]} look={[1.8, 2.6, 2.5]} fov={58} shake={shake} />
    <PostFX {...COOL} />
  </SunClassroom>
);

// 11 — "But he never, ever stood in the light." : blinds half-open, he tiptoes around every stripe of sun
export const A11: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(4, 9.8, ease.inOut(prog(t, 0, 1.9)));
  const z = 6.4 + Math.sin(t * 5) * 0.4;
  return (
    <SunClassroom sun={0.32}>
      <Students t={t} skip={[3, 4, 5]} />
      <NoShadow>
        <C look={NEW} position={[x, 0, z]} rotation={[0, 1.3, 0]} pose={layer(m.walk(t, 0.6), { torso: [0.25, 0, 0], neck: [0.3, 0, 0] })} expression="shock" blinkSeed={9} />
      </NoShadow>
      <Cam pos={[lerp(6.0, 7.4, t / 2), 4.6, 13.5]} look={[lerp(5.5, 8.5, t / 2), 2.4, 6.2]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 12 — "Today, the teacher opened the blinds." (riser) : cord pulled, the room floods with gold
export const A12: React.FC<ShotProps> = ({ t, shake }) => {
  const open = ease.inOut(prog(t, 0.6, 1.4));
  const pull = Math.sin(Math.min(1, prog(t, 0.4, 1.2)) * Math.PI);
  return (
    <SunClassroom sun={0.32 + open * 0.68}>
      <C look={TEACH} position={[-11.0, 0, -3.3]} rotation={[0, -1.35, 0]} pose={layer(m.idle(t, 3), { rShoulder: [-2.6 + pull * 0.9, 0.2, -0.1] })} expression="smug" blinkSeed={3} />
      <Students t={t} />
      <Cam pos={[lerp(-6.4, -7.0, t / 1.97), 5.6, lerp(7.2, 6.4, t / 1.97)]} look={[-10.6, 4.4, -2.4]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 13 — "His shadow was stealing everyone's lunch money." (boom on "stealing") : the wall tells the truth
export const A13: React.FC<ShotProps> = ({ t, shake }) => {
  const reveal = ease.out(prog(t, 0.45, 0.6));
  return (
    <SunClassroom sun={1}>
      <Students t={t} skip={[2, 5]} />
      <NoShadow>
        <C look={NEW} position={NEWP} rotation={[0, -2.4, 0]} pose={m.idle(t, 1)} expression="smile" blinkSeed={9} />
      </NoShadow>
      <RightWallShadow tex={thiefShadow(0.5 + Math.sin(t * 6) * 0.5)} z={-0.8} w={4.6} opacity={0.82} />
      <Cam pos={[lerp(4.5, 3.0, reveal), lerp(5.0, 5.6, reveal), lerp(7.5, 9.5, reveal)]} look={[lerp(10.2, 12, reveal), lerp(4.0, 3.6, reveal), lerp(-0.3, -0.8, reveal)]} fov={lerp(38, 50, reveal)} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 14 — "The whole class turned around." : heads whip to the wall
export const A14: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.out(prog(t, 0, 0.35));
  return (
    <SunClassroom sun={1}>
      <Students t={t} turn={-turn} expr="shock" />
      <NoShadow>
        <C look={NEW} position={NEWP} rotation={[0, -2.4, 0]} pose={m.idle(t, 1)} expression="smile" blinkSeed={9} />
      </NoShadow>
      <RightWallShadow tex={thiefShadow(1)} z={-0.8} w={4.6} />
      <Cam pos={[-2, 5.6, -9]} look={[5, 3.0, 2]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 15 — "It's... a cloud?" : he sweats, the thief shadow freezes behind him
export const A15: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunClassroom sun={1}>
    <NoShadow>
      <C look={NEW} position={NEWP} rotation={[0, -1.9, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" mouth={mouthAt(frame)} blinkSeed={9} />
    </NoShadow>
    <RightWallShadow tex={thiefShadow(1)} z={-0.8} w={4.6} />
    <Cam pos={[NEWP[0] - 4.2, 4.6, NEWP[2] - 1.6]} look={[NEWP[0] + 0.8, 3.8, NEWP[2] - 0.4]} fov={lerp(40, 36, t / 1.64)} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

const BABY_IN = (t: number): V3 => [lerp(9.5, 9.0, t), 0, lerp(12, 4.2, ease.out(Math.min(1, t)))];

// 16 — "Then my baby sister crawled into class." : backlit by the sun, her dragon shadow sweeps the floor
export const A16: React.FC<ShotProps> = ({ t, shake }) => {
  const k = prog(t, 0, 1.73);
  const BP2 = BABY_IN(k);
  return (
    <SunClassroom sun={1}>
      <Students t={t} turn={-1} expr="shock" />
      <NoShadow>
        <C look={BABY} position={BP2} rotation={[0, Math.PI, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      </NoShadow>
      <RightWallShadow tex={dragonShadow(0)} z={BP2[2] - 0.6} w={3.4 + k * 2} opacity={0.75} />
      <RightWallShadow tex={thiefShadow(0.2)} z={-0.8} w={4.6} />
      <Cam pos={[lerp(3, 3.6, k), 3.0, 14.5]} look={[10, 2.0, 3]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

const BP3: V3 = [9.6, 0, -4.4];

// 17 — "Goo gaga." : baby close-up in the sun
export const A17: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunClassroom sun={1}>
    <NoShadow>
      <C look={BABY} position={BP3} rotation={[0, -2.6, 0]} pose={m.idle(t, 1)} expression="smug" mouth={mouthAt(frame)} blinkSeed={3} />
    </NoShadow>
    <RightWallShadow tex={dragonShadow(mouthAt(frame) * 0.7)} z={BP3[2] - 0.8} w={6.4} opacity={0.78} />
    <pointLight position={[BP3[0] - 2.6, 2.6, BP3[2] - 0.6]} color="#ffe4c4" intensity={9} distance={6} />
    <Cam pos={[BP3[0] - 3.0, 2.3, BP3[2] - 0.8]} look={[BP3[0] + 0.6, 2.4, BP3[2] - 0.3]} fov={lerp(40, 36, t / 1.04)} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

// 18 — "That means: my turn." (riser) : the dragon rises up the wall beside the thief
export const A18: React.FC<ShotProps> = ({ t, shake }) => {
  const rise = ease.inOut(prog(t, 0, 1.4));
  return (
    <SunClassroom sun={1}>
      <NoShadow>
        <C look={BABY} position={BP3} rotation={[0, -2.6, 0]} pose={layer(m.idle(t, 1), m.handsHips())} expression="smug" blinkSeed={3} />
        <C look={NEW} position={NEWP} rotation={[0, -2.0, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" blinkSeed={9} />
      </NoShadow>
      <RightWallShadow tex={dragonShadow(0.2)} z={-4.8} w={lerp(6.4, 9, rise)} opacity={0.8} />
      <RightWallShadow tex={thiefShadow(0)} z={-0.8} w={4.6} />
      <Cam pos={[lerp(2.0, 1.4, t / 1.43), lerp(4.6, 5.2, rise), 5.5]} look={[12, lerp(3.6, 5.2, rise), -2.6]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 19 — "Her shadow ate his shadow. In one bite." (boom on "bite") : chomp
export const A19: React.FC<ShotProps> = ({ t, shake }) => {
  const T0 = 1.43; // "bite"
  const lunge = ease.in(prog(t, T0 - 0.35, T0));
  const open = t < T0 - 0.35 ? prog(t, 0.2, 0.8) : t < T0 ? 1 : 0;
  const gone = t >= T0;
  return (
    <SunClassroom sun={1}>
      <RightWallShadow tex={dragonShadow(open)} z={lerp(-4.8, -2.4, lunge)} w={9} opacity={0.82} />
      {!gone && <RightWallShadow tex={thiefShadow(0)} z={-0.8} w={lerp(4.6, 4.2, lunge)} />}
      <Cam pos={[2.4, 6.2, -1.6]} look={[12, 5.4, -2.2]} fov={56} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 20 — "Now he has no shadow at all..." : standing in full sun – nothing on the floor behind him
export const A20: React.FC<ShotProps> = ({ t, shake }) => (
  <SunClassroom sun={1}>
    <NoShadow>
      <C look={NEW} position={[4, 0, 5.6]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), { neck: [0.45, 0.3, 0] })} expression="sad" blinkSeed={9} />
    </NoShadow>
    <Students t={t} turn={-0.4} expr="shock" skip={[2, 5]} />
    <Cam pos={[lerp(1.4, 1.0, t / 1.32), 6.6, 13.5]} look={[5, 1.4, 4.6]} fov={42} shake={shake} />
    <PostFX {...DAY} />
  </SunClassroom>
);

// 21 — "and he gave everyone their money back. Twice." (fahhh) : handing out bills, sad
export const A21: React.FC<ShotProps> = ({ t, shake }) => {
  const give = (Math.sin(t * 5) + 1) / 2;
  return (
    <SunClassroom sun={1}>
      <NoShadow>
        <C look={NEW} position={[3.6, 0, 6.2]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.3 - give * 0.2, 0.2, 0] })} expression="sad" holdR={<Bill position={[0, -0.3, 0.4]} rotation={[0.3, 0, 0]} />} blinkSeed={9} />
      </NoShadow>
      <C look={KIDS[3]} position={[6.2, 0, 7.4]} rotation={[0, -2.1, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.2, 0, 0] })} expression="grin" blinkSeed={7} />
      <C look={KIDS[0]} position={[1.4, 0, 8.6]} rotation={[0, 2.4, 0]} pose={m.idle(t + 1, 1)} expression="smile" blinkSeed={6} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Bill key={i} position={[1 + i * 0.6, 2.4 + i * 0.03, 2.6 + (i % 2) * 0.3]} rotation={[-Math.PI / 2, 0, i * 0.5]} />
      ))}
      <Cam pos={[lerp(5.2, 4.6, t / 2.36), 5.0, 15.2]} look={[4.4, 3.3, 6.6]} fov={44} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};

// 22 — "Comment what YOUR shadow would be." : me, in the sun; my shadow on the wall is a big "?"
export const A22: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const q = ease.out(prog(t, 0.35, 0.75));
  return (
    <SunClassroom sun={1}>
      <NoShadow>
        <C look={ME} position={[9.4, 0, 0.6]} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="smug" mouth={mouthAt(frame) * 0.4} blinkSeed={1} />
      </NoShadow>
      {q < 0.5 ? <RightWallShadow tex={humanShadow("down")} z={-0.2} w={4.4} /> : <RightWallShadow tex={questionShadow()} z={-0.2} w={lerp(4.4, 5.2, q)} />}
      <Cam pos={[lerp(5.2, 5.6, t), 4.6, lerp(9.2, 8.4, ease.inOut(prog(t, 0, 1.9)))]} look={[10.4, 3.6, -0.2]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </SunClassroom>
  );
};
