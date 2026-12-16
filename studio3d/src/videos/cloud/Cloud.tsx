// "In this town, everyone has a little cloud over their head." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const CLOUD_SPEC: TownSpec = {
  audio: "cloud/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.C01, "Clouds"], [3.37, S.C02, "Sun"], [5.37, S.C03, "MineMom"], [8.0, S.C04, "Dog"], [12.06, S.C05, "Brother"],
    [15.1, S.C06, "Birthday"], [16.21, S.C07, "Beach"], [17.71, S.C08, "Umbrella"], [20.61, S.C09, "Window"], [23.62, S.C10, "Photo"],
    [25.78, S.C11, "Away"], [29.14, S.C12, "Counted"], [32.25, S.C13, "Knock"], [34.52, S.C14, "Dad"], [35.9, S.C15, "Stopped"],
    [38.4, S.C16, "Rainbow"], [41.12, S.C17, "Comment"],
  ],
  booms: [[1.67, 0.25], [14.41, 0.3], [34.63, 0.45], [39.69, 0.45]],
  flashes: [[34.63, "#fff1d6"], [39.69, "#ffe6f4"]],
  hot: ["TOWN", "CLOUD", "HAPPY", "SUN", "SUNNY", "RAINBOW", "DOG'S", "CARPET", "BROTHER'S", "RAINS", "DAY", "BIRTHDAY", "BEACH", "UMBRELLA", "WINDOW", "PHOTO", "DAD", "YEAR", "DAYS", "KNOCKED", "STOPPED", "RAINING", "FIRST", "YOUR"],
  cta: { at: 41.3, l1: "WHAT WOULD YOUR", l2: "*CLOUD* DO TODAY?", accent: "#9fd8ff", dots: ["#ffd23f", "#9fd8ff", "#ff8fab", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const CLOUD_DURATION_S = 43.1;
export const CloudVideo: React.FC = () => <TownVideo spec={CLOUD_SPEC} />;
