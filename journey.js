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
  [122, 103, 178, 70],
  [201, 136, 253, 161],
  [108, 122, 63, 155],
  [126, 275, 205, 282],
];
const clients = [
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
export function atlas(frame, current, selectCity, openWork) {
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
    ${pins.map(([x, y, u, v], i) => `<path class="lead" d="M${x} ${y}L${u} ${v}"/><circle class="point" cx="${x}" cy="${y}" r="4"/>${i === 0 ? '<circle class="homeRing" cx="122" cy="103" r="8"/>' : ""}${i === current ? `<circle class="activeRing" cx="${x}" cy="${y}" r="11"/>` : ""}`).join("")}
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
    }),
  );
  for (const [country, x, y] of countries)
    place(country, x, y, "client", () => {
      highlight("country", country);
      for (const [name, region, city, job] of clients) {
        if (region !== country) continue;
        const b = document.createElement("button");
        b.textContent = name + " ↗";
        b.title = chapters[city].name + " → " + country;
        b.onclick = () => openWork(job);
        info.append(b);
      }
    });
  cities[current].click();
}
