/* SleepBack waitlist page: a six question survey that works out a rough sleep debt, then the sign-up. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var URL_ = 'https://xkkqcqsacgdrfwbwdqsp.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhra3FjcXNhY2dkcmZ3YndkcXNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4OTU0NzQsImV4cCI6MjA4OTQ3MTQ3NH0.gD57n_392PovM1QBVRsstzL4EQM-jvVeTbu_O1f-3l0';
  var APP = 'sleep-debt', GOAL = 300, SHOW_FROM = 50, PEND = 'adris_wl_pending';
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };
  var qs = new URLSearchParams(location.search), host = '';
  try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  var source = (qs.get('src') || qs.get('utm_source') || host || 'direct').slice(0, 60);
  function ref() { var r = qs.get('ref'); if (r) store.set('adris_wl_ref', r); else r = store.get('adris_wl_ref'); return r && /^[a-f0-9]{7}$/.test(r) ? r : null; }
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  function rpc(fn, b) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H, body: JSON.stringify(b) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }

  /* ---------- state ---------- */
  var A = { need: null, work: 6, off: 7.5, steals: [], phone: null, pay: null }, step = 0, who = store.get('sb_who') || 'bear';
  if (!WHO[who]) who = 'bear';
  function hm(h) { var m = Math.round(h * 60); return m <= 0 ? '0h' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60 < 10 ? '0' : '') + m % 60 + 'm' : ''); }
  // five work nights and two days off, against the sleep you say you need; extra sleep on days off counts back
  function debt() { if (!A.need) return 0; return Math.max(0, 5 * (A.need - A.work) + 2 * (A.need - A.off)); }

  /* ---------- balloon ---------- */
  var ride = $('#ride'), mood = '', bagsOn = -1;
  function drawRide(m) {
    var s = balloon(m, [], { bar: 1, who: WHO[who] });
    var b = BAGS.map(function (p, i) { return '<g class="bg off" data-i="' + i + '"><path d="M' + p[0] + ' 270 L' + p[0] + ' ' + (p[1] - 10) + '" ' + st('#7A5636', 2.5) + '/>' + bag(p[0], p[1]) + '</g>'; }).join('');
    ride.innerHTML = '<svg viewBox="0 0 260 350" aria-hidden="true">' + b + s + '</svg>';
  }
  var shownMood = '';
  function setRide(d, final) {
    var m = final || (d <= 0 ? 'awake' : d < 5 ? 'awake' : d < 9 ? 'worried' : 'asleep');
    if (m !== shownMood) { drawRide(m); shownMood = m; void ride.offsetWidth; }
    var n = Math.min(8, Math.ceil(d));
    all('.bg', ride).forEach(function (g) { var i = +g.dataset.i; g.classList.remove('drop'); g.classList.toggle('off', i >= n); });
    var k = Math.min(1, d / 9); ride.style.transform = 'translateY(' + Math.round((k - .5) * (innerWidth < 900 ? 34 : 150)) + 'px)';
    sky(k);
  }
  function sky(k) { $('.sky.night').style.opacity = k > .62 ? 1 : k > .3 ? .35 : 0; $('.sky.mid').style.opacity = k > .16 ? 1 : 0; $('.app').style.setProperty('--fg', k > .62 ? '#FFF8EC' : '#1B2A44'); }
  function celebrate() { all('.bg:not(.off)', ride).forEach(function (g, i) { setTimeout(function () { g.classList.add('drop'); }, 160 * i); });
    setTimeout(function () { drawRide('happy'); shownMood = 'happy'; ride.style.transform = 'translateY(' + (innerWidth < 900 ? -14 : -80) + 'px)'; sky(0); }, 1500); }

  /* ---------- survey ---------- */
  var body = $('#body'), owe = $('.owe'), TOTAL = 6;
  function opts(list, cls, val, multi) { return '<div class="opts ' + cls + '">' + list.map(function (o) { var on = multi ? val.indexOf(o[0]) >= 0 : val === o[0]; return '<button type="button" class="opt" data-v="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function slider(v) { return '<div class="slide"><div class="num" id="sv" aria-live="polite">' + hm(v) + '</div><div class="pick"><button type="button" data-d="-.5" aria-label="Less">&minus;</button><input type="range" id="sr" min="3" max="11" step=".5" value="' + v + '" aria-label="Hours of sleep" /><button type="button" data-d=".5" aria-label="More">+</button></div></div>'; }
  var Q = [
    { h: 'How much sleep do you need to feel good?', b: function () { return opts([[7, '7 hours'], [7.5, '7h 30m'], [8, '8 hours'], [8.5, '8h 30m'], [9, '9 hours'], ['?', 'Not sure']], 'two', A.unsure ? '?' : A.need); }, pick: function (v) { A.unsure = v === '?'; A.need = A.unsure ? 8 : +v; } },
    { h: 'On a work night, how much do you really get?', l: 'Think of this past week. No judgement.', b: function () { return slider(A.work); }, key: 'work' },
    { h: 'And on your days off?', l: 'Sleeping in pays some of it back.', b: function () { return slider(A.off); }, key: 'off' },
    { h: 'What steals your sleep?', l: 'Pick as many as you like.', multi: true, b: function () { return opts([['late work', 'Late work'], ['phone', 'My phone'], ['early starts', 'Early starts'], ['kids', 'Kids'], ['shifts', 'Shift work'], ['busy mind', 'A busy mind']], 'two', A.steals, true); } },
    { h: 'Which phone do you use?', b: function () { return opts([['ios', 'iPhone'], ['android', 'Android'], ['both', 'Both']], '', A.phone); }, pick: function (v) { A.phone = v; } },
    { h: 'If the app really clears your sleep debt, would you pay for it?', l: 'An honest answer helps us most.', b: function () { return opts([['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']], '', A.pay); }, pick: function (v) { A.pay = v; } }
  ];
  function live() { var d = debt(); $('#oweN').textContent = hm(d); setRide(d); }
  function focusHead() { var h = $('h1,h2', body); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; } }
  function toSheet() { var r = $('.sheet').getBoundingClientRect(); if (r.top < 0 || (innerWidth < 900 && r.bottom > innerHeight + 40)) scrollTo({ top: Math.max(0, scrollY + r.bottom - innerHeight), behavior: 'smooth' }); }
  function show(n, quiet) {
    step = n; $('.app').classList.toggle('intro', n === 0); owe.classList.toggle('on', n >= 2 && n <= TOTAL);
    if (n === 0) return intro();
    if (n > TOTAL) return result();
    var q = Q[n - 1], needNext = q.key || q.multi;
    body.innerHTML = '<div class="step"><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="' + n + '" aria-label="Question ' + n + ' of 6"><i style="width:' + (n / TOTAL * 100) + '%"></i></div><h2>' + q.h + '</h2>' + (q.l ? '<p class="lead">' + q.l + '</p>' : '') + q.b()
      + '<div class="row"><button type="button" class="cta back" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M13.500 4.500 L7 11 L13.500 17.500" ' + st('currentColor', 3) + '/></svg></button>' + (needNext ? '<button type="button" class="cta" id="next">Next</button>' : '') + '</div></div>';
    $('.back', body).onclick = function () { show(n - 1); };
    if (needNext) $('#next').onclick = function () { show(n + 1); };
    if (q.key) {
      var r = $('#sr'), set = function (v) { v = Math.max(3, Math.min(11, v)); A[q.key] = v; r.value = v; r.style.setProperty('--p', (v - 3) / 8 * 100 + '%'); $('#sv').textContent = hm(v); live(); };
      r.oninput = function () { set(+r.value); }; all('.pick button', body).forEach(function (b) { b.onclick = function () { set(A[q.key] + +b.dataset.d); }; }); set(A[q.key]);
    } else all('.opt', body).forEach(function (b) { b.onclick = function () {
      if (q.multi) { var v = b.dataset.v, i = A.steals.indexOf(v); if (i >= 0) A.steals.splice(i, 1); else A.steals.push(v); b.setAttribute('aria-pressed', i < 0); return; }
      q.pick(b.dataset.v); all('.opt', body).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); setTimeout(function () { show(n + 1); }, 260); }; });
    if (n >= 2) live(); if (!quiet) { focusHead(); toSheet(); }
  }
  function intro() {
    body.innerHTML = '<div class="step"><h1>How much sleep do you owe?</h1><p class="lead">Six quick questions and you get your number. No sign-up needed to see it.</p><div class="row"><button type="button" class="cta" id="go">Find my number</button></div><p class="fine">SleepBack is a sleep debt app we want to build. iPhone first, then Android.</p></div>';
    $('#go').onclick = function () { show(1); }; setRide(2);
  }
  function result() {
    var d = debt(), nights = Math.ceil(d * 60 / 45), done = step === 7 && A.need;
    owe.classList.remove('on'); setRide(done ? d : 2);
    var top = !done ? '<h2>Join the waitlist</h2><p class="lead">You skipped the questions, and that is fine.</p>'
      : d <= 0 ? '<h2>You owe</h2><div class="num big">0h</div><p>Nothing to pay back this week. Enjoy the view.</p>'
      : '<h2>You owe about</h2><div class="num big" id="rn">' + hm(d) + '</div><p>of sleep this week. Paid back 45 minutes at a time, that is <b>' + nights + (nights === 1 ? ' night' : ' nights') + '</b>. SleepBack would plan them around your week.</p>';
    body.innerHTML = '<div class="step">' + top + '<form id="wf" novalidate><label class="f"><span>Email</span><input id="em" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com" /></label>'
      + (done ? '<label class="tick"><input type="checkbox" id="ck" /><span>Also send my sleep hours, to help you build the right app. Optional.</span></label>' : '')
      + '<button class="cta" id="sb" type="submit">Join the waitlist</button><div class="err" id="er" role="alert"></div></form><div class="or">or</div><button type="button" class="cta ghost" id="gg"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.600 20.500H42V20H24v8h11.300C33.700 32.700 29.200 36 24 36c-6.600 0-12-5.400-12-12s5.400-12 12-12c3.100 0 5.800 1.200 7.900 3.100l5.700-5.700C34 6.100 29.300 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.300-.1-2.400-.4-3.500z"/><path fill="#FF3D00" d="M6.300 14.700l6.600 4.800C14.700 15.100 19 12 24 12c3.100 0 5.800 1.200 7.900 3.100l5.700-5.700C34 6.100 29.300 4 24 4 16.300 4 9.700 8.300 6.300 14.700z"/><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200C29.200 35.100 26.700 36 24 36c-5.200 0-9.600-3.300-11.300-8l-6.500 5C9.500 39.600 16.200 44 24 44z"/><path fill="#1976D2" d="M43.600 20.500H42V20H24v8h11.300c-.8 2.200-2.200 4.200-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.300-.1-2.400-.4-3.500z"/></svg>Continue with Google</button>'
      + '<p class="fine"><b>We need ' + GOAL + ' people or more to build and publish SleepBack.</b></p><p class="fine">' + (done ? 'We save your email, phone type, what steals your sleep and your price answer. Your sleep hours stay on this device unless you tick the box. ' : '') + 'We only email about SleepBack, and you can leave any time. <a href="/privacy">Privacy policy</a></p>'
      + (done ? '<p class="fine">A rough guide from your answers: five work nights and two days off. It is not medical advice.</p><p class="fine"><button type="button" class="skip" id="again" style="padding:0;font-size:14px;color:inherit">Change my answers</button></p>' : '<p class="fine"><button type="button" class="skip" id="start" style="font-size:15px;color:inherit">Back to the start</button></p>') + '</div>';
    if (done && d > 0) count($('#rn'), d);
    var ag = $('#again'); if (ag) ag.onclick = function () { show(1); };
    var sr0 = $('#start'); if (sr0) sr0.onclick = function () { show(0); focusHead(); }; $('#wf').onsubmit = submit; $('#gg').onclick = google; focusHead(); toSheet();
  }
  function count(el, to) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; var t0 = null; requestAnimationFrame(function f(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1000); el.textContent = hm(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); }); }

  /* ---------- sign-up ---------- */
  function extra() {
    var n = [], did = !!A.need; if (did) { n.push('survey v1'); if (A.pay) n.push('pay: ' + A.pay); if (A.steals.length) n.push('steals: ' + A.steals.join(', ')); var c = $('#ck'); if (c && c.checked) n.push('needs ' + hm(A.need) + (A.unsure ? ' (not sure)' : '') + ', work nights ' + hm(A.work) + ', days off ' + hm(A.off) + ', owes ' + hm(debt())); }
    return { kind: did ? ('survey: ' + (A.steals[0] || 'done')).slice(0, 60) : 'skipped survey', wants: A.phone || null, note: n.join(' | ').slice(0, 1000) || null };
  }
  function row(email, name, ex, src) { return { app: APP, email: email, name: name || null, source: (src || source).slice(0, 60), kind: ex.kind || null, wants: ex.wants || null, note: ex.note || null, referred_by: ref() }; }
  function post(r) { return fetch(URL_ + '/rest/v1/app_waitlist', { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, H), body: JSON.stringify(r) }).then(function (x) { if (x.status === 409) return 'again'; if (!x.ok) throw new Error(x.status); return 'new'; }); }
  function submit(e) {
    e.preventDefault(); var em = $('#em').value.trim().toLowerCase(), er = $('#er'), b = $('#sb');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { er.textContent = 'That email does not look right. Please check it.'; $('#em').focus(); return; }
    er.textContent = ''; b.disabled = true; b.textContent = 'Joining...';
    post(row(em, null, extra())).then(function (k) { joined(em, k); }).catch(function () { b.disabled = false; b.textContent = 'Join the waitlist'; er.textContent = 'That did not go through. You are not signed up yet. Please check your connection and try again.'; });
  }
  function google() {
    var go = function () { store.set(PEND, JSON.stringify({ apps: [APP], extra: extra(), source: source, at: Date.now() })); $('#gg').disabled = true; sb().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/signin' } }); };
    lib(go, function () { $('#er').textContent = 'Google sign-in could not load. Please use your email instead.'; });
  }
  var client; function sb() { return client || (client = window.supabase.createClient(URL_, KEY)); }
  function lib(ok, bad) { if (window.supabase) return ok(); var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js'; s.onload = ok; s.onerror = bad || function () {}; document.head.appendChild(s); }
  function joined(email, kind) {
    step = 8; owe.classList.remove('on'); $('.app').classList.remove('intro'); celebrate(); goal();
    body.innerHTML = '<div class="step"><h2>' + (kind === 'again' ? 'You are already on the list.' : 'You are in.') + '</h2><p class="lead" id="pl">' + (kind === 'again' ? 'This email joined before, so nothing changed. Your place is safe.' : 'We will email you how the list is going and whether SleepBack gets built.') + '</p><div id="rw"></div></div>'; focusHead(); toSheet();
    rpc('wl_me', { p_app: APP, p_email: email }).then(function (me) {
      myCode = me && me.code || myCode; if (myCode) store.set('adris_sb_me', myCode); var link = location.origin + '/waitlist/' + APP + (myCode ? '?ref=' + myCode : ''), n = me ? me.referrals || 0 : 0, msg = 'How much sleep do you owe? Six questions and you get your number: ';
      function tier(k, x) { return '<li class="' + (n >= k ? 'on' : '') + '"><b>' + (n >= k ? 'Unlocked' : k + (k === 1 ? ' friend' : ' friends')) + '</b><span>' + x + '</span></li>'; }
      $('#rw').innerHTML = (me && me.position ? '<p style="margin-top:14px">You are <b>' + (me.total < SHOW_FROM ? 'one of our first ' + SHOW_FROM + ' people' : 'number ' + me.position + ' of ' + me.total) + '</b>. Each friend who joins with your link moves you up one day.</p>' : '<p style="margin-top:14px">Know someone who is always tired? Send them the question.</p>')
        + '<div class="need"><b>We need ' + GOAL + ' people to build it.</b> Send your card to someone who is always tired.</div><button type="button" class="cta" id="mk">Share my card</button><div class="copy"><input id="lk" readonly aria-label="Your link" value="' + link + '" /><button type="button" id="cp">Copy</button></div><p class="fine" style="margin-top:0">Or send just the link: <a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg + link) + '">WhatsApp</a>, <a href="mailto:?subject=' + encodeURIComponent('How much sleep do you owe?') + '&body=' + encodeURIComponent(msg + link) + '">email</a></p>'
        + (me && me.code ? '<ul class="tiers">' + tier(1, 'Early-access badge and a higher place') + tier(3, 'You vote on the first feature') + tier(5, 'Founding member: first test group') + '</ul>' : '');
      $('#cp').onclick = function () { var i = $('#lk'); i.select(); if (navigator.clipboard) navigator.clipboard.writeText(i.value).catch(function () {}); this.textContent = 'Copied'; };
      $('#mk').onclick = function () { openCard('goal'); };
    });
  }
  // Below SHOW_FROM sign-ups the page says what is needed. From then on it shows the real count.
  function goal() { rpc('wl_stats', { p_app: APP }).then(function (r) { var t = r && r.total || 0, n = $('#gn'), l = $('#gl'), box = $('.goal'), on = t >= SHOW_FROM;
    box.classList.toggle('count', on);
    if (!on) { n.textContent = GOAL + ' people'; l.textContent = 'or more, and SleepBack gets built and published.'; return; }
    n.textContent = t < GOAL ? t + ' of ' + GOAL : t + ' people'; l.textContent = t < GOAL ? 'people have joined. ' + (GOAL - t) + ' to go.' : 'have joined. That is our goal of ' + GOAL + ' reached.';
    $('.goal .t i').style.width = Math.min(100, t / GOAL * 100) + '%'; }); }

  /* ---------- the card people can share ---------- */
  var myCode = store.get('adris_sb_me'), cardMode = 'goal', cardBlob = null, cardRun = 0, dlg = $('#card');
  function cardLink() { return location.origin + '/waitlist/' + APP + '?' + (myCode ? 'ref=' + myCode + '&' : '') + 'src=card'; }
  function cardText() { return (cardMode === 'mine' ? 'I owe ' + hm(debt()) + ' of sleep. What about you? Six quick questions: ' : 'This app only gets built if ' + GOAL + ' people want it. Find out how much sleep you owe: ') + cardLink(); }
  function pic(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function cardArt() {
    var mine = cardMode === 'mine', d = mine ? debt() : 2, deep = mine && d >= 9, c = deep ? ['#5F86B5', '#2F5488', '#142443'] : mine && d >= 5 ? ['#FFD9AE', '#D9B4BE', '#5C83B5'] : ['#FFE7B0', '#FFCF9F', '#F6B79A'], b = [];
    for (var i = 0; i < Math.min(8, Math.ceil(d)); i++) b.push({ i: i, rope: 1 });
    var h = deep ? ['#223B66', '#1B2F55'] : mine && d >= 5 ? ['#4F74A6', '#3F6294'] : ['#EFA585', '#E08E74'];
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1">' + c.map(function (x, k) { return '<stop offset="' + k / 2 + '" stop-color="' + x + '"/>'; }).join('') + '</linearGradient></defs><rect width="1080" height="1350" fill="url(#cs)"/>'
      + puff(-90, 640, 330, .6) + puff(800, 520, 360, .5) + puff(770, 900, 240, .45)
      + '<path d="M0 1080C190 960 350 1120 560 1040S900 950 1080 1050V1350H0Z" fill="' + h[0] + '"/><path d="M0 1150C240 1070 420 1190 640 1130S940 1080 1080 1130V1350H0Z" fill="' + h[1] + '"/>'
      + '<g transform="translate(' + (mine ? '470 520) scale(1.74' : (540 - 130 * 1.86) + ' 505) scale(1.86') + ') rotate(-2 130 90)">' + balloon(mine ? (d >= 9 ? 'asleep' : d >= 5 ? 'worried' : 'awake') : 'happy', b, { bar: b.length ? 1 : 0, who: WHO[who] }) + '</g></svg>';
  }
  function makeCard() {
    var run = ++cardRun, cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 1080; cv.height = 1350; cardBlob = null; busy(true);
    var B = '"Bricolage Grotesque",sans-serif', F = 'Figtree,sans-serif', deep = cardMode === 'mine' && debt() >= 9, ink = deep ? '#FFF8EC' : '#1B2A44';
    var fonts = document.fonts ? Promise.all(['700 100px "Bricolage Grotesque"', '600 40px Figtree', '700 40px Figtree'].map(function (f) { return document.fonts.load(f); })) : Promise.resolve();
    return Promise.all([pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cardArt())), pic('/media/sleepback/icon.svg'), fonts]).then(function (r) {
      if (run !== cardRun) return;
      x.drawImage(r[0], 0, 0, 1080, 1350); x.drawImage(r[1], 70, 64, 76, 76); x.fillStyle = ink; x.textBaseline = 'alphabetic';
      function t(s, px, py, f, sp) { x.font = f; try { x.letterSpacing = (sp || 0) + 'px'; } catch (e) {} x.fillText(s, px, py); }
      t('SleepBack', 164, 118, '700 48px ' + B, -1.5);
      if (cardMode === 'mine') { t('I owe', 68, 268, '700 92px ' + B, -3.5); t(hm(debt()), 62, 436, '700 176px ' + B, -9); t('of sleep. What about you?', 72, 500, '600 44px ' + F); }
      else { t(GOAL + ' people', 62, 290, '700 164px ' + B, -8); t('and this balloon takes off.', 68, 376, '700 70px ' + B, -2.5); t('We only build SleepBack if enough of you want it.', 72, 444, '600 40px ' + F); }
      x.fillStyle = '#FFF8EC'; x.beginPath(); x.moveTo(0, 1236); x.quadraticCurveTo(0, 1190, 46, 1190); x.lineTo(1034, 1190); x.quadraticCurveTo(1080, 1190, 1080, 1236); x.lineTo(1080, 1350); x.lineTo(0, 1350); x.fill();
      x.fillStyle = '#1B2A44'; t('How much sleep do you owe?', 70, 1262, '700 50px ' + B, -1.5); x.fillStyle = '#566279'; t('Six questions: adris.tech/waitlist/sleep-debt', 70, 1312, '600 34px ' + F);
      return new Promise(function (ok) { cv.toBlob(ok, 'image/png'); }).then(function (b) { if (run !== cardRun || !b) return; cardBlob = b; var im = $('#cim'); if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(b); im.alt = cardMode === 'mine' ? 'Card: I owe ' + hm(debt()) + ' of sleep. What about you?' : 'Card: ' + GOAL + ' people and this balloon takes off.'; busy(false); });
    }).catch(function () { if (run === cardRun) { $('#cn').textContent = 'The picture could not be made. You can still copy the link.'; $('#csv').disabled = true; $('#csh').disabled = !navigator.share; } });
  }
  function busy(b) { $('#csh').disabled = $('#csv').disabled = b; }
  function file() { try { return new File([cardBlob], 'SleepBack-card.png', { type: 'image/png' }); } catch (e) { return null; } }
  function save() { if (!cardBlob) return; var a = document.createElement('a'); a.href = URL.createObjectURL(cardBlob); a.download = 'SleepBack-card.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function copyLink(note) { var done = function () { $('#cn').textContent = note; }, bad = function () { $('#cn').textContent = 'Your link: ' + cardLink(); }; if (navigator.clipboard) navigator.clipboard.writeText(cardLink()).then(done, bad); else bad(); }
  function openCard(mode) {
    var can = !!A.need && debt() > 0; cardMode = mode === 'mine' && can ? 'mine' : 'goal'; $('#cn').textContent = ''; $('.ctabs').hidden = !can;
    all('.ctabs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === cardMode); }); $('#cwa').href = 'https://wa.me/?text=' + encodeURIComponent(cardText());
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } makeCard();
  }
  all('[data-card]').forEach(function (b) { b.onclick = function () { openCard('goal'); }; });
  all('.ctabs button').forEach(function (b) { b.onclick = function () { openCard(b.dataset.m); }; });
  function shut() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('#cclose').onclick = shut; dlg.onclick = function (e) { if (e.target === dlg) shut(); };
  $('#csv').onclick = function () { save(); $('#cn').textContent = 'Picture saved. Add your link when you post it.'; };
  $('#ccp').onclick = function () { copyLink('Link copied.'); };
  $('#csh').onclick = function () {
    var f = cardBlob && file(), d = f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f], text: cardText() } : navigator.share ? { text: cardText() } : null;
    if (d) navigator.share(d).catch(function () {}); else { save(); copyLink('Picture saved and link copied. Paste both where you like.'); }
  };

  /* ---------- the rest of the page ---------- */
  $('.puffs').innerHTML = '<svg width="100%" height="100%" aria-hidden="true">' + puff(-30, 120, 130, .35) + puff(innerWidth - 90, 90, 150, .35) + puff(innerWidth * .3, 330, 120, .22) + '</svg>';
  $('#today').innerHTML = '<svg viewBox="-10 -10 410 864" role="img" aria-label="The Today screen: you owe 7h 40m, bed by 22:45">' + phoneToday(3, { debt: 7 + 40 / 60, tap: 99, id: 'td' }) + '</svg>';
  function crew() { $('.crew').innerHTML = [['bear', 'Bear', '#A9C3E3'], ['sheep', 'Sheep', '#F9CFB4'], ['moon', 'Moon', '#7E9BC9'], ['cloud', 'Cloud', '#8FD0C4']].map(function (c) { return '<button type="button" data-w="' + c[0] + '" style="background:' + c[2] + '" aria-pressed="' + (who === c[0]) + '"><svg viewBox="0 -28 260 260" aria-hidden="true">' + WHO[c[0]](who === c[0] ? 'happy' : 'awake') + '</svg>' + c[1] + '</button>'; }).join('');
    all('.crew button').forEach(function (b) { b.onclick = function () { who = b.dataset.w; store.set('sb_who', who); shownMood = ''; if (step === 8) drawRide('happy'); else setRide(step >= 2 && A.need ? debt() : 2); crew(); }; }); }
  crew(); goal();
  // Videos are kept off this website's host. Change this one address to move them.
  var VIDEOS = 'https://astraluxe.github.io/adris-media/sleepback/', SPARE = 'https://cdn.jsdelivr.net/gh/astraluxe/adris-media@main/sleepback/';
  /* ---------- feature clips: play without sound while they are on screen ---------- */
  (function () { var vs = all('.fv video'); if (!vs.length) return;
    vs.forEach(function (v) { var b = v.parentNode.querySelector('.sn'); v.src = VIDEOS + v.getAttribute('data-src');
      v.addEventListener('error', function () { if (v.dataset.spare) return; v.dataset.spare = 1; v.src = SPARE + v.getAttribute('data-src'); });
      b.onclick = function () { var on = v.muted; vs.forEach(function (o) { o.muted = true; var c = o.parentNode.querySelector('.sn'); c.setAttribute('aria-pressed', false); c.setAttribute('aria-label', 'Sound on'); }); if (on) { v.muted = false; v.currentTime = 0; b.setAttribute('aria-pressed', true); b.setAttribute('aria-label', 'Sound off'); } var p = v.play(); if (p) p.catch(function () {}); }; });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { vs.forEach(function (v) { v.controls = true; }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }); }, { threshold: .35 }); vs.forEach(function (v) { io.observe(v); });
  })();
  all('.vids .v').forEach(function (box) { var v = $('video', box); v.src = VIDEOS + v.getAttribute('data-src'); var b = $('.pl', box), name = b.getAttribute('aria-label').slice(5);
    function state(on) { box.classList.toggle('on', on); b.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + name); }
    v.addEventListener('play', function () { state(true); all('.vids video').forEach(function (o) { if (o !== v) o.pause(); }); });
    v.addEventListener('pause', function () { state(false); });
    // if the first address ever fails, the same file is loaded from a second one
    v.addEventListener('error', function () { state(false); if (v.dataset.spare) return; v.dataset.spare = 1; v.src = SPARE + v.getAttribute('data-src'); var p = v.play(); if (p) p.catch(function () { state(false); }); }); v.addEventListener('ended', function () { v.load(); });
    box.onclick = function () { if (v.paused) { var p = v.play(); if (p) p.catch(function () { state(false); }); } else v.pause(); }; });
  $('.top .skip').onclick = function () { A.need ? show(7) : (step = 7, $('.app').classList.remove('intro'), result()); };
  all('[data-start]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); if (step === 0) show(1); }; });
  show(0, true);
  var raw = store.get(PEND);
  if (raw) lib(function () { sb().auth.getSession().then(function (res) { var s = res && res.data && res.data.session; if (!s) return; var p = JSON.parse(raw); store.del(PEND); if (Date.now() - (p.at || 0) > 3600e3) return; var m = s.user.user_metadata || {};
    post(row(s.user.email, m.full_name || m.name, p.extra || {}, 'google ' + (p.source || ''))).then(function (k) { joined(s.user.email, k); }).catch(function () { step = 7; $('.app').classList.remove('intro'); result(); $('#er').textContent = 'Google worked, but saving your place did not. Please try again.'; }); }); });
})();
