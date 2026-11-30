// Pushes a finished Work-Style Profile into the tools the hiring team works in:
//   Manatal  -> a note on the candidate (matched by email)
//   ClickUp  -> a comment on the candidate's task in the recruiting lists (matched by email field, else by name)
//
// Both are optional and independent. Each one only runs when its token is set:
//   MANATAL_API_TOKEN   Manatal > Administration > Integrations > Open API
//   CLICKUP_API_TOKEN   ClickUp > Settings > Apps > API tokens
//   CLICKUP_LIST_IDS    comma-separated ids of the ClickUp lists your candidates live in
//   MANATAL_JOBS        JSON map of careers-site role id -> Manatal job id, e.g. {"video-editor": 123456}
//   MANATAL_STAGE_SHORTLISTED   optional: id of the pipeline stage a shortlisted application moves to
// This is an example of wiring the result into an ATS and a task tool. Swap in your own
// tools by replacing pushManatal / pushClickUp; buildSummary gives you the text to post.
// Nothing here can block or fail a candidate's submission: every call is time-boxed and
// every error is caught and stored on the profile as integrations.<tool>.status.
import { getStore } from "@netlify/blobs";
import { SEATS } from "./profile.mjs";

const MANATAL = "https://api.manatal.com/open/v3";
const CLICKUP = "https://api.clickup.com/api/v2";
const TIMEOUT_MS = 7000;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function call(url, { method = "GET", headers = {}, body } = {}) {
  const res = await fetch(url, {
    method,
    headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

// ---------- the summary both tools receive ----------
export function buildSummary(profile, derived, siteUrl) {
  const sig = derived?.signal || null;
  const seatName = profile.seat && SEATS[profile.seat] ? SEATS[profile.seat].name : null;
  const mark = { pass: "✓", miss: "✕", na: "–" };
  const checks = sig
    ? sig.checks.map((c) => ({ text: `${c.name}: ${c.value} (target ${c.target})`, mark: mark[c.status] || "" }))
    : (derived?.allFits || []).slice(0, 3).map((f) => ({ text: `${f.seatName}: ${f.score}% fit (${f.band})`, mark: "" }));
  const meaning = { advance: "every check passed", probe: "one thing to test in the interview", unlikely: "two or more checks missed" };
  return {
    title: `Work-Style Profile: ${sig ? sig.verdict.toUpperCase() : "NO SEAT SET"}`,
    verdictNote: sig ? meaning[sig.verdict] : "no seat picked yet, showing best-fit seats",
    context: [profile.roleTitle || profile.roleId, seatName ? `scored as ${seatName}` : null].filter(Boolean).join(" · "),
    checks,
    headline: profile.readout?.headline || null,
    flags: profile.flags?.length ? profile.flags : null,
    link: `${siteUrl}/profiles.html#${encodeURIComponent(profile.key)}`,
    taken: (profile.submittedAt || "").slice(0, 10)
  };
}

const footer = "The signal never rejects anyone by itself. Personality is self-reported; reasoning, detail check and culture are measured.";

export function asHtml(s) {
  return [
    `<p><strong>${esc(s.title)}</strong> (${esc(s.verdictNote)})</p>`,
    s.context ? `<p>${esc(s.context)}</p>` : "",
    `<ul>${s.checks.map((c) => `<li>${esc(c.mark)} ${esc(c.text)}</li>`).join("")}</ul>`,
    s.headline ? `<p><em>${esc(s.headline)}</em></p>` : "",
    s.flags ? `<p>Reliability flags: ${esc(s.flags.join("; "))}</p>` : "",
    `<p><a href="${esc(s.link)}">Open the full report</a> (team PIN needed). Taken ${esc(s.taken)}.</p>`,
    `<p>${esc(footer)}</p>`
  ].join("");
}

export function asText(s) {
  return [
    `${s.title} (${s.verdictNote})`,
    s.context,
    ...s.checks.map((c) => `${c.mark} ${c.text}`.trim()),
    s.headline ? `"${s.headline}"` : null,
    s.flags ? `Reliability flags: ${s.flags.join("; ")}` : null,
    `Full report (team PIN needed): ${s.link}`,
    `Taken ${s.taken}. ${footer}`
  ]
    .filter(Boolean)
    .join("\n");
}

// ---------- Manatal ----------
async function pushManatal(profile, summary, prev) {
  const token = process.env.MANATAL_API_TOKEN;
  if (!token) return { status: "off" };
  const headers = { Authorization: `Token ${token}` };

  const found = await call(`${MANATAL}/candidates/?email=${encodeURIComponent(profile.email)}`, { headers });
  if (!found.ok) return { status: "error", error: `lookup ${found.status}` };
  let candidate = found.data?.results?.[0];
  if (!candidate) {
    // Not in Manatal yet: if they applied on the careers site, create them from that application first.
    const made = await ensureFromApplication(profile).catch(() => null);
    if (!made) return { status: "not_found" };
    candidate = { id: made };
  }

  const body = { info: asHtml(summary) };
  // Re-sync: update the note we already wrote instead of stacking a new one.
  if (prev?.noteId && prev.candidateId === candidate.id) {
    const upd = await call(`${MANATAL}/candidates/${candidate.id}/notes/${prev.noteId}/`, { method: "PATCH", headers, body });
    if (upd.ok) return { status: "sent", candidateId: candidate.id, noteId: prev.noteId, updated: true };
  }
  const note = await call(`${MANATAL}/candidates/${candidate.id}/notes/`, { method: "POST", headers, body });
  if (!note.ok) return { status: "error", error: `note ${note.status}`, candidateId: candidate.id };
  return { status: "sent", candidateId: candidate.id, noteId: note.data?.id ?? null };
}

// ---------- ClickUp ----------
const norm = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

// A task matches when an email custom field equals the candidate's email, or when the task
// name and the candidate's name are the same set of words, or one is fully contained in the
// other with at least two words in common. One-word task names never match by name.
export function matchTask(tasks, profile) {
  const email = String(profile.email || "").toLowerCase();
  const byEmail = tasks.find((t) => (t.custom_fields || []).some((f) => typeof f.value === "string" && f.value.toLowerCase().trim() === email));
  if (byEmail) return byEmail;
  const want = norm(profile.name);
  if (want.length < 2) return null;
  const hits = tasks.filter((t) => {
    const have = norm(t.name);
    if (have.length < 2) return false;
    const [small, big] = have.length <= want.length ? [have, want] : [want, have];
    return small.every((w) => big.includes(w));
  });
  return hits.length === 1 ? hits[0] : null;
}

async function pushClickUp(profile, summary, prev) {
  const token = process.env.CLICKUP_API_TOKEN;
  if (!token) return { status: "off" };
  const headers = { Authorization: token };
  const lists = (process.env.CLICKUP_LIST_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!lists.length) return { status: "off" };
  const text = asText(summary);

  if (prev?.commentId) {
    const upd = await call(`${CLICKUP}/comment/${prev.commentId}`, { method: "PUT", headers, body: { comment_text: text, resolved: false } });
    if (upd.ok) return { status: "sent", taskId: prev.taskId, commentId: prev.commentId, updated: true };
  }

  const pages = await Promise.all(lists.map((id) => call(`${CLICKUP}/list/${id}/task?include_closed=true&subtasks=false`, { headers })));
  if (pages.every((p) => !p.ok)) return { status: "error", error: `lists ${pages.map((p) => p.status).join(",")}` };
  const tasks = pages.flatMap((p) => (p.ok ? p.data?.tasks || [] : []));
  const task = matchTask(tasks, profile);
  if (!task) return { status: "not_found" };

  const c = await call(`${CLICKUP}/task/${task.id}/comment`, { method: "POST", headers, body: { comment_text: text, notify_all: false } });
  if (!c.ok) return { status: "error", error: `comment ${c.status}`, taskId: task.id };
  return { status: "sent", taskId: task.id, taskUrl: task.url || null, commentId: c.data?.id ?? null };
}

// ---------- entry point ----------
// Returns the object to store on profile.integrations. Team calibration profiles are never pushed.
export async function pushProfile(profile, derived, origin) {
  if (profile.mode !== "candidate") return profile.integrations || null;
  const siteUrl = (process.env.URL || origin || "").replace(/\/$/, "");
  const summary = buildSummary(profile, derived, siteUrl);
  const prev = profile.integrations || {};
  const guard = (fn, was) => fn(profile, summary, was).catch((e) => ({ status: "error", error: String(e?.name === "TimeoutError" ? "timeout" : e?.message || e).slice(0, 160) }));
  const [manatal, clickup] = await Promise.all([guard(pushManatal, prev.manatal), guard(pushClickUp, prev.clickup)]);
  return { manatal, clickup, at: new Date().toISOString() };
}

// ============================================================
// Careers-site application -> Manatal candidate
//   1. find the candidate by email, or create them
//   2. attach them to the role's Manatal job (stage follows the review status)
//   3. write one note with the application, AI review and dashboard link
// Idempotent: re-running updates the same candidate, match and note.
// Only roles listed in MANATAL_JOBS are pushed. Rule-rejected applications are never pushed.
// ============================================================
const stageShortlisted = () => Number(process.env.MANATAL_STAGE_SHORTLISTED) || null;

function manatalJobFor(roleId) {
  let map = {};
  try {
    if (process.env.MANATAL_JOBS) map = JSON.parse(process.env.MANATAL_JOBS);
  } catch {
    /* bad env JSON: push nothing */
  }
  return map[roleId] || null;
}

function applicationHtml(a, siteUrl) {
  const f = a.fields || {};
  const link = (u) => (u ? `<a href="${esc(u)}">${esc(u)}</a>` : "not provided");
  const ai = a.aiReview;
  const quiz = (a.quiz || []).map((q) => `<li>${esc(q.question)} <strong>${esc(Array.isArray(q.answer) ? q.answer.join(", ") : q.answer)}</strong></li>`).join("");
  return [
    `<p><strong>Careers-site application: ${esc(a.roleTitle)}</strong> (applied ${esc((a.submittedAt || "").slice(0, 10))})</p>`,
    `<p>Dashboard status: <strong>${esc(a.reviewStatus || "new")}</strong>${a.autoDecision ? ` (${esc(a.autoDecision)})` : ""}</p>`,
    ai ? `<p>AI pre-screen: <strong>${esc(ai.recommendation)} ${esc(ai.score)}/10</strong>. ${esc(String(ai.summary || "").replace(/<\/?summary>/g, ""))}</p>` : "",
    `<ul><li>Portfolio: ${link(f.portfolio || f.drive)}</li><li>Best work: ${link(f.best_work)}</li><li>Loom / video: ${link(f.video)}</li>${f.linkedin ? `<li>LinkedIn: ${link(f.linkedin)}</li>` : ""}</ul>`,
    f.best_work_why ? `<p><strong>Why their best work worked:</strong> ${esc(f.best_work_why)}</p>` : "",
    quiz ? `<ul>${quiz}</ul>` : "",
    `<p><a href="${esc(siteUrl)}/admin.html">Open the applications dashboard</a> (team PIN needed).</p>`
  ].join("");
}

export async function pushApplication(a, origin) {
  const token = process.env.MANATAL_API_TOKEN;
  if (!token) return { status: "off" };
  const job = manatalJobFor(a.roleId);
  if (!job) return { status: "no_job" };
  const f = a.fields || {};
  const email = String(f.email || "").trim();
  if (!email) return { status: "error", error: "no email" };
  const headers = { Authorization: `Token ${token}` };
  const siteUrl = (process.env.URL || origin || "").replace(/\/$/, "");
  const prev = a.manatal || {};
  const out = { status: "sent", job, at: new Date().toISOString() };

  // 1) candidate
  const found = await call(`${MANATAL}/candidates/?email=${encodeURIComponent(email)}`, { headers });
  if (!found.ok) return { status: "error", error: `lookup ${found.status}` };
  let candidateId = found.data?.results?.[0]?.id;
  // Optional custom fields. These two names are examples: create fields with these keys in
  // Manatal or change them here. If Manatal refuses them, the candidate is created without.
  const custom_fields = {};
  if (f.portfolio || f.drive) custom_fields.portfoliolink = f.portfolio || f.drive;
  if (f.video) custom_fields.loomlink = f.video;
  if (!candidateId) {
    const base = { full_name: f.name, email, phone_number: f.phone || "", address: f.location || "", current_position: (f.current_role || "").slice(0, 250) };
    let made = await call(`${MANATAL}/candidates/`, { method: "POST", headers, body: { ...base, source_type: "applied", custom_fields } });
    if (!made.ok) made = await call(`${MANATAL}/candidates/`, { method: "POST", headers, body: base });
    if (!made.ok) return { status: "error", error: `create ${made.status} ${JSON.stringify(made.data || "").slice(0, 120)}` };
    candidateId = made.data?.id;
    out.created = true;
    // Manatal defaults new API candidates to "sourced"; these people applied.
    await call(`${MANATAL}/candidates/${candidateId}/`, { method: "PATCH", headers, body: { source_type: "applied" } });
  }
  out.candidateId = candidateId;

  // 2) match to the job; shortlisted applications go straight to "Shortlisted"
  const STAGE_SHORTLISTED = stageShortlisted();
  const wantShortlist = a.reviewStatus === "shortlist" && !!STAGE_SHORTLISTED;
  let matchId = prev.candidateId === candidateId ? prev.matchId : null;
  if (!matchId) {
    const existing = await call(`${MANATAL}/candidates/${candidateId}/matches/?page_size=100`, { headers });
    matchId = (existing.data?.results || []).find((m) => m.job === job)?.id || null;
  }
  if (!matchId) {
    const m = await call(`${MANATAL}/matches/`, { method: "POST", headers, body: { candidate: candidateId, job } });
    if (!m.ok) return { ...out, status: "error", error: `match ${m.status} ${JSON.stringify(m.data || "").slice(0, 120)}` };
    matchId = m.data?.id ?? null;
    out.stage = m.data?.stage?.name || null;
    // Manatal ignores the stage on create, so move it afterwards.
    if (matchId && wantShortlist) {
      const mv = await call(`${MANATAL}/matches/${matchId}/`, { method: "PATCH", headers, body: { stage: { id: STAGE_SHORTLISTED } } });
      out.stage = mv.ok ? mv.data?.stage?.name || "Shortlisted" : `stage not moved (${mv.status})`;
    }
  } else if (wantShortlist && prev.stageSet !== "shortlist") {
    const m = await call(`${MANATAL}/matches/${matchId}/`, { method: "PATCH", headers, body: { stage: { id: STAGE_SHORTLISTED } } });
    out.stage = m.ok ? m.data?.stage?.name || "Shortlisted" : `stage not moved (${m.status})`;
  }
  out.matchId = matchId;
  if (wantShortlist) out.stageSet = "shortlist";

  // 3) one note, updated in place on re-sync
  const body = { info: applicationHtml(a, siteUrl) };
  let noteId = prev.candidateId === candidateId ? prev.noteId : null;
  if (noteId) {
    const upd = await call(`${MANATAL}/candidates/${candidateId}/notes/${noteId}/`, { method: "PATCH", headers, body });
    if (!upd.ok) noteId = null;
  }
  if (!noteId) {
    const note = await call(`${MANATAL}/candidates/${candidateId}/notes/`, { method: "POST", headers, body });
    if (!note.ok) return { ...out, status: "error", error: `note ${note.status}` };
    noteId = note.data?.id ?? null;
  }
  out.noteId = noteId;
  return out;
}

// Never throws: returns the object to store on application.manatal.
export async function syncApplication(a, origin) {
  if (a.reviewStatus === "rejected" && !a.manatal?.candidateId) return a.manatal || null;
  return pushApplication(a, origin).catch((e) => ({ status: "error", error: String(e?.name === "TimeoutError" ? "timeout" : e?.message || e).slice(0, 160), at: new Date().toISOString() }));
}

// Used by the profile push: the candidate took the test before their application reached Manatal.
async function ensureFromApplication(profile) {
  if (!profile.roleId || !manatalJobFor(profile.roleId)) return null;
  const store = getStore("applications");
  const { blobs } = await store.list({ prefix: `${profile.roleId}/` });
  const email = String(profile.email || "").trim().toLowerCase();
  for (const b of blobs.reverse()) {
    const a = await store.get(b.key, { type: "json" });
    if (!a || String(a.fields?.email || "").trim().toLowerCase() !== email) continue;
    if (a.reviewStatus === "rejected") return null;
    a.manatal = await syncApplication(a);
    await store.setJSON(a.key, a);
    return a.manatal?.candidateId || null;
  }
  return null;
}
