// Storytime #2 — "Axel and the seven thumbs down". Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all, popAt } = K;
  const keep = [];
  // characters
  const axel = V2.makeChar2({ skin: '#ffdbac', shirt: '#e63946', jacket: '#1b1b1b', sleeves: 'long', pants: '#3d405b', hair: 'short', hairColor: '#c0702a', cap: '#e63946', shoes: '#ffffff', sole: '#e63946', face: 'smug' }); prop(axel.root);
  const bff = V2.makeChar2({ skin: '#c68a5a', shirt: '#c77dff', pants: '#2b2d42', hair: 'long', hairColor: '#1b1b1b', shoes: '#ffffff', sole: '#c77dff', face: 'frown' }); prop(bff.root);
  const crew = K.extras(3, 2, 'grin');
  const teens = K.extras(9, 5, 'grin');
  const cup = (col) => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.8, 12), M(col, { roughness: 0.3 }), 0, 0, 0, g); return g; };
  const oj = cup('#ff9f1c'), redCups = [0, 1, 2, 3].map(() => cup('#e63946'));
  const hold = (c, g, side = 'R') => { g.visible = true; g.position.copy(wpos(c['arm' + side], [0, -2.1, 0.35])); };
  // ================================================================= PARTY HOUSE (600,-600)
  const PH = [600, 0, -600];
  L.interior(PH[0], PH[2], 26, 20, 9, { doors: false });
  const disco = prop(new THREE.Group()); { const g = new THREE.Group(); g.position.set(...PH); scene.add(g); mesh(rb(6, 2.6, 2.4, 0.1), M('#1b1b1b'), 6, 1.3, -6, g); for (const x of [4, 8]) mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 18), M('#555'), x, 2.7, -6, g); mesh(new THREE.SphereGeometry(1.1, 16, 12), new THREE.MeshStandardMaterial({ color: '#dddddd', metalness: 0.9, roughness: 0.15 }), 0, 7.4, 0, g); for (let i = 0; i < 6; i++) { const gl = glow(['#ff4dd2', '#4cc9f0', '#ffd166'][i % 3], 9, 0.35); gl.position.set(-9 + i * 3.6, 6.5, -8); g.add(gl); } mesh(rb(5, 2.6, 2.4, 0.1), M('#6b4226'), -7, 1.3, 4, g); for (let i = 0; i < 8; i++) mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.7, 10), M(i % 2 ? '#e63946' : '#ff9f1c'), -9 + i * 0.6, 2.95, 4, g); }
  const dancers = (t, list = teens) => list.forEach((c, i) => { pose(c, { pos: [PH[0] - 8 + (i % 3) * 3.4 + Math.sin(t + i) * 0.5, 0.1, PH[2] - 8 + Math.floor(i / 3) * 2.6], rot: Math.sin(t * 2 + i) * 0.8, face: 'grin', cheer: i % 2 ? 2 : 0, t: t + i * 0.3 }); c.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.4; c.body.rotation.z = Math.sin(t * 7 + i) * 0.15; });
  // ================================================================= GAMING ROOM (-600,-600)
  const GR = [-600, 0, -600];
  L.interior(GR[0], GR[2], 20, 16, 8, { doors: false, windows: false, lamps: [[0, 0]] });
  const gScreens = []; { const g = new THREE.Group(); g.position.set(...GR); scene.add(g); for (let i = 0; i < 4; i++) { const x = -6 + i * 4; mesh(rb(3.4, 0.25, 1.6, 0.06), M('#2b2b2b'), x, 2.6, -3, g); const s = mesh(rb(2.6, 1.5, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#4cc9f0', emissiveIntensity: 1 }), x, 3.7, -3.6, g); gScreens.push(s); } }
  const gamers = [axel, ...crew];
  const gaming = (t, face = 'grin') => gamers.forEach((c, i) => { pose(c, { pos: [GR[0] - 6 + i * 4, 0.1, GR[2] - 1.2], rot: Math.PI, face, sit: true }); c.root.position.y -= 0.4; c.armL.rotation.x = -1.3 + Math.sin(t * 25 + i) * 0.15; c.armR.rotation.x = -1.3 + Math.cos(t * 30 + i) * 0.2; c.root.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.15; });
  // ================================================================= BIRTHDAY BAR (1200,0,600)
  const BR = [1200, 0, 600];
  { const fl = mesh(new THREE.PlaneGeometry(80, 80), M('#3a2a22'), BR[0], 0, BR[2]); fl.rotation.x = -Math.PI / 2; scene.add(fl); }
  L.interior(BR[0], BR[2], 26, 20, 9, { doors: false, windows: false });
  { const g = new THREE.Group(); g.position.set(...BR); scene.add(g); mesh(rb(14, 3.2, 2.2, 0.12), M('#5a3a1a'), 0, 1.6, -4, g); mesh(rb(14.6, 0.3, 2.8, 0.1), M('#2b1a10'), 0, 3.3, -4, g); for (let i = 0; i < 12; i++) mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.2, 10), M(['#2a9d8f', '#e9c46a', '#e76f51', '#264653'][i % 4], { roughness: 0.2 }), -6 + i * 1.1, 5.6, -8.6, g); mesh(new THREE.BoxGeometry(14, 0.2, 0.8), M('#5a3a1a'), 0, 5.0, -8.6, g); for (let i = 0; i < 5; i++) { mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.25, 14), M('#e63946'), -5 + i * 2.5, 2.3, -1.8, g); mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8), M('#999'), -5 + i * 2.5, 1.1, -1.8, g); } const hb = L.board(10, 1.6, (c, w, h) => { c.fillStyle = '#ff4d8d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HAPPY BIRTHDAY', w / 2, h / 2 + 6); }); g.add(hb); hb.position.set(0, 7.6, -8.6); keep.push(hb); for (let i = 0; i < 10; i++) { const b = mesh(new THREE.SphereGeometry(0.6, 12, 10), M(['#ff4d8d', '#4cc9f0', '#ffd166', '#7dd87d'][i % 4], { roughness: 0.3 }), -10 + i * 2.2, 7.6 + Math.sin(i) * 0.4, -6 + (i % 2) * 2, g); } }
  const stool = (i) => [BR[0] - 5 + i * 2.5, 0.1, BR[2] - 1.2];
  const barSit = (c, i, face) => { pose(c, { pos: stool(i), rot: Math.PI, face, sit: true }); c.root.position.y += 0.15; };
  const guests = K.extras(6, 11, 'grin');
  const barCrowd = (t, fast = 1) => guests.forEach((c, i) => { const a = t * 0.4 * fast + i; pose(c, { pos: [BR[0] + 7 + (i % 2) * 3 + Math.sin(a) * 1.2, 0.1, BR[2] - 1 + Math.floor(i / 2) * 3], rot: Math.sin(a) * 2, face: 'grin', walk: fast > 1 ? 3 : 0.8, t: t * fast + i }); V2.talker(c, t, K.chat(t, i), 'happy', 'explain', i); });
  // ================================================================= street (town, day) for the best-friend talk
  const SQ = [0, 0, -40];

  // overlays
  const dislikes = (n0, n1, k0 = 0, dur = 1.0) => (ctx, lt, W, H, SC) => { const n = Math.round(mix(n0, n1, clamp((lt - k0) / dur))); ctx.save(); ctx.translate(W / 2, H * 0.24); const w = 560 * SC, h = 150 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 10 * SC, w, h, 40 * SC); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40 * SC); ctx.fill(); ctx.lineWidth = 8 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = n > 0 ? '#e63946' : '#1b1b1b'; ctx.font = `700 ${80 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`DISLIKES: ${n}`, 0, 6 * SC); ctx.restore(); };
  const subs = (ctx, lt, W, H, SC) => { const n = Math.round(Math.pow(clamp(lt / 2.6), 2) * 1000000); ctx.save(); ctx.translate(W / 2, H * 0.22); ctx.font = `700 ${110 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22 * SC; ctx.strokeStyle = '#1b1b1b'; const s = n.toLocaleString('en-US'); ctx.strokeText(s, 0, 0); ctx.fillStyle = '#e8ff3a'; ctx.fillText(s, 0, 0); ctx.font = `700 ${50 * SC}px Fredoka`; ctx.lineWidth = 14 * SC; ctx.strokeText('subscribers', 0, 80 * SC); ctx.fillStyle = '#fff'; ctx.fillText('subscribers', 0, 80 * SC); ctx.restore(); };
  const confetti = L.burst(90, '#ffd166', 0.18, 8, 12, 10, 2.0, true);

  const party = (o) => ({ light: 'partyK', center: PH, span: 22, fog: [40, 220], ...o });
  const bar = (o) => ({ light: 'warmK', center: BR, span: 22, fog: [40, 220], ...o });
  // L0-1
  K.talk(0, tw(0, 6), { expr: 'smile', gest: 'explain' });
  S(tw(0, 6), party({ set(lt, u, t) { dancers(t); pose(axel, { pos: [PH[0] + 2, 0.1, PH[2] + 3], rot: 0.3, face: 'smug' }); V2.talker(axel, t, 0, 'smug', 'shrug', 1); hold(axel, redCups[0]); }, cam: headCam(axel, 6, 0.8, 0.2, 48), overlay: pop('AXEL', 0.5, 0.2, -0.06, 1.0, '#e63946') }));
  K.talk(tw(1), tw(2), { expr: (t) => t < tw(1, 6) ? 'serious' : 'smug', gest: (t) => t < tw(1, 3) ? 'count' : 'shrug', every: 1.0 });
  // L2 party: OJ vs everything
  S(tw(2), party({ set(lt, u, t) { dancers(t); pose(hero, { pos: [PH[0] - 6, 0.1, PH[2] + 4], rot: 0.5, face: 'smile' }); V2.talker(hero, t, 0, 'smile', 'idle', 2); hold(hero, oj); hero.armR.rotation.x = -1.3; }, cam: orbit([PH[0] - 4, 4, PH[2] + 2], 11, 6, 1.1, 1.6, 58), overlay: pop('PARTY', 0.5, 0.18, -0.06, 0.9, '#ff4dd2') }));
  S(tw(2, 6), party({ set(lt, u, t) { dancers(t); pose(hero, { pos: [PH[0] - 6, 0.1, PH[2] + 4], rot: 0.5, face: 'smile' }); V2.talker(hero, t, 0, 'smile', 'idle', 2); hold(hero, oj); hero.armR.rotation.x = -1.6 - Math.max(0, Math.sin(t * 3)) * 0.6; }, cam: headCam(hero, 4.6, 0.6, -0.4, 44), overlay: pop('orange juice', 0.5, 0.22, 0.06, 0.6, '#ff9f1c') }));
  S(tw(2, 8), party({ set(lt, u, t) { dancers(t); [axel, ...crew].forEach((c, i) => { pose(c, { pos: [PH[0] + 3 + i * 2, 0.1, PH[2] + 4 - (i % 2)], rot: -0.3, face: 'grin' }); V2.talker(c, t, 0.8, 'happy', 'idle', i); c.armR.rotation.x = -2.4 + Math.sin(t * 8 + i) * 0.3; hold(c, redCups[i]); c.root.position.y += Math.abs(Math.sin(t * 8 + i)) * 0.5; }); }, cam: cam([PH[0] + 2, 4.5, PH[2] + 13], [PH[0] + 3, 4.8, PH[2] + 12], [PH[0] + 5, 4, PH[2] + 4], 56), overlay: pop('EVERYTHING', 0.5, 0.2, 0.06, 0.8, '#e63946') }));
  // L3 jokes all night
  const mock = (t) => { [axel, ...crew].forEach((c, i) => { pose(c, { pos: [PH[0] + 2 + i * 2, 0.1, PH[2] + 3 - (i % 2)], rot: -0.9, face: 'grin' }); V2.talker(c, t, i === 0 ? mouthAt(t) * 0 + K.chat(t, 0) : 0.9, 'happy', i === 0 ? 'point' : 'idle', i); if (i) { c.body.rotation.x = -0.25 + Math.sin(t * 14 + i) * 0.1; c.armL.rotation.x = -1.6; } }); };
  S(tw(3), party({ set(lt, u, t) { dancers(t); mock(t); pose(hero, { pos: [PH[0] - 4, 0.1, PH[2] + 6], rot: 1.0, face: 'worried' }); hold(hero, oj); }, cam: cam([PH[0] - 7, 5, PH[2] + 10], [PH[0] - 6.5, 5, PH[2] + 9.5], [PH[0] + 2, 4, PH[2] + 3], 54) }));
  S(tw(3, 5), party({ set(lt, u, t) { dancers(t); mock(t); }, cam: headCam(axel, 4.4, 0.6, 0, 44), overlay: K.card(['"Where\'s your camera,', 'vlog boy?"'], '#ffffff', '#1b1b1b', 0.25, 680) }));
  S(tw(3, 8), party({ set(lt, u, t) { dancers(t); mock(t); pose(hero, { pos: [PH[0] - 4, 0.1, PH[2] + 6], rot: 1.0, face: 'sad' }); V2.talker(hero, t, 0, 'worried', 'idle', 3); hold(hero, oj); }, cam: headCam(hero, 4.0, -0.4, 0, 42), overlay: pop('HA HA HA', 0.5, 0.2, -0.1, 0.8, '#ffffff') }));
  // L4 best friend next day
  const street = (o) => ({ light: 'dayK', center: SQ, span: 40, fog: [80, 400], ...o });
  S(tw(4), street({ set(lt, u, t) { pose(bff, { pos: [SQ[0] + 1.6, 0.1, SQ[2]], rot: -1.3, face: 'frown' }); V2.talker(bff, t, K.chat(t, 4), 'serious', 'both', 4); pose(hero, { pos: [SQ[0] - 1.6, 0.1, SQ[2] + 0.4], rot: 1.4, face: 'smile' }); V2.talker(hero, t, 0, 'smile', 'idle', 5); }, cam: cam([SQ[0] + 0.5, 4.6, SQ[2] + 10], [SQ[0] + 0.3, 4.6, SQ[2] + 9], [SQ[0], 4, SQ[2]], 52), overlay: pop('NEXT DAY', 0.5, 0.18, -0.06, 0.7, '#ffffff') }));
  S(tw(4, 6), street({ set(lt, u, t) { pose(bff, { pos: [SQ[0] + 1.6, 0.1, SQ[2]], rot: -1.3, face: 'frown' }); V2.talker(bff, t, K.chat(t, 4), 'serious', 'explain', 4); }, cam: headCam(bff, 4.4, 0.5, 0, 44) }));
  S(tw(4, 9), party({ set(lt, u, t) { dancers(t); mock(t * 1.4); }, cam: cam([PH[0] + 4, 5, PH[2] + 11], [PH[0] + 4, 5, PH[2] + 9], [PH[0] + 4, 4, PH[2] + 3], 56), overlay: K.all(K.tint('rgba(255,180,80,0.18)'), pop('30 MIN', 0.5, 0.2, -0.06, 0.9, '#ff5a5a')) }));
  S(tw(4, 15), street({ set(lt, u, t) { pose(hero, { pos: [SQ[0] - 1.6, 0.1, SQ[2] + 0.4], rot: 1.4, face: 'sad' }); V2.talker(hero, t, 0, 'worried', 'idle', 5); hero.head.rotation.x = 0.25; }, cam: headCam(hero, 4.0, -0.5, 0, 42) }));
  // L5 posted a new video -> 7 dislikes
  const monCam = K.monCam;
  K.studioShot(tw(5), { expr: 'happy', gest: 'explain', cam: monCam, overlay: K.card(['UPLOADING...', 'MAX AND THE OLYMPICS'], '#ffffff', '#1b1b1b', 0.3) });
  K.studioShot(tw(5, 6), { expr: 'shock', gest: 'idle', cam: faceCam(hero, 3.4, 0, 40, 0.3), overlay: dislikes(0, 7, 0.1, 1.0), shake: 0.05 });
  // L6 never had one
  K.talk(tw(6), tw(7), { expr: 'worried', gest: 'both', every: 1.0, overlay: K.redPulse });
  // L7 a friend confessed; gaming crew
  S(tw(7), street({ set(lt, u, t) { const f = crew[0]; pose(f, { pos: [SQ[0] + 1.6, 0.1, SQ[2]], rot: -1.3, face: 'sad' }); V2.talker(f, t, K.chat(t, 6), 'worried', 'both', 6); f.head.rotation.x = 0.2; }, cam: headCam(crew[0], 4.4, 0.5, 0, 44), overlay: pop('CONFESSION', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(7, 5), { light: 'partyK', center: GR, span: 20, fog: [30, 200], set(lt, u, t) { gaming(t); gScreens.forEach((s, i) => (s.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 10 + i))); }, cam: cam([GR[0], 6.5, GR[2] + 7], [GR[0], 6, GR[2] + 5.5], [GR[0], 3.5, GR[2] - 2], 58), overlay: pop('GAMING CREW', 0.5, 0.2, -0.06, 0.8, '#4cc9f0') });
  S(tw(7, 10), { light: 'partyK', center: GR, span: 20, fog: [30, 200], set(lt, u, t) { gaming(t, 'smug'); }, cam: () => ({ p: [GR[0] - 6, 6.0, GR[2] - 6.5], l: [GR[0] - 6, 4.0, GR[2] - 1.2], fov: 42 }), overlay: K.all(pop('CLICK', 0.3, 0.2, -0.2, 0.7, '#e63946'), (ctx, lt, W, H, SC) => pop('CLICK', 0.7, 0.3, 0.2, 0.7, '#e63946')(ctx, lt - 0.3, W, H, SC), (ctx, lt, W, H, SC) => pop('CLICK', 0.45, 0.4, -0.1, 0.7, '#e63946')(ctx, lt - 0.6, W, H, SC)) });
  // L8 three years later — level up
  K.talk(tw(8), tw(8, 3), { expr: 'smile', gest: 'count' });
  K.studioShot(tw(8, 3), { expr: 'happy', gest: 'both', cam: faceCam(hero, 6.5, 0.5, 56, 1.8), overlay: K.all(pop('BETTER', 0.5, 0.36, 0.06, 0.7, '#7dffb0')) });
  K.studioShot(tw(8, 7), { expr: 'happy', gest: 'flash', fx: (lt, u, t) => confetti.update(lt, [K.ST[0], 9, K.ST[2] + 1]), cam: faceCam(hero, 4.6, -0.6, 50, 0.8), overlay: subs });
  // L9 birthday party, guess who
  S(tw(9), bar({ set(lt, u, t) { barCrowd(t); barSit(hero, 2, 'smile'); V2.talker(hero, t, 0, 'smile', 'idle', 7); hold(hero, oj); hero.armR.rotation.x = -1.4; }, cam: orbit([BR[0], 4, BR[2] - 1], 12, 6.5, 1.2, 1.9, 56), overlay: pop('3 YEARS LATER', 0.5, 0.18, -0.06, 0.7, '#ffd166') }));
  S(tw(9, 5), bar({ set(lt, u, t) { barCrowd(t); barSit(hero, 2, 'smile'); hold(hero, oj); const k = clamp(lt / 0.8); pose(axel, { pos: [mix(BR[0] + 8, stool(3)[0], k), 0.1, BR[2] - 1.2 + (1 - k) * 4], rot: k < 1 ? -1.2 : Math.PI, face: 'grin', walk: k < 1 ? 1.8 : 0, sit: k >= 1, t }); }, cam: cam([BR[0] - 4, 5, BR[2] + 8], [BR[0] - 3.5, 5, BR[2] + 7.5], [BR[0] + 1, 3.5, BR[2] - 1], 54), overlay: K.redPulse }));
  // L10 Bro love your videos
  const barPair = (t, axFace = 'grin', axExpr = 'happy', axLvl = null, heroLvl = 0, heroExpr = 'smile') => { barCrowd(t); barSit(hero, 2, 'smile'); hold(hero, oj); barSit(axel, 3, axFace); hero.root.rotation.y = Math.PI - 1.0; axel.root.rotation.y = Math.PI + 1.0; V2.talker(axel, t, axLvl == null ? K.chat(t, 3) : axLvl, axExpr, 'both', 8); V2.talker(hero, t, heroLvl, heroExpr, 'idle', 9); };
  S(tw(10), bar({ set(lt, u, t) { barPair(t); axel.armR.rotation.x = -1.6; axel.armR.rotation.z = 0.4; }, cam: headCam(axel, 4.6, 0.4, 0, 44), overlay: pop('BRO!', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(10, 1), bar({ set(lt, u, t) { barPair(t); }, cam: () => ({ p: [BR[0] - 0.2, 5.8, BR[2] - 7.5], l: [BR[0] + 0.6, 3.8, BR[2] - 1.2], fov: 50 }), overlay: pop('HUGE FAN', 0.5, 0.2, 0.06, 0.8, '#ffd166') }));
  // L11 smiled... still clicking thumbs down?
  S(tw(11), bar({ set(lt, u, t) { barPair(t, 'grin', 'happy', 0, 0, 'happy'); }, cam: () => ({ p: [stool(2)[0] + 0.6, 5.4, BR[2] - 6.6], l: [stool(2)[0], 4.6, BR[2] - 1.2], fov: 40 }) }));
  S(tw(11, 5), bar({ set(lt, u, t) { barPair(t, 'grin', 'happy', 0, mouthAt(t), 'smug'); }, cam: () => ({ p: [stool(2)[0] + 1.4, 5.2, BR[2] - 5.8], l: [stool(2)[0], 4.8, BR[2] - 1.2], fov: 36 }), overlay: K.card(['"So... still clicking', 'thumbs down?"'], '#ffffff', '#e63946', 0.24, 700) }));
  // L12 face melted
  S(tw(12), bar({ set(lt, u, t) { barPair(t, 'shock', lt > 0.5 ? 'scared' : 'shock', 0); axel.head.rotation.x = clamp(lt / 1) * 0.3; axel.root.position.y -= clamp(lt / 1.2) * 0.4; }, cam: headCam(axel, 3.2, 0.2, 0, 40), overlay: K.all(K.flash(0, 0.15), pop('MELTED', 0.5, 0.2, -0.06, 0.8, '#ff9f1c')) }));
  // L13 no no that's not what — Max already gone
  S(tw(13), bar({ set(lt, u, t) { barCrowd(t); barSit(axel, 3, 'shock'); axel.root.rotation.y = Math.PI + 1.0; V2.talker(axel, t, mouthAt(t), 'worried', 'both', 10); pose(hero, { pos: [BR[0] - mix(1, 8, u), 0.1, BR[2] + mix(0, 5, u)], rot: -2.2, face: 'smug', walk: 1.6, t }); }, cam: headCam(axel, 5, 1.0, 0, 46) }));
  S(tw(14), bar({ set(lt, u, t) { barCrowd(t); barSit(axel, 3, 'sad'); pose(hero, { pos: [BR[0] - 6 - u * 2, 0.1, BR[2] + 6 + u * 2], rot: -0.4, face: 'smug', walk: 1.3, t }); }, cam: cam([BR[0] - 8, 4.8, BR[2] + 15], [BR[0] - 8.5, 4.8, BR[2] + 14], [BR[0] - 7, 4.2, BR[2] + 6], 50), overlay: pop('GONE', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  // L15 alone at the bar for five minutes (timelapse)
  const clock = (ctx, lt, W, H, SC) => { const s = Math.floor(clamp(lt / 2.2) * 300); const txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; pop(txt, 0.5, 0.2, 0, 1.0, '#ffffff')(ctx, 0.5, W, H, SC); };
  S(tw(15), bar({ set(lt, u, t) { barCrowd(t * 6, 4); barSit(axel, 3, 'sad'); V2.talker(axel, t, 0, 'worried', 'idle', 11); axel.head.rotation.x = 0.3; }, cam: u => ({ p: [stool(3)[0] + 0.8, 5.6, BR[2] - mix(7.4, 6.4, u)], l: [stool(3)[0], 4.4, BR[2] - 1.2], fov: 46 }), overlay: clock }));
  // L16 didn't yell, didn't fight, walked away (cool walk)
  S(tw(16), party({ light: 'partyK', center: BR, set(lt, u, t) { barCrowd(t); pose(hero, { pos: [BR[0], 0.1, BR[2] + mix(2, 6, u)], rot: 0, face: 'smug', walk: 1.0, t }); }, cam: u => ({ p: [BR[0] + 0.5, 4.2, BR[2] + mix(10, 12, u)], l: [BR[0], 4.0, BR[2] + 4], fov: 46 }), overlay: pop('NO YELLING', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(16, 3), party({ light: 'partyK', center: BR, set(lt, u, t) { barCrowd(t); pose(hero, { pos: [BR[0], 0.1, BR[2] + 6 + u * 2], rot: 0, face: 'smug', walk: 1.0, t }); }, cam: headCam(hero, 4.2, 0.6, 0.2, 44), overlay: pop('NO FIGHTING', 0.5, 0.2, 0.06, 0.7, '#ffffff') }));
  S(tw(16, 6), party({ light: 'partyK', center: BR, set(lt, u, t) { barCrowd(t); pose(hero, { pos: [BR[0] + u * 3, 0.1, BR[2] + 8 + u * 3], rot: 0.6, face: 'smug', walk: 1.0, t }); guests.slice(0, 3).forEach((c, i) => { c.root.rotation.y = 0; c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; }); }, cam: cam([BR[0] - 3, 3.0, BR[2] + 18], [BR[0] - 2, 3.0, BR[2] + 17], [BR[0] + 1, 4.5, BR[2] + 9], 52), overlay: pop('WALKED AWAY', 0.5, 0.2, -0.06, 0.8, '#e8ff3a') }));
  // L17 CTA
  K.studioShot(tw(17), { expr: 'smug', gest: 'point', cam: faceCam(hero, 4.2, 0, 48, 0.9), overlay: K.follow(0.05) });

  return K.finalize(['axel', 'friend', 'enemy', 'party', 'orange', 'juice', 'everything', 'jokes', 'camera', 'thirty', 'laughed', 'posted', 'seven', 'thumbs', 'down', 'never', 'confessed', 'gaming', 'purpose', 'million', 'birthday', 'bar', 'bro', 'fan', 'still', 'melted', 'gone', 'alone', 'five', 'yell', 'fight', 'walked', 'away', 'follow', 'same'], () => keep.forEach(o => (o.visible = true)));
}
