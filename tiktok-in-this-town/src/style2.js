// "v2" look, matched to the reference creator: wide rounded heads, glossy spiky hair,
// decal faces with eyebrows + highlights, detailed outfits (emblem tee, overalls, belt,
// sneakers with coloured soles), floating dust motes. An episode opts in with
// `export const style = 'v2'` in its shots.js.
export function setupV2(E) {
  const { THREE, scene, M, mesh, rb, canvasTex } = E;
  const gloss = (c, o = {}) => M(c, { roughness: 0.38, ...o });

  // ---------------------------------------------------------------- faces
  const cache = {};
  function face2(type) {
    if (cache[type]) return cache[type];
    const t = canvasTex(256, 224, (g) => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const ink = '#1d1712', brow = '#3a2616';
      const eye = (x, y, rx = 15, ry = 21) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * 0.35, y - ry * 0.4, rx * 0.36, ry * 0.3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + rx * 0.35, y + ry * 0.35, rx * 0.15, 0, 7); g.fill(); };
      const wide = (x, y) => { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 3.5; g.beginPath(); g.ellipse(x, y, 23, 27, 0, 0, 7); g.fill(); g.stroke(); eye(x, y + 3, 12, 15); };
      const brows = (dy = 0, tilt = 0) => { g.strokeStyle = brow; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 22, 58 + dy - s * tilt * -1); g.quadraticCurveTo(128 + s * 40, 50 + dy, 128 + s * 58, 58 + dy + s * tilt * 0); g.stroke(); } };
      const angry = () => { g.strokeStyle = brow; g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 20, 68); g.lineTo(128 + s * 60, 54); g.stroke(); } };
      const worried = () => { g.strokeStyle = brow; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 20, 54); g.lineTo(128 + s * 58, 64); g.stroke(); } };
      const mouthOpen = (w = 30, h = 24, y = 150) => { g.fillStyle = '#7a1c24'; g.beginPath(); g.moveTo(128 - w, y); g.quadraticCurveTo(128, y + h * 2.1, 128 + w, y); g.closePath(); g.fill(); g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(128, y + h * 0.95, w * 0.55, h * 0.4, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(128 - w * 0.6, y, w * 1.2, 5); };
      const o = (y = 160, r = 11) => { g.fillStyle = '#7a1c24'; g.beginPath(); g.ellipse(128, y, r, r * 1.25, 0, 0, 7); g.fill(); g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(128, y + r * 0.6, r * 0.6, r * 0.4, 0, 0, 7); g.fill(); };
      const happy = (x, y) => { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 17, y + 6); g.quadraticCurveTo(x, y - 16, x + 17, y + 6); g.stroke(); };
      const smile = (w = 26) => { g.strokeStyle = '#7a1c24'; g.lineWidth = 7; g.beginPath(); g.moveTo(128 - w, 150); g.quadraticCurveTo(128, 172, 128 + w, 150); g.stroke(); };
      switch (type) {
        case 'smile': brows(); eye(88, 100); eye(168, 100); mouthOpen(24, 16, 148); break;
        case 'grin': brows(-4); happy(88, 102); happy(168, 102); mouthOpen(34, 24, 144); break;
        case 'open': brows(-6); eye(88, 100); eye(168, 100); o(158, 12); break;
        case 'shock': brows(-10); wide(88, 98); wide(168, 98); o(162, 13); break;
        case 'sleep': brows(4); g.strokeStyle = ink; g.lineWidth = 7; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 16, 104); g.quadraticCurveTo(x, 114, x + 16, 104); g.stroke(); } o(160, 7); break;
        case 'tired': { // smug, half-lidded, sweat drop
          brows(6); for (const x of [88, 168]) { eye(x, 104, 15, 15); g.fillStyle = '#00000000'; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 20, 96); g.lineTo(x + 20, 96); g.stroke(); }
          mouthOpen(26, 12, 150); g.fillStyle = '#7fd3ff'; g.strokeStyle = '#2a7fb0'; g.lineWidth = 3; g.beginPath(); g.moveTo(214, 40); g.quadraticCurveTo(232, 70, 214, 82); g.quadraticCurveTo(196, 70, 214, 40); g.fill(); g.stroke(); break; }
        case 'frown': angry(); eye(88, 104); eye(168, 104); g.strokeStyle = '#7a1c24'; g.lineWidth = 7; g.beginPath(); g.moveTo(102, 168); g.quadraticCurveTo(128, 150, 154, 168); g.stroke(); break;
        case 'sad': worried(); eye(88, 104); eye(168, 104); g.strokeStyle = '#7a1c24'; g.lineWidth = 7; g.beginPath(); g.moveTo(104, 168); g.quadraticCurveTo(128, 152, 152, 168); g.stroke(); g.fillStyle = '#7fd3ff'; g.beginPath(); g.ellipse(66, 136, 7, 12, 0, 0, 7); g.fill(); break;
        case 'wink': brows(); eye(88, 100); happy(168, 102); smile(); break;
        default: brows(); eye(88, 100); eye(168, 100); smile();
      }
    });
    cache[type] = t; return t;
  }

  // ---------------------------------------------------------------- textures
  const emblemTex = (shirt, circle, star, shape = 'star') => canvasTex(256, 256, (g) => {
    g.fillStyle = shirt; g.fillRect(0, 0, 256, 256);
    if (shape === 'planet') { g.fillStyle = circle; g.beginPath(); g.arc(128, 104, 40, 0, 7); g.fill(); g.strokeStyle = star; g.lineWidth = 9; g.beginPath(); g.ellipse(128, 104, 66, 18, -0.3, 0, 7); g.stroke(); g.fillStyle = circle; g.beginPath(); g.arc(128, 104, 40, Math.PI * 1.05, Math.PI * 1.95); g.fill(); for (const [x, y] of [[60, 50], [196, 60], [190, 150]]) { g.fillStyle = star; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } return; }
    g.fillStyle = circle; g.beginPath(); g.arc(128, 96, 66, 0, 7); g.fill();
    g.fillStyle = star; g.beginPath();
    if (shape === 'bolt') { for (const [x, y] of [[142, 40], [96, 104], [124, 104], [108, 156], [162, 86], [132, 86], [150, 40]]) g.lineTo(x, y); }
    else for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(128 + Math.cos(a) * r * 0.9, 100 + Math.sin(a) * r * 0.9); }
    g.closePath(); g.fill(); if (shape === 'bolt') { g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke(); }
  });

  // ---------------------------------------------------------------- hair
  const coneGeo = new THREE.ConeGeometry(0.27, 0.95, 7);
  function spiky(h, col) {
    const m = gloss(col, { roughness: 0.32 });
    mesh(rb(1.62, 0.55, 1.44, 0.24), m, 0, 1.36, -0.03, h); mesh(rb(1.6, 1.15, 0.42, 0.18), m, 0, 0.98, -0.5, h);
    const sp = (x, y, z, rx, rz, s = 1) => { const c = mesh(coneGeo, m, x, y, z, h); c.rotation.set(rx, 0, rz); c.scale.setScalar(s); };
    for (let i = -2; i <= 2; i++) sp(i * 0.3, 1.72, -0.05 + Math.abs(i) * 0.04, -0.55, -i * 0.32, 1.1);
    for (let i = -1; i <= 1; i++) sp(i * 0.42, 1.62, -0.45, -1.05, -i * 0.4, 1.05);
    for (let i = -2; i <= 2; i++) sp(i * 0.27, 1.2, 0.7, 2.55, i * 0.28, 0.8);
    for (const s of [-1, 1]) { sp(s * 0.78, 1.05, 0.15, 0.3, s * 2.3, 0.8); sp(s * 0.8, 0.85, -0.25, 0.0, s * 2.0, 0.75); }
  }
  function shortHair(h, col) { const m = gloss(col, { roughness: 0.35 }); mesh(rb(1.6, 0.5, 1.44, 0.24), m, 0, 1.36, -0.03, h); mesh(rb(1.6, 1.0, 0.4, 0.16), m, 0, 1.0, -0.52, h); mesh(rb(1.3, 0.28, 0.3, 0.12), m, 0.05, 1.22, 0.62, h).rotation.z = -0.08; }
  function curly(h, col) { const m = gloss(col, { roughness: 0.6 }); const sg = new THREE.SphereGeometry(0.34, 12, 9); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(sg, m, Math.cos(a) * 0.62, 1.3 + Math.sin(i * 1.7) * 0.06, Math.sin(a) * 0.55, h); } for (let i = 0; i < 4; i++) mesh(sg, m, (i - 1.5) * 0.36, 1.55, 0, h); mesh(new THREE.SphereGeometry(0.5, 14, 10), m, 0, 1.75, -0.35, h); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) mesh(sg, m, s * 0.8, 0.95 - k * 0.32, -0.15, h); }
  function longHair(h, col) { const m = gloss(col, { roughness: 0.35 }); mesh(rb(1.62, 0.5, 1.44, 0.24), m, 0, 1.36, -0.03, h); mesh(rb(1.62, 1.9, 0.38, 0.16), m, 0, 0.55, -0.56, h); for (const s of [-1, 1]) mesh(rb(0.24, 1.5, 1.2, 0.1), m, s * 0.8, 0.65, -0.05, h); mesh(rb(1.3, 0.3, 0.3, 0.12), m, 0, 1.22, 0.62, h); }

  // ---------------------------------------------------------------- character
  const headGeo = rb(1.52, 1.32, 1.32, 0.34, 4);
  const faceGeo = new THREE.PlaneGeometry(1.32, 1.155);
  function makeChar2(o) {
    const c = { root: new THREE.Group(), body: new THREE.Group(), o, v2: true, face: o.face || 'smile', masks: [] };
    const skin = gloss(o.skin || '#f5c79a', { roughness: 0.45 }); const shirt = gloss(o.shirt || '#2f7de1'); const pants = gloss(o.overalls || o.pants || '#8e959c');
    c.root.add(c.body);
    // torso
    const tm = o.emblem ? new THREE.MeshStandardMaterial({ map: emblemTex(o.shirt, o.emblem[0], o.emblem[1], o.emblem[2]), roughness: 0.45 }) : shirt;
    c.torso = mesh(rb(2, 2, 1, 0.14), o.emblem ? [shirt, shirt, shirt, shirt, tm, shirt] : shirt, 0, 3, 0, c.body);
    // legs
    c.legL = new THREE.Group(); c.legL.position.set(-0.5, 2, 0); c.body.add(c.legL);
    c.legR = new THREE.Group(); c.legR.position.set(0.5, 2, 0); c.body.add(c.legR);
    for (const lg of [c.legL, c.legR]) {
      mesh(rb(0.98, 1.75, 0.98, 0.14), pants, 0, -0.9, 0, lg);
      if (o.overalls) { mesh(rb(0.6, 0.55, 0.06, 0.04), gloss(o.pocket || '#737a82'), 0, -0.75, 0.5, lg); for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.06, 0.03, 0.02), M('#e8e8e8'), -0.21 + k * 0.14, -0.55, 0.54, lg); }
      if (o.cargo) { const side = lg === c.legL ? -1 : 1; mesh(rb(0.12, 0.6, 0.55, 0.04), gloss(o.cargo), side * 0.52, -1.0, 0, lg); mesh(rb(0.14, 0.12, 0.58, 0.03), gloss(o.cargo), side * 0.53, -0.68, 0, lg); }
      if (o.hightops) mesh(rb(1.04, 0.75, 1.06, 0.14), gloss(o.shoes), 0, -1.6, 0, lg);
      mesh(rb(1.04, 0.42, 1.2, 0.14), gloss(o.shoes || '#f4f4f4'), 0, -1.78, 0.07, lg);
      mesh(rb(1.06, 0.13, 1.22, 0.05), gloss(o.sole || '#e63946'), 0, -1.99, 0.07, lg);
    }
    // overalls / belt
    if (o.overalls) {
      mesh(rb(1.5, 0.72, 0.12, 0.05), pants, 0, 2.42, 0.51, c.body); mesh(rb(0.7, 0.32, 0.04, 0.03), gloss(o.pocket || '#737a82'), 0, 2.45, 0.58, c.body);
      for (const s of [-1, 1]) { mesh(rb(0.26, 1.3, 0.08, 0.03), pants, s * 0.62, 3.4, 0.52, c.body); mesh(rb(0.3, 1.6, 0.08, 0.03), pants, s * 0.55, 3.2, -0.52, c.body); mesh(rb(0.3, 0.1, 1.1, 0.03), pants, s * 0.55, 4.02, 0, c.body); mesh(new THREE.SphereGeometry(0.1, 10, 8), M('#151515', { roughness: 0.2, metalness: 0.5 }), s * 0.55, 2.8, 0.6, c.body); }
    }
    if (o.belt !== false) { mesh(rb(2.06, 0.26, 1.06, 0.06), gloss(o.belt || '#5a3a22'), 0, 2.12, 0, c.body); mesh(rb(0.36, 0.24, 0.08, 0.03), M('#e7b416', { metalness: 0.6, roughness: 0.3 }), 0, 2.12, 0.55, c.body); }
    // arms
    c.armL = new THREE.Group(); c.armL.position.set(-1.5, 3.85, 0); c.body.add(c.armL);
    c.armR = new THREE.Group(); c.armR.position.set(1.5, 3.85, 0); c.body.add(c.armR);
    for (const a of [c.armL, c.armR]) {
      if (o.sleeves === 'long') { mesh(rb(1.0, 1.65, 1.0, 0.14), gloss(o.jacket || o.shirt), 0, -0.7, 0, a); if (o.cuffs) mesh(rb(1.04, 0.22, 1.04, 0.06), gloss(o.cuffs), 0, -1.45, 0, a); mesh(rb(0.92, 0.5, 0.92, 0.14), skin, 0, -1.72, 0, a); }
      else { mesh(rb(1.06, 0.78, 1.06, 0.14), gloss(o.jacket || o.shirt), 0, -0.22, 0, a); mesh(rb(0.93, 1.45, 0.93, 0.14), skin, 0, -1.18, 0, a); }
    }
    if (o.jacket) { for (const s of [-1, 1]) mesh(rb(0.62, 2.02, 0.08, 0.04), gloss(o.jacket), s * 0.72, 3, 0.52, c.body); mesh(rb(2.04, 2.02, 0.1, 0.06), gloss(o.jacket), 0, 3, -0.52, c.body); }
    if (o.hood) { mesh(rb(1.9, 0.75, 0.8, 0.3), gloss(o.jacket), 0, 4.05, -0.42, c.body); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), M('#ffffff'), s * 0.36, 3.55, 0.57, c.body); mesh(new THREE.SphereGeometry(0.07, 8, 6), M('#ffffff'), s * 0.36, 3.08, 0.57, c.body); } }
    if (o.tie) mesh(rb(0.3, 1.2, 0.08, 0.04), gloss(o.tie), 0, 3.3, 0.53, c.body);
    if (o.sash) { const s = mesh(rb(0.3, 2.6, 1.08, 0.05), M('#e8c547', { metalness: 0.3 }), 0, 3, 0, c.body); s.rotation.z = 0.75; }
    if (o.necklace) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + 0.7 * i / 8); mesh(new THREE.SphereGeometry(0.075, 8, 6), M('#fbf7ef', { roughness: 0.25 }), Math.cos(a) * 0.5, 3.92 - Math.sin(a) * 0.32, 0.53, c.body); }
    // head
    c.head = new THREE.Group(); c.head.position.set(0, 4, 0); c.body.add(c.head);
    mesh(headGeo, skin, 0, 0.72, 0, c.head);
    c.faceMat = new THREE.MeshStandardMaterial({ map: face2(c.face), transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });
    c.faceMesh = new THREE.Mesh(faceGeo, c.faceMat); c.faceMesh.position.set(0, 0.66, 0.665); c.head.add(c.faceMesh);
    const h = c.head;
    if (o.hair === 'spiky') spiky(h, o.hairColor); else if (o.hair === 'curly') curly(h, o.hairColor); else if (o.hair === 'long') longHair(h, o.hairColor); else if (o.hair === 'short') shortHair(h, o.hairColor);
    if (o.cap) { mesh(rb(1.66, 0.6, 1.5, 0.26), gloss(o.cap), 0, 1.48, -0.02, h); mesh(rb(1.4, 0.12, 0.85, 0.05), gloss(o.cap), 0, 1.24, 0.98, h); }
    if (o.flatcap) { mesh(rb(1.7, 0.42, 1.56, 0.2), gloss(o.flatcap, { roughness: 0.7 }), 0, 1.5, 0.05, h); mesh(rb(1.5, 0.14, 0.7, 0.06), gloss(o.flatcap, { roughness: 0.7 }), 0, 1.33, 0.9, h); }
    if (o.tophat) { c.hat = new THREE.Group(); c.hat.position.set(0, 1.4, 0); h.add(c.hat); mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.08, 24), gloss('#151515'), 0, 0, 0, c.hat); c.hatTop = new THREE.Group(); c.hat.add(c.hatTop); mesh(new THREE.CylinderGeometry(0.62, 0.64, 1.15, 24), gloss('#151515'), 0, 0.6, 0, c.hatTop); mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.22, 24), gloss('#c0392b'), 0, 0.14, 0, c.hatTop); }
    if (o.beard) { const bm = gloss(o.beard, { roughness: 0.75 }); mesh(rb(1.36, 0.75, 0.5, 0.22), bm, 0, 0.16, 0.5, h); mesh(rb(0.95, 0.24, 0.22, 0.1), bm, 0, 0.52, 0.7, h); for (const s of [-1, 1]) mesh(rb(0.26, 0.9, 1.0, 0.1), bm, s * 0.72, 0.5, 0.15, h); }
    if (o.glasses) { const gm = M('#222'); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.19, 0.035, 8, 20), gm, s * 0.31, 0.8, 0.69, h); } mesh(new THREE.BoxGeometry(0.22, 0.04, 0.04), gm, 0, 0.82, 0.69, h); }
    c.setFace = (f) => { if (f !== c.face) { c.face = f; c.faceMat.map = face2(f); c.faceMat.needsUpdate = true; } };
    scene.add(c.root);
    return c;
  }

  // ---------------------------------------------------------------- cast (same roles as v1, reference look)
  function cast() {
    const hero = makeChar2({ skin: '#f5c79a', shirt: '#f6f6f2', emblem: ['#ff8c1a', '#1f2a44', 'planet'], jacket: '#1f9e89', hood: true, sleeves: 'long', cuffs: '#167a6a', pants: '#c8a46a', cargo: '#b28f58', belt: false, hightops: true, hair: 'spiky', hairColor: '#6e3c1c', shoes: '#ff8c1a', sole: '#ffffff', face: 'smile' });
    const grandma = makeChar2({ skin: '#f3d2b3', shirt: '#f4eefb', jacket: '#a77fd6', pants: '#7d6aa8', hair: 'curly', hairColor: '#ededed', necklace: true, shoes: '#6b4a3a', sole: '#3b2a1f', belt: false, face: 'smile' });
    const oldMan = makeChar2({ skin: '#f1cfa8', shirt: '#e3a82b', jacket: '#7a5234', pants: '#4f3d2e', flatcap: '#6b5e52', beard: '#f2f2f2', sleeves: 'long', shoes: '#3b2a1f', sole: '#1f1611', face: 'smile' });
    const mayor = makeChar2({ skin: '#e8b48a', shirt: '#22252b', jacket: '#22252b', pants: '#22252b', tie: '#c0392b', sash: true, tophat: true, hair: 'short', hairColor: '#8a8a8a', sleeves: 'long', shoes: '#111', sole: '#111', belt: false, face: 'smile' });
    const gary = makeChar2({ skin: '#d9a273', shirt: '#3aa655', pants: '#6b5a40', hair: 'short', hairColor: '#4a3020', shoes: '#f4f4f4', sole: '#2a9d8f', face: 'smile' });
    const defs = [
      { shirt: '#e63946', pants: '#2b2d42', skin: '#ffd9b0', hair: 'short', hairColor: '#3b2a1f' }, { shirt: '#ffb703', pants: '#023047', skin: '#c68a5a', cap: '#118ab2' },
      { shirt: '#8338ec', overalls: '#4a4e69', skin: '#f1c27d', hair: 'spiky', hairColor: '#1b1b1b' }, { shirt: '#06d6a0', pants: '#264653', skin: '#8d5524', hair: 'curly', hairColor: '#2b1a0f' },
      { shirt: '#ff70a6', pants: '#3d405b', skin: '#ffdbac', hair: 'long', hairColor: '#a0522d' }, { shirt: '#4cc9f0', pants: '#2b2d42', skin: '#e0ac69', cap: '#e63946' },
      { shirt: '#f4a261', overalls: '#5c677d', skin: '#ffe0bd', hair: 'spiky', hairColor: '#c0702a' }, { shirt: '#90be6d', pants: '#6d597a', skin: '#c68642', hair: 'long', hairColor: '#1b1b1b' },
    ];
    const crowd = defs.map(d => makeChar2({ shoes: '#f4f4f4', sole: ['#e63946', '#118ab2', '#ffd166', '#2a9d8f'][Math.floor(Math.random() * 0) + 0], face: 'grin', ...d }));
    return { hero, grandma, oldMan, mayor, gary, crowd };
  }

  // ---------------------------------------------------------------- floating dust motes
  const N = 420, pos = new Float32Array(N * 3), seed = []; let s = 7;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < N; i++) seed.push([r(), r(), r(), r() * 6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dtex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,250,235,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: dtex, size: 0.09, transparent: true, depthWrite: false, opacity: 0.85, blending: THREE.AdditiveBlending, fog: false }));
  dust.frustumCulled = false; dust.visible = false; scene.add(dust);
  const B = 14;
  function updDust(t, cam) {
    dust.visible = true; const c = cam.position;
    for (let i = 0; i < N; i++) {
      const [a, b, d, ph] = seed[i];
      const x = a * B * 2 + Math.sin(t * 0.3 + ph) * 0.6, y = b * B + t * 0.12 + Math.sin(t * 0.5 + ph * 2) * 0.3, z = d * B * 2 + Math.cos(t * 0.25 + ph) * 0.6;
      pos[i * 3] = c.x - B + ((x % (2 * B)) + 2 * B) % (2 * B); pos[i * 3 + 1] = c.y - B / 2 + ((y % B) + B) % B; pos[i * 3 + 2] = c.z - B + ((z % (2 * B)) + 2 * B) % (2 * B);
    }
    geo.attributes.position.needsUpdate = true;
  }


  // ---------------------------------------------------------------- talking faces (expression x mouth shape) for lip-sync
  const tcache = {};
  function talkTex(expr, m) {
    const key = expr + '|' + m; if (tcache[key]) return tcache[key];
    const t = canvasTex(256, 224, (g) => {
      g.lineCap = 'round'; g.lineJoin = 'round'; const ink = '#1d1712', brow = '#3a2616';
      const eye = (x, y, rx = 15, ry = 21) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * 0.35, y - ry * 0.4, rx * 0.36, ry * 0.3, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + rx * 0.35, y + ry * 0.35, rx * 0.15, 0, 7); g.fill(); };
      const wide = (x, y) => { g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 3.5; g.beginPath(); g.ellipse(x, y, 23, 27, 0, 0, 7); g.fill(); g.stroke(); eye(x, y + 3, 12, 15); };
      const browL = (dyIn, dyOut, w = 7) => { g.strokeStyle = brow; g.lineWidth = w; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 22, 58 + dyIn); g.quadraticCurveTo(128 + s * 40, 50 + (dyIn + dyOut) / 2, 128 + s * 58, 58 + dyOut); g.stroke(); } };
      const happy = (x, y) => { g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 17, y + 6); g.quadraticCurveTo(x, y - 16, x + 17, y + 6); g.stroke(); };
      const shut = (x, y) => { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 16, y + 2); g.quadraticCurveTo(x, y + 10, x + 16, y + 2); g.stroke(); };
      switch (expr) {
        case 'happy': browL(-4, -4); happy(88, 102); happy(168, 102); break;
        case 'serious': browL(6, 0, 8); eye(88, 102, 14, 18); eye(168, 102, 14, 18); break;
        case 'worried': browL(-8, 6); eye(88, 104); eye(168, 104); break;
        case 'shock': browL(-12, -10); wide(88, 98); wide(168, 98); break;
        case 'smug': browL(4, 0); for (const x of [88, 168]) { eye(x, 104, 15, 15); g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 20, 96); g.lineTo(x + 20, 96); g.stroke(); } break;
        case 'blink': browL(2, 2); shut(88, 104); shut(168, 104); break;
        case 'scared': browL(-10, 8); wide(88, 100); wide(168, 100); g.fillStyle = '#7fd3ff'; g.strokeStyle = '#2a7fb0'; g.lineWidth = 3; g.beginPath(); g.moveTo(214, 40); g.quadraticCurveTo(232, 70, 214, 82); g.quadraticCurveTo(196, 70, 214, 40); g.fill(); g.stroke(); break;
        default: browL(0, 0); eye(88, 100); eye(168, 100);
      }
      const cx = 128, y = 152, sad = expr === 'worried' || expr === 'scared';
      if (m === 0) { g.strokeStyle = '#7a1c24'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 22, y); g.quadraticCurveTo(cx, y + (sad ? -8 : expr === 'serious' ? 2 : 12), cx + 22, y); g.stroke(); }
      else {
        const W = [0, 14, 22, 30][m], Hh = [0, 9, 17, 27][m];
        g.fillStyle = '#7a1c24'; g.beginPath(); g.ellipse(cx, y + Hh * 0.5, W, Hh, 0, 0, 7); g.fill();
        if (m >= 2) { g.fillStyle = '#ffffff'; g.fillRect(cx - W * 0.6, y + Hh * 0.5 - Hh + 2, W * 1.2, Math.max(3, Hh * 0.22)); }
        g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(cx, y + Hh * 1.05, W * 0.55, Hh * 0.38, 0, 0, 7); g.fill();
      }
    });
    tcache[key] = t; return t;
  }
  // per-frame "alive" animation for a character talking to camera.
  // level = mouth envelope 0..1 ; expr = eyes/brows ; gesture = 'idle'|'explain'|'both'|'point'|'shrug'|'count'|'hush'|'wave'|'think'
  function talker(c, t, level, expr = 'smile', gesture = 'idle', seed = 0) {
    const m = level < 0.08 ? 0 : level < 0.35 ? 1 : level < 0.65 ? 2 : 3;
    const blinkPh = (t + seed * 1.7) % 3.1; const e = blinkPh < 0.11 && expr !== 'happy' ? 'blink' : expr;
    c.faceMat.map = talkTex(e, m); c.faceMat.needsUpdate = true; c.face = 'talk';
    const br = Math.sin(t * 2.1 + seed); c.torso.scale.set(1 + br * 0.008, 1 + br * 0.015, 1 + br * 0.01); c.body.position.y += br * 0.02;
    c.head.rotation.x += 0.03 * Math.sin(t * 1.3 + seed) + level * 0.07 * Math.sin(t * 9.5); c.head.rotation.y += 0.07 * Math.sin(t * 0.7 + seed); c.head.rotation.z += 0.04 * Math.sin(t * 0.9 + seed * 2);
    c.root.rotation.z += 0.015 * Math.sin(t * 0.8 + seed);
    const s1 = Math.sin(t * 3.1 + seed), s2 = Math.sin(t * 2.3 + seed * 3), L = 0.35 + level * 0.65;
    const relax = () => { c.armL.rotation.z = -0.08 - 0.03 * s2; c.armR.rotation.z = 0.08 + 0.03 * s1; c.armL.rotation.x = 0.05 * s1; c.armR.rotation.x = 0.05 * s2; };
    relax();
    switch (gesture) {
      case 'explain': c.armR.rotation.x = -1.05 + 0.25 * s1 * L; c.armR.rotation.z = 0.35 + 0.1 * s2; break;
      case 'both': c.armR.rotation.x = -1.0 + 0.22 * s1 * L; c.armL.rotation.x = -1.0 + 0.22 * s2 * L; c.armR.rotation.z = 0.35; c.armL.rotation.z = -0.35; break;
      case 'point': c.armR.rotation.x = -1.55 + 0.06 * s1; c.armR.rotation.z = 0.12; c.head.rotation.x -= 0.05; break;
      case 'shrug': c.armR.rotation.z = 0.7; c.armL.rotation.z = -0.7; c.armR.rotation.x = -0.5; c.armL.rotation.x = -0.5; c.head.rotation.z += 0.15; c.body.position.y += 0.08; break;
      case 'count': c.armR.rotation.x = -2.0 + 0.1 * s1; c.armR.rotation.z = 0.3; break;
      case 'hush': c.armR.rotation.x = -2.35; c.armR.rotation.z = 0.75; break;
      case 'wave': c.armR.rotation.z = 2.6 + Math.sin(t * 14) * 0.35; break;
      case 'think': c.armR.rotation.x = -2.1; c.armR.rotation.z = 0.9; c.armL.rotation.x = -0.9; c.armL.rotation.z = -0.6; c.head.rotation.z += 0.12; break;
      case 'flash': c.armR.rotation.x = -1.35 + 0.05 * s1; c.armR.rotation.z = 0.25; break;
    }
  }

  return { makeChar2, face2, cast, updDust, dust, talkTex, talker };
}
