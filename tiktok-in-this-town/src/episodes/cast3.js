// cast3 — a brand-new, hand-built cast. Roblox proportions (same skeleton as v2 so scene.pose works),
// but every outfit is textured (knit, leather, denim, velvet, glossy rubber...), stitched, accessorised,
// and every face is drawn with its own eyes, brows, freckles, blush and lip-sync mouths.
export function cast3(A) {
  const { THREE, scene, rb, canvasTex, prop } = A;

  // ------------------------------------------------------------------ textures
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const T = (w, h, draw, rep = [1, 1]) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t; };
  const shade = (c, l) => '#' + new THREE.Color(c).offsetHSL(0, 0, l).getHexString();
  const stitch = (g, w, h, col = 'rgba(255,240,210,0.55)', inset = 9) => { g.save(); g.setLineDash([7, 6]); g.lineWidth = 2.5; g.strokeStyle = col; g.strokeRect(inset, inset, w - inset * 2, h - inset * 2); g.restore(); };
  const tcache = {};
  function fabric(kind, base, o = {}) {
    const key = [kind, base, JSON.stringify(o)].join('|'); if (tcache[key]) return tcache[key];
    const r = rnd(o.seed || 7);
    const t = T(256, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      if (kind === 'knit' || kind === 'cable') { for (let y = 0; y < h; y += 14) for (let x = 0; x < w; x += 14) { g.strokeStyle = shade(base, 0.08 + r() * 0.04); g.lineWidth = 4; g.beginPath(); g.moveTo(x + 1, y + 1); g.lineTo(x + 7, y + 12); g.lineTo(x + 13, y + 1); g.stroke(); g.strokeStyle = shade(base, -0.1); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 7, y + 13); g.lineTo(x + 7, y + 7); g.stroke(); } if (kind === 'cable') for (const cx of [64, 192]) { g.strokeStyle = shade(base, 0.12); g.lineWidth = 12; for (let y = -32; y < h + 32; y += 64) { g.beginPath(); g.moveTo(cx - 14, y); g.bezierCurveTo(cx + 18, y + 16, cx + 18, y + 16, cx - 14, y + 32); g.moveTo(cx + 14, y + 32); g.bezierCurveTo(cx - 18, y + 48, cx - 18, y + 48, cx + 14, y + 64); g.stroke(); } g.strokeStyle = shade(base, -0.12); g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 26, 0); g.lineTo(cx - 26, h); g.moveTo(cx + 26, 0); g.lineTo(cx + 26, h); g.stroke(); } }
      else if (kind === 'leather') { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,230,200' : '40,20,10'},${0.04 + r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 7, 0, 7); g.fill(); } for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(30,15,5,0.18)'; g.lineWidth = 1.2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } stitch(g, w, h, o.stitch || 'rgba(255,225,170,0.6)'); }
      else if (kind === 'denim' || kind === 'twill') { for (let i = -h; i < w + h; i += 5) { g.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.07})`; g.lineWidth = 2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 3, 1); } stitch(g, w, h, o.stitch || 'rgba(255,190,90,0.75)'); }
      else if (kind === 'canvas') { for (let i = 0; i < w; i += 4) { g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.03})`; g.fillRect(i, 0, 1.5, h); g.fillRect(0, i, w, 1.5); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.06})`; g.fillRect(r() * w, r() * h, 2, 2); } stitch(g, w, h, o.stitch || 'rgba(255,240,200,0.5)'); }
      else if (kind === 'velvet') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, shade(base, 0.05)); gr.addColorStop(1, shade(base, -0.05)); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 1, 1); } if (o.embroider) { g.strokeStyle = o.embroider; g.lineWidth = 3; for (let y = 20; y < h; y += 64) for (let x = 20; x < w; x += 64) { g.beginPath(); g.arc(x, y, 12, 0.2, 5.5); g.stroke(); g.beginPath(); g.moveTo(x + 12, y); g.quadraticCurveTo(x + 26, y + 16, x + 14, y + 28); g.stroke(); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fillStyle = o.embroider; g.fill(); } } }
      else if (kind === 'stripes') { const n = o.n || 8; for (let i = 0; i < n; i++) if (i % 2) { g.fillStyle = o.c2; g.fillRect(0, i * h / n, w, h / n); } for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(0,0,0,0.04)'; g.fillRect(i, 0, 1.5, h); } }
      else if (kind === 'vstripes') { const n = o.n || 8; for (let i = 0; i < n; i++) if (i % 2) { g.fillStyle = o.c2; g.fillRect(i * w / n, 0, w / n, h); } }
      else if (kind === 'floral') { for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.fillStyle = o.petal || '#ffd0e0'; g.beginPath(); g.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 3.5, a, 0, 7); g.fill(); } g.fillStyle = '#ffd040'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,120,60,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 8, y + 6); g.quadraticCurveTo(x + 16, y + 10, x + 20, y + 4); g.stroke(); } }
      else if (kind === 'plaid') { g.globalAlpha = 0.45; for (let i = 0; i < w; i += 64) { g.fillStyle = o.c2; g.fillRect(i, 0, 22, h); g.fillRect(0, i, w, 22); } g.globalAlpha = 0.6; g.fillStyle = o.c3 || '#ffffff'; for (let i = 30; i < w; i += 64) { g.fillRect(i, 0, 3, h); g.fillRect(0, i, w, 3); } g.globalAlpha = 1; }
      else if (kind === 'check') { const s = o.s || 32; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) if (((x + y) / s) % 2 === 0) { g.fillStyle = o.c2; g.fillRect(x, y, s, s); } }
      else if (kind === 'fleece') { for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,100,80'},${0.08 + r() * 0.12})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 4, 0, 7); g.fill(); } }
      else if (kind === 'gloss') { for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.03})`; g.fillRect(r() * w, r() * h, 2, 2); } }
      else if (kind === 'splatter') { for (let i = 0; i < 40; i++) { g.fillStyle = ['#e8402a', '#2a8ae8', '#ffd020', '#5ac85a', '#c85ae8'][i % 5]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); g.fill(); } stitch(g, w, h); }
      else if (kind === 'yarn') { for (let y = 0; y < h; y += 8) { g.strokeStyle = shade(base, (y / 8) % 2 ? 0.1 : -0.08); g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 16) g.quadraticCurveTo(x + 8, y + 4, x + 16, y); g.stroke(); } }
      if (kind !== 'gloss' && !o.noFold) { const r2 = rnd((o.seed || 7) + 99); for (let i = 0; i < 9; i++) { const x = r2() * w, y = r2() * h, l = 40 + r2() * 90, a = (r2() - 0.5) * 0.9 + (r2() > 0.5 ? Math.PI / 2 : 0); g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -6, 0, 6); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.13)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, l / 2, 5, 0, 0, 7); g.fill(); g.restore(); } const vg = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75); vg.addColorStop(0, 'rgba(255,255,255,0.04)'); vg.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); }
      if (o.stitch === true) stitch(g, w, h);
    }, o.rep || [1, 1]);
    tcache[key] = t; return t;
  }
  const PM = (o) => new THREE.MeshPhysicalMaterial(o);
  const cloth = (kind, base, o = {}) => { const t = fabric(kind, base, o); return PM({ map: t, bumpMap: t, bumpScale: o.bump ?? (kind === 'knit' || kind === 'cable' ? 3 : 1), roughness: o.rough ?? (kind === 'leather' ? 0.5 : kind === 'gloss' ? 0.18 : 0.85), sheen: o.sheen ?? (kind === 'velvet' ? 1 : kind === 'leather' || kind === 'gloss' ? 0 : 0.5), sheenColor: new THREE.Color(o.sheenColor || '#ffffff'), sheenRoughness: 0.5, clearcoat: o.clear ?? (kind === 'gloss' ? 1 : kind === 'leather' ? 0.35 : 0), clearcoatRoughness: 0.2, emissive: o.emissive || '#000000', emissiveIntensity: o.ei || 0 }); };
  const solid = (c, o = {}) => PM({ color: c, roughness: o.rough ?? 0.5, metalness: o.metal ?? 0, clearcoat: o.clear ?? 0.25, clearcoatRoughness: 0.25, sheen: o.sheen ?? 0, sheenColor: new THREE.Color('#ffffff'), emissive: o.emissive || '#000000', emissiveIntensity: o.ei || 0, transparent: !!o.opacity, opacity: o.opacity ?? 1 });
  // hair: fine strand texture + bump, soft sheen and a clearcoat highlight band
  const hairM = (c, o = {}) => { const key = 'hair|' + c; if (!tcache[key]) tcache[key] = T(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rnd(c.length * 31 + 5); for (let i = 0; i < 520; i++) { const x = r() * w, l = 30 + r() * 90, y = r() * h; g.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.1})` : `rgba(0,0,0,${0.08 + r() * 0.14})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (r() - 0.5) * 10, y + l * 0.3, x + (r() - 0.5) * 10, y + l * 0.6, x + (r() - 0.5) * 12, y + l); g.stroke(); } }, [1.5, 1.5]); const t = tcache[key]; return PM({ color: '#ffffff', map: t, bumpMap: t, bumpScale: 2.2, roughness: o.rough ?? 0.45, metalness: o.metal ?? 0, clearcoat: Math.max(o.clear ?? 0.3, 0.35), clearcoatRoughness: 0.3, sheen: o.sheen ?? 0.7, sheenColor: new THREE.Color(shade(c, 0.35)), sheenRoughness: 0.35 }); };
  // skin: soft pores + warm tone variation, darker toward the neck (baked occlusion)
  const skinTex = (c) => { const key = 'skin|' + c; if (!tcache[key]) tcache[key] = T(512, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rnd(c.length * 17 + 3); for (let i = 0; i < 9000; i++) { g.fillStyle = r() > 0.55 ? `rgba(255,190,170,${r() * 0.06})` : `rgba(120,60,40,${r() * 0.045})`; g.beginPath(); g.arc(r() * w, r() * h, 0.8 + r() * 2.2, 0, 7); g.fill(); } const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,230,0.06)'); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,30,20,0.16)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); return tcache[key]; };
  const brass = solid('#e0a84a', { metal: 0.95, rough: 0.28, clear: 0.6 }), silver = solid('#d8dce4', { metal: 0.95, rough: 0.25 }), gold = solid('#ffcc55', { metal: 1, rough: 0.2, clear: 0.8 });
  const M_ = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, r, mat, x, y, z, p) => M_(rb(w, h, d, r, 5), mat, x, y, z, p);
  const sph = (r, mat, x, y, z, p, seg = 20) => M_(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z, p);
  const cyl = (rt, rbt, h, mat, x, y, z, p, seg = 20) => M_(new THREE.CylinderGeometry(rt, rbt, h, seg), mat, x, y, z, p);
  const tor = (R, r, mat, x, y, z, p, arc = Math.PI * 2) => M_(new THREE.TorusGeometry(R, r, 10, 28, arc), mat, x, y, z, p);

  // ------------------------------------------------------------------ faces (512 x 448, drawn per character)
  const fcache = {};
  function faceTex(F, expr, m) {
    const key = F.id + '|' + expr + '|' + m; if (fcache[key]) return fcache[key];
    const t = canvasTex(1024, 896, (g, w2, h2) => { g.scale(2, 2); const w = 512, h = 448;
      g.clearRect(0, 0, w, h);
      const ex = [176, 336], ey = 196;
      // blush + freckles
      if (F.blush) for (const x of [118, 394]) { const gr = g.createRadialGradient(x, 290, 4, x, 290, 54); gr.addColorStop(0, F.blush); gr.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = gr; g.fillRect(x - 60, 230, 120, 120); }
      if (F.freckles) { g.fillStyle = F.freckles; for (const [x, y] of [[112, 262], [130, 276], [100, 282], [146, 262], [400, 262], [382, 276], [412, 282], [366, 262], [124, 296], [388, 296]]) { g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); } }
      const closed = expr === 'blink' || expr === 'happy';
      const browY = { shock: -26, open: -18, worried: -8, sad: -6, angry: 8, smug: 2, scared: -22, happy: -10 }[expr] ?? -2;
      const browT = { worried: -0.35, sad: -0.3, scared: -0.35, angry: 0.4, smug: 0.15 }[expr] ?? 0;
      // brows
      for (const s of [-1, 1]) { const x = s < 0 ? ex[0] : ex[1]; g.save(); g.translate(x, ey - 82 + browY); g.rotate(s * browT * (F.browFlip ? -1 : 1)); g.fillStyle = F.brow; g.beginPath(); const bw = F.browW || 44, bh = F.browH || 11; g.ellipse(0, 0, bw, bh, s * (expr === 'smug' && s > 0 ? -0.2 : 0), Math.PI * 1.05, Math.PI * 1.95, false); g.ellipse(0, 4, bw * 0.9, bh * 0.4, 0, 0, 7); g.fill(); g.restore(); }
      // eyes
      for (const s of [0, 1]) {
        const x = ex[s];
        if (closed) { g.strokeStyle = '#2a1a14'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); if (expr === 'happy') { g.moveTo(x - 34, ey + 8); g.quadraticCurveTo(x, ey - 30, x + 34, ey + 8); } else { g.moveTo(x - 34, ey + 4); g.quadraticCurveTo(x, ey + 18, x + 34, ey + 4); } g.stroke(); if (F.lash) { g.lineWidth = 5; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x + k * 32, ey + 4); g.lineTo(x + k * 44, ey - 6); g.stroke(); } } continue; }
        const big = expr === 'shock' || expr === 'scared' ? 1.18 : expr === 'open' ? 1.08 : 1;
        const rx = (F.eyeW || 40) * big, ry = (F.eyeH || 50) * big;
        g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1a14'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
        const pr = expr === 'shock' || expr === 'scared' ? 0.55 : 0.78; const look = F.look || 0;
        const ix = x + look * 8, iy = ey + 6;
        const gr = g.createRadialGradient(ix, iy - 6, 3, ix, iy, rx * pr); gr.addColorStop(0, shade(F.eye, 0.25)); gr.addColorStop(0.7, F.eye); gr.addColorStop(1, shade(F.eye, -0.2)); g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, rx * pr, ry * pr * 0.92, 0, 0, 7); g.fill();
        g.save(); g.beginPath(); g.ellipse(ix, iy, rx * pr, ry * pr * 0.92, 0, 0, 7); g.clip(); for (let k = 0; k < 28; k++) { const an = k / 28 * Math.PI * 2; g.strokeStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(ix + Math.cos(an) * rx * pr * 0.4, iy + Math.sin(an) * ry * pr * 0.4); g.lineTo(ix + Math.cos(an) * rx * pr, iy + Math.sin(an) * ry * pr); g.stroke(); } g.lineWidth = 5; g.strokeStyle = 'rgba(10,5,5,0.45)'; g.beginPath(); g.ellipse(ix, iy, rx * pr - 2, ry * pr * 0.92 - 2, 0, 0, 7); g.stroke(); const ls = g.createLinearGradient(0, ey - ry, 0, ey - ry * 0.2); ls.addColorStop(0, 'rgba(40,20,20,0.35)'); ls.addColorStop(1, 'rgba(40,20,20,0)'); g.restore(); g.save(); g.beginPath(); g.ellipse(x, ey, rx - 3, ry - 3, 0, 0, 7); g.clip(); g.fillStyle = ls; g.fillRect(x - rx, ey - ry, rx * 2, ry * 0.8); g.restore();
        g.fillStyle = '#120a08'; g.beginPath(); g.ellipse(ix, iy + 2, rx * pr * 0.48, ry * pr * 0.46, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - rx * 0.22, iy - ry * 0.26, rx * 0.2, ry * 0.18, -0.4, 0, 7); g.fill(); g.beginPath(); g.arc(ix + rx * 0.22, iy + ry * 0.2, rx * 0.08, 0, 7); g.fill();
        // lids
        g.fillStyle = F.skin;
        if (expr === 'smug' || expr === 'tired') { g.beginPath(); g.ellipse(x, ey - ry * 0.55, rx + 6, ry * 0.62, 0, 0, 7); g.fill(); g.strokeStyle = '#2a1a14'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - rx, ey - ry * 0.05); g.lineTo(x + rx, ey - ry * 0.05); g.stroke(); }
        if (expr === 'angry') { g.beginPath(); g.moveTo(x - rx - 8, ey - ry - 8); g.lineTo(x + rx + 8, ey - ry - 8); g.lineTo(s ? x - rx : x + rx, ey - ry * 0.25); g.closePath(); g.fill(); }
        if (F.lash) { g.strokeStyle = '#2a1a14'; g.lineWidth = 5; g.lineCap = 'round'; const o = s ? 1 : -1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + o * (rx * 0.55 + k * 9), ey - ry * (0.82 - k * 0.2)); g.lineTo(x + o * (rx * 0.85 + k * 12), ey - ry * (1.05 - k * 0.2)); g.stroke(); } }
      }
      if (expr === 'scared' || expr === 'worried' && F.sweat) { g.fillStyle = '#8fd8ff'; g.strokeStyle = '#2a7fb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(440, 70); g.quadraticCurveTo(466, 120, 440, 136); g.quadraticCurveTo(414, 120, 440, 70); g.fill(); g.stroke(); }
      // mouth
      const cx = 256, my = 318; const sad = ['worried', 'sad', 'scared'].includes(expr);
      g.lineCap = 'round';
      if (m === 0) {
        if (expr === 'shock' || expr === 'open') { g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(cx, my + 4, 18, 22, 0, 0, 7); g.fill(); }
        else if (expr === 'grin' || expr === 'happy') { g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(cx - 44, my - 6); g.quadraticCurveTo(cx, my + 50, cx + 44, my - 6); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - 40, my - 4); g.quadraticCurveTo(cx, my + 8, cx + 40, my - 4); g.lineTo(cx + 36, my - 4); g.closePath(); g.fill(); g.fillRect(cx - 38, my - 6, 76, 10); g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(cx, my + 26, 18, 8, 0, 0, 7); g.fill(); }
        else if (expr === 'smug') { g.strokeStyle = '#5a1420'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 30, my + 6); g.quadraticCurveTo(cx + 10, my + 12, cx + 36, my - 10); g.stroke(); }
        else { g.strokeStyle = '#5a1420'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 32, my); g.quadraticCurveTo(cx, my + (sad ? -14 : expr === 'angry' || expr === 'serious' ? 0 : 20), cx + 32, my); g.stroke(); }
      } else {
        const Wd = [0, 18, 28, 36][m], Hh = [0, 10, 20, 30][m];
        g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(cx, my + Hh * 0.45, Wd, Hh, 0, 0, 7); g.fill();
        if (m >= 2) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, my + Hh * 0.45 - Hh * 0.72, Wd * 0.7, Hh * 0.24, 0, 0, 7); g.fill(); }
        g.fillStyle = '#f07a8a'; g.beginPath(); g.ellipse(cx, my + Hh * 0.95, Wd * 0.55, Hh * 0.36, 0, 0, 7); g.fill();
      }
    });
    t.colorSpace = THREE.SRGBColorSpace; fcache[key] = t; return t;
  }

  // ------------------------------------------------------------------ skeleton
  const headGeo = rb(1.52, 1.32, 1.32, 0.4, 7);
  const eyeDome = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); eyeDome.rotateX(Math.PI / 2);
  const eyeLensM = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: 1.6 }); const faceGeo = new THREE.PlaneGeometry(1.32, 1.155);
  function base(o) {
    const c = { root: new THREE.Group(), body: new THREE.Group(), v3: true, face: 'smile', F: o.F, anims: [] };
    c.root.add(c.body); c.F.skin = o.skin;
    const skin = PM({ color: '#ffffff', map: skinTex(o.skin), bumpMap: skinTex(o.skin), bumpScale: 0.6, roughness: 0.5, sheen: 0.55, sheenColor: new THREE.Color('#ffc8b0'), sheenRoughness: 0.4, clearcoat: 0.15, clearcoatRoughness: 0.45 }); c.skinM = skin;
    c.torso = box(o.tw || 2, o.th || 2, o.td || 1, 0.16, o.torso, 0, 3, 0, c.body);
    c.legL = new THREE.Group(); c.legL.position.set(-0.5, 2, 0); c.legR = new THREE.Group(); c.legR.position.set(0.5, 2, 0); c.body.add(c.legL, c.legR);
    c.armL = new THREE.Group(); c.armL.position.set(-1.5 * (o.tw || 2) / 2, 3.85, 0); c.armR = new THREE.Group(); c.armR.position.set(1.5 * (o.tw || 2) / 2, 3.85, 0); c.body.add(c.armL, c.armR);
    c.head = new THREE.Group(); c.head.position.set(0, 4, 0); c.body.add(c.head);
    box(0.6, 0.3, 0.6, 0.12, skin, 0, -0.05, 0, c.head);
    M_(headGeo, skin, 0, 0.72, 0, c.head); for (const s of [-1, 1]) { const ear = M_(rb(0.16, 0.4, 0.3, 0.07, 3), skin, s * 0.79, 0.62, -0.02, c.head); ear.rotation.y = s * 0.15; }
    if (!o.noNose) { const ns = M_(rb(0.2, 0.14, 0.12, 0.06, 3), skin, 0, 0.53, 0.68, c.head); ns.castShadow = false; }
    c.faceMat = new THREE.MeshStandardMaterial({ map: faceTex(c.F, 'smile', 0), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
    c.faceMesh = new THREE.Mesh(faceGeo, c.faceMat); c.faceMesh.position.set(0, 0.66, 0.665); c.head.add(c.faceMesh);
    // glossy eye lenses: an additive clear-coated dome over each painted eye -> real 3D specular catch-lights + depth
    { const ew = (o.F.eyeW || 40) / 512 * 1.32, eh = (o.F.eyeH || 50) / 448 * 1.155; for (const px of [176, 336]) { const d = M_(eyeDome, eyeLensM, (px / 512 - 0.5) * 1.32, 0.66 + (0.5 - 196 / 448) * 1.155, 0.672, c.head); d.scale.set(ew, eh, Math.min(ew, eh) * 0.45); d.castShadow = false; d.receiveShadow = false; d.renderOrder = 2; } }
    c.setFace = (f) => { if (f !== c.face) { c.face = f; c.faceMat.map = faceTex(c.F, f, 0); c.faceMat.needsUpdate = true; } };
    c.hand = (a) => { const h = box(0.88, 0.52, 0.88, 0.22, skin, 0, -1.74, 0, a); box(0.26, 0.42, 0.3, 0.12, skin, 0, -1.6, 0.5, a).rotation.x = 0.35; return h; };
    c.anim = (t) => c.anims.forEach(f => f(t));
    scene.add(c.root); prop(c.root);
    return c;
  }
  const legs = (c, pants, o = {}) => { for (const lg of [c.legL, c.legR]) { box(0.98, o.len || 1.75, 0.98, 0.16, pants, 0, -0.9, 0, lg); } };
  const sleeves = (c, mat, o = {}) => { for (const a of [c.armL, c.armR]) { box(1.0, o.len || 1.62, 1.0, 0.16, mat, 0, -0.7, 0, a); if (o.cuff) box(1.06, 0.26, 1.06, 0.08, o.cuff, 0, -1.42, 0, a); c.hand(a); } };
  // trailing segmented strip (scarf tails, coat tails, ribbons) — animated sway
  const tail = (c, parent, mat, x, y, z, n, w, l, ph = 0, amp = 0.25) => { let p = parent; const segs = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.position.set(i ? 0 : x, i ? -l : y, i ? 0 : z); p.add(g); box(w, l + 0.06, 0.14, 0.05, mat, 0, -l / 2, 0, g); segs.push(g); p = g; } c.anims.push((t) => segs.forEach((g, i) => { g.rotation.x = 0.35 + Math.sin(t * 3.2 + ph + i * 0.8) * amp * (i + 1) * 0.5; g.rotation.z = Math.sin(t * 2.1 + ph + i) * amp * 0.4; })); return segs; };

  // ================================================================== PIP — the narrator. 11, aviator, fearless, curious.
  function makePip() {
    const jacket = cloth('leather', '#d89a2a', { seed: 3 }), fleece = cloth('fleece', '#f4e8d0', { rough: 1, bump: 2 }), shirt = cloth('stripes', '#f4efe2', { c2: '#24406a', n: 10 });
    const c = base({ skin: '#f3c39c', F: { id: 'pip', eye: '#2f9a6a', brow: '#9a3a1a', browW: 40, browH: 10, freckles: 'rgba(170,90,50,0.55)', blush: 'rgba(255,120,110,0.45)', lash: true }, torso: [jacket, jacket, jacket, jacket, shirt, jacket] });
    // jacket: open front over striped tee, fleece collar, patches, zipper edges
    for (const s of [-1, 1]) { box(0.6, 2.04, 0.12, 0.05, jacket, s * 0.72, 3, 0.52, c.body); box(0.08, 1.9, 0.06, 0.02, brass, s * 0.43, 3, 0.6, c.body); }
    box(2.1, 0.42, 1.15, 0.18, fleece, 0, 4.0, -0.05, c.body); for (const s of [-1, 1]) { const l = box(0.55, 0.85, 0.16, 0.12, fleece, s * 0.62, 3.72, 0.58, c.body); l.rotation.z = s * 0.35; }
    box(2.08, 0.32, 1.08, 0.08, cloth('knit', '#c88a1a'), 0, 2.15, 0, c.body);
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g) => { g.fillStyle = '#24406a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.strokeStyle = '#f4e8d0'; g.setLineDash([6, 5]); g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#e8502a'; g.beginPath(); g.arc(64, 54, 26, Math.PI, 0); g.lineTo(76, 80); g.lineTo(52, 80); g.closePath(); g.fill(); g.fillStyle = '#ffd040'; g.fillRect(56, 84, 16, 12); }), roughness: 0.8 })); patch.position.set(-0.72, 3.45, 0.59); c.body.add(patch);
    // sleeves rolled up: leather upper + fleece roll + forearm
    for (const a of [c.armL, c.armR]) { box(1.02, 1.0, 1.02, 0.16, jacket, 0, -0.4, 0, a); box(1.1, 0.34, 1.1, 0.14, fleece, 0, -0.98, 0, a); box(0.9, 0.62, 0.9, 0.14, c.skinM, 0, -1.38, 0, a); c.hand(a); }
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.22, 5), solid('#ffd040', { emissive: '#ffb020', ei: 0.3 })); star.position.set(0, -0.35, 0.52); c.armL.add(star);
    // cargo shorts, belt, socks, boots
    const shorts = cloth('canvas', '#6a7a3a', { seed: 5 }); const sock = cloth('stripes', '#f4f0e8', { c2: '#d83a2a', n: 6 }); const boot = cloth('leather', '#6a3a1e', { seed: 9 });
    for (const lg of [c.legL, c.legR]) { box(1.0, 0.8, 1.0, 0.16, shorts, 0, -0.35, 0, lg); box(0.16, 0.42, 0.5, 0.06, shorts, (lg === c.legL ? -1 : 1) * 0.55, -0.45, 0, lg); box(0.92, 0.16, 0.92, 0.06, c.skinM, 0, -0.84, 0, lg); box(0.94, 0.62, 0.94, 0.14, sock, 0, -1.2, 0, lg); box(1.04, 0.5, 1.22, 0.16, boot, 0, -1.72, 0.08, lg); box(1.08, 0.14, 1.26, 0.05, solid('#2a1a10', { rough: 0.9 }), 0, -1.98, 0.08, lg); for (let k = 0; k < 3; k++) box(0.5, 0.05, 0.05, 0.02, solid('#f4f0e8'), 0, -1.55 - k * 0.1, 0.62 + k * 0.03, lg); }
    box(2.06, 0.24, 1.06, 0.06, boot, 0, 2.05, 0, c.body); box(0.34, 0.24, 0.08, 0.03, brass, 0, 2.05, 0.55, c.body);
    // backpack with rolled map
    const bp = cloth('canvas', '#2a6a7a', { seed: 11, stitch: true }); box(1.5, 1.5, 0.6, 0.2, bp, 0, 3.0, -0.8, c.body); box(1.2, 0.5, 0.2, 0.1, bp, 0, 2.6, -1.15, c.body); const map = cyl(0.2, 0.2, 1.7, solid('#f0e0b0', { rough: 0.9 }), 0, 3.9, -0.8, c.body); map.rotation.z = Math.PI / 2; for (const s of [-1, 1]) box(0.22, 2.0, 0.12, 0.04, boot, s * 0.55, 3.1, 0.55, c.body);
    // hair: auburn pigtails + bangs
    const hair = hairM('#b84a20', { rough: 0.55, clear: 0.4, sheen: 0.6 });
    for (const s of [-1, 1]) { const pt = new THREE.Group(); pt.position.set(s * 0.9, 0.55, -0.15); c.head.add(pt); sph(0.36, hair, 0, 0, 0, pt); sph(0.3, hair, s * 0.12, -0.38, 0.05, pt); sph(0.22, hair, s * 0.18, -0.68, 0.08, pt); cyl(0.14, 0.14, 0.14, solid('#2ab0a0'), 0, 0.2, 0, pt).rotation.z = Math.PI / 2; c.anims.push((t) => (pt.rotation.z = s * (0.1 + Math.sin(t * 3 + s) * 0.08))); }
    box(1.4, 0.3, 0.3, 0.12, hair, 0, 1.18, 0.6, c.head);
    // aviator cap with ear flaps, fleece trim, goggles that glow
    const capL = cloth('leather', '#7a4a26', { seed: 13 }); box(1.66, 0.62, 1.52, 0.28, capL, 0, 1.46, -0.03, c.head); box(1.7, 0.18, 0.22, 0.08, fleece, 0, 1.2, 0.68, c.head);
    for (const s of [-1, 1]) { const f = box(0.2, 0.95, 0.75, 0.08, capL, s * 0.84, 0.75, -0.05, c.head); box(0.22, 0.2, 0.8, 0.08, fleece, s * 0.85, 0.3, -0.05, c.head); }
    box(1.72, 0.14, 1.56, 0.05, solid('#2a1a10'), 0, 1.38, -0.03, c.head);
    for (const s of [-1, 1]) { tor(0.25, 0.07, brass, s * 0.34, 1.42, 0.74, c.head); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), solid('#5ae8d8', { emissive: '#3ad8c8', ei: 0.45, clear: 1, rough: 0.05 })); lens.position.set(s * 0.34, 1.42, 0.78); c.head.add(lens); }
    // red knit scarf with two trailing tails
    const scarf = cloth('knit', '#d83a3a', { seed: 17 }); box(1.4, 0.36, 1.25, 0.16, scarf, 0, 4.12, 0.05, c.body); const sg = new THREE.Group(); sg.position.set(0.35, 4.0, -0.62); c.body.add(sg); sg.rotation.y = Math.PI; tail(c, sg, scarf, 0, 0, 0, 4, 0.42, 0.42, 0); tail(c, sg, scarf, -0.45, -0.05, 0.05, 3, 0.4, 0.42, 1.3);
    c.name = 'Pip'; return c;
  }

  // ================================================================== NANA JUNIPER — knits every balloon. Sweet, savage.
  function makeNana() {
    const cardi = cloth('cable', '#a88ad8', { seed: 21 }), blouse = cloth('canvas', '#fbf3ea'), skirt = cloth('floral', '#2a8a8a', { petal: '#ffd0e0', rep: [2, 2] });
    const c = base({ skin: '#f2d0b6', F: { id: 'nana', eye: '#5a7ad8', brow: '#e8e8ea', browW: 38, browH: 8, blush: 'rgba(255,110,130,0.55)', lash: true, eyeW: 36, eyeH: 42 }, torso: [cardi, cardi, cardi, cardi, blouse, cardi], tw: 2.15, td: 1.12 });
    for (const s of [-1, 1]) { box(0.7, 2.1, 0.16, 0.08, cardi, s * 0.72, 3, 0.58, c.body); box(0.6, 0.55, 0.1, 0.06, cardi, s * 0.72, 2.45, 0.68, c.body); for (let k = 0; k < 3; k++) sph(0.07, solid('#8a5a30', { rough: 0.6 }), s * 0.42, 3.6 - k * 0.45, 0.68, c.body, 10); }
    const yarnCols = ['#ff7a5a', '#5ad8a8', '#ffd040'];
    [[-0.78, 2.72, 0.72, 0], [0.7, 2.75, 0.74, 1], [0.86, 2.7, 0.66, 2]].forEach(([x, y, z, i]) => { const b = sph(0.22, cloth('yarn', yarnCols[i]), x, y, z, c.body, 16); b.rotation.set(i, i * 2, 0); });
    const ndl = solid('#c8955a', { rough: 0.4 }); for (const s of [-1, 1]) { const n = cyl(0.03, 0.03, 0.9, ndl, 0.62 + s * 0.06, 2.95, 0.72, c.body, 8); n.rotation.z = s * 0.2; }
    for (let i = 0; i < 11; i++) { const a = Math.PI * (0.12 + 0.76 * i / 10); sph(0.075, solid('#fbf7ef', { rough: 0.15, clear: 1 }), Math.cos(a) * 0.52, 3.94 - Math.sin(a) * 0.34, 0.6, c.body, 10); }
    const lace = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.08, 6, 24, Math.PI), solid('#ffffff', { rough: 0.9 })); lace.position.set(0, 4.0, 0.42); lace.rotation.x = Math.PI / 2 + 0.3; c.body.add(lace);
    for (const a of [c.armL, c.armR]) { box(1.1, 1.65, 1.1, 0.2, cardi, 0, -0.7, 0, a); box(1.16, 0.3, 1.16, 0.12, cloth('knit', '#8a6ab8'), 0, -1.42, 0, a); c.hand(a); }
    // long A-line skirt, stockings, fluffy slippers
    const sk = cyl(1.15, 1.45, 1.75, skirt, 0, 1.25, 0, c.body, 28); sk.scale.z = 0.75; box(2.18, 0.24, 1.14, 0.08, cloth('knit', '#8a6ab8'), 0, 2.08, 0, c.body);
    const stock = solid('#e8d8d0', { rough: 0.7, sheen: 0.6 }); const slip = cloth('fleece', '#ff9ac0', { rough: 1, bump: 3 });
    for (const lg of [c.legL, c.legR]) { box(0.8, 1.6, 0.8, 0.16, stock, 0, -0.9, 0, lg); box(1.1, 0.5, 1.3, 0.25, slip, 0, -1.76, 0.08, lg); sph(0.24, slip, 0, -1.55, 0.6, lg, 12); }
    // white bun with knitting needles, round gold glasses on a chain
    const hair = hairM('#f2f0f4', { rough: 0.6, sheen: 0.8, clear: 0.2 });
    box(1.62, 0.5, 1.46, 0.24, hair, 0, 1.38, -0.04, c.head); box(1.62, 0.9, 0.36, 0.14, hair, 0, 0.98, -0.56, c.head); for (const s of [-1, 1]) box(0.22, 0.75, 0.9, 0.1, hair, s * 0.8, 1.0, -0.1, c.head);
    sph(0.52, hair, 0, 1.85, -0.3, c.head); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const s2 = sph(0.18, hair, Math.cos(a) * 0.4, 1.85 + Math.sin(a) * 0.4, -0.08, c.head, 10); }
    for (const s of [-1, 1]) { const n = cyl(0.035, 0.035, 1.6, ndl, s * 0.1, 2.0, -0.3, c.head, 8); n.rotation.z = s * 0.9; sph(0.08, solid(['#ff5a7a', '#5ab8ff'][s > 0 ? 1 : 0]), s * 0.68, 2.5, -0.3, c.head, 10); }
    for (const s of [-1, 1]) { tor(0.23, 0.035, gold, s * 0.33, 0.82, 0.72, c.head); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), solid('#ffffff', { opacity: 0.18, rough: 0.05, clear: 1 })); gl.position.set(s * 0.33, 0.82, 0.73); c.head.add(gl); }
    box(0.18, 0.04, 0.04, 0.01, gold, 0, 0.84, 0.72, c.head);
    // knitting in progress (shown by shots): needles + a growing scarf
    c.knit = new THREE.Group(); c.armR.add(c.knit); c.knit.position.set(-0.6, -2.0, 0.7); { const k1 = cyl(0.035, 0.035, 1.4, ndl, 0, 0, 0, c.knit, 8); k1.rotation.z = 1.2; const k2 = cyl(0.035, 0.035, 1.4, ndl, 0.1, 0.1, 0.1, c.knit, 8); k2.rotation.z = -1.1; box(0.7, 1.0, 0.12, 0.05, cloth('knit', '#ff7a5a'), 0, -0.55, 0, c.knit); }
    c.name = 'Nana'; return c;
  }

  // ================================================================== MR. FIG — the mailman. Terrified of heights. Wears ALL the safety gear.
  function makeFig() {
    const uni = cloth('twill', '#22345a', { seed: 31, stitch: 'rgba(230,60,60,0.8)' }), vest = cloth('gloss', '#ff6a1a'), web = cloth('canvas', '#ffd020', { stitch: 'rgba(0,0,0,0.3)' });
    const c = base({ skin: '#eab48c', F: { id: 'fig', eye: '#6a4a2a', brow: '#1a1210', browW: 46, browH: 13, blush: 'rgba(255,120,110,0.25)', sweat: true }, torso: uni });
    for (let k = 0; k < 4; k++) sph(0.08, brass, 0, 3.6 - k * 0.4, 0.53, c.body, 10);
    // inflatable life vest: two puffy chest pillows + collar tube + whistle
    for (const s of [-1, 1]) { const p = box(0.85, 1.5, 0.45, 0.22, vest, s * 0.52, 3.05, 0.62, c.body); }
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.2, 12, 28, Math.PI * 1.3), vest); col.position.set(0, 4.0, 0.0); col.rotation.set(Math.PI / 2, 0, -Math.PI * 0.15 - Math.PI / 2 + Math.PI * 0.85); c.body.add(col);
    box(0.95, 0.12, 0.5, 0.04, solid('#e8e8e8'), 0, 2.6, 0.8, c.body); cyl(0.06, 0.06, 0.32, silver, 0.42, 3.35, 0.92, c.body, 10).rotation.z = Math.PI / 2;
    // harness webbing + carabiners
    box(2.1, 0.22, 1.12, 0.06, web, 0, 2.2, 0, c.body); for (const s of [-1, 1]) { box(0.2, 2.1, 0.08, 0.03, web, s * 0.95, 3.05, 0.58, c.body); tor(0.14, 0.04, silver, s * 0.62, 2.18, 0.62, c.body); }
    const strap = box(0.18, 2.6, 0.08, 0.03, cloth('leather', '#6a3a1a'), 0, 3.0, 0.68, c.body); strap.rotation.z = 0.72;
    // satchel with airmail letters
    const bag = cloth('leather', '#8a4a22', { seed: 33 }); const sat = new THREE.Group(); sat.position.set(1.15, 2.2, 0.2); c.body.add(sat); box(0.5, 1.1, 1.2, 0.16, bag, 0, 0, 0, sat); box(0.54, 0.5, 1.24, 0.14, bag, 0.02, 0.35, 0, sat);
    const env = new THREE.MeshStandardMaterial({ map: canvasTex(64, 40, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 64, 40); for (let x = -40; x < 64; x += 10) { g.fillStyle = (x / 10) % 2 ? '#e83a3a' : '#2a6ae8'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 5, 0); g.lineTo(x + 45, 40); g.lineTo(x + 40, 40); g.fill(); } g.fillStyle = '#fffaf0'; g.fillRect(5, 5, 54, 30); g.fillStyle = '#ff7a5a'; g.fillRect(46, 8, 10, 10); }) });
    for (let k = 0; k < 3; k++) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), env); e.position.set(0.1, 0.65 + k * 0.06, -0.3 + k * 0.3); e.rotation.set(0, Math.PI / 2, (k - 1) * 0.2); sat.add(e); }
    for (const a of [c.armL, c.armR]) { box(1.0, 1.62, 1.0, 0.16, uni, 0, -0.7, 0, a); box(1.12, 0.5, 1.12, 0.2, solid('#1a1a1e', { rough: 0.6, clear: 0.5 }), 0, -0.85, 0.05, a); box(0.94, 0.55, 0.94, 0.16, solid('#e8e8e0', { rough: 0.7 }), 0, -1.72, 0, a); }
    const shorts = cloth('twill', '#22345a', { seed: 35 }), sock = cloth('stripes', '#22345a', { c2: '#e83a3a', n: 4 });
    for (const lg of [c.legL, c.legR]) { box(1.0, 0.85, 1.0, 0.16, shorts, 0, -0.38, 0, lg); box(0.9, 0.3, 0.9, 0.1, c.skinM, 0, -0.95, 0, lg); box(1.04, 0.42, 0.5, 0.18, solid('#1a1a1e', { clear: 0.5 }), 0, -0.98, 0.3, lg); box(0.92, 0.6, 0.92, 0.14, sock, 0, -1.35, 0, lg); box(1.02, 0.42, 1.2, 0.16, solid('#141416', { rough: 0.25, clear: 1 }), 0, -1.78, 0.08, lg); box(1.04, 0.12, 1.22, 0.04, solid('#3a3a3a'), 0, -1.98, 0.08, lg); }
    // coiled rope on back
    tor(0.55, 0.12, cloth('yarn', '#e8d0a0'), 0, 3.2, -0.65, c.body);
    // head: thick round glasses, thin mustache, postman cap with badge
    const hair = hairM('#2a1a12', { rough: 0.5 }); box(1.6, 0.3, 1.44, 0.14, hair, 0, 1.3, -0.04, c.head); box(1.62, 0.8, 0.3, 0.12, hair, 0, 0.95, -0.6, c.head);
    const fr = solid('#1a1a1a', { rough: 0.3, clear: 0.8 }); for (const s of [-1, 1]) { tor(0.25, 0.06, fr, s * 0.34, 0.86, 0.72, c.head); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), solid('#d8f0ff', { opacity: 0.3, rough: 0.05, clear: 1 })); gl.position.set(s * 0.34, 0.86, 0.74); c.head.add(gl); } box(0.2, 0.06, 0.06, 0.02, fr, 0, 0.9, 0.74, c.head);
    for (const s of [-1, 1]) { const m = box(0.42, 0.1, 0.12, 0.05, hair, s * 0.2, 0.48, 0.72, c.head); m.rotation.z = s * -0.25; }
    const capM = cloth('twill', '#1a2a4a', { seed: 37 }); cyl(0.86, 0.8, 0.5, capM, 0, 1.6, 0, c.head, 28); cyl(0.9, 0.9, 0.12, solid('#141416', { rough: 0.2, clear: 1 }), 0, 1.38, 0, c.head, 28); const vis = box(1.3, 0.08, 0.7, 0.04, solid('#141416', { rough: 0.15, clear: 1 }), 0, 1.36, 0.85, c.head); vis.rotation.x = 0.15;
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.16, 6), gold); badge.position.set(0, 1.62, 0.87); badge.rotation.x = -0.05; c.head.add(badge);
    c.name = 'Mr. Fig'; return c;
  }

  // ================================================================== LULU — 6, yellow raincoat, a pet cloud that rains when she's sad.
  function makeLulu() {
    const coat = cloth('gloss', '#ffc81a', { clear: 1 }), boot = cloth('gloss', '#e8302a');
    const c = base({ skin: '#c88a5e', F: { id: 'lulu', eye: '#3a2214', brow: '#1a0e08', browW: 34, browH: 9, blush: 'rgba(255,90,110,0.5)', lash: true, eyeW: 46, eyeH: 56 }, torso: coat, tw: 2.1, td: 1.1 });
    c.body.scale.setScalar(0.72);
    for (let k = 0; k < 3; k++) { const tg = cyl(0.06, 0.06, 0.34, solid('#8a5a30'), 0.12, 3.5 - k * 0.5, 0.6, c.body, 8); tg.rotation.z = Math.PI / 2; }
    box(0.04, 2.0, 0.04, 0.01, solid('#c89a10'), 0, 3, 0.58, c.body);
    box(2.14, 0.14, 1.14, 0.05, solid('#e8e8f0', { metal: 0.6, rough: 0.2, emissive: '#ffffff', ei: 0.15 }), 0, 2.6, 0, c.body);
    for (const s of [-1, 1]) box(0.6, 0.12, 0.3, 0.05, coat, s * 0.55, 2.55, 0.62, c.body);
    const flare = cyl(1.12, 1.3, 0.9, coat, 0, 1.75, 0, c.body, 24); flare.scale.z = 0.62;
    for (const a of [c.armL, c.armR]) { box(1.06, 1.68, 1.06, 0.2, coat, 0, -0.72, 0, a); c.hand(a); }
    for (const lg of [c.legL, c.legR]) { box(0.9, 1.0, 0.9, 0.14, solid('#2a3a6a', { rough: 0.8 }), 0, -0.6, 0, lg); box(1.08, 1.1, 1.18, 0.24, boot, 0, -1.45, 0.06, lg); for (const s of [-1, 1]) { sph(0.14, solid('#5ac83a', { clear: 1, rough: 0.2 }), s * 0.22, -1.2, 0.62, lg, 12); sph(0.07, solid('#141414'), s * 0.22, -1.17, 0.74, lg, 8); } }
    // black bob + glossy hood
    const hair = hairM('#141014', { rough: 0.35, clear: 0.6, sheen: 0.5 }); for (const s of [-1, 1]) box(0.26, 1.0, 1.25, 0.12, hair, s * 0.8, 0.7, 0, c.head); box(1.64, 1.0, 0.3, 0.12, hair, 0, 0.75, -0.6, c.head); box(1.3, 0.28, 0.25, 0.1, hair, 0, 1.2, 0.62, c.head);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), coat); hood.position.set(0, 0.9, -0.2); hood.scale.set(1.0, 0.95, 1.0); hood.rotation.x = -0.35; c.head.add(hood);
    // the pet cloud (separate object, follows via shots) with a leash
    const pet = new THREE.Group(); scene.add(pet); prop(pet);
    const cm = PM({ color: '#ffffff', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#d8e8ff'), emissive: '#e8f0ff', emissiveIntensity: 0.18 });
    for (const [x, y, z, r] of [[0, 0, 0, 0.75], [0.65, -0.1, 0, 0.55], [-0.65, -0.1, 0, 0.58], [0.3, 0.42, 0, 0.5], [-0.3, 0.38, 0.05, 0.45], [0, -0.2, 0.3, 0.5]]) sph(r, cm, x, y, z, pet, 18);
    pet.face = new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 96, (g) => { g.fillStyle = '#1a1a2a'; for (const x of [40, 88]) { g.beginPath(); g.ellipse(x, 44, 9, 12, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 3, 39, 3.5, 0, 7); g.fill(); g.fillStyle = '#1a1a2a'; } g.strokeStyle = '#1a1a2a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(64, 58, 9, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = 'rgba(255,120,150,0.6)'; for (const x of [26, 102]) { g.beginPath(); g.ellipse(x, 62, 9, 5, 0, 0, 7); g.fill(); } }) });
    pet.sadFace = canvasTex(128, 96, (g) => { g.fillStyle = '#1a1a2a'; for (const x of [40, 88]) { g.beginPath(); g.ellipse(x, 46, 8, 10, 0, 0, 7); g.fill(); } g.strokeStyle = '#1a1a2a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(64, 72, 9, Math.PI + 0.3, -0.3); g.stroke(); g.fillStyle = '#8fd8ff'; g.beginPath(); g.ellipse(34, 64, 4, 7, 0, 0, 7); g.fill(); }); pet.happyFace = pet.face.map;
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), pet.face); pf.position.set(0, 0.05, 0.82); pet.add(pf);
    const rainN = 60; const rainG = new THREE.BufferGeometry(); const rainP = new Float32Array(rainN * 3); rainG.setAttribute('position', new THREE.BufferAttribute(rainP, 3)); pet.rain = new THREE.Points(rainG, new THREE.PointsMaterial({ color: '#8fd0ff', size: 0.12, transparent: true, opacity: 0.85 })); pet.add(pet.rain);
    pet.update = (t, sad = false) => { pet.face.map = sad ? pet.sadFace : pet.happyFace; pet.rain.visible = sad; if (sad) { for (let i = 0; i < rainN; i++) { const ph = ((t * 1.4 + i * 0.137) % 1); rainP[i * 3] = Math.sin(i * 12.9) * 0.8; rainP[i * 3 + 1] = -0.6 - ph * 4; rainP[i * 3 + 2] = Math.cos(i * 7.3) * 0.5; } rainG.attributes.position.needsUpdate = true; } pet.children.forEach((m, i) => { if (m.isMesh && i < 6) m.scale.setScalar(1 + Math.sin(t * 2.4 + i) * 0.04); }); };
    const leash = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), solid('#ff5a8a')); scene.add(leash); prop(leash);
    c.pet = pet; c.leash = leash;
    c.walkPet = (t, sad = false, off = [1.6, 3.6, 0.6]) => { pet.visible = true; leash.visible = true; c.root.updateMatrixWorld(true); const hand = new THREE.Vector3(0, -1.9, 0).applyMatrix4(c.armR.matrixWorld); const yaw = c.root.rotation.y; const p = c.root.position.clone().add(new THREE.Vector3(Math.cos(yaw) * off[0] + Math.sin(yaw) * off[2], off[1] + Math.sin(t * 2) * 0.2, -Math.sin(yaw) * off[0] + Math.cos(yaw) * off[2])); pet.position.copy(p); pet.rotation.y = yaw; pet.update(t, sad); const d = p.clone().add(new THREE.Vector3(0, -0.6, 0)).sub(hand); leash.position.copy(hand).addScaledVector(d, 0.5); leash.scale.set(1, d.length(), 1); leash.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
    c.name = 'Lulu'; return c;
  }

  // ================================================================== MAYOR PUFF — dramatic, round, a tiny balloon on his top hat.
  function makeMayor() {
    const coat = cloth('velvet', '#7a1a2a', { embroider: 'rgba(255,200,90,0.7)', rep: [1.5, 1.5] }), vestM = cloth('velvet', '#e8b84a', { sheenColor: '#fff0c0' }), pin = cloth('vstripes', '#4a4a52', { c2: '#5a5a62', n: 16 });
    const c = base({ skin: '#eaa682', F: { id: 'mayor', eye: '#3a6ac8', brow: '#f4f4f4', browW: 52, browH: 16, blush: 'rgba(255,80,80,0.5)', eyeW: 34, eyeH: 40 }, torso: [coat, coat, coat, coat, vestM, coat], tw: 2.6, th: 2.15, td: 1.4 });
    c.torso.position.y = 3.0;
    for (const s of [-1, 1]) { box(0.75, 2.2, 0.16, 0.06, coat, s * 1.0, 3.0, 0.72, c.body); }
    for (let k = 0; k < 4; k++) sph(0.08, gold, 0, 3.7 - k * 0.42, 0.74, c.body, 10);
    // cravat + chain of office with balloon medallion
    for (const [x, y, r] of [[0, 4.0, 0.26], [-0.14, 3.82, 0.2], [0.14, 3.82, 0.2], [0, 3.62, 0.22]]) sph(r, solid('#ffffff', { rough: 0.8, sheen: 0.8 }), x, y, 0.78, c.body, 12);
    for (let i = 0; i < 14; i++) { const a = Math.PI * (0.08 + 0.84 * i / 13); const l = tor(0.08, 0.025, gold, Math.cos(a) * 0.95, 4.05 - Math.sin(a) * 0.95, 0.76, c.body); l.rotation.y = i % 2 ? Math.PI / 2 : 0; }
    const med = cyl(0.3, 0.3, 0.08, gold, 0, 2.95, 0.84, c.body, 24); med.rotation.x = Math.PI / 2; const medF = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#c83a3a'; g.beginPath(); g.arc(32, 26, 16, Math.PI, 0); g.lineTo(38, 44); g.lineTo(26, 44); g.closePath(); g.fill(); g.fillStyle = '#7a4a1a'; g.fillRect(27, 48, 10, 8); }), metalness: 0.3, roughness: 0.4 })); medF.position.set(0, 2.95, 0.89); c.body.add(medF);
    // coat tails
    for (const s of [-1, 1]) tail(c, c.body, coat, s * 0.5, 2.1, -0.66, 3, 0.75, 0.42, s, 0.12);
    for (const a of [c.armL, c.armR]) { box(1.05, 1.62, 1.05, 0.18, coat, 0, -0.7, 0, a); box(1.12, 0.32, 1.12, 0.1, cloth('velvet', '#e8b84a'), 0, -1.42, 0, a); box(0.94, 0.52, 0.94, 0.18, solid('#ffffff', { rough: 0.6 }), 0, -1.74, 0, a); }
    for (const lg of [c.legL, c.legR]) { box(1.0, 1.4, 1.0, 0.16, pin, 0, -0.7, 0, lg); box(1.05, 0.46, 1.25, 0.16, solid('#121214', { rough: 0.12, clear: 1 }), 0, -1.75, 0.08, lg); box(0.36, 0.2, 0.06, 0.03, gold, 0, -1.6, 0.72, lg); }
    // white hair tufts, giant curled mustache, monocle
    const hair = hairM('#f4f4f6', { rough: 0.6, sheen: 0.8 }); for (const s of [-1, 1]) sph(0.32, hair, s * 0.78, 0.9, -0.1, c.head, 14);
    const mus = solid('#fafafa', { rough: 0.55, sheen: 1 }); for (const s of [-1, 1]) { box(0.6, 0.24, 0.24, 0.1, mus, s * 0.3, 0.42, 0.74, c.head); const cu = tor(0.18, 0.08, mus, s * 0.66, 0.55, 0.72, c.head, Math.PI * 1.4); cu.rotation.set(0, 0, s > 0 ? -0.6 : Math.PI + 0.6); }
    tor(0.22, 0.04, gold, 0.33, 0.85, 0.74, c.head); const mono = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), solid('#ffffff', { opacity: 0.25, clear: 1, rough: 0.02 })); mono.position.set(0.33, 0.85, 0.75); c.head.add(mono);
    // top hat with a mini hot air balloon bobbing on top
    const hatM = cloth('velvet', '#141418', { sheenColor: '#6a6a7a' }); c.hat = new THREE.Group(); c.hat.position.set(0, 1.4, 0); c.head.add(c.hat);
    cyl(1.05, 1.05, 0.1, hatM, 0, 0, 0, c.hat, 28); c.hatTop = new THREE.Group(); c.hat.add(c.hatTop); cyl(0.66, 0.62, 1.5, hatM, 0, 0.78, 0, c.hatTop, 28); cyl(0.67, 0.67, 0.28, cloth('velvet', '#7a1a2a'), 0, 0.18, 0, c.hatTop, 28);
    const mini = new THREE.Group(); mini.position.set(0, 2.2, 0); c.hatTop.add(mini); const lp = []; for (let i = 0; i <= 12; i++) { const v = i / 12; lp.push(new THREE.Vector2(Math.sin(v * Math.PI) * 0.42 * (v < 0.7 ? 1 : 1 - (v - 0.7) * 1.4) + 0.02, v * 1.0)); }
    const gl = new THREE.Mesh(new THREE.LatheGeometry(lp.reverse(), 16), new THREE.MeshStandardMaterial({ map: canvasTex(128, 32, (g) => { for (let x = 0; x < 128; x += 16) { g.fillStyle = (x / 16) % 2 ? '#ffd040' : '#e83a3a'; g.fillRect(x, 0, 16, 32); } }), roughness: 0.5 })); gl.position.y = 0.2; mini.add(gl); box(0.22, 0.16, 0.22, 0.04, solid('#8a5a2a'), 0, -0.05, 0, mini);
    c.anims.push((t) => { mini.position.y = 2.2 + Math.sin(t * 2) * 0.12; mini.rotation.y = t * 0.6; });
    c.name = 'Mayor Puff'; return c;
  }

  // ================================================================== background townsfolk (each with their own thing)
  function makeChef() { const jk = cloth('canvas', '#fbfbf6', { seed: 41 }); const c = base({ skin: '#d8a070', F: { id: 'chef', eye: '#4a3020', brow: '#2a1a10', blush: 'rgba(255,110,90,0.35)' }, torso: jk }); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sph(0.07, solid('#2a2a2a'), s * 0.4, 3.6 - k * 0.45, 0.53, c.body, 8); box(1.3, 0.3, 1.1, 0.12, cloth('knit', '#e83a3a'), 0, 4.0, 0.05, c.body); box(1.7, 1.4, 0.1, 0.05, cloth('canvas', '#f4f0e0'), 0, 2.3, 0.56, c.body); sleeves(c, jk); const pants = cloth('check', '#f4f4f4', { c2: '#2a2a2a', s: 16 }); for (const lg of [c.legL, c.legR]) { box(0.98, 1.4, 0.98, 0.16, pants, 0, -0.7, 0, lg); box(1.04, 0.45, 1.2, 0.16, solid('#1a1a1a', { clear: 1, rough: 0.2 }), 0, -1.75, 0.08, lg); } const toque = solid('#ffffff', { rough: 0.9, sheen: 1 }); cyl(0.78, 0.78, 0.6, toque, 0, 1.6, 0, c.head, 24); for (const [x, z] of [[0, 0], [0.4, 0.2], [-0.4, 0.2], [0.3, -0.3], [-0.3, -0.3]]) sph(0.48, toque, x, 2.2, z, c.head, 14); box(1.6, 0.3, 1.44, 0.12, solid('#3a2214'), 0, 1.25, -0.04, c.head); c.name = 'Chef Basil'; return c; }
  function makePainter() { const sm = cloth('splatter', '#f4ead8', { seed: 43 }); const c = base({ skin: '#f0c8a8', F: { id: 'painter', eye: '#8a3a8a', brow: '#3a1a2a', lash: true, blush: 'rgba(255,110,140,0.45)' }, torso: sm }); sleeves(c, cloth('stripes', '#ffffff', { c2: '#2a3a6a', n: 8 })); legs(c, cloth('denim', '#3a5a9a')); for (const lg of [c.legL, c.legR]) box(1.04, 0.42, 1.2, 0.16, solid('#e8402a', { clear: 0.6 }), 0, -1.78, 0.08, lg); const hair = hairM('#6a2a4a', { clear: 0.4 }); box(1.62, 0.5, 1.46, 0.24, hair, 0, 1.36, -0.03, c.head); box(1.62, 1.6, 0.36, 0.14, hair, 0, 0.6, -0.56, c.head); const ber = cyl(0.95, 0.85, 0.3, cloth('velvet', '#d83a3a'), 0.1, 1.68, 0, c.head, 24); ber.rotation.z = -0.15; sph(0.1, solid('#d83a3a'), 0.1, 1.86, 0, c.head, 8); const pal = new THREE.Group(); pal.position.set(0, -1.9, 0.6); c.armL.add(pal); const pm = cyl(0.6, 0.6, 0.06, solid('#c8955a', { rough: 0.5 }), 0, 0, 0, pal, 24); pm.rotation.x = Math.PI / 2; ['#e8402a', '#2a8ae8', '#ffd020', '#5ac85a'].forEach((col, i) => sph(0.1, solid(col, { clear: 1, rough: 0.1 }), Math.cos(i * 1.4) * 0.35, Math.sin(i * 1.4) * 0.35, 0.06, pal, 8)); c.name = 'Rosa'; return c; }
  function makeTiko() { const tee = cloth('stripes', '#5ac8e8', { c2: '#ffffff', n: 8 }); const c = base({ skin: '#8d5a3a', F: { id: 'tiko', eye: '#2a1a0a', brow: '#100a06', blush: 'rgba(255,90,90,0.35)', freckles: 'rgba(60,30,20,0.5)' }, torso: tee }); const den = cloth('denim', '#3a6aa8'); box(1.6, 0.9, 0.1, 0.05, den, 0, 2.45, 0.52, c.body); for (const s of [-1, 1]) box(0.25, 1.4, 0.08, 0.03, den, s * 0.6, 3.3, 0.53, c.body); for (const a of [c.armL, c.armR]) { box(1.06, 0.78, 1.06, 0.14, tee, 0, -0.22, 0, a); box(0.93, 1.45, 0.93, 0.14, c.skinM, 0, -1.18, 0, a); } for (const lg of [c.legL, c.legR]) { box(1.0, 0.8, 1.0, 0.16, den, 0, -0.35, 0, lg); box(0.9, 0.6, 0.9, 0.12, c.skinM, 0, -1.0, 0, lg); box(1.04, 0.5, 1.22, 0.16, solid('#ffffff'), 0, -1.72, 0.08, lg); box(1.06, 0.14, 1.24, 0.05, solid('#ff5a3a'), 0, -1.98, 0.08, lg); } const cap = new THREE.Mesh(new THREE.SphereGeometry(0.86, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (g) => { ['#e83a3a', '#ffd020', '#3ac85a', '#2a8ae8'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 64, 0, 64, 64); }); }), roughness: 0.6 })); cap.position.set(0, 1.25, 0); c.head.add(cap); cyl(0.04, 0.04, 0.3, silver, 0, 2.2, 0, c.head, 6); const prop_ = new THREE.Group(); prop_.position.set(0, 2.36, 0); c.head.add(prop_); for (const s of [-1, 1]) { const b = box(0.8, 0.05, 0.2, 0.03, solid('#ff5a3a', { clear: 0.8 }), s * 0.4, 0, 0, prop_); b.rotation.x = s * 0.3; } c.anims.push((t) => (prop_.rotation.y = t * 14)); c.name = 'Tiko'; return c; }
  function makeGus() { const vest = cloth('canvas', '#7a8a4a', { seed: 47, stitch: true }); const c = base({ skin: '#e0b090', F: { id: 'gus', eye: '#4a6a8a', brow: '#d8d8d8', browW: 48, browH: 14 }, torso: [vest, vest, vest, vest, vest, vest] }); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) box(0.6, 0.5, 0.12, 0.05, vest, s * 0.5, 3.4 - k * 0.7, 0.56, c.body); sleeves(c, cloth('plaid', '#c83a2a', { c2: '#2a2a2a', c3: '#f4d040' })); legs(c, cloth('canvas', '#5a4a3a')); for (const lg of [c.legL, c.legR]) box(1.04, 0.6, 1.2, 0.16, solid('#3a5a3a', { clear: 0.8, rough: 0.2 }), 0, -1.7, 0.08, lg); const beard = solid('#e8e8e8', { rough: 0.7, sheen: 1 }); box(1.36, 0.7, 0.45, 0.2, beard, 0, 0.2, 0.55, c.head); const hat = cloth('canvas', '#a89a6a'); cyl(0.8, 0.85, 0.5, hat, 0, 1.6, 0, c.head, 24); cyl(1.2, 1.2, 0.08, hat, 0, 1.38, 0, c.head, 24); const rod = new THREE.Group(); rod.position.set(0, -1.9, 0.3); c.armR.add(rod); const r = cyl(0.04, 0.06, 5, solid('#8a5a2a', { clear: 0.6 }), 0, 2.2, 1.0, rod, 8); r.rotation.x = 0.45; c.name = 'Gus'; return c; }

  // ------------------------------------------------------------------ talking / life
  function talk(c, t, level, expr = 'smile', gesture = 'idle', seed = 0) {
    const m = level < 0.08 ? 0 : level < 0.35 ? 1 : level < 0.65 ? 2 : 3;
    const blink = ((t + seed * 1.7) % 3.3) < 0.1 && expr !== 'happy';
    c.faceMat.map = faceTex(c.F, blink ? 'blink' : expr, blink ? 0 : m); c.faceMat.needsUpdate = true; c.face = '_talk';
    const br = Math.sin(t * 2.1 + seed); c.body.position.y += br * 0.025;
    c.head.rotation.x += 0.03 * Math.sin(t * 1.3 + seed) + level * 0.08 * Math.sin(t * 9.5); c.head.rotation.y += 0.08 * Math.sin(t * 0.7 + seed); c.head.rotation.z += 0.05 * Math.sin(t * 0.9 + seed * 2);
    const s1 = Math.sin(t * 3.1 + seed), s2 = Math.sin(t * 2.3 + seed * 3), L = 0.35 + level * 0.65;
    c.armL.rotation.z = -0.1 - 0.04 * s2; c.armR.rotation.z = 0.1 + 0.04 * s1;
    if (gesture === 'explain') { c.armR.rotation.x = -1.05 + 0.25 * s1 * L; c.armR.rotation.z = 0.35; }
    else if (gesture === 'both') { c.armR.rotation.x = -1.0 + 0.22 * s1 * L; c.armL.rotation.x = -1.0 + 0.22 * s2 * L; c.armR.rotation.z = 0.35; c.armL.rotation.z = -0.35; }
    else if (gesture === 'point') { c.armR.rotation.x = -1.55 + 0.06 * s1; c.armR.rotation.z = 0.12; }
    else if (gesture === 'wave') { c.armR.rotation.z = 2.6 + Math.sin(t * 14) * 0.35; }
    else if (gesture === 'shrug') { c.armR.rotation.z = 0.7; c.armL.rotation.z = -0.7; c.armR.rotation.x = -0.5; c.armL.rotation.x = -0.5; }
    else if (gesture === 'fists') { c.armR.rotation.x = -1.3; c.armL.rotation.x = -1.3; c.armR.rotation.z = -0.3; c.armL.rotation.z = 0.3; }
    else if (gesture === 'up') { c.armR.rotation.z = 2.7; c.armL.rotation.z = -2.7; }
    c.anim(t);
  }
  const live = (c, t, expr) => { const blink = ((t * 1.1 + c.name.length) % 3.7) < 0.1; c.faceMat.map = faceTex(c.F, blink ? 'blink' : expr, 0); c.faceMat.needsUpdate = true; c.face = '_live'; c.anim(t); };

  // ================================================================== STERLING — the billionaire (built on demand)
  function makeRich() {
    const suit = cloth('vstripes', '#f4f0e6', { c2: '#e8d8a8', n: 24 }), shirt = cloth('canvas', '#1a1a22');
    const c = base({ skin: '#f0c4a0', F: { id: 'rich', eye: '#3aa0a0', brow: '#c8c8d0', browW: 44, browH: 10, blush: 'rgba(255,120,110,0.25)' }, torso: [suit, suit, suit, suit, shirt, suit] });
    for (const s of [-1, 1]) { const lp = box(0.55, 1.6, 0.14, 0.05, suit, s * 0.62, 3.4, 0.55, c.body); lp.rotation.z = s * 0.25; }
    for (let i = 0; i < 12; i++) { const a = Math.PI * (0.15 + 0.7 * i / 11); const l = tor(0.09, 0.035, gold, Math.cos(a) * 0.55, 4.0 - Math.sin(a) * 0.9, 0.58, c.body); l.rotation.y = i % 2 ? Math.PI / 2 : 0; }
    const med = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = '#ffcc55'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = '#8a5a10'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('$', 32, 47); }), metalness: 0.8, roughness: 0.25 })); med.position.set(0, 3.08, 0.62); c.body.add(med);
    box(0.36, 0.36, 0.1, 0.05, solid('#ff3a6a', { emissive: '#ff2050', ei: 0.4 }), 0.62, 3.75, 0.58, c.body);
    for (const a of [c.armL, c.armR]) { box(1.0, 1.62, 1.0, 0.16, suit, 0, -0.7, 0, a); box(1.06, 0.2, 1.06, 0.05, gold, 0, -1.4, 0, a); c.hand(a); }
    const phone = box(0.5, 0.85, 0.08, 0.06, solid('#141418', { clear: 1, rough: 0.1 }), 0, -2.0, 0.55, c.armR); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.75), new THREE.MeshBasicMaterial({ color: '#7ad8ff' })); scr.position.set(0, -2.0, 0.6); c.armR.add(scr);
    for (const lg of [c.legL, c.legR]) { box(1.0, 1.4, 1.0, 0.16, suit, 0, -0.7, 0, lg); box(1.05, 0.46, 1.25, 0.16, gold, 0, -1.75, 0.08, lg); box(1.08, 0.12, 1.28, 0.04, solid('#ffffff'), 0, -1.97, 0.08, lg); }
    const hair = hairM('#d8dce4', { rough: 0.25, clear: 1, metal: 0.2 }); box(1.62, 0.42, 1.48, 0.2, hair, 0, 1.38, -0.05, c.head); const qf = box(1.5, 0.35, 0.7, 0.16, hair, 0.1, 1.55, 0.35, c.head); qf.rotation.z = -0.12; box(1.62, 0.9, 0.3, 0.12, hair, 0, 0.95, -0.6, c.head);
    const fr = gold; for (const s of [-1, 1]) { box(0.62, 0.42, 0.06, 0.08, solid('#0a0a10', { clear: 1, rough: 0.05, emissive: '#3a2a00', ei: 0.2 }), s * 0.36, 0.86, 0.72, c.head); box(0.66, 0.06, 0.04, 0.02, fr, s * 0.36, 1.08, 0.74, c.head); } box(0.2, 0.05, 0.04, 0.02, fr, 0, 0.98, 0.74, c.head);
    c.name = 'Sterling'; return c;
  }

  const pip = makePip(), nana = makeNana(), fig = makeFig(), lulu = makeLulu(), mayor = makeMayor();
  const folk = [makeChef(), makePainter(), makeTiko(), makeGus()];
  return { kit: { base, legs, sleeves, hairM, tail, box, sph, cyl, tor, solid, cloth, gold, silver, brass, M_ }, make: { makeMayor, makeRich, makeChef, makeFig }, pip, nana, fig, lulu, mayor, folk, all: [pip, nana, fig, lulu, mayor, ...folk], talk, live, fabric, cloth, solid, faceTex };
}
