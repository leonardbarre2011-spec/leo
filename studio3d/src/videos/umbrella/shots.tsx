// "In this world, your umbrella only opens if someone loves you." — 14 shots, wet mirror street.
import React from "react";
import type { V3 } from "../../engine/Character";
import { CharacterHD as C, headTopHD, type LookHD } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { clamp, ease, lerp, prog } from "../../engine/anim";
import { layer, m } from "../../engine/motion";
import { Cam } from "../../engine/Stage";
import { Facade } from "../../engine/props";
import { brickTex } from "../../engine/textures";
import { HeartBurst } from "../../engine/props11";
import { PostFX, type PostProps } from "../../engine/PostFX";
import { Puppy } from "../../engine/props25";
import { Pops, RainStreet, uHand, Umbrella, UMB_POSE } from "../../engine/props26";
import type { TownShotProps as P } from "../../engine/townKit";

type Pose = ReturnType<typeof m.idle>;
type Expr = "smile" | "neutral" | "grin" | "love" | "smug" | "shock" | "sad";
const MAX: LookHD = { ...castHD.leo, shirt: "#ffd23f", decal: "none" };
const NEW: LookHD = { ...castHD.nerd, shirt: "#8d99ae", tie: undefined, hairColor: "#2b1a10" };
const MOM: LookHD = { ...castHD.mom, shirt: "#ff8fab" };
const DAD: LookHD = castHD.dadHome;
const WALKERS: LookHD[] = [castHD.teacher, castHD.classmate, castHD.grandma, castHD.artKid, castHD.promGirl, castHD.reporter];
const WCOL = ["#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c", "#ff70c8", "#3a86ff"];
const RED = "#ff4d6d";
const BLUE = "#4cc9f0";

const RAIN: PostProps = { bloom: 0.85, threshold: 0.78, warm: -0.05, sat: 0.28, contrast: 0.18, vignette: 0.5, exposure: 0.98 };
const SAD: PostProps = { bloom: 0.8, threshold: 0.8, warm: -0.18, sat: 0.12, contrast: 0.2, vignette: 0.62, exposure: 0.92 };
const LOVE: PostProps = { bloom: 1.0, threshold: 0.72, warm: 0.28, sat: 0.55, contrast: 0.16, vignette: 0.45, exposure: 0.98 };
const SUNNY: PostProps = { bloom: 0.75, threshold: 0.85, warm: 0.18, sat: 0.5, contrast: 0.14, vignette: 0.38, exposure: 0.95 };

/** A character holding an umbrella up in the right hand (attached to the hand, counter-rotated upright). */
const Holder: React.FC<{ t: number; look: LookHD; p: V3; ry: number; open?: number; color: string; glow?: number; pose?: Pose; expr?: Expr; mouth?: number; seed?: number; walk?: boolean; lean?: number }> = ({
  t,
  look,
  p,
  ry,
  open = 1,
  color,
  glow = 0,
  pose,
  expr = "smile",
  mouth = 0,
  seed = 1,
  walk = false,
  lean = 0,
}) => {
  const base = pose ?? (walk ? m.walk(t + seed * 0.3, 0.8) : m.idle(t, seed));
  const umb = (
    <group rotation={[-UMB_POSE.rShoulder[0], 0, 0]}>
      <group rotation={[lean, 0, 0]}>
        <Umbrella t={t + seed} scale={1.05} open={open} color={color} glow={glow} />
      </group>
    </group>
  );
  return <C look={look} position={p} rotation={[0, ry, 0]} pose={layer(base, { rShoulder: UMB_POSE.rShoulder, neck: UMB_POSE.neck })} expression={expr} mouth={mouth} blinkSeed={seed} holdR={umb} />;
};

/** Water dripping off a soaked head. */
const Drips: React.FC<{ t: number; look: LookHD; p: V3 }> = ({ t, look, p }) => {
  const top = headTopHD(look);
  return (
    <group position={p}>
      {Array.from({ length: 7 }).map((_, i) => {
        const ph = (t * 1.4 + i * 0.37) % 1;
        const a = i * 2.1;
        const r = 0.45 * look.size * 1.3;
        return (
          <mesh key={i} position={[Math.cos(a) * r, top - 0.3 - ph * top * 0.9, Math.sin(a) * r + 0.2]} scale={[1, 1.7, 1]}>
            <sphereGeometry args={[0.045, 6, 5]} />
            <meshPhysicalMaterial color="#d6e8ff" transparent opacity={0.8 * (1 - ph)} roughness={0} />
          </mesh>
        );
      })}
    </group>
  );
};

const School: React.FC = () => <Facade w={34} h={14} map={brickTex("#b5523b", [6, 3])} windows={[5, 2]} sign={{ text: "MAPLEWOOD SCHOOL", bg: "#1f4e8c", fg: "#ffffff" }} position={[0, 0, -3.6]} door="#2d4f7a" />;

/* ============================== 1 — RULE ============================== */
// "In this world, your umbrella only opens if someone loves you." : rainy street, a parade of bright umbrellas
export const S01: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 3.8));
  return (
    <RainStreet t={t} rc={[0, 0, 4]}>
      {WALKERS.map((look, i) => {
        const dir = i % 2 ? -1 : 1;
        const p: V3 = [[-4.5, -1.5, 1.5, 4.5, -6.5, 6.0][i] + dir * t * 0.7, 0, [1.0, 6.2, -1.2, 4.6, -3.0, 0.2][i]];
        return <Holder key={i} t={t} look={look} p={p} ry={(dir * Math.PI) / 2} color={WCOL[i]} glow={0.35} walk seed={i + 2} />;
      })}
      <Cam pos={[lerp(-1.2, 0.8, k), lerp(4.6, 4.2, k), lerp(18, 15.5, k)]} look={[0, 3.4, 2]} fov={50} shake={shake} />
      <PostFX {...RAIN} />
    </RainStreet>
  );
};

/* ============================== 2 — MOM ============================== */
const MP: V3 = [0.4, 0, 2];
const MXP: V3 = [-1.6, 0, 2.2];
// "Mine opens because of my mom." : mom kisses Max's head — his red umbrella pops open, glowing
export const S02: React.FC<P> = ({ t, shake }) => {
  const pop = 0.9;
  const o = ease.outBack(clamp((t - pop) / 0.35));
  return (
    <RainStreet t={t} rc={[0, 0, 2]}>
      <Holder t={t} look={MOM} p={MP} ry={-0.9} color="#ff70c8" glow={0.5} expr="love" seed={3} pose={layer(m.idle(t, 3), { torso: [t < pop + 0.2 ? 0.35 : 0.1, 0, 0], neck: [0.3, 0, 0] })} />
      <Holder t={t} look={MAX} p={MXP} ry={0.6} open={o} color={RED} glow={o * 0.9} expr={t > pop ? "grin" : "smile"} seed={1} />
      <HeartBurst t={t - pop} position={[MXP[0], headTopHD(MAX) + 1.6, MXP[2]]} n={10} size={0.8} />
      <Pops t={t - pop} at={[MXP[0] - 0.6, headTopHD(MAX) + 2.2, MXP[2] + 0.6]} color="#ffb3c6" />
      <Cam pos={[2.6, 5.0, 11.5]} look={[-0.5, 4.3, 2]} fov={46} shake={shake} />
      <PostFX {...LOVE} />
    </RainStreet>
  );
};

/* ============================== 3–4 — DAD + DOG ============================== */
const DP: V3 = [0, 0, 2];
// "My dad's?" : dad, soaked, umbrella folded shut, pressing the button. Nothing.
export const S03: React.FC<P> = ({ t, shake }) => (
  <RainStreet t={t} rc={[0, 0, 2]}>
    <Holder t={t} look={DAD} p={DP} ry={0.15} open={0.04 + Math.max(0, Math.sin(t * 9)) * 0.06} color="#2d6a4f" expr="sad" seed={4} />
    <Drips t={t} look={DAD} p={DP} />
    <Cam pos={[0.9, 5.4, 8.2]} look={[0.2, 4.9, 2]} fov={44} shake={shake} />
    <PostFX {...SAD} />
  </RainStreet>
);

// "It only opens when the dog is next to him." : the dog trots in — POP. The dog walks off — flop. (fahhh)
export const S04: React.FC<P> = ({ t, shake }) => {
  const dogX = t < 0.8 ? lerp(-7, -1.6, ease.out(clamp(t / 0.8))) : t < 1.5 ? -1.6 : lerp(-1.6, 6, ease.in(clamp((t - 1.5) / 0.9)));
  const near = Math.abs(dogX + 1.6) < 1.2 ? 1 : 0;
  const o = t < 0.75 ? 0.04 : t < 1.75 ? ease.outBack(clamp((t - 0.75) / 0.3)) : 1 - ease.in(clamp((t - 1.75) / 0.25));
  return (
    <RainStreet t={t} rc={[0, 0, 2]}>
      <Holder t={t} look={DAD} p={DP} ry={0.15} open={o} color="#2d6a4f" glow={o * 0.6 * near} expr={o > 0.5 ? "grin" : t > 1.9 ? "shock" : "sad"} seed={4} />
      {o < 0.5 && <Drips t={t} look={DAD} p={DP} />}
      <Puppy position={[dogX, 0, 3.4]} rotation={[0, t < 1.9 ? Math.PI / 2 : Math.PI / 2, 0]} t={t} scale={0.9} wag={1} color="#c98a4b" jump={0} />
      {t > 0.75 && t < 1.7 && <HeartBurst t={t - 0.75} position={[DP[0], headTopHD(DAD) + 2.2, DP[2]]} n={8} size={0.7} />}
      <Cam pos={[1.0, 5.2, 13.5]} look={[0, 4.3, 2.4]} fov={48} shake={shake} />
      <PostFX {...RAIN} />
    </RainStreet>
  );
};

/* ============================== 5–7 — NEW KID ============================== */
const NP: V3 = [0.6, 0, 2.4];
// "But the new kid at my school…" : school lets out in the rain — umbrellas everywhere, one boy without
export const S05: React.FC<P> = ({ t, shake }) => {
  const k = ease.inOut(prog(t, 0, 1.6));
  return (
    <RainStreet t={t} rc={[0, 0, 3]}>
      <School />
      {WALKERS.slice(1).map((look, i) => {
        const p: V3 = [[-5, 4.6, -3.4, 5.6, -7][i], 0, [3.6, 1.2, 6.4, 5.0, 1.6][i] + t * 0.6];
        return <Holder key={i} t={t} look={look} p={p} ry={[0.3, -0.4, 0.1, -0.2, 0.5][i]} color={WCOL[i + 1]} glow={0.3} walk seed={i + 3} />;
      })}
      <Holder t={t} look={NEW} p={NP} ry={0} open={0.03} color={BLUE} expr="sad" seed={7} />
      <Drips t={t} look={NEW} p={NP} />
      <Cam pos={[lerp(0.2, 0.6, k), lerp(6, 4.4, k), lerp(17, 11, k)]} look={[0.6, 3.2, 2.4]} fov={46} shake={shake} />
      <PostFX {...RAIN} />
    </RainStreet>
  );
};

// "…his umbrella never opens." : close on his hands — he pushes the button again and again. Nothing.
export const S06: React.FC<P> = ({ t, shake }) => {
  const press = Math.max(0, Math.sin(t * 7));
  return (
    <RainStreet t={t} rc={[0, 0, 2]}>
      <Holder t={t} look={NEW} p={NP} ry={0} open={0.03 + press * 0.05} color={BLUE} expr="sad" seed={7} pose={layer(m.idle(t, 7), { neck: [-0.35, 0, 0] })} />
      <Drips t={t} look={NEW} p={NP} />
      <Cam pos={[NP[0] - 1.6, 4.4, NP[2] + 4.2]} look={[NP[0] - 0.6, 4.3, NP[2]]} fov={40} shake={shake} />
      <PostFX {...SAD} />
    </RainStreet>
  );
};

// "Every day, he walks home in the rain. Alone." : high wide — him alone on the shining wet street
export const S07: React.FC<P> = ({ t, shake }) => {
  const p: V3 = [lerp(-3, 1.5, t / 2.7), 0, 5.6];
  return (
    <RainStreet t={t} rc={[p[0], 0, 5]}>
      <Holder t={t} look={NEW} p={p} ry={Math.PI / 2} open={0.03} color={BLUE} expr="sad" seed={7} walk />
      <Drips t={t} look={NEW} p={p} />
      <Cam pos={[p[0] + 3, 9.5, 17]} look={[p[0], 2.0, 5]} fov={46} shake={shake} />
      <PostFX {...SAD} />
    </RainStreet>
  );
};

/* ============================== 8–11 — TOGETHER ============================== */
const WK: V3 = [0.4, 0, 3.6];
// "Today, I walked over…" : Max walks toward him with his red umbrella
export const S08: React.FC<P> = ({ t, shake }) => {
  const mp: V3 = [lerp(-6, -1.4, ease.out(clamp(t / 1.4))), 0, 3.8];
  return (
    <RainStreet t={t} rc={[0, 0, 3]}>
      <Holder t={t} look={NEW} p={WK} ry={-0.5} open={0.03} color={BLUE} expr="sad" seed={7} />
      <Drips t={t} look={NEW} p={WK} />
      <Holder t={t} look={MAX} p={mp} ry={t < 1.3 ? Math.PI / 2 : 1.0} color={RED} glow={0.8} expr="smile" seed={1} walk={t < 1.3} />
      <Cam pos={[-1.6, 4.6, 13]} look={[-1.2, 4.0, 3.6]} fov={46} shake={shake} />
      <PostFX {...RAIN} />
    </RainStreet>
  );
};

// "…and held my umbrella over his head." : two-shot — the red umbrella moves over both; he looks up
export const S09: React.FC<P> = ({ t, shake }) => {
  const mp: V3 = [-1.0, 0, 3.7];
  const reach = ease.inOut(clamp(t / 0.6));
  return (
    <RainStreet t={t} rc={[0, 0, 3]}>
      <Holder t={t} look={MAX} p={mp} ry={1.15} color={RED} glow={0.9} expr="smile" seed={1} lean={0.45 * reach} />
      <Holder t={t} look={NEW} p={WK} ry={-0.6} open={0.03} color={BLUE} expr={t > 0.6 ? "shock" : "sad"} seed={7} pose={layer(m.idle(t, 7), { neck: [t > 0.6 ? -0.45 : 0.1, 0, 0] })} />
      <Cam pos={[0.3, 4.9, 10.5]} look={[-0.2, 4.4, 3.6]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </RainStreet>
  );
};

// "Then his umbrella went… click." : extreme close on his folded umbrella — it trembles… CLICK, it bursts open, glowing
export const S10: React.FC<P> = ({ t, shake }) => {
  const click = 1.25;
  const o = t < click ? 0.03 + Math.sin(t * 40) * 0.012 * clamp(t / click) : ease.outBack(clamp((t - click) / 0.35));
  const h = uHand(WK, -0.6, NEW.size);
  const z = ease.out(clamp((t - click) / 0.5));
  return (
    <RainStreet t={t} rc={[0, 0, 3]}>
      <Holder t={t} look={NEW} p={WK} ry={-0.6} open={o} color={BLUE} glow={t > click ? 1.2 : 0} expr={t > click ? "grin" : "shock"} seed={7} pose={layer(m.idle(t, 7), { neck: [-0.45, 0, 0] })} />
      <Pops t={t - click} at={[h[0], h[1] + 1.6, h[2]]} color="#bdf2ff" n={18} r={2.2} />
      <Cam pos={[h[0] + lerp(0.9, 2.2, z), h[1] + lerp(0.3, 0.8, z), h[2] + lerp(2.6, 6.2, z)]} look={[h[0] - 0.3, h[1] + lerp(0.6, 0.4, z), h[2] - 0.4]} fov={46} shake={shake} />
      <PostFX {...(t > click ? LOVE : SAD)} />
    </RainStreet>
  );
};

// "It opened. For the first time ever." : his face lit cyan-gold from below his own glowing umbrella, tears + smile
export const S11: React.FC<P> = ({ t, shake }) => {
  const a = lerp(-0.5, 0.35, ease.inOut(prog(t, 0, 2.1)));
  return (
    <RainStreet t={t} rc={[0, 0, 3]}>
      <Holder t={t} look={NEW} p={WK} ry={-0.2} color={BLUE} glow={1.1} expr="grin" seed={7} pose={layer(m.idle(t, 7), { neck: [-0.3, 0, 0] })} />
      <HeartBurst t={t} position={[WK[0], headTopHD(NEW) + 2.4, WK[2]]} n={12} size={0.8} color="#7fe3ff" />
      <Cam pos={[WK[0] + Math.sin(a) * 6.2, 4.8, WK[2] + Math.cos(a) * 6.2]} look={[WK[0], 4.3, WK[2]]} fov={44} shake={shake} />
      <PostFX {...LOVE} />
    </RainStreet>
  );
};

// "Now we walk home together." : back view, two glowing umbrellas walking down the shining street
export const S12: React.FC<P> = ({ t, shake }) => {
  const z = 4.5 - t * 1.4;
  return (
    <RainStreet t={t} rc={[0, 0, z]}>
      <Holder t={t} look={MAX} p={[-1.0, 0, z]} ry={Math.PI} color={RED} glow={0.9} walk seed={1} />
      <Holder t={t} look={NEW} p={[1.0, 0, z]} ry={Math.PI} color={BLUE} glow={0.9} walk seed={7} />
      <Cam pos={[0.4, 4.6, z + 9]} look={[0, 3.6, z - 4]} fov={46} shake={shake} />
      <PostFX {...LOVE} />
    </RainStreet>
  );
};

// "Even when it's sunny." : blazing sun, dry street — both still under open umbrellas, grinning
export const S13: React.FC<P> = ({ t, shake }) => (
  <RainStreet t={t} rain={0} sun={1} reflect={false}>
    <Holder t={t} look={MAX} p={[-1.1, 0, 3]} ry={0.3} color={RED} glow={0.4} expr="grin" seed={1} />
    <Holder t={t} look={NEW} p={[1.1, 0, 3]} ry={-0.3} color={BLUE} glow={0.4} expr="grin" seed={7} />
    <C look={castHD.teacher} position={[5.5, 0, 0.5]} rotation={[0, -0.6, 0]} pose={m.idle(t, 5)} expression="shock" blinkSeed={5} />
    <Cam pos={[lerp(0.6, 0.2, t), 4.6, lerp(12.5, 11.4, t)]} look={[0.4, 4.0, 2.4]} fov={46} shake={shake} />
    <PostFX {...SUNNY} />
  </RainStreet>
);

// "Comment who opens YOUR umbrella." : both face camera, twirling the umbrellas
export const S14: React.FC<P> = ({ t, shake }) => (
  <RainStreet t={t} rc={[0, 0, 3]}>
    <Holder t={t} look={MAX} p={[-1.15, 0, 3]} ry={0.15} color={RED} glow={0.9} expr="grin" seed={1} />
    <Holder t={t} look={NEW} p={[1.15, 0, 3]} ry={-0.15} color={BLUE} glow={0.9} expr="grin" seed={7} />
    <Cam pos={[0, 4.6, 13.5]} look={[0, 3.5, 2]} fov={48} shake={shake} />
    <PostFX {...LOVE} />
  </RainStreet>
);
