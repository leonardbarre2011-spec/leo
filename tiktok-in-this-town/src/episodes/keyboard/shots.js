// Episode: "a giant keyboard in the square: Ctrl C, Ctrl V, Ctrl Z" — Gary pastes himself 200 times. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, PRESETS, V2, mouthAt, houses } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.dayKB = { top: '#2f86e6', bot: '#cfeaff', sun: '#fff4dc', sunI: 2.7, hs: '#dcefff', hg: '#7c8f5a', hI: 1.2, fog: '#d8ecff', elev: 0.9, az: 0.5, night: false, exp: 1.06 };
  PRESETS.chaosKB = { top: '#e85d3a', bot: '#ffd6a5', sun: '#fff1dc', sunI: 2.3, hs: '#ffe0c8', hg: '#7a6a4a', hI: 1.3, fog: '#f0c8a0', elev: 0.8, az: 0.3, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  const pin = (lt, a = 0, d = 0.22) => { const k = clamp((lt - a) / d); return k <= 0 ? 0 : Math.sin(k * Math.PI / 2) * (1 + 0.3 * Math.sin(k * Math.PI)); };
  const tap = (lt, a, d = 0.22) => { const k = (lt - a) / d; return k < 0 || k > 1 ? 0 : Math.sin(k * Math.PI); };

  // ================================================================= THE GIANT KEYBOARD
  const KB = H(0, -12, 0);
  const kb = new THREE.Group(); kb.position.set(...KB); scene.add(kb);
  mesh(rb(30, 1.4, 12, 0.5), M('#2b2d35', { roughness: 0.5 }), 0, 0.7, 0, kb);
  const label = (txt, col, w = 2.2) => { const b = L.board(w * 0.9, 2.0, (c, cw, ch) => { c.fillStyle = col; c.fillRect(0, 0, cw, ch); c.fillStyle = col === '#f4f4f4' ? '#1b1b1b' : '#ffffff'; c.font = `700 ${txt.length > 3 ? 150 : 300}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch / 2 + 10); }); b.rotation.x = -Math.PI / 2; keep.push(b); return b; };
  const KEYS = {};
  const addKey = (name, x, z, w, col, txt) => { const g = new THREE.Group(); g.position.set(x, 0, z); kb.add(g); mesh(rb(w, 1.0, 2.3, 0.25), M(col, { roughness: 0.45 }), 0, 1.9, 0, g); if (txt) { const b = label(txt, col, w); g.add(b); b.position.set(0, 2.42, 0); } KEYS[name] = { g, x, z }; return g; };
  const dark = '#5a5d68';
  // three rows of dead keys + the working ones
  for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const x = -12.4 + i * 2.6 + (r % 2) * 0.6, z = -3.6 + r * 2.6; if (r === 0 && i >= 8) continue; addKey(`d${r}_${i}`, x, z, 2.2, dark, null); }
  addKey('ctrl', -11.4, 4.0, 4.4, '#f4f4f4', 'CTRL'); addKey('z', -7.4, 4.0, 2.4, '#ff9f1c', 'Z'); addKey('x', -4.8, 4.0, 2.2, dark, null); addKey('c', -2.2, 4.0, 2.4, '#3a86ff', 'C'); addKey('v', 0.4, 4.0, 2.4, '#2ecc71', 'V');
  for (let i = 0; i < 4; i++) addKey(`b${i}`, 3.0 + i * 2.6, 4.0, 2.2, dark, null);
  addKey('del', 11.4, -3.6, 4.4, '#e63946', 'DEL');
  const press = (name, k) => { KEYS[name].g.position.y = -0.55 * k; };
  const wkey = (name, dy = 2.45) => [KB[0] + KEYS[name].x, dy, KB[2] + KEYS[name].z];
  const keySign = L.board(10, 1.6, (c, w, h) => { c.fillStyle = '#1b1b1b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.font = '700 110px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ONLY 3 KEYS WORK', w / 2, h / 2 + 6); }); keySign.position.set(KB[0], 2.2, KB[2] + 6.1); scene.add(keySign); keep.push(keySign);
  // stolen Z keycap
  const zcap = prop(new THREE.Group()); scene.add(zcap); mesh(rb(2.4, 1.0, 2.3, 0.25), M('#ff9f1c'), 0, 0, 0, zcap); { const b = L.board(2.1, 2.0, (c, w, h) => { c.fillStyle = '#ff9f1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 300px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', w / 2, h / 2 + 10); }); b.rotation.x = -Math.PI / 2; b.position.y = 0.52; zcap.add(b); keep.push(b); }

  // ================================================================= BAKERIES, VASE, CATS
  for (const k of ['R-56', 'R-40']) if (houses[k]) houses[k].visible = false;
  const mkBakery = (pos) => { const b = new THREE.Group(); b.position.set(...pos); b.rotation.y = -Math.PI / 2; scene.add(b); mesh(rb(8, 6, 7, 0.2), M('#f4d6a0'), 0, 3, 0, b); mesh(new THREE.ConeGeometry(6.2, 2.4, 4), M('#c0504d'), 0, 7.2, 0, b).rotation.y = Math.PI / 4; const s = L.board(5, 1.2, (c, w, h) => { c.fillStyle = '#c0504d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAKERY', w / 2, h / 2 + 4); }); b.add(s); s.position.set(0, 5.2, 3.55); keep.push(s); mesh(rb(2, 3, 0.3, 0.1), M('#7a4a2a'), 0, 1.5, 3.5, b); for (const x of [-2.6, 2.6]) mesh(rb(1.8, 1.6, 0.2, 0.1), M('#bfe9ff', { emissive: '#bfe9ff', emissiveIntensity: 0.2 }), x, 3, 3.5, b); return b; };
  const BK1 = H(17, -16, 0), BK2 = H(17, 0, 0);
  const bak1 = mkBakery(BK1); const bak2 = mkBakery(BK2); bak2.visible = false;
  const sel = prop(mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#3a86ff', transparent: true, opacity: 0.22, depthWrite: false }), 0, 0, 0)); scene.add(sel);
  const selEdge = prop(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#3a86ff' }))); scene.add(selEdge);
  const select = (p, s) => { sel.visible = selEdge.visible = true; sel.position.set(...p); sel.scale.set(...s); selEdge.position.set(...p); selEdge.scale.set(...s); };
  const sparkle = L.burst(40, '#ffffff', 0.25, 6, 7, 10, 0.7, true);
  const puff = L.burst(30, '#ffffff', 0.4, 6, 5, 6, 0.7);
  const VP = H(6, 18, 0);
  const ped = new THREE.Group(); ped.position.set(...VP); scene.add(ped); mesh(new THREE.CylinderGeometry(0.9, 1.1, 3.4, 16), M('#efe6d2'), 0, 1.7, 0, ped);
  const vase = prop(new THREE.Group()); scene.add(vase); { const pts = []; for (let i = 0; i <= 10; i++) { const y = i / 10 * 2.6; pts.push(new THREE.Vector2(0.5 + Math.sin(i / 10 * Math.PI) * 0.6 - (i > 8 ? 0.15 : 0), y)); } mesh(new THREE.LatheGeometry(pts, 20), M('#3a86ff', { roughness: 0.3, side: THREE.DoubleSide }), 0, 0, 0, vase); mesh(new THREE.TorusGeometry(0.75, 0.1, 6, 20), M('#ffd23f'), 0, 1.3, 0, vase).rotation.x = Math.PI / 2; }
  const shards = Array.from({ length: 8 }, (_, i) => { const s = prop(mesh(new THREE.TetrahedronGeometry(0.4), M(i % 3 ? '#3a86ff' : '#ffd23f'), 0, 0, 0)); scene.add(s); return s; });
  // vase state: k in [0,1] fall+break, then shards scattered
  const vaseAt = (k) => { if (k < 0.55) { vase.visible = true; const f = k / 0.55; vase.position.set(VP[0] + f * 1.2, 3.4 + Math.sin(f * Math.PI) * 0.6 - f * f * 3.4, VP[2] + f * 1.4); vase.rotation.set(f * 1.4, 0, -f * 0.8); } else { const f = clamp((k - 0.55) / 0.45); shards.forEach((s, i) => { const a = i / 8 * Math.PI * 2; s.visible = true; s.position.set(VP[0] + 1.2 + Math.cos(a) * (0.4 + f * 2.2), 0.3 + Math.sin(f * Math.PI) * 0.8, VP[2] + 1.4 + Math.sin(a) * (0.4 + f * 2.2)); s.rotation.set(f * 5 + i, i, f * 3); }); } };
  const cats = Array.from({ length: 12 }, () => L.cat());
  const NAN = H(-8, 14);
  const catsAt = (t, n = 12, k = 1) => cats.slice(0, n).forEach((c, i) => { const a = i / 12 * Math.PI * 2 + 0.3; const r = 3.2 + (i % 3) * 1.4; c.set([NAN[0] + Math.cos(a) * r, 0.1, NAN[2] + Math.sin(a) * r], -a + Math.PI / 2 + Math.sin(t * 2 + i) * 0.2, i % 4 === 0); c.g.scale.setScalar(0.9 * (typeof k === 'function' ? k(i) : k)); c.tail.rotation.y = -0.6 + Math.sin(t * 4 + i) * 0.4; });

  // ================================================================= THE GARYS
  const NG = 48;
  const clones = Array.from({ length: NG }, () => { const c = V2.makeChar2({ skin: '#d9a273', shirt: '#3aa655', pants: '#6b5a40', hair: 'short', hairColor: '#4a3020', shoes: '#f4f4f4', sole: '#2a9d8f', face: 'smile' }); prop(c.root); return c; });
  const gspot = (i) => H(-15 + (i % 8) * 4.2 + (Math.floor(i / 8) % 2) * 2, 1 + Math.floor(i / 8) * 4.4);
  const garys = (t, o = {}) => clones.forEach((c, i) => { const s = o.scale ? o.scale(i) : 1; if (s <= 0.01) return; c.root.visible = true; const p = o.pos ? o.pos(i, t) : gspot(i); pose(c, { pos: p, rot: o.rot ? o.rot(i, t) : Math.sin(i * 1.7) * 0.4, face: o.face || 'grin', walk: o.walk || 0, t: t + i * 0.3 }); c.root.scale.setScalar(s); if (o.act) o.act(c, i, t); else V2.talker(c, t, K.chat(t, i), 'happy', ['wave', 'point', 'both', 'explain'][i % 4], i); });
  const realG = (t, p, face = 'grin', rot = 0) => pose(gary, { pos: p, rot, face });
  const meMe = (c, i, t) => { V2.talker(c, t, K.chat(t, i) * 1.2, 'smug', 'idle', i); c.armR.rotation.x = -1.4; c.armR.rotation.z = -0.9; c.armL.rotation.z = -0.4 - Math.sin(t * 6 + i) * 0.3; };
  // crowd
  const extras = K.extras(5, 2, 'smile');
  const folk = [...crowd, ...extras];
  const fspot = (i) => H(-12 + (i % 5) * 6, 8 + Math.floor(i / 5) * 6);
  const life = (t, face = 'smile') => folk.forEach((c, i) => { pose(c, { pos: fspot(i), rot: Math.PI + Math.sin(i * 2.3) * 0.4, face }); V2.talker(c, t, K.chat(t, i) * 0.5, 'happy', ['idle', 'explain', 'both'][i % 3], i); });
  const HERO = H(4, 22);
  const onKey = (c, name, t, jump = 0, face = 'grin') => { const p = wkey(name); pose(c, { pos: [p[0], p[1] + jump, p[2] + 0.2], rot: 0, face }); };
  const comboPop = (txt, col) => pop(txt, 0.5, 0.2, -0.06, 0.95, col);
  const glitch = K.glitch;

  // ================================================================= shots
  const st = (light, o) => ({ light, center: SQ, span: 40, fog: [80, 500], set() {}, ...o });
  // L0 intro + reveal
  S(0, st('dayKB', { set(lt, u, t) { life(t); pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 4), st('dayKB', { cam: u => ({ p: H(mix(-18, -10, u), 30, 22), l: H(0, -12, 1), fov: 54 }), overlay: pop('GIANT KEYBOARD', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(0, 9), st('dayKB', { set(lt, u, t) { life(t); }, cam: orbit(H(0, -12, 2), 22, 9, 1.0, 1.9, 54, 1) }));
  // L1 only three keys work: ctrl C, ctrl V, ctrl Z
  S(tw(1), st('dayKB', { set(lt, u, t) { onKey(hero, 'x', t, 0, 'smile'); hero.root.position.y += Math.abs(Math.sin(t * 6)) * 0.6; }, cam: u => ({ p: [KB[0] + mix(-8, 8, u), 10, KB[2] + 12], l: [KB[0], 2, KB[2]], fov: 52 }), overlay: comboPop('ONLY 3 KEYS', '#ffd23f') }));
  S(tw(1, 4), st('dayKB', { set(lt, u, t) { press('ctrl', tap(lt, 0.05, 0.6)); press('c', tap(lt, 0.15, 0.5)); }, cam: () => ({ p: [KB[0] - 6.8, 11, KB[2] + 15], l: [KB[0] - 6.8, 2, KB[2] + 3], fov: 50 }), overlay: comboPop('CTRL + C', '#3a86ff') }));
  S(tw(1, 6), st('dayKB', { set(lt, u, t) { press('ctrl', tap(lt, 0.05, 0.6)); press('v', tap(lt, 0.15, 0.5)); }, cam: () => ({ p: [KB[0] - 5.5, 11, KB[2] + 15], l: [KB[0] - 5.5, 2, KB[2] + 3], fov: 52 }), overlay: comboPop('CTRL + V', '#2ecc71') }));
  S(tw(1, 9), st('dayKB', { set(lt, u, t) { press('ctrl', tap(lt, 0.05, 0.6)); press('z', tap(lt, 0.15, 0.5)); }, cam: () => ({ p: [KB[0] - 9.4, 11, KB[2] + 15], l: [KB[0] - 9.4, 2, KB[2] + 3], fov: 50 }), overlay: comboPop('CTRL + Z', '#ff9f1c') }));
  // L2 copy / paste / undo (hero hops on the keys)
  S(tw(2), st('dayKB', { set(lt, u, t) { onKey(hero, 'c', t, Math.abs(Math.sin(lt * 7)) * 1.2); press('c', Math.abs(Math.sin(lt * 7)) < 0.2 ? 1 : 0); }, cam: headCam(hero, 7, 1, 1, 50), overlay: pop('COPY', 0.5, 0.2, -0.06, 1.0, '#3a86ff') }));
  S(tw(2, 1), st('dayKB', { set(lt, u, t) { onKey(hero, 'v', t, Math.abs(Math.sin(lt * 7)) * 1.2); press('v', Math.abs(Math.sin(lt * 7)) < 0.2 ? 1 : 0); }, cam: headCam(hero, 7, -1, 1, 50), overlay: pop('PASTE', 0.5, 0.2, 0.06, 1.0, '#2ecc71') }));
  S(tw(2, 3), st('dayKB', { set(lt, u, t) { onKey(hero, 'z', t, Math.abs(Math.sin(lt * 7)) * 1.2); press('z', Math.abs(Math.sin(lt * 7)) < 0.2 ? 1 : 0); }, cam: headCam(hero, 7, 1, 1, 50), overlay: pop('UNDO', 0.5, 0.2, -0.06, 1.0, '#ff9f1c') }));
  // L3 bakery too small -> copy paste -> two bakeries
  S(tw(3), st('dayKB', { set(lt, u, t) { life(t, 'tired'); select([BK1[0], 4, BK1[2]], [8.6, 9, 9.6]); sel.material.opacity = 0.1 + 0.15 * Math.abs(Math.sin(t * 6)); }, cam: cam(H(2, -10, 7), H(3, -9, 7), H(17, -16, 4), 52), overlay: pop('TOO SMALL?', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(3, 3), st('dayKB', { set(lt, u, t) { press('c', tap(lt, 0.0, 0.3)); press('ctrl', tap(lt, 0, 0.6)); press('v', tap(lt, 0.4, 0.3)); }, cam: () => ({ p: [KB[0] - 3, 9, KB[2] + 10], l: [KB[0] - 3, 2, KB[2] + 4], fov: 46 }), overlay: K.all(pop('CTRL+C', 0.5, 0.2, -0.06, 0.8, '#3a86ff'), (ctx, lt, W, H, SC) => pop('CTRL+V', 0.5, 0.3, 0.06, 0.8, '#2ecc71')(ctx, lt - 0.4, W, H, SC)) }));
  S(tw(3, 5), st('dayKB', { set(lt, u, t) { life(t, 'grin'); bak2.visible = true; bak2.scale.setScalar(pin(lt, 0.05, 0.3)); sparkle.update(lt, [BK2[0], 4, BK2[2]]); }, cam: u => ({ p: H(mix(0, -2, u), 14, 9), l: H(17, -8, 4), fov: 56 }), overlay: counter2('BAKERIES', '#f4d6a0') }));
  // L4 grandma's cats: 1 -> 12
  S(tw(4), st('dayKB', { set(lt, u, t) { pose(grandma, { pos: NAN, rot: 0.2, face: 'grin' }); V2.talker(grandma, t, 0, 'happy', 'idle', 4); grandma.armL.rotation.x = -1.2; grandma.armR.rotation.x = -1.2; catsAt(t, 1); cats[0].set(wpos(grandma.armL, [0.8, -2.2, 0.8]).toArray(), 0.2, true); cats[0].g.scale.setScalar(0.7); }, cam: headCam(grandma, 6.5, 1, 0, 48), overlay: pop('MR. WHISKERS', 0.5, 0.2, -0.06, 0.7, '#ff9f1c') }));
  S(tw(4, 8), st('dayKB', { set(lt, u, t) { pose(grandma, { pos: NAN, rot: 0.2, face: 'grin' }); V2.talker(grandma, t, 0, 'happy', 'wave', 4); catsAt(t, 12, i => pin(lt, i * 0.06, 0.2)); }, cam: orbit([NAN[0], 2, NAN[2]], 13, 8, 0.6, 1.4, 54, 2), overlay: counterN(1, 12, ' CATS', '#ff9f1c') }));
  // L5 every mistake? ctrl Z — the vase
  S(tw(5), st('dayKB', { set(lt, u, t) { pose(gary, { pos: [VP[0] - 2.4, 0.1, VP[2] + 0.6], rot: 1.2, face: lt > 0.3 ? 'shock' : 'smile' }); gary.armR.rotation.x = -1.4; vaseAt(clamp((lt - 0.15) / 0.7)); }, cam: () => ({ p: [VP[0] + 7, 5, VP[2] + 5], l: [VP[0] - 0.5, 2.5, VP[2] + 0.5], fov: 52 }), overlay: (ctx, lt, W, H, SC) => pop('CRASH', 0.5, 0.2, -0.08, 1.0, '#ff5a5a')(ctx, lt - 0.55, W, H, SC) }));
  S(tw(5, 2), st('dayKB', { set(lt, u, t) { pose(gary, { pos: [VP[0] - 2.4, 0.1, VP[2] + 0.6], rot: 1.2, face: 'grin' }); vaseAt(1 - clamp((lt - 0.25) / 0.6)); press('z', tap(lt, 0, 0.3)); }, cam: () => ({ p: [VP[0] + 7, 5, VP[2] + 5], l: [VP[0] - 0.5, 2.5, VP[2] + 0.5], fov: 52 }), overlay: K.all((ctx, lt, W, H) => { if (lt > 0.25 && lt < 0.85) glitch(ctx, lt, W, H); }, pop('CTRL + Z', 0.5, 0.2, 0.06, 0.95, '#ff9f1c')) }));
  S(tw(5, 4), st('dayKB', { set(lt, u, t) { life(t); pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 2); vaseAt(0); }, cam: faceCam(hero, 4.6, -0.4, 50, 0.6), overlay: pop('0 BROKEN VASES', 0.5, 0.2, -0.06, 0.75, '#3a86ff') }));
  // L6 last Tuesday, Gary had an idea
  S(tw(6), st('chaosKB', { set(lt, u, t) { realG(t, H(-2, 6), 'smile', 0.3); V2.talker(gary, t, 0, 'happy', 'think', 3); }, cam: cam(H(4, 18, 7), H(3, 17, 7), H(-2, 6, 5), 50), overlay: calCardFn('LAST', 'TUESDAY') }));
  S(tw(6, 4), st('chaosKB', { set(lt, u, t) { realG(t, H(-2, 6), 'grin', 0.3); V2.talker(gary, t, 0, 'smug', 'flash', 3); gary.armR.rotation.x = -2.8; }, cam: headCam(gary, 4.4, 0.5, 0.4, 44), overlay: K.all(K.flash(0, 0.2, '255,240,150'), pop('IDEA!', 0.5, 0.2, -0.06, 1.0, '#ffd23f')) }));
  // L7 copied himself
  S(tw(7), st('chaosKB', { set(lt, u, t) { onKey(gary, 'c', t, Math.max(0, Math.sin(lt * 6)) * 1.5, 'grin'); press('c', Math.sin(lt * 6) < 0.1 ? 1 : 0); press('ctrl', 1); select(wpos(gary.body, [0, 0.5, 0]).toArray(), [4, 8, 3]); }, cam: cam([KB[0] - 6, 9, KB[2] + 12], [KB[0] - 5, 9, KB[2] + 11], wkey('c', 4), 50), overlay: pop('COPIED', 0.5, 0.2, -0.06, 1.0, '#3a86ff') }));
  // L8 pasted x3
  const pasteShot = (k0, col, ang) => st('chaosKB', { set(lt, u, t) { onKey(gary, 'v', t, Math.max(0, Math.sin(lt * 8)) * 1.5, 'grin'); press('v', Math.sin(lt * 8) < 0.1 ? 1 : 0); garys(t, { scale: i => (i < k0 ? 1 : i < k0 + 4 ? pin(lt, (i - k0) * 0.1, 0.2) : 0) }); if (lt < 0.7) sparkle.update(lt, H(-8 + k0, 6, 2)); }, cam: orbit(H(0, 2, 3), 20, 8, ang, ang + 0.4, 56, 3), overlay: pop('PASTE', 0.5, 0.2, ang > 1.6 ? 0.08 : -0.08, 0.9 + k0 * 0.02, col) });
  S(tw(8), pasteShot(0, '#2ecc71', 1.2));
  S(tw(8, 3), pasteShot(4, '#7dff7a', 1.7));
  S(tw(8, 5), pasteShot(8, '#2ecc71', 1.3));
  // L9 two hundred Garys
  S(tw(9), st('chaosKB', { set(lt, u, t) { garys(t, { scale: i => pin(lt, i * 0.012, 0.2) }); }, cam: u => ({ p: H(0, mix(40, 50, u), mix(22, 30, u)), l: H(0, 6, 1), fov: 60 }), overlay: counterN(12, 200, ' GARYS', '#7dff7a') }));
  // L10 ate both bakeries
  const munch = (c, i, t) => { V2.talker(c, t, Math.abs(Math.sin(t * 10 + i)) * 0.8, 'happy', 'idle', i); c.armR.rotation.x = -1.8 + Math.sin(t * 10 + i) * 0.3; };
  const bakPos = (i) => { const b = i % 2 ? BK2 : BK1; const a = i * 0.7; return [b[0] - 6 - (i % 5) * 1.4, 0.1, b[2] + Math.sin(a) * 5]; };
  S(tw(10), st('chaosKB', { set(lt, u, t) { bak2.visible = true; garys(t, { pos: bakPos, rot: () => Math.PI / 2, face: 'grin', act: munch }); }, cam: cam(H(-2, 14, 10), H(-1, 12, 10), H(14, -8, 3), 56), overlay: pop('NOM NOM', 0.5, 0.2, -0.06, 1.0, '#f4d6a0') }));
  S(tw(10, 4), st('chaosKB', { set(lt, u, t) { bak2.visible = true; garys(t, { pos: bakPos, rot: () => Math.PI / 2, face: 'grin', act: munch }); }, cam: () => ({ p: H(4, -28, 8), l: H(17, -16, 4), fov: 52 }), overlay: calCardFn('BAKERIES', 'EMPTY', '#c0504d') }));
  // L11 they all said they were the real Gary
  S(tw(11), st('chaosKB', { set(lt, u, t) { garys(t, { act: meMe, face: 'grin' }); }, cam: u => ({ p: H(0, mix(30, 26, u), 6), l: H(0, 8, 4), fov: 56 }), overlay: K.all(pop("I'M GARY", 0.25, 0.25, -0.12, 0.6, '#ffffff'), (ctx, lt, W, H, SC) => pop("NO, I'M GARY", 0.68, 0.33, 0.1, 0.6, '#7dff7a')(ctx, lt - 0.3, W, H, SC), (ctx, lt, W, H, SC) => pop('REAL GARY', 0.4, 0.42, -0.05, 0.6, '#ffd23f')(ctx, lt - 0.6, W, H, SC)) }));
  S(tw(11, 6), st('chaosKB', { set(lt, u, t) { garys(t, { act: meMe, face: 'grin' }); }, cam: () => { const e = wpos(clones[19].head, [0, 0, 0]); return { p: [e.x + 1, e.y - 0.3, e.z + 4.6], l: [e.x, e.y - 0.4, e.z], fov: 50 }; }, overlay: pop('THE REAL ONE', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L12 ran to press Ctrl Z
  S(tw(12), st('chaosKB', { set(lt, u, t) { garys(t, { act: meMe }); const z = mix(30, 8, u); pose(hero, { pos: H(-6, z), rot: Math.PI, face: 'frown', walk: 2.2, t }); }, cam: u => { const z = mix(30, 8, u); return { p: H(-4, z + 8, 7), l: H(-6, z - 6, 3), fov: 56 }; }, overlay: K.all(K.speed, pop('RUN', 0.5, 0.2, -0.06, 1.0, '#ffffff')) }));
  S(tw(12, 7), st('chaosKB', { set(lt, u, t) { pose(hero, { pos: [KB[0] - 2.5, 0.1, KB[2] + 7.6], rot: -2.5, face: 'serious' }); hero.armR.rotation.x = -1.8; }, cam: () => ({ p: [KB[0] - 9, 10, KB[2] + 14], l: [KB[0] - 7.4, 2, KB[2] + 4], fov: 48 }), overlay: comboPop('CTRL + Z', '#ff9f1c') }));
  // L13 one Gary stole the Z
  S(tw(13), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; pose(hero, { pos: [KB[0] - 2.5, 0.1, KB[2] + 7.6], rot: -2.5, face: 'shock' }); }, cam: () => ({ p: [KB[0] - 10, 8, KB[2] + 10], l: [KB[0] - 6, 1.8, KB[2] + 5], fov: 50 }), overlay: pop('NO Z?!', 0.5, 0.2, -0.06, 1.1, '#ff5a5a') }));
  S(tw(13, 5), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; const c = clones[0]; c.root.visible = true; const x = mix(-6, 16, u); pose(c, { pos: H(x, 10), rot: Math.PI / 2, face: 'grin', walk: 2.2, t }); c.armL.rotation.x = -1.6; c.armR.rotation.x = -1.6; zcap.visible = true; zcap.position.copy(wpos(c.body, [0, 2.6, 2.0])); zcap.rotation.set(-1.2, Math.PI / 2, 0); }, cam: u => ({ p: H(mix(-6, 16, u) - 4, 20, 4), l: H(mix(-6, 16, u), 10, 3), fov: 50 }), overlay: pop('THIEF', 0.5, 0.2, 0.06, 1.0, '#ff9f1c') }));
  // L14 found another key: DELETE
  S(tw(14), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; pose(hero, { pos: [KB[0] + mix(-4, 9, u), 2.45, KB[2] - 0.8], rot: Math.PI / 2, face: 'serious', walk: 1.6, t }); }, cam: u => ({ p: [KB[0] + mix(-8, 4, u), 8, KB[2] + 10], l: [KB[0] + mix(-2, 10, u), 2.5, KB[2] - 2], fov: 52 }) }));
  S(tw(14, 4), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; pose(hero, { pos: [KB[0] + 11.4, 2.45, KB[2] - 0.6], rot: Math.PI, face: 'grin' }); hero.armR.rotation.x = -2.6; }, cam: () => ({ p: [KB[0] + 5, 7, KB[2] + 2], l: [KB[0] + 11.4, 2.5, KB[2] - 3.6], fov: 52 }), overlay: K.all(K.flash(0, 0.2, '255,80,80'), pop('DELETE', 0.5, 0.2, -0.06, 1.2, '#e63946')) }));
  // L15-17 deleting Garys
  const delJump = (lt, a) => { onKey(hero, 'del', 0, Math.max(0, Math.sin(clamp((lt - a) / 0.35) * Math.PI)) * 2.0, 'frown'); press('del', lt > a + 0.3 && lt < a + 0.5 ? 1 : 0); };
  const gone = (i, lt, a) => 1 - clamp((lt - a) / 0.2);
  S(tw(15), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; delJump(lt, 0.1); }, cam: () => ({ p: [KB[0] + 5, 8, KB[2] + 6], l: [KB[0] + 11.4, 3.5, KB[2] - 3.6], fov: 52 }) }));
  S(tw(15, 3), st('chaosKB', { set(lt, u, t) { garys(t, { act: meMe, scale: i => (i === 20 ? gone(i, lt, 0.2) : 1) }); if (lt > 0.2) puff.update(lt - 0.2, wpos(clones[20].body, [0, 1, 0]).toArray()); }, cam: () => { const e = wpos(clones[20].head, [0, 0, 0]); return { p: [e.x + 2, e.y + 1, e.z + 9], l: [e.x, e.y - 2, e.z], fov: 50 }; }, overlay: K.all((ctx, lt, W, H) => { if (lt > 0.15 && lt < 0.45) glitch(ctx, lt, W, H); }, (ctx, lt, W, H, SC) => pop('BLIP', 0.5, 0.2, -0.06, 1.0, '#e63946')(ctx, lt - 0.2, W, H, SC)) }));
  S(tw(16), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; delJump(lt % 0.6, 0.05); garys(t, { act: meMe, scale: i => (i === 20 ? 0 : i === 27 ? gone(i, lt, 0.35) : i === 12 ? gone(i, lt, 0.9) : 1) }); }, cam: u => ({ p: H(mix(8, -6, u), 30, 10), l: H(0, 6, 2), fov: 58 }), overlay: K.all((ctx, lt, W, H, SC) => pop('BLIP', 0.35, 0.25, -0.1, 0.8, '#e63946')(ctx, lt - 0.35, W, H, SC), (ctx, lt, W, H, SC) => pop('BLIP', 0.65, 0.3, 0.1, 0.8, '#e63946')(ctx, lt - 0.9, W, H, SC)) }));
  // L17 until only one left
  S(tw(17), st('chaosKB', { set(lt, u, t) { KEYS.z.g.visible = false; garys(t, { act: meMe, scale: i => (i === 21 ? 1 : 1 - clamp((lt - 0.1 - ((i * 7) % NG) * 0.02) / 0.15)) }); }, cam: u => ({ p: H(0, 38, mix(16, 20, u)), l: H(0, 6, 1), fov: 58 }), overlay: K.all((ctx, lt, W, H) => { if (lt < 1.1) glitch(ctx, lt, W, H); }, (ctx, lt, W, H, SC) => pop('ONLY ONE LEFT', 0.5, 0.2, -0.06, 0.8, '#ffffff')(ctx, lt - 1.0, W, H, SC)) }));
  // L18 "I'm the real one"
  const lastG = (t, face = 'grin') => { const c = clones[21]; c.root.visible = true; pose(c, { pos: gspot(21), rot: 0.5, face }); return c; };
  S(tw(18), st('dayKB', { set(lt, u, t) { const c = lastG(t, 'smile'); V2.talker(c, t, mouthAt(t) * 0 + (lt > 0.9 ? K.chat(t, 1) : 0), 'happy', lt > 0.9 ? 'point' : 'idle', 3); }, cam: () => { const e = wpos(clones[21].head, [0, 0, 0]); return { p: [e.x + Math.sin(0.5) * 5, e.y - 0.3, e.z + Math.cos(0.5) * 5], l: [e.x, e.y - 0.5, e.z], fov: 46 }; }, overlay: (ctx, lt, W, H, SC) => pop("I'M THE REAL ONE", 0.5, 0.2, -0.04, 0.7, '#7dff7a')(ctx, lt - 0.9, W, H, SC) }));
  // L19 pretty sure he's not (Z key behind his back)
  S(tw(19), st('dayKB', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'smug', 'think', 4); hero.head.rotation.y = 0.3; }, cam: headCam(hero, 4.6, -0.6, 0.3, 44), overlay: pop('HMM', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(19, 3), st('dayKB', { set(lt, u, t) { const c = lastG(t, 'grin'); c.armL.rotation.x = 0.6; c.armR.rotation.x = 0.6; zcap.visible = true; zcap.position.copy(wpos(c.body, [0, 1.4, -1.6])); zcap.rotation.set(0.3, 0.5, 0.2); }, cam: () => { const p = clones[21].root.position; return { p: [p.x - Math.sin(0.5) * 6 + 1.5, 4.5, p.z - Math.cos(0.5) * 6], l: [p.x, 3, p.z], fov: 46 }; }, overlay: pop('...Z?', 0.5, 0.2, 0.06, 1.0, '#ff9f1c') }));
  // L20 he's nicer, we kept him
  S(tw(20), st('dayKB', { set(lt, u, t) { pose(grandma, { pos: NAN, rot: 0.2, face: 'grin' }); catsAt(t, 12); const c = clones[21]; c.root.visible = true; pose(c, { pos: [NAN[0] + 3, 0.1, NAN[2] + 1.5], rot: -1.2, face: 'grin' }); V2.talker(c, t, 0, 'happy', 'wave', 3); c.armR.rotation.x = -1.4; }, cam: cam(H(-2, 26, 6), H(-3, 25, 6), [NAN[0] + 1.5, 3.5, NAN[2]], 50), overlay: pop('NICER', 0.5, 0.2, -0.06, 1.0, '#7dff7a') }));
  S(tw(20, 3), st('dayKB', { set(lt, u, t) { life(t, 'grin'); const c = clones[21]; c.root.visible = true; pose(c, { pos: H(3, 11), rot: 0, face: 'grin', cheer: true, t }); }, cam: u => ({ p: H(3, 17.5, 5.5), l: H(3, 11, 4.5), fov: 54 }), overlay: pop('KEPT', 0.5, 0.2, 0.06, 1.0, '#ffd23f') }));
  // L21-22 CTA
  S(tw(21), st('dayKB', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 6); }, cam: faceCam(hero, 4.6, 0.2, 50, 0.9), overlay: K.follow(0.05) }));
  S(tw(22), st('dayKB', { set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'both', 7); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 1.5, e.z], fov: 52 }; }, overlay: (ctx, lt, W, H, SC) => K.card(['Comment:', 'which key would', 'YOU steal?'], '#ffffff', '#1b1b1b', 0.22, 640)(ctx, Math.min(lt, 1.5), W, H, SC) }));

  function counter2(label, col) { return (ctx, lt, W, H, SC) => pop(`${lt < 0.2 ? 1 : 2} ${label}`, 0.5, 0.2, 0, 0.85, col)(ctx, 0.5, W, H, SC); }
  function counterN(n0, n1, label, col) { return (ctx, lt, W, H, SC) => pop(`${Math.round(mix(n0, n1, clamp(lt / 0.9)))}${label}`, 0.5, 0.2, 0, 0.9, col)(ctx, 0.5, W, H, SC); }
  function calCardFn(top, big, col = '#e63946') { return (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2) return; ctx.save(); ctx.translate(W / 2, H * 0.27); const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.scale(s, s); ctx.rotate(-0.05); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-230 * SC, -150 * SC, 460 * SC, 300 * SC, 30 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-230 * SC, -150 * SC, 460 * SC, 90 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${60 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(top, 0, -104 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${100 * SC}px Fredoka`; ctx.fillText(big, 0, 40 * SC); ctx.restore(); }; }

  return K.finalize(['keyboard', 'three', 'control', 'copy', 'paste', 'undo', 'bakery', 'two', 'bakeries', 'cat', 'twelve', 'mistake', 'vase', 'gary', 'idea', 'copied', 'himself', 'pasted', 'hundred', 'garys', 'ate', 'real', 'ran', 'stolen', 'z', 'delete', 'vanished', 'another', 'one', 'left', 'nicer', 'kept', 'follow', 'comment', 'steal'], () => { keep.forEach(o => (o.visible = true)); Object.values(KEYS).forEach(k => { k.g.position.y = 0; k.g.visible = true; }); bak2.visible = false; bak2.scale.setScalar(1); [gary, hero, grandma, ...folk, ...clones].forEach(c => { c.root.rotation.set(0, 0, 0); c.root.scale.setScalar(1); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); for (const k of ['R-56', 'R-40']) if (houses[k]) houses[k].visible = false; });
}
