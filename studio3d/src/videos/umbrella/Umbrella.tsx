// "In this world, your umbrella only opens if someone loves you." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const UMBRELLA_SPEC: TownSpec = {
  audio: "umbrella/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Rule"], [3.83, S.S02, "Mom"], [5.63, S.S03, "DadSoaked"], [6.6, S.S04, "Dog"], [8.85, S.S05, "School"],
    [10.44, S.S06, "Never"], [12.44, S.S07, "Alone"], [15.19, S.S08, "WalkOver"], [16.69, S.S09, "Held"], [19.04, S.S10, "Click"],
    [21.14, S.S11, "Opened"], [23.29, S.S12, "Together"], [24.96, S.S13, "Sunny"], [26.14, S.S14, "Comment"],
  ],
  booms: [[2.62, 0.3], [10.9, 0.3], [16.77, 0.3], [20.29, 0.5], [21.21, 0.35], [26.14, 0.3]],
  flashes: [[20.29, "#bdf2ff"], [4.83, "#ffd1e6"]],
  hot: ["WORLD", "UMBRELLA", "OPENS", "LOVES", "MOM", "DAD'S?", "DOG", "NEW", "KID", "NEVER", "RAIN", "ALONE", "TODAY", "HELD", "CLICK", "OPENED", "FIRST", "EVER", "TOGETHER", "SUNNY", "COMMENT", "YOUR"],
  cta: { at: 26.2, l1: "WHO OPENS", l2: "*YOUR UMBRELLA?*", accent: "#4cc9f0", dots: ["#ff4d6d", "#4cc9f0", "#ffd23f", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const UMBRELLA_DURATION_S = 28.2;
export const UmbrellaVideo: React.FC = () => <TownVideo spec={UMBRELLA_SPEC} />;
