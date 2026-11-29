// Episode: "you get a daily amount of views" — Viewtown (new set), falling sky digits, Max saves the town. v2, max animation.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, updConfetti } = A;
  const L = lib(A);
  PRESETS.neon = { top: '#0a0630', bot: '#3a1a6a', sun: '#b8a8ff', sunI: 0.9, hs: '#9a8ae0', hg: '#2a2040', hI: 1.3, fog: '#1a1040', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.noon = { top: '#2f86e6', bot: '#cfeaff', sun: '#fff4dc', sunI: 2.8, hs: '#dcefff', hg: '#8a8a7a', hI: 1.2, fog: '#d8ecff', elev: 1.2, az: 0.5, night: false, exp: 1.08 };
  PRESETS.alarm = { top: '#6a1a3a', bot: '#ff8a5a', sun: '#ffc8a0', sunI: 2.2, hs: '#ffc0b0', hg: '#6a4a40', hI: 1.25, fog: '#e08a7a', elev: 1.0, az: 0.5, night: false, exp: 1.1 };
  PRESETS.golden = { top: '#4a5ab0', bot: '#ffb070', sun: '#ffc890', sunI: 2.1, hs: '#ffd8b0', hg: '#6a5a40', hI: 1.35, fog: '#f0a880', elev: 0.35, az: -0.4, night: false, exp: 1.12 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; return { p: [e.x + f[0] * dist + r[0] * dx, e.y + dy, e.z + f[1] * dist + r[1] * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const orbit = (c, r, h, a0, a1, fov = 58) => (u) => { const a = mix(a0, a1, ease(u)); return { p: [c[0] + Math.cos(a) * r, h, c[2] + Math.sin(a) * r], l: [c[0], c[1], c[2]], fov }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const follow = (at) => (ctx, lt, W, H, SC) => { const k = lt - at; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  const glitch = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 24) + 3); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['rgba(255,0,120,0.16)', 'rgba(0,220,255,0.16)', 'rgba(255,230,0,0.12)'][i % 3]; ctx.fillRect(0, r() * H, W, 14 + r() * 70); } };
  const speed = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 30) + 7); ctx.save(); ctx.translate(W / 2, H / 2); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, r0 = H * (0.32 + r() * 0.1), r1 = r0 + H * (0.15 + r() * 0.25); ctx.lineWidth = 2 + r() * 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); };
  const desat = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(120,140,170,0.28)'; ctx.fillRect(0, 0, W, H); };
  const all = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f(ctx, lt, W, H, SC));

  // ================================================================= VIEWTOWN (x = 1500)
  const DT = [1500, 0, 0];
  { const g = new THREE.Group(); g.position.set(...DT); scene.add(g);
    const tile = canvasTex(128, 128, (c) => { c.fillStyle = '#b8b0a4'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#cfc8bc'; c.fillRect(3, 3, 59, 59); c.fillRect(66, 66, 59, 59); c.fillStyle = '#c4bcb0'; c.fillRect(66, 3, 59, 59); c.fillRect(3, 66, 59, 59); }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(120, 120);
    const gr = mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.85 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    const ring = mesh(new THREE.RingGeometry(38, 48, 64), M('#3b3d44', { roughness: 0.9 }), 0, 0.02, 0, g); ring.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 64; i += 2) { const a = i / 64 * Math.PI * 2; const d = mesh(new THREE.BoxGeometry(0.4, 0.05, 2.2), M('#f2c230'), Math.cos(a) * 43, 0.04, Math.sin(a) * 43, g); d.rotation.y = -a; }
  }
  const winTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#2a2f3a'; g.fillRect(0, 0, w, h); const r = rand(5); for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 16) { g.fillStyle = r() < 0.65 ? '#ffd98a' : '#3a4050'; g.fillRect(x, y, 10, 10); } });
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
  const bmats = ['#e8735a', '#7fb3d5', '#f2c46d', '#c3a6e0', '#90c2b8', '#f4a259', '#8fa9e8', '#e5989b'].map(c => { const t = winTex.clone(); t.needsUpdate = true; t.repeat.set(2, 5); return new THREE.MeshStandardMaterial({ color: c, map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.15, roughness: 0.7 }); });
  const bldg = [];
  { const r = rand(17); for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + r() * 0.08; const rad = 58 + (i % 3) * 18 + r() * 8; const w = 14 + r() * 8, h = 22 + r() * 70, d = 14 + r() * 8; const m = mesh(new THREE.BoxGeometry(w, h, d), bmats[i % bmats.length], DT[0] + Math.cos(a) * rad, h / 2, DT[2] + Math.sin(a) * rad); m.rotation.y = -a + Math.PI / 2; scene.add(m); mesh(new THREE.BoxGeometry(w + 0.6, 1.2, d + 0.6), M('#2b2b2b'), 0, h / 2 + 0.6, 0, m); bldg.push({ m, a, rad, h }); } }
  const setWindows = (k) => bmats.forEach(m => (m.emissiveIntensity = k));
  // billboards
  const bbs = [['1,204,553', '#ff4d8d'], ['TOP VIEWS', '#4cc9f0'], ['2,000,000', '#ffd166'], ['DAY 47', '#7dffb0'], ['VIEWTOWN', '#c77dff'], ['MIDNIGHT 00:00', '#ff9f1c']].map(([t, c], i) => { const b = L.board(16, 7, (g, w, h) => { g.fillStyle = '#0c0c14'; g.fillRect(0, 0, w, h); g.strokeStyle = c; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = c; g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 - 10); g.font = '500 40px Fredoka'; g.fillStyle = '#ffffff'; g.fillText('views', w / 2, h - 50); }); b.material[4].emissive = new THREE.Color('#ffffff'); b.material[4].emissiveMap = b.material[4].map; b.material[4].emissiveIntensity = 0.9; const B = bldg[i * 5 + 1]; b.userData = { B }; return b; });
  const showBB = () => bbs.forEach(b => { const { B } = b.userData; b.visible = true; const r = B.rad - 9.5; b.position.set(DT[0] + Math.cos(B.a) * r, Math.min(B.h - 6, 26), DT[2] + Math.sin(B.a) * r); b.rotation.y = -B.a - Math.PI / 2; });
  // the Counter Tower
  const TW = new THREE.Group(); TW.position.set(...DT); scene.add(TW);
  mesh(new THREE.CylinderGeometry(7, 8, 4, 32), M('#2b2f3a'), 0, 2, 0, TW); mesh(new THREE.CylinderGeometry(1.6, 2.2, 62, 16), M('#c9ced6', { metalness: 0.5, roughness: 0.3 }), 0, 35, 0, TW);
  for (let y = 5; y < 64; y += 1.3) mesh(new THREE.BoxGeometry(1.6, 0.15, 0.15), M('#ffd166'), 0, y, 2.45, TW); for (const x of [-0.8, 0.8]) mesh(new THREE.BoxGeometry(0.15, 60, 0.15), M('#ffd166'), x, 34, 2.45, TW);
  const rings = [18, 34, 50].map((y, i) => { const r = mesh(new THREE.TorusGeometry(5 - i, 0.35, 10, 40), new THREE.MeshBasicMaterial({ color: ['#ff4d8d', '#4cc9f0', '#7dffb0'][i] }), 0, y, 0, TW); r.rotation.x = Math.PI / 2; return r; });
  mesh(new THREE.CylinderGeometry(5, 5, 0.8, 24), M('#2b2f3a'), 0, 66.4, 0, TW); const btn = mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.9, 24), new THREE.MeshStandardMaterial({ color: '#e10600', emissive: '#7a0000', emissiveIntensity: 0.6 }), 0, 67.2, 0, TW);
  const btnLabel = L.board(4, 1.3, (g, w, h) => { g.fillStyle = '#1b1b1b'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4d4d'; g.font = '700 90px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RESET', w / 2, h / 2 + 4); });
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 10, 6), M('#888'), 0, 72, -2, TW); const tipGlow = glow('#ff4d4d', 4, 0.9); tipGlow.position.set(DT[0], 77, DT[2] - 2); scene.add(tipGlow);
  const towerAnim = (t, spd = 1) => rings.forEach((r, i) => { r.rotation.z = t * spd * (i % 2 ? -1 : 1) * 0.8; r.position.y = [18, 34, 50][i] + Math.sin(t * 2 + i) * 0.6; });
  // sandwich stand
  const SW = [DT[0] + 20, 0, DT[2] + 14]; let standSign;
  { const g = new THREE.Group(); g.position.set(...SW); g.rotation.y = -Math.PI / 3; scene.add(g); mesh(rb(6, 2.6, 2.4, 0.15), M('#ffffff'), 0, 1.3, 0, g); mesh(new THREE.BoxGeometry(6.6, 0.4, 3.2), L.label(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff9f1c'; c.fillRect(i * w / 8, 0, w / 8, h); } }), 0, 5.2, 0.3, g); for (const x of [-2.9, 2.9]) mesh(new THREE.BoxGeometry(0.2, 5, 0.2), M('#ddd'), x, 2.6, -0.9, g); const sg = L.board(5, 1.4, (c, w, h) => { c.fillStyle = '#ff9f1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 90px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SANDWICH', w / 2, h / 2 + 4); }); g.add(sg); sg.position.set(0, 6.3, 0.8); standSign = sg; }
  // lamps + planters around the plaza
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.13; const x = DT[0] + Math.cos(a) * 34, z = DT[2] + Math.sin(a) * 34; mesh(new THREE.CylinderGeometry(0.2, 0.25, 7, 8), M('#2b2b2b'), x, 3.5, z); const gl = glow('#ffd98a', 4.5, 0.75); gl.position.set(x, 7.2, z); scene.add(gl); L.planter(scene, DT[0] + Math.cos(a + 0.26) * 30, 0, DT[2] + Math.sin(a + 0.26) * 30, 3, -a); }

  // ================================================================= 7-segment digits (giant 3D numbers)
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function digit(n, col) {
    const g = prop(new THREE.Group()); scene.add(g); const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.4 }); const W = 4, H = 7, th = 0.9;
    const segs = { a: [0, H / 2, W, th], d: [0, -H / 2, W, th], g: [0, 0, W, th], b: [W / 2, H / 4, th, H / 2], c: [W / 2, -H / 4, th, H / 2], f: [-W / 2, H / 4, th, H / 2], e: [-W / 2, -H / 4, th, H / 2] };
    g.segs = {}; for (const [k, [x, y, w, h]] of Object.entries(segs)) { const m = mesh(rb(w, h, 1.2, 0.3), mat, x, y, 0, g); g.segs[k] = m; m.userData.home = m.position.clone(); }
    g.set = (d) => { for (const k in g.segs) g.segs[k].visible = SEG[d].includes(k); };
    g.set(n); g.mat = mat; g.add(glow(col, 9, 0.5)); return g;
  }
  const SKYNUM = '2048071';
  const sky = SKYNUM.split('').map((d, i) => { const g = digit(+d, ['#ff4d8d', '#ffd166', '#4cc9f0', '#7dffb0', '#c77dff', '#ff9f1c', '#ffffff'][i]); g.scale.setScalar(2.2); return g; });
  const SKY0 = (i) => new THREE.Vector3(DT[0] - 33 + i * 11, 95, DT[2] - 30);
  const skyShow = (t, crack = 0) => sky.forEach((g, i) => { g.visible = true; const p = SKY0(i); g.position.set(p.x + (crack ? Math.sin(t * 40 + i) * crack * 0.6 : 0), p.y + Math.sin(t * 1.5 + i) * 0.6, p.z); g.rotation.set(0, 0, crack ? Math.sin(t * 33 + i) * 0.05 * crack : 0); Object.values(g.segs).forEach((m, k) => { m.position.copy(m.userData.home); if (crack) { m.position.x += Math.sin(t * 50 + k + i) * 0.15 * crack; m.position.y += Math.cos(t * 45 + k) * 0.15 * crack; } }); g.mat.emissiveIntensity = crack ? 0.5 + Math.abs(Math.sin(t * 20 + i)) : 0.9; });
  // falling digits (separate, bigger)
  const fallers = [7, 0, 4, 9, 2].map((d, i) => { const g = digit(d, ['#ffd166', '#4cc9f0', '#ff4d8d', '#7dffb0', '#c77dff'][i]); g.scale.setScalar(1.6); return g; });
  const dust = [0, 1, 2, 3, 4].map(() => L.burst(60, '#d8d0c4', 0.7, 14, 4, 8, 1.2));
  const sparks = L.burst(60, '#ffe14d', 0.2, 12, 8, 16, 0.8, true);
  const shock = [0, 1, 2].map(() => { const r = prop(mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0)); r.rotation.x = -Math.PI / 2; scene.add(r); return r; });
  const crater = [0, 1, 2, 3, 4].map(() => { const c = prop(mesh(new THREE.CircleGeometry(5, 24), M('#4a4540'), 0, 0.06, 0)); c.rotation.x = -Math.PI / 2; scene.add(c); return c; });
  // fall(i, target, tImpact, t): before impact falls from the sky, after: lies tilted in a crater
  const fall = (i, tgt, tI, t, si = i % 3) => { const g = fallers[i]; g.visible = true; const k = t - tI; if (k < 0) { const h = Math.min(120, -k * 55); g.position.set(tgt[0], 7 + h, tgt[2]); g.rotation.set(Math.sin(t * 2 + i) * 0.3, t * 0.8 + i, Math.cos(t * 1.7 + i) * 0.3); } else { g.position.set(tgt[0], 5.5, tgt[2]); g.rotation.set(0.35, i, 0.4); crater[i].visible = true; crater[i].position.set(tgt[0], 0.06, tgt[2]); dust[i].update(k, [tgt[0], 0.6, tgt[2]]); if (k < 0.7) { const s = shock[si]; s.visible = true; s.position.set(tgt[0], 0.3, tgt[2]); s.scale.setScalar(1 + k * 40); s.material.opacity = 0.8 * (1 - k / 0.7); } } return k; };

  // ================================================================= people
  const extras = Array.from({ length: 10 }, (_, i) => { const hs = ['spiky', 'short', 'curly', 'long']; const c = V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524', '#e0ac69'][i % 5], shirt: ['#ff70a6', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff', '#ff9f1c', '#e63946', '#2a9d8f', '#f4a261', '#90be6d'][i], pants: ['#2b2d42', '#3d405b', '#264653', '#4a4e69'][i % 4], hair: hs[i % 4], hairColor: ['#1b1b1b', '#6e3c1c', '#c0702a', '#ededed', '#2b1a0f'][i % 5], shoes: '#f4f4f4', sole: ['#e63946', '#118ab2', '#ffd166'][i % 3], face: 'smile' }); prop(c.root); return c; });
  const npcs = [...crowd, ...extras];
  const phoneFor = (c) => { const g = prop(new THREE.Group()); g.position.set(0, -1.95, 0.5); c.armR.add(g); mesh(rb(0.62, 1.1, 0.12, 0.08), M('#1b1b1b', { roughness: 0.3 }), 0, 0, 0, g); const s = mesh(new THREE.PlaneGeometry(0.54, 0.98), new THREE.MeshBasicMaterial({ color: '#7fb2ff' }), 0, 0, -0.07, g); s.rotation.y = Math.PI; const gl = glow('#7fb2ff', 2.2, 0.5); gl.position.set(0, 0.2, -0.5); g.add(gl); return g; };
  const phones = new Map(npcs.map(c => [c, phoneFor(c)]));
  const chat = (t, i) => Math.max(0, Math.sin(t * 11 + i * 1.7) * Math.sin(t * 3.3 + i)) * 1.1;
  // counters (sprites) above heads
  function makeCounter() { const c = { cv: document.createElement('canvas'), last: '' }; c.cv.width = 512; c.cv.height = 128; c.g = c.cv.getContext('2d'); c.tex = new THREE.CanvasTexture(c.cv); c.tex.colorSpace = THREE.SRGBColorSpace; c.spr = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: c.tex, transparent: true, depthWrite: false, fog: false }))); c.spr.scale.set(4.4, 1.1, 1); scene.add(c.spr);
    c.set = (ch, txt, col, sc = 1, dy = 0) => { if (txt + col !== c.last) { const g = c.g; g.clearRect(0, 0, 512, 128); g.font = '700 78px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#1b1b1b'; g.strokeText(txt, 256, 66); g.fillStyle = col; g.fillText(txt, 256, 66); c.tex.needsUpdate = true; c.last = txt + col; } const p = ch.root.position; c.spr.visible = true; c.spr.position.set(p.x, p.y + 7.6 + dy, p.z); c.spr.scale.set(4.4 * sc, 1.1 * sc, 1); }; return c; }
  const counters = Array.from({ length: 24 }, makeCounter); let ci = 0;
  const counter = (ch, txt, col = '#ffffff', sc = 1, dy = 0) => counters[ci++ % counters.length].set(ch, txt, col, sc, dy);
  const VIEWS = npcs.map((_, i) => [1204553, 87, 3412, 640, 18877, 230051, 9, 77104, 512, 4096, 66, 1020, 300441, 12, 8800, 145, 2250, 70][i % 18]);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  // muted icon
  const mutedTex = canvasTex(128, 128, (g) => { g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(26, 50); g.lineTo(46, 50); g.lineTo(70, 30); g.lineTo(70, 98); g.lineTo(46, 78); g.lineTo(26, 78); g.closePath(); g.fill(); g.strokeStyle = '#ff4d4d'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(82, 48); g.lineTo(106, 80); g.moveTo(106, 48); g.lineTo(82, 80); g.stroke(); });
  const muted = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: mutedTex, transparent: true, depthWrite: false, fog: false }))); scene.add(muted);
  const mute = (c, t, dy = 0) => { muted.visible = true; const p = c.root.position; muted.position.set(p.x + 1.9, p.y + 7.4 + dy + Math.sin(t * 4) * 0.12, p.z); muted.scale.setScalar(1.4 + Math.abs(Math.sin(t * 6)) * 0.12); };
  // sky beams (midnight)
  const beams = Array.from({ length: 14 }, (_, i) => { const m = prop(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.6, 120, 16, 1, true), new THREE.MeshBasicMaterial({ color: ['#ff4d8d', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff'][i % 5], transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); scene.add(m); return m; });
  const beam = (i, c, k = 1) => { const b = beams[i]; b.visible = true; const p = c.root.position; b.position.set(p.x, 60, p.z); b.material.opacity = 0.18 * k; b.scale.set(1, 1, 1); };
  const sandwich = L.sandwich(); scene.add(sandwich);
  const freeze = prop(mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, fog: false }), 0, 0, 0)); scene.add(freeze);

  // ambient plaza life: everyone moves
  const plaza = (t, mode = 'walk', exclude = []) => {
    npcs.forEach((c, i) => {
      if (exclude.includes(c)) return;
      const lane = 14 + (i % 4) * 5, dir = i % 2 ? 1 : -1, sp = 0.05 + (i % 3) * 0.015; const a = i * 0.7 + t * sp * dir;
      const p = [DT[0] + Math.cos(a) * lane, 0.1, DT[2] + Math.sin(a) * lane];
      if (mode === 'walk' || mode === 'phones') { pose(c, { pos: p, rot: Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), face: 'smile', walk: 1.3, t: t + i }); if (mode === 'phones') { phones.get(c).visible = true; c.armR.rotation.x = -1.25; c.head.rotation.x = 0.45; c.setFace('tired'); } else V2.talker(c, t, chat(t, i) * (i % 3 === 0 ? 1 : 0.2), ['smile', 'happy', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); }
      else if (mode === 'look') { pose(c, { pos: [DT[0] + Math.cos(i * 0.5) * (10 + (i % 3) * 3), 0.1, DT[2] + 30 + Math.sin(i * 0.5) * 4 + (i % 3) * 2], rot: Math.PI + Math.sin(i) * 0.25, face: 'open' }); V2.talker(c, t, 0, i % 2 ? 'shock' : 'smile', 'idle', i); }
    });
  };
  const H = (x, z) => [DT[0] + x, 0.1, DT[2] + z];

  // ================================================================= shots
  const night = (o) => ({ light: 'neon', center: DT, span: 60, fog: [80, 400], ...o });
  const noon = (o) => ({ light: 'noon', center: DT, span: 60, fog: [120, 500], ...o });
  const alarm = (o) => ({ light: 'alarm', center: DT, span: 60, fog: [100, 450], ...o });
  const W8 = (ctx) => {};
  // L0 midnight: beams + numbers
  S(0, night({ set(lt, u, t) { setWindows(1.3); showBB(); towerAnim(t); plaza(t, 'walk'); ci = 0; npcs.slice(0, 14).forEach((c, i) => { const k = clamp((lt - 0.4 - i * 0.12) / 0.3); if (k > 0) { beam(i, c, k); counter(c, fmt(VIEWS[i]), ['#ff4d8d', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff'][i % 5], 0.6 + k * 0.4); } }); }, cam: orbit([DT[0], 6, DT[2]], 34, 14, 0.4, 1.4, 60), overlay: pop('00:00', 0.5, 0.18, -0.04, 1.0, '#ffffff') }));
  // L1 random
  S(tw(1), night({ set(lt, u, t) { setWindows(1.3); showBB(); plaza(t, 'walk'); ci = 0; const c = npcs[2]; pose(c, { pos: H(0, 20), rot: 0, face: 'shock' }); V2.talker(c, t, 0, 'shock', 'both', 2); counter(c, fmt(Math.floor(rand(Math.floor(t * 20))() * 9999999)), '#ffd166', 1.3, 0.4); beam(0, c, 1); }, cam: headCam(npcs[2], 6, 0.5, 0.6, 54), overlay: glitch }));
  // L2 a million: everybody listens
  const listen = (t, star, val, col, nod = 0.15) => { pose(star, { pos: H(0, 18), rot: 0, face: 'smile' }); V2.talker(star, t, chat(t, 9) * 1.2, 'happy', 'both', 9); ci = 0; counter(star, fmt(val), col, 1.2); npcs.forEach((c, i) => { if (c === star) return; const a = -0.3 + (i / npcs.length) * (Math.PI + 0.6); const r = 7 + (i % 3) * 2.2; const p = H(Math.cos(a) * r, 18 + Math.sin(a) * r); pose(c, { pos: p, rot: Math.atan2(DT[0] - p[0], DT[2] + 18 - p[2]), face: 'open' }); c.head.rotation.x = Math.max(0, Math.sin(t * 5 + i)) * nod; V2.talker(c, t, 0, 'smile', 'idle', i); }); };
  S(tw(2), noon({ set(lt, u, t) { setWindows(0.15); showBB(); towerAnim(t); listen(t, npcs[0], 1000000, '#ffd166', 0.25); }, cam: orbit([DT[0], 6.5, DT[2] + 18], 8, 7.5, 1.9, 1.3, 58) }));
  // L3 a hundred: people kind of nod
  S(tw(3), noon({ set(lt, u, t) { setWindows(0.15); const c = npcs[1]; pose(c, { pos: H(6, 24), rot: -0.6, face: 'smile' }); V2.talker(c, t, chat(t, 3), 'smile', 'explain', 3); ci = 0; counter(c, '100', '#ffffff'); [npcs[3], npcs[4]].forEach((o, i) => { pose(o, { pos: H(2.5 + i * 4.5, 27.5), rot: Math.PI + (i ? 0.6 : -0.3), face: 'tired' }); o.head.rotation.x = Math.max(0, Math.sin(t * 2.2 + i)) * 0.25; o.head.rotation.y = 0.4; }); }, cam: cam([DT[0] + 17, 6, DT[2] + 19], [DT[0] + 16, 6, DT[2] + 20], [DT[0] + 5, 4.2, DT[2] + 25.5], 52) }));
  // L4 zero: nobody can hear you, not even your mom
  S(tw(4), noon({ set(lt, u, t) { setWindows(0.15); plaza(t, 'walk', [hero, npcs[4]]); pose(hero, { pos: H(-6, 22), rot: 0.5, face: 'smile' }); T(hero, t, 'worried', 'both', 1); ci = 0; counter(hero, '0', '#ff5a5a'); mute(hero, t); pose(npcs[4], { pos: H(-2.5, 25), rot: 0.2, face: 'smile' }); phones.get(npcs[4]).visible = true; npcs[4].armR.rotation.x = -1.25; npcs[4].head.rotation.x = 0.45; }, cam: cam([DT[0] - 2, 5, DT[2] + 35], [DT[0] - 2.5, 5, DT[2] + 32], [DT[0] - 4, 4, DT[2] + 23], 54), overlay: pop('mom', 0.66, 0.38, 0.1, 0.55, '#ffffff') }));
  // L5 Hi I'm Max. zero again (face-cam)
  S(tw(5), noon({ set(lt, u, t) { setWindows(0.15); showBB(); plaza(t, 'walk', [hero]); pose(hero, { pos: H(-8, 26), rot: 0.3, face: 'smile' }); T(hero, t, t < tw(5, 3) ? 'happy' : 'smug', t < tw(5, 3) ? 'wave' : 'shrug'); ci = 0; counter(hero, '0', '#ff5a5a', 0.8); mute(hero, t); }, cam: faceCam(hero, 5, 0.4, 52, 0.8), overlay: pop('DAY 47', 0.72, 0.2, 0.1, 0.7, '#ffffff') }));
  // L6 ordered a sandwich -> Gary
  const standScene = (t, lt) => { pose(hero, { pos: [SW[0] - 3, 0.1, SW[2] + 5], rot: 0.8, face: 'smile' }); ci = 0; counter(hero, '0', '#ff5a5a', 0.8); mute(hero, t); pose(gary, { pos: [SW[0] + 1.5, 0.1, SW[2] + 3.5], rot: 0.6, face: 'grin' }); counter(gary, '2,000,000', '#ffd166', 0.9); const vend = npcs[7]; pose(vend, { pos: [SW[0] + 0.2, 0.1, SW[2] - 1.4], rot: -Math.PI / 3 + 0.3, face: 'grin' }); V2.talker(vend, t, chat(t, 2), 'happy', 'explain', 2); const k = clamp((lt - 0.5) / 0.6); sandwich.visible = true; sandwich.scale.setScalar(1.1); sandwich.position.set(mix(SW[0] + 0.4, SW[0] - 0.4, k), 3.2, mix(SW[2] + 0.5, SW[2] + 4.6, k)); };
  S(tw(6), noon({ center: SW, set(lt, u, t) { standScene(t, lt); T(hero, t, 'smile', 'explain', 3); }, cam: cam([SW[0] + 5, 4.5, SW[2] + 14], [SW[0] + 4.5, 4.5, SW[2] + 13], [SW[0] - 1, 4, SW[2] + 4.5], 54) }));
  S(tw(6, 4), noon({ center: SW, set(lt, u, t) { standScene(t, 1.2); gary.armR.rotation.x = -1.4; sandwich.position.copy(wpos(gary.armR, [0, -2.2, 0.5])); T(hero, t, 'worried', 'idle', 3); }, cam: cam([SW[0] - 4, 4.6, SW[2] + 13], [SW[0] - 3.5, 4.6, SW[2] + 12], [SW[0] - 0.8, 4, SW[2] + 4.5], 50) }));
  // L7 Gary 2 million explaining sandwiches
  S(tw(7), noon({ set(lt, u, t) { setWindows(0.15); listen(t, gary, 2000000, '#ffd166', 0.3); gary.armR.rotation.x = -1.6; sandwich.visible = true; sandwich.position.copy(wpos(gary.armR, [0, -2.2, 0.5])); sandwich.rotation.y = t * 2; }, cam: orbit([DT[0], 6.5, DT[2] + 18], 8, 7.5, 1.2, 1.9, 56) }));
  // L8-9 when nobody hears you, you start watching; only one who saw it
  S(tw(8), noon({ set(lt, u, t) { setWindows(0.15); plaza(t, 'phones', [hero]); pose(hero, { pos: H(-8, 26), rot: 0.3, face: 'smile' }); T(hero, t, 'serious', 'think', 4); hero.head.rotation.y += Math.sin(t * 1.4) * 0.35; ci = 0; mute(hero, t); }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6) }));
  S(tw(9), noon({ set(lt, u, t) { skyShow(t, clamp(lt / 1.2) * 0.4); towerAnim(t); }, cam: u => ({ p: [DT[0] - 6, 3, DT[2] + 26], l: [DT[0], mix(40, 95, ease(u)), DT[2] - 30], fov: 62 }), overlay: (ctx, lt, W, H) => { if (lt > 0.8) glitch(ctx, lt, W, H); } }));
  // L10 at noon the numbers cracked
  S(tw(10), alarm({ set(lt, u, t) { skyShow(t, 1); towerAnim(t, 3); sparks.update((lt * 1.5) % 0.8, [DT[0] + Math.sin(t * 7) * 30, 95, DT[2] - 30]); }, cam: cam([DT[0], 60, DT[2] + 40], [DT[0], 70, DT[2] + 30], [DT[0], 95, DT[2] - 30], 58), shake: 0.4, overlay: glitch }));
  // L11 they started falling (slow motion)
  S(tw(11), alarm({ set(lt, u, t) { skyShow(t, 1); sky[2].visible = false; sky[5].visible = false; fallers.forEach((g, i) => { if (i < 2) { g.visible = true; const p = SKY0(i === 0 ? 2 : 5); g.position.set(p.x, p.y - lt * 10, p.z); g.rotation.set(lt * 0.4, lt * (i ? -0.6 : 0.6), lt * 0.3); } }); }, cam: cam([DT[0] + 10, 70, DT[2] + 30], [DT[0] + 8, 72, DT[2] + 26], [DT[0], 85, DT[2] - 30], 60), overlay: glitch }));
  // L12 giant digits crashing into town
  const IMP = [[18, 12], [-20, -6], [6, -26], [-26, 20], [26, -18]];
  S(tw(12), alarm({ set(lt, u, t) { setWindows(0.15); showBB(); IMP.forEach(([x, z], i) => fall(i, [DT[0] + x, 0, DT[2] + z], tw(12) + 0.3 + i * 0.28, t)); plaza(t, 'phones'); }, cam: u => ({ p: [DT[0] + mix(-40, -30, u), mix(26, 20, u), DT[2] + 46], l: [DT[0], 6, DT[2]], fov: 62 }), shake: 0.6, overlay: (ctx, lt, W, H) => { if ((lt % 0.28) < 0.06) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, W, H); } } }));
  S(tw(12, 2), alarm({ set(lt, u, t) { IMP.forEach(([x, z], i) => fall(i, [DT[0] + x, 0, DT[2] + z], tw(12) + 0.3 + i * 0.28, t)); plaza(t, 'phones'); }, cam: cam([DT[0] + 30, 3, DT[2] + 24], [DT[0] + 29, 3.5, DT[2] + 22], [DT[0] + 18, 6, DT[2] + 12], 56), shake: 0.7, flash: true }));
  // L13 everybody staring at their phones, nobody looked up
  S(tw(13), alarm({ set(lt, u, t) { IMP.forEach(([x, z], i) => fall(i, [DT[0] + x, 0, DT[2] + z], tw(12) + 0.3 + i * 0.28, t)); plaza(t, 'phones'); }, cam: cam([DT[0] + 4, 2.5, DT[2] + 36], [DT[0] + 3, 2.8, DT[2] + 33], [DT[0] + 2, 4, DT[2] + 22], 56) }));
  S(tw(13, 6), alarm({ set(lt, u, t) { plaza(t, 'phones'); const c = npcs[5]; fallers[3].visible = true; fall(3, [c.root.position.x + 8, 0, c.root.position.z - 10], tw(13, 6) + 2.0, t); }, cam: headCam(npcs[5], 6, 1.4, 1.2, 50) }));
  // L14 I screamed — zero views, nobody heard
  S(tw(14), alarm({ set(lt, u, t) { plaza(t, 'phones', [hero]); pose(hero, { pos: H(-8, 26), rot: 0.3, face: 'smile' }); T(hero, t, 'shock', 'both', 5); hero.armL.rotation.z = -2.4; hero.armR.rotation.z = 2.4; ci = 0; counter(hero, '0', '#ff5a5a', 0.8); mute(hero, t, 0); }, cam: faceCam(hero, 4.2, 0, 50, 0.6), shake: 0.3, overlay: pop('…', 0.5, 0.25, 0, 1.4, '#ffffff') }));
  // L15 stopped talking, and I ran (speed lines)
  S(tw(15), alarm({ set(lt, u, t) { plaza(t, 'phones', [hero]); pose(hero, { pos: H(mix(-8, 4, u), mix(26, 14, u)), rot: Math.PI * 0.75, face: 'frown', walk: 3.2, t }); hero.armL.rotation.x = Math.sin(t * 20) * 1.1; hero.armR.rotation.x = -Math.sin(t * 20) * 1.1; hero.lean = 0.3; hero.body.rotation.x = 0.25; IMP.forEach(([x, z], i) => fall(i, [DT[0] + x, 0, DT[2] + z], tw(12) + 0.3 + i * 0.28, t)); }, cam: u => { const p = hero.root.position; return { p: [p.x + 3, 2.2, p.z + 6], l: [p.x - 2, 3.5, p.z - 4], fov: 66 }; }, overlay: speed, shake: 0.15 }));
  // L16 grandma vs a falling seven
  const G7 = H(10, 2);
  S(tw(16), alarm({ center: G7, set(lt, u, t) { const k = easeOut(clamp(lt / 0.6)); pose(grandma, { pos: [G7[0] + k * 3.5, 0.1, G7[2] + k * 2], rot: 0.9, face: k > 0.3 ? 'shock' : 'smile' }); phones.get(npcs[0]); pose(hero, { pos: [G7[0] + 1.5 + k * 3, 0.1, G7[2] + 1 + k * 2], rot: 0.9, face: 'frown', walk: 3, t }); hero.armL.rotation.x = -1.4; fall(0, [G7[0], 0, G7[2]], tw(16) + 0.75, t); }, cam: cam([G7[0] + 12, 3, G7[2] + 14], [G7[0] + 11, 3.2, G7[2] + 13], [G7[0] + 2, 4.5, G7[2] + 1], 58), shake: 0.4, overlay: (ctx, lt, W, H) => { if (lt > 0.75 && lt < 0.9) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, W, H); } } }));
  // L17 Gary from under a zero, still explaining sandwiches
  const G0 = H(-14, 4);
  S(tw(17), alarm({ center: G0, set(lt, u, t) { const k = easeOut(clamp(lt / 0.7)); pose(gary, { pos: [G0[0] - k * 4, 0.1, G0[2] + k * 2.5], rot: Math.PI / 2, face: 'grin' }); V2.talker(gary, t, chat(t, 1) * 1.3, 'happy', 'explain', 1); gary.root.rotation.z = -k * 0.4; pose(hero, { pos: [G0[0] - 1.6 - k * 4, 0.1, G0[2] + 1 + k * 2.5], rot: -Math.PI / 2, face: 'frown', walk: 2.6, t }); hero.armR.rotation.x = -1.5; sandwich.visible = true; sandwich.position.copy(wpos(gary.armR, [0, -2.2, 0.5])); fall(1, [G0[0], 0, G0[2]], tw(17) + 0.95, t); }, cam: cam([G0[0] - 14, 4, G0[2] + 12], [G0[0] - 13, 4.2, G0[2] + 11], [G0[0] - 3, 4.5, G0[2] + 1.5], 58), shake: 0.4 }));
  S(tw(17, 8), alarm({ center: G0, set(lt, u, t) { pose(gary, { pos: [G0[0] - 4, 0.1, G0[2] + 2.5], rot: -1.6, face: 'grin' }); V2.talker(gary, t, chat(t, 1) * 1.3, 'happy', 'explain', 1); sandwich.visible = true; sandwich.position.copy(wpos(gary.armR, [0, -2.2, 0.5])); fall(1, [G0[0], 0, G0[2]], tw(17) + 0.95, t); }, cam: headCam(gary, 5.2, 0.6, -0.3, 50), overlay: pop('sandwiches…', 0.5, 0.22, -0.05, 0.7, '#ffffff') }));
  // L18 climbed the counter tower, hit reset
  const climbY = (u) => mix(4, 66.6, u);
  S(tw(18), alarm({ set(lt, u, t) { skyShow(t, 1); sky[2].visible = sky[5].visible = false; towerAnim(t, 3); const y = climbY(clamp(u * 1.05)); pose(hero, { pos: [DT[0], y, DT[2] + 3.0], rot: Math.PI, face: 'frown' }); hero.armL.rotation.x = -2.6 + Math.sin(t * 14) * 0.5; hero.armR.rotation.x = -2.6 - Math.sin(t * 14) * 0.5; hero.legL.rotation.x = -0.6 * Math.max(0, Math.sin(t * 14)); hero.legR.rotation.x = -0.6 * Math.max(0, -Math.sin(t * 14)); }, cam: u => { const y = climbY(clamp(u * 1.05)); return { p: [DT[0] + 10, y + 2 - u * 2, DT[2] + 12], l: [DT[0], y + 3, DT[2] + 2.5], fov: 60 }; }, overlay: speed }));
  S(tw(18, 10), alarm({ set(lt, u, t) { skyShow(t, 1); towerAnim(t, 3); btnLabel.visible = true; btnLabel.position.set(DT[0], 68.4, DT[2] + 2.2); pose(hero, { pos: [DT[0] - 0.2, 66.8, DT[2] + 3.2], rot: Math.PI, face: 'frown' }); hero.armR.rotation.x = -2.6 + easeOut(clamp(lt / 0.25)) * 1.3; btn.position.y = 67.2 - (lt > 0.25 ? 0.4 : 0); }, cam: cam([DT[0] + 9, 71, DT[2] + 4.5], [DT[0] + 8.5, 71, DT[2] + 4], [DT[0], 67.5, DT[2] + 1.5], 52), flash: true, shake: 0.5 }));
  // L19 everything froze; the sky went quiet
  const frozen = (t, tt) => { IMP.forEach(([x, z], i) => { if (i < 2) return; fall(i, [DT[0] + x, 0, DT[2] + z], 999, tt); fallers[i].position.y = 30 + i * 8; }); skyShow(tt, 1); };
  S(tw(19), alarm({ set(lt, u, t) { frozen(t, tw(19)); plaza(tw(19), 'phones'); freeze.visible = true; freeze.position.set(DT[0], 67, DT[2]); freeze.scale.setScalar(1 + easeOut(clamp(lt / 0.8)) * 160); freeze.material.opacity = 0.35 * (1 - clamp(lt / 1.2)); }, cam: u => ({ p: [DT[0] - 40 + u * 6, 22, DT[2] + 40], l: [DT[0], 25, DT[2]], fov: 62 }), overlay: desat }));
  S(tw(19, 2), noon({ set(lt, u, t) { sky.forEach((g, i) => { g.visible = true; const p = SKY0(i); g.position.copy(p); g.mat.emissiveIntensity = Math.max(0, 0.9 - lt * 0.8); g.scale.setScalar(2.2 * Math.max(0.01, 1 - lt * 0.5)); }); towerAnim(t, 0.3); }, cam: cam([DT[0], 30, DT[2] + 40], [DT[0], 36, DT[2] + 34], [DT[0], 80, DT[2] - 30], 60) }));
  // L20-21 came down; the whole town was looking at me; actually watching
  S(tw(20), noon({ set(lt, u, t) { setWindows(0.15); showBB(); plaza(t, 'look'); pose(hero, { pos: H(0, 16), rot: 0, face: 'smile' }); V2.talker(hero, t, 0, 'worried', 'idle', 6); }, cam: u => ({ p: [DT[0] + mix(-3, 3, u), 5.5, DT[2] + 10], l: [DT[0], 3.5, DT[2] + 30], fov: 62 }) }));
  S(tw(21), noon({ set(lt, u, t) { plaza(t, 'look'); }, cam: headCam(npcs[3], 5.5, 0.4, 0, 44) }));
  S(tw(21, 4), noon({ set(lt, u, t) { plaza(t, 'look'); }, cam: headCam(npcs[9], 5.5, -0.4, 0, 44) }));
  S(tw(21, 6), noon({ set(lt, u, t) { plaza(t, 'look'); }, cam: headCam(npcs[12], 5.5, 0.4, 0, 44) }));
  // L22 views from you (face-cam, counter climbing)
  S(tw(22), { light: 'golden', center: DT, span: 60, fog: [120, 500], set(lt, u, t) { plaza(t, 'look'); pose(hero, { pos: H(0, 16), rot: 0, face: 'smile' }); T(hero, t, 'happy', t < tw(22, 10) ? 'explain' : 'point', 7); ci = 0; counter(hero, fmt(mix(0, 4000000, easeOut(clamp(lt / 2.5)))), '#7dffb0', 1.0); updConfetti(t, [DT[0], 0, DT[2] + 16], lt > 1.2); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) });
  // L23 SPOKEN CTA
  S(tw(23), { light: 'golden', center: DT, span: 60, fog: [120, 500], set(lt, u, t) { plaza(t, 'look'); pose(hero, { pos: H(0, 16), rot: 0, face: 'smile' }); const g = t >= tw(23, 8) ? 'point' : 'explain'; T(hero, t, 'happy', g, 8); ci = 0; counter(hero, '4,000,000', '#7dffb0', 1.0); updConfetti(t, [DT[0], 0, DT[2] + 16], true); }, cam: faceCam(hero, 4.2, 0, 50, 0.9), overlay: (ctx, lt, W, H, SC) => follow(tw(23, 8) - tw(23))(ctx, lt, W, H, SC) });

  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.15 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); btn.position.y = 67.2; towerAnim(t); setWindows(sh.light === 'neon' ? 1.3 : 0.15); showBB(); standSign.visible = true; btnLabel.visible = true; btnLabel.position.set(DT[0], 68.4, DT[2] + 2.2); st.call(this, lt, u, t); };
  });

  return { emph: ['midnight', 'sky', 'views', 'random', 'million', 'listens', 'hundred', 'nod', 'zero', 'mom', 'max', 'again', 'sandwich', 'gary', 'two', 'watching', 'saw', 'noon', 'crack', 'falling', 'giant', 'digits', 'crashing', 'phones', 'screamed', 'heard', 'ran', 'grandma', 'seven', 'sandwiches', 'tower', 'reset', 'froze', 'quiet', 'looking', 'actually', 'you', 'follow'] };
}
