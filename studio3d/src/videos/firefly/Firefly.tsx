// "In this town, every kid gets a firefly when they're born." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const FIREFLY_SPEC: TownSpec = {
  audio: "firefly/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.F01, "Fireflies"], [3.44, S.F02, "Brave"], [5.08, S.F03, "Slide"], [7.46, S.F04, "Spider"], [11.44, S.F05, "Never"],
    [15.19, S.F06, "Scaredy"], [17.5, S.F07, "Lost"], [19.71, S.F08, "Storm"], [21.98, S.F09, "Dark"], [23.61, S.F10, "Light"],
    [26.74, S.F11, "Brother"], [29.21, S.F12, "Moon"], [32.1, S.F13, "Himself"], [33.98, S.F14, "Me"], [35.92, S.F15, "Comment"],
  ],
  booms: [[1.56, 0.25], [20.92, 0.4], [27.15, 0.45], [31.21, 0.4], [34.65, 0.45]],
  flashes: [[20.92, "#dfe8ff"], [31.21, "#fff6c8"], [34.65, "#ffeec8"]],
  hot: ["TOWN", "FIREFLY", "BORN", "GLOWS", "BRAVE", "SLIDE", "DAD'S", "SPIDER", "BROTHER'S", "NEVER", "ONCE", "SCAREDY", "CAT", "LOST", "WOODS", "DARK", "STORM", "LIGHT", "CLOSER", "BROTHER", "RAIN", "BRIGHTER", "MOON", "HIMSELF", "ME", "YOUR"],
  cta: { at: 36.1, l1: "WHEN WOULD YOUR", l2: "*FIREFLY* GLOW?", accent: "#d8ff5c", dots: ["#d8ff5c", "#ffd23f", "#06d6a0", "#2ec4ff", "#ff70c8", "#ff9f1c"] },
};
export const FIREFLY_DURATION_S = 37.8;
export const FireflyVideo: React.FC = () => <TownVideo spec={FIREFLY_SPEC} />;
