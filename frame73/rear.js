// Back of the frame: the stand folds, the battery door comes off. Pictures: k00-k12 stand, f01-f18 door with the stand folded, o01-o18 with it open.
(function () {
  var cv = document.getElementById('rear'), x = cv.getContext('2d'), LEG = 12, DOOR = 18, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bLeg = document.getElementById('b-leg'), bDoor = document.getElementById('b-door'), pics = {}, asked = false;
  var leg = LEG, door = 0, wantLeg = LEG, wantDoor = 0, running = false, last = 0;     // now / wanted, in pictures
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  function name() { var d = Math.round(door), k = Math.round(leg); return d ? (k ? 'o' : 'f') + two(d) : 'k' + two(k); }
  function get(n) { var i = pics[n]; if (!i) { i = pics[n] = new Image(); i.decoding = 'async'; i.onload = function () { if (name() === n) paint(); }; i.onerror = function () { delete pics[n]; }; i.src = 'seq/' + n + '.webp'; } return i; }
  function paint() { var i = get(name()); if (i.complete && i.naturalWidth) { x.clearRect(0, 0, cv.width, cv.height); x.drawImage(i, 0, 0); } }
  function all() { if (asked) return; asked = true; for (var k = 0; k <= LEG; k++) get('k' + two(k)); for (var d = 1; d <= DOOR; d++) { get('o' + two(d)); get('f' + two(d)); } }
  function to(v, goal, by) { return v < goal ? Math.min(goal, v + by) : Math.max(goal, v - by); }
  function step(t) {
    var dt = Math.min(50, t - last) / 1000; last = t;
    // the stand only moves with the door on: the door closes first, then opens again
    if (leg !== wantLeg) { if (door > 0) door = to(door, 0, dt * 22); else leg = to(leg, wantLeg, dt * 13); }
    else door = to(door, wantDoor, dt * 11);
    paint();
    if (leg !== wantLeg || door !== wantDoor) requestAnimationFrame(step); else running = false;
  }
  function go() {
    bLeg.setAttribute('aria-pressed', wantLeg > 0); bDoor.setAttribute('aria-pressed', wantDoor > 0); all();
    if (still) { leg = wantLeg; door = wantDoor; paint(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  }
  bLeg.addEventListener('click', function () { wantLeg = wantLeg ? 0 : LEG; go(); });
  bDoor.addEventListener('click', function () { wantDoor = wantDoor ? 0 : DOOR; go(); });
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { all(); o.disconnect(); } }, { rootMargin: '900px' }).observe(cv);
  paint();
})();
