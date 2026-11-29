// Episode: "In this town, I'm the water slide tester" — Splash Kingdom aquapark (new set), the Kraken slide. v2 talk-to-camera.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, updConfetti } = A;
  const L = lib(A);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  PRESETS.park = { top: '#1f7fe6', bot: '#c8ecff', sun: '#fff1d6', sunI: 2.9, hs: '#d6ecff', hg: '#7c9f4d', hI: 1.2, fog: '#cfeaff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  PRESETS.sky = { top: '#0f5fd0', bot: '#e8f6ff', sun: '#fff4e0', sunI: 3.0, hs: '#e0f0ff', hg: '#9ab0c0', hI: 1.3, fog: '#e8f4ff', elev: 1.1, az: 0.5, night: false, exp: 1.1 };
  PRESETS.heaven = { top: '#ffe9b0', bot: '#ffffff', sun: '#fff4d0', sunI: 3.2, hs: '#fff8e0', hg: '#ffe0a0', hI: 1.6, fog: '#fff6dc', elev: 1.2, az: 0.5, night: false, exp: 1.2 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = wpos(c.head, [0, 0.66, 0]); const q = c.root.getWorldQuaternion(new THREE.Quaternion()); const f = V(0, 0, 1).applyQuaternion(q), r = V(1, 0, 0).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q); return { p: [e.x + f.x * dist + r.x * dx + up.x * dy, e.y + f.y * dist + r.y * dx + up.y * dy, e.z + f.z * dist + r.z * dx + up.z * dy], l: [e.x - up.x * 0.5, e.y - up.y * 0.5, e.z - up.z * 0.5], fov }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const at = (d, f) => (ctx, lt, W, H, SC) => f(ctx, lt - d, W, H, SC);
  const all = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f && f(ctx, lt, W, H, SC));
  const follow = (a) => (ctx, lt, W, H, SC) => { const k = lt - a; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  const speed = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 30) + 7); ctx.save(); ctx.translate(W / 2, H / 2); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 28; i++) { const a = r() * Math.PI * 2, r0 = H * (0.3 + r() * 0.1), r1 = r0 + H * (0.15 + r() * 0.25); ctx.lineWidth = 2 + r() * 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); };
  const flash = (k0, d = 0.25, col = '255,255,255') => (ctx, lt, W, H) => { const k = lt - k0; if (k < 0 || k > d) return; ctx.fillStyle = `rgba(${col},${0.8 * (1 - k / d)})`; ctx.fillRect(0, 0, W, H); };
  // score card "x / 10"
  const score = (n, col, y = 0.2) => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2.4) return; const s = lt < 0.1 ? easeOut(lt / 0.1) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.1) * 1.5); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 2.1) / 0.3; ctx.translate(W / 2, H * y); ctx.rotate(-0.05); ctx.scale(s, s); const w = 420 * SC, h = 210 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10 * SC, -h / 2 + 12 * SC, w, h, 36 * SC); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 36 * SC); ctx.fill(); ctx.lineWidth = 10 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = col; ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${n}/10`, 0, 8 * SC); ctx.restore(); };

  // ================================================================= SPLASH KINGDOM (x = -1500)
  const AQ = [-1500, 0, 0];
  const P = (x, y, z) => V(AQ[0] + x, y, AQ[2] + z);
  const water = new THREE.MeshStandardMaterial({ color: '#29b6f6', roughness: 0.08, metalness: 0.1, emissive: '#0a5f8a', emissiveIntensity: 0.35 });
  const waterTex = canvasTex(256, 256, (g) => { g.fillStyle = '#29b6f6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 5; const r = rand(3); for (let i = 0; i < 22; i++) { const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 16, y - 10, x + 34, y); g.stroke(); } }); waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping;
  water.map = waterTex;
  const pools = [];
  const poolBox = (x, z, w, d, parent) => { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const rim = M('#f4f4f0'); mesh(new THREE.BoxGeometry(w + 2, 0.8, 1), rim, 0, 0.4, d / 2 + 0.5, g); mesh(new THREE.BoxGeometry(w + 2, 0.8, 1), rim, 0, 0.4, -d / 2 - 0.5, g); mesh(new THREE.BoxGeometry(1, 0.8, d), rim, w / 2 + 0.5, 0.4, 0, g); mesh(new THREE.BoxGeometry(1, 0.8, d), rim, -w / 2 - 0.5, 0.4, 0, g); const wm = mesh(new THREE.BoxGeometry(w, 0.5, d), water, 0, 0.35, 0, g); wm.castShadow = false; pools.push(g); return g; };
  { const g = new THREE.Group(); g.position.set(...AQ); scene.add(g);
    const gr = mesh(new THREE.PlaneGeometry(900, 900), M('#79c25a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    const tile = canvasTex(128, 128, (c) => { c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#e6d6b4'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(60, 60);
    const deck = mesh(new THREE.PlaneGeometry(170, 170), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.8 }), 0, 0.03, 0, g); deck.rotation.x = -Math.PI / 2; deck.castShadow = false;
    // palms
    const palm = (x, z, h = 12, s = 1) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); g.add(p); for (let i = 0; i < 7; i++) { const seg = mesh(new THREE.CylinderGeometry(0.45 - i * 0.03, 0.5 - i * 0.03, h / 7, 8), M(i % 2 ? '#a0703a' : '#8a5a2b'), Math.sin(i * 0.3) * i * 0.2, h / 14 + i * h / 7, 0, p); } for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = mesh(rb(1.4, 0.2, 6, 0.1), M(i % 2 ? '#3fae49' : '#2f9a3a'), Math.cos(a) * 2.6 + 1.4, h - 0.6, Math.sin(a) * 2.6, p); l.rotation.set(0.35 * Math.sin(a), -a + Math.PI / 2, 0.35 * Math.cos(a)); l.rotation.order = 'YXZ'; l.rotation.set(0.45, -a + Math.PI / 2, 0); } mesh(new THREE.SphereGeometry(0.5, 8, 6), M('#6a4a20'), 1.4, h - 1.1, 0.4, p); };
    const r = rand(9); for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = 70 + r() * 40; palm(Math.cos(a) * d, Math.sin(a) * d, 11 + r() * 6, 1.0); }
    for (const [x, z] of [[-18, 34], [22, 30], [-56, -12], [58, 18], [-24, -58], [30, -62]]) palm(x, z, 12, 1.1);
    // umbrellas + loungers
    for (let i = 0; i < 10; i++) { const x = -60 + i * 13, z = 50 + (i % 2) * 6; mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 6), M('#ddd'), x, 2.5, z, g); mesh(new THREE.ConeGeometry(3, 1.2, 10), M(['#ff5d73', '#ffd166', '#4cc9f0', '#7dd87d'][i % 4]), x, 5.3, z, g); mesh(rb(1.6, 0.4, 4.2, 0.15), M('#ffffff'), x + 2.5, 0.6, z, g); }
    // entrance arch sign
    const arch = L.board(26, 5, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#00b4d8'); gr.addColorStop(1, '#7b2ff7'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = '#1b1b1b'; c.strokeText('SPLASH KINGDOM', w / 2, h / 2 + 6); c.fillText('SPLASH KINGDOM', w / 2, h / 2 + 6); }); g.add(arch); arch.position.set(0, 13, 72); arch.rotation.y = Math.PI; archRef = arch;
    for (const x of [-12, 12]) mesh(new THREE.CylinderGeometry(0.8, 0.8, 15, 10), M('#ffd166'), x, 7.5, 72, g);
  }
  var archRef;
  const wave = L.burst(1, '#fff', 0.01);
  // half-pipe builder: down from projection (mode 'proj') or parallel transport (mode 'pt')
  function track(pts, r, col, mode = 'proj', span = Math.PI * 1.15, stripes = '#ffffff', pillars = true) {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3); const N = Math.max(80, pts.length * 26);
    const fr = curve.computeFrenetFrames(N, false); const D = V(0, -1, 0);
    const th0 = Math.atan2(fr.binormals[0].dot(D), fr.normals[0].dot(D));
    const downs = [], pos = [], cols = [], idx = [], Mn = 16; const c1 = new THREE.Color(col), c2 = new THREE.Color(stripes);
    for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), t = fr.tangents[i]; let d; if (mode === 'pt') d = fr.normals[i].clone().multiplyScalar(Math.cos(th0)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(th0))); else { d = D.clone().sub(t.clone().multiplyScalar(D.dot(t))); if (d.lengthSq() < 1e-4) d = downs[i - 1] ? downs[i - 1].clone() : V(0, 0, 1); d.normalize(); } downs.push(d); const side = t.clone().cross(d).normalize();
      for (let j = 0; j <= Mn; j++) { const th = (j / Mn - 0.5) * span; const v = p.clone().addScaledVector(d, r * Math.cos(th)).addScaledVector(side, r * Math.sin(th)); pos.push(v.x, v.y, v.z); const cc = (j === 0 || j === Mn || j === 1 || j === Mn - 1) ? c2 : c1; cols.push(cc.r, cc.g, cc.b); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < Mn; j++) { const a = i * (Mn + 1) + j, b = a + Mn + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    // support pillars
    if (pillars) { const stp = Math.max(10, Math.round(N * 14 / curve.getLength())); for (let i = 0; i <= N; i += stp) { const p = curve.getPointAt(i / N); if (p.y > 3) { const h = p.y - r; const c = mesh(new THREE.CylinderGeometry(0.3, 0.35, h, 6), M('#e8e8e8'), p.x, h / 2, p.z); scene.add(c); } } }
    return { curve, N, downs, r, m, fr,
      frame(u) { u = clamp(u); const i = Math.round(u * N); const p = curve.getPointAt(u), t = curve.getTangentAt(u), d = downs[i]; return { p, t, d, up: d.clone().negate() }; } };
  }
  // put a seated rider on a track at u
  const seat = (c, tr, u, face, lift = 0) => { const { p, t, up } = tr.frame(u); pose(c, { face, sit: true }); const right = up.clone().cross(t).normalize(); const fwd = right.clone().cross(up).normalize(); const m4 = new THREE.Matrix4().makeBasis(right, up, fwd); c.root.quaternion.setFromRotationMatrix(m4); c.root.position.copy(p).addScaledVector(up, -tr.r + 0.25 - 2.3 + lift); c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; return { p, t, up }; };
  const chase = (tr, uf, back = 0.02, h = 4, side = 0, fov = 64) => (u, lt) => { const uu = uf(lt); const a = tr.frame(Math.max(0, uu - back)); const b = tr.frame(Math.min(1, uu + 0.015)); const right = a.up.clone().cross(a.t).normalize(); const p = a.p.clone().addScaledVector(a.up, h).addScaledVector(right, side); return { p: p.toArray(), l: b.p.toArray(), fov }; };

  // 1) Baby Snake (gentle wiggle)
  const snakePts = []; for (let i = 0; i <= 10; i++) snakePts.push(P(-40 + Math.sin(i * 0.9) * 3, 6 - i * 0.48, -6 + i * 3)); snakePts.push(P(-40, 1.0, 28));
  const snake = track(snakePts, 1.5, '#7dd87d', 'proj', Math.PI * 1.15, '#2f8a3a');
  mesh(new THREE.BoxGeometry(5, 6, 5), M('#2f8a3a'), AQ[0] - 40, 3, AQ[2] - 8);
  poolBox(AQ[0] - 40, AQ[2] + 34, 14, 10, scene);
  const snakeHead = new THREE.Group(); snakeHead.position.copy(P(-40, 6.8, -8)); scene.add(snakeHead); mesh(new THREE.SphereGeometry(2.4, 16, 12), M('#7dd87d'), 0, 2, 0, snakeHead); for (const x of [-0.9, 0.9]) { mesh(new THREE.SphereGeometry(0.55, 10, 8), M('#ffffff'), x, 2.9, 1.9, snakeHead); mesh(new THREE.SphereGeometry(0.28, 8, 6), M('#1b1b1b'), x, 2.95, 2.35, snakeHead); }
  // 2) The Spiral (helix)
  const spPts = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2 * 3; spPts.push(P(40 + Math.cos(a) * 8, 30 - i * 0.78, -10 + Math.sin(a) * 8)); } spPts.push(P(48, 1.0, -2)); spPts.push(P(50, 0.9, 6));
  const spiral = track(spPts, 1.6, '#4cc9f0', 'proj', Math.PI * 1.15, '#ffffff', false); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; mesh(new THREE.BoxGeometry(8, 0.4, 0.4), M('#e8e8e8'), AQ[0] + 40 + Math.cos(a) * 4, 4 + i * 3.2, AQ[2] - 10 + Math.sin(a) * 4).rotation.y = -a; }
  { mesh(new THREE.CylinderGeometry(1.2, 1.4, 32, 12), M('#ffffff'), AQ[0] + 40, 16, AQ[2] - 10); mesh(new THREE.CylinderGeometry(3, 3, 0.6, 16), M('#ff5d73'), AQ[0] + 48, 30.3, AQ[2] - 10); }
  poolBox(AQ[0] + 52, AQ[2] + 12, 14, 12, scene);
  // 3) Gary's slide (goes UP)
  const gPts = [P(-30, 1.2, -18), P(-30, 1.4, -24), P(-31, 4, -32), P(-33, 10, -38), P(-36, 18, -40), P(-40, 24, -38), P(-42, 28, -33)];
  const gslide = track(gPts, 1.5, '#ff9f1c', 'proj', Math.PI * 1.15, '#7b2ff7');
  poolBox(AQ[0] - 30, AQ[2] - 12, 10, 10, scene);
  const gSign = L.board(7, 2, (c, w, h) => { c.fillStyle = '#7b2ff7'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.font = '700 96px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("BY GARY", w / 2, h / 2 + 4); });
  // 4) THE KRAKEN
  const KT = P(0, 0, -40);
  const kPts = [P(0, 112, -40), P(0, 111, -35), P(0, 104, -28), P(0, 88, -20), P(0, 70, -10), P(0.5, 62, 2)];
  { const cy = 72, cz = 12, R = 10; for (let i = 1; i < 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI * 2; kPts.push(P(0.5 + i / 12 * 5, cy + R * Math.sin(a), cz + R * Math.cos(a))); } }
  kPts.push(P(6, 60, 20), P(8, 54, 30));
  { const cy = 60, cz = 40, R = 8; for (let i = 1; i < 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI * 2; kPts.push(P(8 + i / 12 * 5, cy - R + R + R * Math.sin(a) - 8 + 0, cz + R * Math.cos(a))); } }
  kPts.push(P(14, 46, 50), P(20, 40, 60), P(32, 33, 64), P(44, 27, 58), P(52, 21, 46), P(54, 15, 32), P(50, 9, 20), P(44, 5, 12), P(38, 3.5, 6));
  const kraken = track(kPts, 1.9, '#7b2ff7', 'pt', Math.PI * 1.2, '#ffd166');
  // tunnel: closed tube over a section
  const TU0 = 0.62, TU1 = 0.72;
  { const sp = []; for (let i = 0; i <= 24; i++) sp.push(kraken.curve.getPointAt(TU0 + (TU1 - TU0) * i / 24)); const tc = new THREE.CatmullRomCurve3(sp); const tube = new THREE.Mesh(new THREE.TubeGeometry(tc, 80, 2.4, 16, false), new THREE.MeshStandardMaterial({ color: '#ff5d73', roughness: 0.4, side: THREE.DoubleSide })); scene.add(tube); for (let i = 0; i <= 8; i++) { const p = tc.getPointAt(i / 8), t = tc.getTangentAt(i / 8); const ring = mesh(new THREE.TorusGeometry(2.5, 0.25, 8, 24), M('#ffd166'), p.x, p.y, p.z); ring.lookAt(p.clone().add(t)); scene.add(ring); } }
  // landing pool
  const kEnd = kraken.frame(1); const LP = kEnd.p.clone().addScaledVector(V(kEnd.t.x, 0, kEnd.t.z).normalize(), 14); LP.y = 0;
  poolBox(LP.x, LP.z, 26, 26, scene);
  // tower + staircase
  { const g = new THREE.Group(); g.position.copy(KT); scene.add(g);
    for (let i = 0; i < 11; i++) mesh(new THREE.CylinderGeometry(4, 4, 10, 16), M(i % 2 ? '#7b2ff7' : '#ffffff'), 0, 5 + i * 10, 0, g);
    mesh(new THREE.CylinderGeometry(7, 6, 1.2, 24), M('#ffd166'), 0, 110.6, 0, g);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.2, 2, 0.2), M('#ffffff'), Math.cos(a) * 6.6, 112, Math.sin(a) * 6.6, g); }
    const rail = mesh(new THREE.TorusGeometry(6.6, 0.15, 6, 40), M('#ffffff'), 0, 113, 0, g); rail.rotation.x = Math.PI / 2;
    const n = 400; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.25, 1.1), M('#ffd166'), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 * 7; const y = 0.3 + i * 110 / n; q.setFromAxisAngle(V(0, 1, 0), -a); m4.compose(V(Math.cos(a) * 5.4, y, Math.sin(a) * 5.4), q, V(1, 1, 1)); im.setMatrixAt(i, m4); } g.add(im);
    // kraken face on the tower
    const face = L.board(8, 8, (c, w, h) => { c.fillStyle = '#7b2ff7'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w * 0.32, h * 0.38, 70, 0, 7); c.arc(w * 0.68, h * 0.38, 70, 0, 7); c.fill(); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(w * 0.34, h * 0.4, 32, 0, 7); c.arc(w * 0.7, h * 0.4, 32, 0, 7); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 22; c.beginPath(); c.arc(w / 2, h * 0.62, 110, 0.2, Math.PI - 0.2); c.stroke(); }); g.add(face); face.position.set(0, 20, 4.1); krFace = face;
  }
  var krFace;
  const krSign = L.board(18, 4.5, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff5d73'; c.font = '700 170px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE KRAKEN', w / 2, h / 2 + 8); });
  // tentacles wrapping the tower
  const tents = []; for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 20; i++) { const a = k * Math.PI / 2 + i * 0.5; pts.push(V(Math.cos(a) * (4.6 + i * 0.05), i * 3.2, Math.sin(a) * (4.6 + i * 0.05))); } const tm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 1.1, 10, false), M('#c77dff')); tm.position.copy(KT); scene.add(tm); tents.push(tm); }
  // clouds around the top
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25, transparent: true, opacity: 0.95 });
  const cloud = (p, s = 1) => { const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(s); scene.add(g); const r = rand(Math.floor(p.x * 7 + p.z)); for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(2.4 + r() * 1.6, 12, 10), cloudMat, (r() - 0.5) * 9, (r() - 0.5) * 2, (r() - 0.5) * 6, g); return g; };
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cloud(P(Math.cos(a) * (28 + (i % 3) * 12), 86 + (i % 4) * 3, -40 + Math.sin(a) * (28 + (i % 3) * 12)), 1.3); }
  const UC = 0.76, UB = 0.84;
  const kCloud = cloud(kraken.curve.getPointAt(UC).clone(), 1.5);
  const bird = L.bird(); bird.g.scale.setScalar(3); for (const x of [-0.25, 0.25]) { mesh(new THREE.SphereGeometry(0.17, 8, 6), M('#ffffff'), x, 0.25, 0.55, bird.g); mesh(new THREE.SphereGeometry(0.08, 6, 5), M('#1b1b1b'), x, 0.27, 0.7, bird.g); }
  // FX
  const splashBig = L.burst(120, '#bfe9ff', 0.4, 14, 22, 26, 1.8);
  const splashSm = L.burst(50, '#bfe9ff', 0.25, 5, 9, 22, 1.1);
  const spray = L.burst(30, '#e8f8ff', 0.18, 2, 2, 4, 0.6);
  const ghostMat = new THREE.MeshBasicMaterial({ color: '#fff6d0', transparent: true, opacity: 0.0, depthWrite: false, fog: false });
  const halo = prop(new THREE.Mesh(new THREE.CylinderGeometry(6, 10, 120, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); scene.add(halo);
  const ribbon = prop(mesh(new THREE.BoxGeometry(12, 0.8, 0.1), M('#e63946'), 0, 0, 0)); scene.add(ribbon);
  const bow = prop(mesh(new THREE.TorusGeometry(0.8, 0.3, 8, 16), M('#e63946'), 0, 0, 0)); scene.add(bow);

  // people
  const extras = Array.from({ length: 10 }, (_, i) => { const c = V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524', '#e0ac69'][i % 5], shirt: ['#ff70a6', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff', '#ff9f1c', '#e63946', '#2a9d8f', '#f4a261', '#90be6d'][i], pants: ['#ff5d73', '#4cc9f0', '#ffd166', '#2a9d8f'][i % 4], hair: ['spiky', 'short', 'curly', 'long'][i % 4], hairColor: ['#1b1b1b', '#6e3c1c', '#c0702a', '#ededed', '#2b1a0f'][i % 5], shoes: '#f4f4f4', sole: '#4cc9f0', face: 'grin' }); prop(c.root); return c; });
  const town = [grandma, mayor, gary, oldMan, ...crowd, ...extras].filter(Boolean);
  // queue: zig-zag line at the tower base
  const queuePos = (i) => { const row = Math.floor(i / 6), col = i % 6; const x = (row % 2 ? 5 - col : col) * 3.2 - 8; return [KT.x + 14 + x * 0.2 + (row % 2) * 0.5, 0.1, KT.z + 12 + row * 3.2 + x]; };
  const queue = (t, list = town, excl = []) => list.forEach((c, i) => { if (excl.includes(c)) return; const p = queuePos(i); pose(c, { pos: [KT.x + 10 + (i % 6) * 2.6, 0.1, KT.z + 14 + Math.floor(i / 6) * 3.4 + (Math.floor(i / 6) % 2) * 1.2], rot: Math.PI + Math.sin(i) * 0.3, face: 'grin' }); const b = Math.max(0, Math.sin(t * 6 + i)); c.root.position.y += b * 0.35 * (i % 3 === 0 ? 1 : 0.3); V2.talker(c, t, Math.max(0, Math.sin(t * 10 + i * 1.7) * Math.sin(t * 3.1 + i)), ['happy', 'smile', 'smug'][i % 3], ['both', 'explain', 'idle', 'wave'][i % 4], i); });
  // ambient: swimmers + people in the pools
  const ambient = (t, excl = []) => { const sw = extras.slice(0, 6).filter(c => !excl.includes(c)); sw.forEach((c, i) => { const pl = pools[i % pools.length]; const a = t * 0.5 + i * 2; pose(c, { pos: [pl.position.x + Math.cos(a) * 3, -2.6 + Math.sin(t * 3 + i) * 0.15, pl.position.z + Math.sin(a) * 3], rot: -a, face: 'grin', wave: i % 2 === 0, t: t + i }); }); };

  // rider timelines (Kraken)
  const t0 = tw(13, 2) - 0.05, tLoop = tw(14, 0) + 0.1, tEnd = tw(15, 1) + 0.1;
  let uLoop = 0; { let best = 1e9; for (let i = 0; i <= 400; i++) { const p = kraken.curve.getPointAt(i / 400); const d = Math.abs(p.y - 82) + Math.abs(p.z - (AQ[2] + 12)) * 0.5; if (d < best) { best = d; uLoop = i / 400; } } }
  const tC = tw(14, 6), tB = tw(14, 8);
  const ride = (t) => { const k = [[t0, 0], [tLoop, uLoop], [tC, UC], [tB, UB], [tEnd, 1]]; if (t <= t0) return 0; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const [ta, ua] = k[i - 1], [tb, ub] = k[i]; const f = (t - ta) / (tb - ta); return ua + (ub - ua) * (i === 1 ? f * f : f); } return 1; };
  // ballistic after launch
  const launch = (c, t) => { const k = t - tEnd; const { p, t: tg } = kraken.frame(1); const v = 34; const pos = p.clone().addScaledVector(tg, v * k); pos.y += -0.5 * 30 * k * k; const yLow = -1.5; if (pos.y < yLow) pos.y = yLow; pose(c, { pos: pos.toArray(), face: 'shock' }); c.root.lookAt(pos.clone().add(tg)); c.root.rotateX(Math.PI / 2 * 0.6); c.armL.rotation.z = -2.9; c.armR.rotation.z = 2.9; return pos; };
  const tSplash = tEnd + 0.28;

  // ================================================================= shots
  const park = (o) => ({ light: 'park', center: AQ, span: 90, fog: [120, 600], ...o });
  const showSigns = () => { gSign.visible = true; gSign.position.copy(P(-27, 7, -22)); gSign.rotation.y = 0.3; krSign.visible = true; krSign.position.copy(P(0, 32, -35.8)); };
  // L0 intro: Max at the pool edge (face cam), snake slide behind
  const MX = P(-22, 0.1, 18);
  S(0, park({ set(lt, u, t) { ambient(t); pose(hero, { pos: MX.toArray(), rot: 0.4, face: 'smile' }); T(hero, t, 'happy', t < tw(0, 3) ? 'wave' : 'explain'); }, cam: faceCam(hero, 5.6, 0.4, 54, 1.0), overlay: at(tw(0, 5), pop('SLIDE TESTER', 0.5, 0.2, -0.06, 0.8, '#4cc9f0')) }));
  // L1 thirty thousand a year (Max zipping down the snake in fast-forward with $)
  S(tw(1), park({ set(lt, u, t) { ambient(t); pose(hero, { pos: MX.toArray(), rot: 0.4, face: 'smile' }); T(hero, t, t < tw(1, 8) ? 'smug' : 'happy', t < tw(1, 8) ? 'count' : 'shrug', 1); }, cam: faceCam(hero, 4.6, -0.4, 50, 0.6), overlay: all(at(0.1, pop('$30,000', 0.5, 0.2, -0.06, 0.95, '#7bd389')), at(tw(1, 8) - tw(1), pop('REALLY.', 0.5, 0.32, 0.08, 0.6, '#ffffff'))) }));
  // L2 thrill / safety / water: 3 quick inserts
  S(tw(2), park({ set(lt, u, t) { ambient(t); pose(hero, { pos: MX.toArray(), rot: 0.4, face: 'smile' }); T(hero, t, 'serious', 'count', 2); }, cam: faceCam(hero, 4.2, 0.3, 48, 0.5) }));
  S(tw(2, 7), park({ set(lt, u, t) { const uu = clamp(lt / 1.4) * 0.9 + 0.05; seat(hero, spiral, uu, 'shock'); spray.update((lt * 2) % 0.6, hero.root.position.toArray()); }, cam: chase(spiral, (lt) => clamp(lt / 1.4) * 0.9 + 0.05, 0.03, 3.5, 0, 70), overlay: all(pop('THRILL', 0.5, 0.2, -0.06, 0.8, '#ff5d73'), speed) }));
  S(tw(2, 8), park({ set(lt, u, t) { pose(hero, { pos: P(-40, 0.8, 22).toArray(), rot: 0.3, face: 'smile' }); T(hero, t, 'serious', 'flash', 2); hero.armR.rotation.x = -1.4; }, cam: cam(P(-34, 4.5, 30).toArray(), P(-35, 4.5, 29).toArray(), P(-40, 3, 20).toArray(), 52), overlay: pop('SAFETY', 0.5, 0.2, 0.06, 0.8, '#7bd389') }));
  S(tw(2, 10), park({ set(lt, u, t) { ambient(t); const p = pools[0].position; pose(hero, { pos: [p.x, -2.2 + Math.sin(t * 3) * 0.2, p.z], rot: 0, face: 'grin' }); hero.armR.rotation.z = 2.8; hero.armR.rotation.x = -0.3; spray.update((lt * 2) % 0.6, [p.x + 1.5, 4.5, p.z]); }, cam: cam([pools[0].position.x + 2, 3.5, pools[0].position.z + 8], [pools[0].position.x + 1.5, 3.2, pools[0].position.z + 7], [pools[0].position.x, 2.2, pools[0].position.z], 52), overlay: pop('WATER', 0.5, 0.2, -0.06, 0.8, '#4cc9f0') }));
  // L3 Baby Snake: grandma passes me
  const sU = (t, s, sp) => clamp((t - s) * sp);
  S(tw(3), park({ set(lt, u, t) { ambient(t); snakeHead.rotation.y = Math.sin(t * 2) * 0.25; const uh = 0.08 + clamp(lt / 3.4) * 0.55; seat(hero, snake, uh, t > tw(3, 9) ? 'frown' : 'tired'); if (t > tw(3, 9) - 0.6) { const ug = 0.05 + clamp((t - tw(3, 9) + 0.6) / 1.1) * 0.9; seat(grandma, snake, ug, 'grin'); grandma.armL.rotation.z = -2.7; grandma.armR.rotation.z = 2.7; spray.update((lt * 3) % 0.6, grandma.root.position.toArray()); } }, cam: (u, lt) => { const uh = 0.08 + clamp(lt / 3.4) * 0.55; const f = snake.frame(uh); return { p: [f.p.x + 9, f.p.y + 4, f.p.z + 4], l: f.p.toArray(), fov: 56 }; }, overlay: all(at(tw(3, 2) - tw(3), pop('BABY SNAKE', 0.5, 0.18, -0.06, 0.75, '#7dd87d')), at(tw(3, 5) - tw(3), score(2, '#ff5d73', 0.3))) }));
  // L4 The Spiral: 9/10, I saw my ancestors
  S(tw(4), park({ set(lt, u, t) { const uu = 0.05 + clamp(lt / 2.6) * 0.85; seat(hero, spiral, uu, lt > 1.2 ? 'shock' : 'grin'); hero.armL.rotation.z = -2.7; hero.armR.rotation.z = 2.7; spray.update((lt * 2) % 0.6, hero.root.position.toArray()); }, cam: (u, lt) => { const a = lt * 2.6; return { p: P(40 + Math.cos(a) * 26, mix(34, 14, clamp(lt / 2.6)), -10 + Math.sin(a) * 26).toArray(), l: P(40, mix(26, 8, clamp(lt / 2.6)), -10).toArray(), fov: 56 }; }, overlay: all(at(tw(4, 2) - tw(4), pop('THE SPIRAL', 0.5, 0.18, -0.06, 0.75, '#4cc9f0')), at(tw(4, 4) - tw(4), score(9, '#2a9d8f', 0.3)), speed) }));
  S(tw(4, 8), { light: 'heaven', center: AQ, span: 90, fog: [20, 140], set(lt, u, t) { pose(hero, { pos: P(0, 140, 0).toArray(), rot: 0, face: 'shock' }); hero.root.position.y += Math.sin(t * 2) * 0.3; hero.armL.rotation.z = -1.2; hero.armR.rotation.z = 1.2; halo.visible = true; halo.position.copy(P(0, 140, 0)); [oldMan, grandma, mayor].forEach((c, i) => { pose(c, { pos: P(-5 + i * 5, 140 + 2 + Math.sin(t * 1.5 + i) * 0.6, -9 - (i % 2) * 2).toArray(), rot: 0, face: 'grin', wave: true, t: t + i }); c.root.scale.setScalar(1.05); }); }, cam: u => ({ p: P(0.5, 145, mix(12, 9, u)).toArray(), l: P(0, 143, -4).toArray(), fov: 60 }), overlay: all(flash(0, 0.4, '255,250,220'), pop('ANCESTORS', 0.5, 0.2, -0.06, 0.8, '#ffd166')) });
  // L5 slide three: Gary designed it
  S(tw(5), park({ set(lt, u, t) { showSigns(); pose(gary, { pos: P(-23, 0.1, -12).toArray(), rot: 0.9, face: 'grin' }); V2.talker(gary, t, Math.max(0, Math.sin(t * 10)) * 0.8, 'smug', 'point', 3); gary.root.position.y += Math.abs(Math.sin(t * 5)) * 0.3; pose(hero, { pos: P(-16, 0.1, -15).toArray(), rot: -1.2, face: 'smile' }); V2.talker(hero, t, 0, 'worried', 'idle', 4); }, cam: cam(P(-10, 6, 0).toArray(), P(-11, 6.5, -1).toArray(), P(-24, 7, -22).toArray(), 60) }));
  // L6 it goes up / L7 nobody knows how — Max sliding UP
  S(tw(6), park({ set(lt, u, t) { showSigns(); const uu = clamp(lt / 1.6) * 0.95; seat(hero, gslide, uu, 'shock'); hero.armL.rotation.z = -2.7; hero.armR.rotation.z = 2.7; }, cam: cam(P(-16, 4, -22).toArray(), P(-14, 10, -24).toArray(), u => gslide.frame(clamp(u * 1.2) * 0.95).p.toArray(), 62), overlay: pop('UP?!', 0.5, 0.2, -0.06, 1.0, '#ff9f1c') }));
  S(tw(7), park({ set(lt, u, t) { showSigns(); const f = gslide.frame(1); pose(hero, { pos: [f.p.x, f.p.y + 0.5 + Math.sin(t * 2) * 0.3, f.p.z], rot: 2.4, face: 'smile' }); T(hero, t, 'worried', 'shrug', 5); pose(gary, { pos: P(-24, 0.1, -16).toArray(), rot: -1.0, face: 'grin' }); V2.talker(gary, t, 0, 'smug', 'shrug', 3); }, cam: headCam(hero, 7, 1, 0, 50), overlay: pop('???', 0.5, 0.2, 0.06, 1.0, '#ffffff') }));
  // L8 the park built a new one: the Kraken, taller than the clouds (tilt up)
  S(tw(8), park({ set(lt, u, t) { showSigns(); ambient(t); queue(t); krFace.visible = true; tents.forEach((m, i) => (m.rotation.y = Math.sin(t * 0.8 + i) * 0.06)); }, cam: u => ({ p: P(-30, 6, 70).toArray(), l: P(0, mix(10, 105, ease(u)), -40).toArray(), fov: 62 }), overlay: at(tw(8, 7) - tw(8), pop('THE KRAKEN', 0.5, 0.2, -0.06, 0.9, '#c77dff')) }));
  // L9 opening day, the whole town in line
  S(tw(9), park({ set(lt, u, t) { showSigns(); ambient(t); queue(t, town, [mayor]); pose(mayor, { pos: [KT.x + 6, 0.1, KT.z + 9], rot: Math.PI * 0.85, face: 'grin' }); V2.talker(mayor, t, Math.max(0, Math.sin(t * 9)) * 0.7, 'happy', 'both', 6); ribbon.visible = true; ribbon.position.set(KT.x + 6, 3.4, KT.z + 8.5); bow.visible = true; bow.position.set(KT.x + 6, 3.4, KT.z + 8.6); updConfetti(lt, [KT.x + 6, 0, KT.z + 10], lt > 0.4); }, cam: u => ({ p: [KT.x + 45 - u * 6, 12, KT.z + 50 - u * 4], l: [KT.x + 12, 3, KT.z + 16], fov: 58 }), overlay: pop('OPENING DAY', 0.5, 0.18, -0.06, 0.8, '#ffd166') }));
  // L10 but nobody had tested it — everyone looks at Max
  S(tw(10), park({ set(lt, u, t) { showSigns(); queue(t); town.forEach((c, i) => { c.root.rotation.y = Math.atan2(KT.x + 4 - c.root.position.x, KT.z + 4 - c.root.position.z); c.setFace('open'); }); pose(hero, { pos: [KT.x + 4, 0.1, KT.z + 4], rot: 0.5, face: 'smile' }); T(hero, t, 'scared', 'idle', 7); }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6) }));
  // L11 so I climbed. Four hundred stairs
  const climb = (k) => { const a = k * Math.PI * 2 * 7; return [KT.x + Math.cos(a) * 5.4, 0.3 + k * 110 + 0.2, KT.z + Math.sin(a) * 5.4, a]; };
  S(tw(11), park({ set(lt, u, t) { showSigns(); krFace.visible = true; const k = clamp(lt / 2.0); const [x, y, z, a] = climb(k * 0.98); pose(hero, { pos: [x, y, z], rot: -a, face: 'frown', walk: 2.6, t }); hero.armL.rotation.x = -0.9 + Math.sin(t * 16) * 0.5; }, cam: (u, lt) => { const k = clamp(lt / 2.0); const [x, y, z, a] = climb(k * 0.98); return { p: [KT.x + Math.cos(a + 0.6) * 18, y + 5, KT.z + Math.sin(a + 0.6) * 18], l: [x, y + 2, z], fov: 58 }; }, overlay: all(at(tw(11, 3) - tw(11), pop('400 STAIRS', 0.5, 0.2, -0.06, 0.9, '#ffffff')), speed) }));
  // L12 sat down at the top, goodbye mom (face cam above the clouds)
  S(tw(12), { light: 'sky', center: KT.toArray(), span: 90, fog: [160, 700], set(lt, u, t) { krSign.visible = true; const f = kraken.frame(0.004); seat(hero, kraken, 0.004, 'smile'); V2.talker(hero, t, mouthAt(t), t > tw(12, 3) ? 'worried' : 'serious', t > tw(12, 4) ? 'wave' : 'idle', 8); hero.legL.rotation.x = -Math.PI / 2; hero.legR.rotation.x = -Math.PI / 2; }, cam: headCam(hero, 7.2, 0.8, 0.4, 50), overlay: at(tw(12, 5) - tw(12), pop('BYE MOM', 0.5, 0.2, -0.06, 0.8, '#ffffff')) });
  // L13 and I went
  S(tw(13), { light: 'sky', center: KT.toArray(), span: 90, fog: [160, 700], set(lt, u, t) { const uu = ride(t); seat(hero, kraken, Math.max(0.004, uu), uu > 0.01 ? 'shock' : 'serious'); hero.armL.rotation.z = -2.8; hero.armR.rotation.z = 2.8; spray.update((lt * 2) % 0.6, hero.root.position.toArray()); }, cam: u => ({ p: P(10, 116, -48).toArray(), l: kraken.frame(Math.max(0, ride(tw(13) + u * (tw(14) - tw(13))))).p.toArray(), fov: 58 }), overlay: at(tw(13, 2) - tw(13), pop('GO', 0.5, 0.2, -0.06, 1.2, '#ff5d73')) });
  // L14 loops, tunnels, cloud, bird
  const rideShot = (o) => ({ light: 'sky', center: KT.toArray(), span: 100, fog: [160, 700], ...o });
  const riding = (t) => { const uu = ride(t); seat(hero, kraken, uu, 'shock'); hero.armL.rotation.z = -2.8; hero.armR.rotation.z = 2.8; spray.update((t * 2) % 0.6, hero.root.position.toArray()); bird.g.visible = true; const bp = kraken.curve.getPointAt(UB); bird.g.position.set(bp.x + 3.5, bp.y + 3 + Math.sin(t * 3) * 0.3, bp.z); bird.flap(t); const hp = hero.root.position; bird.g.lookAt(hp.x, hp.y + 4, hp.z); };
  S(tw(14), rideShot({ set(lt, u, t) { riding(t); }, cam: u => ({ p: P(-24, 70, 12).toArray(), l: hero.root.position.toArray(), fov: 54 }), overlay: all(pop('LOOPS', 0.5, 0.2, -0.06, 0.9, '#ffd166'), speed) }));
  S(tw(14, 1), rideShot({ set(lt, u, t) { riding(t); }, cam: (u, lt) => chase(kraken, () => ride(tw(14, 1) + lt), 0.012, 0.4, 0, 72)(u, lt), overlay: all(pop('TUNNELS', 0.5, 0.2, 0.06, 0.9, '#ff5d73'), speed) }));
  S(tw(14, 2), rideShot({ set(lt, u, t) { riding(t); kCloud.rotation.y = t * 0.2; }, cam: (u, lt) => chase(kraken, () => ride(tw(14, 2) + lt), 0.02, 3.5, 1.5, 70)(u, lt), overlay: all(at(tC - tw(14, 2) - 0.2, flash(0, 0.4)), speed) }));
  S(tw(14, 7), rideShot({ set(lt, u, t) { riding(t); }, cam: () => { const bp = bird.g.position; const hp = wpos(hero.head, [0, 1.5, 0]); return { p: [mix(hp.x, bp.x, 0.35), mix(hp.y, bp.y, 0.35) + 1, mix(hp.z, bp.z, 0.35)], l: [bp.x, bp.y, bp.z], fov: 50 }; }, overlay: at(tw(14, 9) - tw(14, 7), pop('...', 0.5, 0.2, 0, 1.1, '#ffffff')) }));
  // L15 landed like a missile
  S(tw(15), rideShot({ light: 'park', set(lt, u, t) { if (t < tEnd) riding(t); else { const p = launch(hero, t); if (t > tSplash) { splashBig.update(t - tSplash, [LP.x, 0.6, LP.z]); hero.root.visible = t < tSplash + 0.1; } } queue(t); }, cam: u => ({ p: [LP.x + kEnd.t.x * 26, 9, LP.z + kEnd.t.z * 26], l: [LP.x - kEnd.t.x * 6, 4, LP.z - kEnd.t.z * 6], fov: 62 }), shake: 0.5, overlay: all((ctx, lt, W, H) => flash(tSplash - tw(15), 0.3)(ctx, lt, W, H), at(tSplash - tw(15), pop('SPLASH!', 0.5, 0.25, -0.1, 1.2, '#4cc9f0'))) }));
  // L16 silence
  S(tw(16), park({ set(lt, u, t) { queue(0.0); town.forEach(c => c.setFace('open')); const p = pools[pools.length - 1].position; }, cam: u => ({ p: [LP.x + mix(12, 10, u), 2.2, LP.z + mix(14, 12, u)], l: [LP.x, 1.2, LP.z], fov: 50 }), overlay: (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, W, H); } }));
  S(tw(16) + 0.8, park({ set(lt, u, t) { queue(0.0); town.forEach(c => c.setFace('shock')); }, cam: u => ({ p: [KT.x + 36, 7, KT.z + 8], l: [KT.x + 16, 4, KT.z + 20], fov: 56 }) }));
  // L17 stood up. 10/10. Safe.
  S(tw(17), park({ set(lt, u, t) { queue(t); const k = clamp(lt / 0.7); pose(hero, { pos: [LP.x, mix(-5, -1.2, easeOut(k)), LP.z], rot: Math.atan2(LP.x + 12 - LP.x, 12) - 0.6, face: 'grin' }); T(hero, t, 'happy', t > tw(17, 8) ? 'flash' : 'count', 9); splashSm.update(lt, [LP.x, 0.6, LP.z]); }, cam: faceCam(hero, 4.6, 0.2, 50, 0.6), overlay: all(at(tw(17, 4) - tw(17), score(10, '#2a9d8f', 0.2)), at(tw(17, 8) - tw(17), pop('SAFE', 0.5, 0.33, -0.06, 0.9, '#7bd389'))) }));
  // L18 the whole town went down after me — even grandma, twice
  const riders = town.slice(0, 14);
  S(tw(18), rideShot({ light: 'park', set(lt, u, t) { riders.forEach((c, i) => { const uu = clamp((lt - i * 0.22) / 2.4); if (uu <= 0 || uu >= 1) { c.root.visible = false; return; } seat(c, kraken, uu, 'grin'); c.armL.rotation.z = -2.8; c.armR.rotation.z = 2.8; }); splashSm.update((lt * 1.3) % 1.1, [LP.x, 0.6, LP.z]); pose(hero, { pos: [LP.x + 14, 0.1, LP.z + 2], rot: -1.2, face: 'grin', cheer: 2, t }); }, cam: u => ({ p: P(-30, mix(40, 60, u), 70).toArray(), l: P(14, 50, 20).toArray(), fov: 66 }), overlay: speed }));
  S(tw(18, 7), rideShot({ light: 'park', set(lt, u, t) { const uu = 0.82 + clamp(lt / 1.8) * 0.17; seat(grandma, kraken, uu, 'grin'); grandma.armL.rotation.z = -2.8; grandma.armR.rotation.z = 2.8; spray.update((lt * 2) % 0.6, grandma.root.position.toArray()); }, cam: (u, lt) => chase(kraken, () => 0.82 + clamp(lt / 1.8) * 0.17, 0.02, 3, 1.2, 64)(u, lt), overlay: at(tw(18, 9) - tw(18, 7), pop('TWICE', 0.5, 0.2, -0.06, 1.0, '#ffd166')) }));
  // L19 SPOKEN CTA by the pool
  S(tw(19), park({ set(lt, u, t) { ambient(t); queue(t); pose(hero, { pos: [LP.x + 15, 0.1, LP.z + 3], rot: 0.9, face: 'smile' }); T(hero, t, 'happy', t < tw(19, 2) ? 'point' : 'explain', 10); updConfetti(lt, [LP.x + 15, 0, LP.z + 3], true); }, cam: faceCam(hero, 4.4, 0, 50, 0.9), overlay: (ctx, lt, W, H, SC) => follow(0.05)(ctx, lt, W, H, SC) }));

  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.15 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); town.forEach(c => c.root.scale.setScalar(1)); waterTex.offset.set(t * 0.03, t * 0.05); archRef.visible = true; krSign.visible = true; krSign.position.copy(P(0, 32, -35.8)); krFace.visible = true; gSign.visible = true; gSign.position.copy(P(-27, 7, -22)); gSign.rotation.y = 0.3; st.call(this, lt, u, t); };
  });

  return { emph: ['water', 'slide', 'tester', 'thirty', 'thousand', 'really', 'thrill', 'safety', 'baby', 'snake', 'two', 'grandma', 'passed', 'spiral', 'nine', 'ancestors', 'gary', 'up', 'nobody', 'kraken', 'clouds', 'opening', 'line', 'tested', 'climbed', 'hundred', 'stairs', 'goodbye', 'mom', 'went', 'loops', 'tunnels', 'cloud', 'bird', 'missile', 'silence', 'ten', 'safe', 'twice', 'follow', 'next'] };
}
