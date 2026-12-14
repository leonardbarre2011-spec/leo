// "In this town, every kid has their own star… my brother's went out." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const STAR_SPEC: TownSpec = {
  audio: "star/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Stars"], [3.2, S.S02, "Shines"], [4.85, S.S03, "BlueGold"], [6.8, S.S04, "Payday"], [10.55, S.S05, "Out"],
    [13.25, S.S06, "Town"], [15.35, S.S07, "News"], [18.4, S.S08, "Cried"], [20.95, S.S09, "Bed"], [23.85, S.S10, "Dark"],
    [26.6, S.S11, "Door"], [29.1, S.S12, "Brother"], [31.3, S.S13, "Jar"], [33.75, S.S14, "NextToBed"], [35.95, S.S15, "Whisper"],
    [37.9, S.S16, "Never"], [39.6, S.S17, "Me"], [41.45, S.S18, "Comment"],
  ],
  booms: [[1.79, 0.25], [12.57, 0.4], [32.69, 0.35], [40.25, 0.45]],
  flashes: [[12.57, "#0a0f1c"], [32.69, "#d6fff0"], [40.25, "#ffffff"]],
  hot: ["TOWN", "STAR", "SKY", "HAPPY", "SHINES", "BLUE", "GOLD", "PAYDAY", "OUT", "DARK", "CRIED", "DOCTOR", "SMILED", "SCARED", "DOOR", "JAR", "BED", "NEVER", "ME", "YOUR"],
  cta: { at: 41.6, l1: "WHO WOULD YOU GIVE", l2: "*YOUR STAR* TO?", accent: "#2dffb3", dots: ["#2dffb3", "#4cc9f0", "#ffd23f", "#ff70c8", "#b15cff", "#ff9f1c"] },
};
export const STAR_DURATION_S = 43.5;
export const Star: React.FC = () => <TownVideo spec={STAR_SPEC} />;
