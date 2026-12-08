// Faces and shirt graphics for characters. Drawn on transparent canvases and
// applied as decals on the head / torso.
import { makeTexture } from "./textures";

export type Expression =
  | "neutral"
  | "smile"
  | "grin"
  | "smug"
  | "shock"
  | "angry"
  | "sad"
  | "sneeze"
  | "love"
  | "dizzy"
  | "sleep";

export type FaceOpts = {
  expression: Expression;
  mouth: number; // 0..1 extra mouth opening (lip sync)
  blink: boolean;
  braces?: boolean;
  lashes?: boolean;
  mask?: boolean;
  beard?: boolean;
};

const S = 256;

const eye = (ctx: CanvasRenderingContext2D, x: number, y: number, o: FaceOpts) => {
  if (o.blink || o.expression === "sneeze" || o.expression === "sleep") {
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 14, y);
    ctx.quadraticCurveTo(x, o.expression === "sneeze" ? y - 10 : y + 6, x + 14, y);
    ctx.stroke();
    return;
  }
  if (o.expression === "love") {
    ctx.fillStyle = "#ff2d55";
    ctx.beginPath();
    ctx.moveTo(x, y + 14);
    ctx.bezierCurveTo(x - 26, y - 4, x - 12, y - 24, x, y - 10);
    ctx.bezierCurveTo(x + 12, y - 24, x + 26, y - 4, x, y + 14);
    ctx.fill();
    return;
  }
  if (o.expression === "dizzy") {
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 12);
    ctx.lineTo(x + 12, y + 12);
    ctx.moveTo(x + 12, y - 12);
    ctx.lineTo(x - 12, y + 12);
    ctx.stroke();
    return;
  }
  const big = o.expression === "shock";
  const rx = big ? 15 : 11;
  const ry = big ? 21 : 16;
  if (big) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(x, y, rx + 7, ry + 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#141414";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.3, y - ry * 0.4, rx * 0.35, ry * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + rx * 0.35, y + ry * 0.35, rx * 0.15, 0, Math.PI * 2);
  ctx.fill();
  if (o.lashes) {
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 8, y - ry + 2);
      ctx.lineTo(x + i * 12, y - ry - 9);
      ctx.stroke();
    }
  }
};

const brows = (ctx: CanvasRenderingContext2D, o: FaceOpts) => {
  ctx.strokeStyle = "#2a1d14";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  const e = o.expression;
  const L = [88, 168];
  L.forEach((x, i) => {
    const side = i === 0 ? -1 : 1;
    let inner = 72;
    let outer = 72;
    if (e === "angry") {
      inner = 84;
      outer = 66;
    } else if (e === "shock") {
      inner = 56;
      outer = 58;
    } else if (e === "sad") {
      inner = 62;
      outer = 76;
    } else if (e === "smug" && i === 1) {
      inner = 60;
      outer = 56;
    }
    // left eye: outer end on the left; right eye: outer end on the right
    ctx.beginPath();
    ctx.moveTo(x + side * 18, outer);
    ctx.lineTo(x - side * 18, inner);
    ctx.stroke();
  });
};

const mouth = (ctx: CanvasRenderingContext2D, o: FaceOpts) => {
  const cx = 128;
  const cy = 178;
  const e = o.expression;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (e === "sleep") {
    // snoring: small round mouth that breathes
    ctx.fillStyle = "#3a0d0d";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 10 + o.mouth * 8, 6 + o.mouth * 14, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const open = Math.max(o.mouth, e === "shock" ? 0.8 : e === "sneeze" ? 0.9 : 0);
  const drawOpen = (wid: number, hgt: number, smileCurve: number) => {
    ctx.fillStyle = "#3a0d0d";
    ctx.beginPath();
    ctx.moveTo(cx - wid, cy - smileCurve * 0.2);
    ctx.quadraticCurveTo(cx, cy + hgt + smileCurve, cx + wid, cy - smileCurve * 0.2);
    ctx.quadraticCurveTo(cx, cy - hgt * 0.35, cx - wid, cy - smileCurve * 0.2);
    ctx.fill();
    // teeth
    ctx.fillStyle = "#fafafa";
    ctx.beginPath();
    ctx.moveTo(cx - wid * 0.8, cy - smileCurve * 0.15);
    ctx.quadraticCurveTo(cx, cy - hgt * 0.25, cx + wid * 0.8, cy - smileCurve * 0.15);
    ctx.lineTo(cx + wid * 0.7, cy + hgt * 0.15);
    ctx.quadraticCurveTo(cx, cy + hgt * 0.05, cx - wid * 0.7, cy + hgt * 0.15);
    ctx.fill();
    if (o.braces) {
      ctx.fillStyle = "#c9d3dc";
      ctx.fillRect(cx - wid * 0.75, cy - 2, wid * 1.5, 5);
      ctx.fillStyle = "#8a96a3";
      for (let i = -3; i <= 3; i++) ctx.fillRect(cx + i * (wid / 4) - 3, cy - 5, 6, 10);
    }
    // tongue
    if (hgt > 22) {
      ctx.fillStyle = "#e0556b";
      ctx.beginPath();
      ctx.ellipse(cx, cy + hgt * 0.75, wid * 0.45, hgt * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  if (open > 0.15 || e === "grin") {
    const curve = e === "grin" || e === "smile" || e === "love" ? 16 : e === "sad" ? -10 : 4;
    const hgt = e === "grin" && open < 0.15 ? 22 : 10 + open * 40;
    drawOpen(e === "shock" ? 24 : 38, hgt, curve);
    return;
  }
  ctx.strokeStyle = "#1a1010";
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (e === "smile" || e === "love" || e === "neutral") {
    const c = e === "neutral" ? 4 : 18;
    ctx.moveTo(cx - 30, cy - 4);
    ctx.quadraticCurveTo(cx, cy + c, cx + 30, cy - 4);
  } else if (e === "smug") {
    ctx.moveTo(cx - 26, cy + 4);
    ctx.quadraticCurveTo(cx + 6, cy + 8, cx + 32, cy - 12);
  } else if (e === "angry" || e === "sad") {
    ctx.moveTo(cx - 26, cy + 8);
    ctx.quadraticCurveTo(cx, cy - 10, cx + 26, cy + 8);
  } else if (e === "dizzy") {
    ctx.moveTo(cx - 26, cy);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(cx - 20 + i * 13, cy + (i % 2 ? -8 : 8), cx - 13 + i * 13, cy);
  } else {
    ctx.moveTo(cx - 24, cy);
    ctx.lineTo(cx + 24, cy);
  }
  ctx.stroke();
};

export const faceTex = (o: FaceOpts) => {
  const m = Math.round(o.mouth * 4) / 4;
  const key = `face-${o.expression}-${m}-${o.blink}-${o.braces}-${o.lashes}-${o.mask}-${o.beard}`;
  return makeTexture(key, S, S, (ctx) => {
    ctx.clearRect(0, 0, S, S);
    if (o.mask) {
      // balaclava: dark wool with an eye slit
      ctx.fillStyle = "#1b1b1f";
      ctx.fillRect(0, 0, S, S);
      ctx.fillStyle = "#e8b48a";
      ctx.beginPath();
      ctx.roundRect(48, 78, 160, 58, 26);
      ctx.fill();
    }
    if (o.beard) {
      // stubble along the jaw, leaving the mouth free
      ctx.fillStyle = "rgba(55,35,20,0.45)";
      ctx.beginPath();
      ctx.moveTo(30, 150);
      ctx.quadraticCurveTo(40, 250, 128, 252);
      ctx.quadraticCurveTo(216, 250, 226, 150);
      ctx.lineTo(206, 150);
      ctx.quadraticCurveTo(196, 222, 128, 224);
      ctx.quadraticCurveTo(60, 222, 50, 150);
      ctx.closePath();
      ctx.fill();
      // moustache
      ctx.beginPath();
      ctx.ellipse(128, 158, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // cheeks
    if (!o.mask && (o.expression === "smile" || o.expression === "love" || o.expression === "grin")) {
      ctx.fillStyle = "rgba(255,90,90,0.25)";
      ctx.beginPath();
      ctx.ellipse(62, 150, 18, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(194, 150, 18, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!o.mask) brows(ctx, { ...o });
    eye(ctx, 88, 108, o);
    eye(ctx, 168, 108, o);
    if (o.mask) {
      ctx.fillStyle = "#1b1b1f";
      ctx.fillRect(0, 150, S, S);
      return;
    }
    mouth(ctx, { ...o, mouth: m });
  }, { srgb: true });
};

/* ------------------------------------------------------------------ */
/* Shirt decals                                                        */
/* ------------------------------------------------------------------ */

export type Decal = "magnet" | "dad" | "boss" | "nurse" | "heart" | "star" | "doctor" | "zzz" | "muscle" | "flower" | "chef" | "none";

export const decalTex = (d: Decal) =>
  makeTexture(`decal-${d}`, 512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (d === "magnet") {
      // horseshoe magnet icon
      ctx.lineWidth = 64;
      ctx.strokeStyle = "#f2f2f2";
      ctx.beginPath();
      ctx.arc(w / 2, 230, 110, Math.PI, 0, true);
      ctx.stroke();
      ctx.fillStyle = "#f2f2f2";
      ctx.fillRect(w / 2 - 142, 110, 64, 120);
      ctx.fillRect(w / 2 + 78, 110, 64, 120);
      ctx.fillStyle = "#9aa4ad";
      ctx.fillRect(w / 2 - 142, 90, 64, 40);
      ctx.fillRect(w / 2 + 78, 90, 64, 40);
      ctx.fillStyle = "#ffffff";
      ctx.font = `64px "Luckiest Guy", sans-serif`;
      ctx.fillText("I'M NOT LUCKY", w / 2, 430);
    } else if (d === "dad") {
      ctx.fillStyle = "#ffd54a";
      ctx.font = `120px "Luckiest Guy", sans-serif`;
      ctx.fillText("#1", w / 2, 180);
      ctx.font = `100px "Luckiest Guy", sans-serif`;
      ctx.fillText("DAD", w / 2, 320);
      // gold chain
      ctx.strokeStyle = "#e8b923";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(w / 2, -40, 200, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
    } else if (d === "boss") {
      ctx.fillStyle = "#111";
      ctx.fillRect(60, 160, w - 120, 160);
      ctx.fillStyle = "#ff3b30";
      ctx.font = `140px "Luckiest Guy", sans-serif`;
      ctx.fillText("BOSS", w / 2, 250);
    } else if (d === "nurse") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(330, 120, 100, 100);
      ctx.fillStyle = "#e53935";
      ctx.fillRect(365, 130, 30, 80);
      ctx.fillRect(340, 155, 80, 30);
    } else if (d === "star") {
      // sheriff star on the left chest + vest edges
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(0, 0, 150, h);
      ctx.fillRect(w - 150, 0, 150, h);
      ctx.fillStyle = "#e8c25a";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 26 : 62;
        ctx.lineTo(370 + Math.cos(a) * r, 170 + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    } else if (d === "doctor") {
      // lab coat lapels, pocket + pen
      ctx.fillStyle = "#dfe6ea";
      ctx.beginPath();
      ctx.moveTo(w / 2 - 30, 0);
      ctx.lineTo(w / 2 - 110, 0);
      ctx.lineTo(w / 2 - 20, 230);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 + 30, 0);
      ctx.lineTo(w / 2 + 110, 0);
      ctx.lineTo(w / 2 + 20, 230);
      ctx.fill();
      ctx.fillStyle = "#6fa8dc";
      ctx.fillRect(w / 2 - 40, 0, 80, 200);
      ctx.strokeStyle = "#b9c3c9";
      ctx.lineWidth = 6;
      ctx.strokeRect(330, 230, 110, 90);
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(350, 200, 12, 60);
      // stethoscope
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(w / 2, 60, 150, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
    } else if (d === "muscle") {
      // lightning bolt
      ctx.fillStyle = "#ffcc00";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(290, 70);
      ctx.lineTo(170, 250);
      ctx.lineTo(250, 250);
      ctx.lineTo(210, 360);
      ctx.lineTo(350, 180);
      ctx.lineTo(268, 180);
      ctx.lineTo(320, 70);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.fillStyle = "#ffcc00";
      ctx.font = `92px "Luckiest Guy", sans-serif`;
      ctx.fillText("SAY NO.", w / 2, 420);
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = `rgba(0,0,0,${((i * 7919) % 100) / 250})`;
        ctx.fillRect((i * 97) % w, (i * 53) % h, 3, 3);
      }
      ctx.globalCompositeOperation = "source-over";
    } else if (d === "chef") {
      // apron with pocket + "BEST DAD" embroidery
      ctx.fillStyle = "#f7f7f2";
      ctx.beginPath();
      ctx.moveTo(150, 0);
      ctx.lineTo(362, 0);
      ctx.lineTo(400, 512);
      ctx.lineTo(112, 512);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c62828";
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.fillStyle = "#c62828";
      ctx.font = `78px "Luckiest Guy", sans-serif`;
      ctx.fillText("BEST", w / 2, 170);
      ctx.fillText("DAD", w / 2, 250);
      ctx.strokeStyle = "#bdbdb5";
      ctx.lineWidth = 6;
      ctx.strokeRect(190, 330, 132, 100);
      ctx.fillStyle = "#e8c25a";
      ctx.fillRect(210, 300, 14, 70);
    } else if (d === "flower") {
      for (let k = 0; k < 6; k++) {
        const x = 90 + ((k * 137) % 340);
        const y = 90 + ((k * 211) % 330);
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = "#fff59d";
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(i) * 22, y + Math.sin(i) * 22, 16, 10, i, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#ff7043";
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (d === "zzz") {
      ctx.fillStyle = "#ffffff";
      ctx.font = `110px "Luckiest Guy", sans-serif`;
      ctx.fillText("ZZZ", w / 2, 260);
    } else if (d === "heart") {
      ctx.fillStyle = "#ff4f8b";
      const x = w / 2;
      const y = 250;
      ctx.beginPath();
      ctx.moveTo(x, y + 100);
      ctx.bezierCurveTo(x - 190, y - 20, x - 90, y - 160, x, y - 60);
      ctx.bezierCurveTo(x + 90, y - 160, x + 190, y - 20, x, y + 100);
      ctx.fill();
    }
  });
