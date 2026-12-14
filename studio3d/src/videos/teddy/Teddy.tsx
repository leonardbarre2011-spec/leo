// "In this town, your teddy bear guards you while you sleep." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const TEDDY_SPEC: TownSpec = {
  audio: "teddy/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.Y01, "Guards"], [3.0, S.Y02, "Monster"], [4.8, S.Y03, "Ninja"], [7.85, S.Y04, "RanAway"], [11.2, S.Y05, "NoTeddy"],
    [13.45, S.Y06, "Baby"], [15.45, S.Y07, "Scared"], [17.55, S.Y08, "Outside"], [20.7, S.Y09, "Footsteps"], [22.6, S.Y10, "Looked"],
    [24.5, S.Y11, "Dark"], [26.65, S.Y12, "Dad"], [28.4, S.Y13, "Pan"], [30.85, S.Y14, "Since"], [33.5, S.Y15, "HisTeddy"],
    [35.3, S.Y16, "Comment"],
  ],
  booms: [[0.83, 0.25], [20.77, 0.3], [27.11, 0.45], [29.67, 0.3], [34.23, 0.45]],
  flashes: [[27.11, "#fff1d6"], [34.23, "#ffe6c8"]],
  hot: ["TOWN", "TEDDY", "GUARDS", "SLEEP", "MONSTER", "FIGHTS", "BRAVE", "NINJA", "RAN", "AWAY", "BROTHER", "BABY", "SCARED", "DOOR", "FOOTSTEPS", "BREATHING", "LOOKED", "DARK", "DAD", "PAJAMAS", "FRYING", "PAN", "YOUR"],
  cta: { at: 35.5, l1: "WOULD YOUR DAD", l2: "*GUARD YOU* TOO?", accent: "#ffbf69", dots: ["#b07a4a", "#5e60ce", "#ffd6a5", "#ff8fab", "#9fd8ff", "#ffd23f"] },
};
export const TEDDY_DURATION_S = 37.7;
export const TeddyVideo: React.FC = () => <TownVideo spec={TEDDY_SPEC} />;
