// "In this world, every lie takes a year off your life" – story-edit style: one-word top captions,
// green/red "+1 YEAR" pop-ups, handwritten speech bubbles, BREAKING NEWS lower third.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import type { Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import { Bubbles, NewsLower, StatPops, TopWord, type Bubble, type Pop } from "../../engine/storyUI";
import words from "./words.json";
import * as S from "./shots";

export const TRUTH_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.T01, "Hook"],
  [3.6, S.T02, "Fries"],
  [6.0, S.T03, "Max"],
  [8.9, S.T04, "140"],
  [11.0, S.T05, "Parents"],
  [12.5, S.T06, "DadLie"],
  [14.2, S.T07, "MomLie"],
  [15.8, S.T08, "Gray"],
  [18.6, S.T09, "Tyler"],
  [21.7, S.T10, "Lies"],
  [25.4, S.T11, "Eighty"],
  [27.8, S.T12, "Laptop"],
  [30.4, S.T13, "Who"],
  [31.7, S.T14, "Everyone"],
  [33.3, S.T15, "ItWasMax"],
  [34.8, S.T16, "Gone"],
  [35.9, S.T17, "LieBack"],
  [38.4, S.T18, "Scared"],
  [41.2, S.T19, "DontHave"],
  [43.4, S.T20, "Sorry"],
  [46.2, S.T21, "Younger"],
  [49.7, S.T22, "News"],
  [52.2, S.T23, "Haircut"],
  [54.6, S.T24, "DadStill"],
  [56.6, S.T25, "DadAgain"],
  [58.2, S.T26, "Comment"],
];

const POPS: Pop[] = [
  { t: 2.85, text: "-1 YEAR", x: 40, y: 34 },
  { t: 5.18, text: "+1 YEAR", good: true, x: 38, y: 34 },
  { t: 9.72, text: "140 YEARS LEFT", good: true, big: true, y: 30 },
  { t: 13.85, text: "-1 YEAR", x: 42, y: 30 },
  { t: 15.1, text: "-1 YEAR", x: 50, y: 30 },
  { t: 22.6, text: "-1 YEAR", x: 62, y: 30 },
  { t: 23.6, text: "-1 YEAR", x: 66, y: 34 },
  { t: 24.6, text: "-1 YEAR", x: 58, y: 38 },
  { t: 33.9, text: "-5 YEARS", big: true, x: 60, y: 30 },
  { t: 43.95, text: "+1 YEAR", good: true, x: 40, y: 30 },
  { t: 44.7, text: "+1 YEAR", good: true, x: 60, y: 34 },
  { t: 45.3, text: "+10 YEARS", good: true, big: true, y: 28 },
  { t: 48.7, text: "+20 YEARS", good: true, big: true, y: 30 },
  { t: 50.8, text: "+1 YEAR", good: true, x: 62, y: 30 },
  { t: 51.5, text: "+1 YEAR", good: true, x: 40, y: 34 },
  { t: 53.7, text: "+1 YEAR", good: true, x: 62, y: 30 },
  { t: 58.0, text: "-1 YEAR", x: 42, y: 30 },
];

const BUBBLES: Bubble[] = [
  { a: 0.35, b: 2.7, text: "Nice haircut!", x: 38, y: 24, tail: "left" },
  { a: 3.8, b: 5.6, text: "I ate your fries.", x: 36, y: 24, tail: "left" },
  { a: 12.6, b: 14.15, text: "I love your cooking, honey.", x: 50, y: 22, tail: "down" },
  { a: 14.3, b: 15.75, text: "I'm five minutes away!", y: 22, tail: "down" },
  { a: 21.88, b: 23.0, text: "My dad is an astronaut.", y: 22, tail: "down" },
  { a: 23.07, b: 24.12, text: "I can lift a car.", y: 22, tail: "down" },
  { a: 24.15, b: 25.35, text: "I did my homework.", y: 22, tail: "down" },
  { a: 30.58, b: 31.65, text: "Who did this?!", y: 22, tail: "down" },
  { a: 33.45, b: 34.75, text: "It was Max.", x: 36, y: 24, tail: "left" },
  { a: 41.3, b: 43.3, text: "Tyler. You don't have to do this.", x: 40, y: 24, tail: "left" },
  { a: 43.62, b: 44.28, text: "It was me.", x: 58, y: 22, tail: "down" },
  { a: 44.28, b: 45.0, text: "I broke it.", x: 58, y: 22, tail: "down" },
  { a: 45.0, b: 46.15, text: "I'm sorry.", x: 58, y: 22, tail: "down" },
  { a: 52.4, b: 54.5, text: "Honestly? Your haircut is terrible.", x: 58, y: 22, tail: "right" },
  { a: 56.75, b: 58.2, text: "I love your cooking, honey.", x: 50, y: 22, tail: "down" },
];

const BOOMS: [number, number][] = [
  [2.85, 0.25],
  [9.72, 0.3],
  [17.59, 0.4],
  [27.0, 0.45],
  [29.63, 0.5],
  [33.8, 0.3],
  [35.41, 0.35],
  [48.64, 0.45],
  [53.62, 0.25],
];
const FLASHES: [number, string][] = [
  [17.59, "#ffffff"],
  [27.0, "#ffffff"],
  [29.63, "#cfdcff"],
  [48.64, "#ffd36a"],
];
const HOT = ["WORLD", "LIE", "YEAR", "LIFE", "TRUTH", "BACK", "MAX", "TWELVE", "NEVER", "FORTY", "YEARS", "GRAY", "TYLER", "LIAR", "EIGHTY", "LAPTOP", "SMASHED", "EVERYONE", "FIVE", "GONE", "EASY", "SCARED", "YOUNGER", "TRUTH", "DAD", "SURVIVE", "COMMENT"];

export const TRUTH_DURATION_S = 60.9;

export const Truth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < TRUTH_SHOTS.length; i++) if (T >= TRUTH_SHOTS[i][0]) idx = i;
  const [start, Shot] = TRUTH_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  // narrator words only for the top caption (dialogue lives in the bubbles)
  const nar = (words as Word[]).filter((w) => !BUBBLES.some((b) => w.s >= b.a - 0.05 && w.s < b.b - 0.1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("truth/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <TopWord words={nar} time={T} hot={HOT} />
      <Bubbles items={BUBBLES} time={T} />
      <StatPops pops={POPS} time={T} />
      <NewsLower a={49.8} b={52.1} time={T} title="LIAR KID GETS YOUNGER" sub="Tells the truth, gets 20 years back" />
    </AbsoluteFill>
  );
};
