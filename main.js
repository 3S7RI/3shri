(function () {
  'use strict';
  var root = document.documentElement;
  var descEl = document.querySelector('meta[name=description]');
  var ogTitle = document.querySelector('meta[property="og:title"]');
  var ogDesc = document.querySelector('meta[property="og:description"]');
  var meta = {
    ar: { title: document.title, desc: descEl ? descEl.content : '' },
    en: { title: root.getAttribute('data-title-en') || document.title, desc: root.getAttribute('data-desc-en') || (descEl ? descEl.content : '') }
  };
  var alts = Array.prototype.map.call(document.querySelectorAll('[data-alt-en]'), function (el) {
    return { el: el, ar: el.alt, en: el.getAttribute('data-alt-en') };
  });
  var labels = Array.prototype.map.call(document.querySelectorAll('[data-aria-label-en]'), function (el) {
    return { el: el, ar: el.getAttribute('aria-label') || '', en: el.getAttribute('data-aria-label-en') };
  });

  function apply(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = meta[lang].title;
    if (descEl) descEl.content = meta[lang].desc;
    if (ogTitle) ogTitle.content = meta[lang].title;
    if (ogDesc) ogDesc.content = meta[lang].desc;
    alts.forEach(function (a) { a.el.alt = a[lang]; });
    labels.forEach(function (l) { l.el.setAttribute('aria-label', l[lang]); });
  }

  // Keep the reader on the same spot: remember how far into the current section they are.
  function toggle() {
    var blocks = document.querySelectorAll('main > section, main > article, footer');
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
  var yEn = document.getElementById('year-en');
  var yAr = document.getElementById('year-ar');
  if (yEn) yEn.textContent = year;
  if (yAr) yAr.textContent = String(year).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });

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
