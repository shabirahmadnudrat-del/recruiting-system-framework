// /api/profiles — PIN-protected admin endpoint for work-style profiles.
//   GET            -> { norms, seats, traits, profiles: [stored record + derived scores] }
//   POST {key,...} -> update topPerformer / notes / seat, {key, action:"readout"} to regenerate,
//                     or {key, action:"sync"} to push the result to Manatal / ClickUp again
//   DELETE {key}   -> delete one profile
//   GET ?example=creator | list -> made-up candidates scored by the real code (the one in
//                     the guide, or all four), plus the note each would post. Read-only:
//                     nothing here touches the store.
import { getStore } from "@netlify/blobs";
import { computeNorms, derive, adminReference, SEATS, TRAITS, CORE, TRAIT_LABELS } from "./lib/profile.mjs";
import { pushProfile, buildSummary, asHtml, asText } from "./lib/integrations.mjs";
import { exampleProfiles, EXAMPLE_NORMS } from "./lib/example-profile.mjs";
import { adminPin, pinOk } from "./lib/config.mjs";

export const config = { path: "/api/profiles" };

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

const seatsPayload = () =>
  Object.fromEntries(
    Object.entries(SEATS).map(([id, s]) => [
      id,
      { name: s.name, variant: s.variant || "default", shape: s.shape, floors: s.floors, logicMin: s.logicMin, teamMin: s.teamMin || null, ingenuity: s.ingenuity, rules: s.rules.map((r) => r.label), gates: s.gates, prefs: s.prefs?.label || null, read: s.read }
    ])
  );

export default async (req) => {
  if (!pinOk(req)) return json({ error: "unauthorized" }, 401);
  const store = getStore("profiles");

  const example = new URL(req.url).searchParams.get("example");
  if (example) {
    if (req.method !== "GET") return json({ error: "the example is read-only" }, 405);
    const profiles = example === "list" ? [...exampleProfiles()].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)) : exampleProfiles().slice(0, 1);
    const siteUrl = process.env.URL || new URL(req.url).origin;
    const notes = Object.fromEntries(profiles.map((p) => { const s = buildSummary(p, p.derived, siteUrl); return [p.key, { html: asHtml(s), text: asText(s) }]; }));
    return json({ example: true, norms: EXAMPLE_NORMS, seats: seatsPayload(), traits: TRAITS, core: CORE, traitLabels: TRAIT_LABELS, reference: adminReference(), profiles, notes });
  }

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const all = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean);
    const normsInfo = computeNorms(all);
    const profiles = all
      .map((p) => {
        const { answers, roleAnswers, reasoningAnswers, prefAnswers, ...rest } = p;
        return { ...rest, derived: derive(p, normsInfo) };
      })
      .sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
    // Retakes: a second attempt inflates the timed parts, so number attempts per email.
    const byEmail = {};
    for (const p of [...profiles].reverse()) {
      const k = `${p.mode}:${p.email}`;
      p.attempt = byEmail[k] = (byEmail[k] || 0) + 1;
    }
    for (const p of profiles) p.attempts = byEmail[`${p.mode}:${p.email}`];
    return json({ norms: normsInfo, seats: seatsPayload(), traits: TRAITS, core: CORE, traitLabels: TRAIT_LABELS, reference: adminReference(), profiles });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  if (!body?.key) return json({ error: "missing key" }, 400);

  if (req.method === "DELETE") {
    await store.delete(body.key);
    return json({ ok: true });
  }

  if (req.method === "POST") {
    const record = await store.get(body.key, { type: "json" });
    if (!record) return json({ error: "not found" }, 404);

    if (body.action === "readout") {
      record.readout = { pending: true, requestedAt: new Date().toISOString() };
      await store.setJSON(body.key, record);
      await fetch(`${new URL(req.url).origin}/.netlify/functions/profile-readout-background`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pin": adminPin() },
        body: JSON.stringify({ key: body.key })
      });
      return json({ ok: true, queued: true });
    }

    if (body.action === "sync") {
      const { blobs } = await store.list();
      const all = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean);
      record.integrations = await pushProfile(record, derive(record, computeNorms(all)), new URL(req.url).origin);
      await store.setJSON(body.key, record);
      return json({ ok: true, integrations: record.integrations });
    }

    if (body.topPerformer !== undefined) record.topPerformer = body.topPerformer === null ? null : !!body.topPerformer;
    if (body.notes !== undefined) record.notes = String(body.notes).slice(0, 4000);
    if (body.seat !== undefined) record.seat = SEATS[body.seat] ? body.seat : null;
    record.updatedAt = new Date().toISOString();
    await store.setJSON(body.key, record);
    return json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};
