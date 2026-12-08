// HD sets: richer interiors (mouldings, ceiling lights, furniture dressing) and
// night / army / backyard exteriors. Each includes sky + lights.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Lights, Reflections, Sky } from "./Stage";
import { brickTex, chalkboardTex, concreteTex, grassTex, paintTex, roadTex, tilesTex, wallpaperTex, windowTex, woodTex, signTex, makeTexture, rng } from "./textures";
import { Box, Counter, Desk, Fence, Fridge, Lamp, Lamppost, PictureFrame, Sofa, Table, Chair, Tree, TV } from "./props";
import { Bed, Rug } from "./props2";
import { BrickWallHD, CandyJar, HouseHD, Lockers, MoonHD, NightStars, RuleSign } from "./props3";

const Plane: React.FC<{ size: [number, number]; map?: THREE.Texture | null; color?: string; position?: V3; rotation?: V3; rough?: number; metal?: number }> = ({
  size,
  map,
  color = "#fff",
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  rough = 0.85,
  metal = 0,
}) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map ?? null} color={color} roughness={rough} metalness={metal} />
  </mesh>
);

const plantLeaves = (seed: number) => {
  const r = rng(seed);
  return Array.from({ length: 14 }).map(() => ({ a: r() * Math.PI * 2, t: 0.4 + r() * 0.7, l: 1 + r() * 0.8 }));
};

export const Plant: React.FC<{ position?: V3; seed?: number; scale?: number }> = ({ position = [0, 0, 0], seed = 1, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.6, 0]} castShadow>
      <cylinderGeometry args={[0.7, 0.5, 1.2, 24]} />
      <meshStandardMaterial color="#c4693d" roughness={0.8} />
    </mesh>
    <mesh position={[0, 1.18, 0]}>
      <cylinderGeometry args={[0.66, 0.66, 0.05, 24]} />
      <meshStandardMaterial color="#3b2a1d" roughness={1} />
    </mesh>
    {plantLeaves(seed).map((f, i) => (
      <group key={i} position={[0, 1.2, 0]} rotation={[0, f.a, f.t]}>
        <mesh position={[0, f.l * 0.6, 0]} scale={[0.35, f.l, 0.08]} castShadow>
          <sphereGeometry args={[0.6, 10, 8]} />
          <meshStandardMaterial color={i % 3 ? "#2d6a4f" : "#40916c"} roughness={0.6} />
        </mesh>
      </group>
    ))}
  </group>
);

const PendantLight: React.FC<{ position: V3; color?: string; on?: boolean }> = ({ position, color = "#1d1d1d", on = true }) => (
  <group position={position}>
    <mesh position={[0, 1.2, 0]}>
      <cylinderGeometry args={[0.02, 0.02, 2.4, 6]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    <mesh castShadow>
      <coneGeometry args={[0.7, 0.7, 24, 1, true]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.4} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.25, 0]}>
      <sphereGeometry args={[0.2, 12, 8]} />
      <meshStandardMaterial color="#fff7e0" emissive="#ffe6b0" emissiveIntensity={on ? 3 : 0} />
    </mesh>
  </group>
);

/** Interior with mouldings, ceiling, panel lights. Open towards +z. */
export const RoomHD: React.FC<{
  w?: number;
  d?: number;
  h?: number;
  floor: THREE.Texture;
  wall: THREE.Texture;
  ceiling?: string;
  back?: boolean;
  trim?: string;
  warm?: boolean;
  window?: V3 | null;
  floorRough?: number;
  children?: React.ReactNode;
}> = ({ w = 24, d = 20, h = 11, floor, wall, ceiling = "#f5f2ec", back = true, trim = "#f4f1ea", warm, window = [6, 6, 0], floorRough = 0.45, children }) => (
  <group>
    <Sky top="#2a2a2a" bottom="#3a3a3a" />
    <Reflections intensity={0.55} />
    <Lights sun={[6, 16, 12]} sunIntensity={warm ? 1.8 : 2.0} sunColor={warm ? "#ffe2b8" : "#ffffff"} ambient={1.05} skyColor="#fff8ee" ground="#8a7a6a" shadowSize={16} />
    <pointLight position={[0, h - 1.2, 1]} intensity={28} distance={40} decay={1.4} color={warm ? "#ffd6a0" : "#fff4e6"} />
    <pointLight position={[0, 4, 12]} intensity={14} distance={30} decay={1.5} color="#ffffff" />
    <Plane size={[w, d + 20]} map={floor} position={[0, 0, 10 - d / 2 + 0.01]} rough={floorRough} />
    {back ? <Plane size={[w, h]} map={wall} position={[0, h / 2, -d / 2]} rotation={[0, 0, 0]} /> : null}
    <Plane size={[d + 20, h]} map={wall} position={[-w / 2, h / 2, 10 - d / 2]} rotation={[0, Math.PI / 2, 0]} />
    <Plane size={[d + 20, h]} map={wall} position={[w / 2, h / 2, 10 - d / 2]} rotation={[0, -Math.PI / 2, 0]} />
    <Plane size={[w, d + 20]} color={ceiling} position={[0, h, 10 - d / 2]} rotation={[Math.PI / 2, 0, 0]} />
    {/* baseboards + crown moulding + chair rail */}
    {back ? (
      <>
        <Box size={[w, 0.55, 0.16]} color={trim} position={[0, 0.27, -d / 2 + 0.08]} r={0.03} />
        <Box size={[w, 0.4, 0.3]} color={trim} position={[0, h - 0.2, -d / 2 + 0.15]} r={0.05} />
      </>
    ) : null}
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.16, 0.55, d + 20]} color={trim} position={[s * (w / 2 - 0.08), 0.27, 10 - d / 2]} r={0.03} />
        <Box size={[0.3, 0.4, d + 20]} color={trim} position={[s * (w / 2 - 0.15), h - 0.2, 10 - d / 2]} r={0.05} />
      </group>
    ))}
    {/* ceiling panel lights */}
    {[-w / 4, w / 4].map((x) => (
      <group key={x} position={[x, h - 0.03, 0]}>
        <Box size={[2.4, 0.08, 2.4]} color="#e8e8e8" r={0.02} />
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.1, 2.1]} />
          <meshStandardMaterial color="#ffffff" emissive="#fff8ea" emissiveIntensity={1.6} />
        </mesh>
      </group>
    ))}
    {window && back ? (
      <group position={[window[0], window[1], -d / 2 + 0.06]}>
        <Box size={[5.4, 4.6, 0.25]} color={trim} r={0.05} />
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[4.9, 4.1]} />
          <meshStandardMaterial map={windowTex(false)} emissive="#cfe9ff" emissiveIntensity={0.5} roughness={0.08} />
        </mesh>
        <Box size={[0.12, 4.1, 0.1]} color={trim} position={[0, 0, 0.18]} />
        <Box size={[4.9, 0.12, 0.1]} color={trim} position={[0, 0, 0.18]} />
        <Box size={[5.8, 0.18, 0.5]} color={trim} position={[0, -2.35, 0.2]} />
        {/* curtains */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 3.1, 0.2, 0.35]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[s * (i * 0.22 - 0.3), 0, (i % 2) * 0.12]} castShadow>
                <cylinderGeometry args={[0.16, 0.2, 5.4, 10]} />
                <meshStandardMaterial color="#c9a87c" roughness={0.9} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, 2.85, 0.4]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 7.4, 8]} />
          <meshStandardMaterial color="#4a3a2a" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    ) : null}
    {children}
  </group>
);

const Cabinet: React.FC<{ position: V3; w?: number; color?: string }> = ({ position, w = 2, color = "#f2efe8" }) => (
  <group position={position}>
    <Box size={[w, 2.6, 1.3]} color={color} r={0.04} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[w / 2 - 0.08, 2.4, 0.06]} color={color} position={[(s * w) / 4, 0, 0.68]} r={0.02} />
        <Box size={[0.07, 0.5, 0.08]} color="#b8a07a" position={[s * 0.15, -0.6, 0.74]} metal={1} rough={0.25} />
      </group>
    ))}
  </group>
);

export const HomeKitchen: React.FC<{ children?: React.ReactNode; jar?: boolean; jarLid?: number; table?: boolean; fridge?: boolean }> = ({ children, jar = true, jarLid = 0, table = true, fridge = true }) => (
  <RoomHD floor={tilesTex("#f4f4f2", "#2f3542", [6, 8])} wall={wallpaperTex("#fbeccf", "#f4ddb0", [6, 3])} warm window={[4, 6.6, 0]}>
    <Counter position={[-3, 0, -8.8]} w={12} />
    {/* backsplash tiles */}
    <Plane size={[12, 2.2]} map={tilesTex("#ffffff", "#e8eef2", [12, 2], "#cfd8dd")} position={[-3, 3.9, -9.98]} rotation={[0, 0, 0]} rough={0.2} />
    {[-7, -5, -3, -1, 1].map((x) => (
      <Cabinet key={x} position={[x, 7.6, -9.3]} />
    ))}
    {fridge ? <Fridge position={[-10.4, 0, -8.5]} /> : null}
    {jar ? <CandyJar position={[-4, 2.8, -8.4]} lid={jarLid} scale={1.1} /> : null}
    {/* fruit bowl, kettle */}
    <group position={[0.5, 3.0, -8.6]}>
      <mesh castShadow scale={[1, 0.5, 1]}>
        <sphereGeometry args={[0.7, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#e9e5dc" roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {[
        ["#e63946", -0.2, 0.1],
        ["#ffbe0b", 0.25, 0.05],
        ["#7cb518", 0, -0.2],
      ].map(([c, x, z], i) => (
        <mesh key={i} position={[x as number, 0.15, z as number]} castShadow>
          <sphereGeometry args={[0.26, 14, 10]} />
          <meshPhysicalMaterial color={c as string} roughness={0.3} clearcoat={0.6} />
        </mesh>
      ))}
    </group>
    <group position={[-7.5, 2.8, -8.6]}>
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 1, 24]} />
        <meshStandardMaterial color="#d8dde2" metalness={1} roughness={0.15} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.12, 10, 8]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
    <Plant position={[9.5, 0, -8]} seed={3} />
    <PendantLight position={[-2, 8.4, -1]} />
    <PendantLight position={[2, 8.4, -1]} />
    {table ? (
      <>
        <Table position={[0, 0, 0]} w={7} d={4} />
        <Chair position={[-2, 0, -2.6]} />
        <Chair position={[2, 0, -2.6]} />
      </>
    ) : null}
    <PictureFrame position={[8, 6.5, -9.9]} color="#e0a96d" />
    {children}
  </RoomHD>
);

export const ClassroomHD: React.FC<{ children?: React.ReactNode; wallT?: number; board?: string }> = ({ children, wallT = -1, board = "NO BATHROOM" }) => (
  <RoomHD floor={woodTex("#c9a06a", [4, 6])} wall={paintTex("#efe3c2", [2, 2])} window={null} back={false} warm>
    {/* back wall is a breakable brick wall with plaster on the room side */}
    <BrickWallHD position={[0, 0, -10]} w={24} h={11} t={wallT} center={[5, 3]} hole={2.2} color="#a8553e" plaster="#efe3c2" dir={-1} />
    {/* outside, seen through the hole: schoolyard */}
    <group position={[0, 0, -22]}>
      <Plane size={[80, 30]} map={grassTex([16, 6])} position={[0, 0.01, 6]} />
      <mesh position={[0, 15, -6]}>
        <planeGeometry args={[120, 40]} />
        <meshBasicMaterial color="#9fd0ff" />
      </mesh>
      <Tree position={[6, 0, -2]} seed={3} />
      <Tree position={[-4, 0, -4]} seed={5} />
      <pointLight position={[5, 5, 8]} intensity={40} distance={20} color="#fff6e0" />
    </group>
    <group position={[-4, 6, -9.5]}>
      <Box size={[11.6, 5.2, 0.25]} color="#6b4a2f" r={0.05} />
      <mesh position={[0, 0, 0.14]}>
        <planeGeometry args={[11, 4.6]} />
        <meshStandardMaterial map={chalkboardTex(board)} roughness={0.95} />
      </mesh>
      <Box size={[11.6, 0.2, 0.5]} color="#6b4a2f" position={[0, -2.65, 0.25]} />
    </group>
    {/* clock */}
    <group position={[6.5, 8.6, -9.55]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.8, 0.8, 0.15, 32]} />
        <meshStandardMaterial color="#fafafa" />
      </mesh>
      <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.07, 8, 32]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <Box size={[0.06, 0.55, 0.04]} color="#111" position={[0.12, 0.2, 0.1]} rotation={[0, 0, -0.5]} />
      <Box size={[0.06, 0.4, 0.04]} color="#111" position={[-0.1, 0.12, 0.1]} rotation={[0, 0, 0.9]} />
    </group>
    {/* teacher desk + desks */}
    <group position={[-6, 0, -5.5]}>
      <Box size={[5, 0.25, 2.4]} color="#8a5a2e" position={[0, 2.6, 0]} map={woodTex("#8a5a2e", [1, 1])} />
      <Box size={[4.8, 2.5, 0.15]} color="#7a4f28" position={[0, 1.3, 1.1]} />
      <Box size={[1.2, 0.9, 0.8]} color="#2a9d8f" position={[1.6, 3.2, 0]} />
    </group>
    {[-6, 0, 6].map((x) => [0, 5].map((z) => <Desk key={`${x}${z}`} position={[x, 0, z]} />))}
    {/* posters */}
    <mesh position={[-11.9, 6, -4]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[3, 4]} />
      <meshStandardMaterial map={signTex("READ!", "#1d3557", "#ffd166", 512, 640)} />
    </mesh>
    <Plant position={[10, 0, -8.5]} seed={5} />
    {children}
  </RoomHD>
);

const bannerTex = () => signTex("PROM NIGHT", "#7b2cbf", "#ffd6ff", 1024, 256);

export const Hallway: React.FC<{ children?: React.ReactNode; openLocker?: number }> = ({ children, openLocker = -1 }) => (
  <RoomHD floor={tilesTex("#e9e6df", "#c9c3b6", [8, 10], "#b8b2a6")} wall={paintTex("#dfe7ee", [2, 2])} window={null} floorRough={0.18}>
    <Lockers position={[-2, 0, -10]} count={12} color="#2c5aa0" openIdx={openLocker} />
    <group position={[0, 9, -9.2]}>
      <mesh>
        <planeGeometry args={[12, 2.6]} />
        <meshStandardMaterial map={bannerTex()} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      {Array.from({ length: 13 }).map((_, i) => (
        <mesh key={i} position={[-6 + i, 1.5, 0.05]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.3, 0.6, 3]} />
          <meshStandardMaterial color={["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0"][i % 4]} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
    {/* trophy case */}
    <group position={[10, 0, -9]}>
      <Box size={[3, 6, 1.6]} color="#5a3b22" map={woodTex("#5a3b22", [1, 2])} position={[0, 3, 0]} />
      {[2.2, 4].map((y) => (
        <group key={y}>
          {[-0.8, 0, 0.8].map((x) => (
            <mesh key={x} position={[x, y + 0.45, 0.6]} castShadow>
              <cylinderGeometry args={[0.18, 0.12, 0.9, 12]} />
              <meshStandardMaterial color="#e8c25a" metalness={1} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 3, 0.81]}>
        <planeGeometry args={[2.8, 5.8]} />
        <meshPhysicalMaterial color="#cfe6ff" transparent opacity={0.18} roughness={0.02} clearcoat={1} />
      </mesh>
    </group>
    {/* balloons */}
    {[
      [-9, "#ff4d6d"],
      [-8.2, "#ffd166"],
      [-8.6, "#4cc9f0"],
    ].map(([x, c], i) => (
      <group key={i} position={[x as number, 0, -6 + i * 0.4]}>
        <mesh position={[0, 6 + i * 0.5, 0]} scale={[1, 1.2, 1]} castShadow>
          <sphereGeometry args={[0.55, 20, 16]} />
          <meshPhysicalMaterial color={c as string} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh position={[0, 2.9 + i * 0.25, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 5.8 + i * 0.5, 4]} />
          <meshStandardMaterial color="#eee" />
        </mesh>
      </group>
    ))}
    {children}
  </RoomHD>
);

export const LivingRoomHD: React.FC<{ children?: React.ReactNode; sign?: boolean }> = ({ children, sign = true }) => (
  <RoomHD floor={woodTex("#b98552", [4, 6])} wall={wallpaperTex("#ece6f3", "#dfd6eb", [6, 3])} warm window={[-7, 6.2, 0]}>
    <Sofa position={[3, 0, -7.6]} />
    <Rug position={[3, 0.02, -3.5]} color="#c45a4a" />
    <Lamp position={[-2.5, 0, -8.3]} />
    {sign ? <RuleSign position={[3, 7.1, -9.75]} /> : <PictureFrame position={[3, 7, -9.9]} color="#7ab6e0" />}
    <TV position={[9.8, 0, -3]} rotation={[0, -Math.PI / 2, 0]} />
    <Plant position={[10.2, 0, -8.6]} seed={8} scale={1.1} />
    {/* bookshelf */}
    <group position={[-10.6, 0, -6]}>
      <Box size={[1.4, 8, 4]} color="#6b4a2f" map={woodTex("#6b4a2f", [1, 2])} position={[0, 4, 0]} />
      {[1.6, 3.4, 5.2, 7].map((y, j) =>
        Array.from({ length: 8 }).map((_, i) => (
          <Box key={`${j}${i}`} size={[1.1, 1.1 + ((i * 7 + j) % 3) * 0.15, 0.32]} color={["#c1121f", "#264653", "#e9c46a", "#2a9d8f", "#f4a261", "#6d597a"][(i + j) % 6]} position={[0.2, y, -1.6 + i * 0.42]} r={0.02} />
        )),
      )}
    </group>
    {children}
  </RoomHD>
);

/** Night: stars, moon, rooftops with lit windows, streetlights. Camera usually looks up. */
export const NightTown: React.FC<{ children?: React.ReactNode; moonCrack?: number; moonPos?: V3; moonR?: number }> = ({ children, moonCrack = 0, moonPos = [0, 46, -120], moonR = 14 }) => (
  <group>
    <Sky top="#050a1f" bottom="#1c2a55" fog={[90, 260]} />
    <Reflections intensity={0.2} />
    <hemisphereLight args={["#5d76c4", "#1a1a2a", 0.7]} />
    <directionalLight position={[0, 40, -60]} intensity={1.4} color="#bcd0ff" />
    <directionalLight position={[10, 14, 20]} intensity={0.6} color="#9fb4ff" />
    <NightStars />
    <MoonHD position={moonPos} radius={moonR} crack={moonCrack} />
    <Plane size={[300, 300]} map={grassTex([40, 40])} color="#3a4a5a" />
    {[
      [-24, -26, "#cfe0f0", "#3f4f6b"],
      [0, -32, "#f0d5cf", "#5b4636"],
      [24, -26, "#e8e2c8", "#3a3a4a"],
      [-46, -40, "#d6d0e8", "#4a3a5b"],
      [46, -40, "#cde8d6", "#3a4a3a"],
    ].map(([x, z, wall, roof], i) => (
      <HouseHD key={i} position={[x as number, 0, z as number]} wall={wall as string} roof={roof as string} lit garage={false} />
    ))}
    {/* lit windows glow */}
    {[
      [-24, 4, -20.9],
      [24, 4, -20.9],
      [0, 4, -26.9],
    ].map((p, i) => (
      <pointLight key={i} position={p as V3} intensity={12} distance={14} color="#ffcf7a" />
    ))}
    <Lamppost position={[-10, 0, -8]} />
    <Lamppost position={[12, 0, -8]} />
    <pointLight position={[-10, 9, -8]} intensity={20} distance={18} color="#ffd59a" />
    <pointLight position={[12, 9, -8]} intensity={20} distance={18} color="#ffd59a" />
    {children}
  </group>
);

/** Front street with the family house; used for the army scene (add tanks/soldiers in the shot). */
export const ArmyStreet: React.FC<{ children?: React.ReactNode; t?: number }> = ({ children, t = 0 }) => (
  <group>
    <Sky top="#6f8fb8" bottom="#e6d6c0" fog={[70, 200]} />
    <Reflections intensity={0.45} />
    <Lights sun={[-12, 16, 10]} sunIntensity={2.4} sunColor="#ffe6c4" ambient={0.95} skyColor="#cfe0ff" ground="#6b6a4a" shadowSize={30} />
    <Plane size={[300, 300]} map={grassTex([40, 40])} />
    <HouseHD position={[0, 0, -14]} />
    <Fence position={[-11, 0, -4]} length={12} />
    <Fence position={[11, 0, -4]} length={12} />
    <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, 6]} receiveShadow>
      <planeGeometry args={[12, 300]} />
      <meshStandardMaterial map={roadTex()} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]} receiveShadow>
      <planeGeometry args={[3.2, 16]} />
      <meshStandardMaterial map={concreteTex([1, 5])} />
    </mesh>
    <Tree position={[-14, 0, -10]} seed={9} />
    <Tree position={[15, 0, -11]} seed={10} />
    <HouseHD position={[-30, 0, -16]} wall="#cfe0f0" roof="#3f4f6b" door="#1d3557" garage={false} />
    <HouseHD position={[28, 0, -16]} wall="#f0d5cf" roof="#5b4636" door="#2a9d8f" garage={false} />
    {/* rotating red/blue beacon glow on the street */}
    <pointLight position={[-6, 4, 8]} intensity={20 + Math.sin(t * 12) * 18} distance={20} color="#ff2a2a" />
    <pointLight position={[6, 4, 8]} intensity={20 - Math.sin(t * 12) * 18} distance={20} color="#2a6bff" />
    {children}
  </group>
);

const picketTex = () =>
  makeTexture("s3-picket", 64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
  });

/** Backyard: lawn, wooden fence around, back of the house, a tree and a barn-red shed. */
export const Backyard: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Sky top="#5fa8ff" bottom="#e6f3ff" fog={[90, 240]} />
    <Reflections intensity={0.45} />
    <Lights sun={[12, 20, 14]} sunIntensity={2.6} sunColor="#fff1d6" ambient={1} skyColor="#cfe6ff" ground="#5b7a3a" shadowSize={40} />
    <Plane size={[300, 300]} map={grassTex([50, 50])} />
    <HouseHD position={[0, 0, 30]} rotation={[0, Math.PI, 0]} garage={false} />
    {[-1, 1].map((s) => (
      <Fence key={s} position={[s * 30, 0, 0]} rotation={[0, Math.PI / 2, 0]} length={60} color="#b88a5a" />
    ))}
    <Fence position={[0, 0, -30]} length={60} color="#b88a5a" />
    <Tree position={[-22, 0, -20]} seed={4} />
    <Tree position={[22, 0, -24]} seed={6} />
    <Tree position={[-35, 0, -36]} seed={7} />
    <group position={[18, 0, -18]}>
      <Box size={[7, 5, 6]} color="#9b2226" map={brickTex("#9b2226", [2, 2], "#7a1a1d")} position={[0, 2.5, 0]} />
      <mesh position={[0, 6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[5.3, 2.5, 4]} />
        <meshStandardMaterial color="#3a2a22" roughness={0.8} />
      </mesh>
      <Box size={[2.2, 3.4, 0.2]} color="#f2f2f2" position={[0, 1.7, 3.05]} map={picketTex()} />
    </group>
    {children}
  </group>
);

/** Front of the family house with a driveway (car goes at ~[-12.5, 0, 9]). */
export const Driveway: React.FC<{ children?: React.ReactNode; fog?: [number, number]; ground?: number }> = ({ children, fog = [80, 220], ground = 300 }) => (
  <group>
    <Sky top="#5fa8ff" bottom="#e2f1ff" fog={fog} />
    <Reflections intensity={0.5} />
    <Lights sun={[12, 18, 14]} sunIntensity={2.6} sunColor="#fff1d6" ambient={1} skyColor="#cfe6ff" ground="#6b7a4a" shadowSize={26} target={[-6, 0, 6]} />
    <Plane size={[ground, ground]} map={grassTex([ground / 6, ground / 6])} />
    <HouseHD position={[0, 0, -6]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-12.5, 0.03, 9]} receiveShadow>
      <planeGeometry args={[9, 20]} />
      <meshStandardMaterial map={concreteTex([2, 4], "#bdb8ae")} roughness={0.85} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.8, 0.03, 6]} receiveShadow>
      <planeGeometry args={[2.6, 12]} />
      <meshStandardMaterial map={concreteTex([1, 4], "#c9c4ba")} roughness={0.85} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, 22]} receiveShadow>
      <planeGeometry args={[12, 300]} />
      <meshStandardMaterial map={roadTex()} />
    </mesh>
    <Tree position={[10, 0, 4]} seed={9} />
    <Tree position={[-26, 0, 0]} seed={10} />
    <HouseHD position={[34, 0, -8]} wall="#cfe0f0" roof="#3f4f6b" door="#1d3557" garage={false} />
    {/* mailbox */}
    <group position={[5, 0, 14]}>
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[0.2, 3.2, 0.2]} />
        <meshStandardMaterial color="#5a3b22" />
      </mesh>
      <mesh position={[0, 3.4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1]}>
        <capsuleGeometry args={[0.45, 1.1, 6, 12]} />
        <meshStandardMaterial color="#1d3557" roughness={0.4} metalness={0.4} />
      </mesh>
    </group>
    {children}
  </group>
);

const oceanTex = () =>
  makeTexture(
    "s3-ocean",
    512,
    512,
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0a6fa8");
      g.addColorStop(1, "#1aa3c9");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const r = rng(41);
      for (let i = 0; i < 700; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.3})`;
        ctx.lineWidth = 1 + r() * 2;
        const x = r() * w;
        const y = r() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 10, y - 4, x + 22 + r() * 20, y);
        ctx.stroke();
      }
    },
    { repeat: [30, 30] },
  );

const sandTex = () =>
  makeTexture(
    "s3-sand",
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#f1d9a6";
      ctx.fillRect(0, 0, w, h);
      const r = rng(43);
      for (let i = 0; i < 6000; i++) {
        ctx.fillStyle = r() > 0.5 ? `rgba(160,120,60,${r() * 0.2})` : `rgba(255,255,255,${r() * 0.3})`;
        ctx.fillRect(r() * w, r() * h, 2, 2);
      }
    },
    { repeat: [20, 20] },
  );

/** Hawaii: ocean (z<0 far), beach, palms, volcano, low sun. Beach line at z=0. */
export const Hawaii: React.FC<{ children?: React.ReactNode; t?: number }> = ({ children, t = 0 }) => (
  <group>
    <Sky top="#3fa0ff" bottom="#ffe2b0" fog={[120, 420]} />
    <Reflections intensity={0.5} />
    <Lights sun={[-20, 22, -30]} sunIntensity={2.6} sunColor="#ffe0b0" ambient={1.05} skyColor="#cfe9ff" ground="#c9a46a" shadowSize={40} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, -150]} receiveShadow>
      <planeGeometry args={[600, 300]} />
      <meshPhysicalMaterial map={oceanTex()} roughness={0.08} metalness={0.1} clearcoat={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 40]} receiveShadow>
      <planeGeometry args={[600, 80]} />
      <meshStandardMaterial map={sandTex()} roughness={0.95} />
    </mesh>
    {/* foam line */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.5 + Math.sin(t * 1.5) * 0.4]}>
      <planeGeometry args={[600, 1.2]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
    </mesh>
    {/* volcano island */}
    <mesh position={[-60, 0, -200]}>
      <coneGeometry args={[60, 48, 32, 1, true]} />
      <meshStandardMaterial color="#3f6b3a" roughness={0.95} flatShading />
    </mesh>
    <mesh position={[-60, 22, -200]}>
      <coneGeometry args={[14, 6, 24]} />
      <meshStandardMaterial color="#4a3a30" roughness={1} flatShading />
    </mesh>
    {/* sun disc */}
    <mesh position={[80, 60, -380]}>
      <circleGeometry args={[18, 40]} />
      <meshBasicMaterial color="#fff2c4" fog={false} toneMapped={false} />
    </mesh>
    {children}
  </group>
);

/** Kid's bedroom (night option): bed, desk with lamp, posters. */
export const BedroomHD: React.FC<{ children?: React.ReactNode; night?: boolean }> = ({ children, night }) => (
  <group>
    <RoomHD floor={woodTex("#b07a4a", [4, 6])} wall={wallpaperTex("#cfe3f5", "#bcd6ee", [6, 3])} warm={!night} window={[-6, 6.2, 0]}>
      <Bed position={[5, 0, -5.6]} />
      {/* desk + lamp */}
      <group position={[-3.5, 0, -8.2]}>
        <Box size={[6, 0.25, 2.6]} map={woodTex("#8a5a2e", [1, 1])} position={[0, 2.6, 0]} />
        {[-2.8, 2.8].map((x) => (
          <Box key={x} size={[0.25, 2.5, 2.4]} color="#7a4f28" position={[x, 1.25, 0]} />
        ))}
        <group position={[2.2, 2.72, -0.6]}>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.35, 0.4, 0.1, 20]} />
            <meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.8, 0]} rotation={[0, 0, 0.3]}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
            <meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[-0.45, 1.55, 0.2]} rotation={[0.4, 0, 0.9]}>
            <coneGeometry args={[0.35, 0.5, 20, 1, true]} />
            <meshStandardMaterial color="#e63946" side={THREE.DoubleSide} />
          </mesh>
          <pointLight position={[-0.7, 1.3, 0.5]} intensity={night ? 22 : 6} distance={9} color="#ffd59a" />
        </group>
      </group>
      <mesh position={[3, 7, -9.95]}>
        <planeGeometry args={[3, 4]} />
        <meshStandardMaterial map={signTex("DINO", "#2a9d8f", "#ffffff", 512, 640)} />
      </mesh>
      <mesh position={[-11.9, 6.5, -2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3, 4]} />
        <meshStandardMaterial map={signTex("ART", "#e76f51", "#ffffff", 512, 640)} />
      </mesh>
      <Plant position={[10.5, 0, -8.5]} seed={11} />
    </RoomHD>
    {night ? <pointLight position={[-6, 6, -8]} intensity={10} color="#7f9cff" distance={20} /> : null}
    {children}
  </group>
);
