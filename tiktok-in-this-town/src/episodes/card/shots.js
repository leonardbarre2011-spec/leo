// Storytime #3 — "the first edition holo card" (with a plot twist). Studio talk + fast b-roll.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  PRESETS.vault = { top: '#1a1030', bot: '#3a2060', sun: '#ffe0a0', sunI: 1.6, hs: '#d0b0ff', hg: '#2a1a40', hI: 1.4, fog: '#120a20', elev: 1.0, az: 0.4, night: true, exp: 1.3 };
  // ---------------------------------------------------------------- the card
  function drawCard(g, w, h, dmg) {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, dmg ? '#c9b98a' : '#ffd23f'); gr.addColorStop(1, dmg ? '#b0a070' : '#f0a020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = dmg ? '#d8d0c0' : '#fff6e0'; g.fillRect(28, 28, w - 56, h - 56);
    g.fillStyle = dmg ? '#8a7a6a' : '#1b1b1b'; g.font = '700 46px Fredoka'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Flamezard', 46, 74); g.textAlign = 'right'; g.fillStyle = dmg ? '#a08a7a' : '#e63946'; g.font = '700 34px Fredoka'; g.fillText('120 HP', w - 46, 76);
    const ar = g.createLinearGradient(0, 110, w, 420); if (dmg) { ar.addColorStop(0, '#b8c0c8'); ar.addColorStop(1, '#c8b8a8'); } else { ar.addColorStop(0, '#ff9a8b'); ar.addColorStop(0.3, '#ffd36e'); ar.addColorStop(0.6, '#7ee8fa'); ar.addColorStop(1, '#c79bff'); } g.fillStyle = ar; g.fillRect(50, 110, w - 100, 300);
    // original fire-lizard art
    const fc = dmg ? '#b09080' : '#ff7a1a';
    g.fillStyle = fc; g.beginPath(); g.ellipse(w / 2, 300, 95, 75, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2 + 70, 215, 55, 48, 0, 0, 7); g.fill();
    g.fillStyle = dmg ? '#9a8a7a' : '#ffb04a'; g.beginPath(); g.moveTo(w / 2 - 60, 250); g.lineTo(w / 2 - 190, 150); g.lineTo(w / 2 - 120, 290); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w / 2 + 10, 240); g.lineTo(w / 2 - 70, 130); g.lineTo(w / 2 - 20, 260); g.closePath(); g.fill();
    g.fillStyle = dmg ? '#c0a090' : '#ff3b1a'; g.beginPath(); g.moveTo(w / 2 - 95, 330); g.quadraticCurveTo(w / 2 - 170, 380, w / 2 - 150, 300); g.quadraticCurveTo(w / 2 - 140, 340, w / 2 - 95, 310); g.fill(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(w / 2 - 158, 300, 18, 0, 7); g.fill();
    g.fillStyle = '#1b1b1b'; g.beginPath(); g.arc(w / 2 + 88, 205, 10, 0, 7); g.fill();
    g.fillStyle = dmg ? '#8a7a6a' : '#1b1b1b'; g.font = '600 34px Fredoka'; g.textAlign = 'left'; g.fillText('Fire Burst ........ 100', 60, 470); g.fillText('Tail Spin .......... 60', 60, 520); g.font = '700 30px Fredoka'; g.fillStyle = dmg ? '#8a7a6a' : '#c0392b'; g.fillText('1st EDITION', 60, h - 60);
    if (dmg) { g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; const r = rand(4); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 160, y + (r() - 0.5) * 160); g.stroke(); } g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,40,0.25)'; g.beginPath(); g.ellipse(w * 0.7, h * 0.7, 120, 80, 0.4, 0, 7); g.fill(); }
  }
  const cardTex = canvasTex(480, 672, (g, w, h) => drawCard(g, w, h, false));
  const dmgTex = canvasTex(480, 672, (g, w, h) => drawCard(g, w, h, true));
  const backTex = canvasTex(240, 336, (g, w, h) => { g.fillStyle = '#2a4a9a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e63946'; g.beginPath(); g.arc(w / 2, h / 2, 70, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 70, 0, Math.PI); g.fill(); g.fillStyle = '#1b1b1b'; g.fillRect(w / 2 - 70, h / 2 - 6, 140, 12); g.beginPath(); g.arc(w / 2, h / 2, 20, 0, 7); g.fill(); });
  const cardFront = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.25, metalness: 0.2, emissive: '#ffffff', emissiveMap: cardTex, emissiveIntensity: 0.25 });
  const card = prop(new THREE.Group()); scene.add(card);
  const cardBody = mesh(new THREE.BoxGeometry(2.4, 3.36, 0.04), [M('#ffd23f'), M('#ffd23f'), M('#ffd23f'), M('#ffd23f'), cardFront, new THREE.MeshStandardMaterial({ map: backTex })], 0, 0, 0, card);
  const corner = mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ color: '#d8d0c0', side: THREE.DoubleSide }), 0.95, 1.43, 0.03, card); corner.visible = false;
  const sleeve = prop(mesh(new THREE.BoxGeometry(2.6, 3.6, 0.1), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, roughness: 0.05 }), 0, 0, 0)); scene.add(sleeve);
  const setDamaged = (d) => { cardFront.map = d ? dmgTex : cardTex; cardFront.emissiveMap = cardFront.map; cardFront.emissiveIntensity = d ? 0.05 : 0.25; cardFront.needsUpdate = true; corner.visible = d; corner.rotation.y = d ? 0.9 : 0; };
  // small trading cards for kids
  const miniTex = ['#4cc9f0', '#7dd87d', '#c77dff', '#ff9f1c'].map(c => canvasTex(64, 90, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(6, 10, w - 12, 40); g.fillStyle = '#fff'; g.fillRect(6, 56, w - 12, 28); }));
  const minis = Array.from({ length: 12 }, (_, i) => { const m = prop(mesh(new THREE.BoxGeometry(0.8, 1.12, 0.03), [M('#ffd23f'), M('#ffd23f'), M('#ffd23f'), M('#ffd23f'), new THREE.MeshStandardMaterial({ map: miniTex[i % 4] }), new THREE.MeshStandardMaterial({ map: backTex })], 0, 0, 0)); scene.add(m); return m; });
  // binder
  const binder = prop(new THREE.Group()); scene.add(binder); { const pageTex = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = ['#ffd23f', '#4cc9f0', '#7dd87d', '#c77dff'][(r + c) % 4]; g.fillRect(14 + c * 80, 14 + r * 100, 70, 92); } }); mesh(rb(3.2, 0.25, 4, 0.08), M('#2a6fdb'), -1.7, 0, 0, binder); mesh(rb(3.2, 0.25, 4, 0.08), M('#2a6fdb'), 1.7, 0, 0, binder); const pg = mesh(new THREE.PlaneGeometry(3.0, 3.8), new THREE.MeshStandardMaterial({ map: pageTex }), -1.7, 0.14, 0, binder); pg.rotation.x = -Math.PI / 2; binder.page = mesh(new THREE.PlaneGeometry(3.0, 3.8), new THREE.MeshStandardMaterial({ map: pageTex }), 1.7, 0.14, 0, binder); binder.page.rotation.x = -Math.PI / 2; }
  const box = prop(new THREE.Group()); scene.add(box); mesh(rb(4, 2.6, 3, 0.1), M('#c8a070'), 0, 1.3, 0, box); for (const s of [-1, 1]) { const f = mesh(new THREE.BoxGeometry(4, 0.05, 1.5), M('#b89060'), 0, 2.6, s * 0.75, box); }
  const lbl = L.board(2.6, 0.8, (c, w, h) => { c.fillStyle = '#c8a070'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b1b'; c.font = '700 90px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("MAX'S STUFF", w / 2, h / 2 + 4); });
  const sparkle = L.burst(60, '#fff6a0', 0.12, 4, 4, -1, 1.6, true);
  const cash = L.burst(80, '#7bd389', 0.28, 8, 10, 6, 2.4);
  const beams = Array.from({ length: 8 }, (_, i) => { const m = prop(mesh(new THREE.ConeGeometry(1.2, 14, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe680', transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 0, 0)); scene.add(m); return m; });
  const showBeams = (p, t, k = 1) => beams.forEach((b, i) => { b.visible = true; const a = i / 8 * Math.PI * 2 + t * 0.6; b.position.set(p.x + Math.cos(a) * 3.5, p.y + Math.sin(a) * 3.5, p.z - 0.5); b.lookAt(p.x, p.y, p.z - 0.5); b.rotateX(Math.PI / 2); b.material.opacity = 0.18 * k; });
  // ---------------------------------------------------------------- people
  const mom = V2.makeChar2({ skin: '#f1c27d', shirt: '#ff70a6', pants: '#3d405b', hair: 'long', hairColor: '#6e3c1c', shoes: '#ffffff', sole: '#ff70a6', face: 'frown' }); prop(mom.root);
  const kids = K.extras(5, 1, 'grin');
  const neighbor = kids[0];
  const SQ = [0, 0, -40];
  const VAULT = [-1200, 0, 0];
  { const fl = mesh(new THREE.CircleGeometry(40, 48), M('#1b1030', { roughness: 0.3, metalness: 0.4 }), VAULT[0], 0, VAULT[2]); fl.rotation.x = -Math.PI / 2; scene.add(fl); const ped = mesh(new THREE.CylinderGeometry(2.2, 2.6, 3, 24), M('#2b2b2b', { metalness: 0.5, roughness: 0.3 }), VAULT[0], 1.5, VAULT[2]); scene.add(ped); }

  const yard = (o) => ({ light: 'dayK', center: SQ, span: 40, fog: [80, 400], ...o });
  const vault = (o) => ({ light: 'vault', center: VAULT, span: 30, fog: [30, 200], ...o });
  const cardAt = (p, rx = 0, ry = 0, s = 1) => { card.visible = true; card.position.set(...p); card.rotation.set(rx, ry, 0); card.scale.setScalar(s); };
  const cardShot = (t, lt, s = 1.6, spin = 0.8) => { cardAt([VAULT[0], 6 + Math.sin(t * 1.5) * 0.2, VAULT[2]], Math.sin(t) * 0.08, Math.sin(t * spin) * 0.5, s); sparkle.update((lt * 0.8) % 1.6, [VAULT[0], 6, VAULT[2] + 0.5]); showBeams(card.position, t); };
  const trade = (t) => { kids.forEach((c, i) => { const a = i / kids.length * Math.PI * 2; pose(c, { pos: [SQ[0] + Math.cos(a) * 3.2, 0.1, SQ[2] + Math.sin(a) * 3.2], rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face: 'grin', scale: 0.7 }); c.root.scale.setScalar(0.7); V2.talker(c, t, K.chat(t, i), 'happy', 'both', i); c.root.position.y += Math.abs(Math.sin(t * 6 + i)) * 0.2; const m = minis[i]; m.visible = true; m.position.copy(wpos(c.armR, [0, -2.1, 0.5])); m.rotation.set(-0.6, c.root.rotation.y, 0); }); for (let i = 5; i < 9; i++) { const m = minis[i]; m.visible = true; const k = ((t * 0.9 + i * 0.37) % 1); const a = (i - 5) / 4 * Math.PI * 2; m.position.set(SQ[0] + Math.cos(a) * 3 * (1 - k * 2), 2.6 + Math.sin(k * Math.PI) * 1.6, SQ[2] + Math.sin(a) * 3 * (1 - k * 2)); m.rotation.set(t * 4 + i, t * 3, 0); } };

  // L0 every kid collected cards
  K.talk(0, tw(0, 3), { expr: 'happy', gest: 'explain' });
  S(tw(0, 3), yard({ set(lt, u, t) { trade(t); }, cam: orbit([SQ[0], 1.5, SQ[2]], 9, 5, 0.6, 1.3, 56), overlay: pop('CARDS', 0.5, 0.2, -0.06, 0.9, '#ffd23f') }));
  S(tw(0, 8), yard({ set(lt, u, t) { trade(t); pose(hero, { pos: [SQ[0] + 1, 0.1, SQ[2] + 5], rot: 0.2, face: 'grin', scale: 0.7 }); hero.root.scale.setScalar(0.7); V2.talker(hero, t, 0.4, 'happy', 'wave', 1); }, cam: cam([SQ[0] + 2, 3, SQ[2] + 11], [SQ[0] + 1.5, 3, SQ[2] + 10], [SQ[0] + 1, 2.4, SQ[2] + 5], 48), overlay: pop('ME', 0.5, 0.2, 0.06, 0.9, '#ffffff') }));
  // L1 the rarest one
  K.talk(tw(1), tw(1, 6), { expr: 'smug', gest: 'flash', every: 1.0 });
  S(tw(1, 6), vault({ set(lt, u, t) { cardShot(t, lt, 1.4 + lt * 0.2); }, cam: cam([VAULT[0], 6.5, VAULT[2] + 12], [VAULT[0], 6.2, VAULT[2] + 7], [VAULT[0], 6, VAULT[2]], 50), overlay: pop('1st EDITION', 0.5, 0.18, -0.06, 0.8, '#ffd23f') }));
  S(tw(1, 9), vault({ set(lt, u, t) { cardShot(t, lt, 1.6, 1.6); }, cam: u => ({ p: [VAULT[0] + Math.sin(u * 1.2 - 0.6) * 6, 6.5, VAULT[2] + Math.cos(u * 1.2 - 0.6) * 6], l: [VAULT[0], 6, VAULT[2]], fov: 46 }), overlay: pop('FLAMEZARD', 0.5, 0.18, 0.06, 0.9, '#ff7a1a') }));
  // L2 worth $100,000
  S(tw(2), vault({ set(lt, u, t) { cardShot(t, lt, 1.6); cash.update(lt, [VAULT[0], 14, VAULT[2]]); }, cam: cam([VAULT[0] + 2, 4, VAULT[2] + 10], [VAULT[0] + 1, 4.5, VAULT[2] + 8], [VAULT[0], 6.5, VAULT[2]], 54), overlay: (ctx, lt, W, H, SC) => pop('$100,000', 0.5, 0.2, -0.06, 1.0, '#7bd389')(ctx, lt - (tw(2, 5) - tw(2)), W, H, SC) }));
  // L3 mom: too old, give them away (kid bedroom)
  const room = (o) => ({ light: 'warmK', room: true, center: [400, 0, 0], span: 20, ...o });
  const kidRoom = (t, momLvl) => { pose(hero, { pos: [398, 0.1, 2], rot: 0.4, face: 'sad', scale: 0.7 }); hero.root.scale.setScalar(0.7); V2.talker(hero, t, 0, 'worried', 'idle', 2); binder.visible = true; binder.position.copy(wpos(hero.armR, [0, -2.0, 0.6])); binder.rotation.set(-1.2, 0.4, 0); binder.scale.setScalar(0.5); pose(mom, { pos: [401.5, 0.1, 3.5], rot: -1.9, face: 'frown' }); V2.talker(mom, t, momLvl, 'serious', 'point', 3); };
  S(tw(3), room({ set(lt, u, t) { kidRoom(t, mouthAt(t) * 0 + K.chat(t, 3)); }, cam: cam([399, 6, 10], [399.5, 5.8, 9], [400, 3.4, 2.5], 54), overlay: pop('MOM', 0.5, 0.2, -0.06, 0.8, '#ff70a6') }));
  S(tw(3, 5), room({ set(lt, u, t) { kidRoom(t, K.chat(t, 3)); }, cam: headCam(mom, 4.6, 0.6, 0, 44), overlay: K.card(['"You\'re too old', 'for cards!"'], '#ffffff', '#1b1b1b', 0.24, 640) }));
  S(tw(3, 10), room({ set(lt, u, t) { kidRoom(t, K.chat(t, 3)); mom.armR.rotation.x = -1.6; mom.armR.rotation.z = -0.3; }, cam: headCam(hero, 3.4, -0.4, 0.2, 42), overlay: pop('GIVE THEM AWAY', 0.5, 0.2, 0.06, 0.7, '#ff5a5a') }));
  // L4 gave the binder to the kid next door
  S(tw(4), yard({ set(lt, u, t) { const k = clamp((lt - 0.3) / 0.6); pose(hero, { pos: [SQ[0] - 1.6, 0.1, SQ[2]], rot: Math.PI / 2, face: 'sad', scale: 0.7 }); hero.root.scale.setScalar(0.7); hero.armR.rotation.x = -1.4 * (1 - k); pose(neighbor, { pos: [SQ[0] + 1.6, 0.1, SQ[2]], rot: -Math.PI / 2, face: 'grin', scale: 0.7 }); neighbor.root.scale.setScalar(0.7); neighbor.armL.rotation.x = -1.4 * k; neighbor.root.position.y += k * Math.abs(Math.sin(t * 9)) * 0.5; binder.visible = true; binder.scale.setScalar(0.5); binder.position.copy(wpos(k < 0.5 ? hero.armR : neighbor.armL, [0, -2.0, 0.5])); binder.rotation.set(-1.4, 0, 0); }, cam: cam([SQ[0], 3.2, SQ[2] + 8], [SQ[0], 3.2, SQ[2] + 7], [SQ[0], 2.6, SQ[2]], 50), overlay: pop('BYE CARDS', 0.5, 0.2, -0.06, 0.8, '#ffffff') }));
  S(tw(4, 8), yard({ set(lt, u, t) { pose(neighbor, { pos: [SQ[0] + mix(1.6, 8, u), 0.1, SQ[2]], rot: Math.PI / 2, face: 'grin', walk: 2, t, scale: 0.7 }); neighbor.root.scale.setScalar(0.7); neighbor.armL.rotation.x = -1.4; binder.visible = true; binder.scale.setScalar(0.5); binder.position.copy(wpos(neighbor.armL, [0, -2.0, 0.5])); binder.rotation.set(-1.4, 0, 0); }, cam: headCam(neighbor, 5, -1, 0.5, 48) }));
  // L5 25 years later, mom moved, box
  const truck = L.truck('#ffffff');
  S(tw(5), yard({ set(lt, u, t) { truck.visible = true; truck.position.set(SQ[0] - 8, 0, SQ[2] + 2); truck.rotation.y = Math.PI / 2; pose(mom, { pos: [SQ[0] - 2 + Math.sin(t) * 0.3, 0.1, SQ[2] + 4], rot: -1.6, face: 'smile', walk: 1.2, t }); mom.armL.rotation.x = -1.4; mom.armR.rotation.x = -1.4; box.visible = true; box.scale.setScalar(0.5); box.position.copy(wpos(mom.torso, [0, -0.4, 1.4])); box.rotation.y = mom.root.rotation.y; }, cam: cam([SQ[0] + 6, 5, SQ[2] + 14], [SQ[0] + 5, 5, SQ[2] + 13], [SQ[0] - 4, 3, SQ[2] + 2], 56), overlay: pop('25 YEARS LATER', 0.5, 0.18, -0.06, 0.75, '#ffffff') }));
  K.studioShot(tw(5, 8), { expr: 'happy', gest: 'both', fx: (lt, u, t) => { box.visible = true; box.scale.setScalar(0.6); box.position.set(K.ST[0] + 2.2, 2.45, K.ST[2] + 1.7); box.rotation.y = 0.2; lbl.visible = true; lbl.position.set(K.ST[0] + 2.2, 3.2, K.ST[2] + 2.66); }, cam: faceCam(hero, 5.4, 0.6, 52, 0.7) });
  // L6 inside a tiny binder
  const deskBinder = (open = 0) => { binder.visible = true; binder.scale.setScalar(0.55); binder.position.set(K.ST[0] + 0.2, 2.6, K.ST[2] + 1.6); binder.rotation.set(0, 0, 0); binder.children[1].rotation.z = -Math.PI * (1 - open); binder.children[1].position.x = open ? 1.7 : -1.7; binder.children[1].position.y = open ? 0 : 0.27; binder.page.visible = open > 0; };
  K.studioShot(tw(6), { expr: 'shock', gest: 'idle', fx: () => deskBinder(0), cam: () => ({ p: [K.ST[0] + 0.6, 5.3, K.ST[2] + 4.5], l: [K.ST[0] + 0.2, 2.6, K.ST[2] + 1.6], fov: 44 }), overlay: pop('TINY BINDER', 0.5, 0.2, -0.06, 0.7, '#4cc9f0') });
  K.studioShot(tw(6, 4), { expr: 'happy', gest: 'both', cam: faceCam(hero, 3.6, -0.3, 44, 0.5) });
  // L7 opened it — Flamezard
  K.studioShot(tw(7), { expr: 'shock', gest: 'idle', fx: (lt) => { deskBinder(1); sparkle.update((lt * 1.2) % 1.6, [K.ST[0] + 0.8, 2.9, K.ST[2] + 1.6]); }, cam: () => ({ p: [K.ST[0] + 0.5, 6.1, K.ST[2] + 3.7], l: [K.ST[0] + 0.3, 2.6, K.ST[2] + 1.6], fov: 44 }), overlay: K.flash(0.1, 0.3, '255,240,160') });
  S(tw(7, 3), vault({ set(lt, u, t) { setDamaged(false); cardShot(t, lt, 1.6, 2.2); }, cam: cam([VAULT[0], 6.5, VAULT[2] + 9], [VAULT[0], 6.2, VAULT[2] + 6], [VAULT[0], 6, VAULT[2]], 48), overlay: pop('FLAMEZARD', 0.5, 0.18, -0.06, 0.9, '#ff7a1a') }));
  S(tw(7, 4), vault({ set(lt, u, t) { setDamaged(false); cardShot(t, lt, 1.6, 2.2); }, cam: () => ({ p: [VAULT[0] - 1.2, 7.6, VAULT[2] + 3.4], l: [VAULT[0] - 0.8, 7.2, VAULT[2]], fov: 40 }), overlay: pop('1st EDITION', 0.5, 0.2, 0.06, 0.8, '#ffd23f') }));
  S(tw(7, 6), vault({ set(lt, u, t) { setDamaged(false); cardShot(t, lt, 1.6, 3); }, cam: u => ({ p: [VAULT[0] + Math.sin(u * 2 - 1) * 5, 6.4, VAULT[2] + Math.cos(u * 2 - 1) * 5], l: [VAULT[0], 6, VAULT[2]], fov: 46 }), overlay: K.all(pop('HOLO', 0.5, 0.2, -0.06, 0.9, '#c79bff'), K.flash(0, 0.2, '255,240,200')) }));
  // L8 screamed, rich
  K.studioShot(tw(8), { expr: 'shock', gest: 'both', fx: (lt, u, t) => { hero.root.position.y += Math.abs(Math.sin(t * 10)) * 0.6; hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; }, cam: faceCam(hero, 3.4, 0, 44, 0.4), shake: 0.12, overlay: pop('AAAAH', 0.5, 0.22, -0.1, 1.0, '#ffffff') });
  K.studioShot(tw(8, 2), { expr: 'happy', gest: 'both', fx: (lt, u, t) => { cash.update(lt, [K.ST[0], 10, K.ST[2]]); hero.armL.rotation.z = -2.7; hero.armR.rotation.z = 2.7; hero.root.position.y += Math.abs(Math.sin(t * 8)) * 0.4; }, cam: faceCam(hero, 6.4, 0.8, 56, 1.0), overlay: pop('RICH!', 0.5, 0.2, 0.08, 1.1, '#7bd389') });
  // L9 looked closer (slow push)
  S(tw(9), vault({ light: 'studio', set(lt, u, t) { setDamaged(false); cardAt([VAULT[0], 6, VAULT[2]], 0, 0, 1.6); }, cam: u => ({ p: [VAULT[0], 6, VAULT[2] + mix(9, 4.2, ease(u))], l: [VAULT[0], 6, VAULT[2]], fov: 44 }), overlay: K.vignette('rgba(0,0,0,0.55)') }));
  // L10 damage reveal
  S(tw(10), vault({ light: 'studio', set(lt, u, t) { setDamaged(true); cardAt([VAULT[0], 6, VAULT[2]], 0, 0, 1.6); }, cam: () => ({ p: [VAULT[0] + 1.3, 8.0, VAULT[2] + 2.6], l: [VAULT[0] + 1.3, 7.8, VAULT[2]], fov: 40 }), overlay: K.all(K.flash(0, 0.15), pop('BENT', 0.5, 0.2, -0.06, 0.9, '#ff5a5a')) }));
  S(tw(10, 2), vault({ light: 'studio', set(lt, u, t) { setDamaged(true); cardAt([VAULT[0], 6, VAULT[2]], 0, 0.15, 1.6); }, cam: () => ({ p: [VAULT[0] - 0.6, 5.2, VAULT[2] + 2.4], l: [VAULT[0] - 0.4, 5.4, VAULT[2]], fov: 40 }), overlay: pop('SCRATCHED', 0.5, 0.2, 0.06, 0.8, '#ff5a5a') }));
  S(tw(10, 3), vault({ light: 'studio', set(lt, u, t) { setDamaged(true); cardAt([VAULT[0], 6, VAULT[2]], 0, 0, 1.6); }, cam: u => ({ p: [VAULT[0], 6, VAULT[2] + mix(5, 8, u)], l: [VAULT[0], 6, VAULT[2]], fov: 46 }), overlay: K.all(K.tint('rgba(200,190,170,0.25)'), pop('FADED', 0.5, 0.2, -0.06, 0.8, '#c9b98a')) }));
  // L11 worth three dollars
  K.studioShot(tw(11), { expr: 'shock', gest: 'idle', fx: (lt, u, t) => { hero.head.rotation.x = 0.2; }, cam: faceCam(hero, 3.2, 0, 40, 0.3), overlay: (ctx, lt, W, H, SC) => pop('$3', 0.5, 0.22, -0.06, 1.3, '#ff5a5a')(ctx, lt - (tw(11, 1) - tw(11)), W, H, SC) });
  K.studioShot(tw(11, 2), { expr: 'blink', gest: 'idle', fx: (lt, u, t) => { hero.body.rotation.x = 0.4 * clamp(lt / 0.5); hero.head.rotation.x = 0.4; hero.armL.rotation.z = -0.1; }, cam: faceCam(hero, 6, -0.6, 54, 0.3), overlay: K.tint('rgba(60,80,140,0.2)') });
  // L12 parents / L13 kids — sleeves
  K.talk(tw(12), tw(13), { expr: 'serious', gest: (t) => t < tw(12, 2) ? 'point' : 'count', every: 1.15 });
  K.talk(tw(13), tw(13, 2), { expr: 'happy', gest: 'point', every: 1.0 });
  S(tw(13, 2), vault({ light: 'studio', set(lt, u, t) { setDamaged(false); const k = easeOut(clamp(lt / 0.7)); cardAt([VAULT[0], 6 + (1 - k) * 4, VAULT[2]], 0, 0, 1.6); sleeve.visible = true; sleeve.position.set(VAULT[0], 6, VAULT[2]); sleeve.scale.setScalar(1.6); sparkle.update(lt - 0.7, [VAULT[0], 6, VAULT[2] + 0.5]); }, cam: cam([VAULT[0] + 1, 6.4, VAULT[2] + 9], [VAULT[0] + 0.5, 6.2, VAULT[2] + 8], [VAULT[0], 6, VAULT[2]], 46), overlay: pop('SLEEVES!', 0.5, 0.2, -0.06, 0.9, '#4cc9f0') }));
  // L14 plot twist
  K.studioShot(tw(14), { expr: 'smug', gest: 'hush', cam: faceCam(hero, 3.6, 0.3, 44, 0.5), overlay: K.all(K.glitch, pop('PLOT TWIST', 0.5, 0.2, -0.06, 0.9, '#ff4d8d')) });
  K.studioShot(tw(14, 2), { expr: 'smug', gest: 'shrug', cam: faceCam(hero, 5.2, -0.8, 52, 0.6), overlay: (ctx, lt, W, H, SC) => { if (lt < 0) return; const s = lt < 0.1 ? 2 - easeOut(lt / 0.1) : 1; ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.rotate(-0.25); ctx.scale(s, s); ctx.lineWidth = 16 * SC; ctx.strokeStyle = '#e63946'; ctx.strokeRect(-260 * SC, -90 * SC, 520 * SC, 180 * SC); ctx.fillStyle = '#e63946'; ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FAKE', 0, 10 * SC); ctx.restore(); } });
  K.studioShot(tw(14, 7), { expr: 'happy', gest: 'explain', cam: faceCam(hero, 4.4, 0.5, 48, 0.6) });
  K.studioShot(tw(14, 11), { expr: 'happy', gest: 'point', cam: faceCam(hero, 4.0, 0, 46, 0.8), overlay: K.follow(0.05) });

  return K.finalize(['cards', 'rarest', 'first', 'edition', 'holographic', 'flamezard', 'hundred', 'thousand', 'dollars', 'mom', 'old', 'away', 'binder', 'twenty', 'box', 'tiny', 'favorite', 'opened', 'holo', 'screamed', 'rich', 'closer', 'bent', 'scratches', 'faded', 'three', 'never', 'treasures', 'sleeves', 'plot', 'twist', 'true', 'believed', 'follow'], () => { setDamaged(false); });
}
