export const FPS = 30;
export const DURATION_S = 127;
export const VOICE_END = 123.5;

// Start time (s) of each voiceover line, measured from the generated MP3.
export const SEGMENTS: { start: number; text: string; villain?: boolean }[] = [
  { start: 0.0, text: "In my town, everyone glows the color of their emotion. Except me. I'm grey." },
  { start: 5.2, text: "When Blaze gets angry, his hands catch fire. When Frost is sad, everything around him freezes. When Sunny laughs, the whole street turns gold. Even Shade, who's scared of everything, leaves purple trails behind her." },
  { start: 19.5, text: "And me? Nothing. Not a spark. At school, they called me: the screen that's switched off." },
  { start: 25.9, text: "On Color Day, every kid places their hand on the Heart Crystal. Blaze: red, a flame all the way to the ceiling. Frost: blue, a blizzard. Sunny: gold, so bright everyone had to close their eyes." },
  { start: 40.1, text: "Then it was my turn. The crystal stayed... grey. The whole room burst out laughing. I ran and hid behind the fountain." },
  { start: 46.9, text: "That's when it showed up. The Void. A giant shadow that eats colors. In one second, Blaze's flame went out. Frost's ice melted. Sunny's halo shattered like glass. The whole town turned grey. Just like me." },
  { start: 61.9, text: "Except... I had nothing left to lose." },
  { start: 64.8, text: "Shade, the most scared of all of us, whispered: Pixel... you're the only one who can still move." },
  { start: 71.4, text: "You have no color. You are nothing.", villain: true },
  { start: 74.3, text: "I looked at my friends, frozen, switched off. And for the first time, I felt something. Not anger. Not fear. Not joy. Everything. All at once." },
  { start: 84.4, text: "A tiny heart lit up in my chest. Red. Then blue. Then gold. Then purple. Then every color at once." },
  { start: 91.8, text: "I wasn't grey because I felt nothing. I was grey because I was holding every color inside." },
  { start: 97.3, text: "Then I will swallow you too!", villain: true },
  { start: 99.9, text: "But you can't switch off a light that holds all the others." },
  { start: 103.3, text: "I opened my hands. A rainbow tore straight through the Void, and it exploded into millions of glowing pixels. The colors flew back into every house, every tree, every friend." },
  { start: 114.2, text: "The next day, I put my hand on the Heart Crystal again. It didn't pick one color. It picked all of them." },
  { start: 120.5, text: "So... if you lived in my town, what color would you glow?" },
];

export type Word = { text: string; start: number; end: number; chunk: number };

// Estimate word timings inside each line, weighted by length and punctuation pauses.
export const buildWords = (): Word[] => {
  const words: Word[] = [];
  let chunk = 0;
  SEGMENTS.forEach((seg, i) => {
    const end = i + 1 < SEGMENTS.length ? SEGMENTS[i + 1].start - 0.5 : VOICE_END;
    const toks = seg.text.split(/\s+/).filter(Boolean);
    const weights = toks.map((w) => w.replace(/[^\w']/g, "").length + 2 + (/[.!?:]$/.test(w) ? 5 : /[,…]$|\.\.\.$/.test(w) ? 3 : 0));
    const total = weights.reduce((a, b) => a + b, 0);
    let t = seg.start;
    let inChunk = 0;
    toks.forEach((w, k) => {
      const d = ((end - seg.start) * weights[k]) / total;
      words.push({ text: w, start: t, end: t + d, chunk });
      t += d;
      inChunk++;
      if (inChunk >= 3 || /[.!?:,]$/.test(w) || k === toks.length - 1) {
        chunk++;
        inChunk = 0;
      }
    });
  });
  return words;
};

export const KEYWORD_COLORS: [RegExp, string][] = [
  [/^(blaze|blaze's|red|fire|angry|anger|flame)$/i, "#ff5a36"],
  [/^(frost|frost's|blue|freezes|ice|sad|blizzard)$/i, "#5fd3ff"],
  [/^(sunny|sunny's|gold|laughs|halo|joy)$/i, "#ffd23f"],
  [/^(shade|purple|scared|fear)$/i, "#c08bff"],
  [/^(grey|nothing|nothing\.)$/i, "#bdbdbd"],
  [/^(void|void\.|shadow)$/i, "#7dff6a"],
  [/^(rainbow|color|colors|everything|heart|glow|light|pixels)$/i, "#ff7ad9"],
];

export const smooth = (t: number, a: number, b: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
