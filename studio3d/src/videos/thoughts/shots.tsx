// "In this world, everyone's thoughts float above their head" (PART 1) – 20 shots.
// 3D thought clouds anchored to heads; the new girl has none… and the teacher's turns red.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { SunClassroom, SunsetStreet } from "../../engine/sets4";
import { HomeKitchen } from "../../engine/sets3";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Desk } from "../../engine/props";
import { Door } from "../../engine/props2";
import { PuffBurst, ThoughtCloud } from "../../engine/props18";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const MAX: LookHD = { ...castHD.leo, shirt: "#2a9d8f", decal: "none", hairColor: "#3a2414", iris: "#5a3a1f" };
const NOVA: LookHD = { ...castHD.classmate, skin: "#f1dccd", shirt: "#1c1c26", sleeves: "long", pants: "#22222c", shoes: "#111111", hair: "long", hairColor: "#0c0c12", iris: "#8fd8ff", lashes: true, lips: "#8f5866", pattern: undefined };
const DAD = castHD.dadHome;
const MOM: LookHD = { ...castHD.mom, hair: "spiky", hairColor: "#e0803a", pony: false };
const BABY = castHD.baby;
const TEACH: LookHD = { ...castHD.teacher, hair: "bun", hairColor: "#7a4a24", jacket: "#b5838d", shirt: "#ffffff", lips: "#c0405a" };
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.artKid, castHD.promGirl];
const ADULT_A: LookHD = { ...castHD.reporter, jacket: "#5a7d5a", tie: "#ffd23f", hairColor: "#2b1a10" };
const ADULT_B: LookHD = { ...castHD.mom, hair: "short", hairColor: "#c7602b", shirt: "#f4a261" };
const ADULT_C: LookHD = { ...castHD.dad, shirt: "#3d5a80" };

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

const GOLD: PostProps = { bloom: 0.85, threshold: 0.92, warm: 0.8, sat: 0.3, contrast: 0.18, vignette: 0.45, exposure: 0.95 };
const HOME: PostProps = { bloom: 0.8, threshold: 0.94, warm: 0.6, sat: 0.24, contrast: 0.16, vignette: 0.45 };
const CLASSP: PostProps = { bloom: 0.8, threshold: 0.95, warm: 0.55, sat: 0.24, contrast: 0.16, vignette: 0.42 };
const COLD: PostProps = { bloom: 0.75, threshold: 0.94, warm: -0.15, sat: 0.02, contrast: 0.22, vignette: 0.58, exposure: 0.88 };
const REDP: PostProps = { bloom: 1.0, threshold: 0.8, warm: 0.2, sat: 0.2, contrast: 0.26, vignette: 0.7, exposure: 0.8 };

/* ================================ STREET ================================ */
const PA: V3 = [-1.5, 0, -0.4];
const PB: V3 = [1.8, 0, -1.2];
const PC: V3 = [-1.2, 0, -9];
const PD: V3 = [2.6, 0, -12];
const MSTREET: V3 = [0.2, 0, 1.6];

// 1 — "In this world, everyone's thoughts float above their head." (boom 2.21)
export const S01: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunsetStreet>
    <C look={ADULT_A} position={[PA[0] + t * 0.3, 0, PA[2]]} rotation={[0, 1.3, 0]} pose={m.walk(t, 0.6)} expression="sad" blinkSeed={3} />
    <C look={ADULT_B} position={PB} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 5), m.holdItem())} expression="smile" blinkSeed={5} />
    <C look={ADULT_C} position={[PC[0] + t * 0.4, 0, PC[2]]} rotation={[0, 1.4, 0]} pose={m.walk(t + 1, 0.7)} expression="neutral" blinkSeed={6} />
    <C look={KIDS[4]} position={[PD[0] - t * 0.3, 0, PD[2]]} rotation={[0, -1.4, 0]} pose={m.walk(t + 2, 0.7)} expression="smile" blinkSeed={8} />
    <C look={MAX} position={MSTREET} rotation={[0, 0.1, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
    <ThoughtCloud at={top(ADULT_A, [PA[0] + t * 0.3, 0, PA[2]])} text="Did I leave the oven on?" t={t} k={pop(t, 0.3)} size={2.4} side={1} frame={frame} />
    <ThoughtCloud at={top(ADULT_B, PB, 1.4)} text="I hate this song." t={t} k={pop(t, 0.8)} size={2.4} side={-1} frame={frame} />
    <ThoughtCloud at={top(ADULT_C, [PC[0] + t * 0.4, 0, PC[2]], 3.2)} text="Need. Coffee." t={t} k={pop(t, 1.3)} size={3.4} side={1} frame={frame} />
    <ThoughtCloud at={top(KIDS[4], [PD[0] - t * 0.3, 0, PD[2]], 5.6)} text="Is he looking at me?" t={t} k={pop(t, 1.8)} size={3.8} side={-1} frame={frame} />
    <Cam pos={[0.3, 5.4, lerp(12.4, 11.0, ease.inOut(prog(t, 0, 2.8)))]} look={[0.2, 6.0, -2]} fov={54} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

// 2 — "So nobody can keep a secret." : Max close, his own cloud pops
export const S02: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunsetStreet>
    <C look={MAX} position={MSTREET} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), t > 0.4 ? m.nervous() : {})} expression={t > 0.4 ? "shock" : "neutral"} blinkSeed={1} />
    <ThoughtCloud at={top(MAX, MSTREET)} text="I hope nobody reads this." t={t} k={pop(t, 0.2)} size={1.7} frame={frame} />
    <Cam pos={[MSTREET[0] + 0.7, 4.5, MSTREET[2] + lerp(7.4, 6.6, t / 1.7)]} look={[MSTREET[0] + 0.5, 4.4, MSTREET[2]]} fov={44} shake={shake} />
    <PostFX {...GOLD} />
  </SunsetStreet>
);

/* ================================ HOME ================================ */
const DPOS: V3 = [-1.4, 0, -2.6];
const MPOS: V3 = [1.6, 0, -3.4];

// 3 — MOM: "Do you like my new haircut?" (her cloud: "Please say yes.")
export const S03: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={MOM} position={MPOS} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 2), layer(talk(t, frame), { rShoulder: [-2.6, 0, -0.5], neck: [0, 0, 0.1] }))} mouth={mouthAt(frame)} expression="grin" blinkSeed={2} />
    <ThoughtCloud at={top(MOM, MPOS)} text="Please say yes. PLEASE." t={t} k={pop(t, 0.7)} size={1.9} frame={frame} />
    <Cam pos={[MPOS[0] - 0.6, 5.2, MPOS[2] + lerp(7.6, 7.0, t / 1.6)]} look={[MPOS[0] + 0.2, 5.0, MPOS[2]]} fov={44} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 4 — DAD: "I love it, honey!" (fahhh) — cloud: "She looks like a MUSHROOM."
export const S04: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={DAD} position={DPOS} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 4), layer(talk(t, frame), m.holdOut()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={4} />
    <ThoughtCloud at={top(DAD, DPOS)} text="She looks like a MUSHROOM." t={t} k={pop(t, 0.72)} size={2.0} side={1} frame={frame} />
    <Cam pos={[DPOS[0] + 0.9, 5.4, DPOS[2] + lerp(7.4, 6.8, t / 1.6)]} look={[DPOS[0] + 0.5, 5.2, DPOS[2]]} fov={44} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

// 5 — mom reads it: "Couch. Tonight."
export const S05: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={MOM} position={MPOS} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="angry" blinkSeed={2} />
    <C look={DAD} position={DPOS} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 4), m.nervous())} expression="shock" blinkSeed={4} />
    <ThoughtCloud at={top(MOM, MPOS)} text="Couch. Tonight." t={t} k={pop(t, 0.12)} size={2.2} side={-1} frame={frame} />
    <Cam pos={[0.5, 5.6, lerp(8.2, 7.6, t)]} look={[0.5, 5.0, -3.0]} fov={44} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

const BPOS: V3 = [0.2, 0, 1.4];
// 6 — "My baby sister can't even talk yet." : she crawls across the kitchen floor
export const S06: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [lerp(-2.4, 0.2, prog(t, 0, 1.9)), 0, BPOS[2]];
  return (
    <HomeKitchen jar={false}>
      <C look={BABY} position={at} rotation={[0, 0.9, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      <Cam pos={[at[0] + 1.8, 3.0, at[2] + 7.0]} look={[at[0] + 0.5, 1.0, at[2]]} fov={44} shake={shake} />
      <PostFX {...HOME} />
    </HomeKitchen>
  );
};

// 7 — BABY: "Goo gaga." — cloud: "I run this house."
export const S07: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <HomeKitchen jar={false}>
    <C look={BABY} position={BPOS} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 1), t < 0.9 ? talk(t, frame) : m.handsHips())} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
    <ThoughtCloud at={top(BABY, BPOS)} text="I run this house." t={t} k={pop(t, 0.6)} size={1.25} frame={frame} />
    <Cam pos={[BPOS[0] + 0.4, 2.4, BPOS[2] + lerp(5.0, 4.4, t / 1.9)]} look={[BPOS[0] + 0.35, 2.35, BPOS[2]]} fov={44} shake={shake} />
    <PostFX {...HOME} />
  </HomeKitchen>
);

/* ================================ SCHOOL ================================ */
const SEATS: V3[] = [
  [-0.6, 0, -1.6],
  [2.0, 0, -1.6],
  [4.6, 0, -1.6],
  [-0.6, 0, 2.6],
  [4.6, 0, 2.6],
];
const MSEAT: V3 = [2.0, 0, 2.6 + 0.0];
const NSEAT: V3 = [-0.6, 0, 2.6];
const TPOS: V3 = [2.0, 0, -6.4];
const DOOR: V3 = [-8.5, 0, -9.7];

const Class: React.FC<{ children: React.ReactNode; sun?: number }> = ({ children, sun = 0.85 }) => (
  <SunClassroom sun={sun} board="WELCOME BACK!">
    <Door position={DOOR} open={0.9} />
    <Desk position={[-4.6, 0, -7.2]} />
    {children}
  </SunClassroom>
);

const KID_THOUGHTS = ["Is it lunch yet?", "Don't pick me.", "I forgot my pants.", "Zzz...", "I want a pizza."];
const Kids: React.FC<{ t: number; frame: number; k?: number; texts?: string[]; turn?: number; expr?: React.ComponentProps<typeof C>["expression"]; skip?: number[]; size?: number }> = ({ t, frame, k = 0, texts = KID_THOUGHTS, turn = 0, expr = "neutral", skip = [], size = 2.1 }) => (
  <>
    {SEATS.map((p, i) =>
      skip.includes(i) ? null : (
        <React.Fragment key={i}>
          <C look={KIDS[i % KIDS.length]} position={p} rotation={[0, Math.PI + turn, 0]} pose={m.idle(t + i * 0.7, i)} expression={expr} blinkSeed={i + 5} />
          {k > 0 && <ThoughtCloud at={top(KIDS[i % KIDS.length], p)} text={texts[i % texts.length]} t={t + i} k={prog(k, i * 0.15, i * 0.15 + 0.4)} size={size} side={i % 2 ? -1 : 1} frame={frame} />}
        </React.Fragment>
      ),
    )}
  </>
);

// 8 — "At school, it's even worse." : behind the class, thoughts popping everywhere
export const S08: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class>
    <Kids t={t} frame={frame} k={prog(t, 0.2, 1.6)} skip={[3]} />
    <C look={MAX} position={MSEAT} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} blinkSeed={1} />
    <ThoughtCloud at={top(MAX, MSEAT)} text="Is it Friday yet?" t={t} k={pop(t, 1.0)} size={2.1} frame={frame} />
    <C look={TEACH} position={TPOS} rotation={[0, 0, 0]} pose={m.idle(t, 9)} expression="smile" blinkSeed={9} />
    <Cam pos={[2.0, 7.0, lerp(11.2, 10.2, t / 2.1)]} look={[2.0, 5.0, -1.0]} fov={54} shake={shake} />
    <PostFX {...CLASSP} />
  </Class>
);

// 9 — TEACHER: "I love teaching you all!" — cloud: "Two more years... then I'm FREE."
export const S09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class>
    <C look={TEACH} position={TPOS} rotation={[0, 0, 0]} pose={layer(m.idle(t, 9), layer(talk(t, frame), t < 1.4 ? m.armsUp() : {}))} mouth={mouthAt(frame)} expression="grin" blinkSeed={9} />
    <ThoughtCloud at={top(TEACH, TPOS)} text="Two more years... then I'm FREE." t={t} k={pop(t, 1.55)} size={2.0} frame={frame} />
    <Cam pos={[TPOS[0] + 0.6, 5.6, TPOS[2] + lerp(7.8, 7.0, t / 2.8)]} look={[TPOS[0] + 0.5, 5.3, TPOS[2]]} fov={44} shake={shake} />
    <PostFX {...CLASSP} />
  </Class>
);

// 10 — "Then the new girl walked in." : she steps through the door, the sun dims
export const S10: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [DOOR[0] + 1.0, 0, lerp(-9.6, -6.4, prog(t, 0, 1.4))];
  return (
    <Class sun={0.85 - prog(t, 0.2, 1.4) * 0.4}>
      <C look={NOVA} position={at} rotation={[0, 0.25, 0]} pose={m.walk(t, 0.6)} expression="neutral" blinkSeed={11} />
      <Cam pos={[DOOR[0] + 4.6, 4.6, 0.8]} look={[DOOR[0] + 1.0, 3.6, at[2]]} fov={40} shake={shake} />
      <PostFX {...CLASSP} warm={0.3} />
    </Class>
  );
};

const NFRONT: V3 = [-0.8, 0, -5.6];
// 11 — "And above her head..." : camera slowly tilts up from her face to the empty air
export const S11: React.FC<ShotProps> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.7));
  return (
    <Class sun={0.45}>
      <C look={NOVA} position={NFRONT} rotation={[0, 0.1, 0]} pose={m.idle(t * 0.4, 11)} expression="neutral" blinkSeed={11} />
      <Cam pos={[NFRONT[0] + 0.3, lerp(4.0, 5.4, k), NFRONT[2] + 4.6]} look={[NFRONT[0], lerp(3.9, 5.6, k), NFRONT[2]]} fov={40} shake={shake} />
      <PostFX {...COLD} />
    </Class>
  );
};

// 12 — "there was nothing." (boom 0.04) : behind the class — every kid's cloud: "?!"
export const S12: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.45}>
    <Kids t={t} frame={frame} k={1} texts={["?!", "WHAT?!", "?!", "Ghost?!", "?!"]} skip={[3]} expr="shock" size={1.9} />
    <C look={MAX} position={MSEAT} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <ThoughtCloud at={top(MAX, MSEAT)} text="?!?!" t={t} k={1} size={1.9} frame={frame} />
    <C look={NOVA} position={NFRONT} rotation={[0, 0.1, 0]} pose={m.idle(t * 0.4, 11)} expression="neutral" blinkSeed={11} />
    <C look={TEACH} position={[TPOS[0] + 1.6, 0, TPOS[2] - 0.4]} rotation={[0, -0.3, 0]} pose={m.idle(t, 9)} expression="smile" blinkSeed={9} />
    <Cam pos={[1.2, 6.8, lerp(11.0, 10.4, t)]} look={[0.8, 4.8, -2.6]} fov={54} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 13 — "No thoughts. No secrets. Nothing." : slow push on her face, cold
export const S13: React.FC<ShotProps> = ({ t, shake }) => (
  <Class sun={0.35}>
    <C look={NOVA} position={NFRONT} rotation={[0, 0.05, 0]} pose={m.idle(t * 0.3, 11)} expression="neutral" blinkSeed={11} />
    <Cam pos={[NFRONT[0] + 0.15, 4.1, NFRONT[2] + lerp(4.4, 3.0, ease.inOut(prog(t, 0, 1.9)))]} look={[NFRONT[0], 4.05, NFRONT[2]]} fov={lerp(40, 34, t / 1.9)} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 14 — "She sat down right next to me..." : she takes the empty seat; Max: "Act cool. ACT COOL."
export const S14: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [lerp(-3.2, NSEAT[0], ease.out(prog(t, 0, 0.9))), 0, NSEAT[2]];
  return (
    <Class sun={0.4}>
      <C look={NOVA} position={at} rotation={[0, t < 0.9 ? 1.5 : 0.6, 0]} pose={t < 0.9 ? m.walk(t, 0.6) : m.idle(t, 11)} expression="neutral" blinkSeed={11} />
      <C look={MAX} position={MSEAT} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 1), m.nervous())} expression="shock" blinkSeed={1} />
      <ThoughtCloud at={top(MAX, MSEAT)} text="Act cool. ACT COOL." t={t} k={pop(t, 0.9)} size={1.6} frame={frame} />
      <Cam pos={[1.4, 4.9, 10.4]} look={[1.3, 4.7, 2.6]} fov={46} shake={shake} />
      <PostFX {...COLD} warm={0.1} />
    </Class>
  );
};

// 15 — "and my thoughts disappeared too." (boom 0.6) : his cloud bursts
export const S15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const hit = t - 0.6;
  return (
    <Class sun={0.35}>
      <C look={MAX} position={MSEAT} rotation={[0, -0.3, 0]} pose={layer(m.idle(t, 1), hit > 0.2 ? { rShoulder: [-2.7, 0, 0.4], neck: [-0.1, 0, 0] } : m.nervous())} expression="shock" blinkSeed={1} />
      <ThoughtCloud at={top(MAX, MSEAT)} text="Act cool. ACT COOL." t={t} k={1} burst={prog(t, 0.6, 0.85)} size={1.6} frame={frame} />
      <PuffBurst at={top(MAX, MSEAT, 0.2)} t={hit} />
      <Cam pos={[MSEAT[0] - 0.7, 4.6, MSEAT[2] + lerp(6.4, 5.6, ease.out(prog(t, 0.6, 1.4)))]} look={[MSEAT[0] - 0.2, 4.5, MSEAT[2]]} fov={44} shake={shake} />
      <PostFX {...COLD} />
    </Class>
  );
};

// 16 — NOVA: "Don't scream. Now they can't read us." : she leans in, whispering
export const S16: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.3}>
    <C look={NOVA} position={NSEAT} rotation={[0, 1.0, 0]} pose={layer(m.idle(t, 11), layer(talk(t, frame), { torso: [0.12, 0.2, 0], neck: [0.05, 0.2, 0] }))} mouth={mouthAt(frame) * 0.7} expression="neutral" blinkSeed={11} />
    <C look={MAX} position={MSEAT} rotation={[0, -1.0, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <Cam pos={[0.3, 4.4, lerp(8.2, 7.4, t / 3.1)]} look={[0.4, 4.0, 2.6]} fov={52} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 17 — MAX: "Who's they?"
export const S17: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.3}>
    <C look={MAX} position={MSEAT} rotation={[0, -0.7, 0]} pose={layer(m.idle(t, 1), talk(t, frame))} mouth={mouthAt(frame)} expression="shock" blinkSeed={1} />
    <Cam pos={[MSEAT[0] - 1.4, 4.2, MSEAT[2] + 3.8]} look={[MSEAT[0] - 0.2, 4.0, MSEAT[2]]} fov={42} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 18 — "She looked at the teacher." : over her shoulder, the smiling teacher at the board
export const S18: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.3}>
    <C look={NOVA} position={NSEAT} rotation={[0, Math.PI + 0.3, 0]} pose={m.idle(t, 11)} expression="neutral" blinkSeed={11} />
    <C look={TEACH} position={TPOS} rotation={[0, -0.2, 0]} pose={m.idle(t, 9)} expression="smile" blinkSeed={9} />
    <ThoughtCloud at={top(TEACH, TPOS)} text="Two more years... then I'm FREE." t={t} k={1} size={2.0} frame={frame} />
    <Cam pos={[NSEAT[0] - 1.0, 4.8, NSEAT[2] + 3.4]} look={[TPOS[0] - 0.2, 5.0, TPOS[2]]} fov={lerp(40, 34, t / 1.35)} shake={shake} />
    <PostFX {...COLD} />
  </Class>
);

// 19 — "And for one second... her thoughts changed." (riser → boom 1.57) : glitch to red "TARGET FOUND."
export const S19: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const g = prog(t, 0.5, 1.57);
  const hit = t - 1.57;
  return (
    <Class sun={0.25 - prog(t, 1.4, 1.6) * 0.2}>
      <C look={TEACH} position={TPOS} rotation={[0, 0, 0]} pose={m.idle(t * (hit > 0 ? 0.2 : 1), 9)} expression={hit > 0 ? "neutral" : "smile"} blinkSeed={hit > 0 ? 99 : 9} />
      <ThoughtCloud at={top(TEACH, TPOS)} text="Two more years... then I'm FREE." alt="TARGET FOUND." t={t} k={1} size={2.0} glitch={hit > 0 ? 1 : g} frame={frame} />
      {hit > 0 && <pointLight position={[TPOS[0], 7.4, TPOS[2] + 1.6]} intensity={30 * Math.min(1, hit * 6)} distance={9} decay={2} color="#ff2033" />}
      <Cam pos={[TPOS[0] + 0.4, 5.6, TPOS[2] + lerp(8.2, 6.6, ease.inOut(prog(t, 0, 3.7)))]} look={[TPOS[0] + 0.4, 5.5, TPOS[2]]} fov={44} shake={shake} />
      <PostFX {...(hit > 0 ? REDP : COLD)} />
    </Class>
  );
};

// 20 — "Part two tomorrow. Follow so you don't miss it." : Max & Nova in the dark, red cloud behind
export const S20: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <Class sun={0.05}>
    <C look={NOVA} position={NSEAT} rotation={[0, 0.25, 0]} pose={m.idle(t, 11)} expression="neutral" blinkSeed={11} />
    <C look={MAX} position={[MSEAT[0] - 0.6, 0, MSEAT[2]]} rotation={[0, -0.25, 0]} pose={m.idle(t, 1)} expression="shock" blinkSeed={1} />
    <C look={TEACH} position={TPOS} rotation={[0, 0, 0]} pose={m.idle(t * 0.2, 9)} expression="neutral" blinkSeed={99} />
    <ThoughtCloud at={top(TEACH, TPOS)} text="x" alt="TARGET FOUND." t={t} k={1} size={2.0} glitch={1} frame={frame} />
    <pointLight position={[TPOS[0], 7.4, TPOS[2] + 1.6]} intensity={30} distance={9} decay={2} color="#ff2033" />
    <Cam pos={[0.7, 4.9, lerp(10.6, 9.6, t / 2.8)]} look={[0.8, 4.6, -1.5]} fov={44} shake={shake} />
    <PostFX {...REDP} exposure={0.85} />
  </Class>
);
