// "In this town, every house has a secret door… ours opened last night." — 17 shots.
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
import { PostFX, type PostProps } from "../../engine/PostFX";
import { CandyTown, ColorOrbs, RAINBOW } from "../../engine/props20";
import { CandyRain, GoldenKey, MagicDoor, NightKidRoom } from "../../engine/props21";
import type { TownShotProps as P } from "../../engine/townKit";

const NAR: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none", pants: "#3a86ff" };
const NARPJ: LookHD = { ...NAR, shirt: "#ffe680", pants: "#ffe680", sleeves: "long" };
const BROPJ: LookHD = { ...castHD.kid5, shirt: "#c8b6ff", sleeves: "long", pants: "#c8b6ff", hairColor: "#3b2416" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = { ...castHD.dadHome, shirt: "#80b918" };

const DAYP: PostProps = { bloom: 0.75, threshold: 0.9, warm: 0.25, sat: 0.5, contrast: 0.2, vignette: 0.38, exposure: 0.85 };
const NIGHTP: PostProps = { bloom: 1.0, threshold: 0.78, warm: -0.05, sat: 0.4, contrast: 0.2, vignette: 0.55, exposure: 0.95 };
const MAGIC: PostProps = { bloom: 1.15, threshold: 0.74, warm: 0.1, sat: 0.6, contrast: 0.16, vignette: 0.5, exposure: 0.95 };
const DAWN: PostProps = { bloom: 0.95, threshold: 0.8, warm: 0.45, sat: 0.45, contrast: 0.18, vignette: 0.5, exposure: 0.95 };

// house i=2 of CandyTown (x = -9), front wall at z = -10, foundation 0.8 high
const HD: V3 = [-30.5, 0.8, -9.85];
const STEP: V3 = [HD[0], 0, HD[2] + 2.4];
// kid room: magic door on the back wall
const RD: V3 = [1.0, 0, -8.9];

// 1 — "In this town, every house has a secret door." : candy street, a door outline shimmers on every house
export const D01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 2.6));
  return (
    <CandyTown>
      {[-48.5, -30.5, -12.5, 5.5, 23.5, 41.5].map((x, i) => (
        <MagicDoor key={i} position={[x, 0.8, -9.85]} t={t + i} glow={0.25 + 0.15 * Math.sin(t * 3 + i)} shafts={false} />
      ))}
      <Cam pos={[lerp(-14, -4, k), lerp(10, 5, k), lerp(26, 18, k)]} look={[lerp(-8, -11, k), 3.6, -10]} fov={50} shake={shake} />
      <PostFX {...DAYP} />
    </CandyTown>
  );
};

// 2 — "It only opens once. For one person." : the door swings open for one kid; rainbow light floods out
export const D02: React.FC<P> = ({ t, shake }) => {
  const o = ease.inOut(prog(t, 0.4, 1.6));
  return (
    <CandyTown fence={false}>
      <MagicDoor position={HD} t={t} glow={0.5 + o} open={o} />
      <C look={castHD.artKid} position={[STEP[0], 0, STEP[2] + 1.5 - o * 1.4]} rotation={[0, Math.PI, 0]} pose={o > 0.5 ? m.walk(t, 0.3) : m.idle(t, 3)} expression="grin" blinkSeed={3} />
      <Cam pos={[HD[0] + 4, 4.2, HD[2] + 15]} look={[HD[0], 3.2, HD[2]]} fov={44} shake={shake} />
      <PostFX {...MAGIC} />
    </CandyTown>
  );
};

// 3 — "Our neighbor's opened to a candy shop." : candy spills out of the open door in a rainbow glow
export const D03: React.FC<P> = ({ t, shake }) => (
  <CandyTown fence={false}>
    <MagicDoor position={HD} t={t} glow={1.2} open={1} color="#ff70c8" />
    <ColorOrbs at={[HD[0], 3, HD[2] + 1]} t={t} n={50} spread={1.6} rise={1.5} size={0.1} />
    <CandyRain t={t} kind="mixed" center={[HD[0], 0, HD[2] + 1.8]} hw={1.4} hd={1} top={5.5} n={36} size={0.7} />
    <C look={castHD.nerd} position={[STEP[0] + 2.2, 0, STEP[2] + 1.2]} rotation={[0, -0.6, 0]} pose={m.armsUp()} expression="grin" blinkSeed={4} />
    <Cam pos={[HD[0] + 3.5, 4.2, HD[2] + 14]} look={[HD[0] + 0.8, 3.2, HD[2]]} fov={44} shake={shake} />
    <PostFX {...MAGIC} />
  </CandyTown>
);

const Dumbbell: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position} rotation={[0, 0.4, Math.PI / 2]}>
    <mesh>
      <cylinderGeometry args={[0.08, 0.08, 1.6, 10]} />
      <meshStandardMaterial color="#9aa0a6" metalness={0.8} roughness={0.3} />
    </mesh>
    {[-0.7, 0.7].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.26, 16]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

// 4 — "My dad's opened to… the gym. He closed it." : grey gym light, a dumbbell; dad slams the door
export const D04: React.FC<P> = ({ t, shake }) => {
  const o = t < 1.5 ? ease.out(prog(t, 0.1, 0.6)) : 1 - ease.in(prog(t, 1.9, 2.2));
  return (
    <CandyTown fence={false}>
      <MagicDoor position={HD} t={t} glow={0.4 + o * 0.5} open={o} color="#b8c0c8" shafts={false} />
      {o > 0.3 && <Dumbbell position={[HD[0] + 0.2, 1.4, HD[2] + 0.2]} />}
      <C look={DAD} position={[STEP[0] + 2.4, 0, STEP[2] + 0.8]} rotation={[0, Math.PI - 0.3, 0]} pose={t > 1.8 ? layer(m.idle(t, 7), { rShoulder: [-1.4, 0, 0] }) : layer(m.idle(t, 7), m.holdOut())} expression={t > 1.6 ? "shock" : "grin"} blinkSeed={7} />
      <Cam pos={[HD[0] + 4.5, 4.2, HD[2] + 14]} look={[HD[0] + 1, 3.2, HD[2]]} fov={44} shake={shake} />
      <PostFX {...DAYP} />
    </CandyTown>
  );
};

// 5 — "Ours never opened. Not once." : the family stares at a blank wall in the dark living room
export const D05: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.6} moon={0.6} bed={false}>
    <C look={MOM} position={[-1.8, 0, -4.5]} rotation={[0, Math.PI - 0.15, 0]} pose={m.crossArms()} expression="sad" blinkSeed={2} />
    <C look={DAD} position={[2.2, 0, -4.2]} rotation={[0, Math.PI + 0.15, 0]} pose={layer(m.idle(t, 7), { neck: [0.2, 0, 0] })} expression="neutral" blinkSeed={7} />
    <C look={NAR} position={[0.3, 0, -3.2]} rotation={[0, Math.PI, 0]} pose={m.idle(t, 1)} expression="neutral" blinkSeed={1} />
    <Cam pos={[lerp(0, 0.6, t / 2.4), 4.8, 6]} look={[0.4, 4, -8]} fov={50} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 6 — "Until last night, when the whole house started to glow." : exterior, every window flashes rainbow
export const D06: React.FC<P> = ({ t, shake }) => {
  const on = t > 1.9;
  const c = RAINBOW[Math.floor(t * 6) % RAINBOW.length];
  return (
    <NightTown>
      <HouseHD position={[0, 0, -8]} wall="#e8e2f0" roof="#4a3a6b" lit garage={false} />
      {on &&
        [[-4.5, 7.6], [0, 7.6], [4.5, 7.6], [-4.5, 3.2]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -2.75]}>
            <planeGeometry args={[2.6, 2.6]} />
            <meshBasicMaterial color={new THREE.Color(RAINBOW[(Math.floor(t * 6) + i) % RAINBOW.length]).multiplyScalar(2.2)} toneMapped={false} />
          </mesh>
        ))}
      {on && <pointLight position={[0, 6, 0]} color={c} intensity={120} distance={30} decay={2} />}
      <Cam pos={[lerp(-2, 1, t / 2.9), lerp(4, 6, t / 2.9), lerp(20, 17, t / 2.9)]} look={[0, 6, -6]} fov={52} shake={shake} />
      <PostFX {...(on ? MAGIC : NIGHTP)} />
    </NightTown>
  );
};

// 7 — "A door appeared in my little brother's wall." : the door grows out of the wallpaper, the brother staring
export const D07: React.FC<P> = ({ t, shake }) => {
  const k = ease.outBack(prog(t, 0.3, 1.5));
  return (
    <NightKidRoom lamp={0.2} moon={0.5} quilt={["#c8b6ff", "#e7dfff"]}>
      <group position={RD} scale={[Math.max(0.01, k), Math.max(0.01, k), 1]}>
        <MagicDoor t={t} glow={0.4 + k * 0.4} shafts={false} />
      </group>
      <C look={BROPJ} position={[1.8, 0, -2.5]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 5), { neck: [-0.2, 0, 0] })} expression="shock" blinkSeed={5} />
      <Cam pos={[-1.5, 3.8, 7]} look={[1, 3, -7]} fov={52} shake={shake} />
      <PostFX {...MAGIC} />
    </NightKidRoom>
  );
};

// 8 — "Rainbow light came out of the cracks." : close on the frame, colour leaking around the edges
export const D08: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0.1} moon={0.4} quilt={["#c8b6ff", "#e7dfff"]}>
    <MagicDoor position={RD} t={t} glow={1.0 + Math.sin(t * 5) * 0.2} />
    <Cam pos={[RD[0] + lerp(2.6, 1.6, t / 1.8), 3.6, RD[2] + 4.5]} look={[RD[0], 3, RD[2]]} fov={46} shake={shake} />
    <PostFX {...MAGIC} />
  </NightKidRoom>
);

// 9 — "And my brother just… walked in." : the door opens, the brother steps into the light
export const D09: React.FC<P> = ({ t, shake }) => {
  const o = ease.inOut(prog(t, 0.2, 0.8));
  const z = lerp(-2.5, -9.4, ease.inOut(prog(t, 0.6, 2.1)));
  return (
    <NightKidRoom lamp={0.1} moon={0.4} quilt={["#c8b6ff", "#e7dfff"]}>
      <MagicDoor position={RD} t={t} glow={1 + o * 0.5} open={o} />
      <C look={BROPJ} position={[1.2, 0, z]} rotation={[0, Math.PI, 0]} pose={t > 0.6 ? m.walk(t, 0.35) : m.idle(t, 5)} expression="smile" blinkSeed={5} />
      <Cam pos={[0.2, 3.4, 6]} look={[1, 3, -8]} fov={50} shake={shake} />
      <PostFX {...MAGIC} />
    </NightKidRoom>
  );
};

// 10 — "The door shut behind him." : it slams, the room drops back into darkness
export const D10: React.FC<P> = ({ t, shake }) => {
  const o = 1 - ease.in(prog(t, 0.1, 0.35));
  return (
    <NightKidRoom lamp={0} moon={0.4} quilt={["#c8b6ff", "#e7dfff"]}>
      <MagicDoor position={RD} t={t} glow={0.25 + o} open={o} shafts={o > 0.1} />
      <Cam pos={[0.6, 3.6, 5]} look={[1, 3, -8]} fov={52} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

// 11 — "Mom knocked. Dad knocked. Nothing." : parents knock on the glowing outline
export const D11: React.FC<P> = ({ t, shake }) => {
  const knock = (a: number) => Math.max(0, Math.sin((t - a) * 16)) * (t > a && t < a + 0.6 ? 1 : 0);
  return (
    <NightKidRoom lamp={0.3} moon={0.4} quilt={["#c8b6ff", "#e7dfff"]}>
      <MagicDoor position={RD} t={t} glow={0.25} shafts={false} />
      <C look={MOM} position={[RD[0] - 1.2, 0, RD[2] + 2.6]} rotation={[0, Math.PI + 0.2, 0]} pose={layer(m.idle(t, 2), { rShoulder: [-1.7 - knock(0.1) * 0.4, 0, 0] })} expression="sad" blinkSeed={2} />
      <C look={DAD} position={[RD[0] + 1.8, 0, RD[2] + 2.9]} rotation={[0, Math.PI - 0.2, 0]} pose={layer(m.idle(t, 7), { lShoulder: [-1.7 - knock(0.6) * 0.4, 0, 0] })} expression="shock" blinkSeed={7} />
      <Cam pos={[RD[0] + 0.4, 4.6, RD[2] + 10]} look={[RD[0] + 0.3, 3.6, RD[2]]} fov={48} shake={shake} />
      <PostFX {...NIGHTP} />
    </NightKidRoom>
  );
};

const sitWall = (t: number) => layer(m.sit(), { root: [0, -1.55, 0], neck: [0.2 + Math.sin(t * 0.8) * 0.1, 0, 0], lShoulder: [-0.5, 0, 0.2], rShoulder: [-0.5, 0, -0.2] });
// 12 — "I waited all night next to the wall." : narrator sits by the outline; moonlight crawls, the night passes
export const D12: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={lerp(0.6, 0.15, t / 2)} quilt={["#c8b6ff", "#e7dfff"]}>
    <MagicDoor position={RD} t={t} glow={0.2} shafts={false} />
    <C look={NARPJ} position={[RD[0] - 2.6, 0, RD[2] + 1.4]} rotation={[0, 0.3, 0]} pose={sitWall(t)} expression={t > 1.2 ? "sleep" : "sad"} blinkSeed={1} />
    <Cam pos={[RD[0] + lerp(2, 1, t / 2), 3.2, RD[2] + 7]} look={[RD[0] - 1.4, 2.6, RD[2]]} fov={48} shake={shake} />
    <PostFX {...NIGHTP} />
  </NightKidRoom>
);

// 13 — "In the morning, the door opened again." : warm dawn light, the door swings open
export const D13: React.FC<P> = ({ t, shake }) => {
  const o = ease.inOut(prog(t, 0.6, 1.6));
  return (
    <NightKidRoom lamp={0} moon={0.1} quilt={["#c8b6ff", "#e7dfff"]}>
      <directionalLight position={[10, 6, -2]} intensity={1.6} color="#ffb47a" />
      <hemisphereLight args={["#ffd6b0", "#3a2a40", 0.5]} />
      <MagicDoor position={RD} t={t} glow={0.3 + o * 0.5} open={o} />
      <C look={NARPJ} position={[RD[0] - 2.6, 0, RD[2] + 1.4]} rotation={[0, 0.3 + o * 0.5, 0]} pose={sitWall(t)} expression={o > 0.2 ? "shock" : "sleep"} blinkSeed={1} />
      <Cam pos={[RD[0] + 1.2, 3.4, RD[2] + 7.5]} look={[RD[0] - 0.4, 2.8, RD[2]]} fov={50} shake={shake} />
      <PostFX {...DAWN} />
    </NightKidRoom>
  );
};

// 14 — "My brother walked out, smiling." : the brother steps out of the rainbow light
export const D14: React.FC<P> = ({ t, shake }) => {
  const z = lerp(-9.6, -5.6, ease.out(prog(t, 0, 1.6)));
  return (
    <NightKidRoom lamp={0} moon={0.1} quilt={["#c8b6ff", "#e7dfff"]}>
      <directionalLight position={[10, 6, -2]} intensity={1.6} color="#ffb47a" />
      <hemisphereLight args={["#ffd6b0", "#3a2a40", 0.5]} />
      <MagicDoor position={RD} t={t} glow={0.7} open={1} />
      <C look={BROPJ} position={[1.0, 0, z]} rotation={[0, 0, 0]} pose={t < 1.6 ? m.walk(t, 0.35) : m.idle(t, 5)} expression="grin" blinkSeed={5} />
      <Cam pos={[0.6, 2.8, 2]} look={[1, 2.4, -7]} fov={50} shake={shake} />
      <PostFX {...DAWN} />
    </NightKidRoom>
  );
};

// 15 — "And in his hand… was a golden key." : he holds out a glowing golden key
export const D15: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.1} quilt={["#c8b6ff", "#e7dfff"]}>
    <directionalLight position={[10, 6, -2]} intensity={1.6} color="#ffb47a" />
    <hemisphereLight args={["#ffd6b0", "#3a2a40", 0.5]} />
    <MagicDoor position={RD} t={t} glow={0.6} open={1} />
    <C look={BROPJ} position={[1.0, 0, -5.6]} rotation={[0, 0, 0]} pose={layer(m.idle(t, 5), m.holdOut())} expression="smile" blinkSeed={5} />
    <GoldenKey position={[1.0, 1.55 + Math.sin(t * 2) * 0.05, -4.3]} rotation={[0, Math.sin(t) * 0.3, 0.2]} glow={t > 1.15 ? 1.2 : 0.6} scale={0.8} />
    <Cam pos={[1.0, 3.0, lerp(-0.6, -1.4, t / 2.4)]} look={[1.0, 2.1, -5]} fov={46} shake={shake} />
    <PostFX {...DAWN} />
  </NightKidRoom>
);

// 16 — "With my name on it." : macro on the tag: LEO
export const D16: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.1} quilt={["#c8b6ff", "#e7dfff"]}>
    <directionalLight position={[10, 6, -2]} intensity={1.6} color="#ffb47a" />
    <hemisphereLight args={["#ffd6b0", "#3a2a40", 0.8]} />
    <MagicDoor position={RD} t={t} glow={0.6} open={1} shafts={false} />
    <GoldenKey position={[1.0, 2.0, -4.3]} rotation={[0, 0, 0.2]} glow={1} scale={0.8} tag="LEO" />
    <Cam pos={[1.4, 2.5, lerp(-2.4, -2.9, t / 2)]} look={[1.4, 2.4, -4.3]} fov={40} shake={shake} />
    <PostFX {...DAWN} />
  </NightKidRoom>
);

// 17 — CTA : the narrator holding the key, facing the open rainbow door
export const D17: React.FC<P> = ({ t, shake }) => (
  <NightKidRoom lamp={0} moon={0.1} quilt={["#c8b6ff", "#e7dfff"]}>
    <directionalLight position={[10, 6, -2]} intensity={1.6} color="#ffb47a" />
    <MagicDoor position={RD} t={t} glow={1.3} open={1} />
    <C look={NARPJ} position={[1.0, 0, -4.2]} rotation={[0, Math.PI, 0]} pose={layer(m.idle(t, 1), m.holdItem())} expression="neutral" blinkSeed={1} holdR={<GoldenKey scale={0.5} glow={1} />} />
    <Cam pos={[0.4, lerp(4, 5, t / 1.6), 6]} look={[1, 3.6, -8]} fov={50} shake={shake} />
    <PostFX {...MAGIC} />
  </NightKidRoom>
);
