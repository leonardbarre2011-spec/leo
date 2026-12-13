// "In this world, everyone's thoughts float above their head" — PART 1 (cliffhanger + follow CTA).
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

export const THOUGHT_SHOTS: [number, React.FC<S.ShotProps>, string][] = [
  [0.0, S.S01, "Hook"],
  [2.8, S.S02, "Secret"],
  [4.45, S.S03, "Haircut"],
  [6.05, S.S04, "Mushroom"],
  [7.55, S.S05, "Couch"],
  [8.6, S.S06, "Baby"],
  [10.5, S.S07, "GooGaga"],
  [12.45, S.S08, "School"],
  [14.55, S.S09, "Teacher"],
  [17.35, S.S10, "NewGirl"],
  [18.75, S.S11, "Above"],
  [20.5, S.S12, "Nothing"],
  [21.7, S.S13, "NoThoughts"],
  [23.6, S.S14, "SatDown"],
  [25.2, S.S15, "Disappeared"],
  [27.15, S.S16, "Whisper"],
  [30.25, S.S17, "WhosThey"],
  [31.1, S.S18, "Looked"],
  [32.45, S.S19, "Target"],
  [36.2, S.S20, "Part2"],
];

const BUBBLES: Bubble[] = [
  { a: 4.55, b: 6.0, text: "Do you like my new haircut?", x: 50, y: 66, tail: "down" },
  { a: 6.12, b: 7.5, text: "I love it, honey!", x: 50, y: 66, tail: "down" },
  { a: 10.57, b: 11.25, text: "Goo gaga.", x: 50, y: 70, tail: "down" },
  { a: 14.61, b: 16.3, text: "I love teaching you all!", x: 50, y: 68, tail: "down" },
  { a: 27.2, b: 28.3, text: "Don't scream.", x: 50, y: 70, tail: "down" },
  { a: 28.43, b: 30.2, text: "Now they can't read us.", x: 50, y: 70, tail: "down" },
  { a: 30.32, b: 31.05, text: "Who's they?", x: 50, y: 70, tail: "down" },
];

const BOOMS: [number, number][] = [
  [2.21, 0.25],
  [20.54, 0.4],
  [25.8, 0.35],
  [34.02, 0.6],
  [37.04, 0.2],
];
const FLASHES: [number, string][] = [
  [20.54, "#ffffff"],
  [25.8, "#ffffff"],
  [34.02, "#ff2a3a"],
];
const HOT = ["WORLD", "THOUGHTS", "HEAD", "SECRET", "BABY", "SCHOOL", "WORSE", "NEW", "GIRL", "NOTHING", "SECRETS", "DISAPPEARED", "TEACHER", "CHANGED", "TWO", "FOLLOW"];

export const THOUGHTS_DURATION_S = 39.0;

const PartBadge: React.FC<{ time: number }> = ({ time }) => {
  const k = ease.outBack(clamp((time - 0.15) / 0.3));
  return (
    <div style={{ position: "absolute", left: 44, top: 46, transform: `scale(${k})`, transformOrigin: "left top", background: "#e02435", color: "#fff", fontFamily: '"Luckiest Guy", sans-serif', fontSize: 52, padding: "14px 30px 6px", borderRadius: 18, boxShadow: "0 8px 22px rgba(0,0,0,0.45)", letterSpacing: 2 }}>
      PART 1
    </div>
  );
};

const FollowCTA: React.FC<{ time: number; frame: number }> = ({ time, frame }) => {
  const a = 36.25;
  if (time < a) return null;
  const k = ease.outBack(clamp((time - a) / 0.35));
  const k2 = ease.outBack(clamp((time - 37.04) / 0.3));
  const tap = clamp((time - 37.5) / 0.25);
  const pressed = time > 37.75;
  const pulse = 1 + Math.sin(frame * 0.35) * 0.03;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "58%", left: 0, right: 0, textAlign: "center", transform: `scale(${k})`, fontFamily: '"Luckiest Guy", sans-serif', fontSize: 96, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>
        PART 2 <span style={{ color: "#ff3344" }}>TOMORROW</span>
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

export const Thoughts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < THOUGHT_SHOTS.length; i++) if (T >= THOUGHT_SHOTS[i][0]) idx = i;
  const [start, Shot] = THOUGHT_SHOTS[idx];
  const shake = BOOMS.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  const nar = (words as Word[]).filter((w) => !BUBBLES.some((b) => w.s >= b.a - 0.05 && w.s < b.b - 0.1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("thoughts/audio.mp3")} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {FLASHES.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.2} color={c} />
      ))}
      <TopWord words={T < 36.2 ? nar : []} time={T} hot={HOT} />
      <Bubbles items={BUBBLES} time={T} />
      <PartBadge time={T} />
      <FollowCTA time={T} frame={frame} />
    </AbsoluteFill>
  );
};
