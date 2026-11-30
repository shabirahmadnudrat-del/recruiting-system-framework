// /api/applications — PIN-protected admin endpoint.
//   GET             -> list all applications (full records)
//   POST {key,...}  -> update review fields (reviewStatus, reviewNotes, rating)
//   DELETE {key}    -> delete one application
// Auth: header "x-admin-pin" must match env ADMIN_PIN (no default: unset = locked).
import { getStore } from "@netlify/blobs";
import { notifySlackShortlist } from "./lib/screening.mjs";
import { syncApplication } from "./lib/integrations.mjs";
import { adminPin, pinOk } from "./lib/config.mjs";

export const config = { path: "/api/applications" };

export default async (req) => {
  if (!pinOk(req)) {
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
  }

  const store = getStore("applications");

  if (req.method === "GET") {
    const { blobs } = await store.list();
    const apps = await Promise.all(
      blobs.map(async (b) => {
        try {
          return await store.get(b.key, { type: "json" });
        } catch {
          return null;
        }
      })
    );
    const clean = apps.filter(Boolean).sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
    return new Response(JSON.stringify(clean), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "invalid json" }), { status: 400 });
    }
    const { key, reviewStatus, reviewNotes, rating, slackNotifiedAt } = body || {};
    if (!key) return new Response(JSON.stringify({ error: "missing key" }), { status: 400 });

    // Re-run the AI review in the background (never changes status or pings Slack)
    if (body.action === "review") {
      await fetch(`${new URL(req.url).origin}/.netlify/functions/application-review-background`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-pin": adminPin() },
        body: JSON.stringify({ key, noPromote: true })
      });
      return new Response(JSON.stringify({ ok: true, queued: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    const record = await store.get(key, { type: "json" });
    if (!record) return new Response(JSON.stringify({ error: "not found" }), { status: 404 });

    // Manual push / refresh of this candidate in the ATS (Manatal), if configured
    if (body.action === "manatal") {
      record.manatal = await syncApplication(record, new URL(req.url).origin);
      await store.setJSON(key, record);
      return new Response(JSON.stringify({ ok: true, manatal: record.manatal }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    const wasShortlisted = record.reviewStatus === "shortlist";
    const statusWas = record.reviewStatus;
    if (reviewStatus !== undefined) record.reviewStatus = String(reviewStatus);
    if (reviewNotes !== undefined) record.reviewNotes = String(reviewNotes);
    if (rating !== undefined) record.rating = Number(rating) || 0;
    if (slackNotifiedAt !== undefined) record.slackNotifiedAt = String(slackNotifiedAt);
    record.reviewedAt = new Date().toISOString();

    await store.setJSON(key, record);

    // Slack ping when a human moves someone to shortlist (webhook path, if configured)
    if (record.reviewStatus === "shortlist" && !wasShortlisted && !record.slackNotifiedAt) {
      const sent = await notifySlackShortlist(record, "manual review");
      if (sent) {
        record.slackNotifiedAt = new Date().toISOString();
        await store.setJSON(key, record);
      }
    }
    // Keep Manatal in step when a human changes the status (shortlist moves the stage).
    if (reviewStatus !== undefined && record.reviewStatus !== statusWas) {
      record.manatal = await syncApplication(record, new URL(req.url).origin);
      await store.setJSON(key, record);
    }
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  if (req.method === "DELETE") {
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "invalid json" }), { status: 400 });
    }
    if (!body?.key) return new Response(JSON.stringify({ error: "missing key" }), { status: 400 });
    await store.delete(body.key);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response("Method not allowed", { status: 405 });
};
