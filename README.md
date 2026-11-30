# Recruiting System Framework

A small, complete hiring funnel you can run on Netlify's free tier: a jobs page, a screening quiz with an AI pre-screen, a 30-minute work-style test with scoring, a result report for every candidate, and a guide that teaches your hiring manager to read it.

Everything in here is a **working sample**. The sample company is "Your Company", the two sample roles are a Creator Manager and a Video Editor, and every question with a right answer is example content. Swap in your own before real candidates see it ([Make it yours](#make-it-yours)).

## What a candidate goes through

| Step | Page | What happens |
|---|---|---|
| 1. Apply | `/` → `/jobs/<role>` → `/apply.html` | Reads the job post, answers a short quiz, records a video, fills in the form |
| 2. Pre-screen | (automatic) | Kill rules reject clear non-fits. An AI review scores the rest 1–10 and can shortlist. It never rejects. |
| 3. Test | `/profile.html?seat=<seat>` | You send shortlisted people the 30-minute work-style test |
| 4. Result | `/profiles.html` | The test is scored against the seat and rolled into one signal: advance, probe or unlikely |
| 5. Interview | `/guide.html` | The report lists the questions to ask. The guide explains how to read all of it. |

Admin pages (all behind one PIN): `/admin.html` (applications), `/profiles.html` (test results), `/guide.html` (full hiring guide), `/creator-guide` (one-page guide for one role), `/tour.html` (a click-through demo of the whole system on made-up data).

## The work-style test

Six parts, one sitting, about 30 minutes.

| Part | What the candidate does | Kind |
|---|---|---|
| 1. About you | 76 agree/disagree statements → seven traits, plus honesty and attention checks | Self-report |
| 2. The job | 12 sliders: how they think they must act in this role | Self-report |
| 3. Either / or | 20 forced choices between two tasks | Interests |
| 4. Situations | "What would you most / least likely do?" against your values | Measured |
| 5. Detail check | Find 8 mistakes in a finished piece against its brief, 4 minutes | Measured |
| 6. Reasoning | 14 puzzles, 12 minutes | Measured |

Three ideas do most of the work:

- **Shape, not level.** Candidates rate themselves high on everything. So the four core traits (Drive, Social, Pace, Detail) are read against the person's *own* average. "Strongly agree" to everything cancels out, and you see what they actually lead with.
- **Seats.** Each role maps to a seat: a target shape plus pass marks for the measured parts. The same answers can be rescored against any seat.
- **A signal, not a verdict.** All checks passed = *advance*. One missed = *probe* (interview them, and ask the questions the report lists). Two or more = *unlikely*. The signal never rejects anyone by itself.

There is also a second version of Parts 3 and 4 for one seat (Creator Manager), as an example of a role-specific test. Its situations score a "People read": how the candidate handles someone who is upset, proud, pushing a boundary or sceptical. A seat picks its version with `variant`.

## Run it on your machine

You need Node 18+ and the Netlify CLI (`npm install -g netlify-cli`).

```bash
npm install
```

```bash
cp .env.example .env
```

Open `.env` and set `ADMIN_PIN` to a PIN of your choice. There is no default PIN: until you set one, every admin page stays locked.

```bash
npm run dev
```

Then open http://localhost:8888. Offline, data is kept in a local folder and the AI steps are skipped (results show "no readout").

## Put it online

1. Push this repo to your own GitHub account and create a new site from it on Netlify (build command: none, publish directory: `public`; both are already in `netlify.toml`).
2. In Netlify, under Site configuration → Environment variables, add `ADMIN_PIN`, `COMPANY_NAME` and `COMPANY_ABOUT`.
3. Deploy. Applications and test results are stored in Netlify Blobs (no database to set up).
4. The AI steps use Claude through Netlify's AI Gateway, which supplies the key and bills your Netlify credits. To use your own Anthropic account, set `ANTHROPIC_API_KEY`.

Everything else in `.env.example` is optional: a Slack ping on shortlist, and pushing results into Manatal (an ATS) and ClickUp.

## Make it yours

Do these in order. After any change to the test, run `npm run check`: it catches the mistakes that silently break scoring.

| # | What | Where |
|---|---|---|
| 1 | Company name, URL, about text | `public/assets/site.js` and the `COMPANY_*` variables |
| 2 | Roles, job posts, quiz, form | `public/assets/jobs.js` |
| 3 | Kill rules and AI review criteria per role | `netlify/functions/lib/screening.mjs` |
| 4 | Which seat each role is scored against | `ROLE_TO_SEAT` in `netlify/functions/lib/profile.mjs` |
| 5 | Your values, and situations that test them | `VALUES`, `SJT`, `SJT_CREATOR` in `profile.mjs` |
| 6 | The detail check (use a real brief from your business) | `DETAIL_BRIEF`, `DETAIL_LINES` in `profile.mjs` |
| 7 | The reasoning puzzles | `REASONING` in `profile.mjs` |
| 8 | The either/or tasks (the real work of your roles) | `PREF_TASKS`, `CREATOR_PREF_TASKS` in `profile.mjs` |
| 9 | Seats: target shapes and pass marks | `SEATS` in `profile.mjs` |
| 10 | The guides, if you changed what the test measures | `lib/guide-content.mjs`, `lib/creator-guide-content.mjs` |

Leave Part 1 alone unless you know why you're changing it: its statements come from a public, researched question bank.

### Writing a good situation

Each situation needs four options, one at each level: 3 (what your best person does), 2 (acceptable), 1 (weak), 0 (the wrong instinct). Make all four sound reasonable, and vary where the best one sits. Add an interview question (`probe`) for when someone gets it wrong. Use things that really happened in your team.

### Calibrate before you trust it

The seat targets and pass marks are starting guesses. To make them yours:

1. Have the founders or team leads take the test through the team link: `/profile.html?mode=team`. The Calibration tab on `/profiles.html` then shows every situation where their answer differs from the key. Fix the key.
2. Have the whole team take it and mark your top performers. The Calibration tab suggests seat targets from the people who actually win in each seat.
3. Write what happened to each candidate (trial passed, hired, didn't work out) in the Notes box. After about 30 candidates for a seat, compare the signal with reality and move the pass marks.

## Keep the answers private

- The answer keys never reach the browser: the public test endpoint strips them (`npm run check` verifies this).
- Don't show candidates their result, the guides, or the admin pages.
- If you fork this repo, **keep your fork private once it holds your real questions**. A public repo is a public answer key.

## How it's built

- **Static pages** in `public/`. No build step, no framework.
- **Netlify Functions** in `netlify/functions/`: `apply` and `profile` are public; `applications`, `profiles` and `guide` need the PIN; two background functions run the AI steps.
- **Netlify Blobs** for storage: stores `applications` and `profiles`.
- **All scoring** lives in one file, `netlify/functions/lib/profile.mjs`.

## What this is, and isn't

It decides who you talk to first and what to ask them. It does not decide who to hire: a paid trial or work sample should.

The method follows the research on what predicts job performance, but **this test itself has not been validated**, and the sample content certainly hasn't. Personality self-report is the weakest part and the easiest to talk up; the measured parts carry more weight. Don't use any single score as a hard filter. Hiring tests are regulated in many places (reasoning tests in particular can disadvantage some groups), so check the rules where you hire.

## Research behind it

- Sackett, Zhang, Berry & Lievens (2022), which hiring methods predict performance: https://doi.org/10.1037/apl0000994
- Schmidt & Hunter (1998), the earlier estimates: https://doi.org/10.1037/0033-2909.124.2.262
- Barrick & Mount (1991), Big Five and job performance: https://doi.org/10.1111/j.1744-6570.1991.tb00688.x
- Shaffer & Postlethwaite (2012), work-framed personality questions: https://doi.org/10.1111/j.1744-6570.2012.01250.x
- Birkeland et al. (2006), applicants fake personality tests: https://doi.org/10.1111/j.1468-2389.2006.00354.x
- Cao & Drasgow (2019), forced choice reduces faking: https://doi.org/10.1037/apl0000414
- McDaniel et al. (2007), situational judgement tests: https://doi.org/10.1111/j.1744-6570.2007.00065.x
- Nye et al. (2012), interests that match the job: https://doi.org/10.1177/1745691612449021
- Kristof-Brown et al. (2005), fit at work: https://doi.org/10.1111/j.1744-6570.2005.00672.x
- Meade & Craig (2012), spotting careless answers: https://doi.org/10.1037/a0028085
- Goldberg et al. (2006), the International Personality Item Pool: https://doi.org/10.1016/j.jrp.2005.08.007 and https://ipip.ori.org/

The way a profile is read (traits against the person's own average) is borrowed from how Culture Index profiles are read. This project is not affiliated with Culture Index and uses none of its material.
