// towndeco — dresses the cottage town so it is a pleasure to look at:
// outdoor sky reflections (PMREM env), window frames + sills + flower boxes, ivy, door pots, hedges & picket fences,
// lawns of instanced grass and wildflowers, riverside planters, hanging baskets, café terraces, barrels & crates.
export function towndeco(A, W, o) {
  const { THREE, scene, renderer, canvasTex } = A; const PI = Math.PI;
  const rand = (s0) => { let s = Math.abs(Math.round(s0 * 7919)) % 2147483646 + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  const PM = (p) => new THREE.MeshPhysicalMaterial(p);
  const mk = (geo, mat, x, y, z, p, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const rb = A.rb; const houses = o.houses || []; const H = o.H || (() => 0);

  // ---------------------------------------------------------------- outdoor environment reflections from a painted sky dome
  const envScene = new THREE.Scene();
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { top: { value: new THREE.Color(o.skyTop || '#3a8ae8') }, hor: { value: new THREE.Color(o.skyHor || '#e8f2ff') }, gnd: { value: new THREE.Color(o.skyGnd || '#6a9a4a') }, sun: { value: new THREE.Vector3(0.5, 0.75, 0.45).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, hor, gnd, sun; varying vec3 vD; void main(){ float y = vD.y; vec3 c = y > 0.0 ? mix(hor, top, pow(y, 0.6)) : mix(hor, gnd, pow(-y, 0.4)); float s = max(dot(vD, sun), 0.0); c += vec3(1.0, 0.95, 0.85) * (pow(s, 600.0) * 30.0 + pow(s, 12.0) * 0.5); gl_FragColor = vec4(c, 1.0); }' });
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), skyMat));
  const pmrem = new THREE.PMREMGenerator(renderer); const envRT = pmrem.fromScene(envScene, 0.02); scene.environment = envRT.texture; scene.environmentIntensity = o.envI ?? 0.45;

  // ---------------------------------------------------------------- shared materials
  const leafT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3a8a3a'; g.fillRect(0, 0, w, h); const r = rand(5); for (let i = 0; i < 500; i++) { g.fillStyle = ['#4aa048', '#2a7030', '#5ab858', '#3a9040', '#6ac060', '#86d070'][i % 6]; g.beginPath(); g.ellipse(r() * w, r() * h, 5, 3, r() * 3, 0, 7); g.fill(); } }); leafT.wrapS = leafT.wrapT = THREE.RepeatWrapping;
  const hedgeM = PM({ map: leafT, bumpMap: leafT, bumpScale: 3, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#c8ffa0') });
  const trimM = PM({ color: '#fffaf0', roughness: 0.45, clearcoat: 0.4 });
  const woodM = PM({ color: '#8a5a32', roughness: 0.6, clearcoat: 0.2 });
  const potM = PM({ color: '#c8643a', roughness: 0.7 });
  const flowerCols = ['#ff4a6a', '#ffd040', '#ffffff', '#b06aff', '#ff8a3a', '#ff7ac0', '#5ab0ff'];
  const flowerGeo = new THREE.IcosahedronGeometry(0.22, 1); const leafBall = new THREE.IcosahedronGeometry(1, 2);
  const fl = flowerCols.map(() => []); const lb = []; const blades = []; const ivy = [];
  const addFlowers = (cx, cy, cz, sx, sz, n, seed, yaw = 0) => { const r = rand(seed); const c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < n; i++) { const lx = (r() - 0.5) * sx, lz = (r() - 0.5) * sz; fl[(r() * fl.length) | 0].push([cx + lx * c + lz * s, cy + r() * 0.25, cz - lx * s + lz * c, 0.7 + r() * 0.6]); } };
  const addLeaves = (cx, cy, cz, sx, sz, n, seed, sc = 0.35, yaw = 0) => { const r = rand(seed); const c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < n; i++) { const lx = (r() - 0.5) * sx, lz = (r() - 0.5) * sz; lb.push([cx + lx * c + lz * s, cy + r() * 0.15, cz - lx * s + lz * c, sc * (0.7 + r() * 0.6)]); } };
  const tmpV = new THREE.Vector3();
  const toW = (g, x, y, z) => { g.updateMatrixWorld(true); tmpV.set(x, y, z); g.localToWorld(tmpV); W.worldToLocal(tmpV); return [tmpV.x, tmpV.y, tmpV.z]; };

  // ---------------------------------------------------------------- per-house dressing
  houses.forEach((g, i) => {
    const u = g.userData; if (!u || !u.w) return; const { w, h, d } = u; const r = rand(i * 13 + 7);
    const wy = h * 0.62;
    for (const s of [-1, 1]) {
      const wx = s * w * 0.28;
      // window frame + sill + flower box
      for (const [fx, fy, fw, fh] of [[wx, wy + 1.3, 2.7, 0.22], [wx - 1.25, wy, 0.22, 2.8], [wx + 1.25, wy, 0.22, 2.8]]) mk(rb(fw, fh, 0.28, 0.06, 2), trimM, fx, fy, d / 2 + 0.12, g, false);
      mk(rb(2.9, 0.22, 0.6, 0.06, 2), trimM, wx, wy - 1.3, d / 2 + 0.25, g, false);
      mk(rb(2.6, 0.55, 0.62, 0.1, 2), woodM, wx, wy - 1.68, d / 2 + 0.38, g);
      const [ax, ay, az] = toW(g, wx, wy - 1.35, d / 2 + 0.4); addLeaves(ax, ay, az, 2.3, 0.45, 10, i * 7 + s, 0.32, g.rotation.y); addFlowers(ax, ay + 0.15, az, 2.3, 0.45, 14, i * 9 + s, g.rotation.y);
      // trailing flowers / leaves under the box
      const r2 = rand(i * 3 + s + 50); for (let k = 0; k < 5; k++) { const [tx, ty, tz] = toW(g, wx + (r2() - 0.5) * 2.2, wy - 2.1 - r2() * 0.7, d / 2 + 0.72); lb.push([tx, ty, tz, 0.2 + r2() * 0.1]); if (k % 2) fl[(r2() * fl.length) | 0].push([tx, ty - 0.1, tz + 0.05, 0.6]); }
    }
    // door: step, two potted shrubs, lantern
    mk(rb(3.2, 0.3, 1.4, 0.08, 2), PM({ color: '#c8c0b0', roughness: 0.8 }), 0, 0.15, d / 2 + 0.7, g);
    for (const s of [-1, 1]) { mk(new THREE.CylinderGeometry(0.45, 0.32, 0.8, 14), potM, s * 1.9, 0.4, d / 2 + 0.7, g); const [px, py, pz] = toW(g, s * 1.9, 1.25, d / 2 + 0.7); lb.push([px, py, pz, 0.62]); lb.push([px, py + 0.55, pz, 0.45]); if (r() > 0.4) addFlowers(px, py + 0.4, pz, 0.8, 0.8, 6, i * 5 + s + 3); }
    // ivy climbing one corner on a third of the houses
    if (r() < 0.35) { const sx = (r() > 0.5 ? 1 : -1) * (w / 2 - 0.4); const rr = rand(i + 900); for (let k = 0; k < 70; k++) { const y = Math.pow(rr(), 0.7) * h * 0.95; const spread = 1.2 + (1 - y / h) * 1.6; const [vx, vy, vz] = toW(g, sx - Math.sign(sx) * rr() * spread, y, d / 2 + 0.25); ivy.push([vx, vy, vz, 0.3 + rr() * 0.25]); } }
  });

  // ---------------------------------------------------------------- hedges + picket fences in the gaps of the quay row, planters along the river
  const fenceM = PM({ color: '#ffffff', roughness: 0.5, clearcoat: 0.3 });
  const picketG = new THREE.Group(); W.add(picketG);
  const fence = (x0, x1, z, y = 0) => { for (let x = x0; x <= x1; x += 0.6) { mk(rb(0.22, 1.3, 0.12, 0.05, 2), fenceM, x, y + 0.65, z, picketG, false); } for (const yy of [0.4, 1.0]) mk(new THREE.BoxGeometry(x1 - x0 + 0.3, 0.12, 0.08), fenceM, (x0 + x1) / 2, y + yy, z - 0.1, picketG, false); };
  (o.gaps || []).forEach(([x, z, wdt], k) => { mk(rb(wdt, 1.8, 2.0, 0.6, 3), hedgeM, x, 0.9, z - 2, W); fence(x - wdt / 2, x + wdt / 2, z + 1.5); addFlowers(x, 0.2, z + 0.4, wdt, 1.4, 16, k + 70); addLeaves(x, 0.15, z + 0.4, wdt, 1.4, 8, k + 170, 0.3); });
  (o.planters || []).forEach(([x0, x1, z], k) => { const L = x1 - x0; mk(rb(L, 0.8, 1.4, 0.15, 2), PM({ color: '#b8ac98', roughness: 0.85 }), (x0 + x1) / 2, 0.4, z, W); addLeaves((x0 + x1) / 2, 0.95, z, L - 0.4, 1.0, Math.round(L * 2.5), k + 300, 0.32); addFlowers((x0 + x1) / 2, 1.05, z, L - 0.4, 1.0, Math.round(L * 4), k + 400); });

  // ---------------------------------------------------------------- lawns: instanced grass blades + wildflowers
  (o.lawns || []).forEach(([x0, x1, z0, z1, n], k) => { const r = rand(k * 31 + 11); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); const y = H(x, z); blades.push([x, y, z, 0.5 + r() * 0.7, r() * PI * 2, (r() - 0.5) * 0.5]); if (r() < 0.03) fl[(r() * fl.length) | 0].push([x, y + 0.45 + r() * 0.25, z, 0.45 + r() * 0.3]); } });

  // ---------------------------------------------------------------- café terraces with parasols, barrels & crates
  const parT = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8483a'; g.fillRect(i * 16, 0, 16, h); } });
  const parCols = ['#e8483a', '#2a8ac8', '#3aa85a', '#f2b134'];
  (o.cafes || []).forEach(([x, z], k) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); const pm = PM({ map: parT, color: parCols[k % 4] === '#e8483a' ? '#ffffff' : parCols[k % 4], roughness: 0.75, sheen: 0.6, side: THREE.DoubleSide }); mk(new THREE.ConeGeometry(2.6, 1.0, 16, 1, true), pm, 0, 4.0, 0, g); mk(new THREE.CylinderGeometry(0.07, 0.07, 4, 8), PM({ color: '#e8e0d0' }), 0, 2, 0, g); mk(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20), PM({ color: '#ffffff', roughness: 0.3, clearcoat: 0.6 }), 0, 1.5, 0, g); mk(new THREE.CylinderGeometry(0.1, 0.2, 1.5, 8), PM({ color: '#2a2a32', metalness: 0.6, roughness: 0.4 }), 0, 0.75, 0, g); for (let c = 0; c < 2; c++) { const a = c * PI + 0.4; const ch = new THREE.Group(); ch.position.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5); ch.rotation.y = -a - PI / 2; g.add(ch); mk(rb(0.9, 0.1, 0.9, 0.04, 2), woodM, 0, 0.9, 0, ch); mk(rb(0.9, 0.9, 0.1, 0.04, 2), woodM, 0, 1.35, -0.42, ch); for (const sx of [-0.38, 0.38]) for (const sz of [-0.38, 0.38]) mk(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), PM({ color: '#2a2a32' }), sx, 0.45, sz, ch, false); } mk(new THREE.CylinderGeometry(0.15, 0.12, 0.3, 10), PM({ color: '#ffffff', roughness: 0.2, clearcoat: 1 }), 0.3, 1.7, 0.2, g); addFlowers(x - 0.2, 1.62, z - 0.2, 0.3, 0.3, 4, k + 500); });
  (o.barrels || []).forEach(([x, z], k) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); const br = new THREE.CylinderGeometry(0.75, 0.75, 1.7, 18); const p = br.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.85; const sc = 1 + 0.12 * (1 - y * y); p.setX(i, p.getX(i) * sc); p.setZ(i, p.getZ(i) * sc); } br.computeVertexNormals(); mk(br, woodM, 0, 0.85, 0, g); for (const y of [0.3, 1.4]) mk(new THREE.TorusGeometry(0.84, 0.05, 6, 24), PM({ color: '#3a3a40', metalness: 0.7, roughness: 0.4 }), 0, y, 0, g).rotation.x = PI / 2; mk(rb(1.4, 1.0, 1.0, 0.06, 2), PM({ color: '#b88a50', roughness: 0.7 }), 1.5, 0.5, 0.2, g).rotation.y = 0.3 + k; for (let a = 0; a < 6; a++) fl[a % fl.length].push([x + 1.3 + (a % 3) * 0.35, 1.12, z + 0.05 + Math.floor(a / 3) * 0.35, 1.3]); });

  // ---------------------------------------------------------------- hanging flower baskets on lamp posts
  (o.lamps || []).forEach(([x, z], k) => { const g = new THREE.Group(); g.position.set(x, 0, z); W.add(g); mk(new THREE.BoxGeometry(1.4, 0.08, 0.08), PM({ color: '#2a2a32', metalness: 0.6 }), 0.7, 5.6, 0, g, false); mk(new THREE.SphereGeometry(0.55, 14, 10, 0, PI * 2, PI / 2, PI / 2), PM({ color: '#6a4a2a', roughness: 0.8 }), 1.3, 5.0, 0, g); lb.push([x + 1.3, 5.05, z, 0.55]); addFlowers(x + 1.3, 5.2, z, 1.0, 1.0, 10, k + 600); for (let j = 0; j < 4; j++) lb.push([x + 1.3 + Math.cos(j * 1.6) * 0.5, 4.5 - j * 0.12, z + Math.sin(j * 1.6) * 0.5, 0.22]); });

  // ---------------------------------------------------------------- build all instanced sets
  const dmy = new THREE.Object3D();
  const inst = (geo, mat, arr, place) => { if (!arr.length) return null; const m = new THREE.InstancedMesh(geo, mat, arr.length); arr.forEach((p, i) => { place(dmy, p); dmy.updateMatrix(); m.setMatrixAt(i, dmy.matrix); }); m.castShadow = true; m.receiveShadow = true; W.add(m); return m; };
  fl.forEach((arr, k) => inst(flowerGeo, PM({ color: flowerCols[k], roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#ffffff'), emissive: flowerCols[k], emissiveIntensity: 0.06 }), arr, (d, p) => { d.position.set(p[0], p[1], p[2]); d.scale.setScalar(p[3]); d.rotation.set(0, p[0], 0); }));
  inst(leafBall, hedgeM, lb, (d, p) => { d.position.set(p[0], p[1], p[2]); d.scale.set(p[3] * 1.2, p[3], p[3] * 1.2); d.rotation.set(0, p[2], 0); });
  inst(new THREE.IcosahedronGeometry(1, 0), PM({ color: '#3a8a3a', roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color('#b8ff90'), flatShading: true }), ivy, (d, p) => { d.position.set(p[0], p[1], p[2]); d.scale.set(p[3], p[3], p[3] * 0.5); d.rotation.set(p[0], p[1], 0); });
  const bladeGeo = new THREE.ConeGeometry(0.06, 1, 3); bladeGeo.translate(0, 0.5, 0);
  const bladeM = PM({ color: '#ffffff', roughness: 0.8, sheen: 0.7, sheenColor: new THREE.Color('#d8ff90') }); bladeM.vertexColors = false;
  const gm = inst(bladeGeo, bladeM, blades, (d, p) => { d.position.set(p[0], p[1] - 0.05, p[2]); d.scale.set(1, p[3], 1); d.rotation.set(p[5], p[4], p[5] * 0.6); });
  if (gm) { gm.castShadow = false; const c = new THREE.Color(); const gc = ['#5fae3e', '#4a9a34', '#7ac04a', '#3f8a32', '#8ac850']; blades.forEach((_, i) => { c.set(gc[i % gc.length]); gm.setColorAt(i, c); }); gm.instanceColor.needsUpdate = true; }
  return { picketG, envRT };
}
