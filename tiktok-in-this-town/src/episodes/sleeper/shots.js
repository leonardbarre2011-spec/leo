// Episode: "In this town, I'm the professional sleeper" — Bed Lab (new set), hammock over a pool, the yawn that saves the town. v2 talk-to-camera.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, updConfetti, lampGlows } = A;
  const L = lib(A);
  PRESETS.lab = { top: '#7fb8ff', bot: '#e8f2ff', sun: '#fff4e0', sunI: 2.2, hs: '#eaf2ff', hg: '#9a8a7a', hI: 1.45, fog: '#e8eef8', elev: 1.1, az: 0.5, night: false, exp: 1.08 };
  PRESETS.pool = { top: '#2f86e6', bot: '#d4f0ff', sun: '#fff1d6', sunI: 2.8, hs: '#d6ecff', hg: '#6c8f4d', hI: 1.2, fog: '#d8ecff', elev: 0.9, az: 0.4, night: false, exp: 1.08 };
  PRESETS.sleepless = { top: '#050a22', bot: '#2a2a6a', sun: '#b0b8ff', sunI: 0.95, hs: '#7a80d0', hg: '#2a2a40', hI: 1.3, fog: '#1a1a48', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.nightr = { top: '#0b1430', bot: '#2a3a70', sun: '#a8b8ff', sunI: 0.9, hs: '#8a9ad8', hg: '#2a3046', hI: 1.25, fog: '#1a2448', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; return { p: [e.x + f[0] * dist + r[0] * dx, e.y + dy, e.z + f[1] * dist + r[1] * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const at = (d, f) => (ctx, lt, W, H, SC) => f(ctx, lt - d, W, H, SC);
  const all = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f(ctx, lt, W, H, SC));
  const follow = (a) => (ctx, lt, W, H, SC) => { const k = lt - a; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  // review stars (n of 5) drawn as shapes
  const stars = (n, y = 0.2) => (ctx, lt, W, H, SC) => { if (lt < 0) return; ctx.save(); ctx.translate(W / 2, H * y); for (let i = 0; i < 5; i++) { const k = clamp((lt - i * 0.09) / 0.12); if (k <= 0) continue; const s = (k < 1 ? easeOut(k) * 1.25 : 1.25 - Math.min(0.25, (lt - i * 0.09 - 0.12) * 2)) * 62 * SC; ctx.save(); ctx.translate((i - 2) * 150 * SC, 0); ctx.rotate((i - 2) * 0.08); ctx.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? s * 0.45 : s, a = -Math.PI / 2 + j * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 14 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = i < n ? '#ffd23f' : '#5a5a66'; ctx.fill(); ctx.restore(); } ctx.restore(); };
  const vignette = (col = 'rgba(10,10,40,0.55)') => (ctx, lt, W, H) => { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  const blinkDark = (k) => (ctx, lt, W, H) => { const a = clamp((lt - k) / 0.6); if (a <= 0) return; ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H * 0.5 * a); ctx.fillRect(0, H - H * 0.5 * a, W, H * 0.5 * a); };

  // ================================================================= BED LAB (interior at 600,-600)
  const LB = [600, 0, -600];
  L.interior(LB[0], LB[2], 34, 26, 10, { lamps: [[-8, -6], [8, -6], [-8, 6], [8, 6], [0, 0]] });
  const bedMats = [['#f4f1ea', '#ff9fb2'], ['#9a9a9a', '#6a6a6a'], ['#f4f1ea', '#7fc8ff'], ['#f4f1ea', '#ffd166']];
  function makeBed(x, z, sheet = '#f4f1ea', blanket = '#ff9fb2', frame = '#8a5a2b', parent = scene) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    mesh(rb(5, 1.2, 8.4, 0.15), M(frame), 0, 0.9, 0, g); mesh(rb(5.2, 3.6, 0.5, 0.15), M(frame), 0, 2.3, -4.2, g);
    for (const [px, pz] of [[-2.2, -3.9], [2.2, -3.9], [-2.2, 3.9], [2.2, 3.9]]) mesh(new THREE.BoxGeometry(0.4, 0.6, 0.4), M('#5a3a1a'), px, 0.3, pz, g);
    g.mat = new THREE.Group(); g.mat.position.set(0, 1.5, 0); g.add(g.mat);
    mesh(rb(4.6, 0.9, 7.8, 0.3), M(sheet, { roughness: 0.9 }), 0, 0.45, 0, g.mat);
    g.pillow = mesh(rb(3, 0.6, 1.3, 0.3), M('#ffffff', { roughness: 0.95 }), 0, 1.15, -3, g.mat);
    g.blanket = mesh(rb(4.8, 0.3, 4.6, 0.12), M(blanket, { roughness: 0.9 }), 0, 1.0, 1.4, g.mat);
    return g;
  }
  const beds = bedMats.map(([s, b], i) => makeBed(LB[0] - 12 + i * 8, LB[2] + 2, s, b, i === 1 ? '#555' : '#8a5a2b'));
  beds[1].mat.children[0].material = M('#8d8d8d', { roughness: 1 }); beds[1].pillow.material = M('#7d7d7d', { roughness: 1 }); beds[1].blanket.material = M('#6a6a6a', { roughness: 1 });
  // bed price tags / hotel names
  const tags = ['GRAND HOTEL', 'ROCK INN', 'SEA VIEW', 'MOTEL 8'].map((n, i) => { const b = L.board(4.4, 1.3, (g, w, h) => { g.fillStyle = ['#ff4d8d', '#555', '#2a9df4', '#ffb000'][i]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, h / 2 + 4); }); return b; });
  const showTags = () => tags.forEach((b, i) => { b.visible = true; b.position.set(LB[0] - 12 + i * 8, 6.4, LB[2] - 2.6); });
  // lab sign + clipboard + desk
  const labSign = L.board(14, 3, (g, w, h) => { g.fillStyle = '#1f3b73'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 150px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SLEEP LAB', w / 2 - 40, h / 2 + 6); g.font = '700 130px Fredoka'; g.fillStyle = '#ffd23f'; g.fillText('z', w - 120, h / 2 - 20); });
  const clip = prop(new THREE.Group()); scene.add(clip); mesh(rb(1.1, 1.5, 0.1, 0.05), M('#a0703a'), 0, 0, 0, clip); mesh(new THREE.PlaneGeometry(0.9, 1.2), M('#ffffff'), 0, -0.05, 0.06, clip); mesh(new THREE.BoxGeometry(0.5, 0.15, 0.12), M('#c0c0c0'), 0, 0.7, 0.05, clip);
  // conveyor at the back + bed arriving
  { const g = new THREE.Group(); g.position.set(LB[0], 0, LB[2] - 9); scene.add(g); mesh(new THREE.BoxGeometry(30, 1, 4), M('#3a3f4a'), 0, 0.5, 0, g); for (let x = -14; x <= 14; x += 1.2) mesh(new THREE.CylinderGeometry(0.25, 0.25, 4, 8), M('#9aa3ad'), x, 1.05, 0, g).rotation.x = Math.PI / 2; }
  const arriving = makeBed(0, 0, '#f4f1ea', '#c77dff'); arriving.rotation.y = Math.PI / 2;
  const workers = [crowd[0], crowd[1], crowd[2]];
  // ZZZ sprites
  const zTex = canvasTex(128, 128, (g) => { g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#1b1b1b'; g.strokeText('Z', 64, 68); g.fillStyle = '#9fd8ff'; g.fillText('Z', 64, 68); });
  const zs = Array.from({ length: 60 }, () => { const s = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, fog: false }))); scene.add(s); return s; });
  let zi = 0;
  const zzz = (p, t, n = 3, sc = 1) => { for (let k = 0; k < n; k++) { const s = zs[zi++ % zs.length]; const ph = ((t * 0.6 + k / n) % 1); s.visible = true; s.position.set(p.x + 0.8 + ph * 2 + Math.sin(t * 3 + k) * 0.3, p.y + 0.6 + ph * 3.2, p.z); s.scale.setScalar((0.6 + ph * 1.1) * sc); s.material.opacity = Math.min(1, (1 - ph) * 3); } };
  // yawn wave ring
  const yawnRings = [0, 1, 2].map(() => { const r = prop(mesh(new THREE.TorusGeometry(1, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: '#bfe3ff', transparent: true, opacity: 0.7, depthWrite: false, fog: false }), 0, 0, 0)); r.rotation.x = Math.PI / 2; scene.add(r); return r; });
  const yawnRing = (i, p, k, maxR = 30) => { if (k < 0 || k > 1.6) return; const r = yawnRings[i]; r.visible = true; r.position.set(p[0], p[1], p[2]); r.scale.setScalar(0.5 + easeOut(clamp(k / 1.6)) * maxR); r.material.opacity = 0.75 * (1 - k / 1.6); };
  const splash = L.burst(70, '#4fc3f7', 0.3, 7, 12, 22, 1.3);
  const drips = L.burst(24, '#4fc3f7', 0.12, 1.2, 1, 12, 0.9);
  const feathers = L.burst(40, '#ffffff', 0.2, 6, 6, 4, 1.6);
  const cash = L.burst(70, '#7bd389', 0.28, 7, 10, 6, 2.5);
  const dust = L.burst(40, '#c8bca8', 0.4, 8, 3, 6, 1.0);

  // ================================================================= Gary's hammock over a pool (-600,-600)
  const HM = [-600, 0, -600]; let hmSign;
  { const g = new THREE.Group(); g.position.set(...HM); scene.add(g);
    const gr = mesh(new THREE.PlaneGeometry(90, 90), M('#7cc36a', { roughness: 1 }), 0, 0.02, 0, g); gr.rotation.x = -Math.PI / 2;
    const deck = mesh(new THREE.BoxGeometry(22, 0.3, 20), M('#e8d8b0'), 0, 0.15, 0, g);
    for (const [x, z] of [[-14, -10], [12, -12], [-12, 12], [14, 9]]) L.cherryTree(g, x, z, 1.1);
    L.stringLights(g, [-9, 7, -7], [9, 7, -7], 18, 1.0);
    for (const z of [-5.2, 5.2]) { mesh(new THREE.CylinderGeometry(0.35, 0.4, 8, 10), M('#8a5a2b'), 0, 4, z, g); }
    const sign = L.board(5, 1.5, (c, w, h) => { c.fillStyle = '#2a9d8f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 80px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("GARY'S BED", w / 2, h / 2 + 4); }); g.add(sign); sign.position.set(-6, 3.4, -6); sign.rotation.y = 0.5; hmSign = sign;
  }
    const hpool = L.pool(HM[0], HM[2], 9, 12);
  const ham = new THREE.Group(); ham.position.set(HM[0], 6.6, HM[2]); scene.add(ham);
  { const n = 11; for (let i = 0; i < n; i++) { const z = -5 + i * 10 / (n - 1); const y = -2.2 * (1 - Math.pow(z / 5, 2)); const s = mesh(new THREE.BoxGeometry(3, 0.12, 1.0), M(i % 2 ? '#ff6b6b' : '#ffd166', { roughness: 0.9 }), 0, y, z, ham); s.rotation.x = Math.atan(0.88 * z / 5) * 0.9; } }

  // ================================================================= Town square at night (0,-40) — "the whole town stopped sleeping"
  const SQ = [0, 0, -40];
  const extras = Array.from({ length: 8 }, (_, i) => { const c = V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524'][i % 4], shirt: ['#9fb8ff', '#ffb3c1', '#b8f2c8', '#ffe29a', '#d0b3ff', '#a0e7e5', '#ffcf9f', '#c4f0ff'][i], pants: ['#6a7bd8', '#d86a9a', '#5aa86a', '#c89a3a'][i % 4], hair: ['spiky', 'short', 'curly', 'long'][i % 4], hairColor: ['#1b1b1b', '#6e3c1c', '#c0702a', '#ededed'][i % 4], shoes: '#f4f4f4', sole: '#9fb8ff', face: 'open' }); prop(c.root); return c; });
  const town = [grandma, mayor, gary, ...crowd, ...extras];
  const ringPos = (i, n = town.length, r0 = 9) => { const a = i / n * Math.PI * 2 + 0.3; const r = r0 + (i % 3) * 2.2; return [SQ[0] + Math.cos(a) * r, 0.1, SQ[2] + Math.sin(a) * r, a]; };
  // insomniac sway: everyone awake, eyes wide, swaying
  const awake = (t, list = town, ring = true, face = 'open') => list.forEach((c, i) => { const [x, y, z, a] = ringPos(i, list.length); const p = ring ? [x, y, z] : c.root.position.toArray(); pose(c, { pos: p, rot: Math.atan2(SQ[0] - x, SQ[2] - z), face }); c.root.rotation.z = Math.sin(t * 1.3 + i) * 0.08; c.root.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.05; c.head.rotation.z = Math.sin(t * 1.1 + i) * 0.18; c.armL.rotation.z = -0.15 + Math.sin(t * 1.7 + i) * 0.1; c.armR.rotation.z = 0.15 - Math.sin(t * 1.5 + i) * 0.1; if (Math.sin(t * 7 + i * 3) > 0.97) c.setFace('shock'); });
  // fall asleep: stagger, then tip over onto their backs with ZZZ
  const doze = (t, t0, list = town) => list.forEach((c, i) => { const [x, , z, a] = ringPos(i, list.length); const k = clamp((t - t0 - (i % 7) * 0.18 - Math.floor(i / 7) * 0.3) / 0.7); const yaw = Math.atan2(SQ[0] - x, SQ[2] - z); pose(c, { pos: [x, 0.1, z], rot: yaw, face: k > 0.2 ? 'sleep' : 'tired' }); if (k > 0) { c.root.rotation.set(0, yaw, 0); c.root.rotateX(-Math.PI / 2 * easeOut(k)); c.root.position.y = 0.1 + Math.sin(k * Math.PI) * 0.6 + 0.5 * k; } else { c.head.rotation.x = 0.3 + Math.sin(t * 2 + i) * 0.2; c.root.rotation.z = Math.sin(t * 3 + i) * 0.12; } if (k >= 1) zzz(wpos(c.head), t + i, 2, 0.8); });
  const pjBg = (t) => {};

  // ================================================================= shots
  const lab = (o) => ({ light: 'lab', center: LB, span: 30, fog: [60, 260], ...o });
  const bedPose = (b, c = hero, face = 'sleep') => { const p = b.mat.getWorldPosition(new THREE.Vector3()); pose(c, { pos: [p.x, p.y + 1.05, p.z + 2.6], face }); c.root.rotation.set(-Math.PI / 2, 0, 0); };
  const lieCam = (b, dx = 1.2, h = 7.5) => () => { const p = b.position; return { p: [p.x + dx, h, p.z + 0.5], l: [p.x, 2.6, p.z - 2.6], fov: 50 }; };
  const labIdle = (t) => { showTags(); labSign.visible = true; labSign.position.set(LB[0], 7.6, LB[2] - 12.6); workers.forEach((c, i) => { const x = LB[0] - 10 + i * 8 + Math.sin(t * 0.6 + i) * 2; pose(c, { pos: [x, 0.1, LB[2] - 6 - (i % 2) * 1.2], rot: Math.PI + Math.sin(t * 0.6 + i) * 0.6, face: 'smile', walk: Math.abs(Math.cos(t * 0.6 + i)) * 1.2, t: t + i }); }); };
  // L0 intro — Max in the bed lab, face cam
  S(0, lab({ set(lt, u, t) { labIdle(t); pose(hero, { pos: [LB[0] + 2, 0.1, LB[2] + 7], rot: 0.15, face: 'smile' }); T(hero, t, 'happy', t < tw(0, 3) ? 'wave' : 'explain'); zzz(wpos(hero.head, [0, 0.5, 0]), t, 3, 0.9); }, cam: faceCam(hero, 5.2, 0.3, 52, 0.9), overlay: at(tw(0, 5), pop('PRO SLEEPER', 0.5, 0.2, -0.06, 0.8)) }));
  // L1 paid to sleep, $15,000
  S(tw(1), lab({ set(lt, u, t) { labIdle(t); pose(hero, { pos: [LB[0] + 2, 0.1, LB[2] + 7], rot: 0.15, face: 'smile' }); T(hero, t, t < tw(1, 6) ? 'smug' : 'happy', t < tw(1, 6) ? 'shrug' : 'count', 1); if (t > tw(1, 6)) cash.update(t - tw(1, 6), [LB[0] + 2, 10, LB[2] + 7]); }, cam: faceCam(hero, 4.4, -0.3, 50, 0.6), overlay: at(tw(1, 6), pop('$15,000', 0.5, 0.22, -0.06, 0.95, '#7bd389')) }));
  // L2 hotels send me their beds — conveyor bed slides in, workers push
  S(tw(2), lab({ set(lt, u, t) { labIdle(t); const k = easeOut(clamp(lt / 1.4)); arriving.position.set(LB[0] + mix(20, 2, k), 1.0, LB[2] - 9); arriving.rotation.z = Math.sin(t * 12) * 0.02 * (1 - k); [crowd[3], crowd[4]].forEach((c, i) => { pose(c, { pos: [arriving.position.x + 5, 0.1, LB[2] - 10 + i * 2.4], rot: -Math.PI / 2, face: 'grin', push: true, walk: k < 1 ? 2 : 0, t }); }); pose(hero, { pos: [LB[0] - 3, 0.1, LB[2] - 4], rot: 0.6, face: 'grin' }); V2.talker(hero, t, mouthAt(t), 'happy', 'point', 2); }, cam: cam([LB[0] - 10, 7, LB[2] + 10], [LB[0] - 8, 6, LB[2] + 8], [LB[0] + 2, 2.5, LB[2] - 8], 60) }));
  // L3 I lie down, close my eyes, write a review
  S(tw(3), lab({ set(lt, u, t) { labIdle(t); const b = beds[0]; const k = clamp(lt / 0.5); bedPose(b, hero, t > tw(3, 3) ? 'sleep' : 'smile'); hero.root.rotation.x = -Math.PI / 2 * easeOut(k); hero.root.position.y = mix(0.1, b.mat.getWorldPosition(new THREE.Vector3()).y + 1.05, easeOut(k)); if (t > tw(3, 3)) zzz(wpos(hero.head), t, 3); if (t > tw(3, 7)) { clip.visible = true; clip.position.copy(wpos(hero.armR, [0, -2.0, 0.6])); clip.rotation.set(-Math.PI / 2 + 0.4, 0, 0); hero.armR.rotation.x = -2.2 + Math.sin(t * 14) * 0.08; hero.armL.rotation.x = -2.0; } }, cam: (u) => ({ p: [LB[0] - 12 + 5.5, mix(5, 8, ease(u)), LB[2] + 2 + 6], l: [LB[0] - 12, 2.6, LB[2] + 0.5], fov: 54 }) }));
  // L4 too soft — sinks into the floor
  S(tw(4), lab({ set(lt, u, t) { labIdle(t); const b = beds[2]; bedPose(b, hero, 'sleep'); const s0 = tw(4, 4) - tw(4); const k = clamp((lt - s0) / 1.0); b.mat.scale.y = 1 - easeOut(clamp((lt - 0.4) / 1.4)) * 0.75; hero.root.position.y += -easeOut(clamp((lt - 0.4) / 1.4)) * 0.9 - k * k * 6; if (lt > 0.4 && lt < 1.4) hero.setFace('shock'); if (k > 0) dust.update(lt - s0 - 0.6, [b.position.x, 1.5, b.position.z]); }, cam: cam([LB[0] + 4 + 6, 4.4, LB[2] + 2 + 6.5], [LB[0] + 4 + 5.5, 4.6, LB[2] + 2 + 6], [LB[0] + 4, 2.2, LB[2] + 1], 54), overlay: all(at(tw(4, 2) - tw(4), pop('TOO SOFT', 0.5, 0.2, -0.06, 0.9, '#ff9fb2')), at(tw(4, 5) - tw(4) + 0.4, pop('*plop*', 0.68, 0.55, 0.12, 0.6, '#ffffff'))) }));
  // L5 too hard — rock bed, crack
  S(tw(5), lab({ set(lt, u, t) { labIdle(t); const b = beds[1]; bedPose(b, hero, 'smile'); const k = clamp(lt / 0.45); hero.root.position.y += (1 - k * k) * 4; const hit = lt > 0.45; if (hit) { const bb = lt - 0.45; hero.root.position.y += Math.abs(Math.sin(bb * 9)) * Math.exp(-bb * 4) * 1.1; hero.setFace(t > tw(5, 4) ? 'frown' : 'shock'); dust.update(bb, [b.position.x, 2.6, b.position.z]); } if (t > tw(5, 5)) { hero.root.rotation.z = Math.sin(t * 30) * 0.05; } }, cam: cam([LB[0] - 4 + 3, 7.5, LB[2] + 2 + 8], [LB[0] - 4 + 2.6, 7.2, LB[2] + 2 + 7.5], [LB[0] - 4, 2.6, LB[2] + 1], 54), shake: 0.25, overlay: all(at(tw(5, 2) - tw(5), pop('TOO HARD', 0.5, 0.2, 0.06, 0.9, '#c0c0c0')), at(tw(5, 8) - tw(5), pop('CRACK!', 0.5, 0.42, -0.12, 1.1, '#ff5a5a'))) }));
  // L6 grandma's guest bed — five stars, cookies (ROOM bedroom)
  const cookiePlate = prop(new THREE.Group()); scene.add(cookiePlate); mesh(new THREE.CylinderGeometry(1.1, 1.0, 0.15, 20), M('#ffffff'), 0, 0, 0, cookiePlate); for (let i = 0; i < 5; i++) { const a = i * 1.26; mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14), M('#c98a4b'), Math.cos(a) * 0.5, 0.14 + (i === 4 ? 0.1 : 0), Math.sin(a) * 0.5, cookiePlate); }
  const steam = L.burst(20, '#ffffff', 0.18, 0.6, 3, -1, 1.6);
  S(tw(6), { light: 'nightr', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { pose(hero, { pos: [0, 0, 0], face: 'sleep' }); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(401.5, 3.4, -0.7); hero.head.rotation.z = Math.sin(t * 1.2) * 0.1; zzz(wpos(hero.head), t, 3); pose(grandma, { pos: [405, 0.1, -2.5], rot: -1.3, face: 'grin' }); V2.talker(grandma, t, 0, 'happy', 'explain', 4); grandma.armR.rotation.x = -1.2 + Math.sin(t * 3) * 0.2; cookiePlate.visible = true; cookiePlate.position.set(398.4, 2.75, -5.2); steam.update((lt * 0.8) % 1.6, [398.4, 3.1, -5.2]); }, cam: cam([404.5, 6.6, 2.6], [404, 6.4, 2], [400.6, 3.4, -3], 54), overlay: all(vignette('rgba(60,30,10,0.35)'), at(tw(6, 3) - tw(6), stars(5, 0.2))) });
  // L7 Gary built a hammock over a pool
  const hamSwing = (t, amp = 0.25) => { ham.rotation.z = Math.sin(t * 1.6) * amp; };
  const inHam = (c, t, face) => { pose(c, { pos: [0, 0, 0], face }); c.root.rotation.set(0, 0, 0); ham.add(c.root); c.root.position.set(0, -1.6, 2.6); c.root.rotation.set(-Math.PI / 2, 0, 0); };
  const unHam = (c) => { if (c.root.parent === ham) scene.add(c.root); };
  const pool = (o) => ({ light: 'pool', center: HM, span: 30, fog: [60, 300], ...o });
  S(tw(7), pool({ set(lt, u, t) { unHam(hero); hpool.visible = true; hpool.water.position.y = 0.3 + Math.sin(t * 2) * 0.03; hmSign.visible = true; hamSwing(t, 0.18); pose(gary, { pos: [HM[0] + 5, 0.3, HM[2] - 4], rot: 1.2, face: 'grin' }); V2.talker(gary, t, mouthAt(t) * 0.8 + 0.2 * Math.max(0, Math.sin(t * 10)), 'happy', t > tw(7, 5) ? 'point' : 'both', 5); pose(hero, { pos: [HM[0] + 6, 0.3, HM[2] + 4.5], rot: 1.4, face: 'smile' }); V2.talker(hero, t, 0, 'worried', 'idle', 6); }, cam: cam([HM[0] + 16, 6, HM[2] + 4], [HM[0] + 14, 5.5, HM[2] + 3], [HM[0] + 2, 3.5, HM[2]], 66) }));
  // L8 zero stars, woke up wet — flip!
  S(tw(8), pool({ set(lt, u, t) { hpool.visible = true; hmSign.visible = true; const fl = clamp((lt - 0.2) / 0.5); ham.rotation.z = Math.sin(t * 1.6) * 0.15 + easeOut(fl) * Math.PI; if (fl < 1) { inHam(hero, t, 'sleep'); zzz(wpos(hero.head), t, 2); } else { unHam(hero); const k = lt - 0.7; pose(hero, { pos: [HM[0], 0.3 + Math.max(-1.5, 4.4 - 22 * k * k), HM[2] - 0.5], rot: 0, face: 'shock' }); hero.root.rotation.set(Math.PI / 2, 0, 0.4); splash.update(lt - 0.95, [HM[0], 0.6, HM[2]]); } pose(gary, { pos: [HM[0] + 6, 0.3, HM[2] - 4], rot: -1.6, face: lt > 0.8 ? 'shock' : 'grin' }); }, cam: cam([HM[0] + 9, 4, HM[2] + 10], [HM[0] + 9.5, 3.6, HM[2] + 10.5], [HM[0], 3, HM[2]], 60), shake: 0.2, overlay: all(stars(0, 0.18), at(0.95, pop('SPLASH', 0.5, 0.4, 0.1, 0.9, '#4fc3f7'))) }));
  S(tw(8, 2), pool({ set(lt, u, t) { unHam(hero); hpool.visible = true; hmSign.visible = true; ham.rotation.z = Math.PI + Math.sin(t * 2) * 0.1; pose(hero, { pos: [HM[0] + 7, 0.3, HM[2] + 4], rot: 0.6, face: 'frown' }); T(hero, t, 'serious', 'shrug', 7); drips.update((lt * 1.2) % 0.9, wpos(hero.head, [0, 0.9, 0]).toArray()); drips.update((lt * 1.2 + 0.45) % 0.9, wpos(hero.head, [0.6, 0.5, 0]).toArray()); }, cam: faceCam(hero, 4.6, 0.2, 50, 0.6), overlay: pop('0 / 5', 0.5, 0.2, -0.06, 0.8, '#4fc3f7') }));
  // L9 but last week the whole town stopped sleeping
  const night = (o) => ({ light: 'sleepless', center: SQ, span: 40, fog: [60, 320], ...o });
  S(tw(9), night({ set(lt, u, t) { unHam(hero); awake(t); }, cam: u => ({ p: [SQ[0] + Math.cos(0.4 + u * 0.7) * 30, mix(20, 12, ease(u)), SQ[2] + Math.sin(0.4 + u * 0.7) * 30], l: [SQ[0], 3, SQ[2]], fov: 56 }), overlay: vignette() }));
  // L10 nobody could close their eyes — eye close-ups
  S(tw(10), night({ set(lt, u, t) { awake(t); }, cam: headCam(town[4], 3.6, 0.3, 0, 40), overlay: vignette() }));
  S(tw(10, 2), night({ set(lt, u, t) { awake(t); }, cam: headCam(town[9], 3.6, -0.3, 0, 40), overlay: vignette() }));
  S(tw(10, 5), night({ set(lt, u, t) { awake(t); }, cam: headCam(town[12], 3.6, 0.3, 0, 40), overlay: all(vignette(), pop('NOT ONE', 0.5, 0.2, -0.06, 0.8, '#ff5a5a')) }));
  // L11 three nights staring at the ceiling — grandma in bed eyes wide (top-down)
  S(tw(11), { light: 'nightr', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { pose(grandma, { pos: [0, 0, 0], face: 'open' }); grandma.root.rotation.set(-Math.PI / 2, 0, 0); grandma.root.position.set(401.5, 3.4, -0.7); grandma.head.rotation.z = Math.sin(t * 0.6) * 0.04; if (Math.sin(t * 5) > 0.95) grandma.setFace('shock'); }, cam: u => ({ p: [401.5 + 0.3, mix(11, 9.6, ease(u)), -3.2], l: [401.5, 3, -3.9], fov: 46 }), overlay: all(vignette('rgba(0,0,30,0.6)'), pop('NIGHT 3', 0.5, 0.2, -0.06, 0.9, '#ffffff')) });
  // L12 the mayor called me at three in the morning
  const phone = prop(new THREE.Group()); scene.add(phone); mesh(rb(0.62, 1.1, 0.12, 0.08), M('#1b1b1b'), 0, 0, 0, phone); const scr = mesh(new THREE.PlaneGeometry(0.54, 0.98), new THREE.MeshBasicMaterial({ color: '#7fffb0' }), 0, 0, 0.07, phone);
  S(tw(12), night({ set(lt, u, t) { awake(t, town.filter(c => c !== mayor)); pose(mayor, { pos: [SQ[0] + 2, 0.1, SQ[2] + 3], rot: 0.3, face: 'open' }); V2.talker(mayor, t, Math.max(0, Math.sin(t * 9)) * 0.8, 'scared', 'hush', 8); phone.visible = true; phone.position.copy(wpos(mayor.armR, [0, -2.0, 0.4])); phone.rotation.set(0, 0.3, 0.2); }, cam: headCam(mayor, 5, 1.0, 0, 46), overlay: all(vignette(), pop('3:00 AM', 0.5, 0.2, -0.06, 0.9, '#7fffb0')) }));
  S(tw(12, 4), lab({ light: 'nightr', set(lt, u, t) { labIdle(t); bedPose(beds[3], hero, lt < 0.5 ? 'sleep' : 'shock'); phone.visible = true; phone.position.set(beds[3].position.x + 3.2, 3.1 + Math.abs(Math.sin(t * 40)) * 0.1, beds[3].position.z - 3); phone.rotation.set(-Math.PI / 2, 0, Math.sin(t * 50) * 0.15); if (lt > 0.5) { hero.root.rotation.x = -Math.PI / 2 + 0.9; hero.root.position.y += 0.4; } }, cam: cam([LB[0] + 12 + 6, 7, LB[2] + 2 + 7], [LB[0] + 12 + 5.5, 6.8, LB[2] + 2 + 6.5], [LB[0] + 12, 3, LB[2] - 0.5], 52), shake: 0.12, overlay: pop('RING RING', 0.5, 0.25, 0.08, 0.7, '#ffffff') }));
  // L13 so I did the only thing I know (face cam, night)
  S(tw(13), night({ set(lt, u, t) { awake(t, town.slice(3)); pose(hero, { pos: [SQ[0], 0.1, SQ[2] + 4], rot: Math.PI, face: 'smile' }); T(hero, t, 'serious', 'think', 9); }, cam: faceCam(hero, 4.8, 0.3, 50, 0.7), overlay: vignette() }));
  // L14 lay down in the middle of the town square (crane up)
  const pillow2 = prop(mesh(rb(3, 0.6, 1.3, 0.3), M('#ffffff'), 0, 0, 0)); scene.add(pillow2);
  const lieSQ = (face = 'sleep') => { pose(hero, { pos: [0, 0, 0], face }); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(SQ[0], 0.6, SQ[2] + 2.6); pillow2.visible = true; pillow2.position.set(SQ[0], 0.35, SQ[2] - 2.5); };
  S(tw(14), night({ set(lt, u, t) { awake(t); const k = clamp(lt / 0.6); lieSQ('smile'); hero.root.rotation.x = -Math.PI / 2 * easeOut(k); hero.root.position.y = mix(0.1, 0.6, k); }, cam: u => ({ p: [SQ[0] + 2, mix(8, 34, ease(u)), SQ[2] + mix(12, 4, ease(u))], l: [SQ[0], 0, SQ[2]], fov: 58 }), overlay: vignette() }));
  // L15 and I yawned (top-down on face, giant mouth, yawn ring)
  S(tw(15), night({ set(lt, u, t) { awake(t); lieSQ(); const y = clamp((t - tw(15, 2)) / 1.2); V2.talker(hero, t, y > 0 && y < 1 ? 1 : 0, 'blink', 'idle', 3); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.armL.rotation.z = -2.6 * Math.sin(y * Math.PI); hero.armR.rotation.z = 2.6 * Math.sin(y * Math.PI); yawnRing(0, [SQ[0], 1.2, SQ[2]], t - tw(15, 2) - 0.3, 26); }, cam: u => ({ p: [SQ[0] + 0.2, mix(9.5, 7.5, ease(u)), SQ[2] - 1.0], l: [SQ[0], 0.5, SQ[2] - 1.3], fov: 50 }), overlay: all(vignette(), at(tw(15, 2) - tw(15), pop('YAWWWN', 0.5, 0.78, -0.06, 1.0, '#bfe3ff'))) }));
  // L16 then grandma yawned, then the mayor, then Gary
  const yawner = (c, t, t0, seed) => { const k = clamp((t - t0) / 1.0); V2.talker(c, t, k > 0 && k < 1 ? 1 : 0, k > 0 ? 'blink' : 'shock', k > 0 && k < 1 ? 'both' : 'idle', seed); c.head.rotation.x -= Math.sin(k * Math.PI) * 0.35; if (k > 0 && k < 1) { c.armL.rotation.z = -2.5 * Math.sin(k * Math.PI); c.armR.rotation.z = 2.5 * Math.sin(k * Math.PI); } };
  S(tw(16), night({ set(lt, u, t) { awake(t); lieSQ(); yawner(grandma, t, tw(16, 1) + 0.1, 1); yawnRing(1, wpos(grandma.head).toArray(), t - tw(16, 1) - 0.4, 8); }, cam: headCam(grandma, 4.4, 0.4, 0.3, 46), overlay: all(vignette(), at(tw(16, 1) - tw(16), pop('yawn', 0.5, 0.25, -0.06, 0.8, '#bfe3ff'))) }));
  S(tw(16, 3), night({ set(lt, u, t) { awake(t); lieSQ(); yawner(mayor, t, tw(16, 5), 2); yawnRing(1, wpos(mayor.head).toArray(), t - tw(16, 5) - 0.3, 8); }, cam: headCam(mayor, 4.4, -0.4, 0.3, 46), overlay: all(vignette(), at(tw(16, 5) - tw(16, 3), pop('yawn', 0.5, 0.25, 0.06, 0.8, '#bfe3ff'))) }));
  S(tw(16, 6), night({ set(lt, u, t) { awake(t); lieSQ(); yawner(gary, t, tw(16, 7) + 0.1, 3); yawnRing(1, wpos(gary.head).toArray(), t - tw(16, 7) - 0.4, 8); }, cam: headCam(gary, 4.4, 0.4, 0.3, 46), overlay: all(vignette(), at(tw(16, 7) - tw(16, 6), pop('YAWN', 0.5, 0.25, -0.06, 0.9, '#bfe3ff'))) }));
  // L17 the whole town fell asleep in ten seconds — domino + crane
  S(tw(17), night({ set(lt, u, t) { lieSQ(); zzz(wpos(hero.head), t, 3, 1.2); doze(t, tw(17) - 0.2); yawnRing(2, [SQ[0], 1.2, SQ[2]], (lt % 1.6), 30); lampGlows && lampGlows.forEach(g => (g.material.opacity = 0.85 * (1 - clamp(lt / 2)))); }, cam: u => ({ p: [SQ[0] + Math.cos(1.2 + u * 1.2) * mix(16, 30, u), mix(6, 26, ease(u)), SQ[2] + Math.sin(1.2 + u * 1.2) * mix(16, 30, u)], l: [SQ[0], 1.5, SQ[2]], fov: 58 }), overlay: all(vignette(), at(tw(17, 6) - tw(17), pop('10 SEC', 0.5, 0.2, -0.06, 0.9, '#bfe3ff'))) }));
  // L18 now they pay me double — lab, money rain
  S(tw(18), lab({ set(lt, u, t) { labIdle(t); pose(hero, { pos: [LB[0] + 2, 0.1, LB[2] + 7], rot: 0.15, face: 'smile' }); T(hero, t, 'smug', 'count', 10); cash.update(lt % 2.5, [LB[0] + 2, 12, LB[2] + 7]); cash.update(lt, [LB[0] + 2, 12, LB[2] + 7]); }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6), overlay: at(tw(18, 4) - tw(18), pop('x2', 0.5, 0.22, -0.1, 1.3, '#7bd389')) }));
  // L19 SPOKEN CTA — yawns, then follow
  S(tw(19), lab({ set(lt, u, t) { labIdle(t); pose(hero, { pos: [LB[0] + 2, 0.1, LB[2] + 7], rot: 0.15, face: 'smile' }); const yw = t > tw(19, 2) && t < tw(19, 4); T(hero, t, yw ? 'blink' : 'happy', t >= tw(19, 5) ? 'point' : yw ? 'both' : 'explain', 11); if (yw) { hero.armL.rotation.z = -2.4; hero.armR.rotation.z = 2.4; } zzz(wpos(hero.head, [0, 0.5, 0]), t, 2, 0.8); }, cam: faceCam(hero, 4.2, 0, 50, 0.9), overlay: (ctx, lt, W, H, SC) => follow(tw(19, 5) - tw(19))(ctx, lt, W, H, SC) }));

  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.15 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { zi = 0; unHam(hero); hero.torso.scale.set(1, 1, 1); beds.forEach(b => { b.mat.scale.y = 1; }); ham.rotation.z = 0; lampGlows && lampGlows.forEach(g => (g.material.opacity = 0.85)); labSign.visible = true; labSign.position.set(LB[0], 7.6, LB[2] - 12.6); st.call(this, lt, u, t); };
  });

  return { emph: ['professional', 'sleeper', 'paid', 'sleep', 'fifteen', 'thousand', 'beds', 'review', 'soft', 'floor', 'hard', 'noise', 'five', 'stars', 'cookies', 'gary', 'hammock', 'pool', 'zero', 'wet', 'stopped', 'sleeping', 'nobody', 'eyes', 'three', 'ceiling', 'mayor', 'morning', 'only', 'square', 'yawned', 'grandma', 'asleep', 'ten', 'seconds', 'double', 'follow', 'worked'] };
}
