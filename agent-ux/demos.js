/* Three small working demos for the memo. Each one lets you do the thing the section is about. */
(function () {
'use strict';
var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
function mount(id, make) { var el = document.getElementById(id); if (el) make(el); }
/* move cards smoothly from where they were to where they are */
function flip(el, change) {
  var was = {}; el.querySelectorAll('[data-id]').forEach(function (n) { was[n.dataset.id] = n.getBoundingClientRect().top - el.getBoundingClientRect().top; });
  var had = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.f : null;
  change();
  if (had) { var f = el.querySelector('[data-f="' + had + '"]') || el.querySelector('[data-main]'); if (f) f.focus({ preventScroll: true }); }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.querySelectorAll('[data-id]').forEach(function (n) { var o = was[n.dataset.id], d = o == null ? null : o - (n.getBoundingClientRect().top - el.getBoundingClientRect().top);
    if (d == null) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); else if (Math.abs(d) > 1) n.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' }); });
}
function seg(opts, on, name) { return '<div class="dseg" role="group" aria-label="' + name + '">' + opts.map(function (o, i) { return '<button data-seg="' + i + '" data-f="seg' + i + '" aria-pressed="' + (i === on) + '">' + o + '</button>'; }).join('') + '</div>'; }

/* 1. Answer nine questions in two orders and watch what it costs */
mount('demo-sort', function (el) {
  var Q = [['l', 'Order more pipette tips?', 'Order', 'Wait'], ['m', 'Is $4,200 too much for the venue?', 'Haggle', 'Pay it'], ['n', 'Send the newsletter Tuesday?', 'Tuesday', 'Friday'], ['l', 'Start the plate run tonight?', 'Start', 'Tomorrow'], ['m', 'Pizza for 180 people?', 'Order', 'Fewer'], ['n', 'Which photo goes on top?', 'The robot', 'The crowd'], ['m', 'Move the sound check to 4pm?', 'Move it', 'Keep 3pm'], ['l', 'Who gets the run results?', 'Mira', 'Everyone'], ['n', 'Fix the old event links?', 'Fix', 'Leave']];
  var P = { m: 'Meetup', l: 'Lab', n: 'Newsletter' }, by = 0, done = [], best = [null, null];
  function order() { var a = Q.map(function (_, i) { return i; }); return by ? a.sort(function (x, y) { return 'mln'.indexOf(Q[x][0]) - 'mln'.indexOf(Q[y][0]) || x - y; }) : a; }
  function cost() { var c = 0; done.forEach(function (d, i) { if (i && Q[d][0] !== Q[done[i - 1]][0]) c++; }); return { c: c, m: done.length * 1.5 + c * 4 }; }
  function draw() { var o = order(), next = o[done.length], c = cost(), end = done.length === 9; if (end) best[by] = c.m;
    var prev = done.length ? Q[done[done.length - 1]][0] : null, sw = !end && prev && prev !== Q[next][0];
    el.innerHTML = '<div class="dtop">' + seg(['By urgency', 'By project'], by, 'Order') + '<div class="dnum" aria-live="polite"><b>' + String(c.m).replace(/\.0$/, '') + '</b> min<span>' + c.c + (c.c === 1 ? ' project change' : ' project changes') + '</span></div></div><div class="dlist">' +
      o.map(function (i, n) { var q = Q[i], now = i === next, past = n < done.length, gap = by && n && q[0] !== Q[o[n - 1]][0]; return '<div class="drow p-' + q[0] + (now ? ' now' : '') + (past ? ' past' : '') + (gap ? ' gap' : '') + '" data-id="' + i + '"><i class="dk"></i><span class="dq">' + esc(q[1]) + '</span>' + (now ? '<span class="dact"><button data-go="1" data-main data-f="go">' + q[2] + '</button><button data-go="1" class="alt" data-f="alt">' + q[3] + '</button></span>' : '<span class="dp">' + (past ? 'Done' : P[q[0]]) + '</span>') + '</div>'; }).join('') + '</div><p class="dsay" aria-live="polite">' +
      (end ? (best[0] != null && best[1] != null ? '<b>' + best[0] + ' minutes by urgency, ' + best[1] + ' by project.</b> Same nine answers.' : '<b>All nine answered in ' + c.m + ' minutes.</b> Now try ' + (by ? 'by urgency.' : 'by project.')) + ' <button class="dlink" data-again data-f="again" data-main>Start over</button>' : sw ? 'You were in ' + P[prev] + '. Getting into ' + P[Q[next][0]] + ' costs 4 minutes.' : done.length ? 'Still in ' + P[prev] + '. No restart.' : 'Answer all nine. Each answer takes a minute and a half.') + '</p>';
  }
  el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.seg != null) flip(el, function () { by = +b.dataset.seg; done = []; draw(); }); else if (b.dataset.go) flip(el, function () { done.push(order()[done.length]); draw(); }); else if ('again' in b.dataset) flip(el, function () { done = []; draw(); }); });
  draw();
});

/* 2. Let agents take anything that can be undone */
mount('demo-maybe', function (el) {
  var I = [['Moved the sound check to 4pm', 1], ['Sign the $4,200 venue contract?', 0, 'Sign', 'Counter at $3,700'], ['Renamed 41 receipts', 1], ['Drafted the event recap', 1], ['Email 4,812 people the January issue?', 0, 'Send', 'Hold'], ['Booked the shared centrifuge for Tuesday', 1], ['Fixed 6 broken links', 1], ['Put two sponsor logos on the slides', 1], ['Start the run with the last bottle of buffer?', 0, 'Start', 'Wait for more'], ['Made a channel for the lab group', 1], ['Summarized 11 feedback forms', 1], ['Held a room for Friday', 1]];
  var on = false, back = {}, ans = {}, openH = false;
  function draw() { var need = [], han = []; I.forEach(function (x, i) { if (ans[i] != null) return; if (on && x[1] && !back[i]) han.push(i); else need.push(i); });
    el.innerHTML = '<div class="dtop"><button class="dswitch" role="switch" aria-checked="' + on + '" data-sw data-f="sw"><i></i>Agents do anything that can be undone</button><div class="dnum" aria-live="polite"><b>' + need.length + '</b><span>need you</span></div></div><div class="dlist">' +
      need.map(function (i) { var x = I[i], real = !x[1]; return '<div class="drow' + (on && real ? ' big' : '') + (back[i] ? ' back' : '') + '" data-id="' + i + '"><i class="dk ' + (on && real ? 'on' : '') + '"></i><span class="dq">' + esc(x[0]) + '</span><span class="dact">' + (on && real ? '<button data-a="' + i + '" data-main data-f="a' + i + '">' + x[2] + '</button><button class="alt" data-a="' + i + '" data-f="b' + i + '">' + x[3] + '</button>' : '<button class="alt" data-a="' + i + '" data-f="a' + i + '">' + (real ? 'Review' : 'OK') + '</button>') + '</span></div>'; }).join('') +
      (need.length ? '' : '<div class="dclear" data-id="clear"><b>Nothing needs you.</b> The agents are still working.</div>') + '</div>' +
      (on ? '<div class="dhand"><button data-open aria-expanded="' + openH + '" data-f="open">' + han.length + ' handled <span>' + (openH ? 'Hide' : 'See what they did') + '</span></button>' + (openH ? '<ul>' + han.map(function (i) { return '<li>' + esc(I[i][0]) + '<button class="dlink" data-undo="' + i + '" data-f="u' + i + '">Undo</button></li>'; }).join('') + '</ul>' : '') + '</div>' : '') +
      '<p class="dsay" aria-live="polite">' + (!on ? 'Twelve messages, and they all look the same. Flip the switch.' : !need.length ? 'Three real questions. Nine you can check whenever you like. <button class="dlink" data-again data-f="again" data-main>Start over</button>' : Object.keys(back).some(function (i) { return ans[i] == null; }) ? 'Undone, and it comes back to you. That is why undo is the test.' : 'What is left is what nobody can take back.') + '</p>'; }
  el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = b.dataset; flip(el, function () { if ('sw' in d) { on = !on; back = {}; if (!on) openH = false; } else if ('open' in d) openH = !openH; else if (d.undo) back[d.undo] = 1; else if (d.a) ans[d.a] = 1; else if ('again' in d) { on = false; back = {}; ans = {}; openH = false; } draw(); }); });
  draw();
});

/* 3. One answer before lunch. Which one? */
mount('demo-behind', function (el) {
  var Q = [['Which font for the badges?', []], ['Which mug color?', []], ['Which venue for March?', [['Meetup invite', '2:56pm'], ['January newsletter', '4:43pm']]], ['Which photo for the recap?', [['Session recap', '3:04pm']]]];
  var pick = null, show = false;
  function draw() { var see = show || pick != null;
    el.innerHTML = '<div class="dtop"><div class="dhead">' + (pick == null ? 'You have time for one answer before lunch.' : Q[pick][1].length ? 'You moved ' + (Q[pick][1].length + 1) + ' things with one answer.' : 'You moved one thing.') + '</div>' + '<button class="dswitch" role="switch" aria-checked="' + see + '" data-sw data-f="sw"' + (pick != null ? ' disabled' : '') + '><i></i>Show what is waiting</button></div><div class="dcols">' +
      Q.map(function (q, i) { var y = pick === i, dim = pick != null && !y; return '<div class="dcol' + (y ? ' yes' : '') + (dim ? ' dim' : '') + '"><button class="dcard" data-pick="' + i + '" data-f="p' + i + '"' + (pick != null ? ' disabled' : '') + '><b>' + q[0] + '</b><span>' + (y ? 'Answered' : 'Due today') + '</span></button>' + (see ? (q[1].length ? q[1].map(function (w, k) { return '<div class="dwait" style="animation-delay:' + (k * .16 + (y ? .25 : 0)) + 's"><b>' + w[0] + '</b><span>' + (y ? 'Goes out ' + w[1] : pick != null ? 'Still stuck' : 'Waiting') + '</span></div>'; }).join('') : '<p class="dnone">Nothing waiting</p>') : '') + '</div>'; }).join('') + '</div><p class="dsay" aria-live="polite">' +
      (pick == null ? (show ? 'Now it is an easy choice.' : 'Pick one. They all say the same thing: due today.') : pick === 2 ? 'The invite needed an address, and the newsletter needed the invite. ' : 'The invite and the newsletter are still stuck behind the venue. ') + (pick != null ? '<button class="dlink" data-again data-f="again" data-main>Try another</button>' : '') + '</p>'; }
  el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = b.dataset; flip(el, function () { if ('sw' in d) show = !show; else if (d.pick) pick = +d.pick; else if ('again' in d) { pick = null; show = false; } draw(); }); });
  draw();
});
})();

/* load X's official embeds, matching the page's light or dark mode */
(function () {
  if (matchMedia('(prefers-color-scheme: dark)').matches) document.querySelectorAll('.twitter-tweet').forEach(function (t) { t.dataset.theme = 'dark'; });
  var x = document.createElement('script'); x.async = true; x.src = 'https://platform.twitter.com/widgets.js'; document.body.appendChild(x);
})();
