// Creepy episode: "every night at 3 AM, all the doors change places". VHS mood, no music.
import { lib } from '../common.js';
import { kit } from '../kit.js';
import { creepy } from '../creepy.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L); const C = creepy(A, K);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const plate = (txt, w = 2.2) => L.board(w, 0.55, (c, cw, ch) => { c.fillStyle = '#c8a050'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#2b1a0a'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cw / 2, ch / 2 + 6); });
  const keep = [];
  // ================================================================= a free-standing door frame with a "room" behind it (street portal)
  const PD = H(4, 6, 0);
  const portal = new THREE.Group(); portal.position.set(...PD); scene.add(portal);
  for (const x of [-1.45, 1.45]) mesh(new THREE.BoxGeometry(0.3, 5, 0.6), M('#3a2a1a'), x, 2.5, 0, portal); mesh(new THREE.BoxGeometry(3.2, 0.4, 0.6), M('#3a2a1a'), 0, 4.8, 0, portal);
  const leafPivot = new THREE.Group(); leafPivot.position.set(-1.25, 0, 0.32); portal.add(leafPivot); mesh(rb(2.5, 4.4, 0.18, 0.06), M('#6a1e1e'), 1.25, 2.25, 0, leafPivot); mesh(new THREE.SphereGeometry(0.13, 10, 8), M('#e8c547', { metalness: 0.7 }), 2.2, 2.2, 0.14, leafPivot);
  const rooms = {};
  const makeRoom = (key, wall, fill) => { const g = new THREE.Group(); g.position.set(PD[0], 0, PD[2] - 4.4); g.visible = false; scene.add(g); const bm = new THREE.MeshStandardMaterial({ color: wall, side: THREE.BackSide, roughness: 0.9, emissive: wall, emissiveIntensity: 0.55 }); mesh(new THREE.BoxGeometry(8, 6, 8), bm, 0, 3, 0, g); const gl = glow('#ffd9a0', 7, 0.5); gl.position.set(0, 4.6, 0); g.add(gl); fill(g); rooms[key] = g; return g; };
  makeRoom('bakery', '#e8c890', (g) => { for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(6, 0.2, 1), M('#8a5a2b'), 0, 1.2 + i * 1.3, -3.4, g); for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(0.35, 10, 8), M('#d89a4a'), -2.5 + k, 1.55 + i * 1.3, -3.4, g).scale.set(1.4, 0.8, 1); } });
  makeRoom('bank', '#7a8a9a', (g) => { const v = mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 24), M('#a0a8b0', { metalness: 0.8 }), 0, 2.6, -3.6, g); v.rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(1.2, 0.15, 8, 24), M('#e8c547', { metalness: 0.8 }), 0, 2.6, -3.3, g); });
  const sleeper = K.extras(1, 9, 'open')[0];
  makeRoom('bedroom', '#4a3a5a', (g) => { mesh(rb(3.4, 1.0, 5.6, 0.15), M('#6a4a3a'), 0, 0.5, -1.2, g); mesh(rb(3.2, 0.6, 5.4, 0.2), M('#d8d8e8'), 0, 1.2, -1.2, g); });
  const showRoom = (k) => Object.entries(rooms).forEach(([n, g]) => (g.visible = n === k));
  // ================================================================= Max's bedroom (ROOM at x=400) + the closet that isn't there
  const CL = [404.5, 0, -7.6];
  const closet = new THREE.Group(); closet.position.set(...CL); scene.add(closet); mesh(rb(3.0, 5.0, 0.4, 0.08), M('#2a1a10'), 0, 2.5, 0, closet); const clLeaf = new THREE.Group(); clLeaf.position.set(-1.2, 0, 0.22); closet.add(clLeaf); mesh(rb(2.4, 4.5, 0.14, 0.05), M('#d8d0c0'), 1.2, 2.3, 0, clLeaf); mesh(new THREE.SphereGeometry(0.12, 10, 8), M('#c0c0c0', { metalness: 0.7 }), 2.1, 2.2, 0.12, clLeaf);
  const underGlow = glow('#ffcf8a', 3, 0.0); underGlow.position.set(CL[0], 0.25, CL[2] + 0.4); scene.add(underGlow);
  const room = (o) => ({ light: 'roomCreep', room: true, center: [400, 0, 0], span: 20, ...o });
  const inBed = (face = 'open') => { pose(hero, { pos: [0, 0, 0], face }); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(401.5, 3.4, -0.7); };
  const flashlight = prop(new THREE.Group()); scene.add(flashlight); mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.2, 10), M('#2b2b2b'), 0, 0, 0, flashlight).rotation.x = Math.PI / 2;
  // ================================================================= the hallway of doors (x = -1200)
  const HW = [-1200, 0, 0], HL = 80;
  { const g = new THREE.Group(); g.position.set(...HW); scene.add(g); const wall = canvasTex(128, 128, (c) => { c.fillStyle = '#3a2e2a'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#4a3a32'; for (let x = 0; x < 128; x += 16) c.fillRect(x, 0, 6, 128); }); wall.wrapS = wall.wrapT = THREE.RepeatWrapping; wall.repeat.set(20, 2);
    const wm = new THREE.MeshStandardMaterial({ map: wall, roughness: 0.95 }); for (const x of [-4, 4]) { const w = mesh(new THREE.PlaneGeometry(HL, 7), wm, x, 3.5, -HL / 2, g); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
    const fl = mesh(new THREE.PlaneGeometry(8, HL), M('#2a1e18', { roughness: 0.8 }), 0, 0.01, -HL / 2, g); fl.rotation.x = -Math.PI / 2; const ce = mesh(new THREE.PlaneGeometry(8, HL), M('#1a1410'), 0, 7, -HL / 2, g); ce.rotation.x = Math.PI / 2;
    const rug = mesh(new THREE.PlaneGeometry(2.4, HL), M('#5a1414', { roughness: 1 }), 0, 0.02, -HL / 2, g); rug.rotation.x = -Math.PI / 2;
  }
  const names = ['GRANDMA', 'THE MAYOR', 'GARY', 'BRENDA', 'WALTER', 'PETE', 'DORIS', 'GERALD', 'TOM', 'ANNA'];
  const hallDoors = names.map((n, i) => { const side = i % 2 ? 1 : -1; const z = HW[2] - 6 - Math.floor(i / 2) * 12 - (i % 2) * 3; const d = L.door2(scene, HW[0] + side * 3.9, 0, z, side > 0 ? -Math.PI / 2 : Math.PI / 2, ['#6a1e1e', '#2a4a3a', '#3a3a5a', '#5a4a2a'][i % 4]); const p = plate(n); scene.add(p); p.position.set(HW[0] + side * 3.75, 4.6, z); p.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; keep.push(p); return { d, z, side }; });
  const lamps = Array.from({ length: 8 }, (_, i) => { const g = glow('#ffd9a0', 6, 0.7); g.position.set(HW[0], 6.6, HW[2] - 4 - i * 10); scene.add(g); return g; });
  // the end door (open, with MAX on it)
  const ED = [HW[0], 0, HW[2] - HL + 2];
  { const g = new THREE.Group(); g.position.set(...ED); scene.add(g); mesh(new THREE.BoxGeometry(8, 7, 0.3), M('#2a201a'), 0, 3.5, -0.4, g); mesh(rb(3.2, 5, 0.6, 0.08), M('#2a1a10'), 0, 2.5, 0, g); const dark = mesh(new THREE.PlaneGeometry(2.6, 4.6), new THREE.MeshBasicMaterial({ color: '#000000' }), 0, 2.3, 0.05, g); }
  const endLeaf = new THREE.Group(); endLeaf.position.set(ED[0] - 1.25, 0, ED[2] + 0.32); scene.add(endLeaf); mesh(rb(2.5, 4.4, 0.18, 0.06), new THREE.MeshStandardMaterial({ color: '#8a2020', emissive: '#4a0808', emissiveIntensity: 1 }), 1.25, 2.25, 0, endLeaf);
  const maxPlate = plate('MAX'); scene.add(maxPlate); maxPlate.position.set(ED[0], 5.4, ED[2] + 0.4); keep.push(maxPlate);
  const endGlow = glow('#ff4040', 9, 0.0); const endLamp = glow('#ffd9a0', 8, 0.8); endLamp.position.set(ED[0], 6.4, ED[2] + 6); scene.add(endLamp); endGlow.position.set(ED[0], 2.4, ED[2] - 0.5); scene.add(endGlow);
  const hall = (o) => ({ light: 'roomCreep', center: HW, span: 40, fog: [10, 90], ...o });
  const walkHall = (t, z, run = false) => { pose(hero, { pos: [HW[0], 0.1, HW[2] + z], rot: run ? 0 : Math.PI, face: run ? 'shock' : 'frown', walk: run ? 3 : 1, t }); hero.armR.rotation.x = -1.4; flashlight.visible = true; flashlight.position.copy(wpos(hero.armR, [0, -2.1, 0.4])); flashlight.rotation.y = run ? 0 : Math.PI; const p = hero.root.position; C.torch(true, [p.x + 0.5, 4.4, p.z], [p.x, 2, p.z + (run ? 12 : -12)], 120); };
  const lampFlicker = (t) => lamps.forEach((g, i) => { const r = Math.sin(t * 31 + i * 4) * Math.sin(t * 11 + i); g.material.opacity = r > 0.55 ? 0.05 : 0.7; });
  // ================================================================= interiors: grandma, the mayor, the kitchen
  const IN = [600, 0, -600];
  L.interior(IN[0], IN[2], 20, 16, 8, { doors: false, windows: false, lamps: [[0, 0]] });
  const gDoor = L.door2(scene, IN[0] - 4, 0, IN[2] - 7.8, 0, '#3a3a5a');
  const chair = new THREE.Group(); chair.position.set(IN[0] - 4, 0, IN[2] - 6.4); chair.rotation.x = 0.5; scene.add(chair); mesh(rb(1.6, 0.25, 1.6, 0.05), M('#8a5a2b'), 0, 1.6, 0, chair); for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) mesh(new THREE.BoxGeometry(0.15, 1.6, 0.15), M('#6b4226'), x, 0.8, z, chair); mesh(new THREE.BoxGeometry(1.6, 1.8, 0.15), M('#8a5a2b'), 0, 2.6, -0.75, chair);
  const gBed = new THREE.Group(); gBed.position.set(IN[0] + 3, 0, IN[2] - 3); scene.add(gBed); mesh(rb(4, 1.2, 7, 0.15), M('#6a4a3a'), 0, 0.6, 0, gBed); mesh(rb(3.8, 0.7, 6.8, 0.2), M('#c8b8e8'), 0, 1.4, 0, gBed);
  const KI = [-600, 0, -600];
  L.interior(KI[0], KI[2], 20, 16, 8, { doors: false, windows: true, lamps: [[0, 0]] });
  { const g = new THREE.Group(); g.position.set(...KI); scene.add(g); mesh(rb(10, 3, 2, 0.1), M('#e8e2d6'), -3, 1.5, -6.8, g); mesh(new THREE.BoxGeometry(10.2, 0.3, 2.2), M('#4a4e58'), -3, 3.1, -6.8, g); mesh(rb(2.4, 6, 2, 0.2), M('#f4f4f4'), 6.5, 3, -6.8, g); }
  const kDoor = L.door2(scene, KI[0] + 2.5, 0, KI[2] - 7.8, 0, '#5a0e0e');
  const kGap = glow('#ff3b3b', 3.4, 0.0); kGap.position.set(KI[0] + 2.5, 0.2, KI[2] - 7.5); scene.add(kGap);
  const planks = [0, 1, 2].map(() => { const p = prop(mesh(new THREE.BoxGeometry(3.6, 0.4, 0.15), M('#a0703a'), 0, 0, 0)); scene.add(p); return p; });
  const hammer = prop(new THREE.Group()); scene.add(hammer); mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), M('#8a5a2b'), 0, 0, 0, hammer); mesh(new THREE.BoxGeometry(0.5, 0.25, 0.25), M('#555'), 0, 0.55, 0, hammer);
  const extras = K.extras(6, 2, 'open');
  const nightTown = (o) => ({ light: 'creep', center: SQ, span: 40, fog: [30, 240], ...o });
  const inside = (o) => ({ light: 'roomCreep', center: IN, span: 20, fog: [30, 200], ...o });

  // L0 every night at 3 AM the doors change places
  S(0, nightTown({ set(lt, u, t) { C.flicker(t); }, cam: u => ({ p: H(-4, 34, 10), l: H(0, 0, 4), fov: 58 }), overlay: C.cpop('03:00 AM', 0.2) }));
  S(tw(0, 8), nightTown({ set(lt, u, t) { C.flicker(t); const k = clamp(lt / 1.6); portal.position.set(PD[0] + Math.sin(t * 40) * 0.06 * (1 - k), 0, PD[2]); portal.rotation.y = Math.sin(k * Math.PI) * 0.6; }, cam: cam(H(4, 16, 3), H(4, 14, 3), H(4, 6, 2.5), 50), shake: 0.08, overlay: C.cpop('ALL THE DOORS') }));
  // L1 your front door opens into the bakery / bank / bedroom
  const portalShot = (ts, key, label, fx) => S(ts, nightTown({ set(lt, u, t) { showRoom(key); leafPivot.rotation.y = easeOut(clamp(lt / 0.5)) * 1.5; if (fx) fx(t); }, cam: cam(H(4, 13, 2.8), H(4, 11, 2.8), H(4, 4, 2.6), 46), overlay: C.cpop(label) }));
  portalShot(tw(1, 7), 'bakery', 'THE BAKERY');
  portalShot(tw(1, 10), 'bank', 'THE BANK');
  portalShot(tw(1, 12), 'bedroom', "SOMEONE'S BEDROOM", (t) => { const g = rooms.bedroom; pose(sleeper, { pos: [0, 0, 0], face: 'open' }); sleeper.root.rotation.set(-Math.PI / 2, 0, 0); sleeper.root.position.set(g.position.x, 1.9, g.position.z + 1.0); sleeper.head.rotation.y = 0.5 + Math.sin(t * 0.5) * 0.05; });
  S(tw(1), { light: 'creep', center: SQ, span: 40, fog: [30, 240], set(lt, u, t) { showRoom(null); leafPivot.rotation.y = 0; }, cam: cam(H(4, 12, 3), H(4, 11, 3), H(4, 6, 2.6), 46) });
  // L2 nobody opens a door at night. That's the rule.
  S(tw(2), nightTown({ set(lt, u, t) { C.flicker(t); pose(hero, { pos: H(-6, 12), rot: 0.4, face: 'smile' }); C.faceLit(hero, t, 'serious', 'hush'); }, cam: faceCam(hero, 4.6, 0.3, 48, 0.5) }));
  S(tw(2, 7), nightTown({ set(lt, u, t) { C.flicker(t); }, cam: u => ({ p: H(mix(-10, 10, u), 18, 3), l: H(mix(-10, 10, u), 0, 3), fov: 50 }), overlay: C.cpop("THAT'S THE RULE") }));
  // L3 grandma: chair under the doorknob
  S(tw(3), inside({ set(lt, u, t) { pose(grandma, { pos: [0, 0, 0], face: 'open' }); grandma.root.rotation.set(-Math.PI / 2, 0, 0); grandma.root.position.set(IN[0] + 3, 2.3, IN[2] - 0.6); grandma.head.rotation.y = -0.5; C.torch(true, [IN[0] - 2, 6, IN[2] + 2], [IN[0] - 4, 2, IN[2] - 6.5], 50); }, cam: cam([IN[0] + 6, 6, IN[2] + 6], [IN[0] + 5.5, 6, IN[2] + 5.5], [IN[0], 2.5, IN[2] - 4], 54) }));
  S(tw(3, 4), inside({ set(lt, u, t) { C.torch(true, [IN[0] - 2, 5, IN[2] + 1], [IN[0] - 4, 2, IN[2] - 6.5], 70); }, cam: () => ({ p: [IN[0] - 1.5, 3, IN[2] - 2.5], l: [IN[0] - 4, 2, IN[2] - 7], fov: 48 }), overlay: C.cpop('A CHAIR') }));
  // L4 the mayor nailed his door shut, from the inside
  S(tw(4), inside({ set(lt, u, t) { pose(mayor, { pos: [IN[0] - 4, 0.1, IN[2] - 6], rot: Math.PI, face: 'frown' }); mayor.armR.rotation.x = -2.0 + Math.abs(Math.sin(t * 9)) * 1.0; hammer.visible = true; hammer.position.copy(wpos(mayor.armR, [0, -2.0, 0.4])); planks.forEach((p, i) => { p.visible = i < 1 + Math.floor(lt * 1.5); p.position.set(IN[0] - 4, 1.4 + i * 1.3, IN[2] - 7.6); p.rotation.z = (i - 1) * 0.25; }); C.torch(true, [IN[0] - 2, 6, IN[2] - 2], [IN[0] - 4, 2.5, IN[2] - 7], 60); }, cam: cam([IN[0] - 1, 4.5, IN[2] - 1], [IN[0] - 1.5, 4.5, IN[2] - 1.5], [IN[0] - 4, 3, IN[2] - 7], 54), overlay: C.cpop('NAILED SHUT') }));
  S(tw(4, 6), inside({ set(lt, u, t) { pose(mayor, { pos: [IN[0] - 4, 0.1, IN[2] - 6], rot: 0, face: 'frown' }); V2.talker(mayor, t, 0, 'scared', 'idle', 4); planks.forEach((p, i) => { p.visible = true; p.position.set(IN[0] - 4, 1.4 + i * 1.3, IN[2] - 7.6); p.rotation.z = (i - 1) * 0.25; }); C.torch(true, [IN[0] - 4, 5, IN[2] - 1], wpos(mayor.head).toArray(), 70); }, cam: headCam(mayor, 4.4, 0.4, 0, 44), overlay: C.cpop('FROM THE INSIDE') }));
  // L5 knocking, three knocks, 3 AM (Max in bed)
  S(tw(5), room({ set(lt, u, t) { inBed('open'); C.torch(true, [401, 7, 1], [401.5, 3.5, -3], 30); }, cam: u => ({ p: [401.5 + 0.3, mix(9.6, 8.6, u), -3.2], l: [401.5, 3, -3.9], fov: 46 }), overlay: C.knock(tw(5, 5) - tw(5) - 0.3) }));
  S(tw(5, 7), room({ set(lt, u, t) { inBed('shock'); }, cam: () => ({ p: [398, 2.2, 6], l: [398, 6, -7.8], fov: 54 }), overlay: C.cpop('3:00 AM', 0.2, '#ff4d4d') }));
  // L6 from my closet
  S(tw(6), room({ set(lt, u, t) { inBed('shock'); closet.position.x = CL[0] + Math.sin(t * 50) * 0.04; underGlow.material.opacity = 0.6; C.torch(true, [401, 6, 2], [CL[0], 2.5, CL[2]], 40); }, cam: cam([401, 4, 1], [401.5, 4, 0], [CL[0], 2.6, CL[2]], 48), overlay: C.knock(0.2) }));
  // L7 I don't have a closet (face, torch)
  S(tw(7), room({ set(lt, u, t) { pose(hero, { pos: [401, 0.1, 0], rot: Math.PI + 0.3, face: 'smile' }); C.faceLit(hero, t, 'scared', 'idle', 60); }, cam: () => { const e = wpos(hero.head, [0, 0.6, 0]); return { p: [e.x - 1.5, e.y - 0.6, e.z - 5.5], l: [e.x, e.y - 1.0, e.z], fov: 46 }; } }));
  // L8 opened it anyway
  S(tw(8), room({ set(lt, u, t) { pose(hero, { pos: [CL[0] - 0.6, 0.1, CL[2] + 2.2], rot: Math.PI, face: 'frown' }); hero.armR.rotation.x = -1.4; clLeaf.rotation.y = -easeOut(clamp((lt - 0.3) / 0.8)) * 1.4; underGlow.material.opacity = 0.9; C.torch(true, [CL[0] + 2, 6, CL[2] + 5], [CL[0], 2.5, CL[2]], 40); }, cam: cam([CL[0] + 3, 4.5, CL[2] + 6], [CL[0] + 2.6, 4.5, CL[2] + 5.4], [CL[0], 3, CL[2]], 50) }));
  // L9 a long hallway full of doors
  S(tw(9), hall({ set(lt, u, t) { lampFlicker(t); walkHall(t, -mix(2, 8, u)); }, cam: u => ({ p: [HW[0] + 0.6, 4, HW[2] + 4 - u * 4], l: [HW[0], 3, HW[2] - 40], fov: 52 }), overlay: C.cpop('A HALLWAY') }));
  S(tw(9, 6), hall({ set(lt, u, t) { lampFlicker(t); walkHall(t, -mix(8, 14, u)); }, cam: u => ({ p: [HW[0], 5.6, HW[2] - 30], l: [HW[0], 3, HW[2] - 6], fov: 50 }), overlay: C.cpop('FULL OF DOORS') }));
  // L10-11 every door had a name: Grandma, the Mayor, Gary
  S(tw(10), hall({ set(lt, u, t) { lampFlicker(t); walkHall(t, -mix(14, 18, u)); }, cam: () => ({ p: [HW[0] + 1, 4.8, hallDoors[1].z + 4], l: [HW[0] + 3.8, 4.4, hallDoors[1].z], fov: 44 }) }));
  [0, 1, 2].forEach((i) => S(tw(11, [0, 1, 3][i]), hall({ set(lt, u, t) { lampFlicker(t); hallDoors[i].d.position.x = HW[0] + hallDoors[i].side * 3.9 + Math.sin(t * 60) * 0.02; }, cam: () => { const d = hallDoors[i]; return { p: [HW[0] - d.side * 1.5, 4.6, d.z + 3], l: [HW[0] + d.side * 3.8, 4.4, d.z], fov: 42 }; } })));
  // L12 at the very end, one door was open
  S(tw(12), hall({ fog: [10, 120], set(lt, u, t) { lampFlicker(t); endLeaf.rotation.y = -1.1; endGlow.material.opacity = 0.3 + 0.2 * Math.sin(t * 7); }, cam: u => ({ p: [HW[0], 3.4, HW[2] - HL + mix(30, 16, ease(u))], l: [ED[0], 2.6, ED[2]], fov: 46 }) }));
  // L13 it had my name
  S(tw(13), hall({ fog: [10, 120], set(lt, u, t) { lampFlicker(t); endLeaf.rotation.y = -1.1; endGlow.material.opacity = 0.4; }, cam: u => ({ p: [ED[0] + 0.3, 5.4, ED[2] + mix(6, 3.5, ease(u))], l: [ED[0], 5.4, ED[2] + 0.4], fov: 40 }), overlay: C.cpop('MY NAME', 0.2, '#ff4d4d') }));
  // L14-15 something inside was knocking from the other side
  S(tw(14), hall({ light: 'creepRed', fog: [10, 120], set(lt, u, t) { lampFlicker(t * 2); endLeaf.rotation.y = -1.1 + Math.abs(Math.sin(t * 9)) * 0.08; endGlow.material.opacity = 0.6 + 0.3 * Math.sin(t * 17); walkHall(t, -HL + 12); hero.root.rotation.y = Math.PI; }, cam: () => ({ p: [ED[0] - 1.6, 3.6, ED[2] + 9], l: [ED[0], 2.6, ED[2]], fov: 48 }), shake: 0.06 }));
  S(tw(15), hall({ light: 'creepRed', fog: [10, 120], set(lt, u, t) { endLeaf.rotation.y = -1.1 + Math.abs(Math.sin(t * 9)) * 0.1; endGlow.material.opacity = 0.9; }, cam: () => ({ p: [ED[0] + 0.5, 2.6, ED[2] + 3], l: [ED[0], 2.4, ED[2] - 1], fov: 44 }), shake: 0.1, overlay: C.knock(0.05, 3, 0.32) }));
  // L16 ran back and slammed it shut
  S(tw(16), hall({ light: 'creepRed', set(lt, u, t) { lampFlicker(t * 3); walkHall(t, -HL + 12 + u * 40, true); }, cam: () => { const p = hero.root.position; return { p: [p.x + 0.6, 4.2, p.z + 6], l: [p.x, 3.6, p.z], fov: 56 }; }, overlay: K.speed, shake: 0.1 }));
  S(tw(16, 4), room({ set(lt, u, t) { pose(hero, { pos: [CL[0] - 0.6, 0.1, CL[2] + 2.2], rot: Math.PI, face: 'shock' }); hero.armR.rotation.x = -1.4; hero.armL.rotation.x = -1.4; clLeaf.rotation.y = -1.4 * (1 - easeOut(clamp(lt / 0.25))); underGlow.material.opacity = 0; }, cam: cam([CL[0] + 3, 4.5, CL[2] + 6], [CL[0] + 2.8, 4.5, CL[2] + 5.8], [CL[0], 3, CL[2]], 50), shake: 0.3, overlay: (ctx, lt, W, H, SC) => { if (lt > 0.25) { K.flash(0.25, 0.15)(ctx, lt, W, H, SC); C.cpop('SLAM')(ctx, lt - 0.25, W, H, SC); } } }));
  // L17 this morning, the closet is gone
  S(tw(17), { light: 'gloom', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { closet.visible = false; pose(hero, { pos: [CL[0] - 0.6, 0.1, CL[2] + 3], rot: Math.PI, face: 'open' }); }, cam: cam([CL[0] + 3, 4.5, CL[2] + 8], [CL[0] + 2.6, 4.5, CL[2] + 7.4], [CL[0], 3, CL[2]], 50), overlay: C.cpop('GONE') });
  // L18 a new door in my kitchen
  S(tw(18), { light: 'gloom', center: KI, span: 20, fog: [30, 200], set(lt, u, t) { kGap.material.opacity = 0.5 + 0.3 * Math.sin(t * 6); }, cam: u => ({ p: [KI[0] + 2.5, 4, KI[2] + mix(6, 2, ease(u))], l: [KI[0] + 2.5, 2.4, KI[2] - 7.8], fov: 48 }), overlay: C.cpop('A NEW DOOR', 0.2, '#ff4d4d') });
  // L19 CTA (torch, the red door behind)
  S(tw(19), { light: 'roomCreep', center: KI, span: 20, fog: [30, 200], set(lt, u, t) { kGap.material.opacity = 0.7; pose(hero, { pos: [KI[0] + 0.5, 0.1, KI[2] - 2], rot: 0.2, face: 'smile' }); C.faceLit(hero, t, 'serious', 'point', 70); }, cam: faceCam(hero, 4.6, 0.6, 50, 0.6), overlay: K.follow(0.1) });
  S(tw(19, 3), { light: 'roomCreep', center: KI, span: 20, fog: [30, 200], set(lt, u, t) { kGap.material.opacity = 1; kDoor.position.x = KI[0] + 2.5 + Math.sin(t * 50) * 0.03; }, cam: u => ({ p: [KI[0] + 2.5, 1.0, KI[2] - 4], l: [KI[0] + 2.5, 1.0, KI[2] - 7.8], fov: 44 }), overlay: C.knock(0.1, 3, 0.3) });

  const out = K.finalize(['three', 'doors', 'bakery', 'bank', 'bedroom', 'nobody', 'rule', 'chair', 'doorknob', 'nailed', 'inside', 'knocking', 'knocks', 'closet', 'don\'t', 'anyway', 'hallway', 'name', 'grandma', 'mayor', 'gary', 'open', 'my', 'something', 'ran', 'slammed', 'gone', 'kitchen', 'not', 'opening'], () => { keep.forEach(o => (o.visible = true)); C.reset(); closet.visible = true; clLeaf.rotation.y = 0; underGlow.material.opacity = 0; showRoom(null); leafPivot.rotation.y = 0; portal.position.set(...PD); portal.rotation.y = 0; endGlow.material.opacity = 0; kGap.material.opacity = 0; flashlight.visible = false; });
  C.applyTV(undefined, 'CH 03');
  return out;
}
