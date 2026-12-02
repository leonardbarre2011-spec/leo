// Episode (kids): "a giant bubble machine in the park" — a little bird pops everyone, then makes the biggest bubble ever. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, PRESETS, V2, mouthAt, makeTree } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.candy = { top: '#5ab8ff', bot: '#ffd6f0', sun: '#fff4e8', sunI: 2.8, hs: '#e8f4ff', hg: '#9ad07a', hI: 1.3, fog: '#f0e0ff', elev: 1.0, az: 0.5, night: false, exp: 1.1 };
  PRESETS.candyHi = { top: '#3aa0ff', bot: '#e8f6ff', sun: '#fff4e8', sunI: 2.8, hs: '#e8f4ff', hg: '#9ad07a', hI: 1.35, fog: '#e0f0ff', elev: 1.0, az: 0.5, night: false, exp: 1.1 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const pin = (lt, a = 0, d = 0.25) => { const k = clamp((lt - a) / d); return k <= 0 ? 0 : Math.sin(k * Math.PI / 2) * (1 + 0.3 * Math.sin(k * Math.PI)); };

  // ================================================================= bubbles
  const bubMat = (tint = '#cfeeff') => new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: 0.26, roughness: 0.02, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 800], depthWrite: false, side: THREE.DoubleSide, emissive: tint, emissiveIntensity: 0.08 });
  const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false });
  const mkBub = (tint) => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.SphereGeometry(1, 32, 20), bubMat(tint), 0, 0, 0, g); const s = mesh(new THREE.SphereGeometry(0.16, 10, 8), shine, -0.45, 0.5, 0.62, g); s.scale.set(1, 1.6, 0.4); mesh(new THREE.SphereGeometry(0.07, 8, 6), shine, -0.25, 0.72, 0.62, g); return g; };
  const TINTS = ['#cfeeff', '#ffd0ec', '#e0d0ff', '#d0ffe8', '#fff0c0'];
  const popB = L.burst(36, '#dff4ff', 0.22, 9, 6, 8, 0.5, true);
  const popB2 = L.burst(36, '#ffd0ec', 0.22, 9, 6, 8, 0.5, true);
  // put a character inside a bubble: p = bubble center
  const inBub = (c, b, p, r, t, o = {}) => { b.visible = true; b.position.set(...p); b.scale.setScalar(r); b.rotation.y = t * 0.3; pose(c, { pos: [p[0], p[1] - 3.6, p[2]], rot: o.rot ?? 0, face: o.face || 'grin' }); c.armL.rotation.z = -0.6 - Math.sin(t * 3 + (o.i || 0)) * 0.2; c.armR.rotation.z = 0.6 + Math.sin(t * 3 + (o.i || 0)) * 0.2; c.legL.rotation.x = Math.sin(t * 2 + (o.i || 0)) * 0.3; c.legR.rotation.x = -Math.sin(t * 2 + (o.i || 0)) * 0.3; };

  // ================================================================= the machine
  const MC = H(-2, -20, 0);
  const mach = new THREE.Group(); mach.position.set(...MC); scene.add(mach);
  mesh(rb(10, 8, 7, 1.2), M('#ff8fc8', { roughness: 0.4 }), 0, 4, 0, mach);
  for (const [x, col] of [[-3.2, '#ffd23f'], [0, '#7ad7ff'], [3.2, '#9dff9a']]) mesh(new THREE.SphereGeometry(0.9, 16, 12), M(col, { emissive: col, emissiveIntensity: 0.4 }), x, 6.8, 3.5, mach);
  mesh(new THREE.SphereGeometry(4.2, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), bubMat('#e0f4ff'), 0, 8, 0, mach);
  for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.4 + (i % 3) * 0.25, 12, 10), bubMat(TINTS[i % 5]), Math.cos(i * 2) * 2, 9 + (i % 3) * 0.7, Math.sin(i * 2) * 2, mach);
  const ring = mesh(new THREE.TorusGeometry(3.2, 0.45, 12, 40), M('#ffd23f', { roughness: 0.3 }), 0, 7.5, 4.8, mach);
  mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.2, 12), M('#ffd23f'), 0, 5.2, 4.6, mach).rotation.x = 0.4;
  const btnBase = mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.5, 20), M('#ffffff'), 5.4, 3.2, 1.5, mach); btnBase.rotation.z = Math.PI / 2;
  const button = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.7, 20), M('#ff2a3a', { emissive: '#ff2a3a', emissiveIntensity: 0.3 }), 5.8, 3.2, 1.5, mach); button.rotation.z = Math.PI / 2;
  for (const x of [-3.5, 3.5]) mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.2, 12), M('#7ad7ff'), x, 0.6, 2.5, mach);
  const ms = L.board(9, 1.8, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const cols = ['#ff4d6d', '#ff9f1c', '#ffd23f', '#2ecc71', '#3a86ff', '#c77dff']; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; const txt = 'BUBBLES!'; let x = w / 2 - 300; for (let i = 0; i < txt.length; i++) { c.fillStyle = cols[i % 6]; c.fillText(txt[i], x + i * 86, h / 2 + 6); } }); mach.add(ms); ms.position.set(0, 2.6, 3.56); keep.push(ms);
  const RING = [MC[0], 7.5, MC[2] + 5.4];
  const BTN = [MC[0] + 6.2, 3.2, MC[2] + 1.5];
  const pressBtn = (k) => { button.position.x = 5.8 - 0.4 * k; };

  // ================================================================= bouncy castle (square) + school (x = 1200)
  const BC = H(0, 10, 0);
  { const g = new THREE.Group(); g.position.set(...BC); scene.add(g); const cols = ['#ff4d6d', '#ffd23f', '#3a86ff', '#2ecc71'];
    mesh(rb(26, 2.4, 20, 1), M('#3a86ff', { roughness: 0.6 }), 0, 1.2, 0, g);
    for (const [x, z, w, d] of [[0, -9.4, 26, 1.4], [-12.4, 0, 1.4, 20], [12.4, 0, 1.4, 20]]) for (let k = 0; k < 4; k++) mesh(rb(w, 1.4, d, 0.6), M(cols[k % 4], { roughness: 0.6 }), x, 3 + k * 1.3, z, g);
    for (const [x, z] of [[-12.4, -9.4], [12.4, -9.4], [-12.4, 9.4], [12.4, 9.4]]) { mesh(new THREE.CylinderGeometry(2, 2, 9, 16), M('#ffd23f', { roughness: 0.6 }), x, 4.5, z, g); mesh(new THREE.ConeGeometry(2.4, 3, 16), M('#ff4d6d', { roughness: 0.6 }), x, 10.5, z, g); }
    for (let k = 0; k < 2; k++) mesh(rb(1.4, 1.4, 20, 0.6), M(cols[(k + 2) % 4], { roughness: 0.6 }), 0, 0, 0, g).visible = false;
  }
  const CY = 2.5;
  const SCH = [1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...SCH); scene.add(g); const gr = mesh(new THREE.CircleGeometry(400, 48), M('#8fd06a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2;
    mesh(rb(34, 14, 12, 0.5), M('#ffd23f', { roughness: 0.5 }), 0, 7, -10, g); const roof = mesh(new THREE.CylinderGeometry(7.5, 7.5, 35, 3), M('#ff4d6d'), 0, 16.5, -10, g); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, 0.9);
    for (const x of [-12, -6, 6, 12]) mesh(rb(3.4, 3.4, 0.3, 0.2), M('#bfe9ff', { emissive: '#bfe9ff', emissiveIntensity: 0.2 }), x, 9, -3.9, g); mesh(rb(5, 7, 0.4, 0.2), M('#8a5a2b'), 0, 3.5, -3.9, g);
    const s = L.board(14, 2.6, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a86ff'; c.font = '700 150px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SCHOOL', w / 2, h / 2 + 8); }); g.add(s); s.position.set(0, 12.2, -3.8); keep.push(s);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; makeTree(Math.cos(a) * 60, Math.sin(a) * 50 - 10, 1.4, g); } }
  const teacher = V2.makeChar2({ skin: '#e0ac69', shirt: '#c77dff', pants: '#3d405b', hair: 'long', hairColor: '#5a3020', shoes: '#3a3a44', sole: '#1b1b1b', face: 'smile' }); prop(teacher.root);

  // ================================================================= bird, props
  const bird = L.bird(); const BS = 1.6;
  const birdAt = (p, rot = 0, t = 0, flap = true) => { bird.g.visible = true; bird.g.position.set(...p); bird.g.rotation.set(0, rot, 0); bird.g.scale.setScalar(BS); if (flap) bird.flap(t); else { bird.wl.rotation.z = 0.3; bird.wr.rotation.z = -0.3; } };
  const capB = prop(new THREE.Group()); scene.add(capB); mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.45, 16), M('#2a3a8a'), 0, 0.2, 0, capB); mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 16, 1, false, -Math.PI / 2, Math.PI), M('#1b1b1b'), 0, 0.02, 0.15, capB); mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#ffd23f'), 0, 0.3, 0.55, capB);
  const sparkle = L.burst(30, '#fff6a0', 0.16, 4, 4, 2, 0.8, true);
  const hatP = prop(mayor.hat.clone()); scene.add(hatP);
  const shoe = prop(new THREE.Group()); scene.add(shoe); mesh(rb(1.0, 0.8, 1.8, 0.3), M('#111111'), 0, 0, 0, shoe);
  const cookies = Array.from({ length: 5 }, () => { const c = prop(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.15, 14), M('#d9954a'), 0, 0, 0)); scene.add(c); return c; });
  const tearB = L.burst(16, '#6ec6ff', 0.1, 1.2, 1.5, 8, 0.6);

  // people
  const kids = [...crowd, ...K.extras(4, 6, 'grin')];
  const bubs = kids.map((_, i) => mkBub(TINTS[i % 5]));
  const hB = mkBub('#cfeeff'), gB = mkBub('#e0ffd0'), nB = mkBub('#ffd0ec'), mB = mkBub('#fff0c0');
  const giant = mkBub('#e8f4ff');
  // hover grid over the square
  const hov = (i, t, y = 20) => H(-14 + (i % 4) * 9.3 + Math.sin(t * 0.8 + i) * 0.6, -2 + Math.floor(i / 4) * 9, y + (i % 2) * 3 + Math.sin(t * 1.3 + i) * 0.5);
  const flock = (t, y = 20, skip = -1, s = 1) => kids.forEach((c, i) => { if (i === skip) return; inBub(c, bubs[i], hov(i, t, y), 4.4 * s, t, { i, rot: Math.sin(i) * 0.5 }); });
  const castleBounce = (t, k = 1) => kids.forEach((c, i) => { const x = -9 + (i % 4) * 6, z = -5 + Math.floor(i / 4) * 5.5; const b = Math.abs(Math.sin(t * 4.5 + i * 0.9)); pose(c, { pos: [BC[0] + x, CY + b * 4 * k, BC[2] + z], rot: Math.sin(i * 2) * 0.6, face: 'grin' }); c.armL.rotation.z = -2.4 * b - 0.3; c.armR.rotation.z = 2.4 * b + 0.3; c.legL.rotation.x = -0.4 * b; c.legR.rotation.x = 0.4 * b; });
  const HERO = H(6, 22);
  const calCard = (top, big, col = '#ff4d6d') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2.2) return; ctx.save(); ctx.translate(W / 2, H * 0.27); const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.scale(s, s); ctx.rotate(-0.05); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-250 * SC, -150 * SC, 500 * SC, 300 * SC, 40 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-250 * SC, -150 * SC, 500 * SC, 90 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${60 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(top, 0, -104 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${96 * SC}px Fredoka`; ctx.fillText(big, 0, 40 * SC); ctx.restore(); };
  const hearts = (ctx, lt, W, H, SC) => { const r = rand(5); for (let i = 0; i < 9; i++) { const x = W * (0.15 + r() * 0.7), y = H * (0.8 - ((lt * 0.25 + r()) % 1) * 0.6); ctx.save(); ctx.translate(x, y); ctx.scale(SC * (1 + r()), SC * (1 + r())); ctx.fillStyle = ['#ff70a6', '#ffd23f', '#7ad7ff'][i % 3]; ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-26, -12, -10, -30, 0, -14); ctx.bezierCurveTo(10, -30, 26, -12, 0, 10); ctx.fill(); ctx.restore(); } };
  const colorCard = (ctx, lt, W, H, SC) => { const k = Math.min(lt, 1.5); if (k < 0) return; const s = k < 0.12 ? easeOut(k / 0.12) : 1; ctx.save(); ctx.translate(W / 2, H * 0.22); ctx.scale(s, s); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 7 * SC; ctx.beginPath(); ctx.roundRect(-330 * SC, -120 * SC, 660 * SC, 240 * SC, 40 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${52 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Your favorite color?', 0, -55 * SC); ['#ff4d6d', '#ff9f1c', '#ffd23f', '#2ecc71', '#3a86ff', '#c77dff'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc((-250 + i * 100) * SC, 45 * SC, 36 * SC, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc((-262 + i * 100) * SC, 33 * SC, 9 * SC, 0, 7); ctx.fill(); }); ctx.restore(); };

  // ================================================================= shots
  const st = (light, o) => ({ light, center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  const sch = (o) => ({ light: 'candy', center: SCH, span: 40, fog: [90, 600], set() {}, ...o });
  // L0
  S(0, st('candy', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'wave', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8), overlay: hearts }));
  S(tw(0, 5), st('candy', { set(lt, u, t) { const b = bubs[0]; b.visible = true; b.position.set(RING[0], RING[1] + lt * 1.5, RING[2] + 1 + lt * 2); b.scale.setScalar(pin(lt, 0.2, 0.8) * 2.5); }, cam: orbit([MC[0], 6, MC[2]], 20, 9, 1.0, 1.9, 54, 6), overlay: pop('BUBBLE MACHINE', 0.5, 0.2, -0.06, 0.75, '#ff70a6') }));
  // L1 one bubble for every kid
  S(tw(1), st('candy', { set(lt, u, t) { const k = clamp(lt / 1.4); const b = bubs[1]; b.visible = true; b.position.set(RING[0], RING[1], RING[2] + 1 + k * 4); b.scale.setScalar(0.5 + k * 3.9); }, cam: () => ({ p: [RING[0] + 6, RING[1] + 1, RING[2] + 13], l: [RING[0], RING[1], RING[2] + 3], fov: 50 }), overlay: pop('BLOOOP', 0.5, 0.2, -0.06, 0.9, '#7ad7ff') }));
  S(tw(1, 4), st('candy', { set(lt, u, t) { flock(t, mix(6, 9, u)); }, cam: u => ({ p: H(mix(-4, 4, u), 40, 14), l: H(0, 6, 9), fov: 58 }), overlay: pop('1 KID = 1 BUBBLE', 0.5, 0.2, -0.06, 0.75, '#ffd23f') }));
  // L2 climb inside, float to school
  S(tw(2), st('candy', { set(lt, u, t) { const k = clamp((lt - 0.2) / 0.7); hB.visible = true; hB.position.set(...H(6, 14, 4.4)); hB.scale.setScalar(4.4); pose(hero, { pos: H(6, mix(20, 14, k)), rot: Math.PI, face: 'grin', walk: k < 1 ? 1.3 : 0, t }); }, cam: () => ({ p: H(12, 26, 5), l: H(6, 15, 4), fov: 52 }), overlay: pop('CLIMB IN', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(2, 3), st('candyHi', { set(lt, u, t) { flock(t, mix(8, 26, u)); inBub(hero, hB, H(6, 14, mix(8, 26, u) + 2), 4.4, t, { face: 'grin', rot: 0.3 }); }, cam: u => ({ p: H(4, 34, 3), l: H(2, 6, mix(10, 28, u)), fov: 62 }), overlay: pop('WHEEE', 0.5, 0.8, 0.06, 1.0, '#ff70a6') }));
  S(tw(2, 5), st('candyHi', { set(lt, u, t) { flock(t, 34); inBub(hero, hB, H(6, 14, 36), 4.4, t, { face: 'grin', rot: 0.3 }); }, cam: u => ({ p: H(mix(24, 30, u), 40, 46), l: H(0, 6, 32), fov: 58 }), overlay: pop('TO SCHOOL!', 0.5, 0.2, -0.06, 0.9, '#3a86ff') }));
  // L3 Gary's bubble too small, sideways
  const garySmall = (t, p) => { gB.visible = true; gB.position.set(...p); gB.scale.setScalar(3.1); gB.rotation.y = t * 0.3; pose(gary, { pos: [p[0] + 3.3, p[1], p[2]], rot: 0, face: 'tired' }); gary.root.rotation.z = Math.PI / 2; gary.armL.rotation.z = -0.2; gary.armR.rotation.z = 0.2; };
  S(tw(3), st('candyHi', { set(lt, u, t) { garySmall(t, H(0, 10, 22)); V2.talker(gary, t, 0, 'worried', 'idle', 3); gary.root.rotation.z = Math.PI / 2; }, cam: () => ({ p: H(1, 20, 22), l: H(0, 10, 22), fov: 50 }), overlay: pop('TOO SMALL', 0.5, 0.2, -0.06, 0.9, '#9dff9a') }));
  S(tw(3, 6), st('candyHi', { set(lt, u, t) { flock(t, 24); garySmall(t, H(mix(-14, 10, u), 18, 28)); }, cam: u => ({ p: H(mix(-6, 16, u), 34, 30), l: H(mix(-10, 12, u), 18, 28), fov: 52 }), overlay: pop('SIDEWAYS', 0.5, 0.2, 0.06, 0.95, '#ffffff') }));
  // L4 grandma's cookie bubble
  const nanBub = (t, p) => { inBub(grandma, nB, p, 4.6, t, { face: 'grin', rot: 0.2 }); cookies.forEach((c, i) => { c.visible = true; const a = t * 0.8 + i * 1.25; c.position.set(p[0] + Math.cos(a) * 2.6, p[1] + 1.2 + Math.sin(a * 1.3) * 1.2, p[2] + Math.sin(a) * 2.6); c.rotation.set(a, a * 0.7, 0); }); };
  S(tw(4), st('candyHi', { set(lt, u, t) { nanBub(t, H(-6, 12, 24)); V2.talker(grandma, t, 0, 'happy', 'idle', 4); }, cam: () => ({ p: H(-3, 24, 25), l: H(-6, 12, 24), fov: 50 }), overlay: K.all(hearts, pop('COOKIES', 0.5, 0.2, -0.06, 0.95, '#d9954a')) }));
  S(tw(4, 3), st('candyHi', { set(lt, u, t) { nanBub(t, H(-6, 12, 24)); grandma.head.rotation.x = -0.2; grandma.setFace(Math.sin(t * 6) > 0 ? 'happy' === 'x' ? 'grin' : 'grin' : 'sleep'); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y + 0.3, e.z + 4.8], l: [e.x, e.y + 0.2, e.z], fov: 46 }; }, overlay: pop('SNIFF SNIFF', 0.5, 0.2, 0.06, 0.8, '#ff70a6') }));
  // L5 one rule: no poking
  S(tw(5), st('candy', { set(lt, u, t) { flock(t, 22); }, cam: u => ({ p: H(0, 40, 18), l: H(0, 6, 22), fov: 58 }), overlay: calCard('RULE #1', 'NO POKING') }));
  S(tw(5, 5), st('candy', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'serious', 'hush', 2); hero.armR.rotation.x = -2.4; hero.armR.rotation.z = -Math.sin(t * 14) * 0.25 - 0.1; }, cam: faceCam(hero, 4.4, -0.3, 48, 0.6), overlay: pop('NO NO NO', 0.5, 0.2, -0.06, 0.9, '#ff4d6d') }));
  // L6 last Monday, a little bird
  const BP = H(-18, 14, 26);
  S(tw(6), st('candy', { set(lt, u, t) { flock(t, 22); birdAt([BP[0] - 10 + lt * 8, BP[1] + 6 - lt * 3, BP[2]], Math.PI / 2, t); }, cam: () => ({ p: [BP[0] - 6, BP[1] + 2, BP[2] + 12], l: [BP[0] - 4, BP[1] + 4, BP[2]], fov: 50 }), overlay: calCard('LAST', 'MONDAY', '#3a86ff') }));
  S(tw(6, 3), st('candy', { set(lt, u, t) { flock(t, 22); birdAt(BP, Math.PI / 2, t, false); bird.g.rotation.z = Math.sin(t * 6) * 0.1; }, cam: () => ({ p: [BP[0] - 3, BP[1] + 0.8, BP[2] + 3.5], l: [BP[0], BP[1], BP[2]], fov: 46 }), overlay: pop('TWEET', 0.5, 0.2, -0.06, 0.9, '#4aa3ff') }));
  S(tw(6, 6), st('candy', { set(lt, u, t) { flock(t, 22); birdAt(BP, Math.PI / 2, t, false); }, cam: u => ({ p: [BP[0] - 1.5, BP[1] + 0.5, BP[2] + 0.4], l: H(0, 6, 22), fov: mix(56, 46, u) }) }));
  // L7 ooh shiny
  S(tw(7), st('candy', { set(lt, u, t) { flock(t, 22); birdAt(BP, Math.PI / 2, t, false); bird.g.scale.setScalar(BS * (1 + Math.abs(Math.sin(t * 8)) * 0.08)); sparkle.update(lt % 0.8, [BP[0] + 1.2, BP[1] + 0.5, BP[2] + 0.4]); }, cam: () => ({ p: [BP[0] + 3.4, BP[1] + 0.6, BP[2] + 1.2], l: [BP[0], BP[1] + 0.2, BP[2]], fov: 46 }), overlay: K.all((ctx, lt, W, H, SC) => pop('OOH...', 0.5, 0.2, -0.06, 0.9, '#ffffff')(ctx, lt, W, H, SC), (ctx, lt, W, H, SC) => pop('SHINY!', 0.5, 0.3, 0.08, 1.1, '#ffd23f')(ctx, lt - (tw(7, 4) - tw(7)), W, H, SC)) }));
  // L8 poke pop poke pop
  const pokeShot = (i, popAt, col) => st('candy', { set(lt, u, t) { const k = clamp(lt / popAt); kids.forEach((c, j) => { if (j === i && lt > popAt) return; if (j < i && j % 3 === 0) return; inBub(c, bubs[j], hov(j, t, 22), 4.4, t, { i: j }); }); const tp = hov(i, t, 22); birdAt([tp[0] - 4.6 * (1 - k) - 4.4, tp[1] + 0.5, tp[2] + 0.5], Math.PI / 2, t); if (lt > popAt) (i % 2 ? popB2 : popB).update(lt - popAt, tp); }, cam: () => { const tp = hov(i, 0, 22); return { p: [tp[0] - 3, tp[1] + 2, tp[2] + 14], l: [tp[0] - 2, tp[1], tp[2]], fov: 50 }; }, shake: 0.04 });
  S(tw(8), { ...pokeShot(5, 0.25), overlay: pop('POKE', 0.5, 0.2, -0.08, 1.0, '#ffffff') });
  S(tw(8, 1), { ...pokeShot(5, -1), cam: () => { const tp = hov(5, 0, 22); return { p: [tp[0] + 4, tp[1] - 2, tp[2] + 12], l: tp, fov: 52 }; }, overlay: pop('POP!', 0.5, 0.2, 0.08, 1.3, '#ff70a6') });
  S(tw(8, 2), { ...pokeShot(6, 0.25), overlay: pop('POKE', 0.5, 0.2, 0.08, 1.0, '#ffffff') });
  S(tw(8, 3), { ...pokeShot(6, -1), cam: () => { const tp = hov(6, 0, 22); return { p: [tp[0] - 4, tp[1] - 2, tp[2] + 12], l: tp, fov: 52 }; }, overlay: pop('POP!', 0.5, 0.2, -0.08, 1.3, '#7ad7ff') });
  // L9 everybody fell down onto the bouncy castle
  S(tw(9), st('candyHi', { set(lt, u, t) { kids.forEach((c, i) => { const p = hov(i, t, 22); pose(c, { pos: [p[0], p[1] - 3.6 - lt * lt * 9, p[2]], rot: Math.sin(i) * 0.5, face: 'shock' }); c.armL.rotation.z = -2.6 - Math.sin(t * 20 + i) * 0.4; c.armR.rotation.z = 2.6 + Math.sin(t * 20 + i) * 0.4; }); }, cam: u => ({ p: H(0, 40, 26), l: H(0, 8, mix(18, 8, u)), fov: 60 }), overlay: pop('AAAAH', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(9, 4), st('candy', { set(lt, u, t) { castleBounce(t, clamp(lt / 0.3)); }, cam: u => ({ p: H(mix(-20, -14, u), 36, 16), l: H(0, 8, 2), fov: 56 }), overlay: pop('BOUNCY CASTLE', 0.5, 0.2, 0.06, 0.8, '#ff4d6d') }));
  // L10 boing x3
  S(tw(10), st('candy', { set(lt, u, t) { castleBounce(t); }, cam: () => ({ p: H(-6, 22, 5), l: H(-4, 8, 6), fov: 52 }), overlay: pop('BOING!', 0.3, 0.22, -0.12, 1.0, '#ffd23f') }));
  S(tw(10, 1), st('candy', { set(lt, u, t) { castleBounce(t); }, cam: () => ({ p: H(8, 24, 3), l: H(4, 8, 7), fov: 54 }), overlay: pop('BOING!', 0.7, 0.26, 0.12, 1.1, '#3a86ff') }));
  S(tw(10, 2), st('candy', { set(lt, u, t) { castleBounce(t); }, cam: u => ({ p: H(0, 4, 22), l: H(0, 8, 2), fov: 60 }), overlay: pop('BOING!', 0.5, 0.2, 0, 1.3, '#2ecc71') }));
  // L11 the mayor bounced: hat, shoe
  const mayBounce = (t, face = 'shock') => { const b = Math.abs(Math.sin(t * 4)); pose(mayor, { pos: [BC[0] + 2, CY + b * 6, BC[2] + 6], rot: 0, face }); mayor.armL.rotation.z = -2.6 * b; mayor.armR.rotation.z = 2.6 * b; };
  S(tw(11), st('candy', { set(lt, u, t) { castleBounce(t); mayBounce(t); }, cam: () => ({ p: [BC[0] + 4, CY + 6, BC[2] + 20], l: [BC[0] + 2, CY + 5, BC[2] + 6], fov: 50 }), overlay: pop('EVEN THE MAYOR', 0.5, 0.2, -0.06, 0.75, '#ffffff') }));
  S(tw(11, 4), st('candy', { set(lt, u, t) { mayBounce(t, 'shock'); mayor.hat.visible = false; hatP.visible = true; const h = wpos(mayor.head, [0, 1.4, 0]); hatP.position.set(h.x + lt * 3, h.y + lt * 8 - lt * lt * 2, h.z); hatP.rotation.set(lt * 6, 0, lt * 4); }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 2, e.y + 1, e.z + 9], l: [e.x + 1, e.y + 2, e.z], fov: 54 }; }, overlay: pop('HAT!', 0.5, 0.2, -0.06, 1.1, '#ffffff') }));
  S(tw(11, 8), st('candy', { set(lt, u, t) { mayBounce(t, 'frown'); mayor.hat.visible = false; shoe.visible = true; const f = wpos(mayor.legR, [0, -1.8, 0]); shoe.position.set(f.x - lt * 4, f.y + lt * 7 - lt * lt * 3, f.z + lt * 2); shoe.rotation.set(lt * 8, lt * 3, 0); }, cam: () => ({ p: [BC[0] - 2, CY + 4, BC[2] + 18], l: [BC[0], CY + 5, BC[2] + 6], fov: 54 }), overlay: pop('AND A SHOE', 0.5, 0.2, 0.06, 0.95, '#ffd23f') }));
  // L12 bird is sorry
  const BM = [MC[0] + 7.5, 5.4, MC[2] + 4];
  S(tw(12), st('candy', { set(lt, u, t) { birdAt(BM, -Math.PI / 2 + 0.6, t, false); bird.g.rotation.x = 0.35; tearB.update(lt % 0.6, [BM[0] - 0.4, BM[1] + 0.5, BM[2] + 1.2]); }, cam: () => ({ p: [BM[0] - 1.8, BM[1] + 0.8, BM[2] + 3.4], l: BM, fov: 44 }), overlay: pop('SORRY...', 0.5, 0.2, -0.06, 0.9, '#7ad7ff') }));
  S(tw(12, 4), st('candy', { set(lt, u, t) { castleBounce(t * 0.3, 0.2); birdAt(BM, -Math.PI / 2 + 0.6, t, false); bird.g.rotation.x = 0.35; }, cam: orbit(BM, 5, BM[1] + 1, 0.6, 1.4, 48), overlay: pop('VERY VERY SORRY', 0.5, 0.2, 0.06, 0.7, '#7ad7ff') }));
  // L13 pressed the big red button
  S(tw(13), st('candy', { set(lt, u, t) { const k = clamp(lt / 0.8); birdAt([BTN[0] + 3 - k * 2, BTN[1] + 2 + Math.abs(Math.sin(lt * 9)) * 0.8, BTN[2] + 1], -Math.PI / 2, t, k < 1); }, cam: () => ({ p: [BTN[0] + 5, BTN[1] + 4, BTN[2] + 9], l: [BTN[0] + 1, BTN[1] + 1, BTN[2]], fov: 50 }), overlay: pop('HOP HOP', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(13, 4), st('candy', { set(lt, u, t) { const k = lt > 0.3 && lt < 0.7 ? 1 : 0; pressBtn(k); birdAt([BTN[0] + 1.2 + (k ? -0.3 : 0), BTN[1] + 0.3, BTN[2] + 0.2], -Math.PI / 2, t, false); bird.g.rotation.z = k * 0.3; }, cam: () => ({ p: [BTN[0] + 3.5, BTN[1] + 2, BTN[2] + 4.5], l: BTN, fov: 44 }), overlay: (ctx, lt, W, H, SC) => pop('CLICK', 0.5, 0.2, -0.08, 1.1, '#ff2a3a')(ctx, lt - 0.3, W, H, SC) }));
  // L14 biggest bubble ever
  const GB = (k) => [RING[0], RING[1] + k * 20, RING[2] + 2 + k * 26];
  S(tw(14), st('candy', { set(lt, u, t) { const k = clamp(lt / 1.8); giant.visible = true; giant.position.set(...GB(k)); giant.scale.setScalar(1 + k * 26); }, cam: u => ({ p: H(mix(16, 24, u), 50, 10), l: [RING[0], RING[1] + 10, RING[2] + 10], fov: 62 }), shake: 0.05, overlay: pop('BLOOOOOOP', 0.5, 0.2, -0.06, 0.95, '#7ad7ff') }));
  // L15 big enough for the whole town
  const townBub = (t, c0, r = 28) => { giant.visible = true; giant.position.set(...c0); giant.scale.setScalar(r); giant.rotation.y = t * 0.1; const all = [...kids, hero, gary, grandma, mayor]; all.forEach((c, i) => { const a = i * 2.4; const rr = 4 + (i % 4) * 3.5; pose(c, { pos: [c0[0] + Math.cos(a) * rr, c0[1] - 8 + (i % 3) * 3 + Math.sin(t * 1.5 + i) * 0.6, c0[2] + Math.sin(a) * rr], rot: a + Math.PI, face: 'grin' }); c.armL.rotation.z = -2.4; c.armR.rotation.z = 2.4 + Math.sin(t * 6 + i) * 0.2; }); mayor.hat.visible = false; };
  S(tw(15), st('candyHi', { set(lt, u, t) { townBub(t, H(0, 8, mix(18, 24, u))); }, cam: u => ({ p: H(0, mix(70, 60, u), 22), l: H(0, 8, 20), fov: 58 }), overlay: pop('THE WHOLE TOWN!', 0.5, 0.2, -0.06, 0.8, '#ff70a6') }));
  // L16 floated to school together
  S(tw(16), st('candyHi', { set(lt, u, t) { townBub(t, H(mix(-20, 20, u), 0, 60)); }, cam: u => ({ p: H(mix(-30, 10, u), 70, 50), l: H(mix(-20, 20, u), 0, 56), fov: 60 }), overlay: hearts }));
  S(tw(16, 4), sch({ set(lt, u, t) { const k = ease(clamp(lt / 1.2)); townBub(t, [SCH[0] + mix(-40, 0, k), mix(50, 28, k), SCH[2] + 22]); pose(teacher, { pos: [SCH[0], 0.1, SCH[2] - 1], rot: 0, face: 'open' }); teacher.root.visible = true; }, cam: u => ({ p: [SCH[0] + 10, 10, SCH[2] + 80], l: [SCH[0], 18, SCH[2]], fov: 58 }), overlay: pop('SCHOOL!', 0.5, 0.2, 0.06, 0.9, '#3a86ff') }));
  // L17 teacher confused
  S(tw(17), sch({ set(lt, u, t) { teacher.root.visible = true; pose(teacher, { pos: [SCH[0], 0.1, SCH[2] - 1], rot: 0, face: 'open' }); V2.talker(teacher, t, 0, 'shock', 'think', 5); teacher.head.rotation.z = Math.sin(t * 3) * 0.15; townBub(t, [SCH[0], 28, SCH[2] + 22]); }, cam: () => { const e = wpos(teacher.head, [0, 0, 0]); return { p: [e.x + 1, e.y - 0.3, e.z + 5.5], l: [e.x, e.y - 0.3, e.z], fov: 46 }; }, overlay: K.all(pop('?', 0.3, 0.22, -0.2, 1.4, '#ffd23f'), (ctx, lt, W, H, SC) => pop('?', 0.7, 0.26, 0.2, 1.2, '#ff70a6')(ctx, lt - 0.3, W, H, SC), (ctx, lt, W, H, SC) => pop('?', 0.5, 0.16, 0, 1.6, '#7ad7ff')(ctx, lt - 0.6, W, H, SC)) }));
  // L18 the bird is our bubble guard
  const BG = [MC[0], 10.6, MC[2] + 1];
  const guard = (t) => { birdAt(BG, 0, t, false); capB.visible = true; capB.position.set(BG[0], BG[1] + 0.95 * BS, BG[2] + 0.4 * BS); capB.scale.setScalar(BS * 0.8); };
  S(tw(18), st('candy', { set(lt, u, t) { guard(t); }, cam: u => ({ p: [BG[0] + 2, BG[1] + 1, BG[2] + mix(6, 4.5, u)], l: [BG[0], BG[1] + 0.6, BG[2]], fov: 46 }), overlay: calCard('OFFICIAL', 'BUBBLE GUARD', '#2a3a8a') }));
  // L19 it only says pop sometimes
  S(tw(19), st('candy', { set(lt, u, t) { guard(t); bird.g.rotation.x = Math.sin(t * 10) * 0.08; flock(t, 16); }, cam: () => ({ p: [BG[0] + 4, BG[1] + 2, BG[2] + 6], l: [BG[0], BG[1] + 0.5, BG[2]], fov: 50 }), overlay: (ctx, lt, W, H, SC) => pop('pop!', 0.5, 0.24, -0.1, 1.2, '#ff70a6')(ctx, lt - (tw(19, 3) - tw(19)), W, H, SC) }));
  S(tw(19, 5), st('candy', { set(lt, u, t) { kids.forEach((c, i) => { pose(c, { pos: H(-12 + (i % 6) * 5, 4 + Math.floor(i / 6) * 6), rot: Math.PI + Math.sin(i) * 0.3, face: 'grin' }); c.body.rotation.x = Math.sin(t * 14 + i) * 0.08; c.armL.rotation.z = -0.8; c.armR.rotation.z = 0.8; }); }, cam: cam(H(-10, -8, 6), H(-8, -10, 6), H(0, 8, 5), 54), overlay: pop('HA HA HA', 0.5, 0.2, -0.06, 1.0, '#ffd23f') }));
  // L20-21 CTA (spoken)
  S(tw(20), st('candy', { set(lt, u, t) { inBub(hero, hB, [HERO[0], 4.6, HERO[2]], 4.6, t, { face: 'grin', rot: 0.2 }); K.T(hero, t, 'happy', 'point', 6); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + Math.sin(0.2) * (9 - u), e.y - 0.3, e.z + Math.cos(0.2) * (9 - u)], l: [e.x, e.y - 0.8, e.z], fov: 50 }; }, overlay: K.all(hearts, K.follow(0.05)) }));
  S(tw(21), st('candy', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'both', 7); flock(t, 16); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 1.5, e.z], fov: 52 }; }, overlay: colorCard }));

  return K.finalize(['bubble', 'machine', 'kid', 'float', 'school', 'gary', 'small', 'sideways', 'cookies', 'rule', 'poking', 'bird', 'shiny', 'poke', 'pop', 'bouncy', 'castle', 'boing', 'mayor', 'hat', 'shoe', 'sorry', 'button', 'biggest', 'whole', 'town', 'teacher', 'confused', 'guard', 'funny', 'follow', 'color'], () => { keep.forEach(o => (o.visible = true)); mayor.hat.visible = true; pressBtn(0); bird.g.rotation.set(0, 0, 0); [gary, mayor, grandma, hero, teacher, ...kids].forEach(c => { c.root.rotation.set(0, 0, 0); c.body.rotation.x = 0; c.head.rotation.set(0, 0, 0); }); });
}
