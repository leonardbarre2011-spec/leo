// Episode: "every thirty seconds a giant rope sweeps through the town" — creepy TV mood, no music. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, lampGlows } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.creep = { top: '#0a1214', bot: '#2a3e3a', sun: '#a8c8bc', sunI: 1.25, hs: '#6a8a82', hg: '#1a2420', hI: 1.4, fog: '#16262a', elev: 0.9, az: -0.6, night: true, exp: 1.5 };
  PRESETS.creepRed = { top: '#1c0607', bot: '#4a1a1c', sun: '#e09090', sunI: 1.3, hs: '#9a4a4a', hg: '#1a0808', hI: 1.4, fog: '#3a1214', elev: 0.9, az: -0.6, night: true, exp: 1.5 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const Z0 = 0; // the rope's sweep line (relative z)
  // ================================================================= the twins (giant, in the fog)
  const twin = (side) => { const c = V2.makeChar2({ skin: '#f0e2d8', shirt: '#d8d8dc', pants: '#d8d8dc', sleeves: 'long', hair: 'long', hairColor: '#1b1b1b', shoes: '#1b1b1b', sole: '#1b1b1b', face: 'smile' }); prop(c.root); c.side = side; return c; };
  const twins = [twin(-1), twin(1)];
  const TS = 34, TX = 175;
  const eyes = twins.map(() => [0, 1].map(() => { const g = prop(glow('#ff3b3b', 2.2, 0.0)); scene.add(g); return g; }));
  const placeTwins = (t, theta, eyeK = 0) => twins.forEach((c, i) => { pose(c, { pos: H(c.side * TX, Z0 - 6, 0), rot: -c.side * Math.PI / 2, face: 'smile' }); c.root.scale.setScalar(TS); V2.talker(c, t, Math.max(0, Math.sin(t * 5 + i)) * 0.5, 'happy', 'idle', i); c.armR.rotation.x = -1.35 + Math.cos(theta) * 0.35; c.armR.rotation.z = c.side * 0.15; c.armL.rotation.x = -1.35 + Math.cos(theta) * 0.35; c.head.rotation.y = -c.side * 0.25; c.head.rotation.x = 0.15; eyes[i].forEach((g, k) => { g.visible = eyeK > 0; g.material.opacity = eyeK; g.position.copy(wpos(c.head, [k ? 0.38 : -0.38, 0.68, 0.98])); g.scale.setScalar(8); }); });
  // ================================================================= the rope (instanced segments rotating about the hand-to-hand axis)
  const NSEG = 70;
  const ropeIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10), new THREE.MeshStandardMaterial({ color: '#b02020', emissive: '#5a0808', emissiveIntensity: 1, roughness: 0.8 }), NSEG); ropeIM.frustumCulled = false; prop(ropeIM); scene.add(ropeIM);
  const mm = new THREE.Matrix4(), qq = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const ropePoint = (a, b, s, theta) => { const R = (a.y + 0.6) * Math.sin(Math.PI * s); const p = a.clone().lerp(b, s); p.y += Math.cos(theta) * R; p.z += Math.sin(theta) * R; return p; };
  const drawRope = (theta, thick = 1.3) => { twins.forEach(c => c.root.updateMatrixWorld(true)); const a = wpos(twins[0].armR, [0, -2.1, 0.3]), b = wpos(twins[1].armL, [0, -2.1, 0.3]); ropeIM.visible = true; for (let i = 0; i < NSEG; i++) { const p0 = ropePoint(a, b, i / NSEG, theta), p1 = ropePoint(a, b, (i + 1) / NSEG, theta); const d = p1.clone().sub(p0); const len = d.length(); qq.setFromUnitVectors(up, d.normalize()); mm.compose(p0.clone().lerp(p1, 0.5), qq, new THREE.Vector3(thick, len * 1.05, thick)); ropeIM.setMatrixAt(i, mm); } ropeIM.instanceMatrix.needsUpdate = true; };
  // pass schedule: theta = PI exactly when the rope is at the bottom (sweeping the street)
  const passes = [];
  const addP = (...ts) => passes.push(...ts);
  addP(tw(0, 8) + 0.2, tw(2, 6) + 0.9, tw(4, 2) + 0.2, tw(5, 2), tw(5, 3) + 0.1, tw(5, 6), tw(6, 3), tw(6, 9), tw(7, 7) + 0.1, tw(10, 2) + 0.2, tw(11) + 0.35, tw(12) + 0.35);
  for (let t = tw(13) + 0.3; t < tw(14); t += 0.85) addP(t);
  for (let t = tw(14); t < tw(20, 5) + 0.6; t += 2.4) addP(t);
  passes.sort((x, y) => x - y);
  const theta = (t) => { let i = 0; while (i < passes.length - 1 && passes[i + 1] <= t) i++; if (t < passes[0]) return Math.PI - (passes[0] - t) * 2.6; if (i >= passes.length - 1) return Math.PI + (t - passes[passes.length - 1]) * 2.6; const a = passes[i], b = passes[i + 1]; return Math.PI + 2 * Math.PI * (t - a) / (b - a); };
  const nearPass = (t) => passes.reduce((m, p) => Math.abs(t - p) < Math.abs(m) ? t - p : m, 1e9);
  const hop = (t, h = 2.6, w = 0.42) => { const d = nearPass(t); const k = clamp(1 - Math.abs(d) / w); return Math.sin(k * Math.PI / 2) * h * (k > 0 ? 1 : 0); };
  const jumpPose = (c, t, seed = 0) => { const y = hop(t + seed * 0.02); c.root.position.y += y; if (y > 0.05) { c.legL.rotation.x = -0.5; c.legR.rotation.x = -0.3; c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; } };
  // ================================================================= props
  const extras = K.extras(8, 4, 'open');
  const folk = [grandma, ...crowd, ...extras];
  const lineUp = (t, face = 'open', list = folk) => list.forEach((c, i) => { const x = -14 + i * (28 / list.length) + (i % 2) * 0.6; pose(c, { pos: H(x, Z0 + 2 + (i % 3) * 1.2), rot: Math.sin(i) * 0.25, face }); c.root.rotation.z = Math.sin(t * 0.7 + i) * 0.02; c.head.rotation.y = Math.sin(t * 0.4 + i) * 0.15; jumpPose(c, t, i); });
  const dustB = L.burst(60, '#3a4a46', 0.5, 9, 3, 6, 1.4);
  const podium = L.podium('MAYOR');
  const table = prop(new THREE.Group()); scene.add(table); mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.2, 20), M('#e8e2d6'), 0, 2.6, 0, table); mesh(new THREE.CylinderGeometry(0.3, 0.5, 2.5, 10), M('#3b2a1f'), 0, 1.25, 0, table); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; mesh(new THREE.CylinderGeometry(0.6, 0.55, 0.08, 14), M('#ffffff'), Math.cos(a) * 1.4, 2.75, Math.sin(a) * 1.4, table); }
  const bed = prop(new THREE.Group()); scene.add(bed); mesh(rb(4.6, 1.2, 8, 0.15), M('#4a3a5a'), 0, 0.9, 0, bed); mesh(rb(4.4, 0.8, 7.6, 0.3), M('#d8d8dc'), 0, 1.8, 0, bed); mesh(rb(3, 0.6, 1.3, 0.3), M('#ffffff'), 0, 2.4, -3, bed);
  const shoe = prop(new THREE.Group()); scene.add(shoe); mesh(rb(0.9, 0.6, 1.5, 0.2), M('#2b2d42'), 0, 0.3, 0, shoe); mesh(rb(1.0, 0.18, 1.6, 0.08), M('#ffffff'), 0, 0.05, 0, shoe); const lace = mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 16), M('#ffffff'), 0.5, 0.2, 0.3, shoe); lace.rotation.x = Math.PI / 2;
  const spot = new THREE.SpotLight('#ffe8c8', 0, 40, 0.5, 0.6, 1.2); spot.castShadow = false; scene.add(spot); scene.add(spot.target);
  const flashlight = prop(new THREE.Group()); scene.add(flashlight); mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 10), M('#2b2b2b'), 0, 0, 0, flashlight).rotation.x = Math.PI / 2; const flGlow = glow('#fff2d0', 3, 0.9); flGlow.position.z = 0.7; flashlight.add(flGlow);
  const torch = (on, from, to, I = 60) => { spot.intensity = on ? I : 0; if (on) { spot.position.set(...from); spot.target.position.set(...to); spot.target.updateMatrixWorld(); } };
  const flicker = (t) => { if (lampGlows) lampGlows.forEach((g, i) => { const r = Math.sin(t * 37 + i * 3) * Math.sin(t * 13 + i); g.material.opacity = r > 0.6 ? 0.08 : 0.75; }); };
  const fog = (near, far) => [near, far];
  // ================================================================= creepy TV overlay (applied to every shot)
  const tvFX = (ctx, tAbs, W, H, SC) => {
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(215,235,225,1)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 6 * SC) ctx.fillRect(0, y, W, 2 * SC);
    const r = rand(Math.floor(tAbs * 24) + 1); for (let i = 0; i < 260; i++) { const v = r() > 0.5 ? 255 : 0; ctx.fillStyle = `rgba(${v},${v},${v},0.07)`; ctx.fillRect(r() * W, r() * H, 3 * SC, 3 * SC); }
    if (r() < 0.06) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, r() * H, W, 40 * SC); }
    ctx.font = `600 ${40 * SC}px Fredoka`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(230,230,220,0.85)'; if (Math.sin(tAbs * 5) > -0.2) { ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(70 * SC, 110 * SC, 14 * SC, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(230,230,220,0.85)'; ctx.fillText('REC', 96 * SC, 112 * SC);
    const s = Math.floor(tAbs) + 9127; ctx.textAlign = 'right'; ctx.fillText(`CH 03   02:${String(31 + Math.floor(s / 60) % 20).padStart(2, '0')}:${String(s % 60).padStart(2, '0')} AM`, W - 60 * SC, 112 * SC);
  };
  const countdown = (n0, n1, red = false) => (ctx, lt, W, H, SC) => { const n = Math.max(0, Math.round(mix(n0, n1, clamp(lt / 0.9)))); ctx.save(); ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 18 * SC; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; const txt = `00:${String(n).padStart(2, '0')}`; ctx.strokeText(txt, W / 2, H * 0.22); ctx.fillStyle = red ? '#ff3b3b' : '#e8e8e0'; ctx.fillText(txt, W / 2, H * 0.22); ctx.restore(); };
  const cpop = (txt, y = 0.2, col = '#e8e8e0') => pop(txt, 0.5, y, 0, 0.7, col);
  const black = (ctx, lt, W, H) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };

  // ================================================================= shots
  const night = (o) => ({ light: 'creep', center: SQ, span: 40, fog: fog(30, 240), ...o });
  const faceLit = (t, expr = 'serious', gest = 'idle', pos = H(4, 16), rot = 0) => { pose(hero, { pos, rot, face: 'smile' }); K.T(hero, t, expr, gest, 3); jumpPose(hero, t, 1); const e = wpos(hero.head, [0, 0.6, 0]); torch(true, [e.x + Math.sin(rot) * 6 + 2, e.y - 1.5, e.z + Math.cos(rot) * 6], e.toArray(), 70); };
  const world = (t) => { const th = theta(t); placeTwins(t, th); drawRope(th); flicker(t); return th; };
  // L0 wide: the rope sweeps
  S(0, night({ set(lt, u, t) { world(t); lineUp(t); }, cam: u => ({ p: H(-3, 40, mix(10, 13, u)), l: H(0, Z0, 6), fov: 60 }) }));
  S(tw(0, 7), night({ set(lt, u, t) { world(t); lineUp(t); }, cam: u => ({ p: H(4, 26, 3), l: H(0, Z0, mix(10, 40, ease(u))), fov: 66 }), overlay: cpop('EVERY 30 SECONDS') }));
  // L1 nobody knows who's swinging it (face, torchlight)
  S(tw(1), night({ set(lt, u, t) { world(t); lineUp(t); faceLit(t, 'serious', 'idle'); }, cam: faceCam(hero, 4.6, 0.3, 48, 0.5) }));
  // L2 you hear it: a low whoosh (looking up into the fog)
  S(tw(2), night({ set(lt, u, t) { world(t); lineUp(t); folk.forEach(c => (c.head.rotation.x = -0.4)); }, cam: u => ({ p: H(2, Z0 + 9, 1.6), l: H(0, Z0 - 10, mix(8, 16, u)), fov: 60 }) }));
  S(tw(2, 4), night({ set(lt, u, t) { world(t); }, cam: u => ({ p: H(0, 14, 2), l: H(0, -20, 30), fov: 70 }), overlay: cpop('whoosh...', 0.22, '#9ab0a8') }));
  // L3 the ground shakes
  S(tw(3), night({ set(lt, u, t) { world(t); lineUp(t); dustB.update((lt * 1.2) % 1.4, H(0, Z0 + 3, 0.5)); }, cam: cam(H(6, 14, 1.2), H(6.2, 13.8, 1.2), H(-2, Z0, 1.0), 54), shake: 0.35 }));
  // L4 and you jump (slow push along the line)
  S(tw(4), night({ set(lt, u, t) { world(t); lineUp(t); }, cam: u => ({ p: H(mix(-16, -10, u), Z0 + 10, 2.5), l: H(4, Z0 + 2, 2.5), fov: 54 }), shake: 0.15 }));
  // L5 everyone: kids, grandmas, the mayor mid-sentence
  S(tw(5), night({ set(lt, u, t) { world(t); lineUp(t); }, cam: cam(H(8, Z0 + 15, 4), H(7, Z0 + 14, 4), H(0, Z0 + 2, 2), 60) }));
  S(tw(5, 2), night({ set(lt, u, t) { world(t); folk.forEach(c => (c.root.visible = false)); extras.slice(0, 3).forEach((c, i) => { pose(c, { pos: H(-3 + i * 2.4, Z0 + 3.5), rot: 0, face: 'open', scale: 0.7 }); c.root.scale.setScalar(0.7); jumpPose(c, t, i); }); }, cam: cam(H(0, Z0 + 10, 2), H(0, Z0 + 9.5, 2), H(0, Z0 + 3, 1.6), 50), overlay: cpop('KIDS') }));
  S(tw(5, 3), night({ set(lt, u, t) { world(t); pose(grandma, { pos: H(4, Z0 + 3), rot: Math.PI, face: 'open' }); V2.talker(grandma, t, 0, 'worried', 'idle', 2); jumpPose(grandma, t); }, cam: headCam(grandma, 4.6, 0.4, 0.2, 44), overlay: cpop('GRANDMAS') }));
  S(tw(5, 4), night({ set(lt, u, t) { world(t); podium.visible = true; podium.position.set(...H(-6, Z0 + 2, hop(t))); podium.rotation.y = Math.PI; pose(mayor, { pos: H(-6, Z0 + 0.8), rot: Math.PI, face: 'open' }); V2.talker(mayor, t, mouthAt(t) * 0 + K.chat(t, 4), 'serious', 'both', 4); jumpPose(mayor, t); }, cam: headCam(mayor, 5.2, -0.5, 0.4, 46), overlay: cpop('THE MAYOR') }));
  // L6 thirty second bites / naps
  S(tw(6), night({ set(lt, u, t) { world(t); table.visible = true; table.position.set(...H(10, Z0 + 2, hop(t))); extras.slice(3, 6).forEach((c, i) => { const a = i * 2.1; pose(c, { pos: H(10 + Math.cos(a) * 3.2, Z0 + 2 + Math.sin(a) * 3.2), rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face: 'open', sit: true }); c.root.position.y -= 0.4; c.armR.rotation.x = -1.6 + Math.sin(t * 6 + i) * 0.3; jumpPose(c, t, i); }); }, cam: cam(H(11, Z0 + 9, 9), H(10.8, Z0 + 8.6, 8.6), H(10, Z0 + 2, 2), 52), overlay: cpop('30 SECOND BITES') }));
  S(tw(6, 6), night({ set(lt, u, t) { world(t); bed.visible = true; bed.position.set(...H(-10, Z0 + 2, hop(t, 2.2))); bed.rotation.y = 0.3; const c = extras[6]; pose(c, { pos: [0, 0, 0], face: 'sleep' }); c.root.rotation.set(-Math.PI / 2, 0.3, 0); c.root.position.set(bed.position.x + 0.7, bed.position.y + 2.4, bed.position.z + 2.3); }, cam: cam(H(-4, Z0 + 10, 6), H(-4.5, Z0 + 9.5, 6), H(-10, Z0 + 2, 2), 52), overlay: cpop('30 SECOND NAPS') }));
  // L7 Gary tied his shoes at the wrong moment (cut to black at the pass)
  const pG = tw(7, 7) + 0.1;
  S(tw(7), night({ set(lt, u, t) { world(t); pose(gary, { pos: H(0, Z0 + 2), rot: Math.PI, face: 'smile' }); V2.talker(gary, t, 0, 'smile', 'idle', 5); gary.body.rotation.x = 1.0; gary.armL.rotation.x = -1.2; gary.armR.rotation.x = -1.2; gary.root.position.y -= 0.6; }, cam: cam(H(5, Z0 + 8, 2.5), H(4.5, Z0 + 7.5, 2.5), H(0, Z0 + 2, 1.5), 50) }));
  S(tw(7, 5), night({ set(lt, u, t) { world(t); pose(gary, { pos: H(0, Z0 + 2), rot: Math.PI, face: 'smile' }); V2.talker(gary, t, 0, 'smile', 'idle', 5); gary.body.rotation.x = 1.0; gary.root.position.y -= 0.6; }, cam: () => ({ p: H(-1.5, Z0 - 6, 1.0), l: H(0, Z0 + 2, 1.2), fov: 46 }), overlay: (ctx, lt, W, H, SC) => { if (tw(7, 5) + lt > pG - 0.05) black(ctx, lt, W, H); } }));
  // L8 we don't talk about Gary (the lone shoe)
  S(tw(8), night({ set(lt, u, t) { world(t); faceLit(t, 'serious', 'hush'); }, cam: faceCam(hero, 4.2, 0.2, 46, 0.4) }));
  S(tw(8, 3), night({ set(lt, u, t) { world(t); shoe.visible = true; shoe.position.set(...H(0, Z0 + 2, 0)); shoe.rotation.y = 0.6; torch(true, H(0, Z0 + 2, 12), H(0, Z0 + 2, 0), 120); }, cam: u => ({ p: H(1.6, Z0 + 5, 1.6 - u * 0.3), l: H(0, Z0 + 2, 0.3), fov: 40 }) }));
  // L9 the rope came early
  S(tw(9), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t); }, cam: u => ({ p: H(0, 36, 10), l: H(0, Z0, 14), fov: 58 }) });
  // L10-12 countdown 29 -> 20 -> 10
  S(tw(10), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t, 'shock'); }, cam: headCam(folk[2], 4, 0.5, 0, 42), overlay: countdown(30, 29) });
  S(tw(11), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t, 'shock'); }, cam: headCam(folk[7], 4, -0.5, 0, 42), overlay: countdown(29, 20, true), shake: 0.1 });
  S(tw(12), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t, 'shock'); }, cam: headCam(grandma, 3.6, 0.3, 0, 40), overlay: countdown(20, 10, true), shake: 0.15 });
  // L13 nobody walked anymore, we just stood there jumping
  S(tw(13), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t, 'tired'); }, cam: u => ({ p: H(mix(-6, 6, u), Z0 + 22, 14), l: H(0, Z0 + 2, 1), fov: 56 }), shake: 0.1 });
  S(tw(13, 5), { light: 'creepRed', center: SQ, span: 40, fog: fog(20, 160), set(lt, u, t) { world(t); lineUp(t, 'tired'); }, cam: cam(H(-2, Z0 + 10, 2), H(-1.5, Z0 + 9.5, 2.2), H(2, Z0 + 2, 2.5), 52), overlay: cpop('JUMPING', 0.2, '#ff6b6b') });
  // L14 followed the rope to the edge of town, into the fog
  const walkFog = (t, k) => { pose(hero, { pos: H(mix(20, 90, k), Z0 + 4), rot: Math.PI / 2, face: 'frown', walk: 1.0, t }); hero.armR.rotation.x = -1.4; flashlight.visible = true; flashlight.position.copy(wpos(hero.armR, [0, -2.1, 0.4])); flashlight.rotation.y = Math.PI / 2; jumpPose(hero, t, 1); const p = hero.root.position; torch(true, [p.x + 1, 4.5, p.z], [p.x + 20, 1, p.z], 140); };
  S(tw(14), night({ fog: fog(14, 120), set(lt, u, t) { world(t); walkFog(t, clamp((t - tw(14)) / 6) * 0.35); }, cam: () => { const p = hero.root.position; return { p: [p.x - 8, 4, p.z + 6], l: [p.x + 6, 3, p.z], fov: 54 }; } }));
  S(tw(14, 5), night({ fog: fog(14, 120), set(lt, u, t) { world(t); walkFog(t, clamp((t - tw(14)) / 6) * 0.35); }, cam: () => { const p = hero.root.position; return { p: [p.x + 7, 4.5, p.z + 2], l: [p.x, 4.2, p.z], fov: 46 }; }, overlay: cpop('THE EDGE OF TOWN') }));
  S(tw(14, 10), night({ fog: fog(8, 70), set(lt, u, t) { world(t); walkFog(t, 0.35 + clamp((t - tw(14, 10)) / 3) * 0.3); }, cam: () => { const p = hero.root.position; return { p: [p.x - 12, 3, p.z], l: [p.x + 10, 4, p.z], fov: 52 }; } }));
  // L15 and I saw them (eyes in the fog)
  S(tw(15), { light: 'creepRed', center: SQ, span: 80, fog: fog(30, 260), set(lt, u, t) { const th = theta(t); placeTwins(t, th, clamp(lt / 0.6)); drawRope(th); pose(hero, { pos: H(110, Z0 + 4), rot: Math.PI / 2, face: 'shock' }); }, cam: u => ({ p: H(70, Z0 + 14, 3), l: H(175, Z0 - 6, mix(100, 220, ease(u))), fov: 60 }) });
  // L16 two giant girls, holding each end, singing
  S(tw(16), { light: 'creepRed', center: SQ, span: 120, fog: fog(60, 700), set(lt, u, t) { const th = theta(t); placeTwins(t, th, 0.9); drawRope(th); }, cam: u => ({ p: H(0, 560, mix(150, 180, u)), l: H(0, Z0, 120), fov: 70 }), overlay: cpop('TWO GIANT GIRLS', 0.18) });
  S(tw(16, 3), { light: 'creepRed', center: SQ, span: 120, fog: fog(60, 700), set(lt, u, t) { const th = theta(t); placeTwins(t, th, 0.9); drawRope(th); }, cam: () => { const h = wpos(twins[1].armL, [0, -2.1, 0.3]); return { p: [h.x - 40, h.y + 10, h.z + 50], l: h.toArray(), fov: 50 }; } });
  S(tw(16, 6), { light: 'creepRed', center: SQ, span: 120, fog: fog(60, 700), set(lt, u, t) { const th = theta(t); placeTwins(t, th, 1); drawRope(th); }, cam: () => { const e = wpos(twins[0].head, [0, 0.6, 0]); return { p: [e.x + 170, e.y + 10, e.z + 110], l: e.toArray(), fov: 34 }; }, overlay: cpop('♪ ... ♪', 0.22, '#9ab0a8') });
  // L17 our town is their jumping game (crane out: the town between their feet)
  S(tw(17), { light: 'creepRed', center: SQ, span: 160, fog: fog(80, 900), set(lt, u, t) { world(t); lineUp(t); }, cam: u => ({ p: H(0, mix(40, 620, ease(u)), mix(20, 300, ease(u))), l: H(0, Z0, mix(10, 110, ease(u))), fov: 70 }) });
  S(tw(17, 6), { light: 'creepRed', center: SQ, span: 120, fog: fog(60, 700), set(lt, u, t) { const th = theta(t); placeTwins(t, th, 1); drawRope(th); }, cam: () => { const e = wpos(twins[1].head, [0, 0.6, 0]); return { p: [e.x - 170, e.y + 10, e.z + 110], l: e.toArray(), fov: 34 }; } });
  // L18 the count
  S(tw(18), { light: 'creepRed', center: SQ, span: 120, fog: fog(60, 700), set(lt, u, t) { const th = theta(t); placeTwins(t, th, 1); drawRope(th); }, cam: u => { const e = wpos(twins[0].head, [0, 0.6, 0]); return { p: [e.x + mix(190, 160, ease(u)), e.y + 10, e.z + mix(120, 100, ease(u))], l: e.toArray(), fov: 30 }; }, overlay: (ctx, lt, W, H, SC) => { ctx.save(); ctx.font = `700 ${78 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14 * SC; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; const n = Math.round(mix(1051150, 1051200, clamp(lt / 2.6))).toLocaleString('en-US'); ctx.strokeText(n, W / 2, H * 0.24); ctx.fillStyle = '#ff4d4d'; ctx.fillText(n, W / 2, H * 0.24); ctx.restore(); } });
  // L19 one more round (back in town, rope rising)
  S(tw(19), night({ set(lt, u, t) { world(t); lineUp(t, 'shock'); }, cam: u => ({ p: H(0, Z0 + 14, 2.2), l: H(0, Z0 - 20, mix(4, 50, ease(u))), fov: 66 }), shake: 0.12, overlay: cpop('ONE MORE ROUND', 0.2, '#ff4d4d') }));
  // L20 follow me, if you're still jumping
  S(tw(20), night({ set(lt, u, t) { world(t); lineUp(t); faceLit(t, 'serious', 'point'); }, cam: faceCam(hero, 4.4, 0, 48, 0.6), overlay: K.follow(0.1) }));
  S(tw(20, 5), night({ set(lt, u, t) { world(t); lineUp(t); faceLit(t, 'scared', 'idle'); }, cam: faceCam(hero, 6, 0.4, 52, 0.6), shake: 0.2 }));

  const out = K.finalize(['rope', 'thirty', 'seconds', 'nobody', 'swinging', 'whoosh', 'shakes', 'jump', 'everyone', 'kids', 'grandmas', 'mayor', 'bites', 'naps', 'gary', 'wrong', 'early', 'twenty', 'nine', 'ten', 'jumping', 'fog', 'saw', 'them', 'giant', 'girls', 'singing', 'game', 'counting', 'million', 'round', 'follow', 'still'], () => { spot.intensity = 0; flashlight.visible = false; eyes.flat().forEach(g => (g.visible = false)); });
  // creepy TV layer over everything (under the captions)
  A.SHOTS.forEach(sh => { const ov = sh.overlay; sh.overlay = (ctx, lt, W, H, SC) => { tvFX(ctx, sh.start + lt, W, H, SC); if (ov) ov(ctx, lt, W, H, SC); }; });
  return out;
}
