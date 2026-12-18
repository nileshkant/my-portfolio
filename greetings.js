// Keys are local civil dates. The second value selects a small set of
// hand-drawn accents, shared across related occasions.
const annual = {
  101: ["Happy New Year!", "spark"],
  126: ["Happy Republic Day!", "india"],
  214: ["Happy Valentine’s Day!", "heart"],
  308: ["Happy Women’s Day!", "flower"],
  314: ["Happy Pi Day!", "pi"],
  422: ["Happy Earth Day!", "leaf"],
  501: ["Happy Labour Day!", "spark"],
  605: ["Happy Environment Day!", "leaf"],
  621: ["Happy Music Day!", "music"],
  717: ["Happy Emoji Day!", "smile"],
  815: ["Happy Independence Day!", "india"],
  819: ["Happy Photography Day!", "spark"],
  905: ["Happy Teachers’ Day!", "flower"],
  915: ["Happy Engineers’ Day!", "pi"],
  1002: ["Gandhi Jayanti", "india"],
  1031: ["Happy Halloween!", "moon"],
  1114: ["Happy Children’s Day!", "color"],
  1224: ["Happy Christmas Eve!", "snow"],
  1225: ["Merry Christmas!", "snow"],
  1231: ["Happy New Year’s Eve!", "spark"],
};
const festivals = {
  lohri: ["Happy Lohri!", "light"],
  vasant_panchami: ["Happy Vasant Panchami!", "flower"],
  maha_shivaratri: ["Happy Maha Shivaratri!", "moon"],
  holi: ["Happy Holi!", "color"],
  ugadi: ["Happy Ugadi!", "leaf"],
  rama_navami: ["Happy Ram Navami!", "flower"],
  onam: ["Happy Onam!", "flower"],
  raksha_bandhan: ["Happy Raksha Bandhan!", "heart"],
  krishna_janmashtami: ["Happy Janmashtami!", "music"],
  ganesh_chaturthi: ["Happy Ganesh Chaturthi!", "flower"],
  navaratri: ["Happy Navratri!", "color"],
  dussehra: ["Happy Dussehra!", "spark"],
  dhanteras: ["Happy Dhanteras!", "light"],
  diwali: ["Happy Diwali!", "light"],
  bhai_dooj: ["Happy Bhai Dooj!", "heart"],
};
export async function occasion(date) {
  const year = date.getFullYear(),
    month = date.getMonth() + 1,
    day = date.getDate();
  const fixed = annual[month * 100 + day];
  if (fixed) return fixed;
  if (date.getDay() === 0) {
    if (month === 5 && day >= 8 && day <= 14)
      return ["Happy Mother’s Day!", "heart"];
    if (month === 6 && day >= 15 && day <= 21)
      return ["Happy Father’s Day!", "heart"];
    if (month === 8 && day <= 7) return ["Happy Friendship Day!", "smile"];
  }
  // Match the visitor's day to the same calendar date in Nilesh's home
  // city, even when the visitor is on the other side of midnight.
  if (month !== 12) {
    const { getDailyPanchang } = await import("panchang-ts");
    const calendar = getDailyPanchang(
      new Date(Date.UTC(year, month - 1, day, 6)),
      { latitude: 28.61, longitude: 77.21 },
      { timezone: 330 },
    );
    for (const { key } of calendar?.festivals ?? [])
      if (Object.hasOwn(festivals, key)) return festivals[key];
  }
  return null;
}

// Walk local calendar days rather than adding 24 hours across DST.
// Eve greetings run on the day itself, without pre-empting the main holiday.
export async function greetingFor(today) {
  let upcoming;
  for (let ahead = 0; ahead <= 5; ahead++) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + ahead,
      12,
    );
    const event = await occasion(date);
    if (!event || (ahead && event[0].endsWith(" Eve!"))) continue;
    const [text, theme] = event;
    const name = text.replace(/^(Happy |Merry )/, "").replace("!", "");
    const message = {
      text: ahead
        ? name + " in " + ahead + (ahead === 1 ? " day" : " days")
        : text,
      theme,
    };
    // Today's celebration wins. Otherwise keep Diwali visible through
    // the run-up to Dhanteras and Christmas through Christmas Eve.
    if (!ahead || ["Diwali", "Christmas", "New Year"].includes(name))
      return message;
    upcoming ??= message;
  }
  return (
    upcoming ?? {
      text:
        "Happy " + today.toLocaleDateString("en", { weekday: "long" }) + "!",
      theme: "day",
    }
  );
}
export function greet(show) {
  const preview = new URLSearchParams(location.search).get("date");
  const sample = /^\d{4}-\d\d-\d\d$/.test(preview)
    ? new Date(preview + "T12:00:00")
    : null;
  let timer, last;
  async function refresh() {
    const today = sample && Number.isFinite(+sample) ? sample : new Date();
    if (today !== sample) {
      clearTimeout(timer);
      const midnight = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + 1,
      );
      timer = setTimeout(refresh, midnight - today + 50);
    }
    const key = today.toDateString();
    if (key === last) return;
    last = key;
    const message = await greetingFor(today).catch(() => ({
      text: "Hello!",
      theme: "day",
    }));
    if (last === key) show(message);
  }
  refresh();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener("pageshow", refresh);
}
