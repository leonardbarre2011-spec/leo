// Shared "cinematic" post: UnrealBloom + colour grade (split toning, saturation, contrast, grain) + a camera-relative rim light.
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';

export function post3(A, GRADE) {
  const { THREE, renderer, scene, camera } = A;
  const sz = renderer.getSize(new THREE.Vector2());
  // MSAA render target: the composer otherwise drops the canvas antialiasing
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 8 });
  const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(sz.x, sz.y);
  comp.addPass(new RenderPass(scene, camera));
  // ground-truth ambient occlusion (contact shadows in creases, under chins, between props)
  const ao = new GTAOPass(scene, camera, sz.x, sz.y);
  ao.overrideVisibility = function () { const cache = this._visibilityCache; scene.traverse((o) => { cache.set(o, o.visible); const m = o.material; if (o.isPoints || o.isLine || o.isSprite || (m && !Array.isArray(m) && (m.depthWrite === false || m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.9)))) o.visible = false; }); };
  ao.updateGtaoMaterial({ radius: 1.4, distanceExponent: 1.6, thickness: 1.5, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
  ao.blendIntensity = 0.85; comp.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(sz.x / 2, sz.y / 2), 0.5, 0.6, 0.85); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, sat: { value: 1.1 }, con: { value: 1.05 }, shT: { value: new THREE.Vector3() }, hiT: { value: new THREE.Vector3() }, grain: { value: 0.03 }, vig: { value: 0.0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time, sat, con, grain, vig; uniform vec3 shT, hiT; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec2 px = vec2(1.0 / 1080.0, 1.0 / 1920.0); vec3 c0 = texture2D(tDiffuse, vUv).rgb; vec3 bl = (texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb) * 0.25; vec3 c = max(c0 + (c0 - bl) * 0.35, 0.0); float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5;
        c += shT * (1.0 - smoothstep(0.0, 0.55, l)) + hiT * smoothstep(0.45, 1.0, l);
        vec2 d = vUv - 0.5; c *= 1.0 - vig * dot(d, d) * 2.0;
        c += (hash(vUv * vec2(1080.0, 1920.0) + fract(time * 7.0) * 91.0) - 0.5) * grain;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
  });
  comp.addPass(grade);
  const rim = new THREE.DirectionalLight('#ffffff', 0); scene.add(rim); scene.add(rim.target);
  const dir = new THREE.Vector3();
  // soft camera-side fill so faces never fall into mud, warm-tinted per preset
  const fillL = new THREE.DirectionalLight('#ffe8d8', 0); scene.add(fillL); scene.add(fillL.target);
  window.__post = (t, sh) => {
    const g = GRADE[sh.light] || Object.values(GRADE)[0];
    bloom.strength = sh.bloom ?? g.bloom; bloom.threshold = g.thr; bloom.radius = 0.6;
    const u = grade.uniforms; u.time.value = t; u.sat.value = g.sat; u.con.value = g.con; u.shT.value.set(...g.sh); u.hiT.value.set(...g.hi); u.vig.value = g.vig || 0.15;
    camera.getWorldDirection(dir); rim.target.position.copy(camera.position).addScaledVector(dir, 14);
    rim.position.copy(rim.target.position).addScaledVector(dir, 60).add(new THREE.Vector3(0, 45, 0));
    rim.color.set(g.rimC || '#fff0d8'); rim.intensity = sh.rim ?? (g.rim ?? 1.4);
    fillL.target.position.copy(camera.position).addScaledVector(dir, 10); fillL.position.copy(camera.position).add(new THREE.Vector3(0, 3, 0)).addScaledVector(dir, -4);
    fillL.color.set(g.fillC || '#ffe8d8'); fillL.intensity = sh.fill ?? (g.fill ?? 0.45);
    ao.enabled = sh.ao !== false && g.ao !== false; ao.blendIntensity = sh.aoI ?? (g.aoI ?? 0.85);
    comp.render();
  };
}
