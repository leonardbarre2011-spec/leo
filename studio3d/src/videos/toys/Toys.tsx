// "In this town, lost toys walk home by themselves at night." (VO: Kokoro am_fenrir)
import React from "react";
import type { Word } from "../../engine/Captions";
import { TownVideo, type TownSpec } from "../../engine/townKit";
import words from "./words.json";
import * as S from "./shots";

export const TOYS_SPEC: TownSpec = {
  audio: "toys/audio.mp3",
  words: words as Word[],
  shots: [
    [0.0, S.T01, "Walk"], [3.3, S.T02, "Teddy"], [6.15, S.T03, "Robot"], [11.85, S.T04, "Weird"], [14.05, S.T05, "Parade"],
    [16.65, S.T06, "Hundreds"], [19.45, S.T07, "Room"], [22.1, S.T08, "Door"], [24.1, S.T09, "Light"], [26.4, S.T10, "Looked"],
    [27.85, S.T11, "Hospital"], [30.5, S.T12, "Bandages"], [32.9, S.T13, "Fixing"], [36.85, S.T14, "Whisper"], [38.75, S.T15, "Love"],
    [41.75, S.T16, "Comment"],
  ],
  booms: [[0.92, 0.25], [15.62, 0.35], [24.87, 0.3], [29.25, 0.45]],
  flashes: [[15.62, "#ffe9c8"], [29.25, "#fff1d6"]],
  hot: ["TOWN", "TOYS", "HOME", "NIGHT", "TEDDY", "MUD", "ROBOT", "THIRTY", "MAD", "WEIRD", "HOUSE", "HUNDREDS", "TEDDIES", "ROBOTS", "DUCKS", "ROOM", "MIDNIGHT", "NOBODY", "LIGHT", "BED", "HOSPITAL", "TINY", "BANDAGES", "FIXING", "LOVE", "YOU"],
  cta: { at: 41.9, l1: "WHAT TOY", l2: "DID *YOU* LOSE?", accent: "#ffbf69", dots: ["#b07a4a", "#ffd23f", "#8fb8d6", "#e8b4d0", "#a0d995", "#ff4d6d"] },
};
export const TOYS_DURATION_S = 43.6;
export const Toys: React.FC = () => <TownVideo spec={TOYS_SPEC} />;
