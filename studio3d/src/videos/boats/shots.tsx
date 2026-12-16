// "In this town, if you write a wish on a paper boat… it comes true. Every wish my brother sent was for me." — 16 shots.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Box } from "../../engine/props";
import { Puppy } from "../../engine/props4";
import { Ball } from "../../engine/props7";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { BoatFlock, PaperBoat, RiverSet, RIVER_Y, WishNote, boatOn } from "../../engine/props22";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#9fd8ff", hairColor: "#3b2416" };
const DAD: LookHD = { ...castHD.dadHome, hair: "bald", shirt: "#2a9d8f", pattern: undefined, sleeves: "short" };
const NARK: LookHD = { ...NAR, shirt: "#e63946", decal: "none" };

const DAY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.12, sat: 0.42, contrast: 0.12, vignette: 0.38, exposure: 1.0 };
const DUSK: PostProps = { bloom: 1.05, threshold: 0.76, warm: 0.4, sat: 0.45, contrast: 0.15, vignette: 0.5, exposure: 0.98 };
const SOFT: PostProps = { bloom: 0.9, threshold: 0.8, warm: 0.2, sat: 0.3, contrast: 0.1, vignette: 0.55, exposure: 1.0 };

/** A sparkle burst ring (wish granted). */
const Sparkles: React.FC<{ at: V3; t: number; k: number; color?: string }> = ({ at, t, k, color = "#ffd23f" }) => (
  <group position={at}>
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2 + t;
      const r = 0.4 + k * 1.8;
      return (
        <mesh key={i} position={[Math.cos(a) * r, 0.6 + Math.sin(a * 2) * 0.3 + k * 1.2, Math.sin(a) * r]} rotation={[0, 0, a]}>
          <octahedronGeometry args={[0.12 * (1 - k * 0.6), 0]} />
          <meshBasicMaterial color={color} toneMapped={false} transparent opacity={1 - k * 0.8} />
        </mesh>
      );
    })}
  </group>
);

/** A fluffy patch of back hair. */
const BackHair: React.FC = () => (
  <group position={[0, 3.6, -0.75]}>
    {Array.from({ length: 22 }).map((_, i) => (
      <mesh key={i} position={[((i % 6) - 2.5) * 0.32, Math.floor(i / 6) * 0.42 - 0.6, Math.sin(i) * 0.05]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#3b2416" roughness={1} />
      </mesh>
    ))}
  </group>
);

const Goal: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    {[-3, 3].map((x) => (
      <Box key={x} size={[0.25, 4, 0.25]} color="#ffffff" position={[x, 2, 0]} />
    ))}
    <Box size={[6.25, 0.25, 0.25]} color="#ffffff" position={[0, 4, 0]} />
    <mesh position={[0, 2, -1.2]}>
      <boxGeometry args={[6, 4, 2.4]} />
      <meshStandardMaterial color="#ffffff" wireframe transparent opacity={0.5} />
    </mesh>
  </group>
);

// 1 — "In this town, if you write a wish on a paper boat and let it float down the river…" : a girl kneels and sets a boat on the water
export const B01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 1.4, 3.2));
  const b = boatOn(lerp(-2.6, -1.2, k), lerp(0, 2.5, k), t, 1);
  return (
    <RiverSet t={t}>
      <C look={{ ...castHD.artKid, shirt: "#ff70c8" }} position={[-5.4, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.kneel(), m.holdOut())} expression="smile" blinkSeed={3} />
      <PaperBoat position={k > 0 ? b.position : [-3.4, 2.2, 0]} rotation={b.rotation} scale={0.7} />
      {[0, 1, 2].map((i) => {
        const bb = boatOn(0.8 + i * 0.9, -8 + ((t * 0.9 + i * 6) % 18), t, i + 4);
        return <PaperBoat key={i} {...bb} scale={0.6} />;
      })}
      <Cam pos={[lerp(0.6, 0, t / 4.4), 4.2, lerp(9.5, 8.5, t / 4.4)]} look={[-3.2, 1.6, 0]} fov={50} shake={shake} />
      <PostFX {...DAY} />
    </RiverSet>
  );
};

// 2 — "it comes true." : the boat sails off, a burst of golden sparkles over the water
export const B02: React.FC<P> = ({ t, shake }) => {
  const b = boatOn(-0.6, lerp(2, 4.5, t / 1.4), t, 1);
  return (
    <RiverSet t={t}>
      <PaperBoat {...b} scale={0.8} glow={0.6} />
      <Sparkles at={[b.position[0], RIVER_Y, b.position[2]]} t={t} k={prog(t, 0.3, 1.4)} />
      <Cam pos={[2.6, 2.2, 9]} look={[-0.4, 0.8, 3.5]} fov={42} shake={shake} />
      <PostFX {...DAY} />
    </RiverSet>
  );
};

// 3 — "I wished for a puppy. I got one." : the narrator hugging a puppy on the bank
export const B03: React.FC<P> = ({ t, shake }) => (
  <RiverSet t={t}>
    <C look={NAR} position={[-6, 0.4, 2]} rotation={[0, 0.5, 0]} pose={layer(m.kneel(), m.hug())} expression="grin" blinkSeed={1} />
    <Puppy position={[-5.2, 0.4, 3.2]} rotation={[0, -2.4, 0]} t={t} scale={1.1} wag={1} />
    <Cam pos={[-3, 3, 9]} look={[-5.6, 2.2, 2.4]} fov={46} shake={shake} />
    <PostFX {...DAY} />
  </RiverSet>
);

// 4 — "My dad wished for more hair…" : bald dad, hopeful, writing on a boat
export const B04: React.FC<P> = ({ t, shake }) => (
  <RiverSet t={t}>
    <C look={DAD} position={[-6, 0.4, 1]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 7), m.holdOut())} expression="smile" blinkSeed={7} />
    <PaperBoat position={[-5.3, 3.3, 2.1]} rotation={[0, 0.6, 0]} scale={0.7} />
    <Cam pos={[-5, 2.6, 7.5]} look={[-5.9, 5.4, 1]} fov={46} shake={shake} />
    <PostFX {...DAY} />
  </RiverSet>
);

// 5 — "He got it. On his back." : dad turns around: a thick carpet of hair sprouts on his back
export const B05: React.FC<P> = ({ t, shake }) => {
  const turn = ease.inOut(prog(t, 0.2, 0.8));
  return (
    <RiverSet t={t}>
      <C look={DAD} position={[-6, 0.4, 1]} rotation={[0, lerp(0.6, Math.PI + 0.4, turn), 0]} pose={layer(m.idle(t, 7), turn > 0.9 ? m.shrug() : {})} expression="shock" blinkSeed={7} onHead={null} />
      <group position={[-6, 0.4, 1]} rotation={[0, lerp(0.6, Math.PI + 0.4, turn), 0]} scale={ease.outBack(prog(t, 0.6, 1.0))}>
        <BackHair />
      </group>
      <Cam pos={[-5, 2.4, 8.5]} look={[-6, 4.6, 1]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </RiverSet>
  );
};

// 6 — "My little brother sends a boat every single day." : the brother crouches at the edge and lets a boat go
export const B06: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.8, 2.7));
  const b = boatOn(lerp(-3.2, -1.8, k), lerp(0, 3, k), t, 2);
  return (
    <RiverSet t={t}>
      <C look={BRO} position={[-5.2, 0.4, 0]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.kneel(), m.holdOut())} expression="smile" blinkSeed={5} />
      <PaperBoat position={k > 0 ? b.position : [-3.6, 1.5, 0]} rotation={b.rotation} scale={0.6} />
      <Cam pos={[0.5, 2.6, 6.5]} look={[-3.4, 1.4, 0.6]} fov={44} shake={shake} />
      <PostFX {...DAY} />
    </RiverSet>
  );
};

// 7 — "But nothing ever happens to him." : he sits alone on the bank, chin on his knees
export const B07: React.FC<P> = ({ t, shake }) => (
  <RiverSet t={t} dusk={0.6}>
    <C look={BRO} position={[-5.6, 0.4, 0]} rotation={[0, Math.PI / 2 - 0.3, 0]} pose={layer(m.sit(), { root: [0, -1.9 * BRO.size, 0], neck: [0.45, 0, 0] })} expression="sad" blinkSeed={5} />
    <Cam pos={[lerp(-1.4, -1.8, t / 2.2), 2.4, lerp(4.5, 4, t / 2.2)]} look={[-5.4, 1.2, 0]} fov={42} shake={shake} />
    <PostFX {...SOFT} />
  </RiverSet>
);

// 8 — "So one day, I caught one of his boats." : downstream, the narrator wades in and scoops a boat up
export const B08: React.FC<P> = ({ t, shake }) => {
  const caught = t > 1.4;
  const b = boatOn(0.6, lerp(-4, 1.6, prog(t, 0, 1.4)), t, 3);
  return (
    <RiverSet t={t} bridge={false}>
      <C look={NAR} position={[1.2, -0.6, 2.2]} rotation={[0, -0.4, 0]} pose={layer(m.idle(t, 1), caught ? m.lift() : { lShoulder: [-1.3, 0, 0.3], rShoulder: [-1.3, 0, -0.3], torso: [0.4, 0, 0] })} expression={caught ? "grin" : "smile"} blinkSeed={1} />
      <PaperBoat position={caught ? [0.9, 4.9, 2.6] : b.position} rotation={caught ? [0, 1.2, 0] : b.rotation} scale={0.6} />
      <Cam pos={[3.4, 3.2, 9]} look={[0.8, 2.4, 1.6]} fov={48} shake={shake} />
      <PostFX {...DAY} />
    </RiverSet>
  );
};

// 9 — "I opened it." : close on the boat unfolding into a sheet of notebook paper
export const B09: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 1.1));
  return (
    <RiverSet t={t}>
      <PaperBoat position={[0, 3, 2]} rotation={[0.2, 0.5 + k * 2, 0]} scale={lerp(0.9, 0.01, k)} />
      <WishNote position={[0, 3.4, 2]} rotation={[-0.1, 0, 0]} scale={Math.max(0.01, k)} lines={["I wish my", "brother..."]} />
      <Cam pos={[0, 3.6, 8.6]} look={[0, 3.3, 2]} fov={42} shake={shake} />
      <PostFX {...SOFT} />
    </RiverSet>
  );
};

// 10 — "It said: I wish my brother scores a goal." : the note, written in wobbly kid handwriting
export const B10: React.FC<P> = ({ t, shake }) => (
  <RiverSet t={t}>
    <WishNote position={[0, 3.4, 2]} rotation={[-0.1, 0, Math.sin(t) * 0.03]} lines={["I wish my", "brother scores", "a goal."]} />
    <Cam pos={[0, 3.5, lerp(7, 6.4, t / 2.7)]} look={[0, 3.35, 2]} fov={40} shake={shake} />
    <PostFX {...SOFT} />
  </RiverSet>
);

// 11 — "The next day, I scored my first goal ever." : the narrator smashes a ball into the net, arms up
export const B11: React.FC<P> = ({ t, shake }) => {
  const kick = prog(t, 0.6, 1.36);
  const bz = lerp(4, -9.5, ease.out(kick));
  return (
    <CandyTown park>
      <Goal position={[0, 0, -10]} />
      <Ball position={[lerp(0, 0.8, kick), 0.6 + Math.sin(kick * Math.PI) * 2.2, bz]} r={0.55} />
      <C look={NARK} position={[0, 0, 5.4]} rotation={[0, Math.PI, 0]} pose={t > 1.5 ? layer(m.armsUp(), { root: [0, Math.abs(Math.sin(t * 8)) * 0.3, 0] }) : m.run(t, 1)} expression="grin" blinkSeed={1} />
      <Cam pos={[6, 5, 16]} look={[0, 2.2, -2]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 12 — "I caught another one. I wish my brother isn't sad anymore." : a second note, a tiny heart drawn in the corner
export const B12: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0.2, 0.9));
  return (
    <RiverSet t={t} dusk={0.6}>
      <PaperBoat position={[0, 3, 2]} rotation={[0.2, 0.5 + k * 2, 0]} scale={lerp(0.9, 0.01, k)} />
      <WishNote position={[0, 3.4, 2]} rotation={[-0.1, 0, Math.sin(t) * 0.03]} scale={Math.max(0.01, k)} lines={["I wish my", "brother isn't", "sad anymore. ♥"]} />
      <Cam pos={[0, 3.5, lerp(7, 6.4, t / 3.4)]} look={[0, 3.35, 2]} fov={40} shake={shake} />
      <PostFX {...{ ...SOFT, warm: 0.35 }} />
    </RiverSet>
  );
};

// 13 — "So I followed the river all the way to the end." : golden hour, the narrator walks the bank as boats drift past
export const B13: React.FC<P> = ({ t, shake }) => {
  const z = lerp(6, -2, t / 2.85);
  return (
    <RiverSet t={t} dusk={1} bridge={false}>
      <C look={NAR} position={[-6, 0.4, z]} rotation={[0, Math.PI, 0]} pose={m.walk(t, 0.4)} expression="neutral" blinkSeed={1} />
      {[0, 1, 2, 3].map((i) => {
        const b = boatOn(-1.5 + i * 1.1, z - 8 + ((t * 1.2 + i * 5) % 14) - 4, t, i);
        return <PaperBoat key={i} {...b} scale={0.6} glow={0.25} />;
      })}
      <Cam pos={[-3.2, 4.6, z + 9]} look={[-3.4, 2, z - 6]} fov={50} shake={shake} />
      <PostFX {...DUSK} />
    </RiverSet>
  );
};

// 14 — "Hundreds of his boats were waiting there." : crane up over a still pond packed with hundreds of glowing paper boats
export const B14: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.3));
  return (
    <RiverSet t={t} dusk={1} bridge={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RIVER_Y + 0.01, -20]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#2a8fc0" roughness={0.08} metalness={0.2} />
      </mesh>
      <BoatFlock t={t} center={[0, RIVER_Y, -20]} radius={12} n={240} glow={0.5} />
      <C look={NAR} position={[-3, 0.4, -5.5]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), { neck: [-0.1, 0, 0] })} expression="shock" blinkSeed={1} />
      <Cam pos={[lerp(-1.5, -2.5, k), lerp(3.2, 12, k), lerp(0, 2, k)]} look={[0, 0, -18]} fov={52} shake={shake} />
      <PostFX {...DUSK} />
    </RiverSet>
  );
};

// 15 — "Every single wish… was for me." : the narrator kneels among the boats; behind him, his little brother arrives with one more
export const B15: React.FC<P> = ({ t, shake }) => {
  const k = ease.out(prog(t, 1.0, 2.0));
  return (
    <RiverSet t={t} dusk={1} bridge={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RIVER_Y + 0.01, -20]}>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#2a8fc0" roughness={0.08} metalness={0.2} />
      </mesh>
      <BoatFlock t={t} center={[0, RIVER_Y, -20]} radius={12} n={240} glow={0.5} />
      <C look={NAR} position={[-2.4, 0.4, -6]} rotation={[0, 0.5, 0]} pose={layer(m.kneel(), m.holdOut())} expression="sad" blinkSeed={1} />
      <PaperBoat position={[-1.9, 3.2, -5.2]} rotation={[0, 0.5, 0]} scale={0.6} glow={0.4} />
      <C look={BRO} position={[lerp(3, 0.6, k), 0.4, -4.2]} rotation={[0, -1.2, 0]} pose={k < 1 ? m.walk(t, 0.4) : layer(m.idle(t, 5), m.holdOut())} expression="smile" blinkSeed={5} />
      <PaperBoat position={[lerp(3, 0.6, k) - 0.7, 2.4, -3.9]} rotation={[0, -1.2, 0]} scale={0.45} glow={0.4} />
      <Cam pos={[lerp(-0.4, 0, t / 2.45), 4.2, lerp(5.8, 5.2, t / 2.45)]} look={[-0.6, 2.4, -5.2]} fov={48} shake={shake} />
      <PostFX {...DUSK} />
    </RiverSet>
  );
};

// 16 — CTA : the two brothers set one boat on the water together
export const B16: React.FC<P> = ({ t, shake }) => {
  const b = boatOn(-2.8, lerp(-1, 1.2, t / 1.8), t, 9);
  return (
    <RiverSet t={t} dusk={1} bridge={false}>
      <C look={NAR} position={[-6, 0.4, -1]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.kneel(), m.holdOut())} expression="smile" blinkSeed={1} />
      <C look={BRO} position={[-5.6, 0.4, 1.4]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.kneel(), m.holdOut())} expression="grin" blinkSeed={5} />
      <PaperBoat {...b} scale={0.7} glow={0.5} />
      <Cam pos={[1.6, 4.8, 9]} look={[-3.6, 2.4, 0]} fov={50} shake={shake} />
      <PostFX {...DUSK} />
    </RiverSet>
  );
};
