/* ============================================================
   JOBS CONFIG
   This one file drives the public side of the recruiting site:
   - the jobs listing (index.html)
   - each job page (job.html, served at /jobs/<id>)
   - the screening quiz + application form (apply.html)

   TO ADD A ROLE: copy a role object, change id / title / jd / quiz / form.
   Set status: "closed" to hide a role from the listing.

   Two things live server-side on purpose, so applicants can't read them
   in the page source. Both are keyed by the same role id:
   - kill rules + AI review criteria: netlify/functions/lib/screening.mjs
   - which work-style "seat" the role is scored against:
     ROLE_TO_SEAT in netlify/functions/lib/profile.mjs

   The two roles below are SAMPLES. Replace the copy with your own.
   ============================================================ */

// Shared application form. Add, remove or reorder fields freely; "name" and
// "email" must stay (the server requires them).
const STANDARD_FORM = [
  { id: "name", label: "Full name", type: "text", required: true },
  { id: "email", label: "Email", type: "email", required: true },
  { id: "phone", label: "Phone / WhatsApp", type: "tel", required: true },
  { id: "location", label: "Where are you based? (city, country, timezone)", type: "text", required: true },
  { id: "linkedin", label: "LinkedIn profile URL", type: "url", required: true },
  {
    id: "video",
    label: "Your video: Loom, Google Drive or unlisted YouTube link. REQUIRED: applications without a video are not reviewed.",
    type: "url",
    required: true
  },
  { id: "drive", label: "Optional: folder with work samples (make sure it's link-shared)", type: "url", required: false },
  { id: "current_role", label: "Current or most recent role + company", type: "text", required: true },
  { id: "salary", label: "Salary expectation (monthly, USD)", type: "text", required: true }
];

// A form for a craft role: the portfolio is the proof, the video is optional.
const PORTFOLIO_FORM = [
  { id: "name", label: "Full name", type: "text", required: true },
  { id: "email", label: "Email", type: "email", required: true },
  { id: "phone", label: "Phone / WhatsApp", type: "tel", required: true },
  { id: "location", label: "Where are you based? (city, country, timezone)", type: "text", required: true },
  { id: "portfolio", label: "Portfolio link (make sure it's link-shared)", type: "url", required: true },
  { id: "best_work", label: "Link to the single best piece of work you've made", type: "url", required: true },
  { id: "best_work_why", label: "Why did it work? What was the idea, and what were the results if you know them?", type: "textarea", required: true },
  { id: "video", label: "Optional: 2–3 minute Loom walking us through one piece of work", type: "url", required: false },
  { id: "current_role", label: "Current or most recent role + company", type: "text", required: true }
];

// Shown as a full step between the quiz and the form.
const VIDEO_BRIEF = {
  title: "Record a short video — the most important part",
  intro: "Open Loom (or your phone camera) and record 2–4 minutes of yourself answering these three questions. Upload to Loom, Google Drive (link-shared) or unlisted YouTube. You'll paste the link on the next screen.",
  questions: [
    "Who are you, which companies have you worked with, and what exactly did you own there?",
    "Walk us through the project you're proudest of. Use numbers.",
    "Why are you a good fit for this role?"
  ],
  warning: "Applications without a video are not reviewed."
};

const ABOUT_US =
  "SAMPLE COPY. Two or three sentences about your company: what you do, who for, how big the team is, and how you work (remote or office, pace, how people are judged).";

window.JOBS = [

  /* ==========================================================
     1. CREATOR MANAGER (sample people-facing role)
     Scored against the "creator-manager" seat, which uses the
     creator version of Parts 3 and 4 of the work-style test.
     ========================================================== */
  {
    id: "creator-manager",
    title: "Creator Manager",
    department: "Creator Programs",
    location: "Remote",
    type: "Full-time",
    status: "open",
    summary:
      "Recruit, coach and look after the creators in our programs: onboarding, feedback, community, payouts and performance.",
    jd: [
      { heading: "About us", body: ABOUT_US },
      {
        heading: "The role",
        body:
          "You are the person our creators talk to every day. You find new creators, bring them in, tell them what good looks like, answer their questions, give feedback on their videos and keep them motivated." +
          "<br><br><em>Remote · Full-time</em>"
      },
      {
        heading: "Who you are",
        list: [
          "<strong>You read people.</strong> You notice when a creator is drifting before they say so, and you know whether they need a push, a check-in or space.",
          "<strong>You tell the truth kindly.</strong> You celebrate wins in public and give hard feedback in private.",
          "<strong>You have a content eye.</strong> You can say why a video flopped in words a creator can act on.",
          "<strong>You reply fast.</strong> Creators live in DMs and group chats. So do you."
        ]
      },
      {
        heading: "What you'll own",
        list: [
          "Recruiting and onboarding new creators",
          "Feedback on every submitted video",
          "The creator group chat, challenges and retention",
          "Payouts and the creator tracker"
        ]
      },
      {
        heading: "Must-haves",
        list: [
          "<strong>Experience</strong> — 2+ years running a creator, UGC or affiliate program",
          "<strong>Scale</strong> — personally managed 20+ active creators at one time",
          "<strong>Language</strong> — excellent written English"
        ]
      },
      {
        heading: "How to apply",
        body:
          "Hit apply and answer a short quiz. Then record a 2–4 minute video (the most important part) and fill in the form. Shortlisted candidates get a 30-minute work-style test before the first call."
      }
    ],
    quiz: [
      {
        id: "years_experience",
        type: "single",
        question: "How long have you been running creator, UGC or affiliate programs?",
        options: [
          { label: "Not yet", score: 0 },
          { label: "Under 2 years", score: 1 },
          { label: "2–4 years", score: 2 },
          { label: "4+ years", score: 3 }
        ]
      },
      {
        id: "program_scale",
        type: "single",
        question: "What is the largest number of active creators you've personally managed at once?",
        options: [
          { label: "I haven't managed a creator program", score: 0 },
          { label: "1–19", score: 1 },
          { label: "20–50", score: 2 },
          { label: "50+", score: 3 }
        ]
      },
      {
        id: "platforms",
        type: "multi",
        question: "Which platforms do you know well?",
        options: [{ label: "TikTok" }, { label: "Instagram" }, { label: "YouTube" }, { label: "None of these" }]
      },
      {
        id: "hardest_part",
        type: "text",
        question: "In two or three sentences: what is the hardest part of managing creators, and how do you handle it?"
      }
    ],
    videoBrief: VIDEO_BRIEF,
    form: STANDARD_FORM
  },

  /* ==========================================================
     2. VIDEO EDITOR (sample craft role)
     Scored against the "video-editor" seat (general test version).
     ========================================================== */
  {
    id: "video-editor",
    title: "Video Editor",
    department: "Creative",
    location: "Remote",
    type: "Full-time",
    status: "open",
    summary: "Edit short-form video from a brief: fast, accurate and on-brand, several pieces a day.",
    jd: [
      { heading: "About us", body: ABOUT_US },
      {
        heading: "The role",
        body:
          "You turn briefs and raw footage into finished short-form videos. You work from a brief, hit the spec every time and deliver on the day you said you would." +
          "<br><br><em>Remote · Full-time</em>"
      },
      {
        heading: "Must-haves",
        list: [
          "<strong>Experience</strong> — 1+ years editing short-form video professionally",
          "<strong>Portfolio</strong> — real work that was published",
          "<strong>Detail</strong> — no typos, wrong prices or missed specs"
        ]
      },
      {
        heading: "How to apply",
        body: "Hit apply, answer a short quiz and send your portfolio. Shortlisted candidates get a 30-minute work-style test before the first call."
      }
    ],
    quiz: [
      {
        id: "years_experience",
        type: "single",
        question: "How long have you edited video professionally?",
        options: [
          { label: "Less than 1 year", score: 0 },
          { label: "1–3 years", score: 1 },
          { label: "3–5 years", score: 2 },
          { label: "5+ years", score: 3 }
        ]
      },
      {
        id: "volume",
        type: "single",
        question: "How many finished short-form videos do you deliver in a normal week?",
        options: [
          { label: "1–5", score: 1 },
          { label: "6–15", score: 2 },
          { label: "16+", score: 3 }
        ]
      },
      {
        id: "english",
        type: "single",
        question: "How is your English?",
        options: [
          { label: "Native or fluent", score: 2 },
          { label: "Conversational", score: 1 },
          { label: "Basic", score: 0 }
        ]
      }
    ],
    form: PORTFOLIO_FORM
  }
];
