// "In this world, you are as tall as you feel." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const TALL_SPEC: TownSpec = {
  audio: "tall/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Rule"], [2.33, S.S02, "Bully"], [4.65, S.S03, "Pencil"], [7.02, S.S04, "Laugh"], [9.4, S.S05, "Crawl"],
    [11.75, S.S06, "Gaga"], [12.62, S.S07, "BestFriend"], [14.6, S.S08, "Smile"], [16.11, S.S09, "Grew"], [17.83, S.S10, "School"],
    [19.61, S.S11, "Pocket"], [21.81, S.S12, "Comment"],
  ],
  booms: [[0.94, 0.3], [3.31, 0.4], [16.14, 0.3], [16.52, 0.3], [16.98, 0.45], [18.21, 0.5], [21.81, 0.3]],
  flashes: [[16.14, "#fff1c4"], [16.98, "#ffe08a"], [18.21, "#ffffff"]],
  hot: ["WORLD", "TALL", "FEEL", "BULLY", "TEN", "FEET", "NEW", "GIRL?", "PENCIL", "LAUGHS", "TEACHER", "BABY", "SISTER", "GOO", "GAGA", "BEST", "FRIEND", "SMILED", "GREW", "TALLER", "SCHOOL", "BULLY?", "POCKET", "COMMENT", "YOU"],
  cta: { at: 21.9, l1: "HOW TALL DO", l2: "*YOU FEEL?*", accent: "#b15cff", dots: ["#b15cff", "#ffd23f", "#4cc9f0", "#06d6a0", "#ff5fa2", "#ff9f1c"] },
};
export const TALL_DURATION_S = 24.2;
export const TallVideo: React.FC = () => <TownVideo spec={TALL_SPEC} />;
