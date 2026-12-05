// Test composition for the R6 rig and its motion library.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Scene3D } from "./Scene3D";
import { Cam, Lights, Reflections, Sky } from "./Stage";
import { CharacterR6 } from "./CharacterR6";
import { cast } from "./cast";
import { blend, headLag, into, layer, m } from "./motion";
import { concreteTex } from "./textures";

export const LineupR6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = [
    { l: cast.robber, e: "neutral" as const, p: m.idle(t, 1) },
    { l: cast.nurse, e: "smile" as const, p: layer(m.idle(t, 2), blend({}, m.shrug(), into(t, 0.3))) },
    { l: cast.kevin, e: "grin" as const, p: layer(m.idle(t, 3), blend({}, m.flex(), into(t, 0.2))) },
    { l: cast.son, e: "smile" as const, p: headLag((tt) => m.walk(tt), t) },
    { l: cast.dad, e: "smug" as const, p: layer(m.idle(t, 4), blend({}, m.pointCam(), into(t, 0.5))) },
    { l: cast.girl, e: "love" as const, p: layer(m.idle(t, 5), m.handsHips()) },
    { l: cast.babySon, e: "shock" as const, p: layer(m.idle(t, 6), m.armsUp()) },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene3D>
        <Sky top="#7fb8ff" bottom="#e9f4ff" />
        <Reflections />
        <Lights />
        <Cam pos={[0, 5, 30]} look={[0, 2.8, 0]} fov={36} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial map={concreteTex([12, 12])} roughness={0.9} />
        </mesh>
        {list.map((c, i) => (
          <CharacterR6 key={i} look={c.l} expression={c.e} pose={c.p} position={[(i - 3) * 3.4, 0, 0]} blinkSeed={i} />
        ))}
      </Scene3D>
    </AbsoluteFill>
  );
};
