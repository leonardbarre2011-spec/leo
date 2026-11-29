// Episode: "hypergamy is the law" — taken literally: you may only date someone higher (altitude). v2 style.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, houses, updConfetti, V2, drawClock } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  PRESETS.basement = { top: '#2a2018', bot: '#2a2018', sun: '#ffd9a0', sunI: 0.5, hs: '#c8a880', hg: '#3a2a20', hI: 1.0, fog: '#1a140f', elev: 1.3, az: 0.6, night: false, exp: 1.2 };
  PRESETS.dirt = { top: '#3a2a1c', bot: '#3a2a1c', sun: '#ffe2b8', sunI: 1.3, hs: '#ffe0b0', hg: '#6a4a2a', hI: 1.5, fog: '#2a1c12', elev: 1.5, az: 0.6, night: false, exp: 1.2 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const txtOv = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.6) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.25 : 1.25 - Math.min(0.25, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.3) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${130 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };

  // ================================================================= altitude tags + hearts
  function makeTag() { const c = { cv: document.createElement('canvas'), last: '' }; c.cv.width = 512; c.cv.height = 128; c.g = c.cv.getContext('2d'); c.tex = new THREE.CanvasTexture(c.cv); c.tex.colorSpace = THREE.SRGBColorSpace; c.spr = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: c.tex, transparent: true, depthWrite: false, fog: false }))); c.spr.scale.set(4.2, 1.05, 1); scene.add(c.spr);
    c.set = (ch, m) => { const txt = (m >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(m)) + ' m'; const col = m >= 0 ? '#7dffb0' : '#ff7a7a'; if (txt !== c.last) { const g = c.g; g.clearRect(0, 0, 512, 128); g.font = '700 80px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#1b1b1b'; g.strokeText(txt, 256, 66); g.fillStyle = col; g.fillText(txt, 256, 66); c.tex.needsUpdate = true; c.last = txt; } const p = ch.root.position; c.spr.visible = true; c.spr.position.set(p.x, p.y + 7.4, p.z); };
    return c; }
  const tags = Array.from({ length: 12 }, makeTag); let ti = 0; const tag = (c, m) => tags[ti++ % tags.length].set(c, m ?? c.root.position.y / 2);
  const heartTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ff4d8d'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(4, 36, 4, 10, 20, 10); g.bezierCurveTo(28, 10, 32, 18, 32, 22); g.bezierCurveTo(32, 18, 36, 10, 44, 10); g.bezierCurveTo(60, 10, 60, 36, 32, 56); g.fill(); g.strokeStyle = '#1b1b1b'; g.lineWidth = 3; g.stroke(); });
  const hearts = Array.from({ length: 16 }, () => { const s = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, fog: false }))); scene.add(s); return s; }); let hi = 0;
  const heartsAt = (p, t, n = 4, r = 2) => { for (let i = 0; i < n; i++) { const s = hearts[hi++ % hearts.length]; const k = (t * 0.6 + i / n) % 1; s.visible = true; s.position.set(p.x + Math.sin(i * 2.3 + t) * r * 0.6, p.y + k * 3, p.z + Math.cos(i * 1.7) * r * 0.4); s.scale.setScalar(0.8 + Math.sin(k * Math.PI) * 0.6); s.material.opacity = Math.sin(k * Math.PI); } };
  const heartLine = (a, b, t) => { for (let i = 0; i < 5; i++) { const s = hearts[hi++ % hearts.length]; const k = ((t * 0.5 + i / 5) % 1); s.visible = true; s.position.set(mix(a.x, b.x, k), mix(a.y, b.y, k) + Math.sin(k * Math.PI) * 1.5, mix(a.z, b.z, k)); s.scale.setScalar(0.9); s.material.opacity = 1; } };
  const headW = (c) => wpos(c.head, [0, 1.2, 0]);

  // ================================================================= props
  const lawBoard = L.board(6, 7, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2b2b'; g.textAlign = 'center'; g.font = '700 70px Fredoka'; g.fillText('TOWN LAW #1', w / 2, 90); g.font = '500 44px Fredoka'; g.fillText('You may only date', w / 2, 190); g.fillText('someone', w / 2, 245); g.font = '700 90px Fredoka'; g.fillStyle = '#c1121f'; g.fillText('HIGHER', w / 2, 345); g.fillStyle = '#555'; g.font = '500 32px Fredoka'; g.fillText('(we mean altitude)', w / 2, 410); g.fillStyle = '#c1121f'; g.beginPath(); g.arc(w - 90, h - 70, 46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 26px Fredoka'; g.fillText('MAYOR', w - 90, h - 62); });
  const lawBoard2 = L.board(6, 7, (g, w, h) => { g.drawImage(lawBoard.material[4].map.image, 0, 0); g.strokeStyle = '#c1121f'; g.lineWidth = 8; g.font = '700 40px Fredoka'; g.fillStyle = '#c1121f'; g.save(); g.translate(w / 2, h - 150); g.rotate(-0.08); g.fillText('*unless you dig??', 0, 0); g.restore(); });
  const stilts = (key, H) => { const hs = houses[key]; const g = prop(new THREE.Group()); scene.add(g); g.position.copy(hs.position); for (const x of [-4, 4]) for (const z of [-3.5, 3.5]) mesh(rb(0.7, H, 0.7, 0.1), M('#8a5a2b'), x, H / 2, z, g); for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.3, 0.3, Math.hypot(7, H) ), M('#6b4226'), s * 4, H / 2, 0, g); b.rotation.x = Math.atan2(H, 7); } return { g, hs, H }; };
  const STILT = [['R24', 9], ['L24', 14], ['R8', 6], ['L8', 18], ['R-8', 11], ['L-8', 7], ['R40', 4]].map(([k, h]) => stilts(k, h));
  const liftAll = () => STILT.forEach(s => { s.g.visible = true; s.hs.position.y = s.H; });
  const ladder = (h) => { const g = prop(new THREE.Group()); scene.add(g); for (const x of [-0.7, 0.7]) mesh(rb(0.22, h, 0.22, 0.05), M('#c9a36b'), x, h / 2, 0, g); for (let y = 0.6; y < h; y += 0.9) mesh(new THREE.BoxGeometry(1.4, 0.15, 0.15), M('#c9a36b'), 0, y, 0, g); return g; };
  const bedTop = (g, h) => { mesh(rb(2.8, 0.5, 5.5, 0.15), M('#7b4b2a'), 0, h + 0.25, 1.6, g); mesh(rb(2.6, 0.4, 5.2, 0.2), M('#ffffff'), 0, h + 0.65, 1.6, g); mesh(rb(2.7, 0.5, 3.4, 0.25), M('#4f7cff'), 0, h + 0.9, 2.4, g); };
  const ladBeds = [[-4, 30, 14], [4, 16, 18], [-4, -2, 12]].map(([x, z, h]) => { const g = ladder(h); g.position.set(x, 0, z); bedTop(g, h); g.H = h; return g; });
  // balloon
  const balloon = prop(new THREE.Group()); scene.add(balloon);
  { const tex = canvasTex(512, 256, (g, w, h) => { const c = ['#e63946', '#ffd166', '#4cc9f0', '#ffffff', '#ff70a6', '#06d6a0']; for (let i = 0; i < 12; i++) { g.fillStyle = c[i % 6]; g.fillRect(i * w / 12, 0, w / 12, h); } }); const env = mesh(new THREE.SphereGeometry(6, 32, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), 0, 9.5, 0, balloon); env.scale.y = 1.2; mesh(new THREE.ConeGeometry(3.2, 3.2, 24, 1, true), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide }), 0, 3.3, 0, balloon).rotation.x = Math.PI;
    mesh(rb(3.4, 2.2, 3.4, 0.2), M('#a0703c'), 0, -1.1, 0, balloon); for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { const r = mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.4, 4), M('#5a3a22'), x * 0.8, 2, z * 0.8, balloon); r.rotation.set(z * 0.08, 0, -x * 0.08); } const fl = glow('#ffb347', 3, 0.9); fl.position.y = 1.6; balloon.add(fl); }
  // trampoline
  const tramp = prop(new THREE.Group()); scene.add(tramp); { const r = mesh(new THREE.TorusGeometry(3, 0.25, 10, 32), M('#2a6fdb'), 0, 1.4, 0, tramp); r.rotation.x = Math.PI / 2; const m = mesh(new THREE.CircleGeometry(2.8, 32), M('#1b1b1b'), 0, 1.35, 0, tramp); m.rotation.x = -Math.PI / 2; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.4, 6), M('#888'), Math.cos(a) * 2.8, 0.7, Math.sin(a) * 2.8, tramp); } }
  const stiltL = prop(mesh(rb(0.25, 6, 0.25, 0.05), M('#8a5a2b'), 0, -3.4, 0, hero.legL)); const stiltR = prop(mesh(rb(0.25, 6, 0.25, 0.05), M('#8a5a2b'), 0, -3.4, 0, hero.legR));
  const shovel = (c) => { const g = prop(new THREE.Group()); g.position.set(0, -1.9, 0.3); c.armR.add(g); mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 8), M('#8a5a2b'), 0, -1.2, 0, g); mesh(rb(0.9, 1.0, 0.1, 0.05), M('#9aa3ad', { metalness: 0.6 }), 0, -3.1, 0.1, g); return g; };
  const heroShovel = shovel(hero), garyShovel = shovel(gary);
  const dirt = L.burst(40, '#7a4e2d', 0.25, 4, 6, 18, 0.9);
  // basement
  const BS = [600, 0, -600];
  { const g = new THREE.Group(); g.position.set(...BS); scene.add(g); const brick = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#8a4a32'; c.fillRect(0, 0, w, h); c.fillStyle = '#a65b3e'; for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) c.fillRect(x * 64 + (y % 2) * 32 + 3, y * 16 + 3, 58, 11); }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(4, 2);
    const wm = new THREE.MeshStandardMaterial({ map: brick, side: THREE.BackSide, roughness: 0.95 }); mesh(new THREE.BoxGeometry(14, 6.5, 12), [wm, wm, M('#3a3028', { side: THREE.BackSide }), M('#5a4a3a', { side: THREE.BackSide }), wm, wm], 0, 3.25, 0, g).castShadow = false;
    const win = mesh(new THREE.PlaneGeometry(2.2, 0.9), new THREE.MeshBasicMaterial({ color: '#cfe8ff' }), 0, 5.6, -5.95, g); for (let i = -1; i <= 1; i++) mesh(new THREE.BoxGeometry(0.08, 0.9, 0.1), M('#333'), i * 0.6, 5.6, -5.9, g);
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), M('#222'), 1, 5.9, 0, g); mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff1c4' }), 1, 5.2, 0, g); const gl = glow('#ffcf7a', 6, 0.9); gl.position.set(1, 5.2, 0); g.add(gl);
    mesh(rb(3, 0.8, 5.5, 0.2), M('#6b5a4a'), -4.5, 0.4, -2, g); mesh(rb(2.8, 0.4, 5.2, 0.2), M('#c9b79a'), -4.5, 0.95, -2, g); for (let i = 0; i < 3; i++) mesh(rb(1.6, 1.4, 1.6, 0.08), M('#c8955a'), 4.8 - i * 0.3, 0.7 + i * 1.4, -4.5, g); }
  // the dig: shaft far away + the girl's cave below
  const SH = [-1200, 0, 0], DEEP = -130;
  const dirtTex = canvasTex(256, 256, (c, w, h) => { const cols = ['#6b4a2b', '#7a5532', '#5e4026', '#8a6038', '#4f3620']; for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 5]; c.fillRect(0, i * 32, w, 32); } const r = rand(5); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(160,160,160,0.6)'; c.beginPath(); c.arc(r() * w, r() * h, 2 + r() * 5, 0, 7); c.fill(); } }); dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping; dirtTex.repeat.set(3, 12);
  const shaftG = new THREE.Group(); shaftG.position.set(...SH); scene.add(shaftG);
  mesh(new THREE.CylinderGeometry(4, 4, -DEEP + 4, 32, 1, true), new THREE.MeshStandardMaterial({ map: dirtTex, side: THREE.BackSide, roughness: 1 }), 0, DEEP / 2, 0, shaftG).castShadow = false;
  { const bot = mesh(new THREE.CircleGeometry(4, 32), M('#4f3620'), 0, DEEP, 0, shaftG); bot.rotation.x = -Math.PI / 2; const hole2 = mesh(new THREE.CircleGeometry(1.4, 24), M('#0b0806'), 1.5, DEEP + 0.03, 0.5, shaftG); hole2.rotation.x = -Math.PI / 2; const gr = mesh(new THREE.RingGeometry(4, 200, 48), M('#5fb547', { side: THREE.DoubleSide }), 0, 0.02, 0, shaftG); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.0; }
  const torch = (y, a) => { const g = glow('#ffb347', 5, 0.85); g.position.set(Math.cos(a) * 3.6, y, Math.sin(a) * 3.6); shaftG.add(g); }; for (let y = -10; y > DEEP; y -= 18) torch(y, y * 0.3);
  // hide the shaft's green ground plane (only used as the yard) where the hole is
  const CAVE = [SH[0], DEEP - 22, SH[2]];
  { const g = new THREE.Group(); g.position.set(...CAVE); scene.add(g); const cm = new THREE.MeshStandardMaterial({ map: dirtTex, side: THREE.BackSide, roughness: 1 }); const sp = mesh(new THREE.SphereGeometry(12, 32, 20), cm, 0, 4, 0, g); sp.scale.y = 0.6; sp.castShadow = false;
    const fl = mesh(new THREE.CircleGeometry(11.5, 32), M('#6b4a2b'), 0, 0.02, 0, g); fl.rotation.x = -Math.PI / 2; const rug = mesh(new THREE.CircleGeometry(4, 32), M('#c0392b'), 0, 0.05, 0, g); rug.rotation.x = -Math.PI / 2;
    L.stringLights(g, [-9, 7, -4], [9, 7, -4], 20, 1.5, true); L.stringLights(g, [-8, 7, 3], [8, 7, 3], 18, 1.2);
    mesh(rb(5, 1.3, 2, 0.3), M('#8e44ad'), 0, 0.9, -5, g); mesh(rb(5, 2, 0.6, 0.3), M('#7d3c98'), 0, 1.8, -6, g);
    const tbl = mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 20), M('#a0703c'), 0, 2.2, -1.5, g); mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.1, 8), M('#7a4e2d'), 0, 1.05, -1.5, g); mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8), M('#fff3d6'), 0, 2.6, -1.5, g); const cgl = glow('#ffb347', 2.5, 0.95); cgl.position.set(0, 3.0, -1.5); g.add(cgl);
    const rl = new THREE.Group(); rl.position.set(1.5, 0, 0.5); g.add(rl); for (const x of [-0.5, 0.5]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 22, 6), M('#c9a36b'), x, 11, 0, rl); for (let y = 1; y < 22; y += 1.2) mesh(new THREE.BoxGeometry(1.0, 0.1, 0.1), M('#c9a36b'), 0, y, 0, rl);
    const lp = glow('#ffcf7a', 9, 0.7); lp.position.set(-6, 5, -3); g.add(lp); }
  const girl = V2.makeChar2({ skin: '#f1c27d', shirt: '#ffd166', pants: '#3d405b', hair: 'long', hairColor: '#5a3a22', shoes: '#f4f4f4', sole: '#ff70a6', belt: false, face: 'smile' }); prop(girl.root);
  const chimGirl = crowd[7];

  // ================================================================= shots
  const day = (o) => ({ light: 'day', center: [0, 0, 10], span: 60, ...o });
  // L0 hypergamy is the law
  S(0, day({ set(lt, u, t) { liftAll(); ladBeds.forEach(g => (g.visible = true)); balloon.visible = true; balloon.position.set(6, 34, -6); }, cam: u => ({ p: [mix(-14, -6, u), 14, 60], l: [0, 10, 8], fov: 60 }) }));
  S(tw(0, 6), day({ set(lt, u, t) { lawBoard.visible = true; lawBoard.position.set(0, 4, 60); }, cam: cam([0, 4, 67.5], [0, 4, 66.5], [0, 4, 60], 50), flash: true }));
  // L1 date someone higher
  const coupleA = (t) => { pose(crowd[4], { pos: [3, 9.1, 18], rot: -0.4, face: 'grin', wave: true, t }); pose(crowd[0], { pos: [-2, 0.1, 18], rot: 0.5, face: 'grin', wave: true, t: t + 1 }); ladBeds[1].visible = true; crowd[4].root.position.set(4, 16.9, 17); };
  S(tw(1), day({ set(lt, u, t) { coupleA(t); ti = 0; hi = 0; tag(crowd[4], 34); tag(crowd[0], 0); heartLine(headW(crowd[0]), headW(crowd[4]), t); }, cam: cam([-10, 6, 34], [-9, 7, 32], [1, 9, 17], 58) }));
  // L2 by higher, the mayor means altitude
  S(tw(2, 4), day({ center: [-20, 10, -40], set(lt, u, t) { pose(mayor, { pos: [-23, 30.3, -40], rot: Math.PI / 2, face: 'grin', point: true }); mayor.armR.rotation.x = -2.6; ti = 0; tag(mayor, 61); }, cam: cam([-8, 27, -32], [-9, 28, -33], [-22, 33, -40], 52) }));
  S(tw(2, 6), day({ set(lt, u, t) { liftAll(); }, cam: u => ({ p: [0.5, 2, 30], l: [0, mix(10, 60, ease(u)), 0], fov: 62 }), overlay: txtOv('ALTITUDE', 0.5, 0.3, -0.06, 1.0) }));
  // L3-4 everybody lives up: stilts, ladders
  S(tw(3), day({ set(lt, u, t) { liftAll(); ladBeds.forEach(g => (g.visible = true)); }, cam: u => ({ p: [mix(24, 12, u), 20, mix(50, 40, u)], l: [0, 8, 10], fov: 58 }) }));
  S(tw(4), day({ center: [-20, 0, 24], set(lt, u, t) { liftAll(); ti = 0; pose(crowd[2], { pos: [-15.6, 14.3, 24], rot: Math.PI / 2, face: 'grin', wave: true, t }); tag(crowd[2], 28); }, cam: cam([-4, 4, 38], [-5, 4.5, 36], [-19, 12, 24], 58) }));
  S(tw(4, 3), day({ center: [4, 0, 16], set(lt, u, t) { ladBeds.forEach(g => (g.visible = true)); pose(crowd[3], { pos: [4, 16.9, 18], rot: 0, face: 'sleep' }); crowd[3].root.rotation.x = -Math.PI / 2; crowd[3].root.position.set(4, 17.5, 20.5); ti = 0; }, cam: cam([12, 10, 30], [11, 11, 28], [4, 13, 17], 56) }));
  // L5 grandma's balloon, three boyfriends
  const BAL = [4, 36, -10];
  const gmaBalloon = (t) => { balloon.visible = true; balloon.position.set(BAL[0], BAL[1] + Math.sin(t) * 0.5, BAL[2]); pose(grandma, { pos: [BAL[0], BAL[1] - 2.0 + Math.sin(t) * 0.5, BAL[2] + 0.5], rot: 0.3, face: 'wink' }); grandma.armR.rotation.z = 2.4; };
  S(tw(5), day({ center: [4, 20, -10], set(lt, u, t) { gmaBalloon(t); ti = 0; tag(grandma, 72); }, cam: cam([16, 30, 14], [14, 33, 10], [4, 36, -10], 55) }));
  S(tw(5, 8), day({ center: [4, 0, -10], set(lt, u, t) { gmaBalloon(t); ti = 0; hi = 0; [oldMan, crowd[1], crowd[5]].forEach((c, i) => { pose(c, { pos: [BAL[0] - 4 + i * 4, 0.1, BAL[2] + 8], rot: Math.PI - 0.2 + i * 0.2, face: 'grin', wave: true, t: t + i }); c.head.rotation.x = -0.6; heartsAt(headW(c), t + i, 2, 1); }); }, cam: cam([14, 5, 12], [13, 5.5, 11], [4, 10, -4], 64), overlay: txtOv('x3', 0.72, 0.2, 0.1, 1.1, '#ff70a6') }));
  // L6 mayor on the clock tower, never single
  S(tw(6), day({ center: [-20, 10, -40], set(lt, u, t) { pose(mayor, { pos: [-23, 30.3, -40], rot: Math.PI / 2, face: 'grin', wave: true, t }); ti = 0; hi = 0; tag(mayor, 61); heartsAt(headW(mayor), t, 6, 2); }, cam: cam([-6, 24, -30], [-7, 26, -31], [-22, 32, -40], 52) }));
  S(tw(6, 9), day({ center: [-20, 10, -40], set(lt, u, t) { pose(mayor, { pos: [-23, 30.3, -40], rot: Math.PI / 2 + 0.3, face: 'tired' }); hi = 0; heartsAt(headW(mayor), t, 8, 3); }, cam: headCam(mayor, 5, 0.6, -0.2, 50) }));
  // L7 Gary on his roof, girl on a chimney
  const ROOF = (() => { const h = houses['R24'].children[0].geometry.parameters.height; return h; })();
  const garyRoof = (t, lt) => { liftAll(); const base = 9; pose(gary, { pos: [20, base + ROOF + 3.8, 21], rot: -Math.PI / 2, face: 'grin', wave: true, t }); pose(chimGirl, { pos: [20 + 1.5, base + ROOF + 4.5 - 1.5, 24 + 2.8], rot: -Math.PI / 2 - 0.5, face: 'smile', sit: true }); ti = 0; hi = 0; tag(gary, 10); tag(chimGirl, 12); heartLine(headW(gary), headW(chimGirl), t); };
  S(tw(7), day({ center: [20, 10, 24], set(lt, u, t) { garyRoof(t, lt); }, cam: cam([4, 14, 34], [5, 15, 33], [20, 19, 23], 52) }));
  S(tw(7, 8), day({ center: [20, 10, 24], set(lt, u, t) { garyRoof(t, lt); }, cam: cam([11, 21, 30], [11.5, 21, 29.5], [20.5, 20.5, 25.5], 46) }));
  // L8-9 me: the basement, lowest guy in town
  S(tw(8), { light: 'basement', room: true, center: BS, span: 20, set(lt, u, t) { pose(hero, { pos: [BS[0] - 1, 0, BS[2] + 1], rot: 0.2, face: 'smile', wave: true, t }); ti = 0; tag(hero, -3); }, cam: cam([BS[0] + 3, 4.5, BS[2] + 5.5], [BS[0] + 2.5, 4.5, BS[2] + 5], [BS[0] - 1, 4.2, BS[2] + 1], 58) });
  S(tw(9), day({ center: [0, 0, 10], set(lt, u, t) { liftAll(); ti = 0; [[crowd[2], [-15.6, 14.3, 24]], [crowd[4], [4, 16.9, 17]], [mayor, [-23, 30.3, -40]]].forEach(([c, p]) => { pose(c, { pos: p, rot: 0, face: 'smile' }); tag(c); }); pose(hero, { pos: [8, -0.4, 2], rot: 0, face: 'sad' }); tag(hero, -3); }, cam: u => ({ p: [mix(14, 10, u), 7, 16], l: [6, 4, 0], fov: 58 }) }));
  // L10 legally, nobody
  S(tw(10), day({ set(lt, u, t) { lawBoard.visible = true; lawBoard.position.set(0, 4, 60); }, cam: cam([0, 4.5, 66], [0, 4.4, 65], [0, 3.6, 60], 48) }));
  S(tw(10, 4), { light: 'basement', room: true, center: BS, span: 20, set(lt, u, t) { pose(hero, { pos: [BS[0] - 4.5, 1.1, BS[2] - 1], rot: 0.6, face: 'sad', sit: true }); }, cam: headCam(hero, 4.2, 0.4, 0, 44), dramatic: true });
  // L11 ladder broke
  const LAD = ladder(12); const LAD2 = ladder(6);
  S(tw(11), day({ center: [10, 0, 8], set(lt, u, t) { liftAll(); LAD.visible = true; LAD.position.set(10.5, 0, 8); LAD.rotation.set(0, 0, 0); pose(hero, { pos: [10.5, 8.5 + lt * 1.5, 8.8], rot: Math.PI, face: 'smile', walk: 1.4, t }); hero.armL.rotation.x = -2.4; hero.armR.rotation.x = -2.4; }, cam: cam([2, 5, 18], [3, 6, 17], [10.5, 9, 8], 55) }));
  S(tw(11, 4), day({ center: [10, 0, 8], set(lt, u, t) { liftAll(); const k = easeOut(clamp(lt / 0.5)); LAD2.visible = true; LAD2.position.set(10.5, 0, 8); LAD.visible = true; LAD.scale.y = 0.5; LAD.position.set(10.5 + k * 3, 6 - k * 5, 8); LAD.rotation.z = -k * 1.4; pose(hero, { pos: [10.5 + k * 2, mix(10, 0.2, k * k), 8.8], rot: Math.PI, face: 'shock', flail: k < 1, t }); }, cam: cam([2, 5, 18], [2.5, 5, 17.5], [11, 6, 8], 55), shake: 0.4 }));
  // L12 stilts, wind
  S(tw(12), day({ center: [0, 0, 6], set(lt, u, t) { pose(hero, { pos: [0, 6.0, 6], rot: 0, face: 'grin', walk: 0.8, t }); stiltL.visible = stiltR.visible = true; hero.root.rotation.z = Math.sin(t * 3) * 0.08; }, cam: cam([5, 6, 18], [4.5, 6.5, 17], [0, 6, 6], 55) }));
  S(tw(12, 3), day({ center: [0, 0, 6], set(lt, u, t) { const k = easeOut(clamp(lt / 0.6)); pose(hero, { pos: [k * 4, 6.0 * (1 - k * k), 6], rot: 0, face: 'shock', flail: true, t }); stiltL.visible = stiltR.visible = true; hero.root.rotation.z = -k * 1.4; }, cam: cam([5, 6, 18], [5, 5, 18], [1, 5, 6], 55), shake: 0.5, overlay: txtOv('WHOOSH', 0.35, 0.25, -0.15, 0.8, '#ffffff') }));
  // L13 trampoline, arrested
  const cop = crowd[1];
  S(tw(13), day({ center: [0, 0, 10], set(lt, u, t) { tramp.visible = true; tramp.position.set(0, 0, 10); const b = Math.abs(Math.sin(t * 3.2)); pose(hero, { pos: [0, 1.4 + b * 14, 10], rot: 0, face: 'grin', armsUp: b * 2.8 }); ti = 0; tag(hero, b * 7); }, cam: cam([8, 3, 26], [7, 4, 24], [0, 8, 10], 60) }));
  S(tw(13, 4), day({ center: [0, 0, 10], set(lt, u, t) { tramp.visible = true; tramp.position.set(0, 0, 10); pose(hero, { pos: [0, 1.4, 10], rot: 0.4, face: 'shock', armsUp: 2.8 }); pose(cop, { pos: [3.2, 0.1, 13], rot: -2.4, face: 'frown', point: true }); }, cam: cam([-3, 4.5, 20], [-2.5, 4.6, 19], [1.5, 4.2, 11], 52), overlay: txtOv('ARRESTED', 0.5, 0.28, -0.12, 0.95, '#ff4d4d') }));
  S(tw(13, 5), day({ center: [0, 0, 10], set(lt, u, t) { pose(cop, { pos: [3.2, 0.1, 13], rot: -2.4, face: 'frown' }); cop.armR.rotation.x = -1.6; cop.head.rotation.y = Math.sin(t * 6) * 0.3; }, cam: headCam(cop, 4.2, 0.4, 0, 44) }));
  // L14 the other way
  S(tw(14), { light: 'basement', room: true, center: BS, span: 20, set(lt, u, t) { pose(hero, { pos: [BS[0] - 1, 0, BS[2] + 1], rot: 0, face: 'frown' }); hero.head.rotation.x = 0.6 * ease(u); }, cam: headCam(hero, 4.4, 0.4, 0.3, 46), dramatic: true });
  // L15-16 digging: 10, 50, 100 feet
  const dig = (y, t, face = 'frown') => { pose(hero, { pos: [SH[0] + 0.5, y, SH[2]], rot: 0.3, face }); heroShovel.visible = true; hero.armR.rotation.x = -0.4 - Math.max(0, Math.sin(t * 8)) * 0.9; hero.armL.rotation.x = -0.8; dirt.update((t * 1.3) % 0.9, [SH[0] + 1.2, y + 0.5, SH[2] + 0.8]); };
  S(tw(15), { light: 'dirt', center: [SH[0], 0, 0], span: 30, set(lt, u, t) { dig(-1.5, t); }, cam: cam([SH[0] + 6, 7, SH[2] + 8], [SH[0] + 5, 7, SH[2] + 7], [SH[0], 1, SH[2]], 55) });
  const depthShot = (i, y, label) => S(tw(16, i * 2), { light: 'dirt', fog: [30, 200], center: [SH[0], y, 0], span: 30, set(lt, u, t) { dig(y, t); }, cam: () => ({ p: [SH[0] + 0.2, y + 14, SH[2] + 0.4], l: [SH[0] + 0.5, y, SH[2]], fov: 60 }), overlay: txtOv(label, 0.5, 0.82, -0.06, 1.0, '#ffffff') });
  depthShot(0, -12, '10 FT'); depthShot(1, -55, '50 FT'); depthShot(2, DEEP, '100 FT');
  // L17 the bottom: another hole
  S(tw(17), { light: 'dirt', fog: [30, 200], center: [SH[0], DEEP, 0], span: 30, set(lt, u, t) { pose(hero, { pos: [SH[0] - 1.5, DEEP, SH[2] - 0.5], rot: 0.9, face: 'open' }); hero.head.rotation.x = 0.6; heroShovel.visible = true; }, cam: cam([SH[0] - 1, DEEP + 8, SH[2] + 3], [SH[0] - 0.8, DEEP + 7, SH[2] + 2.6], [SH[0] + 1, DEEP, SH[2] + 0.4], 58) });
  S(tw(17, 9), { light: 'dirt', fog: [30, 200], center: [SH[0], DEEP, 0], span: 30, set(lt, u, t) { }, cam: () => ({ p: [SH[0] + 1.5, DEEP + 5, SH[2] + 0.6], l: [SH[0] + 1.5, DEEP - 10, SH[2] + 0.5], fov: 58 }), dramatic: true });
  // L18-19 a girl, even lower
  const caveScene = (t, gf = 'smile', hf = 'shock') => { pose(girl, { pos: [CAVE[0] - 2, CAVE[1], CAVE[2] - 1], rot: 0.5, face: gf }); pose(hero, { pos: [CAVE[0] + 1.3, CAVE[1] + 1.0, CAVE[2] + 1.3], rot: -0.9, face: hf }); hero.armL.rotation.x = -2.4; };
  S(tw(18), { light: 'cozy', room: true, center: CAVE, span: 30, set(lt, u, t) { caveScene(t); girl.setFace(lt > 0.6 ? 'wink' : 'smile'); }, cam: cam([CAVE[0] - 4, CAVE[1] + 4.5, CAVE[2] + 9], [CAVE[0] - 3.5, CAVE[1] + 4.5, CAVE[2] + 8], [CAVE[0] - 0.5, CAVE[1] + 4, CAVE[2]], 56) });
  S(tw(18, 7), { light: 'cozy', room: true, center: CAVE, span: 30, set(lt, u, t) { caveScene(t, 'grin'); girl.armR.rotation.z = 2.5 + Math.sin(t * 12) * 0.3; hi = 0; heartsAt(headW(girl), t, 4, 1.5); }, cam: headCam(girl, 4.4, 0.4, 0, 44) });
  S(tw(19), { light: 'cozy', room: true, center: CAVE, span: 30, set(lt, u, t) { caveScene(t); ti = 0; tag(girl, -122); tag(hero, -118); }, cam: cam([CAVE[0] + 4, CAVE[1] + 7, CAVE[2] + 11], [CAVE[0] + 3.5, CAVE[1] + 7, CAVE[2] + 10], [CAVE[0], CAVE[1] + 6.5, CAVE[2]], 64) });
  // L20 legally I'm the higher one
  S(tw(20), { light: 'cozy', room: true, center: CAVE, span: 30, set(lt, u, t) { caveScene(t, 'grin', 'grin'); ti = 0; hi = 0; tag(girl, -122); tag(hero, -118); heartLine(headW(girl), headW(hero), t); }, cam: cam([CAVE[0] + 5, CAVE[1] + 7, CAVE[2] + 10], [CAVE[0] + 4.5, CAVE[1] + 7, CAVE[2] + 9.5], [CAVE[0], CAVE[1] + 6.5, CAVE[2]], 64), overlay: txtOv('LEGAL ✓', 0.5, 0.2, -0.06, 0.9, '#7dffb0') });
  // L21 together for a month
  S(tw(21), { light: 'cozy', room: true, center: CAVE, span: 30, set(lt, u, t) { pose(girl, { pos: [CAVE[0] - 1.3, CAVE[1] + 1.2, CAVE[2] - 5], rot: 0, face: 'grin', sit: true }); pose(hero, { pos: [CAVE[0] + 1.3, CAVE[1] + 1.2, CAVE[2] - 5], rot: 0, face: 'grin', sit: true }); girl.armR.rotation.z = 0.8; hi = 0; heartsAt(new THREE.Vector3(CAVE[0], CAVE[1] + 6.5, CAVE[2] - 5), t, 6, 2.5); }, cam: cam([CAVE[0], CAVE[1] + 4.5, CAVE[2] + 6], [CAVE[0], CAVE[1] + 4.3, CAVE[2] + 4.5], [CAVE[0], CAVE[1] + 3.5, CAVE[2] - 5], 56) });
  // L22-23 mayor furious; the law didn't think of that
  S(tw(22), day({ center: [-20, 10, -40], set(lt, u, t) { pose(mayor, { pos: [-23, 30.3 + Math.abs(Math.sin(t * 10)) * 0.4, -40], rot: Math.PI / 2, face: 'frown' }); mayor.armL.rotation.x = -2.6 + Math.sin(t * 14) * 0.4; mayor.armR.rotation.x = -2.6 - Math.sin(t * 14) * 0.4; }, cam: headCam(mayor, 5, 0.6, -0.2, 50), shake: 0.35 }));
  S(tw(23), day({ set(lt, u, t) { lawBoard2.visible = true; lawBoard2.position.set(0, 4, 60); }, cam: cam([0, 4, 67.5], [0, 4, 66.5], [0, 4, 60], 50) }));
  // L24 Gary is digging now too
  S(tw(24), day({ center: [16, 0, 30], set(lt, u, t) { pose(gary, { pos: [13.5, -0.6, 37], rot: -0.7, face: 'grin' }); garyShovel.visible = true; gary.armR.rotation.x = -0.4 - Math.max(0, Math.sin(t * 9)) * 0.9; dirt.update((t * 1.4) % 0.9, [14.3, 0.3, 37.8]); }, cam: cam([6, 4.5, 45], [6.5, 4.4, 44], [13.5, 3, 37], 52) }));

  // per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { STILT.forEach(s2 => (s2.hs.position.y = 0)); LAD.scale.y = 1; drawClock(10, 10); ti = 0; hi = 0; st.call(this, lt, u, t); };
  });

  return { emph: ['hypergamy', 'law', 'higher', 'altitude', 'up', 'stilts', 'ladders', 'balloon', 'three', 'boyfriends', 'clock', 'tower', 'single', 'roof', 'chimney', 'basement', 'lowest', 'nobody', 'broke', 'wind', 'trampoline', 'arrested', 'other', 'digging', 'ten', 'fifty', 'hundred', 'another', 'hole', 'girl', 'lower', 'month', 'furious', 'gary', 'too'] };
}
