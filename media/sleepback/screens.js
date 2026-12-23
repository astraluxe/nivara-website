/* The approved SleepBack screens (22 Dec 2026), drawn as vectors with the shapes in art.js. 400 x 862 each. */
(function () {
  var I = C.ink, M = '#4C5870', F = function (x, y, s, t, o) { return T(x, y, s, t, Object.assign({ f: 'F', w: 500, c: I }, o || {})); }, B = function (x, y, s, t, o) { return F(x, y, s, t, Object.assign({ w: 700 }, o || {})); };
  function box(x, y, w, h, r, f, t) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '" ' + (t || '') + '/>'; }
  function fly(cx, y, k, mood, n) { var b = []; for (var i = 0; i < n; i++) b.push({ i: i, rope: 1 }); return '<g transform="translate(' + (cx - 130 * k) + ' ' + y + ') scale(' + k + ')">' + balloon(mood, b, { bar: 1 }) + '</g>'; }
  function far(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 -14C9 -14 13 -7 12 -1C11 5 5 9 4 13H-4C-5 9 -11 5 -12 -1C-13 -7 -9 -14 0 -14Z" fill="' + c + '"/><path d="M0 -14C4 -9 4 6 1 13H-1C-4 6 -4 -9 0 -14Z" fill="#FFF3DE"/><rect x="-3.500" y="16" width="7" height="5" rx="1.500" fill="#7A5636"/></g>'; }
  function hills(y, a, b) { return '<path d="M0 ' + (y + 30) + 'C70 ' + (y - 15) + ' 130 ' + (y + 45) + ' 210 ' + (y + 20) + 'S340 ' + (y - 25) + ' 400 ' + (y + 12) + 'V862H0Z" fill="' + a + '"/><path d="M0 ' + (y + 72) + 'C90 ' + (y + 40) + ' 150 ' + (y + 90) + ' 240 ' + (y + 62) + 'S350 ' + (y + 40) + ' 400 ' + (y + 62) + 'V862H0Z" fill="' + b + '"/>'; }
  function cta(y, t) { return box(23, y, 354, 58, 29, '#1F3358') + B(200, y + 35, 17, t, { a: 'middle', c: '#FFF8EC' }); }
  function low(t) { return F(200, 819, 15, t, { a: 'middle', w: 600 }); }
  function sheet(y, s) { return '<path d="M0 ' + (y + 36) + 'Q0 ' + y + ' 36 ' + y + 'H364Q400 ' + y + ' 400 ' + (y + 36) + 'V862H0Z" fill="#FFF8EC"/>' + (s || ''); }
  function phone(id, sky, art, o) {
    o = o || {}; var c = o.dark ? '#fff' : I;
    return '<svg viewBox="-13 -13 426 888" role="img" aria-label="' + o.alt + '"><defs><linearGradient id="g' + id + '" x1="0" y1="0" x2="0" y2="1">' + sky.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient><clipPath id="c' + id + '"><rect width="400" height="862" rx="50"/></clipPath></defs><rect x="-13" y="-13" width="426" height="888" rx="62" fill="' + I + '"/><g clip-path="url(#c' + id + ')"><rect width="400" height="862" fill="url(#g' + id + ')"/>' + art
      + (o.dark ? '' : F(35, 36, 16, '9:41', { w: 600 })) + '<rect x="342" y="24" width="20" height="12" rx="3.500" fill="none" stroke="' + c + '" stroke-width="1.500"/><rect x="344.500" y="26.500" width="13" height="7" rx="1.500" fill="' + c + '"/>' + box(131, 847, 137, 5, 2.5, c) + '</g></svg>';
  }
  var dawn = [[0, '#FFE7B0'], [.32, '#FFCF9F'], [.6, '#F6B79A']], blue = [[0, '#8FB0DA'], [.18, '#C4B9C6'], [.34, '#F3C7AE']], S = {};

  S.lock = phone('k', [[0, '#12204A'], [.28, '#223F78'], [.6, '#5F82BD'], [1, '#5F82BD']],
    [[41, 112], [94, 73], [184, 61], [325, 98], [358, 173], [62, 200], [124, 237], [296, 231], [153, 130]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (1.2 + i % 3 * .4) + '" fill="#FFF3D6"/>'; }).join('')
    + F(200, 105, 18, 'Tuesday 12 January', { a: 'middle', w: 600, c: '#fff' }) + T(200, 211, 92, '22:15', { a: 'middle', c: '#fff', ls: -5 })
    + puff(-20, 470, 118, .35, '#34548F') + puff(8, 574, 84, .7, '#3A5A96') + puff(325, 552, 92, .7, '#3A5A96') + hills(640, '#24437E', '#182C5A')
    + box(17, 274, 366, 180, 30, '#0E1B3C', 'opacity=".22"') + box(17, 266, 366, 180, 30, '#FFEBCB') + fly(92, 279, .44, 'awake', 5)
    + F(164, 322, 16, 'You owe', { c: M, w: 600 }) + T(163, 365, 41, '6h 45m') + box(164, 375, 200, 8, 4, '#E5D5BB') + box(164, 375, 78, 8, 4, C.coral) + B(164, 403, 16, 'Bed by 22:45')
    + box(17, 741, 366, 86, 26, '#F4F8FF') + '<g transform="translate(29 763) scale(.235)">' + bear('awake') + '</g>' + B(98, 780, 16, 'Bed by 22:45') + F(98, 802, 15.5, 'That pays back 45 minutes.'), { dark: 1, alt: 'A phone lock screen at 22:15: you owe 6h 45m, bed by 22:45' });

  S.morning = phone('m', dawn, '<circle cx="322" cy="152" r="122" fill="#FFF3D0" opacity=".85"/><circle cx="326" cy="153" r="43" fill="#FFFBE8"/>' + puff(282, 206, 128, 1) + puff(-22, 256, 118, 1) + puff(8, 380, 84, 1) + puff(325, 358, 92, 1) + far(62, 312, '#7DBDB0') + far(346, 280, '#6E93C6') + hills(440, '#F2AE8D', '#E69179') + fly(199, 113, 1.04, 'happy', 5)
    + sheet(542, T(22, 596, 34, '45 minutes paid back', { ls: -1.3 }) + box(23, 614, 354, 74, 24, '#fff') + '<path d="M143 630V674M256 630V674" stroke="#E9DFCC" stroke-width="1.500"/>'
      + [[86, '8h 45m', 'you slept'], [199, '6h 45m', 'still owed'], [311, '5', 'bags left']].map(function (a) { return T(a[0], 651, 24, a[1], { a: 'middle' }) + F(a[0], 670, 13.5, a[2], { a: 'middle', c: M }); }).join('')
      + box(23, 700, 354, 10, 5, '#E8DCC6') + box(23, 700, 138, 10, 5, C.coral) + cta(723, 'See tonight') + low('That is not right')), { alt: 'The Morning screen: 45 minutes paid back, five sandbags left' });

  function pick(y, a, b, on) { return box(23, y, 354, 64, 20, on ? '#FFE3BA' : '#fff', 'stroke="' + (on ? C.coral : '#E9DFCC') + '" stroke-width="' + (on ? 2.5 : 1.5) + '"') + B(39, y + 28, 16, a) + F(39, y + 48, 14.5, b, { c: M }) + (on ? '<circle cx="347" cy="' + (y + 32) + '" r="10.500" fill="#B3421F"/><path d="M342 ' + (y + 32) + 'l3.500 3.500 6.500 -7" ' + st('#fff', 2.2) + '/>' : '<circle cx="347" cy="' + (y + 32) + '" r="9.500" fill="none" stroke="#7B869A" stroke-width="1.500"/>'); }
  S.typeit = phone('t', dawn, '<circle cx="318" cy="152" r="122" fill="#FFF3D0" opacity=".85"/><circle cx="326" cy="153" r="43" fill="#FFFBE8"/>' + puff(282, 92, 118, 1) + puff(-22, 144, 118, 1) + puff(8, 268, 82, 1) + puff(325, 246, 92, 1) + far(62, 200, '#7DBDB0') + far(346, 168, '#6E93C6') + hills(325, '#F2AE8D', '#E69179') + fly(199, 83, .757, 'awake', 5)
    + sheet(385, T(22, 437, 33, 'How long did you sleep?', { ls: -1.3 }) + F(23, 473, 16.5, 'A rough guess is fine.', { c: M }) + pick(491, 'Less than planned', 'About 6h') + pick(569, 'As planned', 'About 8h 45m', 1) + pick(646, 'Even longer', 'More than 9h') + cta(723, 'Save') + low('Give the exact times')), { alt: 'The Type it in screen: how long did you sleep, with three choices' });

  var hill = puff(8, 144, 82, 1) + puff(325, 122, 92, 1);
  S.busy = phone('b', blue, '<circle cx="199" cy="227" r="174" fill="#FFE7BC"/><circle cx="199" cy="222" r="60" fill="#FFF3D6"/>' + far(62, 76, '#7DBDB0') + hill + hills(200, '#87A6D3', '#6686BC') + fly(199, 54, .58, 'awake', 5)
    + sheet(266, T(22, 320, 33, 'Any hard nights?', { ls: -1.1 }) + box(23, 340, 354, 367, 24, '#fff')
      + ['Mon0', 'Tue0', 'Wed2', 'Thu1', 'Fri0', 'Sat0', 'Sun0'].map(function (d, r) { var y = 351 + r * 50; return B(39, y + 28, 15, d.slice(0, 3)) + ['Easy', 'Late', 'Off'].map(function (n, k) { var on = k === +d[3]; return box(88 + k * 93, y, 86, 44, 16, on ? (k === 2 ? C.coral : I) : '#FFF1DD') + F(131 + k * 93, y + 27, 14, n, { a: 'middle', w: 600, c: on && k < 2 ? '#fff' : I }); }).join(''); }).join('')
      + box(23, 719, 41, 41, 13, '#D6F0E4') + '<path d="M35 740l6 6 11 -12" ' + st('#1F7A5C', 3.5) + '/>' + B(76, 735, 16, 'You still finish by 23 January') + F(76, 755, 14, 'Friday and Saturday take a little more.', { c: M }) + cta(772, 'Use this week')), { alt: 'The Busy week screen: each night marked easy, late or off' });

  function time(y, n, v) { return F(24, y + 6, 17, n) + box(174, y - 23, 47, 47, 23.5, '#FBE9D0') + box(328, y - 23, 47, 47, 23.5, '#FBE9D0') + '<path d="M190 ' + y + 'H205M344 ' + y + 'H359M351.500 ' + (y - 7.5) + 'V' + (y + 7.5) + '" ' + st(I, 2.2) + '/>' + T(274, y + 10, 29, v, { a: 'middle', ls: 0 }); }
  S.missed = phone('x', [[0, '#C5D1E2'], [.42, '#97AED2'], [1, '#97AED2']], puff(326, 100, 90, .3) + puff(-20, 155, 92, .3) + '<g transform="translate(95 51) scale(.83)">' + bear('awake').replace('M120 168 Q130 178 140 168', 'M121 172 L139 170') + '</g>'
    + T(200, 280, 37, 'I missed last night', { a: 'middle', ls: -1.2 }) + F(200, 316, 17, 'Your number is still 4h 10m.', { a: 'middle' }) + F(200, 341, 17, 'We never guess.', { a: 'middle' })
    + sheet(355, T(24, 405, 25, 'When did you sleep?') + time(456, 'Fell asleep', '23:30') + time(522, 'Woke up', '07:00') + box(24, 567, 352, 53, 16, '#FBE9D0') + '<path d="M43 590H58M43 597H58" ' + st(I, 2.2) + '/>' + F(71, 599, 16, '7h 30m of sleep. No new debt.') + cta(632, 'Save last night') + F(200, 733, 17, 'Skip this night', { a: 'middle' })), { alt: 'The Missed night screen: your number stays the same until you add last night' });

  function tile(x, a, b, ic) { return box(x, 592, 170, 119, 22, '#fff') + ic + F(x + 14, 670, 14, a, { c: M }) + B(x + 14, 691, 16, b); }
  S.week = phone('w', blue, '<circle cx="199" cy="307" r="174" fill="#FFE7BC"/><circle cx="199" cy="300" r="62" fill="#FFF3D6"/>' + puff(281, 48, 128, 1) + puff(8, 223, 82, 1) + puff(325, 201, 92, 1) + far(62, 155, '#7DBDB0') + far(346, 122, '#6E93C6') + hills(280, '#87A6D3', '#6686BC') + F(199, 89, 17, 'You paid back', { a: 'middle', w: 600 }) + T(199, 159, 72, '4h 30m', { a: 'middle', ls: -3.5 }) + fly(199, 176, .47, 'happy', 3)
    + sheet(365, T(22, 418, 33, 'Your week in the air', { ls: -1.2 }) + box(23, 437, 354, 143, 24, '#fff') + [35, 35, 7, 35, 86, 86, 35].map(function (h, i) { return box(39 + i * 47.3, 541 - h, 37, h, h < 9 ? 3.5 : 9, h < 9 ? '#E5D5BB' : '#F87E55') + F(57.5 + i * 47.3, 561, 14, 'MTWTFSS'[i], { a: 'middle', w: 600 }); }).join('')
      + tile(23, 'Best night', 'Fri, 75m back', box(37, 607, 41, 41, 13, '#FFE0CB') + '<path d="M50 617H65V625A7.500 7.500 0 0 1 50 625ZM57.500 632V637M52 638H63" fill="#B3421F" stroke="#B3421F" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"/>') + tile(206, 'New sky', 'After rain', box(220, 607, 41, 41, 13, '#D8E5F7') + '<circle cx="236" cy="623" r="6" fill="#FFB938"/>' + puff(230, 623, 24, 1, '#34548F')) + cta(723, 'Share my week') + low('Done')), { alt: 'The Week in review screen: 4h 30m paid back this week' });

  [].slice.call(document.querySelectorAll('[data-screen]')).forEach(function (n) { n.innerHTML = S[n.getAttribute('data-screen')]; });
})();
