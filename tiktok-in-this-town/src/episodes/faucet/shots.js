// Episode: "the rain comes from one giant faucet in the sky" — Gary floods the town. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.drizzle = { top: '#6a8aa8', bot: '#c8d8e4', sun: '#e8eef4', sunI: 1.8, hs: '#c8d4e0', hg: '#5a6a50', hI: 1.25, fog: '#b8c8d4', elev: 0.9, az: 0.4, night: false, exp: 1.06 };
  PRESETS.stormF = { top: '#1a2230', bot: '#4a5a6a', sun: '#9aa8b8', sunI: 0.9, hs: '#6a7a8a', hg: '#2a3028', hI: 1.15, fog: '#3a4654', elev: 0.9, az: 0.4, night: true, exp: 1.25 };
  PRESETS.sunnyF = { top: '#2f86e6', bot: '#dff2ff', sun: '#fff4dc', sunI: 3.0, hs: '#e4f2ff', hg: '#7c9f5a', hI: 1.25, fog: '#d8ecff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const keep = [];
  // ================================================================= the faucet in the sky
  const FY = 46; const FC = H(0, -22, FY);
  const chrome = new THREE.MeshStandardMaterial({ color: '#d8dde4', metalness: 0.85, roughness: 0.18 });
  const faucet = new THREE.Group(); faucet.position.set(...FC); scene.add(faucet);
  mesh(new THREE.CylinderGeometry(1.6, 1.6, 10, 20), chrome, 0, 0, -5, faucet).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(1.9, 18, 14), chrome, 0, 0, 0.2, faucet);
  mesh(new THREE.CylinderGeometry(1.5, 1.2, 4, 20), chrome, 0, -2.6, 0.2, faucet);
  mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.4, 20), M('#3a3a44', { metalness: 0.5 }), 0, -4.7, 0.2, faucet);
  const handle = new THREE.Group(); handle.position.set(0, 2.2, -4); faucet.add(handle); mesh(new THREE.CylinderGeometry(0.4, 0.4, 2, 10), chrome, 0, 0, 0, handle); for (const r of [0, Math.PI / 2]) { const b = mesh(rb(6, 0.6, 0.6, 0.25), chrome, 0, 1.1, 0, handle); b.rotation.y = r; } mesh(new THREE.SphereGeometry(0.7, 12, 10), M('#3a86ff'), 0, 1.6, 0, handle);
  const looseHandle = prop(new THREE.Group()); scene.add(looseHandle); for (const r of [0, Math.PI / 2]) { const b = mesh(rb(6, 0.6, 0.6, 0.25), chrome, 0, 0, 0, looseHandle); b.rotation.y = r; } mesh(new THREE.SphereGeometry(0.7, 12, 10), M('#3a86ff'), 0, 0.5, 0, looseHandle);
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#f4f6fa', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.15 });
  const cloud = (p, s = 1, n = 9) => { const g = new THREE.Group(); g.position.set(...p); g.scale.setScalar(s); scene.add(g); const r = rand(Math.floor(p[0] * 3 + p[2])); for (let i = 0; i < n; i++) mesh(new THREE.SphereGeometry(2.4 + r() * 1.8, 12, 10), cloudMat, (r() - 0.5) * 12, (r() - 0.5) * 2, (r() - 0.5) * 8, g); return g; };
  const deck = new THREE.Group(); deck.position.set(FC[0], FY - 1.5, FC[2] - 9); scene.add(deck); mesh(new THREE.CylinderGeometry(9, 9, 1.2, 28), cloudMat, 0, 0, 0, deck); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; mesh(new THREE.SphereGeometry(2.4, 12, 10), cloudMat, Math.cos(a) * 8.5, 0.2, Math.sin(a) * 8.5, deck); }
  const DK = [FC[0], FY - 0.8, FC[2] - 9];
  cloud([FC[0] + 34, FY + 3, FC[2] - 4], 1.4); cloud([FC[0] - 36, FY + 1, FC[2] - 2], 1.2); cloud([FC[0] + 4, FY + 8, FC[2] - 40], 1.5);
  // ladder from the street to the cloud deck
  const LAD = H(-9, -31, 0); { const g = new THREE.Group(); g.position.set(...LAD); scene.add(g); for (const x of [-1, 1]) mesh(new THREE.BoxGeometry(0.25, FY, 0.25), M('#c8a46a'), x, FY / 2, 0, g); for (let y = 1; y < FY; y += 1.2) mesh(new THREE.BoxGeometry(2, 0.18, 0.18), M('#c8a46a'), 0, y, 0, g); }
  // water stream + rain
  const stream = prop(mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#6ec6ff', transparent: true, opacity: 0.7, roughness: 0.05, emissive: '#2a8ad0', emissiveIntensity: 0.25, side: THREE.DoubleSide }), 0, 0, 0)); scene.add(stream);
  const setStream = (r, bottom = 0) => { stream.visible = r > 0.01; const top = FY - 4.9; stream.position.set(FC[0], (top + bottom) / 2, FC[2] + 0.2); stream.scale.set(r, top - bottom, r); };
  const rains = [0, 1, 2].map(() => L.burst(160, '#9fc8ff', 0.09, 18, -4, 30, 1.6));
  const rain = (lt, amt = 1, y = 40) => rains.slice(0, Math.max(1, Math.round(amt * 3))).forEach((b, i) => b.update((lt * 0.9 + i * 0.53) % 1.6, H((i - 1) * 10, (i % 2) * 8, y)));
  const splashB = L.burst(60, '#bfe9ff', 0.3, 8, 12, 22, 1.2);
  // flood
  const flood = prop(mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: '#3a9ad8', transparent: true, opacity: 0.82, roughness: 0.08, emissive: '#0a4a7a', emissiveIntensity: 0.3 }), 0, 0, 0)); flood.rotation.x = -Math.PI / 2; scene.add(flood);
  const setFlood = (h) => { flood.visible = h > 0.05; flood.position.set(SQ[0], h, SQ[2]); };
  const float = (o, x, z, h, t, i) => { o.position.set(...H(x, z, h + Math.sin(t * 2 + i) * 0.25)); o.rotation.z = Math.sin(t * 1.6 + i) * 0.08; o.rotation.x = Math.cos(t * 1.3 + i) * 0.06; };
  const bakery = new THREE.Group(); scene.add(bakery); mesh(rb(8, 6, 7, 0.2), M('#f4d6a0'), 0, 3, 0, bakery); mesh(new THREE.ConeGeometry(6.2, 2.4, 4), M('#c0504d'), 0, 7.2, 0, bakery).rotation.y = Math.PI / 4; const bsg = L.board(5, 1.2, (c, w, h) => { c.fillStyle = '#c0504d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 100px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAKERY', w / 2, h / 2 + 4); }); bakery.add(bsg); bsg.position.set(0, 5.2, 3.55); keep.push(bsg); bakery.visible = false;
  const tub = prop(new THREE.Group()); scene.add(tub); mesh(rb(4.4, 1.6, 2.4, 0.6), M('#ffffff'), 0, 0.8, 0, tub); for (const [x, z] of [[-1.8, -0.9], [1.8, -0.9], [-1.8, 0.9], [1.8, 0.9]]) mesh(new THREE.SphereGeometry(0.25, 8, 6), M('#e8c547'), x, -0.1, z, tub);
  const duck = prop(new THREE.Group()); scene.add(duck); mesh(new THREE.SphereGeometry(3.4, 20, 14), M('#ffd23f', { roughness: 0.3 }), 0, 2.2, 0, duck).scale.set(1.3, 0.8, 1); mesh(new THREE.SphereGeometry(2.0, 18, 14), M('#ffd23f', { roughness: 0.3 }), 0, 5.2, 2.6, duck); mesh(new THREE.ConeGeometry(0.8, 2, 10), M('#ff8c1a'), 0, 5.0, 4.8, duck).rotation.x = Math.PI / 2; for (const x of [-0.8, 0.8]) mesh(new THREE.SphereGeometry(0.3, 8, 6), M('#1b1b1b'), x, 5.8, 4.3, duck);
  const mic = prop(mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.9, 8), M('#2b2b2b'), 0, 0, 0)); scene.add(mic);
  const tapes = Array.from({ length: 12 }, (_, i) => { const t = prop(mesh(new THREE.TorusGeometry(1.75, 0.35, 8, 24), M('#9aa0a8', { metalness: 0.4, roughness: 0.5 }), 0, 0, 0)); scene.add(t); return t; });
  const roll = prop(mesh(new THREE.TorusGeometry(0.5, 0.25, 8, 16), M('#9aa0a8', { metalness: 0.4 }), 0, 0, 0)); scene.add(roll);
  const drop = prop(mesh(new THREE.SphereGeometry(0.45, 12, 10), new THREE.MeshStandardMaterial({ color: '#6ec6ff', roughness: 0.05, emissive: '#2a8ad0', emissiveIntensity: 0.3 }), 0, 0, 0)); drop.scale.set(1, 1.4, 1); scene.add(drop);
  const sparks = L.burst(40, '#ffe14d', 0.15, 8, 6, 14, 0.8, true);
  // people
  const pete = V2.makeChar2({ skin: '#f1c27d', shirt: '#e63946', overalls: '#2a6fdb', pants: '#2a6fdb', hair: 'short', hairColor: '#3b2412', cap: '#e63946', beard: '#3b2412', shoes: '#3b2412', sole: '#1b1b1b', face: 'grin' }); prop(pete.root);
  const extras = K.extras(6, 3, 'smile');
  const folk = [...crowd, ...extras];
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -12 + (i % 5) * 5; const z = ((tt * 1.8 * dir + i * 7) % 36 + 36) % 36 - 4; return [x, z, dir]; };
  const life = (tt, umb = false) => folk.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: umb ? 'tired' : 'smile', walk: 1.2, t: tt + i * 0.37 }); if (umb) { c.armR.rotation.x = -2.4; c.armR.rotation.z = 0.4; c.armL.rotation.x = -2.4; c.armL.rotation.z = -0.4; } else V2.talker(c, tt, K.chat(tt, i), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); });
  const swim = (t, h) => folk.forEach((c, i) => { const [x, z] = lane(i, 2); pose(c, { pos: H(x + Math.sin(t * 0.6 + i) * 2, z + Math.cos(t * 0.5 + i) * 2, h - 4.2), rot: t * 0.3 + i, face: 'shock' }); c.armL.rotation.z = -2.2 - Math.sin(t * 8 + i) * 0.6; c.armR.rotation.z = 2.2 + Math.sin(t * 8 + i + 1) * 0.6; });
  const onDeck = (c, t, x = -3, face = 'grin') => { pose(c, { pos: [DK[0] + x, DK[1], DK[2] + 6.6], rot: 0, face }); };
  const atHandle = (c, t, face = 'grin') => { const hp = handle.getWorldPosition(new THREE.Vector3()); pose(c, { pos: [hp.x - 4.2, FY + 0.2, hp.z], rot: Math.PI / 2, face }); };
  const lightningF = (k0) => (ctx, lt, W, H) => { const k = lt - k0; if (k < 0 || k > 0.25) return; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - k / 0.25)})`; ctx.fillRect(0, 0, W, H); };
  const turnCard = (ctx, lt, W, H, SC) => { if (lt < 0) return; ctx.save(); ctx.translate(W / 2, H * 0.26); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-330 * SC, -110 * SC, 660 * SC, 220 * SC, 40 * SC); ctx.fill(); ctx.stroke(); ctx.lineWidth = 14 * SC; ctx.strokeStyle = '#3a86ff'; for (const [s, txt] of [[-1, 'OFF?'], [1, 'ON?']]) { ctx.beginPath(); ctx.arc(s * 160 * SC, -10 * SC, 60 * SC, s > 0 ? -2.6 : -0.6, s > 0 ? 0.6 : 2.6, s < 0); ctx.stroke(); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${46 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.fillText(txt, s * 160 * SC, 90 * SC); } ctx.fillStyle = '#e63946'; ctx.font = `700 ${80 * SC}px Fredoka`; ctx.fillText('?', 0, 20 * SC); ctx.restore(); };
  const counter = (n0, n1, label, col = '#ffffff') => (ctx, lt, W, H, SC) => pop(`${Math.round(mix(n0, n1, clamp(lt / 1.2)))} ${label}`, 0.5, 0.2, 0, 0.9, col)(ctx, 0.5, W, H, SC);

  // ================================================================= shots
  const street = (light, o) => ({ light, center: SQ, span: 40, fog: [70, 400], ...o });
  const sky = (light, o) => ({ light, center: FC, span: 40, fog: [90, 500], ...o });
  // L0
  S(0, street('drizzle', { set(lt, u, t) { life(t); rain(t, 0.4); setStream(0.25, 0); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'happy', 'point', 1); }, cam: faceCam(hero, 5, 0.4, 54, 0.8) }));
  S(tw(0, 7), street('drizzle', { set(lt, u, t) { life(t); rain(t, 0.4); setStream(0.25, 0); }, cam: u => ({ p: H(2, 22, 14), l: H(0, -22, mix(14, FY, ease(u))), fov: 60 }), overlay: pop('GIANT FAUCET', 0.5, 0.2, -0.06, 0.8, '#d8dde4') }));
  // L1 Pete the plumber
  S(tw(1), sky('drizzle', { set(lt, u, t) { setStream(0.25, 0); atHandle(pete, t, 'grin'); V2.talker(pete, t, 0, 'happy', 'flash', 2); }, cam: headCam(pete, 5, 0.8, 0.4, 46), overlay: pop('PETE', 0.5, 0.2, -0.06, 1.0, '#e63946') }));
  S(tw(1, 6), sky('drizzle', { set(lt, u, t) { setStream(0.25, 0); atHandle(pete, t, 'grin'); pete.armR.rotation.x = -2.4; }, cam: orbit([FC[0], FY + 2, FC[2] - 3], 18, FY + 6, 0.6, 1.4, 54), overlay: pop('ONLY HIM', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L2 little twist = drizzle, half a turn = thunderstorm
  S(tw(2), sky('drizzle', { set(lt, u, t) { atHandle(pete, t, 'grin'); pete.armR.rotation.x = -2.4; handle.rotation.y = easeOut(clamp(lt / 0.5)) * 0.4; setStream(0.25, 0); }, cam: () => { const hp = handle.getWorldPosition(new THREE.Vector3()); return { p: [hp.x + 4, hp.y + 5, hp.z + 4], l: [hp.x, hp.y + 1, hp.z], fov: 46 }; } }));
  S(tw(2, 3), street('drizzle', { set(lt, u, t) { life(t, true); rain(t, 0.4); }, cam: cam(H(-6, 22, 8), H(-5, 21, 8), H(0, 4, 3), 54), overlay: pop('DRIZZLE', 0.5, 0.2, -0.06, 0.9, '#9fc8ff') }));
  S(tw(2, 5), sky('stormF', { set(lt, u, t) { atHandle(pete, t, 'grin'); pete.armR.rotation.x = -2.4; handle.rotation.y = 0.4 + easeOut(clamp(lt / 0.5)) * 2.6; setStream(0.7, 0); }, cam: () => { const hp = handle.getWorldPosition(new THREE.Vector3()); return { p: [hp.x + 4, hp.y + 5, hp.z + 4], l: [hp.x, hp.y + 1, hp.z], fov: 46 }; } }));
  S(tw(2, 8), street('stormF', { set(lt, u, t) { life(t * 1.6, true); rain(t, 1); }, cam: cam(H(-10, 24, 10), H(-8, 22, 10), H(0, 0, 4), 58), shake: 0.1, overlay: K.all(lightningF(0.1), lightningF(0.6), pop('THUNDERSTORM', 0.5, 0.2, 0.06, 0.75, '#ffffff')) }));
  // L3 40 years
  S(tw(3), sky('sunnyF', { set(lt, u, t) { atHandle(pete, t, 'grin'); V2.talker(pete, t, 0, 'happy', 'idle', 2); pete.armR.rotation.z = 2.6 + Math.sin(t * 10) * 0.2; }, cam: orbit([FC[0], FY + 2, FC[2] - 3], 14, FY + 4, 2.0, 3.0, 52), overlay: counter(0, 40, 'YEARS', '#ffd166') }));
  // L4 dentist; nephew Gary
  S(tw(4), sky('sunnyF', { set(lt, u, t) { onDeck(pete, t, mix(0, -6, u), 'sad'); pete.root.rotation.y = -Math.PI / 2; pose(pete, { pos: [DK[0] - 2 - u * 5, DK[1], DK[2] + 6], rot: -Math.PI / 2, face: 'sad', walk: 1.2, t }); V2.talker(pete, t, 0, 'worried', 'idle', 2); pete.armR.rotation.x = -2.6; pete.armR.rotation.z = -0.6; }, cam: cam([DK[0] + 4, DK[1] + 4, DK[2] + 16], [DK[0] + 3, DK[1] + 4, DK[2] + 15], [DK[0] - 3, DK[1] + 3, DK[2] + 6], 52), overlay: pop('DENTIST', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(4, 6), sky('sunnyF', { set(lt, u, t) { atHandle(gary, t, 'grin'); V2.talker(gary, t, mouthAt(t) * 0 + 0.3, 'smug', 'flash', 3); gary.root.position.y += Math.abs(Math.sin(t * 6)) * 0.3; }, cam: headCam(gary, 4.6, 0.6, 0.4, 44), overlay: (ctx, lt, W, H, SC) => pop('GARY', 0.5, 0.2, 0.06, 1.0, '#ffd166')(ctx, lt - (tw(4, 12) - tw(4, 6)), W, H, SC) }));
  // L5 which way is off?
  S(tw(5), sky('sunnyF', { set(lt, u, t) { atHandle(gary, t, 'open'); V2.talker(gary, t, 0, 'worried', 'think', 3); gary.head.rotation.y = Math.sin(t * 3) * 0.4; }, cam: headCam(gary, 5, -0.8, 0.4, 46), overlay: turnCard }));
  // L6 wrong way, all the way
  S(tw(6), sky('sunnyF', { set(lt, u, t) { atHandle(gary, t, 'grin'); gary.armR.rotation.x = -2.4; handle.rotation.y = 0.3 + lt * 8; setStream(0.25 + clamp(lt) * 1.2, 0); }, cam: () => { const hp = handle.getWorldPosition(new THREE.Vector3()); return { p: [hp.x + 4, hp.y + 5, hp.z + 4], l: [hp.x, hp.y + 1, hp.z], fov: 46 }; }, overlay: pop('WRONG WAY', 0.5, 0.2, -0.06, 0.8, '#ff5a5a') }));
  S(tw(6, 6), street('stormF', { set(lt, u, t) { setStream(2.6, 0); splashB.update((lt * 1.5) % 1.2, H(0, -22, 0.5)); rain(t, 1); life(t * 2, true); }, cam: u => ({ p: H(3, 26, 16), l: H(0, -22, mix(6, 30, ease(u))), fov: 62 }), shake: 0.2, overlay: K.all(lightningF(0.2), pop('ALL THE WAY', 0.5, 0.2, 0.06, 0.8, '#3a86ff')) }));
  // L7 rivers; bakery floats away
  const flooded = (t, h = 3.2) => { setStream(2.6, 0); rain(t, 1, 30); setFlood(h); swim(t, h); };
  S(tw(7), street('stormF', { set(lt, u, t) { flooded(t, mix(0.5, 3.2, clamp(lt / 1.2))); }, cam: u => ({ p: H(-18, 30, 10), l: H(0, 0, 2), fov: 60 }), overlay: pop('RIVERS', 0.5, 0.2, -0.06, 0.9, '#6ec6ff') }));
  S(tw(7, 3), street('stormF', { set(lt, u, t) { flooded(t); bakery.visible = true; float(bakery, mix(-16, 4, u), 8, 0.6, t, 1); bakery.rotation.y = t * 0.3; }, cam: cam(H(-4, 30, 5), H(-3, 29, 5), H(-6, 8, 4), 56), overlay: pop('BAKERY', 0.5, 0.2, 0.06, 0.8, '#f4d6a0') }));
  // L8 grandma shopping in a bathtub
  S(tw(8), street('stormF', { set(lt, u, t) { flooded(t); tub.visible = true; float(tub, mix(8, -2, u), 14, 3.1, t, 2); tub.rotation.y = -Math.PI / 2; pose(grandma, { pos: [tub.position.x, tub.position.y + 0.2, tub.position.z], rot: -Math.PI / 2, face: 'grin', sit: true }); grandma.root.position.y -= 1.2; grandma.armR.rotation.x = -1.2 + Math.sin(t * 6) * 0.6; grandma.armL.rotation.x = -1.2 - Math.sin(t * 6) * 0.6; }, cam: () => ({ p: [tub.position.x - 1, 6.5, tub.position.z + 9], l: [tub.position.x, 4.5, tub.position.z], fov: 50 }), overlay: pop('BATHTUB', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  // L9 mayor's speech from a giant rubber duck
  S(tw(9), street('stormF', { set(lt, u, t) { flooded(t); duck.visible = true; float(duck, -6, 4, 2.4, t, 3); duck.rotation.y = 0.4; pose(mayor, { pos: [duck.position.x, duck.position.y + 3.6, duck.position.z - 0.5], rot: 0.4, face: 'grin' }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'both', 4); mayor.armR.rotation.x = -2.2 + Math.sin(t * 5) * 0.4; mic.visible = true; mic.position.copy(wpos(mayor.armL, [0, -2.1, 0.4])); }, cam: cam(H(4, 22, 7), H(3, 21, 7), H(-6, 4, 6), 54), overlay: pop('RUBBER DUCK', 0.5, 0.2, 0.06, 0.8, '#ffd23f') }));
  S(tw(9, 4), street('stormF', { set(lt, u, t) { flooded(t); duck.visible = true; float(duck, -6, 4, 2.4, t, 3); duck.rotation.y = 0.4; pose(mayor, { pos: [duck.position.x, duck.position.y + 3.6, duck.position.z - 0.5], rot: 0.4, face: 'grin' }); V2.talker(mayor, t, K.chat(t, 4), 'happy', 'both', 4); }, cam: headCam(mayor, 4.6, 0.5, 0.3, 46) }));
  // L10 handle snapped off
  S(tw(10), sky('stormF', { set(lt, u, t) { setStream(2.6, 0); atHandle(gary, t, 'frown'); gary.armR.rotation.x = -2.4; gary.armL.rotation.x = -2.4; gary.body.rotation.x = -0.3 + Math.sin(t * 12) * 0.1; handle.rotation.y = Math.sin(t * 18) * 0.15; }, cam: headCam(gary, 5, 0.8, 0.6, 46), overlay: pop('*UGH*', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(10, 5), sky('stormF', { set(lt, u, t) { setStream(3.2, 0); atHandle(gary, t, 'shock'); const snap = lt > 0.35; handle.visible = !snap; if (snap) { looseHandle.visible = true; looseHandle.position.copy(wpos(gary.armR, [0, -2.0, 0.6])); gary.armR.rotation.x = -1.2; gary.root.position.x -= Math.min(1, (lt - 0.35) * 3) * 1.5; sparks.update(lt - 0.35, handle.getWorldPosition(new THREE.Vector3()).toArray()); splashB.update((lt - 0.35) % 1.2, handle.getWorldPosition(new THREE.Vector3()).toArray()); } }, cam: cam([FC[0] - 9, FY + 5, FC[2] + 2], [FC[0] - 8.5, FY + 5, FC[2] + 1.5], [FC[0] - 2, FY + 2, FC[2] - 4], 54), shake: 0.15, overlay: (ctx, lt, W, H, SC) => { if (lt > 0.35) pop('SNAP!', 0.5, 0.22, -0.08, 1.2, '#ff5a5a')(ctx, lt - 0.35, W, H, SC); } }));
  // L11 climbed the cloud ladder
  S(tw(11), street('stormF', { set(lt, u, t) { rain(t, 1, 30); setFlood(3.2); const y = mix(4, 30, clamp(lt / 1.8)); pose(hero, { pos: [LAD[0], y, LAD[2] + 0.6], rot: Math.PI, face: 'frown' }); hero.armL.rotation.x = -2.6 + Math.sin(t * 14) * 0.5; hero.armR.rotation.x = -2.6 - Math.sin(t * 14) * 0.5; hero.legL.rotation.x = -0.6 * Math.max(0, Math.sin(t * 14)); hero.legR.rotation.x = -0.6 * Math.max(0, -Math.sin(t * 14)); }, cam: u => { const y = mix(4, 30, clamp(u * 1.1)); return { p: [LAD[0] + 7, y + 1, LAD[2] + 8], l: [LAD[0], y + 2.5, LAD[2]], fov: 58 }; }, overlay: K.all(K.speed, pop('CLIMB', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  // L12 duct tape
  S(tw(12), sky('stormF', { set(lt, u, t) { setStream(3.2, 0); handle.visible = false; pose(hero, { pos: [FC[0] - 4.5, FY + 0.2, FC[2] - 1], rot: Math.PI / 2, face: 'smug' }); V2.talker(hero, t, mouthAt(t), 'smug', 'flash', 5); roll.visible = true; roll.position.copy(wpos(hero.armR, [0, -2.1, 0.5])); roll.rotation.y = Math.PI / 2; }, cam: headCam(hero, 4.6, 0.6, 0.2, 44), overlay: pop('DUCT TAPE', 0.5, 0.2, -0.06, 1.0, '#9aa0a8') }));
  // L13 forty rolls
  S(tw(13), sky('stormF', { set(lt, u, t) { handle.visible = false; const n = Math.floor(clamp(lt / 1.4) * 12); setStream(Math.max(0.05, 3.2 * (1 - n / 12)), 0); tapes.forEach((tp, i) => { tp.visible = i < n; tp.position.set(FC[0], FY - 1.4 - i * 0.28, FC[2] + 0.2); tp.rotation.set(Math.PI / 2 + Math.sin(i) * 0.15, 0, i); }); const a = t * 5; pose(hero, { pos: [FC[0] + Math.cos(a) * 3.6, FY - 6.5, FC[2] + 0.2 + Math.sin(a) * 3.6], rot: -a, face: 'frown' }); hero.armL.rotation.x = -1.4; hero.armR.rotation.x = -1.4; roll.visible = true; roll.position.copy(wpos(hero.armR, [0, -2.1, 0.5])); }, cam: orbit([FC[0], FY - 3, FC[2]], 12, FY - 1, 0.4, 2.2, 54), overlay: counter(0, 40, 'ROLLS', '#d8dde4') }));
  // L14 it worked; rain stopped
  S(tw(14), sky('sunnyF', { set(lt, u, t) { handle.visible = false; tapes.forEach((tp, i) => { tp.visible = true; tp.position.set(FC[0], FY - 1.4 - i * 0.28, FC[2] + 0.2); tp.rotation.set(Math.PI / 2 + Math.sin(i) * 0.15, 0, i); }); onDeck(hero, t, 2, 'grin'); hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; hero.root.position.y += Math.abs(Math.sin(t * 7)) * 0.5; }, cam: cam([FC[0] + 10, FY + 3, FC[2] + 8], [FC[0] + 9, FY + 3, FC[2] + 7], [FC[0], FY - 2, FC[2]], 54), overlay: pop('IT WORKED', 0.5, 0.2, -0.06, 0.9, '#7dff7a') }));
  S(tw(14, 3), street('sunnyF', { set(lt, u, t) { setFlood(3.2 - lt * 0.5); swim(t * 0.5, 3.2); }, cam: u => ({ p: H(10, 26, 4), l: H(0, -10, mix(6, 30, ease(u))), fov: 58 }), overlay: pop('STOPPED', 0.5, 0.2, 0.06, 0.9, '#ffd166') }));
  // L15 dried out in two days
  S(tw(15), street('sunnyF', { set(lt, u, t) { const k = clamp(lt / 1.2); setFlood(3.2 * (1 - k)); bakery.visible = true; float(bakery, -10, 26, (1 - k) * 0.6, t, 1); if (k > 0.8) life(t); }, cam: orbit([SQ[0], 3, SQ[2] + 6], 26, 10, 0.4, 1.6, 58), overlay: counter(0, 2, 'DAYS', '#ffd166') }));
  // L16 still drips every Tuesday on Gary's head
  const tuesday = (ctx, lt, W, H, SC) => { if (lt < 0) return; ctx.save(); ctx.translate(W / 2, H * 0.27); const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.scale(s, s); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 8 * SC; ctx.beginPath(); ctx.roundRect(-200 * SC, -150 * SC, 400 * SC, 300 * SC, 30 * SC); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e63946'; ctx.fillRect(-200 * SC, -150 * SC, 400 * SC, 90 * SC); ctx.fillStyle = '#fff'; ctx.font = `700 ${60 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TUESDAY', 0, -104 * SC); ctx.fillStyle = '#1b1b1b'; ctx.font = `700 ${120 * SC}px Fredoka`; ctx.fillText('DRIP', 0, 40 * SC); ctx.restore(); };
  S(tw(16), sky('sunnyF', { set(lt, u, t) { handle.visible = false; tapes.forEach((tp, i) => { tp.visible = true; tp.position.set(FC[0], FY - 1.4 - i * 0.28, FC[2] + 0.2); tp.rotation.set(Math.PI / 2 + Math.sin(i) * 0.15, 0, i); }); drop.visible = true; const k = (lt * 0.8) % 1; drop.position.set(FC[0], FY - 5.0 - k * k * 6, FC[2] + 0.2); drop.scale.set(1, 1.4 + (k < 0.2 ? (0.2 - k) * 3 : 0), 1); }, cam: () => ({ p: [FC[0] + 3, FY - 10, FC[2] + 9], l: [FC[0], FY - 6, FC[2] + 0.2], fov: 50 }), overlay: pop('DRIP', 0.5, 0.2, -0.06, 0.9, '#6ec6ff') }));
  S(tw(16, 5), street('sunnyF', { set(lt, u, t) { life(t); }, cam: u => ({ p: H(6, 24, 9), l: H(0, 0, 3), fov: 56 }), overlay: tuesday }));
  S(tw(16, 7), street('sunnyF', { set(lt, u, t) { pose(gary, { pos: H(0, -22), rot: 0.2, face: 'smile' }); const k = clamp((lt - 0.2) / 0.5); drop.visible = k < 1; drop.position.copy(wpos(gary.head, [0, 1.4 + (1 - k) * 12, 0])); if (k >= 1) { V2.talker(gary, t, 0.5, 'shock', 'idle', 6); gary.head.rotation.x = 0.2; gary.root.rotation.z = Math.sin(t * 30) * 0.03; splashB.update((lt - 0.7) * 0.6, wpos(gary.head, [0, 1.4, 0]).toArray()); } else V2.talker(gary, t, 0, 'smile', 'idle', 6); }, cam: headCam(gary, 4.4, 0.4, 0.6, 44), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.7) pop('PLIP', 0.5, 0.22, -0.06, 1.0, '#6ec6ff')(ctx, lt - 0.7, W, H, SC); } }));
  // L17 CTA
  S(tw(17), street('sunnyF', { set(lt, u, t) { life(t); pose(hero, { pos: H(14, 10), rot: -0.4, face: 'smile' }); K.T(hero, t, 'smug', 'point', 7); }, cam: faceCam(hero, 4.4, 0, 50, 0.9), overlay: K.follow(0.05) }));

  return K.finalize(['rain', 'faucet', 'sky', 'pete', 'plumber', 'twist', 'drizzle', 'thunderstorm', 'forty', 'years', 'dentist', 'gary', 'off', 'wrong', 'rivers', 'bakery', 'bathtub', 'mayor', 'duck', 'snapped', 'ladder', 'duct', 'tape', 'rolls', 'worked', 'stopped', 'two', 'days', 'drips', 'tuesday', 'head', 'follow'], () => { keep.forEach(o => (o.visible = true)); handle.visible = true; handle.rotation.y = 0; bakery.visible = false; setFlood(0); });
}
