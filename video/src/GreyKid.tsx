import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { World } from "./World";
import { buildWords, KEYWORD_COLORS, SEGMENTS, smooth } from "./timeline";

const INTRO_END = 5.2;
const OUTRO_START = 120.5;

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const words = useMemo(() => buildWords(), []);
  const cur = words.find((w) => t >= w.start && t < w.end + 0.25);
  if (!cur) return null;
  const chunk = words.filter((w) => w.chunk === cur.chunk);
  const villain = SEGMENTS.some((s, i) => s.villain && t >= s.start && t < (SEGMENTS[i + 1]?.start ?? 999));
  const pop = interpolate(t - cur.start, [0, 0.12], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1180,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 34px",
        fontFamily: "'Arial Black', 'Helvetica Neue', Arial, sans-serif",
        fontWeight: 900,
        fontSize: villain ? 104 : 92,
        lineHeight: 1.15,
        textTransform: "uppercase",
        letterSpacing: villain ? 4 : 0,
      }}
    >
      {chunk.map((w, i) => {
        const clean = w.text.replace(/[^\w']/g, "");
        const kw = KEYWORD_COLORS.find(([re]) => re.test(clean))?.[1];
        const isCur = w === cur;
        const color = villain ? "#7dff6a" : isCur ? kw ?? "#ffe14a" : kw ?? "#ffffff";
        return (
          <span
            key={i}
            style={{
              color,
              scale: isCur ? String(pop * 1.08) : "1",
              WebkitTextStroke: "10px #000",
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(0,0,0,0.55)",
              display: "inline-block",
            }}
          >
            {w.text.replace(/\.\.\.$/, "…")}
          </span>
        );
      })}
    </div>
  );
};

const KeyArt: React.FC<{ src: string; t0: number; t1: number; t: number; fit: "cover" | "contain" }> = ({ src, t0, t1, t, fit }) => {
  const k = (t - t0) / (t1 - t0);
  const scale = 1 + 0.18 * k;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {fit === "contain" && (
        <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.6) saturate(1.4)", scale: "1.2" }} />
      )}
      <Img
        src={staticFile(src)}
        style={{
          position: "absolute",
          width: "100%",
          height: fit === "contain" ? 1080 * (1152 / 2048) * 1.55 : "100%",
          top: fit === "contain" ? 360 : 0,
          objectFit: "cover",
          objectPosition: "50% 50%",
          scale: String(scale),
        }}
      />
    </AbsoluteFill>
  );
};

export const GreyKid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const flash = Math.max(
    interpolate(t, [35.2, 35.35, 36.4], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [105.8, 106.0, 107.4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [84.4, 84.5, 85.2], [0, 0.5, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [OUTRO_START - 0.1, OUTRO_START, OUTRO_START + 0.4], [0, 0.6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const greenTint = smooth(t, 46.9, 50) - smooth(t, 106, 109);
  const showWorld = t >= INTRO_END - 0.01 && t < OUTRO_START;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {showWorld && (
        <AbsoluteFill style={{ filter: `saturate(${1.25 - greenTint * 0.2}) contrast(1.08)` }}>
          <ThreeCanvas width={width} height={height} camera={{ fov: 42, near: 0.1, far: 200, position: [0, 3, 10] }}>
            <World t={t} />
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      {t < INTRO_END && <KeyArt src="keyart_square.jpg" t0={0} t1={INTRO_END} t={t} fit="cover" />}
      {t >= OUTRO_START && <KeyArt src="keyart_lineup.jpg" t0={OUTRO_START} t1={127} t={t} fit="contain" />}

      {/* grading overlays */}
      <AbsoluteFill style={{ backgroundColor: "#1aff4a", opacity: greenTint * 0.12, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash }} />

      <Captions t={t} />

      <Audio src={staticFile("voiceover.mp3")} />
      <Audio src={staticFile("music.mp3")} volume={0.35} />
    </AbsoluteFill>
  );
};
