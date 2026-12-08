// HD cast (CharacterHD). Shared across videos.
import type { LookHD } from "./CharacterHD";

const L = (l: LookHD) => l;

export const castHD = {
  dad: L({ skin: "#e3a77f", shirt: "#1d1e24", sleeves: "short", pants: "#2d3a52", shoes: "#f2f2f2", hair: "short", hairColor: "#2b1a10", decal: "dad", beard: true, sunglasses: true, size: 1, head: 1, iris: "#3b2a1a" }),
  dadHome: L({ skin: "#e3a77f", shirt: "#7a2f2f", pattern: "plaid", sleeves: "long", pants: "#2d3a52", shoes: "#f2f2f2", hair: "short", hairColor: "#2b1a10", decal: "none", beard: true, size: 1, head: 1, iris: "#3b2a1a" }),
  strongSon: L({ skin: "#f1c48f", shirt: "#d62828", sleeves: "short", pants: "#2f4f86", shoes: "#111111", hair: "spiky", hairColor: "#3f2614", decal: "muscle", size: 0.82, head: 1.12, iris: "#2e6fb5", freckles: true }),
  kid5: L({ skin: "#f1c48f", shirt: "#ffb703", sleeves: "short", pants: "#3a86ff", shoes: "#e63946", hair: "spiky", hairColor: "#3f2614", decal: "none", size: 0.56, head: 1.32, iris: "#2e6fb5", freckles: true }),
  mom: L({ skin: "#eab896", shirt: "#4f9d8f", sleeves: "long", pants: "#3b3b52", shoes: "#ffffff", hair: "long", hairColor: "#6b3e1f", decal: "none", lashes: true, lips: "#c2525e", size: 0.96, head: 1, iris: "#3f7f4f", pony: true }),
  teacher: L({ skin: "#f2cfb1", shirt: "#d8d2c4", sleeves: "long", pants: "#4b3a2a", shoes: "#2a1d14", hair: "bun", hairColor: "#9e9e9e", decal: "none", lashes: true, lips: "#a8505a", size: 0.98, head: 1, iris: "#5a6b7a", jacket: "#6b4f7a", sunglasses: false }),
  promGirl: L({ skin: "#c68642", shirt: "#ff8fb8", sleeves: "short", pants: "#ff8fb8", shoes: "#ffffff", hair: "long", hairColor: "#1f130b", decal: "flower", lashes: true, lips: "#c94b6d", size: 0.8, head: 1.1, iris: "#3b2414" }),
  soldier: L({ skin: "#d9a27a", shirt: "#556b3a", pattern: "camo", sleeves: "long", pants: "#4b5a32", shoes: "#2b2219", hair: "short", hairColor: "#1b120c", decal: "none", hat: "helmet", size: 1, head: 1, bulk: 1.1, iris: "#3b2a1a" }),
  general: L({ skin: "#e8b48f", shirt: "#4a5a34", sleeves: "long", pants: "#3e4b2c", shoes: "#111111", hair: "short", hairColor: "#d8d8d8", decal: "none", hat: "general", medals: true, beard: true, size: 1.02, head: 1, bulk: 1.15, iris: "#5a6b7a", tie: "#2e3a22" }),
  sonGeneral: L({ skin: "#f1c48f", shirt: "#4a5a34", sleeves: "long", pants: "#3e4b2c", shoes: "#111111", hair: "spiky", hairColor: "#3f2614", decal: "none", hat: "general", medals: true, size: 0.82, head: 1.12, iris: "#2e6fb5", freckles: true, sunglasses: true, tie: "#2e3a22" }),
  newDad: L({ skin: "#e3a77f", shirt: "#1d3557", sleeves: "short", pants: "#2b2d42", shoes: "#111111", hair: "short", hairColor: "#2b1a10", hat: "chef", decal: "chef", size: 1.22, head: 0.96, bulk: 1.18, iris: "#3f7fb5", beard: false }),
  artKid: L({ skin: "#f1c48f", shirt: "#2a9d8f", sleeves: "short", pants: "#264653", shoes: "#e76f51", hair: "spiky", hairColor: "#3f2614", decal: "none", size: 0.82, head: 1.12, iris: "#2e6fb5", freckles: true, pattern: "stripes" }),
  guard: L({ skin: "#c68642", shirt: "#1d3557", sleeves: "long", pants: "#14213d", shoes: "#111111", hair: "cap", hairColor: "#14213d", decal: "none", size: 1, head: 1, bulk: 1.15, iris: "#3b2414", tie: "#111111" }),
  cloneKid: L({ skin: "#f1c48f", shirt: "#f77f00", sleeves: "short", pants: "#2b4c7e", shoes: "#ffffff", hair: "spiky", hairColor: "#c98b2b", decal: "star", size: 0.82, head: 1.12, iris: "#2e6fb5", freckles: true }),
  grandma: L({ skin: "#f2cfb1", shirt: "#f4ecdf", sleeves: "long", pants: "#5b4a6b", shoes: "#3a2a20", hair: "bun", hairColor: "#ececec", decal: "none", lashes: true, lips: "#c46b7a", size: 0.9, head: 1.02, iris: "#5a7a9a", jacket: "#d77a9a" }),
  liarKid: L({ skin: "#eab38a", shirt: "#7b2cbf", sleeves: "short", pants: "#3a3f58", shoes: "#ffd23f", hair: "spiky", hairColor: "#2b1a10", decal: "none", size: 0.82, head: 1.12, iris: "#3b7a3f", freckles: true }),
  reporter: L({ skin: "#d9a27a", shirt: "#ffffff", sleeves: "long", pants: "#22303f", shoes: "#111111", hair: "short", hairColor: "#5a5a5a", decal: "none", size: 1, head: 1, iris: "#3b2a1a", jacket: "#22303f", tie: "#c1121f" }),
  leo: L({ skin: "#f1c48f", shirt: "#118ab2", sleeves: "short", pants: "#2b2d42", shoes: "#ef476f", hair: "spiky", hairColor: "#1f130b", decal: "star", size: 0.82, head: 1.12, iris: "#7a4a1f", freckles: true }),
  baby: L({ skin: "#f6cfae", shirt: "#ffafcc", sleeves: "short", pants: "#ffafcc", shoes: "#ffffff", hair: "baby", hairColor: "#c98b2b", decal: "heart", size: 0.42, head: 1.55, iris: "#3f7fb5", lashes: true }),
  bully: L({ skin: "#e0ac69", shirt: "#c1121f", sleeves: "long", pants: "#1b1b1b", shoes: "#f2f2f2", hair: "cap", hairColor: "#111111", decal: "none", size: 1.02, head: 1, bulk: 1.3, iris: "#3b2a1a" }),
  nerd: L({ skin: "#c68642", shirt: "#f4f1de", sleeves: "long", pants: "#5a6b7a", shoes: "#3a2a20", hair: "short", hairColor: "#1b120c", decal: "none", size: 0.8, head: 1.12, iris: "#2b1a10", tie: "#2a9d8f", braces: true }),
  classmate: L({ skin: "#8d5524", shirt: "#3a86ff", sleeves: "short", pants: "#333333", shoes: "#ffffff", hair: "short", hairColor: "#0d0905", decal: "none", size: 0.8, head: 1.1, iris: "#2b1a10", pattern: "stripes" }),
};
