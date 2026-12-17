// "In this world, every time you say sorry, a flower grows on your head." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const SORRY_SPEC: TownSpec = {
  audio: "sorry/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Street"], [1.25, S.S02, "Bump"], [4.2, S.S03, "Garden"], [6.35, S.S04, "Bald"], [7.6, S.S05, "Never"],
    [10.0, S.S06, "Crawl"], [12.3, S.S07, "Gaga"], [13.25, S.S08, "SayIt"], [14.55, S.S09, "Breath"], [16.8, S.S10, "Said"],
    [18.25, S.S11, "Hundred"], [21.1, S.S12, "Door"], [23.0, S.S13, "Bees"], [25.0, S.S14, "Comment"],
  ],
  booms: [[2.29, 0.3], [6.71, 0.35], [13.62, 0.3], [17.02, 0.4], [20.33, 0.5], [25.09, 0.3]],
  flashes: [[17.02, "#ffd1e6"], [20.33, "#fff3b0"]],
  hot: ["WORLD", "SORRY", "FLOWER", "HEAD", "MOM", "GARDEN", "DAD?", "BALD", "NEVER", "ONCE", "BABY", "SISTER", "GOO", "GAGA", "SAY", "MOM", "BREATH", "SAID", "ONE", "TEN", "HUNDRED", "DOOR", "BEES", "EVERYWHERE", "COMMENT", "FLOWERS", "YOU"],
  cta: { at: 25.1, l1: "COMMENT HOW MANY", l2: "*FLOWERS*", accent: "#ff5fa2", dots: ["#ff5fa2", "#ffd23f", "#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const SORRY_DURATION_S = 28.0;
export const SorryVideo: React.FC = () => <TownVideo spec={SORRY_SPEC} />;
