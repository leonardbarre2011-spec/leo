// "In this town, the moon follows the saddest kid home." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const MOON_SPEC: TownSpec = {
  audio: "moon/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.M01, "Follows"], [2.85, S.M02, "Lily"], [5.9, S.M03, "Dad"], [10.4, S.M04, "Brother"], [12.7, S.M05, "Month"],
    [15.6, S.M06, "Pancakes"], [18.4, S.M07, "Nothing"], [21.0, S.M08, "Followed"], [23.1, S.M09, "Hill"], [25.3, S.M10, "Sat"],
    [26.9, S.M11, "CameDown"], [29.8, S.M12, "Understood"], [31.4, S.M13, "Wasnt"], [33.45, S.M14, "Company"], [35.3, S.M15, "Saddest"],
    [37.5, S.M16, "Moon"], [39.0, S.M17, "Comment"],
  ],
  booms: [[0.73, 0.25], [11.92, 0.3], [27.55, 0.4], [34.19, 0.3], [37.88, 0.45]],
  flashes: [[27.55, "#fff6d6"], [37.88, "#fffbe8"]],
  hot: ["TOWN", "MOON", "SADDEST", "LILY", "GOLDFISH", "DAD", "LOST", "BROTHER", "NEVER", "MONTH", "PANCAKES", "PUPPY", "NOTHING", "FOLLOWED", "HILL", "GRASS", "UNDERSTOOD", "COMPANY", "SIT"],
  cta: { at: 39.15, l1: "WOULD YOU SIT", l2: "WITH *THE MOON*?", accent: "#fff1a8", dots: ["#fff1a8", "#ffd23f", "#9fd8ff", "#b15cff", "#ff70c8", "#ffffff"] },
};
export const MOON_DURATION_S = 41.0;
export const Moon: React.FC = () => <TownVideo spec={MOON_SPEC} />;
