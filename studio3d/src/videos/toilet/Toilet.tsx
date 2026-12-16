// "In my world, we live at the bottom of a giant's toilet." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const TOILET_SPEC: TownSpec = {
  audio: "toilet/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.W01, "World"], [3.13, S.W02, "Lid"], [5.92, S.W03, "Light"], [8.42, S.W04, "Rule"], [10.27, S.W05, "Noise"],
    [11.63, S.W06, "Giant"], [13.87, S.W07, "Lookout"], [16.81, S.W08, "Heights"], [19.27, S.W09, "Bakery"], [23.5, S.W10, "Sister"],
    [26.27, S.W11, "Once"], [27.31, S.W12, "Party"], [30.83, S.W13, "Cake"], [33.81, S.W14, "Sneezed"], [35.4, S.W15, "Achoo"],
    [36.6, S.W16, "Opened"], [37.9, S.W17, "Eye"], [39.69, S.W18, "Button"], [42.1, S.W19, "Bell"], [44.87, S.W20, "Waved"],
    [46.73, S.W21, "Gaga"], [48.07, S.W22, "Duck"], [51.04, S.W23, "Lifted"], [54.1, S.W24, "Castle"], [57.31, S.W25, "Mom"],
    [59.77, S.W26, "Found"],
  ],
  booms: [[2.27, 0.25], [10.67, 0.3], [35.4, 0.5], [36.88, 0.4], [41.33, 0.4], [55.12, 0.35]],
  flashes: [[35.4, "#ffffff"], [36.88, "#fff6d8"], [41.33, "#ffffff"]],
  hot: ["WORLD", "GIANT'S", "TOILET", "SKY", "LID", "NIGHT", "LIGHT", "MORNING", "RULE", "NEVER", "MAKE", "NOISE", "GIANT", "DAD", "LOOKOUT", "HEIGHTS", "TOOTHPASTE", "MINT", "SISTER", "QUIET", "ONCE", "PARTY", "FIFTY", "FLUSH", "CAKE", "SNEEZED", "ACHOO", "OPENED", "EYE", "BUTTON", "SCREAMED", "BELL", "LATE", "WAVED", "GOO", "GAGA", "SMILED", "DUCK", "LIFTED", "TOWN", "CASTLE", "SHELF", "MOM", "TOYS", "FOLLOW", "TWO", "FOUND"],
  cta: { at: 59.85, l1: "FOLLOW FOR", l2: "*PART 2*", accent: "#4cc9f0", dots: ["#ffd21f", "#4cc9f0", "#ff8fab", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const TOILET_DURATION_S = 64.0;
export const ToiletVideo: React.FC = () => <TownVideo spec={TOILET_SPEC} />;
