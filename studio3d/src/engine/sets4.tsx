// Cinematic-lit sets ("max polish"): rooms carry NO flat fill of their own – every set builds a
// motivated light rig (key / fill / rim / practicals), soft shadows and an env map for reflections.
// NightLivingRoom (lamp-lit, moonlit window), SunClassroom (side window + venetian blinds, sun
// shafts), SunsetStreet (low golden sun, long shadows), HallDoor (classroom doorway, backlit).
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Reflections, Sky } from "./Stage";
import { chalkboardTex, concreteTex, grassTex, paintTex, roadTex, wallpaperTex, woodTex, makeTexture, rng } from "./textures";
import { Box, Desk, Fence, Lamp, PictureFrame, Sofa, Tree } from "./props";
import { Rug } from "./props2";
import { HouseHD } from "./props3";
import { Plant } from "./sets3";
import { Practical, Shaft, Spot, Sun } from "./Polish";

const Plane: React.FC<{ size: [number, number]; map?: THREE.Texture | null; color?: string; position?: V3; rotation?: V3; rough?: number; metal?: number; emissive?: string; ei?: number; cast?: boolean }> = ({ size, map, color = "#ffffff", position, rotation = [-Math.PI / 2, 0, 0], rough = 0.8, metal = 0, emissive, ei = 0, cast = false }) => (
  <mesh position={position} rotation={rotation} receiveShadow castShadow={cast}>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map ?? null} color={color} roughness={rough} metalness={metal} emissive={emissive ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

/** Disable shadow casting for everything inside (used for characters whose "real" shadow is replaced by a decal). */
export const NoShadow: React.FC<{ children: React.ReactNode; on?: boolean }> = ({ children, on = true }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = !on;
    });
  });
  return <group ref={ref}>{children}</group>;
};

/** Room shell: floor, 3 walls, ceiling, trim. Open towards +z. Only a very dim hemisphere fill. */
export const MoodRoom: React.FC<{ w?: number; d?: number; h?: number; floor: THREE.Texture; wall: THREE.Texture; leftWall?: React.ReactNode; ceiling?: string; trim?: string; fill?: number; fillSky?: string; fillGround?: string; env?: number; children?: React.ReactNode }> = ({ w = 24, d = 20, h = 11, floor, wall, leftWall, ceiling = "#efe9df", trim = "#f1ece3", fill = 0.25, fillSky = "#cfdcff", fillGround = "#6a5440", env = 0.35, children }) => (
  <group>
    <Sky top="#111" bottom="#1a1a1a" />
    <Reflections intensity={env} />
    <hemisphereLight args={[fillSky, fillGround, fill]} />
    <Plane size={[w, d + 20]} map={floor} position={[0, 0, 10 - d / 2]} rough={0.38} />
    <Plane size={[w, h]} map={wall} position={[0, h / 2, -d / 2]} rotation={[0, 0, 0]} />
    {leftWall ?? <Plane size={[d + 20, h]} map={wall} position={[-w / 2, h / 2, 10 - d / 2]} rotation={[0, Math.PI / 2, 0]} />}
    <Plane size={[d + 20, h]} map={wall} position={[w / 2, h / 2, 10 - d / 2]} rotation={[0, -Math.PI / 2, 0]} />
    <Plane size={[w, d + 20]} color={ceiling} position={[0, h, 10 - d / 2]} rotation={[Math.PI / 2, 0, 0]} cast />
    <Box size={[w, 0.55, 0.16]} color={trim} position={[0, 0.27, -d / 2 + 0.08]} r={0.03} />
    <Box size={[w, 0.4, 0.3]} color={trim} position={[0, h - 0.2, -d / 2 + 0.15]} r={0.05} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.16, 0.55, d + 20]} color={trim} position={[s * (w / 2 - 0.08), 0.27, 10 - d / 2]} r={0.03} />
        <Box size={[0.3, 0.4, d + 20]} color={trim} position={[s * (w / 2 - 0.15), h - 0.2, 10 - d / 2]} r={0.05} />
      </group>
    ))}
    {children}
  </group>
);

/** Venetian blinds, slats along x. open 0 (closed, flat) … 1 (slats horizontal, light through). */
export const Blinds: React.FC<{ position?: V3; rotation?: V3; w?: number; h?: number; open?: number; color?: string }> = ({ position, rotation, w = 5, h = 4.4, open = 0, color = "#f3efe6" }) => {
  const n = Math.round(h / 0.22);
  const ang = open * 1.35;
  return (
    <group position={position} rotation={rotation}>
      <Box size={[w + 0.3, 0.3, 0.3]} color="#e6e1d6" position={[0, h / 2 + 0.15, 0]} r={0.04} />
      {Array.from({ length: n }).map((_, i) => (
        <mesh key={i} position={[0, h / 2 - (i + 0.5) * (h / n), 0]} rotation={[ang, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, 0.2, 0.015]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
      {/* cord */}
      <mesh position={[w / 2 - 0.25, h / 2 - 1.5, 0.12]}>
        <cylinderGeometry args={[0.015, 0.015, 3, 6]} />
        <meshStandardMaterial color="#cfc8b8" />
      </mesh>
      <mesh position={[w / 2 - 0.25, h / 2 - 3.05, 0.12]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial color="#cfc8b8" />
      </mesh>
    </group>
  );
};

export const daySkyTex = () =>
  makeTexture("window-daysky", 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#9fd0ff");
    g.addColorStop(0.7, "#e8f6ff");
    g.addColorStop(1, "#cfe8c0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(4);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 6; i++) {
      const x = r() * w;
      const y = r() * h * 0.5;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(x + j * 14, y + Math.sin(j) * 6, 14 + r() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
export const nightSkyTex = () =>
  makeTexture("window-nightsky", 256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0b1430");
    g.addColorStop(1, "#22345e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(8);
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 40; i++) ctx.fillRect(r() * w, r() * h * 0.7, 1.5, 1.5);
    ctx.fillStyle = "#f4f1d8";
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.25, 22, 0, Math.PI * 2);
    ctx.fill();
  });

/** Window on the back wall (z = -d/2) with a glowing sky behind. */
export const BackWindow: React.FC<{ position: V3; w?: number; h?: number; sky: THREE.Texture; glow?: number; trim?: string }> = ({ position, w = 4.6, h = 4.2, sky, glow = 1, trim = "#efe9df" }) => (
  <group position={position}>
    <Box size={[w + 0.5, h + 0.5, 0.25]} color={trim} r={0.05} />
    <mesh position={[0, 0, 0.13]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={sky} toneMapped={false} color={new THREE.Color(glow, glow, glow)} />
    </mesh>
    <Box size={[0.12, h, 0.1]} color={trim} position={[0, 0, 0.18]} />
    <Box size={[w, 0.12, 0.1]} color={trim} position={[0, 0, 0.18]} />
    <Box size={[w + 0.9, 0.18, 0.5]} color={trim} position={[0, -h / 2 - 0.2, 0.2]} />
  </group>
);

/* ------------------------------ night living room ------------------------------ */
export const LAMP_POS: V3 = [-5.2, 0, -5.2];
export const LAMP_BULB: V3 = [-5.2, 5.4, -5.0];

/** Lamp-lit living room at night. The floor lamp is the key; moonlight through the window is a cool rim. */
export const NightLivingRoom: React.FC<{ children?: React.ReactNode; lamp?: number; keyTarget?: V3 }> = ({ children, lamp = 1, keyTarget = [0, 2, -3] }) => (
  <MoodRoom floor={woodTex("#8a5a34", [4, 6])} wall={wallpaperTex("#6d5a7a", "#5f4e6c", [6, 3])} fill={0.12} fillSky="#5a6ea8" env={0.18} ceiling="#4a4050" trim="#d9cfc2">
    <Sofa position={[3.4, 0, -7.6]} color="#7a3b3b" />
    <Rug position={[2, 0.02, -3.2]} color="#9c4a3a" />
    <Lamp position={LAMP_POS} />
    <Practical position={LAMP_BULB} color="#ffc277" intensity={0} r={0.3} />
    {/* key: the lamp, a soft warm spot throwing big shadows on the back wall */}
    <Spot pos={[LAMP_BULB[0] + 0.6, LAMP_BULB[1] - 0.6, LAMP_BULB[2] + 4.5]} target={keyTarget} color="#ffb766" intensity={260 * lamp} angle={0.85} penumbra={0.9} />
    <pointLight position={LAMP_BULB} color="#ffb766" intensity={22 * lamp} distance={18} decay={2} />
    {/* moonlight rim through the window */}
    <BackWindow position={[6.5, 6.2, -9.95]} sky={nightSkyTex()} glow={0.8} trim="#d9cfc2" />
    <Spot pos={[6.5, 7.5, -9]} target={[2, 0, 2]} color="#7fa2ff" intensity={160} angle={0.6} penumbra={1} shadow={false} />
    <Shaft from={[6.5, 7.4, -9.6]} to={[3.4, 0, -1]} width={3.4} color="#8fb0ff" opacity={0.08} />
    <PictureFrame position={[-1, 6.6, -9.9]} color="#c9a46a" />
    <PictureFrame position={[1.6, 6.9, -9.9]} color="#a0c4e0" />
    <Plant position={[10.2, 0, -8.6]} seed={8} scale={1.1} />
    {/* tv glow on the right */}
    <pointLight position={[9, 3, -1]} color="#7ec8ff" intensity={10} distance={10} decay={2} />
    {children}
  </MoodRoom>
);

/* ------------------------------ sun classroom ------------------------------ */
export const CLASS_W = 26;
export const WIN_Z = [-6, -0.5, 5] as const;

/** Classroom lit by a big side window wall (left, x = -W/2) with venetian blinds. sun 0..1 drives
 *  the blinds and the sun key; before that the room is cool and dim (ceiling panels only). */
export const SunClassroom: React.FC<{ children?: React.ReactNode; sun?: number; board?: string; shafts?: boolean }> = ({ children, sun = 0, board = "SHADOW SCIENCE", shafts = true }) => {
  const W = CLASS_W;
  const k = Math.max(0, Math.min(1, sun));
  return (
    <MoodRoom w={W} floor={woodTex("#b98a55", [4, 6])} wall={paintTex("#e9dfc8", [2, 2])} fill={0.45 - 0.2 * k} fillSky="#dfe8ff" fillGround="#7a6040" env={0.22 - 0.1 * k} leftWall={<LeftWindowWall W={W} />}>
      {/* chalkboard */}
      <group position={[2, 6, -9.85]}>
        <Box size={[12.2, 5.2, 0.25]} color="#5a3d26" r={0.05} />
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[11.6, 4.6]} />
          <meshStandardMaterial map={chalkboardTex(board)} roughness={0.95} />
        </mesh>
      </group>
      {/* windows + blinds on the left wall */}
      {WIN_Z.map((z) => (
        <group key={z}>
          <mesh position={[-W / 2 + 0.02, 5.8, z]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[4.6, 4.6]} />
            <meshBasicMaterial map={daySkyTex()} toneMapped={false} color={new THREE.Color(0.55 + 0.9 * k, 0.55 + 0.9 * k, 0.55 + 0.9 * k)} />
          </mesh>
          <Blinds position={[-W / 2 + 0.35, 5.8, z]} rotation={[0, Math.PI / 2, 0]} w={4.6} h={4.6} open={k} />
          {shafts && k > 0.05 && <Shaft from={[-W / 2 + 0.5, 6.2, z]} to={[-W / 2 + 17, 0.6, z + 1.3]} width={4.4} color="#ffe2a8" opacity={0.13 * k} />}
        </group>
      ))}
      {/* ceiling panels (cool) */}
      {[-6, 2, 9].map((x) => (
        <group key={x} position={[x, 10.96, -1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 2.4]} />
            <meshBasicMaterial color={new THREE.Color(1.6, 1.65, 1.7)} toneMapped={false} />
          </mesh>
          <pointLight position={[0, -0.6, 0]} intensity={(1 - k * 0.6) * 18} distance={16} decay={2} color="#e6efff" />
        </group>
      ))}
      {/* the sun: hard-ish key through the windows, low angle → long shadows onto the right wall */}
      <SunKey k={k} />
      {/* desks: 3 x 2 */}
      {[-6, 0, 6].map((x) => [-3, 2.5].map((z) => <Desk key={`${x}${z}`} position={[x + 1.5, 0, z]} />))}
      <Plant position={[11.2, 0, -8.6]} seed={5} />
      {/* front wall (behind the usual camera positions) */}
      <Plane size={[W, 11]} map={paintTex("#e9dfc8", [2, 2])} position={[0, 5.5, 16.6]} rotation={[0, Math.PI, 0]} />
      {children}
    </MoodRoom>
  );
};

export const SunKey: React.FC<{ k: number }> = ({ k }) => (k > 0.01 ? <Sun dir={[-1, 0.32, 0.15]} target={[4, 2, 0]} color="#ffd39a" intensity={12 * k} size={20} dist={40} /> : null);

export const LeftWindowWall: React.FC<{ W: number }> = ({ W }) => {
  // wall with 3 window holes: built from strips so light really passes through
  const d = 20;
  const h = 11;
  const tex = paintTex("#e9dfc8", [2, 2]);
  const x = -W / 2;
  const holes = WIN_Z.map((z) => [z - 2.3, z + 2.3] as const);
  const strips: [number, number][] = [];
  let cur = 10 - d / 2 - (d + 20) / 2;
  for (const [a, b] of holes) {
    strips.push([cur, a]);
    cur = b;
  }
  strips.push([cur, 10 - d / 2 + (d + 20) / 2]);
  return (
    <group>
      {strips.map(([a, b], i) => (
        <Plane key={i} size={[b - a, h]} map={tex} position={[x, h / 2, (a + b) / 2]} rotation={[0, Math.PI / 2, 0]} cast />
      ))}
      {holes.map(([a, b], i) => (
        <group key={`h${i}`}>
          <Plane size={[b - a, 3.5]} map={tex} position={[x, 3.5 / 2, (a + b) / 2]} rotation={[0, Math.PI / 2, 0]} cast />
          <Plane size={[b - a, h - 8.1]} map={tex} position={[x, 8.1 + (h - 8.1) / 2, (a + b) / 2]} rotation={[0, Math.PI / 2, 0]} cast />
          <Box size={[0.5, 0.18, b - a + 0.5]} color="#efe9df" position={[x + 0.2, 3.45, (a + b) / 2]} />
          <Box size={[0.3, 4.8, 0.2]} color="#efe9df" position={[x + 0.1, 5.8, a]} />
          <Box size={[0.3, 4.8, 0.2]} color="#efe9df" position={[x + 0.1, 5.8, b]} />
        </group>
      ))}
    </group>
  );
};

/* ------------------------------ sunset street ------------------------------ */
/** Golden-hour street: very low warm sun from +x, cool sky fill, long shadows toward -x. */
export const SunsetStreet: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Sky top="#4f6fb8" bottom="#ffb070" fog={[40, 140]} />
    <Reflections intensity={0.12} />
    <hemisphereLight args={["#7f9cff", "#6b4a3a", 0.55]} />
    <Sun dir={[-0.55, 0.3, 0.75]} target={[0, 0, 0]} color="#ffaa55" intensity={8} size={22} dist={50} />
    <Plane size={[300, 300]} map={grassTex([50, 50])} position={[0, -0.01, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
      <planeGeometry args={[200, 7]} />
      <meshStandardMaterial map={concreteTex([40, 2], "#c9bfae")} roughness={0.8} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 9]} receiveShadow>
      <planeGeometry args={[200, 10]} />
      <meshStandardMaterial map={roadTex()} roughness={0.7} />
    </mesh>
    <HouseHD position={[-14, 0, -14]} garage={false} />
    <HouseHD position={[16, 0, -15]} wall="#cfe0f0" roof="#3f4f6b" door="#1d3557" garage={false} />
    <Fence position={[0, 0, -5]} length={40} color="#e8e2d6" />
    <Tree position={[4, 0, -8]} seed={4} />
    <Tree position={[-30, 0, -10]} seed={7} />
    {/* sun disc on the horizon */}
    <mesh position={[120, 10, -20]}>
      <sphereGeometry args={[7, 24, 16]} />
      <meshBasicMaterial color={new THREE.Color(3, 1.8, 0.8)} toneMapped={false} />
    </mesh>
    {children}
  </group>
);
