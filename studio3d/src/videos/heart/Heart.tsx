// "In this world, your heart glows" – main composition (17 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const HEART_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.H01, "Hook"],
  [2.4, S.H02, "BrightPink"],
  [4.35, S.H03, "MomLooks"],
  [6.0, S.H04, "Nothing"],
  [6.62, S.H05, "Pizza"],
  [8.4, S.H06, "School"],
  [9.85, S.H07, "Crush"],
  [10.72, S.H08, "LitUp"],
  [12.55, S.H09, "Loser"],
  [13.95, S.H10, "Teacher"],
  [15.35, S.H11, "Glowed"],
  [17.5, S.H12, "FireAlarm"],
  [19.15, S.H13, "Sister"],
  [20.75, S.H14, "GooGaga"],
  [21.85, S.H15, "Blackmail"],
  [23.45, S.H16, "Homework"],
  [25.9, S.H17, "Comment"],
];

const BOOMS: [number, number][] = [
  [3.48, 0.25],
  [7.69, 0.4],
  [11.41, 0.45],
  [18.02, 0.5],
  [22.33, 0.4],
  [25.52, 0.3],
];
const FLASHES: [number, string][] = [
  [7.69, "#ffb8d8"],
  [11.41, "#ffb8d8"],
  [18.02, "#ff6a5a"],
  [22.33, "#ffffff"],
];
const HOT = ["WORLD", "HEART", "GLOWS", "LOVE", "PINK", "NOTHING", "PIZZA", "FIREWORKS", "SCHOOL", "CRUSH", "LIT", "ROOM", "LOSER", "TEACHER", "BRIGHT", "FIRE", "ALARM", "BABY", "GOO", "GAGA", "BLACKMAIL", "HOMEWORK", "EVERY", "SINGLE", "DAY", "COMMENT", "YOUR", "GLOW"];

export const HEART_DURATION_S = 28.0;

export const Heart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < HEART_SHOTS.length; i++) if (T >= HEART_SHOTS[i][0]) idx = i;
  const [start, Shot] = HEART_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("heart/audio.mp3")} />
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
