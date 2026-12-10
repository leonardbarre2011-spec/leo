// "In this world, a crown appears over whoever is in charge" – main composition (17 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const CROWN_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.C01, "Hook"],
  [3.2, S.C02, "DadBoss"],
  [5.0, S.C03, "ImTheBoss"],
  [6.3, S.C04, "NoCrown"],
  [7.5, S.C05, "MomCrown"],
  [8.65, S.C06, "Principal"],
  [10.6, S.C07, "LunchLady"],
  [12.4, S.C08, "Snatched"],
  [14.7, S.C09, "IRule"],
  [16.25, S.C10, "Twenty"],
  [18.05, S.C11, "Crawled"],
  [19.65, S.C12, "GooGaga"],
  [20.8, S.C13, "Kneel"],
  [21.8, S.C14, "Landed"],
  [24.5, S.C15, "RunsHouse"],
  [26.3, S.C16, "City"],
  [27.4, S.C17, "Comment"],
];

const BOOMS: [number, number][] = [
  [7.89, 0.25],
  [11.49, 0.3],
  [16.35, 0.4],
  [21.25, 0.5],
  [23.46, 0.45],
  [26.38, 0.35],
];
const FLASHES: [number, string][] = [
  [7.89, "#ffe7a8"],
  [11.49, "#ffe7a8"],
  [21.25, "#ffffff"],
  [23.46, "#ffe7a8"],
];
const HOT = ["WORLD", "CROWN", "CHARGE", "BOSS", "NO", "MOM", "PRINCIPAL", "LUNCH", "LADY", "GOLDEN", "NEW", "SNATCHED", "RULE", "TWENTY", "CROWNS", "ONE", "HEAD", "BABY", "GOO", "GAGA", "KNEEL", "LANDED", "HERS", "HOUSE", "SCHOOL", "CITY", "COMMENT", "YOUR"];

export const CROWN_DURATION_S = 29.1;

export const Crown: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < CROWN_SHOTS.length; i++) if (T >= CROWN_SHOTS[i][0]) idx = i;
  const [start, Shot] = CROWN_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("crown/audio.mp3")} />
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
