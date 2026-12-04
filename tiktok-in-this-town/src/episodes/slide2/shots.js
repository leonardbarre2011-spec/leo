// Episode: "In my town, the slide at the park never ends." Built to loop: last line == first line, last shot == first shot. v2 cast.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, scene, prop, canvasTex, glow, PRESETS, V2, makeTree } = A;
  const L = lib(A); const K = kit(A, L);
  const { pop } = K;
  PRESETS.parkL = { top: '#2f7ae0', bot: '#d8ecff', sun: '#fff4d8', sunI: 3.0, hs: '#e8f4ff', hg: '#5a8a3a', hI: 1.3, fog: '#d0e4f4', elev: 0.9, az: 0.7, night: false, exp: 1.08 };
  PRESETS.skyL = { top: '#3a8af0', bot: '#e8f4ff', sun: '#ffffff', sunI: 3.0, hs: '#ffffff', hg: '#9ac8f0', hI: 1.6, fog: '#cfe6ff', elev: 1.0, az: 0.5, night: false, exp: 1.1 };
  PRESETS.spaceL = { top: '#02030c', bot: '#0a0a2a', sun: '#d8e0ff', sunI: 2.0, hs: '#8a9ad8', hg: '#1a1a3a', hI: 1.4, fog: '#05061a', elev: 0.6, az: -0.6, night: true, exp: 1.3 };
  PRESETS.lightL = { top: '#ffffff', bot: '#fff8e0', sun: '#ffffff', sunI: 3.0, hs: '#ffffff', hg: '#fff0d0', hI: 2.2, fog: '#fffaf0', elev: 1.0, az: 0.5, night: false, exp: 1.3 };
  const PK = [6000, 0, -6000];      // park (slide axis)
  const RC = [6000, 600, -7400];    // ride world (sky)
  const R = 9, PI2 = Math.PI * 2, PT = 7, RW = 2.2, TOP = 14;

  // ================================================================= textures / materials
  const tex = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; };
  const MAT = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: o.bump ?? 0.6, roughness: o.rough ?? 0.85, ...(o.extra || {}) });
  const planks = (base, rep, seed = 1) => tex(512, 512, (g, w, h) => { const r = rand(seed); for (let y = 0; y < h; y += 48) { const c = new THREE.Color(base).offsetHSL(0, 0, (r() - 0.5) * 0.07); g.fillStyle = '#' + c.getHexString(); g.fillRect(0, y, w, 48); for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(40,20,10,${0.06 + r() * 0.1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); let yy = y + r() * 48; g.moveTo(0, yy); for (let x = 0; x < w; x += 32) { yy += (r() - 0.5) * 3; g.lineTo(x, yy); } g.stroke(); } g.fillStyle = 'rgba(20,10,5,0.55)'; g.fillRect(0, y, w, 3); } }, rep);
  const grassT = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, w, h); const r = rand(41); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#5ab040', '#3a8a2a', '#6ac050', '#4aa038'][i % 4]; g.fillRect(r() * w, r() * h, 2, 6 + r() * 6); } }, [120, 120]);
  const sandT = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8d098'; g.fillRect(0, 0, w, h); const r = rand(3); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${150 + r() * 60},${120 + r() * 50},70,0.4)`; g.fillRect(r() * w, r() * h, 2, 2); } }, [4, 4]);
  const slideT = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8302a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd020'; g.fillRect(0, 0, 18, h); g.fillRect(w - 18, 0, 18, h); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, h * 0.45, w, 10); }, [1, 1]);
  const slideM = new THREE.MeshPhysicalMaterial({ map: slideT, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  const woodM = MAT(planks('#8a5a30', [1, 1], 9), { bump: 0.8 });
  const woodL = MAT(planks('#c89a5a', [1, 1], 4), { bump: 0.6 });
  const metalM = new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.85, roughness: 0.3 });
  const yellowM = new THREE.MeshPhysicalMaterial({ color: '#ffc820', roughness: 0.3, clearcoat: 0.8 });
  const blueM = new THREE.MeshPhysicalMaterial({ color: '#2a7ae8', roughness: 0.3, clearcoat: 0.8 });
  const C = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });

  // ================================================================= helix slide geometry
  const hp = (s) => new THREE.Vector3(R * Math.cos(s), -s * PT / PI2, R * Math.sin(s));
  const helixGeo = (s0, s1) => { const SEG = Math.ceil((s1 - s0) / PI2 * 140), M = 18; const pos = [], uv = [], idx = []; for (let i = 0; i <= SEG; i++) { const s = mix(s0, s1, i / SEG); const c = hp(s); const rad = new THREE.Vector3(Math.cos(s), 0, Math.sin(s)); for (let j = 0; j <= M; j++) { const f = Math.PI + j / M * Math.PI; const p = c.clone().addScaledVector(rad, Math.cos(f) * RW); p.y += Math.sin(f) * RW * 0.75; pos.push(p.x, p.y, p.z); uv.push(j / M, s * 1.2); } } for (let i = 0; i < SEG; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const rimGeo = (s0, s1, side) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: Math.ceil((s1 - s0) / PI2 * 40) + 1 }, (_, i) => { const s = mix(s0, s1, i / Math.ceil((s1 - s0) / PI2 * 40)); return hp(s).addScaledVector(new THREE.Vector3(Math.cos(s), 0, Math.sin(s)), side * RW); })), Math.ceil((s1 - s0) / PI2 * 140), 0.22, 8);
  const mkSlide = (parent, s0, s1, y0) => { const g = new THREE.Group(); g.position.y = y0; parent.add(g); const m = new THREE.Mesh(helixGeo(s0, s1), slideM); m.castShadow = m.receiveShadow = true; g.add(m); for (const sd of [-1, 1]) g.add(new THREE.Mesh(rimGeo(s0, s1, sd), yellowM)); const turns = Math.ceil((s1 - s0) / PI2); mesh(new THREE.CylinderGeometry(1.0, 1.0, (turns + 2) * PT, 16), metalM, 0, -((s0 + s1) / 2) * PT / PI2, 0, g); for (let s = Math.ceil(s0 / 1.2) * 1.2; s < s1; s += 1.2) { const c = hp(s); const sp = mesh(new THREE.CylinderGeometry(0.18, 0.18, R - RW, 6), metalM, c.x * (R - RW) / 2 / R, c.y - RW * 0.8, c.z * (R - RW) / 2 / R, g); sp.rotation.set(0, -s, Math.PI / 2); } return g; };

  // ================================================================= PARK
  const PW = new THREE.Group(); PW.position.set(...PK); scene.add(PW);
  { const gr = mesh(new THREE.RingGeometry(13.5, 1500, 96, 2), MAT(grassT, { bump: 0.3, rough: 1 }), 0, 0, 0, PW); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; const uvA = gr.geometry.attributes.uv, pA = gr.geometry.attributes.position; for (let i = 0; i < pA.count; i++) uvA.setXY(i, pA.getX(i) / 12, pA.getY(i) / 12); grassT.repeat.set(1, 1);
    mesh(new THREE.CylinderGeometry(13.5, 13.5, 80, 48, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(64, 512, (g, w, h) => { const gr2 = g.createLinearGradient(0, 0, 0, h); gr2.addColorStop(0, '#5a3a22'); gr2.addColorStop(0.15, '#2a1a10'); gr2.addColorStop(0.5, '#000000'); gr2.addColorStop(1, '#000000'); g.fillStyle = gr2; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, roughness: 1 }), 0, -40, 0, PW);
    const rimR = mesh(new THREE.TorusGeometry(13.6, 0.5, 8, 64), C('#8a8a8a'), 0, 0.1, 0, PW); rimR.rotation.x = Math.PI / 2; }
  const parkSlide = mkSlide(PW, 0, PI2 * 9, TOP);
  // tower + platform at the slide's start (s = 0 -> x = R)
  const tower = new THREE.Group(); tower.position.set(R + 4.6, 0, 0); PW.add(tower);
  mesh(new THREE.BoxGeometry(7, 0.8, 7), woodM, 0, TOP - 0.4, 0, tower).castShadow = true;
  for (const [x, z] of [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]]) mesh(new THREE.BoxGeometry(0.6, TOP + 9, 0.6), blueM, x, (TOP + 9) / 2, z, tower);
  for (const z of [-3.2, 3.2]) mesh(new THREE.BoxGeometry(7, 0.3, 0.3), yellowM, 0, TOP + 1.4, z, tower);
  mesh(new THREE.BoxGeometry(0.3, 0.3, 7), yellowM, 3.2, TOP + 1.4, 0, tower);
  { const rf = mesh(new THREE.ConeGeometry(5.6, 3.4, 4), new THREE.MeshPhysicalMaterial({ map: canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffffff' : '#e8302a'; g.fillRect(x, 0, 32, h); } }), roughness: 0.4, clearcoat: 0.6 }), 0, TOP + 10.6, 0, tower); rf.rotation.y = Math.PI / 4; }
  for (let k = 0; k < 12; k++) mesh(new THREE.BoxGeometry(2.4, 0.25, 0.4), woodL, 4.4, 1 + k * 1.1, 0, tower); for (const z of [-1.3, 1.3]) mesh(new THREE.BoxGeometry(0.3, TOP + 1, 0.3), woodL, 4.4, (TOP + 1) / 2, z, tower);
  const poster = L.board(4.2, 5.4, (g, w, h) => { g.fillStyle = '#fff8e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c82a2a'; g.font = `800 ${w * 0.17}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText('MISSING', w / 2, h * 0.15); g.fillStyle = '#e8c8a0'; g.fillRect(w * 0.22, h * 0.22, w * 0.56, h * 0.42); g.fillStyle = '#7ad85a'; g.fillRect(w * 0.3, h * 0.48, w * 0.4, h * 0.16); g.fillStyle = '#f4c490'; g.fillRect(w * 0.36, h * 0.27, w * 0.28, h * 0.22); g.fillStyle = '#5a3a1a'; g.fillRect(w * 0.34, h * 0.25, w * 0.32, h * 0.06); g.fillStyle = '#1a1a1a'; g.fillRect(w * 0.42, h * 0.35, w * 0.04, h * 0.04); g.fillRect(w * 0.54, h * 0.35, w * 0.04, h * 0.04); g.fillStyle = '#1a1a1a'; g.font = `800 ${w * 0.14}px Fredoka, sans-serif`; g.fillText('GARY', w / 2, h * 0.76); g.font = `600 ${w * 0.08}px Fredoka, sans-serif`; g.fillText('went down the slide', w / 2, h * 0.85); g.fillText('in 2019', w / 2, h * 0.93); });
  poster.position.set(0, 6.5, -3.6); poster.rotation.y = Math.PI; tower.add(poster);
  // playground stuff
  { const sw = new THREE.Group(); sw.position.set(30, 0, 18); sw.rotation.y = -0.5; PW.add(sw); for (const x of [-5, 5]) for (const z of [-1.5, 1.5]) { const l = mesh(new THREE.CylinderGeometry(0.25, 0.25, 9, 8), blueM, x, 4.2, z * 0.6, sw); l.rotation.x = z > 0 ? 0.3 : -0.3; } mesh(new THREE.CylinderGeometry(0.3, 0.3, 10.6, 8), yellowM, 0, 8.4, 0, sw).rotation.z = Math.PI / 2; for (const x of [-2.4, 2.4]) { for (const dz of [-0.6, 0.6]) mesh(new THREE.CylinderGeometry(0.05, 0.05, 6, 4), metalM, x + dz, 5.3, 0, sw); mesh(new THREE.BoxGeometry(2, 0.25, 0.9), C('#e8302a'), x, 2.3, 0, sw); } }
  { const sb = mesh(new THREE.BoxGeometry(10, 0.6, 10), MAT(sandT, { bump: 0.4 }), 26, 0.3, -18, PW); for (const [x, z, w, d] of [[26, -23, 10.6, 0.6], [26, -13, 10.6, 0.6], [21, -18, 0.6, 10], [31, -18, 0.6, 10]]) mesh(new THREE.BoxGeometry(w, 1, d), woodL, x, 0.5, z, PW); }
  for (const [x, z, r] of [[-22, 20, 0.6], [-26, -10, 1.8]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = r; PW.add(b); mesh(new THREE.BoxGeometry(6, 0.3, 1.8), woodL, 0, 1.6, 0, b); mesh(new THREE.BoxGeometry(6, 1.4, 0.3), woodL, 0, 2.6, -0.8, b); for (const x2 of [-2.6, 2.6]) mesh(new THREE.BoxGeometry(0.3, 1.6, 1.6), C('#3a3a3a'), x2, 0.8, 0, b); }
  { const r = rand(17); for (let i = 0; i < 26; i++) { const a = r() * PI2, d = 45 + r() * 70; makeTree(Math.cos(a) * d, Math.sin(a) * d, 1.4 + r() * 0.8, PW); } for (let i = 0; i < 60; i++) { const a = r() * PI2, d = 140 + r() * 300; makeTree(Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 1.5, PW); } for (let i = 0; i < 60; i++) { const a = i / 60 * PI2; mesh(new THREE.BoxGeometry(0.3, 1.6, 0.3), C('#ffffff'), Math.cos(a) * 40, 0.8, Math.sin(a) * 40, PW); } }
  // mailbox + postcard
  const mbox = new THREE.Group(); mbox.position.set(-18, 0, -6); PW.add(mbox); mesh(new THREE.BoxGeometry(0.35, 3, 0.35), woodM, 0, 1.5, 0, mbox); mesh(rb(1.6, 1.4, 2.6, 0.6), C('#2a5ad8', { metalness: 0.4, roughness: 0.4 }), 0, 3.6, 0, mbox); mesh(new THREE.BoxGeometry(0.12, 1.2, 0.6), C('#e63a3a'), 0.85, 4.0, -0.6, mbox);
  const card = prop(L.board(2.6, 1.7, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a8af0'; g.fillRect(0, 0, w * 0.5, h); g.fillStyle = '#e8302a'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * PI2; g.lineTo(w * 0.25 + Math.cos(a) * w * 0.15, h * 0.5 + Math.sin(a) * w * 0.15 * 0.6 - Math.abs(Math.sin(a)) * 10); } g.fill(); g.fillStyle = '#ffffff'; g.font = `800 ${w * 0.07}px Fredoka, sans-serif`; g.textAlign = 'center'; g.fillText('GREETINGS', w * 0.25, h * 0.18); g.fillText('FROM THE SLIDE', w * 0.25, h * 0.9); g.fillStyle = '#1a1a1a'; g.font = `600 ${w * 0.055}px Fredoka, sans-serif`; g.textAlign = 'left'; ['Still going down.', 'Food is good.', 'Tell mom hi.', '- Gary'].forEach((s, i) => g.fillText(s, w * 0.55, h * (0.28 + i * 0.18))); }));
  scene.add(card);
  // sign at the top
  const sign = L.board(4.4, 1.4, (g, w, h) => { g.fillStyle = '#2a5ad8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = `800 ${h * 0.42}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO EXIT', w / 2, h * 0.5); }); sign.position.set(-3.2, TOP + 3.4, -3.25); tower.add(sign);

  // ================================================================= RIDE world (sky / space)
  const RWg = new THREE.Group(); RWg.position.set(...RC); scene.add(RWg);
  const rideSlide = mkSlide(RWg, -PI2 * 3, PI2 * 4, 0);
  const clouds = new THREE.Group(); RWg.add(clouds); const cloudB = []; { const r = rand(23); const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 }); for (let i = 0; i < 46; i++) { const g = new THREE.Group(); clouds.add(g); const a = r() * PI2, d = 18 + r() * 90; for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(4 + r() * 5, 14, 10), cm, (r() - 0.5) * 14, (r() - 0.5) * 3, (r() - 0.5) * 8, g); cloudB.push([a, d, r() * 160]); } }
  const planets = [['#e8a040', 22, 160, -120], ['#7ad8ff', 12, -140, -60], ['#e85a7a', 9, 90, 80]].map(([c, r_, x, z]) => { const m = mesh(new THREE.SphereGeometry(r_, 32, 20), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, emissive: c, emissiveIntensity: 0.25 }), x, 0, z, RWg); return m; });
  const moon = mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.MeshStandardMaterial({ map: (() => { const t = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#c8c8c0'; g.fillRect(0, 0, w, h); const r = rand(77); for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; g.fillStyle = 'rgba(90,90,85,0.45)'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = 'rgba(230,230,225,0.5)'; g.beginPath(); g.arc(x - rr * 0.2, y - rr * 0.2, rr * 0.75, 0, 7); g.fill(); } }); return t; })(), roughness: 1 }), 0, 0, 0, RWg);
  const sparks = Array.from({ length: 120 }, (_, i) => { const s = glow(['#ffffff', '#ffe8a0', '#a8c8ff'][i % 3], 1.2 + (i % 4) * 0.5, 0.9); RWg.add(s); return s; });
  const exitGlow = glow('#ffffff', 60, 1.0); RWg.add(exitGlow); const exitDisc = mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 0, 0, RWg);
  // gary's snack stand on the slide edge
  const SK = 3.2; const stand = new THREE.Group(); RWg.add(stand); { const c = hp(SK); const rad = new THREE.Vector3(Math.cos(SK), 0, Math.sin(SK)); stand.position.copy(c).addScaledVector(rad, RW + 3.2); stand.position.y -= RW * 0.7; stand.rotation.y = -SK - Math.PI / 2; mesh(new THREE.BoxGeometry(6, 0.4, 5), woodM, 0, 0, 0, stand); mesh(new THREE.BoxGeometry(5.4, 2.4, 1), C('#ffffff'), 0, 1.4, 1.6, stand); mesh(new THREE.BoxGeometry(5.4, 0.3, 1.6), C('#e8302a'), 0, 2.7, 1.6, stand); for (const x of [-2.6, 2.6]) mesh(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), metalM, x, 3, 1.9, stand); const aw = mesh(new THREE.BoxGeometry(6.4, 0.3, 3.2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffffff' : '#e8302a'; g.fillRect(x, 0, 32, h); } }) }), 0, 6, 1.2, stand); aw.rotation.x = 0.25; const sg = L.board(5, 1.2, (g, w, h) => { g.fillStyle = '#ffd020'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = `800 ${h * 0.5}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("GARY'S SNACKS", w / 2, h * 0.52); }); sg.position.set(0, 7, 2.9); stand.add(sg); for (let k = 0; k < 6; k++) mesh(rb(0.6, 0.9, 0.4, 0.1), C(['#ff5a5a', '#5ab0ff', '#ffd020', '#7ad85a', '#ff9ad0', '#c87aff'][k]), -2 + k * 0.8, 3.15, 1.6, stand); }

  // ================================================================= helpers
  const rideP = (s) => hp(s).add(new THREE.Vector3(...RC)).add(new THREE.Vector3(0, -RW * 0.72, 0)); // trough bottom
  const parkP = (s) => hp(s).add(new THREE.Vector3(PK[0], PK[1] + TOP, PK[2])).add(new THREE.Vector3(0, -RW * 0.72, 0));
  const tang = (s) => new THREE.Vector3(-R * Math.sin(s), -PT / PI2, R * Math.cos(s)).normalize();
  const radO = (s) => new THREE.Vector3(Math.cos(s), 0, Math.sin(s));
  const W = (x, y, z) => new THREE.Vector3(PK[0] + x, PK[1] + y, PK[2] + z);
  const head = (c) => K.wpos(c.head);
  const topSpot = () => W(R + 2.6, TOP, 0.4);
  const OM = 2.4; // ride angular speed
  const sliding = (c, p, s, face = 'grin', armsUp = true) => { pose(c, { pos: p.toArray(), rot: -s, face, sit: true }); c.root.position.y -= 0.1; if (armsUp) { c.armL.rotation.z = -2.7; c.armR.rotation.z = 2.7; } c.body.rotation.x = -0.25; };
  const followCam = (pf, sf, back = 8, up = 3.2, out = 2.5, fov = 60) => (u) => { const p = hero.root.position.clone(); const s = -hero.root.rotation.y; const T = tang(s), O = radO(s); const side = out < 0 ? -1 : 1; return { p: p.clone().addScaledVector(T, 7.5).addScaledVector(O, 2.2 * side).add(new THREE.Vector3(0, 2.8, 0)).toArray(), l: p.clone().add(new THREE.Vector3(0, 2.4, 0)).toArray(), fov: 62 }; };
  const wrap = (s) => ((s % PI2) + PI2) % PI2;
  const sky = (S_, lt, mode) => { // place moving scenery relative to the descent
    const desc = S_ * PT / PI2; clouds.visible = mode === 'clouds'; planets.forEach(p => (p.visible = mode === 'space')); sparks.forEach(s => (s.visible = mode === 'space'));
    if (mode === 'clouds') clouds.children.forEach((g, i) => { const [a, d, y0] = cloudB[i]; g.position.set(Math.cos(a) * d, ((y0 + desc * 1.2) % 160) - 110, Math.sin(a) * d); });
    if (mode === 'space') { sparks.forEach((s, i) => { const a = i * 2.39, d = 30 + (i * 37 % 140); s.position.set(Math.cos(a) * d, ((i * 53 + desc * 1.5) % 200) - 120, Math.sin(a) * d); }); planets.forEach((p, i) => (p.position.y = -40 + ((i * 70 + desc * 0.6) % 140) - 30)); }
    moon.visible = mode === 'moon'; exitGlow.visible = exitDisc.visible = mode === 'light';
  };
  const extras = K.extras(6, 2, 'grin');

  // park scene state
  const parkKids = (t) => { sky(0, 0, 'none'); poster.visible = sign.visible = true; extras.forEach((c, i) => { const a = 0.6 + i * 0.9, d = 22 + (i % 3) * 4; pose(c, { pos: W(Math.cos(a) * d, 0, Math.sin(a) * d).toArray(), rot: -a - Math.PI / 2, face: 'grin', walk: 1.2, t: t + i }); }); };
  const shot = (light, o) => ({ light, center: [PK[0] + 8, 10, PK[2]], span: 60, fog: [200, 1600], set() {}, ...o });
  const rshot = (light, o) => ({ light, center: [RC[0], RC[1], RC[2]], span: 60, fog: [180, 1400], set() {}, ...o });
  const topCam = (u) => { const h = topSpot(); return { p: [h.x + 7.5, h.y + 6.0 - u * 0.4, h.z + mix(7.5, 6.6, u)], l: [h.x, h.y + 3.6, h.z], fov: 50 }; };
  const atTop = (t, talk = true, gest = 'explain') => { const h = topSpot(); pose(hero, { pos: h.toArray(), rot: Math.PI / 4, face: 'smile' }); if (talk) K.T(hero, t, 'happy', gest, 4); };
  const spiralCam = (u) => ({ p: [PK[0] + 2, TOP + 26 - u * 3, PK[2] + 3], l: [PK[0], -30, PK[2]], fov: 64 });

  // ================================================================= shots
  // L0: hook (identical staging to the final line -> seamless loop)
  const hook = (line) => { S(tw(line), shot('parkL', { set(lt, u, t) { atTop(t); parkKids(t); sky(0, lt, 'none'); }, cam: topCam, overlay: pop('NEVER ENDS', 0.5, 0.2, -0.06, 0.9, '#ffd020') })); S(tw(line, 8), shot('parkL', { set(lt, u, t) { atTop(t, false); parkKids(t); }, cam: spiralCam, overlay: K.all(K.vignette('rgba(0,0,0,0.45)')) })); };
  hook(0);
  // L1 kids go down Monday, come out Friday
  S(tw(1), shot('parkL', { set(lt, u, t) { parkKids(t); const k = clamp(lt / 1.6); const s = k * 7; sliding(extras[0], parkP(s), s, 'grin'); sliding(extras[1], parkP(Math.max(0, s - 1.4)), Math.max(0, s - 1.4), 'grin'); }, cam: u => ({ p: [PK[0] + 24, 10, PK[2] + 18], l: [PK[0], mix(10, 2, u), PK[2]], fov: 56 }), overlay: pop('MONDAY', 0.5, 0.2, -0.06, 1.0, '#7ad8ff') }));
  S(tw(1, 5), shot('parkL', { set(lt, u, t) { parkKids(t); const c = extras[2]; pose(c, { pos: W(-14 + lt * 1.2, 0, 22 + Math.sin(lt * 3) * 1.2).toArray(), rot: 1.2 + Math.sin(lt * 5) * 0.5, face: 'tired', walk: 0.8, t }); c.root.rotation.z = Math.sin(lt * 4) * 0.2; c.head.rotation.z = Math.sin(lt * 6) * 0.4; }, cam: u => { const e = head(extras[2]); return { p: [e.x + 4, e.y + 0.5, e.z + 7], l: [e.x, e.y - 1, e.z], fov: 48 }; }, overlay: pop('FRIDAY', 0.5, 0.2, 0.06, 1.0, '#ffd020') }));
  // L2 gary 2019 poster; postcards
  S(tw(2), shot('parkL', { set(lt, u, t) { parkKids(t); }, cam: u => { const p = poster.getWorldPosition(new THREE.Vector3()); return { p: [p.x + 0.4, p.y + 0.3, p.z - mix(9, 6, ease(u))], l: [p.x, p.y, p.z], fov: 46 }; }, overlay: pop('2019', 0.5, 0.2, -0.06, 1.0, '#ff5a5a') }));
  S(tw(2, 5), shot('parkL', { set(lt, u, t) { parkKids(t); const m = mbox.getWorldPosition(new THREE.Vector3()); pose(grandma, { pos: [m.x + 2.5, 0, m.z + 3], rot: 2.6, face: 'grin' }); grandma.armL.rotation.x = -1.3; grandma.armR.rotation.x = -1.3; card.visible = true; const hp_ = K.wpos(grandma.armR, [0.9, -2.0, 0.9]); card.position.copy(hp_); card.position.y += 0.4; card.rotation.y = grandma.root.rotation.y + Math.PI; }, cam: u => { const c = card.position; const yaw = grandma.root.rotation.y; const e = head(grandma); const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), sd = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)); return { p: e.clone().addScaledVector(f, -mix(2.6, 2.0, u)).addScaledVector(sd, 1.8).add(new THREE.Vector3(0, 1.6, 0)).toArray(), l: [c.x, c.y, c.z], fov: 46 }; }, overlay: pop('POSTCARDS', 0.5, 0.2, 0.06, 0.95, '#ffffff') }));
  // L3 my turn
  S(tw(3), shot('parkL', { set(lt, u, t) { parkKids(t); const k = clamp((lt - 0.6) / 0.6); if (lt < 0.6) { atTop(t, false); hero.setFace('serious'); } else { const s = k * 1.2; const a = topSpot(), b = parkP(s); sliding(hero, a.clone().lerp(b, ease(k)), s, 'grin'); } }, cam: u => { const h = topSpot(); const r = hero.root.position; const c = parkP(1.9).addScaledVector(radO(1.9), 2.4).add(new THREE.Vector3(0, 3.4, 0)); return { p: c.toArray(), l: [r.x, r.y + 2.2, r.z], fov: 58 }; }, overlay: pop('MY TURN', 0.5, 0.2, -0.06, 1.0, '#ffd020') }));
  // L4 clouds, stars, moon
  const rs = (s0) => (lt) => wrap(s0 + lt * OM);
  S(tw(4), rshot('skyL', { set(lt, u, t) { const s = rs(0.5)(lt); sky(t * OM, lt, 'clouds'); sliding(hero, rideP(s), s, 'grin'); }, cam: followCam(rideP, rs(0.5), 8, 3.5, 3, 62), overlay: pop('CLOUDS', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(4, 4), rshot('spaceL', { set(lt, u, t) { const s = rs(2)(lt); sky(t * OM, lt, 'space'); sliding(hero, rideP(s), s, 'open'); }, cam: followCam(rideP, rs(2), 7, 2.5, -2.5, 64), overlay: pop('STARS', 0.5, 0.2, 0.06, 1.0, '#a8c8ff') }));
  S(tw(4, 7), rshot('spaceL', { set(lt, u, t) { const s = rs(3.5)(lt); sky(t * OM, lt, 'moon'); sparks.forEach(s_ => (s_.visible = true)); const p = rideP(s); const T = tang(s), O = radO(s); moon.position.copy(p.clone().addScaledVector(T, -90).addScaledVector(O, 25).add(new THREE.Vector3(0, 10 + lt * 10, 0)).sub(new THREE.Vector3(...RC))); sliding(hero, p, s, 'shock'); }, cam: followCam(rideP, rs(3.5), 8, 3, 2.5, 60), overlay: pop('THE MOON', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  // L5 gary selling snacks
  const sGary = (lt) => SK - 2.6 + lt * 1.5;
  S(tw(5), rshot('spaceL', { set(lt, u, t) { sky(t * OM, lt, 'space'); const s = sGary(lt); sliding(hero, rideP(s), s, 'shock', false); hero.armR.rotation.z = 2.4; const st_ = stand.getWorldPosition(new THREE.Vector3()); pose(gary, { pos: [st_.x, st_.y + 1.3, st_.z], rot: stand.rotation.y, face: 'grin' }); V2.talker(gary, t, 0.4, 'happy', 'idle', 2); gary.armR.rotation.z = 2.6 + Math.sin(t * 12) * 0.4; }, cam: u => { const st_ = stand.getWorldPosition(new THREE.Vector3()); const c = stand.localToWorld(new THREE.Vector3(1.5, 4.2, 10)); const l = stand.localToWorld(new THREE.Vector3(0, 3.4, 0)); return { p: c.toArray(), l: l.toArray(), fov: 58 }; }, overlay: K.all(pop('GARY?!', 0.5, 0.2, -0.06, 1.0, '#7ad85a'), (c, lt, W_, H_, SC) => pop('SNACKS', 0.5, 0.82, 0.05, 0.9, '#ffd020')(c, lt - (tw(5, 6) - tw(5)), W_, H_, SC)) }));
  // L6 a light, the end
  S(tw(6), rshot('spaceL', { set(lt, u, t) { const s = rs(1)(lt); sky(t * OM, lt, 'light'); const p = rideP(s); const T = tang(s); exitDisc.position.copy(p.clone().addScaledVector(T, 40 - lt * 8).sub(new THREE.Vector3(...RC))); exitDisc.lookAt(p); exitGlow.position.copy(exitDisc.position); sliding(hero, p, s, 'shock'); }, cam: followCam(rideP, rs(1), 8, 3, 0, 60), overlay: pop('A LIGHT', 0.5, 0.2, -0.06, 1.0, '#ffffff') }));
  S(tw(6, 3), rshot('lightL', { set(lt, u, t) { const s = rs(2.5)(lt); sky(t * OM, lt, 'light'); const p = rideP(s); const T = tang(s); exitDisc.position.copy(p.clone().addScaledVector(T, 14 - lt * 6).sub(new THREE.Vector3(...RC))); exitDisc.lookAt(p); exitGlow.position.copy(exitDisc.position); exitGlow.scale.setScalar(60 + lt * 60); sliding(hero, p, s, 'grin'); }, cam: followCam(rideP, rs(2.5), 7, 2.6, 0, 62), overlay: K.all(pop('THE END!', 0.5, 0.2, 0.06, 1.0, '#ffd020'), (c, lt, W_, H_) => { const a = clamp((lt - 0.6) / 0.6); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(0, 0, W_, H_); }) }));
  // L7 landed... right at the top of the slide
  S(tw(7), shot('parkL', { set(lt, u, t) { parkKids(t); const h = topSpot(); const k = clamp(lt / 0.7); pose(hero, { pos: [h.x, mix(h.y + 22, h.y, ease(k * k)), h.z], rot: Math.PI / 4, face: k < 1 ? 'shock' : 'open' }); if (k < 1) { hero.armL.rotation.z = -2.6; hero.armR.rotation.z = 2.6; } }, cam: u => { const h = topSpot(); const y = hero.root.position.y; return { p: [h.x + 12, Math.max(h.y + 4, y + 2), h.z + 10], l: [h.x, y + 2.5, h.z], fov: 58 }; }, overlay: K.all((c, lt, W_, H_) => { const a = 1 - clamp(lt / 0.4); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(0, 0, W_, H_); }, pop('LANDED', 0.5, 0.2, -0.06, 1.0, '#ffffff')) }));
  S(tw(7, 2), shot('parkL', { set(lt, u, t) { parkKids(t); atTop(t, false); hero.setFace('shock'); hero.head.rotation.y = Math.sin(lt * 4) * 0.6; }, cam: u => { const h = topSpot(); return { p: [h.x + 5, h.y + 4.8, h.z + 5], l: [h.x, h.y + 3.6, h.z], fov: 48 }; }, overlay: pop('THE TOP?!', 0.5, 0.2, 0.06, 1.0, '#ff5a5a') }));
  // L8 CTA
  S(tw(8), shot('parkL', { set(lt, u, t) { parkKids(t); atTop(t, true, 'point'); hero.setFace('smile'); }, cam: u => { const h = topSpot(); return { p: [h.x + 5.2, h.y + 4.6, h.z + 5.2 - u * 0.4], l: [h.x, h.y + 3.8, h.z], fov: 48 }; }, overlay: K.all(K.follow(0.05), (c, lt, W_, H_, SC) => pop("YOU'RE STUCK TOO", 0.5, 0.82, -0.04, 0.75, '#ffd020')(c, lt - (tw(8, 2) - tw(8)), W_, H_, SC)) }));
  // L9 = L0 again (loop)
  hook(9);

  return K.finalize(['never', 'ends', 'monday', 'friday', 'gary', '2019', 'postcards', 'turn', 'clouds', 'stars', 'moon', 'snacks', 'light', 'end', 'landed', 'top', 'follow', 'stuck'], () => { [gary, hero, grandma, mayor, ...extras].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); exitGlow.scale.setScalar(60); });
}
