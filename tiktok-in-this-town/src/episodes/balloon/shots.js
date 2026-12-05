// Episode: "In this town, everybody lives in a hot air balloon." New cast (cast3), hand-built sky village, bloom + colour grade.
import { lib } from '../common.js';
import { kit } from '../kit.js';
import { cast3 } from '../cast3.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, clamp, rand, scene, canvasTex, glow, PRESETS, renderer, camera, mouthAt } = A;
  const L = lib(A); const K = kit(A, L); const { pop } = K;
  const C3 = cast3(A); const { pip, nana, fig, lulu, mayor, folk } = C3; const [chef, rosa, tiko, gus] = folk;
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);

  PRESETS.goldenB = { top: '#2f5fa8', bot: '#ffc69a', sun: '#ffc780', sunI: 3.3, hs: '#a8d4ff', hg: '#ffb898', hI: 1.25, fog: '#f4c8ae', elev: 0.32, az: 0.9, night: false, exp: 1.0 };
  PRESETS.dayB = { top: '#3a86e8', bot: '#d8eeff', sun: '#fff0d0', sunI: 3.0, hs: '#cfe8ff', hg: '#ffd8b8', hI: 1.3, fog: '#dcebfa', elev: 0.75, az: 0.6, night: false, exp: 1.04 };
  PRESETS.duskB = { top: '#272a6e', bot: '#ff8f6a', sun: '#ff9a6a', sunI: 2.2, hs: '#8a8ad8', hg: '#ff9a8a', hI: 1.05, fog: '#c98aa2', elev: 0.1, az: -0.9, night: false, exp: 1.05 };
  PRESETS.nightB = { top: '#050922', bot: '#1c2c62', sun: '#9ab0ff', sunI: 0.9, hs: '#4a5aa8', hg: '#2a2a4a', hI: 0.95, fog: '#141e48', elev: 0.8, az: -0.6, night: true, exp: 1.15 };
  PRESETS.cloudB = { top: '#5a6890', bot: '#9aa6c8', sun: '#c0c8ff', sunI: 0.7, hs: '#b8c4e0', hg: '#6a7aa0', hI: 1.5, fog: '#7a88b0', elev: 0.8, az: -0.6, night: true, exp: 1.1 };
  PRESETS.groundB = { top: '#03050f', bot: '#101a3e', sun: '#8aa0ff', sunI: 0.7, hs: '#3a4a90', hg: '#1a1a30', hI: 0.9, fog: '#0e1636', elev: 0.8, az: -0.6, night: true, exp: 1.2 };
  const GRADE = {
    goldenB: { bloom: 0.55, thr: 0.8, sat: 1.12, con: 1.05, sh: [-0.025, 0.01, 0.045], hi: [0.045, 0.015, -0.03] },
    dayB: { bloom: 0.4, thr: 0.88, sat: 1.1, con: 1.04, sh: [-0.02, 0.0, 0.035], hi: [0.03, 0.012, -0.02] },
    duskB: { bloom: 0.7, thr: 0.7, sat: 1.12, con: 1.06, sh: [-0.01, -0.01, 0.06], hi: [0.05, 0.01, -0.02] },
    nightB: { bloom: 1.0, thr: 0.55, sat: 1.15, con: 1.08, sh: [-0.01, 0.0, 0.05], hi: [0.06, 0.03, -0.02] },
    cloudB: { bloom: 0.6, thr: 0.6, sat: 1.0, con: 1.0, sh: [-0.01, 0.0, 0.04], hi: [0.02, 0.01, 0.0] },
    groundB: { bloom: 1.15, thr: 0.45, sat: 1.18, con: 1.08, sh: [-0.01, 0.0, 0.05], hi: [0.07, 0.035, -0.02] },
  };

  // ================================================================= post: bloom + grade
  const sz = renderer.getSize(new THREE.Vector2());
  const comp = new EffectComposer(renderer); comp.setPixelRatio(1); comp.setSize(sz.x, sz.y);
  comp.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(sz.x / 2, sz.y / 2), 0.5, 0.6, 0.85); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, sat: { value: 1.1 }, con: { value: 1.05 }, shT: { value: V(0, 0, 0) }, hiT: { value: V(0, 0, 0) }, grain: { value: 0.035 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time, sat, con, grain; uniform vec3 shT, hiT; varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5;
        c += shT * (1.0 - smoothstep(0.0, 0.55, l)) + hiT * smoothstep(0.45, 1.0, l);
        c += (hash(vUv * vec2(1080.0, 1920.0) + fract(time * 7.0) * 91.0) - 0.5) * grain;
        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`,
  });
  comp.addPass(grade);
  window.__post = (t, sh) => { const g = GRADE[sh.light] || GRADE.goldenB; bloom.strength = (sh.bloom ?? g.bloom); bloom.threshold = g.thr; bloom.radius = 0.6; grade.uniforms.time.value = t; grade.uniforms.sat.value = g.sat; grade.uniforms.con.value = g.con; grade.uniforms.shT.value.set(...g.sh); grade.uniforms.hiT.value.set(...g.hi); comp.render(); };

  // ================================================================= textures
  const BW = V(-6000, 0, 6000); const W = new THREE.Group(); W.position.copy(BW); scene.add(W);
  const wv = (x, y, z) => V(x, y, z).add(BW);
  const tex = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t; };
  const shade = (c, l) => '#' + new THREE.Color(c).offsetHSL(0, 0, l).getHexString();
  const PM = (o) => new THREE.MeshPhysicalMaterial(o);
  const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const mk = (geo, mat, x, y, z, p, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = sh; p.add(m); return m; };
  const wicker = tex(256, 256, (g, w, h) => { g.fillStyle = '#5a3818'; g.fillRect(0, 0, w, h); const r = rand(5); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { const o = ((y / 16) % 2) * 16; const gr = g.createLinearGradient(0, y, 0, y + 14); gr.addColorStop(0, '#e8b86a'); gr.addColorStop(0.5, '#c8904a'); gr.addColorStop(1, '#8a5a28'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + o + 8, y + 7, 15, 6.5, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,240,200,${0.15 + r() * 0.15})`; g.fillRect(x + o + 2, y + 3, 10, 1.5); } for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(60,35,15,0.5)'; g.fillRect(x + 7, 0, 2, h); } }, [3, 1]);
  const wickerM = PM({ map: wicker, bumpMap: wicker, bumpScale: 3, roughness: 0.75, sheen: 0.3, sheenColor: new THREE.Color('#ffe0a0') });
  const planksT = (base, seed) => tex(256, 256, (g, w, h) => { const r = rand(seed); for (let y = 0; y < h; y += 32) { g.fillStyle = shade(base, (r() - 0.5) * 0.08); g.fillRect(0, y, w, 32); for (let k = 0; k < 8; k++) { g.strokeStyle = `rgba(50,25,10,${0.08 + r() * 0.1})`; g.lineWidth = 1 + r(); g.beginPath(); let yy = y + r() * 32; g.moveTo(0, yy); for (let x = 0; x < w; x += 24) { yy += (r() - 0.5) * 2.5; g.lineTo(x, yy); } g.stroke(); } g.fillStyle = 'rgba(30,15,5,0.6)'; g.fillRect(0, y, w, 2.5); for (const x of [20, w - 20]) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y + 16, 2.5, 0, 7); g.fill(); } } });
  const deckM = PM({ map: planksT('#b07a44', 3), roughness: 0.7, clearcoat: 0.2 }); deckM.map.repeat.set(2, 2);
  const plankMats = ['#9a6a3a', '#b5804a', '#8a5a30'].map((c, i) => PM({ map: planksT(c, 7 + i), roughness: 0.7, clearcoat: 0.15 }));
  const ropeM = PM({ map: tex(64, 64, (g, w, h) => { g.fillStyle = '#d8b47a'; g.fillRect(0, 0, w, h); for (let i = -h; i < w; i += 10) { g.strokeStyle = 'rgba(90,60,25,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } }, [1, 6]), roughness: 0.85, sheen: 0.5 });
  const leatherM = PM({ color: '#6a3a1e', roughness: 0.45, clearcoat: 0.4 });
  const brassM = PM({ color: '#e0a84a', metalness: 0.95, roughness: 0.28, clearcoat: 0.6 });
  const ironM = PM({ color: '#3a3a42', metalness: 0.8, roughness: 0.4 });
  const plaster = (base, beam) => tex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rand(11); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,90,60'},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 3); } g.fillStyle = beam; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26); g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); g.save(); g.lineWidth = 22; g.strokeStyle = beam; g.beginPath(); g.moveTo(26, h - 26); g.lineTo(w * 0.32, h * 0.45); g.moveTo(w - 26, h - 26); g.lineTo(w * 0.68, h * 0.45); g.stroke(); g.fillRect(0, h * 0.45 - 10, w, 20); g.restore(); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let k = 0; k < 4; k++) g.fillRect(0, 26 + k * 2, w, 1); });
  const shingles = (base) => tex(256, 256, (g, w, h) => { g.fillStyle = shade(base, -0.15); g.fillRect(0, 0, w, h); const r = rand(13); for (let y = 0; y < h + 20; y += 20) for (let x = -20; x < w + 20; x += 24) { const o = ((y / 20) % 2) * 12; g.fillStyle = shade(base, (r() - 0.5) * 0.12); g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + 24, y); g.lineTo(x + o + 24, y + 12); g.arc(x + o + 12, y + 12, 12, 0, PI); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + o + 3, y + 2, 18, 2); } }, [3, 2]);
  const brickT = tex(128, 128, (g, w, h) => { g.fillStyle = '#d8c8b0'; g.fillRect(0, 0, w, h); const r = rand(17); for (let y = 0; y < h; y += 16) for (let x = -16; x < w; x += 32) { g.fillStyle = shade('#b0503a', (r() - 0.5) * 0.12); g.fillRect(x + ((y / 16) % 2) * 16 + 2, y + 2, 28, 12); } });
  const brickM = PM({ map: brickT, bumpMap: brickT, bumpScale: 2, roughness: 0.85 });
  const glowTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,240,210,0.85)'); gr.addColorStop(0.45, 'rgba(255,200,130,0.25)'); gr.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const smokeTex = canvasTex(128, 128, (g, w, h) => { const r = rand(19); for (let i = 0; i < 9; i++) { const x = 64 + (r() - 0.5) * 40, y = 64 + (r() - 0.5) * 40, rr = 22 + r() * 18; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const spr = (map, col, size, add = true, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: op })); s.scale.setScalar(size); return s; };

  // envelope gore texture
  function envTex(cols, acc, kind, seed, glowMap = false) {
    return canvasTex(1024, 512, (g, w, h) => {
      const r = rand(seed), n = 16, gw = w / n;
      for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(i * gw, 0, gw + 1, h); }
      if (kind === 'chevron') for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? acc : '#ffffff'; for (let y = h * 0.3; y < h * 0.7; y += 36) { g.beginPath(); g.moveTo(i * gw, y); g.lineTo(i * gw + gw / 2, y + 16); g.lineTo(i * gw + gw, y); g.lineTo(i * gw + gw, y + 12); g.lineTo(i * gw + gw / 2, y + 28); g.lineTo(i * gw, y + 12); g.fill(); } }
      if (kind === 'polka') for (let i = 0; i < 160; i++) { g.fillStyle = i % 3 ? '#ffffff' : acc; g.beginPath(); g.arc(r() * w, h * 0.15 + r() * h * 0.55, 6 + r() * 7, 0, 7); g.fill(); }
      if (kind === 'check') for (let y = h * 0.25; y < h * 0.75; y += 32) for (let x = 0; x < w; x += 32) if (((x + y) / 32 | 0) % 2) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x, y, 32, 32); }
      if (kind === 'stars') for (let i = 0; i < 40; i++) { const x = r() * w, y = h * 0.2 + r() * h * 0.5, s = 7 + r() * 6; g.fillStyle = acc; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2 - PI / 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
      // belly band (zigzag) + crown + scorched skirt
      const by = h * 0.36; g.fillStyle = acc; g.fillRect(0, by, w, 26); g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, by + 26); g.lineTo(x + 13, by + 8); g.lineTo(x + 26, by + 26); g.fill(); }
      g.fillStyle = acc; g.fillRect(0, by + 30, w, 6);
      g.fillStyle = acc; g.fillRect(0, 0, w, h * 0.07); g.fillStyle = shade(acc, -0.15); g.fillRect(0, h * 0.07, w, 5);
      const sk = g.createLinearGradient(0, h * 0.86, 0, h); sk.addColorStop(0, 'rgba(60,30,20,0)'); sk.addColorStop(1, 'rgba(60,30,20,0.55)'); g.fillStyle = sk; g.fillRect(0, h * 0.86, w, h * 0.14);
      if (kind === 'patches') for (const [x, y, c] of [[w * 0.12, h * 0.5, '#ff9a6a'], [w * 0.55, h * 0.22, '#7ad8b8'], [w * 0.8, h * 0.58, '#ffd04a']]) { g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.4); g.fillStyle = c; g.fillRect(-30, -26, 60, 52); for (let yy = -24; yy < 26; yy += 7) for (let xx = -28; xx < 30; xx += 7) { g.strokeStyle = shade(c, 0.1); g.lineWidth = 2.5; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 3.5, yy + 6); g.lineTo(xx + 7, yy); g.stroke(); } g.setLineDash([5, 4]); g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.strokeRect(-27, -23, 54, 46); g.restore(); }
      // seams + fabric
      for (let i = 0; i <= n; i++) { g.fillStyle = 'rgba(40,20,10,0.35)'; g.fillRect(i * gw - 1.5, 0, 3, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(i * gw + 2, 0, 1.5, h); }
      for (let y = 0; y < h; y += h / 12) { g.fillStyle = 'rgba(40,20,10,0.12)'; g.fillRect(0, y, w, 1.5); }
      for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 1); }
      if (glowMap) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.6)'); gr.addColorStop(0.85, 'rgba(0,0,0,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    });
  }
  const fabN = tex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rand(23); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.06)`; g.fillRect(r() * w, r() * h, 2, 2); } }, [8, 4]);

  // envelope profile (y 18 -> 46, max radius 13 at ~35)
  const envPts = []; for (let i = 0; i <= 28; i++) { const v = i / 28; let r; if (v < 0.62) r = 4.4 + 8.6 * Math.pow(Math.sin(v / 0.62 * PI / 2), 0.85); else r = 13 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.62) / 0.38, 2))); envPts.push(new THREE.Vector2(Math.max(r, 0.01), 18 + v * 28)); }
  const envGeo = new THREE.LatheGeometry(envPts, 48);
  const ropeGeo = new THREE.CylinderGeometry(0.07, 0.07, 1, 5);
  const segTo = (m, a, b) => { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l || 1)); };
  const rope = (a, b, p, mat = ropeM) => { const m = new THREE.Mesh(ropeGeo, mat); segTo(m, a, b); p.add(m); return m; };

  // ================================================================= balloon homes
  const B = [];
  const glows = [];   // {s, base, b}
  function mkBalloon(o) {
    const b = { ...o, g: new THREE.Group(), half: 8.5, smoke: [], flames: [], lan: [] }; W.add(b.g); b.g.scale.setScalar(o.scale || 1); b.g.rotation.y = o.yaw || 0;
    const env = PM({ map: envTex(o.cols, o.acc, o.kind, o.seed || 1), bumpMap: fabN, bumpScale: 0.6, roughness: 0.55, sheen: 0.7, sheenColor: new THREE.Color('#fff0d8'), sheenRoughness: 0.4, emissiveMap: envTex(o.cols, o.acc, o.kind, o.seed || 1, true), emissive: new THREE.Color('#ffb070'), emissiveIntensity: 0.15, side: THREE.DoubleSide });
    b.env = mk(envGeo, env, 0, 0, 0, b.g, !o.lite); b.envM = env;
    // load ring, crown cap
    const ring = mk(new THREE.TorusGeometry(4.5, 0.18, 8, 32), leatherM, 0, 18.1, 0, b.g); ring.rotation.x = PI / 2;
    mk(new THREE.CylinderGeometry(1.6, 2.2, 0.6, 20), SM(o.acc, { roughness: 0.4 }), 0, 46, 0, b.g, false);
    // basket
    const H = b.half;
    mk(new THREE.BoxGeometry(H * 2, 5, H * 2), wickerM, 0, -2.5, 0, b.g);
    mk(new THREE.BoxGeometry(H * 2 - 0.4, 0.2, H * 2 - 0.4), deckM, 0, 0.02, 0, b.g, true);
    for (const [x, z, w, d] of [[0, H, H * 2 + 0.6, 0.7], [0, -H, H * 2 + 0.6, 0.7], [H, 0, 0.7, H * 2 + 0.6], [-H, 0, 0.7, H * 2 + 0.6]]) mk(new THREE.BoxGeometry(w, 0.7, d), leatherM, x, 0.3, z, b.g);
    mk(new THREE.BoxGeometry(H * 2 + 0.3, 0.5, H * 2 + 0.3), leatherM, 0, -5, 0, b.g);
    // corner ropes to the load ring
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { rope(V(x * (H - 0.4), 0.6, z * (H - 0.4)), V(x * 3.2, 18.1, z * 3.2), b.g); if (!o.lite) rope(V(x * (H - 0.4), 0.6, 0), V(x * 4.5, 18.1, 0), b.g); }
    // burner
    const bu = new THREE.Group(); bu.position.set(0, 15.6, 0); b.g.add(bu); mk(new THREE.TorusGeometry(1.5, 0.12, 8, 24), brassM, 0, 0, 0, bu).rotation.x = PI / 2; mk(new THREE.CylinderGeometry(0.5, 0.7, 1.0, 16), ironM, 0, 0.2, 0, bu); for (let k = 0; k < 4; k++) { const a = k * PI / 2; rope(V(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5), V(Math.cos(a) * 3.6, 2.5, Math.sin(a) * 3.6), bu, brassM); }
    const flameM = new THREE.MeshBasicMaterial({ color: '#ffa040', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const flameC = new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const f1 = mk(new THREE.ConeGeometry(0.6, 2.6, 12), flameM, 0, 2.0, 0, bu, false), f2 = mk(new THREE.ConeGeometry(0.28, 1.4, 10), flameC, 0, 1.4, 0, bu, false);
    const fg = spr(glowTex, '#ffa850', 7); fg.position.set(0, 2, 0); bu.add(fg); b.flames.push(f1, f2, fg); b.flameBase = o.flame ?? 0.6;
    if (!o.lite) {
      // cottage
      const ck = new THREE.Group(); ck.position.set(0, 0, -2.3); b.g.add(ck);
      const wallM = PM({ map: plaster(o.wall || '#f4e6cf', o.beam || '#7a4a2a'), roughness: 0.85, sheen: 0.2 });
      mk(new THREE.BoxGeometry(9, 6.5, 7), wallM, 0, 3.25, 0, ck);
      const roofM = PM({ map: shingles(o.roof), roughness: 0.6, clearcoat: 0.3 });
      for (const s of [-1, 1]) { const r = mk(new THREE.BoxGeometry(10.4, 0.45, 5.0), roofM, 0, 8.05, s * 1.85, ck); r.rotation.x = s * 0.62; }
      mk(new THREE.BoxGeometry(10.6, 0.5, 0.5), SM(shade(o.roof, -0.2), { roughness: 0.5 }), 0, 9.55, 0, ck);
      const gab = new THREE.Shape(); gab.moveTo(-4.5, 0); gab.lineTo(4.5, 0); gab.lineTo(0, 3.1); gab.closePath();
      for (const z of [3.5, -3.5]) { const m = mk(new THREE.ShapeGeometry(gab), PM({ map: plaster(shade(o.wall || '#f4e6cf', -0.04), o.beam || '#7a4a2a'), roughness: 0.9, side: THREE.DoubleSide }), 0, 6.5, z + Math.sign(z) * 0.01, ck); }
      // round windows (glow) + door + flower boxes
      b.winM = SM('#ffd890', { emissive: '#ffb050', emissiveIntensity: 0.3, roughness: 0.2 });
      for (const x of [-2.7, 2.7]) { mk(new THREE.CircleGeometry(0.95, 24), b.winM, x, 3.9, 3.53, ck, false); mk(new THREE.TorusGeometry(1.0, 0.16, 8, 24), SM(o.trim || '#2a6a7a', { roughness: 0.4 }), x, 3.9, 3.55, ck); mk(new THREE.BoxGeometry(1.9, 0.1, 0.06), SM(o.trim || '#2a6a7a'), x, 3.9, 3.58, ck, false); mk(new THREE.BoxGeometry(0.1, 1.9, 0.06), SM(o.trim || '#2a6a7a'), x, 3.9, 3.58, ck, false); const fb = mk(new THREE.BoxGeometry(2.2, 0.55, 0.7), PM({ map: planksT('#8a5a30', 31), roughness: 0.8 }), x, 2.65, 3.8, ck); const fc = ['#ff5a7a', '#ffd040', '#ffffff', '#b06aff', '#ff8a3a']; for (let k = 0; k < 6; k++) { mk(new THREE.SphereGeometry(0.22, 8, 6), SM('#3a8a3a'), x - 0.85 + k * 0.34, 3.0, 3.8, ck, false); mk(new THREE.SphereGeometry(0.16, 8, 6), SM(fc[(k + x > 0) % 5 | 0] || fc[k % 5], { emissive: fc[k % 5], emissiveIntensity: 0.05 }), x - 0.85 + k * 0.34, 3.25, 3.95, ck, false); } }
      const door = mk(new THREE.BoxGeometry(1.9, 3.1, 0.2), PM({ map: planksT(o.door || '#c84a3a', 33), roughness: 0.6, clearcoat: 0.4 }), 0, 1.55, 3.55, ck); const dt = mk(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 20, 1, false, 0, PI), door.material, 0, 3.1, 3.55, ck); dt.rotation.set(PI / 2, PI / 2, 0); dt.rotation.set(-PI / 2, 0, PI / 2); mk(new THREE.SphereGeometry(0.12, 8, 6), brassM, 0.6, 1.6, 3.7, ck, false);
      // chimney + smoke
      mk(new THREE.BoxGeometry(1.2, 3.4, 1.2), brickM, 2.8, 9.0, -1.4, ck); mk(new THREE.BoxGeometry(1.5, 0.3, 1.5), ironM, 2.8, 10.8, -1.4, ck);
      for (let k = 0; k < 6; k++) { const s = spr(smokeTex, '#ffffff', 2, false, 0.6); s.position.set(2.8, 11, -3.7); b.g.add(s); b.smoke.push(s); }
      // corner posts + lanterns + rope railing
      b.lanM = SM('#ffe0a0', { emissive: '#ffb050', emissiveIntensity: 0.4 });
      const posts = []; for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [1, 0], [-1, 0]]) { const p = V(x * (H - 0.5), 0, z * (H - 0.5)); posts.push(p); mk(new THREE.CylinderGeometry(0.16, 0.2, 2.6, 8), PM({ map: planksT('#7a4a26', 35), roughness: 0.7 }), p.x, 1.3, p.z, b.g); if (Math.abs(x) + Math.abs(z) === 2) { const lg = new THREE.Group(); lg.position.set(p.x, 2.95, p.z); b.g.add(lg); mk(new THREE.BoxGeometry(0.6, 0.75, 0.6), b.lanM, 0, 0, 0, lg, false); mk(new THREE.ConeGeometry(0.5, 0.4, 4), ironM, 0, 0.55, 0, lg).rotation.y = PI / 4; mk(new THREE.BoxGeometry(0.7, 0.1, 0.7), ironM, 0, -0.42, 0, lg); const gs = spr(glowTex, '#ffc070', 3.2); lg.add(gs); b.lan.push(gs); } }
      const ring2 = [V(H - 0.5, 0, H - 0.5), V(0, 0, H - 0.5), V(-H + 0.5, 0, H - 0.5), V(-H + 0.5, 0, 0), V(-H + 0.5, 0, -H + 0.5), V(H - 0.5, 0, -H + 0.5), V(H - 0.5, 0, 0)];
      for (let i = 0; i < ring2.length; i++) { const a = ring2[i], c = ring2[(i + 1) % ring2.length]; for (const y of [2.3, 1.3]) { const n = 4; for (let k = 0; k < n; k++) { const p0 = a.clone().lerp(c, k / n), p1 = a.clone().lerp(c, (k + 1) / n); const sg = (s) => -0.25 * Math.sin(s * PI); p0.y = y + sg(k / n); p1.y = y + sg((k + 1) / n); rope(p0, p1, b.g); } } }
      // bunting from roof ridge to the front ropes
      const bc = [o.acc, '#ffffff', o.cols[0], '#ffd040']; for (const s of [-1, 1]) { const a = V(s * 5.2, 9.4, -2.3), c = V(s * (H - 0.4), 6.5, H - 0.4); for (let k = 1; k < 9; k++) { const p = a.clone().lerp(c, k / 9); p.y -= Math.sin(k / 9 * PI) * 0.8; const f = mk(new THREE.ConeGeometry(0.35, 0.8, 3), SM(bc[k % 4], { roughness: 0.7, side: THREE.DoubleSide }), p.x, p.y - 0.4, p.z, b.g, false); f.rotation.x = PI; } }
      // potted plants + crates + sandbags
      for (const [x, z] of [[-6.4, 6.6], [6.6, 6.2]]) { mk(new THREE.CylinderGeometry(0.7, 0.55, 1.0, 14), SM('#c8643a', { roughness: 0.8 }), x, 0.5, z, b.g); for (let k = 0; k < 5; k++) mk(new THREE.SphereGeometry(0.55, 10, 8), SM(['#3a9a4a', '#2a8a3a', '#4aaa50'][k % 3], { roughness: 0.8 }), x + Math.cos(k * 1.3) * 0.4, 1.4 + (k % 2) * 0.4, z + Math.sin(k * 1.3) * 0.4, b.g); }
      for (const [x, z] of [[-6.8, -5.8], [6.8, -6]]) mk(new THREE.BoxGeometry(1.4, 1.4, 1.4), PM({ map: planksT('#a87a4a', 37), roughness: 0.8 }), x, 0.7, z, b.g);
      const sandT = tex(64, 64, (g, w, h) => { g.fillStyle = '#d8c8a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a5a3a'; g.font = 'bold 20px sans-serif'; g.fillText('SAND', 6, 40); });
      for (const [x, z] of [[H + 0.6, 3], [H + 0.6, -3], [-H - 0.6, 2], [3, H + 0.6], [-3, -H - 0.6]]) { const sb = mk(new THREE.SphereGeometry(0.8, 12, 10), PM({ map: sandT, roughness: 0.9 }), x, -1.2, z, b.g); sb.scale.set(0.8, 1.15, 0.8); rope(V(x, -0.3, z), V(x * 0.97, 0.6, z * 0.97), b.g); }
      if (o.extra) o.extra(b, ck);
    } else { b.winM = SM('#ffd890', { emissive: '#ffb050', emissiveIntensity: 0.3 }); const ck = new THREE.Group(); ck.position.set(0, 0, -1); b.g.add(ck); mk(new THREE.BoxGeometry(9, 6, 7), SM(o.wall || '#f4e6cf', { roughness: 0.9 }), 0, 3, 0, ck, false); const r = mk(new THREE.ConeGeometry(7, 3.6, 4), SM(o.roof, { roughness: 0.6 }), 0, 7.8, 0, ck, false); r.rotation.y = PI / 4; r.scale.z = 0.75; for (const x of [-2.6, 2.6]) mk(new THREE.CircleGeometry(0.9, 16), b.winM, x, 3.6, 3.52, ck, false); b.lanM = b.winM; }
    B.push(b); return b;
  }
  const bp = (b, t) => b.pos.clone().add(V(0, Math.sin(t * 0.55 + (b.ph || 0)) * 0.45, 0));
  // owners: 0 Pip, 1 post office, 2 Nana, 3 Lulu, 4 Mayor, 5 bakery
  const P0 = mkBalloon({ pos: V(0, 0, 0), cols: ['#1fa39a', '#f4e9d4', '#f2b134', '#f4e9d4'], acc: '#e2533b', kind: 'zig', roof: '#1f8a8a', wall: '#f6ead2', trim: '#e2533b', door: '#f2b134', seed: 3,
    extra(b, ck) { const tel = new THREE.Group(); tel.position.set(5.6, 1.6, 4.6); b.g.add(tel); for (let k = 0; k < 3; k++) { const l = mk(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), brassM, Math.cos(k * 2.1) * 0.4, -0.6, Math.sin(k * 2.1) * 0.4, tel); l.rotation.set(Math.sin(k * 2.1) * 0.3, 0, -Math.cos(k * 2.1) * 0.3); } const tb = mk(new THREE.CylinderGeometry(0.22, 0.32, 2.2, 14), brassM, 0, 0.5, 0, tel); tb.rotation.set(-0.9, 0, 0.4); const vane = new THREE.Group(); vane.position.set(-3, 9.6, -2.3); b.g.add(vane); mk(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), ironM, 0, 0.7, 0, vane); const pl = mk(new THREE.BoxGeometry(1.4, 0.2, 0.2), SM('#e2533b', { metalness: 0.4 }), 0, 1.4, 0, vane); mk(new THREE.BoxGeometry(0.2, 0.05, 1.2), SM('#e2533b', { metalness: 0.4 }), 0.2, 1.4, 0, vane); b.vane = vane; } });
  const P1 = mkBalloon({ pos: V(40, 3, -24), cols: ['#e2533b', '#f6efe2', '#2a5aa8', '#f6efe2'], acc: '#2a5aa8', kind: 'chevron', roof: '#2a4a8a', wall: '#fbf3e4', trim: '#e2533b', door: '#2a5aa8', seed: 5, ph: 1.3,
    extra(b, ck) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.3), new THREE.MeshStandardMaterial({ map: canvasTex(352, 104, (g, w, h) => { g.fillStyle = '#2a5aa8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd040'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#ffffff'; g.font = '800 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('POST', w / 2, 76); }), roughness: 0.5 })); sg.position.set(0, 5.75, 3.62); ck.add(sg); for (let k = 0; k < 4; k++) { const m = mk(new THREE.BoxGeometry(1.2, 0.9, 0.9), PM({ color: '#c8a070', roughness: 0.8 }), -5.5 + (k % 2) * 1.3, 0.45 + (k > 1 ? 0.9 : 0), 5.2, b.g); m.rotation.y = k * 0.3; } } });
  const P2 = mkBalloon({ pos: V(-36, -3, -20), cols: ['#b79ae6', '#ff9fc0', '#b79ae6', '#fff1f6'], acc: '#7a5ab8', kind: 'patches', roof: '#7a3a6a', wall: '#fff3ea', trim: '#7a5ab8', door: '#ff7aa0', seed: 7, ph: 2.1,
    extra(b, ck) { b.chair = new THREE.Group(); b.chair.position.set(2.4, 0, 4.6); b.chair.rotation.y = -0.3; b.g.add(b.chair); const wd = PM({ map: planksT('#a86a3a', 41), roughness: 0.6, clearcoat: 0.3 }); mk(new THREE.BoxGeometry(2.4, 0.3, 2.2), wd, 0, 1.9, 0, b.chair); mk(new THREE.BoxGeometry(2.4, 3.2, 0.3), wd, 0, 3.4, -1.0, b.chair); for (const s of [-1, 1]) { const rk = mk(new THREE.TorusGeometry(2.0, 0.12, 6, 20, 1.6), wd, s * 1.1, 1.9, 0, b.chair); rk.rotation.set(0, PI / 2, -PI / 2 - 0.8); mk(new THREE.BoxGeometry(0.2, 1.8, 0.2), wd, s * 1.1, 1.0, 0.8, b.chair); mk(new THREE.BoxGeometry(0.2, 1.8, 0.2), wd, s * 1.1, 1.0, -0.8, b.chair); } mk(new THREE.BoxGeometry(2.0, 0.35, 1.8), C3.cloth('knit', '#ff9ac0'), 0, 2.2, 0.05, b.chair); const yb = mk(new THREE.CylinderGeometry(1.0, 0.8, 1.0, 16), wickerM, -2.0, 0.5, 5.2, b.g); ['#ff7a5a', '#5ad8a8', '#ffd040', '#7a8aff'].forEach((c, k) => mk(new THREE.SphereGeometry(0.42, 14, 10), C3.cloth('yarn', c), -2.0 + Math.cos(k * 1.6) * 0.45, 1.2, 5.2 + Math.sin(k * 1.6) * 0.45, b.g)); } });
  const P3 = mkBalloon({ pos: V(20, -6, 36), cols: ['#ffd23a', '#7ad0f0'], acc: '#ff5a7a', kind: 'polka', roof: '#e2533b', wall: '#fff8e8', trim: '#ff5a7a', door: '#7ad0f0', seed: 9, ph: 3.2 });
  const P4 = mkBalloon({ pos: V(-10, 14, -64), cols: ['#8a1a2e', '#f2c14e'], acc: '#f2c14e', kind: 'stars', roof: '#8a1a2e', wall: '#fff4e0', trim: '#f2c14e', door: '#8a1a2e', seed: 11, ph: 0.7, scale: 1.25 });
  const P5 = mkBalloon({ pos: V(56, 6, -70), cols: ['#ffffff', '#e8483a'], acc: '#e8483a', kind: 'check', roof: '#e8483a', wall: '#fff6ea', trim: '#3a8a5a', door: '#3a8a5a', seed: 13, ph: 4.0 });
  { const r = rand(29); const pal = [[['#5ac8b0', '#fff2dc'], '#ff7a4a', 'zig'], [['#ff8a5a', '#ffe0a0'], '#2a6a8a', 'stars'], [['#6a7ae8', '#ffffff'], '#ffd040', 'polka'], [['#e85a8a', '#ffd0e0'], '#5a3a8a', 'zig'], [['#3a9a6a', '#f4e8c8'], '#e8483a', 'chevron'], [['#ffb03a', '#3a5aa8'], '#ffffff', 'check']];
    for (let i = 0; i < 16; i++) { const a = r() * PI * 2, d = 110 + r() * 360; const p = pal[i % pal.length]; mkBalloon({ lite: true, pos: V(Math.cos(a) * d - 10, -20 + r() * 70, Math.sin(a) * d - 60), cols: p[0], acc: p[1], kind: p[2], roof: ['#1f8a8a', '#e2533b', '#7a3a6a', '#2a4a8a'][i % 4], seed: 40 + i, ph: r() * 6, scale: 0.9 + r() * 0.4, yaw: r() * 6 }); } }

  // ================================================================= rope bridges (sag + sway)
  const BR = [];
  const plankGeo = new THREE.BoxGeometry(3.0, 0.2, 0.78);
  function bridge(b0, b1, o = {}) {
    const br = { b0, b1, sag: o.sag ?? 3.0, amp: o.amp ?? 0.3, ph: o.ph || 0, k: 1 };
    const L0 = b0.pos.distanceTo(b1.pos) - 18; br.N = Math.max(8, Math.round(L0 / 0.95));
    br.planks = Array.from({ length: br.N }, (_, i) => { const m = new THREE.Mesh(plankGeo, plankMats[i % 3]); m.castShadow = m.receiveShadow = true; W.add(m); return m; });
    br.rails = [0, 1, 2, 3].map(() => Array.from({ length: 16 }, () => { const m = new THREE.Mesh(ropeGeo, ropeM); W.add(m); return m; }));
    br.hang = Array.from({ length: Math.ceil(br.N / 2) * 2 }, () => { const m = new THREE.Mesh(ropeGeo, ropeM); W.add(m); return m; });
    br.ends = (t) => { const a = bp(b0, t), c = bp(b1, t); const d = c.clone().sub(a); d.y = 0; d.normalize(); const A_ = a.clone().addScaledVector(d, b0.half * (b0.scale || 1) + 0.2), B_ = c.clone().addScaledVector(d, -(b1.half * (b1.scale || 1) + 0.2)); A_.y += 0.1; B_.y += 0.1; return [A_, B_, d]; };
    br.P = (s, t, side = 0, up = 0) => { const [A_, B_, d] = br.ends(t); const perp = V(-d.z, 0, d.x); const sw = br.amp * br.k * Math.sin(PI * s) * Math.sin(t * 1.7 + br.ph); const p = A_.clone().lerp(B_, s); p.y -= br.sag * 4 * s * (1 - s); p.addScaledVector(perp, sw + side); p.y += up - Math.abs(sw) * 0.2; return p; };
    br.update = (t) => {
      const [A_, B_, d] = br.ends(t); const perp = V(-d.z, 0, d.x);
      br.planks.forEach((m, i) => { const s = (i + 0.5) / br.N; const p = br.P(s, t); const q = br.P(Math.min(1, s + 0.01), t); m.position.copy(p); m.lookAt(q); m.rotateZ(br.amp * br.k * 0.5 * Math.sin(PI * s) * Math.cos(t * 1.7 + br.ph) + Math.sin(i * 7.1) * 0.04); m.rotateY(Math.sin(i * 3.3) * 0.05); });
      [[-1.5, 2.4], [1.5, 2.4], [-1.45, -0.05], [1.45, -0.05]].forEach(([sd, up], r) => br.rails[r].forEach((m, k) => { const s0 = k / 16, s1 = (k + 1) / 16; const ex = up > 1 ? (s) => -0.5 * Math.sin(PI * s) : () => 0; const a = br.P(s0, t, sd, up + ex(s0)), c = br.P(s1, t, sd, up + ex(s1)); segTo(m, a, c); }));
      br.hang.forEach((m, k) => { const sd = k % 2 ? 1.5 : -1.5; const s = (Math.floor(k / 2) * 2 + 0.5) / br.N; segTo(m, br.P(s, t, sd, 2.4 - 0.5 * Math.sin(PI * s)), br.P(s, t, sd * 0.97, -0.05)); });
    };
    br.walk = (s, t) => br.P(s, t, 0, 0.12);
    br.yaw = (t) => { const [, , d] = br.ends(t); return Math.atan2(d.x, d.z); };
    BR.push(br); return br;
  }
  const BR01 = bridge(P0, P1, { ph: 0.4 }), BR02 = bridge(P0, P2, { ph: 1.9 }), BR03 = bridge(P0, P3, { ph: 3.1 }), BR15 = bridge(P1, P5, { ph: 4.2 }), BR24 = bridge(P2, P4, { ph: 5.0, sag: 2.4 });

  // ================================================================= cloud sea + cloud ceiling
  const puffGeo = new THREE.IcosahedronGeometry(1, 3);
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.06 });
  function puffs(n, seed, fn) { const im = new THREE.InstancedMesh(puffGeo, cloudM, n); const r = rand(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const [x, y, z, s] = fn(r, i); m4.compose(V(x, y, z), q, V(s * (1.1 + r() * 0.4), s * (0.7 + r() * 0.25), s * (1.1 + r() * 0.4))); im.setMatrixAt(i, m4); c.setHSL(0.08 + r() * 0.05, 0.4, 0.92 + r() * 0.08); im.setColorAt(i, c); } im.frustumCulled = false; W.add(im); return im; }
  const seaPuffs = puffs(2600, 31, (r, i) => { const cl = Math.floor(i / 5); const rr = rand(cl * 7 + 3); const a = rr() * PI * 2, d = 15 + Math.pow(rr(), 0.7) * 1100; const cx = Math.cos(a) * d, cz = Math.sin(a) * d - 40; const s = 8 + rr() * 16; return [cx + (r() - 0.5) * s * 2.2, -50 + (r() - 0.3) * s * 0.6, cz + (r() - 0.5) * s * 2.2, s * (0.5 + r() * 0.6)]; });
  const ceilPuffs = puffs(900, 37, (r, i) => { const cl = Math.floor(i / 6); const rr = rand(cl * 11 + 5); const a = rr() * PI * 2, d = 60 + rr() * 800; const s = 10 + rr() * 14; return [Math.cos(a) * d + (r() - 0.5) * s * 2.4, 118 + rr() * 22 + (r() - 0.5) * s * 0.5, Math.sin(a) * d - 40 + (r() - 0.5) * s * 2.4, s * (0.5 + r() * 0.6)]; });
  const fallPuffs = puffs(700, 41, (r) => { for (;;) { const x = (r() - 0.5) * 110 + 3, z = (r() - 0.5) * 110 + 12, sc = 4 + r() * 9; if (Math.hypot(x - 3, z - 12) > 16 + sc) return [x, -40 - r() * 60, z, sc]; } });
  const cloudTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#e8eef8'; g.fillRect(0, 0, w, h); const r = rand(43); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillRect(x - rr, y - rr, rr * 2, rr * 2); g.restore(); } } for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h, rr = 15 + r() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,165,200,0.25)'); gr.addColorStop(1, 'rgba(150,165,200,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, [40, 40]);
  const seaBase = mk(new THREE.CircleGeometry(3200, 64), new THREE.MeshStandardMaterial({ map: cloudTex, roughness: 1, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.05, side: THREE.DoubleSide }), 0, -54, -40, W, false); seaBase.rotation.x = -PI / 2;

  // ================================================================= sky life: birds, sky lanterns, sparkles
  const birds = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); const bm = SM(i % 4 ? '#ffffff' : '#2a2a3a', { roughness: 0.7 }); mk(new THREE.SphereGeometry(0.35, 8, 6), bm, 0, 0, 0, g, false).scale.set(0.8, 0.7, 1.6); const wl = new THREE.Group(), wr = new THREE.Group(); g.add(wl, wr); mk(new THREE.BoxGeometry(1.4, 0.06, 0.5), bm, -0.7, 0, 0, wl, false); mk(new THREE.BoxGeometry(1.4, 0.06, 0.5), bm, 0.7, 0, 0, wr, false); g.wl = wl; g.wr = wr; W.add(g); return g; });
  const skyLan = Array.from({ length: 70 }, (_, i) => { const g = new THREE.Group(); const r = rand(i * 13 + 7); g.seed = [r() * PI * 2, 30 + r() * 220, r() * 200, 0.6 + r() * 0.6]; const m = mk(new THREE.CylinderGeometry(0.5, 0.38, 1.0, 10), new THREE.MeshStandardMaterial({ color: '#ffd8a0', emissive: '#ff9a40', emissiveIntensity: 1.6, roughness: 0.6 }), 0, 0, 0, g, false); const s = spr(glowTex, '#ffaa50', 4.5); g.add(s); W.add(g); return g; });

  // ================================================================= ground town (only revealed at the end)
  const GT = new THREE.Group(); GT.position.set(0, -640, 0); W.add(GT);
  mk(new THREE.CircleGeometry(4000, 64), new THREE.MeshStandardMaterial({ color: '#0b1124', roughness: 1 }), 0, 0, 0, GT, false).rotation.x = -PI / 2;
  { const pts = [], cols = []; const r = rand(53); const c = new THREE.Color();
    const add = (x, z, warm = true) => { if (Math.hypot(x - 30, z - 30) < 40) return; pts.push(x, 0.5 + r() * 3, z); c.set(warm ? (r() < 0.8 ? '#ffc870' : '#ffe8b0') : (r() < 0.5 ? '#9ad8ff' : '#ff9ad0')); c.multiplyScalar(0.7 + r() * 0.5); cols.push(c.r, c.g, c.b); };
    for (let k = -60; k <= 60; k++) { const off = Math.sin(k * 1.7) * 6; for (let s = -1800; s < 1800; s += 9 + r() * 4) { add(k * 30 + off, s); add(s, k * 30 - off); } }
    for (let i = 0; i < 14000; i++) { const x = (r() - 0.5) * 3600, z = (r() - 0.5) * 3600; add(x, z, r() > 0.06); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const lm = new THREE.PointsMaterial({ size: 9, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }); GT.add(new THREE.Points(g, lm)); }
  // the rooftop where a ground kid watches the sky
  const RT = new THREE.Group(); RT.position.set(30, 0, 30); GT.add(RT);
  const winT = (seed) => tex(128, 256, (g, w, h) => { const r = rand(seed); g.fillStyle = '#3a3048'; g.fillRect(0, 0, w, h); for (let y = 12; y < h - 10; y += 34) for (let x = 10; x < w - 10; x += 30) { const on = r() > 0.35; g.fillStyle = on ? (r() > 0.3 ? '#ffd080' : '#ffb060') : '#1a1a2a'; g.fillRect(x, y, 18, 22); } });
  const bldg = (x, z, w, h, d, seed, col) => { const t = winT(seed); mk(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.8, color: col }), x, h / 2, z, RT); mk(new THREE.BoxGeometry(w + 0.6, 0.6, d + 0.6), SM('#2a2a38'), x, h + 0.3, z, RT); };
  bldg(0, 0, 16, 18, 16, 1, '#c8b0a0');
  [[24, -6, 12, 26, 12, '#a8a0c0'], [-22, 4, 12, 14, 14, '#c8a890'], [4, -26, 14, 22, 10, '#b0a0b0'], [-8, 26, 18, 12, 12, '#c0a8a0'], [26, 22, 10, 30, 10, '#9a9ab8'], [-26, -24, 12, 20, 12, '#b8a898']].forEach(([x, z, w, h, d, c], i) => bldg(x, z, w, h, d, i + 3, c));
  const roof = new THREE.Group(); roof.position.set(0, 18.6, 0); RT.add(roof);
  for (const [x, z, w, d] of [[0, 7.8, 16, 0.5], [0, -7.8, 16, 0.5], [7.8, 0, 0.5, 16], [-7.8, 0, 0.5, 16]]) mk(new THREE.BoxGeometry(w, 1.2, d), brickM, x, 0.6, z, roof);
  mk(new THREE.BoxGeometry(2, 3, 2), brickM, -5, 1.5, -5, roof); mk(new THREE.CylinderGeometry(1.8, 1.8, 3.4, 16), PM({ map: planksT('#7a5a3a', 61), roughness: 0.8 }), 5, 4.5, -5, roof); mk(new THREE.ConeGeometry(2.1, 1.4, 16), ironM, 5, 6.9, -5, roof); for (const [x, z] of [[4, -4], [6, -4], [4, -6], [6, -6]]) mk(new THREE.CylinderGeometry(0.1, 0.1, 2.8, 6), ironM, x, 1.4, z, roof);
  const rtTel = new THREE.Group(); rtTel.position.set(1.8, 0, 2.5); roof.add(rtTel); for (let k = 0; k < 3; k++) { const l = mk(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), brassM, Math.cos(k * 2.1) * 0.45, 1.1, Math.sin(k * 2.1) * 0.45, rtTel); l.rotation.set(Math.sin(k * 2.1) * 0.3, 0, -Math.cos(k * 2.1) * 0.3); } { const tb = mk(new THREE.CylinderGeometry(0.22, 0.34, 2.4, 14), brassM, 0, 2.6, 0, rtTel); tb.rotation.set(0.85, 0, 0); }
  const fairy = []; for (let k = 0; k < 14; k++) { const s = spr(glowTex, ['#ffd080', '#ff9ad0', '#9ad8ff'][k % 3], 1.2); s.position.set(-7.5 + k * 15 / 13, 3 - Math.sin(k / 13 * PI) * 0.8, 7.6); roof.add(s); fairy.push(s); }
  // "stars" = the balloon village, seen from the ground (warm glows high above the rooftop)
  const starBalloons = Array.from({ length: 90 }, (_, i) => { const r = rand(i * 17 + 3); const s = spr(glowTex, r() > 0.3 ? '#ffc070' : '#ffe8c0', 10 + r() * 14); const a = r() * PI * 2, d = 40 + r() * 520; s.position.set(30 + Math.cos(a) * d, 360 + r() * 160, 30 + Math.sin(a) * d - 120); s.tw = r() * 6; GT.add(s); return s; });
  const shoot = spr(glowTex, '#ffffff', 14); GT.add(shoot);

  // ================================================================= patch close-up props (Nana's knitting fixes a hole)
  const holeM = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: canvasTex(128, 128, (g) => { g.fillStyle = '#1a0e14'; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2, rr = 40 + (k % 2 ? -14 : 8); g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } g.fill(); }) });
  const hole = mk(new THREE.CylinderGeometry(13.06, 13.06, 4, 16, 1, true, -0.16, 0.32), holeM, 0, 35.4, 0, P3.g, false);
  const patchT = C3.fabric('cable', '#ff9a6a', { seed: 77, stitch: true });
  const patch = mk(new THREE.CylinderGeometry(13.12, 13.12, 5.2, 16, 1, true, -0.21, 0.42), PM({ map: patchT, bumpMap: patchT, bumpScale: 3, roughness: 0.9, sheen: 1, side: THREE.DoubleSide }), 0, 35.4, 0, P3.g, false);
  const yarnLine = mk(ropeGeo, C3.cloth('yarn', '#ff9a6a'), 0, 0, 0, W, false);
  const pipRope = mk(new THREE.CylinderGeometry(0.1, 0.1, 1, 6), ropeM, 0, 0, 0, W, false);

  // ================================================================= per-frame world
  const fill = new THREE.PointLight('#ffd2a8', 0, 0, 2); scene.add(fill);
  const fillAt = (c, I = 70, f = 3.2, up = 1.2, sd = 0.8) => { const e = hd(c); const yaw = c.root.rotation.y; fill.position.set(e.x + Math.sin(yaw) * f + Math.cos(yaw) * sd, e.y + up, e.z + Math.cos(yaw) * f - Math.sin(yaw) * sd); fill.intensity = I * 0.13; };
  const G = { win: 0.3, lan: 0.4, env: 0.15, flame: 0.6, roar: 0, cloud: 1 };
  const lvl = (i) => (G.ramp ? clamp(G.ramp(i)) : 1);
  function world(t, mode = 'sky', o = {}) {
    const night = mode === 'night' || mode === 'fall' || mode === 'ground' || mode === 'under';
    Object.assign(G, night ? { win: 1.6, lan: 2.0, env: 0.9, flame: 0.35 } : mode === 'dusk' ? { win: 0.9, lan: 1.0, env: 0.35, flame: 0.6 } : { win: 0.25, lan: 0.25, env: 0.14, flame: 0.6 }, o);
    B.forEach((b, i) => { const p = bp(b, t); b.g.position.copy(p); b.g.rotation.z = Math.sin(t * 0.4 + (b.ph || 0)) * 0.012; const L_ = lvl(i); b.envM.emissiveIntensity = G.env * (0.25 + 0.75 * L_); b.winM.emissiveIntensity = G.win * L_; b.lanM.emissiveIntensity = G.lan * L_; b.lan.forEach(s => { s.visible = night || mode === 'dusk'; s.material.opacity = Math.min(1, 0.4 + G.lan * 0.3) * L_; });
      const fl = (G.roar && b === P0 ? 1.6 : G.flame) * (0.85 + 0.15 * Math.sin(t * 23 + i) * Math.sin(t * 7 + i * 2)); b.flames[0].scale.set(1, fl, 1); b.flames[1].scale.set(1, fl, 1); b.flames[0].position.y = 1.0 + fl * 1.1; b.flames[2].material.opacity = Math.min(1, fl * 0.9) * (night ? 1 : 0.7);
      b.smoke.forEach((s, k) => { const ph = ((t * 0.25 + k / b.smoke.length) % 1); s.position.set(2.8 + ph * 3 + Math.sin(t + k) * 0.4, 11 + ph * 10, -3.7 - ph * 1.5); s.scale.setScalar(1.5 + ph * 5); s.material.opacity = 0.55 * (1 - ph) * (night ? 0.5 : 1); });
      if (b.vane) b.vane.rotation.y = Math.sin(t * 0.7) * 0.8; });
    BR.forEach(br => { br.k = br === o.shake ? 2.6 : 1; br.update(t); });
    seaPuffs.visible = seaBase.visible = mode !== 'ground' && mode !== 'fall';
    fallPuffs.visible = mode === 'fall'; ceilPuffs.visible = mode !== 'ground' && mode !== 'fall' && mode !== 'under';
    fill.intensity = 0;
    GT.visible = mode === 'ground' || mode === 'under';
    birds.forEach((g, i) => { g.visible = !night; const a = t * 0.12 + i * 0.07, rr = 70 + (i % 5) * 6; g.position.set(Math.cos(a) * rr + Math.sin(i * 3) * 6, 38 + Math.sin(t * 0.5 + i) * 2 + (i % 3) * 3, Math.sin(a) * rr - 20 + Math.cos(i * 5) * 6); g.rotation.y = -a; const f = Math.sin(t * 9 + i) * 0.7; g.wl.rotation.z = f; g.wr.rotation.z = -f; });
    skyLan.forEach((g) => { g.visible = night && mode !== 'ground' && mode !== 'under'; const [a, d, y0, sp] = g.seed; const y = ((y0 + t * sp * 3) % 200) - 40; g.position.set(Math.cos(a + t * 0.01) * d, y, Math.sin(a + t * 0.01) * d - 40); });
    starBalloons.forEach(s => { s.material.opacity = 0.6 + 0.4 * Math.sin(t * 2.3 + s.tw); });
    hole.visible = patch.visible = yarnLine.visible = pipRope.visible = shoot.visible = false;
    lulu.pet.visible = lulu.leash.visible = false; lulu.pet.scale.setScalar(1);
  }
  const deck = (b, x, z, t, y = 0) => { const p = bp(b, t); return [p.x + BW.x + x, p.y + y, p.z + BW.z + z]; };
  const TK = (c, t, expr = 'smile', gest = 'idle', seed = 0, lev) => C3.talk(c, t, lev ?? mouthAt(t), expr, gest, seed);
  const LV = (c, t, expr = 'smile') => C3.live(c, t, expr);
  const hd = (c) => K.wpos(c.head, [0, 0.7, 0]);
  const shot = (light, o) => ({ light, center: [BW.x, 10, BW.z], span: 60, fog: [160, 1300], set() {}, ...o });
  // close-up cam: in front of character (dist along facing), offset sideways dx, height dy, looking at head
  const fc = (c, dist, dx = 0, dy = 0, fov = 40, push = 0.5, ly = -0.2) => (u) => { const e = hd(c); const yaw = c.root.rotation.y; const f = V(Math.sin(yaw), 0, Math.cos(yaw)), r = V(Math.cos(yaw), 0, -Math.sin(yaw)); const d = dist - push * ease(u); const p = e.clone().addScaledVector(f, d).addScaledVector(r, dx); p.y += dy; return { p: p.toArray(), l: [e.x, e.y + ly, e.z], fov }; };
  const pipHome = (t, expr = 'happy', gest = 'explain', talk = true) => { pose(pip, { pos: deck(P0, 0.5, 4.8, t), rot: 0.15 }); if (talk) TK(pip, t, expr, gest, 1); else LV(pip, t, expr); };

  // ================================================================= SHOTS
  // L0 — the establishing still: golden hour sky village
  S(tw(0), shot('goldenB', { set(lt, u, t) { world(t); pipHome(t, 'happy', 'wave'); }, cam: u => ({ p: wv(mix(72, 58, ease(u)), mix(26, 20, u), mix(96, 80, ease(u))).toArray(), l: wv(0, 14, -14).toArray(), fov: 58 }), overlay: pop('IN THIS TOWN', 0.5, 0.17, -0.05, 0.85, '#ffffff') }));
  S(tw(0, 7), shot('goldenB', { set(lt, u, t) { world(t, 'sky', { roar: lt > 0.15 ? 1 : 0 }); pipHome(t, 'grin', 'wave'); }, cam: u => { const e = hd(pip); return { p: [e.x + 3.2, e.y + mix(1.6, 3.2, u), e.z + 9.5], l: [e.x, e.y + mix(1.0, 3.2, ease(u)), e.z - 2], fov: 50 }; }, overlay: pop('HOT AIR BALLOON', 0.5, 0.18, 0.05, 0.85, '#ffd040') }));
  // L1 — no ground: clouds below / above
  S(tw(1), shot('goldenB', { set(lt, u, t) { world(t); pose(pip, { pos: deck(P0, 0.5, 7.2, t), rot: 0.2, face: 'open' }); LV(pip, t, 'open'); pip.head.rotation.x = 0.5; }, cam: u => { const e = hd(pip); return { p: [e.x + 4.5, e.y + 2.2, e.z + 2.5], l: [e.x + 2, e.y - 40, e.z + mix(30, 38, u)], fov: 64 }; }, overlay: pop('NO GROUND', 0.5, 0.2, -0.05, 0.95, '#ff6a5a') }));
  S(tw(1, 3), shot('goldenB', { set(lt, u, t) { world(t); pipHome(t, 'happy', 'point'); }, cam: u => ({ p: wv(44, mix(-12, -18, u), 84).toArray(), l: wv(0, -2, 0).toArray(), fov: 56 }), overlay: pop('CLOUDS BELOW', 0.5, 0.18, -0.05, 0.85, '#ffffff') }));
  S(tw(1, 6), shot('goldenB', { set(lt, u, t) { world(t); pipHome(t, 'happy', 'up'); }, cam: u => { const e = hd(pip); return { p: [e.x + 2.5, e.y - 1.5, e.z + 4.5], l: [e.x - 2, e.y + 60, e.z - mix(30, 22, u)], fov: 66 }; }, overlay: pop('CLOUDS ABOVE', 0.5, 0.82, 0.05, 0.85, '#ffffff') }));
  // L2 — rope bridge
  S(tw(2), shot('goldenB', { set(lt, u, t) { world(t); const s = mix(0.18, 0.5, lt / 2.6); const p = BR03.walk(s, t); pose(pip, { pos: p.add(BW).toArray(), rot: BR03.yaw(t), walk: 1.1, t }); TK(pip, t, 'happy', 'idle', 1); }, cam: u => { const p = pip.root.position; const y = BR03.yaw(0); const side = V(Math.cos(y), 0, -Math.sin(y)); return { p: p.clone().addScaledVector(side, -14).add(V(Math.sin(y) * 4, 3, Math.cos(y) * 4)).toArray(), l: [p.x, p.y + 2, p.z], fov: 52 }; }, overlay: pop('ROPE BRIDGE', 0.5, 0.18, -0.05, 0.85, '#ffd040') }));
  S(tw(2, 9), shot('goldenB', { shake: 0.25, set(lt, u, t) { world(t, 'sky', { shake: BR03 }); const p = BR03.walk(0.5, t); pose(pip, { pos: p.add(BW).toArray(), rot: BR03.yaw(t), face: 'scared' }); LV(pip, t, 'scared'); pip.armL.rotation.z = -1.2; pip.armR.rotation.z = 1.2; pip.head.rotation.x = 0.55; }, cam: u => { const p = pip.root.position; const y = BR03.yaw(0); return { p: [p.x + Math.sin(y) * 3.5, p.y + 8.5, p.z + Math.cos(y) * 3.5], l: [p.x + Math.sin(y) * 9, p.y - 60, p.z + Math.cos(y) * 9], fov: mix(72, 60, ease(u)) }; }, overlay: pop("DON'T LOOK DOWN", 0.5, 0.18, 0.04, 0.8, '#ff6a5a') }));
  // L3 — Mr. Fig, the mailman
  const figOn = (t, s, sh = false) => { const p = BR01.walk(s, t); pose(fig, { pos: p.add(BW).toArray(), rot: BR01.yaw(t), walk: 0.6, t, lean: 0.25 }); fig.root.position.x += Math.sin(t * 40) * 0.04; fig.armL.rotation.z = -0.9; fig.armR.rotation.z = 0.9; fig.armL.rotation.x = -0.4; fig.armR.rotation.x = -0.4; };
  S(tw(3), shot('goldenB', { set(lt, u, t) { world(t, 'sky', { shake: BR01 }); figOn(t, mix(0.25, 0.4, u)); LV(fig, t, 'worried'); }, cam: u => { const p = fig.root.position; const y = BR01.yaw(0); const f = V(Math.sin(y), 0, Math.cos(y)), sd = V(Math.cos(y), 0, -Math.sin(y)); return { p: p.clone().addScaledVector(f, 10).addScaledVector(sd, 5).add(V(0, 4, 0)).toArray(), l: [p.x, p.y + 3, p.z], fov: 46 }; }, overlay: pop('MR. FIG', 0.5, 0.18, -0.05, 0.9, '#7ab8ff') }));
  S(tw(3, 5), shot('goldenB', { shake: 0.2, set(lt, u, t) { world(t, 'sky', { shake: BR01 }); figOn(t, 0.42); fig.armL.rotation.x = -1.4; fig.armR.rotation.x = -1.4; fig.armL.rotation.z = 0.25; fig.armR.rotation.z = -0.25; LV(fig, t, 'scared'); fig.head.rotation.z = Math.sin(t * 30) * 0.05; }, cam: fc(fig, 6.2, 1.0, 0.3, 42), overlay: pop('TERRIFIED', 0.5, 0.18, 0.05, 0.9, '#ff6a5a') }));
  S(tw(3, 9), shot('goldenB', { shake: 0.5, set(lt, u, t) { world(t, 'sky', { shake: BR01 }); figOn(t, 0.42); fig.armL.rotation.z = -2.4; fig.armR.rotation.z = 2.4; TK(fig, t, 'scared', 'idle', 2, 1); fig.head.rotation.x = -0.25; }, cam: u => { const p = fig.root.position; const y = BR01.yaw(0); const f = V(Math.sin(y), 0, Math.cos(y)); return { p: p.clone().addScaledVector(f, mix(9, 22, ease(u))).add(V(0, mix(4, 9, u), 0)).toArray(), l: [p.x, p.y + 3, p.z], fov: 50 }; }, overlay: K.all(pop('AAAAAAH', 0.5, 0.17, -0.06, 1.0, '#ffffff'), (c, lt, W_, H_, SC) => pop('SINCE 1998', 0.5, 0.82, 0.05, 0.9, '#ffd040')(c, lt - (tw(3, 12) - tw(3, 9)), W_, H_, SC)) }));
  // L4 — Nana Juniper knits everything
  const nanaChair = (t, expr = 'smile', talk = false, gest = 'idle') => { const ch = P2.chair; P2.g.updateMatrixWorld(true); const rk = Math.sin(t * 1.6) * 0.08; ch.rotation.x = rk; const p = ch.getWorldPosition(new THREE.Vector3()); pose(nana, { pos: [p.x, p.y + 1.0, p.z], rot: ch.rotation.y + P2.g.rotation.y, sit: true, pitch: rk }); nana.armL.rotation.x = -1.1; nana.armR.rotation.x = -1.1; nana.armL.rotation.z = 0.25; nana.armR.rotation.z = -0.25; nana.knit.visible = true; nana.knit.rotation.z = Math.sin(t * 9) * 0.12; if (talk) { TK(nana, t, expr, gest, 3); } else LV(nana, t, expr); };
  S(tw(4), shot('goldenB', { set(lt, u, t) { world(t); nanaChair(t, 'happy'); }, cam: u => { const e = hd(nana); return { p: [e.x + mix(6, 5, u), e.y + 1.2, e.z + mix(11, 9.5, ease(u))], l: [e.x, e.y - 1.6, e.z], fov: 44 }; }, overlay: pop('NANA JUNIPER', 0.5, 0.18, -0.05, 0.85, '#c8a8ff') }));
  S(tw(4, 2), shot('goldenB', { set(lt, u, t) { world(t); nanaChair(t, 'happy'); }, cam: u => ({ p: wv(-36 + mix(22, 30, u), mix(10, 16, u), -20 + 36).toArray(), l: wv(-36, 22, -20).toArray(), fov: 58 }), overlay: pop('KNITS THEM ALL', 0.5, 0.82, 0.05, 0.8, '#ffffff') }));
  S(tw(4, 6), shot('goldenB', { set(lt, u, t) { world(t); const k = clamp((lt - 0.55) / 0.35); hole.visible = true; patch.visible = k > 0; patch.scale.set(1, Math.max(0.01, k * (1 + Math.sin(k * PI) * 0.25)), 1); }, cam: u => { const c = bp(P3, 0).add(BW); return { p: [c.x + mix(4, 2, u), c.y + 35.4, c.z + 30], l: [c.x, c.y + 35.4, c.z + 12], fov: 38 }; }, overlay: K.all(pop('HOLE?', 0.5, 0.2, -0.05, 0.9, '#ff6a5a'), (c, lt, W_, H_, SC) => pop('PATCH!', 0.5, 0.78, 0.05, 1.0, '#ffd040')(c, lt - 0.6, W_, H_, SC)) }));
  S(tw(4, 14), shot('goldenB', { set(lt, u, t) { world(t); const p = deck(P2, -1.5, 6.2, t); pose(nana, { pos: p, rot: 0.9 }); nana.knit.visible = false; TK(nana, t, 'angry', 'point', 3); pose(tiko, { pos: deck(P2, 2.6, 7.0, t), rot: -1.3 }); LV(tiko, t, 'smug'); tiko.head.rotation.z = 0.25; tiko.armR.rotation.x = -0.4; }, cam: u => { const a = hd(nana), b = hd(tiko); const m = a.clone().lerp(b, 0.5); return { p: [m.x + 1.0, m.y + 0.6, m.z + mix(12.5, 11, u)], l: [m.x, m.y - 1.2, m.z], fov: 44 }; }, overlay: pop('AND A LECTURE', 0.5, 0.18, -0.04, 0.85, '#c8a8ff') }));
  // L5 — Lulu and her pet cloud
  S(tw(5), shot('goldenB', { set(lt, u, t) { world(t); pose(lulu, { pos: deck(P3, mix(-3, 1.5, u), 5.5, t), rot: PI / 2 - 0.4, walk: 1.3, t }); LV(lulu, t, 'happy'); lulu.walkPet(t, false); }, cam: u => { const e = hd(lulu); return { p: [e.x + 2.5, e.y + 1.2, e.z + 9], l: [e.x + 1.2, e.y + 0.8, e.z], fov: 46 }; }, overlay: pop('LULU', 0.5, 0.18, -0.05, 0.95, '#ffd040') }));
  S(tw(5, 3), shot('goldenB', { set(lt, u, t) { world(t); pose(lulu, { pos: deck(P3, 1.5, 5.5, t), rot: 0.6 }); LV(lulu, t, 'happy'); lulu.walkPet(t, false, [1.4, 3.2, 1.2]); }, cam: u => { const p = lulu.pet.position; return { p: [p.x - 1.8, p.y + 0.2, p.z + mix(6, 4.8, ease(u))], l: [p.x - 0.5, p.y - 0.8, p.z], fov: 42 }; }, overlay: pop('PET CLOUD', 0.5, 0.82, 0.05, 0.9, '#ffffff') }));
  S(tw(5, 5), shot('goldenB', { set(lt, u, t) { world(t); pose(lulu, { pos: deck(P3, 1.5, 5.5, t), rot: 0.2 }); LV(lulu, t, 'sad'); lulu.head.rotation.x = 0.15; lulu.walkPet(t, lt > 0.3, [2.6, 3.4, -0.4]); }, cam: fc(lulu, 4.4, -0.6, 0.2, 42, 0.4, -0.1), overlay: pop('CRIES', 0.5, 0.18, -0.05, 0.9, '#7ac8ff') }));
  S(tw(5, 8), shot('goldenB', { set(lt, u, t) { world(t); pose(lulu, { pos: deck(P3, 1.5, 5.5, t), rot: 0.2 }); LV(lulu, t, 'sad'); lulu.walkPet(t, true, [0, 10, 0]); lulu.pet.scale.setScalar(mix(2, 7, ease(clamp(lt / 0.8)))); lulu.leash.visible = false; pose(mayor, { pos: deck(P3, -3, 3, t), rot: 0.5 }); LV(mayor, t, 'angry'); pose(chef, { pos: deck(P3, 5, 2.5, t), rot: -0.4 }); LV(chef, t, 'shock'); chef.armL.rotation.z = -2.6; chef.armR.rotation.z = 2.6; }, cam: u => { const c = bp(P3, 0).add(BW); return { p: [c.x + 4, c.y + 8, c.z + mix(28, 24, u)], l: [c.x + 1, c.y + 6, c.z + 2], fov: 54 }; }, overlay: pop('ON EVERYONE', 0.5, 0.82, 0.05, 0.85, '#7ac8ff') }));
  // L6 — but nobody knows what's under the clouds (dusk descent)
  S(tw(6), shot('duskB', { set(lt, u, t) { world(t, 'dusk'); pipHome(t, 'worried', 'idle', false); }, cam: u => ({ p: wv(30, mix(-10, -44, ease(u)), 50).toArray(), l: wv(-20, mix(-30, -56, u), -60).toArray(), fov: 56 }), overlay: pop('???', 0.5, 0.2, -0.05, 1.1, '#ffffff') }));
  // L7 — Nana says nothing / the Mayor says monsters
  S(tw(7), shot('duskB', { set(lt, u, t) { world(t, 'dusk'); nanaChair(t, 'smug'); nana.knit.rotation.z = 0; nana.head.rotation.y = 0.35; }, cam: fc(nana, 5.2, 0.8, 0.3, 40, 0.3), overlay: pop('NOTHING.', 0.5, 0.18, -0.05, 0.85, '#c8a8ff') }));
  S(tw(7, 3), shot('duskB', { shake: 0.4, tint: 'rgba(120,0,40,0.16)', set(lt, u, t) { world(t, 'dusk'); pose(mayor, { pos: deck(P4, 0, 6.5, t, 0), rot: 0 }); TK(mayor, t, 'shock', 'up', 5); }, cam: u => { const e = hd(mayor); return { p: [e.x + 2, e.y - mix(3.5, 3.0, u), e.z + mix(11, 9.5, ease(u))], l: [e.x, e.y + 0.4, e.z], fov: 50 }; }, overlay: pop('MONSTERS!', 0.5, 0.2, -0.06, 1.05, '#ff4a4a') }));
  // L8 — night: tie a rope, jump
  const tieP = (t) => V(...deck(P0, 3, 8.6, t, 1.4));
  S(tw(8), shot('nightB', { set(lt, u, t) { world(t, 'night'); pose(pip, { pos: deck(P0, 3, 7.0, t), rot: 0 }); LV(pip, t, 'serious'); fillAt(pip, 60); pip.armL.rotation.x = -1.2; pip.armR.rotation.x = -1.2 + Math.sin(t * 10) * 0.2; pipRope.visible = true; const a = tieP(t); segTo(pipRope, a, K.wpos(pip.body, [0, 2.1, 0])); }, cam: u => { const e = hd(pip); return { p: [e.x + 2.6, e.y + 0.6, e.z + 6.0], l: [e.x, e.y - 1.2, e.z + 1], fov: 46 }; }, overlay: pop('LAST NIGHT', 0.5, 0.18, -0.05, 0.85, '#a8c8ff') }));
  S(tw(8, 10), shot('nightB', { set(lt, u, t) { world(t, 'night'); const k = clamp(lt / 1.1); const p = V(...deck(P0, 3, 9.6, t)); p.y += 1.5 * Math.sin(k * PI) * (k < 0.4 ? 1 : 0) - 26 * Math.pow(Math.max(0, k - 0.15), 2); p.z += k * 2; pose(pip, { pos: p.toArray(), rot: 0.1, face: 'grin' }); LV(pip, t, k < 0.2 ? 'grin' : 'shock'); pip.armL.rotation.z = -2.5; pip.armR.rotation.z = 2.5; pip.legL.rotation.x = -0.4; pip.legR.rotation.x = 0.3; pipRope.visible = true; segTo(pipRope, tieP(t), K.wpos(pip.body, [0, 2.1, 0])); fillAt(pip, 80, 3, 3); }, cam: u => { const b = V(...deck(P0, 3, 8.5, 0)); return { p: [b.x - 1, b.y + 6, b.z + 4.5], l: [b.x, b.y - 20, b.z + 2.5], fov: 62 }; }, overlay: pop('JUMPED', 0.5, 0.2, 0.05, 1.0, '#ffd040') }));
  // L9 — down through the clouds
  const fallP = (lt, y0) => V(BW.x + 3, y0 - lt * 9, BW.z + 12);
  const faller = (t, p, expr = 'shock') => { pose(pip, { pos: p.toArray(), rot: 0.3, pitch: -0.2 }); LV(pip, t, expr); pip.armL.rotation.z = -2.2 + Math.sin(t * 6) * 0.2; pip.armR.rotation.z = 2.2 - Math.sin(t * 6) * 0.2; pip.legL.rotation.x = Math.sin(t * 7) * 0.3; pip.legR.rotation.x = -Math.sin(t * 7) * 0.3; pipRope.visible = true; const top = p.clone().add(V(0, 40, 0)); segTo(pipRope, top, K.wpos(pip.body, [0, 2.1, 0])); fillAt(pip, 50, 3, 2); };
  S(tw(9), shot('cloudB', { fog: [6, 70], set(lt, u, t) { world(t, 'fall'); faller(t, fallP(lt, -40)); }, cam: u => { const p = pip.root.position; return { p: [p.x + 4, p.y + 8, p.z + 6], l: [p.x, p.y + 2, p.z], fov: 60 }; }, overlay: pop('DOWN', 0.5, 0.2, -0.05, 1.0, '#ffffff') }));
  S(tw(9, 4), shot('cloudB', { fog: [5, 60], set(lt, u, t) { world(t, 'fall'); faller(t, fallP(lt, -58)); }, cam: u => { const p = pip.root.position; return { p: [p.x - 3, p.y - 7, p.z + 5], l: [p.x, p.y + 3, p.z], fov: 58 }; }, overlay: pop('DOWN', 0.5, 0.82, 0.06, 1.1, '#ffffff') }));
  S(tw(9, 5), shot('cloudB', { fog: [5, 60], set(lt, u, t) { world(t, 'fall'); faller(t, fallP(lt, -70)); }, cam: u => { const p = pip.root.position; return { p: [p.x + 0.5, p.y + 14, p.z + 0.5], l: [p.x, p.y - 20, p.z], fov: 62 }; }, overlay: pop('DOWN...', 0.5, 0.2, -0.05, 1.15, '#ffffff') }));
  // L10 — and then I saw them. Lights.
  const hang = (t, expr = 'shock') => { const p = V(BW.x + 3, -100 + Math.sin(t * 0.8) * 0.4, BW.z + 12); pose(pip, { pos: p.toArray(), rot: PI + 0.4, pitch: 0.1 }); LV(pip, t, expr); pip.armR.rotation.z = 2.9; pip.armL.rotation.z = -0.4; pip.legL.rotation.x = 0.2; pipRope.visible = true; segTo(pipRope, p.clone().add(V(0, 60, 0)), K.wpos(pip.armR, [0, -1.9, 0])); fillAt(pip, 70, 3, -1.5); };
  S(tw(10), shot('groundB', { fog: [200, 2800], set(lt, u, t) { world(t, 'under'); hang(t, 'shock'); }, cam: u => { const e = hd(pip); const yaw = pip.root.rotation.y; return { p: [e.x + Math.sin(yaw) * 6.5 + 1.2, e.y + 0.6, e.z + Math.cos(yaw) * 6.5], l: [e.x, e.y - 1.0, e.z], fov: 42 }; }, overlay: pop('THEN I SAW THEM', 0.5, 0.18, -0.04, 0.8, '#ffd890') }));
  S(tw(10, 5), shot('groundB', { fog: [200, 2800], bloom: 1.3, set(lt, u, t) { world(t, 'under'); hang(t, 'open'); }, cam: u => { const e = hd(pip); return { p: [e.x + 4, e.y + mix(8, 10, u), e.z + 9], l: [e.x - mix(30, 60, ease(u)), e.y - 160, e.z - 100], fov: 64 }; }, overlay: K.all(pop('LIGHTS', 0.5, 0.18, -0.05, 1.0, '#ffd890'), (c, lt, W_, H_, SC) => pop('MILLIONS', 0.5, 0.82, 0.05, 1.0, '#ffffff')(c, lt - (tw(10, 6) - tw(10, 5)), W_, H_, SC)) }));
  // L11 — a whole town on the ground, looking up
  S(tw(11), shot('groundB', { fog: [250, 3000], bloom: 1.2, set(lt, u, t) { world(t, 'under'); hang(t, 'open'); }, cam: u => ({ p: wv(mix(-60, -20, ease(u)), mix(-430, -470, u), 230).toArray(), l: wv(30, -640, 30).toArray(), fov: 58 }), overlay: pop('A WHOLE TOWN', 0.5, 0.18, -0.05, 0.9, '#ffd890') }));
  const rtTop = () => GT.localToWorld(V(30, 18.6, 30));
  const ground = (t) => { world(t, 'ground'); const r = rtTop(); pose(tiko, { pos: [r.x + 0.4, r.y, r.z + 3.6], rot: PI * 0.85 }); tiko.head.rotation.x = -0.75; LV(tiko, t, 'open'); pose(rosa, { pos: [r.x - 2.6, r.y, r.z + 2.8], rot: PI * 0.9 }); rosa.head.rotation.x = -0.7; LV(rosa, t, 'happy'); fillAt(tiko, 160, 4, 1.5, -1.2); };
  S(tw(11, 6), shot('groundB', { fog: [200, 2000], set(lt, u, t) { ground(t); }, cam: u => { const r = rtTop(); return { p: [r.x - 1.2, r.y + mix(2.2, 1.8, u), r.z - mix(5, 4, u)], l: [r.x - 1.0, r.y + 5.5, r.z + 3.2], fov: 52 }; }, overlay: pop('LOOKING UP', 0.5, 0.18, 0.05, 0.9, '#ffffff') }));
  // L12 — they thought our balloons were stars; they'd been making wishes on us
  S(tw(12), shot('groundB', { fog: [200, 2600], bloom: 1.3, set(lt, u, t) { ground(t); }, cam: u => { const r = rtTop(); return { p: [r.x + 1, r.y + 1.5, r.z + 6], l: [r.x + mix(-8, 4, u), r.y + 300, r.z - 160], fov: 66 }; }, overlay: pop('STARS', 0.5, 0.82, -0.05, 1.05, '#ffd890') }));
  S(tw(12, 6), shot('groundB', { fog: [200, 2000], set(lt, u, t) { ground(t); for (const c of [tiko, rosa]) { c.head.rotation.x = -0.35; c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.armL.rotation.z = 0.5; c.armR.rotation.z = -0.5; LV(c, t, 'happy'); } shoot.visible = true; const k = clamp(lt / 1.2); const r = rtTop(); shoot.position.copy(GT.worldToLocal(V(r.x + mix(60, -40, k), r.y + mix(110, 80, k), r.z - 60))); shoot.material.opacity = Math.sin(k * PI); }, cam: u => { const r = rtTop(); const m = V(r.x - 1.1, r.y + 4.4, r.z + 3.2); return { p: [m.x + 1.6, m.y + 0.6, m.z - mix(9.5, 8.5, u)], l: [m.x + 0.6, m.y - 0.6, m.z], fov: 46 }; }, overlay: pop('MAKING WISHES', 0.5, 0.18, -0.04, 0.85, '#ffd890') }));
  // L13 — every night we turn our lanterns on. Extra bright.
  S(tw(13), shot('nightB', { set(lt, u, t) { world(t, 'night', { ramp: (i) => (lt - 0.35 - (i % 6) * 0.28 - Math.floor(i / 6) * 0.08) / 0.3 }); pipHome(t, 'happy', 'explain'); }, cam: u => ({ p: wv(mix(66, 54, ease(u)), mix(20, 16, u), mix(88, 74, ease(u))).toArray(), l: wv(0, 12, -14).toArray(), fov: 58 }), overlay: pop('LANTERNS ON', 0.5, 0.18, -0.05, 0.85, '#ffd890') }));
  S(tw(13, 9), shot('nightB', { bloom: 1.6, set(lt, u, t) { const k = 1 + ease(clamp(lt / 0.5)) * 1.4; world(t, 'night', { win: 1.6 * k, lan: 2.0 * k, env: 0.9 * k, roar: 1 }); pipHome(t, 'grin', 'up'); }, cam: u => ({ p: wv(mix(30, 40, u), mix(-6, 4, u), 46).toArray(), l: wv(0, mix(18, 22, u), -10).toArray(), fov: 60 }), overlay: pop('EXTRA BRIGHT', 0.5, 0.18, 0.05, 0.95, '#ffffff') }));
  // L14 — CTA
  S(tw(14), shot('nightB', { set(lt, u, t) { world(t, 'night', { win: 2.2, lan: 2.6, env: 1.3 }); pose(pip, { pos: deck(P0, 0.5, 6.0, t), rot: 0.1 }); TK(pip, t, 'happy', 'point', 1); fillAt(pip, 70); }, cam: fc(pip, 5.4, -1.0, 0.4, 42, 0.5), overlay: K.follow(0.05) }));
  S(tw(14, 2), shot('nightB', { bloom: 1.4, set(lt, u, t) { world(t, 'night', { win: 2.2, lan: 2.6, env: 1.3 }); pose(pip, { pos: deck(P0, 0.5, 6.0, t), rot: 0.1 }); TK(pip, t, 'smile', 'idle', 1); pip.head.rotation.x += 0.35; }, cam: u => ({ p: wv(mix(40, 80, ease(u)), mix(22, 40, u), mix(56, 120, ease(u))).toArray(), l: wv(0, 14, -14).toArray(), fov: 56 }), overlay: pop('MAKE A WISH', 0.5, 0.82, -0.04, 0.85, '#ffd890') }));

  return K.finalize(['balloon', 'ground', 'below', 'above', 'bridge', 'down', 'fig', 'terrified', 'screaming', 'nana', 'patch', 'lecture', 'lulu', 'cloud', 'rains', 'nothing', 'monsters', 'jumped', 'lights', 'millions', 'town', 'stars', 'wishes', 'lanterns', 'bright', 'follow', 'wishing'], () => {
    C3.all.forEach(c => { c.root.scale.setScalar(1); }); P2.chair.rotation.x = 0; nana.knit.visible = false; G.ramp = null;
  });
}
