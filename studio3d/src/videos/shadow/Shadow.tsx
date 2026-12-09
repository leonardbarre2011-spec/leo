// "In this world, your shadow shows who you really are" – main composition (22 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const SHADOW_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.A01, "Hook"],
  [1.0, S.A02, "Street"],
  [2.37, S.A03, "Dragon"],
  [4.25, S.A04, "GooGaga"],
  [5.34, S.A05, "BowDown"],
  [6.75, S.A06, "Bunny"],
  [8.34, S.A07, "Mom"],
  [9.7, S.A08, "NewKid"],
  [11.2, S.A09, "Perfect"],
  [12.2, S.A10, "Loved"],
  [13.37, S.A11, "Never"],
  [15.37, S.A12, "Blinds"],
  [17.34, S.A13, "Stealing"],
  [19.44, S.A14, "Turned"],
  [20.77, S.A15, "Cloud"],
  [22.41, S.A16, "Crawl"],
  [24.14, S.A17, "GooGaga2"],
  [25.18, S.A18, "MyTurn"],
  [26.61, S.A19, "Bite"],
  [28.97, S.A20, "NoShadow"],
  [30.29, S.A21, "MoneyBack"],
  [32.65, S.A22, "Comment"],
];

const BOOMS: [number, number][] = [
  [3.73, 0.3],
  [17.84, 0.4],
  [28.04, 0.5],
];
const FLASHES: [number, string][] = [
  [3.73, "#ffd9a0"],
  [17.84, "#fff3d6"],
  [28.04, "#ffffff"],
];
const HOT = ["WORLD", "SHADOW", "DRAGON", "GOO", "GAGA", "BOW", "DOWN", "BUNNY", "ANYWAY", "NEW", "PERFECT", "LOVED", "NEVER", "LIGHT", "BLINDS", "STEALING", "LUNCH", "MONEY", "CLASS", "CLOUD", "BABY", "TURN", "ATE", "BITE", "NO", "TWICE", "COMMENT", "YOUR"];

export const SHADOW_DURATION_S = 34.6;

export const Shadow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < SHADOW_SHOTS.length; i++) if (T >= SHADOW_SHOTS[i][0]) idx = i;
  const [start, Shot] = SHADOW_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("shadow/audio.mp3")} />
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
