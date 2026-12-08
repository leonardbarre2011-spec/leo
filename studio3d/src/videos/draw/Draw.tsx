// "Everything my son DRAWS becomes real" – main composition (29 shots).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const DRAW_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.D01, "Page"],
  [0.73, S.D02, "Desk"],
  [1.46, S.D03, "RexPop"],
  [2.5, S.D04, "Kid"],
  [3.25, S.D05, "PuppyPage"],
  [4.27, S.D06, "Puppy"],
  [5.28, S.D07, "CookieDraw"],
  [6.13, S.D08, "CookieGrow"],
  [6.57, S.D09, "CookieLand"],
  [7.15, S.D10, "Month"],
  [8.27, S.D11, "ArtClass"],
  [9.25, S.D12, "Glow"],
  [10.17, S.D13, "RexClass"],
  [10.96, S.D14, "Cancelled"],
  [11.87, S.D15, "Teacher"],
  [13.05, S.D16, "Eraser"],
  [13.97, S.D17, "Erasing"],
  [14.43, S.D18, "Gone"],
  [15.32, S.D19, "SheLives"],
  [17.38, S.D20, "Bank"],
  [18.75, S.D21, "Jet"],
  [19.64, S.D22, "Hawaii"],
  [20.65, S.D23, "DadIn"],
  [21.72, S.D24, "NoMore"],
  [22.84, S.D25, "NewDadDraw"],
  [23.61, S.D26, "NewDad"],
  [24.35, S.D27, "Taller"],
  [25.72, S.D28, "Cook"],
  [27.41, S.D29, "CTA"],
];

const BOOMS: [number, number][] = [
  [1.94, 0.35],
  [6.82, 0.4],
  [10.17, 0.5],
  [14.68, 0.3],
  [23.92, 0.5],
  [26.98, 0.15],
];
const FLASHES: [number, string][] = [
  [1.94, "#ffe2a0"],
  [10.17, "#ffffff"],
  [14.68, "#ffd1e8"],
  [23.92, "#fff4c0"],
];
const SPEED: [number, number][] = [
  [10.17, 10.7],
  [19.64, 20.4],
  [23.92, 24.35],
];
const HOT = ["DRAWS", "REAL", "PUPPY", "COOKIE", "CAR", "MONTH", "T", "REX", "T-REX", "SCHOOL", "FOREVER", "ERASE", "ERASED", "TEACHER", "SKETCHBOOK", "BANK", "MONEY", "JET", "HAWAII", "DRAWING", "DAD", "TALLER", "COOK", "COMMENT", "DRAW"];

export const DRAW_DURATION_S = 28.7;

export const Draw: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < DRAW_SHOTS.length; i++) if (T >= DRAW_SHOTS[i][0]) idx = i;
  const [start, Shot] = DRAW_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("draw/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
