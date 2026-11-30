// Background function: generates the AI readout for one stored profile.
// Called by /api/profile after submit and by the admin "Regenerate readout" button.
// Auth: x-admin-pin header must match ADMIN_PIN.
import { getStore } from "@netlify/blobs";
import { pinOk } from "./lib/config.mjs";
import { aiReadout, derive, computeNorms } from "./lib/profile.mjs";
import { pushProfile } from "./lib/integrations.mjs";

export default async (req) => {
  if (!pinOk(req)) return;
  let body;
  try {
    body = await req.json();
  } catch {
    return;
  }
  const store = getStore("profiles");
  const profile = await store.get(body?.key, { type: "json" });
  if (!profile) return;

  const { blobs } = await store.list();
  const all = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" }).catch(() => null)))).filter(Boolean);
  const derived = derive(profile, computeNorms(all));

  try {
    profile.readout = await aiReadout(profile, derived);
  } catch (e) {
    profile.readout = { error: String(e?.message || e).slice(0, 160) };
  }
  // Post the result into Manatal / ClickUp (no-op for team profiles or when no token is set).
  profile.integrations = await pushProfile(profile, derived, new URL(req.url).origin);
  await store.setJSON(profile.key, profile);
};
