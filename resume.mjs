import PDFDocument from "pdfkit";
import { createWriteStream } from "node:fs";
const pdf = new PDFDocument({
  size: "A4",
  margin: 42,
  info: { Title: "Nilesh Kant | Senior Software Engineer" },
});
pdf.pipe(createWriteStream("public/Nilesh-Kant.pdf"));
const ink = "#101b40",
  accent = "#ae3453";
function line(text, size = 10, bold = false, color = ink) {
  pdf
    .fillColor(color)
    .font(bold ? "Helvetica-Bold" : "Helvetica")
    .fontSize(size)
    .text(text, { lineGap: 2.2 });
}
function heading(s) {
  pdf.moveDown(0.9);
  line(s.toUpperCase(), 11, true, accent);
  pdf.moveDown(0.25);
}
function role(title, date, description) {
  pdf.moveDown(0.55);
  line(title, 11, true);
  line(date, 9, false, "#506284");
  pdf.moveDown(0.2);
  line(description);
}
line("Nilesh Kant", 29, true);
line(
  "Senior Software Engineer   /   Frontend and Full Stack",
  13,
  true,
  accent,
);
pdf.moveDown(0.4);
line(
  "New Delhi, India    |    nileshkant10@gmail.com    |    github.com/nileshkant    |    nileshkant.com",
  10,
);
heading("Profile");
line(
  "Nine years building React and TypeScript products for capital markets, banking and payments. I lead five engineers on Charles Schwab’s thinkorswim web platform and build AI agents that implement Jira stories and review pull requests. My independent work spans multiplayer games and local-first desktop tools.",
);
heading("Experience");
role(
  "Iris Software   /   Senior Engineer, Delivery",
  "May 2023 – present    ·    New Delhi    ·    Charles Schwab",
  "Lead frontend delivery across thinkorswim web, a real-time trading platform used by several hundred thousand traders. Moved preferences to a server-side service so layouts persist across sessions and devices. Maintain 85%+ unit test coverage through CI quality gates and contributed to the Cypress to Playwright migration.",
);
pdf.moveDown(0.4);
line(
  "Built a Jira and Confluence agent that gathers story context through MCP, implements changes and verifies them against team standards. Reduced developer time on routine tasks by 30–60%. Built a multi-model pull request reviewer that checks quality and security, proposes fixes and recommends whether to merge.",
);
role(
  "Genpact Headstrong Capital Markets   /   Lead Consultant",
  "July 2021 – April 2023    ·    Bengaluru    ·    PayPal",
  "Built personalised campaigns with React, TypeScript and Contentful. Reworked signup eligibility to reduce drop-off at that step by 30%. Added 300+ Cypress tests to the release pipeline.",
);
role(
  "Virtusa   /   Associate Consultant",
  "February 2020 – June 2021    ·    DBS digibank and Vodafone UK",
  "Built support tools and unified chat with React, Redux-Saga and React Native. Developed a micro-frontend platform for banking partners using GraphQL, Kafka, Docker and Kubernetes.",
);
role(
  "Sakhatech   /   Software Engineer",
  "October 2017 – December 2019    ·    Bengaluru",
  "Built identity verification, payments, portfolio reporting and interactive charts for Caret at O3 Securities. Delivered live learning tools for POD.WORKS and QR ordering and bill splitting for OneDine.",
);
heading("Independent projects");
line(
  "CreativeShelf   /   Open-source Rust and Tauri asset library with local search, offline playback and an MCP server. Ships on macOS, Windows and Linux.",
);
pdf.moveDown(0.4);
line(
  "Glowhall   /   Real-time Android strategy game with a headless Godot server, Nakama, TypeScript and PostgreSQL. Built with Claude Code and 20 custom agent skills.",
);
heading("Tools and technologies");
line(
  "React, TypeScript, Redux Toolkit, Vite, CSS, Playwright, React Testing Library, Node.js, GraphQL, Docker, GitHub Actions, Copilot Enterprise, MCP, AI-assisted development and code review",
);
heading("Education");
line(
  "B.Tech, Electronics and Communication Engineering    ·    Arya College, Jaipur    ·    2013–2017",
);
console.log(pdf.y);
pdf.end();
