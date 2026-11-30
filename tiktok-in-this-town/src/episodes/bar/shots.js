// Storytime #6 — "Louis, the snake at the bar". Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.rainK = { top: '#3a4a5a', bot: '#7a8a9a', sun: '#c0c8d0', sunI: 1.2, hs: '#a0a8b8', hg: '#4a5040', hI: 1.1, fog: '#6a7a8a', elev: 0.9, az: 0.4, night: false, exp: 1.05 };
  const keep = [];
  // people
  const girl = V2.makeChar2({ skin: '#f1c27d', shirt: '#ff70a6', pants: '#2b2d42', hair: 'long', hairColor: '#c0702a', shoes: '#ffffff', sole: '#ff70a6', face: 'sad' }); prop(girl.root);
  const louis = V2.makeChar2({ skin: '#ffdbac', shirt: '#ffffff', jacket: '#7a8a9a', sleeves: 'long', pants: '#2b2d42', hair: 'short', hairColor: '#e8c547', shoes: '#1b1b1b', sole: '#ffffff', face: 'smug' }); prop(louis.root);
  const bestie = V2.makeChar2({ skin: '#8d5524', shirt: '#4cc9f0', pants: '#264653', hair: 'curly', hairColor: '#1b1b1b', shoes: '#ffffff', sole: '#4cc9f0', face: 'serious' }); prop(bestie.root);
  const pals = K.extras(6, 3, 'grin');
  const SQ = [0, 0, -40];
  const H = (x, z) => [SQ[0] + x, 0.1, SQ[2] + z];
  // bench
  { const g = new THREE.Group(); g.position.set(...H(0, -0.8)); scene.add(g); mesh(rb(7, 0.4, 1.6, 0.1), M('#8a5a2b'), 0, 1.15, 0, g); mesh(rb(7, 1.4, 0.3, 0.1), M('#8a5a2b'), 0, 2.2, -0.7, g); for (const x of [-3, 3]) mesh(new THREE.BoxGeometry(0.3, 1.1, 1.4), M('#2b2b2b'), x, 0.55, 0, g); }
  const hearts = L.burst(30, '#ff4d8d', 0.25, 2, 4, -1, 2.0, true);
  const rain = L.burst(120, '#9fc8ff', 0.08, 1.5, -6, 20, 1.0);
  const cloud = prop(new THREE.Group()); scene.add(cloud); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(1.0 + (i % 2) * 0.4, 12, 10), M('#6a6f7a'), (i - 2.5) * 0.9, Math.sin(i) * 0.3, (i % 2) * 0.4, cloud);
  // party room
  const PH = [600, 0, -600];
  L.interior(PH[0], PH[2], 26, 20, 9, { doors: false });
  { const g = new THREE.Group(); g.position.set(...PH); scene.add(g); mesh(new THREE.SphereGeometry(1.1, 16, 12), new THREE.MeshStandardMaterial({ color: '#dddddd', metalness: 0.9, roughness: 0.15 }), 0, 7.4, 0, g); for (let i = 0; i < 6; i++) { const gl = glow(['#ff4dd2', '#4cc9f0', '#ffd166'][i % 3], 9, 0.35); gl.position.set(-9 + i * 3.6, 6.5, -8); g.add(gl); } }
  const partyPals = (t, freeze = false) => pals.forEach((c, i) => { pose(c, { pos: [PH[0] - 7 + (i % 3) * 4, 0.1, PH[2] - 5 + Math.floor(i / 3) * 4], rot: freeze ? 0.6 : Math.sin(t * 2 + i) * 0.8, face: freeze ? 'open' : 'grin', cheer: freeze ? 0 : (i % 2 ? 2 : 0), t: t + i * 0.3 }); if (!freeze) c.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.4; else { V2.talker(c, t, 0, i % 2 ? 'worried' : 'smug', i % 3 ? 'idle' : 'hush', i); } });
  // bar
  const BR = [1200, 0, 600];
  { const fl = mesh(new THREE.PlaneGeometry(80, 80), M('#3a2a22'), BR[0], 0, BR[2]); fl.rotation.x = -Math.PI / 2; scene.add(fl); }
  L.interior(BR[0], BR[2], 26, 20, 9, { doors: false, windows: false });
  { const g = new THREE.Group(); g.position.set(...BR); scene.add(g); mesh(rb(14, 3.2, 2.2, 0.12), M('#5a3a1a'), 0, 1.6, -4, g); mesh(rb(14.6, 0.3, 2.8, 0.1), M('#2b1a10'), 0, 3.3, -4, g); for (let i = 0; i < 12; i++) mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.2, 10), M(['#2a9d8f', '#e9c46a', '#e76f51', '#264653'][i % 4], { roughness: 0.2 }), -6 + i * 1.1, 5.6, -8.6, g); mesh(new THREE.BoxGeometry(14, 0.2, 0.8), M('#5a3a1a'), 0, 5.0, -8.6, g); for (let i = 0; i < 5; i++) { mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.25, 14), M('#e63946'), -5 + i * 2.5, 2.3, -1.8, g); mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), M('#999'), -5 + i * 2.5, 1.1, -1.8, g); } L.door2(g, 0, 0, 9.8, Math.PI, '#2a9d8f'); const sg = L.board(6, 1.4, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE BAR', w / 2, h / 2 + 6); }); g.add(sg); sg.position.set(0, 7.4, -8.6); keep.push(sg); }
  const stool = (i) => [BR[0] - 5 + i * 2.5, 0.1, BR[2] - 1.2];
  // Max sits facing the bar (back to the door at +z); the friend stands behind the counter facing him
  const kebab = prop(new THREE.Group()); scene.add(kebab); mesh(new THREE.ConeGeometry(0.45, 1.4, 12), M('#e9c46a'), 0, 0, 0, kebab).rotation.x = Math.PI; mesh(new THREE.SphereGeometry(0.42, 10, 8), M('#7a4a2a'), 0, 0.55, 0, kebab); mesh(new THREE.SphereGeometry(0.3, 8, 6), M('#7dd87d'), 0.15, 0.7, 0.1, kebab);
  const barMax = (t, face = 'smile', lvl = 0, expr = 'smile', turn = 0) => { pose(hero, { pos: stool(2), rot: Math.PI + turn * Math.PI, face, sit: true }); hero.root.position.y += 0.15; V2.talker(hero, t, lvl, expr, 'idle', 1); hero.armR.rotation.x = -1.5 - Math.max(0, Math.sin(t * 3)) * 0.4; kebab.visible = true; kebab.position.copy(wpos(hero.armR, [0, -2.1, 0.5])); };
  const barFriend = (t, face = 'grin', lvl = 0, expr = 'happy') => { pose(bestie, { pos: [stool(2)[0] + 0.5, 0.1, BR[2] - 6], rot: 0, face }); V2.talker(bestie, t, lvl, expr, 'idle', 2); };
  const snake = prop(new THREE.Group()); scene.add(snake); { const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector3(Math.cos(k * 9) * (1.4 - k), k * 3.4, Math.sin(k * 9) * (1.4 - k))); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.35, 10, false), M('#5cb85c'), 0, 0, 0, snake); const hd = mesh(new THREE.SphereGeometry(0.6, 12, 10), M('#5cb85c'), 0, 3.6, 0.2, snake); hd.scale.set(1, 0.7, 1.3); for (const x of [-0.25, 0.25]) mesh(new THREE.SphereGeometry(0.14, 8, 6), M('#ffffff'), x, 3.85, 0.6, snake); mesh(new THREE.BoxGeometry(0.08, 0.04, 0.6), M('#e63946'), 0, 3.5, 0.9, snake); }
  // reunion
  const RU = [-1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...RU); scene.add(g); const gr = mesh(new THREE.PlaneGeometry(200, 200), M('#7cc36a'), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; mesh(new THREE.BoxGeometry(36, 14, 12), M('#e8d8b0'), 0, 7, -12, g); for (let i = 0; i < 6; i++) for (const y of [4, 10]) mesh(new THREE.BoxGeometry(3, 2.4, 0.3), new THREE.MeshStandardMaterial({ color: '#9fd8ff', emissive: '#4a8ab0', emissiveIntensity: 0.3 }), -15 + i * 6, y, -5.9, g); const bn = L.board(18, 2.4, (c, w, h) => { c.fillStyle = '#ff4d8d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLASS REUNION', w / 2, h / 2 + 6); }); g.add(bn); bn.position.set(0, 14.6, -5.8); keep.push(bn); L.bunting(g, [-18, 13, -5.6], [18, 13, -5.6], 24, 1.2); }

  const day = (o) => ({ light: 'dayK', center: SQ, span: 40, fog: [80, 420], ...o });
  const party = (o) => ({ light: 'partyK', center: PH, span: 22, fog: [40, 220], ...o });
  const bar = (o) => ({ light: 'warmK', center: BR, span: 22, fog: [40, 220], ...o });
  const benchDate = (t, gFace = 'sad', gLvl = 0, gExpr = 'worried') => { pose(hero, { pos: H(-1.4, 0), rot: 0.4, face: 'smile', sit: true }); hero.root.position.y -= 1.2; V2.talker(hero, t, 0, 'smile', 'idle', 1); pose(girl, { pos: H(1.4, 0), rot: -0.4, face: gFace, sit: true }); girl.root.position.y -= 1.2; V2.talker(girl, t, gLvl, gExpr, 'idle', 2); };
  // L0
  K.talk(0, tw(0, 3), { expr: 'smile', gest: 'explain' });
  S(tw(0, 3), day({ light: 'golden' in PRESETS ? 'golden' : 'dayK', set(lt, u, t) { benchDate(t, 'grin', 0, 'happy'); hearts.update((lt * 0.7) % 2, [SQ[0], 5, SQ[2]]); }, cam: cam(H(0, 9).map((v, k) => k === 1 ? 3.6 : v), H(0, 8).map((v, k) => k === 1 ? 3.6 : v), H(0, 0).map((v, k) => k === 1 ? 3 : v), 50), overlay: pop('DATE', 0.5, 0.2, -0.06, 0.8, '#ff70a6') }));
  S(tw(0, 8), day({ set(lt, u, t) { benchDate(t, 'sad', K.chat(t, 2), 'worried'); }, cam: headCam(girl, 4.0, -0.3, 0, 42), overlay: K.card(['"My two exes', 'cheated on me."'], '#ffffff', '#1b1b1b', 0.24, 600) }));
  S(tw(0, 16), day({ set(lt, u, t) { benchDate(t, 'sad', K.chat(t, 2), 'scared'); }, cam: headCam(girl, 3.4, 0.3, 0, 40), overlay: pop("I'M SCARED", 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L1 patient, dated, dumped
  K.talk(tw(1), tw(1, 4), { expr: 'smile', gest: 'hush', every: 1.0 });
  S(tw(1, 4), day({ set(lt, u, t) { benchDate(t, 'grin', 0, 'happy'); hearts.update((lt * 0.7) % 2, [SQ[0], 5, SQ[2]]); }, cam: orbit([SQ[0], 3, SQ[2]], 9, 4.5, 1.2, 2.0, 50), overlay: pop('3 MONTHS', 0.5, 0.2, -0.06, 0.8, '#ff70a6') }));
  S(tw(1, 9), day({ light: 'rainK', set(lt, u, t) { pose(hero, { pos: H(-1.4, 0), rot: 0, face: 'sad', sit: true }); hero.root.position.y -= 1.2; V2.talker(hero, t, 0, 'worried', 'idle', 1); pose(girl, { pos: H(mix(1.4, 8, u), mix(0, 6, u)), rot: 1.2, face: 'smile', walk: 1.4, t }); cloud.visible = true; cloud.position.copy(wpos(hero.head, [0, 3.5, 0])); rain.update((lt * 1.5) % 1.0, [cloud.position.x, cloud.position.y, cloud.position.z]); }, cam: cam(H(0, 9).map((v, k) => k === 1 ? 4 : v), H(-0.5, 8).map((v, k) => k === 1 ? 4 : v), H(-1, 0).map((v, k) => k === 1 ? 3.6 : v), 52), overlay: pop('DUMPED', 0.5, 0.2, 0.06, 1.0, '#9fc8ff') }));
  // L2 summer parties: are you mad at Louis?
  S(tw(2), party({ set(lt, u, t) { partyPals(t); pose(louis, { pos: [PH[0] + 7, 0.1, PH[2] - 6], rot: -0.6, face: 'smug' }); V2.talker(louis, t, 0, 'smug', 'idle', 5); }, cam: orbit([PH[0], 4, PH[2] - 3], 12, 6, 1.0, 1.7, 58), overlay: pop('SUMMER', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  [5, 8, 11].forEach((w, i) => S(tw(2, w), party({ set(lt, u, t) { partyPals(t); const c = pals[i * 2]; pose(c, { pos: [PH[0] - 2 + i * 2, 0.1, PH[2] + 3], rot: 0, face: 'grin' }); V2.talker(c, t, K.chat(t, i), 'smug', 'point', i); }, cam: headCam(pals[i * 2], 3.8, 0.4 * (i - 1), 0, 42), overlay: i === 2 ? K.card(['"Are you mad', 'at Louis?"'], '#ffffff', '#1b1b1b', 0.24, 520) : pop(['MAD?', 'AT LOUIS?', ''][i], 0.5, 0.2, 0, 0.8, '#ffffff') })));
  // L3 why would I be mad at Louis?
  K.talk(tw(3), tw(4), { expr: 'happy', gest: 'shrug', every: 1.0, overlay: pop('???', 0.5, 0.2, 0.06, 0.9, '#ffffff') });
  // L4 best friend told me the truth
  S(tw(4), day({ set(lt, u, t) { pose(bestie, { pos: H(1.6, 0), rot: -1.3, face: 'serious' }); V2.talker(bestie, t, 0, 'serious', 'idle', 4); pose(hero, { pos: H(-1.6, 0.4), rot: 1.4, face: 'smile' }); V2.talker(hero, t, 0, 'smile', 'idle', 5); }, cam: cam(H(0.5, 10).map((v, k) => k === 1 ? 4.6 : v), H(0.3, 9).map((v, k) => k === 1 ? 4.6 : v), H(0, 0).map((v, k) => k === 1 ? 4 : v), 52), overlay: pop('4 MONTHS LATER', 0.5, 0.18, -0.06, 0.7, '#ffffff') }));
  S(tw(4, 6), day({ set(lt, u, t) { pose(bestie, { pos: H(1.6, 0), rot: -1.3, face: 'serious' }); V2.talker(bestie, t, K.chat(t, 4), 'serious', 'both', 4); }, cam: headCam(bestie, 3.8, 0.4, 0, 42), overlay: pop('THE TRUTH', 0.5, 0.2, 0.06, 0.8, '#ff5a5a') }));
  // L5 she cheated — with Louis — my friend
  const reveal = (t) => { pose(girl, { pos: H(-1.2, 0), rot: 0.2, face: 'grin' }); V2.talker(girl, t, 0, 'happy', 'idle', 6); pose(louis, { pos: H(1.2, 0), rot: -0.2, face: 'smug' }); V2.talker(louis, t, 0, 'smug', 'idle', 7); girl.armR.rotation.z = 0.5; louis.armL.rotation.z = -0.5; };
  S(tw(5), day({ light: 'partyK', set(lt, u, t) { reveal(t); }, cam: cam(H(0, 12).map((v, k) => k === 1 ? 4 : v), H(0, 9).map((v, k) => k === 1 ? 4 : v), H(0, 0).map((v, k) => k === 1 ? 3.8 : v), 50), overlay: K.redPulse }));
  S(tw(5, 5), day({ light: 'partyK', set(lt, u, t) { reveal(t); }, cam: headCam(louis, 3.6, 0.2, 0, 40), overlay: K.all(K.redPulse, pop('LOUIS', 0.5, 0.2, -0.06, 1.0, '#e8c547')) }));
  S(tw(5, 7), { light: 'studio', center: K.ST, span: 20, fog: [40, 200], set(lt, u, t) { K.maxSeat(t, 'shock', 'idle', 3); }, cam: faceCam(hero, 3.0, 0, 38, 0.3), shake: 0.1, overlay: K.all(K.flash(0, 0.2), pop('MY FRIEND', 0.5, 0.2, 0.06, 0.9, '#ff5a5a')) });
  // L6 everybody knew
  S(tw(6), party({ set(lt, u, t) { partyPals(t, true); }, cam: u => ({ p: [PH[0] + mix(-8, 4, u), 5, PH[2] + 7], l: [PH[0] - 3, 4, PH[2] - 3], fov: 56 }), overlay: pop('EVERYBODY KNEW', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(6, 3), party({ set(lt, u, t) { partyPals(t, true); }, cam: headCam(pals[1], 3.6, 0.3, 0, 40), overlay: pop('*whistle*', 0.5, 0.2, 0.06, 0.7, '#ffffff') }));
  // L7 four years later, bar, kebab, back to the door
  S(tw(7), bar({ set(lt, u, t) { barMax(t); barFriend(t, 'grin', K.chat(t, 2)); }, cam: orbit([BR[0], 4, BR[2] - 2], 12, 6, 1.2, 1.9, 56), overlay: pop('4 YEARS LATER', 0.5, 0.18, -0.06, 0.7, '#ffd166') }));
  S(tw(7, 7), bar({ set(lt, u, t) { barMax(t); barFriend(t); hero.head.rotation.x = 0.2; }, cam: () => { const k = kebab.position; return { p: [k.x - 2.6, k.y + 1.6, k.z + 1.8], l: [k.x, k.y, k.z], fov: 46 }; }, overlay: pop('KEBAB', 0.5, 0.2, 0.06, 0.9, '#e9c46a') }));
  S(tw(7, 10), bar({ set(lt, u, t) { barMax(t); barFriend(t); }, cam: () => ({ p: [stool(2)[0] + 1, 5.5, BR[2] + 9], l: [stool(2)[0], 4.6, BR[2] - 1.2], fov: 48 }), overlay: pop('DOOR', 0.5, 0.2, -0.06, 0.8, '#2a9d8f') }));
  // L8 friend: Antoine is coming
  S(tw(8), bar({ set(lt, u, t) { barMax(t); barFriend(t, 'grin', mouthAt(t), 'happy'); }, cam: headCam(bestie, 4.2, 0.4, 0, 44), overlay: K.card(['"Antoine is coming!"'], '#ffffff', '#1b1b1b', 0.24, 600) }));
  // L9 his face changes, he looks behind me
  S(tw(9), bar({ set(lt, u, t) { barMax(t); barFriend(t, 'shock', 0, lt > 0.3 ? 'shock' : 'happy'); }, cam: headCam(bestie, 3.2, 0, 0, 38), overlay: K.vignette('rgba(0,0,0,0.5)') }));
  S(tw(9, 4), bar({ set(lt, u, t) { barMax(t); barFriend(t, 'shock', 0, 'shock'); bestie.head.rotation.x = -0.15; pose(louis, { pos: [stool(2)[0], 0.1, BR[2] + mix(8, 2.6, u)], rot: Math.PI, face: 'grin', walk: 1.2, t }); }, cam: () => ({ p: [stool(2)[0] + 0.4, 5.0, BR[2] - 5.4], l: [stool(2)[0], 4.6, BR[2] + 4], fov: 46 }), overlay: K.redPulse }));
  // L10 turn around — it's Louis, hand out, smiling
  const louisHand = (t, face = 'grin', expr = 'happy', lvl = 0) => { pose(louis, { pos: [stool(2)[0], 0.1, BR[2] + 2.4], rot: Math.PI, face }); V2.talker(louis, t, lvl, expr, 'idle', 8); louis.armR.rotation.x = -1.4; };
  S(tw(10), bar({ set(lt, u, t) { barMax(t, 'smile', 0, 'smile', easeOut(clamp(lt / 0.4))); louisHand(t); }, cam: () => ({ p: [stool(2)[0] - 4.5, 5.2, BR[2] + 1.2], l: [stool(2)[0], 4.4, BR[2] + 0.8], fov: 54 }), overlay: K.speed }));
  S(tw(10, 3), bar({ set(lt, u, t) { barMax(t, 'shock', 0, 'shock', 1); louisHand(t); }, cam: headCam(louis, 4.2, 0.3, 0, 44), overlay: pop('NOT ANTOINE', 0.5, 0.2, -0.06, 0.75, '#ff5a5a') }));
  S(tw(10, 6), bar({ set(lt, u, t) { barMax(t, 'shock', 0, 'shock', 1); louisHand(t); }, cam: headCam(louis, 3.2, -0.3, 0, 40), overlay: K.all(K.redPulse, pop('LOUIS', 0.5, 0.2, 0.06, 1.0, '#e8c547')) }));
  S(tw(10, 8), bar({ set(lt, u, t) { barMax(t, 'shock', 0, 'shock', 1); louisHand(t); }, cam: () => { const p = wpos(louis.armR, [0, -2.0, 0]); return { p: [p.x + 2, p.y + 0.8, p.z - 2.2], l: [p.x, p.y, p.z], fov: 42 }; }, overlay: pop('HAND OUT', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  // L11 half a second to think (time freeze)
  S(tw(11), bar({ set(lt, u, t) { barMax(tw(11), 'serious', 0, 'serious', 1); louisHand(tw(11)); }, cam: u => ({ p: [stool(2)[0] + Math.cos(u * 1.5) * 8.5, 6.5, BR[2] + 1.2 + Math.sin(u * 1.5) * 8.5], l: [stool(2)[0], 4.2, BR[2] + 0.6], fov: 52 }), overlay: K.all(K.tint('rgba(120,140,200,0.3)'), pop('0.5 SEC', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  // L12 snakes
  S(tw(12), bar({ set(lt, u, t) { barMax(t, 'smug', mouthAt(t), 'smug', 1); louisHand(t); }, cam: headCam(hero, 3.6, -0.3, 0, 40) }));
  S(tw(12, 6), bar({ set(lt, u, t) { barMax(t, 'smug', mouthAt(t), 'smug', 1); louisHand(t, 'shock', 'shock'); snake.visible = true; snake.position.set(stool(2)[0] + 1.6, 0.1, BR[2] + 2.2); snake.rotation.y = t * 1.5; snake.scale.setScalar(easeOut(clamp(lt / 0.3))); }, cam: () => ({ p: [stool(2)[0] + 6.5, 4.8, BR[2] + 4.5], l: [stool(2)[0] + 0.6, 3.4, BR[2] + 2.2], fov: 52 }), overlay: pop('SNAKES', 0.5, 0.2, -0.06, 1.0, '#5cb85c') }));
  // L13 face crumbled, bro I can explain
  S(tw(13), bar({ set(lt, u, t) { barMax(t, 'smug', 0, 'smug', 1); louisHand(t, 'sad', 'worried'); louis.armR.rotation.x = -1.4 * (1 - clamp(lt / 0.5)); louis.head.rotation.x = 0.2; louis.root.position.y -= clamp(lt / 1) * 0.3; }, cam: headCam(louis, 3.0, 0, 0, 38), overlay: pop('CRUMBLED', 0.5, 0.2, 0.06, 0.8, '#9aa0c0') }));
  S(tw(13, 3), bar({ set(lt, u, t) { barMax(t, 'smug', 0, 'smug', 1); louisHand(t, 'sad', 'worried', mouthAt(t)); louis.armR.rotation.x = -1.0; louis.armL.rotation.x = -1.0; }, cam: headCam(louis, 4.0, 0.4, 0, 42), overlay: K.card(['"Bro, I can explain..."'], '#ffffff', '#1b1b1b', 0.24, 620) }));
  // L14 not interested, eating my kebab
  S(tw(14), bar({ set(lt, u, t) { barMax(t, 'smug', mouthAt(t), 'smug', 0); louisHand(t, 'sad', 'worried'); louis.armR.rotation.x = 0; }, cam: headCam(hero, 4.0, 0.6, 0, 44), overlay: pop('NOT INTERESTED', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(14, 2), bar({ set(lt, u, t) { barMax(t, 'smug', 0, 'happy', 0); hero.armR.rotation.x = -2.2; kebab.position.copy(wpos(hero.armR, [0, -2.1, 0.5])); hero.head.rotation.x = 0.1; }, cam: () => ({ p: [stool(2)[0] + 0.6, 5.2, BR[2] - 5.6], l: [stool(2)[0], 4.8, BR[2] - 1.2], fov: 40 }), overlay: pop('*CHOMP*', 0.5, 0.25, 0.06, 0.9, '#e9c46a') }));
  // L15 he walked to the end of the bar and sat down, alone
  S(tw(15), bar({ set(lt, u, t) { barMax(t, 'smug', 0, 'smug', 0); pose(louis, { pos: [mix(stool(2)[0], stool(4)[0] + 2, u), 0.1, BR[2] + mix(2.4, -1.2, u)], rot: Math.PI / 2 + 0.3, face: 'sad', walk: 1.2, t }); }, cam: cam([BR[0] - 6, 5, BR[2] + 8], [BR[0] - 5.5, 5, BR[2] + 7.5], [BR[0] + 3, 3.6, BR[2]], 54) }));
  S(tw(15, 9), bar({ light: 'interro' in PRESETS ? 'interro' : 'warmK', set(lt, u, t) { pose(louis, { pos: [stool(4)[0] + 2, 0.1, BR[2] - 1.2], rot: Math.PI, face: 'sad', sit: true }); louis.root.position.y += 0.15; louis.head.rotation.x = 0.35; }, cam: u => ({ p: [stool(4)[0] + 2 + mix(5, 7, u), 6, BR[2] + mix(5, 7, u)], l: [stool(4)[0] + 2, 4, BR[2] - 1.2], fov: 50 }), overlay: K.all(K.vignette('rgba(0,0,0,0.65)'), pop('ALONE', 0.5, 0.2, -0.06, 0.9, '#9aa0c0')) }));
  // L16 reunion next week
  S(tw(16), { light: 'dayK', center: RU, span: 50, fog: [80, 400], set(lt, u, t) { pals.forEach((c, i) => { pose(c, { pos: [RU[0] - 8 + i * 3, 0.1, RU[2] + 4 + (i % 2) * 2], rot: 0, face: 'grin', wave: i % 2 === 0, t: t + i }); }); }, cam: cam([RU[0], 6, RU[2] + 34], [RU[0], 7, RU[2] + 28], [RU[0], 8, RU[2] - 6], 56), overlay: pop('NEXT WEEK', 0.5, 0.18, -0.06, 0.8, '#ff4d8d') });
  S(tw(16, 7), { light: 'dayK', center: RU, span: 50, fog: [80, 400], set(lt, u, t) { pose(louis, { pos: [RU[0], 0.1, RU[2] + 6], rot: 0, face: 'smug' }); V2.talker(louis, t, 0, 'smug', 'idle', 9); }, cam: headCam(louis, 4.2, 0.3, 0, 44), overlay: K.all(K.tint('rgba(0,0,0,0.35)'), pop('?', 0.5, 0.2, 0, 1.4, '#ffffff')) });
  // L17 CTA
  K.studioShot(tw(17), { expr: 'smug', gest: 'point', cam: faceCam(hero, 4.2, 0, 48, 0.9), overlay: K.follow(0.05) });

  return K.finalize(['dated', 'girl', 'exes', 'cheated', 'scared', 'patient', 'three', 'months', 'dumped', 'summer', 'party', 'mad', 'louis', 'truth', 'friend', 'everybody', 'knew', 'nobody', 'years', 'bar', 'kebab', 'door', 'antoine', 'coming', 'face', 'behind', 'hand', 'smiling', 'half', 'second', 'snakes', 'crumbled', 'explain', 'interested', 'alone', 'reunion', 'there', 'follow', 'happens'], () => keep.forEach(o => (o.visible = true)));
}
