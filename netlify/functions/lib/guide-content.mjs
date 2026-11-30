// Hiring-manager training guide for the Work-Style Profile.
// Served only through /api/guide (PIN-gated) so candidates can't read what we look for.
// Plain HTML in a raw template string: no backticks and no dollar-brace inside it.
// Elements with data-fill="..." are filled in by guide.html from the live scoring config,
// so seat targets, pass marks, values and the culture key never drift from profile.mjs.

export const GUIDE_HTML = String.raw`
<section id="short">
  <p class="eyebrow">Hiring-manager training</p>
  <h1>How to read a Work-Style Profile</h1>
  <p class="lede">What we built, the research it stands on, how to read the report that comes back, and what to do with it. Read it once end to end, about 15 minutes. After that, the section "Read a report in 60 seconds" is the only part you need open.</p>

  <div class="callout">
    <h3>The short version</h3>
    <ul>
      <li><strong>What it is:</strong> our own 30-minute assessment. Six parts: personality, how they see the job, what work they want, culture situations, a detail check, reasoning.</li>
      <li><strong>What it's for:</strong> deciding who gets a call, and telling the interviewer exactly what to test. It does not decide who gets hired. The paid trial does.</li>
      <li><strong>How to read it:</strong> signal first, then which checks missed, then the questions it tells you to ask.</li>
      <li><strong>The three rules:</strong> it never rejects anyone on its own. Measured parts beat self-described parts. A great portfolio beats a weak profile, and a great profile never beats a weak trial.</li>
    </ul>
  </div>
</section>

<section id="built">
  <h2>Which test did we build?</h2>
  <p>We built our own. We looked at five open-source tests and didn't install any of them as a product.</p>
  <ul>
    <li><strong>The base is the Big Five.</strong> It's the personality model with the most research behind it. Our questions come from the same free, public question bank (called IPIP) that the best of the five repos uses.</li>
    <li><strong>The layout is Culture Index.</strong> We show the traits the way Culture Index does (Drive, Social, Pace, Detail, plus Logic and Ingenuity) and read them the same way: against the person's own average.</li>
    <li><strong>The interests idea comes from Holland's model</strong> (often called RIASEC): people do better, and stay longer, in work they'd choose. We rewrote it with agency tasks.</li>
    <li><strong>Three parts are ours:</strong> the culture situations, the detail check and the reasoning puzzles.</li>
  </ul>

  <table class="t">
    <thead><tr><th>The five we looked at</th><th>What we did</th><th>Why</th></tr></thead>
    <tbody>
      <tr><td>Big Five, 50 questions (bigfive-open)</td><td><span class="tag ok">Used</span></td><td>Same question bank as ours. It gave us the one trait we were missing: Agreeableness, which we call Team.</td></tr>
      <tr><td>Work interests (RIASEC)</td><td><span class="tag ok">Used the idea</span></td><td>Right idea for "editor who becomes a producer". The code had no licence and generic questions, so we wrote our own.</td></tr>
      <tr><td>Big Five, 120 questions (five-factor-e)</td><td><span class="tag no">Skipped</span></td><td>Too long to add to a candidate test.</td></tr>
      <tr><td>Ready-made Big Five website (b5-web)</td><td><span class="tag no">Skipped</span></td><td>Shows the result to the candidate. No admin, no scoring against a role.</td></tr>
      <tr><td>DISC</td><td><span class="tag no">Skipped</span></td><td>Its own documentation says the questions were never validated. It also measures the same four things we already have.</td></tr>
    </tbody>
  </table>
</section>

<section id="research">
  <h2>What does the research say actually predicts job performance?</h2>
  <p>The largest review of hiring methods is Sackett, Zhang, Berry and Lievens (2022). It pooled decades of studies and asked one question of each method: how well does it predict how someone performs once hired? The score runs from 0 (useless) to 1 (perfect). Nothing in hiring gets close to 1.</p>

  <div class="bars" role="img" aria-label="Validity of hiring methods, Sackett et al. 2022">
    <div class="bar-row head"><span>Method</span><span>How well it predicts performance</span><span>Picks the better of two</span><span>Where it is in our process</span></div>
    <div class="bar-row"><span>Structured interview</span><span class="bar"><i style="width:84%"></i><b>.42</b></span><span>64 in 100</span><span>The questions the report gives you</span></div>
    <div class="bar-row dim"><span>Job knowledge test</span><span class="bar"><i style="width:80%"></i><b>.40</b></span><span>63 in 100</span><span>Not in the test (portfolio, trial)</span></div>
    <div class="bar-row"><span>Work sample</span><span class="bar"><i style="width:66%"></i><b>.33</b></span><span>61 in 100</span><span>Paid trial. The detail check is a small one.</span></div>
    <div class="bar-row"><span>Reasoning test</span><span class="bar"><i style="width:62%"></i><b>.31</b></span><span>60 in 100</span><span>Part 6</span></div>
    <div class="bar-row"><span>Situational judgement test</span><span class="bar"><i style="width:52%"></i><b>.26</b></span><span>58 in 100</span><span>Part 4, culture</span></div>
    <div class="bar-row"><span>Conscientiousness, asked about work</span><span class="bar"><i style="width:50%"></i><b>.25</b></span><span>58 in 100</span><span>Part 1: Detail and Drive</span></div>
    <div class="bar-row"><span>Interests that match the job</span><span class="bar"><i style="width:48%"></i><b>.24</b></span><span>58 in 100</span><span>Part 3, what you'd rather do</span></div>
    <div class="bar-row dim"><span>Conscientiousness, asked in general</span><span class="bar"><i style="width:38%"></i><b>.19</b></span><span>56 in 100</span><span></span></div>
    <div class="bar-row warn"><span>Unstructured interview</span><span class="bar"><i style="width:38%"></i><b>.19</b></span><span>56 in 100</span><span>What a call without a scorecard is worth</span></div>
    <div class="bar-row"><span>Extraversion</span><span class="bar"><i style="width:20%"></i><b>.10</b></span><span>53 in 100</span><span>Part 1: Social</span></div>
    <div class="bar-row"><span>Agreeableness</span><span class="bar"><i style="width:20%"></i><b>.10</b></span><span>53 in 100</span><span>Part 1: Team</span></div>
    <div class="bar-row"><span>Emotional stability</span><span class="bar"><i style="width:18%"></i><b>.09</b></span><span>53 in 100</span><span>Part 1: Logic</span></div>
    <div class="bar-row warn"><span>Years of experience</span><span class="bar"><i style="width:14%"></i><b>.07</b></span><span>52 in 100</span><span>What a CV mostly shows</span></div>
    <div class="bar-row"><span>Openness</span><span class="bar"><i style="width:10%"></i><b>.05</b></span><span>52 in 100</span><span>Part 1: Ingenuity</span></div>
  </div>
  <p class="fine">Figures: Sackett et al. (2022), Table 3. "Picks the better of two" is our own conversion of each figure, to make it concrete: if you put two candidates side by side and chose the one who scored higher on that method, how often would you have picked the better performer. A coin flip is 50 in 100. These are averages across many jobs and studies. Our own versions of these tools have not been validated.</p>

  <h3>What this means for how you use the test</h3>
  <ol class="steps">
    <li><strong>No single method is strong.</strong> The best one is right about 64 times in 100. That's why the report stacks five checks, and why the trial still decides.</li>
    <li><strong>The interview is the strongest tool you have, but only if it's structured.</strong> Same questions for everyone, asked about real past events, scored. An off-the-cuff call is worth less than half as much. The report writes those questions for you.</li>
    <li><strong>The measured parts carry the weight.</strong> Reasoning, the culture situations and the detail check sit in the top half of that chart. Give them more weight than anything the candidate said about themselves.</li>
    <li><strong>In the personality part, Detail and Drive matter most.</strong> They're the two faces of conscientiousness, the only trait that predicts performance in nearly every job.</li>
    <li><strong>Social, Team, Logic and Ingenuity barely predict performance.</strong> Don't rank candidates on them. Use them for what they're good at: whether the person suits this seat, how to manage them and how to talk to them.</li>
    <li><strong>Years of experience is close to a coin flip.</strong> "Seven years editing" tells you very little. What they shipped tells you a lot.</li>
  </ol>

  <h3>Why we don't take a candidate's self-description at face value</h3>
  <p>People applying for a job describe themselves better than people who already have one. This is one of the most repeated findings in the field (Birkeland et al., 2006), and it's strongest on exactly the traits employers want: conscientiousness and staying calm.</p>
  <p>The first version of this test showed it. Read on trait levels alone, <strong>14 of the first 15 real candidates scored 90% or more</strong>. The test screened out nobody. Three things in the current version exist because of that:</p>
  <table class="t">
    <thead><tr><th>What we do</th><th>How it helps</th><th>What the research says</th></tr></thead>
    <tbody>
      <tr><td><strong>Shape.</strong> We read the four core traits against the person's own average.</td><td>Someone who says "strongly agree" to everything lifts all four traits together. Against their own average, that cancels out and you see what they really lead with.</td><td>This is our design choice, borrowed from how Culture Index is read. It is not a validated method. On those first real candidates it widened the fit range from 72–100% to 34–100%.</td></tr>
      <tr><td><strong>Forced choice.</strong> Part 3 makes them pick one of two tasks, both of which sound good.</td><td>You can't say yes to everything.</td><td>Forced-choice formats inflate much less than agree/disagree formats when something is at stake (Cao and Drasgow, 2019).</td></tr>
      <tr><td><strong>Measured tasks.</strong> The detail check, the culture situations and reasoning.</td><td>You either found the wrong price or you didn't.</td><td>See the chart above.</td></tr>
    </tbody>
  </table>
  <p>The test also flags careless or too-good-to-be-true answering: five statements almost nobody can honestly agree with, one "choose Disagree here" check, the same answer to everything, and finishing too fast. These are standard checks (Meade and Craig, 2012).</p>

  <h3>What the research says about each part of our test</h3>
  <table class="t">
    <thead><tr><th>Part</th><th>What it's built on</th><th>How much to trust it</th></tr></thead>
    <tbody>
      <tr><td><strong>1. About you</strong> (7 traits)</td><td>Big Five. Questions mostly from the public IPIP bank (Goldberg et al., 2006), a few written by us for a work setting. Questions framed around work predict a little better than general ones (Shaffer and Postlethwaite, 2012).</td><td><span class="tag mid">Medium for Detail and Drive. Low for the rest as a predictor.</span> Good for fit and for how to manage someone.</td></tr>
      <tr><td><strong>2. The job</strong> (12 sliders)</td><td>The Culture Index idea of "who you are" against "who you think you must be". Research on person-job fit shows a poor match predicts dissatisfaction and leaving more than it predicts performance (Kristof-Brown et al., 2005).</td><td><span class="tag low">Low.</span> Our own measure. A conversation starter, most useful on the existing team.</td></tr>
      <tr><td><strong>3. What you'd rather do</strong></td><td>Holland's interest model. Interests that match the job predict both performance and staying (Nye et al., 2012).</td><td><span class="tag mid">Medium.</span> Shows what they want more of, not skill. Don't compare the counts between two people.</td></tr>
      <tr><td><strong>4. Situations</strong> (culture)</td><td>Situational judgement tests (McDaniel et al., 2007). Ours asks "what would you most likely do", which measures habit more than knowledge.</td><td><span class="tag mid">Medium,</span> once the people who set the standard in your company have confirmed the answer key. Until then it's a best guess at what you'd want.</td></tr>
      <tr><td><strong>5. Detail check</strong></td><td>A small work sample: the real task of checking an export against a brief.</td><td><span class="tag mid">Medium.</span> One short task with one version. Trust it over the self-described Detail trait.</td></tr>
      <tr><td><strong>6. Reasoning</strong></td><td>Reasoning tests are among the most studied predictors there are.</td><td><span class="tag mid">Medium.</span> Ours is 14 questions we wrote. It's a floor check, not an IQ score.</td></tr>
    </tbody>
  </table>

  <div class="callout warn">
    <h3>What the research does not support</h3>
    <ul>
      <li><strong>Our seat targets.</strong> The green bands are our judgement about each role. Until your team has taken the test, they aren't based on your top performers.</li>
      <li><strong>Our pass marks.</strong> Reasoning 8 of 14, detail 62%, culture 60%: sensible starting points, not proven cut-offs.</li>
      <li><strong>Culture Index's own accuracy claims.</strong> They come from the people who sell it. We took its way of reading a profile, not its claims.</li>
      <li><strong>Using any of this as a hard filter.</strong> Reasoning tests in particular show the largest average score gaps between groups of any method in that review. For US-based hires, speak to counsel before filtering on it.</li>
    </ul>
  </div>
</section>

<section id="report">
  <h2>How do I read the report that comes back?</h2>
  <p>Open the profiles admin and click a candidate. Below is a worked example. The numbers match the list underneath.</p>

  <div class="mock">
    <div class="mock-head"><strong>Example candidate</strong><span>applied: Senior Video Editor · seat: Creative Producer</span></div>

    <div class="mock-box"><em class="n">1</em><span class="mk">Reliability flags</span><p class="quiet">None. First attempt.</p></div>

    <div class="mock-box"><em class="n">2</em><span class="mk">Screen signal</span>
      <p><span class="pill probe">PROBE</span> One thing to test in the interview before moving on.</p>
      <table class="mt">
        <tr><th>Check</th><th>Result</th><th>Target</th><th></th></tr>
        <tr><td>Work-style fit</td><td>100%</td><td>60%+</td><td class="ok">pass</td></tr>
        <tr><td>Reasoning</td><td>10/14</td><td>8+</td><td class="ok">pass</td></tr>
        <tr><td>Detail check</td><td>50% (4/8 found, 0 wrong flags)</td><td>62%+</td><td class="bad">miss</td></tr>
        <tr><td>Culture</td><td>72%</td><td>60%+</td><td class="ok">pass</td></tr>
        <tr><td>Work preferences</td><td>Ideas + Making first, Structure last · producer pull 3/6</td><td>2–5 of 6</td><td class="ok">pass</td></tr>
      </table>
    </div>

    <div class="mock-box"><em class="n">3</em><span class="mk">Profile</span>
      <svg viewBox="0 0 560 200" width="100%" role="img" aria-label="Example trait chart">
        <g font-family="Space Mono, monospace" font-size="10" fill="#6b6b66" text-anchor="middle">
          <text x="92" y="12">-3</text><text x="163" y="12">-2</text><text x="233" y="12">-1</text><text x="304" y="12">own line</text><text x="375" y="12">+1</text><text x="445" y="12">+2</text><text x="516" y="12">+3</text>
        </g>
        <g stroke="#2a2a28"><line x1="92" x2="92" y1="18" y2="192"/><line x1="163" x2="163" y1="18" y2="192"/><line x1="233" x2="233" y1="18" y2="192"/><line x1="375" x2="375" y1="18" y2="192"/><line x1="445" x2="445" y1="18" y2="192"/><line x1="516" x2="516" y1="18" y2="192"/></g>
        <line x1="304" x2="304" y1="18" y2="192" stroke="#d0342c" stroke-width="2"/>
        <g font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="#d8d8d0">
          <text x="0" y="46">Drive</text><text x="0" y="92">Social</text><text x="0" y="138">Pace</text><text x="0" y="184">Detail</text>
        </g>
        <g fill="#cdff00" opacity="0.14">
          <rect x="339" y="33" width="177" height="18" rx="9"/>
          <rect x="92" y="79" width="247" height="18" rx="9"/>
          <rect x="92" y="125" width="230" height="18" rx="9"/>
          <rect x="251" y="171" width="194" height="18" rx="9"/>
        </g>
        <g stroke="#55554f" stroke-dasharray="3 3">
          <line x1="403" x2="417" y1="42" y2="42"/><line x1="226" x2="290" y1="88" y2="88"/><line x1="240" x2="212" y1="134" y2="134"/><line x1="346" x2="297" y1="180" y2="180"/>
        </g>
        <g fill="none" stroke="#8fb0ff" stroke-width="2">
          <circle cx="417" cy="42" r="7"/><circle cx="290" cy="88" r="7"/><circle cx="212" cy="134" r="7"/><circle cx="297" cy="180" r="7"/>
        </g>
        <g fill="#cdff00">
          <circle cx="403" cy="42" r="8"/><circle cx="226" cy="88" r="8"/><circle cx="240" cy="134" r="8"/><circle cx="346" cy="180" r="8"/>
        </g>
      </svg>
      <p class="quiet">Green dot: who they are. Blue ring: who they think the job needs. Green band: what this seat wants. Red line: their own average.</p>
    </div>

    <div class="mock-box"><em class="n">4</em><span class="mk">The small numbers</span>
      <div class="kv"><div><b>6/10</b>Logic</div><div><b>8/10</b>Ingenuity</div><div><b>5/10</b>Team</div><div><b>10/14</b>Reasoning</div><div><b>1.9</b>Adaptation strain (low)</div></div>
    </div>

    <div class="mock-box"><em class="n">5</em><span class="mk">Detail check · 50%</span>
      <p>4 of 8 errors found, 0 correct lines flagged, 2:40 used.</p>
      <p class="quiet">Missed: wrong "was" price · guarantee is 30 nights · wrong button text · disclaimer wording changed</p>
    </div>

    <div class="mock-box"><em class="n">6</em><span class="mk">Culture · 72%</span>
      <p class="quiet">Answer to probe — Fast and right: "You notice the first 4, already uploaded, use last season's size chart…"</p>
      <p>Most likely: Finish on time and fix the chart if anyone notices.</p>
      <p class="ask">Ask: What do you check on every piece of work before you send it? Walk me through it.</p>
    </div>

    <div class="mock-box"><em class="n">7</em><span class="mk">What they'd rather do</span>
      <p>Ideas 7/8 · Making 5/8 · Ownership 4/8 · Analysis 3/8 · Structure 1/8</p>
      <p><strong>Producer pull 3/6.</strong> Likes making first, with some pull toward ideas and ownership.</p>
    </div>

    <div class="mock-box"><em class="n">8</em><span class="mk">AI readout</span>
      <p class="quiet">Headline, summary, strengths, risks, how to manage them, how to communicate, interview probes.</p>
    </div>
  </div>

  <ol class="legend-list">
    <li><strong>Flags and attempts.</strong> Look here first. If there are flags (too-perfect answers, rushed, same answer to everything, failed the attention check), ignore the personality part and read only the measured parts. If it says "attempt 2", use the first attempt for the timed parts.</li>
    <li><strong>Signal and checks.</strong> The badge is the summary: advance, probe or unlikely. The table tells you which of the five checks missed, and that's what you test. Here: one miss, the detail check.</li>
    <li><strong>The chart.</strong> Find the green dot furthest to the right. That's what the person leads with. Here it's Drive, which is what a producer needs. Then check each green dot sits inside its green band. Then look at the gap to the blue ring: a long gap means they think the job needs someone they aren't. The scale is in leans: +1 is a normal lean, +2 a strong one.</li>
    <li><strong>The small numbers.</strong> Logic under 5 means they take pressure and blunt feedback personally. Ingenuity above 8 means a new idea every day and trouble finishing. Team is neither good nor bad on its own. Adaptation strain "high" means burnout risk.</li>
    <li><strong>Detail check.</strong> Read what they missed, not only the score. Two kinds of failure: missing errors (didn't look closely) and flagging correct lines (guessing). Here they found the obvious ones and missed the ones that need comparing two numbers.</li>
    <li><strong>Culture.</strong> The score matters less than the "answers to probe". Each one shows what they said they'd do and gives you the interview question for it. Here it lines up with the detail check: two separate signs that they let small errors through.</li>
    <li><strong>What they'd rather do.</strong> Read the order, top to bottom, and the producer pull line. Here: an editor who wants to think, and still wants to edit. That's the profile we're hiring.</li>
    <li><strong>AI readout.</strong> It's written from the same numbers you just read, so it adds no new evidence. Use it for the "how to manage" and "how to communicate" sections once someone is hired, and for the extra interview questions.</li>
  </ol>

  <div class="callout">
    <h3>The read on this example</h3>
    <p>Right shape for a producer, bright enough, wants the right work. One doubt, and it shows up twice: detail. <strong>Book the call.</strong> Ask the "what do you check" question. In the paid trial, plant a wrong price in the brief and see whether it comes back fixed.</p>
  </div>

  <h3>Read a report in 60 seconds</h3>
  <ol class="steps">
    <li>Flags or a second attempt? If yes, trust only the measured parts.</li>
    <li>Signal badge.</li>
    <li>Which checks missed.</li>
    <li>Which dot is furthest right, and is it the one this seat needs.</li>
    <li>Copy the "Ask:" questions into the scorecard.</li>
    <li>Producer pull, for editors.</li>
  </ol>
</section>

<section id="traits">
  <h2>What does each trait mean?</h2>
  <table class="t traits">
    <thead><tr><th>Trait</th><th>High looks like</th><th>Low looks like</th><th>Watch for</th></tr></thead>
    <tbody>
      <tr><td><strong>Drive</strong><span class="sub">Conscientiousness (ambition) + assertiveness</span></td><td>Starts without being told. Has a view. Pushes for the result. Competitive.</td><td>Waits for direction. Does what's asked, well, and stops.</td><td>Very high with low Team: runs people over. Low in a seat that needs ownership: you'll be chasing them.</td></tr>
      <tr><td><strong>Social</strong><span class="sub">Extraversion</span></td><td>Talks things through. Energised by calls. Builds rapport fast.</td><td>Prefers writing. Works alone happily. Drained by meetings.</td><td>Low Social is normal and fine for editors. Give them written briefs, not voice notes. Social above Drive: wants to be liked more than to win.</td></tr>
      <tr><td><strong>Pace</strong><span class="sub">Patience. High means slow and steady.</span></td><td>Patient, methodical, one thing at a time. Likes routine.</td><td>Urgent, restless, switches fast. Likes variety.</td><td>High Pace in a fast seat: feels rushed, pushes back on deadlines. Low Pace with low Detail: fast and sloppy.</td></tr>
      <tr><td><strong>Detail</strong><span class="sub">Conscientiousness (order and follow-through)</span></td><td>Precise. Follows the process. Finishes. Checks their own work.</td><td>Big picture. Improvises. Asks forgiveness, not permission.</td><td>Always compare it with the detail check. If they claim high Detail and the check is low, believe the check.</td></tr>
      <tr><td><strong>Logic</strong><span class="sub">Emotional stability. Shown out of 10.</span></td><td>Calm under pressure. Takes blunt feedback as information.</td><td>Reactive. Takes feedback personally. Stress shows.</td><td>4 or under in a seat with daily direct feedback. Low Logic with high Social: drama risk.</td></tr>
      <tr><td><strong>Ingenuity</strong><span class="sub">Openness. Shown out of 10.</span></td><td>Constant new ideas. Bored by repetition.</td><td>Prefers proven ways. Executes what's decided.</td><td>9–10 with Detail below their line: starts everything, finishes nothing. Under 4 in a creative seat: needs to be handed the idea.</td></tr>
      <tr><td><strong>Team</strong><span class="sub">Agreeableness. Shown out of 10.</span></td><td>Cooperative. Makes time for others. Changes course without a fight.</td><td>Blunt. Independent. Argues the point.</td><td>Neither end is bad. Very high with low Drive: won't push back when the brief is wrong. Very low: hard to manage remotely.</td></tr>
    </tbody>
  </table>

  <h3>Combinations that mean something</h3>
  <table class="t">
    <thead><tr><th>What you see</th><th>What it means</th><th>What to do</th></tr></thead>
    <tbody>
      <tr><td>Drive above Social</td><td>Cares more about the result than about being liked</td><td>Good for ownership and client pushback</td></tr>
      <tr><td>Social above Drive</td><td>People-pleaser risk</td><td>Fine for an editor, and expected for a Creator Manager (check People read). Ask about a time they told a client or creator no.</td></tr>
      <tr><td>Detail above Pace, both near their line</td><td>"Selective detail": precise when it serves what they're driving at</td><td>Make the standard explicit. They'll hit it.</td></tr>
      <tr><td>Claims high Detail, detail check low</td><td>How they see themselves isn't how they work</td><td>Trust the check</td></tr>
      <tr><td>Ingenuity 9–10, Detail below their line</td><td>Scattered</td><td>Ask for something they finished that took over a month</td></tr>
      <tr><td>Low Logic, high Social</td><td>Drama risk</td><td>Ask how their last disagreement at work ended</td></tr>
      <tr><td>Flat shape (no dot far from the red line)</td><td>A generalist, or they gave every question the same answer</td><td>Check the flags. Lean on the measured parts.</td></tr>
      <tr><td>Long gap between dot and ring</td><td>They think the job needs someone they aren't</td><td>Ask what they think the job is. Often the JD is the problem.</td></tr>
    </tbody>
  </table>
</section>

<section id="seats">
  <h2>What does good look like for each seat?</h2>
  <p>These come straight from the scoring settings, so this table is always what the test is using today. Shape targets are in leans against the person's own average.</p>
  <div data-fill="seats"><p class="quiet">Loading seat targets…</p></div>
  <p class="fine">All of these are starting points set by judgement. They get rewritten once the team has taken the test and top performers are marked.</p>
</section>

<section id="producer">
  <h2>How do I tell an editor who will become a producer?</h2>
  <p>Every candidate is scored against two seats at once: Video Editor and Creative Producer. Open "Best-fit seats" in the report and compare the two.</p>
  <table class="t">
    <thead><tr><th></th><th>Video Editor</th><th>Creative Producer</th></tr></thead>
    <tbody>
      <tr><td><strong>Leads with</strong></td><td>Detail</td><td>Drive</td></tr>
      <tr><td><strong>Pace</strong></td><td>Steady. Happy in a timeline for hours.</td><td>Fast. Several ads a day.</td></tr>
      <tr><td><strong>Wants</strong></td><td>Making, almost every time</td><td>Making, and also ideas or ownership</td></tr>
      <tr><td><strong>Needs from us</strong></td><td>A clear brief and a producer above them</td><td>Training, data and room to decide</td></tr>
    </tbody>
  </table>

  <h3>Producer pull</h3>
  <p>Six times in Part 3 the candidate chooses between hands-on making and one of ideas, analysis or ownership. Producer pull is how many times they did not pick making.</p>
  <table class="t">
    <thead><tr><th>Pull</th><th>Read</th><th>What to do</th></tr></thead>
    <tbody>
      <tr><td><strong>0–1</strong></td><td>Always picks the timeline. Wants to make, not to think or own.</td><td>A good executor. Don't hire them for the producer path and don't promise it.</td></tr>
      <tr><td><strong>2–3</strong></td><td>Making first, with some pull toward ideas and ownership.</td><td>The profile we're hiring. Editing is home, training builds the rest.</td></tr>
      <tr><td><strong>4–5</strong></td><td>Leans toward ideas and ownership, still likes making.</td><td>Producer material. Check they'll still edit at volume in month one.</td></tr>
      <tr><td><strong>6</strong></td><td>Never picked making.</td><td>Doesn't want to edit any more. Wrong for a role that edits from week one.</td></tr>
    </tbody>
  </table>

  <h3>Four signs, in order of weight</h3>
  <ol class="steps">
    <li><strong>The trial.</strong> Did they bring an idea nobody asked for?</li>
    <li><strong>Reasoning 8+.</strong> The job is learning copy, angles and data in 30 days.</li>
    <li><strong>Producer pull 2–5.</strong></li>
    <li><strong>Drive is their furthest-right dot.</strong></li>
  </ol>
</section>

<section id="creator">
  <h2>How do I read a Creator Manager candidate?</h2>
  <p>The Creator Manager is the person our creators talk to every day: recruiting them, answering them, coaching them, reviewing their videos and keeping them excited. Candidates for this seat get their own version of Part 3 (what they'd rather do) and Part 4 (situations), written around creators. The link decides it. Anyone who applies for Creator Manager on the careers site, or gets a link built with the Creator Manager seat, sees that version automatically. The other four parts are the same for everyone.</p>
  <table class="t">
    <thead><tr><th>What the seat needs</th><th>Where it shows</th><th>Target</th></tr></thead>
    <tbody>
      <tr><td>Gets energy from talking to creators all day</td><td>Social is their furthest-right dot</td><td>At least half a lean above their own line</td></tr>
      <tr><td>Warm. Makes time for people.</td><td>Team</td><td>6+ out of 10</td></tr>
      <tr><td>Steady when a creator is upset, late or rude</td><td>Logic</td><td>5+ out of 10</td></tr>
      <tr><td>Enough push to recruit, chase and say an unwelcome thing</td><td>Drive</td><td>Near their own line, not far below it</td></tr>
      <tr><td>Reads a creator and says the true thing kindly</td><td>People read (measured)</td><td>70%+</td></tr>
      <tr><td>Wants people work more than desk work</td><td>People pull</td><td>7+ of 12, with Coaching 4+ of 8</td></tr>
    </tbody>
  </table>
  <div class="callout"><p><strong>This is a different seat from Client lead.</strong> For a client lead, Drive has to be higher than Social. For a Creator Manager, Social leads and that is what we want. Whether they are too soft is answered by People read, not by the chart.</p></div>

  <h3>People read</h3>
  <p>Seven of the 13 situations put the candidate in front of a creator: one embarrassed by mocking comments, one whose video was just picked as a paid ad, a friend asking whether to go full-time, one who has gone quiet, two arguing in the group chat, a top creator asking to skip approval, and one who says no to our outreach. It is measured, so when it disagrees with how they describe themselves in Part 1, trust this.</p>
  <p>The answer the key treats as best always does three things: it names what the creator is feeling, it tells the truth, and it gives a next step. There are three ways to miss, and "Answers to probe" in the report shows which one the candidate fell into.</p>
  <table class="t">
    <thead><tr><th>Pattern</th><th>What they pick</th><th>What happens if we hire it</th></tr></thead>
    <tbody>
      <tr><td><strong>Cheerleader</strong></td><td>"Don't worry, the video is great"</td><td>Creators feel good and don't get better</td></tr>
      <tr><td><strong>Cold</strong></td><td>Sends the guide, the rule, the rate card</td><td>Creators feel like vendors and drift away</td></tr>
      <tr><td><strong>Avoider</strong></td><td>Says "go for it", waives the approval, deletes the argument</td><td>The standard slips and the client pays for it</td></tr>
    </tbody>
  </table>
  <table class="t">
    <thead><tr><th>People read</th><th>Read</th><th>What to do</th></tr></thead>
    <tbody>
      <tr><td><strong>80%+</strong></td><td>Reads people well and stays honest</td><td>Move on. Use the interview for experience and scale.</td></tr>
      <tr><td><strong>70–79%</strong></td><td>Pass, with one or two soft spots</td><td>Read the weak answers and ask the question listed under each</td></tr>
      <tr><td><strong>60–69%</strong></td><td>Misses in more than one kind of moment</td><td>Probe every weak answer. Ask for the exact words they used last time.</td></tr>
      <tr><td><strong>Below 60%</strong></td><td>Close to guessing</td><td>Only advance if their track record with creators is exceptional</td></tr>
    </tbody>
  </table>

  <h3>People pull</h3>
  <p>Twelve times in Part 3 the candidate chooses between people work (coaching or recruiting) and desk work (content, analysis or structure). People pull is how many times people work won.</p>
  <table class="t">
    <thead><tr><th>Pull</th><th>Read</th><th>What to do</th></tr></thead>
    <tbody>
      <tr><td><strong>0–4</strong></td><td>Would rather build the tracker than talk to the creator</td><td>Wrong seat. May suit operations or strategy.</td></tr>
      <tr><td><strong>5–6</strong></td><td>Split</td><td>Ask which half of the week they'd hand to someone else</td></tr>
      <tr><td><strong>7–10</strong></td><td>Chooses creators most of the time, still does the desk work</td><td>What the seat needs</td></tr>
      <tr><td><strong>11–12</strong></td><td>Only wants the people part</td><td>Check who keeps the tracker and the payouts right</td></tr>
    </tbody>
  </table>
  <p>Then look at which of the two wins more. Coaching ahead of Recruiting is someone who keeps and grows the creators we have. Recruiting ahead of Coaching is a hunter who may get bored once a creator has signed. The seat needs both, with Coaching at 4 or more.</p>

  <h3>The 13 creator situations and the answer key</h3>
  <div data-fill="creatorScenarios"><p class="quiet">Loading situations…</p></div>
  <p class="fine">This key is a draft, like the culture key. Whoever runs our creators should take this version through the team link with <code>&amp;seat=creator-manager</code> added, so the key can be checked against their answers. Keep the list inside the hiring group.</p>
</section>

<section id="culture">
  <h2>What is the culture score measuring?</h2>
  <p>Nine situations that actually happen in a remote team. For each, the candidate marks what they'd most likely do and least likely do. Each situation tests one of our values. Creator Manager candidates get six instead, one per value, written around creators.</p>
  <div class="callout warn"><p><strong>These six values are samples.</strong> Replace them with your own company values in <code>profile.mjs</code> and rewrite the situations to match. Then have the people who set the standard in your company take the test themselves, so the answer key can be checked against their own answers.</p></div>
  <div data-fill="values"><p class="quiet">Loading values…</p></div>

  <h3>The nine situations and the answer key</h3>
  <p>For each one: the answer the key treats as best, the answer it treats as worst, and the interview question to ask when someone gets it wrong.</p>
  <div data-fill="scenarios"><p class="quiet">Loading situations…</p></div>
  <p class="fine">Keep this list inside the hiring group. If candidates see it, the culture score stops meaning anything.</p>
</section>

<section id="decide">
  <h2>What do I do with the result?</h2>
  <table class="t">
    <thead><tr><th>Signal</th><th>Means</th><th>Do</th></tr></thead>
    <tbody>
      <tr><td><span class="pill advance">ADVANCE</span></td><td>Every check passed</td><td>Book the screen call.</td></tr>
      <tr><td><span class="pill probe">PROBE</span></td><td>One check missed, or there are reliability flags</td><td>Book the call. Put the missed check and the "Ask:" questions on the scorecard.</td></tr>
      <tr><td><span class="pill unlikely">UNLIKELY</span></td><td>Two or more checks missed</td><td>Don't book unless the portfolio is clearly top-tier. If it is, send it to the hiring lead with one line on why.</td></tr>
    </tbody>
  </table>

  <h3>Turning the report into an interview</h3>
  <p>The interview is the strongest tool in the process, and the report is what makes it structured.</p>
  <ol class="steps">
    <li><strong>Take the questions from the report.</strong> The "Ask:" lines under Culture, and the probes in the AI readout.</li>
    <li><strong>Ask about something that happened.</strong> "Tell me about the last time…", never "what would you do if…". They've already answered the "what would you do" version in the test.</li>
    <li><strong>Follow up three times:</strong> what exactly did you do, what happened, what would you do differently.</li>
    <li><strong>Score it 0, 1 or 2</strong> on the scorecard before the next question. 0 = no real example or the wrong instinct. 1 = a real example, average handling. 2 = a specific example and exactly what we'd want.</li>
    <li><strong>Ask every candidate for the role the same core questions.</strong> The report's questions are extra, on top.</li>
  </ol>

  <h3>Using it after someone is hired</h3>
  <ul>
    <li><strong>How to manage them</strong> and <strong>how to communicate</strong> from the AI readout go into their 30-day plan.</li>
    <li><strong>Low Social:</strong> written briefs. Turn voice notes into a clean written doc before sending.</li>
    <li><strong>Low Logic:</strong> give feedback in writing first, then talk.</li>
    <li><strong>High adaptation strain on a current team member:</strong> the job as they see it doesn't fit them. Talk about the job before talking about their performance.</li>
    <li><strong>Write the trial result in the Notes box</strong> of every profile ("trial passed", "trial failed: slow", "hired"). That's the only way the pass marks ever get checked against reality.</li>
  </ul>
</section>

<section id="mistakes">
  <h2>What are the mistakes to avoid?</h2>
  <table class="t">
    <thead><tr><th>Mistake</th><th>Why it's wrong</th></tr></thead>
    <tbody>
      <tr><td>Treating fit % as a grade</td><td>100% doesn't mean "better person" than 75%. It means their pattern is closer to our guess at the role. Above 60% it's a pass, and the differences beyond that are small.</td></tr>
      <tr><td>Rejecting on personality alone</td><td>It's the weakest predictor in the report and the easiest to talk up.</td></tr>
      <tr><td>Letting a strong profile rescue a weak trial</td><td>The trial is the job. The profile is a prediction about the job.</td></tr>
      <tr><td>Comparing "Making 6/8" between two people</td><td>Those counts only rank work types inside one person.</td></tr>
      <tr><td>Reading the level instead of the shape</td><td>Nearly every candidate is "above average" on every trait. The lean is what tells them apart.</td></tr>
      <tr><td>Ignoring flags or a second attempt</td><td>A flagged personality section is noise. A retake inflates the timed parts.</td></tr>
      <tr><td>Being convinced by the AI readout's writing</td><td>It reads well because it's well written. It contains nothing the numbers didn't already say.</td></tr>
      <tr><td>Reading low Social or low Team as a problem</td><td>For editors, both are normal. They tell you how to work with someone, not whether to hire them.</td></tr>
      <tr><td>Showing a candidate their result, or this page</td><td>Once people know what we look for, the answers stop being honest.</td></tr>
    </tbody>
  </table>
</section>

<section id="better">
  <h2>How does it get more accurate?</h2>
  <ol class="steps">
    <li><strong>The founders or team leads take it</strong> through the team link. The Calibration tab then shows every culture situation where their answer differs from the key.</li>
    <li><strong>The whole team takes it,</strong> and each person is marked as a top performer or not. The Calibration tab suggests new seat targets from the people who actually win.</li>
    <li><strong>Trial results go in the Notes box.</strong> After about 30 candidates for a seat, we compare the signal with who passed the trial and move the pass marks.</li>
    <li><strong>The comparison group updates itself.</strong> Scores are measured against our own applicants more and more as profiles come in, and entirely from 100.</li>
  </ol>
</section>

<section id="sources">
  <h2>Sources</h2>
  <ul class="sources">
    <li>Sackett, P. R., Zhang, C., Berry, C. M., &amp; Lievens, F. (2022). Revisiting meta-analytic estimates of validity in personnel selection: Addressing systematic overcorrection for restriction of range. <em>Journal of Applied Psychology, 107</em>(11), 2040–2068. <span class="quiet">The chart and every figure in it.</span></li>
    <li>Schmidt, F. L., &amp; Hunter, J. E. (1998). The validity and utility of selection methods in personnel psychology. <em>Psychological Bulletin, 124</em>(2), 262–274. <span class="quiet">The older, higher estimates that Sackett et al. revised down.</span></li>
    <li>Barrick, M. R., &amp; Mount, M. K. (1991). The Big Five personality dimensions and job performance: A meta-analysis. <em>Personnel Psychology, 44</em>, 1–26. <span class="quiet">Conscientiousness predicts across jobs.</span></li>
    <li>Shaffer, J. A., &amp; Postlethwaite, B. E. (2012). A matter of context: A meta-analytic investigation of the relative validity of contextualized and noncontextualized personality measures. <em>Personnel Psychology, 65</em>(3), 445–494. <span class="quiet">Work-framed questions predict better.</span></li>
    <li>Birkeland, S. A., Manson, T. M., Kisamore, J. L., Brannick, M. T., &amp; Smith, M. A. (2006). A meta-analytic investigation of job applicant faking on personality measures. <em>International Journal of Selection and Assessment, 14</em>(4). <span class="quiet">Applicants describe themselves better.</span></li>
    <li>Cao, M., &amp; Drasgow, F. (2019). Does forcing reduce faking? A meta-analytic review of forced-choice personality measures in high-stakes situations. <em>Journal of Applied Psychology, 104</em>(11), 1347–1368. <span class="quiet">Forced choice inflates less.</span></li>
    <li>McDaniel, M. A., Hartman, N. S., Whetzel, D. L., &amp; Grubb, W. L. (2007). Situational judgment tests, response instructions, and validity: A meta-analysis. <em>Personnel Psychology, 60</em>, 63–91. <span class="quiet">The culture situations.</span></li>
    <li>Nye, C. D., Su, R., Rounds, J., &amp; Drasgow, F. (2012). Vocational interests and performance: A quantitative summary of over 60 years of research. <em>Perspectives on Psychological Science, 7</em>(4). <span class="quiet">Interests that match the job.</span></li>
    <li>Kristof-Brown, A. L., Zimmerman, R. D., &amp; Johnson, E. C. (2005). Consequences of individuals' fit at work. <em>Personnel Psychology, 58</em>, 281–342. <span class="quiet">Fit predicts staying more than performing.</span></li>
    <li>Goldberg, L. R., et al. (2006). The International Personality Item Pool and the future of public-domain personality measures. <em>Journal of Research in Personality, 40</em>, 84–96. <span class="quiet">Where our questions come from (ipip.ori.org).</span></li>
    <li>Meade, A. W., &amp; Craig, S. B. (2012). Identifying careless responses in survey data. <em>Psychological Methods, 17</em>(3), 437–455. <span class="quiet">The reliability flags.</span></li>
  </ul>
</section>
`;
