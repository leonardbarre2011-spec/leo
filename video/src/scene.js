import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as B from './builders.js';
import * as T from './textures.js';
import { rng } from './textures.js';

const params = new URLSearchParams(location.search);
const W = +params.get('w') || 720, H = +params.get('h') || 1280;
const LOW = params.has('low');
const EN = params.get('lang') === 'en';

// ------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 2000);

const sky = B.makeSky();
scene.add(sky.mesh);
scene.fog = new THREE.Fog('#cfe8fb', 160, 950);

const hemi = new THREE.HemisphereLight('#bfe3ff', '#5f8a35', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d8', 3.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 4;
scene.add(sun, sun.target);

// ------------------------------------------------------------ world
const ropeT = T.ropeTex();
const groundMat = new THREE.MeshStandardMaterial({ map: T.grassGroundTex(), roughness: 1 });
const gShape = new THREE.Shape(); gShape.moveTo(-700, -700); gShape.lineTo(700, -700); gShape.lineTo(700, 700); gShape.lineTo(-700, 700); gShape.lineTo(-700, -700);
const gHole = new THREE.Path(); gHole.absarc(0, 0, 1.3, 0, Math.PI * 2, true); gShape.holes.push(gHole);
groundMat.map.repeat.set(260 / 1400, 260 / 1400);
const ground = new THREE.Mesh(new THREE.ShapeGeometry(gShape, 48), groundMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const SQ = 15; // square radius
const cob = new THREE.Mesh(new THREE.RingGeometry(1.3, SQ, 64, 1), new THREE.MeshStandardMaterial({ map: T.cobbleTex(), roughness: 0.9 }));
cob.rotation.x = -Math.PI / 2; cob.position.y = 0.012; cob.receiveShadow = true; scene.add(cob);
// north part of the square extends to the houses
const c2s = new THREE.Shape(); c2s.moveTo(-35, 7); c2s.lineTo(35, 7); c2s.lineTo(35, 33); c2s.lineTo(-35, 33); c2s.lineTo(-35, 7);
const c2h = new THREE.Path(); c2h.absarc(0, 10, 1.3, 0, Math.PI * 2, true); c2s.holes.push(c2h);
const cob2 = new THREE.Mesh(new THREE.ShapeGeometry(c2s, 48), cob.material.clone());
cob2.material.map = cob.material.map.clone(); cob2.material.map.repeat.set(0.2, 0.2); cob2.material.map.needsUpdate = true;
cob2.rotation.x = -Math.PI / 2; cob2.position.set(0, 0.011, 10); cob2.receiveShadow = true; scene.add(cob2);

const road = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 220), new THREE.MeshStandardMaterial({ map: T.dirtTex(), roughness: 1 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 13 + 110); road.receiveShadow = true; scene.add(road);

const inHouse = (x, z) => z < -20 || (Math.abs(x) > 26 && z < 6);
const density = (x, z) => {
  if (Math.hypot(x, z) < SQ + 0.4) return 0;
  if (z < 3.5 && Math.abs(x) < 35) return 0;
  if (inHouse(x, z)) return 0;
  if (Math.abs(x) < 1.75 && z > 0) return 0;
  if (Math.abs(x) < 2.3 && z > 0) return 0.35; // road edge, sparse
  const near = Math.abs(x) < 14 ? 1 : 0.45;
  return near;
};
const grassCount = LOW ? 60000 : 520000;
const grass = B.makeGrass({ count: grassCount, area: [-45, -10, 45, 120], accept: density, seed: 5 });
scene.add(grass);
// hero patch: tall dense grass next to the road (low camera shots)
const hero = B.makeGrass({
  count: LOW ? 20000 : 160000, area: [1.6, 40, 8, 75], seed: 9, height: [0.3, 0.6], width: 0.05,
  accept: (x, z) => (x < 1.9 ? 0 : 1),
});
scene.add(hero);

const hills = B.makeHills(); scene.add(hills);

// houses
const houseCols = ['#d6e4f2', '#f1e6c8', '#e9d0d6', '#cfe3d4', '#f4efe6', '#dcd3ee', '#f0d9b8'];
const roofCols = ['#b9493d', '#3f5f86', '#b9493d', '#6b6f78', '#a8553a'];
let hs = 1;
const houses = new THREE.Group(); scene.add(houses);
for (let x = -30; x < 32; x += 6.6) {
  if (x > -21 && x < -11) continue; // church gap
  const h = B.makeHouse({ w: 6.4, d: 8, h: 6 + (hs % 3) * 0.8, wall: houseCols[hs % houseCols.length], roof: roofCols[hs % roofCols.length], seed: hs * 13 });
  h.position.set(x, 0, -26); houses.add(h); hs++;
}
for (const side of [-1, 1]) {
  for (let z = -16; z < 8; z += 7.2) {
    const h = B.makeHouse({ w: 7, d: 8, h: 6.4 + (hs % 2), wall: houseCols[hs % houseCols.length], roof: roofCols[(hs + 1) % roofCols.length], seed: hs * 17 });
    h.position.set(side * 30.5, 0, z); h.rotation.y = -side * Math.PI / 2; houses.add(h); hs++;
  }
}
const church = B.makeChurch(); church.position.set(-16, 0, -31); scene.add(church);

const lamps = [];
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2 + 0.2;
  if (Math.abs(Math.sin(a)) > 0.92 && Math.cos(a) > -0.2 && Math.sin(a) > 0) continue; // keep road clear
  const l = B.makeLamp(); l.position.set(Math.cos(a) * (SQ - 0.8), 0, Math.sin(a) * (SQ - 0.8)); scene.add(l); lamps.push(l);
}
const lampLights = [];
for (const l of lamps.slice(0, 4)) {
  const pl = new THREE.PointLight('#ffc46b', 0, 14, 1.6); pl.position.copy(l.position).setY(3.7); scene.add(pl); lampLights.push(pl);
}

const tr = rng(99);
for (let i = 0; i < 26; i++) {
  const side = i % 2 ? 1 : -1;
  const x = side * (12 + tr() * 32), z = 25 + tr() * 90;
  if (Math.abs(x) < 6) continue;
  const t = B.makeTree(i + 1, 1 + tr() * 0.6); t.position.set(x, 0, z); scene.add(t);
}
for (let i = 0; i < 10; i++) {
  const t = B.makeTree(200 + i, 1.2 + tr() * 0.5); t.position.set(-40 + i * 9 + tr() * 3, 0, -36 - tr() * 6); scene.add(t);
}

// well, stele, bucket, rope
const well = B.makeWell(ropeT); scene.add(well);
const STELE = new THREE.Vector3(2.6, 0, 1.9);
const stele = B.makeStele(EN ? ['NEVER', 'LOOK', 'DOWN'] : ['NE', 'JAMAIS', 'REGARDER', 'EN BAS']);
stele.position.copy(STELE); stele.rotation.y = -0.35; scene.add(stele);

const bucket = B.makeBucket(); scene.add(bucket);
const bread = B.makeBread(); bucket.add(bread);
const key = B.makeKey(); bucket.add(key);
key.position.set(0.02, 0.07, 0.03); key.rotation.set(-Math.PI / 2, 0, 0.5);
const tag = B.makeTag(EN ? [{ t: 'Thank you.' }, { t: 'Tomorrow,' }, { t: 'you come' }, { t: 'down.' }] : [{ t: 'Merci.' }, { t: 'Demain,' }, { t: "c'est vous" }, { t: 'qui' }, { t: 'descendez.', size: 100 }]);
bucket.add(tag);
tag.position.set(-0.05, 0.075, -0.06); tag.rotation.set(-Math.PI / 2, 0, -0.35);
const keyGlint = new THREE.PointLight('#ffd890', 0, 1.2, 2); bucket.add(keyGlint);

const hangRope = B.makeRopeSeg(ropeT, 0.04); scene.add(hangRope);
const pullRope = B.makeRopeTube(ropeT, [
  new THREE.Vector3(0, WELL_Y(), 0.15), new THREE.Vector3(0, 1.45, 1.4), new THREE.Vector3(0, 1.05, 3),
  new THREE.Vector3(0.1, 1.0, 12), new THREE.Vector3(-0.1, 0.98, 25), new THREE.Vector3(0.1, 1.0, 40),
  new THREE.Vector3(-0.05, 0.98, 55), new THREE.Vector3(0.05, 1.0, 70), new THREE.Vector3(0, 0.95, 82), new THREE.Vector3(0.6, 0.1, 86),
], 0.075);
scene.add(pullRope);
function WELL_Y() { return B.WELL.axleY - 0.2; }

// eyes in the well
const eyes = new THREE.Group(); scene.add(eyes);
const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb347').multiplyScalar(6) });
for (const sx of [-1, 1]) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 12), eyeMat); e.position.x = sx * 0.5; e.scale.set(1.2, 1, 0.4); eyes.add(e);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#000' }));
  p.position.set(sx * 0.5, 0, 0.08); p.scale.set(0.5, 1.9, 0.3); eyes.add(p);
}
eyes.rotation.x = -Math.PI / 2; eyes.position.y = -12;
const eyeLight = new THREE.PointLight('#ff8a3c', 0, 9, 1.5); eyeLight.position.y = -11.5; scene.add(eyeLight);

// ------------------------------------------------------------ characters
const me = B.makeCharacter({ seed: 7, skin: '#f2c9a0', shirt: '#2e9e5b', pants: '#2b3445', hair: '#b4452a', hairStyle: 'spiky', hoodie: true });
scene.add(me);
const elders = [];
const elderShirts = ['#6b5b4b', '#4a5a6b', '#7a4a3a', '#5a6b4a', '#504060'];
for (let i = 0; i < 5; i++) {
  const e = B.makeCharacter({ seed: 300 + i, hair: '#d9d9d9', hairStyle: i % 2 ? 'bald' : 'short', beard: i !== 2 ? '#e8e8e8' : null, shirt: elderShirts[i], pants: '#3a3530', cane: i % 2 === 0, face: 'flat' });
  scene.add(e); elders.push(e);
}
const crowd = [];
for (let i = 0; i < 64; i++) {
  const c = B.makeCharacter({ seed: 1000 + i * 7, face: i % 3 ? 'worried' : 'flat' }); scene.add(c); crowd.push(c);
}
const walkers = [];
for (let i = 0; i < 9; i++) {
  const c = B.makeCharacter({ seed: 500 + i * 11, face: 'smile' }); scene.add(c); walkers.push(c);
}

// ------------------------------------------------------------ post
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 3, aperture: 0.004, maxblur: 0.008 });
bokeh.enabled = false;
composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.22, 0.55, 0.92);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, vig: { value: 0.32 }, sat: { value: 1.12 }, lift: { value: new THREE.Vector3(0, 0, 0) }, tint: { value: new THREE.Vector3(1.02, 1.0, 0.97) }, seed: { value: 0 }, fade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, sat, seed, fade; uniform vec3 lift, tint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed)*43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
      c = c*tint + lift;
      c = (c - 0.5) * 1.05 + 0.5;
      vec2 d = vUv - 0.5; d.x *= 0.75; c *= 1. - vig*smoothstep(0.18, 0.75, length(d)*1.3);
      c += (h(vUv*1000.) - 0.5) * 0.025;
      c *= 1. - fade;
      gl_FragColor = vec4(clamp(c,0.,1.), 1.); }`,
});
composer.addPass(grade);

// ------------------------------------------------------------ lighting presets
const PRESETS = {
  day: { sunPos: [-45, 70, 55], sun: '#fff1d8', sunI: 3.3, hemiS: '#bfe3ff', hemiG: '#5f8a35', hemiI: 1.15, top: '#2f86de', hor: '#cfe8fb', fog: '#cfe8fb', cover: 0.48, exp: 1.0, cloud: '#ffffff', cshade: '#b9cbe0', sunC: '#fff3d6', tint: [1.02, 1.0, 0.97], stars: 0, lamps: 0 },
  morning: { sunPos: [60, 40, 60], sun: '#ffe7c2', sunI: 3.0, hemiS: '#c8e4ff', hemiG: '#5f8a35', hemiI: 1.1, top: '#3a8ee0', hor: '#e6eef5', fog: '#dbe8f2', cover: 0.4, exp: 1.0, cloud: '#ffffff', cshade: '#c7d1e3', sunC: '#ffe9c8', tint: [1.03, 1.0, 0.96], stars: 0, lamps: 0 },
  golden: { sunPos: [-70, 26, 40], sun: '#ffc27a', sunI: 3.4, hemiS: '#a9c4e8', hemiG: '#6a6a35', hemiI: 0.85, top: '#4a7cc4', hor: '#ffd2a0', fog: '#f0c9a0', cover: 0.45, exp: 0.95, cloud: '#ffe2c4', cshade: '#c79a8a', sunC: '#ffb36b', tint: [1.07, 0.99, 0.9], stars: 0, lamps: 0.4 },
  dusk: { sunPos: [-80, 14, 25], sun: '#ff9a52', sunI: 3.0, hemiS: '#9aa6d0', hemiG: '#5a4a35', hemiI: 1.05, top: '#3a4f8f', hor: '#ff9e6a', fog: '#c99080', cover: 0.5, exp: 0.9, cloud: '#ffb48a', cshade: '#7d6a8a', sunC: '#ff8a4a', tint: [1.08, 0.97, 0.9], stars: 0, lamps: 1 },
  night: { sunPos: [40, 60, -30], sun: '#9fb6ff', sunI: 0.55, hemiS: '#33467a', hemiG: '#141a22', hemiI: 0.45, top: '#060b1c', hor: '#1c2a4a', fog: '#141d33', cover: 0.35, exp: 1.05, cloud: '#26324f', cshade: '#121828', sunC: '#90a8ff', tint: [0.92, 0.98, 1.12], stars: 1, lamps: 3 },
};
function applyPreset(name, focus) {
  const p = PRESETS[name];
  const f = focus || new THREE.Vector3();
  sun.position.set(f.x + p.sunPos[0], f.y + p.sunPos[1], f.z + p.sunPos[2]);
  sun.target.position.copy(f);
  const sc = sun.shadow.camera; const ext = focusExtent;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
  sun.color.set(p.sun); sun.intensity = p.sunI;
  hemi.color.set(p.hemiS); hemi.groundColor.set(p.hemiG); hemi.intensity = p.hemiI;
  const u = sky.uniforms;
  u.top.value.set(p.top); u.horizon.value.set(p.hor); u.cover.value = p.cover; u.cloud.value.set(p.cloud); u.cloudShade.value.set(p.cshade);
  u.sunColor.value.set(p.sunC); u.stars.value = p.stars;
  u.sunDir.value.set(...p.sunPos).normalize();
  scene.fog.color.set(p.fog);
  renderer.toneMappingExposure = p.exp;
  grade.uniforms.tint.value.set(...p.tint);
  for (const l of lamps) { l.userData.bulb.material.emissiveIntensity = p.lamps * 1.5; }
  for (const l of lampLights) l.intensity = p.lamps * 6;
}
let focusExtent = 25;

// ------------------------------------------------------------ helpers
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
function cam(p0, p1, l0, l1, u, fov = 45, e = ease) {
  const k = e(clamp01(u));
  camera.position.lerpVectors(p0, p1, k);
  camera.lookAt(new THREE.Vector3().lerpVectors(l0, l1, k));
  camera.fov = fov; camera.updateProjectionMatrix();
}
function hideAll() {
  me.visible = false; elders.forEach((e) => (e.visible = false)); crowd.forEach((c) => (c.visible = false)); walkers.forEach((w) => (w.visible = false));
  pullRope.visible = false; hangRope.visible = false; bucket.visible = false; bread.visible = false; key.visible = false; tag.visible = false;
  eyes.visible = false; eyeLight.intensity = 0; keyGlint.intensity = 0;
  bokeh.enabled = false; grade.uniforms.fade.value = 0; bloom.strength = 0.22;
  well.userData.axle.rotation.x = 0; well.userData.roofG.visible = true; well.userData.axle.visible = true;
  hero.visible = true; grass.visible = true;
  me.userData.faceMesh.material.map = me.userData.faceMesh.material.map;
}
const meFaces = { smile: T.faceTex('smile'), worried: T.faceTex('worried'), open: T.faceTex('open') };
function meFace(k) { me.userData.faceMesh.material.map = meFaces[k]; }
function dof(focus, aperture = 0.006, maxblur = 0.01) {
  bokeh.enabled = true;
  bokeh.uniforms.focus.value = focus; bokeh.uniforms.aperture.value = aperture; bokeh.uniforms.maxblur.value = maxblur;
}
function hang(bucketY, x = 0, z = 0) {
  bucket.visible = true; bucket.position.set(x, bucketY, z); bucket.rotation.set(0, 0, 0);
  hangRope.visible = true;
  hangRope.userData.set(V(x, bucketY + 0.84, z), V(0, B.WELL.axleY, 0));
}
function shake(amount, t) {
  camera.position.x += Math.sin(t * 37) * amount; camera.position.y += Math.sin(t * 53 + 1) * amount;
}
function meAtCrank() {
  me.visible = true; me.position.set(B.WELL.postX + 1.05, 0, 0); me.rotation.y = -Math.PI / 2;
}
function noRoof() {
  well.userData.roofG.visible = false; well.userData.axle.visible = false;
  hangRope.userData.set(V(bucket.position.x, bucket.position.y + 0.84, bucket.position.z), V(0, 12, 0));
}
const BUCKET_RIM = V(0.0, B.WELL.h + 0.12, 1.42);

// ------------------------------------------------------------ shots
const SHOTS = {
  village(t, T, u) {
    applyPreset('day', V(0, 0, 0)); focusExtent = 40;
    walkers.forEach((w, i) => {
      w.visible = true;
      const a = i * 0.7 + t * 0.12 * (i % 2 ? 1 : -1);
      const rr = 6 + (i % 4) * 2;
      w.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
      w.rotation.y = -a + (i % 2 ? 0 : Math.PI);
      B.pose(w, 'walk', t);
    });
    cam(V(16, 26, 58), V(9, 9.5, 30), V(0, 3, 0), V(0, 2, -4), u, 48, easeOut);
  },
  deep(t, T, u) {
    applyPreset('day', V(0, 0, 0)); focusExtent = 12;
    hang(-9); noRoof();
    camera.up.set(0, 0, -1); cam(V(0.0, 9.0, 0.6), V(0.0, 4.6, 0.15), V(0, -20, 0), V(0, -20, 0), u, 42);
  },
  bread(t, T, u) {
    applyPreset('morning', V(0, 0, 0)); focusExtent = 8;
    bucket.visible = true; bread.visible = true; bucket.position.copy(BUCKET_RIM); bucket.rotation.y = 0.4;
    me.visible = true; me.position.set(0.6, 0, -2.4); me.rotation.y = 0.1; B.pose(me, 'idle', t); meFace('smile');
    const c = BUCKET_RIM.clone().add(V(0, 0.4, 0));
    cam(V(1.5, 1.85, 3.4), V(-0.7, 1.75, 3.2), c, c, u, 40);
    dof(camera.position.distanceTo(c), 0.012, 0.012);
  },
  empty(t, T, u) {
    applyPreset('dusk', V(0, 0, 0)); focusExtent = 10;
    const y = lerp(-7, 0.6, easeOut(clamp01(u * 1.05)));
    hang(y); well.userData.roofG.visible = false;
    well.userData.axle.rotation.x = -y * 1.8;
    cam(V(0.95, 3.0, 1.05), V(0.85, 2.7, 0.95), V(0, -2, 0), V(0, 0, 0), u, 50);
  },
  me(t, T, u) {
    applyPreset('day', V(3, 0, 4)); focusExtent = 14;
    me.visible = true; me.position.set(3, 0, 4); me.rotation.y = 0.15; meFace('smile');
    B.pose(me, u > 0.3 ? 'wave' : 'idle', t);
    walkers.slice(0, 4).forEach((w, i) => { w.visible = true; w.position.set(-3 + i * 2.5, 0, -6 - i); w.rotation.y = 0.3 * i; B.pose(w, 'idle', t); });
    const P = me.position;
    cam(P.clone().add(V(0.9, 1.3, 5.6)), P.clone().add(V(0.5, 1.3, 4.5)), P.clone().add(V(0, 1.45, 0)), P.clone().add(V(0, 1.5, 0)), u, 44);
    dof(camera.position.distanceTo(P.clone().add(V(0, 1.4, 0))), 0.01, 0.01);
  },
  elders(t, T, u) {
    applyPreset('day', V(-12, 0, -12)); focusExtent = 18;
    elders.forEach((e, i) => {
      e.visible = true; e.position.set(-16 + i * 1.7, 0, -14 + Math.abs(i - 2) * 0.3); e.rotation.y = 0.15;
      B.pose(e, i === 2 && u > 0.35 ? 'point' : 'idle', t);
    });
    cam(V(-19.5, 1.6, -4.2), V(-16.5, 1.55, -4.6), V(-13.8, 1.75, -14), V(-12.3, 1.8, -14), u, 45, (x) => x);
  },
  stone(t, T, u) {
    applyPreset('day', STELE); focusExtent = 8;
    const fwd = V(Math.sin(-0.35), 0, Math.cos(-0.35));
    const tgt = STELE.clone().add(V(0, 1.0, 0));
    const p1 = tgt.clone().addScaledVector(fwd, 2.6).add(V(0, 0.15, 0));
    cam(V(5.6, 1.4, 5.5), p1, tgt.clone().add(V(-0.8, 0, 0)), tgt, u, 42);
  },
  rule(t, T, u) {
    applyPreset('day', STELE); focusExtent = 6;
    const fwd = V(Math.sin(-0.35), 0, Math.cos(-0.35));
    const tgt = STELE.clone().add(V(0, 1.01, 0)).addScaledVector(fwd, 0.16);
    const d0 = 2.35, d1 = 2.1;
    cam(tgt.clone().addScaledVector(fwd, d0), tgt.clone().addScaledVector(fwd, d1), tgt, tgt, u, 42, (x) => x);
  },
  days(t, T, u, shot) {
    const cut = shot.cut ?? 0.5;
    meAtCrank(); meFace('smile');
    if (u < cut) {
      applyPreset('morning', V(0, 0, 0)); focusExtent = 10;
      const y = lerp(0.5, -4, clamp01(u / cut));
      hang(y); bread.visible = true;
      well.userData.axle.rotation.x = -y * 1.8 + 1;
      B.pose(me, 'crank', t);
      const k = u / cut;
      cam(V(3.3, 2.6, -2.6), V(3.0, 2.7, -2.1), V(0.6, 1.0, 0), V(0.3, 0.8, 0), k, 50);
    } else {
      applyPreset('day', V(0, 0, 0)); focusExtent = 10;
      const k = (u - cut) / (1 - cut);
      const y = lerp(0.6, -4, k);
      hang(y); bread.visible = true;
      well.userData.axle.rotation.x = -y * 1.8 + 2;
      B.pose(me, 'crank', t + 2);
      cam(V(-1.4, 0.45, 7.5), V(-0.9, 0.5, 6.4), V(1.0, 1.3, 0), V(1.0, 1.4, 0), k, 45);
    }
  },
  stuck(t, T, u) {
    applyPreset('dusk', V(0, 0, 0)); focusExtent = 10;
    meAtCrank(); meFace('worried');
    B.pose(me, 'strain', t);
    hang(-6);
    well.userData.axle.rotation.x = 0.4 + Math.sin(t * 40) * 0.03;
    hangRope.position.x += Math.sin(t * 55) * 0.01;
    cam(V(0.6, 0.9, 3.4), V(1.1, 1.05, 2.7), V(2.4, 1.45, 0), V(2.5, 1.55, 0), u, 44);
    shake(0.004, t);
  },
  pull(t, T, u) {
    applyPreset('golden', V(0, 0, 50)); focusExtent = 60;
    pullRope.visible = true;
    const back = t * 0.35;
    crowd.forEach((c, i) => {
      c.visible = true;
      const side = i % 2 ? 1 : -1;
      const z = 5 + Math.floor(i / 2) * 2.3 + back + (i % 5) * 0.12;
      c.position.set(side * 0.5, 0, z);
      c.rotation.y = Math.PI + side * 0.12;
      B.pose(c, 'pull', t, 1);
    });
    cam(V(3.3, 1.0, 64), V(3.0, 1.1, 59), V(-0.6, 1.2, 16), V(-0.6, 1.3, 10), u, 42, (x) => x);
  },
  out(t, T, u) {
    applyPreset('golden', V(0, 0, 0)); focusExtent = 10;
    const k = easeOut(clamp01(u * 1.3));
    const y = lerp(-3, 1.15, k);
    hang(y); well.userData.roofG.visible = false;
    well.userData.axle.rotation.x = -y * 3;
    bucket.rotation.z = Math.sin(t * 5) * 0.08 * (1 - k * 0.6);
    pullRope.visible = true;
    crowd.slice(0, 6).forEach((c, i) => { c.visible = true; const side = i % 2 ? 1 : -1; c.position.set(side * 0.5, 0, 4 + Math.floor(i / 2) * 2.2); c.rotation.y = Math.PI; B.pose(c, 'pull', t); });
    cam(V(-3.4, 1.5, 4.0), V(-2.9, 1.6, 3.4), V(0, 1.0, 0), V(0, 1.5, 0), u, 46);
    shake(0.006 * (1 - k), t);
  },
  key(t, T, u) {
    applyPreset('dusk', V(0, 0, 0)); focusExtent = 6;
    bucket.visible = true; key.visible = true; tag.visible = true;
    bucket.position.copy(BUCKET_RIM); bucket.rotation.y = 0.4;
    keyGlint.intensity = 0.4 + Math.max(0, Math.sin(u * Math.PI * 2 - 1)) * 1.5;
    keyGlint.position.set(0.15, 0.35, 0.15);
    const c = bucket.position.clone().add(V(0, 0.08, 0));
    const p0 = c.clone().add(V(0.4, 1.25, 0.95)), p1 = c.clone().add(V(0.18, 0.85, 0.5));
    cam(p0, p1, c, c, u, 40);
    dof(camera.position.distanceTo(c), 0.02, 0.012);
  },
  tag(t, T, u) {
    applyPreset('dusk', V(0, 0, 0)); focusExtent = 6;
    bucket.visible = true; key.visible = true; tag.visible = true;
    bucket.position.copy(BUCKET_RIM); bucket.rotation.y = 0.4;
    keyGlint.intensity = 0.8; keyGlint.position.set(0.1, 0.3, 0.1);
    const c = new THREE.Vector3(); tag.getWorldPosition(c);
    const a = lerp(0.5, -0.2, ease(u));
    cam(c.clone().add(V(Math.sin(a) * 0.32, 0.42, Math.cos(a) * 0.32)), c.clone().add(V(Math.sin(a) * 0.26, 0.36, Math.cos(a) * 0.26)), c, c, u, 40, (x) => x);
    camera.position.copy(c.clone().add(V(Math.sin(a) * lerp(0.36, 0.28, u), lerp(0.42, 0.34, u), Math.cos(a) * lerp(0.36, 0.28, u))));
    camera.lookAt(c);
    dof(camera.position.distanceTo(c), 0.03, 0.012);
  },
  note(t, T, u) {
    applyPreset('dusk', V(0, 0, 0)); focusExtent = 6;
    bucket.visible = true; key.visible = true; tag.visible = true;
    bucket.position.copy(BUCKET_RIM); bucket.rotation.y = 0.4;
    keyGlint.intensity = 0.15; keyGlint.position.set(0.0, 0.32, 0.05); renderer.toneMappingExposure = 0.62; bloom.strength = 0.08;
    tag.updateWorldMatrix(true, false);
    const c = new THREE.Vector3(); tag.getWorldPosition(c);
    const n = V(0, 0, 1).applyQuaternion(tag.getWorldQuaternion(new THREE.Quaternion()));
    const up = V(0, 1, 0).applyQuaternion(tag.getWorldQuaternion(new THREE.Quaternion()));
    const d = lerp(0.24, 0.215, u);
    camera.position.copy(c).addScaledVector(n, d);
    camera.up.copy(up);
    camera.lookAt(c);
    camera.fov = 40; camera.updateProjectionMatrix();
    camera.rotateZ(Math.sin(u * 2) * 0.015);
  },
  night(t, T, u, shot) {
    applyPreset('night', V(0, 0, 0)); focusExtent = 14;
    hang(-30); noRoof(); hangRope.visible = false;
    const open = shot.eyesAt ?? 0.55;
    const k = clamp01((u - open) / 0.08);
    eyes.visible = u > open;
    eyes.scale.set(1, Math.max(0.03, easeOut(k)), 1);
    eyes.children.forEach((e) => { e.scale.y = e.scale.y; });
    eyeLight.intensity = k * 30;
    const push = u < open ? lerp(0, 0.4, ease(u / open)) : 0.4 + easeOut(clamp01((u - open) / (1 - open))) * 1.8;
    camera.position.set(0, 8.5 - push * 2.2, 0.3 - push * 0.1);
    camera.up.set(0, 0, -1);
    camera.lookAt(0, -20, 0);
    camera.fov = 40; camera.updateProjectionMatrix();
    if (u > open) shake(0.01 * (1 - k * 0.5), t);
    const fadeStart = 0.93;
    grade.uniforms.fade.value = clamp01((u - fadeStart) / (1 - fadeStart));
  },
};

// ------------------------------------------------------------ captions
const cap = document.createElement('canvas'); cap.width = W; cap.height = H;
const cx = cap.getContext('2d');
let timeline = null;
let chunks = [];

function buildChunks(tl) {
  const out = [];
  for (const s of tl.shots) {
    let cur = null;
    for (const w of s.words) {
      const txt = w.w;
      const newSent = cur && /^[A-ZÀÂÉÈ]/.test(txt) && !/^(J|C|I)'/.test(txt) && txt !== 'I';
      if (!cur || newSent || cur.words.length >= 3 || (cur.text + ' ' + txt).length > 17) {
        cur = { start: w.t, words: [], text: '' }; out.push(cur);
      }
      cur.words.push(txt); cur.text = cur.words.join(' ').toLowerCase();
      cur.end = w.t + w.d;
    }
  }
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].hide = next ? Math.min(next.start, out[i].end + 0.9) : out[i].end + 0.9;
  }
  return out;
}

function drawCaption(gt) {
  const c = chunks.find((k) => gt >= k.start && gt < k.hide);
  if (!c) return;
  const age = gt - c.start;
  const s = 1 + 0.12 * Math.max(0, 1 - age / 0.09);
  const fs = Math.round(W * 0.058);
  cx.save();
  cx.translate(W / 2, H * 0.155);
  cx.scale(s, s);
  cx.font = `900 ${fs}px "Nunito"`;
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineJoin = 'round';
  cx.shadowColor = 'rgba(0,0,0,0.75)'; cx.shadowBlur = fs * 0.28; cx.shadowOffsetY = fs * 0.06;
  cx.lineWidth = fs * 0.14; cx.strokeStyle = 'rgba(20,20,20,0.85)';
  cx.strokeText(c.text, 0, 0);
  cx.shadowColor = 'transparent';
  cx.fillStyle = '#ffffff';
  cx.fillText(c.text, 0, 0);
  cx.restore();
}

// ------------------------------------------------------------ API
window.setup = async (tl) => {
  timeline = tl;
  for (const s of tl.shots) {
    s.dur = s.end - s.start;
    if (s.id === 'days') {
      const i = s.words.findIndex((w, k) => k > 0 && /^(le|the)$/.test(w.w.toLowerCase()));
      s.cut = i > 0 ? (s.words[i].t - s.start - 0.05) / s.dur : 0.5;
    }
    if (s.id === 'night') {
      const last = s.words[s.words.length - 1];
      s.eyesAt = (last.t + last.d + 0.25 - s.start) / s.dur;
    }
  }
  chunks = buildChunks(tl);
  await document.fonts.load('900 40px "Nunito"');
  return true;
};

window.renderAt = (gt, frame = 0) => {
  const shot = timeline.shots.find((s) => gt >= s.start && gt < s.end) || timeline.shots[timeline.shots.length - 1];
  const t = gt - shot.start;
  B.shared.time.value = gt;
  hideAll();
  camera.up.set(0, 1, 0);
  SHOTS[shot.id](t, shot.dur, t / shot.dur, shot);
  grade.uniforms.seed.value = frame * 0.37;
  grass.userData.lod(camera.position); hero.userData.lod(camera.position, 20);
  composer.render();
  cx.clearRect(0, 0, W, H);
  cx.drawImage(renderer.domElement, 0, 0);
  drawCaption(gt);
  return shot.id;
};

window.grab = (q = 0.92) => cap.toDataURL('image/jpeg', q);
window.ready = true;
