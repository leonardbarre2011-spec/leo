// Storytime #5 — "the lie detector and question three" (kid-friendly version). Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.interro = { top: '#101018', bot: '#202030', sun: '#ffe8c0', sunI: 1.9, hs: '#9a9ab8', hg: '#2a2a30', hI: 1.35, fog: '#0a0a10', elev: 1.2, az: 0.2, night: true, exp: 1.5 };
  const IR = [600, 0, -600];
  L.interior(IR[0], IR[2], 26, 22, 10, { doors: false, windows: false, lamps: [[0, 0]] });
  const theo = V2.makeChar2({ skin: '#ffdbac', shirt: '#2a9d8f', sleeves: 'long', pants: '#264653', hair: 'curly', hairColor: '#c0702a', glasses: true, shoes: '#ffffff', sole: '#2a9d8f', face: 'grin' }); prop(theo.root);
  const operator = V2.makeChar2({ skin: '#f1c27d', shirt: '#ffffff', jacket: '#3d405b', sleeves: 'long', pants: '#3d405b', hair: 'long', hairColor: '#1b1b1b', glasses: true, shoes: '#1b1b1b', sole: '#1b1b1b', face: 'serious' }); prop(operator.root);
  const crew = K.extras(5, 7, 'open');
  const readers = K.extras(3, 2, 'shock');
  // room props
  const spot = prop(glow('#fff1d0', 22, 0.45)); scene.add(spot);
  { const g = new THREE.Group(); g.position.set(...IR); scene.add(g); mesh(rb(8, 0.3, 4, 0.08), M('#3a3a42'), 0, 3.0, 0, g); for (const [x, z] of [[-3.6, -1.6], [3.6, -1.6], [-3.6, 1.6], [3.6, 1.6]]) mesh(new THREE.BoxGeometry(0.25, 3, 0.25), M('#2a2a30'), x, 1.5, z, g); for (const z of [-3.6, 3.6]) { mesh(rb(2.4, 0.3, 2.2, 0.08), M('#5a5a66'), 0, 2.2, z, g); mesh(rb(2.4, 3, 0.3, 0.08), M('#5a5a66'), 0, 3.6, z + Math.sign(z) * 1.0, g); } for (const [x, z, r] of [[-9, 7, 0.6], [9, 7, -0.6], [-9, -7, 2.5], [9, -7, -2.5]]) { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = r; g.add(st); mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 6), M('#2b2b2b'), 0, 3, 0, st); mesh(rb(1.6, 1.2, 0.8, 0.1), M('#2b2b2b'), 0, 6.2, 0, st); const gl = glow('#fff1d0', 3, 0.7); gl.position.set(0, 6.2, -0.5); st.add(gl); } }
  // polygraph machine with moving paper
  const paperTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8cfb8'; g.lineWidth = 1; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.strokeStyle = '#1b1b1b'; g.lineWidth = 2; const r = rand(2); for (const y0 of [32, 64, 96]) { g.beginPath(); for (let x = 0; x < w; x += 4) g.lineTo(x, y0 + Math.sin(x * 0.08 + y0) * 6 + (r() - 0.5) * 6); g.stroke(); } }); paperTex.wrapS = THREE.RepeatWrapping;
  const poly = new THREE.Group(); poly.position.set(IR[0] + 2.4, 3.15, IR[2] - 0.3); scene.add(poly); mesh(rb(2.6, 0.7, 1.6, 0.1), M('#4a4a52'), 0, 0.35, 0, poly); const paper = mesh(new THREE.PlaneGeometry(2.2, 0.9), new THREE.MeshStandardMaterial({ map: paperTex }), 0, 0.72, 0.1, poly); paper.rotation.x = -Math.PI / 2; const needles = [0, 1, 2].map(i => { const n = mesh(new THREE.BoxGeometry(0.04, 0.04, 0.9), M('#c0392b'), -0.2 + i * 0.05, 0.8, -0.35 + i * 0.25, poly); return n; }); const lamp = mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ color: '#33ff66' }), 1.0, 0.8, -0.6, poly);
  const polyRun = (t, lie = false) => { paperTex.offset.x = t * 0.4; needles.forEach((n, i) => (n.position.x = -0.2 + Math.sin(t * (lie ? 40 : 6) + i * 2) * (lie ? 0.5 : 0.15))); lamp.material.color.set(lie ? (Math.sin(t * 20) > 0 ? '#ff2a2a' : '#550000') : '#33ff66'); };
  const band = prop(mesh(new THREE.TorusGeometry(1.15, 0.12, 8, 24), M('#1b1b1b'), 0, 0, 0)); band.rotation.x = Math.PI / 2; scene.add(band);
  const cams = crew.slice(0, 3).map(() => { const g = prop(new THREE.Group()); scene.add(g); mesh(rb(1.0, 0.8, 1.4, 0.15), M('#1b1b1b'), 0, 0, 0, g); mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 12), M('#333'), 0, 0, 0.9, g).rotation.x = Math.PI / 2; return g; });
  const papers = [0, 1].map(() => { const p = prop(mesh(new THREE.PlaneGeometry(1.2, 1.6), M('#ffffff', { side: THREE.DoubleSide }), 0, 0, 0)); scene.add(p); return p; });
  // characters in place
  const seatMax = (t, expr = 'serious', lvl = null, gest = 'idle') => { pose(hero, { pos: [IR[0], 0.1, IR[2] - 3.6], rot: 0, face: 'smile', sit: true }); V2.talker(hero, t, lvl == null ? mouthAt(t) : lvl, expr, gest, 1); band.visible = true; band.position.copy(wpos(hero.torso, [0, 0.3, 0])); };
  const seatTheo = (t, expr = 'happy', lvl = 0, gest = 'idle') => { pose(theo, { pos: [IR[0], 0.1, IR[2] + 3.6], rot: Math.PI, face: 'grin', sit: true }); V2.talker(theo, t, lvl, expr, gest, 2); papers[0].visible = true; papers[0].position.copy(wpos(theo.armR, [0, -2.0, 0.5])); papers[0].rotation.set(-1.0, Math.PI, 0); };
  const crewStand = (t, look = 0) => { crew.forEach((c, i) => { const a = -0.9 + i * 0.45; pose(c, { pos: [IR[0] + Math.sin(a) * 9.5, 0.1, IR[2] + Math.cos(a) * 9.5 - 1], rot: Math.PI + a + look * 0.3, face: 'open' }); c.head.rotation.y = look * (i % 2 ? 0.2 : -0.2); if (i < 3) { c.armR.rotation.x = -1.6; c.armL.rotation.x = -1.6; cams[i].visible = true; cams[i].position.copy(wpos(c.head, [0.9, 0, 0.2])); cams[i].rotation.y = c.root.rotation.y; } }); pose(operator, { pos: [IR[0] + 5, 0.1, IR[2] - 0.5], rot: -Math.PI / 2, face: 'serious' }); V2.talker(operator, t, 0, 'serious', 'idle', 9); };
  const room = (o) => ({ light: 'interro', center: IR, span: 22, fog: [30, 160], ...o });
  const scene0 = (t, mExpr, mLvl, tExpr, tLvl, lie = false) => { seatMax(t, mExpr, mLvl); seatTheo(t, tExpr, tLvl); crewStand(t); polyRun(t, lie); spot.visible = true; spot.position.set(IR[0], 7, IR[2]); };
  // overlays
  const graph = (spike = 0, lieAt = 99) => (ctx, lt, W, H, SC) => { ctx.save(); ctx.translate(W * 0.1, H * 0.72); const w = W * 0.8, h = H * 0.1; ctx.fillStyle = 'rgba(10,10,20,0.7)'; ctx.beginPath(); ctx.roundRect(-10 * SC, -h, w + 20 * SC, h * 2, 20 * SC); ctx.fill(); ctx.strokeStyle = lt > lieAt ? '#ff3b3b' : '#33ff66'; ctx.lineWidth = 6 * SC; ctx.beginPath(); for (let x = 0; x <= w; x += 6) { const k = x / w; const tt = lt * 3 + k * 6; const amp = (0.25 + spike * clamp((k - 0.4) * 3)) * h * 0.8; ctx.lineTo(x, Math.sin(tt * 4) * amp * 0.6 + Math.sin(tt * 11) * amp * 0.4); } ctx.stroke(); ctx.restore(); };
  const stamp = (txt, col, d = 0) => (ctx, lt, W, H, SC) => { const k = lt - d; if (k < 0 || k > 1.4) return; const s = k < 0.1 ? 2.2 - 1.2 * easeOut(k / 0.1) : 1; ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.rotate(-0.18); ctx.scale(s, s); ctx.lineWidth = 16 * SC; ctx.strokeStyle = col; ctx.strokeRect(-230 * SC, -90 * SC, 460 * SC, 180 * SC); ctx.fillStyle = col; ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 10 * SC); ctx.restore(); };
  const heart = (bpm) => (ctx, lt, W, H, SC) => { const b = 1 + 0.18 * Math.pow(Math.max(0, Math.sin(lt * bpm / 60 * Math.PI * 2)), 6); ctx.save(); ctx.translate(W * 0.5, H * 0.24); ctx.scale(b * SC * 2.2, b * SC * 2.2); ctx.fillStyle = '#ff3b5c'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-60, -10, -40, -60, 0, -30); ctx.bezierCurveTo(40, -60, 60, -10, 0, 30); ctx.fill(); ctx.stroke(); ctx.restore(); pop(`${bpm} BPM`, 0.5, 0.33, 0, 0.55, '#ffffff')(ctx, 0.5, W, H, SC); };

  // L0
  K.talk(0, tw(0, 5), { expr: 'happy', gest: 'explain' });
  S(tw(0, 5), room({ set(lt, u, t) { scene0(t, 'serious', 0, 'happy', 0); }, cam: cam([IR[0] - 9, 7, IR[2] + 2], [IR[0] - 8, 6.5, IR[2] + 1.5], [IR[0], 3.4, IR[2]], 56), overlay: pop('LIE DETECTOR', 0.5, 0.2, -0.06, 0.8, '#33ff66') }));
  S(tw(0, 11), room({ set(lt, u, t) { scene0(t, 'serious', 0, 'happy', 0); theo.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.3; }, cam: headCam(theo, 6.0, 0.5, 0.5, 44), overlay: pop('THEO', 0.5, 0.2, 0.06, 0.9, '#2a9d8f') }));
  // L1 wrote questions in secret
  const writing = (c, t, x, z, rot, i) => { pose(c, { pos: [IR[0] + x, 0.1, IR[2] + z], rot, face: 'smug' }); V2.talker(c, t, 0, 'smug', 'idle', i); c.armR.rotation.x = -1.2 + Math.sin(t * 14) * 0.08; c.head.rotation.x = 0.35; papers[i].visible = true; papers[i].position.copy(wpos(c.armR, [0, -2.0, 0.5])); papers[i].rotation.set(-1.2, rot, 0); };
  S(tw(1), room({ light: 'warmK', set(lt, u, t) { writing(hero, t, -6, 0, 0.8, 0); }, cam: headCam(hero, 5.8, 0.8, 1.1, 46), overlay: pop('Q1, Q2, Q3...', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(1, 6), room({ light: 'warmK', set(lt, u, t) { writing(theo, t, 6, 0, -0.8, 1); theo.head.rotation.y = Math.sin(t * 4) * 0.4; }, cam: headCam(theo, 5.8, -0.8, 1.1, 46), overlay: pop('SECRET', 0.5, 0.2, 0.06, 0.8, '#ff4d8d') }));
  // L2 everyone said: question three is brutal
  S(tw(2), room({ light: 'warmK', set(lt, u, t) { readers.forEach((c, i) => { pose(c, { pos: [IR[0] - 2 + i * 2, 0.1, IR[2] + 4], rot: Math.PI, face: 'shock' }); V2.talker(c, t, 0, 'shock', 'idle', i); c.head.rotation.x = 0.3; }); papers[1].visible = true; papers[1].position.set(IR[0], 4.6, IR[2] + 3); papers[1].rotation.set(0.3, Math.PI, 0); }, cam: cam([IR[0], 5, IR[2] - 4], [IR[0], 5, IR[2] - 3], [IR[0], 4.6, IR[2] + 4], 52), overlay: pop('OH NO', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(2, 10), room({ light: 'warmK', set(lt, u, t) { readers.forEach((c, i) => { pose(c, { pos: [IR[0] - 2 + i * 2, 0.1, IR[2] + 4], rot: Math.PI, face: 'shock' }); V2.talker(c, t, i === 1 ? mouthAt(t) : 0, 'scared', 'idle', i); }); }, cam: headCam(readers[1], 5.4, 0.3, 0.5, 42), overlay: K.card(['"Question three', 'is BRUTAL."'], '#ffffff', '#e63946', 0.24, 560) }));
  // L3 filming day, hooked up
  S(tw(3), room({ set(lt, u, t) { scene0(t, 'serious', 0, 'happy', 0); }, cam: u => ({ p: [IR[0] + Math.cos(0.5 + u) * 12, mix(12, 8, u), IR[2] + Math.sin(0.5 + u) * 12], l: [IR[0], 3, IR[2]], fov: 56 }), overlay: pop('FILMING DAY', 0.5, 0.2, -0.06, 0.75, '#ffffff') }));
  S(tw(3, 7), room({ set(lt, u, t) { scene0(t, 'worried', 0, 'happy', 0); }, cam: () => { const p = wpos(hero.armL, [0, -2.1, 0]); return { p: [p.x - 1.4, p.y + 1.6, p.z + 1.6], l: [p.x, p.y, p.z], fov: 46 }; }, overlay: pop('SWEAT', 0.5, 0.2, -0.06, 0.8, '#4cc9f0') }));
  S(tw(3, 8), room({ set(lt, u, t) { scene0(t, 'worried', 0, 'happy', 0); }, cam: () => ({ p: [IR[0] + 2.4, 5.4, IR[2] + 1.4], l: [IR[0] + 2.4, 3.6, IR[2] - 0.3], fov: 46 }), overlay: K.all(pop('PULSE', 0.5, 0.2, 0.06, 0.8, '#ff3b5c'), graph(0)) }));
  S(tw(3, 9), room({ set(lt, u, t) { scene0(t, 'worried', 0, 'happy', 0); }, cam: () => { const p = wpos(hero.torso, [0, 0.3, 0]); return { p: [p.x + 1.6, p.y + 0.8, p.z + 3.2], l: [p.x, p.y, p.z], fov: 46 }; }, overlay: pop('BREATHING', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  // L4 Q1 fine, Q2 fine
  S(tw(4), room({ set(lt, u, t) { scene0(t, 'smile', 0, 'happy', K.chat(t, 2)); }, cam: headCam(theo, 5.8, 0.4, 0.5, 44), overlay: K.all(pop('Q1', 0.5, 0.2, -0.06, 0.9, '#ffffff'), graph(0)) }));
  S(tw(4, 2), room({ set(lt, u, t) { scene0(t, 'smile', mouthAt(t), 'happy', 0); }, cam: headCam(hero, 5.8, -0.4, 0.5, 44), overlay: K.all(stamp('TRUTH', '#33ff66', 0.05)) }));
  S(tw(4, 3), room({ set(lt, u, t) { scene0(t, 'smile', 0, 'happy', K.chat(t, 2)); }, cam: headCam(theo, 5.4, -0.5, 0.5, 42), overlay: K.all(pop('Q2', 0.5, 0.2, 0.06, 0.9, '#ffffff'), graph(0)) }));
  S(tw(4, 5), room({ set(lt, u, t) { scene0(t, 'smug', mouthAt(t), 'happy', 0); }, cam: headCam(hero, 5.4, 0.5, 0.5, 42), overlay: stamp('TRUTH', '#33ff66', 0.05) }));
  // L5 question three, heart going crazy
  S(tw(5), room({ set(lt, u, t) { scene0(t, 'worried', 0, 'smug', K.chat(t, 2)); theo.armR.rotation.x = -2.0; }, cam: headCam(theo, 5.0, 0.3, 0.7, 40), overlay: K.all(K.vignette('rgba(0,0,0,0.6)'), pop('Q3', 0.5, 0.2, -0.06, 1.2, '#ff3b5c')) }));
  S(tw(5, 2), room({ set(lt, u, t) { scene0(t, 'scared', 0, 'smug', 0); hero.root.position.x += Math.sin(t * 50) * 0.04; }, cam: faceCam(hero, 3.2, 0, 40, 0.4), overlay: K.all(heart(170), K.redPulse) }));
  S(tw(5, 6), room({ set(lt, u, t) { scene0(t, 'scared', 0, 'smug', 0, true); }, cam: () => ({ p: [IR[0] + 2.4, 5.0, IR[2] + 1.2], l: [IR[0] + 2.4, 3.6, IR[2] - 0.3], fov: 42 }), overlay: graph(1.2) }));
  // L6 the question (kid-friendly)
  S(tw(6), room({ set(lt, u, t) { scene0(t, 'scared', 0, 'smug', mouthAt(t)); }, cam: headCam(theo, 4.6, 0.2, 0.6, 38), overlay: K.card(['"Have you ever eaten', 'your own BOOGERS?"'], '#ffffff', '#1b1b1b', 0.24, 760) }));
  // L7 NO!
  S(tw(7), room({ set(lt, u, t) { scene0(t, 'shock', mouthAt(t), 'smug', 0); }, cam: faceCam(hero, 3.0, 0, 38, 0.2), shake: 0.12, overlay: pop('NO!', 0.5, 0.22, -0.06, 1.3, '#ffffff') }));
  // L8 machine beeped: LIE
  S(tw(8), room({ set(lt, u, t) { scene0(t, 'shock', 0, 'smug', 0, true); }, cam: () => ({ p: [IR[0] + 2.0, 4.6, IR[2] + 1.0], l: [IR[0] + 2.4, 3.6, IR[2] - 0.3], fov: 40 }), overlay: graph(1.6, 0) }));
  S(tw(8, 3), room({ set(lt, u, t) { scene0(t, 'shock', 0, 'smug', 0, true); }, cam: faceCam(hero, 4.6, 0.6, 48, 0.4), overlay: K.all(K.redPulse, stamp('LIE', '#ff2a2a', 0)) }));
  // L9 Theo exploded laughing; I did not
  S(tw(9), room({ set(lt, u, t) { scene0(t, 'serious', 0, 'happy', 1.0); theo.body.rotation.x = -0.35 + Math.sin(t * 16) * 0.12; theo.armL.rotation.x = -1.8; theo.armR.rotation.z = 0.3; theo.root.position.y += Math.abs(Math.sin(t * 16)) * 0.2; }, cam: headCam(theo, 5.6, 0.4, 0.7, 44), overlay: pop('HAHAHA', 0.5, 0.2, -0.1, 0.9, '#ffd166') }));
  S(tw(9, 3), room({ set(lt, u, t) { scene0(t, 'serious', 0, 'happy', 1.0); }, cam: faceCam(hero, 3.0, -0.3, 38, 0.2) }));
  // L10 I swear, never
  S(tw(10), room({ set(lt, u, t) { scene0(t, 'scared', mouthAt(t), 'happy', 0.6, true); hero.armL.rotation.x = -1.4; hero.armR.rotation.x = -1.4; }, cam: faceCam(hero, 4.0, 0.3, 46, 0.4) }));
  S(tw(10, 3), room({ set(lt, u, t) { scene0(t, 'scared', mouthAt(t), 'happy', 0.6, true); hero.armR.rotation.x = -2.6; hero.armR.rotation.z = 0.4; }, cam: faceCam(hero, 3.2, -0.4, 40, 0.3), overlay: pop('NEVER!', 0.5, 0.22, 0.06, 1.0, '#ffffff') }));
  // L11 LIE LIE LIE
  [0, 1, 2].forEach(i => S(tw(11, i), room({ set(lt, u, t) { scene0(t, 'shock', 0, 'happy', 0.8, true); }, cam: [faceCam(hero, 3.0, 0, 38, 0.3), () => ({ p: [IR[0] + 2.0, 4.6, IR[2] + 1.0], l: [IR[0] + 2.4, 3.6, IR[2] - 0.3], fov: 40 }), headCam(theo, 5.0, 0.3, 0.5, 40)][i], shake: 0.15, overlay: K.all(K.redPulse, stamp('LIE', '#ff2a2a', 0)) })));
  // L12 silence, crew stares
  S(tw(12), room({ set(lt, u, t) { scene0(t, 'worried', 0, 'smile', 0); }, cam: u => ({ p: [IR[0], mix(9, 12, u), IR[2] - 12], l: [IR[0], 3, IR[2] + 2], fov: 60 }), overlay: K.vignette('rgba(0,0,0,0.7)') }));
  [3, 5, 8].forEach((w, i) => S(tw(12, w), room({ set(lt, u, t) { scene0(t, 'scared', 0, 'smile', 0); crew.forEach((c, j) => { c.root.rotation.y = Math.atan2(IR[0] - c.root.position.x, IR[2] - 3.6 - c.root.position.z); }); }, cam: headCam(crew[[1, 3, 4][i]], 5.4, 0.3 * (i - 1), 0.6, 44), overlay: K.vignette('rgba(0,0,0,0.65)') })));
  // L13 didn't catch a lie; caught my stress
  K.talk(tw(13), tw(14), { expr: 'serious', gest: (t) => t < tw(13, 6) ? 'explain' : 'point', every: 1.1, overlay: graph(0.8) });
  // L14 cut the question, and one of mine
  const filmCut = (label) => (ctx, lt, W, H, SC) => { ctx.save(); ctx.translate(W / 2, H * 0.26); const k = clamp((lt - 0.3) / 0.3); ctx.fillStyle = '#1b1b1b'; for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * k * 60 * SC, s * k * 20 * SC); ctx.rotate(s * k * 0.2); ctx.fillRect(s > 0 ? 0 : -360 * SC, -70 * SC, 360 * SC, 140 * SC); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) ctx.fillRect((s > 0 ? 20 : -340) * SC + i * 56 * SC, -60 * SC, 30 * SC, 18 * SC); ctx.fillStyle = '#1b1b1b'; ctx.restore(); } ctx.fillStyle = '#ffd166'; ctx.font = `700 ${70 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 8 * SC); ctx.restore(); if (lt > 0.3) pop('SNIP', 0.5, 0.36, 0.1, 0.7, '#ffffff')(ctx, lt - 0.3, W, H, SC); };
  K.studioShot(tw(14), { expr: 'smile', gest: 'explain', cam: faceCam(hero, 4.6, 0.4, 48, 0.5), overlay: filmCut('Q3') });
  K.studioShot(tw(14, 4), { expr: 'smug', gest: 'count', cam: faceCam(hero, 3.6, -0.4, 44, 0.4), overlay: pop('TO BE FAIR', 0.5, 0.2, -0.06, 0.7, '#ffffff') });
  K.studioShot(tw(14, 8), { expr: 'happy', gest: 'explain', cam: faceCam(hero, 5.4, 0.8, 52, 0.6), overlay: filmCut("MAX'S Q") });
  // L15 the crew thinks I eat boogers
  S(tw(15), room({ light: 'warmK', set(lt, u, t) { crew.forEach((c, i) => { pose(c, { pos: [IR[0] - 4 + i * 2, 0.1, IR[2] + 6 + (i % 2)], rot: Math.PI + (i % 2 ? 0.4 : -0.4), face: 'grin' }); V2.talker(c, t, K.chat(t, i) * 0.6, 'smug', i % 2 ? 'hush' : 'point', i); }); }, cam: cam([IR[0], 5, IR[2] - 2], [IR[0], 5, IR[2] - 1], [IR[0], 4.4, IR[2] + 6], 54), overlay: pop('*whisper*', 0.5, 0.2, -0.06, 0.7, '#ffffff') }));
  S(tw(15, 5), room({ light: 'warmK', set(lt, u, t) { pose(hero, { pos: [IR[0], 0.1, IR[2] + 2], rot: Math.PI, face: 'sad' }); V2.talker(hero, t, 0, 'worried', 'shrug', 3); }, cam: headCam(hero, 5.6, 0.4, 0.5, 44), overlay: pop('BOOGER GUY', 0.5, 0.2, 0.06, 0.8, '#7dd87d') }));
  // L16 CTA, L17 the final LIE
  K.studioShot(tw(16), { expr: 'happy', gest: 'point', cam: faceCam(hero, 4.4, 0.2, 48, 0.6), overlay: K.follow(0.05) });
  K.studioShot(tw(16, 2), { expr: 'smug', gest: 'flash', cam: faceCam(hero, 3.6, -0.3, 44, 0.4) });
  K.studioShot(tw(17), { expr: 'shock', gest: 'idle', cam: faceCam(hero, 3.0, 0, 38, 0.2), shake: 0.15, overlay: K.all(K.redPulse, stamp('LIE', '#ff2a2a', 0)) });

  return K.finalize(['lie', 'detector', 'theo', 'secret', 'three', 'brutal', 'hooked', 'sweat', 'pulse', 'breathing', 'fine', 'heart', 'crazy', 'boogers', 'no', 'beeped', 'exploded', 'laughing', 'swear', 'never', 'silence', 'stared', 'stress', 'cut', 'fair', 'thinks', 'follow', 'don\'t'], null);
}
