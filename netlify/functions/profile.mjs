// /api/profile — public endpoint for the Work-Style Profile (the 30-minute test).
//   GET  -> the test (item text only; keys stay server-side in lib/profile.mjs).
//           ?seat= or ?role= picks the version of Parts 3 and 4 that seat needs.
//   POST -> submit answers; scores are computed and stored in Blobs store "profiles",
//           then the AI readout is kicked off in a background function.
import { getStore } from "@netlify/blobs";
import { publicTest, scoreRaw, variantOf, variantForSeat, ROLE_TO_SEAT, SEATS } from "./lib/profile.mjs";
import { adminPin } from "./lib/config.mjs";

export const config = { path: "/api/profile" };

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });

export default async (req) => {
  if (req.method === "GET") {
    const q = new URL(req.url).searchParams;
    return json(publicTest(variantForSeat(q.get("seat"), q.get("role"))));
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }
  if (JSON.stringify(body).length > 60_000) return json({ error: "payload too large" }, 413);

  const { name, email, mode, roleId, roleTitle, currentRole, seat, variant, answers, roleAnswers, reasoningAnswers, prefAnswers, sjtAnswers, detailAnswers, timing } = body || {};
  if (!name || !email) return json({ error: "missing name or email" }, 400);

  // Score against the version the browser actually showed (sent back as `variant`).
  const scored = scoreRaw({ answers, roleAnswers, reasoningAnswers, prefAnswers, sjtAnswers, detailAnswers, timing, variant: variantOf(variant) });
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const isTeam = mode === "team";
  const seatId = SEATS[seat] ? seat : ROLE_TO_SEAT[roleId] || null;

  const record = {
    id,
    key: `${isTeam ? "team" : "candidate"}/${id}`,
    mode: isTeam ? "team" : "candidate",
    name: String(name).slice(0, 120),
    email: String(email).toLowerCase().trim().slice(0, 200),
    roleId: roleId ? String(roleId).slice(0, 80) : null,
    roleTitle: roleTitle ? String(roleTitle).slice(0, 160) : null,
    currentRole: currentRole ? String(currentRole).slice(0, 160) : null,
    seat: seatId,
    answers: answers || {},
    roleAnswers: roleAnswers || {},
    reasoningAnswers: reasoningAnswers || {},
    prefAnswers: prefAnswers || null,
    sjtAnswers: sjtAnswers || null,
    detailAnswers: Array.isArray(detailAnswers) ? detailAnswers.slice(0, 40).map(String) : null,
    testVersion: 2,
    timing: timing || {},
    ...scored,
    submittedAt: new Date().toISOString(),
    topPerformer: null, // set in admin for team calibration: true / false / null
    notes: "",
    readout: null
  };

  const store = getStore("profiles");
  await store.setJSON(record.key, record);

  // Fire-and-forget the AI readout (background function returns 202 immediately).
  try {
    const origin = new URL(req.url).origin;
    await fetch(`${origin}/.netlify/functions/profile-readout-background`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-pin": adminPin() },
      body: JSON.stringify({ key: record.key })
    });
  } catch {
    /* admin can regenerate */
  }

  return json({ ok: true, id });
};
