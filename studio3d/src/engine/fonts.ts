// Loads the caption / sign font before anything is drawn.
import { continueRender, delayRender, staticFile } from "remotion";

let loaded = false;
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  const handle = delayRender("Loading Luckiest Guy font");
  const face = new FontFace("Luckiest Guy", `url(${staticFile("fonts/LuckiestGuy.woff2")})`);
  face
    .load()
    .then(() => {
      document.fonts.add(face);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
