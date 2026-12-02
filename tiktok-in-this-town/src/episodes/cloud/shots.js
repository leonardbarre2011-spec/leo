// Episode: "every time you complain, a little rain cloud appears over your head" — Monday storm, compliments make suns. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.cloudy = { top: '#4f86c6', bot: '#d4e6f4', sun: '#fff4dc', sunI: 2.4, hs: '#dcefff', hg: '#7c8f5a', hI: 1.2, fog: '#d0e2f0', elev: 0.9, az: 0.5, night: false, exp: 1.06 };
  PRESETS.mondayC = { top: '#5a6a80', bot: '#b8c4d0', sun: '#e4e8ec', sunI: 1.8, hs: '#c4ccd4', hg: '#5a6050', hI: 1.25, fog: '#a8b4c0', elev: 0.9, az: 0.4, night: false, exp: 1.05 };
  PRESETS.stormC = { top: '#1a2230', bot: '#4a5a6a', sun: '#a8b4c4', sunI: 1.0, hs: '#7a8a9a', hg: '#2a3028', hI: 1.2, fog: '#3a4654', elev: 0.9, az: 0.4, night: true, exp: 1.28 };
  PRESETS.sunnyC = { top: '#2f86e6', bot: '#dff2ff', sun: '#fff4dc', sunI: 3.0, hs: '#e4f2ff', hg: '#7c9f5a', hI: 1.25, fog: '#d8ecff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const pin = (lt, a = 0, d = 0.25) => { const k = clamp((lt - a) / d); return k <= 0 ? 0 : Math.sin(k * Math.PI / 2) * (1 + 0.3 * Math.sin(k * Math.PI)); };

  // ================================================================= personal clouds + rain
  const cMat = new THREE.MeshStandardMaterial({ color: '#9aa6b6', roughness: 1, emissive: '#5a6a80', emissiveIntensity: 0.35 });
  const mkRain = (n, col, size, snow = false, w = 3.4, len = 0.55) => {
    const geo = snow ? new THREE.SphereGeometry(size, 6, 5) : new THREE.CylinderGeometry(size, size, len, 4);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }), n); im.frustumCulled = false; prop(im); scene.add(im);
    const r = rand(n * 31 + (snow ? 5 : 1) + Math.floor(w)); const d = Array.from({ length: n }, () => [(r() - 0.5) * w, (r() - 0.5) * w * 0.45, r()]);
    const m4 = new THREE.Matrix4();
    im.update = (t, o, h = 5, sp = snow ? 1.6 : 11) => { im.visible = true; d.forEach(([x, z, ph], i) => { const k = (t * sp / h + ph) % 1; const wx = snow ? Math.sin(t * 2 + i) * 0.35 : 0; m4.makeTranslation(o[0] + x + wx, o[1] - k * h, o[2] + z); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; };
    return im;
  };
  const mkCloud = (seed, mat = cMat) => { const g = prop(new THREE.Group()); scene.add(g); const r = rand(seed * 7 + 3); for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.85 + r() * 0.45, 12, 10), mat, (i - 2.5) * 0.72, (r() - 0.5) * 0.4 + (i % 2) * 0.35, (r() - 0.5) * 0.7, g); return g; };
  const PC = (seed, snow = false) => ({ g: mkCloud(seed), rn: mkRain(28, '#8fc4ff', 0.05, false), sn: snow ? mkRain(40, '#ffffff', 0.14, true) : null });
  const puff = L.burst(24, '#ffffff', 0.35, 5, 4, 5, 0.6);
  // hat: put a personal cloud over a character. s = scale (pop-in), rainOn, snowOn, dx offset
  const hat = (c, pc, t, s = 1, o = {}) => {
    if (s <= 0.01) return; const p = wpos(c.head, [0, 0, 0]); const dy = o.dy ?? 4.3, dx = o.dx ?? 0;
    const y = p.y + dy + Math.sin(t * 2 + (o.ph || 0)) * 0.15; pc.g.visible = true; pc.g.position.set(p.x + dx, y, p.z); pc.g.scale.setScalar(s * (o.sc || 1)); pc.g.rotation.y = o.ry ?? 0;
    const ground = o.ground ?? c.root.position.y; const h = Math.max(1, y - 0.5 - ground);
    if (o.rain !== false && s > 0.6) pc.rn.update(t + (o.ph || 0), [p.x + dx, y - 0.5, p.z], h);
    if (o.snow && pc.sn && s > 0.6) pc.sn.update(t, [p.x + dx, y - 0.5, p.z], h);
  };
  // suns
  const sunMat = new THREE.MeshBasicMaterial({ color: '#ffd23f' });
  const mkSun = () => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.SphereGeometry(0.85, 16, 12), sunMat, 0, 0, 0, g); const rays = new THREE.Group(); g.add(rays); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const r = mesh(new THREE.ConeGeometry(0.22, 0.7, 6), new THREE.MeshBasicMaterial({ color: '#ffb703' }), Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0, rays); r.rotation.z = a - Math.PI / 2; } for (const x of [-0.3, 0.3]) mesh(new THREE.SphereGeometry(0.1, 8, 6), M('#1b1b1b'), x, 0.15, 0.8, g); const sm = mesh(new THREE.TorusGeometry(0.25, 0.05, 6, 12, Math.PI), M('#1b1b1b'), 0, -0.1, 0.8, g); sm.rotation.z = Math.PI; g.rays = rays; return g; };
  const sunOn = (c, sn, t, s = 1, o = {}) => { if (s <= 0.01) return; const p = wpos(c.head, [0, 0, 0]); sn.visible = true; sn.position.set(p.x + (o.dx || 0), p.y + (o.dy ?? 4.0) + Math.sin(t * 3) * 0.15, p.z); sn.scale.setScalar(s); sn.rotation.y = o.ry ?? c.root.rotation.y; sn.rays.rotation.z = t * 1.5; };
  // poof a cloud (scale down) and pop the sun
  const swap = (c, pc, sn, lt, a, t, o = {}) => { const k = clamp((lt - a) / 0.2); hat(c, pc, t, 1 - k, o); if (lt >= a) { puff.update(lt - a, wpos(c.head, [0, o.dy ?? 4.3, 0]).toArray()); sunOn(c, sn, t, pin(lt, a + 0.1, 0.3), { dy: o.dy }); } };

  const folk = [...crowd, ...K.extras(6, 3, 'frown')];
  const fc = folk.map((_, i) => PC(10 + i)); const fs = folk.map(() => mkSun());
  const gC = PC(1), mC1 = PC(2), mC2 = PC(3), nC = PC(4, true), hC = PC(5);
  const gS = mkSun(), mS = mkSun(), nS = mkSun();

  // ================================================================= storm, flood, props
  const stormMat = new THREE.MeshStandardMaterial({ color: '#4a5262', roughness: 1, emissive: '#1a2230', emissiveIntensity: 0.4 });
  const SC = H(0, -6, 46);
  const storm = prop(new THREE.Group()); scene.add(storm); { const r = rand(77); for (let i = 0; i < 26; i++) mesh(new THREE.SphereGeometry(5 + r() * 4, 14, 10), stormMat, (r() - 0.5) * 60, (r() - 0.5) * 5, (r() - 0.5) * 30, storm); }
  const sRain = mkRain(700, '#9fc8ff', 0.07, false, 90, 1.6);
  const stormS = (t) => t < tw(7, 4) ? 0 : t < tw(9, 6) ? mix(0.55, 1, easeOut(clamp((t - tw(7, 4)) / 1.2))) : t < tw(17) ? mix(1, 1.45, easeOut(clamp((t - tw(9, 6)) / 1.0))) : 1.45 * (1 - ease(clamp((t - tw(17)) / (tw(18, 2) + 0.3 - tw(17)))));
  const flood = prop(mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: '#3a8ac0', transparent: true, opacity: 0.85, roughness: 0.08, emissive: '#0a3a5a', emissiveIntensity: 0.3 }), 0, 0, 0)); flood.rotation.x = -Math.PI / 2; scene.add(flood);
  const floodH = (t) => t < tw(10) ? 0 : t < tw(17) ? mix(0.3, 3.2, clamp((t - tw(10)) / 1.4)) : 3.2 * (1 - clamp((t - tw(17, 6)) / 2.4));
  const bolt = (k0, x = 0.5) => (ctx, lt, W, H, SC) => { const k = lt - k0; if (k < 0 || k > 0.22) return; ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - k / 0.22)})`; ctx.fillRect(0, 0, W, H); const r = rand(Math.floor(k0 * 100) + 3); ctx.save(); ctx.strokeStyle = '#fff8c0'; ctx.lineWidth = 12 * SC; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30 * SC; ctx.beginPath(); let px = W * x, py = 0; ctx.moveTo(px, py); while (py < H * 0.55) { px += (r() - 0.5) * 160 * SC; py += (50 + r() * 70) * SC; ctx.lineTo(px, py); } ctx.stroke(); ctx.restore(); };
  // world state from absolute time
  const world = (t) => {
    const s = stormS(t); if (s > 0.01) { storm.visible = true; storm.scale.setScalar(s); storm.position.set(SC[0], SC[1] + Math.sin(t * 0.7) * 0.6, SC[2]); storm.rotation.y = t * 0.05; if (t < tw(17, 6)) sRain.update(t, [SC[0], 44, SC[2] + 10], 44, 40); }
    const h = floodH(t); flood.visible = h > 0.05; flood.position.set(SQ[0], h, SQ[2]); return h;
  };
  // clock tower
  const TW = H(-16, -28, 0); const TT = 18;
  { const g = new THREE.Group(); g.position.set(...TW); scene.add(g); mesh(rb(6, TT, 6, 0.3), M('#d9c7a7'), 0, TT / 2, 0, g); mesh(rb(7, 0.8, 7, 0.2), M('#8a6a4a'), 0, TT + 0.4, 0, g); for (const [x, z] of [[-3.2, 0], [3.2, 0], [0, -3.2]]) mesh(new THREE.BoxGeometry(x ? 0.4 : 6.8, 1.2, x ? 6.8 : 0.4), M('#8a6a4a'), x, TT + 1.4, z, g); mesh(new THREE.ConeGeometry(2.2, 4, 4), M('#c0504d'), 0, TT + 3, -1.6, g).rotation.y = Math.PI / 4;
    const face = L.board(4.6, 4.6, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.46, 0, 7); c.fill(); c.lineWidth = 22; c.strokeStyle = '#3a2a1a'; c.stroke(); c.fillStyle = '#3a2a1a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * w * 0.38, 12, 0, 7); c.fill(); } c.lineCap = 'round'; c.lineWidth = 20; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2, h * 0.2); c.stroke(); c.lineWidth = 26; c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w * 0.7, h / 2); c.stroke(); });
    g.add(face); face.position.set(0, TT - 4, 3.06); keep.push(face);
    for (let y = 1; y < TT; y += 1.3) mesh(new THREE.BoxGeometry(1.8, 0.16, 0.3), M('#8a6a4a'), 1.6, y, 3.1, g); }
  const mega = prop(new THREE.Group()); scene.add(mega); { const c = mesh(new THREE.CylinderGeometry(0.75, 0.22, 1.7, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.4 }), 0, 0, 0.6, mega); c.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.75, 0.08, 6, 16), M('#e63946'), 0, 0, 1.45, mega); mesh(new THREE.BoxGeometry(0.2, 0.6, 0.25), M('#e63946'), 0, -0.4, 0.1, mega); }
  const holdMega = (c) => { c.armR.rotation.x = -1.7; c.armR.rotation.z = 0.5; mega.visible = true; const p = wpos(c.head, [0.1, 0.4, 1.2]); mega.position.copy(p); mega.rotation.set(0, c.root.rotation.y, 0); };
  // bakery with a loose roof
  const BK = H(14, -16, 0);
  const bakery = new THREE.Group(); bakery.position.set(...BK); scene.add(bakery); mesh(rb(8, 6, 7, 0.2), M('#f4d6a0'), 0, 3, 0, bakery); const bsg = L.board(5, 1.2, (c, w, h) => { c.fillStyle = '#c0504d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAKERY', w / 2, h / 2 + 4); }); bakery.add(bsg); bsg.position.set(0, 5.2, 3.55); keep.push(bsg); mesh(rb(2, 3, 0.3, 0.1), M('#7a4a2a'), 0, 1.5, 3.5, bakery);
  const roof = new THREE.Group(); scene.add(roof); mesh(new THREE.ConeGeometry(6.2, 2.4, 4), M('#c0504d'), 0, 0, 0, roof).rotation.y = Math.PI / 4;
  const roofAt = (t) => { const k = Math.max(0, t - (tw(10, 4) + 0.5)); roof.position.set(BK[0] + k * 6, 7.2 + k * k * 9, BK[2] + k * 2); roof.rotation.set(k * 3, k * 5, k * 2); roof.visible = k < 6; };
  // floaties
  const mattress = prop(new THREE.Group()); scene.add(mattress); mesh(rb(3.4, 0.9, 7.4, 0.35), M('#e8f0ff'), 0, 0.45, 0, mattress); for (let z = -3; z <= 3; z += 1.5) mesh(new THREE.BoxGeometry(3.42, 0.05, 0.08), M('#9ab0d8'), 0, 0.92, z, mattress); mesh(rb(2.6, 0.6, 1.4, 0.3), M('#ffffff'), 0, 1.1, -2.8, mattress);
  const raftG = prop(new THREE.Group()); scene.add(raftG); for (let x = -2; x <= 2; x += 1) mesh(new THREE.CylinderGeometry(0.45, 0.45, 5, 10), M('#b07a4a'), x, 0.3, 0, raftG).rotation.x = Math.PI / 2;
  const raftM = raftG.clone(); prop(raftM); scene.add(raftM);
  const tray = prop(new THREE.Group()); scene.add(tray); mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.12, 20), M('#c8ccd4', { metalness: 0.6 }), 0, 0, 0, tray); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.15, 12), M('#c8894a'), Math.cos(a) * 0.65, 0.12, Math.sin(a) * 0.65, tray); }
  const fl = (o, x, z, h, t, i) => { o.visible = true; o.position.set(...H(x, z, h + Math.sin(t * 2 + i) * 0.2)); o.rotation.z = Math.sin(t * 1.6 + i) * 0.06; o.rotation.x = Math.cos(t * 1.3 + i) * 0.05; };
  const GR = [-7, 8], GM = [5, 14], MR = [11, 6];
  const onRaft = (c, raft, xz, h, t, i, rot, face) => { fl(raft, xz[0], xz[1], h, t, i); raft.rotation.y = rot; pose(c, { pos: [raft.position.x, raft.position.y + 0.7, raft.position.z], rot, face }); };
  const onMat = (t, h, face = 'frown') => { fl(mattress, GM[0], GM[1], h, t, 5); mattress.rotation.y = 0.5; pose(gary, { pos: [mattress.position.x - Math.sin(0.5) * 0.4, mattress.position.y + 1.6, mattress.position.z + 0.6], rot: 0.5, face }); gary.root.rotation.set(-Math.PI / 2, 0, 0); gary.root.rotation.z = -0.5; };
  const puddle = prop(mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshStandardMaterial({ color: '#5aa8e0', roughness: 0.05, transparent: true, opacity: 0.8 }), 0, 0, 0)); puddle.rotation.x = -Math.PI / 2; scene.add(puddle);
  const snowCap = prop(mesh(new THREE.SphereGeometry(1, 12, 8), M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.2 }), 0, 0, 0)); scene.add(snowCap);
  const shadeD = prop(mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25 }), 0, 0, 0)); shadeD.rotation.x = -Math.PI / 2; scene.add(shadeD);
  const bench = new THREE.Group(); bench.position.set(...H(3, 22, 0)); bench.rotation.y = 0; scene.add(bench); mesh(rb(5, 0.4, 1.6, 0.1), M('#b07a4a'), 0, 1.6, 0, bench); mesh(rb(5, 1.4, 0.3, 0.1), M('#b07a4a'), 0, 2.6, -0.7, bench); for (const x of [-2, 2]) mesh(new THREE.BoxGeometry(0.3, 1.6, 1.4), M('#3a3a44'), x, 0.8, 0, bench);
  const BEN = H(3, 22, 0);

  // people helpers
  const spot = (i) => H(-12 + (i % 5) * 6 + (Math.floor(i / 5) % 2) * 3, -4 + Math.floor(i / 5) * 7);
  const stand = (t, face = 'frown', moan = true) => folk.forEach((c, i) => { pose(c, { pos: spot(i), rot: Math.sin(i * 2.3) * 0.5, face }); V2.talker(c, t, K.chat(t, i), moan ? 'worried' : 'happy', moan ? ['shrug', 'both', 'explain'][i % 3] : ['wave', 'point', 'both'][i % 3], i); });
  const swim = (t, h) => folk.forEach((c, i) => { const p = spot(i); pose(c, { pos: [p[0] + Math.sin(t * 0.6 + i) * 1.5, h - 4.2, p[2] + Math.cos(t * 0.5 + i) * 1.5], rot: Math.sin(i * 2.3) * 0.6, face: 'frown' }); c.armL.rotation.z = -2.2 - Math.sin(t * 8 + i) * 0.6; c.armR.rotation.z = 2.2 + Math.sin(t * 8 + i + 1) * 0.6; });
  const allHats = (t, s = 1, o = {}) => folk.forEach((c, i) => hat(c, fc[i], t, s, { ph: i, ...o }));
  const counter = (n0, n1, label, col = '#ffffff') => (ctx, lt, W, H, SC) => pop(`${label}${Math.round(mix(n0, n1, clamp(lt / 0.9)))}`, 0.5, 0.2, 0, 0.9, col)(ctx, 0.5, W, H, SC);
  const calCard = (top, big, col = '#e63946') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2) return; ctx.save(); ctx.translate(W / 2, H * 0.27); const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.scale(s, s); ctx.rotate(-0.05); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-230 * SC, -150 * SC, 460 * SC, 300 * SC, 30 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-230 * SC, -150 * SC, 460 * SC, 90 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${60 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(top, 0, -104 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${110 * SC}px Fredoka`; ctx.fillText(big, 0, 40 * SC); ctx.restore(); };
  const burnTint = (ctx, lt, W, H) => { const g = ctx.createRadialGradient(W / 2, H * 0.4, H * 0.1, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(255,80,40,0.10)'); g.addColorStop(1, 'rgba(255,60,30,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };

  // ================================================================= shots
  const street = (light, o) => ({ light, center: SQ, span: 40, fog: [70, 400], ...o });
  const RM = [600, 0, -600]; L.interior(RM[0], RM[2], 20, 16, 8, { doors: false, windows: true, lamps: [[0, 0], [-5, 0]] });
  // L0 intro
  S(0, street('cloudy', { set(lt, u, t) { world(t); stand(t, 'smile', false); pose(hero, { pos: H(4, 16), rot: -0.3, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 6), street('cloudy', { set(lt, u, t) { pose(gary, { pos: H(0, 10), rot: 0, face: 'frown' }); V2.talker(gary, t, K.chat(t, 1), 'worried', 'shrug', 3); hat(gary, gC, t, pin(lt, 0.3), { rain: lt > 0.6 }); if (lt > 0.3) puff.update(lt - 0.3, wpos(gary.head, [0, 4.3, 0]).toArray()); }, cam: cam(H(2, 23, 7.5), H(1.5, 22, 7.5), H(0, 10, 7.5), 50), overlay: (ctx, lt, W, H, SC) => pop('POOF', 0.5, 0.18, -0.08, 0.9, '#ffffff')(ctx, lt - 0.3, W, H, SC) }));
  S(tw(0, 9), street('cloudy', { set(lt, u, t) { pose(gary, { pos: H(0, 10), rot: 0, face: 'tired' }); V2.talker(gary, t, 0, 'worried', 'idle', 3); hat(gary, gC, t); }, cam: u => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 2, e.y - 0.5, e.z + 6.5 - u], l: [e.x, e.y + 2.6, e.z], fov: 50 }; }, overlay: pop('RAIN CLOUD', 0.5, 0.8, 0.05, 0.85, '#8fc4ff') }));
  // L1 follows you everywhere
  S(tw(1), street('cloudy', { set(lt, u, t) { const z = mix(16, 2, u); pose(gary, { pos: H(-4, z), rot: Math.PI, face: 'frown', walk: 1.3, t }); hat(gary, gC, t); pose(hero, { pos: H(4, 16), rot: -0.3 }); }, cam: u => { const z = mix(16, 2, u); return { p: H(-12, z - 6, 6), l: H(-4, z, 6), fov: 52 }; }, overlay: pop('IT FOLLOWS', 0.5, 0.2, -0.06, 0.85, '#ffffff') }));
  S(tw(1, 4), { light: 'warmK', center: RM, span: 20, fog: [40, 200], set(lt, u, t) { pose(gary, { pos: [RM[0] + 1, 0.1, RM[2] - 1], rot: 0.2, face: 'tired' }); V2.talker(gary, t, 0, 'worried', 'idle', 3); gary.armR.rotation.x = -1.6; hat(gary, gC, t, 1, { dy: 3.6 }); puddle.visible = true; puddle.position.set(RM[0] + 1, 0.15, RM[2] - 1); puddle.scale.setScalar(2.2); }, cam: cam([RM[0] + 5, 6, RM[2] + 9], [RM[0] + 4, 6, RM[2] + 8], [RM[0] + 1, 5, RM[2] - 1], 54), overlay: pop('EVERYWHERE', 0.5, 0.2, 0.06, 0.85, '#ffd166') });
  // L2 Gary complains about everything, wet since 2019
  S(tw(2), street('cloudy', { set(lt, u, t) { pose(gary, { pos: H(0, 10), rot: 0.2, face: 'frown' }); V2.talker(gary, t, K.chat(t, 2) * 1.2, 'serious', ['shrug', 'both', 'point'][Math.floor(lt * 2.5) % 3], 3); hat(gary, gC, t); }, cam: headCam(gary, 5.2, 0.8, 0.4, 46), overlay: pop('GARY', 0.5, 0.2, -0.06, 1.0, '#7dff7a') }));
  S(tw(2, 4), street('cloudy', { set(lt, u, t) { pose(gary, { pos: H(0, 10), rot: 0.2, face: 'tired' }); V2.talker(gary, t, 0, 'worried', 'idle', 3); gary.armL.rotation.z = -0.4; gary.armR.rotation.z = 0.4; hat(gary, gC, t); puddle.visible = true; puddle.position.set(...H(0, 10, 0.15)); puddle.scale.setScalar(2.5 + lt); }, cam: orbit(H(0, 10, 4), 12, 5, 1.2, 1.8, 54, 4.5) }));
  S(tw(2, 8), street('cloudy', { set(lt, u, t) { pose(gary, { pos: H(0, 10), rot: 0.2, face: 'tired' }); V2.talker(gary, t, mouthAt(t) * 0, 'worried', 'idle', 3); hat(gary, gC, t); puddle.visible = true; puddle.position.set(...H(0, 10, 0.15)); puddle.scale.setScalar(3.5); }, cam: headCam(gary, 4.2, -0.6, 1.4, 44), overlay: counter(2026, 2019, 'DRY SINCE ', '#8fc4ff') }));
  // L3 mayor: one cloud, then two
  const mayorAt = (t, face) => pose(mayor, { pos: H(-6, 8), rot: 0.3, face });
  S(tw(3), street('cloudy', { set(lt, u, t) { mayorAt(t, 'frown'); V2.talker(mayor, t, K.chat(t, 4), 'serious', 'both', 4); hat(mayor, mC1, t); }, cam: headCam(mayor, 6, 1, 1.2, 46), overlay: pop('THE MAYOR', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(3, 2), street('cloudy', { set(lt, u, t) { mayorAt(t, 'frown'); V2.talker(mayor, t, K.chat(t, 4) * 1.3, 'serious', 'point', 4); mayor.armR.rotation.x = -2.8 + Math.sin(t * 14) * 0.25; hat(mayor, mC1, t); }, cam: u => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 4, e.y - 1.5, e.z + 6], l: [e.x, e.y + 2, e.z], fov: 54 }; } }));
  S(tw(3, 6), street('cloudy', { set(lt, u, t) { mayorAt(t, 'shock'); V2.talker(mayor, t, 0.3, 'shock', 'idle', 4); hat(mayor, mC1, t, 1, { dx: -1.9 * clamp(lt / 0.3) }); hat(mayor, mC2, t, pin(lt, 0.3), { dx: 1.9, ph: 2 }); if (lt > 0.3) puff.update(lt - 0.3, wpos(mayor.head, [1.9, 4.3, 0]).toArray()); }, cam: cam(H(-3, 23, 7), H(-3.5, 22, 7.5), H(-6, 8, 7.5), 48), overlay: (ctx, lt, W, H, SC) => pop('x2', 0.5, 0.18, 0.08, 1.3, '#ff5a5a')(ctx, lt - 0.3, W, H, SC) }));
  // L4 grandma: cold -> snow
  const nanAt = (t, face) => { pose(grandma, { pos: H(6, 8), rot: -0.3, face }); grandma.root.rotation.z = Math.sin(t * 40) * 0.025; grandma.armL.rotation.z = -0.9; grandma.armR.rotation.z = 0.9; grandma.armL.rotation.x = -0.9; grandma.armR.rotation.x = -0.9; };
  S(tw(4), street('cloudy', { set(lt, u, t) { nanAt(t, 'frown'); V2.talker(grandma, t, K.chat(t, 5), 'worried', 'idle', 5); grandma.armL.rotation.x = -0.9; grandma.armR.rotation.x = -0.9; hat(grandma, nC, t); }, cam: headCam(grandma, 5.4, -0.8, 0.8, 46), overlay: pop('BRRR', 0.5, 0.2, -0.06, 1.0, '#bfe9ff') }));
  S(tw(4, 5), street('cloudy', { set(lt, u, t) { nanAt(t, 'shock'); hat(grandma, nC, t, 1, { rain: false, snow: true }); }, cam: u => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x - 2, e.y + 0.5, e.z + 6.5 - u], l: [e.x, e.y + 2.4, e.z], fov: 52 }; }, overlay: pop('SNOW', 0.5, 0.8, 0.06, 1.0, '#ffffff') }));
  S(tw(4, 7), street('cloudy', { set(lt, u, t) { nanAt(t, 'tired'); hat(grandma, nC, t, 1, { rain: false, snow: true }); snowCap.visible = true; snowCap.position.copy(wpos(grandma.head, [0, 1.3, 0])); snowCap.scale.set(1.1, 0.35 + lt * 0.5, 1.1); }, cam: orbit(H(6, 8, 6), 10, 7, 1.0, 1.6, 50, 6) }));
  // L5 hero never complains (wet socks)
  S(tw(5), street('cloudy', { set(lt, u, t) { stand(t, 'smile', false); pose(hero, { pos: H(4, 16), rot: -0.3, face: 'smile' }); K.T(hero, t, 'smug', 'count', 6); }, cam: faceCam(hero, 4.6, -0.4, 50, 0.6) }));
  S(tw(5, 3), street('cloudy', { set(lt, u, t) { pose(hero, { pos: H(4, 16), rot: -0.3, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 6); }, cam: orbit(H(4, 16, 6), 9, 7.5, 1.0, 1.5, 48, 6), overlay: pop('NICE?', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  S(tw(5, 7), street('cloudy', { set(lt, u, t) { pose(hero, { pos: H(4, 16), rot: -0.3, face: 'frown' }); puddle.visible = true; puddle.position.set(...H(4.6, 17, 0.12)); puddle.scale.setScalar(1.6); hero.legR.rotation.x = lt < 0.3 ? -0.8 + lt * 2.6 : 0; L; }, cam: () => ({ p: H(7, 22, 1.2), l: H(4.4, 16.6, 0.6), fov: 44 }), overlay: pop('WET SOCKS', 0.5, 0.2, -0.06, 0.9, '#8fc4ff') }));
  S(tw(5, 10), street('cloudy', { set(lt, u, t) { pose(hero, { pos: H(4, 16), rot: -0.3, face: 'frown' }); K.T(hero, t, 'shock', 'hush', 6); hero.root.rotation.z = Math.sin(t * 30) * 0.02; }, cam: headCam(hero, 4.2, 0.4, 0.3, 44), overlay: pop('EW', 0.5, 0.2, 0.08, 1.1, '#7dff7a') }));
  // L6 last Monday everyone complained
  S(tw(6), street('mondayC', { set(lt, u, t) { stand(t, 'tired', false); folk.forEach(c => (c.body.rotation.x = 0.15)); }, cam: u => ({ p: H(0, 32, 12), l: H(0, 0, 4), fov: 56 }), overlay: calCard('LAST', 'MONDAY') }));
  S(tw(6, 3), street('mondayC', { set(lt, u, t) { stand(t); folk.forEach((c, i) => hat(c, fc[i], t, pin(lt, 0.12 * (i % 5)), { ph: i })); }, cam: cam(H(-14, 12, 7), H(-12, 11, 7), H(-6, -4, 7), 52), overlay: pop('UGH', 0.3, 0.2, -0.1, 0.9, '#ffffff') }));
  S(tw(6, 6), street('mondayC', { set(lt, u, t) { stand(t); allHats(t); }, cam: cam(H(8, 15, 8), H(7, 15, 8), H(0, -4, 6), 52), overlay: pop('UGH', 0.7, 0.24, 0.1, 0.9, '#ffffff') }));
  S(tw(6, 7), street('mondayC', { set(lt, u, t) { stand(t); allHats(t); }, cam: u => ({ p: H(0, 30, mix(24, 30, u)), l: H(0, 0, 4), fov: 54 }), overlay: pop('SAME TIME', 0.5, 0.2, -0.06, 0.85, '#ffd166') }));
  // L7 clouds rise and crash
  const rise = (t, k) => folk.forEach((c, i) => { const p = wpos(c.head, [0, 4.3, 0]); const tgt = [SC[0] + (i % 5 - 2) * 4, SC[1] - 4 + (i % 3), SC[2] + (Math.floor(i / 5) - 1) * 4]; const q = mix3(p.toArray(), tgt, ease(k)); const g = fc[i].g; g.visible = true; g.position.set(...q); g.scale.setScalar(1 + k * 2); });
  S(tw(7), street('mondayC', { set(lt, u, t) { stand(t, 'shock', false); rise(t, clamp(lt / 1.0) * 0.85); }, cam: u => ({ p: H(0, 34, 4), l: H(0, -4, mix(10, 24, u)), fov: 62 }), overlay: pop('UP UP UP', 0.5, 0.8, -0.06, 0.8, '#ffffff') }));
  S(tw(7, 4), street('stormC', { set(lt, u, t) { stand(t, 'shock', false); world(t); if (lt < 0.25) rise(t, 0.85 + lt * 0.6); }, cam: u => ({ p: H(0, 40, 10), l: H(0, -6, 30), fov: 64 }), shake: 0.25, overlay: K.all(K.flash(0.05, 0.3), (ctx, lt, W, H, SC) => pop('CRASH', 0.5, 0.75, -0.08, 1.2, '#ff5a5a')(ctx, lt - 0.05, W, H, SC)) }));
  // L8 one giant storm
  S(tw(8), street('stormC', { set(lt, u, t) { world(t); stand(t, 'shock', false); }, cam: u => ({ p: H(0, 70, mix(20, 26, u)), l: H(0, -6, 26), fov: 62 }), overlay: K.all(bolt(0.3, 0.4), pop('GIANT STORM', 0.5, 0.78, -0.06, 0.85, '#ffffff')) }));
  S(tw(8, 3), street('stormC', { set(lt, u, t) { world(t); stand(t, 'shock', false); }, cam: u => ({ p: H(-5, 32, 2), l: H(0, -10, mix(24, 36, u)), fov: 62 }), overlay: bolt(0.25, 0.6) }));
  // L9 everyone complained about the storm -> bigger
  S(tw(9), street('stormC', { set(lt, u, t) { world(t); stand(t); }, cam: cam(H(-4, 26, 6), H(-3, 24, 6), H(0, 0, 5), 54), overlay: pop('UGH!!', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(9, 2), street('stormC', { set(lt, u, t) { world(t); stand(t); const c = folk[2]; c.armR.rotation.x = -2.8 + Math.sin(t * 14) * 0.3; c.head.rotation.x = -0.4; }, cam: () => { const e = wpos(folk[2].head, [0, 0, 0]); const yaw = folk[2].root.rotation.y; return { p: [e.x + Math.sin(yaw) * 4.5 + 1, e.y - 1.8, e.z + Math.cos(yaw) * 4.5], l: [e.x, e.y + 1.5, e.z], fov: 50 }; }, overlay: bolt(0.5, 0.3) }));
  S(tw(9, 6), street('stormC', { set(lt, u, t) { world(t); stand(t, 'shock', false); }, cam: u => ({ p: H(0, 60, mix(18, 30, u)), l: H(0, -6, 28), fov: 66 }), shake: 0.1, overlay: K.all(bolt(0.15, 0.55), pop('BIGGER', 0.5, 0.8, -0.06, 1.0, '#ff5a5a')) }));
  // L10 flood, bakery roof, Gary on mattress
  const scene10 = (t) => { const h = world(t); swim(t, h); roofAt(t); return h; };
  S(tw(10), street('stormC', { set(lt, u, t) { scene10(t); }, cam: u => ({ p: H(-6, 32, mix(9, 7, u)), l: H(0, 0, 2), fov: 60 }), overlay: pop('FLOOD', 0.5, 0.2, -0.06, 1.0, '#6ec6ff') }));
  S(tw(10, 3), street('stormC', { set(lt, u, t) { scene10(t); }, cam: (u, lt) => ({ p: [BK[0] - 8, 6, BK[2] + 18], l: [BK[0], mix(5, 12, clamp((lt - 0.4) / 0.8)), BK[2]], fov: 56 }), overlay: K.all(bolt(0.4, 0.7), (ctx, lt, W, H, SC) => pop('BYE ROOF', 0.5, 0.75, 0.06, 0.9, '#ffffff')(ctx, lt - 0.6, W, H, SC)) }));
  S(tw(10, 8), street('stormC', { set(lt, u, t) { const h = scene10(t); onMat(t, h); hat(gary, gC, t, 1, { dy: 4, ground: h }); V2.talker(gary, t, K.chat(t, 2), 'worried', 'idle', 3); }, cam: u => ({ p: [mattress.position.x - 5, h0() + 6, mattress.position.z + 9], l: [mattress.position.x, mattress.position.y + 1, mattress.position.z - 1.5], fov: 54 }), overlay: pop('MATTRESS', 0.5, 0.2, -0.06, 0.9, '#e8f0ff') }));
  const h0 = () => flood.position.y;
  S(tw(10, 13), street('stormC', { set(lt, u, t) { const h = scene10(t); onMat(t, h, 'frown'); hat(gary, gC, t, 1, { dy: 4, ground: h }); V2.talker(gary, t, K.chat(t, 2) * 1.2, 'serious', 'idle', 3); gary.armR.rotation.x = -2.8 + Math.sin(t * 12) * 0.3; }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y + 5.5, e.z + 3.5], l: [e.x, e.y, e.z], fov: 50 }; } }));
  // L11 climb the clock tower with a megaphone
  const top = [TW[0], TT + 0.9, TW[2] + 2.2];
  S(tw(11), street('stormC', { set(lt, u, t) { world(t); const y = mix(4, TT - 2, clamp(lt / 1.0)); pose(hero, { pos: [TW[0] + 1.6, y, TW[2] + 3.7], rot: Math.PI, face: 'frown' }); hero.armL.rotation.x = -2.6 + Math.sin(t * 14) * 0.5; hero.armR.rotation.x = -2.6 - Math.sin(t * 14) * 0.5; hero.legL.rotation.x = -0.6 * Math.max(0, Math.sin(t * 14)); hero.legR.rotation.x = -0.6 * Math.max(0, -Math.sin(t * 14)); }, cam: u => { const y = mix(4, TT - 2, clamp(u * 1.1)); return { p: [TW[0] + 9, y + 1, TW[2] + 10], l: [TW[0] + 1.6, y + 2.5, TW[2] + 3], fov: 58 }; }, overlay: K.all(K.speed, pop('CLOCK TOWER', 0.5, 0.2, -0.06, 0.85, '#ffffff')) }));
  S(tw(11, 6), street('stormC', { set(lt, u, t) { world(t); pose(hero, { pos: top, rot: 0, face: 'grin' }); if (lt > 0.25) holdMega(hero); else { hero.armR.rotation.x = -2.6; } }, cam: cam([top[0] + 3, top[1] - 4, top[2] + 9], [top[0] + 2.5, top[1] - 3.5, top[2] + 8], [top[0], top[1] + 4, top[2]], 54), overlay: (ctx, lt, W, H, SC) => pop('MEGAPHONE', 0.5, 0.78, 0.06, 0.85, '#e63946')(ctx, lt - 0.25, W, H, SC) }));
  // L12 the only thing that could save us
  S(tw(12), street('stormC', { set(lt, u, t) { world(t); pose(hero, { pos: top, rot: 0, face: 'smile' }); holdMega(hero); hero.armR.rotation.x = -0.4; mega.visible = false; K.T(hero, t, 'serious', 'explain', 7); }, cam: orbit([top[0], top[1] + 4, top[2]], 14, top[1] - 1, 1.0, 2.0, 56), overlay: bolt(0.3, 0.3) }));
  S(tw(12, 4), street('stormC', { set(lt, u, t) { world(t); pose(hero, { pos: top, rot: 0, face: 'smile' }); K.T(hero, t, 'serious', 'point', 7); }, cam: headCam(hero, 4.6, 0.5, 0.3, 46) }));
  S(tw(12, 8), street('stormC', { set(lt, u, t) { world(t); pose(hero, { pos: top, rot: 0, face: 'smile' }); K.T(hero, t, 'serious', 'idle', 7); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x, e.y - 0.3, e.z + mix(4.5, 3.4, ease(u))], l: [e.x, e.y - 0.3, e.z], fov: 42 }; }, overlay: K.vignette() }));
  // L13 "Grandma, your cookies are amazing"
  const floaters = (t, h) => { swim(t, h); onRaft(grandma, raftG, GR, h, t, 1, 0.6, 'frown'); onMat(t, h); };
  S(tw(13), street('stormC', { set(lt, u, t) { world(t); pose(hero, { pos: top, rot: 0, face: 'open' }); holdMega(hero); K.T(hero, t, 'happy', 'idle', 7); holdMega(hero); }, cam: headCam(hero, 5.5, -1.5, 0.6, 50), shake: 0.08, overlay: K.all(K.speed, pop('GRANDMA!', 0.5, 0.2, -0.06, 1.0, '#ffd166')) }));
  S(tw(13, 1), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); hat(grandma, nC, t, 1, { rain: false, snow: true, ground: h }); tray.visible = true; tray.position.copy(wpos(grandma.armR, [0, -2.0, 0.6])); grandma.armR.rotation.x = -1.3; V2.talker(grandma, t, 0, 'shock', 'idle', 5); grandma.armR.rotation.x = -1.3; }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 4, e.y + 0.5, e.z + 7], l: [e.x, e.y - 0.5, e.z], fov: 50 }; }, overlay: pop('COOKIES = AMAZING', 0.5, 0.2, -0.04, 0.6, '#ffffff') }));
  // L14 tiny sun
  S(tw(14), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); grandma.root.rotation.z = 0; swap(grandma, nC, nS, lt, 0.25, t, { snow: true, rain: false, ground: h }); V2.talker(grandma, t, 0, lt > 0.4 ? 'happy' : 'shock', 'idle', 5); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 3, e.y + 1.5, e.z + 7.5], l: [e.x, e.y + 2, e.z], fov: 50 }; }, overlay: (ctx, lt, W, H, SC) => pop('TINY SUN', 0.5, 0.78, 0.06, 0.95, '#ffd23f')(ctx, lt - 0.35, W, H, SC) }));
  S(tw(14, 3), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); pose(grandma, { pos: [raftG.position.x, raftG.position.y + 0.7 + Math.abs(Math.sin(t * 7)) * 0.4, raftG.position.z], rot: 0.6, face: 'grin', cheer: true, t }); sunOn(grandma, nS, t); }, cam: u => ({ p: [raftG.position.x + mix(7, 4, u), raftG.position.y + 6, raftG.position.z + 8], l: [raftG.position.x, raftG.position.y + 4.5, raftG.position.z], fov: 52 }) }));
  // L15 mayor -> Gary: nice hair
  const mayorRaft = (t, h, face = 'smile') => onRaft(mayor, raftM, MR, h, t, 3, -1.2, face);
  S(tw(15), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); sunOn(grandma, nS, t); mayorRaft(t, h); hat(mayor, mC1, t, 1, { dx: -1.9, ground: h }); hat(mayor, mC2, t, 1, { dx: 1.9, ph: 2, ground: h }); hat(gary, gC, t, 1, { dy: 4, ground: h }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'point', 4); }, cam: u => { const e = wpos(mayor.head, [0, 0, 0]); const yaw = mayor.root.rotation.y; const d = 8 - u; return { p: [e.x + Math.sin(yaw) * d + 1.5, e.y + 0.5, e.z + Math.cos(yaw) * d], l: [e.x, e.y + 1.6, e.z], fov: 56 }; } }));
  S(tw(15, 4), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); hat(gary, gC, t, 1, { dy: 4, ground: h }); V2.talker(gary, t, 0, 'worried', 'idle', 3); }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 2, e.y + 4, e.z + 2], l: [e.x, e.y + 0.6, e.z - 0.5], fov: 46 }; }, overlay: pop('NICE HAIR', 0.5, 0.2, -0.06, 0.95, '#ffd166') }));
  S(tw(15, 9), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); swap(gary, gC, gS, lt, 0.2, t, { dy: 4, ground: h }); V2.talker(gary, t, 0, lt > 0.35 ? 'happy' : 'shock', 'idle', 3); }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 5, e.y + 5, e.z + 6], l: [e.x, e.y + 1.5, e.z - 0.5], fov: 50 }; }, overlay: (ctx, lt, W, H, SC) => pop('SUN!', 0.5, 0.2, 0.06, 1.1, '#ffd23f')(ctx, lt - 0.3, W, H, SC) }));
  // L16 Gary: thank you -> mayor's sun
  S(tw(16), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); onMat(t, h, 'open'); sunOn(gary, gS, t, 1, { dy: 4 }); V2.talker(gary, t, 0, 'worried', 'think', 3); gary.head.rotation.y = Math.sin(t * 3) * 0.3; }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y + 6, e.z + 3], l: [e.x, e.y + 0.5, e.z], fov: 50 }; }, overlay: pop('...', 0.5, 0.2, 0, 1.2, '#ffffff') }));
  S(tw(16, 6), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); onMat(t, h, 'grin'); sunOn(gary, gS, t, 1, { dy: 4 }); V2.talker(gary, t, mouthAt(t), 'happy', 'wave', 3); mayorRaft(t, h, 'smile'); hat(mayor, mC1, t, 1, { dx: -1.9, ground: h }); hat(mayor, mC2, t, 1, { dx: 1.9, ph: 2, ground: h }); }, cam: cam(H(2, 28, 9), H(3, 27, 9), H(8, 10, 4), 50), overlay: pop('THANK YOU', 0.5, 0.2, -0.06, 0.9, '#7dff7a') }));
  S(tw(16, 11), street('stormC', { set(lt, u, t) { const h = world(t); floaters(t, h); mayorRaft(t, h, lt > 0.35 ? 'grin' : 'shock'); const k = clamp((lt - 0.2) / 0.2); hat(mayor, mC1, t, 1 - k, { dx: -1.9, ground: h }); hat(mayor, mC2, t, 1 - k, { dx: 1.9, ph: 2, ground: h }); if (lt > 0.2) { puff.update(lt - 0.2, wpos(mayor.head, [0, 4.3, 0]).toArray()); sunOn(mayor, mS, t, pin(lt, 0.3, 0.3)); } }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x - 6.5, e.y + 1, e.z + 2], l: [e.x, e.y + 2, e.z], fov: 50 }; }, overlay: (ctx, lt, W, H, SC) => pop('SUN!', 0.5, 0.2, -0.06, 1.1, '#ffd23f')(ctx, lt - 0.3, W, H, SC) }));
  // L17 everyone compliments, suns everywhere
  const suns = (t, lt, a0, step) => folk.forEach((c, i) => sunOn(c, fs[i], t, pin(lt, a0 + i * step, 0.25), { dy: 3.6 }));
  S(tw(17), street('drizzle' in PRESETS ? 'stormC' : 'stormC', { set(lt, u, t) { const h = world(t); swim(t, h); folk.forEach((c, i) => { pose(c, { pos: c.root.position.toArray(), rot: c.root.rotation.y, face: 'grin' }); }); suns(t, lt, 0.1, 0.09); }, cam: u => ({ p: H(0, 30, mix(14, 18, u)), l: H(0, 0, 2), fov: 58 }), overlay: pop('ONE BY ONE', 0.5, 0.2, -0.06, 0.85, '#ffd23f') }));
  S(tw(17, 6), street('cloudy', { set(lt, u, t) { const h = world(t); if (h > 0.2) swim(t, h); else stand(t, 'grin', false); folk.forEach(c => (c.face && 0)); suns(t, 99, 0, 0); onRaft(grandma, raftG, GR, h, t, 1, 0.6, 'grin'); sunOn(grandma, nS, t); }, cam: orbit(H(0, 4, 4), 26, 14, 0.9, 1.7, 58, 3), overlay: pop('COMPLIMENTS', 0.5, 0.2, 0.06, 0.85, '#ff70a6') }));
  // L18 storm vanished
  S(tw(18), street('cloudy', { set(lt, u, t) { world(t); stand(t, 'grin', false); suns(t, 99, 0, 0); }, cam: u => ({ p: H(0, 40, 6), l: H(0, -6, 30), fov: 64 }) }));
  S(tw(18, 2), street('sunnyC', { set(lt, u, t) { world(t); stand(t, 'grin', false); suns(t, 99, 0, 0); folk.forEach((c, i) => { c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.5; }); }, cam: u => ({ p: H(0, 34, 10), l: H(0, 0, mix(4, 8, u)), fov: 58 }), overlay: K.all(K.flash(0, 0.3, '255,240,180'), pop('VANISHED', 0.5, 0.2, -0.06, 0.95, '#ffd23f')) }));
  // L19 every Monday
  S(tw(19), street('sunnyC', { set(lt, u, t) { stand(t, 'grin', false); suns(t, 99, 0, 0); pose(gary, { pos: H(2, 14), rot: -0.5, face: 'grin' }); V2.talker(gary, t, K.chat(t, 2), 'happy', 'point', 3); sunOn(gary, gS, t); pose(mayor, { pos: H(-2, 14), rot: 0.5, face: 'grin' }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'both', 4); sunOn(mayor, mS, t); }, cam: cam(H(0, 26, 7), H(0, 24, 7), H(0, 12, 5), 52), overlay: calCard('EVERY', 'MONDAY', '#2a9d8f') }));
  // L20 sunburned -> complained -> cloud
  S(tw(20), street('sunnyC', { set(lt, u, t) { pose(hero, { pos: H(4, 16), rot: -0.3, face: 'tired' }); K.T(hero, t, 'worried', 'idle', 8); hero.root.rotation.z = Math.sin(t * 2) * 0.02; }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6), overlay: K.all(burnTint, (ctx, lt, W, H, SC) => pop('SUNBURN', 0.5, 0.2, -0.06, 0.95, '#ff5a3a')(ctx, lt - 0.9, W, H, SC)) }));
  S(tw(20, 5), street('sunnyC', { set(lt, u, t) { pose(hero, { pos: H(4, 16), rot: -0.3, face: 'frown' }); K.T(hero, t, 'serious', 'shrug', 8); hat(hero, hC, t, pin(lt, 0.4), { rain: false }); if (lt > 0.4) puff.update(lt - 0.4, wpos(hero.head, [0, 4.3, 0]).toArray()); }, cam: cam(H(7, 25, 7), H(6.5, 24, 7.5), H(4, 16, 8), 50), overlay: K.all(burnTint, (ctx, lt, W, H, SC) => pop('POOF', 0.5, 0.2, 0.08, 0.9, '#ffffff')(ctx, lt - 0.4, W, H, SC)) }));
  // L21 the shade is nice
  const chill = (t) => { pose(hero, { pos: [BEN[0], 0.1, BEN[2] + 0.2], rot: 0, face: 'smile', sit: true }); hero.root.position.y += 0.0; hat(hero, hC, t, 1, { rain: false, dy: 4.0 }); shadeD.visible = true; shadeD.position.set(BEN[0], 0.13, BEN[2] + 0.6); };
  S(tw(21), street('sunnyC', { set(lt, u, t) { chill(t); K.T(hero, t, 'smug', 'idle', 9); hero.armL.rotation.z = -2.3; hero.armR.rotation.z = 2.3; hero.armL.rotation.x = -0.4; hero.armR.rotation.x = -0.4; }, cam: cam(H(8, 33, 6), H(7, 32, 6), H(3, 22, 4.5), 52), overlay: pop('SHADE', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  S(tw(21, 1), street('sunnyC', { set(lt, u, t) { chill(t); K.T(hero, t, 'smug', 'idle', 9); hero.armL.rotation.z = -2.3; hero.armR.rotation.z = 2.3; hero.armL.rotation.x = -0.4; hero.armR.rotation.x = -0.4; }, cam: headCam(hero, 5, -0.6, 1.0, 50), overlay: pop('NICE', 0.5, 0.82, 0.06, 0.8, '#7dff7a') }));
  // L22 CTA
  S(tw(22), street('sunnyC', { set(lt, u, t) { stand(t, 'grin', false); suns(t, 99, 0, 0); pose(hero, { pos: H(4, 16), rot: -0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 10); hat(hero, hC, t, 1, { rain: false }); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); const yaw = -0.3; const d = 9.5 - u; return { p: [e.x + Math.sin(yaw) * d, e.y + 0.6, e.z + Math.cos(yaw) * d], l: [e.x, e.y + 0.6, e.z], fov: 50 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['complain', 'cloud', 'everywhere', 'gary', 'twenty', 'nineteen', 'mayor', 'two', 'grandma', 'snowing', 'never', 'socks', 'monday', 'crashed', 'giant', 'storm', 'bigger', 'flooded', 'roof', 'mattress', 'clock', 'megaphone', 'save', 'cookies', 'amazing', 'sun', 'hair', 'thank', 'sun.', 'complimenting', 'vanished', 'sunburned', 'complained', 'shade', 'follow'], () => { keep.forEach(o => (o.visible = true)); [gary, mayor, grandma, hero, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.body.rotation.x = 0; c.head.rotation.set(0, 0, 0); }); roof.visible = true; roof.position.set(BK[0], 7.2, BK[2]); roof.rotation.set(0, 0, 0); });
}
