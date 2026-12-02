// Episode: "the ice creams are attacking" — cousins of the keys from Europa; Huss Huss Sahur gets brain freeze; Gary's broccoli saves the town. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, canvasTex, PRESETS, V2, mouthAt, houses, cars } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.frost = { top: '#3a6aa8', bot: '#cfe6ff', sun: '#e8f4ff', sunI: 2.0, hs: '#d8ecff', hg: '#7a9ab0', hI: 1.3, fog: '#b8d4f0', elev: 0.9, az: 0.4, night: false, exp: 1.08 };
  PRESETS.space = { top: '#000006', bot: '#0a0a24', sun: '#fff4e0', sunI: 2.2, hs: '#8a9ad0', hg: '#0a0a14', hI: 0.8, fog: '#000008', elev: 0.6, az: 0.8, night: true, exp: 1.2 };
  PRESETS.holy = { top: '#4a5a90', bot: '#ffe8a8', sun: '#fff0c0', sunI: 2.6, hs: '#ffe8c0', hg: '#6a7a80', hI: 1.4, fog: '#d8c8a8', elev: 1.0, az: 0.3, night: false, exp: 1.12 };
  PRESETS.sunnyE = { top: '#2f86e6', bot: '#dff2ff', sun: '#fff4dc', sunI: 3.0, hs: '#e4f2ff', hg: '#7c9f5a', hI: 1.25, fog: '#d8ecff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const pin = (lt, a = 0, d = 0.25) => { const k = clamp((lt - a) / d); return k <= 0 ? 0 : Math.sin(k * Math.PI / 2) * (1 + 0.3 * Math.sin(k * Math.PI)); };

  // ================================================================= flying ice cream monsters
  const SCOL = ['#ff9fc8', '#9ff0c8', '#8a5a3a', '#fff0b0', '#c8a8ff', '#9fd8ff'];
  const mkIce = (i) => { const g = prop(new THREE.Group()); scene.add(g); const c = mesh(new THREE.ConeGeometry(0.6, 1.6, 14), M('#e0a860', { roughness: 0.8 }), 0, 0.8, 0, g); c.rotation.x = Math.PI; mesh(new THREE.SphereGeometry(0.7, 16, 12), M(SCOL[i % 6], { roughness: 0.5, emissive: SCOL[i % 6], emissiveIntensity: 0.15 }), 0, 1.85, 0, g); mesh(new THREE.SphereGeometry(0.16, 10, 8), M('#e63946'), 0, 2.6, 0, g);
    for (const x of [-0.24, 0.24]) { mesh(new THREE.SphereGeometry(0.19, 10, 8), M('#ffffff', { emissive: '#bfe9ff', emissiveIntensity: 0.6 }), x, 2.0, 0.55, g); mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#1b1b1b'), x, 2.0, 0.72, g); const b = mesh(new THREE.BoxGeometry(0.3, 0.06, 0.05), M('#1b1b1b'), x, 2.25, 0.66, g); b.rotation.z = x < 0 ? -0.5 : 0.5; }
    g.mouth = mesh(new THREE.SphereGeometry(0.2, 12, 8), M('#3a0a14'), 0, 1.65, 0.6, g); g.mouth.scale.set(1.2, 0.6, 0.4); return g; };
  const ices = Array.from({ length: 26 }, (_, i) => mkIce(i));
  const iceAt = (g, p, t, i = 0, s = 2.4, face = null) => { g.visible = true; g.position.set(...p); g.scale.setScalar(s); g.rotation.set(Math.sin(t * 3 + i) * 0.15, face ?? Math.sin(t + i) * 0.5, Math.sin(t * 4 + i) * 0.15); g.mouth.scale.y = 0.3 + Math.abs(Math.sin(t * 12 + i)) * 0.9; };
  const swarm = (t, c, spread = 22, n = 26, s = 2.4, faceY = null) => ices.slice(0, n).forEach((g, i) => { const a = i * 2.39 + t * 0.6, r = 4 + (i % 5) * spread / 5; iceAt(g, [c[0] + Math.cos(a) * r, c[1] + (i % 4) * 3 + Math.sin(t * 2 + i) * 1.2, c[2] + Math.sin(a) * r * 0.6], t, i, s, faceY); });
  const sparkle = L.burst(40, '#dff4ff', 0.2, 6, 5, 4, 0.9, true);
  const chunks = L.burst(30, '#ff9fc8', 0.35, 9, 8, 18, 0.8);
  const chunks2 = L.burst(30, '#9ff0c8', 0.35, 9, 8, 18, 0.8);
  // the cousin key (from last year)
  const key = prop(new THREE.Group()); scene.add(key); { const gold = M('#d8a83a', { metalness: 0.6, roughness: 0.35 }); mesh(new THREE.TorusGeometry(0.9, 0.3, 10, 24), gold, 0, 2.2, 0, key); mesh(new THREE.BoxGeometry(0.4, 2.4, 0.3), gold, 0, 0.3, 0, key); for (const y of [-0.5, -0.1]) mesh(new THREE.BoxGeometry(0.7, 0.25, 0.3), gold, 0.45, y, 0, key); for (const x of [-0.3, 0.3]) { mesh(new THREE.SphereGeometry(0.17, 8, 6), M('#ffffff'), x, 2.3, 0.3, key); mesh(new THREE.SphereGeometry(0.08, 6, 6), M('#1b1b1b'), x, 2.3, 0.44, key); } }
  // ice blocks
  const iceMat = new THREE.MeshStandardMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.1, emissive: '#7ad7ff', emissiveIntensity: 0.25, depthWrite: false });
  const blocks = Array.from({ length: 6 }, () => { const b = prop(mesh(new THREE.BoxGeometry(1, 1, 1), iceMat, 0, 0, 0)); scene.add(b); return b; });
  const freeze = (i, p, s, k = 1) => { const b = blocks[i]; if (k <= 0.01) return; b.visible = true; b.position.set(p[0], p[1] + s[1] / 2 * k, p[2]); b.scale.set(s[0], s[1] * k, s[2]); };

  // ================================================================= space set (x = -1200, y = 300)
  const SP = [-1200, 300, 0];
  const jup = new THREE.Group(); jup.position.set(SP[0] + 60, SP[1] + 20, SP[2] - 260); scene.add(jup);
  mesh(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g, w, h) => { const cols = ['#d8a878', '#f0d8b0', '#b8784a', '#e8c898', '#c88858', '#f4e0c0']; for (let y = 0; y < h; y += 16) { g.fillStyle = cols[(y / 16) % cols.length]; g.fillRect(0, y, w, 16); } g.fillStyle = '#b8483a'; g.beginPath(); g.ellipse(340, 170, 40, 18, 0, 0, 7); g.fill(); }), roughness: 0.9, fog: false }), 0, 0, 0, jup);
  const EU = [SP[0] - 10, SP[1], SP[2] - 40];
  const europa = mesh(new THREE.SphereGeometry(14, 40, 28), new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#eef6ff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8603a'; g.lineWidth = 3; const r = rand(9); for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } }), roughness: 0.6, emissive: '#c8e4ff', emissiveIntensity: 0.15, fog: false }), ...EU); scene.add(europa);
  { const n = 700, pos = new Float32Array(n * 3), r = rand(31); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, b = (r() - 0.5) * Math.PI; pos[i * 3] = SP[0] + Math.cos(a) * Math.cos(b) * 600; pos[i * 3 + 1] = SP[1] + Math.sin(b) * 600; pos[i * 3 + 2] = SP[2] + Math.sin(a) * Math.cos(b) * 600; } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, fog: false }))); }
  const space = (o) => ({ light: 'space', center: SP, span: 60, fog: [2000, 4000], set() {}, ...o });

  // ================================================================= Huss Huss Sahur
  const huss = prop(new THREE.Group()); scene.add(huss);
  { const wood = M('#c8955a', { roughness: 0.7 }), blue = M('#2a6fdb', { roughness: 0.5 }); mesh(new THREE.CylinderGeometry(1.4, 1.5, 7, 24), wood, 0, 4.2, 0, huss); for (const x of [-0.7, 0.7]) mesh(rb(1.0, 0.7, 1.6, 0.3), blue, x, 0.35, 0.2, huss); for (const x of [-0.6, 0.6]) mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.2, 8), wood, x, 0.9, 0, huss);
    mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.8, 24), blue, 0, 8.0, 0, huss); const brim = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 20, 1, false, -Math.PI / 2, Math.PI), blue, 0, 7.65, 0.9, huss);
    for (const x of [-0.5, 0.5]) { mesh(new THREE.SphereGeometry(0.32, 12, 10), M('#ffffff'), x, 6.6, 1.3, huss); mesh(new THREE.SphereGeometry(0.15, 8, 6), M('#1b1b1b'), x, 6.6, 1.58, huss); }
    huss.mouth = mesh(new THREE.SphereGeometry(0.4, 12, 8), M('#3a1a0a'), 0, 5.7, 1.35, huss); huss.mouth.scale.set(1.3, 0.5, 0.4);
    const chain = mesh(new THREE.TorusGeometry(1.55, 0.12, 8, 30), M('#ffd23f', { metalness: 0.8, roughness: 0.2 }), 0, 4.9, 0, huss); chain.rotation.x = Math.PI / 2 - 0.25;
    const pend = L.board(1.6, 0.8, (c, w, h) => { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5a00'; c.font = '700 200px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HUSS', w / 2, h / 2 + 10); }); huss.add(pend); pend.position.set(0, 3.9, 1.55); keep.push(pend);
    huss.armR = new THREE.Group(); huss.armR.position.set(1.5, 5, 0); huss.add(huss.armR); mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.6, 8), wood, 0, -1.3, 0, huss.armR);
    const bat = new THREE.Group(); bat.position.set(0, -2.6, 0); huss.armR.add(bat); mesh(new THREE.CylinderGeometry(0.35, 0.18, 4.2, 12), M('#a8703a'), 0, 0, 2.0, bat).rotation.x = Math.PI / 2; huss.bat = bat;
    huss.armL = new THREE.Group(); huss.armL.position.set(-1.5, 5, 0); huss.add(huss.armL); mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.6, 8), wood, 0, -1.3, 0, huss.armL); }
  const hussAt = (p, rot = 0, t = 0, s = 1.4, swing = 0) => { huss.visible = true; huss.position.set(...p); huss.rotation.set(0, rot, 0); huss.scale.setScalar(s); huss.armR.rotation.set(-0.6 - swing * 1.8, 0, 0.2); huss.armL.rotation.set(0, 0, -0.3 - Math.sin(t * 3) * 0.1); huss.mouth.scale.y = 0.3 + Math.abs(Math.sin(t * 10)) * 0.8; };
  const beam = prop(mesh(new THREE.CylinderGeometry(6, 9, 80, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4c0', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false }), 0, 0, 0)); scene.add(beam);

  // ================================================================= bakery, broccoli, kitchen
  for (const k of ['R-56']) if (houses[k]) houses[k].visible = false;
  const BK = H(17, -16, 0);
  { const b = new THREE.Group(); b.position.set(...BK); b.rotation.y = -Math.PI / 2; scene.add(b); mesh(rb(8, 6, 7, 0.2), M('#f4d6a0'), 0, 3, 0, b); mesh(new THREE.ConeGeometry(6.2, 2.4, 4), M('#c0504d'), 0, 7.2, 0, b).rotation.y = Math.PI / 4; const s = L.board(5, 1.2, (c, w, h) => { c.fillStyle = '#c0504d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAKERY', w / 2, h / 2 + 4); }); b.add(s); s.position.set(0, 5.2, 3.55); keep.push(s); mesh(rb(2, 3, 0.3, 0.1), M('#7a4a2a'), 0, 1.5, 3.5, b); }
  const mkBroc = (stat = false) => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.2, 10), M(stat ? '#9ad07a' : '#9ad07a'), 0, 0.6, 0, g); const r = rand(4); for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.45 + r() * 0.2, 10, 8), M('#2e8b3a', { roughness: 0.9, emissive: '#1a5a20', emissiveIntensity: 0.15 }), (r() - 0.5) * 1.2, 1.5 + r() * 0.6, (r() - 0.5) * 1.0, g); for (const x of [-0.25, 0.25]) { mesh(new THREE.SphereGeometry(0.17, 10, 8), M('#ffffff'), x, 1.75, 0.62, g); mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#1b1b1b'), x, 1.75, 0.72, g); const b = mesh(new THREE.BoxGeometry(0.34, 0.07, 0.06), M('#1b1b1b'), x, 2.0, 0.72, g); b.rotation.z = x < 0 ? -0.4 : 0.4; } return g; };
  const broc = mkBroc(); const statue = mkBroc(true);
  const glowB = L.burst(30, '#9dff9a', 0.2, 4, 4, 2, 1.0, true);
  const KI = [600, 0, -600];
  L.interior(KI[0], KI[2], 20, 16, 8, { doors: false, windows: true, lamps: [[0, 0], [-5, 0], [5, 0]] });
  { const g = new THREE.Group(); g.position.set(KI[0], 0, KI[2] - 6); scene.add(g); mesh(rb(12, 3.2, 2.4, 0.2), M('#f4f2ec'), 0, 1.6, 0, g); mesh(rb(3.4, 3.6, 2.6, 0.2), M('#3a3a44'), 4, 1.8, 0, g); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 16), M('#ff7a3a', { emissive: '#ff5a1a', emissiveIntensity: 0.8 }), 3.2 + (i % 2) * 1.6, 3.65, -0.5 + Math.floor(i / 2) * 1.0, g); mesh(new THREE.CylinderGeometry(0.9, 0.8, 1.0, 16), M('#c0504d'), 3.2, 4.2, -0.5, g); }
  const steam = L.burst(20, '#ffffff', 0.3, 1, 3, -1, 1.4);

  // people
  const folk = [...crowd, ...K.extras(4, 2, 'shock')];
  const flee = (t) => folk.forEach((c, i) => { const dir = i % 2 ? 1 : -1; const z = ((t * 5 * dir + i * 7) % 40 + 40) % 40 - 8; pose(c, { pos: H(-12 + (i % 6) * 5, z), rot: dir > 0 ? 0 : Math.PI, face: 'shock', walk: 2.4, t: t + i }); c.armL.rotation.z = -2.6 - Math.sin(t * 16 + i) * 0.3; c.armR.rotation.z = 2.6 + Math.sin(t * 16 + i) * 0.3; });
  const cheer = (t) => folk.forEach((c, i) => { pose(c, { pos: H(-12 + (i % 6) * 5, 2 + Math.floor(i / 6) * 6), rot: Math.PI + Math.sin(i) * 0.3, face: 'grin' }); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.6; });
  const HERO = H(6, 22);
  const CAR = cars && cars[1] ? cars[1].position.toArray() : [-4.5, 0, -12];
  const MAY = H(-6, 4);
  const sky = H(0, 0, 18);
  const chant = (txt, col = '#ff9fc8') => (ctx, lt, W, H, SC) => { const r = rand(Math.floor(lt * 6) + 2); for (let i = 0; i < 3; i++) pop(txt, 0.25 + r() * 0.5, 0.18 + i * 0.1 + r() * 0.04, (r() - 0.5) * 0.4, 0.6 + r() * 0.3, col)(ctx, (lt * 1.0 + i * 0.27) % 0.9, W, H, SC); };
  const shiver = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(160,210,255,0.16)'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(200,235,255,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };

  // ================================================================= shots
  const st = (light, o) => ({ light, center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  const kitc = (o) => ({ light: 'warmK', center: KI, span: 20, fog: [40, 200], set() {}, ...o });
  // L0 attack
  S(0, st('frost', { set(lt, u, t) { flee(t); swarm(t, sky); pose(hero, { pos: HERO, rot: 0.2, face: 'shock' }); K.T(hero, t, 'shock', 'flail' in {} ? 'idle' : 'both', 1); hero.root.rotation.z = Math.sin(t * 20) * 0.02; }, cam: faceCam(hero, 5, 0.4, 52, 0.8), overlay: shiver }));
  S(tw(0, 3), st('frost', { set(lt, u, t) { flee(t); swarm(t, sky); }, cam: u => ({ p: H(mix(-10, 4, u), 46, 26), l: H(0, 0, 12), fov: 60 }), overlay: pop('ATTACK!', 0.5, 0.2, -0.06, 1.0, '#ff4d6d') }));
  // L1 chant
  S(tw(1), st('frost', { set(lt, u, t) { swarm(t, H(0, 8, 14), 10, 14, 2.6, 0); }, cam: u => ({ p: H(0, 26, mix(16, 18, u)), l: H(0, 8, 16), fov: 52 }), overlay: chant('SCOOP!') }));
  S(tw(1, 3), st('frost', { set(lt, u, t) { swarm(t, H(0, 8, 14), 10, 14, 2.6, 0); }, cam: () => { const p = ices[2].position; return { p: [p.x + 1, p.y + 3, p.z + 9], l: [p.x, p.y + 4.5, p.z], fov: 44 }; }, overlay: chant('O GELATO!', '#9ff0c8') }));
  // L2 cousins of the keys, from Europa
  S(tw(2), st('frost', { set(lt, u, t) { const c = H(4, 18, 6); iceAt(ices[0], [c[0] - 2.5, c[1], c[2]], t, 0, 2.2, 0); key.visible = true; key.position.set(c[0] + 2.5, c[1] + 1 + Math.sin(t * 3) * 0.2, c[2]); key.scale.setScalar(1.8); key.rotation.set(0, 0, Math.sin(t * 2) * 0.15); }, cam: () => ({ p: H(4, 34, 9), l: H(4, 18, 8), fov: 50 }), overlay: K.card(['COUSINS', 'ice cream + key'], '#ffffff', '#1b1b1b', 0.2, 600) }));
  S(tw(2, 7), space({ set(lt, u, t) { europa.rotation.y = t * 0.1; }, cam: u => ({ p: [EU[0] + 30, EU[1] + 12, EU[2] + mix(110, 85, u)], l: [EU[0] + 15, EU[1] + 8, EU[2] - 20], fov: 54 }), overlay: pop('EUROPA', 0.5, 0.2, -0.06, 1.0, '#9fd8ff') }));
  S(tw(2, 12), space({ set(lt, u, t) { europa.rotation.y = t * 0.1; swarm(t, [EU[0], EU[1] + 16, EU[2] + 10], 14, 14, 1.6); }, cam: u => ({ p: [EU[0] + 10, EU[1] + 14, EU[2] + mix(50, 40, u)], l: [EU[0], EU[1] + 8, EU[2]], fov: 52 }), overlay: pop('MOON OF JUPITER', 0.5, 0.2, 0.06, 0.8, '#ffd8a8') }));
  // L3 last year the keys lost -> revenge
  S(tw(3), st('frost', { set(lt, u, t) { key.visible = true; const k = clamp(lt / 1.0); key.position.set(...H(2, 14, 8 - k * 7.4)); key.rotation.set(0, 0, k * 1.5); key.scale.setScalar(1.8); }, cam: () => ({ p: H(5, 24, 4), l: H(2, 14, 3), fov: 48 }), overlay: K.all((ctx, lt, W, H) => { ctx.fillStyle = 'rgba(80,60,40,0.25)'; ctx.fillRect(0, 0, W, H); }, pop('LAST YEAR', 0.5, 0.2, -0.06, 0.9, '#d8a83a')) }));
  S(tw(3, 5), space({ set(lt, u, t) { const k = clamp(lt / 2); swarm(t, [EU[0] + 30 * k, EU[1] + 16 + k * 10, EU[2] + 20 + k * 80], 14, 20, 1.6, Math.PI); }, cam: u => ({ p: [EU[0] + 30, EU[1] + 30, EU[2] + 140], l: [EU[0] + 15, EU[1] + 20, EU[2] + 50], fov: 56 }), overlay: pop('REVENGE', 0.5, 0.2, 0.06, 1.1, '#ff4d6d') }));
  // L4 everything turns to ice: cars, bakery, mayor
  S(tw(4), st('frost', { set(lt, u, t) { swarm(t, H(-4, 26, 8), 8, 8, 2.2); freeze(0, [CAR[0], 0, CAR[2]], [4.6, 4.4, 8], clamp((lt - 0.3) / 0.4)); }, cam: () => ({ p: [CAR[0] + 9, 6, CAR[2] + 10], l: [CAR[0], 2, CAR[2]], fov: 52 }), overlay: (ctx, lt, W, H, SC) => pop('THE CARS', 0.5, 0.2, -0.06, 0.9, '#bfe9ff')(ctx, lt - 0.3, W, H, SC) }));
  S(tw(4, 8), st('frost', { set(lt, u, t) { swarm(t, [BK[0] - 6, 8, BK[2]], 6, 8, 2.2); freeze(1, [BK[0], 0, BK[2]], [9, 10.5, 10], clamp((lt - 0.1) / 0.4)); }, cam: () => ({ p: [BK[0] - 18, 6, BK[2] + 10], l: [BK[0], 4, BK[2]], fov: 52 }), overlay: pop('THE BAKERY', 0.5, 0.2, 0.06, 0.9, '#bfe9ff') }));
  S(tw(4, 10), st('frost', { set(lt, u, t) { pose(mayor, { pos: MAY, rot: 0.2, face: 'shock' }); mayor.armL.rotation.z = -2.4; mayor.armR.rotation.z = 2.4; freeze(2, MAY, [4, 9.5, 3], clamp((lt - 0.15) / 0.35)); }, cam: headCam(mayor, 7, 1, -0.5, 52), overlay: pop('THE MAYOR', 0.5, 0.2, -0.06, 0.95, '#bfe9ff') }));
  // L5 brrr brrr scoop
  S(tw(5), st('frost', { set(lt, u, t) { swarm(t, H(0, 10, 12), 9, 12, 2.6, 0); }, cam: u => ({ p: H(mix(-3, 3, u), 22, 14), l: H(0, 10, 15), fov: 50 }), shake: 0.05, overlay: K.all(shiver, chant('BRRR!', '#9fd8ff')) }));
  S(tw(5, 3), st('frost', { set(lt, u, t) { swarm(t, H(0, 10, 12), 9, 12, 2.6, 0); }, cam: () => { const p = ices[5].position; return { p: [p.x - 1, p.y + 3, p.z + 8], l: [p.x, p.y + 4.5, p.z], fov: 44 }; }, overlay: chant('SCOOP!') }));
  // L6 grandma's kitchen
  S(tw(6), st('frost', { set(lt, u, t) { swarm(t, H(0, 0, 18), 14, 10); const z = mix(30, 18, u); pose(hero, { pos: H(-6, z), rot: Math.PI, face: 'shock', walk: 2.4, t }); }, cam: u => ({ p: H(-6, mix(30, 18, u) + 9, 5), l: H(-6, mix(30, 18, u) - 4, 4), fov: 56 }), overlay: K.all(K.speed, pop('RUN!', 0.5, 0.2, -0.06, 1.0, '#ffffff')) }));
  S(tw(6, 8), kitc({ set(lt, u, t) { pose(grandma, { pos: [KI[0] + 1, 0.1, KI[2] - 3.5], rot: 0.3, face: 'smug' }); V2.talker(grandma, t, 0, 'smug', 'idle', 4); pose(hero, { pos: [KI[0] - 3, 0.1, KI[2] + 2], rot: 2.4, face: 'tired' }); steam.update(lt % 1.4, [KI[0] + 3.2, 4.8, KI[2] - 6.5]); }, cam: cam([KI[0] - 6, 6, KI[2] + 9], [KI[0] - 5, 6, KI[2] + 8], [KI[0], 4, KI[2] - 2], 54), overlay: pop("GRANDMA'S KITCHEN", 0.5, 0.2, -0.06, 0.75, '#ffb070') }));
  // L7 you know what to do
  S(tw(7), kitc({ set(lt, u, t) { pose(grandma, { pos: [KI[0] + 1, 0.1, KI[2] - 3.5], rot: 0.3, face: 'smug' }); V2.talker(grandma, t, mouthAt(t), 'serious', lt > 0.8 ? 'point' : 'idle', 4); }, cam: headCam(grandma, 4.8, 0.6, 0.3, 46), overlay: (ctx, lt, W, H, SC) => pop('YOU KNOW...', 0.5, 0.2, -0.06, 0.9, '#ffffff')(ctx, lt - 0.8, W, H, SC) }));
  // L8 huss huss huss
  S(tw(8), kitc({ set(lt, u, t) { pose(hero, { pos: [KI[0] - 3, 0.1, KI[2] + 2], rot: 0.3, face: 'serious' }); K.T(hero, t, 'serious', 'hush', 5); }, cam: headCam(hero, 4.6, -0.4, 0.3, 46), overlay: K.vignette('rgba(40,20,10,0.5)') }));
  const hussPop = (x, y, rot, col) => pop('HUSS', x, y, rot, 1.1, col);
  S(tw(8, 7), kitc({ set(lt, u, t) { pose(hero, { pos: [KI[0] - 3, 0.1, KI[2] + 2], rot: 0.3, face: 'serious' }); K.T(hero, t, 'serious', 'hush', 5); }, cam: headCam(hero, 3.8, 0.4, 0.2, 42), overlay: hussPop(0.3, 0.22, -0.15, '#ffd23f') }));
  S(tw(8, 8), kitc({ set(lt, u, t) { pose(hero, { pos: [KI[0] - 3, 0.1, KI[2] + 2], rot: 0.3, face: 'serious' }); K.T(hero, t, 'serious', 'hush', 5); }, cam: headCam(hero, 3.2, -0.6, 0.2, 40), overlay: hussPop(0.7, 0.28, 0.15, '#ffd23f') }));
  S(tw(8, 9), kitc({ set(lt, u, t) { pose(hero, { pos: [KI[0] - 3, 0.1, KI[2] + 2], rot: 0.3, face: 'serious' }); K.T(hero, t, 'serious', 'hush', 5); }, cam: headCam(hero, 3.4, 0, 0.1, 40), overlay: K.all(hussPop(0.5, 0.2, 0, '#ffffff'), K.flash(0.3, 0.3, '255,240,160')) }));
  // L9 ground shook, clouds opened, he came down
  S(tw(9), st('holy', { set(lt, u, t) { swarm(t, sky, 22, 20); }, cam: u => ({ p: H(0, 30, 4), l: H(0, 0, 8), fov: 60 }), shake: 0.3, overlay: pop('SHAKE', 0.5, 0.2, -0.08, 1.0, '#ffffff') }));
  S(tw(9, 3), st('holy', { set(lt, u, t) { swarm(t, H(0, -10, 24), 26, 20); beam.visible = true; beam.position.set(...H(0, 8, 40)); beam.scale.set(clamp(lt / 0.6), 1, clamp(lt / 0.6)); }, cam: u => ({ p: H(0, 30, 2), l: H(0, 4, 40), fov: 64 }), overlay: pop('LIGHT', 0.5, 0.82, 0.06, 0.9, '#fff4c0') }));
  S(tw(9, 6), st('holy', { set(lt, u, t) { beam.visible = true; beam.position.set(...H(0, 8, 40)); hussAt(H(0, 8, mix(40, 0.1, easeOut(clamp(lt / 1.2)))), 0, t); huss.rotation.y = lt * 2; }, cam: u => ({ p: H(0, 30, 4), l: H(0, 8, mix(30, 6, ease(u))), fov: 58 }) }));
  // L10 huss huss sahur!
  S(tw(10), st('holy', { set(lt, u, t) { hussAt(H(0, 8), 0, t, 1.4, 0); huss.armR.rotation.x = -2.6; sparkle.update(lt % 0.9, H(0, 8, 10)); }, cam: u => ({ p: H(2, 16, 2), l: H(0, 8, 8), fov: mix(56, 48, u) }), overlay: pop('HUSS HUSS SAHUR', 0.5, 0.2, -0.06, 0.75, '#ffd23f') }));
  // L11 smashed them, bonk x3
  S(tw(11), st('frost', { set(lt, u, t) { hussAt(H(0, 8), lt * 6, t, 1.4, Math.abs(Math.sin(lt * 8))); swarm(t, H(0, 8, 8), 10, 14, 2.4); }, cam: orbit(H(0, 8, 6), 20, 9, 1.0, 1.8, 56, 6) }));
  const bonk = (i, col, ang, burst) => st('frost', { set(lt, u, t) { const sw = clamp(lt / 0.25); hussAt(H(0, 8), ang, t, 1.4, Math.sin(sw * Math.PI)); const p = H(Math.sin(ang) * 7, 8 + Math.cos(ang) * 7, 7); if (lt < 0.2) iceAt(ices[i], p, t, i, 2.4); else burst.update(lt - 0.2, [p[0], p[1] + 4, p[2]]); }, cam: () => ({ p: H(Math.sin(ang + 1.2) * 12, 8 + Math.cos(ang + 1.2) * 12, 9), l: H(Math.sin(ang) * 3.5, 8 + Math.cos(ang) * 3.5, 7), fov: 50 }), shake: 0.12, overlay: pop('BONK!', 0.5, 0.2, (ang % 1) - 0.5, 1.2, col) });
  S(tw(11, 6), bonk(3, '#ff9fc8', 0.3, chunks));
  S(tw(11, 7), bonk(4, '#9ff0c8', 2.2, chunks2));
  S(tw(11, 8), bonk(6, '#ffd23f', 4.1, chunks));
  // L12 ice cream is cold
  S(tw(12), st('frost', { set(lt, u, t) { hussAt(H(0, 8), 0.4, t, 1.4, 0.4); }, cam: () => { const p = huss.bat.getWorldPosition(new THREE.Vector3()); return { p: [p.x + 3, p.y + 2, p.z + 6], l: p.toArray(), fov: 46 }; }, overlay: K.all(shiver, pop('COLD', 0.5, 0.2, -0.06, 1.0, '#9fd8ff')) }));
  S(tw(12, 5), st('frost', { set(lt, u, t) { hussAt(H(0, 8), 0.2, t, 1.4, 0); huss.position.x += Math.sin(t * 40) * 0.12; }, cam: u => ({ p: H(2, 20, 10), l: H(0, 8, 8.5), fov: 50 }), overlay: K.all(shiver, pop('VERY COLD', 0.5, 0.2, 0.06, 0.95, '#9fd8ff')) }));
  // L13 brain freeze
  S(tw(13), st('frost', { set(lt, u, t) { hussAt(H(0, 8), 0, t, 1.4, 0); huss.armL.rotation.set(-2.8, 0, -0.4); huss.armR.rotation.set(-2.8, 0, 0.4); huss.position.x += Math.sin(t * 50) * 0.1; }, cam: u => ({ p: H(1, 18, 9), l: H(0, 8, 9), fov: 46 }), shake: 0.1, overlay: K.all(shiver, pop('BRAIN FREEZE', 0.5, 0.2, -0.06, 0.85, '#7ad7ff')) }));
  // L14 frozen solid; out of heroes
  S(tw(14), st('frost', { set(lt, u, t) { hussAt(H(0, 8), 0, 0, 1.4, 0); huss.armL.rotation.set(-2.8, 0, -0.4); huss.armR.rotation.set(-2.8, 0, 0.4); freeze(3, H(0, 8), [6, 14, 6], clamp(lt / 0.5)); swarm(t, H(0, 8, 12), 14, 14, 2.4); }, cam: orbit(H(0, 8, 6), 18, 8, 1.2, 1.7, 56, 6), overlay: pop('FROZEN', 0.5, 0.2, -0.06, 1.0, '#bfe9ff') }));
  S(tw(14, 6), st('frost', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'sad' }); K.T(hero, t, 'worried', 'shrug', 6); }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6), overlay: K.all(shiver, pop('NO MORE HEROES', 0.5, 0.2, 0.06, 0.8, '#ffffff')) }));
  // L15 Gary walks out of the bakery holding broccoli
  const garyBroc = (t, z, walk = 1) => { pose(gary, { pos: [BK[0] - 5 - z, 0.1, BK[2] + 0.5], rot: -Math.PI / 2, face: 'serious', walk: walk ? 0.8 : 0, t }); gary.armR.rotation.x = -2.6; const h = wpos(gary.armR, [0, -2.2, 0.3]); broc.visible = true; broc.position.set(h.x, h.y - 0.2, h.z); broc.rotation.set(0, -Math.PI / 2, 0); broc.scale.setScalar(1.3); glowB.update(t % 1, [h.x, h.y + 1.6, h.z]); };
  S(tw(15), st('sunnyE', { set(lt, u, t) { freeze(1, [BK[0], 0, BK[2]], [9, 10.5, 10], 1 - clamp(lt / 0.3) * 0); garyBroc(t * 0.6, mix(0, 4, u)); }, cam: u => ({ p: [BK[0] - 16, 2.2, BK[2] + 3], l: [BK[0] - 6, 4, BK[2]], fov: 52 }), overlay: pop('GARY?!', 0.5, 0.2, -0.06, 1.0, '#7dff7a') }));
  S(tw(15, 7), st('sunnyE', { set(lt, u, t) { garyBroc(t * 0.6, 4, 0); }, cam: u => { const p = broc.position; return { p: [p.x - 4, p.y + 2, p.z + 0.5], l: [p.x, p.y + 1.6, p.z], fov: mix(48, 40, u) }; }, overlay: pop('BROCCOLI', 0.5, 0.2, 0.06, 1.0, '#2e8b3a') }));
  // L16 ew vegetable, scoop scoop nope
  S(tw(16), st('frost', { set(lt, u, t) { ices.slice(0, 12).forEach((g, i) => { iceAt(g, H(-8 + (i % 4) * 5, 8 + Math.floor(i / 4) * 3, 8 + (i % 3) * 2), t * 2, i, 2.4, Math.PI / 2); g.position.x -= lt * 2; g.mouth.scale.set(1.6, 1.2, 0.4); }); }, cam: u => ({ p: H(14, 12, 10), l: H(0, 10, 11), fov: 52 }), shake: 0.06, overlay: K.all(pop('EW!', 0.3, 0.22, -0.15, 1.1, '#9dff9a'), (ctx, lt, W, H, SC) => pop('NOPE!', 0.7, 0.3, 0.15, 1.1, '#ff4d6d')(ctx, lt - 0.8, W, H, SC)) }));
  // L17 flew back to Europa
  S(tw(17), st('sunnyE', { set(lt, u, t) { const k = easeOut(clamp(lt / 1.4)); swarm(t * 2, H(0, 0, 14 + k * 70), 14 * (1 - k * 0.6), 20, 2.4); }, cam: u => ({ p: H(0, 30, 3), l: H(0, 0, mix(14, 60, u)), fov: 62 }), overlay: pop('AAAAH', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(17, 5), space({ set(lt, u, t) { europa.rotation.y = t * 0.1; const k = clamp(lt / 1.4); swarm(t * 2, [EU[0] + 40 * (1 - k), EU[1] + 20 + 30 * (1 - k), EU[2] + 18 + 80 * (1 - k)], 10, 20, 1.6, Math.PI); }, cam: u => ({ p: [EU[0] + 30, EU[1] + 30, EU[2] + 140], l: [EU[0] + 10, EU[1] + 15, EU[2] + 30], fov: 56 }), overlay: pop('BACK TO EUROPA', 0.5, 0.2, 0.06, 0.8, '#9fd8ff') }));
  // L18 Gary saved the town
  S(tw(18), st('sunnyE', { set(lt, u, t) { cheer(t); pose(gary, { pos: H(0, -4), rot: 0, face: 'grin' }); gary.armR.rotation.z = 2.8; const h = wpos(gary.armR, [0, -2.2, 0.3]); broc.visible = true; broc.position.set(h.x, h.y - 0.4, h.z); broc.scale.setScalar(1.3); }, cam: cam(H(-2, 1.5, 7.5), H(-1.5, 1, 7.5), H(0, -4, 5.5), 54), overlay: pop('HERO', 0.5, 0.2, -0.06, 1.0, '#ffd23f') }));
  // L19 statue made of broccoli
  S(tw(19), st('sunnyE', { set(lt, u, t) { cheer(t); statue.visible = true; statue.position.set(...H(0, -6, 0)); statue.scale.setScalar(5); statue.rotation.set(0, 0, 0); }, cam: u => ({ p: H(0, mix(16, 22, u), mix(6, 9, u)), l: H(0, -6, 8), fov: 56 }), overlay: (ctx, lt, W, H, SC) => pop('MADE OF BROCCOLI', 0.5, 0.2, -0.06, 0.8, '#2e8b3a')(ctx, lt - (tw(19, 5) - tw(19)), W, H, SC) }));
  // L20 CTA
  S(tw(20), st('sunnyE', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'smug', 'point', 7); const k = clamp((lt - 1.0) / 0.4); if (k > 0) iceAt(ices[0], [HERO[0] + 4, 4 + (1 - k) * 4, HERO[2] - 2], t, 0, 1.6, -0.6); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x + 0.8, e.y + 0.8, e.z], fov: 56 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['ice', 'creams', 'attacking', 'cousins', 'keys', 'europa', 'jupiter', 'revenge', 'ice.', 'cars', 'bakery', 'mayor', 'kitchen', 'huss', 'huss.', 'shook', 'opened', 'sahur', 'bonk', 'cold', 'freeze', 'frozen', 'gary', 'broccoli', 'nope', 'statue', 'follow'], () => { keep.forEach(o => (o.visible = true)); [gary, hero, grandma, mayor, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }); });
}
