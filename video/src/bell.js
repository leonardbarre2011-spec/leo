// "The Bell" — realistic materials (Poly Haven CC0 PBR + HDRI), blocky (brick-avatar) shapes.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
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

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.03, 3000);
scene.fog = new THREE.Fog('#c9d6e0', 120, 900);

// ------------------------------------------------------------ PBR textures
const texLoader = new THREE.TextureLoader();
const texCache = {};
function pbr(name, repeat = [1, 1], o = {}) {
  const load = (f, srgb) => {
    const key = name + f + repeat.join();
    if (texCache[key]) return texCache[key];
    const t = texLoader.load(`assets/tex/${name}/${f}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return (texCache[key] = t);
  };
  const arm = load('arm', false);
  const m = new THREE.MeshStandardMaterial(Object.assign({
    map: o.noDiffuse ? null : load('diff', true), normalMap: load('nor', false), roughnessMap: arm, aoMap: arm,
    metalness: 0, roughness: 1, normalScale: new THREE.Vector2(o.normal ?? 1, o.normal ?? 1),
  }, o.mat || {}));
  return m;
}
const loadingManager = THREE.DefaultLoadingManager;
const texturesReady = new Promise((res) => { loadingManager.onLoad = res; });

// ------------------------------------------------------------ HDRI environments
const PRESETS = {
  day:    { file: 'kloofendal_48d_partly_cloudy_puresky', az: 2.0, exp: 0.95, sunI: 3.4, sunC: '#fff4e2', envI: 1.0, bg: 1.0, fog: '#cdd9e3', tint: [1.0, 1.0, 1.0] },
  golden: { file: 'qwantani_late_afternoon_puresky', az: 2.6, exp: 0.95, sunI: 3.6, sunC: '#ffd2a0', envI: 0.9, bg: 1.0, fog: '#e6cfae', tint: [1.04, 1.0, 0.94] },
  dusk:   { file: 'qwantani_dusk_2_puresky', az: 1.35, exp: 1.25, sunI: 2.2, sunC: '#ff9e5e', envI: 1.0, bg: 1.0, fog: '#a98a86', tint: [1.04, 0.97, 0.95] },
};
const envs = {};
async function loadEnvs() {
  const pm = new THREE.PMREMGenerator(renderer);
  const loader = new RGBELoader();
  for (const [k, p] of Object.entries(PRESETS)) {
    const tex = await loader.loadAsync(`assets/hdri/${p.file}.hdr`);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    // find the sun: brightest pixel (sampled) in upper hemisphere
    const { data, width, height } = tex.image;
    const half = data instanceof Uint16Array;
    const f = half ? THREE.DataUtils.fromHalfFloat : (v) => v;
    let best = -1, bu = 0, bv = 0;
    for (let y = 0; y < height / 2; y += 2) for (let x = 0; x < width; x += 2) {
      const i = (y * width + x) * 4;
      const l = f(data[i]) + f(data[i + 1]) + f(data[i + 2]);
      if (l > best) { best = l; bu = x / width; bv = y / height; }
    }
    // clamp the sun's hottest pixels (avoid inf/NaN in bloom)
    if (half) { const cap = THREE.DataUtils.toHalfFloat(400); for (let i = 0; i < data.length; i++) { if ((i & 3) !== 3 && (data[i] & 0x7fff) > cap) data[i] = cap; } }
    else { for (let i = 0; i < data.length; i++) if ((i & 3) !== 3 && !(data[i] <= 400)) data[i] = 400; }
    tex.needsUpdate = true;
    // equirect: u -> longitude, v (row from top) -> latitude
    const lon = (bu - 0.5) * Math.PI * 2, lat = (0.5 - bv) * Math.PI;
    envs[k] = { bg: tex, env: pm.fromEquirectangular(tex).texture, lon, lat, peak: best };
    console.log(`env ${k}: sun lon ${(lon * 57.3).toFixed(1)} lat ${(lat * 57.3).toFixed(1)} peak ${best.toFixed(1)}`);
  }
  pm.dispose();
}

const hemi = new THREE.HemisphereLight('#bcd4ea', '#4f5a33', 0.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff', 3);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
scene.add(sun, sun.target);
let focusExtent = 25;
let current = null;
function applyPreset(name, focus = new THREE.Vector3()) {
  const p = PRESETS[name], e = envs[name];
  if (current !== name) {
    scene.background = e.bg; scene.environment = e.env; current = name;
  }
  // rotate the HDRI so its sun sits at azimuth p.az (radians, world)
  const rot = e.lon - p.az;
  scene.backgroundRotation.set(0, rot, 0); scene.environmentRotation.set(0, rot, 0);
  scene.backgroundIntensity = p.bg; scene.environmentIntensity = p.envI;
  const el = Math.max(e.lat, 0.08);
  const dir = new THREE.Vector3(Math.cos(el) * Math.cos(p.az), Math.sin(el), Math.cos(el) * Math.sin(p.az));
  sun.position.copy(focus).addScaledVector(dir, 150); sun.target.position.copy(focus);
  const sc = sun.shadow.camera; sc.left = -focusExtent; sc.right = focusExtent; sc.top = focusExtent; sc.bottom = -focusExtent;
  sc.near = 1; sc.far = 400; sc.updateProjectionMatrix();
  sun.color.set(p.sunC); sun.intensity = p.sunI;
  renderer.toneMappingExposure = p.exp;
  scene.fog.color.set(p.fog);
  grade.uniforms.tint.value.set(...p.tint);
}
window.__sunDir = () => sun.position.clone().sub(sun.target.position).normalize().toArray();

// ------------------------------------------------------------ materials
const M = {
  cobble: pbr('cobblestone_floor_08', [14, 14]),
  ground: pbr('forest_ground_04', [180, 180], { mat: { color: '#9fae7a' } }),
  meadow: pbr('grass_ground', [220, 220]),
  path: pbr('stony_dirt_path', [1.2, 70]),
  plaster: pbr('white_plaster_rough_02', [2, 2]),
  roof: pbr('clay_roof_tiles_02', [3, 3]),
  planks: pbr('brown_planks_05', [1, 1]),
  stone: pbr('old_stone_wall', [2, 2]),
  bark: pbr('bark_brown_02', [1, 2]),
  leather: pbr('brown_leather', [1, 1]),
  denim: pbr('denim_fabric', [1.5, 1.5]),
};
const fabricN = pbr('cotton_jersey', [2, 2], { noDiffuse: true });
const fleeceN = pbr('knitted_fleece', [2, 2], { noDiffuse: true });
function cloth(color) { const m = fabricN.clone(); m.color = new THREE.Color(color); m.normalScale = new THREE.Vector2(0.8, 0.8); return m; }
function plasterTint(color) { const m = M.plaster.clone(); m.color = new THREE.Color(color); return m; }
const glass = new THREE.MeshStandardMaterial({ color: '#1b2a36', metalness: 0.9, roughness: 0.06 });
const frameW = new THREE.MeshStandardMaterial({ color: '#efece4', roughness: 0.55 });

// real-world-ish UVs for boxes (so tiled textures keep scale)
function boxUV(geo, scale = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i); } else if (ay >= az) { u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u * scale, v * scale);
  }
  geo.setAttribute('uv1', uv.clone());
  return geo;
}
function mesh(geo, mat, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }

// ------------------------------------------------------------ ground
const ground = mesh(new THREE.PlaneGeometry(2400, 2400), M.ground, false, true);
ground.geometry.setAttribute('uv1', ground.geometry.attributes.uv);
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const SQ = 16;
const square = mesh(new THREE.PlaneGeometry(76, 36), M.cobble, false, true);
square.geometry.setAttribute('uv1', square.geometry.attributes.uv);
M.cobble.map.repeat.set(30, 14); M.cobble.normalMap.repeat.set(30, 14); M.cobble.roughnessMap.repeat.set(30, 14);
square.rotation.x = -Math.PI / 2; square.position.set(0, 0.01, -6); scene.add(square);
const road = mesh(new THREE.PlaneGeometry(4, 240), M.path, false, true);
road.geometry.setAttribute('uv1', road.geometry.attributes.uv);
road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 12 + 120); scene.add(road);

// grass: village edges + the big meadow
const meadowDensity = (x, z) => {
  if (z < 12.5) return 0;
  if (Math.abs(x) < 2.1) return 0;
  if (Math.abs(x) < 2.8) return 0.4;
  return 1;
};
const grassA = B.makeGrass({ count: LOW ? 60000 : 380000, area: [-40, 12, 40, 110], accept: meadowDensity, seed: 21, height: [0.25, 0.55], width: 0.035 });
scene.add(grassA);
const grassTall = B.makeGrass({ count: LOW ? 30000 : 140000, area: [2.8, 48, 14, 74], accept: (x, z) => (Math.hypot(x - 6.1, (z - 62.8) * 0.8) < 3.2 ? 0 : 1), seed: 22, height: [0.45, 0.95], width: 0.04 });
scene.add(grassTall);
// recolor grass to natural tones
for (const g of [grassA, grassTall]) g.traverse((m) => {
  if (!m.isInstancedMesh) return;
  const r = rng(m.id); const c = new THREE.Color();
  const pal = ['#5f7d2c', '#6f8f35', '#86a046', '#9aa851', '#4d6a25', '#a9a85e', '#7c9a3e'].map((h) => new THREE.Color(h));
  for (let i = 0; i < m.userData.full; i++) { c.copy(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.8 + r() * 0.35); m.setColorAt(i, c); }
  m.instanceColor.needsUpdate = true;
  m.material.roughness = 0.6;
});

// distant hills
const hills = new THREE.Group(); scene.add(hills);
{
  const r = rng(5);
  const hm = M.ground.clone(); hm.color = new THREE.Color('#6f9a4a');
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const d = 380 + r() * 200;
    const m = mesh(new THREE.SphereGeometry(1, 40, 20), hm, false, false);
    m.scale.set(120 + r() * 120, 25 + r() * 45, 90 + r() * 60);
    m.position.set(Math.cos(a) * d, -8, Math.sin(a) * d); hills.add(m);
  }
}

// ------------------------------------------------------------ trees (bark + leaf cards)
function leafCardTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const r = rng(77);
  for (let i = 0; i < 70; i++) {
    const px = 128 + (r() - 0.5) * 190, py = 128 + (r() - 0.5) * 190;
    if (Math.hypot(px - 128, py - 128) > 110) continue;
    const g = 70 + r() * 70;
    x.fillStyle = `rgb(${g * 0.55},${g + 20},${g * 0.35})`;
    x.save(); x.translate(px, py); x.rotate(r() * 6.28);
    x.beginPath(); x.ellipse(0, 0, 13, 6, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(-12, -0.6, 24, 1.2);
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const leafMat = new THREE.MeshStandardMaterial({ map: leafCardTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 });
function makeTree(seed, s = 1) {
  const r = rng(seed);
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.18 * s, 0.32 * s, 4 * s, 10), M.bark); trunk.position.y = 2 * s; g.add(trunk);
  for (let k = 0; k < 4; k++) {
    const b = mesh(new THREE.CylinderGeometry(0.05 * s, 0.11 * s, 2.2 * s, 6), M.bark);
    b.position.set(0, (3 + k * 0.5) * s, 0); b.rotation.set((r() - 0.5) * 1.6, r() * 6, (r() - 0.5) * 1.6); b.translateY(0.9 * s); g.add(b);
  }
  const n = 320;
  const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1 * s, 1.1 * s), leafMat, n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  const col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let x, y, z;
    do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1);
    v.set(x * 2.6 * s, 4.6 * s + y * 2.1 * s, z * 2.6 * s);
    e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
    m4.compose(v, q, sc.setScalar(0.8 + r() * 0.6)); cards.setMatrixAt(i, m4);
    const shade = 0.55 + 0.45 * (y * 0.5 + 0.5); col.setRGB(shade, shade, shade); cards.setColorAt(i, col);
  }
  cards.castShadow = true; cards.receiveShadow = true; g.add(cards);
  return g;
}
{
  const r = rng(9);
  for (let i = 0; i < 30; i++) {
    const side = i % 2 ? 1 : -1;
    const t = makeTree(i + 3, 0.9 + r() * 0.5);
    t.position.set(side * (22 + r() * 40), 0, 18 + r() * 120); t.rotation.y = r() * 6; scene.add(t);
  }
  for (let i = 0; i < 12; i++) { const t = makeTree(100 + i, 1.1 + r() * 0.4); t.position.set(-55 + i * 10 + r() * 4, 0, -38 - r() * 8); scene.add(t); }
}

// ------------------------------------------------------------ houses (plaster, tiles, real windows)
function makeHouse({ w = 7, d = 8, h = 6.5, wall = '#efe6d2', shutter = '#4f6d5a', seed = 1 }) {
  const r = rng(seed);
  const g = new THREE.Group();
  const bm = plasterTint(wall);
  const body = mesh(boxUV(new THREE.BoxGeometry(w, h, d), 0.5), bm); body.position.y = h / 2; g.add(body);
  const plinth = mesh(boxUV(new THREE.BoxGeometry(w + 0.08, 0.6, d + 0.08), 0.5), M.stone); plinth.position.y = 0.3; g.add(plinth);
  // roof (two slabs)
  const rh = h * 0.42, slope = Math.atan2(rh, d / 2), len = Math.hypot(rh, d / 2) + 0.5;
  for (const sz of [-1, 1]) {
    const slab = mesh(boxUV(new THREE.BoxGeometry(w + 0.6, 0.14, len), 0.35), M.roof);
    slab.position.set(0, h + rh / 2, sz * d / 4 + sz * 0.1); slab.rotation.x = sz * slope; g.add(slab);
  }
  const gs = new THREE.Shape(); gs.moveTo(-d / 2, 0); gs.lineTo(0, rh); gs.lineTo(d / 2, 0);
  const gg = new THREE.ShapeGeometry(gs); { const p = gg.attributes.position, uv = gg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) * 0.5, p.getY(i) * 0.5); gg.setAttribute('uv1', uv.clone()); }
  for (const sx of [-1, 1]) { const gm = mesh(gg, bm); gm.material = bm.clone(); gm.material.side = THREE.DoubleSide; gm.rotation.y = Math.PI / 2; gm.position.set(sx * w / 2, h, 0); g.add(gm); }
  const ch = mesh(boxUV(new THREE.BoxGeometry(0.8, 2.2, 0.8), 0.5), M.stone); ch.position.set(w * 0.28, h + rh * 0.75, -d * 0.12); g.add(ch);
  // windows on front (+z) & back
  const sh = new THREE.MeshStandardMaterial({ color: shutter, roughness: 0.6, map: M.planks.map });
  const floors = h > 7 ? 2 : 2, cols = w > 6.5 ? 3 : 2;
  for (const fz of [1]) {
    for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
      const x = (k - (cols - 1) / 2) * (w / cols);
      const isDoor = f === 0 && k === Math.floor(cols / 2);
      const y = isDoor ? 1.25 : 1.9 + f * 2.6;
      const ww = isDoor ? 1.15 : 0.95, wh = isDoor ? 2.3 : 1.35;
      const z = fz * (d / 2 + 0.01);
      const fr = mesh(new THREE.BoxGeometry(ww + 0.16, wh + 0.16, 0.1), frameW); fr.position.set(x, y, z); g.add(fr);
      if (isDoor) {
        const door = mesh(boxUV(new THREE.BoxGeometry(ww, wh, 0.12), 0.8), new THREE.MeshStandardMaterial({ map: M.planks.map, normalMap: M.planks.normalMap, color: ['#7a3b2a', '#2f4a63', '#3e5a3a'][seed % 3], roughness: 0.6 }));
        door.position.set(x, y, z + 0.03); g.add(door);
        const knob = mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: '#b08a3c', metalness: 1, roughness: 0.3 })); knob.position.set(x + 0.4, y, z + 0.12); g.add(knob);
      } else {
        const gl = mesh(new THREE.PlaneGeometry(ww, wh), glass, false, true); gl.position.set(x, y, z + 0.06); g.add(gl);
        const mull = mesh(new THREE.BoxGeometry(0.06, wh, 0.05), frameW); mull.position.set(x, y, z + 0.08); g.add(mull);
        const mul2 = mesh(new THREE.BoxGeometry(ww, 0.06, 0.05), frameW); mul2.position.set(x, y, z + 0.08); g.add(mul2);
        const sill = mesh(new THREE.BoxGeometry(ww + 0.35, 0.08, 0.22), M.stone); sill.position.set(x, y - wh / 2 - 0.1, z + 0.1); g.add(sill);
        for (const sx of [-1, 1]) {
          const s = mesh(boxUV(new THREE.BoxGeometry(ww * 0.5, wh + 0.1, 0.05), 1), sh); s.position.set(x + sx * (ww * 0.78), y, z + 0.05); g.add(s);
        }
        if (r() < 0.5) { // flower box
          const fb = mesh(new THREE.BoxGeometry(ww, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.8 })); fb.position.set(x, y - wh / 2 - 0.02, z + 0.22); g.add(fb);
          for (let q = 0; q < 6; q++) { const fl = mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: ['#d23a4a', '#f2c84b', '#e86aa0', '#ffffff'][q % 4], roughness: 0.6 })); fl.position.set(x - ww / 2 + 0.12 + q * (ww - 0.24) / 5, y - wh / 2 + 0.1, z + 0.22); g.add(fl); }
        }
      }
    }
  }
  return g;
}
const houseCols = ['#efe6d2', '#e7d3b5', '#dfe6e8', '#ead6cf', '#f2ecd9', '#d9dcc7', '#e9dcc0'];
const shutters = ['#4f6d5a', '#3b5878', '#7a3b2a', '#6b6b6b', '#4a5d3a'];
let hs = 1;
for (let x = -33; x < 34; x += 7.3) {
  if (x > -19 && x < -2) { continue; }
  const h = makeHouse({ w: 7, d: 8.5, h: 6.4 + (hs % 3) * 0.7, wall: houseCols[hs % 7], shutter: shutters[hs % 5], seed: hs * 13 });
  h.position.set(x, 0, -27); scene.add(h); hs++;
}
for (const side of [-1, 1]) for (let z = -17; z < 8; z += 8) {
  const h = makeHouse({ w: 7.6, d: 8, h: 6.6 + (hs % 2) * 0.8, wall: houseCols[hs % 7], shutter: shutters[(hs + 2) % 5], seed: hs * 17 });
  h.position.set(side * 31, 0, z); h.rotation.y = -side * Math.PI / 2; scene.add(h); hs++;
}

// ------------------------------------------------------------ church + bell
const CH = new THREE.Vector3(-10.5, 0, -30);
const church = new THREE.Group(); church.position.copy(CH); scene.add(church);
{
  const nave = mesh(boxUV(new THREE.BoxGeometry(9, 8, 15), 0.5), plasterTint('#ece4d4')); nave.position.set(0, 4, -3); church.add(nave);
  const base = mesh(boxUV(new THREE.BoxGeometry(9.1, 1.2, 15.1), 0.5), M.stone); base.position.set(0, 0.6, -3); church.add(base);
  const rh = 4.5, slope = Math.atan2(rh, 4.5), len = Math.hypot(rh, 4.5) + 0.6;
  for (const sx of [-1, 1]) { const s = mesh(boxUV(new THREE.BoxGeometry(0.16, len, 15.6), 0.35), M.roof); s.position.set(sx * 2.3, 8 + rh / 2, -3); s.rotation.z = -sx * (Math.PI / 2 - slope); church.add(s); }
  // tower: stone shaft
  const T0 = 5.2, TH = 13;
  const shaft = mesh(boxUV(new THREE.BoxGeometry(T0, TH, T0), 0.45), M.stone); shaft.position.set(0, TH / 2, 6.6); church.add(shaft);
  const door = mesh(new THREE.BoxGeometry(1.8, 3.2, 0.2), new THREE.MeshStandardMaterial({ map: M.planks.map, normalMap: M.planks.normalMap, color: '#6a4026' })); door.position.set(0, 1.6, 6.6 + T0 / 2); church.add(door);
  const clockFace = mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshStandardMaterial({ color: '#f1ead8', roughness: 0.5 })); clockFace.position.set(0, 10, 6.6 + T0 / 2 + 0.02); church.add(clockFace);
  const hand = new THREE.MeshStandardMaterial({ color: '#111' });
  const h1 = mesh(new THREE.BoxGeometry(0.08, 0.7, 0.03), hand); h1.position.set(0.12, 10.25, 6.6 + T0 / 2 + 0.05); h1.rotation.z = -0.5; church.add(h1);
  const h2 = mesh(new THREE.BoxGeometry(0.08, 0.5, 0.03), hand); h2.position.set(-0.15, 9.9, 6.6 + T0 / 2 + 0.05); h2.rotation.z = 2.1; church.add(h2);
  // belfry: 4 corner pillars + floor + lintel
  const BY = TH, BH = 4.2;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const p = mesh(boxUV(new THREE.BoxGeometry(1.0, BH, 1.0), 0.45), M.stone); p.position.set(x * (T0 / 2 - 0.5), BY + BH / 2, 6.6 + z * (T0 / 2 - 0.5)); church.add(p);
  }
  const lintel = mesh(boxUV(new THREE.BoxGeometry(T0 + 0.3, 0.9, T0 + 0.3), 0.45), M.stone); lintel.position.set(0, BY + BH + 0.45, 6.6); church.add(lintel);
  const ledge = mesh(boxUV(new THREE.BoxGeometry(T0 + 0.4, 0.3, T0 + 0.4), 0.45), M.stone); ledge.position.set(0, BY + 0.15, 6.6); church.add(ledge);
  const spire = mesh(new THREE.ConeGeometry(T0 * 0.78, 7, 4, 1), M.roof); spire.position.set(0, BY + BH + 0.9 + 3.5, 6.6); spire.rotation.y = Math.PI / 4; church.add(spire);
  const cross = mesh(new THREE.BoxGeometry(0.15, 1.4, 0.15), new THREE.MeshStandardMaterial({ color: '#3a3a3a', metalness: 0.8, roughness: 0.4 })); cross.position.set(0, BY + BH + 8.2, 6.6); church.add(cross);
  const cb = mesh(new THREE.BoxGeometry(0.8, 0.15, 0.15), cross.material); cb.position.set(0, BY + BH + 8.4, 6.6); church.add(cb);
}
// bell (lathe) hung on a yoke
const bellPivot = new THREE.Group(); bellPivot.position.set(CH.x, CH.y + 13 + 3.5, CH.z + 6.6); scene.add(bellPivot);
const bronze = new THREE.MeshStandardMaterial({ color: '#9a7440', metalness: 1, roughness: 0.32 });
{
  const prof = [[0, 1.13], [0.2, 1.12], [0.42, 1.05], [0.48, 0.9], [0.52, 0.6], [0.6, 0.3], [0.7, 0.12], [0.8, 0.05], [0.79, 0.0], [0.72, 0.0], [0.66, 0.1], [0.56, 0.28], [0.48, 0.55], [0.43, 0.85], [0.36, 1.0], [0, 1.05]]
    .map(([r, y]) => new THREE.Vector2(r * 1.25, y * 1.25));
  const bell = mesh(new THREE.LatheGeometry(prof, 48), bronze); bell.position.y = -1.45; bellPivot.add(bell);
  const lip = mesh(new THREE.TorusGeometry(0.98, 0.05, 8, 48), bronze); lip.rotation.x = Math.PI / 2; lip.position.y = -1.42; bellPivot.add(lip);
  const yoke = mesh(boxUV(new THREE.BoxGeometry(4.2, 0.35, 0.4), 1), new THREE.MeshStandardMaterial({ map: M.planks.map, normalMap: M.planks.normalMap, color: '#5a3a22' })); yoke.position.y = 0.0; bellPivot.add(yoke);
  const clapper = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 8), new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 1, roughness: 0.5 })); clapper.position.y = -0.8; bellPivot.add(clapper);
  const ball = mesh(new THREE.SphereGeometry(0.13, 16, 10), clapper.material); ball.position.y = -1.3; bellPivot.add(ball);
}

// ------------------------------------------------------------ characters
const skinM = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 });
function realize(ch, o = {}) {
  ch.traverse((m) => {
    if (!m.isMesh || !m.material || !m.material.color) return;
    const part = m.userData.part || m.material.userData.part;
    const col = m.material.color.clone();
    if (part === 'shirt') { m.material = cloth(col); if (o.flannel) m.material.normalMap = fleeceN.normalMap; }
    else if (part === 'pants') { if (o.denim) { m.material = M.denim.clone(); m.material.color = col.clone().lerp(new THREE.Color('#ffffff'), 0.4); } else m.material = cloth(col); }
    else if (part === 'skin') { m.material = skinM.clone(); m.material.color = col; }
    else if (part === 'hair') { m.material = fleeceN.clone(); m.material.color = col; m.material.normalScale = new THREE.Vector2(1.5, 1.5); m.material.roughness = 0.9; }
    else if (part === 'shoe') { m.material = M.leather.clone(); }
    else if (part === 'cap') { m.material = cloth(col); }
    m.castShadow = true; m.receiveShadow = true;
  });
  ch.userData.faceMesh.receiveShadow = true;
  return ch;
}
const faces = {}; const face = (k) => faces[k] || (faces[k] = T.faceTex(k));
function setFace(ch, k) { ch.userData.faceMesh.material.map = face(k); }

const me = realize(B.makeCharacter({ seed: 7, skin: '#e9bf95', shirt: '#b23a2e', pants: '#3a4a66', hair: '#3a2416', hairStyle: 'messy', hoodie: true, shoe: '#6b4a2e' }), { denim: true });
scene.add(me);
const grandpa = realize(B.makeCharacter({ seed: 301, skin: '#e8c4a0', hair: '#dcdcdc', hairStyle: 'bald', beard: '#e6e6e6', shirt: '#6b5b4b', pants: '#3a3530', cane: true, face: 'flat' }), { flannel: true });
scene.add(grandpa);
const sneezer = realize(B.makeCharacter({ seed: 77, skin: '#c99068', shirt: '#2f5f8a', pants: '#2a2a2a', hairStyle: 'cap', capColor: '#7a2b2b', face: 'flat' }));
scene.add(sneezer);
const villagers = [];
for (let i = 0; i < 70; i++) {
  const c = realize(B.makeCharacter({ seed: 2000 + i * 13, face: i % 3 ? 'flat' : 'worried' }), { denim: i % 2 === 0 });
  scene.add(c); villagers.push(c);
}
// fallen cap
const capG = new THREE.Group(); scene.add(capG);
{
  const cm = cloth('#7a2b2b');
  const top = mesh(new RoundedBoxGeometry(0.54, 0.17, 0.53, 2, 0.06), cm); top.position.y = 0.085; capG.add(top);
  const brim = mesh(new RoundedBoxGeometry(0.48, 0.03, 0.2, 2, 0.01), cm); brim.position.set(0, 0.02, 0.33); capG.add(brim);
}
// the tall one
const tall = new THREE.Group(); scene.add(tall);
{
  const greyM = new THREE.MeshStandardMaterial({ color: '#8d8f91', roughness: 0.45, normalMap: fabricN.normalMap, normalScale: new THREE.Vector2(0.3, 0.3) });
  const darkM = new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.8, normalMap: fabricN.normalMap });
  const U = 0.4;
  const rb = (w, h, d, m) => mesh(new RoundedBoxGeometry(w, h, d, 3, 0.05), m);
  const legs = [-1, 1].map((s) => { const l = rb(U, 4 * U, U, darkM); l.position.set(s * 0.5 * U, 2 * U, 0); tall.add(l); return l; });
  const torso = rb(2 * U, 3 * U, U, darkM); torso.position.y = 5.5 * U; tall.add(torso);
  const arms = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.5 * U, 6.8 * U, 0); const a = rb(U * 0.95, 4.6 * U, U * 0.95, greyM); a.position.y = -2.3 * U; p.add(a); tall.add(p); return p; });
  const neck = rb(0.5 * U, 0.6 * U, 0.5 * U, greyM); neck.position.y = 7.3 * U; tall.add(neck);
  const headP = new THREE.Group(); headP.position.y = 7.5 * U; tall.add(headP);
  const head = rb(1.25 * U, 1.3 * U, 1.2 * U, greyM); head.position.y = 0.65 * U; headP.add(head);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.2 * U, 1.2 * U), new THREE.MeshStandardMaterial({ map: face('creepy'), transparent: true, roughness: 0.4, depthWrite: false }));
  fm.position.set(0, 0.62 * U, 0.6 * U + 0.006); headP.add(fm);
  tall.userData = { arms, headP };
}

// ------------------------------------------------------------ post
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H);
gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.0, scale: 1.2, samples: 8 });
gtao.blendIntensity = 0.85;
composer.addPass(gtao);
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.002, maxblur: 0.006 });
composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.18, 0.6, 0.95);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, tint: { value: new THREE.Vector3(1, 1, 1) }, seed: { value: 0 }, fade: { value: 0 }, vig: { value: 0.38 }, ca: { value: 0.0012 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 tint; uniform float seed, fade, vig, ca; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed)*43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      vec3 c;
      c.r = texture2D(tDiffuse, vUv + d*ca*2.).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv - d*ca*2.).b;
      float l = dot(c, vec3(.299,.587,.114));
      // split-tone: cool shadows, warm highlights
      c = mix(c, c*vec3(0.94,1.0,1.08), (1.-smoothstep(0.,0.45,l))*0.5);
      c = mix(c, c*vec3(1.06,1.0,0.93), smoothstep(0.5,1.,l)*0.5);
      c = mix(vec3(l), c, 1.06) * tint;
      c = (c-0.5)*1.06+0.5;
      vec2 dv = d; dv.x *= 0.7; c *= 1. - vig*smoothstep(0.2, 0.8, length(dv)*1.35);
      c += (h(vUv*1000.)-0.5)*0.03;
      c *= 1.-fade;
      gl_FragColor = vec4(clamp(c,0.,1.),1.); }`,
});
composer.addPass(grade);

// ------------------------------------------------------------ helpers
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
function cam(p0, p1, l0, l1, u, fov = 38, e = ease) {
  const k = e(clamp01(u));
  camera.position.lerpVectors(p0, p1, k);
  camera.lookAt(new THREE.Vector3().lerpVectors(l0, l1, k));
  camera.fov = fov; camera.updateProjectionMatrix();
}
function dof(target, aperture = 0.0025, maxblur = 0.008) {
  bokeh.enabled = true;
  bokeh.uniforms.focus.value = camera.position.distanceTo(target);
  bokeh.uniforms.aperture.value = aperture; bokeh.uniforms.maxblur.value = maxblur;
}
function shake(a, t) { camera.position.x += Math.sin(t * 31) * a; camera.position.y += Math.sin(t * 47 + 1) * a; }
function hideAll() {
  [me, grandpa, sneezer, capG, tall, ...villagers].forEach((o) => (o.visible = false));
  bokeh.enabled = false; grade.uniforms.fade.value = 0;
  bellPivot.rotation.set(0, 0, 0);
}
function swing(t, amp = 0.35, speed = 2.1) { bellPivot.rotation.x = Math.sin(t * speed) * amp; }

// villagers in the square: frozen mid-walk at time tf
const squareSpots = [];
{ const r = rng(31); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 3 + r() * 12; squareSpots.push({ x: Math.cos(a) * d, z: Math.sin(a) * d - 4, ry: r() * 6.28, ph: r() * 3 }); } }
function squareCrowd(t, freezeAt = -1) {
  squareSpots.forEach((s, i) => {
    const c = villagers[i]; c.visible = true;
    const tt = freezeAt >= 0 ? Math.min(t, freezeAt) : t;
    const dir = V(Math.sin(s.ry), 0, Math.cos(s.ry));
    c.position.set(s.x, 0, s.z).addScaledVector(dir, tt * 1.1);
    c.rotation.y = s.ry;
    B.pose(c, 'walk', tt + s.ph);
  });
}
const fieldSpots = [];
{ const r = rng(41); for (let i = 0; i < 40; i++) fieldSpots.push({ x: (r() - 0.5) * 60, z: 32 + r() * 60, ph: r() * 3, ry: Math.PI + (r() - 0.5) * 0.15 }); }
function fieldCrowd(walkT = 0) {
  fieldSpots.forEach((s, i) => {
    if (Math.abs(s.x - 6) < 4 && Math.abs(s.z - 62) < 6) return;
    const c = villagers[26 + i]; if (!c) return; c.visible = true;
    c.position.set(s.x, 0, s.z); c.rotation.y = s.ry; B.pose(c, 'walk', walkT + s.ph);
  });
}
const P = V(6, 0, 62);       // protagonist in the field, facing town (-z)
const F = V(6.25, 0, 63.7);  // the tall one, right behind
const FROZEN = 1.3;
function meFrozen() { me.visible = true; me.position.copy(P); me.rotation.y = Math.PI; B.pose(me, 'walk', FROZEN); }
const BELL = bellPivot.position.clone().add(V(0, -1, 0));

// ------------------------------------------------------------ shots
const SHOTS = {
  tower(t, T, u) {
    focusExtent = 45; applyPreset('day', V(-6, 0, -18));
    squareCrowd(t);
    cam(V(4, 1.5, 12), V(2.5, 1.7, 7.5), V(-9, 14, -23), V(-10, 15.5, -23.5), u, 42);
  },
  freeze(t, T, u, s) {
    focusExtent = 25; applyPreset('day', V(0, 0, -4));
    swing(t, 0.3);
    squareCrowd(t, s.freezeAt);
    cam(V(-7, 1.0, 9), V(-3.5, 1.1, 7.5), V(2, 1.3, -6), V(4, 1.4, -7), u, 36, (x) => x);
    dof(V(-1, 1.2, 0), 0.0018, 0.006);
  },
  bell(t, T, u) {
    focusExtent = 12; applyPreset('day', BELL);
    swing(t + 1, 0.42, 2.0);
    const c = BELL.clone();
    cam(c.clone().add(V(0.7, -1.3, 8.0)), c.clone().add(V(0.4, -0.9, 6.0)), c.clone().add(V(0, 0.1, 0)), c, u, 34);
    shake(0.004, t);
  },
  grandpa(t, T, u) {
    focusExtent = 14; applyPreset('day', V(3, 0, 2));
    squareCrowd(10, 0.4);
    grandpa.visible = true; grandpa.position.set(3.5, 0, 3); grandpa.rotation.y = 0.35; B.pose(grandpa, 'idle', 0.2);
    const hd = grandpa.position.clone().add(V(0, 1.85, 0));
    cam(hd.clone().add(V(0.9, 0.05, 3.2)), hd.clone().add(V(0.6, 0.0, 2.3)), hd, hd, u, 34);
    dof(hd, 0.004, 0.01);
  },
  sneeze(t, T, u) {
    focusExtent = 14; applyPreset('day', V(-2, 0, 2));
    squareCrowd(10, 0.4);
    sneezer.visible = true; sneezer.position.set(-2.5, 0, 3.5); sneezer.rotation.y = 0.5;
    B.pose(sneezer, 'walk', 0.9);
    const k = clamp01((u - 0.55) / 0.08);
    const { headPivot, body } = sneezer.userData.parts;
    headPivot.rotation.x = -0.25 * (1 - k) + 0.55 * k * (1 - clamp01((u - 0.7) / 0.2) * 0.4);
    body.rotation.x = 0.12 * k;
    setFace(sneezer, u > 0.55 ? 'scared' : 'flat');
    const hd = sneezer.position.clone().add(V(0, 1.8, 0));
    cam(hd.clone().add(V(-1.0, 0.1, 4.2)), hd.clone().add(V(-0.8, 0.05, 3.4)), hd, hd, u, 36);
    if (k > 0 && k < 1) shake(0.01, t);
    dof(hd, 0.003, 0.009);
  },
  hat(t, T, u) {
    focusExtent = 10; applyPreset('day', V(-2, 0, 3));
    squareCrowd(10, 0.4);
    capG.visible = true; capG.position.set(-2.5, 0.012, 3.5); capG.rotation.set(0, 0.9, 0.0);
    const c = capG.position.clone().add(V(0, 0.08, 0));
    cam(c.clone().add(V(-0.6, 0.35, 2.2)), c.clone().add(V(-0.35, 0.25, 1.3)), c, c, u, 36);
    dof(c, 0.006, 0.012);
  },
  field(t, T, u) {
    focusExtent = 20; applyPreset('golden', P);
    fieldCrowd(t);
    me.visible = true; me.rotation.y = Math.PI; setFace(me, 'smile');
    me.position.copy(P).add(V(0, 0, 3.5 - t * 1.1)); B.pose(me, 'walk', t);
    const m = me.position;
    cam(m.clone().add(V(4.6, 1.3, 2.2)), m.clone().add(V(4.2, 1.35, 1.8)), m.clone().add(V(0, 1.3, -0.2)), m.clone().add(V(0, 1.35, -0.3)), u, 36, (x) => x);
    dof(m.clone().add(V(0, 1, 0)), 0.002, 0.007);
  },
  froze(t, T, u) {
    focusExtent = 14; applyPreset('golden', P);
    fieldCrowd(0.4);
    meFrozen(); setFace(me, 'worried');
    const hd = P.clone().add(V(0, 1.85, 0));
    cam(hd.clone().add(V(-0.8, 0.05, -3.0)), hd.clone().add(V(-0.5, 0.0, -1.9)), hd, hd, u, 34);
    dof(hd, 0.004, 0.01);
  },
  rang(t, T, u) {
    const cut = 0.5;
    if (u < cut) {
      focusExtent = 50; applyPreset('golden', V(0, 0, 50));
      fieldCrowd(0.4); meFrozen(); setFace(me, 'worried');
      cam(V(9, 1.7, 75), V(8.4, 1.8, 72), V(-6, 7, -20), V(-7, 8, -22), u / cut, 34);
    } else {
      focusExtent = 12; applyPreset('golden', BELL);
      swing(t, 0.45, 2.3);
      const c = BELL.clone();
      cam(c.clone().add(V(-0.8, -1.8, 7.5)), c.clone().add(V(-0.5, -1.4, 6.2)), c, c, (u - cut) / (1 - cut), 32);
      shake(0.005, t);
    }
  },
  long(t, T, u) {
    focusExtent = 14; applyPreset('dusk', P);
    fieldCrowd(0.4); meFrozen(); setFace(me, 'worried');
    const hd = P.clone().add(V(0, 1.7, 0));
    cam(hd.clone().add(V(1.8, -0.4, -5.5)), hd.clone().add(V(1.4, -0.3, -4.6)), hd, hd, u, 36);
    dof(hd, 0.003, 0.008);
  },
  noticed(t, T, u) {
    focusExtent = 8; applyPreset('dusk', P);
    fieldCrowd(0.4); meFrozen(); setFace(me, u > 0.35 ? 'look' : 'worried');
    const hd = P.clone().add(V(0, 1.87, 0));
    cam(hd.clone().add(V(0.15, 0.02, -1.25)), hd.clone().add(V(0.1, 0.02, -0.95)), hd, hd, u, 34);
    dof(hd, 0.006, 0.012);
  },
  facing(t, T, u) {
    focusExtent = 55; applyPreset('dusk', V(0, 0, 55));
    fieldCrowd(0.4); meFrozen();
    cam(V(-4, 1.6, 100), V(-4.5, 4.5, 98), V(-2, 3, 30), V(-3, 4, 20), u, 36);
  },
  except(t, T, u) {
    focusExtent = 16; applyPreset('dusk', P);
    fieldCrowd(0.4); meFrozen(); setFace(me, 'look');
    tall.visible = true; tall.position.copy(F); tall.rotation.y = Math.PI;
    const hd = P.clone().add(V(0, 1.85, 0));
    cam(hd.clone().add(V(-0.9, -0.1, -5.6)), hd.clone().add(V(-0.7, -0.05, -4.9)), hd.clone().add(V(0, 0.5, 0)), hd.clone().add(V(0.1, 0.6, 0.4)), u, 34);
    // rack focus: from me to the figure behind
    const target = new THREE.Vector3().lerpVectors(hd, F.clone().add(V(0, 3.2, 0)), ease(clamp01((u - 0.45) / 0.35)));
    dof(target, 0.005, 0.012);
  },
  behind(t, T, u) {
    focusExtent = 10; applyPreset('dusk', P);
    fieldCrowd(0.4); meFrozen(); setFace(me, 'scared');
    tall.visible = true; tall.position.copy(F); tall.rotation.y = Math.PI;
    tall.userData.arms.forEach((a, i) => (a.rotation.x = -0.2 * ease(u)));
    // low shot at the feet: the long shadow creeps over
    const f = P.clone();
    cam(f.clone().add(V(5.2, 1.3, -4.4)), f.clone().add(V(4.6, 1.4, -3.9)), f.clone().add(V(0, 1.5, 0.8)), f.clone().add(V(0, 1.9, 0.9)), u, 40);
    dof(P.clone().add(V(0, 1.2, 0.6)), 0.003, 0.008);
  },
  smile(t, T, u, s) {
    focusExtent = 10; applyPreset('dusk', P);
    fieldCrowd(0.4); meFrozen(); setFace(me, 'scared');
    tall.visible = true; tall.position.copy(F); tall.rotation.y = Math.PI;
    tall.userData.headP.rotation.z = 0.25 * ease(clamp01((u - 0.2) / 0.5));
    tall.userData.arms.forEach((a) => (a.rotation.x = -0.25));
    // over-the-shoulder, tilting up to the face
    const sh = P.clone().add(V(-1.3, 1.55, -1.6));
    const fh = F.clone().add(V(0, 3.26, 0));
    const k = ease(clamp01(u / 0.45));
    camera.position.copy(sh).add(V(0.2 * k, -0.15 * k, 0.15 * k));
    camera.lookAt(new THREE.Vector3().lerpVectors(P.clone().add(V(0, 1.85, 0)), fh, k));
    camera.fov = lerp(38, 26, k); camera.updateProjectionMatrix();
    const end = s.cutAt ?? 0.75;
    dof(fh, 0.004, 0.01);
    if (u > end) grade.uniforms.fade.value = 1; // hard cut to black
  },
};

// ------------------------------------------------------------ captions (shared style)
const cap = document.createElement('canvas'); cap.width = W; cap.height = H;
const cx = cap.getContext('2d');
let timeline = null, chunks = [];
function buildChunks(tl) {
  const out = [];
  for (const s of tl.shots) {
    let cur = null;
    for (const w of s.words) {
      const txt = w.w;
      const newSent = cur && /^[A-Z]/.test(txt) && !/^I'/.test(txt) && txt !== 'I';
      if (!cur || newSent || cur.words.length >= 3 || (cur.text + ' ' + txt).length > 17) { cur = { start: w.t, words: [], text: '' }; out.push(cur); }
      cur.words.push(txt); cur.text = cur.words.join(' ').toLowerCase(); cur.end = w.t + w.d;
    }
  }
  for (let i = 0; i < out.length; i++) { const n = out[i + 1]; out[i].hide = n ? Math.min(n.start, out[i].end + 0.9) : out[i].end + 0.9; }
  return out;
}
function drawCaption(gt) {
  const c = chunks.find((k) => gt >= k.start && gt < k.hide);
  if (!c) return;
  const s = 1 + 0.12 * Math.max(0, 1 - (gt - c.start) / 0.09);
  const fs = Math.round(W * 0.058);
  cx.save(); cx.translate(W / 2, H * 0.155); cx.scale(s, s);
  cx.font = `900 ${fs}px "Nunito"`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  cx.shadowColor = 'rgba(0,0,0,0.75)'; cx.shadowBlur = fs * 0.28; cx.shadowOffsetY = fs * 0.06;
  cx.lineWidth = fs * 0.14; cx.strokeStyle = 'rgba(20,20,20,0.85)'; cx.strokeText(c.text, 0, 0);
  cx.shadowColor = 'transparent'; cx.fillStyle = '#fff'; cx.fillText(c.text, 0, 0);
  cx.restore();
}

window.setup = async (tl) => {
  timeline = tl;
  for (const s of tl.shots) {
    s.dur = s.end - s.start;
    if (s.id === 'freeze') { const w = s.words.find((x) => x.w.toLowerCase() === 'freeze'); s.freezeAt = w ? w.t - s.start : 1.5; }
    if (s.id === 'smile') { const l = s.words[s.words.length - 1]; s.cutAt = (l.t + l.d + 1.4 - s.start) / s.dur; }
  }
  chunks = buildChunks(tl);
  await texturesReady;
  await loadEnvs();
  await document.fonts.load('900 40px "Nunito"');
  return true;
};
window.renderAt = (gt, frame = 0) => {
  const shot = timeline.shots.find((s) => gt >= s.start && gt < s.end) || timeline.shots[timeline.shots.length - 1];
  const t = gt - shot.start;
  B.shared.time.value = gt;
  hideAll(); camera.up.set(0, 1, 0);
  SHOTS[shot.id](t, shot.dur, t / shot.dur, shot);
  grade.uniforms.seed.value = frame * 0.37;
  grassA.userData.lod(camera.position, 10); grassTall.userData.lod(camera.position, 12);
  for (const v of villagers) if (v.visible && v.position.distanceTo(camera.position.clone().setY(0)) < 2.4) v.visible = false;
  composer.render();
  cx.clearRect(0, 0, W, H); cx.drawImage(renderer.domElement, 0, 0);
  if (grade.uniforms.fade.value < 1) drawCaption(gt);
  return shot.id;
};
window.grab = (q = 0.92) => cap.toDataURL('image/jpeg', q);
window.debugSun = (pr) => {
  hideAll(); applyPreset(pr, V(0, 0, 0));
  const d = new THREE.Vector3(...window.__sunDir());
  camera.position.set(0, 2, 0); camera.lookAt(d.multiplyScalar(100).add(V(0, 2, 0))); camera.fov = 60; camera.updateProjectionMatrix();
  bokeh.enabled = false; composer.render(); return renderer.domElement.toDataURL('image/jpeg', 0.8);
};
window.ready = true;
