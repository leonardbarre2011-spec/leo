// Episode (short): "laugh too hard and you float" — Gary laughs at his own joke and floats over the clouds. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, easeOut, clamp, rand, hero, gary, grandma, crowd, mesh, M, scene, prop, PRESETS, V2 } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.giggle = { top: '#4aa8ff', bot: '#e6f4ff', sun: '#fff4e8', sunI: 2.8, hs: '#e8f4ff', hg: '#8fcf6a', hI: 1.3, fog: '#dcefff', elev: 1.0, az: 0.5, night: false, exp: 1.08 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];
  const rope = L.rope(); rope.scale.x = rope.scale.z = 2.5;
  const coil = prop(mesh(new THREE.TorusGeometry(0.9, 0.18, 8, 20), M('#c9a36b'), 0, 0, 0)); scene.add(coil);
  // laughing: shake + arms on belly
  const laugh = (c, t, k = 1, i = 0) => { V2.talker(c, t, 0.4 + Math.abs(Math.sin(t * 14 + i)) * 0.6 * k, 'happy', 'idle', i); c.setFace && c.setFace('grin'); c.body.rotation.x = -0.15 * k + Math.sin(t * 22 + i) * 0.06 * k; c.armL.rotation.x = -0.8; c.armR.rotation.x = -0.8; c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.head.rotation.x = -0.25 * k; };
  const kids = crowd.slice(0, 6);
  const spot = (i) => H(-10 + i * 4, 6 + (i % 2) * 3);
  const HERO = H(6, 22);
  const haha = (x, y, rot, s, col, d = 0) => (ctx, lt, W, H, SC) => pop('HA HA', x, y, rot, s, col)(ctx, lt - d, W, H, SC);

  const st = (o) => ({ light: 'giggle', center: SQ, span: 40, fog: [90, 900], set() {}, ...o });
  // L0
  S(0, st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'explain', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 5), st({ set(lt, u, t) { const c = kids[0]; pose(c, { pos: H(0, 10, 0.1 + ease(clamp(lt / 1.4)) * 3), rot: 0, face: 'grin' }); laugh(c, t); }, cam: u => ({ p: H(1, 22, 4), l: H(0, 10, mix(4, 6, u)), fov: 50 }), overlay: K.all(haha(0.3, 0.25, -0.15, 0.8, '#ffd23f'), haha(0.7, 0.32, 0.15, 0.7, '#ff70a6', 0.4)) }));
  // L1 small giggle -> little hop
  S(tw(1), st({ set(lt, u, t) { const c = kids[1]; pose(c, { pos: H(-3, 12, 0.1 + Math.abs(Math.sin(lt * 5)) * 1.2), rot: 0.2, face: 'grin' }); laugh(c, t, 0.5, 1); }, cam: () => ({ p: H(-1, 22, 3.5), l: H(-3, 12, 3.5), fov: 48 }), overlay: K.all(pop('hehe', 0.5, 0.2, -0.06, 0.8, '#ffffff'), (ctx, lt, W, H, SC) => pop('HOP', 0.5, 0.3, 0.08, 0.9, '#7dff7a')(ctx, lt - 0.6, W, H, SC)) }));
  // L2 big laugh -> balloon
  S(tw(2), st({ set(lt, u, t) { const c = kids[2]; const y = 0.1 + easeOut(clamp((lt - 0.2) / 1.6)) * 22; pose(c, { pos: H(4, 10, y), rot: 0, face: 'grin' }); laugh(c, t, 1, 2); c.legL.rotation.x = 0.3; c.legR.rotation.x = -0.2; }, cam: u => ({ p: H(6, 26, 3), l: [4, mix(4, 22, clamp((u - 0.1) * 1.3)), -30], fov: 56 }), overlay: K.all(haha(0.5, 0.2, -0.06, 1.1, '#ff4d6d'), (ctx, lt, W, H, SC) => pop('BALLOON', 0.5, 0.82, 0.06, 0.9, '#ffffff')(ctx, lt - 0.9, W, H, SC)) }));
  // L3 grandma's rope
  const nan = H(-6, 14);
  S(tw(3), st({ set(lt, u, t) { pose(grandma, { pos: nan, rot: 0.3, face: 'smug' }); V2.talker(grandma, t, 0, 'smug', 'idle', 4); coil.visible = true; coil.position.copy(wpos(grandma.body, [1.3, 4.2, 0.3])); coil.rotation.set(0.2, 0.3, 0.9); }, cam: headCam(grandma, 6, 1, 0.2, 48), overlay: pop('ALWAYS READY', 0.5, 0.2, -0.06, 0.8, '#c9a36b') }));
  S(tw(3, 4), st({ set(lt, u, t) { pose(grandma, { pos: nan, rot: 0.6, face: 'grin' }); grandma.armR.rotation.x = -2.4; const c = kids[2]; const y = mix(16, 6, ease(clamp((lt - 0.3) / 1.0))); pose(c, { pos: [nan[0] + 5, y, nan[2] - 2], rot: 0, face: 'grin' }); laugh(c, t, 1, 2); L.stretch(rope, wpos(grandma.armR, [0, -2.1, 0]).toArray(), wpos(c.body, [0, 2.5, 0]).toArray()); }, cam: () => ({ p: [nan[0] + 4, 7, nan[2] + 16], l: [nan[0] + 2.5, 7, nan[2]], fov: 56 }), overlay: pop('GOTCHA', 0.5, 0.2, 0.06, 1.0, '#ffd23f') }));
  // L4 Gary told a joke
  const audience = (t, face = 'smile') => kids.forEach((c, i) => { pose(c, { pos: spot(i), rot: Math.PI + (i - 2.5) * 0.12, face }); });
  S(tw(4), st({ set(lt, u, t) { audience(t); pose(grandma, { pos: H(6, 10), rot: Math.PI - 0.3, face: 'smile' }); pose(gary, { pos: H(0, -2), rot: 0, face: 'grin' }); V2.talker(gary, t, K.chat(t, 2) * 1.2, 'happy', 'both', 3); }, cam: u => ({ p: H(mix(-6, -3, u), -10, 6), l: H(0, 4, 4), fov: 56 }), overlay: pop('JOKE TIME', 0.5, 0.2, -0.06, 0.9, '#ffd23f') }));
  // L5 not funny, at all
  S(tw(5), st({ set(lt, u, t) { audience(t, 'tired'); pose(grandma, { pos: H(6, 10), rot: Math.PI - 0.3, face: 'tired' }); }, cam: u => ({ p: H(0, -6, 5), l: H(0, 7, 4), fov: 54 }), overlay: pop('...', 0.5, 0.2, 0, 1.4, '#ffffff') }));
  S(tw(5, 4), st({ set(lt, u, t) { audience(t, 'tired'); pose(grandma, { pos: H(6, 10), rot: Math.PI - 0.3, face: 'tired' }); V2.talker(grandma, t, 0, 'serious', 'idle', 4); }, cam: () => { const e = wpos(grandma.head, [0, 0, 0]); const yaw = grandma.root.rotation.y; return { p: [e.x + Math.sin(yaw) * 4.6, e.y - 0.3, e.z + Math.cos(yaw) * 4.6], l: [e.x, e.y - 0.4, e.z], fov: 46 }; }, overlay: pop('AT ALL', 0.5, 0.2, 0.06, 1.0, '#9aa0aa') }));
  // L6 Gary laughs at his own joke -> floats over the clouds
  S(tw(6), st({ set(lt, u, t) { pose(gary, { pos: H(0, -2), rot: 0, face: 'grin' }); laugh(gary, t, 1, 3); }, cam: headCam(gary, 4.6, 0.5, 0.3, 46), overlay: K.all(haha(0.3, 0.22, -0.15, 0.9, '#ffd23f'), haha(0.7, 0.3, 0.15, 0.9, '#ff70a6', 0.3), haha(0.45, 0.38, -0.05, 0.8, '#7dff7a', 0.6)) }));
  S(tw(6, 4), st({ set(lt, u, t) { audience(t, 'shock'); const y = 0.1 + easeOut(clamp(lt / 1.6)) * 18; pose(gary, { pos: H(0, -2, y), rot: 0, face: 'grin' }); laugh(gary, t, 1, 3); }, cam: u => ({ p: H(0, 24, 4), l: H(0, -2, mix(5, 18, ease(u))), fov: 58 }), overlay: pop('UH OH', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(6, 10), st({ set(lt, u, t) { const y = mix(40, 115, ease(clamp(lt / 1.4))); pose(gary, { pos: [0, y, -80], rot: 0, face: 'grin' }); laugh(gary, t, 1, 3); }, cam: u => ({ p: [10, mix(60, 120, ease(u)) - 6, -40], l: [0, mix(45, 116, ease(u)), -80], fov: 52 }), overlay: pop('OVER THE CLOUDS', 0.5, 0.2, 0.06, 0.8, '#ffffff') }));
  // L7 still up there, still laughing
  S(tw(7), st({ set(lt, u, t) { pose(gary, { pos: [0, 160 + Math.sin(t) * 0.5, -80], rot: 0.4, face: 'grin' }); laugh(gary, t, 1, 3); gary.root.rotation.z = Math.sin(t * 1.2) * 0.3; }, cam: u => ({ p: [mix(30, 22, u), 166, -50], l: [0, 160, -80], fov: 52 }), overlay: K.all(haha(0.5, 0.2, -0.08, 0.9, '#ffd23f'), (ctx, lt, W, H, SC) => pop('STILL LAUGHING', 0.5, 0.8, 0.06, 0.75, '#ffffff')(ctx, lt - 0.8, W, H, SC)), fog: [200, 2000] }));
  // L8 CTA
  S(tw(8), st({ set(lt, u, t) { pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 6); hero.root.position.y += easeOut(clamp((lt - 1.4) / 1.0)) * 1.5; }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 1.5, e.z], fov: 54 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['laugh', 'float', 'giggle', 'hop', 'balloon', 'grandma', 'rope', 'gary', 'joke', 'funny', 'all', 'clouds', 'still', 'laughing', 'follow'], () => { [gary, hero, grandma, ...kids].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); c.body.rotation.x = 0; }); });
}
