(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var hero = $('.hero');
  var header = $('#header');

  /* ファーストビューの登場 */
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-loaded'); }); });

  /* ------------------------------------------------------------------
     スクロール：アーチ窓を画面いっぱいに広げる／ヘッダーの切り替え
     ------------------------------------------------------------------ */
  (function scroll() {
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      if (hero && !reduceMotion) {
        var range = hero.offsetHeight - window.innerHeight;
        var p = range > 0 ? Math.min(Math.max(y / range, 0), 1) : 0;
        // 動き始めと終わりをなめらかに
        p = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        hero.style.setProperty('--p', p.toFixed(4));
      }
      if (header && hero) header.classList.toggle('is-scrolled', y > hero.offsetHeight - window.innerHeight * 0.4);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  /* ------------------------------------------------------------------
     アーチ窓の写真切り替え
     ------------------------------------------------------------------ */
  (function slides() {
    var items = $$('.hero__slide');
    if (items.length < 2) return;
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
      items[index].classList.remove('is-active');
      items[next].classList.add('is-active');
      index = next;
    }, 6000);
  })();

  /* ------------------------------------------------------------------
     メニュー
     ------------------------------------------------------------------ */
  (function menu() {
    var menu = $('#menu');
    var btn = $('.menu-btn');
    if (!menu || !btn) return;
    var label = $('.menu-btn__label', btn);
    $$('.menu__list li', menu).forEach(function (li, i) { li.style.setProperty('--i', i); });
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;

    function setOpen(open) {
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      menu.inert = !open;
      document.body.classList.toggle('is-menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? '閉じる' : 'メニュー';
    }
    btn.addEventListener('click', function () { setOpen(!menu.classList.contains('is-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  })();

  /* ------------------------------------------------------------------
     会場マップ／アクセスのタブ
     ------------------------------------------------------------------ */
  (function tabs() {
    var btns = $$('.tabs__btn');
    if (!btns.length) return;
    function select(btn, focus) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) btn.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        select(btns[n], true);
      });
    });
  })();

  /* ------------------------------------------------------------------
     スクロールで表示
     ------------------------------------------------------------------ */
  (function reveal() {
    var targets = $$('.js-up, .js-curtain, .chapter');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      targets.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.setProperty('--d', (shown * 0.12) + 's');
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
        shown++;
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
  })();
})();
