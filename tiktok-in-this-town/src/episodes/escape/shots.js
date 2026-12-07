// Episode: "In this town... okay, I quit." Pip climbs out of your phone at night and explores your giant bedroom:
// the homework mountain, the cereal lake, the keyboard, the cat monster, under the bed, a toy car, the real moon.
import { lib } from '../common.js';
import { kit } from '../kit.js';
import { cast3 } from '../cast3.js';
import { post3 } from '../post3.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, clamp, rand, scene, canvasTex, PRESETS, mouthAt, camera } = A;
  const L = lib(A); const K = kit(A, L); const { pop } = K;
  const C3 = cast3(A); const { pip, nana, fig, lulu, mayor, folk } = C3; const [chef, rosa, tiko, gus] = folk;
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

  PRESETS.roomN = { top: '#0a1030', bot: '#18224a', sun: '#a8c0ff', sunI: 0.95, hs: '#5a70b0', hg: '#3a2a30', hI: 0.75, fog: '#0c1028', elev: 0.62, az: -1.45, night: false, exp: 1.2 };
  PRESETS.underB = { top: '#0a1030', bot: '#18224a', sun: '#a8c0ff', sunI: 0.5, hs: '#3a4a80', hg: '#2a2026', hI: 0.4, fog: '#0c1028', elev: 0.62, az: -1.45, night: false, exp: 1.2 };
  PRESETS.setS = { top: '#22252e', bot: '#3a3e4a', sun: '#fff0d8', sunI: 2.7, hs: '#e0e8ff', hg: '#b8a888', hI: 1.15, fog: '#2a2d36', elev: 0.7, az: 0.6, night: false, exp: 1.05 };
  PRESETS.studioS = { top: '#16181e', bot: '#262932', sun: '#ffe8c8', sunI: 2.6, hs: '#a8b0c8', hg: '#4a4438', hI: 1.0, fog: '#1c1e24', elev: 0.8, az: 0.4, night: false, exp: 1.1 };
  PRESETS.phoneN = { top: '#0a0c18', bot: '#141828', sun: '#a8c0ff', sunI: 0.6, hs: '#3a4a80', hg: '#141420', hI: 0.6, fog: '#0c0e18', elev: 0.9, az: 0.3, night: false, exp: 1.15 };
  post3(A, {
    roomN: { bloom: 0.85, thr: 0.62, sat: 1.16, con: 1.08, sh: [-0.01, 0.0, 0.06], hi: [0.05, 0.03, -0.01], rim: 1.5, rimC: '#9ab8ff', vig: 0.35, fill: 0.22, fillC: '#a8b8ff' },
    underB: { bloom: 0.9, thr: 0.6, sat: 1.12, con: 1.1, sh: [0.0, -0.01, 0.05], hi: [0.06, 0.03, -0.02], rim: 1.2, rimC: '#ffc890', vig: 0.45, fill: 0.15, fillC: '#ffd0a0' },
  });

  // ================================================================= helpers
  const WB = V(0, 0, 12000); const W = new THREE.Group(); W.position.copy(WB); scene.add(W);
  const wv = (x, y, z) => V(x, y, z).add(WB); const at = (x, y, z) => [x + WB.x, y + WB.y, z + WB.z];
  const tex = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
  const shade = (c, l) => '#' + new THREE.Color(c).offsetHSL(0, 0, l).getHexString();
  const PM = (o) => new THREE.MeshPhysicalMaterial(o);
  const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
  const mk = (geo, mat, x, y, z, p, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, p, sh) => mk(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p, sh);
  const rb = A.rb;
  const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,240,210,0.8)'); gr.addColorStop(0.5, 'rgba(255,200,130,0.22)'); gr.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const spr = (col, size, p, x, y, z, op = 1, add = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: op })); s.scale.setScalar(size); s.position.set(x, y, z); p.add(s); return s; };
  const planksT = (base, seed) => tex(256, 256, (g, w, h) => { const r = rand(seed); for (let y = 0; y < h; y += 32) { g.fillStyle = shade(base, (r() - 0.5) * 0.09); g.fillRect(0, y, w, 32); for (let k = 0; k < 8; k++) { g.strokeStyle = `rgba(50,25,10,${0.08 + r() * 0.1})`; g.lineWidth = 1 + r(); g.beginPath(); let yy = y + r() * 32; g.moveTo(0, yy); for (let x = 0; x < w; x += 24) { yy += (r() - 0.5) * 2.5; g.lineTo(x, yy); } g.stroke(); } g.fillStyle = 'rgba(30,15,5,0.55)'; g.fillRect(0, y, w, 2.5); } });
  const ironM = PM({ color: '#2a2a32', metalness: 0.7, roughness: 0.4 }), brassM = PM({ color: '#e0a84a', metalness: 0.95, roughness: 0.28, clearcoat: 0.6 });
  scene.children.forEach(o => { const r = o.isGroup && o.children[0]?.geometry?.parameters?.radius; if (r === 28 || r === 40) o.children.forEach(c => (c.visible = false)); });
  // ================================================================= ROOM (1 unit = 0.5 cm, Pip is ~3 cm tall)
  const UP = V(0, 1, 0);
  const rod = (a, b, r, mat, p, r2) => { const d = b.clone().sub(a); const m = mk(new THREE.CylinderGeometry(r, r2 ?? r, d.length(), 14), mat, 0, 0, 0, p); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
  const starP = (g, x, y, s) => { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
  const floorT = planksT('#b47c4a', 21); floorT.repeat.set(5, 9);
  box(800, 4, 720, PM({ map: floorT, bumpMap: floorT, bumpScale: 1.5, roughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.7 }), 0, -2, 0, W, false);
  const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a64a8'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x, 0, 26, h); } const r = rand(31); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,236,170,${0.3 + r() * 0.35})`; starP(g, r() * w, r() * h, 6 + r() * 9); } for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(r() * w, r() * h, 2, 0, 7); g.fill(); } }, [5, 3]);
  const wallM = PM({ map: wallT, bumpMap: wallT, bumpScale: 0.5, roughness: 0.9, sheen: 0.3 });
  const trimM = PM({ color: '#f4efe4', roughness: 0.4, clearcoat: 0.4 });
  box(800, 520, 6, wallM, 0, 260, -363, W); box(6, 520, 720, wallM, 403, 260, 0, W); box(800, 520, 6, wallM, 0, 260, 363, W);
  // left wall with the window opening (z 0..220, y 70..440)
  box(6, 70, 720, wallM, -403, 35, 0, W); box(6, 80, 720, wallM, -403, 480, 0, W); box(6, 370, 360, wallM, -403, 255, -180, W); box(6, 370, 140, wallM, -403, 255, 290, W);
  for (const [w, d, x, z] of [[800, 3, 0, -358], [800, 3, 0, 358], [3, 720, 398, 0], [3, 720, -398, 0]]) box(w, 14, d, trimM, x, 7, z, W);
  // door on the front wall
  box(150, 330, 4, PM({ map: planksT('#e8e0d0', 4), roughness: 0.5 }), 230, 165, 359, W); mk(new THREE.SphereGeometry(5, 16, 12), brassM, 175, 160, 355, W);
  // window
  const WX = -400, WZ = 110;
  for (const [h, d, y, z] of [[10, 240, 65, WZ], [10, 240, 445, WZ], [380, 10, 255, -5], [380, 10, 255, 225], [370, 6, 255, WZ], [6, 230, 255, WZ]]) box(14, h, d, trimM, WX + 2, y, z, W);
  box(40, 7, 260, trimM, WX + 14, 68, WZ, W);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(220, 370), new THREE.MeshPhysicalMaterial({ color: '#b8d0ff', transparent: true, opacity: 0.07, roughness: 0.02, metalness: 0, clearcoat: 1, depthWrite: false })); glass.position.set(WX + 1, 255, WZ); glass.rotation.y = PI / 2; W.add(glass);
  const curtM = C3.cloth('velvet', '#3a4a9a');
  for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(70, 440, 40, 1); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, Math.sin(x * 0.42) * 5); } geo.computeVertexNormals(); const c = mk(geo, curtM, WX + 20, 250, WZ + s * 150, W); c.rotation.y = PI / 2; c.material.side = THREE.DoubleSide; }
  rod(V(WX + 22, 470, WZ - 200), V(WX + 22, 470, WZ + 200), 2.5, brassM, W);
  // outside: night sky, the real moon, the town
  const skyT = canvasTex(1024, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#040818'); gr.addColorStop(0.7, '#13204e'); gr.addColorStop(1, '#2a3a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rand(77); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,${200 + r() * 55},${0.3 + r() * 0.7})`; const s = r() < 0.06 ? 2.6 : 1.2; g.beginPath(); g.arc(r() * w, r() * h * 0.85, s, 0, 7); g.fill(); } });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(9000, 7000), new THREE.MeshBasicMaterial({ map: skyT, fog: false })); sky.position.set(-3200, 1400, WZ); sky.rotation.y = PI / 2; W.add(sky);
  const moonT = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(210, 190, 30, 256, 256, 256); gr.addColorStop(0, '#fffdf0'); gr.addColorStop(0.75, '#f6e8b8'); gr.addColorStop(1, '#e0cc90'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill(); const r = rand(12); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(190,165,110,${0.2 + r() * 0.2})`; const a = r() * 7, d = r() * 200; g.beginPath(); g.arc(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 10 + r() * 26, 0, 7); g.fill(); } g.strokeStyle = '#5a4630'; g.lineWidth = 12; g.lineCap = 'round'; for (const x of [180, 332]) { g.beginPath(); g.arc(x, 232, 30, PI * 0.15, PI * 0.85); g.stroke(); } g.beginPath(); g.arc(256, 300, 62, PI * 0.18, PI * 0.82); g.stroke(); g.fillStyle = 'rgba(255,140,140,0.35)'; for (const x of [150, 362]) { g.beginPath(); g.ellipse(x, 300, 34, 20, 0, 0, 7); g.fill(); } });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(190, 64), new THREE.MeshBasicMaterial({ map: moonT, fog: false, transparent: true, color: '#a8a294' })); moon.position.set(-2700, 1650, WZ + 40); moon.rotation.y = PI / 2; W.add(moon);
  spr('#c8d8ff', 1100, W, -2690, 1650, WZ + 40, 0.18); spr('#fff4d0', 520, W, -2680, 1650, WZ + 40, 0.12);
  const townT = canvasTex(2048, 512, (g, w, h) => { const r = rand(5); g.fillStyle = '#0a1230'; for (let x = 0; x < w;) { const bw = 70 + r() * 90, bh = 120 + r() * 200; g.fillRect(x, h - bh, bw, bh); g.beginPath(); g.moveTo(x - 10, h - bh); g.lineTo(x + bw / 2, h - bh - 50); g.lineTo(x + bw + 10, h - bh); g.fill(); for (let k = 0; k < 4; k++) if (r() < 0.6) { g.fillStyle = r() < 0.5 ? '#ffd070' : '#ffb050'; g.fillRect(x + 12 + (k % 2) * (bw * 0.45), h - bh + 30 + Math.floor(k / 2) * 60, 18, 22); g.fillStyle = '#0a1230'; } x += bw + 6; } g.fillRect(1000, 60, 80, 452); g.beginPath(); g.moveTo(985, 60); g.lineTo(1040, 0); g.lineTo(1095, 60); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(1040, 110, 26, 0, 7); g.fill(); });
  const town = new THREE.Mesh(new THREE.PlaneGeometry(5000, 1250), new THREE.MeshBasicMaterial({ map: townT, transparent: true, fog: false })); town.position.set(-1900, -260, WZ); town.rotation.y = PI / 2; W.add(town);
  // rug
  const rugT = canvasTex(1024, 1024, (g, w, h) => { const cols = ['#f2a03a', '#2ab0a8', '#f4ead0', '#e2584a', '#f4ead0', '#3a7ad8', '#ffd040', '#f4ead0']; for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(512, 512, 510 - i * 31, 0, 7); g.fill(); } const r = rand(41); for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.12})`; g.fillRect(r() * w, r() * h, 2, 2); } });
  const rug = mk(new THREE.CircleGeometry(175, 72), PM({ map: rugT, bumpMap: rugT, bumpScale: 3, roughness: 1, sheen: 1, sheenColor: new THREE.Color('#ffffff') }), -40, 0.8, 80, W, false); rug.rotation.x = -PI / 2;
  // posters + shelf
  const posterT = canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#10163a'; g.fillRect(0, 0, w, h); const r = rand(8); for (let i = 0; i < 120; i++) { g.fillStyle = '#fff'; g.fillRect(r() * w, r() * h, 2, 2); } const pl = [['#ff8a3a', 150, 260, 90], ['#7ac8ff', 360, 430, 60], ['#ffd040', 200, 560, 40], ['#c87aff', 390, 180, 34]]; for (const [c, x, y, s] of pl) { const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c); gr.addColorStop(1, shade(c, -0.3)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,220,160,0.8)'; g.lineWidth = 8; g.beginPath(); g.ellipse(150, 260, 140, 30, -0.2, 0, 7); g.stroke(); g.fillStyle = '#ffd040'; g.font = 'bold 76px sans-serif'; g.textAlign = 'center'; g.fillText('SPACE', w / 2, 100); g.strokeStyle = '#ffd040'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); });
  mk(new THREE.PlaneGeometry(120, 170), PM({ map: posterT, roughness: 0.4, clearcoat: 0.6 }), -40, 330, -359, W, false);
  const robotT = canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#ff6a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd040'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, 600, i * PI / 6, i * PI / 6 + 0.25); g.fill(); } g.fillStyle = '#c8d0e0'; g.fillRect(170, 200, 172, 140); g.fillRect(140, 360, 232, 220); g.fillStyle = '#2ab0e8'; g.beginPath(); g.arc(220, 268, 22, 0, 7); g.arc(292, 268, 22, 0, 7); g.fill(); g.fillStyle = '#c8d0e0'; g.fillRect(250, 140, 12, 60); g.beginPath(); g.arc(256, 135, 16, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = 'bold 80px sans-serif'; g.textAlign = 'center'; g.fillText('ROBO-7', w / 2, 680); });
  const rp = mk(new THREE.PlaneGeometry(110, 154), PM({ map: robotT, roughness: 0.4, clearcoat: 0.6 }), 399, 340, 160, W, false); rp.rotation.y = -PI / 2;
  const shelfM = PM({ map: planksT('#f0e6d6', 6), roughness: 0.5 });
  box(160, 5, 36, shelfM, -150, 290, -342, W);
  { const r = rand(19); let x = -222; const bc = ['#e2584a', '#2ab0a8', '#ffd040', '#3a7ad8', '#c87aff', '#f2a03a', '#4ab060']; for (let i = 0; i < 9; i++) { const bw = 7 + r() * 5, bh = 34 + r() * 14; const b = box(bw, bh, 26, PM({ color: bc[i % 7], roughness: 0.55, clearcoat: 0.3 }), x + bw / 2, 292.5 + bh / 2, -342, W); b.rotation.z = i === 8 ? 0.3 : 0; x += bw + 0.8; } }
  mk(new THREE.SphereGeometry(16, 32, 24), PM({ map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2a6ad8'; g.fillRect(0, 0, w, h); const r = rand(3); g.fillStyle = '#5ac060'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(r() * w, 20 + r() * (h - 40), 14 + r() * 24, 8 + r() * 16, r() * 3, 0, 7); g.fill(); } }), roughness: 0.3, clearcoat: 1 }), -110, 317, -342, W);
  rod(V(-110, 292, -342), V(-110, 300, -342), 6, brassM, W, 8);
  // trophy
  rod(V(-80, 292, -342), V(-80, 298, -342), 6, PM({ color: '#2a2a32', roughness: 0.4 }), W); mk(new THREE.CylinderGeometry(8, 3, 14, 20), brassM, -80, 308, -342, W);
  // ================================================================= DESK
  const DX = -60, DZ = -286, DY = 150;
  const deskM = PM({ map: planksT('#e8d2b0', 14), roughness: 0.45, clearcoat: 0.5 }); const deskSideM = PM({ color: '#f2f2f0', roughness: 0.5 });
  box(280, 6, 140, deskM, DX, DY - 3, DZ, W); box(6, 144, 134, deskSideM, DX - 136, 72, DZ, W); box(82, 144, 134, deskSideM, DX + 98, 72, DZ, W);
  for (let i = 0; i < 3; i++) { box(76, 42, 3, PM({ color: ['#2ab0a8', '#ffd040', '#e2584a'][i], roughness: 0.4, clearcoat: 0.6 }), DX + 98, 122 - i * 47, DZ + 68.5, W); box(22, 4, 5, ironM, DX + 98, 122 - i * 47, DZ + 71, W); }
  // phone (lying flat, long axis along z)
  const PHX = 40, PHZ = -250, PHY = DY + 1.75;
  const phoneT = canvasTex(512, 1024, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h * 0.62); sk.addColorStop(0, '#3a9af0'); sk.addColorStop(1, '#c8ecff'); g.fillStyle = sk; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe070'; g.beginPath(); g.arc(380, 220, 48, 0, 7); g.fill(); g.fillStyle = '#5fb547'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#8a8a90'; g.fillRect(0, h * 0.7, w, 40); const r = rand(91); const cols = ['#e8735a', '#f2c46d', '#7fb3d5', '#a3d39c', '#e5989b', '#c3a6e0']; for (let i = 0; i < 6; i++) { const x = 6 + i * 86, hh = 110 + r() * 80, y = h * 0.62 - hh; g.fillStyle = cols[i]; g.fillRect(x, y, 72, hh); g.fillStyle = ['#9b3d30', '#3d4a6b', '#7a2f3a'][i % 3]; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 36, y - 44); g.lineTo(x + 80, y); g.fill(); g.fillStyle = '#ffe8b0'; g.fillRect(x + 12, y + 24, 18, 18); g.fillRect(x + 42, y + 24, 18, 18); g.fillStyle = '#6b4226'; g.fillRect(x + 26, y + hh - 40, 20, 40); } g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, 0, w, 80); g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('Following      For You', w / 2, 58); g.fillRect(w / 2 + 50, 66, 70, 5); const ix = w - 56; g.fillStyle = '#fff'; g.beginPath(); g.arc(ix, 500, 32, 0, 7); g.fill(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(ix, 500, 27, 0, 7); g.fill(); g.fillStyle = '#ff2d55'; g.beginPath(); g.arc(ix, 534, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(ix - 8, 532, 16, 4); g.fillRect(ix - 2, 526, 4, 16); const heart = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.4, y - s * 0.1, x, y + s * 0.9); g.fill(); }; heart(ix, 610, 30, '#ff2d55'); g.font = 'bold 22px sans-serif'; g.fillStyle = '#fff'; g.fillText('2.4M', ix, 660); g.beginPath(); g.ellipse(ix, 715, 28, 24, 0, 0, 7); g.fill(); g.fillText('31K', ix, 765); g.beginPath(); g.moveTo(ix - 24, 830); g.lineTo(ix + 26, 812); g.lineTo(ix + 4, 856); g.fill(); g.fillText('Share', ix, 885); g.textAlign = 'left'; g.font = 'bold 30px sans-serif'; g.fillText('@inthistown', 24, h - 180); g.font = '26px sans-serif'; g.fillText('In this town... #pip #fyp', 24, h - 138); g.fillStyle = '#000'; g.fillRect(0, h - 96, w, 96); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; ['Home', 'Friends', '', 'Inbox', 'Me'].forEach((s, i) => g.fillText(s, 52 + i * 102, h - 32)); g.fillStyle = '#25f4ee'; g.beginPath(); g.roundRect(w / 2 - 36, h - 78, 72, 46, 12); g.fill(); g.fillStyle = '#fe2c55'; g.beginPath(); g.roundRect(w / 2 - 30, h - 78, 72, 46, 12); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(w / 2 - 33, h - 78, 72, 46, 12); g.fill(); g.fillStyle = '#000'; g.fillRect(w / 2 - 15, h - 57, 30, 5); g.fillRect(w / 2 - 2.5, h - 70, 5, 30); });
  const phone = new THREE.Group(); phone.position.set(PHX, DY, PHZ); W.add(phone);
  mk(rb(15.6, 1.6, 31, 0.7, 3), PM({ color: '#24305a', metalness: 0.5, roughness: 0.25, clearcoat: 1 }), 0, 0.8, 0, phone);
  const scrM = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: phoneT, emissiveIntensity: 0.5, roughness: 0.9 });
  const scr = mk(new THREE.PlaneGeometry(14.4, 29.6), scrM, 0, 1.62, 0, phone, false); scr.rotation.x = -PI / 2;
  box(3.4, 0.1, 0.9, new THREE.MeshBasicMaterial({ color: '#000' }), 0, 1.66, -13.9, phone, false);
  const scrGlow = spr('#9ac8ff', 18, phone, 0, 3, 0, 0.12);
  const phoneL = new THREE.PointLight('#b8d4ff', 1.6, 70, 0); phoneL.position.set(PHX, DY + 12, PHZ).add(WB); scene.add(phoneL);
  // homework mountain
  const HWX = 0, HWZ = -322;
  const hwT = canvasTex(512, 720, (g, w, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ac0e8'; g.lineWidth = 2; for (let y = 120; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = '#f08a8a'; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, h); g.stroke(); g.fillStyle = '#20306a'; g.font = 'bold 42px sans-serif'; g.fillText('MATH HOMEWORK', 76, 80); g.font = '30px sans-serif'; const q = ['1)  7 x 8 = 56', '2)  12 ÷ 4 = ____', '3)  9 x 6 = ____', '4)  15 + 27 = ____', '5)  100 - 37 = ____']; q.forEach((s, i) => g.fillText(s, 76, 180 + i * 68)); g.strokeStyle = '#20306a'; g.lineWidth = 3; g.beginPath(); g.arc(380, 560, 40, 0, 7); g.stroke(); g.beginPath(); g.arc(366, 550, 5, 0, 7); g.arc(394, 550, 5, 0, 7); g.fill(); g.beginPath(); g.arc(380, 566, 20, 0.2, PI - 0.2); g.stroke(); g.fillStyle = '#e2584a'; g.font = 'bold 34px sans-serif'; g.fillText('DUE TODAY!', 270, 680); });
  const paperM = PM({ color: '#e4e0d4', roughness: 0.9 }); const hw = new THREE.Group(); hw.position.set(HWX, DY, HWZ); W.add(hw);
  mk(rb(46, 7, 64, 1, 2), PM({ color: '#c8402e', roughness: 0.5, clearcoat: 0.4 }), 0, 3.5, 0, hw); box(43, 6, 1, paperM, 0, 3.5, 32.2, hw);
  { const r = rand(4); for (let i = 0; i < 9; i++) { const s = mk(new THREE.BoxGeometry(42, 1.7, 59.4), paperM, (r() - 0.5) * 3, 7.9 + i * 1.75, (r() - 0.5) * 3, hw); s.rotation.y = (r() - 0.5) * 0.12; } }
  const HWTOP = DY + 7.9 + 8 * 1.75 + 0.86; const top = mk(new THREE.PlaneGeometry(42, 59.4), PM({ map: hwT, color: '#d8d4c8', roughness: 0.85 }), 0, HWTOP - DY + 0.02, 0, hw, false); top.rotation.x = -PI / 2;
  const pencil = new THREE.Group(); hw.add(pencil); pencil.position.set(-14, HWTOP - DY + 1.2, 8); pencil.rotation.set(0, 0.5, PI / 2);
  mk(new THREE.CylinderGeometry(1.1, 1.1, 34, 6), PM({ color: '#ffc828', roughness: 0.4, clearcoat: 0.6 }), 0, 0, 0, pencil); mk(new THREE.CylinderGeometry(0.2, 1.1, 4, 6), PM({ color: '#f0d0a0', roughness: 0.8 }), 0, -19, 0, pencil).rotation.z = PI; mk(new THREE.CylinderGeometry(1.15, 1.15, 2, 12), PM({ color: '#c0c0c8', metalness: 0.9, roughness: 0.3 }), 0, 18, 0, pencil); mk(new THREE.CylinderGeometry(1.1, 1.1, 2.4, 12), PM({ color: '#ff8aa8', roughness: 0.7 }), 0, 20, 0, pencil);
  mk(new THREE.IcosahedronGeometry(6, 1), PM({ color: '#f4f2ea', roughness: 0.95, flatShading: true }), 30, 6, 10, hw);
  box(10, 4, 6, PM({ color: '#ff8aa8', roughness: 0.8 }), -32, 2, 40, hw);
  // cereal lake
  const BWX = -60, BWZ = -245, BR = 16;
  const bowlT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2ab0e8'; g.fillRect(0, 18, w, 12); g.fillStyle = '#ffd040'; for (let x = 0; x < w; x += 42) { g.beginPath(); g.arc(x + 20, 72, 11, 0, 7); g.fill(); } });
  const bowlPts = [[0, 0], [9, 0], [10, 0.8], [13, 4], [15.5, 9], [16.5, 14], [16, 14.8], [15, 14.2], [14, 9.6], [11.6, 4.6], [8.6, 1.4], [0, 1.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const bowl = mk(new THREE.LatheGeometry(bowlPts, 64), PM({ map: bowlT, roughness: 0.12, clearcoat: 1, side: THREE.DoubleSide }), BWX, DY, BWZ, W);
  const MILKY = DY + 11.6;
  const milk = mk(new THREE.CircleGeometry(14.4, 48), PM({ color: '#f4f1e8', roughness: 0.12, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color('#ffffff') }), BWX, MILKY, BWZ, W, false); milk.rotation.x = -PI / 2;
  const cerealT = tex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const r = rand(2); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,60,10,${r() * 0.25})`; g.fillRect(r() * w, r() * h, 2, 2); } });
  const rings = []; { const r = rand(55); const cc = ['#ff8a3a', '#ff5a8a', '#ffd040', '#7ad058', '#b07aff', '#ff6a4a']; for (let i = 0; i < 26; i++) { const a = r() * 7, d = Math.sqrt(r()) * 11.5; const m = mk(new THREE.TorusGeometry(1.5, 0.7, 10, 20), PM({ color: cc[i % 6], map: cerealT, bumpMap: cerealT, bumpScale: 2, roughness: 0.7 }), BWX + Math.cos(a) * d, MILKY + 0.2, BWZ + Math.sin(a) * d, W); m.rotation.set(-PI / 2 + (r() - 0.5) * 0.4, 0, r() * 3); rings.push([m, m.position.y, r() * 7]); } }
  const floatRing = mk(new THREE.TorusGeometry(3.0, 1.3, 14, 28), PM({ color: '#ff8a3a', map: cerealT, bumpMap: cerealT, bumpScale: 2, roughness: 0.7 }), BWX + 2, MILKY + 0.4, BWZ + 3, W); floatRing.rotation.x = -PI / 2;
  const spoon = new THREE.Group(); W.add(spoon); spoon.position.set(BWX + 8, DY + 14, BWZ - 6); spoon.rotation.set(0.0, -0.7, 0.55);
  const metM = PM({ color: '#e8eaf0', metalness: 1, roughness: 0.15 }); box(2, 0.6, 30, metM, 0, 0, 15, spoon); const sb = mk(new THREE.SphereGeometry(4, 20, 12), metM, 0, -1, -3, spoon); sb.scale.set(0.85, 0.3, 1.3);
  // laptop with backlit keys
  const LTX = -140, LTZ = -300; const laptop = new THREE.Group(); laptop.position.set(LTX, DY, LTZ); W.add(laptop);
  const alu = PM({ color: '#b8bcc8', metalness: 0.6, roughness: 0.6 });
  mk(rb(64, 2.2, 44, 0.8, 3), alu, 0, 1.1, 0, laptop);
  const ROWS = ['QWERTYUIOP[]', 'ASDFGHJKL;\'#', 'ZXCVBNM,./?!', '1234567890-='], RZs = [-7.8, -2.6, 2.6, -13];
  const keys = [];
  ROWS.forEach((row, ri) => [...row].forEach((ch, ci) => { const kt = canvasTex(64, 64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 34); }); const km = new THREE.MeshStandardMaterial({ color: '#2a2c34', roughness: 0.5, emissive: '#5ad8ff', emissiveMap: kt, emissiveIntensity: 0.5 }); const k = mk(rb(4.3, 1.0, 4.3, 0.3, 2), km, -27.5 + ci * 5, 2.6, RZs[ri], laptop); keys.push({ k, km, x: -27.5 + ci * 5, z: RZs[ri] }); }));
  box(30, 1.0, 4.3, new THREE.MeshStandardMaterial({ color: '#2a2c34', roughness: 0.5, emissive: '#5ad8ff', emissiveIntensity: 0.15 }), 0, 2.6, 8, laptop);
  box(24, 0.2, 10, PM({ color: '#9ca0ac', metalness: 0.7, roughness: 0.25 }), 0, 2.3, 15.5, laptop, false);
  const lid = new THREE.Group(); lid.position.set(0, 2.2, -22); lid.rotation.x = -0.28; laptop.add(lid);
  mk(rb(64, 42, 1.4, 0.8, 3), alu, 0, 21, -0.7, lid);
  const typed = ['', 'j', 'jjk', 'jjkkl', 'jjkkl;;;', 'jjkkl;;; aaaa', 'jjkkl;;; aaaa pip', 'jjkkl;;; aaaa pip was', 'jjkkl;;; aaaa pip was here', 'jjkkl;;; aaaa pip was here lol'].map(s => canvasTex(640, 400, (g, w, h) => { g.fillStyle = '#f6f8fc'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a6ad8'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('My Essay.doc', 16, 28); g.fillStyle = '#20243a'; g.font = '28px sans-serif'; g.fillText('My summer vacation by', 40, 100); g.fillText('I went to the', 40, 140); g.font = 'bold 46px monospace'; g.fillStyle = '#e2584a'; const words = s.split(' '); let line = '', y = 210; for (const wd of words) { if ((line + wd).length > 18) { g.fillText(line, 40, y); line = ''; y += 56; } line += wd + ' '; } g.fillText(line + '|', 40, y); }));
  const lcdM = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: typed[0], emissiveIntensity: 0.42 });
  mk(new THREE.PlaneGeometry(58, 36), lcdM, 0, 22, 0.05, lid, false);
  const lapL = new THREE.PointLight('#c8d8ff', 0.6, 90, 0); lapL.position.set(LTX, DY + 24, LTZ - 6).add(WB); scene.add(lapL);
  // desk lamp (warm, on)
  const lampM = PM({ color: '#1f9a90', roughness: 0.3, clearcoat: 1, metalness: 0.2 });
  const L0 = V(70, DY, -335), L1 = V(70, DY + 55, -318), L2 = V(48, DY + 72, -292);
  mk(new THREE.CylinderGeometry(11, 13, 4, 32), lampM, L0.x, L0.y + 2, L0.z, W); rod(L0.clone().add(V(0, 3, 0)), L1, 1.4, metM, W); rod(L1, L2, 1.4, metM, W);
  for (const p of [L0.clone().add(V(0, 3, 0)), L1, L2]) mk(new THREE.SphereGeometry(2.6, 16, 12), lampM, p.x, p.y, p.z, W);
  const shadeG = new THREE.Group(); shadeG.position.copy(L2); shadeG.lookAt(V(-20, DY, -250)); shadeG.rotateX(PI / 2); W.add(shadeG);
  mk(new THREE.CylinderGeometry(4, 13, 16, 32, 1, true), PM({ color: '#1f9a90', roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide }), 0, -6, 0, shadeG);
  mk(new THREE.SphereGeometry(4.5, 16, 12), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#ffd890', emissiveIntensity: 3 }), 0, -10, 0, shadeG, false);
  const lampBulb = V(); shadeG.localToWorld(lampBulb.set(0, -12, 0)); spr('#ffc070', 40, W, lampBulb.x, lampBulb.y, lampBulb.z, 0.6);
  const deskSpot = new THREE.SpotLight('#ffc888', 1.3, 0, 0.75, 0.7, 0); deskSpot.position.copy(lampBulb).add(WB); deskSpot.target.position.set(-30, DY, -260).add(WB); deskSpot.castShadow = true; deskSpot.shadow.mapSize.set(1024, 1024); deskSpot.shadow.bias = -0.0005; deskSpot.shadow.camera.near = 2; deskSpot.shadow.camera.far = 400; scene.add(deskSpot, deskSpot.target);
  // pencil cup, plant, sticky notes, mug
  mk(new THREE.CylinderGeometry(8, 8, 22, 24, 1, true), PM({ color: '#e2584a', roughness: 0.4, clearcoat: 1, side: THREE.DoubleSide }), -185, DY + 11, -335, W);
  [['#ffc828', 0.15], ['#3a7ad8', -0.2], ['#7ad058', 0.05], ['#ff8aa8', -0.05]].forEach(([c, a], i) => { const p = rod(V(-185 + (i - 1.5) * 3, DY + 2, -335), V(-185 + (i - 1.5) * 3 + Math.sin(a) * 34, DY + 36, -335 + (i % 2 ? 4 : -4)), 1.1, PM({ color: c, roughness: 0.4, clearcoat: 0.6 }), W); void p; });
  mk(new THREE.CylinderGeometry(8, 6, 12, 20), PM({ color: '#f4ead0', roughness: 0.6 }), 20, DY + 6, -345, W);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; const l = mk(new THREE.SphereGeometry(5, 12, 10), PM({ color: '#5ab060', roughness: 0.5, clearcoat: 0.5 }), 20 + Math.cos(a) * 4, DY + 15, -345 + Math.sin(a) * 4, W); l.scale.set(0.6, 1.4, 0.6); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
  [['#ffe060', -120, 225, 'HOMEWORK!!'], ['#ff9ac8', -95, 250, 'feed cat'], ['#9ae0ff', 0, 230, 'charge phone']].forEach(([c, x, y, s], i) => { const nt = canvasTex(128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = '#20243a'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText(s, 64, 70); }); const n = mk(new THREE.PlaneGeometry(22, 22), PM({ map: nt, roughness: 0.8 }), x, y, -359.5, W, false); n.rotation.z = (i - 1) * 0.12; });
  // chair
  const chair = new THREE.Group(); chair.position.set(-120, 0, -165); W.add(chair);
  const leatherM = C3.cloth('leather', '#22242c'); const redM = PM({ color: '#e2443a', roughness: 0.35, clearcoat: 0.8 });
  mk(rb(56, 10, 54, 4, 3), leatherM, 0, 88, 0, chair); mk(rb(56, 74, 10, 5, 3), leatherM, 0, 132, 26, chair); box(14, 70, 11, redM, 0, 134, 26, chair);
  rod(V(0, 30, 0), V(0, 84, 0), 3.5, metM, chair);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; rod(V(0, 30, 0), V(Math.cos(a) * 32, 8, Math.sin(a) * 32), 2.2, ironM, chair); mk(new THREE.SphereGeometry(4, 12, 10), ironM, Math.cos(a) * 32, 4, Math.sin(a) * 32, chair); }
  // backpack, clothes, pizza box, comics
  const bp = new THREE.Group(); bp.position.set(120, 0, -150); bp.rotation.y = -0.5; W.add(bp);
  mk(rb(56, 70, 30, 12, 3), C3.cloth('canvas', '#3a7ad8'), 0, 35, 0, bp); mk(rb(44, 30, 10, 8, 3), C3.cloth('canvas', '#ffd040'), 0, 24, 16, bp); box(30, 2, 2, ironM, 0, 40, 21, bp);
  const pile = [['denim', '#3a5a9a', 60, 12, 70, 0.3], ['knit', '#e2584a', 70, 14, 60, -0.4], ['stripes', '#ffd040', 50, 10, 50, 1.0], ['fleece', '#7ad058', 64, 16, 56, 2.0]];
  pile.forEach(([k, c, w, h, d, a], i) => { const m = mk(rb(w, h, d, 6, 3), C3.cloth(k, c), 120 + Math.cos(a) * 16, h / 2 + i * 7, 150 + Math.sin(a) * 16, W); m.rotation.set((i % 2 - 0.5) * 0.25, a, (i % 3 - 1) * 0.15); });
  const pizzaT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d8b078'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,90,40,0.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(256, 256, 150 + i * 6, 0, 7); g.fill(); } g.fillStyle = '#e2584a'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.fillText('PIZZA', 256, 80); });
  const pz = new THREE.Group(); pz.position.set(-250, 0, 230); pz.rotation.y = 0.4; W.add(pz);
  mk(new THREE.BoxGeometry(80, 3, 80), PM({ map: pizzaT, roughness: 0.9 }), 0, 1.5, 0, pz); const lidP = mk(new THREE.BoxGeometry(80, 2, 80), PM({ color: '#e8d0a0', roughness: 0.9 }), 0, 1, 0, pz); lidP.geometry.translate(0, 0, -40); lidP.position.set(0, 3, -40); lidP.rotation.x = -1.9;
  for (let i = 0; i < 3; i++) { const sl = new THREE.Shape(); sl.moveTo(0, 0); sl.absarc(0, 0, 32, -0.4, 0.4); sl.lineTo(0, 0); const m = mk(new THREE.ExtrudeGeometry(sl, { depth: 2, bevelEnabled: false }), PM({ color: '#f2b84a', roughness: 0.6 }), -10 + i * 6, 4, -8 + i * 10, pz); m.rotation.set(-PI / 2, 0, i * 2.1); }
  [['#e2584a', -180, 140, 0.4], ['#2ab0a8', -150, 170, -0.7], ['#ffd040', 40, 230, 1.2]].forEach(([c, x, z, a]) => { const m = box(34, 1.2, 48, PM({ map: canvasTex(128, 192, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 192); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('POW!', 64, 40); g.fillStyle = '#20243a'; g.beginPath(); g.arc(64, 120, 34, 0, 7); g.fill(); }), roughness: 0.5, clearcoat: 0.5 }), x, 0.6, z, W); m.rotation.y = a; });
  // ================================================================= BED + the sleeping giant (you)
  const BX = 295, BZ0 = -356, BZ1 = 44, G = 43;
  const bedM = PM({ map: planksT('#f0e6d6', 22), roughness: 0.45, clearcoat: 0.4 });
  for (const [x, z] of [[205, BZ0 + 10], [385, BZ0 + 10], [205, BZ1 - 6], [385, BZ1 - 6]]) box(10, 60, 10, bedM, x, 30, z, W);
  for (const x of [202, 388]) box(6, 30, BZ1 - BZ0, bedM, x, 45, (BZ0 + BZ1) / 2, W);
  box(196, 8, 6, bedM, BX, 45, BZ1 - 3, W);
  box(196, 230, 10, bedM, BX, 115, BZ0 + 5, W); mk(new THREE.CylinderGeometry(98, 98, 10, 48, 1, false, -PI / 2, PI), bedM, BX, 230, BZ0 + 5, W).rotation.x = PI / 2;
  box(184, 4, BZ1 - BZ0 - 8, bedM, BX, 58, (BZ0 + BZ1) / 2, W, false);
  mk(rb(184, 40, 392, 12, 3), C3.cloth('stripes', '#e8eef8'), BX, 80, (BZ0 + BZ1) / 2, W);
  const pillow = mk(rb(130, 22, 56, 10, 3), C3.cloth('fleece', '#f8f4ee'), BX, 108, -305, W); pillow.scale.set(1, 1, 1);
  const blanketM = C3.cloth('plaid', '#3a7ad8', { bump: 2 });
  const blanket = mk(rb(198, 74, 300, 22, 4), blanketM, BX, 126, -116, W); box(200, 9, 22, C3.cloth('fleece', '#f8f4ee'), BX, 162, -262, W);
  const kidAt = (t) => { pose(tiko, { pos: at(BX, 132, -94), rot: 0, pitch: -PI / 2, scale: G, t }); tiko.armL.rotation.set(0, 0, 0); tiko.armR.rotation.set(0, 0, 0); C3.live(tiko, t, 'blink'); tiko.setFace('blink'); };
  // nightstand + glowing alarm clock
  box(80, 110, 70, PM({ map: planksT('#f0e6d6', 30), roughness: 0.5 }), 150, 55, -320, W); box(70, 30, 3, PM({ color: '#2ab0a8', roughness: 0.4, clearcoat: 0.7 }), 150, 80, -284, W);
  const clockT = canvasTex(256, 128, (g) => { g.fillStyle = '#100808'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff4a3a'; g.font = 'bold 84px monospace'; g.textAlign = 'center'; g.fillText('3:12', 128, 94); });
  mk(rb(40, 22, 16, 4, 2), PM({ color: '#f4ead0', roughness: 0.4, clearcoat: 0.6 }), 150, 121, -320, W); mk(new THREE.PlaneGeometry(32, 15), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: clockT, emissiveIntensity: 1.6 }), 150, 122, -311.9, W, false);
  spr('#ff4a3a', 30, W, 150, 122, -308, 0.35);
  // fairy lights over the bed
  const fairy = []; { const pts = []; for (let i = 0; i <= 40; i++) { const s = i / 40; pts.push(V(mix(196, 396, s), 400 - 50 * 4 * s * (1 - s), -357)); } for (let i = 1; i <= 40; i++) { const s = i / 40; pts.push(V(397, 400 - 40 * 4 * s * (1 - s), mix(-357, 40, s))); } const cv = new THREE.CatmullRomCurve3(pts); mk(new THREE.TubeGeometry(cv, 160, 0.6, 5), PM({ color: '#2a3a2a', roughness: 0.6 }), 0, 0, 0, W, false); const bc = ['#ffd27a', '#ff9a6a', '#ffe8a8', '#8ad8ff', '#ff8ac8']; for (let i = 0; i < 30; i++) { const p = cv.getPoint((i + 0.5) / 30); const c = bc[i % 5]; mk(new THREE.SphereGeometry(2.6, 12, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2 }), p.x, p.y - 3, p.z + 2, W, false); fairy.push(spr(c, 24, W, p.x, p.y - 3, p.z + 3, 0.6)); } }
  for (const [x, z] of [[290, -330], [380, -150]]) { const l = new THREE.PointLight('#ffc888', 0.55, 320, 0); l.position.set(x, 360, z).add(WB); scene.add(l); }
  // under the bed: socks, pizza crust, earbud, dust bunnies, a lost block
  const sockM = [C3.cloth('stripes', '#ff6a8a'), C3.cloth('knit', '#7ad058'), C3.cloth('stripes', '#3a7ad8')];
  const sock = (x, z, a, m) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; W.add(g); mk(rb(9, 5, 26, 2.4, 2), m, 0, 2.5, 0, g); mk(rb(10, 6, 12, 2.8, 2), m, 0, 3, 15, g).rotation.y = 0.5; mk(rb(10, 3, 8, 1.4, 2), PM({ color: '#ffffff', roughness: 0.9 }), 0, 4.5, -11, g); return g; };
  sock(262, -150, 0.6, sockM[0]); sock(300, -112, -1.2, sockM[1]); sock(244, -96, 2.3, sockM[2]);
  const crust = mk(new THREE.TorusGeometry(14, 3.2, 12, 24, 1.6), PM({ color: '#d89a48', roughness: 0.75, bumpMap: cerealT, bumpScale: 3 }), 258, 3, -62, W); crust.rotation.set(-PI / 2, 0, 0.6);
  const earbud = new THREE.Group(); W.add(earbud); const ebM = PM({ color: '#ffffff', roughness: 0.12, clearcoat: 1 });
  mk(new THREE.SphereGeometry(2.2, 20, 16), ebM, 0, 0, 0, earbud); mk(new THREE.CylinderGeometry(0.9, 0.9, 6, 14), ebM, 0, -3.6, 0, earbud); mk(new THREE.SphereGeometry(1.3, 12, 10), PM({ color: '#c8ccd4', roughness: 0.6 }), 0, 0.6, 1.6, earbud);
  const ebGlow = spr('#d8f0ff', 14, earbud, 0, 0, 0, 0.45);
  const EBHOME = [282, 2.2, -78];
  for (let i = 0; i < 5; i++) { const d = mk(new THREE.IcosahedronGeometry(3 + i % 3, 1), PM({ color: '#9a96a0', roughness: 1, transparent: true, opacity: 0.85 }), 230 + i * 30, 3, -200 + (i * 47) % 150, W); d.scale.y = 0.6; }
  box(8, 8, 8, PM({ color: '#ffd040', roughness: 0.3, clearcoat: 1 }), 330, 4, -40, W);
  const pipLight = new THREE.PointLight('#ffd8a8', 0, 70, 0); scene.add(pipLight);
  // ================================================================= THE CAT (the monster)
  const furT = tex(256, 256, (g, w, h) => { g.fillStyle = '#e8913a'; g.fillRect(0, 0, w, h); const r = rand(71); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(150,70,20,0.5)'; const y = i * 30 + r() * 10; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 12, w * 0.6, y - 10, w, y + 6); g.lineTo(w, y + 13); g.bezierCurveTo(w * 0.6, y + 2, w * 0.3, y + 22, 0, y + 11); g.fill(); } for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,220,170' : '120,60,20'},${r() * 0.25})`; g.fillRect(r() * w, r() * h, 1, 3 + r() * 3); } });
  const furM = PM({ map: furT, bumpMap: furT, bumpScale: 2.5, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#ffd0a0'), sheenRoughness: 0.5 });
  const wfM = PM({ color: '#f6efe6', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#ffffff') }); const pinkM = PM({ color: '#ff9ab0', roughness: 0.5, clearcoat: 0.5 });
  const eyeT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, '#f8ff80'); gr.addColorStop(0.6, '#a8e040'); gr.addColorStop(1, '#4a8a20'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = '#080808'; g.beginPath(); g.ellipse(64, 64, 11, 52, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(44, 40, 11, 0, 7); g.fill(); });
  const cat = new THREE.Group(); W.add(cat); const catB = new THREE.Group(); cat.add(catB);
  mk(rb(40, 36, 86, 13, 3), furM, 0, 40, 0, catB); mk(rb(30, 22, 12, 8, 3), wfM, 0, 34, 39, catB); mk(rb(30, 8, 62, 4, 2), wfM, 0, 23, 0, catB);
  const catH = new THREE.Group(); catH.position.set(0, 62, 44); catB.add(catH);
  mk(rb(46, 38, 38, 14, 3), furM, 0, 0, 0, catH); mk(rb(24, 14, 12, 6, 3), wfM, 0, -8, 18, catH); mk(rb(6, 4, 3, 1.5, 2), pinkM, 0, -2.5, 24.5, catH);
  const eyeM = new THREE.MeshStandardMaterial({ map: eyeT, emissive: '#ffffff', emissiveMap: eyeT, emissiveIntensity: 0.5, roughness: 0.4 });
  const catEyes = [-1, 1].map(s => { const e = mk(new THREE.CircleGeometry(6.4, 32), eyeM, s * 10.5, 4, 19.2, catH, false); spr('#c8ff60', 4, catH, s * 10.5, 4, 21, 0.2); return e; });
  for (const s of [-1, 1]) { const ear = mk(new THREE.ConeGeometry(9, 17, 4), furM, s * 14, 22, -3, catH); ear.rotation.set(0, PI / 4, s * -0.25); const ein = mk(new THREE.ConeGeometry(5.5, 11, 4), pinkM, s * 14, 21, 0.5, catH); ein.rotation.set(0, PI / 4, s * -0.25); for (const k of [-1, 0, 1]) { const wh = rod(V(s * 9, -7 + k * 2, 20), V(s * 30, -5 + k * 5, 24), 0.25, PM({ color: '#ffffff', roughness: 0.3 }), catH); wh.castShadow = false; } }
  const catLegs = [[-12, 32], [12, 32], [-12, -30], [12, -30]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 32, z); catB.add(g); mk(rb(13, 30, 13, 5, 2), furM, 0, -14, 0, g); mk(rb(15, 7, 17, 3.4, 2), wfM, 0, -29, 2, g); return g; });
  const tailCv = new THREE.CatmullRomCurve3([V(0, 46, -40), V(0, 50, -56), V(0, 70, -66), V(4, 92, -62), V(10, 100, -50)]);
  const tail = new THREE.Group(); tail.position.set(0, 46, -40); catB.add(tail); const tm = mk(new THREE.TubeGeometry(tailCv, 30, 5, 10), furM, 0, -46, 40, tail); void tm;
  const catL = new THREE.PointLight('#c8d4ff', 0, 160, 0); scene.add(catL);
  const catAt = (x, y, z, yaw, t, o = {}) => { cat.visible = true; cat.position.set(x, y, z); catL.intensity = 2; catL.position.set(x + Math.sin(yaw) * 90, y + 70, z + Math.cos(yaw) * 90).add(WB); cat.rotation.set(0, yaw, 0); catB.position.set(0, o.crouch ? -o.crouch : 0, 0); catB.rotation.set(0, 0, 0); const run = o.run || 0; catLegs.forEach((l, i) => { l.rotation.set(run ? Math.sin(t * run * 2 * PI + (i % 2 ? PI : 0) + (i > 1 ? PI / 2 : 0)) * 0.7 : 0, 0, 0); }); if (run) catB.position.y += Math.abs(Math.sin(t * run * 2 * PI)) * 4; if (o.swipe != null) { catLegs[1].rotation.x = -1.2 - Math.sin(o.swipe * PI) * 0.8; catLegs[1].rotation.z = 0.2; } catH.rotation.set(o.hp || 0, o.hy || 0, Math.sin(t * 1.3) * 0.06); tail.rotation.set(0, Math.sin(t * 2.2) * 0.4, Math.sin(t * 1.7) * 0.25); eyeM.emissiveIntensity = (o.eyes ?? 1.2) * 0.4; };
  // ================================================================= TOY CAR
  const car = new THREE.Group(); W.add(car);
  const carRed = PM({ color: '#e8302a', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.2 });
  mk(rb(18, 6, 34, 2.4, 3), carRed, 0, 6.5, 0, car); mk(rb(15, 4, 10, 2, 3), carRed, 0, 10, 9, car);
  mk(rb(14, 5, 3, 1, 2), PM({ color: '#9ad8ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6 }), 0, 12, 3.5, car).rotation.x = -0.4;
  mk(rb(10, 2, 9, 1, 2), PM({ color: '#20243a', roughness: 0.6 }), 0, 9.6, -3, car); box(20, 1, 4, PM({ color: '#20243a', roughness: 0.4 }), 0, 13, -15.5, car); for (const s of [-1, 1]) box(1.2, 4, 2, PM({ color: '#20243a' }), s * 7, 11, -15.5, car);
  const numT = canvasTex(128, 128, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.fillStyle = '#20243a'; g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', 64, 70); });
  for (const s of [-1, 1]) { const n = mk(new THREE.CircleGeometry(3.6, 24), PM({ map: numT, roughness: 0.3, clearcoat: 1 }), s * 9.05, 6.8, -2, car, false); n.rotation.y = s * PI / 2; box(0.2, 1.2, 30, PM({ color: '#fff', roughness: 0.3 }), s * 9.05, 4.4, 0, car, false); }
  const wheels = []; for (const [x, z] of [[-9, 11], [9, 11], [-9, -11], [9, -11]]) { const w = new THREE.Group(); w.position.set(x, 4.6, z); car.add(w); const tire = mk(new THREE.CylinderGeometry(4.6, 4.6, 4, 24), PM({ color: '#1a1a1e', roughness: 0.8 }), 0, 0, 0, w); tire.rotation.z = PI / 2; const hub = mk(new THREE.CylinderGeometry(2.4, 2.4, 4.2, 6), metM, 0, 0, 0, w); hub.rotation.z = PI / 2; wheels.push(w); }
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(1.4, 12, 10), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4c0', emissiveIntensity: 2 }), s * 5.5, 7, 17, car, false); spr('#fff0c0', 5, car, s * 5.5, 7, 18.5, 0.3); }
  const CARHOME = [225, -40, -PI / 2];
  const carAt = (x, z, yaw, t, sp = 0) => { car.position.set(x, 0, z); car.rotation.set(0, yaw, 0); wheels.forEach(w => (w.rotation.x = t * sp)); };
  const inCar = (t, o = {}) => { car.updateMatrixWorld(true); const p = car.localToWorld(V(0, 9.4 - 1.5, -2.5)); pose(pip, { pos: [p.x, p.y, p.z], rot: car.rotation.y, sit: true, t, ...o }); };
  const PROPS = []; void PROPS;
  // ================================================================= per frame
  function world(t, o = {}) {
    camera.near = 0.1; camera.far = 9000;
    catL.intensity = 0; cat.visible = false; carAt(...CARHOME, 0); earbud.position.set(...EBHOME); earbud.rotation.set(PI / 2, 0, 0.6); ebGlow.material.opacity = 0.25;
    pipLight.intensity = o.under ? 2.2 : 0; phoneL.intensity = 1.6; scrGlow.material.opacity = 0.12; floatRing.visible = true;
    lcdM.emissiveMap = typed[o.typed ?? 9]; keys.forEach(k => { k.k.position.y = 2.6; k.km.emissiveIntensity = 0.5; });
    rings.forEach(([m, y, ph]) => { m.position.y = y + Math.sin(t * 2 + ph) * 0.12; });
    fairy.forEach((s, i) => { s.material.opacity = 0.45 + 0.2 * Math.sin(t * 3 + i * 1.7); });
    kidAt(t);
  }
  const TK = (c, t, expr = 'smile', gest = 'idle', seed = 1) => C3.talk(c, t, mouthAt(t), expr, gest, seed);
  const LV = (c, t, expr = 'smile') => C3.live(c, t, expr);
  const hd = (c) => { c.root.updateMatrixWorld(true); return K.wpos(c.head, [0, 0.7, 0]); };
  const sht = (light, c, span, o) => ({ light, room: true, center: at(c[0], c[1] ?? 0, c[2]), span, fog: [3000, 12000], noDust: true, set() {}, ...o });
  const lin = (p0, p1, l0, l1, fov0 = 50, fov1, e = ease) => (u) => { const k = e(u); return { p: wv(...p0.map((v, i) => mix(v, p1[i], k))).toArray(), l: wv(...l0.map((v, i) => mix(v, l1[i], k))).toArray(), fov: mix(fov0, fov1 ?? fov0, k) }; };
  const face = (c, d, side = 0, up = 0, fov = 42, dl = 0) => (u) => { const e = hd(c); const yaw = c.root.rotation.y; const dd = d + dl * u; return { p: [e.x + Math.sin(yaw) * dd + Math.cos(yaw) * side, e.y + up, e.z + Math.cos(yaw) * dd - Math.sin(yaw) * side], l: [e.x, e.y - 0.8, e.z], fov }; };
  const gp = (x, z, y = 0.05) => at(x, y, z);
  const keyPress = (wx, wz) => { keys.forEach(k => { const kx = LTX + k.x, kz = LTZ + k.z; if (Math.abs(kx - wx) < 2.6 && Math.abs(kz - wz) < 2.6) { k.k.position.y = 2.0; k.km.emissiveIntensity = 1.6; } }); };
  const KY = DY + 3.15, KROW = LTZ - 2.6;
  const CHX = -120, CHZ = -165;
  const runX = (lt) => mix(-60, 120, lt / 1.2);

  // ================================================================= SHOTS
  const onPhone = (t, o = {}) => pose(pip, { pos: gp(PHX, PHZ + 4, PHY), rot: 0, t, ...o });
  // L0 — present day: Pip on your phone, done with it
  S(tw(0), sht('roomN', [PHX, DY, PHZ], 40, { set(lt, u, t) { world(t); onPhone(t); TK(pip, t, 'tired'); }, cam: lin([PHX + 16, DY + 12, PHZ + 34], [PHX + 7, DY + 7, PHZ + 20], [PHX, DY + 4, PHZ], [PHX, DY + 4.5, PHZ + 2], 46, 42), overlay: pop('IN THIS TOWN...', 0.5, 0.17, -0.05, 0.85, '#ffffff') }));
  S(tw(0, 3), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); onPhone(t); TK(pip, t, 'angry', 'big'); }, cam: face(pip, 10, 1.5, 1.2, 40, -2), overlay: pop('I QUIT.', 0.5, 0.17, 0.05, 1.15, '#ff7a6a') }));
  S(tw(0, 6), sht('roomN', [PHX, DY, PHZ], 40, { set(lt, u, t) { world(t); pose(pip, { pos: gp(PHX - 2 + lt * 3, PHZ + 12 + lt * 5, mix(PHY, DY + 0.05, clamp(lt / 0.5))), rot: 0.4, walk: 1.5, t }); TK(pip, t, 'serious'); }, cam: lin([PHX + 2, DY + 1.5, PHZ + 34], [PHX + 3, DY + 2, PHZ + 28], [PHX, DY + 3, PHZ], [PHX + 1, DY + 3, PHZ + 6], 44, 44), overlay: pop("I'M LEAVING THE PHONE", 0.5, 0.82, -0.04, 0.75, '#9ac8ff') }));
  // L1 — last night
  S(tw(1), sht('roomN', [60, 100, -150], 450, { set(lt, u, t) { world(t); }, cam: lin([340, 400, 320], [310, 360, 280], [-60, 120, -230], [-40, 110, -240], 56, 52), overlay: pop('LAST NIGHT', 0.5, 0.17, -0.05, 1.0, '#c8d8ff') }));
  S(tw(1, 2), sht('roomN', [BX, 140, -290], 80, { set(lt, u, t) { world(t); }, cam: lin([BX + 40, 260, -170], [BX + 30, 240, -200], [BX, 140, -300], [BX, 138, -300], 44, 40), overlay: pop('WHILE YOU SLEPT', 0.5, 0.82, 0.04, 0.85, '#c8d8ff') }));
  S(tw(1, 6), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); const k = ease(clamp(lt / 0.8)); pose(pip, { pos: gp(PHX, PHZ + 3, PHY - 6.8 * (1 - k)), rot: 0, t, armsUp: mix(2.9, 0.3, clamp((lt - 0.7) / 0.3)) }); LV(pip, t, k < 1 ? 'open' : 'happy'); scrGlow.material.opacity = 0.12 + (1 - k) * 0.3; phoneL.intensity = 1.6 + (1 - k) * 1.2; }, cam: lin([PHX + 9, DY + 9, PHZ + 20], [PHX + 7, DY + 7, PHZ + 16], [PHX, DY + 3, PHZ + 2], [PHX, DY + 4, PHZ + 2], 42, 40), overlay: pop('OUT OF YOUR SCREEN', 0.5, 0.17, 0.05, 0.85, '#9ac8ff') }));
  // L2 — your room is huge
  S(tw(2), sht('roomN', [0, DY, -222], 200, { set(lt, u, t) { world(t); pose(pip, { pos: gp(-6, -221, DY), rot: 0.3, t, headPitch: -0.2 }); LV(pip, t, 'open'); }, cam: u => { const e = hd(pip); return { p: [e.x - 5, e.y + 3, e.z - 14 + u * 2], l: [e.x + 120, 60, e.z + 300], fov: 66 }; }, overlay: pop('YOUR ROOM', 0.5, 0.17, -0.05, 1.0, '#ffffff') }));
  S(tw(2, 3), sht('roomN', [0, 80, -200], 200, { set(lt, u, t) { world(t); pose(pip, { pos: gp(-6, -221, DY), rot: 0.3, t, armsUp: 2.6 }); LV(pip, t, 'shock'); }, cam: lin([40, 60, -90], [30, 70, -100], [-6, 150, -221], [-6, 153, -221], 56, 52), overlay: pop('IS HUGE', 0.5, 0.82, 0.04, 1.2, '#ffd040') }));
  S(tw(2, 4), sht('roomN', [80, 0, 160], 200, { set(lt, u, t) { world(t); }, cam: lin([-200, 20, 300], [-40, 22, 300], [-120, 0, 180], [140, 0, 150], 50, 50), overlay: pop('KIND OF MESSY', 0.5, 0.17, -0.05, 0.9, '#ffb070') }));
  // L3 — the desk hike + homework mountain
  S(tw(3), sht('roomN', [20, DY, -262], 50, { set(lt, u, t) { world(t); pose(pip, { pos: gp(34 - lt * 5, -262, DY), rot: -PI / 2, walk: 1.6, t }); TK(pip, t, 'happy'); }, cam: u => { const x = 34 - u * 7; return { p: wv(x + 1, DY + 6, -242).toArray(), l: wv(x - 1.5, DY + 3.5, -262).toArray(), fov: 50 }; }, overlay: pop('I HIKED', 0.5, 0.17, -0.05, 1.0, '#ffffff') }));
  S(tw(3, 5), sht('roomN', [HWX, DY, HWZ], 60, { set(lt, u, t) { world(t); pose(pip, { pos: gp(HWX + 6, HWZ + 38, DY), rot: PI + 0.15, t, headPitch: -0.6 }); LV(pip, t, 'scared'); }, cam: lin([HWX + 26, DY + 2, HWZ + 66], [HWX + 22, DY + 3, HWZ + 60], [HWX, DY + 16, HWZ], [HWX, DY + 20, HWZ], 58, 56), overlay: pop('MOUNT HOMEWORK', 0.5, 0.17, 0.05, 0.9, '#ffffff') }));
  S(tw(3, 10), sht('roomN', [HWX, DY + 20, HWZ], 40, { set(lt, u, t) { world(t); pose(pip, { pos: gp(HWX + 10, HWZ - 2, HWTOP), rot: -0.9, t, point: true, headPitch: 0.35 }); pip.armR.rotation.x = -0.9; TK(pip, t, 'smug'); }, cam: lin([HWX + 22, HWTOP + 34, HWZ + 22], [HWX + 18, HWTOP + 30, HWZ + 18], [HWX + 5, HWTOP + 1, HWZ - 2], [HWX + 5, HWTOP + 1, HWZ - 3], 50, 48), overlay: pop("YOU DIDN'T FINISH IT", 0.5, 0.17, -0.04, 0.75, '#ff7a6a') }));
  // L4 — the cereal lake
  S(tw(4), sht('roomN', [BWX, DY + 10, BWZ], 40, { set(lt, u, t) { world(t); pose(pip, { pos: gp(BWX + 1, BWZ + 16.2, DY + 14.8), rot: PI, t, headPitch: 0.3 }); LV(pip, t, 'open'); floatRing.visible = true; }, cam: lin([BWX + 6, DY + 24, BWZ + 32], [BWX + 4, DY + 22, BWZ + 28], [BWX, MILKY, BWZ - 2], [BWX, MILKY, BWZ - 2], 50, 46), overlay: pop('A LAKE', 0.5, 0.17, -0.05, 1.1, '#9ad8ff') }));
  S(tw(4, 4), sht('roomN', [BWX, DY + 10, BWZ], 30, { set(lt, u, t) { world(t); const b = Math.sin(t * 2.4) * 0.25; floatRing.position.y = MILKY + 0.4 + b; floatRing.rotation.z = t * 0.3; pose(pip, { pos: gp(BWX + 2, BWZ + 3, MILKY - 0.9 + b), rot: 0.5, sit: true, t, cheer: 1.4 }); LV(pip, t, 'happy'); }, cam: u => { const e = hd(pip); return { p: [e.x + 7, e.y + 2.5, e.z + 11 - u * 2], l: [e.x, e.y - 2, e.z], fov: 42 }; }, overlay: pop('YOUR CEREAL', 0.5, 0.82, 0.04, 1.0, '#ffd040') }));
  // L5 — the keyboard types
  S(tw(5), sht('roomN', [LTX, DY, LTZ], 40, { set(lt, u, t) { world(t, { typed: 2 }); const x = LTX + 22 - lt * 10; pose(pip, { pos: gp(x, KROW, KY), rot: -PI / 2, walk: 1.8, t }); keyPress(x + Math.sin(t * 1.8 * 2 * PI) * 1.2, KROW); TK(pip, t, 'happy'); }, cam: u => { const e = hd(pip); return { p: [e.x - 6, e.y + 3, e.z + 14], l: [e.x - 2, e.y - 2.5, e.z], fov: 46 }; }, overlay: pop('THE KEYBOARD', 0.5, 0.17, -0.05, 0.95, '#5ad8ff') }));
  S(tw(5, 4), sht('roomN', [LTX, DY + 10, LTZ], 40, { set(lt, u, t) { world(t, { typed: Math.min(9, 3 + Math.floor(lt * 4)) }); const x = LTX + 8 - lt * 8; pose(pip, { pos: gp(x, KROW, KY), rot: -PI / 2, walk: 2.2, t }); keyPress(x + Math.sin(t * 2.2 * 2 * PI) * 1.2, KROW); LV(pip, t, 'grin'); }, cam: lin([LTX + 6, DY + 14, LTZ + 30], [LTX + 4, DY + 15, LTZ + 26], [LTX, DY + 15, LTZ - 22], [LTX, DY + 17, LTZ - 22], 54, 50), overlay: pop('EVERY STEP TYPED', 0.5, 0.82, 0.04, 0.8, '#5ad8ff') }));
  // L6 — the monster
  const pipEdge = [LTX + 18, -230];
  S(tw(6), sht('roomN', [pipEdge[0], DY, pipEdge[1]], 60, { set(lt, u, t) { world(t); pose(pip, { pos: gp(pipEdge[0], pipEdge[1], DY), rot: PI, t }); LV(pip, t, 'worried'); const k = ease(clamp(lt / 0.9)); catAt(pipEdge[0], 92 - 40 * (1 - k), pipEdge[1] + 88, PI, t, { eyes: 1.6, hp: 0.15 }); }, cam: lin([pipEdge[0] - 4, DY + 8, pipEdge[1] - 26], [pipEdge[0] - 3, DY + 7, pipEdge[1] - 22], [pipEdge[0], DY + 8, pipEdge[1] + 20], [pipEdge[0], DY + 10, pipEdge[1] + 20], 50, 46), overlay: pop('A MONSTER', 0.5, 0.17, -0.05, 1.05, '#c8ff60') }));
  S(tw(6, 5), sht('roomN', [pipEdge[0], DY, pipEdge[1]], 60, { shake: 0.12, set(lt, u, t) { world(t); pose(pip, { pos: gp(pipEdge[0], pipEdge[1] - 4, DY), rot: 0, t, armsUp: 2.4 }); LV(pip, t, 'scared'); catAt(pipEdge[0], 92, pipEdge[1] + 88, PI, t, { eyes: 1.6, hp: 0.35 }); }, cam: lin([pipEdge[0] + 5, DY + 4, pipEdge[1] - 16], [pipEdge[0] + 4, DY + 3.5, pipEdge[1] - 14], [pipEdge[0], DY + 13, pipEdge[1] + 20], [pipEdge[0], DY + 14, pipEdge[1] + 20], 52, 50), overlay: pop('YOUR CAT.', 0.5, 0.17, 0.05, 1.2, '#ffb040') }));
  // L7 — chase + under the bed
  S(tw(7), sht('roomN', [60, 0, -120], 120, { shake: 0.2, set(lt, u, t) { world(t); const x = runX(lt); pose(pip, { pos: gp(x, -60), rot: PI / 2, walk: 3, t, flail: true }); LV(pip, t, 'scared'); catAt(x - 62, 0, -64, PI / 2, t, { run: 2.2, swipe: (lt * 1.6) % 1, hp: 0.25 }); }, cam: u => { const x = runX(u * 1.2); return { p: wv(x + 18, 7, -36).toArray(), l: wv(x - 26, 14, -61).toArray(), fov: 56 }; }, overlay: pop('IT CHASED ME', 0.5, 0.17, -0.05, 1.0, '#ffffff') }));
  S(tw(7, 3), sht('underB', [230, 0, -110], 80, { set(lt, u, t) { world(t, { under: true }); const x = mix(186, 232, ease(clamp(lt / 0.5))); pose(pip, { pos: gp(x, -110), rot: PI / 2, walk: 3, t }); LV(pip, t, 'scared'); pipLight.position.copy(hd(pip)).add(V(4, 6, 6)); catAt(140, 0, -112, PI / 2, t, { crouch: 24, hp: 0.25, swipe: clamp(lt / 0.6), eyes: 1.8 }); }, cam: lin([300, 10, -96], [292, 10, -98], [190, 14, -112], [190, 14, -112], 58, 54), overlay: pop('UNDER THE BED', 0.5, 0.82, 0.04, 0.95, '#ffffff') }));
  S(tw(7, 6), sht('underB', [270, 0, -120], 60, { set(lt, u, t) { world(t, { under: true }); pose(pip, { pos: gp(276, -132), rot: -0.6, t }); TK(pip, t, 'open'); pipLight.position.copy(hd(pip)).add(V(0, 8, 8)); }, cam: lin([232, 12, -118], [238, 11, -120], [280, 4, -132], [280, 4, -132], 56, 52), overlay: pop('3 SOCKS', 0.5, 0.17, -0.05, 1.1, '#ff8ac8') }));
  S(tw(7, 10), sht('underB', [258, 0, -62], 40, { set(lt, u, t) { world(t, { under: true }); pose(pip, { pos: gp(272, -72), rot: -1.2, t, headPitch: 0.3 }); TK(pip, t, 'grin'); pipLight.position.copy(hd(pip)).add(V(-4, 8, 6)); }, cam: lin([236, 12, -30], [240, 11, -34], [264, 5, -66], [264, 5, -66], 50, 46), overlay: pop('A PIZZA CRUST', 0.5, 0.82, 0.04, 0.9, '#ffc060') }));
  S(tw(7, 13), sht('underB', [282, 0, -78], 40, { set(lt, u, t) { world(t, { under: true }); pose(pip, { pos: gp(282, -84), rot: 0.4, t, cheer: 1.6 }); LV(pip, t, 'happy'); pip.armR.rotation.set(0, 0, 2.9); pip.root.updateMatrixWorld(true); earbud.position.copy(K.wpos(pip.armR, [0, -2.6, 0]).sub(WB)); earbud.rotation.set(0, 0, t * 2); ebGlow.material.opacity = 0.8; pipLight.position.copy(hd(pip)).add(V(2, 6, 8)); }, cam: u => { const e = hd(pip); return { p: [e.x + 6, e.y + 1, e.z + 13 - u * 2], l: [e.x, e.y + 1.5, e.z], fov: 46 }; }, overlay: pop('YOUR EARBUD!', 0.5, 0.17, 0.05, 1.0, '#ffffff') }));
  // L8 — escape in the toy car
  S(tw(8), sht('roomN', [200, 0, -40], 60, { set(lt, u, t) { world(t, { under: true }); carAt(196, -40, -PI / 2, t, 0); const k = ease(clamp(lt / 0.5)); if (k < 1) pose(pip, { pos: gp(mix(212, 198, k), -40, Math.sin(k * PI) * 10 + k * 7.9), rot: -PI / 2, t, armsUp: 2.6 }); else inCar(t); LV(pip, t, 'grin'); pipLight.position.copy(hd(pip)).add(V(0, 8, 8)); catAt(270, 0, 30, -PI * 0.75, t, { hp: 0.3, eyes: 1.6 }); }, cam: lin([166, 28, 6], [170, 26, 2], [198, 8, -40], [198, 8, -40], 50, 46), overlay: pop('A TOY CAR', 0.5, 0.17, -0.05, 1.05, '#ff5a4a') }));
  const carX = (lt) => mix(150, -200, lt / 1.4);
  S(tw(8, 7), sht('roomN', [-20, 0, 60], 200, { shake: 0.25, set(lt, u, t) { world(t); const x = carX(lt); carAt(x, 60, -PI / 2, t, 30); inCar(t, { cheer: 2 }); LV(pip, t, 'happy'); catAt(x + 120, 0, 66, -PI / 2, t, { run: 2.6, hp: 0.2 }); }, cam: u => { const x = carX(u * 1.4); return { p: wv(x - 4, 16, 104).toArray(), l: wv(x, 9, 60).toArray(), fov: 52 }; }, overlay: pop('FULL SPEED!', 0.5, 0.17, 0.05, 1.1, '#ffd040') }));
  // L9 — the window, the real moon
  S(tw(9), sht('roomN', [-330, 60, WZ], 160, { set(lt, u, t) { world(t); carAt(-325, WZ + 10, -PI / 2, t, 0); car.updateMatrixWorld(true); pose(pip, { pos: gp(-325, WZ + 8, 13.1), rot: -PI / 2, t, headPitch: -0.7 }); LV(pip, t, 'open'); }, cam: lin([-230, 10, WZ + 40], [-250, 12, WZ + 34], [-400, 120, WZ], [-400, 200, WZ], 64, 62), overlay: pop('THE WINDOW', 0.5, 0.82, -0.04, 1.0, '#ffffff') }));
  S(tw(9, 4), sht('roomN', [-385, 72, WZ], 60, { set(lt, u, t) { world(t); pose(pip, { pos: gp(-382, WZ - 6, 71.6), rot: -PI / 2, t, headPitch: -0.5 }); LV(pip, t, 'open'); }, cam: lin([-342, 74, WZ + 6], [-348, 76, WZ + 4], [-2700, 950, WZ + 40], [-2700, 1050, WZ + 40], 52, 48), overlay: pop('THE REAL MOON', 0.5, 0.17, -0.05, 1.0, '#fff4c0') }));
  S(tw(9, 9), sht('roomN', [-385, 72, WZ], 60, { set(lt, u, t) { world(t); }, cam: lin([-300, 120, WZ + 20], [-300, 120, WZ + 20], [-2700, 1650, WZ + 40], [-2700, 1650, WZ + 40], 15, 12), overlay: pop('NOT SCARED AT ALL', 0.5, 0.82, 0.04, 0.85, '#ffffff') }));
  // L10 — a decision
  S(tw(10), sht('roomN', [-385, 72, WZ], 40, { set(lt, u, t) { world(t); pose(pip, { pos: gp(-382, WZ - 6, 71.6), rot: PI / 2, t, headPitch: 0.1 }); LV(pip, t, 'serious'); pip.head.rotation.z = 0.15; }, cam: face(pip, 7, 1.2, 0.3, 40, -1.5), overlay: pop('A DECISION', 0.5, 0.17, -0.05, 1.05, '#ffffff') }));
  // L11 — back into the phone; real life is too big
  S(tw(11), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); const k = ease(clamp(lt / 0.8)); pose(pip, { pos: gp(PHX, PHZ + 2, PHY + 12 - 18 * k), rot: 0, pitch: PI * k, t, armsUp: 3 }); LV(pip, t, 'happy'); scrGlow.material.opacity = 0.12 + k * 0.3; phoneL.intensity = 1.6 + k * 1.2; }, cam: lin([PHX + 12, DY + 14, PHZ + 22], [PHX + 10, DY + 12, PHZ + 19], [PHX, DY + 4, PHZ], [PHX, DY + 2, PHZ], 46, 44), overlay: pop('BACK INTO THE PHONE', 0.5, 0.17, 0.05, 0.85, '#9ac8ff') }));
  S(tw(11, 6), sht('roomN', [0, 0, -40], 500, { set(lt, u, t) { world(t); catAt(170, 0, 120, -2.4, t, {}); }, cam: lin([20, 640, 250], [20, 820, 300], [10, 0, -60], [10, 0, -60], 62, 64), overlay: pop('WAY TOO BIG', 0.5, 0.82, -0.04, 1.1, '#ffffff') }));
  // L12 — CTA from inside the phone
  S(tw(12), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); onPhone(t, { wave: true }); TK(pip, t, 'happy'); }, cam: lin([PHX + 2, DY + 30, PHZ + 14], [PHX + 1.5, DY + 26, PHZ + 12], [PHX, DY + 2, PHZ + 1], [PHX, DY + 2.5, PHZ + 2], 40, 40), overlay: K.all(pop('FOLLOW ME', 0.5, 0.17, -0.05, 1.05, '#ffffff'), K.follow(0.05)) }));
  S(tw(12, 2), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); onPhone(t, { lean: 0.15 }); TK(pip, t, 'smug'); phoneL.intensity = 2.6; }, cam: u => { const e = hd(pip); return { p: [e.x + 0.6, e.y - 1.2, e.z + mix(6, 4.8, u)], l: [e.x, e.y - 0.4, e.z], fov: 38 }; }, overlay: K.all(pop('I KNOW WHERE YOU LIVE', 0.5, 0.17, 0.04, 0.75, '#ff7a6a'), K.follow(0.05)) }));
  S(tw(12, 7), sht('roomN', [PHX, DY, PHZ], 30, { set(lt, u, t) { world(t); onPhone(t, { cheer: 1.8 }); TK(pip, t, 'happy'); }, cam: face(pip, 7.5, 0.5, 0.8, 42, -1), overlay: K.all(pop('JUST KIDDING!', 0.5, 0.17, -0.05, 1.05, '#ffd040'), K.follow(0.05)) }));

  return K.finalize(['town', 'quit', 'phone', 'night', 'sleeping', 'screen', 'huge', 'messy', 'desk', 'mountain', 'homework', 'finish', 'lake', 'cereal', 'keyboard', 'typed', 'monster', 'cat', 'bed', 'socks', 'pizza', 'earbud', 'toy', 'car', 'speed', 'carpet', 'window', 'moon', 'scared', 'decision', 'back', 'big', 'follow', 'live', 'kidding'], () => { C3.all.forEach(c => { c.root.scale.setScalar(1); }); camera.near = 0.1; camera.far = 2000; pipLight.intensity = 0; });
}
