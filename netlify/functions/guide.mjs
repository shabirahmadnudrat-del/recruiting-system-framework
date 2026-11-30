// /api/guide — PIN-protected. Returns the hiring-manager training guide plus the live
// scoring config (seats, pass marks, values, culture key) so the page can't drift from
// what the test actually uses. Gated because it describes what you look for.
// ?doc=creator returns the one-page Creator Manager guide instead, with its pass marks
// filled in from the live seat config.
import { GUIDE_HTML } from "./lib/guide-content.mjs";
import { CREATOR_GUIDE_HTML, CREATOR_GUIDE_TITLE } from "./lib/creator-guide-content.mjs";
import { exampleCreatorProfile } from "./lib/example-profile.mjs";
import { adminReference, SEATS, CORE, TRAIT_LABELS } from "./lib/profile.mjs";
import { pinOk } from "./lib/config.mjs";

export const config = { path: "/api/guide" };

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export default async (req) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });
  if (!pinOk(req)) return json({ error: "unauthorized" }, 401);
  const url = new URL(req.url);
  if (url.searchParams.get("doc") === "creator") {
    const seat = SEATS["creator-manager"];
    // The example table is the made-up candidate's real signal, so it always matches the full report below it.
    const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const ex = exampleCreatorProfile();
    const sig = ex.derived.signal;
    const vars = {
      exName: esc(ex.name),
      exVerdict: sig.verdict,
      exVerdictUpper: sig.verdict.toUpperCase(),
      exCheckRows: sig.checks
        .map((c) => `        <tr><td>${esc(c.name)}</td><td>${esc(c.value.replace(/ \(.*\)$/, "").replace(/, .* last/, ""))}</td><td>${esc(c.target.replace(/^Coaching or recruiting beats desk work /, "").replace(/ times out of 12.*$/, " of 12"))}</td><td class="${c.status === "pass" ? "ok" : "bad"}">${c.status}</td></tr>`)
        .join("\n"),
      origin: process.env.URL || url.origin,
      reasoning: seat.gates.reasoning,
      detail: seat.gates.detail,
      culture: seat.gates.culture,
      people: seat.gates.people,
      peopleBelow: seat.gates.people - 1,
      teamMin: seat.teamMin,
      logicMin: seat.logicMin
    };
    const html = CREATOR_GUIDE_HTML.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
    return json({ doc: "creator", title: CREATOR_GUIDE_TITLE, html });
  }
  const ref = adminReference();
  const seats = Object.fromEntries(
    Object.entries(SEATS).map(([id, s]) => [
      id,
      { name: s.name, variant: s.variant || "default", shape: s.shape, logicMin: s.logicMin, teamMin: s.teamMin || null, ingenuity: s.ingenuity, rules: s.rules.map((r) => r.label), gates: s.gates, prefs: s.prefs?.label || null, read: s.read }
    ])
  );
  return json({ html: GUIDE_HTML, seats, core: CORE, traitLabels: TRAIT_LABELS, values: ref.values, skills: ref.skills, variants: ref.variants, scenarios: ref.scenarios });
};
