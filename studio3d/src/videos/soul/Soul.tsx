// "In this world, a number above your head shows how far away your soulmate is." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const SOUL_SPEC: TownSpec = {
  audio: "soul/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.S01, "Street"], [2.0, S.S02, "Meet"], [4.45, S.S03, "Parents"], [7.0, S.S04, "Bathroom"], [8.55, S.S05, "Panic"],
    [12.45, S.S06, "Baby"], [14.55, S.S07, "Dog"], [16.4, S.S08, "Gaga"], [17.4, S.S09, "Mine"], [19.2, S.S10, "OneMeter"],
    [22.35, S.S11, "Alone"], [24.1, S.S12, "Bed"], [25.15, S.S13, "Closet"], [26.2, S.S14, "Curtains"], [27.4, S.S15, "Nobody"],
    [29.2, S.S16, "Ghost"], [31.9, S.S17, "Woke"], [33.55, S.S18, "Moving"], [35.15, S.S19, "Fifty"], [36.55, S.S20, "Twenty"],
    [37.5, S.S21, "Ten"], [38.35, S.S22, "Wall"], [40.55, S.S23, "Knock"], [41.95, S.S24, "Froze"], [43.9, S.S25, "KnockBack"],
    [45.4, S.S26, "Ran"], [47.3, S.S27, "Girl"], [48.5, S.S28, "Zero"], [49.95, S.S29, "SameWall"], [53.95, S.S30, "Snore"],
    [55.55, S.S31, "Goodnight"], [58.9, S.S32, "Comment"],
  ],
  booms: [[3.21, 0.3], [18.33, 0.3], [28.35, 0.3], [31.06, 0.3], [37.6, 0.45], [40.75, 0.5], [41.12, 0.5], [44.05, 0.35], [44.41, 0.35], [49.08, 0.4], [58.01, 0.3]],
  flashes: [[37.6, "#ff3b3b"], [40.75, "#ffffff"], [49.08, "#ffd1e6"]],
  hot: ["WORLD", "NUMBER", "HEAD", "SOULMATE", "MOM", "DAD", "ZERO", "ALWAYS", "BATHROOM", "THREE", "PANICS", "BABY", "SISTER'S", "ONE", "DOG", "GOO", "GAGA", "MINE", "BORN", "NEVER", "ANYONE", "BED", "CLOSET", "CURTAINS", "NOBODY", "SCHOOL", "GHOST", "NIGHT", "MOVING", "FIFTY", "TWENTY", "TEN", "SOMETHING", "WALL", "KNOCK", "FROZE", "KNOCKED", "MORNING", "NEXT", "DOOR", "GIRL", "TWELVE", "BEDS", "SAME", "SNORE", "GOODNIGHT", "COMMENT"],
  cta: { at: 59.0, l1: "COMMENT YOUR", l2: "*NUMBER*", accent: "#ff5fa2", dots: ["#ff5fa2", "#ffd23f", "#4cc9f0", "#06d6a0", "#b15cff", "#ff9f1c"] },
};
export const SOUL_DURATION_S = 62.0;
export const SoulVideo: React.FC = () => <TownVideo spec={SOUL_SPEC} />;
