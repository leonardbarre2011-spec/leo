// "In this town, every house has a snow globe of itself… my little brother shook ours every school morning." — 17 shots.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Box } from "../../engine/props";
import { NightLivingRoom } from "../../engine/sets4";
import { makeTexture } from "../../engine/textures";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { BuriedCar, SnowGlobe, SnowTown, Snowfall } from "../../engine/props22";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const NARPJ: LookHD = { ...NAR, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long" };
const BROPJ: LookHD = { ...castHD.kid5, shirt: "#ffd6a5", pants: "#ffd6a5", sleeves: "long", hairColor: "#3b2416" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab", sleeves: "long" };
const DAD: LookHD = { ...castHD.dadHome };
const BULLY: LookHD = { ...castHD.classmate, shirt: "#2b2d42" };
const BULLY2: LookHD = { ...castHD.nerd, shirt: "#6a4c93" };

const DAY: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.05, sat: 0.35, contrast: 0.12, vignette: 0.4, exposure: 1.0 };
const COLD: PostProps = { bloom: 0.7, threshold: 0.92, warm: -0.1, sat: 0.35, contrast: 0.2, vignette: 0.48, exposure: 0.86 };
const NIGHTP: PostProps = { bloom: 1.05, threshold: 0.76, warm: -0.1, sat: 0.35, contrast: 0.2, vignette: 0.6, exposure: 0.95 };
const GLOW: PostProps = { bloom: 1.1, threshold: 0.74, warm: 0.1, sat: 0.4, contrast: 0.18, vignette: 0.55, exposure: 0.98 };
const GREY: PostProps = { bloom: 0.6, threshold: 0.9, warm: -0.2, sat: -0.6, contrast: 0.18, vignette: 0.62, exposure: 0.92 };

/** Our house = the 3rd CandyTown house (x = -9). Snow caps + drifts only on it. */
const OUR_X = -9;
const SnowOnOurHouse: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <group position={[OUR_X, 0, -15]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[0, 12.1 + 0.35, s * (2.85 + 0.2)]} rotation={[s * 0.62, 0, 0]} scale={[1, k, 1]}>
        <boxGeometry args={[17.8, 0.45, 7.4]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} emissive="#e8f2ff" emissiveIntensity={0.15} />
      </mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 6]}>
      <circleGeometry args={[11 * k + 0.01, 40]} />
      <meshStandardMaterial color="#ffffff" roughness={0.9} />
    </mesh>
    {[-6, -2, 4.5].map((x, i) => (
      <mesh key={i} position={[x, 0, 6.2]} scale={[2.2 * k + 0.01, 0.9 * k + 0.01, 1.4]}>
        <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
    ))}
    <Snowfall t={t} center={[0, 0, 4]} hw={9} hd={7} top={22} n={260} size={0.1} />
    {/* tiny personal snow cloud */}
    {[[-4, 0], [0, 0.5], [4, 0], [-2, -1], [2, -1]].map(([x, z], i) => (
      <mesh key={`c${i}`} position={[x, 22, z + 2]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[3, 16, 12]} />
        <meshStandardMaterial color="#e9eef6" roughness={1} emissive="#cfd8e8" emissiveIntensity={0.25} />
      </mesh>
    ))}
  </group>
);

const signTex = () =>
  makeTexture("school-closed", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ffd23f";
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "bold 64px 'Trebuchet MS', sans-serif";
    ctx.fillText("SCHOOL CLOSED", w / 2, 105);
    ctx.fillStyle = "#9fd8ff";
    ctx.font = "bold 58px 'Trebuchet MS', sans-serif";
    ctx.fillText("SNOW DAY #5", w / 2, 190);
  });
const Sign: React.FC<{ position: V3 }> = ({ position }) => {
  const tx = useMemo(signTex, []);
  return (
    <group position={position}>
      <Box size={[0.3, 5, 0.3]} color="#555" position={[-2.4, 2.5, 0]} />
      <Box size={[0.3, 5, 0.3]} color="#555" position={[2.4, 2.5, 0]} />
      <mesh position={[0, 4.4, 0.18]}>
        <planeGeometry args={[5.6, 2.8]} />
        <meshStandardMaterial map={tx} roughness={0.6} emissive="#ffffff" emissiveMap={tx} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 5.9, 0.1]} scale={[1, 0.3, 0.6]}>
        <sphereGeometry args={[2.9, 16, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
    </group>
  );
};

const clockTex = () =>
  makeTexture("clock-6am", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ff3b3b";
    ctx.textAlign = "center";
    ctx.font = "bold 84px 'Courier New', monospace";
    ctx.fillText("6:00", w / 2, 96);
  });
const AlarmClock: React.FC<{ position: V3 }> = ({ position }) => {
  const tx = useMemo(clockTex, []);
  return (
    <group position={position}>
      <Box size={[1.4, 0.8, 0.5]} color="#2b2d42" r={0.1} />
      <mesh position={[0, 0, 0.26]}>
        <planeGeometry args={[1.2, 0.6]} />
        <meshBasicMaterial map={tx} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0.6]} color="#ff4d4d" intensity={2} distance={3} />
    </group>
  );
};

/** Shelf with our snow globe by the living-room window (night). */
const GLOBE_AT: V3 = [-1.5, 2.2, -4.5];
const Shelf: React.FC = () => (
  <group>
    <Box size={[2.6, 0.22, 2.0]} color="#8a5a32" position={[GLOBE_AT[0], GLOBE_AT[1] - 0.11, GLOBE_AT[2]]} />
    {[[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]].map(([x, z], i) => (
      <Box key={i} size={[0.18, GLOBE_AT[1] - 0.2, 0.18]} color="#6b4a32" position={[GLOBE_AT[0] + x, (GLOBE_AT[1] - 0.2) / 2, GLOBE_AT[2] + z]} />
    ))}
  </group>
);

// 1 — "In this town, every house has a snow globe of itself." : a glittering globe of our house on the porch rail, the real house behind
export const G01: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <Box size={[3, 0.3, 1.2]} color="#ffffff" position={[OUR_X + 3, 3.0, -4.6]} />
    <SnowGlobe position={[OUR_X + 3, 3.15, -4.6]} t={t} scale={1.1} wall="#cdeac0" roof="#2d6a4f" glow={0.6} />
    <Cam pos={[OUR_X + lerp(4.4, 3.6, t / 3.3), lerp(4.6, 5.2, t / 3.3), lerp(3.4, 4.4, t / 3.3)]} look={[OUR_X + 2.2, 5.4, -9]} fov={50} shake={shake} />
    <PostFX {...DAY} />
  </CandyTown>
);

// 2 — "Shake it, and it snows on your house." : the globe shakes, and real snow starts falling over the real house
export const G02: React.FC<P> = ({ t, shake }) => {
  const sh = t < 1 ? 1 : 0.2;
  return (
    <CandyTown>
      <SnowOnOurHouse t={t} k={ease.out(prog(t, 0.5, 1.8))} />
      <Box size={[3, 0.3, 1.2]} color="#ffffff" position={[OUR_X + 3, 3.0, -4.6]} />
      <SnowGlobe position={[OUR_X + 3, 3.15, -4.6]} t={t} shake={sh} scale={1.1} wall="#cdeac0" roof="#2d6a4f" glow={0.6} />
      <Cam pos={[OUR_X + 6, 5.4, 9]} look={[OUR_X + 2, 7, -9]} fov={56} shake={shake} />
      <PostFX {...COLD} />
    </CandyTown>
  );
};

// 3 — "Our neighbors shake theirs every Christmas." : snowy street, a neighbor waving in a Santa hat, lights twinkling
export const G03: React.FC<P> = ({ t, shake }) => (
  <SnowTown t={t} day={1} houses={6}>
    {Array.from({ length: 18 }).map((_, i) => (
      <mesh key={i} position={[9 - 8 + i * 0.9, 9.7 + Math.sin(i) * 0.1, -9.6]}>
        <sphereGeometry args={[0.15, 8, 6]} />
        <meshBasicMaterial color={new THREE.Color(["#ff4d6d", "#06d6a0", "#ffd23f", "#2ec4ff"][i % 4]).multiplyScalar(Math.floor(t * 4 + i) % 2 ? 2 : 0.6)} toneMapped={false} />
      </mesh>
    ))}
    <C look={{ ...castHD.grandma, jacket: "#c1121f" }} position={[11, 0, -2]} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 3), { rShoulder: [-2.6, 0, -0.3 + Math.sin(t * 8) * 0.3] })} expression="grin" blinkSeed={3} />
    <Cam pos={[6, 5, 11]} look={[9, 5, -6]} fov={52} shake={shake} />
    <PostFX {...COLD} />
  </SnowTown>
);

// 4 — "My dad shook ours once…" : dad shaking the globe like a maraca
export const G04: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <C look={DAD} position={[OUR_X + 6, 0, -1]} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 7), m.lift(), { root: [Math.sin(t * 30) * 0.08, 0, 0] })} expression="grin" blinkSeed={7} />
    <SnowGlobe position={[OUR_X + 6 + Math.sin(t * 30) * 0.4, 8.2, -0.9]} rotation={[0, 0, Math.sin(t * 30) * 0.4]} t={t} shake={1} scale={0.9} wall="#cdeac0" roof="#2d6a4f" glow={0.4} />
    <Cam pos={[OUR_X + 7.4, 6.4, 10]} look={[OUR_X + 6, 6.8, -1]} fov={52} shake={shake + 0.03} />
    <PostFX {...DAY} />
  </CandyTown>
);

// 5 — "and the snow buried his car." : a giant snow mound where his car was; dad's face, frozen
export const G05: React.FC<P> = ({ t, shake }) => (
  <SnowTown t={t} day={1} houses={6} falling={0.6}>
    <BuriedCar position={[-5.2, 0, 2.6]} rotation={[0, 0.3, 0]} depth={0.35} color="#c1121f" />
    <C look={{ ...DAD, jacket: "#3a5a9b" }} position={[-2.2, 0, 4.4]} rotation={[0, -0.6, 0]} pose={t > 1.2 ? m.facepalm() : layer(m.idle(t, 7), { neck: [0.1, -0.3, 0] })} expression="shock" blinkSeed={7} />
    <Cam pos={[0.6, 4.2, 14]} look={[-4.4, 2.6, 2.6]} fov={52} shake={shake} />
    <PostFX {...COLD} />
  </SnowTown>
);

// 6 — "But this week, it snowed on our house every single morning." : dawn: a private snow cloud dumping snow only on our house
export const G06: React.FC<P> = ({ t, shake }) => (
  <CandyTown dusk={1}>
    <SnowOnOurHouse t={t} />
    <Cam pos={[OUR_X + lerp(7, 9, t / 3.4), 9, 30]} look={[OUR_X + 2, 9, -12]} fov={50} shake={shake} />
    <PostFX {...COLD} />
  </CandyTown>
);

// 7 — "Only our house. Only on school days." : high wide shot: one white house in a row of green-lawned houses
export const G07: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <SnowOnOurHouse t={t} />
    <Cam pos={[OUR_X + lerp(-2, 2, t / 2.5), 34, 48]} look={[OUR_X, 4, -12]} fov={56} shake={shake} />
    <PostFX {...DAY} />
  </CandyTown>
);

// 8 — "No school for five days." : the school sign, buried in snow: SCHOOL CLOSED – SNOW DAY #5
export const G08: React.FC<P> = ({ t, shake }) => (
  <SnowTown t={t} day={1} houses={6}>
    <Sign position={[0, 0, 2]} />
    <Cam pos={[0.5, 4.6, lerp(15, 13.5, t / 1.5)]} look={[0, 4.4, 2]} fov={46} shake={shake} />
    <PostFX {...COLD} />
  </SnowTown>
);

// 9 — "Mom was so confused." : mom at the door with her coffee, staring at the snow, scratching her head
export const G09: React.FC<P> = ({ t, shake }) => (
  <SnowTown t={t} day={1} houses={6} falling={0.5}>
    <C look={MOM} position={[OUR_X + 0.8, 0.6, -6.6]} rotation={[0, 0.1, 0]} pose={layer(m.idle(t, 2), m.shrug())} expression="shock" blinkSeed={2} />
    <Cam pos={[OUR_X + 3.4, 4.4, 1]} look={[OUR_X + 0.8, 4.4, -6.6]} fov={46} shake={shake} />
    <PostFX {...COLD} />
  </SnowTown>
);

// 10 — "So last night, I hid and waited." : the dark living room; the narrator peeks over the sofa, the globe glowing on its shelf
export const G10: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.05} keyTarget={[3, 2, -7]}>
    <Shelf />
    <SnowGlobe position={GLOBE_AT} t={t} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1} />
    <C look={NARPJ} position={[4.2, 0, -9.3]} rotation={[0, -0.4, 0]} pose={layer(m.kneel(), { neck: [0, Math.sin(t * 1.5) * 0.3, 0] })} expression="neutral" blinkSeed={1} />
    <Cam pos={[-3.6, 3.8, 3]} look={[1.2, 2.4, -6.5]} fov={52} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightLivingRoom>
);

// 11 — "At six in the morning, someone tiptoed to the snow globe." : 6:00 on the clock; a small shadow tiptoes across the room
export const G11: React.FC<P> = ({ t, shake }) => {
  const early = t < 1.2;
  const x = lerp(5, 0.2, prog(t, 1.2, 3.4));
  return (
    <NightLivingRoom lamp={0.03} keyTarget={[3, 2, -7]}>
      <Shelf />
      <SnowGlobe position={GLOBE_AT} t={t} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1} />
      {early ? (
        <>
          <AlarmClock position={[0, 2, -2]} />
          <Cam pos={[0, 2.2, 1]} look={[0, 2, -2]} fov={40} shake={shake} />
        </>
      ) : (
        <>
          <C look={{ ...BROPJ, shirt: "#15121c", pants: "#15121c", skin: "#2a2230", hairColor: "#0c0a10" }} position={[x, 0, -2.4]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.walk(t, 0.25), { root: [0, 0.12, 0], torso: [0.15, 0, 0] })} expression="neutral" blinkSeed={5} />
          <Cam pos={[0.5, 3.2, 6]} look={[0.6, 2.2, -3.4]} fov={50} shake={shake} />
        </>
      )}
      <PostFX {...NIGHTP} />
    </NightLivingRoom>
  );
};

// 12 — "It was my little brother." : the globe's glow lights his face: the little brother, on tiptoes
export const G12: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.03} keyTarget={[3, 2, -7]}>
    <Shelf />
    <SnowGlobe position={GLOBE_AT} t={t} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1.6} />
    <pointLight position={[GLOBE_AT[0], GLOBE_AT[1] + 1.4, GLOBE_AT[2] + 1.2]} color="#cfe8ff" intensity={8} distance={5} />
    <C look={BROPJ} position={[GLOBE_AT[0], 0, GLOBE_AT[2] + 2.2]} rotation={[0, Math.PI - 0.8, 0]} pose={layer(m.holdOut(), { root: [0, 0.2, 0], neck: [0.25, 0, 0] })} expression="neutral" blinkSeed={5} />
    <Cam pos={[GLOBE_AT[0] + lerp(6, 5.4, t / 1.9), 3.6, GLOBE_AT[2] + lerp(0.2, 0.6, t / 1.9)]} look={[GLOBE_AT[0], 2.8, GLOBE_AT[2] + 1.1]} fov={46} shake={shake} />
    <PostFX {...GLOW} />
  </NightLivingRoom>
);

// 13 — "He shook it with both hands, and whispered:" : both little hands shake the globe; a blizzard swirls inside
export const G13: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.03} keyTarget={[3, 2, -7]}>
    <Shelf />
    <SnowGlobe position={[GLOBE_AT[0] + Math.sin(t * 26) * 0.12, GLOBE_AT[1], GLOBE_AT[2]]} rotation={[0, 0, Math.sin(t * 26) * 0.15]} t={t} shake={1} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1.6} />
    <C look={BROPJ} position={[GLOBE_AT[0], 0, GLOBE_AT[2] + 1.6]} rotation={[0, Math.PI + 0.8, 0]} pose={layer({ lShoulder: [-1.5, 0, 0.3], rShoulder: [-1.5, 0, -0.3], neck: [0.3, 0, 0] }, { root: [Math.sin(t * 26) * 0.04, 0.2, 0] })} expression="angry" blinkSeed={5} />
    <Cam pos={[GLOBE_AT[0] - 5.6, 4.0, GLOBE_AT[2] + 0.2]} look={[GLOBE_AT[0], 2.8, GLOBE_AT[2] + 0.9]} fov={46} shake={shake} />
    <PostFX {...GLOW} />
  </NightLivingRoom>
);

// 14 — "No school. Then nobody can be mean to him." : close on the brother, whispering to the globe
export const G14: React.FC<P> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.03} keyTarget={[3, 2, -7]}>
    <Shelf />
    <SnowGlobe position={GLOBE_AT} t={t} shake={0.3} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1.6} />
    <C look={BROPJ} position={[GLOBE_AT[0], 0, GLOBE_AT[2] + 1.6]} rotation={[0, Math.PI - 0.9, 0]} pose={layer({ lShoulder: [-1.4, 0, 0.3], rShoulder: [-1.4, 0, -0.3], neck: [0.3, 0, 0] }, { root: [0, 0.2, 0] })} expression="sad" mouth={0.3 + Math.abs(Math.sin(t * 9)) * 0.4} blinkSeed={5} />
    <Cam pos={[GLOBE_AT[0] + 4.6, 3.5, GLOBE_AT[2] + 0.8]} look={[GLOBE_AT[0], 3.0, GLOBE_AT[2] + 1.3]} fov={40} shake={shake} />
    <PostFX {...GLOW} />
  </NightLivingRoom>
);

// 15 — "He knew about the kids at school." : grey memory: two bigger kids shove the narrator, laughing
export const G15: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <C look={NAR} position={[0, 0, 0]} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 1), m.nervous(), { torso: [0.1, 0, Math.sin(t * 5) * 0.05] })} expression="sad" blinkSeed={1} />
    <C look={BULLY} position={[-2.6, 0, -1.4]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 2), m.pointCam())} expression="smug" blinkSeed={2} />
    <C look={BULLY2} position={[2.8, 0, -1.6]} rotation={[0, -0.9, 0]} pose={layer(m.idle(t, 3), m.crossArms())} expression="grin" blinkSeed={3} />
    <Cam pos={[0.6, 4.4, 9]} look={[0, 3.6, -0.6]} fov={50} shake={shake} />
    <PostFX {...GREY} />
  </CandyTown>
);

// 16 — "He knew… and he never told anyone." : the narrator steps out of hiding and hugs him in the snow globe's light
export const G16: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.2));
  return (
    <NightLivingRoom lamp={0.03} keyTarget={[3, 2, -7]}>
      <Shelf />
      <SnowGlobe position={GLOBE_AT} t={t} scale={0.55} wall="#cdeac0" roof="#2d6a4f" glow={1.6} />
      <C look={BROPJ} position={[GLOBE_AT[0] - 0.8, 0, GLOBE_AT[2] + 2.2]} rotation={[0, Math.PI / 2, 0]} pose={k > 0.9 ? m.hug() : m.idle(t, 5)} expression={k > 0.9 ? "smile" : "shock"} blinkSeed={5} />
      <C look={NARPJ} position={[lerp(4.5, GLOBE_AT[0] + 0.7, k), 0, GLOBE_AT[2] + 2.2]} rotation={[0, -Math.PI / 2, 0]} pose={k > 0.9 ? layer(m.kneel(), m.hug()) : m.walk(t, 0.4)} expression="sad" blinkSeed={1} />
      <Cam pos={[GLOBE_AT[0] + lerp(0.6, 0.2, t / 2.4), 3.4, lerp(4.8, 3.8, t / 2.4)]} look={[GLOBE_AT[0], 2.8, GLOBE_AT[2] + 2.2]} fov={44} shake={shake} />
      <PostFX {...GLOW} />
    </NightLivingRoom>
  );
};

// 17 — CTA : morning: the two brothers at the window in pajamas watching the snow, the globe between them
export const G17: React.FC<P> = ({ t, shake }) => (
  <SnowTown t={t} day={0.2} houses={6}>
    <C look={NARPJ} position={[OUR_X + 3.6, 0.6, -6.8]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-0.3, 0, -0.5] })} expression="smile" blinkSeed={1} />
    <C look={BROPJ} position={[OUR_X + 5.7, 0.6, -6.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), { lShoulder: [-0.3, 0, 0.5] })} expression="grin" blinkSeed={5} />
    <SnowGlobe position={[OUR_X + 4.7, 2.9, -6.2]} t={t} scale={0.6} wall="#cdeac0" roof="#2d6a4f" glow={1} />
    <Cam pos={[OUR_X + 5.2, lerp(4.2, 5, t / 2.4), lerp(4, 6, t / 2.4)]} look={[OUR_X + 4.7, 4, -6.6]} fov={46} shake={shake} />
    <PostFX {...COLD} />
  </SnowTown>
);
