// Episode: "In my town, every day at noon, the floor turns into lava." Roblox-style street, real lava, a giant bathtub plug. v2 cast.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, scene, prop, canvasTex, glow, PRESETS, V2, makeTree } = A;
  const L = lib(A); const K = kit(A, L);
  const { pop } = K;
  PRESETS.noonL = { top: '#2f7ae0', bot: '#cfe8ff', sun: '#fff4d8', sunI: 3.0, hs: '#e8f4ff', hg: '#6a8a4a', hI: 1.3, fog: '#cfe2f4', elev: 1.1, az: 0.6, night: false, exp: 1.08 };
  PRESETS.lavaL = { top: '#3a6ad0', bot: '#ffc89a', sun: '#fff0d0', sunI: 2.8, hs: '#ffe8d8', hg: '#ff6a20', hI: 1.7, fog: '#f0b890', elev: 1.0, az: 0.6, night: false, exp: 1.1 };
  PRESETS.hotL = { top: '#5a4ab0', bot: '#ff9a5a', sun: '#ffd0a0', sunI: 2.4, hs: '#ffc8a0', hg: '#ff5a10', hI: 1.9, fog: '#e88a5a', elev: 0.8, az: 0.8, night: false, exp: 1.12 };
  PRESETS.underL = { top: '#ff6a10', bot: '#ff8a20', sun: '#ffb060', sunI: 1.2, hs: '#ffa050', hg: '#ff4a00', hI: 2.2, fog: '#ff5a08', elev: 1.2, az: 0.6, night: false, exp: 1.1 };
  const TX = [0, 0, 6000];
  const V = (x, y, z) => new THREE.Vector3(TX[0] + x, y, TX[2] + z);

  // ================================================================= textures
  const tex = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; };
  const MAT = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: o.bump ?? 0.6, roughness: o.rough ?? 0.85, ...(o.extra || {}) });
  const planks = (base, rep, seed = 1) => tex(512, 512, (g, w, h) => { const r = rand(seed); for (let y = 0; y < h; y += 48) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.07); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, y, w, 48); for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(40,20,10,${0.06 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let yy = y + r() * 48; g.moveTo(0, yy); for (let x = 0; x < w; x += 32) { yy += (r() - 0.5) * 3; g.lineTo(x, yy); } g.stroke(); } g.fillStyle = 'rgba(20,10,5,0.55)'; g.fillRect(0, y, w, 3); } }, rep);
  const shingles = (base, rep, seed = 11) => tex(512, 512, (g, w, h) => { g.fillStyle = '#2a2020'; g.fillRect(0, 0, w, h); const r = rand(seed); for (let row = 0; row < 14; row++) { const off = row % 2 ? 24 : 0; for (let x = -48; x < w + 48; x += 48) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.12); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.moveTo(x + off, row * 38); g.lineTo(x + off + 46, row * 38); g.lineTo(x + off + 46, row * 38 + 30); g.quadraticCurveTo(x + off + 23, row * 38 + 46, x + off, row * 38 + 30); g.fill(); } } }, rep);
  const bricks = (base, rep) => tex(512, 512, (g, w, h) => { g.fillStyle = '#d8d0c0'; g.fillRect(0, 0, w, h); const r = rand(21); for (let row = 0; row < 16; row++) { const off = row % 2 ? 32 : 0; for (let x = -64; x < w + 64; x += 64) { const c = new THREE.Color(base).offsetHSL(0, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12); g.fillStyle = '#' + c.getHexString(); g.fillRect(x + off + 3, row * 32 + 3, 58, 26); } } }, rep);
  const cobbleT = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a4a50'; g.fillRect(0, 0, w, h); const r = rand(31); for (let y = 0; y < h; y += 40) for (let x = (y / 40) % 2 ? -20 : 0; x < w; x += 40) { const c = new THREE.Color('#8a8a92').offsetHSL(0.05 * (r() - 0.5), 0, (r() - 0.5) * 0.18); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.roundRect(x + 3, y + 3, 34, 34, 9); g.fill(); } }, [10, 40]);
  const grassT = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, w, h); const r = rand(41); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#5ab040', '#3a8a2a', '#6ac050', '#4aa038'][i % 4]; g.fillRect(r() * w, r() * h, 2, 6 + r() * 6); } }, [160, 160]);
  const lavaDraw = (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffd040'); gr.addColorStop(0.5, '#ff7a10'); gr.addColorStop(1, '#ffb030'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rand(51); const cell = 128; for (let y = -cell; y < h + cell; y += cell) for (let x = -cell; x < w + cell; x += cell) { const cx = x + r() * 60, cy = y + r() * 60; g.fillStyle = `rgb(${50 + r() * 30},${14 + r() * 10},8)`; g.beginPath(); const n = 7; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, rr = 46 + r() * 26; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,120,30,0.35)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,110,30,0.18)'; g.beginPath(); g.arc(cx - 8, cy - 10, 16, 0, 7); g.fill(); } for (let i = 0; i < 40; i++) { const rg = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 30); } };
  const lavaT = tex(512, 512, lavaDraw, [1, 1]);
  const vortT = tex(512, 512, lavaDraw, [3, 1]);
  const lavaM = new THREE.MeshStandardMaterial({ map: lavaT, emissiveMap: lavaT, emissive: '#ff8a30', emissiveIntensity: 1.05, roughness: 0.6, bumpMap: lavaT, bumpScale: 1.2, side: THREE.DoubleSide });
  const vortM = new THREE.MeshStandardMaterial({ map: vortT, emissiveMap: vortT, emissive: '#ff8a30', emissiveIntensity: 1.5, roughness: 0.6, side: THREE.DoubleSide });
  const fabricT = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8507a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(255,255,255,${x % 8 ? 0.05 : 0.1})`; g.fillRect(x, 0, 2, h); } for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = '#ffd0e0'; g.beginPath(); g.arc(x + 32, y + 32, 10, 0, 7); g.fill(); } }, [2, 2]);
  const WALLS = ['#e8dcc8', '#7ab0d8', '#f0b860', '#a8d890', '#e88a7a', '#c8a8e8'].map((c, i) => MAT(planks(c, [2, 2], i + 2)));
  const ROOFS = ['#8a2a2a', '#2a3a5a', '#3a5a2a', '#5a3a2a'].map((c, i) => MAT(shingles(c, [0.12, 0.12], i + 11), { bump: 0.9 }));
  const brickM = MAT(bricks('#a84a3a', [1, 2]), { bump: 0.8 });
  const towerM = MAT(bricks('#c8a070', [3, 8]), { bump: 0.8 });
  const woodM = MAT(planks('#8a5a30', [1, 1], 9), { bump: 0.8 });
  const winM = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: 0.05, metalness: 0.1, clearcoat: 1, emissive: '#3a6a8a', emissiveIntensity: 0.3 });
  const whiteM = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.6 });
  const metalM = new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.9, roughness: 0.25 });
  const goldM = new THREE.MeshStandardMaterial({ color: '#ffc840', metalness: 0.9, roughness: 0.25 });
  const darkM = new THREE.MeshStandardMaterial({ color: '#1a1a1e', roughness: 0.8 });
  const C = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });

  // ================================================================= WORLD
  const W = new THREE.Group(); W.position.set(...TX); scene.add(W);
  { const g = mesh(new THREE.CircleGeometry(1500, 64), MAT(grassT, { bump: 0.3, rough: 1 }), 0, -0.02, 0, W); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; }
  { const s = mesh(new THREE.PlaneGeometry(30, 240), MAT(cobbleT, { bump: 0.8 }), 0, 0.02, 0, W); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; }
  // houses: front faces the street (local +z), ridge parallel to the street
  const HH = 9, HD = 10, HW = 12;
  const roofGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(-HD / 2 - 0.8, 0); sh.lineTo(HD / 2 + 0.8, 0); sh.lineTo(0, 4.6); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: HW + 1.2, bevelEnabled: false }); g.translate(0, 0, -(HW + 1.2) / 2); g.rotateY(Math.PI / 2); return g; })();
  const houses = [];
  const mkHouse = (x, z, rot, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; W.add(g);
    mesh(new THREE.BoxGeometry(HW, HH, HD), WALLS[i % 6], 0, HH / 2, 0, g).castShadow = true;
    mesh(roofGeo, ROOFS[i % 4], 0, HH, 0, g).castShadow = true;
    mesh(new THREE.BoxGeometry(2, 5, 2), brickM, 3, HH + 4.5, -2, g); mesh(new THREE.BoxGeometry(2.4, 0.4, 2.4), brickM, 3, HH + 7.1, -2, g);
    mesh(rb(2.4, 4.4, 0.3, 0.1), C(['#5a2a1a', '#1a3a5a', '#2a5a2a'][i % 3]), 0, 2.2, HD / 2 + 0.05, g); mesh(new THREE.SphereGeometry(0.15, 8, 6), goldM, 0.8, 2.2, HD / 2 + 0.3, g);
    for (const wx of [-3.6, 3.6]) for (const wy of [2.6, 6.6]) { mesh(new THREE.BoxGeometry(2.4, 2.2, 0.15), winM, wx, wy, HD / 2 + 0.05, g); mesh(new THREE.BoxGeometry(2.8, 0.3, 0.4), whiteM, wx, wy - 1.25, HD / 2 + 0.15, g); mesh(new THREE.BoxGeometry(0.15, 2.2, 0.2), whiteM, wx, wy, HD / 2 + 0.12, g); }
    mesh(new THREE.BoxGeometry(10, 0.5, 3.2), woodM, 0, 1.1, HD / 2 + 1.6, g); for (const px of [-4.8, 4.8]) mesh(new THREE.BoxGeometry(0.3, 1.1, 0.3), woodM, px, 0.55, HD / 2 + 3.0, g);
    const lw = (lx, ly, lz) => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(lx, ly, lz)); };
    g.porch = (k = 0) => lw(-3 + k * 2, 1.35, HD / 2 + 1.8); g.ridge = (k = 0) => lw(-4 + k * 2.6, HH + 4.6, 0); g.chim = () => lw(3, HH + 7.3, -2); g.front = (dx = 0, dy = 3, dz = 8) => lw(dx, dy, HD / 2 + dz);
    houses.push(g); return g; };
  const HZ = [-48, -24, 0, 24, 48]; let hi = 0;
  for (const z of HZ) { mkHouse(18, z, -Math.PI / 2, hi++); mkHouse(-18, z, Math.PI / 2, hi++); }
  const HR = (z) => houses[HZ.indexOf(z) * 2], HL = (z) => houses[HZ.indexOf(z) * 2 + 1];
  // clock tower at the end of the street
  const tower = new THREE.Group(); tower.position.set(0, 0, -78); W.add(tower);
  mesh(new THREE.BoxGeometry(12, 30, 12), towerM, 0, 15, 0, tower); const tr = mesh(new THREE.ConeGeometry(9.5, 10, 4), ROOFS[0], 0, 35, 0, tower); tr.rotation.y = Math.PI / 4;
  const face = mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 22; g.strokeStyle = '#2a2a2a'; g.stroke(); g.fillStyle = '#2a2a2a'; g.font = '700 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2; g.fillText(String(k), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); } }), roughness: 0.5 }), 0, 24, 6.05, tower);
  const handH = new THREE.Group(), handM = new THREE.Group(); handH.position.set(0, 24, 6.2); handM.position.set(0, 24, 6.3); tower.add(handH, handM);
  mesh(new THREE.BoxGeometry(0.45, 2.4, 0.1), darkM, 0, 1.1, 0, handH); mesh(new THREE.BoxGeometry(0.3, 3.6, 0.1), darkM, 0, 1.7, 0, handM); mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 16), goldM, 0, 24, 6.45, tower).rotation.x = Math.PI / 2;
  const setClock = (h, m) => { handM.rotation.z = -m / 60 * Math.PI * 2; handH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  // trees, hills, lamps
  { const r = rand(7); for (let i = 0; i < 14; i++) { const z = -60 + i * 9.5; const s = i % 2 ? 1 : -1; makeTree(s * (29 + r() * 4), z, 1.2 + r() * 0.5, W); } for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, d = 120 + r() * 300; makeTree(Math.cos(a) * d, Math.sin(a) * d, 1.5 + r() * 1.5, W); } for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = 600 + r() * 300; const hm = mesh(new THREE.SphereGeometry(160 + r() * 120, 32, 16), MAT(grassT, { bump: 0.2 }), Math.cos(a) * d, -20, Math.sin(a) * d, W); hm.scale.y = 0.35; } }
  for (const z of [-36, -12, 12, 36]) for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 13.5, 0, z); W.add(lg); mesh(new THREE.CylinderGeometry(0.18, 0.25, 8, 8), darkM, 0, 4, 0, lg); mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffd080', emissiveIntensity: 0.5 }), 0, 8.2, 0, lg); }

  // ================================================================= lava
  const PLUG = [-3, 8]; const VR = 9;
  const uvPlanar = (geo, s = 40) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / s, p.getY(i) / s); uv.needsUpdate = true; return geo; };
  const lavaOut = mesh(uvPlanar(new THREE.RingGeometry(VR, 1600, 96, 4)), lavaM, PLUG[0], 0, PLUG[1], W); lavaOut.rotation.x = -Math.PI / 2;
  const lavaIn = mesh(uvPlanar(new THREE.CircleGeometry(VR, 64)), lavaM, PLUG[0], 0, PLUG[1], W); lavaIn.rotation.x = -Math.PI / 2;
  const vortex = mesh(new THREE.ConeGeometry(VR, 8, 64, 1, true), vortM, PLUG[0], 0, PLUG[1], W); vortex.rotation.x = Math.PI;
  const blobs = Array.from({ length: 26 }, (_, i) => mesh(new THREE.SphereGeometry(0.5, 12, 8), lavaM, 0, 0, 0, W));
  const lavaLight = new THREE.PointLight('#ff7a20', 0, 70, 1); W.add(lavaLight);
  // the plug: rubber plug at the bottom, chain to a floating golden ring
  const plug = new THREE.Group(); W.add(plug); mesh(new THREE.CylinderGeometry(2.6, 2.2, 1.6, 32), C('#2a2a32', { roughness: 0.4 }), 0, 0.8, 0, plug); mesh(new THREE.TorusGeometry(0.8, 0.22, 10, 24), metalM, 0, 1.9, 0, plug);
  const hole = mesh(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ color: '#050505' }), PLUG[0], 0.06, PLUG[1], W); hole.rotation.x = -Math.PI / 2;
  const ring = new THREE.Group(); W.add(ring); mesh(new THREE.TorusGeometry(2.0, 0.42, 14, 40), goldM, 0, 0, 0, ring).rotation.x = Math.PI / 2;
  const chainLinks = Array.from({ length: 30 }, (_, i) => { const l = mesh(new THREE.TorusGeometry(0.35, 0.1, 6, 12), metalM, 0, 0, 0, W); l.rotation.y = i % 2 ? Math.PI / 2 : 0; return l; });
  const chainTo = (a, b) => chainLinks.forEach((l, i) => { const k = i / (chainLinks.length - 1); l.position.lerpVectors(a, b, k); l.visible = true; });
  // floating things
  const car = new THREE.Group(); W.add(car); { const m = C('#e63a3a', { metalness: 0.3, roughness: 0.35 }); mesh(rb(3.6, 1.6, 7, 0.5), m, 0, 1.3, 0, car); mesh(rb(3.2, 1.5, 3.8, 0.5), m, 0, 2.7, -0.4, car); mesh(new THREE.BoxGeometry(3.3, 1.1, 3.4), winM, 0, 2.75, -0.4, car); for (const [wx, wz] of [[-1.7, 2.2], [1.7, 2.2], [-1.7, -2.2], [1.7, -2.2]]) { const w = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 18), darkM, wx, 0.8, wz, car); w.rotation.z = Math.PI / 2; } for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.35, 10, 8), C('#fff8d0', { emissive: '#fff0a0', emissiveIntensity: 1 }), s * 1.1, 1.5, 3.5, car); }
  const mailbox = new THREE.Group(); W.add(mailbox); mesh(new THREE.BoxGeometry(0.35, 3, 0.35), woodM, 0, 1.5, 0, mailbox); mesh(rb(1.6, 1.4, 2.6, 0.6), C('#2a5ad8', { metalness: 0.4, roughness: 0.4 }), 0, 3.6, 0, mailbox); mesh(new THREE.BoxGeometry(0.12, 1.2, 0.6), C('#e63a3a'), 0.85, 4.0, -0.6, mailbox);
  const tramp = new THREE.Group(); W.add(tramp); mesh(new THREE.TorusGeometry(3.2, 0.3, 10, 40), C('#3a8ae8'), 0, 1.4, 0, tramp).rotation.x = Math.PI / 2; const mat_ = mesh(new THREE.CircleGeometry(3.0, 40), C('#1a1a1e', { side: THREE.DoubleSide }), 0, 1.35, 0, tramp); mat_.rotation.x = -Math.PI / 2; for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 6), metalM, Math.cos(a) * 3, 0.7, Math.sin(a) * 3, tramp); }
  const couch = new THREE.Group(); W.add(couch); { const f = new THREE.MeshStandardMaterial({ map: fabricT, roughness: 0.9 }); mesh(rb(5, 1.0, 2.4, 0.4), f, 0, 1.4, 0, couch); mesh(rb(5, 2.0, 0.8, 0.4), f, 0, 2.6, -0.9, couch); for (const s of [-1, 1]) mesh(rb(0.8, 1.6, 2.4, 0.35), f, s * 2.5, 2.0, 0, couch); for (const [wx, wz] of [[-2, 0.8], [2, 0.8], [-2, -0.8], [2, -0.8]]) { const w = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 14), darkM, wx, 0.45, wz, couch); w.rotation.z = Math.PI / 2; } }
  const duck = prop(new THREE.Group()); scene.add(duck); { const y = C('#ffd020', { roughness: 0.3 }); mesh(new THREE.SphereGeometry(2, 20, 14), y, 0, 1.4, 0, duck).scale.set(1, 0.8, 1.3); mesh(new THREE.SphereGeometry(1.3, 20, 14), y, 0, 3.4, 1.4, duck); const bk = mesh(new THREE.SphereGeometry(0.6, 12, 8), C('#ff7a10'), 0, 3.2, 2.6, duck); bk.scale.set(1, 0.4, 1); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.2, 8, 6), darkM, s * 0.6, 3.8, 2.4, duck); }
  const door = prop(new THREE.Group()); scene.add(door); mesh(rb(2.6, 0.35, 6, 0.15), MAT(planks('#5a2a1a', [1, 1], 13)), 0, 0, 0, door); mesh(new THREE.SphereGeometry(0.2, 8, 6), goldM, 0.8, 0.25, 1, door);
  // lost things at the bottom
  const lost = prop(new THREE.Group()); scene.add(lost);
  const sockM = ['#e63a3a', '#3a8ae8', '#ffd020', '#7ad85a', '#e85ab0', '#ffffff'].map(c => new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,0.6)'; for (let y = 4; y < 64; y += 16) g.fillRect(0, y, 64, 5); }), roughness: 0.9 }));
  { const r = rand(61); for (let i = 0; i < 70; i++) { const s = new THREE.Group(); const a = r() * Math.PI * 2, d = 3 + r() * 11; s.position.set(PLUG[0] + Math.cos(a) * d, 0.3 + r() * 0.6, PLUG[1] + Math.sin(a) * d); s.rotation.set(r() * 0.6, r() * 6, Math.PI / 2 * (r() > 0.5 ? 1 : 0) + r() * 0.3); lost.add(s); const m = sockM[i % 6]; mesh(rb(0.7, 2.0, 0.6, 0.25), m, 0, 0.8, 0, s); mesh(rb(0.7, 0.6, 1.3, 0.25), m, 0, 0, 0.35, s); } for (let i = 0; i < 26; i++) { const k = new THREE.Group(); const a = r() * Math.PI * 2, d = 2.5 + r() * 9; k.position.set(PLUG[0] + Math.cos(a) * d, 0.2, PLUG[1] + Math.sin(a) * d); k.rotation.set(-Math.PI / 2 + r() * 0.3, 0, r() * 6); lost.add(k); mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 16), goldM, 0, 0, 0, k); mesh(new THREE.BoxGeometry(0.22, 1.6, 0.1), goldM, 0, -1.1, 0, k); mesh(new THREE.BoxGeometry(0.45, 0.2, 0.1), goldM, 0.2, -1.6, 0, k); } }
  lost.position.set(...TX);
  const cat = prop(new THREE.Group()); scene.add(cat); { const fur = C('#ff9a3a', { roughness: 0.9 }); mesh(rb(1.6, 1.4, 2.6, 0.5), fur, 0, 1.1, 0, cat); const hd = new THREE.Group(); hd.position.set(0, 2.2, 1.2); cat.add(hd); mesh(rb(1.6, 1.4, 1.4, 0.5), fur, 0, 0, 0, hd); for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.35, 0.7, 4), fur, s * 0.5, 0.9, 0, hd); e.rotation.y = Math.PI / 4; mesh(new THREE.SphereGeometry(0.15, 8, 6), darkM, s * 0.35, 0.15, 0.72, hd); } mesh(new THREE.SphereGeometry(0.1, 8, 6), C('#ff6a8a'), 0, -0.1, 0.75, hd); for (const [x, z] of [[-0.5, 0.9], [0.5, 0.9], [-0.5, -0.9], [0.5, -0.9]]) mesh(rb(0.4, 0.8, 0.4, 0.15), fur, x, 0.4, z, cat); cat.tail = new THREE.Group(); cat.tail.position.set(0, 1.4, -1.3); cat.add(cat.tail); mesh(rb(0.3, 2.0, 0.3, 0.14), fur, 0, 1.0, 0, cat.tail); cat.head = hd; }
  const smoke = L.burst(12, '#d8d8d8', 0.4, 0.8, 2.2, -0.4, 0.9);

  // ================================================================= timeline
  const T0 = () => tw(0, 8), RISE0 = () => tw(6, 2), RISE1 = () => tw(7, 3), RISE2 = () => tw(7, 5), RISE3 = () => tw(8), DR0 = () => tw(12, 6), DR1 = () => tw(14) - 0.2, NEXT = () => tw(15);
  const LVH = 13.2;
  const lavaY = (t) => { if (t < T0()) return -1; if (t < T0() + 0.7) return mix(-0.3, 0.25, ease(clamp((t - T0()) / 0.7))); if (t < RISE0()) return 0.25; if (t < RISE1()) return mix(0.25, 9.6, ease(clamp((t - RISE0()) / (RISE1() - RISE0())))); if (t < RISE2()) return 9.6; if (t < RISE3()) return mix(9.6, LVH, ease(clamp((t - RISE2()) / (RISE3() - RISE2())))); if (t < DR0()) return LVH; if (t < DR1()) return mix(LVH, -0.5, ease(clamp((t - DR0()) / (DR1() - DR0())))); if (t < NEXT()) return -1; return 0.25; };
  const hiK = (t) => clamp((lavaY(t) - 0.25) / (LVH - 0.25));
  // floating object positions: [ground, high]
  const FP = { car: [[6, -16], [7, -18]], mailbox: [[-11, -10], [-6, -11]], tramp: [[8, -3], [8, -4]], couch: [[-7, 20], [-10, 15]] };
  const bob = (t, s) => Math.sin(t * 2 + s) * 0.25;
  const fpos = (key, t, s) => { const [g, h] = FP[key]; const k = hiK(t); const lv = lavaY(t); const x = mix(g[0], h[0], k), z = mix(g[1], h[1], k); const y = lv > 0.5 ? lv - 0.9 + bob(t, s) : 0; return V(x, y, z); };
  const place = (t) => {
    W.updateMatrixWorld(true); const lv = lavaY(t); const on = lv > -0.6;
    lavaOut.visible = lavaIn.visible = on; lavaOut.position.y = lavaIn.position.y = lv; lavaT.offset.set(t * 0.012, t * 0.008);
    const drain = t >= DR0() && t < DR1(); vortex.visible = drain && lv > 0; lavaIn.visible = on && !drain;
    if (drain) { const k = clamp((t - DR0()) / 0.5); vortex.scale.set(1, k * clamp(lv / 3), 1); vortex.position.y = lv - 4 * k * clamp(lv / 3); vortex.rotation.y = t * 4; vortT.offset.x = -t * 0.4; }
    blobs.forEach((b, i) => { const r = Math.sin(i * 91.7) * 0.5 + 0.5, r2 = Math.cos(i * 37.3) * 0.5 + 0.5; const ph = ((t * 0.7 + r * 3) % 1.6) / 1.6; b.visible = on && lv > 0 && !drain; b.position.set(-13 + r * 26, lv + ph * 0.6, -40 + r2 * 80); b.scale.setScalar(Math.sin(ph * Math.PI) * (0.6 + r)); });
    lavaLight.intensity = on && lv > 0 ? 90 : 0; lavaLight.position.set(0, lv + 4, 0);
    // clock
    if (t < tw(0, 6)) setClock(11, 59); else if (t < tw(5)) setClock(12, Math.min(50, (t - tw(0, 6)) * 4)); else if (t < tw(5, 2)) setClock(1, 0); else if (t < NEXT()) setClock(2, Math.min(55, (t - tw(5, 2)) * 1.5)); else setClock(12, 0);
    car.position.copy(fpos('car', t, 0)).sub(W.position); car.rotation.set(Math.sin(t * 1.6) * (lv > 0.5 ? 0.05 : 0), 0.1, Math.cos(t * 1.3) * (lv > 0.5 ? 0.05 : 0));
    mailbox.position.copy(fpos('mailbox', t, 1)).sub(W.position); mailbox.rotation.set(0, 0.4, lv > 0.5 ? Math.sin(t * 1.4) * 0.08 : 0);
    tramp.position.copy(fpos('tramp', t, 2)).sub(W.position); couch.position.copy(fpos('couch', t, 3)).sub(W.position); couch.rotation.y = lv > 0.5 ? 2.6 : Math.PI;
    // plug / ring / chain
    const bottom = V(PLUG[0], 0, PLUG[1]); const after = t >= DR0();
    hole.visible = after; chainLinks.forEach(l => (l.visible = false)); ring.visible = false;
    if (!after) { plug.visible = true; plug.position.set(PLUG[0], 0, PLUG[1]); ring.visible = true; const ry = lv > 1.5 ? lv + 0.1 + bob(t, 4) * 0.4 : 2.1; ring.position.set(PLUG[0], ry, PLUG[1]); ring.rotation.set(lv > 1.5 ? 0 : Math.PI / 2, 0, 0); if (lv > 1.5) chainTo(new THREE.Vector3(PLUG[0], 2.0, PLUG[1]), new THREE.Vector3(PLUG[0], ry - 0.3, PLUG[1])); }
    else if (t < NEXT()) { plug.visible = true; plug.position.set(PLUG[0] + 4.5, 0, PLUG[1] - 3); plug.rotation.set(0, 0, 1.4); } else { plug.visible = true; plug.position.set(PLUG[0], 0, PLUG[1]); plug.rotation.set(0, 0, 0); hole.visible = false; }
    if (!after) plug.rotation.set(0, 0, 0);
    // duck in the vortex, lost things at the bottom
    if (drain) { duck.visible = true; const a = t * 3; const rr_ = mix(8, 2, clamp((t - DR0()) / (DR1() - DR0()))); duck.position.copy(V(PLUG[0] + Math.cos(a) * rr_, Math.max(0, lv - 1.6 - (8 - rr_) * 0.3), PLUG[1] + Math.sin(a) * rr_)); duck.rotation.y = -a; duck.scale.setScalar(1.2); }
    if (t >= DR1() - 0.3 && t < NEXT()) { lost.visible = true; cat.visible = true; cat.position.copy(V(PLUG[0] - 2.5, 0, PLUG[1] + 3.5)); cat.rotation.y = 0.5; cat.tail.rotation.x = -0.5 + Math.sin(t * 3) * 0.3; cat.tail.rotation.z = Math.sin(t * 2.2) * 0.4; cat.head.rotation.z = Math.sin(t * 1.5) * 0.15; }
    W.updateMatrixWorld(true);
  };

  // ================================================================= people
  const folk = [...crowd, ...K.extras(8, 5, 'smile')];
  const roofOf = [HR(-48), HL(-48), HR(24), HL(24), HR(48), HL(48), HL(-24), HR(0), HL(-48), HR(48), HL(24), HR(24), HR(-24)];
  const P = (c, v, rot, face, o = {}) => pose(c, { pos: v.toArray ? v.toArray() : v, rot, face, ...o });
  const facing = (h) => h.rotation.y; // house front direction (local +z)
  const people = (t, o = {}) => {
    const lv = lavaY(t);
    if (t < T0()) { // a normal morning: walking in the street
      folk.forEach((c, i) => { const x = (i % 2 ? 5 : -5) + (i % 3) * 1.5, z = -40 + ((i * 13 + t * 2.5 * (i % 2 ? 1 : -1)) % 80 + 80) % 80; P(c, V(x, 0, z), i % 2 ? 0 : Math.PI, 'smile', { walk: 1.6, t: t + i }); });
      P(gary, V(-3, 0, 4 + t * 1.2), 0, 'smile', { walk: 1.6, t }); P(grandma, V(-7, 0, 20), Math.PI, 'smile', { walk: 1.2, t }); P(mayor, V(8, 0, -3), 0, 'grin');
      return; }
    if (t < RISE0()) { // the floor is lava: everyone on something
      folk.forEach((c, i) => { const h = houses[i % 10]; P(c, h.porch(i % 4), facing(h), 'grin'); });
      const cr = car.localToWorld(new THREE.Vector3(0, 3.55, -0.4)); if (!o.noHero) P(hero, cr, 0.3, 'grin');
      const gc = couch.localToWorld(new THREE.Vector3(0, 1.9, 0.1)); P(grandma, gc, couch.rotation.y, 'grin', { sit: true });
      const tp = tramp.localToWorld(new THREE.Vector3(0, 1.4, 0)); P(mayor, tp.clone().setY(tp.y + Math.abs(Math.sin(t * 3.2)) * 3.5), -0.4, 'grin'); mayor.armL.rotation.z = -2.6; mayor.armR.rotation.z = 2.6;
      if (!o.noGary) P(gary, HL(0).porch(1), facing(HL(0)), 'smile');
      return; }
    // high lava: roofs, then chimneys
    const chim = t >= RISE2();
    folk.forEach((c, i) => { const h = roofOf[i % roofOf.length]; if (chim && i < 6) P(c, h.chim(), facing(h), 'shock'); else P(c, h.ridge(i % 3), facing(h), 'shock'); });
    if (!o.noGary) P(gary, chim ? HL(0).chim() : HL(0).ridge(1), facing(HL(0)), 'shock');
    const gc = couch.localToWorld(new THREE.Vector3(0, 1.9, 0.1)); P(grandma, gc, couch.rotation.y, 'shock', { sit: true });
    const tp = tramp.localToWorld(new THREE.Vector3(0, 1.4, 0)); P(mayor, tp.clone().setY(tp.y + Math.abs(Math.sin(t * 3.2)) * 3.0), -0.4, 'shock'); mayor.armL.rotation.z = -2.6; mayor.armR.rotation.z = 2.6;
    if (!o.noHero) P(hero, chim ? HR(-24).chim() : HR(-24).ridge(1), facing(HR(-24)), 'serious');
  };
  const atBottom = (t) => { folk.forEach((c, i) => { const a = i / folk.length * Math.PI * 2, d = 13 + (i % 3) * 2.5; P(c, V(PLUG[0] + Math.cos(a) * d, 0, PLUG[1] + Math.sin(a) * d), -a - Math.PI / 2, 'shock'); c.head.rotation.x = 0.4; }); P(gary, V(PLUG[0] + 5, 0, PLUG[1] + 7), Math.PI + 0.5, 'shock'); P(grandma, V(PLUG[0] - 5, 0, PLUG[1] + 7), Math.PI - 0.6, 'grin'); P(mayor, V(PLUG[0] + 8, 0, PLUG[1] - 2), -1.4, 'shock'); P(hero, V(PLUG[0] + 4, 0, PLUG[1] + 10), Math.PI, 'grin'); };
  const nextDay = (t) => { folk.forEach((c, i) => { const h = houses[i % 10]; P(c, h.porch(i % 4), facing(h), 'grin', { cheer: 1.3, t: t + i }); }); P(gary, HL(0).porch(1), facing(HL(0)), 'grin', { cheer: 1.2, t }); P(grandma, couch.localToWorld(new THREE.Vector3(0, 1.9, 0.1)), couch.rotation.y, 'grin', { sit: true }); const z = mix(40, -30, clamp((t - NEXT()) / 3.6)); door.visible = true; door.position.copy(V(Math.sin(t * 1.3) * 4, 0.45, z)); door.rotation.set(0, Math.PI + Math.cos(t * 1.3) * 0.3, Math.sin(t * 1.3) * 0.15); P(hero, door.localToWorld(new THREE.Vector3(0, 0.2, 0)), door.rotation.y + Math.PI / 2, 'grin'); hero.legL.rotation.z = 0.25; hero.legR.rotation.z = -0.25; hero.armL.rotation.z = -1.3; hero.armR.rotation.z = 1.3; hero.body.rotation.x = 0.15; };

  // ================================================================= shots
  const shot = (light, o) => ({ light, center: [TX[0], 8, TX[2]], span: 90, fog: [200, 1600], set() {}, ...o });
  const st = (fn) => function (lt, u, t) { place(t); fn(lt, u, t); };
  const all = (t) => { place(t); people(t); };
  const heat = (ctx, lt, W_, H_) => { const g = ctx.createLinearGradient(0, H_ * 0.55, 0, H_); g.addColorStop(0, 'rgba(255,90,0,0)'); g.addColorStop(1, 'rgba(255,90,0,0.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W_, H_); };
  const head = (c) => K.wpos(c.head);
  // L0 hook
  S(0, shot('noonL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + 6, mix(26, 20, u), TX[2] + mix(70, 58, u)], l: [TX[0], 10, TX[2] - 20], fov: 56 }), overlay: pop('EVERY DAY', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(0, 5), shot('noonL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0], mix(22, 24, u), TX[2] - 52], l: [TX[0], 24, TX[2] - 78], fov: mix(44, 36, u) }), overlay: pop('12:00', 0.5, 0.2, 0.05, 1.0, '#ffd860') }));
  S(tw(0, 8), shot('lavaL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + 9, 4.5, TX[2] + 26], l: [TX[0] - 2, 2, TX[2] + 4], fov: 58 }), shake: 0.05, overlay: K.all(heat, pop('LAVA', 0.5, 0.2, -0.06, 1.2, '#ff7a20')) }));
  // L1 the rule, get on something, fast
  S(tw(1), shot('lavaL', { set(lt, u, t) { all(t); }, cam: u => { const h = HL(-24); const f = h.front(0, 5, 22); return { p: f.toArray(), l: h.porch(1).setY(3).toArray(), fov: 54 }; }, overlay: K.all(heat, pop('THE RULE', 0.5, 0.2, -0.06, 0.95, '#ffffff')) }));
  S(tw(1, 4), shot('lavaL', { set(lt, u, t) { place(t); people(t, { noHero: true }); const k = clamp(lt / 0.6); const a = V(4, 0, -9), b = car.localToWorld(new THREE.Vector3(0, 3.55, -0.4)); const p = a.clone().lerp(b, ease(k)); p.y += Math.sin(k * Math.PI) * 3; P(hero, p, -0.3, k < 1 ? 'shock' : 'grin'); if (k < 1) { hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; } }, cam: u => ({ p: [TX[0] - 4, 4, TX[2] - 2], l: [TX[0] + 6, 3, TX[2] - 15], fov: 56 }), overlay: K.all(heat, pop('FAST!', 0.5, 0.2, 0.06, 1.1, '#ffd860')) }));
  // L2 grandma couch, mayor trampoline
  S(tw(2), shot('lavaL', { set(lt, u, t) { all(t); }, cam: u => { const c = couch.localToWorld(new THREE.Vector3(0, 2.5, 0)); return { p: [c.x + mix(9, 7.5, u), c.y + 3.5, c.z - mix(11, 9.5, u)], l: [c.x, c.y + 1.6, c.z], fov: 50 }; }, overlay: K.all(heat, pop('COUCH ON WHEELS', 0.5, 0.2, -0.05, 0.75, '#ffffff')) }));
  S(tw(2, 6), shot('lavaL', { set(lt, u, t) { all(t); }, cam: u => { const c = tramp.localToWorld(new THREE.Vector3(0, 4, 0)); return { p: [c.x - 15, c.y + 3, c.z + 13], l: [c.x, c.y + 2.5, c.z], fov: 54 }; }, overlay: K.all(heat, pop('TRAMPOLINE', 0.5, 0.2, 0.05, 0.9, '#7ad8ff')) }));
  // L3 gary forgets: ow ow ow
  S(tw(3), shot('lavaL', { set(lt, u, t) { place(t); people(t, { noGary: true }); const z = mix(-6, -12, u); P(gary, V(-2, 0.25, z), Math.PI, 'smile', { walk: 1.4, t }); }, cam: u => { const e = head(gary); return { p: [e.x + 2, e.y + 1, e.z - 9], l: [e.x, e.y - 0.8, e.z], fov: 46 }; }, overlay: K.all(heat, pop('FORGETS', 0.5, 0.2, -0.06, 0.95, '#ffffff')) }));
  S(tw(3, 6), shot('lavaL', { set(lt, u, t) { place(t); people(t, { noGary: true }); const hop = Math.abs(Math.sin(lt * 7)) * 2.2; P(gary, V(-2 + lt * 1.4, 0.25 + hop, -12), Math.PI + 0.4, 'shock', { flail: true, t }); gary.legL.rotation.x = -1.2; smoke.update(lt % 0.9, V(-2 + lt * 1.4, 0.6, -12).toArray()); }, cam: u => ({ p: [TX[0] + 4, 5, TX[2] - 25], l: [TX[0] - 0.5, 3.6, TX[2] - 12], fov: 52 }), shake: 0.05, overlay: K.all(heat, pop('OW', 0.3, 0.22, -0.15, 1.0, '#ff5a3a'), (c, lt, W_, H_, SC) => pop('OW', 0.7, 0.3, 0.15, 1.05, '#ff5a3a')(c, lt - (tw(3, 7) - tw(3, 6)), W_, H_, SC), (c, lt, W_, H_, SC) => pop('OW!', 0.5, 0.4, 0, 1.25, '#ff5a3a')(c, lt - (tw(3, 8) - tw(3, 6)), W_, H_, SC)) }));
  // L4 didn't go away
  S(tw(4), shot('lavaL', { set(lt, u, t) { all(t); hero.head.rotation.y = -0.5; }, cam: u => { const e = head(hero); return { p: [e.x - 3, e.y + 0.5, e.z + 7], l: [e.x, e.y - 0.7, e.z], fov: 46 }; }, overlay: K.all(heat, (c, lt, W_, H_, SC) => pop("DIDN'T GO AWAY", 0.5, 0.2, -0.04, 0.75, '#ffffff')(c, lt - (tw(4, 4) - tw(4)), W_, H_, SC)) }));
  // L5 one o'clock, two o'clock, still lava
  const clockCam = u => ({ p: [TX[0], 23, TX[2] - 60], l: [TX[0], 24, TX[2] - 78], fov: 40 });
  S(tw(5), shot('lavaL', { set(lt, u, t) { all(t); }, cam: clockCam, overlay: pop('1:00', 0.5, 0.2, -0.06, 1.0, '#ffd860') }));
  S(tw(5, 2), shot('lavaL', { set(lt, u, t) { all(t); }, cam: clockCam, overlay: pop('2:00', 0.5, 0.2, 0.06, 1.0, '#ffd860') }));
  S(tw(5, 4), shot('lavaL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + 4, mix(30, 34, u), TX[2] + 62], l: [TX[0], 2, TX[2] - 10], fov: 54 }), overlay: K.all(heat, pop('STILL LAVA', 0.5, 0.2, -0.05, 0.95, '#ff7a20')) }));
  // L6 the lava started to rise
  S(tw(6), shot('hotL', { set(lt, u, t) { all(t); }, cam: (u, lt) => { const h = HR(-48); const f = h.front(0, 0, 24); return { p: [f.x, Math.max(2, lavaY(tw(6) + lt) + 2.5), f.z], l: h.front(0, 8, 0).toArray(), fov: 62 }; }, overlay: K.all(heat, (c, lt, W_, H_, SC) => pop('RISING', 0.5, 0.2, -0.06, 1.0, '#ff7a20')(c, lt - (tw(6, 3) - tw(6)), W_, H_, SC)) }));
  // L7 roofs, then chimneys
  S(tw(7), shot('hotL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] - 2, mix(22, 26, u), TX[2] + 54], l: [TX[0], 12, TX[2] - 6], fov: 56 }), overlay: K.all(heat, pop('ROOFS', 0.5, 0.2, -0.06, 1.0, '#ffffff')) }));
  S(tw(7, 5), shot('hotL', { set(lt, u, t) { all(t); }, cam: u => { const c = HR(-48).chim(); return { p: [c.x - 9, c.y + 2, c.z + 10], l: [c.x, c.y + 2, c.z], fov: 50 }; }, overlay: K.all(heat, pop('CHIMNEYS', 0.5, 0.2, 0.06, 0.95, '#ffffff')) }));
  // L8 I saw it, way down in the lava, a giant plug
  S(tw(8), shot('hotL', { set(lt, u, t) { all(t); hero.head.rotation.x = 0.5; }, cam: u => { const e = head(hero); const h = HR(-24); const f = new THREE.Vector3(Math.sin(h.rotation.y), 0, Math.cos(h.rotation.y)); return { p: [e.x + f.x * 6 + 1.5, e.y + 0.4, e.z + f.z * 6 + 2], l: [e.x, e.y - 0.6, e.z], fov: 46 }; }, overlay: heat }));
  S(tw(8, 4), shot('underL', { fog: [3, 42], set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + PLUG[0] + 8, mix(9, 4, u), TX[2] + PLUG[1] + 12], l: [TX[0] + PLUG[0], 1, TX[2] + PLUG[1]], fov: 56 }), overlay: K.all(K.vignette('rgba(120,20,0,0.55)'), pop('WAY DOWN', 0.5, 0.2, -0.06, 0.95, '#ffd860')) }));
  S(tw(8, 9), shot('hotL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + PLUG[0] + mix(6, 4, u), LVH + mix(9, 6, u), TX[2] + PLUG[1] + mix(7, 5, u)], l: [TX[0] + PLUG[0], LVH, TX[2] + PLUG[1]], fov: 50 }), overlay: K.all(heat, pop('A GIANT PLUG', 0.5, 0.2, -0.05, 0.85, '#ffd860')) }));
  // L9 someone had to pull it; everyone looked at gary
  S(tw(9), shot('hotL', { set(lt, u, t) { all(t); }, cam: u => ({ p: [TX[0] + 10, LVH + 9, TX[2] + 32], l: [TX[0] + PLUG[0], LVH + 1, TX[2] + PLUG[1]], fov: 54 }), overlay: K.all(heat, pop('PULL IT', 0.5, 0.2, -0.06, 0.95, '#ffffff')) }));
  S(tw(9, 5), shot('hotL', { set(lt, u, t) { all(t); const g = head(gary); folk.forEach(c => { const e = head(c); c.head.rotation.y = clamp(Math.atan2(g.x - e.x, g.z - e.z) - c.root.rotation.y, -1.2, 1.2); }); }, cam: u => { const c = HL(0).chim(); return { p: [c.x + 16, c.y + 4, c.z + 2], l: [c.x, c.y + 2, c.z], fov: mix(56, 44, u) }; }, overlay: K.all(heat, (c, lt, W_, H_, SC) => pop('GARY.', 0.5, 0.2, 0.05, 1.0, '#ffd860')(c, lt - (tw(9, 8) - tw(9, 5)), W_, H_, SC)) }));
  // L10 absolutely not
  S(tw(10), shot('hotL', { set(lt, u, t) { all(t); gary.setFace('frown'); gary.head.rotation.y = Math.sin(lt * 12) * 0.5; gary.armL.rotation.set(-1.4, 0, 0.9); gary.armR.rotation.set(-1.4, 0, -0.9); V2.talker(gary, t, 0.6, 'frown', 'idle', 2); }, cam: u => { const e = head(gary); const h = HL(0); const f = new THREE.Vector3(Math.sin(h.rotation.y), 0, Math.cos(h.rotation.y)); return { p: [e.x + f.x * 7, e.y + 0.3, e.z + f.z * 7 + 1], l: [e.x, e.y - 0.6, e.z], fov: 44 }; }, overlay: K.all(heat, pop('ABSOLUTELY NOT', 0.5, 0.2, -0.04, 0.75, '#ff5a3a')) }));
  // L11 the jumps: chimney -> car -> mailbox -> trampoline -> grandma
  const JT = () => [tw(11, 2), tw(11, 3), tw(11, 4), tw(11, 5), tw(11, 6), tw(12)];
  const jumpPts = (t) => [HR(-24).chim(), car.localToWorld(new THREE.Vector3(0, 3.55, -0.4)), mailbox.localToWorld(new THREE.Vector3(0, 4.3, 0)), tramp.localToWorld(new THREE.Vector3(0, 1.4, 0)), couch.localToWorld(new THREE.Vector3(1.2, 2.0, 0.2))];
  const heroJump = (t) => { const ts = JT(), pts = jumpPts(t); let i = 0; while (i < 4 && t > ts[i + 1]) i++; const a = pts[i], b = pts[Math.min(4, i + 1)]; const d = Math.max(0.3, (ts[i + 1] - ts[i])); const k = clamp((t - ts[i]) / Math.min(d, 0.55)); const p = a.clone().lerp(b, ease(k)); p.y += Math.sin(k * Math.PI) * (i === 3 ? 9 : 4); if (i >= 4) { p.copy(pts[4]); } const yaw = Math.atan2(b.x - a.x, b.z - a.z); P(hero, p, yaw, k < 1 && i < 4 ? 'grin' : 'grin'); if (k < 1 && i < 4) { hero.armL.rotation.z = -2.4; hero.armR.rotation.z = 2.4; hero.legL.rotation.x = -0.8; hero.legR.rotation.x = 0.5; } return p; };
  const jumpShot = (i, lbl, col) => shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); heroJump(t); }, cam: u => { const e = head(hero); return { p: [e.x + 9, e.y + 2.5, e.z + 9], l: [e.x, e.y - 1, e.z], fov: 54 }; }, overlay: K.all(heat, pop(lbl, 0.5, 0.2, (i % 2 ? 0.06 : -0.06), 1.0, col)) });
  S(tw(11), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); heroJump(t); }, cam: u => { const c = HR(-24).chim(); return { p: [c.x - 14, c.y + 6, c.z + 14], l: [c.x - 4, c.y - 2, c.z + 2], fov: 56 }; }, overlay: K.all(heat, (c, lt, W_, H_, SC) => pop('JUMP', 0.5, 0.2, -0.06, 1.0, '#ffffff')(c, lt - (tw(11, 2) - tw(11)), W_, H_, SC)) }));
  S(tw(11, 3), jumpShot(0, 'CAR', '#ff5a5a')); S(tw(11, 4), jumpShot(1, 'MAILBOX', '#7ab0ff')); S(tw(11, 5), jumpShot(2, 'TRAMPOLINE', '#7ad8ff')); S(tw(11, 6), jumpShot(3, 'GRANDMA', '#ff9ad0'));
  // L12 grabbed the plug, pulled, shhhhlurp
  const ringPos = () => V(PLUG[0], LVH + 0.1, PLUG[1]);
  S(tw(12), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); const a = couch.localToWorld(new THREE.Vector3(1.2, 2.0, 0.2)), b = ringPos(); const k = clamp(lt / 0.5); const p = a.clone().lerp(b, ease(k)); p.y += Math.sin(k * Math.PI) * 3; if (k >= 1) p.copy(b).setY(b.y + 0.4); P(hero, p, Math.atan2(b.x - a.x, b.z - a.z), 'serious'); if (k >= 1) { hero.armL.rotation.x = -0.4; hero.armR.rotation.x = -0.4; hero.body.rotation.x = 0.5; } }, cam: u => { const r = ringPos(); return { p: [r.x + 10, r.y + 4.5, r.z + 10], l: [r.x, r.y + 2, r.z], fov: 50 }; }, overlay: K.all(heat, pop('GRAB', 0.5, 0.2, -0.06, 1.0, '#ffd860')) }));
  S(tw(12, 4), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); const b = ringPos(); const pull = Math.abs(Math.sin(lt * 5)); P(hero, b.clone().setY(b.y + 0.4), Math.PI / 4, 'serious'); hero.armL.rotation.x = -2.6 + pull; hero.armR.rotation.x = -2.6 + pull; hero.body.rotation.x = -0.3 * pull; ring.position.y += pull * 1.4; }, cam: u => { const e = head(hero); return { p: [e.x - 5, e.y + 1, e.z + 9], l: [e.x, e.y - 2, e.z], fov: 52 }; }, shake: 0.05, overlay: K.all(heat, pop('PULL!', 0.5, 0.2, 0.06, 1.0, '#ffffff')) }));
  S(tw(12, 6), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); const c = couch.localToWorld(new THREE.Vector3(1.2, 2.0, 0.2)); P(hero, c, couch.rotation.y, 'shock'); }, cam: u => ({ p: [TX[0] + PLUG[0] + 14, LVH + mix(14, 18, u), TX[2] + PLUG[1] + 16], l: [TX[0] + PLUG[0], LVH - 3, TX[2] + PLUG[1]], fov: 54 }), shake: 0.08, overlay: K.all(heat, pop('SHHHHLURP', 0.5, 0.2, -0.05, 0.9, '#ffd860')) }));
  // L13 drained like a giant bathtub
  S(tw(13), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); P(hero, couch.localToWorld(new THREE.Vector3(1.2, 2.0, 0.2)), couch.rotation.y, 'shock'); }, cam: u => ({ p: [TX[0] + 10, mix(46, 40, u), TX[2] + 40], l: [TX[0] + PLUG[0], 0, TX[2] + PLUG[1]], fov: 54 }), overlay: pop('DRAINING', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  S(tw(13, 6), shot('hotL', { set(lt, u, t) { place(t); people(t, { noHero: true }); P(hero, couch.localToWorld(new THREE.Vector3(1.2, 2.0, 0.2)), couch.rotation.y, 'shock'); }, cam: u => { const d = duck.position; return { p: [d.x + 8, d.y + 7, d.z + 9], l: [d.x, d.y + 1, d.z], fov: 54 }; }, overlay: pop('BATHTUB', 0.5, 0.2, 0.06, 1.0, '#7ad8ff') }));
  // L14 the bottom: everything we ever lost; socks, keys, a cat
  S(tw(14), shot('noonL', { set(lt, u, t) { place(t); atBottom(t); }, cam: u => ({ p: [TX[0] + PLUG[0] + 3, mix(30, 24, u), TX[2] + PLUG[1] + 30], l: [TX[0] + PLUG[0], 0, TX[2] + PLUG[1]], fov: 52 }), overlay: pop('THE BOTTOM', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  S(tw(14, 5), shot('noonL', { set(lt, u, t) { place(t); atBottom(t); }, cam: u => ({ p: [TX[0] + PLUG[0] + mix(12, 10, u), 6, TX[2] + PLUG[1] + 10], l: [TX[0] + PLUG[0], 1, TX[2] + PLUG[1]], fov: 54 }), overlay: pop('EVERYTHING WE LOST', 0.5, 0.2, -0.04, 0.7, '#ffd860') }));
  S(tw(14, 10), shot('noonL', { set(lt, u, t) { place(t); atBottom(t); }, cam: u => ({ p: [TX[0] + PLUG[0] - 6, 3, TX[2] + PLUG[1] - 2], l: [TX[0] + PLUG[0] - 2, 0.6, TX[2] + PLUG[1] + 3], fov: 52 }), overlay: pop('SOCKS', 0.5, 0.2, -0.06, 1.0, '#ff9ad0') }));
  S(tw(14, 11), shot('noonL', { set(lt, u, t) { place(t); atBottom(t); }, cam: u => ({ p: [TX[0] + PLUG[0] - 4, 4, TX[2] + PLUG[1] - 8], l: [TX[0] + PLUG[0], 0.4, TX[2] + PLUG[1] - 2], fov: 50 }), overlay: pop('KEYS', 0.5, 0.2, 0.06, 1.0, '#ffd860') }));
  S(tw(14, 12), shot('noonL', { set(lt, u, t) { place(t); atBottom(t); }, cam: u => { const c = cat.position; return { p: [c.x + 4, 3.2, c.z + 4], l: [c.x, 1.8, c.z], fov: mix(48, 40, u) }; }, overlay: pop('A CAT?!', 0.5, 0.2, -0.06, 1.0, '#ffb060') }));
  // L15 now lava day is my favorite day
  S(tw(15), shot('lavaL', { set(lt, u, t) { place(t); nextDay(t); }, cam: u => { const d = door.position; return { p: [d.x + 6, 4, d.z - 12], l: [d.x, 2.5, d.z], fov: 52 }; }, overlay: K.all(heat, pop('LAVA DAY', 0.5, 0.2, -0.06, 1.0, '#ff7a20')) }));
  S(tw(15, 4), shot('lavaL', { set(lt, u, t) { place(t); nextDay(t); }, cam: u => { const e = head(hero); return { p: [e.x - 4, e.y + 0.5, e.z - 6], l: [e.x, e.y - 1, e.z], fov: 50 }; }, overlay: K.all(heat, pop('FAVORITE DAY', 0.5, 0.2, 0.05, 0.85, '#ffd860')) }));
  // L16 CTA
  S(tw(16), shot('lavaL', { set(lt, u, t) { place(t); nextDay(t); const p = V(0, 0, -30); door.position.copy(V(0, 0.45, -18)); door.rotation.set(0, Math.PI, 0); P(hero, door.localToWorld(new THREE.Vector3(0, 0.2, 0)), 0, 'smile'); K.T(hero, t, 'happy', 'point', 8); }, cam: u => { const e = head(hero); return { p: [e.x + 1.2, e.y + 0.2, e.z + mix(7.5, 6.5, u)], l: [e.x + 0.6, e.y - 0.6, e.z], fov: 50 }; }, overlay: K.all(heat, K.follow(0.05)) }));

  return K.finalize(['noon', 'floor', 'lava', 'rule', 'fast', 'grandma', 'couch', 'wheels', 'mayor', 'trampoline', 'gary', 'forgets', 'ow', 'today', 'one', 'two', 'still', 'rise', 'roofs', 'chimneys', 'saw', 'down', 'giant', 'plug', 'pull', 'looked', 'absolutely', 'jumped', 'car', 'mailbox', 'grabbed', 'pulled', 'shhhhlurp', 'drained', 'bathtub', 'bottom', 'lost', 'socks', 'keys', 'cat', 'favorite', 'follow'], () => { [gary, hero, grandma, mayor, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); door.rotation.set(0, 0, 0); });
}
