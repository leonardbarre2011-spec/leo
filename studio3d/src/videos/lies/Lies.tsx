// "My son grows a foot taller every time he lies" – main composition (22 shots, loops).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const LIES_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.L01, "Hook"],
  [0.96, S.L02, "Sneaker"],
  [1.77, S.L03, "Kitchen"],
  [3.01, S.L04, "Cookies"],
  [4.02, S.L05, "No"],
  [4.69, S.L06, "Teeth"],
  [5.95, S.L07, "Yes"],
  [6.66, S.L08, "Breakfast"],
  [7.85, S.L09, "Ceiling"],
  [8.89, S.L10, "School"],
  [9.38, S.L11, "Teacher"],
  [11.29, S.L12, "Dog"],
  [12.69, S.L13, "Roof"],
  [13.57, S.L14, "NoRoof"],
  [14.71, S.L15, "News"],
  [15.78, S.L16, "Giant?"],
  [16.84, S.L17, "Sweat"],
  [17.95, S.L18, "NoBoom"],
  [18.72, S.L19, "Clouds"],
  [19.73, S.L20, "Wide"],
  [20.55, S.L21, "StillSays"],
  [21.51, S.L22, "Loop"],
];

const BOOMS: [number, number][] = [
  [4.28, 0.35],
  [6.22, 0.3],
  [8.33, 0.4],
  [12.74, 0.55],
  [18.16, 0.65],
];
const FLASHES: [number, string][] = [
  [4.28, "#f1dcff"],
  [8.33, "#ffffff"],
  [12.74, "#ffe2a0"],
  [18.16, "#ffffff"],
];
const SPEED: [number, number][] = [
  [12.74, 13.3],
  [18.16, 18.72],
];
const HOT = ["GROWS", "FOOT", "TALLER", "LIES", "COOKIES", "NO", "TEETH", "YES", "CEILING", "SCHOOL", "TEACHER", "HOMEWORK", "DOG", "ROOF", "ANYMORE", "NEWS", "GIANT", "CLOUDS", "STILL", "DIDN'T"];

/** TV "breaking news" lower third while the news crew is on screen */
const NewsBanner: React.FC<{ T: number }> = ({ T }) => {
  const a = 14.85, b = 18.6;
  if (T < a || T > b) return null;
  const k = Math.min(1, (T - a) / 0.25, (b - T) / 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1540, transform: `translateX(${(1 - k) * -1100}px)`, fontFamily: "Arial Black, Arial, sans-serif" }}>
      <div style={{ display: "inline-block", background: "#d62828", color: "#fff", fontSize: 46, padding: "10px 26px", fontWeight: 900, letterSpacing: 2 }}>BREAKING NEWS</div>
      <div style={{ background: "rgba(255,255,255,0.96)", color: "#111", fontSize: 50, padding: "14px 26px", fontWeight: 900 }}>GIANT KID SAYS HE IS NOT A GIANT</div>
      <div style={{ background: "#1d3557", color: "#fff", fontSize: 32, padding: "8px 26px", fontWeight: 700 }}>LIVE • MAPLEWOOD SCHOOL • ROOF STATUS: GONE</div>
    </div>
  );
};

export const LIES_DURATION_S = 22.5;

export const Lies: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < LIES_SHOTS.length; i++) if (T >= LIES_SHOTS[i][0]) idx = i;
  const [start, Shot] = LIES_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("lies/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <NewsBanner T={T} />
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
