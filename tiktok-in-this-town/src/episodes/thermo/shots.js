// Episode: "the weather is controlled by one giant thermostat" — Brenda leaves Gary in charge. v2, fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.heatT = { top: '#e9733b', bot: '#ffd08a', sun: '#ffcf90', sunI: 3.4, hs: '#ffe0b0', hg: '#9a6a30', hI: 1.35, fog: '#ffbf80', elev: 1.1, az: 0.3, night: false, exp: 1.14 };
  PRESETS.coldT = { top: '#6a8ab0', bot: '#e8f4ff', sun: '#e8f0ff', sunI: 1.6, hs: '#e0ecff', hg: '#8aa0b8', hI: 1.4, fog: '#dfeaf6', elev: 0.7, az: 0.3, night: false, exp: 1.08 };
  PRESETS.tropT = { top: '#00a8e8', bot: '#bff6ff', sun: '#fff4d0', sunI: 3.0, hs: '#d8f6ff', hg: '#c8b070', hI: 1.3, fog: '#c8f0ff', elev: 1.0, az: 0.4, night: false, exp: 1.1 };
  const SQ = [0, 0, -40];
  const H = (x, z) => [SQ[0] + x, 0.1, SQ[2] + z];
  const Y = (p, y) => [p[0], y, p[2]];
  const keep = [];
  // ================================================================= THE THERMOSTAT BOOTH
  const BO = H(10, -6);
  const dialTex = canvasTex(512, 512, (g) => { g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); const zone = (a0, a1, col) => { g.strokeStyle = col; g.lineWidth = 60; g.beginPath(); g.arc(256, 256, 200, a0, a1); g.stroke(); }; const A0 = Math.PI * 0.75, span = Math.PI * 1.5; zone(A0, A0 + span * 0.35, '#4cc9f0'); zone(A0 + span * 0.35, A0 + span * 0.62, '#7dd87d'); zone(A0 + span * 0.62, A0 + span, '#e63946'); zone(A0 + span, A0 + span + 0.5, '#c77dff'); g.fillStyle = '#1b1b1b'; g.font = '700 46px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['-40', 0], ['0', 0.45], ['21', 0.68], ['50', 1]].forEach(([s, k]) => { const a = A0 + span * k; g.fillText(s, 256 + Math.cos(a) * 128, 256 + Math.sin(a) * 128); }); g.save(); g.translate(256 + Math.cos(A0 + span + 0.25) * 200, 256 + Math.sin(A0 + span + 0.25) * 200); g.rotate(A0 + span + 0.25 + Math.PI / 2); g.fillStyle = '#ffffff'; g.font = '700 30px Fredoka'; g.fillText('TROPICAL', 0, 0); g.restore(); g.fillStyle = '#2b2b2b'; g.beginPath(); g.arc(256, 256, 34, 0, 7); g.fill(); });
  const tempAngle = (T) => { if (T === 'trop') return -(Math.PI * 0.75 + Math.PI * 1.5 + 0.25) - Math.PI / 2; const k = clamp((T + 40) / 90); return -(Math.PI * 0.75 + Math.PI * 1.5 * k) - Math.PI / 2; };
  const booth = new THREE.Group(); booth.position.set(...BO); scene.add(booth);
  mesh(rb(5, 6, 4, 0.2), M('#2a9d8f'), 0, 3, 0, booth); mesh(rb(5.8, 0.6, 4.8, 0.2), M('#ffffff'), 0, 6.3, 0, booth); mesh(new THREE.ConeGeometry(3.6, 1.6, 4), M('#e63946'), 0, 7.4, 0, booth).rotation.y = Math.PI / 4;
  const dial = mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.3, 48), M('#c0c0c0', { metalness: 0.6 }), 0, 3.4, 2.1, booth); dial.rotation.x = Math.PI / 2; mesh(new THREE.PlaneGeometry(4.1, 4.1), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.5, transparent: true }), 0, 3.4, 2.27, booth);
  const needle = new THREE.Group(); needle.position.set(0, 3.4, 2.3); booth.add(needle); mesh(new THREE.BoxGeometry(0.18, 1.8, 0.08), M('#1b1b1b'), 0, 0.85, 0, needle);
  const dispCv = document.createElement('canvas'); dispCv.width = 256; dispCv.height = 96; const dispTex = new THREE.CanvasTexture(dispCv); dispTex.colorSpace = THREE.SRGBColorSpace; let dispLast = '';
  const disp = mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshBasicMaterial({ map: dispTex }), 0, 5.4, 2.03, booth);
  const setTemp = (T) => { needle.rotation.z = tempAngle(T); const txt = T === 'trop' ? 'TROPICAL' : `${Math.round(T)}°`; if (txt !== dispLast) { const g = dispCv.getContext('2d'); g.fillStyle = '#0b1a0b'; g.fillRect(0, 0, 256, 96); g.fillStyle = T === 'trop' ? '#ff9ff3' : T > 30 ? '#ff5a3a' : T < 0 ? '#7fd8ff' : '#7dff7a'; g.font = `700 ${T === 'trop' ? 44 : 72}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 52); dispTex.needsUpdate = true; dispLast = txt; } };
  const boothSign = L.board(4.6, 0.9, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a9d8f'; c.font = '700 80px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WEATHER', w / 2, h / 2 + 4); }); booth.add(boothSign); boothSign.position.set(0, 6.3, 2.45); keep.push(boothSign);
  const dialCam = (d = 5, dy = 0.6, dx = 0.6) => () => ({ p: [BO[0] + dx, 3.4 + dy, BO[2] + 2.3 + d], l: [BO[0], 3.4, BO[2] + 2.3], fov: 44 });
  // ================================================================= people
  const brenda = V2.makeChar2({ skin: '#f1cfa8', shirt: '#ffffff', jacket: '#8e7cc3', sleeves: 'long', pants: '#5a4a7a', hair: 'curly', hairColor: '#b8b8c8', glasses: true, necklace: true, shoes: '#3b2a1f', sole: '#1f1611', face: 'serious' }); prop(brenda.root);
  const driver = K.extras(1, 4, 'shock')[0];
  const extras = K.extras(8, 1, 'smile');
  const folk = [grandma, ...crowd, ...extras];
  const lane = (i, tt) => { const dir = i % 2 ? 1 : -1; const x = -12 + (i % 5) * 4.5; const z = ((tt * 1.8 * dir + i * 7) % 36 + 36) % 36 - 18; return [x, z, dir]; };
  const life = (tt, list = folk, face = 'smile') => list.forEach((c, i) => { const [x, z, dir] = lane(i, tt); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face, walk: 1.2, t: tt + i * 0.37 }); V2.talker(c, tt, K.chat(tt, i), ['happy', 'smile', 'smug'][i % 3], ['explain', 'idle', 'both'][i % 3], i); });
  const atBooth = (c, t, expr = 'serious', gest = 'idle', lvl = 0) => { pose(c, { pos: [BO[0] - 2.6, 0.1, BO[2] + 3.6], rot: 1.6, face: 'smile' }); V2.talker(c, t, lvl, expr, gest, 2); };
  const boothFace = (c, d = 5, dx = 0) => () => { const e = wpos(c.head, [0, 0.66, 0]); return { p: [e.x + 3.2 + dx, e.y - 0.2, e.z + d], l: [e.x, e.y - 0.4, e.z], fov: 42 }; };
  const twist = (c) => { c.armR.rotation.x = -1.5; c.armR.rotation.z = -0.4; };
  // heat props
  const eggs = Array.from({ length: 7 }, (_, i) => { const g = prop(new THREE.Group()); scene.add(g); mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.08, 18), M('#ffffff'), 0, 0.05, 0, g); mesh(new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffc01a'), 0.1, 0.08, 0.1, g); g.position.set(...H(13 + (i % 4) * 2.6, 6 + Math.floor(i / 4) * 3.5 + (i % 2))); g.position.y = 0.06; return g; });
  const sizzle = L.burst(40, '#ffffff', 0.25, 1.2, 4, -1, 1.2);
  const truck = L.truck('#ffb3c1'); { const c = mesh(new THREE.ConeGeometry(0.9, 2, 14), M('#e9c46a'), 0, 7.6, -1, truck); c.rotation.x = Math.PI; mesh(new THREE.SphereGeometry(1.0, 14, 10), M('#ff8fab'), 0, 9.0, -1, truck); }
  const TR = H(-9, -8);
  const puddle = prop(mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshStandardMaterial({ color: '#ffc8dd', roughness: 0.15 }), 0, 0.08, 0)); puddle.rotation.x = -Math.PI / 2; scene.add(puddle);
  const melt = (k, t) => { truck.visible = true; truck.position.set(...TR); truck.rotation.y = Math.PI / 2; truck.scale.set(1 + k * 0.3, Math.max(0.08, 1 - k), 1 + k * 0.3); puddle.visible = k > 0; puddle.position.set(TR[0], 0.08, TR[2]); puddle.scale.setScalar(1 + k * 9); pose(driver, { pos: [TR[0] + 1, 0.1 - k * 3.6, TR[2] + 3.2], rot: 0, face: 'shock' }); V2.talker(driver, t, 0.6, 'scared', 'both', 5); };
  const heatWave = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(255,120,40,0.16)'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const y = ((lt * 120 + i * 220) % H); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, y, W, 30 + Math.sin(lt * 9 + i) * 12); } };
  // cold props
  const snow = [0, 1, 2].map(() => L.burst(140, '#ffffff', 0.14, 14, -2, 3, 4.0));
  const FO = H(-6, 6);
  { const g = new THREE.Group(); g.position.set(...FO); scene.add(g); mesh(new THREE.CylinderGeometry(4, 4.3, 1.2, 28), M('#e8e2d6'), 0, 0.6, 0, g); mesh(new THREE.CylinderGeometry(0.5, 0.7, 4, 10), M('#e8e2d6'), 0, 2.4, 0, g); mesh(new THREE.CylinderGeometry(1.6, 1.4, 0.4, 18), M('#e8e2d6'), 0, 4.4, 0, g); }
  const water = prop(mesh(new THREE.CylinderGeometry(3.7, 3.7, 0.3, 28), new THREE.MeshStandardMaterial({ color: '#4fc3f7', roughness: 0.1 }), 0, 0, 0)); scene.add(water);
  const iceMat = new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: 0.05, transparent: true, opacity: 0.75, emissive: '#9fd8ff', emissiveIntensity: 0.2 });
  const splash = prop(new THREE.Group()); scene.add(splash); { const r = rand(3); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const s = mesh(new THREE.ConeGeometry(0.3 + r() * 0.2, 1.6 + r() * 1.6, 7), iceMat, Math.cos(a) * 1.4, 5.4 + r() * 1.2, Math.sin(a) * 1.4, splash); s.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } mesh(new THREE.SphereGeometry(0.9, 12, 10), iceMat, 0, 6.8, 0, splash); }
  const iceCubes = folk.slice(0, 6).map(() => { const b = prop(mesh(new THREE.BoxGeometry(3, 7, 2.4), iceMat, 0, 0, 0)); scene.add(b); return b; });
  const frozen = (t) => folk.slice(0, 6).forEach((c, i) => { const [x, z, dir] = lane(i, 3.3); pose(c, { pos: H(x, z), rot: dir > 0 ? 0 : Math.PI, face: 'shock', walk: 1.2, t: 3.3 + i * 0.37 }); iceCubes[i].visible = true; iceCubes[i].position.set(H(x, z)[0], 3.5, H(x, z)[2]); });
  const POST = H(-2, 12);
  { const g = new THREE.Group(); g.position.set(...POST); scene.add(g); mesh(new THREE.CylinderGeometry(0.22, 0.28, 8, 10), M('#2b2b2b'), 0, 4, 0, g); mesh(new THREE.SphereGeometry(0.6, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff4cf' }), 0, 8.2, 0, g); for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(0.1, 0.6, 6), iceMat, Math.cos(i) * 0.4, 7.3, Math.sin(i) * 0.4, g).rotation.x = Math.PI; }
  const tongue = prop(mesh(new THREE.BoxGeometry(0.35, 0.1, 1), M('#ff6b8b'), 0, 0, 0)); scene.add(tongue);
  const stuck = (t) => { pose(mayor, { pos: [POST[0], 0.1, POST[2] + 1.6], rot: Math.PI, face: 'shock' }); V2.talker(mayor, t, 1, 'scared', 'idle', 4); mayor.body.rotation.x = 0.25; mayor.armL.rotation.z = -1.4 - Math.sin(t * 14) * 0.5; mayor.armR.rotation.z = 1.4 + Math.sin(t * 14 + 1) * 0.5; const m = wpos(mayor.head, [0, 0.1, 1.0]); const p = new THREE.Vector3(POST[0], m.y, POST[2] + 0.2); tongue.visible = true; tongue.position.copy(m).lerp(p, 0.5); tongue.scale.z = m.distanceTo(p); tongue.lookAt(p); };
  const coldTint = (ctx, lt, W, H) => { ctx.fillStyle = 'rgba(120,190,255,0.2)'; ctx.fillRect(0, 0, W, H); };
  // tropical props
  const palm = (h = 12) => { const p = prop(new THREE.Group()); scene.add(p); for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.45 - i * 0.03, 0.5 - i * 0.03, h / 6, 8), M(i % 2 ? '#a0703a' : '#8a5a2b'), Math.sin(i * 0.3) * i * 0.2, h / 12 + i * h / 6, 0, p); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = mesh(rb(1.4, 0.2, 6, 0.1), M(i % 2 ? '#3fae49' : '#2f9a3a'), Math.cos(a) * 2.6 + 1.0, h - 0.6, Math.sin(a) * 2.6, p); l.rotation.order = 'YXZ'; l.rotation.set(0.45, -a + Math.PI / 2, 0); } return p; };
  const palms = [[-14, -12], [12, 8], [-13, 10], [14, -14], [-4, 16], [5, -16], [-16, 0], [16, 2]].map(([x, z], i) => { const p = palm(11 + (i % 3) * 2); p.home = H(x, z); return p; });
  const sand = prop(mesh(new THREE.CircleGeometry(30, 48), M('#f2d98a', { roughness: 1 }), 0, 0.07, 0)); sand.rotation.x = -Math.PI / 2; scene.add(sand);
  const parrots = Array.from({ length: 6 }, (_, i) => { const b = L.bird(); b.g.scale.setScalar(1.6); b.g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.color.set(['#e63946', '#2ecc71', '#ffd166'][(i + (o === b.wl || o === b.wr ? 1 : 0)) % 3]); } }); return b; });
  const balls = Array.from({ length: 4 }, (_, i) => { const m = prop(mesh(new THREE.SphereGeometry(0.9, 16, 12), M(['#ff4d6d', '#4cc9f0', '#ffd166', '#7dd87d'][i]), 0, 0, 0)); scene.add(m); return m; });
  const shades = [...folk, hero, gary].map(c => { const g = prop(new THREE.Group()); c.head.add(g); g.position.set(0, 0.7, 0.98); mesh(rb(1.7, 0.42, 0.12, 0.05), M('#111111', { roughness: 0.2 }), 0, 0, 0, g); return g; });
  const tropic = (t, k = 1) => { sand.visible = true; sand.position.set(SQ[0], 0.07, SQ[2]); sand.scale.setScalar(Math.max(0.01, k)); palms.forEach((p, i) => { const kk = clamp(k * 1.4 - i * 0.06); p.visible = kk > 0; const s = kk < 1 ? easeOut(kk) * 1.15 : 1; p.position.set(...p.home); p.position.y = 0; p.scale.setScalar(Math.max(0.01, s)); p.rotation.z = Math.sin(t * 1.5 + i) * 0.04; }); parrots.forEach((b, i) => { b.g.visible = k > 0.5; const a = t * 0.8 + i * 1.05; b.g.position.set(SQ[0] + Math.cos(a) * (10 + i), 9 + Math.sin(t * 2 + i) * 1.5, SQ[2] + Math.sin(a) * (10 + i)); b.g.rotation.y = -a; b.flap(t + i); }); balls.forEach((m, i) => { m.visible = k > 0.5; m.position.set(...H(-6 + i * 4, -2 + (i % 2) * 5)); m.position.y = 1 + Math.abs(Math.sin(t * 3 + i)) * 4; }); };
  const party = (t) => folk.forEach((c, i) => { const a = i / folk.length * Math.PI * 2; pose(c, { pos: H(Math.cos(a) * 8, Math.sin(a) * 8), rot: Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.sin(t * 2 + i) * 0.5, face: 'grin', cheer: i % 2 ? 2.2 : 0, t: t + i * 0.3 }); c.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.4; c.body.rotation.z = Math.sin(t * 6 + i) * 0.2; shades[i].visible = true; });

  // ================================================================= shots
  const day = (o) => ({ light: 'day', center: SQ, span: 40, fog: [80, 420], ...o });
  const boothShot = (o) => day({ ...o });
  // L0 Max intro + thermostat reveal
  S(0, day({ set(lt, u, t) { life(t); setTemp(21); pose(hero, { pos: H(2, 8), rot: 0.3, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 9), day({ set(lt, u, t) { life(t); setTemp(21); }, cam: cam([BO[0] + 3, 4, BO[2] + 18], [BO[0] + 2, 4.5, BO[2] + 12], [BO[0], 4, BO[2]], 54), overlay: pop('THERMOSTAT', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  // L1 booth on Main Street, Brenda guards it
  S(tw(1), day({ set(lt, u, t) { life(t); setTemp(21); atBooth(brenda, t, 'serious', 'idle'); }, cam: orbit([BO[0], 4, BO[2]], 14, 7, 1.0, 1.8, 56), overlay: pop('MAIN STREET', 0.5, 0.2, -0.06, 0.7, '#ffd166') }));
  S(tw(1, 8), day({ set(lt, u, t) { life(t); setTemp(21); atBooth(brenda, t, 'serious', 'idle'); brenda.armL.rotation.x = -0.3; brenda.armR.rotation.x = -0.3; }, cam: boothFace(brenda, 4.6, 0.5), overlay: pop('BRENDA', 0.5, 0.2, 0.06, 1.0, '#c77dff') }));
  // L2 21 degrees, every day, 30 years
  S(tw(2), day({ set(lt, u, t) { life(t); setTemp(21); }, cam: dialCam(4.2, 0.2, 0.3), overlay: pop('21°', 0.5, 0.22, -0.06, 1.3, '#7dff7a') }));
  S(tw(2, 7), day({ set(lt, u, t) { life(t * 4); setTemp(21); atBooth(brenda, t, 'serious', 'idle'); }, cam: orbit([BO[0], 3.5, BO[2] + 2], 10, 5, 0.6, 2.4, 56), overlay: (ctx, lt, W, H, SC) => pop(`${Math.round(clamp(lt / 1.3) * 30)} YEARS`, 0.5, 0.2, 0, 0.9, '#ffffff')(ctx, 0.5, W, H, SC) }));
  // L3 not 20, not 22, 21
  S(tw(3), day({ set(lt, u, t) { setTemp(21); atBooth(brenda, t, 'serious', 'count', mouthAt(t) * 0); brenda.armR.rotation.x = -2.0; }, cam: boothFace(brenda, 3.8, 0.3), overlay: pop('NOT 20', 0.5, 0.2, -0.08, 0.9, '#ff5a5a') }));
  S(tw(3, 2), day({ set(lt, u, t) { setTemp(21); atBooth(brenda, t, 'serious', 'count'); brenda.armR.rotation.x = -2.0; brenda.head.rotation.y = 0.3; }, cam: boothFace(brenda, 3.2, -0.3), overlay: pop('NOT 22', 0.5, 0.2, 0.08, 0.9, '#ff5a5a') }));
  S(tw(3, 5), day({ set(lt, u, t) { setTemp(21); }, cam: dialCam(3, 0.1, 0), overlay: pop('21.', 0.5, 0.22, 0, 1.3, '#7dff7a'), shake: 0.05 }));
  // L4 vacation, Gary in charge
  S(tw(4), day({ set(lt, u, t) { life(t); setTemp(21); pose(brenda, { pos: [BO[0] - mix(3, 16, u), 0.1, BO[2] + 4], rot: -Math.PI / 2, face: 'grin', walk: 1.2, t }); brenda.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.3; }, cam: cam([BO[0] - 4, 4, BO[2] + 16], [BO[0] - 5, 4, BO[2] + 15], [BO[0] - 8, 3.5, BO[2] + 4], 54), overlay: pop('VACATION', 0.5, 0.2, -0.06, 0.8, '#4cc9f0') }));
  S(tw(4, 7), day({ set(lt, u, t) { life(t); setTemp(21); atBooth(gary, t, 'smug', 'flash'); gary.root.position.y += Math.abs(Math.sin(t * 7)) * 0.3; }, cam: boothFace(gary, 4.4, 0.6), overlay: pop('GARY IN CHARGE', 0.5, 0.2, 0.06, 0.7, '#ffd166') }));
  // L5 Gary turned it up, just a little
  S(tw(5), day({ set(lt, u, t) { life(t); setTemp(mix(21, 50, easeOut(clamp((lt - 0.3) / 0.8)))); atBooth(gary, t, 'smug', 'idle'); twist(gary); }, cam: dialCam(4.6, 0.6, 1.2) }));
  S(tw(5, 4), day({ set(lt, u, t) { life(t); setTemp(50); atBooth(gary, t, 'happy', 'shrug', mouthAt(t)); }, cam: boothFace(gary, 3.8, -0.4), overlay: pop('JUST A LITTLE', 0.5, 0.2, -0.06, 0.75, '#ffffff') }));
  // L6 fifty degrees, frying eggs
  const hot = (o) => day({ light: 'heatT', ...o });
  const sweaty = (t) => life(t * 0.5, folk, 'tired');
  S(tw(6), hot({ set(lt, u, t) { sweaty(t); setTemp(50); }, cam: dialCam(3.2, 0.2, 0.2), overlay: K.all(heatWave, pop('50°', 0.5, 0.22, -0.06, 1.4, '#ff5a3a')), shake: 0.04 }));
  S(tw(6, 2), hot({ set(lt, u, t) { sweaty(t); eggs.forEach(e => (e.visible = true)); sizzle.update((lt * 1.1) % 1.2, H(16, 8).map((v, i) => i === 1 ? 0.3 : v)); }, cam: cam(H(22, 15).map((v, i) => i === 1 ? 5 : v), H(21.5, 14.5).map((v, i) => i === 1 ? 4.6 : v), H(16, 8).map((v, i) => i === 1 ? 0 : v), 50), overlay: K.all(heatWave, pop('*sizzle*', 0.5, 0.2, -0.06, 0.8, '#ffffff')) }));
  S(tw(6, 5), hot({ set(lt, u, t) { sweaty(t); eggs.forEach(e => (e.visible = true)); }, cam: () => { const e = eggs[1].position; return { p: [e.x + 1.4, 2.2, e.z + 2.2], l: [e.x, 0.1, e.z], fov: 44 }; }, overlay: K.all(heatWave, pop('EGGS', 0.5, 0.2, 0.06, 1.0, '#ffc01a')) }));
  // L7 ice cream truck melted with the driver inside
  S(tw(7), hot({ set(lt, u, t) { sweaty(t); melt(clamp((lt - 0.2) / 1.6) * 0.8, t); }, cam: cam([TR[0] + 12, 5, TR[2] + 12], [TR[0] + 10, 4.5, TR[2] + 10], [TR[0], 3, TR[2]], 54), overlay: K.all(heatWave, pop('MELTING', 0.5, 0.2, -0.06, 0.8, '#ff8fab')) }));
  S(tw(7, 8), hot({ set(lt, u, t) { sweaty(t); melt(0.8 + clamp(lt / 1.2) * 0.2, t); }, cam: () => ({ p: [TR[0] + 3, 2.4, TR[2] + 7.5], l: [TR[0] + 1, 0.6, TR[2] + 3.2], fov: 46 }), overlay: K.all(heatWave, pop('HELP', 0.5, 0.2, 0.06, 0.8, '#ffffff')) }));
  // L8 turned it down, a lot
  S(tw(8), hot({ set(lt, u, t) { sweaty(t); melt(1, t); setTemp(mix(50, -40, easeOut(clamp((lt - 0.2) / 1.0)))); atBooth(gary, t, 'scared', 'idle'); twist(gary); gary.armR.rotation.z = -0.4 - lt * 2; }, cam: dialCam(4.6, 0.6, -1.0), shake: 0.06 }));
  S(tw(8, 5), day({ light: 'coldT', set(lt, u, t) { setTemp(-40); atBooth(gary, t, 'shock', 'both', mouthAt(t)); snow.forEach((s, i) => s.update((lt * 0.8 + i * 1.3) % 4, Y(H(BO[0] - SQ[0] - 3, 3), 14))); }, cam: boothFace(gary, 4.2, 0.4), overlay: K.all(coldTint, pop('A LOT', 0.5, 0.2, -0.06, 0.9, '#7fd8ff')) }));
  // L9 minus forty, fountain frozen mid-splash
  const cold = (o) => day({ light: 'coldT', ...o });
  const snowing = (lt) => snow.forEach((s, i) => s.update((lt * 0.8 + i * 1.3) % 4, Y(H((i - 1) * 8, 0), 16)));
  S(tw(9), cold({ set(lt, u, t) { setTemp(-40); frozen(t); snowing(lt); }, cam: dialCam(3.2, 0.2, 0.2), overlay: K.all(coldTint, pop('-40°', 0.5, 0.22, -0.06, 1.4, '#7fd8ff')) }));
  S(tw(9, 2), cold({ set(lt, u, t) { frozen(t); snowing(lt); water.visible = true; water.position.set(FO[0], 1.1, FO[2]); water.material.color.set('#cfefff'); splash.visible = true; splash.position.set(FO[0], 0, FO[2]); }, cam: orbit([FO[0], 4, FO[2]], 11, 5, 0.8, 1.9, 54), overlay: K.all(coldTint, pop('FROZEN', 0.5, 0.2, 0.06, 0.9, '#cfefff')) }));
  S(tw(9, 7), cold({ set(lt, u, t) { frozen(t); snowing(lt); splash.visible = true; splash.position.set(FO[0], 0, FO[2]); water.visible = true; water.position.set(FO[0], 1.1, FO[2]); }, cam: () => ({ p: [FO[0] + 3, 7.5, FO[2] + 4], l: [FO[0], 6, FO[2]], fov: 46 }), overlay: coldTint }));
  // L10 mayor tongue stuck to a lamp post
  S(tw(10), cold({ set(lt, u, t) { frozen(t); snowing(lt); stuck(t); }, cam: cam([POST[0] + 6, 5, POST[2] + 7], [POST[0] + 5.5, 5, POST[2] + 6.5], [POST[0], 4.6, POST[2] + 1], 52), overlay: K.all(coldTint, pop('STUCK', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  S(tw(10, 8), cold({ set(lt, u, t) { snowing(lt); stuck(t); }, cam: () => { const m = wpos(mayor.head, [0, 0.1, 1.0]); return { p: [m.x + 2.2, m.y + 0.5, m.z + 1.2], l: [m.x, m.y, m.z - 0.6], fov: 42 }; }, overlay: K.all(coldTint, pop('BY THE TONGUE', 0.5, 0.2, 0.06, 0.7, '#ff6b8b')) }));
  // L11 secret setting past the red line
  S(tw(11), cold({ set(lt, u, t) { snowing(lt); setTemp(-40); atBooth(gary, t, 'smug', 'think'); }, cam: boothFace(gary, 4.4, 0.6), overlay: coldTint }));
  S(tw(11, 6), cold({ set(lt, u, t) { snowing(lt); setTemp(mix(-40, 50, easeOut(clamp(lt / 1.0)))); }, cam: dialCam(3.0, 0.4, 1.0), overlay: K.all(coldTint, K.redPulse) }));
  // L12 it said: tropical
  S(tw(12), day({ set(lt, u, t) { setTemp(lt > 0.4 ? 'trop' : 50); }, cam: dialCam(3.0, 0.8, 1.6), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.4) { K.flash(0.4, 0.3, '255,160,240')(ctx, lt, W, H, SC); pop('TROPICAL', 0.5, 0.22, -0.06, 1.0, '#ff9ff3')(ctx, lt - 0.4, W, H, SC); } } }));
  // L13 palm trees exploded, parrots, beach
  const trop = (o) => day({ light: 'tropT', ...o });
  S(tw(13), trop({ set(lt, u, t) { setTemp('trop'); tropic(t, clamp(lt / 1.2)); life(t); }, cam: cam(H(4, 26).map((v, i) => i === 1 ? 4 : v), H(3, 24).map((v, i) => i === 1 ? 6 : v), H(0, 0).map((v, i) => i === 1 ? 6 : v), 60), shake: 0.15, overlay: pop('PALM TREES', 0.5, 0.2, -0.06, 0.8, '#3fae49') }));
  S(tw(13, 7), trop({ set(lt, u, t) { setTemp('trop'); tropic(t, 1); life(t); }, cam: () => { const b = parrots[0].g.position; return { p: [b.x + 4, b.y + 1, b.z + 4], l: [b.x, b.y, b.z], fov: 50 }; }, overlay: pop('PARROTS', 0.5, 0.2, 0.06, 0.9, '#e63946') }));
  S(tw(13, 9), trop({ set(lt, u, t) { setTemp('trop'); tropic(t, 1); party(t); }, cam: orbit([SQ[0], 3, SQ[2]], 18, 9, 0.5, 1.6, 60), overlay: pop('BEACH', 0.5, 0.2, -0.06, 1.0, '#ffd166') }));
  // L14 honestly? best week ever
  S(tw(14), trop({ set(lt, u, t) { tropic(t, 1); party(t); pose(hero, { pos: H(0, 12), rot: 0, face: 'smile' }); K.T(hero, t, 'smug', 'shrug', 3); shades[folk.length].visible = true; }, cam: faceCam(hero, 4.6, 0.3, 50, 0.6) }));
  S(tw(14, 1), trop({ set(lt, u, t) { tropic(t, 1); party(t); pose(hero, { pos: H(0, 12), rot: 0, face: 'smile' }); K.T(hero, t, 'happy', 'both', 3); shades[folk.length].visible = true; hero.root.position.y += Math.abs(Math.sin(t * 6)) * 0.4; }, cam: faceCam(hero, 6.2, -0.8, 56, 0.8), overlay: pop('BEST WEEK EVER', 0.5, 0.2, 0.06, 0.7, '#ff9ff3') }));
  // L15 then Brenda came back
  S(tw(15), trop({ set(lt, u, t) { tropic(t, 1); party(t); pose(brenda, { pos: H(mix(26, 16, u), -2), rot: -Math.PI / 2, face: 'frown', walk: 1.2, t }); }, cam: cam(H(8, 4).map((v, i) => i === 1 ? 3.5 : v), H(8.5, 3.5).map((v, i) => i === 1 ? 3.5 : v), H(20, -2).map((v, i) => i === 1 ? 4 : v), 50), overlay: K.all(K.vignette('rgba(0,0,0,0.5)'), pop('UH OH', 0.5, 0.2, -0.06, 0.9, '#ffffff')) }));
  // L16 looked at the thermostat, looked at Gary
  S(tw(16), trop({ set(lt, u, t) { tropic(t, 1); setTemp('trop'); atBooth(brenda, t, 'serious', 'idle'); brenda.root.rotation.y = 2.6; }, cam: boothFace(brenda, 3.6, 0.3), overlay: K.vignette('rgba(0,0,0,0.45)') }));
  S(tw(16, 1), trop({ set(lt, u, t) { tropic(t, 1); setTemp('trop'); }, cam: dialCam(3.0, 0.4, 0.6), overlay: K.vignette('rgba(0,0,0,0.45)') }));
  S(tw(16, 5), trop({ set(lt, u, t) { tropic(t, 1); atBooth(brenda, t, 'serious', 'idle'); brenda.root.rotation.y = 0.6; pose(gary, { pos: [BO[0] - 0.5, 0.1, BO[2] + 7.5], rot: Math.PI + 0.6, face: 'grin' }); V2.talker(gary, t, 0, 'scared', 'idle', 6); shades[folk.length + 1].visible = true; }, cam: boothFace(brenda, 5.5, -6.5), overlay: K.all(K.redPulse, K.vignette('rgba(0,0,0,0.45)')) }));
  S(tw(16, 7), trop({ set(lt, u, t) { tropic(t, 1); pose(gary, { pos: [BO[0] - 0.5, 0.1, BO[2] + 7.5], rot: Math.PI + 0.6, face: 'grin' }); V2.talker(gary, t, 0, 'scared', 'idle', 6); shades[folk.length + 1].visible = true; gary.root.rotation.z = Math.sin(t * 40) * 0.03; }, cam: headCam(gary, 4.6, 0.4, 0.2, 44), overlay: pop('...', 0.5, 0.2, 0, 1.1, '#ffffff') }));
  // L17 click. 21.
  S(tw(17), day({ set(lt, u, t) { const k = clamp((lt - 0.15) / 0.2); setTemp(k < 1 ? 'trop' : 21); if (k >= 1) setTemp(21); tropic(t, 1 - clamp((lt - 0.3) / 0.5)); atBooth(brenda, t, 'serious', 'idle'); twist(brenda); }, cam: dialCam(3.6, 0.4, -0.6), shake: 0.08, overlay: K.all(K.flash(0.3, 0.25), (ctx, lt, W, H, SC) => pop('CLICK', 0.5, 0.2, -0.06, 1.1, '#ffffff')(ctx, lt - 0.3, W, H, SC)) }));
  S(tw(17, 1), day({ set(lt, u, t) { setTemp(21); life(t); }, cam: orbit([SQ[0], 3, SQ[2]], 20, 9, 1.2, 1.5, 58), overlay: pop('21°', 0.5, 0.22, 0, 1.4, '#7dff7a') }));
  // L18 Gary works at the ice cream truck, still a puddle
  S(tw(18), day({ set(lt, u, t) { life(t); melt(1, t); driver.root.visible = false; pose(gary, { pos: [TR[0] + 3, 0.1, TR[2] + 6], rot: Math.PI + 0.4, face: 'sad' }); V2.talker(gary, t, 0, 'worried', 'idle', 7); gary.armR.rotation.x = -1.4; }, cam: cam([TR[0] + 8, 4.5, TR[2] + 13], [TR[0] + 7.5, 4.5, TR[2] + 12], [TR[0] + 2, 2.5, TR[2] + 4], 52), overlay: pop('NEW JOB', 0.5, 0.2, -0.06, 0.8, '#ff8fab') }));
  S(tw(18, 8), day({ set(lt, u, t) { life(t); melt(1, t); driver.root.visible = false; pose(gary, { pos: [TR[0] + 3, 0.1, TR[2] + 6], rot: Math.PI + 0.4, face: 'sad' }); V2.talker(gary, t, 0, 'worried', 'shrug', 7); }, cam: headCam(gary, 4.2, 0.6, 0.2, 44), overlay: pop('STILL A PUDDLE', 0.5, 0.2, 0.06, 0.7, '#ffc8dd') }));
  // L19 CTA
  S(tw(19), day({ set(lt, u, t) { life(t); setTemp(21); pose(hero, { pos: H(2, 8), rot: 0.3, face: 'smile' }); K.T(hero, t, 'happy', 'point', 8); }, cam: faceCam(hero, 4.4, 0, 50, 0.9), overlay: K.follow(0.05) }));

  return K.finalize(['thermostat', 'giant', 'booth', 'brenda', 'twenty', 'one', 'thirty', 'years', 'vacation', 'gary', 'charge', 'up', 'little', 'fifty', 'eggs', 'melted', 'puddle', 'driver', 'down', 'lot', 'minus', 'forty', 'froze', 'splash', 'stuck', 'tongue', 'secret', 'red', 'tropical', 'palm', 'parrots', 'beach', 'best', 'ever', 'back', 'click', 'still', 'follow'], () => { keep.forEach(o => (o.visible = true)); setTemp(21); });
}
