// Creepy episode: "when the siren sounds, nobody is allowed to blink — or the statues move". VHS mood, no music.
import { lib } from '../common.js';
import { kit } from '../kit.js';
import { creepy } from '../creepy.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, mix3, ease, easeOut, clamp, rand, hero, gary, grandma, mayor, crowd, mesh, rb, M, scene, prop, glow, canvasTex, PRESETS, V2, mouthAt } = A;
  const L = lib(A); const K = kit(A, L); const C = creepy(A, K);
  const { cam, wpos, faceCam, headCam, orbit, pop, all } = K;
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  // ================================================================= siren tower
  const ST = H(-12, -10, 0);
  const siren = new THREE.Group(); siren.position.set(...ST); scene.add(siren);
  mesh(new THREE.CylinderGeometry(0.4, 0.6, 16, 10), M('#4a4e54'), 0, 8, 0, siren);
  for (let i = 0; i < 4; i++) { const h = mesh(new THREE.ConeGeometry(1.2, 2.6, 16, 1, true), M('#8a9096', { side: THREE.DoubleSide, metalness: 0.5 }), Math.cos(i * Math.PI / 2) * 1.2, 15.6, Math.sin(i * Math.PI / 2) * 1.2, siren); h.rotation.z = Math.PI / 2; h.rotation.y = -i * Math.PI / 2; }
  const beacon = mesh(new THREE.SphereGeometry(0.7, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff2020' }), 0, 17.4, 0, siren); const bGlow = glow('#ff2020', 10, 0); bGlow.position.set(0, 17.4, 0); siren.add(bGlow);
  const sirenOn = (t, on) => { bGlow.material.opacity = on ? 0.4 + 0.5 * Math.abs(Math.sin(t * 6)) : 0; beacon.material.color.set(on ? '#ff2020' : '#3a0a0a'); };
  const sirenFX = (ctx, lt, W, H) => { const a = 0.1 + 0.08 * Math.sin(lt * 12); ctx.fillStyle = `rgba(255,30,30,${a})`; ctx.fillRect(0, 0, W, H); };
  // ================================================================= statues (stone people)
  const stone = (i) => { const c = V2.makeChar2({ skin: '#a4a49e', shirt: ['#8e8e88', '#9a9a94', '#868680'][i % 3], pants: '#7c7c76', hair: ['short', 'long', 'curly', 'spiky'][i % 4], hairColor: '#6e6e68', shoes: '#6a6a64', sole: '#5a5a54', face: 'serious', sleeves: i % 2 ? 'long' : undefined }); prop(c.root); return c; };
  const statues = Array.from({ length: 12 }, (_, i) => stone(i));
  const plinths = statues.map(() => { const p = prop(mesh(new THREE.BoxGeometry(2.4, 0.8, 2.4), M('#7a7a74'), 0, 0, 0)); scene.add(p); return p; });
  // phase 0: scattered on plinths far away; phase 1: a bit closer; phase 2: circle around Max
  const statueAt = (c, i, phase, t, face = 'serious') => { let x, z, rot; if (phase < 2) { const a = i / 12 * Math.PI * 2 + 0.2; const r = mix(30, 20, phase); x = Math.cos(a) * r; z = Math.sin(a) * r + 6; rot = Math.atan2(-x, 6 - z); } else { const a = i / 12 * Math.PI * 2; x = Math.cos(a) * 4.6; z = 6 + Math.sin(a) * 4.6; rot = Math.atan2(-Math.cos(a), -Math.sin(a)); } const y = phase < 2 ? 0.8 : 0; pose(c, { pos: H(x, z, 0.1 + y), rot, face }); c.setFace(face); c.armL.rotation.z = -0.15; c.armR.rotation.z = 0.15; c.head.rotation.x = 0.1; if (phase < 2) { const p = plinths[i]; p.visible = true; p.position.set(...H(x, z, 0.4)); } };
  const allStatues = (phase, t, pointer = -1, smile = false) => statues.forEach((c, i) => { statueAt(c, i, phase, t, smile && i === pointer ? 'grin' : 'serious'); if (i === pointer) { c.armR.rotation.x = -1.55; c.armR.rotation.z = 0.05; } });
  // ================================================================= people staring; tears
  const extras = K.extras(6, 5, 'open');
  const folk = [grandma, mayor, ...crowd, ...extras];
  const tearTex = glow('#7fd3ff', 0.35, 0.9);
  const tears = Array.from({ length: 16 }, () => { const m = prop(mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: '#7fd3ff', emissive: '#3a9ad8', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), 0, 0, 0)); scene.add(m); return m; });
  let ti = 0;
  const cry = (c, t) => { for (const s of [-1, 1]) { const m = tears[ti++ % tears.length]; const k = (t * 0.6 + (s > 0 ? 0.5 : 0)) % 1; m.visible = true; m.position.copy(wpos(c.head, [s * 0.38, 0.55 - k * 0.6, 1.02])); } };
  const stare = (t, list = folk) => list.forEach((c, i) => { const a = -0.8 + i * (1.6 / list.length); const x = Math.sin(a) * 12, z = 16 + Math.cos(a) * 4 + (i % 2) * 2.5; pose(c, { pos: H(x, z), rot: Math.PI + a * 0.4, face: 'open' }); V2.talker(c, 0.3, 0, 'shock', 'idle', i); c.root.rotation.z = Math.sin(t * 9 + i) * 0.006; });
  const dropsBottle = prop(new THREE.Group()); scene.add(dropsBottle); mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.7, 10), M('#e8f4ff'), 0, 0, 0, dropsBottle); mesh(new THREE.ConeGeometry(0.12, 0.3, 8), M('#ffffff'), 0, 0.5, 0, dropsBottle);
  const fly = prop(new THREE.Group()); scene.add(fly); mesh(new THREE.SphereGeometry(0.08, 8, 6), M('#111'), 0, 0, 0, fly); const wl = mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.6, side: THREE.DoubleSide }), -0.1, 0.05, 0, fly); const wr = wl.clone(); wr.position.x = 0.1; fly.add(wr);
  const flyOnNose = (t, k = 1) => { fly.visible = true; const nose = wpos(hero.head, [0.05, 0.5, 1.05]); const off = (1 - k) * 2; fly.position.set(nose.x + Math.sin(t * 9) * off + Math.sin(t * 40) * 0.02, nose.y + Math.cos(t * 7) * off * 0.5, nose.z + 0.05 + off * 0.3); wl.rotation.y = Math.sin(t * 90) * 0.8; wr.rotation.y = -Math.sin(t * 90) * 0.8; };
  const maxStare = (t, expr = 'shock') => { pose(hero, { pos: H(0, 6), rot: 0, face: 'open' }); V2.talker(hero, 0.2, 0, expr, 'idle', 1); hero.root.rotation.z = Math.sin(t * 11) * 0.006; };
  const eyeTimer = (ctx, lt, W, H, SC) => { ctx.save(); ctx.font = `700 ${46 * SC}px Fredoka`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,90,90,0.9)'; ctx.fillText(`DON'T BLINK  ${(lt + 3.2).toFixed(1)}s`, W / 2, H * 0.3); ctx.restore(); };
  const day = (o) => ({ light: 'gloom', center: SQ, span: 40, fog: [40, 300], ...o });
  const dark = (o) => ({ light: 'creep', center: SQ, span: 40, fog: [20, 160], ...o });

  // L0 when the siren sounds, nobody blinks
  S(0, day({ set(lt, u, t) { sirenOn(t, true); stare(t); allStatues(0, t); }, cam: u => ({ p: [ST[0] + 6, mix(10, 14, u), ST[2] + 10], l: [ST[0], 15.5, ST[2]], fov: 50 }), overlay: sirenFX }));
  S(tw(0, 7), day({ set(lt, u, t) { sirenOn(t, true); stare(t); allStatues(0, t); ti = 0; folk.slice(0, 4).forEach(c => cry(c, t)); }, cam: headCam(folk[2], 3.6, 0.3, 0, 40), overlay: all(sirenFX, C.cpop('NO BLINKING', 0.2, '#ff6b6b')) }));
  // L1 not for one second
  S(tw(1), day({ set(lt, u, t) { sirenOn(t, true); stare(t); maxStare(t, 'shock'); }, cam: () => { const e = wpos(hero.head, [0, 0.6, 0]); return { p: [e.x, e.y - 0.1, e.z + 2.6], l: [e.x, e.y - 0.15, e.z], fov: 40 }; }, overlay: all(sirenFX, eyeTimer) }));
  // L2 because when you blink, the statues move
  S(tw(2), day({ set(lt, u, t) { allStatues(lt > 1.0 ? 1 : 0, t); }, cam: () => { const q = statues[9].root.position; return { p: [q.x - 3, 4, q.z + 14], l: [q.x, 3.5, q.z], fov: 46 }; }, overlay: (ctx, lt, W, H) => { if (lt > 0.9 && lt < 1.1) C.black(ctx, lt, W, H); } }));
  S(tw(2, 5), day({ set(lt, u, t) { allStatues(1, t); }, cam: headCam(statues[3], 4.6, 0.4, 0, 42), overlay: C.cpop('THEY MOVE') }));
  // L3 forty statues, nobody knows who made them
  S(tw(3), day({ set(lt, u, t) { allStatues(0, t); }, cam: u => ({ p: H(0, 46, mix(30, 22, u)), l: H(0, 6, 1), fov: 56 }), overlay: C.cpop('40 STATUES') }));
  S(tw(3, 7), day({ set(lt, u, t) { allStatues(0, t); }, cam: orbit([statues[7].root.position.x, 4.5, statues[7].root.position.z], 6, 4.4, 0.8, 1.6, 44) }));
  // L4 noon, the siren screams, the whole town stares
  S(tw(4), day({ set(lt, u, t) { sirenOn(t, true); stare(t); allStatues(0, t); }, cam: u => ({ p: [ST[0] + 3, 3, ST[2] + 6], l: [ST[0], mix(6, 16, ease(u)), ST[2]], fov: 56 }), shake: 0.12, overlay: all(sirenFX, C.cpop('12:00 PM')) }));
  S(tw(4, 7), day({ set(lt, u, t) { sirenOn(t, true); stare(t); allStatues(0, t); }, cam: u => ({ p: H(mix(-10, 10, u), 28, 3), l: H(0, 16, 3.6), fov: 52 }), overlay: sirenFX }));
  // L5 eyes wide, tears running, nobody moves
  [0, 2, 4].forEach((w, i) => S(tw(5, w), day({ set(lt, u, t) { sirenOn(t, true); stare(t); ti = 0; folk.forEach(c => cry(c, t)); }, cam: headCam(folk[[3, 0, 7][i]], 3.2, 0.2 * (i - 1), 0, 38), overlay: all(sirenFX, C.cpop(['EYES WIDE', 'TEARS', 'NOBODY MOVES'][i])) })));
  // L6 Gary's eye drops
  S(tw(6), day({ set(lt, u, t) { pose(gary, { pos: H(4, 18), rot: Math.PI - 0.2, face: 'open' }); V2.talker(gary, 0.3, 0, 'shock', 'idle', 5); gary.armR.rotation.x = -2.6; gary.armR.rotation.z = 0.5; dropsBottle.visible = true; dropsBottle.position.copy(wpos(gary.armR, [0, -2.1, 0.4])); dropsBottle.rotation.z = Math.PI * 0.8; }, cam: headCam(gary, 4.0, 0.6, 0.4, 42), overlay: C.cpop('EYE DROPS') }));
  // L7 a fly landed on my nose
  S(tw(7), day({ set(lt, u, t) { sirenOn(t, true); maxStare(t, 'shock'); flyOnNose(t, clamp((lt - 0.4) / 1.0)); }, cam: () => { const e = wpos(hero.head, [0, 0.55, 0]); return { p: [e.x + 0.3, e.y, e.z + 3.2], l: [e.x, e.y - 0.05, e.z], fov: 36 }; }, overlay: all(sirenFX, C.cpop('bzzz...', 0.2, '#e8e8e0')) }));
  // L8 I didn't blink
  S(tw(8), day({ set(lt, u, t) { sirenOn(t, true); maxStare(t, 'scared'); flyOnNose(t, 1); }, cam: () => { const e = wpos(hero.head, [0, 0.55, 0]); return { p: [e.x, e.y + 0.05, e.z + 2.2], l: [e.x, e.y, e.z], fov: 32 }; }, overlay: all(sirenFX, eyeTimer) }));
  // L9 the power went out (lamps die one by one)
  S(tw(9), dark({ set(lt, u, t) { stare(t); allStatues(1, t); C.flicker(t * 3); }, cam: u => ({ p: H(0, 30, 6), l: H(0, 6, 3), fov: 56 }), overlay: (ctx, lt, W, H) => { if (lt > 0.9) C.black(ctx, lt, W, H); else if (Math.sin(lt * 40) > 0.4) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H); } } }));
  // L10-11 total darkness; that counts as a blink
  S(tw(10), dark({ set(lt, u, t) { }, cam: u => ({ p: H(0, 30, 6), l: H(0, 6, 3), fov: 56 }), overlay: all(C.black, C.cpop('TOTAL DARKNESS', 0.45, '#5a5a5a')) }));
  S(tw(11), dark({ set(lt, u, t) { }, cam: u => ({ p: H(0, 30, 6), l: H(0, 6, 3), fov: 56 }), overlay: all(C.black, (ctx, lt, W, H, SC) => { C.cpop('= A BLINK', 0.45, '#ff4d4d')(ctx, lt, W, H, SC); }) }));
  // L12 lights back: every statue standing in the square
  S(tw(12), dark({ set(lt, u, t) { maxStare(t, 'shock'); allStatues(2, t); C.torch(true, H(0, 6, 14), H(0, 6, 0), 220); }, cam: u => ({ p: H(0, 6, mix(30, 18, ease(u))), l: H(0, 6, 0), fov: 52 }), overlay: K.flash(0, 0.2) }));
  // L13 in a circle, around me
  S(tw(13), dark({ set(lt, u, t) { maxStare(t, 'scared'); allStatues(2, t); C.torch(true, H(0, 6, 14), H(0, 6, 0), 220); }, cam: orbit([SQ[0], 3.6, SQ[2] + 6], 12, 7, 0, 1.4, 52), overlay: C.cpop('A CIRCLE') }));
  // L14 closer than ever
  S(tw(14), dark({ set(lt, u, t) { maxStare(t, 'scared'); allStatues(2, t); C.torch(true, H(0, 6, 14), H(0, 6, 0), 220); C.torch(true, wpos(statues[3].head, [0, -1.5, 6]).toArray(), wpos(statues[3].head).toArray(), 25); }, cam: headCam(statues[3], 4.2, 0.2, 0.2, 42), overlay: C.cpop('CLOSER') }));
  // L15 one of them was pointing at me
  S(tw(15), dark({ set(lt, u, t) { maxStare(t, 'scared'); allStatues(2, t, 9); C.torch(true, H(0, 6, 14), H(0, 6, 0), 220); }, cam: () => { const s = statues[9]; const h = wpos(s.armR, [0, -2.1, 0]); return { p: [h.x + 2.2, h.y + 1.2, h.z + 2.6], l: [h.x, h.y, h.z], fov: 42 }; } }));
  // L16 it was smiling
  S(tw(16), dark({ set(lt, u, t) { maxStare(t, 'scared'); allStatues(2, t, 9, lt > 0.6); C.torch(true, H(0, 6, 14), H(0, 6, 0), 220); }, cam: () => { const e = wpos(statues[9].head, [0, 0.6, 0]); const yaw = statues[9].root.rotation.y; return { p: [e.x + Math.sin(yaw) * 3.2, e.y - 0.2, e.z + Math.cos(yaw) * 3.2], l: [e.x, e.y - 0.4, e.z], fov: 40 }; }, overlay: (ctx, lt, W, H, SC) => { if (lt > 0.6) K.flash(0.6, 0.12)(ctx, lt, W, H, SC); } }));
  // L17 the siren sounds again in one minute
  S(tw(17), day({ set(lt, u, t) { allStatues(2, t); sirenOn(t, false); }, cam: u => ({ p: [ST[0] + 3, 3, ST[2] + 6], l: [ST[0], 15, ST[2]], fov: 52 }), overlay: C.countdown(60, 59, true, 1.6) }));
  // L18 CTA — a statue right behind Max, closer each cut
  S(tw(18), day({ set(lt, u, t) { allStatues(2, t); pose(hero, { pos: H(0, 6), rot: 0, face: 'smile' }); K.T(hero, t, 'serious', 'point', 7); const s = statues[3]; pose(s, { pos: H(1.8, 3.2), rot: 0, face: 'serious' }); }, cam: faceCam(hero, 4.6, 0.4, 50, 0.4), overlay: K.follow(0.1) }));
  S(tw(18, 3), day({ set(lt, u, t) { allStatues(2, t); pose(hero, { pos: H(0, 6), rot: 0, face: 'smile' }); K.T(hero, t, 'scared', 'idle', 7); const s = statues[3]; pose(s, { pos: H(1.2, 4.6), rot: 0, face: 'grin' }); }, cam: faceCam(hero, 4.2, 0.4, 48, 0.3), overlay: (ctx, lt, W, H, SC) => { if (lt > 0.9) C.black(ctx, lt, W, H); } }));

  const out = K.finalize(['siren', 'nobody', 'blink', 'second', 'statues', 'move', 'forty', 'who', 'noon', 'screams', 'stares', 'eyes', 'wide', 'tears', 'moves', 'gary', 'drops', 'fly', 'nose', 'didn\'t', 'power', 'darkness', 'counts', 'lights', 'every', 'statue', 'circle', 'me', 'closer', 'pointing', 'smiling', 'minute', 'follow', 'don\'t'], () => { C.reset(); sirenOn(0, false); fly.visible = false; });
  C.applyTV('rgba(225,225,225,1)', 'CH 07');
  return out;
}
