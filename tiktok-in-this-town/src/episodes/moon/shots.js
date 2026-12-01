// Episode: "the moon is on a rope" — Walter sneezes, the moon rolls down Main Street. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  const walter = oldMan;
  PRESETS.moonN = { top: '#060a24', bot: '#2a2a6a', sun: '#c8d0ff', sunI: 1.0, hs: '#7a80d0', hg: '#2a2a40', hI: 1.3, fog: '#1a1a48', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  // ================================================================= the moon
  const moonTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f3e6b0'; g.fillRect(0, 0, w, h); const r = rand(11); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, s = 6 + r() * 26; g.fillStyle = 'rgba(190,170,110,0.65)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,220,0.5)'; g.beginPath(); g.arc(x - s * 0.25, y - s * 0.25, s * 0.55, 0, 7); g.fill(); } });
  const moon = new THREE.Group(); scene.add(moon); const MR = 6;
  const moonBall = mesh(new THREE.SphereGeometry(MR, 40, 28), new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.9, emissive: '#fff2c0', emissiveIntensity: 0.25 }), 0, 0, 0, moon);
  const moonGlow = glow('#fff2c0', 26, 0.35); moon.add(moonGlow);
  const belt = mesh(new THREE.TorusGeometry(MR + 0.15, 0.35, 10, 48), M('#2b2b2b'), 0, 0, 0, moon); belt.visible = false; const buckle = mesh(new THREE.BoxGeometry(1.4, 1.0, 0.4), M('#c0c0c0', { metalness: 0.8 }), 0, -MR - 0.2, 0, moon); buckle.visible = false;
  const rope = prop(mesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 8), M('#c8a46a'), 0, 0, 0)); scene.add(rope);
  const ropeBetween = (a, b) => { rope.visible = true; const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b); rope.position.copy(va).lerp(vb, 0.5); rope.scale.set(1, va.distanceTo(vb), 1); rope.lookAt(vb); rope.rotateX(Math.PI / 2); };
  const moonAt = (p, rx = 0) => { moon.position.set(...p); moonBall.rotation.set(rx, 0, 0); };
  // ================================================================= Walter's garden + winch (x = -1200)
  const WG = [-1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...WG); scene.add(g); const gr = mesh(new THREE.CircleGeometry(200, 40), M('#6fbf5a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.4, 2, 0.4), M('#ffffff'), Math.cos(a) * 16, 1, Math.sin(a) * 16, g); }
    const nest = mesh(new THREE.TorusGeometry(6.4, 1.4, 10, 32), M('#8a5a2b'), 0, 0.8, 0, g); nest.rotation.x = Math.PI / 2;
    for (const [x, z] of [[-10, -6], [9, -8], [-8, 9], [11, 6]]) L.planter(g, x, 0, z, 4, Math.atan2(z, x));
    const shed = new THREE.Group(); shed.position.set(-11, 0, -12); g.add(shed); mesh(rb(6, 4.5, 5, 0.2), M('#c0504d'), 0, 2.25, 0, shed); mesh(new THREE.ConeGeometry(4.6, 2.2, 4), M('#5a3a1a'), 0, 5.6, 0, shed).rotation.y = Math.PI / 4;
  }
  const WN = [WG[0] + 10, 0, WG[2] - 4];
  const winch = new THREE.Group(); winch.position.set(...WN); scene.add(winch);
  for (const x of [-2.2, 2.2]) mesh(rb(0.6, 4.5, 2.4, 0.15), M('#6b4226'), x, 2.25, 0, winch);
  const drum = mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.8, 24), M('#c8a46a'), 0, 3.4, 0, winch); drum.rotation.z = Math.PI / 2;
  const crank = new THREE.Group(); crank.position.set(2.7, 3.4, 0); winch.add(crank); mesh(new THREE.BoxGeometry(0.3, 2.6, 0.3), M('#888'), 0, 1.2, 0, crank); mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.4, 8), M('#c0392b'), 0.7, 2.4, 0, crank).rotation.z = Math.PI / 2;
  const winchTop = [WN[0], 4.8, WN[2]];
  const cranker = (c, t, spd = 3, x = 3.8) => { pose(c, { pos: [WN[0] + x, 0.1, WN[2] + 1.2], rot: -Math.PI / 2, face: 'frown' }); crank.rotation.x = t * spd; c.armR.rotation.x = -1.3 + Math.sin(t * spd) * 0.6; c.armL.rotation.x = -1.3 + Math.sin(t * spd) * 0.6; c.body.rotation.x = 0.15; };
  // ================================================================= town props: church, bank, Gary's car, bushes, trash can, lake, fences, party
  const church = new THREE.Group(); church.position.set(...H(-14, -34, 0)); scene.add(church); mesh(rb(9, 9, 12, 0.2), M('#f4f1ea'), 0, 4.5, 0, church); mesh(new THREE.ConeGeometry(7.5, 4, 4), M('#5a6a8a'), 0, 11, 0, church).rotation.y = Math.PI / 4; mesh(new THREE.BoxGeometry(3, 8, 3), M('#f4f1ea'), 0, 13, 4, church); mesh(new THREE.ConeGeometry(2.6, 5, 4), M('#5a6a8a'), 0, 19.5, 4, church).rotation.y = Math.PI / 4;
  const bank = new THREE.Group(); bank.position.set(...H(15, -16, 0)); scene.add(bank); mesh(rb(11, 8, 8, 0.2), M('#e8e2d6'), 0, 4, 0, bank); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.5, 0.5, 6.5, 12), M('#ffffff'), -3.9 + i * 2.6, 3.3, 4.4, bank); mesh(new THREE.BoxGeometry(12, 1.6, 9.4), M('#d8cfb8'), 0, 8.4, 0, bank); const bs = L.board(5, 1.2, (c, w, h) => { c.fillStyle = '#1f3b73'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c547'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANK', w / 2, h / 2 + 4); }); bank.add(bs); bs.position.set(0, 8.4, 4.75); keep.push(bs);
  const car = new THREE.Group(); car.position.set(...H(4, 4, 0)); scene.add(car); const carBody = new THREE.Group(); car.add(carBody); mesh(rb(5, 1.6, 2.6, 0.3), M('#e63946'), 0, 1.3, 0, carBody); mesh(rb(3, 1.2, 2.4, 0.3), M('#9fd8ff'), -0.3, 2.6, 0, carBody); for (const [x, z] of [[-1.6, 1.3], [1.6, 1.3], [-1.6, -1.3], [1.6, -1.3]]) { const w = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 14), M('#111'), x, 0.6, z, car); w.rotation.x = Math.PI / 2; } car.rotation.y = Math.PI / 2;
  const squash = (k) => { carBody.scale.set(1 + k * 0.25, 1 - k * 0.55, 1 + k * 0.2); };
  const bushes = [[-8, 18], [8, 22], [-9, 30], [9, 34]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(...H(x, z, 0)); scene.add(g); for (let i = 0; i < 5; i++) mesh(new THREE.SphereGeometry(1.4, 10, 8), M(i % 2 ? '#3f9a3a' : '#4fb446'), (i - 2) * 1.1, 1.2 + (i % 2) * 0.5, 0, g); return g; });
  const bin = new THREE.Group(); bin.position.set(...H(-6, 26, 0)); scene.add(bin); mesh(new THREE.CylinderGeometry(1.1, 0.95, 2.6, 16), M('#7a8a9a', { metalness: 0.5 }), 0, 1.3, 0, bin);
  const LAKE = H(0, 66, 0.08); { const l = mesh(new THREE.CircleGeometry(16, 40), new THREE.MeshStandardMaterial({ color: '#3ab7e8', roughness: 0.08, emissive: '#0a5f8a', emissiveIntensity: 0.3 }), LAKE[0], 0.09, LAKE[2] + 16); l.rotation.x = -Math.PI / 2; scene.add(l); }
  const MOON_STOP = [LAKE[0], MR, LAKE[2] - MR - 0.1];
  const yard = H(-30, 40, 0); const fences = Array.from({ length: 8 }, (_, i) => { const b = prop(mesh(new THREE.BoxGeometry(2.2, 2.2, 0.2), M('#ffffff'), 0, 0, 0)); scene.add(b); return b; });
  const partyKids = K.extras(4, 3, 'shock'); const cake = prop(new THREE.Group()); scene.add(cake); mesh(new THREE.CylinderGeometry(1.2, 1.2, 1, 18), M('#ffc8dd'), 0, 0.5, 0, cake); mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 6), M('#ffd166'), 0, 1.3, 0, cake);
  const balloons = Array.from({ length: 5 }, (_, i) => { const b = prop(mesh(new THREE.SphereGeometry(0.7, 12, 10), M(['#ff4d8d', '#4cc9f0', '#ffd166', '#7dd87d', '#c77dff'][i], { roughness: 0.3 }), 0, 0, 0)); scene.add(b); return b; });
  const debris = L.burst(60, '#d8cfb8', 0.4, 10, 10, 22, 1.4);
  const dust = L.burst(50, '#c8b090', 0.5, 6, 4, 10, 1.2);
  const sneezeDrops = L.burst(30, '#bfe9ff', 0.12, 4, 2, 6, 1.0);
  // people
  const extras = K.extras(6, 6, 'smile');
  const folk = [grandma, ...crowd, ...extras];
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -10 + (i % 5) * 4.5; const z = ((tt * 1.8 * dir + i * 7) % 36 + 36) % 36 + 6; return [x, z, dir]; };
  const life = (tt, list = folk) => list.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: 'smile', walk: 1.2, t: tt + i * 0.37 }); V2.talker(c, tt, K.chat(tt, i), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); });
  const panic = (t, mz) => folk.forEach((c, i) => { const [x, z] = lane(i, 3); const away = Math.sign(x || 1); const run = clamp((t - 0) * 0.3); pose(c, { pos: H(x + away * 4, z), rot: away > 0 ? Math.PI / 2 : -Math.PI / 2, face: 'shock', walk: 3, t: t + i, flail: true }); });
  const cheese = (ctx, lt, W, H, SC) => { ctx.save(); ctx.strokeStyle = 'rgba(160,220,90,0.75)'; ctx.lineWidth = 12 * SC; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = W * (0.3 + i * 0.13); ctx.beginPath(); for (let y = 0; y < 220; y += 10) ctx.lineTo(x + Math.sin(y * 0.05 + lt * 6 + i) * 18 * SC, H * 0.52 - y * SC - ((lt * 80) % 60) * SC); ctx.stroke(); } ctx.restore(); };

  // ================================================================= moon path for the fall (absolute time)
  const tDrop = tw(5, 1), tChurch = tw(6, 1), tBank = tw(6, 5) + 0.15, tCar = tw(6, 8) + 0.2, tRoll = tw(7), tStop = tw(13, 8);
  const P0 = H(-14, -34, 70), PC = H(-14, -34, 9 + MR), PB = H(15, -16, 8 + MR), PG = H(4, 4, 1.6 + MR), PS = H(0, 10, MR);
  const arc = (a, b, k, hgt) => { const p = mix3(a, b, k); p[1] += Math.sin(k * Math.PI) * hgt; return p; };
  const rollZ = (t) => { if (t < tRoll) return 10; const tg = tw(11, 2); const k1 = clamp((t - tRoll) / (tg - tRoll)); const z1 = mix(10, 40, k1); if (t < tg) return z1; return mix(40, MOON_STOP[2] - SQ[2], easeOut(clamp((t - tg) / (tStop - tg)))); };
  const moonFall = (t) => { let p, rx = 0; if (t < tChurch) { const k = clamp((t - tDrop) / (tChurch - tDrop)); p = mix3(P0, PC, k * k); } else if (t < tBank) p = arc(PC, PB, (t - tChurch) / (tBank - tChurch), 12); else if (t < tCar) p = arc(PB, PG, (t - tBank) / (tCar - tBank), 9); else if (t < tRoll) p = arc(PG, PS, (t - tCar) / (tRoll - tCar), 5); else { const z = rollZ(t); p = H(0, z, MR); rx = (z - 10) / MR; } moonAt(p, rx); return p; };

  const day = (o) => ({ light: 'day', center: SQ, span: 40, fog: [80, 420], ...o });
  const nite = (o) => ({ light: 'moonN', center: SQ, span: 40, fog: [80, 420], ...o });
  const garden = (o) => ({ light: 'day', center: WG, span: 40, fog: [80, 420], ...o });
  // L0 the moon is on a rope
  S(0, nite({ set(lt, u, t) { life(t); moonAt(H(0, -20, 60)); ropeBetween(H(0, -20, 54), H(0, -20, 160)); pose(hero, { pos: H(14, 12), rot: -0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 1); }, cam: faceCam(hero, 5, 0.4, 54, 0.8) }));
  S(tw(0, 7), nite({ set(lt, u, t) { moonAt(H(0, -20, 60)); ropeBetween(H(0, -20, 52), H(0, -20, 200)); }, cam: u => ({ p: H(4, 20, 6), l: H(0, -20, mix(40, 80, ease(u))), fov: 58 }), overlay: pop('ON A ROPE', 0.5, 0.2, -0.06, 0.8, '#f3e6b0') }));
  // L1 Walter cranks it up, 2000 turns
  S(tw(1), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t, 6); moonAt([WN[0] - 10, 20 + lt * 6, WN[2]]); ropeBetween(winchTop, [WN[0] - 10, 20 + lt * 6 - MR, WN[2]]); }, cam: cam([WN[0] + 12, 5, WN[2] + 10], [WN[0] + 11, 5, WN[2] + 9], [WN[0], 4, WN[2]], 56), overlay: pop('WALTER', 0.5, 0.2, -0.06, 0.9, '#e8c547') });
  S(tw(1, 4), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t, 8); }, cam: () => ({ p: [WN[0] + 3.4, 6.2, WN[2] + 6.5], l: [WN[0] + 2.7, 4.6, WN[2]], fov: 46 }) });
  S(tw(1, 10), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t * 4, 8); moonAt([WN[0] - 10, 30 + lt * 30, WN[2]]); ropeBetween(winchTop, [WN[0] - 10, 30 + lt * 30 - MR, WN[2]]); }, cam: u => ({ p: [WN[0] + 14, 3, WN[2] + 14], l: [WN[0] - 6, mix(10, 40, u), WN[2]], fov: 60 }), overlay: (ctx, lt, W, H, SC) => pop(`${Math.round(clamp(lt / 1.2) * 2000)} TURNS`, 0.5, 0.2, 0, 0.8, '#ffffff')(ctx, 0.5, W, H, SC) });
  // L2 every morning lowers it into his garden
  S(tw(2), garden({ light: 'dawn', set(lt, u, t) { cranker(walter, -t, 2); const y = mix(30, MR + 1, easeOut(clamp(lt / 2))); moonAt([WG[0], y, WG[2]]); ropeBetween(winchTop, [WG[0], y + MR - 0.5, WG[2]]); }, cam: cam([WG[0] + 24, 8, WG[2] + 24], [WG[0] + 22, 7, WG[2] + 22], [WG[0], 6, WG[2]], 56), overlay: pop('GARDEN', 0.5, 0.2, -0.06, 0.8, '#7dd87d') }));
  S(tw(2, 9), garden({ set(lt, u, t) { moonAt([WG[0], MR + 1, WG[2]]); pose(walter, { pos: [WG[0] + 7.4, 0.1, WG[2] + 2], rot: -Math.PI / 2, face: 'grin' }); walter.armR.rotation.x = -1.6 + Math.sin(t * 8) * 0.3; walter.armR.rotation.z = Math.sin(t * 8) * 0.4; }, cam: headCam(walter, 5, -1.2, 0.5, 46), overlay: pop('CAREFULLY', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L3 size of a bus; smells like cheese
  const bus = L.truck('#ffd166');
  S(tw(3), garden({ set(lt, u, t) { moonAt([WG[0], MR + 1, WG[2]]); bus.visible = true; bus.position.set(WG[0] + 12, 0, WG[2] + 6); bus.rotation.y = 0.4; }, cam: cam([WG[0] + 10, 5, WG[2] + 28], [WG[0] + 9, 5.5, WG[2] + 26], [WG[0] + 5, 5, WG[2] + 3], 56), overlay: pop('BUS SIZE', 0.5, 0.2, -0.06, 0.85, '#ffd166') }));
  S(tw(3, 6), garden({ set(lt, u, t) { moonAt([WG[0], MR + 1, WG[2]]); pose(hero, { pos: [WG[0] + 8, 0.1, WG[2] + 3], rot: -1.2, face: 'frown' }); V2.talker(hero, t, 0, 'worried', 'idle', 2); hero.armR.rotation.x = -2.5; hero.armR.rotation.z = 0.9; }, cam: headCam(hero, 4.4, 0.8, 0.3, 44), overlay: K.all(cheese, pop('CHEESE', 0.5, 0.2, 0.06, 1.0, '#ffd166')) }));
  // L4 Walter sneezed, let go
  S(tw(4), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t, 4); V2.talker(walter, t, 0.6, 'scared', 'idle', 3); walter.armR.rotation.x = -1.3; walter.armL.rotation.x = -1.3; walter.head.rotation.x = -0.3 * clamp((lt - 0.8) / 0.4); }, cam: headCam(walter, 4.6, 0.6, 0.4, 44), overlay: pop('AH... AH...', 0.5, 0.2, -0.06, 0.8, '#ffffff') });
  S(tw(4, 4), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { pose(walter, { pos: [WN[0] + 3.8, 0.1, WN[2] + 1.2], rot: -Math.PI / 2, face: 'shock' }); V2.talker(walter, t, 1, 'blink', 'idle', 3); walter.head.rotation.x = 0.5; walter.body.rotation.x = 0.5; walter.armL.rotation.x = -0.4; walter.armR.rotation.x = -0.4; sneezeDrops.update(lt, wpos(walter.head, [0, 0.2, 1]).toArray()); crank.rotation.x = -t * 30; }, cam: cam([WN[0] + 9, 5, WN[2] + 7], [WN[0] + 8.5, 5, WN[2] + 6.5], [WN[0] + 3, 4, WN[2]], 52), shake: 0.15, overlay: pop('ACHOO!', 0.5, 0.2, 0.08, 1.2, '#ffffff') });
  S(tw(4, 7), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { crank.rotation.x = -t * 40; }, cam: () => ({ p: [WN[0] + 3.4, 6.2, WN[2] + 6.5], l: [WN[0] + 2.7, 4.6, WN[2]], fov: 46 }), overlay: K.all(K.speed, pop('LET GO', 0.5, 0.2, -0.06, 0.8, '#ff5a5a')) });
  // L5 the moon dropped
  S(tw(5), nite({ set(lt, u, t) { life(t); moonFall(t); }, cam: u => ({ p: H(10, 30, 5), l: moon.position.toArray(), fov: 62 }), overlay: K.all(K.speed, pop('FALLING', 0.5, 0.2, -0.06, 0.9, '#ff5a5a')) }));
  // L6 bounced off church, bank, Gary's car
  const crashShot = (ts, tHit, camf, label, fx) => S(ts, nite({ set(lt, u, t) { panic(t); const p = moonFall(t); if (t > tHit) { debris.update(t - tHit, [p[0], p[1] - MR, p[2]]); if (fx) fx(t - tHit); } }, cam: camf, shake: 0.3, overlay: (ctx, lt, W, H, SC) => { if (ts + lt > tHit) { K.flash(0, 0.18)(ctx, ts + lt - tHit, W, H, SC); pop(label, 0.5, 0.22, -0.08, 1.1, '#ffffff')(ctx, ts + lt - tHit, W, H, SC); } } }));
  crashShot(tw(6), tChurch, cam(H(-30, -10, 8), H(-29, -11, 9), H(-14, -34, 10), 56), 'BONK', null);
  crashShot(tw(6, 5), tBank, cam(H(26, 4, 6), H(25, 3, 7), H(15, -16, 8), 56), 'BANK!', null);
  crashShot(tw(6, 8), tCar, cam(H(14, 14, 4), H(13, 13, 4.5), H(4, 4, 2), 56), 'CRUNCH', (k) => squash(clamp(k / 0.15)));
  // L7 rolling down Main Street like a bowling ball
  const rolling = (o) => nite({ set(lt, u, t) { panic(t); squash(1); moonFall(t); dust.update((lt * 1.3) % 1.2, [moon.position.x, 0.5, moon.position.z - MR]); if (o.fx) o.fx(lt, u, t); }, ...o });
  S(tw(7), rolling({ cam: () => ({ p: [moon.position.x + 10, 4, moon.position.z + 18], l: moon.position.toArray(), fov: 60 }), overlay: pop('ROLLING', 0.5, 0.2, -0.06, 0.9, '#f3e6b0') }));
  S(tw(7, 7), rolling({ cam: () => ({ p: [moon.position.x, 2.5, moon.position.z + 16], l: [moon.position.x, MR, moon.position.z], fov: 54 }), overlay: K.all(K.speed, pop('STRIKE?', 0.5, 0.2, 0.06, 0.9, '#ffffff')) }));
  // L8 bushes, mayor in trash can
  S(tw(8), rolling({ fx: (lt, u, t) => { crowd.slice(0, 4).forEach((c, i) => { const b = bushes[i].position; const k = clamp((lt - i * 0.15) / 0.4); pose(c, { pos: [mix(b.x + 4, b.x, k), 0.1 + Math.sin(k * Math.PI) * 3 - k * 2.5, b.z], rot: -Math.PI / 2, face: 'shock' }); c.root.rotation.x = k * 1.2; }); }, cam: cam(H(-20, 30, 5), H(-19, 29, 5), H(-6, 24, 2), 56), overlay: pop('BUSHES', 0.5, 0.2, -0.06, 0.8, '#4fb446') }));
  S(tw(8, 4), rolling({ fx: (lt) => { const k = clamp(lt / 0.5); pose(mayor, { pos: [bin.position.x, 0.1 + Math.sin(k * Math.PI) * 3 + k * 0.2, bin.position.z], rot: 0, face: 'shock' }); mayor.root.rotation.x = k * Math.PI; mayor.root.position.y += k * 2.6; mayor.legL.rotation.x = Math.sin(lt * 20) * 0.5; mayor.legR.rotation.x = -Math.sin(lt * 20) * 0.5; }, cam: cam(H(-12, 34, 4), H(-11.5, 33.5, 4), H(-6, 26, 2.5), 50), overlay: pop('TRASH CAN', 0.5, 0.2, 0.06, 0.8, '#7a8a9a') }));
  // L9 heading for the lake
  S(tw(9), rolling({ cam: () => ({ p: [LAKE[0] + 8, 5, LAKE[2] + 20], l: [moon.position.x, MR, moon.position.z], fov: 54 }), overlay: K.all(K.redPulse, pop('THE LAKE', 0.5, 0.2, -0.06, 0.9, '#3ab7e8')) }));
  // L10 if the moon touches water it melts (studio-free face cam on the street)
  S(tw(10), rolling({ fx: (lt, u, t) => { pose(hero, { pos: H(14, 30), rot: -0.6, face: 'smile' }); K.T(hero, t, 'serious', 'explain', 4); }, cam: faceCam(hero, 4.4, 0.3, 50, 0.6) }));
  S(tw(10, 7), rolling({ fx: (lt, u, t) => { pose(hero, { pos: H(14, 30), rot: -0.6, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 4); }, cam: faceCam(hero, 5.6, -0.8, 54, 0.6), overlay: pop('EVERYBODY KNOWS', 0.5, 0.2, 0.06, 0.65, '#ffffff') }));
  // L11 grabbed the rope as it rolled past
  const dragMax = (t, x, z, lean = 0) => { pose(hero, { pos: [x, 0.1, z], rot: 0, face: 'frown' }); hero.armL.rotation.x = -2.6; hero.armR.rotation.x = -2.6; hero.body.rotation.x = -lean; hero.legL.rotation.x = Math.sin(t * 20) * 0.6; hero.legR.rotation.x = -Math.sin(t * 20) * 0.6; ropeBetween(wpos(hero.armR, [0, -2.1, 0]).toArray(), [moon.position.x, moon.position.y, moon.position.z - MR + 0.2]); };
  S(tw(11), rolling({ fx: (lt, u, t) => { const k = clamp((lt - 0.4) / 0.3); if (k <= 0) { pose(hero, { pos: H(2, moon.position.z - SQ[2] - 10), rot: 0, face: 'frown' }); hero.armR.rotation.x = -2.2; } else dragMax(t, moon.position.x + 1.5, moon.position.z - MR - 4, 0.3); }, cam: () => ({ p: [moon.position.x - 10, 4, moon.position.z - 12], l: [moon.position.x, 3, moon.position.z - 6], fov: 58 }), overlay: pop('GRAB!', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  // L12 dragged through backyards and a birthday party
  S(tw(12), rolling({ fx: (lt, u, t) => { dragMax(t, moon.position.x + 1.5, moon.position.z - MR - 4, 0.3); fences.forEach((b, i) => { b.visible = true; const k = clamp((lt - i * 0.12) / 0.5); b.position.set(moon.position.x + (i % 2 ? 3 : -3) + k * (i % 2 ? 5 : -5), 1.2 + Math.sin(k * Math.PI) * 4, moon.position.z - MR - 6 - (i % 3) * 2); b.rotation.set(k * 4, k * 3, 0); }); }, cam: () => ({ p: [hero.root.position.x + 6, 3, hero.root.position.z - 8], l: [hero.root.position.x, 3, hero.root.position.z], fov: 58 }), overlay: K.all(K.speed, pop('BACKYARDS', 0.5, 0.2, -0.06, 0.8, '#ffffff')) }));
  S(tw(12, 7), rolling({ fx: (lt, u, t) => { dragMax(t, moon.position.x + 1.5, moon.position.z - MR - 4, 0.3); const c0 = [moon.position.x + 4, 0.1, moon.position.z - MR - 6]; cake.visible = true; const ck = clamp((lt - 0.3) / 0.6); cake.position.set(c0[0] + ck * 2, 2.4 + Math.sin(ck * Math.PI) * 4, c0[2]); cake.rotation.z = ck * 6; partyKids.forEach((c, i) => { pose(c, { pos: [c0[0] + 2 + i * 1.6, 0.1, c0[2] + 2], rot: -Math.PI / 2, face: 'shock', scale: 0.75 }); c.root.scale.setScalar(0.75); c.root.position.y += Math.abs(Math.sin(t * 10 + i)) * 0.5; }); balloons.forEach((b, i) => { b.visible = true; b.position.set(c0[0] + i * 1.2, 5 + lt * 3 + i, c0[2] + 1); }); }, cam: () => ({ p: [hero.root.position.x + 9, 4, hero.root.position.z - 4], l: [hero.root.position.x + 3, 2.6, hero.root.position.z - 1], fov: 58 }), overlay: K.all(K.speed, pop('BIRTHDAY PARTY', 0.5, 0.2, 0.06, 0.7, '#ff4d8d')) }));
  // L13 dug my heels in, it stopped, one inch from the water
  S(tw(13), rolling({ fx: (lt, u, t) => { dragMax(t, moon.position.x + 1.5, moon.position.z - MR - 4, 0.75); hero.legL.rotation.x = -0.9; hero.legR.rotation.x = -0.5; dust.update((lt * 1.5) % 1.2, [hero.root.position.x, 0.4, hero.root.position.z + 1]); }, cam: () => ({ p: [hero.root.position.x + 5, 2.2, hero.root.position.z + 1.5], l: [hero.root.position.x, 2, hero.root.position.z - 0.5], fov: 52 }), overlay: pop('HEELS IN', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(13, 6), rolling({ fx: (lt, u, t) => { dragMax(t, moon.position.x + 1.5, moon.position.z - MR - 4, 0.75); }, cam: () => ({ p: [MOON_STOP[0] + 5, 1.2, MOON_STOP[2] + MR + 2.5], l: [MOON_STOP[0], 0.6, MOON_STOP[2] + MR], fov: 40 }), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.6) pop('1 INCH', 0.5, 0.22, -0.06, 1.1, '#3ab7e8')(ctx, lt - 0.6, W, H, SC); } }));
  // L14 cranked it back up, all night
  S(tw(14), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t * 2, 6); cranker(hero, t * 2 + 1, 6, 5.2); moonAt([WN[0] - 10, 20 + lt * 8, WN[2]]); ropeBetween(winchTop, [WN[0] - 10, 20 + lt * 8 - MR, WN[2]]); }, cam: cam([WN[0] + 12, 5, WN[2] + 10], [WN[0] + 11, 5.5, WN[2] + 9], [WN[0] + 3, 4, WN[2]], 56) });
  S(tw(14, 7), { light: 'moonN', center: WG, span: 40, fog: [80, 420], set(lt, u, t) { cranker(walter, t * 6, 8); cranker(hero, t * 6 + 1, 8, 5.2); hero.setFace('tired'); }, cam: orbit([WN[0] + 4, 3, WN[2] + 1], 9, 4, 0.2, 1.6, 54), overlay: (ctx, lt, W, H, SC) => { const hh = 11 + Math.floor(clamp(lt / 1.3) * 8); pop(`${hh % 12 || 12}:00 ${hh >= 12 ? 'AM' : 'PM'}`, 0.5, 0.2, 0, 0.9, '#ffffff')(ctx, 0.5, W, H, SC); } });
  // L15 the moon has a seatbelt
  S(tw(15), nite({ set(lt, u, t) { life(t); belt.visible = true; buckle.visible = true; moonAt(H(0, -20, 60)); belt.rotation.set(Math.PI / 2 - 0.4, 0.3, 0); ropeBetween(H(0, -20, 54), H(0, -20, 160)); }, cam: u => ({ p: H(mix(-6, 6, u), 10, 40), l: H(0, -20, 60), fov: 46 }), overlay: pop('SEATBELT', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  // L16 Gary's car still has a crater
  S(tw(16), day({ set(lt, u, t) { squash(1); pose(gary, { pos: H(6, 9), rot: -0.8, face: 'sad' }); V2.talker(gary, t, 0, 'worried', 'idle', 5); }, cam: cam(H(14, 16, 5), H(13, 15, 5), H(4, 4, 1.5), 54), overlay: pop('CRATER', 0.5, 0.2, -0.06, 0.9, '#e63946') }));
  S(tw(16, 4), day({ set(lt, u, t) { squash(1); pose(gary, { pos: H(6, 9), rot: -0.8, face: 'sad' }); V2.talker(gary, t, 0, 'worried', 'shrug', 5); }, cam: headCam(gary, 4.2, 0.4, 0.2, 44) }));
  // L17 CTA
  S(tw(17), nite({ set(lt, u, t) { life(t); belt.visible = true; buckle.visible = true; belt.rotation.set(Math.PI / 2 - 0.4, 0.3, 0); moonAt(H(0, -20, 60)); ropeBetween(H(0, -20, 54), H(0, -20, 160)); pose(hero, { pos: H(14, 12), rot: -0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 7); }, cam: faceCam(hero, 4.4, 0, 50, 0.9), overlay: K.follow(0.05) }));

  return K.finalize(['moon', 'rope', 'walter', 'cranks', 'two', 'thousand', 'garden', 'carefully', 'bus', 'cheese', 'sneezed', 'handle', 'dropped', 'church', 'bank', 'car', 'rolling', 'bowling', 'bushes', 'trash', 'lake', 'melts', 'grabbed', 'dragged', 'birthday', 'heels', 'stopped', 'inch', 'night', 'seatbelt', 'crater', 'follow'], () => { keep.forEach(o => (o.visible = true)); squash(0); belt.visible = false; buckle.visible = false; moonAt([0, -100, 0]); });
}
