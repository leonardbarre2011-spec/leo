// Hand-rolled post stack (the postprocessing library renders black under headless swangle):
// HDR scene → bright-pass → 2-level separable gaussian bloom → composite with grade (saturation,
// contrast, warmth, lift), vignette, film grain, ACES tone map + sRGB (via three's shader chunks).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";

const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const BRIGHT = /* glsl */ `
uniform sampler2D tSrc; uniform float threshold; uniform float knee; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb;
  // sanitise NaN / Inf pixels (degenerate specular) so bloom can't smear them into blobs
  if (any(notEqual(c, c)) || any(greaterThan(c, vec3(60.0)))) c = vec3(0.0);
  c = min(c, vec3(10.0));
  float l = max(c.r, max(c.g, c.b));
  float soft = clamp(l - threshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-4);
  float w = max(soft, l - threshold) / max(l, 1e-4);
  gl_FragColor = vec4(c * w, 1.0);
}`;

const BLUR = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 dir; varying vec2 vUv;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 0.227027;
  s += texture2D(tSrc, vUv + dir * 1.3846).rgb * 0.3162162;
  s += texture2D(tSrc, vUv - dir * 1.3846).rgb * 0.3162162;
  s += texture2D(tSrc, vUv + dir * 3.2307).rgb * 0.0702703;
  s += texture2D(tSrc, vUv - dir * 3.2307).rgb * 0.0702703;
  gl_FragColor = vec4(s, 1.0);
}`;

const COMPOSITE = /* glsl */ `
uniform sampler2D tScene; uniform sampler2D tBloomA; uniform sampler2D tBloomB;
uniform float bloom; uniform float sat; uniform float contrast; uniform float warm; uniform float lift;
uniform float vignette; uniform float grain; uniform float seed; uniform float exposure; uniform vec2 res;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
void main(){
  vec3 c = texture2D(tScene, vUv).rgb;
  if (any(notEqual(c, c)) || any(greaterThan(c, vec3(60.0)))) c = vec3(0.0);
  vec3 b = texture2D(tBloomA, vUv).rgb * 0.6 + texture2D(tBloomB, vUv).rgb * 0.9;
  c += b * bloom;
  c *= exposure;
  // white balance / warmth
  c *= vec3(1.0 + warm * 0.06, 1.0 + warm * 0.01, 1.0 - warm * 0.07);
  // saturation
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(L), c, 1.0 + sat);
  // contrast around mid-grey (in linear-ish space)
  c = max(vec3(0.0), (c - 0.18) * (1.0 + contrast) + 0.18);
  // shadow lift tinted cool
  c += lift * vec3(0.012, 0.016, 0.03);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // vignette + grain after tone mapping
  vec2 d = vUv - 0.5; d.x *= res.x / res.y;
  float v = smoothstep(0.85, 0.25, length(d));
  gl_FragColor.rgb *= mix(1.0 - vignette, 1.0, v);
  gl_FragColor.rgb += (hash(vUv * res) - 0.5) * grain;
}`;

export type PostProps = { bloom?: number; threshold?: number; sat?: number; contrast?: number; warm?: number; lift?: number; vignette?: number; grain?: number; exposure?: number };

export const PostFX: React.FC<PostProps> = ({ bloom = 0.7, threshold = 0.9, sat = 0.12, contrast = 0.1, warm = 0.3, lift = 1, vignette = 0.38, grain = 0.025, exposure = 1 }) => {
  const { gl, size } = useThree();
  const frame = useCurrentFrame();
  const W = Math.round(size.width * Math.min(gl.getPixelRatio(), 1));
  const H = Math.round(size.height * Math.min(gl.getPixelRatio(), 1));

  const res = useMemo(() => {
    const mk = (w: number, h: number, depth = false) => {
      const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: depth, samples: depth ? 4 : 0 });
      rt.texture.minFilter = THREE.LinearFilter;
      rt.texture.magFilter = THREE.LinearFilter;
      return rt;
    };
    const scene = mk(W, H, true);
    const a1 = mk(W / 4, H / 4);
    const b1 = mk(W / 4, H / 4);
    const a2 = mk(W / 12, H / 12);
    const b2 = mk(W / 12, H / 12);
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const mat = (frag: string, uniforms: Record<string, THREE.IUniform>, tone = false) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: tone });
    const bright = mat(BRIGHT, { tSrc: { value: null }, threshold: { value: 0.9 }, knee: { value: 0.5 } });
    const blur = mat(BLUR, { tSrc: { value: null }, dir: { value: new THREE.Vector2() } });
    const comp = mat(
      COMPOSITE,
      {
        tScene: { value: scene.texture },
        tBloomA: { value: a1.texture },
        tBloomB: { value: a2.texture },
        bloom: { value: 0.7 },
        sat: { value: 0 },
        contrast: { value: 0 },
        warm: { value: 0 },
        lift: { value: 0 },
        vignette: { value: 0 },
        grain: { value: 0 },
        seed: { value: 0 },
        exposure: { value: 1 },
        res: { value: new THREE.Vector2(W, H) },
      },
      true,
    );
    const quad = new THREE.Mesh(quadGeo, bright);
    quad.frustumCulled = false;
    const qScene = new THREE.Scene();
    qScene.add(quad);
    const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    return { scene, a1, b1, a2, b2, bright, blur, comp, quad, qScene, qCam };
  }, [W, H]);

  useFrame((state) => {
    const r = res;
    const pass = (m: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) => {
      r.quad.material = m;
      gl.setRenderTarget(target);
      gl.render(r.qScene, r.qCam);
    };
    // 1. scene → HDR target
    gl.setRenderTarget(r.scene);
    gl.clear();
    gl.render(state.scene, state.camera);
    // 2. bright pass → a1
    r.bright.uniforms.tSrc.value = r.scene.texture;
    r.bright.uniforms.threshold.value = threshold;
    pass(r.bright, r.a1);
    // 3. blur level 1 (quarter res)
    const blurTo = (src: THREE.WebGLRenderTarget, tmp: THREE.WebGLRenderTarget, dst: THREE.WebGLRenderTarget, w: number, h: number, spread: number) => {
      r.blur.uniforms.tSrc.value = src.texture;
      r.blur.uniforms.dir.value.set(spread / w, 0);
      pass(r.blur, tmp);
      r.blur.uniforms.tSrc.value = tmp.texture;
      r.blur.uniforms.dir.value.set(0, spread / h);
      pass(r.blur, dst);
    };
    blurTo(r.a1, r.b1, r.a1, W / 4, H / 4, 1.5);
    blurTo(r.a1, r.b1, r.a1, W / 4, H / 4, 2.5);
    // 4. level 2 (wide glow) from level 1
    blurTo(r.a1, r.b2, r.a2, W / 12, H / 12, 1.5);
    blurTo(r.a2, r.b2, r.a2, W / 12, H / 12, 2.5);
    // 5. composite to screen
    const u = r.comp.uniforms;
    u.bloom.value = bloom;
    u.sat.value = sat;
    u.contrast.value = contrast;
    u.warm.value = warm;
    u.lift.value = lift;
    u.vignette.value = vignette;
    u.grain.value = grain;
    u.seed.value = (frame % 97) * 0.37;
    u.exposure.value = exposure;
    pass(r.comp, null);
  }, 1);
  return null;
};
