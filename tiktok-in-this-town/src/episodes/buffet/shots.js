// Storytime #7 — "the buffet lady". Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.lotK = { top: '#0b1430', bot: '#2a3a70', sun: '#a8b8ff', sunI: 0.9, hs: '#8a9ad8', hg: '#2a3046', hI: 1.25, fog: '#1a2448', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  const keep = [];
  const WK = [600, 0, -600];
  L.interior(WK[0], WK[2], 30, 24, 9, { doors: false, lamps: [[-8, -6], [8, -6], [-8, 6], [8, 6]] });
  { const g = new THREE.Group(); g.position.set(...WK); scene.add(g);
    // buffet counter along the back
    mesh(rb(18, 2.6, 2.6, 0.1), M('#c0392b'), 0, 1.3, -9, g); mesh(new THREE.BoxGeometry(18.4, 0.15, 3), M('#dcdcdc', { metalness: 0.6, roughness: 0.3 }), 0, 2.7, -9, g); mesh(new THREE.BoxGeometry(18, 0.12, 2.6), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.35 }), 0, 4.6, -9, g);
    for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; mesh(rb(2.6, 0.4, 1.8, 0.06), M('#bbbbbb', { metalness: 0.6 }), x, 2.9, -9, g); const col = ['#e9c46a', '#e76f51', '#7dd87d', '#f4a261', '#ffffff', '#c77dff'][i]; for (let k = 0; k < 6; k++) mesh(i === 0 ? new THREE.CylinderGeometry(0.16, 0.16, 1.0, 8) : new THREE.SphereGeometry(0.28, 8, 6), M(col), x - 0.8 + (k % 3) * 0.8, 3.25, -9.4 + Math.floor(k / 3) * 0.7, g).rotation.z = i === 0 ? Math.PI / 2 : 0; }
    // lanterns
    for (let i = 0; i < 8; i++) { const x = -12 + i * 3.4; mesh(new THREE.SphereGeometry(0.7, 12, 10), new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#e63946', emissiveIntensity: 0.6 }), x, 7.2 - (i % 2) * 0.4, -3 + (i % 3) * 3, g).scale.y = 1.2; }
    // round tables
    for (const [x, z] of [[-6, 2], [6, 2], [-6, 8], [6, 8], [0, 5]]) { mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 24), M('#ffffff'), x, 2.6, z, g); mesh(new THREE.CylinderGeometry(0.3, 0.5, 2.5, 10), M('#5a3a1a'), x, 1.25, z, g); }
    const sg = L.board(10, 2, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.shadowColor = '#ff4d4d'; c.shadowBlur = 24; c.fillStyle = '#ff6b6b'; c.font = '700 150px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WOK KING', w / 2, h / 2 + 8); }); sg.material[4].emissive = new THREE.Color('#ffffff'); sg.material[4].emissiveMap = sg.material[4].map; sg.material[4].emissiveIntensity = 0.7; g.add(sg); sg.position.set(0, 6.6, -11.8); keep.push(sg);
  }
  const T1 = [WK[0] - 6, 0, WK[2] + 2], T2 = [WK[0] + 6, 0, WK[2] + 8];
  // people
  const lady = V2.makeChar2({ skin: '#ffdbac', shirt: '#9b5de5', jacket: '#f15bb5', sleeves: 'long', pants: '#3d405b', hair: 'curly', hairColor: '#b8b8b8', glasses: true, necklace: true, shoes: '#1b1b1b', sole: '#1b1b1b', face: 'frown' }); prop(lady.root);
  const cousins = K.extras(3, 1, 'grin');
  const family = K.extras(3, 6, 'smile');
  const diners = K.extras(4, 9, 'smile');
  const roll = prop(mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 10), M('#e9a23b'), 0, 0, 0)); roll.rotation.z = Math.PI / 2; scene.add(roll);
  const plate = prop(new THREE.Group()); scene.add(plate); mesh(new THREE.CylinderGeometry(0.9, 0.8, 0.1, 18), M('#ffffff'), 0, 0, 0, plate); for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 8), M('#e9a23b'), -0.4 + (i % 4) * 0.27, 0.15 + Math.floor(i / 4) * 0.3, -0.1 + (i % 2) * 0.2, plate).rotation.z = Math.PI / 2;
  const pad = prop(new THREE.Group()); scene.add(pad); mesh(rb(0.9, 1.2, 0.1, 0.04), M('#fff3b0'), 0, 0, 0, pad); mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), M('#c0392b'), 0, 0.62, 0, pad);
  const pen = prop(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), M('#2a6fdb'), 0, 0, 0)); scene.add(pen);
  const sundae = prop(new THREE.Group()); scene.add(sundae); mesh(new THREE.CylinderGeometry(0.5, 0.2, 0.8, 12), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.6 }), 0, 0, 0, sundae); for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.35, 10, 8), M(['#ffc8dd', '#fff3b0', '#7a4a2a'][i]), (i - 1) * 0.25, 0.5 + (i % 2) * 0.15, 0, sundae); mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#e63946'), 0, 0.95, 0, sundae);
  const helmets = [hero, ...cousins].map(() => { const h = prop(mesh(new THREE.SphereGeometry(1.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#4a5a2a'), 0, 0, 0)); scene.add(h); return h; });
  const pad2 = prop(new THREE.Group()); scene.add(pad2); mesh(rb(1.8, 0.4, 1.0, 0.2), M('#1b1b1b'), 0, 0, 0, pad2); for (const x of [-0.5, 0.5]) mesh(new THREE.SphereGeometry(0.12, 8, 6), M(x < 0 ? '#e63946' : '#4cc9f0'), x, 0.25, 0, pad2);
  // parking lot (town night)
  const LOT = [0, 0, -40];
  const car = new THREE.Group(); car.position.set(LOT[0] + 4, 0, LOT[2]); scene.add(car); mesh(rb(5, 1.6, 2.6, 0.3), M('#2a6fdb'), 0, 1.3, 0, car); mesh(rb(3, 1.2, 2.4, 0.3), M('#9fd8ff'), -0.3, 2.6, 0, car); for (const [x, z] of [[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]]) { const w = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 14), M('#111'), x, 0.6, z, car); w.rotation.x = Math.PI / 2; }
  const plateBoard = L.board(1.6, 0.5, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b1b1b'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#1b1b1b'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAX 029', w / 2, h / 2 + 6); });
  const portal = prop(new THREE.Group()); scene.add(portal); mesh(new THREE.TorusGeometry(2.6, 0.35, 12, 40), new THREE.MeshBasicMaterial({ color: '#7b2ff7' }), 0, 0, 0, portal); mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: '#4cc9f0', transparent: true, opacity: 0.6, side: THREE.DoubleSide }), 0, 0, 0, portal); portal.add(glow('#b26bff', 9, 0.6));

  const wok = (o) => ({ light: 'warmK', center: WK, span: 26, fog: [40, 240], ...o });
  const lot = (o) => ({ light: 'lotK', center: LOT, span: 40, fog: [60, 360], ...o });
  // seat helpers
  const tableSeat = (c, T, i, n, face) => { const a = i / n * Math.PI * 2 + 0.4; pose(c, { pos: [T[0] + Math.cos(a) * 3.6, 0.1, T[2] + Math.sin(a) * 3.6], rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face, sit: true }); c.root.position.y -= 0.35; };
  const ourTable = (t, loud = 1, heroFace = 'grin', heroExpr = 'happy', heroLvl = null) => { tableSeat(hero, T1, 0, 4, heroFace); V2.talker(hero, t, heroLvl == null ? K.chat(t, 0) * loud : heroLvl, heroExpr, 'explain', 0); cousins.forEach((c, i) => { tableSeat(c, T1, i + 1, 4, 'grin'); V2.talker(c, t, K.chat(t, i + 1) * loud, 'happy', ['both', 'explain', 'idle'][i], i + 1); c.body.rotation.x = -0.15 * loud * Math.max(0, Math.sin(t * 9 + i)); }); plate.visible = true; plate.position.set(T1[0], 2.75, T1[2]); };
  const herTable = (t, ladyFace = 'frown', ladyExpr = 'serious', ladyLvl = 0, gest = 'idle') => { tableSeat(lady, T2, 0, 4, ladyFace); lady.root.rotation.y += 0; V2.talker(lady, t, ladyLvl, ladyExpr, gest, 4); family.forEach((c, i) => { tableSeat(c, T2, i + 1, 4, 'smile'); V2.talker(c, t, K.chat(t, i + 5) * 0.5, 'smile', 'idle', i + 5); }); };
  const roomLife = (t) => diners.forEach((c, i) => { const a = t * 0.3 + i * 1.6; pose(c, { pos: [WK[0] - 8 + i * 5 + Math.sin(a) * 1.5, 0.1, WK[2] - 6], rot: Math.PI, face: 'smile', walk: 1, t: t + i }); c.armL.rotation.x = -1.2; });
  const ladyFaceUs = () => { lady.root.rotation.y = Math.atan2(T1[0] - lady.root.position.x, T1[2] - lady.root.position.z); };
  const counter = (n, x = 0.5, y = 0.2, col = '#e9c46a', cross = false) => (ctx, lt, W, H, SC) => { ctx.save(); ctx.translate(W * x, H * y); const w = 520 * SC, h = 150 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 10 * SC, w, h, 40 * SC); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40 * SC); ctx.fill(); ctx.lineWidth = 8 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = col; ctx.font = `700 ${72 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(`SPRING ROLLS: ${n}`, 0, 6 * SC); ctx.fillText(`SPRING ROLLS: ${n}`, 0, 6 * SC); if (cross) { ctx.strokeStyle = '#e63946'; ctx.lineWidth = 16 * SC; ctx.beginPath(); ctx.moveTo(-w / 2 + 20 * SC, -h / 2 + 20 * SC); ctx.lineTo(w / 2 - 20 * SC, h / 2 - 20 * SC); ctx.stroke(); } ctx.restore(); };

  // L0 the record
  K.talk(0, tw(0, 5), { expr: 'smug', gest: 'explain' });
  S(tw(0, 5), wok({ set(lt, u, t) { roomLife(t); ourTable(t); herTable(t, 'smile', 'smile'); }, cam: orbit([WK[0], 3, WK[2]], 15, 8, 1.1, 1.8, 60), overlay: pop('BUFFET', 0.5, 0.2, -0.06, 0.9, '#ff6b6b') }));
  S(tw(0, 14), wok({ set(lt, u, t) { roomLife(t); }, cam: cam([WK[0] - 7.5, 4.6, WK[2] - 5.5], [WK[0] - 7.5, 4.2, WK[2] - 6.2], [WK[0] - 7.5, 3.0, WK[2] - 9], 46), overlay: counter(28) }));
  // L1 going for 29
  S(tw(1), wok({ set(lt, u, t) { roomLife(t); ourTable(t); }, cam: cam([T1[0] + 7, 6, T1[2] + 7], [T1[0] + 6, 5.6, T1[2] + 6], [T1[0], 3, T1[2]], 54), overlay: pop('COUSINS', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(1, 5), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 1, 'grin', 'smug', mouthAt(t)); }, cam: headCam(hero, 4.4, 0.5, 0, 44), overlay: (ctx, lt, W, H, SC) => counter(Math.round(mix(28, 29, clamp(lt / 0.8))), 0.5, 0.2, '#7dd87d')(ctx, lt, W, H, SC) }));
  // L2 normal volume, everyone's loud
  S(tw(2), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 1); herTable(t, 'smile', 'smile'); }, cam: () => ({ p: [T1[0] + 1, 4.2, T1[2] + 0.8], l: [T1[0] + 3, 3.5, T1[2] + 2.4], fov: 52 }), overlay: pop('NORMAL', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(2, 5), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 1); herTable(t, 'grin', 'happy', K.chat(t, 4)); diners.forEach((c, i) => V2.talker(c, t, 1, 'happy', 'both', i)); }, cam: orbit([WK[0], 3.5, WK[2] + 2], 10, 7, 2.2, 2.9, 58), overlay: pop('LOUD', 0.5, 0.2, 0.06, 1.0, '#ff6b6b') }));
  // L3 the lady stares, then yells
  S(tw(3), wok({ set(lt, u, t) { roomLife(t); ourTable(t); herTable(t, 'frown', 'serious', 0); ladyFaceUs(); }, cam: headCam(lady, 4.6, 0.6, 0, 44), overlay: K.vignette('rgba(0,0,0,0.4)') }));
  S(tw(3, 6), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 0.2); herTable(t, 'frown', 'serious', mouthAt(t), 'point'); ladyFaceUs(); lady.root.position.y += 0.4; }, cam: headCam(lady, 3.6, 0.2, 0, 40), shake: 0.1, overlay: K.card(['"YES, YOU!', 'THE LOUD TABLE!"'], '#ffffff', '#e63946', 0.24, 640) }));
  S(tw(3, 11), wok({ set(lt, u, t) { ourTable(t, 0, 'shock', 'shock', 0); cousins.forEach(c => (c.root.rotation.y += 0.6)); }, cam: cam([T1[0] + 3, 5, T1[2] - 6], [T1[0] + 2.5, 5, T1[2] - 5.5], [T1[0], 3.6, T1[2]], 54), overlay: pop('?!', 0.5, 0.2, 0, 1.2, '#ffffff') }));
  // L4 didn't understand, kept eating
  K.talk(tw(4), tw(4, 3), { expr: 'worried', gest: 'shrug', every: 1.0 });
  S(tw(4, 3), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 0); hero.armR.rotation.x = -1.6 - Math.max(0, Math.sin(t * 6)) * 0.5; roll.visible = true; roll.position.copy(wpos(hero.armR, [0, -2.1, 0.4])); }, cam: headCam(hero, 4.0, -0.4, 0, 42), overlay: pop('*munch*', 0.5, 0.22, 0.06, 0.8, '#e9c46a') }));
  // L5 more spring rolls, she appeared next to me
  const atBuffet = (t, k = 1) => { pose(hero, { pos: [WK[0] - 7.5, 0.1, WK[2] - 6.4], rot: Math.PI, face: 'grin' }); V2.talker(hero, t, 0, 'happy', 'idle', 0); hero.armR.rotation.x = -1.3; pose(lady, { pos: [WK[0] - 7.5 + mix(6, 2.2, k), 0.1, WK[2] - 6.4], rot: -Math.PI / 2 - 0.3, face: 'frown' }); };
  S(tw(5), wok({ set(lt, u, t) { roomLife(t); pose(hero, { pos: [WK[0] - 7.5 + (1 - u) * 3, 0.1, WK[2] - 6.4 + (1 - u) * 6], rot: Math.PI - 0.4, face: 'grin', walk: 1.5, t }); }, cam: cam([WK[0] - 2, 5, WK[2] + 4], [WK[0] - 3, 5, WK[2] + 3], [WK[0] - 7, 3.4, WK[2] - 7], 54), overlay: counter(14) }));
  S(tw(5, 7), wok({ set(lt, u, t) { roomLife(t); atBuffet(t, easeOut(clamp(lt / 0.5))); V2.talker(lady, t, 0, 'serious', 'idle', 4); }, cam: () => ({ p: [WK[0] - 5.3, 5.2, WK[2] - 1.0], l: [WK[0] - 6.4, 4.4, WK[2] - 6.4], fov: 48 }), overlay: K.vignette('rgba(0,0,0,0.4)') }));
  // L6 I called the police! stop attacking me!
  const sirenTint = (ctx, lt, W, H) => { ctx.fillStyle = Math.sin(lt * 16) > 0 ? 'rgba(255,40,40,0.18)' : 'rgba(40,80,255,0.18)'; ctx.fillRect(0, 0, W, H); };
  S(tw(6), wok({ set(lt, u, t) { roomLife(t); atBuffet(t); V2.talker(lady, t, mouthAt(t), 'serious', 'point', 4); }, cam: headCam(lady, 3.6, 0.4, 0, 40), shake: 0.08, overlay: K.all(sirenTint, K.card(['"I CALLED', 'THE POLICE!"'], '#ffffff', '#1b1b1b', 0.24, 560)) }));
  S(tw(6, 4), wok({ set(lt, u, t) { roomLife(t); atBuffet(t); V2.talker(lady, t, mouthAt(t), 'scared', 'both', 4); hero.setFace('shock'); }, cam: () => ({ p: [WK[0] - 4.2, 5.0, WK[2] - 3.2], l: [WK[0] - 6.4, 4.4, WK[2] - 6.4], fov: 46 }), overlay: K.all(sirenTint, pop('ATTACKING?!', 0.5, 0.2, 0.06, 0.8, '#ff5a5a')) }));
  // L7 holding a spring roll — my weapon
  S(tw(7), wok({ set(lt, u, t) { roomLife(t); atBuffet(t); V2.talker(hero, t, 0, 'shock', 'idle', 0); hero.armR.rotation.x = -1.7; roll.visible = true; roll.position.copy(wpos(hero.armR, [0, -2.1, 0.4])); }, cam: () => { const p = roll.position; return { p: [p.x + 1.4, p.y + 0.5, p.z + 1.8], l: [p.x, p.y, p.z], fov: 40 }; }, overlay: pop('WEAPON', 0.5, 0.2, -0.06, 0.9, '#e9c46a') }));
  S(tw(7, 6), wok({ set(lt, u, t) { roomLife(t); atBuffet(t); V2.talker(hero, t, 0, 'smug', 'idle', 0); hero.armR.rotation.x = -1.7; roll.visible = true; roll.position.copy(wpos(hero.armR, [0, -2.1, 0.4])); roll.rotation.set(0, 0, Math.PI / 2 + Math.sin(t * 8) * 0.3); }, cam: headCam(hero, 3.8, -0.6, 0, 42), overlay: pop('LETHAL', 0.5, 0.2, 0.06, 0.7, '#ff5a5a') }));
  // L8 stared at us like criminals
  S(tw(8), wok({ set(lt, u, t) { roomLife(t); ourTable(t, 0, 'worried', 'worried', 0); herTable(t, 'frown', 'serious', 0); ladyFaceUs(); }, cam: headCam(lady, 3.2, 0, 0, 38), overlay: K.vignette('rgba(0,0,0,0.55)') }));
  S(tw(8, 9), wok({ set(lt, u, t) { ourTable(t, 0, 'worried', 'worried', 0); }, cam: cam([T1[0], 9, T1[2] + 1], [T1[0], 8.4, T1[2] + 1], [T1[0], 2.6, T1[2]], 52), overlay: K.all(K.tint('rgba(255,140,40,0.15)'), pop('CRIMINALS', 0.5, 0.2, -0.06, 0.8, '#ff5a5a')) }));
  // L9 everyone started staring
  S(tw(9), wok({ set(lt, u, t) { ourTable(t, 0, 'worried', 'worried', 0); herTable(t, 'frown', 'serious', 0); ladyFaceUs(); [...diners, ...family].forEach((c, i) => { c.root.rotation.y = Math.atan2(T1[0] - c.root.position.x, T1[2] - c.root.position.z); c.setFace('open'); }); diners.forEach((c, i) => pose(c, { pos: [WK[0] - 8 + i * 5, 0.1, WK[2] - 6], rot: Math.atan2(T1[0] - (WK[0] - 8 + i * 5), T1[2] - WK[2] + 6), face: 'open' })); }, cam: u => ({ p: [T1[0] + mix(-2, 2, u), 4, T1[2] + 0.5], l: [WK[0], 4, WK[2] - 4], fov: 62 }), overlay: pop('EVERYONE', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  // L10 paid, left, she followed us outside
  S(tw(10), wok({ set(lt, u, t) { roomLife(t); pose(hero, { pos: [WK[0] + 2, 0.1, WK[2] + mix(6, 11, u)], rot: 0, face: 'smile', walk: 1.4, t }); cousins.forEach((c, i) => pose(c, { pos: [WK[0] + 0.5 + i * 1.6, 0.1, WK[2] + mix(4, 9, u) - i], rot: 0, face: 'smile', walk: 1.4, t: t + i })); }, cam: cam([WK[0] + 3, 5, WK[2] - 3], [WK[0] + 3, 5, WK[2] - 1], [WK[0] + 2, 4, WK[2] + 9], 52), overlay: pop('PAID. LEFT.', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  const lotWalk = (t, u, ladyK = 1) => { pose(hero, { pos: [LOT[0] - 6 + u * 6, 0.1, LOT[2] + 6], rot: Math.PI / 2, face: 'worried', walk: 1.4, t }); cousins.forEach((c, i) => pose(c, { pos: [LOT[0] - 8 + u * 6 - i * 1.4, 0.1, LOT[2] + 7.5 + (i % 2)], rot: Math.PI / 2, face: 'worried', walk: 1.4, t: t + i })); pose(lady, { pos: [LOT[0] - 14 + u * 6 * ladyK, 0.1, LOT[2] + 6.5], rot: Math.PI / 2, face: 'frown', walk: 1.4, t }); pad.visible = true; pad.position.copy(wpos(lady.armL, [0, -2.0, 0.5])); pad.rotation.set(-0.8, Math.PI / 2, 0); pen.visible = true; pen.position.copy(wpos(lady.armR, [0, -2.0, 0.4])); };
  S(tw(10, 4), lot({ set(lt, u, t) { lotWalk(t, u); lady.armL.rotation.x = -1.2; lady.armR.rotation.x = -1.2; }, cam: cam([LOT[0] - 4, 4, LOT[2] + 18], [LOT[0] - 3, 4, LOT[2] + 17], [LOT[0] - 8, 3.4, LOT[2] + 6], 54), overlay: pop('FOLLOWED', 0.5, 0.2, 0.06, 0.8, '#ff5a5a') }));
  // L11 with a notebook and a pen
  S(tw(11), lot({ set(lt, u, t) { lotWalk(t, 0.5); lady.armL.rotation.x = -1.3; lady.armR.rotation.x = -1.2; }, cam: () => { const p = pad.position; return { p: [p.x + 1.8, p.y + 0.6, p.z + 1.6], l: [p.x, p.y, p.z], fov: 42 }; }, overlay: pop('NOTEBOOK', 0.5, 0.2, -0.06, 0.8, '#fff3b0') }));
  S(tw(11, 3), lot({ set(lt, u, t) { lotWalk(t, 0.5); lady.armL.rotation.x = -1.3; lady.armR.rotation.x = -1.2 + Math.sin(t * 16) * 0.1; }, cam: () => { const p = pen.position; return { p: [p.x - 1.4, p.y + 0.5, p.z + 1.6], l: [p.x, p.y, p.z], fov: 40 }; }, overlay: pop('PEN', 0.5, 0.2, 0.06, 0.8, '#4cc9f0') }));
  // L12 I saw you in the army! role playing games!
  S(tw(12), lot({ set(lt, u, t) { lotWalk(t, 0.6, 0.6); lady.root.rotation.y = Math.PI / 2; V2.talker(lady, t, mouthAt(t), 'serious', 'point', 4); }, cam: headCam(lady, 3.6, 0.4, 0, 40), shake: 0.06, overlay: K.card(['"I SAW YOU', 'IN THE ARMY!"'], '#ffffff', '#1b1b1b', 0.24, 560) }));
  S(tw(12, 6), lot({ set(lt, u, t) { [hero, ...cousins].forEach((c, i) => { pose(c, { pos: [LOT[0] - 2 + i * 2, 0.1, LOT[2] + 6], rot: 0, face: 'serious' }); c.armR.rotation.x = -2.6; c.armR.rotation.z = 0.6; helmets[i].visible = true; helmets[i].position.copy(wpos(c.head, [0, 0.9, 0])); }); }, cam: cam([LOT[0] + 1, 4.4, LOT[2] + 16], [LOT[0] + 1, 4.4, LOT[2] + 14], [LOT[0] + 1, 4, LOT[2] + 6], 50), overlay: K.all(K.tint('rgba(120,100,40,0.3)'), pop('ROLE PLAY?!', 0.5, 0.2, -0.06, 0.8, '#e9c46a')) }));
  // L13 the army? I play video games
  S(tw(13), lot({ set(lt, u, t) { lotWalk(t, 0.6, 0.6); hero.root.rotation.y = -Math.PI / 2; V2.talker(hero, t, mouthAt(t), 'shock', 'both', 0); }, cam: headCam(hero, 3.8, 0.4, 0, 42), overlay: pop('THE ARMY?', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  K.studioShot(tw(13, 2), { expr: 'smug', gest: 'flash', fx: () => { pad2.visible = true; pad2.position.copy(wpos(hero.armR, [0, -2.1, 0.6])); }, cam: faceCam(hero, 4.0, 0.4, 46, 0.5), overlay: pop('VIDEO GAMES', 0.5, 0.2, 0.06, 0.75, '#4cc9f0') });
  // L14 walked to my car and wrote the license plate
  S(tw(14), lot({ set(lt, u, t) { pose(lady, { pos: [car.position.x + mix(-6, 0, u), 0.1, car.position.z + 3], rot: Math.PI / 2, face: 'frown', walk: 1.3, t }); pad.visible = true; pad.position.copy(wpos(lady.armL, [0, -2.0, 0.5])); }, cam: cam([car.position.x - 3, 4, car.position.z + 12], [car.position.x - 2, 4, car.position.z + 11], [car.position.x - 2, 3, car.position.z + 1], 54), overlay: pop('MY CAR', 0.5, 0.2, -0.06, 0.8, '#2a6fdb') }));
  S(tw(14, 6), lot({ set(lt, u, t) { pose(lady, { pos: [car.position.x + 3.6, 0.1, car.position.z + 1.6], rot: -Math.PI / 2 - 0.5, face: 'frown' }); lady.armL.rotation.x = -1.3; lady.armR.rotation.x = -1.2 + Math.sin(t * 16) * 0.1; pad.visible = true; pad.position.copy(wpos(lady.armL, [0, -2.0, 0.5])); pad.rotation.set(-0.8, 0, 0); plateBoard.visible = true; plateBoard.position.set(car.position.x + 2.52, 1.2, car.position.z); plateBoard.rotation.y = Math.PI / 2; }, cam: () => ({ p: [car.position.x + 5.2, 1.8, car.position.z + 0.4], l: [car.position.x + 2.5, 1.3, car.position.z], fov: 42 }), overlay: pop('*scribble*', 0.5, 0.2, 0.06, 0.7, '#ffffff') }));
  // L15 went back inside to finish her dessert
  S(tw(15), wok({ set(lt, u, t) { roomLife(t); herTable(t, 'grin', 'happy', 0); lady.armR.rotation.x = -1.6 - Math.max(0, Math.sin(t * 5)) * 0.4; sundae.visible = true; sundae.position.set(T2[0] + Math.cos(0.4) * 1.6, 3.1, T2[2] + Math.sin(0.4) * 1.6); }, cam: headCam(lady, 4.6, 0.6, 0, 44), overlay: pop('DESSERT', 0.5, 0.2, -0.06, 0.8, '#ffc8dd') }));
  // L16 still don't know; never beat the record
  K.talk(tw(16), tw(16, 6), { expr: 'worried', gest: 'shrug', every: 1.0 });
  K.studioShot(tw(16, 6), { expr: 'serious', gest: 'idle', cam: faceCam(hero, 3.4, 0, 40, 0.4), overlay: counter(28, 0.5, 0.2, '#e9c46a', true) });
  // L17 CTA + time-traveler gag
  K.studioShot(tw(17), { expr: 'happy', gest: 'point', cam: faceCam(hero, 4.2, 0, 48, 0.9), overlay: K.follow(0.05) });
  S(tw(17, 7), lot({ set(lt, u, t) { pose(lady, { pos: [LOT[0] + mix(-2, 0.5, u), 0.1, LOT[2] + 2], rot: Math.PI / 2, face: 'smug', walk: 1.2, t }); portal.visible = true; portal.position.set(LOT[0] + 2, 3.2, LOT[2] + 2); portal.rotation.y = Math.PI / 2; portal.children[1].rotation.z = t * 3; portal.scale.setScalar(easeOut(clamp(lt / 0.3))); sundae.visible = true; sundae.position.copy(wpos(lady.armR, [0, -2.1, 0.4])); lady.armR.rotation.x = -1.4; }, cam: cam([LOT[0] - 4, 4.4, LOT[2] + 10], [LOT[0] - 3.5, 4.4, LOT[2] + 9], [LOT[0] + 1, 3.6, LOT[2] + 2], 52), overlay: K.all(K.flash(0, 0.2, '180,120,255'), pop('TIME TRAVELER?', 0.5, 0.18, -0.06, 0.7, '#c77dff')) }));

  return K.finalize(['record', 'buffet', 'twenty', 'eight', 'spring', 'rolls', 'cousins', 'nine', 'normal', 'loud', 'lady', 'staring', 'yelled', 'you', 'table', 'eating', 'appeared', 'police', 'attacking', 'weapon', 'criminals', 'everyone', 'followed', 'notebook', 'pen', 'army', 'games', 'car', 'license', 'plate', 'dessert', 'never', 'follow', 'time', 'traveler'], () => keep.forEach(o => (o.visible = true)));
}
