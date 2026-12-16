// "In this town, the ice cream truck only stops for kids who did something kind." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const TRUCK_SPEC: TownSpec = {
  audio: "truck/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.T01, "Truck"], [4.75, S.T02, "Teacher"], [7.04, S.T03, "Dad"], [8.51, S.T04, "Never"], [10.41, S.T05, "Midnight"],
    [13.23, S.T06, "Lights"], [15.31, S.T07, "Sneaks"], [17.54, S.T08, "Followed"], [19.23, S.T09, "Park"], [21.73, S.T10, "Dark"],
    [22.54, S.T11, "Cats"], [24.31, S.T12, "Every"], [26.68, S.T13, "Feeding"], [29.46, S.T14, "Nobody"], [31.33, S.T15, "Scoop"],
    [34.46, S.T16, "Comment"],
  ],
  booms: [[1.36, 0.25], [11.24, 0.3], [22.54, 0.45], [33.38, 0.45]],
  flashes: [[22.54, "#fff6c8"], [33.38, "#ffe6f4"]],
  hot: ["TOWN", "ICE", "CREAM", "TRUCK", "KIND", "TEACHER", "DAD", "NEVER", "MIDNIGHT", "HOUSE", "MUSIC", "LIGHTS", "BROTHER", "SNEAKS", "FOLLOWED", "PARK", "DARK", "CATS", "PUPPIES", "BUNNIES", "LOST", "ANIMAL", "FEEDING", "NOBODY", "SCOOP", "YOU"],
  cta: { at: 34.65, l1: "WHICH ANIMAL", l2: "WOULD *YOU* FEED?", accent: "#ff8fab", dots: ["#ffb3c6", "#c7f9cc", "#9fd8ff", "#fff1a8", "#ff8fab", "#b15cff"] },
};
export const TRUCK_DURATION_S = 36.6;
export const TruckVideo: React.FC = () => <TownVideo spec={TRUCK_SPEC} />;
