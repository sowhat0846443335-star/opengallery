// The turning frame in the hero, and the case that comes apart as you scroll.
(function () {
  var N = 48, PICS = ['sunset', 'flowers', 'logo'], M = 36;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var load = function (src) { var i = new Image(); i.decoding = 'async'; i.src = src; return i; };
  var ready = function (i) { return i && i.complete && i.naturalWidth; };
  function draw(c, i) {
    if (!ready(i)) return false;
    var x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); return true;
  }

  // Case colour: every picture of the case on the page follows it.
  var colour = 'white', paint = [];
  var picks = [].slice.call(document.querySelectorAll('[data-pick]'));
  function setColour(c) {
    colour = c;
    picks.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pick') === c); });
    [].forEach.call(document.querySelectorAll('[data-shot]'), function (i) { i.src = 'seq/' + c + '/' + i.getAttribute('data-shot') + '.webp'; });
    paint.forEach(function (f) { f(); });
  }
  picks.forEach(function (b) { b.addEventListener('click', function () { setColour(b.getAttribute('data-pick')); }); });

  // Hero: the picture on the screen changes only while the back is turned to you.
  var box = document.getElementById('spin'), cv = box.querySelector('canvas');
  var thumb = document.getElementById('pic-img');
  var body = 'white';
  var name = function (p, f, c) { return 'seq/' + (c || body) + '/s' + (f > 12 && f < 36 ? 'b' : p) + two(f) + '.webp'; };
  var cache = {}, get = function (p, f, c) { var n = name(p, f, c); if (!cache[n]) { cache[n] = load(n); cache[n].onerror = function () { delete cache[n]; }; } return cache[n]; };  // a failed picture is asked for again
  var pos = 5, pic = 0, want = 0, rush = 0, vel = 0, drag = null, seen = true, last = 0, turned = false;
  for (var f = 0; f < N; f++) get(0, f);
  function rest() { for (var p = 0; p < 3; p++) for (var f = 0; f < N; f++) get(p, f); }
  addEventListener('load', rest);
  // Load a colour starting from the pose on show, so the case changes while it keeps turning.
  var wait = 0;
  function fetchTurn(c) { for (var k = 0; k < N; k++) get(pic, at(k), c); }
  function at(k) { return (((Math.floor(pos) + k) % N) + N) % N; }
  function repaint() {
    if (body === colour) return;
    fetchTurn(colour);
    for (var k = 0; k < (still ? 1 : 8); k++) if (!ready(get(pic, at(k), colour))) { clearTimeout(wait); wait = setTimeout(repaint, 60); return; }
    body = colour; show(); setTimeout(rest, 1500);
  }
  picks.forEach(function (b) {
    ['pointerenter', 'focus'].forEach(function (n) { b.addEventListener(n, function () { fetchTurn(b.getAttribute('data-pick')); }); });
  });
  paint.push(repaint);

  function choose(step) {
    want = (want + step + PICS.length) % PICS.length;
    thumb.src = 'img/screen-' + PICS[want] + '.png';
    if (still) { pic = want; pos = 5; show(); } else rush = 1;
  }
  function show() {
    var f = ((Math.floor(pos) % N) + N) % N, back = f > 12 && f < 36;
    if (back && !turned) {
      turned = true;
      if (!rush) { want = (pic + 1) % PICS.length; thumb.src = 'img/screen-' + PICS[want] + '.png'; }
      pic = want;
    }
    if (!back) { if (turned) rush = 0; turned = false; }
    var i = get(pic, f);
    if (!draw(cv, i)) i.onload = function () { if (still) draw(cv, i); };
  }
  function tick(t) {
    var dt = Math.min(60, t - last); last = t;
    if (seen && !drag) {
      vel *= Math.pow(.94, dt / 16);
      pos += dt / 1000 * (rush ? 44 : 5.2) + vel * dt / 16;
      show();
    }
    requestAnimationFrame(tick);
  }
  box.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, p: pos }; vel = 0; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = drag.p + (e.clientX - drag.x) / 11; vel = Math.max(-1.2, Math.min(1.2, p - pos)); pos = p; show();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { drag = null; }); });
  document.getElementById('prev').addEventListener('click', function () { choose(-1); });
  document.getElementById('next').addEventListener('click', function () { choose(1); });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(box);
  show();
  if (!still) requestAnimationFrame(tick);

  // Taken apart: scroll position picks the frame.
  var sec = document.getElementById('case'), cx = sec.querySelector('canvas'), bar = sec.querySelector('.bar i');
  var items = [].slice.call(sec.querySelectorAll('.parts li')), sets = {}, xs = null, goal = 0, now = -1, busy = false;
  function start() {
    if (!sets[colour]) {
      var set = sets[colour] = [];
      for (var i = 0; i < M; i++) { set[i] = load('seq/' + colour + '/x' + two(i) + '.webp'); set[i].onload = kick; }
    }
    xs = sets[colour];
  }
  paint.push(function () { if (xs) { start(); kick(); } });
  function step() {
    now += (goal - now) * (still ? 1 : .18);
    if (Math.abs(goal - now) < .002) now = goal;
    for (var k = Math.round(now * (M - 1)); k > 0 && !ready(xs[k]); k--);
    draw(cx, xs[k]);
    bar.style.transform = 'scaleY(' + now + ')';
    var on = Math.min(items.length - 1, Math.floor(now * items.length));
    items.forEach(function (li, i) { li.className = i === on ? 'on' : ''; });
    if (now !== goal) requestAnimationFrame(step); else busy = false;
  }
  function kick() { if (xs && !busy) { busy = true; requestAnimationFrame(step); } }
  function measure() {
    var r = sec.getBoundingClientRect(), room = r.height - innerHeight;
    if (r.top < innerHeight * 2 && r.bottom > 0) start();
    // the last tenth holds the finished view
    goal = Math.max(0, Math.min(1, -r.top / (room * .9)));
    if (now < 0) now = goal;
    kick();
  }
  addEventListener('scroll', measure, { passive: true }); addEventListener('resize', measure); measure();
})();
