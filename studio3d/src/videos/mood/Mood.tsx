// "In this world, your hair glows your mood" – main composition (20 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const MOOD_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.M01, "Hook"],
  [2.3, S.M02, "Lego"],
  [3.5, S.M03, "Aaah"],
  [4.15, S.M04, "Red"],
  [4.8, S.M05, "Pink"],
  [6.15, S.M06, "Gold"],
  [8.2, S.M07, "GooGaga"],
  [9.25, S.M08, "Boss"],
  [10.9, S.M09, "NewTeacher"],
  [12.1, S.M10, "Angels"],
  [14.5, S.M11, "Black"],
  [16.05, S.M12, "HatesKids"],
  [17.6, S.M13, "Forever"],
  [19.95, S.M14, "Crawl"],
  [21.95, S.M15, "GooGaga2"],
  [23.3, S.M16, "TurnedPink"],
  [25.1, S.M17, "FortyYears"],
  [27.05, S.M18, "Nanny"],
  [27.95, S.M19, "Detention"],
  [29.5, S.M20, "Comment"],
];

const BOOMS: [number, number][] = [
  [4.2, 0.35],
  [7.55, 0.3],
  [15.62, 0.45],
  [19.2, 0.35],
  [24.9, 0.5],
];
const FLASHES: [number, string][] = [
  [4.2, "#ff6a5a"],
  [7.55, "#ffd66a"],
  [15.62, "#8a4aff"],
  [24.9, "#ff8ac4"],
];
const HOT = ["WORLD", "HAIR", "MOOD", "LEGO", "AAAH", "RED", "PUPPY", "PINK", "GOLD", "GOO", "GAGA", "BOSS", "TEACHER", "ANGELS", "BLACK", "HATES", "DETENTION", "FOREVER", "BABY", "FORTY", "NANNY", "HOME", "COMMENT", "YOUR", "COLOR"];

export const MOOD_DURATION_S = 31.4;

export const Mood: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < MOOD_SHOTS.length; i++) if (T >= MOOD_SHOTS[i][0]) idx = i;
  const [start, Shot] = MOOD_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("mood/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
