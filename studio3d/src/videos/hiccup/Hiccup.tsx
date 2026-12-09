// "Every time my son hiccups… gravity turns off" – main composition (22 shots).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const HICCUP_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.H01, "Hook"],
  [0.85, S.H02, "Before"],
  [1.75, S.H03, "Hic1"],
  [2.32, S.H04, "Lift"],
  [3.57, S.H05, "Ceiling"],
  [5.07, S.H06, "DogSwim"],
  [6.08, S.H07, "Paddle"],
  [7.42, S.H08, "Test"],
  [8.81, S.H09, "PencilsDown"],
  [9.95, S.H10, "Hic2"],
  [10.49, S.H11, "ThirtyKids"],
  [12.08, S.H12, "Hour"],
  [13.13, S.H13, "Tried"],
  [14.09, S.H14, "Water"],
  [14.74, S.H15, "Scare"],
  [15.0, S.H16, "Breath"],
  [16.34, S.H17, "Hic3"],
  [16.89, S.H18, "Strapped"],
  [18.63, S.H19, "Grandma"],
  [20.44, S.H20, "DrinkUp"],
  [20.96, S.H21, "Chug"],
  [21.43, S.H22, "Run"],
];

const HICS = [1.75, 9.95, 16.34];
const BOOMS: [number, number][] = [
  [1.75, 0.4],
  [9.95, 0.45],
  [16.34, 0.45],
  [21.43, 0.35],
];
const FLASHES: [number, string][] = [
  [1.75, "#d6f6ff"],
  [9.95, "#d6f6ff"],
  [16.34, "#d6f6ff"],
  [21.43, "#ffffff"],
];
const SPEED: [number, number][] = [[16.34, 16.85]];
const HOT = ["HICCUPS", "HIC", "GRAVITY", "OFF", "CEILING", "DOG", "SWIM", "AIR", "MATH", "TEST", "PENCILS", "DOWN", "THIRTY", "KIDS", "HOUR", "EVERYTHING", "WATER", "SCARING", "BREATH", "STRAPPED", "GRANDMA", "SODA", "SWEETIE", "COMMENT", "RUN"];

/** zero-g windows */
const ZERO_G: [number, number][] = [
  [0, 0.85],
  [1.75, 7.42],
  [9.95, 13.13],
  [16.34, 16.89],
];

/** "GRAVITY: OFF" HUD with a little floating apple */
const GravityHUD: React.FC<{ T: number }> = ({ T }) => {
  const w = ZERO_G.find(([a, b]) => T >= a && T < b);
  if (!w) return null;
  const s = T - w[0];
  const pop = Math.min(1, s / 0.12);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 175, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * pop})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(10,20,40,0.55)", borderRadius: 26, padding: "12px 34px", border: "3px solid rgba(140,220,255,0.8)", boxShadow: "0 0 24px rgba(120,210,255,0.6)" }}>
          <div style={{ fontSize: 70, transform: `translateY(${Math.sin(T * 4) * 8}px) rotate(${Math.sin(T * 2) * 15}deg)` }}>🍎</div>
          <div style={{ color: "#fff", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 70, letterSpacing: 3, textShadow: "0 0 16px rgba(120,210,255,0.9)" }}>
            GRAVITY: <span style={{ color: "#ff4d6d" }}>OFF</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** comic "HIC!" burst at each hiccup */
const HicBurst: React.FC<{ T: number }> = ({ T }) => {
  const h = HICS.find((x) => T >= x && T < x + 0.55);
  if (h === undefined) return null;
  const s = (T - h) / 0.55;
  const sc = s < 0.2 ? 0.4 + (s / 0.2) * 0.8 : 1.2 - (s - 0.2) * 0.25;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "center", alignItems: "center" }}>
      <div style={{ marginTop: -420, transform: `scale(${sc}) rotate(-8deg)`, opacity: s > 0.8 ? (1 - s) / 0.2 : 1, color: "#ffe14d", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 200, WebkitTextStroke: "10px #1a1a2e", textShadow: "0 12px 0 #1a1a2e" }}>HIC!</div>
    </AbsoluteFill>
  );
};

export const HICCUP_DURATION_S = 23.5;

export const Hiccup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < HICCUP_SHOTS.length; i++) if (T >= HICCUP_SHOTS[i][0]) idx = i;
  const [start, Shot] = HICCUP_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("hiccup/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <GravityHUD T={T} />
      <HicBurst T={T} />
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
