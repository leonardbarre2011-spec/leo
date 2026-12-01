// Creepy-TV toolkit: presets, VHS overlay, torch light, lamp flicker, countdown, black frames.
export function creepy(A, K) {
  const { THREE, PRESETS, scene, rand, mix, clamp, lampGlows } = A; const wpos = K.wpos;
  const C = {};
  PRESETS.creep = { top: '#0a1214', bot: '#2a3e3a', sun: '#a8c8bc', sunI: 1.25, hs: '#6a8a82', hg: '#1a2420', hI: 1.4, fog: '#16262a', elev: 0.9, az: -0.6, night: true, exp: 1.5 };
  PRESETS.creepRed = { top: '#1c0607', bot: '#4a1a1c', sun: '#e09090', sunI: 1.3, hs: '#9a4a4a', hg: '#1a0808', hI: 1.4, fog: '#3a1214', elev: 0.9, az: -0.6, night: true, exp: 1.5 };
  PRESETS.gloom = { top: '#4a5258', bot: '#9aa4a8', sun: '#d8dcd8', sunI: 1.5, hs: '#b0b8b8', hg: '#4a4e48', hI: 1.2, fog: '#8a9498', elev: 1.1, az: 0.4, night: false, exp: 1.0 };
  PRESETS.roomCreep = { top: '#0a0e14', bot: '#1e2630', sun: '#9aa8c0', sunI: 1.0, hs: '#5a6a80', hg: '#141820', hI: 1.3, fog: '#0e1218', elev: 0.9, az: -0.6, night: true, exp: 1.5 };
  C.tvFX = (ctx, tAbs, W, H, SC, tint = 'rgba(215,235,225,1)', ch = 'CH 03') => {
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore();
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 6 * SC) ctx.fillRect(0, y, W, 2 * SC);
    const r = rand(Math.floor(tAbs * 24) + 1); for (let i = 0; i < 260; i++) { const v = r() > 0.5 ? 255 : 0; ctx.fillStyle = `rgba(${v},${v},${v},0.07)`; ctx.fillRect(r() * W, r() * H, 3 * SC, 3 * SC); }
    if (r() < 0.06) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, r() * H, W, 40 * SC); }
    ctx.font = `600 ${40 * SC}px Fredoka`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; if (Math.sin(tAbs * 5) > -0.2) { ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(70 * SC, 110 * SC, 14 * SC, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(230,230,220,0.85)'; ctx.fillText('REC', 96 * SC, 112 * SC);
    const s = Math.floor(tAbs) + 10800 + 17; ctx.textAlign = 'right'; ctx.fillText(`${ch}   ${String(Math.floor(s / 3600) % 12 || 12).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')} AM`, W - 60 * SC, 112 * SC);
  };
  C.applyTV = (tint, ch) => A.SHOTS.forEach(sh => { const ov = sh.overlay; sh.overlay = (ctx, lt, W, H, SC) => { C.tvFX(ctx, sh.start + lt, W, H, SC, tint, ch); if (ov) ov(ctx, lt, W, H, SC); }; });
  C.cpop = (txt, y = 0.2, col = '#e8e8e0') => K.pop(txt, 0.5, y, 0, 0.7, col);
  C.black = (ctx, lt, W, H) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); };
  C.blackFrom = (k0) => (ctx, lt, W, H) => { if (lt >= k0) C.black(ctx, lt, W, H); };
  C.knock = (k0 = 0, n = 3, gap = 0.4) => (ctx, lt, W, H, SC) => { for (let i = 0; i < n; i++) { const k = lt - k0 - i * gap; if (k >= 0 && k < 0.5) K.pop('KNOCK', 0.5 + (i - 1) * 0.16, 0.24 + (i % 2) * 0.06, (i - 1) * 0.12, 0.55, '#e8e8e0')(ctx, k, W, H, SC); } };
  C.countdown = (n0, n1, red = false, dur = 0.9) => (ctx, lt, W, H, SC) => { const n = Math.max(0, Math.round(mix(n0, n1, clamp(lt / dur)))); ctx.save(); ctx.font = `700 ${150 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 18 * SC; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; const txt = `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; ctx.strokeText(txt, W / 2, H * 0.22); ctx.fillStyle = red ? '#ff3b3b' : '#e8e8e0'; ctx.fillText(txt, W / 2, H * 0.22); ctx.restore(); };
  // torch (spotlight) + handheld flashlight prop
  C.spot = new THREE.SpotLight('#ffe8c8', 0, 50, 0.5, 0.6, 1.2); scene.add(C.spot); scene.add(C.spot.target);
  C.torch = (on, from, to, I = 70) => { C.spot.intensity = on ? I : 0; if (on) { C.spot.position.set(...from); C.spot.target.position.set(...to); C.spot.target.updateMatrixWorld(); } };
  C.flicker = (t, list = lampGlows) => { if (list) list.forEach((g, i) => { const r = Math.sin(t * 37 + i * 3) * Math.sin(t * 13 + i); g.material.opacity = r > 0.6 ? 0.08 : 0.75; }); };
  C.faceLit = (c, t, expr, gest, I = 70) => { K.T(c, t, expr, gest, 3); const e = wpos(c.head, [0, 0.6, 0]); const yaw = c.root.rotation.y; C.torch(true, [e.x + Math.sin(yaw) * 6 + 2, e.y - 1.5, e.z + Math.cos(yaw) * 6], e.toArray(), I); };
  C.reset = () => { C.spot.intensity = 0; };
  return C;
}
