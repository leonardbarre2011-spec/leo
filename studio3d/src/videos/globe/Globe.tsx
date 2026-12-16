// "In this town, every house has a snow globe of itself." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const GLOBE_SPEC: TownSpec = {
  audio: "globe/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.G01, "Globe"], [3.27, S.G02, "Shake"], [5.13, S.G03, "Christmas"], [7.33, S.G04, "Dad"], [8.87, S.G05, "Car"],
    [11.69, S.G06, "Morning"], [15.08, S.G07, "OnlyOurs"], [17.58, S.G08, "NoSchool"], [19.04, S.G09, "Mom"], [21.0, S.G10, "Hid"],
    [23.08, S.G11, "Tiptoed"], [26.56, S.G12, "Brother"], [28.51, S.G13, "Shook"], [30.83, S.G14, "Whisper"], [33.4, S.G15, "Kids"],
    [35.38, S.G16, "NeverTold"], [37.77, S.G17, "Comment"],
  ],
  booms: [[1.71, 0.25], [14.13, 0.3], [27.21, 0.45], [36.52, 0.45]],
  flashes: [[27.21, "#dff0ff"], [36.52, "#fff1d6"]],
  hot: ["TOWN", "SNOW", "GLOBE", "SHAKE", "SNOWS", "CHRISTMAS", "DAD", "BURIED", "CAR", "WEEK", "MORNING", "ONLY", "SCHOOL", "FIVE", "CONFUSED", "HID", "SIX", "TIPTOED", "BROTHER", "HANDS", "WHISPERED", "NOBODY", "MEAN", "KNEW", "NEVER", "ANYONE", "YOUR"],
  cta: { at: 37.95, l1: "WOULD YOUR SIBLING", l2: "DO *THIS* FOR YOU?", accent: "#9fd8ff", dots: ["#ffffff", "#9fd8ff", "#cdeac0", "#ffc8dd", "#fff1a8", "#e0c3fc"] },
};
export const GLOBE_DURATION_S = 40.2;
export const GlobeVideo: React.FC = () => <TownVideo spec={GLOBE_SPEC} />;
