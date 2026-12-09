/**
 * SUPPA CO — global animation system (GSAP + ScrollTrigger + Lenis).
 *
 * Declarative hooks usable on any page:
 *   data-reveal="up|fade|mask|clip"   reveal once when entering the viewport
 *   data-split                        word-by-word headline reveal (keeps inner <em>)
 *   data-parallax="-12"               vertical parallax in % (negative = slower)
 *   data-marquee                      scroll-scrubbed horizontal drift
 * Homepage scenes: hero, showcase (horizontal pin), story (pinned sequence), final.
 * Respects prefers-reduced-motion: no smooth scroll, no pinning, content shown statically.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function init() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) { html.classList.remove('js-motion'); staticStory(); return; }
    gsap.registerPlugin(ST);

    if (reduce) {
      html.classList.remove('js-motion');
      staticStory();
      html.classList.add('motion-ready');
      return;
    }

    /* ── Smooth scroll ─────────────────────────────── */
    if (window.Lenis) {
      var lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
      window.SUPPA_LENIS = lenis;
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a) return;
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var el = document.getElementById(id.slice(1));
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: id === '#inquiry' ? -100 : 0, duration: 1.4 });
        history.replaceState(null, '', id);
      });
    }

    splitWords();
    reveals(gsap);
    parallax(gsap);
    marquee(gsap);
    hero(gsap, ST);
    showcase(gsap, ST);
    story(gsap, ST);
    finalScene(gsap);
    anatomy(gsap);
    headerProgress(ST);

    html.classList.add('motion-ready');
    window.addEventListener('load', function () { ST.refresh(); });
    window.addEventListener('suppa:theme', function () { ST.refresh(); });
  }

  /* ── Split headline words, preserving inline elements ─── */
  function splitWords() {
    $$('[data-split]').forEach(function (root) {
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var parts = n.textContent.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (p) {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'split-word';
              var i = document.createElement('span'); i.textContent = p; w.appendChild(i); frag.appendChild(w);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1 && !n.classList.contains('split-word')) walk(n);
        });
      })(root);
      root.setAttribute('aria-label', root.textContent.replace(/\s+/g, ' ').trim());
    });
  }

  function reveals(gsap) {
    $$('[data-split]').forEach(function (el) {
      gsap.from($$('.split-word > span', el), {
        yPercent: 110, rotate: 2, duration: 1.15, ease: 'expo.out', stagger: 0.045,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
    $$('[data-reveal]').forEach(function (el) {
      var type = el.getAttribute('data-reveal');
      var st = { trigger: el, start: 'top 88%', once: true };
      if (type === 'mask') gsap.to(el, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: st });
      else if (type === 'clip') gsap.to(el, { clipPath: 'inset(0 0 0 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: st });
      else if (type === 'fade') gsap.to(el, { opacity: 1, duration: 1.2, ease: 'power2.out', scrollTrigger: st });
      else gsap.fromTo(el, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: st });
    });
  }

  function parallax(gsap) {
    $$('[data-parallax]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-parallax')) || 10;
      gsap.fromTo(el, { yPercent: -v / 2 }, {
        yPercent: v / 2, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  function marquee(gsap) {
    $$('[data-marquee]').forEach(function (el) {
      gsap.to(el, { xPercent: -28, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ── 01 Hero ─────────────────────────────────────── */
  function hero(gsap, ST) {
    var root = $('[data-hero]');
    if (!root) return;
    var photo = $('[data-hero-photo]', root);
    var smokes = $$('[data-hero-smoke]', root);
    var content = $('[data-hero-content]', root);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(photo, { scale: 1.18, opacity: 0, duration: 2.4, ease: 'power3.out' }, 0)
      .from(smokes, { opacity: 0, duration: 3 }, 0.2)
      .from($$('.hero-title .line > span', root), { yPercent: 115, duration: 1.5, stagger: 0.12 }, 0.5)
      .from($$('[data-hero-in]', root), { y: 28, opacity: 0, duration: 1.3, stagger: 0.1 }, 0.95);

    // Scroll-out: camera push + content lift
    gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
      .to(content, { yPercent: -18, opacity: 0, ease: 'none' }, 0)
      .to(photo, { scale: 1.12, yPercent: 6, ease: 'none' }, 0);

    // Pointer parallax for the layered (DOM) scene
    var mx = 0, my = 0;
    var qx = gsap.quickTo(photo, 'x', { duration: 1.6, ease: 'power3.out' });
    var qy = gsap.quickTo(photo, 'y', { duration: 1.6, ease: 'power3.out' });
    var sq = smokes.map(function (s) { return [gsap.quickTo(s, 'x', { duration: 2.4, ease: 'power3.out' }), gsap.quickTo(s, 'y', { duration: 2.4, ease: 'power3.out' })]; });
    root.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5;
      qx(mx * -18); qy(my * -12);
      sq.forEach(function (q, i) { q[0](mx * (40 + i * 30)); q[1](my * (20 + i * 10)); });
    });

    // Real-time WebGL layer on capable desktops only (loaded on demand)
    var canvas = $('[data-hero-gl]', root);
    var capable = window.matchMedia('(min-width: 1024px) and (hover: hover)').matches
      && (!navigator.deviceMemory || navigator.deviceMemory >= 4)
      && !(navigator.connection && navigator.connection.saveData);
    if (!canvas || !capable) return;
    var progress = 0;
    ST.create({ trigger: root, start: 'top top', end: 'bottom top', onUpdate: function (s) { progress = s.progress; } });
    var img = $('img', photo);
    var start = function () {
      import('/assets/js/hero-gl.js').then(function (m) {
        m.initHeroGL(canvas, {
          photoUrl: img.currentSrc || img.src,
          getScroll: function () { return progress; },
          onReady: function () {
            canvas.style.opacity = '1';
            gsap.to([photo].concat(smokes), { opacity: 0, duration: 1.6, ease: 'power2.out', onComplete: function () { photo.style.visibility = 'hidden'; } });
          },
        });
      }).catch(function (err) { console.warn('[hero] WebGL layer skipped:', err && err.message); });
    };
    ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600);
  }

  /* ── 03 Product showcase: horizontal pin on desktop ─── */
  function showcase(gsap, ST) {
    var section = $('[data-showcase]');
    if (!section) return;
    var pin = $('[data-showcase-pin]', section);
    var track = $('[data-showcase-track]', section);
    var bar = $('[data-showcase-progress]', section);
    var count = $('[data-showcase-count]', section);
    var total = $$('[data-panel]', track).filter(function (p) { return p.querySelector('[data-panel-text]'); }).length || 1;
    var panels = $$('[data-panel]', track);
    var word = $('[data-showcase-word]', section);
    var currentTone = -1;
    // Product atmosphere: the whole section takes on the tone of the product on stage.
    function setTone(i) {
      i = Math.max(0, Math.min(panels.length - 1, i));
      if (i === currentTone) return;
      currentTone = i;
      section.style.backgroundColor = panels[i].getAttribute('data-tone') || '#080808';
      if (word) {
        word.classList.add('is-swapping');
        clearTimeout(word._t);
        word._t = setTimeout(function () { word.textContent = panels[i].getAttribute('data-word') || ''; word.classList.remove('is-swapping'); }, 380);
      }
    }
    setTone(0);
    // Touch / tablet: native scroll-snap carousel → observe which panel is centred.
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (window.innerWidth >= 1024) return;
        entries.forEach(function (e) { if (e.isIntersecting) setTone(panels.indexOf(e.target)); });
      }, { root: track, threshold: 0.6 });
      panels.forEach(function (p) { io.observe(p); });
    }

    gsap.matchMedia().add('(min-width: 1024px)', function () {
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pin, pin: true, start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (s) {
            if (bar) bar.style.transform = 'scaleX(' + s.progress + ')';
            if (count) count.textContent = String(Math.min(total, Math.floor(s.progress * total * 0.999) + 1)).padStart(2, '0');
            setTone(Math.floor(s.progress * panels.length * 0.999));
          },
        },
      });
      $$('[data-panel]', track).forEach(function (panel) {
        var par = $('[data-panel-parallax]', panel);
        if (par) gsap.fromTo(par, { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        var det = $('[data-panel-detail]', panel);
        if (det) gsap.fromTo(det, { y: 70 }, { y: -50, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        var txt = $('[data-panel-text]', panel);
        if (txt) gsap.from(txt.children, { opacity: 0, x: 60, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 78%', toggleActions: 'play none none reverse' } });
      });
      return function () { gsap.set(track, { clearProps: 'transform' }); };
    });
  }

  /* ── 04 Story: pinned seven-step sequence ─────────── */
  function staticStory() {
    var s = $('[data-story]');
    if (s) s.classList.add('is-static');
  }

  function story(gsap, ST) {
    var root = $('[data-story]');
    if (!root) return;
    var stage = $('[data-story-stage]', root);
    var F = function (n) { return $('[data-frame="' + n + '"]', root); };
    var C = function (n) { return $('[data-step="' + n + '"]', root); };
    var rail = $$('.story-rail span', root);
    var smoke = $('[data-story-smoke]', root);
    var final = $('[data-story-final]', root);
    var imgOf = function (n) { return $('img', F(n)); };

    gsap.set([F(2), F(3), F(4), F(5), F(6)], { autoAlpha: 0 });
    gsap.set([C(2), C(3), C(4), C(5), C(6)], { autoAlpha: 0, y: 40 });
    gsap.set(final, { autoAlpha: 0 });
    gsap.set(rail[0], { backgroundColor: 'rgb(220,165,44)' });

    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: stage, pin: true, start: 'top top', end: function () { return '+=' + window.innerHeight * 5.2; }, scrub: 0.9, anticipatePin: 1 },
    });
    var swap = function (from, to, at) {
      tl.to(C(from), { autoAlpha: 0, y: -40, duration: 0.35 }, at)
        .to(C(to), { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.25)
        .to(rail[to - 1], { backgroundColor: 'rgb(220,165,44)', duration: 0.2 }, at + 0.2);
    };

    // 1 → wide composition settles
    tl.fromTo(imgOf(1), { scale: 1.12 }, { scale: 1, duration: 1, ease: 'none' }, 0);
    // 2 → slow camera approach (horizontal wipe in, then push)
    tl.fromTo(F(2), { autoAlpha: 1, clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 0.8 }, 1);
    tl.fromTo(imgOf(2), { scale: 1 }, { scale: 1.3, duration: 1.8, ease: 'none' }, 1);
    swap(1, 2, 1);
    // 3 → extreme close-up (zoom through)
    tl.fromTo(F(3), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 2.2);
    tl.fromTo(imgOf(3), { scale: 1.6 }, { scale: 1.08, duration: 1.4, ease: 'power1.out' }, 2.2);
    swap(2, 3, 2.2);
    // 4 → slicing: vertical knife-like cut
    tl.fromTo(F(4), { autoAlpha: 1, clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.8, ease: 'expo.inOut' }, 3.4);
    tl.fromTo(imgOf(4), { scale: 1.15, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 1.2, ease: 'none' }, 3.4);
    swap(3, 4, 3.4);
    // 5 → smoke-filled transition
    tl.fromTo(smoke, { autoAlpha: 0, scale: 1.4 }, { autoAlpha: 0.95, scale: 1.15, duration: 0.7 }, 4.5);
    tl.set(F(5), { autoAlpha: 1 }, 4.95);
    tl.fromTo(imgOf(5), { scale: 1.25, filter: 'brightness(0.6)' }, { scale: 1.05, filter: 'brightness(1)', duration: 1.1, ease: 'none' }, 4.95);
    tl.to(smoke, { autoAlpha: 0.25, scale: 1.3, duration: 0.8 }, 5.2);
    swap(4, 5, 4.7);
    // 6 → product composition: circular reveal (the brand's circle)
    tl.fromTo(F(6), { autoAlpha: 1, clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: 0.9, ease: 'expo.inOut' }, 6.1);
    tl.to(smoke, { autoAlpha: 0, duration: 0.6 }, 6.2);
    swap(5, 6, 6.1);
    // 7 → final brand statement
    tl.to(final, { autoAlpha: 1, duration: 0.6 }, 7.3);
    tl.fromTo($('[data-story-logo]', root), { scale: 0.88, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'expo.out' }, 7.45);
    tl.to(rail[6], { backgroundColor: 'rgb(220,165,44)', duration: 0.2 }, 7.3);
    tl.to({}, { duration: 0.6 }); // hold
  }

  /* ── 13 Final brand moment ───────────────────────── */
  function finalScene(gsap) {
    var media = $('[data-final-media]');
    if (!media) return;
    gsap.fromTo(media, { clipPath: 'inset(18% 12% 18% 12%)', scale: 0.92 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-final]', start: 'top bottom', end: 'center center', scrub: true },
    });
  }

  /* ── 05a Anatomy: photo rises, points pop in sequence ── */
  function anatomy(gsap) {
    var root = $('[data-anatomy]');
    if (!root) return;
    var fig = $('[data-anat-figure]', root);
    var st = { trigger: fig, start: 'top 75%', once: true };
    gsap.fromTo(fig, { clipPath: 'inset(12% 18% 12% 18% round 999px)', scale: 0.94 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: st });
    gsap.from($$('[data-anat-dot]', root), { scale: 0, opacity: 0, duration: 0.8, ease: 'back.out(2.2)', stagger: 0.14, delay: 1.1, scrollTrigger: st });
    gsap.from($$('[data-anat-item]', root), { opacity: 0, x: function (i, el) { return el.closest('[data-anat-list]') === $$('[data-anat-list]', root)[0] ? -40 : 40; }, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 0.6, scrollTrigger: st });
  }

  /* ── Header: page progress line ──────────────────── */
  function headerProgress(ST) {
    var bar = $('[data-header-progress]');
    if (!bar) return;
    ST.create({ start: 0, end: 'max', onUpdate: function (s) { bar.style.setProperty('--p', s.progress.toFixed(4)); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
