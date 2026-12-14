// "In this town, your teddy bear guards you while you sleep… my brother doesn't have one." — 16 shots.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import type { R6Pose } from "../../engine/CharacterR6";
import { Cam } from "../../engine/Stage";
import { NightLivingRoom } from "../../engine/sets4";
import { Door } from "../../engine/props2";
import { Pan } from "../../engine/props4";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { NightKidRoom, Teddy } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NARPJ: LookHD = { ...castHD.leo, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long", decal: "none" };
const BROPJ: LookHD = { ...castHD.kid5, shirt: "#ffd6a5", sleeves: "long", pants: "#ffd6a5", hairColor: "#3b2416" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DADPJ: LookHD = { ...castHD.dadHome, shirt: "#5e60ce", pattern: undefined, pants: "#5e60ce", shoes: "#b07a4a" };

const NIGHTP: PostProps = { bloom: 1.0, threshold: 0.78, warm: -0.05, sat: 0.4, contrast: 0.2, vignette: 0.55, exposure: 0.95 };
const DARKP: PostProps = { bloom: 0.85, threshold: 0.8, warm: -0.25, sat: -0.1, contrast: 0.3, vignette: 0.72, exposure: 0.85 };
const WARM: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.35, sat: 0.45, contrast: 0.18, vignette: 0.5, exposure: 0.95 };
const SEPIA: PostProps = { bloom: 0.7, threshold: 0.9, warm: 0.6, sat: -0.55, contrast: 0.15, vignette: 0.6, exposure: 0.9 };

/** A kid asleep in the NightKidRoom bed (head on the pillow, -z). */
const InBed: React.FC<{ look: LookHD; t: number; expr?: "sleep" | "shock" | "sad" | "smile"; look2?: number }> = ({ look, t, expr = "sleep", look2 = 0 }) => (
  <C look={look} position={[-5, 2.35, look.size < 0.7 ? -4.2 : -2.6]} rotation={[-Math.PI / 2, 0, 0]} pose={{ neck: [0, look2, 0], rShoulder: [0, 0, -0.1 + Math.sin(t) * 0.02] }} expression={expr} blinkSeed={1} />
);

/** Cute shadow monster: dark blob, glowing eyes, wobbly tentacles. */
const Monster: React.FC<{ position: V3; t: number; scale?: number; scared?: number }> = ({ position, t, scale = 1, scared = 0 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.9, 0]} scale={[1, 0.8 + Math.sin(t * 4) * 0.05, 1]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#1b1030" roughness={0.6} emissive="#3a1a6b" emissiveIntensity={0.25} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.35, 1.15, 0.85]} scale={[1, 1 + scared * 0.6, 1]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshBasicMaterial color={new THREE.Color("#ffe14d").multiplyScalar(2.2)} toneMapped={false} />
      </mesh>
    ))}
    {Array.from({ length: 6 }).map((_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.85, 0.25, Math.sin(a) * 0.85]} rotation={[Math.sin(t * 5 + i) * 0.4, a, 0.6]}>
          <capsuleGeometry args={[0.16, 0.7, 4, 8]} />
          <meshStandardMaterial color="#1b1030" roughness={0.6} />
        </mesh>
      );
    })}
  </group>
);

// 1 — "In this town, your teddy bear guards you while you sleep." : a teddy stands watch at the foot of a sleeping kid's bed
export const Y01: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.25} moon={0.9} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55}>
    <InBed look={NARPJ} t={t} />
    <Teddy position={[-5, 2.75, -1.4]} rotation={[0, Math.PI + Math.sin(t * 0.8) * 0.5, 0]} scale={0.9} color="#b07a4a" />
    <Cam pos={[lerp(-1.5, -2.5, t / 3), lerp(6, 5, t / 3), lerp(3, 2.2, t / 3)]} look={[-4.8, 2.8, -3.2]} fov={48} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 2 — "If a monster comes, it fights it." : a shadow monster rises; the teddy leaps at it
export const Y02: React.FC<P> = ({ t, shake }) => {
  const k = ease.out(prog(t, 0.6, 1.1));
  return (
    <NightKidRoom lamp={0.1} moon={0.6} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55}>
      <InBed look={NARPJ} t={t} />
      <Monster position={[-0.8, 0, -1.2 + k * 1.5]} t={t} scale={1.3} scared={k} />
      <Teddy position={[lerp(-3.4, -1.4, k), 2.75 + Math.sin(k * Math.PI) * 1.4 - k * 1.5, lerp(-1.4, -1.3, k)]} rotation={[0, Math.PI / 2, -k * 0.5]} scale={0.9} wave={1} color="#b07a4a" />
      <Cam pos={[1, 4, 6.5]} look={[-2, 2.2, -1.5]} fov={52} shake={shake} />
      <PostFX {...DARKP} />
    </NightKidRoom>
  );
};

// 3 — "My teddy is brave. My mom's teddy is a ninja." : a caped teddy, then a ninja teddy mid-flip
export const Y03: React.FC<P> = ({ t, shake }) => {
  const ninja = t > 1.25;
  return (
    <NightKidRoom lamp={0.6} moon={0.6} bed={false}>
      {!ninja ? (
        <group position={[0, 0, -2]}>
          <Teddy rotation={[0, 0, 0]} scale={1.6} color="#b07a4a" wave={1} />
          <mesh position={[0, 1.7, -0.5]} rotation={[0.25, 0, 0]}>
            <planeGeometry args={[1.3, 1.8]} />
            <meshStandardMaterial color="#e63946" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.2 + Math.sin(prog(t, 1.25, 2.1) * Math.PI) * 1.6, -2]} rotation={[prog(t, 1.25, 2.1) * Math.PI * 2, 0, 0]}>
          <Teddy scale={1.6} color="#2b2d42" />
          <mesh position={[0, 2.45, 0.05]}>
            <torusGeometry args={[0.52, 0.07, 8, 24]} />
            <meshStandardMaterial color="#e63946" />
          </mesh>
        </group>
      )}
      <Cam pos={[0.3, 2.4, 3.6]} look={[0, 1.8, -2]} fov={50} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

// 4 — "My dad's teddy… ran away." : dad's teddy sprints out of the door with a tiny bindle
export const Y04: React.FC<P> = ({ t, shake }) => {
  const run = t > 1.2;
  const x = run ? lerp(2, 9.6, ease.in(prog(t, 1.2, 2.4))) : 2;
  return (
    <NightKidRoom lamp={0.6} moon={0.6} bed={false} door={1} hall={0.5}>
      <C look={DADPJ} position={[-2.6, 0, -1.5]} rotation={[0, 0.6, 0]} pose={run ? layer(m.idle(t, 7), m.holdOut()) : layer(m.idle(t, 7), { neck: [0.3, 0.3, 0] })} expression={run ? "shock" : "smile"} blinkSeed={7} />
      <Teddy position={[x, 0, 1.6]} rotation={[0, run ? Math.PI / 2 : -0.6, 0]} scale={1.2} color="#8a6a4a" walk={run ? t * 2 : undefined} />
      <Cam pos={[2, 3.6, 9.5]} look={[2.5, 2.4, 0]} fov={52} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

// 5 — "But my little brother doesn't have a teddy." : the brother alone in bed, an empty spot beside him
export const Y05: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.15} moon={0.6} quilt={["#ffb703", "#ffd6a5"]} blanket={0.6}>
    <InBed look={BROPJ} t={t} expr="sad" look2={0.4} />
    <Cam pos={[lerp(-2.2, -2.8, t / 2.2), 6.4, -0.6]} look={[-4.8, 2.6, -4.6]} fov={46} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 6 — "He lost it when he was a baby." : sepia flashback: a baby's teddy left behind on a park bench
export const Y06: React.FC<P> = ({ t, shake }) => (
  <CandyTown park>
    <Teddy position={[-7.3, 1.45, -3.6]} rotation={[0, 0.5, 0]} scale={0.8} color="#b07a4a" />
    <C look={MOM} position={[lerp(-4, 2, t / 2)  , 0, -1]} rotation={[0, Math.PI / 2, 0]} pose={layer(m.walk(t, 0.35), m.holdOut())} expression="smile" blinkSeed={2} holdR={<group rotation={[0, -Math.PI / 2, 0]}><C look={castHD.baby} position={[0, -0.6, 0.4]} pose={{}} expression="smile" /></group>} />
    <Cam pos={[-3.5, 3.4, 7]} look={[-5, 2, -3]} fov={50} shake={shake} />
    <PostFX {...SEPIA} />
  </CandyTown>
);

// 7 — "So every night, I'm scared for him." : the narrator awake in bed, staring at the wall
export const Y07: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.4} quilt={["#4361ee", "#9fb4ff"]} blanket={0.55}>
    <InBed look={NARPJ} t={t} expr="sad" look2={-0.5} />
    <Cam pos={[-5, 8.5, 1.5]} look={[-5, 2.4, -5.2]} fov={44} shake={shake} />
    <PostFX {...DARKP} />
  </NightKidRoom>
);

/** Dark hallway (the living-room set with the lamp low) with the brother's door. */
const HallDoor: React.FC<{ children?: React.ReactNode; lamp?: number }> = ({ children, lamp = 0.08 }) => (
  <NightLivingRoom lamp={lamp}>
    <Door position={[-1.5, 0, -9.85]} />
    <mesh position={[-1.5, 0.05, -9.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.4, 0.5]} />
      <meshBasicMaterial color={new THREE.Color("#ffcf8a").multiplyScalar(1.2)} transparent opacity={0.6} toneMapped={false} />
    </mesh>
    {children}
  </NightLivingRoom>
);

// 8 — "But every night, I hear something outside his door. Guarding him." : a huge shadow slides across the hallway wall
export const Y08: React.FC<P> = ({ t, shake }) => {
  const x = lerp(8, -6, t / 3.2);
  return (
    <HallDoor>
      <group position={[x, 4.2, -9.9]}>
        <mesh scale={[1.6, 2.4, 1]}>
          <circleGeometry args={[1.2, 24]} />
          <meshBasicMaterial color="#000" transparent opacity={0.55} depthWrite={false} />
        </mesh>
        <mesh position={[0, 3.1, 0]}>
          <circleGeometry args={[1.0, 24]} />
          <meshBasicMaterial color="#000" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </group>
      <Cam pos={[1, 4.2, 6]} look={[0, 4, -9]} fov={52} shake={shake} />
      <PostFX {...DARKP} />
    </HallDoor>
  );
};

// 9 — "Big footsteps. Heavy breathing." : low on the floor: big fuzzy bear slippers stomp past
export const Y09: React.FC<P> = ({ t, shake }) => {
  const x = lerp(5, -3, t / 1.9);
  return (
    <HallDoor>
      <C look={DADPJ} position={[x, 0, -6.5]} rotation={[0, -Math.PI / 2, 0]} pose={m.walk(t, 0.6)} expression="neutral" blinkSeed={7} />
      <Cam pos={[0.5, 0.6, -2.5]} look={[0, 0.8, -6.5]} fov={50} shake={shake + Math.abs(Math.sin(t * 6.5)) * 0.1} />
      <PostFX {...DARKP} />
    </HallDoor>
  );
};

// 10 — "Last night, I finally looked." : the narrator's eye in the crack of his own door
export const Y10: React.FC<P> = ({ t, shake }) => (
  <HallDoor>
    <Door position={[8, 0, -4]} rotation={[0, -Math.PI / 2, 0]} open={0.15 + ease.inOut(prog(t, 0.3, 1.2)) * 0.25} />
    <C look={NARPJ} position={[9.2, 0, -3.2]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.idle(t, 2), { torso: [0, 0, 0.2] })} expression="shock" blinkSeed={2} />
    <Cam pos={[4.5, 4.2, -1.5]} look={[8.5, 4, -3.6]} fov={44} shake={shake} />
    <PostFX {...DARKP} />
  </HallDoor>
);

const SEAT: V3 = [-4.2, 0, -7.4];
const sitChair = (extra: R6Pose = {}): R6Pose => layer(m.sit(), { root: [0, -0.75, 0] }, extra);
const Chair: React.FC = () => (
  <group position={SEAT}>
    <mesh position={[0, 1.6, 0]}>
      <boxGeometry args={[2.2, 0.3, 2]} />
      <meshStandardMaterial color="#6b4a32" roughness={0.7} />
    </mesh>
    <mesh position={[0, 3, -0.95]}>
      <boxGeometry args={[2.2, 2.8, 0.25]} />
      <meshStandardMaterial color="#6b4a32" roughness={0.7} />
    </mesh>
    {[[-0.95, -0.85], [0.95, -0.85], [-0.95, 0.85], [0.95, 0.85]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.75, z]}>
        <boxGeometry args={[0.2, 1.5, 0.2]} />
        <meshStandardMaterial color="#5a3b22" />
      </mesh>
    ))}
  </group>
);

// 11 — "And there it was. Sitting in the dark." : a big dark silhouette in a chair by the door, eyes catching the light
export const Y11: React.FC<P> = ({ t, shake }) => (
  <HallDoor lamp={0.02}>
    <Chair />
    <C look={{ ...DADPJ, shirt: "#15121c", pants: "#15121c", skin: "#2a2230" }} position={[SEAT[0], 0, SEAT[2] + 0.2]} rotation={[0, 0.3, 0]} pose={sitChair({ neck: [0.1, Math.sin(t) * 0.2, 0] })} expression="neutral" blinkSeed={7} />
    <Cam pos={[lerp(2.5, 1.5, t / 2.2), 3.8, 2]} look={[SEAT[0], 3.6, SEAT[2]]} fov={44} shake={shake} />
    <PostFX {...{ ...DARKP, exposure: 0.75 }} />
  </HallDoor>
);

// 12 — "It was my dad." : the lamp clicks on: dad, in the chair, startled
export const Y12: React.FC<P> = ({ t, shake }) => {
  const on = t > 0.4;
  return (
    <HallDoor lamp={on ? 0.9 : 0.02}>
      <Chair />
      <C look={DADPJ} position={[SEAT[0], 0, SEAT[2] + 0.2]} rotation={[0, 0.3, 0]} pose={sitChair({ neck: [0, 0.4, 0] })} expression={on ? "shock" : "neutral"} blinkSeed={7} />
      <Cam pos={[1.5, 3.8, 2]} look={[SEAT[0], 3.6, SEAT[2]]} fov={44} shake={shake} />
      <PostFX {...(on ? WARM : DARKP)} />
    </HallDoor>
  );
};

// 13 — "In his pajamas. With a frying pan." : dad raises a frying pan like a sword
export const Y13: React.FC<P> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 1.0, 1.4));
  return (
    <HallDoor lamp={0.9}>
      <Chair />
      <C look={DADPJ} position={[SEAT[0], 0, SEAT[2] + 0.2]} rotation={[0, 0.3, 0]} pose={sitChair({ rShoulder: [-1.2 - k * 1.3, 0, -0.2], neck: [0.05, 0.3, 0] })} expression={k > 0.5 ? "angry" : "smile"} blinkSeed={7} holdR={<Pan rotation={[0, 0, -Math.PI / 2]} position={[0, -0.9, 0]} scale={0.9} />} />
      <Cam pos={[lerp(0.5, 0, t / 2.4), 3.6, -2]} look={[SEAT[0], 3.4, SEAT[2]]} fov={44} shake={shake} />
      <PostFX {...WARM} />
    </HallDoor>
  );
};

// 14 — "Every night, since my brother lost his teddy…" : dad peeks into the brother's room, the boy asleep
export const Y14: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.15} moon={0.6} quilt={["#ffb703", "#ffd6a5"]} blanket={0.6} door={0.7} hall={0.6}>
    <InBed look={BROPJ} t={t} expr="sleep" />
    <C look={DADPJ} position={[8.6, 0, 2.6]} rotation={[0, -Math.PI / 2 - 0.3, 0]} pose={layer(m.idle(t, 7), { torso: [0.1, 0, 0] })} expression="smile" blinkSeed={7} />
    <Cam pos={[lerp(-2, -1, t / 2.6), 5.4, 5.5]} look={[1, 2.8, -2]} fov={56} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

/** Bear-ear headband. */
const Ears: React.FC = () => (
  <group position={[0, 0.25, 0]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.62, 0.35, 0]}>
        <sphereGeometry args={[0.28, 14, 10]} />
        <meshStandardMaterial color="#b07a4a" roughness={0.95} />
      </mesh>
    ))}
  </group>
);

// 15 — "my dad has been his teddy." : dad asleep in the chair by the bed, bear ears on, holding the boy's hand
export const Y15: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.35} moon={0.6} quilt={["#ffb703", "#ffd6a5"]} blanket={0.6}>
    <InBed look={BROPJ} t={t} expr="smile" />
    <C look={DADPJ} position={[-1.6, 0.9, -3.6]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.sit(), { root: [0, -0.9, 0], neck: [0.35, 0, 0.25], lShoulder: [-1.0, 0, 0.3] })} expression="sleep" blinkSeed={7} onHead={<Ears />} />
    <Cam pos={[lerp(2.5, 1.8, t / 1.8), 5.6, lerp(3.5, 2.8, t / 1.8)]} look={[-3, 2.8, -4]} fov={48} shake={shake} />
    <PostFX {...WARM} />
  </NightKidRoom>
);

// 16 — CTA : wide, warm room: dad on guard duty, asleep, pan in his lap
export const Y16: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.35} moon={0.6} quilt={["#ffb703", "#ffd6a5"]} blanket={0.6}>
    <InBed look={BROPJ} t={t} expr="smile" />
    <C look={DADPJ} position={[-1.6, 0.9, -3.6]} rotation={[0, -Math.PI / 2, 0]} pose={layer(m.sit(), { root: [0, -0.9, 0], neck: [0.35, 0, 0.25], lShoulder: [-1.0, 0, 0.3] })} expression="sleep" blinkSeed={7} onHead={<Ears />} />
    <Cam pos={[2.5, lerp(6, 7.5, t / 2), lerp(6, 8, t / 2)]} look={[-2.6, 3, -4]} fov={50} shake={shake} />
    <PostFX {...WARM} />
  </NightKidRoom>
);

