// Episode: every mistake leaves a scratch; Max blames Gary, gets covered, apologizes -> scratches vanish. Face-cam, v2.
import { lib } from '../common.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, mayor, gary, grandma, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt, updConfetti, ROOM } = A;
  const L = lib(A);
  PRESETS.morning = { top: '#5aa0e8', bot: '#ffe0b8', sun: '#ffe6c0', sunI: 2.4, hs: '#e0ecff', hg: '#7c8f4d', hI: 1.2, fog: '#f4e4cc', elev: 0.45, az: 0.9, night: false, exp: 1.1 };
  PRESETS.grey = { top: '#7f8fa6', bot: '#c8d0dc', sun: '#e8eef8', sunI: 1.5, hs: '#dfe6f0', hg: '#6c7a5a', hI: 1.2, fog: '#c8d0dc', elev: 0.9, az: 0.6, night: false, exp: 1.05 };
  PRESETS.nightv = { top: '#0b1430', bot: '#2a3a70', sun: '#a8b8ff', sunI: 0.9, hs: '#8a9ad8', hg: '#2a3046', hI: 1.25, fog: '#1a2448', elev: 0.9, az: -0.6, night: true, exp: 1.3 };
  PRESETS.golden = { top: '#4a5ab0', bot: '#ffb070', sun: '#ffc890', sunI: 2.0, hs: '#ffd8b0', hg: '#6a5a40', hI: 1.35, fog: '#f0a880', elev: 0.3, az: -0.4, night: false, exp: 1.12 };
  const cam = (a, b, l, fov = 55, e = ease) => (u => ({ p: mix3(a, b, e(u)), l: typeof l === 'function' ? l(u) : l, fov }));
  const wpos = (o, v = [0, 0, 0]) => { const e = new THREE.Vector3(...v); o.updateWorldMatrix(true, true); return o.localToWorld(e); };
  const faceCam = (c, dist = 5.2, dx = 0.3, fov = 50, push = 0.6) => (u) => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; const d = dist * 1.55 - push * ease(u); return { p: [e.x + f[0] * d + r[0] * dx, e.y - 0.4, e.z + f[1] * d + r[1] * dx], l: [e.x, e.y - 1.3, e.z], fov }; };
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = wpos(c.head, [0, 0.66, 0]); const yaw = c.root.rotation.y; const f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)]; return { p: [e.x + f[0] * dist + r[0] * dx, e.y + dy, e.z + f[1] * dist + r[1] * dx], l: [e.x, e.y - 0.5, e.z], fov }; };
  const T = (c, t, expr, gesture, seed = 0) => V2.talker(c, t, mouthAt(t), expr, gesture, seed);
  const pop = (txt, x, y, rot = -0.08, size = 1, col = '#e8ff3a') => (ctx, lt, W, H, SC) => { if (lt < 0 || lt > 1.8) return; const b = (lt < 0.08 ? easeOut(lt / 0.08) * 1.2 : 1.2 - Math.min(0.2, (lt - 0.08) * 1.5)) * size; ctx.save(); ctx.globalAlpha = 1 - Math.max(0, lt - 1.5) / 0.3; ctx.translate(W * x, H * y); ctx.rotate(rot); ctx.scale(b, b); ctx.font = `700 ${120 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 24 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); };
  const follow = (at) => (ctx, lt, W, H, SC) => { const k = lt - at; if (k < 0 || k > 3.2) return; const s = (k < 0.12 ? easeOut(k / 0.12) * 1.15 : 1.15 - Math.min(0.15, (k - 0.12) * 1.2)); ctx.save(); ctx.globalAlpha = 1 - Math.max(0, k - 2.9) / 0.3; ctx.translate(W / 2, H * 0.42); ctx.scale(s, s); const w = 470 * SC, h = 120 * SC; ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8 * SC, -h / 2 + 12 * SC, w, h, h / 2); ctx.fill(); ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 9 * SC; ctx.strokeStyle = '#1b1b1b'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `700 ${68 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ FOLLOW', 0, 4 * SC); ctx.restore(); };
  const both = (...fs) => (ctx, lt, W, H, SC) => fs.forEach(f => f(ctx, lt, W, H, SC));

  // ================================================================= scratches (cartoon decals)
  const scrTex = [0, 1, 2].map(v => canvasTex(128, 64, (g) => { g.lineCap = 'round'; const r = rand(v * 7 + 3); for (let k = 0; k < 3; k++) { const y0 = 14 + k * 16 + r() * 4; g.strokeStyle = 'rgba(120,20,30,0.95)'; g.lineWidth = 7; g.beginPath(); g.moveTo(10 + r() * 8, y0 + 6); g.quadraticCurveTo(64, y0 - 6 + r() * 8, 116 - r() * 8, y0 - 2); g.stroke(); g.strokeStyle = 'rgba(255,140,150,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, y0 + 4); g.quadraticCurveTo(64, y0 - 8, 110, y0 - 4); g.stroke(); } }));
  const scrGeo = new THREE.PlaneGeometry(0.62, 0.31);
  function scratches(c, n = 60, seed = 1) {
    const list = []; const r = rand(seed * 31 + 9);
    const spots = [];
    for (let i = 0; i < n; i++) {
      const k = i % 9; let part, pos, rotY = 0, rz = (r() - 0.5) * 1.6;
      if (k === 0 || k === 5) { part = c.head; pos = [(r() - 0.5) * 1.0, 0.25 + r() * 0.9, 0.675]; }
      else if (k === 1 || k === 6) { part = c.body; pos = [(r() - 0.5) * 1.5, 2.3 + r() * 1.5, 0.58]; }
      else if (k === 2) { part = c.body; pos = [(r() - 0.5) * 1.5, 2.3 + r() * 1.5, -0.58]; rotY = Math.PI; }
      else if (k === 3 || k === 7) { part = r() < 0.5 ? c.armL : c.armR; pos = [(r() - 0.5) * 0.5, -0.4 - r() * 1.4, 0.56]; }
      else { part = r() < 0.5 ? c.legL : c.legR; pos = [(r() - 0.5) * 0.5, -0.3 - r() * 1.3, 0.53]; }
      const m = new THREE.Mesh(scrGeo, new THREE.MeshBasicMaterial({ map: scrTex[i % 3], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.position.set(...pos); m.rotation.set(0, rotY, rz); m.scale.setScalar(0.7 + r() * 0.6); m.userData.s = m.scale.x; part.add(m); prop(m); list.push(m);
    }
    list.sort((a, b) => (a.parent === c.head) - (b.parent === c.head));   // face scratches come last
    // count, and a little "pop" for the newest one
    return (count, popK = 9) => { const nn = Math.floor(count); list.forEach((m, i) => { m.visible = i < nn; if (i === nn - 1 && popK < 0.3) m.scale.setScalar(m.userData.s * (1 + (0.3 - popK) * 3)); else m.scale.setScalar(m.userData.s); }); };
  }
  const scrHero = scratches(hero, 70, 1), scrMayor = scratches(mayor, 60, 2), scrGary = scratches(gary, 14, 3), scrGma = scratches(grandma, 1, 4);
  { const gm = grandma.head.children.find(o => o.isMesh && o.material && o.material.map === undefined); }
  const sparkle = L.burst(40, '#fff6b0', 0.18, 4, 5, 6, 0.9, true);
  const redFlash = (ctx, lt, W, H, SC) => { const k = (lt * 3) % 1; ctx.fillStyle = `rgba(200,20,40,${0.18 * (1 - k)})`; ctx.fillRect(0, 0, W, H); };

  // ================================================================= statue + fountain + ball
  const SQ = [0, 0, -30];
  const statue = new THREE.Group(); statue.position.set(SQ[0], 0, SQ[2] - 6); scene.add(statue);
  const stone = M('#a9acb2', { roughness: 0.85 });
  mesh(rb(4, 2.2, 4, 0.2), M('#8d9096'), 0, 1.1, 0, statue);
  const sBody = new THREE.Group(); sBody.position.y = 2.2; statue.add(sBody);
  for (const x of [-0.5, 0.5]) mesh(rb(0.95, 2, 0.95, 0.12), stone, x, 1, 0, sBody);
  mesh(rb(2, 2, 1, 0.14), stone, 0, 3, 0, sBody); mesh(rb(0.95, 2, 0.95, 0.12), stone, -1.5, 3, 0, sBody);
  const sArm = mesh(rb(0.95, 2, 0.95, 0.12), stone, 1.6, 4.3, 0.5, sBody); sArm.rotation.x = -2.3;
  const sHead = new THREE.Group(); scene.add(sHead); mesh(rb(1.5, 1.3, 1.3, 0.3), stone, 0, 0, 0, sHead); mesh(rb(1.6, 0.5, 1.4, 0.2), stone, 0, 0.75, 0, sHead); { const f = mesh(new THREE.PlaneGeometry(1.1, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (g) => { g.strokeStyle = '#6a6d72'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 34); g.lineTo(50, 34); g.moveTo(78, 34); g.lineTo(98, 34); g.moveTo(40, 70); g.lineTo(88, 70); g.stroke(); }), transparent: true }), 0, 0, 0.66, sHead); }
  const HEAD0 = new THREE.Vector3(SQ[0], 2.2 + 4.65, SQ[2] - 6);
  const fountain = new THREE.Group(); fountain.position.set(SQ[0] + 7, 0, SQ[2] - 3); scene.add(fountain); mesh(new THREE.CylinderGeometry(3.2, 3.4, 1.2, 28), M('#c9c4bb'), 0, 0.6, 0, fountain); const wat = mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.2, 28), new THREE.MeshStandardMaterial({ color: '#4cc9f0', roughness: 0.1, emissive: '#0a5f8a', emissiveIntensity: 0.25 }), 0, 1.1, 0, fountain); mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.4, 12), M('#c9c4bb'), 0, 1.6, 0, fountain);
  const splash = L.burst(50, '#bfe9ff', 0.28, 5, 8, 18, 1.2);
  const ball = prop(new THREE.Group()); scene.add(ball); { const tex = canvasTex(128, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#1b1b1b'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(12 + i * 22, 16 + (i % 2) * 30, 9, 0, 7); g.fill(); } }); mesh(new THREE.SphereGeometry(0.6, 20, 14), new THREE.MeshStandardMaterial({ map: tex }), 0, 0, 0, ball); }
  const glueBottle = prop(new THREE.Group()); mayor.armR.add(glueBottle); glueBottle.position.set(0, -2.2, 0.4); mesh(rb(0.5, 0.9, 0.5, 0.15), M('#ffffff'), 0, 0, 0, glueBottle); mesh(new THREE.ConeGeometry(0.2, 0.4, 10), M('#ff9f1c'), 0, 0.65, 0, glueBottle);
  const podium = L.podium('SORRY'); podium.children.slice(-2).forEach(o => (o.visible = false));
  const setHead = (state, lt = 0) => { // 'on' | 'fall' | 'water' | 'glued'
    if (state === 'on' || state === 'glued') { sHead.position.copy(HEAD0); sHead.rotation.set(0, 0, state === 'glued' ? 0.08 : 0); return; }
    if (state === 'water') { sHead.position.set(fountain.position.x + 0.6, 1.1, fountain.position.z + 0.3); sHead.rotation.set(0.9, 0.4, 1.2); return; }
    const k = clamp(lt / 0.9); const p = new THREE.Vector3().lerpVectors(HEAD0, new THREE.Vector3(fountain.position.x + 0.6, 1.1, fountain.position.z + 0.3), k); p.y += Math.sin(k * Math.PI) * 2 * (1 - k * 0.5); if (k > 0.45) p.y = Math.max(p.y, 0.7 + Math.abs(Math.sin(k * 14)) * (1 - k) * 1.5); sHead.position.copy(p); sHead.rotation.set(k * 6, 0, k * 4);
  };

  // ================================================================= shots
  const day = (light, o) => ({ light, center: [0, 0, 10], span: 40, ...o });
  const H0 = [2, 0.1, 18];
  const stand = (pos, rot = 0) => pose(hero, { pos, rot, face: 'smile' });
  // L0 hook
  S(0, day('morning', { set(lt, u, t) { stand(H0); T(hero, t, 'serious', 'explain'); scrHero(11); }, cam: faceCam(hero, 6.5, 0.5, 52, 1.2) }));
  // L1 hi I'm Max; homework +1; toast +2
  S(tw(1), day('morning', { set(lt, u, t) { stand(H0); const n = t < tw(1, 6) ? 9 : t < tw(1, 11) ? 10 : 11; const since = t < tw(1, 6) ? 9 : t < tw(1, 11) ? t - tw(1, 6) : t - tw(1, 11); scrHero(n, since); T(hero, t, 'happy', t < tw(1, 3) ? 'wave' : 'count'); }, cam: faceCam(hero, 4.6, 0.2, 48, 0.5), overlay: (ctx, lt, W, H, SC) => { pop('+1', 0.3, 0.25, -0.15, 1.1, '#ff5a5a')(ctx, lt - (tw(1, 6) - tw(1)), W, H, SC); pop('+2', 0.7, 0.25, 0.15, 1.1, '#ff5a5a')(ctx, lt - (tw(1, 11) - tw(1)), W, H, SC); } }));
  // L2 grandma: one scratch from 1962
  S(tw(2), { light: 'golden', center: [-13, 0, 24], span: 30, set(lt, u, t) { pose(grandma, { pos: [-12.8, 0.3, 24], rot: Math.PI / 2 - 0.3, face: 'smug' }); grandma.setFace('wink'); scrGma(1); }, cam: headCam(grandma, 4.2, 0.4, 0, 42), overlay: pop('1962', 0.5, 0.22, -0.06, 1.1, '#ffd166') });
  // L3 mayor 300
  S(tw(3), day('morning', { center: [-14, 0, -40], set(lt, u, t) { pose(mayor, { pos: [-12, 0.1, -36], rot: 0.9, face: 'grin', wave: true, t }); scrMayor(60); }, cam: headCam(mayor, 6, 0.6, -0.8, 50), overlay: pop('x300', 0.7, 0.24, 0.12, 1.2, '#ff5a5a') }));
  // L4 I was doing okay. 11 scratches
  S(tw(4), day('morning', { set(lt, u, t) { stand(H0); scrHero(11); T(hero, t, 'smug', 'shrug'); }, cam: faceCam(hero, 4.4, 0, 48, 0.4), overlay: pop('11', 0.72, 0.25, 0.1, 1.1, '#ffffff') }));
  // L5 biggest mistake of my life
  S(tw(5), day('grey', { set(lt, u, t) { stand(H0); scrHero(11); T(hero, t, 'worried', 'idle', 1); }, cam: faceCam(hero, 4.0, 0, 46, 1.0), dramatic: true }));
  // L6 soccer near the town hall; broke the statue
  const kick = (t, lt) => { pose(hero, { pos: [SQ[0] - 2, 0.1, SQ[2] + 9], rot: Math.PI - 0.2, face: 'grin' }); scrHero(11); const k = clamp((lt - 0.3) / 0.35); hero.legR.rotation.x = lt < 0.3 ? 0.6 : -1.2 * (1 - Math.max(0, lt - 0.45)); ball.visible = true; ball.position.set(mix(SQ[0] - 1.7, HEAD0.x, k), mix(0.7, HEAD0.y, k * k), mix(SQ[2] + 7.8, HEAD0.z + 0.7, k)); };
  S(tw(6), day('morning', { center: SQ, set(lt, u, t) { setHead('on'); kick(t, lt); }, cam: cam([SQ[0] + 9, 5, SQ[2] + 14], [SQ[0] + 8, 5.2, SQ[2] + 13], [SQ[0], 4, SQ[2]], 56) }));
  S(tw(6, 8), day('morning', { center: SQ, set(lt, u, t) { setHead('fall', lt); ball.visible = true; ball.position.set(HEAD0.x - lt * 4, HEAD0.y - lt * 5, HEAD0.z + 2 + lt * 2); }, cam: cam([SQ[0] - 5, 7, SQ[2] + 2], [SQ[0] - 4.5, 7, SQ[2] + 1.5], [SQ[0], 6, SQ[2] - 6], 52), shake: 0.4, flash: true }));
  // L7 head rolled into the fountain
  S(tw(7), day('morning', { center: SQ, set(lt, u, t) { setHead('fall', 0.5 + lt * 0.6); splash.update(lt - 0.35, [fountain.position.x, 1.2, fountain.position.z]); }, cam: cam([SQ[0] + 12, 3, SQ[2] + 4], [SQ[0] + 11.5, 3, SQ[2] + 3.5], [fountain.position.x, 1.4, fountain.position.z], 50) }));
  // L8 who did it? -> I said Gary
  const crowdQ = (t, face = 'frown') => crowd.forEach((c, i) => pose(c, { pos: [SQ[0] - 6 + (i % 4) * 3.4, 0.1, SQ[2] + 4 + Math.floor(i / 4) * 3], rot: Math.PI + (i % 3 - 1) * 0.3, face }));
  S(tw(8), day('morning', { center: SQ, set(lt, u, t) { setHead('water'); crowdQ(t); pose(mayor, { pos: [SQ[0] + 2, 0.1, SQ[2] - 1], rot: 0.2, face: 'frown' }); scrMayor(60); }, cam: cam([SQ[0] + 3, 6, SQ[2] - 1], [SQ[0] + 2.5, 6, SQ[2] - 0.5], [SQ[0], 3.8, SQ[2] + 8], 58) }));
  S(tw(8, 5), day('morning', { center: SQ, set(lt, u, t) { setHead('water'); pose(hero, { pos: [SQ[0] + 3, 0.1, SQ[2] + 12], rot: -0.9, face: 'smile' }); scrHero(11); T(hero, t, 'smug', t > tw(8, 7) ? 'point' : 'idle', 2); pose(gary, { pos: [SQ[0] - 2, 0.1, SQ[2] + 14], rot: 1.2, face: lt > 0.8 ? 'shock' : 'smile' }); }, cam: cam([SQ[0] + 0.5, 4.8, SQ[2] + 21], [SQ[0] + 0.5, 4.8, SQ[2] + 20], [SQ[0] + 0.5, 4, SQ[2] + 13], 56) }));
  // L9 that night: a scratch, another, a hundred (bedroom)
  const bed = (t, n, face = 'sleep') => { pose(hero, { pos: [0, 0, 0], rot: 0, face }); hero.root.rotation.set(-Math.PI / 2, 0, 0); hero.root.position.set(401.5, 3.4, -0.7); scrHero(n, 0.05); };
  S(tw(9), { light: 'nightv', room: true, center: [400, 0, 0], span: 20, set(lt, u, t) { const n = t < tw(9, 5) ? 12 : t < tw(9, 7) ? 14 : Math.min(70, 14 + (t - tw(9, 7)) * 70); bed(t, n, n > 20 ? 'tired' : 'sleep'); hero.root.rotation.x = -Math.PI / 2 + (n > 20 ? 0.3 : 0); }, cam: cam([404, 6.2, 1.5], [403.5, 6, 1], [401.5, 3.8, -3.5], 50), overlay: (ctx, lt, W, H, SC) => { if (lt > tw(9, 7) - tw(9)) redFlash(ctx, lt, W, H, SC); } });
  // L10 covered, even my face (face-cam, scared)
  S(tw(10), day('grey', { set(lt, u, t) { stand(H0); scrHero(70); T(hero, t, 'scared', 'idle', 3); }, cam: faceCam(hero, 3.8, 0, 46, 0.6), dramatic: true }));
  // L11 SPOKEN CTA mid
  S(tw(11), day('grey', { set(lt, u, t) { stand(H0, 0.2); scrHero(70); const g = t < tw(11, 2) ? 'point' : 'shrug'; T(hero, t, t < tw(11, 8) ? 'serious' : 'smug', g, 4); }, cam: faceCam(hero, 4.2, 0, 48, 0.4), overlay: follow(0) }));
  // L12 Gary grounded, just sad
  S(tw(12), day('grey', { center: [14, 0, 24], set(lt, u, t) { pose(gary, { pos: [14.6, 0.3, 24], rot: -Math.PI / 2, face: 'sad', sit: true }); gary.root.position.y = -0.6; gary.head.rotation.x = 0.3; scrGary(3); }, cam: headCam(gary, 5.5, 0.6, -0.4, 48), overlay: pop('GROUNDED', 0.5, 0.22, -0.06, 0.9, '#ff5a5a') }));
  // L13 hurt more than any scratch (face-cam)
  S(tw(13), day('grey', { set(lt, u, t) { stand(H0); scrHero(70); T(hero, t, 'worried', 'idle', 5); hero.head.rotation.x += 0.2; }, cam: faceCam(hero, 3.6, 0, 44, 0.5), dramatic: true }));
  // L14 in front of the whole town
  const assembly = (t, face = 'frown') => { crowd.forEach((c, i) => pose(c, { pos: [SQ[0] - 7 + (i % 4) * 4.5, 0.1, SQ[2] + 10 + Math.floor(i / 4) * 3.5], rot: Math.PI, face })); pose(mayor, { pos: [SQ[0] - 9, 0.1, SQ[2] + 6], rot: Math.PI - 0.6, face: 'frown' }); pose(grandma, { pos: [SQ[0] + 9, 0.1, SQ[2] + 6], rot: Math.PI + 0.6, face: 'smile' }); pose(gary, { pos: [SQ[0] + 2, 0.1, SQ[2] + 8], rot: Math.PI, face: 'sad' }); podium.visible = true; podium.position.set(SQ[0], 0, SQ[2] + 2); podium.rotation.y = 0; setHead('water'); };
  S(tw(14), day('golden', { center: SQ, set(lt, u, t) { assembly(t); pose(hero, { pos: [SQ[0], 0.1, SQ[2] + 0.3], rot: 0, face: 'smile' }); scrHero(70); T(hero, t, 'worried', 'idle', 6); scrMayor(60); }, cam: cam([SQ[0] + 3, 9, SQ[2] + 26], [SQ[0] + 2, 8, SQ[2] + 22], [SQ[0], 4, SQ[2] + 2], 58) }));
  // L15 the apology (face-cam from the crowd)
  S(tw(15), day('golden', { center: SQ, set(lt, u, t) { assembly(t); pose(hero, { pos: [SQ[0], 0.1, SQ[2] + 0.3], rot: 0, face: 'smile' }); scrHero(70); const g = t < tw(15, 3) ? 'both' : t < tw(15, 12) ? 'explain' : 'idle'; T(hero, t, t > tw(15, 12) ? 'worried' : 'serious', g, 6); }, cam: faceCam(hero, 4.6, 0.3, 48, 0.8) }));
  S(tw(15, 12), day('golden', { center: SQ, set(lt, u, t) { assembly(t, 'shock'); }, cam: headCam(gary, 4.4, 0.3, 0, 44) }));
  // L16-17 something weird: scratches disappear one by one
  S(tw(16), day('golden', { center: SQ, set(lt, u, t) { assembly(t, 'open'); pose(hero, { pos: [SQ[0], 0.1, SQ[2] + 0.3], rot: 0, face: 'shock' }); scrHero(70); }, cam: cam([SQ[0] + 4, 4.8, SQ[2] + 9], [SQ[0] + 3.5, 4.8, SQ[2] + 8], [SQ[0], 4.2, SQ[2] + 0.3], 50) }));
  S(tw(17), day('golden', { center: SQ, set(lt, u, t) { pose(hero, { pos: [SQ[0], 0.1, SQ[2] + 0.3], rot: 0, face: 'shock' }); podium.visible = true; podium.position.set(SQ[0], 0, SQ[2] + 2); const n = Math.max(0, 70 - lt * 32); scrHero(n); sparkle.update((lt * 2.4) % 0.9, wpos(hero.torso).toArray()); }, cam: cam([SQ[0] + 0.5, 4.6, SQ[2] + 7.5], [SQ[0] + 0.5, 4.5, SQ[2] + 6.5], [SQ[0], 4, SQ[2] + 0.3], 50), overlay: pop('✦', 0.5, 0.3, 0, 0.1, '#ffffff') }));
  // L18 Gary hugs me; mayor glues the statue
  S(tw(18), day('golden', { center: SQ, set(lt, u, t) { pose(hero, { pos: [SQ[0] + 0.7, 0.1, SQ[2] + 6], rot: -Math.PI / 2, face: 'happy' }); hero.setFace('grin'); pose(gary, { pos: [SQ[0] - 0.9, 0.1, SQ[2] + 6], rot: Math.PI / 2, face: 'grin' }); for (const c of [hero, gary]) { c.armL.rotation.x = -1.3; c.armR.rotation.x = -1.3; c.armL.rotation.z = -0.45; c.armR.rotation.z = 0.45; } scrHero(0); scrGary(0); crowd.forEach((c, i) => pose(c, { pos: [SQ[0] - 7 + (i % 4) * 4.5, 0.1, SQ[2] + 12 + Math.floor(i / 4) * 3.5], rot: Math.PI, face: 'grin', cheer: 2, t: t + i })); updConfetti(t, [SQ[0], 0, SQ[2] + 6], true); }, cam: cam([SQ[0], 4.6, SQ[2] + 13], [SQ[0], 4.6, SQ[2] + 11.5], [SQ[0], 4.2, SQ[2] + 6], 52) }));
  S(tw(18, 3), day('golden', { center: SQ, set(lt, u, t) { setHead('glued'); pose(mayor, { pos: [SQ[0] + 2.2, 4.6, SQ[2] - 5], rot: -Math.PI / 2 - 0.3, face: 'grin' }); mayor.armR.rotation.x = -2.3; glueBottle.visible = true; scrMayor(60); }, cam: cam([SQ[0] + 6, 8.5, SQ[2] + 4], [SQ[0] + 5.5, 8.5, SQ[2] + 3.5], [SQ[0] + 0.5, 7, SQ[2] - 6], 50), overlay: pop('GLUE x99', 0.5, 0.22, -0.06, 0.9, '#ffffff') }));
  // L19 the moral (face-cam, clean)
  S(tw(19), day('golden', { set(lt, u, t) { stand(H0); scrHero(0); T(hero, t, 'smile', t < tw(19, 7) ? 'explain' : 'both', 7); }, cam: faceCam(hero, 4.8, 0.2, 48, 0.6) }));
  // L20 SPOKEN CTA end
  S(tw(20), day('golden', { set(lt, u, t) { stand(H0); scrHero(0); const g = (t >= tw(20, 5) && t < tw(20, 7)) ? 'point' : 'wave'; T(hero, t, 'happy', g, 8); }, cam: faceCam(hero, 4.2, 0, 48, 0.8), overlay: (ctx, lt, W, H, SC) => follow(tw(20, 5) - tw(20))(ctx, lt, W, H, SC) }));

  A.SHOTS.forEach((sh, i) => {
    const c = sh.cam, s = i % 2 ? 1 : -1;
    sh.cam = (u, lt) => { const r = c(u, lt); const k = 1 - easeOut(clamp(lt / 0.16)); r.fov = r.fov * (1 + 0.12 * k); r.p = [r.p[0] + s * 0.4 * k, r.p[1] + 0.2 * k, r.p[2]]; return r; };
    const st = sh.set; sh.set = function (lt, u, t) { hero.torso.scale.set(1, 1, 1); setHead('on'); st.call(this, lt, u, t); };
  });

  return { emph: ['mistake', 'scratch', 'max', 'homework', 'toast', 'one', 'nineteen', 'sixty', 'three', 'hundred', 'politician', 'eleven', 'biggest', 'statue', 'head', 'fountain', 'gary', 'another', 'covered', 'face', 'follow', 'honest', 'grounded', 'sad', 'hurt', 'whole', 'me', 'sorry', 'weird', 'disappear', 'hugged', 'glue', 'away', 'today'] };
}
