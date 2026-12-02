// Episode: "the sky is a giant TV" — midnight screensaver logo, Gary unplugs the sky. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, canvasTex, PRESETS, V2, mouthAt, makeTree, updConfetti } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.nightS = { top: '#070c26', bot: '#22336e', sun: '#a9bcff', sunI: 1.0, hs: '#6a80d0', hg: '#2a3346', hI: 1.3, fog: '#1b2752', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.staticS = { top: '#4a4a50', bot: '#9a9aa0', sun: '#d8d8dc', sunI: 1.6, hs: '#b8b8c0', hg: '#4a4a48', hI: 1.2, fog: '#8a8a90', elev: 1.0, az: 0.4, night: false, exp: 1.05 };
  PRESETS.dayS = { top: '#2f86e6', bot: '#cfeaff', sun: '#fff4dc', sunI: 2.7, hs: '#dcefff', hg: '#7c8f5a', hI: 1.2, fog: '#d8ecff', elev: 0.9, az: 0.5, night: false, exp: 1.06 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];

  // ================================================================= THE SKY TV
  const SW = 600, SH = 337.5, SZ = -520, SY = 22 + SH / 2;
  const tex = canvasTex(640, 360, () => {}); const { c: cv, g } = tex.userData; const CW = 640, CH = 360;
  const tv = new THREE.Group(); tv.position.set(0, SY, SZ); scene.add(tv);
  mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }), 0, 0, 0, tv);
  const bez = new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.4, metalness: 0.3, fog: false });
  for (const [x, y, w, h] of [[0, SH / 2 + 7, SW + 28, 14], [0, -SH / 2 - 9, SW + 28, 18], [-SW / 2 - 7, 0, 14, SH], [SW / 2 + 7, 0, 14, SH]]) mesh(new THREE.BoxGeometry(w, h, 8), bez, x, y, -1, tv);
  mesh(new THREE.BoxGeometry(SW + 28, SH + 32, 4), bez, 0, -2, -6, tv);
  const led = mesh(new THREE.SphereGeometry(2.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a', fog: false }), SW / 2 - 20, -SH / 2 - 9, 4, tv);
  const brand = L.board(60, 10, (c, w, h) => { c.fillStyle = '#16161a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8c8d0'; c.font = '700 300px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKYVISION', w / 2, h / 2 + 10); }, 2048); brand.material.fog = false; tv.add(brand); brand.position.set(0, -SH / 2 - 9, 4.2); keep.push(brand);
  // screen modes
  const tri = (v, Lx) => Lx - Math.abs(((v % (2 * Lx)) + 2 * Lx) % (2 * Lx) - Lx);
  const LW = 150, LH = 84, LC = ['#ff4d6d', '#3a86ff', '#ffd23f', '#7dff7a', '#c77dff', '#ff9f1c'];
  const logo = (x, y, col) => { g.save(); g.translate(x + LW / 2, y + LH / 2); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, LW / 2, LH / 2, 0, 0, 7); g.fill(); g.fillStyle = '#0b0b10'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOWN', 0, -4); g.font = '700 18px Fredoka'; g.fillText('S K Y', 0, 26); g.restore(); };
  const skyDraw = (t, bw = false) => { const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, bw ? '#5a5a5a' : '#2f86e6'); gr.addColorStop(1, bw ? '#d4d4d4' : '#cfeaff'); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); g.fillStyle = bw ? '#f0f0f0' : '#ffffff'; for (let i = 0; i < 6; i++) { const x = ((i * 137 + t * 8) % (CW + 200)) - 100, y = 40 + (i * 53) % 160; for (const [dx, dy, r] of [[0, 0, 24], [26, -8, 30], [54, 2, 22]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); } } };
  const noise = (() => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const x = c.getContext('2d'); const id = x.createImageData(160, 90); return { c, x, id }; })();
  const staticDraw = (t, txt = true) => { const r = rand(Math.floor(t * 30) + 11); const d = noise.id.data; for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } noise.x.putImageData(noise.id, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(noise.c, 0, 0, CW, CH); if (txt) { g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillRect(CW / 2 - 150, CH / 2 - 36, 300, 72); g.fillStyle = '#ffffff'; g.font = '700 44px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO SIGNAL', CW / 2, CH / 2 + 2); } };
  const adDraw = (t) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, CW, CH); g.fillStyle = '#ff4d6d'; for (let i = 0; i < 12; i++) { g.save(); g.translate(170, 180); g.rotate(i / 12 * Math.PI * 2 + t * 0.5); g.fillRect(0, -10, 260, 20); g.restore(); } g.fillStyle = '#f1c27d'; g.beginPath(); g.arc(170, 180, 120, 0, 7); g.fill(); g.fillStyle = '#1b1b1b'; for (const x of [130, 210]) { g.beginPath(); g.arc(x, 150, 14, 0, 7); g.fill(); } g.fillStyle = '#3b2412'; g.beginPath(); g.ellipse(170, 205, 70, 18, 0, Math.PI, 0); g.fill(); const m = 20 + Math.abs(Math.sin(t * 9)) * 30; g.fillStyle = '#7a1a2a'; g.beginPath(); g.ellipse(170, 230, 60, m * 0.8, 0, 0, Math.PI); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(118, 228, 104, 10); g.save(); g.translate(470, 140); g.rotate(-0.08); g.fillStyle = '#1b1b1b'; g.font = '700 54px Fredoka'; g.textAlign = 'center'; g.fillText('MATTRESS', 0, 0); g.fillText('SALE!!', 0, 60); g.fillStyle = '#e63946'; g.font = '700 70px Fredoka'; g.fillText('-50%', 0, 140); g.restore(); };
  // mode: 'sky' | 'bw' | 'ad' | 'static' | 'noise' | 'off' | 'saver' | 'boot'
  const TV = (mode, t, p = {}) => {
    if (mode === 'sky' || mode === 'bw') skyDraw(t, mode === 'bw');
    else if (mode === 'ad') adDraw(t);
    else if (mode === 'static' || mode === 'noise') staticDraw(t, mode === 'static');
    else if (mode === 'off') { g.fillStyle = '#050507'; g.fillRect(0, 0, CW, CH); }
    else if (mode === 'boot') { skyDraw(t); g.fillStyle = `rgba(0,0,0,${1 - clamp(p.k ?? 1)})`; g.fillRect(0, 0, CW, CH); }
    else if (mode === 'saver') {
      g.fillStyle = '#050507'; g.fillRect(0, 0, CW, CH); let x, y, n;
      if (p.at) { [x, y] = p.at; n = p.n ?? 0; } else { const vx = t * 150, vy = t * 104; x = tri(vx, CW - LW); y = tri(vy, CH - LH); n = Math.floor(vx / (CW - LW)) + Math.floor(vy / (CH - LH)); }
      logo(x, y, LC[((n % 6) + 6) % 6]);
      if (p.hit) { g.fillStyle = `rgba(255,255,255,${0.5 * Math.max(0, Math.sin(t * 20))})`; g.fillRect(0, 0, CW, CH); }
    }
    tex.needsUpdate = true; led.material.color.set(mode === 'off' ? '#ff2a2a' : '#2aff6a');
  };
  // near-miss & hit paths (logo goes to the top-right corner)
  const nearMiss = (k) => { const x = mix(340, CW - LW - 22, k), y = k < 0.8 ? mix(110, 0, k / 0.8) : mix(0, 30, (k - 0.8) / 0.2); return { at: [x, y], n: 2 }; };
  const hitPath = (k) => ({ at: [mix(330, CW - LW, ease(k)), mix(150, 0, ease(k))], n: 4, hit: k >= 1 });
  const SKYC = [0, SY, SZ];

  // ================================================================= CABLE (town) + SOCKET SET (x = -1200)
  const cableMat = M('#1b1b1f', { roughness: 0.6 });
  const tube = (pts, r = 0.45) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 120, r, 8), cableMat);
  scene.add(tube([[SW / 2 - 6, 22, SZ - 2], [SW / 2 - 10, 1, SZ + 20], [200, 0.5, -380], [80, 0.5, -170], [14, 0.5, -44], [2, 0.5, -30], [-12, 0.5, -24], [-70, 0.5, 10], [-220, 0.5, 160]], 0.5));
  const SK = [-1200, 0, 0];
  const hy2 = (x, z) => { const d2 = x * x + (z + 20) ** 2; return Math.max(0, -4 + 0.45 * Math.sqrt(Math.max(0, 1600 - d2))); };
  const SOCK = [SK[0], hy2(0, -18), -18];
  { const grp = new THREE.Group(); grp.position.set(...SK); scene.add(grp);
    const gr = mesh(new THREE.CircleGeometry(400, 48), M('#6fae4f', { roughness: 1 }), 0, 0, 0, grp); gr.rotation.x = -Math.PI / 2;
    const hill = mesh(new THREE.SphereGeometry(40, 48, 24), M('#7cc36a', { roughness: 1 }), 0, -4, -20, grp); hill.scale.y = 0.45;
    const r = rand(21); for (let i = 0; i < 46; i++) { const z = 20 + r() * 140, x = (r() < 0.5 ? -1 : 1) * (6 + r() * 40); makeTree(x, z, 1.2 + r() * 0.6, grp); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; makeTree(Math.cos(a) * 60, -20 + Math.sin(a) * 60, 1.6, grp); }
    const sg = new THREE.Group(); sg.position.set(0, SOCK[1], SOCK[2]); grp.add(sg);
    mesh(new THREE.BoxGeometry(1.2, 6, 1.2), M('#8a5a2b'), 0, 3, -0.8, sg); mesh(rb(4, 5, 0.6, 0.3), M('#f4f2ec'), 0, 5, 0, sg);
    for (const x of [-0.7, 0.7]) mesh(new THREE.BoxGeometry(0.35, 1.0, 0.2), M('#1b1b1b'), x, 5.3, 0.25, sg);
    mesh(new THREE.SphereGeometry(0.3, 8, 6), M('#1b1b1b'), 0, 4.2, 0.25, sg);
    const sgn = L.board(6, 1.6, (c, w, h) => { c.fillStyle = '#e63946'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE SKY', w / 2, h / 2 + 6); }); sg.add(sgn); sgn.position.set(0, 8.6, 0); keep.push(sgn);
    const path = []; for (let z = -16; z <= 170; z += 6) path.push([Math.sin(z * 0.05) * 2, hy2(Math.sin(z * 0.05) * 2, z) + 0.4, z]); grp.add(tube(path, 0.45));
  }
  const plug = prop(new THREE.Group()); scene.add(plug); mesh(rb(2.2, 1.6, 2.6, 0.3), M('#1b1b1f'), 0, 0, 0, plug); for (const x of [-0.7, 0.7]) mesh(new THREE.BoxGeometry(0.25, 0.8, 1.4), M('#d8dde4', { metalness: 0.8, roughness: 0.2 }), x, 0, -1.8, plug);
  const plugIn = [SOCK[0], SOCK[1] + 5.3, SOCK[2] + 2.0], plugOut = [SOCK[0] + 1.5, SOCK[1] + 0.9, SOCK[2] + 7];
  const setPlug = (k, spin = 0) => { plug.visible = true; const p = mix3(plugIn, plugOut, k); p[1] += Math.sin(k * Math.PI) * 4; plug.position.set(...p); plug.rotation.set(k * 1.4 + spin, k * 2.0, 0); };
  const sparks = L.burst(40, '#ffe14d', 0.18, 8, 8, 16, 0.7, true);
  // props
  const birds = Array.from({ length: 6 }, () => L.bird());
  const pix = Array.from({ length: 6 }, (_, i) => { const p = prop(new THREE.Group()); scene.add(p); const cols = ['#4aa3ff', '#ff4d6d', '#ffd23f', '#7dff7a']; for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), M(cols[(i + k) % 4], { emissive: cols[(i + k) % 4], emissiveIntensity: 0.3 }), [-1.2, -0.6, 0, 0.6, 1.2, -0.6, 0.6][k], [0, 0.4, 0.2, 0.4, 0, -0.4, -0.4][k], 0, p); return p; });
  const remote = prop(new THREE.Group()); scene.add(remote); mesh(rb(0.7, 0.3, 2.0, 0.12), M('#1b1b1f'), 0, 0, 0, remote); mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10), M('#e10600'), 0, 0.18, -0.6, remote); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 8), M('#8a8a94'), (i % 2 - 0.5) * 0.3, 0.18, 0.1 + Math.floor(i / 2) * 0.35, remote);
  const tears = L.burst(26, '#6ec6ff', 0.14, 2.5, 3, 14, 0.7);
  const confB = ['#ff4d6d', '#ffd23f', '#3a86ff', '#7dff7a'].map(c => L.burst(50, c, 0.3, 10, 16, 12, 2.0, true));
  const bench = new THREE.Group(); bench.position.set(...H(-4, 23, 0)); bench.rotation.y = Math.PI; scene.add(bench); mesh(rb(5, 0.4, 1.6, 0.1), M('#b07a4a'), 0, 1.6, 0, bench); mesh(rb(5, 1.4, 0.3, 0.1), M('#b07a4a'), 0, 2.6, -0.7, bench); for (const x of [-2, 2]) mesh(new THREE.BoxGeometry(0.3, 1.6, 1.4), M('#3a3a44'), x, 0.8, 0, bench);

  // people
  const extras = K.extras(6, 5, 'smile');
  const folk = [...crowd, ...extras];
  const spot = (i) => H(-12 + (i % 5) * 6 + (Math.floor(i / 5) % 2) * 3, 2 + Math.floor(i / 5) * 6);
  const watch = (t, face = 'open', up = true) => folk.forEach((c, i) => { pose(c, { pos: spot(i), rot: Math.PI + Math.sin(i * 2.3) * 0.25, face }); if (up) c.head.rotation.x = -0.35; c.armL.rotation.x = Math.sin(t * 2 + i) * 0.05; });
  const cheerAll = (t, face = 'grin') => folk.forEach((c, i) => { pose(c, { pos: spot(i), rot: Math.PI + Math.sin(i * 2.3) * 0.25, face }); c.armL.rotation.z = -2.6; c.armR.rotation.z = 2.6; c.root.position.y += Math.abs(Math.sin(t * 7 + i)) * 0.6; });
  const nanBench = (t, face = 'open') => { pose(grandma, { pos: H(-4, 23.4, 0.1), rot: Math.PI, face, sit: true }); grandma.head.rotation.x = -0.35; };
  const HERO = H(4, 22);
  const tvWide = (u) => ({ p: [0, 60, 430], l: [0, SY - 10, SZ], fov: 62 });
  const lookSky = (from, k = 0, fov = 60) => (u) => ({ p: from, l: [mix(-40, 40, u) * k, SY + 20, SZ], fov });
  const bw = (ctx, lt, W, H) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  const counter = (n0, n1, label, col = '#ffffff', y = 0.2) => (ctx, lt, W, H, SC) => pop(`${Math.round(mix(n0, n1, clamp(lt / 0.9)))}${label}`, 0.5, y, 0, 0.9, col)(ctx, 0.5, W, H, SC);
  const calCard = (top, big, col = '#e63946') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2) return; ctx.save(); ctx.translate(W / 2, H * 0.27); const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.scale(s, s); ctx.rotate(-0.05); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-230 * SC, -150 * SC, 460 * SC, 300 * SC, 30 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-230 * SC, -150 * SC, 460 * SC, 90 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${60 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(top, 0, -104 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${100 * SC}px Fredoka`; ctx.fillText(big, 0, 40 * SC); ctx.restore(); };

  // ================================================================= shots
  // wrapper: every shot sets the TV screen first
  const sh = (light, mode, o, extra = {}) => ({ light, center: SQ, span: 40, fog: [90, 700], ...extra, ...o, set(lt, u, t) { const m = typeof mode === 'function' ? mode(lt, u, t) : Array.isArray(mode) ? mode : [mode]; TV(m[0], t, m[1] || {}); o.set && o.set(lt, u, t); } });
  const forest = (o) => ({ ...o, center: SK, span: 40, fog: [60, 400] });
  // L0 intro
  S(0, sh('dayS', 'sky', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 4), sh('dayS', 'sky', { set(lt, u, t) { watch(t, 'smile'); }, cam: u => ({ p: H(0, 30, 4), l: [0, mix(40, 160, ease(u)), SZ], fov: 60 }), overlay: pop('THE SKY', 0.5, 0.75, -0.06, 0.9, '#ffffff') }));
  S(tw(0, 7), sh('dayS', 'sky', { cam: u => ({ p: [0, mix(80, 60, u), mix(250, 430, ease(u))], l: [0, SY - 10, SZ], fov: 62 }), overlay: pop('GIANT TV', 0.5, 0.82, 0.06, 1.0, '#ffd23f') }, { fog: [400, 2400] }));
  // L1 midnight -> screensaver
  S(tw(1), sh('nightS', 'sky', { set(lt, u, t) { watch(t, 'smile', false); }, cam: cam(H(-10, 34, 9), H(-8, 33, 9), H(0, 0, 6), 56), overlay: counter(58, 60, '', '#ffffff') }));
  S(tw(1, 4), sh('nightS', 'sky', { cam: u => ({ p: H(0, 30, 12), l: [0, SY, SZ], fov: 58 }), overlay: calCard('MIDNIGHT', '00:00', '#3a3a8a') }));
  S(tw(1, 7), sh('nightS', (lt) => [lt < 0.35 ? 'off' : 'saver'], { cam: u => ({ p: [0, 120, mix(100, 60, u)], l: [0, SY, SZ], fov: 56 }), overlay: (ctx, lt, W, H, SC) => pop('SCREENSAVER', 0.5, 0.8, -0.06, 0.8, '#c77dff')(ctx, lt - 0.35, W, H, SC) }, { fog: [400, 2400] }));
  // L2 logo bouncing
  S(tw(2), sh('nightS', 'saver', { cam: u => ({ p: [mix(-30, 30, u), 140, 0], l: [0, SY, SZ], fov: 60 }), overlay: pop('BOING', 0.3, 0.8, -0.1, 0.8, '#ffd23f') }, { fog: [400, 2400] }));
  S(tw(2, 4), sh('nightS', 'saver', { set(lt, u, t) { watch(t, 'open'); }, cam: u => ({ p: H(mix(4, -4, u), 34, 3), l: [0, SY + 40, SZ], fov: 62 }), overlay: pop('BOING', 0.7, 0.24, 0.1, 0.8, '#3a86ff') }));
  // L3 whole town stays up, waiting for the corner
  S(tw(3), sh('nightS', 'saver', { set(lt, u, t) { watch(t, 'open'); nanBench(t); }, cam: cam(H(-14, -14, 7), H(-10, -16, 7), H(0, 8, 6), 56) }));
  S(tw(3, 8), sh('nightS', 'saver', { set(lt, u, t) { watch(t, 'shock'); nanBench(t, 'shock'); pose(gary, { pos: H(3, 9), rot: Math.PI, face: 'shock' }); gary.head.rotation.x = -0.35; gary.root.rotation.z = Math.sin(t * 30) * 0.02; }, cam: u => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x - 1.2, e.y - 0.6, e.z - mix(5.5, 4.5, u)], l: [e.x, e.y + 0.2, e.z], fov: 48 }; }, overlay: pop('WAITING...', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(3, 11), sh('nightS', (lt) => ['saver', nearMiss(clamp(lt / 0.9))], { cam: u => ({ p: [200, SY + 40, SZ + 520], l: [SW / 2 - 70, SY + SH / 2 - 70, SZ], fov: 40 }), overlay: (ctx, lt, W, H, SC) => pop('SO CLOSE', 0.5, 0.8, -0.06, 1.0, '#ff5a5a')(ctx, lt - 0.7, W, H, SC) }, { fog: [400, 2400] }));
  // L4 forty years, never
  S(tw(4), sh('nightS', 'saver', { set(lt, u, t) { watch(t, 'tired'); nanBench(t, 'tired'); }, cam: u => ({ p: H(0, -12, 4), l: H(0, 10, 5), fov: 60 }), overlay: counter(0, 40, ' YEARS', '#ffd23f') }));
  S(tw(4, 5), sh('nightS', (lt) => ['saver', nearMiss(clamp(0.5 + lt / 1.2))], { cam: u => ({ p: [200, SY + 40, SZ + 520], l: [SW / 2 - 70, SY + SH / 2 - 70, SZ], fov: 40 }), overlay: pop('NEVER', 0.5, 0.8, 0.06, 1.1, '#ff5a5a') }, { fog: [400, 2400] }));
  // L5 grandma since nine
  S(tw(5), sh('nightS', 'saver', { set(lt, u, t) { watch(t, 'open'); nanBench(t, 'open'); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y - 0.4, e.z - 5.5], l: [e.x, e.y + 0.6, e.z], fov: 46 }; }, overlay: pop('GRANDMA', 0.5, 0.2, -0.06, 0.9, '#c77dff') }));
  S(tw(5, 5), sh('nightS', 'saver', { set(lt, u, t) { nanBench(t, 'tired'); grandma.root.rotation.z = Math.sin(t * 1.5) * 0.03; }, cam: orbit(H(-4, 23, 4), 10, 6, -2.0, -1.4, 52, 4), overlay: pop('SINCE AGE 9', 0.5, 0.2, 0.06, 0.85, '#ffffff') }));
  // L6 day: blue sky, except ads
  S(tw(6), sh('dayS', 'sky', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 2); }, cam: faceCam(hero, 4.6, -0.4, 50, 0.6) }));
  S(tw(6, 5), sh('dayS', 'sky', { set(lt, u, t) { watch(t, 'smile', false); }, cam: u => ({ p: H(-6, 40, 3), l: [0, SY, SZ], fov: 60 }), overlay: pop('NORMAL', 0.5, 0.78, -0.06, 0.9, '#ffffff') }));
  S(tw(6, 8), sh('dayS', (lt) => [lt < 0.3 ? 'sky' : 'ad'], { set(lt, u, t) { watch(t, 'frown'); }, cam: u => ({ p: H(4, 30, 3), l: [0, SY, SZ], fov: 60 }), shake: 0.05, overlay: (ctx, lt, W, H, SC) => pop('ADS', 0.5, 0.8, 0.06, 1.2, '#ff4d6d')(ctx, lt - 0.3, W, H, SC) }));
  // L7 giant face sells mattresses
  S(tw(7), sh('dayS', 'ad', { set(lt, u, t) { watch(t, 'frown'); }, cam: cam(H(16, -6, 4), H(14, -8, 4), H(0, 12, 6), 54), overlay: counter(0, 1, ' / HOUR', '#ffffff') }));
  S(tw(7, 4), sh('dayS', 'ad', { cam: u => ({ p: [-80, 200, SZ + mix(200, 160, u)], l: [-130, SY, SZ], fov: 50 }) }, { fog: [400, 2400] }));
  S(tw(7, 8), sh('dayS', 'ad', { set(lt, u, t) { watch(t, 'tired'); folk.forEach(c => (c.head.rotation.x = -0.35)); }, cam: u => ({ p: H(0, 36, 6), l: [0, SY, SZ], fov: 60 }), overlay: pop('MATTRESSES', 0.5, 0.82, -0.06, 0.8, '#ffd23f') }));
  // L8 Gary trips on the cable
  const garyWalk = (t, z, face = 'smile') => { pose(gary, { pos: [2, 0.1, z], rot: 0, face, walk: 1.2, t }); };
  S(tw(8), sh('dayS', 'sky', { set(lt, u, t) { garyWalk(t, mix(-44, -33, u)); gary.armR.rotation.x = -1.5; gary.head.rotation.x = 0.4; }, cam: u => ({ p: [8, 4, mix(-28, -22, u)], l: [2, 3.5, mix(-42, -32, u)], fov: 54 }), overlay: pop('GARY', 0.5, 0.2, -0.06, 1.0, '#7dff7a') }));
  S(tw(8, 5), sh('dayS', 'sky', { set(lt, u, t) { const k = clamp((lt - 0.15) / 0.35); pose(gary, { pos: [2, 0.1, mix(-32, -29, clamp(lt / 0.4))], rot: 0, face: k > 0 ? 'shock' : 'smile', walk: k > 0 ? 0 : 1.2, t }); gary.root.rotation.x = k * 1.45; gary.armL.rotation.x = -2.6 * k; gary.armR.rotation.x = -2.6 * k; }, cam: () => ({ p: [13, 5, -20], l: [2, 1, -28], fov: 56 }), shake: 0.08, overlay: (ctx, lt, W, H, SC) => pop('TRIP', 0.5, 0.2, -0.08, 1.1, '#ffffff')(ctx, lt - 0.3, W, H, SC) }));
  // L9 the sky unplugged
  S(tw(9), forest(sh('dayS', 'sky', { set(lt, u, t) { const k = easeOut(clamp((lt - 0.1) / 0.5)); setPlug(k); if (lt > 0.1) sparks.update(lt - 0.1, plugIn); }, cam: () => ({ p: [SOCK[0] + 7, SOCK[1] + 6, SOCK[2] + 12], l: [SOCK[0] + 0.5, SOCK[1] + 4, SOCK[2] + 2], fov: 50 }), overlay: (ctx, lt, W, H, SC) => pop('POP', 0.5, 0.2, -0.08, 1.1, '#ffe14d')(ctx, lt - 0.1, W, H, SC) })));
  S(tw(9, 2), sh('staticS', (lt) => [lt < 0.25 ? 'off' : 'static'], { set(lt, u, t) { watch(t, 'shock'); }, cam: u => ({ p: H(0, 30, 4), l: [0, SY, SZ], fov: 62 }), overlay: K.flash(0.2, 0.2) }));
  // L10 no signal, static, all day
  S(tw(10), sh('staticS', 'static', { cam: tvWide, overlay: pop('NO SIGNAL', 0.5, 0.82, -0.06, 0.9, '#ffffff') }, { fog: [400, 2400] }));
  S(tw(10, 2), sh('staticS', 'noise', { set(lt, u, t) { watch(t, 'shock'); }, cam: cam(H(-5, -14, 4), H(-4, -15, 4), H(0, 10, 7), 56), overlay: pop('STATIC', 0.5, 0.2, 0.06, 0.9, '#d8d8dc') }));
  S(tw(10, 4), sh('staticS', 'noise', { set(lt, u, t) { watch(t, 'tired'); }, cam: u => ({ p: H(0, 40, 14), l: [0, SY, SZ], fov: 60 }), overlay: counter(9, 21, ':00', '#ffffff', 0.78) }));
  // L11 birds fly in, come back as pixels
  const birdsIn = (lt) => birds.forEach((b, i) => { b.g.visible = true; b.g.scale.setScalar(7); const k = clamp(lt / 1.2 + i * 0.05); b.g.position.set((i - 2.5) * 30 + Math.sin(i) * 10, 150 + (i % 3) * 25, mix(-150, SZ + 10, k)); b.g.rotation.y = Math.PI; b.flap(lt + i); });
  S(tw(11), sh('staticS', 'noise', { set(lt, u, t) { birdsIn(lt); }, cam: u => ({ p: [0, 150, -80], l: [0, SY, SZ], fov: 60 }), overlay: pop('BIRDS', 0.5, 0.8, -0.06, 0.9, '#4aa3ff') }, { fog: [400, 2400] }));
  S(tw(11, 7), sh('staticS', 'noise', { set(lt, u, t) { pix.forEach((p, i) => { p.visible = true; p.scale.setScalar(4); const k = clamp(lt / 1.3 + i * 0.04); p.position.set((i - 2.5) * 10, mix(120, 20, k) + (i % 3) * 6, mix(SZ + 20, -40, k)); p.rotation.z = Math.sin(t * 10 + i) * 0.3; }); }, cam: u => ({ p: H(0, 40, 6), l: [0, 60, -200], fov: 62 }), overlay: pop('PIXELS', 0.5, 0.8, 0.06, 1.0, '#7dff7a') }));
  // L12 mayor and the remote -> black and white
  const mayorRemote = (t, face = 'serious') => { pose(mayor, { pos: H(-4, 12), rot: Math.PI, face }); mayor.armR.rotation.x = -2.0; mayor.head.rotation.x = -0.3; remote.visible = true; remote.position.copy(wpos(mayor.armR, [0, -2.1, 0.5])); remote.rotation.set(-0.6, Math.PI, 0); };
  S(tw(12), sh('staticS', 'noise', { set(lt, u, t) { mayorRemote(t); V2.talker(mayor, t, mouthAt(t) * 0, 'serious', 'idle', 4); mayor.armR.rotation.x = -2.0 + Math.sin(t * 20) * 0.08; remote.position.copy(wpos(mayor.armR, [0, -2.1, 0.5])); }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 0.5, e.z - 6], l: [e.x, e.y - 1, e.z], fov: 50 }; }, overlay: pop('THE MAYOR', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(12, 5), sh('staticS', 'noise', { set(lt, u, t) { mayorRemote(t); }, cam: () => { const p = remote.position; return { p: [p.x + 1.2, p.y + 1.6, p.z - 2], l: [p.x, p.y, p.z], fov: 44 }; }, overlay: pop('CLICK', 0.5, 0.2, 0.08, 0.9, '#ffffff') }));
  S(tw(12, 9), sh('dayS', 'bw', { set(lt, u, t) { mayorRemote(t, 'shock'); watch(t, 'shock'); }, cam: u => ({ p: H(4, 30, 4), l: [0, SY, SZ], fov: 60 }), overlay: K.all(bw, pop('BLACK & WHITE', 0.5, 0.8, -0.06, 0.75, '#ffffff')) }));
  // L13 follow the cable: forest, hill
  const walkF = (t, z) => { const x = Math.sin(z * 0.05) * 2 + 2; pose(hero, { pos: [SK[0] + x, hy2(x, z) + 0.1, z], rot: Math.PI, face: 'smile', walk: 1.3, t }); };
  S(tw(13), sh('dayS', 'bw', { set(lt, u, t) { pose(hero, { pos: [-36 - lt * 3, 0.1, -8.5 + lt * 1.75], rot: -1.04, face: 'serious', walk: 1.3, t }); }, cam: () => { const p = hero.root.position; return { p: [p.x + 6, 3, p.z + 6], l: [p.x - 2, 2, p.z], fov: 54 }; }, overlay: K.all(bw, pop('FOLLOW THE CABLE', 0.5, 0.2, -0.06, 0.7, '#ffffff')) }));
  S(tw(13, 4), forest(sh('dayS', 'sky', { set(lt, u, t) { walkF(t, mix(110, 80, u)); }, cam: () => { const p = hero.root.position; return { p: [p.x - 6, p.y + 5, p.z + 12], l: [p.x, p.y + 3, p.z], fov: 56 }; }, overlay: K.all(bw, pop('FOREST', 0.5, 0.2, 0.06, 0.9, '#7dff7a')) })));
  S(tw(13, 7), forest(sh('dayS', 'sky', { set(lt, u, t) { walkF(t, mix(18, 2, u)); hero.body.rotation.x = 0.25; }, cam: () => { const p = hero.root.position; return { p: [p.x + 8, p.y + 3, p.z + 10], l: [p.x, p.y + 4, p.z - 6], fov: 56 }; }, overlay: K.all(bw, pop('UP THE HILL', 0.5, 0.2, -0.06, 0.85, '#ffffff')) })));
  // L14 plug back in
  S(tw(14), forest(sh('dayS', 'sky', { set(lt, u, t) { const k = 1 - easeOut(clamp((lt - 0.4) / 0.4)); pose(hero, { pos: [SOCK[0] + 2.4, SOCK[1] + 0.1, SOCK[2] + 4.5], rot: Math.PI + 0.3, face: 'serious' }); hero.armR.rotation.x = -1.4; hero.armL.rotation.x = -1.4; setPlug(k * 0.6, 0); plug.rotation.set(0, 0, 0); if (lt > 0.8) sparks.update(lt - 0.8, plugIn); }, cam: () => ({ p: [SOCK[0] - 5, SOCK[1] + 6.5, SOCK[2] + 9], l: [SOCK[0] + 0.5, SOCK[1] + 5, SOCK[2] + 2], fov: 48 }), overlay: K.all((ctx, lt, W, H) => { if (lt < 0.8) bw(ctx, lt, W, H); }, (ctx, lt, W, H, SC) => pop('CLICK', 0.5, 0.2, -0.08, 1.1, '#7dff7a')(ctx, lt - 0.8, W, H, SC)) })));
  // L15 blue sky back, cheering
  S(tw(15), sh('dayS', (lt) => ['boot', { k: clamp(lt / 0.6) }], { cam: tvWide, overlay: pop('BLUE SKY', 0.5, 0.82, -0.06, 0.95, '#4aa3ff') }, { fog: [400, 2400] }));
  S(tw(15, 5), sh('dayS', 'sky', { set(lt, u, t) { cheerAll(t); confB.forEach((b, i) => b.update((lt + i * 0.2) % 2, H(-8 + i * 5, 4, 14))); }, cam: cam(H(-12, -10, 5), H(-10, -12, 5), H(0, 10, 6), 56), overlay: pop('YAAAY', 0.5, 0.2, -0.06, 1.0, '#ffd23f') }));
  // L16 that night... 40 years
  S(tw(16), sh('nightS', (lt) => ['saver', hitPath(clamp(lt / 3.6) * 0.75)], { set(lt, u, t) { watch(t, 'open'); nanBench(t, 'open'); }, cam: u => ({ p: H(0, mix(30, 14, ease(u)), mix(5, 8, u)), l: [0, SY + 40, SZ], fov: 60 }) }));
  S(tw(16, 5), sh('nightS', (lt) => ['saver', hitPath(0.75 + clamp(lt / 1.6) * 0.2)], { set(lt, u, t) { watch(t, 'shock'); nanBench(t, 'shock'); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 1, e.y - 0.3, e.z - 4.5], l: [e.x, e.y + 0.6, e.z], fov: 46 }; }, overlay: counter(0, 40, ' YEARS', '#ffd23f') }));
  // L17 hit the corner
  S(tw(17), sh('nightS', (lt) => ['saver', hitPath(0.95 + clamp(lt / 0.5) * 0.05)], { cam: u => ({ p: [200, SY + 40, SZ + 520], l: [SW / 2 - 70, SY + SH / 2 - 70, SZ], fov: mix(40, 32, u) }), shake: 0.1, overlay: (ctx, lt, W, H, SC) => { if (lt > 0.5) { K.flash(0.5, 0.3)(ctx, lt, W, H); pop('CORNER!!!', 0.5, 0.8, -0.08, 1.2, '#ffd23f')(ctx, lt - 0.5, W, H, SC); } } }, { fog: [400, 2400] }));
  // L18 grandma fainted, Gary cried, holiday
  S(tw(18), sh('nightS', ['saver', hitPath(1)], { set(lt, u, t) { nanBench(t, 'shock'); const k = easeOut(clamp((lt - 0.1) / 0.4)); grandma.root.rotation.x = -1.2 * k; grandma.root.position.z += 1.2 * k; }, cam: () => ({ p: H(-8, 16, 5), l: H(-4, 23, 3), fov: 50 }), overlay: pop('FAINTED', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(18, 2), sh('nightS', ['saver', hitPath(1)], { set(lt, u, t) { pose(gary, { pos: H(4, 6), rot: Math.PI, face: 'sad' }); V2.talker(gary, t, Math.abs(Math.sin(t * 8)) * 0.6, 'worried', 'idle', 3); tears.update(lt % 0.7, wpos(gary.head, [0.6, 0.8, -1]).toArray()); }, cam: () => { const e = wpos(gary.head, [0, 0, 0]); return { p: [e.x - 1, e.y - 0.4, e.z - 5], l: [e.x, e.y - 0.4, e.z], fov: 46 }; }, overlay: pop('*SOB*', 0.5, 0.2, 0.06, 1.0, '#6ec6ff') }));
  S(tw(18, 4), sh('nightS', ['saver', hitPath(1)], { set(lt, u, t) { cheerAll(t); pose(mayor, { pos: H(-2, 0), rot: Math.PI, face: 'grin' }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'both', 4); updConfetti(lt, H(0, 6), true); }, cam: cam(H(-2, -12, 7), H(-2, -14, 7), H(-2, 4, 6), 54), overlay: calCard('NEW', 'HOLIDAY', '#2a9d8f') }));
  // L19 just needed a restart
  S(tw(19), sh('dayS', 'sky', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'smug', 'explain', 5); }, cam: faceCam(hero, 4.4, 0.5, 48, 0.7), overlay: (ctx, lt, W, H, SC) => pop('RESTART', 0.5, 0.2, -0.06, 0.95, '#7dff7a')(ctx, lt - 0.9, W, H, SC) }));
  // L20 Gary trips every Friday, on purpose
  S(tw(20), sh('dayS', 'sky', { set(lt, u, t) { const k = clamp((lt - 0.5) / 0.35); pose(gary, { pos: [2, 0.1, mix(-34, -30, clamp(lt / 0.7))], rot: 0, face: 'grin', walk: k > 0 ? 0 : 1.2, t }); gary.root.rotation.x = k * 1.45; gary.armL.rotation.x = -2.6 * k; gary.armR.rotation.x = -2.6 * k; }, cam: () => ({ p: [13, 5, -20], l: [2, 1, -28], fov: 56 }), overlay: calCard('EVERY', 'FRIDAY', '#3a86ff') }));
  S(tw(20, 7), sh('dayS', 'static', { set(lt, u, t) { pose(gary, { pos: [2, 0.1, -30], rot: 0, face: 'wink' }); gary.root.rotation.x = 1.45; gary.head.rotation.x = -0.9; }, cam: () => ({ p: [2.5, 2.2, -21], l: [2, 1.2, -27], fov: 46 }), overlay: pop('ON PURPOSE', 0.5, 0.2, 0.06, 0.9, '#ffd23f') }));
  // L21-22 CTA
  S(tw(21), sh('dayS', 'sky', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 6); }, cam: faceCam(hero, 4.6, 0.2, 50, 0.9), overlay: K.follow(0.05) }));
  S(tw(22), sh('dayS', 'sky', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'both', 7); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 1.5, e.z], fov: 52 }; }, overlay: (ctx, lt, W, H, SC) => K.card(['Comment:', 'what would YOUR', 'sky show?'], '#ffffff', '#1b1b1b', 0.22, 640)(ctx, Math.min(lt, 1.5), W, H, SC) }));

  return K.finalize(['sky', 'giant', 'tv', 'midnight', 'screensaver', 'logo', 'corner', 'forty', 'never', 'grandma', 'nine', 'ads', 'face', 'mattresses', 'gary', 'cable', 'unplugged', 'signal', 'static', 'birds', 'pixels', 'mayor', 'remote', 'black', 'white', 'forest', 'hill', 'plugged', 'cheered', 'hit', 'fainted', 'cried', 'holiday', 'restart', 'friday', 'purpose', 'follow', 'comment'], () => { keep.forEach(o => (o.visible = true)); [gary, mayor, grandma, hero, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.body.rotation.x = 0; c.head.rotation.set(0, 0, 0); }); updConfetti(0, [0, 0, 0], false); });
}
