// Storytime kit: shared helpers, the "storytime studio" set where Max tells anecdotes, fast talk cuts, global pops.
export function kit(A, L) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const K = {};
  PRESETS.studio = { top: '#6a5acd', bot: '#ffd6a5', sun: '#fff1dc', sunI: 2.0, hs: '#ffe8d0', hg: '#8a6a5a', hI: 1.5, fog: '#3a2a4a', elev: 1.0, az: 0.4, night: false, exp: 1.1 };
  PRESETS.dayK = { top: '#2f86e6', bot: '#cfeaff', sun: '#fff4dc', sunI: 2.7, hs: '#dcefff', hg: '#7c8f5a', hI: 1.2, fog: '#d8ecff', elev: 0.9, az: 0.5, night: false, exp: 1.06 };
  PRESETS.partyK = { top: '#140a33', bot: '#4a2a7a', sun: '#c8b8ff', sunI: 1.0, hs: '#b8a0ff', hg: '#3a2a50', hI: 1.4, fog: '#24163f', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.warmK = { top: '#5a4a9a', bot: '#ffcf9a', sun: '#ffe0b8', sunI: 2.0, hs: '#ffe2c4', hg: '#7a5a40', hI: 1.5, fog: '#5a3a30', elev: 0.8, az: 0.3, night: false, exp: 1.12 };
  K.cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  K.wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const wpos = K.wpos;
  K.faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6, dy = 0) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4 + dy, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  K.headCam = (c, dist, dx = 0, dy = 0, fov = 44) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist - 0.5 * ease(u || 0); return { p: [e.x + f[0] * d + r[0] * dx, e.y + dy, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  K.orbit = (c, r, h, a0, a1, fov = 56, ly = null) => (u) => { const a = mix(a0, a1, ease(u)); return { p: [c[0] + Math.cos(a) * r, h, c[2] + Math.sin(a) * r], l: [c[0], ly == null ? c[1] : ly, c[2]], fov }; };
  K.T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  K.chat = (t, i) => Math.max(0, Math.sin(t * 11 + i * 1.7) * Math.sin(t * 3.3 + i)) * 1.1;
  const pop = K.pop = (txt, x = 0.5, y = 0.2, rot = -0.08, size = 0.8, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.6) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.3) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  K.all = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f && f(ctx, lt, W, H, SC));
  K.speed = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 30) + 7); ctx.save(); ctx.translate(W / 2, H / 2); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, r0 = H * (0.32 + r() * 0.1), r1 = r0 + H * (0.15 + r() * 0.25); ctx.lineWidth = 2 + r() * 5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); };
  K.flash = (k0 = 0, d = 0.25, col = '255,255,255') => (ctx, lt, W, H) => { const k = lt - k0; if (k < 0 || k > d) return; ctx.fillStyle = `rgba(${col},${0.8 * (1 - k / d)})`; ctx.fillRect(0, 0, W, H); };
  K.vignette = (col = 'rgba(10,10,40,0.55)') => (ctx, lt, W, H) => { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  K.tint = (col) => (ctx, lt, W, H) => { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); };
  K.glitch = (ctx, lt, W, H) => { const r = rand(Math.floor(lt * 24) + 3); for (let i = 0; i < 6; i++) { ctx.fillStyle = ['rgba(255,0,120,0.16)', 'rgba(0,220,255,0.16)', 'rgba(255,230,0,0.12)'][i % 3]; ctx.fillRect(0, r() * H, W, 14 + r() * 70); } };
  K.redPulse = (ctx, lt, W, H) => { const a = 0.18 + 0.12 * Math.sin(lt * 18); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(255,30,60,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  K.follow = (a) => (ctx, lt, W, H, SC) => { const k = lt - a; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  // a chat-bubble / phone-screen card overlay
  K.card = (lines, bg = '#ffffff', fg = '#1b1b1b', y = 0.24, w0 = 760) => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 2.0) return; const s = lt < 0.1 ? easeOut(lt / 0.1) : 1; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.75) / 0.25; ctx.translate(W / 2, H * y); ctx.scale(s, s); const w = w0 * SC, h = (70 + lines.length * 74) * SC; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 10 * SC, -h / 2 + 14 * SC, w, h, 40 * SC); ctx.fill(); ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 40 * SC); ctx.fill(); ctx.lineWidth = 8 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = fg; ctx.font = `700 ${58 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, (-((lines.length - 1) * 74) / 2 + i * 74) * SC)); ctx.restore(); };

  // global timed overlays (absolute time) — drawn on whatever shot is on screen
  const POPS = [];
  K.popAt = (t, txt, x, y, rot, size, col) => POPS.push({ t, f: pop(txt, x, y, rot, size, col) });
  K.fxAt = (t, f) => POPS.push({ t, f });

  // people helper
  K.extras = (n, seed = 0, face = 'smile') => Array.from({ length: n }, (_, i) => { const j = i + seed; const c = V2.makeChar2({ skin: ['#f1c27d', '#c68a5a', '#ffdbac', '#8d5524', '#e0ac69'][j % 5], shirt: ['#ff70a6', '#4cc9f0', '#ffd166', '#7dffb0', '#c77dff', '#ff9f1c', '#e63946', '#2a9d8f', '#f4a261', '#90be6d'][j % 10], pants: ['#2b2d42', '#3d405b', '#264653', '#4a4e69'][j % 4], hair: ['spiky', 'short', 'curly', 'long'][j % 4], hairColor: ['#1b1b1b', '#6e3c1c', '#c0702a', '#ededed', '#2b1a0f'][j % 5], shoes: '#f4f4f4', sole: ['#e63946', '#118ab2', '#ffd166'][j % 3], face }); prop(c.root); return c; });

  // ================================================================= STORYTIME STUDIO
  const ST = K.ST = [-600, 0, 600];
  const keep = K.keep = [];
  L.interior(ST[0], ST[2], 22, 18, 9, { doors: false, windows: false, lamps: [[-6, -4], [6, -4], [0, 4]] });
  { const g = new THREE.Group(); g.position.set(...ST); scene.add(g);
    // back wall decor (wall at z = -9)
    const neon = L.board(8, 1.8, (c, w, h) => { c.fillStyle = '#1b1030'; c.fillRect(0, 0, w, h); c.shadowColor = '#ff4dd2'; c.shadowBlur = 30; c.fillStyle = '#ff7ae0'; c.font = '700 150px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STORYTIME', w / 2, h / 2 + 8); }); neon.material[4].emissive = new THREE.Color('#ffffff'); neon.material[4].emissiveMap = neon.material[4].map; neon.material[4].emissiveIntensity = 0.8; g.add(neon); neon.position.set(-3.2, 6.4, -8.7); keep.push(neon);
    const plaque = L.board(2.4, 3.0, (c, w, h) => { c.fillStyle = '#2b2b2b'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8c547'; c.fillRect(40, 40, w - 80, h - 80); c.fillStyle = '#2b2b2b'; c.font = '700 120px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1M', w / 2, h / 2); }); g.add(plaque); plaque.position.set(4.6, 5.6, -8.7); keep.push(plaque);
    // shelves with figures
    for (const y of [3.0, 4.4]) { mesh(new THREE.BoxGeometry(5, 0.2, 1), M('#8a5a2b'), 3.8, y, -8.4, g); for (let i = 0; i < 5; i++) mesh(i % 2 ? new THREE.BoxGeometry(0.5, 0.8, 0.5) : new THREE.CylinderGeometry(0.28, 0.28, 0.7, 10), M(['#ff4d6d', '#4cc9f0', '#ffd166', '#7dd87d', '#c77dff'][(i + y * 3) % 5 | 0]), 1.8 + i * 1.0, y + 0.45, -8.4, g); }
    // LED strip along the wall + glows
    mesh(new THREE.BoxGeometry(21, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: '#b26bff' }), 0, 8.2, -8.9, g);
    for (let x = -9; x <= 9; x += 3) { const gl = glow(x % 2 ? '#b26bff' : '#4cc9f0', 6, 0.35); gl.position.set(x, 7.6, -8.6); g.add(gl); }
    // gaming chair behind Max
    mesh(rb(2.6, 4.6, 0.6, 0.3), M('#1b1b1b'), 0, 4.4, -2.6, g); mesh(rb(2.2, 3.6, 0.2, 0.2), M('#e63946'), 0, 4.6, -2.25, g); mesh(rb(2.8, 0.6, 2.6, 0.2), M('#1b1b1b'), 0, 2.1, -1.4, g); mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.8, 8), M('#555'), 0, 0.9, -1.4, g);
    // desk + monitor + mic + plant + ring light
    mesh(rb(7, 0.3, 2.6, 0.08), M('#f4f1ea'), 0, 2.3, 1.9, g); for (const x of [-3.2, 3.2]) mesh(new THREE.BoxGeometry(0.25, 2.2, 2.2), M('#2b2b2b'), x, 1.1, 1.9, g);
    const mon = mesh(rb(3.2, 1.9, 0.18, 0.06), M('#1b1b1b'), -4.6, 3.6, 1.6, g); mon.rotation.y = Math.PI / 2 + 0.3; mesh(new THREE.BoxGeometry(0.2, 1.0, 0.2), M('#1b1b1b'), -4.6, 2.8, 1.6, g); const scrn = mesh(new THREE.PlaneGeometry(2.9, 1.6), new THREE.MeshBasicMaterial({ color: '#9fd8ff' }), -4.6 + Math.cos(0.3) * 0.16, 3.6, 1.6 - Math.sin(0.3) * 0.16, g); scrn.rotation.y = Math.PI / 2 + 0.3;
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), M('#2b2b2b'), 3.0, 3.3, 1.9, g); const mic = mesh(rb(0.5, 0.9, 0.5, 0.2), M('#2b2b2b'), 3.0, 4.6, 1.9, g);
    const ring = mesh(new THREE.TorusGeometry(1.4, 0.18, 10, 32), new THREE.MeshBasicMaterial({ color: '#fff8e8' }), 5.5, 6.0, 4.5, g); ring.rotation.y = -0.6; mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), M('#2b2b2b'), 5.5, 3, 4.5, g); const rg = glow('#fff4dc', 7, 0.5); rg.position.set(5.5, 6, 4.5); g.add(rg);
    L.planter(g, -7.5, 0, -7.8, 3, 0); mesh(new THREE.CylinderGeometry(0.7, 0.55, 1.4, 12), M('#e07a5f'), 7.5, 0.7, -2, g); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.SphereGeometry(0.7, 10, 8), M(i % 2 ? '#3f9a3a' : '#4fb446'), 7.5 + Math.cos(i) * 0.5, 2.0 + (i % 3) * 0.5, -2 + Math.sin(i) * 0.5, g); }
    // rug
    const rug = mesh(new THREE.CircleGeometry(5, 32), M('#5a3a8a', { roughness: 1 }), 0, 0.04, 0, g); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  }
  const MAXP = [ST[0], 0.1, ST[2] - 0.6];
  K.maxSeat = (t, expr = 'smile', gest = 'explain', seed = 0, lvl = null) => { pose(hero, { pos: MAXP, rot: 0, face: 'smile' }); hero.legL.rotation.x = -Math.PI / 2; hero.legR.rotation.x = -Math.PI / 2; V2.talker(hero, t, lvl == null ? mouthAt(t) : lvl, typeof expr === 'function' ? expr(t) : expr, typeof gest === 'function' ? gest(t) : gest, seed); hero.root.position.y = 0.1 - 0.35; };
  const FR = [[5.0, 0.4, 50, 0.6, 0], [3.7, -0.3, 44, 0.4, 0.2], [6.6, 1.3, 56, 0.9, 0.6], [4.3, 0.9, 46, 0.5, -0.1], [3.2, -0.6, 40, 0.3, 0.1], [5.6, -1.2, 52, 0.7, 0.4]];
  let fri = 0;
  // fast talking-head cuts in the studio between t0 and t1 (absolute times)
  K.talk = (t0, t1, o = {}) => { const n = Math.max(1, Math.round((t1 - t0) / (o.every || 1.25))); for (let i = 0; i < n; i++) { const f = FR[(fri++) % FR.length]; const ts = t0 + (t1 - t0) * i / n; S(ts, { light: 'studio', center: ST, span: 20, fog: [40, 200], set(lt, u, t) { K.maxSeat(t, o.expr || 'smile', o.gest || 'explain', o.seed || 0); if (o.fx) o.fx(lt, u, t); }, cam: K.faceCam(hero, f[0], f[1], f[2], f[3], f[4]), shake: o.shake || 0, overlay: o.overlay }); } };
  K.monCam = () => ({ p: [ST[0] - 1.4, 4.8, ST[2] + 0.6], l: [ST[0] - 4.6, 3.6, ST[2] + 1.6], fov: 44 });
  K.deskY = 2.45;
  K.studioShot = (ts, o = {}) => S(ts, { light: 'studio', center: ST, span: 20, fog: [40, 200], set(lt, u, t) { K.maxSeat(t, o.expr || 'smile', o.gest || 'explain', o.seed || 0); if (o.fx) o.fx(lt, u, t); }, cam: o.cam || K.faceCam(hero, 4.6, 0.3, 48, 0.6), shake: o.shake || 0, overlay: o.overlay });

  // finalize: cut energy, per-frame resets, global pops
  K.finalize = (emph, reset) => {
    A.SHOTS.sort((x, y) => x.start - y.start);
    A.SHOTS.forEach((sh, i) => {
      const c = sh.cam, s = i % 2 ? 1 : -1;
      sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.14)); r.fov = r.fov * (1 + 0.16 * k); r.p = [r.p[0] + s * 0.45 * k, r.p[1] + 0.22 * k, r.p[2]]; return r; };
      const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); hero.root.scale.setScalar(1); keep.forEach(o => (o.visible = true)); if (reset) reset(t); st.call(this, lt, u, t); };
      const ov = sh.overlay; sh.overlay = (ctx, lt, W, H, SC) => { if (ov) ov(ctx, lt, W, H, SC); const ta = sh.start + lt; POPS.forEach(p => { const k = ta - p.t; if (k >= 0 && k < 3.5) p.f(ctx, k, W, H, SC); }); };
    });
    return { emph };
  };
  return K;
}
