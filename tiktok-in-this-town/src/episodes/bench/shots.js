// Episode: "nobody is allowed to sit down" — the giant bench screams… because it's jealous. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.plaza = { top: '#3a8ee6', bot: '#e6f2ff', sun: '#fff4dc', sunI: 2.8, hs: '#e4f0ff', hg: '#7c9f5a', hI: 1.25, fog: '#dcecff', elev: 0.9, az: 0.5, night: false, exp: 1.07 };
  PRESETS.nightB = { top: '#070c26', bot: '#26386e', sun: '#b0c4ff', sunI: 1.1, hs: '#7a90d8', hg: '#2a3346', hI: 1.35, fog: '#1b2752', elev: 0.9, az: -0.6, night: true, exp: 1.35 };
  PRESETS.dawnB = { top: '#5a7ac8', bot: '#ffd8b0', sun: '#ffe8c8', sunI: 2.5, hs: '#ffe0d0', hg: '#7c8f5a', hI: 1.3, fog: '#f0d8d0', elev: 0.7, az: 0.6, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const PM = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, clearcoat: 0.4, ...o });
  const eyeBall = (g, x, y, z, r) => { const e = new THREE.Group(); e.position.set(x, y, z); g.add(e); mesh(new THREE.SphereGeometry(r, 24, 16), PM('#ffffff', { roughness: 0.15, clearcoat: 1 }), 0, 0, 0, e); e.pupil = mesh(new THREE.SphereGeometry(r * 0.52, 16, 12), PM('#1b1b1b', { roughness: 0.1, clearcoat: 1 }), 0, -r * 0.05, r * 0.62, e); mesh(new THREE.SphereGeometry(r * 0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -r * 0.2, r * 0.22, r * 0.96, e); return e; };

  // ================================================================= THE GIANT BENCH
  const grain = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#b8783a'; g.fillRect(0, 0, w, h); const r = rand(5); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${90 + r() * 40},${50 + r() * 20},20,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 3; g.beginPath(); let y = r() * h; g.moveTo(0, y); for (let x = 0; x < w; x += 40) { y += (r() - 0.5) * 6; g.lineTo(x, y); } g.stroke(); } for (let k = 0; k < 2; k++) { const cx = r() * w, cy = r() * h; for (let q = 1; q < 5; q++) { g.strokeStyle = 'rgba(80,40,15,0.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, q * 10, q * 4, 0, 0, 7); g.stroke(); } } });
  const wood = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.55 });
  const iron = PM('#22242a', { metalness: 0.7, roughness: 0.35 });
  const BN = H(0, -8, 0); const SEAT = 4.6, BW = 22;
  const bench = new THREE.Group(); bench.position.set(...BN); scene.add(bench);
  const body = new THREE.Group(); bench.add(body);
  for (let i = 0; i < 6; i++) mesh(rb(BW, 0.45, 0.95, 0.15), wood, 0, SEAT - 0.25, -2.4 + i * 1.05, body);
  const backG = new THREE.Group(); backG.position.set(0, SEAT, -3.0); backG.rotation.x = -0.18; body.add(backG);
  for (let i = 0; i < 5; i++) mesh(rb(BW, 1.15, 0.45, 0.15), wood, 0, 1.0 + i * 1.45, 0, backG);
  // cast-iron side frames with scrolls
  const tube = (pts, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 10), iron);
  for (const x of [-BW / 2 + 1.2, BW / 2 - 1.2, 0]) {
    const f = new THREE.Group(); f.position.x = x; body.add(f);
    f.add(tube([[0, 0.2, 2.6], [0, 1.6, 2.2], [0, 3.4, 2.4], [0, SEAT - 0.5, 2.0]], 0.28));
    f.add(tube([[0, 0.2, -2.8], [0, 2.0, -2.6], [0, SEAT - 0.5, -2.6], [0, SEAT + 3, -3.4], [0, SEAT + 7.6, -4.4]], 0.3));
    if (x !== 0) { f.add(tube([[0, SEAT + 2.2, 2.6], [0, SEAT + 2.6, 0.5], [0, SEAT + 2.4, -2.4]], 0.24)); const sc = tube([[0, SEAT + 2.2, 2.6], [0, SEAT + 1.4, 3.0], [0, SEAT + 0.8, 2.4], [0, SEAT + 1.2, 1.9], [0, SEAT + 1.6, 2.3]], 0.16); f.add(sc); mesh(rb(1.0, 0.35, 5.4, 0.15), wood, 0, SEAT + 2.75, 0.1, f); }
    for (const z of [2.6, -2.8]) mesh(rb(1.2, 0.3, 1.0, 0.1), iron, 0, 0.15, z, f);
  }
  const plaque = L.board(3.2, 0.9, (c, w, h) => { c.fillStyle = '#c9a227'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5a10'; c.lineWidth = 16; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#4a3200'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EST. 1926', w / 2, h / 2 + 6); }); backG.add(plaque); plaque.position.set(0, 0.95, 0.26); keep.push(plaque);
  // face on the backrest
  const face = new THREE.Group(); face.position.set(0, 4.3, 0.3); backG.add(face);
  const eyes = [-3.2, 3.2].map(x => eyeBall(face, x, 1.2, 0.4, 1.25));
  const lids = eyes.map(e => { const l = mesh(new THREE.SphereGeometry(1.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: grain, roughness: 0.6 }), 0, 0, 0, e); l.rotation.x = -0.2; return l; });
  const brows = [-3.2, 3.2].map(x => { const b = mesh(new THREE.CapsuleGeometry(0.28, 2.0, 4, 10), PM('#5a3418'), x, 3.0, 0.7, face); b.rotation.z = Math.PI / 2; return b; });
  const mouthO = new THREE.Group(); mouthO.position.set(0, -1.6, 0.5); face.add(mouthO); { const m = mesh(new THREE.SphereGeometry(1.4, 24, 14), PM('#2a0a0a', { clearcoat: 0 }), 0, 0, 0, mouthO); m.scale.set(1.8, 1, 0.3); mesh(new THREE.BoxGeometry(3.6, 0.35, 0.3), PM('#ffffff'), 0, 0.72, 0.2, mouthO); mesh(new THREE.SphereGeometry(0.7, 16, 10), PM('#ff6a7a'), 0, -0.55, 0.2, mouthO).scale.set(1.5, 0.6, 0.4); }
  const smileM = mesh(new THREE.TorusGeometry(1.8, 0.28, 10, 30, Math.PI), PM('#3a1a0a'), 0, -1.0, 0.5, face); smileM.rotation.z = Math.PI;
  const frownM = mesh(new THREE.TorusGeometry(1.4, 0.26, 10, 30, Math.PI), PM('#3a1a0a'), 0, -2.2, 0.5, face);
  const blush = [-5, 5].map(x => { const b = mesh(new THREE.CircleGeometry(0.9, 20), new THREE.MeshBasicMaterial({ color: '#ff6a9a', transparent: true, opacity: 0.6 }), x, -0.4, 0.55, face); return b; });
  const tearL = L.burst(20, '#6ec6ff', 0.25, 1.5, 1, 14, 0.9), tearR = L.burst(20, '#6ec6ff', 0.25, 1.5, 1, 14, 0.9);
  const hearts = L.burst(16, '#ff70a6', 0.35, 3, 5, 1, 1.4, true);
  // expr: idle | scream | cry | smile | look (pupils sideways)
  const benchFace = (expr, t, k = 1) => {
    mouthO.visible = expr === 'scream'; smileM.visible = expr === 'smile'; frownM.visible = expr === 'cry' || expr === 'idle' || expr === 'look';
    blush.forEach(b => (b.visible = expr === 'smile'));
    lids.forEach((l, i) => { l.visible = expr === 'cry' || expr === 'smile' || expr === 'look'; l.rotation.x = expr === 'smile' ? 0.9 : expr === 'cry' ? 0.25 : 0.15; });
    eyes.forEach((e, i) => { e.scale.set(1, expr === 'smile' ? 0.45 : expr === 'scream' ? 1.25 : 1, 1); e.pupil.position.x = expr === 'look' ? (Math.sin(t * 0.8) * 0.5) : 0; e.pupil.scale.setScalar(expr === 'scream' ? 0.6 : 1); });
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = Math.PI / 2 + s * (expr === 'scream' ? 0.35 : expr === 'cry' ? -0.4 : expr === 'smile' ? -0.15 : 0); b.position.y = expr === 'scream' ? 3.4 : 3.0; });
    if (expr === 'scream') { mouthO.scale.set(1, 1 + Math.abs(Math.sin(t * 20)) * 0.3, 1); body.position.x = Math.sin(t * 60) * 0.25 * k; body.rotation.z = Math.sin(t * 45) * 0.02 * k; }
    else if (expr === 'smile') { body.position.x = Math.sin(t * 30) * 0.05; body.rotation.z = 0; }
    else { body.position.x = 0; body.rotation.z = 0; }
    if (expr === 'cry') { const p0 = wpos(eyes[0], [0, -1.2, 0.8]), p1 = wpos(eyes[1], [0, -1.2, 0.8]); tearL.update(t % 0.9, p0.toArray()); tearR.update((t + 0.45) % 0.9, p1.toArray()); body.position.y = Math.sin(t * 6) * 0.05; } else body.position.y = 0;
  };
  const FACE = () => wpos(face, [0, 0.4, 0]);

  // ================================================================= props
  const rock = prop(mesh(new THREE.DodecahedronGeometry(1.2, 0), M('#8a8f9a', { roughness: 0.9 }), 0, 0, 0)); scene.add(rock); rock.scale.set(1.3, 0.8, 1.1);
  const crate = prop(mesh(rb(2.2, 1.6, 2.2, 0.15), M('#b07a4a'), 0, 0, 0)); scene.add(crate);
  const crates = Array.from({ length: 6 }, () => { const c = prop(mesh(rb(2.2, 1.6, 2.2, 0.15), M('#b07a4a'), 0, 0, 0)); scene.add(c); return c; });
  const needles = prop(new THREE.Group()); scene.add(needles); for (const s of [-1, 1]) { const n = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), M('#c8ccd4', { metalness: 0.7 }), s * 0.3, 0, 0, needles); n.rotation.z = s * 0.6; } mesh(new THREE.SphereGeometry(0.5, 14, 10), M('#ff6a9a', { roughness: 0.9 }), 0, -0.9, 0.3, needles);
  const burger = () => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#e0a050'), 0, 0.25, 0, g); mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.2, 14), M('#6a3a1a'), 0, 0.12, 0, g); mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 14), M('#7dcf5a'), 0, 0.24, 0, g); mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.18, 14), M('#e0a050'), 0, -0.05, 0, g); return g; };
  const burgers = [burger(), burger(), burger()];
  const sign5 = prop(new THREE.Group()); scene.add(sign5); mesh(new THREE.CylinderGeometry(0.08, 0.08, 3, 8), M('#8a5a2b'), 0, -1.2, 0, sign5); { const b = L.board(2.4, 1.4, (c, w, h) => { c.fillStyle = '#fff6d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c0392b'; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#2e8b3a'; c.font = '700 200px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$5', w / 2, h * 0.42); c.fillStyle = '#1b1b1b'; c.font = '700 80px Fredoka'; c.fillText('PER SEAT', w / 2, h * 0.8); }); sign5.add(b); b.position.y = 0.6; keep.push(b); }

  // people
  const folk = [...crowd, ...K.extras(6, 5, 'smile')];
  const spot = (i) => H(-14 + (i % 6) * 5.6, 6 + Math.floor(i / 6) * 6);
  const standAll = (t, face = 'tired', act = null) => folk.forEach((c, i) => { pose(c, { pos: spot(i), rot: Math.PI + Math.sin(i * 2) * 0.4, face }); c.root.rotation.z = Math.sin(t * 1.5 + i) * 0.03; if (act) act(c, i, t); });
  const seatPos = (x) => [BN[0] + x, SEAT - 1.8, BN[2] + 0.2];
  const sitBench = (c, x, face = 'grin') => pose(c, { pos: seatPos(x), rot: 0, face, sit: true });
  const HERO = H(6, 20);
  const pl = (o) => ({ light: 'plaza', center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  const ni = (o) => ({ light: 'nightB', center: SQ, span: 40, fog: [70, 500], set() {}, ...o });
  const benchCam = (dist = 30, dy = 6, dx = 0, fov = 52) => (u) => { const f = FACE(); return { p: [f.x + dx, f.y + dy - 4, f.z + dist - u * 2], l: [f.x, f.y - 1, f.z], fov }; };
  const sepia = (ctx, lt, W, H) => { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.globalAlpha = 0.85; ctx.fillRect(0, 0, W, H); ctx.restore(); ctx.fillStyle = 'rgba(150,100,40,0.25)'; ctx.fillRect(0, 0, W, H); };
  const ears = (c) => { c.armL.rotation.x = -2.3; c.armL.rotation.z = -0.6; c.armR.rotation.x = -2.3; c.armR.rotation.z = 0.6; };

  // ================================================================= shots
  // L0
  S(0, pl({ set(lt, u, t) { benchFace('idle', t); standAll(t); pose(hero, { pos: HERO, rot: -0.3, face: 'smile' }); K.T(hero, t, 'serious', 'explain', 1); hero.root.rotation.z = 0; }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 3), pl({ set(lt, u, t) { benchFace('idle', t); standAll(t, 'tired'); }, cam: u => ({ p: H(mix(-6, 6, u), 30, 7), l: H(0, 8, 4), fov: 56 }), overlay: pop('NO SITTING', 0.5, 0.2, -0.06, 0.95, '#ff4d6d') }));
  // L1 giant bench
  S(tw(1), pl({ set(lt, u, t) { benchFace('look', t); }, cam: orbit([BN[0], 6, BN[2]], 34, 9, 0.9, 1.9, 54, 7), overlay: (ctx, lt, W, H, SC) => pop('GIANT BENCH', 0.5, 0.2, -0.06, 0.9, '#c9a227')(ctx, lt - (tw(1, 9) - tw(1)), W, H, SC) }));
  // L2 someone sits anywhere -> bench screams
  S(tw(2), pl({ set(lt, u, t) { benchFace('idle', t); const c = folk[3]; crate.visible = true; crate.position.set(...H(14, 22, 0.8)); const k = clamp((lt - 0.3) / 0.5); pose(c, { pos: H(14, 23.6), rot: Math.PI, face: 'smile', sit: k > 0.5 }); c.root.position.y += k > 0.5 ? -0.6 : 0; }, cam: () => ({ p: H(10, 32, 5), l: H(14, 22, 3), fov: 50 }), overlay: pop('SOMEONE SITS…', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(2, 8), pl({ set(lt, u, t) { benchFace('scream', t, clamp(lt / 0.2)); standAll(t, 'shock', ears); }, cam: benchCam(34, 4, 0, 54), shake: 0.15 }));
  // L3 SQUEEEEAK
  S(tw(3), pl({ set(lt, u, t) { benchFace('scream', t); }, cam: benchCam(16, 1, 0, 50), shake: 0.3, overlay: K.all(K.flash(0, 0.2), pop('SQUEEEEAK!', 0.5, 0.82, -0.06, 1.0, '#ff4d6d')) }));
  // L4 everything standing up
  S(tw(4), pl({ set(lt, u, t) { benchFace('look', t); standAll(t, 'tired'); }, cam: u => ({ p: H(0, 34, mix(14, 10, u)), l: H(0, 10, 4), fov: 58 }), overlay: pop('STANDING', 0.5, 0.2, -0.06, 0.95, '#ffffff') }));
  // L5 eat / sleep / grandma knits on one leg
  S(tw(5), pl({ set(lt, u, t) { benchFace('idle', t); folk.slice(0, 3).forEach((c, i) => { pose(c, { pos: H(-6 + i * 4, 18), rot: 0.2 - i * 0.2, face: 'grin' }); V2.talker(c, t, Math.abs(Math.sin(t * 10 + i)) * 0.8, 'happy', 'idle', i); c.armR.rotation.x = -1.9; const b = burgers[i]; b.visible = true; b.position.copy(wpos(c.armR, [0, -2.2, 0.5])); }); }, cam: () => ({ p: H(-2, 27, 5), l: H(-2, 18, 4.5), fov: 50 }), overlay: pop('EAT', 0.5, 0.2, -0.06, 1.0, '#ffd23f') }));
  S(tw(5, 3), pl({ set(lt, u, t) { benchFace('idle', t); folk.slice(3, 6).forEach((c, i) => { pose(c, { pos: H(-6 + i * 4, 18), rot: 0.1, face: 'sleep' }); c.root.rotation.z = Math.sin(t * 1.4 + i) * 0.06; c.head.rotation.z = 0.3; }); }, cam: () => ({ p: H(-2, 27, 5), l: H(-2, 18, 4.5), fov: 50 }), overlay: K.all(pop('SLEEP', 0.5, 0.2, -0.06, 1.0, '#9fd8ff'), pop('Zzz', 0.72, 0.36, 0.1, 0.8, '#ffffff')) }));
  S(tw(5, 6), pl({ set(lt, u, t) { benchFace('idle', t); pose(grandma, { pos: H(-4, 16), rot: 0.3, face: 'smile' }); grandma.legR.rotation.x = -1.4; grandma.armL.rotation.x = -1.3; grandma.armR.rotation.x = -1.3; grandma.armL.rotation.z = 0.3; grandma.armR.rotation.z = -0.3; grandma.root.rotation.z = Math.sin(t * 3) * 0.05; needles.visible = true; needles.position.copy(wpos(grandma.body, [0, 2.8, 1.6])); needles.rotation.set(0, 0.3, Math.sin(t * 12) * 0.15); }, cam: () => ({ p: H(-1, 25, 5), l: H(-4, 16, 4), fov: 48 }), overlay: K.all(pop('KNIT', 0.5, 0.2, -0.06, 1.0, '#ff6a9a'), (ctx, lt, W, H, SC) => pop('ONE LEG', 0.5, 0.3, 0.08, 0.9, '#ffffff')(ctx, lt - 0.9, W, H, SC)) }));
  // L6 Gary sat on a rock -> screamed for three days
  S(tw(6), pl({ set(lt, u, t) { benchFace('idle', t); rock.visible = true; rock.position.set(...H(12, 16, 0.6)); const k = clamp((lt - 0.5) / 0.4); pose(gary, { pos: H(12, 17.4), rot: Math.PI, face: k > 0.5 ? 'shock' : 'tired', sit: k > 0.5 }); gary.root.position.y -= k > 0.5 ? 0.6 : 0; }, cam: () => ({ p: H(9, 25, 4), l: H(12, 16, 2.5), fov: 50 }), overlay: pop('OOPS', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(6, 8), pl({ set(lt, u, t) { benchFace('scream', t); standAll(t, 'shock', ears); }, cam: benchCam(28, 8, 8, 56), shake: 0.2, overlay: (ctx, lt, W, H, SC) => pop(`${Math.min(3, 1 + Math.floor(lt / 0.5))} DAYS`, 0.5, 0.2, 0, 1.0, '#ff4d6d')(ctx, 0.5, W, H, SC) }));
  // L7 nobody knows why
  S(tw(7), pl({ set(lt, u, t) { benchFace('look', t); standAll(t, 'tired'); folk.forEach((c, i) => (c.head.rotation.y = Math.sin(t * 2 + i) * 0.4)); }, cam: u => ({ p: H(mix(-8, 8, u), -2, 6), l: H(0, 10, 5), fov: 56 }), overlay: pop('WHY?', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  // L8 one night, crying
  S(tw(8), ni({ set(lt, u, t) { benchFace('idle', t); pose(hero, { pos: H(4, 22), rot: Math.PI + 0.2, face: 'open' }); hero.head.rotation.y = -0.3; }, cam: u => ({ p: H(8, 30, 6), l: H(0, -2, 6), fov: 54 }), overlay: pop('ONE NIGHT', 0.5, 0.2, -0.06, 0.9, '#b0c4ff') }));
  S(tw(8, 8), ni({ set(lt, u, t) { benchFace('cry', t); }, cam: benchCam(18, 2, -3, 50), overlay: (ctx, lt, W, H, SC) => pop('CRYING', 0.5, 0.82, 0.06, 1.0, '#6ec6ff')(ctx, lt - (tw(8, 10) - tw(8, 8)), W, H, SC) }));
  // L9 sniff sniff
  S(tw(9), ni({ set(lt, u, t) { benchFace('cry', t); face.position.y = 4.3 + Math.abs(Math.sin(t * 6)) * 0.15; }, cam: benchCam(11, 0, 1, 46), overlay: K.all(pop('sniff', 0.35, 0.2, -0.12, 0.8, '#6ec6ff'), (ctx, lt, W, H, SC) => pop('sniff', 0.65, 0.28, 0.12, 0.8, '#6ec6ff')(ctx, lt - 0.45, W, H, SC)) }));
  // L10 walked up, it whispered
  S(tw(10), ni({ set(lt, u, t) { benchFace('cry', t); const z = mix(14, 2, u); pose(hero, { pos: H(0, z), rot: Math.PI, face: 'serious', walk: 1.0, t }); }, cam: u => ({ p: H(4, mix(14, 2, u) + 8, 5), l: H(0, -6, 8), fov: 56 }) }));
  // L11 nobody ever sits on me
  S(tw(11), ni({ set(lt, u, t) { benchFace('cry', t); mouthO.visible = Math.sin(t * 9) > 0; frownM.visible = !mouthO.visible; mouthO.scale.set(0.5, 0.4, 1); }, cam: benchCam(9, -1, 0, 44), overlay: K.all(K.vignette('rgba(10,10,40,0.6)'), pop('NOBODY SITS ON ME', 0.5, 0.82, -0.04, 0.6, '#b0c4ff')) }));
  // L12 not angry. jealous.
  S(tw(12), ni({ set(lt, u, t) { benchFace('cry', t); pose(hero, { pos: H(0, 2), rot: Math.PI, face: 'open' }); }, cam: () => ({ p: H(5, 6, 6.5), l: H(0, -6, 7), fov: 50 }), overlay: K.all(pop('NOT ANGRY', 0.5, 0.2, -0.06, 0.85, '#ffffff'), (ctx, lt, W, H, SC) => pop('JEALOUS', 0.5, 0.3, 0.06, 1.1, '#7dff7a')(ctx, lt - (tw(12, 3) - tw(12)), W, H, SC)) }));
  // L13 a hundred years, everyone sits everywhere except on it
  S(tw(13), pl({ set(lt, u, t) { benchFace('look', t); folk.slice(0, 6).forEach((c, i) => { crates[i].visible = true; crates[i].position.set(...H(-14 + i * 5.6, 14, 0.8)); pose(c, { pos: H(-14 + i * 5.6, 15.4), rot: Math.PI, face: 'grin', sit: true }); c.root.position.y -= 0.6; }); }, cam: u => ({ p: H(mix(-6, 6, u), 26, 9), l: H(0, 6, 4), fov: 58 }), overlay: K.all(sepia, (ctx, lt, W, H, SC) => pop(`${Math.round(mix(1, 100, clamp(lt / 1.2)))} YEARS`, 0.5, 0.2, 0, 0.9, '#ffd8a8')(ctx, 0.5, W, H, SC)) }));
  S(tw(13, 9), pl({ set(lt, u, t) { benchFace('look', t); eyes.forEach(e => (e.pupil.position.x = 0.5)); }, cam: benchCam(12, 0, 0, 46), overlay: K.all(sepia, pop('EXCEPT ON IT', 0.5, 0.82, 0.06, 0.8, '#ffd8a8')) }));
  // L14 the scariest thing
  S(tw(14), ni({ set(lt, u, t) { benchFace('cry', t); pose(hero, { pos: H(0, 1), rot: Math.PI, face: 'tired' }); hero.root.rotation.z = Math.sin(t * 25) * 0.015; }, cam: () => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 1.4, e.y - 0.2, e.z - 4.4], l: [e.x, e.y - 0.4, e.z], fov: 46 }; }, overlay: K.all(K.vignette('rgba(0,0,0,0.6)'), pop('GULP', 0.5, 0.2, -0.06, 1.0, '#ffffff')) }));
  // L15 I sat down. creak.
  S(tw(15), ni({ set(lt, u, t) { benchFace('cry', t); const k = ease(clamp(lt / 0.8)); pose(hero, { pos: [BN[0], mix(0.1, SEAT - 1.8, k), mix(BN[2] + 4.5, BN[2] + 0.2, k)], rot: 0, face: 'tired', sit: k > 0.6 }); }, cam: () => ({ p: H(7, 8, 6), l: H(0, -8, 5), fov: 50 }), overlay: (ctx, lt, W, H, SC) => pop('CREAK', 0.5, 0.2, -0.06, 1.0, '#c8a878')(ctx, lt - (tw(15, 3) - tw(15)), W, H, SC) }));
  // L16 silence
  S(tw(16), ni({ set(lt, u, t) { benchFace('idle', t); eyes.forEach(e => e.scale.set(1, 1.15, 1)); sitBench(hero, 0, 'tired'); }, cam: u => ({ p: H(0, 40, 14), l: H(0, -8, 6), fov: 50 }), overlay: pop('...', 0.5, 0.2, 0, 1.2, '#ffffff') }));
  // L17 smiled, purred like a cat
  S(tw(17), ni({ set(lt, u, t) { benchFace(lt > 0.3 ? 'smile' : 'idle', t); sitBench(hero, 0, 'smile'); }, cam: benchCam(16, 2, 3, 50), overlay: (ctx, lt, W, H, SC) => pop('SMILE', 0.5, 0.2, -0.06, 1.0, '#ffd23f')(ctx, lt - 0.3, W, H, SC) }));
  S(tw(17, 4), ni({ set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0, 'grin'); hearts.update(lt % 1.4, FACE().toArray()); }, cam: u => ({ p: H(mix(6, 10, u), 14, 6), l: H(0, -8, 6), fov: 52 }), overlay: pop('LIKE A CAT', 0.5, 0.2, 0.06, 0.9, '#ff70a6') }));
  // L18 purrrr
  S(tw(18), ni({ set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0, 'grin'); hearts.update(lt % 1.4, FACE().toArray()); }, cam: benchCam(10, 0, 0, 46), shake: 0.04, overlay: pop('PURRRR', 0.5, 0.82, -0.06, 1.0, '#ff70a6') }));
  // L19 next morning: grandma, gary, whole town
  S(tw(19), { light: 'dawnB', center: SQ, span: 40, fog: [90, 600], set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0, 'grin'); const k = clamp((lt - 0.4) / 0.5); if (k > 0) { pose(grandma, { pos: [BN[0] - 3, mix(0.1, SEAT - 1.8, k), mix(BN[2] + 4, BN[2] + 0.2, k)], rot: 0, face: 'grin', sit: k > 0.6 }); } }, cam: () => ({ p: H(-1, 10, 6), l: H(-1.5, -8, 5), fov: 50 }), overlay: pop('GRANDMA', 0.5, 0.2, -0.06, 0.9, '#c77dff') });
  S(tw(19, 8), { light: 'dawnB', center: SQ, span: 40, fog: [90, 600], set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0, 'grin'); sitBench(grandma, -3, 'grin'); const k = clamp(lt / 0.5); pose(gary, { pos: [BN[0] + 3, mix(0.1, SEAT - 1.8, k), mix(BN[2] + 4, BN[2] + 0.2, k)], rot: 0, face: 'grin', sit: k > 0.6 }); }, cam: () => ({ p: H(2, 10, 6), l: H(0.5, -8, 5), fov: 50 }), overlay: pop('GARY', 0.5, 0.2, 0.06, 0.9, '#7dff7a') });
  S(tw(19, 10), pl({ set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0); sitBench(grandma, -3); sitBench(gary, 3); folk.forEach((c, i) => { const x = (i % 2 ? 1 : -1) * (5.5 + Math.floor(i / 2) * 2.4); const k = clamp((lt - i * 0.05) / 0.5); if (Math.abs(x) < 10.5) pose(c, { pos: [BN[0] + x, mix(0.1, SEAT - 1.8, k), mix(BN[2] + 5, BN[2] + 0.2, k)], rot: 0, face: 'grin', sit: k > 0.6 }); else pose(c, { pos: [BN[0] + (i % 2 ? 1 : -1) * (Math.floor(i / 2) * 1.6 - 6), 0.1, BN[2] + 6 + (i % 3)], rot: 0, face: 'grin' }); }); }, cam: u => ({ p: H(0, mix(22, 28, u), 9), l: H(0, -8, 5), fov: 58 }), overlay: pop('THE WHOLE TOWN', 0.5, 0.2, -0.06, 0.85, '#ffd23f') }));
  // L20 most crowded bench; mayor charges $5
  const crowded = (t) => { sitBench(hero, 0); sitBench(grandma, -3); sitBench(gary, 3); folk.forEach((c, i) => { const x = (i % 2 ? 1 : -1) * (5.5 + Math.floor(i / 2) * 2.4); if (Math.abs(x) < 10.5) sitBench(c, x); else { pose(c, { pos: [BN[0] + (i % 2 ? 1 : -1) * (Math.floor(i / 2) * 1.6 - 6), SEAT + 1.0, BN[2] - 0.6], rot: 0, face: 'grin', sit: true }); c.root.position.y += 2.8; } }); };
  S(tw(20), pl({ set(lt, u, t) { benchFace('smile', t); crowded(t); }, cam: orbit([BN[0], 5, BN[2]], 26, 8, 1.2, 1.9, 56, 6), overlay: pop('MOST CROWDED', 0.5, 0.2, -0.06, 0.85, '#ffffff') }));
  S(tw(20, 9), pl({ set(lt, u, t) { benchFace('smile', t); crowded(t); pose(mayor, { pos: H(5, 6), rot: -0.4, face: 'smug' }); V2.talker(mayor, t, mouthAt(t) * 0.6, 'smug', 'idle', 4); mayor.armR.rotation.x = -2.4; sign5.visible = true; sign5.position.copy(wpos(mayor.armR, [0, -1.0, 0.4])); sign5.rotation.set(0, -0.4, 0); }, cam: () => { const e = wpos(mayor.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y - 0.6, e.z + 7], l: [e.x - 0.5, e.y + 0.2, e.z], fov: 50 }; }, overlay: pop('$5 A SEAT', 0.5, 0.2, 0.06, 0.95, '#2e8b3a') }));
  // L21 CTA
  S(tw(21), pl({ set(lt, u, t) { benchFace('smile', t); sitBench(hero, 0, 'smile'); K.T(hero, t, 'happy', 'point', 6); sitBench(grandma, -3); sitBench(gary, 3); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y - 0.3, e.z + 8 - u], l: [e.x, e.y + 0.4, e.z], fov: 52 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['sit', 'ever', 'giant', 'bench', 'screams', 'squeeeeak', 'standing', 'eat', 'sleep', 'knits', 'leg', 'gary', 'rock', 'three', 'days', 'why', 'night', 'crying', 'sniff', 'whispered', 'nobody', 'jealous', 'hundred', 'except', 'scariest', 'creak', 'silence', 'smiled', 'purred', 'cat', 'purrrrr', 'grandma', 'whole', 'crowded', 'five', 'dollars', 'seat'], () => { keep.forEach(o => (o.visible = true)); face.position.y = 4.3; mouthO.scale.set(1, 1, 1); [gary, hero, grandma, mayor, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); });
}
