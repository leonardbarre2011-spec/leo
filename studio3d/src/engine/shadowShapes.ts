// Silhouette alpha maps for "shadow decals" (white shape on black = opaque; used as alphaMap).
// Soft-edged via canvas blur. Each shape stands on the bottom-centre of its canvas (feet at y = h).
import * as THREE from "three";
import { makeTexture } from "./textures";

type Ctx = CanvasRenderingContext2D;
const W = 512;
const H = 768;

const begin = (ctx: Ctx, blur = 5) => {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.filter = `blur(${blur}px)`;
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
};
const limb = (ctx: Ctx, pts: [number, number][], w: number) => {
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.stroke();
};
const blob = (ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
};

/** plain blocky human (Roblox-ish) – arms: "down" | "up" | "grab" */
export const humanShadow = (arms: "down" | "up" | "grab" | "flex" = "down"): THREE.Texture =>
  makeTexture(`sh-human-${arms}`, W, H, (ctx) => {
    begin(ctx);
    const cx = W / 2;
    ctx.fillRect(cx - 70, 300, 140, 200); // torso
    ctx.fillRect(cx - 62, 170, 124, 120); // head
    limb(ctx, [[cx - 35, 500], [cx - 40, 740]], 62);
    limb(ctx, [[cx + 35, 500], [cx + 40, 740]], 62);
    if (arms === "down") {
      limb(ctx, [[cx - 100, 320], [cx - 105, 500]], 54);
      limb(ctx, [[cx + 100, 320], [cx + 105, 500]], 54);
    } else if (arms === "up") {
      limb(ctx, [[cx - 100, 320], [cx - 150, 140]], 54);
      limb(ctx, [[cx + 100, 320], [cx + 150, 140]], 54);
    } else if (arms === "flex") {
      limb(ctx, [[cx - 100, 320], [cx - 190, 320], [cx - 180, 220]], 64);
      limb(ctx, [[cx + 100, 320], [cx + 190, 320], [cx + 180, 220]], 64);
      blob(ctx, cx - 160, 300, 50, 40);
      blob(ctx, cx + 160, 300, 50, 40);
    } else {
      limb(ctx, [[cx - 100, 320], [cx - 220, 380]], 54);
      limb(ctx, [[cx + 100, 320], [cx + 230, 300]], 54);
    }
  });

/** tiny bunny (sits at bottom centre, ~1/3 canvas tall) */
export const bunnyShadow = (): THREE.Texture =>
  makeTexture("sh-bunny", W, H, (ctx) => {
    begin(ctx, 4);
    const cx = W / 2;
    blob(ctx, cx, 690, 80, 70);
    blob(ctx, cx + 55, 610, 48, 44);
    blob(ctx, cx + 30, 530, 16, 60, -0.2);
    blob(ctx, cx + 70, 525, 16, 62, 0.25);
    blob(ctx, cx - 78, 700, 26, 24);
  });

/** dragon rearing up, wings spread. open = jaw open 0..1 */
export const dragonShadow = (open = 0): THREE.Texture =>
  makeTexture(`sh-dragon-${Math.round(open * 4)}`, W, H, (ctx) => {
    begin(ctx, 4);
    const cx = W / 2;
    // body + legs + tail
    blob(ctx, cx, 560, 95, 140);
    limb(ctx, [[cx - 60, 640], [cx - 80, 750]], 52);
    limb(ctx, [[cx + 60, 640], [cx + 80, 750]], 52);
    limb(ctx, [[cx + 60, 690], [cx + 190, 720], [cx + 240, 640]], 34);
    ctx.beginPath();
    ctx.moveTo(cx + 228, 620);
    ctx.lineTo(cx + 272, 640);
    ctx.lineTo(cx + 236, 664);
    ctx.fill();
    // neck
    limb(ctx, [[cx, 470], [cx - 20, 360], [cx + 10, 270]], 64);
    // wings
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 40, 470);
      ctx.lineTo(cx + s * 250, 230);
      ctx.lineTo(cx + s * 230, 330);
      ctx.lineTo(cx + s * 200, 300);
      ctx.lineTo(cx + s * 190, 400);
      ctx.lineTo(cx + s * 150, 370);
      ctx.lineTo(cx + s * 130, 470);
      ctx.lineTo(cx + s * 90, 520);
      ctx.closePath();
      ctx.fill();
    }
    // head with jaw
    const jaw = open * 0.7;
    ctx.save();
    ctx.translate(cx + 10, 250);
    blob(ctx, 0, 0, 62, 42);
    ctx.beginPath();
    ctx.moveTo(20, -30);
    ctx.lineTo(120, -18 - jaw * 40);
    ctx.lineTo(118, 8 - jaw * 30);
    ctx.lineTo(30, 20);
    ctx.fill();
    ctx.rotate(jaw);
    ctx.beginPath();
    ctx.moveTo(20, 10);
    ctx.lineTo(112, 22);
    ctx.lineTo(100, 40);
    ctx.lineTo(10, 38);
    ctx.fill();
    ctx.restore();
    // horns
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 22 - 10, 220);
      ctx.lineTo(cx + s * 46 - 30, 140);
      ctx.lineTo(cx + s * 40, 225);
      ctx.fill();
    }
    // spikes down the back
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 70 + i * 6, 430 + i * 40);
      ctx.lineTo(cx - 120 + i * 4, 450 + i * 40);
      ctx.lineTo(cx - 80 + i * 6, 470 + i * 40);
      ctx.fill();
    }
  });

/** sneaky thief: crouched, one arm reaching, sack of cash over the shoulder ($ cut out) */
export const thiefShadow = (reach = 1): THREE.Texture =>
  makeTexture(`sh-thief-${Math.round(reach * 4)}`, W, H, (ctx) => {
    begin(ctx, 5);
    const cx = W / 2 - 40;
    ctx.save();
    ctx.translate(cx, 420);
    ctx.rotate(0.22);
    ctx.fillRect(-70, -110, 140, 200);
    ctx.fillRect(-58, -240, 124, 120);
    ctx.restore();
    // mask brim / hood
    limb(ctx, [[cx - 20, 205], [cx + 120, 215]], 22);
    // legs (sneaking stride)
    limb(ctx, [[cx - 30, 500], [cx - 120, 620], [cx - 110, 745]], 58);
    limb(ctx, [[cx + 40, 500], [cx + 120, 630], [cx + 170, 745]], 58);
    // reaching arm
    limb(ctx, [[cx + 70, 360], [cx + 170 + reach * 60, 400 - reach * 20]], 50);
    // grabbing fingers
    for (let i = 0; i < 3; i++) limb(ctx, [[cx + 220 + reach * 60, 385 - reach * 20 + i * 12], [cx + 250 + reach * 60, 372 - reach * 20 + i * 16]], 12);
    // sack over shoulder
    limb(ctx, [[cx - 60, 330], [cx - 110, 260]], 40);
    blob(ctx, cx - 160, 230, 92, 98);
    ctx.beginPath();
    ctx.moveTo(cx - 160, 125);
    ctx.lineTo(cx - 190, 100);
    ctx.lineTo(cx - 130, 100);
    ctx.fill();
    ctx.filter = "none";
    ctx.fillStyle = "#000";
    ctx.font = "bold 120px Arial";
    ctx.textAlign = "center";
    ctx.fillText("$", cx - 160, 270);
  });

/** a big question mark (the viewer's "shadow") */
export const questionShadow = (): THREE.Texture =>
  makeTexture("sh-question", W, H, (ctx) => {
    begin(ctx, 4);
    ctx.font = "bold 640px Arial Black, Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("?", W / 2, H - 10);
  });

/** knight with sword & shield (for passers-by at sunset) */
export const knightShadow = (): THREE.Texture =>
  makeTexture("sh-knight", W, H, (ctx) => {
    begin(ctx, 5);
    const cx = W / 2;
    ctx.fillRect(cx - 75, 300, 150, 200);
    ctx.fillRect(cx - 60, 160, 120, 130);
    ctx.beginPath();
    ctx.moveTo(cx - 10, 160);
    ctx.lineTo(cx + 30, 90);
    ctx.lineTo(cx + 40, 160);
    ctx.fill();
    limb(ctx, [[cx - 35, 500], [cx - 45, 740]], 64);
    limb(ctx, [[cx + 35, 500], [cx + 45, 740]], 64);
    blob(ctx, cx - 130, 390, 70, 95);
    limb(ctx, [[cx + 100, 330], [cx + 140, 420]], 50);
    limb(ctx, [[cx + 140, 430], [cx + 190, 120]], 22);
    limb(ctx, [[cx + 105, 420], [cx + 180, 410]], 18);
  });

/** cat-shaped shadow (passer-by) */
export const catShadow = (): THREE.Texture =>
  makeTexture("sh-cat", W, H, (ctx) => {
    begin(ctx, 4);
    const cx = W / 2;
    blob(ctx, cx, 600, 120, 150);
    blob(ctx, cx, 400, 95, 85);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 30, 340);
      ctx.lineTo(cx + s * 85, 250);
      ctx.lineTo(cx + s * 95, 370);
      ctx.fill();
    }
    limb(ctx, [[cx + 100, 700], [cx + 220, 640], [cx + 210, 520]], 34);
  });
