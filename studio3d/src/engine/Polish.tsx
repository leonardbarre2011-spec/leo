// "Max polish" lighting toolkit: post-processing stack (AO, bloom, depth of field, grade, tone map),
// three-point light rig with soft shadows, fake volumetric light shafts and glowing practicals.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Bloom, BrightnessContrast, DepthOfField, EffectComposer, HueSaturation, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { V3 } from "./Character";
import { makeTexture } from "./textures";

/** Post stack. focus = world-space point to keep sharp (enables DOF), bokeh = blur amount (0 = off). */
export const Post: React.FC<{ bloom?: number; ao?: number; focus?: V3; bokeh?: number; sat?: number; contrast?: number; bright?: number; vignette?: number }> = ({ bloom = 0.6, ao = 1, focus, bokeh = 0, sat = 0.08, contrast = 0.06, bright = 0, vignette = 0.35 }) => (
  <EffectComposer multisampling={0} enableNormalPass={false}>
    <N8AO aoRadius={1.2} intensity={2.2 * ao} distanceFalloff={0.6} quality="high" halfRes={false} />
    {focus && bokeh > 0 ? <DepthOfField target={new THREE.Vector3(...focus)} focalLength={0.02} bokehScale={bokeh} height={960} /> : <></>}
    <Bloom intensity={bloom} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur radius={0.7} />
    <HueSaturation saturation={sat} />
    <BrightnessContrast brightness={bright} contrast={contrast} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <Vignette offset={0.32} darkness={vignette} />
    <SMAA />
  </EffectComposer>
);

/** Soft-shadow spotlight aimed at a target (key / rim / practical). */
export const Spot: React.FC<{ pos: V3; target: V3; color?: string; intensity?: number; angle?: number; penumbra?: number; shadow?: boolean; distance?: number; decay?: number }> = ({ pos, target, color = "#ffffff", intensity = 200, angle = 0.5, penumbra = 0.8, shadow = true, distance = 0, decay = 2 }) => {
  const l = useMemo(() => {
    const s = new THREE.SpotLight(color, intensity, distance, angle, penumbra, decay);
    s.castShadow = shadow;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.bias = -0.0002;
    s.shadow.normalBias = 0.02;
    s.shadow.radius = 6;
    s.shadow.camera.near = 0.5;
    s.shadow.camera.far = 120;
    return s;
  }, [color, intensity, angle, penumbra, shadow, distance, decay]);
  useLayoutEffect(() => {
    l.position.set(...pos);
    l.target.position.set(...target);
    l.target.updateMatrixWorld();
  }, [l, pos, target]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};

const beamTex = () =>
  makeTexture("light-beam", 64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.5, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const s = ctx.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, "rgba(0,0,0,1)");
    s.addColorStop(0.25, "rgba(0,0,0,0)");
    s.addColorStop(0.75, "rgba(0,0,0,0)");
    s.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, w, h);
  });

/** Fake volumetric shaft: additive soft quad stack from `from` toward `to`. */
export const Shaft: React.FC<{ from: V3; to: V3; width?: number; color?: string; opacity?: number }> = ({ from, to, width = 1.4, color = "#fff2cc", opacity = 0.25 }) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group position={mid.toArray() as V3} rotation={[e.x, e.y, e.z]}>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r) => (
        <mesh key={r} rotation={[0, r, 0]}>
          <planeGeometry args={[width, len]} />
          <meshBasicMaterial map={beamTex()} color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Emissive practical bulb + matching point light (blooms nicely). */
export const Practical: React.FC<{ position: V3; color?: string; intensity?: number; r?: number; distance?: number }> = ({ position, color = "#ffd08a", intensity = 30, r = 0.18, distance = 14 }) => (
  <group position={position}>
    <mesh>
      <sphereGeometry args={[r, 16, 12]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
    <pointLight color={color} intensity={intensity} distance={distance} decay={2} />
  </group>
);

/** Silhouette decal ("shadow") lying on a wall or floor: dark, soft-edged, multiply-like. */
export const ShadowDecal: React.FC<{ tex: THREE.Texture; position: V3; rotation?: V3; size: [number, number]; opacity?: number; color?: string }> = ({ tex, position, rotation = [0, 0, 0], size, opacity = 0.75, color = "#0d0a1a" }) => (
  <mesh position={position} rotation={rotation} renderOrder={2}>
    <planeGeometry args={size} />
    <meshBasicMaterial color={color} alphaMap={tex} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />
  </mesh>
);

/** Directional "sun" with a tight, high-res soft shadow frustum around `target`. */
export const Sun: React.FC<{ dir: V3; target?: V3; color?: string; intensity?: number; size?: number; dist?: number; shadow?: boolean }> = ({ dir, target = [0, 0, 0], color = "#ffd9a0", intensity = 3, size = 16, dist = 40, shadow = true }) => {
  const l = useMemo(() => {
    const s = new THREE.DirectionalLight(color, intensity);
    s.castShadow = shadow;
    s.shadow.mapSize.set(2048, 2048);
    s.shadow.bias = -0.0003;
    s.shadow.normalBias = 0.025;
    s.shadow.radius = 3;
    const c = s.shadow.camera;
    c.left = -size;
    c.right = size;
    c.top = size;
    c.bottom = -size;
    c.near = 0.5;
    c.far = dist * 2.5;
    return s;
  }, [color, intensity, size, dist, shadow]);
  useLayoutEffect(() => {
    const d = new THREE.Vector3(...dir).normalize().multiplyScalar(dist);
    l.position.set(target[0] + d.x, target[1] + d.y, target[2] + d.z);
    l.target.position.set(...target);
    l.target.updateMatrixWorld();
    l.shadow.camera.updateProjectionMatrix();
  }, [l, dir, target, dist]);
  return (
    <>
      <primitive object={l} />
      <primitive object={l.target} />
    </>
  );
};
