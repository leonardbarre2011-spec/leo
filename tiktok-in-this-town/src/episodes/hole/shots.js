// Episode: "nobody has ever seen the sky" — a town in a 100-floor hole, the Fan, and what's outside.
import { lib } from '../common.js';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, crowd, sweat, mesh, rb, M, scene, prop, glow, canvasTex, makeHouse, makeTree, PRESETS, ROOM } = A;
  const L = lib(A);
  mayor.masks.forEach(m => (m.visible = false));
  ROOM.children.forEach(c => { if (c.isGroup && Math.abs(c.position.z) > 3) c.visible = false; });
  PRESETS.bunker = { top: '#3a2a1c', bot: '#5a4028', sun: '#ffe2b8', sunI: 1.7, hs: '#fff0d8', hg: '#e8c49a', hI: 2.1, fog: '#d9bb8e', elev: 1.48, az: 0.4, night: false, exp: 1.22 };
  PRESETS.bunkerNight = { top: '#0c0a14', bot: '#141022', sun: '#b0bcff', sunI: 0.6, hs: '#a8aee8', hg: '#3a3450', hI: 1.15, fog: '#2a2240', elev: 1.48, az: 0.4, night: false, exp: 1.3 };
  PRESETS.meadow = { ...PRESETS.day, az: 3.6, elev: 0.75 };
  const cam = (a, b, l, fov = 50, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 38) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.62, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y, e.z], fov }; };
  const sweatOn = (c, lt) => sweat.forEach((s, i) => { const k = (lt * 1.4 + i * 0.5) % 1; s.visible = true; const p = new THREE.Vector3(); c.head.getWorldPosition(p); s.position.set(p.x + (i ? 0.8 : -0.8), p.y + 1.25 - k * 0.6, p.z + 0.6); s.material.opacity = 1 - k; });
  const board = (w, h, draw, px = 512) => L.board(w, h, draw, px);
  const txtBoard = (w, h, bg, lines) => board(w, h, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, c, y, f]) => { g.font = `${f || 700} ${s}px Fredoka`; g.fillStyle = c; g.fillText(t, cw / 2, ch * y); }); });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  const inst = (geo, mat, n, shadow = false) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m; };
  const setI = (im, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m); };

  // ================================================================= THE SHAFT (x = 1200)
  const X0 = 1200, Z0 = 0, R_IN = 10, R_OUT = 26, NF = 46, A0 = 0;
  const yk = (n) => -(100 - n) * 7;                    // floor number -> slab top y
  const P = (r, a, y) => [X0 + r * Math.cos(a), y, Z0 + r * Math.sin(a)];
  const faceTo = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
  const C = (y) => [X0, y, Z0];
  const shaft = new THREE.Group(); scene.add(shaft);
  // wall: one floor band per texture tile
  const wallTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#e8d9bd'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#d9c7a6'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 3, h * 0.86);
    g.fillStyle = '#7a4e2d'; g.fillRect(0, h * 0.88, w, h * 0.12);
    g.fillStyle = '#c0392b'; g.fillRect(0, h * 0.04, w, h * 0.04); g.fillStyle = '#2a6f97'; g.fillRect(0, h * 0.1, w, h * 0.025);
    [[60, '#d62828'], [360, '#2a9d8f']].forEach(([x, c]) => { g.fillStyle = '#fff'; g.fillRect(x - 6, h * 0.3 - 6, 92, h * 0.58 + 6); g.fillStyle = c; g.fillRect(x, h * 0.3, 80, h * 0.58); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(x + 66, h * 0.62, 5, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; g.fillRect(196, h * 0.3, 112, h * 0.34); g.fillStyle = '#ffd98a'; g.fillRect(204, h * 0.33, 96, h * 0.28); g.fillStyle = '#fff'; g.fillRect(250, h * 0.33, 4, h * 0.28);
    g.fillStyle = '#ffe9a8'; g.fillRect(244, h * 0.16, 16, 10);
  });
  const wallEm = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf7a'; g.fillRect(204, h * 0.33, 96, h * 0.28); g.fillRect(244, h * 0.16, 16, 10); });
  for (const t of [wallTex, wallEm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 47); }
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, emissiveMap: wallEm, emissive: '#ffffff', emissiveIntensity: 0.9, side: THREE.BackSide, roughness: 0.85 });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R_OUT, R_OUT, 47 * 7, 72, 1, true), wallMat); wall.position.set(X0, -322 + 47 * 7 / 2, Z0); wall.receiveShadow = true; shaft.add(wall);
  // slabs, trims, rails, bridges, stairs
  const slabGeo = new THREE.LatheGeometry([new THREE.Vector2(R_IN, -0.8), new THREE.Vector2(R_OUT, -0.8), new THREE.Vector2(R_OUT, 0), new THREE.Vector2(R_IN, 0), new THREE.Vector2(R_IN, -0.8)], 72);
  const slabs = inst(slabGeo, M('#c9b48e', { roughness: 0.9 }), NF, true); shaft.add(slabs);
  const trims = inst(new THREE.CylinderGeometry(R_IN + 0.05, R_IN + 0.05, 0.85, 72, 1, true), M('#c0392b', { side: THREE.DoubleSide }), NF); shaft.add(trims);
  const NP = 48; const posts = inst(new THREE.BoxGeometry(0.16, 1.4, 0.16), M('#2a9d8f'), NF * NP); const rails = inst(new THREE.BoxGeometry(0.2, 0.2, 1), M('#2a9d8f'), NF * NP); shaft.add(posts, rails);
  const bridges = inst(new THREE.BoxGeometry(4.4, 0.45, 3.0), M('#8a5a2b'), NF, true); shaft.add(bridges);
  const NS = 24; const steps = inst(new THREE.BoxGeometry(4.6, 0.4, 1.35), M('#9c6a3c'), NF * NS, true); const carpet = inst(new THREE.BoxGeometry(2.6, 0.06, 0.95), M('#c62828'), NF * NS); shaft.add(steps, carpet);
  const column = mesh(new THREE.CylinderGeometry(1.8, 1.8, 47 * 7, 24), M('#d9c7a6'), X0, -322 + 47 * 7 / 2, Z0, shaft);
  let pi = 0;
  for (let k = 0; k < NF; k++) {
    const n = 100 - k, y = yk(n);
    setI(slabs, k, X0, y, Z0); setI(trims, k, X0, y - 0.4, Z0);
    setI(bridges, k, ...P(8.2, A0, y - 0.22), 0, -A0, 0);
    for (let j = 0; j < NP; j++) {
      const a = j / NP * Math.PI * 2, am = (j + 0.5) / NP * Math.PI * 2; const open = Math.abs(Math.atan2(Math.sin(a - A0), Math.cos(a - A0))) < 0.16;
      setI(posts, pi, ...P(R_IN + 0.25, a, y + 0.7), 0, 0, 0, open ? 0.001 : 1, open ? 0.001 : 1, open ? 0.001 : 1);
      const openR = Math.abs(Math.atan2(Math.sin(am - A0), Math.cos(am - A0))) < 0.2;
      setI(rails, pi, ...P(R_IN + 0.25, am, y + 1.4), 0, -am, 0, 1, 1, openR ? 0.001 : (2 * Math.PI * (R_IN + 0.25) / NP));
      pi++;
    }
    for (let i = 0; i < NS; i++) {
      const a = A0 + (i + 0.5) / NS * Math.PI * 2, sy = y - 7 + (i + 1) * 7 / NS - 0.2;
      setI(steps, k * NS + i, ...P(4.0, a, sy), 0, -a, 0); setI(carpet, k * NS + i, ...P(4.0, a, sy + 0.22), 0, -a, 0);
    }
  }
  // bunting strings
  const flagCols = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#f72585', '#ffffff'];
  const bunt = inst(new THREE.ConeGeometry(0.55, 1.0, 3), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 8 * 26);
  { let i = 0; [[98, 0.4], [95, 1.6], [92, 2.5], [88, 0.9], [84, 2.0], [64, 1.2], [61, 2.6], [57, 0.3]].forEach(([n, b]) => { for (let f = 0; f < 26; f++) { const s = -R_OUT + 1 + f * (2 * R_OUT - 2) / 25; const sag = (1 - (s / R_OUT) ** 2) * 2.2; setI(bunt, i, X0 + Math.cos(b) * s, yk(n) + 6.2 - sag, Z0 + Math.sin(b) * s, Math.PI, -b, 0, 1, 1, 0.12); bunt.setColorAt(i, new THREE.Color(flagCols[f % 6])); i++; } }); }
  shaft.add(bunt);
  // hanging lamps along the rail (top 45 floors)
  const lamps = []; for (let k = 0; k < NF; k += 1) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.8 + k * 0.4; const gl = glow('#ffc870', 4.5, 0.85); gl.position.set(...P(R_OUT - 2.5, a, yk(100 - k) + 5.6)); shaft.add(gl); lamps.push(gl); const b = mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff1c4' }), ...P(R_OUT - 2.5, a, yk(100 - k) + 5.6), shaft); b.castShadow = false; }
  // floor plates
  const plates = {}; for (const n of [100, 90, 80, 70, 60]) { const p = txtBoard(3.6, 2.2, '#f2c230', [[String(n), 130, '#2b2b2b', 0.56]]); const a = A0 + 0.42; p.position.set(...P(R_OUT - 0.25, a, yk(n) + 5.0)); p.rotation.y = faceTo(P(R_OUT, a, 0), C(0)); p.visible = true; plates[n] = p; }
  // the Fan + ceiling
  const FY = 7.5;
  const fan = new THREE.Group(); fan.position.set(X0, FY, Z0); shaft.add(fan);
  { const ring = mesh(new THREE.TorusGeometry(R_OUT - 0.6, 1.0, 12, 72), M('#6c757d', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, fan); ring.rotation.x = Math.PI / 2; }
  const blades = new THREE.Group(); fan.add(blades);
  mesh(new THREE.CylinderGeometry(2.8, 2.8, 2.4, 24), M('#495057', { metalness: 0.5 }), 0, 0, 0, blades);
  for (let b = 0; b < 4; b++) { const piv = new THREE.Group(); piv.rotation.y = b * Math.PI / 2; blades.add(piv); const bl = mesh(rb(22, 0.5, 5.5, 0.2), M('#adb5bd', { metalness: 0.45, roughness: 0.35 }), 13.5, 0, 0, piv); bl.rotation.x = 0.35; }
  for (let b = 0; b < 6; b++) { const bar = mesh(new THREE.BoxGeometry(2 * R_OUT, 0.35, 0.35), M('#343a40'), 0, 2.2, 0, fan); bar.rotation.y = b * Math.PI / 6; }
  const ceil = mesh(new THREE.CircleGeometry(R_OUT + 1, 64), new THREE.MeshBasicMaterial({ color: '#fff1d2', side: THREE.DoubleSide }), X0, FY + 4.5, Z0, shaft); ceil.rotation.x = Math.PI / 2;
  const leak = glow('#fff3d0', 60, 0.7); leak.position.set(X0, FY + 3.5, Z0); shaft.add(leak);
  const T_STOP = tw(18, 6) + 0.1;
  const fanAngle = (t) => t < T_STOP ? t * 7 : T_STOP * 7 + 7 * 0.35 * (1 - Math.exp(-(t - T_STOP) / 0.35));
  const spinFan = (t) => { blades.rotation.y = fanAngle(t); };
  const poison = board(7, 4, (g, w, h) => { g.fillStyle = '#ffd000'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; for (let x = -h; x < w; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x + 30 + 40, 40); g.lineTo(x + 40, 40); g.fill(); g.beginPath(); g.moveTo(x, h - 40); g.lineTo(x + 30, h - 40); g.lineTo(x + 70, h); g.lineTo(x + 40, h); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(90, h / 2, 46, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(74, h / 2 - 6, 10, 0, 7); g.arc(106, h / 2 - 6, 10, 0, 7); g.fill(); g.fillRect(78, h / 2 + 22, 24, 8);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 46px Fredoka'; g.fillText('ABOVE THE FAN:', 160, h / 2 - 30); g.font = '700 70px Fredoka'; g.fillStyle = '#c1121f'; g.fillText('POISON', 160, h / 2 + 34); });
  poison.visible = true; { const a = A0 - 0.5; poison.position.set(...P(R_OUT - 0.25, a, yk(100) + 4.6)); poison.rotation.y = faceTo(P(R_OUT, a, 0), C(0)); }
  const elev = board(5, 6, (g, w, h) => { g.fillStyle = '#8d99ae'; g.fillRect(0, 0, w, h); g.fillStyle = '#6c757d'; g.fillRect(w / 2 - 3, 120, 6, h - 120); g.fillStyle = '#fff6d6'; g.fillRect(30, 20, w - 60, 90); g.fillStyle = '#2b2b2b'; g.textAlign = 'center'; g.font = '700 54px Fredoka'; g.fillText('ELEVATOR', w / 2, 66); g.font = '500 30px Fredoka'; g.fillText('', w / 2, 98);
    g.save(); g.translate(w / 2, h * 0.62); g.rotate(-0.12); g.fillStyle = '#c9a36b'; g.fillRect(-w * 0.46, -36, w * 0.92, 72); g.fillStyle = '#c1121f'; g.font = '700 50px Fredoka'; g.fillText('OUT OF ORDER', 0, 16); g.restore(); g.fillStyle = '#2b2b2b'; g.font = '500 34px Fredoka'; g.fillText('since 1802', w / 2, h * 0.85); });
  elev.visible = true; { const a = A0 + 1.25; elev.position.set(...P(R_OUT - 0.25, a, yk(60) + 3.0)); elev.rotation.y = faceTo(P(R_OUT, a, 0), C(0)); }
  // plants on grandma's floor
  const pots = []; for (let i = 0; i < 4; i++) { const a = A0 - 0.35 - i * 0.12; const g = new THREE.Group(); g.position.set(...P(R_IN + 1.0, a, yk(90))); shaft.add(g); mesh(rb(0.9, 0.8, 0.9, 0.1), M('#c1693c'), 0, 0.4, 0, g); mesh(new THREE.SphereGeometry(0.75, 10, 8), M('#3f9a3a'), 0, 1.3, 0, g); }

  // ---------------------------------------------------------------- shaft props
  const plane = prop(new THREE.Group()); scene.add(plane);
  { const w = M('#fdfdfd', { side: THREE.DoubleSide }); const shape = new THREE.Shape(); shape.moveTo(0, 1.2); shape.lineTo(-0.9, -0.8); shape.lineTo(0, -0.5); shape.lineTo(0.9, -0.8); shape.closePath(); const m = mesh(new THREE.ShapeGeometry(shape), w, 0, 0, 0, plane); m.rotation.x = -Math.PI / 2; const k = mesh(new THREE.BoxGeometry(0.06, 0.3, 1.7), w, 0, -0.15, 0.1, plane); }
  const paper = board(6, 4.4, (g, w, h) => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e2d9c6'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.fillStyle = '#7a4e2d'; g.fillRect(w / 2 - 14, 150, 28, 110); g.fillStyle = '#3f9a3a'; for (const [x, y, r] of [[w / 2, 120, 62], [w / 2 - 50, 150, 46], [w / 2 + 50, 150, 46]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#2f86e6'; g.font = '500 44px Fredoka'; g.textAlign = 'center'; g.fillText('is anyone down there?', w / 2, h - 56); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(w - 70, 66, 34, 0, 7); g.fill(); });
  const bird = L.bird();
  const clock = (txt) => txtBoard(4.6, 2.2, '#111111', [[txt, 140, '#ff2a2a', 0.55]]);
  const c259 = clock('2:59'), c300 = clock('3:00');
  const ten = txtBoard(4.6, 2.6, '#111111', [['10', 150, '#ffd000', 0.45], ['SECONDS', 46, '#ffffff', 0.85]]);
  const flash = prop(new THREE.Group()); hero.armR.add(flash); flash.position.set(0, -2.0, 0.35); mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.9, 10), M('#333'), 0, 0, 0, flash).rotation.x = Math.PI / 2; { const gl = glow('#fff3c0', 3, 0.9); gl.position.set(0, 0, 0.6); flash.add(gl); }
  const beam = prop(new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))); flash.add(beam); beam.rotation.x = -Math.PI / 2; beam.position.z = 5;

  // ================================================================= OUTSIDE: meadow + painted sky wall
  const MZ = 400, WZ = 482;
  const grass = inst(new THREE.BoxGeometry(0.16, 1, 0.16).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 7000);
  const gr = rand(21), GB = []; for (let i = 0; i < 7000; i++) { const x = (gr() - 0.5) * 150, z = MZ - 45 + gr() * 125, h = 0.7 + gr() * 0.9; GB.push([x, z, h, gr() * 6]); grass.setColorAt(i, new THREE.Color().setHSL(0.27 + gr() * 0.06, 0.6, 0.32 + gr() * 0.12)); }
  prop(grass); scene.add(grass);
  const flowers = inst(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 700); const FL = [];
  for (let i = 0; i < 700; i++) { const x = (gr() - 0.5) * 140, z = MZ - 40 + gr() * 118; FL.push([x, z, 0.9 + gr() * 0.6]); flowers.setColorAt(i, new THREE.Color(['#ff70a6', '#ffd166', '#ffffff', '#ff4d6d', '#c77dff'][i % 5])); }
  prop(flowers); scene.add(flowers);
  const wind = (t, amp = 0.22) => { grass.visible = flowers.visible = true; for (let i = 0; i < GB.length; i++) { const [x, z, h, ph] = GB[i]; setI(grass, i, x, 0, z, Math.sin(t * 2.2 + x * 0.12 + ph) * amp * 0.5, 0, Math.sin(t * 2.6 + z * 0.1 + ph) * amp, 1, h, 1); } grass.instanceMatrix.needsUpdate = true; for (let i = 0; i < FL.length; i++) { const [x, z, h] = FL[i]; setI(flowers, i, x + Math.sin(t * 2.6 + z * 0.1) * amp * h * 0.6, h, z); } flowers.instanceMatrix.needsUpdate = true; };
  const grate = prop(new THREE.Group()); grate.position.set(0, 0, MZ); scene.add(grate);
  { const d = mesh(new THREE.CircleGeometry(3.2, 32), M('#111'), 0, 0.03, 0, grate); d.rotation.x = -Math.PI / 2; const r = mesh(new THREE.TorusGeometry(3.3, 0.35, 10, 32), M('#6c757d', { metalness: 0.5 }), 0, 0.15, 0, grate); r.rotation.x = Math.PI / 2; for (let b = 0; b < 3; b++) { const bar = mesh(new THREE.BoxGeometry(6.6, 0.25, 0.3), M('#6c757d'), 0, 0.2, 0, grate); bar.rotation.y = b * Math.PI / 3; } }
  const skyTex = canvasTex(1024, 820, (g, w, h) => { const gg = g.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#3d8fe8'); gg.addColorStop(0.75, '#a9dcff'); gg.addColorStop(1, '#cdeeff'); g.fillStyle = gg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.95)'; for (const [x, y, s] of [[180, 260, 1], [620, 180, 1.3], [880, 380, 0.9], [380, 470, 0.8]]) for (const [dx, dy, r] of [[0, 0, 50], [-55, 14, 38], [55, 12, 40], [20, -26, 36]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); } });
  const wallL = prop(mesh(new THREE.PlaneGeometry(300, 240), new THREE.MeshStandardMaterial({ map: skyTex, emissive: '#ffffff', emissiveMap: skyTex, emissiveIntensity: 0.15, roughness: 1 }), 0, 0, 0)); scene.add(wallL);
  const wallR = prop(wallL.clone()); scene.add(wallR); wallR.material = wallL.material;
  const zipTex = canvasTex(32, 64, (g, w, h) => { g.fillStyle = '#5a6470'; g.fillRect(0, 0, w, h); g.fillStyle = '#c7ced6'; g.fillRect(2, 4, 13, 24); g.fillRect(17, 36, 13, 24); }); zipTex.wrapT = THREE.RepeatWrapping; zipTex.repeat.set(1, 120);
  const zipper = prop(mesh(new THREE.BoxGeometry(0.9, 240, 0.3), new THREE.MeshStandardMaterial({ map: zipTex, metalness: 0.5, roughness: 0.4 }), 0, 0, 0)); scene.add(zipper);
  const tab = prop(new THREE.Group()); scene.add(tab);
  mesh(rb(1.0, 1.8, 0.3, 0.12), M('#c7ced6', { metalness: 0.7, roughness: 0.3 }), 0, -0.9, 0, tab); { const ring = mesh(new THREE.TorusGeometry(0.4, 0.1, 8, 16), M('#c7ced6', { metalness: 0.7 }), 0, -2.0, 0, tab); }
  const skyWall = (g = 0, tabY = 6.5) => {
    wallL.visible = wallR.visible = true; wallL.position.set(-150 - g, 120, WZ); wallR.position.set(150 + g, 120, WZ); wallL.rotation.y = wallR.rotation.y = Math.PI;
    zipper.visible = g < 0.4; zipper.position.set(-g, 120, WZ - 0.2); tab.visible = true; tab.position.set(-g * 0.9, tabY, WZ - 0.45);
  };
  // giant bedroom behind the sky
  const bedWall = prop(mesh(new THREE.PlaneGeometry(700, 400), M('#a9c7e8', { roughness: 0.95 }), 0, 150, 680)); bedWall.rotation.y = Math.PI; scene.add(bedWall);
  const sciPoster = txtBoard(60, 36, '#ffcf33', [['SCIENCE FAIR', 120, '#c1121f', 0.4], ['1st prize = A', 70, '#2b2b2b', 0.75]]);
  const behind = (on) => { bedWall.visible = on; sciPoster.visible = on; sciPoster.position.set(45, 70, 676); sciPoster.rotation.y = Math.PI; };
  const giantGary = (face = 'open', yaw = 0) => { pose(gary, { pos: [1, -53, 505], rot: Math.PI + yaw, face, scale: 14 }); };

  // ================================================================= Gary's room + terrarium (ROOM x=400)
  const desk = prop(new THREE.Group()); desk.position.set(400, -1.4, 1.5); scene.add(desk);
  mesh(rb(11, 0.5, 5, 0.1), M('#a0703c'), 0, 4.0, 0, desk); for (const [x, z] of [[-5, -2], [5, -2], [-5, 2], [5, 2]]) mesh(new THREE.BoxGeometry(0.5, 4, 0.5), M('#7a4e2d'), x, 2, z, desk);
  const terr = new THREE.Group(); terr.position.set(0, 4.25, 0.3); desk.add(terr);
  { const glass = new THREE.Mesh(new THREE.BoxGeometry(7, 4.2, 3.8), new THREE.MeshStandardMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false })); glass.position.y = 2.1; terr.add(glass);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(7, 4.2, 3.8)), new THREE.LineBasicMaterial({ color: '#ffffff' })); edges.position.y = 2.1; terr.add(edges);
    mesh(new THREE.BoxGeometry(7, 0.4, 3.8), M('#5fb547'), 0, 0.2, 0, terr); const hole = mesh(new THREE.CircleGeometry(0.7, 24), M('#111'), 0, 0.41, 0, terr); hole.rotation.x = -Math.PI / 2;
    const mini = new THREE.Group(); mini.position.set(0, 0.4, 0); mini.scale.setScalar(0.11); terr.add(mini);
    makeHouse(-20, -6, 0.2, 2, mini); makeHouse(18, -8, -0.3, 5, mini); makeHouse(-12, 9, 0.4, 7, mini); makeTree(14, 9, 1, mini); makeTree(-25, 8, 1, mini); makeTree(25, 6, 1.1, mini);
  }
  const deskSign = txtBoard(5.5, 1.6, '#fff6d6', [['MY TOWN', 70, '#c1121f', 0.38], ['science project — by Gary', 40, '#2b2b2b', 0.78]]);
  const calendar = board(5, 5.5, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e63946'; g.fillRect(0, 0, w, 110); g.fillStyle = '#fff'; g.font = '700 70px Fredoka'; g.textAlign = 'center'; g.fillText('NOVEMBER', w / 2, 80); g.fillStyle = '#999'; g.font = '500 40px Fredoka'; for (let i = 0; i < 20; i++) g.fillText(String(i + 9), 70 + (i % 5) * 92, 190 + Math.floor(i / 5) * 90); g.strokeStyle = '#e63946'; g.lineWidth = 10; g.beginPath(); g.arc(70 + 92 * 3, 190 + 90 * 3 - 14, 46, 0, 7); g.stroke(); g.fillStyle = '#e63946'; g.font = '700 38px Fredoka'; g.fillText('SCIENCE FAIR!', w / 2, h - 40); });
  const tinyHero = () => { pose(hero, { pos: [400 + 0.4, 2.85 + 0.4, 1.5 + 0.6], rot: Math.PI, face: 'shock', scale: 0.11 }); };
  const room = (gface = 'grin', g = true) => { desk.visible = true; deskSign.visible = true; deskSign.position.set(400, 1.6, 4.1); calendar.visible = true; calendar.position.set(405.5, 6.2, -7.8); if (g) { pose(gary, { pos: [400, 0, -2.6], rot: 0, face: gface, headPitch: 0.35 }); gary.armL.rotation.x = -0.9; gary.armR.rotation.x = -0.9; } };

  // ================================================================= people in the shaft
  const onFloor = (c, n, a, r = 12.5, face = 'smile', extra = {}) => { const p = P(r, a, yk(n)); pose(c, { pos: p, rot: faceTo(p, C(yk(n))), face, ...extra }); return p; };
  const neighbours = (t, n, face = 'smile', sing = false) => crowd.forEach((c, i) => { const nn = n - (i % 3) * 1 + (i % 3 === 2 ? 3 : 0); onFloor(c, nn, A0 + 0.7 + i * 0.55, 12.2 + (i % 2) * 2.5, face); if (sing) c.setFace(Math.floor(t * 5 + i) % 2 ? 'open' : 'grin'); });
  const climbPos = (s, n0) => { const a = A0 + 2 * Math.PI * s; return { p: P(4.0, a, yk(n0) + 7 * s + 0.1), a }; };
  const climber = (t, s, n0, face = 'open', night = true) => { const { p, a } = climbPos(s, n0); pose(hero, { pos: p, rot: Math.atan2(-Math.sin(a), Math.cos(a)), face, walk: 2.4, t }); if (night) { flash.visible = true; hero.armR.rotation.x = -1.3; } return p; };
  const HERO60 = A0 + 0.2;
  const shaftShot = (o) => ({ light: 'bunker', fog: [70, 420], center: [X0, o.y || 0, Z0], span: 40, ...o });
  const nightShot = (o) => ({ light: 'bunkerNight', fog: [45, 260], center: [X0, o.y || 0, Z0], span: 40, ...o });

  // ================================================================= L0 nobody has ever seen the sky
  S(0, shaftShot({ y: -40, set(lt, u, t) { spinFan(t); }, cam: u => ({ p: [X0 + 0.5, 4 - u * 6, Z0 + 0.5], l: [X0 + 6 * Math.cos(t0(u)), -300, Z0 + 6 * Math.sin(t0(u))], fov: 70 }) }));
  function t0(u) { return u * 0.9; }
  S(tw(0, 3), shaftShot({ y: yk(85), set(lt, u, t) { spinFan(t); neighbours(t, 85, 'smile'); }, cam: cam(P(17, A0 + 3.3, yk(85) + 4.6), P(16, A0 + 3.0, yk(85) + 4.4), P(12, A0 + 1.6, yk(85) + 3), 55) }));
  S(tw(0, 8), shaftShot({ y: yk(80), set(lt, u, t) { spinFan(t); }, cam: u => ({ p: P(8, A0 + 2.2, yk(78) + 2), l: [X0 + 0.5, FY, Z0 + 0.2], fov: 60 }) }));
  // L1 we live in a hole, one hundred floors deep
  S(tw(1), shaftShot({ y: yk(70), set(lt, u, t) { spinFan(t); neighbours(t, 70, 'smile'); }, cam: cam(P(8.8, A0 + 2.4, yk(72) + 3), P(8.8, A0 + 2.6, yk(72) + 2.6), P(9.5, A0 + 3.4, yk(80)), 70) }));
  S(tw(1, 5), shaftShot({ y: -150, set(lt, u, t) { spinFan(t); }, cam: u => ({ p: [X0 - 7.8, mix(-10, -190, easeOut(u)), Z0 + 1], l: [X0 - 7.7, mix(-60, -260, easeOut(u)), Z0 + 1.2], fov: 65 }), shake: 0.15 }));
  // L2 one staircase, no elevator
  S(tw(2), shaftShot({ y: yk(66), set(lt, u, t) { spinFan(t); }, cam: u => ({ p: [X0 + 0.2, yk(66) + 4.5 - u * 1.5, Z0 + 0.2], l: [X0 + 3.5 * Math.cos(1 + u), yk(76), Z0 + 3.5 * Math.sin(1 + u)], fov: 68 }) }));
  S(tw(2, 2), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); }, cam: cam(P(14, A0 + 1.1, yk(60) + 4), P(16, A0 + 1.18, yk(60) + 4), P(R_OUT, A0 + 1.25, yk(60) + 3.4), 50) }));
  // L3 at the very top: the Fan
  S(tw(3), shaftShot({ y: -20, set(lt, u, t) { spinFan(t); }, cam: u => ({ p: [X0 + 6, mix(-60, -8, easeOut(u)), Z0 + 6], l: [X0, FY + 3, Z0], fov: 60 }) }));
  S(tw(3, 7), shaftShot({ y: 0, set(lt, u, t) { spinFan(t); }, cam: cam([X0 + 8.5, -2, Z0 + 3], [X0 + 8.2, -1.5, Z0 + 3], [X0, FY, Z0], 62), flash: true }));
  // L4 bigger than the town hall, never stops
  S(tw(4), shaftShot({ y: 0, set(lt, u, t) { spinFan(t); onFloor(mayor, 100, A0 + 0.15, 9.0, 'smile'); }, cam: cam(P(22, A0 + 2.6, yk(100) + 2), P(21, A0 + 2.7, yk(100) + 2.5), [X0, FY - 1, Z0], 62) }));
  S(tw(4, 6), shaftShot({ y: 0, set(lt, u, t) { spinFan(t); }, cam: cam([X0 + 12, FY - 3, Z0 - 6], [X0 + 11, FY - 2.6, Z0 - 6], [X0 + 4, FY, Z0], 50), shake: 0.35 }));
  // L5 the mayor says: poison
  S(tw(5), shaftShot({ y: 0, set(lt, u, t) { spinFan(t); const p = onFloor(mayor, 100, A0 + 0.15, 9.2, 'open'); mayor.armR.rotation.x = -2.8; mayor.setFace(Math.floor(lt * 8) % 2 ? 'open' : 'smile'); }, cam: headCam(mayor, 6.5, 1.5, -0.5, 46) }));
  S(tw(5, 3), shaftShot({ y: 0, set(lt, u, t) { spinFan(t); }, cam: () => { const a = A0 - 0.5; const p = P(R_OUT - 7, a, yk(100) + 4.8); return { p, l: P(R_OUT, a, yk(100) + 4.6), fov: 48 }; } }));
  S(tw(5, 9), shaftShot({ y: yk(97), set(lt, u, t) { spinFan(t); neighbours(t, 97, 'shock'); }, cam: cam(P(20, A0 + 2.0, yk(97) + 4.4), P(19, A0 + 2.1, yk(97) + 4.3), P(13, A0 + 1.4, yk(97) + 3.6), 52), tint: 'rgba(60,200,80,0.12)' }));
  // L6 we sing a song every morning
  S(tw(6), shaftShot({ y: yk(62), set(lt, u, t) { spinFan(t); neighbours(t, 62, 'grin', true); }, cam: cam(P(8.6, A0 + 3.4, yk(63) + 2), P(8.6, A0 + 3.2, yk(63) + 2.2), P(13, A0 + 1.6, yk(62) + 3), 64) }));
  S(tw(6, 6), shaftShot({ y: yk(62), set(lt, u, t) { spinFan(t); const p = onFloor(mayor, 62, A0 + 0.5, 12, 'grin'); mayor.armL.rotation.z = -2.2 - Math.sin(t * 8) * 0.4; mayor.armR.rotation.z = 2.2 + Math.sin(t * 8) * 0.4; mayor.setFace(Math.floor(t * 5) % 2 ? 'open' : 'grin'); }, cam: headCam(mayor, 6, 0.5, -0.6, 48) }));
  // L7 my name is Max, floor sixty
  S(tw(7), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); onFloor(hero, 60, HERO60, 12.5, 'grin', { wave: true, t }); }, cam: headCam(hero, 4.8, 0.8, 0.1, 42) }));
  S(tw(7, 7), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); onFloor(hero, 60, A0 + 0.36, 20.5, 'smile'); hero.root.rotation.y += 0.4; }, cam: cam(P(11, A0 + 0.2, yk(60) + 4), P(12.5, A0 + 0.25, yk(60) + 4.4), P(R_OUT, A0 + 0.4, yk(60) + 4.2), 50) }));
  // L8 grandma, floor ninety
  S(tw(8), shaftShot({ y: yk(90), set(lt, u, t) { spinFan(t); onFloor(grandma, 90, A0 - 0.2, 12.5, 'smile', { sit: true }); grandma.root.position.y += 0.9; }, cam: cam(P(5, A0 - 0.9, yk(90) + 5), P(6, A0 - 0.8, yk(90) + 4.8), P(12.5, A0 - 0.2, yk(90) + 3), 46) }));
  S(tw(8, 5), shaftShot({ y: yk(90), set(lt, u, t) { spinFan(t); onFloor(grandma, 90, A0 + 0.42, 21, 'grin', { wave: true, t }); grandma.root.rotation.y += 0.5; }, cam: cam(P(11, A0 + 0.25, yk(90) + 4.4), P(12.5, A0 + 0.3, yk(90) + 4.6), P(R_OUT, A0 + 0.42, yk(90) + 4.4), 52) }));
  // L9 saw a bird once; nobody believes her
  S(tw(9), shaftShot({ y: yk(90), set(lt, u, t) { spinFan(t); onFloor(grandma, 90, A0 - 0.2, 12.5, 'open', { sit: true }); grandma.root.position.y += 0.9; }, cam: headCam(grandma, 4.2, 0.5, 0, 40) }));
  S(tw(9, 5), shaftShot({ y: yk(95), set(lt, u, t) { spinFan(t); bird.g.visible = true; bird.flap(t); bird.g.position.set(...P(8.5, A0 + 1.5 + lt * 0.9, yk(95) + 3.2)); bird.g.rotation.y = -(A0 + 1.5 + lt * 0.9) - Math.PI; }, cam: cam(P(16, A0 + 1.1, yk(95) + 3.2), P(15.5, A0 + 1.25, yk(95) + 3.2), u => P(8.5, A0 + 1.6 + u * 0.6, yk(95) + 3.2), 48), tint: 'rgba(255,200,120,0.18)' }));
  S(tw(9, 7), shaftShot({ y: yk(88), set(lt, u, t) { spinFan(t); neighbours(t, 88, 'grin'); crowd.forEach((c, i) => { c.head.rotation.y = Math.sin(t * 9 + i) * 0.35; }); }, cam: cam(P(20, A0 + 1.0, yk(88) + 4.4), P(19, A0 + 1.1, yk(88) + 4.2), P(12, A0 + 1.6, yk(88) + 3.5), 55) }));
  // L10 last Tuesday something fell down the hole
  const PL0 = tw(10, 3) - 0.6;
  const planePos = (t) => { const s = Math.max(0, t - PL0); const y = 4 - s * 22; const a = A0 + 1.0 + s * 1.6; return [X0 + 8 * Math.cos(a), y, Z0 + 8 * Math.sin(a), a]; };
  const showPlane = (t) => { const [x, y, z, a] = planePos(t); plane.visible = true; plane.position.set(x, y, z); plane.rotation.set(0.6, -a, Math.sin(t * 6) * 0.3); return [x, y, z]; };
  S(tw(10), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); onFloor(hero, 60, HERO60, 11.5, 'smile'); hero.head.rotation.x = -0.6; }, cam: cam(P(8.6, HERO60 + 0.35, yk(60) + 1.6), P(8.6, HERO60 + 0.38, yk(60) + 1.8), [X0 - 3, 0, Z0 + 5], 64) }));
  S(tw(10, 3), shaftShot({ y: -40, set(lt, u, t) { spinFan(t); showPlane(t); }, cam: () => { const p = plane.position; return { p: [p.x * 0.9 + X0 * 0.1 + 0.1, p.y + 9, p.z * 0.9 + 0.3], l: [p.x, p.y, p.z], fov: 50 }; } }));
  S(tw(10, 7), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); onFloor(hero, 60, HERO60, 11.5, 'shock'); const k = clamp(lt / 0.7); plane.visible = true; plane.position.set(...P(mix(9, 11.2, k), HERO60 + 0.05, yk(60) + mix(14, 2.6, easeOut(k)))); plane.rotation.set(0.4, -HERO60, Math.sin(t * 5) * 0.3); }, cam: cam(P(15.5, HERO60 + 0.3, yk(60) + 4.5), P(15, HERO60 + 0.25, yk(60) + 4.2), P(11, HERO60, yk(60) + 4.2), 52) }));
  // L11 a paper plane
  S(tw(11), shaftShot({ y: yk(60), set(lt, u, t) { onFloor(hero, 60, HERO60, 11.5, 'open', { armsUp: 1.2 }); const e = new THREE.Vector3(); hero.armR.updateWorldMatrix(true, true); hero.armR.localToWorld(e.set(-0.6, -2.1, 0.3)); plane.visible = true; plane.position.copy(e); plane.position.y += 0.4; plane.rotation.set(0.2, -HERO60 + Math.PI, 0); }, cam: headCam(hero, 3.8, 0.6, -0.8, 46) }));
  // L12-13 the drawing and the message
  S(tw(12), shaftShot({ y: yk(60), set() { paper.visible = true; paper.scale.setScalar(0.4); paper.position.set(...P(14, HERO60 + 0.15, yk(60) + 3.6)); paper.rotation.set(0, faceTo(P(14, HERO60 + 0.15, 0), C(0)), 0); }, cam: () => ({ p: P(8.6, HERO60 + 0.15, yk(60) + 3.9), l: P(14, HERO60 + 0.15, yk(60) + 3.7), fov: 46 }) }));
  S(tw(13, 4), shaftShot({ y: yk(60), set() { paper.visible = true; paper.scale.setScalar(0.4); paper.position.set(...P(14, HERO60 + 0.15, yk(60) + 3.6)); paper.rotation.set(0, faceTo(P(14, HERO60 + 0.15, 0), C(0)), 0); }, cam: () => ({ p: P(10.6, HERO60 + 0.15, yk(60) + 3.4), l: P(14, HERO60 + 0.15, yk(60) + 3.1), fov: 40 }), dramatic: true }));
  S(tw(13, 6), shaftShot({ y: yk(60), set(lt, u, t) { spinFan(t); onFloor(hero, 60, HERO60, 10.8, 'shock'); hero.head.rotation.x = -0.7; }, cam: u => ({ p: P(8.5, HERO60 + 0.45, yk(60) + 2.0), l: [X0 - 3, 0, Z0 + 5], fov: mix(70, 55, u) }), dramatic: true }));
  // L14 that night I started climbing
  S(tw(14), nightShot({ y: yk(60), set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; onFloor(hero, 60, HERO60, 9.6, 'smile'); hero.root.rotation.y += Math.PI; flash.visible = true; hero.armR.rotation.x = -1.3; }, cam: cam(P(14, HERO60 + 0.4, yk(60) + 4), P(13.5, HERO60 + 0.35, yk(60) + 4.2), P(6, A0, yk(60) + 3), 55) }));
  S(tw(14, 3), nightShot({ y: yk(61), set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; climber(t, 0.15 + lt * 0.5, 60); }, cam: () => { const { p, a } = climbPos(0.15 + 0.5 * 0.4, 60); return { p: P(9, a - 0.6, p[1] + 3.5), l: [p[0], p[1] + 3, p[2]], fov: 55 }; } }));
  // L15 seventy, eighty, ninety; grandma waved
  const passPlate = (n, lt, t) => { spinFan(t); wallMat.emissiveIntensity = 1.6; const p = climber(t, 0.9 + lt * 0.35, n - 1); };
  for (const [ti, n] of [[tw(15, 0), 70], [tw(15, 1), 80], [tw(15, 2), 90]]) S(ti, nightShot({ y: yk(n), set(lt, u, t) { passPlate(n, lt, t); }, cam: u => ({ p: P(16, A0 + 0.25, yk(n) + 3.5 + u * 1.2), l: P(R_OUT, A0 + 0.42, yk(n) + 5), fov: 58 }) }));
  S(tw(15, 3), nightShot({ y: yk(90), set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; onFloor(grandma, 90, A0 + 0.5, 11, 'grin', { wave: true, t }); }, cam: headCam(grandma, 4.8, -0.6, 0, 42) }));
  // L16 one hundred
  S(tw(16), nightShot({ y: yk(100), set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; const p = P(mix(6.5, 9.5, u), A0, yk(100) + 0.1); pose(hero, { pos: p, rot: faceTo(p, P(20, A0, 0)), face: 'open', walk: 2, t }); flash.visible = true; hero.armR.rotation.x = -1.3; }, cam: cam(P(20, A0 + 0.6, yk(100) + 2), P(19, A0 + 0.55, yk(100) + 2.3), P(R_OUT, A0 + 0.42, yk(100) + 4.6), 55) }));
  // L17 so loud my teeth hurt
  S(tw(17), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; onFloor(hero, 100, A0, 9.5, 'tired'); hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; hero.armL.rotation.x = 0.2; hero.armR.rotation.x = 0.2; }, cam: cam(P(15, A0 + 0.5, yk(100) + 1.5), P(14.5, A0 + 0.45, yk(100) + 1.7), [X0 + 6, FY - 2, Z0 + 1], 62), shake: 0.5 }));
  S(tw(17, 6), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; onFloor(hero, 100, A0, 9.5, 'tired'); hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; hero.head.rotation.z = Math.sin(t * 40) * 0.06; }, cam: headCam(hero, 3.8, 0, 0, 40), shake: 0.35 }));
  // L18 at exactly 3 a.m. it stopped
  const clockAt = (b) => { const a = A0 - 0.95; b.visible = true; b.position.set(...P(R_OUT - 0.25, a, yk(100) + 5)); b.rotation.y = faceTo(P(R_OUT, a, 0), C(0)); return a; };
  S(tw(18), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; clockAt(lt < 0.55 ? c259 : c300); }, cam: () => ({ p: P(R_OUT - 8, A0 - 0.95, yk(100) + 5), l: P(R_OUT, A0 - 0.95, yk(100) + 5), fov: 42 }) }));
  S(tw(18, 6), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; onFloor(hero, 100, A0, 9.5, 'open'); }, cam: cam(P(7.5, A0 + 0.5, yk(100) + 1.5), P(7.5, A0 + 0.52, yk(100) + 1.7), [X0 + 5, FY + 2, Z0], 66), dramatic: true }));
  // L19 for ten seconds
  S(tw(19), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; ten.visible = true; const a = clockAt(c300); c300.visible = false; ten.position.set(...P(R_OUT - 0.25, a, yk(100) + 5)); ten.rotation.y = faceTo(P(R_OUT, a, 0), C(0)); }, cam: () => ({ p: P(R_OUT - 8, A0 - 0.95, yk(100) + 5), l: P(R_OUT, A0 - 0.95, yk(100) + 5), fov: 42 }), flash: true }));
  S(tw(19, 2), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; const k = clamp(lt / 1.0); const p = [X0 + mix(9.5, 7, k), mix(yk(100), FY - 1.5, easeOut(k)), Z0 + 2.2]; pose(hero, { pos: p, rot: -Math.PI / 2, face: 'open', walk: 3, t }); hero.armL.rotation.x = -2.6; hero.armR.rotation.x = -2.6; }, cam: cam([X0 + 17, 2.5, Z0 + 9], [X0 + 16, 3, Z0 + 8], [X0 + 7.5, FY - 2, Z0 + 2], 55) }));
  // L20 I squeezed through
  S(tw(20), nightShot({ y: 0, set(lt, u, t) { spinFan(t); wallMat.emissiveIntensity = 1.6; const p = [X0 + 7.2, FY - 2.5 + lt * 3, Z0 + 3.2]; pose(hero, { pos: p, rot: 0, face: 'tired', armsUp: 2.9 }); hero.root.rotation.z = 0.15; }, cam: () => ({ p: [X0 + 3.5, -3, Z0 + 6.5], l: [X0 + 7.2, FY, Z0 + 3], fov: 55 }), shake: 0.15 }));
  // ================================================================= OUTSIDE
  const meadowShot = (o) => ({ light: 'meadow', center: [0, 0, MZ + 20], span: 70, ...o });
  S(tw(21), meadowShot({ set(lt, u, t) { wind(t); grate.visible = true; skyWall(); const p = [0, mix(-4.5, 0, easeOut(clamp(lt / 0.5))), MZ]; pose(hero, { pos: p, rot: 0, face: 'shock', armsUp: lt < 0.5 ? 2.9 : 0 }); }, cam: cam([3, 2.5, MZ + 9], [2.6, 2.7, MZ + 8], [0, 3, MZ], 52), flash: true }));
  S(tw(21, 1), meadowShot({ set(lt, u, t) { wind(t, 0.4); grate.visible = true; skyWall(); pose(hero, { pos: [0, 0, MZ + 2], rot: 0, face: 'grin', headTilt: Math.sin(t * 2) * 0.1 }); }, cam: headCam(hero, 4.2, 0.6, -0.2, 42), shake: 0.1 }));
  S(tw(21, 2), meadowShot({ set(lt, u, t) { wind(t); skyWall(); }, cam: cam([2, 1.1, MZ + 4], [3, 1.2, MZ + 4.5], [5, 0.8, MZ + 10], 40) }));
  S(tw(21, 3), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [0, 0, MZ + 4], rot: 0, face: 'grin', armsUp: 2.2 }); hero.armL.rotation.z = -0.6; hero.armR.rotation.z = 0.6; }, cam: u => ({ p: [1, 1.2, MZ - 2], l: [0.4, mix(6, 30, ease(u)), MZ + 30], fov: 60 }) }));
  // L22 held my breath, then I breathed
  S(tw(22), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [0, 0, MZ + 4], rot: 0, face: 'tired' }); hero.head.scale.set(1.08, 1.0, 1.08); }, cam: headCam(hero, 3.6, 0, 0, 38), dramatic: true }));
  S(tw(22, 4), meadowShot({ set(lt, u, t) { wind(t); skyWall(); hero.head.scale.set(1, 1, 1); pose(hero, { pos: [0, 0, MZ + 4], rot: 0, face: lt < 0.3 ? 'open' : 'grin' }); }, cam: headCam(hero, 4.4, 0.4, 0, 40) }));
  // L23 nothing happened, I felt amazing
  S(tw(23), meadowShot({ set(lt, u, t) { wind(t); skyWall(); grate.visible = true; pose(hero, { pos: [0, 0, MZ + 4], rot: 0, face: 'smile' }); }, cam: cam([0, 30, MZ - 20], [0, 34, MZ - 24], [0, 0, MZ + 6], 55) }));
  S(tw(23, 2), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [0, 0, MZ + 4], rot: 0.3, face: 'grin', cheer: 2.4, t }); }, cam: cam([5, 3.5, MZ + 13], [4, 3.6, MZ + 11.5], [0, 3.5, MZ + 4], 50) }));
  // L24 walked to the edge of the sky
  const EZ = WZ - 3.2;
  S(tw(24), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [0.6, 0, mix(MZ + 40, EZ - 4, u)], rot: 0, face: 'smile', walk: 1.6, t }); }, cam: u => ({ p: [8, 3, mix(MZ + 28, EZ - 18, u)], l: [0, 6, WZ], fov: 55 }) }));
  S(tw(24, 5), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [1.2, 0, EZ], rot: 0, face: 'shock', push: true }); }, cam: cam([9, 2.5, EZ - 1], [8.5, 2.6, EZ - 0.5], [1.5, 4, WZ], 52) }));
  // L25 it had a zipper
  S(tw(25), meadowShot({ set(lt, u, t) { wind(t); skyWall(); pose(hero, { pos: [1.6, 0, EZ], rot: -0.4, face: 'shock' }); }, cam: cam([-1.5, 5.5, WZ - 6], [-1.2, 5.6, WZ - 5], [0, 6, WZ], 42), flash: true }));
  // L26 I pulled it
  S(tw(26), meadowShot({ set(lt, u, t) { wind(t); const k = easeOut(clamp(lt / 1.0)); skyWall(k * 0.3, mix(6.5, 1.5, k)); pose(hero, { pos: [0.8, 0, EZ], rot: 0, face: 'tired' }); hero.armR.rotation.x = -mix(2.6, 1.2, k); hero.armL.rotation.x = -mix(2.6, 1.2, k); hero.root.rotation.x = -0.12; }, cam: cam([6, 3, EZ - 7], [5.5, 3.2, EZ - 6], [0.4, 4, WZ], 50), shake: 0.15 }));
  // L27 the other side: a giant bedroom
  S(tw(27), meadowShot({ set(lt, u, t) { wind(t); const g = mix(0.4, 6, easeOut(clamp(lt / 1.4))); skyWall(g, 1.5); behind(true); pose(hero, { pos: [0.4, 0, EZ - 2], rot: 0, face: 'shock' }); }, cam: cam([0, 3, EZ - 14], [0, 3.5, EZ - 12], [0, 12, WZ + 50], 55) }));
  S(tw(27, 7), meadowShot({ set(lt, u, t) { skyWall(6, 1.5); behind(true); }, cam: cam([0, 4, WZ - 3], [0, 6, WZ - 1.5], [12, 50, 676], 50), dramatic: true }));
  // L28 and a giant face
  S(tw(28), meadowShot({ set(lt, u, t) { wind(t); skyWall(mix(6, 10, u), 1.5); behind(true); giantGary('open', mix(-0.15, 0, u)); pose(hero, { pos: [0.4, 0, EZ - 2], rot: 0, face: 'shock' }); }, cam: cam([3, 2, EZ - 16], [2.5, 2.2, EZ - 13], [0, 12, WZ], 55), shake: 0.15 }));
  S(tw(28, 3), meadowShot({ set(lt, u, t) { skyWall(10, 1.5); behind(true); giantGary('open'); }, cam: () => ({ p: [0, 9, WZ - 12], l: [1, 12, 496], fov: 50 }), dramatic: true }));
  // L29 Gary.
  S(tw(29), meadowShot({ set(lt, u, t) { skyWall(10, 1.5); behind(true); giantGary(lt < 0.35 ? 'open' : 'grin'); pose(hero, { pos: [0.4, 0, EZ - 2], rot: 0, face: 'shock' }); }, cam: () => ({ p: [6, 1.6, EZ - 10], l: [1, 11, 496], fov: 58 }), flash: true, shake: 0.2 }));
  // L30 our whole town is his science project
  S(tw(30), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { room('grin'); }, cam: cam([406.5, 8, 7.5], [405.8, 7.6, 7], [400, 4, -0.5], 58) });
  S(tw(30, 5), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { room('grin'); }, cam: cam([400.5, 1.8, 8], [400.3, 1.8, 7.2], [400, 1.6, 4.1], 40) });
  // L31 due tomorrow
  S(tw(31), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { room('grin', false); }, cam: cam([404, 6.4, -1], [404.5, 6.3, -2], [405.5, 6.2, -7.8], 45), flash: true });
  // L32 hoping for an A: from inside the terrarium
  S(tw(32), { light: 'day', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { room('grin'); tinyHero(); gary.head.rotation.x = 0.5; }, cam: u => ({ p: [400 + 0.9, 3.4, 1.5 + 1.6], l: [400, 5.0 + u * 0.3, -2.0], fov: 62 }), dramatic: true });

  // ---------------------------------------------------------------- cut energy (lighter than the fast-cut episodes)
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.14 * k); r.p = [r.p[0] + s * 0.4 * k, r.p[1] + 0.2 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { wallMat.emissiveIntensity = 0.9; Object.values(plates).forEach(b => (b.visible = true)); poison.visible = elev.visible = true; hero.head.scale.set(1, 1, 1); st.call(this, lt, u, t); };
  });

  return { emph: ['sky', 'hole', 'hundred', 'staircase', 'elevator', 'fan', 'poison', 'song', 'max', 'sixty', 'grandma', 'ninety', 'bird', 'plane', 'tree', 'anyone', 'climbing', 'seventy', 'eighty', 'waved', 'loud', 'three', 'stopped', 'ten', 'grass', 'wind', 'flowers', 'blue', 'breathed', 'amazing', 'edge', 'zipper', 'bedroom', 'face', 'gary', 'science', 'project', 'tomorrow'] };
}
