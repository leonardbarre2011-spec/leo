// "In this town, when someone is kind to you, a light turns on in your house." — 14 shots, moonlit street.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom } from "../../engine/sets4";
import { HeartBurst } from "../../engine/props11";
import { Cookie } from "../../engine/props6";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Puppy } from "../../engine/props25";
import { CookiePlate, EarthNight, GlowHouse, NightStreet, Pops } from "../../engine/props26";
import { NightStars } from "../../engine/props3";
import type { TownShotProps as P } from "../../engine/townKit";

const MAX: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = castHD.dadHome;
const BABY: LookHD = castHD.baby;
const GRAY: LookHD = { ...castHD.dadHome, hairColor: "#e6e6e6", shirt: "#8d8d94", pattern: undefined, pants: "#4a4a54", skin: "#e2b597", beard: true, jacket: "#5f5f6b", size: 0.78 };
const NEIGH: LookHD[] = [castHD.teacher, castHD.grandma, castHD.classmate, castHD.artKid, castHD.promGirl, castHD.reporter, castHD.nerd];

const NIGHT: PostProps = { bloom: 0.95, threshold: 0.72, warm: 0.12, sat: 0.4, contrast: 0.18, vignette: 0.5, exposure: 0.98 };
const COLD: PostProps = { bloom: 0.7, threshold: 0.82, warm: -0.25, sat: 0.12, contrast: 0.22, vignette: 0.65, exposure: 0.9 };
const GLOW: PostProps = { bloom: 1.1, threshold: 0.68, warm: 0.3, sat: 0.55, contrast: 0.16, vignette: 0.45, exposure: 1.0 };

/* ------------------------------ street layout ------------------------------ */
// houses at z = -6 (front face z = -1, porch to z ≈ 1.4, door at x + 0.8). Gray's house at x = 0.
const HZ = -6;
const OURS = -18;
const NEXT = 18;
const ALL = [1, 1, 1, 1];
const Ours: React.FC<{ t: number; x?: number }> = ({ t, x = OURS }) => <GlowHouse position={[x, 0, HZ]} wall="#ffc8dd" roof="#c9184a" door="#ff4d6d" lights={ALL} porch={1} strings={1} t={t} />;
const Next: React.FC<{ t: number; x?: number }> = ({ t, x = NEXT }) => <GlowHouse position={[x, 0, HZ]} wall="#bde0fe" roof="#3a5a9b" door="#4361ee" lights={[1, 0.8, 0, 1]} porch={1} t={t} />;
const Gray: React.FC<{ t: number; lights?: number[]; porch?: number; strings?: number }> = ({ t, lights = [0, 0, 0, 0], porch = 0, strings = 0 }) => (
  <GlowHouse position={[0, 0, HZ]} wall="#9c978e" roof="#3e3e48" door="#5a4a3a" lights={lights} porch={porch} strings={strings} t={t} />
);
const DOOR: V3 = [0.8, 0.6, -0.2]; // standing spot just in front of Gray's door (on the porch)

/* ============================== 1 — RULE ============================== */
// "In this town, when someone is kind to you, a light turns on in your house." : a kid hands a neighbour a cookie — her window lights up behind her
export const S01: React.FC<P> = ({ t, shake }) => {
  const give = 2.0;
  const k = ease.inOut(prog(t, 0, 4));
  const lit = ease.out(clamp((t - give - 0.1) / 0.3));
  return (
    <NightStreet>
      <GlowHouse position={[NEXT, 0, HZ]} wall="#bde0fe" roof="#3a5a9b" door="#4361ee" lights={[0.9, 0, lit, 0]} porch={0.6} t={t} />
      <Ours t={t} x={-18} />
      <C look={castHD.grandma} position={[NEXT - 0.8, 0, 3.0]} rotation={[0, -0.7, 0]} pose={t > give ? layer(m.idle(t, 2), m.holdItem()) : m.idle(t, 2)} expression={t > give ? "love" : "smile"} blinkSeed={2} />
      <C look={MAX} position={[NEXT - 3.4, 0, 3.6]} rotation={[0, 0.9, 0]} pose={t < give ? layer(m.idle(t, 1), m.holdOut()) : m.idle(t, 1)} expression="grin" blinkSeed={1} />
      {t < give && <Cookie position={[NEXT - 2.4, 2.25, 4.1]} r={0.3} rotation={[Math.PI / 2, 0, 0]} />}
      <Pops t={t - give - 0.1} at={[NEXT + 4.5, 7.6, HZ + 5.5]} color="#ffe08a" n={16} r={1.8} />
      <Cam pos={[lerp(NEXT - 7, NEXT - 3, k), lerp(4.6, 5.4, k), lerp(17, 15, k)]} look={[NEXT - 0.5, 4.6, 0]} fov={50} shake={shake} />
      <PostFX {...NIGHT} />
    </NightStreet>
  );
};

/* ============================== 2–3 — OUR HOUSE ============================== */
// "Our house is so bright…" : crane up our house — every window, porch, fairy lights
export const S02: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.25));
  return (
    <NightStreet>
      <Ours t={t} x={0} />
      <GlowHouse position={[-18, 0, HZ]} wall="#fff3b0" roof="#e09f3e" lights={[0.6, 0, 0, 0.8]} porch={0.5} t={t} />
      <Next t={t} />
      <C look={MOM} position={[-1.4, 0, 3.4]} rotation={[0, 0.2, 0]} pose={m.idle(t, 2)} expression="grin" blinkSeed={2} />
      <C look={MAX} position={[1.4, 0, 3.6]} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 1), m.armsUp())} expression="grin" blinkSeed={1} />
      <Cam pos={[0.6, lerp(3.6, 8.5, k), lerp(14, 19, k)]} look={[0.4, lerp(3.8, 6.2, k), -2]} fov={50} shake={shake} />
      <PostFX {...GLOW} />
    </NightStreet>
  );
};

// "…you can see it from space." : the planet at night, one blinding dot
export const S03: React.FC<P> = ({ t, shake }) => {
  const beacon = ease.outBack(clamp((t - 0.55) / 0.4));
  return (
    <group>
      <color attach="background" args={["#01030a"]} />
      <NightStars count={2400} radius={240} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[-40, 10, 20]} intensity={0.8} color="#9fb4ff" />
      <EarthNight t={t} radius={20} beacon={0.35 + beacon * 0.65} position={[0, -6, 0]} />
      <Cam pos={[0, 2.5 - t * 0.3, lerp(44, 36, ease.inOut(clamp(t / 1.6)))]} look={[0, 1.5, 0]} fov={46} far={600} shake={shake} />
      <PostFX {...GLOW} />
    </group>
  );
};

/* ============================== 4–5 — DAD / DOG ============================== */
const DADP: V3 = [OURS - 1.2, 0, 3.4];
// "My dad says it's because of him." : dad thumbs himself proudly in front of the glowing house
export const S04: React.FC<P> = ({ t, shake }) => (
  <NightStreet>
    <Ours t={t} />
    <C look={DAD} position={DADP} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 4), { rShoulder: [-1.2, 0.9, 0.2], torso: [-0.08, 0, 0] })} expression="smug" mouth={t < 1.6 ? (Math.sin(t * 13) + 1) * 0.3 : 0} blinkSeed={4} />
    <Cam pos={[DADP[0] + 1.6, 4.6, DADP[2] + lerp(8.5, 7.5, t / 1.9)]} look={[DADP[0] + 0.4, 4.0, DADP[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightStreet>
);

// "It's because of the dog." : mom, Max and the baby all hug the dog — a window lights with each hug; dad deflates (fahhh)
export const S05: React.FC<P> = ({ t, shake }) => {
  const dp: V3 = [OURS + 1.2, 0, 3.6];
  return (
    <NightStreet>
      <Ours t={t} />
      <Puppy position={dp} rotation={[0, 0.2, 0]} t={t} scale={0.95} wag={1} color="#c98a4b" jump={0} />
      <C look={MOM} position={[dp[0] - 1.6, 0, dp[2] - 0.3]} rotation={[0, 1.2, 0]} pose={layer(m.idle(t, 2), m.kneel(), m.hug())} expression="love" blinkSeed={2} />
      <C look={MAX} position={[dp[0] + 1.6, 0, dp[2] - 0.2]} rotation={[0, -1.2, 0]} pose={layer(m.idle(t, 1), m.kneel(), m.hug())} expression="love" blinkSeed={1} />
      <C look={DAD} position={[OURS - 2.6, 0, 2.6]} rotation={[0, 0.4, 0]} pose={layer(m.idle(t, 4), m.shrug())} expression="sad" blinkSeed={4} />
      <HeartBurst t={t - 0.2} position={[dp[0], 2.8, dp[2]]} n={10} size={0.7} />
      <Cam pos={[OURS + 0.2, 5.2, 15.5]} look={[OURS, 3.2, 2.8]} fov={46} shake={shake} />
      <PostFX {...NIGHT} />
    </NightStreet>
  );
};

/* ============================== 6–8 — MR GRAY ============================== */
// "But one house is always dark." : pan along the bright street… to one black house — punch in
export const S06: React.FC<P> = ({ t, shake }) => {
  const pan = ease.inOut(clamp(t / 0.95));
  const punch = ease.out(clamp((t - 0.96) / 0.35));
  return (
    <NightStreet lamps={0.35}>
      <Ours t={t} />
      <Next t={t} />
      <GlowHouse position={[-36, 0, HZ]} wall="#caffbf" roof="#2d6a4f" lights={[1, 1, 0.7, 1]} porch={1} t={t} />
      <Gray t={t} />
      <Cam pos={[lerp(-26, 0.4, pan), lerp(5.5, 5.0, punch), lerp(19, 13, punch)]} look={[lerp(-26, 0.3, pan), lerp(5.0, 5.8, punch), -3]} fov={50} shake={shake} />
      <PostFX {...(t > 0.96 ? COLD : NIGHT)} />
    </NightStreet>
  );
};

// "Old Mister Gray's." : he peers out through the dark top-left window, lit only by the moon
export const S07: React.FC<P> = ({ t, shake }) => (
  <NightStreet lamps={0.25}>
    <Gray t={t} />
    <C look={GRAY} position={DOOR} rotation={[0, 0.1, 0]} pose={layer(m.idle(t * 0.6, 3), { neck: [0.2, 0, 0], torso: [0.08, 0, 0] })} expression="sad" blinkSeed={3} />
    <spotLight position={[-6, 12, 10]} target-position={[DOOR[0], 3.5, DOOR[2]]} angle={0.35} penumbra={1} intensity={160} color="#8fb0ff" />
    <Cam pos={[DOOR[0] + 1.2, 3.7, lerp(7.4, 6.2, t / 1.5)]} look={[DOOR[0], 3.5, DOOR[2]]} fov={42} shake={shake} />
    <PostFX {...COLD} />
  </NightStreet>
);

// "Twenty years. Not one light." : inside — he sits alone on the sofa in the dark, a moonbeam across him
export const S08: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0} keyTarget={[3.4, 1.5, -7]}>
    <C look={GRAY} position={[3.4, 0.95, -7.3]} rotation={[0, 0, 0]} pose={layer(m.sit(), { neck: [0.3, 0, 0], torso: [0.1, 0, 0], lShoulder: [-0.5, 0, 0.1], rShoulder: [-0.5, 0, -0.1] })} expression="sad" blinkSeed={3} />
    <Cam pos={[lerp(7.8, 7.2, t / 1.6), 5.0, lerp(0.4, -0.6, t / 1.6)]} look={[3.4, 2.8, -7.3]} fov={40} shake={shake} />
    <PostFX {...COLD} />
  </NightLivingRoom>
);

/* ============================== 9–10 — COOKIES / KNOCK ============================== */
// "So tonight, we left cookies on his porch…" : Max carries a plate up the steps, the baby crawling behind
export const S09: React.FC<P> = ({ t, shake }) => {
  const u = ease.inOut(clamp(t / 1.8));
  const mp: V3 = [lerp(2.4, 1.6, u), u > 0.55 ? 0.6 : lerp(0, 0.6, clamp((u - 0.35) / 0.2)), lerp(5.8, 0.7, u)];
  const plate = t > 2.0;
  return (
    <NightStreet lamps={0.7}>
      <Gray t={t} />
      <C look={MAX} position={mp} rotation={[0, Math.PI - 0.1, 0]} pose={plate ? layer(m.idle(t, 1), m.kneel()) : layer(m.walk(t, 0.7), m.holdOut())} expression="smile" blinkSeed={1} />
      {!plate && <CookiePlate position={[mp[0] + 0.1, mp[1] + 2.15, mp[2] - 1.2]} scale={0.7} />}
      {plate && <CookiePlate position={[0.4, 0.6, 0.3]} scale={0.7} />}
      <C look={BABY} position={[lerp(3.6, 2.6, u), 0, lerp(7.2, 3.4, u)]} rotation={[0, Math.PI - 0.2, 0]} pose={layer(m.kneel(), { torso: [0.9, 0, 0], lShoulder: [-1.2 + Math.sin(t * 8) * 0.4, 0, 0], rShoulder: [-1.2 - Math.sin(t * 8) * 0.4, 0, 0], neck: [-0.6, 0, 0] })} expression="smile" blinkSeed={6} />
      <Cam pos={[5.0, 4.6, 13.5]} look={[1.2, 2.8, 1.0]} fov={46} shake={shake} />
      <PostFX {...COLD} />
    </NightStreet>
  );
};

// "…and knocked." : close on the door — knock, knock
export const S10: React.FC<P> = ({ t, shake }) => {
  const knock = Math.max(0, Math.sin(t * 14)) * (t < 0.7 ? 1 : 0);
  const mp: V3 = [DOOR[0] - 1.0, 0.6, DOOR[2] + 0.9];
  return (
    <NightStreet lamps={0.6}>
      <Gray t={t} />
      <CookiePlate position={[0.0, 0.6, 0.6]} scale={0.7} />
      <C look={MAX} position={mp} rotation={[0, Math.PI + 0.25, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-1.75 + knock * 0.35, 0, 0.1] })} expression="smile" blinkSeed={1} />
      <Cam pos={[-3.2, 3.6, lerp(9.5, 8.8, t)]} look={[0.5, 2.8, 0]} fov={40} shake={shake} />
      <PostFX {...COLD} />
    </NightStreet>
  );
};

/* ============================== 11–13 — LIGHTS ON ============================== */
// "One window lit up. Then every window." : wide — one window… then the whole house bursts alight
export const S11: React.FC<P> = ({ t, shake }) => {
  const one = ease.out(clamp((t - 0.45) / 0.3));
  const all = (i: number) => ease.out(clamp((t - 1.18 - i * 0.08) / 0.25));
  const lights = [one, all(0), all(1), all(2)];
  return (
    <NightStreet>
      <Gray t={t} lights={lights} porch={all(3)} strings={clamp((t - 1.3) / 0.8)} />
      <CookiePlate position={[0.0, 0.6, 0.6]} scale={0.7} />
      <C look={MAX} position={[-0.2, 0, 3.2]} rotation={[0, Math.PI, 0]} pose={t > 1.2 ? layer(m.idle(t, 1), m.armsUp()) : m.idle(t, 1)} expression="grin" blinkSeed={1} />
      <Pops t={t - 0.45} at={[-4.5, 7.6, HZ + 5.6]} color="#ffe08a" n={16} r={1.8} />
      {[0, 1, 2].map((i) => (
        <Pops key={i} t={t - 1.18 - i * 0.08} at={[[0, 4.5, -4.5][i], [7.6, 7.6, 3.2][i], HZ + 5.6]} color="#ffe08a" n={12} r={1.6} />
      ))}
      <Cam pos={[0.6, lerp(4.6, 5.4, t / 2.5), lerp(17, 15, t / 2.5)]} look={[0.4, 5.4, -2]} fov={50} shake={shake} />
      <PostFX {...(t > 0.45 ? GLOW : COLD)} />
    </NightStreet>
  );
};

// "Then the whole street came to say hi." : neighbours crowd the porch with pies & flowers; Mr Gray at the door, beaming
export const S12: React.FC<P> = ({ t, shake }) => (
  <NightStreet>
    <Gray t={t} lights={ALL} porch={1} strings={1} />
    <C look={GRAY} position={DOOR} rotation={[0, 0, 0]} pose={layer(m.idle(t, 3), { rShoulder: [-2.9, 0, -0.3 + Math.sin(t * 6) * 0.25] })} expression="grin" blinkSeed={3} />
    {NEIGH.map((l, i) => {
      const a = -0.9 + (i / (NEIGH.length - 1)) * 1.8;
      const arrive = ease.out(clamp((t - i * 0.12) / 0.8));
      const p: V3 = [[-6.5, -5, -3.5, 3.5, 5, 6.5, -2][i] + 0.8, 0, [2.4, 3.6, 4.6, 4.6, 3.6, 2.4, 6.5][i] + (1 - arrive) * 6];
      return <C key={i} look={l} position={p} rotation={[0, Math.PI + a * 0.8, 0]} pose={arrive < 1 ? m.walk(t + i, 0.8) : layer(m.idle(t, i), i % 2 ? m.holdOut() : m.armsUp())} expression="grin" blinkSeed={i} />;
    })}
    <Puppy position={[2.4, 0, 2.2]} rotation={[0, Math.PI, 0]} t={t} scale={0.9} wag={1} color="#c98a4b" jump={Math.abs(Math.sin(t * 6)) * 0.3} />
    <Cam pos={[0.8, 6.6, 17]} look={[0.6, 3.4, -0.5]} fov={50} shake={shake} />
    <PostFX {...GLOW} />
  </NightStreet>
);

// "Now his house is the brightest one in town." : crane up — his house blazes brightest of the whole street
export const S13: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.3));
  return (
    <NightStreet>
      <Gray t={t} lights={ALL} porch={1} strings={1} />
      <pointLight position={[0, 14, 2]} intensity={80} distance={30} color="#ffcf7a" />
      <Ours t={t} />
      <Next t={t} />
      <GlowHouse position={[-36, 0, HZ]} wall="#caffbf" roof="#2d6a4f" lights={[1, 0, 0.7, 1]} porch={1} t={t} />
      <GlowHouse position={[36, 0, HZ]} wall="#e0c3fc" roof="#6a4c93" lights={[0, 1, 1, 0]} porch={0.6} t={t} />
      <Cam pos={[0.4, lerp(5, 22, k), lerp(16, 34, k)]} look={[0.2, lerp(5, 3, k), -4]} fov={52} shake={shake} />
      <PostFX {...GLOW} />
    </NightStreet>
  );
};

// "Comment who turns on YOUR lights." : Mr Gray, Max, the baby and the dog in front of the glowing house
export const S14: React.FC<P> = ({ t, shake }) => (
  <NightStreet>
    <Gray t={t} lights={ALL} porch={1} strings={1} />
    <C look={GRAY} position={[0.9, 0, 3.0]} rotation={[0, -0.15, 0]} pose={layer(m.idle(t, 3), { lShoulder: [-1.3, -0.4, 0.2] })} expression="grin" blinkSeed={3} />
    <C look={MAX} position={[-1.4, 0, 3.4]} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="grin" blinkSeed={1} />
    <C look={BABY} position={[-0.2, 0, 4.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 6), m.armsUp())} expression="grin" blinkSeed={6} />
    <Puppy position={[2.5, 0, 4.4]} rotation={[0, -0.3, 0]} t={t} scale={0.9} wag={1} color="#c98a4b" />
    <Cam pos={[0, 4.4, 15]} look={[0, 3.6, 2]} fov={48} shake={shake} />
    <PostFX {...GLOW} />
  </NightStreet>
);
