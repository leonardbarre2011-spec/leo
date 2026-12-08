// Stage: lighting, reflections (environment map), sky and camera.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { V3 } from "./Character";
import { noise } from "./anim";
import { skyTex } from "./textures";

/** Studio reflections so metal / plastic look real. Generated once, offline. */
export const Reflections: React.FC<{ intensity?: number }> = ({ intensity = 0.6 }) => {
  const { gl, scene } = useThree();
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const t = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return t;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = intensity;
  }, [scene, env, intensity]);
  return null;
};

export const Sky: React.FC<{ top: string; bottom: string; fog?: [number, number] }> = ({ top, bottom, fog }) => {
  const { scene } = useThree();
  const tex = skyTex(top, bottom);
  useLayoutEffect(() => {
    scene.background = tex;
    scene.fog = fog ? new THREE.Fog(bottom, fog[0], fog[1]) : null;
  }, [scene, tex, fog, bottom]);
  return null;
};

export const Lights: React.FC<{
  sun?: V3;
  sunColor?: string;
  sunIntensity?: number;
  ambient?: number;
  ground?: string;
  skyColor?: string;
  shadowSize?: number;
  target?: V3;
}> = ({ sun = [8, 14, 10], sunColor = "#fff4e0", sunIntensity = 2.4, ambient = 0.9, ground = "#6b5a48", skyColor = "#cfe6ff", shadowSize = 14, target = [0, 0, 0] }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(sunColor, sunIntensity);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.03;
    l.shadow.radius = 4;
    const c = l.shadow.camera;
    c.left = -shadowSize;
    c.right = shadowSize;
    c.top = shadowSize;
    c.bottom = -shadowSize;
    c.near = 0.5;
    c.far = 80;
    return l;
  }, [sunColor, sunIntensity, shadowSize]);
  useLayoutEffect(() => {
    light.position.set(target[0] + sun[0], target[1] + sun[1], target[2] + sun[2]);
    light.target.position.set(...target);
    light.target.updateMatrixWorld();
  }, [light, sun, target]);
  return (
    <>
      <hemisphereLight args={[skyColor, ground, ambient]} />
      <primitive object={light} />
      <primitive object={light.target} />
      {/* soft rim light from behind for depth */}
      <directionalLight position={[target[0] - 6, target[1] + 6, target[2] - 10]} intensity={0.7} color="#bcd4ff" />
    </>
  );
};

/** Camera. `shake` is in world units, driven by the frame. */
export const Cam: React.FC<{ pos: V3; look: V3; fov?: number; shake?: number; roll?: number; far?: number }> = ({ pos, look, fov = 38, shake = 0, roll = 0, far = 400 }) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const sx = shake * noise(frame * 1.9);
    const sy = shake * noise(frame * 2.3 + 10);
    cam.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(look[0] + sx * 0.5, look[1] + sy * 0.5, look[2]);
    cam.fov = fov;
    cam.aspect = width / height;
    cam.near = far > 400 ? 0.5 : 0.1;
    cam.far = far;
    cam.updateProjectionMatrix();
  });
  return null;
};
