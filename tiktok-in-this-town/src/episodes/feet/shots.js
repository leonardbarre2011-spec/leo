// Episode: "every time you say no, your feet grow" — Max never says no, buys the broken factory, finds the shrink machine.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, updConfetti } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  // ================================================================= giant feet
  const feetOf = new Map();
  const bigFeet = (c, s, col = '#6b4a3a') => { let f = feetOf.get(c); if (!f) { f = [c.legL, c.legR].map(lg => { const m = mesh(rb(1.1, 0.7, 1.3, 0.3), M(col, { roughness: 0.5 }), 0, -1.7, 0.1, lg); const so = mesh(rb(1.14, 0.16, 1.34, 0.06), M('#2b2b2b'), 0, -0.4, 0, m); return m; }); feetOf.set(c, f); } f.forEach(m => { m.visible = s > 1.05; const w = 1 + 0.45 * (s - 1), h = 1 + 0.25 * (s - 1); m.scale.set(w, h, s); m.position.set(0, -2.0 + 0.35 * h, 0.07 + (s - 1) * 0.62); }); };
  // ================================================================= people
  const biz = V2.makeChar2({ skin: '#f1cfa8', shirt: '#ffffff', jacket: '#1b1b1f', sleeves: 'long', pants: '#1b1b1f', tie: '#e8c547', hair: 'short', hairColor: '#e8c547', glasses: true, shoes: '#1b1b1b', sole: '#1b1b1b', face: 'smug' }); prop(biz.root);
  const kid = K.extras(1, 7, 'grin')[0];
  const neighbor = K.extras(1, 3, 'worried')[0];
  const extras = K.extras(8, 4, 'smile');
  const folk = [...crowd, ...extras];
  const FS = folk.map((_, i) => 2 + (i % 4) * 0.7); // everyone's feet size
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -12 + (i % 5) * 5.5; const z = ((tt * 1.6 * dir + i * 7) % 36 + 36) % 36 - 4; return [x, z, dir]; };
  const life = (tt, scale = 1) => folk.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: 'smile', walk: 0.9, t: tt + i * 0.37 }); V2.talker(c, tt, K.chat(tt, i), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); bigFeet(c, FS[i] * scale); });
  // ================================================================= props
  const bike = prop(new THREE.Group()); scene.add(bike); for (const z of [-1.1, 1.1]) { const w = mesh(new THREE.TorusGeometry(0.9, 0.1, 8, 24), M('#1b1b1b'), 0, 0.9, z, bike); w.rotation.y = Math.PI / 2; } mesh(new THREE.BoxGeometry(0.15, 0.15, 2.2), M('#e63946'), 0, 1.6, 0, bike); mesh(new THREE.BoxGeometry(0.15, 1.2, 0.15), M('#e63946'), 0, 1.4, 0.8, bike); mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), M('#2b2b2b'), 0, 2.0, 0.9, bike);
  const snake = prop(new THREE.Group()); scene.add(snake); { const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector3(Math.cos(k * 12) * 1.1, k * 2.6, Math.sin(k * 12) * 1.1)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.28, 10, false), M('#5cb85c'), 0, 0, 0, snake); const hd = mesh(new THREE.SphereGeometry(0.42, 12, 10), M('#5cb85c'), 1.1, 2.8, 0.2, snake); hd.scale.set(1, 0.7, 1.3); for (const x of [-0.18, 0.18]) mesh(new THREE.SphereGeometry(0.1, 8, 6), M('#ffffff'), 1.1 + x, 2.95, 0.55, snake); }
  const cookies = prop(new THREE.Group()); scene.add(cookies); mesh(new THREE.CylinderGeometry(0.9, 0.8, 0.1, 18), M('#ffffff'), 0, 0, 0, cookies); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 14), M('#c98a4b'), Math.cos(i * 1.6) * 0.45, 0.12, Math.sin(i * 1.6) * 0.45, cookies);
  const parkSign = L.board(4, 1.4, (c, w, h) => { c.fillStyle = '#7dd87d'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b1b'; c.font = '700 90px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NEW PARK?', w / 2, h / 2 + 4); });
  const forSale = L.board(4, 1.6, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e63946'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FOR SALE', w / 2, h / 2 + 6); });
  const debris = L.burst(40, '#6b4a3a', 0.3, 8, 6, 18, 1.0);
  const cash = L.burst(90, '#7bd389', 0.28, 9, 11, 6, 2.4);
  const dust = L.burst(60, '#c8b8a0', 0.35, 3, 2, -0.5, 2.5);
  const sparks = L.burst(40, '#7fd8ff', 0.15, 6, 5, 12, 0.8, true);
  // grandma's door (too small)
  const GD = [1160, 0, 60]; const G = (x, z, y = 0.1) => [GD[0] + x, y, GD[2] + z]; { const g = new THREE.Group(); g.position.set(...GD); scene.add(g); mesh(rb(8, 7, 6, 0.2), M('#f4d6a0'), 0, 3.5, 0, g); mesh(new THREE.ConeGeometry(6, 2.6, 4), M('#a77fd6'), 0, 8.3, 0, g).rotation.y = Math.PI / 4; L.door2(g, 0, 0, 3.05, 0, '#a77fd6'); }
  // ================================================================= the old factory (x = 1200)
  const FX = [1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...FX); scene.add(g); const gr = mesh(new THREE.CircleGeometry(200, 40), M('#9a9a7a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; const brick = canvasTex(128, 128, (c) => { c.fillStyle = '#8a4a3a'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#6a3a2a'; c.lineWidth = 3; for (let y = 0; y < 128; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < 128; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(6, 3);
    mesh(new THREE.BoxGeometry(30, 14, 20), new THREE.MeshStandardMaterial({ map: brick, roughness: 0.95 }), 0, 7, -10, g); for (const x of [-10, 10]) mesh(new THREE.CylinderGeometry(1.4, 1.6, 12, 12), M('#6a3a2a'), x, 20, -14, g); for (let i = 0; i < 5; i++) { const w = mesh(new THREE.BoxGeometry(3, 2.6, 0.3), M(i % 2 ? '#2b2b2b' : '#5a7a8a'), -12 + i * 6, 9, 0.1, g); w.rotation.z = i % 2 ? 0.15 : 0; }
    mesh(rb(6, 7, 0.4, 0.1), M('#5a4a3a'), 0, 3.5, 0.2, g); const sg = L.board(14, 2, (c, w, h) => { c.fillStyle = '#3a3a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8c8b8'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ACME SHOE CO.', w / 2, h / 2 + 6); }); g.add(sg); sg.position.set(0, 12.4, 0.2); keep.push(sg); }
  const FI = [600, 0, -600];
  L.interior(FI[0], FI[2], 24, 18, 9, { doors: false, windows: false, lamps: [[0, 0], [-6, 0], [6, 0]] });
  const machine = new THREE.Group(); machine.position.set(FI[0], 0, FI[2] - 4); scene.add(machine);
  mesh(rb(7, 6, 4, 0.3), M('#4a7a8a', { metalness: 0.4, roughness: 0.5 }), 0, 3, 0, machine); mesh(rb(7.4, 0.6, 4.4, 0.2), M('#c8a050', { metalness: 0.6 }), 0, 6.2, 0, machine);
  for (const x of [-2.4, 2.4]) { mesh(new THREE.CylinderGeometry(0.3, 0.3, 4, 10), M('#c8a050', { metalness: 0.6 }), x, 8.2, -1, machine); mesh(new THREE.SphereGeometry(0.5, 12, 10), M('#c8a050', { metalness: 0.6 }), x, 10.2, -1, machine); }
  const dials = [-1.8, 0, 1.8].map(x => { const d = new THREE.Group(); d.position.set(x, 4.4, 2.02); machine.add(d); mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.1, 20), M('#f4f1ea'), 0, 0, 0, d).rotation.x = Math.PI / 2; const n = mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), M('#e63946'), 0, 0.2, 0.08, d); return d; });
  const slot = mesh(rb(2.6, 1.4, 0.2, 0.2), M('#111'), 0, 1.0, 2.02, machine);
  const btn = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 20), new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#e63946', emissiveIntensity: 0.4 }), 2.6, 2.6, 2.1, machine); btn.rotation.x = Math.PI / 2;
  const shrinkLabel = L.board(1.8, 0.5, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHRINK', w / 2, h / 2 + 4); }); machine.add(shrinkLabel); shrinkLabel.position.set(2.6, 3.4, 2.05); keep.push(shrinkLabel);
  const lights = [0, 1, 2, 3, 4].map(i => { const m = mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ff4d4d', '#ffd166', '#7dd87d', '#4cc9f0', '#c77dff'][i] }), -2.4 + i * 1.2, 5.6, 2.05, machine); return m; });
  const machineRun = (t, on = 1) => { dials.forEach((d, i) => (d.children[1].rotation.z = Math.sin(t * (2 + i) * on + i) * 1.2)); lights.forEach((m, i) => (m.visible = !on || Math.sin(t * 10 + i * 1.3) > -0.2)); machine.position.x = FI[0] + Math.sin(t * 60) * 0.03 * on; };
  const sheet = prop(mesh(new THREE.PlaneGeometry(9, 7), new THREE.MeshStandardMaterial({ color: '#d8d0c0', side: THREE.DoubleSide, roughness: 1 }), 0, 0, 0)); scene.add(sheet);
  const day = (o) => ({ light: 'day', center: SQ, span: 40, fog: [80, 420], ...o });
  const fac = (o) => ({ light: 'warmK', center: FI, span: 20, fog: [40, 200], ...o });
  const outFac = (o) => ({ light: 'day', center: FX, span: 40, fog: [80, 420], ...o });
  const grow = (k0, k1, dur, lt) => mix(k0, k1, easeOut(clamp(lt / dur)));
  const sizePop = (txt, col = '#ff9f1c') => pop(txt, 0.5, 0.2, -0.06, 0.85, col);
  // L0
  S(0, day({ set(lt, u, t) { life(t); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 54, 0.8) }));
  S(tw(0, 7), day({ set(lt, u, t) { const c = folk[2]; pose(c, { pos: H(0, 4), rot: 0.3, face: 'frown' }); V2.talker(c, t, mouthAt(t), 'serious', 'explain', 2); bigFeet(c, grow(1, 3.2, 0.5, lt - 0.1)); }, cam: cam(H(3, 12, 4), H(3, 11.5, 4), H(0, 4, 2.6), 56), shake: 0.08, overlay: (ctx, lt, W, H, SC) => { pop('"NO."', 0.5, 0.2, -0.06, 0.9, '#ffffff')(ctx, lt, W, H, SC); pop('*BOING*', 0.5, 0.6, 0.1, 0.7, '#ff9f1c')(ctx, lt - 0.35, W, H, SC); } }));
  // L1 everybody has giant feet
  S(tw(1), day({ set(lt, u, t) { life(t); }, cam: u => ({ p: H(mix(-14, 4, u), 22, 1.4), l: H(mix(-12, 6, u), 8, 1.2), fov: 54 }), overlay: sizePop('GIANT FEET') }));
  // L2 mayor said no to a new park: size ninety
  S(tw(2), day({ set(lt, u, t) { pose(mayor, { pos: H(-2, 4), rot: 0.4, face: 'frown' }); V2.talker(mayor, t, K.chat(t, 4), 'serious', 'both', 4); bigFeet(mayor, 4.5, '#111'); parkSign.visible = true; parkSign.position.set(...H(2.5, 5, 3.2)); parkSign.rotation.y = -0.5; }, cam: headCam(mayor, 6, 1.2, 0.4, 50), overlay: (ctx, lt, W, H, SC) => pop('NO PARK', 0.5, 0.2, -0.06, 0.8, '#ff5a5a')(ctx, lt - 0.6, W, H, SC) }));
  S(tw(2, 8), day({ set(lt, u, t) { pose(mayor, { pos: H(-2, 4), rot: 0.4, face: 'smug' }); bigFeet(mayor, 4.5, '#111'); }, cam: cam(H(6, 15, 3), H(5.5, 14.5, 3), H(-2, 5, 1.5), 50), overlay: sizePop('SIZE 90') }));
  // L3 grandma said no to Gary's cookies; can't fit through her door
  S(tw(3), day({ center: GD, set(lt, u, t) { pose(gary, { pos: G(0, 9.5), rot: Math.PI, face: 'grin' }); gary.armR.rotation.x = -1.4; cookies.visible = true; cookies.position.copy(wpos(gary.armR, [0, -2.1, 0.6])); pose(grandma, { pos: G(0, 6), rot: 0, face: 'frown' }); V2.talker(grandma, t, mouthAt(t), 'serious', 'hush', 2); bigFeet(grandma, grow(2, 3.6, 0.5, lt - 0.8), '#6b4a3a'); }, cam: cam(G(6, 11, 4.5), G(5.5, 10.5, 4.5), G(0, 7.5, 3), 54), overlay: (ctx, lt, W, H, SC) => pop('"NO."', 0.5, 0.2, 0.06, 0.9, '#ffffff')(ctx, lt - 0.8, W, H, SC) }));
  S(tw(3, 6), day({ center: GD, set(lt, u, t) { pose(gary, { pos: G(40, 40), rot: 0 }); pose(grandma, { pos: G(0, 4.6), rot: Math.PI, face: 'sad' }); V2.talker(grandma, t, 0, 'worried', 'idle', 2); bigFeet(grandma, 4.2, '#6b4a3a'); grandma.root.position.z += Math.sin(t * 6) * 0.15; }, cam: cam(G(6, 12, 4), G(5.5, 11.5, 4), G(0, 3.5, 2.4), 54), overlay: sizePop("DOESN'T FIT", '#a77fd6') }));
  // L4 me? never said no
  K.talk && null;
  S(tw(4), day({ set(lt, u, t) { life(t); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 3); }, cam: faceCam(hero, 4.4, -0.3, 50, 0.6), overlay: (ctx, lt, W, H, SC) => pop('NEVER SAID NO', 0.5, 0.2, -0.06, 0.7, '#7dff7a')(ctx, lt - 0.9, W, H, SC) }));
  S(tw(4, 5), day({ set(lt, u, t) { pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'happy', 'idle', 3); }, cam: () => { const f = wpos(hero.legL, [0, -1.9, 0.5]); return { p: [f.x + 2.6, 1.4, f.z + 3.2], l: [f.x + 0.4, 0.6, f.z], fov: 46 }; }, overlay: sizePop('TINY FEET', '#7dff7a') }));
  // L5 bike
  S(tw(5), day({ set(lt, u, t) { pose(hero, { pos: H(4, 8), rot: Math.PI / 2, face: 'smile' }); V2.talker(hero, t, 0, 'smile', 'idle', 3); pose(kid, { pos: H(7.5, 8), rot: -Math.PI / 2, face: 'grin', scale: 0.8 }); kid.root.scale.setScalar(0.8); V2.talker(kid, t, K.chat(t, 6), 'happy', 'explain', 6); bike.visible = true; bike.position.set(...H(5.8, 6.5, 0)); bike.rotation.y = 0; }, cam: cam(H(5.5, 18, 4), H(5.5, 17, 4), H(5.8, 7, 3), 50) }));
  S(tw(5, 6), day({ set(lt, u, t) { pose(hero, { pos: H(4, 8), rot: Math.PI / 2, face: 'grin' }); V2.talker(hero, t, mouthAt(t), 'happy', 'flash', 3); hero.armR.rotation.x = -1.6; }, cam: headCam(hero, 4.4, 0.5, 0.2, 44), overlay: pop('"YES!"', 0.5, 0.2, 0.06, 0.9, '#7dff7a') }));
  S(tw(5, 9), day({ set(lt, u, t) { const z = mix(6.5, -30, clamp(lt / 1.6)); bike.visible = true; bike.position.set(...H(5.8, z, 0)); bike.rotation.y = Math.PI; pose(kid, { pos: H(5.8, z), rot: Math.PI, face: 'grin', sit: true, scale: 0.8 }); kid.root.scale.setScalar(0.8); kid.root.position.y += 0.6; kid.armL.rotation.x = -1.5; kid.armR.rotation.x = -1.5; pose(hero, { pos: H(4, 8), rot: Math.PI, face: 'sad' }); hero.armR.rotation.z = 2.4; }, cam: cam(H(-3, 12, 4.5), H(-2.5, 11.5, 4.5), H(5, -6, 2), 52), overlay: pop('NEVER AGAIN', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  // L6 Gary's snake, three weeks
  const snakeOnMax = (t) => { snake.visible = true; snake.position.copy(wpos(hero.torso, [0, -0.4, 0])); snake.rotation.y = t * 0.6; snake.scale.setScalar(1.2); };
  S(tw(6), day({ set(lt, u, t) { pose(gary, { pos: H(7, 8), rot: -Math.PI / 2, face: 'grin' }); V2.talker(gary, t, mouthAt(t), 'happy', 'explain', 5); pose(hero, { pos: H(4, 8), rot: Math.PI / 2, face: 'smile' }); snake.visible = true; snake.position.copy(wpos(gary.armR, [0, -2.3, 0.4])); snake.scale.setScalar(0.6); }, cam: cam(H(5.5, 16, 4), H(5.5, 15, 4), H(5.5, 8, 3.4), 50), overlay: pop('SNAKE?', 0.5, 0.2, -0.06, 0.8, '#5cb85c') }));
  S(tw(6, 7), day({ set(lt, u, t) { pose(hero, { pos: H(4, 8), rot: 0.2, face: 'smile' }); V2.talker(hero, t, mouthAt(t), 'worried', 'idle', 3); snakeOnMax(t); }, cam: headCam(hero, 4.8, 0.4, 0.2, 46), overlay: pop('"YES..."', 0.5, 0.2, 0.06, 0.8, '#7dff7a') }));
  S(tw(6, 10), day({ set(lt, u, t) { pose(hero, { pos: H(4, 8), rot: 0.2, face: 'tired' }); V2.talker(hero, t, 0, 'worried', 'idle', 3); snakeOnMax(t * 4); }, cam: orbit([SQ[0] + 4, 4, SQ[2] + 8], 7, 5, 0.6, 2.4, 48), overlay: (ctx, lt, W, H, SC) => pop(`DAY ${1 + Math.floor(clamp(lt / 1.2) * 20)}`, 0.5, 0.2, 0, 0.9, '#ffffff')(ctx, 0.5, W, H, SC) }));
  // L7-8 the rich businessman, walking sideways
  const bizWalk = (t, x, z, rot = 0) => { pose(biz, { pos: H(x, z), rot, face: 'smug' }); V2.talker(biz, t, 0, 'smug', 'idle', 7); bigFeet(biz, 6.5, '#1b1b1b'); biz.legL.rotation.z = Math.sin(t * 6) * 0.12; biz.legR.rotation.z = -Math.sin(t * 6) * 0.12; biz.root.position.y += Math.abs(Math.sin(t * 6)) * 0.2; };
  S(tw(7), day({ set(lt, u, t) { life(t); bizWalk(t, mix(-24, -6, u), 6, Math.PI / 2 - Math.PI / 2); biz.root.rotation.y = 0; }, cam: cam(H(4, 26, 9), H(3, 25, 9), H(-10, 6, 2.5), 54), overlay: pop('BUSINESSMAN', 0.5, 0.2, -0.06, 0.8, '#e8c547') }));
  S(tw(8), day({ set(lt, u, t) { bizWalk(t, mix(-8, 4, u), 6, 0); }, cam: u => ({ p: H(mix(-6, 6, u), 18, 7), l: H(mix(-8, 4, u), 6, 1.4), fov: 54 }), overlay: (ctx, lt, W, H, SC) => pop('SIDEWAYS', 0.5, 0.2, 0.06, 0.85, '#ffffff')(ctx, lt - (tw(8, 9) - tw(8)), W, H, SC) }));
  // L9 sell an old broken factory; everybody said no
  S(tw(9), outFac({ set(lt, u, t) { forSale.visible = true; forSale.position.set(FX[0] + 5, 3, FX[2] + 3); forSale.rotation.y = -0.3; dust.update(lt % 2.5, [FX[0], 4, FX[2] + 1]); }, cam: u => ({ p: [FX[0] + 10, 5, FX[2] + mix(32, 26, u)], l: [FX[0], 7, FX[2] - 4], fov: 56 }), overlay: pop('OLD FACTORY', 0.5, 0.2, -0.06, 0.8, '#c8c8b8') }));
  [9, 10, 11].forEach((w, i) => S(tw(9, w), day({ set(lt, u, t) { const c = folk[i * 2]; pose(c, { pos: H(0, 4), rot: 0, face: 'frown' }); V2.talker(c, t, 0.7, 'serious', 'both', i); bigFeet(c, FS[i * 2]); pose(biz, { pos: H(2.6, 6.5), rot: Math.PI + 0.6, face: 'smug' }); bigFeet(biz, 6.5, '#1b1b1b'); }, cam: headCam(folk[i * 2], 4.2, 0.6 * (i - 1), 0.2, 44), overlay: pop('NO!', 0.5, 0.2, (i - 1) * 0.12, 0.9, '#ff5a5a') })));
  // L10 feet exploded out of their shoes
  S(tw(10), day({ set(lt, u, t) { folk.forEach((c, i) => { const x = -10 + i * 1.8; pose(c, { pos: H(x, 6), rot: 0, face: 'shock' }); bigFeet(c, FS[i] + easeOut(clamp((lt - i * 0.05) / 0.4)) * 2.5); }); debris.update(lt - 0.1, H(0, 7, 0.5)); }, cam: u => ({ p: H(0, 16, 1.6), l: H(0, 6, 1.2), fov: 62 }), shake: 0.25, overlay: pop('BOOM', 0.5, 0.2, -0.06, 1.1, '#ff9f1c') }));
  // L11-12 he asked me. I said yes.
  S(tw(11), day({ set(lt, u, t) { pose(biz, { pos: H(2.6, 6.5), rot: Math.PI + 0.4, face: 'smug' }); V2.talker(biz, t, mouthAt(t) * 0 + K.chat(t, 7), 'smug', 'explain', 7); bigFeet(biz, 6.5, '#1b1b1b'); }, cam: headCam(biz, 4.4, -0.4, 0.2, 44) }));
  S(tw(12), day({ set(lt, u, t) { pose(hero, { pos: H(0, 2.4), rot: 0.4, face: 'grin' }); K.T(hero, t, 'happy', 'flash', 4); hero.root.position.y += Math.abs(Math.sin(t * 6)) * 0.3; }, cam: headCam(hero, 4.2, 0.4, 0.2, 44), overlay: (ctx, lt, W, H, SC) => pop('YES!', 0.5, 0.22, -0.06, 1.2, '#7dff7a')(ctx, lt - (tw(12, 3) - tw(12)), W, H, SC) }));
  // L13 inside the factory, behind the dust, the machine
  S(tw(13), fac({ set(lt, u, t) { machineRun(t, 0); sheet.visible = lt < 1.6; sheet.position.set(FI[0], 3.6 + Math.max(0, lt - 1.0) * 6, FI[2] - 1.6); sheet.rotation.x = Math.max(0, lt - 1.0) * 0.6; dust.update(lt % 2.5, [FI[0], 4, FI[2]]); pose(hero, { pos: [FI[0] - 3, 0.1, FI[2] + 3], rot: Math.PI - 0.5, face: 'open' }); hero.armR.rotation.x = -2.2; }, cam: cam([FI[0] + 4, 5, FI[2] + 10], [FI[0] + 3.5, 5, FI[2] + 9], [FI[0], 3.5, FI[2] - 3], 54) }));
  S(tw(13, 9), fac({ set(lt, u, t) { machineRun(t, 0.4); dust.update(lt % 2.5, [FI[0], 4, FI[2]]); }, cam: u => ({ p: [FI[0] + mix(-6, 6, u), 6, FI[2] + 8], l: [FI[0], 4, FI[2] - 4], fov: 52 }), overlay: pop('THE MACHINE', 0.5, 0.2, -0.06, 0.8, '#4cc9f0') }));
  // L14 one button: SHRINK
  S(tw(14), fac({ set(lt, u, t) { machineRun(t, 0.4); btn.material.emissiveIntensity = 0.4 + 0.4 * Math.sin(t * 8); }, cam: () => ({ p: [FI[0] + 3.4, 3.2, FI[2] + 1.6], l: [FI[0] + 2.6, 2.9, FI[2] - 1.9], fov: 40 }), overlay: (ctx, lt, W, H, SC) => pop('SHRINK', 0.5, 0.22, -0.06, 1.0, '#ffd166')(ctx, lt - (tw(14, 4) - tw(14)), W, H, SC) }));
  // L15 neighbor's foot inside, bzzzt, normal size
  const neighborIn = (t, s) => { pose(neighbor, { pos: [FI[0] - 0.6, 0.1, FI[2] + 1.6], rot: Math.PI, face: 'worried' }); V2.talker(neighbor, t, 0, 'worried', 'idle', 8); neighbor.legR.rotation.x = -0.25; bigFeet(neighbor, s); };
  S(tw(15), fac({ set(lt, u, t) { machineRun(t, 1); neighborIn(t, 4); }, cam: cam([FI[0] + 5, 4, FI[2] + 6], [FI[0] + 4.5, 4, FI[2] + 5.5], [FI[0], 2, FI[2] - 1], 52) }));
  S(tw(15, 6), fac({ set(lt, u, t) { machineRun(t * 3, 1); neighborIn(t, lt < 0.3 ? 4 : 1); sparks.update(lt % 0.8, [FI[0], 1.2, FI[2] - 1.8]); }, cam: () => ({ p: [FI[0] + 3.8, 1.6, FI[2] + 1.6], l: [FI[0] - 0.4, 0.8, FI[2] + 0.8], fov: 48 }), shake: 0.15, overlay: all(K.flash(0.25, 0.2, '160,220,255'), pop('BZZZT', 0.5, 0.2, -0.08, 1.0, '#7fd8ff')) }));
  S(tw(15, 7), fac({ set(lt, u, t) { machineRun(t, 0.3); pose(neighbor, { pos: [FI[0] - 0.6, 0.1, FI[2] + 3], rot: 0, face: 'grin' }); V2.talker(neighbor, t, 0.4, 'happy', 'both', 8); neighbor.root.position.y += Math.abs(Math.sin(t * 7)) * 0.6; bigFeet(neighbor, 1); }, cam: headCam(neighbor, 5.4, 0.4, 0, 48), overlay: pop('NORMAL SIZE', 0.5, 0.2, 0.06, 0.8, '#7dff7a') }));
  // L16 by Friday the whole town in line
  S(tw(16), outFac({ set(lt, u, t) { folk.forEach((c, i) => { pose(c, { pos: [FX[0] + 2, 0.1, FX[2] + 4 + i * 3.2], rot: Math.PI, face: 'smile' }); V2.talker(c, t, K.chat(t, i) * 0.6, 'happy', 'idle', i); bigFeet(c, FS[i]); c.root.position.y += Math.max(0, Math.sin(t * 4 + i)) * 0.15; }); }, cam: u => ({ p: [FX[0] + 14, 6, FX[2] + 50], l: [FX[0], 3, FX[2] + 10], fov: 54 }), overlay: pop('FRIDAY', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  // L17 by Sunday, rich
  S(tw(17), fac({ set(lt, u, t) { machineRun(t, 1); pose(hero, { pos: [FI[0] + 5, 0.1, FI[2] + 3], rot: -0.4, face: 'grin' }); K.T(hero, t, 'happy', 'both', 5); hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; cash.update(lt % 2.4, [FI[0] + 5, 9, FI[2] + 3]); updConfetti(lt, [FI[0] + 5, 0, FI[2] + 3], true); }, cam: faceCam(hero, 5.2, 0.4, 52, 0.8), overlay: pop('RICH', 0.5, 0.2, -0.06, 1.1, '#7bd389') }));
  // L18 the businessman came back: buy it back for half
  S(tw(18), fac({ set(lt, u, t) { machineRun(t, 0.5); pose(biz, { pos: [FI[0] - 4 + clamp(lt / 1.5) * 2, 0.1, FI[2] + 5], rot: Math.PI / 2 + 0.4, face: 'smug' }); bigFeet(biz, 6.5, '#1b1b1b'); V2.talker(biz, t, K.chat(t, 7), 'smug', 'explain', 7); }, cam: cam([FI[0] + 6, 4.5, FI[2] + 11], [FI[0] + 5.5, 4.5, FI[2] + 10], [FI[0] - 3, 3.5, FI[2] + 5], 52) }));
  S(tw(18, 11), fac({ set(lt, u, t) { pose(biz, { pos: [FI[0] - 2, 0.1, FI[2] + 5], rot: Math.PI / 2 + 0.4, face: 'smug' }); bigFeet(biz, 6.5, '#1b1b1b'); V2.talker(biz, t, mouthAt(t), 'smug', 'flash', 7); }, cam: headCam(biz, 4, 0.4, 0.2, 42), overlay: pop('HALF PRICE', 0.5, 0.2, 0.06, 0.8, '#e8c547') }));
  // L19 first time in my life
  S(tw(19), fac({ set(lt, u, t) { pose(hero, { pos: [FI[0] + 2, 0.1, FI[2] + 5], rot: -Math.PI / 2 - 0.3, face: 'smile' }); K.T(hero, t, 'serious', 'idle', 6); }, cam: u => ({ ...headCam(hero, mix(6, 3.6, ease(u)), 0, 0.2, 42)(u) }), overlay: K.vignette('rgba(0,0,0,0.5)') }));
  // L20 NO.
  S(tw(20), fac({ set(lt, u, t) { pose(hero, { pos: [FI[0] + 2, 0.1, FI[2] + 5], rot: -Math.PI / 2 - 0.3, face: 'smile' }); K.T(hero, t, 'smug', 'flash', 6); }, cam: headCam(hero, 3.2, 0, 0.1, 38), shake: 0.15, overlay: all(K.flash(0, 0.2), pop('NO.', 0.5, 0.22, -0.06, 1.4, '#ff5a5a')) }));
  // L21 feet grew three sizes; who cares, I own the machine
  S(tw(21), fac({ set(lt, u, t) { pose(hero, { pos: [FI[0] + 2, 0.1, FI[2] + 5], rot: -Math.PI / 2 - 0.3, face: 'shock' }); K.T(hero, t, 'shock', 'idle', 6); bigFeet(hero, grow(1, 4.2, 0.6, lt - 0.1), '#ff8c1a'); }, cam: () => { const f = wpos(hero.legL, [0, -1.9, 0.8]); return { p: [f.x - 3.6, 2.4, f.z + 4.2], l: [f.x, 0.8, f.z], fov: 50 }; }, shake: 0.2, overlay: (ctx, lt, W, H, SC) => pop('*BOING*', 0.5, 0.2, -0.06, 1.0, '#ff9f1c')(ctx, lt - 0.1, W, H, SC) }));
  S(tw(21, 5), fac({ set(lt, u, t) { machineRun(t, 0.6); pose(hero, { pos: [FI[0] + 4, 0.1, FI[2] + 4], rot: -0.3, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 6); bigFeet(hero, 4.2, '#ff8c1a'); }, cam: faceCam(hero, 6, -0.8, 54, 0.8), overlay: pop('WHO CARES', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L22 CTA
  S(tw(22), fac({ set(lt, u, t) { machineRun(t, 0.6); pose(hero, { pos: [FI[0] + 4, 0.1, FI[2] + 4], rot: -0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 7); bigFeet(hero, 4.2, '#ff8c1a'); cash.update(lt % 2.4, [FI[0] + 4, 9, FI[2] + 4]); }, cam: faceCam(hero, 4.6, 0, 50, 0.9), overlay: K.follow(0.05) }));

  return K.finalize(['no', 'feet', 'grow', 'giant', 'mayor', 'park', 'ninety', 'grandma', 'cookies', 'door', 'never', 'bike', 'yes', 'gary', 'snake', 'three', 'weeks', 'businessman', 'sideways', 'factory', 'exploded', 'machine', 'button', 'shrink', 'bzzzt', 'normal', 'friday', 'line', 'sunday', 'rich', 'half', 'price', 'first', 'sizes', 'cares', 'own', 'follow'], () => { keep.forEach(o => (o.visible = true)); feetOf.forEach((f) => f.forEach(m => (m.visible = false))); });
}
