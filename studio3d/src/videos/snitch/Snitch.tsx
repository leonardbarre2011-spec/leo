// "My son can talk to animals… problem is, they ALL snitch" – main composition (21 shots).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const SNITCH_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.S01, "Hook"],
  [0.83, S.S02, "Crew"],
  [1.72, S.S03, "Turn"],
  [2.49, S.S04, "Snitch"],
  [3.34, S.S05, "Dog"],
  [3.92, S.S06, "Sandwich"],
  [4.96, S.S07, "Cat"],
  [5.72, S.S08, "Twice"],
  [7.01, S.S09, "Parrot"],
  [7.92, S.S10, "Grab"],
  [9.11, S.S11, "Deal"],
  [10.91, S.S12, "Silence"],
  [11.93, S.S13, "Week"],
  [12.82, S.S14, "Video"],
  [14.18, S.S15, "Coo"],
  [15.12, S.S16, "Screen"],
  [15.9, S.S17, "School"],
  [16.93, S.S18, "Drive"],
  [18.39, S.S19, "Pay"],
  [19.39, S.S20, "Bread"],
  [20.59, S.S21, "Comment"],
];

const BOOMS: [number, number][] = [
  [2.94, 0.4],
  [8.46, 0.35],
  [17.66, 0.55],
  [19.7, 0.15],
];
const FLASHES: [number, string][] = [
  [2.94, "#ffffff"],
  [8.46, "#ffe3e3"],
  [17.66, "#ffffff"],
];
const SPEED: [number, number][] = [
  [17.3, 18.2],
];
const HOT = ["ANIMALS", "SNITCH", "SANDWICH", "SCHOOL", "TWICE", "GIRLFRIEND", "GIRLFRIEND!", "DEAL", "PIGEONS", "SILENCE", "WEEK", "VIDEO", "SQUIRRELS", "DRIVE", "CAR", "BREAD", "COMMENT", "ANIMAL", "YOU"];

/** "DAY 1 … DAY 7" time-lapse stamp during "For one week" */
const DayCounter: React.FC<{ T: number }> = ({ T }) => {
  const a = 11.93;
  const b = 12.82;
  if (T < a || T >= b) return null;
  const day = Math.min(7, 1 + Math.floor(((T - a) / (b - a - 0.15)) * 7));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "rgba(0,0,0,0.6)", borderRadius: 22, padding: "14px 40px", color: "#fff", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 86, letterSpacing: 4 }}>
          DAY <span style={{ color: "#ffd23f" }}>{day}</span>/7
        </div>
      </div>
      <div style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", color: "#fff", fontFamily: "Arial, sans-serif", fontSize: 44, opacity: 0.85, textShadow: "0 3px 6px rgba(0,0,0,0.6)" }}>
        0 snitches reported
      </div>
    </AbsoluteFill>
  );
};

export const SNITCH_DURATION_S = 22.7;

export const Snitch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < SNITCH_SHOTS.length; i++) if (T >= SNITCH_SHOTS[i][0]) idx = i;
  const [start, Shot] = SNITCH_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("snitch/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <DayCounter T={T} />
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
