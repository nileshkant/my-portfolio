export const chapters = [
  {
    name: "New Delhi",
    code: "DEL",
    place: "India Gate",
    era: "2023 — now",
    title: "Leading a trading team",
    story:
      "New Delhi is home now. I lead five engineers working on Charles Schwab’s thinkorswim web platform at Iris Software. The challenge is keeping a trading screen responsive while prices and orders change in real time.",
    panel: 3,
  },
  {
    name: "Patna",
    code: "PAT",
    place: "Golghar & the Ganga",
    era: "Growing up",
    title: "Where I grew up",
    story:
      "I was born and raised in Patna, Bihar. I studied at Kendriya Vidyalaya, Danapur Cantt, and then took physics, chemistry and mathematics at A. N. College before heading to Jaipur.",
    panel: 1,
  },
  {
    name: "Jaipur",
    code: "JAI",
    place: "Hawa Mahal",
    era: "2013 — 2017",
    title: "My engineering years",
    story:
      "I moved from Patna to Jaipur for a B.Tech in Electronics and Communication Engineering at Arya College. I graduated in 2017, the year I started writing JavaScript professionally.",
    panel: 1,
  },
  {
    name: "Bengaluru",
    code: "BLR",
    place: "Vidhana Soudha",
    era: "2017 — 2023",
    title: "My first engineering teams",
    story:
      "I started my software career in Bengaluru. At Sakhatech, Virtusa and Genpact I worked on wealth management, banking, payments and PayPal’s signup experience before moving to Delhi.",
    panel: 2,
  },
];
export const artifacts = [
  "Market dashboard",
  "School notebook",
  "Electronics lab board",
  "Developer laptop",
];
const pins = [
  [122.1, 103, 154, 70],
  [201.4, 136, 240, 166],
  [107.9, 121.95, 72, 146],
  [125.9, 275.2, 159, 278],
];
const clients = [
  ["Charles Schwab", "United States", 0, 0, 83, 57],
  ["PayPal", "United States", 3, 1, 58, 53],
  ["DBS digibank", "Singapore", 3, 2, 284, 88.6],
  ["Vodafone UK", "United Kingdom", 3, 2, 179, 39],
  ["O3 Securities", "India", 3, 3, 257, 77],
  ["Knowledge Podium", "India", 3, 3, 257, 61],
  ["OneDine", "United States", 3, 3, 83, 57],
];
export function atlas(panel, current, selectCity, openWork) {
  const frame = panel.querySelector(".geography");
  const info = panel.querySelector(".mapInfo");
  const tabs = [...panel.querySelectorAll(".atlasTabs button")];
  function view(global) {
    tabs.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === Number(global))),
    );
    frame.classList.toggle("globe", global);
    frame.replaceChildren();
    if (global) {
      frame.innerHTML =
        '<div class="countryName"></div><svg viewBox="0 0 360 180" aria-hidden="true"><path class="arc"/><circle class="source" r="3"/><circle class="target" r="3"/></svg>';
      info.innerHTML =
        '<small>Work base → Client country</small><h3></h3><div class="clientRows"></div><button class="primary">Read experience →</button>';
      const rows = info.querySelector(".clientRows");
      clients.forEach(([name, country, city, job, x, y], i) => {
        const button = document.createElement("button");
        button.innerHTML =
          "<strong>" + name + "</strong><span>" + country + "</span>";
        button.onclick = () => {
          const start = city === 0 ? [257.2, 61.4] : [257.6, 77];
          for (const el of rows.children)
            el.setAttribute("aria-pressed", String(el === button));
          const tag = frame.querySelector(".countryName");
          tag.textContent = country;
          tag.style.left = x / 3.6 + "%";
          tag.style.top = "calc(50% + " + (y - 90) / 3.6 + "cqw + 10px)";
          info.querySelector("h3").textContent =
            chapters[city].name + " → " + country;
          info.querySelector(".primary").onclick = () => openWork(job);
          frame
            .querySelector("path")
            .setAttribute(
              "d",
              "M" +
                start +
                " Q" +
                ((start[0] + x) / 2 + (country === "India" ? 20 : 0)) +
                " " +
                Math.max(
                  1,
                  Math.min(y, start[1]) - Math.abs(x - start[0]) * 0.32 - 10,
                ) +
                " " +
                x +
                " " +
                y,
            );
          for (const [key, X, Y] of [
            ["source", ...start],
            ["target", x, y],
          ]) {
            const dot = frame.querySelector("." + key);
            dot.setAttribute("cx", X);
            dot.setAttribute("cy", Y);
          }
        };
        rows.append(button);
        if (!i) button.click();
      });
      return;
    }
    frame.innerHTML =
      '<svg viewBox="0 0 360 360" aria-hidden="true"><path class="arc" d="M201 136 Q158 114 108 122 Q56 210 126 275 Q178 180 122 103"/>' +
      pins
        .map(
          ([x, y, lx, ly]) =>
            '<path class="lead" d="M' +
            x +
            " " +
            y +
            " L" +
            lx +
            " " +
            ly +
            '"/><circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="4"/>',
        )
        .join("") +
      "</svg>";
    info.innerHTML =
      '<small></small><h3></h3><p></p><button class="primary"></button>';
    chapters.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "pin";
      b.textContent = c.name;
      b.style.left = pins[i][2] / 3.6 + "%";
      b.style.top = pins[i][3] / 3.6 + "%";
      b.onclick = () => {
        for (const el of frame.querySelectorAll(".pin"))
          el.setAttribute("aria-pressed", String(el === b));
        info.querySelector("small").textContent = c.era + " · " + c.code;
        info.querySelector("h3").textContent = c.place;
        info.querySelector("p").textContent = c.story;
        const action = info.querySelector("button");
        action.textContent =
          i === current ? "Explore " + c.name + " →" : "✈　Fly to " + c.name;
        action.onclick = () => selectCity(i);
      };
      frame.append(b);
      if (current === i) b.click();
    });
  }
  tabs[0].onclick = () => view(false);
  tabs[1].onclick = () => view(true);
  view(false);
}
