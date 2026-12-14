// "In this town, on your birthday, it rains candy… but never on my brother's." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const CANDY_SPEC: TownSpec = {
  audio: "candy/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.C01, "Rain"], [2.6, S.C02, "OnlyYou"], [4.8, S.C03, "Gummy"], [7.15, S.C04, "Choc"], [9.05, S.C05, "Broccoli"],
    [12.6, S.C06, "Nothing"], [16.3, S.C07, "EveryYear"], [17.55, S.C08, "Forgot"], [19.9, S.C09, "Watched"], [21.9, S.C10, "Midnight"],
    [24.35, S.C11, "LastHouse"], [27.8, S.C12, "OldLady"], [32.2, S.C13, "Opened"], [34.1, S.C14, "Birthdays"], [37.45, S.C15, "Gave"],
    [39.1, S.C16, "Fifty"], [43.4, S.C17, "Sky"], [45.45, S.C18, "Him"], [47.35, S.C19, "Comment"],
  ],
  booms: [[1.64, 0.35], [14.58, 0.3], [37.67, 0.35], [41.83, 0.5], [46.35, 0.45]],
  flashes: [[1.64, "#fff0fb"], [37.67, "#ffe08a"], [41.83, "#ffffff"], [46.35, "#ffd6f0"]],
  hot: ["TOWN", "BIRTHDAY", "CANDY", "YOU", "GUMMY", "BEARS", "CHOCOLATE", "BROCCOLI", "NOTHING", "DROP", "FORGOT", "MIDNIGHT", "JAR", "LIGHTS", "ALONE", "BIRTHDAYS", "GAVE", "FIFTY", "SKY", "TOO", "YOUR"],
  cta: { at: 47.5, l1: "WHAT WOULD", l2: "*YOUR* BIRTHDAY RAIN?", accent: "#ff70c8" },
};
export const CANDY_DURATION_S = 49.6;
export const Candy: React.FC = () => <TownVideo spec={CANDY_SPEC} />;
