// "In this world, everyone has a price tag" – main composition (21 shots, PostFX per shot).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import words from "./words.json";
import * as S from "./shots";

export const PRICE_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.P01, "Hook"],
  [2.62, S.P02, "Mom"],
  [4.5, S.P03, "Dad"],
  [5.75, S.P04, "Sale"],
  [7.0, S.P05, "Priceless"],
  [9.55, S.P06, "GooGaga"],
  [10.6, S.P07, "PayMe"],
  [12.0, S.P08, "Richest"],
  [13.85, S.P09, "Billion"],
  [15.2, S.P10, "BowDown"],
  [16.75, S.P11, "Pushed"],
  [18.3, S.P12, "Dropping"],
  [19.85, S.P13, "Million"],
  [20.4, S.P14, "Thousand"],
  [20.95, S.P15, "Cents"],
  [22.0, S.P16, "NoNo"],
  [23.7, S.P17, "Crawled"],
  [25.35, S.P18, "Bought"],
  [26.3, S.P19, "Diapers"],
  [27.25, S.P20, "EveryDay"],
  [29.0, S.P21, "Comment"],
];

const BOOMS: [number, number][] = [
  [8.8, 0.3],
  [14.26, 0.4],
  [17.2, 0.35],
  [25.89, 0.5],
];
const FLASHES: [number, string][] = [
  [8.8, "#ffd1ff"],
  [14.26, "#ffe7a0"],
  [17.2, "#ffffff"],
  [25.89, "#ffb3b3"],
];
const HOT = ["WORLD", "PRICE", "TAG", "MILLION", "THREE", "SALE", "PRICELESS", "GOO", "GAGA", "PAY", "RICHEST", "BILLION", "BOW", "PEASANTS", "PUSHED", "DROPPING", "THOUSAND", "CENTS", "NO", "BOUGHT", "DIAPERS", "EVERY", "SINGLE", "DAY", "COMMENT", "YOUR"];

export const PRICE_DURATION_S = 31.1;

export const Price: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < PRICE_SHOTS.length; i++) if (T >= PRICE_SHOTS[i][0]) idx = i;
  const [start, Shot] = PRICE_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("price/audio.mp3")} />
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
