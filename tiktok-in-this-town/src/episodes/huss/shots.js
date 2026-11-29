// Episode: "everybody is doomscrolling except me — HUSS!" (v2 style). Max does extreme ironing.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, sweat, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, houses, cars, updConfetti, sandwich: _s } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  PRESETS.grey = { top: '#7f8fa6', bot: '#c8d0dc', sun: '#e8eef8', sunI: 1.6, hs: '#dfe6f0', hg: '#6c7a5a', hI: 1.2, fog: '#c8d0dc', elev: 0.9, az: 0.6, night: false, exp: 1.05 };
  PRESETS.sky = { ...PRESETS.day, elev: 1.1 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };

  // ================================================================= phones
  const feedTex = canvasTex(256, 460, (g, w, h) => {
    g.fillStyle = '#111'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 40, 0, h - 60); gr.addColorStop(0, '#ff4fb8'); gr.addColorStop(1, '#4c7dff'); g.fillStyle = gr; g.fillRect(10, 40, w - 20, h - 110);
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(w / 2, 190, 60, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(w / 2 - 20, 180, 9, 0, 7); g.arc(w / 2 + 20, 180, 9, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#1b1b1b'; g.beginPath(); g.arc(w / 2, 200, 26, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#fff'; for (const [y, c] of [[250, '#ff4d6d'], [300, '#fff'], [350, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(w - 34, y, 14, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.font = '700 22px Fredoka'; g.fillText('@skibidi_sigma', 18, h - 84); g.font = '500 18px Fredoka'; g.fillText('wait for it… 💀', 18, h - 60); g.fillStyle = '#333'; g.fillRect(0, h - 44, w, 44);
  });
  const blackTex = canvasTex(256, 460, (g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4d4d'; g.font = '700 30px Fredoka'; g.textAlign = 'center'; g.fillText('NO SIGNAL', w / 2, h / 2); g.strokeStyle = '#ff4d4d'; g.lineWidth = 8; g.lineCap = 'round'; for (const r of [30, 55, 80]) { g.beginPath(); g.arc(w / 2, h / 2 - 40, r, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } });
  const feedMat = new THREE.MeshBasicMaterial({ map: feedTex }), blackMat = new THREE.MeshBasicMaterial({ map: blackTex });
  const phoneFor = (c) => { const g = prop(new THREE.Group()); g.position.set(0, -1.95, 0.5); c.armR.add(g); mesh(rb(0.62, 1.1, 0.12, 0.08), M('#1b1b1b', { roughness: 0.3 }), 0, 0, 0, g); g.scr = mesh(new THREE.PlaneGeometry(0.54, 0.98), feedMat, 0, 0, -0.07, g); g.scr.rotation.y = Math.PI; g.gl = glow('#7fb2ff', 2.4, 0.55); g.gl.position.set(0, 0.2, -0.5); g.add(g.gl); return g; };
  const scrollers = [...crowd, grandma, mayor, gary, oldMan];
  const PH = new Map(scrollers.map(c => [c, phoneFor(c)]));
  let wifi = true;
  const scroll = (c, pos, rot, t, o = {}) => { pose(c, { pos, rot, face: o.face || 'tired', headPitch: o.up ?? 0.45, walk: o.walk, t }); c.armR.rotation.x = -1.25; c.armR.rotation.z = 0.25; const p = PH.get(c); p.visible = true; p.scr.material = wifi ? feedMat : blackMat; p.gl.visible = wifi; if (wifi) c.armR.rotation.x += Math.sin(t * 9 + pos[2]) * 0.03; };
  const ZOMB = (i) => [(i % 2 ? 1 : -1) * (6.6 + (i % 3) * 0.4), 0.3, 26 - i * 6.5];
  const zombies = (t, o = {}) => crowd.forEach((c, i) => { const p = ZOMB(i); const dz = o.still ? 0 : ((t * 1.1 + i) % 6) * (i % 2 ? -1 : 1); scroll(c, [p[0], p[1], p[2] + dz], i % 2 ? Math.PI : 0, t, { walk: o.still ? 0 : 1.0, ...o }); });

  // ================================================================= extreme ironing kit
  const flowersTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#9ad1ff'; g.fillRect(0, 0, w, h); const r = rand(3); for (let i = 0; i < 26; i++) { g.fillStyle = ['#ff70a6', '#ffd166', '#ffffff'][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 5, 0, 7); g.fill(); } });
  const boardMat = new THREE.MeshStandardMaterial({ map: flowersTex, roughness: 0.7 });
  function ironKit(shirtCol = '#4c7dff') {
    const k = { g: prop(new THREE.Group()) }; scene.add(k.g);
    const top = new THREE.Group(); top.position.y = 3.2; k.g.add(top); k.top = top;
    mesh(rb(4.6, 0.18, 1.4, 0.08), boardMat, 0, 0, 0, top); mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.18, 20, 1, false, 0, Math.PI), boardMat, 2.3, 0, 0, top).rotation.y = -Math.PI / 2;
    for (const s of [-1, 1]) { const l = mesh(rb(0.12, 3.7, 0.12, 0.04), M('#c9ced6', { metalness: 0.6 }), 0, 1.6, 0, k.g); l.rotation.x = s * 0.45; }
    k.shirt = mesh(rb(2.4, 0.06, 1.2, 0.03), M(shirtCol), -0.2, 0.12, 0, top);
    k.iron = new THREE.Group(); top.add(k.iron);
    mesh(rb(1.3, 0.3, 0.7, 0.12), M('#f4f4f4', { metalness: 0.4, roughness: 0.25 }), 0, 0.25, 0, k.iron); mesh(rb(1.15, 0.28, 0.55, 0.12), M('#e63946'), -0.05, 0.5, 0, k.iron);
    mesh(rb(0.8, 0.14, 0.18, 0.06), M('#1b1b1b'), -0.05, 0.92, 0, k.iron); for (const x of [-0.4, 0.3]) mesh(rb(0.12, 0.35, 0.14, 0.04), M('#1b1b1b'), x, 0.75, 0, k.iron);
    k.steam = L.burst(24, '#ffffff', 0.25, 1.5, 3.5, -1, 1.1, true);
    k.set = (pos, yaw, t, speed = 3) => { k.g.visible = true; k.g.position.set(...pos); k.g.rotation.set(0, yaw, 0); k.iron.position.x = Math.sin(t * speed) * 0.9; const w = wpos(k.iron, [0.6, 0.4, 0]); k.steam.update((t * 1.3) % 1.1, w.toArray()); };
    k.handle = () => wpos(k.iron, [0, 0.95, 0]);
    return k;
  }
  const kit = ironKit('#ffd166');
  const crowdKits = crowd.map((c, i) => ironKit(['#4c7dff', '#ff70a6', '#7dffb0', '#ffd166', '#c77dff', '#ff9f1c', '#4cc9f0', '#f72585'][i]));
  // stand behind a kit and hold the iron
  const ironer = (c, k, pos, yaw, t, face = 'grin', speed = 3) => { k.set(pos, yaw, t, speed); const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); pose(c, { pos: [pos[0] - f.x * 1.55, pos[1] + 0.0, pos[2] - f.z * 1.55], rot: yaw, face }); const h = k.handle(); c.armR.rotation.x = -1.15 - Math.sin(t * speed) * 0.08; c.armR.rotation.z = 0.35 * Math.sin(t * speed) - 0.15; c.armL.rotation.x = -0.9; };
  // cape
  const cape = prop(new THREE.Group()); cape.position.set(0, 4.0, -0.58); hero.body.add(cape);
  const capeM = mesh(rb(2.1, 3.6, 0.08, 0.04), M('#d62828', { roughness: 0.5, side: THREE.DoubleSide }), 0, -1.8, 0, cape);
  const flutter = (t, s = 1) => { cape.visible = true; cape.rotation.x = 0.25 + s * (0.35 + Math.sin(t * 11) * 0.12); cape.rotation.z = Math.sin(t * 7) * 0.06 * s; };
  // HUSS pops
  const pops = [0, 1, 2].map(() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const g = cv.getContext('2d'); g.font = '700 150px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#1b1b1b'; g.save(); g.translate(256, 100); g.rotate(-0.08); g.strokeText('HUSS!', 0, 0); g.fillStyle = '#e8ff3a'; g.fillText('HUSS!', 0, 0); g.restore(); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const s = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false }))); s.renderOrder = 99; scene.add(s); return s; });
  const hussOv = (x = 0.5, y = 0.3, rot = -0.08, size = 1) => (ctx, lt, W, H, SC) => { const k = lt; if (k > 1.3) return; const b = (k < 0.1 ? easeOut(k / 0.1) * 1.3 : 1.3 - Math.min(0.3, (k - 0.1) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 1.0) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${200 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 34 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText('HUSS!', 0, 0); ctx.fillStyle = '#e8ff3a'; ctx.fillText('HUSS!', 0, 0); ctx.restore(); };
  const huss = (i, p, k, size = 5) => { return; if (k < 0 || k > 1.2) return; const s = pops[i]; s.visible = true; const b = k < 0.12 ? easeOut(k / 0.12) * 1.25 : 1.25 - Math.min(0.25, (k - 0.12) * 2); s.scale.set(size * b, size * b * 0.375, 1); s.position.set(p[0], p[1] + k * 0.8, p[2]); s.material.opacity = 1 - Math.max(0, k - 0.9) / 0.3; };

  // ================================================================= sets
  // bus
  const bus = prop(new THREE.Group()); scene.add(bus);
  mesh(rb(3.6, 3.8, 13, 0.45), M('#e63946'), 0, 2.6, 0, bus); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.1, 1.3, 11), new THREE.MeshStandardMaterial({ color: '#1d3557', roughness: 0.15 }), s * 1.81, 3.2, -0.3, bus);
  mesh(new THREE.BoxGeometry(3.2, 1.3, 0.1), new THREE.MeshStandardMaterial({ color: '#1d3557', roughness: 0.15 }), 0, 3.2, 6.51, bus); mesh(new THREE.BoxGeometry(3.62, 0.35, 13.02), M('#ffd166'), 0, 1.6, 0, bus);
  for (const [x, z] of [[-1.7, 4.2], [1.7, 4.2], [-1.7, -4.2], [1.7, -4.2]]) { const w = mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 16), M('#1e1e1e'), x, 0.8, z, bus); w.rotation.z = Math.PI / 2; }
  const BUS_TOP = 4.5;
  // clock tower platform (on the town hall spire)
  const CT = [-23, 30.3, -40];
  const plat = prop(mesh(rb(5, 0.5, 5, 0.1), M('#8a5a2b'), CT[0], CT[1] - 0.25, CT[2])); scene.add(plat);
  // water tower
  const WT = [36, 0, -14];
  const wtower = new THREE.Group(); wtower.position.set(...WT); scene.add(wtower);
  for (const [x, z] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) mesh(rb(0.6, 18, 0.6, 0.1), M('#8d99ae'), x, 9, z, wtower);
  for (const y of [5, 11]) for (const r of [0, Math.PI / 2]) { const b = mesh(new THREE.BoxGeometry(10.2, 0.3, 0.3), M('#8d99ae'), 0, y, 0, wtower); b.rotation.y = r; }
  const tankTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#7fb3d5'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 72px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WATER ★ TOWN', w / 2, h / 2 + 4); g.fillStyle = '#5a8fb5'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); });
  mesh(new THREE.CylinderGeometry(6, 6, 6.5, 40), new THREE.MeshStandardMaterial({ map: tankTex, roughness: 0.5 }), 0, 21.25, 0, wtower);
  mesh(new THREE.CylinderGeometry(6.3, 6.3, 0.4, 40), M('#5a8fb5'), 0, 24.6, 0, wtower);
  { const rail = mesh(new THREE.TorusGeometry(6.1, 0.12, 8, 48), M('#c9ced6', { metalness: 0.5 }), 0, 26, 0, wtower); rail.rotation.x = Math.PI / 2; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.12, 1.4, 0.12), M('#c9ced6'), Math.cos(a) * 6.1, 25.4, Math.sin(a) * 6.1, wtower); } }
  const WTOP = [WT[0], 24.8, WT[2]];
  // big phone screens for close-ups
  const bigPhone = (draw) => { const g = prop(new THREE.Group()); scene.add(g); mesh(rb(3.4, 6.2, 0.35, 0.3), M('#1b1b1b', { roughness: 0.3 }), 0, 0, 0, g); mesh(new THREE.PlaneGeometry(3.0, 5.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 460, draw) }), 0, 0, 0.18, g); return g; };
  const scrBig = bigPhone((g, w, h) => g.drawImage(feedTex.image, 0, 0));
  const scrTime = bigPhone((g, w, h) => { g.fillStyle = '#f4f4f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = '700 28px Fredoka'; g.fillText('Screen Time', 20, 60); g.font = '500 18px Fredoka'; g.fillStyle = '#777'; g.fillText('Yesterday', 20, 90); g.fillStyle = '#1b1b1b'; g.font = '700 70px Fredoka'; g.fillText('14h 02m', 20, 170); g.fillStyle = '#e63946'; g.font = '700 24px Fredoka'; g.fillText('▲ 312% from last week', 20, 210); const r = rand(2); for (let i = 0; i < 7; i++) { const hh = 40 + r() * 140; g.fillStyle = i === 6 ? '#e63946' : '#4c7dff'; g.fillRect(24 + i * 32, 420 - hh, 22, hh); } });
  const scrStreak = bigPhone((g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(128, 90); g.quadraticCurveTo(200, 170, 170, 230); g.quadraticCurveTo(150, 280, 128, 280); g.quadraticCurveTo(80, 280, 86, 220); g.quadraticCurveTo(90, 170, 128, 90); g.fill(); g.fillStyle = '#ffd166'; g.beginPath(); g.ellipse(128, 240, 24, 34, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 40px Fredoka'; g.textAlign = 'center'; g.fillText('STREAK', 128, 340); g.fillStyle = '#ff4d4d'; g.font = '700 70px Fredoka'; g.fillText('0', 128, 410); });
  const scrNotif = bigPhone((g, w, h) => { g.fillStyle = '#1b2440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(14, 30 + i * 70, w - 28, 58); g.fillStyle = ['#ff4d6d', '#4c7dff', '#ffd166'][i % 3]; g.fillRect(24, 40 + i * 70, 38, 38); g.fillStyle = '#1b1b1b'; g.font = '700 18px Fredoka'; g.fillText(['Wi-Fi is back!', '99+ new videos', 'you missed 3 trends', 'come back pls', 'Wi-Fi is back!!', 'hello??'][i], 72, 64 + i * 70); } });
  const wifiBoard = L.board(6, 6, (g, w, h) => { g.fillStyle = '#fff6d6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b2b2b'; g.lineWidth = 34; g.lineCap = 'round'; for (const r of [70, 140, 210]) { g.beginPath(); g.arc(w / 2, h * 0.72, r, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); } g.fillStyle = '#2b2b2b'; g.beginPath(); g.arc(w / 2, h * 0.72, 26, 0, 7); g.fill(); });
  const wifiX = L.board(6, 6, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0)'; g.strokeStyle = '#e10600'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 90); g.lineTo(w - 90, h - 90); g.moveTo(w - 90, 90); g.lineTo(90, h - 90); g.stroke(); });
  wifiX.material?.forEach?.(m => { if (m.map) { m.transparent = true; } });
  // dog filter on the mayor
  const dog = prop(new THREE.Group()); mayor.head.add(dog);
  for (const s of [-1, 1]) { const e = mesh(rb(0.55, 1.2, 0.18, 0.15), M('#8a5a2b'), s * 0.95, 1.6, 0.1, dog); e.rotation.z = s * 0.5; }
  mesh(new THREE.SphereGeometry(0.2, 12, 10), M('#1b1b1b', { roughness: 0.2 }), 0, 0.55, 0.78, dog); const tongue = mesh(rb(0.35, 0.5, 0.06, 0.12), M('#ff7a9a'), 0, 0.05, 0.7, dog);
  { const sp = glow('#fff6a8', 1.2, 0.9); sp.position.set(0.85, 1.25, 0.7); dog.add(sp); }
  // skateboard + parachute pack + sandwich
  const skate = prop(new THREE.Group()); scene.add(skate); mesh(rb(3.0, 0.15, 1.0, 0.07), M('#c77dff'), 0, 0.55, 0, skate); for (const x of [-1.0, 1.0]) for (const z of [-0.35, 0.35]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 12), M('#ffd166'), x, 0.25, z, skate).rotation.x = Math.PI / 2;
  const pack = prop(mesh(rb(1.6, 1.8, 0.7, 0.2), M('#2a9d8f'), 0, 3.1, -0.85, mayor.body));
  const sand = L.sandwich(); scene.add(sand);

  // ================================================================= cast helpers
  const LAMP = [8.9, 0.3, 12];
  const S0 = { light: 'day', center: [0, 0, 0], span: 50 };
  const day = (o) => ({ ...S0, ...o });

  // ================================================================= L0 everybody doomscrolling, except me
  S(0, day({ set(lt, u, t) { zombies(t); ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t, 'grin'); flutter(t, 0.4); }, cam: cam([2.5, 7, 22], [2, 5.5, 14], [0, 3.5, -2], 60) }));
  S(tw(0, 3), day({ set(lt, u, t) { zombies(t, { still: true }); }, cam: headCam(crowd[1], 4.8, 0.6, -0.6, 46) }));
  S(tw(0, 5), day({ set(lt, u, t) { scrBig.visible = true; scrBig.position.set(0, 4, 60); scrBig.rotation.set(0, 0, 0); }, cam: cam([0, 4, 67], [0, 4, 65.5], [0, 4, 60], 48) }));
  S(tw(0, 6), day({ set(lt, u, t) { zombies(t); ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t, 'grin'); flutter(t, 0.4); }, cam: cam([3, 4, -14], [2, 4.2, -12], [0, 3.6, -4], 52) }));
  // L1 HUSS HUSS HUSS
  const hussShot = (i, camf) => S(tw(1, i), day({ set(lt, u, t) { zombies(t, { still: true }); ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t * 2, 'open', 5); flutter(t, 0.8); huss(i, [mix(-2, 3, i / 2), 8 - i * 0.5, -6], lt); }, cam: camf, shake: 0.35, flash: i === 0, overlay: hussOv([0.5, 0.35, 0.62][i], [0.28, 0.22, 0.3][i], [-0.1, 0.08, -0.05][i]) }));
  hussShot(0, cam([4, 3, -13], [3.5, 3.2, -12], [0.5, 4.5, -4], 52)); hussShot(1, cam([-5, 6, -11], [-4.5, 6, -10.5], [0.5, 4.5, -4], 52)); hussShot(2, headCam(hero, 4.6, -1.8, 0.3, 46));
  // L2 I do extreme ironing
  S(tw(2), day({ set(lt, u, t) { ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t, 'grin'); flutter(t, 0.5); hero.armL.rotation.x = 0; hero.armL.rotation.z = -2.6; }, cam: cam([0.5, 5, -15], [0.5, 4.6, -13], [0.5, 4.2, -5], 55) }));
  S(tw(2, 3), day({ set(lt, u, t) { ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t * 1.5, 'grin'); }, cam: () => { const p = wpos(kit.iron); return { p: [p.x + 2.2, p.y + 1.2, p.z - 2.2], l: [p.x, p.y + 0.3, p.z], fov: 44 }; } }));
  // L3 most dangerous places: on a roof ridge
  const RIDGE = (() => { const h = houses['R24']; const hh = h.children[0].geometry.parameters.height; return [20, hh + 3.8, 24]; })();
  S(tw(3), day({ set(lt, u, t) { ironer(hero, kit, [RIDGE[0] - 1.2, RIDGE[1] - 3.2 + 0.3, RIDGE[2]], -Math.PI / 2, t, 'grin'); kit.g.position.y = RIDGE[1] - 2.9; hero.root.position.y = RIDGE[1]; flutter(t, 1); }, cam: cam([6, 6, 34], [5, 7, 32], [19, RIDGE[1] + 1, 24], 55) }));
  S(tw(3, 6), day({ set(lt, u, t) { ironer(hero, kit, [RIDGE[0] - 1.2, 0, RIDGE[2]], -Math.PI / 2, t, 'grin'); kit.g.position.y = RIDGE[1] - 2.9; hero.root.position.y = RIDGE[1]; flutter(t, 1); }, cam: cam([14, RIDGE[1] - 4, 18], [14.5, RIDGE[1] - 3.5, 18.5], [19.5, RIDGE[1] + 2.5, 24], 60), dramatic: true }));
  // L4 grandma 14h screen time
  const BK = [600, 0, -600]; L.interior(BK[0], BK[2], 22, 18, 8, { lamps: [[-5, -3], [5, -3], [0, 3]] });
  const sofa = new THREE.Group(); sofa.position.set(BK[0], 0, BK[2] - 3); scene.add(sofa); mesh(rb(6, 1.4, 2.4, 0.3), M('#c0392b'), 0, 1.2, 0, sofa); mesh(rb(6, 2.2, 0.7, 0.3), M('#a52a1f'), 0, 2.4, -1.0, sofa); for (const s of [-1, 1]) mesh(rb(0.7, 1.9, 2.4, 0.3), M('#a52a1f'), s * 3.0, 1.6, 0, sofa);
  const gmaSofa = (t) => { scroll(grandma, [BK[0], 0, BK[2] - 2.8], 0, t, { face: 'tired' }); grandma.legL.rotation.x = -Math.PI / 2; grandma.legR.rotation.x = -Math.PI / 2; grandma.root.position.y = 0.0; grandma.body.position.y = 0; grandma.root.position.y = -0.1; };
  S(tw(4), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { gmaSofa(t); }, cam: cam([BK[0] + 5, 4.5, BK[2] + 7], [BK[0] + 4, 4.4, BK[2] + 6], [BK[0], 3.4, BK[2] - 2.5], 55) });
  S(tw(4, 3), day({ set(lt, u, t) { scrTime.visible = true; scrTime.position.set(0, 4, 60); }, cam: cam([0, 4, 67], [0, 4, 65.5], [0, 4, 60], 48), flash: true }));
  S(tw(4, 8), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { gmaSofa(t); }, cam: headCam(grandma, 3.8, 0.3, -0.3, 44), dramatic: true });
  // L5 mayor dog filter
  const POD = L.podium('MAYOR');
  const mayorSpeech = (t, lt) => { POD.visible = true; POD.position.set(-13.2, 0, -40); POD.rotation.y = Math.PI / 2; scroll(mayor, [-15.3, 1.0, -40], Math.PI / 2, t, { face: 'grin', up: -0.1 }); mayor.armR.rotation.x = -2.2; mayor.armR.rotation.z = 0.5; dog.visible = true; tongue.scale.y = 1 + Math.abs(Math.sin(t * 8)) * 0.6; };
  S(tw(5), day({ center: [-14, 0, -40], set(lt, u, t) { mayorSpeech(t, lt); crowd.slice(0, 5).forEach((c, i) => scroll(c, [-7 + (i % 3) * 2.5, 0.1, -44 + i * 2], -Math.PI / 2, t)); }, cam: cam([-3, 6, -30], [-4, 6, -32], [-14, 5, -40], 55) }));
  S(tw(5, 7), day({ center: [-14, 0, -40], set(lt, u, t) { mayorSpeech(t, lt); }, cam: headCam(mayor, 4.2, 0.4, 0.4, 46), flash: true }));
  // L6 Gary + lamp post x4
  const garyBonk = (lt, t, period = 0.42) => { const k = (lt % period) / period; const back = k < 0.55 ? k / 0.55 : 1 - (k - 0.55) / 0.45; scroll(gary, [LAMP[0] + 0.1, 0.3, LAMP[2] - 1.6 + back * 0.95], 0, t, { walk: 1.6, face: k > 0.5 && k < 0.8 ? 'shock' : 'tired' }); gary.root.rotation.x = k > 0.5 && k < 0.7 ? -0.25 : 0; };
  S(tw(6), day({ center: [9, 0, 12], set(lt, u, t) { garyBonk(lt, t, 0.9); }, cam: cam([3, 4, 16], [3.5, 4.2, 15], [8.8, 4, 11.5], 52) }));
  S(tw(6, 7), day({ center: [9, 0, 12], set(lt, u, t) { garyBonk(lt, t, 0.32); }, cam: cam([14, 5, 15], [13.5, 5, 14.5], [8.8, 4.5, 11.5], 50), shake: 0.2 }));
  // L7 nobody has looked up in three years
  S(tw(7), day({ set(lt, u, t) { zombies(t); }, cam: u => ({ p: [0.1, mix(40, 34, u), 0], l: [0, 0, -1], fov: 60 }) }));
  S(tw(7, 5), day({ set(lt, u, t) { zombies(t, { still: true }); }, cam: headCam(crowd[3], 3.2, -0.5, -0.6, 44) }));
  // L8-9 ironing on a moving bus
  const busAt = (t) => { bus.visible = true; const z = 50 - ((t - tw(8)) * 9); bus.position.set(-4.3, 0, z); bus.rotation.y = Math.PI; return z; };
  S(tw(8), day({ set(lt, u, t) { const z = busAt(t); ironer(hero, kit, [-4.3, BUS_TOP - 0.1, z - 1.0], Math.PI, t, 'grin'); hero.root.position.y = BUS_TOP; kit.g.position.y = BUS_TOP; flutter(t, 1); zombies(t); }, cam: () => ({ p: [8, 6, busAt(tw(8) + 0.0001) - 18], l: [-4.3, 5, bus.position.z], fov: 55 }) }));
  S(tw(8, 7), day({ set(lt, u, t) { const z = busAt(t); ironer(hero, kit, [-4.3, 0, z - 1.0], Math.PI, t, 'grin'); hero.root.position.y = BUS_TOP; kit.g.position.y = BUS_TOP; flutter(t, 1.2); }, cam: () => ({ p: [-1, BUS_TOP + 5, bus.position.z - 9], l: [-4.3, BUS_TOP + 3.5, bus.position.z - 0.5], fov: 50 }), shake: 0.15 }));
  S(tw(9), day({ set(lt, u, t) { const z = busAt(t); ironer(hero, kit, [-4.3, 0, z - 1.0], Math.PI, t * 2, 'open', 5); hero.root.position.y = BUS_TOP; kit.g.position.y = BUS_TOP; flutter(t, 1.3); huss(0, [-4.3, BUS_TOP + 9, z - 3], lt, 6); }, cam: () => ({ p: [-8, BUS_TOP + 4, bus.position.z - 10], l: [-4.3, BUS_TOP + 4, bus.position.z], fov: 55 }), shake: 0.4, flash: true, overlay: hussOv(0.5, 0.25, -0.08, 1.1) }));
  // L10-11 clock tower
  const towerTop = (t, face = 'grin', sp = 3) => { plat.visible = true; ironer(hero, kit, [CT[0] + 0.9, CT[1], CT[2]], Math.PI / 2, t * (sp / 3), face, sp); kit.g.position.y = CT[1]; hero.root.position.y = CT[1]; flutter(t, 1); A.drawClock(4, 20); };
  S(tw(10), day({ center: [-24, 20, -40], set(lt, u, t) { towerTop(t); }, cam: cam([10, 22, -18], [8, 24, -20], [-23, 30, -40], 55) }));
  S(tw(10, 8), day({ center: [-24, 20, -40], set(lt, u, t) { towerTop(t); }, cam: cam([-8, 14, -34], [-9, 15, -35], [-21, 26, -40], 55), dramatic: true }));
  S(tw(11), day({ center: [-24, 20, -40], set(lt, u, t) { towerTop(t, 'open', 6); huss(1, [CT[0] + 4, CT[1] + 8, CT[2]], lt, 6); }, cam: cam([-12, 33, -33], [-12.5, 33, -33.5], [-22, 33, -40], 52), shake: 0.4, flash: true, overlay: hussOv(0.5, 0.25, 0.07, 1.1) }));
  // L12 nobody noticed
  S(tw(12), day({ center: [-14, 0, -30], set(lt, u, t) { towerTop(t); crowd.forEach((c, i) => scroll(c, [-6 + (i % 4) * 2.4, 0.1, -32 - Math.floor(i / 4) * 3], Math.PI + (i % 3 - 1) * 0.4, t)); }, cam: cam([-2, 2.5, -20], [-2.5, 2.8, -21], [-18, 20, -40], 62) }));
  // L13-14 the Wi-Fi went down
  S(tw(13), day({ set(lt, u, t) { wifiBoard.visible = true; wifiBoard.position.set(0, 4, 60); }, cam: cam([0, 4, 69], [0, 4, 67], [0, 4, 60], 48) }));
  S(tw(13, 6), day({ set(lt, u, t) { wifiBoard.visible = true; wifiBoard.position.set(0, 4, 60); wifiX.visible = true; wifiX.position.set(0, 4, 60.2); wifiX.scale.setScalar(easeOut(clamp(lt / 0.15)) * 1.0 + 0.001); }, cam: () => ({ p: [0, 4, 67], l: [0, 4, 60], fov: 48 }), flash: true, shake: 0.4 }));
  S(tw(14), { ...S0, light: 'grey', set(lt, u, t) { wifi = false; zombies(t, { still: true }); }, cam: cam([2.5, 6, 32], [2, 6.5, 30], [0, 3, 0], 60) });
  S(tw(14, 3), day({ set(lt, u, t) { wifi = false; scrBig.visible = true; scrBig.position.set(0, 4, 60); scrBig.children[1].material = new THREE.MeshBasicMaterial({ map: blackTex }); }, cam: cam([0, 4, 67], [0, 4, 65.5], [0, 4, 60], 48) }));
  // L15 panicking
  S(tw(15), { ...S0, light: 'grey', set(lt, u, t) { wifi = false; crowd.forEach((c, i) => { const p = ZOMB(i); const a = t * 2 + i; scroll(c, [p[0] * 0.6 + Math.cos(a) * 2, 0.3, p[2] * 0.5 + Math.sin(a) * 2], a + Math.PI / 2, t, { face: 'shock', walk: 3, up: 0 }); c.armL.rotation.z = -2.4 + Math.sin(t * 14 + i) * 0.4; c.armR.rotation.x = -2.6 + Math.sin(t * 12 + i) * 0.5; }); }, cam: cam([0, 8, 26], [0, 9, 23], [0, 3, 0], 62), shake: 0.4 });
  // L16 my streak!
  S(tw(16), { ...S0, light: 'grey', set(lt, u, t) { wifi = false; scroll(crowd[4], [0, 0.1, 0], 0, t, { face: 'shock', up: -0.2 }); crowd[4].armR.rotation.x = -2.9; crowd[4].armL.rotation.x = -2.9; }, cam: headCam(crowd[4], 4.2, 0, 0.6, 46), shake: 0.4 });
  S(tw(16, 3), day({ set(lt, u, t) { scrStreak.visible = true; scrStreak.position.set(0, 4, 60); }, cam: cam([0, 4, 66.5], [0, 4, 65.5], [0, 4, 60], 48), flash: true, shake: 0.3 }));
  // L17 everybody looked up
  const lookUp = (t, k) => crowd.forEach((c, i) => { const p = ZOMB(i); scroll(c, [p[0], 0.3, p[2] * 0.6 - 4], i % 2 ? -0.9 : -1.4, t, { face: k > 0.6 ? 'open' : 'tired', up: mix(0.45, -0.55, k) }); PH.get(c).scr.material = blackMat; PH.get(c).gl.visible = false; });
  S(tw(17), { ...S0, light: 'day', set(lt, u, t) { wifi = false; lookUp(t, ease(u)); }, cam: cam([-6, 3.5, 20], [-5, 3.8, 18], [6, 3.5, 0], 58) });
  S(tw(17, 9), day({ set(lt, u, t) { wifi = false; lookUp(t, 1); crowd[1].setFace('shock'); }, cam: headCam(crowd[1], 3.6, 0.4, -0.4, 44), flash: true }));
  // L18 the water tower, ironing in a cape
  const wtop = (t, face = 'grin', sp = 3, cs = 1.2) => { ironer(hero, kit, [WTOP[0] - 1.3, 0, WTOP[2] + 1.5], -Math.PI / 2 - 0.4, t * (sp / 3), face, sp); kit.g.position.y = WTOP[1]; hero.root.position.y = WTOP[1]; flutter(t, cs); };
  S(tw(18), day({ center: [20, 10, -10], set(lt, u, t) { wifi = false; wtop(t); }, cam: cam([10, 16, 4], [11, 17, 3], [WT[0], 26, WT[2]], 52) }));
  S(tw(18, 8), day({ center: [36, 10, -14], set(lt, u, t) { wtop(t); }, cam: cam([16, 14, 16], [18, 16, 14], [WT[0], 20, WT[2]], 58) }));
  S(tw(18, 10), day({ center: [36, 20, -14], set(lt, u, t) { wtop(t); }, cam: () => { const p = wpos(kit.iron); return { p: [p.x - 4, p.y + 2.2, p.z + 3], l: [p.x, p.y + 0.4, p.z], fov: 46 }; } }));
  S(tw(18, 13), day({ center: [36, 20, -14], set(lt, u, t) { wtop(t, 'grin', 3, 1.6); }, cam: cam([WT[0] - 9, WTOP[1] + 3, WT[2] + 9], [WT[0] - 8.5, WTOP[1] + 3.2, WT[2] + 8.5], [WTOP[0] - 2, WTOP[1] + 3.5, WTOP[2] + 1.5], 50), dramatic: true }));
  // L19 HUSS x3 from the tower, crowd lifts arms
  for (let i = 0; i < 3; i++) S(tw(19, i), day({ center: [24, 10, -10], set(lt, u, t) { wtop(t * 2, 'open', 6, 1.6); huss(i, [WTOP[0] - 3, WTOP[1] + 10, WTOP[2] + 2], lt, 7); if (i > 0) crowd.forEach((c, j) => { const p = ZOMB(j); pose(c, { pos: [p[0] + 6, 0.3, p[2] * 0.5 - 8], rot: -1.1, face: 'grin', armsUp: i === 2 ? 2.9 : 0, t }); }); },
    cam: [cam([14, 8, 10], [15, 9, 9], [WT[0], 26, WT[2]], 55), cam([WT[0] - 16, 30, WT[2] + 16], [WT[0] - 15, 30, WT[2] + 15], [WTOP[0] - 1, WTOP[1] + 3, WTOP[2]], 58), headCam(hero, 5, 0.6, -0.3, 50)][i], shake: 0.45, flash: i === 0, overlay: hussOv([0.5, 0.4, 0.6][i], [0.22, 0.25, 0.2][i], [-0.08, 0.08, -0.04][i], 1 + i * 0.1) }));
  // L20 no idea what it was; wanted to do it too
  S(tw(20), day({ center: [20, 0, -6], set(lt, u, t) { crowd.forEach((c, j) => { const p = ZOMB(j); pose(c, { pos: [p[0] + 6, 0.3, p[2] * 0.5 - 8], rot: -1.1, face: j % 2 ? 'open' : 'shock', headTilt: (j % 3 - 1) * 0.3 }); }); }, cam: cam([4, 4.5, 2], [4.5, 4.6, 1.2], [13, 4, -8], 55) }));
  S(tw(20, 7), day({ center: [10, 0, -6], set(lt, u, t) { crowd.forEach((c, j) => { const k = crowdKits[j]; const p = ZOMB(j); ironer(c, k, [p[0] * 0.8 + 3, 0.3, p[2] * 0.5 - 6], -1.1, t + j, 'grin'); }); }, cam: cam([-3, 6, 12], [-2, 6.5, 10], [8, 3, -6], 60) }));
  // L21 whole town does extreme ironing
  S(tw(21), day({ set(lt, u, t) { crowd.forEach((c, j) => { const k = crowdKits[j]; const p = ZOMB(j); ironer(c, k, [p[0] * 0.65, 0.3, p[2]], j % 2 ? Math.PI : 0, t + j, 'grin'); if (j === 2) { c.root.position.y = 4.4; k.g.position.y = 4.4; } }); cars[0].visible = true; updConfetti(lt, [0, 0, 0], true); }, cam: u => ({ p: [mix(-10, 10, u), mix(18, 22, u), 34], l: [0, 2, -4], fov: 62 }) }));
  // L22 grandma on a skateboard
  S(tw(22), day({ center: [0, 0, 10], set(lt, u, t) { const z = mix(-6, 16, u); skate.visible = true; skate.position.set(2, 0.1, z); ironer(grandma, crowdKits[0], [2, 0.6, z + 1.55], 0, t * 1.3, 'grin'); grandma.root.position.z = z; grandma.root.position.y = 0.75; crowdKits[0].g.position.z = z + 1.6; crowdKits[0].g.position.y = 0.65; }, cam: u => ({ p: [10, 3.5, mix(-2, 18, u)], l: [2, 3.5, mix(-6, 16, u)], fov: 50 }) }));
  // L23 mayor skydiving
  S(tw(23), { light: 'sky', center: [0, 200, 0], span: 40, fog: [400, 2000], set(lt, u, t) { const y = 260 - lt * 6; ironer(mayor, crowdKits[1], [0, y - 1.0, 0], 0, t * 1.4, 'grin'); mayor.root.position.set(0, y, -1.55); mayor.root.rotation.set(-1.2, 0, 0); crowdKits[1].g.rotation.set(-1.2, 0, 0); pack.visible = true; mayor.legL.rotation.x = 0.4; mayor.legR.rotation.x = 0.6; }, cam: () => ({ p: [2.2, 259.5, 6.5], l: [0, 256.5, 0], fov: 55 }), shake: 0.25 });
  // L24 Gary irons his sandwich
  S(tw(24), day({ center: [9, 0, 12], set(lt, u, t) { ironer(gary, crowdKits[2], [6, 0.3, 14], 0.4, t, 'grin'); crowdKits[2].shirt.visible = false; sand.visible = true; sand.scale.setScalar(1.3); sand.position.copy(wpos(crowdKits[2].top, [0.2, 0.12, 0])); sand.rotation.set(0, 0.4, 0); }, cam: () => { const p = wpos(crowdKits[2].top); return { p: [p.x + 2.5, p.y + 2.4, p.z + 4.6], l: [p.x, p.y + 0.6, p.z], fov: 46 }; } }));
  // L25-26 Wi-Fi came back; nobody noticed
  S(tw(25), day({ set(lt, u, t) { scrNotif.visible = true; scrNotif.position.set(0, 4, 60); scrNotif.rotation.set(0, 0, Math.sin(t * 40) * 0.02); }, cam: cam([0, 4, 67], [0, 4, 66], [0, 4, 60], 48), shake: 0.1 }));
  S(tw(26), day({ set(lt, u, t) { crowd.forEach((c, j) => { const k = crowdKits[j]; const p = ZOMB(j); ironer(c, k, [p[0] * 0.65, 0.3, p[2]], j % 2 ? Math.PI : 0, t + j, 'grin'); }); }, cam: cam([-4, 10, 38], [-3, 10, 35], [0, 3, 6], 60) }));
  // L27 Huss.
  S(tw(27), day({ center: [0, 0, -4], set(lt, u, t) { ironer(hero, kit, [0.5, 0.1, -4], Math.PI, t * 0.8, 'tired', 2); flutter(t, 0.6); hero.setFace(lt > 0.4 ? 'wink' : 'tired'); }, cam: headCam(hero, 4.2, 0.6, 0, 44), dramatic: true }));

  // per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { wifi = true; crowd.forEach(c => (c.root.rotation.x = 0)); crowdKits.forEach(k => (k.shirt.visible = true)); scrBig.children[1].material = feedMatBig; st.call(this, lt, u, t); };
  });
  const feedMatBig = scrBig.children[1].material;

  return { emph: ['doomscrolling', 'except', 'me', 'huss', 'extreme', 'ironing', 'dangerous', 'fourteen', 'hours', 'yesterday', 'dog', 'filter', 'lamp', 'four', 'times', 'nobody', 'three', 'years', 'bus', 'clock', 'tower', 'noticed', 'wi-fi', 'down', 'signal', 'panicking', 'streak', 'looked', 'up', 'water', 'cape', 'skateboard', 'skydiving', 'sandwich', 'back'] };
}
