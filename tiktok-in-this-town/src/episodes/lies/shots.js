// Episode: "everyone has a number above their head — mine just hit one" (lies left). Detailed props + holographic counters. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, canvasTex, PRESETS, V2, mouthAt, cars } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.market = { top: '#3a86e0', bot: '#ffe6c8', sun: '#fff0d8', sunI: 2.8, hs: '#eaf2ff', hg: '#7c9f5a', hI: 1.3, fog: '#e8e0e8', elev: 0.85, az: 0.45, night: false, exp: 1.08 };
  PRESETS.tense = { top: '#2a3a6a', bot: '#c8a088', sun: '#ffd8b8', sunI: 2.0, hs: '#c0b0c8', hg: '#4a4a40', hI: 1.3, fog: '#8a7a88', elev: 0.6, az: 0.3, night: false, exp: 1.1 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const mc = {}; const PM = (col, o = {}) => { const k = col + JSON.stringify(o); return mc[k] || (mc[k] = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, clearcoat: 0.35, ...o })); };

  // ================================================================= HOLOGRAPHIC COUNTERS
  const mkCounter = () => { const tex = canvasTex(320, 160, () => {}); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); s.scale.set(3.2, 1.6, 1); prop(s); scene.add(s); s.val = null; s.mode = null; s.tex = tex; return s; };
  const drawCounter = (s, v, mode, t) => { const key = v + mode + (mode === 'red' ? Math.floor(t * 6) % 2 : ''); if (s.key === key) return; s.key = key; const g = s.tex.userData.g; g.clearRect(0, 0, 320, 160); const col = mode === 'red' ? '#ff3a4a' : mode === 'gold' ? '#ffd23f' : mode === 'green' ? '#5aff9a' : '#7ae8ff'; const blink = mode === 'red' && Math.floor(t * 6) % 2;
    g.fillStyle = 'rgba(8,16,30,0.55)'; g.beginPath(); g.roundRect(20, 28, 280, 104, 52); g.fill(); g.lineWidth = 6; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 24; g.stroke();
    g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = blink ? '#ffffff' : col; g.fillText(String(v), 160, 84); g.shadowBlur = 40; g.fillText(String(v), 160, 84);
    g.shadowBlur = 0; g.fillStyle = col; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.35; g.fillRect(40 + i * 90, 138, 60, 4); } g.globalAlpha = 1; s.tex.needsUpdate = true; };
  const counterOn = (s, c, v, t, mode = null, dy = 2.9) => { const m = mode || (v <= 1 ? 'red' : v < 50 ? 'gold' : 'cyan'); s.visible = true; s.position.copy(wpos(c.head, [0, dy, 0])); s.position.y += Math.sin(t * 2 + s.id) * 0.08; drawCounter(s, v, m, t); const k = c.root.scale.x; s.scale.set(3.2 * k, 1.6 * k, 1); };
  const hC = mkCounter(), nC = mkCounter(), gC = mkCounter(), sC = mkCounter();
  const sparks = L.burst(30, '#ff3a4a', 0.15, 4, 4, 6, 0.6, true);
  const greenUp = L.burst(30, '#5aff9a', 0.15, 3, 6, -2, 1.0, true);

  // ================================================================= MARKET STREET SET
  const stall = (x, z, rot, col, goods) => { const g = new THREE.Group(); g.position.set(...H(x, z, 0)); g.rotation.y = rot; scene.add(g);
    const woodM = PM('#9a6a3a', { roughness: 0.7, clearcoat: 0 }); for (const [px, pz] of [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]]) mesh(new THREE.CylinderGeometry(0.14, 0.16, 6, 10), woodM, px, 3, pz, g);
    mesh(rb(5.8, 1.4, 3.2, 0.15), woodM, 0, 1.6, 0, g); mesh(rb(6.0, 0.18, 3.4, 0.08), PM('#c8955a', { roughness: 0.6 }), 0, 2.35, 0, g);
    const can = new THREE.Group(); can.position.set(0, 6, 0.3); can.rotation.x = 0.28; g.add(can); for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(0.75, 0.08, 4.0), PM(i % 2 ? '#ffffff' : col, { roughness: 0.7, clearcoat: 0, sheen: 0.4 }), -2.62 + i * 0.75, 0, 0, can);
    for (let i = 0; i < 8; i++) { const sc = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.08, 16, 1, false, 0, Math.PI), PM(i % 2 ? '#ffffff' : col, { roughness: 0.7, clearcoat: 0 }), -2.62 + i * 0.75, -0.05, 2.0, can); sc.rotation.z = Math.PI / 2; sc.rotation.y = Math.PI / 2; }
    goods(g); return g; };
  const fruitBox = (g, x, z, col, n = 9) => { mesh(rb(1.6, 0.5, 1.2, 0.08), PM('#c8955a', { clearcoat: 0, roughness: 0.8 }), x, 2.65, z, g); const r = rand(Math.floor(x * 10 + z * 7 + 50)); for (let i = 0; i < n; i++) mesh(new THREE.SphereGeometry(0.22, 12, 10), PM(col, { roughness: 0.3, clearcoat: 0.8 }), x + (r() - 0.5) * 1.2, 2.98 + r() * 0.12, z + (r() - 0.5) * 0.8, g); };
  stall(-13, 2, Math.PI / 2, '#e63946', g => { fruitBox(g, -1.8, 0, '#ff3a3a'); fruitBox(g, 0, 0, '#ffb020'); fruitBox(g, 1.8, 0, '#7dcf3a'); });
  stall(-13, 12, Math.PI / 2, '#2a9df4', g => { for (let i = 0; i < 5; i++) { const b = mesh(new THREE.TorusGeometry(0.35, 0.16, 10, 20), PM('#e0a050', { roughness: 0.5 }), -2 + i, 2.75, 0, g); b.rotation.x = Math.PI / 2; } });
  const SOUP = H(13, 6, 0);
  stall(13, 6, -Math.PI / 2, '#2ecc71', g => { mesh(new THREE.CylinderGeometry(0.95, 0.75, 1.1, 24, 1, true), PM('#2b2b30', { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }), 0, 3.0, 0, g); mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.05, 24), PM('#d8902a', { roughness: 0.2, clearcoat: 1 }), 0, 3.4, 0, g); for (const x of [-1.8, 1.8]) mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.3, 16), PM('#ffffff'), x, 2.6, 0.4, g); });
  stall(13, 18, -Math.PI / 2, '#c77dff', g => { for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.4, 14, 10), PM(['#ff70a6', '#ffd23f', '#7ad7ff', '#9dff9a'][i], { roughness: 0.3 }), -1.6 + i * 1.05, 2.85, 0, g); });
  const steam = L.burst(20, '#ffffff', 0.35, 0.8, 3, -1, 1.6);
  { const g = new THREE.Group(); scene.add(g); for (const z of [0, 10, 20]) L.stringLights(g, H(-10.5, z, 7.5), H(10.5, z + 4, 7.5), 16, 1.0, true); L.bunting(g, H(-10.5, -6, 8.5), H(10.5, -6, 8.5), 16, 0.9); }
  const poster = new THREE.Group(); poster.position.set(...H(-3, -10, 0)); scene.add(poster); mesh(new THREE.CylinderGeometry(0.15, 0.15, 7, 10), PM('#3a3a44', { metalness: 0.6 }), -2.4, 3.5, 0, poster); mesh(new THREE.CylinderGeometry(0.15, 0.15, 7, 10), PM('#3a3a44', { metalness: 0.6 }), 2.4, 3.5, 0, poster);
  { const b = L.board(5.6, 3.6, (c, w, h) => { c.fillStyle = '#1a3a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(20, 20, w - 40, h - 40); c.fillStyle = '#c0392b'; c.fillRect(20, 20, w - 40, 110); c.fillStyle = '#ffffff'; c.font = '700 90px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VOTE GARY', w / 2, 78); c.fillStyle = '#1a3a8a'; c.font = '700 150px Fredoka'; c.fillText('0', w / 2, h * 0.55); c.fillStyle = '#1b1b1b'; c.font = '700 64px Fredoka'; c.fillText('LIES LEFT', w / 2, h * 0.82); }, 1024); poster.add(b); b.position.set(0, 5.2, 0.1); keep.push(b); }
  poster.visible = false;

  // ================================================================= THE UGLIEST HAT (detailed)
  const hat = new THREE.Group(); grandma.head.add(hat); hat.position.set(0, 1.35, 0);
  { mesh(new THREE.CylinderGeometry(2.3, 2.4, 0.18, 40), PM('#8a2a9a', { roughness: 0.6 }), 0, 0, 0, hat); mesh(new THREE.TorusGeometry(2.3, 0.12, 8, 40), PM('#ffd23f', { metalness: 0.6 }), 0, 0.05, 0, hat).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.4, 32), PM('#3ad07a', { roughness: 0.5 }), 0, 0.78, 0, hat); mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.3, 32), PM('#ff4d9a', { roughness: 0.5 }), 0, 0.3, 0, hat);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.12, 8, 6), PM('#ffffff'), Math.cos(a) * 1.22, 0.95, Math.sin(a) * 1.22, hat); }
    mesh(new THREE.ConeGeometry(0.9, 1.6, 28), PM('#ff9f1c', { roughness: 0.4 }), 0, 2.2, 0, hat);
    const ban = mesh(new THREE.TorusGeometry(0.8, 0.2, 12, 24, 2.2), PM('#ffe14d', { roughness: 0.4 }), 0.9, 1.7, 0.5, hat); ban.rotation.set(0.3, 0.6, 2.4);
    for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.2, 12, 10), PM('#6a2a9a', { roughness: 0.2, clearcoat: 1 }), -0.9 + (i % 3) * 0.28, 1.6 - Math.floor(i / 3) * 0.28, 0.9 + (i % 2) * 0.1, hat);
    for (const [x, z] of [[0.3, 1.25], [0.6, 1.1]]) { mesh(new THREE.SphereGeometry(0.17, 12, 10), PM('#d8102a', { roughness: 0.1, clearcoat: 1 }), x, 0.6, z, hat); }
    for (let i = 0; i < 5; i++) { const f = mesh(new THREE.ConeGeometry(0.22, 3.2, 8), PM(['#2ad0d0', '#ff4d6d', '#ffd23f', '#7a3aff', '#3ad07a'][i], { roughness: 0.6 }), -0.6 + i * 0.3, 3.4, -0.4, hat); f.scale.set(1, 1, 0.25); f.rotation.set(-0.3, 0, -0.5 + i * 0.25); }
    const nest = mesh(new THREE.TorusGeometry(0.45, 0.2, 8, 16), PM('#8a5a2b', { roughness: 0.9, clearcoat: 0 }), 0, 3.0, 0, hat); nest.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.3, 12, 10), PM('#4aa3ff'), 0, 3.2, 0, hat); mesh(new THREE.ConeGeometry(0.08, 0.2, 6), PM('#ffb703'), 0, 3.22, 0.32, hat).rotation.x = Math.PI / 2; for (const x of [-0.1, 0.1]) mesh(new THREE.SphereGeometry(0.05, 6, 6), PM('#1b1b1b'), x, 3.32, 0.26, hat); }
  hat.visible = false;
  // sandwich + soup ladle
  const sandwich = prop(new THREE.Group()); scene.add(sandwich); { const bread = PM('#e8b86a', { roughness: 0.7, clearcoat: 0 }); mesh(rb(1.6, 0.25, 1.6, 0.1), bread, 0, 0, 0, sandwich); mesh(rb(1.66, 0.12, 1.66, 0.05), PM('#7dcf5a'), 0, 0.17, 0, sandwich); mesh(rb(1.5, 0.12, 1.5, 0.05), PM('#ff6a5a'), 0, 0.28, 0, sandwich); mesh(rb(1.6, 0.25, 1.6, 0.1), bread, 0, 0.45, 0, sandwich); }
  const bowl = prop(new THREE.Group()); scene.add(bowl); mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), PM('#ffffff', { side: THREE.DoubleSide }), 0, 0.5, 0, bowl); mesh(new THREE.CircleGeometry(0.46, 16), PM('#7a8a3a'), 0, 0.45, 0, bowl).rotation.x = -Math.PI / 2;
  const scratch = prop(mesh(new THREE.BoxGeometry(0.06, 0.08, 3), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 0, 0)); scene.add(scratch);
  // classroom flashback (x=600, z=-600)
  const CR = [600, 0, -600]; L.interior(CR[0], CR[2], 20, 16, 8, { doors: false, windows: true, lamps: [[0, 0], [-5, 0]] });
  { const g = new THREE.Group(); g.position.set(CR[0], 0, CR[2]); scene.add(g); const cb = L.board(9, 3.5, (c, w, h) => { c.fillStyle = '#2a4a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5a2b'; c.lineWidth = 30; c.strokeRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '700 150px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOMEWORK DUE', w / 2, h * 0.4); c.font = '700 110px Fredoka'; c.fillStyle = '#ffd23f'; c.fillText('TODAY!!', w / 2, h * 0.72); }, 1024); g.add(cb); cb.position.set(0, 4.6, -7.8); keep.push(cb); mesh(rb(4, 2.6, 2, 0.15), PM('#8a5a2b'), 3.5, 1.3, -4, g); }
  const teacher = V2.makeChar2({ skin: '#e0ac69', shirt: '#2a9d8f', pants: '#3d405b', hair: 'long', hairColor: '#3a2010', shoes: '#3a3a44', sole: '#1b1b1b', face: 'smile' }); prop(teacher.root);

  // people
  const folk = [...crowd, ...K.extras(6, 5, 'smile')];
  const fC = folk.map(() => mkCounter());
  const fV = folk.map((_, i) => [214, 87, 1203, 9, 455, 31, 760, 128, 64, 2041, 18, 333, 97, 512][i % 14]);
  const spot = (i) => H(-8 + (i % 5) * 4 + (Math.floor(i / 5) % 2) * 2, 2 + Math.floor(i / 5) * 6);
  const street = (t, face = 'smile', stare = false, c0 = 0) => folk.forEach((c, i) => { if (i < c0) return; const p = spot(i); pose(c, { pos: p, rot: stare ? Math.atan2(HERO[0] - p[0], HERO[2] - p[2]) : Math.sin(i * 2) * 1.2, face, walk: stare ? 0 : 0.6, t: t + i }); if (!stare) { c.root.position.x += Math.sin(t * 0.4 + i) * 1.2; } counterOn(fC[i], c, fV[i], t); });
  const HERO = H(2, 16);
  const heroAt = (t, v, face = 'smile', rot = 0.2) => { pose(hero, { pos: HERO, rot, face }); counterOn(hC, hero, v, t); };
  const nanAt = (t, face = 'smile', hatOn = true, v = 3000) => { pose(grandma, { pos: H(2, 10), rot: 0, face }); hat.visible = hatOn; counterOn(nC, grandma, v, t, null, hatOn ? 7.2 : 2.9); };
  const heartbeat = (ctx, lt, W, H) => { const b = Math.pow(Math.max(0, Math.sin(lt * 7)), 8); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(120,0,20,${0.25 + b * 0.35})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  const mk = (light) => (o) => ({ light, center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  const mkt = mk('market'), tns = mk('tense');
  const headPush = (c, d0, d1, dy = 1.2, dx = 0, fov = 46) => (u) => { const e = wpos(c.head, [0, 0, 0]); const yaw = c.root.rotation.y; const d = mix(d0, d1, ease(u)); return { p: [e.x + Math.sin(yaw) * d + dx, e.y + dy, e.z + Math.cos(yaw) * d], l: [e.x, e.y + dy * 0.8, e.z], fov }; };

  // ================================================================= shots
  // L0 hook
  S(0, mkt({ set(lt, u, t) { street(t); heroAt(t, 1); K.T(hero, t, 'worried', 'point', 1); hero.armR.rotation.x = -2.8; }, cam: headPush(hero, 9, 7, 1.4, 0.4, 48) }));
  S(tw(0, 10), tns({ set(lt, u, t) { heroAt(t, 1, 'shock'); K.T(hero, t, 'shock', 'idle', 1); }, cam: u => { const p = hC.position; return { p: [p.x + 0.5, p.y - 0.4, p.z + mix(7, 4.5, ease(u))], l: [p.x, p.y - 0.6, p.z], fov: 44 }; }, overlay: K.all(heartbeat, (ctx, lt, W, H, SC) => pop('ONE.', 0.5, 0.8, -0.04, 1.1, '#ff3a4a')(ctx, lt - 0.4, W, H, SC)) }));
  // L1 zero?
  S(tw(1), tns({ set(lt, u, t) { street(t, 'serious'); }, cam: u => ({ p: H(mix(-4, 4, u), 22, 9), l: H(0, 6, 6), fov: 56 }), overlay: K.all(K.vignette('rgba(10,0,20,0.55)'), pop('0 = ???', 0.5, 0.2, -0.06, 1.0, '#ff3a4a')) }));
  // L2 grandma 3000, gary 12
  S(tw(2), mkt({ set(lt, u, t) { nanAt(t, 'smile', false, 3000); V2.talker(grandma, t, 0, 'happy', 'wave', 4); }, cam: headPush(grandma, 8, 6.5, 1.6, 0.6, 48) }));
  S(tw(2, 4), mkt({ set(lt, u, t) { pose(gary, { pos: H(-4, 12), rot: 0.4, face: 'smug' }); V2.talker(gary, t, 0, 'smug', 'shrug', 3); counterOn(gC, gary, 12, t); }, cam: headPush(gary, 8, 6.5, 1.6, -0.6, 48) }));
  // L3 lies left
  S(tw(3), mkt({ set(lt, u, t) { street(t); }, cam: u => ({ p: H(0, 24, mix(8, 12, u)), l: H(0, 6, 7), fov: 54 }), overlay: K.card(['THE NUMBER =', 'LIES YOU HAVE LEFT'], '#ffffff', '#1b1b1b', 0.24, 700) }));
  // L4-5 tell one, it drops: "I love your soup!"
  const soupGuy = folk[2], cook = folk[3];
  const soupScene = (t, lt, said) => { pose(cook, { pos: [SOUP[0] - 2.6, 0.1, SOUP[2]], rot: -Math.PI / 2, face: 'smile' }); counterOn(fC[3], cook, fV[3], t); pose(soupGuy, { pos: [SOUP[0] - 6, 0.1, SOUP[2] + 0.3], rot: Math.PI / 2, face: said ? 'grin' : 'tired' }); soupGuy.armR.rotation.x = -1.4; bowl.visible = true; bowl.position.copy(wpos(soupGuy.armR, [0, -2.2, 0.4])); steam.update(t % 1.6, [SOUP[0], 3.5, SOUP[2]]); };
  S(tw(4), mkt({ set(lt, u, t) { soupScene(t, lt, false); counterOn(fC[2], soupGuy, 47, t); V2.talker(soupGuy, t, 0, 'worried', 'idle', 2); }, cam: () => ({ p: [SOUP[0] - 4, 5, SOUP[2] + 8], l: [SOUP[0] - 4, 4, SOUP[2]], fov: 50 }), overlay: pop('WATCH', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(5), mkt({ set(lt, u, t) { soupScene(t, lt, true); V2.talker(soupGuy, t, mouthAt(t), 'happy', 'idle', 2); const drop = lt > 0.55; counterOn(fC[2], soupGuy, drop ? 46 : 47, t, drop ? 'red' : 'gold'); if (drop) sparks.update(lt - 0.55, fC[2].position.toArray()); }, cam: () => { const p = wpos(soupGuy.head, [0, 1.4, 0]); return { p: [p.x + 1.5, p.y, p.z + 6], l: [p.x, p.y + 0.2, p.z], fov: 46 }; }, shake: 0.03, overlay: (ctx, lt, W, H, SC) => pop('-1', 0.68, 0.28, 0.1, 1.1, '#ff3a4a')(ctx, lt - 0.55, W, H, SC) }));
  // L6 used mine up young: dog ate my homework x600
  const kidMax = (t, v) => { pose(hero, { pos: [CR[0] - 1, 0.1, CR[2] - 1], rot: Math.PI + 0.3, face: 'grin' }); hero.root.scale.setScalar(0.6); counterOn(hC, hero, v, t, null, 2.6); pose(teacher, { pos: [CR[0] + 1.5, 0.1, CR[2] - 4.5], rot: -0.4, face: 'serious' }); };
  S(tw(6), mk('warmK')({ center: CR, span: 20, fog: [40, 200], set(lt, u, t) { kidMax(t, 1200); K.T(hero, t, 'happy', 'shrug', 3); }, cam: u => ({ p: [CR[0] - 4, 3.5, CR[2] + 5], l: [CR[0], 2.6, CR[2] - 2.5], fov: 52 }), overlay: K.all((ctx, lt, W, H) => { ctx.fillStyle = 'rgba(255,200,120,0.18)'; ctx.fillRect(0, 0, W, H); }, pop('AGE 7', 0.5, 0.2, -0.06, 0.95, '#ffd23f')) }));
  S(tw(6, 5), mk('warmK')({ center: CR, span: 20, fog: [40, 200], set(lt, u, t) { kidMax(t, 1199); K.T(hero, t, 'happy', 'explain', 3); V2.talker(teacher, t, 0, 'serious', 'idle', 5); }, cam: () => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x - 1, e.y + 0.3, e.z - 3.6], l: [e.x, e.y + 0.6, e.z], fov: 46 }; }, overlay: pop('THE DOG ATE IT', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  S(tw(6, 14), mk('warmK')({ center: CR, span: 20, fog: [40, 200], set(lt, u, t) { const v = Math.max(1, Math.round(1199 - clamp(lt / 1.3) * 600)); kidMax(t, v); }, cam: u => { const p = hC.position; return { p: [p.x + 0.4, p.y - 0.3, p.z - 4.2], l: [p.x, p.y - 0.4, p.z], fov: 44 }; }, overlay: (ctx, lt, W, H, SC) => pop(`x${Math.round(clamp(lt / 1.3) * 600)}`, 0.5, 0.8, -0.06, 1.1, '#ff3a4a')(ctx, 0.5, W, H, SC) }));
  // L7 stopped talking completely
  S(tw(7), mkt({ set(lt, u, t) { street(t); heroAt(t, 1, 'tired'); V2.talker(hero, t, 0, 'serious', 'hush', 4); }, cam: headPush(hero, 6.5, 5, 0.6, 0.3, 46), overlay: (ctx, lt, W, H, SC) => pop('MUTE', 0.5, 0.2, -0.06, 1.0, '#ffffff')(ctx, lt - 0.4, W, H, SC) }));
  // L8 Grandma walked up wearing the ugliest hat
  S(tw(8), mkt({ set(lt, u, t) { street(t); const z = mix(-2, 10, clamp(lt / 1.6)); pose(grandma, { pos: H(2, z), rot: 0, face: 'grin', walk: lt < 1.6 ? 0.9 : 0, t }); hat.visible = true; counterOn(nC, grandma, 3000, t, null, 7.2); }, cam: u => ({ p: H(5, 22, 3), l: H(2, mix(0, 9, u), mix(6, 7, u)), fov: 52 }) }));
  S(tw(8, 5), mkt({ set(lt, u, t) { nanAt(t, 'grin'); }, cam: u => { const e = wpos(grandma.head, [0, 2.8, 0]); return { p: [e.x + Math.sin(t * 0.8) * 2.5, e.y + 0.8, e.z + mix(9, 7, u)], l: [e.x, e.y, e.z], fov: 44 }; }, overlay: pop('THE UGLIEST HAT', 0.5, 0.82, -0.04, 0.75, '#ff70a6') }));
  // L9 do you like my hat?
  S(tw(9), tns({ set(lt, u, t) { nanAt(t, 'grin'); V2.talker(grandma, t, mouthAt(t), 'happy', 'explain', 4); heroAt(t, 1, 'tired', Math.PI); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x - 1.2, e.y + 0.5, e.z + 6.5], l: [e.x, e.y + 1.2, e.z], fov: 48 }; }, overlay: (ctx, lt, W, H, SC) => pop('DO YOU LIKE MY HAT?', 0.5, 0.2, -0.04, 0.65, '#ffffff')(ctx, lt - (tw(9, 4) - tw(9)), W, H, SC) }));
  // L10 one lie left. one.
  S(tw(10), tns({ set(lt, u, t) { heroAt(t, 1, 'shock', Math.PI); }, cam: u => { const p = hC.position; return { p: [p.x + 0.4, p.y, p.z - mix(5, 3.2, ease(u))], l: [p.x, p.y - 0.3, p.z], fov: 44 }; }, overlay: K.all(heartbeat, pop('1 LIE LEFT', 0.5, 0.8, -0.04, 0.95, '#ff3a4a')) }));
  // L11 whole street went quiet, everyone staring
  S(tw(11), tns({ set(lt, u, t) { street(t, 'shock', true); heroAt(t, 1, 'tired', Math.PI); nanAt(t, 'grin'); }, cam: u => ({ p: H(mix(-8, 8, u), 34, 12), l: H(2, 12, 4), fov: 56 }), overlay: K.vignette('rgba(10,0,20,0.6)') }));
  S(tw(11, 5), tns({ set(lt, u, t) { street(t, 'shock', true); heroAt(t, 1, 'tired', Math.PI); }, cam: u => ({ p: H(-6, 4, 5), l: H(2, 16, 6), fov: mix(50, 38, ease(u)) }), overlay: K.all(heartbeat, pop('...', 0.5, 0.2, 0, 1.2, '#ffffff')) }));
  // L12 deep breath; "Grandma, that hat is terrible."
  S(tw(12), tns({ set(lt, u, t) { heroAt(t, 1, 'serious', Math.PI); V2.talker(hero, t, 0, 'serious', 'idle', 6); hero.body.scale.setScalar(1 + Math.sin(clamp(lt / 1.2) * Math.PI) * 0.05); }, cam: headPush(hero, 4.6, 3.6, 0.3, 0, 44), overlay: heartbeat }));
  S(tw(12, 8), tns({ set(lt, u, t) { heroAt(t, 1, 'open', Math.PI); K.T(hero, t, 'serious', 'point', 6); nanAt(t, 'smile'); }, cam: () => ({ p: H(-5, 13, 5.5), l: H(1.5, 13, 5.5), fov: 50 }), overlay: (ctx, lt, W, H, SC) => pop('TERRIBLE.', 0.5, 0.2, -0.04, 1.1, '#ff4d6d')(ctx, lt - (tw(12, 12) - tw(12, 8)), W, H, SC) }));
  // L13 silence
  S(tw(13), tns({ set(lt, u, t) { street(t, 'shock', true); heroAt(t, 1, 'tired', Math.PI); nanAt(t, 'smile'); }, cam: u => ({ p: H(2, 34, 22), l: H(2, 12, 2), fov: 50 }), overlay: K.vignette('rgba(0,0,0,0.6)') }));
  // L14 grandma laughed: finally! somebody honest!
  S(tw(14), mkt({ set(lt, u, t) { nanAt(t, 'grin'); V2.talker(grandma, t, 0.5 + Math.abs(Math.sin(t * 12)) * 0.5, 'happy', 'both', 4); grandma.body.rotation.x = -0.2 + Math.sin(t * 20) * 0.05; }, cam: headPush(grandma, 7, 6, 1.2, 0, 46), overlay: pop('HA HA HA', 0.5, 0.2, -0.06, 1.0, '#ffd23f') }));
  S(tw(14, 3), mkt({ set(lt, u, t) { nanAt(t, 'grin'); V2.talker(grandma, t, mouthAt(t), 'happy', 'both', 4); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); return { p: [e.x + 1.5, e.y + 0.6, e.z + 6], l: [e.x, e.y + 1.0, e.z], fov: 46 }; }, overlay: pop('SOMEBODY HONEST!', 0.5, 0.2, 0.06, 0.75, '#7dff7a') }));
  // L15 my number went up: two, three, four
  const upShot = (v) => mkt({ set(lt, u, t) { heroAt(t, v, 'grin', Math.PI); greenUp.update(lt % 1.0, hC.position.toArray()); drawCounter(hC, v, 'green', t); }, cam: u => { const p = hC.position; return { p: [p.x + [0, 0.8, -0.8, 0][v - 1], p.y + 0.2, p.z - [5, 4.2, 3.6, 3.2][v - 1]], l: [p.x, p.y - 0.2, p.z], fov: 44 }; }, overlay: K.all(K.flash(0, 0.15, '120,255,160'), pop(`+1`, 0.7, 0.3, 0.1, 1.0, '#5aff9a')) });
  S(tw(15), mkt({ set(lt, u, t) { heroAt(t, 1, 'shock', Math.PI); street(t, 'shock', true); }, cam: u => ({ p: H(0, 4, 8), l: H(2, 16, 9), fov: 52 }) }));
  S(tw(15, 5), upShot(2)); S(tw(15, 6), upShot(3)); S(tw(15, 7), upShot(4));
  // L16 truth gives you lies back
  S(tw(16), mkt({ set(lt, u, t) { street(t, 'grin', true); heroAt(t, 4, 'grin', Math.PI); drawCounter(hC, 4, 'green', t); nanAt(t, 'grin'); }, cam: orbit([HERO[0], 4, HERO[2] - 3], 14, 7, -1.9, -1.2, 54, 5), overlay: K.card(['TRUTH = +1 LIE'], '#ffffff', '#1b1b1b', 0.22, 560) }));
  // L17 Gary's number hit zero
  S(tw(17), tns({ set(lt, u, t) { pose(gary, { pos: H(-4, 12), rot: 0.4, face: 'shock' }); const v = Math.max(0, 12 - Math.floor(clamp(lt / 1.4) * 12)); counterOn(gC, gary, v, t, v === 0 ? 'red' : null); }, cam: headPush(gary, 7, 5, 1.6, 0, 46), overlay: heartbeat }));
  // L18 ding
  S(tw(18), mkt({ set(lt, u, t) { pose(gary, { pos: H(-4, 12), rot: 0.4, face: 'shock' }); counterOn(gC, gary, 0, t, 'gold'); gary.root.rotation.z = Math.sin(t * 40) * 0.02; }, cam: u => { const p = gC.position; return { p: [p.x + 0.3, p.y, p.z + 4], l: [p.x, p.y - 0.4, p.z], fov: 44 }; }, overlay: K.all(K.flash(0, 0.3, '255,230,120'), pop('DING', 0.5, 0.8, -0.06, 1.2, '#ffd23f')) }));
  // L19 confessions
  const conf = (k, txt, col) => mkt({ set(lt, u, t) { pose(gary, { pos: H(-4, 12), rot: 0.4, face: 'open' }); V2.talker(gary, t, mouthAt(t), 'shock', ['flash', 'both', 'shrug'][k], 3); counterOn(gC, gary, 0, t, 'gold'); if (k === 0) { sandwich.visible = true; sandwich.position.copy(wpos(gary.armR, [0, -2.3, 0.5])); gary.armR.rotation.x = -1.5; } }, cam: headPush(gary, [5, 4.4, 3.8][k], [4.6, 4, 3.4][k], 0.4, [0.8, -0.8, 0][k], 46), overlay: pop(txt, 0.5, 0.2, [-0.06, 0.06, -0.04][k], 0.85, col) });
  S(tw(19), conf(0, 'I ATE YOUR SANDWICH', '#ffd23f'));
  S(tw(19, 4), mkt({ set(lt, u, t) { const c = cars && cars[0]; if (c) { scratch.visible = true; scratch.position.set(c.position.x + 1.25, 1.6, c.position.z); } }, cam: () => { const c = cars && cars[0] ? cars[0].position : new THREE.Vector3(4.5, 0, 30); return { p: [c.x + 6, 3, c.z + 3], l: [c.x, 1.5, c.z], fov: 48 }; }, overlay: pop('SCRATCHED YOUR CAR', 0.5, 0.2, 0.06, 0.8, '#ff4d6d') }));
  S(tw(19, 8), conf(2, "I'M ACTUALLY 40", '#c77dff'));
  // L20 at zero, can never lie again
  S(tw(20), mkt({ set(lt, u, t) { street(t, 'shock', false); pose(gary, { pos: H(-4, 12), rot: 0.4, face: 'tired' }); counterOn(gC, gary, 0, t, 'gold'); }, cam: u => ({ p: H(-4, 26, 8), l: H(-4, 12, 6), fov: mix(54, 44, u) }), overlay: K.card(['ZERO =', 'NO MORE LIES. EVER.'], '#ffffff', '#1b1b1b', 0.22, 660) }));
  // L21 most trusted man; running for mayor
  S(tw(21), mkt({ set(lt, u, t) { street(t, 'grin', false); pose(gary, { pos: H(-4, 10), rot: 0, face: 'grin', cheer: true, t }); counterOn(gC, gary, 0, t, 'gold'); }, cam: u => ({ p: H(-4, 24, 5), l: H(-4, 10, 5), fov: 54 }), overlay: pop('MOST TRUSTED', 0.5, 0.2, -0.06, 0.9, '#7dff7a') }));
  S(tw(21, 8), mkt({ set(lt, u, t) { poster.visible = true; pose(gary, { pos: H(-3, -6), rot: 0, face: 'grin' }); V2.talker(gary, t, mouthAt(t), 'happy', 'wave', 3); counterOn(gC, gary, 0, t, 'gold'); }, cam: u => ({ p: H(mix(-1, 0, u), 6, 5), l: H(-3, -9, 5), fov: 54 }), overlay: pop('GARY FOR MAYOR', 0.5, 0.2, 0.06, 0.85, '#2a6fdb') }));
  // L22 CTA
  S(tw(22), mkt({ set(lt, u, t) { street(t); heroAt(t, 4, 'smile', 0.2); drawCounter(hC, 4, 'green', t); K.T(hero, t, 'happy', 'point', 7); if (lt > tw(22, 5) - tw(22)) { nanAt(t, 'grin'); grandma.root.position.x += 3.5; grandma.root.position.z = HERO[2] - 1; grandma.root.rotation.y = 0.3; } }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 2.2, e.y - 0.2, e.z + 10 - u], l: [e.x + 1.4, e.y + 0.8, e.z], fov: 54 }; }, overlay: K.all(K.follow(0.05), (ctx, lt, W, H, SC) => K.card(['Be honest:', "do you like", "Grandma's hat?"], '#ffffff', '#1b1b1b', 0.2, 600)(ctx, Math.min(1.5, lt - (tw(22, 5) - tw(22))), W, H, SC)) }));

  return K.finalize(['number', 'head', 'one', 'zero', 'grandma', 'thousand', 'gary', 'twelve', 'lies', 'drops', 'soup', 'dog', 'homework', 'hundred', 'stopped', 'ugliest', 'hat', 'hat?', 'one.', 'quiet', 'staring', 'terrible', 'silence', 'laughed', 'honest', 'two', 'three', 'four', 'truth', 'ding', 'sandwich', 'car', 'forty', 'never', 'trusted', 'mayor', 'follow'], () => { keep.forEach(o => (o.visible = true)); hat.visible = false; poster.visible = false; [gary, hero, grandma, teacher, ...folk].forEach(c => { c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; c.body.scale.setScalar(1); }); });
}
