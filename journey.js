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
export const pins = [
  [122, 103, 178, 70],
  [201, 136, 253, 161],
  [108, 122, 63, 155],
  [126, 275, 205, 282],
];
export const employers = [
  "Iris Software",
  "Genpact Headstrong",
  "Virtusa",
  "Sakhatech",
];
export const clients = [
  ["Charles Schwab", "USA", 0, 0],
  ["PayPal", "USA", 3, 1],
  ["OneDine", "USA", 3, 3],
  ["Vodafone", "UK", 3, 2],
  ["DBS", "Singapore", 3, 2],
  ["O3 Securities", "India", 3, 3],
  ["Knowledge Podium", "India", 3, 3],
];
const countries = [
  ["USA", 24, 220],
  ["UK", 43, 59],
  ["Singapore", 282, 318],
  ["India", 304, 209],
];

// The country labels sit at the edges of the India map. Their dotted lines
// represent client relationships, separate from the chronological city route.
export function atlas(
  frame,
  current,
  selectCity,
  openWork,
  focus = current,
  jobIndex,
) {
  frame.innerHTML = `<div class="geography">
    <svg viewBox="0 0 360 360" aria-hidden="true">
    <path class="journey" d="M201 136 Q144 153 108 122 Q76 208 126 275 Q162 204 122 103"/>
    ${countries
      .map(([name, x, y]) =>
        [...new Set(clients.filter((c) => c[1] === name).map((c) => c[2]))]
          .map((city) => {
            const [a, b] = pins[city];
            return (
              '<path class="link" data-country="' +
              name +
              '" data-base="' +
              city +
              '" d="M' +
              a +
              " " +
              b +
              " Q" +
              x +
              " " +
              b +
              " " +
              x +
              " " +
              y +
              '"/>'
            );
          })
          .join(""),
      )
      .join("")}
    ${pins.map(([x, y, u, v], i) => `<path class="lead" d="M${x} ${y}L${u} ${v}"/><circle class="point" cx="${x}" cy="${y}" r="4"/>${i === 0 ? '<circle class="homeRing" cx="122" cy="103" r="8"/>' : ""}${i === focus ? `<circle class="activeRing" cx="${x}" cy="${y}" r="11"/>` : ""}`).join("")}
    </svg></div>
    <div class="mapInfo"></div>`;
  const geo = frame.querySelector(".geography"),
    info = frame.querySelector(".mapInfo");
  function place(label, x, y, cls, choose) {
    const b = document.createElement("button");
    b.className = cls;
    b.style.left = x / 3.6 + "%";
    b.style.top = y / 3.6 + "%";
    b.textContent = label;
    b.onclick = () => {
      geo
        .querySelectorAll("button")
        .forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
      info.replaceChildren();
      choose();
    };
    geo.append(b);
    return b;
  }
  function highlight(key, value) {
    geo
      .querySelectorAll(".link")
      .forEach((line) =>
        line.classList.toggle("selected", line.dataset[key] === String(value)),
      );
  }
  const cities = chapters.map((c, i) =>
    place(c.name, pins[i][2], pins[i][3], "pin", () => {
      highlight("base", i);
      info.innerHTML =
        "<span>" +
        c.place +
        '</span><button class="primary">' +
        (i === current ? "Explore" : "Fly to " + c.code) +
        " →</button>";
      info.querySelector("button").onclick = () => selectCity(i);
      const local = clients
        .filter((row) => row[2] === i)
        .sort((a, b) => a[3] - b[3]);
      for (const job of new Set(local.map((row) => row[3]))) {
        const button = document.createElement("button");
        button.textContent =
          employers[job] +
          " · " +
          local
            .filter((row) => row[3] === job)
            .map((row) => row[0])
            .join(", ") +
          " ↗";
        button.onclick = () => openWork(job);
        button.setAttribute("aria-current", String(job === jobIndex));
        info.append(button);
      }
    }),
  );
  for (const [country, x, y] of countries)
    place(country, x, y, "client", () => {
      highlight("country", country);
      for (const [name, region, city, job] of clients) {
        if (region !== country) continue;
        const b = document.createElement("button");
        b.textContent = name + " · " + employers[job] + " ↗";
        b.title = chapters[city].name + " → " + country;
        b.onclick = () => openWork(job);
        info.append(b);
      }
    });
  cities[focus].click();
  if (jobIndex !== undefined) {
    const routes = clients
      .filter((row) => row[3] === jobIndex)
      .map((row) => row[1]);
    geo
      .querySelectorAll(".link")
      .forEach((line) =>
        line.classList.toggle(
          "selected",
          Number(line.dataset.base) === focus &&
            routes.includes(line.dataset.country),
        ),
      );
  }
}

// Small street signs echo the four landmarks in the 3D city.
export function routeSigns(select) {
  const icons = [
    '<path fill="#ffbc58" d="M10 38V13H8V9h6V5h20v4h6v4h-2v25h-9V25a5 5 0 0 0-10 0v13Z"/><path d="M10 14h28M20 9h8M9 33h9m12 0h9"/>',
    '<path fill="#ff9869" d="M5 35Q8 9 21 9V6h6v3q13 0 16 26Z"/><path d="M7 29q20 0 28-15M19 35v-5a4 4 0 0 1 8 0v5M5 39q5-3 10 0t10 0 10 0 9 0"/>',
    '<path fill="#ff8c97" d="M4 38V21l5-5 5 5V14l5-5 5 5 5-5 5 5v7l5-5 5 5v17Z"/><path d="M5 29h38M9 24v1m10-8v2m10-2v2M9 33v2m10-2v2m10-2v2m10-2v2m0-11v1M19 23v2m10-2v2"/>',
    '<path fill="#62d6c0" d="M4 38V21h4v-6h6v6h2q0-10 8-13 8 3 8 13h2v-6h6v6h4v17Z"/><path d="M5 22h38M6 34h36M24 8V4M10 26v8m7-8v8m7-8v8m7-8v8m7-8v8"/>',
  ];
  const route = document.createElement("div");
  route.className = "routeSigns";
  for (const i of [1, 2, 3, 0]) {
    const sign = document.createElement("button");
    sign.innerHTML = `<svg viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[i]}</svg>${chapters[i].name}`;
    sign.title = "Find " + chapters[i].place + " on the map";
    sign.onclick = () => select(i);
    route.append(sign);
  }
  return route;
}
