// "My son gets STRONGER every time you say NO" – main composition (39 shots, ~0.75 s each).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const STRONG_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.S01, "Hero"],
  [0.9, S.S02, "Flex"],
  [1.8, S.S03, "DadNo"],
  [2.19, S.S04, "Ignite"],
  [2.59, S.S05, "Kid5"],
  [3.31, S.S06, "DadCandy"],
  [3.72, S.S07, "Candy"],
  [4.25, S.S08, "Lift"],
  [4.88, S.S09, "CarUp"],
  [5.41, S.S10, "OneHand"],
  [6.14, S.S11, "Class"],
  [6.94, S.S12, "Teacher"],
  [7.62, S.S13, "Bathroom"],
  [8.19, S.S14, "Walk"],
  [8.8, S.S15, "Wall"],
  [9.51, S.S16, "Prom"],
  [10.28, S.S17, "Girl"],
  [10.69, S.S18, "SheSaidNo"],
  [11.3, S.S19, "Rage"],
  [11.89, S.S20, "Launch"],
  [12.33, S.S21, "Punch"],
  [12.87, S.S22, "Crooked"],
  [13.56, S.S23, "LookItUp"],
  [13.91, S.S24, "Army"],
  [14.69, S.S25, "Aim"],
  [15.14, S.S26, "General"],
  [15.86, S.S27, "NoWayKid"],
  [16.66, S.S28, "BigMistake"],
  [17.47, S.S29, "NewGeneral"],
  [18.67, S.S30, "Rule"],
  [20.11, S.S31, "SayYes"],
  [21.48, S.S32, "Pony"],
  [22.52, S.S33, "OnePony"],
  [23.29, S.S34, "47Ponies"],
  [25.29, S.S35, "Tomorrow"],
  [26.0, S.S36, "Keys"],
  [26.57, S.S37, "Mom"],
  [27.19, S.S38, "Drive"],
  [27.92, S.S39, "CTA"],
];

const BOOMS: [number, number][] = [
  [2.4, 0.3],
  [5.15, 0.3],
  [8.87, 0.3],
  [12.35, 0.5],
  [16.83, 0.45],
  [18.33, 0.12],
  [27.4, 0.3],
];
const FLASHES: [number, string][] = [
  [2.4, "#ffe2a0"],
  [8.87, "#ffffff"],
  [12.35, "#ffffff"],
  [16.83, "#ffe2a0"],
  [27.4, "#ffffff"],
];
const SPEED: [number, number][] = [
  [4.3, 4.9],
  [11.89, 12.4],
  [16.83, 17.35],
  [27.4, 27.8],
];
const HOT = ["STRONGER", "NO", "FIVE", "CANDY", "CAR", "HAND", "BATHROOM", "WALL", "PROM", "MOON", "CROOKED", "ARMY", "GENERAL", "MISTAKE", "RULE", "YES", "EVERYTHING", "PONY", "47", "PONIES", "TOMORROW", "MOM", "DRIVE", "COMMENT"];

export const STRONG_DURATION_S = 29.32;

export const Strong: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < STRONG_SHOTS.length; i++) if (T >= STRONG_SHOTS[i][0]) idx = i;
  const [start, Shot] = STRONG_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("strong/audio.mp3")} />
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
