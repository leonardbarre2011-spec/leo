// More sets: kid bedroom, Texas desert, stormy outdoors.
import React from "react";
import { Room, Outdoor } from "./sets";
import { Lights, Reflections, Sky } from "./Stage";
import { Bed, Cactus, Door, Mesa, Nightstand, Poster, Rug } from "./props2";
import { Box, Lamp } from "./props";
import { makeTexture, rng, wallpaperTex, woodTex } from "./textures";
import type { V3 } from "./Character";

/** Kid bedroom. Bed at (0,0,-4) head against the back wall. */
export const Bedroom: React.FC<{ children?: React.ReactNode; bed?: boolean; blanket?: number; bedPos?: V3; night?: boolean }> = ({ children, bed = true, blanket = 1, bedPos = [0, 0, -5.6], night }) => (
  <Room floor={woodTex("#b07a4a", [4, 6])} wall={wallpaperTex("#cfe3f5", "#bcd6ee", [6, 3])} window warm={!night}>
    {night ? <pointLight position={[0, 6, 2]} intensity={10} color="#8fb0ff" distance={30} /> : null}
    {bed ? <Bed position={bedPos} blanket={blanket} /> : null}
    <Nightstand position={[3.6, 0, -8.6]} />
    <Rug position={[0, 0.02, 1]} />
    <Poster text="GAME" bg="#e63946" position={[-6, 6.2, -9.95]} />
    <Poster text="NBA" bg="#1d3557" position={[-8.6, 6.4, -9.95]} />
    <Door position={[-11.9, 0, -3]} rotation={[0, Math.PI / 2, 0]} />
    <Box size={[3, 2, 2]} color="#f4a261" position={[8.5, 1, -8]} r={0.15} />
    {children}
  </Room>
);

const sandTex = () =>
  makeTexture("sand", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e3b77c";
    ctx.fillRect(0, 0, w, h);
    const r = rng(61);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = `rgba(${150 + r() * 80},${100 + r() * 60},${50 + r() * 40},0.25)`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
    ctx.strokeStyle = "rgba(160,110,60,0.25)";
    ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x / 40 + y) * 6);
      ctx.stroke();
    }
  }, { repeat: [30, 30] });

export const Desert: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Sky top="#ff8a4c" bottom="#ffe1a8" fog={[50, 170]} />
    <Reflections intensity={0.4} />
    <Lights sun={[-14, 10, 8]} sunColor="#ffc890" sunIntensity={2.8} ambient={0.9} skyColor="#ffd9b0" ground="#a0603a" shadowSize={22} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial map={sandTex()} roughness={1} />
    </mesh>
    <Mesa position={[-30, 0, -70]} w={40} h={18} />
    <Mesa position={[35, 0, -85]} w={34} h={14} />
    <Mesa position={[70, 0, -60]} w={26} h={20} />
    <Cactus position={[-9, 0, -6]} seed={1} />
    <Cactus position={[10, 0, -10]} seed={2} />
    <Cactus position={[-16, 0, -18]} seed={3} />
    <Cactus position={[18, 0, -24]} seed={4} />
    {/* sun disc */}
    <mesh position={[-60, 22, -150]}>
      <circleGeometry args={[12, 48]} />
      <meshBasicMaterial color="#fff2c4" />
    </mesh>
    {children}
  </group>
);

/** Dark stormy outdoors for the tornado. */
export const Storm: React.FC<{ children?: React.ReactNode; ground: React.ReactNode }> = ({ children, ground }) => (
  <group>
    <Sky top="#2e3440" bottom="#7c8590" fog={[30, 120]} />
    <Reflections intensity={0.3} />
    <Lights sun={[8, 20, 10]} sunColor="#d6dde6" sunIntensity={1.6} ambient={0.8} skyColor="#9aa5b1" ground="#3d4a3a" shadowSize={24} />
    {ground}
    {children}
  </group>
);

export { Outdoor, Lamp };
