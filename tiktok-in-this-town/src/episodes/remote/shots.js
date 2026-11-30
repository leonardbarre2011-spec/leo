// Episode: "the town is controlled by one giant TV remote" — Gerald falls asleep on it. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, oldMan, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  const gerald = oldMan;
  PRESETS.rainR = { top: '#4a5a70', bot: '#9aaabb', sun: '#d0d8e0', sunI: 1.4, hs: '#b0b8c8', hg: '#5a6050', hI: 1.15, fog: '#8a9aab', elev: 0.9, az: 0.4, night: false, exp: 1.05 };
  PRESETS.showR = { top: '#2a1a4a', bot: '#ff9ad0', sun: '#fff0e0', sunI: 2.4, hs: '#ffd0f0', hg: '#7a5a7a', hI: 1.5, fog: '#c080b0', elev: 1.0, az: 0.3, night: false, exp: 1.15 };
  PRESETS.nightR = { top: '#070c26', bot: '#22336e', sun: '#a9bcff', sunI: 0.9, hs: '#6a80d0', hg: '#2a3346', hI: 1.2, fog: '#1b2752', elev: 0.9, az: -0.6, night: true, exp: 1.25 };
  const keep = [];
  // ================================================================= REMOTE TOWER (x = 1200)
  const RT = [1200, 0, 0], TOPY = 24;
  { const g = new THREE.Group(); g.position.set(...RT); scene.add(g);
    const gr = mesh(new THREE.CircleGeometry(300, 48), M('#7cc36a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(3.2, 3.6, 4, 16), M(i % 2 ? '#e63946' : '#ffffff'), 0, 2 + i * 4, 0, g);
    mesh(new THREE.CylinderGeometry(9, 8, 1, 32), M('#8a5a2b'), 0, TOPY - 0.5, 0, g);
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.2, 1.6, 0.2), M('#ffffff'), Math.cos(a) * 8.6, TOPY + 0.8, Math.sin(a) * 8.6, g); }
    const rail = mesh(new THREE.TorusGeometry(8.6, 0.14, 6, 48), M('#ffffff'), 0, TOPY + 1.6, 0, g); rail.rotation.x = Math.PI / 2;
    // couch, lamp, tea
    mesh(rb(9, 1.4, 3.2, 0.3), M('#c0504d'), 0, TOPY + 0.7, -2, g); mesh(rb(9, 3, 0.9, 0.3), M('#a8403d'), 0, TOPY + 2, -3.4, g); for (const x of [-4.6, 4.6]) mesh(rb(0.9, 2.2, 3.2, 0.3), M('#a8403d'), x, TOPY + 1.4, -2, g);
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 5, 8), M('#2b2b2b'), 6, TOPY + 2.5, -2.5, g); mesh(new THREE.ConeGeometry(1.0, 1.0, 16, 1, true), M('#ffd166', { side: THREE.DoubleSide }), 6, TOPY + 5, -2.5, g); const lg = glow('#ffd98a', 5, 0.7); lg.position.set(6, TOPY + 4.6, -2.5); g.add(lg);
    mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 16), M('#6b4226'), -6.2, TOPY + 1.8, -1.5, g); mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 6), M('#6b4226'), -6.2, TOPY + 0.9, -1.5, g); mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 12), M('#ffffff'), -6.2, TOPY + 2.15, -1.5, g);
    // spiral stairs
    const n = 70, im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.3, 1.2), M('#ffd166'), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 * 2.5; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); m4.compose(new THREE.Vector3(Math.cos(a) * 4.8, 0.3 + i * (TOPY - 0.6) / n, Math.sin(a) * 4.8), q, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(i, m4); } g.add(im);
    const sign = L.board(10, 2, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REMOTE TOWER', w / 2, h / 2 + 6); }); g.add(sign); sign.position.set(0, 14, 3.7); keep.push(sign);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; L.cherryTree(g, Math.cos(a) * 30, Math.sin(a) * 30, 1.4); }
  }
  const stairPos = (k) => { const a = k * Math.PI * 2 * 2.5; return [RT[0] + Math.cos(a) * 4.8, 0.45 + k * (TOPY - 0.6), RT[2] + Math.sin(a) * 4.8, a]; };
  // the giant remote
  const BTN = { power: [0, -3.6], play: [-0.75, -1.8], pause: [0.75, -1.8], rw: [-0.75, 0], ff: [0.75, 0], mute: [-0.75, 1.8], ch: [0.75, 1.8] };
  const remTex = canvasTex(300, 900, (g, w, h) => { g.fillStyle = '#1b1b1f'; g.fillRect(0, 0, w, h); const P = (x, z) => [(x + 1.5) * 100, (z + 4.5 + 1.8) * 100];
    const btn = (k, col, draw) => { const [x, y] = P(...BTN[k]); g.fillStyle = col; g.beginPath(); g.arc(x, y, k === 'power' ? 62 : 52, 0, 7); g.fill(); g.strokeStyle = '#0b0b0d'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineCap = 'round'; draw(x, y); };
    btn('power', '#e10600', (x, y) => { g.beginPath(); g.arc(x, y + 4, 26, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6); g.stroke(); g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y); g.stroke(); });
    btn('play', '#2ecc71', (x, y) => { g.beginPath(); g.moveTo(x - 14, y - 22); g.lineTo(x + 22, y); g.lineTo(x - 14, y + 22); g.closePath(); g.fill(); });
    btn('pause', '#3a3a44', (x, y) => { g.fillRect(x - 18, y - 22, 12, 44); g.fillRect(x + 6, y - 22, 12, 44); });
    btn('rw', '#3a3a44', (x, y) => { for (const o of [0, 20]) { g.beginPath(); g.moveTo(x + 12 - o, y - 18); g.lineTo(x - 8 - o, y); g.lineTo(x + 12 - o, y + 18); g.closePath(); g.fill(); } });
    btn('ff', '#3a3a44', (x, y) => { for (const o of [0, 20]) { g.beginPath(); g.moveTo(x - 12 + o, y - 18); g.lineTo(x + 8 + o, y); g.lineTo(x - 12 + o, y + 18); g.closePath(); g.fill(); } });
    btn('mute', '#3a3a44', (x, y) => { g.beginPath(); g.moveTo(x - 24, y - 8); g.lineTo(x - 12, y - 8); g.lineTo(x, y - 20); g.lineTo(x, y + 20); g.lineTo(x - 12, y + 8); g.lineTo(x - 24, y + 8); g.closePath(); g.fill(); g.strokeStyle = '#ff4d4d'; g.beginPath(); g.moveTo(x + 8, y - 10); g.lineTo(x + 24, y + 10); g.moveTo(x + 24, y - 10); g.lineTo(x + 8, y + 10); g.stroke(); });
    btn('ch', '#3a3a44', (x, y) => { g.font = '700 38px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CH', x, y + 2); });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#4a4a54'; g.beginPath(); g.arc(70 + c * 80, 30 + r * 50, 18, 0, 7); g.fill(); }
  });
  const remote = new THREE.Group(); scene.add(remote);
  const remMat = M('#26262c', { roughness: 0.4 });
  const remBody = mesh(rb(3, 0.8, 9, 0.35), remMat, 0, 0, 0, remote); const remTop = mesh(new THREE.PlaneGeometry(2.8, 8.8), new THREE.MeshStandardMaterial({ map: remTex, roughness: 0.45 }), 0, 0.41, 0, remote); remTop.rotation.x = -Math.PI / 2; remTop.scale.set(3 / 2.8, 9 / 8.8, 1); remTop.castShadow = false;
  const btnGlow = glow('#fff6c0', 3.2, 0.0); remote.add(btnGlow);
  const press = (k, on = 1) => { const [x, z] = BTN[k]; btnGlow.position.set(x, 0.6, z); btnGlow.material.opacity = 0.9 * on; };
  const remoteHome = () => { remote.position.set(RT[0] + 1.6, TOPY + 1.85, RT[2] - 1.4); remote.rotation.set(0, 0.25, 0); remote.scale.setScalar(1); btnGlow.material.opacity = 0; };
  // ================================================================= TOWN (square at 0,-40)
  const SQ = [0, 0, -40];
  const H = (x, z) => [SQ[0] + x, 0.1, SQ[2] + z];
  const extras = K.extras(8, 2, 'smile');
  const folk = [grandma, mayor, ...crowd, ...extras];
  // town life: speed s (1 normal, 0 pause, >1 fast, <0 rewind)
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -14 + (i % 6) * 5.5; const z = ((tt * 2.2 * dir + i * 7) % 40 + 40) % 40 - 20; return [x, z, dir]; };
  const life = (tt, s = 1, list = folk, face = 'smile') => list.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face, walk: 1.3, t: tt + i * 0.37 }); if (s !== 0) V2.talker(c, tt, K.chat(tt, i) * (s > 0 ? 1 : 0.5), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); });
  const sneezePose = (t, frozen = true) => { pose(gary, { pos: H(21, 2), rot: -0.3, face: 'shock' }); V2.talker(gary, frozen ? 1.7 : t, 1, 'blink', 'idle', 3); gary.head.rotation.x = -0.45; gary.body.rotation.x = -0.25; gary.armL.rotation.x = -1.8; gary.armR.rotation.x = -1.8; gary.armL.rotation.z = -0.3; gary.armR.rotation.z = 0.3; };
  const sneezeDrops = L.burst(30, '#bfe9ff', 0.12, 4, 2, 6, 3.0);
  const rainUp = L.burst(160, '#9fc8ff', 0.09, 12, -14, -10, 2.0);
  const sandwich = L.sandwich(); scene.add(sandwich);
  const crumbs = L.burst(30, '#f2c879', 0.12, 3, 3, 10, 1.0);
  const podium = L.podium('MAYOR');
  // cooking show props
  const pot = prop(new THREE.Group()); scene.add(pot); mesh(new THREE.CylinderGeometry(4, 3.4, 4, 28, 1, true), M('#9aa0a8', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), 0, 2, 0, pot); mesh(new THREE.CircleGeometry(3.9, 28), M('#e9a23b'), 0, 3.6, 0, pot).rotation.x = -Math.PI / 2; const spoon = mesh(new THREE.CylinderGeometry(0.15, 0.15, 7, 8), M('#8a5a2b'), 1, 5, 0, pot); spoon.rotation.z = 0.5; pot.spoon = spoon;
  const steam = L.burst(40, '#ffffff', 0.5, 1.5, 5, -2, 2.0);
  const hats = folk.slice(0, 10).concat([gary]).map(() => { const h = prop(new THREE.Group()); scene.add(h); mesh(new THREE.CylinderGeometry(0.75, 0.7, 1.1, 14), M('#ffffff'), 0, 0.55, 0, h); mesh(new THREE.SphereGeometry(0.95, 14, 10), M('#ffffff'), 0, 1.3, 0, h); return h; });
  const studioLights = [0, 1, 2, 3].map(i => { const gl = prop(glow(['#ff4dd2', '#4cc9f0', '#ffd166', '#7dffb0'][i], 14, 0.5)); scene.add(gl); return gl; });
  const zTex = canvasTex(128, 128, (g) => { g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1b1b1b'; g.strokeText('Z', 64, 68); g.fillStyle = '#9fd8ff'; g.fillText('Z', 64, 68); });
  const zs = [0, 1, 2].map(() => { const s = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false, fog: false }))); scene.add(s); return s; });
  const zzz = (p, t) => zs.forEach((s, k) => { const ph = (t * 0.6 + k / 3) % 1; s.visible = true; s.position.set(p.x + 0.8 + ph * 2, p.y + 0.6 + ph * 3, p.z); s.scale.setScalar(0.6 + ph); s.material.opacity = Math.min(1, (1 - ph) * 3); });

  // ================================================================= overlays (VCR OSD)
  const osd = (label, icon, col = '#7dff7a', blink = false) => (ctx, lt, W, H, SC) => { if (blink && Math.sin(lt * 8) < -0.3) return; ctx.save(); ctx.translate(W * 0.08, H * 0.1); ctx.fillStyle = col; ctx.strokeStyle = '#0b2a0b'; ctx.lineWidth = 10 * SC; ctx.lineJoin = 'round'; const s = 34 * SC; ctx.beginPath();
    if (icon === 'play') { ctx.moveTo(0, -s); ctx.lineTo(s * 1.6, 0); ctx.lineTo(0, s); ctx.closePath(); }
    if (icon === 'pause') { ctx.rect(0, -s, s * 0.55, s * 2); ctx.rect(s, -s, s * 0.55, s * 2); }
    if (icon === 'ff') { for (const o of [0, s * 1.2]) { ctx.moveTo(o, -s); ctx.lineTo(o + s * 1.2, 0); ctx.lineTo(o, s); ctx.closePath(); } }
    if (icon === 'rw') { for (const o of [0, s * 1.2]) { ctx.moveTo(o + s * 1.2, -s); ctx.lineTo(o, 0); ctx.lineTo(o + s * 1.2, s); ctx.closePath(); } }
    if (icon === 'mute') { ctx.moveTo(0, -s * 0.4); ctx.lineTo(s * 0.5, -s * 0.4); ctx.lineTo(s * 1.1, -s); ctx.lineTo(s * 1.1, s); ctx.lineTo(s * 0.5, s * 0.4); ctx.lineTo(0, s * 0.4); ctx.closePath(); }
    ctx.stroke(); ctx.fill(); ctx.font = `700 ${70 * SC}px Fredoka`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14 * SC; ctx.strokeText(label, s * 3, 4 * SC); ctx.fillText(label, s * 3, 4 * SC); ctx.restore(); };
  const vhs = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 20) + 1); for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(255,255,255,${0.06 + r() * 0.1})`; ctx.fillRect(0, r() * H, W, 4 + r() * 30); } ctx.fillStyle = 'rgba(120,0,255,0.06)'; ctx.fillRect(0, 0, W, H); };
  const freezeTint = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(140,170,210,0.22)'; ctx.fillRect(0, 0, W, H); };
  const staticNoise = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 40) + 9); for (let i = 0; i < 900; i++) { const v = r() * 255 | 0; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(r() * W, r() * H, 18, 18); } };
  const crtOff = (k0) => (ctx, lt, W, H) => { const k = clamp((lt - k0) / 0.35); ctx.fillStyle = '#000'; if (k <= 0) return; const hh = H * 0.5 * (1 - Math.min(1, k * 1.6)); ctx.fillRect(0, 0, W, H / 2 - hh); ctx.fillRect(0, H / 2 + hh, W, H / 2 - hh); if (k > 0.6) { ctx.fillRect(0, 0, W, H); const w = W * (1 - clamp((k - 0.6) / 0.4)); ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - w / 2, H / 2 - 3, w, 6); } };
  const black = (ctx, lt, W, H) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
  const crtOn = (k0) => (ctx, lt, W, H) => { const k = clamp((lt - k0) / 0.4); ctx.fillStyle = '#000'; if (k >= 1) return; if (k <= 0) { ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e10600'; ctx.beginPath(); ctx.arc(W - 80, H - 80, 14, 0, 7); ctx.fill(); return; } const hh = H * 0.5 * easeOut(k); ctx.fillRect(0, 0, W, H / 2 - hh); ctx.fillRect(0, H / 2 + hh, W, H / 2 - hh); ctx.fillStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.fillRect(0, H / 2 - hh, W, hh * 2); };
  const lowerThird = (ctx, lt, W, H, SC) => { const k = easeOut(clamp(lt / 0.3)); ctx.save(); ctx.translate(-W * (1 - k), H * 0.66); ctx.fillStyle = '#e63946'; ctx.fillRect(0, 0, W * 0.8, 120 * SC); ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 120 * SC, W * 0.6, 60 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${70 * SC}px Fredoka`; ctx.textBaseline = 'middle'; ctx.fillText('TOWN COOKS LIVE', 40 * SC, 62 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${40 * SC}px Fredoka`; ctx.fillText('CH 47  ·  with Chef Mayor', 40 * SC, 152 * SC); ctx.restore(); };

  // ================================================================= shots
  const day = (o) => ({ light: 'day', center: SQ, span: 40, fog: [80, 420], ...o });
  const top = (o) => ({ light: 'day', center: RT, span: 30, fog: [100, 500], ...o });
  const couch = (t, face = 'smile', sleep = false) => { pose(gerald, { pos: [RT[0] - 0.8, TOPY - 0.1, RT[2] - 1.6], rot: 0, face, sit: true }); gerald.root.position.y += 0.4; if (sleep) { V2.talker(gerald, t, 0, 'blink', 'idle', 9); gerald.head.rotation.x = 0.4; gerald.head.rotation.z = 0.3; gerald.root.rotation.z = -0.35; zzz(wpos(gerald.head), t); } else V2.talker(gerald, t, 0, 'happy', 'idle', 9); };
  const thumbCam = (k) => () => { const p = new THREE.Vector3(...BTN[k].map((v, i) => i ? v : v)); remote.updateMatrixWorld(true); const w = remote.localToWorld(new THREE.Vector3(BTN[k][0], 0.4, BTN[k][1])); return { p: [w.x + 1.5, w.y + 5.5, w.z + 4.5], l: [w.x, w.y, w.z], fov: 40 }; };
  const pressShot = (ts, k, light = 'day', label = null, icon = null) => S(ts, top({ light, set(lt, u, t) { remoteHome(); couch(t, 'grin'); gerald.armR.rotation.x = -1.2; press(k, lt > 0.25 ? 1 : 0); remote.position.y -= lt > 0.25 && lt < 0.4 ? 0.08 : 0; }, cam: thumbCam(k), overlay: label ? (ctx, lt, W, H, SC) => { if (lt > 0.25) osd(label, icon)(ctx, lt, W, H, SC); } : null }));
  // L0
  S(0, day({ set(lt, u, t) { life(t); pose(hero, { pos: H(0, 6), rot: 0, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 3), top({ set(lt, u, t) { remoteHome(); couch(t); }, cam: u => ({ p: [RT[0] + mix(40, 22, ease(u)), mix(14, 30, ease(u)), RT[2] + 30], l: [RT[0], TOPY, RT[2]], fov: 52 }), overlay: pop('GIANT REMOTE', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  S(tw(0, 9), top({ set(lt, u, t) { remoteHome(); couch(t); press('power', 0.5 + 0.5 * Math.sin(t * 6)); }, cam: u => ({ p: [RT[0] + 4, TOPY + 7, RT[2] + 5 - u], l: [RT[0] + 1.6, TOPY + 1.8, RT[2] - 1.4], fov: 50 }) }));
  // L1 only Gerald
  S(tw(1), top({ set(lt, u, t) { remoteHome(); couch(t); }, cam: cam([RT[0] + 2, TOPY + 5, RT[2] + 10], [RT[0] + 1.5, TOPY + 4.8, RT[2] + 8.5], [RT[0], TOPY + 2.5, RT[2] - 1.5], 54), overlay: pop('ONLY ONE MAN', 0.5, 0.2, -0.06, 0.75, '#ffffff') }));
  S(tw(1, 9), top({ set(lt, u, t) { remoteHome(); couch(t, 'grin'); gerald.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.3; }, cam: headCam(gerald, 5.5, 0.6, 0.4, 46), overlay: pop('GERALD', 0.5, 0.2, 0.06, 1.0, '#e8c547') }));
  // L2 play -> town wakes up
  pressShot(tw(2), 'play', 'dawn', 'PLAY', 'play');
  S(tw(2, 5), day({ set(lt, u, t) { const k = lt > 0.3 ? 1 : 0; life(k ? t : tw(2, 5)); if (!k) folk.forEach(c => c.setFace('sleep')); }, cam: u => ({ p: H(mix(-20, -10, u), 34).map((v, i) => i === 1 ? 10 : v), l: H(0, 0).map((v, i) => i === 1 ? 2 : v), fov: 58 }), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.3) osd('PLAY', 'play')(ctx, lt, W, H, SC); } }));
  // L3 pause -> everybody freezes (bullet time orbit)
  pressShot(tw(3), 'pause', 'nightR', 'PAUSE', 'pause');
  S(tw(3, 5), day({ light: 'nightR', set(lt, u, t) { life(tw(3, 5) + 0.3, 0); folk.forEach(c => c.setFace('open')); }, cam: orbit([SQ[0], 3, SQ[2]], 26, 9, 0.4, 1.2, 56), overlay: all(freezeTint, osd('PAUSE', 'pause', '#7dff7a', true)) }));
  S(tw(3, 7), day({ light: 'nightR', set(lt, u, t) { life(tw(3, 5) + 0.3, 0); folk.forEach(c => c.setFace('open')); }, cam: u => ({ p: H(-2, 26).map((v, i) => i === 1 ? 4 : v), l: H(-2, 0).map((v, i) => i === 1 ? 3 : v), fov: 46 }), overlay: all(freezeTint, osd('PAUSE', 'pause', '#7dff7a', true)) }));
  // L4 Gary mid-sneeze, 9 hours
  S(tw(4), day({ light: 'nightR', set(lt, u, t) { life(tw(3, 5) + 0.3, 0); sneezePose(t); sneezeDrops.update(0.25, wpos(gary.head, [0, 0.2, 0.9]).toArray()); }, cam: headCam(gary, 4.4, 0.8, 0.3, 44), overlay: all(freezeTint, pop('AH... AH...', 0.5, 0.2, -0.06, 0.8, '#ffffff')) }));
  S(tw(4, 9), day({ light: 'dawn', set(lt, u, t) { life(tw(3, 5) + 0.3, 0); sneezePose(t); sneezeDrops.update(0.25, wpos(gary.head, [0, 0.2, 0.9]).toArray()); }, cam: orbit([SQ[0] + 21, 4, SQ[2] + 2], 7, 4.5, -0.6, 0.6, 52), overlay: (ctx, lt, W, H, SC) => { freezeTint(ctx, lt, W, H); const hrs = Math.floor(clamp(lt / 1.2) * 9); pop(`${hrs} HOURS`, 0.5, 0.2, 0, 1.0, '#ffd166')(ctx, 0.5, W, H, SC); } }));
  // L5 Gerald fell asleep on the remote
  S(tw(5), day({ set(lt, u, t) { life(t); pose(hero, { pos: H(0, 6), rot: 0, face: 'smile' }); K.T(hero, t, 'serious', 'think', 2); }, cam: faceCam(hero, 4.2, -0.3, 48, 0.5) }));
  S(tw(5, 3), top({ light: 'sunset', set(lt, u, t) { remoteHome(); couch(t, 'sleep', true); }, cam: headCam(gerald, 5, 0.8, 0.6, 46), overlay: pop('ZZZ', 0.5, 0.2, -0.06, 0.9, '#9fd8ff') }));
  S(tw(5, 6), top({ light: 'sunset', set(lt, u, t) { remoteHome(); couch(t, 'sleep', true); gerald.root.rotation.z = -0.7; gerald.root.position.x += 0.8; gerald.root.position.y -= 0.4; press(['ff', 'mute', 'rw', 'ch'][Math.floor(t * 6) % 4], 1); }, cam: () => ({ p: [RT[0] + 4.5, TOPY + 4.5, RT[2] + 3], l: [RT[0] + 1.2, TOPY + 1.8, RT[2] - 1.2], fov: 50 }), overlay: pop('ON THE REMOTE', 0.5, 0.2, 0.06, 0.75, '#ff5a5a') }));
  // L6 fast forward: day/night strobe
  S(tw(6), top({ light: 'sunset', set(lt, u, t) { remoteHome(); couch(t, 'sleep', true); gerald.root.rotation.z = -0.7; press('ff', 1); }, cam: thumbCam('ff'), overlay: osd('x64', 'ff') }));
  { const t0 = tw(6, 1), t1 = tw(7); const n = Math.round((t1 - t0) / 0.32); for (let i = 0; i < n; i++) S(t0 + (t1 - t0) * i / n, day({ light: i % 2 ? 'nightR' : 'day', set(lt, u, t) { life(t * 7, 7); }, cam: orbit([SQ[0], 3, SQ[2]], 26 - (i % 3) * 2, 9 + (i % 2) * 4, i * 0.4, i * 0.4 + 0.3, 58), overlay: all(K.speed, osd('x64', 'ff')) })); }
  // L7 mute: the mayor's speech, nobody noticed
  const speech = (t, lvl) => { podium.visible = true; podium.position.set(...H(0, -6)); podium.rotation.y = 0; pose(mayor, { pos: H(0, -7.6), rot: 0, face: 'grin' }); V2.talker(mayor, t, lvl, 'happy', 'both', 4); mayor.armR.rotation.x = -2.2 + Math.sin(t * 6) * 0.5; mayor.armL.rotation.x = -2.0 + Math.cos(t * 5) * 0.5; };
  const audience = (t, bored = false) => folk.filter(c => c !== mayor).slice(0, 10).forEach((c, i) => { pose(c, { pos: H(-8 + (i % 5) * 4, 3 + Math.floor(i / 5) * 3), rot: Math.PI, face: bored ? 'tired' : 'smile' }); V2.talker(c, t, bored ? K.chat(t, i) : 0, bored ? 'smug' : 'smile', bored ? ['idle', 'shrug', 'explain'][i % 3] : 'idle', i); });
  S(tw(7), day({ set(lt, u, t) { speech(t, 1); audience(t); }, cam: cam(H(0, 16).map((v, i) => i === 1 ? 10 : v), H(0, 14).map((v, i) => i === 1 ? 9.5 : v), H(0, -7).map((v, i) => i === 1 ? 4.5 : v), 54), overlay: osd('MUTE', 'mute', '#ff6b6b') }));
  S(tw(7, 4), day({ set(lt, u, t) { speech(t, 0.6 + 0.4 * Math.sin(t * 18)); audience(t); }, cam: headCam(mayor, 4.2, 0.5, 0.2, 44), overlay: all(osd('MUTE', 'mute', '#ff6b6b'), pop('...', 0.5, 0.25, 0, 1.2, '#ffffff')) }));
  S(tw(7, 8), day({ set(lt, u, t) { speech(t, 1); audience(t, true); }, cam: u => ({ p: H(mix(-6, 4, u), 14).map((v, i) => i === 1 ? 8 : v), l: H(0, 4).map((v, i) => i === 1 ? 3.6 : v), fov: 54 }), overlay: all(osd('MUTE', 'mute', '#ff6b6b'), pop('NOBODY NOTICED', 0.5, 0.2, -0.06, 0.65, '#ffffff')) }));
  // L8 rewind: walking backwards; rain going up
  const rew = (t) => folk.forEach((c, i) => { const [x, z, dir] = lane(i, -t); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: 'shock', walk: 1.3, t: -t + i }); });
  S(tw(8), day({ light: 'rainR', set(lt, u, t) { rew(t * 2); }, cam: cam(H(-16, 22).map((v, i) => i === 1 ? 8 : v), H(-14, 20).map((v, i) => i === 1 ? 8 : v), H(0, 0).map((v, i) => i === 1 ? 2 : v), 58), overlay: all(vhs, osd('REW', 'rw')) }));
  S(tw(8, 2), day({ light: 'rainR', set(lt, u, t) { rew(t * 2); }, cam: u => ({ p: H(-24, mix(-4, 4, u)).map((v, i) => i === 1 ? 5 : v), l: H(0, 0).map((v, i) => i === 1 ? 3 : v), fov: 50 }), overlay: all(vhs, osd('REW', 'rw'), pop('BACKWARDS', 0.5, 0.25, 0.06, 0.75, '#ffffff')) }));
  S(tw(8, 5), day({ light: 'rainR', set(lt, u, t) { rew(t * 2); rainUp.update((lt * 1.1) % 2.0, H(0, 0).map((v, i) => i === 1 ? 0.5 : v)); rainUp.update(((lt * 1.1) + 1) % 2.0, H(3, 4).map((v, i) => i === 1 ? 0.5 : v)); }, cam: u => ({ p: H(2, 16).map((v, i) => i === 1 ? 3 : v), l: H(0, 0).map((v, i) => i === 1 ? mix(4, 22, ease(u)) : v), fov: 62 }), overlay: all(vhs, osd('REW', 'rw'), pop('RAIN GOING UP', 0.5, 0.2, -0.06, 0.7, '#9fc8ff')) }));
  // L9 Gary's sandwich went back together
  S(tw(9), day({ light: 'rainR', set(lt, u, t) { pose(gary, { pos: H(21, 2), rot: -0.3, face: 'grin' }); V2.talker(gary, t, 0.8 * (1 - u), 'happy', 'idle', 3); gary.armR.rotation.x = -1.7; sandwich.visible = true; sandwich.position.copy(wpos(gary.armR, [0, -2.2, 0.6])); sandwich.scale.setScalar(mix(0.35, 1.2, easeOut(clamp(lt / 1.2)))); crumbs.update(Math.max(0, 1 - lt), wpos(gary.armR, [0, -2.2, 0.6]).toArray()); }, cam: headCam(gary, 4.4, 0.8, -0.2, 44), overlay: all(vhs, osd('REW', 'rw'), pop('UN-BITE', 0.5, 0.25, 0.06, 0.8, '#f2c879')) }));
  // L10 channel button -> cooking show
  S(tw(10), top({ light: 'sunset', set(lt, u, t) { remoteHome(); couch(t, 'sleep', true); gerald.root.rotation.z = -0.9; gerald.armL.rotation.x = -1.4; press('ch', lt > 0.5 ? 1 : 0); }, cam: thumbCam('ch'), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.6) staticNoise(ctx, lt, W, H); } }));
  const show = (t) => { pot.visible = true; pot.position.set(...H(0, -2)); pot.spoon.rotation.y = t * 3; steam.update((t * 0.8) % 2, H(0, -2).map((v, i) => i === 1 ? 4 : v)); pose(mayor, { pos: H(-2.6, 1.2), rot: 0.6, face: 'grin' }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'explain', 4); [...folk.filter(c => c !== mayor).slice(0, 10), gary].forEach((c, i) => { if (c !== gary) { const a = -0.6 + i * 0.13 * Math.PI; pose(c, { pos: H(Math.cos(a) * 9, -2 + Math.sin(a) * 9 + 4), rot: Math.atan2(-Math.cos(a), -(Math.sin(a) * 9 + 4) / 9), face: 'grin', cheer: i % 2 ? 2.5 : 0, t: t + i }); } else pose(gary, { pos: H(2.4, 1.4), rot: -0.6, face: 'grin' }); hats[i].visible = true; hats[i].position.copy(wpos(c.head, [0, 1.0, 0])); }); hats[10].position.copy(wpos(mayor.head, [0, 1.0, 0])); studioLights.forEach((g, i) => { g.visible = true; g.position.set(...H(-12 + i * 8, -10)); g.position.y = 9; g.material.opacity = 0.4 + 0.2 * Math.sin(t * 6 + i); }); };
  S(tw(10, 7), day({ light: 'showR', set(lt, u, t) { show(t); }, cam: orbit([SQ[0], 3, SQ[2] - 1], 15, 8, 1.1, 1.7, 58), overlay: all(K.flash(0, 0.2), lowerThird) }));
  S(tw(10, 13), day({ light: 'showR', set(lt, u, t) { show(t); }, cam: headCam(mayor, 4.8, 0.5, 0.6, 46), overlay: all(lowerThird, pop('COOKING SHOW', 0.5, 0.2, -0.06, 0.75, '#ffd166')) }));
  // L11 climb the tower, pull the remote out
  S(tw(11), top({ light: 'sunset', set(lt, u, t) { remoteHome(); couch(t, 'sleep', true); const [x, y, z, a] = stairPos(clamp(lt / 1.3) * 0.95); pose(hero, { pos: [x, y, z], rot: -a, face: 'frown', walk: 2.6, t }); }, cam: u => { const [x, y, z, a] = stairPos(clamp(u * 1.0) * 0.95); return { p: [RT[0] + Math.cos(a + 0.7) * 16, y + 4, RT[2] + Math.sin(a + 0.7) * 16], l: [x, y + 2, z], fov: 56 }; }, overlay: all(K.speed, pop('CLIMB', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  S(tw(11, 5), top({ light: 'sunset', set(lt, u, t) { couch(t, 'sleep', true); gerald.root.rotation.z = -0.7; const k = easeOut(clamp(lt / 0.8)); remoteHome(); remote.position.x += k * 3.5; remote.position.z += k * 2.5; remote.position.y += Math.sin(k * Math.PI) * 1.2; pose(hero, { pos: [RT[0] + 5.5, TOPY, RT[2] + 2.6], rot: -2.2, face: 'frown' }); hero.armL.rotation.x = -1.4; hero.armR.rotation.x = -1.4; hero.body.rotation.x = -0.2 * k; }, cam: cam([RT[0] + 9, TOPY + 5, RT[2] + 9], [RT[0] + 8.5, TOPY + 5, RT[2] + 8.5], [RT[0] + 2.5, TOPY + 2, RT[2]], 54), overlay: pop('YOINK', 0.5, 0.2, 0.06, 0.9, '#ffd166') }));
  // L12 one button left, big red one
  const heldRemote = () => { pose(hero, { pos: [RT[0] + 5.5, TOPY, RT[2] + 2.6], rot: -2.4, face: 'serious' }); hero.armL.rotation.x = -1.3; hero.armR.rotation.x = -1.3; remote.position.copy(wpos(hero.torso, [0, 0.2, 2.2])); remote.rotation.set(-0.9, hero.root.rotation.y + Math.PI, 0); remote.scale.setScalar(0.6); };
  S(tw(12), top({ light: 'sunset', set(lt, u, t) { couch(t, 'sleep', true); heldRemote(); V2.talker(hero, t, mouthAt(t), 'serious', 'idle', 5); hero.armL.rotation.x = -1.3; hero.armR.rotation.x = -1.3; }, cam: headCam(hero, 5.5, 1.0, 0.6, 48) }));
  S(tw(12, 3), top({ light: 'sunset', set(lt, u, t) { couch(t, 'sleep', true); heldRemote(); press('power', 0.5 + 0.5 * Math.sin(t * 8)); }, cam: () => { remote.updateMatrixWorld(true); const w = remote.localToWorld(new THREE.Vector3(...[BTN.power[0], 0.4, BTN.power[1]])); return { p: [w.x + 0.8, w.y + 2.2, w.z + 1.2], l: [w.x, w.y, w.z], fov: 42 }; }, overlay: K.all(K.redPulse, pop('BIG RED', 0.5, 0.2, -0.06, 0.9, '#ff4d4d')) }));
  // L13 POWER
  S(tw(13), top({ light: 'sunset', set(lt, u, t) { couch(t, 'sleep', true); heldRemote(); hero.armR.rotation.x = -1.6 - (lt > 0.3 ? 0.3 : 0); press('power', lt > 0.3 ? 1 : 0.4); }, cam: u => { remote.updateMatrixWorld(true); const w = remote.localToWorld(new THREE.Vector3(BTN.power[0], 0.4, BTN.power[1])); return { p: [w.x + mix(1.6, 0.5, u), w.y + mix(3.5, 1.5, u), w.z + mix(2.2, 0.8, u)], l: [w.x, w.y, w.z], fov: 42 }; }, overlay: all(K.redPulse, (ctx, lt, W, H, SC) => pop('POWER', 0.5, 0.22, 0, 1.3, '#ff4d4d')(ctx, lt - 0.3, W, H, SC)) }));
  // L14 everything went black: town CRT off
  S(tw(13) + 1.1, day({ set(lt, u, t) { life(t); }, cam: orbit([SQ[0], 3, SQ[2]], 20, 10, 0.4, 0.6, 58), overlay: crtOff(0.05) }));
  S(tw(14) + 0.3, day({ set(lt, u, t) { }, cam: orbit([SQ[0], 3, SQ[2]], 20, 10, 0.4, 0.6, 58), overlay: black }));
  // L15 pressed again: CRT on
  S(tw(15), day({ set(lt, u, t) { life(t); }, cam: orbit([SQ[0], 3, SQ[2]], 20, 10, 0.6, 0.9, 58), overlay: crtOn(tw(15, 1) - tw(15) + 0.2) }));
  // L16 the whole town restarted
  S(tw(16), day({ set(lt, u, t) { life(t); }, cam: u => ({ p: H(mix(-18, -6, u), 30).map((v, i) => i === 1 ? 12 : v), l: H(0, 0).map((v, i) => i === 1 ? 2 : v), fov: 58 }), overlay: pop('RESTART', 0.5, 0.2, -0.06, 0.9, '#7dff7a') }));
  S(tw(16, 5), day({ set(lt, u, t) { life(t); pose(hero, { pos: H(0, 6), rot: 0, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 6); }, cam: faceCam(hero, 4.6, 0.4, 50, 0.6) }));
  // L17 except Gary, still sneezing
  S(tw(17), day({ set(lt, u, t) { life(t); sneezePose(t); sneezeDrops.update(0.25, wpos(gary.head, [0, 0.2, 0.9]).toArray()); }, cam: orbit([SQ[0] + 21, 4, SQ[2] + 2], 8, 4.5, -0.5, 0.5, 52), overlay: pop('EXCEPT GARY', 0.5, 0.2, -0.06, 0.8, '#ffd166') }));
  S(tw(17, 3), day({ set(lt, u, t) { life(t); sneezePose(t); sneezeDrops.update(0.25, wpos(gary.head, [0, 0.2, 0.9]).toArray()); }, cam: headCam(gary, 3.6, 0.4, 0.2, 40), overlay: pop('AH... AH...', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L18 CTA at the tower with the remote; Gerald stirs
  S(tw(18), top({ set(lt, u, t) { couch(t, 'sleep', true); pose(hero, { pos: [RT[0] + 3.5, TOPY, RT[2] + 3.2], rot: 0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 7); remote.position.copy(wpos(hero.armL, [0, -2.2, 0.6])); remote.rotation.set(-1.2, 0.3, 0); remote.scale.setScalar(0.35); }, cam: faceCam(hero, 5, 0.3, 52, 0.9), overlay: K.follow(0.05) }));
  S(tw(18, 6), top({ set(lt, u, t) { couch(t, lt > 0.5 ? 'open' : 'sleep', lt < 0.5); if (lt > 0.5) { V2.talker(gerald, t, 0, 'smug', 'idle', 9); gerald.root.rotation.z = 0; } }, cam: headCam(gerald, 4, 0.4, 0.3, 42), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.5) pop('...PAUSE?', 0.5, 0.22, -0.06, 0.8, '#7dff7a')(ctx, lt - 0.5, W, H, SC); } }));

  return K.finalize(['remote', 'giant', 'gerald', 'play', 'moving', 'pause', 'freezes', 'gary', 'sneeze', 'nine', 'hours', 'asleep', 'fast', 'forward', 'sun', 'ten', 'mute', 'mayor', 'speech', 'nobody', 'rewind', 'backwards', 'rain', 'up', 'sandwich', 'together', 'channel', 'cooking', 'show', 'climbed', 'tower', 'pulled', 'red', 'power', 'black', 'again', 'restarted', 'nothing', 'still', 'sneezing', 'follow'], () => { keep.forEach(o => (o.visible = true)); remoteHome(); });
}
