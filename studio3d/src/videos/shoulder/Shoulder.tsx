// "In this world, when you cry, the shoulder of the person who loves you most gets wet."
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import type { Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import { Bubbles, StatPops, TopWord, type Bubble, type Pop } from "../../engine/storyUI";
import words from "./words.json";
import * as S from "./shots";

const T0 = [0.0, 5.0, 8.3, 10.1, 11.75, 12.25, 14.25, 16.6, 18.4, 20.1, 24.3, 25.9, 27.95, 30.4, 33.6, 36.7, 38.55, 40.6, 42.6, 45.1, 47.75, 50.5, 53.45, 56.2, 59.6];
const LIST = [S.W01, S.W02, S.W03, S.W04, S.W05, S.W06, S.W07, S.W08, S.W09, S.W10, S.W11, S.W12, S.W13, S.W14, S.W15, S.W16, S.W17, S.W18, S.W19, S.W20, S.W21, S.W22, S.W23, S.W24, S.W25];
export const SHOULDER_SHOTS: [number, React.FC<S.ShotProps>][] = T0.map((t, i) => [t, LIST[i]]);

const BUBBLES: Bubble[] = [
  { a: 26.03, b: 27.9, text: "Max has a secret girlfriend!", x: 50, y: 66, tail: "down" },
  { a: 45.32, b: 47.6, text: "I thought you forgot about me.", x: 50, y: 68, tail: "down" },
  { a: 47.95, b: 48.95, text: "I'm sorry, Grandpa.", x: 50, y: 68, tail: "down" },
  { a: 49.18, b: 50.4, text: "I'm here now.", x: 50, y: 68, tail: "down" },
];
const POPS: Pop[] = [
  { t: 17.6, text: "SUNDAY · 7:00 PM", good: true, y: 30 },
  { t: 31.0, text: "SUNDAY · 7:00 PM", good: true, y: 30 },
  { t: 37.9, text: "LAST CALL: 3 MONTHS AGO", big: true, y: 30 },
  { t: 57.6, text: "SUNDAY · 7:00 PM", good: true, y: 30 },
];
const BOOMS: [number, number][] = [
  [4.02, 0.25],
  [11.86, 0.15],
  [19.36, 0.3],
  [32.3, 0.3],
  [37.93, 0.3],
  [54.81, 0.12],
];
const FLASHES: [number, string][] = [
  [4.02, "#ffffff"],
  [19.36, "#cfdcff"],
  [32.3, "#ffffff"],
];
const HOT = ["WORLD", "CRY", "SHOULDER", "WET", "SOAKED", "DRY", "DOG", "MAX", "SUNDAY", "SEVEN", "LILY", "NEVER", "REMEMBERED", "GRANDPA", "MONTHS", "RAN", "COLD", "SMILING", "COMMENT"];

export const SHOULDER_DURATION_S = 62.4;

export const Shoulder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < SHOULDER_SHOTS.length; i++) if (T >= SHOULDER_SHOTS[i][0]) idx = i;
  const [start, Shot] = SHOULDER_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const nar = (words as Word[]).filter((w) => !BUBBLES.some((b) => w.s >= b.a - 0.05 && w.s < b.b - 0.1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("shoulder/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <TopWord words={nar} time={T} hot={HOT} />
      <Bubbles items={BUBBLES} time={T} />
      <StatPops pops={POPS} time={T} />
    </AbsoluteFill>
  );
};
