// "In this world, everyone has a battery on their head" – 17 shots. The battery HUDs are emissive
// (bloom) and light the faces under them; draining is a particle beam between bodies.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunsetStreet } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Crib } from "../../engine/props";
import { BatteryHUD, EnergyBeam, MovingBox, WallClock, Zaps, levelColor } from "../../engine/props13";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#e63946", decal: "none", hairColor: "#2b1a10", iris: "#5a3a1f" };
const NEWK: LookHD = { ...castHD.leo, shirt: "#fbfbf8", decal: "none", hair: "short", hairColor: "#f2cf5b", skin: "#f6d2b4", iris: "#2a8df4", freckles: false, pants: "#1d3557", shoes: "#ffffff", tie: "#2a9df4", size: 0.84 };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.artKid, castHD.liarKid];

const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.3, sat: 0.14, contrast: 0.16, vignette: 0.52, lift: 1.3 };
const DEEP: PostProps = { bloom: 1.05, threshold: 0.8, warm: -0.15, sat: 0.1, contrast: 0.18, vignette: 0.62, exposure: 0.85, lift: 1.2 };
const GOLD: PostProps = { bloom: 0.85, threshold: 0.95, warm: 0.6, sat: 0.18, contrast: 0.12, vignette: 0.42, exposure: 0.92 };

const Batt: React.FC<{ look: LookHD; at: V3; level: number; text: string; t: number; size?: number; flicker?: number; ry?: number; light?: boolean }> = ({ look, at, size = 0.8, ry = 0, ...p }) => (
  <BatteryHUD position={[at[0], at[1] + headTopHD(look) + 0.7 * size, at[2]]} rotation={[0, ry, 0]} size={size} {...p} />
);
const pct = (v: number) => `${Math.max(0, Math.round(v))}%`;

const slump = (k: number): R6Pose => ({
  root: [0, -1.0 * k, 0],
  torso: [0.9 * k, 0, 0],
  neck: [0.5 * k, 0, 0],
  lShoulder: [0.3 * k, 0, 0.2 * k],
  rShoulder: [0.3 * k, 0, -0.2 * k],
  lHip: [-1.5 * k, 0, 0],
  rHip: [-1.5 * k, 0, 0],
});
const chest = (look: LookHD, at: V3): V3 => [at[0], at[1] + headCenterHD(look) - 1.4 * look.size, at[2]];

/* ================================ HOME ================================ */
const DP: V3 = [-1.4, 0, -4.4];
const MP: V3 = [2.6, 0, -5.0];
const CRIB: V3 = [-0.6, 0, -6.6];
const BBP: V3 = [CRIB[0], 1.9, CRIB[2]];

// 1 — "In this world, everyone has a battery on their head." : the family at night, each with a glowing HUD
export const B01: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.45} keyTarget={[0, 2, -5]}>
    <C look={DAD} position={DP} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 4), { neck: [0.25, 0, 0] })} expression="sleep" blinkSeed={4} />
    <Batt look={DAD} at={DP} level={0.05} text="5%" t={t} />
    <C look={MOM} position={MP} rotation={[0, -0.3, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} />
    <Batt look={MOM} at={MP} level={0.6} text="60%" t={t + 1} />
    <C look={ME} position={[0.6, 0, -2.8]} pose={m.idle(t, 3)} expression="grin" blinkSeed={1} />
    <Batt look={ME} at={[0.6, 0, -2.8]} level={0.85} text="85%" t={t + 2} />
    <Cam pos={[0.4, lerp(4.8, 4.4, t / 2.5), lerp(7.6, 5.6, ease.inOut(prog(t, 0, 2.5)))]} look={[0.4, 4.0, -5]} fov={50} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 2 — "Dad after work? Two percent." (boom) : he drags in, battery blinking red
export const B02: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(6, 1.6, ease.out(prog(t, 0, 1.2)));
  const at: V3 = [x, 0, -3.6];
  return (
    <NightLivingRoom lamp={0.45} keyTarget={[1.6, 2, -3.6]}>
      <C look={DAD} position={at} rotation={[0, -1.5, 0]} pose={layer(m.walk(t, 0.45), { torso: [0.35, 0, 0], neck: [0.3, 0, 0], lShoulder: [0.2, 0, 0.1], rShoulder: [0.2, 0, -0.1] })} expression="sleep" blinkSeed={4} />
      <Batt look={DAD} at={at} level={0.02} text={t > 0.8 ? "2%" : "9%"} t={t} size={0.95} />
      <Cam pos={[3.0, 5.6, 4.6]} look={[2.4, 4.6, -3.6]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 3 — "I'm fine." : falls asleep standing up, timber onto the sofa
export const B03: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const fall = ease.in(prog(t, 0.55, 1.1));
  const at: V3 = [3.0, 0, -5.4];
  return (
    <NightLivingRoom lamp={0.45} keyTarget={[3, 2, -6]}>
      <group position={at} rotation={[-fall * 1.3, 0, 0]}>
        <C look={DAD} position={[0, 0, 0]} pose={layer(m.idle(t, 4), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="sleep" blinkSeed={4} />
        <Batt look={DAD} at={[0, 0, 0]} level={0.01} text={fall > 0.5 ? "0%" : "1%"} t={t} size={0.85} flicker={fall} />
      </group>
      <Cam pos={[7.8, 5.4, 1.0]} look={[3.0, 3.6, -6.0]} fov={56} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

/** dark nursery: lamp off, the baby's battery is the light */
const Nursery: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <NightLivingRoom lamp={0.12} keyTarget={[CRIB[0], 2, CRIB[2]]}>
    <Crib position={CRIB} scale={1.1} />
    <WallClock position={[-5.4, 7.2, -9.85]} h={3} m={0} />
    {children}
  </NightLivingRoom>
);

// 4 — "My baby sister at 3 AM? One hundred percent." (boom on hundred) : she pops up, full green
export const B04: React.FC<ShotProps> = ({ t, shake }) => {
  const up = ease.outBack(prog(t, 1.6, 1.9));
  return (
    <Nursery>
      <C look={BABY} position={[BBP[0], lerp(1.0, BBP[1], up), BBP[2]]} pose={up > 0.5 ? layer(m.idle(t, 1), m.armsUp()) : m.idle(t, 1)} expression={up > 0.5 ? "grin" : "sleep"} blinkSeed={3} />
      {up > 0.02 && <Batt look={BABY} at={[BBP[0], lerp(1.0, BBP[1], up), BBP[2]]} level={1} text="100%" t={t} size={0.55 + up * 0.3} />}
      <Cam pos={[CRIB[0] + 0.4, lerp(5.4, 4.8, t / 2.7), CRIB[2] + 6.4]} look={[CRIB[0], 4.0, CRIB[2]]} fov={50} shake={shake} />
      <PostFX {...DEEP} />
    </Nursery>
  );
};

// 5 — "Goo gaga." : close, the green battery underlighting her grin
export const B05: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Nursery>
    <C look={BABY} position={BBP} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), { root: [0, Math.abs(Math.sin(t * 8)) * 0.15, 0] }))} mouth={mouthAt(frame)} expression="grin" blinkSeed={3} />
    <Batt look={BABY} at={BBP} level={1} text="100%" t={t} size={0.75} />
    <Cam pos={[CRIB[0] + 0.2, 3.9, CRIB[2] + lerp(4.0, 3.4, t)]} look={[CRIB[0], 3.9, CRIB[2]]} fov={42} shake={shake} />
    <PostFX {...DEEP} />
  </Nursery>
);

// 6 — "That means: nobody sleeps." : parents slumped on the sofa at 1%, baby bouncing behind
export const B06: React.FC<ShotProps> = ({ t, shake }) => (
  <Nursery>
    <C look={BABY} position={[BBP[0], BBP[1] + Math.abs(Math.sin(t * 7)) * 0.4, BBP[2]]} pose={layer(m.idle(t, 1), m.armsUp())} expression="grin" blinkSeed={3} />
    <Batt look={BABY} at={[BBP[0], BBP[1] + Math.abs(Math.sin(t * 7)) * 0.4, BBP[2]]} level={1} text="100%" t={t} size={0.6} />
    {([[DAD, [2.6, 1.0, -6.4]], [MOM, [4.6, 1.0, -6.4]]] as [LookHD, V3][]).map(([look, p], i) => (
      <group key={i}>
        <C look={look} position={p} rotation={[0, -0.3, 0]} pose={layer(m.sit(), { neck: [0.45, 0, i ? -0.3 : 0.3], torso: [0.15, 0, 0] })} expression="dizzy" blinkSeed={i + 2} />
        <Batt look={look} at={[p[0], 0.6, p[2]]} level={0.01} text="1%" t={t + i} size={0.6} />
      </group>
    ))}
    <Cam pos={[0.6, 5.6, 6.2]} look={[2.0, 3.2, -6.4]} fov={54} shake={shake} />
    <PostFX {...DEEP} />
  </Nursery>
);

/* ================================ STREET ================================ */
const NK: V3 = [0.6, 0, 1.0];

// 7 — "Then a new kid moved in next door." : boxes, golden hour, he waves – his battery hidden by a box he carries
export const B07: React.FC<ShotProps> = ({ t, shake }) => (
  <SunsetStreet>
    <MovingBox position={[-2.6, 0, 1.6]} rotation={[0, 0.3, 0]} />
    <MovingBox position={[-2.2, 1.1, 1.4]} rotation={[0, -0.2, 0]} scale={0.8} />
    <MovingBox position={[3.0, 0, 0.6]} rotation={[0, 0.6, 0]} />
    <C look={NEWK} position={NK} pose={layer(m.idle(t, 1), { rShoulder: [-2.8, 0, -0.4 + Math.sin(t * 9) * 0.3] })} expression="smile" blinkSeed={9} />
    <Cam pos={[lerp(1.4, 1.0, t / 1.95), 4.0, lerp(10.4, 8.6, ease.inOut(prog(t, 0, 1.95)))]} look={[0.6, 3.6, 0]} fov={46} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

// 8 — "His battery said: nine thousand percent." (riser → boom) : tilt up to a crackling cyan battery
export const B08: React.FC<ShotProps> = ({ t, shake }) => {
  const v = t < 1.0 ? 100 + ease.in(prog(t, 0.2, 1.0)) * 8000 : 9000;
  const hit = t - 1.53;
  return (
    <SunsetStreet>
      <C look={NEWK} position={NK} pose={layer(m.idle(t, 1), hit > 0 ? m.flex() : {})} expression={hit > 0 ? "smug" : "smile"} blinkSeed={9} />
      <Batt look={NEWK} at={NK} level={v / 100} text={pct(v)} t={t} size={0.7 + (hit > 0 ? 0.35 : 0)} light />
      {hit > 0 && <Zaps t={t} position={[NK[0], headTopHD(NEWK) + 0.8, NK[2]]} radius={1.8} n={5} />}
      <Cam pos={[NK[0] + 0.3, lerp(3.4, 5.0, ease.inOut(prog(t, 0, 1.5))), NK[2] + lerp(4.2, 4.8, t / 2)]} look={[NK[0], lerp(4.0, 5.4, ease.inOut(prog(t, 0, 1.5))), NK[2]]} fov={44} shake={shake} />
      <PostFX {...GOLD} bloom={1.0} />
    </SunsetStreet>
  );
};

const VP: V3 = [-1.6, 0, 1.4];

// 9 — "Because every time he hugged someone..." : he hugs a neighbour kid, smiling a bit too wide
export const B09: React.FC<ShotProps> = ({ t, shake }) => {
  const close = ease.inOut(prog(t, 0, 0.8));
  const at: V3 = [lerp(1.4, -0.4, close), 0, 1.3];
  return (
    <SunsetStreet>
      <C look={KIDS[0]} position={VP} rotation={[0, 1.5, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={5} />
      <Batt look={KIDS[0]} at={VP} level={0.9} text="90%" t={t} size={0.7} />
      <C look={NEWK} position={at} rotation={[0, -1.5, 0]} pose={close > 0.7 ? m.hug() : m.walk(t, 0.8)} expression="grin" blinkSeed={9} />
      <Batt look={NEWK} at={at} level={90} text="9000%" t={t} size={0.7} />
      <Cam pos={[-0.4, 4.0, 8.6]} look={[-0.6, 3.6, 1.2]} fov={44} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 10 — "he stole their battery." : green energy streams out of the kid into him; kid drains and slumps
export const B10: React.FC<ShotProps> = ({ t, shake }) => {
  const d = ease.inOut(prog(t, 0.1, 1.0));
  const kidLv = 0.9 * (1 - d);
  const at: V3 = [-0.4, 0, 1.3];
  return (
    <SunsetStreet>
      <C look={KIDS[0]} position={VP} rotation={[0, 1.5, 0]} pose={layer(m.idle(t, 2), slump(ease.in(prog(t, 0.8, 1.2))))} expression={d > 0.6 ? "dizzy" : "shock"} blinkSeed={5} />
      <Batt look={KIDS[0]} at={VP} level={kidLv} text={pct(kidLv * 100)} t={t} size={0.7} />
      <C look={NEWK} position={at} rotation={[0, -1.5, 0]} pose={m.hug()} expression="smug" blinkSeed={9} />
      <Batt look={NEWK} at={at} level={90} text={pct(9000 + d * 90)} t={t} size={0.75} />
      <EnergyBeam from={[VP[0], headTopHD(KIDS[0]) + 0.6, VP[2]]} to={[at[0], headTopHD(NEWK) + 0.6, at[2]]} t={t} color={levelColor(0.9)} k={d > 0 && d < 1 ? 1 : 0} arc={0.6} />
      <Cam pos={[-1.0, 5.0, 6.2]} look={[-1.0, 4.4, 1.3]} fov={44} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 11 — "Group hug!" (boom) : three kids at once, three beams, he crackles
export const B11: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const d = ease.inOut(prog(t, 0.55, 1.05));
  const ring: V3[] = [[-2.0, 0, 0.6], [0.6, 0, -1.4], [2.8, 0, 0.8]];
  return (
    <SunsetStreet>
      <C look={NEWK} position={NK} pose={layer(layer(m.idle(t, 1), m.talk(t, mouthAt(frame))), m.armsUp())} mouth={mouthAt(frame)} expression="grin" blinkSeed={9} />
      <Batt look={NEWK} at={NK} level={95} text={pct(9100 + d * 300)} t={t} size={0.8 + d * 0.3} />
      {d > 0.1 && <Zaps t={t} position={[NK[0], headCenterHD(NEWK), NK[2]]} radius={1.4} n={4} />}
      {ring.map((p, i) => {
        const look = KIDS[i + 1];
        const ry = Math.atan2(NK[0] - p[0], NK[2] - p[2]);
        return (
          <group key={i}>
            <C look={look} position={p} rotation={[0, ry, 0]} pose={layer(m.idle(t + i, i), slump(ease.in(prog(t, 0.85, 1.15))))} expression={d > 0.5 ? "dizzy" : "shock"} blinkSeed={i + 3} />
            <Batt look={look} at={p} level={0.8 * (1 - d)} text={pct(80 * (1 - d))} t={t + i} size={0.6} light={false} />
            <EnergyBeam from={chest(look, p)} to={chest(NEWK, NK)} t={t + i * 0.3} color="#3dff6a" k={d > 0 && d < 1 ? 1 : 0} arc={0.8} n={16} />
          </group>
        );
      })}
      <Cam pos={[0.6, 7.6, 9.6]} look={[0.4, 2.6, 0]} fov={50} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

/* ================================ the baby ================================ */
const BL: V3 = [-0.2, 0, 2.0];

// 12 — "Then he tried to hug my baby sister." : arms wide, he advances on her on the lawn
export const B12: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [lerp(4.2, 2.0, ease.inOut(prog(t, 0, 1.6))), 0, 1.6];
  return (
    <SunsetStreet>
      <C look={BABY} position={BL} rotation={[0, 1.2, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={3} />
      <Batt look={BABY} at={BL} level={1} text="100%" t={t} size={0.55} />
      <C look={NEWK} position={at} rotation={[0, -1.4, 0]} pose={layer(m.walk(t, 0.6), m.hug())} expression="grin" blinkSeed={9} />
      <Batt look={NEWK} at={at} level={95} text="9400%" t={t} size={0.8} />
      <Cam pos={[1.4, 3.4, 11.0]} look={[1.4, 2.6, 1.6]} fov={50} shake={shake} />
      <PostFX {...GOLD} />
    </SunsetStreet>
  );
};

// 13 — "Goo gaga." : low hero close on the baby, unimpressed
export const B13: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunsetStreet>
    <C look={BABY} position={BL} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
    <Batt look={BABY} at={BL} level={1} text="100%" t={t} size={0.6} ry={0.6} />
    <Cam pos={[BL[0] + 2.0, 1.4, BL[2] + 2.6]} look={[BL[0], 2.1, BL[2]]} fov={44} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

// 14 — "That means: wrong baby." (boom on wrong) : her battery flips to ∞, cyan lightning
export const B14: React.FC<ShotProps> = ({ t, shake }) => {
  const inf = t > 0.53;
  return (
    <SunsetStreet>
      <C look={BABY} position={BL} rotation={[0, 0.9, 0]} pose={inf ? layer(m.idle(t, 1), m.flex()) : m.idle(t, 1)} expression={inf ? "angry" : "smug"} blinkSeed={3} glow={inf ? 1 : 0} glowColor="#4fd8ff" />
      <Batt look={BABY} at={BL} level={inf ? 999 : 1} text={inf ? "∞" : "100%"} t={t} size={inf ? 0.9 : 0.6} />
      {inf && <Zaps t={t} position={[BL[0], 1.6, BL[2]]} radius={1.6} n={6} />}
      {inf && <pointLight position={[BL[0], 2.5, BL[2] + 1.5]} color="#4fd8ff" intensity={18} distance={10} decay={2} />}
      <Cam pos={[BL[0] + 1.6, 2.6, BL[2] + lerp(4.2, 3.4, t / 1.4)]} look={[BL[0], 2.6, BL[2]]} fov={46} shake={shake} />
      <PostFX {...(inf ? DEEP : GOLD)} />
    </SunsetStreet>
  );
};

// 15 — "She drained him in one second." (boom) : reverse beam, 9400% → 0%, he folds
export const B15: React.FC<ShotProps> = ({ t, shake }) => {
  const d = ease.in(prog(t, 0.2, 0.95));
  const at: V3 = [2.0, 0, 1.6];
  const lv = 94 * (1 - d);
  return (
    <SunsetStreet>
      <C look={BABY} position={BL} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.6, 0, 0], lShoulder: [-1.6, 0, 0] })} expression="smug" blinkSeed={3} glow={1} glowColor="#4fd8ff" />
      <Batt look={BABY} at={BL} level={999} text="∞" t={t} size={0.8} />
      <C look={NEWK} position={at} rotation={[0, -1.4, 0]} pose={layer(m.hug(), slump(ease.in(prog(t, 0.9, 1.25))))} expression={d > 0.5 ? "dizzy" : "shock"} blinkSeed={9} />
      <Batt look={NEWK} at={at} level={d >= 1 ? 0 : Math.max(0.02, lv)} text={d >= 1 ? "0%" : pct(lv * 100)} t={t} size={0.8} flicker={d} />
      <EnergyBeam from={chest(NEWK, at)} to={[BL[0], 1.4, BL[2]]} t={t} color="#4fd8ff" k={d > 0 && d < 1 ? 1.3 : 0} arc={0.5} n={34} />
      <Cam pos={[0.9, 3.6, 10.4]} look={[0.9, 2.8, 1.6]} fov={48} shake={shake} />
      <PostFX {...DEEP} />
    </SunsetStreet>
  );
};

// 16 — "Now she never sleeps... and neither do we." (fahhh) : 3 AM, baby bouncing at ∞, the family at 0%
export const B16: React.FC<ShotProps> = ({ t, shake }) => (
  <Nursery>
    <C look={BABY} position={[BBP[0], BBP[1] + Math.abs(Math.sin(t * 8)) * 0.5, BBP[2]]} pose={layer(m.idle(t, 1), m.armsUp())} expression="grin" blinkSeed={3} />
    <Batt look={BABY} at={[BBP[0], BBP[1] + Math.abs(Math.sin(t * 8)) * 0.5, BBP[2]]} level={999} text="∞" t={t} size={0.7} />
    {([[DAD, [-4.0, 0, -4.4], 0.5], [MOM, [3.0, 0, -4.6], -0.5], [ME, [-0.2, 0, -2.6], 0]] as [LookHD, V3, number][]).map(([look, p, r], i) => (
      <group key={i}>
        <C look={look} position={p} rotation={[0, r, 0]} pose={layer(m.idle(t, i), { torso: [0.35, 0, 0], neck: [0.45, 0, 0], lShoulder: [0.2, 0, 0.1], rShoulder: [0.2, 0, -0.1] })} expression="dizzy" blinkSeed={i + 1} />
        <Batt look={look} at={p} level={0} text="0%" t={t + i} size={0.6} light={false} />
      </group>
    ))}
    <Cam pos={[-0.4, 6.0, lerp(5.6, 4.6, t / 2.25)]} look={[-0.4, 3.0, -5.6]} fov={52} shake={shake} />
    <PostFX {...DEEP} />
  </Nursery>
);

// 17 — "Comment your battery percentage right now." : me to camera, battery spinning through values
export const B17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const vals = [7, 42, 99, 3, 68, 15];
  const v = t > 1.4 ? -1 : vals[Math.floor(t * 8) % vals.length];
  const at: V3 = [0.4, 0, -3.4];
  return (
    <NightLivingRoom lamp={0.4} keyTarget={[0.4, 2, -3.4]}>
      <C look={ME} position={at} pose={layer(m.idle(t, 2), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} />
      <Batt look={ME} at={at} level={v < 0 ? 0.5 : v / 100} text={v < 0 ? "??%" : `${v}%`} t={t} size={0.9} />
      <Cam pos={[0.6, 4.2, lerp(2.6, 1.8, ease.inOut(prog(t, 0, 1.9)))]} look={[0.4, 4.2, -4]} fov={48} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};
