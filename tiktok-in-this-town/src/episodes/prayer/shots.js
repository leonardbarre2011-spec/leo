// Storytime #4 — "the weirdest day: fire, weird people and a prayer circle". Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.holy = { top: '#ffd9a0', bot: '#fff4e0', sun: '#fff0c8', sunI: 2.6, hs: '#fff0d8', hg: '#c8a870', hI: 1.5, fog: '#ffe8c0', elev: 0.9, az: 0.4, night: false, exp: 1.15 };
  const SQ = [0, 0, -40];
  const H = (x, z) => [SQ[0] + x, 0.1, SQ[2] + z];
  // people
  const jordan = V2.makeChar2({ skin: '#8d5524', shirt: '#ffd166', hood: true, jacket: '#ffd166', sleeves: 'long', pants: '#2b2d42', hair: 'curly', hairColor: '#1b1b1b', shoes: '#ffffff', sole: '#ffd166', face: 'smile' }); prop(jordan.root);
  const daniel = V2.makeChar2({ skin: '#ffdbac', shirt: '#bde0fe', sleeves: 'long', pants: '#c8a46a', hair: 'short', hairColor: '#e8c547', shoes: '#6b4226', sole: '#3b2412', face: 'grin' }); prop(daniel.root);
  const ana = V2.makeChar2({ skin: '#f1c27d', shirt: '#ffc8dd', pants: '#ffc8dd', hair: 'long', hairColor: '#6e3c1c', shoes: '#ffffff', sole: '#ffc8dd', face: 'grin' }); prop(ana.root);
  const weird = K.extras(6, 4, 'open');
  const fan = K.extras(1, 12, 'grin')[0];
  // fire trucks
  const trucks = [0, 1, 2].map(() => { const t = L.truck('#e63946'); const s = glow('#ff2a2a', 4, 0.9); s.position.set(0, 7.2, 1); t.add(s); t.siren = s; const b = glow('#2a6fff', 4, 0.9); b.position.set(1, 7.2, 1); t.add(b); t.siren2 = b; return t; });
  const driveTruck = (tr, t, x, z, rot) => { tr.visible = true; tr.position.set(x, 0, z); tr.rotation.y = rot; tr.siren.material.opacity = Math.sin(t * 20) > 0 ? 0.95 : 0.1; tr.siren2.material.opacity = Math.sin(t * 20) > 0 ? 0.1 : 0.95; };
  // burning car
  const CAR = [SQ[0] + 1, 0, SQ[2] - 34];
  { const g = new THREE.Group(); g.position.set(...CAR); scene.add(g); mesh(rb(5, 1.6, 2.6, 0.3), M('#2b2b2b'), 0, 1.3, 0, g); mesh(rb(3, 1.2, 2.4, 0.3), M('#1b1b1b'), -0.3, 2.6, 0, g); for (const [x, z] of [[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]]) { const w = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 14), M('#111'), x, 0.6, z, g); w.rotation.x = Math.PI / 2; } }
  const flames = [0, 1, 2].map(() => L.burst(50, '#ff7a1a', 0.45, 2.5, 7, -2, 1.0, true));
  const flames2 = [0, 1].map(() => L.burst(40, '#ffd23f', 0.3, 2, 6, -2, 0.8, true));
  const smoke = [0, 1, 2].map(() => L.burst(30, '#5a5a5a', 1.4, 2, 6, -1.5, 3.0));
  const fireGlow = prop(glow('#ff8a3a', 18, 0.6)); scene.add(fireGlow);
  const burn = (t) => { flames.forEach((f, i) => f.update((t * 1.0 + i * 0.33) % 1.0, [CAR[0], 2.4, CAR[2]])); flames2.forEach((f, i) => f.update((t * 1.2 + i * 0.4) % 0.8, [CAR[0] + 0.5, 2.6, CAR[2]])); smoke.forEach((s, i) => s.update((t * 0.5 + i * 0.33) % 3.0, [CAR[0], 4, CAR[2]])); fireGlow.visible = true; fireGlow.position.set(CAR[0], 3.5, CAR[2]); fireGlow.material.opacity = 0.5 + 0.2 * Math.sin(t * 13); };
  // weird street behaviors
  const cone = prop(mesh(new THREE.ConeGeometry(0.7, 1.6, 12), M('#ff7a1a'), 0, 0, 0)); scene.add(cone);
  const weirdos = (t) => weird.forEach((c, i) => { const base = H(-10 + i * 4, 6 + (i % 2) * 3); switch (i) {
    case 0: pose(c, { pos: [base[0], 0.1, base[2] - ((t * 2) % 8)], rot: 0, face: 'open', walk: 1.5, t }); break; // walking backwards
    case 1: pose(c, { pos: base, rot: t * 6, face: 'grin', cheer: 3, t }); break; // spinning
    case 2: pose(c, { pos: base, rot: 0.3, face: 'open' }); cone.visible = true; cone.position.copy(wpos(c.head, [0, 1.4, 0])); c.armL.rotation.z = -0.2; break; // cone hat
    case 3: pose(c, { pos: [base[0], 0.1 + Math.abs(Math.sin(t * 6)) * 1.5, base[2]], rot: -0.4, face: 'grin' }); c.legR.rotation.x = -1.2; break; // hopping on one leg
    case 4: pose(c, { pos: base, rot: 1.2, face: 'open', flail: true, t }); break; // flailing
    case 5: pose(c, { pos: [base[0] + Math.sin(t * 2) * 2, 0.1, base[2]], rot: Math.PI / 2 * Math.sign(Math.cos(t * 2)), face: 'smile', walk: 2, t }); c.body.rotation.x = -0.4; break; // leaning walker
  } });
  const day = (o) => ({ light: 'dayK', center: SQ, span: 40, fog: [80, 420], ...o });
  const duo = (t, mx = -1.6, jx = 1.6, rotM = 0.3, rotJ = -0.3, faceM = 'smile', faceJ = 'smile', lvlJ = null) => { pose(hero, { pos: H(mx, 0), rot: rotM, face: faceM }); pose(jordan, { pos: H(jx, 0.2), rot: rotJ, face: faceJ }); V2.talker(jordan, t, lvlJ == null ? K.chat(t, 2) * 0.6 : lvlJ, faceJ === 'smile' ? 'happy' : faceJ, 'explain', 2); };
  const sitDuo = (t, faceM = 'smile', faceJ = 'smile') => { pose(hero, { pos: H(-1.4, 0), rot: 0, face: faceM, sit: true }); hero.root.position.y -= 1.2; pose(jordan, { pos: H(1.4, 0), rot: 0, face: faceJ, sit: true }); jordan.root.position.y -= 1.2; };
  const bench = new THREE.Group(); bench.position.set(...H(0, -0.8)); scene.add(bench); mesh(rb(7, 0.4, 1.6, 0.1), M('#8a5a2b'), 0, 1.15, 0, bench); mesh(rb(7, 1.4, 0.3, 0.1), M('#8a5a2b'), 0, 2.2, -0.7, bench); for (const x of [-3, 3]) mesh(new THREE.BoxGeometry(0.3, 1.1, 1.4), M('#2b2b2b'), x, 0.55, 0, bench);
  const couple = (t, dLvl = null, k = 1) => { pose(daniel, { pos: H(mix(10, 1.8, k), mix(12, 4.2, k)), rot: Math.PI - 0.3, face: 'grin', walk: k < 1 ? 1.4 : 0, t }); V2.talker(daniel, t, dLvl == null ? 0 : dLvl, 'happy', k < 1 ? 'wave' : 'both', 3); pose(ana, { pos: H(mix(11.4, 3.4, k), mix(12.6, 4.8, k)), rot: Math.PI - 0.5, face: 'grin', walk: k < 1 ? 1.4 : 0, t: t + 0.2 }); V2.talker(ana, t, 0, 'happy', 'idle', 4); ana.armL.rotation.z = -0.5; ana.head.rotation.y = 0.5; };
  // the prayer circle
  const circle = (t, peek = false) => { const ppl = [ana, jordan, hero, daniel]; ppl.forEach((c, i) => { const a = i / 4 * Math.PI * 2 + Math.PI / 4; pose(c, { pos: H(Math.cos(a) * 2.2, 2 + Math.sin(a) * 2.2), rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face: 'sleep', sit: true }); c.root.position.y -= 1.9; c.legL.rotation.z = -0.6; c.legR.rotation.z = 0.6; c.armL.rotation.z = -0.9; c.armR.rotation.z = 0.9; c.armL.rotation.x = -0.3; c.armR.rotation.x = -0.3; c.head.rotation.x = 0.25; }); V2.talker(daniel, t, K.chat(t, 7) * 0.7, 'blink', 'idle', 7); daniel.armL.rotation.z = -0.9; daniel.armR.rotation.z = 0.9; if (peek) { V2.talker(hero, t, 0, 'worried', 'idle', 8); hero.armL.rotation.z = -0.9; hero.armR.rotation.z = 0.9; hero.head.rotation.y = Math.sin(t * 3) * 0.5; } };
  const halo = prop(glow('#fff0b0', 16, 0.5)); scene.add(halo);

  // L0
  K.talk(0, tw(0, 3), { expr: 'happy', gest: 'wave' });
  S(tw(0, 3), day({ set(lt, u, t) { duo(t, mix(-1.6, -1.6, u), 1.6, 0.2, -0.2, 'grin', 'smile'); hero.root.position.z += u * 2; jordan.root.position.z += u * 2; pose(hero, { pos: H(-1.6, u * 3), rot: 0, face: 'grin', walk: 1.2, t }); pose(jordan, { pos: H(1.6, u * 3 + 0.2), rot: 0, face: 'smile', walk: 1.2, t: t + 0.3 }); V2.talker(jordan, t, K.chat(t, 2), 'happy', 'explain', 2); }, cam: u => ({ p: H(0.5, 13 + u * 3).map((v, i) => i === 1 ? 4.6 : v), l: H(0, 2 + u * 3).map((v, i) => i === 1 ? 3.8 : v), fov: 52 }), overlay: pop('JORDAN', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  S(tw(0, 11), day({ set(lt, u, t) { pose(hero, { pos: H(-1.6, 3), rot: 0, face: 'grin', walk: 1.2, t }); pose(jordan, { pos: H(1.6, 3.2), rot: 0, face: 'smile', walk: 1.2, t: t + 0.3 }); }, cam: orbit([SQ[0], 4, SQ[2] + 3], 12, 7, 0.9, 1.6, 54), overlay: pop('NORMAL DAY', 0.5, 0.2, 0.06, 0.7, '#7dffb0') }));
  // L1 fire trucks 1, 2, 3
  [[1, 0], [1, 4], [1, 7]].forEach(([l, w], i) => S(tw(l, w), day({ set(lt, u, t) { duo(t, -1.6, 1.6, 0.9, 0.9, 'open', 'open', 0); hero.head.rotation.y = 0.6; trucks.forEach((tr, j) => { if (j <= i) driveTruck(tr, t, SQ[0] + mix(-30, 30, clamp(u + (i - j) * 0.35)), SQ[2] + 9, Math.PI / 2); }); }, cam: [cam(H(-8, 18).map((v, k) => k === 1 ? 3 : v), H(-6, 18).map((v, k) => k === 1 ? 3 : v), H(4, 9).map((v, k) => k === 1 ? 4 : v), 58), headCam(hero, 4.2, 0.6, 0.2, 46), cam(H(0, 30).map((v, k) => k === 1 ? 12 : v), H(0, 28).map((v, k) => k === 1 ? 10 : v), H(0, 8).map((v, k) => k === 1 ? 2 : v), 60)][i], overlay: pop(['ONE', 'TWO', 'THREE'][i], 0.5, 0.2, (i - 1) * 0.08, 0.9, '#ff5a5a') })));
  // L2 car on fire
  S(tw(2), day({ set(lt, u, t) { burn(t); driveTruck(trucks[0], t, CAR[0] - 7, CAR[2] + 4, 0.3); }, cam: cam([CAR[0] + 2, 4, CAR[2] + 18], [CAR[0] + 1.5, 4.5, CAR[2] + 14], [CAR[0], 3, CAR[2]], 56), overlay: pop('FIRE', 0.5, 0.2, -0.06, 1.0, '#ff7a1a'), shake: 0.1 }));
  S(tw(2, 5), day({ set(lt, u, t) { burn(t); }, cam: u => ({ p: [CAR[0] + 3, 4, CAR[2] + 20], l: [CAR[0], mix(4, 14, ease(u)), CAR[2]], fov: 58 }), overlay: pop('HUGE SMOKE', 0.5, 0.2, 0.06, 0.8, '#bbbbbb') }));
  // L3 everyone acting weird
  S(tw(3), day({ set(lt, u, t) { weirdos(t); duo(t, -1.6, 1.6, Math.PI, Math.PI, 'open', 'open', 0); }, cam: cam(H(0, 22).map((v, k) => k === 1 ? 5 : v), H(1, 20).map((v, k) => k === 1 ? 5 : v), H(0, 6).map((v, k) => k === 1 ? 3 : v), 60), overlay: pop('WEIRD', 0.5, 0.2, -0.06, 1.0, '#c77dff') }));
  S(tw(3, 5), day({ set(lt, u, t) { weirdos(t); }, cam: headCam(weird[2], 5, 1, 0.5, 46) }));
  S(tw(3, 6), day({ set(lt, u, t) { weirdos(t); }, cam: headCam(weird[1], 6, -1, 0.5, 50), overlay: pop('???', 0.5, 0.2, 0.06, 0.9, '#ffffff') }));
  // L4 empty square, finally chill
  S(tw(4), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); V2.talker(jordan, t, K.chat(t, 2) * 0.5, 'happy', 'explain', 2); }, cam: u => ({ p: H(0, 30).map((v, k) => k === 1 ? mix(30, 14, ease(u)) : v), l: H(0, 0).map((v, k) => k === 1 ? 2 : v), fov: 56 }), overlay: pop('EMPTY', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(4, 6), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); V2.talker(hero, t, 0, 'happy', 'idle', 1); hero.body.rotation.x = -0.2; V2.talker(jordan, t, 0, 'happy', 'idle', 2); jordan.body.rotation.x = -0.2; }, cam: cam(H(0.5, 9).map((v, k) => k === 1 ? 3.6 : v), H(0.3, 8).map((v, k) => k === 1 ? 3.6 : v), H(0, 0).map((v, k) => k === 1 ? 3.2 : v), 50), overlay: pop('CHILL', 0.5, 0.2, 0.06, 0.8, '#7dffb0') }));
  // L5 a couple walked to us — fans? photo time
  S(tw(5), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); couple(t, 0, clamp(lt / 2.2)); }, cam: cam(H(-6, -6).map((v, k) => k === 1 ? 7 : v), H(-5.5, -5.5).map((v, k) => k === 1 ? 7 : v), H(4, 8).map((v, k) => k === 1 ? 3.6 : v), 54) }));
  S(tw(5, 6), day({ set(lt, u, t) { sitDuo(t, 'grin', 'grin'); hero.armR.rotation.x = -2.4; hero.armR.rotation.z = 0.4; jordan.armL.rotation.x = -2.4; jordan.armL.rotation.z = -0.4; couple(t, 0, 0.75); }, cam: cam(H(0, 8).map((v, k) => k === 1 ? 3.2 : v), H(0, 7.5).map((v, k) => k === 1 ? 3.2 : v), H(0, 0).map((v, k) => k === 1 ? 3 : v), 50), overlay: pop('FANS?', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  S(tw(5, 9), day({ set(lt, u, t) { sitDuo(t, 'grin', 'grin'); hero.armR.rotation.x = -2.8; hero.armR.rotation.z = -0.3; jordan.armL.rotation.x = -2.8; couple(t, 0, 0.85); }, cam: headCam(hero, 3.6, 1.4, 0, 46), overlay: K.all(pop('PHOTO TIME', 0.5, 0.2, 0.06, 0.8, '#ffffff'), K.flash(0.5, 0.2)) }));
  // L6 Daniel introduces
  S(tw(6), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); couple(t, mouthAt(t), 1); }, cam: headCam(daniel, 4.6, 0.5, 0, 44), overlay: pop('DANIEL', 0.5, 0.2, -0.06, 0.8, '#bde0fe') }));
  S(tw(6, 3), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); couple(t, mouthAt(t), 1); daniel.armR.rotation.x = -1.2; daniel.armR.rotation.z = -0.6; }, cam: headCam(ana, 4.0, -0.3, 0, 42), overlay: pop('ANASTASIA', 0.5, 0.2, 0.06, 0.7, '#ffc8dd') }));
  S(tw(6, 8), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); couple(t, mouthAt(t), 1); }, cam: cam(H(5, 0).map((v, k) => k === 1 ? 4.6 : v), H(5.5, 0.5).map((v, k) => k === 1 ? 4.6 : v), H(1, 3).map((v, k) => k === 1 ? 3.6 : v), 54), overlay: pop('LONELY', 0.5, 0.2, -0.06, 0.8, '#bde0fe') }));
  S(tw(6, 13), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); couple(t, mouthAt(t), 1); }, cam: headCam(daniel, 3.6, -0.3, 0, 40) }));
  // L7 okay, that's nice
  K.talk(tw(7), tw(8), { expr: (t) => t < tw(7, 1) ? 'worried' : 'smile', gest: 'shrug', every: 1.0 });
  // L8 Daniel talked, Anastasia smiled... 45 minutes
  S(tw(8), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); couple(t, K.chat(t, 3) * 1.2, 1); }, cam: headCam(daniel, 4.2, 0.4, 0, 42), overlay: pop('TALK TALK', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(8, 2), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); couple(t, K.chat(t, 3), 1); ana.head.rotation.y = 0.2; }, cam: u => ({ ...headCam(ana, 3.6 - u * 0.6, -0.2, 0, 40)(u) }), overlay: pop(':)', 0.5, 0.2, 0, 1.0, '#ffc8dd') }));
  S(tw(8, 7), day({ light: 'golden' in PRESETS ? 'golden' : 'dayK', set(lt, u, t) { sitDuo(t, 'tired', 'tired'); couple(t, K.chat(t * 1.5, 3), 1); hero.head.rotation.z = 0.3; jordan.head.rotation.z = -0.3; }, cam: orbit([SQ[0] + 1, 3, SQ[2] + 2], 10, 5, 0.6, 2.2, 54), overlay: (ctx, lt, W, H, SC) => { const m = Math.floor(clamp(lt / 1.8) * 45); pop(`${m} MIN`, 0.5, 0.2, 0, 1.0, '#ffffff')(ctx, 0.5, W, H, SC); } }));
  // L9 can I pray for you?
  S(tw(9), day({ set(lt, u, t) { sitDuo(t, 'smile', 'smile'); couple(t, mouthAt(t), 1); daniel.armL.rotation.x = -1.0; daniel.armR.rotation.x = -1.0; }, cam: headCam(daniel, 3.4, 0.2, 0, 40), overlay: K.card(['"Can I pray', 'for you?"'], '#ffffff', '#1b1b1b', 0.24, 560) }));
  S(tw(9, 5), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); hero.head.rotation.y = 0.6; jordan.head.rotation.y = -0.6; couple(t, 0, 1); }, cam: cam(H(-3.5, 7).map((v, k) => k === 1 ? 3.6 : v), H(-3.2, 6.5).map((v, k) => k === 1 ? 3.6 : v), H(0, 0).map((v, k) => k === 1 ? 3.2 : v), 46), overlay: pop('...', 0.5, 0.2, 0, 1.0, '#ffffff') }));
  // L10 didn't know how to say no
  K.talk(tw(10), tw(11), { expr: 'worried', gest: 'shrug', every: 1.0 });
  // L11 the circle
  S(tw(11), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t); halo.visible = true; halo.position.set(...H(0, 2)); halo.position.y = 3; }, cam: u => ({ p: H(0, 2).map((v, k) => k === 1 ? mix(30, 16, ease(u)) : v + (k === 2 ? 0.1 : 0)), l: H(0, 2).map((v, k) => k === 1 ? 0 : v), fov: 50 }), overlay: pop('4 PEOPLE', 0.5, 0.2, -0.06, 0.8, '#ffd166') });
  S(tw(11, 6), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t); weird.slice(0, 3).forEach((c, i) => { pose(c, { pos: H(-12 + i * 9, 14), rot: Math.PI, face: 'open' }); }); }, cam: u => ({ p: H(0, 24).map((v, k) => k === 1 ? 8 : v), l: H(0, 2).map((v, k) => k === 1 ? 1 : v), fov: 46 }), overlay: pop('MIDDLE OF THE SQUARE', 0.5, 0.2, 0.06, 0.55, '#ffffff') });
  S(tw(11, 12), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t); }, cam: () => { const a = wpos(hero.armR, [0, -2, 0]); return { p: [a.x + 0.3, a.y + 7.5, a.z + 0.8], l: [a.x, a.y, a.z], fov: 44 }; }, overlay: pop('HOLDING HANDS', 0.5, 0.2, -0.06, 0.65, '#ffd166') });
  S(tw(11, 14), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t); }, cam: headCam(daniel, 3.6, 0.6, 0.4, 42), overlay: pop('PRAYING', 0.5, 0.2, 0.06, 0.8, '#fff0b0') });
  // L12 please nobody ask for a photo
  S(tw(12), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t, true); }, cam: headCam(hero, 3.4, 0.3, 0.3, 40) });
  S(tw(12, 6), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t, true); pose(fan, { pos: H(mix(14, 6, u), mix(16, 10, u)), rot: Math.PI + 0.6, face: 'grin', walk: 1.6, t }); fan.armR.rotation.x = -2.2; }, cam: cam(H(-8, -4).map((v, k) => k === 1 ? 3 : v), H(-7.5, -3.5).map((v, k) => k === 1 ? 3 : v), H(6, 10).map((v, k) => k === 1 ? 4 : v), 50), overlay: K.card(['"Hey! Can I get', 'a photo?"'], '#ffffff', '#1b1b1b', 0.22, 560) });
  S(tw(12, 12), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t, true); hero.head.rotation.y = 0; V2.talker(hero, t, 0, 'scared', 'idle', 8); hero.armL.rotation.z = -0.9; hero.armR.rotation.z = 0.9; }, cam: headCam(hero, 2.8, 0, 0.2, 38), overlay: K.all(K.redPulse, pop('NOT NOW', 0.5, 0.2, -0.06, 0.9, '#ff5a5a')) });
  // L13 invited to church, left
  S(tw(13), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); couple(t, mouthAt(t), 1); daniel.armR.rotation.x = -1.4; }, cam: headCam(daniel, 4.2, 0.4, 0, 44), overlay: K.card(['Church', 'Sunday 10 AM'], '#fff6d6', '#8a5a2b', 0.22, 520) }));
  S(tw(13, 6), day({ set(lt, u, t) { sitDuo(t, 'open', 'open'); couple(t, 0, 1 - clamp(lt / 1.2)); daniel.root.rotation.y = 0.4; ana.root.rotation.y = 0.4; daniel.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.3; }, cam: cam(H(-2, -5).map((v, k) => k === 1 ? 4 : v), H(-2, -4.5).map((v, k) => k === 1 ? 4 : v), H(4, 8).map((v, k) => k === 1 ? 3.4 : v), 52), overlay: pop('BYE!', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L14 recap montage
  S(tw(14), day({ set(lt, u, t) { burn(t); }, cam: cam([CAR[0] - 1, 3, CAR[2] + 12], [CAR[0] - 1, 3.4, CAR[2] + 10], [CAR[0], 3, CAR[2]], 54), overlay: pop('FIRE', 0.5, 0.2, -0.06, 0.9, '#ff7a1a') }));
  S(tw(14, 1), day({ set(lt, u, t) { weirdos(t); }, cam: cam(H(0, 22).map((v, k) => k === 1 ? 5 : v), H(1, 20).map((v, k) => k === 1 ? 5 : v), H(0, 6).map((v, k) => k === 1 ? 3 : v), 60), overlay: pop('WEIRD PEOPLE', 0.5, 0.2, 0.06, 0.75, '#c77dff') }));
  S(tw(14, 3), { light: 'holy', center: SQ, span: 40, fog: [80, 420], set(lt, u, t) { circle(t); }, cam: orbit([SQ[0], 1.5, SQ[2] + 2], 12, 8, 0, 1.2, 50), overlay: pop('PRAYER CIRCLE', 0.5, 0.2, -0.06, 0.7, '#ffd166') });
  K.talk(tw(14, 7), tw(15), { expr: 'shock', gest: 'both', every: 1.0, overlay: pop('BEFORE LUNCH', 0.5, 0.2, 0.06, 0.75, '#e8ff3a') });
  // L15 CTA
  K.studioShot(tw(15), { expr: 'happy', gest: 'point', cam: faceCam(hero, 4.2, 0, 48, 0.9), overlay: K.follow(0.05) });

  return K.finalize(['jordan', 'normal', 'one', 'two', 'three', 'fire', 'trucks', 'smoke', 'weird', 'empty', 'chill', 'couple', 'fans', 'photo', 'daniel', 'anastasia', 'lonely', 'strangers', 'nice', 'nothing', 'forty', 'five', 'minutes', 'pray', 'no', 'four', 'square', 'hands', 'praying', 'nobody', 'church', 'left', 'circle', 'lunch', 'follow'], null);
}
