// Episode (short): "ice cream never melts — it runs away" — Gary only buys broccoli now. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, easeOut, clamp, rand, hero, gary, grandma, crowd, mesh, rb, M, scene, prop, PRESETS, V2 } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.icy = { top: '#4aa8ff', bot: '#ffe6f4', sun: '#fff4e8', sunI: 2.8, hs: '#e8f4ff', hg: '#8fcf6a', hI: 1.3, fog: '#f0e8ff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];

  // ================================================================= ice cream creatures
  const eye = (g, x, y, z) => { mesh(new THREE.SphereGeometry(0.17, 10, 8), M('#ffffff'), x, y, z, g); mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#1b1b1b'), x, y, z + 0.1, g); };
  const SC = ['#ff9fc8', '#9ff0c8', '#8a5a3a', '#fff0b0', '#c8a8ff'];
  const mkCone = (i) => { const g = prop(new THREE.Group()); scene.add(g); const c = mesh(new THREE.ConeGeometry(0.55, 1.5, 14), M('#e0a860', { roughness: 0.8 }), 0, 0.75, 0, g); c.rotation.x = Math.PI; mesh(new THREE.SphereGeometry(0.62, 16, 12), M(SC[i % 5], { roughness: 0.6 }), 0, 1.75, 0, g); mesh(new THREE.SphereGeometry(0.16, 10, 8), M('#e63946'), 0, 2.45, 0, g); g.face = new THREE.Group(); g.add(g.face); eye(g.face, -0.2, 1.85, 0.5); eye(g.face, 0.2, 1.85, 0.5); g.legs = [-0.2, 0.2].map(x => { const l = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), M('#e0a860'), x, -0.25, 0, g); return l; }); g.feet = g.legs.map((l, k) => mesh(new THREE.SphereGeometry(0.12, 8, 6), M('#1b1b1b'), k ? 0.2 : -0.2, -0.55, 0.06, g)); return g; };
  const cones = Array.from({ length: 8 }, (_, i) => mkCone(i));
  // alive = show eyes/legs; run = leg cycle
  const coneAt = (g, p, rot = 0, s = 1, alive = true, t = 0, run = 0) => { g.visible = true; g.position.set(...p); g.rotation.set(0, rot, run ? Math.sin(t * 18) * 0.12 : 0); g.scale.setScalar(s); g.face.visible = alive; g.legs.forEach((l, k) => { l.visible = alive; l.rotation.x = run ? Math.sin(t * 18 + k * Math.PI) * 0.7 : 0; }); g.feet.forEach((f, k) => { f.visible = alive; f.position.z = 0.06 + (run ? Math.sin(t * 18 + k * Math.PI) * 0.3 : 0); }); if (run) g.position.y += Math.abs(Math.sin(t * 18)) * 0.25 * s; };
  const hand = (c) => wpos(c.armR, [0, -2.2, 0.4]).toArray();
  const holdCone = (c, g, t, alive = false, s = 1.2) => { c.armR.rotation.x = -1.3; const h = hand(c); coneAt(g, [h[0], h[1] - 0.6, h[2]], c.root.rotation.y, s, alive, t); };
  // stand
  const STD = H(-10, 6, 0);
  { const g = new THREE.Group(); g.position.set(...STD); g.rotation.y = Math.PI / 2; scene.add(g); mesh(rb(8, 3.6, 3, 0.3), M('#ffffff'), 0, 1.8, 0, g); for (let i = 0; i < 5; i++) mesh(rb(1.6, 3.62, 3.02, 0.1), M(i % 2 ? '#ff9fc8' : '#ffffff'), -3.2 + i * 1.6, 1.8, 0, g); for (const x of [-3.6, 3.6]) mesh(new THREE.CylinderGeometry(0.15, 0.15, 5, 8), M('#d8d8e0'), x, 6, 0, g); mesh(rb(9, 0.5, 4, 0.2), M('#ff70a6'), 0, 8.6, 0, g); const s = L.board(7, 1.6, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4d6d'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ICE CREAM', w / 2, h / 2 + 6); }); g.add(s); s.position.set(0, 9.7, 0.4); keep.push(s); }
  // butterfly net
  const net = prop(new THREE.Group()); scene.add(net); mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.5, 8), M('#8a5a2b'), 0, 2.25, 0, net); const hoop = mesh(new THREE.TorusGeometry(1.1, 0.07, 6, 24), M('#d8d8e0'), 0, 5.4, 0, net); const bag = mesh(new THREE.ConeGeometry(1.1, 2.2, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, side: THREE.DoubleSide }), 0, 5.4, -1.1, net); bag.rotation.x = Math.PI / 2 + Math.PI;
  // broccoli
  const broc = prop(new THREE.Group()); scene.add(broc); mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.2, 10), M('#9ad07a'), 0, 0.6, 0, broc); { const r = rand(4); for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.45 + r() * 0.2, 10, 8), M('#2e8b3a', { roughness: 0.9 }), (r() - 0.5) * 1.2, 1.5 + r() * 0.6, (r() - 0.5) * 1.0, broc); }
  eye(broc, -0.25, 1.75, 0.62); eye(broc, 0.25, 1.75, 0.62); const browMat = M('#1b1b1b'); const bl = mesh(new THREE.BoxGeometry(0.34, 0.07, 0.06), browMat, -0.25, 2.0, 0.72, broc); bl.rotation.z = -0.4; const br = mesh(new THREE.BoxGeometry(0.34, 0.07, 0.06), browMat, 0.25, 2.0, 0.72, broc); br.rotation.z = 0.4;
  const plate = new THREE.Group(); scene.add(plate);
  const TBL = H(8, 12, 0); { const g = new THREE.Group(); g.position.set(...TBL); scene.add(g); mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.3, 24), M('#ffffff'), 0, 3.0, 0, g); mesh(new THREE.CylinderGeometry(0.25, 0.25, 3, 10), M('#d8d8e0'), 0, 1.5, 0, g); mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 20), M('#e8f4ff'), 0, 3.2, 0, g); }
  const BR = [TBL[0], 3.25, TBL[2]];
  const sweat = L.burst(12, '#8fd0ff', 0.12, 1.5, 2, 6, 0.6);
  const kids = crowd.slice(0, 5);
  const HERO = H(6, 22);

  const st = (o) => ({ light: 'icy', center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  // L0
  S(0, st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); holdCone(hero, cones[0], t); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 5), st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); holdCone(hero, cones[0], t); }, cam: () => { const p = cones[0].position; return { p: [p.x + 1.2, p.y + 1.8, p.z + 4], l: [p.x, p.y + 1.4, p.z], fov: 44 }; }, overlay: pop('NEVER MELTS', 0.5, 0.2, -0.06, 0.85, '#7ad7ff') }));
  // L1 it runs away
  S(tw(1), st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: lt > 0.5 ? 'shock' : 'smile' }); hero.armR.rotation.x = -1.3; const h = hand(hero); const k = clamp((lt - 0.4) / 0.4); coneAt(cones[0], [h[0] + k * 2, h[1] - 0.6 + Math.sin(k * Math.PI) * 1.5 - k * (h[1] - 0.7), h[2] + k * 1.5], 0.2, 1.2, lt > 0.2, t, k >= 1 ? 1 : 0); if (k >= 1) cones[0].position.x += (lt - 0.8) * 8; }, cam: () => ({ p: [HERO[0] + 2, 6, HERO[2] + 8], l: [HERO[0] + 2, 3.5, HERO[2]], fov: 52 }), overlay: (ctx, lt, W, H, SC) => pop('RUNS AWAY', 0.5, 0.2, -0.06, 0.95, '#ff70a6')(ctx, lt - 0.3, W, H, SC) }));
  // L2 buy a cone, eat it fast
  S(tw(2), st({ set(lt, u, t) { const c = kids[0]; pose(c, { pos: [STD[0] + 3.5, 0.1, STD[2]], rot: Math.PI / 2 + 0.6, face: 'grin' }); V2.talker(c, t, Math.abs(Math.sin(t * 16)) * 0.9, 'happy', 'idle', 2); c.armR.rotation.x = -2.0; const h = hand(c); coneAt(cones[1], [h[0], h[1] - 0.4, h[2]], c.root.rotation.y, 1.2 * (1 - clamp(lt / 1.8) * 0.7), false, t); }, cam: () => { const e = wpos(kids[0].head, [0, 0, 0]); return { p: [STD[0] + 9, 6, STD[2] + 5], l: [STD[0] + 3.5, 4.5, STD[2]], fov: 50 }; }, overlay: K.all(K.speed, pop('EAT FAST!', 0.5, 0.2, -0.06, 1.0, '#ffd23f')) }));
  // L3 jumps out of your hand, runs down the street
  S(tw(3), st({ set(lt, u, t) { const c = kids[1]; pose(c, { pos: [STD[0] + 4, 0.1, STD[2] + 4], rot: Math.PI / 2 + 0.4, face: lt > 0.4 ? 'shock' : 'grin' }); c.armR.rotation.x = -1.3; const h = hand(c); const k = clamp((lt - 0.2) / 0.5); coneAt(cones[2], [h[0] + k * 2.5, h[1] - 0.6 + Math.sin(k * Math.PI) * 2 - k * (h[1] - 0.7), h[2] + k], 1.6, 1.4, true, t, k >= 1 ? 1 : 0); }, cam: () => ({ p: [STD[0] + 6, 5, STD[2] + 13], l: [STD[0] + 5.5, 3, STD[2] + 4.5], fov: 54 }), overlay: (ctx, lt, W, H, SC) => pop('BOING', 0.5, 0.2, -0.06, 1.0, '#ffffff')(ctx, lt - 0.2, W, H, SC) }));
  S(tw(3, 7), st({ set(lt, u, t) { cones.slice(1, 7).forEach((g, i) => coneAt(g, H(-4 + (i % 3) * 3, mix(10, 30, u) + i * 1.3, 0.6), 0, 1.6, true, t + i * 0.2, 1)); }, cam: u => ({ p: H(0, mix(10, 30, u) + 12, 1.8), l: H(0, mix(10, 30, u), 1.4), fov: 54 }), overlay: pop('BYE!', 0.5, 0.2, 0.06, 1.1, '#ff70a6') }));
  // L4 grandma's butterfly net
  S(tw(4), st({ set(lt, u, t) { const gp = H(0, 20); pose(grandma, { pos: gp, rot: 0, face: 'grin' }); grandma.armR.rotation.x = -1.2 - Math.sin(clamp(lt / 0.8) * Math.PI) * 1.2; net.visible = true; net.position.copy(wpos(grandma.armR, [0, -2.1, 0.3])); net.rotation.set(-0.9 + Math.sin(clamp(lt / 0.8) * Math.PI) * 0.9, 0, 0); const k = clamp(lt / 0.8); if (k < 1) coneAt(cones[3], H(1, mix(30, 25, k), 0.6), Math.PI, 1.6, true, t, 1); else { const hp = hoop.getWorldPosition(new THREE.Vector3()); coneAt(cones[3], [hp.x, hp.y - 1, hp.z], 0, 1.4, true, t, 0); cones[3].rotation.z = Math.sin(t * 20) * 0.3; } }, cam: () => ({ p: H(6, 34, 5), l: H(0, 22, 4), fov: 54 }), overlay: (ctx, lt, W, H, SC) => pop('GOTCHA', 0.5, 0.2, -0.06, 1.0, '#ffd23f')(ctx, lt - 0.8, W, H, SC) }));
  // L5 Gary never catches his
  S(tw(5), st({ set(lt, u, t) { const z = mix(8, 24, u); pose(gary, { pos: H(2, z), rot: 0, face: 'frown', walk: 2.2, t }); gary.armR.rotation.x = -2.4; gary.armL.rotation.x = -2.0; coneAt(cones[4], H(2.5, z + 4 + lt * 2, 0.6), 0, 1.6, true, t, 1); }, cam: u => { const z = mix(8, 24, u); return { p: H(9, z + 10, 4), l: H(2, z + 2, 3), fov: 54 }; }, overlay: pop('NOPE', 0.5, 0.2, 0.06, 1.0, '#ff4d6d') }));
  // L6 now he only buys broccoli
  S(tw(6), st({ set(lt, u, t) { pose(gary, { pos: [STD[0] + 3.5, 0.1, STD[2] - 1], rot: Math.PI / 2 + 0.5, face: 'tired' }); V2.talker(gary, t, 0, 'worried', 'idle', 3); gary.armR.rotation.x = -1.3; const h = hand(gary); broc.visible = true; broc.position.set(h[0], h[1] - 0.6, h[2]); broc.rotation.set(0, gary.root.rotation.y, 0); broc.scale.setScalar(1); }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 5.3, e.y - 1.5, e.z - 2.9], l: [e.x + 1, e.y - 2.2, e.z - 0.5], fov: 50 }; }, overlay: (ctx, lt, W, H, SC) => pop('BROCCOLI', 0.5, 0.2, -0.06, 1.0, '#2e8b3a')(ctx, lt - 0.7, W, H, SC) }));
  // L7 broccoli doesn't run. it sits there. judging him.
  const brocTable = (s = 1.4) => { broc.visible = true; broc.position.set(...BR); broc.rotation.set(0, 0, 0); broc.scale.setScalar(s); };
  S(tw(7), st({ set(lt, u, t) { brocTable(); pose(gary, { pos: [TBL[0], 0.1, TBL[2] + 5], rot: Math.PI, face: 'tired' }); }, cam: () => ({ p: [TBL[0] + 6, 5.5, TBL[2] + 5], l: [TBL[0], 3.8, TBL[2] + 1], fov: 50 }), overlay: pop("DOESN'T RUN", 0.5, 0.2, -0.06, 0.85, '#ffffff') }));
  S(tw(7, 3), st({ set(lt, u, t) { brocTable(); }, cam: u => ({ p: [BR[0], BR[1] + 2.6, BR[2] + mix(6, 4.2, ease(u))], l: [BR[0], BR[1] + 2.4, BR[2]], fov: 44 }), overlay: pop('...', 0.5, 0.2, 0, 1.2, '#ffffff') }));
  S(tw(7, 7), st({ set(lt, u, t) { brocTable(); pose(gary, { pos: [TBL[0], 0.1, TBL[2] + 5], rot: Math.PI, face: 'shock' }); V2.talker(gary, t, 0, 'worried', 'idle', 3); gary.root.rotation.z = Math.sin(t * 30) * 0.02; sweat.update(lt % 0.6, wpos(gary.head, [0.8, 1.2, 0]).toArray()); }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y - 0.6, e.z - 5.2], l: [e.x, e.y - 0.2, e.z], fov: 48 }; }, overlay: pop('JUDGING', 0.5, 0.2, 0.06, 1.0, '#2e8b3a') }));
  // L8 CTA
  S(tw(8), st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 6); hero.armR.rotation.x = -1.3; const h = hand(hero); const k = clamp((lt - 1.6) / 0.4); coneAt(cones[5], [h[0] + k * 2, h[1] - 0.6 - k * (h[1] - 0.7), h[2] + k], 0.2, 1.2, true, t, k >= 1 ? 1 : 0); if (k >= 1) cones[5].position.x += (lt - 2.0) * 8; }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 0.5, e.z], fov: 54 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['ice', 'cream', 'melts', 'runs', 'away', 'fast', 'jumps', 'street', 'grandma', 'net', 'gary', 'never', 'broccoli', 'judging', 'follow'], () => { keep.forEach(o => (o.visible = true)); [gary, hero, grandma, ...kids].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }); });
}
