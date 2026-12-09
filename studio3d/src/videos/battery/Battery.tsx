// "In this world, everyone has a battery" – main composition (17 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const BATTERY_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.B01, "Hook"],
  [2.5, S.B02, "TwoPercent"],
  [3.95, S.B03, "ImFine"],
  [5.2, S.B04, "ThreeAM"],
  [7.9, S.B05, "GooGaga"],
  [8.9, S.B06, "NobodySleeps"],
  [10.4, S.B07, "NewKid"],
  [12.35, S.B08, "NineThousand"],
  [14.4, S.B09, "Hugged"],
  [16.0, S.B10, "Stole"],
  [17.25, S.B11, "GroupHug"],
  [18.45, S.B12, "TriedBaby"],
  [20.25, S.B13, "GooGaga2"],
  [21.25, S.B14, "WrongBaby"],
  [22.65, S.B15, "Drained"],
  [24.3, S.B16, "NeverSleeps"],
  [26.55, S.B17, "Comment"],
];

const BOOMS: [number, number][] = [
  [3.31, 0.25],
  [6.94, 0.3],
  [13.88, 0.45],
  [18.19, 0.4],
  [21.78, 0.5],
  [23.6, 0.45],
];
const FLASHES: [number, string][] = [
  [6.94, "#a8ffb8"],
  [13.88, "#a8ecff"],
  [21.78, "#a8ecff"],
  [23.6, "#ffffff"],
];
const HOT = ["WORLD", "BATTERY", "TWO", "PERCENT", "FINE", "HUNDRED", "GOO", "GAGA", "NOBODY", "SLEEPS", "NEW", "NINE", "THOUSAND", "HUGGED", "STOLE", "GROUP", "HUG", "BABY", "WRONG", "DRAINED", "SECOND", "NEVER", "COMMENT", "NOW"];

export const BATTERY_DURATION_S = 28.8;

export const Battery: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < BATTERY_SHOTS.length; i++) if (T >= BATTERY_SHOTS[i][0]) idx = i;
  const [start, Shot] = BATTERY_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("battery/audio.mp3")} />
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
