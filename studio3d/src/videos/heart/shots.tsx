// "In this world, your heart glows when you're in love" – 17 shots. The chest hearts are the key
// lights: emissive heart + additive halo + pink point light that spills on faces, walls and desks.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headCenterHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Pizza, Door } from "../../engine/props2";
import { Table } from "../../engine/props";
import { HeartBurst, MoodFlare } from "../../engine/props11";
import { SmartPhone } from "../../engine/props12";
import { ChestHeart, FireAlarm, HomeworkStack, SprinklerRain } from "../../engine/props14";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#2a6fdb", decal: "none", hair: "spiky", hairColor: "#2b1a10", iris: "#5a3a1f" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const BULLY = castHD.bully;
const CRUSH: LookHD = { ...castHD.promGirl, size: 0.8, head: 1.1 };
const TEACH: LookHD = { ...castHD.teacher, hair: "long", hairColor: "#e8c25a", jacket: "#7ec8ff", shirt: "#ffffff", lips: "#d0405a", iris: "#2a8df4", skin: "#f6d2b4" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid];

const PINK = "#ff3f8e";
const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.3, sat: 0.16, contrast: 0.16, vignette: 0.52, lift: 1.3 };
const LOVE: PostProps = { bloom: 1.25, threshold: 0.75, warm: 0.45, sat: 0.24, contrast: 0.14, vignette: 0.5, lift: 1.2 };
const DAY: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.3, sat: 0.14, contrast: 0.12, vignette: 0.36 };
const ALARM: PostProps = { bloom: 1.1, threshold: 0.8, warm: -0.1, sat: 0.12, contrast: 0.2, vignette: 0.6, exposure: 0.8 };

/** heart in front of the chest, following the body yaw */
const Heart: React.FC<{ look: LookHD; at: V3; ry?: number; t: number; k: number; size?: number; light?: boolean }> = ({ look, at, ry = 0, t, k, size = 1, light }) => {
  const f = 0.5 * look.size * (look.bulk ?? 1);
  const y = at[1] + headCenterHD(look) - 1.45 * look.size;
  return <ChestHeart position={[at[0] + Math.sin(ry) * f, y, at[2] + Math.cos(ry) * f]} rotation={[0, ry, 0]} t={t} k={k} size={size * look.size} light={light} />;
};
const chestY = (look: LookHD, at: V3) => at[1] + headCenterHD(look) - 1.45 * look.size;

/* ================================ HOME ================================ */
const DP: V3 = [-0.6, 0, -4.4];
const MP: V3 = [2.6, 0, -4.8];
const TB: V3 = [5.6, 0, -2.6];
const DRY = 1.25;
const MRY = -1.25;

const Home: React.FC<{ children: React.ReactNode; lamp?: number }> = ({ children, lamp = 0.4 }) => (
  <NightLivingRoom lamp={lamp} keyTarget={[1, 2, -4.5]}>
    <Table position={TB} w={3.4} d={2.6} h={2.3} color="#6b4428" />
    <Pizza position={[TB[0], 2.42, TB[2]]} />
    {children}
  </NightLivingRoom>
);

// 1 — "In this world, your heart glows when you're in love." : dark room, dad's heart is the light
export const H01: React.FC<ShotProps> = ({ t, shake }) => (
  <Home lamp={0.25}>
    <C look={DAD} position={DP} rotation={[0, DRY, 0]} pose={m.idle(t, 4)} expression="love" blinkSeed={4} />
    <Heart look={DAD} at={DP} ry={DRY} t={t} k={1.1} />
    <C look={MOM} position={MP} rotation={[0, MRY + 0.9, 0]} pose={m.idle(t, 2)} expression="neutral" blinkSeed={2} />
    <Cam pos={[lerp(0.2, 0.8, t / 2.4), lerp(4.4, 4.0, t / 2.4), lerp(6.6, 3.6, ease.inOut(prog(t, 0, 2.4)))]} look={[0.6, 3.4, -4.6]} fov={48} shake={shake} />
    <PostFX {...LOVE} />
  </Home>
);

// 2 — "When Dad looks at Mom? Bright pink." (boom 1.08) : over mom's shoulder, dad's heart flares
export const H02: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 1.08;
  const k = hit > 0 ? 2.4 - 0.4 * Math.min(1, hit) : 1.1;
  return (
    <Home lamp={0.25}>
      <C look={DAD} position={DP} rotation={[0, DRY, 0]} pose={hit > 0 ? layer(m.idle(t, 4), m.hug()) : m.idle(t, 4)} expression="love" blinkSeed={4} />
      <Heart look={DAD} at={DP} ry={DRY} t={t} k={k} />
      {hit > 0 && <MoodFlare t={hit} position={[DP[0] + 0.5, chestY(DAD, DP), DP[2] + 0.2]} color={PINK} size={0.9} />}
      {hit > 0 && <HeartBurst t={hit} position={[DP[0] + 0.5, chestY(DAD, DP) + 0.4, DP[2] + 0.3]} n={8} color={PINK} size={1.1} />}
      <C look={MOM} position={MP} rotation={[0, MRY, 0]} pose={m.idle(t, 2)} expression="neutral" blinkSeed={2} />
      <Cam pos={[5.4, 4.6, -1.4]} look={[-0.2, 3.6, -4.6]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </Home>
  );
};

// 3 — "When Mom looks at Dad?" : reverse angle, her chest, dad hopeful behind
export const H03: React.FC<ShotProps> = ({ t, shake }) => (
  <Home lamp={0.35}>
    <C look={DAD} position={DP} rotation={[0, DRY, 0]} pose={layer(m.idle(t, 4), m.plead())} expression="love" blinkSeed={4} />
    <Heart look={DAD} at={DP} ry={DRY} t={t} k={1.6} />
    <C look={MOM} position={MP} rotation={[0, MRY, 0]} pose={m.idle(t, 2)} expression="neutral" blinkSeed={2} />
    <Cam pos={[lerp(0.6, 1.0, t / 1.6), 4.4, lerp(-0.8, -1.4, t / 1.6)]} look={[2.4, 3.8, -4.8]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </Home>
);

// 4 — "Nothing." (fahhh) : tight on mom's chest — dark. Dad's heart dims and droops.
export const H04: React.FC<ShotProps> = ({ t, shake }) => (
  <Home lamp={0.35}>
    <C look={DAD} position={DP} rotation={[0, DRY, 0]} pose={layer(m.idle(t, 4), { neck: [0.4, 0, 0], torso: [0.15, 0, 0] })} expression="sad" blinkSeed={4} />
    <Heart look={DAD} at={DP} ry={DRY} t={t * 0.4} k={lerp(1.6, 0.35, prog(t, 0, 0.5))} />
    <C look={MOM} position={MP} rotation={[0, MRY, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="neutral" blinkSeed={2} />
    <Cam pos={[0.6, 4.4, -1.2]} look={[MP[0], 3.6, MP[2]]} fov={lerp(38, 33, t / 0.62)} shake={shake} />
    <PostFX {...NIGHT} exposure={0.85} />
  </Home>
);

// 5 — "When she looks at pizza? Fireworks." (boom 1.07) : she turns to the pizza, heart explodes
export const H05: React.FC<ShotProps> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0, 0.5));
  const ry = lerp(MRY, 1.0, turn);
  const hit = t - 1.07;
  const k = hit > 0 ? 3.2 : lerp(0, 0.8, prog(t, 0.6, 1.07));
  return (
    <Home lamp={0.3}>
      <C look={MOM} position={MP} rotation={[0, ry, 0]} pose={hit > 0 ? layer(m.idle(t, 2), m.armsUp()) : m.idle(t, 2)} expression={hit > 0 ? "love" : "smile"} blinkSeed={2} />
      <Heart look={MOM} at={MP} ry={ry} t={t} k={k} />
      {hit > 0 && <MoodFlare t={hit} position={[MP[0] + 0.6, chestY(MOM, MP), MP[2] + 0.4]} color={PINK} size={1.6} />}
      {hit > 0 && <HeartBurst t={hit} position={[MP[0] + 0.6, chestY(MOM, MP) + 0.6, MP[2] + 0.4]} n={16} color={PINK} size={1.8} />}
      {hit > 0.15 && <HeartBurst t={hit - 0.15} position={[MP[0] + 0.6, chestY(MOM, MP) + 1.4, MP[2] + 0.4]} n={10} color="#ffd24a" size={2.2} />}
      <C look={DAD} position={DP} rotation={[0, DRY, 0]} pose={hit > 0 ? layer(m.idle(t, 4), m.facepalm()) : m.idle(t, 4)} expression="sad" blinkSeed={4} />
      <Cam pos={[3.0, 4.4, 3.8]} look={[3.8, 3.4, -4.0]} fov={50} shake={shake} />
      <PostFX {...(hit > 0 ? LOVE : NIGHT)} />
    </Home>
  );
};

/* ================================ SCHOOL ================================ */
const SEATS: V3[] = [-4.5, 1.5, 7.5].flatMap((x) => [-3, 2.5].map((z) => [x, 0, z + 1.5] as V3));
const MESEAT = SEATS[3]; // [1.5, 0, 4]
const BUSEAT = SEATS[5]; // [7.5, 0, 4]
const DOOR: V3 = [-8.5, 0, -9.7];
const TP: V3 = [2.0, 0, -6.6];

const Class: React.FC<{ children: React.ReactNode; sun?: number; alarm?: number; t?: number; board?: string }> = ({ children, sun = 0.9, alarm = 0, t = 0, board = "LOVE IS SCIENCE" }) => (
  <SunClassroom sun={sun} board={board}>
    <Door position={DOOR} open={0.9} />
    <FireAlarm position={[10.5, 3.6, -9.8]} t={t} on={alarm} />
    {children}
  </SunClassroom>
);

const Kids: React.FC<{ t: number; expr?: "neutral" | "shock" | "smile" | "love"; skip?: number[]; turn?: number; cower?: number; hearts?: boolean }> = ({ t, expr = "neutral", skip = [], turn = 0, cower = 0, hearts }) => (
  <>
    {SEATS.map((p, i) =>
      skip.includes(i) ? null : (
        <group key={i}>
          <C
            look={KIDS[i % KIDS.length]}
            position={p}
            rotation={[0, Math.PI + turn, 0]}
            pose={layer(m.idle(t + i * 0.7, i), cower ? m.cover() : {})}
            expression={expr}
            blinkSeed={i + 5}
          />
          {hearts && i % 2 === 0 && <Heart look={KIDS[i % KIDS.length]} at={p} ry={Math.PI + turn} t={t + i} k={0.5} light={false} />}
        </group>
      ),
    )}
  </>
);

// 6 — "At school, you can't hide it." : sunny class, little hearts flicker on in rows
export const H06: React.FC<ShotProps> = ({ t, shake }) => (
  <Class>
    <Kids t={t} skip={[3, 5]} turn={0} hearts={t > 0.6} />
    <C look={ME} position={MESEAT} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
    <C look={BULLY} position={BUSEAT} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 6), m.crossArms())} expression="smug" blinkSeed={6} />
    <Cam pos={[lerp(12.0, 11.4, t / 1.45), 8.4, -8.6]} look={[1.0, 2.4, 3.0]} fov={62} shake={shake} />
    <PostFX {...DAY} />
  </Class>
);

// 7 — "My crush walked in..." : slow-mo, she walks through the door in a sun shaft
export const H07: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(-8.0, -5.4, prog(t, 0, 0.9));
  const at: V3 = [DOOR[0] + 0.4, 0, z];
  return (
    <Class>
      <C look={CRUSH} position={at} rotation={[0, 0.25, 0]} pose={m.walk(t * 0.5, 0.6)} expression="smile" blinkSeed={7} />
      <Cam pos={[DOOR[0] + 3.2, 3.6, -0.6]} look={[DOOR[0] + 0.2, 3.2, z]} fov={40} shake={shake} />
      <PostFX {...DAY} bloom={1.1} warm={0.5} />
    </Class>
  );
};

// 8 — "...and my heart lit up the whole room." (boom 0.69) : my heart goes supernova, class turns pink
export const H08: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.69;
  const k = hit > 0 ? 3.4 : lerp(0.4, 1.2, prog(t, 0, 0.69));
  return (
    <Class sun={hit > 0 ? 0.4 : 0.9}>
      <Kids t={t} skip={[3, 5]} turn={0.6} expr={hit > 0 ? "shock" : "neutral"} />
      <C look={BULLY} position={BUSEAT} rotation={[0, Math.PI - 0.7, 0]} pose={m.idle(t, 6)} expression={hit > 0 ? "shock" : "smug"} blinkSeed={6} />
      <C look={ME} position={MESEAT} rotation={[0, Math.PI + 0.7, 0]} pose={hit > 0 ? layer(m.idle(t, 1), m.cover()) : m.idle(t, 1)} expression={hit > 0 ? "shock" : "love"} blinkSeed={1} />
      <Heart look={ME} at={MESEAT} ry={Math.PI + 0.7} t={t} k={k} size={hit > 0 ? 1.3 : 1} />
      {hit > 0 && <MoodFlare t={hit} position={[MESEAT[0] - 0.4, chestY(ME, MESEAT), MESEAT[2] - 0.5]} color={PINK} size={3} />}
      {hit > 0 && <pointLight position={[MESEAT[0], 6, MESEAT[2] - 3]} color={PINK} intensity={60} distance={40} decay={1.4} />}
      <Cam pos={[lerp(-1.6, -2.2, t / 1.8), 5.2, -5.4]} look={[2.4, 3.4, 3.8]} fov={50} shake={shake} />
      <PostFX {...(hit > 0 ? LOVE : DAY)} />
    </Class>
  );
};

// 9 — "Ha! Loser!" : the bully points and laughs, pink light still on his face
export const H09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.6}>
    <C look={BULLY} position={BUSEAT} rotation={[0, -2.2, 0]} pose={layer(m.idle(t, 6), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={6} />
    <pointLight position={[BUSEAT[0] - 3, 4, BUSEAT[2] - 2]} color={PINK} intensity={14} distance={10} decay={2} />
    <Cam pos={[BUSEAT[0] - 3.8, 4.4, BUSEAT[2] - 3.4]} look={[BUSEAT[0], 3.8, BUSEAT[2]]} fov={46} shake={shake} />
    <PostFX {...DAY} />
  </Class>
);

// 10 — "Then the new teacher walked in." : she enters by the board, hair shining in the sun
export const H10: React.FC<ShotProps> = ({ t, shake }) => {
  const x = lerp(-6, TP[0], ease.out(prog(t, 0, 1.1)));
  return (
    <Class>
      <Kids t={t} skip={[3, 5]} />
      <C look={TEACH} position={[x, 0, TP[2]]} rotation={[0, prog(t, 0.9, 1.3) < 1 ? 1.4 - prog(t, 0.9, 1.3) * 1.4 : 0, 0]} pose={m.walk(t, 0.8)} expression="smile" blinkSeed={2} />
      <C look={BULLY} position={BUSEAT} rotation={[0, Math.PI, 0]} pose={m.idle(t, 6)} expression="neutral" blinkSeed={6} />
      <Cam pos={[4.6, 6.4, 10]} look={[1.4, 3.6, -5]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </Class>
  );
};

// 11 — "And the bully's heart glowed so bright..." (riser) : push in, his heart swells to blinding
export const H11: React.FC<ShotProps> = ({ t, shake }) => {
  const k = lerp(0.4, 3.6, ease.in(prog(t, 0, 2.1)));
  return (
    <Class sun={lerp(0.8, 0.2, prog(t, 0, 2))}>
      <C look={BULLY} position={BUSEAT} rotation={[0, Math.PI - 0.5, 0]} pose={layer(m.idle(t, 6), { root: [Math.sin(t * 50) * 0.02 * prog(t, 1, 2.1), 0, 0] })} expression="love" blinkSeed={6} />
      <Heart look={BULLY} at={BUSEAT} ry={Math.PI - 0.5} t={t} k={k} />
      <Cam pos={[BUSEAT[0] - 1.6, 4.2, BUSEAT[2] - lerp(7.4, 5.0, ease.inOut(prog(t, 0, 2.1)))]} look={[BUSEAT[0], 3.4, BUSEAT[2]]} fov={54} shake={shake + prog(t, 1.2, 2.1) * 0.08} />
      <PostFX {...LOVE} exposure={lerp(1, 0.85, prog(t, 0, 2))} />
    </Class>
  );
};

// 12 — "it set off the fire alarm." (boom 0.52) : red strobe, sprinklers, everyone covers
export const H12: React.FC<ShotProps> = ({ t, shake }) => {
  const on = t > 0.52 ? 1 : 0;
  return (
    <Class sun={0.1} alarm={on} t={t}>
      <Kids t={t} skip={[3, 5]} expr="shock" cower={on} />
      <C look={TEACH} position={TP} rotation={[0, 0, 0]} pose={on ? layer(m.idle(t, 2), m.shrug()) : m.idle(t, 2)} expression="shock" blinkSeed={2} />
      <C look={BULLY} position={BUSEAT} rotation={[0, Math.PI - 0.5, 0]} pose={m.idle(t, 6)} expression="love" blinkSeed={6} />
      <Heart look={BULLY} at={BUSEAT} ry={Math.PI - 0.5} t={t} k={3.4} />
      <C look={ME} position={MESEAT} rotation={[0, Math.PI, 0]} pose={on ? layer(m.idle(t, 1), m.cover()) : m.idle(t, 1)} expression="shock" blinkSeed={1} />
      <SprinklerRain t={t} center={[2, 0, -1]} w={24} d={16} k={prog(t, 0.55, 0.9)} />
      <Cam pos={[-6.4, 8.6, 12.4]} look={[3.0, 3.0, -3]} fov={58} shake={shake + on * 0.04} />
      <PostFX {...ALARM} />
    </Class>
  );
};

/* ================================ BLACKMAIL ================================ */
const BBP: V3 = [DOOR[0] + 0.6, 0, -6.8];

// 13 — "My baby sister saw everything." : at the door, wet floor, phone up, filming
export const H13: React.FC<ShotProps> = ({ t, shake }) => (
  <Class sun={0.1} alarm={1} t={t}>
    <C look={BABY} position={BBP} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 1), m.holdItem())} expression="smug" blinkSeed={3} />
    <SmartPhone position={[BBP[0] + 0.75, 1.45, BBP[2] + 0.35]} rotation={[0, 0.7 + Math.PI, 0.3]} scale={0.5} call="REC ●" />
    <SprinklerRain t={t} center={[BBP[0] + 3, 0, BBP[2] + 2]} w={8} d={6} n={90} />
    <Cam pos={[BBP[0] + 2.2, lerp(2.8, 2.4, t / 1.6), BBP[2] + 3.4]} look={[BBP[0], 1.8, BBP[2]]} fov={44} shake={shake} />
    <PostFX {...ALARM} />
  </Class>
);

// 14 — "Goo gaga." : close-up, red strobe on her grin
export const H14: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.1} alarm={1} t={t}>
    <C look={BABY} position={BBP} rotation={[0, 0.7, 0]} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), m.holdItem()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={3} />
    <SmartPhone position={[BBP[0] + 0.75, 1.45, BBP[2] + 0.35]} rotation={[0, 0.7 + Math.PI, 0.3]} scale={0.5} call="REC ●" />
    <Cam pos={[BBP[0] + 2.4, 2.2, BBP[2] + 2.4]} look={[BBP[0], 2.1, BBP[2]]} fov={40} shake={shake} />
    <PostFX {...ALARM} />
  </Class>
);

// 15 — "That means: blackmail." (boom 0.48) : she turns the phone to the bully; he freezes
export const H15: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.48;
  const at: V3 = [BBP[0] + 4.4, 0, BBP[2] + 0.4];
  return (
    <Class sun={0.1} alarm={1} t={t}>
      <C look={BABY} position={BBP} rotation={[0, 1.4, 0]} pose={layer(m.idle(t, 1), m.holdOut())} expression="smug" blinkSeed={3} />
      <SmartPhone position={[BBP[0] + 0.8, 2.1, BBP[2] + 0.15]} rotation={[0, 1.4, 0]} scale={0.9} call="REC ●" />
      <C look={BULLY} position={at} rotation={[0, -1.4, 0]} pose={hit > 0 ? layer(m.idle(t, 6), m.cover()) : m.idle(t, 6)} expression={hit > 0 ? "shock" : "love"} blinkSeed={6} />
      <Heart look={BULLY} at={at} ry={-1.4} t={t} k={hit > 0 ? 0.6 : 1.6} />
      {hit > 0 && <MoodFlare t={hit} position={[BBP[0] + 0.9, 2.2, BBP[2] + 0.2]} color="#ffffff" size={0.35} />}
      <Cam pos={[BBP[0] - 2.0, 2.6, BBP[2] + 1.9]} look={[BBP[0] + 4.4, 3.0, BBP[2] + 0.2]} fov={54} shake={shake} />
      <PostFX {...ALARM} />
    </Class>
  );
};

// 16 — "Now he does my homework. Every. Single. Day." (boom on day) : bully at my desk, homework piles up, I chill
export const H16: React.FC<ShotProps> = ({ t, shake }) => {
  const n = 1 + Math.floor(prog(t, 1.2, 2.1) * 6);
  const BU: V3 = [-1.0, 0, -3.6];
  return (
    <Home lamp={0.9}>
      <Table position={[-1.0, 0, -5.6]} w={3.6} d={2.2} h={2.3} color="#8a5a34" />
      <HomeworkStack position={[-2.0, 2.4, -5.4]} n={n} />
      <C look={BULLY} position={BU} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 6), { rShoulder: [-1.1 + Math.sin(t * 22) * 0.12, 0, -0.1], neck: [0.35, 0, 0] })} expression="sad" blinkSeed={6} />
      <C look={ME} position={[3.4, 1.0, -6.6]} rotation={[0, -0.5, 0]} pose={layer(m.sit(), { lShoulder: [-0.4, 0, 1.6], rShoulder: [-0.4, 0, -1.6], neck: [-0.1, 0, 0] })} expression="smug" blinkSeed={1} />
      <Heart look={ME} at={[3.4, 1.0, -6.6]} ry={-0.5} t={t} k={0.7} />
      <C look={BABY} position={[5.2, 1.4, -6.6]} rotation={[0, -0.6, 0]} pose={m.sit()} expression="smug" blinkSeed={3} />
      <Cam pos={[lerp(-6.8, -6.2, t / 2.45), 5.0, -8.8]} look={[1.5, 2.6, -4.4]} fov={58} shake={shake} />
      <PostFX {...NIGHT} />
    </Home>
  );
};

// 17 — "Comment who makes YOUR heart glow." : me to camera, heart pulsing, pointing at you
export const H17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [0.4, 0, -3.0];
  return (
    <Home lamp={0.2}>
      <C look={ME} position={at} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), t > 0.4 ? m.pointCam() : {}))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} />
      <Heart look={ME} at={at} t={t} k={0.75 + Math.sin(t * 3) * 0.15} />
      <Cam pos={[0.6, 3.6, lerp(3.0, 2.0, ease.inOut(prog(t, 0, 2.1)))]} look={[0.4, 3.0, -3.0]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </Home>
  );
};
