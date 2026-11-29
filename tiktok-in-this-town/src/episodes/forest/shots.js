// Episode: lost in the forest, the Order of the Pinecone, rescuing Gary — Max talks to camera. v2 style.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, houses } = A;
  const L = lib(A);
  PRESETS.forest = { top: '#5aa0d8', bot: '#cfe6c0', sun: '#fff0c8', sunI: 2.2, hs: '#d8f0c8', hg: '#3a5a2a', hI: 1.25, fog: '#a8c8a0', elev: 0.9, az: 0.6, night: false, exp: 1.08 };
  PRESETS.lost = { top: '#6f8a7a', bot: '#c8d8b8', sun: '#f0f0d8', sunI: 1.9, hs: '#dce8d4', hg: '#4a6a3a', hI: 1.5, fog: '#8aa08a', elev: 0.7, az: 0.3, night: false, exp: 1.05 };
  PRESETS.fnight = { top: '#060c1c', bot: '#14243a', sun: '#a8bcff', sunI: 0.9, hs: '#8a9ad0', hg: '#2a3428', hI: 1.35, fog: '#0c1624', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.sunrise = { top: '#4a6ab0', bot: '#ffb070', sun: '#ffc890', sunI: 2.0, hs: '#ffd8b0', hg: '#4a5a30', hI: 1.25, fog: '#e0a880', elev: 0.25, az: 0.8, night: false, exp: 1.12 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; return { p: [e.x + f[0] * dist + r[0] * dx, e.y + dy, e.z + f[1] * dist + r[1] * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const follow = (at) => (ctx, lt, W, H, SC) => { const k = lt - at; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };

  // ================================================================= the forest (x = -1200)
  const F = [-1200, 0, 0], CL = [F[0], 0, F[2] - 60];   // CL = cult clearing
  { const g = new THREE.Group(); g.position.set(...F); scene.add(g);
    const gr = mesh(new THREE.PlaneGeometry(700, 700), M('#3f7a32', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    const path = mesh(new THREE.PlaneGeometry(5, 120), M('#8a6a44', { roughness: 1 }), 0, 0.03, 10, g); path.rotation.x = -Math.PI / 2;
    const cl = mesh(new THREE.CircleGeometry(16, 40), M('#6a5a3a', { roughness: 1 }), 0, 0.04, -60, g); cl.rotation.x = -Math.PI / 2; }
  const N = 420, trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 7), M('#5a3a22'), N);
  const fol = [0, 1, 2].map(k => new THREE.InstancedMesh(new THREE.ConeGeometry(3.2 - k * 0.8, 4.2 - k * 0.6, 8), M(['#1f5a2a', '#2a6a32', '#357a3a'][k], { roughness: 0.9 }), N));
  { const r = rand(77), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let i = 0;
    while (i < N) { const x = (r() - 0.5) * 220, z = (r() - 0.5) * 240 - 20; if (Math.abs(x) < 6 && z > -50) continue; if (Math.hypot(x, z + 60) < 20) continue; const s = 0.9 + r() * 0.9;
      sc.set(s, s, s); v.set(F[0] + x, 2 * s, F[2] + z); m.compose(v, q, sc); trunks.setMatrixAt(i, m); for (let k = 0; k < 3; k++) { v.set(F[0] + x, (4.2 + k * 2.4) * s, F[2] + z); m.compose(v, q, sc); fol[k].setMatrixAt(i, m); } i++; } }
  [trunks, ...fol].forEach(im => { im.castShadow = true; im.receiveShadow = true; scene.add(im); });
  // bushes + mushrooms near the path
  for (let i = 0; i < 40; i++) { const r = rand(i + 5); const side = i % 2 ? 1 : -1; const b = mesh(new THREE.SphereGeometry(1 + r() * 0.8, 10, 8), M('#2f7a2f'), F[0] + side * (4 + r() * 8), 0.6, F[2] + 50 - i * 3); }
  // fireflies (night)
  const flies = Array.from({ length: 30 }, () => { const g = glow('#e8ff7a', 0.9, 0.9); prop(g); scene.add(g); return g; });
  const fireflies = (t, c) => flies.forEach((g, i) => { g.visible = true; g.position.set(c[0] + Math.sin(i * 7.1 + t * 0.6) * 14, 2 + (i % 5) * 1.2 + Math.sin(t * 2 + i) * 0.5, c[2] + Math.cos(i * 3.3 + t * 0.5) * 14); g.material.opacity = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); });
  // giant pinecone
  const cone = new THREE.Group(); cone.position.set(CL[0], 0, CL[2]); scene.add(cone);
  { const core = mesh(new THREE.SphereGeometry(3, 20, 14), M('#6b4423'), 0, 6, 0, cone); core.scale.set(1, 1.9, 1); const sg = new THREE.ConeGeometry(0.9, 1.6, 4); const sm = M('#8a5a2b', { flatShading: true });
    for (let row = 0; row < 11; row++) { const y = 1.3 + row * 0.95; const ry = 3 * Math.sqrt(Math.max(0.05, 1 - ((y - 6) / 5.8) ** 2)); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + row * 0.3; const s = mesh(sg, sm, Math.cos(a) * ry, y, Math.sin(a) * ry, cone); s.lookAt(cone.position.x + Math.cos(a) * 20, y - 6, cone.position.z + Math.sin(a) * 20); s.rotateX(Math.PI / 2); } }
    mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.4, 8), M('#4a3020'), 0, 12.4, 0, cone); }
  const torches = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const g = new THREE.Group(); g.position.set(CL[0] + Math.cos(a) * 13, 0, CL[2] + Math.sin(a) * 13); scene.add(g); mesh(new THREE.CylinderGeometry(0.15, 0.2, 4.5, 6), M('#5a3a22'), 0, 2.25, 0, g); const fl = glow('#ff9a3a', 4, 0.95); fl.position.y = 4.8; g.add(fl); const fl2 = mesh(new THREE.ConeGeometry(0.35, 0.9, 8), new THREE.MeshBasicMaterial({ color: '#ffb347' }), 0, 4.8, 0, g); torches.push(fl); }
  const flick = (t) => torches.forEach((f, i) => f.scale.setScalar(4 + Math.sin(t * 13 + i * 2) * 0.6));
  // robes for the cult
  const robeOf = (c) => { const parts = []; const add = (m) => { prop(m); parts.push(m); return m; }; const br = M('#7a5232', { roughness: 0.9 }), dk = M('#5a3a22');
    add(mesh(rb(2.3, 4.2, 1.3, 0.3), br, 0, 2.3, 0, c.body)); add(mesh(rb(2.4, 0.3, 1.4, 0.1), dk, 0, 3.0, 0, c.body));
    for (const a of [c.armL, c.armR]) add(mesh(rb(1.15, 2.2, 1.15, 0.2), br, 0, -0.9, 0, a));
    add(mesh(rb(1.8, 1.0, 1.7, 0.4), br, 0, 1.45, -0.05, c.head)); add(mesh(rb(1.8, 1.6, 0.4, 0.2), br, 0, 0.75, -0.7, c.head)); for (const s of [-1, 1]) add(mesh(rb(0.25, 1.5, 1.4, 0.1), br, s * 0.85, 0.8, -0.05, c.head));
    return parts; };
  const extras = Array.from({ length: 8 }, (_, i) => { const c = V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524'][i % 4], shirt: '#7a5232', pants: '#7a5232', shoes: '#3b2a1f', sole: '#3b2a1f', belt: false, face: 'sleep' }); prop(c.root); return c; });
  const cult = [...crowd, ...extras];
  const robes = cult.map(robeOf);
  const wearRobes = () => robes.forEach(rs => rs.forEach(m => (m.visible = true)));
  // hikers: Lily + backpacks + Gary's crown + rope + sandwiches
  const lily = V2.makeChar2({ skin: '#f1c27d', shirt: '#ff9f1c', pants: '#4a4e69', hair: 'long', hairColor: '#2b1a0f', shoes: '#f4f4f4', sole: '#2a9d8f', face: 'smile' }); prop(lily.root);
  const pack = (c, col) => prop(mesh(rb(1.7, 2.2, 0.9, 0.25), M(col), 0, 3.0, -0.95, c.body));
  const packs = [pack(hero, '#e63946'), pack(gary, '#2a6fdb'), pack(lily, '#7dd14a')];
  const crown = prop(new THREE.Group()); crown.position.set(0, 1.4, 0); gary.head.add(crown); { const r = mesh(new THREE.TorusGeometry(0.85, 0.12, 8, 24), M('#3f9a3a'), 0, 0, 0, crown); r.rotation.x = Math.PI / 2; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const l = mesh(new THREE.SphereGeometry(0.25, 8, 6), M(i % 2 ? '#4fb446' : '#e8a43a'), Math.cos(a) * 0.85, 0.15, Math.sin(a) * 0.85, crown); l.scale.set(1, 0.5, 1.6); } }
  const rope = prop(new THREE.Group()); scene.add(rope); for (const y of [2.6, 3.6]) { const r = mesh(new THREE.TorusGeometry(3.2, 0.12, 6, 30), M('#c9a36b'), 0, y, 0, rope); r.rotation.x = Math.PI / 2; }
  const sandwiches = Array.from({ length: 11 }, () => { const s = L.sandwich(); scene.add(s); return s; });
  const nuts = prop(new THREE.Group()); scene.add(nuts); mesh(new THREE.CylinderGeometry(0.8, 0.5, 0.5, 14), M('#8a5a2b'), 0, 0, 0, nuts); for (let i = 0; i < 14; i++) mesh(new THREE.SphereGeometry(0.12, 6, 5), M('#e8d0a0'), (Math.random() - 0.5) * 1.0, 0.3, (Math.random() - 0.5) * 1.0, nuts);
  // phone + compass screens
  const screen = (draw) => { const g = prop(new THREE.Group()); scene.add(g); mesh(rb(3.4, 6.2, 0.35, 0.3), M('#1b1b1b', { roughness: 0.3 }), 0, 0, 0, g); mesh(new THREE.PlaneGeometry(3.0, 5.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 460, draw) }), 0, 0, 0.18, g); return g; };
  const noSig = screen((g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4d4d'; g.font = '700 34px Fredoka'; g.textAlign = 'center'; g.fillText('NO SIGNAL', w / 2, h / 2 + 40); g.strokeStyle = '#ff4d4d'; g.lineWidth = 8; g.lineCap = 'round'; for (const r of [30, 55, 80]) { g.beginPath(); g.arc(w / 2, h / 2 - 10, r, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } });
  const compass = prop(new THREE.Group()); scene.add(compass); { mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.4, 32), M('#c9a227', { metalness: 0.6 }), 0, 0, 0, compass).rotation.x = Math.PI / 2; const f = mesh(new THREE.CircleGeometry(1.9, 32), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2b2b'; g.font = '700 34px Fredoka'; g.textAlign = 'center'; g.fillText('N', 128, 44); g.fillText('S', 128, 236); g.fillText('E', 228, 140); g.fillText('W', 28, 140); g.fillStyle = '#c1121f'; g.font = '700 26px Fredoka'; g.fillText('good luck', 128, 175); }) }), 0, 0, 0.21, compass); compass.needle = mesh(new THREE.BoxGeometry(0.18, 2.8, 0.05), M('#c1121f'), 0, 0, 0.26, compass); }
  // doorstep pinecone
  const smallCone = prop(cone.clone()); smallCone.scale.setScalar(0.07); scene.add(smallCone);

  // ================================================================= helpers
  const flash = prop(new THREE.Group()); hero.armR.add(flash); flash.position.set(0, -2.0, 0.35); mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.9, 10), M('#333'), 0, 0, 0, flash).rotation.x = Math.PI / 2; { const g = glow('#fff3c0', 3, 0.95); g.position.set(0, 0, 0.6); flash.add(g); }
  const P = (dx, dz) => [F[0] + dx, 0.1, F[2] + dz];
  const hikers = (t, z, walk = 1.4, faceG = 'grin') => { pose(hero, { pos: P(0.2, z), rot: Math.PI, face: 'smile', walk, t }); pose(gary, { pos: P(-1.6, z + 3.2), rot: Math.PI, face: faceG, walk, t: t + 0.3 }); pose(lily, { pos: P(1.8, z + 2.4), rot: Math.PI, face: 'smile', walk, t: t + 0.6 }); packs.forEach(p => (p.visible = true)); };
  const dance = (t, hush = false) => cult.forEach((c, i) => { const a = i / cult.length * Math.PI * 2 + t * 0.35; pose(c, { pos: [CL[0] + Math.cos(a) * 7.5, 0.1, CL[2] + Math.sin(a) * 7.5], rot: Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI / 2, face: hush ? 'sleep' : 'open', walk: 1.2, t: t + i }); c.armL.rotation.z = -2.6 + Math.sin(t * 3 + i) * 0.3; c.armR.rotation.z = 2.6 - Math.sin(t * 3 + i) * 0.3; });
  const ring = (t, face = 'sleep', bow = 0) => cult.forEach((c, i) => { const a = i / cult.length * Math.PI * 2; pose(c, { pos: [CL[0] + Math.cos(a) * 8, 0.1, CL[2] + Math.sin(a) * 8], rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face, lean: bow }); });
  const day = (light, o) => ({ light, center: [F[0], 0, F[2]], span: 45, fog: light === 'fnight' ? [20, 140] : [40, 220], ...o });

  // L0 nobody goes into the forest (face-cam at the forest edge)
  S(0, day('forest', { center: P(0, 40), set(lt, u, t) { pose(hero, { pos: P(0.2, 44), rot: 0, face: 'smile' }); packs[0].visible = true; T(hero, t, 'serious', 'explain'); }, cam: faceCam(hero, 5.5, 0.6, 52, 1.0) }));
  // L1 hi it's Max; hiking with Gary and Lily (vlog walk)
  S(tw(1), day('forest', { center: P(0, 30), set(lt, u, t) { pose(hero, { pos: P(0.2, 34 - lt * 1.2), rot: 0, face: 'smile', walk: 1.2, t }); T(hero, t, 'happy', 'wave'); pose(gary, { pos: P(-2.4, 39 - lt * 1.2), rot: 0, face: 'grin', walk: 1.2, t }); pose(lily, { pos: P(2.4, 38.5 - lt * 1.2), rot: 0, face: 'smile', wave: true, t }); packs.forEach(p => (p.visible = true)); }, cam: faceCam(hero, 5.2, -1.4, 54, 0.6) }));
  // L2 eleven sandwiches
  S(tw(2), day('forest', { center: P(0, 30), set(lt, u, t) { pose(gary, { pos: P(0, 30), rot: 0, face: 'grin' }); gary.armL.rotation.x = -1.3; gary.armR.rotation.x = -1.3; sandwiches.forEach((s, i) => { s.visible = true; s.position.set(F[0] - 0.6 + (i % 2) * 1.2, 2.2 + Math.floor(i / 2) * 0.55, F[2] + 31.4); s.rotation.y = (i % 3) * 0.3; }); }, cam: headCam(gary, 7, 0.8, -1.4, 52), overlay: pop('x11', 0.72, 0.24, 0.1, 1.1, '#ffd166') }));
  // L3-4 trail disappeared; no signal; compass good luck
  S(tw(3), day('lost', { center: P(0, -10), set(lt, u, t) { hikers(t, -10 - lt, 0.8, 'tired'); }, cam: u => ({ p: [F[0] + mix(-6, 6, u), 14, F[2] + 6], l: [F[0], 1, F[2] - 12], fov: 58 }) }));
  S(tw(4), day('lost', { set(lt, u, t) { noSig.visible = true; noSig.position.set(0, 4, 760); }, cam: cam([0, 4, 767], [0, 4, 766], [0, 4, 760], 48) }));
  S(tw(4, 5), day('lost', { set(lt, u, t) { compass.visible = true; compass.position.set(0, 4, 760); compass.needle.rotation.z = t * 9; }, cam: cam([0, 4, 766], [0, 4, 765.4], [0, 4, 760], 46) }));
  // L5 chanting (face-cam, scared)
  S(tw(5), day('lost', { center: P(0, -14), set(lt, u, t) { pose(hero, { pos: P(0.2, -14), rot: 0.4, face: 'smile' }); packs[0].visible = true; T(hero, t, 'shock', 'hush'); }, cam: faceCam(hero, 4.8, 0.4, 52, 0.4), overlay: pop('*chanting*', 0.5, 0.22, -0.05, 0.75, '#ffffff') }));
  // L6-7 twenty robes around a giant pinecone
  S(tw(6), day('lost', { center: CL, set(lt, u, t) { wearRobes(); dance(t); flick(t); }, cam: u => ({ p: [CL[0] + mix(-18, -12, u), 6, CL[2] + 22], l: [CL[0], 5, CL[2]], fov: 56 }) }));
  S(tw(6, 9), day('lost', { center: CL, set(lt, u, t) { wearRobes(); dance(t); flick(t); }, cam: u => ({ p: [CL[0] + 3, mix(2, 9, ease(u)), CL[2] + 16], l: [CL[0], mix(5, 11, u), CL[2]], fov: 58 }) }));
  S(tw(7), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'sleep'); flick(t); }, cam: headCam(cult[2], 5, 0.6, -0.4, 50), overlay: pop('ORDER OF THE PINECONE', 0.5, 0.2, -0.04, 0.55, '#c98b47') }));
  // L8 only whisper, only pine nuts
  S(tw(8), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'smile'); cult[0].armR.rotation.x = -2.35; cult[0].armR.rotation.z = 0.7; }, cam: headCam(cult[0], 4.2, 0.4, 0, 44), overlay: pop('psst…', 0.68, 0.25, 0.1, 0.8, '#ffffff') }));
  S(tw(8, 3), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'smile'); nuts.visible = true; nuts.position.copy(wpos(cult[1].armR, [0, -2.3, 0.6])); cult[1].armR.rotation.x = -1.3; cult[1].armL.rotation.x = -1.3; }, cam: headCam(cult[1], 4.4, -0.6, -0.8, 46) }));
  // L9-10 they saw the sandwiches -> Gary is the chosen one
  S(tw(9), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'shock'); hikers(t, -40, 0, 'shock'); pose(hero, { pos: P(0.2, -40), rot: Math.PI, face: 'shock' }); pose(gary, { pos: P(-1.6, -42), rot: Math.PI, face: 'grin' }); gary.armR.rotation.x = -1.4; sandwiches[0].visible = true; sandwiches[0].position.copy(wpos(gary.armR, [0, -2.2, 0.4])); }, cam: cam([F[0] - 10, 4.5, F[2] - 34], [F[0] - 9, 4.6, F[2] - 35], [F[0] - 1, 3.5, F[2] - 44], 56) }));
  S(tw(10), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'grin', 0.6 * easeOut(clamp(lt / 0.5))); pose(gary, { pos: [CL[0], 0.1, CL[2] + 10], rot: Math.PI, face: 'shock' }); packs[1].visible = true; }, cam: cam([CL[0] + 4, 5, CL[2] + 20], [CL[0] + 3, 5.5, CL[2] + 18], [CL[0], 4, CL[2] + 8], 56), overlay: pop('THE CHOSEN ONE', 0.5, 0.22, -0.05, 0.8, '#ffd166') }));
  // L11 Lily and I ran. Gary did not.
  S(tw(11), day('lost', { center: P(0, -30), set(lt, u, t) { pose(hero, { pos: P(0.3, -36 + lt * 9), rot: 0, face: 'shock', walk: 3, t }); pose(lily, { pos: P(2, -34 + lt * 9), rot: 0, face: 'shock', walk: 3, t: t + 0.2 }); hero.armL.rotation.z = -1.2; packs[0].visible = packs[2].visible = true; }, cam: u => ({ p: [F[0] + 1, 4, F[2] - 20 + u * 8], l: [F[0] + 1, 3.5, F[2] - 30 + u * 8], fov: 58 }), shake: 0.3 }));
  S(tw(11, 4), day('lost', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'grin', 0.5); pose(gary, { pos: [CL[0], 0.1, CL[2] + 10], rot: 0, face: 'grin', wave: true, t }); crown.visible = true; }, cam: headCam(gary, 5.5, 0.4, -0.6, 50) }));
  // L12 SPOKEN CTA: follow me if you want to know if Gary survived
  S(tw(12), day('lost', { center: P(0, -14), set(lt, u, t) { pose(hero, { pos: P(0.2, -14), rot: 0.3, face: 'smile' }); packs[0].visible = true; const g = (t >= tw(12, 8) && t < tw(12, 10)) ? 'point' : (t > tw(12, 10) ? 'shrug' : 'explain'); T(hero, t, t > tw(12, 10) ? 'smug' : 'worried', g, 1); }, cam: faceCam(hero, 4.4, 0, 50, 0.8), overlay: (ctx, lt, W, H, SC) => follow(tw(12, 8) - tw(12))(ctx, lt, W, H, SC) }));
  // L13 that night we sneaked back (face-cam with flashlight, whispering)
  S(tw(13), day('fnight', { center: P(0, -40), set(lt, u, t) { pose(hero, { pos: P(0.2, -44), rot: 0.2, face: 'smile' }); T(hero, t, 'serious', 'flash', 2); flash.visible = true; packs[0].visible = true; pose(lily, { pos: P(2.6, -46), rot: 0.4, face: 'tired' }); fireflies(t, P(0, -44)); }, cam: faceCam(hero, 4.6, 0.6, 50, 0.4) }));
  // L14 Gary tied to the pinecone, crown of leaves
  const tied = (t, face = 'tired') => { rope.visible = true; rope.position.set(CL[0], 0, CL[2]); pose(gary, { pos: [CL[0], 0.1, CL[2] + 3.1], rot: 0, face }); crown.visible = true; gary.armL.rotation.z = -0.15; gary.armR.rotation.z = 0.15; };
  S(tw(14), day('fnight', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'sleep'); tied(t); flick(t); fireflies(t, CL); }, cam: cam([CL[0] + 8, 5, CL[2] + 20], [CL[0] + 6, 5.5, CL[2] + 17], [CL[0], 5, CL[2] + 2], 56) }));
  S(tw(14, 7), day('fnight', { center: CL, set(lt, u, t) { tied(t, 'sad'); flick(t); }, cam: headCam(gary, 4.2, 0.4, 0.4, 44), overlay: pop('crown of leaves', 0.5, 0.2, -0.05, 0.6, '#7dd14a') }));
  // L15 the ceremony was about to start
  S(tw(15), day('fnight', { center: CL, set(lt, u, t) { wearRobes(); ring(t, 'open', 0.2 * Math.sin(t * 3)); cult.forEach(c => { c.armL.rotation.z = -2.8; c.armR.rotation.z = 2.8; }); tied(t, 'shock'); flick(t); }, cam: u => ({ p: [CL[0], mix(16, 22, u), CL[2] + 18], l: [CL[0], 3, CL[2]], fov: 60 }) }));
  // L16 the only thing I'm good at (face-cam, determined)
  S(tw(16), day('fnight', { center: P(0, -48), set(lt, u, t) { pose(hero, { pos: [CL[0] + 3, 0.1, CL[2] + 22], rot: 0.3, face: 'smile' }); T(hero, t, 'serious', 'idle', 3); flash.visible = true; hero.armR.rotation.x = -1.35; }, cam: faceCam(hero, 4.2, 0, 48, 0.6), dramatic: true }));
  // L17 HUSS!
  S(tw(17), day('fnight', { center: CL, set(lt, u, t) { pose(hero, { pos: [CL[0] + 3, 0.1, CL[2] + 18], rot: Math.PI, face: 'shock' }); hero.armL.rotation.z = -2.4; hero.armR.rotation.z = 2.4; packs[0].visible = true; wearRobes(); ring(t, 'shock'); tied(t, 'shock'); flick(t); }, cam: cam([CL[0] + 3, 4, CL[2] + 26], [CL[0] + 3, 4.2, CL[2] + 25], [CL[0] + 2, 4, CL[2] + 12], 60), shake: 0.7, flash: true, overlay: pop('HUSS!', 0.5, 0.25, -0.08, 1.5, '#e8ff3a') }));
  // L18 they hate loud noises; ran into the trees
  S(tw(18), day('fnight', { center: CL, set(lt, u, t) { wearRobes(); cult.forEach((c, i) => { const a = i / cult.length * Math.PI * 2; const r = 8 + lt * 9; pose(c, { pos: [CL[0] + Math.cos(a) * r, 0.1, CL[2] + Math.sin(a) * r], rot: Math.atan2(Math.cos(a), Math.sin(a)), face: 'shock', walk: 3.4, t: t + i }); c.armL.rotation.z = -2.2; c.armR.rotation.z = 2.2; }); tied(t, 'open'); flick(t); }, cam: u => ({ p: [CL[0] + 2, mix(18, 24, u), CL[2] + 16], l: [CL[0], 2, CL[2]], fov: 62 }), shake: 0.3 }));
  // L19 untied Gary; eating his last sandwich
  S(tw(19), day('fnight', { center: CL, set(lt, u, t) { pose(gary, { pos: [CL[0], 0.1, CL[2] + 4], rot: 0, face: 'grin' }); crown.visible = true; gary.armR.rotation.x = -1.6; sandwiches[0].visible = true; sandwiches[0].position.copy(wpos(gary.armR, [0, -2.2, 0.5])); pose(hero, { pos: [CL[0] + 2.4, 0.1, CL[2] + 5.5], rot: -0.8, face: 'tired' }); pose(lily, { pos: [CL[0] - 2.4, 0.1, CL[2] + 5.5], rot: 0.8, face: 'tired' }); flick(t); }, cam: cam([CL[0], 4.8, CL[2] + 13], [CL[0], 4.8, CL[2] + 11.5], [CL[0], 4.2, CL[2] + 4.5], 52) }));
  // L20 trail at sunrise
  S(tw(20), day('sunrise', { center: P(0, 20), set(lt, u, t) { hikers(t, mix(20, 34, u), 1.2, 'grin'); pose(hero, { pos: P(0.2, mix(20, 34, u)), rot: 0, face: 'grin', walk: 1.2, t }); pose(gary, { pos: P(-1.6, mix(18, 32, u)), rot: 0, face: 'grin', walk: 1.2, t: t + 0.3 }); pose(lily, { pos: P(1.8, mix(18.5, 32.5, u)), rot: 0, face: 'smile', walk: 1.2, t: t + 0.6 }); crown.visible = true; }, cam: cam([F[0] + 5, 5, F[2] + 46], [F[0] + 4, 5.2, F[2] + 44], [F[0], 3, F[2] + 26], 56) }));
  // L21 Gary misses them, whispering
  S(tw(21), day('forest', { center: [8, 0, 24], set(lt, u, t) { pose(gary, { pos: [8, 0.3, 24], rot: -0.3, face: 'smile' }); crown.visible = true; gary.armR.rotation.x = -2.35; gary.armR.rotation.z = 0.7; gary.head.rotation.z = 0.15; }, cam: headCam(gary, 4.4, 0.5, 0, 44), overlay: pop('psst…', 0.7, 0.24, 0.1, 0.8, '#ffffff') }));
  // L22 a pinecone on my doorstep
  S(tw(22), day('lost', { center: [15, 0, 8], set(lt, u, t) { smallCone.visible = true; smallCone.position.set(14.3, 0.3, 8); }, cam: cam([10, 2.4, 11], [10.6, 2.2, 10.4], [14.3, 0.8, 8], 46), dramatic: true }));
  // L23 SPOKEN CTA: follow me, I think they're coming
  S(tw(23), day('lost', { center: [12, 0, 8], set(lt, u, t) { pose(hero, { pos: [12.5, 0.3, 4.5], rot: -0.9, face: 'smile' }); const g = t < tw(23, 2) ? 'point' : 'idle'; T(hero, t, t < tw(23, 2) ? 'serious' : 'scared', g, 4); smallCone.visible = true; smallCone.position.set(14.3, 0.3, 8); if (lt > 1.0) { const c = cult[3]; wearRobes(); pose(c, { pos: [6, 0.3, 14], rot: 2.6, face: 'sleep' }); } }, cam: faceCam(hero, 4.2, 0, 48, 0.9), dramatic: true, overlay: (ctx, lt, W, H, SC) => follow(0)(ctx, lt, W, H, SC) }));

  // per-frame resets + subtle cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.12 * k); r.p = [r.p[0] + s * 0.4 * k, r.p[1] + 0.2 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); st.call(this, lt, u, t); };
  });

  return { emph: ['forest', 'why', 'max', 'gary', 'lily', 'eleven', 'sandwiches', 'disappeared', 'signal', 'luck', 'chanting', 'robes', 'pinecone', 'order', 'whisper', 'nuts', 'chosen', 'ran', 'not', 'follow', 'support', 'night', 'tied', 'crown', 'ceremony', 'huss', 'loud', 'trees', 'last', 'sunrise', 'misses', 'whispering', 'doorstep', 'coming'] };
}
