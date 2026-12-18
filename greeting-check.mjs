import assert from "node:assert/strict";
import { occasion, greetingFor } from "./greetings.js";
import { readFileSync } from "node:fs";
assert.doesNotMatch(
  readFileSync("dist/index.html", "utf8"),
  /city lights|city\.html/i,
);
for (const [date, label] of [
  ["2026-12-25", "Merry Christmas!"],
  ["2032-12-25", "Merry Christmas!"],
  ["2027-01-01", "Happy New Year!"],
  ["2026-11-08", "Happy Diwali!"],
  ["2026-03-04", "Happy Holi!"],
  ["2027-05-09", "Happy Mother’s Day!"],
  ["2026-12-18", undefined],
])
  assert.equal(
    (await occasion(new Date(date + "T00:01:00")))?.[0],
    label,
    date,
  );

for (const [date, label] of [
  ["2026-12-19", "Happy Saturday!"],
  ["2026-12-20", "Christmas in 5 days"],
  ["2026-12-23", "Christmas in 2 days"],
  ["2026-12-24", "Happy Christmas Eve!"],
  ["2026-12-25", "Merry Christmas!"],
  ["2026-12-27", "New Year in 5 days"],
  ["2026-11-03", "Diwali in 5 days"],
  ["2026-11-06", "Happy Dhanteras!"],
  ["2026-11-07", "Diwali in 1 day"],
  ["2026-02-27", "Holi in 5 days"],
])
  assert.equal(
    (await greetingFor(new Date(date + "T23:59:00"))).text,
    label,
    date,
  );
