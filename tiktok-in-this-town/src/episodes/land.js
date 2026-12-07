// Rich shared landscape around the flat town: rolling hills, a real river valley, snowy mountain ranges, instanced forests,
// draped farm fields with haystacks, a windmill, a hilltop castle, hot-air balloons, puffy clouds and birds.
// Usage: const LD = land(A, W, { castle: [x, z], mill: [x, z] }); LD.H(x, z) gives ground height; call LD.update(t) per frame.
export function land(A, W, o = {}) {
  const { THREE, canvasTex, rand } = A; const PI = Math.PI; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const PM = (p) => new THREE.MeshPhysicalMaterial(p);
  const mk = (geo, mat, x, y, z, p, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; p.add(m); return m; };
  const tex = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
  const RZ = o.river ?? 22, FX = o.flatX ?? 165, FZ0 = o.flatZ0 ?? -125, FZ1 = o.flatZ1 ?? 60;
  // ---------------------------------------------------------------- noise + height field
  const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi; const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, z, oc = 5) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oc; i++) { s += a * vn(x * f, z * f); f *= 2.03; a *= 0.5; } return s; };
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const H = (x, z) => {
    const dx = Math.max(0, Math.abs(x) - FX), dz = Math.max(0, FZ0 - z, z - FZ1); const d = Math.hypot(dx, dz); const r = Math.hypot(x, z);
    let h = sstep(0, 140, d) * (fbm(x * 0.006, z * 0.006) * 95 + d * 0.09);
    h += sstep(900, 1700, r) * (260 + fbm(x * 0.002 + 7, z * 0.002) * 420 + Math.pow(fbm(x * 0.004, z * 0.004 + 3), 3) * 500);
    const rv = Math.abs(z - RZ - Math.sin(x * 0.004) * (Math.abs(x) > FX ? 30 : 0)); h *= sstep(9, 70, rv); if (rv < 9) h = -1.6 * (1 - rv / 9);
    return h;
  };
  // ---------------------------------------------------------------- terrain mesh with vertex colours + detail texture
  const SIZE = 6000, SEG = 340; const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-PI / 2);
  const pos = geo.attributes.position; const col = new Float32Array(pos.count * 3); const c = new THREE.Color();
  const grassA = new THREE.Color('#5fae3e'), grassB = new THREE.Color('#3f8a32'), dry = new THREE.Color('#a8b048'), rock = new THREE.Color('#8a8478'), snow = new THREE.Color('#f4f8ff'), sand = new THREE.Color('#d8c890');
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const inTown = Math.abs(x) < FX - 5 && z > FZ0 + 5 && z < FZ1 - 5 && Math.abs(z - RZ) > 10; const h = inTown ? 0 : H(x, z); pos.setY(i, inTown ? -0.05 : h);
    const e = 2; const sl = Math.abs(H(x + e, z) - H(x - e, z)) + Math.abs(H(x, z + e) - H(x, z - e)); const n = fbm(x * 0.02, z * 0.02, 3);
    c.copy(grassA).lerp(grassB, n).lerp(dry, Math.max(0, fbm(x * 0.004 + 9, z * 0.004, 3) - 0.55) * 1.6);
    if (Math.abs(z - RZ) < 13 && h < 1.5) c.lerp(sand, 0.7);
    c.lerp(rock, sstep(1.6, 4.5, sl) * 0.85 + sstep(220, 360, h) * 0.7); c.lerp(snow, sstep(380 + n * 80, 470 + n * 80, h));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const detT = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const r = rand(5); for (let i = 0; i < 5000; i++) { const v = 200 + Math.floor(r() * 55); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * w, r() * h, 2, 3); } }, [600, 600]);
  const terrain = mk(geo, PM({ vertexColors: true, map: detT, bumpMap: detT, bumpScale: 1.5, roughness: 0.92, sheen: 0.4, sheenColor: new THREE.Color('#e0ffb0') }), 0, 0, 0, W, false);
  // ---------------------------------------------------------------- river water (animated ripples)
  const rip = tex(256, 256, (g, w, h) => { g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h); const r = rand(8); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '170,170,255' : '90,90,255'},0.6)`; g.lineWidth = 1 + r() * 2; g.beginPath(); const x = r() * w, y = r() * h; g.ellipse(x, y, 8 + r() * 20, 2 + r() * 4, 0, 0, 7); g.stroke(); } }, [60, 2]);
  const waterM = PM({ color: '#3a9ad0', roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, normalMap: rip, normalScale: new THREE.Vector2(0.4, 0.4), transparent: true, opacity: 0.92 });
  const water = mk(new THREE.PlaneGeometry(SIZE, 26, 200, 1), waterM, 0, -0.45, RZ, W, false); water.rotation.x = -PI / 2;
  { const wp = water.geometry.attributes.position; for (let i = 0; i < wp.count; i++) { const x = wp.getX(i); wp.setY(i, wp.getY(i) - (Math.abs(x) > FX ? Math.sin(x * 0.004) * 30 : 0)); } }
  // stone bridges over the river
  const stoneT = tex(256, 128, (g, w, h) => { g.fillStyle = '#8a8070'; g.fillRect(0, 0, w, h); const r = rand(3); for (let y = 0; y < h; y += 16) { let x = -((y / 16) % 2) * 12; while (x < w) { const bw = 20 + r() * 20; g.fillStyle = `hsl(35,${10 + r() * 10}%,${62 + r() * 16}%)`; g.beginPath(); g.roundRect(x + 1, y + 1, bw - 2, 14, 3); g.fill(); x += bw; } } }, [3, 1]);
  const stoneM = PM({ map: stoneT, bumpMap: stoneT, bumpScale: 2, roughness: 0.85 });
  for (const bx of (o.bridges || [-80, 80])) { const g = new THREE.Group(); g.position.set(bx, 0, RZ); W.add(g); const arch = new THREE.Shape(); arch.moveTo(-14, -2); arch.lineTo(14, -2); arch.lineTo(14, 3); arch.lineTo(-14, 3); const hole = new THREE.Path(); hole.absarc(0, -2, 7, 0, PI, false); arch.holes.push(hole); const ag = new THREE.ExtrudeGeometry(arch, { depth: 8, bevelEnabled: false }); ag.translate(0, 0, -4); const a = mk(ag, stoneM, 0, 0, 0, g); a.rotation.y = PI / 2; for (const s of [-1, 1]) { const w = mk(new THREE.BoxGeometry(0.8, 1.2, 28), stoneM, s * 3.8, 3.6, 0, g); void w; } }
  // ---------------------------------------------------------------- instanced forests
  const pineM = PM({ color: '#2e6a3a', roughness: 0.85, flatShading: true }), pineM2 = PM({ color: '#3f7f3a', roughness: 0.85, flatShading: true }), trunkM = PM({ color: '#6a4a2e', roughness: 0.9 });
  const roundM = PM({ color: '#4f9a3e', roughness: 0.8, flatShading: true, sheen: 0.5, sheenColor: new THREE.Color('#c8ffa0') });
  const NP = o.trees ?? 2600; const pts = []; { const r = rand(o.seed || 31); let tries = 0; while (pts.length < NP && tries < NP * 12) { tries++; const a = r() * PI * 2, d = 190 + Math.pow(r(), 0.8) * 1250; const x = Math.cos(a) * d, z = Math.sin(a) * d; const h = H(x, z); if (h < 2 || h > 330) continue; if (Math.abs(z - RZ) < 30) continue; if (fbm(x * 0.006 + 40, z * 0.006, 3) < 0.45) continue; const sl = Math.abs(H(x + 3, z) - H(x - 3, z)) + Math.abs(H(x, z + 3) - H(x, z - 3)); if (sl > 9) continue; pts.push([x, h, z, 0.7 + r() * 0.9, r() < 0.3]); } }
  const pineGeo = (() => { const gs = [new THREE.ConeGeometry(4.2, 8, 7), new THREE.ConeGeometry(3.3, 7, 7), new THREE.ConeGeometry(2.3, 6, 7)]; gs[0].translate(0, 7, 0); gs[1].translate(0, 11, 0); gs[2].translate(0, 14.5, 0); return gs; })();
  const inst = (g, m, list, fn) => { const im = new THREE.InstancedMesh(g, m, list.length); const d = new THREE.Object3D(); list.forEach((p, i) => { fn(d, p, i); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = true; im.receiveShadow = true; W.add(im); return im; };
  const pines = pts.filter(p => !p[4]), rounds = pts.filter(p => p[4]);
  const place = (d, p) => { d.position.set(p[0], p[1] - 0.5, p[2]); d.scale.setScalar(p[3]); d.rotation.set(0, p[0] * 0.13, 0); };
  pineGeo.forEach((g, k) => inst(g, k % 2 ? pineM2 : pineM, pines, place));
  const trunkG = new THREE.CylinderGeometry(0.6, 0.9, 5, 6); trunkG.translate(0, 2.5, 0); inst(trunkG, trunkM, pts, place);
  const blobG = new THREE.IcosahedronGeometry(5, 1); blobG.translate(0, 9, 0); inst(blobG, roundM, rounds, place);
  // ---------------------------------------------------------------- draped farm fields + haystacks + fences
  const fieldCols = [['#d8b840', '#c8a030'], ['#7ab848', '#5a9a38'], ['#b8783a', '#9a6030'], ['#e8d060', '#d0b848'], ['#9ac858', '#80b040']];
  const fieldsAt = o.fields || [[300, 160], [-320, 170], [420, -40], [-440, -60], [220, 300], [-200, 320]];
  fieldsAt.forEach(([fx, fz], i) => { const [c1, c2] = fieldCols[i % fieldCols.length]; const t = tex(128, 128, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 7); }, [4, 4]); const W2 = 120, D2 = 90; const fg = new THREE.PlaneGeometry(W2, D2, 24, 18); fg.rotateX(-PI / 2); fg.rotateY(i * 0.5); const fp = fg.attributes.position; for (let k = 0; k < fp.count; k++) fp.setY(k, H(fx + fp.getX(k), fz + fp.getZ(k)) + 0.35); fg.computeVertexNormals(); mk(fg, PM({ map: t, bumpMap: t, bumpScale: 2, roughness: 0.95 }), fx, 0, fz, W, false);
    const r = rand(i + 9); if (i % 2 === 0) for (let k = 0; k < 6; k++) { const x = fx + (r() - 0.5) * 90, z = fz + (r() - 0.5) * 60; const hs = mk(new THREE.CylinderGeometry(3, 3, 4.5, 16), PM({ color: '#e8c860', roughness: 0.95, bumpMap: detT, bumpScale: 3 }), x, H(x, z) + 2.4, z, W); hs.rotation.z = PI / 2; hs.rotation.y = r() * 3; } });
  // ---------------------------------------------------------------- windmill (rotating sails)
  const sails = new THREE.Group();
  if (o.mill !== false) { const [mx, mz] = o.mill || [260, -260]; const my = H(mx, mz); const g = new THREE.Group(); g.position.set(mx, my, mz); g.rotation.y = Math.atan2(-mx, -mz); W.add(g); const wall = PM({ color: '#f2ead8', roughness: 0.8 }); mk(new THREE.CylinderGeometry(7, 10, 30, 20), wall, 0, 15, 0, g); mk(new THREE.ConeGeometry(9, 9, 20), PM({ color: '#a8402a', roughness: 0.6 }), 0, 34.5, 0, g); mk(new THREE.BoxGeometry(4, 6, 0.5), PM({ color: '#6a4a2e' }), 0, 3, 9.6, g); sails.position.set(0, 28, 9.5); g.add(sails); mk(new THREE.CylinderGeometry(1.2, 1.2, 3, 10), PM({ color: '#5a3a20' }), 0, 0, -0.5, sails).rotation.x = PI / 2; const sm = PM({ color: '#fff8ea', roughness: 0.7, side: THREE.DoubleSide }); for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = k * PI / 2; sails.add(arm); mk(new THREE.BoxGeometry(0.8, 20, 0.6), PM({ color: '#6a4a2e' }), 0, 10, 0.6, arm); mk(new THREE.PlaneGeometry(5, 16), sm, 2.8, 11, 0.8, arm); } }
  // ---------------------------------------------------------------- hilltop castle (towers, walls, banners)
  const castle = new THREE.Group(); const banners = [];
  if (o.castle !== false) { const [cx, cz] = o.castle || [-300, -330]; castle.position.set(cx, H(cx, cz) - 1, cz); castle.rotation.y = Math.atan2(-cx, -cz); W.add(castle); const cs = PM({ map: stoneT, bumpMap: stoneT, bumpScale: 2, roughness: 0.85, color: '#e8e0d0' }); const roofM = PM({ color: o.castleRoof || '#3a4a8a', roughness: 0.5, clearcoat: 0.4 });
    const tower = (x, z, r, h) => { mk(new THREE.CylinderGeometry(r, r * 1.1, h, 20), cs, x, h / 2, z, castle); mk(new THREE.ConeGeometry(r * 1.3, r * 2.2, 20), roofM, x, h + r * 1.1, z, castle); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; mk(new THREE.BoxGeometry(1.4, 1.6, 1.4), cs, x + Math.cos(a) * r, h + 0.6, z + Math.sin(a) * r, castle); } const pole = mk(new THREE.CylinderGeometry(0.15, 0.15, 6, 6), PM({ color: '#333' }), x, h + r * 2.2 + 3, z, castle); void pole; const b = mk(new THREE.PlaneGeometry(4, 2.4, 8, 1), PM({ color: o.bannerCol || '#e2443a', side: THREE.DoubleSide, roughness: 0.7 }), x + 2, h + r * 2.2 + 4.8, z, castle, false); banners.push(b); };
    for (const [x, z] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) tower(x, z, 5, 26); tower(0, -6, 8, 42);
    for (const [x, z, w, d] of [[0, -22, 44, 3], [0, 22, 44, 3], [-22, 0, 3, 44], [22, 0, 3, 44]]) { mk(new THREE.BoxGeometry(w, 16, d), cs, x, 8, z, castle); }
    mk(new THREE.BoxGeometry(7, 9, 3.4), PM({ color: '#3a2a1a' }), 0, 4.5, 22.2, castle);
    const winGM = new THREE.MeshStandardMaterial({ color: '#ffd890', emissive: '#ffb050', emissiveIntensity: 0.6 }); for (let k = 0; k < 6; k++) mk(new THREE.BoxGeometry(1.6, 2.6, 0.4), winGM, -3 + (k % 3) * 3, 22 + Math.floor(k / 3) * 8, 2.2, castle, false); }
  // ---------------------------------------------------------------- hot-air balloons
  const balloons = [];
  (o.balloons || [[-200, 180, -400], [260, 220, -520], [60, 260, -700]]).forEach(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); W.add(g); const bt = tex(256, 128, (gg, w, h) => { const cc = [['#e2443a', '#ffd040'], ['#3a7ad8', '#ffffff'], ['#2ab0a8', '#ff8a2a']][i % 3]; for (let k = 0; k < 12; k++) { gg.fillStyle = cc[k % 2]; gg.fillRect(k * w / 12, 0, w / 12 + 1, h); } }); const env = mk(new THREE.SphereGeometry(10, 32, 24), PM({ map: bt, roughness: 0.5, clearcoat: 0.4 }), 0, 0, 0, g); env.scale.set(1, 1.2, 1); mk(new THREE.ConeGeometry(6, 8, 24, 1, true), PM({ map: bt, roughness: 0.5, side: THREE.DoubleSide }), 0, -12, 0, g).rotation.x = PI; mk(new THREE.BoxGeometry(3, 2.4, 3), PM({ color: '#8a5a30', roughness: 0.9 }), 0, -19, 0, g); balloons.push([g, y, i]); });
  // ---------------------------------------------------------------- puffy clouds (instanced) + birds
  const cloudPts = []; { const r = rand(12); for (let k = 0; k < (o.clouds ?? 26); k++) { const a = r() * PI * 2, d = 300 + r() * 1700, cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = 320 + r() * 260; for (let j = 0; j < 9; j++) cloudPts.push([cx + (r() - 0.5) * 70, cy + r() * 14, cz + (r() - 0.5) * 30, 12 + r() * 16]); } }
  const cloudIM = inst(new THREE.IcosahedronGeometry(1, 2), PM({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25, sheen: 1 }), cloudPts, (d, p) => { d.position.set(p[0], p[1], p[2]); d.scale.set(p[3] * 1.3, p[3] * 0.8, p[3]); d.rotation.set(0, 0, 0); }); cloudIM.castShadow = false;
  const birds = new THREE.Group(); W.add(birds); const birdM = PM({ color: '#2a2a32', side: THREE.DoubleSide }); const birdL = []; for (let k = 0; k < 14; k++) { const b = new THREE.Group(); birds.add(b); for (const s of [-1, 1]) { const w = mk(new THREE.PlaneGeometry(2.2, 0.7), birdM, s * 1.1, 0, 0, b, false); w.rotation.x = -PI / 2; b.userData[s] = w; } birdL.push(b); }
  // ---------------------------------------------------------------- per frame
  const update = (t) => {
    rip.offset.set(t * 0.02, Math.sin(t * 0.3) * 0.01); sails.rotation.z = -t * 0.8;
    banners.forEach((b, i) => { const bp = b.geometry.attributes.position; for (let k = 0; k < bp.count; k++) bp.setZ(k, Math.sin(bp.getX(k) * 1.6 - t * 6 + i) * 0.35 * (bp.getX(k) + 2) / 4); bp.needsUpdate = true; });
    balloons.forEach(([g, y, i]) => { g.position.y = y + Math.sin(t * 0.4 + i * 2) * 4; g.rotation.y = t * 0.05 + i; });
    birdL.forEach((b, k) => { const a = t * 0.25 + k * 0.18, R = 120 + (k % 4) * 8; b.position.set(Math.cos(a) * R + 40, 130 + Math.sin(k * 1.7) * 6 + Math.sin(t * 2 + k) * 2, Math.sin(a) * R - 160); b.rotation.y = -a; const f = Math.sin(t * 9 + k) * 0.6; b.userData[-1].rotation.z = f; b.userData[1].rotation.z = -f; });
  };
  return { H, update, terrain, water, waterM, castle, sails, fbm };
}
