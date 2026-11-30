// Made-up Creator Manager candidates, scored by the real scoring code, so the guide and
// the demo pages can show what a full result looks like. Never stored, never pushed to
// any other tool: it is built on request and only served behind the admin PIN.
//
// The answers are fixed (a seeded generator, no randomness between requests). Four
// people, so the demo list shows every kind of result. The first, Maya, is the one the
// guide shows in full: warm, wants the work, passes every check except People read,
// where she tells an embarrassed creator the video is great, reassures a friend instead
// of telling them the truth, and lets a top creator skip approval.
import { ITEMS, ROLE_ITEMS, CREATOR_PREF_PAIRS, DEFAULT_NORMS, adminReference, scoreRaw, scoreDetail, derive } from "./profile.mjs";

const MAYA = {
  headline: "A warm, high-energy people person who recruits and coaches naturally, and softens the conversations that need to be straight.",
  summary:
    "Social is by far her strongest lean, with very high Team: she is built to spend the day talking to creators, not building trackers. Drive sits near her own line, so she will recruit and follow up, but she won't push on instinct when it gets uncomfortable. The measured parts back the chart up on effort (detail check 75%, reasoning 10/14) and contradict it on one thing: in the People read situations she told an embarrassed creator the video was great, reassured a friend whose earnings were falling instead of telling them the truth, and let a top creator skip approval. That is the people-pleaser risk for this seat, shown by what she chose, not by how she describes herself.",
  strengths: [
    "Creators will like her quickly. Fast, warm replies and real interest in the person.",
    "Chooses coaching and recruiting over desk work almost every time: she wants this job, not a different one.",
    "Handled the creator whose video was picked as an ad, and the one who went quiet, exactly right: personal, specific, immediate.",
    "Owns her own mistakes and flags a slipping deadline early (culture 86%)."
  ],
  risks: [
    "Avoids the hard sentence. Reassures instead of telling the truth, and waives a rule to protect the relationship.",
    "Encouragement without a fix: creators feel good and their views don't change.",
    "Defended her own style when a lead challenged how she runs calls, so coaching her on this will take more than one conversation.",
    "Structure and analysis came last in her choices. The tracker and payouts need a second pair of eyes."
  ],
  how_to_manage: [
    "Give her a rule, not a judgement call: script approval is never skipped, and any exception goes to you.",
    "Review ten of her creator messages in week one and rewrite two together so they name the problem and the fix.",
    "Have her report weekly on the bottom five creators by views and what she told each of them.",
    "Praise her in public for a hard conversation done well, so honesty feels as rewarded as warmth."
  ],
  communication:
    "Talk to her, don't just write. She responds to voice notes and calls. Give feedback warmly and with one concrete example; she takes it personally if it comes cold and in writing only.",
  interview_probes: [
    "Tell me about a creator you liked who asked for your honest opinion when you knew they wouldn't like it. What did you say, word for word?",
    "When did you last refuse a creator an exception? What made you hold the line?",
    "A creator's views have been flat for a month. Show me the message you would send them."
  ]
};

// Each persona: trait levels on the 1–5 scale the made-up answers centre on, what they
// think the job needs (1–7 sliders), and their picks in the situations as
// [e of the option marked "most likely", e of the option marked "least likely"].
// Any situation not listed gets the strongest answer: [3, 0].
const PERSONAS = [
  {
    id: "maya", seed: 23, name: "Maya Reyes", submittedAt: "2026-11-24T15:12:00.000Z",
    level: { drive: 4.0, social: 4.4, pace: 2.8, detail: 3.6, logic: 3.5, ingenuity: 3.7, team: 4.7 },
    roleLevel: { drive: 5, social: 6, pace: 3, detail: 5, logic: 4, ingenuity: 4 },
    situations: {
      c1: [1, 0], // embarrassed creator -> "don't worry, the video is great"
      c5: [1, 2], // friend asks "should I go full-time?" -> "you have talent, it will pick up"
      c9: [2, 1], // argument in the group chat -> handles it privately only
      c11: [0, 2], // third request to skip approval -> lets them
      c13: [2, 0], // "never heard of this brand" -> offers more money
      c6: [1, 2], // told she talks too much on calls -> defends her style
      c10: [2, 0] // her own format loses on sales -> changes the briefs quietly
    },
    prefRank: ["coach", "recruit", "content", "organise", "analyse"], prefFlips: ["cp4", "cp11", "cp16"],
    reasoningCorrect: 10, detailFound: 6,
    readout: MAYA
  },
  {
    id: "daniel", seed: 41, name: "Daniel Okafor", submittedAt: "2026-11-25T10:40:00.000Z",
    level: { drive: 4.0, social: 4.4, pace: 2.7, detail: 3.7, logic: 3.9, ingenuity: 3.8, team: 4.5 },
    roleLevel: { drive: 5, social: 6, pace: 3, detail: 4, logic: 4, ingenuity: 4 },
    situations: { c3: [2, 0], c9: [2, 0], c8: [2, 0] },
    prefRank: ["coach", "recruit", "content", "analyse", "organise"], prefFlips: ["cp7", "cp18"],
    reasoningCorrect: 11, detailFound: 7,
    readout: {
      headline: "A people person who can also say the hard thing: warm with creators, straight about the work.",
      summary:
        "Social leads, Team is high and Drive sits right on his own line: he enjoys creators and has enough push to recruit and chase. People read is the strongest part of the result. He named the feeling and told the truth in almost every situation, including the friend asking whether to go full-time and the top creator who wanted to skip approval. Nothing here needs probing; use the interview for scale and experience.",
      strengths: [
        "Tells creators the truth without losing them. The rare combination for this seat.",
        "Picks coaching and recruiting over desk work nearly every time.",
        "Flags problems early and owns his own mistakes.",
        "Solid on the measured parts: detail check 88%, reasoning 11/14."
      ],
      risks: [
        "Structure came last in his choices. Check how he keeps a tracker for 50 creators.",
        "Handled the argument in the group chat in private only. Coach him to answer in the group first.",
        "Fast pace: may reply before checking the brief."
      ],
      how_to_manage: [
        "Give him the creator numbers weekly and let him decide who gets coached.",
        "Agree a simple tracker format in week one and review it together.",
        "Let him run the creator group chat early. It plays to his strength."
      ],
      communication: "Calls and voice notes over long documents. Direct feedback lands fine; he gives it the same way.",
      interview_probes: [
        "How many creators have you managed at once, and how did you keep track of each one?",
        "Walk me through your week: how much of it is recruiting, and how much is coaching?"
      ]
    }
  },
  {
    id: "tom", seed: 67, name: "Tom Becker", submittedAt: "2026-11-25T18:05:00.000Z",
    level: { drive: 4.7, social: 4.2, pace: 2.2, detail: 3.0, logic: 3.7, ingenuity: 3.9, team: 3.6 },
    roleLevel: { drive: 6, social: 5, pace: 2, detail: 3, logic: 5, ingenuity: 5 },
    situations: { c1: [2, 1], c7: [2, 1], c5: [2, 0], c11: [2, 1], c12: [2, 0] },
    prefRank: ["recruit", "content", "analyse", "coach", "organise"], prefFlips: ["cp9"],
    reasoningCorrect: 11, detailFound: 5,
    readout: {
      headline: "A hunter: signs creators fast and tells them the truth, with little patience for the slow work of growing them.",
      summary:
        "Drive is his strongest lean, ahead of Social, with a very fast Pace and Team below the bar for this seat. He handled the situations honestly, so People read passes, but his answers were blunt where a creator needed a softer read: the embarrassed creator and the one who went quiet both got a direct push. In the either/or choices recruiting won every time and coaching lost to content and analysis. He wants the first half of this job.",
      strengths: [
        "Will fill a creator roster quickly. Recruiting is what he chooses when given the choice.",
        "Says the unwelcome thing without hesitating.",
        "Fast. Many conversations at once doesn't bother him."
      ],
      risks: [
        "Low Team for a seat built on warmth. Creators may feel processed.",
        "Coaching came near the bottom of his choices. Retention is the likely weak spot.",
        "Detail is his lowest lean and the detail check was 63%. Off-brief videos will get through."
      ],
      how_to_manage: [
        "If hired, pair him with someone who owns creator retention, or hire him as a recruiter instead.",
        "Measure him on creators still active after 60 days, not creators signed.",
        "Add a second check on every video he approves."
      ],
      communication: "Short and direct. He wants the number and the target, not the backstory.",
      interview_probes: [
        "Who is the creator you've worked with longest, and what did you teach them?",
        "Tell me about a creator who nearly quit. What did you say?"
      ]
    }
  },
  {
    id: "priya", seed: 89, name: "Priya Nair", submittedAt: "2026-11-26T09:20:00.000Z",
    level: { drive: 3.9, social: 2.9, pace: 3.3, detail: 4.5, logic: 4.2, ingenuity: 3.4, team: 3.6 },
    roleLevel: { drive: 5, social: 6, pace: 3, detail: 6, logic: 5, ingenuity: 3 },
    situations: { c1: [2, 1], c3: [1, 0], c5: [2, 0], c7: [1, 0], c9: [2, 0], c11: [2, 0], c13: [0, 1] },
    prefRank: ["organise", "analyse", "content", "recruit", "coach"], prefFlips: ["cp5", "cp14"],
    reasoningCorrect: 12, detailFound: 8,
    readout: {
      headline: "An operator: precise, calm and organised, and happier with the tracker than with the creator.",
      summary:
        "Detail is her strongest lean and Social sits below her own line, the reverse of what this seat needs. The measured parts are excellent (detail check 100%, reasoning 12/14, culture 100%), so she is a strong hire for the right seat. In the creator situations she reached for the process answer: the guide, the rule, the rate card, without reading how the creator felt. In the either/or choices structure and analysis won almost every time and coaching came last.",
      strengths: [
        "Nothing off-brief gets past her. Found every mistake in the detail check.",
        "Calm and fact-led under pressure.",
        "Would build the tracker, the payout sheet and the onboarding process without being asked."
      ],
      risks: [
        "Creators will get correct answers and feel like vendors.",
        "Would rather not spend the day in conversations. Talking to creators all day will drain her.",
        "Thinks the job needs far more Social than she has: a wide gap between who she is and what she expects the role to demand."
      ],
      how_to_manage: [
        "Don't put her in this seat. Consider her for operations or creator-program admin.",
        "If she supports a creator manager, give her payouts, tracking and video QC."
      ],
      communication: "In writing, with the facts. She wants the checklist and the deadline.",
      interview_probes: [
        "What part of managing creators did you enjoy least in your last role?",
        "What did you do the last time a creator's video took off?"
      ]
    }
  }
];

function build(P) {
  let seed = P.seed;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const pick = (n) => Math.floor(rnd() * n);

  const answers = {};
  for (const it of ITEMS) {
    if (it.trait === "attention") answers[it.id] = 2;
    else if (it.trait === "candor") answers[it.id] = 1 + pick(2);
    else {
      const v = Math.max(1, Math.min(5, Math.round(P.level[it.trait] + [-1, 0, 0, 0, 1][pick(5)] * 0.7)));
      answers[it.id] = it.key === 1 ? v : 6 - v;
    }
  }
  const roleAnswers = Object.fromEntries(ROLE_ITEMS.map((r, i) => [r.id, Math.max(1, Math.min(7, P.roleLevel[r.trait] + (i % 2 ? 0 : 1)))]));

  const scenarios = adminReference().scenarios.filter((s) => s.set === "creator");
  const byE = (s, e) => s.options.findIndex((o) => o.e === e);
  const sjtAnswers = Object.fromEntries(scenarios.map((s) => { const [m, l] = P.situations[s.id] || [3, 0]; return [s.id, { most: byE(s, m), least: byE(s, l) }]; }));

  const prefAnswers = Object.fromEntries(
    CREATOR_PREF_PAIRS.map((p) => {
      const usual = P.prefRank.indexOf(p.a) <= P.prefRank.indexOf(p.b) ? "a" : "b";
      return [p.id, P.prefFlips.includes(p.id) ? (usual === "a" ? "b" : "a") : usual];
    })
  );

  // The keys for the timed parts stay private in profile.mjs, so find them by scoring.
  const reasoningAnswers = {};
  for (let i = 1; i <= 14; i++) {
    const id = `q${i}`;
    let right = 0;
    for (let o = 0; o < 4; o++) if (scoreRaw({ reasoningAnswers: { [id]: o } }).reasoning.correct === 1) right = o;
    reasoningAnswers[id] = i <= P.reasoningCorrect ? right : (right + 1) % 4;
  }
  const detailAnswers = [];
  for (let i = 1; i <= 18 && detailAnswers.length < P.detailFound; i++) if (scoreDetail([`l${i}`]).hits === 1) detailAnswers.push(`l${i}`);

  const scored = scoreRaw({ answers, roleAnswers, reasoningAnswers, prefAnswers, sjtAnswers, detailAnswers, timing: { part1Seconds: 512, part3Seconds: 548, detailSeconds: 201 }, variant: "creator" });
  return {
    id: `example-${P.id}`,
    key: `example/${P.id}`,
    example: true,
    mode: "candidate",
    name: P.name,
    email: "made-up example, not a real person",
    roleId: null,
    roleTitle: "Creator Manager",
    currentRole: null,
    seat: "creator-manager",
    testVersion: 2,
    ...scored,
    submittedAt: P.submittedAt,
    topPerformer: null,
    notes: "",
    attempt: 1,
    attempts: 1,
    readout: { ...P.readout, model: "example", generatedAt: P.submittedAt }
  };
}

let cached = null;
// The examples always use the default norms, so they read the same on every visit.
export function exampleProfiles() {
  if (!cached) cached = PERSONAS.map((P) => { const p = build(P); return { ...p, derived: derive(p, { norms: DEFAULT_NORMS }) }; });
  return cached;
}
// The one shown in full in the Creator Manager guide.
export const exampleCreatorProfile = () => exampleProfiles()[0];
export const EXAMPLE_NORMS = { source: "provisional", n: 0, norms: DEFAULT_NORMS };
