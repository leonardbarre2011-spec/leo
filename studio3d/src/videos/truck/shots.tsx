// "In this town, the ice cream truck only stops for kids who did something kind… every midnight it stops for my brother." — 16 shots.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { NightTown } from "../../engine/sets3";
import { HouseHD } from "../../engine/props3";
import { Puppy } from "../../engine/props4";
import { Cat } from "../../engine/props8";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown } from "../../engine/props20";
import { Bunny, IceCream, IceCreamTruck, NightPark } from "../../engine/props22";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const NARPJ: LookHD = { ...NAR, shirt: "#9fd8ff", pants: "#9fd8ff", sleeves: "long" };
const BRO: LookHD = { ...castHD.kid5, shirt: "#ff8fab", sleeves: "long", hairColor: "#3b2416" };
const DAD: LookHD = { ...castHD.dadHome };
const TEACH: LookHD = { ...castHD.teacher };
const MAN: LookHD = { ...castHD.reporter, shirt: "#ffffff", jacket: undefined, tie: undefined, hair: "cap", hairColor: "#ff4d8d", beard: true };

const DAY: PostProps = { bloom: 0.8, threshold: 0.84, warm: 0.15, sat: 0.42, contrast: 0.12, vignette: 0.38, exposure: 1.0 };
const NIGHTP: PostProps = { bloom: 1.1, threshold: 0.74, warm: -0.05, sat: 0.45, contrast: 0.2, vignette: 0.58, exposure: 0.96 };
const MAGIC: PostProps = { bloom: 1.2, threshold: 0.72, warm: 0.15, sat: 0.55, contrast: 0.16, vignette: 0.52, exposure: 1.0 };

const Bowl: React.FC<{ position: V3; color?: string }> = ({ position, color = "#4cc9f0" }) => (
  <group position={position}>
    <mesh position={[0, 0.15, 0]}>
      <cylinderGeometry args={[0.45, 0.32, 0.3, 18]} />
      <meshStandardMaterial color={color} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.27, 0]}>
      <cylinderGeometry args={[0.38, 0.38, 0.06, 18]} />
      <meshStandardMaterial color="#8a5a32" roughness={0.9} />
    </mesh>
  </group>
);

/** Glowing animal eyes peeking from the dark. */
const Eyes: React.FC<{ position: V3; t: number; seed?: number; color?: string }> = ({ position, t, seed = 0, color = "#d8ff5c" }) => {
  const blink = Math.sin(t * 2 + seed * 3) > 0.94 ? 0.1 : 1;
  return (
    <group position={position}>
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 0, 0]} scale={[1, blink, 1]}>
          <sphereGeometry args={[0.08, 10, 8]} />
          <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

type Animal = { kind: "cat" | "pup" | "bun"; pos: V3; ry: number; color: string; s?: number };
const CROWD: Animal[] = [
  { kind: "cat", pos: [-2.4, 0, 2.2], ry: 0.4, color: "#e39a4c" },
  { kind: "pup", pos: [-0.6, 0, 3.4], ry: 0.1, color: "#c98a4b" },
  { kind: "bun", pos: [1.0, 0, 3.0], ry: -0.3, color: "#f4ede4" },
  { kind: "cat", pos: [2.4, 0, 2.0], ry: -0.6, color: "#6b6b6b" },
  { kind: "bun", pos: [-1.6, 0, 4.4], ry: 0.6, color: "#c8a27a" },
  { kind: "pup", pos: [3.4, 0, 3.6], ry: -0.8, color: "#2b2d42" },
  { kind: "cat", pos: [0.4, 0, 4.8], ry: 0.0, color: "#f4ede4" },
  { kind: "bun", pos: [-3.4, 0, 3.6], ry: 0.9, color: "#9a9a9a" },
  { kind: "pup", pos: [-3.8, 0, 1.4], ry: 1.0, color: "#e8d5b0" },
  { kind: "cat", pos: [4.2, 0, 1.6], ry: -1.0, color: "#3b2416" },
];
const AnimalAt: React.FC<{ a: Animal; t: number; i: number; k?: number; cone?: boolean }> = ({ a, t, i, k = 1, cone }) => {
  const s = (a.s ?? 1) * k;
  if (s < 0.02) return null;
  return (
    <group position={a.pos} rotation={[0, a.ry, 0]}>
      {a.kind === "cat" && <Cat t={t + i} color={a.color} smug={false} scale={0.75 * s} />}
      {a.kind === "pup" && <Puppy t={t + i} color={a.color} scale={0.8 * s} wag={1} />}
      {a.kind === "bun" && <Bunny t={t + i} color={a.color} hop={(t * 1.3 + i * 0.3) % 1} scale={1.1 * s} />}
      {cone && <IceCream position={[0, a.kind === "bun" ? 1.4 : 1.6, 0.9]} rotation={[0.3, 0, 0]} scale={0.9} scoops={[["#ffb3c6", "#c7f9cc", "#9fd8ff", "#fff1a8"][i % 4]]} />}
    </group>
  );
};

// 1 — "In this town, the ice cream truck only stops for kids who did something kind." : the truck rolls down the candy street, lights twinkling
export const T01: React.FC<P> = ({ t, shake }) => {
  const x = lerp(-26, -2, ease.out(prog(t, 0, 3.6)));
  return (
    <CandyTown>
      <IceCreamTruck position={[x, 0, 8]} t={t} wheel={-x * 1.2} head={false} />
      <C look={{ ...castHD.artKid, shirt: "#06d6a0" }} position={[3.6, 0, 2]} rotation={[0, -0.5, 0]} pose={layer(m.idle(t, 3), m.holdOut())} expression="smile" blinkSeed={3} />
      <C look={castHD.grandma} position={[5.4, 0, 1.4]} rotation={[0, -0.9, 0]} pose={m.idle(t, 4)} expression="smile" blinkSeed={4} />
      <Cam pos={[6, 4.6, 20]} look={[0, 3.4, 6]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 2 — "It stopped for me when I helped my teacher." : the narrator carries a stack of books for his teacher; the truck stops, a cone for him
export const T02: React.FC<P> = ({ t, shake }) => {
  const cone = t > 1.2;
  return (
    <CandyTown>
      <IceCreamTruck position={[2, 0, 8]} rotation={[0, Math.PI, 0]} t={t} head={false} server={<C look={MAN} pose={layer(m.idle(t, 6), cone ? { rShoulder: [-1.5, 0, 0] } : {})} expression="grin" blinkSeed={6} />} />
      <C look={TEACH} position={[3.4, 0, 3.4]} rotation={[0, Math.PI - 0.5, 0]} pose={m.idle(t, 2)} expression="smile" blinkSeed={2} />
      <C look={NAR} position={[0.2, 0, 4.0]} rotation={[0, cone ? Math.PI - 0.3 : 0.3, 0]} pose={layer(m.idle(t, 1), cone ? m.holdItem() : m.holdOut())} expression="grin" blinkSeed={1} holdR={cone ? <IceCream position={[0, -0.3, 0.2]} scale={1.4} scoops={["#ffb3c6", "#9fd8ff"]} /> : null} />
      <Cam pos={[0.6, 4.6, -5.5]} look={[1.4, 3.6, 5]} fov={52} shake={shake} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 3 — "It stopped for my dad…" : dad on the curb, waving a dollar at the approaching truck, hopeful
export const T03: React.FC<P> = ({ t, shake }) => (
  <CandyTown>
    <C look={DAD} position={[0, 0, 3]} rotation={[0, -0.6, 0]} pose={layer(m.idle(t, 7), { rShoulder: [-2.7, 0, -0.3 + Math.sin(t * 10) * 0.25] })} expression="grin" blinkSeed={7} />
    <IceCreamTruck position={[lerp(-30, -18, t / 1.5), 0, 8]} t={t} wheel={t * 6} head={false} />
    <Cam pos={[4.4, 5.4, 17]} look={[-2, 4, 3]} fov={50} shake={shake} />
    <PostFX {...DAY} />
  </CandyTown>
);

// 4 — "never." : the truck zooms straight past; dad spins in the wind, hair blown
export const T04: React.FC<P> = ({ t, shake }) => {
  const x = lerp(-16, 30, ease.in(prog(t, 0, 0.8)));
  const spin = ease.out(prog(t, 0.3, 1.4)) * Math.PI * 2;
  return (
    <CandyTown>
      <C look={DAD} position={[0, 0, 3]} rotation={[0, -0.6 + spin, 0]} pose={layer(m.idle(t, 7), { rShoulder: [-2.7, 0, -0.3] })} expression="shock" blinkSeed={7} />
      <IceCreamTruck position={[x, 0, 8]} t={t} wheel={t * 30} head={false} />
      <Cam pos={[4.4, 5.4, 17]} look={[-1, 4, 3]} fov={50} shake={shake + 0.05 * (1 - prog(t, 0.4, 1.2))} />
      <PostFX {...DAY} />
    </CandyTown>
  );
};

// 5 — "But every night at midnight, it stops at our house." : moonlit street; the truck glows outside our house, rainbow lights flashing
export const T05: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={[0, 0, -12]} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
    <IceCreamTruck position={[2, 0, 2.5]} t={t} lights={1} />
    <Cam pos={[lerp(14, 11, t / 2.8), lerp(7, 6, t / 2.8), lerp(22, 20, t / 2.8)]} look={[0, 4.4, -3]} fov={50} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 6 — "The music plays. The lights flash." : close on the twinkling roof bulbs and the giant cone, music notes floating
export const T06: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={[0, 0, -12]} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
    <IceCreamTruck position={[2, 0, 2.5]} t={t} lights={1} />
    {Array.from({ length: 6 }).map((_, i) => {
      const k = ((t * 0.5 + i / 6) % 1);
      return (
        <group key={i} position={[0.5 + Math.sin(i * 2 + t) * 1.2, 6.5 + k * 4, 4.8]} scale={1 - k * 0.5}>
          <mesh>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshBasicMaterial color={new THREE.Color("#fff3a0").multiplyScalar(1.6)} toneMapped={false} />
          </mesh>
          <mesh position={[0.14, 0.4, 0]}>
            <boxGeometry args={[0.04, 0.8, 0.04]} />
            <meshBasicMaterial color={new THREE.Color("#fff3a0").multiplyScalar(1.6)} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
    <Cam pos={[lerp(-1, 1, t / 2.1), 6.6, 11]} look={[0.6, 6.4, 2.5]} fov={44} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 7 — "And my little brother sneaks outside." : the front door creaks; the brother tiptoes out in his hoodie, a bag of food
export const T07: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-6.6, -3.4, prog(t, 0.2, 2.2));
  return (
    <NightTown>
      <HouseHD position={[0, 0, -12]} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
      <pointLight position={[0.8, 3.4, -6.2]} color="#ffcf8a" intensity={10} distance={8} />
      <C look={BRO} position={[0.8, 0.6, z]} rotation={[0, 0.2, 0]} pose={layer(m.walk(t, 0.25), { root: [0, 0.1, 0], torso: [0.15, 0, 0] }, { rShoulder: [-0.6, 0, -0.1] })} expression="neutral" blinkSeed={5} />
      <Cam pos={[3.2, 3.2, 3.4]} look={[0.8, 2.4, -5.4]} fov={46} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightTown>
  );
};

// 8 — "Last night, I followed him." : the narrator in pajamas peeks around the corner of the house
export const T08: React.FC<P> = ({ t, shake }) => (
  <NightTown>
    <HouseHD position={[0, 0, -12]} wall="#ffc8dd" roof="#c9184a" lit garage={false} />
    <C look={NARPJ} position={[lerp(-9.2, -8.4, ease.out(prog(t, 0.3, 0.9))), 0, -6.2]} rotation={[0, 0.9, 0]} pose={layer(m.idle(t, 1), { torso: [0, 0, -0.25], neck: [0, 0.3, 0] })} expression="shock" blinkSeed={1} />
    <Cam pos={[-4.5, 4, 3]} look={[-8.4, 4, -6.2]} fov={44} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightTown>
);

// 9 — "The truck drove to the old park, and stopped." : the glowing truck pulls up at the dark old park
export const T09: React.FC<P> = ({ t, shake }) => {
  const x = lerp(-20, 2, ease.out(prog(t, 0, 2.0)));
  return (
    <NightPark t={t}>
      <IceCreamTruck position={[x, 0, 10]} t={t} wheel={-x} lights={1} />
      <Cam pos={[-4, 6, 26]} look={[0, 3, 6]} fov={50} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightPark>
  );
};

// 10 — "And out of the dark…" : dozens of glowing eyes blink open under the trees
export const T10: React.FC<P> = ({ t, shake }) => (
  <NightPark t={t} lamps={0.4}>
    {Array.from({ length: 22 }).map((_, i) => (
      <Eyes key={i} position={[-12 + (i % 11) * 2.4 + Math.sin(i) * 0.6, 0.8 + (i % 3) * 0.5, -6 - Math.floor(i / 11) * 4 - Math.cos(i) * 1.5]} t={t} seed={i} color={i % 3 ? "#d8ff5c" : "#ffd23f"} />
    ))}
    <Cam pos={[0, 2, 8]} look={[0, 1.4, -8]} fov={50} shake={shake} />
    <PostFX {...{ ...NIGHTP, exposure: 0.85 }} />
  </NightPark>
);

// 11 — "came cats. Puppies. Bunnies." : one by one they step into the truck light: a cat, a puppy, a bunny
export const T11: React.FC<P> = ({ t, shake }) => {
  const k = (a: number) => ease.outBack(prog(t, a, a + 0.35));
  return (
    <NightPark t={t}>
      <IceCreamTruck position={[2, 0, 10]} t={t} lights={1} head={false} />
      <AnimalAt a={{ kind: "cat", pos: [-1.4, 0, 3], ry: 0.4, color: "#e39a4c" }} t={t} i={0} k={k(0)} />
      <AnimalAt a={{ kind: "pup", pos: [0, 0, 3.6], ry: 0, color: "#c98a4b" }} t={t} i={1} k={k(0.75)} />
      <AnimalAt a={{ kind: "bun", pos: [1.4, 0, 3.2], ry: -0.4, color: "#f4ede4" }} t={t} i={2} k={k(1.2)} />
      <Cam pos={[0, 2.4, 9.4]} look={[0, 1.0, 3.2]} fov={48} shake={shake} />
      <PostFX {...MAGIC} />
    </NightPark>
  );
};

// 12 — "Every lost animal in town." : crane up: a whole crowd of lost animals gathered around the truck
export const T12: React.FC<P> = ({ t, shake }) => (
  <NightPark t={t}>
    <IceCreamTruck position={[2, 0, 10]} t={t} lights={1} head={false} />
    {CROWD.map((a, i) => (
      <AnimalAt key={i} a={a} t={t} i={i} />
    ))}
    {CROWD.map((a, i) => (
      <AnimalAt key={`b${i}`} a={{ ...a, pos: [a.pos[0] * 1.6 + 1, 0, a.pos[2] - 4.4] }} t={t} i={i + 10} />
    ))}
    <Cam pos={[lerp(-11, -13, t / 2.4), lerp(4, 11, ease.inOut(prog(t, 0, 2.3))), 3]} look={[0.5, 0.8, 2]} fov={52} shake={shake} />
    <PostFX {...MAGIC} />
  </NightPark>
);

// 13 — "My brother was feeding them. Every single night." : the brother kneels, filling bowls; animals crowd around him
export const T13: React.FC<P> = ({ t, shake }) => (
  <NightPark t={t}>
    <IceCreamTruck position={[2, 0, 10]} t={t} lights={0.6} head={false} />
    <C look={BRO} position={[0, 0, 2.4]} rotation={[0, Math.PI, 0]} pose={layer(m.kneel(), { rShoulder: [-1.2 + Math.sin(t * 4) * 0.2, 0, -0.1], neck: [0.35, 0, 0] })} expression="smile" blinkSeed={5} />
    {[[-1.2, 1.0], [0.4, 0.6], [1.6, 1.2]].map(([x, z], i) => (
      <Bowl key={i} position={[x, 0, z]} color={["#4cc9f0", "#ff8fab", "#ffd23f"][i]} />
    ))}
    <AnimalAt a={{ kind: "cat", pos: [-1.4, 0, 0.0], ry: 0.2, color: "#e39a4c" }} t={t} i={0} />
    <AnimalAt a={{ kind: "pup", pos: [0.5, 0, -0.6], ry: 0, color: "#c98a4b" }} t={t} i={1} />
    <AnimalAt a={{ kind: "bun", pos: [1.9, 0, 0.2], ry: -0.3, color: "#f4ede4" }} t={t} i={2} />
    <AnimalAt a={{ kind: "cat", pos: [-2.6, 0, 1.6], ry: 1.2, color: "#6b6b6b" }} t={t} i={3} />
    <Cam pos={[lerp(1.2, 2, t / 2.8), 4.2, -6.4]} look={[0.2, 1.6, 1.2]} fov={50} shake={shake} />
    <PostFX {...MAGIC} />
  </NightPark>
);

// 14 — "Because nobody else would." : close: he strokes a thin grey kitten on his lap
export const T14: React.FC<P> = ({ t, shake }) => (
  <NightPark t={t} lamps={0.7}>
    <C look={BRO} position={[0, 0, 2.2]} rotation={[0, 0.3, 0]} pose={layer(m.sit(), { root: [0, -1.9 * BRO.size, 0], rShoulder: [-0.9 + Math.sin(t * 3) * 0.15, 0, -0.1], lShoulder: [-0.7, 0, 0.2], neck: [0.4, 0, 0] })} expression="sad" blinkSeed={5} />
    <Cat position={[0.3, 0.9, 3.1]} rotation={[0, 0.6, 0]} t={t} color="#8a8a8a" smug={false} scale={0.5} />
    <Cam pos={[1.6, 2.4, 6.4]} look={[0.2, 1.5, 2.4]} fov={40} shake={shake} />
    <PostFX {...{ ...NIGHTP, warm: 0.15 }} />
  </NightPark>
);

// 15 — "And the ice cream man gave every animal a scoop." : the ice cream man leans out, cones for everyone
export const T15: React.FC<P> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 1.6, 2.1));
  return (
    <NightPark t={t}>
      <IceCreamTruck position={[2, 0, 10]} rotation={[0, Math.PI, 0]} t={t} lights={1} head={false} server={<C look={MAN} pose={layer(m.idle(t, 6), { rShoulder: [-1.6 + Math.sin(t * 6) * 0.2, 0, 0], lShoulder: [-1.6, 0, 0] })} expression="grin" blinkSeed={6} holdR={<IceCream position={[0, -0.3, 0.2]} scale={1.3} />} />} />
      {CROWD.slice(0, 7).map((a, i) => (
        <AnimalAt key={i} a={{ ...a, pos: [a.pos[0] * 1.1 + 1.4, 0, 6.6 - a.pos[2] * 0.6], ry: a.ry * 0.5 }} t={t} i={i} cone={k > 0.05 && i <= Math.floor(t * 3)} />
      ))}
      <C look={BRO} position={[-2.6, 0, 3.4]} rotation={[0, 0.6, 0]} pose={layer(m.idle(t, 5), t > 2 ? m.armsUp() : {})} expression="grin" blinkSeed={5} />
      <Cam pos={[-0.4, 4.4, -4.4]} look={[1.4, 3, 6.6]} fov={52} shake={shake} />
      <PostFX {...MAGIC} />
    </NightPark>
  );
};

// 16 — CTA : wide: the brothers sit on the curb with the animals, everyone licking ice cream under the twinkling truck
export const T16: React.FC<P> = ({ t, shake }) => (
  <NightPark t={t}>
    <IceCreamTruck position={[2, 0, 10]} rotation={[0, Math.PI, 0]} t={t} lights={1} head={false} />
    <C look={NARPJ} position={[-1.6, 0, 6.2]} rotation={[0, Math.PI, 0]} pose={layer(m.sit(), { root: [0, -1.9 * NARPJ.size, 0] }, m.holdItem())} expression="smile" blinkSeed={1} holdR={<IceCream position={[0, -0.3, 0.2]} scale={1.2} />} />
    <C look={BRO} position={[0.2, 0, 6.2]} rotation={[0, Math.PI, 0]} pose={layer(m.sit(), { root: [0, -1.9 * BRO.size, 0] }, m.holdItem())} expression="grin" blinkSeed={5} holdR={<IceCream position={[0, -0.3, 0.2]} scale={1.2} scoops={["#c7f9cc", "#ffb3c6"]} />} />
    {CROWD.slice(0, 8).map((a, i) => (
      <AnimalAt key={i} a={{ ...a, pos: [a.pos[0] * 1.3 - 0.6, 0, 7.4 - a.pos[2] * 0.4], ry: Math.PI + a.ry * 0.3 }} t={t} i={i} cone />
    ))}
    <Cam pos={[-0.6, lerp(5, 6.4, t / 2.2), lerp(-3, -5, t / 2.2)]} look={[0, 2.4, 6.4]} fov={52} shake={shake} />
    <PostFX {...MAGIC} />
  </NightPark>
);
