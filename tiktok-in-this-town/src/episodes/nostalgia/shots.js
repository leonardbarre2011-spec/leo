// Episode: "everybody lives in the past" — one day = one year of internet nostalgia. v2 style.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, updConfetti, houses, chair, cars } = A;
  const L = lib(A);
  PRESETS.pink = { top: '#ff7ab8', bot: '#ffd0a8', sun: '#ffe0f0', sunI: 2.2, hs: '#ffd6ec', hg: '#7c8f4d', hI: 1.35, fog: '#ffc8d8', elev: 0.8, az: 0.5, night: false, exp: 1.12 };
  PRESETS.grey = { top: '#7f8fa6', bot: '#c8d0dc', sun: '#e8eef8', sunI: 1.5, hs: '#dfe6f0', hg: '#6c7a5a', hI: 1.2, fog: '#c8d0dc', elev: 0.9, az: 0.6, night: false, exp: 1.05 };
  PRESETS.golden = { top: '#4a5ab0', bot: '#ffb070', sun: '#ffc890', sunI: 2.0, hs: '#ffd8b0', hg: '#6a5a40', hI: 1.3, fog: '#f0a880', elev: 0.3, az: -0.4, night: false, exp: 1.12 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const title = (day, name, col = '#e8ff3a', y = 0.2) => (ctx, lt, W, H, SC) => { if (lt > 3.2) return; const k = lt < 0.12 ? easeOut(lt / 0.12) : 1; ctx.save(); ctx.translate(W / 2, H * y); ctx.scale(k, k); ctx.rotate(-0.05); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (day) { ctx.font = `700 ${64 * SC}px Fredoka`; ctx.lineWidth = 14 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(day, 0, -100 * SC); ctx.fillStyle = '#ffffff'; ctx.fillText(day, 0, -100 * SC); }
    ctx.font = `700 ${160 * SC}px Fredoka`; ctx.lineWidth = 28 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(name, 0, 20 * SC); ctx.fillStyle = col; ctx.fillText(name, 0, 20 * SC); ctx.restore(); };
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.6) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.25 : 1.25 - Math.min(0.25, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.3) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${130 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const glitch = (ctx, lt, W, H, SC) => { const r = rand(Math.floor(lt * 20) + 3); for (let i = 0; i < 7; i++) { ctx.fillStyle = ['rgba(255,0,120,0.18)', 'rgba(0,220,255,0.18)', 'rgba(255,230,0,0.15)'][i % 3]; ctx.fillRect(0, r() * H, W, 20 + r() * 80); } };
  const years = ['2016', '2017', '2018', '2020', '2023', 'OG'];
  const yearRain = (ctx, lt, W, H, SC) => { glitch(ctx, lt, W, H, SC); const r = rand(Math.floor(lt * 6) + 11); for (let i = 0; i < 5; i++) pop(years[(i + Math.floor(lt * 6)) % 6], 0.2 + r() * 0.6, 0.15 + r() * 0.3, (r() - 0.5) * 0.5, 0.6 + r() * 0.4, ['#e8ff3a', '#ff70a6', '#4cc9f0', '#7dffb0', '#ffd166'][i])(ctx, ((lt * 3 + i * 0.2) % 1) * 0.9, W, H, SC); };
  const cta = (ctx, lt, W, H, SC) => { const k = lt < 0.15 ? easeOut(lt / 0.15) : 1; ctx.save(); ctx.translate(W / 2, H * 0.24); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `700 ${96 * SC}px Fredoka`; ctx.lineWidth = 22 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText('COMMENT', 0, -60 * SC); ctx.fillStyle = '#ffffff'; ctx.fillText('COMMENT', 0, -60 * SC); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.strokeText('YOUR YEAR ↓', 0, 60 * SC); ctx.fillStyle = '#e8ff3a'; ctx.fillText('YOUR YEAR ↓', 0, 60 * SC); ctx.restore(); };

  // ================================================================= poses
  const dab = (c) => { c.armR.rotation.z = 2.3; c.armR.rotation.x = -0.4; c.armL.rotation.x = -1.9; c.armL.rotation.z = 1.0; c.head.rotation.x = 0.45; c.head.rotation.z = -0.35; };
  const flail = (c, t, i = 0) => { c.armL.rotation.z = -2.2 + Math.sin(t * 12 + i) * 0.5; c.armR.rotation.z = 2.2 - Math.sin(t * 11 + i) * 0.5; };
  // ================================================================= props
  const bottle = () => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.3, 14), new THREE.MeshStandardMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.65, 0, g); mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14), M('#2a6fdb'), 0, 0.55, 0, g); mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 10), M('#e63946'), 0, 1.4, 0, g); return g; };
  const btl = bottle();
  const spinnerGeo = (() => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16), M('#c9ced6', { metalness: 0.7 }), 0, 0, 0, g); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16), M('#c9ced6', { metalness: 0.7 }), Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55, g); mesh(new THREE.BoxGeometry(0.55, 0.1, 0.18), M('#ff4d6d'), Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28, g).rotation.y = -a; } return g; })();
  const spinners = Array.from({ length: 40 }, (_, i) => { const s = prop(spinnerGeo.clone()); s.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === 'ff4d6d') o.material = M(['#ff4d6d', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff'][i % 5]); }); scene.add(s); return s; });
  const spin = (s, p, t, i = 0, tilt = 0) => { s.visible = true; s.position.copy(p); s.rotation.set(tilt, t * 18 + i, 0); };
  const handSpin = (c, t, i) => spin(spinners[i], wpos(c.armR, [0, -2.15, 0.45]), t, i, Math.PI / 2);
  // bushes with eyes
  const bush = () => { const g = prop(new THREE.Group()); scene.add(g); const m = M('#3f9a3a', { roughness: 0.9 }); for (const [x, y, z, s] of [[0, 1.6, 0, 1.8], [-1.2, 1.2, 0.3, 1.3], [1.2, 1.3, 0.2, 1.4], [0.3, 2.8, 0, 1.2], [-0.6, 2.4, -0.4, 1.1]]) mesh(new THREE.SphereGeometry(s, 14, 10), m, x, y, z, g); for (const sx of [-0.4, 0.4]) { mesh(new THREE.SphereGeometry(0.28, 12, 9), M('#ffffff'), sx, 2.3, 1.6, g); g.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), M('#111'), sx, 2.28, 1.85)); } return g; };
  const bushes = Array.from({ length: 7 }, bush);
  // stairs to nowhere
  const stairs = prop(new THREE.Group()); scene.add(stairs); const planks = []; for (let i = 0; i < 26; i++) { const p = mesh(rb(4, 0.4, 1.6, 0.06), M(i % 2 ? '#c8955a' : '#b07d45'), 0, 0.5 + i * 1.0, -i * 1.2, stairs); planks.push(p); for (const sx of [-1.8, 1.8]) mesh(new THREE.BoxGeometry(0.2, 1.0, 0.2), M('#8a5a2b'), sx, 0.5 + i * 1.0 - 0.5, -i * 1.2, p.parent); }
  // bread on windowsills (2020)
  const loaves = Array.from({ length: 10 }, () => { const l = prop(mesh(new THREE.CapsuleGeometry(0.45, 1.0, 6, 12), M('#d9a05b'), 0, 0, 0)); l.rotation.z = Math.PI / 2; scene.add(l); return l; });
  const steam = L.burst(30, '#ffffff', 0.2, 1, 3, -1, 1.4, true);
  // pool + floats (summer 2023)
  const pool = L.pool(0, 6, 14, 18);
  const floats = Array.from({ length: 4 }, (_, i) => { const f = prop(mesh(new THREE.TorusGeometry(1.2, 0.45, 12, 24), M(['#ff70a6', '#ffd166', '#4cc9f0', '#7dffb0'][i]), 0, 0, 0)); f.rotation.x = Math.PI / 2; scene.add(f); return f; });
  // gliders (OG drop)
  const glider = () => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.ConeGeometry(2.6, 1.2, 10, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide }), 0, 8.4, 0, g); mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), M('#555'), 0, 6.6, 0, g); return g; };
  const gliders = Array.from({ length: 8 }, glider);
  const gliderCols = ['#e63946', '#ffd166', '#4cc9f0', '#7dffb0', '#c77dff', '#ff9f1c', '#ff70a6', '#ffffff']; gliders.forEach((g, i) => (g.children[0].material = new THREE.MeshStandardMaterial({ color: gliderCols[i], side: THREE.DoubleSide })));
  // calendar boards
  const calBoard = (txt, col) => L.board(7, 7.5, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = '700 70px Fredoka'; g.textAlign = 'center'; g.fillText('THIS YEAR', w / 2, 82); g.fillStyle = '#2b2b2b'; g.font = '700 170px Fredoka'; g.fillText(txt, w / 2, 330); for (let i = 0; i < 4; i++) { g.fillStyle = '#c9c9c9'; g.beginPath(); g.arc(80 + i * 120, 20, 14, 0, 7); g.fill(); } });
  const cals = [['2016', '#e63946'], ['2017', '#ff9f1c'], ['2018', '#7dd14a'], ['2020', '#4c7dff'], ['2023', '#ff70a6'], ['TODAY', '#2b2b2b']].map(([t, c]) => calBoard(t, c));
  const showCal = (i, pos = [-15.6, 13, -40], ry = Math.PI / 2) => { const b = cals[i]; b.visible = true; b.position.set(...pos); b.rotation.set(0, ry, (i % 2 ? 0.04 : -0.04)); };
  const sign = (txt, col) => L.board(3.2, 1.6, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
  const signs = crowd.map((c, i) => sign(i % 2 ? '2023!' : '2016!', i % 2 ? '#ff70a6' : '#e63946'));
  const podium = L.podium('MAYOR');
  // porch: grandma's rocking chair in front of house L24
  const PORCH = [-13.2, 0.3, 24];

  // ================================================================= cast placement
  const SQ = (i, w = 4, cx = 0, cz = -6) => [cx - (w - 1) * 1.6 + (i % w) * 3.2, 0.1, cz - Math.floor(i / w) * 3.6];
  const day = (o) => ({ light: 'day', center: [0, 0, -6], span: 45, ...o });

  // L0 everybody lives in the past
  S(0, { light: 'golden', center: [0, 0, -6], span: 45, set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'grin' }); if (i % 3 === 0) dab(c); else if (i % 3 === 1) handSpin(c, t, i); else { c.armR.rotation.x = -1.3; } }); showCal(0, [0, 9, -16], 0); }, cam: cam([0, 6, 18], [0, 5.5, 12], [0, 5, -8], 60), tint: 'rgba(255,200,120,0.12)' });
  // L1 every day is a different year
  S(tw(1), day({ set(lt, u, t) { const i = Math.floor(lt * 6) % 6; showCal(i, [0, 4, 60], 0); }, cam: cam([0, 4, 68], [0, 4, 67], [0, 4, 60], 50) }));
  // L2 2016: dab, mayor flips bottles
  S(tw(2), day({ set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'grin' }); if (lt > 0.4 + (i % 4) * 0.08) dab(c); }); }, cam: cam([0, 4.5, 12], [0, 5, 9], [0, 4, -8], 60), overlay: title('MONDAY', '2016', '#e63946') }));
  S(tw(2, 5), day({ set(lt, u, t) { pose(crowd[2], { pos: [0, 0.1, -6], rot: 0, face: 'grin' }); dab(crowd[2]); }, cam: headCam(crowd[2], 5.5, 0.6, -0.6, 52), overlay: pop('DAB', 0.7, 0.22, 0.12, 1.0) }));
  const flipShot = (t, lt) => { podium.visible = true; podium.position.set(-13.2, 0, -40); podium.rotation.y = Math.PI / 2; pose(mayor, { pos: [-15.3, 1.0, -40], rot: Math.PI / 2, face: lt > 0.75 ? 'grin' : 'open' }); mayor.armR.rotation.x = -1.4; const k = clamp(lt / 0.75); btl.visible = true; btl.position.set(-12.9, 3.6 + Math.sin(k * Math.PI) * 3.5, -40.3); btl.rotation.set(0, 0, -k * Math.PI * 2); };
  S(tw(2, 6), day({ center: [-14, 0, -40], set(lt, u, t) { flipShot(t, lt); }, cam: cam([-5, 6, -34], [-6, 6, -35], [-13, 5, -40], 52), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.78) pop('NO WAY', 0.5, 0.24, -0.08, 0.9, '#7dffb0')(ctx, lt - 0.78, W, H, SC); } }));
  // L3 2017: fidget spinners, grandma has forty
  S(tw(3), day({ set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: 'open' }); c.armR.rotation.x = -1.3; handSpin(c, t, i); }); }, cam: cam([3, 4.5, 10], [2.5, 4.5, 8], [0, 3.5, -8], 58), overlay: title('TUESDAY', '2017', '#ff9f1c') }));
  S(tw(3, 6), { light: 'day', center: PORCH, span: 30, set(lt, u, t) { chair.position.set(PORCH[0] - 0.5, 0.3, PORCH[2]); chair.rotation.y = Math.PI / 2; pose(grandma, { pos: [PORCH[0] - 0.4, 0.3 + 1.0, PORCH[2]], rot: Math.PI / 2, face: 'grin', sit: true }); grandma.armL.rotation.x = -1.2; grandma.armR.rotation.x = -1.2; const n = Math.min(40, Math.floor(lt * 50) + 8); for (let i = 0; i < n; i++) { const a = i * 2.39, r = 1.2 + (i % 8) * 0.35; spin(spinners[i], new THREE.Vector3(PORCH[0] + 2 + Math.cos(a) * r * 0.6, 1.5 + (i % 7) * 0.7, PORCH[2] + Math.sin(a) * r), t, i, Math.PI / 2 + Math.sin(i) * 0.3); } }, cam: cam([PORCH[0] + 9, 5, PORCH[2] + 4], [PORCH[0] + 8, 5, PORCH[2] + 3.5], [PORCH[0] + 1, 4, PORCH[2]], 55), overlay: pop('x40', 0.72, 0.22, 0.1, 1.1, '#ffd166') });
  // L4 2018: Fortnite — bushes + stairs to nowhere
  const bushField = (t) => bushes.forEach((b, i) => { b.visible = true; b.position.set(-11 + (i % 4) * 6.5 + (i > 3 ? 3 : 0), 0, 10 - Math.floor(i / 4) * 8); b.rotation.y = Math.sin(t * 0.8 + i) * 0.15; b.scale.setScalar(0.95 + Math.sin(t * 3 + i) * 0.03); });
  S(tw(4), day({ center: [0, 0, 6], set(lt, u, t) { bushField(t); }, cam: cam([0, 5, 26], [0, 4.5, 22], [0, 2, 4], 58), overlay: title('WEDNESDAY', '2018', '#7dd14a') }));
  S(tw(4, 5), day({ center: [0, 0, 6], set(lt, u, t) { bushField(t); }, cam: () => ({ p: [-11 + 2, 3.0, 10 + 8.5], l: [-11, 2.2, 10], fov: 48 }) }));
  S(tw(4, 10), day({ center: [0, 10, -10], set(lt, u, t) { stairs.visible = true; stairs.position.set(4.5, 0, 0); const n = Math.min(26, Math.floor(lt * 18) + 4); planks.forEach((p, i) => (p.visible = i < n)); pose(gary, { pos: [4.5, 0.9 + (n - 1) * 1.0, -(n - 1) * 1.2], rot: Math.PI, face: 'grin' }); gary.armR.rotation.x = -1.3 - Math.max(0, Math.sin(t * 14)) * 0.4; }, cam: cam([-8, 7, 8], [-9, 10, 6], [4.5, 14, -14], 60) }));
  // L5 2020: nobody leaves; bread; sus
  const homes = [['R24', 1], ['L24', -1], ['R8', 1], ['L8', -1], ['R-8', 1]];
  S(tw(5), { light: 'grey', center: [0, 0, 10], span: 45, set(lt, u, t) { homes.forEach(([k, s], i) => { const z = parseInt(k.slice(1)); loaves[i].visible = true; loaves[i].position.set(s * 15.2, 2.2, z - 3); loaves[i + 5].visible = true; loaves[i + 5].position.set(s * 15.2, 2.2, z + 3); }); }, cam: u => ({ p: [mix(-3, 3, u), 7, 34], l: [0, 3, 6], fov: 60 }), overlay: title('THURSDAY', '2020', '#4c7dff') });
  S(tw(5, 8), { light: 'grey', center: [14, 0, 24], span: 30, set(lt, u, t) { loaves[0].visible = true; loaves[0].position.set(15.2, 2.2, 21); steam.update((t * 1.1) % 1.4, [15.0, 2.6, 21]); pose(crowd[4], { pos: [14.6, 0.3, 26.5], rot: -Math.PI / 2, face: 'grin' }); crowd[4].armR.rotation.x = -1.3; }, cam: cam([4, 5, 19], [4.5, 5, 19.3], [15, 3, 23.5], 56) });
  S(tw(5, 12), { light: 'grey', center: [14, 0, 8], span: 30, set(lt, u, t) { pose(crowd[5], { pos: [14.4, 0.3, 8], rot: -Math.PI / 2, face: 'tired' }); crowd[5].head.rotation.y = Math.sin(t * 3) * 0.4; }, cam: headCam(crowd[5], 4.2, 0.4, 0, 44), tint: 'rgba(255,0,0,0.12)', overlay: pop('SUS', 0.5, 0.22, -0.1, 1.2, '#ff4d4d') });
  // L6 summer 2023: pink sky, pool, no homework
  const poolParty = (t) => { pool.visible = true; floats.forEach((f, i) => { f.visible = true; f.position.set(-3 + (i % 2) * 6, 0.7 + Math.sin(t * 2 + i) * 0.1, 2 + Math.floor(i / 2) * 7); }); crowd.slice(0, 4).forEach((c, i) => { pose(c, { pos: [-3 + (i % 2) * 6, -0.9, 2 + Math.floor(i / 2) * 7], rot: Math.PI / 2 * (i % 2 ? -1 : 1), face: 'grin', armsUp: 0.4 }); }); crowd.slice(4).forEach((c, i) => pose(c, { pos: [-9.5 + (i % 2) * 19, 0.1, 0 + i * 3], rot: (i % 2 ? -1 : 1) * Math.PI / 2, face: 'grin', cheer: 1.4, t: t + i })); };
  S(tw(6), { light: 'pink', center: [0, 0, 6], span: 40, set(lt, u, t) { poolParty(t); }, cam: cam([0, 12, 26], [0, 10, 22], [0, 1, 4], 58), overlay: title('FRIDAY', 'SUMMER 2023', '#ff70a6') });
  S(tw(6, 11), { light: 'pink', center: [0, 0, 6], span: 40, set(lt, u, t) { poolParty(t); }, cam: headCam(crowd[0], 4.4, 1, 0.3, 46), overlay: pop('NO HOMEWORK', 0.5, 0.2, -0.06, 0.8, '#ffffff') });
  // L7 Fortnite OG came back; everybody was twelve again
  const drop = (t, lt) => gliders.forEach((g, i) => { const c = crowd[i]; const y = Math.max(0.1, 40 - lt * 18 - i * 2); pose(c, { pos: [-10 + (i % 4) * 6.5, y, -2 - Math.floor(i / 4) * 8], rot: 0, face: 'grin', armsUp: 2.9 }); g.visible = y > 0.2; g.position.set(c.root.position.x, y, c.root.position.z); });
  S(tw(7), day({ center: [0, 10, -6], set(lt, u, t) { drop(t, lt); }, cam: cam([0, 4, 22], [0, 6, 20], [0, 18, -6], 62), overlay: title('SATURDAY', 'OG', '#4cc9f0') }));
  S(tw(7, 5), day({ set(lt, u, t) { crowd.forEach((c, i) => pose(c, { pos: SQ(i), rot: 0, face: 'grin', cheer: 2.4, t: t + i * 0.2 })); updConfetti(t, [0, 0, -6], true); }, cam: cam([2, 5, 12], [1.5, 5.5, 10], [0, 4, -8], 60), overlay: pop('12 AGAIN', 0.5, 0.22, -0.08, 1.0, '#e8ff3a') }));
  // L8-9 me: stuck in today; nobody wants to live here
  S(tw(8), { light: 'grey', center: [0, 0, 6], span: 40, set(lt, u, t) { pose(hero, { pos: [0, 0.1, 6], rot: 0, face: 'smile', wave: true, t }); showCal(5, [0, 5, -3], 0); }, cam: cam([2, 4.5, 16], [1.5, 4.5, 14], [0, 4.5, 4], 52) });
  S(tw(9), { light: 'grey', center: [0, 0, 6], span: 60, set(lt, u, t) { pose(hero, { pos: [0, 0.1, 6], rot: 0, face: 'sad' }); }, cam: u => ({ p: [0, mix(6, 30, ease(u)), mix(14, 30, u)], l: [0, 2, 0], fov: 58 }) });
  // L10-11 the calendar broke; every year at once
  S(tw(10), day({ center: [-20, 10, -40], set(lt, u, t) { const i = Math.floor(lt * 14) % 6; showCal(i); }, cam: cam([-4, 9, -30], [-5, 10, -31], [-15.6, 13, -40], 50), shake: 0.3, flash: true }));
  S(tw(11), day({ set(lt, u, t) { crowd.forEach((c, i) => { pose(c, { pos: SQ(i), rot: 0, face: ['grin', 'shock', 'open'][i % 3] }); if (i % 3 === 0) dab(c); else if (i % 3 === 1) handSpin(c, t, i); else flail(c, t, i); }); bushField(t); pool.visible = true; btl.visible = true; btl.position.set(0, 6 + Math.sin(t * 5) * 2, -2); btl.rotation.z = t * 8; }, cam: cam([-6, 6, 18], [6, 7, 16], [0, 3, -4], 62), shake: 0.4, overlay: yearRain }));
  // L12 pick one year forever
  S(tw(12), day({ center: [-14, 0, -40], set(lt, u, t) { podium.visible = true; podium.position.set(-13.2, 0, -40); podium.rotation.y = Math.PI / 2; pose(mayor, { pos: [-15.3, 1.0, -40], rot: Math.PI / 2, face: 'open', point: true }); mayor.armR.rotation.x = -2.0; }, cam: headCam(mayor, 6, 0.8, -0.4, 52), overlay: pop('PICK ONE', 0.5, 0.22, -0.06, 1.0, '#ffffff') }));
  // L13 fighting
  S(tw(13), day({ set(lt, u, t) { crowd.forEach((c, i) => { const side = i % 2 ? 1 : -1; const p = [side * 4.5, 0.1, -2 - Math.floor(i / 2) * 3]; pose(c, { pos: p, rot: -side * Math.PI / 2, face: 'frown' }); c.armR.rotation.x = -2.6 + Math.sin(t * 10 + i) * 0.3; const sg = signs[i]; sg.visible = true; sg.position.copy(wpos(c.armR, [0, -2.6, 0])); sg.position.y += 1.6; sg.rotation.set(0, -side * Math.PI / 2, Math.sin(t * 10 + i) * 0.15); }); }, cam: cam([0, 5.5, 5], [0, 5.8, 3], [0, 5, -6], 64), shake: 0.25 }));
  // L14-16 ask grandma
  const porch = (t, gface = 'smile', hface = 'smile') => { chair.position.set(PORCH[0] - 0.5, 0.3, PORCH[2]); chair.rotation.y = Math.PI / 2; pose(grandma, { pos: [PORCH[0] - 0.4, 0.3 + 1.0, PORCH[2]], rot: Math.PI / 2, face: gface, sit: true }); chair.rotation.z = Math.sin(t * 1.6) * 0.06; pose(hero, { pos: [PORCH[0] + 2.6, 0.3, PORCH[2] + 2.6], rot: -Math.PI / 2 + 0.6, face: hface }); };
  S(tw(14), { light: 'golden', center: PORCH, span: 30, set(lt, u, t) { porch(t); }, cam: cam([PORCH[0] + 10, 4.5, PORCH[2] - 4], [PORCH[0] + 9, 4.6, PORCH[2] - 3.5], [PORCH[0] + 1, 3.8, PORCH[2] + 1], 54) });
  S(tw(15), { light: 'golden', center: PORCH, span: 30, set(lt, u, t) { porch(t, 'smile'); }, cam: headCam(grandma, 4.6, 0.6, 0, 44), dramatic: true });
  S(tw(16), { light: 'golden', center: PORCH, span: 30, set(lt, u, t) { porch(t, 'smile', 'open'); }, cam: headCam(hero, 4.4, 0.4, 0, 44), dramatic: true });
  // L17 so we picked today
  const party = (t) => { crowd.forEach((c, i) => pose(c, { pos: SQ(i, 4, 0, -8), rot: 0, face: 'grin', cheer: i % 2 ? 1.8 : 0, wave: i % 2 === 0, t: t + i * 0.3 })); pose(hero, { pos: [-1.4, 0.1, -1], rot: 0, face: 'grin' }); pose(grandma, { pos: [1.4, 0.1, -1], rot: 0, face: 'grin' }); pose(gary, { pos: [5, 0.1, -3], rot: -0.3, face: 'grin', wave: true, t }); pose(mayor, { pos: [-5, 0.1, -3], rot: 0.3, face: 'grin' }); };
  S(tw(17), { light: 'golden', center: [0, 0, -6], span: 45, set(lt, u, t) { party(t); showCal(5, [0, 9, -18], 0); updConfetti(t, [0, 0, -6], true); }, cam: u => ({ p: [mix(-5, 5, u), 6, 16], l: [0, 4, -6], fov: 60 }) });
  // L18 okay, we kept the fidget spinners
  S(tw(18), { light: 'golden', center: [0, 0, -6], span: 45, set(lt, u, t) { party(t); [hero, grandma, ...crowd].forEach((c, i) => { c.armR.rotation.x = -1.3; handSpin(c, t, i); }); }, cam: cam([0, 5, 8], [0, 5, 6.5], [0, 4, -2], 56), overlay: pop('OKAY…', 0.5, 0.2, -0.06, 0.8, '#ffffff') });
  // L19 comment the year
  S(tw(19), { light: 'golden', center: [0, 0, -6], span: 45, set(lt, u, t) { party(t); [hero, grandma, ...crowd].forEach((c, i) => { c.armR.rotation.x = -1.3; handSpin(c, t, i); }); updConfetti(t, [0, 0, -6], true); }, cam: cam([0, 4.5, 10], [0, 5, 8], [0, 4.2, -2], 58), overlay: cta });

  // per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { chair.position.set(0, -50, 0); planks.forEach(p => (p.visible = true)); st.call(this, lt, u, t); };
  });

  return { emph: ['past', 'year', 'sixteen', 'dabs', 'bottles', 'seventeen', 'fidget', 'spinners', 'forty', 'eighteen', 'fortnite', 'bushes', 'nowhere', 'twenty', 'bread', 'sus', 'summer', 'pink', 'pool', 'homework', 'og', 'twelve', 'today', 'calendar', 'broke', 'once', 'forever', 'fighting', 'grandma', 'best', 'love', 'okay', 'comment'] };
}
