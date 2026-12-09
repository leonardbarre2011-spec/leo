// "My brother can copy ANY voice" – main composition (17 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const VOICE_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.V01, "Hook"],
  [1.8, S.V02, "WatchThis"],
  [2.75, S.V03, "MomVoice"],
  [5.3, S.V04, "Believed"],
  [6.55, S.V05, "DadVoice"],
  [8.75, S.V06, "Pizzas"],
  [10.4, S.V07, "Stole"],
  [11.75, S.V08, "Cry"],
  [13.4, S.V09, "Intercom"],
  [15.35, S.V10, "Attention"],
  [16.25, S.V11, "Announcement"],
  [18.4, S.V12, "Forever"],
  [19.55, S.V13, "TakeIt"],
  [21.35, S.V14, "Baby"],
  [23.0, S.V15, "Grounded"],
  [24.95, S.V16, "WhoIsReal"],
  [26.75, S.V17, "Comment"],
];

const BOOMS: [number, number][] = [
  [2.83, 0.25],
  [7.3, 0.25],
  [8.86, 0.4],
  [15.46, 0.4],
  [18.5, 0.45],
  [24.19, 0.5],
];
const FLASHES: [number, string][] = [
  [2.83, "#ff9ad0"],
  [8.86, "#ffd9a0"],
  [15.46, "#ffe08a"],
  [24.19, "#9ad4ff"],
];
const HOT = ["ANY", "VOICE", "WATCH", "SICK", "SCHOOL", "BELIEVED", "HUNDRED", "PIZZAS", "WHO", "ORDERED", "BULLY", "LUNCH", "CRY", "INTERCOM", "ATTENTION", "MONEY", "FOREVER", "ALL", "BABY", "GOO", "GAGA", "GROUNDED", "NOBODY", "REAL", "COMMENT", "YOU"];

export const VOICE_DURATION_S = 28.5;

export const Voice: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < VOICE_SHOTS.length; i++) if (T >= VOICE_SHOTS[i][0]) idx = i;
  const [start, Shot] = VOICE_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("voice/audio.mp3")} />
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
