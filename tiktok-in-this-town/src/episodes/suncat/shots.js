// Episode (kids, NEW WORLD): "In my village, the sun is a giant sleepy cat" — a mushroom village of chibi critters. v2 renderer, all-new models.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, mesh, rb, M, scene, prop, canvasTex, glow, PRESETS, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { pop } = K;
  PRESETS.meadow = { top: '#7ab8ff', bot: '#ffe8f4', sun: '#fff2dc', sunI: 2.6, hs: '#f0f4ff', hg: '#9ad07a', hI: 1.45, fog: '#f4e4f4', elev: 1.45, az: 0.4, night: false, exp: 1.12 };
  PRESETS.dawnV = { top: '#6a7ad0', bot: '#ffc8b0', sun: '#ffe0c0', sunI: 2.0, hs: '#e8d8ff', hg: '#8ab070', hI: 1.4, fog: '#e0c8d8', elev: 1.45, az: 0.4, night: false, exp: 1.12 };
  PRESETS.nightV = { top: '#0a1030', bot: '#2a3a7a', sun: '#a8b8ff', sunI: 0.9, hs: '#7a8ad8', hg: '#2a3a40', hI: 1.5, fog: '#1a2450', elev: 1.45, az: -0.6, night: true, exp: 1.45 };
  PRESETS.summer = { top: '#4ab0ff', bot: '#fff4c8', sun: '#fff6d8', sunI: 3.2, hs: '#fff8e0', hg: '#a8e07a', hI: 1.5, fog: '#fff0d8', elev: 1.45, az: 0.4, night: false, exp: 1.16 };
  const X0 = [3000, 0, 0];
  const V = (x, z, y = 0) => [X0[0] + x, y, X0[2] + z];
  const keep = [];
  const mc = {}; const PM = (col, o = {}) => { const k = col + JSON.stringify(o); return mc[k] || (mc[k] = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.5, clearcoat: 0.3, ...o })); };
  const FUR = (col) => PM(col, { roughness: 0.85, clearcoat: 0, sheen: 1, sheenColor: '#ffffff', sheenRoughness: 0.45 });
  const GLOSS = (col) => PM(col, { roughness: 0.15, clearcoat: 1 });

  // ================================================================= THE VILLAGE (new world at x=3000)
  const W = new THREE.Group(); W.position.set(...X0); scene.add(W);
  const g0 = mesh(new THREE.CircleGeometry(420, 64), PM('#a8dc84', { roughness: 0.95, clearcoat: 0 }), 0, 0, 0, W); g0.rotation.x = -Math.PI / 2; g0.receiveShadow = true;
  const hillY = (x, z, cx, cz, r, sy) => { const d2 = (x - cx) ** 2 + (z - cz) ** 2; return Math.max(0, -6 + sy * Math.sqrt(Math.max(0, r * r - d2))); };
  const HC = [0, -70], HR = 46, HS = 0.5; // sun-cat hill
  const hill = mesh(new THREE.SphereGeometry(HR, 64, 32), PM('#9ad478', { roughness: 0.95, clearcoat: 0 }), HC[0], -6, HC[1], W); hill.scale.y = HS;
  for (const [x, z, r, c] of [[-90, -40, 40, '#b0e08a'], [100, -60, 50, '#a0d880'], [-140, 60, 50, '#b4e490'], [150, 70, 55, '#a8dc84'], [0, -200, 90, '#c0e8a0']]) { const h = mesh(new THREE.SphereGeometry(r, 48, 24), PM(c, { roughness: 0.95, clearcoat: 0 }), x, -8, z, W); h.scale.y = 0.4; }
  const HTOP = [X0[0] + HC[0], hillY(HC[0], HC[1], HC[0], HC[1], HR, HS), X0[2] + HC[1]];
  // flowers (instanced)
  { const r = rand(7); const n = 1600; const cols = ['#ff8fc8', '#ffffff', '#ffd23f', '#c8a0ff', '#8fd8ff', '#ffb070']; const geo = new THREE.SphereGeometry(0.28, 8, 6);
    cols.forEach((col, ci) => { const im = new THREE.InstancedMesh(geo, PM(col, { roughness: 0.6, emissive: col, emissiveIntensity: 0.12 }), n / cols.length); const m4 = new THREE.Matrix4(); for (let i = 0; i < n / cols.length; i++) { const a = r() * Math.PI * 2, d = 10 + r() * 170; const x = Math.cos(a) * d, z = Math.sin(a) * d; const y = Math.max(hillY(x, z, HC[0], HC[1], HR, HS), 0) + 0.3; m4.makeTranslation(x, y, z); im.setMatrixAt(i, m4); } W.add(im); }); }
  // path
  { const pts = []; for (let k = 0; k <= 20; k++) { const z = mix(30, -40, k / 20), x = Math.sin(k * 0.5) * 4; pts.push(new THREE.Vector3(x, 0.05, z)); } const curve = new THREE.CatmullRomCurve3(pts); const geo = new THREE.TubeGeometry(curve, 60, 2.6, 8); const p = new THREE.Mesh(geo, PM('#f4e0b8', { roughness: 1, clearcoat: 0 })); p.scale.y = 0.04; W.add(p); for (let k = 0; k < 14; k++) { const v = curve.getPoint(k / 14); mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.3, 14), PM('#d8d0c8', { roughness: 0.9 }), v.x + (k % 2 ? 1.2 : -1.2), 0.15, v.z, W); } }
  // pond
  { const p = mesh(new THREE.CircleGeometry(12, 40), PM('#7ad0ff', { roughness: 0.05, clearcoat: 1, transmission: 0, metalness: 0.1 }), 28, 0.08, 18, W); p.rotation.x = -Math.PI / 2; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; mesh(new THREE.SphereGeometry(1.1, 12, 8), PM('#c8c0b8', { roughness: 0.9 }), 28 + Math.cos(a) * 12.5, 0.2, 18 + Math.sin(a) * 12.5, W).scale.y = 0.5; } for (let i = 0; i < 3; i++) { const lp = mesh(new THREE.CircleGeometry(1.4, 16, 0.3, Math.PI * 1.8), PM('#5ab84a'), 24 + i * 4, 0.12, 15 + (i % 2) * 6, W); lp.rotation.x = -Math.PI / 2; } }
  // mushroom houses
  const spotsTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ff5a6a'; g.fillRect(0, 0, w, h); const r = rand(3); g.fillStyle = '#fff6ee'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * w, r() * h * 0.8, 14 + r() * 18, 10 + r() * 12, 0, 0, 7); g.fill(); } });
  const lanternGlows = [];
  const mushroom = (x, z, s, capCol = null, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rot; W.add(g);
    mesh(new THREE.CylinderGeometry(3.0, 3.6, 7, 32), PM('#fff2dc', { roughness: 0.7 }), 0, 3.5, 0, g);
    const cap = mesh(new THREE.SphereGeometry(6.2, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), capCol ? PM(capCol, { roughness: 0.45 }) : new THREE.MeshPhysicalMaterial({ map: spotsTex, roughness: 0.45, clearcoat: 0.4 }), 0, 6.6, 0, g); cap.scale.y = 0.72; mesh(new THREE.TorusGeometry(5.9, 0.5, 12, 40), PM('#fff0e4'), 0, 6.65, 0, g).rotation.x = Math.PI / 2;
    const door = new THREE.Group(); door.position.set(0, 0, 3.4); g.add(door); mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 24, 1, false, 0, Math.PI), PM('#9a5a2a'), 0, 2.4, 0, door).rotation.x = Math.PI / 2; mesh(rb(2.6, 2.4, 0.3, 0.1), PM('#9a5a2a'), 0, 1.2, 0, door); mesh(new THREE.SphereGeometry(0.15, 10, 8), PM('#ffd23f', { metalness: 0.7 }), 0.8, 1.4, 0.2, door);
    for (const a of [-0.9, 0.9]) { const wg = new THREE.Group(); wg.position.set(Math.sin(a) * 3.3, 4.6, Math.cos(a) * 3.3); wg.rotation.y = a; g.add(wg); mesh(new THREE.CircleGeometry(0.8, 20), new THREE.MeshStandardMaterial({ color: '#ffe8a0', emissive: '#ffc860', emissiveIntensity: 0.9 }), 0, 0, 0.05, wg); mesh(new THREE.TorusGeometry(0.85, 0.12, 8, 20), PM('#9a5a2a'), 0, 0, 0.05, wg); }
    mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.2, 10), PM('#b8b0a8'), 2.2, 10.4, -1, g); for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(0.4 + k * 0.15, 10, 8), PM('#ffffff', { transparent: true, opacity: 0.6 }), 2.2 + k * 0.4, 11.8 + k * 0.9, -1, g);
    return g; };
  const HOUSES = [[-20, 0, 1.0, null, 0.7], [22, -6, 0.9, '#ffb040', -0.6], [-30, 26, 0.85, '#8a7aff', 0.9], [30, 40, 0.95, null, -0.9], [-10, 44, 0.8, '#ff8fc8', 0.2], [-42, -12, 1.1, null, 1.3]];
  HOUSES.forEach(([x, z, s, c, r]) => mushroom(x, z, s, c, r));
  // round trees
  const tree = (x, z, s, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); W.add(g); mesh(new THREE.CylinderGeometry(0.5, 0.8, 4, 12), PM('#a8703a', { roughness: 0.8 }), 0, 2, 0, g); const r = rand(Math.floor(x * 3 + z)); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(2.0 + r() * 0.8, 20, 14), PM(col, { roughness: 0.8, clearcoat: 0, sheen: 0.6, sheenColor: '#ffffff' }), (r() - 0.5) * 3, 5 + r() * 2, (r() - 0.5) * 3, g); for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(0.35, 10, 8), GLOSS('#ff5a6a'), (r() - 0.5) * 4, 4.5 + r() * 3, 1.8 + r(), g); };
  [[-55, 10, 1.4, '#7ccf6a'], [50, 12, 1.3, '#8ad870'], [-60, 50, 1.2, '#ffb0d0'], [62, 58, 1.4, '#7ccf6a'], [-30, -40, 1.1, '#ffb0d0'], [36, -36, 1.2, '#8ad870'], [-70, -30, 1.5, '#7ccf6a'], [72, -20, 1.3, '#ffb0d0'], [0, 70, 1.4, '#8ad870']].forEach(a => tree(...a));
  // fences + lanterns
  for (let i = 0; i < 16; i++) { const x = -14 + i * 1.8; mesh(rb(0.35, 2.0, 0.35, 0.12), PM('#ffffff'), x, 1.0, 60, W); } mesh(rb(28.5, 0.25, 0.2, 0.08), PM('#ffffff'), -0.6, 1.6, 60, W);
  const lantern = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); mesh(new THREE.CylinderGeometry(0.15, 0.2, 5, 10), PM('#3a3a44', { metalness: 0.6 }), 0, 2.5, 0, g); mesh(new THREE.SphereGeometry(0.7, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffc860', emissiveIntensity: 1.2 }), 0, 5.4, 0, g); const gl = glow('#ffcf7a', 7, 0.0); gl.position.set(0, 5.4, 0); g.add(gl); lanternGlows.push(gl); };
  [[-6, 20], [6, 6], [-6, -8], [6, -22], [-6, -34], [10, 30], [-14, 12]].forEach(([x, z]) => lantern(x, z));
  const nightGlow = (on) => lanternGlows.forEach(g => (g.material.opacity = on ? 0.85 : 0));

  // ================================================================= THE SUN CAT
  const furTex = canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffc44a'); gr.addColorStop(1, '#ff9a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(230,120,20,0.55)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(i * 60 + 20, h * 0.35, 14, 70, 0.1, 0, 7); g.fill(); } });
  const catMat = new THREE.MeshPhysicalMaterial({ map: furTex, roughness: 0.8, sheen: 1, sheenColor: '#fff0c0', emissive: '#ffa020', emissiveIntensity: 0.25 });
  const cat = new THREE.Group(); scene.add(cat);
  const catBody = mesh(new THREE.SphereGeometry(9, 48, 32), catMat, 0, 6.5, 0, cat); catBody.scale.set(1.45, 0.8, 1.05);
  const catHead = new THREE.Group(); catHead.position.set(-5, 8, 8); cat.add(catHead);
  mesh(new THREE.SphereGeometry(6, 48, 32), catMat, 0, 0, 0, catHead).scale.set(1.1, 0.95, 1);
  for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(2.2, 3.6, 24), catMat, s * 3.6, 5.2, -0.5, catHead); e.rotation.z = -s * 0.35; const ei = mesh(new THREE.ConeGeometry(1.3, 2.4, 20), PM('#ffb0c0'), s * 3.55, 5.0, 0.3, catHead); ei.rotation.z = -s * 0.35; }
  mesh(new THREE.SphereGeometry(2.6, 32, 20), PM('#fff2dc', { roughness: 0.8, sheen: 1, sheenColor: '#ffffff' }), 0, -1.6, 4.6, catHead).scale.set(1.3, 0.8, 0.7);
  mesh(new THREE.SphereGeometry(0.6, 20, 14), GLOSS('#ff7a9a'), 0, -0.6, 6.0, catHead).scale.set(1.3, 0.8, 0.8);
  for (const s of [-1, 1]) { const m = mesh(new THREE.TorusGeometry(0.6, 0.14, 8, 20, Math.PI), PM('#7a3a1a'), s * 0.6, -1.5, 6.1, catHead); m.rotation.z = Math.PI; }
  const closedEyes = new THREE.Group(); catHead.add(closedEyes); for (const s of [-1, 1]) { const ce = mesh(new THREE.TorusGeometry(1.0, 0.2, 8, 24, Math.PI), PM('#5a2a10'), s * 2.3, 1.3, 5.3, closedEyes); ce.rotation.z = Math.PI; }
  const openEyes = new THREE.Group(); catHead.add(openEyes); for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(1.25, 24, 16), GLOSS('#3a2a1a'), s * 2.3, 1.3, 5.0, openEyes).scale.set(1, 1.15, 0.6); mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 2.3 - 0.4, 1.8, 5.7, openEyes); mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 2.3 + 0.35, 1.0, 5.75, openEyes); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const w = mesh(new THREE.CylinderGeometry(0.05, 0.05, 5, 6), PM('#ffffff'), s * 4.2, -1.2 + k * 0.5, 5.2, catHead); w.rotation.z = Math.PI / 2 + s * (k - 1) * 0.15; }
  const blushC = [-1, 1].map(s => { const b = mesh(new THREE.CircleGeometry(1.0, 20), new THREE.MeshBasicMaterial({ color: '#ff7aa0', transparent: true, opacity: 0.55 }), s * 3.6, -0.4, 5.6, catHead); b.rotation.y = s * 0.5; return b; });
  for (const x of [-2, 2.5]) { mesh(new THREE.SphereGeometry(2.0, 24, 16), catMat, x - 6, 2.0, 11.5, cat).scale.set(1, 0.7, 1.2); for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(0.35, 10, 8), PM('#ffb0c0'), x - 6.8 + k * 0.8, 1.6, 13.6, cat); }
  { const pts = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * 0.2 + k / 16 * Math.PI * 1.3; pts.push(new THREE.Vector3(Math.cos(a) * 14, 2.4 + Math.sin(k / 16 * Math.PI) * 1.5, Math.sin(a) * 10)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 1.6, 16), catMat, 0, 0, 0, cat); }
  const halo = glow('#ffd070', 80, 0.5); cat.add(halo); halo.position.set(0, 6, 0); const halo2 = glow('#fff0b0', 40, 0.5); cat.add(halo2); halo2.position.set(-5, 8, 10);
  const catLight = new THREE.PointLight('#ffc060', 0, 160, 1.4); cat.add(catLight); catLight.position.set(0, 18, 14);
  // blanket (quilt)
  const quilt = canvasTex(512, 512, (g, w, h) => { const cols = ['#ff8fc8', '#8fd8ff', '#ffd23f', '#a8e07a', '#c8a0ff', '#ffb070']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = cols[(x + y * 3) % 6]; g.fillRect(x * 64, y * 64, 64, 64); g.fillStyle = 'rgba(255,255,255,0.5)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x * 64 + 16 + (k % 2) * 32, y * 64 + 16 + Math.floor(k / 2) * 32, 5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,0.8)'; g.setLineDash([6, 6]); g.lineWidth = 3; g.strokeRect(x * 64 + 4, y * 64 + 4, 56, 56); } });
  const blanket = mesh(new THREE.SphereGeometry(9.6, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshPhysicalMaterial({ map: quilt, roughness: 0.9, sheen: 1, sheenColor: '#ffffff', side: THREE.DoubleSide }), 2, 6.3, -1, cat); blanket.scale.set(1.5, 0.95, 1.1);
  const catSet = (o = {}) => { const s = o.s ?? 1; cat.position.set(...(o.pos || [HTOP[0], HTOP[1] - 1.5, HTOP[2]])); cat.scale.setScalar(s); cat.rotation.set(o.rx || 0, o.ry ?? 0.3, 0); const b = o.breath ?? 1; catBody.scale.set(1.45, 0.8 + Math.sin((o.t || 0) * (o.purr ? 18 : 1.2)) * (o.purr ? 0.01 : 0.025) * b, 1.05); closedEyes.visible = !o.open; openEyes.visible = !!o.open; blushC.forEach(x => (x.visible = !!o.blush)); const br = o.bright ?? 0.25; catMat.emissiveIntensity = br; halo.material.opacity = mix(0.15, 1, clamp(br / 1.2)); halo.scale.setScalar(80 * (0.7 + br * 0.5)); halo2.material.opacity = mix(0.1, 0.8, clamp(br / 1.2)); catLight.intensity = br * 120; blanket.visible = !!o.blanket; blanket.scale.set(1.5 * (o.blanketK ?? 1), 0.95 * (o.blanketK ?? 1), 1.1 * (o.blanketK ?? 1)); catHead.rotation.set(o.shiver ? Math.sin((o.t || 0) * 40) * 0.03 : 0, 0, o.tilt || 0); if (o.shiver) cat.position.x += Math.sin((o.t || 0) * 50) * 0.15; };
  const CATFACE = () => catHead.localToWorld(new THREE.Vector3(0, 0, 6)).clone();

  // ================================================================= CRITTERS (all-new chibi villagers)
  const crit = (o) => { const c = { root: new THREE.Group(), sp: o.sp }; scene.add(c.root); const fur = FUR(o.col), belly = FUR(o.belly || '#fff6ee');
    c.body = new THREE.Group(); c.root.add(c.body);
    mesh(new THREE.SphereGeometry(1.1, 32, 24), fur, 0, 1.25, 0, c.body).scale.set(1, 1.05, 0.95);
    mesh(new THREE.SphereGeometry(0.8, 24, 16), belly, 0, 1.15, 0.5, c.body).scale.set(1, 1.1, 0.55);
    c.head = new THREE.Group(); c.head.position.set(0, 2.95, 0.05); c.body.add(c.head);
    mesh(new THREE.SphereGeometry(1.3, 40, 28), fur, 0, 0, 0, c.head).scale.set(1.08, 0.98, 1);
    mesh(new THREE.SphereGeometry(0.62, 24, 16), belly, 0, -0.42, 1.0, c.head).scale.set(1.3, 0.85, 0.6);
    c.eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.48, 0.12, 1.12); c.head.add(e); mesh(new THREE.SphereGeometry(0.24, 20, 14), GLOSS('#1b1420'), 0, 0, 0, e).scale.set(1, 1.25, 0.6); mesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -0.06, 0.1, 0.14, e); mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.07, -0.06, 0.15, e); return e; });
    for (const s of [-1, 1]) { const b = mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: '#ff8aa8', transparent: true, opacity: 0.6 }), s * 0.82, -0.25, 1.02, c.head); b.rotation.y = s * 0.55; }
    c.mouth = new THREE.Group(); c.mouth.position.set(0, -0.42, 1.28); c.head.add(c.mouth);
    if (o.beak) { const bk = mesh(new THREE.ConeGeometry(0.22, 0.45, 12), GLOSS(o.beak), 0, 0.12, 0, c.mouth); bk.rotation.x = Math.PI / 2; c.beakLow = mesh(new THREE.ConeGeometry(0.16, 0.3, 12), GLOSS(o.beak), 0, -0.05, -0.02, c.mouth); c.beakLow.rotation.x = Math.PI / 2; }
    else { c.mouthO = mesh(new THREE.SphereGeometry(0.14, 14, 10), PM('#5a1a2a', { clearcoat: 0 }), 0, -0.04, -0.02, c.mouth); c.mouthO.scale.set(1.2, 0.5, 0.5); mesh(new THREE.SphereGeometry(0.11, 12, 8), GLOSS(o.nose || '#ff8aa8'), 0, 0.14, 0.02, c.mouth).scale.set(1.2, 0.8, 0.8); }
    const sp = o.sp;
    if (sp === 'bunny') for (const s of [-1, 1]) { const ear = new THREE.Group(); ear.position.set(s * 0.5, 1.0, -0.1); ear.rotation.z = -s * 0.15; c.head.add(ear); mesh(new THREE.CapsuleGeometry(0.32, 1.5, 8, 16), fur, 0, 1.0, 0, ear).scale.z = 0.6; mesh(new THREE.CapsuleGeometry(0.18, 1.2, 8, 12), FUR('#ffc0d0'), 0, 1.0, 0.13, ear).scale.z = 0.3; (c.ears = c.ears || []).push(ear); }
    if (sp === 'bear' || sp === 'mouse') for (const s of [-1, 1]) { const r = sp === 'mouse' ? 0.62 : 0.45; mesh(new THREE.SphereGeometry(r, 20, 14), fur, s * 0.95, 0.95, -0.1, c.head).scale.z = 0.55; mesh(new THREE.SphereGeometry(r * 0.6, 16, 12), FUR('#ffc0d0'), s * 0.95, 0.95, 0.12, c.head).scale.z = 0.3; }
    if (sp === 'fox') for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.45, 1.1, 16), fur, s * 0.75, 1.15, -0.05, c.head); e.rotation.z = -s * 0.3; const t = mesh(new THREE.ConeGeometry(0.2, 0.4, 12), FUR('#3a2a1a'), s * 0.92, 1.55, -0.05, c.head); t.rotation.z = -s * 0.3; }
    if (sp === 'owl') for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.3, 0.7, 12), fur, s * 0.8, 1.15, 0, c.head); e.rotation.z = -s * 0.5; }
    if (sp === 'chick') { const t = mesh(new THREE.ConeGeometry(0.2, 0.6, 10), fur, 0, 1.4, 0.1, c.head); t.rotation.z = 0.3; }
    c.armL = new THREE.Group(); c.armL.position.set(-1.0, 1.75, 0.1); c.body.add(c.armL); c.armR = new THREE.Group(); c.armR.position.set(1.0, 1.75, 0.1); c.body.add(c.armR);
    for (const [a, s] of [[c.armL, -1], [c.armR, 1]]) { if (sp === 'owl' || sp === 'chick') { const w = mesh(new THREE.SphereGeometry(0.55, 16, 12), fur, s * 0.1, -0.45, 0, a); w.scale.set(0.45, 1.1, 0.9); } else mesh(new THREE.CapsuleGeometry(0.26, 0.6, 6, 12), fur, 0, -0.45, 0, a); }
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.42, 20, 14), sp === 'owl' || sp === 'chick' ? GLOSS('#ffa030') : fur, s * 0.5, 0.22, 0.25, c.body).scale.set(1, 0.6, 1.4);
    if (sp === 'bunny') mesh(new THREE.SphereGeometry(0.4, 16, 12), FUR('#ffffff'), 0, 0.9, -1.05, c.body);
    if (sp === 'fox') { const tl = mesh(new THREE.CapsuleGeometry(0.4, 1.4, 8, 14), fur, 0, 1.0, -1.3, c.body); tl.rotation.x = -0.9; mesh(new THREE.SphereGeometry(0.38, 14, 10), FUR('#ffffff'), 0, 1.75, -1.85, c.body); }
    if (o.scarf) { mesh(new THREE.TorusGeometry(0.95, 0.24, 12, 28), FUR(o.scarf), 0, 2.15, 0, c.body).rotation.x = Math.PI / 2; const tail = mesh(rb(0.45, 1.0, 0.15, 0.06), FUR(o.scarf), 0.5, 1.7, 0.85, c.body); tail.rotation.z = 0.2; }
    if (o.glasses) { for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.33, 0.05, 8, 20), PM('#c9a227', { metalness: 0.8 }), s * 0.48, 0.12, 1.25, c.head); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), PM('#c9a227', { metalness: 0.8 }), 0, 0.15, 1.3, c.head).rotation.z = Math.PI / 2; }
    if (o.shawl) { const sh = mesh(new THREE.SphereGeometry(1.15, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), FUR(o.shawl), 0, 1.55, 0, c.body); sh.scale.set(1.08, 0.9, 1.02); }
    c.shades = new THREE.Group(); c.head.add(c.shades); for (const s of [-1, 1]) mesh(rb(0.7, 0.45, 0.12, 0.15), GLOSS('#141418'), s * 0.46, 0.14, 1.3, c.shades); mesh(new THREE.BoxGeometry(0.3, 0.06, 0.06), GLOSS('#141418'), 0, 0.2, 1.32, c.shades); c.shades.visible = false;
    c.root.scale.setScalar(o.s || 1); c.base = o.s || 1; return c; };
  const pip = crit({ sp: 'bunny', col: '#ffffff', belly: '#fff6ee', scarf: '#4aa3ff', s: 1.0 });
  const bear = crit({ sp: 'bear', col: '#b07848', belly: '#f0d0a8', nose: '#3a2418', s: 1.3 });
  const owl = crit({ sp: 'owl', col: '#a89078', belly: '#f4e8d8', beak: '#ffa030', glasses: true, shawl: '#c88ad8', s: 1.05 });
  const extras = [crit({ sp: 'mouse', col: '#c8c0d0', s: 0.8 }), crit({ sp: 'chick', col: '#ffe06a', beak: '#ff9a2a', s: 0.75 }), crit({ sp: 'fox', col: '#ff9a4a', s: 0.95 }), crit({ sp: 'bunny', col: '#f0c8a8', scarf: '#ff6a9a', s: 0.9 }), crit({ sp: 'mouse', col: '#e8d8c8', s: 0.8, scarf: '#7ad07a' }), crit({ sp: 'chick', col: '#ffd84a', beak: '#ff8a2a', s: 0.7 }), crit({ sp: 'bear', col: '#e8c8a8', s: 1.0, nose: '#3a2418' }), crit({ sp: 'fox', col: '#f08a3a', s: 0.9, scarf: '#ffd23f' })];
  const all = [pip, bear, owl, ...extras];
  // act: per-frame animation of a critter
  const act = (c, t, o = {}) => { const p = o.pos; c.root.position.set(...p); c.root.rotation.set(0, o.rot ?? 0, 0); const hop = o.hop ? Math.abs(Math.sin(t * 7 + (o.ph || 0))) * o.hop : 0; c.body.position.y = hop; const sq = 1 + Math.sin(t * 2.5 + (o.ph || 0)) * 0.025 - (o.hop ? (1 - Math.abs(Math.sin(t * 7))) * 0.05 : 0); c.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    const tk = o.talk ?? 0; if (c.mouthO) c.mouthO.scale.set(1.2, 0.35 + tk * 1.3, 0.5); if (c.beakLow) c.beakLow.rotation.x = Math.PI / 2 + tk * 0.5;
    const bl = (t + (o.ph || 0) * 0.7) % 3.3 < 0.12; const sq2 = o.happy ? 0.35 : o.wide ? 1.3 : bl || o.shut ? 0.1 : 1; c.eyes.forEach(e => e.scale.set(1, sq2, 1));
    c.head.rotation.set(o.nod ?? Math.sin(t * 1.3 + (o.ph || 0)) * 0.05, o.look ?? 0, o.tilt ?? Math.sin(t * 0.9 + (o.ph || 0)) * 0.06);
    c.armL.rotation.set(o.armL ?? 0, 0, -0.25 - (o.cheer ? 2.4 + Math.sin(t * 9) * 0.3 : 0)); c.armR.rotation.set(o.armR ?? 0, 0, 0.25 + (o.wave ? 2.3 + Math.sin(t * 10) * 0.4 : o.cheer ? 2.4 + Math.sin(t * 9 + 1) * 0.3 : 0));
    if (c.ears) c.ears.forEach((e, i) => (e.rotation.x = Math.sin(t * 3 + i) * 0.08 - (o.droop ? 0.9 : 0))); c.root.scale.setScalar(c.base * (o.s ?? 1)); c.shades.visible = !!o.shades; if (o.shiver) c.root.position.x += Math.sin(t * 50) * 0.05; };
  const handW = (c, side = 1) => (side > 0 ? c.armR : c.armL).localToWorld(new THREE.Vector3(0, -0.9, 0.2)).clone();
  const HEADW = (c) => c.head.localToWorld(new THREE.Vector3(0, 0, 0)).clone();
  const PIP = (t) => mouthAt(t);
  // props
  const feather = prop(new THREE.Group()); scene.add(feather); { const f = mesh(new THREE.SphereGeometry(0.4, 16, 10), PM('#ff8fc8', { roughness: 0.9, sheen: 1 }), 0, 0.9, 0, feather); f.scale.set(0.5, 2.2, 0.15); mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), PM('#ffffff'), 0, 0.5, 0, feather); }
  const trumpet = prop(new THREE.Group()); scene.add(trumpet); { const brass = PM('#ffd23f', { metalness: 0.9, roughness: 0.2, clearcoat: 1 }); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 10), brass, 0, 0, 0, trumpet).rotation.x = Math.PI / 2; mesh(new THREE.ConeGeometry(0.45, 0.7, 20, 1, true), brass, 0, 0, 1.1, trumpet).rotation.x = -Math.PI / 2; mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16), brass, 0, -0.25, 0.1, trumpet); }
  const fish = prop(new THREE.Group()); scene.add(fish); { mesh(new THREE.SphereGeometry(0.5, 20, 12), GLOSS('#7ad0ff'), 0, 0, 0, fish).scale.set(1.6, 0.8, 0.5); mesh(new THREE.ConeGeometry(0.4, 0.6, 3), GLOSS('#5ab0ff'), -1.0, 0, 0, fish).rotation.z = Math.PI / 2; mesh(new THREE.SphereGeometry(0.08, 8, 6), GLOSS('#1b1b1b'), 0.5, 0.12, 0.22, fish); }
  const notes = L.burst(12, '#ffd23f', 0.25, 3, 5, 1, 1.2, true);
  const zz = L.burst(6, '#ffffff', 0.3, 0.6, 3, -0.5, 2.0, true);
  const yarns = Array.from({ length: 8 }, (_, i) => { const y = prop(mesh(new THREE.SphereGeometry(0.45, 16, 12), FUR(['#ff8fc8', '#8fd8ff', '#ffd23f', '#a8e07a'][i % 4]), 0, 0, 0)); scene.add(y); return y; });
  const strip = prop(mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshPhysicalMaterial({ map: quilt, roughness: 0.9, sheen: 1, side: THREE.DoubleSide }), 0, 0, 0)); strip.rotation.x = -Math.PI / 2; scene.add(strip);
  const sparkle = L.burst(40, '#fff6a0', 0.2, 6, 6, 1, 1.4, true);
  const hearts = L.burst(14, '#ff8fc8', 0.3, 3, 5, 0, 1.4, true);

  // ================================================================= helpers & positions
  const PLAZA = V(0, 18);
  const ring = (i, n, r, cx = PLAZA[0], cz = PLAZA[2]) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r, a]; };
  const villagers = (t, o = {}) => all.forEach((c, i) => { if (o.skip && o.skip.includes(c)) return; const [x, y, z, a] = ring(i, all.length, o.r || 9, o.cx, o.cz); act(c, t, { pos: [x, (o.y || 0) + y, z], rot: o.face ? Math.atan2(o.face[0] - x, o.face[2] - z) : -a - Math.PI / 2, ph: i, ...(typeof o.a === 'function' ? o.a(c, i) : o.a || {}) }); });
  const atHill = (i, n, r = 16) => { const a = Math.PI / 2 + (i / (n - 1) - 0.5) * 1.6; const x = HTOP[0] + Math.cos(a) * r, z = HTOP[2] + Math.sin(a) * r; return [x, hillY(x - X0[0], z - X0[2], HC[0], HC[1], HR, HS), z]; };
  const crowdHill = (t, o = {}) => all.forEach((c, i) => { if (o.skip && o.skip.includes(c)) return; const p = atHill(i, all.length, o.r || 17); act(c, t, { pos: p, rot: Math.atan2(HTOP[0] - p[0], HTOP[2] - p[2]), ph: i, ...(o.a || {}) }); });
  const shot = (light, o) => ({ light, center: X0, span: 60, fog: [120, 900], set() {}, ...o });
  const look = (from, to, fov = 50) => () => ({ p: from, l: to, fov });
  const faceOf = (c, d = 5, dy = 0.4, dx = 0, fov = 44) => (u) => { const e = HEADW(c); const yaw = c.root.rotation.y; const dd = d * c.base - u * 0.5; return { p: [e.x + Math.sin(yaw) * dd + dx, e.y + dy, e.z + Math.cos(yaw) * dd], l: [e.x, e.y - 0.15 * c.base, e.z], fov }; };
  const catCam = (d = 40, dy = 6, dx = 10, fov = 50) => (u) => { const f = CATFACE(); return { p: [f.x + dx, f.y + dy, f.z + d - u * 3], l: [f.x - 3, f.y - 2, f.z - 6], fov }; };
  const dark = (on) => nightGlow(on);
  const shiverFX = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(150,190,255,0.14)'; ctx.fillRect(0, 0, W, H); };
  const glowFX = (k) => (ctx, lt, W, H) => { const g = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, H * 0.8); g.addColorStop(0, `rgba(255,230,150,${0.45 * k})`); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };

  // ================================================================= shots
  // L0 hook: the sun is a giant sleepy cat
  S(0, shot('meadow', { set(lt, u, t) { dark(false); catSet({ t, bright: 0.5 }); villagers(t, { a: { hop: 0.3 } }); }, cam: u => { const f = CATFACE(); return { p: [f.x + mix(26, 18, ease(u)), f.y + 4, f.z + mix(34, 26, ease(u))], l: [f.x - 4, f.y - 2, f.z - 6], fov: 50 }; }, overlay: pop('THE SUN', 0.5, 0.2, -0.06, 1.0, '#ffb030') }));
  S(tw(0, 6), shot('meadow', { set(lt, u, t) { catSet({ t, bright: 0.5 }); zz.update(lt % 2, CATFACE().add(new THREE.Vector3(4, 6, 0)).toArray()); }, cam: catCam(18, 2, 6, 46), overlay: pop('…IS A CAT', 0.5, 0.82, 0.06, 0.95, '#ffffff') }));
  // L1 morning: stretch, yawn, float up
  S(tw(1), shot('dawnV', { set(lt, u, t) { const k = clamp(lt / 1.6); catSet({ t, bright: 0.4 + k * 0.4, open: lt > 0.5 }); catBody.scale.x = 1.45 + Math.sin(k * Math.PI) * 0.25; catHead.rotation.z = -Math.sin(k * Math.PI) * 0.2; }, cam: catCam(30, 6, 18, 52), overlay: pop('STREEETCH', 0.5, 0.2, -0.06, 0.85, '#ffd23f') }));
  S(tw(1, 5), shot('dawnV', { set(lt, u, t) { catSet({ t, bright: 0.8, open: false }); catHead.rotation.x = -0.25; }, cam: catCam(14, 1, 2, 44), overlay: pop('YAAAWN', 0.5, 0.82, 0.06, 0.95, '#ffffff') }));
  S(tw(1, 7), shot('meadow', { set(lt, u, t) { const k = easeOut(clamp(lt / 1.8)); catSet({ t, bright: 1.0, open: true, pos: [HTOP[0], HTOP[1] - 1.5 + k * 70, HTOP[2]] }); villagers(t, { cx: X0[0], cz: X0[2] - 30, r: 10, face: HTOP, a: { cheer: true, hop: 0.6, wide: true } }); }, cam: u => ({ p: V(10, 10, 4), l: [HTOP[0], HTOP[1] + mix(10, 60, ease(u)), HTOP[2]], fov: 60 }), overlay: pop('UP IT GOES', 0.5, 0.2, -0.06, 0.85, '#ffd23f') }));
  // L2 when it naps, it gets dark
  S(tw(2), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.12 }); zz.update(lt % 2, CATFACE().add(new THREE.Vector3(4, 6, 0)).toArray()); }, cam: u => { const f = CATFACE(); return { p: [f.x + 40, f.y + 14, f.z + 50], l: [f.x - 4, f.y - 4, f.z - 6], fov: 52 }; }, overlay: pop('NAP = NIGHT', 0.5, 0.2, -0.06, 0.9, '#a8b8ff') }));
  S(tw(2, 6), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.12 }); villagers(t, { a: { shut: true } }); }, cam: u => ({ p: V(mix(-30, -20, u), 26, 14), l: V(0, 10, 4), fov: 56 }), overlay: pop('GOOD NIGHT', 0.5, 0.2, 0.06, 0.85, '#ffffff') }));
  // L3 I'm Pip, my job: wake it up with a tickle feather
  S(tw(3), shot('meadow', { set(lt, u, t) { dark(false); catSet({ t, bright: 0.5 }); act(pip, t, { pos: V(4, 36), rot: 0.2, talk: PIP(t), wave: lt < 1.2 }); villagers(t, { skip: [pip], cx: X0[0] - 8, cz: X0[2] + 26, r: 8 }); }, cam: faceOf(pip, 5.2, 0.4, 0.4, 46), overlay: pop("I'M PIP!", 0.5, 0.2, -0.06, 1.0, '#4aa3ff') }));
  S(tw(3, 4), shot('meadow', { set(lt, u, t) { catSet({ t, bright: 0.5 }); act(pip, t, { pos: V(4, 36), rot: 0.2, talk: PIP(t), armR: -1.6 }); feather.visible = true; feather.position.copy(handW(pip)); feather.rotation.set(0, 0, Math.sin(t * 8) * 0.4); }, cam: faceOf(pip, 4.2, 0.6, -0.6, 44), overlay: pop('TICKLE FEATHER', 0.5, 0.2, 0.06, 0.8, '#ff8fc8') }));
  // L4 but yesterday, it didn't wake up
  S(tw(4), shot('dawnV', { set(lt, u, t) { dark(false); catSet({ t, bright: 0.15 }); act(pip, t, { pos: atHill(5, 11, 13), rot: Math.PI + 0.1, talk: 0 }); zz.update(lt % 2, CATFACE().add(new THREE.Vector3(4, 6, 0)).toArray()); }, cam: catCam(34, 10, -14, 54), overlay: pop("DIDN'T WAKE UP", 0.5, 0.2, -0.06, 0.8, '#ff6a6a') }));
  // L5 tickled, trumpet, fish — nothing x3
  const nothing = (d = 0.55) => (ctx, lt, W, H, SC) => pop('NOTHING.', 0.5, 0.82, -0.04, 0.85, '#ffffff')(ctx, lt - d, W, H, SC);
  const nearCat = (i) => { const f = CATFACE(); return [f.x + [3, 5, -1][i], HTOP[1] + 1, f.z + [3, 5, 6][i]]; };
  S(tw(5), shot('dawnV', { set(lt, u, t) { catSet({ t, bright: 0.15 }); const p = nearCat(0); act(pip, t, { pos: p, rot: Math.PI + 0.6, armR: -2.2, hop: 0.2 }); feather.visible = true; feather.position.copy(handW(pip)); feather.rotation.set(0.6, 0, Math.sin(t * 25) * 0.6); }, cam: () => { const f = CATFACE(); return { p: [f.x + 12, f.y + 1, f.z + 12], l: [f.x + 1, f.y - 2, f.z + 1], fov: 48 }; }, overlay: K.all(pop('TICKLE TICKLE', 0.5, 0.2, -0.06, 0.8, '#ff8fc8'), nothing(0.9)) }));
  S(tw(5, 3), shot('dawnV', { set(lt, u, t) { catSet({ t, bright: 0.15 }); const p = nearCat(1); act(bear, t, { pos: p, rot: Math.PI + 0.7, armR: -1.6, armL: -1.6, wide: true }); trumpet.visible = true; trumpet.position.copy(HEADW(bear).add(new THREE.Vector3(-0.8, -0.4, -1.2))); trumpet.rotation.set(0.1, Math.PI + 0.7, 0); notes.update(lt % 1.2, trumpet.position.toArray()); }, cam: () => { const p = HEADW(bear); return { p: [p.x + 6, p.y + 1, p.z + 6], l: [p.x - 1, p.y - 0.5, p.z - 1], fov: 48 }; }, overlay: K.all(pop('TOOT TOOT', 0.5, 0.2, 0.06, 0.85, '#ffd23f'), nothing(0.9)) }));
  S(tw(5, 7), shot('dawnV', { set(lt, u, t) { catSet({ t, bright: 0.15 }); const p = nearCat(2); act(owl, t, { pos: p, rot: Math.PI + 0.2, armR: -1.6 }); fish.visible = true; fish.position.copy(handW(owl).add(new THREE.Vector3(0, 0.2, -0.4))); fish.rotation.set(0, Math.PI / 2, Math.sin(t * 12) * 0.2); }, cam: () => { const p = HEADW(owl); return { p: [p.x - 4, p.y + 1, p.z + 7], l: [p.x, p.y - 0.4, p.z - 1], fov: 46 }; }, overlay: K.all(pop('FISH?', 0.5, 0.2, -0.06, 0.95, '#7ad0ff'), nothing(0.9)) }));
  // L6 village dark, flowers closed, everyone cold
  S(tw(6), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.08 }); villagers(t, { a: { shiver: true, droop: true } }); }, cam: u => ({ p: V(mix(20, 30, u), 40, 12), l: V(0, 12, 3), fov: 56 }), overlay: K.all(shiverFX, pop('DARK', 0.5, 0.2, -0.06, 1.0, '#a8b8ff')) }));
  S(tw(6, 7), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.08 }); villagers(t, { r: 4, a: (c, i) => ({ shiver: true, droop: true, armL: -0.8, armR: -0.8 }) }); }, cam: u => ({ p: V(4, 28, 4.5), l: V(0, 18, 2.8), fov: 50 }), overlay: K.all(shiverFX, pop('BRRR', 0.5, 0.2, 0.06, 1.0, '#ffffff')) }));
  // L7 climbed onto its belly and listened
  S(tw(7), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1 }); const k = clamp(lt / 1.4); const top = cat.localToWorld(new THREE.Vector3(3, 13, 2)); act(pip, t, { pos: [mix(top.x + 8, top.x, k), mix(HTOP[1] + 1, top.y, k), mix(top.z + 6, top.z, k)], rot: -2.2, hop: 0.5 * (1 - k) }); }, cam: () => { const top = cat.localToWorld(new THREE.Vector3(3, 13, 2)); return { p: [top.x + 18, top.y + 4, top.z + 16], l: [top.x + 3, top.y - 2, top.z + 2], fov: 50 }; }, overlay: pop('CLIMB', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  S(tw(7, 8), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1 }); const top = cat.localToWorld(new THREE.Vector3(3, 13, 2)); act(pip, t, { pos: [top.x, top.y - 0.4, top.z], rot: -1.6, tilt: 0.6, shut: true }); pip.body.rotation.z = 0.5; }, cam: faceOf(pip, 5, 0.5, 0, 44), overlay: K.vignette('rgba(10,10,40,0.55)') }));
  // L8 brrrr: the sun cat was shivering
  S(tw(8), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1, shiver: true }); }, cam: catCam(16, 1, 4, 46), shake: 0.05, overlay: K.all(shiverFX, pop('BRRRR', 0.5, 0.82, -0.06, 1.1, '#a8d8ff')) }));
  // L9 the sun was cold!
  S(tw(9), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1, shiver: true }); const top = cat.localToWorld(new THREE.Vector3(3, 13, 2)); act(pip, t, { pos: [top.x, top.y, top.z], rot: -2.4, talk: PIP(t), wide: true, armL: -2.4, armR: -2.4 }); pip.body.rotation.z = 0; }, cam: faceOf(pip, 5.4, 0.8, 0.5, 46), overlay: pop('COLD?!', 0.5, 0.2, -0.06, 1.1, '#7ad7ff') }));
  // L10 the whole village knitted the biggest blanket, all night
  S(tw(10), shot('nightV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1 }); villagers(t, { r: 8, a: (c, i) => ({ armL: -1.3 + Math.sin(t * 14 + i) * 0.2, armR: -1.3 - Math.sin(t * 14 + i) * 0.2, nod: 0.25, talk: 0 }) }); all.slice(0, 8).forEach((c, i) => { yarns[i].visible = true; yarns[i].position.copy(c.root.position).add(new THREE.Vector3(0, 0.45, 0)); }); const k = clamp(lt / 3.0); strip.visible = true; strip.position.set(PLAZA[0], 0.12, PLAZA[2]); strip.scale.set(4 + k * 8, 4 + k * 8, 1); strip.rotation.z = t * 0.05; }, cam: u => ({ p: V(mix(-14, 14, u), 34, 16), l: V(0, 18, 1), fov: 54 }), overlay: K.all(pop('KNIT KNIT KNIT', 0.5, 0.2, -0.06, 0.8, '#ff8fc8'), (ctx, lt, W, H, SC) => pop(`${Math.floor(mix(22, 6, clamp(lt / 2.5))) % 24}:00`, 0.5, 0.82, 0, 0.8, '#a8b8ff')(ctx, 0.5, W, H, SC)) }));
  S(tw(10, 8), shot('dawnV', { set(lt, u, t) { dark(true); catSet({ t, bright: 0.1 }); strip.visible = true; strip.position.set(PLAZA[0], 0.12, PLAZA[2]); strip.scale.set(14, 14, 1); villagers(t, { r: 8.2, a: { cheer: true, hop: 0.6, happy: true } }); }, cam: u => ({ p: V(0, 18, mix(40, 50, u)), l: V(0, 18, 0), fov: 58 }), overlay: pop('THE BIGGEST BLANKET', 0.5, 0.2, 0.06, 0.75, '#ffd23f') }));
  // L11 we tucked it in, gently
  S(tw(11), shot('dawnV', { set(lt, u, t) { dark(true); const k = ease(clamp(lt / 1.3)); catSet({ t, bright: 0.12, blanket: true, blanketK: mix(1.4, 1, k) }); blanket.position.y = 6.3 + (1 - k) * 8; crowdHill(t, { r: 17, a: { armL: -2.4, armR: -2.4 } }); }, cam: catCam(44, 12, 20, 54), overlay: pop('GENTLY', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  // L12 purr
  S(tw(12), shot('dawnV', { set(lt, u, t) { dark(false); catSet({ t, bright: 0.3, blanket: true, purr: true, blush: true }); blanket.position.y = 6.3; hearts.update(lt % 1.4, CATFACE().add(new THREE.Vector3(0, 5, 0)).toArray()); }, cam: catCam(15, 1, 3, 46), overlay: (ctx, lt, W, H, SC) => pop('PURRRR', 0.5, 0.82, -0.06, 1.0, '#ff8fc8')(ctx, lt - (tw(12, 7) - tw(12)), W, H, SC) }));
  // L13 glowed brighter and brighter
  S(tw(13), shot('meadow', { set(lt, u, t) { const k = clamp(lt / 2.2); catSet({ t, bright: mix(0.4, 1.6, k), blanket: true, blush: true }); blanket.position.y = 6.3; crowdHill(t, { r: 18, a: { wide: true, cheer: k > 0.5 } }); }, cam: u => { const f = CATFACE(); return { p: [f.x + mix(30, 44, u), f.y + 10, f.z + mix(36, 52, u)], l: [f.x - 4, f.y - 3, f.z - 6], fov: 54 }; }, overlay: (ctx, lt, W, H, SC) => { glowFX(clamp(lt / 2.2))(ctx, lt, W, H); pop('BRIGHTER', 0.5, 0.2, -0.06, 0.95, '#ffd23f')(ctx, lt, W, H, SC); } }));
  // L14 floated up into the sky with its blanket
  S(tw(14), shot('summer', { set(lt, u, t) { const k = easeOut(clamp(lt / 2.2)); catSet({ t, bright: 1.6, blanket: true, blush: true, open: true, pos: [HTOP[0], HTOP[1] - 1.5 + k * 80, HTOP[2]] }); blanket.position.y = 6.3; villagers(t, { cx: X0[0], cz: X0[2] - 26, r: 11, face: HTOP, a: { cheer: true, hop: 0.7, happy: true } }); sparkle.update(lt % 1.4, cat.position.toArray()); }, cam: u => ({ p: V(6, 6, 3), l: [HTOP[0], HTOP[1] + mix(12, 70, ease(u)), HTOP[2]], fov: 62 }), overlay: K.all(glowFX(0.8), pop('BYE BYE', 0.5, 0.82, -0.06, 0.95, '#ffffff')) }));
  // L15 summer every day; sunglasses
  S(tw(15), shot('summer', { set(lt, u, t) { catSet({ t, bright: 1.6, blanket: true, blush: true, open: true, pos: [HTOP[0], HTOP[1] + 78, HTOP[2]] }); blanket.position.y = 6.3; villagers(t, { a: { cheer: true, hop: 0.4, happy: true } }); }, cam: u => ({ p: V(mix(-24, -12, u), 40, 10), l: V(0, 12, 6), fov: 56 }), overlay: K.all(glowFX(0.6), pop('SUMMER!', 0.5, 0.2, -0.06, 1.0, '#ffb030')) }));
  S(tw(15, 6), shot('summer', { set(lt, u, t) { catSet({ t, bright: 1.6, blanket: true, open: true, pos: [HTOP[0], HTOP[1] + 78, HTOP[2]] }); blanket.position.y = 6.3; [pip, bear, owl].forEach((c, i) => act(c, t, { pos: V(-3 + i * 3.2, 30 + (i === 1 ? -1 : 0)), rot: 0, shades: lt > 0.3 + i * 0.15, armR: lt < 0.3 + i * 0.15 ? -2.6 : 0, ph: i })); }, cam: u => ({ p: V(0, 40, 4), l: V(0, 30, 3.5), fov: 48 }), overlay: K.all(glowFX(0.5), pop('SUNGLASSES', 0.5, 0.2, 0.06, 0.9, '#141418')) }));
  // L16 CTA
  S(tw(16), shot('summer', { set(lt, u, t) { catSet({ t, bright: 1.6, blanket: true, open: true, pos: [HTOP[0], HTOP[1] + 78, HTOP[2]] }); blanket.position.y = 6.3; act(pip, t, { pos: V(0, 34), rot: 0, talk: PIP(t), wave: true, shades: lt < 0.8, ph: 0 }); villagers(t, { skip: [pip], cx: X0[0], cz: X0[2] + 24, r: 6, a: { cheer: true, hop: 0.4, happy: true } }); }, cam: faceOf(pip, 6.5, 0.8, 0.5, 48), overlay: K.all(glowFX(0.4), K.follow(0.05)) }));

  return K.finalize(['sun', 'cat', 'stretches', 'yawns', 'floats', 'dark', 'night', 'pip', 'tickle', 'feather', 'wake', 'nothing', 'trumpet', 'fish', 'cold', 'belly', 'listened', 'brrrr', 'shivering', 'warm', 'blanket', 'gently', 'purr', 'purrrr', 'brighter', 'sky', 'summer', 'sunglasses', 'follow', 'village'], () => { keep.forEach(o => (o.visible = true)); blanket.position.y = 6.3; all.forEach(c => { c.body.rotation.set(0, 0, 0); c.root.position.set(0, -300, 0); }); catBody.scale.set(1.45, 0.8, 1.05); catHead.rotation.set(0, 0, 0); });
}
