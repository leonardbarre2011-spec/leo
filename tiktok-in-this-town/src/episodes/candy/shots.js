// Episode (short): "the clouds are made of cotton candy" — Gary eats a gray one: chocolate milk rain. v2.
import { lib } from '../common.js';
import { kit } from '../kit.js';
export const style = 'v2';

export default function (A) {
  const { THREE, S, tw, pose, mix, ease, easeOut, clamp, rand, hero, gary, crowd, mesh, M, scene, prop, PRESETS, V2 } = A;
  const L = lib(A); const K = kit(A, L);
  const { cam, wpos, faceCam, headCam, orbit, pop } = K;
  PRESETS.sweet = { top: '#5ab8ff', bot: '#ffd6f0', sun: '#fff4e8', sunI: 2.8, hs: '#e8f4ff', hg: '#9ad07a', hI: 1.3, fog: '#f0e0ff', elev: 1.0, az: 0.5, night: false, exp: 1.1 };
  const SQ = [0, 0, -40];
  const H = (x, z, y = 0.1) => [SQ[0] + x, y, SQ[2] + z];

  // ================================================================= candy clouds
  const mkCloud = (col, emi, seed, n = 9) => { const g = new THREE.Group(); scene.add(g); const m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, emissive: emi, emissiveIntensity: 0.35 }); const r = rand(seed); g.puffs = []; for (let i = 0; i < n; i++) g.puffs.push(mesh(new THREE.SphereGeometry(1.6 + r() * 1.1, 14, 10), m, (i - n / 2) * 1.3 + (r() - 0.5), (r() - 0.5) * 1.2 + (i % 2) * 0.6, (r() - 0.5) * 2.2, g)); return g; };
  const CL = [
    { col: '#ffb3d9', emi: '#ff70a6', p: H(-8, 4, 15) }, { col: '#a8d8ff', emi: '#4aa3ff', p: H(8, 8, 16) }, { col: '#ffb3d9', emi: '#ff70a6', p: H(10, -10, 18) },
    { col: '#a8d8ff', emi: '#4aa3ff', p: H(-12, -12, 19) }, { col: '#e0c8ff', emi: '#c77dff', p: H(0, -24, 20) },
  ].map((c, i) => { const g = mkCloud(c.col, c.emi, i + 3); g.position.set(...c.p); g.home = c.p; return g; });
  const gray = mkCloud('#8a8f9a', '#3a3f4a', 99, 11); const GP = H(2, 14, 15); gray.position.set(...GP); gray.home = GP;
  const drift = (t) => [...CL, gray].forEach((g, i) => { g.position.set(g.home[0] + Math.sin(t * 0.4 + i) * 0.8, g.home[1] + Math.sin(t * 0.9 + i) * 0.3, g.home[2]); g.puffs.forEach(p => (p.visible = true)); });
  // chocolate milk rain (only on Gary)
  const choco = (() => { const n = 70; const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 5), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.2, emissive: '#3a1a0a', emissiveIntensity: 0.2 }), n); im.frustumCulled = false; prop(im); scene.add(im); const r = rand(7); const d = Array.from({ length: n }, () => [(r() - 0.5) * 5, (r() - 0.5) * 3, r()]); const m4 = new THREE.Matrix4(); im.update = (t, o, h) => { im.visible = true; d.forEach(([x, z, ph], i) => { const k = (t * 10 / h + ph) % 1; m4.makeTranslation(o[0] + x, o[1] - k * h, o[2] + z); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; }; return im; })();
  const puddle = prop(mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.1 }), 0, 0, 0)); puddle.rotation.x = -Math.PI / 2; scene.add(puddle);
  const crumbs = L.burst(30, '#ffb3d9', 0.25, 5, 4, 10, 0.7);
  const crumbsB = L.burst(30, '#a8d8ff', 0.25, 5, 4, 10, 0.7);
  const crumbsG = L.burst(30, '#8a8f9a', 0.25, 5, 4, 10, 0.7);
  // jump-and-bite: character c jumps from ground under cloud g, bites puff idx at peak
  const jumpBite = (c, g, idx, lt, t0 = 0.1, dur = 1.0, face = 'grin', burst = crumbs) => { const k = clamp((lt - t0) / dur); const tgt = g.puffs[idx].getWorldPosition(new THREE.Vector3()); const top = tgt.y - 6.6; const y = 0.1 + Math.sin(k * Math.PI) * top; pose(c, { pos: [tgt.x, y, tgt.z + 1.8], rot: Math.PI, face: k > 0.45 && k < 0.6 ? 'open' : face }); c.armL.rotation.z = -2.6 * Math.sin(k * Math.PI); c.armR.rotation.z = 2.6 * Math.sin(k * Math.PI); if (k > 0.5) { g.puffs[idx].visible = false; burst.update((k - 0.5) * dur, tgt.toArray()); } };
  const kids = crowd.slice(0, 6);
  const play = (t) => kids.forEach((c, i) => { const g = CL[i % 5]; const ph = (t * 0.7 + i * 0.37) % 1.6; const k = clamp(ph); const tgt = g.home; pose(c, { pos: [tgt[0] + (i % 2 ? 2.5 : -2.5), 0.1 + Math.sin(k * Math.PI) * (tgt[1] - 7.5), tgt[2] + 2.5], rot: Math.PI + (i % 2 ? 0.3 : -0.3), face: 'grin' }); c.armL.rotation.z = -2.4 * Math.sin(k * Math.PI); c.armR.rotation.z = 2.4 * Math.sin(k * Math.PI); });
  const HERO = H(6, 22);

  const st = (o) => ({ light: 'sweet', center: SQ, span: 40, fog: [90, 600], set() {}, ...o });
  // L0
  S(0, st({ set(lt, u, t) { drift(t); pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 1); }, cam: faceCam(hero, 5, 0.4, 52, 0.8) }));
  S(tw(0, 5), st({ set(lt, u, t) { drift(t); }, cam: u => ({ p: H(0, 34, 3), l: H(0, 0, mix(10, 18, ease(u))), fov: 62 }), overlay: pop('COTTON CANDY', 0.5, 0.78, -0.06, 0.85, '#ff70a6') }));
  // L1 jump and bite
  S(tw(1), st({ set(lt, u, t) { drift(t); play(t); }, cam: u => ({ p: H(mix(-6, 4, u), 30, 8), l: H(0, 4, 9), fov: 58 }), overlay: pop('HUNGRY?', 0.5, 0.2, -0.06, 0.9, '#ffffff') }));
  S(tw(1, 5), st({ set(lt, u, t) { drift(t); jumpBite(hero, CL[0], 4, lt, 0.05, 0.9); }, cam: () => { const g = CL[0].home; return { p: [g[0] + 4, g[1] - 4, g[2] + 14], l: [g[0], g[1] - 4, g[2]], fov: 54 }; }, overlay: (ctx, lt, W, H, SC) => pop('CHOMP', 0.5, 0.2, -0.08, 1.1, '#ffd23f')(ctx, lt - 0.5, W, H, SC) }));
  // L2 strawberry / blueberry
  S(tw(2), st({ set(lt, u, t) { drift(t); const c = kids[0]; jumpBite(c, CL[0], 2, lt, 0, 0.9); }, cam: () => { const g = CL[0].home; return { p: [g[0] - 3, g[1] - 1, g[2] + 9], l: [g[0] - 1, g[1] - 1.5, g[2]], fov: 52 }; }, overlay: pop('STRAWBERRY', 0.5, 0.2, -0.06, 0.9, '#ff70a6') }));
  S(tw(2, 5), st({ set(lt, u, t) { drift(t); const c = kids[1]; jumpBite(c, CL[1], 5, lt, 0, 0.9, 'grin', crumbsB); }, cam: () => { const g = CL[1].home; return { p: [g[0] + 3, g[1] - 1, g[2] + 9], l: [g[0] + 1, g[1] - 1.5, g[2]], fov: 52 }; }, overlay: pop('BLUEBERRY', 0.5, 0.2, 0.06, 0.9, '#4aa3ff') }));
  // L3 never the gray ones
  S(tw(3), st({ set(lt, u, t) { drift(t); }, cam: u => ({ p: [GP[0] + 2, GP[1] - 8, GP[2] + mix(18, 12, ease(u))], l: GP, fov: 50 }), overlay: K.all(K.vignette('rgba(40,40,60,0.55)'), pop('NEVER!', 0.5, 0.2, -0.06, 1.1, '#ff4d6d')) }));
  // L4 Gary ate a gray one
  S(tw(4), st({ set(lt, u, t) { drift(t); jumpBite(gary, gray, 6, lt, 0.05, 0.9, 'grin', crumbsG); }, cam: () => ({ p: [GP[0] + 5, GP[1] - 5, GP[2] + 14], l: [GP[0], GP[1] - 4, GP[2]], fov: 54 }), overlay: (ctx, lt, W, H, SC) => pop('GULP', 0.5, 0.2, 0.06, 1.1, '#9aa0aa')(ctx, lt - 0.5, W, H, SC) }));
  // L5 chocolate milk rain, only on Gary
  const soaked = (t, face = 'shock') => { pose(gary, { pos: [GP[0], 0.1, GP[2] + 1], rot: 0, face }); const p = gray.position; gray.puffs[6].visible = false; choco.update(t, [GP[0], p.y - 1, GP[2] + 1], p.y - 1); puddle.visible = true; puddle.position.set(GP[0], 0.13, GP[2] + 1); puddle.scale.setScalar(2.6); };
  S(tw(5), st({ set(lt, u, t) { drift(t); soaked(t, 'shock'); }, cam: headCam(gary, 6, 0.8, 1.6, 50), overlay: pop('CHOCOLATE MILK', 0.5, 0.2, -0.06, 0.8, '#a0602a') }));
  S(tw(5, 4), st({ set(lt, u, t) { drift(t); soaked(t, 'tired'); kids.forEach((c, i) => { pose(c, { pos: H(-12 + i * 4.5, 22 + (i % 2) * 2), rot: Math.PI - (i - 2.5) * 0.15, face: 'grin' }); }); }, cam: u => ({ p: H(0, 40, 8), l: H(0, 16, 6), fov: 58 }), overlay: pop('ONLY GARY', 0.5, 0.2, 0.06, 0.95, '#ffffff') }));
  // L6 he looks happy
  S(tw(6), st({ set(lt, u, t) { drift(t); soaked(t, 'grin'); V2.talker(gary, t, 0.2 + Math.abs(Math.sin(t * 8)) * 0.4, 'happy', 'both', 3); gary.head.rotation.x = -0.35; }, cam: headCam(gary, 4.6, -0.6, 0.6, 46), overlay: pop('YUM', 0.5, 0.2, -0.06, 1.1, '#ffd23f') }));
  // L7 CTA
  S(tw(7), st({ set(lt, u, t) { drift(t); play(t); pose(hero, { pos: HERO, rot: 0.2, face: 'smile' }); K.T(hero, t, 'happy', 'point', 6); }, cam: u => { const e = wpos(hero.head, [0, 0, 0]); return { p: [e.x + 3, e.y - 1.2, e.z + 8 - u], l: [e.x, e.y + 1.5, e.z], fov: 54 }; }, overlay: K.follow(0.05) }));

  return K.finalize(['cotton', 'candy', 'jump', 'bite', 'strawberry', 'blueberry', 'never', 'gray', 'gary', 'chocolate', 'milk', 'only', 'happy', 'follow'], () => { [gary, hero, ...kids].forEach(c => { c.root.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }); });
}
