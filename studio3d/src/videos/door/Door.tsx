// "In this town, every house has a secret door… ours opened last night." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const DOOR_SPEC: TownSpec = {
  audio: "door/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.D01, "Doors"], [2.6, S.D02, "Once"], [5.1, S.D03, "Candy"], [7.2, S.D04, "Gym"], [11.1, S.D05, "Never"],
    [13.6, S.D06, "Glow"], [16.55, S.D07, "Appeared"], [19.2, S.D08, "Cracks"], [21.0, S.D09, "WalkedIn"], [23.2, S.D10, "Shut"],
    [25.0, S.D11, "Knocked"], [27.2, S.D12, "Waited"], [29.25, S.D13, "Morning"], [31.4, S.D14, "Out"], [33.3, S.D15, "Key"],
    [35.75, S.D16, "Name"], [37.7, S.D17, "Comment"],
  ],
  booms: [[1.46, 0.25], [15.63, 0.4], [21.73, 0.35], [23.52, 0.25], [34.58, 0.35], [36.02, 0.45]],
  flashes: [[15.63, "#ffe6ff"], [21.73, "#ffffff"], [34.58, "#ffe08a"], [36.02, "#fff6d6"]],
  hot: ["TOWN", "SECRET", "DOOR", "ONCE", "ONE", "CANDY", "GYM", "CLOSED", "NEVER", "GLOW", "BROTHER'S", "RAINBOW", "WALKED", "SHUT", "NOTHING", "NIGHT", "MORNING", "SMILING", "GOLDEN", "KEY", "NAME", "YOUR"],
  cta: { at: 37.95, l1: "WHERE WOULD", l2: "*YOUR* DOOR OPEN?", accent: "#c8b6ff" },
};
export const DOOR_DURATION_S = 39.5;
export const Door: React.FC = () => <TownVideo spec={DOOR_SPEC} />;
