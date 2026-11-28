// Style test for the v2 look (not an episode).
import { lib } from '../common.js';
export const style = 'v2';
export default function (A) {
  const { THREE, S, pose, mix3, ease, hero, grandma, oldMan, mayor, gary, crowd, PRESETS, scene } = A;
  const L = lib(A);
  PRESETS.cozy = { top: '#f3ead8', bot: '#f3ead8', sun: '#ffe6c4', sunI: 1.4, hs: '#fff3e0', hg: '#d9b98c', hI: 1.9, fog: '#f3e3c4', elev: 1.2, az: 0.6, night: false, exp: 1.18 };
  const I = [600, 0, -600]; L.interior(I[0], I[2], 26, 22, 8);
  const headCam = (c, dist, dx = 0, dy = 0, fov = 44) => () => { const e = new THREE.Vector3(); c.head.updateWorldMatrix(true, true); c.head.localToWorld(e.set(0, 0.66, 0)); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(c.root.quaternion); const r = new THREE.Vector3(1, 0, 0).applyQuaternion(c.root.quaternion); return { p: [e.x + f.x * dist + r.x * dx, e.y + dy, e.z + f.z * dist + r.z * dx], l: [e.x, e.y - 0.6, e.z], fov }; };
  const ppl = (t) => { crowd.forEach((c, i) => pose(c, { pos: [I[0] - 9 + (i % 4) * 5, 0, I[2] - 6 - Math.floor(i / 4) * 3], rot: (i % 3 - 1) * 0.3, face: ['grin', 'smile', 'open'][i % 3] })); pose(grandma, { pos: [I[0] - 4, 0, I[2] + 2], rot: 0.3, face: 'smile' }); pose(oldMan, { pos: [I[0] + 4.5, 0, I[2] + 2], rot: -0.3, face: 'smile' }); pose(gary, { pos: [I[0] + 8, 0, I[2] - 1], rot: -0.4, face: 'grin' }); pose(mayor, { pos: [I[0] - 8, 0, I[2] - 1], rot: 0.4, face: 'smile' }); };
  const sh = { light: 'cozy', room: true, center: I, span: 30 };
  S(0, { ...sh, set(lt, u, t) { ppl(t); pose(hero, { pos: [I[0], 0, I[2] + 5], rot: 0, face: 'grin', wave: true, t: 0.3 }); }, cam: headCam(hero, 5.2, 0.8, 0.2, 50) });
  S(1, { ...sh, set(lt, u, t) { ppl(t); pose(hero, { pos: [I[0], 0, I[2] + 5], rot: 0, face: 'shock' }); }, cam: headCam(hero, 3.6, 0, -0.1, 44) });
  S(2, { ...sh, set(lt, u, t) { ppl(t); pose(hero, { pos: [I[0], 0, I[2] + 5], rot: 0, face: 'smile' }); }, cam: () => ({ p: [I[0] + 2, 5, I[2] + 14], l: [I[0], 4, I[2]], fov: 66 }) });
  S(3, { ...sh, set(lt, u, t) { ppl(t); }, cam: headCam(grandma, 4.6, 0.6, 0.2, 46) });
  S(4, { ...sh, set(lt, u, t) { ppl(t); oldMan.setFace('tired'); }, cam: headCam(oldMan, 4.6, -0.6, 0.2, 46) });
  return { emph: ['style', 'test'] };
}
