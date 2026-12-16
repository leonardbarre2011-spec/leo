// "In this town, everyone has a little cloud over their head… my brother's rains every day." — 17 shots.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Box } from "../../engine/props";
import { Door } from "../../engine/props2";
import { Puppy } from "../../engine/props4";
import { Cake } from "../../engine/props7";
import { LivingRoomHD, Hawaii } from "../../engine/sets3";
import { NightLivingRoom } from "../../engine/sets4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { NightKidRoom } from "../../engine/props21";
import { HeadCloud, KidUmbrella, Photo, Tally } from "../../engine/props22";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#9fd8ff", hairColor: "#3b2416" };
const BROPJ: LookHD = { ...BRO, shirt: "#9fb4ff", pants: "#9fb4ff", sleeves: "long" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#ffffff", pattern: undefined, jacket: "#3a5a9b", pants: "#2d3a52" };
const KIDA: LookHD = { ...castHD.classmate, shirt: "#06d6a0" };
const KIDB: LookHD = { ...castHD.artKid, shirt: "#ff70c8" };

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.12, sat: 0.4, contrast: 0.12, vignette: 0.38, exposure: 1.0 };
const GLOOM: PostProps = { bloom: 0.6, threshold: 0.88, warm: -0.2, sat: -0.15, contrast: 0.15, vignette: 0.55, exposure: 0.92 };
const NIGHTP: PostProps = { bloom: 1.0, threshold: 0.78, warm: -0.05, sat: 0.35, contrast: 0.2, vignette: 0.58, exposure: 0.95 };
const WARM: PostProps = { bloom: 1.0, threshold: 0.78, warm: 0.35, sat: 0.45, contrast: 0.16, vignette: 0.48, exposure: 0.98 };
const SEPIA: PostProps = { bloom: 0.7, threshold: 0.9, warm: 0.6, sat: -0.55, contrast: 0.15, vignette: 0.6, exposure: 0.9 };

/** Where a person's head cloud floats. */
const over = (look: LookHD, pos: V3, t: number, seed = 0, up = 1.4): V3 => [pos[0] + Math.sin(t * 0.9 + seed) * 0.08, pos[1] + headTopHD(look) + up, pos[2]];

/** A rolling suitcase. */
const Suitcase: React.FC<{ position?: V3; rotation?: V3 }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <Box size={[1.4, 1.9, 0.6]} color="#c1121f" position={[0, 1.15, 0]} r={0.12} />
    <Box size={[0.08, 0.7, 0.08]} color="#333" position={[-0.3, 2.45, 0]} />
    <Box size={[0.08, 0.7, 0.08]} color="#333" position={[0.3, 2.45, 0]} />
    <Box size={[0.7, 0.1, 0.12]} color="#333" position={[0, 2.8, 0]} />
    {[-0.5, 0.5].map((x) => (
      <mesh key={x} position={[x, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 10]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    ))}
  </group>
);

const PartyHat: React.FC = () => (
  <group position={[0, 0.55, 0]}>
    <mesh position={[0, 0.5, 0]}>
      <coneGeometry args={[0.4, 1.1, 16]} />
      <meshStandardMaterial color="#ff4d8d" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.08, 0]}>
      <sphereGeometry args={[0.12, 10, 8]} />
      <meshStandardMaterial color="#ffd23f" />
    </mesh>
  </group>
);

// 1 — "In this town, everyone has a little cloud over their head." : townsfolk stroll, each under a little cloud
export const C01: React.FC<P> = ({ t, shake }) => {
  const P1: V3 = [lerp(-6, -3.5, t / 3.4), 0, 1.6];
  const P2: V3 = [lerp(5, 2.6, t / 3.4), 0, -0.6];
  const P3: V3 = [lerp(-1, 0.4, t / 3.4), 0, -2.6];
  return (
    <CandyTown>
      <C look={MOM} position={P1} rotation={[0, Math.PI / 2, 0]} pose={m.walk(t, 0.45)} expression="smile" blinkSeed={2} />
      <HeadCloud position={over(MOM, P1, t, 1)} t={t} rainbow={1} seed={1} />
      <C look={KIDA} position={P2} rotation={[0, -Math.PI / 2, 0]} pose={m.walk(t, 0.5)} expression="grin" blinkSeed={3} />
      <HeadCloud position={over(KIDA, P2, t, 2)} t={t} sun={1} seed={2} />
      <C look={KIDB} position={P3} rotation={[0, 0.4, 0]} pose={m.walk(t + 0.3, 0.3)} expression="smile" blinkSeed={4} />
      <HeadCloud position={over(KIDB, P3, t, 3)} t={t} seed={3} />
      <Cam pos={[lerp(0.5, -0.5, t / 3.4), lerp(6, 5.4, t / 3.4), 13]} look={[-0.6, 4.4, -0.5]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 2 — "When you're happy, it shines like the sun." : a girl laughs; a little sun pops out behind her cloud
export const C02: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [0, 0, 0];
  const s = ease.outBack(prog(t, 0.4, 1.0));
  return (
    <CandyTown>
      <C look={KIDB} position={p} rotation={[0, 0.15, 0]} pose={layer(m.idle(t, 4), s > 0.5 ? m.armsUp() : {})} expression={s > 0.5 ? "grin" : "smile"} blinkSeed={4} />
      <HeadCloud position={over(KIDB, p, t, 2, 1.2)} t={t} sun={s} scale={1.1} />
      <Cam pos={[0.6, 5.6, 7.8]} look={[0, 5.6, 0]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 3 — "Mine is sunny. My mom's has a rainbow." : narrator + mom side by side, sun and rainbow overhead
export const C03: React.FC<P> = ({ t, shake }) => {
  const A: V3 = [-1.6, 0, 0];
  const B: V3 = [1.9, 0, -0.4];
  const r = prog(t, 1.0, 2.0);
  return (
    <CandyTown>
      <C look={NAR} position={A} rotation={[0, 0.25, 0]} pose={layer(m.idle(t, 1), { rShoulder: [-2.6, 0, -0.2] })} expression="grin" blinkSeed={1} />
      <HeadCloud position={over(NAR, A, t, 1, 1.2)} t={t} sun={1} />
      <C look={MOM} position={B} rotation={[0, -0.3, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} />
      <HeadCloud position={over(MOM, B, t, 2, 1.2)} t={t} rainbow={lerp(0.25, 1, ease.out(r))} />
      <Cam pos={[lerp(-1.2, 0.6, t / 2.6), 6, 10.5]} look={[0.2, 5.4, -0.2]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 4 — "And our dog's cloud… only rains on the carpet." : the puppy proudly under a tiny cloud raining on the rug; mom gasps
export const C04: React.FC<P> = ({ t, shake }) => {
  const rain = t > 1.4 ? 1 : 0;
  return (
    <LivingRoomHD sign={false}>
      <Puppy position={[3, 0, -3.2]} rotation={[0, -0.2, 0]} t={t} scale={1.1} wag={1} />
      <HeadCloud position={[3, 3.4, -3.3]} t={t} rain={rain} scale={0.65} seed={5} />
      {rain > 0 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.2, 0.04, -3.4]}>
          <circleGeometry args={[0.6 + prog(t, 1.4, 3.6) * 0.9, 24]} />
          <meshStandardMaterial color="#5a2a22" roughness={0.1} transparent opacity={0.5} />
        </mesh>
      )}
      <C look={MOM} position={[6.8, 0, -5.6]} rotation={[0, -0.7, 0]} pose={t > 2.6 ? m.cover() : m.idle(t, 2)} expression={t > 2.4 ? "shock" : "smile"} blinkSeed={2} />
      <Cam pos={[4.8, 3.8, 5.5]} look={[1.8, 2.8, -4.2]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </LivingRoomHD>
  );
};

// 5 — "But my little brother's cloud rains every single day." : the brother walking alone, soaked, under a dark raining cloud
export const C05: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [lerp(-1.6, 0.6, t / 3), 0, 0];
  return (
    <CandyTown>
      <C look={BRO} position={p} rotation={[0, Math.PI / 2 - 0.4, 0]} pose={layer(m.walk(t, 0.3), { neck: [0.3, 0, 0] })} expression="sad" blinkSeed={5} />
      <HeadCloud position={over(BRO, p, t, 4, 1.1)} t={t} rain={1} dark={0.85} scale={0.95} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p[0], 0.04, 0]}>
        <circleGeometry args={[1.1, 24]} />
        <meshStandardMaterial color="#5a8ab8" roughness={0.05} metalness={0.3} transparent opacity={0.55} />
      </mesh>
      <Cam pos={[lerp(2.6, 2.2, t / 3), 3.6, 6.6]} look={[p[0], 3.2, 0]} fov={50} shake={shake} />
      <PostFX {...GLOOM} />
    </CandyTown>
  );
};

// 6 — "Even on his birthday." : party hat, cake… rain pours on the candles
export const C06: React.FC<P> = ({ t, shake }) => {
  return (
    <LivingRoomHD sign={false}>
      <Box size={[5, 0.3, 3]} color="#f4ecdf" position={[0, 2.6, -3.6]} />
      {[[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.2], [2.2, 1.2]].map(([x, z], i) => (
        <Box key={i} size={[0.25, 2.6, 0.25]} color="#8a5a32" position={[x, 1.3, -3.6 + z]} />
      ))}
      <Cake position={[0, 2.75, -3.4]} scale={0.8} candles={t < 0.6} />
      <C look={BRO} position={[1.6, 0, -2.2]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 5), { neck: [0.25, 0, 0] })} expression="sad" blinkSeed={5} onHead={<PartyHat />} />
      <HeadCloud position={[0.8, headTopHD(BRO) + 1.6, -2.8]} t={t} rain={1} dark={0.85} scale={1.15} />
      <Cam pos={[2.2, 4.6, 6]} look={[0.6, 3.4, -3.2]} fov={52} shake={shake} />
      <PostFX {...GLOOM} />
    </LivingRoomHD>
  );
};

// 7 — "Even at the beach." : sunny beach, everyone in the sun; one grey cloud raining on his sandcastle
export const C07: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [0, 0, 6];
  return (
    <Hawaii t={t}>
      <C look={{ ...BRO, shirt: "#ff9f1c", sleeves: "short" }} position={p} rotation={[0, 0.3, 0]} pose={layer(m.sit(), { root: [0, -1.9 * BRO.size, 0], neck: [0.3, 0, 0] })} expression="sad" blinkSeed={5} />
      <group position={[1.4, 0, 7.2]}>
        <Box size={[1.2, 0.6, 1.2]} color="#e3c48a" position={[0, 0.3, 0]} />
        <Box size={[0.7, 0.5, 0.7]} color="#e3c48a" position={[0, 0.85, 0]} />
      </group>
      <HeadCloud position={[0.6, 4.2, 6.4]} t={t} rain={1} dark={0.85} scale={1.1} />
      <Cam pos={[1.6, 3.4, 13.5]} look={[0.6, 2.4, 6]} fov={46} shake={shake} />
      <PostFX {...DAY} />
    </Hawaii>
  );
};

// 8 — "Mom bought him a tiny umbrella. It didn't help." : he opens the umbrella… the cloud just slides underneath it
export const C08: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [0, 0, 0];
  const under = ease.inOut(prog(t, 1.6, 2.4));
  const top = headTopHD(BRO);
  return (
    <CandyTown>
      <C look={BRO} position={p} rotation={[0, 0.2, 0]} pose={layer(m.idle(t, 5), m.raiseR())} expression={under > 0.5 ? "shock" : "smile"} blinkSeed={5} />
      <KidUmbrella position={[-0.25, top - 0.2, 0.1]} scale={1.3} color="#ffd23f" />
      <HeadCloud position={[0, lerp(top + 4.2, top + 0.75, under), lerp(0, 0.3, under)]} t={t} rain={1} dark={0.85} scale={lerp(1, 0.55, under)} />
      <Cam pos={[0.8, 4.4, 7.6]} look={[0.2, 4.2, 0]} fov={52} shake={shake} />
      <PostFX {...GLOOM} />
    </CandyTown>
  );
};

// 9 — "One night, I saw him at the window, watching the road." : the brother at his bedroom window, back to us, cloud drizzling
export const C09: React.FC<P> = ({ t, shake }) => {
  return (
    <NightKidRoom lamp={0.12} moon={1} quilt={["#4361ee", "#9fb4ff"]}>
      <Box size={[1.6, 1.4, 1.2]} color="#e8dcc8" position={[5, 0.7, -6.6]} />
      <C look={BROPJ} position={[5, 1.4, -6.8]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 5), { neck: [0.05, Math.sin(t * 0.6) * 0.15, 0] })} expression="sad" blinkSeed={5} />
      <HeadCloud position={[5.2, 1.4 + headTopHD(BROPJ) + 1.7, -6.9]} t={t} rain={0.5} dark={0.8} scale={0.7} />
      <Cam pos={[lerp(1.5, 2.2, t / 3), 4.2, lerp(2.5, 1.6, t / 3)]} look={[5, 4.4, -7.5]} fov={48} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

// 10 — "He was holding a photo of our dad." : close on the photo in his hands, rain dripping on the glass
export const C10: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.2} moon={1} quilt={["#4361ee", "#9fb4ff"]}>
    <Photo position={[2, 3.2, -4]} rotation={[-0.2, -0.2, 0.05]} scale={1.6} />
    <HeadCloud position={[2, 6, -4.6]} t={t} rain={0.5} dark={0.8} scale={0.9} />
    <C look={BROPJ} position={[2.3, 0, -5.4]} rotation={[0, -0.15, 0]} pose={layer(m.idle(t, 5), m.holdOut(), { neck: [0.45, 0, 0] })} expression="sad" blinkSeed={5} />
    <Cam pos={[1.4, lerp(4.4, 4.1, t / 2), lerp(-0.4, -1.0, t / 2)]} look={[2, 3.6, -4.4]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 11 — "Dad works far away. He hasn't been home in a whole year." : sepia memory: dad waves goodbye with a suitcase
export const C11: React.FC<P> = ({ t, shake }) => {
  const d: V3 = [lerp(1.5, 5.5, ease.in(prog(t, 1.4, 3.3))), 0, 1];
  return (
    <CandyTown>
      <C look={DAD} position={d} rotation={[0, t > 1.4 ? Math.PI / 2 - 0.6 : -0.3, 0]} pose={t > 1.4 ? layer(m.walk(t, 0.4), { lShoulder: [-2.6, 0, 0.3 + Math.sin(t * 9) * 0.3] }) : layer(m.idle(t, 7), { lShoulder: [-2.6, 0, 0.3 + Math.sin(t * 9) * 0.3] })} expression="smile" blinkSeed={7} holdR={<Suitcase position={[0, -2.4, 0.3]} />} />
      <C look={BRO} position={[-1.8, 0, 0.2]} rotation={[0, 0.5, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-2.5, 0, -0.3 + Math.sin(t * 8) * 0.3] })} expression="sad" blinkSeed={5} />
      <Cam pos={[0.4, 4.6, 12]} look={[0.8, 3.6, 0]} fov={52} shake={shake} />
      <PostFX {...SEPIA} />
    </CandyTown>
  );
};

// 12 — "Every night, my brother counted the days on the wall." : he chalks another mark; the wall is covered in tallies
export const C12: React.FC<P> = ({ t, shake }) => {
  const n = 40 + Math.floor(prog(t, 0, 2.6) * 30);
  return (
    <NightKidRoom lamp={0.5} moon={0.6} bed={false}>
      {[0, 1, 2, 3, 4].map((row) => (
        <Tally key={row} position={[-5.8, 6.8 - row * 1.0, -8.95]} n={row < 4 ? 30 : Math.max(0, n - 120 + 30)} />
      ))}
      <Tally position={[-5.8, 6.8 - 2 * 1.0, -8.94]} n={Math.min(30, n - 40 + 0)} color="#ffd23f" />
      <C look={BROPJ} position={[0.5, 0, -7.4]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 5), { rShoulder: [-2.2 + Math.sin(t * 7) * 0.15, 0, 0.2] })} expression="sad" blinkSeed={5} />
      <HeadCloud position={[0.5, headTopHD(BROPJ) + 1.1, -7.2]} t={t} rain={0.6} dark={0.8} scale={0.8} />
      <Cam pos={[1.5, 4.8, 3.5]} look={[-0.6, 4.6, -8]} fov={52} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

// 13 — "Then, last night… someone knocked." : dark hallway, the front door; a shadow behind the glass, the door rattles
export const C13: React.FC<P> = ({ t, shake }) => {
  const knock = t > 0.95 ? Math.sin(t * 40) * 0.02 * Math.max(0, 1 - (t - 0.95) * 1.5) : 0;
  return (
    <NightLivingRoom lamp={0.15} keyTarget={[-1.5, 3, -9]}>
      <group position={[-1.5 + knock, 0, -9.85]}>
        <Door />
      </group>
      <mesh position={[-1.5, 0.05, -9.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 0.5]} />
        <meshBasicMaterial color={new THREE.Color("#ffcf8a").multiplyScalar(1.1)} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <C look={BROPJ} position={[1.8, 0, -3]} rotation={[0, Math.PI - 0.4, 0]} pose={layer(m.idle(t, 5), t > 1.0 ? { neck: [0, 0.3, 0] } : {})} expression={t > 1.0 ? "shock" : "sad"} blinkSeed={5} />
      <HeadCloud position={[1.8, headTopHD(BROPJ) + 1.0, -3]} t={t} rain={0.5} dark={0.8} scale={0.8} />
      <Cam pos={[3.4, 3.6, 4.5]} look={[0, 3.2, -6]} fov={52} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightLivingRoom>
  );
};

// 14 — "It was Dad." : the door swings open: dad in the doorway with his suitcase, warm porch light behind him
export const C14: React.FC<P> = ({ t, shake }) => {
  const o = ease.out(prog(t, 0, 0.5));
  return (
    <NightLivingRoom lamp={0.6} keyTarget={[-1.5, 3, -8]}>
      <group position={[-1.5, 0, -9.85]}>
        <group position={[-1.25, 0, 0]} rotation={[0, o * 1.6, 0]}>
          <group position={[1.25, 0, 0]}>
            <Door />
          </group>
        </group>
        <mesh position={[0, 2.6, -0.2]}>
          <planeGeometry args={[2.5, 5.2]} />
          <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.25 + o * 0.45)} toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[-0.5, 5, -6]} color="#ffcf8a" intensity={22 * o} distance={12} decay={2} />
      <C look={DAD} position={[-1.5, 0, -8.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 7), { lShoulder: [-1.2, 0, 1.0] })} expression="grin" blinkSeed={7} holdR={<Suitcase position={[0, -2.4, 0.3]} />} />
      <Cam pos={[lerp(0.6, 0.2, t / 1.4), 4.6, lerp(2.5, 1.2, t / 1.4)]} look={[-1.5, 4.2, -8.6]} fov={44} shake={shake} />
      <PostFX {...WARM} />
    </NightLivingRoom>
  );
};

// 15 — "And my brother's cloud… stopped raining." : the brother runs into dad's arms; the rain thins and stops
export const C15: React.FC<P> = ({ t, shake }) => {
  const rain = 1 - prog(t, 0.6, 1.8);
  const run = ease.inOut(prog(t, 0, 0.7));
  const b: V3 = [lerp(-5, -1.3, run), 0, -7.6];
  return (
    <NightLivingRoom lamp={0.7} keyTarget={[-1.5, 3, -7]}>
      <group position={[-1.5, 0, -9.85]}>
        <mesh position={[0, 2.6, -0.2]}>
          <planeGeometry args={[2.5, 5.2]} />
          <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.6)} toneMapped={false} />
        </mesh>
      </group>
      <C look={DAD} position={[0.2, 0, -7.6]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.kneel(), m.hug())} expression="smile" blinkSeed={7} />
      <C look={BROPJ} position={b} rotation={[0, Math.PI / 2, 0]} pose={run < 1 ? m.run(t, 1) : m.hug()} expression="smile" blinkSeed={5} />
      <HeadCloud position={[b[0] + 0.3, b[1] + headTopHD(BROPJ) + 1.1, b[2]]} t={t} rain={rain} dark={0.8 * rain} scale={0.85} />
      <Cam pos={[-0.8, 4.6, 4.5]} look={[-0.8, 3.8, -7.6]} fov={38} shake={shake} />
      <PostFX {...WARM} />
    </NightLivingRoom>
  );
};

// 16 — "And for the first time… it made a rainbow." : the cloud turns white, a little sun peeks, a rainbow arcs over the hug
export const C16: React.FC<P> = ({ t, shake }) => {
  const r = ease.out(prog(t, 1.2, 2.4));
  const sun = ease.outBack(prog(t, 1.0, 1.5));
  return (
    <NightLivingRoom lamp={0.8} keyTarget={[-1.5, 3, -7]}>
      <group position={[-1.5, 0, -9.85]}>
        <mesh position={[0, 2.6, -0.2]}>
          <planeGeometry args={[2.5, 5.2]} />
          <meshBasicMaterial color={new THREE.Color("#ffd9a0").multiplyScalar(0.6)} toneMapped={false} />
        </mesh>
      </group>
      <C look={DAD} position={[0.2, 0, -7.6]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.kneel(), m.hug())} expression="smile" blinkSeed={7} />
      <C look={BROPJ} position={[-1.3, 0, -7.6]} rotation={[0, Math.PI / 2, 0]} pose={m.hug()} expression="smile" blinkSeed={5} />
      <HeadCloud position={[-1.5, headTopHD(BROPJ) + 1.3, -7.6]} t={t} sun={sun} rainbow={r} scale={lerp(0.85, 1.1, r)} />
      <Cam pos={[-0.8, lerp(4.8, 5.4, t / 2.7), lerp(4.5, 6, t / 2.7)]} look={[-0.8, 4.6, -7.6]} fov={40} shake={shake} />
      <PostFX {...{ ...WARM, sat: 0.55 }} />
    </NightLivingRoom>
  );
};

// 17 — CTA : sunny street: the family walks together, every cloud shining, the brother's with the biggest rainbow
export const C17: React.FC<P> = ({ t, shake }) => {
  const xs = [-3.6, -1.2, 1.0, 3.4];
  const looks = [MOM, BRO, DAD, NAR];
  return (
    <CandyTown>
      {looks.map((L, i) => {
        const p: V3 = [xs[i] + t * 0.4, 0, i === 1 ? 0.8 : 0];
        return (
          <group key={i}>
            <C look={L} position={p} rotation={[0, 0.3, 0]} pose={m.walk(t + i * 0.3, 0.3)} expression="grin" blinkSeed={i + 1} />
            <HeadCloud position={over(L, p, t, i, 1.1)} t={t} sun={i === 3 ? 1 : 0} rainbow={i === 1 || i === 0 ? 1 : 0} scale={i === 1 ? 1.0 : 0.8} seed={i} />
          </group>
        );
      })}
      <Cam pos={[0.8 + t * 0.4, 5.8, 15]} look={[0.2 + t * 0.4, 4.8, 0]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};
