// Props for "My son can talk to animals… they all snitch": cat, parrot (+ perch), pigeon,
// squirrel, sandwich + plate, park bench, smartphone with a video, bread.
// All animals face +z; `talk` 0..1 opens the mouth / beak; `t` drives idle motion.
import React from "react";
import { RoundedBox } from "@react-three/drei";
import type { V3 } from "./Character";
import { makeTexture, rng, woodTex } from "./textures";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const RB: React.FC<G & { size: V3; r?: number; children: React.ReactNode }> = ({ size, r, children, ...g }) => (
  <RoundedBox args={size} radius={Math.min(r ?? 0.08, Math.min(...size) / 2.01)} smoothness={3} castShadow receiveShadow {...g}>
    {children}
  </RoundedBox>
);
const std = (color: string, rough = 0.6, metal = 0, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} {...extra} />;
const furMat = (c: string, sheen = "#ffffff") => <meshPhysicalMaterial color={c} roughness={0.75} sheen={0.7} sheenColor={sheen} sheenRoughness={0.5} />;

/** glossy cartoon eye with catch-light; `slit` for cats */
const Eye: React.FC<{ position: V3; r?: number; iris?: string; slit?: boolean; lid?: number }> = ({ position, r = 0.1, iris = "#1a1110", slit, lid = 0 }) => (
  <group position={position}>
    <mesh>
      <sphereGeometry args={[r, 16, 12]} />
      <meshPhysicalMaterial color={slit ? iris : "#120c08"} roughness={0.05} clearcoat={1} />
    </mesh>
    {slit && (
      <mesh position={[0, 0, r * 0.92]} scale={[0.25, 1, 0.2]}>
        <sphereGeometry args={[r * 0.8, 10, 8]} />
        <meshBasicMaterial color="#0b0b0b" />
      </mesh>
    )}
    <mesh position={[r * 0.35, r * 0.4, r * 0.85]}>
      <sphereGeometry args={[r * 0.25, 8, 6]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
    {lid > 0 && (
      <mesh position={[0, r * (1 - lid), 0]} scale={[1.08, lid, 1.08]}>
        <sphereGeometry args={[r * 1.02, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8a8a8a" roughness={0.8} />
      </mesh>
    )}
  </group>
);

/* ------------------------------ cat ------------------------------ */

const tabbyTex = (base: string) =>
  makeTexture(`tabby-${base}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(60,30,10,0.45)";
    ctx.lineWidth = 12;
    for (let x = 10; x < w; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + 18, h / 2, x - 6, h);
      ctx.stroke();
    }
  });

/** Sitting tabby cat, ~1.4 tall. paw: raise right paw (0..1); fingers: show "two" with the paw. */
export const Cat: React.FC<G & { t?: number; talk?: number; color?: string; paw?: number; smug?: boolean }> = ({ t = 0, talk = 0, color = "#e39a4c", paw = 0, smug = true, ...g }) => {
  const tex = tabbyTex(color);
  const fur = <meshPhysicalMaterial color="#ffffff" map={tex} roughness={0.75} sheen={0.7} sheenColor="#fff0dd" sheenRoughness={0.5} />;
  const cream = furMat("#fbeedd");
  return (
    <group {...g}>
      {/* body (sitting) */}
      <RB size={[0.9, 0.95, 1.0]} position={[0, 0.5, -0.1]} r={0.4}>
        {fur}
      </RB>
      <RB size={[0.6, 0.7, 0.3]} position={[0, 0.55, 0.32]} r={0.25}>
        {cream}
      </RB>
      {/* front legs */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.22, 0.5, 0.3]} rotation={[s > 0 ? -paw * 2.2 : 0, 0, 0]}>
          <RB size={[0.2, 0.55, 0.2]} position={[0, -0.24, 0]} r={0.09}>
            {fur}
          </RB>
          <RB size={[0.24, 0.12, 0.28]} position={[0, -0.5, 0.05]} r={0.05}>
            {cream}
          </RB>
        </group>
      ))}
      {/* tail */}
      <group position={[0, 0.2, -0.6]} rotation={[0.3, Math.sin(t * 2.4) * 0.5, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i * 0.6) * 0.15, 0.1 + i * 0.18, -0.08 * i]}>
            <sphereGeometry args={[0.1 - i * 0.008, 10, 8]} />
            {fur}
          </mesh>
        ))}
      </group>
      {/* head */}
      <group position={[0, 1.2, 0.12]} rotation={[-talk * 0.12 + Math.sin(t * 2) * 0.04, Math.sin(t * 1.3) * 0.15, smug ? 0.12 : 0]}>
        <RB size={[0.75, 0.6, 0.62]} r={0.26}>
          {fur}
        </RB>
        <RB size={[0.36, 0.22, 0.2]} position={[0, -0.13, 0.3]} r={0.09}>
          {cream}
        </RB>
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.24, 0.32, 0]} rotation={[0, 0, -s * 0.25]}>
            <mesh>
              <coneGeometry args={[0.13, 0.3, 4]} />
              {fur}
            </mesh>
            <mesh position={[0, -0.02, 0.05]} scale={[0.6, 0.7, 0.4]}>
              <coneGeometry args={[0.13, 0.3, 4]} />
              {std("#f2a3a8", 0.6)}
            </mesh>
          </group>
        ))}
        <Eye position={[-0.16, 0.06, 0.29]} r={0.085} iris="#8bc34a" slit lid={smug ? 0.45 : 0} />
        <Eye position={[0.16, 0.06, 0.29]} r={0.085} iris="#8bc34a" slit lid={smug ? 0.45 : 0} />
        <mesh position={[0, -0.06, 0.4]} scale={[1.2, 0.8, 0.8]}>
          <sphereGeometry args={[0.04, 8, 6]} />
          {std("#e07a8a", 0.4)}
        </mesh>
        {talk > 0.02 && (
          <mesh position={[0, -0.2, 0.38]} scale={[1, Math.max(0.1, talk), 0.6]}>
            <sphereGeometry args={[0.08, 10, 8]} />
            {std("#5a1820", 0.6)}
          </mesh>
        )}
        {/* whiskers */}
        {[-1, 1].map((s) =>
          [0, 1, 2].map((i) => (
            <mesh key={`${s}${i}`} position={[s * 0.28, -0.12 + i * 0.04, 0.36]} rotation={[0, 0, s * (0.15 - i * 0.12) + Math.PI / 2]}>
              <cylinderGeometry args={[0.005, 0.005, 0.42, 4]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
};

/* ------------------------------ parrot ------------------------------ */

/** Macaw on its own, ~1.4 tall. flap 0..1 opens wings; talk opens the beak. */
export const Parrot: React.FC<G & { t?: number; talk?: number; flap?: number }> = ({ t = 0, talk = 0, flap = 0, ...g }) => {
  const red = <meshPhysicalMaterial color="#e0262b" roughness={0.45} sheen={0.6} sheenColor="#ff9a8a" />;
  const bob = Math.sin(t * 10) * 0.04 * (talk > 0.1 ? 1 : 0.3);
  return (
    <group {...g}>
      <group position={[0, bob, 0]}>
        {/* body */}
        <mesh position={[0, 0.55, 0]} scale={[0.85, 1.25, 0.85]} castShadow>
          <sphereGeometry args={[0.3, 18, 14]} />
          {red}
        </mesh>
        {/* wings */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.24, 0.72, -0.02]} rotation={[0.15, 0, s * (0.15 + flap * (1.1 + Math.sin(t * 30) * 0.5))]}>
            <RB size={[0.12, 0.62, 0.4]} position={[s * 0.02, -0.26, 0]} r={0.05}>
              {std("#1f6fd1", 0.45)}
            </RB>
            <RB size={[0.13, 0.24, 0.42]} position={[s * 0.02, -0.02, 0.01]} r={0.05}>
              {std("#ffd23f", 0.45)}
            </RB>
          </group>
        ))}
        {/* tail */}
        <RB size={[0.16, 0.8, 0.08]} position={[0, 0.0, -0.22]} rotation={[0.35, 0, 0]} r={0.04}>
          {std("#1f6fd1", 0.45)}
        </RB>
        {/* head */}
        <group position={[0, 1.02, 0.05]} rotation={[-talk * 0.25, Math.sin(t * 3) * 0.3, Math.sin(t * 2) * 0.15]}>
          <mesh scale={[0.9, 0.95, 0.95]}>
            <sphereGeometry args={[0.24, 18, 14]} />
            {red}
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.13, 0.02, 0.15]} scale={[0.8, 0.7, 0.3]}>
                <sphereGeometry args={[0.11, 12, 10]} />
                {std("#ffffff", 0.5)}
              </mesh>
              <Eye position={[s * 0.14, 0.04, 0.17]} r={0.045} />
            </group>
          ))}
          {/* beak: upper hook + lower jaw */}
          <mesh position={[0, -0.02, 0.24]} rotation={[0.9, 0, 0]} scale={[0.8, 1.2, 1]}>
            <coneGeometry args={[0.09, 0.26, 12]} />
            {std("#2b2b2b", 0.3)}
          </mesh>
          <mesh position={[0, -0.1 - talk * 0.06, 0.2]} rotation={[-0.4 - talk * 0.6, 0, 0]} scale={[0.75, 0.5, 1]}>
            <coneGeometry args={[0.07, 0.18, 10]} />
            {std("#1b1b1b", 0.3)}
          </mesh>
        </group>
        {/* feet */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.1, 0.12, 0.05]}>
            <boxGeometry args={[0.08, 0.14, 0.14]} />
            {std("#7a7a7a", 0.6)}
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** Wooden T-perch on a stand, top at y ≈ 4.2. */
export const Perch: React.FC<G> = (g) => (
  <group {...g}>
    <mesh position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.7, 0.8, 0.12, 24]} />
      <meshStandardMaterial map={woodTex("#7a4f2a", [1, 1])} roughness={0.6} />
    </mesh>
    <mesh position={[0, 2.1, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.07, 4.1, 12]} />
      <meshStandardMaterial map={woodTex("#8a5a2e", [1, 2])} roughness={0.6} />
    </mesh>
    <mesh position={[0, 4.15, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 1.6, 12]} />
      <meshStandardMaterial map={woodTex("#8a5a2e", [1, 2])} roughness={0.6} />
    </mesh>
    <mesh position={[0.6, 4.05, 0]}>
      <cylinderGeometry args={[0.14, 0.12, 0.16, 14, 1, true]} />
      {std("#cfd8dc", 0.3, 0.6)}
    </mesh>
  </group>
);

/* ------------------------------ pigeon ------------------------------ */

const neckTex = () =>
  makeTexture("pigeon-neck", 128, 64, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#5b8a6b");
    g.addColorStop(0.5, "#8a5aa8");
    g.addColorStop(1, "#5b8a6b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

/** City pigeon, ~0.9 tall. peck 0..1 bobs the head down; talk opens the beak; holdPhone shows a phone under the wing. */
export const Pigeon: React.FC<G & { t?: number; talk?: number; peck?: number; seed?: number; phone?: React.ReactNode; flap?: number }> = ({ t = 0, talk = 0, peck = 0, seed = 0, phone, flap = 0, ...g }) => {
  const grey = <meshPhysicalMaterial color="#8d95a3" roughness={0.6} sheen={0.5} sheenColor="#dfe6f2" />;
  const ph = seed * 1.7;
  const bob = Math.sin(t * 6 + ph) * 0.05;
  const pk = peck * Math.max(0, Math.sin(t * 7 + ph));
  return (
    <group {...g}>
      <mesh position={[0, 0.42, -0.05]} scale={[0.85, 0.8, 1.25]} castShadow>
        <sphereGeometry args={[0.28, 16, 12]} />
        {grey}
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.22, 0.5, -0.05]} rotation={[0, 0, s * flap * (1 + Math.sin(t * 28) * 0.5)]}>
          <mesh position={[s * 0.02, -0.04, -0.05]} scale={[0.25, 0.65, 1.2]}>
            <sphereGeometry args={[0.24, 12, 10]} />
            {std("#a3abb8", 0.6)}
          </mesh>
          {[0, 1].map((i) => (
            <mesh key={i} position={[s * 0.05, -0.02, -0.08 - i * 0.14]} scale={[0.6, 0.15, 1]}>
              <boxGeometry args={[0.1, 0.1, 0.12]} />
              {std("#2e3440", 0.7)}
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.36, -0.42]} rotation={[0.4, 0, 0]} scale={[1, 0.25, 1]}>
        <boxGeometry args={[0.28, 0.1, 0.36]} />
        {std("#3c4250", 0.6)}
      </mesh>
      {/* neck + head */}
      <group position={[0, 0.6 + bob, 0.14]} rotation={[pk * 0.8 - talk * 0.15, Math.sin(t * 2.3 + ph) * 0.4, 0]}>
        <mesh position={[0, 0.02, 0]} scale={[0.9, 1, 0.9]}>
          <cylinderGeometry args={[0.12, 0.16, 0.22, 14]} />
          <meshPhysicalMaterial map={neckTex()} roughness={0.35} sheen={1} sheenColor="#c7a3ff" />
        </mesh>
        <mesh position={[0, 0.2, 0.04]}>
          <sphereGeometry args={[0.14, 14, 12]} />
          {grey}
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.1, 0.24, 0.1]}>
              <sphereGeometry args={[0.035, 10, 8]} />
              {std("#e8701a", 0.3)}
            </mesh>
            <mesh position={[s * 0.115, 0.245, 0.125]}>
              <sphereGeometry args={[0.018, 8, 6]} />
              <meshBasicMaterial color="#0b0b0b" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.17, 0.2]} rotation={[1.45, 0, 0]}>
          <coneGeometry args={[0.035, 0.14, 8]} />
          {std("#3a3a3a", 0.4)}
        </mesh>
        {talk > 0.02 && (
          <mesh position={[0, 0.13 - talk * 0.03, 0.19]} rotation={[1.2 + talk * 0.5, 0, 0]}>
            <coneGeometry args={[0.03, 0.12, 8]} />
            {std("#2a2a2a", 0.4)}
          </mesh>
        )}
        <mesh position={[0, 0.2, 0.17]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          {std("#f1f1f1", 0.5)}
        </mesh>
      </group>
      {/* feet */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.09, 0.08, 0.02]}>
          <boxGeometry args={[0.05, 0.16, 0.12]} />
          {std("#d9606a", 0.5)}
        </mesh>
      ))}
      {phone && <group position={[0.28, 0.5, 0.18]}>{phone}</group>}
    </group>
  );
};

/* ------------------------------ squirrel ------------------------------ */

/** Grey-brown squirrel sitting up, ~0.8 tall, big bushy tail. */
export const Squirrel: React.FC<G & { t?: number; arms?: number }> = ({ t = 0, arms = 0, ...g }) => {
  const fur = furMat("#9a6a43", "#ffd9b0");
  const belly = furMat("#efdcc2");
  return (
    <group {...g}>
      <mesh position={[0, 0.3, 0]} scale={[0.8, 1.1, 0.8]} castShadow>
        <sphereGeometry args={[0.22, 14, 12]} />
        {fur}
      </mesh>
      <mesh position={[0, 0.3, 0.1]} scale={[0.6, 0.9, 0.5]}>
        <sphereGeometry args={[0.2, 12, 10]} />
        {belly}
      </mesh>
      {/* bushy tail: stacked puffs curling up behind */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = i * 0.45 + Math.sin(t * 3) * 0.08;
        return (
          <mesh key={i} position={[0, 0.15 + Math.sin(a) * 0.45, -0.22 - Math.cos(a) * 0.28 + 0.28]} scale={1 - i * 0.05}>
            <sphereGeometry args={[0.17, 12, 10]} />
            {fur}
          </mesh>
        );
      })}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.1, 0.42, 0.14]} rotation={[-1.2 - arms * 1.4 - Math.sin(t * 12) * 0.2 * arms, 0, 0]}>
          <capsuleGeometry args={[0.035, 0.14, 4, 8]} />
          {fur}
        </mesh>
      ))}
      <group position={[0, 0.62, 0.04]} rotation={[0, Math.sin(t * 4) * 0.25, 0]}>
        <mesh scale={[1, 0.95, 1.05]}>
          <sphereGeometry args={[0.15, 14, 12]} />
          {fur}
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.1, 0.14, -0.02]} scale={[0.6, 1, 0.4]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              {fur}
            </mesh>
            <Eye position={[s * 0.075, 0.03, 0.12]} r={0.035} />
          </group>
        ))}
        <mesh position={[0, -0.02, 0.15]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          {std("#2a1a14", 0.3)}
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------ food / park / phone ------------------------------ */

/** Plate with a (partly) eaten sandwich. bitten 0..1 */
export const Sandwich: React.FC<G & { bitten?: number; plate?: boolean }> = ({ bitten = 0, plate = true, ...g }) => {
  const k = 1 - bitten;
  return (
    <group {...g}>
      {plate && (
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[0.75, 0.6, 0.06, 32]} />
          {std("#f6f6f6", 0.25)}
        </mesh>
      )}
      {k > 0.05 && (
        <group position={[0, 0.06, 0]} scale={[k, 1, 1]}>
          <RB size={[1, 0.12, 0.9]} position={[0, 0.06, 0]} r={0.05}>
            {std("#f1d7a1", 0.8)}
          </RB>
          <RB size={[0.98, 0.06, 0.86]} position={[0, 0.15, 0]} r={0.02}>
            {std("#e85d75", 0.5)}
          </RB>
          <RB size={[1.06, 0.05, 0.94]} position={[0, 0.2, 0]} r={0.02}>
            {std("#7ac74f", 0.6)}
          </RB>
          <RB size={[0.96, 0.05, 0.86]} position={[0, 0.25, 0]} r={0.02}>
            {std("#ffd23f", 0.5)}
          </RB>
          <RB size={[1, 0.12, 0.9]} position={[0, 0.33, 0]} r={0.05}>
            {std("#f1d7a1", 0.8)}
          </RB>
        </group>
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 2.4) * 0.45, 0.08, Math.cos(i * 1.8) * 0.35]}>
          <boxGeometry args={[0.06, 0.04, 0.05]} />
          {std("#d8b277", 0.8)}
        </mesh>
      ))}
    </group>
  );
};

/** Green park bench, seat at y ≈ 1.6, ~6 long along x, facing +z. */
export const Bench: React.FC<G> = (g) => (
  <group {...g}>
    {[-0.3, 0, 0.3].map((z, i) => (
      <RB key={`s${i}`} size={[6, 0.14, 0.26]} position={[0, 1.6, z]} r={0.04}>
        <meshStandardMaterial map={woodTex("#2d6a4f", [3, 1])} roughness={0.6} />
      </RB>
    ))}
    {[0, 1].map((i) => (
      <RB key={`b${i}`} size={[6, 0.24, 0.12]} position={[0, 2.2 + i * 0.45, -0.52]} rotation={[-0.15, 0, 0]} r={0.04}>
        <meshStandardMaterial map={woodTex("#2d6a4f", [3, 1])} roughness={0.6} />
      </RB>
    ))}
    {[-2.6, 2.6].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <mesh position={[0, 0.8, 0.25]}>
          <boxGeometry args={[0.14, 1.6, 0.14]} />
          {std("#2b2d31", 0.4, 0.7)}
        </mesh>
        <mesh position={[0, 1.4, -0.45]}>
          <boxGeometry args={[0.14, 2.8, 0.14]} />
          {std("#2b2d31", 0.4, 0.7)}
        </mesh>
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[0.12, 0.1, 1.0]} />
          {std("#2b2d31", 0.4, 0.7)}
        </mesh>
      </group>
    ))}
  </group>
);

const videoTex = () =>
  makeTexture("phone-video", 256, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#7ec8ff");
    g.addColorStop(0.6, "#bde3ff");
    g.addColorStop(0.6, "#4a4f57");
    g.addColorStop(1, "#33373d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // little red car with a squirrel at the wheel
    ctx.fillStyle = "#c1121f";
    ctx.fillRect(50, 300, 160, 50);
    ctx.fillRect(85, 268, 90, 36);
    ctx.fillStyle = "#bfe3ff";
    ctx.fillRect(95, 274, 70, 26);
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.arc(130, 288, 11, 0, 6.28);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(85, 352, 20, 0, 6.28);
    ctx.arc(175, 352, 20, 0, 6.28);
    ctx.fill();
    // play UI
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, h - 60, w, 60);
    ctx.fillStyle = "#ff3b30";
    ctx.fillRect(16, h - 34, 150, 6);
    ctx.fillStyle = "#fff";
    ctx.fillRect(166, h - 34, 74, 6);
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("● REC", 16, 40);
  });

/** Smartphone, screen facing +z showing the pigeons' video. */
export const PhoneVideo: React.FC<G & { on?: boolean }> = ({ on = true, ...g }) => (
  <group {...g}>
    <RB size={[0.52, 1.0, 0.06]} r={0.06}>
      {std("#16181c", 0.25, 0.4)}
    </RB>
    <mesh position={[0, 0, 0.032]}>
      <planeGeometry args={[0.46, 0.92]} />
      {on ? <meshBasicMaterial map={videoTex()} toneMapped={false} /> : std("#0b0b0b", 0.1)}
    </mesh>
  </group>
);

/** Slice of bread (and crumbs scatter when `crumbs`). */
export const Bread: React.FC<G & { crumbs?: number }> = ({ crumbs = 0, ...g }) => {
  const r = rng(3);
  const cs = Array.from({ length: 18 }, () => [(r() - 0.5) * 3, (r() - 0.5) * 3] as const);
  return (
    <group {...g}>
      <RB size={[0.5, 0.48, 0.08]} r={0.12}>
        {std("#c8874a", 0.8)}
      </RB>
      <RB size={[0.42, 0.4, 0.09]} position={[0, -0.02, 0]} r={0.1}>
        {std("#f6e3bf", 0.85)}
      </RB>
      {crumbs > 0 &&
        cs.slice(0, Math.round(cs.length * crumbs)).map(([x, z], i) => (
          <mesh key={i} position={[x, -1.55, z]}>
            <boxGeometry args={[0.08, 0.05, 0.07]} />
            {std("#f0d9ad", 0.8)}
          </mesh>
        ))}
    </group>
  );
};
