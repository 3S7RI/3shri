(function () {
  'use strict';
  var root = document.documentElement;
  var meta = {
    ar: { title: document.title, desc: document.querySelector('meta[name=description]').content },
    en: { title: '3shri Developer | Apps, Games & Websites', desc: 'Independent developer in Egypt building websites, apps and games for clients. Message me on Telegram.' }
  };
  var alts = Array.prototype.map.call(document.querySelectorAll('[data-alt-en]'), function (el) {
    return { el: el, ar: el.alt, en: el.getAttribute('data-alt-en') };
  });

  function apply(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = meta[lang].title;
    document.querySelector('meta[name=description]').content = meta[lang].desc;
    alts.forEach(function (a) { a.el.alt = a[lang]; });
  }

  // Keep the reader on the same spot: remember how far into the current section they are.
  function toggle() {
    var blocks = document.querySelectorAll('main > section, footer');
    var current = null, ratio = 0;
    if (window.pageYOffset > 0) {
      for (var i = 0; i < blocks.length; i++) {
        var r = blocks[i].getBoundingClientRect();
        if (r.bottom > 70) { current = blocks[i]; ratio = r.top / r.height; break; }
      }
    }
    var lang = root.lang === 'ar' ? 'en' : 'ar';
    apply(lang);
    if (current) {
      var n = current.getBoundingClientRect();
      root.style.scrollBehavior = 'auto';
      window.scrollBy(0, n.top - ratio * n.height);
      root.style.scrollBehavior = '';
    }
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  apply(root.lang === 'en' ? 'en' : 'ar');
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-toggle]'), function (b) {
    b.addEventListener('click', toggle);
  });

  var year = new Date().getFullYear();
  document.getElementById('year-en').textContent = year;
  document.getElementById('year-ar').textContent = String(year).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });

  // Entrance: only elements still below the screen are hidden, so nothing visible ever blinks.
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.remove('wait');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
    if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('wait'); io.observe(el); }
  });
})();
