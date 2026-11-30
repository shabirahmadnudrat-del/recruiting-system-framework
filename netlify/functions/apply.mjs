// POST /api/apply — public endpoint that stores a new application in Netlify Blobs,
// then runs the screening pipeline:
//   1. kill rules / auto-shortlist rules (lib/screening.mjs — server-side, instant)
//   2. Slack ping for rule shortlists (only if SLACK_WEBHOOK_URL set)
//   3. AI review, queued to application-review-background (promotes + pings on "shortlist")
import { getStore } from "@netlify/blobs";
import { evaluateRules, notifySlackShortlist } from "./lib/screening.mjs";
import { adminPin } from "./lib/config.mjs";

export const config = { path: "/api/apply" };

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid json" }), { status: 400 });
  }

  const { roleId, roleTitle, quiz, fields, score, maxScore, submittedAt } = body || {};
  if (!roleId || !roleTitle || !fields || !fields.name || !fields.email) {
    return new Response(JSON.stringify({ error: "missing required fields" }), { status: 400 });
  }

  // basic size guard
  if (JSON.stringify(body).length > 100_000) {
    return new Response(JSON.stringify({ error: "payload too large" }), { status: 413 });
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const key = `${roleId}/${id}`;

  const record = {
    id,
    key,
    roleId,
    roleTitle,
    quiz: Array.isArray(quiz) ? quiz : [],
    score: Number(score) || 0,
    maxScore: Number(maxScore) || 0,
    fields,
    submittedAt: submittedAt || new Date().toISOString(),
    // review metadata, managed from the admin page
    reviewStatus: "new",
    reviewNotes: "",
    rating: 0,
    autoDecision: null, // which rule fired, if any
    aiReview: null
  };

  // 1) deterministic kill / shortlist rules
  const ruled = evaluateRules(record);
  if (ruled.decision) {
    record.reviewStatus = ruled.decision;
    record.autoDecision = ruled.reason;
  }

  const store = getStore("applications");

  // 2) Slack ping for rule-driven shortlists. On success, stamp slackNotifiedAt.
  if (record.reviewStatus === "shortlist") {
    const sent = await notifySlackShortlist(record, "auto-rule");
    if (sent) record.slackNotifiedAt = new Date().toISOString();
  }

  await store.setJSON(key, record);

  // 3) AI review runs in a background function (the model thinks first, too slow to
  // block the applicant). It can promote "new" -> "shortlist" and pings Slack then.
  if (record.reviewStatus !== "rejected") {
    try {
      await fetch(`${new URL(req.url).origin}/.netlify/functions/application-review-background`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pin": adminPin() },
        body: JSON.stringify({ key })
      });
    } catch {
      /* review can be re-run from the admin */
    }
  }

  return new Response(JSON.stringify({ ok: true, id }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};
