import { Vector3, MathUtils } from "three";

const stacks = [
  ["Nilesh Kant", "React", "TypeScript", "AI agents"],
  ["thinkorswim", "React", "Redux Toolkit", "Playwright"],
  ["CreativeShelf", "Rust", "Tauri", "AI search"],
  ["Glowhall", "Godot", "Nakama", "PostgreSQL"],
];

const sets = [
  [
    stacks[0],
    ["AI tooling", "MCP", "AI code review", "Claude Code"],
    ["Coding agents", "Codex", "Claude Code", "Antigravity"],
    ["Agent skills", "CLI agents", "Custom skills", "MCP servers"],
    ["AI workflow", "Copilot", "AI testing", "Refactoring"],
    ["Creative coding", "Three.js", "Godot", "TypeScript"],
    ["Interfaces", "React Native", "Redux-Saga", "CSS"],
    ["Data viz", "Highcharts", "D3", "Chart.js"],
    ["Backend", "Node.js", "Express", "GraphQL"],
    ["Quality", "Playwright", "Cypress", "SonarQube"],
    ["Infrastructure", "Docker", "Kubernetes", "Kafka"],
    ["Storage", "PostgreSQL", "MongoDB", "Redis"],
    ["Web platform", "JavaScript", "HTML", "Vite"],
  ],
  [
    stacks[1],
    ["AI review", "Multi-model", "Bug checks", "Security"],
    ["Trading UI", "TypeScript", "Vite", "CSS"],
    ["Quality", "SonarQube", "Playwright", "Cypress"],
    ["AI agents", "MCP", "Jira", "Confluence"],
    ["Code review", "GitHub", "Copilot", "LLM review"],
  ],
  [
    stacks[2],
    ["Audio tools", "FFmpeg", "Rust", "Vite"],
    ["Local library", "MCP", "Indexing", "Playwright"],
  ],
  [
    stacks[3],
    ["Game server", "TypeScript", "Docker", "GDScript"],
    ["Delivery", "GitHub Actions", "Claude Code", "Agent skills"],
  ],
];
export function skillTape(head, slots) {
  const tape = document.createElement("div");
  tape.className = "skill-tape";
  tape.hidden = true;
  tape.setAttribute("aria-hidden", "true");
  tape.innerHTML =
    '<svg><path fill="url(#fold)"/><defs><linearGradient id="fold" x2="0" y2="1"><stop stop-color="#a66c44"/><stop offset=".4" stop-color="#ffe4b6"/><stop offset="1" stop-color="#fff9e9"/></linearGradient></defs></svg><div class="receipt"><b></b><ol></ol><i></i></div>';
  const status = document.createElement("div");
  status.setAttribute("role", "status");
  status.className = "print-status";
  document.body.append(tape, status);
  const paper = tape.querySelector(".receipt"),
    fold = tape.querySelector("path");
  stacks.forEach(([name], i) =>
    slots[i].setAttribute(
      "aria-label",
      "Drag or press Kit to print " + name + " skills. Repeat for more.",
    ),
  );
  const a = new Vector3(),
    b = new Vector3();
  let current = -1;
  const serial = slots.map(() => 0);
  function draw(mode, amount, w, speed) {
    tape.hidden = amount <= 0;
    if (tape.hidden) return;
    if (current !== mode) {
      current = mode;
      const [name, ...skills] = sets[mode][serial[mode]];
      status.textContent = [name, ...skills].join(", ");
      paper.querySelector("b").textContent = name;
      paper.querySelector("ol").innerHTML = skills
        .map(
          (skill, i) => "<li><span>0" + (i + 1) + "</span>" + skill + "</li>",
        )
        .join("");
    }
    // Orthographic camera uses CSS pixels and negative Y down the page.
    head.localToWorld(a.set(-0.69, -0.79, 1.01));
    head.localToWorld(b.set(0.25, -0.79, 1.01));
    const width = MathUtils.clamp(w * 0.145, 154, 218);
    const center = MathUtils.clamp(
      (a.x + b.x) / 2 - speed * 0.046,
      width / 2 + 10,
      w - width / 2 - 10,
    );
    const top = -(a.y + b.y) / 2 + 36 * amount;
    const left = center - width / 2,
      right = left + width;
    fold.setAttribute(
      "d",
      `M${a.x} ${-a.y} L${b.x} ${-b.y} C${b.x} ${-b.y + 22 * amount} ${right} ${top - 20 * amount} ${right} ${top + 1} H${left} C${left} ${top - 20 * amount} ${a.x} ${-a.y + 22 * amount} ${a.x} ${-a.y}Z`,
    );
    paper.style.width = width + "px";
    paper.style.transform = `translate(${left}px,${top}px)`;
    paper.style.clipPath = "inset(0 0 " + (100 - 100 * amount) + "% 0)";
    tape.style.opacity = Math.min(1, amount * 6);
  }
  return {
    draw,
    tear(mode, floor, vx, vy) {
      floor.drop(mode, paper, vx, vy);
      serial[mode] = (serial[mode] + 1) % sets[mode].length;
      current = -1;
      tape.hidden = true;
    },
  };
}
