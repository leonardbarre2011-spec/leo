// Storytime #1 — "the fancy castle school". Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all, popAt, fxAt } = K;
  PRESETS.stormK = { top: '#1a1a2a', bot: '#4a4a5a', sun: '#9aa0c0', sunI: 0.7, hs: '#6a7090', hg: '#2a2a30', hI: 1.1, fog: '#3a3a48', elev: 0.9, az: -0.6, night: true, exp: 1.25 };

  // ================================================================= CASTLE SCHOOL (x = 1200)
  const CS = [1200, 0, 0];
  const brick = canvasTex(256, 256, (g) => { g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a89e8a'; g.lineWidth = 4; for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < 256; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(6, 4);
  const stone = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.9 });
  const keep = []; // boards to show each frame
  { const g = new THREE.Group(); g.position.set(...CS); scene.add(g);
    const gr = mesh(new THREE.PlaneGeometry(700, 700), M('#6fbf5a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    const path = mesh(new THREE.PlaneGeometry(8, 70), M('#e6d6b4'), 0, 0.03, 30, g); path.rotation.x = -Math.PI / 2; path.castShadow = false;
    mesh(new THREE.BoxGeometry(44, 22, 20), stone, 0, 11, -12, g);
    for (let x = -21; x <= 21; x += 3) mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), stone, x, 22.8, -2.2, g);
    for (const [x, z] of [[-24, -2], [24, -2], [-24, -22], [24, -22]]) { mesh(new THREE.CylinderGeometry(5, 5.4, 32, 20), stone, x, 16, z, g); mesh(new THREE.ConeGeometry(6.2, 10, 20), M('#2a4a9a'), x, 37, z, g); const fl = mesh(new THREE.BoxGeometry(2.4, 1.4, 0.1), M('#e63946'), x + 1.2, 44, z, g); }
    mesh(new THREE.CylinderGeometry(6, 6, 30, 24), stone, 0, 33, -12, g); mesh(new THREE.ConeGeometry(7.5, 13, 24), M('#2a4a9a'), 0, 54.5, -12, g);
    const gate = mesh(rb(8, 10, 0.6, 0.3), M('#5a3a1a'), 0, 5, -1.9, g);
    for (let i = 0; i < 6; i++) for (const y of [8, 15]) { const w = mesh(new THREE.BoxGeometry(2, 3, 0.3), new THREE.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffb84a', emissiveIntensity: 0.4 }), -17 + i * 6.8 + (i > 2 ? 0 : 0), y, -1.9, g); if (Math.abs(-17 + i * 6.8) < 5) w.visible = false; }
    L.banner(g, -8, 17, -1.7, 0, 'A', '#2a4a9a'); L.banner(g, 8, 17, -1.7, 0, 'A', '#2a4a9a');
    for (const x of [-12, 12]) for (let z = 6; z < 60; z += 9) L.planter(g, x, 0, z, 6, Math.PI / 2);
    mesh(new THREE.CylinderGeometry(5, 5.4, 1.2, 24), M('#e8e2d6'), 0, 0.6, 24, g); mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.4, 24), M('#4fc3f7', { roughness: 0.1 }), 0, 1.1, 24, g); mesh(new THREE.CylinderGeometry(0.6, 0.8, 4, 10), M('#e8e2d6'), 0, 2.6, 24, g);
    for (let i = 0; i < 5; i++) L.cherryTree(g, (i % 2 ? 1 : -1) * (30 + (i % 3) * 8), 10 + i * 8, 1.3);
    const sign = L.board(16, 2.6, (c, w, h) => { c.fillStyle = '#1f2a44'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c547'; c.font = '700 130px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXCELLENCE ACADEMY', w / 2, h / 2 + 6); }); g.add(sign); sign.position.set(0, 12.4, -1.6); keep.push(sign);
    // paddock fence
    for (let i = 0; i < 16; i++) { mesh(new THREE.BoxGeometry(0.3, 2, 0.3), M('#ffffff'), 30 + i * 3, 1, 40, g); } mesh(new THREE.BoxGeometry(48, 0.25, 0.2), M('#ffffff'), 52.5, 1.6, 40, g);
  }
  const P = (x, y, z) => [CS[0] + x, y, CS[2] + z];
  // horse
  const horse = (() => { const g = prop(new THREE.Group()); scene.add(g); const c = M('#8a5a2b'), d = M('#3b2412'); mesh(rb(1.6, 1.6, 4.2, 0.5), c, 0, 3.4, 0, g); const neck = mesh(rb(1.0, 2.4, 1.0, 0.3), c, 0, 4.6, 2.0, g); neck.rotation.x = 0.5; mesh(rb(0.9, 0.9, 2.0, 0.3), c, 0, 5.6, 3.0, g); mesh(rb(0.3, 1.6, 0.9, 0.1), d, 0, 5.0, 1.6, g); g.legs = [[-0.55, 1.5], [0.55, 1.5], [-0.55, -1.5], [0.55, -1.5]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 2.8, z); g.add(p); mesh(new THREE.BoxGeometry(0.4, 2.8, 0.4), c, 0, -1.4, 0, p); mesh(new THREE.BoxGeometry(0.45, 0.4, 0.5), d, 0, -2.7, 0, p); return p; }); const tail = mesh(rb(0.3, 1.8, 0.3, 0.1), d, 0, 3.4, -2.4, g); tail.rotation.x = 0.6; g.gallop = (t) => { g.legs.forEach((p, i) => (p.rotation.x = Math.sin(t * 14 + (i < 2 ? 0 : 1.6)) * 0.7)); g.children[0].position.y = 3.4 + Math.abs(Math.sin(t * 14)) * 0.3; }; return g; })();
  // plane
  const plane = (() => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.CylinderGeometry(0.7, 0.5, 6, 12), M('#ffffff'), 0, 0, 0, g).rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(9, 0.2, 1.6), M('#e63946'), 0, 0.3, 0.6, g); mesh(new THREE.BoxGeometry(3, 0.15, 0.9), M('#e63946'), 0, 0.2, -2.6, g); mesh(new THREE.BoxGeometry(0.15, 1.4, 0.9), M('#e63946'), 0, 0.8, -2.6, g); g.prop = mesh(new THREE.BoxGeometry(2.6, 0.25, 0.1), M('#1b1b1b'), 0, 0, 3.1, g); return g; })();
  // characters
  const uni = (i) => V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524', '#e0ac69'][i % 5], shirt: '#ffffff', jacket: '#1f2a44', tie: '#c0392b', sleeves: 'long', pants: '#6a6f7a', hair: ['short', 'long', 'curly', 'spiky'][i % 4], hairColor: ['#1b1b1b', '#6e3c1c', '#c0702a', '#e8c547'][i % 4], shoes: '#1b1b1b', sole: '#1b1b1b', face: 'smile' });
  const students = Array.from({ length: 10 }, (_, i) => { const c = uni(i); prop(c.root); return c; });
  const principal = V2.makeChar2({ skin: '#f1cfa8', shirt: '#ffffff', jacket: '#2b2d42', tie: '#7b2ff7', sleeves: 'long', pants: '#2b2d42', hair: 'short', hairColor: '#9a9a9a', glasses: true, beard: '#9a9a9a', shoes: '#1b1b1b', sole: '#1b1b1b', face: 'grin' }); prop(principal.root);
  const teachers = K.extras(5, 3, 'sad');
  const parents = K.extras(6, 6, 'frown');
  const cameraman = K.extras(1, 9)[0];
  const camRig = prop(new THREE.Group()); scene.add(camRig); mesh(rb(1.0, 0.8, 1.4, 0.15), M('#1b1b1b'), 0, 0, 0, camRig); mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12), M('#333'), 0, 0, 0.9, camRig).rotation.x = Math.PI / 2;
  const boxes = teachers.map(() => { const b = prop(mesh(rb(1.4, 1.0, 1.0, 0.08), M('#c8a070'), 0, 0, 0)); scene.add(b); return b; });
  const signs = parents.map((_, i) => { const b = L.board(2.4, 1.4, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e63946'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['NO!', 'SHAME', 'WHY?!', 'STOP', 'BOO', 'NOPE'][i], w / 2, h / 2 + 4); }); return b; });
  const egg = prop(mesh(new THREE.SphereGeometry(0.35, 12, 10), M('#fff8e8'), 0, 0, 0)); egg.scale.set(1, 1.3, 1); scene.add(egg);
  const splat = L.burst(40, '#ffd23f', 0.22, 6, 5, 18, 0.9);
  const confetti = L.burst(80, '#ff4d8d', 0.18, 8, 12, 10, 1.6, true);
  const phone = prop(new THREE.Group()); scene.add(phone); mesh(rb(0.62, 1.1, 0.12, 0.08), M('#1b1b1b'), 0, 0, 0, phone); const scr = mesh(new THREE.PlaneGeometry(0.54, 0.98), new THREE.MeshBasicMaterial({ color: '#7fffb0' }), 0, 0, 0.07, phone);

  // interiors: office (-600,-600) and classroom (600,-600)
  const OF = [-600, 0, -600], CL = [600, 0, -600];
  L.interior(OF[0], OF[2], 22, 18, 9, { doors: false });
  { const g = new THREE.Group(); g.position.set(...OF); scene.add(g); mesh(rb(8, 0.4, 3.4, 0.1), M('#6b4226'), 0, 3.0, -2, g); mesh(new THREE.BoxGeometry(7.6, 2.8, 3), M('#5a3a1a'), 0, 1.4, -2, g); const por = L.board(4, 5, (c, w, h) => { c.fillStyle = '#c8a050'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2d42'; c.fillRect(30, 30, w - 60, h - 60); c.fillStyle = '#f1cfa8'; c.beginPath(); c.arc(w / 2, h * 0.4, 110, 0, 7); c.fill(); c.fillStyle = '#9a9a9a'; c.fillRect(w / 2 - 110, h * 0.4 - 130, 220, 60); }); g.add(por); por.position.set(0, 6, -8.8); keep.push(por); for (const x of [-6, 6]) { mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.6, 10), M('#e8c547', { metalness: 0.6, roughness: 0.3 }), x, 3.9, -8, g); mesh(new THREE.BoxGeometry(2, 3.1, 1), M('#6b4226'), x, 1.55, -8, g); } }
  L.interior(CL[0], CL[2], 26, 20, 9, { doors: false });
  const screens = [];
  { const g = new THREE.Group(); g.position.set(...CL); scene.add(g); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5, z = -3 + r * 6; mesh(rb(3.6, 0.25, 1.8, 0.06), M('#2b2b2b'), x, 2.6, z, g); const s = mesh(rb(2.6, 1.5, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: '#111', emissive: ['#ff4d8d', '#4cc9f0', '#7dffb0', '#ffd166'][(i + r) % 4], emissiveIntensity: 0.9 }), x, 3.7, z - 0.6, g); screens.push(s); } const rgb = glow('#b26bff', 30, 0.25); rgb.position.set(0, 5, 0); g.add(rgb); }

  // ================================================================= shots
  const out = (o) => ({ light: 'dayK', center: CS, span: 70, fog: [120, 600], ...o });
  const inn = (c, o) => ({ light: 'warmK', center: c, span: 20, fog: [40, 220], ...o });
  const studentsStand = (t, face = 'smile', salute = false) => students.forEach((c, i) => { pose(c, { pos: P(-9 + i * 2, 0.1, 10 + (i % 2) * 1.2), rot: 0, face }); V2.talker(c, t, 0, face === 'smile' ? 'happy' : face, salute ? 'idle' : 'idle', i); if (salute) { c.armR.rotation.x = -2.6; c.armR.rotation.z = 0.6; } c.root.position.y += Math.max(0, Math.sin(t * 6 + i)) * 0.15; });
  // L0
  K.talk(0, tw(0, 3), { expr: 'happy', gest: 'wave' });
  S(tw(0, 3), out({ set(lt, u, t) { studentsStand(t); }, cam: u => ({ p: P(mix(-60, -40, u), mix(60, 40, ease(u)), 110), l: P(0, 18, -10), fov: 55 }) }));
  S(tw(0, 8), out({ set(lt, u, t) { studentsStand(t); }, cam: cam(P(0, 6, 60), P(0, 8, 42), P(0, 16, -4), 56), overlay: pop('CASTLE', 0.5, 0.18, -0.06, 0.9, '#e8c547') }));
  // L1 activities
  S(tw(1), out({ set(lt, u, t) { horse.visible = true; horse.position.set(...P(mix(30, 70, u), 0, 44)); horse.rotation.y = Math.PI / 2; horse.gallop(t); const s = students[3]; pose(s, { pos: [horse.position.x, 3.2 + horse.children[0].position.y - 3.4, horse.position.z], rot: Math.PI / 2, face: 'grin', sit: true }); s.armL.rotation.x = -1.2; s.armR.rotation.x = -1.2; s.legL.rotation.z = -0.5; s.legR.rotation.z = 0.5; }, cam: u => ({ p: P(mix(42, 56, u), 5, 66), l: horse.position.toArray().map((v, i) => i === 1 ? 4 : v), fov: 50 }), overlay: pop('HORSES', 0.5, 0.2, -0.06, 0.8) }));
  S(tw(1, 2), out({ set(lt, u, t) { plane.visible = true; plane.position.set(...P(mix(-60, 60, u), 30 + Math.sin(u * 3) * 2, 20)); plane.rotation.set(0, Math.PI / 2, Math.sin(t * 2) * 0.2); plane.prop.rotation.z = t * 40; }, cam: () => ({ p: P(0, 6, 70), l: plane.position.toArray(), fov: 50 }), overlay: pop('PLANES', 0.5, 0.2, 0.06, 0.8) }));
  S(tw(1, 4), inn(CL, { set(lt, u, t) { screens.forEach((s, i) => (s.material.emissiveIntensity = 0.6 + 0.4 * Math.abs(Math.sin(t * 5 + i)))); students.slice(0, 8).forEach((c, i) => { const r = Math.floor(i / 4), k = i % 4; pose(c, { pos: [CL[0] - 7.5 + k * 5, 0.1, CL[2] - 1.0 + r * 6], rot: Math.PI, face: 'grin', sit: true }); c.armL.rotation.x = -1.3 + Math.sin(t * 20 + i) * 0.1; c.armR.rotation.x = -1.3 + Math.cos(t * 22 + i) * 0.1; c.root.position.y -= 0.4; c.head.rotation.y = Math.sin(t * 3 + i) * 0.1; }); }, cam: cam([CL[0] + 2, 7, CL[2] - 9], [CL[0] - 2, 6, CL[2] - 8], [CL[0], 3, CL[2] + 2], 60), overlay: pop('GAMING', 0.5, 0.2, -0.06, 0.8, '#7dffb0') }));
  S(tw(1, 6), out({ set(lt, u, t) { studentsStand(t, 'smile', lt > 0.15); }, cam: u => ({ p: P(mix(-14, 10, u), 4.6, 18), l: P(mix(-12, 8, u), 4, 10), fov: 50 }), overlay: pop('UNIFORMS', 0.5, 0.2, 0.06, 0.8, '#4cc9f0') }));
  // L2 a week there
  K.talk(tw(2), tw(2, 5), { expr: 'happy', gest: 'explain' });
  S(tw(2, 5), out({ set(lt, u, t) { studentsStand(t); pose(hero, { pos: P(-1.5, 0.1, mix(46, 32, u)), rot: Math.PI, face: 'grin', walk: 1.6, t }); pose(cameraman, { pos: P(1.6, 0.1, mix(47, 33, u)), rot: Math.PI, face: 'smile', walk: 1.6, t: t + 0.3 }); cameraman.armR.rotation.x = -1.6; cameraman.armL.rotation.x = -1.6; camRig.visible = true; camRig.position.copy(wpos(cameraman.head, [0.9, 0, 0])); camRig.rotation.y = Math.PI; }, cam: cam(P(0, 5, 60), P(0, 5.5, 54), P(0, 6, 30), 54), overlay: pop('1 WEEK', 0.5, 0.2, -0.06, 0.8) }));
  // L3 principal loved the idea
  const office = (t, face = 'grin') => { pose(principal, { pos: [OF[0], 0.1, OF[2] - 5], rot: 0, face }); };
  S(tw(3), inn(OF, { set(lt, u, t) { office(t); V2.talker(principal, t, K.chat(t, 1), 'happy', 'both', 1); }, cam: headCam(principal, 6.5, 0.6, -0.4, 48) }));
  S(tw(3, 5), inn(OF, { set(lt, u, t) { office(t); V2.talker(principal, t, 0.8, 'happy', 'idle', 1); principal.root.position.y += Math.abs(Math.sin(t * 9)) * 1.6; principal.armL.rotation.z = -2.7; principal.armR.rotation.z = 2.7; confetti.update(lt, [OF[0], 7, OF[2] - 4]); }, cam: cam([OF[0] + 3, 5, OF[2] + 6], [OF[0] + 2.5, 5, OF[2] + 5], [OF[0], 4, OF[2] - 5], 56), overlay: pop('TOO MUCH', 0.5, 0.2, 0.06, 0.8, '#ff9f1c') }));
  // L4 throw eggs
  S(tw(4), inn(OF, { set(lt, u, t) { office(t, 'grin'); V2.talker(principal, t, mouthAt(t) > 0.1 ? 0.6 + 0.4 * Math.sin(t * 20) : 0.3, 'smug', 'flash', 2); egg.visible = true; egg.position.copy(wpos(principal.armR, [0, -2.2, 0.4])); }, cam: headCam(principal, 5.2, -0.8, -0.2, 46), overlay: pop('EGGS?!', 0.5, 0.2, -0.06, 0.9, '#fff8e8') }));
  S(tw(4, 4), out({ set(lt, u, t) { studentsStand(t); const s = students[4]; const k = clamp(lt / 0.5); egg.visible = k < 1; egg.position.set(...mix3(P(-20, 6, 20), wpos(s.head, [0, 0.6, 0]).toArray(), k)); egg.position.y += Math.sin(k * Math.PI) * 4; egg.rotation.x = lt * 10; if (k >= 1) { splat.update(lt - 0.5, wpos(s.head, [0, 0.8, 0.4]).toArray()); s.setFace('shock'); s.head.rotation.x = -0.3; } }, cam: headCam(students[4], 6, 1.2, 0.2, 50), overlay: (ctx, lt, W, H, SC) => pop('SPLAT', 0.5, 0.3, 0.1, 1.0, '#ffd23f')(ctx, lt - 0.5, W, H, SC) }));
  // L5 okay weird
  K.talk(tw(5), tw(6), { expr: (t) => t < tw(5, 2) ? 'shock' : 'smug', gest: (t) => t < tw(5, 2) ? 'both' : 'shrug', every: 1.0 });
  // L6 trailer + research (monitor)
  const monCam = K.monCam;
  K.studioShot(tw(6), { expr: 'smile', gest: 'think', cam: faceCam(hero, 3.8, -0.4, 44, 0.4) });
  K.studioShot(tw(6, 3), { expr: 'happy', gest: 'explain', cam: monCam, overlay: K.card(['TRAILER_FINAL.mp4', 'Max x Excellence Academy'], '#ffffff', '#1b1b1b', 0.3) });
  K.studioShot(tw(6, 8), { expr: 'serious', gest: 'explain', cam: monCam, overlay: K.card(['Excellence Academy', 'From Wikipedia...', 'Controversy  [edit]'], '#ffffff', '#3366cc', 0.3) });
  // L7 darker — storm over the castle
  S(tw(7), out({ light: 'stormK', set(lt, u, t) { }, cam: cam(P(0, 10, 90), P(0, 12, 70), P(0, 20, -10), 56), overlay: K.all(K.vignette('rgba(0,0,0,0.6)'), K.flash(0.5, 0.2), K.flash(1.0, 0.15)) }));
  S(tw(7, 6), out({ light: 'stormK', set(lt, u, t) { }, cam: u => ({ p: P(-30, mix(10, 30, u), 30), l: P(0, 40, -12), fov: 50 }), overlay: K.all(K.vignette('rgba(0,0,0,0.6)'), K.flash(0.3, 0.2), pop('DARKER', 0.5, 0.2, -0.06, 0.9, '#9aa0c0')) }));
  // L8 twenty teachers fired
  const exodus = (t, u) => teachers.forEach((c, i) => { pose(c, { pos: P(-6 + i * 3, 0.1, mix(4, 22, u) + (i % 2) * 2), rot: 0, face: 'sad', walk: 1.2, t: t + i }); c.armL.rotation.x = -1.4; c.armR.rotation.x = -1.4; c.head.rotation.x = 0.3; boxes[i].visible = true; boxes[i].position.copy(wpos(c.torso, [0, 0.2, 1.3])); boxes[i].rotation.y = c.root.rotation.y; });
  S(tw(8), out({ light: 'stormK', set(lt, u, t) { exodus(t, u); }, cam: cam(P(20, 6, 28), P(19, 6, 27), P(0, 3.5, 12), 50), overlay: K.all(K.vignette('rgba(0,0,0,0.5)'), pop('20 FIRED', 0.5, 0.18, -0.06, 0.9, '#ff5a5a')) }));
  S(tw(8, 2), out({ light: 'stormK', set(lt, u, t) { exodus(t, 0.4 + u * 0.3); }, cam: headCam(teachers[2], 4.6, 0.6, 0, 44), overlay: K.vignette('rgba(0,0,0,0.5)') }));
  K.talk(tw(8, 3), tw(9), { expr: 'worried', gest: 'shrug', every: 1.0 });
  // L9 teachers exhausted / parents angry
  S(tw(9), inn(CL, { light: 'stormK', set(lt, u, t) { teachers.slice(0, 3).forEach((c, i) => { pose(c, { pos: [CL[0] - 7.5 + i * 5, 0.1, CL[2] - 1.0], rot: Math.PI, face: 'sleep', sit: true }); c.root.position.y -= 0.4; c.body.rotation.x = 0.9; c.armL.rotation.x = -2.2; c.armR.rotation.x = -2.2; }); }, cam: cam([CL[0] - 12, 6, CL[2] + 2], [CL[0] - 11.5, 5.5, CL[2] + 1.5], [CL[0] - 5, 3, CL[2] - 1], 54), overlay: K.all(K.vignette('rgba(0,0,0,0.5)'), pop('EXHAUSTED', 0.5, 0.2, -0.06, 0.8, '#9aa0c0')) }));
  S(tw(9, 2), out({ light: 'stormK', set(lt, u, t) { parents.forEach((c, i) => { pose(c, { pos: P(-8 + i * 3.2, 0.1, 18 + (i % 2) * 2), rot: Math.PI, face: 'frown' }); c.root.position.y += Math.abs(Math.sin(t * 8 + i)) * 0.8; c.armR.rotation.x = -2.8; signs[i].visible = true; signs[i].position.copy(wpos(c.armR, [0, -2.4, 0])); signs[i].rotation.y = Math.PI; }); }, cam: cam(P(0, 5, 6), P(0, 5, 8), P(0, 4.5, 20), 58), overlay: K.all(K.vignette('rgba(0,0,0,0.5)'), pop('ANGRY', 0.5, 0.2, 0.06, 0.8, '#ff5a5a')) }));
  // L10 ruled by fear
  S(tw(10), out({ light: 'stormK', set(lt, u, t) { pose(principal, { pos: P(0, 0.1, 4), rot: 0, face: 'frown', scale: 4.5 }); V2.talker(principal, t, 0, 'serious', 'idle', 3); principal.root.scale.setScalar(4.5); students.forEach((c, i) => { pose(c, { pos: P(-8 + i * 1.8, 0.1, 24 + (i % 3)), rot: Math.PI, face: 'shock' }); c.root.rotation.z = Math.sin(t * 40 + i) * 0.03; }); }, cam: u => ({ p: P(0, 3, 38), l: P(0, mix(8, 22, u), 4), fov: 60 }), overlay: K.all(K.redPulse, K.vignette('rgba(0,0,0,0.6)')) }));
  S(tw(10, 5), inn(OF, { light: 'stormK', set(lt, u, t) { office(t, 'frown'); V2.talker(principal, t, 0, 'serious', 'idle', 3); principal.head.rotation.y = 0; }, cam: headCam(principal, 4.8, 0, -0.3, 42), overlay: K.all(K.redPulse, pop('FEAR', 0.5, 0.2, -0.06, 1.0, '#ff2a4a')) }));
  // L11 phone rang
  K.studioShot(tw(11), { expr: 'scared', gest: 'think', cam: faceCam(hero, 4.0, 0.2, 46, 0.5) });
  K.studioShot(tw(11, 5), { expr: 'shock', gest: 'idle', fx: (lt, u, t) => { phone.visible = true; phone.position.set(K.ST[0] + 1.4, 2.6 + Math.abs(Math.sin(t * 40)) * 0.06, K.ST[2] + 1.5); phone.rotation.set(-Math.PI / 2, 0, Math.sin(t * 50) * 0.12); scr.material.color.set(Math.sin(t * 10) > 0 ? '#7fffb0' : '#ffffff'); }, cam: () => ({ p: [K.ST[0] + 2.2, 4.7, K.ST[2] + 3.9], l: [K.ST[0] + 1.4, 2.6, K.ST[2] + 1.5], fov: 42 }), shake: 0.08, overlay: K.card(['PRINCIPAL', 'is calling...'], '#1b1b1b', '#7fffb0', 0.25, 600) });
  // L12-13 it was the principal / so about that trailer
  K.talk(tw(12), tw(13), { expr: 'shock', gest: 'idle', every: 0.9 });
  S(tw(13), inn(OF, { set(lt, u, t) { office(t, 'grin'); V2.talker(principal, t, mouthAt(t), 'happy', 'idle', 4); phone.visible = true; principal.armR.rotation.x = -2.5; principal.armR.rotation.z = 0.5; phone.position.copy(wpos(principal.armR, [0, -2.0, 0.3])); phone.rotation.set(0, 0, 0.3); }, cam: headCam(principal, 4.8, 0.8, -0.2, 44), overlay: K.card(['So... about', 'that trailer? :)'], '#ffffff', '#1b1b1b', 0.24, 600) }));
  // L14 looked at phone / article
  K.studioShot(tw(14), { expr: 'worried', gest: 'idle', fx: (lt, u, t) => { hero.head.rotation.y = 0.5; }, cam: faceCam(hero, 3.4, 0, 40, 0.3) });
  K.studioShot(tw(14, 5), { expr: 'worried', gest: 'idle', fx: (lt, u, t) => { hero.head.rotation.y = -0.6; }, cam: faceCam(hero, 3.4, 0.4, 40, 0.3) });
  // L15 bravest thing (slow push, dramatic)
  K.studioShot(tw(15), { expr: 'serious', gest: 'idle', cam: faceCam(hero, 6, 0, 50, 3.0), overlay: K.vignette('rgba(0,0,0,0.5)') });
  K.studioShot(tw(15, 4), { expr: 'serious', gest: 'flash', cam: faceCam(hero, 3.2, -0.3, 40, 0.4), overlay: pop('BRAVEST', 0.5, 0.2, -0.06, 0.8, '#e8c547') });
  // L16 never answered again
  S(tw(16), { light: 'studio', center: K.ST, span: 20, fog: [40, 200], set(lt, u, t) { pose(hero, { pos: [K.ST[0] + mix(0, 6, u), 0.1, K.ST[2] + mix(-0.6, 2, u)], rot: Math.PI / 2, face: 'smug', walk: 1.4, t }); phone.visible = true; phone.position.set(K.ST[0] + 1.4, 2.6 + Math.abs(Math.sin(t * 40)) * 0.06, K.ST[2] + 1.5); phone.rotation.set(-Math.PI / 2, 0, Math.sin(t * 50) * 0.12); }, cam: cam([K.ST[0] - 1, 6, K.ST[2] + 9], [K.ST[0] - 0.5, 6, K.ST[2] + 8], [K.ST[0] + 2, 4, K.ST[2]], 56), overlay: K.card(['37 missed calls'], '#ff5a5a', '#ffffff', 0.2, 560) });
  S(tw(16, 2), inn(OF, { set(lt, u, t) { office(t, 'sad'); V2.talker(principal, t, 0, 'worried', 'idle', 5); principal.armR.rotation.x = -2.5; principal.armR.rotation.z = 0.5; phone.visible = true; phone.position.copy(wpos(principal.armR, [0, -2.0, 0.3])); principal.head.rotation.z = -0.2; }, cam: headCam(principal, 4.4, -0.6, 0, 44), overlay: pop('hello?', 0.5, 0.24, 0.06, 0.6, '#ffffff') }));
  // L17 lesson
  K.talk(tw(17), tw(18), { expr: 'serious', gest: (t) => t < tw(17, 7) ? 'count' : 'point', every: 1.2 });
  // L18 CTA
  K.studioShot(tw(18), { expr: 'happy', gest: 'point', cam: faceCam(hero, 4.2, 0, 48, 0.9), overlay: K.follow(0.05) });

  popAt(tw(8), '', 0.5, 0.2);
  return K.finalize(['school', 'fancy', 'castle', 'horse', 'flying', 'gaming', 'uniforms', 'week', 'principal', 'loved', 'eggs', 'weird', 'trailer', 'research', 'darker', 'twenty', 'fired', 'reason', 'exhausted', 'angry', 'fear', 'phone', 'rang', 'bravest', 'never', 'answered', 'lesson', 'whole', 'page', 'follow'], () => keep.forEach(o => (o.visible = true)));
}
