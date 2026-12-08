// Reusable sets. Each one includes its own sky / lights so a shot only has to
// drop characters + camera in it.
import React from "react";
import * as THREE from "three";
import type { V3 } from "./Character";
import { Lights, Reflections, Sky } from "./Stage";
import {
  asphaltTex,
  brickTex,
  chalkboardTex,
  concreteTex,
  grassTex,
  paintTex,
  roadTex,
  tilesTex,
  wallpaperTex,
  windowTex,
  woodTex,
} from "./textures";
import {
  Bank,
  Box,
  CeilingFan,
  Chair,
  Counter,
  Crib,
  Desk,
  Facade,
  Fence,
  Fridge,
  House,
  Lamp,
  Lamppost,
  MetalDetector,
  PictureFrame,
  Sofa,
  Stars,
  Table,
  Tree,
  TV,
  Earth,
  Dish,
} from "./props";

const Plane: React.FC<{ size: [number, number]; map?: THREE.Texture; color?: string; position?: V3; rotation?: V3; rough?: number }> = ({
  size,
  map,
  color = "#fff",
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  rough = 0.85,
}) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial map={map ?? null} color={color} roughness={rough} />
  </mesh>
);

/** Generic interior: floor + back wall + side walls (+ optional ceiling). Open towards +z. */
export const Room: React.FC<{
  w?: number;
  d?: number;
  h?: number;
  floor: THREE.Texture;
  wall: THREE.Texture;
  ceiling?: string;
  window?: boolean;
  children?: React.ReactNode;
  warm?: boolean;
}> = ({ w = 24, d = 20, h = 11, floor, wall, ceiling, window = true, children, warm }) => (
  <group>
    <Sky top="#2a2a2a" bottom="#3a3a3a" />
    <Reflections intensity={0.5} />
    <Lights sun={[6, 16, 12]} sunIntensity={warm ? 1.9 : 2.1} sunColor={warm ? "#ffe2b8" : "#ffffff"} ambient={1.1} skyColor="#fff8ee" ground="#8a7a6a" shadowSize={16} />
    <pointLight position={[0, h - 1.5, 2]} intensity={25} distance={40} decay={1.4} color={warm ? "#ffd6a0" : "#fff4e6"} />
    <Plane size={[w, d + 20]} map={floor} position={[0, 0, 10]} rough={0.55} />
    <Plane size={[w, h]} map={wall} position={[0, h / 2, -d / 2]} rotation={[0, 0, 0]} />
    <Plane size={[d + 20, h]} map={wall} position={[-w / 2, h / 2, 10]} rotation={[0, Math.PI / 2, 0]} />
    <Plane size={[d + 20, h]} map={wall} position={[w / 2, h / 2, 10]} rotation={[0, -Math.PI / 2, 0]} />
    {ceiling ? <Plane size={[w, d + 20]} color={ceiling} position={[0, h, 10]} rotation={[Math.PI / 2, 0, 0]} /> : null}
    {/* baseboards */}
    <Box size={[w, 0.5, 0.15]} color="#f3f0ea" position={[0, 0.25, -d / 2 + 0.08]} />
    {window ? (
      <group position={[w * 0.25, h * 0.55, -d / 2 + 0.05]}>
        <Box size={[5.4, 4.4, 0.2]} color="#fafafa" />
        <mesh position={[0, 0, 0.11]}>
          <planeGeometry args={[5, 4]} />
          <meshStandardMaterial map={windowTex(false)} emissive="#bfe3ff" emissiveIntensity={0.35} roughness={0.1} />
        </mesh>
      </group>
    ) : null}
    {children}
  </group>
);

export const HospitalRoom: React.FC<{ fanSpin: number; children?: React.ReactNode }> = ({ fanSpin, children }) => (
  <Room floor={tilesTex("#e8f1f4", "#d6e6ec", [6, 8], "#b8c8cc")} wall={paintTex("#cfe8df", [2, 2])} ceiling="#f7f7f7" h={12}>
    <Crib position={[-3, 0, -4]} />
    <CeilingFan position={[0, 12, -1]} spin={fanSpin} />
    <Box size={[1.6, 5.5, 1.2]} color="#e8ecef" position={[-9.5, 2.75, -7.5]} />
    <Box size={[1.2, 0.9, 0.2]} color="#111" emissive="#0b3" position={[-9.5, 4.2, -6.85]} />
    <Box size={[2.4, 3.5, 0.1]} color="#ffffff" position={[6, 5.6, -9.9]} />
    {children}
  </Room>
);

export const Kitchen: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Room floor={tilesTex("#f2f2f2", "#2f3542", [6, 8])} wall={wallpaperTex("#fbe9c8", "#f6dcae", [6, 3])} warm>
    <Counter position={[-4, 0, -8.8]} w={10} />
    <Fridge position={[-10.5, 0, -8.5]} />
    <Table position={[0, 0, 0]} w={7} d={4} />
    <Chair position={[0, 0, -2.6]} />
    <Lamp position={[9.5, 0, -7.5]} />
    {children}
  </Room>
);

export const LivingRoom: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Room floor={woodTex("#b98552", [4, 6])} wall={wallpaperTex("#e9e3f2", "#ddd4ea", [6, 3])} warm window={false}>
    <Sofa position={[0, 0, -7.5]} />
    <Lamp position={[-6, 0, -8]} />
    <PictureFrame position={[-2.5, 6.8, -9.9]} color="#7ab6e0" />
    <PictureFrame position={[2.5, 6.8, -9.9]} color="#e0a96d" />
    <Box size={[3, 0.1, 0.8]} color="#6b4a2f" position={[7.5, 5.5, -9.6]} />
    {children}
  </Room>
);

export const Classroom: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Room floor={woodTex("#c9a06a", [4, 6])} wall={paintTex("#f1e6c8", [2, 2])} window>
    <group position={[-4, 6, -9.9]}>
      <Box size={[12.6, 5.6, 0.2]} color="#7a5a3a" />
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[12, 5]} />
        <meshStandardMaterial map={chalkboardTex("MAGNETS 101")} roughness={0.95} />
      </mesh>
    </group>
    {[-6, 0, 6].map((x) => [-3, 3].map((z) => <Desk key={`${x}${z}`} position={[x, 0, z]} />))}
    {children}
  </Room>
);

/** Outdoor base: sky, sun, ground */
export const Outdoor: React.FC<{ ground: THREE.Texture; children?: React.ReactNode; sunset?: boolean; groundSize?: number; fog?: [number, number] }> = ({ ground, children, sunset, groundSize = 200, fog = [60, 160] }) => (
  <group>
    <Sky top={sunset ? "#ff9a5a" : "#5fa8ff"} bottom={sunset ? "#ffe0b0" : "#dff0ff"} fog={fog} />
    <Reflections intensity={0.45} />
    <Lights sun={[10, 18, 12]} sunIntensity={2.6} sunColor={sunset ? "#ffd2a0" : "#fff3dc"} ambient={1} skyColor="#cfe6ff" ground="#6b7a4a" shadowSize={22} />
    <Plane size={[groundSize, groundSize]} map={ground} position={[0, -0.01, 0]} />
    {children}
  </group>
);

export const SchoolFront: React.FC<{ alarm?: number; showDetector?: boolean; children?: React.ReactNode; fog?: [number, number]; groundSize?: number }> = ({ alarm = 0, showDetector = true, children, fog, groundSize }) => (
  <Outdoor ground={concreteTex([40, 40])} fog={fog} groundSize={groundSize}>
    <Facade w={34} h={14} map={brickTex("#b5523b", [6, 3])} windows={[5, 2]} sign={{ text: "MAPLEWOOD SCHOOL", bg: "#1f4e8c", fg: "#ffffff" }} position={[0, 0, -14]} door="#2d4f7a" />
    <Plane size={[60, 30]} map={grassTex([10, 5])} position={[0, 0, -26]} />
    <Tree position={[-16, 0, -9]} seed={2} />
    <Tree position={[16, 0, -10]} seed={4} />
    <Fence position={[-12, 0, -6]} length={10} />
    <Fence position={[12, 0, -6]} length={10} />
    {showDetector ? <MetalDetector position={[0, 0, -2]} alarm={alarm} /> : null}
    {children}
  </Outdoor>
);

export const Playground: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Outdoor ground={asphaltTex([30, 30])}>
    <Facade w={40} h={14} map={brickTex("#b5523b", [7, 3])} windows={[6, 2]} position={[0, 0, -16]} door="#2d4f7a" />
    {/* court markings */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -2]}>
      <ringGeometry args={[5, 5.25, 64]} />
      <meshStandardMaterial color="#f5f5f5" />
    </mesh>
    <Box size={[30, 0.02, 0.25]} color="#f5f5f5" position={[0, 0.01, -2]} />
    <Fence position={[-18, 0, 0]} rotation={[0, Math.PI / 2, 0]} length={30} color="#9aa3ab" />
    <Tree position={[15, 0, -10]} seed={7} />
    {children}
  </Outdoor>
);

export const BankStreet: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Outdoor ground={concreteTex([40, 40], "#c4c0b8")}>
    {/* road along x, in front of the bank */}
    <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.01, 4]} receiveShadow>
      <planeGeometry args={[12, 200]} />
      <meshStandardMaterial map={roadTex()} roughness={0.9} />
    </mesh>
    <Box size={[200, 0.35, 0.4]} color="#9a968f" position={[0, 0.17, -2.1]} />
    <Box size={[200, 0.35, 0.4]} color="#9a968f" position={[0, 0.17, 10.1]} />
    <Bank position={[0, 0, -12]} />
    <Facade w={18} h={16} map={brickTex("#8d6e63", [4, 4])} windows={[3, 3]} position={[-22, 0, -11]} door={undefined} />
    <Facade w={18} h={13} map={brickTex("#a1887f", [4, 3])} windows={[3, 2]} position={[22, 0, -11]} door="#3b2a1f" />
    <Lamppost position={[-11, 0, -1]} />
    <Lamppost position={[11, 0, -1]} />
    {children}
  </Outdoor>
);

export const Suburb: React.FC<{ children?: React.ReactNode; sunset?: boolean; satellite?: React.ReactNode; houseX?: number; houseTilt?: number }> = ({ children, sunset, satellite, houseX = 0, houseTilt = 0 }) => (
  <Outdoor ground={grassTex([30, 30])} sunset={sunset}>
    <group position={[houseX, 0, 0]} rotation={[0, 0, houseTilt]}>
      <House position={[0, 0, -8]} />
      <Dish position={[4.5, 10.6, -6]} rotation={[0, 0.4, 0]} />
    </group>
    {satellite}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 3]} receiveShadow>
      <planeGeometry args={[3, 14]} />
      <meshStandardMaterial map={concreteTex([1, 5])} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.02, 12]} receiveShadow>
      <planeGeometry args={[10, 200]} />
      <meshStandardMaterial map={roadTex()} />
    </mesh>
    <Fence position={[-10, 0, 6]} length={14} />
    <Fence position={[10, 0, 6]} length={14} />
    <Tree position={[-12, 0, -4]} seed={9} />
    <Tree position={[13, 0, -5]} seed={10} />
    <House position={[-26, 0, -10]} wall="#cfe0f0" roof="#3f4f6b" />
    <House position={[26, 0, -10]} wall="#f0d5cf" roof="#5b4636" />
    {children}
  </Outdoor>
);

export const Space: React.FC<{ earthSpin?: number; children?: React.ReactNode }> = ({ earthSpin = 0, children }) => {
  return (
    <group>
      <Sky top="#02030a" bottom="#0a1030" />
      <Reflections intensity={0.3} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[30, 10, 20]} intensity={3.2} color="#fff6e8" />
      <Stars />
      <Earth position={[0, -38, -20]} radius={34} spin={earthSpin} />
      {children}
    </group>
  );
};

export { TV };
