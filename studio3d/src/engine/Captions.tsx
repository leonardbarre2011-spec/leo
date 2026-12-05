// Word-by-word captions in the middle of the screen, synced to word timestamps.
import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp, ease } from "./anim";

export type Word = { w: string; s: number; e: number };

const clean = (w: string) => w.replace(/[.,!?"“”]/g, "").toUpperCase();

export const Captions: React.FC<{ words: Word[]; time: number; highlight?: string[]; color?: string; accent?: string; y?: string }> = ({
  words,
  time,
  highlight = [],
  color = "#ffffff",
  accent = "#ffd400",
  y = "64%",
}) => {
  // timestamps from speech-to-text can be slightly out of order: keep monotonic
  let idx = -1;
  let start = 0;
  let last = -Infinity;
  for (let i = 0; i < words.length; i++) {
    const s = Math.max(words[i].s, last);
    last = s;
    if (s <= time + 0.03) {
      idx = i;
      start = s;
    }
  }
  if (idx < 0) return null;
  const w = words[idx];
  // hide during long silences after the word
  if (time > w.e + 0.6) return null;
  const word = clean(w.w);
  const isHot = highlight.includes(word);
  const k = clamp((time - start) / 0.12);
  const scale = 0.6 + 0.4 * ease.outBack(k);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: y,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `translateY(-50%) scale(${scale}) rotate(${isHot ? -3 : 0}deg)`,
          fontFamily: '"Luckiest Guy", sans-serif',
          fontSize: isHot ? 150 : 120,
          lineHeight: 1,
          color: isHot ? accent : color,
          WebkitTextStroke: "14px #000",
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.35)",
          letterSpacing: 2,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};
