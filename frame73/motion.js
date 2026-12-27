// The turning frame in the hero.
(function () {
  var N = 48, PICS = ['autumn', 'sunset', 'logo'];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var load = function (src) { var i = new Image(); i.decoding = 'async'; i.src = src; return i; };
  var ready = function (i) { return i && i.complete && i.naturalWidth; };
  function draw(c, i) {
    if (!ready(i)) return false;
    var x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); return true;
  }

  // Hero: the picture on the screen changes only while the back is turned to you.
  var box = document.getElementById('spin'), cv = box.querySelector('canvas');
  var thumb = document.getElementById('pic-img');
  var name = function (p, f) { return 'seq/s' + (f > 12 && f < 36 ? 'b' : p) + two(f) + '.webp'; };
  var cache = {}, get = function (p, f) { var n = name(p, f); if (!cache[n]) { cache[n] = load(n); cache[n].onerror = function () { delete cache[n]; }; } return cache[n]; };  // a failed picture is asked for again
  var pos = 5, pic = 0, want = 0, rush = 0, vel = 0, drag = null, seen = true, last = 0, turned = false;
  for (var f = 0; f < N; f++) get(0, f);
  function rest() { for (var p = 0; p < 3; p++) for (var f = 0; f < N; f++) get(p, f); }
  addEventListener('load', rest);
  function choose(step) {
    want = (want + step + PICS.length) % PICS.length;
    thumb.src = 'img/pic-' + PICS[want] + '.png';
    if (still) { pic = want; pos = 5; show(); } else rush = 1;
  }
  // The AI's face, laid over the small screen of the picture on show. Thin strips keep the perspective true.
  var lcd = document.createElement('canvas'), lx = lcd.getContext('2d'); lcd.width = lcd.height = 240;
  function face(f) {
    var q = window.OG_QUAD[f]; if (!q) return;
    var wide = Math.hypot(q[2] - q[0], q[3] - q[1]); if (wide < 14) return;
    var m = OGBot.story(performance.now()), x = cv.getContext('2d'), n = 12; OGBot.draw(lx, still ? 'idle' : m[0], m[1]);
    var mix = function (a, b, k) { return a + (b - a) * k; };
    for (var i = 0; i < n; i++) {
      var a = i / n, b = (i + 1) / n, tx = mix(q[0], q[2], a), ty = mix(q[1], q[3], a), ux = mix(q[0], q[2], b), uy = mix(q[1], q[3], b), dx = mix(q[6], q[4], a), dy = mix(q[7], q[5], a), w = 240 / n;
      x.setTransform((ux - tx) / w, (uy - ty) / w, (dx - tx) / 240, (dy - ty) / 240, tx, ty);
      x.drawImage(lcd, i * w, 0, Math.min(w + 1, 240 - i * w), 240, 0, 0, Math.min(w + 1, 240 - i * w), 240);
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  function show() {
    var f = ((Math.floor(pos) % N) + N) % N, back = f > 12 && f < 36;
    if (back && !turned) {
      turned = true;
      if (!rush) { want = (pic + 1) % PICS.length; thumb.src = 'img/pic-' + PICS[want] + '.png'; }
      pic = want;
    }
    if (!back) { if (turned) rush = 0; turned = false; }
    var i = get(pic, f);
    if (draw(cv, i)) face(f); else i.onload = function () { if (still && draw(cv, i)) face(f); };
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

})();
