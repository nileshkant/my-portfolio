import { drawGreeting } from "./kit-pixels.js";
import * as T from "three";

// One small, live texture attached to the CRT. No downloaded media or frames.
export function makeScreen(head) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 240;
  const c = canvas.getContext("2d");
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.NearestFilter;
  const pixels = document.createElement("canvas");
  pixels.width = 48;
  pixels.height = 30;
  const grid = pixels.getContext("2d");
  grid.imageSmoothingEnabled = false;
  c.imageSmoothingEnabled = false;
  const panel = new T.Mesh(
    new T.PlaneGeometry(1.81, 1.13),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    }),
  );
  panel.position.set(0, 0.25, 1.089);
  panel.name = "crt-display";
  head.add(panel);
  const cream = "#fff3ca",
    mint = "#62ffd2",
    berry = "#ff6179",
    gold = "#ffbe39",
    ink = "#290e29";
  function rect(x, y, w, h, color, r = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function dot(x, y, r, color) {
    rect(x - r, y - r, 2 * r, 2 * r, color, r);
  }
  function shape(color, ...coords) {
    c.fillStyle = color;
    c.beginPath();
    for (let j = 0; j < coords.length; j += 2)
      c.lineTo(coords[j], coords[j + 1]);
    c.closePath();
    c.fill();
  }
  function trading(t) {
    for (let x = 0; x < 384; x += 48) rect(x, 0, 2, 240, "#552344");
    for (let y = 0; y < 240; y += 48) rect(0, y, 384, 2, "#552344");
    const price = (n) =>
      164 - n * 6 + Math.sin(n * 0.84) * 31 + Math.sin(n * 2.7) * 19;
    const scroll = t * 2;
    for (let j = 0; j < 15; j++) {
      const n = j + Math.floor(scroll),
        x = j * 29 - (scroll % 1) * 29;
      const a = price(n),
        b = price(n + 1),
        color = b < a ? mint : berry;
      rect(x + 7, Math.min(a, b) - 14, 4, Math.abs(a - b) + 28, color);
      rect(x, Math.min(a, b), 18, Math.max(6, Math.abs(a - b)), color, 3);
      rect(
        x,
        232 - Math.abs(a - b) * 0.55,
        18,
        Math.abs(a - b) * 0.55,
        color + "88",
      );
    }
  }
  function library(t) {
    const selected = Math.min(2, Math.floor(t * 1.1));
    const colors = [mint, berry, gold];
    for (let j = 0; j < 3; j++) {
      const x = 20 + j * 119,
        y = 77 - (j === selected ? 20 : 0);
      if (j === selected) rect(x - 7, y - 7, 120, 100, cream, 16);
      rect(x, y, 106, 86, colors[j], 11);
      if (j === 0) shape(ink, x + 41, y + 18, x + 41, y + 68, x + 80, y + 43);
      if (j === 1)
        for (let i = -2; i <= 2; i++) {
          const h = 15 + 34 * Math.abs(Math.cos(t * 6 + i));
          rect(x + 48 + i * 15, y + 43 - h / 2, 9, h, ink, 4);
        }
      if (j === 2) {
        dot(x + 76, y + 21, 10, cream);
        shape(
          ink,
          x + 5,
          y + 76,
          x + 40,
          y + 23,
          x + 61,
          y + 54,
          x + 76,
          y + 39,
          x + 103,
          y + 76,
        );
      }
    }
    rect(20, 187, 344, 8, "#743953", 4);
    rect(20, 187, 344 * Math.min(1, t / 3), 8, cream, 4);
    const x = 70 + 238 * Math.min(1, t / 2);
    c.save();
    c.translate(x, 142 + Math.cos(t * 6) * 10);
    c.rotate(-0.76);
    rect(-7, 26, 14, 53, cream, 7);
    dot(0, 0, 38, ink);
    dot(0, 0, 32, cream);
    dot(0, 0, 23, "#583060");
    dot(-7, -8, 7, "white");
    c.restore();
  }
  function duel(t) {
    const sky = c.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0, "#6144ce");
    sky.addColorStop(1, "#ffaf97");
    rect(0, 0, 384, 240, sky);
    for (let i = 0; i < 14; i++)
      dot((i * 73 + t * 12) % 384, 15 + ((i * 37) % 150), 2 + (i % 3), cream);
    const progress = Math.min(1, t * 0.61);
    for (let i = 0; i < progress * 9; i++)
      rect(108 + i * 19, 142 + Math.sin(i * 0.39) * 14, 16, 12, gold, 3);
    for (const s of [-1, 1]) {
      const x = 192 + s * 121,
        y = 134 + 5 * Math.sin(t * 4 + s),
        color = s < 0 ? mint : berry;
      shape(
        "#572653",
        x - 69,
        y,
        x + 69,
        y,
        x + 29,
        y + 55,
        x,
        y + 71,
        x - 42,
        y + 51,
      );
      rect(x - 68, y - 7, 136, 23, color, 12);
      rect(x - 32, y - 60, 64, 54, cream, 5);
      shape(color, x - 47, y - 53, x, y - 99, x + 47, y - 53);
      rect(x - 12, y - 38, 24, 32, ink, 10);
    }
    const k = Math.min(1, Math.max(0, (t - 1.35) / 1.38));
    const x = 85 + 214 * k,
      y = 124 - 74 * Math.sin(k * Math.PI) - Math.abs(Math.sin(k * 12)) * 10;
    dot(x, y, 22, ink);
    dot(x, y, 18, gold);
    dot(x + 4, y - 3, 4, ink);
    dot(x + 13, y - 3, 3, ink);
    if (k === 1)
      for (let i = 0; i < 10; i++) {
        const r = (t - 2.73) * 100;
        dot(x + r * Math.cos(i * 0.628), y + r * Math.sin(i * 0.628), 5, cream);
      }
  }
  function expression({ type, clicked }, time) {
    const pulse = 1 + 0.07 * Math.sin(time * 6);
    function stroke(points, color = cream, width = 16) {
      c.beginPath();
      c.strokeStyle = color;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = width;
      for (const [x, y] of points) c.lineTo(x, y);
      c.stroke();
    }
    if (type === "shades") {
      rect(37, 56, 310, 18, cream, 6);
      for (const x of [48, 208]) {
        rect(x, 61, 128, 84, cream, 24);
        rect(x + 10, 64, 108, 69, "#422051", 18);
        const glint = x + 40 + 10 * Math.sin(time * 6);
        stroke(
          [
            [glint, 111],
            [glint + 24, 84],
          ],
          mint,
          12,
        );
        stroke(
          [
            [glint + 34, 111],
            [glint + 52, 90],
          ],
          mint,
          10,
        );
      }
      stroke(
        [
          [155, 172],
          [190, 188],
          [221, 181],
          [242, 160],
        ],
        cream,
        13,
      );
      return;
    }
    for (const side of [-1, 1]) {
      const x = 192 + side * 83;
      c.save();
      c.translate(x, 100);
      c.scale(pulse, pulse);
      if (type === "chart" || type === "bars") {
        for (let j = 0; j < 3; j++) {
          const h = 45 + 28 * Math.sin(time * 4 + j * 1.7 + side);
          const x = j * 34 - 45;
          rect(x, 39 - h, 23, h, j === 1 ? berry : mint, 5);
          if (type === "chart")
            rect(x + 8, 24 - h, 7, h + 27, j === 1 ? berry : mint);
        }
      } else if (type === "trend" || type === "steps") {
        stroke(
          type === "trend"
            ? [
                [-47, 30],
                [-20, 0],
                [0, 16],
                [42, -32],
              ]
            : [
                [-44, 32],
                [-14, 32],
                [-14, 0],
                [15, 0],
                [15, -30],
                [44, -30],
              ],
          mint,
          15,
        );
        if (type === "trend")
          stroke(
            [
              [9, -32],
              [42, -32],
              [42, 1],
            ],
            mint,
            14,
          );
      } else if (type === "spark") {
        c.rotate(time * 0.45 * side);
        for (let j = 0; j < 4; j++) {
          shape(j % 2 ? cream : mint, -16, 0, 0, -55, 16, 0, 0, 16);
          c.rotate(Math.PI / 2);
        }
      } else if (type === "pad") {
        if (side < 0) {
          rect(-44, -13, 88, 26, mint, 7);
          rect(-13, -44, 26, 88, mint, 7);
        } else {
          for (let j = 0; j < 4; j++)
            dot(
              Math.cos((j * Math.PI) / 2) * 29,
              Math.sin((j * Math.PI) / 2) * 29,
              16,
              [berry, gold, mint, cream][j],
            );
        }
      } else if (type === "win") {
        shape(
          gold,
          -48,
          -28,
          -21,
          -8,
          0,
          -44,
          21,
          -8,
          48,
          -28,
          36,
          29,
          -36,
          29,
        );
        rect(-36, 36, 72, 9, cream, 4);
      } else if (type === "palette") {
        c.rotate(side * 0.25 * Math.sin(time * 5));
        dot(0, 0, 48, cream);
        dot(26, 25, 19, ink);
        dot(-23, 12, 12, berry);
        dot(-14, -18, 12, gold);
        dot(17, -17, 12, "#14baaa");
      } else if (type === "film" || type === "photo") {
        if (type === "film") c.rotate(time * 1.8 * side);
        if (type === "photo") {
          rect(-51, -38, 102, 78, mint, 12);
          rect(-30, -48, 45, 18, mint, 6);
          dot(34, -23, 7, berry);
        }
        dot(0, 0, type === "film" ? 47 : 33, type === "film" ? gold : ink);
        if (type === "film")
          for (let j = 0; j < 5; j++)
            dot(27 * Math.cos(j * 1.257), 27 * Math.sin(j * 1.257), 11, ink);
        else dot(-6, -7, 12, cream);
      } else if (type === "pause" || type === "stop") {
        if (type === "stop") rect(-35, -35, 70, 70, berry, 9);
        else for (const x of [-31, 9]) rect(x, -36, 22, 72, gold, 6);
      } else if (type === "case" || type === "folder" || type === "mail") {
        if (type === "case")
          stroke(
            [
              [-19, -23],
              [-19, -41],
              [19, -41],
              [19, -23],
            ],
            cream,
            11,
          );
        if (type === "folder") rect(-48, -41, 46, 36, gold, 9);
        rect(-48, -29, 96, 67, type === "mail" ? cream : gold, 9);
        if (type === "mail")
          stroke(
            [
              [-43, -22],
              [0, 8],
              [43, -22],
            ],
            ink,
            9,
          );
        else if (type === "case") {
          rect(-48, -6, 96, 9, ink);
          rect(-9, -12, 18, 22, cream, 4);
        } else rect(-44, -11, 96, 51, cream, 8);
      } else if (type === "tag") {
        shape(berry, -46, -36, 4, -36, 47, 7, 7, 47, -46, -6);
        dot(-24, -15, 10, ink);
      } else if (type === "chat") {
        rect(-49, -39, 98, 66, mint, 20);
        shape(mint, side * 32, 17, side * 32, 46, 0, 19);
        for (let j = -1; j < 2; j++)
          dot(j * 24, -6 + 5 * Math.sin(time * 6 + j), 7, ink);
      } else if (type === "branch") {
        stroke(
          [
            [-24, 32],
            [-24, -33],
          ],
          mint,
          12,
        );
        stroke(
          [
            [-24, 12],
            [23, -8],
            [23, -30],
          ],
          mint,
          12,
        );
        for (const [x, y] of [
          [-24, 32],
          [-24, -33],
          [23, -30],
        ])
          dot(x, y, 14, cream);
      } else if (type === "print" || type === "paper") {
        rect(-35, -45, 70, 90, cream, 6);
        for (let j = -1; j < 2; j++) rect(-22, j * 21 - 5, 44, 10, ink, 3);
        if (type === "print") rect(-52, 7, 104, 34, mint, 7);
      } else if (type === "check") {
        stroke(
          [
            [-36, 0],
            [-11, 26],
            [40, -30],
          ],
          mint,
        );
      } else if (type === "down") {
        stroke(
          [
            [-34, -16],
            [0, 23],
            [34, -16],
          ],
          gold,
        );
      } else if (type === "love") {
        c.beginPath();
        c.moveTo(0, 42);
        c.bezierCurveTo(-96, -14, -31, -70, 0, -26);
        c.bezierCurveTo(31, -70, 96, -14, 0, 42);
        c.fillStyle = berry;
        c.fill();
      } else if (type === "stars") {
        const points = [];
        for (let j = 0; j < 10; j++) {
          const a = (j * Math.PI) / 5 - Math.PI / 2 + Math.sin(time * 3) * 0.1,
            r = j % 2 ? 24 : 52;
          points.push(r * Math.cos(a), r * Math.sin(a));
        }
        shape(gold, ...points);
      } else if (type === "code") {
        stroke(
          [
            [-side * 20, -34],
            [side * 16, 0],
            [-side * 20, 34],
          ],
          mint,
          18,
        );
      } else if (type === "play") {
        shape(gold, -24, -39, 40, 0, -24, 39);
      } else if (type === "up") {
        stroke([
          [-34, 16],
          [0, -23],
          [34, 16],
        ]);
      } else if (type === "wink" && side === 1) {
        stroke([
          [-32, 3],
          [0, -10],
          [32, 3],
        ]);
      } else {
        const wide = type === "wink";
        dot(0, 0, wide ? 46 : 34, cream);
        dot(
          type === "read" ? Math.sin(time * 4) * 14 : 5,
          0,
          wide ? 24 : 18,
          ink,
        );
        dot(1, -9, 7, cream);
      }
      c.restore();
    }
    if (type === "read") {
      rect(47, 42, 124, 113, mint, 35);
      rect(55, 50, 108, 97, ink, 30);
      rect(213, 42, 124, 113, mint, 35);
      rect(221, 50, 108, 97, ink, 30);
      rect(164, 89, 56, 10, mint);
      for (const x of [108, 276])
        rect(x - 10 + Math.sin(time * 4) * 17, 70, 20, 53, cream, 10);
    }
    if (type === "print") rect(133, 163, 118, 29, cream, 10);
    else if (type === "spark" || type === "photo") dot(192, 175, 17, cream);
    else {
      c.beginPath();
      c.moveTo(153, 165);
      c.quadraticCurveTo(192, clicked ? 226 : 208, 231, 165);
      c.lineWidth = 13;
      c.lineCap = "round";
      c.strokeStyle = cream;
      c.stroke();
    }
  }
  function happy(time) {
    const blink = Math.max(0, 1 - Math.abs((time % 3.15) - 2.85) * 7);
    for (const x of [100, 284]) {
      for (let i = -5; i <= 5; i++) {
        const rise =
          (1 - blink) * Math.max(0, 4 - Math.max(0, Math.abs(i) - 1));
        rect(x + i * 8 - 4, 136 - Math.round(rise) * 16, 16, 32, cream);
      }
    }
  }
  let previous = -1,
    previousMode = null;
  return (mode, age, calm, reaction = null, greeting = null) => {
    const time = calm ? 0 : age;
    const phase = calm ? 2.4 : age % 5.7;
    const message = !reaction && greeting && time % 7.5 < 4.6 ? greeting : null;
    const power =
      reaction || message
        ? 1
        : mode
          ? T.MathUtils.smoothstep(phase, 0.42, 0.7) *
            (1 - T.MathUtils.smoothstep(phase, 4, 4.27))
          : 0;
    const cartoon = mode && !reaction && power > 0;
    const tick = Math.floor(time * (cartoon ? 30 : 16));
    const key = reaction
      ? reaction.type + reaction.clicked
      : message
        ? message.text
        : cartoon
          ? mode
          : "idle";
    if (previous === tick && previousMode === key) return power;
    previous = tick;
    previousMode = key;
    c.clearRect(0, 0, 384, 240);
    c.save();
    c.beginPath();
    c.roundRect(0, 0, 384, 240, 52);
    c.clip();
    rect(0, 0, 384, 240, ink);
    if (message) drawGreeting(c, message, time);
    else if (cartoon) {
      c.translate(0, 120 * (1 - power));
      c.scale(1, power);
      [null, trading, library, duel][mode](Math.max(0, phase - 0.6));
    } else {
      if (reaction) expression(reaction, time);
      else happy(time);
      // Sample the vector expressions on one fixed LED grid, then enlarge
      // without interpolation. Project cartoons retain their fine detail.
      grid.clearRect(0, 0, 48, 30);
      grid.drawImage(canvas, 0, 0, 48, 30);
      c.drawImage(pixels, 0, 0, 384, 240);
    }
    c.restore();
    texture.needsUpdate = true;
    return power;
  };
}
