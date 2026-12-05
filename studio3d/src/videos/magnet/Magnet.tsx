// Main composition: audio + active 3D shot + overlays (captions, flashes, speed lines).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

// [start, end) in seconds on the final audio
export const SHOTS: [number, number, React.FC<S.ShotProps>, string][] = [
  [0.0, 1.75, S.S01_Intro, "Intro"],
  [1.75, 4.75, S.S02_Born, "Born"],
  [4.75, 6.8, S.S03_Fan, "Fan"],
  [6.8, 10.3, S.S04_Breakfast, "Breakfast"],
  [10.3, 12.88, S.S05_School, "School"],
  [12.88, 13.95, S.S05b_Explode, "Explode"],
  [13.95, 16.22, S.S06_Kevin, "Kevin"],
  [16.22, 17.42, S.S06b_Braces, "Braces"],
  [17.42, 20.15, S.S07_Clank, "Clank"],
  [20.15, 20.95, S.S07b_AllDay, "AllDay"],
  [20.95, 24.36, S.S08_DadBro, "DadBro"],
  [24.36, 26.5, S.S09_Robbers, "Robbers"],
  [26.5, 27.97, S.S10_Raise, "Raise"],
  [27.97, 32.32, S.S11_CarFly, "CarFly"],
  [32.32, 35.25, S.S12_Money, "Money"],
  [35.25, 36.42, S.S13_Sneeze, "Sneeze"],
  [36.42, 38.33, S.S13b_Satellite, "Satellite"],
  [38.33, 39.3, S.S14_Roof, "Roof"],
  [39.3, 40.85, S.S14b_Channels, "Channels"],
  [40.85, 43.38, S.S15_Girl, "Girl"],
  [43.38, 44.06, S.S16_Girls, "Girls"],
  [44.06, 46.0, S.S17_CTA, "CTA"],
];

// sound-effect hits (seconds) -> camera shake
const BOOMS: [number, number][] = [
  [6.44, 0.25],
  [9.78, 0.15],
  [13.25, 0.6],
  [17.44, 0.45],
  [30.52, 0.35],
  [31.93, 0.2],
  [34.61, 0.15],
  [36.1, 0.2],
  [40.38, 0.2],
  [43.4, 0.45],
];
const FLASHES = [13.18, 17.44, 30.52, 36.08, 43.4];
const SPEED: [number, number][] = [
  [17.42, 18.2],
  [23.5, 24.2],
  [30.5, 31.2],
  [43.38, 44.0],
];
const HOT = ["MAGNET", "FORK", "FAN", "SPOON", "EXPLODED", "KEVIN", "BRACES", "CLANK", "BRO", "CONGRATS", "ROBBERS", "CAR", "MONEY", "ME", "SNEEZED", "SATELLITE", "400", "GIRLS", "COMMENT"];

export const MAGNET_DURATION_S = 45.92;

export const Magnet: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const shot = SHOTS.find(([a, b]) => T >= a && T < b) ?? SHOTS[SHOTS.length - 1];
  const [start, , Shot] = shot;
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("magnet/audio.mp3")} />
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
