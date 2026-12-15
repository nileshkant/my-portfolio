import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";

const pdf = new PDFDocument({
  size: "A4",
  margin: 44,
  bufferPages: true,
  info: {
    Title: "Nilesh Kant | Senior Software Engineer",
    Author: "Nilesh Kant",
  },
});
pdf.pipe(createWriteStream("public/Nilesh-Kant.pdf"));
const ink = "#14253a",
  accent = "#116362";
function text(copy, size = 10.5, bold = false, color = ink, gap = 5) {
  pdf
    .font(bold ? "Helvetica-Bold" : "Helvetica")
    .fillColor(color)
    .fontSize(size)
    .text(copy, { lineGap: 2.8 });
  pdf.y += gap;
}
function heading(label) {
  pdf.y += 10;
  text(label.toUpperCase(), 11, true, accent, 6);
}
function role(title, meta) {
  pdf.y += 5;
  text(title, 12, true, ink, 1);
  text(meta, 10, false, "#425970", 5);
}
function point(copy) {
  text("•  " + copy);
}
text("Nilesh Kant", 27, true, ink, 1);
text(
  "Senior Software Engineer  |  Frontend and Full Stack",
  14,
  true,
  accent,
  2,
);
text(
  "React and TypeScript  |  Trading Platforms  |  AI-Assisted Development",
  11,
  true,
);
text(
  "New Delhi, India  |  nileshkant10@gmail.com  |  nileshkant.com",
  10,
  false,
  ink,
  1,
);
text("linkedin.com/in/nilesh-kant-89878384  |  github.com/nileshkant", 10);
heading("Summary");
text(
  "Senior frontend engineer with nine years of experience building React and TypeScript applications for capital markets, banking and payments. I lead five engineers on Charles Schwab’s thinkorswim web trading platform. My work spans real-time interfaces, state management, automated testing and AI tools for software delivery. Previous clients include PayPal, DBS digibank and Vodafone UK.",
);
heading("Experience");
role(
  "Senior Engineer, Delivery  |  Iris Software",
  "New Delhi, India  |  May 2023 – present  |  Charles Schwab, USA",
);
point(
  "Build features across thinkorswim web, used by several hundred thousand traders, with React, Vite, Redux Toolkit and styled-components on Java and Maven services.",
);
point(
  "Lead a team of five engineers. Maintain at least 85% unit test coverage with React Testing Library and SonarQube quality gates in CI. Helped migrate end-to-end tests from Cypress to Playwright.",
);
point(
  "Moved user preferences from browser storage to a server-side service so trading layouts persist across devices and sessions.",
);
point(
  "Built an agent that gathers Jira and Confluence context through Model Context Protocol (MCP) servers, applies team coding standards and verifies changes. It cut development time on routine tasks by 30–60%.",
);
point(
  "Built a GitHub review agent that checks pull requests for bugs, security issues and code quality. Its optional multi-model review cross-checks findings, proposes fixes and scores merge readiness.",
);
point(
  "Built a Chrome extension to simplify environment switching. Use GitHub Copilot Enterprise daily for code, tests, refactoring and reviews.",
);
role(
  "Lead Consultant  |  Genpact Headstrong Capital Markets",
  "Bengaluru, India  |  July 2021 – April 2023  |  PayPal Marketing Operations, USA",
);
point(
  "Built personalised campaign pages in React, TypeScript and Contentful for audiences ranging from a few thousand to several hundred thousand users per campaign.",
);
point(
  "Rebuilt signup eligibility, cutting drop-off at that step by 30%. Added 300+ Cypress tests to the release pipeline.",
);
role(
  "Associate Consultant  |  Virtusa",
  "Bengaluru, India  |  February 2020 – June 2021  |  DBS digibank, Singapore and Vodafone UK",
);
point(
  "Built the DBS support platform, unified chat and data-heavy tables in React, Redux-Saga and React Native.",
);
point(
  "Developed Vodafone’s partner portfolio platform with micro-frontends, GraphQL, Kafka, Docker and Kubernetes.",
);
pdf.addPage();
text("Nilesh Kant   /   Senior Software Engineer", 12, true);
heading("Experience continued");
role(
  "Software Engineer  |  Sakhatech",
  "Bengaluru, India  |  October 2017 – December 2019",
);
point(
  "Built identity verification and portfolio dashboards with Highcharts and D3 for Caret at O3 Securities.",
);
point(
  "Delivered live classes and versioned notes for Knowledge Podium and QR ordering with bill splitting for OneDine.",
);
heading("Independent projects");
role(
  "CreativeShelf  |  Open source, MIT",
  "Rust, Tauri, Vite, MCP  |  github.com/nileshkant/AI-editing-asset-organiser",
);
text(
  "Built a desktop editing asset library with local indexing, typo-tolerant search, tagging, clipping and offline playback. A local MCP server supports optional AI search. Data stays on the device. The project has 260+ commits, Playwright tests and installers for macOS, Windows and Linux.",
);
text("creativeshelf-studio.nileshknt1.chatgpt.site", 10, false, accent);
role(
  "Glowhall  |  Android strategy game in development",
  "Godot 4, TypeScript, Nakama, PostgreSQL, Docker, GitHub Actions",
);
text(
  "Built real-time 1v1 play with a headless Godot server that validates every move. Implemented login, matchmaking, rewards and leaderboards. Used Claude Code and 20 custom skills for planning, implementation, testing and review across 800+ commits.",
);
text(
  "Open source  |  type-express, a TypeScript and Express starter (11 stars, 3 forks), and kafka-microservice, a Kafka microservice example (6 stars).",
);
heading("Skills");
text(
  "Languages  |  TypeScript, JavaScript, HTML, CSS, Rust, GDScript and working knowledge of Java.",
);
text(
  "Frontend  |  React, Redux, Redux Toolkit, Redux-Saga, Vite, styled-components, React Native, micro-frontends, real-time data visualisation, Highcharts and D3.",
);
text(
  "Quality  |  React Testing Library, Playwright, Cypress, SonarQube, unit and end-to-end testing, CI/CD.",
);
text(
  "Backend and DevOps  |  Node.js, Express, GraphQL, Kafka, Docker, Kubernetes, MongoDB, Redis, PostgreSQL, Nakama, microservices, GitHub Actions and Maven.",
);
text(
  "AI and tooling  |  GitHub Copilot Enterprise, Claude Code, custom agent skills, MCP servers, local AI search, Jira and Confluence integration, multi-model LLM code review and Chrome extensions.",
);
heading("Education");
text(
  "B.Tech, Electronics and Communication Engineering  |  Arya College, Jaipur  |  2013–2017",
);
const count = pdf.bufferedPageRange().count;
console.log(count, "pages, last baseline", pdf.y);
if (count !== 2) throw new Error("Expected two résumé pages");
pdf.end();
