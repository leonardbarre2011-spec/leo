// "In this world, everyone has a spirit animal" – main composition (15 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const SPIRIT_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.S01, "Hook"],
  [3.2, S.S02, "Lion"],
  [4.6, S.S03, "Squirrel"],
  [5.95, S.S04, "Fierce"],
  [7.6, S.S05, "TRex"],
  [10.25, S.S06, "LunchMoney"],
  [12.1, S.S07, "Crawled"],
  [13.75, S.S08, "Parrot"],
  [15.5, S.S09, "ABird"],
  [16.95, S.S10, "GooGaga"],
  [18.15, S.S11, "Snitch"],
  [19.3, S.S12, "MomHes"],
  [21.1, S.S13, "LionHeard"],
  [22.9, S.S14, "Scared"],
  [24.9, S.S15, "Comment"],
];

const BOOMS: [number, number][] = [
  [3.79, 0.3],
  [9.74, 0.5],
  [18.73, 0.3],
  [21.97, 0.55],
  [24.19, 0.3],
];
const FLASHES: [number, string][] = [
  [3.79, "#ffd98a"],
  [9.74, "#ff9a8a"],
  [18.73, "#a8f4ff"],
  [21.97, "#ffd98a"],
];
const HOT = ["WORLD", "SPIRIT", "ANIMAL", "MOM'S", "LION", "SQUIRREL", "FIERCE", "SCHOOL", "BULLY'S", "T-REX", "LUNCH", "MONEY", "NOW", "BABY", "TINY", "PARROT", "BIRD", "GOO", "GAGA", "SNITCH", "MOM", "STEALING", "HEARD", "SCARED", "COMMENT", "YOUR"];

export const SPIRIT_DURATION_S = 26.3;

export const SpiritAnimals: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < SPIRIT_SHOTS.length; i++) if (T >= SPIRIT_SHOTS[i][0]) idx = i;
  const [start, Shot] = SPIRIT_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("spirit/audio.mp3")} />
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
