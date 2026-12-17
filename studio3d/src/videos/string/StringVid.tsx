// "In this world, a glowing string connects your heart to your best friend." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const STRING_SPEC: TownSpec = {
  audio: "string/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Street"], [3.8, S.S02, "Mom"], [6.2, S.S03, "Fridge"], [7.95, S.S04, "Window"], [10.85, S.S05, "Town"],
    [13.85, S.S06, "Nobody"], [15.5, S.S07, "Followed"], [17.3, S.S08, "Shelter"], [20.95, S.S09, "End"], [22.75, S.S10, "Dog"],
    [24.6, S.S11, "Years"], [27.3, S.S12, "Bed"], [29.9, S.S13, "Comment"],
  ],
  booms: [[2.87, 0.3], [9.98, 0.35], [14.73, 0.3], [19.11, 0.4], [23.23, 0.45], [26.5, 0.35], [30.02, 0.3]],
  flashes: [[19.11, "#9fd8ff"], [23.23, "#ffffff"]],
  hot: ["WORLD", "GLOWING", "STRING", "HEART", "BEST", "FRIEND", "MOM", "PINK", "DAD'S", "FRIDGE", "BROTHER'S", "WINDOW", "STREET", "SCHOOL", "TOWN", "NOBODY", "ENDED", "NIGHT", "FOLLOWED", "DARK", "SHELTER", "END", "DOG", "WAITING", "ALONE", "THREE", "YEARS", "SLEEPS", "BED", "COMMENT", "YOUR"],
  cta: { at: 30.0, l1: "WHO'S AT THE END OF", l2: "*YOUR STRING*", accent: "#4cc9f0", dots: ["#ff5fa2", "#ffd23f", "#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const STRING_DURATION_S = 32.6;
export const StringVideo: React.FC = () => <TownVideo spec={STRING_SPEC} />;
