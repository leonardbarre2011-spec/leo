// Episode: "the clock tower runs backwards — everyone gets younger" — they read the clock in the lake's reflection. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, canvasTex, PRESETS, V2, mouthAt, CLOCK_POS, drawClock, clockFace } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.morning = { top: '#3a8ee6', bot: '#ffe8d0', sun: '#fff0d8', sunI: 2.7, hs: '#e8f0ff', hg: '#7c9f5a', hI: 1.25, fog: '#e8e4f0', elev: 0.9, az: 0.5, night: false, exp: 1.07 };
  PRESETS.dusk = { top: '#4a3a8a', bot: '#ffb07a', sun: '#ffd8a8', sunI: 2.2, hs: '#ffd0b0', hg: '#6a5a50', hI: 1.3, fog: '#c89090', elev: 0.6, az: -0.4, night: false, exp: 1.1 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const PM = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.4, clearcoat: 0.4, ...o });

  // ================================================================= clocks
  const CK = CLOCK_POS; // faces +x
  const back = (t, sp = 1) => { const m = ((-t * 40 * sp) % 720 + 720) % 720; return [Math.floor(m / 60), m % 60]; };
  const fwd = (t, sp = 1) => { const m = ((t * 40 * sp) % 720 + 720) % 720; return [Math.floor(m / 60), m % 60]; };
  const realClock = (t, dir = -1, sp = 1) => { const [h, m] = dir < 0 ? back(t, sp) : fwd(t, sp); drawClock(h, m); };
  // mirrored clock (the lake reflection)
  const mirTex = canvasTex(512, 512, () => {});
  const drawMirror = (hh, mm) => { const g = mirTex.userData.g; g.clearRect(0, 0, 512, 512); g.save(); g.translate(512, 0); g.scale(-1, 1); g.fillStyle = '#c9a227'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(256, 256, 226, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); } g.lineCap = 'round'; const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mm / 60 * Math.PI * 2 - Math.PI / 2; g.strokeStyle = '#222'; g.lineWidth = 20; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(ha) * 110, 256 + Math.sin(ha) * 110); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(ma) * 165, 256 + Math.sin(ma) * 165); g.stroke(); g.restore(); mirTex.needsUpdate = true; };
  // lake
  const LK = H(5, 10, 0.14);
  const lake = new THREE.Group(); lake.position.set(...LK); scene.add(lake);
  const water = mesh(new THREE.CircleGeometry(7.5, 48), new THREE.MeshPhysicalMaterial({ color: '#3a8ac8', roughness: 0.05, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.92 }), 0, 0, 0, lake); water.rotation.x = -Math.PI / 2;
  const shore = mesh(new THREE.RingGeometry(7.4, 8.4, 48), M('#c8b88a', { roughness: 1 }), 0, -0.01, 0, lake); shore.rotation.x = -Math.PI / 2;
  const refl = mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ map: mirTex, transparent: true, opacity: 0.8 }), 0, 0.03, 0, lake); refl.rotation.x = -Math.PI / 2; refl.rotation.z = -Math.PI / 2;
  const ripple = (t) => { refl.scale.set(1 + Math.sin(t * 3) * 0.02, 1 + Math.cos(t * 2.6) * 0.02, 1); };
  const both = (t, dir = -1) => { realClock(t, dir); const [h, m] = dir < 0 ? back(t) : fwd(t); drawMirror(h, m); ripple(t); };

  // ================================================================= characters & props
  const teen = V2.makeChar2({ skin: '#f3d2b3', shirt: '#f4eefb', jacket: '#a77fd6', pants: '#7d6aa8', hair: 'long', hairColor: '#8a5a3a', necklace: true, shoes: '#ffffff', sole: '#a77fd6', belt: false, face: 'grin' }); prop(teen.root);
  const board = prop(new THREE.Group()); scene.add(board); mesh(rb(1.3, 0.18, 4.2, 0.09), PM('#ff4d6d'), 0, 0.55, 0, board); mesh(rb(1.32, 0.04, 4.0, 0.02), M('#1b1b1b'), 0, 0.66, 0, board); for (const z of [-1.4, 1.4]) for (const x of [-0.5, 0.5]) mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), PM('#ffd23f'), x, 0.24, z, board).rotation.z = Math.PI / 2;
  const paci = prop(new THREE.Group()); scene.add(paci); mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 16), PM('#7ad7ff'), 0, 0, 0.08, paci); mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), PM('#ff9fc8'), 0, 0, 0, paci).rotation.x = Math.PI / 2;
  const babyfy = (c, s = 0.5) => { c.root.scale.setScalar(s); c.head.scale.setScalar(1.75); };
  const paciOn = (c) => { paci.visible = true; paci.position.copy(wpos(c.head, [0, 0.35, 0.75])); paci.rotation.set(0, c.root.rotation.y, 0); paci.scale.setScalar(c.root.scale.x * 1.8); };
  const gavel = prop(new THREE.Group()); scene.add(gavel); mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), M('#8a5a2b'), 0, 0, 0, gavel); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 12), M('#6a3a1b'), 0, 0.6, 0, gavel).rotation.z = Math.PI / 2;
  const desk = new THREE.Group(); desk.position.set(...H(-6, 4, 0)); scene.add(desk); mesh(rb(5, 3, 2.4, 0.2), PM('#8a5a2b'), 0, 1.5, 0, desk); const dsg = L.board(4, 0.9, (c, w, h) => { c.fillStyle = '#c0392b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAYOR', w / 2, h / 2 + 6); }); desk.add(dsg); dsg.position.set(0, 2, 1.22); keep.push(dsg);
  const DESK = H(-6, 4, 0);
  const keys = prop(new THREE.Group()); scene.add(keys); mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 16), PM('#c8ccd4', { metalness: 0.8 }), 0, 0, 0, keys); mesh(rb(0.18, 0.7, 0.06, 0.03), PM('#c8ccd4', { metalness: 0.8 }), 0, -0.5, 0, keys); mesh(rb(0.5, 0.7, 0.18, 0.1), PM('#1b1b1b'), 0.35, 0.25, 0, keys);
  // cake
  const cake = prop(new THREE.Group()); scene.add(cake); mesh(new THREE.CylinderGeometry(1.6, 1.6, 1.0, 32), PM('#ffd0e8'), 0, 0.5, 0, cake); mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.8, 32), PM('#fff4f8'), 0, 1.4, 0, cake); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.16, 10, 8), PM('#ff70a6'), Math.cos(a) * 1.55, 1.0, Math.sin(a) * 1.55, cake); }
  const candles = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); cake.add(g); const a = i / 6 * Math.PI * 2; g.position.set(Math.cos(a) * 0.8, 1.8, Math.sin(a) * 0.8); mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8), PM(['#3a86ff', '#ffd23f', '#7dff7a'][i % 3]), 0, 0.35, 0, g); g.flame = mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffb020' }), 0, 0.82, 0, g); g.flame.scale.y = 1.6; return g; });
  // kindergarten (x=600,z=-600)
  const KG = [600, 0, -600];
  L.interior(KG[0], KG[2], 22, 18, 9, { doors: false, windows: true, lamps: [[0, 0], [-6, 0], [6, 0]] });
  { const g = new THREE.Group(); g.position.set(KG[0], 0, KG[2]); scene.add(g); const cols = ['#ff4d6d', '#ffd23f', '#3a86ff', '#2ecc71'];
    for (let i = 0; i < 3; i++) mesh(rb(4, 0.25, 2.4, 0.1), PM(cols[i]), -6 + i * 6, 1.6, -1, g);
    for (let i = 0; i < 3; i++) for (const x of [-1.2, 1.2]) { mesh(rb(0.9, 0.15, 0.9, 0.05), PM(cols[(i + 1) % 4]), -6 + i * 6 + x, 0.9, 0.6, g); }
    const cb = L.board(10, 4, (c, w, h) => { c.fillStyle = '#2a4a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5a2b'; c.lineWidth = 30; c.strokeRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 260px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A B C', w / 2, h * 0.38); c.fillStyle = '#ffd23f'; c.font = '700 200px Fredoka'; c.fillText('1 2 3', w / 2, h * 0.75); }, 1024); g.add(cb); cb.position.set(0, 5, -8.8); keep.push(cb); }
  const kids = crowd.slice(0, 5);
  // gear room (x=-600,z=-600)
  const GR = [-600, 0, -600];
  L.interior(GR[0], GR[2], 20, 16, 14, { doors: false, windows: false, lamps: [[0, 0], [-5, 2], [5, 2]] });
  const brass = PM('#c9a227', { metalness: 0.8, roughness: 0.3 });
  const mkGear = (r, n) => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(r, r, 0.6, 32), brass, 0, 0, 0, g).rotation.x = Math.PI / 2; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const tth = mesh(new THREE.BoxGeometry(0.5, 0.6, 0.6), brass, Math.cos(a) * (r + 0.2), Math.sin(a) * (r + 0.2), 0, g); tth.rotation.z = a; } mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.8, 16), PM('#6a4a1a', { metalness: 0.6 }), 0, 0, 0, g).rotation.x = Math.PI / 2; scene.add(g); return g; };
  const gears = [[3, 18, -4, 7, -7.4], [2, 12, 2.6, 4.2, -7.3], [1.6, 10, 5.4, 8.2, -7.2], [2.4, 14, -6.5, 3.6, -7.3]].map(([r, n, x, y, z]) => { const g = mkGear(r, n); g.position.set(GR[0] + x, y, GR[2] + z); g.r = r; return g; });
  const innerTex = canvasTex(512, 512, () => {}); const innerFace = mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ map: innerTex, emissive: '#ffffff', emissiveMap: innerTex, emissiveIntensity: 0.4 }), GR[0] + 3, 8.5, GR[2] + 7.8); innerFace.rotation.y = Math.PI; scene.add(innerFace);
  const drawInner = (t) => { const g = innerTex.userData.g; const [hh, mm] = fwd(t); g.clearRect(0, 0, 512, 512); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#c9a227'; g.lineWidth = 16; g.stroke(); g.fillStyle = '#222'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); } g.lineCap = 'round'; const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2, ma = mm / 60 * Math.PI * 2 - Math.PI / 2; g.strokeStyle = '#222'; g.lineWidth = 20; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(ha) * 110, 256 + Math.sin(ha) * 110); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(ma) * 165, 256 + Math.sin(ma) * 165); g.stroke(); innerTex.needsUpdate = true; };
  const pend = new THREE.Group(); pend.position.set(GR[0] + 3, 12.5, GR[2] + 6.5); scene.add(pend); mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 8), brass, 0, -3.5, 0, pend); mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 24), brass, 0, -7.2, 0, pend).rotation.x = Math.PI / 2;
  const tickRoom = (t) => { gears.forEach((g, i) => (g.rotation.z = (i % 2 ? -1 : 1) * t * 1.2 / g.r)); pend.rotation.z = Math.sin(t * 3) * 0.35; drawInner(t); };

  // folks
  const folk = [...crowd, ...K.extras(5, 4, 'smile')];
  const ring = (i, n) => { const a = i / n * Math.PI * 2; return [LK[0] + Math.cos(a) * 9.4, 0.1, LK[2] + Math.sin(a) * 9.4, a]; };
  const gazers = (t, look = 'down') => folk.forEach((c, i) => { const [x, y, z, a] = ring(i, folk.length); pose(c, { pos: [x, y, z], rot: -a - Math.PI / 2, face: 'smile' }); if (look === 'down') { c.body.rotation.x = 0.35; c.head.rotation.x = 0.45; } else { c.head.rotation.x = -0.4; } });
  const HERO = H(10, 24);
  const TT = (o) => ({ light: 'morning', center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  const room = (C, o) => ({ light: 'warmK', center: C, span: 20, fog: [40, 200], set() {}, ...o });
  const tickPop = (txt, x, y, r, col) => pop(txt, x, y, r, 0.9, col);
  const ageCard = (n, col = '#ffd23f') => (ctx, lt, W, H, SC) => pop(`AGE: ${n}`, 0.5, 0.2, -0.04, 0.9, col)(ctx, lt, W, H, SC);
  const CLK = (d = 12, dy = 0, fov = 46) => (u) => ({ p: [CK[0] + d, CK[1] + dy, CK[2] + 2 - u * 2], l: CK, fov });

  // ================================================================= shots
  // L0
  S(0, TT({ set(lt, u, t) { both(t); pose(hero, { pos: HERO, rot: -0.6, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 3), TT({ set(lt, u, t) { both(t, -1); }, cam: CLK(16, -2, 50), overlay: pop('BACKWARDS', 0.5, 0.2, -0.06, 0.95, '#ff4d6d') }));
  // L1 tick tock x4, younger
  const tt = (k) => TT({ set(lt, u, t) { both(t * 3, -1); }, cam: CLK([15, 13, 11.5, 10][k], [0, 1, -1, 0][k], [46, 42, 40, 38][k]), overlay: tickPop(k % 2 ? 'TOCK' : 'TICK', k % 2 ? 0.7 : 0.3, 0.22 + (k % 2) * 0.06, k % 2 ? 0.12 : -0.12, '#ffffff') });
  S(tw(1), tt(0)); S(tw(1, 1), tt(1)); S(tw(1, 2), tt(2)); S(tw(1, 3), tt(3));
  S(tw(1, 4), TT({ set(lt, u, t) { both(t); folk.slice(0, 6).forEach((c, i) => { pose(c, { pos: H(-8 + i * 4, 16), rot: 0, face: 'grin' }); c.root.scale.setScalar(1 - clamp(lt / 2) * 0.12); }); }, cam: u => ({ p: H(0, 30, 5), l: H(0, 16, 4), fov: 52 }), overlay: pop('-1 DAY', 0.5, 0.2, -0.06, 1.0, '#7dff7a') }));
  // L2 grandma is 17, stole my skateboard
  const skate = (t, z, face = 'grin') => { board.visible = true; board.position.set(...H(-2, z, 0)); board.rotation.set(0, 0, 0); pose(teen, { pos: H(-2, z, 0.75), rot: 0, face }); teen.root.rotation.y = Math.PI / 2 * 0.6; teen.armL.rotation.z = -1.2; teen.armR.rotation.z = 1.2; teen.legL.rotation.x = -0.2; };
  S(tw(2), TT({ set(lt, u, t) { both(t); skate(t, mix(4, 22, u)); }, cam: u => ({ p: H(6, mix(4, 22, u) + 4, 4), l: H(-2, mix(4, 22, u), 3.5), fov: 50 }), overlay: ageCard(17, '#c77dff') }));
  S(tw(2, 4), TT({ set(lt, u, t) { both(t); skate(t, mix(16, 24, u), 'wink'); pose(hero, { pos: H(4, 26), rot: -1.2, face: 'frown' }); K.T(hero, t, 'worried', 'point', 2); }, cam: () => ({ p: H(9, 32, 5), l: H(1, 22, 3.5), fov: 52 }), overlay: pop('MY SKATEBOARD', 0.5, 0.2, 0.06, 0.8, '#ff4d6d') }));
  // L3 mayor is a baby (top hat)
  const babyMayor = (t, face = 'grin') => { pose(mayor, { pos: [DESK[0], 3.05, DESK[2] - 0.3], rot: 0, face }); babyfy(mayor); paciOn(mayor); };
  S(tw(3), TT({ set(lt, u, t) { both(t); babyMayor(t); mayor.armL.rotation.z = -1.4 - Math.sin(t * 6) * 0.3; mayor.armR.rotation.z = 1.4 + Math.sin(t * 6) * 0.3; }, cam: u => ({ p: H(-5, mix(14, 12, u), 5), l: H(-6, 4, 4.4), fov: 48 }), overlay: pop('THE MAYOR', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(3, 5), TT({ set(lt, u, t) { both(t); babyMayor(t); }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 0.5, e.y + 1.2, e.z + 4], l: [e.x, e.y + 0.9, e.z], fov: 44 }; }, overlay: pop('TOP HAT', 0.5, 0.2, 0.06, 0.9, '#ffd23f') }));
  // L4 goo goo, meeting open (gavel)
  S(tw(4), TT({ set(lt, u, t) { both(t); babyMayor(t, 'grin'); paci.visible = false; V2.talker(mayor, t, mouthAt(t), 'happy', 'idle', 4); mayor.armR.rotation.x = -1.5 - Math.abs(Math.sin(t * 8)) * 0.8; gavel.visible = true; gavel.position.copy(wpos(mayor.armR, [0, -2.2, 0.4])); gavel.rotation.set(Math.PI / 2, 0, 0); gavel.scale.setScalar(0.7); folk.slice(0, 5).forEach((c, i) => pose(c, { pos: H(-12 + i * 3, 12), rot: Math.PI, face: 'tired' })); }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 2, e.y + 0.2, e.z + 5], l: [e.x, e.y + 0.4, e.z], fov: 46 }; }, overlay: K.all(pop('GOO GOO', 0.5, 0.2, -0.06, 1.0, '#7ad7ff'), (ctx, lt, W, H, SC) => pop('BONK', 0.5, 0.8, 0.08, 0.8, '#ffffff')(ctx, lt - 1.2, W, H, SC)) }));
  // L5 Gary in kindergarten, proud, 42
  const kinder = (t, face = 'grin') => { kids.forEach((c, i) => { pose(c, { pos: [KG[0] - 6 + (i % 3) * 6 + (i > 2 ? 1.2 : -1.2), 0.1, KG[2] + 0.6], rot: Math.PI, face: 'grin' }); c.root.scale.setScalar(0.55); }); pose(gary, { pos: [KG[0] + 3.6, 0.1, KG[2] + 0.9], rot: Math.PI, face, sit: true }); gary.root.position.y -= 1.1; };
  S(tw(5), room(KG, { set(lt, u, t) { kinder(t); }, cam: u => ({ p: [KG[0] + mix(-2, 2, u), 6, KG[2] - 7], l: [KG[0], 2.5, KG[2] + 1], fov: 54 }), overlay: pop('KINDERGARTEN', 0.5, 0.2, -0.06, 0.8, '#ffd23f') }));
  S(tw(5, 5), room(KG, { set(lt, u, t) { kinder(t, 'grin'); gary.armR.rotation.x = -2.8; V2.talker(gary, t, 0, 'smug', 'idle', 3); gary.armR.rotation.x = -2.8; }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 1, e.y, e.z - 4.6], l: [e.x, e.y - 0.4, e.z], fov: 46 }; }, overlay: pop('SO PROUD', 0.5, 0.2, -0.06, 0.95, '#7dff7a') }));
  S(tw(5, 8), room(KG, { set(lt, u, t) { kinder(t, 'grin'); }, cam: u => ({ p: [KG[0] + 3.6, 3.6, KG[2] - 4], l: [KG[0] + 3.6, 3.2, KG[2] + 1], fov: 50 }), overlay: ageCard(42, '#ff4d6d') }));
  // L6 birthday: blow candle, take one off
  const cakeAt = () => { cake.visible = true; cake.position.set(KG[0], 1.75, KG[2] - 1); cake.scale.setScalar(1); };
  S(tw(6), room(KG, { set(lt, u, t) { cakeAt(); candles.forEach((c, i) => (c.flame.visible = !(lt > 0.6 && i < 6))); kids.forEach((c, i) => { pose(c, { pos: [KG[0] - 3 + i * 1.5, 0.1, KG[2] + 1.8], rot: Math.PI, face: 'grin' }); c.root.scale.setScalar(0.55); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4; }); }, cam: () => ({ p: [KG[0] + 2, 4.5, KG[2] - 5.5], l: [KG[0], 2.5, KG[2] - 1], fov: 46 }), overlay: (ctx, lt, W, H, SC) => pop('FWOOSH', 0.5, 0.2, -0.06, 1.0, '#ffffff')(ctx, lt - 0.5, W, H, SC) }));
  S(tw(6, 8), room(KG, { set(lt, u, t) { cakeAt(); candles.forEach(c => (c.flame.visible = false, c.position.y = 1.8)); const c0 = candles[0]; const k = clamp((lt - 0.2) / 0.6); c0.position.y = 1.8 + k * 2; c0.visible = k < 1; }, cam: () => ({ p: [KG[0] + 2.6, 6.5, KG[2] + 3], l: [KG[0], 2.8, KG[2] - 1], fov: 46 }), overlay: pop('-1 CANDLE', 0.5, 0.2, 0.06, 0.95, '#ffd23f') }));
  // L7 nobody knows why
  S(tw(7), TT({ set(lt, u, t) { both(t); gazers(t, 'up'); folk.forEach(c => (c.head.rotation.y = Math.sin(t * 2) * 0.3)); }, cam: u => ({ p: H(mix(-6, 6, u), 30, 10), l: H(5, 10, 3), fov: 56 }), overlay: pop('WHY?', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  // L8 I climbed: creak x3
  const climb = (t, y) => { pose(hero, { pos: [CK[0] + 3.4, y, CK[2] + 4.2], rot: -Math.PI / 2, face: 'frown' }); hero.armL.rotation.x = -2.6 + Math.sin(t * 10) * 0.5; hero.armR.rotation.x = -2.6 - Math.sin(t * 10) * 0.5; hero.legL.rotation.x = -0.6 * Math.max(0, Math.sin(t * 10)); hero.legR.rotation.x = -0.6 * Math.max(0, -Math.sin(t * 10)); };
  S(tw(8), TT({ set(lt, u, t) { both(t); climb(t, mix(1, 6, u)); }, cam: u => ({ p: [CK[0] + 13, mix(5, 9, u), CK[2] + 9], l: [CK[0] + 3, mix(5, 10, u), CK[2] + 3], fov: 54 }), overlay: pop('EXCEPT ME', 0.5, 0.2, -0.06, 0.85, '#ffffff') }));
  const creak = (k, y0, y1) => TT({ set(lt, u, t) { both(t); climb(t, mix(y0, y1, u)); }, cam: u => ({ p: [CK[0] + [11, 10, 12][k], mix(y0, y1, u) + [3, 1, 4][k], CK[2] + [9, 7, 2][k]], l: [CK[0] + 3, mix(y0, y1, u) + 3.5, CK[2] + 4], fov: 50 }), overlay: pop('CREAK', [0.3, 0.7, 0.5][k], 0.2 + k * 0.05, [-0.15, 0.15, 0][k], 0.9, '#c8a878') });
  S(tw(8, 7), creak(0, 6, 8)); S(tw(8, 8), creak(1, 8, 10)); S(tw(8, 9), creak(2, 10, 12.5));
  // L9 inside: the clock was fine, going the right way
  S(tw(9), room(GR, { set(lt, u, t) { tickRoom(t); pose(hero, { pos: [GR[0] - 2, 0.1, GR[2] + 3], rot: 0.4 + Math.PI, face: 'shock' }); }, cam: u => ({ p: [GR[0] - 6, 4, GR[2] + 6], l: [GR[0] + 1, mix(4, 8, u), GR[2] - 4], fov: 60 }), overlay: pop('INSIDE', 0.5, 0.2, -0.06, 0.9, '#c9a227') }));
  S(tw(9, 6), room(GR, { set(lt, u, t) { tickRoom(t * 2); }, cam: () => ({ p: [GR[0] + 3, 8.5, GR[2] + 1], l: [GR[0] + 3, 8.5, GR[2] + 7.8], fov: 50 }), overlay: K.all(pop('THE RIGHT WAY', 0.5, 0.2, 0.06, 0.85, '#7dff7a'), (ctx, lt, W, H, SC) => { ctx.save(); ctx.strokeStyle = '#7dff7a'; ctx.lineWidth = 12 * SC; ctx.beginPath(); ctx.arc(W / 2, H * 0.55, W * 0.36, -2.2, 0.4); ctx.stroke(); ctx.restore(); }) }));
  // L10 looked down at the town; saw it
  S(tw(10), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); pose(hero, { pos: [CK[0] + 3.4, CK[1] - 2, CK[2] + 4.2], rot: Math.PI / 2, face: 'smile' }); hero.body.rotation.x = 0.3; }, cam: u => ({ p: [CK[0] + 3, CK[1] + 6, CK[2] + 1], l: [LK[0], 0, LK[2]], fov: mix(56, 48, u) }) }));
  S(tw(10, 7), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); }, cam: u => ({ p: [CK[0] + 2, CK[1] + 4, CK[2] + 2], l: [LK[0], 0, LK[2]], fov: mix(36, 26, ease(u)) }), overlay: pop('!!!', 0.5, 0.2, 0, 1.3, '#ff4d6d') }));
  // L11 everyone checks the time in the lake
  S(tw(11), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); }, cam: orbit([LK[0], 1, LK[2]], 16, 9, 0.4, 1.2, 56, 0), overlay: pop('THE LAKE', 0.5, 0.2, -0.06, 0.95, '#3a8ac8') }));
  S(tw(11, 7), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); }, cam: u => ({ p: [LK[0] + 0.5, 6, LK[2] + 1], l: [LK[0], 0, LK[2]], fov: 46 }), overlay: pop('REFLECTION', 0.5, 0.2, 0.06, 0.9, '#9fd8ff') }));
  // L12 for a hundred years, read the clock backwards
  S(tw(12), TT({ light: 'dusk', set(lt, u, t) { both(t * 4); gazers(t, 'down'); }, cam: u => ({ p: H(mix(-10, 10, u), 34, 14), l: [LK[0], 1, LK[2]], fov: 56 }), overlay: K.all((ctx, lt, W, H) => { ctx.fillStyle = 'rgba(120,80,40,0.22)'; ctx.fillRect(0, 0, W, H); }, (ctx, lt, W, H, SC) => pop(`${Math.round(mix(1, 100, clamp(lt / 1.2)))} YEARS`, 0.5, 0.2, 0, 0.9, '#ffd8a8')(ctx, 0.5, W, H, SC)) }));
  // L13 because we believed it, it worked
  S(tw(13), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); folk.forEach((c, i) => c.root.scale.setScalar(1 - Math.sin(t * 2 + i) * 0.04)); }, cam: u => ({ p: [LK[0] - 12, 11, LK[2] + 12], l: [LK[0], 1, LK[2]], fov: 54 }), overlay: (ctx, lt, W, H, SC) => pop('IT WORKED', 0.5, 0.2, -0.06, 0.95, '#c77dff')(ctx, lt - (tw(13, 6) - tw(13)), W, H, SC) }));
  // L14 I shouted: look up!
  S(tw(14), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); const z = mix(-6, 0, clamp(lt / 1.0)); pose(hero, { pos: [LK[0] - 12, 0.1, LK[2] + z], rot: Math.PI / 2, face: 'shock', walk: lt < 1 ? 2.2 : 0, t }); }, cam: u => ({ p: [LK[0] - 20, 6, LK[2] - 6], l: [LK[0] - 12, 3, LK[2]], fov: 54 }), overlay: K.speed }));
  S(tw(14, 5), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); pose(hero, { pos: [LK[0] - 12, 0.1, LK[2]], rot: Math.PI / 2, face: 'open' }); K.T(hero, t, 'shock', 'point', 3); hero.armR.rotation.x = -2.8; }, cam: headCam(hero, 5, 0.6, 0.2, 48), shake: 0.06, overlay: K.all(pop('LOOK UP!', 0.5, 0.2, -0.06, 1.1, '#ffffff'), (ctx, lt, W, H, SC) => pop('REAL CLOCK!', 0.5, 0.3, 0.06, 0.9, '#ffd23f')(ctx, lt - (tw(14, 7) - tw(14, 5)), W, H, SC)) }));
  // L15 baby mayor: nope goo goo
  S(tw(15), TT({ set(lt, u, t) { both(t); pose(mayor, { pos: [LK[0] + 6, 0.1, LK[2] - 9], rot: -Math.PI / 2 - 0.4, face: 'frown' }); babyfy(mayor); V2.talker(mayor, t, mouthAt(t), 'serious', 'idle', 4); mayor.head.rotation.y = Math.sin(t * 9) * 0.5; }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); const yaw = mayor.root.rotation.y; return { p: [e.x + Math.sin(yaw) * 4, e.y + 0.3, e.z + Math.cos(yaw) * 4], l: [e.x, e.y + 0.4, e.z], fov: 46 }; }, overlay: pop('NOPE', 0.5, 0.2, -0.06, 1.1, '#ff4d6d') }));
  // L16 nobody wanted to turn around; being young is fun
  S(tw(16), TT({ set(lt, u, t) { both(t); gazers(t, 'down'); folk.forEach((c, i) => { if (i % 3 === 0) c.root.rotation.y += Math.PI; }); }, cam: u => ({ p: H(mix(6, 9, u), 30, 9), l: [LK[0], 2, LK[2]], fov: 54 }), overlay: pop('NO THANKS', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(16, 5), TT({ set(lt, u, t) { both(t); folk.slice(0, 7).forEach((c, i) => { pose(c, { pos: H(-10 + i * 3.6, 22 + Math.abs(Math.sin(t * 5 + i)) * 0), rot: 0.2, face: 'grin', cheer: true, t: t + i }); c.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 1.2; }); }, cam: u => ({ p: H(0, 34, 4), l: H(0, 22, 4), fov: 56 }), overlay: pop('YOUNG = FUN', 0.5, 0.2, 0.06, 0.9, '#7dff7a') }));
  // L17 started with one person: grandma (teen)
  const teenAt = (t, face = 'smile', look = 'down') => { const [x, y, z, a] = ring(3, 12); pose(teen, { pos: [x - 1, y, z + 1.5], rot: -a - Math.PI / 2, face }); if (look === 'down') { teen.body.rotation.x = 0.35; teen.head.rotation.x = 0.45; } };
  S(tw(17), TT({ set(lt, u, t) { both(t); teenAt(t); pose(hero, { pos: [teen.root.position.x - 3, 0.1, teen.root.position.z - 2], rot: Math.PI / 2, face: 'serious' }); }, cam: u => ({ p: [teen.root.position.x - 6, 5, teen.root.position.z + 9], l: [teen.root.position.x - 1.5, 3.5, teen.root.position.z], fov: 50 }), overlay: (ctx, lt, W, H, SC) => pop('GRANDMA', 0.5, 0.2, -0.06, 0.95, '#c77dff')(ctx, lt - (tw(17, 6) - tw(17)), W, H, SC) }));
  // L18 gently turned her head; she saw the real clock
  S(tw(18), TT({ set(lt, u, t) { both(t); const k = ease(clamp(lt / 1.4)); teenAt(t, k > 0.7 ? 'shock' : 'smile', 'none'); teen.body.rotation.x = 0.35 * (1 - k); teen.head.rotation.x = 0.45 * (1 - k) - 0.45 * k; teen.root.rotation.y += k * 1.6; pose(hero, { pos: [teen.root.position.x - 1.6, 0.1, teen.root.position.z + 1.2], rot: Math.PI / 2 + 0.4, face: 'smile' }); hero.armR.rotation.x = -1.8; hero.armL.rotation.x = -1.8; }, cam: () => { const e = wpos(teen.head, [0, 0, 0]); return { p: [e.x + 2.5, e.y + 0.5, e.z - 4.5], l: [e.x, e.y - 0.2, e.z], fov: 46 }; }, overlay: (ctx, lt, W, H, SC) => pop('GENTLY', 0.5, 0.2, -0.06, 0.9, '#ffffff')(ctx, lt, W, H, SC) }));
  S(tw(18, 5), TT({ set(lt, u, t) { both(t, 1); }, cam: CLK(15, -1, 46), overlay: pop('THE REAL CLOCK', 0.5, 0.2, 0.06, 0.85, '#ffd23f') }));
  // L19 ding dong
  S(tw(19), TT({ set(lt, u, t) { both(t, 1); clockFace.material.emissiveIntensity = 0.15 + Math.max(0, Math.sin(lt * 10)) * 0.6; }, cam: CLK(13, 0, 42), shake: 0.06, overlay: pop('DING', 0.3, 0.22, -0.15, 1.1, '#ffd23f') }));
  S(tw(19, 1), TT({ set(lt, u, t) { both(t, 1); clockFace.material.emissiveIntensity = 0.15 + Math.max(0, Math.sin(lt * 10)) * 0.6; }, cam: CLK(11, 0, 40), shake: 0.06, overlay: pop('DONG', 0.7, 0.28, 0.15, 1.1, '#ffd23f') }));
  // L20 next morning: 18, 30, 72
  const ageShot = (n, who) => TT({ set(lt, u, t) { both(t, 1); const c = who === 'teen' ? teen : grandma; pose(c, { pos: H(-2, 18), rot: 0.3, face: 'smile' }); if (who === 'teen') teen.root.scale.setScalar(n === 18 ? 0.95 : 1.05); V2.talker(c, t, 0, 'happy', 'idle', 5); }, cam: u => { const c = who === 'teen' ? teen : grandma; const e = wpos(c.head, [0, 0, 0]); return { p: [e.x + 2, e.y - 0.3, e.z + 5.5 - u], l: [e.x, e.y - 0.6, e.z], fov: 46 }; }, overlay: K.all(K.flash(0, 0.15), ageCard(n, n === 72 ? '#7dff7a' : '#ffd23f')) });
  S(tw(20), TT({ set(lt, u, t) { both(t, 1); teenAt(t, 'smile', 'none'); }, cam: u => ({ p: H(0, 36, 12), l: H(3, 12, 3), fov: 56 }), overlay: pop('NEXT MORNING', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(20, 5), ageShot(18, 'teen')); S(tw(20, 7), ageShot(30, 'teen')); S(tw(20, 9), ageShot(72, 'grandma'));
  // L21 skateboard back; then car keys
  S(tw(21), TT({ set(lt, u, t) { both(t, 1); pose(grandma, { pos: H(-2, 18), rot: 0.9, face: 'smile' }); pose(hero, { pos: H(1.5, 19.5), rot: -2.2, face: 'grin' }); grandma.armR.rotation.x = -1.4; board.visible = true; const h = wpos(grandma.armR, [0, -2.2, 0.4]); board.position.set(h.x, h.y - 0.6, h.z); board.rotation.set(Math.PI / 2, 0.9, 0); board.scale.setScalar(0.8); }, cam: () => ({ p: H(4, 27, 5), l: H(0, 18.5, 3.5), fov: 50 }), overlay: pop('THANKS!', 0.5, 0.2, -0.06, 0.95, '#7dff7a') }));
  S(tw(21, 6), TT({ set(lt, u, t) { both(t, 1); pose(grandma, { pos: H(-2, 18), rot: 0.9, face: 'smug' }); pose(hero, { pos: H(1.5, 19.5), rot: -2.2, face: 'shock' }); const k = clamp((lt - 0.3) / 0.4); grandma.armR.rotation.x = -1.4 + k * 0.4; hero.armR.rotation.x = -1.3; keys.visible = true; const a = wpos(hero.armR, [0, -2.2, 0.4]), b = wpos(grandma.armR, [0, -2.2, 0.4]); keys.position.set(mix(a.x, b.x, k), mix(a.y, b.y, k) + Math.sin(k * Math.PI) * 0.6, mix(a.z, b.z, k)); keys.rotation.set(0, t * 4, 0.3); }, cam: () => ({ p: H(1, 25, 5.5), l: H(0, 18.8, 4), fov: 44 }), overlay: (ctx, lt, W, H, SC) => pop('MY CAR KEYS?!', 0.5, 0.2, 0.06, 0.85, '#ff4d6d')(ctx, lt - 0.6, W, H, SC) }));
  // L22 CTA with baby Gary
  S(tw(22), TT({ set(lt, u, t) { both(t); pose(hero, { pos: HERO, rot: -0.6, face: 'smile' }); K.T(hero, t, 'smug', 'point', 7); pose(gary, { pos: [HERO[0] - 3.2, 0.1, HERO[2] + 0.5], rot: -0.3, face: 'grin' }); babyfy(gary, mix(1, 0.5, ease(clamp((lt - 1.0) / 0.8)))); if (lt > 1.6) paciOn(gary); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x - 2.5, e.y - 1.2, e.z + 8.5 - u], l: [e.x - 1.6, e.y - 0.6, e.z], fov: 56 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['clock', 'backwards', 'tick', 'tock', 'younger', 'grandma', 'seventeen', 'skateboard', 'mayor', 'baby', 'hat', 'goo', 'gary', 'kindergarten', 'proud', 'candle', 'cake', 'why', 'creak', 'fine', 'right', 'lake', 'reflection', 'hundred', 'believed', 'worked', 'look', 'up', 'real', 'nope', 'young', 'gently', 'ding', 'dong', 'eighteen', 'thirty', 'keys', 'follow'], () => { keep.forEach(o => (o.visible = true)); clockFace.material.emissiveIntensity = 0.15; board.scale.setScalar(1); [gary, hero, grandma, mayor, teen, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); c.head.scale.setScalar(1); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); cake.visible = false; candles.forEach(c => { c.visible = true; c.position.y = 1.8; c.flame.visible = true; }); });
}
