// "In this world, your backpack is as heavy as your worries." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const BACKPACK_SPEC: TownSpec = {
  audio: "backpack/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Street"], [2.95, S.S02, "Peanut"], [5.55, S.S03, "Taxes"], [7.2, S.S04, "Dragged"], [10.8, S.S05, "Cracked"],
    [11.65, S.S06, "Nobody"], [13.7, S.S07, "Asked"], [15.4, S.S08, "Friend"], [17.8, S.S09, "Strap"], [19.6, S.S10, "Lighter"],
    [21.6, S.S11, "Class"], [23.5, S.S12, "Tiny"], [26.0, S.S13, "Comment"],
  ],
  booms: [[2.08, 0.3], [9.13, 0.4], [10.94, 0.55], [16.61, 0.35], [18.73, 0.3], [21.9, 0.4], [25.0, 0.4], [26.1, 0.3]],
  flashes: [[10.94, "#ffffff"], [20.58, "#fff3b0"], [25.0, "#ffd1e6"]],
  hot: ["WORLD", "BACKPACK", "HEAVY", "WORRIES", "BABY", "SISTER'S", "PEANUT", "DAD'S?", "TAXES", "NEW", "KID", "DRAGGED", "FLOOR", "CRACKED", "TILES", "NOBODY", "ASKED", "WRONG", "SINGLE", "FRIEND", "ONE", "STRAP", "LIGHTER", "WHOLE", "CLASS", "GRABBED", "PEANUT", "TOO", "COMMENT", "HEAVY", "YOUR"],
  cta: { at: 26.1, l1: "HOW HEAVY IS", l2: "*YOUR BACKPACK*", accent: "#ffbe0b", dots: ["#ff5fa2", "#ffd23f", "#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const BACKPACK_DURATION_S = 28.8;
export const BackpackVideo: React.FC = () => <TownVideo spec={BACKPACK_SPEC} />;
