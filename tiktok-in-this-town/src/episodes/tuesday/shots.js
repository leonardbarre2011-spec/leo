// Episode: "It has been Tuesday for 400 years" — Max talks to camera (lip-sync), mystery + spoken CTAs. v2 style.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, houses, V2, mouthAt, drawClock, CLOCK_POS } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  PRESETS.morning = { top: '#5aa0e8', bot: '#ffe0b8', sun: '#ffe6c0', sunI: 2.4, hs: '#e0ecff', hg: '#7c8f4d', hI: 1.2, fog: '#f4e4cc', elev: 0.45, az: 0.9, night: false, exp: 1.1 };
  PRESETS.nightv = { top: '#0b1430', bot: '#2a3a70', sun: '#a8b8ff', sunI: 0.9, hs: '#8a9ad8', hg: '#2a3046', hI: 1.25, fog: '#1a2448', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.cellar = { top: '#140e0a', bot: '#140e0a', sun: '#ffd9a0', sunI: 0.6, hs: '#c8a070', hg: '#4a3420', hI: 1.35, fog: '#0d0906', elev: 1.4, az: 0.6, night: false, exp: 1.25 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  // face-cam: camera in front of the character's face, handheld drift, slow push-in
  const faceCam = (c, dist = 5.2, dx = 0.3, dy = -0.5, fov = 46, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov: Math.max(fov, 50) }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const follow = (at) => (ctx, lt, W, H, SC) => { const k = lt - at; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); const a = 1 - Math.max(0, k - 2.9) / 0.3; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  const both = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f(ctx, lt, W, H, SC));

  // ================================================================= props
  const bird = L.bird(); const feathers = L.burst(26, '#4aa3ff', 0.18, 4, 4, 9, 1.0);
  const BK = [600, 0, -600]; L.interior(BK[0], BK[2], 20, 16, 8, { lamps: [[-5, -3], [5, -3]] });
  const kitchen = new THREE.Group(); kitchen.position.set(BK[0], 0, BK[2] - 5); scene.add(kitchen); mesh(rb(10, 3, 2.4, 0.12), M('#ffffff'), 0, 1.5, 0, kitchen); mesh(new THREE.BoxGeometry(10.2, 0.2, 2.6), M('#c9a36b'), 0, 3.1, 0, kitchen);
  const toaster = new THREE.Group(); toaster.position.set(1.5, 3.2, 0.2); kitchen.add(toaster); mesh(rb(1.6, 1.1, 1.0, 0.25), M('#c9ced6', { metalness: 0.6, roughness: 0.25 }), 0, 0.55, 0, toaster); const toast = mesh(rb(0.8, 0.9, 0.15, 0.05), M('#3a2416'), 0, 1.0, 0, toaster);
  const smoke = L.burst(40, '#555555', 0.45, 1.2, 4, -1.5, 1.6);
  const sandwich = L.sandwich(); scene.add(sandwich);
  const rock = prop(mesh(new THREE.DodecahedronGeometry(1.1, 0), M('#8d8d8d', { flatShading: true }), 0, 0, 0)); scene.add(rock);
  const wallName = L.board(6, 2.6, (g, w, h) => { g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c1121f'; g.font = '700 90px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); g.fillText('MAX WAS HERE', 0, 6); g.restore(); });
  const wallClean = L.board(6, 2.6, (g, w, h) => { g.fillStyle = '#e8dcc6'; g.fillRect(0, 0, w, h); });
  const marker = prop(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.9, 8), M('#c1121f'), 0, -2.2, 0.4, hero.armR)); marker.rotation.x = 1.2;
  // flashlight
  const flash = prop(new THREE.Group()); hero.armR.add(flash); flash.position.set(0, -2.0, 0.35); mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.9, 10), M('#333'), 0, 0, 0, flash).rotation.x = Math.PI / 2;
  { const g = glow('#fff3c0', 3, 0.95); g.position.set(0, 0, 0.6); flash.add(g); const beam = new THREE.Mesh(new THREE.ConeGeometry(2.4, 10, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.x = -Math.PI / 2; beam.position.z = 5.5; flash.add(beam); }
  const faceLight = glow('#ffe8b0', 3.5, 0.22); prop(faceLight); scene.add(faceLight);
  // tiny door at the base of the clock tower (town hall front, x = -16.4)
  const tinyDoor = prop(new THREE.Group()); tinyDoor.position.set(-16.3, 0, -46.5); tinyDoor.rotation.y = Math.PI / 2; scene.add(tinyDoor);
  mesh(rb(1.6, 2.2, 0.2, 0.08), M('#5a3a22'), 0, 1.1, 0, tinyDoor); mesh(rb(1.3, 1.9, 0.12, 0.06), M('#a0703c'), 0, 1.0, 0.1, tinyDoor); { const gl = glow('#ffcf7a', 1.8, 0.9); gl.position.set(0, 0.15, 0.4); tinyDoor.add(gl); } mesh(new THREE.SphereGeometry(0.08, 8, 6), M('#e7b416', { metalness: 0.6 }), 0.45, 1.0, 0.2, tinyDoor);
  // the tally room
  const TR = [-600, 0, -600];
  const tallyTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8dcc6'; g.lineWidth = 3; g.lineCap = 'round'; const r = rand(17); for (let gy = 0; gy < 8; gy++) for (let gx = 0; gx < 14; gx++) { const x0 = 8 + gx * 36 + r() * 4, y0 = 6 + gy * 32 + r() * 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + k * 6, y0); g.lineTo(x0 + k * 6 + r() * 2, y0 + 22); g.stroke(); } g.beginPath(); g.moveTo(x0 - 3, y0 + 18); g.lineTo(x0 + 24, y0 + 4); g.stroke(); } });
  tallyTex.wrapS = tallyTex.wrapT = THREE.RepeatWrapping; tallyTex.repeat.set(4, 2);
  { const g = new THREE.Group(); g.position.set(...TR); scene.add(g); const wm = new THREE.MeshStandardMaterial({ map: tallyTex, side: THREE.BackSide, roughness: 0.95 }); mesh(new THREE.BoxGeometry(14, 6, 14), [wm, wm, M('#2a1c12', { side: THREE.BackSide }), M('#3a2a1c', { side: THREE.BackSide }), wm, wm], 0, 3, 0, g).castShadow = false; const fl = mesh(new THREE.PlaneGeometry(14, 14), M('#4a3626'), 0, 0.03, 0, g); fl.rotation.x = -Math.PI / 2; for (let i = 0; i < 5; i++) { const c = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 8), M('#fff3d6'), -5 + i * 2.5, 0.25, -6.5, g); const gl = glow('#ffb347', 2.2, 0.85); gl.position.set(-5 + i * 2.5, 0.7, -6.5); g.add(gl); } }
  const lastLine = L.board(6.5, 4.5, (g, w, h) => { g.drawImage(tallyTex.image, 0, 0, w, h * 0.6); g.fillStyle = '#4a3a2c'; g.fillRect(0, h * 0.55, w, h * 0.45); g.strokeStyle = '#ff5a5a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.62, h * 0.12); g.lineTo(w * 0.64, h * 0.46); g.stroke(); g.fillStyle = '#ffe9d0'; g.textAlign = 'center'; g.save(); g.translate(w / 2, h * 0.7); g.rotate(-0.05); g.font = 'italic 500 34px Fredoka'; g.fillText('Max, you always find this room.', 0, 0); g.font = '700 52px Fredoka'; g.fillStyle = '#ff5a5a'; g.fillText('STOP THE CLOCK.', 0, 62); g.restore(); });

  // ================================================================= shots
  const day = (light, o) => ({ light, center: [0, 0, 0], span: 40, ...o });
  const HERO0 = [2, 0.1, 18];
  const stand = (pos, rot = 0) => pose(hero, { pos, rot, face: 'smile' });
  const town = (t) => crowd.slice(0, 6).forEach((c, i) => pose(c, { pos: [(i % 2 ? 1 : -1) * 6.8, 0.3, 8 - i * 5], rot: (i % 2 ? Math.PI : 0), face: 'smile', walk: 1.4, t: t + i }));
  // L0 It's been Tuesday for 400 years (talk)
  S(0, day('morning', { center: [2, 0, 18], set(lt, u, t) { stand(HERO0, 0); T(hero, t, 'serious', 'explain'); town(t); drawClock(7, 0); }, cam: faceCam(hero, 6.5, 0.5, -0.7, 52, 1.2), overlay: pop('TUESDAY', 0.5, 0.2, -0.06, 1, '#ffd166') }));
  // L1 Hi, I'm Max. only one who knows
  S(tw(1), day('morning', { center: [2, 0, 18], set(lt, u, t) { stand(HERO0, 0); T(hero, t, 'happy', lt < 1.2 ? 'wave' : 'point'); }, cam: faceCam(hero, 4.6, 0.2, -0.4, 46, 0.5) }));
  // L2 the same bird hits the same window (b-roll) at 7:00
  S(tw(2), day('morning', { center: [-20, 10, -40], set(lt, u, t) { drawClock(7, 0); }, cam: cam([-6, 17, -33], [-7, 17.5, -34], [CLOCK_POS[0], CLOCK_POS[1], CLOCK_POS[2]], 40) }));
  S(tw(2, 5), day('morning', { center: [14, 0, 8], set(lt, u, t) { const k = clamp(lt / 0.9); bird.g.visible = true; bird.flap(t); bird.g.position.set(mix(6, 15.3, k), 5 - k * 1.4 + (k >= 1 ? -(lt - 0.9) * 6 : 0), mix(16, 11, k)); bird.g.rotation.set(k >= 1 ? 1.2 : 0, -Math.PI / 2 - 0.5, k >= 1 ? lt * 4 : 0); feathers.update(lt - 0.9, [15.2, 3.6, 11]); }, cam: cam([7.5, 5, 6], [8, 5, 6.3], [14.5, 3.6, 11.5], 52), shake: 0 }));
  // L3 grandma burns the same toast
  S(tw(3), { light: 'cozy', room: true, center: BK, span: 30, set(lt, u, t) { pose(grandma, { pos: [BK[0] + 0.2, 0, BK[2] - 2.8], rot: Math.PI - 0.9, face: lt > 0.6 ? 'shock' : 'smile' }); smoke.update((t * 0.8) % 1.6, [BK[0] + 1.5, 4.6, BK[2] - 4.8]); }, cam: cam([BK[0] + 6, 5.2, BK[2] + 1], [BK[0] + 5.5, 5.2, BK[2] + 0.6], [BK[0] + 1, 4.2, BK[2] - 3.8], 54) });
  // L4 Gary drops his sandwich, butter side down
  S(tw(4), day('morning', { center: [8, 0, 24], set(lt, u, t) { pose(gary, { pos: [8, 0.3, 24], rot: -0.4, face: lt > 0.7 ? 'sad' : 'smile' }); gary.armR.rotation.x = -1.2; const k = clamp((lt - 0.3) / 0.45); sandwich.visible = true; const h = wpos(gary.armR, [0, -2.2, 0.4]); sandwich.position.set(h.x, mix(h.y, 0.35, k * k), h.z); sandwich.rotation.set(k * Math.PI, 0, 0); }, cam: cam([3, 4, 31], [3.5, 4, 30], [7.5, 2.8, 24], 50) }));
  S(tw(4, 7), day('morning', { center: [8, 0, 24], set(lt, u, t) { pose(gary, { pos: [8, 0.3, 24], rot: -0.4, face: 'sad' }); sandwich.visible = true; sandwich.position.set(8.3, 0.35, 25.2); sandwich.rotation.set(Math.PI, 0, 0); }, cam: () => ({ p: [9.6, 1.4, 27.4], l: [8.3, 0.4, 25.2], fov: 44 }), overlay: pop('x146,000', 0.5, 0.25, -0.08, 0.8, '#ffffff') }));
  // L5 I tried telling people (talk) / they said "it's Tuesday, obviously"
  S(tw(5), day('morning', { center: [2, 0, 18], set(lt, u, t) { stand(HERO0, 0); T(hero, t, 'worried', 'both'); }, cam: faceCam(hero, 4.8, -0.3, -0.4, 46, 0.4) }));
  S(tw(5, 4), day('morning', { center: [0, 0, 10], set(lt, u, t) { crowd.slice(0, 5).forEach((c, i) => { pose(c, { pos: [-5 + i * 2.6, 0.1, 10 - (i % 2)], rot: 0, face: 'tired' }); c.armL.rotation.z = -0.6; c.armR.rotation.z = 0.6; c.armL.rotation.x = -0.4; c.armR.rotation.x = -0.4; }); }, cam: cam([0, 4.8, 21], [0, 4.6, 19], [0, 4, 9], 54) }));
  // L6 so I started testing it (talk)
  S(tw(6), day('morning', { center: [2, 0, 18], set(lt, u, t) { stand(HERO0, 0.15); T(hero, t, 'smug', 'think'); }, cam: faceCam(hero, 4.2, 0.4, -0.3, 44, 0.3) }));
  // L7 moved a rock; next morning it was back
  S(tw(7), day('morning', { center: [4, 0, 14], set(lt, u, t) { const k = easeOut(clamp(lt / 0.6)); pose(hero, { pos: [mix(5, 7.5, k), 0.1, 14], rot: Math.PI / 2, face: 'frown', push: true }); rock.visible = true; rock.position.set(mix(7.3, 9.8, k), 1.0, 14); rock.rotation.set(k * 2, 0, k); }, cam: cam([4, 4, 7], [4.5, 4, 7.5], [8, 2.4, 14], 52) }));
  S(tw(7, 4), day('morning', { center: [4, 0, 14], set(lt, u, t) { rock.visible = true; rock.position.set(7.3, 1.0, 14); rock.rotation.set(0, 0, 0); }, cam: cam([6, 3.5, 22], [6.5, 3.5, 21.5], [8, 2, 14], 50), overlay: pop('NEXT MORNING', 0.5, 0.22, -0.05, 0.75, '#ffffff') }));
  // L8 wrote my name on the wall; gone
  S(tw(8), day('morning', { center: [-14, 0, 8], set(lt, u, t) { wallName.visible = lt > 0.2; wallName.position.set(-15.35, 3.2, 10.5); wallName.rotation.y = Math.PI / 2; wallName.scale.set(clamp(lt / 0.5), 1, 1); pose(hero, { pos: [-13.2, 0.3, 10.5 + 3 * clamp(lt / 0.5) - 1.5], rot: -Math.PI / 2, face: 'grin' }); hero.armR.rotation.x = -1.6; marker.visible = true; }, cam: cam([-6, 4, 16], [-6.5, 4, 15.5], [-14, 3.2, 10.5], 52) }));
  S(tw(8, 7), day('morning', { center: [-14, 0, 8], set(lt, u, t) { wallClean.visible = true; wallClean.position.set(-15.35, 3.2, 10.5); wallClean.rotation.y = Math.PI / 2; }, cam: cam([-6, 4, 16], [-6.5, 4, 15.5], [-14, 3.2, 10.5], 52), overlay: pop('GONE', 0.5, 0.25, 0.06, 1, '#ff5a5a') }));
  // L9 SPOKEN CTA: follow me, because if this works tomorrow is Wednesday (talk + button)
  S(tw(9), day('morning', { center: [2, 0, 18], set(lt, u, t) { stand(HERO0, 0); const g = (t >= tw(9, 10) && t < tw(9, 12)) ? 'point' : 'explain'; T(hero, t, t > tw(9, 12) ? 'smug' : 'happy', g, 1); }, cam: faceCam(hero, 4.0, 0, -0.3, 44, 0.8), overlay: (ctx, lt, W, H, SC) => follow(tw(9, 10) - tw(9))(ctx, lt, W, H, SC) }));
  // L10 last night, under the clock tower (night)
  S(tw(10), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { tinyDoor.visible = true; pose(hero, { pos: [mix(-6, -13.5, u), 0.1, -46.5], rot: -Math.PI / 2, face: 'smile', walk: 1.3, t }); flash.visible = true; hero.armR.rotation.x = -1.35; drawClock(11, 30); }, cam: cam([-2, 4, -38], [-3, 4.4, -39], [-15, 3.5, -46], 55) }));
  // L11 a tiny door, older than the town
  S(tw(11), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { tinyDoor.visible = true; faceLight.visible = true; faceLight.position.set(-15.2, 1.2, -46.5); faceLight.scale.setScalar(5); }, cam: cam([-9.5, 2.6, -44], [-10.2, 2.4, -44.4], [-16.2, 1.1, -46.5], 50), dramatic: true }));
  S(tw(11, 3), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { pose(hero, { pos: [-10.5, 0.1, -43], rot: 0.9, face: 'smile' }); T(hero, t, 'serious', 'flash', 2); flash.visible = true; faceLight.visible = true; faceLight.position.copy(wpos(hero.head, [0.4, -0.6, 2.2])); }, cam: faceCam(hero, 4.0, 0.2, -0.5, 46, 0.4) }));
  // L12-13 the tally room: 146,000 Tuesdays
  const room = (t, lt, walk = true) => { pose(hero, { pos: [TR[0] + mix(4, -1, walk ? clamp(lt / 2) : 1), 0, TR[2] + 3], rot: -Math.PI / 2 - 0.4, face: 'shock', walk: walk ? 1.0 : 0, t }); flash.visible = true; hero.armR.rotation.x = -1.4; };
  S(tw(12), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { room(t, lt); }, cam: cam([TR[0] + 5.5, 4.2, TR[2] + 6], [TR[0] + 5, 4.0, TR[2] + 5.5], [TR[0] - 2, 3, TR[2] - 2], 62) });
  S(tw(12, 7), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { room(t, 9, false); }, cam: u => ({ p: [TR[0] - 1, 3.2, TR[2] + 1], l: [TR[0] - 7, mix(2.5, 4, u), TR[2] - 2 + u * 3], fov: 50 }) });
  S(tw(13), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { room(t, 9, false); }, cam: u => ({ p: [TR[0] + 3, 3.2, TR[2] - 3], l: [TR[0] - 7, 3, TR[2] - 3 + mix(-4, 6, u)], fov: 62 }), overlay: pop('146,000', 0.5, 0.25, -0.05, 1.1, '#ffffff') });
  // L14-15 the last line in my handwriting; I don't remember (talk)
  const lastW = () => { lastLine.visible = true; lastLine.position.set(TR[0] - 6.85, 3, TR[2] + 1); lastLine.rotation.y = Math.PI / 2; };
  S(tw(14), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { lastW(); room(t, 9, false); }, cam: cam([TR[0] - 2.5, 3.6, TR[2] + 1.5], [TR[0] - 3.2, 3.4, TR[2] + 1.2], [TR[0] - 6.85, 3.6, TR[2] + 1], 50) });
  S(tw(15), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { pose(hero, { pos: [TR[0] - 1, 0, TR[2] + 3], rot: 0.4, face: 'smile' }); T(hero, t, 'scared', 'flash', 3); flash.visible = true; faceLight.visible = true; faceLight.position.copy(wpos(hero.head, [0.4, -0.6, 2.2])); }, cam: faceCam(hero, 3.8, 0.2, -0.3, 44, 0.3) });
  // L16 "Max, you always find this room. Stop the clock."
  S(tw(16), { light: 'cellar', room: true, center: TR, span: 20, set(lt, u, t) { lastW(); }, cam: cam([TR[0] - 3.2, 3.0, TR[2] + 1], [TR[0] - 3.8, 2.8, TR[2] + 1], [TR[0] - 6.85, 2.5, TR[2] + 1], 48), dramatic: true });
  // L17 tonight at 11:59 (clock + talk)
  S(tw(17), day('nightv', { center: [-20, 10, -40], set(lt, u, t) { drawClock(11, 59); }, cam: cam([-7, 17, -34], [-8, 17.5, -35], [CLOCK_POS[0], CLOCK_POS[1], CLOCK_POS[2]], 38), dramatic: true }));
  S(tw(17, 6), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { pose(hero, { pos: [-12, 0.1, -40], rot: 1.0, face: 'smile' }); T(hero, t, 'serious', 'flash', 4); flash.visible = true; faceLight.visible = true; faceLight.position.copy(wpos(hero.head, [0.4, -0.6, 2.2])); drawClock(11, 59); }, cam: faceCam(hero, 4.6, -0.4, -0.3, 46, 0.5) }));
  // L18 if it works, see you on Wednesday
  S(tw(18), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { pose(hero, { pos: [-12, 0.1, -40], rot: 1.0, face: 'smile' }); T(hero, t, 'happy', 'wave', 4); faceLight.visible = true; faceLight.position.copy(wpos(hero.head, [0.4, -0.6, 2.2])); }, cam: faceCam(hero, 4.2, 0, -0.3, 44, 0.3) }));
  // L19 SPOKEN CTA: follow me so you remember me. because I won't.
  S(tw(19), day('nightv', { center: [-16, 0, -44], set(lt, u, t) { pose(hero, { pos: [-12, 0.1, -40], rot: 1.0, face: 'smile' }); const g = (t >= tw(19, 4) && t < tw(19, 6)) ? 'point' : 'idle'; T(hero, t, t > tw(19, 9) ? 'worried' : 'serious', g, 5); faceLight.visible = true; faceLight.position.copy(wpos(hero.head, [0.4, -0.6, 2.2])); }, cam: faceCam(hero, 3.8, 0, -0.3, 42, 1.0), dramatic: true, overlay: (ctx, lt, W, H, SC) => follow(tw(19, 4) - tw(19))(ctx, lt, W, H, SC) }));
  // tail: the clock hits midnight -> flash
  S(tw(19, 12) + 0.6, day('nightv', { center: [-20, 10, -40], set(lt, u, t) { drawClock(12, 0); }, cam: () => ({ p: [-8, 17.5, -35], l: [CLOCK_POS[0], CLOCK_POS[1], CLOCK_POS[2]], fov: 34 }), flash: true, shake: 0.4 }));

  // per-frame resets + subtle cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.12 * k); r.p = [r.p[0] + s * 0.4 * k, r.p[1] + 0.2 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); st.call(this, lt, u, t); };
  });

  return { emph: ['tuesday', 'four', 'hundred', 'max', 'only', 'bird', 'window', 'toast', 'sandwich', 'butter', 'obviously', 'testing', 'rock', 'back', 'name', 'gone', 'follow', 'wednesday', 'clock', 'tower', 'tiny', 'door', 'tally', 'marks', 'thousand', 'handwriting', 'remember', 'stop', 'eleven', 'fifty', 'nine', 'won\'t'] };
}
