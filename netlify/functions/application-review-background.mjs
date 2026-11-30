// Background function: AI review for one application.
//   {key}                  -> review; "shortlist" promotes a "new" application + Slack ping
//   {key, noPromote: true} -> review only (used for backfills: never changes status or pings)
// Auth: x-admin-pin header must match ADMIN_PIN.
import { getStore } from "@netlify/blobs";
import { pinOk } from "./lib/config.mjs";
import { aiReview, notifySlackShortlist } from "./lib/screening.mjs";
import { syncApplication } from "./lib/integrations.mjs";

export default async (req) => {
  if (!pinOk(req)) return;
  let body;
  try {
    body = await req.json();
  } catch {
    return;
  }
  const store = getStore("applications");
  const record = await store.get(body?.key, { type: "json" });
  if (!record) return;

  record.aiReview = await aiReview(record);

  if (!body.noPromote && record.aiReview?.recommendation === "shortlist" && record.reviewStatus === "new") {
    record.reviewStatus = "shortlist";
    record.autoDecision = `Auto-shortlisted by AI review (${record.aiReview.score}/10)`;
    if (!record.slackNotifiedAt && (await notifySlackShortlist(record, "AI review"))) {
      record.slackNotifiedAt = new Date().toISOString();
    }
  }
  await store.setJSON(record.key, record);

  // Push (or refresh) the candidate in Manatal: candidate + job match + one note.
  record.manatal = await syncApplication(record, new URL(req.url).origin);
  await store.setJSON(record.key, record);
};
