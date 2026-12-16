// "In this town, if you write a wish on a paper boat… it comes true." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const BOATS_SPEC: TownSpec = {
  audio: "boats/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.B01, "Wish"], [4.37, S.B02, "True"], [5.76, S.B03, "Puppy"], [7.73, S.B04, "Hair"], [9.35, S.B05, "Back"],
    [11.89, S.B06, "Sends"], [14.6, S.B07, "Nothing"], [16.77, S.B08, "Caught"], [19.02, S.B09, "Opened"], [20.39, S.B10, "Goal"],
    [23.08, S.B11, "Scored"], [25.79, S.B12, "Sad"], [29.25, S.B13, "Followed"], [32.1, S.B14, "Hundreds"], [34.42, S.B15, "Me"],
    [36.87, S.B16, "Comment"],
  ],
  booms: [[4.69, 0.3], [24.44, 0.35], [32.1, 0.45], [35.85, 0.45]],
  flashes: [[32.1, "#fff1d6"], [35.85, "#ffe6c8"]],
  hot: ["TOWN", "WISH", "PAPER", "BOAT", "RIVER", "TRUE", "PUPPY", "HAIR", "BACK", "BROTHER", "DAY", "NOTHING", "CAUGHT", "OPENED", "GOAL", "SCORED", "FIRST", "SAD", "ANYMORE", "FOLLOWED", "END", "HUNDREDS", "BOATS", "ME", "YOU"],
  cta: { at: 37.05, l1: "WHAT WOULD", l2: "*YOU* WISH FOR?", accent: "#ffd23f", dots: ["#fffdf5", "#ffd23f", "#9fd8ff", "#ff8fab", "#06d6a0", "#b15cff"] },
};
export const BOATS_DURATION_S = 38.6;
export const BoatsVideo: React.FC = () => <TownVideo spec={BOATS_SPEC} />;
