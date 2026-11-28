// Episode: "the currency is aura" — v2 style. Max (-400 aura) saves the town from the overheating Aura Tower.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, oldMan, crowd, sweat, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, updConfetti } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  PRESETS.overheat = { top: '#3a1150', bot: '#c04a8a', sun: '#ffb0e0', sunI: 1.6, hs: '#d9a0ff', hg: '#5a3060', hI: 1.25, fog: '#8a3a7a', elev: 0.7, az: 0.5, night: false, exp: 1.12 };
  PRESETS.dusk = { top: '#2a2f7a', bot: '#ff9a6a', sun: '#ffb27a', sunI: 1.6, hs: '#c4a8e8', hg: '#6a5040', hI: 1.0, fog: '#d88a7a', elev: 0.25, az: 0.9, night: false, exp: 1.1 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const chest = (c) => { const e = new THREE.Vector3(); c.torso.updateWorldMatrix(true, true); c.torso.getWorldPosition(e); return e; };
  const txtBoard = (w, h, bg, lines) => L.board(w, h, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, c, y]) => { g.font = `700 ${s}px Fredoka`; g.fillStyle = c; g.fillText(t, cw / 2, ch * y); }); });
  const fmt = (n) => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('en-US');

  // ================================================================= AURA FX
  const auraShader = (col) => new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(col) }, time: { value: 0 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 col; uniform float time; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ float rim = pow(1.0 - abs(dot(vN, vV)), 1.4);
        float fl = 0.55 + 0.45 * sin(vUv.x * 43.0 + time * 6.0 + vUv.y * 11.0) * sin(vUv.x * 17.0 - time * 4.0 + vUv.y * 5.0);
        float tongue = smoothstep(0.35, 1.0, sin(vUv.x * 25.0 + time * 3.0) * 0.5 + 0.5) * (1.0 - vUv.y);
        float h = smoothstep(0.0, 0.1, vUv.y) * pow(1.0 - vUv.y, 1.3);
        float a = (0.05 + rim * 1.15 + tongue * 0.35) * fl * h * k;
        gl_FragColor = vec4(col * (1.2 + rim), a); }`,
  });
  const auraGeo = new THREE.CylinderGeometry(1.95, 1.55, 8, 32, 1, true).translate(0, 4, 0);
  const pTex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  function makeAura(col) {
    const a = { g: prop(new THREE.Group()), col }; scene.add(a.g);
    a.mat = auraShader(col); a.shell = new THREE.Mesh(auraGeo, a.mat); a.shell.frustumCulled = false; a.g.add(a.shell);
    a.mat2 = auraShader(col); a.shell2 = new THREE.Mesh(auraGeo, a.mat2); a.shell2.scale.set(1.35, 1.15, 1.35); a.g.add(a.shell2);
    a.glows = [2.0, 3.6, 5.0].map(y => { const s = glow(col, 4.5, 0.55); s.position.y = y; a.g.add(s); return s; });
    const N = 50; a.pos = new Float32Array(N * 3); a.seed = Array.from({ length: N }, (_, i) => [Math.random() * 6.28, 0.6 + Math.random() * 1.4, Math.random(), 0.6 + Math.random()]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a.pos, 3)); a.geo = geo;
    a.pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: pTex, color: col, size: 0.32, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); a.pts.frustumCulled = false; a.g.add(a.pts);
    // level: 0 none .. 1 normal .. 3 huge
    a.set = (c, level, t) => {
      if (level <= 0.01) { a.g.visible = false; return; }
      a.g.visible = true; const p = c.root.position; a.g.position.set(p.x, p.y, p.z);
      const s = 0.75 + level * 0.35; a.shell.scale.set(s, 0.8 + level * 0.25, s); a.shell2.scale.set(s * 1.4, 0.9 + level * 0.3, s * 1.4);
      a.mat.uniforms.time.value = t; a.mat2.uniforms.time.value = t * 0.8 + 3; a.mat.uniforms.k.value = Math.min(1.6, 0.5 + level * 0.45); a.mat2.uniforms.k.value = Math.min(1.0, level * 0.3);
      a.glows.forEach((g, i) => { g.scale.setScalar((3 + level * 2.2) * (1 + 0.08 * Math.sin(t * 6 + i))); g.material.opacity = Math.min(0.85, 0.2 + level * 0.25); });
      for (let i = 0; i < a.seed.length; i++) { const [ang, r, ph, sp] = a.seed[i]; const k = (t * 0.45 * sp + ph) % 1; const rr = r * (0.8 + level * 0.35); a.pos[i * 3] = Math.cos(ang + t * 0.7) * rr; a.pos[i * 3 + 1] = k * (6 + level * 2.5); a.pos[i * 3 + 2] = Math.sin(ang + t * 0.7) * rr; }
      a.geo.attributes.position.needsUpdate = true; a.pts.material.size = 0.22 + level * 0.12; a.pts.material.opacity = Math.min(1, 0.4 + level * 0.3);
    };
    return a;
  }
  // counters above heads
  function makeCounter() {
    const c = { cv: document.createElement('canvas'), last: '' }; c.cv.width = 512; c.cv.height = 128; c.g = c.cv.getContext('2d');
    c.tex = new THREE.CanvasTexture(c.cv); c.tex.colorSpace = THREE.SRGBColorSpace;
    c.spr = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: c.tex, transparent: true, depthWrite: false, fog: false }))); c.spr.scale.set(4.4, 1.1, 1); scene.add(c.spr);
    c.set = (ch, val, color, scale = 1, extra = 0) => {
      const txt = fmt(val) + ' ✦'; const key = txt + color;
      if (key !== c.last) { const g = c.g; g.clearRect(0, 0, 512, 128); g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#1b1b1b'; g.strokeText(txt, 256, 66); g.fillStyle = color; g.fillText(txt, 256, 66); c.tex.needsUpdate = true; c.last = key; }
      const p = ch.root.position; c.spr.visible = true; c.spr.position.set(p.x, p.y + 7.6 * (ch.root.scale.y || 1) + extra, p.z); c.spr.scale.set(4.4 * scale, 1.1 * scale, 1);
    };
    return c;
  }
  const pops = [0, 1, 2].map(() => makeCounter());
  const popText = (i, txt, color, pos, k) => { const c = pops[i]; const g = c.g; if (c.last !== txt) { g.clearRect(0, 0, 512, 128); g.font = '700 80px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#1b1b1b'; g.strokeText(txt, 256, 66); g.fillStyle = color; g.fillText(txt, 256, 66); c.tex.needsUpdate = true; c.last = txt; } if (k < 0 || k > 1.2) return; c.spr.visible = true; c.spr.position.set(pos[0], pos[1] + k * 2.5, pos[2]); const s = Math.min(1, k * 6) * 1.15; c.spr.scale.set(4.6 * s, 1.15 * s, 1); c.spr.material.opacity = 1 - Math.max(0, k - 0.8) / 0.4; };

  const cast = [hero, mayor, gary, grandma, oldMan, ...crowd];
  const AU = new Map(cast.map((c, i) => [c, makeAura(['#bfc4cc', '#ffd23f', '#5dffa0', '#ff8fd0', '#7ac8ff', '#ff6b6b', '#ffd166', '#c77dff', '#4cc9f0', '#ff9f1c', '#06d6a0', '#f72585', '#9bff6a'][i])]));
  const CN = new Map(cast.map(c => [c, makeCounter()]));
  const BASE = new Map(cast.map((c, i) => [c, [-400, 9000000, 1200, 85000, 47000, 3200, 860, 15400, 2100, 640, 7800, 12000, 990][i]]));
  const show = (c, t, level = 1, val = null, color = null, counter = true) => { AU.get(c).set(c, level, t); if (counter) { const v = val ?? BASE.get(c); CN.get(c).set(c, v, color || (v < 0 ? '#ff5a5a' : '#ffe14d')); } };
  // hero's personal raincloud
  const rain = prop(new THREE.Group()); scene.add(rain); { const cm = M('#8d96a8', { roughness: 1 }); for (const [x, y, s] of [[0, 0, 1.2], [-0.9, -0.15, 0.9], [0.9, -0.1, 0.95], [0.3, 0.45, 0.8]]) mesh(new THREE.SphereGeometry(s, 12, 9), cm, x, y, 0, rain); }
  const drops = Array.from({ length: 10 }, () => { const d = mesh(rb(0.08, 0.35, 0.08, 0.03), M('#7fb8ff'), 0, 0, 0, rain); return d; });
  const cloud = (c, t) => { rain.visible = true; const p = c.root.position; rain.position.set(p.x + Math.sin(t * 1.3) * 0.2, p.y + 9.4, p.z); drops.forEach((d, i) => { const k = (t * 1.4 + i / 10) % 1; d.position.set(((i * 37) % 10) / 10 * 2.2 - 1.1, -0.6 - k * 3.5, ((i * 53) % 10) / 10 * 1.2 - 0.6); }); };

  // streams of aura particles from a -> b
  const streams = Array.from({ length: 14 }, () => { const n = 40, pos = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const p = prop(new THREE.Points(geo, new THREE.PointsMaterial({ map: pTex, size: 0.55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); p.frustumCulled = false; scene.add(p); return { p, pos, geo, n }; });
  let si = 0; const resetStreams = () => { si = 0; };
  const stream = (a, b, t, col, arc = 3, speed = 0.9) => { const s = streams[si++ % streams.length]; s.p.visible = true; s.p.material.color.set(col); for (let i = 0; i < s.n; i++) { const k = (t * speed + i / s.n) % 1; const w = Math.sin(k * Math.PI); s.pos[i * 3] = mix(a.x, b.x, k) + Math.sin(i * 2.3 + t * 3) * 0.25 * w; s.pos[i * 3 + 1] = mix(a.y, b.y, k) + w * arc; s.pos[i * 3 + 2] = mix(a.z, b.z, k) + Math.cos(i * 1.7 + t * 3) * 0.25 * w; } s.geo.attributes.position.needsUpdate = true; };

  // purple lightning (instanced segments)
  const NB = 160; const bolt = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1, 0.22), new THREE.MeshBasicMaterial({ color: '#e7a6ff', fog: false }), NB); bolt.frustumCulled = false; prop(bolt); scene.add(bolt);
  const boltGlow = Array.from({ length: 6 }, () => { const g = glow('#c56bff', 14, 0.9); prop(g); scene.add(g); return g; });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  const lightning = (t, from, n = 6, reach = 30) => {
    bolt.visible = true; const r = rand(Math.floor(t * 14) * 7 + 3); let k = 0;
    for (let b = 0; b < n && k < NB - 10; b++) {
      let p = new THREE.Vector3(...from); const a = r() * 6.28, el = -0.2 - r() * 0.8; const dir = new THREE.Vector3(Math.cos(a), el, Math.sin(a)).normalize();
      const segs = 9, L0 = reach / segs; boltGlow[b % 6].visible = true; boltGlow[b % 6].position.copy(p).addScaledVector(dir, reach * 0.5);
      for (let i = 0; i < segs; i++) { const q = p.clone().addScaledVector(dir, L0).add(new THREE.Vector3((r() - 0.5) * 3, (r() - 0.5) * 3, (r() - 0.5) * 3)); const d = q.clone().sub(p); _q.setFromUnitVectors(_up, d.clone().normalize()); _v.copy(p).add(q).multiplyScalar(0.5); _s.set(1, d.length(), 1); _m.compose(_v, _q, _s); bolt.setMatrixAt(k++, _m); p = q; }
    }
    for (; k < NB; k++) { _m.makeScale(0, 0, 0); bolt.setMatrixAt(k, _m); }
    bolt.instanceMatrix.needsUpdate = true;
  };

  // ================================================================= THE AURA TOWER (on main street)
  const T0 = [0, 0, -75], CORE = new THREE.Vector3(0, 13, -75);
  const tower = new THREE.Group(); tower.position.set(...T0); scene.add(tower);
  mesh(new THREE.CylinderGeometry(7, 7.6, 4, 40), M('#efe2c8'), 0, 2, 0, tower);
  mesh(new THREE.CylinderGeometry(7.7, 7.7, 0.5, 40), M('#d62828'), 0, 4.1, 0, tower);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 22, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.22, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = 15; tower.add(glass);
  const coreMat = auraShader('#b06bff'); const core = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 21, 32, 1, true).translate(0, -10.5, 0), coreMat); core.position.y = 25.5; core.scale.y = 1; tower.add(core);
  const coreIn = mesh(new THREE.CylinderGeometry(2.2, 2.2, 21, 24), new THREE.MeshBasicMaterial({ color: '#c890ff', transparent: true, opacity: 0.55, fog: false }), 0, 15, 0, tower); coreIn.castShadow = false;
  for (const y of [5, 11, 17, 23]) { const r = mesh(new THREE.TorusGeometry(4.4, 0.35, 10, 40), M('#e7b416', { metalness: 0.6, roughness: 0.3 }), 0, y, 0, tower); r.rotation.x = Math.PI / 2; }
  mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.2, 40), M('#efe2c8'), 0, 26.4, 0, tower);
  const orb = mesh(new THREE.SphereGeometry(2.6, 24, 16), new THREE.MeshBasicMaterial({ color: '#e0b8ff', fog: false }), 0, 29.5, 0, tower);
  const orbGlow = glow('#c56bff', 22, 0.9); orbGlow.position.y = 29.5; tower.add(orbGlow);
  const towerSign = txtBoard(8, 1.8, '#2b1a4a', [['✦ AURA TOWER ✦', 90, '#ffe14d', 0.55]]);
  // scanner arch at the door (front = +z)
  const arch = new THREE.Group(); arch.position.set(0, 0, 7.8); tower.add(arch);
  for (const x of [-2, 2]) mesh(rb(0.6, 5, 0.6, 0.1), M('#c9ced6', { metalness: 0.4 }), x, 2.5, 0, arch);
  mesh(rb(4.6, 0.7, 0.7, 0.1), M('#c9ced6', { metalness: 0.4 }), 0, 5.2, 0, arch);
  const lampMat = new THREE.MeshBasicMaterial({ color: '#3cff7a' }); mesh(new THREE.SphereGeometry(0.35, 12, 8), lampMat, 0, 5.75, 0, arch);
  mesh(rb(2.6, 3.8, 0.2, 0.05), M('#3b2a5a'), 0, 1.9, -0.6, arch);
  const scr1 = txtBoard(2.4, 1.2, '#10172a', [['SCANNING…', 60, '#3cff7a', 0.5]]), scr2 = txtBoard(2.4, 1.2, '#10172a', [['NO ONE', 70, '#3cff7a', 0.33], ['DETECTED', 70, '#3cff7a', 0.72]]);
  const towerFx = (t, heat = 0) => {
    towerSign.visible = true; towerSign.position.set(T0[0], 3.0, T0[2] + 7.7);
    coreMat.uniforms.time.value = t * (1 + heat * 2); coreMat.uniforms.k.value = 1.2 + heat; coreMat.uniforms.col.value.set(heat > 0.5 ? '#ff4fd8' : '#b06bff');
    coreIn.material.color.set(heat > 0.5 ? '#ff8ad8' : '#c890ff'); orbGlow.scale.setScalar(22 + Math.sin(t * (4 + heat * 20)) * (2 + heat * 8));
    tower.position.set(T0[0] + (heat > 0.5 ? Math.sin(t * 61) * 0.15 : 0), 0, T0[2] + (heat > 0.5 ? Math.cos(t * 53) * 0.15 : 0));
  };
  const screen = (b) => { b.visible = true; b.position.set(T0[0] + 2.4, 3.6, T0[2] + 8.3); b.rotation.y = -0.2; };

  // ================================================================= other sets
  // aura mart with sliding doors (in front of house L8, facing +x)
  const mart = new THREE.Group(); mart.position.set(-14.6, 0, 8); mart.rotation.y = Math.PI / 2; scene.add(mart);
  mesh(rb(11, 7.5, 0.6, 0.1), M('#f4efe6'), 0, 3.75, 0, mart); mesh(new THREE.BoxGeometry(11.2, 0.5, 0.8), M('#2a6fdb'), 0, 7.4, 0.1, mart);
  const martSign = txtBoard(7, 1.6, '#2a6fdb', [['AURA MART', 96, '#ffffff', 0.55]]);
  const doorL = mesh(rb(2.2, 4.8, 0.15, 0.05), new THREE.MeshStandardMaterial({ color: '#bfe4f7', transparent: true, opacity: 0.55, roughness: 0.05 }), -1.1, 2.4, 0.4, mart);
  const doorR = mesh(rb(2.2, 4.8, 0.15, 0.05), new THREE.MeshStandardMaterial({ color: '#bfe4f7', transparent: true, opacity: 0.55, roughness: 0.05 }), 1.1, 2.4, 0.4, mart);
  mesh(rb(4.8, 0.3, 0.5, 0.05), M('#9aa3ad'), 0, 4.95, 0.4, mart); L.planter(mart, -4, 0, 1.0, 2.4); L.planter(mart, 4, 0, 1.0, 2.4);
  const martFx = (open) => { doorL.position.x = -1.1 - open * 2; doorR.position.x = 1.1 + open * 2; martSign.visible = true; martSign.position.set(-14.1, 6.0, 8); martSign.rotation.y = Math.PI / 2; };
  // bakery interior (grandma)
  const BK = [600, 0, -600]; L.interior(BK[0], BK[2], 24, 20, 8, { lamps: [[-6, -4], [6, -4], [0, 3]] });
  const counter = new THREE.Group(); counter.position.set(BK[0], 0, BK[2] - 3); scene.add(counter);
  mesh(rb(12, 2.6, 2.2, 0.12), M('#a0703c'), 0, 1.3, 0, counter); mesh(new THREE.BoxGeometry(12.2, 0.2, 2.4), M('#f3ead8'), 0, 2.7, 0, counter);
  { const r = rand(4); for (let i = 0; i < 9; i++) { const l = mesh(new THREE.CapsuleGeometry(0.4, 0.9, 6, 12), M(['#d9a05b', '#c98b47', '#e2b36f'][i % 3]), -4.6 + i * 1.15, 3.15, (r() - 0.5) * 0.8, counter); l.rotation.z = Math.PI / 2; l.rotation.y = (r() - 0.5) * 0.6; } }
  const price = txtBoard(6, 2.2, '#3b2a1f', [['BREAD', 80, '#ffe14d', 0.32], ['50 AURA', 90, '#ffffff', 0.72]]), priceFree = txtBoard(6, 2.2, '#3b2a1f', [['BREAD', 80, '#ffe14d', 0.32], ['FREE ♥', 90, '#7dffb0', 0.72]]);
  L.banner(scene, BK[0] - 8, 7.6, BK[2] - 9.7, 0, 'FRESH\nBREAD', '#c0392b'); L.banner(scene, BK[0] + 8, 7.6, BK[2] - 9.7, 0, 'BAKED\nDAILY', '#2a6fdb');
  const bread = prop(new THREE.Group()); scene.add(bread); { const l = mesh(new THREE.CapsuleGeometry(0.45, 1.0, 6, 12), M('#d9a05b'), 0, 0, 0, bread); l.rotation.z = Math.PI / 2; }
  // plug room (inside the tower)
  const PR = [-600, 0, -600]; L.interior(PR[0], PR[2], 18, 16, 9, { doors: false, lamps: [[-4, -3], [4, -3]] });
  const socket = new THREE.Group(); socket.position.set(PR[0], 0, PR[2] - 7.85); scene.add(socket);
  mesh(rb(7, 8, 0.6, 0.3), M('#f4f4f4'), 0, 4.5, 0, socket); for (const x of [-1.3, 1.3]) mesh(rb(0.7, 2.2, 0.3, 0.1), M('#222'), x, 4.5, 0.25, socket);
  const hazard = L.board(9, 1.4, (g, w, h) => { g.fillStyle = '#ffd000'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; for (let x = -h; x < w; x += 60) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 30, h); g.lineTo(x + 30 + h, 0); g.lineTo(x + h, 0); g.fill(); } g.fillStyle = '#fff'; g.fillRect(w / 2 - 210, 20, 420, h - 40); g.fillStyle = '#c1121f'; g.font = '700 60px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAIN AURA PLUG', w / 2, h / 2 + 2); });
  const plug = prop(new THREE.Group()); scene.add(plug);
  mesh(rb(3.6, 3.6, 2.6, 0.5), M('#e63946', { roughness: 0.4 }), 0, 0, 0, plug); for (const x of [-1.3, 1.3]) mesh(rb(0.5, 1.8, 0.2, 0.05), M('#d4af37', { metalness: 0.8 }), x, 0, -1.8, plug);
  const cable = mesh(new THREE.CylinderGeometry(0.55, 0.55, 14, 16), M('#2b2b2b'), 0, 0, 8.3, plug); cable.rotation.x = Math.PI / 2;
  // moon with a face
  const moon = prop(new THREE.Group()); scene.add(moon);
  mesh(new THREE.SphereGeometry(16, 32, 20), new THREE.MeshBasicMaterial({ color: '#f4f2e6', fog: false }), 0, 0, 0, moon);
  { const f = canvasTex(256, 256, (g) => { g.lineCap = 'round'; g.strokeStyle = '#4a4536'; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 92); g.lineTo(108, 108); g.moveTo(196, 92); g.lineTo(148, 108); g.stroke(); g.fillStyle = '#4a4536'; g.beginPath(); g.ellipse(88, 128, 12, 16, 0, 0, 7); g.ellipse(168, 128, 12, 16, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(92, 196); g.quadraticCurveTo(128, 168, 164, 196); g.stroke(); g.fillStyle = 'rgba(160,150,120,0.35)'; for (const [x, y, r] of [[60, 60, 14], [200, 180, 18], [70, 200, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); const fm = mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: f, transparent: true, fog: false }), 0, 0, 16.2, moon); }
  { const g = glow('#fff8d8', 90, 0.6); moon.add(g); }
  // street decor
  L.stringLights(scene, [-8, 7.5, -40], [8, 7.5, -40], 22, 1.4); L.stringLights(scene, [-8, 7.5, -10], [8, 7.5, -10], 22, 1.4); L.bunting(scene, [-8, 7.2, -25], [8, 7.2, -25], 18, 1.0); L.bunting(scene, [-8, 7.2, 5], [8, 7.2, 5], 18, 1.0);
  for (const [x, z] of [[11, -60], [-11, -58], [11, -90], [-11, -92]]) L.cherryTree(scene, x, z, 0.9);
  const partyBunt = [L.bunting(scene, [-8, 7.2, -55], [8, 7.2, -55], 18, 1.0)];

  // ================================================================= people helpers
  const STREET = (i) => [(i % 2 ? 4.5 : -4.5) + (i % 3 - 1) * 1.2, 0.1, -30 - Math.floor(i / 2) * 3.5];
  const walkers = (t, face = 'smile', lvl = 1) => crowd.forEach((c, i) => { const p = STREET(i); pose(c, { pos: p, rot: (i % 2 ? -0.6 : 0.6) + Math.PI * (i % 4 === 0 ? 1 : 0), face }); show(c, t, lvl); });
  const heroLoser = (c, t) => { show(c, t, 0.35, -400); cloud(c, t); };
  // hero translucency for the class photo
  const heroMats = []; hero.root.traverse(o => { if (o.material && o !== hero.faceMesh && !o.isSprite) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); heroMats.push(...[].concat(o.material)); } });
  let ghostK = 1; const ghost = (k) => { if (k === ghostK) return; ghostK = k; heroMats.concat([hero.faceMat]).forEach(m => { m.transparent = k < 1 || m === hero.faceMat; m.opacity = k; m.depthWrite = k >= 1; m.needsUpdate = true; }); };

  const sh = (light, center, o = {}) => ({ light, center, span: 40, ...o });
  const day = (o) => sh('day', [0, 0, -20], o);

  // ================================================================= L0 the currency is aura
  S(0, day({ center: [0, 0, -30], set(lt, u, t) { walkers(t, 'grin'); pose(mayor, { pos: [0, 0.1, -36], rot: 0, face: 'smile' }); show(mayor, t, 1.8); towerFx(t); },
    cam: cam([3, 6, -4], [2, 5, -10], [0, 4, -36], 62) }));
  S(tw(0, 6), day({ center: [0, 0, -30], set(lt, u, t) { pose(crowd[2], { pos: [0, 0.1, -30], rot: 0, face: 'grin', cheer: 2, t }); show(crowd[2], t, 1.6 + Math.sin(t * 3) * 0.2); }, cam: headCam(crowd[2], 6.5, 0.5, -0.8, 55), flash: true }));
  // L1 bread / rent
  S(tw(1), sh('cozy', BK, { room: true, set(lt, u, t) { price.visible = true; price.position.set(BK[0], 6.4, BK[2] - 9.6); pose(grandma, { pos: [BK[0] + 1, 0, BK[2] - 5.4], rot: 0, face: 'smile' }); pose(crowd[4], { pos: [BK[0] - 0.5, 0, BK[2] + 1.5], rot: Math.PI, face: 'grin' }); show(crowd[4], t, 1, BASE.get(crowd[4]) - (lt > 0.6 ? 50 : 0)); resetStreams(); stream(chest(crowd[4]), chest(grandma), t, '#ff70a6', 1.5); popText(0, '-50 ✦', '#ff7a7a', [BK[0] - 0.5, 7.8, BK[2] + 1.5], lt - 0.6); },
    cam: cam([BK[0] + 7, 5, BK[2] + 8], [BK[0] + 6, 5, BK[2] + 7], [BK[0], 4, BK[2] - 2], 58) }));
  S(tw(1, 5), day({ center: [16, 0, 24], set(lt, u, t) { pose(oldMan, { pos: [14.6, 0.1, 24], rot: -Math.PI / 2, face: 'grin' }); pose(crowd[0], { pos: [10.5, 0.1, 24], rot: Math.PI / 2, face: 'tired' }); show(crowd[0], t, 1, 3200 - (lt > 0.5 ? 2000 : 0)); show(oldMan, t, 1.2); resetStreams(); stream(chest(crowd[0]), chest(oldMan), t, '#ff6b6b', 1.2, 1.3); popText(0, '-2,000 ✦', '#ff7a7a', [10.5, 7.6, 24], lt - 0.5); },
    cam: cam([7, 5, 31], [8, 5, 30], [12.5, 4, 24], 55) }));
  // L2 cool -> up
  S(tw(2), day({ center: [0, 0, 0], set(lt, u, t) { const k = clamp(lt / 0.8); pose(crowd[6], { pos: [0, 0.1 + Math.sin(k * Math.PI) * 4, 0], rot: 0, face: 'grin', armsUp: 1.5 }); crowd[6].root.rotation.x = -k * Math.PI * 2; show(crowd[6], t, 1 + (lt > 0.8 ? 1.2 : 0), 860 + (lt > 0.8 ? 500 : 0)); popText(0, '+500 ✦', '#7dffb0', [0, 8.5, 0], lt - 0.8); },
    cam: cam([5, 4, 12], [4, 4.5, 11], [0, 4, 0], 55) }));
  S(tw(2, 7), day({ center: [0, 0, 0], set(lt, u, t) { pose(crowd[6], { pos: [0, 0.1, 0], rot: 0.3, face: 'grin', cheer: 2.5, t }); show(crowd[6], t, 2.3, 1360); }, cam: headCam(crowd[6], 6, 0.6, -0.5, 55), flash: true }));
  // L3 cringe -> down
  S(tw(3), day({ center: [0, 0, 0], set(lt, u, t) { const k = easeOut(clamp((lt - 0.2) / 0.3)); pose(crowd[7], { pos: [0, 0.1, 2 * k], rot: 0, face: k > 0.5 ? 'shock' : 'smile', walk: k < 0.5 ? 1.6 : 0, t }); crowd[7].root.rotation.x = k * 1.45; show(crowd[7], t, 1 - k * 0.6, 990 - (k > 0.9 ? 300 : 0)); popText(0, '-300 ✦', '#ff5a5a', [0, 6.5, 3], lt - 0.55); },
    cam: cam([6, 3.5, 11], [5.5, 3, 10], [0, 2.5, 1.5], 55) }));
  S(tw(3, 5), day({ center: [0, 0, 0], set(lt, u, t) { pose(crowd[7], { pos: [0, 0.1, 2], rot: 0, face: 'sad' }); crowd[7].root.rotation.x = 1.45; show(crowd[7], t, 0.4, 690); crowd.slice(0, 4).forEach((c, i) => { pose(c, { pos: [-6 + i * 4, 0.1, -5], rot: 0, face: 'grin' }); show(c, t, 1); }); }, cam: cam([0, 4.5, 14], [0, 4.6, 13], [0, 2.5, 0], 60), tint: 'rgba(255,60,60,0.08)' }));
  // L4 mayor 9 million, glows in the dark
  S(tw(4), day({ center: [0, 0, -36], set(lt, u, t) { pose(mayor, { pos: [0, 0.1, -36], rot: 0, face: 'tired' }); show(mayor, t, 1.8); towerFx(t); }, cam: cam([2, 4.5, -26], [1.5, 4.6, -27.5], [0, 4.5, -36], 50) }));
  S(tw(4, 6), sh('night', [0, 0, -36], { set(lt, u, t) { pose(mayor, { pos: [0, 0.1, -36], rot: 0, face: 'tired' }); show(mayor, t, 2.4); towerFx(t); }, cam: cam([5, 3, -27], [4, 3.2, -28], [0, 4.5, -36], 52) }));
  // L5 Max, -400
  const HOME = [7.2, 0.3, 14];
  S(tw(5), day({ center: [7, 0, 14], set(lt, u, t) { pose(hero, { pos: HOME, rot: -0.5, face: 'smile', wave: true, t }); heroLoser(hero, t); }, cam: headCam(hero, 6.5, 0.4, -0.8, 55) }));
  S(tw(5, 4), day({ center: [7, 0, 14], set(lt, u, t) { pose(hero, { pos: HOME, rot: -0.5, face: 'tired' }); heroLoser(hero, t); }, cam: () => ({ p: [HOME[0] - 2.2, 8.4, HOME[2] + 4.5], l: [HOME[0], 7.6, HOME[2]], fov: 46 }), dramatic: true }));
  // L6 automatic doors
  const MD = [-13.9, 0.3, 8];
  S(tw(6), day({ center: [-12, 0, 8], set(lt, u, t) { const k = clamp(lt / 0.9); pose(crowd[1], { pos: [mix(-9, -14.5, k), 0.3, 6.8], rot: -Math.PI / 2, face: 'smile', walk: 1.6, t }); show(crowd[1], t, 1); martFx(easeOut(clamp((lt - 0.2) / 0.3))); },
    cam: cam([-5, 4, 13], [-5.5, 4.2, 12], [-13, 3.5, 8], 55) }));
  S(tw(6, 3), day({ center: [-12, 0, 8], set(lt, u, t) { const k = clamp(lt / 0.5); pose(hero, { pos: [mix(-9, -12.9, easeOut(k)), 0.3, 8], rot: -Math.PI / 2, face: lt > 0.5 ? 'shock' : 'smile', walk: k < 1 ? 1.6 : 0, t }); heroLoser(hero, t); martFx(0); if (lt > 0.5) hero.root.position.x += Math.sin((lt - 0.5) * 30) * 0.08 * Math.exp(-(lt - 0.5) * 6); },
    cam: cam([-7, 4.5, 14], [-7.5, 4.6, 13], [-12.5, 4, 8], 50), shake: 0.1 }));
  // L7 class photo
  const photo = (t, flash) => { crowd.slice(0, 7).forEach((c, i) => { pose(c, { pos: [-5.4 + (i % 4) * 3.6 + (i > 3 ? 1.8 : 0), i > 3 ? 1.2 : 0.1, -2 - (i > 3 ? 2.5 : 0)], rot: 0, face: 'grin' }); }); pose(hero, { pos: [3.6, 0.1, -0.4], rot: -0.1, face: 'grin' }); ghost(0.3); };
  S(tw(7), day({ center: [0, 0, -2], set(lt, u, t) { photo(t); }, cam: () => ({ p: [1.5, 4.3, 14], l: [1.2, 4, -2], fov: 52 }), flash: true, polaroid: 'class of 2026' }));
  S(tw(7, 4), day({ center: [0, 0, -2], set(lt, u, t) { photo(t); }, cam: cam([2.2, 4.6, 5.5], [2.6, 4.6, 4.8], [3.6, 4.6, -0.4], 46) }));
  // L8 walked into the Aura Tower by accident, alarm didn't notice (flashback)
  const fb = 'rgba(255,190,120,0.18)';
  S(tw(8), day({ center: T0, set(lt, u, t) { towerFx(t); const z = mix(T0[2] + 16, T0[2] + 8.2, u); pose(hero, { pos: [0.2, 0.1, z], rot: Math.PI, face: 'smile', walk: 1.6, t }); heroLoser(hero, t); headPhones(lt); screen(scr1); }, cam: cam([9, 4, T0[2] + 22], [8, 4.2, T0[2] + 20], [0, 4, T0[2] + 8], 55), tint: fb }));
  function headPhones() {}
  S(tw(8, 10), day({ center: T0, set(lt, u, t) { towerFx(t); pose(hero, { pos: [0.2, 0.1, T0[2] + 7.6], rot: Math.PI, face: 'smile', walk: 1.6, t }); screen(scr2); }, cam: cam([T0[0] + 5.5, 3.8, T0[2] + 12], [T0[0] + 5, 3.8, T0[2] + 11.4], [T0[0] + 2.4, 3.6, T0[2] + 8.3], 42), tint: fb }));
  // L9 how low
  S(tw(9), day({ center: [7, 0, 14], set(lt, u, t) { pose(hero, { pos: HOME, rot: -0.3, face: 'sad' }); heroLoser(hero, t); }, cam: headCam(hero, 4.2, 0.4, 0, 44) }));
  // L10 the tower keeps the town's aura
  S(tw(10), day({ center: T0, set(lt, u, t) { towerFx(t); resetStreams(); crowd.forEach((c, i) => { const p = [(i % 2 ? 1 : -1) * (7 + (i % 3) * 2), 0.1, T0[2] + 16 + Math.floor(i / 2) * 3]; pose(c, { pos: p, rot: Math.PI + (i % 2 ? 0.4 : -0.4), face: 'smile' }); show(c, t, 1); if (i < 6) stream(chest(c), CORE, t + i * 0.3, AU.get(c).col, 4, 0.6); }); },
    cam: cam([0, 6, T0[2] + 44], [0, 10, T0[2] + 36], [0, 14, T0[2]], 60) }));
  // L11 overheating
  S(tw(11), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 0.7); }, cam: cam([6, 3, T0[2] + 22], [5, 4, T0[2] + 20], [0, 18, T0[2]], 60), shake: 0.2 }));
  S(tw(11, 4), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); lampMat.color.set(Math.floor(t * 8) % 2 ? '#ff2a2a' : '#550000'); }, cam: cam([0, 22, T0[2] + 14], [0, 24, T0[2] + 12], [0, 26, T0[2]], 55), shake: 0.4, flash: true }));
  // L12 purple lightning everywhere
  S(tw(12), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); lightning(t, [0, 28, T0[2]], 6, 34); }, cam: cam([-12, 5, T0[2] + 30], [-10, 6, T0[2] + 27], [0, 16, T0[2]], 62), shake: 0.5, flash: true }));
  S(tw(12, 2), sh('overheat', [0, 0, -40], { set(lt, u, t) { towerFx(t, 1); lightning(t + 0.3, [0, 28, T0[2]], 6, 50); walkers(t, 'shock'); }, cam: cam([3, 3, 2], [2.5, 3.5, 0], [0, 10, -60], 66), shake: 0.6 }));
  // L13-14 pulling the aura out of everyone
  const pull = (t, lt, strength = 1) => { resetStreams(); crowd.forEach((c, i) => { const p0 = [(i % 2 ? 1 : -1) * (6 + (i % 3) * 2.5), 0.1, T0[2] + 14 + Math.floor(i / 2) * 3.5]; const lvl = Math.max(0.3, 1.4 - lt * 0.4); pose(c, { pos: [p0[0] * (1 - 0.03 * lt * strength), 0.1, p0[2] - lt * strength * 0.6], rot: Math.PI + (i % 2 ? 0.4 : -0.4), face: 'shock', flail: true, t: t + i }); c.root.rotation.x = -0.35; show(c, t, lvl, BASE.get(c) * (1 - lt * 0.3)); if (i < 8) stream(chest(c), CORE, t + i * 0.2, AU.get(c).col, 2.5, 1.4); }); };
  S(tw(13), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); pull(t, lt); lightning(t, [0, 28, T0[2]], 3, 30); }, cam: cam([14, 4, T0[2] + 34], [12, 4.5, T0[2] + 31], [0, 6, T0[2] + 12], 60), shake: 0.3 }));
  S(tw(13, 7), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); pull(t, lt); }, cam: headCam(crowd[3], 5.5, 1, -0.4, 55), shake: 0.3 }));
  S(tw(14), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); resetStreams(); pose(grandma, { pos: [-6, 0.1, T0[2] + 18], rot: Math.PI - 0.3, face: 'open' }); show(grandma, t, 0.9); stream(chest(grandma), CORE, t, '#ff8fd0', 2, 0.5); pose(gary, { pos: [5, 0.1, T0[2] + 16 - lt * 1.5], rot: Math.PI + 0.3, face: 'shock', flail: true, t }); gary.root.rotation.x = -0.5; show(gary, t, 1.3); stream(chest(gary), CORE, t + 0.4, '#5dffa0', 2, 1.6); },
    cam: cam([0, 5, T0[2] + 30], [0, 5.4, T0[2] + 28], [0, 4.5, T0[2] + 16], 62), shake: 0.25 }));
  // L15 mayor stuck to the wall
  const MW = [0, 9.5, T0[2] + 4.6];
  const mayorWall = (t) => { pose(mayor, { pos: MW, rot: 0, face: 'shock', flail: true, t }); mayor.armL.rotation.z = -2.4 + Math.sin(t * 15) * 0.3; mayor.armR.rotation.z = 2.4 - Math.sin(t * 15) * 0.3; show(mayor, t, 1.6, 9000000 - (t - tw(15)) * 900000); resetStreams(); stream(chest(mayor), CORE, t, '#ffd23f', 0.3, 2); stream(chest(mayor), CORE, t + 0.5, '#ffd23f', 0.3, 2); };
  S(tw(15), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); const k = easeOut(clamp(lt / 0.4)); pose(mayor, { pos: [0, mix(0.1, MW[1], k), mix(T0[2] + 22, MW[2], k)], rot: 0, face: 'shock', flail: true, t }); show(mayor, t, 2.8); if (k >= 1) mayorWall(t); },
    cam: cam([8, 7, T0[2] + 24], [7, 7.5, T0[2] + 22], [0, 8, T0[2] + 6], 55), shake: 0.35 }));
  S(tw(15, 6), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); mayorWall(t); }, cam: headCam(mayor, 5.5, 0.6, -0.3, 50), shake: 0.3 }));
  // L16 nobody could get close
  S(tw(16), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); pull(t, 1.4 + lt, 0.4); mayorWall(t); lightning(t, [0, 28, T0[2]], 3, 30); }, cam: cam([0, 3.5, T0[2] + 40], [0, 4, T0[2] + 37], [0, 6, T0[2] + 10], 58), shake: 0.3 }));
  // L17 except me
  const heroIn = (t, z, walk = 1.4) => { pose(hero, { pos: [0.3, 0.1, z], rot: Math.PI, face: 'smile', walk, t }); heroLoser(hero, t); };
  S(tw(17), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); pull(t, 1.8, 0.4); heroIn(t, T0[2] + 40 - u * 2); }, cam: cam([2, 3.2, T0[2] + 47], [2, 3.4, T0[2] + 45], [0.3, 4.6, T0[2] + 38], 48), dramatic: true }));
  S(tw(17, 1) + 0.35, sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); heroIn(t, T0[2] + 37, 0); hero.setFace('tired'); }, cam: headCam(hero, 4.2, 0.4, 0, 44) }));
  // L18 nothing to pull
  S(tw(18), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); pull(t, 1.8, 0.4); heroIn(t, T0[2] + 30 - u * 3); lightning(t, [0, 28, T0[2]], 2, 26); hero.armL.rotation.z = -0.5; hero.armR.rotation.z = 0.5; }, cam: cam([-9, 4.5, T0[2] + 26], [-8, 4.8, T0[2] + 25], [0.3, 4, T0[2] + 28], 55) }));
  // L19 walked right in; alarm didn't notice me (payoff)
  S(tw(19), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); mayorWall(t); heroIn(t, mix(T0[2] + 14, T0[2] + 8.2, u)); }, cam: cam([6, 3, T0[2] + 20], [5, 3.2, T0[2] + 18.5], [0.3, 4.5, T0[2] + 9], 55) }));
  S(tw(19, 4), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); screen(scr2); lampMat.color.set('#3cff7a'); heroIn(t, T0[2] + 7.8); }, cam: cam([T0[0] + 5.5, 3.8, T0[2] + 12], [T0[0] + 5, 3.8, T0[2] + 11.4], [T0[0] + 2.4, 3.6, T0[2] + 8.3], 42) }));
  S(tw(19, 9), sh('overheat', T0, { set(lt, u, t) { towerFx(t, 1); heroIn(t, T0[2] + 9.5, 0); hero.root.rotation.y = 0.15; hero.setFace('tired'); hero.armL.rotation.z = -0.5; hero.armR.rotation.z = 0.5; }, cam: () => ({ p: [1.4, 4.9, T0[2] + 14], l: [0.3, 4.6, T0[2] + 9.5], fov: 44 }) }));
  // L20 pulled the plug (inside)
  const plugRoom = (t, k) => { hazard.visible = true; hazard.position.set(PR[0], 8.4, PR[2] - 7.6); plug.visible = true; plug.position.set(PR[0], 4.5, PR[2] - 6.2 + k * 3); plug.rotation.set(0, 0, k * 0.2); resetStreams(); if (k < 0.5) lightning(t, [PR[0], 4.5, PR[2] - 7], 3, 8); };
  S(tw(20), sh('overheat', PR, { room: true, set(lt, u, t) { plugRoom(t, 0); pose(hero, { pos: [PR[0] + 0.3, 0, PR[2] - 2.0], rot: Math.PI, face: 'frown' }); hero.armL.rotation.x = -1.4; hero.armR.rotation.x = -1.4; hero.root.rotation.x = -0.15; heroLoser(hero, t); }, cam: cam([PR[0] + 6, 5, PR[2] + 5], [PR[0] + 5, 5, PR[2] + 4], [PR[0], 4.5, PR[2] - 5], 58) }));
  S(tw(20, 2), sh('overheat', PR, { room: true, set(lt, u, t) { const k = easeOut(clamp((lt - 0.15) / 0.35)); plugRoom(t, k); pose(hero, { pos: [PR[0] + 0.3, 0, PR[2] - 2.0 + k * 3], rot: Math.PI, face: 'frown' }); hero.armL.rotation.x = -1.4; hero.armR.rotation.x = -1.4; hero.root.rotation.x = 0.25 * k; heroLoser(hero, t); }, cam: cam([PR[0] - 6, 4, PR[2] + 2], [PR[0] - 5.5, 4.2, PR[2] + 1.5], [PR[0], 4.2, PR[2] - 3], 55), shake: 0.4 }));
  // L21 BOOM
  const boom = prop(mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: '#f2d4ff', transparent: true, opacity: 0.6, fog: false, depthWrite: false, side: THREE.DoubleSide }))); scene.add(boom);
  S(tw(21), sh('day', T0, { set(lt, u, t) { towerFx(t, 0); boom.visible = true; boom.position.copy(CORE); const k = easeOut(clamp(lt / 0.6)); boom.scale.setScalar(2 + k * 70); boom.material.opacity = 0.7 * (1 - k); }, cam: cam([10, 3, T0[2] + 50], [9, 3.5, T0[2] + 48], [0, 14, T0[2]], 62), shake: 0.9, flash: true }));
  // L22 all the aura flew into me
  const heroGlow = (t, lvl, val, col = '#ffe14d') => { const a = AU.get(hero); a.mat.uniforms.col.value.set(col); a.mat2.uniforms.col.value.set('#fff3b0'); a.glows.forEach(g => g.material.color.set(col)); a.pts.material.color.set('#fff8d0'); show(hero, t, lvl, val, '#ffe14d'); };
  S(tw(22), sh('dusk', T0, { set(lt, u, t) { towerFx(t, 0); const p = [0.3, 0.1 + easeOut(u) * 2, T0[2] + 12]; pose(hero, { pos: p, rot: 0, face: 'shock', armsUp: 2.6 }); resetStreams(); for (let i = 0; i < 10; i++) stream(new THREE.Vector3(Math.cos(i) * 2, 6 + i * 2, T0[2] + Math.sin(i) * 2), chest(hero), t + i * 0.13, ['#b06bff', '#ffd23f', '#5dffa0', '#ff8fd0', '#4cc9f0'][i % 5], 3, 1.2); heroGlow(t, 1 + u * 2, mix(-400, 4e9, u * u)); },
    cam: cam([0, 3, T0[2] + 28], [0, 4, T0[2] + 24], [0, 7, T0[2] + 10], 62), shake: 0.3 }));
  S(tw(22, 6), sh('dusk', T0, { set(lt, u, t) { towerFx(t, 0); pose(hero, { pos: [0.3, 2.1, T0[2] + 12], rot: 0, face: 'shock', armsUp: 2.6 }); resetStreams(); for (let i = 0; i < 8; i++) stream(new THREE.Vector3(Math.cos(i) * 2, 8 + i * 2, T0[2] + Math.sin(i) * 2), chest(hero), t + i * 0.13, ['#b06bff', '#ffd23f', '#5dffa0', '#ff8fd0'][i % 4], 3, 1.4); heroGlow(t, 3, mix(4e9, 8e9, u)); }, cam: headCam(hero, 6, 0.6, -0.6, 55), shake: 0.25 }));
  // L23 nine billion
  S(tw(23), sh('dusk', T0, { set(lt, u, t) { pose(hero, { pos: [0.3, 2.1, T0[2] + 12], rot: 0, face: 'grin', armsUp: 2.6 }); heroGlow(t, 3.3, Math.min(9e9, mix(8e9, 9e9, easeOut(u * 1.5)))); }, cam: () => ({ p: [0.3, 10.6, T0[2] + 17], l: [0.3, 9.9, T0[2] + 12], fov: 46 }), flash: true }));
  // L24 the moon got jealous
  S(tw(24), sh('night', [0, 0, -20], { fog: [300, 1500], set(lt, u, t) { pose(hero, { pos: [0.3, 2.1, -20], rot: 0, face: 'grin', cheer: 1.5, t }); heroGlow(t, 3.5, 9e9); crowd.forEach((c, i) => { pose(c, { pos: STREET(i).map((v, j) => j === 2 ? v - 4 : v), rot: 0, face: 'shock' }); }); }, cam: cam([6, 4, -4], [5, 5, -6], [0.3, 6, -20], 60) }));
  S(tw(24, 6), sh('night', [0, 0, -20], { fog: [300, 1500], set(lt, u, t) { moon.visible = true; moon.position.set(40, 150, -320); moon.rotation.set(0.35, -0.12, 0); }, cam: cam([0, 3, 0], [0, 3, -2], [40, 150, -320], 22), dramatic: true }));
  // L25 the most aura thing possible
  S(tw(25), sh('night', [0, 0, -20], { fog: [300, 1500], set(lt, u, t) { pose(hero, { pos: [0.3, 2.1, -20], rot: 0, face: 'smile' }); heroGlow(t, 3.5, 9e9); }, cam: headCam(hero, 4.4, 0.3, 0, 44), dramatic: true }));
  // L26 gave it all away
  const giveTo = [mayor, gary, grandma, oldMan, ...crowd];
  const crowdRing = (t, face) => giveTo.forEach((c, i) => { const a = i / giveTo.length * Math.PI * 2; pose(c, { pos: [Math.cos(a) * 12, 0.1, -20 + Math.sin(a) * 12], rot: Math.atan2(-Math.cos(a), -Math.sin(a)), face }); });
  S(tw(26), sh('night', [0, 0, -20], { fog: [300, 1500], set(lt, u, t) { pose(hero, { pos: [0.3, 2.1 - u * 2, -20], rot: 0, face: 'grin', armsUp: 2.8 }); hero.armL.rotation.z = -1.2; hero.armR.rotation.z = 1.2; crowdRing(t, 'shock'); resetStreams(); giveTo.forEach((c, i) => { if (i < 13) stream(chest(hero), chest(c), t + i * 0.1, ['#ffe14d', '#ff8fd0', '#5dffa0', '#4cc9f0', '#c77dff'][i % 5], 4, 1.1); show(c, t, 0.6 + u * 0.8, mix(0, 692307692, u)); }); heroGlow(t, 3.5 - u * 2.5, mix(9e9, 0, u)); },
    cam: cam([0, 22, 2], [0, 26, -2], [0, 2, -20], 62), flash: true }));
  // L27 everyone got exactly the same
  S(tw(27), sh('night', [0, 0, -20], { fog: [300, 1500], set(lt, u, t) { pose(hero, { pos: [0.3, 0.1, -20], rot: 0, face: 'grin' }); crowdRing(t, 'grin'); giveTo.forEach(c => show(c, t, 1.2, 692307692)); show(hero, t, 1.2, 692307692, '#ffe14d'); }, cam: cam([0, 11, 0], [0, 12, -2], [0, 3, -20], 62) }));
  // L28 nobody counts it anymore -> fade out
  S(tw(28), sh('dawn', [0, 0, -20], { set(lt, u, t) { pose(hero, { pos: [0.3, 0.1, -20], rot: 0, face: 'smile' }); crowdRing(t, 'smile'); const k = 1 - clamp((u - 0.5) / 0.4); giveTo.forEach(c => { show(c, t, 1.2 * k, 692307692, null, k > 0.15); if (k <= 0.15) CN.get(c).spr.visible = false; }); show(hero, t, 1.2 * k, 692307692, '#ffe14d', k > 0.15); }, cam: cam([0, 9, -2], [0, 8, -5], [0, 4, -20], 62) }));
  // L29 grandma gives bread for free
  S(tw(29), sh('cozy', BK, { room: true, set(lt, u, t) { priceFree.visible = true; priceFree.position.set(BK[0], 6.4, BK[2] - 9.6); pose(grandma, { pos: [BK[0] + 1, 0, BK[2] - 5.4], rot: 0, face: 'grin' }); grandma.armR.rotation.x = -1.4; pose(crowd[4], { pos: [BK[0] + 0.6, 0, BK[2] - 0.2], rot: Math.PI, face: 'grin' }); pose(crowd[6], { pos: [BK[0] - 3, 0, BK[2] + 0.5], rot: Math.PI - 0.4, face: 'grin', cheer: 2, t }); bread.visible = true; const e = new THREE.Vector3(); grandma.armR.updateWorldMatrix(true, true); grandma.armR.localToWorld(e.set(0, -2.1, 0.4)); bread.position.copy(e); },
    cam: cam([BK[0] + 6, 5.2, BK[2] + 7], [BK[0] + 5, 5.2, BK[2] + 6], [BK[0], 4.5, BK[2] - 3], 56) }));
  // L30 mayor stopped glowing
  S(tw(30), day({ center: [0, 0, -20], set(lt, u, t) { pose(mayor, { pos: [0, 0.1, -20], rot: 0.2, face: 'grin', wave: true, t }); }, cam: headCam(mayor, 5.6, 0.5, -0.5, 50) }));
  // L31 we're all just happy
  S(tw(31), sh('dusk', [0, 0, -40], { set(lt, u, t) { towerFx(t, 0); pose(hero, { pos: [0, 0.1, -40], rot: 0, face: 'grin', cheer: 2.2, t }); [mayor, gary, grandma, oldMan, ...crowd].forEach((c, i) => { const a = i / 12 * Math.PI * 2; pose(c, { pos: [Math.cos(a) * 6.5, 0.1, -40 + Math.sin(a) * 4.5], rot: Math.atan2(-Math.cos(a), -Math.sin(a)) + 0.4, face: 'grin', cheer: i % 3 ? 2 + (i % 2) : 0, wave: i % 3 === 0, t: t + i * 0.3 }); }); updConfetti(lt, [0, 0, -40], true); },
    cam: u => ({ p: [mix(4, 12, u), mix(6, 18, ease(u)), mix(-26, -18, u)], l: [0, 3, -40], fov: 62 }) }));

  // ---------------------------------------------------------------- per-frame resets + cut energy
  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.5 * k, r.p[1] + 0.25 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) {
      ghost(1); lampMat.color.set('#3cff7a'); tower.position.set(...T0); martFx(0);
      const a = AU.get(hero); a.mat.uniforms.col.value.set('#bfc4cc'); a.mat2.uniforms.col.value.set('#bfc4cc'); a.glows.forEach(g => g.material.color.set('#bfc4cc')); a.pts.material.color.set('#bfc4cc');
      st.call(this, lt, u, t);
    };
  });

  return { emph: ['aura', 'bread', 'rent', 'cool', 'up', 'cringe', 'down', 'mayor', 'nine', 'million', 'glows', 'max', 'minus', 'four', 'hundred', 'doors', 'photo', 'through', 'tower', 'alarm', 'notice', 'low', 'overheating', 'purple', 'lightning', 'everywhere', 'pulling', 'harder', 'stuck', 'wall', 'nobody', 'except', 'nothing', 'plug', 'boom', 'billion', 'moon', 'jealous', 'gave', 'away', 'same', 'free', 'glowing', 'happy'] };
}
