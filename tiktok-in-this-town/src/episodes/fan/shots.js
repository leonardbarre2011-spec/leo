// Episode: "the wind comes from one giant fan on the hill" — Gary uses the DO NOT TOUCH setting. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.windy = { top: '#3a78c8', bot: '#d4ecff', sun: '#fff4dc', sunI: 2.6, hs: '#dcecff', hg: '#7c9f5a', hI: 1.2, fog: '#cfe4f8', elev: 0.9, az: 0.5, night: false, exp: 1.06 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  // ================================================================= THE FAN ON THE HILL (x = 1200)
  const FH = [1200, 0, 0];
  { const g = new THREE.Group(); g.position.set(...FH); scene.add(g); const gr = mesh(new THREE.CircleGeometry(300, 48), M('#79c25a', { roughness: 1 }), 0, 0, 0, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; const hill = mesh(new THREE.SphereGeometry(40, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M('#6fbf5a', { roughness: 1 }), 0, -28, 0, g); hill.scale.y = 0.9; }
  const HT = 8; // hilltop height (approx)
  const fan = new THREE.Group(); fan.position.set(FH[0], HT, FH[2]); fan.rotation.y = -Math.PI / 2; scene.add(fan);
  mesh(new THREE.CylinderGeometry(3, 4, 1.2, 24), M('#2b2f3a'), 0, 0.6, 0, fan); mesh(new THREE.CylinderGeometry(0.9, 1.1, 14, 16), M('#c9ced6', { metalness: 0.5, roughness: 0.3 }), 0, 7, 0, fan);
  const head = new THREE.Group(); head.position.set(0, 16, 0); fan.add(head); mesh(new THREE.CylinderGeometry(2.4, 2.6, 4, 20), M('#e8e8ee'), 0, 0, -2.4, head).rotation.x = Math.PI / 2;
  const cage = mesh(new THREE.TorusGeometry(11, 0.35, 10, 64), M('#c9ced6', { metalness: 0.6 }), 0, 0, 0.6, head); for (let i = 0; i < 16; i++) { const s = mesh(new THREE.BoxGeometry(0.12, 22, 0.12), M('#c9ced6'), 0, 0, 1.2, head); s.rotation.z = i / 16 * Math.PI; }
  const rotor = new THREE.Group(); rotor.position.z = 0.2; head.add(rotor); mesh(new THREE.SphereGeometry(1.6, 16, 12), M('#4cc9f0'), 0, 0, 0.4, rotor); for (let i = 0; i < 4; i++) { const b = mesh(rb(3.2, 9.5, 0.3, 0.4), M('#4cc9f0', { roughness: 0.3 }), 0, 5.6, 0, new THREE.Group()); const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(b.parent); b.parent.rotation.y = 0.35; rotor.add(p); }
  // control panel
  const panel = new THREE.Group(); panel.position.set(FH[0] - 6, HT, FH[2] + 6); panel.rotation.y = 0.6; scene.add(panel);
  mesh(rb(5, 3.6, 1.2, 0.2), M('#2b2f3a'), 0, 3.2, 0, panel); mesh(new THREE.BoxGeometry(0.5, 1.6, 0.5), M('#2b2f3a'), 0, 0.8, 0, panel);
  const btns = [['BREEZE', '#7dd87d'], ['WINDY', '#ffd166'], ['DO NOT\nTOUCH', '#e10600']].map(([l, c], i) => { const b = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.4, 20), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 }), -1.6 + i * 1.6, 3.4, 0.7, panel); b.rotation.x = Math.PI / 2; return b; });
  const lab = L.board(5, 0.9, (c, w, h) => { c.fillStyle = '#2b2f3a'; c.fillRect(0, 0, w, h); c.font = '700 42px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; [['BREEZE', '#7dd87d'], ['WINDY', '#ffd166'], ['DO NOT TOUCH', '#ff4d4d']].forEach(([t, col], i) => { c.fillStyle = col; c.fillText(t, w * (0.18 + i * 0.32), h / 2 + 2); }); }); panel.add(lab); lab.position.set(0, 2.2, 0.66); keep.push(lab);
  const hazard = canvasTex(64, 64, (g) => { for (let i = -2; i < 4; i++) { g.fillStyle = i % 2 ? '#1b1b1b' : '#ffd166'; g.beginPath(); g.moveTo(i * 22, 0); g.lineTo(i * 22 + 22, 0); g.lineTo(i * 22 - 42, 64); g.lineTo(i * 22 - 64, 64); g.fill(); } });
  mesh(new THREE.RingGeometry(0.65, 0.95, 24), new THREE.MeshBasicMaterial({ map: hazard }), 1.6, 3.4, 0.62, panel);
  const lock = prop(new THREE.Group()); scene.add(lock); mesh(rb(1.2, 1.0, 0.5, 0.1), M('#e8c547', { metalness: 0.7 }), 0, 0, 0, lock); const shackle = mesh(new THREE.TorusGeometry(0.4, 0.1, 8, 16, Math.PI), M('#c0c0c0', { metalness: 0.8 }), 0, 0.5, 0, lock);
  const btnPos = (i) => panel.localToWorld(new THREE.Vector3(-1.6 + i * 1.6, 3.4, 0.9));
  const pressCam = (i) => () => { panel.updateMatrixWorld(true); const w = btnPos(i); const f = new THREE.Vector3(Math.sin(0.6), 0, Math.cos(0.6)); return { p: [w.x + f.x * 3.2 + 0.4, w.y + 1.2, w.z + f.z * 3.2], l: [w.x, w.y, w.z], fov: 42 }; };
  const atPanel = (c, t, face = 'grin') => { const p = panel.localToWorld(new THREE.Vector3(0.4, 0, 3.2)); pose(c, { pos: [p.x, HT + 0.1, p.z], rot: 0.6 + Math.PI, face }); };
  // power cord + plug
  const SOCK = [FH[0] + 2, HT - 1.2, FH[2] + 26];
  { const pts = [new THREE.Vector3(FH[0], HT + 0.4, FH[2]), new THREE.Vector3(FH[0] + 4, HT - 0.2, FH[2] + 10), new THREE.Vector3(FH[0], HT - 0.8, FH[2] + 18), new THREE.Vector3(SOCK[0], SOCK[1] + 0.8, SOCK[2] - 0.8)]; const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.35, 8, false), M('#1b1b1b')); scene.add(c); const post = mesh(rb(2.2, 3, 1.2, 0.2), M('#e8e8ee'), SOCK[0], SOCK[1] + 1.5, SOCK[2]); scene.add(post); }
  const plug = new THREE.Group(); scene.add(plug); mesh(rb(1.2, 1.2, 1.6, 0.2), M('#1b1b1b'), 0, 0, 0, plug); for (const x of [-0.3, 0.3]) mesh(new THREE.BoxGeometry(0.12, 0.4, 0.6), M('#e8c547', { metalness: 0.8 }), x, 0, 1.0, plug);
  const plugHome = () => { plug.position.set(SOCK[0], SOCK[1] + 1.6, SOCK[2] - 1.4); plug.rotation.set(0, 0, 0); };
  const sparks = L.burst(40, '#ffe14d', 0.15, 8, 6, 14, 0.8, true);
  // ================================================================= town props
  const lineY = 5;
  const laundry = Array.from({ length: 6 }, (_, i) => { const m = mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshStandardMaterial({ color: ['#ff70a6', '#4cc9f0', '#ffd166', '#ffffff', '#7dd87d', '#c77dff'][i], side: THREE.DoubleSide }), 0, 0, 0); const p = new THREE.Group(); p.position.set(...H(-10 + i * 2.2, -16, lineY)); p.add(m); m.position.y = -1.1; scene.add(p); return p; });
  { const g = new THREE.Group(); scene.add(g); for (const x of [-12, 2]) mesh(new THREE.CylinderGeometry(0.15, 0.15, lineY, 8), M('#8a5a2b'), ...H(x, -16, lineY / 2), g); mesh(new THREE.CylinderGeometry(0.04, 0.04, 14, 4), M('#ffffff'), ...H(-5, -16, lineY), g).rotation.z = Math.PI / 2; }
  const flap = (t, k) => laundry.forEach((p, i) => { p.rotation.x = -0.2 - k * 1.2 + Math.sin(t * (4 + k * 10) + i) * (0.15 + k * 0.3); p.rotation.z = Math.sin(t * 3 + i) * 0.1 * k; });
  const kites = [0, 1, 2].map((i) => { const g = prop(new THREE.Group()); scene.add(g); const k = mesh(new THREE.OctahedronGeometry(1.4, 0), M(['#ff4d6d', '#4cc9f0', '#ffd166'][i]), 0, 0, 0, g); k.scale.set(1, 1.4, 0.15); mesh(new THREE.BoxGeometry(0.05, 0.05, 10), M('#ffffff'), 0, -4, 0, g).rotation.x = Math.PI / 2.5; return g; });
  const leaves = [0, 1, 2].map(() => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.05, 0.3), M('#4fb446'), 80); im.frustumCulled = false; prop(im); scene.add(im); return im; });
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(1, 1, 1);
  const blowLeaves = (t, k = 1) => leaves.forEach((im, j) => { im.visible = true; const r = rand(j + 3); for (let i = 0; i < 80; i++) { const ph = r() * 40, sp = 14 + r() * 10; const x = ((t * sp * k + ph) % 60) - 30; v4.set(...H(x, -10 + r() * 34, 1 + r() * 10 + Math.sin(t * 3 + i) * 1.5)); q4.setFromEuler(new THREE.Euler(t * 5 + i, t * 3, i)); m4.compose(v4, q4, s4); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; });
  const cats = Array.from({ length: 4 }, () => L.cat());
  const flyCats = (t, k = 1, fall = 0) => cats.forEach((c, i) => { c.g.visible = true; const x = mix(-10 + i * 3, 30, k), y = (2 + Math.sin(t * 2 + i) * 2 + k * 10) * (1 - fall) + 0.1; c.g.position.set(...H(x, -4 + i * 5, y)); c.g.rotation.set(fall < 1 ? t * 4 + i : 0, fall < 1 ? t * 2 : i, fall < 1 ? t * 3 : 0); });
  const toupee = prop(mesh(new THREE.SphereGeometry(1.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), M('#6e3c1c', { roughness: 0.9 }), 0, 0, 0)); toupee.scale.y = 0.45; scene.add(toupee);
  const umb = prop(new THREE.Group()); scene.add(umb); mesh(new THREE.ConeGeometry(3.4, 1.6, 12, 1, true), M('#c77dff', { side: THREE.DoubleSide }), 0, 0, 0, umb); mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 6), M('#2b2b2b'), 0, -2, 0, umb);
  const house = new THREE.Group(); scene.add(house); { const wm = M('#ffd6a5'); mesh(new THREE.BoxGeometry(8, 7, 0.4), wm, 0, 3.5, -3.3, house); for (const x of [-3.8, 3.8]) mesh(new THREE.BoxGeometry(0.4, 7, 7), wm, x, 3.5, 0, house); mesh(new THREE.BoxGeometry(8, 1.2, 0.4), wm, 0, 6.4, 3.3, house); mesh(new THREE.BoxGeometry(8, 0.3, 7), M('#8a5a2b'), 0, 0.15, 0, house); mesh(new THREE.ConeGeometry(6.2, 2.6, 4), M('#4a6fa5'), 0, 8.3, 0, house).rotation.y = Math.PI / 4; mesh(new THREE.BoxGeometry(2.4, 1.6, 0.1), new THREE.MeshStandardMaterial({ color: '#bfe6ff', emissive: '#6aa0c0', emissiveIntensity: 0.3 }), 0, 4.2, -3.05, house); } house.visible = false;
  const dryer = prop(new THREE.Group()); scene.add(dryer); mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.3, 12), M('#ff70a6'), 0, 0, 0, dryer).rotation.z = Math.PI / 2; mesh(new THREE.BoxGeometry(0.35, 0.9, 0.35), M('#ff70a6'), 0.3, -0.6, 0, dryer);
  const posts = [-10, -4, 2, 8].map((x, i) => { const g = new THREE.Group(); g.position.set(...H(x, 6 + (i % 2) * 6, 0)); scene.add(g); mesh(new THREE.CylinderGeometry(0.22, 0.28, 8, 10), M('#2b2b2b'), 0, 4, 0, g); mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff4cf' }), 0, 8.2, 0, g); return g; });
  // people
  const doris = V2.makeChar2({ skin: '#c68a5a', shirt: '#ffd166', jacket: '#2a9d8f', sleeves: 'long', pants: '#264653', hair: 'long', hairColor: '#ededed', glasses: true, shoes: '#3b2a1f', sole: '#1f1611', face: 'serious' }); prop(doris.root);
  const extras = K.extras(6, 3, 'smile');
  const folk = [...crowd, ...extras];
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -12 + (i % 5) * 5; const z = ((tt * 1.8 * dir + i * 7) % 36 + 36) % 36 - 6; return [x, z, dir]; };
  const life = (tt, wind = 0) => folk.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: wind ? 'tired' : 'smile', walk: 1.2, t: tt + i * 0.37 }); c.body.rotation.z = -wind * 0.25; if (!wind) V2.talker(c, tt, K.chat(tt, i), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); });
  const holdOn = (t) => folk.forEach((c, i) => { const p = posts[i % 4].position; const y = 1.2 + Math.floor(i / 4) * 2.4; pose(c, { pos: [p.x + 0.4, y, p.z], rot: Math.PI / 2, face: 'shock' }); c.root.rotation.set(0, Math.PI / 2, 0); c.root.rotateX(-Math.PI / 2 + Math.sin(t * 9 + i) * 0.15); c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9; c.legL.rotation.x = Math.sin(t * 14 + i) * 0.4; c.legR.rotation.x = -Math.sin(t * 14 + i) * 0.4; });
  const windLines = (k = 1) => (ctx, lt, W, H) => { const r = rand(3); ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round'; for (let i = 0; i < 26 * k; i++) { const y = r() * H, len = 120 + r() * 300, sp = 1600 + r() * 1400; const x = ((lt * sp + r() * W * 2) % (W + len * 2)) - len; ctx.lineWidth = 3 + r() * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 14, x + len, y); ctx.stroke(); } ctx.restore(); };

  // ================================================================= shots
  const street = (o) => ({ light: 'windy', center: SQ, span: 40, fog: [80, 420], ...o });
  const hilltop = (o) => ({ light: 'windy', center: FH, span: 40, fog: [100, 500], ...o });
  const spin = (t, s) => { rotor.rotation.z = -t * s; };
  // L0
  S(0, street({ set(lt, u, t) { life(t); flap(t, 0.2); spin(t, 2); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'happy', 'point', 1); }, cam: faceCam(hero, 5, 0.4, 54, 0.8) }));
  S(tw(0, 7), hilltop({ set(lt, u, t) { spin(t, 3); atPanel(doris, t); }, cam: u => ({ p: [FH[0] + 30, mix(10, 20, u), FH[2] + 40], l: [FH[0], HT + 14, FH[2]], fov: 56 }), overlay: pop('GIANT FAN', 0.5, 0.2, -0.06, 0.9, '#4cc9f0') }));
  // L1 Doris, three settings
  S(tw(1), hilltop({ set(lt, u, t) { spin(t, 3); atPanel(doris, t, 'serious'); V2.talker(doris, t, 0, 'serious', 'idle', 2); }, cam: headCam(doris, 2.4, 4.2, 0.4, 46), overlay: pop('DORIS', 0.5, 0.2, -0.06, 1.0, '#2a9d8f') }));
  [[5, 0, 'BREEZE', '#7dd87d'], [6, 1, 'WINDY', '#ffd166'], [8, 2, 'DO NOT TOUCH', '#ff4d4d']].forEach(([w, i, txt, col]) => S(tw(1, w), hilltop({ set(lt, u, t) { spin(t, 3); btns[i].material.emissiveIntensity = 0.9; }, cam: pressCam(i), overlay: pop(txt, 0.5, 0.2, -0.06, i === 2 ? 0.8 : 1.0, col) })));
  // L2 breeze dries the laundry; windy flies the kites
  S(tw(2), street({ set(lt, u, t) { life(t); flap(t, 0.35); }, cam: cam(H(-5, -4, 4), H(-5, -5, 4), H(-5, -16, 4), 54), overlay: pop('LAUNDRY', 0.5, 0.2, -0.06, 0.9, '#ff70a6') }));
  S(tw(2, 4), street({ set(lt, u, t) { life(t); kites.forEach((k, i) => { k.visible = true; k.position.set(...H(-8 + i * 8, -6 + i * 3, 16 + Math.sin(t * 2 + i) * 2)); k.rotation.z = Math.sin(t * 3 + i) * 0.4; }); }, cam: u => ({ p: H(0, 16, 3), l: H(0, -4, mix(8, 16, u)), fov: 58 }), overlay: pop('KITES', 0.5, 0.2, 0.06, 0.9, '#4cc9f0') }));
  // L3 nobody used the third setting, until Gary
  S(tw(3), hilltop({ set(lt, u, t) { spin(t, 3); btns[2].material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 8); }, cam: pressCam(2), overlay: K.redPulse }));
  S(tw(3, 7), hilltop({ set(lt, u, t) { spin(t, 3); atPanel(gary, t, 'grin'); V2.talker(gary, t, 0.2, 'smug', 'idle', 3); gary.root.position.y += Math.abs(Math.sin(t * 6)) * 0.3; dryer.visible = true; dryer.position.copy(wpos(gary.armR, [0, -2.1, 0.5])); gary.armR.rotation.x = -2.6; }, cam: headCam(gary, 4.6, 0.6, 0.3, 44), overlay: pop('GARY', 0.5, 0.2, 0.06, 1.0, '#ffd166') }));
  // L4 dry his hair, faster
  S(tw(4), hilltop({ set(lt, u, t) { spin(t, 3); atPanel(gary, t, 'grin'); V2.talker(gary, t, 0, 'happy', 'idle', 3); dryer.visible = true; gary.armR.rotation.x = -2.8; gary.armR.rotation.z = 0.6 + Math.sin(t * 10) * 0.2; dryer.position.copy(wpos(gary.armR, [0, -2.1, 0.5])); gary.head.rotation.z = Math.sin(t * 8) * 0.1; }, cam: headCam(gary, 4.0, -0.6, 0.3, 42), overlay: pop('HAIR DRYING', 0.5, 0.2, -0.06, 0.75, '#ff70a6') }));
  S(tw(4, 6), hilltop({ set(lt, u, t) { spin(t, 3); atPanel(gary, t, 'smug'); V2.talker(gary, t, mouthAt(t), 'smug', 'point', 3); }, cam: headCam(gary, 3.4, 0.3, 0.2, 40), overlay: pop('FASTER', 0.5, 0.2, 0.06, 1.0, '#ff4d4d') }));
  // L5 click. do not touch.
  S(tw(5), hilltop({ set(lt, u, t) { spin(t, 3 + clamp(lt - 0.2) * 30); btns[2].material.emissiveIntensity = lt > 0.2 ? 1.2 : 0.5; }, cam: pressCam(2), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.2) { K.flash(0.2, 0.2)(ctx, lt, W, H, SC); pop('CLICK', 0.5, 0.22, -0.08, 1.1, '#ffffff')(ctx, lt - 0.2, W, H, SC); } } }));
  S(tw(5, 1), hilltop({ set(lt, u, t) { spin(t, 40); atPanel(gary, t, 'shock'); gary.body.rotation.x = -0.4; }, cam: u => ({ p: [FH[0] + 26, HT + 18, FH[2] - 8], l: [FH[0], HT + 16, FH[2]], fov: 56 }), shake: 0.3, overlay: K.all(windLines(1), pop('DO NOT TOUCH', 0.5, 0.2, 0.06, 0.8, '#ff4d4d')) }));
  // L6 leaves, cats, mayor's hair
  const stormy = (t) => { flap(t, 1); blowLeaves(t, 1); };
  S(tw(6), street({ set(lt, u, t) { stormy(t); life(t * 0.3, 1); }, cam: u => ({ p: H(-6, 22, 5), l: H(4, 0, 5), fov: 60 }), shake: 0.15, overlay: K.all(windLines(1), pop('LEAVES', 0.5, 0.2, -0.06, 0.9, '#4fb446')) }));
  S(tw(6, 5), street({ set(lt, u, t) { stormy(t); flyCats(t, clamp(lt / 1.4)); }, cam: u => ({ p: H(mix(-6, 10, u), 22, 6), l: H(mix(-2, 14, u), 4, 5), fov: 58 }), shake: 0.15, overlay: K.all(windLines(1), pop('CATS', 0.5, 0.2, 0.06, 1.0, '#f39c34')) }));
  S(tw(6, 8), street({ set(lt, u, t) { stormy(t); pose(mayor, { pos: H(0, 4), rot: -Math.PI / 2, face: 'shock' }); V2.talker(mayor, t, 0.8, 'shock', 'both', 4); mayor.body.rotation.z = -0.3; const k = clamp((lt - 0.3) / 1.0); toupee.visible = true; toupee.position.copy(wpos(mayor.head, [0, 1.1, 0])); toupee.position.x += k * 14; toupee.position.y += k * 5; toupee.rotation.set(k * 8, 0, k * 5); }, cam: headCam(mayor, 6, -1.5, 0.6, 50), overlay: K.all(windLines(1), (ctx, lt, W, H, SC) => pop("MAYOR'S HAIR", 0.5, 0.2, -0.06, 0.8, '#6e3c1c')(ctx, lt - 0.3, W, H, SC)) }));
  // L7 grandma's umbrella helicopter
  S(tw(7), street({ set(lt, u, t) { stormy(t); const y = 0.1 + clamp(lt / 1.4) * 12; pose(grandma, { pos: H(mix(-4, 8, u), 0, y), rot: t * 6, face: 'grin' }); grandma.armR.rotation.x = -3.0; grandma.legL.rotation.x = Math.sin(t * 10) * 0.4; grandma.legR.rotation.x = -Math.sin(t * 10) * 0.4; umb.visible = true; umb.position.copy(wpos(grandma.armR, [0, -4.0, 0])); umb.rotation.set(0, t * 12, 0); }, cam: () => { const p = grandma.root.position; return { p: [p.x - 2, p.y + 4, p.z + 14], l: [p.x, p.y + 4, p.z], fov: 54 }; }, overlay: K.all(windLines(0.7), pop('HELICOPTER', 0.5, 0.2, -0.06, 0.8, '#c77dff')) }));
  // L8 Gary's house slid down the street, Gary inside drying his hair
  const slide = (t, k) => { house.visible = true; house.position.set(...H(mix(-20, 24, k), -2, 0)); house.rotation.set(0, 0, Math.sin(t * 8) * 0.03); pose(gary, { pos: [house.position.x, 0.4, house.position.z + 0.5], rot: 0, face: 'grin' }); V2.talker(gary, t, 0, 'happy', 'idle', 5); gary.armR.rotation.x = -2.8; gary.armR.rotation.z = 0.6; dryer.visible = true; dryer.position.copy(wpos(gary.armR, [0, -2.1, 0.5])); };
  S(tw(8), street({ set(lt, u, t) { stormy(t); slide(t, clamp(lt / 3.6)); }, cam: () => ({ p: [house.position.x - 4, 5, house.position.z + 22], l: [house.position.x, 4, house.position.z], fov: 54 }), shake: 0.12, overlay: K.all(windLines(1), pop('SLIDING', 0.5, 0.2, -0.06, 0.9, '#ffd6a5')) }));
  S(tw(8, 6), street({ set(lt, u, t) { stormy(t); slide(t, clamp((t - tw(8)) / 3.6)); }, cam: () => { const p = house.position; return { p: [p.x + 0.4, 5.2, p.z + 9], l: [p.x, 4.6, p.z + 0.5], fov: 46 }; }, overlay: K.all(windLines(0.6), pop('STILL DRYING', 0.5, 0.2, 0.06, 0.75, '#ff70a6')) }));
  // L9 holding on to lamp posts
  S(tw(9), street({ set(lt, u, t) { stormy(t); holdOn(t); }, cam: cam(H(-24, 20, 6), H(-22, 18, 6), H(-1, 9, 4), 58), shake: 0.15, overlay: K.all(windLines(1), pop('HOLD ON', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  S(tw(9, 7), street({ set(lt, u, t) { stormy(t); holdOn(t); }, cam: cam(H(14, 2, 3), H(13.5, 2.5, 3.2), H(-4, 9, 4), 52), overlay: windLines(1) }));
  // L10 crawled up the hill against the wind
  const crawl = (t, k) => { const x = FH[0] - mix(36, 34, k); pose(hero, { pos: [x, mix(0.1, 1.2, k), FH[2] + 20], rot: Math.PI / 2, face: 'frown' }); hero.body.rotation.x = 1.1; hero.armL.rotation.x = -2.4 + Math.sin(t * 8) * 0.5; hero.armR.rotation.x = -2.4 - Math.sin(t * 8) * 0.5; hero.legL.rotation.x = -0.4 + Math.sin(t * 8) * 0.3; hero.legR.rotation.x = -0.4 - Math.sin(t * 8) * 0.3; };
  S(tw(10), hilltop({ set(lt, u, t) { spin(t, 40); crawl(t, 0); blowLeaves(t, 1); }, cam: () => ({ p: [hero.root.position.x - 6, 4, hero.root.position.z + 7], l: [hero.root.position.x + 2, 2.5, hero.root.position.z], fov: 56 }), overlay: K.all(windLines(1), pop('CRAWLING', 0.5, 0.2, -0.06, 0.8, '#ffffff')) }));
  S(tw(10, 9), hilltop({ set(lt, u, t) { spin(t, 40); crawl(t * 3, 0.5); }, cam: headCam(hero, 4, 0.8, 0.6, 46), overlay: K.all(windLines(1), (ctx, lt, W, H, SC) => pop(`${Math.round(clamp(lt / 0.8) * 40)} MIN`, 0.5, 0.2, 0, 1.0, '#ffffff')(ctx, 0.5, W, H, SC)) }));
  S(tw(10, 11), hilltop({ set(lt, u, t) { spin(t, 40); crawl(t, 1); }, cam: () => ({ p: [hero.root.position.x + 1, 3, hero.root.position.z + 9], l: [hero.root.position.x, 1.5, hero.root.position.z], fov: 50 }), overlay: K.all(windLines(1), pop('2 METERS', 0.5, 0.2, 0.06, 0.9, '#ff5a5a')) }));
  // L11 the power cord
  S(tw(11), hilltop({ set(lt, u, t) { spin(t, 40); plugHome(); }, cam: u => ({ p: [SOCK[0] + 6, SOCK[1] + 5, SOCK[2] + 8], l: [SOCK[0], SOCK[1] + 1.6, SOCK[2] - 1.4], fov: mix(56, 40, ease(u)) }), overlay: K.all(windLines(0.6), (ctx, lt, W, H, SC) => pop('POWER CORD', 0.5, 0.2, -0.06, 0.85, '#ffd166')(ctx, lt - (tw(11, 4) - tw(11)), W, H, SC)) }));
  // L12 pulled it with everything I had
  S(tw(12), hilltop({ set(lt, u, t) { spin(t, 40); const k = clamp((lt - 0.4) / 0.5); plugHome(); plug.position.z -= k * 4; plug.position.y += Math.sin(k * Math.PI) * 1.5; plug.rotation.x = k * 2; pose(hero, { pos: [SOCK[0] + 0.2, SOCK[1] - 0.4, SOCK[2] - 4.6 - k * 1.5], rot: Math.PI, face: 'frown' }); hero.body.rotation.x = -0.4 - k * 0.3; hero.armL.rotation.x = -1.5; hero.armR.rotation.x = -1.5; if (k > 0) sparks.update(lt - 0.4, [SOCK[0], SOCK[1] + 1.6, SOCK[2] - 0.8]); }, cam: () => ({ p: [SOCK[0] + 9, SOCK[1] + 4.5, SOCK[2] - 3], l: [SOCK[0], SOCK[1] + 1.4, SOCK[2] - 3.5], fov: 52 }), shake: 0.12, overlay: K.all(windLines(0.6), (ctx, lt, W, H, SC) => pop('YANK!', 0.5, 0.22, -0.08, 1.1, '#ffffff')(ctx, lt - 0.4, W, H, SC)) }));
  // L13 the fan slowed down; everything fell back
  S(tw(13), hilltop({ set(lt, u, t) { spin(t, 40 * Math.max(0, 1 - lt / 1.6)); }, cam: u => ({ p: [FH[0] + 22, HT + 16, FH[2] - 14], l: [FH[0], HT + 16, FH[2]], fov: 52 }), overlay: pop('SLOWING...', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(13, 4), street({ set(lt, u, t) { flap(t, 0.1); flyCats(t, 1, clamp(lt / 1.2)); house.visible = true; house.position.set(...H(24, -2, 0)); const ty = Math.max(0, 14 - lt * 12); toupee.visible = true; toupee.position.set(...H(10, 2, 7 + ty)); }, cam: u => ({ p: H(10, 32, 12), l: H(12, 0, mix(14, 4, u)), fov: 58 }), overlay: pop('FALLING BACK', 0.5, 0.2, 0.06, 0.75, '#ffffff') }));
  // L14 cats on their feet; mayor's hair landed on Gary
  S(tw(14), street({ set(lt, u, t) { flyCats(t, 1, 1); cats.forEach((c, i) => { c.g.position.y = 0.1 + Math.abs(Math.sin(t * 5 + i)) * 0.2 * (1 - clamp(lt)); }); }, cam: cam(H(28, 14, 2.5), H(27.5, 13.5, 2.5), H(24, 4, 1), 50), overlay: pop('ON THEIR FEET', 0.5, 0.2, -0.06, 0.8, '#f39c34') }));
  S(tw(14, 6), street({ set(lt, u, t) { pose(gary, { pos: H(12, 4), rot: 0, face: 'smile' }); V2.talker(gary, t, 0, 'shock', 'idle', 6); const k = clamp(lt / 0.6); toupee.visible = true; toupee.position.copy(wpos(gary.head, [0, 1.1 + (1 - k) * 8, 0])); toupee.rotation.set(0, (1 - k) * 6, 0); }, cam: headCam(gary, 4.4, 0.3, 0.4, 44), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.6) pop('PLOP', 0.5, 0.22, -0.06, 1.0, '#6e3c1c')(ctx, lt - 0.6, W, H, SC); } }));
  // L15 he's wearing it now; it suits him
  const garyWig = (t, expr = 'smug', gest = 'flash') => { pose(gary, { pos: H(12, 4), rot: 0, face: 'smile' }); V2.talker(gary, t, 0, expr, gest, 6); toupee.visible = true; toupee.position.copy(wpos(gary.head, [0, 1.1, 0])); toupee.rotation.set(0, 0, 0); };
  S(tw(15), street({ set(lt, u, t) { life(t); garyWig(t, 'smug', 'flash'); gary.head.rotation.y = Math.sin(t * 2) * 0.3; }, cam: headCam(gary, 4.0, -0.4, 0.3, 42), overlay: pop('NEW LOOK', 0.5, 0.2, -0.06, 0.9, '#ffd166') }));
  S(tw(15, 4), street({ set(lt, u, t) { life(t); garyWig(t, 'happy', 'both'); }, cam: orbit([SQ[0] + 12, 4.6, SQ[2] + 4], 5.5, 5.4, 1.0, 2.0, 46), overlay: pop('SUITS HIM', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L16 Doris put a lock on the third setting
  S(tw(16), hilltop({ set(lt, u, t) { spin(t, 2); atPanel(doris, t, 'serious'); V2.talker(doris, t, 0, 'serious', 'flash', 2); }, cam: headCam(doris, 2.4, -4.2, 0.4, 46) }));
  S(tw(16, 3), hilltop({ set(lt, u, t) { spin(t, 2); panel.updateMatrixWorld(true); const w = btnPos(2); const k = easeOut(clamp(lt / 0.4)); lock.visible = true; lock.position.set(w.x, w.y + (1 - k) * 2, w.z + 0.2); lock.rotation.y = 0.6; }, cam: pressCam(2), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.4) pop('LOCKED', 0.5, 0.22, -0.06, 1.0, '#e8c547')(ctx, lt - 0.4, W, H, SC); } }));
  // L17 CTA
  S(tw(17), street({ set(lt, u, t) { life(t); flap(t, 0.2); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'smug', 'point', 7); }, cam: faceCam(hero, 4.4, 0, 50, 0.9), overlay: K.follow(0.05) }));

  return K.finalize(['wind', 'giant', 'fan', 'hill', 'doris', 'breeze', 'windy', 'touch', 'laundry', 'kites', 'third', 'gary', 'hair', 'faster', 'click', 'leaves', 'cats', 'mayor\'s', 'umbrella', 'helicopter', 'house', 'slid', 'drying', 'lamp', 'posts', 'crawled', 'forty', 'two', 'meters', 'power', 'cord', 'pulled', 'slowed', 'fell', 'feet', 'suits', 'lock', 'follow'], () => { keep.forEach(o => (o.visible = true)); btns.forEach(b => (b.material.emissiveIntensity = 0.25)); house.visible = false; plugHome(); });
}
