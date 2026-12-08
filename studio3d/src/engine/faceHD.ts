// High-detail faces (512px): sclera + iris + pupil + double catch-light, eyelids,
// lashes, hair-stroke eyebrows, lips with highlight, teeth, tongue, blush,
// freckles and stubble grain. The nose and ears are real 3D parts (CharacterHD).
import { makeTexture, rng } from "./textures";
import type { Expression } from "./faces";

export type FaceHDOpts = {
  expression: Expression;
  mouth: number;
  blink: number; // 0 open .. 1 closed (allows half-blinks)
  iris?: string;
  brow?: string;
  lashes?: boolean;
  braces?: boolean;
  beard?: boolean;
  freckles?: boolean;
  lips?: string;
  look?: number; // -1..1 horizontal gaze
};

const S = 512;
const EY = 212; // eye line
const EX = 128; // eye offset from centre

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const eyeHD = (ctx: CanvasRenderingContext2D, cx: number, side: -1 | 1, o: FaceHDOpts) => {
  const e = o.expression;
  const y = EY;
  let closed = o.blink;
  if (e === "sleep" || e === "sneeze") closed = 1;
  if (e === "love") {
    ctx.fillStyle = "#ff2d55";
    ctx.beginPath();
    ctx.moveTo(cx, y + 30);
    ctx.bezierCurveTo(cx - 52, y - 8, cx - 24, y - 50, cx, y - 20);
    ctx.bezierCurveTo(cx + 24, y - 50, cx + 52, y - 8, cx, y + 30);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.ellipse(cx - 16, y - 14, 8, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (e === "dizzy") {
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.2) ctx.lineTo(cx + Math.cos(a) * a * 2.6, y + Math.sin(a) * a * 2.6);
    ctx.stroke();
    return;
  }
  const big = e === "shock";
  const squint = e === "angry" || e === "smug" ? 0.35 : e === "grin" ? 0.25 : 0;
  const rx = big ? 40 : 34;
  const ry = big ? 40 : 30;
  const open = 1 - Math.max(closed, squint);
  if (open < 0.12) {
    // closed lid: soft curve + lashes
    ctx.strokeStyle = "#2a1a12";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    const up = e === "sneeze" ? -14 : 10;
    ctx.moveTo(cx - rx, y);
    ctx.quadraticCurveTo(cx, y + up, cx + rx, y);
    ctx.stroke();
    if (o.lashes) {
      ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        const lx = cx + side * (rx - 6 - i * 12);
        ctx.beginPath();
        ctx.moveTo(lx, y + 5);
        ctx.lineTo(lx + side * 8, y + 16);
        ctx.stroke();
      }
    }
    return;
  }
  ctx.save();
  // eye socket shadow
  ctx.fillStyle = "rgba(120,60,40,0.12)";
  ctx.beginPath();
  ctx.ellipse(cx, y - 4, rx + 14, ry + 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // clip to the opening (upper lid comes down when squinting/blinking)
  const top = y - ry * (open * 2 - 1);
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#fbfaf7";
  ctx.fillRect(cx - rx, y - ry, rx * 2, ry * 2);
  // sclera shading
  const g = ctx.createRadialGradient(cx, y + 6, ry * 0.3, cx, y, rx * 1.1);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(90,60,60,0.28)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - rx, y - ry, rx * 2, ry * 2);
  // iris
  const ix = cx + (o.look ?? 0) * 10;
  const ir = big ? 17 : 21;
  const iris = o.iris ?? "#5b3a1e";
  const ig = ctx.createRadialGradient(ix, y + 2, 2, ix, y + 2, ir);
  ig.addColorStop(0, shade(iris, 1.6));
  ig.addColorStop(0.55, iris);
  ig.addColorStop(1, shade(iris, 0.45));
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(ix, y + 2, ir, 0, Math.PI * 2);
  ctx.fill();
  // iris fibres
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1.5;
  for (let a = 0; a < Math.PI * 2; a += 0.35) {
    ctx.beginPath();
    ctx.moveTo(ix + Math.cos(a) * 8, y + 2 + Math.sin(a) * 8);
    ctx.lineTo(ix + Math.cos(a) * (ir - 2), y + 2 + Math.sin(a) * (ir - 2));
    ctx.stroke();
  }
  // pupil
  ctx.fillStyle = "#0b0706";
  ctx.beginPath();
  ctx.arc(ix, y + 2, big ? 6 : 9, 0, Math.PI * 2);
  ctx.fill();
  // catch-lights
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(ix - 7, y - 6, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(ix + 8, y + 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // upper lid (skin colour comes from the head behind: use a soft dark lid shadow)
  ctx.fillStyle = "rgba(60,30,20,0.35)";
  ctx.fillRect(cx - rx, top - 10, rx * 2, 12);
  ctx.restore();
  // lid that hides the top (drawn outside the clip, transparent above)
  if (open < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, y, rx + 1, ry + 1, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(cx - rx - 2, y - ry - 2, rx * 2 + 4, top - (y - ry) + 2);
    ctx.restore();
  }
  // lash line
  ctx.strokeStyle = "#1d120d";
  ctx.lineWidth = o.lashes ? 8 : 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  const lidY = Math.max(top, y - ry);
  ctx.moveTo(cx - rx + 2, y - (lidY < y - ry + 2 ? 4 : (y - lidY) * 0.3));
  ctx.quadraticCurveTo(cx, lidY - 6, cx + rx - 2, y - (lidY < y - ry + 2 ? 4 : (y - lidY) * 0.3));
  ctx.stroke();
  if (o.lashes) {
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const lx = cx + side * (rx - 4 - i * 9);
      ctx.beginPath();
      ctx.moveTo(lx, lidY + 4 + i * 2);
      ctx.lineTo(lx + side * 11, lidY - 6 + i * 3);
      ctx.stroke();
    }
  }
  // lower lid crease
  ctx.strokeStyle = "rgba(110,55,40,0.25)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, y + 4, rx - 4, ry + 4, 0, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
};

const browHD = (ctx: CanvasRenderingContext2D, cx: number, side: -1 | 1, o: FaceHDOpts) => {
  const e = o.expression;
  let inner = 148;
  let outer = 150;
  if (e === "angry") [inner, outer] = [170, 134];
  else if (e === "shock") [inner, outer] = [118, 124];
  else if (e === "sad") [inner, outer] = [128, 156];
  else if (e === "smug" && side === 1) [inner, outer] = [124, 120];
  else if (e === "smile" || e === "grin" || e === "love") [inner, outer] = [140, 144];
  const c = o.brow ?? "#3a2416";
  const x0 = cx - side * 6;
  const x1 = cx + side * 54;
  const r = rng(cx);
  ctx.lineCap = "round";
  // body of the brow
  ctx.strokeStyle = c;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x0, inner);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(inner, outer) - 10, x1, outer);
  ctx.stroke();
  // individual hairs
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    const x = x0 + (x1 - x0) * k;
    const yb = inner + (outer - inner) * k - Math.sin(k * Math.PI) * 10;
    ctx.strokeStyle = r() > 0.5 ? shade(c, 1.4) : shade(c, 0.6);
    ctx.beginPath();
    ctx.moveTo(x, yb + 8);
    ctx.lineTo(x + side * 8, yb - 9);
    ctx.stroke();
  }
};

const mouthHD = (ctx: CanvasRenderingContext2D, o: FaceHDOpts) => {
  const cx = S / 2;
  const cy = 372;
  const e = o.expression;
  const lip = o.lips ?? "#b5655a";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (e === "sleep") {
    ctx.fillStyle = "#4a1414";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 16 + o.mouth * 12, 10 + o.mouth * 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lip;
    ctx.lineWidth = 6;
    ctx.stroke();
    return;
  }
  const open = Math.max(o.mouth, e === "shock" ? 0.85 : e === "sneeze" ? 0.9 : 0);
  if (open > 0.12 || e === "grin") {
    const curve = e === "grin" || e === "smile" || e === "love" ? 26 : e === "sad" || e === "angry" ? -14 : 8;
    const w = e === "shock" ? 42 : e === "grin" ? 74 : 62;
    const h = e === "grin" && open < 0.12 ? 38 : 16 + open * 62;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(cx - w, cy - curve * 0.25);
      ctx.quadraticCurveTo(cx, cy + h + curve, cx + w, cy - curve * 0.25);
      ctx.quadraticCurveTo(cx, cy - h * 0.3, cx - w, cy - curve * 0.25);
      ctx.closePath();
    };
    // mouth interior
    path();
    const g = ctx.createLinearGradient(0, cy - h * 0.3, 0, cy + h);
    g.addColorStop(0, "#3a0c10");
    g.addColorStop(1, "#6b1e22");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    // upper teeth
    ctx.fillStyle = "#f7f4ee";
    ctx.beginPath();
    ctx.ellipse(cx, cy - h * 0.32, w * 0.85, Math.max(10, h * 0.32), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(160,150,140,0.5)";
    ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * (w / 4.2), cy - h * 0.6);
      ctx.lineTo(cx + i * (w / 4.2), cy - h * 0.05);
      ctx.stroke();
    }
    if (o.braces) {
      ctx.fillStyle = "#c9d3dc";
      ctx.fillRect(cx - w * 0.8, cy - h * 0.2, w * 1.6, 6);
      ctx.fillStyle = "#7f8a96";
      for (let i = -3; i <= 3; i++) ctx.fillRect(cx + i * (w / 4.2) - 4, cy - h * 0.26, 8, 12);
    }
    // tongue
    if (h > 34) {
      ctx.fillStyle = "#d9566a";
      ctx.beginPath();
      ctx.ellipse(cx, cy + h * 0.85, w * 0.5, h * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(120,20,40,0.5)";
      ctx.beginPath();
      ctx.moveTo(cx, cy + h * 0.6);
      ctx.lineTo(cx, cy + h * 0.95);
      ctx.stroke();
    }
    ctx.restore();
    // lips outline
    ctx.strokeStyle = lip;
    ctx.lineWidth = 9;
    path();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.4, cy + h + curve * 0.6 + 2);
    ctx.quadraticCurveTo(cx, cy + h + curve + 6, cx + w * 0.4, cy + h + curve * 0.6 + 2);
    ctx.stroke();
    return;
  }
  // closed mouth: lips with a parting line
  let c1 = 6;
  let tilt = 0;
  let w = 54;
  if (e === "smile" || e === "love") c1 = 24;
  if (e === "smug") [c1, tilt] = [10, -16];
  if (e === "angry" || e === "sad") c1 = -18;
  if (e === "shock") w = 30;
  // lower lip volume
  ctx.fillStyle = lip;
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + tilt * -0.5);
  ctx.quadraticCurveTo(cx, cy + c1 + 22, cx + w, cy + tilt);
  ctx.quadraticCurveTo(cx, cy + c1 + 4, cx - w, cy + tilt * -0.5);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + c1 * 0.7 + 12, w * 0.3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // upper lip
  ctx.fillStyle = shade(lip, 0.82);
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + tilt * -0.5);
  ctx.quadraticCurveTo(cx - w / 2, cy - 12 + c1 * 0.3, cx - 6, cy - 8 + c1 * 0.4);
  ctx.lineTo(cx, cy - 4 + c1 * 0.4);
  ctx.lineTo(cx + 6, cy - 8 + c1 * 0.4);
  ctx.quadraticCurveTo(cx + w / 2, cy - 12 + c1 * 0.3 + tilt * 0.5, cx + w, cy + tilt);
  ctx.quadraticCurveTo(cx, cy + c1 + 4, cx - w, cy + tilt * -0.5);
  ctx.fill();
  // parting line
  ctx.strokeStyle = "#4a1c18";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - w, cy + tilt * -0.5);
  ctx.quadraticCurveTo(cx, cy + c1 + 4, cx + w, cy + tilt);
  ctx.stroke();
  // corner dimples
  ctx.strokeStyle = "rgba(110,50,40,0.35)";
  ctx.lineWidth = 3;
  [-1, 1].forEach((s) => {
    const x = cx + s * (w + 4);
    const yy = cy + (s === 1 ? tilt : -tilt * 0.5);
    ctx.beginPath();
    ctx.moveTo(x, yy - 8);
    ctx.quadraticCurveTo(x + s * 6, yy, x, yy + 8);
    ctx.stroke();
  });
};

export const faceHDTex = (o: FaceHDOpts) => {
  const m = Math.round(o.mouth * 5) / 5;
  const b = Math.round(o.blink * 3) / 3;
  const lk = Math.round((o.look ?? 0) * 2) / 2;
  const key = `fhd-${o.expression}-${m}-${b}-${lk}-${o.iris}-${o.brow}-${o.lashes}-${o.braces}-${o.beard}-${o.freckles}-${o.lips}`;
  return makeTexture(
    key,
    S,
    S,
    (ctx) => {
      ctx.clearRect(0, 0, S, S);
      const r = rng(9);
      // soft cheek blush always (living skin), stronger when happy
      const happy = o.expression === "smile" || o.expression === "love" || o.expression === "grin";
      [-1, 1].forEach((s) => {
        const g = ctx.createRadialGradient(S / 2 + s * 150, 300, 4, S / 2 + s * 150, 300, 62);
        g.addColorStop(0, `rgba(235,95,85,${happy ? 0.32 : 0.14})`);
        g.addColorStop(1, "rgba(235,95,85,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 200, S, 200);
      });
      if (o.freckles) {
        ctx.fillStyle = "rgba(140,70,35,0.45)";
        for (let i = 0; i < 40; i++) {
          const s = r() > 0.5 ? 1 : -1;
          ctx.beginPath();
          ctx.arc(S / 2 + s * (60 + r() * 110), 270 + r() * 60, 2 + r() * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (o.beard) {
        // stubble: thousands of tiny dots on jaw + moustache, mouth stays clear
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(40, 300);
        ctx.quadraticCurveTo(60, 510, S / 2, 512);
        ctx.quadraticCurveTo(S - 60, 510, S - 40, 300);
        ctx.lineTo(S - 92, 300);
        ctx.quadraticCurveTo(S - 100, 452, S / 2, 456);
        ctx.quadraticCurveTo(100, 452, 92, 300);
        ctx.closePath();
        ctx.ellipse(S / 2, 334, 82, 18, 0, 0, Math.PI * 2);
        ctx.clip();
        for (let i = 0; i < 9000; i++) {
          ctx.fillStyle = `rgba(45,28,18,${0.12 + r() * 0.22})`;
          ctx.fillRect(r() * S, 290 + r() * 222, 1.6, 1.6);
        }
        ctx.restore();
      }
      browHD(ctx, S / 2 - EX, -1, o);
      browHD(ctx, S / 2 + EX, 1, o);
      eyeHD(ctx, S / 2 - EX, -1, o);
      eyeHD(ctx, S / 2 + EX, 1, o);
      // nasolabial hint
      ctx.strokeStyle = "rgba(120,60,45,0.16)";
      ctx.lineWidth = 4;
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(S / 2 + s * 58, 300);
        ctx.quadraticCurveTo(S / 2 + s * 82, 340, S / 2 + s * 76, 372);
        ctx.stroke();
      });
      mouthHD(ctx, { ...o, mouth: m });
      // chin crease
      ctx.strokeStyle = "rgba(120,60,45,0.14)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(S / 2 - 28, 446);
      ctx.quadraticCurveTo(S / 2, 456, S / 2 + 28, 446);
      ctx.stroke();
    },
    { srgb: true },
  );
};

/** Additive glow over the eyes (power-up). Same layout as the face texture. */
export const eyeGlowTex = (color: string) =>
  makeTexture(`eyeglow2-${color}`, S, S, (ctx) => {
    ctx.clearRect(0, 0, S, S);
    [-1, 1].forEach((s) => {
      const x = S / 2 + s * EX;
      const g = ctx.createRadialGradient(x, EY, 3, x, EY, 90);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.2, color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, EY, 90, 0, Math.PI * 2);
      ctx.fill();
    });
  });
