// "In this world, a crown appears over whoever's really in charge" – 17 shots. The crowns are jewelled
// gold with emissive gems, a halo ring, twinkling sparkles and a warm light that rims the head below.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom, SunsetStreet } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Hairnet, SunCafeteria } from "../../engine/props10";
import { MoodFlare } from "../../engine/props11";
import { CrownFlight, CrownTower, RoyalCrown } from "../../engine/props15";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#2a6fdb", decal: "none", hair: "spiky", hairColor: "#2b1a10", iris: "#5a3a1f" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const PRINC: LookHD = { ...castHD.dad, shirt: "#ffffff", jacket: "#2a2f3a", tie: "#8a1f2a", pants: "#2a2f3a", hair: "short", hairColor: "#9a9a9a", decal: "none" };
const LUNCH: LookHD = { ...castHD.grandma, shirt: "#ffffff", jacket: "#f4f4f4", pants: "#3a5a7a", size: 0.95 };
const NEWK: LookHD = { ...castHD.leo, shirt: "#7a2cff", decal: "none", hair: "short", hairColor: "#111111", skin: "#e0ac69", iris: "#3b2a1a", freckles: false, pants: "#1b1b1b", shoes: "#ffffff", size: 0.84 };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid, castHD.bully];

const NIGHT: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.4, sat: 0.16, contrast: 0.16, vignette: 0.52, lift: 1.3 };
const ROYAL: PostProps = { bloom: 1.15, threshold: 0.8, warm: 0.6, sat: 0.22, contrast: 0.15, vignette: 0.5, lift: 1.2 };
const DAY: PostProps = { bloom: 0.85, threshold: 0.92, warm: 0.35, sat: 0.16, contrast: 0.12, vignette: 0.38 };
const GOLDEN: PostProps = { bloom: 0.95, threshold: 0.9, warm: 0.7, sat: 0.2, contrast: 0.12, vignette: 0.42, exposure: 0.92 };
const SAD: PostProps = { bloom: 0.7, threshold: 0.9, warm: -0.25, sat: -0.1, contrast: 0.14, vignette: 0.58, exposure: 0.88 };

/** crown hovering over a head */
const Crown: React.FC<{ look: LookHD; at: V3; t: number; k?: number; size?: number; glow?: number; dy?: number; light?: boolean }> = ({ look, at, size = 1, dy = 0, ...p }) => (
  <RoyalCrown position={[at[0], at[1] + headTopHD(look) + 0.7 * size + dy, at[2]]} size={size * look.size} {...p} />
);
const top = (look: LookHD, at: V3, dy = 0): V3 => [at[0], at[1] + headTopHD(look) + dy, at[2]];

const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});
const kneelBow = (k: number): R6Pose => layer(m.kneel(), { torso: [0.5 * k, 0, 0], neck: [0.4 * k, 0, 0], lShoulder: [-0.6 * k, 0, 0.1], rShoulder: [-0.6 * k, 0, -0.1] });

/* ================================ HOME ================================ */
const DP: V3 = [-1.2, 0, -4.4];
const MP: V3 = [2.4, 0, -4.8];
const BP: V3 = [0.6, 0, -6.6];

// 1 — "In this world, a crown appears over whoever's really in charge." : dark room, only mom's crown glows
export const C01: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.3} keyTarget={[0.6, 2, -4.6]}>
    <C look={DAD} position={DP} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 4), m.handsHips())} expression="smug" blinkSeed={4} />
    <C look={MOM} position={MP} rotation={[0, -0.25, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="smug" blinkSeed={2} />
    <Crown look={MOM} at={MP} t={t} glow={1.2} />
    <Cam pos={[0.6, lerp(5.0, 5.4, t / 3.2), lerp(6.4, 3.4, ease.inOut(prog(t, 0, 3.2)))]} look={[0.6, lerp(4.0, 5.0, t / 3.2), -4.6]} fov={50} shake={shake} />
    <PostFX {...ROYAL} />
  </NightLivingRoom>
);

// 2 — "Dad says he's the boss of this house." : he puffs up by the sofa
export const C02: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.6} keyTarget={DP}>
    <C look={DAD} position={DP} rotation={[0, 0.35, 0]} pose={layer(m.idle(t, 4), m.handsHips())} expression="smug" blinkSeed={4} />
    <Cam pos={[DP[0] + 1.6, 4.6, DP[2] + lerp(5.4, 4.6, t / 1.8)]} look={[DP[0], 4.2, DP[2]]} fov={44} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 3 — "I'm the boss!" : flex, low angle
export const C03: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom lamp={0.6} keyTarget={DP}>
    <C look={DAD} position={DP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), layer(m.talk(t, mouthAt(frame)), m.flex()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={4} />
    <Cam pos={[DP[0] + 0.8, 2.4, DP[2] + 4.0]} look={[DP[0], 4.6, DP[2]]} fov={48} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

// 4 — "No crown." (fahhh) : camera tilts up over his head into empty air; cold grade
export const C04: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.5} keyTarget={DP}>
    <C look={DAD} position={DP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), m.flex())} expression="smug" blinkSeed={4} />
    <Cam pos={[DP[0] + 0.4, lerp(5.2, 6.6, ease.inOut(prog(t, 0, 0.9))), DP[2] + 3.0]} look={[DP[0], lerp(5.4, 7.6, ease.inOut(prog(t, 0, 0.9))), DP[2]]} fov={42} shake={shake} />
    <PostFX {...SAD} />
  </NightLivingRoom>
);

// 5 — "Mom? Crown." (boom on crown) : it drops onto mom with a gold flare
export const C05: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.39;
  return (
    <NightLivingRoom lamp={0.35} keyTarget={MP}>
      <C look={MOM} position={MP} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="smug" blinkSeed={2} />
      <Crown look={MOM} at={MP} t={t} k={prog(t, 0.15, 0.45)} glow={hit > 0 ? 1.8 - Math.min(0.6, hit) : 1} />
      {hit > 0 && <MoodFlare t={hit} position={top(MOM, MP, 0.5)} color="#ffc531" size={0.6} />}
      <C look={DAD} position={DP} rotation={[0, 0.6, 0]} pose={m.idle(t, 4)} expression={hit > 0 ? "shock" : "neutral"} blinkSeed={4} />
      <Cam pos={[MP[0] - 0.8, 5.4, MP[2] + lerp(5.0, 4.4, t / 1.15)]} look={[MP[0], 5.0, MP[2]]} fov={46} shake={shake} />
      <PostFX {...ROYAL} />
    </NightLivingRoom>
  );
};

/* ================================ CAFETERIA ================================ */
const LP: V3 = [2.0, 0, -6.1];
const PP: V3 = [-4.0, 0, -4.2];
const NP: V3 = [2.0, 0, -2.6]; // new kid by the serving line
const KID_SPOTS: [number, number, number][] = [
  [-5.5, 2.6, 0.2],
  [-2.6, 3.0, -0.1],
  [0.4, 4.6, 0.6],
  [5.6, 2.9, -0.3],
  [8.4, 3.2, -0.6],
  [-4.0, 9.6, 0.4],
];
const Kids: React.FC<{ t: number; face?: V3; expr?: "neutral" | "shock" | "smile" | "grin"; bow?: number; skip?: number[] }> = ({ t, face, expr = "neutral", bow = -1, skip = [] }) => (
  <>
    {KID_SPOTS.map(([x, z, r], i) =>
      skip.includes(i) ? null : (
        <C
          key={i}
          look={KIDS[i % KIDS.length]}
          position={[x, 0, z]}
          rotation={[0, face ? Math.atan2(face[0] - x, face[2] - z) : r, 0]}
          pose={bow >= 0 ? kneelBow(bow) : m.idle(t + i * 0.6, i)}
          expression={expr}
          blinkSeed={i + 5}
        />
      ),
    )}
  </>
);
const Lunch: React.FC<{ t: number; crown?: boolean; expr?: "smile" | "shock" | "smug"; pose?: R6Pose }> = ({ t, crown = true, expr = "smile", pose }) => (
  <>
    <C look={LUNCH} position={LP} pose={pose ?? layer(m.idle(t, 2), m.crossArms())} expression={expr} blinkSeed={2} />
    <Hairnet position={[LP[0], headTopHD(LUNCH) - 0.35, LP[2]]} />
    {crown && <Crown look={LUNCH} at={LP} t={t} glow={1.2} />}
  </>
);

// 6 — "At school, the principal? No crown." : he strikes a pose with his whistle; nothing above him
export const C06: React.FC<ShotProps> = ({ t, shake }) => (
  <SunCafeteria>
    <Kids t={t} />
    <C look={PRINC} position={PP} rotation={[0, 0.4, 0]} pose={layer(m.idle(t, 7), m.handsHips())} expression="smug" blinkSeed={7} />
    <Cam pos={[PP[0] + 2.0, lerp(5.6, 6.4, prog(t, 1.0, 1.9)), PP[2] + 5.4]} look={[PP[0], lerp(4.4, 6.0, prog(t, 1.0, 1.9)), PP[2]]} fov={46} shake={shake} />
    <PostFX {...(t > 1.0 ? SAD : DAY)} />
  </SunCafeteria>
);

// 7 — "The lunch lady? Golden crown." (boom 0.89) : she lifts her ladle, crown lands
export const C07: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.89;
  return (
    <SunCafeteria>
      <C look={LUNCH} position={LP} pose={hit > 0 ? layer(m.idle(t, 2), m.raiseR()) : layer(m.idle(t, 2), m.crossArms())} expression={hit > 0 ? "grin" : "smile"} blinkSeed={2} />
      <Hairnet position={[LP[0], headTopHD(LUNCH) - 0.35, LP[2]]} />
      <Crown look={LUNCH} at={LP} t={t} k={prog(t, 0.6, 0.95)} glow={hit > 0 ? 1.9 : 1} />
      {hit > 0 && <MoodFlare t={hit} position={top(LUNCH, LP, 0.6)} color="#ffc531" size={0.7} />}
      <Cam pos={[LP[0] + 0.6, 4.4, LP[2] + lerp(6.2, 5.0, ease.inOut(prog(t, 0, 1.8)))]} look={[LP[0], 5.0, LP[2]]} fov={44} shake={shake} />
      <PostFX {...GOLDEN} />
    </SunCafeteria>
  );
};

// 8 — "Then a new kid snatched every crown in school." : he yanks the lunch lady's crown, others fly to him
export const C08: React.FC<ShotProps> = ({ t, shake }) => {
  const p = prog(t, 0.4, 2.2);
  return (
    <SunCafeteria>
      <Kids t={t} face={NP} expr="shock" />
      <Lunch t={t} crown={p < 0.15} expr={p > 0.15 ? "shock" : "smile"} pose={p > 0.15 ? m.armsUp() : undefined} />
      <C look={NEWK} position={NP} rotation={[0, Math.PI * 0.85, 0]} pose={layer(m.idle(t, 9), m.reachUp())} expression="smug" blinkSeed={9} />
      <CrownTower position={top(NEWK, NP, 0.25)} t={t} n={1 + Math.floor(p * 12)} sway={0.03} />
      <CrownFlight t={t} from={top(LUNCH, LP, 0.6)} to={top(NEWK, NP, 1.0)} p={p} n={6} />
      <CrownFlight t={t + 2} from={[-10, 6, 6]} to={top(NEWK, NP, 1.6)} p={p} n={6} />
      <Cam pos={[-4.2, 6.4, 6.4]} look={[1.4, 4.6, -3.6]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 9 — "I rule this school now!" : he shouts, arms wide, crown stack wobbling
export const C09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={NEWK} position={NP} rotation={[0, Math.PI * 0.9, 0]} pose={layer(m.idle(t, 9), layer(m.talk(t, mouthAt(frame)), m.armsUp()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={9} />
    <CrownTower position={top(NEWK, NP, 0.25)} t={t} n={14} sway={0.05} />
    <Cam pos={[NP[0] - 1.0, 5.0, NP[2] - 5.2]} look={[NP[0], 5.4, NP[2]]} fov={50} shake={shake} />
    <PostFX {...GOLDEN} />
  </SunCafeteria>
);

// 10 — "Twenty crowns. On one head." (boom 0.1) : extreme low angle up the tower
export const C10: React.FC<ShotProps> = ({ t, shake }) => (
  <SunCafeteria>
    <Kids t={t} face={NP} expr="shock" />
    <C look={NEWK} position={NP} rotation={[0, Math.PI * 0.9, 0]} pose={layer(m.idle(t, 9), m.handsHips())} expression="smug" blinkSeed={9} />
    <CrownTower position={top(NEWK, NP, 0.25)} t={t} n={20} sway={0.07} />
    <Cam pos={[NP[0] - 1.4, 1.6, NP[2] - 3.4]} look={[NP[0], lerp(5.0, 9.0, ease.inOut(prog(t, 0, 1.8))), NP[2]]} fov={58} shake={shake} />
    <PostFX {...GOLDEN} />
  </SunCafeteria>
);

/* ================================ BABY ================================ */
const BBZ = (t: number) => lerp(11, 4.0, ease.out(prog(t, 0, 1.4)));

// 11 — "Then my baby sister crawled in." : through the doors, sunlight behind her
export const C11: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [NP[0], 0, BBZ(t)];
  return (
    <SunCafeteria>
      <C look={BABY} position={at} rotation={[0, Math.PI, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      <C look={NEWK} position={NP} rotation={[0, 0, 0]} pose={m.idle(t, 9)} expression="neutral" blinkSeed={9} />
      <CrownTower position={top(NEWK, NP, 0.25)} t={t} n={20} sway={0.05} />
      <Cam pos={[NP[0] + 2.2, 1.6, at[2] - 4.2]} look={[NP[0], 1.0, at[2]]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

const BBF: V3 = [NP[0], 0, 4.0];
// 12 — "Goo gaga." : she sits up, close
export const C12: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
    <Cam pos={[BBF[0] + 0.4, 2.2, BBF[2] - 2.6]} look={[BBF[0], 1.9, BBF[2]]} fov={42} shake={shake} />
    <PostFX {...DAY} warm={0.5} />
  </SunCafeteria>
);

// 13 — "That means: kneel." (riser, boom 0.45) : everyone drops to their knees; the tower trembles
export const C13: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.45;
  const bow = hit > 0 ? ease.out(prog(t, 0.45, 0.75)) : -1;
  return (
    <SunCafeteria>
      <Kids t={t} face={BBF} expr="shock" bow={bow} skip={[2]} />
      <C look={NEWK} position={NP} rotation={[0, 0, 0]} pose={hit > 0 ? kneelBow(ease.out(prog(t, 0.45, 0.75))) : m.idle(t, 9)} expression="shock" blinkSeed={9} />
      <CrownTower position={top(NEWK, NP, 0.25 + (hit > 0 ? -0.95 : 0))} t={t * 3} n={20} sway={0.12} />
      <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="smug" blinkSeed={3} />
      {hit > 0 && <MoodFlare t={hit} position={[BBF[0], 1.6, BBF[2]]} color="#ffc531" size={2} />}
      <Cam pos={[BBF[0] + 1.2, 4.4, BBF[2] + 5.4]} look={[NP[0], 2.6, NP[2]]} fov={54} shake={shake} />
      <PostFX {...ROYAL} />
    </SunCafeteria>
  );
};

// 14 — "Every crown flew off his head... and landed on hers." (boom 1.66) : the stack streams across
export const C14: React.FC<ShotProps> = ({ t, shake }) => {
  const p = prog(t, 0.1, 1.6);
  const left = Math.max(0, 20 - Math.floor(p * 22));
  const hit = t - 1.66;
  return (
    <SunCafeteria>
      <Kids t={t} face={BBF} expr="shock" bow={1} skip={[2, 3]} />
      <C look={NEWK} position={NP} rotation={[0, 0, 0]} pose={kneelBow(1)} expression="shock" blinkSeed={9} />
      {left > 0 && <CrownTower position={top(NEWK, NP, -0.7)} t={t} n={left} sway={0.06} />}
      <CrownFlight t={t} from={top(NEWK, NP, 1.0)} to={top(BABY, BBF, 0.6)} p={p} n={14} />
      <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={hit > 0 ? layer(m.idle(t, 1), m.armsUp()) : m.idle(t, 1)} expression={hit > 0 ? "grin" : "smug"} blinkSeed={3} />
      <Crown look={BABY} at={BBF} t={t} k={prog(t, 1.4, 1.7)} size={1.6} glow={hit > 0 ? 2 : 1} />
      {hit > 0 && <MoodFlare t={hit} position={top(BABY, BBF, 1)} color="#ffc531" size={1.2} />}
      <Cam pos={[3.6, 7.0, -5.6]} look={[2.0, 2.2, 2.4]} fov={52} shake={shake} />
      <PostFX {...ROYAL} />
    </SunCafeteria>
  );
};

// 15 — "Now she runs the house, the school..." : baby on the lunch table, giant crown, everyone bowing
export const C15: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [-3.5, 2.55, 0];
  return (
    <SunCafeteria>
      <Kids t={t} face={at} bow={1} skip={[0, 1]} />
      <C look={LUNCH} position={[-6.5, 0, -3.2]} rotation={[0, 0.7, 0]} pose={kneelBow(1)} expression="smile" blinkSeed={2} />
      <C look={PRINC} position={[-0.8, 0, -3.4]} rotation={[0, -0.6, 0]} pose={kneelBow(1)} expression="shock" blinkSeed={7} />
      <C look={BABY} position={at} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 1), m.armsUp())} expression="grin" blinkSeed={3} />
      <Crown look={BABY} at={at} t={t} size={2} glow={1.8} />
      <Cam pos={[lerp(-1.4, -0.6, t / 1.8), lerp(5.4, 7.4, ease.inOut(prog(t, 0, 1.8))), lerp(7.6, 10.4, ease.inOut(prog(t, 0, 1.8)))]} look={[-3.5, 4.2, 0]} fov={50} shake={shake} />
      <PostFX {...ROYAL} />
    </SunCafeteria>
  );
};

// 16 — "...and the whole city." (boom 0.08) : golden-hour street, a giant crown over the baby, crowd kneeling
export const C16: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [0, 3.4, 0];
  return (
    <SunsetStreet>
      {Array.from({ length: 14 }).map((_, i) => {
        const x = -9 + (i % 7) * 3 + (i > 6 ? 1.5 : 0);
        const z = 4 + Math.floor(i / 7) * 3;
        const look = [DAD, MOM, PRINC, LUNCH, ...KIDS][i % 10];
        return <C key={i} look={look} position={[x, 0, z]} rotation={[0, Math.atan2(-x, -z), 0]} pose={kneelBow(1)} expression="smile" blinkSeed={i} />;
      })}
      <mesh position={[0, 1.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 3.4, 2.6]} />
        <meshStandardMaterial color="#8a0f2a" roughness={0.7} />
      </mesh>
      <C look={BABY} position={at} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 1), m.armsUp())} expression="grin" blinkSeed={3} />
      <Crown look={BABY} at={at} t={t} size={3.2} glow={2} />
      <Cam pos={[2.4, lerp(7.6, 8.6, t / 1.1), lerp(18, 21, t / 1.1)]} look={[0, 4.6, 0]} fov={46} shake={shake} />
      <PostFX {...GOLDEN} />
    </SunsetStreet>
  );
};

// 17 — "Comment who wears the crown in YOUR house." : me to camera, the crowned baby behind, dad crownless
export const C17: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [0.6, 0, -2.8];
  return (
    <NightLivingRoom lamp={0.5} keyTarget={[0.6, 2, -4]}>
      <C look={ME} position={at} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), t > 0.3 ? m.pointCam() : {}))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} />
      <C look={BABY} position={[BP[0] + 1.8, 0, BP[2]]} pose={layer(m.idle(t, 1), m.armsUp())} expression="smug" blinkSeed={3} />
      <Crown look={BABY} at={[BP[0] + 1.8, 0, BP[2]]} t={t} size={1.4} glow={1.4} />
      <C look={DAD} position={[DP[0] - 0.6, 0, DP[2] - 1.6]} rotation={[0, 0.4, 0]} pose={layer(m.idle(t, 4), m.flex())} expression="smug" blinkSeed={4} />
      <Cam pos={[0.8, 4.0, lerp(3.4, 2.4, ease.inOut(prog(t, 0, 1.7)))]} look={[0.8, 3.4, -4.0]} fov={50} shake={shake} />
      <PostFX {...ROYAL} />
    </NightLivingRoom>
  );
};
