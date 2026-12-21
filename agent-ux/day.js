/* One simulated studio day, shared by the world, the board and the inbox.
   Deterministic: the same seed and the same decisions always give the same day,
   so any view can replay it and any option can be forecast before you pick it. */
window.Day = (function () {
  'use strict';
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var SEED = 20270114, START = 450, LEN = 720, BUDGET = 3;
  function randInt(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function fmt(t) { var m = START + Math.floor(t), h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + (h >= 12 ? 'pm' : 'am'); }

  var AREAS = { events: 'Events', fellowship: 'Fellowship', lab: 'Lab', content: 'Content' };

  var AGENTS = [
    { id: 'scout', name: 'Scout', role: 'Venues and contracts', tools: ['gmail.read  Foundry events thread, 2 new', 'sheets.update  quote table, row 3', 'calendar.check  March 12 holds', 'web.fetch  Pier Loft pricing page', 'docs.edit  contract v3 redlines'] },
    { id: 'herald', name: 'Herald', role: 'Invites and spotlights', tools: ['docs.edit  invite draft, header block', 'luma.read  RSVP settings', 'substack.draft  save revision', 'sheets.read  demo list', 'docs.comment  reply to suggestion'] },
    { id: 'ledger', name: 'Ledger', role: 'Sponsors and budget', tools: ['sheets.read  attendance, last 6 events', 'slides.edit  slide 4 chart', 'gmail.send  logo request follow up', 'drive.list  Sponsors folder', 'sheets.update  budget line 14'] },
    { id: 'clerk', name: 'Clerk', role: 'Scheduling', tools: ['calendar.find  free slots, 3 mentors', 'sheets.update  demo signup, column F', 'gmail.send  slot confirmation', 'calendar.update  office hours series', 'forms.read  AV responses'] },
    { id: 'mentor', name: 'Mentor', role: 'Fellowship admissions', tools: ['sheets.read  next application', 'docs.read  research statement', 'sheets.update  score, column G', 'github.read  applicant repo', 'gmail.draft  decision email'] },
    { id: 'archivist', name: 'Archivist', role: 'Recordings and photos', tools: ['meet.export  Session 6 recording', 'youtube.upload  next chunk', 'notion.create  session page', 'photos.tag  sponsor table', 'photos.cull  batch of 40'] },
    { id: 'pipette', name: 'Pipette', role: 'Opentrons Flex', tools: ['flex.camera  deck snapshot, slot C2', 'flex.simulate  protocol v7', 'supplier.check  200 uL filter tips', 'calendar.hold  Flex, Thursday 10am', 'sheets.update  tip forecast'] },
    { id: 'servo', name: 'Servo', role: 'SO-101 arms', tools: ['arm.sweep  shoulder lift, 0 to 90', 'arm.read  leader arm port', 'arm.calibrate  joint 2 offset', 'camera.record  teleop take 2', 'log.write  calibration notes'] },
    { id: 'sentinel', name: 'Sentinel', role: 'Lab safety', tools: ['camera.read  bench, waste bin level', 'camera.read  ethanol shelf', 'gmail.read  facilities thread', 'docs.update  safety log, December'] },
    { id: 'editor', name: 'Editor', role: 'Newsletter and posts', tools: ['docs.edit  recap, paragraph 4', 'transcript.search  quotes on lab automation', 'links.check  14 links, 0 broken', 'substack.draft  save revision', 'docs.comment  name spelling check'] }
  ];
  var AG = {}; AGENTS.forEach(function (a) { AG[a.id] = a; });
  var DEFAULT_AUTONOMY = { scout: 'report', herald: 'report', ledger: 'report', clerk: 'report', mentor: 'report', archivist: 'report', pipette: 'report', servo: 'report', sentinel: 'silent', editor: 'report' };

  function S_(n, r, d, extra) {
    var o = { n: n, r: r, d: d, w: '' };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  var THREADS = [
    { id: 'e1', code: 'E1', title: 'Venue contract, March meetup', area: 'events', agent: 'scout', deps: [], stages: [
      S_('Compare quotes from the Foundry and Pier Loft', 'Quote table, row 3: Foundry AV fees', [60, 70]),
      S_('Get Foundry to confirm 120 cap and in-house AV', 'Email from Foundry events team, Tuesday', [100, 110], { w: 'Foundry events team' }),
      S_("Decide on Foundry's revised quote", 'Revised quote PDF, page 2', [40, 50], { ask: 'venue' }),
      S_('Get countersignature on the contract', 'DocuSign envelope, sent today', [60, 80], { w: 'Foundry ops' }),
      S_('File contract and share load-in times', 'Venue folder, March 12', [20, 30], { soft: true })
    ] },
    { id: 'e2', code: 'E2', title: 'Invite draft, March meetup', area: 'events', agent: 'herald', deps: ['e1'], stages: [
      S_('Fill venue, date and RSVP link', 'Invite draft v2, header block', [30, 40]),
      S_('Pull 6 demo blurbs from the run of show', 'Run of show tab, demo list', [40, 50], { soft: true }),
      S_('Schedule Luma page and Substack draft', 'Luma event settings', [30, 40])
    ] },
    { id: 'e3', code: 'E3', title: 'Sponsor deck refresh', area: 'events', agent: 'ledger', deps: [], stages: [
      S_('Update attendance numbers from the last 6 events', 'Slide 4, attendance chart', [40, 60]),
      S_('Collect logo files from two new sponsors', 'Logo request thread', [120, 160], { w: 'Sponsor marketing teams' }),
      S_('Rebuild the sponsor tier slide', 'Slide 9, tier table', [40, 50], { soft: true }),
      S_('Export PDF and share the link', 'Drive, Sponsors folder', [20, 30])
    ] },
    { id: 'e4', code: 'E4', title: 'Demo slots and run of show', area: 'events', agent: 'clerk', deps: [], stages: [
      S_('Confirm 6 demo teams and time slots', 'Demo signup sheet, column F', [90, 120], { w: '3 teams to reply' }),
      S_('Draft run of show with changeovers', 'Run of show, 7:10pm block', [40, 60], { soft: true }),
      S_('Send slot confirmations', 'Email template, demo slots', [20, 30]),
      S_('Collect AV needs from each team', 'AV form responses', [150, 200], { w: 'Demo teams' }),
      S_('Merge AV list into the venue brief', 'Venue brief, AV section', [30, 40])
    ] },
    { id: 'f1', code: 'F1', title: 'Cohort 4 shortlist', area: 'fellowship', agent: 'mentor', deps: [], stages: [
      S_('Score the remaining 14 applications', 'Application 22 of 36', [150, 170]),
      S_('Collect second reviewer scores', 'Reviewer sheet, column H', [150, 170], { w: 'Reviewer: Dana' }),
      S_('Decide the last cohort slot', 'Shortlist, rows 11 and 12', [30, 40], { ask: 'shortlist' }),
      S_('Send waitlist notes', 'Waitlist drafts', [30, 40], { soft: true })
    ] },
    { id: 'f2', code: 'F2', title: 'Welcome kit and onboarding calendar', area: 'fellowship', agent: 'clerk', deps: ['f1'], stages: [
      S_('Build onboarding calendar for the new fellows', 'Calendar draft, week 1', [50, 60]),
      S_('Get fellows to pick office hours', 'Office hours poll', [120, 160], { w: 'Admitted fellows' }),
      S_('Ship the welcome kit email', 'Kit email, link check', [20, 30], { soft: true })
    ] },
    { id: 'f3', code: 'F3', title: 'Session 6 recording upload', area: 'fellowship', agent: 'archivist', deps: [], stages: [
      S_('Download Meet recording and chat', 'Meet recordings, Session 6', [30, 40]),
      S_('Upload to YouTube as unlisted', 'Upload at 62 percent', [60, 80], { w: 'YouTube processing' }),
      S_('Create Notion session page with transcript', 'Session page template', [30, 40], { soft: true }),
      S_('Post the link in the fellowship channel', 'Channel draft', [10, 20])
    ] },
    { id: 'f4', code: 'F4', title: 'Mentor office hours rebooking', area: 'fellowship', agent: 'clerk', deps: [], stages: [
      S_('Find new slots for 3 mentors after the time change', 'Mentor availability sheet', [30, 40]),
      S_('Get mentors to confirm new slots', 'Calendar holds', [180, 240], { w: 'Mentors: Priya, Sam, Lee' }),
      S_('Update fellow calendar invites', 'Calendar series, office hours', [20, 30])
    ] },
    { id: 'l1', code: 'L1', title: 'Tip rack restock', area: 'lab', agent: 'pipette', deps: [], stages: [
      S_('Count tip racks on deck and shelf', 'Deck camera snapshot, slot C2', [30, 40]),
      S_('Check supplier stock for 200 uL filter tips', 'Supplier cart', [150, 170], { w: 'Supplier portal sync' }),
      S_('Build this week\'s tip forecast from planned runs', 'Forecast sheet', [260, 280], { w: 'Run planner' }),
      S_('Decide how to cover the tip shortfall', 'Forecast: 4 racks short', [30, 40], { ask: 'tips' }),
      S_('Log ETA on the lab calendar', 'Order confirmation', [15, 25])
    ] },
    { id: 'l2', code: 'L2', title: 'Thursday plate run, serial dilution', area: 'lab', agent: 'pipette', deps: ['l1'], stages: [
      S_('Simulate the serial dilution protocol', 'Protocol v7, step 14', [30, 40]),
      S_('Reserve the Flex for Thursday 10am', 'Lab calendar', [10, 20], { soft: true }),
      S_('Get the plate map approved', 'Plate map, row D', [60, 90], { w: 'Fellow: Maya' })
    ] },
    { id: 'l3', code: 'L3', title: 'SO-101 shoulder recalibration', area: 'lab', agent: 'servo', deps: [], stages: [
      S_('Run a joint sweep on the follower arm', 'Sweep log, shoulder lift', [30, 40]),
      S_('Unplug the leader arm and plug it back in firmly', 'Port check, leader arm', [90, 120], { w: 'Anyone in the lab' }),
      S_('Recalibrate shoulder and elbow offsets', 'Calibration file, joint 2', [40, 50], { soft: true }),
      S_('Record a teleop test clip', 'Teleop test, take 2', [20, 30])
    ] },
    { id: 'l4', code: 'L4', title: 'Lab safety checklist, December', area: 'lab', agent: 'sentinel', deps: [], stages: [
      S_('Check waste bin and ethanol levels from camera', 'Bench camera, 8am frame', [20, 30]),
      S_('Get a photo of the fire extinguisher tag', 'Facilities thread', [200, 260], { w: 'Building manager' }),
      S_('File the monthly checklist', 'Safety log, December', [10, 20], { soft: true })
    ] },
    { id: 'c1', code: 'C1', title: 'Newsletter, January issue', area: 'content', agent: 'editor', deps: ['e2'], stages: [
      S_('Insert the meetup invite block', 'Section 2, events', [20, 30]),
      S_('Final read for links and names', 'Draft, from the top', [40, 50], { soft: true }),
      S_('Queue send for Thursday 9am', 'Substack scheduler', [20, 30])
    ] },
    { id: 'c2', code: 'C2', title: 'Session 6 recap post', area: 'content', agent: 'editor', deps: ['f3'], stages: [
      S_('Outline recap from transcript highlights', 'Transcript, minute 34', [50, 70]),
      S_('Draft 600 words with 3 quotes', 'Recap draft, paragraph 4', [80, 100]),
      S_('Check quotes with speakers', 'Quote check email', [100, 140], { w: 'Two speakers' }),
      S_('Publish the recap', 'Substack draft', [20, 30], { soft: true })
    ] },
    { id: 'c3', code: 'C3', title: 'Demo night photo selects', area: 'content', agent: 'archivist', deps: [], stages: [
      S_('Cull 640 photos to 80', 'Photo 312 of 640', [100, 130]),
      S_('Tag people and sponsors', 'Select 41, sponsor table', [60, 80], { soft: true }),
      S_("Get the photographer's edited set", 'Shared album', [120, 180], { w: 'Photographer' }),
      S_('Share the album link with sponsors', 'Sponsor email draft', [20, 30])
    ] },
    { id: 'c4', code: 'C4', title: 'Fellow spotlight, Maya interview', area: 'content', agent: 'herald', deps: [], stages: [
      S_('Transcribe the interview with Maya', 'Audio, minute 18', [40, 50]),
      S_('Cut to 900 words', 'Draft, second section', [70, 90]),
      S_("Get Maya's edits", 'Shared doc comments', [150, 200], { w: 'Fellow: Maya' }),
      S_('Schedule for the next issue', 'Content calendar, Jan 15', [10, 20], { soft: true })
    ] }
  ];

  var BRIEFS = {
    venue: {
      deadline: 510,
      since: [
        'Foundry confirmed 120 cap and in-house AV.',
        'Price went from $3,600 to $4,200 because March 12 is a peak Thursday.',
        'Pier Loft is still open at $3,900 with a 90 cap. The last 3 meetups averaged 104 people.'
      ],
      options: [
        { label: 'Sign Foundry at $4,200', detail: 'Full 120 cap, same AV crew as November. $600 over the budget line.', then: 'Send signed terms and deposit request to finance' },
        { label: 'Counter Foundry at $3,700 with a 9pm hard stop', detail: 'Their events lead took a similar counter in October. Adds one reply cycle, about an hour.', then: 'Send counter to Foundry, fall back to $4,200 before the hold expires', wait: S_('Hear back on the counter', 'Counter email thread', [50, 70], { w: 'Foundry events lead' }) },
        { label: 'Switch to Pier Loft at $3,900', detail: '90 cap. A waitlist is likely, given the 104 average.', then: 'Release the Foundry hold, sign Pier Loft terms' }
      ],
      rec: 1,
      why: 'Saves $500 and keeps the room that fits your usual crowd. The date hold lasts long enough for one reply.',
      rev: 'Date hold expires at {t}. If you do not answer, Scout takes the recommendation then. A counter can be withdrawn until Foundry replies.',
      talk: [['you', 'What if they say no to the counter?'], ['scout', 'Then I sign at $4,200 before the hold expires. You would not need to look again.'], ['you', 'Fine. Ask for the AV tech to be included too.'], ['scout', 'Updated: counter at $3,700 including the AV tech, fall back to $4,200 signed by 3:30pm.']],
      alt: { label: 'Counter at $3,700 with AV tech included, sign at $4,200 by 3:30pm if they decline', then: 'Send counter with AV tech to Foundry', wait: S_('Hear back on the counter', 'Counter email thread', [50, 70], { w: 'Foundry events lead' }) }
    },
    shortlist: {
      deadline: 420,
      since: [
        'Dana finished second reviews. You both agree on 11 admits.',
        'Slot 12 is a tie: Jun Park (protein design, strong code) and Ana Ruiz (wet lab, strong Flex protocol work).',
        'Budget covers 12 stipends. A 13th costs $2,500 from the reserve.'
      ],
      options: [
        { label: 'Admit Ana Ruiz', detail: 'The cohort needs wet lab depth: only 2 of 11 admits run experiments.', then: 'Send decisions to 12 admits, Jun to top of the waitlist' },
        { label: 'Admit both, use $2,500 from reserve', detail: '13 fellows. Reserve drops to $5,000.', then: 'Send decisions to 13 admits' },
        { label: 'Interview both on Friday', detail: 'Delays all 12 decision emails by 3 days.', then: 'Book Friday interviews, hold all decision emails', wait: S_('Hold for Friday interviews', 'Interview invites', [400, 400], { w: 'Jun and Ana, Friday' }) }
      ],
      rec: 0,
      why: 'Fills the gap this cohort actually has. Jun gets the top waitlist spot and a direct invite to Cohort 5.',
      rev: 'Decision emails go out at {t}. Until then nothing has been sent to any applicant.',
      talk: [['you', 'Is Jun likely to take a waitlist spot?'], ['mentor', 'He listed two other offers in his application. Waitlist odds are low, so the Cohort 5 invite matters.'], ['you', 'Admit Ana and offer Jun a paid project sprint in February.'], ['mentor', 'Got it. Ana admitted. A February sprint offer for Jun is drafted for you to send.']],
      alt: { label: 'Admit Ana, offer Jun a paid February sprint', then: "Send decisions to 12 admits, draft Jun's sprint offer for you" }
    },
    tips: {
      deadline: 570,
      since: [
        'Forecast for this week: 9 racks of 200 uL filter tips. On hand: 5.',
        "Thursday's serial dilution needs 6 racks by itself.",
        'Supplier has stock. Standard shipping arrives Friday, rush arrives Wednesday.'
      ],
      options: [
        { label: 'Rush order 6 racks for $310', detail: 'Arrives Wednesday. $85 more than standard.', then: 'Place rush order, log Wednesday ETA' },
        { label: 'Standard order, non-filter tips for buffer steps', detail: 'Saves 2 racks. Maya said filter tips matter only for samples.', then: 'Place standard order, update protocol v8 for buffer tips' },
        { label: 'Move the Thursday run to Monday', detail: 'Maya loses 4 days on her timeline.', then: 'Move the Flex booking to Monday, tell Maya' }
      ],
      rec: 0,
      why: "Cheapest option that keeps Maya's run on Thursday. The rush fee is less than one hour of her time.",
      rev: 'Cart is held until {t}. Orders can be canceled before they ship.',
      talk: [['you', 'Can we do both, standard order plus the buffer tip swap?'], ['pipette', 'Yes. That covers Thursday with 1 rack spare and saves $85. I need Maya to OK the swap.'], ['you', 'Do that and ask Maya.'], ['pipette', 'Standard order goes in now, swap pending Maya. If she says no by 9am tomorrow I switch to rush.']],
      alt: { label: 'Standard order plus buffer tip swap, if Maya agrees', then: 'Place standard order, ask Maya to OK the buffer swap', wait: S_('Get Maya to OK the buffer tip swap', 'Lab channel message', [40, 60], { w: 'Fellow: Maya' }) }
    }
  };


  /* Intents you can hand to the whole fleet. Each fans out into threads. */
  var INTENTS = [
    { id: 'demo', label: 'Get demo day ready', threads: [
      { id: 'x1', code: 'E5', title: 'Demo day floor plan', area: 'events', agent: 'clerk', stages: [S_('Lay out 9 demo tables', 'Floor plan v1', [40, 60]), S_('Check power with the venue', 'Venue thread', [60, 90], { w: 'Venue tech' })] },
      { id: 'x2', code: 'L5', title: 'Arm demo rehearsal', area: 'lab', agent: 'servo', stages: [S_('Run 20 clean pours', 'Pour 1 of 20', [80, 110]), S_('Film the best take', 'Bench camera', [20, 30])] },
      { id: 'x3', code: 'C5', title: 'Demo day teaser clip', area: 'content', agent: 'editor', stages: [S_('Cut a 15 second clip', 'Timeline, 0:00', [50, 70])] } ] },
    { id: 'sponsor', label: 'Thank every sponsor', threads: [
      { id: 'y1', code: 'E6', title: 'Sponsor thank-you notes', area: 'events', agent: 'ledger', stages: [S_('Draft 8 personal notes', 'Note 1 of 8', [50, 70])] },
      { id: 'y2', code: 'C6', title: 'Sponsor photo pack', area: 'content', agent: 'archivist', stages: [S_('Pick 5 photos per sponsor', 'Album, page 2', [60, 80])] } ] },
    { id: 'fellows', label: 'Check in on every fellow', threads: [
      { id: 'z1', code: 'F5', title: 'Fellow check-ins', area: 'fellowship', agent: 'mentor', stages: [S_('Read this week\u2019s 11 updates', 'Update 1 of 11', [40, 50]), S_('Send 11 short replies', 'Reply drafts', [30, 40])] },
      { id: 'z2', code: 'L6', title: 'Fellow bench time', area: 'lab', agent: 'pipette', stages: [S_('Fit 4 requests into the week', 'Bench calendar', [40, 60])] } ] }
  ];

  function routine(th, st) {
    return { deadline: 720, since: [AG[th.agent].name + ' is set to Ask, so this routine step came to you.'],
      options: [{ label: 'Go ahead', detail: st.n, then: st.n }, { label: 'Skip this step', detail: 'Move straight to the next one.', then: 'Skip', skip: true }],
      rec: 0, why: 'Nothing unusual here. Raise ' + AG[th.agent].name + '\u2019s autonomy to stop seeing these.', rev: 'Can be undone any time today.', talk: [], routine: true };
  }

  /* events: {t, k:'pick', id, si, opt} | {t, k:'dial', agent, v} | {t, k:'intent', id} */
  function create(events) {
    var s = { t: 0, events: (events || []).slice(), threads: [], by: {}, autonomy: {}, asks: 0, changed: 0, log: [], actions: 41 };
    for (var k in DEFAULT_AUTONOMY) s.autonomy[k] = DEFAULT_AUTONOMY[k];
    var rD = rng(SEED), rA = rng(SEED + 1), ei = 0;
    s.events.sort(function (a, b) { return a.t - b.t; });
    function add(d, born) {
      var th = { id: d.id, code: d.code, title: d.title, area: d.area, agent: d.agent, deps: (d.deps || []).slice(), born: born, si: 0, el: 0, hist: [], asks: [], closedAt: null, acts: 0,
        stages: d.stages.map(function (x) { var c = {}; for (var k in x) c[k] = x[k]; c.dur = randInt(rD, x.d[0], x.d[1]); return c; }) };
      s.threads.push(th); s.by[th.id] = th; status(th);
    }
    function status(th) {
      if (th.closedAt != null) return th.status = 'closed';
      var bl = th.deps.filter(function (d) { return s.by[d].closedAt == null; });
      th.blockedBy = bl[0] || null;
      if (bl.length) return th.status = 'waiting';
      var st = th.stages[th.si];
      if (st.brief && !st.done) return th.status = 'needs';
      return th.status = st.w ? 'waiting' : 'moving';
    }
    function begin(th) {
      var st = th.stages[th.si]; if (th.blockedBy || st.start != null) return;
      st.start = s.t;
      if (st.ask || (st.soft && s.autonomy[th.agent] === 'ask')) {
        st.brief = st.ask ? BRIEFS[st.ask] : routine(th, st); st.askedAt = s.t; s.asks++;
        s.log.push({ t: s.t, k: 'ask', th: th, st: st });
      }
    }
    function finish(th) {
      var st = th.stages[th.si]; st.end = s.t; th.si++; th.el = 0;
      if (s.autonomy[th.agent] !== 'silent') s.log.push({ t: s.t, k: 'done', th: th, text: st.n });
      if (th.si >= th.stages.length) { th.si = th.stages.length - 1; th.closedAt = s.t; s.log.push({ t: s.t, k: 'closed', th: th }); }
    }
    function pick(th, i, how) {
      var st = th.stages[th.si]; if (!st || !st.brief || st.done) return false;
      var o = i === 'alt' ? st.brief.alt : st.brief.options[i]; if (!o) return false;
      st.done = true; st.choice = o; st.how = how; if (how !== 'default' && i !== st.brief.rec) s.changed++;
      s.log.push({ t: s.t, k: 'pick', th: th, o: o, how: how });
      if (o.wait) { var w = {}; for (var k in o.wait) w[k] = o.wait[k]; w.dur = Math.round((w.d[0] + w.d[1]) / 2); th.stages.splice(th.si + 1, 0, w); }
      if (o.skip || !st.brief.routine) finish(th); else st.brief = null;
      status(th); return true;
    }
    function apply(e) {
      if (e.k === 'pick') { var th = s.by[e.id]; if (th && th.si === e.si) pick(th, e.opt, 'you'); }
      else if (e.k === 'dial') s.autonomy[e.agent] = e.v;
      else if (e.k === 'intent') { var it = INTENTS.filter(function (x) { return x.id === e.id; })[0]; if (it && !s.by[it.threads[0].id]) it.threads.forEach(function (d) { add(d, s.t); }); }
    }
    function flush() { var n = ei; while (ei < s.events.length && s.events[ei].t <= s.t) apply(s.events[ei++]); if (ei > n) s.threads.forEach(status); }
    function step() {
      flush(); s.t++;
      s.threads.forEach(function (th) {
        if (th.closedAt != null) return;
        status(th); if (th.blockedBy) return;
        begin(th); status(th);
        var st = th.stages[th.si];
        if (th.status === 'needs') { if (s.t >= st.brief.deadline) pick(th, st.brief.rec, 'default'); return; }
        th.el++;
        if (th.status === 'moving' && rA() < .16) { th.acts++; s.actions++; }
        if (th.el >= st.dur) finish(th);
        status(th);
      });
    }
    THREADS.forEach(function (d) { add(d, 0); });
    s.to = function (t) { t = Math.min(LEN, t); while (s.t < t) step(); flush(); return s; };
    s.act = function (e) { e.t = s.t; s.events.splice(ei, 0, e); ei++; apply(e); s.threads.forEach(status); };
    s.needs = function () { return s.threads.filter(function (x) { return x.status === 'needs'; }).sort(function (a, b) { return a.stages[a.si].brief.deadline - b.stages[b.si].brief.deadline; }); };
    s.progress = function (th) { if (th.closedAt != null) return 1; var f = th.el / Math.max(1, th.stages[th.si].dur); return (th.si + Math.min(1, f)) / th.stages.length; };
    return s;
  }
  /* What the rest of the day looks like if you do this */
  function forecast(day, extra) {
    var ev = day.events.slice(); if (extra) ev.push(Object.assign({ t: day.t }, extra));
    return create(ev).to(LEN);
  }

  /* carry the day between views */
  var KEY = 'studio-day-1';
  function save(day) { try { sessionStorage.setItem(KEY, JSON.stringify({ t: day.t, events: day.events })); } catch (e) {} }
  function load(t0) {
    var q = new URLSearchParams(location.search), d = null;
    if (q.has('t')) return create([]).to(+q.get('t'));
    try { d = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
    return d && d.t < LEN ? create(d.events).to(d.t) : create([]).to(t0);
  }
  function reset() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  return { rng: rng, fmt: fmt, LEN: LEN, BUDGET: BUDGET, AREAS: AREAS, AGENTS: AGENTS, AG: AG, BRIEFS: BRIEFS, INTENTS: INTENTS, create: create, forecast: forecast, save: save, load: load, reset: reset };
})();
