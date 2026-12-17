// Usage: node scripts/stills.mjs <compositionId> <outDir> <frame> [frame...]
// Bundles once, renders several stills (for quick visual checks).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [id, outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, chromiumOptions: { gl: "swangle" }, timeoutInMilliseconds: 300000 });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({
    serveUrl,
    composition,
    frame: Number(f),
    output: path.join(outDir, `${id}-${String(f).padStart(4, "0")}.jpeg`),
    imageFormat: "jpeg",
    jpegQuality: 85,
    timeoutInMilliseconds: 300000,
    chromiumOptions: { gl: "swangle" },
  });
  console.log(`frame ${f} ${(Date.now() - t0) / 1000}s`);
}
