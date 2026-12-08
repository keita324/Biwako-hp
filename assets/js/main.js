(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ファーストビューの登場 */
  var hero = $('.hero');
  if (hero) requestAnimationFrame(function () { hero.classList.add('is-loaded'); });

  /* ------------------------------------------------------------------
     ファーストビューの写真切り替え
     ------------------------------------------------------------------ */
  (function slides() {
    var items = $$('.hero__slide');
    var bars = $$('.hero__bars i');
    var count = $('.hero__count b');
    if (items.length < 2) return;
    // 2枚目以降はページ表示後に読み込む
    window.addEventListener('load', function () {
      items.forEach(function (el) {
        var img = $('img', el);
        if (img && img.dataset.src) img.src = img.dataset.src;
      });
    });
    if (reduceMotion) return;
    var index = 0;
    setInterval(function () {
      if (document.hidden) return;
      var next = (index + 1) % items.length;
      var img = $('img', items[next]);
      if (!img || !img.complete || !img.naturalWidth) return;
      var current = items[index];
      current.classList.add('is-leaving');
      current.classList.remove('is-active');
      items[next].classList.add('is-active');
      setTimeout(function () { current.classList.remove('is-leaving'); }, 2600);
      bars.forEach(function (b, i) {
        b.classList.toggle('is-active', i === next);
        b.classList.toggle('is-done', i < next);
      });
      if (count) count.textContent = ('0' + (next + 1)).slice(-2);
      index = next;
    }, 7000);
  })();

  /* ------------------------------------------------------------------
     見出しを1文字ずつ
     ------------------------------------------------------------------ */
  $$('.js-split').forEach(function (el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    Array.prototype.forEach.call(text, function (ch, i) {
      var s = document.createElement('span');
      s.className = 'char';
      s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--i', i);
      s.textContent = ch;
      el.appendChild(s);
    });
  });

  /* ------------------------------------------------------------------
     写真を横に流す（途切れないように複製）
     ------------------------------------------------------------------ */
  if (!reduceMotion) {
    $$('.gallery__track').forEach(function (track) {
      $$('.gallery__item', track).forEach(function (item) {
        var c = item.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      });
    });
    document.documentElement.classList.add('is-marquee');
  }

  /* ------------------------------------------------------------------
     スクロールで表示
     ------------------------------------------------------------------ */
  (function reveal() {
    var targets = $$('.js-reveal, .js-stagger, .js-split');
    $$('.js-stagger').forEach(function (list) {
      Array.prototype.forEach.call(list.children, function (c, i) { c.style.setProperty('--i', i); });
    });
    if (!('IntersectionObserver' in window) || reduceMotion) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty('--d', (shown * 0.1) + 's');
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
        shown++;
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
  })();

  /* ------------------------------------------------------------------
     写真のゆるやかな視差
     ------------------------------------------------------------------ */
  (function parallax() {
    var items = $$('.js-parallax');
    if (!items.length || reduceMotion) return;
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      items.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var center = r.top + r.height / 2 - vh / 2;
        img.style.transform = 'translate3d(0,' + (center * parseFloat(img.dataset.speed || 0.06)).toFixed(1) + 'px,0)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ------------------------------------------------------------------
     ヘッダー
     ------------------------------------------------------------------ */
  (function header() {
    var el = $('#header');
    if (!el) return;
    var ticking = false;
    function update() {
      ticking = false;
      el.classList.toggle('is-scrolled', window.scrollY > Math.min(window.innerHeight * 0.6, 420));
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ------------------------------------------------------------------
     メニュー：開閉と現在地
     ------------------------------------------------------------------ */
  (function nav() {
    var nav = $('#gnav');
    var btn = $('.menu-btn');
    var header = $('#header');
    if (!nav) return;
    $$('.gnav__list li', nav).forEach(function (li, i) { li.style.setProperty('--i', i); });

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      header.classList.toggle('is-open', open);
      document.body.classList.toggle('is-menu-open', open);
      if (btn) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      }
    }
    if (btn) btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    if (!('IntersectionObserver' in window)) return;
    var links = $$('.gnav__list a', nav);
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
        var a = map[entry.target.id];
        if (a) { a.classList.add('is-current'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id], .hero').forEach(function (s) { io.observe(s); });
  })();

  /* ------------------------------------------------------------------
     スマホ：最初のボタンが見えなくなったら下に固定ボタンを出す
     ------------------------------------------------------------------ */
  (function dock() {
    var dock = $('#dock');
    var heroCta = $('#heroCta');
    var closing = $('.closing');
    if (!dock || !heroCta || !('IntersectionObserver' in window)) return;
    var heroVisible = true, closingVisible = false;
    function update() { dock.classList.toggle('is-show', !heroVisible && !closingVisible); }
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(heroCta);
    if (closing) new IntersectionObserver(function (e) { closingVisible = e[0].isIntersecting; update(); }, { threshold: 0.3 }).observe(closing);
  })();
})();
