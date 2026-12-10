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
     ヘッダー：ファーストビューを過ぎたら背景をつける
     ------------------------------------------------------------------ */
  (function scroll() {
    var ticking = false;
    function update() {
      ticking = false;
      if (header && hero) header.classList.toggle('is-scrolled', window.scrollY > hero.offsetHeight * 0.7);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();

  /* ------------------------------------------------------------------
     動画：画面に入っている間だけ再生する
     ------------------------------------------------------------------ */
  (function videos() {
    var list = $$('.js-video');
    if (!list.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      list.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '25% 0px 25% 0px' });
    list.forEach(function (v) { v.muted = true; io.observe(v); });
  })();

  /* ------------------------------------------------------------------
     右のメニュー：いま見ている区画に印をつける
     ------------------------------------------------------------------ */
  (function spy() {
    var links = $$('.side a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-current'); });
        var a = map[entry.target.id];
        if (a) a.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { io.observe(s); });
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
    $$('a[data-tab]').forEach(function (a) {
      a.addEventListener('click', function () {
        var b = document.getElementById(a.dataset.tab);
        if (b) select(b);
      });
    });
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
        var el = entry.target;
        el.style.setProperty('--d', (shown * 0.06) + 's');
        io.unobserve(el);
        shown++;
        var img = el.classList.contains('js-curtain') && $('img', el);
        /* 写真は読み込みが終わってから開く */
        if (img && !img.complete) {
          var open = function () { el.classList.add('is-in'); };
          img.addEventListener('load', open, { once: true });
          img.addEventListener('error', open, { once: true });
        } else {
          el.classList.add('is-in');
        }
      });
    }, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
    targets.forEach(function (el) { io.observe(el); });
  })();
})();
