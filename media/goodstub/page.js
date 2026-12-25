/* Goodstub waitlist page: five questions fill one ticket, then the sign-up. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var URL_ = 'https://xkkqcqsacgdrfwbwdqsp.supabase.co', KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhra3FjcXNhY2dkcmZ3YndkcXNwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4OTU0NzQsImV4cCI6MjA4OTQ3MTQ3NH0.gD57n_392PovM1QBVRsstzL4EQM-jvVeTbu_O1f-3l0';
  var APP = 'goodstub', GOAL = 300, SHOW_FROM = 50, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var qs = new URLSearchParams(location.search), host = ''; try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  var source = (qs.get('src') || qs.get('utm_source') || host || 'direct').slice(0, 60);
  function ref() { var r = qs.get('ref'); if (r) store.set('adris_gs_ref', r); else r = store.get('adris_gs_ref'); return r && /^[a-f0-9]{7}$/.test(r) ? r : null; }
  var H_ = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  function rpc(fn, b) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: H_, body: JSON.stringify(b) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  var A = { goal: null, now: 120, fair: 60, when: [], phone: null }, step = 0, TOTAL = 5;
  var SKY = { guitar: ['#FFC42E', '#FFD45E'], coast: ['#BFE6FF', '#D6EFFF'], book: ['#CBB6FF', '#D9C9FF'], supper: ['#BDF0D2', '#D2F6E0'], paint: ['#FFB3C7', '#FFC6D5'], bike: ['#8CC28A', '#A9D6A7'], camp: ['#A9B4FF', '#C2CAFF'], bake: ['#A5D8D0', '#C2E8E2'], garden: ['#CDEBFF', '#DFF3FF'], dog: ['#FFC9A3', '#FFD9BD'], dance: ['#D9B8FF', '#E6D0FF'] };
  function pm(s) { return s.replace(/open until (\d\d):00/g, function (m, h) { return 'open until ' + ((+h + 11) % 12 + 1) + (+h > 11 ? ' pm' : ' am'); }).replace(/>(\d\d):(\d\d)</g, function (m, h, n) { return '>' + ((+h + 11) % 12 + 1) + ':' + n + '<'; }).replace('>16:00 to 19:00', '>4 to 7 pm').replace('from 22:30', 'from 10:30 pm'); }
  var LOW = { guitar: 'guitar', coast: 'coast walk', book: 'book', supper: 'supper', paint: 'painting' };

  /* ---------- the ticket: every answer prints a part of it ---------- */
  var cur = { p: .16, col: 0 }, raf = 0, box = $('#tk');
  /* before the first question the ticket keeps changing: each one fills with colour, then the next slides in */
  var DEMO = ['guitar', 'camp', 'bike', 'supper', 'dog', 'coast', 'dance', 'bake', 'book', 'garden', 'paint'], di = 0, hold = false;
  function cycle() { if (step !== 0 || calm || hold || document.hidden) return; box.classList.add('out'); setTimeout(function () { if (step !== 0) return box.classList.remove('out'); di = (di + 1) % DEMO.length; cur = { p: .16, col: 0 }; draw(); box.classList.remove('out'); box.classList.add('inn'); setTimeout(function () { box.classList.remove('inn'); }, 600); to(1, 0); }, 380); }
  setInterval(cycle, 3400); box.addEventListener('pointerenter', function () { hold = true; }); box.addEventListener('pointerleave', function () { hold = false; });
  function draw() { UID = 5000; var s = A.goal || DEMO[di], full = cur.p >= .999, ap = $('.app'); ap.style.setProperty('--a', SKY[s][0]); ap.style.setProperty('--b', SKY[s][1]); box.innerHTML = '<svg viewBox="-4 -4 616 880" role="img" aria-label="Your ticket: ' + NAMES[s] + '"><defs>' + TINT + '</defs>' + flat({ s: s, saved: Math.round(cur.p * 180), when: full ? 'Three hours, yours to book' : step === 0 ? 'Your answers print here' : 'Printing your ticket', right: hm(Math.round(cur.p * 18) * 10) }, 0, 0, 600) + '</svg>'; }
  function to(p, col) { cancelAnimationFrame(raf); var a = { p: cur.p, col: cur.col }, t0 = null; if (calm) { cur = { p: p, col: col }; return draw(); }
    raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3); cur.p = a.p + (p - a.p) * Math.min(1, e * (col ? 1.7 : 1)); cur.col = a.col + (col - a.col) * (col ? Math.max(0, (e - .45) / .55) : e); draw(); if (k < 1) raf = requestAnimationFrame(f); else { cur = { p: p, col: col }; draw(); } }); }
  function pop() { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
  $('.app').addEventListener('pointermove', function (e) { if (calm || e.pointerType === 'touch') return; var r = box.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight; box.style.setProperty('--ry', (x * 34).toFixed(1) + 'deg'); box.style.setProperty('--rx', (-y * 22).toFixed(1) + 'deg'); });

  /* ---------- questions ---------- */
  var body = $('#body');
  function opts(list, cls, val, multi) { return '<div class="opts ' + cls + '">' + list.map(function (o) { var on = multi ? val.indexOf(o[0]) >= 0 : val === o[0]; return '<button type="button" class="opt" data-v="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function slider(k, lo, hi, st) { return '<div class="d sv" id="sv" aria-live="polite">' + hm(A[k]) + '</div><div class="pick"><button type="button" data-d="-' + st + '" aria-label="Less">&minus;</button><input type="range" id="sr" min="' + lo + '" max="' + hi + '" step="' + st + '" value="' + A[k] + '" aria-label="Minutes" /><button type="button" data-d="' + st + '" aria-label="More">+</button></div>'; }
  var Q5 = [
    { h: 'What would you do with three more hours?', b: function () { return opts([['guitar', 'Play guitar'], ['coast', 'Walk by the sea'], ['book', 'Read a whole book'], ['supper', 'Supper with friends'], ['paint', 'Paint something']], '', A.goal); }, pick: function (v) { A.goal = v; } },
    { h: 'How long do you scroll on a normal day?', l: 'Only the apps you wish took less.', key: 'now', lo: 15, hi: 360, st: 15 },
    { h: 'And what would feel fair?', l: 'This becomes your daily allowance.', key: 'fair', lo: 15, hi: 120, st: 5 },
    { h: 'When does the phone win?', l: 'Pick as many as you like.', multi: true, b: function () { return opts([['in bed', 'Late in bed'], ['waking up', 'Waking up'], ['on the sofa', 'On the sofa'], ['work breaks', 'Work breaks'], ['in a queue', 'In a queue'], ['with people', 'With people']], 'two', A.when, true); } },
    { h: 'Which phone do you use?', b: function () { return opts([['ios', 'iPhone'], ['android', 'Android'], ['both', 'Both']], '', A.phone); }, pick: function (v) { A.phone = v; } }
  ];
  function ticks(n) { var o = ''; for (var i = 0; i < 18; i++) o += '<i class="' + (i < Math.round(n / TOTAL * 18) ? 'on' : '') + '"></i>'; return '<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + n + '" aria-label="Question ' + n + ' of 5">' + o + '</div>'; }
  function focusHead() { var h = $('h1,h2', body); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; } }
  function toSheet() { var r = $('.sheet').getBoundingClientRect(); if (r.top < 0 || (innerWidth < 900 && r.bottom > innerHeight + 40)) scrollTo({ top: Math.max(0, scrollY + Math.min(r.bottom - innerHeight, r.top - 90)), behavior: 'smooth' }); }
  function show(n, quiet) {
    step = n; if (n === 0) return intro(); if (n > TOTAL) return result();
    var q = Q5[n - 1], next = q.key || q.multi; to([.16, .16, .36, .54, .72, .88][n], 0);
    body.innerHTML = '<div class="step">' + ticks(n) + '<h2>' + q.h + '</h2>' + (q.l ? '<p class="lead">' + q.l + '</p>' : '') + (q.key ? slider(q.key, q.lo, q.hi, q.st) : q.b())
      + '<div class="row"><button type="button" class="cta back" aria-label="Back"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M13.500 4.500 L7 11 L13.500 17.500" ' + ln('currentColor', 2) + '/></svg></button>' + (next ? '<button type="button" class="cta" id="next">Next</button>' : '') + '</div></div>';
    $('.back', body).onclick = function () { show(n - 1); }; if (next) $('#next').onclick = function () { show(n + 1); };
    if (q.key) { var r = $('#sr'), set = function (v) { v = Math.max(q.lo, Math.min(q.hi, v)); A[q.key] = v; r.value = v; r.style.setProperty('--p', (v - q.lo) / (q.hi - q.lo) * 100 + '%'); r.setAttribute('aria-valuetext', hm(v)); $('#sv').textContent = hm(v); };
      r.oninput = function () { set(+r.value); }; all('.pick button', body).forEach(function (b) { b.onclick = function () { set(A[q.key] + +b.dataset.d); }; }); set(A[q.key]);
    } else all('.opt', body).forEach(function (b) { b.onclick = function () {
      if (q.multi) { var v = b.dataset.v, i = A.when.indexOf(v); if (i >= 0) A.when.splice(i, 1); else A.when.push(v); b.setAttribute('aria-pressed', i < 0); return; }
      q.pick(b.dataset.v); all('.opt', body).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); setTimeout(function () { show(n + 1); }, 300); }; });
    if (!quiet) { focusHead(); toSheet(); }
  }
  function intro() { to(calm ? .16 : 1, 0); body.innerHTML = '<div class="step"><h1>Your unspent phone minutes, turned into a ticket.</h1><p class="lead">Set a fair amount of screen time. What you leave unused adds up to three hours for something you love. Five questions print your first ticket.</p><div class="row"><button type="button" class="cta" id="go">Print my ticket</button></div><p class="fine">Goodstub is an app we want to build. iPhone first, then Android.</p></div>'; $('#go').onclick = function () { show(1); }; }
  function done() { return !!(A.goal && A.phone); }
  function result() {
    var ok = done(), back = Math.max(0, A.now - A.fair) * 7, days = Math.ceil(180 / (A.fair / 2)), top;
    if (ok) { to(1, 1); setTimeout(pop, calm ? 0 : 650); }
    top = !ok ? '<h2>Join the waitlist</h2><p class="lead">You skipped the questions, and that is fine.</p>'
      : back > 0 ? '<h2>Your fair amount gives back</h2><div class="d big">' + hm(back) + '</div><p>every week. Leave half of your ' + hm(A.fair) + ' unspent each day, and your first ' + LOW[A.goal] + ' ticket is full in <b>' + days + ' days</b>.</p>'
      : '<h2>You already scroll less than that.</h2><p class="lead">Leave half of your ' + hm(A.fair) + ' unspent each day, and your first ' + LOW[A.goal] + ' ticket is full in <b>' + days + ' days</b>.</p>';
    body.innerHTML = '<div class="step">' + top + '<form id="wf" novalidate><label class="fl"><span>Email</span><input id="em" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com" /></label><button class="cta" id="sb" type="submit">Join the waitlist</button><div class="err" id="er" role="alert"></div></form>'
      + '<p class="fine"><b>We need ' + GOAL + ' people or more to build and publish Goodstub.</b> ' + (ok ? 'We save your email and the answers you just gave. ' : 'We save your email. ') + 'We only email about Goodstub, and you can leave any time. <a href="/privacy">Privacy policy</a></p>' + (ok ? '<p class="fine"><button type="button" class="lk" id="again" style="padding:0;font-size:14px">Change my answers</button></p>' : '<p class="fine"><button type="button" class="lk" id="start" style="padding:10px 0;font-size:15px">Back to the start</button></p>') + '</div>';
    var ag = $('#again'); if (ag) ag.onclick = function () { show(1); }; var st = $('#start'); if (st) st.onclick = function () { show(0); focusHead(); }; $('#wf').onsubmit = submit; focusHead(); toSheet();
  }

  /* ---------- sign-up ---------- */
  function row(email) { var ok = done(), n = ok ? 'survey g1 | wants: ' + A.goal + ' | now ' + hm(A.now) + ' | fair ' + hm(A.fair) + (A.when.length ? ' | phone wins: ' + A.when.join(', ') : '') : null; return { app: APP, email: email, name: null, source: source, kind: ok ? 'survey: ' + A.goal : 'skipped survey', wants: A.phone || null, note: n, referred_by: ref() }; }
  function submit(e) {
    e.preventDefault(); var em = $('#em').value.trim().toLowerCase(), er = $('#er'), b = $('#sb');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { er.textContent = 'That email does not look right. Please check it.'; $('#em').focus(); return; }
    er.textContent = ''; b.disabled = true; b.textContent = 'Joining...';
    fetch(URL_ + '/rest/v1/app_waitlist', { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, H_), body: JSON.stringify(row(em)) }).then(function (x) { if (x.status === 409) return 'again'; if (!x.ok) throw new Error(x.status); return 'new'; })
      .then(function (k) { joined(em, k); }).catch(function () { b.disabled = false; b.textContent = 'Join the waitlist'; er.textContent = 'That did not go through. You are not signed up yet. Please check your connection and try again.'; });
  }
  var code = store.get('adris_gs_me');
  function joined(email, kind) {
    step = 8; if (!A.goal) A.goal = 'guitar'; to(1, 1); pop(); goal();
    body.innerHTML = '<div class="step"><h2>' + (kind === 'again' ? 'You are already on the list.' : 'You are in.') + '</h2><p class="lead">' + (kind === 'again' ? 'This email joined before, so nothing changed. Your place is safe.' : 'We will email you how the list is going and whether Goodstub gets built.') + '</p><div id="rw"></div></div>'; focusHead(); toSheet();
    rpc('wl_me', { p_app: APP, p_email: email }).then(function (me) {
      code = me && me.code || code; if (code) store.set('adris_gs_me', code); var f = me && me.referrals || 0, link = location.origin + '/waitlist/' + APP + (code ? '?ref=' + code : '');
      $('#rw').innerHTML = (me && me.position ? '<p style="margin-top:14px">You are <b>' + (me.total < SHOW_FROM ? 'one of our first ' + SHOW_FROM + ' people' : 'number ' + me.position + ' of ' + me.total) + '</b>. Each friend who joins with your link moves you up one day.' + (f ? ' <b>' + f + (f === 1 ? ' friend has' : ' friends have') + ' joined so far.</b>' : '') + '</p>' : (f ? '<p style="margin-top:14px"><b>' + f + (f === 1 ? ' friend has' : ' friends have') + ' joined with your link.</b></p>' : ''))
        + '<div class="need"><b>We need ' + GOAL + ' people to build it.</b> Send your ticket to the friend you would spend those hours with.</div><button type="button" class="cta" id="mk">Share my ticket</button><div class="copy"><input id="lk" readonly aria-label="Your link" value="' + link + '" /><button type="button" id="cp">Copy</button></div>';
      $('#cp').onclick = function () { var i = $('#lk'); i.select(); if (navigator.clipboard) navigator.clipboard.writeText(i.value).catch(function () {}); this.textContent = 'Copied'; }; $('#mk').onclick = openCard; });
  }
  // Below SHOW_FROM sign-ups the page says what is needed. From then on it shows the real count.
  function goal() { rpc('wl_stats', { p_app: APP }).then(function (r) { var t = r && r.total || 0, n = $('#gn'), l = $('#gl'), on = t >= SHOW_FROM; $('.goal').classList.toggle('count', on); if (!on) return;
    n.textContent = t < GOAL ? t + ' of ' + GOAL : t + ' people'; l.textContent = t < GOAL ? 'people have joined. ' + (GOAL - t) + ' to go.' : 'have joined. That is our goal of ' + GOAL + ' reached.'; $('.goal .t i').style.width = Math.min(100, t / GOAL * 100) + '%'; }); }

  /* ---------- share card ---------- */
  var dlg = $('#card'), blob = null, run = 0;
  function link() { return location.origin + '/waitlist/' + APP + '?' + (code ? 'ref=' + code + '&' : '') + 'src=card'; }
  function text() { return (A.goal ? 'My phone owes me three hours for this. ' : '') + 'What would you do with three more hours? ' + link(); }
  function card() {
    var me = ++run, s = A.goal || 'coast', cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 1080; cv.height = 1350; blob = null; $('#csh').disabled = $('#csv').disabled = true; UID = 9000;
    var bg = SKY[s], svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs>' + TINT + '</defs><rect width="1080" height="1350" fill="' + bg[0] + '"/><circle cx="540" cy="720" r="430" fill="' + bg[1] + '"/><g transform="translate(268 300) rotate(-4 280 400)">' + flat({ s: s, when: ' ', right: ' ' }, 0, 0, 545).replace(/<text[^>]*>[^<]*<\/text>/g, '') + '</g><rect x="330" y="1122" width="420" height="104" rx="52" fill="#FFFBF2"/>' + logo3(372, 1141, 66) + '</svg>';
    Promise.all([new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }), document.fonts.load('400 60px "Libre Caslon Condensed"'), document.fonts.load('600 40px "Instrument Sans"')]).then(function (r) {
      if (me !== run) return; x.drawImage(r[0], 0, 0); function t(q, px, py, f, sp, al) { x.font = f; try { x.letterSpacing = sp + 'px'; } catch (e) {} x.textAlign = al || 'left'; x.fillText(q, px, py); }
      var C_ = '"Libre Caslon Condensed",serif', I_ = '"Instrument Sans",sans-serif'; var ink = '#1D1035'; x.fillStyle = ink; t('Three hours. For what?', 540, 160, '400 124px ' + C_, -4, 'center'); t('Made of phone minutes nobody scrolled.', 540, 228, '600 36px ' + I_, 0, 'center');
      x.save(); x.translate(268, 300); x.translate(280, 400); x.rotate(-4 * Math.PI / 180); x.translate(-280, -400); var k = 545 / 600; x.scale(k, k); x.fillStyle = ink; var lg = NAMES[s].length > 10; t(NAMES[s], 40, 718, '400 ' + (lg ? 62 : 84) + 'px ' + C_, -2.500); x.fillStyle = '#D93A1B'; t('3 h', 560, lg ? 766 : 718, '400 54px ' + C_, -1.500, 'right'); x.fillStyle = '#645A78'; t('Yours to book', 40, 762, '500 27px ' + I_, 0); x.restore();
      x.fillStyle = ink; t('Goodstub', 456, 1194, '400 66px ' + C_, -2); t('adris.tech/waitlist/goodstub', 540, 1292, '600 36px ' + I_, 0, 'center');
      cv.toBlob(function (b) { if (me !== run || !b) return; blob = b; var im = $('#cim'); if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(b); im.alt = 'Card: three hours, for what? With a ' + NAMES[s] + ' ticket.'; $('#csh').disabled = $('#csv').disabled = false; }, 'image/png');
    }).catch(function () { $('#cn').textContent = 'The picture could not be made. You can still copy the link.'; });
  }
  function save() { if (!blob) return; var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Goodstub-ticket.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function copy(m) { var ok = function () { $('#cn').textContent = m; }, no = function () { $('#cn').textContent = 'Your link: ' + link(); }; if (navigator.clipboard) navigator.clipboard.writeText(link()).then(ok, no); else no(); }
  function openCard() { $('#cn').textContent = ''; $('#cwa').href = 'https://wa.me/?text=' + encodeURIComponent(text()); if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } card(); }
  function shut() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  all('[data-card]').forEach(function (b) { b.onclick = openCard; }); $('#cclose').onclick = shut; dlg.onclick = function (e) { if (e.target === dlg) shut(); };
  $('#csv').onclick = function () { save(); $('#cn').textContent = 'Picture saved. Add your link when you post it.'; }; $('#ccp').onclick = function () { copy('Link copied.'); };
  $('#csh').onclick = function () { var f = null; try { f = blob && new File([blob], 'Goodstub-ticket.png', { type: 'image/png' }); } catch (e) {} var d = f && navigator.canShare && navigator.canShare({ files: [f] }) ? { files: [f], text: text() } : navigator.share ? { text: text() } : null; if (d) navigator.share(d).catch(function () {}); else { save(); copy('Picture saved and link copied. Paste both where you like.'); } };

  /* ---------- the rest of the page ---------- */
  function paint() { UID = 1;
    all('[data-screen]').forEach(function (n) { var k = n.getAttribute('data-screen'); n.innerHTML = '<svg viewBox="-11 -11 412 866" role="img" aria-label="' + n.getAttribute('data-alt') + '">' + pm(phone2((V[k] || M[k])())).replace(MONO, TINT).replace(/#0B0B0B/g, Z.ink).replace('#57575A', '#6A5A8C') + '</svg>'; });
    var rail = $('.rail'), one = [['guitar', -2], ['camp', 1.500], ['bike', -1], ['supper', 2], ['dog', -1.500], ['coast', 1.200], ['dance', -2], ['bake', 1.600], ['book', -1.200], ['garden', 1.800], ['paint', -1.500]].map(function (r) { return '<svg viewBox="-20 -20 650 930" role="img" aria-label="Finished ticket: ' + NAMES[r[0]] + '" style="transform:rotate(' + r[1] + 'deg)"><defs>' + TINT + '</defs>' + flat({ s: r[0], when: 'Three hours, used' }, 0, 0, 600) + '</svg>'; }).join('');
    /* the row drifts by itself, stops under a finger or mouse, and can be dragged */
    if (calm) rail.innerHTML = '<div class="track">' + one + '</div>'; else {
      rail.classList.add('auto'); rail.innerHTML = '<div class="track"><div class="set">' + one + '</div><div class="set" aria-hidden="true">' + one + '</div></div>';
      var tr = rail.firstChild, x = 0, w = 0, last = 0, seen = false, over = false, drag = null, wait = 0, size = function () { w = tr.firstChild.offsetWidth; };
      size(); addEventListener('resize', size); new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { last = 0; requestAnimationFrame(go); } }).observe(rail);
      var go = function (t) { var dt = last ? Math.min(50, t - last) : 0; last = t; if (!drag && !over && t > wait) x -= dt * .042; x = w ? ((x % w) - w) % w : 0; tr.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; if (seen) requestAnimationFrame(go); };
      rail.addEventListener('pointerenter', function (e) { over = e.pointerType === 'mouse'; }); rail.addEventListener('pointerleave', function () { over = false; });
      rail.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, s: x }; rail.setPointerCapture(e.pointerId); }); rail.addEventListener('pointermove', function (e) { if (drag) x = drag.s + e.clientX - drag.x; });
      var end = function () { drag = null; wait = performance.now() + 900; }; rail.addEventListener('pointerup', end); rail.addEventListener('pointercancel', end);
      rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { x += e.key === 'ArrowRight' ? -260 : 260; wait = performance.now() + 2500; e.preventDefault(); } });
    }
    $('.cards').innerHTML = [['one', 'I didn’t scroll. I played guitar.'], ['week', 'My week, not scrolled'], ['month', 'My December, in tickets'], ['two', 'Supper, Saturday. You in?']].map(function (c) { return '<svg viewBox="0 0 270 480" role="img" aria-label="Card: ' + c[1] + '"><defs>' + TINT + '</defs>' + SH[c[0]]() + '</svg>'; }).join(''); }
  paint(); Promise.all(['400 40px "Libre Caslon Condensed"', '600 20px "Instrument Sans"'].map(function (f) { return document.fonts.load(f); })).then(paint, function () {});
  goal();
  var VIDEOS = 'https://astraluxe.github.io/adris-media/goodstub/', SPARE = 'https://cdn.jsdelivr.net/gh/astraluxe/adris-media@main/goodstub/';
  /* ---------- feature clips: play without sound while they are on screen ---------- */
  (function () { var vs = all('.fv video'); if (!vs.length) return;
    vs.forEach(function (v) { var b = v.parentNode.querySelector('.sn'); v.src = VIDEOS + v.getAttribute('data-src');
      v.addEventListener('error', function () { if (v.dataset.spare) return; v.dataset.spare = 1; v.src = SPARE + v.getAttribute('data-src'); });
      b.onclick = function () { var on = v.muted; vs.forEach(function (o) { o.muted = true; var c = o.parentNode.querySelector('.sn'); c.setAttribute('aria-pressed', false); c.setAttribute('aria-label', 'Sound on'); }); if (on) { v.muted = false; v.currentTime = 0; b.setAttribute('aria-pressed', true); b.setAttribute('aria-label', 'Sound off'); } var p = v.play(); if (p) p.catch(function () {}); }; });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { vs.forEach(function (v) { v.controls = true; }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }); }, { threshold: .35 }); vs.forEach(function (v) { io.observe(v); });
  })();
  all('.vids .v').forEach(function (bx) { var v = $('video', bx), b = $('.pl', bx), name = b.getAttribute('aria-label').slice(5); v.src = VIDEOS + v.getAttribute('data-src');
    function state(on) { bx.classList.toggle('on', on); b.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + name); }
    v.addEventListener('play', function () { state(true); all('.vids video').forEach(function (o) { if (o !== v) o.pause(); }); }); v.addEventListener('pause', function () { state(false); }); v.addEventListener('ended', function () { v.load(); });
    v.addEventListener('error', function () { state(false); if (v.dataset.spare) return; v.dataset.spare = 1; v.src = SPARE + v.getAttribute('data-src'); var p = v.play(); if (p) p.catch(function () { state(false); }); });
    bx.onclick = function () { if (v.paused) { var p = v.play(); if (p) p.catch(function () { state(false); }); } else v.pause(); }; });
  $('#skip').onclick = function () { step = 7; result(); };
  all('[data-start]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); if (step === 0) show(1); }; });
  draw(); show(0, true);
})();
