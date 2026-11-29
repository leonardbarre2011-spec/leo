// Episode: "In this town, I'm the knocker-up" (v2 style) — the human alarm clock.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, sweat, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, houses, updConfetti, windowMat, lampGlows, V2, textSprite, drawClock } = A;
  const L = lib(A);
  PRESETS.predawn = { top: '#0b1a4a', bot: '#3a4f8f', sun: '#9fb6ff', sunI: 0.9, hs: '#8aa0e0', hg: '#2a3346', hI: 1.6, fog: '#2a3a6e', elev: 0.9, az: -0.6, night: true, exp: 1.32 };
  PRESETS.storm = { top: '#2e3440', bot: '#5f6878', sun: '#c8d0e0', sunI: 0.6, hs: '#9aa4b8', hg: '#3a4030', hI: 1.0, fog: '#4f5664', elev: 0.9, az: 0.6, night: false, exp: 1.05 };
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const txtOv = (txt, x, y, rot = -0.08, size = 1, col = '#ffffff') => (ctx, lt, W, H, SC) => { if (lt > 1.2) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.25 : 1.25 - Math.min(0.25, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 0.9) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 28 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const multiOv = (...ovs) => (ctx, lt, W, H, SC) => ovs.forEach(([t0, f]) => f(ctx, lt - t0, W, H, SC));
  const dark = function () { windowMat.emissiveIntensity = 0; windowMat.color.set('#2a3550'); };

  // ================================================================= window lights (one per house, wake-up effect)
  const SIDE_Z = [56, 40, 24, 8, -8, -24, -56, -72, -88];
  const winLights = [];
  for (const z of SIDE_Z) for (const side of [1, -1]) {
    const key = (side > 0 ? 'R' : 'L') + z; if (!houses[key]) continue;
    const g = prop(new THREE.Group()); scene.add(g); const x = side * 15.33;
    for (const dz of [-3, 3]) { const p = mesh(new THREE.PlaneGeometry(2.0, 1.8), new THREE.MeshBasicMaterial({ color: '#ffd98a' }), x, 3.0, z + dz, g); p.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; const gl = glow('#ffc864', 4, 0.8); gl.position.set(x - side * 0.6, 3.0, z + dz); g.add(gl); }
    winLights.push({ g, x, z, side });
  }
  const lightsOn = (pred) => winLights.forEach(w => { if (pred(w)) w.g.visible = true; });
  // Zzz over sleeping houses
  const zs = Array.from({ length: 24 }, (_, i) => { const s = prop(textSprite(i % 2 ? 'z' : 'Z', '#ffffff', 1)); return s; });
  const zzz = (t, filter = () => true) => { let k = 0; winLights.forEach((w, wi) => { if (!filter(w) || w.g.visible) return; for (let j = 0; j < 2 && k < zs.length; j++) { const s = zs[k++]; const f = ((t * 0.5 + j * 0.5 + wi * 0.13) % 1); s.visible = true; s.position.set(w.x * 1.05 + Math.sin(t + wi) * 0.4, 9 + f * 5, w.z + j * 1.2); s.scale.setScalar(1.2 + f * 1.4); s.material.opacity = 1 - f; } }); };

  // ================================================================= hero gear: pole, lantern, pea shooter
  const poleG = prop(new THREE.Group()); poleG.position.set(0, -1.95, 0.1); hero.armR.add(poleG);
  const pole = mesh(new THREE.CylinderGeometry(0.07, 0.09, 1, 8).translate(0, -0.5, 0), M('#8a5a2b'), 0, 0, 0, poleG);
  const knob = mesh(new THREE.SphereGeometry(0.18, 10, 8), M('#e7b416', { metalness: 0.6 }), 0, -1, 0, poleG);
  const setPole = (len) => { poleG.visible = true; pole.scale.y = len; knob.position.y = -len; };
  const lantern = prop(new THREE.Group()); lantern.position.set(0, -2.2, 0.2); hero.armL.add(lantern);
  mesh(rb(0.5, 0.7, 0.5, 0.08), new THREE.MeshBasicMaterial({ color: '#ffe3a0' }), 0, -0.3, 0, lantern); mesh(rb(0.6, 0.12, 0.6, 0.04), M('#2b2b2b'), 0, 0.08, 0, lantern); { const gl = glow('#ffc864', 5.5, 0.9); gl.position.y = -0.3; lantern.add(gl); }
  const shooter = prop(mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.0, 12), M('#2a9d8f', { roughness: 0.35 }), 0, 0.25, 1.55, hero.head)); shooter.rotation.x = Math.PI / 2;
  const peas = Array.from({ length: 8 }, () => { const p = prop(mesh(new THREE.SphereGeometry(0.16, 10, 8), M('#6ccf3c'), 0, 0, 0)); scene.add(p); return p; });
  const shoot = (from, to, t, rate = 5) => peas.forEach((p, i) => { const k = (t * rate / peas.length * 2 + i / peas.length) % 1; p.visible = true; p.position.set(mix(from.x, to.x, k), mix(from.y, to.y, k) + Math.sin(k * Math.PI) * 0.6, mix(from.z, to.z, k)); });
  // tap pose: stand at pos facing yaw, arm angle a (rad), tapping
  const tapper = (pos, yaw, t, len = 6, arm = 1.75, rate = 9, face = 'smile', lantern_ = true) => { pose(hero, { pos, rot: yaw, face }); hero.armR.rotation.x = -arm + Math.max(0, Math.sin(t * rate)) * 0.07; setPole(len); if (lantern_) { lantern.visible = true; hero.armL.rotation.x = -0.6; } };

  // ================================================================= props
  const cookies = prop(new THREE.Group()); scene.add(cookies); mesh(new THREE.CylinderGeometry(1.0, 0.8, 0.12, 24), M('#ffffff'), 0, 0, 0, cookies); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const c = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), M('#c98b47'), Math.cos(a) * 0.5, 0.12 + (i % 2) * 0.06, Math.sin(a) * 0.5, cookies); for (const [dx, dz] of [[0.1, 0.05], [-0.08, -0.1]]) mesh(new THREE.SphereGeometry(0.05, 6, 5), M('#3b2a1f'), Math.cos(a) * 0.5 + dx, 0.18 + (i % 2) * 0.06, Math.sin(a) * 0.5 + dz, cookies); }
  const cookieStick = prop(new THREE.Group()); scene.add(cookieStick); mesh(new THREE.CylinderGeometry(0.06, 0.06, 7, 8), M('#8a5a2b'), 0, 0, 0, cookieStick); mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16), M('#c98b47'), 0, 3.6, 0.1, cookieStick).rotation.x = Math.PI / 2;
  const alarmClock = (parent) => { const g = new THREE.Group(); (parent || scene).add(g); mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 20), M('#e63946'), 0, 0, 0, g).rotation.x = Math.PI / 2; const f = mesh(new THREE.CircleGeometry(0.45, 20), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 0, 0.21, g); for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#e7b416', { metalness: 0.6 }), s * 0.36, 0.5, 0, g); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), M('#222'), s * 0.3, -0.6, 0, g); mesh(new THREE.BoxGeometry(0.05, 0.3, 0.02), M('#111'), 0, 0.13, 0.22, g); mesh(new THREE.BoxGeometry(0.22, 0.05, 0.02), M('#111'), 0.1, 0, 0.22, g); return g; };
  const handClocks = crowd.map(c => { const g = prop(new THREE.Group()); c.armR.add(g); g.position.set(0, -2.15, 0.4); alarmClock(g); return g; });
  const stall = prop(new THREE.Group()); scene.add(stall); mesh(rb(5, 2.4, 2, 0.12), M('#8a5a2b'), 0, 1.2, 0, stall); for (let i = 0; i < 6; i++) { const c = alarmClock(stall); c.position.set(-1.9 + i * 0.75, 2.95, 0.2); }
  const stallSign = L.board(5, 1.5, (g, w, h) => { g.fillStyle = '#fff6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c1121f'; g.font = '700 74px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ALARM CLOCKS $5', w / 2, h / 2 + 4); });
  const bigPhone = (draw) => { const g = prop(new THREE.Group()); scene.add(g); mesh(rb(3.4, 6.2, 0.35, 0.3), M('#1b1b1b', { roughness: 0.3 }), 0, 0, 0, g); mesh(new THREE.PlaneGeometry(3.0, 5.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 460, draw) }), 0, 0, 0.18, g); return g; };
  const firedPhone = bigPhone((g, w, h) => { g.fillStyle = '#f2f2f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = '700 22px Fredoka'; g.textAlign = 'center'; g.fillText('Town Hall', w / 2, 50); g.fillStyle = '#e5e5ea'; g.beginPath(); g.roundRect(16, 120, 200, 120, 22); g.fill(); g.fillStyle = '#1b1b1b'; g.textAlign = 'left'; g.font = '500 24px Fredoka'; g.fillText('hey', 34, 160); g.fillText("ur fired lol", 34, 194); g.fillText('sorry', 34, 226); g.fillStyle = '#8e8e93'; g.font = '500 16px Fredoka'; g.fillText('sent 4:02 AM', 20, 270); });
  const clockBoard = (txt, col = '#ff2a2a') => L.board(4.6, 2.2, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = '700 130px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); });
  const c659 = clockBoard('6:59:59'), c700 = clockBoard('7:00:00', '#3cff7a'), cDead = clockBoard('--:--', '#9aa0aa');
  const tapCount = L.board(4.4, 2.2, (g, w, h) => { g.fillStyle = '#fff6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c1121f'; g.font = '700 110px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('37 TAPS', w / 2, h / 2 + 4); });
  const paradeBanner = L.board(14, 2.4, (g, w, h) => { g.fillStyle = '#e63946'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 96px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BIG PARADE · 10:00', w / 2, h / 2 + 4); });
  const medal = prop(new THREE.Group()); hero.body.add(medal); medal.position.set(0, 3.2, 0.56); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), M('#e7b416', { metalness: 0.7, roughness: 0.25 }), 0, 0, 0, medal).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const r = mesh(rb(0.25, 0.9, 0.04, 0.02), M('#2a6fdb'), s * 0.22, 0.6, -0.02, medal); r.rotation.z = s * 0.35; }
  // storm: rain + a utility pole with sparks
  const rain = L.snow(0, 0, 60, 60, 30, 900); rain.material.color.set('#9ec8ff'); rain.material.size = 0.22;
  const upole = new THREE.Group(); upole.position.set(-9.2, 0, -20); scene.add(upole); mesh(new THREE.CylinderGeometry(0.28, 0.34, 12, 10), M('#6b4a2b'), 0, 6, 0, upole); mesh(rb(4, 0.35, 0.35, 0.05), M('#6b4a2b'), 0, 11, 0, upole);
  const sparks = L.burst(50, '#ffd000', 0.16, 7, 5, 16, 0.6, true);
  // float + balloons for the parade
  const float = prop(new THREE.Group()); scene.add(float); mesh(rb(6, 2, 9, 0.3), M('#ff70a6'), 0, 1.4, 0, float); mesh(rb(6.2, 0.4, 9.2, 0.15), M('#ffd166'), 0, 2.5, 0, float); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.02, 0.02, 4, 4), M('#ffffff'), Math.cos(a) * 2, 4.5, Math.sin(a) * 3, float); mesh(new THREE.SphereGeometry(0.8, 14, 10), M(['#e63946', '#4cc9f0', '#ffd166', '#06d6a0', '#c77dff'][i % 5], { roughness: 0.3 }), Math.cos(a) * 2, 7, Math.sin(a) * 3, float); }
  for (const z of [30, 10, -10, -30]) L.bunting(scene, [-8, 7.2, z], [8, 7.2, z], 18, 1.0);
  // pajama mayor
  const pjMayor = V2.makeChar2({ skin: '#e8b48a', shirt: '#a8d8ff', pants: '#a8d8ff', hair: 'short', hairColor: '#8a8a8a', shoes: '#c77dff', sole: '#c77dff', belt: false, face: 'shock' }); prop(pjMayor.root);
  { const cap = new THREE.Group(); cap.position.set(0, 1.35, 0); pjMayor.head.add(cap); const cn = mesh(new THREE.ConeGeometry(0.85, 2.2, 20), M('#2a6fdb'), 0.15, 0.9, -0.2, cap); cn.rotation.z = -0.5; mesh(new THREE.SphereGeometry(0.3, 12, 10), M('#ffffff'), 1.05, 1.6, -0.2, cap); mesh(new THREE.TorusGeometry(0.82, 0.16, 8, 24), M('#ffffff'), 0, 0, 0, cap).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(2.02, 0.1, 1.02), M('#ffffff'), 0, 2.3 + i * 0.45, 0, pjMayor.body); }
  // hero asleep in the bedroom
  const R0 = [400, 0, 0];
  const heroBed = (t, face = 'sleep') => { pose(hero, { pos: [0, 0, 0], rot: 0, face }); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(R0[0] + 1.5, 3.4, R0[2] - 0.7); };
  const garyBed = (t, face = 'sleep') => { pose(gary, { pos: [0, 0, 0], rot: 0, face }); gary.root.rotation.set(-Math.PI / 2, 0, 0); gary.root.position.set(R0[0] + 1.5, 3.4, R0[2] - 0.7); };
  const zzzAt = (p, t) => A.zz.forEach((s, i) => { const k = ((t * 0.8 + i / 3) % 1); s.visible = true; s.position.set(p[0] + k * 1.5, p[1] + 1.5 + k * 2.5, p[2] + 0.6); s.scale.setScalar(0.5 + k * 0.9); s.material.opacity = 1 - k; });

  // ================================================================= shots
  const pre = (o) => ({ light: 'predawn', center: [10, 0, 10], span: 50, after: dark, ...o });
  const day = (o) => ({ light: 'day', center: [0, 0, 0], span: 50, ...o });
  const RW = (z) => [9.4, 0.3, z];   // where Max stands to tap a right-side house at z
  // L0 I'm the knocker-up
  S(0, pre({ set(lt, u, t) { tapper(RW(24), Math.PI / 2, t, 6.2); zzz(t); }, cam: cam([2, 5, 36], [3, 4.6, 32], [10, 5, 24], 55) }));
  S(tw(0, 5), pre({ set(lt, u, t) { tapper(RW(24), Math.PI / 2, t, 6.2); }, cam: cam([11, 4, 31], [11.3, 4.1, 30.5], [13.5, 4, 24], 50), overlay: txtOv('TAP', 0.55, 0.3, 0.1) }));
  // L1 yes that's a real job, stop laughing
  S(tw(1), pre({ set(lt, u, t) { tapper(RW(24), Math.PI / 2 - 0.9, t, 6.2, 0.3); hero.setFace('frown'); }, cam: headCam(hero, 4.4, 0.6, 0, 44) }));
  S(tw(1, 5), pre({ set(lt, u, t) { crowd.slice(0, 4).forEach((c, i) => pose(c, { pos: [-3 + i * 2.6, 0.1, 18], rot: 0.15 * (1.5 - i), face: 'grin', cheer: 3, t: t + i })); }, cam: cam([1, 5, 31], [1, 5, 29], [0.9, 4, 18], 55), shake: 0.15 }));
  // L2 before alarm clocks...
  S(tw(2), pre({ set(lt, u, t) { zzz(t); }, cam: u => ({ p: [mix(-6, 6, u), 26, 40], l: [0, 4, 0], fov: 60 }) }));
  S(tw(2, 9), pre({ set(lt, u, t) { tapper(RW(8), Math.PI / 2, t, 6.2); zzz(t, w => Math.abs(w.z - 8) > 1); }, cam: cam([2, 3.5, 16], [3, 3.8, 15], [9.5, 4.5, 8], 55) }));
  // L3 that someone is me
  S(tw(3), pre({ set(lt, u, t) { tapper(RW(8), Math.PI / 2 - 0.9, t, 6.2, 0.4, 0, 'grin'); hero.armR.rotation.x = -0.4; }, cam: headCam(hero, 5.5, 0.8, -0.6, 50) }));
  // L4 every morning at four with a very long pole
  S(tw(4), pre({ set(lt, u, t) { drawClock(4, 0); }, cam: () => ({ p: [-8, 17, -36], l: [-19.4, 18, -40], fov: 40 }) }));
  S(tw(4, 4), pre({ set(lt, u, t) { pose(hero, { pos: [7.6, 0.3, mix(30, 18, u)], rot: Math.PI, face: 'smile', walk: 1.4, t }); hero.armR.rotation.x = -0.25; setPole(6.2); poleG.rotation.x = 0.0; lantern.visible = true; hero.armL.rotation.x = -0.6; zzz(t); }, cam: cam([0, 3.5, 12], [0.5, 3.6, 11], [7.6, 4.5, 24], 55) }));
  S(tw(4, 11), pre({ set(lt, u, t) { tapper(RW(-8), Math.PI / 2, t, 6.2, 1.6); }, cam: cam([3, 4, 0], [3.4, 4.2, -0.5], [12, 6, -8], 58), dramatic: true }));
  // L5 tap tap tap, on every window
  for (let i = 0; i < 3; i++) S(tw(5, i), pre({ set(lt, u, t) { const z = [24, 8, -8][i]; tapper(RW(z), Math.PI / 2, t, 6.2, 1.75, 14); lightsOn(w => w.side > 0 && (w.z > z || (w.z === z && lt > 0.25))); zzz(t, w => w.side > 0); }, cam: [cam([4, 3, z0(24) + 9], [4.5, 3.2, z0(24) + 8], [13, 4.5, 24], 52), cam([12, 9, 14], [12.2, 9, 13.5], [15, 3.5, 8], 50), cam([3, 5, -16], [3.5, 5, -15], [13, 4, -8], 55)][i], overlay: txtOv('TAP', [0.5, 0.35, 0.6][i], [0.25, 0.2, 0.28][i], [-0.1, 0.12, -0.05][i]) }));
  function z0(z) { return z; }
  S(tw(5, 3), pre({ set(lt, u, t) { lightsOn(w => w.side > 0 && w.z >= -8); lightsOn(w => w.side < 0 && w.z > 40 - u * 60); zzz(t); }, cam: u => ({ p: [mix(-4, 4, u), 22, 64], l: [0, 2, 10], fov: 58 }) }));
  // L6 grandma wakes on the first tap, pays in cookies
  const G = [-15.3, 0.3, 24 - 0.5];
  S(tw(6), pre({ set(lt, u, t) { tapper([-9.4, 0.3, 24], -Math.PI / 2, t, 6.2); lightsOn(w => w.side < 0 && w.z === 24 && lt > 0.15); }, cam: cam([-2, 4, 30], [-2.5, 4.2, 29], [-12, 4, 24], 55), overlay: txtOv('TAP', 0.4, 0.25) }));
  S(tw(6, 7), pre({ set(lt, u, t) { lightsOn(w => w.side < 0 && w.z === 24); pose(grandma, { pos: [-14.4, 0.3, 24], rot: Math.PI / 2, face: 'grin' }); grandma.armR.rotation.x = -1.3; grandma.armL.rotation.x = -1.3; cookies.visible = true; cookies.position.copy(wpos(grandma.armR, [0.9, -2.0, 0.7])); pose(hero, { pos: [-11.2, 0.3, 21.8], rot: -Math.PI / 2 + 0.5, face: 'grin' }); setPole(6.2); hero.armR.rotation.x = -0.3; }, cam: cam([-8.2, 4.8, 28.5], [-8.6, 4.8, 28], [-14.2, 4.2, 24], 50) }));
  // L7 mayor at seven, not one second later
  const MAYZ = -24;
  S(tw(7), { light: 'dawn', center: [10, 0, -24], span: 40, after: dark, set(lt, u, t) { tapper(RW(MAYZ), Math.PI / 2, t, 6.2, 1.75, 0); hero.setFace('tired'); c659.visible = true; c659.position.set(7.4, 7.6, MAYZ + 1.5); c659.rotation.y = Math.PI / 2 + 0.6; }, cam: cam([1, 5, -14], [1.5, 5.2, -15], [9, 6, -23], 52) });
  S(tw(7, 9), { light: 'dawn', center: [10, 0, -24], span: 40, after: dark, set(lt, u, t) { const on = lt > 0.35; const b = on ? c700 : c659; b.visible = true; b.position.set(0, 4, 60); b.rotation.y = 0; }, cam: () => ({ p: [0, 4, 66], l: [0, 4, 60], fov: 46 }), flash: false, overlay: (ctx, lt, W, H, SC) => { if (lt > 0.35) txtOv('TAP', 0.5, 0.28, -0.06, 1, '#3cff7a')(ctx, lt - 0.35, W, H, SC); } });
  // L8 Gary needs 37 taps
  S(tw(8), { light: 'dawn', center: [10, 0, 40], span: 40, after: dark, set(lt, u, t) { tapper(RW(40), Math.PI / 2, t, 6.2, 1.75, 16); hero.setFace('tired'); }, cam: cam([2, 4, 48], [2.5, 4.1, 47], [10, 5, 40], 55), overlay: multiOv([0, txtOv('TAP', 0.35, 0.22, -0.1, 0.7)], [0.25, txtOv('TAP', 0.62, 0.3, 0.1, 0.7)], [0.5, txtOv('TAP', 0.45, 0.36, -0.05, 0.7)]) });
  S(tw(8, 3), { light: 'dawn', center: [10, 0, 40], span: 40, after: dark, set(lt, u, t) { tapCount.visible = true; tapCount.position.set(0, 4, 60); }, cam: cam([0, 4, 66], [0, 4, 65], [0, 4, 60], 46), flash: true });
  // L9-10 for Gary I use this: a pea shooter
  S(tw(9), { light: 'dawn', center: [10, 0, 40], span: 40, after: dark, set(lt, u, t) { pose(hero, { pos: RW(40), rot: Math.PI / 2 - 1.2, face: 'wink' }); hero.armR.rotation.x = -1.4; shooter.visible = lt > 0.5; }, cam: headCam(hero, 4.6, 0.4, 0, 44) });
  S(tw(10), { light: 'dawn', center: [10, 0, 40], span: 40, after: dark, set(lt, u, t) { pose(hero, { pos: RW(40), rot: Math.PI / 2, face: 'open' }); hero.head.rotation.x = -0.15; shooter.visible = true; const m = wpos(shooter, [0, 1.0, 0]); shoot(m, new THREE.Vector3(15.4, 5.6, 40 - 3), t, 6); }, cam: cam([5, 5, 33], [5.5, 5.2, 33.5], [12, 5.5, 39], 52) });
  // L11 a salesman with alarm clocks
  const SAL = [-4, 0, 6];
  const salesman = (t, face = 'grin') => { stall.visible = true; stall.position.set(...SAL); stallSign.visible = true; stallSign.position.set(SAL[0], 4.6, SAL[2] + 1.05); pose(oldMan, { pos: [SAL[0], 0.1, SAL[2] - 2], rot: 0, face, wave: true, t }); };
  S(tw(11), day({ center: SAL, set(lt, u, t) { salesman(t); }, cam: cam([2, 4.5, 18], [1, 4.6, 16], [-4, 3.5, 5], 52) }));
  S(tw(11, 9), day({ center: SAL, set(lt, u, t) { salesman(t); }, cam: () => ({ p: [SAL[0] + 1, 4.2, SAL[2] + 5], l: [SAL[0], 3.1, SAL[2]], fov: 46 }) }));
  // L12 everybody bought one
  S(tw(12), day({ center: SAL, set(lt, u, t) { salesman(t); crowd.forEach((c, i) => { pose(c, { pos: [-9 + (i % 4) * 4, 0.1, 14 + Math.floor(i / 4) * 3], rot: (i % 3 - 1) * 0.4, face: 'grin' }); c.armR.rotation.x = -1.3; handClocks[i].visible = true; }); }, cam: cam([0, 5, 30], [0, 5.5, 27], [-3, 4, 12], 58) }));
  // L13 nobody needed me anymore
  S(tw(13), day({ center: [8, 0, 8], set(lt, u, t) { pose(hero, { pos: RW(8), rot: Math.PI, face: 'sad' }); setPole(6.2); hero.armR.rotation.x = -0.1; }, cam: cam([8.5, 7, 0], [8.8, 6.5, 1], [9.4, 3, 8], 46), dramatic: true }));
  // L14 fired by text
  S(tw(14), day({ set(lt, u, t) { firedPhone.visible = true; firedPhone.position.set(0, 4, 60); }, cam: cam([0, 4, 66.5], [0, 4, 65.5], [0, 4, 60], 48), flash: true }));
  S(tw(14, 3), day({ center: [8, 0, 8], set(lt, u, t) { pose(hero, { pos: RW(8), rot: Math.PI - 0.4, face: 'sad' }); hero.armR.rotation.x = -1.3; }, cam: headCam(hero, 3.8, 0.4, 0, 42), dramatic: true }));
  // L15 parade morning, storm knocks out the power
  const stormFx = (t) => { rain.update(t, 0, 0); const fl = (Math.floor(t * 3) % 7 === 0); };
  S(tw(15), { light: 'storm', center: [0, 0, 0], span: 50, after: dark, set(lt, u, t) { rain.update(t, 0, 10); paradeBanner.visible = true; paradeBanner.position.set(0, 9.5, 0); }, cam: cam([3, 5, 24], [2, 5.5, 21], [0, 6, 0], 58) });
  S(tw(15, 9), { light: 'storm', center: [-9, 0, -20], span: 40, after: dark, set(lt, u, t) { rain.update(t, -9, -20); sparks.update((lt * 1.6) % 0.6, [-9.2, 11.2, -20]); }, cam: cam([-2, 6, -10], [-2.5, 6.5, -11], [-9, 10, -20], 55), flash: true, shake: 0.5 });
  // L16 every alarm clock died
  S(tw(16), { light: 'storm', center: [0, 0, 0], span: 40, after: dark, set(lt, u, t) { cDead.visible = true; cDead.position.set(0, 4, 60); }, cam: cam([0, 4, 66], [0, 4, 65.2], [0, 4, 60], 46) });
  // L17 the whole town overslept
  S(tw(17), { light: 'dawn', center: [0, 0, 0], span: 60, after: dark, set(lt, u, t) { zzz(t); }, cam: u => ({ p: [mix(-10, 10, u), 24, 50], l: [0, 4, -4], fov: 60 }) });
  // L18 parade in ten minutes
  S(tw(18), day({ center: [-20, 10, -40], set(lt, u, t) { drawClock(9, 50); }, cam: cam([-6, 16, -32], [-7, 17, -33], [-19.4, 18, -40], 40), dramatic: true }));
  // L19 the longest pole
  S(tw(19), day({ center: [0, 0, 30], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 34], rot: Math.PI, face: 'frown' }); hero.armR.rotation.x = -0.15; setPole(mix(6, 22, easeOut(clamp(lt / 0.8)))); hero.armR.rotation.x = -1.2; }, cam: cam([9, 5, 42], [8.5, 5.2, 41.5], [0, 5, 32], 60) }));
  S(tw(19, 4), day({ center: [0, 0, 30], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 34], rot: Math.PI, face: 'grin' }); hero.armR.rotation.x = -1.4; setPole(22); }, cam: cam([7, 3, 42], [6.5, 3.3, 41], [0, 7, 30], 62) }));
  // L20 tap x5, a hundred windows in one run
  const run = (t, z, side) => { pose(hero, { pos: [0, 0.1, z], rot: side > 0 ? Math.PI / 2 : -Math.PI / 2, face: 'frown' }); hero.armR.rotation.x = -1.62 + Math.max(0, Math.sin(t * 22)) * 0.06; setPole(13); };
  for (let i = 0; i < 5; i++) S(tw(20, i), day({ center: [0, 0, 0], set(lt, u, t) { const z = [40, 24, 8, -8, -24][i]; run(t, z, i % 2 ? -1 : 1); lightsOn(w => w.z >= z); zzz(t, w => w.z < z); }, cam: [cam([-6, 5, 52], [-5.5, 5, 50], [6, 5, 40], 58), cam([6, 4, 32], [5.5, 4, 31], [-6, 5, 24], 56), cam([-5, 10, 2], [-5.5, 10, 2.5], [8, 4, 8], 58), cam([5, 3, 0], [4.5, 3.1, -0.5], [-7, 5, -8], 56), cam([-3, 6, -14], [-3.2, 6, -15], [8, 5, -24], 58)][i], shake: 0.25, overlay: txtOv('TAP', [0.4, 0.6, 0.45, 0.58, 0.5][i], [0.24, 0.3, 0.2, 0.26, 0.22][i], [-0.12, 0.1, -0.06, 0.14, -0.08][i], 1.15) }));
  S(tw(20, 5), day({ center: [0, 0, 0], set(lt, u, t) { run(t, mix(-30, -60, u), 1); lightsOn(() => true); }, cam: u => ({ p: [0, 30, mix(40, 10, u)], l: [0, 0, mix(-10, -40, u)], fov: 60 }) }));
  // L21 pea shooter for Gary
  S(tw(21), day({ center: [10, 0, 40], set(lt, u, t) { pose(hero, { pos: RW(40), rot: Math.PI / 2, face: 'open' }); shooter.visible = true; shoot(wpos(shooter, [0, 1.0, 0]), new THREE.Vector3(15.4, 5.6, 37), t, 9); }, cam: cam([4, 5, 46], [4.5, 5.2, 45.5], [12, 5.5, 39], 52), shake: 0.2 }));
  S(tw(21, 3), { light: 'day', room: true, center: R0, span: 20, set(lt, u, t) { garyBed(t, lt < 0.25 ? 'sleep' : 'shock'); if (lt > 0.25) { gary.root.rotation.x = -Math.PI / 2 + Math.min(1.1, (lt - 0.25) * 6); gary.root.position.y += 0.6; } peas.forEach((p, i) => { const k = ((t * 3 + i / 8) % 1); p.visible = true; p.position.set(R0[0] - 3 + k * 4.2, 6 - k * 2.4, R0[2] - 7.6 + k * 1.4); }); }, cam: cam([R0[0] + 6, 6.5, R0[2] + 1], [R0[0] + 5.5, 6.5, R0[2] + 0.5], [R0[0] + 1.5, 4.0, R0[2] - 5.5], 55), shake: 0.2 });
  // L22 everybody made it; the mayor in pajamas
  const parade = (t, u) => { float.visible = true; float.position.set(0, 0, mix(20, 8, u)); crowd.forEach((c, i) => pose(c, { pos: [(i % 2 ? 1 : -1) * 4.5, 0.1, mix(30, 18, u) - Math.floor(i / 2) * 3], rot: Math.PI, face: 'grin', walk: 1.6, t: t + i * 0.2 })); updConfetti(t, [0, 0, 10], true); };
  S(tw(22), day({ center: [0, 0, 10], set(lt, u, t) { parade(t, u); pose(grandma, { pos: [8.8, 0.3, 4], rot: -Math.PI / 2, face: 'grin', cheer: 2, t }); pose(gary, { pos: [-8.8, 0.3, 4], rot: Math.PI / 2, face: 'grin', wave: true, t }); }, cam: cam([0, 6, -6], [0, 7, -9], [0, 3, 14], 62) }));
  S(tw(22, 3), day({ center: [0, 0, 10], set(lt, u, t) { parade(t, 0.5); pose(pjMayor, { pos: [4.5, 0.1, 5], rot: Math.PI, face: lt < 0.6 ? 'shock' : 'grin', wave: true, t }); }, cam: headCam(pjMayor, 6, 0.6, -0.8, 52) }));
  // L23 official town alarm again
  S(tw(23), day({ center: [0, 0, 10], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 4], rot: Math.PI, face: 'grin' }); medal.visible = true; pose(pjMayor, { pos: [0, 0.1, 1.6], rot: 0, face: 'grin' }); pjMayor.armR.rotation.x = -1.3; updConfetti(t, [0, 0, 4], true); }, cam: cam([7, 5, 3], [6.5, 5, 3], [0, 4.4, 2.8], 50) }));
  // L24 one problem
  S(tw(24), day({ center: [0, 0, 10], set(lt, u, t) { pose(hero, { pos: [0, 0.1, 4], rot: Math.PI, face: lt < 0.6 ? 'tired' : 'sleep' }); medal.visible = true; hero.head.rotation.z = Math.sin(t * 2) * 0.12; }, cam: headCam(hero, 4.2, 0.3, 0, 44) }));
  // L25 who wakes me up?
  S(tw(25), { light: 'predawn', room: true, center: R0, span: 20, after: dark, set(lt, u, t) { heroBed(t); zzzAt([R0[0] + 1.5, 4.6, R0[2] - 6], t); }, cam: cam([R0[0] + 6, 7, R0[2] + 3], [R0[0] + 5, 6.6, R0[2] + 2], [R0[0] + 1.5, 3.5, R0[2] - 5], 55), dramatic: true });
  // L26 grandma, with cookies
  S(tw(26), { light: 'dawn', room: true, center: R0, span: 20, after: dark, set(lt, u, t) { heroBed(t, lt > 0.5 ? 'grin' : 'sleep'); if (lt > 0.5) hero.root.rotation.x = -Math.PI / 2 + 0.7; cookieStick.visible = true; cookieStick.position.set(R0[0] - 3, 6 + Math.max(0, Math.sin(t * 10)) * 0.2, R0[2] - 7.4); cookieStick.rotation.set(0.9, 0, 0.3); pose(grandma, { pos: [R0[0] - 3, 0, R0[2] - 11], rot: 0, face: 'grin' }); }, cam: cam([R0[0] + 6, 5.2, R0[2] + 3], [R0[0] + 5.5, 5.2, R0[2] + 2.5], [R0[0] - 1, 5, R0[2] - 6.5], 58), overlay: multiOv([0, txtOv('TAP', 0.3, 0.25, -0.1, 0.8)], [0.3, txtOv('TAP', 0.5, 0.2, 0.08, 0.8)]) });

  // per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { drawClock(7, 0); poleG.rotation.set(0, 0, 0); st.call(this, lt, u, t); };
  });

  return { emph: ['knocker-up', 'real', 'job', 'laughing', 'alarm', 'clocks', 'me', 'four', 'pole', 'tap', 'window', 'grandma', 'cookies', 'mayor', 'seven', 'second', 'gary', 'thirty-seven', 'taps', 'pea', 'shooter', 'salesman', 'bought', 'nobody', 'fired', 'text', 'parade', 'storm', 'power', 'died', 'overslept', 'ten', 'minutes', 'longest', 'hundred', 'windows', 'pajamas', 'official', 'problem', 'who'] };
}
