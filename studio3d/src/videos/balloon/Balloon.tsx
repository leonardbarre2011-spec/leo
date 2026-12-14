// "In this town, every kid is born with a balloon… my brother's is black" (VO: ElevenLabs).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import type { Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import { clamp, ease } from "../../engine/anim";
import { TopWord } from "../../engine/storyUI";
import words from "./words.json";
import * as S from "./shots";

export const BALLOON_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.B01, "Town"],
  [4.0, S.B02, "Colors"],
  [6.3, S.B03, "Yellow"],
  [8.2, S.B04, "Pink"],
  [10.25, S.B05, "Lazy"],
  [14.1, S.B06, "Black"],
  [16.85, S.B07, "Follows"],
  [20.4, S.B08, "School"],
  [23.0, S.B09, "Park"],
  [26.55, S.B10, "PopPop"],
  [28.5, S.B11, "Night"],
  [31.95, S.B12, "Followed"],
  [33.35, S.B13, "Fair"],
  [35.6, S.B14, "LetGo"],
  [37.55, S.B15, "Opened"],
  [39.65, S.B16, "Thousands"],
  [42.85, S.B17, "Lost"],
  [45.05, S.B18, "SadOnes"],
  [49.05, S.B19, "Saving"],
  [52.15, S.B20, "Turned"],
  [55.1, S.B21, "Anymore"],
  [57.65, S.B22, "Comment"],
];

const BOOMS: [number, number][] = [
  [16.05, 0.4],
  [25.87, 0.2],
  [26.69, 0.15],
  [27.36, 0.15],
  [27.63, 0.2],
  [38.84, 0.55],
  [51.52, 0.25],
  [56.96, 0.45],
];
const FLASHES: [number, string][] = [
  [16.05, "#14101c"],
  [38.84, "#fff0fb"],
  [51.52, "#ffe08a"],
  [56.96, "#ffffff"],
];
const HOT = ["TOWN", "BALLOON", "COLOR", "YELLOW", "HAPPY", "PINK", "KIND", "GREEN", "LAZY", "BLACK", "FOLLOWS", "NOBODY", "POPS", "POP", "FOLLOWED", "FAIR", "OPENED", "THOUSANDS", "COLORS", "LOST", "SAVING", "ME", "ANYMORE", "YOUR"];

export const BALLOON_DURATION_S = 60.0;

const BalloonCTA: React.FC<{ time: number }> = ({ time }) => {
  const a = 57.75;
  if (time < a) return null;
  const k = ease.outBack(clamp((time - a) / 0.4));
  const cols = ["#ff4d6d", "#ff9f1c", "#ffd23f", "#06d6a0", "#2ec4ff", "#b15cff", "#111111"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "62%", left: 0, right: 0, textAlign: "center", transform: `scale(${k})`, fontFamily: '"Luckiest Guy", sans-serif', fontSize: 84, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>
        WHAT COLOR IS
        <br />
        <span style={{ color: "#ffd23f" }}>YOUR</span> BALLOON?
      </div>
      <div style={{ position: "absolute", top: "77%", left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {cols.map((c, i) => {
          const kk = ease.outBack(clamp((time - a - 0.25 - i * 0.08) / 0.3));
          const bob = Math.sin(time * 3 + i) * 8;
          return <div key={c} style={{ width: 70, height: 84, borderRadius: "50% 50% 48% 48%", background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75) 0 10%, ${c} 26%)`, transform: `translateY(${bob}px) scale(${kk})`, boxShadow: "0 8px 16px rgba(0,0,0,0.45)", border: "3px solid #000" }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Balloon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < BALLOON_SHOTS.length; i++) if (T >= BALLOON_SHOTS[i][0]) idx = i;
  const [start, Shot] = BALLOON_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("balloon/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.22} color={c} />
      ))}
      <TopWord words={T < 57.7 ? (words as Word[]) : []} time={T} hot={HOT} />
      <BalloonCTA time={T} />
    </AbsoluteFill>
  );
};
