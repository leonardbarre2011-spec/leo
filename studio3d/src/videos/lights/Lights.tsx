// "In this town, when someone is kind to you, a light turns on in your house." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const LIGHTS_SPEC: TownSpec = {
  audio: "lights/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Rule"], [4.17, S.S02, "OurHouse"], [5.38, S.S03, "Space"], [7.0, S.S04, "Dad"], [8.96, S.S05, "Dog"],
    [10.42, S.S06, "Dark"], [12.06, S.S07, "Gray"], [13.6, S.S08, "Twenty"], [15.23, S.S09, "Cookies"], [17.72, S.S10, "Knock"],
    [18.86, S.S11, "LitUp"], [21.36, S.S12, "Street"], [23.44, S.S13, "Brightest"], [25.81, S.S14, "Comment"],
  ],
  booms: [[2.21, 0.3], [6.02, 0.4], [11.38, 0.3], [17.86, 0.35], [20.04, 0.5], [24.44, 0.45], [25.81, 0.3]],
  flashes: [[6.02, "#fff1c4"], [20.04, "#ffe08a"], [24.44, "#ffd27a"]],
  hot: ["TOWN", "KIND", "LIGHT", "HOUSE", "BRIGHT", "SPACE", "DAD", "HIM", "DOG", "DARK", "MISTER", "GRAY'S", "TWENTY", "YEARS", "COOKIES", "PORCH", "KNOCKED", "WINDOW", "EVERY", "STREET", "BRIGHTEST", "TOWN", "COMMENT", "YOUR", "LIGHTS"],
  cta: { at: 25.9, l1: "WHO TURNS ON", l2: "*YOUR LIGHTS?*", accent: "#ffd23f", dots: ["#ffd23f", "#ff4d6d", "#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const LIGHTS_DURATION_S = 28.0;
export const LightsVideo: React.FC = () => <TownVideo spec={LIGHTS_SPEC} />;
