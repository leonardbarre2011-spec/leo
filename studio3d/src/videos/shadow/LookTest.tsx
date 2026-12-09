import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { CharacterHD as C } from "../../engine/CharacterHD";
import { castHD } from "../../engine/castHD";
import { m } from "../../engine/motion";
import { Cam, Reflections, Sky } from "../../engine/Stage";
import { NightLivingRoom, SunClassroom, SunsetStreet } from "../../engine/sets4";
import { ShadowDecal, Sun } from "../../engine/Polish";
import { PostFX } from "../../engine/PostFX";
import { dragonShadow } from "../../engine/shadowShapes";

export const LookTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Scene3D>
        {f === 0 ? (
          <NightLivingRoom keyTarget={[0, 1, -6]}>
            <C look={castHD.baby} position={[0, 0, -4]} pose={m.idle(0, 1)} expression="smug" />
            <ShadowDecal tex={dragonShadow(0)} position={[0.6, 4.4, -9.9]} size={[6, 9]} opacity={0.8} />
            <Cam pos={[0.5, 3.2, 6]} look={[0.2, 3.4, -6]} fov={46} />
          </NightLivingRoom>
        ) : f === 1 ? (
          <SunClassroom sun={1}>
            <C look={castHD.classmate} position={[-4, 0, 1]} rotation={[0, -0.6, 0]} pose={m.idle(0, 1)} />
            <C look={castHD.nerd} position={[1, 0, 3]} rotation={[0, -0.8, 0]} pose={m.idle(0, 1)} />
            <Cam pos={[6, 5, 13]} look={[-5, 3, -1]} fov={50} />
          </SunClassroom>
        ) : f === 2 ? (
          <SunsetStreet>
            <C look={castHD.dadHome} position={[0, 0, 1]} rotation={[0, 1.2, 0]} pose={m.walk(0.3, 1)} />
            <Cam pos={[-3, 3.5, 14]} look={[0, 2.5, 0]} fov={48} />
          </SunsetStreet>
        ) : f === 4 ? (
          <group>
            <Sun dir={[-0.55, 0.32, 0.75]} target={[0, 0, 0]} color="#ffb060" intensity={4.2} size={22} dist={50} />
            <hemisphereLight args={["#9ab4ff", "#6b4a3a", 0.45]} />
            <Sky top="#4f6fb8" bottom="#ffb070" fog={[40, 140]} />
            <Reflections intensity={0.35} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#cccccc" /></mesh>
            <C look={castHD.dadHome} position={[0, 0, 1]} rotation={[0, 1.2, 0]} pose={m.walk(0.3, 1)} />
            <Cam pos={[-3, 3.5, 14]} look={[0, 2.5, 0]} fov={48} />
          </group>
        ) : (
          <SunClassroom sun={0}>
            <C look={castHD.classmate} position={[0, 0, 0]} pose={m.idle(0, 1)} />
            <Cam pos={[-4, 5, 14]} look={[2, 3.4, -2]} fov={50} />
          </SunClassroom>
        )}
        <PostFX />
      </Scene3D>
    </AbsoluteFill>
  );
};
