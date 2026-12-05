// Canvas wrapper with the renderer settings every video uses.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useVideoConfig } from "remotion";

export const Scene3D: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows={{ type: THREE.PCFSoftShadowMap }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, preserveDrawingBuffer: true }}
      camera={{ fov: 38, position: [0, 4, 12] }}
    >
      {children}
    </ThreeCanvas>
  );
};
