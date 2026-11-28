// Episode: "hypergamy doesn't exist" — money is worthless, sandwiches are everything (fast cut)
import { lib } from '../common.js';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, mayor, gary, crowd, sweat, mesh, rb, M, scene, prop, makeChar, makeCar, glow, houses, updConfetti } = A;
  const L = lib(A);
  mayor.masks.forEach(m => (m.visible = false));
  A.ROOM.children.forEach(c => { if (c.isGroup && Math.abs(c.position.z) > 3) c.visible = false; });
  const cam = (a, b, l, fov = 50, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 38) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.62, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y, e.z], fov }; };
  const sweatOn = (c, lt) => sweat.forEach((s, i) => { const k = (lt * 1.4 + i * 0.5) % 1; s.visible = true; const p = new THREE.Vector3(); c.head.getWorldPosition(p); s.position.set(p.x + (i ? 0.8 : -0.8), p.y + 1.25 - k * 0.6, p.z + 0.6); s.material.opacity = 1 - k; });
  const board = (w, h, bg, lines, px = 512) => L.board(w, h, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([txt, size, col, y]) => { g.font = `700 ${size}px Fredoka`; g.fillStyle = col; g.fillText(txt, cw / 2, ch * y); }); }, px);

  // ---------------------------------------------------------------- cast
  const ch = (o) => { const c = makeChar(o); prop(c.root); return c; };
  const girl = (shirt, hair, skin, pants = '#3d405b', bow = '#ff4d6d') => {
    const c = ch({ shirt, pants, skin, hair, face: 'smile', shoes: '#fff' });
    mesh(rb(1.36, 1.7, 0.32, 0.12), M(hair), 0, 0.45, -0.56, c.head);
    for (const sx of [-1, 1]) mesh(rb(0.22, 1.25, 1.1, 0.08), M(hair), sx * 0.66, 0.55, -0.12, c.head);
    mesh(rb(0.7, 0.4, 0.25, 0.1), M(bow), 0.35, 1.45, 0.1, c.head);
    return c;
  };
  const g1 = girl('#ff70a6', '#5a3a22', '#ffdbac'), g2 = girl('#ffd166', '#1b1b1b', '#c68a5a', '#264653', '#06d6a0'), g3 = girl('#4cc9f0', '#e6c35c', '#f1c27d', '#6d597a', '#ffffff');
  const girls = [g1, g2, g3];
  const rich = ch({ shirt: '#1c1c1c', pants: '#1c1c1c', tie: '#f5c518', skin: '#f1c27d', hair: '#1a1a1a', sunglasses: true, face: 'tired', shoes: '#111' });
  const bill = ch({ shirt: '#f4f4f4', pants: '#f4f4f4', tie: '#e10600', skin: '#e8b48a', hair: '#c9a227', sunglasses: true, face: 'smile', shoes: '#c9a227' });
  mesh(new THREE.TorusGeometry(0.75, 0.1, 8, 24), M('#f5c518', { metalness: 0.8, roughness: 0.25 }), 0, 3.7, 0.45, bill.body).rotation.x = 1.3;
  const veil = prop(mesh(rb(1.6, 2.6, 0.12, 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }), 0, 0.2, -0.75, g1.head));
  const chefHats = [rich, mayor, crowd[0]].map(c => { const h = prop(new THREE.Group()); h.position.set(0, 1.4, 0); c.head.add(h); mesh(new THREE.CylinderGeometry(0.62, 0.6, 1.0, 16), M('#ffffff'), 0, 0.5, 0, h); mesh(new THREE.SphereGeometry(0.85, 16, 10), M('#ffffff'), 0, 1.2, 0, h); return h; });

  // ---------------------------------------------------------------- props
  const goldMat = new THREE.MeshStandardMaterial({ color: '#f5c518', metalness: 0.85, roughness: 0.22, emissive: '#6b4f00', emissiveIntensity: 0.35 });
  const goldCar = makeCar(0, 0, 0, '#f5c518'); prop(goldCar); goldCar.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === 'f5c518') o.material = goldMat; });
  const goldGlow = [0, 1, 2].map(() => { const g = glow('#fff6b0', 2.2, 0.9); prop(g); scene.add(g); return g; });
  const sparkle = (lt, base) => goldGlow.forEach((g, i) => { g.visible = true; const k = (lt * 1.6 + i / 3) % 1; g.position.set(base[0] + [-1, 1, 0.3][i] * 1.2, base[1] + 1.5 + i * 0.6, base[2] + [1.5, -0.5, 2.2][i]); g.scale.setScalar(Math.sin(k * Math.PI) * 2.6); });
  const washCar = makeCar(0, 0, 0, '#3498db'); prop(washCar);

  const CW = [0, 0, 95];
  const wash = prop(new THREE.Group()); wash.position.set(...CW); scene.add(wash);
  for (const [x, z] of [[-6, -5], [6, -5], [-6, 5], [6, 5]]) mesh(rb(0.8, 8, 0.8, 0.1), M('#e9eef2'), x, 4, z, wash);
  mesh(rb(14, 1, 12, 0.2), M('#4cc9f0'), 0, 8.4, 0, wash);
  mesh(new THREE.BoxGeometry(12, 0.2, 10), M('#7a8794', { roughness: 0.3 }), 0, 0.1, 0, wash).castShadow = false;
  const washSign = board(9, 2.4, '#ffffff', [['CAR WASH', 120, '#1d4ed8', 0.55]]);
  const sponge = prop(mesh(rb(0.9, 0.5, 0.7, 0.15), M('#ffd166'), 0, -2.0, 0.3, gary.armR));
  const bubbles = L.burst(60, '#eaf7ff', 0.35, 4, 6, 4, 1.2, true);
  const bubbles2 = L.burst(50, '#eaf7ff', 0.3, 4, 5, 4, 1.2, true);

  const ringBoxes = girls.map(c => { const g = prop(new THREE.Group()); g.position.set(0, -2.0, 0.5); c.armR.add(g); mesh(rb(0.6, 0.45, 0.6, 0.08), M('#c0392b'), 0, 0, 0, g); const lid = mesh(rb(0.6, 0.12, 0.6, 0.05), M('#a52a1f'), 0, 0.28, -0.25, g); lid.rotation.x = -1.2; mesh(new THREE.OctahedronGeometry(0.18), new THREE.MeshStandardMaterial({ color: '#bff4ff', emissive: '#6fe3ff', emissiveIntensity: 0.8 }), 0, 0.35, 0, g); return g; });
  const kneel = (c, pos, rot, face = 'grin') => { pose(c, { pos: [pos[0], pos[1] - 0.95, pos[2]], rot, face }); c.legL.rotation.x = -1.5; c.legR.rotation.x = 0.15; c.armR.rotation.x = -1.45; };

  const diamond = prop(new THREE.Group()); scene.add(diamond);
  mesh(new THREE.OctahedronGeometry(1.1), new THREE.MeshStandardMaterial({ color: '#c9f6ff', emissive: '#5fdcff', emissiveIntensity: 0.6, metalness: 0.3, roughness: 0.05 }), 0, 0, 0, diamond).scale.y = 1.3;
  { const gl = glow('#a8f0ff', 4.5, 0.9); diamond.add(gl); }
  const sandwich = L.sandwich(); scene.add(sandwich);
  const bigSand = L.sandwich(); scene.add(bigSand);
  const sandGlow = glow('#fff1a8', 12, 0.8); prop(sandGlow); scene.add(sandGlow);
  const pedestal = prop(new THREE.Group()); scene.add(pedestal);
  mesh(new THREE.CylinderGeometry(1.8, 2.2, 3.2, 20), M('#f2efe6'), 0, 1.6, 0, pedestal); mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 20), M('#d4af37', { metalness: 0.6 }), 0, 3.3, 0, pedestal);

  const pbj = prop(new THREE.Group()); scene.add(pbj);
  mesh(rb(1.3, 0.22, 1.3, 0.05), M('#fff3d6'), 0, 0, 0, pbj); mesh(rb(1.32, 0.1, 1.32, 0.03), M('#c98b4a'), 0, 0.15, 0, pbj); mesh(rb(1.32, 0.1, 1.32, 0.03), M('#7b2d8b', { emissive: '#3a0a45', emissiveIntensity: 0.3 }), 0, 0.25, 0, pbj); mesh(rb(1.3, 0.22, 1.3, 0.05), M('#fff3d6'), 0, 0.4, 0, pbj);
  { const gl = glow('#fff3c0', 4, 0.9); gl.position.y = 0.2; pbj.add(gl); }
  const money = L.burst(70, '#4caf50', 0.28, 5, 1, 9, 1.4);

  const singleSign = board(6, 3, '#10172a', [['DAYS SINGLE', 60, '#ffffff', 0.3], ['4,017', 150, '#ff4d6d', 0.68]]);
  const xSign = L.board(7, 4, (g, w, h) => { g.fillStyle = '#fff6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2b2b'; g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HYPERGAMY', w / 2, h / 2); g.strokeStyle = '#e10600'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 40); g.lineTo(w - 60, h - 40); g.moveTo(w - 60, 40); g.lineTo(60, h - 40); g.stroke(); });
  const qSign = board(4, 2, '#1d3557', [['THE ONLY', 64, '#ffffff', 0.3], ['THING THAT MATTERS', 46, '#ffe14d', 0.72]]);
  const bankSign = board(6, 2.2, '#2b3a55', [['BANK', 130, '#ffffff', 0.55]]);
  const closed = L.board(6, 3, (g, w, h) => { g.fillStyle = '#c9a36b'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a5a2b'; g.fillRect(0, h * 0.4, w, h * 0.22); g.save(); g.translate(w / 2, h / 2); g.rotate(-0.18); g.fillStyle = '#e10600'; g.fillRect(-w * 0.45, -60, w * 0.9, 120); g.fillStyle = '#fff'; g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CLOSED', 0, 6); g.restore(); });
  const bakeries = [0, 1, 2, 3].map(i => board(6, 2.2, '#ffd6e0', [['BAKERY', 110, '#b5179e', 0.4], [['#1', '#2', '#3', '#4'][i] + '  ·  SANDWICHES', 40, '#6b2d5c', 0.8]]));
  const welcome = board(8, 3.4, '#2f9e44', [['WELCOME TO TOWN', 70, '#ffffff', 0.35], ['pop. 400', 60, '#ffe14d', 0.72]]);
  const posts = [0, 1].map(() => { const p = prop(mesh(new THREE.BoxGeometry(0.4, 5, 0.4), M('#6b4226'), 0, 0, 0)); scene.add(p); return p; });
  const suitcase = prop(mesh(rb(2.2, 1.6, 0.7, 0.15), goldMat, 0, -2.3, 0.3, bill.armL));
  const phones = girls.map(c => prop(mesh(rb(0.5, 0.85, 0.12, 0.05), M('#111'), 0, -1.95, 0.45, c.armR)));
  const cookBoard = board(6, 2.4, '#ffffff', [['COOKING 101', 90, '#e63946', 0.4], ['for rich guys', 50, '#555555', 0.78]]);
  const counter = prop(new THREE.Group()); scene.add(counter);
  mesh(rb(13, 2.8, 2.4, 0.1), M('#ffffff'), 0, 1.4, 0, counter); mesh(new THREE.BoxGeometry(13.1, 0.25, 2.5), M('#9aa3ad'), 0, 2.9, 0, counter);
  const pans = [-4, 0, 4].map(x => { const p = new THREE.Group(); p.position.set(x, 3.15, 0.3); counter.add(p); mesh(new THREE.CylinderGeometry(0.9, 0.75, 0.3, 18), M('#222'), 0, 0, 0, p); mesh(new THREE.BoxGeometry(1.4, 0.12, 0.2), M('#222'), 1.4, 0.05, 0, p); return p; });
  const fire = L.burst(60, '#ff7b00', 0.35, 2.5, 9, 4, 0.9, true);
  const fire2 = L.burst(40, '#ffd000', 0.25, 2, 8, 4, 0.8, true);

  // jet
  const jet = prop(new THREE.Group()); scene.add(jet);
  { const w = M('#f4f6fa', { roughness: 0.3 }); const b = mesh(new THREE.CylinderGeometry(1.7, 1.7, 18, 20), w, 0, 0, 0, jet); b.rotation.x = Math.PI / 2;
    const n = mesh(new THREE.SphereGeometry(1.7, 20, 14), w, 0, 0, 9, jet); n.scale.z = 1.8; mesh(new THREE.ConeGeometry(1.7, 4, 20), w, 0, 0, -11, jet).rotation.x = -Math.PI / 2;
    mesh(rb(22, 0.4, 4, 0.15), w, 0, -0.6, 0, jet); mesh(rb(8, 0.3, 2.2, 0.1), w, 0, 0.4, -10, jet);
    const fin = mesh(rb(0.35, 4, 3, 0.1), M('#d4af37', { metalness: 0.6 }), 0, 2.6, -10.5, jet); fin.rotation.x = -0.4;
    mesh(new THREE.BoxGeometry(0.1, 0.5, 13), M('#d4af37', { metalness: 0.6 }), 1.7, 0, 0, jet); mesh(new THREE.BoxGeometry(0.1, 0.5, 13), M('#d4af37', { metalness: 0.6 }), -1.7, 0, 0, jet);
    for (let k = 0; k < 7; k++) for (const sx of [-1, 1]) mesh(rb(0.1, 0.5, 0.7, 0.05), M('#1d2b3a'), sx * 1.68, 0.6, 6 - k * 2, jet);
    mesh(rb(2.2, 0.8, 1.6, 0.3), M('#1d2b3a'), 0, 0.9, 11.6, jet);
    for (const [x, z] of [[0, 7], [-3, -1], [3, -1]]) { mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), M('#555'), x, -2.1, z, jet); const wh = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 12), M('#1e1e1e'), x, -2.8, z, jet); wh.rotation.z = Math.PI / 2; } }
  const sparks = L.burst(50, '#ffd000', 0.2, 10, 4, 14, 0.6, true);
  const dust = L.burst(60, '#e8dcc6', 0.6, 9, 3, 6, 1.0);

  // wedding
  const arch = prop(new THREE.Group()); scene.add(arch);
  { const a = mesh(new THREE.TorusGeometry(4.2, 0.35, 10, 30, Math.PI), M('#ffffff'), 0, 0, 0, arch); const r = rand(3); for (let k = 0; k < 16; k++) { const ang = k / 15 * Math.PI; mesh(new THREE.SphereGeometry(0.42, 10, 8), M(['#ff70a6', '#ffd166', '#ffffff'][k % 3]), Math.cos(ang) * 4.2, Math.sin(ang) * 4.2, 0.2, arch); } for (const x of [-4.2, 4.2]) mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 10), M('#fff'), x, 0, 0, arch); }

  // ---------------------------------------------------------------- scenes
  const GW = [3.6, 0.1, CW[2] + 0.5];
  const washScene = (t, lt, gface = 'grin', scrub = true) => {
    washSign.visible = true; washSign.position.set(CW[0], 10.2, CW[2] + 6.2);
    washCar.visible = true; washCar.position.set(CW[0] - 0.3, 0.2, CW[2]); washCar.rotation.set(0, 0, 0);
    pose(gary, { pos: GW, rot: -Math.PI / 2, face: gface }); sponge.visible = true;
    if (scrub) { gary.armR.rotation.x = -1.3 + Math.sin(t * 9) * 0.35; gary.armR.rotation.z = 0.2; }
    bubbles.update((lt * 0.9) % 1.2, [CW[0] + 1.6, 2.4, CW[2]]); bubbles2.update((lt * 0.9 + 0.6) % 1.2, [CW[0] - 0.6, 2.8, CW[2] - 1.2]);
  };
  const proposals = (t) => { gary.root.rotation.y = 0.35; [[-1.4, 3.6], [1.2, 4.4], [3.6, 3.2]].forEach(([dx, dz], i) => { const x = GW[0] + dx, z = GW[2] + dz; kneel(girls[i], [x, 0.1, z], Math.atan2(GW[0] - x, GW[2] - z)); ringBoxes[i].visible = true; }); };
  const RICH = [12.5, 0.1, -20];
  const mansion = (t, lt, face = 'tired') => { goldCar.visible = true; goldCar.position.set(13.5, 0, -27); goldCar.rotation.set(0, 0.3, 0); pose(rich, { pos: RICH, rot: -Math.PI / 2 - 0.4, face }); };
  const SQ = [0, 0, -8];
  const square = (t, lt) => { pedestal.visible = true; pedestal.position.set(...SQ); bigSand.visible = true; bigSand.scale.setScalar(3.4); bigSand.position.set(SQ[0], 4.2 + Math.sin(t * 2) * 0.2, SQ[2]); bigSand.rotation.set(0.15, t * 1.2, 0); sandGlow.visible = true; sandGlow.position.set(SQ[0], 5.2, SQ[2]); sandGlow.material.opacity = 0.6 + Math.sin(t * 5) * 0.15; };
  const ring = (t, face = 'grin', n = 8) => crowd.slice(0, n).forEach((c, i) => { const a = (i / n) * Math.PI * 1.4 + Math.PI * 0.3; pose(c, { pos: [SQ[0] + Math.cos(a) * 8, 0.1, SQ[2] + Math.sin(a) * 8], rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face }); });
  const kitchen = (t) => { counter.visible = true; counter.position.set(400, 0, -1.5); cookBoard.visible = true; cookBoard.position.set(400, 7.5, -7.6); [rich, mayor, crowd[0]].forEach((c, i) => { pose(c, { pos: [396 + i * 4, 0, -4.2], rot: 0, face: i === 0 ? 'shock' : 'tired' }); c.armL.rotation.x = -1.1; c.armR.rotation.x = -1.1 + Math.sin(t * 8 + i) * 0.2; chefHats[i].visible = true; }); };
  const JETZ = (lt) => { const k = clamp(lt / 0.85); return [0, mix(26, 3.3, easeOut(k)), mix(-140, -10, easeOut(k))]; };

  // ================================================================= L0  hypergamy doesn't exist
  S(0, { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'shock', false); proposals(t); sponge.visible = false; },
    cam: cam([GW[0] + 6, 10, GW[2] + 14], [GW[0] + 5, 9, GW[2] + 12], [GW[0] + 0.8, 2.6, GW[2] + 2.2], 50) });
  S(tw(0, 3), { light: 'day', center: [12, 0, -22], span: 30, set(lt, u, t) { mansion(t, lt); }, cam: headCam(rich, 4.4, 0.6, 0.1, 38) });
  S(tw(0, 4), { light: 'day', center: [0, 0, 0], span: 20, set(lt) { xSign.visible = true; xSign.position.set(0, 5, 0); }, cam: cam([0, 5, 10], [0, 5, 8.6], [0, 5, 0], 45), flash: true });
  // ================================================================= L1  nobody cares about money
  const G3P = [[4.5, 0.3, 14], [6, 0.3, 17], [4.2, 0.3, 20]];
  const ignore = (t, lt) => girls.forEach((c, i) => { pose(c, { pos: G3P[i], rot: -Math.PI / 2 + 0.3 * (i - 1), face: 'tired', headPitch: 0.35 }); c.armR.rotation.x = -1.15; phones[i].visible = true; });
  S(tw(1), { light: 'day', center: [3, 0, 17], span: 25, set(lt, u, t) {
      ignore(t, lt); pose(rich, { pos: [-2, 0.1, 17], rot: Math.PI / 2, face: 'grin', armsUp: 2.6 }); money.update((lt * 0.9) % 1.4, [2.5, 9, 17]);
    }, cam: cam([-8, 6.5, 8], [-7.5, 6, 9], [3, 4.2, 17], 50) });
  S(tw(1, 4), { light: 'day', center: [3, 0, 17], span: 25, set(lt, u, t) { ignore(t, lt); g2.setFace('tired'); money.update((lt * 0.9 + 0.5) % 1.4, [6, 9, 17]); }, cam: headCam(g2, 4.0, 0.5, 0.3, 40) });
  // ================================================================= L2  richest guy, solid gold car
  S(tw(2), { light: 'day', center: [12, 0, -22], span: 30, set(lt, u, t) { mansion(t, lt, 'smile'); houses['R-24'].visible = true; },
    cam: cam([1, 4, -12], [2, 4.4, -13], [14, 3.5, -23], 48) });
  S(tw(2, 5), { light: 'day', center: [4, 0, 0], span: 40, set(lt, u, t) {
      goldCar.visible = true; const z = -4 + u * 7; goldCar.position.set(4.5, 0, z); goldCar.rotation.set(0, 0, 0); sparkle(lt, [4.5, 0, z]);
    }, cam: () => ({ p: [-4, 2.6, 9], l: [4.5, 1.6, 0], fov: 50 }) });
  S(tw(2, 8), { light: 'day', center: [4, 0, 0], span: 30, set(lt, u, t) { goldCar.visible = true; goldCar.position.set(4.5, 0, 0); goldCar.rotation.set(0, 0, 0); sparkle(lt, [4.5, 0, 0]); },
    cam: cam([-0.5, 1.6, 6.5], [0.2, 1.7, 5.6], [4.5, 1.6, 0.5], 42), flash: true });
  // ================================================================= L3  single for eleven years
  const lonely = (t, lt, face = 'sad') => { mansion(t, lt, face); singleSign.visible = true; singleSign.position.set(15.0, 7.6, -24); singleSign.rotation.y = -Math.PI / 2; };
  S(tw(3), { light: 'day', center: [12, 0, -22], span: 30, set(lt, u, t) { lonely(t, lt); rich.head.rotation.x = 0.3; }, cam: cam([3, 4.2, -15], [4, 4.4, -16], [13.5, 5.2, -22], 50) });
  S(tw(3, 4), { light: 'day', center: [12, 0, -22], span: 30, set(lt, u, t) { lonely(t, lt); }, cam: cam([5, 7.4, -23.6], [6, 7.4, -23.7], [15.0, 7.6, -24], 40), dramatic: true });
  // ================================================================= L4  Gary at the car wash
  S(tw(4), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt); }, cam: cam([CW[0] + 12, 6, CW[2] + 18], [CW[0] + 9, 6, CW[2] + 15], [CW[0] + 1, 3, CW[2]], 50) });
  S(tw(4, 1), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt); }, cam: headCam(gary, 4.4, -0.8, 0.2, 40) });
  S(tw(4, 5), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt); }, cam: cam([CW[0] + 2, 9, CW[2] + 16], [CW[0] + 1.5, 9.4, CW[2] + 14], [CW[0], 9.6, CW[2] + 6], 45), flash: true });
  // ================================================================= L5  three proposals this week
  S(tw(5), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'shock', false); proposals(t); },
    cam: cam([GW[0] - 8, 3.5, GW[2] + 10], [GW[0] - 7, 3.6, GW[2] + 9], [GW[0] + 0.5, 2.8, GW[2] + 2.5], 50) });
  S(tw(5, 3), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'shock', false); proposals(t); },
    cam: () => { const e = new THREE.Vector3(); ringBoxes[1].getWorldPosition(e); const d = new THREE.Vector3(GW[0] - e.x, 0, GW[2] - e.z).normalize(); return { p: [e.x + d.x * 2.8 + 0.4, e.y + 1.0, e.z + d.z * 2.8], l: [e.x, e.y + 0.2, e.z], fov: 42 }; }, flash: true });
  S(tw(5, 5), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'shock', false); proposals(t); sweatOn(gary, lt); }, cam: headCam(gary, 3.6, 0, 0, 36), dramatic: true });
  // ================================================================= L6/7  the only thing that matters: your sandwich
  S(tw(6), { light: 'day', center: SQ, span: 30, set(lt, u, t) { square(t, lt); ring(t, 'smile'); bigSand.visible = false; sandGlow.visible = false; qSign.visible = true; qSign.position.set(SQ[0], 5.6, SQ[2]); },
    cam: cam([0, 12, 16], [0, 10, 12], [0, 3, -8], 52) });
  S(tw(6, 2), { light: 'day', center: SQ, span: 30, set(lt, u, t) { square(t, lt); bigSand.visible = false; sandGlow.visible = false; qSign.visible = true; qSign.position.set(SQ[0], 5.6, SQ[2]); },
    cam: cam([0, 5.6, 1], [0, 5.6, -0.5], [0, 5.6, -8], 45), dramatic: true });
  S(tw(7), { light: 'day', center: SQ, span: 30, set(lt, u, t) { square(t, lt); ring(t, 'grin'); }, cam: cam([6, 6, 6], [4, 6.5, 3.5], [0, 4.6, -8], 50), flash: true });
  S(tw(7, 3), { light: 'day', center: SQ, span: 30, set(lt, u, t) { square(t, lt); }, cam: cam([0, 5.6, -1.5], [0, 5.4, -2.5], [0, 4.6, -8], 42), dramatic: true });
  // ================================================================= L8  mayor + diamond
  const MY = [-1.5, 0.1, 30], G1 = [1.8, 0.1, 30];
  const diamondIn = (c) => { diamond.visible = true; const e = new THREE.Vector3(); c.armR.updateWorldMatrix(true, true); c.armR.localToWorld(e.set(0, -2.3, 0.3)); diamond.position.set(e.x, e.y + 0.6, e.z); diamond.rotation.y += 0.05; diamond.scale.setScalar(0.55); };
  S(tw(8), { light: 'day', center: [0, 0, 30], span: 25, set(lt, u, t) { pose(mayor, { pos: [mix(-6, MY[0], easeOut(u)), 0.1, 30], rot: Math.PI / 2, face: 'grin', walk: 1.6, t }); pose(g1, { pos: G1, rot: -Math.PI / 2, face: 'smile' }); },
    cam: cam([0, 4.5, 41], [0.2, 4.6, 39], [0, 4, 30], 48) });
  S(tw(8, 4), { light: 'day', center: [0, 0, 30], span: 25, set(lt, u, t) { kneel(mayor, MY, Math.PI / 2, 'grin'); pose(g1, { pos: G1, rot: -Math.PI / 2, face: 'tired' }); diamondIn(mayor); },
    cam: cam([0.2, 4, 38], [0.3, 4.2, 36.5], [0.3, 3.4, 30], 46) });
  S(tw(8, 9), { light: 'day', center: [0, 0, 30], span: 25, set(lt, u, t) { kneel(mayor, MY, Math.PI / 2, 'grin'); pose(g1, { pos: G1, rot: -Math.PI / 2, face: 'tired' }); diamondIn(mayor); },
    cam: () => ({ p: [diamond.position.x - 0.3, diamond.position.y + 0.5, diamond.position.z + 4], l: diamond.position.toArray(), fov: 38 }), flash: true });
  // ================================================================= L9  traded it for a ham sandwich
  S(tw(9), { light: 'day', center: [3, 0, 30], span: 25, set(lt, u, t) {
      pose(g1, { pos: G1, rot: Math.PI / 2, face: 'grin' }); pose(gary, { pos: [5.6, 0.1, 30], rot: -Math.PI / 2, face: 'grin' }); g1.armR.rotation.x = -1.4; gary.armR.rotation.x = -1.4;
      const k = easeOut(clamp(lt / 0.6)); diamond.visible = true; diamond.scale.setScalar(0.5); diamond.position.set(mix(2.9, 4.5, k), 3.1, 30.9); sandwich.visible = true; sandwich.scale.setScalar(1); sandwich.position.set(mix(4.5, 2.9, k), 2.6, 29.1);
      kneel(mayor, MY, Math.PI / 2, 'shock');
    }, cam: cam([3.5, 4.2, 39], [3.6, 4.3, 37.5], [3.6, 3.3, 30], 46) });
  S(tw(9, 5), { light: 'day', center: [3, 0, 30], span: 25, set(lt, u, t) {
      pose(g1, { pos: G1, rot: 0.2, face: 'grin', armsUp: 1.2 }); sandwich.visible = true; sandwich.scale.setScalar(1.2); sandwich.position.set(G1[0] + 0.2, 3.6, G1[2] + 1.3); sandwich.rotation.set(0.3, t, 0);
    }, cam: headCam(g1, 4.6, 0.4, -0.3, 42), flash: true });
  S(tw(9, 6) + 0.35, { light: 'day', center: [0, 0, 30], span: 25, set(lt, u, t) { kneel(mayor, MY, Math.PI / 2 + 0.6, 'shock'); diamond.visible = false; sweatOn(mayor, lt); }, cam: headCam(mayor, 4, 0.4, 0, 38), dramatic: true });
  // ================================================================= L10  cooking classes
  S(tw(10), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { kitchen(t); }, cam: cam([400, 6.5, 7], [400, 6.2, 5.5], [400, 4.2, -3], 55) });
  S(tw(10, 4), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { kitchen(t); fire.update((lt * 1.2) % 0.9, [396, 3.3, -1.2]); fire2.update((lt * 1.2 + 0.4) % 0.8, [396, 3.3, -1.2]); },
    cam: cam([398.8, 4.6, 2.2], [398.3, 4.6, 1.7], [396.2, 4.2, -3.5], 46), shake: 0.15, flash: true });
  // ================================================================= L11  bank closed / bakery x4
  const bank = () => { bankSign.visible = true; bankSign.position.set(15.3, 8.6, 40); bankSign.rotation.y = -Math.PI / 2; closed.visible = true; closed.position.set(15.2, 3.2, 40); closed.rotation.y = -Math.PI / 2; };
  S(tw(11), { light: 'day', center: [16, 0, 40], span: 30, set() { bank(); }, cam: cam([1, 5, 46], [2, 5.2, 45], [15.3, 5.5, 40], 50) });
  S(tw(11, 2), { light: 'day', center: [16, 0, 40], span: 30, set() { bank(); }, cam: cam([8, 3.4, 40.6], [8.8, 3.4, 40.4], [15.2, 3.3, 40], 46), flash: true });
  const bakeZ = [40, 24, 8, -8];
  const bakery = (t) => bakeries.forEach((b, i) => { b.visible = true; b.position.set(-15.2, 5.3, bakeZ[i]); b.rotation.y = Math.PI / 2; });
  const queue = (t) => crowd.forEach((c, i) => pose(c, { pos: [-12.5 + (i % 2) * 0.4, 0.1, 35 - i * 1.6], rot: Math.PI, face: 'grin' }));
  S(tw(11, 3), { light: 'day', center: [-16, 0, 36], span: 30, set(lt, u, t) { bakery(t); queue(t); }, cam: cam([-2, 7, 47], [-3, 7.2, 45], [-15, 7.4, 39], 55) });
  S(tw(11, 6), { light: 'day', center: [-16, 0, 16], span: 40, set(lt, u, t) { bakery(t); }, cam: u => ({ p: [-2, 7, mix(44, -4, ease(u))], l: [-15.3, 7.5, mix(40, -8, ease(u))], fov: 50 }) });
  // ================================================================= L12  billionaire moves in
  const WEL = [0, 0, 60];
  S(tw(12), { light: 'day', center: WEL, span: 30, set() { welcome.visible = true; welcome.position.set(WEL[0] + 9, 6.2, WEL[2]); welcome.rotation.y = -0.4; posts.forEach((p, i) => { p.visible = true; p.position.set(WEL[0] + 9 + (i ? 3 : -3) * Math.cos(0.4), 2.5, WEL[2] - (i ? 3 : -3) * Math.sin(0.4)); }); },
    cam: cam([-2, 3.5, 74], [-1, 4, 71], [7, 5.5, 60], 50) });
  S(tw(12, 3), { light: 'day', center: [0, 0, 40], span: 25, set(lt, u, t) { pose(bill, { pos: [0, 0.1, 40], rot: 0, face: 'smile' }); }, cam: headCam(bill, 4.2, 0.6, 0.2, 38), flash: true });
  S(tw(12, 4), { light: 'day', center: [0, 0, 40], span: 25, set(lt, u, t) { pose(bill, { pos: [0, 0.1, 44 - lt * 3], rot: Math.PI, face: 'smile', walk: 1.6, t }); suitcase.visible = true; bill.armL.rotation.x = -0.2; },
    cam: cam([3, 3, 34], [3.4, 3.2, 33], [0, 3.6, 42], 48) });
  // ================================================================= L13  lands his private jet on Main Street
  S(tw(13), { light: 'day', center: [0, 0, -40], span: 80, set(lt, u, t) { jet.visible = true; const p = JETZ(lt); jet.position.set(...p); jet.rotation.set(0.12 * (1 - clamp(lt / 1.2)), 0, 0); },
    cam: () => ({ p: [3, 2.2, 8], l: jet.position.toArray(), fov: 40 }) });
  S(tw(13, 4), { light: 'day', center: [0, 0, -10], span: 40, set(lt, u, t) { jet.visible = true; jet.position.set(0, 3.3, -14 + lt * 6); jet.rotation.set(0, 0, 0); sparks.update((lt * 2) % 0.6, [3, 0.4, -14 + lt * 6]); dust.update(lt, [0, 0.5, -14]); },
    cam: () => ({ p: [8.5, 1.6, 4], l: [0, 2.5, -12], fov: 52 }), shake: 0.6, flash: true });
  S(tw(13, 6), { light: 'day', center: [0, 0, 10], span: 50, set(lt, u, t) { jet.visible = true; jet.position.set(0, 3.3, -6 + lt * 8); },
    cam: cam([-14, 18, 34], [-12, 16, 30], [0, 2, 0], 55) });
  // ================================================================= L14  nobody even looked up
  const PH = [[6.2, 0.3, 20], [7.4, 0.3, 22.5], [6.4, 0.3, 25]];
  const phoneGirls = (t) => girls.forEach((c, i) => { pose(c, { pos: PH[i], rot: Math.PI / 2 - 0.2 * (i - 1), face: 'tired', headPitch: 0.4 }); c.armR.rotation.x = -1.15; phones[i].visible = true; });
  S(tw(14), { light: 'day', center: [3, 0, 14], span: 40, set(lt, u, t) { phoneGirls(t); jet.visible = true; jet.position.set(0, 3.3, 12 + lt * 8); },
    cam: cam([12.5, 4.6, 23.5], [12, 4.8, 23], [3, 4.4, 22.5], 55) });
  S(tw(14, 2), { light: 'day', center: [3, 0, 14], span: 40, set(lt, u, t) { phoneGirls(t); jet.visible = true; jet.position.set(0, 3.3, 19 + lt * 8); }, cam: headCam(g3, 3.8, -0.6, 0.3, 42) });
  // ================================================================= L15/16  peanut butter and jelly. crustless.
  const BP = [0, 0.1, 20];
  const pbjHand = (k = 1) => { pbj.visible = true; const e = new THREE.Vector3(); bill.armR.updateWorldMatrix(true, true); bill.armR.localToWorld(e.set(0, -2.2, 0.4)); pbj.position.set(e.x, e.y + 0.2, e.z); pbj.scale.setScalar(k); };
  S(tw(15), { light: 'day', center: [0, 0, 20], span: 30, set(lt, u, t) { jet.visible = true; jet.position.set(0, 3.3, 4); pose(bill, { pos: BP, rot: 0, face: 'smile' }); bill.armR.rotation.x = -mix(0.2, 1.0, easeOut(lt / 0.4)); bill.armR.rotation.z = 0.3; },
    cam: cam([3, 4, 30], [2.5, 4.2, 28], [0.5, 4, 20], 46) });
  S(tw(15, 5), { light: 'day', center: [0, 0, 20], span: 30, set(lt, u, t) {
      pose(bill, { pos: BP, rot: 0, face: 'grin' }); bill.armR.rotation.x = -2.6; pbjHand(1.3);
      girls.forEach((c, i) => pose(c, { pos: [-3 + i * 3, 0.3, 27], rot: Math.PI, face: 'shock' }));
    }, cam: cam([9, 4.5, 25], [8, 4.6, 24], [0, 5.5, 20.5], 52), flash: true });
  S(tw(16), { light: 'day', center: [0, 0, 20], span: 30, set(lt, u, t) { pose(bill, { pos: BP, rot: 0, face: 'grin' }); bill.armR.rotation.x = -2.6; pbjHand(1.3); pbj.rotation.set(0.5, t * 0.8, 0.2); },
    cam: () => ({ p: [pbj.position.x + 0.3, pbj.position.y + 1.4, pbj.position.z + 3.4], l: pbj.position.toArray(), fov: 36 }), dramatic: true, tint: 'rgba(255,210,90,0.10)' });
  S(tw(16) + 0.8, { light: 'day', center: [0, 0, 20], span: 30, set(lt, u, t) { girls.forEach((c, i) => pose(c, { pos: [-3 + i * 3, 0.3, 27], rot: Math.PI, face: 'grin' })); }, cam: headCam(g1, 4.4, 0.4, 0.2, 40) });
  // ================================================================= L17  the whole town gasped
  const gasp = (t) => { crowd.forEach((c, i) => pose(c, { pos: [-6 + (i % 4) * 4, 0.1, 30 + Math.floor(i / 4) * 4], rot: Math.PI, face: 'shock' })); girls.forEach((c, i) => pose(c, { pos: [-3 + i * 3, 0.3, 27], rot: Math.PI, face: 'shock' })); pose(mayor, { pos: [8, 0.1, 29], rot: Math.PI + 0.4, face: 'shock' }); };
  S(tw(17), { light: 'day', center: [0, 0, 28], span: 40, set(lt, u, t) { gasp(t); }, cam: cam([0, 6, 16], [0, 6.5, 14], [0, 4, 30], 55), shake: 0.3 });
  S(tw(17, 3), { light: 'day', center: [0, 0, 28], span: 40, set(lt, u, t) { gasp(t); }, cam: headCam(g2, 3.8, 0.4, 0, 38), shake: 0.2 });
  S(tw(17, 3) + 0.3, { light: 'day', center: [0, 0, 28], span: 40, set(lt, u, t) { gasp(t); }, cam: headCam(mayor, 3.8, 0, 0, 38), shake: 0.2 });
  S(tw(17, 3) + 0.6, { light: 'day', center: [0, 0, 28], span: 40, set(lt, u, t) { gasp(t); }, cam: headCam(g3, 3.8, -0.4, 0, 38), shake: 0.2 });
  // ================================================================= L18  married now
  const AR = [0, 0, -30];
  const wedding = (t, lt) => {
    arch.visible = true; arch.position.set(...AR); veil.visible = true;
    pose(g1, { pos: [AR[0] - 1.7, 0.1, AR[2]], rot: Math.PI / 2, face: 'grin' }); pose(bill, { pos: [AR[0] + 1.7, 0.1, AR[2]], rot: -Math.PI / 2, face: 'grin' });
    crowd.forEach((c, i) => pose(c, { pos: [(i % 2 ? 1 : -1) * (5 + Math.floor(i / 2) * 1.8), 0.1, AR[2] + 6 + (i % 3)], rot: Math.PI + (i % 2 ? 0.3 : -0.3), cheer: 2.5, t: t + i * 0.4, face: 'grin' }));
    updConfetti(lt, [AR[0], 0, AR[2]], true);
  };
  S(tw(18), { light: 'day', center: AR, span: 30, set(lt, u, t) { wedding(t, lt); }, cam: cam([0, 5, AR[2] + 18], [0, 5, AR[2] + 13], [0, 4.5, AR[2]], 52) });
  S(tw(18, 2), { light: 'day', center: AR, span: 30, set(lt, u, t) { wedding(t, lt); }, cam: cam([0, 5.2, AR[2] + 7], [0, 5.2, AR[2] + 6], [0, 4.9, AR[2]], 45), flash: true });
  // ================================================================= L19  Gary is still mad
  S(tw(19), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'frown', false); sponge.visible = false; sandwich.visible = true; sandwich.scale.setScalar(1); const e = new THREE.Vector3(); gary.armR.rotation.x = -1.3; gary.armR.updateWorldMatrix(true, true); gary.armR.localToWorld(e.set(0, -2.1, 0.3)); sandwich.position.copy(e); },
    cam: cam([GW[0] - 7, 4, GW[2] + 7], [GW[0] - 6, 4.2, GW[2] + 6], [GW[0], 4, GW[2]], 46) });
  S(tw(19, 3), { light: 'day', center: CW, span: 30, set(lt, u, t) { washScene(t, lt, 'frown', false); sponge.visible = false; gary.head.rotation.z = Math.sin(t * 20) * 0.04; sweatOn(gary, lt); },
    cam: headCam(gary, 3.4, 0, 0, 36), dramatic: true, shake: 0.1 });

  // ---------------------------------------------------------------- cut energy: zoom-in landing + side kick on every cut
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.22 * k); r.p = [r.p[0] + s * 0.6 * k, r.p[1] + 0.3 * k, r.p[2]]; return r; };
  });

  return { emph: ['hypergamy', 'exist', 'money', 'all', 'gold', 'car', 'single', 'eleven', 'gary', 'wash', 'three', 'proposals', 'week', 'one', 'sandwich', 'diamond', 'ham', 'cooking', 'closed', 'bakery', 'four', 'billionaire', 'jet', 'main', 'street', 'nobody', 'peanut', 'butter', 'jelly', 'crustless', 'gasped', 'married', 'mad'] };
}
