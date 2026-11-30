// Sanity check for the test content. Run after you edit netlify/functions/lib/profile.mjs:
//   npm run check
// It catches the mistakes that silently break scoring: a situation without one option at
// each level, reasoning answers that favour one position, a detail task with the wrong
// number of planted mistakes, an answer key leaking to the browser, a role with no seat.
import { publicTest, adminReference, scoreRaw, SEATS, ROLE_TO_SEAT, PREF_PAIRS, CREATOR_PREF_PAIRS } from "../netlify/functions/lib/profile.mjs";
import { SCREENING } from "../netlify/functions/lib/screening.mjs";
import { exampleProfiles } from "../netlify/functions/lib/example-profile.mjs";
import { readFileSync } from "node:fs";

let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"}  ${msg}`); if (!cond) failed++; };

const ref = adminReference();
for (const s of ref.scenarios) {
  const es = s.options.map((o) => o.e).sort().join("");
  ok(es === "0123", `situation ${s.id} has one option at each level (0,1,2,3)`);
  ok(!!(s.value || s.skill) && !!s.probe, `situation ${s.id} has a value or skill, and an interview question`);
}

// Reasoning: find each right answer by scoring, then check the spread.
const pub = publicTest("default");
const pos = [0, 0, 0, 0];
for (const q of pub.reasoning) {
  const right = q.options.findIndex((_, o) => scoreRaw({ reasoningAnswers: { [q.id]: o } }).reasoning.correct === 1);
  ok(right >= 0, `reasoning ${q.id} has exactly one keyed answer`);
  pos[right]++;
}
ok(Math.max(...pos) - Math.min(...pos) <= 1, `reasoning answers are spread evenly across positions (${pos.join(", ")})`);

const errs = ref.detailLines.filter((l) => l.err).length;
ok(errs === 8 && ref.detailLines.length === 18, `detail check has 8 planted mistakes in 18 lines (found ${errs} in ${ref.detailLines.length})`);

for (const v of ["default", "creator"]) {
  const t = JSON.stringify(publicTest(v));
  ok(!/"e":|"answer":|"err":|"key":|"probe":/.test(t), `public test (${v}) carries no answer key`);
}
ok(PREF_PAIRS.length === 20 && CREATOR_PREF_PAIRS.length === 20, "each version has 20 either/or pairs");

// Every role on the careers site should have a seat and screening rules.
const jobsSrc = readFileSync(new URL("../public/assets/jobs.js", import.meta.url), "utf8");
const roleIds = [...jobsSrc.matchAll(/^\s{4}id: "([^"]+)",\n\s{4}title:/gm)].map((m) => m[1]);
ok(roleIds.length > 0, `found ${roleIds.length} role(s) in jobs.js: ${roleIds.join(", ")}`);
for (const id of roleIds) {
  ok(!!SEATS[ROLE_TO_SEAT[id]], `role "${id}" maps to a seat (ROLE_TO_SEAT in profile.mjs)`);
  ok(!!SCREENING[id], `role "${id}" has screening rules (screening.mjs)`);
}

// The made-up candidates must still show every kind of result.
const verdicts = exampleProfiles().map((p) => `${p.name}: ${p.derived.signal.verdict}`);
const kinds = new Set(exampleProfiles().map((p) => p.derived.signal.verdict));
ok(kinds.has("advance") && kinds.has("probe") && kinds.has("unlikely"), `example candidates cover advance, probe and unlikely (${verdicts.join("; ")})`);

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
