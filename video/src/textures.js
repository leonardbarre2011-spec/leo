import * as THREE from 'three';

// Deterministic PRNG so every render is identical.
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, repeat = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function speckle(ctx, w, h, n, colors, rmin, rmax, r) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    ctx.globalAlpha = 0.25 + r() * 0.5;
    const rr = rmin + r() * (rmax - rmin);
    ctx.beginPath();
    ctx.ellipse(r() * w, r() * h, rr, rr * (0.5 + r() * 0.8), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function grassGroundTex() {
  const r = rng(11);
  const [c, x] = canvas(512);
  x.fillStyle = '#5d9a2c'; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 2500, ['#4b8424', '#6fae35', '#7cbb3c', '#3f7420', '#86c446'], 3, 18, r);
  speckle(x, 512, 512, 600, ['#7a6a43', '#6b5a38'], 1, 4, r);
  return tex(c, [260, 260]);
}

export function dirtTex() {
  const r = rng(12);
  const [c, x] = canvas(512);
  x.fillStyle = '#7d6a4d'; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 3000, ['#6b5a40', '#8e7a5a', '#5e4f38', '#9a8866', '#74644a'], 1, 7, r);
  speckle(x, 512, 512, 400, ['#4f7d2a', '#5f9330'], 1, 4, r);
  return tex(c, [2, 60]);
}

export function cobbleTex() {
  const r = rng(13);
  const S = 1024;
  const [c, x] = canvas(S);
  x.fillStyle = '#857d71'; x.fillRect(0, 0, S, S);
  const cell = 92;
  const n = Math.ceil(S / cell) + 1;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const cx = i * cell + (j % 2) * cell / 2 + (r() - 0.5) * 18;
      const cy = j * cell + (r() - 0.5) * 18;
      const w = cell * (0.42 + r() * 0.08), h = cell * (0.40 + r() * 0.09);
      const v = 150 + r() * 45;
      const warm = r() * 14;
      const pts = [];
      const k = 7 + Math.floor(r() * 3);
      for (let q = 0; q < k; q++) {
        const a = (q / k) * Math.PI * 2 + r() * 0.3;
        const rr = 0.82 + r() * 0.22;
        pts.push([Math.cos(a) * w * rr, Math.sin(a) * h * rr]);
      }
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
        const ox = cx + dx, oy = cy + dy;
        if (ox < -cell || ox > S + cell || oy < -cell || oy > S + cell) continue;
        const g = x.createLinearGradient(ox - w, oy - h, ox + w, oy + h);
        g.addColorStop(0, `rgb(${v + 14 + warm},${v + 10 + warm * 0.7},${v + 2})`);
        g.addColorStop(1, `rgb(${v - 22 + warm},${v - 24 + warm * 0.6},${v - 30})`);
        x.fillStyle = g;
        x.beginPath();
        pts.forEach(([px, py], q) => {
          const [nx, ny] = pts[(q + 1) % pts.length];
          const mx = ox + (px + nx) / 2, my = oy + (py + ny) / 2;
          if (q === 0) x.moveTo(mx, my); else x.quadraticCurveTo(ox + px, oy + py, mx, my);
        });
        x.closePath(); x.fill();
        x.strokeStyle = 'rgba(60,52,44,0.3)'; x.lineWidth = 2; x.stroke();
      }
    }
  }
  speckle(x, S, S, 7000, ['#00000026', '#ffffff1c', '#5b4a3a22'], 0.8, 3, r);
  return tex(c, [6, 6]);
}

export function stoneWallTex(seed = 14, base = [150, 146, 138]) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  x.fillStyle = '#3d3832'; x.fillRect(0, 0, 512, 512);
  const rows = 8, rh = 512 / rows;
  for (let j = 0; j < rows; j++) {
    let px = (j % 2) * 30 - 30;
    while (px < 512) {
      const w = 50 + r() * 50;
      const v = (r() - 0.5) * 40;
      const g = x.createLinearGradient(0, j * rh, 0, (j + 1) * rh);
      g.addColorStop(0, `rgb(${base[0] + v + 25},${base[1] + v + 25},${base[2] + v + 22})`);
      g.addColorStop(1, `rgb(${base[0] + v - 30},${base[1] + v - 30},${base[2] + v - 28})`);
      x.fillStyle = g;
      const rr = 7;
      x.beginPath();
      x.roundRect(px + 3, j * rh + 3, w - 6, rh - 6, rr);
      x.fill();
      px += w;
    }
  }
  speckle(x, 512, 512, 2500, ['#00000030', '#ffffff20', '#5a6b3a40'], 1, 4, r);
  return tex(c, [6, 1]);
}

export function graniteTex(lines, w = 512, h = 1024) {
  const r = rng(21);
  const [c, x] = canvas(w, h);
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#8d8f92'); g.addColorStop(1, '#6e7073');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  speckle(x, w, h, 9000, ['#5a5c60', '#a4a6a9', '#4a4c50', '#b8b9bb', '#7d7f83'], 0.6, 2.6, r);
  // weathering streaks
  for (let i = 0; i < 40; i++) {
    x.strokeStyle = `rgba(40,40,40,${0.05 + r() * 0.08})`;
    x.lineWidth = 2 + r() * 8;
    const sx = r() * w;
    x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + (r() - 0.5) * 40, h * (0.2 + r() * 0.8)); x.stroke();
  }
  if (lines) {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const n = lines.length;
    const lh = h * 0.13;
    const y0 = h * 0.47 - (n - 1) * lh / 2;
    lines.forEach((ln, i) => {
      let size = h * 0.118;
      x.font = `${size}px "Liberation Serif", serif`;
      while (x.measureText(ln).width > w * 0.86) { size *= 0.95; x.font = `${size}px "Liberation Serif", serif`; }
      const y = y0 + i * lh;
      // carved: light rim at bottom-right, dark interior
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillText(ln, w / 2 + 2, y + 3);
      x.fillStyle = '#1d1d1f'; x.fillText(ln, w / 2, y);
      x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillText(ln, w / 2 - 1.5, y - 1.5);
    });
  }
  return tex(c);
}

export function woodTex(seed = 15, base = [128, 84, 48], planks = 4, vertical = true) {
  const r = rng(seed);
  const [c, x] = canvas(512);
  const pw = 512 / planks;
  for (let i = 0; i < planks; i++) {
    const v = (r() - 0.5) * 30;
    x.fillStyle = `rgb(${base[0] + v},${base[1] + v * 0.8},${base[2] + v * 0.6})`;
    if (vertical) x.fillRect(i * pw, 0, pw, 512); else x.fillRect(0, i * pw, 512, pw);
    for (let k = 0; k < 26; k++) {
      x.strokeStyle = `rgba(${40 + r() * 30},${25 + r() * 20},10,${0.12 + r() * 0.2})`;
      x.lineWidth = 1 + r() * 2.5;
      x.beginPath();
      const o = i * pw + r() * pw;
      if (vertical) { x.moveTo(o, 0); x.bezierCurveTo(o + (r() - .5) * 12, 170, o + (r() - .5) * 12, 340, o + (r() - .5) * 8, 512); }
      else { x.moveTo(0, o); x.bezierCurveTo(170, o + (r() - .5) * 12, 340, o + (r() - .5) * 12, 512, o + (r() - .5) * 8); }
      x.stroke();
    }
    x.fillStyle = 'rgba(30,18,8,0.65)';
    if (vertical) x.fillRect(i * pw, 0, 3, 512); else x.fillRect(0, i * pw, 512, 3);
  }
  return tex(c);
}

export function ropeTex() {
  const [c, x] = canvas(256, 256);
  x.fillStyle = '#c9ad78'; x.fillRect(0, 0, 256, 256);
  // three strands twisting: diagonal bands with shading
  const strands = 3;
  for (let s = 0; s < strands * 2; s++) {
    for (let k = 0; k < 256; k++) {
      const off = (s / strands) * 256;
      const t = (k / 256);
      const g = x.createLinearGradient(0, 0, 256 / strands, 0);
    }
  }
  const img = x.getImageData(0, 0, 256, 256);
  const r = rng(17);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    // u (i) along rope, v (j) around
    const phase = ((i / 256) * 3 + (j / 256) * 3) % 1; // diagonal strand
    const shade = Math.sin(phase * Math.PI); // 0 at seams, 1 at strand center
    const fib = Math.sin((i * 0.9 - j * 0.45) * 0.9) * 0.06;
    const k = 0.42 + 0.62 * Math.pow(shade, 0.55) + fib + (r() - 0.5) * 0.08;
    const p = (j * 256 + i) * 4;
    img.data[p] = Math.min(255, 214 * k);
    img.data[p + 1] = Math.min(255, 183 * k);
    img.data[p + 2] = Math.min(255, 122 * k);
    img.data[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

export function facadeTex(wall, seed, floors = 2, cols = 3, door = true) {
  const r = rng(seed);
  const [c, x] = canvas(512, 512);
  x.fillStyle = wall; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 900, ['#00000010', '#ffffff14'], 2, 10, r);
  // horizontal siding lines
  x.strokeStyle = 'rgba(0,0,0,0.07)'; x.lineWidth = 2;
  for (let y = 0; y < 512; y += 14) { x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); }
  const fh = 512 / floors;
  for (let f = 0; f < floors; f++) {
    for (let k = 0; k < cols; k++) {
      const isDoor = door && f === floors - 1 && k === Math.floor(cols / 2);
      const ww = 512 / cols * 0.46, wh = isDoor ? fh * 0.68 : fh * 0.5;
      const cx = (k + 0.5) * 512 / cols, cy = isDoor ? (f + 1) * fh - wh / 2 : f * fh + fh * 0.48;
      x.fillStyle = 'rgba(0,0,0,0.2)';
      x.fillRect(cx - ww / 2 + 5, cy - wh / 2 + 6, ww, wh);
      x.fillStyle = '#f4f1ea';
      x.fillRect(cx - ww / 2 - 7, cy - wh / 2 - 7, ww + 14, wh + 14);
      if (isDoor) {
        x.fillStyle = ['#2f5d8a', '#7a2f2f', '#2f6a45'][Math.floor(r() * 3)];
        x.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
        x.fillStyle = '#d9b04a'; x.beginPath(); x.arc(cx + ww * 0.3, cy, 5, 0, 7); x.fill();
      } else {
        const g = x.createLinearGradient(cx - ww / 2, cy - wh / 2, cx + ww / 2, cy + wh / 2);
        g.addColorStop(0, '#9cc4e4'); g.addColorStop(0.45, '#3d6489'); g.addColorStop(1, '#1d3550');
        x.fillStyle = g; x.fillRect(cx - ww / 2, cy - wh / 2, ww, wh);
        x.fillStyle = '#f4f1ea';
        x.fillRect(cx - 3, cy - wh / 2, 6, wh); x.fillRect(cx - ww / 2, cy - 3, ww, 6);
        x.fillStyle = 'rgba(255,255,255,0.28)';
        x.beginPath(); x.moveTo(cx - ww / 2, cy + wh * 0.1); x.lineTo(cx - ww * 0.1, cy - wh / 2); x.lineTo(cx + ww * 0.05, cy - wh / 2); x.lineTo(cx - ww / 2, cy + wh * 0.3); x.fill();
        // sill
        x.fillStyle = '#e5e0d6'; x.fillRect(cx - ww / 2 - 12, cy + wh / 2 + 6, ww + 24, 9);
      }
    }
  }
  return tex(c);
}

export function roofTex(color, seed = 31) {
  const r = rng(seed);
  const [c, x] = canvas(256);
  x.fillStyle = color; x.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, y + 13, 256, 3);
    for (let i = (y / 16 % 2) * 12; i < 256; i += 24) {
      x.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * 0.12})`;
      x.fillRect(i, y, 22, 13);
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(i + 22, y, 2, 13);
    }
  }
  return tex(c, [3, 3]);
}

export function faceTex(kind = 'smile') {
  const [c, x] = canvas(256);
  x.clearRect(0, 0, 256, 256);
  if (kind === 'look' || kind === 'scared') {
    for (const ex of [88, 168]) {
      x.fillStyle = '#f4f1ea'; x.beginPath(); x.ellipse(ex, 108, 20, 24, 0, 0, 7); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.ellipse(ex + (kind === 'look' ? 9 : 0), 110, 10, kind === 'scared' ? 9 : 13, 0, 0, 7); x.fill();
    }
    x.strokeStyle = '#111'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(64, 72); x.lineTo(106, 80); x.moveTo(192, 72); x.lineTo(150, 80); x.stroke();
    x.lineWidth = 8; x.beginPath();
    if (kind === 'scared') { x.fillStyle = '#3a0c0c'; x.ellipse(128, 178, 14, 18, 0, 0, 7); x.fill(); }
    else { x.moveTo(106, 176); x.quadraticCurveTo(128, 168, 150, 178); x.stroke(); }
    const tt = tex(c); tt.wrapS = tt.wrapT = THREE.ClampToEdgeWrapping; return tt;
  }
  if (kind === 'creepy') {
    x.fillStyle = '#050505';
    x.beginPath(); x.ellipse(90, 92, 15, 15, 0, 0, 7); x.ellipse(166, 92, 15, 15, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(93, 88, 3, 0, 7); x.arc(169, 88, 3, 0, 7); x.fill();
    // huge smile with teeth
    x.fillStyle = '#1a0606';
    x.beginPath(); x.moveTo(30, 140); x.quadraticCurveTo(128, 250, 226, 140); x.quadraticCurveTo(128, 192, 30, 140); x.fill();
    x.fillStyle = '#e9e2cf';
    for (let i = 0; i < 13; i++) {
      const tx = 44 + i * 13.5, ty = 150 + Math.sin((i / 12) * Math.PI) * 30;
      x.fillRect(tx, ty - 2, 10, 14);
    }
    x.strokeStyle = '#000'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(30, 140); x.quadraticCurveTo(128, 250, 226, 140); x.stroke();
    const tt = tex(c); tt.wrapS = tt.wrapT = THREE.ClampToEdgeWrapping; return tt;
  }
  x.fillStyle = '#111';
  const eye = (ex) => { x.beginPath(); x.ellipse(ex, 105, 13, 21, 0, 0, Math.PI * 2); x.fill(); };
  eye(88); eye(168);
  x.fillStyle = '#fff';
  x.beginPath(); x.arc(92, 96, 5, 0, 7); x.arc(172, 96, 5, 0, 7); x.fill();
  x.strokeStyle = '#111'; x.lineWidth = 9; x.lineCap = 'round';
  x.beginPath();
  if (kind === 'smile') x.arc(128, 145, 38, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (kind === 'flat') { x.moveTo(100, 170); x.lineTo(156, 170); }
  else if (kind === 'worried') { x.arc(128, 195, 30, 1.2 * Math.PI, 1.8 * Math.PI); }
  else if (kind === 'open') { x.fillStyle = '#5a1010'; x.ellipse(128, 168, 22, 26, 0, 0, 7); x.fill(); }
  x.stroke();
  if (kind === 'worried') {
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(66, 70); x.lineTo(104, 80); x.moveTo(190, 70); x.lineTo(152, 80); x.stroke();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function tagTex(lines) {
  const r = rng(41);
  const [c, x] = canvas(600, 1000);
  const g = x.createLinearGradient(0, 0, 600, 1000);
  g.addColorStop(0, '#efe2c2'); g.addColorStop(1, '#d9c79f');
  x.fillStyle = g; x.fillRect(0, 0, 600, 1000);
  speckle(x, 600, 1000, 1400, ['#a8925f30', '#7a653a22', '#ffffff30'], 1, 6, r);
  // water stains / dirt
  for (let i = 0; i < 9; i++) {
    const rg = x.createRadialGradient(r() * 600, r() * 1000, 5, r() * 600, r() * 1000, 120 + r() * 140);
    rg.addColorStop(0, 'rgba(120,90,40,0.22)'); rg.addColorStop(1, 'rgba(120,90,40,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 600, 1000);
  }
  // hole reinforcement
  x.fillStyle = '#b89a62'; x.beginPath(); x.arc(300, 95, 46, 0, 7); x.fill();
  x.fillStyle = '#2a2016'; x.beginPath(); x.arc(300, 95, 22, 0, 7); x.fill();
  x.fillStyle = '#2a2420';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    x.save();
    x.translate(300 + (r() - 0.5) * 12, 270 + i * 140);
    x.rotate((r() - 0.5) * 0.06);
    x.font = `${ln.size || 112}px "Caveat"`;
    x.globalAlpha = 0.92;
    x.fillText(ln.t, 0, 0);
    x.restore();
  });
  // edge darkening
  const e = x.createRadialGradient(300, 500, 250, 300, 500, 620);
  e.addColorStop(0, 'rgba(60,40,10,0)'); e.addColorStop(1, 'rgba(60,40,10,0.45)');
  x.fillStyle = e; x.fillRect(0, 0, 600, 1000);
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function barkTex() {
  const r = rng(51);
  const [c, x] = canvas(128);
  x.fillStyle = '#5a3f2a'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.3})`; x.fillRect(r() * 128, 0, 2 + r() * 4, 128); }
  return tex(c);
}

export function leafTex() {
  const r = rng(52);
  const [c, x] = canvas(256);
  x.fillStyle = '#3f7d2a'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 1600, ['#2f6420', '#57993a', '#6fae45', '#295619'], 3, 11, r);
  return tex(c, [2, 2]);
}
