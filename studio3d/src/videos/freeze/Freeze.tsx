// "My son freezes time every time someone yells his name" – main composition (22 shots).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import { Captions, type Word } from "../../engine/Captions";
import { Flash, SpeedLines, Vignette } from "../../engine/fx";
import { clamp } from "../../engine/anim";
import words from "./words.json";
import * as S from "./shots";

export const FREEZE_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.Z01, "Hook"],
  [1.15, S.Z02, "Sneak"],
  [2.72, S.Z03, "MomSees"],
  [3.22, S.Z04, "LEO"],
  [4.01, S.Z05, "Milk"],
  [5.54, S.Z06, "Dog"],
  [6.94, S.Z07, "Cake"],
  [8.45, S.Z08, "Class"],
  [9.86, S.Z09, "Teacher"],
  [11.43, S.Z10, "Copy"],
  [12.81, S.Z11, "APlus"],
  [13.71, S.Z12, "Bully"],
  [14.63, S.Z13, "YoLeo"],
  [15.88, S.Z14, "Laces"],
  [16.75, S.Z15, "Trip"],
  [17.78, S.Z16, "Baby"],
  [19.49, S.Z17, "FirstWord"],
  [20.38, S.Z18, "BabyLEO"],
  [21.1, S.Z19, "SixHours"],
  [23.14, S.Z20, "Tuesday"],
  [24.2, S.Z21, "Shh"],
  [25.6, S.Z22, "Dont"],
];

const BOOMS: [number, number][] = [
  [3.45, 0.4],
  [10.03, 0.35],
  [15.24, 0.35],
  [16.99, 0.4],
  [20.38, 0.5],
  [26.41, 0.45],
];
const FLASHES: [number, string][] = [
  [3.45, "#cfe4ff"],
  [10.03, "#cfe4ff"],
  [15.24, "#cfe4ff"],
  [20.38, "#cfe4ff"],
  [26.41, "#ffffff"],
];
const SPEED: [number, number][] = [[16.99, 17.4]];
const HOT = ["FREEZES", "TIME", "NAME", "LEO", "MILK", "MID-AIR", "DOG", "MID-JUMP", "CAKE", "TEACHER", "TEST", "COPIED", "SMARTEST", "BULLY", "SHOES", "TOGETHER", "BABY", "FIRST", "SIX", "HOURS", "TUESDAY", "DON'T", "COMMENT"];

/** time-stopped windows (everyone but Leo is frozen) */
const FREEZES: [number, number][] = [
  [0, 1.15],
  [3.45, 8.45],
  [10.03, 13.71],
  [15.24, 16.75],
  [20.38, 21.1],
  [23.14, 24.2],
  [26.41, 99],
];
const frozenAt = (T: number) => {
  if (T >= 21.1 && T < 23.14) return Math.floor((T - 21.1) / 0.3) % 2 === 0; // baby keeps yelling: strobe
  return FREEZES.some(([a, b]) => T >= a && T < b);
};
const freezeStart = (T: number) => {
  const w = FREEZES.find(([a, b]) => T >= a && T < b);
  return w ? w[0] : T >= 21.1 && T < 23.14 ? 21.1 + Math.floor((T - 21.1) / 0.3) * 0.3 : -9;
};

/** "time stopped" HUD: cold desaturated grade, pause glyph, frozen clock stamp */
const FreezeHUD: React.FC<{ T: number; on: boolean }> = ({ T, on }) => {
  if (!on) return null;
  const s = T - freezeStart(T);
  const pop = Math.min(1, s / 0.12);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(120,170,255,0.05) 40%, rgba(40,80,170,0.35) 100%)" }} />
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, justifyContent: "center", display: "flex", alignItems: "center", gap: 18, opacity: 0.92, transform: `scale(${0.6 + 0.4 * pop})`, transformOrigin: "center center" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ width: 30, height: 100, background: "#fff", borderRadius: 4, boxShadow: "0 0 18px rgba(140,190,255,0.9)" }} />
          <div style={{ width: 30, height: 100, background: "#fff", borderRadius: 4, boxShadow: "0 0 18px rgba(140,190,255,0.9)" }} />
        </div>
        <div style={{ color: "#fff", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 78, letterSpacing: 5, textShadow: "0 0 18px rgba(120,170,255,0.9), 0 4px 0 rgba(0,0,0,0.4)" }}>TIME STOPPED</div>
      </div>
    </AbsoluteFill>
  );
};

export const FREEZE_DURATION_S = 27.3;

export const Freeze: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < FREEZE_SHOTS.length; i++) if (T >= FREEZE_SHOTS[i][0]) idx = i;
  const [start, Shot] = FREEZE_SHOTS[idx];
  const frozen = frozenAt(T);
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const speed = SPEED.reduce((acc, [a, b]) => Math.max(acc, T >= a && T < b ? 1 - clamp((T - a) / (b - a)) * 0.6 : 0), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("freeze/audio.mp3")} />
      <AbsoluteFill style={{ filter: frozen ? "saturate(0.45) brightness(1.04) contrast(1.06) hue-rotate(-8deg)" : "none" }}>
        <Scene3D>
          <Shot t={T - start} T={T} frame={frame} shake={shake} />
        </Scene3D>
      </AbsoluteFill>
      <Vignette />
      <SpeedLines opacity={speed * 0.55} frame={frame} />
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <FreezeHUD T={T} on={frozen} />
      <Captions words={words as Word[]} time={T} highlight={HOT} />
    </AbsoluteFill>
  );
};
