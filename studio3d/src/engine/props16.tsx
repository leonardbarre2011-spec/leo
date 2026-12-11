// "Spirit animal" props: wraps any prop in a glowing ghost material (fresnel rim, soft core, drifting
// scanlines, additive), plus floating motes, a soft ground glow and a real coloured light. A lion mane.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./Character";

type G = { position?: V3; rotation?: V3; scale?: number | V3 };

const VERT = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 mv = viewMatrix * w;
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uK; uniform float uT;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
  float scan = 0.85 + 0.15 * sin(vW.y * 26.0 - uT * 5.0);
  vec3 c = uColor * (0.06 + 2.2 * f) * scan * uK;
  gl_FragColor = vec4(c, clamp((0.1 + 0.9 * f) * uK, 0.0, 1.0));
}`;

const makeMat = () =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: { uColor: { value: new THREE.Color() }, uK: { value: 1 }, uT: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    toneMapped: false,
  });

const moteTex = (() => {
  let tex: THREE.Texture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    tex = new THREE.CanvasTexture(c);
    return tex;
  };
})();

/** k: 0 hidden … 1 full. h: rough height of the animal (for motes/light placement). */
export const Spirit: React.FC<G & { t: number; color: string; k?: number; h?: number; light?: number; inner?: number; children: React.ReactNode }> = ({ t, color, k = 1, h = 2, light = 1, inner = 0.35, children, ...g }) => {
  const ref = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const mat = useMemo(makeMat, []);
  mat.uniforms.uColor.value.set(color);
  mat.uniforms.uK.value = k;
  mat.uniforms.uT.value = t;
  useLayoutEffect(() => {
    // ghost shell: same geometry, rim-only additive glow
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.material !== mat) {
        m.material = mat;
        m.castShadow = false;
        m.receiveShadow = false;
        m.renderOrder = 2;
      }
    });
    // body: real materials, tinted emissive so the animal glows from within
    body.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const cur = m.material as THREE.MeshStandardMaterial;
      if (!cur || Array.isArray(cur)) return;
      if (m.userData.spiritSrc !== cur) {
        const c2 = cur.clone();
        m.userData.spiritSrc = c2;
        m.material = c2;
      }
      const mm = m.material as THREE.MeshStandardMaterial;
      if (mm.emissive) {
        mm.emissive.set(color);
        mm.emissiveIntensity = inner * k;
      }
      mm.transparent = k < 1;
      mm.opacity = Math.min(1, k);
    });
  });
  const motes = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: Math.sin(i * 2.3) * 0.7, z: Math.cos(i * 1.7) * 0.6, o: (i * 0.137) % 1, s: 0.08 + (i % 4) * 0.04 })), []);
  if (k <= 0.01) return null;
  const c = new THREE.Color(color);
  return (
    <group {...g}>
      <group ref={body}>{children}</group>
      <group ref={ref} scale={1.015}>{children}</group>
      {motes.map((p, i) => {
        const life = (t * 0.35 + p.o) % 1;
        return (
          <sprite key={i} position={[p.x * h * 0.6, life * h * 1.3, p.z * h * 0.5]} scale={p.s * h * 0.5 * Math.sin(life * Math.PI)}>
            <spriteMaterial map={moteTex()} color={c.clone().multiplyScalar(2.2 * k)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      })}
      {/* ground glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[h * 0.6, 40]} />
        <meshBasicMaterial map={moteTex()} color={c.clone().multiplyScalar(0.45 * k)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {light > 0 && <pointLight position={[0, h * 0.55, h * 0.4]} color={color} intensity={(4 + h * 2.5) * k * light} distance={h * 4 + 4} decay={2} />}
    </group>
  );
};

/** lion mane: ring of tufts, placed around a head centre (fits the Cat head at [0,1.2,0.12]) */
export const Mane: React.FC<G & { color?: string }> = ({ color = "#b5651d", ...g }) => (
  <group {...g}>
    {Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, -0.08]} rotation={[0, 0, a - Math.PI / 2]}>
          <coneGeometry args={[0.16, 0.5, 6]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      );
    })}
    <mesh position={[0, 0, -0.15]}>
      <sphereGeometry args={[0.5, 20, 14]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  </group>
);
