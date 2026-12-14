// Shared composition shell for the "In this town" single-narrator videos: shot switcher, boom shake,
// flashes, one-word top captions and a comment-bait CTA card.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Scene3D } from "./Scene3D";
import type { Word } from "./Captions";
import { Flash } from "./fx";
import { clamp, ease } from "./anim";
import { TopWord } from "./storyUI";

export type TownShotProps = { t: number; T: number; frame: number; shake: number };
export type TownSpec = {
  audio: string;
  words: Word[];
  shots: [number, React.FC<TownShotProps>, string][];
  booms: [number, number][];
  flashes: [number, string][];
  hot: string[];
  cta: { at: number; l1: string; l2: string; accent?: string; dots?: string[] };
};

const TownCTA: React.FC<{ time: number; cta: TownSpec["cta"] }> = ({ time, cta }) => {
  const { at, l1, l2, accent = "#ffd23f", dots = ["#ff4d6d", "#ff9f1c", "#ffd23f", "#06d6a0", "#2ec4ff", "#b15cff"] } = cta;
  if (time < at) return null;
  const k = ease.outBack(clamp((time - at) / 0.4));
  const parts = l2.split("*");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "62%", left: 40, right: 40, textAlign: "center", transform: `scale(${k})`, fontFamily: '"Luckiest Guy", sans-serif', fontSize: 80, lineHeight: 1.1, color: "#fff", WebkitTextStroke: "6px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>
        {l1}
        <br />
        {parts.map((p, i) => (i % 2 ? <span key={i} style={{ color: accent }}>{p}</span> : <span key={i}>{p}</span>))}
      </div>
      <div style={{ position: "absolute", top: "78%", left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {dots.map((c, i) => {
          const kk = ease.outBack(clamp((time - at - 0.25 - i * 0.08) / 0.3));
          const bob = Math.sin(time * 3 + i) * 8;
          return <div key={i} style={{ width: 62, height: 62, borderRadius: "50%", background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.8) 0 10%, ${c} 30%)`, transform: `translateY(${bob}px) scale(${kk})`, boxShadow: `0 0 26px ${c}`, border: "3px solid #000" }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

export const TownVideo: React.FC<{ spec: TownSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  let idx = 0;
  for (let i = 0; i < spec.shots.length; i++) if (T >= spec.shots[i][0]) idx = i;
  const [start, Shot] = spec.shots[idx];
  const shake = spec.booms.reduce((acc, [b, amp]) => (T >= b ? acc + amp * Math.exp(-(T - b) * 7) : acc), 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile(spec.audio)} />
      <Scene3D>
        <Shot t={T - start} T={T} frame={frame} shake={shake} />
      </Scene3D>
      {spec.flashes.map(([f, c]) => (
        <Flash key={f} t={T - f} dur={0.22} color={c} />
      ))}
      <TopWord words={T < spec.cta.at - 0.05 ? spec.words : []} time={T} hot={spec.hot} />
      <TownCTA time={T} cta={spec.cta} />
    </AbsoluteFill>
  );
};
