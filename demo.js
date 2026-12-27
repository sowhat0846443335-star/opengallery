// Picture demo: the buttons do what the frame's own buttons do, only faster.
(function () {
  var pics = ['sunset', 'flowers', 'logo'], at = 0;
  var box = document.getElementById('scr'), img = document.getElementById('scr-img');
  var say = document.getElementById('scr-say'), busy = false;
  var alt = {
    sunset: ['ภาพตัวอย่าง พระอาทิตย์ตกหลังภูเขา', 'Sample picture: sunset behind mountains'],
    flowers: ['ภาพตัวอย่าง ดอกไม้ในกระถาง', 'Sample picture: flowers in a pot'],
    logo: ['โลโก้ OpenGallery', 'The OpenGallery logo'],
    talk: ['หน้าจอคุยกับ AI: กดค้างเพื่อคุยต่อ', 'The AI chat screen: hold to keep talking']
  };
  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'th'; }
  function show(name) {
    if (busy) return;
    busy = true;
    box.classList.add('flash');
    setTimeout(function () {
      img.src = 'img/screen-' + (name === 'talk' ? 'talk-' + lang() : name) + '.png';
      img.alt = say.textContent = alt[name][lang() === 'en' ? 1 : 0];
    }, 750);
    setTimeout(function () { box.classList.remove('flash'); busy = false; }, 1500);
  }
  document.getElementById('k-boot').addEventListener('click', function () {
    if (!busy) { at = (at + 1) % pics.length; show(pics[at]); }
  });
  document.getElementById('k-pwr').addEventListener('click', function () { show('talk'); });
})();
