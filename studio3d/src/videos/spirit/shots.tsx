// "In this world, everyone has a spirit animal" – 15 shots. The spirit animals are the light sources:
// fresnel-glow ghosts (additive) with drifting motes, a ground glow and a coloured point light.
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
import { SunCafeteria } from "../../engine/props10";
import { MoodFlare } from "../../engine/props11";
import { VoiceWave } from "../../engine/props12";
import { Puppy, TRex } from "../../engine/props4";
import { Cat, Parrot, Squirrel, Pigeon } from "../../engine/props8";
import { Mane, Spirit } from "../../engine/props16";
import mouthData from "./mouth.json";

export type ShotProps = { t: number; T: number; frame: number; shake: number };
const md = mouthData as number[];
const mouthAt = (f: number) => md[Math.min(Math.max(f, 0), md.length - 1)] ?? 0;

const ME: LookHD = { ...castHD.leo, shirt: "#2a6fdb", decal: "none", hair: "spiky", hairColor: "#2b1a10", iris: "#5a3a1f" };
const DAD = castHD.dadHome;
const MOM = castHD.mom;
const BABY = castHD.baby;
const BULLY = castHD.bully;
const KIDS: LookHD[] = [castHD.classmate, castHD.nerd, castHD.cloneKid, castHD.liarKid, castHD.artKid];

const GOLD = "#ffb627";
const RED = "#ff3a2a";
const CYAN = "#3fe0ff";
const LIME = "#7dff5a";
const PURPLE = "#b05cff";

const NIGHT: PostProps = { bloom: 1.1, threshold: 0.8, warm: 0.2, sat: 0.18, contrast: 0.16, vignette: 0.55, lift: 1.3, exposure: 0.9 };
const DUSK: PostProps = { bloom: 1.0, threshold: 0.85, warm: 0.6, sat: 0.2, contrast: 0.12, vignette: 0.45, exposure: 0.9 };
const DAY: PostProps = { bloom: 0.9, threshold: 0.9, warm: 0.3, sat: 0.16, contrast: 0.12, vignette: 0.4 };
const THREAT: PostProps = { bloom: 1.05, threshold: 0.82, warm: -0.1, sat: 0.12, contrast: 0.2, vignette: 0.6, exposure: 0.82 };
const SAD: PostProps = { bloom: 0.8, threshold: 0.9, warm: -0.25, sat: -0.1, contrast: 0.14, vignette: 0.58, exposure: 0.88 };

const crawl = (t: number): R6Pose => ({
  rootRot: [1.25, 0, 0],
  root: [0, -0.55, 0],
  neck: [-1.0, 0, 0],
  lShoulder: [-1.4 + Math.sin(t * 7) * 0.35, 0, 0.1],
  rShoulder: [-1.4 - Math.sin(t * 7) * 0.35, 0, -0.1],
  lHip: [-1.3 - Math.sin(t * 7) * 0.3, 0, 0.05],
  rHip: [-1.3 + Math.sin(t * 7) * 0.3, 0, -0.05],
});
const hover = (t: number, a = 0.12, f = 2) => Math.sin(t * f) * a;

/* spirit animals */
const Lion: React.FC<{ t: number; at: V3; ry?: number; s?: number; k?: number; talk?: number }> = ({ t, at, ry = 0, s = 2.6, k = 1, talk = 0 }) => (
  <Spirit t={t} color={GOLD} k={k} h={1.8 * s} position={at} rotation={[0, ry, 0]}>
    <group scale={s}>
      <Cat t={t} talk={talk} color="#e3a24c" smug={false} />
      <Mane position={[0, 1.2, 0.05]} />
    </group>
  </Spirit>
);
const Rex: React.FC<{ t: number; at: V3; ry?: number; s?: number; roar?: number; k?: number; walk?: number }> = ({ t, at, ry = 0, s = 1.4, roar = 0, k = 1, walk = 0 }) => (
  <Spirit t={t} color={RED} k={k} h={4 * s} position={at} rotation={[0, ry, 0]}>
    <TRex t={t} roar={roar} walk={walk} scale={s} />
  </Spirit>
);
const Bird: React.FC<{ t: number; at: V3; ry?: number; s?: number; talk?: number; flap?: number; k?: number }> = ({ t, at, ry = 0, s = 0.8, talk = 0, flap = 0, k = 1 }) => (
  <Spirit t={t} color={CYAN} k={k} h={1.2 * s} position={at} rotation={[0, ry, 0]} light={0.5} inner={0.12}>
    <Parrot t={t} talk={talk} flap={flap} scale={s} />
  </Spirit>
);
const Squirrelo: React.FC<{ t: number; at: V3; ry?: number; s?: number; arms?: number }> = ({ t, at, ry = 0, s = 0.7, arms = 0 }) => (
  <Spirit t={t} color={LIME} h={1.0 * s} position={at} rotation={[0, ry, 0]} light={0.6} inner={0.15}>
    <Squirrel t={t} arms={arms} scale={s} />
  </Spirit>
);
const Doggo: React.FC<{ t: number; at: V3; ry?: number; s?: number }> = ({ t, at, ry = 0, s = 1.1 }) => (
  <Spirit t={t} color="#ffd36a" h={1.4 * s} position={at} rotation={[0, ry, 0]}>
    <Puppy t={t} wag={1} color="#e0a64a" scale={s} />
  </Spirit>
);

/* ================================ STREET (hook) ================================ */
// 1 — "In this world, everyone has a spirit animal that follows them." : dusk street, glowing animals
export const S01: React.FC<ShotProps> = ({ t, shake }) => {
  const w = (x: number) => x + t * 0.8;
  return (
    <SunsetStreet>
      <C look={castHD.grandma} position={[w(2.0), 0, 0.2]} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t + 0.8, 0.5)} expression="smile" blinkSeed={6} />
      <Doggo t={t} at={[w(2.4), 0, 1.9]} ry={Math.PI / 2} s={1.0} />
      <C look={KIDS[0]} position={[w(-3.0), 0, -0.6]} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t + 0.4, 0.8)} expression="grin" blinkSeed={5} />
      <Spirit t={t} color={PURPLE} h={1.2} position={[w(-2.4), 0, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <Pigeon t={t} scale={1.2} />
      </Spirit>
      <C look={MOM} position={[w(-8.5), 0, 0.4]} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t, 0.7)} expression="smile" blinkSeed={2} />
      <Lion t={t} at={[w(-10.5), 0, 2.4]} ry={Math.PI / 2} s={1.8} />
      <Cam pos={[lerp(13.5, 12.0, t / 3.2), 3.6, lerp(6.0, 5.0, t / 3.2)]} look={[-3, 2.6, 0.2]} fov={46} shake={shake} />
      <PostFX {...DUSK} />
    </SunsetStreet>
  );
};

/* ================================ HOME ================================ */
const MP: V3 = [1.6, 0, -4.4];
const DP: V3 = [-1.8, 0, -4.0];

// 2 — "Mom's is a lion." (boom 0.59) : the lion rises behind mom, gold light floods the dark room
export const S02: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.59;
  const k = ease.out(prog(t, 0.3, 0.7));
  return (
    <NightLivingRoom lamp={0.15} keyTarget={MP}>
      <C look={MOM} position={MP} rotation={[0, -0.2, 0]} pose={layer(m.idle(t, 2), m.crossArms())} expression="smug" blinkSeed={2} />
      <Lion t={t} at={[MP[0] + 2.3, 0, MP[2] - 1.6]} ry={-0.5} s={2.5} k={k} talk={hit > 0 && hit < 0.6 ? 1 : 0} />
      {hit > 0 && <MoodFlare t={hit} position={[MP[0] + 2.3, 0.3, MP[2] - 1.6]} color={GOLD} size={1.2} />}
      <Cam pos={[MP[0] - 0.4, lerp(3.4, 3.0, t / 1.4), MP[2] + lerp(9.4, 8.6, t / 1.4)]} look={[MP[0] + 1.3, 3.4, MP[2] - 1.2]} fov={58} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};

// 3 — "Dad's... is a squirrel." (fahhh) : tiny green glow on his shoulder
export const S03: React.FC<ShotProps> = ({ t, shake }) => (
  <NightLivingRoom lamp={0.35} keyTarget={DP}>
    <C look={DAD} position={DP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), m.handsHips())} expression="smug" blinkSeed={4} />
    <Squirrelo t={t} at={[DP[0] + 1.25, headTopHD(DAD) - 1.25, DP[2] + 0.1]} ry={0.2} s={0.85} />
    <Cam pos={[DP[0] + 1.0, 4.6, DP[2] + lerp(5.4, 4.2, ease.inOut(prog(t, 0, 1.3)))]} look={[DP[0] + 0.6, 4.4, DP[2]]} fov={44} shake={shake} />
    <PostFX {...SAD} />
  </NightLivingRoom>
);

// 4 — "It's a fierce squirrel." : dad flexes, the squirrel flexes too
export const S04: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <NightLivingRoom lamp={0.35} keyTarget={DP}>
    <C look={DAD} position={DP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 4), layer(m.talk(t, mouthAt(frame)), m.flex()))} mouth={mouthAt(frame)} expression="angry" blinkSeed={4} />
    <Squirrelo t={t} at={[DP[0] + 1.25, headTopHD(DAD) - 1.25 + Math.abs(Math.sin(t * 6)) * 0.12, DP[2] + 0.1]} ry={0.3} s={0.85} arms={1} />
    <Cam pos={[DP[0] + 2.4, 4.8, DP[2] + 2.6]} look={[DP[0] + 0.9, 4.6, DP[2]]} fov={40} shake={shake} />
    <PostFX {...NIGHT} />
  </NightLivingRoom>
);

/* ================================ CAFETERIA ================================ */
const BP: V3 = [2.0, 0, -1.2]; // bully
const RX: V3 = [2.4, 0, -5.6]; // his T-Rex
const BBF: V3 = [2.0, 0, 4.4];
const KID_SPOTS: [number, number][] = [
  [-5.5, 2.6],
  [-2.6, 3.0],
  [5.6, 2.9],
  [8.4, 3.2],
  [-4.0, 9.6],
];
const Kids: React.FC<{ t: number; face: V3; expr?: "neutral" | "shock" | "smile" | "grin"; cower?: boolean }> = ({ t, face, expr = "neutral", cower }) => (
  <>
    {KID_SPOTS.map(([x, z], i) => (
      <C key={i} look={KIDS[i % KIDS.length]} position={[x, 0, z]} rotation={[0, Math.atan2(face[0] - x, face[2] - z), 0]} pose={cower ? layer(m.idle(t, i), m.cover()) : m.idle(t + i * 0.6, i)} expression={expr} blinkSeed={i + 5} />
    ))}
  </>
);

// 5 — "At school, the bully's spirit animal is a T-Rex." (boom 2.14) : he walks in, it stomps up behind him
export const S05: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 2.14;
  const k = ease.out(prog(t, 1.6, 2.2));
  const z = lerp(4.5, BP[2], ease.out(prog(t, 0, 1.6)));
  return (
    <SunCafeteria>
      <Kids t={t} face={[BP[0], 0, z]} expr={hit > 0 ? "shock" : "neutral"} cower={hit > 0} />
      <C look={BULLY} position={[BP[0], 0, z]} rotation={[0, Math.PI, 0]} pose={t < 1.6 ? m.walk(t, 0.8) : layer(m.idle(t, 6), m.crossArms())} expression="smug" blinkSeed={6} />
      <Rex t={t} at={RX} ry={0} s={0.9} k={k} roar={hit > 0 && hit < 0.8 ? 1 : 0} />
      {hit > 0 && <MoodFlare t={hit} position={[RX[0], 4, RX[2]]} color={RED} size={2} />}
      <Cam pos={[lerp(5.0, 4.4, t / 2.65), 3.2, 12.5]} look={[2.2, lerp(3.4, 4.8, prog(t, 1.6, 2.4)), -2.4]} fov={56} shake={shake} />
      <PostFX {...(hit > 0 ? THREAT : DAY)} />
    </SunCafeteria>
  );
};

// 6 — "Lunch money. Now." : low close-up on the bully, the T-Rex looming over his shoulder
export const S06: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={BULLY} position={BP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 6), layer(m.talk(t, mouthAt(frame)), m.holdOut()))} mouth={mouthAt(frame)} expression="angry" blinkSeed={6} />
    <Rex t={t} at={RX} ry={0.25} s={0.9} roar={Math.max(0, Math.sin(t * 3)) * 0.6} />
    <Cam pos={[BP[0] + 1.0, 2.6, BP[2] + 7.0]} look={[BP[0] + 0.3, 4.8, BP[2] - 2.5]} fov={56} shake={shake} />
    <PostFX {...THREAT} />
  </SunCafeteria>
);

// 7 — "Then my baby sister crawled in." : low on the tiles, a small cyan glow following her
export const S07: React.FC<ShotProps> = ({ t, shake }) => {
  const z = lerp(11, BBF[2], ease.out(prog(t, 0, 1.5)));
  const at: V3 = [BBF[0], 0, z];
  return (
    <SunCafeteria>
      <C look={BABY} position={at} rotation={[0, Math.PI, 0]} pose={crawl(t)} expression="smug" blinkSeed={3} />
      <Bird t={t} at={[at[0] + 0.7, 1.4 + hover(t), at[2] + 0.4]} ry={Math.PI} s={0.6} flap={1} />
      <Cam pos={[BBF[0] + 0.6, 1.5, BBF[2] - 3.4]} look={[BBF[0], 1.0, z]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 8 — "Her spirit animal? A tiny parrot." : macro on the little bird
export const S08: React.FC<ShotProps> = ({ t, shake }) => (
  <SunCafeteria>
    <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} expression="smile" blinkSeed={3} />
    <Bird t={t} at={[BBF[0] + 0.9, 2.0 + hover(t), BBF[2]]} ry={Math.PI} s={0.9} flap={t > 1 ? 1 : 0} />
    <Cam pos={[BBF[0] + 0.9, 2.4, BBF[2] - lerp(4.0, 3.2, ease.inOut(prog(t, 0, 1.7)))]} look={[BBF[0] + 0.5, 2.1, BBF[2]]} fov={44} shake={shake} />
    <PostFX {...DAY} warm={0.5} />
  </SunCafeteria>
);

// 9 — "Ha! A bird?" : the bully laughs, the T-Rex laughs too
export const S09: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={BULLY} position={BP} rotation={[0, 0.3, 0]} pose={layer(m.idle(t, 6), layer(m.talk(t, mouthAt(frame)), m.pointCam()))} mouth={mouthAt(frame)} expression="grin" blinkSeed={6} />
    <Rex t={t} at={RX} ry={0.3} s={0.9} roar={0.5 + Math.sin(t * 14) * 0.3} />
    <Cam pos={[BP[0] - 1.4, 3.4, BP[2] + 8.0]} look={[BP[0], 4.4, BP[2] - 2.5]} fov={56} shake={shake} />
    <PostFX {...THREAT} />
  </SunCafeteria>
);

// 10 — "Goo gaga." : baby close-up, the parrot on her head, both staring at the bully
export const S10: React.FC<ShotProps> = ({ t, frame, shake }) => (
  <SunCafeteria>
    <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.talk(t, mouthAt(frame)))} mouth={mouthAt(frame)} expression="smug" blinkSeed={3} />
    <Bird t={t} at={[BBF[0], headTopHD(BABY) + 0.05, BBF[2]]} ry={Math.PI} s={0.5} />
    <Cam pos={[BBF[0] + 0.3, 2.4, BBF[2] - 2.6]} look={[BBF[0], 2.2, BBF[2]]} fov={42} shake={shake} />
    <PostFX {...DAY} />
  </SunCafeteria>
);

// 11 — "That means: snitch." (boom 0.58) : the parrot launches into the air in a cyan burst
export const S11: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.58;
  const up = ease.out(prog(t, 0.58, 1.15));
  return (
    <SunCafeteria>
      <C look={BABY} position={BBF} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.pointCam())} expression="smug" blinkSeed={3} />
      <Bird t={t} at={[BBF[0], headTopHD(BABY) + 0.05 + up * 3.5, BBF[2] - up * 1.5]} ry={Math.PI} s={0.5 + up * 0.4} flap={hit > 0 ? 1 : 0} k={1 + up * 0.5} />
      {hit > 0 && <MoodFlare t={hit} position={[BBF[0], 2.2, BBF[2]]} color={CYAN} size={1.2} />}
      <Cam pos={[BBF[0] + 2.4, 2.4, BBF[2] - 6.4]} look={[BBF[0], lerp(2.0, 4.2, up), BBF[2] - 1]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 12 — "Mom! He's stealing lunch money!" : the parrot screams, sound rings blasting out
export const S12: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [BBF[0] + 0.2, 5.4 + hover(t, 0.2, 3), BBF[2] - 1.6];
  return (
    <SunCafeteria>
      <Bird t={t} at={at} ry={Math.PI - 0.3} s={0.9} talk={mouthAt(frame)} flap={1} k={1.4} />
      <VoiceWave t={t} position={[at[0], at[1] + 0.9, at[2] - 0.4]} rotation={[0, Math.PI - 0.3, 0]} color={CYAN} k={1} />
      <Kids t={t} face={at} expr="shock" />
      <Cam pos={[at[0] + 0.8, at[1] - 0.6, at[2] - 4.2]} look={[at[0], at[1] + 0.6, at[2]]} fov={46} shake={shake + 0.03} />
      <PostFX {...DAY} />
    </SunCafeteria>
  );
};

// 13 — "And Mom's lion heard it." (riser → boom 0.87) : the doors blow open, giant golden lion
export const S13: React.FC<ShotProps> = ({ t, shake }) => {
  const hit = t - 0.87;
  const z = lerp(17.5, 9.5, ease.out(prog(t, 0.6, 1.2)));
  return (
    <SunCafeteria>
      <Kids t={t} face={[2, 0, z]} expr="shock" cower={hit > 0} />
      <Lion t={t} at={[2.0, 0, z]} ry={Math.PI} s={2.6} k={prog(t, 0.55, 0.8)} talk={hit > 0 ? 1 : 0} />
      {hit > 0 && <MoodFlare t={hit} position={[2, 3, z]} color={GOLD} size={1.4} />}
      <Cam pos={[3.0, 2.6, 1.0]} look={[2.0, 3.6, 10]} fov={56} shake={shake} />
      <PostFX {...(hit > 0 ? DUSK : DAY)} />
    </SunCafeteria>
  );
};

// 14 — "Now the T-Rex is scared of a parrot." (boom on parrot) : the T-Rex cowers behind the bully, tiny bird chasing
export const S14: React.FC<ShotProps> = ({ t, shake }) => {
  const at: V3 = [BP[0] + 2.4, 0, BP[2] - 2.0];
  return (
    <SunCafeteria>
      <C look={BULLY} position={BP} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 6), m.cover())} expression="shock" blinkSeed={6} />
      <Rex t={t} at={[at[0], 0, at[2] - Math.min(1, t) * 1.5]} ry={0.6} s={0.75} />
      <Bird t={t} at={[at[0] - 1.4 + Math.sin(t * 5) * 0.6, 3.4 + hover(t, 0.3, 6), at[2] + 1.4]} ry={-0.6} s={0.5} flap={1} />
      <Lion t={t} at={[-3.2, 0, 3.4]} ry={0.6} s={2.2} />
      <Cam pos={[BP[0] - 1.0, 4.2, BP[2] + 7.4]} look={[BP[0] + 1.0, 3.2, BP[2] - 2]} fov={54} shake={shake} />
      <PostFX {...DUSK} />
    </SunCafeteria>
  );
};

// 15 — "Comment YOUR spirit animal." : me to camera, golden retriever spirit wagging at my side
export const S15: React.FC<ShotProps> = ({ t, frame, shake }) => {
  const at: V3 = [0.4, 0, -3.0];
  return (
    <NightLivingRoom lamp={0.2} keyTarget={at}>
      <C look={ME} position={at} pose={layer(m.idle(t, 1), layer(m.talk(t, mouthAt(frame)), t > 0.3 ? m.pointCam() : {}))} mouth={mouthAt(frame)} expression="grin" blinkSeed={1} />
      <Doggo t={t} at={[at[0] + 1.3, 0, at[2] + 0.7]} ry={-0.4} s={1.0} />
      <Cam pos={[1.2, 3.4, lerp(3.6, 2.6, ease.inOut(prog(t, 0, 1.4)))]} look={[1.0, 2.8, -3.0]} fov={52} shake={shake} />
      <PostFX {...NIGHT} />
    </NightLivingRoom>
  );
};
