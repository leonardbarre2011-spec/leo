// Episode: "In this spaceship, everybody sleeps for a hundred and twenty years." pip wakes up ninety years early with only
// a robot bartender, wakes his neighbor (furious), they fall in love, marry, grow old — then open the big window: the ship
// never took off, it has been parked behind the supermarket the whole time (90 years of parking tickets), and the robot knew.
import { lib } from '../common.js';
import { kit } from '../kit.js';
import { cast3 } from '../cast3.js';
import { post3 } from '../post3.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, clamp, rand, scene, canvasTex, PRESETS, mouthAt, camera, easeOut } = A;
  const L = lib(A); const K = kit(A, L); const { pop } = K;
  const C3 = cast3(A); const { pip, nana, fig, lulu, mayor, folk } = C3; const [chef, rosa, tiko, gus] = folk; const KT = C3.kit; const cloth = C3.cloth;
  const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

  PRESETS.winter = { top: '#4a8ae0', bot: '#d8ecff', sun: '#fff0dc', sunI: 2.3, hs: '#d8e8ff', hg: '#b8c8d8', hI: 1.05, fog: '#d8e8f8', elev: 0.5, az: 0.7, night: false, exp: 0.98 };
  PRESETS.morning = { top: '#6a8ad8', bot: '#ffc8b0', sun: '#ffc898', sunI: 2.3, hs: '#d8d0ff', hg: '#c8b8b8', hI: 1.0, fog: '#f0d8d8', elev: 0.28, az: 1.0, night: false, exp: 1.0 };
  PRESETS.grayD = { top: '#8a8a8e', bot: '#b8b8bc', sun: '#e0e0e0', sunI: 1.2, hs: '#b0b0b4', hg: '#6a6a6a', hI: 1.0, fog: '#a8a8ac', elev: 0.9, az: 0.5, night: false, exp: 1.0 };
  PRESETS.spaceS = { top: '#000004', bot: '#020210', sun: '#fff4e0', sunI: 3.0, hs: '#3a4a80', hg: '#101018', hI: 0.45, fog: '#000004', elev: 0.3, az: 1.2, night: false, exp: 1.1 };
  PRESETS.cozy = { top: '#0a1028', bot: '#2a2850', sun: '#ffd0a0', sunI: 0.5, hs: '#ffd8b8', hg: '#4a3020', hI: 0.7, fog: '#1a1428', elev: 0.8, az: 0.6, night: true, exp: 1.12 };
  PRESETS.cozyM = { top: '#6a8ad8', bot: '#ffd8b8', sun: '#ffd8a8', sunI: 1.2, hs: '#ffe8d0', hg: '#8a6a50', hI: 1.0, fog: '#f0d8d0', elev: 0.35, az: 1.0, night: false, exp: 1.08 };
  PRESETS.gloom = { top: '#4a5468', bot: '#9aa2ae', sun: '#d0d8e8', sunI: 1.1, hs: '#a8b0c0', hg: '#5a5a62', hI: 0.95, fog: '#8a929e', elev: 0.45, az: 0.8, night: false, exp: 1.0 };
  PRESETS.eveN = { top: '#060c28', bot: '#24346e', sun: '#a8b8ff', sunI: 0.8, hs: '#5a6ab8', hg: '#2a2a48', hI: 0.95, fog: '#141c44', elev: 0.7, az: 0.6, night: true, exp: 1.18 };
  post3(A, {
    cozy: { bloom: 0.6, thr: 0.8, sat: 1.15, con: 1.06, sh: [0.0, -0.01, 0.04], hi: [0.08, 0.03, -0.04], rim: 1.2, rimC: '#ffb880', vig: 0.32 },
    cozyM: { bloom: 0.5, thr: 0.85, sat: 1.12, con: 1.05, sh: [-0.01, -0.01, 0.04], hi: [0.06, 0.03, -0.02], rim: 1.3, rimC: '#ffd8b0', vig: 0.22 },
    gloom: { bloom: 0.2, thr: 0.92, sat: 0.55, con: 1.02, sh: [-0.01, 0.0, 0.04], hi: [0.0, 0.01, 0.03], rim: 0.8, rimC: '#c8d8ff', vig: 0.38 },
    eveN: { bloom: 0.75, thr: 0.75, sat: 1.15, con: 1.08, sh: [-0.02, 0.0, 0.07], hi: [0.07, 0.03, -0.02], rim: 1.4, rimC: '#9ab8ff', vig: 0.3 },
    winter: { bloom: 0.5, thr: 0.88, sat: 1.12, con: 1.05, sh: [-0.02, 0.0, 0.05], hi: [0.04, 0.02, -0.02], rim: 1.3, rimC: '#ffffff' },
    morning: { bloom: 0.55, thr: 0.85, sat: 1.15, con: 1.05, sh: [-0.01, -0.01, 0.05], hi: [0.06, 0.03, -0.01], rim: 1.5, rimC: '#ffd8b0' },
    grayD: { bloom: 0.1, thr: 0.95, sat: 0.06, con: 0.95, sh: [0, 0, 0], hi: [0, 0, 0], rim: 0.6, rimC: '#ffffff', vig: 0.35 },
    spaceS: { bloom: 0.8, thr: 0.7, sat: 1.15, con: 1.1, sh: [-0.01, 0.0, 0.06], hi: [0.04, 0.03, 0.0], rim: 1.2, rimC: '#9ac0ff', vig: 0.4, ao: false },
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
  const plaster = (base, beam, seed = 11) => tex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rand(seed); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '110,80,50'},${r() * 0.07})`; g.fillRect(r() * w, r() * h, 3, 3); } if (beam) { g.fillStyle = beam; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 24, w, 24); g.fillRect(0, 0, 24, h); g.fillRect(w - 24, 0, 24, h); g.fillRect(0, h * 0.5 - 10, w, 20); for (const x of [w * 0.33, w * 0.66]) { g.save(); g.translate(x, h * 0.25); g.rotate(0.6); g.fillRect(-10, -h * 0.2, 20, h * 0.4); g.restore(); } } for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(150,120,90,${0.15 + r() * 0.15})`; g.beginPath(); g.roundRect(r() * w, h * 0.78 + r() * h * 0.2, 30 + r() * 30, 14 + r() * 8, 5); g.fill(); } const gr2 = g.createLinearGradient(0, h * 0.75, 0, h); gr2.addColorStop(0, 'rgba(60,40,20,0)'); gr2.addColorStop(1, 'rgba(60,40,20,0.28)'); g.fillStyle = gr2; g.fillRect(0, 0, w, h); });
  const shingles = (base) => tex(256, 256, (g, w, h) => { g.fillStyle = shade(base, -0.15); g.fillRect(0, 0, w, h); const r = rand(13); for (let y = 0; y < h + 20; y += 20) for (let x = -20; x < w + 20; x += 24) { const o = ((y / 20) % 2) * 12; g.fillStyle = shade(base, (r() - 0.5) * 0.14); g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + 24, y); g.lineTo(x + o + 24, y + 12); g.arc(x + o + 12, y + 12, 12, 0, PI); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x + o + 3, y + 2, 18, 2); } for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,130,60,${0.1 + r() * 0.15})`; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 8, 0, 7); g.fill(); } }, [3, 2]);
  const stoneT = (base, seed = 3, rep = [4, 1]) => tex(512, 256, (g, w, h) => { g.fillStyle = shade(base, -0.25); g.fillRect(0, 0, w, h); const r = rand(seed); for (let y = 0; y < h; y += 32) { let x = -((y / 32) % 2) * 30; while (x < w) { const bw = 40 + r() * 40; g.fillStyle = shade(base, (r() - 0.5) * 0.16); g.beginPath(); g.roundRect(x + 2, y + 2, bw - 4, 28, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x + 6, y + 4, bw - 14, 3); if (r() < 0.2) { g.fillStyle = 'rgba(80,120,50,0.35)'; g.beginPath(); g.arc(x + r() * bw, y + 28, 6 + r() * 8, PI, 0); g.fill(); } x += bw; } } }, rep);
  const leafT = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a8a3a'; g.fillRect(0, 0, w, h); const r = rand(51); for (let i = 0; i < 800; i++) { g.fillStyle = ['#4aa048', '#2a7030', '#5ab858', '#3a9040', '#6ac060', '#8ad070'][i % 6]; g.beginPath(); g.ellipse(r() * w, r() * h, 6, 3.5, r() * 3, 0, 7); g.fill(); } }, [2, 2]);
  const barkT = tex(64, 256, (g, w, h) => { g.fillStyle = '#6a4428'; g.fillRect(0, 0, w, h); const r = rand(53); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(30,15,5,${0.3 + r() * 0.3})`; g.lineWidth = 1.5 + r() * 2; g.beginPath(); const x = r() * w; g.moveTo(x, 0); g.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + (r() - 0.5) * 8, h); g.stroke(); } }, [3, 3]);
  const leafMs = ['#ffffff', '#e0ffd0', '#fff0c0', '#ffd8a0'].map(c => PM({ map: leafT, bumpMap: leafT, bumpScale: 2, color: c, roughness: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#c8ffa0') }));
  const barkM = PM({ map: barkT, bumpMap: barkT, bumpScale: 3, roughness: 0.9 });
  const ironM = PM({ color: '#2a2a32', metalness: 0.7, roughness: 0.4 }), brassM = PM({ color: '#e0a84a', metalness: 0.95, roughness: 0.28, clearcoat: 0.6 });
  const fol = new THREE.IcosahedronGeometry(1, 2);
  const gStone = PM({ map: stoneT('#c8b8a0', 5, [6, 1]), bumpMap: stoneT('#c8b8a0', 5, [6, 1]), bumpScale: 3, roughness: 0.85 });

  const RZ = 22, RW = 8; const DECK = () => 0; const H = () => 0; const MILL = [70, 140]; const waterM = PM({ color: '#4ab8e8', roughness: 0.1, clearcoat: 1 });
  // ================================================================= TOWN
  const winM = SM('#ffe8b0', { emissive: '#ffb050', emissiveIntensity: 0.35, roughness: 0.2 });
  const flowerBoxM = PM({ map: planksT('#8a5a30', 9) }); const petals = ['#ff5a7a', '#ffd040', '#ffffff', '#b06aff', '#ff8a3a'].map(c => SM(c, { emissive: c, emissiveIntensity: 0.05 }));
  const chimneys = [], housesAll = [], snowCaps = []; const snowRoofM = PM({ color: '#ffffff', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#d8e8ff') });
  function cottage(x, z, o) {
    const g = new THREE.Group(); g.position.set(x, H(x, z), z); g.rotation.y = o.yaw || 0; W.add(g); housesAll.push(g);
    const w = o.w || 10, h = o.h || 8, d = o.d || 8;
    mk(rb(w, h, d, 0.25, 2), PM({ map: plaster(o.wall, o.beam, o.seed || 3), roughness: 0.85 }), 0, h / 2, 0, g);
    box(w + 0.4, 1.0, d + 0.4, PM({ map: stoneT('#a89880', o.seed || 3, [3, 0.3]), roughness: 0.9 }), 0, 0.5, 0, g);
    const rm = PM({ map: shingles(o.roof), bumpMap: shingles(o.roof), bumpScale: 1.5, roughness: 0.55, clearcoat: 0.3 });
    for (const s of [-1, 1]) { const r = mk(new THREE.BoxGeometry(w + 1.4, 0.5, d * 0.66), rm, 0, h + 1.75, s * d * 0.27, g); r.rotation.x = s * 0.62; } for (const s of [-1, 1]) { const sn = mk(rb(w + 1.6, 0.5, d * 0.62, 0.2, 2), snowRoofM, 0, h + 2.11, s * (d * 0.27 + 0.26), g); sn.rotation.x = s * 0.62; snowCaps.push(sn); }
    box(w + 1.5, 0.45, 0.6, PM({ color: shade(o.roof, -0.2), roughness: 0.6 }), 0, h + 3.45, 0, g);
    const gab = new THREE.Shape(); gab.moveTo(-w / 2, 0); gab.lineTo(w / 2, 0); gab.lineTo(0, 3.3); gab.closePath();
    for (const zz of [d / 2, -d / 2]) mk(new THREE.ShapeGeometry(gab), PM({ map: plaster(shade(o.wall, -0.04), null, 9), side: THREE.DoubleSide }), 0, h, zz + Math.sign(zz) * 0.02, g);
    for (const s of [-1, 1]) { const wx = s * w * 0.28; box(2.2, 2.4, 0.15, winM, wx, h * 0.62, d / 2 + 0.05, g, false); for (const k of [-1, 1]) box(0.9, 2.6, 0.12, PM({ map: planksT(o.trim, 17), roughness: 0.6 }), wx + k * 1.6, h * 0.62, d / 2 + 0.1, g); box(0.12, 2.4, 0.18, PM({ color: '#ffffff' }), wx, h * 0.62, d / 2 + 0.12, g, false); box(2.2, 0.12, 0.18, PM({ color: '#ffffff' }), wx, h * 0.62, d / 2 + 0.12, g, false); box(2.8, 0.6, 0.8, flowerBoxM, wx, h * 0.62 - 1.5, d / 2 + 0.45, g); for (let k = 0; k < 6; k++) mk(new THREE.SphereGeometry(0.28, 8, 6), petals[(k + (o.seed || 0)) % 5], wx - 1.1 + k * 0.44, h * 0.62 - 1.05, d / 2 + 0.5 + (k % 2) * 0.15, g, false); }
    if (h > 9) for (const s of [-1, 1]) box(1.8, 2.0, 0.15, winM, s * w * 0.28, h * 0.25 + 0.8, d / 2 + 0.05, g, false);
    box(2.2, 3.6, 0.2, PM({ map: planksT(o.door || '#c84a3a', 33), clearcoat: 0.4 }), 0, 1.8 + (h > 9 ? 0 : 0), d / 2 + 0.06, g); mk(new THREE.SphereGeometry(0.12, 8, 6), brassM, 0.7, 1.8, d / 2 + 0.2, g, false); box(3.2, 0.25, 1.4, PM({ color: shade(o.roof, -0.1) }), 0, 3.95, d / 2 + 0.6, g);
    const ch = new THREE.Group(); ch.position.set(w * 0.28, h + 2.4, -d * 0.2); g.add(ch); box(1.3, 3.4, 1.3, PM({ map: stoneT('#b0503a', 13, [1, 1]), roughness: 0.8 }), 0, 0.8, 0, ch); box(1.6, 0.3, 1.6, PM({ color: '#8a3a2a' }), 0, 2.55, 0, ch); chimneys.push(ch);
    if (o.sign) { box(o.sign.length * 0.9 + 1.4, 1.2, 0.2, new THREE.MeshStandardMaterial({ map: canvasTex(64 * o.sign.length + 80, 70, (gg, ww, hh) => { gg.fillStyle = o.trim; gg.fillRect(0, 0, ww, hh); gg.strokeStyle = '#fff6e0'; gg.lineWidth = 4; gg.strokeRect(4, 4, ww - 8, hh - 8); gg.fillStyle = '#fff6e0'; gg.font = '800 50px Fredoka, sans-serif'; gg.textAlign = 'center'; gg.fillText(o.sign, ww / 2, 52); }) }), 0, 4.9, d / 2 + 0.3, g); }
    if (o.awning) { const aw = tex(128, 64, (gg, ww, hh) => { for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? '#ffffff' : o.awning; gg.fillRect(i * 16, 0, 16, hh); } }); const a = mk(new THREE.BoxGeometry(w * 0.8, 0.15, 2.2), PM({ map: aw, roughness: 0.8, sheen: 0.6 }), 0, 4.3, d / 2 + 1.1, g); a.rotation.x = 0.35; }
    return g;
  }
  const PAL = [['#fff2e0', '#a0603a', '#e8483a', '#3a8a5a', '#3a8a5a'], ['#c8d8f0', '#22345a', '#2a4a8a', '#e2533b', '#22345a'], ['#efe0f2', '#7a5a8a', '#6a4a7a', '#8a6ab8', '#ff7aa0'], ['#fff6dc', '#8a6a3a', '#3a8a8a', '#e2533b', '#f2b134'], ['#ffe8d0', '#8a4a2a', '#c8643a', '#2a6a8a', '#2a6a8a'], ['#e0f0e0', '#3a6a3a', '#3a6a8a', '#e8a040', '#c8483a'], ['#fff0f0', '#8a3a4a', '#8a3a5a', '#3a8a5a', '#3a5a8a'], ['#fff8c8', '#9a7a3a', '#d84a3a', '#4a7ab8', '#4a7ab8'], ['#f8e0c8', '#7a4a2a', '#4a6a3a', '#c8483a', '#e8a040']];
  const house = (x, z, yaw, i, extra = {}) => { const p = PAL[i % PAL.length]; return cottage(x, z, { wall: p[0], beam: p[1], roof: p[2], trim: p[3], door: p[4], seed: i + 1, yaw, h: [8, 8, 11, 8, 11][i % 5], w: [10, 9, 11, 10, 9][i % 5], ...extra }); };
  // landmarks around the square (square centre 0,-34)
  const SQ = [0, -34];
  house(-26, -60, 0, 0, { sign: 'BAKERY', awning: '#e8483a', w: 12 });
  house(26, -60, 0, 1, { sign: 'POST', awning: '#22345a', w: 11 });
  house(-44, -40, PI / 2, 2, { sign: 'BOOKS', awning: '#8a6ab8' }); house(-44, -22, PI / 2, 3); house(44, -40, -PI / 2, 4, { sign: 'TEA', awning: '#3a8a8a' }); house(44, -22, -PI / 2, 5);
  // quay row (fronts face the river), rows behind
  let hi = 6; for (let x = -128; x <= 128; x += 13) { if (Math.abs(x) < 12) continue; house(x, 2, 0, hi++, { d: 8 }); }
  for (let x = -128; x <= 128; x += 14) { if (Math.abs(x) < 50) continue; house(x, -30, 0, hi++); }
  for (let x = -126; x <= 126; x += 13) { if (Math.abs(x) < 10) continue; house(x, -84, 0, hi++); }
  for (let x = -120; x <= 120; x += 16) { if (Math.abs(x) < 50) continue; house(x, -58, 0, hi++); }
  // clock tower
  const clockG = new THREE.Group(); clockG.position.set(0, 0, -70); W.add(clockG);
  const clockHands = [];
  { const st = PM({ map: stoneT('#e8dcc8', 31, [2, 6]), bumpMap: stoneT('#e8dcc8', 31, [2, 6]), bumpScale: 2, roughness: 0.85 }); box(8, 30, 8, st, 0, 15, 0, clockG); box(9, 1, 9, PM({ color: '#c8b8a0' }), 0, 30.5, 0, clockG); box(7, 6, 7, st, 0, 34, 0, clockG); const rf = mk(new THREE.ConeGeometry(6.2, 9, 4), PM({ map: shingles('#2a5a8a'), roughness: 0.5, clearcoat: 0.4 }), 0, 41.5, 0, clockG); rf.rotation.y = PI / 4; mk(new THREE.SphereGeometry(0.6, 12, 10), brassM, 0, 46.4, 0, clockG); for (const s of [-1, 1]) { box(2.6, 4, 0.3, SM('#1a1a2a'), s * 1.6, 34, 3.55, clockG); }
    const face = mk(new THREE.CircleGeometry(3, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => { g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = '#2a2a3a'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke(); g.fillStyle = '#2a2a3a'; g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; R.forEach((s, i) => { const a = i / 12 * PI * 2 - PI / 2; g.fillText(s, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }); }), emissive: '#ffe8b0', emissiveIntensity: 0.15 }), 0, 24, 4.05, clockG, false); mk(new THREE.TorusGeometry(3.05, 0.25, 8, 40), brassM, 0, 24, 4.05, clockG);
    for (const [l, w] of [[2.2, 0.25], [1.5, 0.35]]) { const hg = new THREE.Group(); hg.position.set(0, 24, 4.2); clockG.add(hg); box(w, l, 0.1, SM('#1a1a2a'), 0, l / 2, 0, hg, false); clockHands.push(hg); } }
  // square: cobbles, fountain, stalls, benches, lamps, trees, bunting
  const cobT = tex(512, 512, (g, w, h) => { g.fillStyle = '#6a6058'; g.fillRect(0, 0, w, h); const r = rand(7); for (let y = 0; y < h; y += 32) for (let x = -32; x < w; x += 32) { const o = ((y / 32) % 2) * 16; g.fillStyle = shade(['#c8b8a0', '#b8a898', '#d8c8b0', '#aa9a8a'][(r() * 4) | 0], (r() - 0.5) * 0.06); g.beginPath(); g.roundRect(x + o + 2, y + 2, 28, 28, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + o + 6, y + 5, 18, 3); } }, [12, 12]);
  const cobM = PM({ map: cobT, bumpMap: cobT, bumpScale: 2, roughness: 0.85 });
  { const sq = mk(new THREE.CircleGeometry(32, 48), cobM, SQ[0], 0.06, SQ[1], W, false); sq.rotation.x = -PI / 2; const st1 = mk(new THREE.PlaneGeometry(10, 46), cobM.clone(), 0, 0.05, -6, W, false); st1.rotation.x = -PI / 2; st1.material.map = cobT.clone(); st1.material.map.repeat.set(3, 14); st1.material.map.needsUpdate = true; const st2 = mk(new THREE.PlaneGeometry(300, 7), cobM.clone(), 0, 0.05, 9.2, W, false); st2.rotation.x = -PI / 2; st2.material.map = cobT.clone(); st2.material.map.repeat.set(80, 2); st2.material.map.needsUpdate = true; }
  { const fg = new THREE.Group(); fg.position.set(SQ[0], 0, SQ[1]); W.add(fg); const st = PM({ map: stoneT('#e0d4c0', 17, [4, 1]), roughness: 0.8 }); mk(new THREE.CylinderGeometry(6, 6.4, 1.4, 32), st, 0, 0.7, 0, fg); const wa = mk(new THREE.CylinderGeometry(5.5, 5.5, 0.2, 32), waterM, 0, 1.25, 0, fg, false); mk(new THREE.CylinderGeometry(0.8, 1.1, 4, 16), st, 0, 2.5, 0, fg); mk(new THREE.CylinderGeometry(2.4, 1.6, 0.6, 24), st, 0, 4.4, 0, fg); mk(new THREE.SphereGeometry(0.9, 16, 12), brassM, 0, 5.3, 0, fg); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; spr('#e8f8ff', 1.4, fg, Math.cos(a) * 2.2, 3.6, Math.sin(a) * 2.2, 0.6, false); } }
  const stallFruit = ['#e8402a', '#ffb020', '#7ac83a', '#b04ad8', '#ffd040'];
  for (let i = 0; i < 6; i++) { const a = (i < 3 ? PI / 2 : -PI / 2) + ((i % 3) - 1) * 0.55, R = 22; const x = SQ[0] + Math.sin(a) * R, z = SQ[1] + Math.cos(a) * R; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a + PI; W.add(g); const wood = PM({ map: planksT('#a8784a', 40 + i) }); box(5, 1.2, 2.4, wood, 0, 1.4, 0, g); for (const s of [-1, 1]) for (const zz of [-1, 1]) box(0.25, 4.4, 0.25, wood, s * 2.3, 2.2, zz * 1.1, g); const col = ['#e8483a', '#3a8ae8', '#3aa85a', '#ffb020', '#b04ad8', '#ff7aa0'][i]; const aw = tex(128, 64, (gg, ww, hh) => { for (let k = 0; k < 8; k++) { gg.fillStyle = k % 2 ? '#fff8ec' : col; gg.fillRect(k * 16, 0, 16, hh); } gg.fillStyle = col; for (let k = 0; k < 8; k++) { gg.beginPath(); gg.arc(k * 16 + 8, hh - 2, 8, 0, PI); gg.fill(); } }); const roof = mk(new THREE.BoxGeometry(5.6, 0.15, 3.2), PM({ map: aw, roughness: 0.8, sheen: 0.7, side: THREE.DoubleSide }), 0, 4.5, 0, g); roof.rotation.x = 0.18; for (let k = 0; k < 12; k++) mk(new THREE.SphereGeometry(0.3, 10, 8), PM({ color: stallFruit[(k + i) % 5], roughness: 0.35, clearcoat: 0.6 }), -1.9 + (k % 6) * 0.75, 2.25, -0.5 + Math.floor(k / 6) * 0.8, g, false); }
  const lampSpr = []; const lamp = (x, z, y) => { const g = new THREE.Group(); g.position.set(x, y ?? H(x, z), z); W.add(g); mk(new THREE.CylinderGeometry(0.16, 0.26, 7, 8), ironM, 0, 3.5, 0, g); box(0.9, 1.1, 0.9, SM('#ffe0a0', { emissive: '#ffb050', emissiveIntensity: 0.6 }), 0, 7.4, 0, g, false); mk(new THREE.ConeGeometry(0.75, 0.6, 4), ironM, 0, 8.2, 0, g).rotation.y = PI / 4; lampSpr.push(spr('#ffc070', 4.5, g, 0, 7.4, 0, 0.75)); };
  for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; lamp(SQ[0] + Math.cos(a) * 29, SQ[1] + Math.sin(a) * 29); } for (let x = -120; x <= 120; x += 16) if (x < 8 || x > 48) lamp(x, 12.2);
  { const bm = PM({ map: planksT('#8a5a30', 7) }); const bench = (x, z, yaw) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; W.add(g); box(4, 0.25, 1.2, bm, 0, 1.3, 0, g); box(4, 1.0, 0.2, bm, 0, 2.0, -0.55, g); for (const s of [-1.7, 1.7]) box(0.2, 1.3, 1.1, ironM, s, 0.65, 0, g); }; for (let k = 0; k < 6; k++) bench(16 + k * 4.4, 10.6, 0); for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; bench(SQ[0] + Math.cos(a) * 11, SQ[1] + Math.sin(a) * 11, -a - PI / 2); } }
  { const r = rand(31); for (const [x, z] of [[-14, -16], [14, -16], [-14, -52], [14, -52], [-60, 8], [60, 8], [-96, 8], [96, 8]]) { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); mk(new THREE.CylinderGeometry(0.35, 0.55, 5, 8), barkM, 0, 2.5, 0, g); for (let k = 0; k < 4; k++) mk(fol, leafMs[k % 4], (r() - 0.5) * 2, 5.5 + k * 0.7, (r() - 0.5) * 2, g).scale.setScalar(2.2 - k * 0.25); box(3, 0.6, 3, stoneT ? PM({ map: stoneT('#c8b8a0', 3, [1, 0.3]) }) : null, 0, 0.3, 0, g); } }
  // bunting across the main street and square
  const buntCols = ['#e2533b', '#ffd040', '#1fa39a', '#ffffff', '#7a5ad8', '#ff7aa0'];
  const bunting = (a, b, sag, n) => { for (let k = 0; k <= n; k++) { const u = k / n; const p = a.clone().lerp(b, u); p.y -= Math.sin(u * PI) * sag; const f = mk(new THREE.ConeGeometry(0.4, 0.9, 3), SM(buntCols[k % 6], { side: THREE.DoubleSide, roughness: 0.7 }), p.x, p.y - 0.4, p.z, W, false); f.rotation.x = PI; f.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); } const d = b.clone().sub(a); const rope = mk(new THREE.CylinderGeometry(0.04, 0.04, d.length(), 4), SM('#f4ead8'), (a.x + b.x) / 2, (a.y + b.y) / 2 - sag * 0.6, (a.z + b.z) / 2, W, false); rope.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  for (const z of [-8, -18]) bunting(V(-6, 9, z), V(6, 9, z), 1.2, 12); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; bunting(V(SQ[0], 13, SQ[1]), V(SQ[0] + Math.cos(a) * 28, 8, SQ[1] + Math.sin(a) * 28), 1.6, 14); }
  // clotheslines between quay houses (sock day)
  const lines = []; for (const x of [-88, -36, 58, 84]) { const g = new THREE.Group(); g.position.set(x, 0, 7.5); W.add(g); for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.12, 0.12, 6, 6), PM({ map: planksT('#8a5a30', 3) }), s * 5, 3, 0, g); mk(new THREE.CylinderGeometry(0.03, 0.03, 10, 4), SM('#ffffff'), 0, 5.7, 0, g).rotation.z = PI / 2; lines.push(g); }
  // chimney smoke puffs
  const smokeT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const smoke = []; chimneys.forEach((ch, i) => { if (i % 2) return; for (let k = 0; k < 4; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#e8e4e0', transparent: true, depthWrite: false, opacity: 0.5 })); ch.add(s); smoke.push([s, k, i]); } });

  // ================================================================= hide the renderer's sky sun / moon
  scene.children.forEach(o => { const r = o.isGroup && o.children[0]?.geometry?.parameters?.radius; if (r === 28 || r === 40) o.children.forEach(c => (c.visible = false)); });

  // ================================================================= WINTER GROUND, ICE, SNOWMEN
  const UP = V(0, 1, 0);
  const rod = (a, b, r, mat, p, r2) => { const d = b.clone().sub(a); const m = mk(new THREE.CylinderGeometry(r, r2 ?? r, d.length(), 10), mat, 0, 0, 0, p); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; };
  const snowGT = tex(512, 512, (g, w, h) => { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, w, h); const r = rand(61); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,180,220,${r() * 0.18})`; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${r()})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); } }, [40, 40]);
  const groundM = PM({ map: snowGT, bumpMap: snowGT, bumpScale: 2, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color('#d8e8ff'), color: '#ffffff' });
  const ground = mk(new THREE.PlaneGeometry(1600, 1600), groundM, 0, -0.02, 0, W, false); ground.rotation.x = -PI / 2;
  const iceT = tex(512, 128, (g, w, h) => { g.fillStyle = '#a8d8f0'; g.fillRect(0, 0, w, h); const r = rand(9); g.strokeStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 40; i++) { g.lineWidth = 1 + r() * 2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } }, [8, 1]);
  const ice = mk(new THREE.PlaneGeometry(330, 15), PM({ map: iceT, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }), -40, 0.06, RZ, W, false); ice.rotation.x = -PI / 2;
  for (const s of [-1, 1]) { const b = mk(rb(330, 1.2, 1.6, 0.5, 2), groundM, -40, 0.4, RZ + s * 8, W); b.castShadow = false; }
  const coalM = PM({ color: '#1a1a20', roughness: 0.6 });
  const snowman = (x, z, yaw, sc = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; g.scale.setScalar(sc); W.add(g); const sm = PM({ color: '#ffffff', roughness: 0.8, sheen: 1, bumpMap: snowGT, bumpScale: 1 }); mk(new THREE.SphereGeometry(2.2, 24, 18), sm, 0, 2, 0, g); mk(new THREE.SphereGeometry(1.6, 24, 18), sm, 0, 5.1, 0, g); mk(new THREE.SphereGeometry(1.15, 24, 18), sm, 0, 7.4, 0, g); const n = mk(new THREE.ConeGeometry(0.22, 1.4, 12), PM({ color: '#ff8a2a', roughness: 0.5 }), 0, 7.4, 1.6, g); n.rotation.x = PI / 2; for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.13, 8, 6), coalM, s * 0.4, 7.75, 1.0, g); for (let i = 0; i < 3; i++) mk(new THREE.SphereGeometry(0.16, 8, 6), coalM, 0, 4.4 + i * 0.6, 1.55 - i * 0.05, g); mk(new THREE.CylinderGeometry(0.9, 0.9, 1.3, 20), coalM, 0, 8.9, 0, g); mk(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 20), coalM, 0, 8.3, 0, g); mk(rb(3.2, 0.5, 0.6, 0.2, 2), C3.cloth('stripes', '#e2443a'), 0, 6.2, 0.2, g); for (const s of [-1, 1]) rod(V(s * 1.4, 5.2, 0), V(s * 3.4, 6.6, 0), 0.1, barkM, g); return g; };
  snowman(-18, -20, 0.4); snowman(30, 14, -0.3, 0.9); snowman(-70, 14, 0.2, 1.1); snowman(70, -16, -0.6);
  // ================================================================= GIANT CHRISTMAS TREE
  const TX = SQ[0], TZ = SQ[1];
  const treeG = new THREE.Group(); treeG.position.set(TX, 0, TZ); W.add(treeG);
  const pineT = tex(256, 256, (g, w, h) => { g.fillStyle = '#1e5a34'; g.fillRect(0, 0, w, h); const r = rand(81); for (let i = 0; i < 1400; i++) { g.strokeStyle = ['#2a7a44', '#164a2a', '#3a8a50', '#0e3a20'][i % 4]; g.lineWidth = 2; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + 8 + r() * 8); g.stroke(); } }, [6, 2]);
  const pineM = PM({ map: pineT, bumpMap: pineT, bumpScale: 3, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color('#a8ffc0') });
  mk(new THREE.CylinderGeometry(1.4, 1.8, 6, 12), barkM, 0, 3, 0, treeG);
  const TIERS = 7, THt = 46; const tierCap = [];
  for (let i = 0; i < TIERS; i++) { const y = 4 + i * 5.6, r = 13 - i * 1.7; mk(new THREE.ConeGeometry(r, 9, 40, 1, true), pineM, 0, y + 4.5, 0, treeG); const cap = mk(new THREE.ConeGeometry(r * 0.94, 1.6, 40, 1, true), PM({ color: '#ffffff', roughness: 0.8, sheen: 1, side: THREE.DoubleSide }), 0, y + 1.0, 0, treeG); cap.scale.set(1.04, 1, 1.04); tierCap.push(cap); }
  const ornCols = ['#e2443a', '#ffd040', '#3a7ad8', '#c060e0', '#ffffff', '#ff8a2a'];
  { const r = rand(88); for (let i = 0; i < 90; i++) { const tI = Math.floor(r() * TIERS), y = 4 + tI * 5.6 + 1.2 + r() * 5, rr = (13 - tI * 1.7) * (1 - (y - 4 - tI * 5.6) / 9) + 0.3, a = r() * PI * 2; mk(new THREE.SphereGeometry(0.55 + r() * 0.35, 16, 12), PM({ color: ornCols[i % 6], metalness: 0.6, roughness: 0.15, clearcoat: 1 }), Math.cos(a) * rr, y, Math.sin(a) * rr, treeG); } }
  const bulbs = []; { const bc = ['#ffd27a', '#ff6a5a', '#7ad8ff', '#a8ff7a', '#ffb0e0']; for (let i = 0; i < 160; i++) { const s = i / 160, y = 5 + s * (THt - 8), rr = 13.3 * (1 - (y - 2) / (THt + 2)) + 0.6, a = s * PI * 2 * 9; const c = bc[i % 5]; const m = mk(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.4 }), Math.cos(a) * rr, y, Math.sin(a) * rr, treeG, false); bulbs.push(m); } }
  const starT = canvasTex(256, 256, (g) => { g.fillStyle = '#ffe070'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, rr = k % 2 ? 50 : 120; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke(); });
  const starShape = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 + PI / 2, rr = k % 2 ? 1.2 : 2.8; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (k) starShape.lineTo(x, y); else starShape.moveTo(x, y); }
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2 }); starGeo.center(); void starT;
  const starM = new THREE.MeshStandardMaterial({ color: '#ffd040', emissive: '#ffc020', emissiveIntensity: 1.6, metalness: 0.5, roughness: 0.3 });
  const star = mk(starGeo, starM, 0, THt + 2.5, 0, treeG, false); const starGlow = spr('#ffd870', 14, treeG, 0, THt + 2.5, 0.5, 0.6);
  const treeL = new THREE.PointLight('#ffc888', 1.2, 60, 0); treeL.position.set(TX, 14, TZ + 16).add(WB); scene.add(treeL);
  // presents under the tree
  const ribbonM = PM({ color: '#ffd040', metalness: 0.3, roughness: 0.3, clearcoat: 1 });
  const wrapT = (c1, c2, kind, seed) => tex(128, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; const r = rand(seed); if (kind === 0) for (let i = 0; i < w; i += 32) g.fillRect(i, 0, 14, h); else if (kind === 1) for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r() * w, r() * h, 6, 0, 7); g.fill(); } else for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) if (((x + y) / 32) % 2) g.fillRect(x, y, 32, 32); });
  const present = (p, x, y, z, s, c1, c2, kind, seed, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; p.add(g); mk(rb(s[0], s[1], s[2], 0.12, 2), PM({ map: wrapT(c1, c2, kind, seed), roughness: 0.4, clearcoat: 0.6 }), 0, s[1] / 2, 0, g); box(s[0] + 0.06, s[1] + 0.06, 0.4, ribbonM, 0, s[1] / 2, 0, g); box(0.4, s[1] + 0.06, s[2] + 0.06, ribbonM, 0, s[1] / 2, 0, g); for (const k of [-1, 1]) { const b = mk(new THREE.TorusGeometry(0.45, 0.16, 8, 16), ribbonM, k * 0.4, s[1] + 0.35, 0, g); b.rotation.set(0, PI / 2, k * 0.5); } return g; };
  { const r = rand(17); const cc = [['#e2443a', '#ffffff'], ['#2a8a4a', '#ffd040'], ['#3a7ad8', '#ffffff'], ['#c060e0', '#ffd040'], ['#ffd040', '#e2443a']]; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + 0.2, d = 11 + r() * 4; const c = cc[i % 5]; const s = 1.4 + r() * 1.4; present(W, TX + Math.cos(a) * d, 0, TZ + Math.sin(a) * d, [s, s * (0.7 + r() * 0.6), s], c[0], c[1], i % 3, i + 3, r() * 3); } }
  const sockMs = ['stripes', 'knit', 'check', 'plaid'].map((k, i) => C3.cloth(k, ['#e2443a', '#2a8a4a', '#3a7ad8', '#ffd040'][i]));
  const makeSock = (p, m, sc = 1) => { const g = new THREE.Group(); p.add(g); g.scale.setScalar(sc); mk(rb(0.8, 2.2, 0.8, 0.3, 2), m, 0, 1.1, 0, g); mk(rb(0.8, 0.8, 1.5, 0.35, 2), m, 0, 0.35, 0.4, g); mk(rb(0.86, 0.5, 0.86, 0.2, 2), PM({ color: '#ffffff', roughness: 0.9 }), 0, 2.2, 0, g); return g; };
  // ================================================================= SNOWFALL
  const flakeT = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const NF = 5000, FB = [120, 60, 120]; const fpos = new Float32Array(NF * 3), fseed = new Float32Array(NF * 3); { const r = rand(101); for (let i = 0; i < NF * 3; i++) fseed[i] = r(); }
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const flakes = new THREE.Points(fgeo, new THREE.PointsMaterial({ map: flakeT, size: 0.32, transparent: true, depthWrite: false, color: '#ffffff' })); flakes.frustumCulled = false; scene.add(flakes);
  const snowAt = (c, t, on) => { flakes.visible = on; if (!on) return; for (let i = 0; i < NF; i++) { const sx = fseed[i * 3], sy = fseed[i * 3 + 1], sz = fseed[i * 3 + 2]; let y = (sy * FB[1] - t * (2.5 + sx * 2)) % FB[1]; if (y < 0) y += FB[1]; fpos[i * 3] = c[0] + (sx - 0.5) * FB[0] + Math.sin(t * 0.8 + sz * 20) * 1.2; fpos[i * 3 + 1] = c[1] - 4 + y; fpos[i * 3 + 2] = c[2] + (sz - 0.5) * FB[2]; } fgeo.attributes.position.needsUpdate = true; };
  const TK = (c, t, expr = 'smile', gest = 'idle', seed = 1) => C3.talk(c, t, mouthAt(t), expr, gest, seed);
  const LV = (c, t, expr = 'smile') => C3.live(c, t, expr);
  const hd = (c) => { c.root.updateMatrixWorld(true); return K.wpos(c.head, [0, 0.7, 0]); };
  const sht = (light, c, span, o) => { const s0 = o.set; return { light, room: true, center: at(c[0], c[1] ?? 0, c[2]), span, fog: o.fogR || [120, 900], noDust: true, ...o, set(lt, u, t) { s0.call(this, lt, u, t); snowAt(at(c[0], c[1] ?? 0, c[2]), t, !o.noSnow && light !== 'grayD' && light !== 'spaceS'); } }; };
  const lin = (p0, p1, l0, l1, fov0 = 50, fov1, e = ease) => (u) => { const k = e(u); return { p: wv(...p0.map((v, i) => mix(v, p1[i], k))).toArray(), l: wv(...l0.map((v, i) => mix(v, l1[i], k))).toArray(), fov: mix(fov0, fov1 ?? fov0, k) }; };
  const face = (c, d, side = 0, up = 0, fov = 42, dl = 0) => (u) => { const e = hd(c); const yaw = c.root.rotation.y; const dd = d + dl * u; return { p: [e.x + Math.sin(yaw) * dd + Math.cos(yaw) * side, e.y + up, e.z + Math.cos(yaw) * dd - Math.sin(yaw) * side], l: [e.x, e.y - 0.8, e.z], fov }; };
  const gp = (x, z, y = 0.05) => at(x, y, z);
  const hold = (c, obj, off = [0, -2.0, 0.5], arm = 'armR') => { c.root.updateMatrixWorld(true); obj.visible = true; obj.position.copy(K.wpos(c[arm], off)).sub(WB); };

  // ================================================================= MUSIC NOTES (what stirring releases) + sparkles
  const noteTex = ['♪', '♫', '♬', '♩'].map((ch) => canvasTex(128, 128, (g) => { g.font = '900 104px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeText(ch, 64, 70); const gr = g.createLinearGradient(0, 20, 0, 110); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(1, '#ffb020'); g.fillStyle = gr; g.fillText(ch, 64, 70); }));
  const NOTES = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex[i % 4], transparent: true, depthWrite: false, color: ['#ffffff', '#ffe0e0', '#e0ffe8', '#e8f0ff'][i % 4] })); s.visible = false; s.renderOrder = 5; W.add(s); NOTES.push(s); }
  let noteUse = 0;
  // swirl of notes rising out of a point (local coords), amt 0..1, sz = note size, R = spread
  const notesAt = (x, y, z, t, amt, n = 12, sz = 0.6, R = 1.4, Hh = 3.2) => { if (amt <= 0) return; for (let i = 0; i < n && noteUse < NOTES.length; i++) { const s = NOTES[noteUse++]; const q = (t * 0.55 + i / n) % 1; const a = i * 2.39 + t * 2.6; const rr = 0.2 + q * R; s.visible = true; s.position.set(x + Math.cos(a) * rr, y + 0.2 + q * Hh, z + Math.sin(a) * rr); s.scale.setScalar(sz * Math.sin(Math.PI * Math.min(1, q * 1.4)) * (0.8 + (i % 3) * 0.15)); s.material.opacity = amt * Math.min(1, (1 - q) * 2.5); s.material.rotation = Math.sin(t * 3 + i) * 0.4; } };
  const SPK = []; for (let i = 0; i < 60; i++) { const s = spr(['#fff0a0', '#ffd060', '#ffffff', '#ffb0d0'][i % 4], 0.4, W, 0, -50, 0, 1); s.visible = false; SPK.push(s); }
  let spkUse = 0;
  const sparkAt = (x, y, z, t, amt, n = 20, R = 2.5, sz = 0.35) => { if (amt <= 0) return; for (let i = 0; i < n && spkUse < SPK.length; i++) { const s = SPK[spkUse++]; const q = (t * 0.8 + i * 0.137) % 1; const a = i * 2.39; s.visible = true; s.position.set(x + Math.cos(a) * R * (0.3 + q), y + q * 3, z + Math.sin(a) * R * (0.3 + q)); s.scale.setScalar(sz * (0.5 + Math.sin(t * 9 + i) * 0.5 + 0.3)); s.material.opacity = amt * (1 - q); } };

  // ================================================================= MUGS + SPOONS
  const silverM = PM({ color: '#e8eaf0', metalness: 1, roughness: 0.18, clearcoat: 0.5 });
  const coffeeM = PM({ color: '#2a1608', roughness: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const mugT = (c1, c2) => tex(256, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(0, h * 0.42, w, h * 0.2); g.font = '900 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 6; i++) g.fillText(i % 2 ? '❄' : '★', 20 + i * 43, h * 0.52); });
  const makeMug = (c1, c2, sc = 1, o = {}) => { const g = new THREE.Group(); g.scale.setScalar(sc); W.add(g);
    const m = o.plain ? PM({ color: c1, roughness: 0.55, clearcoat: 0.2 }) : PM({ map: mugT(c1, c2), roughness: 0.25, clearcoat: 0.8 });
    const body = new THREE.CylinderGeometry(0.62, 0.55, 1.3, 32, 1, true); mk(body, m, 0, 0.65, 0, g).material.side = THREE.DoubleSide; mk(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 32), m, 0, 0.04, 0, g);
    mk(new THREE.TorusGeometry(0.62, 0.05, 8, 40), m, 0, 1.3, 0, g).rotation.x = PI / 2;
    const hd = mk(new THREE.TorusGeometry(0.33, 0.09, 10, 24, PI * 1.25), m, 0.68, 0.68, 0, g); hd.rotation.z = -PI * 0.62;
    const cof = mk(new THREE.CircleGeometry(0.6, 32), o.cold ? PM({ color: '#4a3020', roughness: 0.3 }) : coffeeM, 0, 1.12, 0, g, false); cof.rotation.x = -PI / 2;
    const sp = new THREE.Group(); sp.position.set(0, 1.1, 0); g.add(sp); const arm = new THREE.Group(); sp.add(arm); arm.position.set(0.25, 0, 0); arm.rotation.z = -0.3;
    mk(new THREE.CylinderGeometry(0.045, 0.06, 2.0, 8), silverM, 0, 0.75, 0, arm); const bowl = mk(new THREE.SphereGeometry(0.2, 12, 8), silverM, 0, -0.25, 0, arm); bowl.scale.set(1, 0.4, 1.5);
    g.userData = { sp, arm, cof }; return g; };
  // stir: lt seconds of stirring (amp 0 = still, upright spoon). out = 0..1 lifts the spoon out
  const stir = (mg, t, amp = 1, out = 0) => { const { sp, arm } = mg.userData; sp.rotation.y = amp > 0 ? t * 9 : 0.6; arm.position.x = 0.25 * (1 - out * 0.6); arm.position.y = out * 2.2; arm.rotation.z = -0.3 + out * 0.3; };
  const narMug = makeMug('#d83a3a', '#ffffff', 1);
  const famMugs = [0, 1, 2, 3, 4].map(i => makeMug(['#2a8a4a', '#3a6ad8', '#e8b030', '#d83a3a', '#8a5ac8'][i], '#ffffff', 0.62));
  const gMug = makeMug('#8a8e94', '#6a6e74', 1, { plain: true, cold: true });
  const iceM = PM({ color: '#e8f8ff', roughness: 0.05, transmission: 0.6, thickness: 0.4, clearcoat: 1, transparent: true, opacity: 0.85 });
  for (let k = 0; k < 3; k++) { const c = mk(rb(0.34, 0.3, 0.34, 0.05, 2), iceM, (k - 1) * 0.28, 1.15, (k % 2) * 0.2 - 0.1, gMug, false); c.rotation.set(k, k * 2, 0.3); }
  { const fr = mk(new THREE.CylinderGeometry(0.635, 0.565, 1.1, 32, 1, true), PM({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 0.6, 0, gMug, false); void fr; }

  // ================================================================= PRESETS for the eve
  // ================================================================= FAMILY DINING ROOM (an interior far from the town)
  const RM = [320, 0];
  const room = new THREE.Group(); room.position.set(RM[0], 0, RM[1]); W.add(room);
  const wallpaperT = tex(512, 512, (g, w, h) => { g.fillStyle = '#f4e2c4'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(180,60,50,0.55)'; g.fillRect(x + 26, 0, 12, h); g.fillStyle = 'rgba(60,120,80,0.35)'; g.fillRect(x + 6, 0, 4, h); } const r = rand(5); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,80,40,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3, 3); } }, [5, 2]);
  const wallM = PM({ map: wallpaperT, roughness: 0.8, sheen: 0.3 }); const woodM = PM({ map: planksT('#8a5432', 61), roughness: 0.45, clearcoat: 0.5 });
  const floorT = planksT('#a8683a', 63); floorT.repeat.set(5, 5); const floorM = PM({ map: floorT, roughness: 0.35, clearcoat: 0.6 });
  { const f = mk(new THREE.PlaneGeometry(32, 22), floorM, 0, 0.03, -1, room, false); f.rotation.x = -PI / 2;
    const rugT = tex(256, 256, (g, w, h) => { g.fillStyle = '#8a1a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b84a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60); for (let i = 0; i < 9; i++) { g.fillStyle = '#e8b84a'; g.beginPath(); g.arc(w / 2 + Math.cos(i * 0.7) * 50, h / 2 + Math.sin(i * 0.7) * 50, 7, 0, 7); g.fill(); } });
    const rug = mk(new THREE.PlaneGeometry(18, 10), PM({ map: rugT, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#ff9090') }), 0, 0.05, -1, room, false); rug.rotation.x = -PI / 2;
    const ceil = mk(new THREE.PlaneGeometry(32, 22), PM({ color: '#e8d8c0', side: THREE.DoubleSide }), 0, 12, -1, room); ceil.rotation.x = PI / 2;
    // back wall with a window (x -10..-6, y 4..8) and the front door (x 8.2..11.8, y 0..6.6)
    const seg = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, 0.5, wallM, (x0 + x1) / 2, (y0 + y1) / 2, -10, room);
    seg(-16, -10, 0, 12); seg(-10, -6, 0, 4); seg(-10, -6, 8, 12); seg(-6, 8.2, 0, 12); seg(8.2, 11.8, 6.6, 12); seg(11.8, 16, 0, 12);
    for (const s of [-1, 1]) box(0.5, 12, 20, wallM, s * 16, 6, 0, room);
    box(24.2, 2.2, 0.3, woodM, -3.9, 1.1, -9.7, room); box(4.2, 2.2, 0.3, woodM, 13.9, 1.1, -9.7, room); for (const s of [-1, 1]) box(0.3, 2.2, 20, woodM, s * 15.7, 1.1, 0, room);
    box(32, 0.4, 0.4, woodM, 0, 11.8, -9.7, room);
    // window frame + glass + snowy night picture behind it
    box(4.6, 0.4, 0.8, woodM, -8, 3.8, -9.8, room); box(4.6, 0.3, 0.6, woodM, -8, 8.1, -9.8, room); for (const x of [-10.15, -5.85, -8]) box(0.3, 4.2, 0.6, woodM, x, 6, -9.8, room); box(4.2, 0.2, 0.6, woodM, -8, 6, -9.8, room);
    // door frame
    for (const x of [8.05, 11.95]) box(0.35, 6.9, 0.8, woodM, x, 3.45, -9.9, room); box(4.3, 0.4, 0.8, woodM, 10, 6.85, -9.9, room);
    // garland along the top of the back wall
    const gar = PM({ map: pineT, roughness: 0.9, color: '#c8ffc8' }); for (let x = -15; x <= 15; x += 0.9) { const y = 10.6 - Math.sin(((x + 15) % 6) / 6 * PI) * 1.0; mk(new THREE.IcosahedronGeometry(0.55, 1), gar, x, y, -9.5, room).scale.set(1, 0.8, 0.8); if (Math.round(x * 10) % 3 === 0) mk(new THREE.SphereGeometry(0.18, 10, 8), PM({ color: ornCols[Math.abs(Math.round(x)) % 6], metalness: 0.6, roughness: 0.2 }), x, y - 0.45, -9.2, room, false); }
  }
  // outside the door: a night village painting + snow ground, seen through door + window
  const nightPicT = tex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1436'); gr.addColorStop(1, '#3a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rand(3); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.8})`; g.fillRect(r() * w, r() * h * 0.6, 2, 2); } for (let i = 0; i < 14; i++) { const x = i * 80 - 20 + r() * 20, hh = 90 + r() * 70, ww = 70; g.fillStyle = '#1a2040'; g.fillRect(x, h - hh, ww, hh); g.beginPath(); g.moveTo(x - 6, h - hh); g.lineTo(x + ww / 2, h - hh - 40); g.lineTo(x + ww + 6, h - hh); g.fill(); g.fillStyle = '#e8f0ff'; g.beginPath(); g.moveTo(x - 6, h - hh); g.lineTo(x + ww / 2, h - hh - 40); g.lineTo(x + ww + 6, h - hh); g.lineTo(x + ww / 2, h - hh - 30); g.fill(); g.fillStyle = '#ffc860'; g.fillRect(x + 14, h - hh + 24, 14, 16); g.fillRect(x + 42, h - hh + 24, 14, 16); } g.fillStyle = '#dce8ff'; g.fillRect(0, h - 40, w, 40); });
  { const p = mk(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: nightPicT, fog: false }), RM[0], 26, RM[1] - 60, W, false); p.castShadow = false; }
  const doorHinge = new THREE.Group(); doorHinge.position.set(8.2, 0, -10); room.add(doorHinge);
  { const dm = PM({ map: planksT('#2a6a4a', 71), roughness: 0.4, clearcoat: 0.6 }); box(3.6, 6.6, 0.3, dm, 1.8, 3.3, 0, doorHinge); for (const y of [1.8, 4.6]) box(2.6, 1.8, 0.1, PM({ color: '#245a40', roughness: 0.5 }), 1.8, y, 0.18, doorHinge); mk(new THREE.SphereGeometry(0.16, 10, 8), brassM, 3.1, 3.3, 0.28, doorHinge);
    const wr = mk(new THREE.TorusGeometry(0.75, 0.28, 10, 24), PM({ map: pineT, color: '#c8ffc8', roughness: 0.9 }), 1.8, 4.9, 0.35, doorHinge); void wr; for (let k = 0; k < 6; k++) mk(new THREE.SphereGeometry(0.12, 8, 6), PM({ color: '#e2443a', roughness: 0.3 }), 1.8 + Math.cos(k) * 0.75, 4.9 + Math.sin(k) * 0.75, 0.6, doorHinge, false); box(0.5, 0.3, 0.2, PM({ color: '#e2443a' }), 1.8, 4.1, 0.55, doorHinge); }
  // fireplace on the left wall, stockings
  { const fp = new THREE.Group(); fp.position.set(-15.4, 0, -3); fp.rotation.y = PI / 2; room.add(fp); const br = PM({ map: stoneT('#b0503a', 13, [2, 2]), roughness: 0.85 }); box(7, 6, 1.4, br, 0, 3, 0, fp); box(8, 0.5, 2, woodM, 0, 6.2, 0.2, fp); box(3.6, 3.2, 1, PM({ color: '#1a0a06' }), 0, 1.8, 0.3, fp, false);
    for (let k = 0; k < 4; k++) { const l = mk(new THREE.CylinderGeometry(0.22, 0.22, 2.6, 8), barkM, 0, 0.5 + (k % 2) * 0.3, 0.6, fp); l.rotation.z = PI / 2 + (k - 1.5) * 0.3; }
    room.userData.fire = []; for (let k = 0; k < 5; k++) room.userData.fire.push(spr(['#ffb040', '#ff7020', '#ffd070'][k % 3], 1.6, fp, (k - 2) * 0.5, 1.3, 0.9, 0.9));
    for (let k = 0; k < 4; k++) { const s = makeSock(fp, sockMs[k], 0.55); s.position.set(-2.6 + k * 1.7, 4.6, 1.0); s.rotation.x = PI; }
    const fl = new THREE.PointLight('#ff8a3a', 2.2, 26, 1.2); fl.position.set(0, 2.2, 3); fp.add(fl); room.userData.fireL = fl; }
  // small decorated tree in the back-left corner
  { const tg = new THREE.Group(); tg.position.set(-12, 0, -7); room.add(tg); mk(new THREE.CylinderGeometry(0.3, 0.4, 1.4, 8), barkM, 0, 0.7, 0, tg); for (let i = 0; i < 4; i++) mk(new THREE.ConeGeometry(2.6 - i * 0.55, 2.4, 24), pineM, 0, 2 + i * 1.5, 0, tg); room.userData.bulbs = []; for (let i = 0; i < 30; i++) { const s = i / 30, y = 1.4 + s * 6, rr = 2.5 * (1 - s) + 0.2, a = s * 40; const b = mk(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: ['#ffd27a', '#ff6a5a', '#7ad8ff'][i % 3], emissive: ['#ffd27a', '#ff6a5a', '#7ad8ff'][i % 3], emissiveIntensity: 2 }), Math.cos(a) * rr, y, Math.sin(a) * rr, tg, false); room.userData.bulbs.push(b); } mk(starGeo, starM, 0, 8.3, 0, tg, false).scale.setScalar(0.35); present(tg, 1.6, 0, 1.4, [1.2, 1, 1.2], '#e2443a', '#ffffff', 0, 91); present(tg, -1.2, 0, 1.8, [1, 0.8, 1], '#3a7ad8', '#ffd040', 1, 92); }
  // dining table + chairs + food
  const TB = [0, -1];
  const tableG = new THREE.Group(); tableG.position.set(TB[0], 0, TB[1]); room.add(tableG);
  { const cl = PM({ color: '#b8202c', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#ff8080') }); box(12.6, 0.25, 5.4, woodM, 0, 2.9, 0, tableG); box(12.8, 0.06, 5.6, cl, 0, 3.05, 0, tableG); for (const s of [-1, 1]) box(12.8, 0.9, 0.06, cl, 0, 2.62, s * 2.8, tableG); box(12.8, 0.07, 1.4, PM({ color: '#f4ecd8', roughness: 0.9 }), 0, 3.1, 0, tableG);
    for (const x of [-5.8, 5.8]) for (const z of [-2.3, 2.3]) box(0.4, 2.9, 0.4, woodM, x, 1.45, z, tableG);
    // turkey + bowls + candles
    const tk = room.userData.tk = mk(new THREE.SphereGeometry(1.0, 24, 16), PM({ color: '#a8602a', roughness: 0.35, clearcoat: 0.8 }), 0, 3.75, 0, tableG); tk.scale.set(1.3, 0.75, 1); tk.userData.turkey = true; for (const s of [-1, 1]) { const d = mk(new THREE.CylinderGeometry(0.22, 0.32, 1.0, 10), tk.material, s * 1.2, 3.7, 0.4, tableG); d.rotation.z = s * 1.1; d.userData.turkey = true; mk(new THREE.SphereGeometry(0.16, 8, 6), PM({ color: '#ffffff' }), s * 1.65, 3.95, 0.4, tableG).userData.turkey = true; }
    mk(new THREE.CylinderGeometry(1.6, 1.6, 0.12, 32), PM({ color: '#e8e4dc', roughness: 0.5, clearcoat: 0.2 }), 0, 3.18, 0, tableG);
    for (const x of [-3.6, 3.6]) { mk(new THREE.CylinderGeometry(0.15, 0.15, 1.2, 10), PM({ color: '#fff4e0' }), x, 3.75, 0, tableG); const fl = spr('#ffc060', 1.0, tableG, x, 4.5, 0, 0.9); fl.userData.flame = true; }
    for (let k = 0; k < 6; k++) { const x = [-3.5, 0, 3.5, -6.0, 6.0, 0][k], z = [-1.7, -1.7, -1.7, 0, 0, 1.7][k]; mk(new THREE.CylinderGeometry(0.75, 0.6, 0.1, 24), PM({ color: '#e8e4dc', roughness: 0.55, clearcoat: 0.2 }), x === -6 ? -5.4 : x === 6 ? 5.4 : x, 3.17, z, tableG); }
  }
  const turkeyG = new THREE.Group(); tableG.add(turkeyG); [...tableG.children].filter(c => c.userData.turkey).forEach(c => turkeyG.attach(c));
  const chair = (x, z, yaw, o = {}) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; tableG.add(g); box(2.2, 0.3, 2.2, woodM, 0, 1.35, 0, g); box(2.2, 3.4, 0.3, woodM, 0, 3.0, -1.0, g); for (const a of [-0.9, 0.9]) for (const b of [-0.9, 0.9]) box(0.25, 1.3, 0.25, woodM, a, 0.65, b, g); box(2.0, 0.25, 2.0, PM({ color: o.cush || '#2a7a4a', roughness: 0.9, sheen: 1 }), 0, 1.6, 0, g); return g; };
  const SEATS = { mayor: [-3.5, -3.9, 0], nana: [0, -3.9, 0], lulu: [3.5, -3.9, 0], fig: [-7.9, 0, PI / 2], empty: [7.9, 0, -PI / 2], pip: [0, 3.9, PI] };
  Object.entries(SEATS).forEach(([k, s]) => chair(s[0], s[1], s[2], { cush: k === 'empty' ? '#c8a040' : '#2a7a4a' }));
  // the place card on the empty chair's plate
  const card = mk(new THREE.BoxGeometry(1.6, 0.7, 0.05), new THREE.MeshStandardMaterial({ map: canvasTex(320, 140, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a040'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#7a1a24'; g.font = '700 44px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MR. GRUMBLE', w / 2, h / 2 + 2); }), roughness: 0.6 }), 4.6, 3.5, 0, tableG); card.rotation.set(-0.25, -PI / 2, 0);
  const lampG = new THREE.Group(); lampG.position.set(0, 12, -1); room.add(lampG); mk(new THREE.CylinderGeometry(0.03, 0.03, 3, 4), ironM, 0, -1.5, 0, lampG, false); mk(new THREE.ConeGeometry(1.4, 1.2, 24, 1, true), PM({ color: '#2a5a3a', side: THREE.DoubleSide, roughness: 0.4 }), 0, -3.4, 0, lampG); const lampSp = spr('#ffd8a0', 3, lampG, 0, -3.9, 0, 0.8);
  const roomL = new THREE.PointLight('#ffd0a0', 3.2, 40, 1.1); roomL.position.set(0, 8, 1); room.add(roomL); void lampSp;
  const fillL = new THREE.PointLight('#ffe0c0', 1.4, 50, 1.0); fillL.position.set(4, 7, 12); room.add(fillL);
  const doorCold = new THREE.PointLight('#8ab0ff', 0, 22, 1.2); doorCold.position.set(10, 4, -12); room.add(doorCold);

  // ================================================================= MISTER GRUMBLE (new character)
  const grum = (() => {
    const coatM = cloth('twill', '#3e3a36', { seed: 7 }), shirtM = cloth('canvas', '#f4f2ea'), pantsM = cloth('twill', '#2a2a30', { seed: 9 });
    const c = KT.base({ skin: '#e6c0a4', F: { id: 'grumble', eye: '#4a5a6a', brow: '#d8d8d8', browW: 64, browH: 24, blush: 'rgba(190,110,110,0.18)', eyeW: 30, eyeH: 34 }, torso: [coatM, coatM, coatM, coatM, shirtM, coatM], tw: 2.1, th: 2.1, td: 1.1 });
    c.name = 'grumble';
    KT.legs(c, pantsM); for (const lg of [c.legL, c.legR]) KT.box(1.04, 0.36, 1.3, 0.1, PM({ color: '#1a1414', roughness: 0.3, clearcoat: 0.8 }), 0, -1.78, 0.12, lg);
    KT.sleeves(c, coatM, { cuff: shirtM });
    // open jacket lapels over the white shirt
    for (const s of [-1, 1]) { const l = KT.box(0.62, 2.0, 0.14, 0.05, coatM, s * 0.72, 3.0, 0.58, c.body); l.rotation.z = s * 0.06; }
    // the TIE (red, with little gold stripes) — always worn tonight
    const tieM = cloth('stripes', '#c81e2a', { c2: '#e8b040', n: 14 }); c.tie = new THREE.Group(); c.body.add(c.tie);
    KT.box(0.34, 0.26, 0.16, 0.06, tieM, 0, 3.86, 0.6, c.tie); { const b = KT.box(0.42, 1.55, 0.1, 0.05, tieM, 0, 3.0, 0.6, c.tie); b.scale.set(1, 1, 1); } { const tip = mk(new THREE.ConeGeometry(0.3, 0.4, 4), tieM, 0, 2.08, 0.6, c.tie); tip.rotation.set(PI, PI / 4, 0); tip.scale.set(1, 1, 0.3); }
    for (const s of [-1, 1]) { const col = KT.box(0.45, 0.3, 0.1, 0.04, shirtM, s * 0.25, 3.92, 0.58, c.body); col.rotation.z = s * 0.5; }
    // long coat front + scarf (outdoor / everyday look) — toggled off once he comes in
    c.coat = new THREE.Group(); c.body.add(c.coat); KT.box(2.16, 2.05, 0.14, 0.06, coatM, 0, 3.0, 0.6, c.coat); for (let k = 0; k < 3; k++) mk(new THREE.SphereGeometry(0.08, 8, 6), PM({ color: '#1a1a1a', roughness: 0.3 }), 0.4, 3.6 - k * 0.55, 0.7, c.coat, false);
    KT.box(2.2, 1.0, 1.2, 0.1, coatM, 0, 1.55, 0, c.coat);
    const scarfM = cloth('knit', '#5a6a5a'); KT.box(1.7, 0.45, 1.3, 0.18, scarfM, 0, 3.95, 0, c.coat); KT.box(0.5, 1.4, 0.18, 0.08, scarfM, 0.5, 3.2, 0.72, c.coat);
    // bald crown with grey side tufts, huge moustache, droopy nose, flat cap
    const hm = KT.hairM('#cfcfd2'); for (const s of [-1, 1]) { const t = KT.box(0.3, 0.55, 0.9, 0.12, hm, s * 0.74, 0.95, -0.1, c.head); t.rotation.z = s * -0.25; KT.box(0.24, 0.3, 0.3, 0.1, hm, s * 0.82, 1.3, -0.2, c.head).rotation.z = s * -0.6; } KT.box(1.2, 0.4, 0.4, 0.15, hm, 0, 0.9, -0.62, c.head);
    for (const s of [-1, 1]) { const m = mk(new THREE.SphereGeometry(0.3, 14, 10), hm, s * 0.26, 0.42, 0.72, c.head, false); m.scale.set(1.3, 0.55, 0.6); m.rotation.z = s * 0.35; const e = mk(new THREE.SphereGeometry(0.16, 10, 8), hm, s * 0.6, 0.3, 0.66, c.head, false); e.scale.set(1.2, 0.6, 0.6); }
    for (const s of [-1, 1]) { const b = mk(new THREE.SphereGeometry(0.2, 12, 8), hm, s * 0.3, 1.02, 0.66, c.head, false); b.scale.set(1.5, 0.55, 0.6); b.rotation.z = s * -0.3; }
    mk(new THREE.SphereGeometry(0.17, 14, 10), PM({ color: '#e09a8a', roughness: 0.4, clearcoat: 0.3 }), 0, 0.6, 0.74, c.head, false).scale.set(1, 1.25, 1);
    c.cap = new THREE.Group(); c.head.add(c.cap); { const cm = cloth('plaid', '#4a4038', { c2: '#6a5a40' }); const top = mk(new THREE.SphereGeometry(0.85, 20, 12, 0, PI * 2, 0, PI / 2), cm, 0, 1.3, -0.02, c.cap); top.scale.set(1.0, 0.45, 1.0); const br = mk(new THREE.CylinderGeometry(0.55, 0.6, 0.08, 20, 1, false, -PI / 2, PI), cm, 0, 1.33, 0.62, c.cap); br.scale.set(1.1, 1, 0.8); }
    c.anims.push(() => {}); return c;
  })();
  const dressG = (o = {}) => { grum.coat.visible = !!o.coat; grum.cap.visible = !!o.cap; grum.tie.visible = !o.coat || !!o.open; };

  // ================================================================= THE HILL + GRUMBLE's HOUSE
  const HILL = [95, -205];
  { const hg = mk(new THREE.SphereGeometry(1, 48, 24), groundM, HILL[0], -8, HILL[1], W, false); hg.scale.set(62, 30, 46); hg.receiveShadow = true; }
  const HT = 21.2; // hilltop height (house base)
  const hillY = (x, z) => { const r = Math.hypot((x - HILL[0]) / 62, (z - HILL[1]) / 46); return r < 1 ? Math.sqrt(1 - r * r) * 30 - 8 : 0; };
  const ghouse = house(HILL[0] - 2, HILL[1] + 6, 0.12, 0, { w: 11, h: 10, wall: '#9a9ca0', beam: '#3a3a3a', roof: '#4a4e58', trim: '#5a5a60', door: '#3a3a40', seed: 99 });
  ghouse.position.y = HT; const gDark = SM('#2a3040', { emissive: '#ffb050', emissiveIntensity: 0.0, roughness: 0.2 });
  ghouse.traverse(o => { if (o.material === winM) o.material = gDark; });
  // crooked fence + dead tree on the hill
  { for (let k = 0; k < 14; k++) { const x = HILL[0] - 14 + k * 2, z = HILL[1] + 16; const p = box(0.35, 2.4, 0.35, PM({ map: planksT('#6a5a4a', 5) }), x, HT - 0.6 + Math.sin(k) * 0.3, z, W); p.rotation.z = Math.sin(k * 3.1) * 0.25; }
    const dt = new THREE.Group(); dt.position.set(HILL[0] + 13, HT - 1, HILL[1] + 8); W.add(dt); rod(V(0, 0, 0), V(0.5, 9, 0), 0.5, barkM, dt, 0.25); rod(V(0.3, 5, 0), V(3.6, 8.5, 0.4), 0.2, barkM, dt, 0.08); rod(V(0.4, 6.5, 0), V(-3, 9.4, -0.5), 0.18, barkM, dt, 0.06); rod(V(0.5, 8.5, 0), V(2, 11, 0.8), 0.12, barkM, dt, 0.05); }
  // a winding path up the hill
  { const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push(V(HILL[0] - 4 + Math.sin(u * 7) * 6, 0, HILL[1] + 52 - u * 46)); } pts.forEach((p, i) => { if (i % 2) return; const r = Math.hypot((p.x - HILL[0]) / 62, (p.z - HILL[1]) / 46); const y = r < 1 ? Math.sqrt(1 - r * r) * 30 - 8 : 0; const s = mk(new THREE.CircleGeometry(1.6, 12), PM({ color: '#c8d4e4', roughness: 0.9 }), p.x, Math.max(0.05, y + 0.05), p.z, W, false); s.rotation.x = -PI / 2; }); }

  // ================================================================= GRUMBLE's KITCHEN (gray, cold)
  const GK = [320, -140];
  const gk = new THREE.Group(); gk.position.set(GK[0], 0, GK[1]); W.add(gk);
  { const gwT = tex(512, 512, (g, w, h) => { g.fillStyle = '#8a9088'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 48) { g.fillStyle = 'rgba(60,70,60,0.25)'; g.fillRect(x, 0, 20, h); } const r = rand(41); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(200,200,190,0.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 20, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(40,40,40,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 3, 3); } }, [3, 1]);
    const gw = PM({ map: gwT, roughness: 0.95 }); const f = mk(new THREE.PlaneGeometry(24, 18), PM({ map: planksT('#6a6058', 81), roughness: 0.8 }), 0, 0.03, 0, gk, false); f.rotation.x = -PI / 2;
    const seg = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, 0.5, gw, (x0 + x1) / 2, (y0 + y1) / 2, -8, gk); seg(-12, -2, 0, 11); seg(-2, 4, 0, 4); seg(-2, 4, 9, 11); seg(4, 12, 0, 11); for (const s of [-1, 1]) box(0.5, 11, 16, gw, s * 12, 5.5, 0, gk);
    const ce = mk(new THREE.PlaneGeometry(24, 18), PM({ color: '#6a6a66', side: THREE.DoubleSide }), 0, 11, 0, gk); ce.rotation.x = PI / 2;
    const wdM = PM({ map: planksT('#5a4a3e', 83), roughness: 0.7 }); box(6.4, 0.4, 0.8, wdM, 1, 3.8, -7.8, gk); box(6.4, 0.3, 0.6, wdM, 1, 9.1, -7.8, gk); for (const x of [-2.15, 4.15, 1]) box(0.3, 5.2, 0.6, wdM, x, 6.5, -7.8, gk);
    // the window shows the festive town (bright, colourful, far away)
    const townPicT = tex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(1, '#5a6ab0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rand(9); for (let i = 0; i < 12; i++) { const x = i * 44 + r() * 10, hh = 40 + r() * 40; g.fillStyle = '#2a305a'; g.fillRect(x, h - hh, 38, hh); for (let k = 0; k < 6; k++) { g.fillStyle = ['#ffd040', '#ff5a5a', '#5ad8ff', '#a8ff6a'][(i + k) % 4]; g.beginPath(); g.arc(x + k * 7, h - hh - 2, 3, 0, 7); g.fill(); } g.fillStyle = '#ffc860'; g.fillRect(x + 8, h - hh + 12, 8, 9); g.fillRect(x + 22, h - hh + 12, 8, 9); } g.fillStyle = '#1e6a3a'; g.beginPath(); g.moveTo(256, 40); g.lineTo(300, 220); g.lineTo(212, 220); g.fill(); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(256, 40, 8, 0, 7); g.fill(); for (let i = 0; i < 30; i++) { g.fillStyle = ['#ffd040', '#ff5a5a', '#5ad8ff'][i % 3]; g.beginPath(); g.arc(230 + r() * 52, 70 + r() * 140, 3, 0, 7); g.fill(); } g.fillStyle = '#e8f0ff'; g.fillRect(0, h - 14, w, 14); });
    mk(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: townPicT, fog: false }), 1, 8, -30, gk, false);
    // table, chair, shelf with the spoon jar, NO STIRRING sign, bare bulb
    box(5, 0.22, 3.4, wdM, 0, 2.9, 0, gk); for (const a of [-2.2, 2.2]) for (const b of [-1.4, 1.4]) box(0.25, 2.9, 0.25, wdM, a, 1.45, b, gk);
    { const g = new THREE.Group(); g.position.set(0, 0, -2.7); gk.add(g); box(2, 0.3, 2, wdM, 0, 1.35, 0, g); box(2, 3.2, 0.3, wdM, 0, 2.9, -0.9, g); for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) box(0.22, 1.3, 0.22, wdM, a, 0.65, b, g); }
    box(5, 0.25, 1.2, wdM, -7, 6.0, -7.3, gk);
    const jarM = PM({ color: '#d8f0ff', roughness: 0.05, transmission: 0.8, thickness: 0.3, transparent: true, opacity: 0.6 }); mk(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 24, 1, true), jarM, -7, 6.85, -7.3, gk, false).material.side = THREE.DoubleSide;
    for (let k = 0; k < 5; k++) { const s = new THREE.Group(); s.position.set(-7 + (k - 2) * 0.15, 6.3, -7.3 + (k % 2) * 0.2); s.rotation.z = (k - 2) * 0.12; gk.add(s); mk(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 6), silverM, 0, 1.0, 0, s, false); mk(new THREE.SphereGeometry(0.16, 10, 6), silverM, 0, 2.0, 0, s, false).scale.set(1, 1.5, 0.4); }
    const webT = canvasTex(256, 256, (g) => { g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.6; for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128); g.stroke(); } for (let r = 12; r < 128; r += 14) { g.beginPath(); for (let k = 0; k <= 9; k++) { const a = k / 9 * PI * 2; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.stroke(); } });
    for (const [x, y, z, s, ry] of [[-6.4, 7.6, -7.0, 1.6, 0.3], [-7.6, 7.3, -6.9, 1.2, -0.4], [-9.5, 9.5, -7.6, 3, 0]]) { const w = mk(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: webT, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.8 }), x, y, z, gk, false); w.rotation.y = ry; w.castShadow = false; }
    const signT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a2a'; g.lineWidth = 14; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#b81a1a'; g.font = '900 92px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO', w / 2, 80); g.fillText('STIRRING', w / 2, 180); });
    const sg = mk(new THREE.BoxGeometry(4, 2, 0.15), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.7 }), -7, 8.8, -7.65, gk); sg.rotation.z = 0.05;
    const calT = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6a7a'; g.fillRect(0, 0, w, 60); g.fillStyle = '#fff'; g.font = '700 30px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('2014', w / 2, 42); g.strokeStyle = '#999'; for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) g.strokeRect(10 + k * 34, 74 + i * 38, 34, 38); });
    box(2.2, 2.8, 0.08, new THREE.MeshStandardMaterial({ map: calT }), 7, 7, -7.7, gk);
    rod(V(0, 11, 0), V(0, 8.6, 0), 0.03, ironM, gk); mk(new THREE.SphereGeometry(0.35, 12, 8), SM('#fff4d0', { emissive: '#ffe0a0', emissiveIntensity: 1.2 }), 0, 8.3, 0, gk, false); spr('#fff0c0', 2.2, gk, 0, 8.3, 0, 0.5);
    const gl = new THREE.PointLight('#d8e0e8', 2.0, 30, 1.2); gl.position.set(0, 8, 0); gk.add(gl); const gl2 = new THREE.PointLight('#b0c0e0', 1.0, 40, 1.0); gl2.position.set(2, 6, 10); gk.add(gl2); }

  // ================================================================= STIR STATIONS: soup (square), cement (building site), pool
  const SOUP = [-12, -8];
  const pot = new THREE.Group(); pot.position.set(SOUP[0], 0, SOUP[1]); W.add(pot);
  { const st = PM({ color: '#b8bcc4', metalness: 0.9, roughness: 0.25 }); mk(new THREE.CylinderGeometry(1.8, 1.6, 2.2, 32, 1, true), st, 0, 3.4, 0, pot).material.side = THREE.DoubleSide; mk(new THREE.CylinderGeometry(1.6, 1.6, 0.1, 32), st, 0, 2.3, 0, pot); for (const s of [-1, 1]) mk(new THREE.TorusGeometry(0.35, 0.08, 8, 16), st, s * 1.85, 4.1, 0, pot);
    const sp = mk(new THREE.CircleGeometry(1.75, 32), PM({ color: '#d8702a', roughness: 0.45, clearcoat: 0.2 }), 0, 4.2, 0, pot, false); sp.rotation.x = -PI / 2; for (let k = 0; k < 10; k++) mk(new THREE.SphereGeometry(0.18, 8, 6), PM({ color: ['#ff6a2a', '#7ac83a', '#ffe0a0'][k % 3] }), Math.cos(k * 2.4) * 1.1, 4.25, Math.sin(k * 2.4) * 1.1, pot, false);
    box(3.4, 2.3, 3.4, PM({ map: stoneT('#8a7a6a', 3, [2, 1]) }), 0, 1.15, 0, pot); pot.userData.fire = spr('#ff8030', 2.2, pot, 0, 1.6, 1.8, 0.8);
    const lad = new THREE.Group(); lad.position.set(0, 4.2, 0); pot.add(lad); const la = new THREE.Group(); lad.add(la); la.position.set(0.6, 0, 0); la.rotation.z = -0.35; mk(new THREE.CylinderGeometry(0.09, 0.09, 4.2, 8), PM({ map: planksT('#a8784a', 3) }), 0, 1.4, 0, la); const lb = mk(new THREE.SphereGeometry(0.45, 12, 8), st, 0, -0.6, 0, la); lb.scale.set(1, 0.5, 1); pot.userData.lad = lad; pot.userData.la = la; }
  const CEM = [-46, -104];
  const mixer = new THREE.Group(); mixer.position.set(CEM[0], 0, CEM[1]); mixer.rotation.y = 0.5; W.add(mixer);
  { const or = PM({ color: '#ff7a1a', roughness: 0.4, clearcoat: 0.6 }); const fr = PM({ color: '#3a4a6a', metalness: 0.5, roughness: 0.4 }); box(4.8, 0.5, 2.6, fr, 0, 1.6, 0, mixer); for (const s of [-1, 1]) { mk(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 20), PM({ color: '#1a1a1a', roughness: 0.8 }), s * 1.6, 0.8, 1.4, mixer).rotation.x = PI / 2; mk(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 20), PM({ color: '#1a1a1a', roughness: 0.8 }), s * 1.6, 0.8, -1.4, mixer).rotation.x = PI / 2; } box(0.4, 3.4, 0.4, fr, -1.6, 3.3, 0, mixer);
    const drum = new THREE.Group(); drum.position.set(0.3, 4.2, 0); drum.rotation.z = 0.7; mixer.add(drum); const dT = tex(256, 128, (g, w, h) => { g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { g.save(); g.translate(i * 32, 0); g.transform(1, 0, 0.6, 1, 0, 0); g.fillRect(0, 0, 12, h); g.restore(); } });
    mk(new THREE.CylinderGeometry(1.1, 2.0, 2.4, 28), PM({ map: dT, roughness: 0.4, clearcoat: 0.6 }), 0, 0.6, 0, drum); mk(new THREE.CylinderGeometry(2.0, 1.6, 1.4, 28), or, 0, -1.3, 0, drum); mk(new THREE.TorusGeometry(1.1, 0.12, 8, 24), or, 0, 1.8, 0, drum).rotation.x = PI / 2; const cmt = mk(new THREE.CircleGeometry(1.0, 20), PM({ color: '#9a9a98', roughness: 0.6 }), 0, 1.75, 0, drum, false); cmt.rotation.x = -PI / 2; mixer.userData.drum = drum;
    // scaffolding with string lights, brick piles, half wall
    const sc = new THREE.Group(); sc.position.set(-4, 0, -9); sc.rotation.y = -0.5; mixer.add(sc); const pipeM = PM({ color: '#b8bcc4', metalness: 0.8, roughness: 0.3 }); for (const x of [-6, 0, 6]) for (const z of [0, 3]) rod(V(x, 0, z), V(x, 12, z), 0.12, pipeM, sc); for (const y of [4, 8, 12]) { rod(V(-6, y, 0), V(6, y, 0), 0.1, pipeM, sc); rod(V(-6, y, 3), V(6, y, 3), 0.1, pipeM, sc); box(12, 0.25, 3, PM({ map: planksT('#c8a060', 4) }), 0, y, 1.5, sc); }
    box(14, 6, 1.2, PM({ map: stoneT('#c86a4a', 21, [4, 2]), roughness: 0.85 }), 0, 3, -1.2, sc);
    mixer.userData.lights = []; for (let k = 0; k < 24; k++) { const x = -6 + k * 0.5; const b = mk(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: ['#ffd27a', '#ff6a5a', '#7ad8ff', '#a8ff7a'][k % 4], emissive: ['#ffd27a', '#ff6a5a', '#7ad8ff', '#a8ff7a'][k % 4], emissiveIntensity: 0 }), x, 12.6 - Math.sin(k / 23 * PI) * 1.2, 3.2, sc, false); mixer.userData.lights.push(b); }
    for (let k = 0; k < 3; k++) { const bp = new THREE.Group(); bp.position.set(5 + k * 2.6, 0, 3 - k); mixer.add(bp); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) box(0.9, 0.45, 0.45, PM({ color: shade('#c85a3a', (x + y + k) % 3 * 0.04 - 0.04), roughness: 0.85 }), (x - 1) * 0.95, 0.23 + y * 0.47, 0, bp); } }
  const POOL = [44, -110];
  const pool = new THREE.Group(); pool.position.set(POOL[0], 0, POOL[1]); W.add(pool);
  { const tileT = tex(256, 256, (g, w, h) => { g.fillStyle = '#f4fbff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ac8e0'; g.lineWidth = 3; for (let i = 0; i < w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, [6, 3]);
    const tm = PM({ map: tileT, roughness: 0.3, clearcoat: 0.6 }); box(22, 0.6, 2, tm, 0, 0.3, -7, pool); box(22, 0.6, 2, tm, 0, 0.3, 7, pool); for (const s of [-1, 1]) box(2, 0.6, 16, tm, s * 10, 0.3, 0, pool);
    const water = mk(new THREE.PlaneGeometry(18, 12), PM({ color: '#38c0e8', roughness: 0.06, clearcoat: 1, transmission: 0.2, transparent: true, opacity: 0.92 }), 0, 0.35, 0, pool, false); water.rotation.x = -PI / 2; pool.userData.water = water;
    const bot = mk(new THREE.PlaneGeometry(18, 12), PM({ map: tileT, color: '#a8e0f8', roughness: 0.4 }), 0, -2.2, 0, pool, false); bot.rotation.x = -PI / 2; for (const s of [-1, 1]) { box(18, 2.6, 0.2, PM({ map: tileT, color: '#c8ecff' }), 0, -0.9, s * 6, pool, false); box(0.2, 2.6, 12, PM({ map: tileT, color: '#c8ecff' }), s * 9, -0.9, 0, pool, false); }
    const ring = mk(new THREE.TorusGeometry(0.9, 0.3, 12, 24), PM({ map: tex(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8302a'; g.fillRect(i * 16, 0, 16, h); } }), roughness: 0.4, clearcoat: 0.6 }), 5, 0.5, 2, pool, false); ring.rotation.x = PI / 2;
    const ch = new THREE.Group(); ch.position.set(-8, 0, -8.6); pool.add(ch); for (const s of [-1, 1]) rod(V(s * 1, 0, 0), V(s * 0.8, 6, 0), 0.12, PM({ color: '#ffffff' }), ch); box(2.2, 0.25, 1.6, PM({ color: '#e8302a' }), 0, 6, 0, ch); box(2.2, 1.6, 0.2, PM({ color: '#e8302a' }), 0, 6.9, -0.7, ch);
    const signP = mk(new THREE.BoxGeometry(6, 1.4, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(400, 96, (g, w, h) => { g.fillStyle = '#1a6ab8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 56px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOWN POOL', w / 2, h / 2 + 3); }) }), 3, 4.5, -9.2, pool); void signP; for (const x of [0.4, 5.6]) box(0.25, 4, 0.25, ironM, x, 2, -9.2, pool);
    pool.userData.steam = []; for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0.3 })); pool.add(s); pool.userData.steam.push(s); }
    // the giant wooden stirring paddle
    const pd = new THREE.Group(); pool.add(pd); pool.userData.pd = pd; mk(new THREE.CylinderGeometry(0.14, 0.14, 7, 8), PM({ map: planksT('#b07a40', 5) }), 0, 2, 0, pd); box(1.4, 2.0, 0.2, PM({ map: planksT('#b07a40', 6) }), 0, -1.8, 0, pd); }
  // hard hats for the builders, swim caps for the pool
  const hardHat = (col) => { const g = new THREE.Group(); const m = PM({ color: col, roughness: 0.3, clearcoat: 0.8 }); const d = mk(new THREE.SphereGeometry(0.88, 20, 12, 0, PI * 2, 0, PI / 2), m, 0, 1.28, 0, g); d.scale.set(1, 0.7, 1); mk(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 24), m, 0, 1.3, 0.1, g); return g; };
  const hats = [hardHat('#ffd020'), hardHat('#ffd020')];
  const swimCap = () => { const g = new THREE.Group(); const d = mk(new THREE.SphereGeometry(0.86, 20, 12, 0, PI * 2, 0, PI / 2), PM({ color: '#ff5a9a', roughness: 0.25, clearcoat: 1 }), 0, 1.22, -0.05, g); d.scale.set(1, 0.72, 1); return g; };
  const caps = [swimCap(), swimCap()];

  // ================================================================= FIREWORKS (the ending)
  const FW = []; for (let b = 0; b < 7; b++) { const col = ['#ffd040', '#ff5a7a', '#5ad8ff', '#a8ff6a', '#ffffff', '#c87aff', '#ff9a3a'][b]; const sp = []; for (let i = 0; i < 26; i++) { const s = spr(col, 2, W, 0, -50, 0, 1); s.visible = false; sp.push(s); } FW.push(sp); }
  const fireworks = (t, cx, cz, amt = 1) => FW.forEach((sp, b) => { const T0 = b * 0.37, q = ((t - T0) % 2.6) / 2.6; const ox = cx + Math.sin(b * 2.3) * 60, oy = 55 + (b % 3) * 14, oz = cz - 60 + Math.cos(b * 1.7) * 30; sp.forEach((s, i) => { if (t < T0 || amt <= 0) { s.visible = false; return; } const a = i / 26 * PI * 2, e = (i % 2 ? 0.4 : -0.3); const r = easeOut(Math.min(1, q * 1.6)) * 16; s.visible = true; s.position.set(ox + Math.cos(a) * Math.cos(e) * r, oy + Math.sin(e) * r - q * q * 8, oz + Math.sin(a) * Math.cos(e) * r); s.scale.setScalar(3 * (1 - q) + 0.6); s.material.opacity = amt * (1 - q); }); });

  // ================================================================= per frame
  const OTHERS = [grum];
  function world(t, o = {}) {
    camera.near = 0.1; camera.far = 3000;
    const lt = o.lights ?? 1;
    bulbs.forEach((b, i) => { b.material.emissiveIntensity = lt * (1.6 + Math.sin(t * 4 + i) * 0.9); }); starM.emissiveIntensity = 0.2 + lt * 1.6; starGlow.visible = lt > 0.5; treeL.intensity = lt * 1.2;
    winM.emissiveIntensity = 0.1 + lt * 0.45; lampSpr.forEach(s => (s.visible = lt > 0.5));
    smoke.forEach(([s, k, i]) => { const q = (t * 0.3 + k / 4 + i * 0.13) % 1; s.position.set(Math.sin(q * 3 + i) * 0.8 + q * 2, 3 + q * 9, 0); s.scale.setScalar(1.2 + q * 4); s.material.opacity = 0.25 * (1 - q); });
    clockHands[0].rotation.z = -t * 0.05; clockHands[1].rotation.z = -t * 0.004 - 2;
    gDark.emissiveIntensity = o.hillLit ? 0.9 : 0.0; gDark.color.set(o.hillLit ? '#ffe8b0' : '#2a3040');
    NOTES.forEach(s => (s.visible = false)); noteUse = 0; SPK.forEach(s => (s.visible = false)); spkUse = 0; FW.forEach(sp => sp.forEach(s => (s.visible = false)));
    [narMug, gMug, ...famMugs].forEach(m => { m.visible = false; m.rotation.set(0, 0, 0); m.scale.setScalar(m === narMug || m === gMug ? 1 : 0.62); stir(m, t, 0); });
    C3.all.forEach(c => (c.root.visible = false)); OTHERS.forEach(c => (c.root.visible = false)); hats.forEach(h => { h.parent && h.parent.remove(h); }); caps.forEach(h => { h.parent && h.parent.remove(h); });
    doorHinge.rotation.y = 0; doorCold.intensity = 0; room.userData.fire.forEach((s, i) => { s.scale.setScalar(1.4 + Math.sin(t * 11 + i * 2) * 0.35); s.position.y = 1.3 + Math.abs(Math.sin(t * 7 + i)) * 0.3; }); room.userData.fireL.intensity = 2.0 + Math.sin(t * 13) * 0.4;
    room.userData.bulbs.forEach((b, i) => { b.material.emissiveIntensity = 1.5 + Math.sin(t * 3 + i) * 0.8; });
    pot.userData.lad.rotation.y = 0.6; pot.userData.la.position.y = 0; mixer.userData.drum.rotation.y = 0; mixer.userData.lights.forEach(b => (b.material.emissiveIntensity = 0));
    pool.userData.steam.forEach((s, k) => { const q = (t * 0.25 + k / 14) % 1; s.position.set(Math.sin(k * 2.1) * 7, 0.5 + q * 5, Math.cos(k * 1.3) * 4.5); s.scale.setScalar(2 + q * 4); s.material.opacity = 0.28 * Math.sin(q * PI); }); pool.userData.pd.visible = false;
    dressG({ coat: true, cap: true }); turkeyG.visible = !o.noTurkey;
  }
  const P = (c, o) => { pose(c, o); c.root.visible = true; };
  const rp = (x, z, y = 0) => at(RM[0] + TB[0] + x, y, RM[1] + TB[1] + z); // room table coords -> world
  const rl = (x, y, z) => [RM[0] + TB[0] + x, y, RM[1] + TB[1] + z]; // room table coords -> local (for lin)
  const kp = (x, z, y = 0) => at(GK[0] + x, y, GK[1] + z); const kl = (x, y, z) => [GK[0] + x, y, GK[1] + z];
  const seat = (c, k, t, o = {}) => { const s = SEATS[k]; P(c, { pos: rp(s[0], s[1]), rot: s[2], t, sit: true, ...o }); };
  const FAM = [[mayor, 'mayor'], [nana, 'nana'], [lulu, 'lulu'], [fig, 'fig']];
  const family = (t, expr = 'smile', o = {}) => FAM.forEach(([c, k], i) => { seat(c, k, t); if (o.look) { c.head.rotation.y = o.look[i] ?? 0; } if (o.cheer && t % 1 < 2) { c.armL.rotation.z = -2.4 - Math.abs(Math.sin(t * 6 + i)) * 0.4; c.armR.rotation.z = 2.4 + Math.abs(Math.sin(t * 6 + i)) * 0.4; } LV(c, t + i, typeof expr === 'function' ? expr(i) : expr); });
  const mugIn = (mg, c, arm = 'armR', off = [0, -2.05, 0.45]) => { hold(c, mg, off, arm); mg.rotation.y = c.root.rotation.y; };
  const tbl = (mg, x, z) => { mg.visible = true; mg.position.set(RM[0] + TB[0] + x, 3.13, RM[1] + TB[1] + z); };
  const cap = (txt, y = 0.17, s = 0.8, col = '#ffffff', rot = 0) => pop(txt, 0.5, y, rot, s, col);
  const shR = (light, span, o) => { const sh = sht(light, [RM[0], 0, RM[1]], span, { noSnow: true, fogR: [200, 900], ...o }); if (o.door) { const s1 = sh.set; sh.set = function (lt, u, t) { s1.call(this, lt, u, t); doorSnow(t); }; } return sh; };
  const shK = (light, span, o) => sht(light, [GK[0], 0, GK[1]], span, { noSnow: true, fogR: [200, 900], ...o });

  // ================================================================= NEW YEAR'S EVE extras
  house(44, -128, 0, 3, { sign: 'MAYOR', awning: '#c8a040', w: 18, h: 11, d: 10 });
  const R2 = (v) => v;
  // running townsfolk (blocky, carrying suitcases / lamps / pillows)
  const RUN = new THREE.Group(); W.add(RUN);
  const rg = { body: rb(1.5, 1.6, 0.9, 0.2, 2), head: rb(1.0, 1.0, 1.0, 0.25, 2), leg: new THREE.BoxGeometry(0.62, 1.4, 0.7), arm: new THREE.BoxGeometry(0.5, 1.4, 0.55), bag: rb(1.2, 0.9, 0.5, 0.12, 2) };
  const skinM = PM({ color: '#ffd23f', roughness: 0.5 }); const shirtMs = ['#e2443a', '#3a7ad8', '#2a8a4a', '#8a4ab8', '#ff8a2a', '#2ab8b0', '#d84a8a', '#f4f4f4'].map(c => PM({ color: c, roughness: 0.7, sheen: 0.4 })); const pantM = PM({ color: '#2a3a5a', roughness: 0.8 }); const bagMs = ['#8a5a2a', '#3a3a4a', '#c83a3a', '#e8c040'].map(c => PM({ color: c, roughness: 0.5, clearcoat: 0.4 }));
  const runners = []; { const r = rand(303); for (let i = 0; i < 110; i++) { const g = new THREE.Group(); RUN.add(g); const sm = shirtMs[Math.floor(r() * 8)]; const bd = new THREE.Group(); g.add(bd); mk(rg.body, sm, 0, 2.3, 0, bd); mk(rg.head, skinM, 0, 3.65, 0, bd); const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.38, 1.5, 0); g.add(l); mk(rg.leg, pantM, 0, -0.7, 0, l); return l; }); const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 1.0, 3.0, 0); bd.add(a); mk(rg.arm, sm, 0, -0.6, 0, a); return a; }); if (r() < 0.6) mk(rg.bag, bagMs[i % 4], 1.3, 1.5, 0, bd); if (r() < 0.3) { const h = mk(new THREE.ConeGeometry(0.55, 1.0, 12), PM({ color: ['#ffd040', '#ff5a9a', '#5ad8ff'][i % 3], roughness: 0.5 }), 0, 4.6, 0, bd); h.rotation.z = 0.2; } const a = r() * PI * 2, rr = 6 + r() * 60; g.userData = { x0: Math.cos(a) * rr, z0: -34 + Math.sin(a) * rr * 0.8, dir: r() * PI * 2, sp: 9 + r() * 6, ph: r() * 6, legs, arms, bd, turn: (r() - 0.5) * 0.6 }; runners.push(g); } }
  const runAll = (t, t0, amt = 1, frozen = false) => { RUN.visible = true; runners.forEach((g) => { const u = g.userData; const d = frozen ? 0 : Math.max(0, t - t0) * amt; const dir = u.dir + u.turn * d * 0.3; const dist = u.sp * d; g.position.set(u.x0 + Math.sin(dir) * dist * 0.5 + Math.sin(u.dir) * dist * 0.5, 0.05, u.z0 + Math.cos(dir) * dist * 0.5 + Math.cos(u.dir) * dist * 0.5); g.rotation.y = dir; const s = frozen ? 0 : Math.sin(t * 14 + u.ph) * amt; u.legs[0].rotation.x = s * 0.9; u.legs[1].rotation.x = -s * 0.9; u.arms[0].rotation.x = -s * 1.1; u.arms[1].rotation.x = s * 1.1; u.bd.rotation.x = 0.25 * amt * (frozen ? 0 : 1); g.position.y = 0.05 + (frozen ? 0 : Math.abs(Math.sin(t * 14 + u.ph)) * 0.3 * amt); }); };
  // the dog house + the dog (front of the quay house at x=-13)
  const DH = [-13, 12];
  const dogH = new THREE.Group(); dogH.position.set(DH[0], 0, DH[1]); W.add(dogH); dogH.scale.setScalar(1.5);
  { const wood = PM({ map: planksT('#c84a3a', 71), roughness: 0.75 }); const roofM = PM({ map: shingles('#3a4a6a'), roughness: 0.55 });
    const back = mk(rb(6, 4.6, 5, 0.15, 2), wood, 0, 2.3, 0, dogH); void back; for (const s of [-1, 1]) { const r = mk(new THREE.BoxGeometry(6.8, 0.35, 3.9), roofM, s * 1.6, 5.6, 0, dogH); r.rotation.z = -s * 0.75; r.rotation.y = PI / 2; r.rotation.set(0, 0, 0); r.position.set(0, 5.5, 0); r.rotation.x = 0; }
    { const roof = new THREE.Group(); roof.position.set(0, 4.6, 0); dogH.add(roof); for (const s of [-1, 1]) { const r = mk(new THREE.BoxGeometry(3.9, 0.35, 5.8), roofM, s * 1.45, 1.2, 0, roof); r.rotation.z = -s * 0.72; } const sn = mk(rb(1.0, 0.4, 5.9, 0.15, 2), snowRoofM, 0, 2.55, 0, roof); void sn; }
    dogH.children[1].visible = false; dogH.children[2].visible = false;
    const hole = mk(new THREE.CircleGeometry(1.4, 28, 0, PI), new THREE.MeshStandardMaterial({ color: '#0a0606', roughness: 1 }), 0, 1.4, 2.52, dogH, false); void hole; box(2.8, 1.4, 0.02, new THREE.MeshStandardMaterial({ color: '#0a0606' }), 0, 0.7, 2.52, dogH, false);
    const pl = mk(new THREE.BoxGeometry(2.6, 0.7, 0.12), new THREE.MeshStandardMaterial({ map: canvasTex(256, 70, (g, w, h) => { g.fillStyle = '#f4e6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a2a1a'; g.font = '800 46px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRUNO', w / 2, h / 2 + 2); }) }), 0, 3.6, 2.56, dogH); void pl;
    { const dl = new THREE.PointLight('#ffd8a0', 1.6, 9, 1.5); dl.position.set(0, 2.6, 3.4); dogH.add(dl); } const bowl = mk(new THREE.CylinderGeometry(0.6, 0.45, 0.4, 20), PM({ color: '#e2443a', roughness: 0.3, clearcoat: 1 }), 3.6, 0.2, 2.6, dogH); void bowl; }
  const dog = new THREE.Group(); W.add(dog);
  { const fur = PM({ color: '#a8703a', roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#ffd8a0') }), dark = PM({ color: '#4a2a14', roughness: 0.9 }), blk = PM({ color: '#141414', roughness: 0.2, clearcoat: 1 });
    mk(rb(1.8, 1.6, 3.0, 0.5, 3), fur, 0, 2.0, 0, dog); const hg = new THREE.Group(); hg.position.set(0, 3.3, 1.5); dog.add(hg); dog.userData.head = hg; mk(rb(1.7, 1.5, 1.5, 0.55, 3), fur, 0, 0, 0, hg); mk(rb(0.95, 0.75, 0.8, 0.25, 2), PM({ color: '#e8c89a', roughness: 0.9 }), 0, -0.3, 0.9, hg); mk(new THREE.SphereGeometry(0.22, 12, 8), blk, 0, -0.05, 1.32, hg);
    const brows = []; for (const s of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.2, 12, 10), blk, s * 0.42, 0.25, 0.74, hg); mk(new THREE.SphereGeometry(0.06, 8, 6), PM({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.6 }), 0.06, 0.06, 0.17, e); const b = box(0.5, 0.12, 0.1, dark, s * 0.42, 0.55, 0.78, hg); brows.push(b); const ear = mk(rb(0.45, 1.0, 0.2, 0.12, 2), dark, s * 0.9, 0.0, -0.1, hg); ear.rotation.z = s * 0.3; } dog.userData.brows = brows;
    const tongue = mk(rb(0.35, 0.12, 0.5, 0.06, 2), PM({ color: '#ff6a8a', roughness: 0.4 }), 0, -0.68, 1.15, hg); dog.userData.tongue = tongue;
    for (const [x, z] of [[-0.55, 0.95], [0.55, 0.95], [-0.55, -0.95], [0.55, -0.95]]) mk(rb(0.5, 1.3, 0.5, 0.15, 2), fur, x, 0.65, z, dog); const tl = mk(rb(0.25, 1.0, 0.25, 0.1, 2), dark, 0, 2.6, -1.6, dog); tl.rotation.x = -0.7; dog.userData.tail = tl;
    const col = mk(new THREE.TorusGeometry(0.62, 0.12, 8, 20), PM({ color: '#e2443a', roughness: 0.4 }), 0, -0.5, 0.15, hg); col.rotation.x = PI / 2; }
  const dogAngry = (on) => dog.userData.brows.forEach((b, i) => { b.rotation.z = on ? (i ? 0.45 : -0.45) : 0; b.position.y = on ? 0.45 : 0.55; });
  // pip's little bedroom (the mayor is in it now)
  const BR = [320, 140];
  const bed = new THREE.Group(); bed.position.set(BR[0], 0, BR[1]); W.add(bed);
  { const wallT = tex(256, 256, (g, w, h) => { g.fillStyle = '#7ab8e8'; g.fillRect(0, 0, w, h); const r = rand(9); for (let i = 0; i < 40; i++) { g.fillStyle = ['#ffffff', '#ffe07a'][i % 2]; const x = r() * w, y = r() * h, s = 4 + r() * 5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }, [3, 2]);
    const wm = PM({ map: wallT, roughness: 0.9 }); box(24, 14, 0.4, wm, 0, 7, -8, bed); box(0.4, 14, 18, wm, -12, 7, 1, bed); box(0.4, 14, 18, wm, 12, 7, 1, bed);
    box(24, 0.4, 18, PM({ map: planksT('#c89a68', 81), roughness: 0.7 }), 0, -0.2, 1, bed); box(24, 0.4, 18, PM({ color: '#f4f4f8', roughness: 0.9 }), 0, 14, 1, bed);
    const rug = mk(new THREE.CircleGeometry(4, 40), PM({ color: '#e2443a', roughness: 1, sheen: 1 }), 2, 0.02, 2, bed); rug.rotation.x = -PI / 2;
    // the tiny kid bed (rocket blanket)
    const kb = new THREE.Group(); kb.position.set(-4, 0, -3.2); bed.add(kb); bed.userData.kb = kb; const frame = PM({ color: '#3a7ad8', roughness: 0.4, clearcoat: 0.6 }); box(4.2, 1.2, 7.4, frame, 0, 0.9, 0, kb); box(4.4, 3.4, 0.4, frame, 0, 1.7, -3.7, kb); box(4.4, 2.2, 0.4, frame, 0, 1.1, 3.7, kb);
    const blT = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffd040'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 40 + (i % 2) * 120 + (i % 3) * 20, y = 40 + Math.floor(i / 2) * 80; g.fillStyle = '#e2443a'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x + 12, y); g.lineTo(x + 12, y + 22); g.lineTo(x - 12, y + 22); g.lineTo(x - 12, y); g.fill(); g.fillStyle = '#3a7ad8'; g.beginPath(); g.arc(x, y + 4, 6, 0, 7); g.fill(); g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(x - 8, y + 22); g.lineTo(x, y + 38); g.lineTo(x + 8, y + 22); g.fill(); } });
    mk(rb(4.0, 0.9, 7.0, 0.3, 2), PM({ color: '#ffffff', roughness: 0.9 }), 0, 1.8, 0, kb); const blanket = mk(rb(4.3, 0.5, 4.6, 0.22, 2), PM({ map: blT, roughness: 0.95, sheen: 0.6 }), 0, 2.4, 1.0, kb); kb.userData.blanket = blanket; mk(rb(2.6, 0.7, 1.4, 0.3, 2), PM({ color: '#f4f4ff', roughness: 0.95 }), 0, 2.5, -2.8, kb);
    // posters, nightlight, toy box, window with fireworks
    const poster = (txt, bg, x, y, z, ry) => { const m = mk(new THREE.PlaneGeometry(3, 4), new THREE.MeshStandardMaterial({ map: canvasTex(192, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '800 40px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText(txt, w / 2, 220); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(w / 2, 100, 56, 0, 7); g.fill(); g.fillStyle = '#e2443a'; g.beginPath(); g.arc(w / 2 + 20, 86, 18, 0, 7); g.fill(); }) }), x, y, z, bed, false); m.rotation.y = ry; };
    poster('SPACE', '#1a2a6a', -7.5, 8, -7.75, 0); poster('DINO', '#2a8a4a', 4, 8.5, -7.75, 0); poster('ROBOTS', '#8a3ab8', -11.75, 8, -1, PI / 2);
    const nl = mk(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: '#ffe07a', emissive: '#ffd040', emissiveIntensity: 2 }), 1.5, 2.2, -7.4, bed, false); void nl; spr('#ffd27a', 3, bed, 1.5, 2.2, -7.2, 0.6);
    box(3, 2, 2, PM({ color: '#e2443a', roughness: 0.4, clearcoat: 0.6 }), 6.5, 1, -6.4, bed); for (let k = 0; k < 4; k++) mk(new THREE.SphereGeometry(0.4, 12, 10), PM({ color: ['#3a7ad8', '#ffd040', '#2a8a4a', '#ff5a9a'][k], roughness: 0.3, clearcoat: 1 }), 5.6 + k * 0.6, 2.3, -6.3 + (k % 2) * 0.4, bed);
    const winM = new THREE.MeshStandardMaterial({ color: '#0a1440', emissive: '#1a2a6a', emissiveIntensity: 0.8 }); box(5, 5, 0.1, winM, 11.75, 8, 0, bed).rotation.y = PI / 2; box(0.3, 5.4, 0.3, PM({ color: '#ffffff' }), 11.7, 8, 0, bed); box(0.3, 0.3, 5.4, PM({ color: '#ffffff' }), 11.7, 8, 0, bed);
    const l1 = new THREE.PointLight('#ffd8a0', 2.2, 40, 1.2); l1.position.set(0, 11, 2); bed.add(l1); const l2 = new THREE.PointLight('#9ab8ff', 1.2, 30, 1.0); l2.position.set(8, 7, 0); bed.add(l2); }
  const BW = (x, z, y = 0) => at(BR[0] + x, y, BR[1] + z); const BL = (x, y, z) => [BR[0] + x, y, BR[1] + z];
  const shBR = (light, span, o) => sht(light, [BR[0], 0, BR[1]], span, { noSnow: true, fogR: [200, 900], ...o });
  // pip's sunglasses (last year at the pool) + party hats
  const shades = new THREE.Group(); pip.head.add(shades); shades.position.set(0, 0.25, 0.62); { const m = PM({ color: '#141414', roughness: 0.1, clearcoat: 1 }); for (const s of [-1, 1]) box(0.62, 0.38, 0.08, m, s * 0.38, 0, 0, shades); box(1.5, 0.08, 0.08, m, 0, 0.12, 0, shades); }
  const partyHat = (col) => { const g = new THREE.Group(); const c = mk(new THREE.ConeGeometry(0.5, 1.4, 16), PM({ map: tex(64, 64, (g2, w, h) => { g2.fillStyle = col; g2.fillRect(0, 0, w, h); g2.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g2.beginPath(); g2.arc((i * 23) % w, (i * 37) % h, 5, 0, 7); g2.fill(); } }), roughness: 0.5 }), 0, 2.15, 0, g); void c; mk(new THREE.SphereGeometry(0.2, 10, 8), PM({ color: '#ffd040' }), 0, 2.9, 0, g); return g; };
  const pipParty = partyHat('#3a7ad8'); pip.head.add(pipParty);
  const teaCup = new THREE.Group(); W.add(teaCup); mk(new THREE.CylinderGeometry(0.32, 0.25, 0.42, 16), PM({ color: '#ffffff', roughness: 0.25, clearcoat: 1 }), 0, 0, 0, teaCup); mk(new THREE.TorusGeometry(0.15, 0.05, 8, 12), PM({ color: '#ffffff' }), 0.33, 0, 0, teaCup);
  const nanaSign = new THREE.Group(); W.add(nanaSign);
  const NH = [-39, 2]; // nana's house = a quay house (front at z +4)
  { const m = mk(new THREE.BoxGeometry(4.6, 1.4, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(320, 96, (g, w, h) => { g.fillStyle = '#5a2a1a'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 14); g.fill(); g.fillStyle = '#ffe07a'; g.font = '800 40px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NANA · SINCE 1966', w / 2, h / 2 + 2); }) }), NH[0] + 3.2, 3.4, NH[1] + 5.5, nanaSign); void m; rod(V(NH[0] + 3.2, 0, NH[1] + 5.4), V(NH[0] + 3.2, 2.7, NH[1] + 5.4), 0.1, PM({ color: '#5a2a1a' }), nanaSign); }
  const rocker = new THREE.Group(); W.add(rocker); { const wd = PM({ map: planksT('#8a5a2a', 91), roughness: 0.6, clearcoat: 0.3 }); box(3.0, 0.4, 3.0, wd, 0, 2.0, 0, rocker); box(3.0, 4.0, 0.35, wd, 0, 4.0, -1.4, rocker); for (const s of [-1, 1]) { const r = mk(new THREE.TorusGeometry(3.0, 0.15, 6, 24, 0.9), wd, s * 1.3, 3.0, 0, rocker); r.rotation.y = PI / 2; r.rotation.z = -PI / 2 - 0.45; box(0.25, 1.6, 0.25, wd, s * 1.3, 1.1, 0.9, rocker); box(0.25, 1.6, 0.25, wd, s * 1.3, 1.1, -0.9, rocker); box(0.3, 0.3, 2.6, wd, s * 1.4, 3.1, 0, rocker); } mk(rb(2.6, 0.5, 2.6, 0.2, 2), C3.cloth('knit', '#c83a5a'), 0, 2.4, 0, rocker); }
  const PROPS = [dog, teaCup, rocker];
  const R0 = (t, o = {}) => { world(t, { lights: o.lights ?? 1, noTurkey: true }); PROPS.forEach(p => { p.visible = false; p.rotation.set(0, 0, 0); }); RUN.visible = false; shades.visible = false; pip.root.scale.setScalar(1); mayor.root.scale.setScalar(1); pipParty.visible = !!o.hat; dogAngry(false); tableG.visible = !o.noTable; clockHands[0].rotation.z = o.clock ?? 0.35; clockHands[1].rotation.z = 0.02; };
  const dogAt = (t, x, z, rot = 0, o = {}) => { dog.visible = true; dog.position.set(x, 0.05, z); dog.rotation.y = rot; dog.userData.tail.rotation.z = Math.sin(t * (o.wag ?? 0)) * 0.6; dog.userData.head.rotation.x = o.nod ?? 0; dog.userData.tongue.visible = !!o.tongue; dogAngry(!!o.angry); };
  const inDogHouse = (t) => { P(pip, { pos: gp(DH[0], DH[1] + 3.3, -1.95), rot: 0.1, t, sit: true }); pip.root.scale.setScalar(0.75); };
  const dropT = canvasTex(64, 96, (g) => { g.fillStyle = '#8fd8ff'; g.strokeStyle = '#2a7fb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 6); g.quadraticCurveTo(60, 60, 32, 90); g.quadraticCurveTo(4, 60, 32, 6); g.fill(); g.stroke(); });
  const tears = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false })); s.scale.set(0.5, 0.75, 1); scene.add(s); return s; });
  // ================================================================= DYNAMIC camera helpers (punch-in zoom, whip pan, impact shake)
  C3.all.forEach(c => (c.root.rotation.order = 'YXZ'));
  const punch = (cam, f = 0.22, k = 5) => (u) => { const r = cam(u); r.fov = r.fov * (1 + f * Math.pow(Math.max(0, 1 - u * k), 2)); return r; };
  const whip = (cam, dx = 5, k = 6) => (u) => { const r = cam(u); const e = Math.pow(Math.max(0, 1 - u * k), 2); r.l = [r.l[0] + dx * e, r.l[1], r.l[2] + dx * 0.4 * e]; return r; };
  const shk = (cam, amt = 0.35, at = 0, dur = 0.35) => (u) => { const r = cam(u); const q = u - at; if (q >= 0 && q < dur) { const k = 1 - q / dur; r.p = [r.p[0] + Math.sin(u * 211) * amt * k, r.p[1] + Math.sin(u * 173) * amt * k, r.p[2] + Math.cos(u * 157) * amt * k]; } return r; };
  const dyn = (cam, o = {}) => shk(whip(punch(cam, o.punch ?? 0.2), o.whip ?? 0), o.shake ?? 0, o.at ?? 0);
  const cry = (c, t, n = 4, sz = 1) => { const e = hd(c); const yaw = c.root.rotation.y; for (let i = 0; i < n; i++) { const s = tears[i]; const q = (t * 1.3 + i / n) % 1; const sd = i % 2 ? 1 : -1; s.visible = true; s.position.set(e.x + Math.cos(yaw) * sd * (0.45 + q * 0.4) * sz + Math.sin(yaw) * 0.85, e.y - 0.6 - q * 1.6, e.z - Math.sin(yaw) * sd * (0.45 + q * 0.4) * sz + Math.cos(yaw) * 0.85); s.material.opacity = 1 - q; s.scale.set(0.35, 0.52, 1); } };
  const noTears = () => tears.forEach(s => (s.visible = false));
  const big = (txt, col = '#ffe07a', y = 0.42, s = 2.6, rot = 0) => pop(txt, 0.5, y, rot, s, col);
  // ================================================================= PASSENGER v2 — the whole ship, inside and out
  // Interior sets (pod hall + bar) at SP; the exterior site (ship, parking lot, supermarket, observation deck) at EXP.
  const SP = [2000, 0], EXP = [2000, 3000];
  PRESETS.spaceS.sunI = 1.5;
  const ship = new THREE.Group(); ship.position.set(SP[0], 0, SP[1]); W.add(ship);
  const lotG = new THREE.Group(); lotG.position.set(EXP[0], 0, EXP[1]); W.add(lotG);
  const Gp = (p) => { const g = new THREE.Group(); p.add(g); return g; };
  const glw = (col, o = 0.9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false });
  const emi = (col, i = 1.5, base = '#111111') => PM({ color: base, emissive: col, emissiveIntensity: i, roughness: 0.4 });
  const txtT = (w, h, lines, bg, fg, fs = 60, font = 'Fredoka') => canvasTex(w, h, (g, W2, H2) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); } g.fillStyle = fg; g.font = `800 ${fs}px ${font}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * fs * 1.15)); });
  const scrT = (lines, bg = '#06101c', fg = '#40e8ff', fs = 60, w = 640, h = 240) => canvasTex(w, h, (g, W2, H2) => { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.strokeStyle = fg; g.globalAlpha = 0.25; for (let y = 0; y < H2; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(W2, y); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 6; g.strokeRect(8, 8, W2 - 16, H2 - 16); g.fillStyle = fg; g.shadowColor = fg; g.shadowBlur = 18; g.font = `800 ${fs}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W2 / 2, H2 / 2 + (i - (lines.length - 1) / 2) * fs * 1.15)); });
  const starsT = (w, h, seed, planet) => canvasTex(w, h, (g) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#02030a'); gr.addColorStop(0.5, '#0a0828'); gr.addColorStop(1, '#03101e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rand(seed); g.globalAlpha = 0.35; for (let i = 0; i < 5; i++) { const x = r() * w, y = r() * h, rr = 80 + r() * 160; const ng = g.createRadialGradient(x, y, 0, x, y, rr); ng.addColorStop(0, ['#7a3aff', '#ff3aa8', '#2ac8ff'][i % 3]); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } g.globalAlpha = 1; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = r() < 0.08 ? 2.6 : 1.2; g.fillRect(r() * w, r() * h, s, s); } if (planet) { const px = w * 0.72, py = h * 0.62, pr = h * 0.26; const pg = g.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.1, px, py, pr); pg.addColorStop(0, '#9ae8ff'); pg.addColorStop(0.5, '#2a7ad8'); pg.addColorStop(1, '#0a1a4a'); g.fillStyle = pg; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,180,0.7)'; g.lineWidth = 5; g.beginPath(); g.ellipse(px, py, pr * 1.6, pr * 0.35, -0.25, 0, 7); g.stroke(); } });
  // shared materials
  const hullT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#eceff4'; g.fillRect(0, 0, w, h); const r = rand(7); for (let i = 0; i < 60; i++) { g.fillStyle = r() > 0.5 ? 'rgba(0,10,30,0.05)' : 'rgba(255,255,255,0.6)'; g.fillRect(r() * w, r() * h, 40 + r() * 140, 20 + r() * 60); } g.strokeStyle = '#a9b2c2'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#9aa4b4'; for (let x = 32; x < w; x += 64) for (let y = 24; y < h; y += 48) g.fillRect(x - 1.5, y - 1.5, 3, 3); g.fillStyle = '#ff7a2a'; g.fillRect(w * 0.235, 0, 22, h); g.fillRect(w * 0.735, 0, 22, h); g.fillStyle = '#2ab8e8'; g.fillRect(w * 0.235 + 28, 0, 7, h); g.fillRect(w * 0.735 + 28, 0, 7, h); });
  const hullM = PM({ map: hullT, roughness: 0.32, metalness: 0.15, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const whiteM = PM({ color: '#dde2ea', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const greyM = PM({ color: '#8a94a6', roughness: 0.4, metalness: 0.6 });
  const darkM = PM({ color: '#1a2030', roughness: 0.35, metalness: 0.5 });
  const chromeM = PM({ color: '#e6eaf2', metalness: 0.9, roughness: 0.16, clearcoat: 1 });
  const orangeM = PM({ color: '#ff7a2a', roughness: 0.35, clearcoat: 0.8 });
  const glassM = PM({ color: '#9adfff', roughness: 0.02, transparent: true, opacity: 0.2, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const tintM = PM({ color: '#0e1a2a', roughness: 0.04, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.03 });
  const cyanG = glw('#40e8ff'), pinkG = glw('#ff5ac8');
  const winMQ = PM({ color: '#1a1206', emissive: '#ffd58a', emissiveIntensity: 1.3, roughness: 0.2, clearcoat: 1 });
  const engM = emi('#46d8ff', 3.0, '#05121a');
  const navR = emi('#ff2a2a', 3), navG = emi('#2aff6a', 3), navW = emi('#ffffff', 3);
  const lampsIn = [], lampsObs = [];
  const lamp2 = (p, arr, x, y, z, c = '#9adfff', i = 9, d = 40) => { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); p.add(l); arr.push(l); return l; };

  // ================================================================= EXTERIOR: the ship
  const HY = 9;
  const HP = [[0, -32], [2.2, -31.6], [4.4, -30], [5.5, -26], [6.1, -19], [6.4, -8], [6.3, 4], [5.9, 12], [5.0, 18], [3.7, 22.5], [2.2, 25.6], [0.8, 27.6], [0, 28.2]];
  const rAt = (x) => { for (let i = 0; i < HP.length - 1; i++) { const [r0, a0] = HP[i], [r1, a1] = HP[i + 1]; if (x >= a0 && x <= a1) return r0 + (r1 - r0) * (x - a0) / (a1 - a0); } return 0; };
  const xs = Gp(lotG);
  const engGlow = [];
  {
    const hull = mk(new THREE.LatheGeometry(HP.map(([r, a]) => new THREE.Vector2(r, a)), 72), hullM, 0, HY, 0, xs); hull.rotation.z = -PI / 2;
    for (const x of [-26, -19, -8, 4, 12, 18]) { const ring = mk(new THREE.TorusGeometry(rAt(x) + 0.03, 0.09, 8, 64), greyM, x, HY, 0, xs, false); ring.rotation.y = PI / 2; }
    // window rows (both sides), skipping the big observation window on -z
    for (const s of [-1, 1]) for (let x = -24; x <= 16; x += 2.6) { if (s < 0 && x > -12 && x < 12) continue; const r = rAt(x), z = Math.sqrt(r * r - 4) + 0.04; const w = mk(rb(1.1, 0.8, 0.08, 0.3, 3), winMQ, x, HY + 2, s * z, xs, false); w.rotation.set(s > 0 ? -Math.asin(2 / r) : Math.asin(2 / r), s > 0 ? 0 : PI, 0); }
    // big curved observation window (faces the supermarket, -z)
    const bw = mk(new THREE.CylinderGeometry(6.47, 6.47, 20, 40, 1, true, PI - 0.5, 1.0), tintM, 0, HY, 0, xs, false); bw.rotation.z = PI / 2;
    for (const th of [PI - 0.53, PI + 0.5]) { const fr = mk(new THREE.CylinderGeometry(6.56, 6.56, 20.6, 40, 1, true, th, 0.06), whiteM, 0, HY, 0, xs, false); fr.rotation.z = PI / 2; }
    for (const x of [-10.1, -5, 0, 5, 10.1]) box(0.3, 6.2, 0.4, whiteM, x, HY, -6.42, xs, false);
    // name decal on +z side
    const nm = mk(new THREE.PlaneGeometry(13, 1.7), new THREE.MeshStandardMaterial({ map: txtT(1024, 134, ['SLEEPER-120'], null, '#1a2a5a', 104), transparent: true, roughness: 0.4 }), 2, HY - 2.3, Math.sqrt(6.4 * 6.4 - 2.3 * 2.3) + 0.06, xs, false); nm.rotation.x = Math.asin(2.3 / 6.4);
    // cockpit canopy + nose sensor
    const cp = mk(new THREE.SphereGeometry(1, 32, 20), tintM, 19.5, HY + 3.3, 0, xs, false); cp.scale.set(4.6, 2.1, 3.0);
    const cpf = mk(new THREE.TorusGeometry(1, 0.06, 8, 40), whiteM, 19.5, HY + 3.3, 0, xs, false); cpf.scale.set(4.6, 3.0, 1); cpf.rotation.x = PI / 2;
    mk(new THREE.SphereGeometry(0.5, 16, 12), navR, 28.1, HY, 0, xs, false);
    // wings
    const wsh = new THREE.Shape([new THREE.Vector2(-17, 0), new THREE.Vector2(4, 0), new THREE.Vector2(-7, 14), new THREE.Vector2(-14.5, 14)]);
    const wg = new THREE.ExtrudeGeometry(wsh, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.3, bevelSegments: 3 });
    const wA = mk(wg, whiteM, 0, HY - 3.4, 0, xs); wA.rotation.x = -PI / 2;
    const wB = mk(wg, whiteM, 0, HY - 2.7, 0, xs); wB.rotation.x = PI / 2;
    for (const s of [-1, 1]) { box(7.8, 0.5, 0.9, orangeM, -10.8, HY - 3.05, s * 14.2, xs); mk(new THREE.SphereGeometry(0.32, 12, 8), s < 0 ? navR : navG, -7.2, HY - 3.0, s * 14.6, xs, false); }
    // tail fins
    const fsh = new THREE.Shape([new THREE.Vector2(-31, 0), new THREE.Vector2(-20, 0), new THREE.Vector2(-27, 10), new THREE.Vector2(-31.5, 10)]);
    const fin = mk(new THREE.ExtrudeGeometry(fsh, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.25, bevelSegments: 2 }), whiteM, 0, HY + 2.6, -0.25, xs); void fin;
    box(4.5, 0.6, 0.9, orangeM, -29.3, HY + 12.6, 0, xs);
    mk(new THREE.SphereGeometry(0.3, 10, 8), navW, -29.5, HY + 13.1, 0, xs, false);
    // engines
    for (const [y, z] of [[HY + 2.0, 0], [HY - 1.9, -2.6], [HY - 1.9, 2.6]]) {
      const hs = mk(new THREE.CylinderGeometry(1.75, 1.9, 7.5, 32), greyM, -31, y, z, xs); hs.rotation.z = PI / 2;
      for (const x of [-33.5, -29]) { const rg = mk(new THREE.TorusGeometry(1.82, 0.12, 8, 32), orangeM, x, y, z, xs, false); rg.rotation.y = PI / 2; }
      const nz = mk(new THREE.LatheGeometry([[1.35, 0], [1.55, 0.6], [1.95, 1.9], [2.1, 2.3]].map(([r, a]) => new THREE.Vector2(r, a)), 32), PM({ color: '#4a4f5a', metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }), -34.6, y, z, xs); nz.rotation.z = PI / 2;
      const gd = mk(new THREE.CircleGeometry(1.45, 32), engM, -34.7, y, z, xs, false); gd.rotation.y = -PI / 2; engGlow.push(gd);
      const cone = mk(new THREE.ConeGeometry(1.4, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#5ae0ff', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -38.4, y, z, xs, false); cone.rotation.z = -PI / 2; engGlow.push(cone);
    }
    // landing legs (+ the wheel clamp on the front right foot)
    for (const x of [-15, 13]) for (const s of [-1, 1]) { rod(V(x, HY - 4.6, s * 3.6), V(x + (x > 0 ? 0.8 : -0.8), 0.5, s * 6.2), 0.36, chromeM, xs); rod(V(x - 1.2, HY - 5, s * 3.2), V(x + (x > 0 ? 0.4 : -1.2), 2.2, s * 5.6), 0.2, greyM, xs); mk(new THREE.CylinderGeometry(1.25, 1.4, 0.45, 24), darkM, x + (x > 0 ? 0.8 : -0.8), 0.25, s * 6.2, xs); }
    const clamp2 = Gp(xs); clamp2.position.set(13.8, 0.3, 6.2); { const yl = PM({ color: '#ffd21a', roughness: 0.35, clearcoat: 0.8 }); const tr = mk(new THREE.TorusGeometry(1.5, 0.22, 10, 28, PI * 1.3), yl, 0, 0.5, 0, clamp2); tr.rotation.x = PI / 2; box(1.3, 1.5, 0.9, yl, 1.6, 0.8, 0, clamp2); box(0.5, 0.5, 0.95, darkM, 1.6, 1.1, 0, clamp2); }
    // hatch + ramp on +z
    box(3.2, 4.6, 0.3, PM({ color: '#d8dde6', roughness: 0.3, clearcoat: 1 }), -14, HY - 0.6, Math.sqrt(6.4 * 6.4 - 0.36) + 0.02, xs);
    box(3.4, 0.22, 0.32, orangeM, -14, HY + 1.8, Math.sqrt(6.4 * 6.4 - 3.2) + 0.05, xs);
    const rp2 = box(3.0, 0.3, 8.4, PM({ color: '#b8c0cc', metalness: 0.6, roughness: 0.4 }), -14, 3.15, 9.3, xs); rp2.rotation.x = Math.atan2(6.2, 5.6);
    for (const s of [-1, 1]) rod(V(-14 + s * 1.4, 7.4, 6.6), V(-14 + s * 1.4, 1.4, 12.0), 0.08, chromeM, xs);
    // dish, radiators, top light
    rod(V(-7, HY + 5.6, 0), V(-7, HY + 8, 0), 0.18, chromeM, xs);
    const dish = mk(new THREE.SphereGeometry(1.8, 24, 10, 0, PI * 2, 0, 0.9), PM({ color: '#f2f4f8', roughness: 0.3, side: THREE.DoubleSide }), -7, HY + 9.2, 0, xs); dish.rotation.set(PI + 0.5, 0, 0.3);
    for (let k = 0; k < 4; k++) box(1.6, 1.2, 0.12, PM({ color: '#2a3a5a', roughness: 0.3, metalness: 0.6 }), -20 + k * 2, HY + 6.3, 0, xs);
    mk(new THREE.SphereGeometry(0.28, 10, 8), navW, 8, HY + 6.4, 0, xs, false);
  }
  // parking tickets: a heap around the front feet + a stack on the canopy
  const tickets = (() => { const n = 420, g = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.03, 0.55), PM({ color: '#fff8d8', roughness: 0.8 }), n); const r = rand(31), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V(1, 1, 1); for (let i = 0; i < n; i++) { let p; if (i < 320) { const a = r() * PI * 2, d = Math.pow(r(), 0.7) * 5.5, hgt = Math.max(0, 2.6 - d * 0.5) * r(); p = V(14 + Math.cos(a) * d, 0.05 + hgt, 6.2 + Math.sin(a) * d); } else { p = V(18 + r() * 4, HY + 4.9 + r() * 0.5, -1.6 + r() * 3.2); } e.set((r() - 0.5) * 0.8, r() * PI, (r() - 0.5) * 0.8); q.setFromEuler(e); m.compose(p, q, sc); g.setMatrixAt(i, m); g.setColorAt(i, new THREE.Color(r() < 0.3 ? '#ffe27a' : r() < 0.5 ? '#ffb0b0' : '#fffbe8')); } g.castShadow = true; g.receiveShadow = true; xs.add(g); return g; })(); void tickets;

  // night-only: stars + planet around the exterior
  const nightG = Gp(lotG);
  { const r = rand(77); const n = 3000, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * s * 650, u * 650, Math.sin(a) * s * 650], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); nightG.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.4, sizeAttenuation: true, fog: false })));
    const pt = canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); ['#1a3a8a', '#2a6ad8', '#4ab8e8', '#e8f0ff', '#3ac88a', '#2a8ad8', '#1a2a6a'].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const pl = mk(new THREE.SphereGeometry(110, 48, 32), new THREE.MeshBasicMaterial({ map: pt, fog: false }), 320, 300, 420, nightG, false); pl.rotation.z = 0.5;
    const ringP = mk(new THREE.TorusGeometry(180, 6, 4, 80), new THREE.MeshBasicMaterial({ color: '#e8c8a0', transparent: true, opacity: 0.5, fog: false }), 320, 300, 420, nightG, false); ringP.rotation.set(1.3, 0, 0.4); }

  // ================================================================= EXTERIOR: parking lot behind the supermarket
  const lot = Gp(lotG);
  {
    const asT = tex(512, 512, (g, w, h) => { g.fillStyle = '#3c3e43'; g.fillRect(0, 0, w, h); const r = rand(3); for (let i = 0; i < 9000; i++) { const v = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }, [24, 20]);
    const as = mk(new THREE.PlaneGeometry(300, 240), PM({ map: asT, roughness: 0.92 }), 0, 0.04, -10, lot, false); as.rotation.x = -PI / 2;
    const gr = mk(new THREE.PlaneGeometry(4000, 4000), PM({ color: '#6f8a52', roughness: 1 }), 0, 0.015, 0, lot, false); gr.rotation.x = -PI / 2;
    const lineM = PM({ color: '#f4f4ea', roughness: 0.6 });
    const row = (x0, x1, z0, len) => { for (let x = x0; x <= x1; x += 6) box(0.28, 0.03, len, lineM, x, 0.06, z0 + len / 2, lot, false); box(x1 - x0, 0.03, 0.28, lineM, (x0 + x1) / 2, 0.06, z0, lot, false); };
    row(-48, 48, -5, 10); row(-48, 48, 15, 10); row(-66, -24, -32, 9);
    // supermarket (seen from the back)
    const ribT = tex(256, 256, (g, w, h) => { g.fillStyle = '#d9cdb6'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 6, 0, 3, h); } }, [14, 2]);
    box(110, 20, 40, PM({ map: ribT, roughness: 0.75 }), 0, 10, -60, lot);
    box(111, 1.4, 41, PM({ color: '#b8ab92', roughness: 0.7 }), 0, 20.6, -60, lot);
    box(36, 1.6, 5, PM({ map: stoneT('#9a9a96', 5, [6, 1]), roughness: 0.9 }), 8, 0.8, -37.5, lot);
    const rollT = tex(128, 256, (g, w, h) => { g.fillStyle = '#c4c8cc'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 14) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, w, 3); } }, [1, 1]);
    for (const x of [-3, 8, 19]) { box(7.4, 6.4, 0.25, PM({ map: rollT, roughness: 0.5, metalness: 0.4 }), x, 4.8, -39.9, lot); box(7.9, 0.5, 0.5, PM({ color: '#e8b81a' }), x, 8.2, -39.8, lot); for (const s of [-1, 1]) box(0.6, 1.0, 0.8, darkM, x + s * 2.6, 1.9, -35.1, lot); }
    // staff door (the robot comes out of here)
    box(3.0, 5.0, 0.25, PM({ color: '#2a7a4a', roughness: 0.4, clearcoat: 0.6 }), -14, 2.5, -39.85, lot);
    box(1.0, 1.2, 0.27, glassM, -14, 3.6, -39.8, lot);
    const st = mk(new THREE.PlaneGeometry(3.2, 0.8), new THREE.MeshStandardMaterial({ map: txtT(320, 80, ['STAFF ONLY'], '#ffffff', '#c81e1e', 46) }), -14, 5.6, -39.7, lot, false); void st;
    mk(new THREE.SphereGeometry(0.3, 12, 8), emi('#fff2c8', 2), -14, 6.4, -39.5, lot, false);
    // the big sign
    box(40, 5.2, 0.6, PM({ color: '#d81e2a', roughness: 0.35, clearcoat: 0.8 }), 0, 15.2, -39.6, lot);
    const sg2 = mk(new THREE.PlaneGeometry(38, 4.2), new THREE.MeshStandardMaterial({ map: txtT(1520, 168, ['SUPERMARKET'], null, '#ffffff', 150), transparent: true, emissive: '#ffffff', emissiveIntensity: 0.15 }), 0, 15.2, -39.25, lot, false); sg2.material.emissiveMap = sg2.material.map;
    const dl = mk(new THREE.PlaneGeometry(10, 1.4), new THREE.MeshStandardMaterial({ map: txtT(700, 98, ['DELIVERIES  >'], '#1a3a8a', '#ffffff', 62) }), 22, 10.2, -39.8, lot, false); void dl;
    // dumpsters, pallets, boxes
    for (const x of [-26, -32]) { const d = Gp(lot); d.position.set(x, 0, -36.8); box(5, 3.2, 3, PM({ color: '#2a6a3a', roughness: 0.5, clearcoat: 0.4 }), 0, 1.9, 0, d); const lid = box(5.2, 0.25, 3.2, PM({ color: '#1a3a22', roughness: 0.5 }), 0, 3.6, -0.1, d); lid.rotation.x = -0.12; for (const s of [-2, 2]) mk(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 12), darkM, s, 0.3, 1.2, d).rotation.z = PI / 2; }
    const palM = PM({ map: planksT('#b88a52', 61), roughness: 0.8 }), cbM = PM({ color: '#c8965a', roughness: 0.85 });
    for (const [x, z, n] of [[30, -35.5, 3], [34, -34.5, 2], [-20, -36, 1]]) { box(3.6, 0.5, 3.6, palM, x, 0.25, z, lot); for (let k = 0; k < n; k++) box(3.2, 1.5, 3.2, cbM, x, 1.25 + k * 1.5, z, lot); }
    // light poles
    for (const [x, z] of [[-44, 10], [44, 10], [-44, -22], [44, -22]]) { rod(V(x, 0, z), V(x, 13, z), 0.3, greyM, lot); box(3.4, 0.5, 1.2, greyM, x + 1.4, 13, z, lot); box(3.0, 0.1, 0.9, emi('#fff6dc', 1.2), x + 1.4, 12.72, z, lot, false); }
    // cars
    const car = (x, z, col, yaw) => { const g = Gp(lot); g.position.set(x, 0, z); g.rotation.y = yaw; const pm = PM({ color: col, roughness: 0.25, metalness: 0.4, clearcoat: 1 }); mk(rb(4.4, 1.5, 8.6, 0.6, 4), pm, 0, 1.45, 0, g); mk(rb(3.8, 1.4, 4.4, 0.6, 4), pm, 0, 2.7, -0.4, g); mk(rb(3.84, 1.0, 4.0, 0.45, 3), tintM, 0, 2.75, -0.4, g, false); for (const a of [-1.9, 1.9]) for (const b of [-2.8, 2.8]) { const w = mk(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 20), PM({ color: '#141414', roughness: 0.8 }), a, 0.85, b, g); w.rotation.z = PI / 2; } for (const s of [-1, 1]) { box(0.8, 0.4, 0.1, emi('#fff6dc', 1), s * 1.4, 1.6, 4.32, g, false); box(0.8, 0.4, 0.1, emi('#ff2a2a', 1), s * 1.4, 1.6, -4.32, g, false); } };
    car(-33, 20, '#d8283a', 0.02); car(-15, 20, '#2a5ad8', -0.03); car(27, 20, '#f2f2f2', 0.01); car(-45, -27.5, '#3a3a40', 0);
    // shopping carts
    const cartT = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d8dde4'; g.lineWidth = 5; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
    const cartM = new THREE.MeshStandardMaterial({ map: cartT, transparent: true, alphaTest: 0.4, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });
    const cart = (x, z, yaw, p = lot) => { const g = Gp(p); g.position.set(x, 0, z); g.rotation.y = yaw; box(2.2, 1.6, 3.2, cartM, 0, 2.3, 0, g, false); box(2.3, 0.12, 3.3, chromeM, 0, 3.1, 0, g, false); rod(V(-1.1, 3.4, -1.8), V(1.1, 3.4, -1.8), 0.08, PM({ color: '#e2243a' }), g); for (const a of [-0.9, 0.9]) for (const b of [-1.3, 1.3]) { rod(V(a, 1.4, b), V(a, 0.35, b), 0.06, chromeM, g); mk(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12), darkM, a, 0.3, b, g).rotation.z = PI / 2; } return g; };
    cart(-6, 10, 0.4); cart(24, 9, -0.9); cart(-40, -31, 0.1); cart(-38, -31, 0.1); cart(-36, -31, 0.1);
    // trees
    const trM = PM({ color: '#3a7a3a', roughness: 0.8 }), tkM = PM({ color: '#6a4a2a', roughness: 0.9 });
    for (let i = 0; i < 18; i++) { const x = -90 + i * 10.5 + (i % 3) * 1.5, z = 42 + (i % 2) * 6; rod(V(x, 0, z), V(x, 3, z), 0.5, tkM, lot); mk(new THREE.SphereGeometry(3.4, 16, 12), trM, x, 5.4, z, lot); }
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const x = s * (78 + (i % 2) * 5), z = -30 + i * 9; rod(V(x, 0, z), V(x, 3, z), 0.5, tkM, lot); mk(new THREE.SphereGeometry(3.6, 16, 12), trM, x, 5.6, z, lot); }
  }

  // ================================================================= OBSERVATION DECK (inside the hull, window faces the supermarket)
  const OF = 5;
  const obsG = Gp(lotG);
  const shut = [];
  let lever;
  {
    const wallT2 = tex(512, 256, (g, w, h) => { g.fillStyle = '#e4e8ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8c0cc'; g.lineWidth = 3; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.fillStyle = '#40e8ff'; g.fillRect(0, h * 0.72, w, 5); }, [3, 1]);
    const wM = PM({ map: wallT2, roughness: 0.45, clearcoat: 0.4 });
    const carpetT = tex(256, 256, (g, w, h) => { g.fillStyle = '#3a3a6a'; g.fillRect(0, 0, w, h); const r = rand(9); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 2, 2); } }, [6, 3]);
    box(24.4, 0.3, 12.4, PM({ map: carpetT, roughness: 0.95, sheen: 0.6 }), 0, OF - 0.15, 0, obsG);
    box(24.4, 0.3, 12.4, wM, 0, 13.65, 0, obsG);
    for (const s of [-1, 1]) box(0.3, 8.7, 12.4, wM, s * 12.1, OF + 4.25, 0, obsG);
    box(24.4, 8.7, 0.3, wM, 0, OF + 4.25, 6.1, obsG);
    box(3.3, 8.7, 0.3, wM, -10.6, OF + 4.25, -6.1, obsG); box(3.3, 8.7, 0.3, wM, 10.6, OF + 4.25, -6.1, obsG);
    box(18, 1.0, 0.3, wM, 0, OF + 0.5, -6.1, obsG); box(18, 1.5, 0.3, wM, 0, 12.75, -6.1, obsG);
    for (const x of [-9, -4.5, 0, 4.5, 9]) box(0.25, 6.0, 0.35, PM({ color: '#30384a', metalness: 0.6, roughness: 0.3 }), x, 9, -6.1, obsG, false);
    const gl2 = mk(new THREE.PlaneGeometry(18, 6), PM({ color: '#bfe8ff', roughness: 0.02, transparent: true, opacity: 0.08, clearcoat: 1, depthWrite: false }), 0, 9, -6.2, obsG, false); void gl2;
    const slatM = PM({ color: '#5a6478', metalness: 0.7, roughness: 0.35, clearcoat: 0.5 });
    for (let i = 0; i < 6; i++) shut.push(box(18.2, 1.03, 0.22, slatM, 0, 6.5 + i, -5.75, obsG, false));
    for (const x of [-6, 0, 6]) box(4.5, 0.12, 0.6, emi('#fff0d8', 1.4), x, 13.45, 1, obsG, false);
    // two rocking chairs (facing the window), side table with two teacups, rug, plant, wedding photo
    const wd = PM({ map: planksT('#8a5a2a', 91), roughness: 0.55, clearcoat: 0.3 });
    const rk = (x) => { const g = Gp(obsG); g.position.set(x, OF, 0.6); g.rotation.y = PI; box(2.6, 0.35, 2.6, wd, 0, 1.85, 0, g); box(2.6, 3.4, 0.3, wd, 0, 3.6, -1.2, g); for (const s of [-1, 1]) { box(0.3, 0.3, 2.4, wd, s * 1.3, 2.9, 0.1, g); rod(V(s * 1.2, 1.7, -1.1), V(s * 1.2, 0.5, -1.1), 0.12, wd, g); rod(V(s * 1.2, 1.7, 1.1), V(s * 1.2, 0.5, 1.1), 0.12, wd, g); const rr = mk(new THREE.TorusGeometry(4, 0.14, 6, 24, 0.85), wd, s * 1.2, 4.35, 0, g); rr.rotation.set(0, PI / 2, PI * 1.5 - 0.425); } box(2.3, 0.3, 2.2, PM({ color: '#c84a6a', roughness: 0.9, sheen: 1 }), 0, 2.15, 0.1, g); return g; };
    obsG.userData.rk = [rk(-2.3), rk(2.3)];
    mk(new THREE.CylinderGeometry(4.6, 4.6, 0.06, 40), PM({ color: '#c8a060', roughness: 1, sheen: 1 }), 0, OF + 0.03, 1, obsG, false);
    mk(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 20), wd, 0, OF + 2.2, 0.8, obsG); rod(V(0, OF, 0.8), V(0, OF + 2.1, 0.8), 0.15, wd, obsG);
    for (const x of [-0.2, 0.2]) mk(new THREE.CylinderGeometry(0.16, 0.17, 0.35, 14), PM({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), x, OF + 2.45, 0.8, obsG);
    mk(new THREE.CylinderGeometry(0.8, 0.6, 1.4, 16), PM({ color: '#c86a3a', roughness: 0.6 }), 10, OF + 0.7, 4.6, obsG); for (let k = 0; k < 7; k++) { const lf = mk(new THREE.SphereGeometry(0.8, 10, 8), PM({ color: '#3a9a4a', roughness: 0.6 }), 10 + Math.cos(k) * 0.6, OF + 2.2 + (k % 3) * 0.5, 4.6 + Math.sin(k) * 0.6, obsG); lf.scale.set(0.6, 1.2, 0.6); }
    const ph = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#f4e8d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd8e8'; g.fillRect(14, 14, w - 28, h - 56); g.fillStyle = '#ff3a7a'; g.font = '800 30px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('JUST MARRIED', w / 2, h - 18); g.font = '90px sans-serif'; g.fillText('\u2764', w / 2, 110); });
    box(3.2, 2.6, 0.12, wd, -5, 10.2, 5.92, obsG); const phm = mk(new THREE.PlaneGeometry(2.8, 2.2), new THREE.MeshStandardMaterial({ map: ph }), -5, 10.2, 5.85, obsG, false); phm.rotation.y = PI;
    // the big lever
    const con = Gp(obsG); con.position.set(-8.4, OF, -3.6); box(1.8, 2.6, 1.4, PM({ color: '#30384a', metalness: 0.5, roughness: 0.3 }), 0, 1.3, 0, con); box(1.9, 0.2, 1.5, orangeM, 0, 2.6, 0, con);
    lever = Gp(con); lever.position.set(0, 2.7, 0); rod(V(0, 0, 0), V(0, 2.2, 0), 0.12, chromeM, lever); mk(new THREE.SphereGeometry(0.36, 16, 12), PM({ color: '#ff2a2a', roughness: 0.2, clearcoat: 1 }), 0, 2.3, 0, lever);
    const ls = mk(new THREE.PlaneGeometry(1.6, 0.45), new THREE.MeshStandardMaterial({ map: txtT(320, 90, ['WINDOW'], '#ffe040', '#1a1a1a', 52) }), 0, 1.9, 0.72, con, false); void ls;
    lamp2(obsG, lampsObs, 0, 12, 1, '#ffe2c0', 12, 30); lamp2(obsG, lampsObs, -6, 10, 4, '#ffd0a0', 7, 24);
  }

  // ================================================================= INTERIOR: pod hall
  const PODS = [];
  let dispM;
  const dispN = scrT(['ARRIVAL IN', '120 YEARS']), dispR = scrT(['YOU WOKE UP', '90 YEARS EARLY'], '#2a0408', '#ff3a3a');
  const podZ = scrT(['ZZZ'], '#06101c', '#40e8ff', 70, 256, 128), podA = scrT(['AWAKE!'], '#2a0408', '#ff3a3a', 56, 256, 128);
  const screenM = new THREE.MeshBasicMaterial({ map: starsT(1024, 512, 21, true) });
  {
    const pnlT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#d6dbe4'; g.fillRect(0, 0, w, h); const r = rand(4); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,10,30,0.06)'; g.fillRect(r() * w, r() * h, 60 + r() * 120, 30 + r() * 60); } g.strokeStyle = '#9aa4b4'; g.lineWidth = 3; for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#2a3346'; for (let x = 40; x < w; x += 128) for (let k = 0; k < 4; k++) g.fillRect(x, 54 + k * 7, 48, 3); }, [6, 2]);
    const hw = mk(new THREE.CylinderGeometry(15, 15, 50, 64, 1, true, 0, PI), PM({ map: pnlT, side: THREE.BackSide, roughness: 0.45, clearcoat: 0.3 }), 0, 0, -2, ship, false); hw.rotation.z = PI / 2; hw.receiveShadow = true;
    for (let x = -24; x <= 24; x += 6) { const rib = mk(new THREE.TorusGeometry(14.6, 0.4, 10, 48, PI), PM({ color: '#a8b2c2', metalness: 0.6, roughness: 0.3, clearcoat: 0.6 }), x, 0, -2, ship, false); rib.rotation.y = PI / 2; }
    for (const s of [-1, 1]) { const e = mk(new THREE.CircleGeometry(15, 48, 0, PI), PM({ map: pnlT, roughness: 0.45 }), s * 25, 0, -2, ship, false); e.rotation.y = -s * PI / 2; }
    // the big viewscreen (it is a screen — not a window)
    box(19.5, 10.5, 0.6, darkM, 24.6, 7.6, -2, ship, false).rotation.y = -PI / 2;
    const vs = mk(new THREE.PlaneGeometry(18, 9), screenM, 24.2, 7.6, -2, ship, false); vs.rotation.y = -PI / 2;
    // light strips: ceiling + two diagonals
    box(48, 0.3, 0.9, emi('#e8f8ff', 1.6), 0, 14.5, -2, ship, false);
    for (const s of [-1, 1]) { const b = box(48, 0.25, 0.6, cyanG, 0, 10.4, -2 + s * 10.4, ship, false); b.rotation.x = s * PI / 4; }
    // grated floor + glowing walkway
    const flT = tex(512, 512, (g, w, h) => { g.fillStyle = '#2a303c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#46506a'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } g.fillStyle = '#1a1e28'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) g.fillRect(x, y, 6, 6); }, [12, 8]);
    const fl = mk(new THREE.PlaneGeometry(50, 32), PM({ map: flT, roughness: 0.35, metalness: 0.5, clearcoat: 0.5 }), 0, 0.05, -2, ship, false); fl.rotation.x = -PI / 2; fl.receiveShadow = true;
    for (const z of [-4.2, -5.8]) box(48, 0.06, 0.12, cyanG, 0, 0.1, z, ship, false);
    for (const s of [-1, 1]) { const pp = mk(new THREE.CylinderGeometry(0.5, 0.5, 50, 16), greyM, 0, 1.0, -2 + s * 14, ship); pp.rotation.z = PI / 2; const pp2 = mk(new THREE.CylinderGeometry(0.3, 0.3, 50, 12), orangeM, 0, 2.0, -2 + s * 13.7, ship); pp2.rotation.z = PI / 2; }
    // status display hanging from the ceiling
    rod(V(-4, 14.4, -5), V(-4, 12.4, -5), 0.08, chromeM, ship); rod(V(0, 14.4, -5), V(0, 12.4, -5), 0.08, chromeM, ship);
    box(9.6, 3.8, 0.5, darkM, -2, 10.5, -5, ship, false);
    dispM = new THREE.MeshBasicMaterial({ map: dispN });
    mk(new THREE.PlaneGeometry(9, 3.4), dispM, -2, 10.5, -4.74, ship, false);
    // pods
    const bedM = PM({ color: '#a8c8e8', roughness: 0.85, sheen: 1 }), pilM = PM({ color: '#ffffff', roughness: 0.8, sheen: 1 }), cabM = PM({ color: '#202634', roughness: 0.5 });
    const pod = (x, z, n) => { const g = Gp(ship); g.position.set(x, 0, z);
      mk(rb(2.6, 0.9, 6.2, 0.3, 3), darkM, 0, 0.45, 0, g); box(2.7, 0.06, 6.3, cyanG, 0, 0.1, 0, g, false);
      mk(rb(3.4, 1.4, 7.6, 0.65, 4), whiteM, 0, 1.55, 0, g); box(3.44, 0.12, 7.64, cyanG, 0, 1.3, 0, g, false);
      mk(rb(2.7, 0.4, 6.6, 0.2, 3), bedM, 0, 2.15, 0.1, g); mk(rb(2.0, 0.45, 1.1, 0.2, 3), pilM, 0, 2.5, -2.6, g);
      const pv = new THREE.Group(); pv.position.set(0, 2.25, -3.6); g.add(pv);
      const lid = mk(new THREE.CylinderGeometry(1.62, 1.62, 7.0, 32, 1, true, -PI / 2, PI), glassM, 0, 0, 3.5, pv, false); lid.rotation.x = PI / 2;
      for (const s of [-1, 1]) box(0.14, 0.14, 7.0, whiteM, s * 1.62, 0, 3.5, pv, false);
      for (const zz of [0, 7]) { const cap = mk(new THREE.CircleGeometry(1.62, 24, 0, PI), glassM, 0, 0, zz, pv, false); void cap; }
      const hbm = mk(rb(3.4, 3.2, 1.0, 0.45, 4), whiteM, 0, 2.5, -4.2, g); void hbm;
      const scr = new THREE.MeshBasicMaterial({ map: podZ }); mk(new THREE.PlaneGeometry(2.4, 1.2), scr, 0, 3.15, -3.68, g, false);
      for (let k = 0; k < 3; k++) box(0.22, 0.16, 0.06, emi(['#ff3a3a', '#ffe040', '#2aff6a'][k], 2), -0.6 + k * 0.6, 2.2, -3.68, g, false);
      const plate = mk(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshStandardMaterial({ map: txtT(140, 60, [String(n).padStart(2, '0')], '#1a2030', '#40e8ff', 44) }), 0, 1.6, 3.83, g, false); void plate;
      for (const s of [-1, 1]) { const cv = new THREE.CatmullRomCurve3([V(s * 1.2, 3.6, -4.6), V(s * 1.6, 3.0, -5.3), V(s * 2.0, 0.2, -5.4)]); mk(new THREE.TubeGeometry(cv, 16, 0.12, 6), cabM, 0, 0, 0, g); }
      g.userData = { pv, scr }; PODS.push(g); return g; };
    for (let i = 0; i < 5; i++) pod(-12 + i * 5, 0, i + 1);
    for (let i = 0; i < 5; i++) pod(-12 + i * 5, -10, i + 6);
    lamp2(ship, lampsIn, -6, 11, 4, '#bfe8ff', 10, 40); lamp2(ship, lampsIn, 10, 11, -4, '#9ad8ff', 9, 40);
  }
  // wedding arch (in front of the viewscreen)
  const arch = Gp(ship); arch.position.set(20, 0, -2);
  { const a = mk(new THREE.TorusGeometry(4.6, 0.25, 10, 40, PI), whiteM, 0, 0, 0, arch); a.rotation.y = PI / 2; for (let k = 0; k <= 12; k++) { const an = k / 12 * PI; mk(new THREE.SphereGeometry(0.28, 10, 8), emi(k % 2 ? '#ff7ab8' : '#fff2c8', 2.5), 0, Math.sin(an) * 4.6, -Math.cos(an) * 4.6, arch, false); } for (const s of [-1, 1]) { mk(new THREE.CylinderGeometry(0.7, 0.5, 1.2, 16), whiteM, 0, 0.6, s * 4.6, arch); for (let k = 0; k < 5; k++) mk(new THREE.SphereGeometry(0.4, 10, 8), PM({ color: k % 2 ? '#ff7ab8' : '#ffffff', roughness: 0.6 }), Math.cos(k * 2) * 0.4, 1.5 + (k % 2) * 0.3, s * 4.6 + Math.sin(k * 2) * 0.4, arch); } }

  // ================================================================= INTERIOR: the bar
  const BR2 = [70, 0];
  const bar = Gp(ship); bar.position.set(BR2[0], 0, BR2[1]);
  let shake2;
  {
    const bfl = mk(new THREE.PlaneGeometry(34, 26), PM({ map: tex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = (x + y) / 32 % 2 ? '#1a1a2a' : '#262640'; g.fillRect(x, y, 32, 32); } }, [8, 6]), roughness: 0.2, clearcoat: 1 }), 0, 0.05, 2, bar, false); bfl.rotation.x = -PI / 2;
    const bw2 = PM({ color: '#2a2440', roughness: 0.5 });
    box(34, 15, 0.4, bw2, 0, 7.5, -8, bar); for (const s of [-1, 1]) box(0.4, 15, 22, bw2, s * 17, 7.5, 3, bar);
    box(34, 0.4, 22, bw2, 0, 15, 3, bar, false);
    // portholes (screens), neon sign, shelves with bottles
    for (const x of [-12, 12]) { const pr = mk(new THREE.TorusGeometry(2.4, 0.35, 10, 32), chromeM, x, 8.5, -7.7, bar); void pr; mk(new THREE.CircleGeometry(2.4, 32), new THREE.MeshBasicMaterial({ map: starsT(256, 256, 5 + x, x > 0) }), x, 8.5, -7.75, bar, false); }
    const ns = mk(new THREE.PlaneGeometry(9, 2), new THREE.MeshBasicMaterial({ map: txtT(900, 200, ['COSMO BAR'], null, '#ff5ac8', 150), transparent: true }), 0, 12.2, -7.7, bar, false); void ns;
    box(10, 0.2, 1, darkM, 0, 6, -7.3, bar); box(10, 0.2, 1, darkM, 0, 8.2, -7.3, bar);
    const bc = ['#ff5ac8', '#40e8ff', '#ffe040', '#7aff7a']; for (let i = 0; i < 16; i++) mk(new THREE.CylinderGeometry(0.22, 0.25, 1.0, 10), glw(bc[i % 4], 0.85), -4.2 + (i % 8) * 1.2, 6.6 + Math.floor(i / 8) * 2.2, -7.3, bar, false);
    // counter + stools
    mk(rb(12, 3, 2, 0.4, 3), PM({ color: '#1a1a28', roughness: 0.2, clearcoat: 1 }), 0, 1.5, 0, bar); box(12.4, 0.22, 2.4, PM({ color: '#f0f2f8', roughness: 0.08, clearcoat: 1 }), 0, 3.1, 0, bar); box(12.2, 0.12, 2.1, pinkG, 0, 0.2, 0.15, bar, false); box(12.2, 0.08, 0.1, pinkG, 0, 2.9, 1.15, bar, false);
    for (const x of [-3, 0, 3]) { mk(new THREE.CylinderGeometry(0.9, 0.9, 0.25, 24), PM({ color: '#ff5ac8', roughness: 0.3, clearcoat: 1 }), x, 2.0, 2.4, bar); mk(new THREE.CylinderGeometry(0.15, 0.3, 1.9, 10), chromeM, x, 0.95, 2.4, bar); mk(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 20), chromeM, x, 0.06, 2.4, bar); }
    for (const x of [-4, 0, 4]) { rod(V(x, 15, 1), V(x, 11.5, 1), 0.04, darkM, bar); mk(new THREE.SphereGeometry(0.55, 16, 12), emi('#ffd0e8', 2.2), x, 11.2, 1, bar, false); }
    // milkshake with two straws
    shake2 = Gp(bar); shake2.position.set(0, 3.2, 0.6);
    mk(new THREE.CylinderGeometry(0.55, 0.35, 1.5, 20), glassM, 0, 0.75, 0, shake2, false); mk(new THREE.CylinderGeometry(0.5, 0.33, 1.3, 20), PM({ color: '#ffb0d0', roughness: 0.5 }), 0, 0.7, 0, shake2); mk(new THREE.SphereGeometry(0.5, 16, 10, 0, PI * 2, 0, PI / 2), PM({ color: '#ffffff', roughness: 0.7 }), 0, 1.35, 0, shake2); mk(new THREE.SphereGeometry(0.16, 10, 8), PM({ color: '#e2243a', roughness: 0.2, clearcoat: 1 }), 0, 1.85, 0, shake2);
    for (const s of [-1, 1]) rod(V(s * 0.12, 0.8, 0), V(s * 1.0, 2.6, 0), 0.05, PM({ color: s > 0 ? '#ff5ac8' : '#40e8ff' }), shake2);
    lamp2(bar, lampsIn, 0, 10, 6, '#ffb8e0', 10, 40); lamp2(bar, lampsIn, -8, 9, 2, '#80c8ff', 6, 30);
  }

  // ================================================================= THE ROBOT (original design)
  const robo = new THREE.Group(); W.add(robo);
  const rFace = (kind) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); g.fillStyle = '#40e8ff'; g.strokeStyle = '#40e8ff'; g.shadowColor = '#40e8ff'; g.shadowBlur = 20; g.lineWidth = 12; g.lineCap = 'round';
    if (kind === 'happy') { for (const x of [76, 180]) { g.beginPath(); g.arc(x, 74, 22, PI * 1.1, PI * 1.9); g.stroke(); } }
    else if (kind === 'side') { for (const x of [96, 200]) { g.beginPath(); g.roundRect(x - 18, 40, 34, 46, 14); g.fill(); } g.beginPath(); g.arc(128, 104, 9, 0, 7); g.stroke(); }
    else if (kind === 'love') { g.fillStyle = '#ff5ac8'; g.shadowColor = '#ff5ac8'; for (const x of [76, 180]) { g.beginPath(); g.moveTo(x, 92); g.bezierCurveTo(x - 40, 60, x - 16, 26, x, 48); g.bezierCurveTo(x + 16, 26, x + 40, 60, x, 92); g.fill(); } }
    else { for (const x of [76, 180]) { g.beginPath(); g.roundRect(x - 20, 36, 40, 52, 18); g.fill(); } } });
  const RF = { n: rFace('n'), happy: rFace('happy'), side: rFace('side'), love: rFace('love') };
  const roboFace = new THREE.MeshBasicMaterial({ map: RF.n });
  const rArm = [];
  let roboHead, sweat;
  {
    mk(new THREE.CylinderGeometry(1.25, 1.55, 0.6, 32), darkM, 0, 0.7, 0, robo);
    const gr2 = mk(new THREE.TorusGeometry(1.45, 0.09, 8, 40), cyanG, 0, 0.4, 0, robo, false); gr2.rotation.x = PI / 2;
    mk(new THREE.LatheGeometry([[0, 0], [1.1, 0.15], [1.45, 1.1], [1.35, 2.3], [1.0, 2.9], [0, 2.95]].map(([r, a]) => new THREE.Vector2(r, a)), 40), whiteM, 0, 0.95, 0, robo);
    mk(new THREE.TorusGeometry(1.4, 0.1, 8, 40), orangeM, 0, 2.1, 0, robo, false).rotation.x = PI / 2;
    mk(rb(2.7, 2.3, 2.0, 0.65, 4), whiteM, 0, 4.9, 0, robo);
    const chest = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2aff8a'; g.lineWidth = 6; g.shadowColor = '#2aff8a'; g.shadowBlur = 12; g.beginPath(); g.moveTo(0, 70); g.lineTo(80, 70); g.lineTo(100, 30); g.lineTo(122, 105); g.lineTo(144, 50); g.lineTo(160, 70); g.lineTo(w, 70); g.stroke(); });
    mk(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: chest }), 0, 4.75, 1.01, robo, false);
    const bt = PM({ color: '#e2243a', roughness: 0.3, clearcoat: 1 }); for (const s of [-1, 1]) { const c = mk(new THREE.ConeGeometry(0.32, 0.6, 12), bt, s * 0.32, 5.9, 1.02, robo); c.rotation.z = s * PI / 2; } mk(new THREE.SphereGeometry(0.15, 10, 8), bt, 0, 5.9, 1.05, robo);
    mk(new THREE.CylinderGeometry(0.35, 0.4, 0.6, 16), chromeM, 0, 6.35, 0, robo);
    roboHead = new THREE.Group(); roboHead.position.set(0, 7.5, 0); robo.add(roboHead);
    mk(rb(2.5, 1.8, 1.9, 0.75, 5), whiteM, 0, 0, 0, roboHead);
    mk(rb(2.1, 1.2, 0.2, 0.4, 3), tintM, 0, 0, 0.88, roboHead, false);
    mk(new THREE.PlaneGeometry(1.8, 0.9), roboFace, 0, 0, 1.0, roboHead, false);
    for (const s of [-1, 1]) { const e = mk(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 20), chromeM, s * 1.3, 0, 0, roboHead); e.rotation.z = PI / 2; const eg = mk(new THREE.CircleGeometry(0.3, 20), cyanG, s * 1.46, 0, 0, roboHead, false); eg.rotation.y = s * PI / 2; }
    rod(V(0.5, 0.85, 0), V(0.7, 1.9, 0), 0.05, chromeM, roboHead); mk(new THREE.SphereGeometry(0.16, 10, 8), pinkG, 0.7, 2.0, 0, roboHead, false);
    sweat = mk(new THREE.SphereGeometry(0.16, 12, 10), PM({ color: '#8ad8ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), -1.1, 0.55, 0.7, roboHead, false); sweat.scale.set(1, 1.5, 1);
    for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.45, 16, 12), chromeM, s * 1.55, 5.6, 0, robo); const a = new THREE.Group(); a.position.set(s * 1.6, 5.6, 0); robo.add(a); rod(V(0, 0, 0), V(0, -1.4, 0), 0.2, whiteM, a); mk(new THREE.SphereGeometry(0.26, 12, 10), chromeM, 0, -1.45, 0, a); rod(V(0, -1.45, 0), V(0, -2.7, 0.2), 0.17, whiteM, a); mk(new THREE.SphereGeometry(0.34, 12, 10), greyM, 0, -2.85, 0.25, a); rArm.push(a); }
  }
  const roboAt = (x, z, yaw, t, o = {}) => { robo.visible = true; robo.position.set(x, (o.y ?? 0) + Math.sin(t * 3) * 0.12 + 0.15, z); robo.rotation.y = yaw; roboHead.rotation.set(0, 0, 0); rArm.forEach(a => a.rotation.set(0, 0, 0)); roboFace.map = RF[o.face || 'n']; sweat.visible = !!o.sweat; };
  const roboHold = (obj, side, off = [0, -2.9, 0.6]) => { robo.updateMatrixWorld(true); obj.visible = true; obj.position.copy(K.wpos(rArm[side], off)).sub(WB); };
  const glassR = Gp(W); { mk(new THREE.CylinderGeometry(0.3, 0.22, 0.7, 14), glassM, 0, 0, 0, glassR, false); }
  const bags = Gp(W); { mk(rb(1.6, 1.9, 1.0, 0.1, 2), PM({ color: '#c8a070', roughness: 0.9 }), 0, 0, 0, bags); const bg = mk(new THREE.CapsuleGeometry(0.22, 1.6, 6, 10), PM({ color: '#d8903a', roughness: 0.6 }), 0.3, 1.2, 0, bags); bg.rotation.z = 0.25; mk(new THREE.SphereGeometry(0.45, 12, 10), PM({ color: '#5ac84a', roughness: 0.7 }), -0.35, 1.05, 0.1, bags); box(0.45, 0.9, 0.45, PM({ color: '#ffffff', roughness: 0.4 }), -0.2, 1.1, -0.25, bags); }

  // ================================================================= people extras: old age, glasses, cane, veil, hearts
  const grayHair = KT.hairM('#dcdce2');
  const AGE = new Map();
  for (const c of [pip, rosa]) { const hs = []; c.head.traverse(m => { if (m.isMesh && m.material && m.material.bumpMap && m.material.sheen > 0 && m.material !== c.faceMat && m.material !== c.skinM) hs.push([m, m.material]); });
    const gl = new THREE.Group(); c.head.add(gl); gl.position.set(0, 0.78, 0.74); const fm = PM({ color: '#2a2a2a', metalness: 0.6, roughness: 0.3 }); for (const s of [-1, 1]) { mk(new THREE.TorusGeometry(0.22, 0.04, 8, 24), fm, s * 0.3, 0, 0, gl, false); mk(new THREE.CircleGeometry(0.2, 20), glassM, s * 0.3, 0, -0.01, gl, false); } box(0.2, 0.04, 0.04, fm, 0, 0.02, 0, gl, false); gl.visible = false;
    AGE.set(c, { hs, gl }); }
  const age = (c, on) => { const a = AGE.get(c); a.hs.forEach(([m, mat]) => (m.material = on ? grayHair : mat)); a.gl.visible = !!on; };
  const cane = Gp(W); { const cm = PM({ color: '#6a3a1a', roughness: 0.4, clearcoat: 0.6 }); rod(V(0, 0, 0), V(0, 3.2, 0), 0.1, cm, cane); const hk = mk(new THREE.TorusGeometry(0.35, 0.1, 8, 16, PI), cm, 0.35, 3.2, 0, cane); void hk; }
  C3.all.forEach(c => c.root.updateMatrixWorld(true));
  const veil = new THREE.Group(); rosa.head.add(veil); veil.position.set(0, 1.35, -0.2);
  { const vm = PM({ color: '#ffffff', roughness: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, sheen: 1 }); const v = mk(new THREE.CylinderGeometry(0.6, 1.5, 3.0, 24, 1, true, PI * 0.15, PI * 1.7), vm, 0, -1.4, -0.35, veil, false); v.rotation.y = PI; const cr = mk(new THREE.TorusGeometry(0.75, 0.12, 8, 24), PM({ color: '#ffffff', roughness: 0.6 }), 0, 0, 0, veil); cr.rotation.x = PI / 2; for (let k = 0; k < 8; k++) mk(new THREE.SphereGeometry(0.15, 8, 6), PM({ color: k % 2 ? '#ff7ab8' : '#fff2a8' }), Math.cos(k / 8 * PI * 2) * 0.75, 0.08, Math.sin(k / 8 * PI * 2) * 0.75, veil, false); }
  const bouquet = Gp(W); for (let k = 0; k < 7; k++) mk(new THREE.SphereGeometry(0.3, 10, 8), PM({ color: ['#ff5a8a', '#ffffff', '#ffb0d0'][k % 3], roughness: 0.6 }), Math.cos(k) * 0.3, (k % 2) * 0.2, Math.sin(k) * 0.3, bouquet, false);
  const bow2 = new THREE.Group(); pip.body.add(bow2); bow2.position.set(0, 3.75, 0.62); { const bt = PM({ color: '#1a1a1a', roughness: 0.3, clearcoat: 1 }); for (const s of [-1, 1]) { const c = mk(new THREE.ConeGeometry(0.2, 0.4, 10), bt, s * 0.2, 0, 0, bow2, false); c.rotation.z = s * PI / 2; } }
  const heartTex = canvasTex(128, 128, (g) => { g.fillStyle = '#ff4a8a'; g.shadowColor = '#ff9ac0'; g.shadowBlur = 14; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(4, 64, 24, 8, 64, 38); g.bezierCurveTo(104, 8, 124, 64, 64, 108); g.fill(); });
  const hearts = []; for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); W.add(s); hearts.push(s); }
  const heartsAt = (x, y, z, t) => hearts.forEach((s, i) => { s.visible = true; const q = (t * 0.6 + i / hearts.length) % 1; s.position.set(x + Math.sin(i * 2.3 + t) * 2.2, y + q * 4, z + Math.cos(i * 1.7) * 1.2); const k = 0.6 + 0.5 * Math.sin(q * PI); s.scale.set(k, k, k); s.material.opacity = Math.sin(q * PI); });

  // ================================================================= per-shot reset + helpers
  const toggles = [robo, glassR, bags, cane, bouquet, ...hearts];
  const P0 = (t, o = {}) => { R0(t, o); const site = o.site || 'in';
    toggles.forEach(g => (g.visible = false)); veil.visible = false; bow2.visible = false; age(pip, 0); age(rosa, 0);
    ship.visible = site === 'in'; lotG.visible = site !== 'in'; xs.visible = site === 'night' || site === 'day'; lot.visible = site !== 'night'; nightG.visible = site === 'night'; obsG.visible = site === 'obs';
    lampsIn.forEach(l => (l.visible = site === 'in')); lampsObs.forEach(l => (l.visible = site === 'obs'));
    winMQ.emissiveIntensity = site === 'night' ? 1.6 : 0.25; engGlow.forEach(g => (g.visible = site === 'night'));
    PODS.forEach(p => { p.userData.pv.rotation.x = 0; p.userData.scr.map = podZ; }); dispM.map = dispN; shut.forEach((s, i) => (s.position.y = 6.5 + i)); lever.rotation.x = -0.5;
    obsG.userData.rk.forEach(r => (r.rotation.x = 0)); noTears(); C3.all.forEach(c => c.root.rotation.set(0, 0, 0)); };
  const spp = (x, z, y = 0.05) => gp(SP[0] + x, SP[1] + z, y);
  const exP = (x, z, y = 0.05) => gp(EXP[0] + x, EXP[1] + z, y);
  const SL = (x, y, z) => [SP[0] + x, y, SP[1] + z];
  const XL = (x, y, z) => [EXP[0] + x, y, EXP[1] + z];
  const BEDY = 2.35;
  const lie = (c, i, t, expr = 'blink', sit = 0) => { const p = PODS[i].position; P(c, { pos: spp(p.x, p.z + 2.2), rot: 0, t }); c.root.rotation.x = -PI / 2 * (1 - sit); c.root.position.y += BEDY + sit * 0.1; LV(c, t, expr); c.armL.rotation.x = 0; c.armR.rotation.x = 0; };
  const SLEEP = [[mayor, 0], [chef, 1], [nana, 3], [tiko, 4], [gus, 5], [lulu, 6], [fig, 8], [rosa, 7]];
  const sleepers = (t, skip = []) => SLEEP.forEach(([c, i]) => { if (!skip.includes(c)) lie(c, i, t); });
  const openPod = (i, q) => { PODS[i].userData.pv.rotation.x = -easeOut(clamp(q)) * 1.3; if (q > 0) PODS[i].userData.scr.map = podA; };
  const openShut = (q) => shut.forEach((s, i) => (s.position.y = 6.5 + i + easeOut(clamp(q * 1.6 - i * 0.1)) * 8));
  const ov2 = (...fs) => (ctx, lt, W2, H2, SC) => fs.forEach(f => f && f(ctx, lt, W2, H2, SC));
  const at2 = (k, f) => (ctx, lt, W2, H2, SC) => { if (lt > k) f(ctx, lt - k, W2, H2, SC); };
  const redF = (ctx, lt, W2, H2) => { ctx.save(); ctx.fillStyle = `rgba(200,0,0,${0.18 + 0.1 * Math.abs(Math.sin(lt * 20))})`; ctx.fillRect(0, 0, W2, H2); ctx.restore(); };
  const flashF = (k0) => (ctx, lt, W2, H2) => { const a = clamp(1 - (lt - k0) * 6); if (lt < k0 || a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(255,250,235,${a * 0.85})`; ctx.fillRect(0, 0, W2, H2); ctx.restore(); };
  const shS = (x, z, span, o) => sht('spaceS', [SP[0] + x, 0, SP[1] + z], span, { noSnow: true, fogR: [300, 1600], ...o });
  const shX = (x, z, span, o, light = 'morning') => sht(light, [EXP[0] + x, 0, EXP[1] + z], span, { noSnow: true, fogR: light === 'spaceS' ? [3000, 8000] : [160, 900], ...o });
  const k01 = (a, b, c) => (b - a) / (c - a);
  const old = (c, x, z, rot, t, o = {}) => { P(c, { pos: exP(x, z, o.y ?? OF + 0.05), rot, t, sit: !!o.sit }); age(c, 1); LV(c, t, o.expr || 'smile'); if (!o.sit) { c.root.rotation.x = 0.18; } };
  // ================================================================= SHOTS
  const PIP = 2, NB = 7;
  // L0 — In this spaceship, everybody sleeps for a hundred and twenty years.
  S(0, shX(-4, 0, 90, { set(lt, u, t) { P0(t, { site: 'night' }); }, cam: dyn(lin(XL(-50, -6, 42), XL(-40, -4, 37), XL(-8, 9, 0), XL(2, 10, 0), 46, 44), { punch: 0.15 }), overlay: cap('IN THIS SPACESHIP...', 0.17, 0.85, '#9adfff') }, 'spaceS'));
  S(tw(0, 3), shS(0, 0, 40, { set(lt, u, t) { P0(t); sleepers(t); lie(pip, PIP, t); }, cam: dyn(lin(SL(-22, 8, 6.5), SL(-17, 7.5, 6), SL(4, 2.5, -4), SL(8, 2.5, -4), 52, 48), { punch: 0.2, whip: 4 }), overlay: ov2(cap('EVERYBODY SLEEPS...', 0.17, 0.85), at2(k01(tw(0, 3), tw(0, 7), tw(1)), big('120 YEARS', '#9adfff', 0.66, 1.8, -0.04))) }));
  // L1 — I woke up ninety years early.
  S(tw(1), shS(0, 0, 30, { set(lt, u, t) { P0(t); sleepers(t); openPod(PIP, (t - tw(1)) / 0.4); const s = clamp((t - tw(1) - 0.2) / 0.3); lie(pip, PIP, t, s > 0.5 ? 'shock' : 'blink', s); }, cam: dyn(lin(SL(-6.5, 7.6, 7.5), SL(-6, 7.2, 6.8), SL(-2, 4.2, -1.5), SL(-2, 4.6, -1.5), 46, 42), { punch: 0.3, shake: 0.4, at: 0.3 }), overlay: cap('I WOKE UP...', 0.17, 0.95) }));
  S(tw(1, 3), shS(0, 0, 30, { set(lt, u, t) { P0(t); sleepers(t); openPod(PIP, 1); lie(pip, PIP, t, 'shock', 1); dispM.map = lt > 0.12 ? dispR : (Math.floor(t * 12) % 2 ? dispR : dispN); }, cam: dyn(lin(SL(-2, 8, 9), SL(-2, 8.4, 8), SL(-2, 10.3, -5), SL(-2, 10.3, -5), 58, 54), { punch: 0.4, shake: 0.5, at: 0 }), overlay: redF }));
  // L2 — Alone. Just me... and a robot bartender.
  S(tw(2), shS(0, 0, 50, { set(lt, u, t) { P0(t); sleepers(t); openPod(PIP, 1); P(pip, { pos: spp(-2, 6.5), rot: 0, t }); LV(pip, t, 'sad'); }, cam: dyn(lin(SL(-2, 14, 15), SL(-2, 13.5, 13.5), SL(-2, 0, 2), SL(-2, 0, 2), 52, 48), { punch: 0.15 }), overlay: big('ALONE.', '#ffffff', 0.3, 2.0) }));
  S(tw(2, 3), shS(BR2[0], 0, 30, { set(lt, u, t) { P0(t); roboAt(SP[0] + BR2[0] + 0.5, SP[1] + BR2[1] - 2.4, 0, t, { face: 'happy' }); roboHead.rotation.z = Math.sin(t * 3) * 0.12; rArm[1].rotation.x = -1.3 + Math.sin(t * 9) * 0.25; rArm[0].rotation.x = -1.1; rArm[0].rotation.z = 0.3 + Math.sin(t * 9) * 0.2; roboHold(glassR, 1); P(pip, { pos: spp(BR2[0] - 2.5, BR2[1] + 2.4, 0.15), rot: PI - 0.4, t, sit: true }); LV(pip, t, 'tired'); }, cam: dyn(lin(SL(BR2[0] + 5, 6.4, 9.5), SL(BR2[0] + 4, 6.4, 8.5), SL(BR2[0] - 0.5, 6, -2), SL(BR2[0] - 0.5, 6.2, -2), 48, 46), { punch: 0.25, whip: 6 }), overlay: cap('...AND A ROBOT BARTENDER.', 0.17, 0.66, '#ff9ad8') }));
  // L3 — So I woke up my neighbor. She was furious.
  S(tw(3), shS(0, 0, 30, { set(lt, u, t) { P0(t); sleepers(t); openPod(PIP, 1); const p = PODS[NB].position; P(pip, { pos: spp(p.x + 2.6, p.z + 5.4), rot: -PI / 2 - 0.5, t }); LV(pip, t, 'grin'); pip.armL.rotation.x = -1.3 - clamp((t - tw(3, 2)) / 0.2) * 0.4; pip.armL.rotation.z = -0.3; }, cam: dyn(lin(SL(-9, 5.6, -5), SL(-8.2, 5.4, -5), SL(0, 3.4, -6), SL(0, 3.6, -6), 50, 46), { punch: 0.25, whip: 5 }), overlay: cap('SO I WOKE UP MY NEIGHBOR.', 0.17, 0.66) }));
  S(tw(3, 6), shS(0, 0, 30, { set(lt, u, t) { P0(t); sleepers(t, [rosa]); openPod(PIP, 1); openPod(NB, 1); lie(rosa, NB, t, 'angry', clamp((t - tw(3, 6)) / 0.2)); rosa.root.position.y += Math.abs(Math.sin(t * 30)) * 0.05; }, cam: dyn((u) => { const e = hd(rosa); return { p: [e.x + 0.4, e.y + 0.3, e.z + 4.6 - u * 0.8], l: [e.x, e.y - 0.6, e.z], fov: 44 }; }, { punch: 0.45, shake: 0.6, at: 0 }), overlay: ov2(redF, big('FURIOUS.', '#ff3a3a', 0.66, 1.6, -0.05)) }));
  // L4 — But then, we fell in love. We got married. We grew old together.
  S(tw(4), shS(BR2[0], 0, 30, { set(lt, u, t) { P0(t); roboAt(SP[0] + BR2[0] + 3.5, SP[1] + BR2[1] - 2.6, -0.3, t, { face: 'love' }); P(pip, { pos: spp(BR2[0] - 1.6, BR2[1] + 2.4, 0.15), rot: PI / 2 + 0.25, t, sit: true }); P(rosa, { pos: spp(BR2[0] + 1.6, BR2[1] + 2.4, 0.15), rot: -PI / 2 - 0.25, t, sit: true }); LV(pip, t, 'happy'); LV(rosa, t, 'happy'); heartsAt(SP[0] + BR2[0], 7.5, SP[1] + BR2[1] + 2.4, t); }, cam: dyn(lin(SL(BR2[0] + 0.5, 6.2, 14.5), SL(BR2[0], 6, 13), SL(BR2[0], 5.4, 1.5), SL(BR2[0], 5.6, 1.5), 48, 46), { punch: 0.25, whip: -5 }), overlay: ov2(big('BUT THEN...', '#ffffff', 0.27, 1.3, -0.03), at2(k01(tw(4), tw(4, 3), tw(4, 6)), big('LOVE.', '#ff5a9a', 0.66, 1.9, 0.04))) }));
  S(tw(4, 6), shS(14, -2, 30, { set(lt, u, t) { P0(t); roboAt(SP[0] + 21.5, SP[1] - 2, -PI / 2, t, { face: 'happy' }); rArm[0].rotation.x = -1.4; rArm[1].rotation.x = -1.4; P(pip, { pos: spp(18, -3.6), rot: -PI / 4, t }); P(rosa, { pos: spp(18, -0.4), rot: -3 * PI / 4, t }); bow2.visible = true; veil.visible = true; LV(pip, t, 'happy'); LV(rosa, t, 'happy'); rosa.armR.rotation.x = -1.2; hold(rosa, bouquet, [0, -2.1, 0.5]); sparkAt(SP[0] + 18, 9, SP[1] - 2, t, 1, 24, 4.5, 0.35); }, cam: dyn(lin(SL(4, 5.6, -1.4), SL(5.5, 5.6, -1.7), SL(19, 4.8, -2), SL(19, 5, -2), 48, 46), { punch: 0.3 }), overlay: big('JUST MARRIED!', '#ff7ab8', 0.3, 1.25, -0.04) }));
  S(tw(4, 9), shX(0, 0, 30, { set(lt, u, t) { P0(t, { site: 'obs' }); const rk = obsG.userData.rk; rk.forEach((r, i) => (r.rotation.x = Math.sin(t * 2.2 + i) * 0.09)); old(pip, -2.3, 0.4, PI, t, { sit: true, y: OF + 0.35, expr: 'happy' }); old(rosa, 2.3, 0.4, PI, t, { sit: true, y: OF + 0.35, expr: 'happy' }); [pip, rosa].forEach((c, i) => (c.root.rotation.x = Math.sin(t * 2.2 + i) * 0.09)); }, cam: dyn(lin(XL(-7, OF + 6.5, -5.3), XL(-6.4, OF + 6.3, -5.2), XL(0.5, OF + 3.6, 1), XL(0.5, OF + 3.8, 1), 52, 50), { punch: 0.2 }), overlay: cap('WE GREW OLD TOGETHER.', 0.17, 0.75) }, 'spaceS'));
  // L5 — Ninety years later, we finally opened the big window...
  S(tw(5), shX(0, 0, 30, { set(lt, u, t) { P0(t, { site: 'obs' }); old(rosa, 2.3, 0.4, PI, t, { sit: true, y: OF + 0.35, expr: 'smile' }); const q = clamp(lt * 1.2); old(pip, mix(-2.4, -6.6, q), mix(-0.6, -2.2, q), PI + 0.6, t, { expr: 'smile' }); pip.legL.rotation.x = Math.sin(t * 7) * 0.3; pip.legR.rotation.x = -Math.sin(t * 7) * 0.3; pip.armR.rotation.x = -0.4; hold(pip, cane, [0, -2.2, 0.4]); cane.position.y -= 1.4; }, cam: dyn(lin(XL(-2.5, OF + 5.6, 5.6), XL(-3, OF + 5.4, 5.4), XL(-5, OF + 3.6, -1.5), XL(-6.5, OF + 3.6, -2.5), 54, 52), { punch: 0.2 }), overlay: big('90 YEARS LATER...', '#ffe07a', 0.27, 1.15, -0.03) }, 'spaceS'));
  S(tw(5, 5), shX(0, -10, 40, { set(lt, u, t) { P0(t, { site: 'obs' }); const q = clamp((t - tw(5, 5) - 0.15) / 1.3); lever.rotation.x = -0.5 + clamp(q * 4) * 1.0; openShut(q); old(pip, -7.3, -2.2, PI - 0.4, t, { expr: q > 0.4 ? 'shock' : 'smile' }); pip.armR.rotation.x = -2.0 + clamp(q * 4) * 0.8; old(rosa, 2.3, 0.4, PI, t, { sit: true, y: OF + 0.35, expr: q > 0.4 ? 'shock' : 'smile' }); }, cam: dyn(lin(XL(0.5, OF + 6.8, 5.6), XL(0.2, OF + 6.6, 5.2), XL(-1.5, OF + 4.4, -7), XL(-1.5, OF + 4.6, -7), 56, 52), { punch: 0.2 }), overlay: ov2(cap('WE OPENED THE BIG WINDOW...', 0.17, 0.66), flashF(0.55)) }));
  // L6 — The ship never took off.
  S(tw(6), shX(0, -20, 60, { set(lt, u, t) { P0(t, { site: 'obs' }); openShut(1); lever.rotation.x = 0.5; old(pip, -2.2, -1.5, PI, t, { expr: 'shock' }); old(rosa, 2.2, -1.5, PI, t, { expr: 'shock' }); roboAt(EXP[0] + 30, EXP[1] - 30, 0, t); robo.visible = false; P(gus, { pos: exP(-6, -24), rot: 0.3, t }); LV(gus, t, 'smile'); C3.talk(gus, t, 0, 'smile', 'wave', 1); }, cam: dyn(lin(XL(0, OF + 4.8, 5.6), XL(0, OF + 4.6, 5.2), XL(0, 9.5, -40), XL(0, 10.5, -40), 58, 54), { punch: 0.3 }), overlay: big('NEVER TOOK OFF.', '#ffffff', 0.27, 0.95, -0.03) }));
  S(tw(6, 4), shX(0, -10, 40, { set(lt, u, t) { P0(t, { site: 'obs' }); openShut(1); lever.rotation.x = 0.5; old(pip, -1.5, -4.2, PI, t, { expr: 'shock' }); old(rosa, 1.5, -4.2, PI, t, { expr: 'shock' }); [pip, rosa].forEach(c => { c.root.rotation.x = 0; c.armL.rotation.x = -2.9; c.armR.rotation.x = -2.9; c.armL.rotation.z = -0.55; c.armR.rotation.z = 0.55; }); }, cam: dyn(lin(XL(0, OF + 4.6, -13), XL(0, OF + 4.6, -11.5), XL(0, OF + 4.2, -4), XL(0, OF + 4.2, -4), 48, 44), { punch: 0.5, shake: 0.6, at: 0 }), overlay: null }));
  // L7 — We were parked behind the supermarket the whole time.
  S(tw(7), shX(0, -10, 120, { set(lt, u, t) { P0(t, { site: 'day' }); P(gus, { pos: exP(-6, -24), rot: 0.3, t }); C3.talk(gus, t, 0, 'smile', 'wave', 1); }, cam: dyn(lin(XL(62, 44, 62), XL(56, 40, 56), XL(-2, 4, -10), XL(-2, 5, -12), 46, 44), { punch: 0.15 }), overlay: cap('PARKED BEHIND THE SUPERMARKET...', 0.17, 0.62) }));
  S(tw(7, 5), shX(14, 6, 40, { set(lt, u, t) { P0(t, { site: 'day' }); }, cam: dyn(lin(XL(24, 3.2, 17), XL(22, 4, 15), XL(14, 1.2, 6), XL(16, 7, 2), 50, 48), { punch: 0.3, whip: 5 }), overlay: ov2(cap('...THE WHOLE TIME.', 0.17, 0.85), at2(0.35, big('90 YEARS OF TICKETS', '#ffe07a', 0.64, 0.9, 0.04))) }));
  // L8 — And the robot knew.
  S(tw(8), shX(-14, -34, 40, { set(lt, u, t) { P0(t, { site: 'day' }); const fz = lt > 0.3; roboAt(EXP[0] - 14 + (fz ? 0 : (0.3 - lt) * 6), EXP[1] - 35.4 + (fz ? 0 : -(0.3 - lt) * 3), 0, t, { face: fz ? 'side' : 'happy', sweat: fz }); if (fz) roboHead.rotation.y = 0.5; rArm[0].rotation.x = -0.5; rArm[1].rotation.x = -0.5; roboHold(bags, 0, [0, -3.6, 0.6]); }, cam: dyn(lin(XL(-11, 8.5, -20), XL(-12, 8.4, -22.5), XL(-14, 7, -36), XL(-14, 7.4, -36), 46, 40), { punch: 0.35, at: 0.3 }), overlay: at2(0.3, big('THE ROBOT KNEW.', '#40e8ff', 0.68, 1.3, -0.04)) }));
  // L9 — Follow me, or I'm waking you up too.
  S(tw(9), shX(-14, 12, 40, { set(lt, u, t) { P0(t, { site: 'day' }); P(rosa, { pos: exP(-7, 13.2), rot: 0.5, t }); age(rosa, 1); LV(rosa, t, 'smug'); rosa.root.rotation.x = 0.15; P(pip, { pos: exP(-3.5, 14.2), rot: 0.15, t }); age(pip, 1); C3.talk(pip, t, mouthAt(t), 'grin', t > tw(9, 3) ? 'point' : 'wave', 2); pip.root.rotation.x = 0.12; pip.armL.rotation.x = -0.4; hold(pip, cane, [0, -2.2, 0.4], 'armL'); cane.position.y -= 1.4; }, cam: dyn((u) => { const e = hd(pip); return { p: [e.x - 1.2, e.y + 0.2, e.z + 8.5 - u * 1.4], l: [e.x - 1.6, e.y - 1.6, e.z], fov: 50 }; }, { punch: 0.2 }), overlay: K.follow(0.3) }));

  return K.finalize(['spaceship', 'everybody', 'sleeps', 'hundred', 'twenty', 'years', 'ninety', 'early', 'alone', 'robot', 'bartender', 'neighbor', 'furious', 'love', 'married', 'old', 'window', 'never', 'took', 'off', 'parked', 'supermarket', 'whole', 'knew', 'follow', 'waking']);
}
