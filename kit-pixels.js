// Five-bit rows, drawn directly on Kit's screen. No font loading or
// antialiasing, even when a visitor has custom browser fonts.
const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  "’": [4, 4, 8, 0, 0, 0, 0],
  "!": [4, 4, 4, 4, 4, 0, 4],
  " ": [],
};
export function linesFor(text) {
  const [title, countdown] = text.toUpperCase().split(" IN ");
  const lines = [];
  for (const word of title.split(" ")) {
    const last = lines.at(-1);
    if (
      last &&
      last.length + 1 + word.length <= 10 &&
      last !== "HAPPY" &&
      last !== "MERRY"
    )
      lines[lines.length - 1] += " " + word;
    else lines.push(word);
  }
  if (countdown) lines.push("IN " + countdown);
  return lines;
}

export function drawGreeting(c, message, time) {
  const lines = linesFor(message.text);
  const accent =
    {
      snow: "#8bffda",
      light: "#ffbe39",
      heart: "#ff7899",
      flower: "#ff91cc",
      india: "#ffad52",
      leaf: "#92ffa2",
      moon: "#d1aeff",
      music: "#83e8ff",
      day: "#ffd377",
    }[message.theme] || "#73f9de";
  const cream = "#fff3ca";
  const cell = Math.min(
    6,
    Math.floor(352 / (6 * Math.max(...lines.map((l) => l.length)) - 1)),
  );
  const tall = lines.length <= 2 ? 8 : 7;
  const pitch = 9 * tall;
  const y0 =
    lines.length <= 2
      ? 86
      : Math.round((240 - lines.length * pitch) / 2) + tall;
  if (lines.length <= 2) {
    // Two tiny smiling eyes stay above the message.
    c.fillStyle = cream;
    for (const x of [154, 230]) {
      const blink = time % 3.1 > 2.94;
      for (let i = -3; i <= 3; i++)
        c.fillRect(
          x + i * 6,
          blink ? 52 : 34 + Math.max(0, Math.abs(i) - 1) * 8,
          6,
          12,
        );
    }
    for (const x of [80, 304]) {
      c.fillStyle = message.theme === "snow" ? "#ff6473" : accent;
      const r = Math.sin(time * 4) > 0 ? 13 : 8;
      c.fillRect(x - 3, 44 - r, 6, 2 * r);
      c.fillRect(x - r, 41, 2 * r, 6);
    }
  }
  lines.forEach((line, i) => {
    const start = Math.round((384 - (line.length * 6 - 1) * cell) / 2);
    for (let j = 0; j < line.length; j++) {
      c.fillStyle =
        message.theme === "color"
          ? ["#ff86ae", "#ffd666", "#82ffdc", "#aebcff"][j % 4]
          : i === lines.length - 1
            ? accent
            : cream;
      glyphs[line[j]].forEach((row, y) => {
        for (let x = 0; x < 5; x++)
          if (row & (16 >> x))
            c.fillRect(
              start + (j * 6 + x) * cell,
              y0 + i * pitch + y * tall,
              cell,
              tall,
            );
      });
    }
  });
}
