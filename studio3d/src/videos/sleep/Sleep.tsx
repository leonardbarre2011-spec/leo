// "My son CAN'T be woken up!" – main composition.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const SLEEP_SHOTS: [number, number, React.FC<S.ShotProps>, string][] = [
  [0.0, 1.85, S.S01, "Intro"],
  [1.85, 4.25, S.S02, "Tickle"],
  [4.25, 5.45, S.S03, "Snoring"],
  [5.45, 6.85, S.S04, "Alarm"],
  [6.85, 8.6, S.S05, "Neighbours"],
  [8.6, 11.5, S.S06, "AirHorn"],
  [11.5, 12.88, S.S07, "Broke"],
  [12.88, 14.4, S.S08, "Deaf"],
  [14.4, 16.12, S.S09, "Earthquake"],
  [16.12, 18.3, S.S10, "HouseSlides"],
  [18.3, 20.05, S.S11, "NoRoll"],
  [20.05, 23.0, S.S12, "Tornado"],
  [23.0, 24.62, S.S13, "Texas"],
  [24.62, 26.05, S.S14, "Cowboy"],
  [26.05, 29.2, S.S15, "DadBro"],
  [29.2, 32.3, S.S16, "Sneak"],
  [32.3, 33.75, S.S17, "FreePizza"],
  [33.75, 36.42, S.S18, "Table"],
  [36.42, 38.4, S.S19, "CTA"],
];

const BOOMS: [number, number][] = [
  [5.1, 0.15],
  [8.05, 0.15],
  [12.03, 0.45],
  [16.56, 0.3],
  [19.36, 0.15],
  [25.77, 0.15],
  [32.34, 0.45],
  [35.92, 0.15],
];
const FLASHES = [12.03, 32.34];
const SPEED: [number, number][] = [
  [12.0, 12.6],
  [32.3, 33.1],
  [33.75, 34.4],
];
const HOT = ["ANYTHING", "SNORING", "NEIGHBOURS", "SCHOOL", "KEVIN", "HORN", "BROKE", "WEEK", "EARTHQUAKE", "SLID", "TORNADO", "TEXAS", "COWBOY", "BRO", "AWAKE", "FREE", "PIZZA", "TABLE", "COMMENT", "WHISPER"];

export const SLEEP_DURATION_S = 38.35;

export const Sleep: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const shot = SLEEP_SHOTS.find(([a, b]) => T >= a && T < b) ?? SLEEP_SHOTS[SLEEP_SHOTS.length - 1];
  const [start, , Shot] = shot;
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("sleep/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map((f) => (
        <Flash key={f} t={T - f} dur={0.22} />
      ))}
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
