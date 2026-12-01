import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';
import { rng } from './textures.js';

export const shared = { time: { value: 0 } };

const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, metalness: 0 }, o));

function shadowy(obj, cast = true, receive = true) {
  obj.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = receive; } });
  return obj;
}

// ---------------------------------------------------------------- sky
export function makeSky() {
  const uniforms = {
    top: { value: new THREE.Color('#2f86de') },
    horizon: { value: new THREE.Color('#cfe8fb') },
    cloud: { value: new THREE.Color('#ffffff') },
    cloudShade: { value: new THREE.Color('#b9cbe0') },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunColor: { value: new THREE.Color('#fff3d6') },
    cover: { value: 0.5 },
    stars: { value: 0 },
    time: shared.time,
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `
      uniform vec3 top, horizon, cloud, cloudShade, sunDir, sunColor; uniform float cover, stars, time;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.);
        vec3 col = mix(horizon, top, pow(max(h,0.), 0.55));
        float sd = max(dot(d, normalize(sunDir)), 0.);
        col += sunColor * (pow(sd, 600.)*4. + pow(sd, 12.)*0.25);
        if (d.y > 0.0) {
          vec2 uv = d.xz / (d.y + 0.12) * 0.9 + vec2(time*0.004, 0.);
          float n = fbm(uv*1.3);
          float c = smoothstep(1.0 - cover, 1.0 - cover + 0.28, n);
          float shade = smoothstep(0.35, 0.9, fbm(uv*1.3 + vec2(0.08, 0.05)));
          vec3 cc = mix(cloud, cloudShade, shade*0.7);
          cc += sunColor * pow(sd, 6.) * 0.35;
          col = mix(col, cc, c * smoothstep(0.0, 0.18, d.y) * 0.95);
          float st = step(0.9975, hash(floor(d.xz/(d.y+0.3)*420.)));
          col += vec3(st) * stars * smoothstep(0.1, 0.4, d.y) * (1. - c);
        }
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), mat);
  m.frustumCulled = false;
  m.renderOrder = -1;
  return { mesh: m, uniforms };
}

// ---------------------------------------------------------------- grass
export function makeGrass({ count, area, accept, seed = 3, height = [0.28, 0.5], width = 0.045 }) {
  const r = rng(seed);
  // blade: tapered strip, 3 segments
  const segs = 4;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const v = i / segs;
    const w = width * (1 - v * 0.92);
    pos.push(-w / 2, v, 0, w / 2, v, 0);
    uv.push(0, v, 1, v);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const normals = g.attributes.normal;
  for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0.3);

  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.time = shared.time;
    sh.vertexShader = 'uniform float time;\nvarying float vH;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      vH = uv.y;
      vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      float w = sin(time*1.7 + ip.x*0.35 + ip.z*0.22) * 0.5 + sin(time*2.9 + ip.x*0.9) * 0.2;
      float bend = uv.y*uv.y;
      transformed.z += bend * (0.18 + w*0.16);
      transformed.x += bend * w * 0.08;`);
    sh.fragmentShader = 'varying float vH;\n' + sh.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      diffuseColor.rgb *= mix(0.42, 1.18, smoothstep(0.0, 1.0, vH));`);
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  const pal = ['#4f9a1f', '#62b028', '#78c22f', '#8fd23e', '#5aa525', '#a2d84c'].map((h) => new THREE.Color(h));
  const TILE = 6;
  const tiles = new Map();
  let n = 0, tries = 0;
  while (n < count && tries < count * 6) {
    tries++;
    const x = area[0] + r() * (area[2] - area[0]);
    const z = area[1] + r() * (area[3] - area[1]);
    const dens = accept(x, z);
    if (dens <= 0 || r() > dens) continue;
    p.set(x, 0, z);
    e.set((r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.4);
    q.setFromEuler(e);
    const h = height[0] + r() * (height[1] - height[0]);
    s.set(0.8 + r() * 0.6, h, 1);
    m4.compose(p, q, s);
    c.copy(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.85 + r() * 0.3);
    const k = Math.floor(x / TILE) + ',' + Math.floor(z / TILE);
    if (!tiles.has(k)) tiles.set(k, { mats: [], cols: [], cx: (Math.floor(x / TILE) + 0.5) * TILE, cz: (Math.floor(z / TILE) + 0.5) * TILE });
    const t = tiles.get(k); t.mats.push(m4.clone()); t.cols.push(c.clone());
    n++;
  }
  const group = new THREE.Group();
  const meshes = [];
  for (const t of tiles.values()) {
    const im = new THREE.InstancedMesh(g, mat, t.mats.length);
    t.mats.forEach((mm, i) => { im.setMatrixAt(i, mm); im.setColorAt(i, t.cols[i]); });
    im.receiveShadow = true; im.castShadow = false;
    im.computeBoundingSphere();
    im.userData.full = t.mats.length; im.userData.center = new THREE.Vector3(t.cx, 0, t.cz);
    group.add(im); meshes.push(im);
  }
  // distance LOD: keep a random subset (instances are in random order)
  group.userData.lod = (camPos, near = 14) => {
    for (const im of meshes) {
      const d = Math.max(0.001, im.userData.center.distanceTo(camPos) - TILE * 0.7);
      const f = d < near ? 1 : Math.max(0.04, (near / d) ** 2);
      im.count = Math.max(1, Math.floor(im.userData.full * f));
    }
  };
  return group;
}

// ---------------------------------------------------------------- characters
const skinTones = ['#f5cfa3', '#e8b98a', '#c68b59', '#8d5a3a', '#f2d2b6', '#5c3a26'];
const shirtCols = ['#d94b4b', '#3d7fd9', '#3fb36b', '#f0c330', '#9b59d0', '#f08a3c', '#e8e8e8', '#2c2c34', '#e06aa8', '#43b5c9', '#a3d14b', '#8a6142'];
const pantsCols = ['#2b3a55', '#3a3a3a', '#5a4632', '#1f2630', '#6b7a8f', '#4a5a3a'];
const hairCols = ['#2a1d14', '#4a2f1b', '#7a4b26', '#d9b45a', '#111111', '#a33b1e'];
const faceCache = {};
function face(kind) { return faceCache[kind] || (faceCache[kind] = T.faceTex(kind)); }

export function makeCharacter(opts = {}) {
  const r = rng(opts.seed || 1);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const skin = opts.skin || pick(skinTones);
  const shirt = opts.shirt || pick(shirtCols);
  const pants = opts.pants || pick(pantsCols);
  const hair = opts.hair || pick(hairCols);
  const U = 0.4;
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body); // lean pivot at hips
  body.position.y = 0.8;
  const box = (w, h, d, color, rad = 0.05, part = 'misc') => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, rad), std({ color, roughness: 0.7 })); m.userData.part = part; return m; };

  const torso = box(2 * U, 2 * U, U, shirt, 0.05, 'shirt'); torso.position.y = U; body.add(torso);
  if (opts.hoodie) {
    const pocket = box(1.2 * U, 0.5 * U, 0.06, new THREE.Color(shirt).multiplyScalar(0.8).getStyle(), 0.02, 'shirt');
    pocket.position.set(0, 0.55 * U, U / 2 + 0.02); body.add(pocket);
  }
  const headPivot = new THREE.Group(); headPivot.position.y = 2 * U; body.add(headPivot);
  const head = box(1.25 * U, 1.2 * U, 1.2 * U, skin, 0.12, 'skin'); head.position.y = 0.62 * U; headPivot.add(head);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.15 * U, 1.15 * U),
    new THREE.MeshStandardMaterial({ map: face(opts.face || 'smile'), transparent: true, roughness: 0.6, depthWrite: false }));
  fm.position.set(0, 0.6 * U, 0.6 * U + 0.006); headPivot.add(fm);
  root.userData.faceMesh = fm;

  // hair
  const hm = std({ color: hair, roughness: 0.6 }); hm.userData.part = 'hair';
  const hairStyle = opts.hairStyle || pick(['short', 'short', 'messy', 'cap', 'long']);
  const addHair = (w, h, d, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.04), hm);
    m.position.set(x, y, z); m.rotation.set(rx, 0, rz); headPivot.add(m); return m;
  };
  if (hairStyle === 'short') { addHair(1.32 * U, 0.35 * U, 1.3 * U, 0, 1.18 * U, -0.02); addHair(1.32 * U, 0.8 * U, 0.3 * U, 0, 0.85 * U, -0.5 * U); }
  if (hairStyle === 'long') { addHair(1.36 * U, 0.38 * U, 1.32 * U, 0, 1.2 * U, 0); addHair(1.4 * U, 1.3 * U, 0.35 * U, 0, 0.6 * U, -0.52 * U); addHair(0.2 * U, 1.1 * U, 1.1 * U, -0.66 * U, 0.65 * U, -0.05); addHair(0.2 * U, 1.1 * U, 1.1 * U, 0.66 * U, 0.65 * U, -0.05); }
  if (hairStyle === 'messy' || hairStyle === 'spiky') {
    addHair(1.34 * U, 0.4 * U, 1.32 * U, 0, 1.2 * U, -0.01);
    addHair(1.36 * U, 0.9 * U, 0.3 * U, 0, 0.85 * U, -0.5 * U);
    const n = hairStyle === 'spiky' ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, hairStyle === 'spiky' ? 0.34 : 0.2, 5), hm);
      const a = (i / n) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 0.17, 1.38 * U + 0.04, Math.sin(a) * 0.15 - 0.02);
      sp.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      headPivot.add(sp);
    }
    // fringe
    for (let i = 0; i < 4; i++) addHair(0.32 * U, 0.4 * U, 0.15, (-0.45 + i * 0.3) * U, 1.02 * U, 0.55 * U, 0.3, (r() - 0.5) * 0.5);
  }
  if (hairStyle === 'cap') {
    const cc = std({ color: opts.capColor || pick(shirtCols), roughness: 0.7 }); cc.userData.part = 'cap';
    const cap = new THREE.Mesh(new RoundedBoxGeometry(1.35 * U, 0.42 * U, 1.32 * U, 2, 0.06), cc); cap.position.y = 1.24 * U; headPivot.add(cap);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(1.2 * U, 0.06, 0.5 * U, 2, 0.02), cc); brim.position.set(0, 1.08 * U, 0.75 * U); headPivot.add(brim);
  }
  if (hairStyle === 'bald') { addHair(1.32 * U, 0.5 * U, 0.25 * U, 0, 0.75 * U, -0.52 * U); addHair(0.18 * U, 0.5 * U, 0.9 * U, -0.66 * U, 0.7 * U, -0.1); addHair(0.18 * U, 0.5 * U, 0.9 * U, 0.66 * U, 0.7 * U, -0.1); }
  if (opts.beard) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.1 * U, 0.55 * U, 0.3 * U, 2, 0.05), std({ color: opts.beard }));
    b.position.set(0, 0.18 * U, 0.55 * U); headPivot.add(b);
  }

  // limbs (pivots at shoulder / hip)
  const limb = (color, x, y, len = 2 * U, part = 'misc') => {
    const piv = new THREE.Group(); piv.position.set(x, y, 0);
    const m = box(U * 0.98, len, U * 0.98, color, 0.05, part); m.position.y = -len / 2 + 0.1 * U; piv.add(m);
    return piv;
  };
  const sleeve = opts.sleeves === false ? skin : shirt;
  const armL = limb(sleeve, -1.5 * U, 1.9 * U, 2 * U, opts.sleeves === false ? 'skin' : 'shirt'); body.add(armL);
  const armR = limb(sleeve, 1.5 * U, 1.9 * U, 2 * U, opts.sleeves === false ? 'skin' : 'shirt'); body.add(armR);
  // hands
  for (const a of [armL, armR]) {
    const h = box(U * 0.92, 0.4 * U, U * 0.92, skin, 0.06, 'skin'); h.position.y = -1.75 * U; a.add(h);
  }
  const legL = limb(pants, -0.5 * U, 0, 2 * U, 'pants'); body.add(legL);
  const legR = limb(pants, 0.5 * U, 0, 2 * U, 'pants'); body.add(legR);
  legL.position.y = legR.position.y = 0;
  // put legs under body origin (hips) but they should not lean with the torso fully; keep simple
  for (const lg of [legL, legR]) {
    const shoe = box(U, 0.25 * U, 1.15 * U, opts.shoe || '#f2f2f2', 0.05, 'shoe'); shoe.position.set(0, -1.9 * U + 0.08, 0.05); lg.add(shoe);
  }
  if (opts.cane) {
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8), std({ color: '#5a3a1e' }));
    cane.position.set(0, -1.75 * U - 0.35, 0.18); cane.rotation.x = 0.25; armR.add(cane);
  }
  root.userData.parts = { body, headPivot, armL, armR, legL, legR };
  root.userData.seedPhase = r() * 10;
  return shadowy(root, true, false);
}

// poses -----------------------------------------------------------
export function pose(ch, kind, t = 0, k = 1) {
  const { body, headPivot, armL, armR, legL, legR } = ch.userData.parts;
  const ph = ch.userData.seedPhase;
  body.rotation.set(0, 0, 0); headPivot.rotation.set(0, 0, 0);
  for (const l of [armL, armR, legL, legR]) l.rotation.set(0, 0, 0);
  body.position.y = 0.8;
  if (kind === 'idle') {
    const b = Math.sin(t * 2 + ph) * 0.03;
    armL.rotation.z = -0.06 - b; armR.rotation.z = 0.06 + b;
    headPivot.rotation.y = Math.sin(t * 0.6 + ph) * 0.15;
    body.position.y = 0.8 + Math.sin(t * 2 + ph) * 0.006;
  } else if (kind === 'walk') {
    const s = Math.sin(t * 7 + ph);
    armL.rotation.x = s * 0.7; armR.rotation.x = -s * 0.7;
    legL.rotation.x = -s * 0.6; legR.rotation.x = s * 0.6;
    body.position.y = 0.8 + Math.abs(Math.cos(t * 7 + ph)) * 0.05;
  } else if (kind === 'wave') {
    armR.rotation.z = 2.7 + Math.sin(t * 9) * 0.35;
    armL.rotation.z = -0.08;
    headPivot.rotation.z = Math.sin(t * 3) * 0.06;
  } else if (kind === 'point') {
    armR.rotation.x = -1.5; armR.rotation.z = 0.15;
    headPivot.rotation.y = 0.1;
  } else if (kind === 'pull') {
    const tug = Math.max(0, Math.sin(t * 3.2 + ph * 0.2));
    body.rotation.x = -0.32 - tug * 0.12 * k;
    armL.rotation.x = -1.35 + tug * 0.15; armR.rotation.x = -1.35 + tug * 0.15;
    armL.rotation.z = 0.12; armR.rotation.z = -0.12;
    legL.rotation.x = 0.35 + 0.32; legR.rotation.x = -0.25 + 0.32;
    headPivot.rotation.x = 0.25;
    body.position.y = 0.78;
  } else if (kind === 'crank') {
    const a = t * 3.2;
    armL.rotation.x = -1.25 + Math.sin(a) * 0.28; armR.rotation.x = -1.25 + Math.sin(a) * 0.28;
    armL.rotation.z = 0.2; armR.rotation.z = -0.2;
    body.rotation.x = 0.06 + Math.sin(a) * 0.05;
    legL.rotation.x = 0.15; legR.rotation.x = -0.15;
  } else if (kind === 'strain') {
    const sh = Math.sin(t * 40) * 0.02;
    body.rotation.x = -0.38 + sh;
    armL.rotation.x = -1.4 + sh; armR.rotation.x = -1.4 - sh;
    armL.rotation.z = 0.2; armR.rotation.z = -0.2;
    legL.rotation.x = 0.7; legR.rotation.x = -0.05;
    headPivot.rotation.x = 0.2 + sh;
    body.position.y = 0.76;
  }
}

// ---------------------------------------------------------------- buildings
export function makeHouse({ w = 6, d = 7, h = 6, wall = '#cfe0f0', roof = '#b8473c', seed = 1, floors = 2, cols = 3 }) {
  const g = new THREE.Group();
  const ft = T.facadeTex(wall, seed, floors, cols, true);
  const st = T.facadeTex(wall, seed + 7, floors, 2, false);
  const plain = std({ color: wall });
  const mats = [std({ map: st }), std({ map: st }), plain, plain, std({ map: ft }), std({ map: ft })];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  body.position.y = h / 2; g.add(body);
  // roof prism along x
  const rh = h * 0.45;
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2 - 0.35, 0); shape.lineTo(0, rh); shape.lineTo(d / 2 + 0.35, 0); shape.lineTo(-d / 2 - 0.35, 0);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + 0.5, bevelEnabled: false });
  rg.translate(0, 0, -(w + 0.5) / 2);
  const rt = T.roofTex(roof, seed + 3);
  const rm = new THREE.Mesh(rg, [std({ map: rt, roughness: 0.8 }), std({ color: wall })]);
  rm.rotation.y = Math.PI / 2; rm.position.y = h; g.add(rm);
  // gable triangles (walls)
  const gs = new THREE.Shape(); gs.moveTo(-d / 2, 0); gs.lineTo(0, rh - 0.25); gs.lineTo(d / 2, 0);
  const gg = new THREE.ShapeGeometry(gs);
  for (const sx of [-1, 1]) {
    const gm = new THREE.Mesh(gg, std({ color: wall, side: THREE.DoubleSide }));
    gm.rotation.y = Math.PI / 2; gm.position.set(sx * w / 2, h, 0); g.add(gm);
  }
  // chimney
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.6, 0.7), std({ map: T.stoneWallTex(seed + 9, [150, 90, 70]) }));
  ch.position.set(w * 0.25, h + rh * 0.7, -d * 0.15); g.add(ch);
  return shadowy(g);
}

export function makeChurch() {
  const g = new THREE.Group();
  const wt = T.woodTex(61, [126, 74, 46], 10);
  wt.repeat.set(2, 1);
  const wood = std({ map: wt });
  const nave = new THREE.Mesh(new THREE.BoxGeometry(8, 7, 14), wood); nave.position.set(0, 3.5, 0); g.add(nave);
  const roofShape = new THREE.Shape(); roofShape.moveTo(-4.6, 0); roofShape.lineTo(0, 4); roofShape.lineTo(4.6, 0);
  const rg = new THREE.ExtrudeGeometry(roofShape, { depth: 14.6, bevelEnabled: false }); rg.translate(0, 0, -7.3);
  const roof = new THREE.Mesh(rg, std({ color: '#f2f2f2', roughness: 0.6 })); roof.position.y = 7; g.add(roof);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(4, 15, 4), wood); tower.position.set(0, 7.5, 7.5); g.add(tower);
  // belfry openings
  const dark = std({ color: '#1a120c' });
  for (const [x, z, ry] of [[0, 9.52, 0], [2.02, 7.5, Math.PI / 2], [-2.02, 7.5, Math.PI / 2]]) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), dark); o.position.set(x, 12.6, z); o.rotation.y = ry; g.add(o);
  }
  const cap = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.5, 4.6), std({ color: '#5e3922' })); cap.position.set(0, 15.2, 7.5); g.add(cap);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3, 4.5, 4), std({ color: '#f2f2f2' })); spire.position.set(0, 17.6, 7.5); spire.rotation.y = Math.PI / 4; g.add(spire);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3), std({ color: '#3a2414' })); door.position.set(0, 1.5, 9.52); g.add(door);
  // white trims
  const trim = std({ color: '#f4f1ea' });
  for (const y of [0.15, 7]) { const t = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.3, 14.2), trim); t.position.y = y; g.add(t); }
  return shadowy(g);
}

export function makeLamp() {
  const g = new THREE.Group();
  const black = std({ color: '#1b1b1d', roughness: 0.4, metalness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 10), black); pole.position.y = 1.8; g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 10), black); base.position.y = 0.25; g.add(base);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.55, 6), std({ color: '#fff1c4', emissive: '#ffcf73', emissiveIntensity: 0.0, roughness: 0.3 }));
  head.position.y = 3.85; g.add(head);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 6), black); top.position.y = 4.25; g.add(top);
  g.userData.bulb = head;
  return shadowy(g);
}

export function makeTree(seed = 1, s = 1) {
  const r = rng(seed);
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.32 * s, 2.4 * s, 8), std({ map: T.barkTex() }));
  trunk.position.y = 1.2 * s; g.add(trunk);
  const lm = std({ map: leafCache || (leafCache = T.leafTex()), color: ['#ffffff', '#e0f0d0', '#cfe8b0'][Math.floor(r() * 3)] });
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.1 + r() * 0.7) * s, 2), lm);
    b.position.set((r() - 0.5) * 1.6 * s, (2.7 + r() * 1.4) * s, (r() - 0.5) * 1.6 * s); g.add(b);
  }
  return shadowy(g);
}
let leafCache = null;

export function makeHills() {
  const g = new THREE.Group();
  const r = rng(77);
  const mat = std({ color: '#6aa83c', roughness: 1 });
  const mat2 = std({ color: '#5c9a35', roughness: 1 });
  const treeMat = std({ color: '#3d7a2a', roughness: 1 });
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 0.95 + (i / 26) * Math.PI * 1.9 + Math.PI / 2 + (r() - 0.5) * 0.1;
    const d = 230 + r() * 120;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), r() < 0.5 ? mat : mat2);
    m.scale.set(60 + r() * 70, 18 + r() * 30, 50 + r() * 40);
    m.position.set(Math.cos(a) * d, -4, Math.sin(a) * d - 40);
    g.add(m);
    for (let k = 0; k < 6; k++) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(3 + r() * 3, 10, 8), treeMat);
      const ox = (r() - 0.5) * m.scale.x * 1.2, oz = (r() - 0.5) * m.scale.z * 0.8;
      const yy = m.scale.y * Math.sqrt(Math.max(0, 1 - (ox / m.scale.x) ** 2 - (oz / m.scale.z) ** 2)) - 4;
      t.position.set(m.position.x + ox, yy + 2, m.position.z + oz);
      g.add(t);
    }
  }
  return g;
}

// ---------------------------------------------------------------- well & props
export const WELL = { r: 1.25, R: 1.65, h: 1.0, axleY: 1.75, postX: 1.45 };

export function makeWell(ropeT) {
  const g = new THREE.Group();
  const stone = T.stoneWallTex(14);
  stone.repeat.set(7, 1);
  const sm = std({ map: stone });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(WELL.R, WELL.R + 0.05, WELL.h, 40, 1, true), sm);
  outer.position.y = WELL.h / 2; g.add(outer);
  // inner shaft: fades to black with depth
  const depth = 60;
  const ig = new THREE.CylinderGeometry(WELL.r, WELL.r, depth + WELL.h, 40, 60, true);
  const cols = [];
  const pa = ig.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const y = pa.getY(i) + (depth + WELL.h) / 2 - depth; // world-ish y relative to ground
    const k = Math.exp(Math.min(0, y) * 0.32);
    cols.push(k, k, k);
  }
  ig.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const it = T.stoneWallTex(15, [120, 116, 108]); it.repeat.set(6, 40);
  const inner = new THREE.Mesh(ig, std({ map: it, side: THREE.BackSide, vertexColors: true }));
  inner.position.y = WELL.h - (depth + WELL.h) / 2; g.add(inner);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(WELL.r, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  bottom.rotation.x = -Math.PI / 2; bottom.position.y = -depth + 0.5; g.add(bottom);
  // rim
  const rimT = T.stoneWallTex(16, [165, 160, 150]); rimT.repeat.set(10, 1);
  const rim = new THREE.Mesh(new THREE.TorusGeometry((WELL.r + WELL.R) / 2 + 0.02, 0.26, 10, 48), std({ map: rimT }));
  rim.rotation.x = Math.PI / 2; rim.scale.z = 0.55; rim.position.y = WELL.h + 0.04; g.add(rim);
  // posts + roof
  const wood = std({ map: T.woodTex(18, [110, 70, 40], 2) });
  for (const sx of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.22), wood);
    p.position.set(sx * WELL.postX, 1.55, 0); g.add(p);
  }
  const roofG = new THREE.Group(); g.add(roofG);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.18), wood); ridge.position.set(0, 3.15, 0); roofG.add(ridge);
  const rt = T.woodTex(19, [92, 60, 38], 8, false); rt.repeat.set(1, 1);
  for (const sz of [-1, 1]) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 1.5), std({ map: rt }));
    pl.position.set(0, 2.85, sz * 0.62); pl.rotation.x = sz * 0.55; roofG.add(pl);
  }
  // axle + drum
  const axle = new THREE.Group(); axle.position.set(0, WELL.axleY, 0); g.add(axle);
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.3, 10), wood); ax.rotation.z = Math.PI / 2; axle.add(ax);
  const drumT = ropeT.clone(); drumT.repeat.set(1, 8); drumT.needsUpdate = true;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 20), std({ map: drumT, roughness: 0.9 }));
  drum.rotation.z = Math.PI / 2; axle.add(drum);
  // crank on +x
  const crank = new THREE.Group(); crank.position.x = WELL.postX + 0.2; axle.add(crank);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.1), std({ color: '#2d2d30', metalness: 0.7, roughness: 0.4 }));
  arm.position.y = -0.25; crank.add(arm);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 8), wood);
  handle.rotation.z = Math.PI / 2; handle.position.set(0.2, -0.5, 0); crank.add(handle);
  g.userData = { axle, crank, roofG };
  return shadowy(g);
}

export function makeStele(lines) {
  const g = new THREE.Group();
  const front = std({ map: T.graniteTex(lines, 512, 1024), roughness: 0.75 });
  const side = std({ map: T.graniteTex(null, 256, 1024), roughness: 0.8 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.9, 0.32), [side, side, side, side, front, side]);
  m.position.y = 0.95; g.add(m);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.6), side); base.position.y = 0.11; g.add(base);
  return shadowy(g);
}

export function makeBucket() {
  const g = new THREE.Group();
  const wt = T.woodTex(71, [140, 96, 56], 12); wt.repeat.set(2, 1);
  const wood = std({ map: wt, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 0.5, 24, 1, true), wood);
  body.position.y = 0.25; g.add(body);
  const bt = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), std({ map: wt, color: '#8a6a4a' }));
  bt.rotation.x = -Math.PI / 2; bt.position.y = 0.03; g.add(bt);
  const metal = std({ color: '#3a3a3c', metalness: 0.8, roughness: 0.35 });
  for (const [y, r] of [[0.1, 0.29], [0.42, 0.33]]) {
    const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 32), metal); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b);
  }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.015, 6, 24, Math.PI), metal); handle.position.y = 0.5; g.add(handle);
  g.userData.handleTop = 0.84;
  return shadowy(g);
}

export function makeBread() {
  const g = new THREE.Group();
  const r = rng(81);
  const crustT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#c48a45'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,230,180' : '90,50,20'},${r() * 0.25})`; x.fillRect(r() * 128, r() * 128, 2, 2); }
    // scoring slashes
    x.strokeStyle = '#f0d39a'; x.lineWidth = 6;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(10, 10 + i * 32); x.lineTo(40, 30 + i * 32); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const crust = std({ map: crustT, color: '#ffffff', roughness: 0.55 });
  const crust2 = std({ map: crustT, color: '#e0c0a0', roughness: 0.55 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.55, 6, 14), i % 2 ? crust : crust2);
    b.scale.z = 0.8;
    b.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.7 + (i - 1.5) * 0.25);
    b.position.set((i - 1.5) * 0.1, 0.55 + r() * 0.06, (r() - 0.5) * 0.12);
    g.add(b);
  }
  for (let i = 0; i < 3; i++) {
    const roundLoaf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 12), i ? crust2 : crust);
    roundLoaf.scale.set(1, 0.55, 0.9); roundLoaf.position.set(-0.12 + i * 0.12, 0.45, 0.12 - i * 0.1); g.add(roundLoaf);
  }
  return shadowy(g);
}

export function makeKey() {
  const g = new THREE.Group();
  const m = std({ color: '#a88442', metalness: 0.85, roughness: 0.38 });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 28), m); bow.position.x = -0.13; g.add(bow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.24, 10), m); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.04; g.add(shaft);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.012), m); t1.position.set(0.13, -0.03, 0); g.add(t1);
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, 0.012), m); t2.position.set(0.095, -0.022, 0); g.add(t2);
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.007, 6, 16), m); col.rotation.y = Math.PI / 2; col.position.x = -0.06; g.add(col);
  return shadowy(g);
}

export function makeTag(lines) {
  const g = new THREE.Group();
  const w = 0.12, h = 0.2;
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2 - 0.03); sh.lineTo(w / 2 - 0.03, h / 2);
  sh.lineTo(-w / 2 + 0.03, h / 2); sh.lineTo(-w / 2, h / 2 - 0.03); sh.lineTo(-w / 2, -h / 2);
  const geo = new THREE.ShapeGeometry(sh);
  const uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
  const m = new THREE.Mesh(geo, std({ map: T.tagTex(lines), side: THREE.DoubleSide, roughness: 0.9 }));
  g.add(m);
  return shadowy(g);
}

// rope segment (cylinder) that can be stretched between two points
export function makeRopeSeg(ropeT, radius = 0.045) {
  const t = ropeT.clone(); t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 12, 1, true), std({ map: t, roughness: 0.95 }));
  m.castShadow = true;
  m.userData.set = (a, b) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const L = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(1, L, 1);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    t.repeat.set(1, L * 3.5);
  };
  return m;
}

export function makeRopeTube(ropeT, points, radius = 0.09) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, Math.max(64, points.length * 30), radius, 12, false);
  const L = curve.getLength();
  const t = ropeT.clone(); t.needsUpdate = true;
  t.repeat.set(L * 1.6, 1);
  // tube uv: u along, v around -> our texture expects u along (i) v around (j): matches.
  const m = new THREE.Mesh(geo, std({ map: t, roughness: 0.95 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
