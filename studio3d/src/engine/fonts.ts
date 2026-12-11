// Loads the caption / sign font before anything is drawn.
import { continueRender, delayRender, staticFile } from "remotion";

let loaded = false;
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  const handle = delayRender("Loading Luckiest Guy font");
  const face = new FontFace("Luckiest Guy", `url(${staticFile("fonts/LuckiestGuy.woff2")})`);
  const hand = new FontFace("Patrick Hand", `url(${staticFile("fonts/PatrickHand.woff2")})`);
  Promise.all([face.load(), hand.load()])
    .then(([a, b]) => {
      document.fonts.add(a);
      document.fonts.add(b);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
