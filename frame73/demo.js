// The button demo and the position demo: the same results as the frame, only faster.
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); }, all = function (q) { return [].slice.call(document.querySelectorAll(q)); };
  var en = function () { return document.documentElement.getAttribute('data-lang') === 'en' ? 1 : 0; };
  var pics = ['autumn', 'sunset', 'logo'], at = 0, pet = false, chat = false, off = false, timers = [], drawing = false, said = null;
  var big = $('#demo .big-scr'), pic = $('#demo .big-scr img'), small = $('#demo .small-scr img'), now = $('#now-img'), say = $('#now-say');
  var bots = [$('#demo .small-scr canvas'), $('#now-bot')], MOOD = { pet: 'pet', 'ai-listen': 'listen', 'ai-think': 'think', 'ai-answer': 'answer', 'ai-more': 'more' };
  function screen(lcd, th, e) {
    var m = MOOD[lcd] || ''; bots.forEach(function (c) { c.setAttribute('data-bot', m); c.hidden = !m; }); small.hidden = now.hidden = !!m;
    if (!m) small.src = now.src = 'img/lcd-' + lcd + '.png'; said = [th, e]; say.textContent = said[en()]; }
  function rest() { if (off) screen('off', 'ปิดเครื่องแล้ว รูปบนจอใหญ่ยังอยู่', 'Turned off. The large picture stays on'); else if (pet) screen('pet', 'โหมด pet: ตาขยับและตอบสนองเมื่อเขย่ากรอบ', 'Pet mode: the eyes move and react when you shake the frame'); else screen('ready', 'พร้อมใช้งาน', 'Ready'); }
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function turn(step) {
    drawing = true; at = (at + step + 3) % 3; big.classList.add('flash');
    screen('drawing', step > 0 ? 'กำลังวาดรูปถัดไป' : 'กำลังวาดรูปก่อนหน้า', step > 0 ? 'Drawing the next picture' : 'Drawing the previous picture');
    later(750, function () { pic.src = 'img/pic-' + pics[at] + '.png'; });
    later(1500, function () { big.classList.remove('flash'); drawing = false; rest(); });
  }
  function press(key, act) {
    if (drawing) return;
    clear();
    if (key === 'PWR') {
      if (act === 'double') { off = true; pet = chat = false; rest(); }
      else if (off) { off = false; screen('off', 'กำลังเปิดเครื่อง', 'Starting up'); later(1200, rest); }
      else { rest(); say.textContent = (said = ['เครื่องเปิดอยู่แล้ว กด 2 ครั้งเพื่อปิด', 'It is already on. Press twice to turn it off'])[en()]; }
      return;
    }
    if (off) { screen('off', 'เครื่องปิดอยู่ กดปุ่มสีแดง 1 ครั้งเพื่อเปิด', 'The frame is off. Press the red button once to turn it on'); return; }
    if (act === 'tap') { if (chat) { chat = false; rest(); say.textContent = (said = ['จบการคุยแล้ว', 'The chat has ended'])[en()]; } else turn(key === 'G4' ? -1 : 1); }
    else if (act === 'double') { pet = !pet; chat = false; rest(); }
    else if (key === 'A') { chat = false; screen('listen', 'กำลังฟังคำสั่ง เช่น “วาดรูปแมวใส่หมวกอวกาศ”', 'Listening for a command, such as “draw a cat”'); later(3200, rest); }
    else {
      chat = true; screen('ai-listen', 'กำลังฟัง พูดได้ไม่เกิน 20 วินาที', 'Listening, for up to 20 seconds');
      later(1700, function () { screen('ai-think', 'ปล่อยปุ่มแล้ว AI กำลังคิด', 'Button released: the AI is thinking'); });
      later(3100, function () { screen('ai-answer', 'AI กำลังตอบ', 'The AI is answering'); });
      later(5000, function () { screen('ai-more', 'กดค้างเพื่อคุยต่อ หรือแตะปุ่มไหนก็ได้เพื่อจบ', 'Hold to keep talking, or tap any button to end'); });
    }
  }
  all('[data-act]').forEach(function (b) { b.addEventListener('click', function () { press(b.getAttribute('data-key'), b.getAttribute('data-act')); }); });
  rest();
  new MutationObserver(function () { say.textContent = said[en()]; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });

  // Positions. The small screen follows the frame; the large picture is only turned over when the frame is upside down.
  var angle = { up: 0, side: -90, down: 180 }, frame = $('.turn'), pb = $('#poser .big-scr'), pi = $('img', pb), ps = $('#poser .small-scr img'), poses = all('[data-pose]'), pt = [], flipped = false;
  poses.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-pose'), a = angle[p];
      pt.forEach(clearTimeout); pt = []; pb.classList.remove('flash');
      poses.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      frame.style.transform = 'rotate(' + a + 'deg)';
      pt.push(setTimeout(function () { ps.style.transform = 'rotate(' + -a + 'deg)'; }, 900));
      var over = p === 'side' ? flipped : p === 'down';
      if (over !== flipped) pt.push(setTimeout(function () {
        pb.classList.add('flash'); flipped = over;
        pt.push(setTimeout(function () { pi.style.transition = 'none'; pi.style.transform = over ? 'rotate(180deg)' : ''; }, 750), setTimeout(function () { pb.classList.remove('flash'); }, 1500));
      }, 1300));
    });
  });
})();
