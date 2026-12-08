// Test composition for CharacterHD.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Scene3D } from "./Scene3D";
import { Cam, Lights, Reflections, Sky } from "./Stage";
import { CharacterHD } from "./CharacterHD";
import { castHD } from "./castHD";
import { blend, into, layer, m } from "./motion";
import { concreteTex } from "./textures";

export const LineupHD: React.FC<{ close?: number }> = ({ close = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const list = [
    { l: castHD.dad, e: "smug" as const, p: layer(m.idle(t, 4), blend({}, m.pointCam(), into(t, 0.5))) },
    { l: castHD.strongSon, e: "grin" as const, p: layer(m.idle(t, 3), blend({}, m.flex(), into(t, 0.2))) },
    { l: castHD.mom, e: "smile" as const, p: m.idle(t, 2) },
    { l: castHD.general, e: "angry" as const, p: layer(m.idle(t, 1), m.handsHips()) },
    { l: castHD.soldier, e: "neutral" as const, p: m.idle(t, 5) },
    { l: castHD.promGirl, e: "love" as const, p: m.idle(t, 6) },
    { l: castHD.teacher, e: "angry" as const, p: m.idle(t, 7) },
    { l: castHD.kid5, e: "shock" as const, p: layer(m.idle(t, 8), m.armsUp()) },
  ];
  const sel = list[close - 1];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Scene3D>
        <Sky top="#7fb8ff" bottom="#e9f4ff" />
        <Reflections />
        <Lights />
        {sel ? <Cam pos={[(close - 4.5) * 3.2 + 1.2, 5.2 * sel.l.size, 5.5]} look={[(close - 4.5) * 3.2, 4.4 * sel.l.size, 0]} fov={34} /> : <Cam pos={[0, 5, 30]} look={[0, 2.8, 0]} fov={38} />}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial map={concreteTex([12, 12])} roughness={0.9} />
        </mesh>
        {list.map((c, i) => (
          <CharacterHD key={i} look={c.l} expression={c.e} pose={c.p} position={[(i - 3.5) * 3.2, 0, 0]} blinkSeed={i} glow={i === 1 ? 0.9 : 0} />
        ))}
      </Scene3D>
    </AbsoluteFill>
  );
};
