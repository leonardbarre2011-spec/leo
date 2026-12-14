// "In this world, everyone's thoughts float above their head" — PART 2 (baby boss + PART 3 CTA).
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "../../engine/Scene3D";
import type { Word } from "../../engine/Captions";
import { Flash } from "../../engine/fx";
import { clamp, ease } from "../../engine/anim";
import { Bubbles, TopWord, type Bubble } from "../../engine/storyUI";
import words from "./words.json";
import * as S from "./shots";

export const THOUGHT2_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.P01, "Target"],
  [2.9, S.P02, "Looking"],
  [4.5, S.P03, "Sweetie"],
  [7.25, S.P04, "Run"],
  [8.2, S.P05, "WeRan"],
  [8.9, S.P06, "Hallway"],
  [12.0, S.P07, "Home"],
  [13.4, S.P08, "Collect"],
  [16.3, S.P09, "WhyNot"],
  [17.6, S.P10, "OneOfThem"],
  [20.7, S.P11, "Knock"],
  [22.18, S.P12, "Her"],
  [23.7, S.P13, "Crawl"],
  [25.6, S.P14, "GooGaga"],
  [26.6, S.P15, "Swell"],
  [28.2, S.P16, "Filled"],
  [29.8, S.P17, "Abort"],
  [32.75, S.P18, "Boss"],
  [34.13, S.P19, "Crown"],
  [35.95, S.P20, "Part3"],
];

const BUBBLES: Bubble[] = [
  { a: 4.6, b: 7.2, text: "Nova, sweetie... why is your head so quiet?", x: 50, y: 68, tail: "down" },
  { a: 7.33, b: 8.15, text: "Run.", x: 50, y: 70, tail: "down" },
  { a: 13.5, b: 16.25, text: "They're not teachers. They collect secrets.", x: 50, y: 70, tail: "down" },
  { a: 16.36, b: 17.55, text: "Then why can't they read you?", x: 50, y: 70, tail: "down" },
  { a: 17.67, b: 20.1, text: "Because I used to be one of them.", x: 50, y: 70, tail: "down" },
  { a: 25.7, b: 26.55, text: "Goo gaga.", x: 50, y: 72, tail: "down" },
  { a: 32.84, b: 35.3, text: "Your sister... is the boss of all of them.", x: 50, y: 70, tail: "down" },
];

const BOOMS: [number, number][] = [
  [2.04, 0.4],
  [11.18, 0.35],
  [19.23, 0.3],
  [22.41, 0.45],
  [28.21, 0.6],
  [34.13, 0.3],
  [37.27, 0.2],
];
const FLASHES: [number, string][] = [
  [2.04, "#ff2a3a"],
  [11.18, "#ff2a3a"],
  [22.41, "#ff2a3a"],
  [28.21, "#ffd27a"],
  [34.13, "#ffffff"],
];
const HOT = ["TARGET", "FOUND", "RAN", "RED", "HOUSE", "TEACHERS", "SECRETS", "THEM", "KNOCKED", "HER", "BABY", "BIG", "ROOM", "FASTER", "BOSS", "THREE", "FOLLOW"];

export const THOUGHTS2_DURATION_S = 39.4;

const PartBadge: React.FC<{ time: number }> = ({ time }) => {
  const k = ease.outBack(clamp((time - 0.15) / 0.3));
  return (
    <div style={{ position: "absolute", left: 44, top: 46, transform: `scale(${k})`, transformOrigin: "left top", background: "#e02435", color: "#fff", fontFamily: '"Luckiest Guy", sans-serif', fontSize: 52, padding: "14px 30px 6px", borderRadius: 18, boxShadow: "0 8px 22px rgba(0,0,0,0.45)", letterSpacing: 2 }}>
      PART 2
    </div>
  );
};

const FollowCTA: React.FC<{ time: number; frame: number }> = ({ time, frame }) => {
  const a = 36.0;
  if (time < a) return null;
  const k = ease.outBack(clamp((time - a) / 0.35));
  const k2 = ease.outBack(clamp((time - 36.7) / 0.3));
  const tap = clamp((time - 37.3) / 0.25);
  const pressed = time > 37.55;
  const pulse = 1 + Math.sin(frame * 0.35) * 0.03;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "58%", left: 0, right: 0, textAlign: "center", transform: `scale(${k})`, fontFamily: '"Luckiest Guy", sans-serif', fontSize: 96, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>
        PART 3 <span style={{ color: "#ff3344" }}>TOMORROW</span>
      </div>
      <div style={{ position: "absolute", top: "70%", left: "50%", transform: `translate(-50%, 0) scale(${k2 * pulse * (pressed ? 0.94 : 1)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: pressed ? "#3a3a44" : "#ff2d46", color: "#fff", fontFamily: '"Arial Black", Arial, sans-serif', fontWeight: 900, fontSize: 64, padding: "26px 64px", borderRadius: 80, boxShadow: "0 12px 34px rgba(0,0,0,0.55)", border: "5px solid #fff" }}>
          <span style={{ fontSize: 74 }}>{pressed ? "✓" : "+"}</span>
          {pressed ? "FOLLOWING" : "FOLLOW"}
        </div>
        <div style={{ position: "absolute", right: -40, bottom: -70, fontSize: 110, transform: `translate(${(1 - tap) * 120}px, ${(1 - tap) * 140}px) scale(${pressed ? 0.9 : 1})`, opacity: k2, filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.5))" }}>👆</div>
      </div>
    </AbsoluteFill>
  );
};

export const Thoughts2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < THOUGHT2_SHOTS.length; i++) if (T >= THOUGHT2_SHOTS[i][0]) idx = i;
  const [start, Shot] = THOUGHT2_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const nar = (words as Word[]).filter((w) => !BUBBLES.some((b) => w.s >= b.a - 0.05 && w.s < b.b - 0.1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("thoughts2/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <TopWord words={T < 35.95 ? nar : []} time={T} hot={HOT} />
      <Bubbles items={BUBBLES} time={T} />
      <PartBadge time={T} />
      <FollowCTA time={T} frame={frame} />
    </AbsoluteFill>
  );
};
