// Episode: "everybody lives inside a trend" (v2 style) — 6-7, aura farming, Dubai chocolate, mewing, griddy… and "the Max".
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, updConfetti, ROOM } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  PRESETS.grey = { top: '#7f8fa6', bot: '#c8d0dc', sun: '#e8eef8', sunI: 1.5, hs: '#dfe6f0', hg: '#6c7a5a', hI: 1.2, fog: '#c8d0dc', elev: 0.9, az: 0.6, night: false, exp: 1.05 };
  PRESETS.party = { top: '#2b1a6b', bot: '#ff6ab0', sun: '#ffd0f0', sunI: 1.6, hs: '#e8b0ff', hg: '#5a3a70', hI: 1.4, fog: '#b05a9a', elev: 0.6, az: 0.4, night: false, exp: 1.15 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  // big title overlay: small day label + big trend name
  const title = (day, name, col = '#e8ff3a', y = 0.2) => (ctx, lt, W, H, SC) => { if (lt > 3) return; const k = lt < 0.12 ? easeOut(lt / 0.12) : 1; ctx.save(); ctx.translate(W / 2, H * y); ctx.scale(k, k); ctx.rotate(-0.05); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = `700 ${64 * SC}px Fredoka`; ctx.lineWidth = 14 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(day, 0, -95 * SC); ctx.fillStyle = '#ffffff'; ctx.fillText(day, 0, -95 * SC);
    ctx.font = `700 ${140 * SC}px Fredoka`; ctx.lineWidth = 26 * SC; ctx.strokeText(name, 0, 20 * SC); ctx.fillStyle = col; ctx.fillText(name, 0, 20 * SC); ctx.restore(); };
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.4) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.25 : 1.25 - Math.min(0.25, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.1) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${130 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const both = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(([d, f]) => f(ctx, lt - d, W, H, SC));
  const views = (from, to, dur) => (ctx, lt, W, H, SC) => { const k = easeOut(clamp(lt / dur)); const n = Math.round(mix(from, to, k)); ctx.save(); ctx.translate(W / 2, H * 0.2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `700 ${120 * SC}px Fredoka`; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; const txt = '▶ ' + n.toLocaleString('en-US'); ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 0, 0); ctx.font = `700 ${60 * SC}px Fredoka`; ctx.lineWidth = 14 * SC; ctx.strokeText('views', 0, 95 * SC); ctx.fillStyle = '#ff4d8d'; ctx.fillText('views', 0, 95 * SC); ctx.restore(); };

  // ================================================================= dances
  const B = (t, bpm = 120) => t * bpm / 60;                 // beats
  const D = {
    sixSeven: (c, t) => { const s = Math.sin(B(t, 120) * Math.PI); c.armR.rotation.x = -1.35 + s * 0.45; c.armL.rotation.x = -1.35 - s * 0.45; c.armR.rotation.z = 0.25; c.armL.rotation.z = -0.25; c.head.rotation.z = s * 0.1; c.body.position.y = Math.abs(s) * 0.15; },
    auraFarm: (c, t) => { const s = Math.sin(t * 2.4); c.armR.rotation.z = 1.4 + s * 0.7; c.armR.rotation.x = -0.3; c.armL.rotation.z = -1.4 + s * 0.7; c.armL.rotation.x = -0.3; c.root.rotation.z += s * 0.08; c.head.rotation.z = -s * 0.15; c.head.rotation.x = -0.15; },
    floss: (c, t) => { const s = Math.sin(B(t, 140) * Math.PI); c.armR.rotation.z = 0.5 * s; c.armL.rotation.z = 0.5 * s; c.armR.rotation.x = s > 0 ? 0.4 : -0.4; c.armL.rotation.x = s > 0 ? -0.4 : 0.4; c.body.rotation.y = -s * 0.35; },
    mew: (c, t) => { c.setFace('tired'); c.armR.rotation.x = -2.3; c.armR.rotation.z = 0.7; c.head.rotation.x = -0.25; },
    griddy: (c, t) => { const s = Math.sin(B(t, 130) * Math.PI); c.legL.rotation.x = -Math.max(0, s) * 1.1; c.legR.rotation.x = -Math.max(0, -s) * 1.1; c.armL.rotation.x = -2.5; c.armR.rotation.x = -2.5; c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; c.body.position.y = Math.abs(s) * 0.3; },
    tpose: (c) => { c.armL.rotation.z = -Math.PI / 2; c.armR.rotation.z = Math.PI / 2; c.setFace('shock'); },
    max: (c, t) => { const b = B(t, 128); c.armR.rotation.x = -b * Math.PI; c.armL.rotation.x = -b * Math.PI + Math.PI; const h = Math.abs(Math.sin(b * Math.PI)); c.body.position.y = h * 0.9; c.legL.rotation.x = Math.sin(b * Math.PI) * 0.6; c.legR.rotation.x = -Math.sin(b * Math.PI) * 0.6; c.head.rotation.z = Math.sin(b * Math.PI * 2) * 0.15; c.root.rotation.y += Math.sin(b * Math.PI * 0.5) * 0.4; },
    headstand: (c, t) => { c.root.rotation.z = Math.PI; c.root.position.y += 6.0; c.legL.rotation.z = -0.3 + Math.sin(t * 6) * 0.15; c.legR.rotation.z = 0.3 - Math.sin(t * 6) * 0.15; c.armL.rotation.z = -0.4; c.armR.rotation.z = 0.4; },
  };
  const dance = (c, kind, pos, rot, t, face = 'grin') => { pose(c, { pos, rot, face }); D[kind](c, t); };
  const SQ = (i, w = 4, cx = 0, cz = -6) => [cx - (w - 1) * 1.6 + (i % w) * 3.2, 0.1, cz - Math.floor(i / w) * 3.6];
  const town = (kind, t, face = 'grin', cz = -6) => crowd.forEach((c, i) => dance(c, kind, SQ(i, 4, 0, cz), 0, t + (kind === 'max' || kind === 'sixSeven' ? 0 : i * 0.13), face));

  // ================================================================= props
  // stage lights + string lights in the street
  for (const z of [10, -4, -18, -32]) { L.stringLights(scene, [-8, 7.5, z], [8, 7.5, z], 22, 1.4); L.bunting(scene, [-8, 7.2, z + 6], [8, 7.2, z + 6], 18, 1.0); }
  // boats on the pond (aura farming)
  const POND = [-1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...POND); scene.add(g); const w = mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: '#3ab7e8', roughness: 0.1, emissive: '#0a5f8a', emissiveIntensity: 0.2 }), 0, 0.05, 0, g); w.rotation.x = -Math.PI / 2; const gr = mesh(new THREE.RingGeometry(60, 400, 48), M('#5fb547', { side: THREE.DoubleSide }), 0, 0.04, 0, g); gr.rotation.x = -Math.PI / 2; for (const [x, z] of [[-30, -40], [20, -45], [40, -25], [-45, -15]]) L.cherryTree(g, x, z, 1.4); }
  const boat = () => { const g = prop(new THREE.Group()); scene.add(g); mesh(rb(3.0, 1.2, 8, 0.4), M('#c0392b'), 0, 0.5, 0, g); mesh(new THREE.ConeGeometry(1.5, 3, 4), M('#c0392b'), 0, 0.5, 5.2, g).rotation.set(Math.PI / 2, Math.PI / 4, 0); mesh(rb(2.6, 0.2, 7.4, 0.08), M('#e8c9a0'), 0, 1.1, 0, g); return g; };
  const boats = [boat(), boat(), boat(), boat(), boat()];
  // bus for the driver
  const bus = prop(new THREE.Group()); scene.add(bus); mesh(rb(3.6, 3.8, 13, 0.45), M('#ffd166'), 0, 2.6, 0, bus); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 1.3, 11), new THREE.MeshStandardMaterial({ color: '#1d3557', roughness: 0.15 }), s * 1.81, 3.2, -0.3, bus); for (const [x, z] of [[-1.7, 4.2], [1.7, 4.2], [-1.7, -4.2], [1.7, -4.2]]) { const w = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 16), M('#1e1e1e'), x, 0.8, z, bus); w.rotation.z = Math.PI / 2; }
  // bakery (Dubai chocolate)
  const BK = [600, 0, -600]; L.interior(BK[0], BK[2], 22, 18, 8, { lamps: [[-5, -3], [5, -3], [0, 3]] });
  const counter = new THREE.Group(); counter.position.set(BK[0], 0, BK[2] - 3); scene.add(counter); mesh(rb(10, 2.6, 2.2, 0.12), M('#a0703c'), 0, 1.3, 0, counter); mesh(new THREE.BoxGeometry(10.2, 0.2, 2.4), M('#f3ead8'), 0, 2.7, 0, counter);
  const choc = () => { const g = new THREE.Group(); mesh(rb(1.6, 0.35, 0.8, 0.08), M('#5a3218', { roughness: 0.4 }), 0, 0, 0, g); mesh(new THREE.BoxGeometry(0.05, 0.25, 0.7), M('#8fbf3a'), 0.82, 0, 0, g); return g; };
  const bars = []; for (let i = 0; i < 8; i++) { const b = choc(); b.position.set(BK[0] - 3.5 + i, 2.95, BK[2] - 3); b.rotation.y = 0.3; scene.add(b); bars.push(b); }
  const bigChoc = prop(new THREE.Group()); scene.add(bigChoc); { const c = choc(); c.scale.setScalar(2.2); bigChoc.add(c); const half = mesh(rb(1.6, 0.35, 0.8, 0.08), M('#5a3218'), 0, 0, 0, bigChoc); half.scale.setScalar(2.2); half.position.x = 4.2; mesh(new THREE.BoxGeometry(0.05, 0.6, 1.6), M('#9ad14a'), 2.2, 0, 0, bigChoc); }
  const soldOut = L.board(6, 2.2, (g, w, h) => { g.fillStyle = '#c1121f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 120px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLD OUT', w / 2, h / 2 + 4); });
  // bingo hall (in the bedroom box, re-dressed) -> use the bakery interior's other end
  const bingo = L.board(7, 4, (g, w, h) => { g.fillStyle = '#2a6fdb'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 70px Fredoka'; g.textAlign = 'center'; 'BINGO'.split('').forEach((ch, i) => g.fillText(ch, 60 + i * 98, 70)); g.font = '700 40px Fredoka'; const r = rand(9); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) { g.fillStyle = r() > 0.6 ? '#ffd166' : '#ffffff'; g.fillText(String(1 + Math.floor(r() * 75)), 60 + x * 98, 150 + y * 50); } });
  const tables = []; for (let i = 0; i < 3; i++) { const tg = new THREE.Group(); tg.position.set(BK[0] - 6 + i * 6, 0, BK[2] + 4); scene.add(tg); mesh(rb(4, 0.3, 2, 0.08), M('#f4f4f4'), 0, 2.4, 0, tg); for (const [x, z] of [[-1.7, -0.8], [1.7, -0.8], [-1.7, 0.8], [1.7, 0.8]]) mesh(new THREE.BoxGeometry(0.2, 2.4, 0.2), M('#888'), x, 1.2, z, tg); tables.push(tg); }
  // police ticket
  const ticket = L.board(4, 5.2, (g, w, h) => { g.fillStyle = '#fff7d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d3557'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.font = '700 50px Fredoka'; g.textAlign = 'center'; g.fillText('TREND POLICE', w / 2, 60); g.fillStyle = '#2b2b2b'; g.font = '500 34px Fredoka'; g.textAlign = 'left'; g.fillText('Name: Max', 30, 160); g.fillText('Offence:', 30, 220); g.fillStyle = '#c1121f'; g.font = '700 100px Fredoka'; g.textAlign = 'center'; g.fillText('CRINGE', w / 2, 340); g.fillStyle = '#2b2b2b'; g.font = '500 30px Fredoka'; g.fillText('(1 trend late)', w / 2, 400); g.fillText('fine: 50 likes', w / 2, 450); });
  const trending = L.board(4.4, 6.2, (g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.fillText('TRENDING', w / 2, 80); g.fillStyle = '#555'; g.font = '500 34px Fredoka'; for (let i = 0; i < 4; i++) { g.fillRect(40, 140 + i * 110, w - 80, 70); } g.fillStyle = '#ff4d4d'; g.font = '700 40px Fredoka'; g.fillText('no ideas left :(', w / 2, h - 50); });
  const copHat = crowd[1];
  // bedroom flashback (ROOM): mirror
  const mirror = prop(mesh(rb(3, 5, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: '#dff4ff', metalness: 0.6, roughness: 0.05 }), 405.5, 3.5, -7.6)); scene.add(mirror);

  // ================================================================= shots
  const day = (o) => ({ light: 'day', center: [0, 0, -6], span: 40, ...o });
  // L0 everybody lives inside a trend
  S(0, day({ set(lt, u, t) { town('max', t); crowd.forEach((c, i) => { const k = ['sixSeven', 'floss', 'griddy', 'auraFarm'][i % 4]; dance(c, k, SQ(i), 0, t + i * 0.2); }); updConfetti(t, [0, 0, -6], true); }, cam: u => ({ p: [mix(-6, 6, u), 9, 16], l: [0, 3, -8], fov: 60 }) }));
  // L1-2 Monday: six seven
  S(tw(1), day({ set(lt, u, t) { town('sixSeven', t); }, cam: cam([0, 4, 14], [0, 5, 10], [0, 4, -8], 60), overlay: title('MONDAY', '6-7') }));
  S(tw(1, 5), day({ set(lt, u, t) { dance(crowd[2], 'sixSeven', [0, 0.1, -6], 0, t); }, cam: headCam(crowd[2], 6.5, 0.4, -1.2, 55) }));
  S(tw(2, 0), day({ set(lt, u, t) { town('sixSeven', t); }, cam: cam([-6, 3, 4], [-5.5, 3.2, 3], [0, 4, -8], 58), overlay: pop('6', 0.35, 0.28, -0.12, 1.4) }));
  S(tw(2, 1), day({ set(lt, u, t) { town('sixSeven', t); }, cam: cam([6, 3, 4], [5.5, 3.2, 3], [0, 4, -8], 58), overlay: pop('7', 0.65, 0.28, 0.12, 1.4) }));
  // L3 Tuesday: aura farming on boats, even the bus driver
  const boatScene = (t) => boats.forEach((b, i) => { const p = [POND[0] - 16 + i * 8, 0, POND[2] - 6 - (i % 2) * 8]; b.visible = true; b.position.set(p[0], 0.15 + Math.sin(t * 1.5 + i) * 0.15, p[2]); b.rotation.set(Math.sin(t * 1.2 + i) * 0.04, 0, Math.sin(t + i) * 0.05); const c = crowd[i]; pose(c, { pos: [p[0], 1.2, p[2] + 4.2], rot: 0, face: 'tired' }); D.auraFarm(c, t + i * 0.1); });
  S(tw(3), { light: 'day', center: POND, span: 60, set(lt, u, t) { boatScene(t); }, cam: cam([POND[0] + 3, 5, POND[2] + 12], [POND[0] + 2, 4.6, POND[2] + 9], [POND[0], 2.6, POND[2] - 4], 60), overlay: title('TUESDAY', 'AURA FARMING', '#ffd166') });
  S(tw(3, 4), { light: 'day', center: POND, span: 60, set(lt, u, t) { boatScene(t); }, cam: headCam(crowd[2], 6, 1.2, -1.0, 52) });
  S(tw(3, 11), day({ center: [0, 0, 10], set(lt, u, t) { bus.visible = true; const z = mix(-20, 4, u); bus.position.set(-4.3, 0, z); pose(oldMan, { pos: [-4.3, 0.1, z + 6.6], rot: 0, face: 'tired', cap: true }); oldMan.root.position.y = 0.9; D.auraFarm(oldMan, t); }, cam: cam([4, 4, 22], [3.5, 4.2, 20], [-4.3, 4, 6], 55) }));
  // L4 Wednesday: Dubai chocolate, sold out in 4 seconds
  const bakery = (t, lt, sold = false) => { bars.forEach((b, i) => (b.visible = !sold || i < 0)); crowd.forEach((c, i) => { pose(c, { pos: [BK[0] - 5 + (i % 4) * 3.2, 0, BK[2] + 0.5 + Math.floor(i / 4) * 2.8], rot: Math.PI, face: sold ? 'sad' : 'grin', armsUp: sold ? 0 : 0.6 }); }); pose(grandma, { pos: [BK[0], 0, BK[2] - 5.2], rot: 0, face: sold ? 'tired' : 'grin' }); };
  S(tw(4), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { bakery(t, lt); }, cam: cam([BK[0] + 10, 7.5, BK[2] - 5.5], [BK[0] + 9.5, 7.3, BK[2] - 5], [BK[0] - 1, 3.5, BK[2]], 62), overlay: title('WEDNESDAY', 'DUBAI CHOCOLATE', '#8fd14a') });
  S(tw(4, 2), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { bigChoc.visible = true; }, cam: cam([BK[0] + 1.5, 4.0, BK[2] + 0.2], [BK[0] + 1.2, 3.9, BK[2] - 0.2], [BK[0] - 0.5, 2.9, BK[2] - 3], 50) });
  S(tw(4, 5), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { bakery(t, lt, lt > 0.2); soldOut.visible = lt > 0.2; soldOut.position.set(BK[0], 6.2, BK[2] - 8.8); }, cam: cam([BK[0] - 3, 8, BK[2] + 7.5], [BK[0] - 3.3, 8, BK[2] + 7], [BK[0], 4.5, BK[2] - 5], 58), overlay: pop('4 SECONDS', 0.5, 0.82, -0.06, 0.9, '#ffffff') });
  // L5 Thursday: mewing, nobody talked
  S(tw(5), day({ set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'tired' }); D.mew(c, t); }); }, cam: cam([3, 5, 12], [2.5, 5, 10], [0, 4, -8], 58), overlay: title('THURSDAY', 'MEWING', '#c77dff') }));
  S(tw(5, 2), day({ set(lt, u, t) { pose(crowd[5], { pos: [0, 0.1, -6], rot: 0, face: 'tired' }); D.mew(crowd[5], t); }, cam: headCam(crowd[5], 3.8, 0.6, -0.2, 44), overlay: pop('SHHH', 0.7, 0.24, 0.1, 0.8, '#ffffff') }));
  // L6 grandma did the griddy at bingo
  const bingoScene = (t, lt) => { bingo.visible = true; bingo.position.set(BK[0], 5.4, BK[2] - 8.6); crowd.slice(0, 6).forEach((c, i) => { pose(c, { pos: [BK[0] - 5 + (i % 3) * 4, 0, BK[2] + 2.0], rot: 0.3, face: 'open', sit: false }); c.root.visible = i < 3; }); dance(grandma, 'griddy', [BK[0] + 1, 0, BK[2] + 6.5], Math.PI / 2, t, 'grin'); };
  S(tw(6), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { bingoScene(t, lt); }, cam: cam([BK[0] + 8.5, 4.8, BK[2] + 6.5], [BK[0] + 8, 4.8, BK[2] + 6.6], [BK[0] + 1, 4.2, BK[2] + 6.5], 58), overlay: title('', 'THE GRIDDY', '#ff70a6', 0.18) });
  S(tw(6, 4), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { bingoScene(t, lt); }, cam: cam([BK[0] + 7, 6, BK[2] + 10], [BK[0] + 6, 6, BK[2] + 9], [BK[0], 4.5, BK[2] + 3], 58), overlay: pop('BINGO!', 0.5, 0.2, -0.08, 1.0, '#ffd166') });
  // L7 me: always one trend late
  S(tw(7), day({ center: [0, 0, 8], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 8], rot: 0, face: 'smile', wave: true, t }); }, cam: headCam(hero, 6, 0.6, -0.8, 55) }));
  S(tw(7, 4), day({ set(lt, u, t) { town('sixSeven', t); dance(hero, 'floss', [7.2, 0.3, -2], -0.4, t, 'grin'); }, cam: cam([6, 5, 12], [5, 5, 10], [3, 4, -4], 60) }));
  // L8 they did 6-7, I was still flossing
  S(tw(8), day({ set(lt, u, t) { town('sixSeven', t); dance(hero, 'floss', [7.2, 0.3, -2], -0.4, t, 'grin'); }, cam: cam([10, 3.5, 4], [10.5, 3.6, 3.5], [3, 4, -5], 56), overlay: title('', '6-7', '#e8ff3a', 0.15) }));
  S(tw(8, 5), day({ set(lt, u, t) { dance(hero, 'floss', [7.2, 0.3, -2], -0.4, t, 'grin'); }, cam: headCam(hero, 6, 0.4, -1.0, 55), overlay: pop('FLOSS', 0.5, 0.22, 0.06, 0.95, '#ff70a6') }));
  // L9 they did aura farming, I was mewing. alone.
  S(tw(9), { light: 'day', center: POND, span: 60, set(lt, u, t) { boatScene(t); pose(hero, { pos: [POND[0] + 6, 0.1, POND[2] + 66], rot: Math.PI, face: 'tired' }); D.mew(hero, t); }, cam: cam([POND[0] + 10, 6, POND[2] + 78], [POND[0] + 9.5, 6, POND[2] + 77], [POND[0] + 5, 3.5, POND[2] + 60], 60) });
  S(tw(9, 8), { light: 'grey', center: POND, span: 40, set(lt, u, t) { pose(hero, { pos: [POND[0] + 6, 0.1, POND[2] + 66], rot: 0.3, face: 'tired' }); D.mew(hero, t); }, cam: headCam(hero, 4.4, 0.4, 0, 46), dramatic: true });
  // L10 the trend police: a ticket for cringe
  S(tw(10), day({ center: [0, 0, 8], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 8], rot: 0.6, face: 'shock' }); pose(copHat, { pos: [-2.8, 0.1, 9.5], rot: 2.0, face: 'frown', point: true }); }, cam: cam([5, 5, 17], [4.5, 5, 16], [-0.8, 4, 9], 52) }));
  S(tw(10, 6), day({ set(lt, u, t) { ticket.visible = true; ticket.position.set(0, 4, 60); ticket.rotation.z = -0.05; }, cam: cam([0, 4, 67], [0, 4, 66], [0, 4, 60], 48), flash: true }));
  // L11-12 Friday: the trends stopped; internet out of ideas
  S(tw(11), { light: 'grey', center: [0, 0, -6], span: 40, set(lt, u, t) { crowd.forEach((c, i) => pose(c, { pos: SQ(i), rot: 0, face: 'open' })); }, cam: cam([0, 6, 14], [0, 5, 12], [0, 4, -8], 58), overlay: title('FRIDAY', '…', '#ffffff') });
  S(tw(12), day({ set(lt, u, t) { trending.visible = true; trending.position.set(0, 4, 60); }, cam: cam([0, 4, 67], [0, 4, 66], [0, 4, 60], 48) }));
  // L13 everybody froze: T-pose
  S(tw(13), { light: 'grey', center: [0, 0, -6], span: 40, set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'shock' }); D.tpose(c); }); pose(mayor, { pos: [-9, 0.1, -12], rot: 0.5, face: 'shock' }); D.tpose(mayor); }, cam: cam([0, 8, 18], [0, 7, 14], [0, 4, -8], 60) });
  S(tw(13, 5), { light: 'grey', center: [0, 0, -6], span: 40, set(lt, u, t) { pose(gary, { pos: [0, 0.1, -6], rot: 0, face: 'shock' }); D.tpose(gary); gary.armR.rotation.z = Math.PI / 2 + Math.sin(t * 3) * 0.3; }, cam: headCam(gary, 6.5, 0.4, -1.4, 58) });
  // L14 the dance I made up in my bedroom
  S(tw(14), { light: 'grey', center: [0, 0, -6], span: 40, set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'shock' }); D.tpose(c); }); dance(hero, 'max', [0, 0.1, 6], 0, t * 0.6, 'frown'); }, cam: cam([2, 3, 16], [1.5, 3.4, 14], [0, 4, 4], 56) });
  S(tw(14, 9), { light: 'cozy', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { mirror.visible = true; dance(hero, 'max', [404, 0, -3.5], -0.6, t, 'grin'); }, cam: cam([397, 5, 4], [397.5, 5, 3.5], [403, 3.6, -4], 55), tint: 'rgba(255,190,120,0.16)' });
  // L15 four million views in one hour
  S(tw(15), { light: 'party', center: [0, 0, -6], span: 40, set(lt, u, t) { dance(hero, 'max', [0, 0.1, 2], 0, t, 'grin'); crowd.forEach((c, i) => { pose(c, { pos: SQ(i, 4, 0, -4), rot: 0, face: 'open' }); c.armR.rotation.x = -1.3; }); }, cam: cam([0, 5, 14], [0, 5.5, 12], [0, 4, 0], 58), overlay: views(0, 4000000, 1.6) });
  // L16 the whole town does it
  S(tw(16), { light: 'party', center: [0, 0, -6], span: 40, set(lt, u, t) { town('max', t); dance(hero, 'max', [0, 0.1, 4], 0, t); dance(mayor, 'max', [-8, 0.1, 0], 0.3, t); dance(gary, 'max', [8, 0.1, 0], -0.3, t); updConfetti(t, [0, 0, -4], true); }, cam: u => ({ p: [mix(-10, 10, u), 10, 22], l: [0, 3, -4], fov: 60 }) });
  // L17 grandma calls it the Max
  S(tw(17), { light: 'party', center: [0, 0, 0], span: 40, set(lt, u, t) { dance(grandma, 'max', [0, 0.1, 0], 0, t); updConfetti(t, [0, 0, 0], true); }, cam: headCam(grandma, 6, 0.5, -0.9, 55), overlay: pop('THE MAX', 0.5, 0.2, -0.07, 1.0, '#e8ff3a') });
  // L18 today they moved on (headstands)
  S(tw(18), day({ set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'grin' }); D.headstand(c, t + i * 0.1); }); dance(hero, 'max', [0, 0.1, 6], 0, t); }, cam: cam([5, 4, 18], [4, 4.5, 16], [0, 4, -2], 60), overlay: title('SATURDAY', 'HEADSTANDS', '#4cc9f0') }));
  // L19 I'm already late again
  S(tw(19), day({ set(lt, u, t) { dance(hero, 'max', [0, 0.1, 6], 0, t, 'tired'); crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'grin' }); D.headstand(c, t + i * 0.1); }); }, cam: headCam(hero, 5.2, 0.5, -0.4, 50), dramatic: true }));

  // per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { [...crowd, hero, mayor, gary, grandma, oldMan].forEach(c => { c.root.visible = false; c.body.rotation.set(0, 0, 0); }); bars.forEach(b => (b.visible = true)); st.call(this, lt, u, t); };
  });

  return { emph: ['trend', 'monday', 'six', 'seven', 'tuesday', 'aura', 'farming', 'boat', 'driver', 'wednesday', 'dubai', 'chocolate', 'four', 'seconds', 'thursday', 'mewing', 'talked', 'griddy', 'bingo', 'late', 'flossing', 'alone', 'police', 'ticket', 'cringe', 'friday', 'stopped', 'ideas', 'froze', 'hands', 'dance', 'bedroom', 'million', 'views', 'whole', 'max', 'today', 'new', 'again'] };
}
