// The AI's face on the 1.54-inch screen: the firmware's look (two soft eyes and a word), drawn live on a 240 x 240 canvas.
window.OGBot = (function () {
  var S = 240, WORD = { idle: '', listen: 'กำลังฟัง', think: 'กำลังคิด', answer: 'กำลังตอบ', more: 'กดค้างเพื่อคุยต่อ', pet: '' };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function box(x, l, t, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); x.fill(); }
  var ease = function (v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  // glance: rest at a spot, then move quickly to the next one
  function glance(t, spots, each) { var i = Math.floor(t / each), k = ease((t - i * each) / 260), a = spots[i % spots.length], b = spots[(i + 1) % spots.length]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function blink(t) { var p = t % 3300; return p < 90 ? 1 - p / 90 : p < 210 ? (p - 90) / 120 : 1; }
  // t: ms since this mood began
  function draw(x, mood, t) {
    if (still) t = 1200;
    x.fillStyle = '#000808'; x.fillRect(0, 0, S, S); x.fillStyle = '#18242a'; x.fillRect(0, 0, S, 32);
    x.fillStyle = '#fff'; for (var i = 0; i < 4; i++) x.fillRect(8 + i * 6, 20 - i * 4, 4, 4 + i * 4);
    x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.strokeRect(197, 8, 34, 16); x.fillStyle = '#46e294'; x.fillRect(200, 11, 20, 10);
    var at = [0, 0], w = 74, h = 82, smile = 0, open = blink(t + 900);
    if (mood === 'idle' || mood === 'pet') { at = glance(t, [[0, 0], [-17, 0], [-17, 6], [0, 0], [18, -8], [18, 0]], 1150); smile = mood === 'pet' && t % 6000 > 4300 ? 1 : 0; }
    else if (mood === 'listen') { h = 86 + 7 * Math.sin(t / 170) * Math.sin(t / 610); w = 76; }
    else if (mood === 'think') { at = glance(t, [[14, -24], [22, -24], [-14, -24], [-20, -22]], 900); h = 76; }
    else if (mood === 'answer') { smile = 1; at = [0, 5 * Math.sin(t / 130)]; }
    else if (mood === 'more') { smile = 1; at = [0, 2 * Math.sin(t / 420)]; }
    h *= Math.max(.06, open);
    [70, 170].forEach(function (c) {
      var l = c + at[0] - w / 2, top = 117 + at[1] - h / 2;
      x.fillStyle = '#98f3fa'; box(x, l, top, w, h, 20);
      if (smile && open > .4) { x.fillStyle = '#000808'; box(x, l - 3, top + h * .55, w + 6, h, 22); }
    });
    if (mood === 'answer' || mood === 'listen') { x.fillStyle = mood === 'listen' ? '#e0483e' : '#98f3fa'; for (var b = 0; b < 9; b++) { var e = 3 + 9 * Math.abs(Math.sin(t / 140 + b * 1.7)); x.fillRect(86 + b * 8, 184 - e / 2, 4, e); } }
    if (WORD[mood]) { x.fillStyle = '#fff'; x.font = '700 21px "Noto Sans Thai", Thonburi, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(WORD[mood], 120, 222); }
  }
  // Canvases marked data-bot="mood" keep themselves moving while they are on screen.
  var live = [];
  function add(c) { var o = { c: c, x: c.getContext('2d'), m: '', at: 0, on: false }; c.width = c.height = S; live.push(o); new IntersectionObserver(function (e) { o.on = e[e.length - 1].isIntersecting; }).observe(c); }
  function tick(now) {
    live.forEach(function (o) { var m = o.c.getAttribute('data-bot'); if (!m || !o.on) return; if (m !== o.m) { o.m = m; o.at = now; } draw(o.x, m, now - o.at); });
    requestAnimationFrame(tick);
  }
  [].forEach.call(document.querySelectorAll('canvas[data-bot]'), add); requestAnimationFrame(tick);
  // One conversation, over and over: what the turning frame shows.
  var show = [['idle', 4600], ['listen', 2800], ['think', 2200], ['answer', 3800], ['more', 2200]], all = show.reduce(function (s, m) { return s + m[1]; }, 0);
  function story(now) { var t = now % all, i = 0; while (t >= show[i][1]) t -= show[i++][1]; return [show[i][0], t]; }
  return { draw: draw, story: story, still: still };
})();
