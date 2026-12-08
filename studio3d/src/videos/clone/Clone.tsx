// "Every time my son sneezes, he clones himself" – main composition (20 shots).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const CLONE_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.K01, "Tickle"],
  [0.9, S.K02, "Sneeze"],
  [1.79, S.K03, "Clone"],
  [3.05, S.K04, "DadTwo"],
  [3.55, S.K05, "TwoSons"],
  [4.55, S.K06, "Allergy"],
  [5.94, S.K07, "FortySeven"],
  [7.34, S.K08, "Fridge"],
  [8.03, S.K09, "Empty"],
  [9.18, S.K10, "School"],
  [10.49, S.K11, "SameFace"],
  [11.78, S.K12, "SameDesk"],
  [12.39, S.K13, "APlus"],
  [14.09, S.K14, "Quit"],
  [15.53, S.K15, "Grandma"],
  [16.45, S.K16, "Flowers"],
  [17.94, S.K17, "AhAh"],
  [18.39, S.K18, "Achoo"],
  [19.33, S.K19, "300"],
  [20.72, S.K20, "CTA"],
];

const BOOMS: [number, number][] = [
  [2.33, 0.35],
  [6.58, 0.45],
  [14.61, 0.35],
  [18.39, 0.6],
  [20.0, 0.15],
];
const FLASHES: [number, string][] = [
  [2.33, "#ffffff"],
  [6.58, "#ffe2a0"],
  [18.39, "#ffffff"],
];
const SPEED: [number, number][] = [
  [6.58, 7.2],
  [18.39, 19.0],
];
const HOT = ["SNEEZES", "CLONES", "HIMSELF", "TWO", "SONS", "ALLERGY", "47", "FRIDGE", "8", "SECONDS", "SCHOOL", "SAME", "PLUS", "TEACHER", "QUIT", "GRANDMA", "FLOWERS", "ACHOO", "300", "COMMENT", "BIGGER", "HOUSE"];

export const CLONE_DURATION_S = 22.6;

export const Clone: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < CLONE_SHOTS.length; i++) if (T >= CLONE_SHOTS[i][0]) idx = i;
  const [start, Shot] = CLONE_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("clone/audio.mp3")} />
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
