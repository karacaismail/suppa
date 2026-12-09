/* SUPPA CO — Double Smoke
   i18n (TR/EN), theme (dark/light), smoke canvas, product dialog, GSAP scenes */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------ i18n */
  var dict = {
    tr: {
      skip: 'İçeriğe geç', menu: 'Menü', scroll: 'Kaydırın',
      'nav.products': 'Ürünler', 'nav.cut': 'Kesim', 'nav.signature': 'İmza', 'nav.collection': 'Koleksiyon', 'nav.contact': 'İletişim',
      'hero.t1': 'DUMANIN', 'hero.t2': 'SANATI.', 'hero.sub': 'Zamanla işlenir. Dumanla tanımlanır.',
      'char.title': 'Etin karakteri',
      'p.antrikot.name': 'Dana Antrikot Füme', 'p.antrikot.alt': 'Smoked Beef Entrecôte',
      'p.antrikot.desc': 'File sarımlı, dumanla bronzlaşmış bir dış yüzey; içinde koyu kırmızı, ince mermer dokulu bir kesit.',
      'p.salam.name': 'Dana Füme Salam', 'p.salam.alt': 'Beef Smoked Salami',
      'p.salam.desc': 'Kehribar tonlu füme bir kabuk; her dilimde pembe, iri taneli bir mozaik.',
      'p.kontrafile.name': 'Dana Kontrafile Kuru Et', 'p.kontrafile.alt': 'Dry-Aged Beef Striploin',
      'p.kontrafile.desc': 'Koyu, parlak bir dış katman; yoğun, yakut kırmızısı bir iç ve ince mermer damarları.',
      'p.roastbeef.name': 'Karabiberli Roastbeef Füme', 'p.roastbeef.alt': 'Black Pepper Roast Beef',
      'p.roastbeef.desc': 'İri çekilmiş karabiberden kalın bir kabuk; içinde yumuşak, eşit pembe bir merkez.',
      'cut.t1': 'HER KESİMİN', 'cut.t2': 'BİR KARAKTERİ', 'cut.t3': 'VAR.',
      'cut.sub': 'Belirgin dokular. Zengin karakter. Füme dananın şaşmaz kimliği.',
      'note.surface': 'Füme dış yüzey', 'note.marbling': 'Doğal mermer doku', 'note.net': 'File sarım',
      'note.pepper': 'Karabiber kabuğu', 'note.section': 'Kesit', 'note.outer': 'Koyu dış katman', 'note.casing': 'Füme kabuk',
      'sig.t1': 'DUMANDAN FAZLASI.', 'sig.t2': 'BİR İMZA.',
      'sig.text': 'İlk bakışta tanınan bir isim: etikette, tahtada, sofrada.',
      'col.title': 'KOLEKSİYON.', 'col.sub': 'Dört ürün, her biri kendi karakteriyle.', discover: 'ÜRÜNÜ KEŞFET',
      'taste.t1': 'İYİ ZEVK', 'taste.t2': 'ASLA BİR', 'taste.t3': 'TESADÜF DEĞİLDİR.',
      'taste.text': 'SUPPA için bir ürün, karakteriyle başlar: kesimin dokusu, dumanın bıraktığı renk, sofraya geliş biçimi. Bu sayfadaki her fotoğraf, ürünleri olduğu gibi gösterir.',
      'contact.t1': 'SUPPA DÜNYASINI', 'contact.t2': 'KEŞFEDİN.',
      'contact.sub': 'Premium füme dananın karakterini deneyimleyin.',
      'contact.cta': 'İş birliği talebi gönderin', 'contact.email': 'E-posta', 'contact.phone': 'Telefon',
      'contact.address': 'Adres', 'contact.addressValue': 'Adres bilgisi eklenecek',
      'footer.company': 'SUPPA CO — Double Smoke. Şirket unvanı ve vergi bilgileri eklenecek.',
      'footer.rights': 'Tüm hakları saklıdır.', 'footer.top': 'Başa dön',
      close: 'Kapat', 'pd.ask': 'Bu ürün için iletişime geçin',
      'alt.heroDark': 'Tuğla duvar önünde, ahşap tezgâhta dilimlenmiş Dana Antrikot Füme',
      'alt.heroLight': 'Fildişi stüdyo zemininde Dana Antrikot Füme',
      'alt.tasteA': 'Arduvaz üzerinde dilimlenmiş Dana Antrikot Füme',
      'alt.tasteB': 'Ahşap tahtada Dana Kontrafile Kuru Et dilimleri',
      'alt.tasteC': 'Arduvaz üzerinde Karabiberli Roastbeef Füme',
      'aria.nav': 'Ana menü', 'aria.toLight': 'Açık moda geç', 'aria.toDark': 'Koyu moda geç', 'aria.gallery': 'Galeri',
      title: 'SUPPA CO — Double Smoke | Premium füme dana'
    },
    en: {
      skip: 'Skip to content', menu: 'Menu', scroll: 'Scroll',
      'nav.products': 'Products', 'nav.cut': 'The cut', 'nav.signature': 'Signature', 'nav.collection': 'Collection', 'nav.contact': 'Contact',
      'hero.t1': 'THE ART', 'hero.t2': 'OF SMOKE.', 'hero.sub': 'Crafted by time. Defined by smoke.',
      'char.title': 'The character of meat',
      'p.antrikot.name': 'Smoked Beef Entrecôte', 'p.antrikot.alt': 'Dana Antrikot Füme',
      'p.antrikot.desc': 'A netted, smoke-bronzed outer surface around a deep red, finely marbled cross-section.',
      'p.salam.name': 'Beef Smoked Salami', 'p.salam.alt': 'Dana Füme Salam',
      'p.salam.desc': 'An amber smoked casing and a rosy, coarse-grained mosaic in every slice.',
      'p.kontrafile.name': 'Dry-Aged Beef Striploin', 'p.kontrafile.alt': 'Dana Kontrafile Kuru Et',
      'p.kontrafile.desc': 'A dark, burnished outer layer, a dense ruby-red interior and fine threads of marbling.',
      'p.roastbeef.name': 'Black Pepper Roast Beef', 'p.roastbeef.alt': 'Karabiberli Roastbeef Füme',
      'p.roastbeef.desc': 'A thick crust of cracked black pepper around a soft, evenly pink centre.',
      'cut.t1': 'EVERY CUT', 'cut.t2': 'HAS A', 'cut.t3': 'CHARACTER.',
      'cut.sub': 'Distinct textures. Rich character. The unmistakable identity of smoked beef.',
      'note.surface': 'Smoked outer surface', 'note.marbling': 'Natural marbling', 'note.net': 'Netted roll',
      'note.pepper': 'Black pepper crust', 'note.section': 'Cross-section', 'note.outer': 'Dark outer layer', 'note.casing': 'Smoked casing',
      'sig.t1': 'MORE THAN SMOKE.', 'sig.t2': 'A SIGNATURE.',
      'sig.text': 'A name you recognise at first sight: on the label, on the board, at the table.',
      'col.title': 'THE COLLECTION.', 'col.sub': 'Four products, each with its own character.', discover: 'DISCOVER PRODUCT',
      'taste.t1': 'GOOD TASTE', 'taste.t2': 'IS NEVER AN', 'taste.t3': 'ACCIDENT.',
      'taste.text': 'For SUPPA, a product starts with its character: the grain of the cut, the colour smoke leaves behind, the way it arrives at the table. Every photograph on this page shows the products as they are.',
      'contact.t1': 'DISCOVER THE', 'contact.t2': 'WORLD OF SUPPA.',
      'contact.sub': 'Experience the character of premium smoked beef.',
      'contact.cta': 'Send a business inquiry', 'contact.email': 'Email', 'contact.phone': 'Phone',
      'contact.address': 'Address', 'contact.addressValue': 'Address to be added',
      'footer.company': 'SUPPA CO — Double Smoke. Company name and tax details to be added.',
      'footer.rights': 'All rights reserved.', 'footer.top': 'Back to top',
      close: 'Close', 'pd.ask': 'Ask about this product',
      'alt.heroDark': 'Sliced Smoked Beef Entrecôte on a wooden block in front of a brick wall',
      'alt.heroLight': 'Smoked Beef Entrecôte on an ivory studio background',
      'alt.tasteA': 'Sliced Smoked Beef Entrecôte on slate',
      'alt.tasteB': 'Slices of Dry-Aged Beef Striploin on a wooden board',
      'alt.tasteC': 'Black Pepper Roast Beef on slate',
      'aria.nav': 'Main menu', 'aria.toLight': 'Switch to light mode', 'aria.toDark': 'Switch to dark mode', 'aria.gallery': 'Gallery',
      title: 'SUPPA CO — Double Smoke | Premium smoked beef'
    }
  };
  var lang = root.lang === 'en' ? 'en' : 'tr';
  var t = function (k) { return (dict[lang] && dict[lang][k]) || dict.tr[k] || ''; };

  function applyLang(next) {
    lang = next;
    root.lang = next;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-alt]').forEach(function (el) { el.alt = t(el.dataset.i18nAlt); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === next)); });
    $('#nav').setAttribute('aria-label', t('aria.nav'));
    $('#pdGallery').setAttribute('aria-label', t('aria.gallery'));
    document.title = t('title');
    updateThemeLabel();
    if (openProduct) fillDialog(openProduct);
    if (window.ScrollTrigger) requestAnimationFrame(function () { ScrollTrigger.refresh(); });
  }
  $$('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { store.set('suppa-lang', b.dataset.lang); applyLang(b.dataset.lang); });
  });

  /* ----------------------------------------------------------------- theme */
  var themeBtn = $('#themeToggle');
  function updateThemeLabel() {
    themeBtn.setAttribute('aria-label', t(root.dataset.theme === 'dark' ? 'aria.toLight' : 'aria.toDark'));
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.content = root.dataset.theme === 'dark' ? '#17120F' : '#ECE4D4';
  }
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('suppa-theme', root.dataset.theme);
    updateThemeLabel();
    smokes.forEach(function (s) { s.retint(); });
  });

  /* ---------------------------------------------------------------- header */
  var header = $('.site-header');
  var menuBtn = $('#menuToggle');
  var nav = $('#nav');
  var lastY = window.scrollY;
  var scenes = $$('.scene').map(function (el) {
    var m = el.className.match(/tone-([a-z]+)/);
    el.dataset.tone = m ? m[1] : 'base';
    return el;
  });
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    var menuOpen = nav.classList.contains('is-open');
    header.classList.toggle('is-hidden', !menuOpen && y > window.innerHeight * 0.9 && y > lastY + 2 && !header.contains(document.activeElement));
    if (y < lastY - 2) header.classList.remove('is-hidden');
    lastY = y;
    var tone = 'base', hb = header.offsetHeight / 2;
    for (var i = 0; i < scenes.length; i++) {
      var r = scenes[i].getBoundingClientRect();
      if (r.top <= hb && r.bottom > hb) tone = scenes[i].dataset.tone;
    }
    if (header.dataset.tone !== tone) header.dataset.tone = tone;
  }, { passive: true });

  // Current section in nav
  var navLinks = $$('a', nav);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.setAttribute('aria-current', String(a.hash === '#' + en.target.id)); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['hero', 'character', 'cut', 'signature', 'collection', 'experience', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ----------------------------------------------------------------- smoke */
  function Smoke(canvas, opts) {
    this.c = canvas; this.ctx = canvas.getContext('2d'); this.opts = opts;
    this.parts = []; this.running = false; this.visible = false; this.last = 0;
    this.retint();
    this.resize();
    var self = this;
    window.addEventListener('resize', function () { self.resize(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; self.visible ? self.start() : self.stop(); }).observe(canvas);
    } else { this.visible = true; this.start(); }
  }
  Smoke.prototype.color = function () {
    if (this.opts.always === 'night' || root.dataset.theme === 'dark') return [226, 206, 182];
    return [92, 66, 46];
  };
  Smoke.prototype.retint = function () {
    var s = 256, off = document.createElement('canvas'); off.width = off.height = s;
    var g = off.getContext('2d'), col = this.color(), i, x, y, r, grd;
    for (i = 0; i < 14; i++) {
      x = s / 2 + (Math.random() - .5) * s * .36; y = s / 2 + (Math.random() - .5) * s * .3; r = s * (.16 + Math.random() * .2);
      grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(' + col + ',.075)'); grd.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    this.sprite = off;
    this.alphaMul = (this.opts.always === 'night' || root.dataset.theme === 'dark') ? .8 : .5;
    if (!this.running) this.draw(0);
  };
  Smoke.prototype.resize = function () {
    var scale = .5;
    this.w = this.c.width = Math.max(1, Math.round(this.c.clientWidth * scale));
    this.h = this.c.height = Math.max(1, Math.round(this.c.clientHeight * scale));
    var n = window.innerWidth < 900 ? Math.ceil(this.opts.count / 2) : this.opts.count;
    this.parts = [];
    for (var i = 0; i < n; i++) this.parts.push(this.spawn(true));
    if (!this.running) this.draw(0);
  };
  Smoke.prototype.spawn = function (anywhere) {
    var h = this.h, w = this.w, size = h * (.55 + Math.random() * .7);
    return {
      x: anywhere ? Math.random() * w : -size * .5 + Math.random() * w * .3,
      y: h * (.35 + Math.random() * .75),
      s: size, vx: (.04 + Math.random() * .1) * (w / 600), vy: -(.02 + Math.random() * .06) * (h / 600),
      r: Math.random() * Math.PI * 2, vr: (Math.random() - .5) * .0009,
      a: .3 + Math.random() * .5, life: anywhere ? Math.random() : 0
    };
  };
  Smoke.prototype.draw = function (dt) {
    var ctx = this.ctx, p, i, fade;
    ctx.clearRect(0, 0, this.w, this.h);
    for (i = 0; i < this.parts.length; i++) {
      p = this.parts[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life += dt / 26000;
      if (p.life > 1 || p.x - p.s / 2 > this.w) { this.parts[i] = this.spawn(false); continue; }
      fade = Math.sin(Math.min(p.life, 1) * Math.PI);
      ctx.globalAlpha = p.a * fade * this.alphaMul;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.drawImage(this.sprite, -p.s / 2, -p.s / 2, p.s, p.s);
      ctx.restore();
    }
  };
  Smoke.prototype.start = function () {
    if (this.running || reduceMotion.matches) return;
    this.running = true; this.last = performance.now();
    var self = this;
    (function loop(now) {
      if (!self.running) return;
      self.draw(Math.min(64, now - self.last)); self.last = now;
      self.raf = requestAnimationFrame(loop);
    })(this.last);
  };
  Smoke.prototype.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };

  var smokes = [];
  var heroSmoke = $('.hero .smoke'), sigSmoke = $('.signature .smoke');
  if (heroSmoke) smokes.push(new Smoke(heroSmoke, { count: 16 }));
  if (sigSmoke) smokes.push(new Smoke(sigSmoke, { count: 14, always: 'night' }));
  document.addEventListener('visibilitychange', function () {
    smokes.forEach(function (s) { document.hidden ? s.stop() : (s.visible && s.start()); });
  });

  /* -------------------------------------------------------- product dialog */
  var products = {
    antrikot: [2, 3, 4, 6, 1], salam: [2, 3, 1], kontrafile: [2, 3, 4, 6, 1], roastbeef: [2, 3, 4, 7, 1]
  };
  var dialog = $('#productDialog');
  var openProduct = null, lastTrigger = null;
  function fillDialog(key) {
    $('#pdTitle').textContent = t('p.' + key + '.name');
    $('#pdAlt').textContent = t('p.' + key + '.alt');
    $('#pdDesc').textContent = t('p.' + key + '.desc');
    var gal = $('#pdGallery');
    if (gal.dataset.key !== key) {
      gal.innerHTML = '';
      products[key].forEach(function (n) {
        var img = new Image();
        img.src = 'assets/img/' + key + '-' + n + '-768.webp';
        img.srcset = 'assets/img/' + key + '-' + n + '-440.webp 440w, assets/img/' + key + '-' + n + '-768.webp 768w';
        img.sizes = '(max-width: 899px) 60vw, 420px';
        img.width = 768; img.height = 1376; img.alt = ''; img.decoding = 'async';
        gal.appendChild(img);
      });
      gal.dataset.key = key; gal.scrollLeft = 0;
    }
    $$('img', gal).forEach(function (img, i) { img.alt = t('p.' + key + '.name') + ' — ' + (i + 1) + '/' + products[key].length; });
  }
  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openProduct = btn.dataset.open; lastTrigger = btn;
      fillDialog(openProduct);
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
      document.body.style.overflow = 'hidden';
    });
  });
  function closeDialog() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', function () {
    openProduct = null; document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  });
  $$('[data-close]', dialog).forEach(function (el) { el.addEventListener('click', closeDialog); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });

  $$('[data-placeholder]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); });

  applyLang(lang);

  /* ------------------------------------------------------------ animation */
  function initMotion() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var vh = function (n) { return function () { return window.innerHeight * n / 100; }; };

    var mm = gsap.matchMedia();

    // Opening: the product emerges from darkness
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .fromTo('.hero__media', { scale: 1.14, filter: 'brightness(0.08)' }, { scale: 1, filter: 'brightness(1)', duration: 3.2, ease: 'power2.out', clearProps: 'filter' })
        .from('.hero__light', { opacity: 0, duration: 2.4 }, 0.4)
        .from('.lockup span', { yPercent: 120, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.9)
        .from('.hero__title .line > span', { yPercent: 130, duration: 1.4, stagger: 0.14, ease: 'expo.out' }, 1.1)
        .from('.hero__sub', { opacity: 0, y: 18, duration: 1.2 }, 1.8)
        .from('.scroll-cue', { opacity: 0, duration: 1 }, 2.2)
        .from('.site-header', { opacity: 0, y: -12, duration: 1, clearProps: 'transform,opacity' }, 1.6);
    });

    /* ===================== DESKTOP: cinematic, pinned ===================== */
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      root.classList.add('cine');

      // 01 → 02: hero stays, studio rises over it like a door opening
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, pin: true, pinSpacing: false } })
        .to('.hero__media', { scale: 1.1, yPercent: -4, ease: 'none' }, 0)
        .to('.hero__copy', { yPercent: -30, opacity: 0, ease: 'none' }, 0)
        .to('.scroll-cue', { opacity: 0, ease: 'none', duration: .3 }, 0);
      gsap.fromTo('.character', { clipPath: 'inset(16% 9% 0% 9%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.character', start: 'top bottom', end: 'top top', scrub: true }
      });

      // 02: four products, one stage
      var items = $$('.char');
      var count = $('.js-count');
      items.forEach(function (it, i) {
        if (!i) return;
        gsap.set($('.char__frame', it), { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set($$('.char__text > *', it), { opacity: 0, y: 50 });
        gsap.set($('.char__detail', it), { opacity: 0, yPercent: 40 });
      });
      var ctl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.character', start: 'top top', end: function () { return '+=' + window.innerHeight * (items.length - 1) * 1.15; },
          pin: '.character__stage', scrub: 1, anticipatePin: 1
        },
        onUpdate: function () { count.textContent = Math.max(1, Math.min(items.length, Math.floor(ctl.time() + .5) + 1)); }
      });
      ctl.fromTo($('.char__frame img', items[0]), { scale: 1.12 }, { scale: 1, duration: 1, ease: 'none' }, 0);
      items.forEach(function (it, i) {
        if (!i) return;
        var prev = items[i - 1], at = i;
        ctl.to($$('.char__text > *', prev), { opacity: 0, y: -40, stagger: .05, duration: .35, ease: 'power2.in' }, at - .55)
          .to($('.char__detail', prev), { opacity: 0, yPercent: -30, duration: .4 }, at - .55)
          .to($('.char__frame img', prev), { scale: 1.08, yPercent: -5, duration: .6 }, at - .5)
          .to($('.char__frame', it), { clipPath: 'inset(0% 0% 0% 0%)', duration: .6 }, at - .5)
          .fromTo($('.char__frame img', it), { scale: 1.3 }, { scale: 1, duration: 1.3, ease: 'power1.out' }, at - .5)
          .to($('.char__detail', it), { opacity: 1, yPercent: 0, duration: .55, ease: 'power3.out' }, at - .25)
          .to($$('.char__text > *', it), { opacity: 1, y: 0, stagger: .07, duration: .45, ease: 'power3.out' }, at - .2);
      });
      ctl.to({}, { duration: .3 });

      // 03: the perfect cut — outer surface → cross-section
      var layers = $$('.cut__layer');
      var steps = $$('.cut__steps li');
      var stepOf = [0, 0, 1, 2, 3];
      var zoomEl = $('.js-zoom');
      var activeLayer = 0;
      layers.forEach(function (l) {
        gsap.set($$('.note', l), { opacity: 0 });
        gsap.set($$('.note i', l), { scaleX: 0 });
      });
      gsap.set($('img', layers[0]), { transformOrigin: '46% 33%' });
      gsap.from('.cut__title .line > span', {
        yPercent: 130, duration: 1.2, stagger: .1, ease: 'expo.out',
        scrollTrigger: { trigger: '.cut', start: 'top 60%' }
      });
      var cutTl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.cut', start: 'top top', end: function () { return '+=' + window.innerHeight * 4.4; },
          pin: '.cut__stage', scrub: 1, anticipatePin: 1
        },
        onUpdate: function () {
            var idx = Math.max(0, Math.min(layers.length - 1, Math.floor(cutTl.time() - .2)));
            if (idx !== activeLayer) { activeLayer = idx; steps.forEach(function (st, k) { st.classList.toggle('is-active', k === stepOf[idx]); }); }
            var s = gsap.getProperty($('img', layers[activeLayer]), 'scale') || 1;
            zoomEl.textContent = (s * (activeLayer ? 2.4 : 1)).toFixed(1);
        }
      });
      function showNotes(l, at) {
        cutTl.to($$('.note', l), { opacity: 1, duration: .2, stagger: .12 }, at)
             .to($$('.note i', l), { scaleX: 1, duration: .3, stagger: .12 }, at);
      }
      function hideNotes(l, at) { cutTl.to($$('.note', l), { opacity: 0, duration: .15 }, at); }
      cutTl.to($('img', layers[0]), { scale: 1.55, duration: 1, ease: 'power1.inOut' }, 0);
      showNotes(layers[0], .25);
      layers.forEach(function (l, i) {
        if (!i) return;
        var at = i * 1.0;
        hideNotes(layers[i - 1], at - .05);
        cutTl.to(l, { clipPath: 'inset(0% 0% 0% 0%)', duration: .45 }, at)
             .fromTo($('img', l), { scale: 1.35 }, { scale: 1.04, duration: .9, ease: 'power1.out' }, at);
        showNotes(l, at + .45);
      });
      cutTl.to({}, { duration: .4 });

      // 04: double exposure converges into one signature image
      var sig = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.signature', start: 'top top', end: function () { return '+=' + window.innerHeight * 3; },
          pin: '.signature__stage', scrub: 1, anticipatePin: 1
        }
      });
      gsap.set('.signature__title .line > span', { yPercent: 130 });
      gsap.set('.signature__brand', { opacity: 0, y: 24 });
      sig.fromTo('.signature__media', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'none' }, 0)
         .to('.sig-a > span', { yPercent: 0, duration: .6, ease: 'expo.out' }, .1)
         .to('.exp--a', { xPercent: 0, x: 0, opacity: 1, duration: 1.3 }, .2)
         .to('.exp--b', { xPercent: 0, x: 0, opacity: 0, duration: 1.3 }, .2)
         .set('.exp--a', { mixBlendMode: 'normal' }, 1.5)
         .to('.sig-b > span', { yPercent: 0, duration: .6, ease: 'expo.out' }, 1.35)
         .fromTo('.exp--c', { opacity: 0, scale: 1.12, clipPath: 'inset(0% 50% 0% 50%)' }, { opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: .8 }, 2)
         .fromTo('.exp--d', { opacity: 0, scale: 1.12, clipPath: 'inset(50% 0% 50% 0%)' }, { opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: .8 }, 2.9)
         .to('.signature__brand', { opacity: 1, y: 0, duration: .6 }, 2.6)
         .to({}, { duration: .4 });

      // 05: collection — offset columns drift at different speeds
      gsap.from('.collection__title', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.collection', start: 'top 70%' } });
      $$('.card').forEach(function (c, i) {
        gsap.fromTo(c, { y: i % 2 ? vh(10) : vh(4) }, {
          y: i % 2 ? vh(-6) : vh(-2), ease: 'none',
          scrollTrigger: { trigger: '.collection__grid', start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });

      // 06: statement + parallax stills
      gsap.from('.taste__title .line > span', {
        yPercent: 130, duration: 1.3, stagger: .12, ease: 'expo.out',
        scrollTrigger: { trigger: '.taste', start: 'top 55%' }
      });
      $$('.taste__img').forEach(function (f) {
        var sp = parseFloat(f.dataset.speed) || 0;
        gsap.fromTo(f, { yPercent: -sp }, { yPercent: sp, ease: 'none', scrollTrigger: { trigger: '.taste', start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.fromTo($('img', f), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      // 07
      gsap.from('.contact__title .line > span', {
        yPercent: 130, duration: 1.3, stagger: .12, ease: 'expo.out',
        scrollTrigger: { trigger: '.contact', start: 'top 60%' }
      });

      return function () { root.classList.remove('cine'); };
    });

    /* ================ MOBILE: vertical, lighter, unpinned ================ */
    mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', function () {
      gsap.to('.hero__copy', { yPercent: -20, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__media', { scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      $$('.char__frame img, .cut__layer img, .card__media img, .taste__img img').forEach(function (img) {
        gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'center center', scrub: true } });
      });
      $$('.char__text').forEach(function (tx) {
        gsap.from(tx.children, { opacity: 0, y: 26, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: tx, start: 'top 88%' } });
      });
      $$('.cut__layer').forEach(function (l) {
        gsap.set($$('.note i', l), { scaleX: 0 });
        gsap.set($$('.note em', l), { opacity: 0 });
        var tl = gsap.timeline({ scrollTrigger: { trigger: l, start: 'top 62%' } });
        tl.to($$('.note i', l), { scaleX: 1, duration: .5, stagger: .15 }).to($$('.note em', l), { opacity: 1, duration: .4, stagger: .15 }, '-=.3');
      });
      ['.cut__title', '.taste__title', '.contact__title', '.signature__title'].forEach(function (sel) {
        gsap.from(sel + ' .line > span', { yPercent: 130, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: sel, start: 'top 85%' } });
      });
      gsap.timeline({ scrollTrigger: { trigger: '.signature', start: 'top 60%', end: 'bottom 40%', scrub: true } })
        .fromTo('.signature__media', { scale: 1.12 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .to('.exp--d', { opacity: 1, ease: 'none', duration: .5 }, .35);
    });
  }

  initMotion();

  // Refresh pin positions once images settle
  window.addEventListener('load', function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
