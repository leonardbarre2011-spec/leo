// Procedural canvas textures. Everything is drawn in code and cached by key,
// so rendering stays deterministic (same input -> same pixels on every frame).
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

// Deterministic pseudo-random generator (mulberry32)
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const makeTexture = (
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: { repeat?: [number, number]; srgb?: boolean } = {},
): THREE.CanvasTexture => {
  const k = `${key}|${opts.repeat?.join("x") ?? ""}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (opts.repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  cache.set(k, tex);
  return tex;
};

// Fine grain noise layered on a base colour: gives surfaces a "real" feel.
const grain = (ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, seed: number) => {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * amount;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
};

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export const tilesTex = (a: string, b: string, repeat: [number, number], grout = "#c9c9c9") =>
  makeTexture(`tiles-${a}-${b}-${grout}`, 512, 512, (ctx, w, h) => {
    const n = 4;
    const s = w / n;
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = (x + y) % 2 ? a : b;
        ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
        const g = ctx.createLinearGradient(x * s, y * s, x * s + s, y * s + s);
        g.addColorStop(0, "rgba(255,255,255,0.10)");
        g.addColorStop(1, "rgba(0,0,0,0.06)");
        ctx.fillStyle = g;
        ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      }
    grain(ctx, w, h, 10, 3);
  }, { repeat });

export const woodTex = (base: string, repeat: [number, number]) =>
  makeTexture(`wood-${base}`, 512, 512, (ctx, w, h) => {
    const r = rng(11);
    const planks = 6;
    const ph = h / planks;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = base;
      ctx.fillRect(0, i * ph, w, ph);
      ctx.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.1})`;
      ctx.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 18; k++) {
        ctx.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.12})`;
        ctx.lineWidth = 1 + r() * 2;
        ctx.beginPath();
        const y = i * ph + r() * ph;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 10, w * 0.6, y + (r() - 0.5) * 10, w, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(30,15,5,0.55)";
      ctx.fillRect(0, i * ph, w, 2);
      const off = r() * w;
      ctx.fillRect(off, i * ph, 2, ph);
    }
    grain(ctx, w, h, 12, 12);
  }, { repeat });

export const brickTex = (base: string, repeat: [number, number], mortar = "#cfc6b8") =>
  makeTexture(`brick-${base}-${mortar}`, 512, 512, (ctx, w, h) => {
    const r = rng(21);
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const bh = h / rows;
    const bw = w / 4;
    for (let y = 0; y < rows; y++) {
      const off = y % 2 ? bw / 2 : 0;
      for (let x = -1; x < 5; x++) {
        const c = new THREE.Color(base).offsetHSL(0, (r() - 0.5) * 0.08, (r() - 0.5) * 0.08);
        ctx.fillStyle = `#${c.getHexString()}`;
        ctx.fillRect(x * bw + off + 4, y * bh + 4, bw - 8, bh - 8);
      }
    }
    grain(ctx, w, h, 22, 22);
  }, { repeat });

export const asphaltTex = (repeat: [number, number]) =>
  makeTexture("asphalt", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#3b3d42";
    ctx.fillRect(0, 0, w, h);
    const r = rng(31);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.05)`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
    grain(ctx, w, h, 26, 32);
  }, { repeat });

export const roadTex = () =>
  makeTexture("road", 512, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#383a3f";
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 28, 33);
    ctx.fillStyle = "#f3d23a";
    for (let y = 0; y < h; y += 160) ctx.fillRect(w / 2 - 8, y, 16, 90);
    ctx.fillStyle = "#e9e9e9";
    ctx.fillRect(18, 0, 10, h);
    ctx.fillRect(w - 28, 0, 10, h);
  }, { repeat: [1, 3] });

export const concreteTex = (repeat: [number, number], base = "#b9b5ad") =>
  makeTexture(`concrete-${base}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 18, 41);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
  }, { repeat });

export const grassTex = (repeat: [number, number]) =>
  makeTexture("grass", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#4f9a3a";
    ctx.fillRect(0, 0, w, h);
    const r = rng(51);
    for (let i = 0; i < 9000; i++) {
      const g = 110 + r() * 80;
      ctx.strokeStyle = `rgba(${40 + r() * 40},${g},${30 + r() * 30},0.7)`;
      ctx.lineWidth = 1.2;
      const x = r() * w;
      const y = r() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6);
      ctx.stroke();
    }
  }, { repeat });

export const wallpaperTex = (a: string, b: string, repeat: [number, number]) =>
  makeTexture(`wallpaper-${a}-${b}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = b;
    for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 10, h);
    grain(ctx, w, h, 8, 61);
  }, { repeat });

export const paintTex = (base: string, repeat: [number, number] = [1, 1]) =>
  makeTexture(`paint-${base}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 7, 71);
  }, { repeat });

export const skyTex = (top: string, bottom: string) =>
  makeTexture(`sky-${top}-${bottom}`, 16, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });

export const windowTex = (lit = false) =>
  makeTexture(`window-${lit}`, 128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, lit ? "#fff3b0" : "#bfe3ff");
    g.addColorStop(1, lit ? "#f5b94a" : "#5d8fc4");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(10, h - 10);
    ctx.lineTo(50, 10);
    ctx.lineTo(70, 10);
    ctx.lineTo(30, h - 10);
    ctx.fill();
    ctx.fillStyle = "#f2f2f2";
    ctx.fillRect(w / 2 - 3, 0, 6, h);
    ctx.fillRect(0, h / 2 - 3, w, 6);
  });

/* ------------------------------------------------------------------ */
/* Signs and labels                                                    */
/* ------------------------------------------------------------------ */

export const signTex = (text: string, bg: string, fg: string, w = 1024, h = 256) =>
  makeTexture(`sign-${text}-${bg}-${fg}-${w}x${h}`, w, h, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = fg;
    ctx.font = `900 ${Math.floor(h * 0.62)}px "Luckiest Guy", "Arial Black", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + h * 0.04);
  });

export const cerealBoxTex = () =>
  makeTexture("cereal", 256, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#ff5a36");
    g.addColorStop(1, "#ffb627");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.font = `900 64px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("CRUNCH", w / 2, 90);
    ctx.fillText("O's", w / 2, 160);
    ctx.fillStyle = "#ffe8a3";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(50 + (i % 3) * 78, 220 + Math.floor(i / 3) * 52, 20, 0, Math.PI * 2);
      ctx.lineWidth = 12;
      ctx.strokeStyle = "#d98a1c";
      ctx.stroke();
    }
  });

export const earthTex = () =>
  makeTexture("earth", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1f5fbf";
    ctx.fillRect(0, 0, w, h);
    const r = rng(81);
    for (let i = 0; i < 26; i++) {
      const cx = r() * w;
      const cy = h * 0.15 + r() * h * 0.7;
      const rad = 30 + r() * 90;
      for (let k = 0; k < 14; k++) {
        ctx.fillStyle = r() > 0.25 ? "#3f9b45" : "#c7b26b";
        ctx.beginPath();
        ctx.ellipse(cx + (r() - 0.5) * rad, cy + (r() - 0.5) * rad * 0.6, rad * (0.3 + r() * 0.5), rad * (0.2 + r() * 0.3), r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#e8f0fa";
    ctx.fillRect(0, 0, w, 6);
    ctx.fillRect(0, h - 6, w, 6);
    grain(ctx, w, h, 14, 82);
  });

export const cloudsTex = () =>
  makeTexture("clouds", 1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const r = rng(91);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

export const solarTex = () =>
  makeTexture("solar", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c0c6d0";
    ctx.fillRect(0, 0, w, h);
    const n = 6;
    const s = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const g = ctx.createLinearGradient(x * s, y * s, x * s + s, y * s + s);
        g.addColorStop(0, "#2b4ea8");
        g.addColorStop(1, "#14234d");
        ctx.fillStyle = g;
        ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      }
  });

export const foilTex = () =>
  makeTexture("foil", 256, 256, (ctx, w, h) => {
    const r = rng(101);
    for (let i = 0; i < 160; i++) {
      const l = 45 + r() * 35;
      ctx.fillStyle = `hsl(42, 85%, ${l}%)`;
      ctx.beginPath();
      ctx.moveTo(r() * w, r() * h);
      ctx.lineTo(r() * w, r() * h);
      ctx.lineTo(r() * w, r() * h);
      ctx.fill();
    }
  });

export const moneyTex = () =>
  makeTexture("moneybag", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c9a874";
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 30, 111);
    ctx.fillStyle = "#2e7d32";
    ctx.font = `900 150px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", w / 2, h / 2 + 10);
  });

export const cashTex = () =>
  makeTexture("cash", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#8fc79a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2e6b3a";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = "#2e6b3a";
    ctx.font = `900 70px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("100", w / 2, h / 2 + 4);
  });

export const tvScreenTex = () =>
  makeTexture("tvscreen", 256, 160, (ctx, w, h) => {
    const cols = ["#f5f5f5", "#f5e663", "#5fe0e6", "#5fe66b", "#e65fd8", "#e6505a", "#4f5fe6"];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect((i * w) / cols.length, 0, w / cols.length + 1, h * 0.72);
    });
    ctx.fillStyle = "#111";
    ctx.fillRect(0, h * 0.72, w, h);
    ctx.fillStyle = "#fff";
    ctx.font = `900 30px "Luckiest Guy", sans-serif`;
    ctx.fillText("CH 400", 12, h - 14);
  });

export const chalkboardTex = (text: string) =>
  makeTexture(`board-${text}`, 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#24493a";
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 16, 121);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `80px "Luckiest Guy", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(text, w / 2, h / 2);
    ctx.font = `48px "Luckiest Guy", sans-serif`;
    ctx.fillText("2 + 2 = 4", w * 0.25, h * 0.8);
  });
