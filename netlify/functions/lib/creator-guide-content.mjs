// One-page guide for reading a Creator Manager result. Written for the person running
// the Creator Manager hire (an example of a short, role-specific guide). Served only through /api/guide?doc=creator (PIN-gated).
// Plain HTML in a raw template string: no backticks and no dollar-brace inside it.
// {{name}} placeholders are filled by guide.mjs from the live seat config in profile.mjs,
// so the pass marks on this page can't drift from what the test uses.

export const CREATOR_GUIDE_TITLE = "How to read a Creator Manager result";

export const CREATOR_GUIDE_HTML = String.raw`
<section id="start">
  <p class="eyebrow">Creator Manager hiring · one page</p>
  <h1>How to read a Creator Manager result</h1>
  <p class="lede">Every Creator Manager candidate takes a 30-minute test before we talk to them. This page shows what comes back and what to do with it. Once you know it, one result takes about two minutes to read.</p>

  <div class="callout">
    <h3>The two links</h3>
    <p><strong>Send this to the candidate:</strong><br /><code class="lnk">{{origin}}/profile.html?seat=creator-manager&amp;title=Creator%20Manager</code> <button class="copy" data-copy="{{origin}}/profile.html?seat=creator-manager&title=Creator%20Manager">Copy</button></p>
    <p><strong>Read the results here:</strong> <a href="/profiles.html">Profiles</a>. A result appears about a minute after the candidate finishes. Same PIN as this page.</p>
    <p><strong>See what one looks like:</strong> a <a href="#example">full example result</a> is at the bottom of this page.</p>
  </div>
</section>

<section id="signal">
  <h2>1. Start with the signal</h2>
  <p>Each result opens with one word. It is the six checks in step 2, added up.</p>
  <table class="t">
    <thead><tr><th>Signal</th><th>Means</th><th>What you do</th></tr></thead>
    <tbody>
      <tr><td><span class="pill advance">ADVANCE</span></td><td>All six checks passed</td><td>Book the interview</td></tr>
      <tr><td><span class="pill probe">PROBE</span></td><td>One check missed, or the answers look unreliable</td><td>Interview them, and ask the questions the report lists under the missed check</td></tr>
      <tr><td><span class="pill unlikely">UNLIKELY</span></td><td>Two or more checks missed</td><td>Pass, unless their track record with creators is exceptional</td></tr>
    </tbody>
  </table>
  <p class="fine">The signal never rejects anyone by itself. It tells you who to talk to first and what to ask.</p>
</section>

<section id="checks">
  <h2>2. Read the six checks</h2>
  <p>Under the signal is a table like this one. Green is a pass, red is a miss.</p>
  <div class="mock">
    <div class="mock-head"><strong>{{exName}}</strong><span>made-up example · applied: Creator Manager</span> <span class="pill {{exVerdict}}">{{exVerdictUpper}}</span></div>
    <table class="mt">
      <thead><tr><th>Check</th><th>Result</th><th>Target</th><th></th></tr></thead>
      <tbody>
{{exCheckRows}}
      </tbody>
    </table>
  </div>
  <p>This person is warm and wants the work, but handles hard creator moments badly. That is a probe: interview them and test exactly that. Her <a href="#example">full result is at the bottom of this page</a>.</p>
  <table class="t">
    <thead><tr><th>Check</th><th>What it tells you</th><th>If it misses</th></tr></thead>
    <tbody>
      <tr><td><strong>People read</strong><span class="sub">{{people}}%+</span></td><td>How they handle a creator in seven real moments. This is our measure of emotional intelligence.</td><td>The miss that matters most. Go to step 3.</td></tr>
      <tr><td><strong>Work-style fit</strong><span class="sub">60%+</span></td><td>Whether their personality has the shape of the seat: a people person who is warm, steady and has enough push.</td><td>Open the chart (step 4) to see which trait is off.</td></tr>
      <tr><td><strong>Work preferences</strong><span class="sub">people pull 7+ of 12</span></td><td>Given the choice, do they pick coaching and recruiting, or content, numbers and trackers?</td><td>They may want a desk job. Ask which part of the week they'd hand to someone else.</td></tr>
      <tr><td><strong>Culture</strong><span class="sub">{{culture}}%+</span></td><td>Six situations on owning mistakes, flagging problems early and taking feedback.</td><td>Ask the question listed under each weak answer.</td></tr>
      <tr><td><strong>Detail check</strong><span class="sub">{{detail}}%+</span></td><td>A timed task: find the 8 mistakes in a video against its brief.</td><td>They will let off-brief videos through. Plan a second check on what they approve.</td></tr>
      <tr><td><strong>Reasoning</strong><span class="sub">{{reasoning}}+ of 14</span></td><td>14 puzzles in 12 minutes. A floor, nothing more.</td><td>Expect them to be slow with new tools, commission maths and trackers.</td></tr>
    </tbody>
  </table>
</section>

<section id="people">
  <h2>3. Spend most of your time on People read</h2>
  <p>The candidate is put in front of seven moments with creators: one embarrassed by mocking comments, one whose video was just picked as a paid ad, a friend asking whether to go full-time, one who has gone quiet, two arguing in the group chat, a top creator asking to skip approval, and one who says no to our outreach. For each, they mark what they would most likely and least likely do.</p>
  <p>The strongest answer always does three things: it <strong>names what the creator is feeling</strong>, it <strong>tells the truth</strong>, and it <strong>gives a next step</strong>. There are three ways to miss.</p>
  <table class="t">
    <thead><tr><th>Pattern</th><th>What they pick</th><th>What happens if we hire it</th></tr></thead>
    <tbody>
      <tr><td><strong>Cheerleader</strong></td><td>"Don't worry, the video is great"</td><td>Creators feel good and don't get better</td></tr>
      <tr><td><strong>Cold</strong></td><td>Sends the guide, the rule, the rate card</td><td>Creators feel like vendors and drift away</td></tr>
      <tr><td><strong>Avoider</strong></td><td>Says "go for it", waives the approval, deletes the argument</td><td>The standard slips and the client pays for it</td></tr>
    </tbody>
  </table>
  <table class="t">
    <thead><tr><th>Score</th><th>Read</th><th>What you do</th></tr></thead>
    <tbody>
      <tr><td><strong>80%+</strong></td><td>Reads people well and stays honest</td><td>Use the interview for experience and scale instead</td></tr>
      <tr><td><strong>{{people}}–79%</strong></td><td>Pass, with one or two soft spots</td><td>Read the weak answers. Ask the question under each.</td></tr>
      <tr><td><strong>60–{{peopleBelow}}%</strong></td><td>Misses in more than one kind of moment</td><td>Probe every weak answer. Ask for the exact words they used last time.</td></tr>
      <tr><td><strong>Below 60%</strong></td><td>Close to guessing</td><td>Only advance if their track record with creators is exceptional</td></tr>
    </tbody>
  </table>
  <p>In the report, the People read box lists every weak answer under "Answers to probe": the situation, what they picked, the strongest answer, and a question to ask. Take those questions into the interview as they are.</p>
</section>

<section id="chart">
  <h2>4. Glance at the chart</h2>
  <p>The chart has four dots: Drive, Social, Pace and Detail. The red line is the person's own average, so a dot to the right of it is what they lead with. For this seat, good looks like this:</p>
  <ul>
    <li><strong>Social is the dot furthest right.</strong> They get energy from talking to creators all day.</li>
    <li><strong>Drive is near the red line.</strong> Enough push to recruit, chase a late video and say an unwelcome thing.</li>
    <li><strong>Pace is on the line or left of it.</strong> Left means fast: quick replies, many conversations at once.</li>
    <li><strong>Detail is not far left.</strong> Someone has to keep the tracker and the payouts right.</li>
    <li><strong>Team {{teamMin}}+ and Logic {{logicMin}}+</strong> (both out of 10, listed with the chart). Warm, and steady when a creator is upset or rude.</li>
  </ul>
  <table class="t">
    <thead><tr><th>If you see</th><th>It usually means</th><th>Ask</th></tr></thead>
    <tbody>
      <tr><td>Social far right, Drive far left, People read low</td><td>People-pleaser. Creators love them and nothing improves.</td><td>"Tell me about the last creator you had to let go."</td></tr>
      <tr><td>Drive far right, Team below {{teamMin}}</td><td>Hunter. Recruits well, loses interest once the creator has signed.</td><td>"Who is the creator you've worked with longest, and what did you teach them?"</td></tr>
      <tr><td>Detail furthest right, Social left of the line</td><td>Operator. Builds the tracker, won't hype anyone.</td><td>"What did you do the last time a creator's video took off?"</td></tr>
    </tbody>
  </table>
</section>

<section id="rules">
  <h2>5. Three rules</h2>
  <ol class="steps">
    <li><strong>The test picks who you talk to first. It does not pick who we hire.</strong> A proven record of running 20 to 50 creators, and the trial, outrank any score.</li>
    <li><strong>When the report shows a reliability flag</strong> (rushed, too-perfect answers), trust the measured parts: People read, the detail check and reasoning. Treat the chart with care.</li>
    <li><strong>The pass marks and the answer key are a first draft.</strong> Take the test yourself so the key can be corrected against how you would handle those seven creators: <code class="lnk">{{origin}}/profile.html?mode=team&amp;seat=creator-manager</code> <button class="copy" data-copy="{{origin}}/profile.html?mode=team&seat=creator-manager">Copy</button></li>
  </ol>
  <p class="fine">Want the detail? The <a href="/guide.html#creator">full hiring guide</a> has every situation with its best and worst answer, and the research behind the test. Keep both pages inside the hiring group.</p>
</section>

<section id="example">
  <h2>6. What a full result looks like</h2>
  <p>This is a real report from the system for a made-up candidate, {{exName}}. Nothing in it is a drawing: her answers went through the same scoring every candidate gets. Read it in the order of this page.</p>
  <ol class="steps">
    <li><strong>Screen signal</strong>, the first box: {{exVerdictUpper}}, with the six checks under it. One miss: People read.</li>
    <li><strong>People read</strong>: the score, then "Answers to probe". Each one shows the situation, what she picked, the strongest answer and the question to ask her.</li>
    <li><strong>Profile</strong>, the chart: Social is her furthest-right dot. The green bands are the target for this seat.</li>
    <li><strong>The rest</strong>: detail check, culture, what she'd rather do, then the AI readout with strengths, risks, how to manage her and interview questions.</li>
  </ol>
  <iframe class="ex" src="/profiles.html?example=creator" title="Example Creator Manager result" loading="lazy"></iframe>
  <p class="fine">A real result has two more boxes: notes, and whether it was posted to your other tools (Manatal and ClickUp, if you connect them). To see all four made-up candidates in a list, open the <a href="/profiles.html?example=list">demo list</a>.</p>
</section>
`;
