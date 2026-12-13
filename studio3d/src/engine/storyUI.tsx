// "Roblox story" overlay kit: one-word captions at the top, green/red stat pop-ups ("+1 YEAR"),
// white handwritten speech bubbles with a tail, and a BREAKING NEWS lower third.
import React from "react";
import { AbsoluteFill } from "remotion";
import { clamp, ease } from "./anim";
import type { Word } from "./Captions";

const strip = (w: string) => w.replace(/[.,!?"“”…]/g, "").replace(/\.\.\./g, "");

/** one word at a time, top of frame, white heavy sans with soft shadow (story-edit style) */
export const TopWord: React.FC<{ words: Word[]; time: number; hot?: string[] }> = ({ words, time, hot = [] }) => {
  let idx = -1;
  let last = -Infinity;
  let start = 0;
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
  if (time > w.e + 0.5) return null;
  const word = strip(w.w);
  const isHot = hot.includes(word.toUpperCase());
  const k = clamp((time - start) / 0.1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "9%",
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${0.85 + 0.15 * ease.outBack(k)})`,
          fontFamily: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
          fontWeight: 900,
          fontSize: isHot ? 96 : 84,
          color: isHot ? "#ffe066" : "#ffffff",
          WebkitTextStroke: "5px rgba(0,0,0,0.85)",
          paintOrder: "stroke fill",
          textShadow: "0 6px 0 rgba(0,0,0,0.45), 0 0 24px rgba(0,0,0,0.35)",
          letterSpacing: 1,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

export type Pop = { t: number; text: string; good?: boolean; x?: number; y?: number; big?: boolean };

/** stat pop-up pill: pops in, drifts up, fades after ~1.3 s */
export const StatPops: React.FC<{ pops: Pop[]; time: number }> = ({ pops, time }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {pops.map((p, i) => {
      const dt = time - p.t;
      const life = p.big ? 2.2 : 1.35;
      if (dt < 0 || dt > life) return null;
      const s = ease.outBack(clamp(dt / 0.18));
      const fade = 1 - clamp((dt - (life - 0.3)) / 0.3);
      const good = p.good ?? false;
      const bg = good ? "linear-gradient(#5dff6a, #19c22b)" : "linear-gradient(#ff6a5d, #d0201a)";
      const border = good ? "#0b6b14" : "#7a0d08";
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${p.x ?? 50}%`,
            top: `${(p.y ?? 30) - dt * 2.2}%`,
            transform: `translate(-50%, -50%) scale(${s * (p.big ? 1.5 : 1)}) rotate(${good ? -3 : 3}deg)`,
            opacity: fade,
            background: bg,
            border: `6px solid ${border}`,
            borderRadius: 26,
            padding: "10px 30px",
            fontFamily: '"Arial Black", Arial, sans-serif',
            fontWeight: 900,
            fontSize: 58,
            color: "#fff",
            WebkitTextStroke: `3px ${border}`,
            paintOrder: "stroke fill",
            boxShadow: `0 0 34px ${good ? "rgba(80,255,110,0.75)" : "rgba(255,70,60,0.75)"}, 0 8px 0 rgba(0,0,0,0.35)`,
            whiteSpace: "nowrap",
          }}
        >
          {p.text}
        </div>
      );
    })}
  </AbsoluteFill>
);

export type Bubble = { a: number; b: number; text: string; x?: number; y?: number; tail?: "left" | "right" | "down" };

/** white rounded speech bubble, handwritten, with a little tail */
export const Bubbles: React.FC<{ items: Bubble[]; time: number }> = ({ items, time }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {items.map((q, i) => {
      if (time < q.a || time > q.b) return null;
      const s = ease.outBack(clamp((time - q.a) / 0.16));
      const out = clamp((q.b - time) / 0.12);
      const tail = q.tail ?? "down";
      return (
        <div key={i} style={{ position: "absolute", left: `${q.x ?? 50}%`, top: `${q.y ?? 34}%`, transform: `translate(-50%, -50%) scale(${s * out})` }}>
          <div
            style={{
              position: "relative",
              background: "#fff",
              borderRadius: 48,
              padding: "26px 40px",
              maxWidth: 640,
              fontFamily: '"Luckiest Guy", "Arial Black", sans-serif',
              fontSize: 50,
              letterSpacing: 1,
              lineHeight: 1.12,
              color: "#151515",
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
            }}
          >
            {q.text}
            <div
              style={{
                position: "absolute",
                bottom: -26,
                left: tail === "left" ? "22%" : tail === "right" ? "72%" : "47%",
                width: 0,
                height: 0,
                borderLeft: "22px solid transparent",
                borderRight: "22px solid transparent",
                borderTop: "30px solid #fff",
                transform: `skewX(${tail === "left" ? 20 : tail === "right" ? -20 : 0}deg)`,
              }}
            />
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);

/** BREAKING NEWS lower third */
export const NewsLower: React.FC<{ a: number; b: number; time: number; title: string; sub: string }> = ({ a, b, time, title, sub }) => {
  if (time < a || time > b) return null;
  const k = ease.out(clamp((time - a) / 0.25));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: "18%", transform: `translateX(${(1 - k) * -110}%)` }}>
        <div style={{ display: "inline-block", background: "#d62828", color: "#fff", fontFamily: '"Arial Black", Arial', fontSize: 46, padding: "10px 26px", fontWeight: 900, letterSpacing: 2 }}>BREAKING NEWS</div>
        <div style={{ background: "rgba(255,255,255,0.96)", color: "#111", fontFamily: '"Arial Black", Arial', fontSize: 50, padding: "14px 26px", fontWeight: 900 }}>{title}</div>
        <div style={{ background: "#1b2a4a", color: "#fff", fontFamily: "Arial", fontSize: 36, padding: "10px 26px", fontWeight: 700 }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};
