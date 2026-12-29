// Back of the frame: the battery door comes off. Pictures d00-d18.
(function () {
  var cv = document.getElementById('rear'), x = cv.getContext('2d'), DOOR = 18, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bDoor = document.getElementById('b-door'), pics = {}, asked = false, door = 0, want = 0, running = false, last = 0;
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  function name() { return 'd' + two(Math.round(door)); }
  function get(n) { var i = pics[n]; if (!i) { i = pics[n] = new Image(); i.decoding = 'async'; i.onload = function () { if (name() === n) paint(); }; i.onerror = function () { delete pics[n]; }; i.src = 'seq/' + n + '.webp'; } return i; }
  function paint() { var i = get(name()); if (i.complete && i.naturalWidth) { x.clearRect(0, 0, cv.width, cv.height); x.drawImage(i, 0, 0); } }
  function all() { if (asked) return; asked = true; for (var d = 0; d <= DOOR; d++) get('d' + two(d)); }
  function step(t) {
    var dt = Math.min(50, t - last) / 1000; last = t;
    door = door < want ? Math.min(want, door + dt * 11) : Math.max(want, door - dt * 11);
    paint();
    if (door !== want) requestAnimationFrame(step); else running = false;
  }
  bDoor.addEventListener('click', function () {
    want = want ? 0 : DOOR; bDoor.setAttribute('aria-pressed', want > 0); all();
    if (still) { door = want; paint(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  });
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { all(); o.disconnect(); } }, { rootMargin: '900px' }).observe(cv);
  paint();
})();
