// Test composition: the whole cast side by side.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Scene3D } from "./Scene3D";
import { Cam, Lights, Reflections, Sky } from "./Stage";
import { Character } from "./Character";
import { cast } from "./cast";
import { poses } from "./anim";
import { concreteTex } from "./textures";

export const Lineup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = [
    { l: cast.robber, e: "neutral" as const, p: poses.idle(t) },
    { l: cast.nurse, e: "smile" as const, p: poses.reachUp() },
    { l: cast.kevin, e: "grin" as const, p: poses.flex() },
    { l: cast.son, e: "smile" as const, p: poses.raiseR() },
    { l: cast.dad, e: "smug" as const, p: poses.smug() },
    { l: cast.girl, e: "love" as const, p: poses.walk(t) },
    { l: cast.babySon, e: "shock" as const, p: poses.spread() },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene3D>
        <Sky top="#7fb8ff" bottom="#e9f4ff" />
        <Reflections />
        <Lights />
        <Cam pos={[0, 6, 34]} look={[0, 2.8, 0]} fov={36} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial map={concreteTex([12, 12])} roughness={0.9} />
        </mesh>
        {list.map((c, i) => (
          <Character key={i} look={c.l} expression={c.e} pose={c.p} position={[(i - 3) * 3.3, 0, 0]} blinkSeed={i} />
        ))}
      </Scene3D>
    </AbsoluteFill>
  );
};
