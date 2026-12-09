/**
 * SUPPA CO — interaction layer (Alpine.js components and stores).
 * Shared by every page through the masterpage. Data: window.SUPPA (generated data.js),
 * UI strings: window.SUPPA_UI (per language, injected by the build).
 */
(function () {
  'use strict';

  var DATA = window.SUPPA || { products: [], site: {} };
  var UI = window.SUPPA_UI || {};
  var LANG = document.documentElement.lang || 'tr';
  var html = document.documentElement;

  function lenis() { return window.SUPPA_LENIS || null; }
  function lockScroll(lock) {
    var l = lenis();
    if (l) { lock ? l.stop() : l.start(); }
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  function waUrl(kind) {
    var w = (DATA.site && DATA.site.whatsapp) || {};
    var msg = (w[kind] && w[kind][LANG]) || (w.message && w.message[LANG]) || '';
    var num = (w.number || '').replace(/\D/g, '');
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
  }
  window.SUPPA_waUrl = waUrl;

  function productItems(p) {
    return p.gallery.map(function (g) {
      return { src: g.src, alt: g.alt[LANG], caption: p.name[LANG] + ' — ' + g.alt[LANG] };
    });
  }

  document.addEventListener('alpine:init', function () {
    var Alpine = window.Alpine;

    /* ── Theme ─────────────────────────────────────────── */
    Alpine.store('theme', {
      dark: html.getAttribute('data-theme') !== 'light',
      toggle: function () {
        this.dark = !this.dark;
        var v = this.dark ? 'dark' : 'light';
        html.setAttribute('data-theme', v);
        try { localStorage.setItem('suppa-theme', v); } catch (e) {}
        document.querySelector('meta[name="theme-color"]').setAttribute('content', this.dark ? '#080808' : '#F5F2EB');
        window.dispatchEvent(new CustomEvent('suppa:theme', { detail: v }));
      },
    });

    /* ── UI (mobile menu) ──────────────────────────────── */
    Alpine.store('ui', {
      menu: false,
      toggleMenu: function () { this.menu ? this.closeMenu() : this.openMenu(); },
      openMenu: function () { this.menu = true; lockScroll(true); },
      closeMenu: function () { if (!this.menu) return; this.menu = false; lockScroll(false); },
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) { if (e.matches) Alpine.store('ui').closeMenu(); });

    /* ── Lightbox ──────────────────────────────────────── */
    Alpine.store('lightbox', {
      open: false, items: [], index: 0, returnFocus: null,
      get current() { return this.items[this.index] || null; },
      show: function (items, i) {
        if (!items || !items.length) return;
        this.returnFocus = document.activeElement;
        this.items = items; this.index = i || 0; this.open = true;
        lockScroll(true);
        // preload neighbours
        [1, -1].forEach(function (d) { var it = items[(this.index + d + items.length) % items.length]; if (it) { var im = new Image(); im.src = it.src; } }, this);
      },
      openProduct: function (id, i) {
        var p = DATA.products.find(function (x) { return x.id === id; });
        if (p) this.show(productItems(p), i || 0);
      },
      next: function () { this.index = (this.index + 1) % this.items.length; },
      prev: function () { this.index = (this.index - 1 + this.items.length) % this.items.length; },
      close: function () {
        this.open = false; lockScroll(false);
        var r = this.returnFocus; if (r && r.focus) setTimeout(function () { r.focus({ preventScroll: true }); }, 50);
      },
    });

    Alpine.data('lightboxView', function () {
      return {
        sx: 0, sy: 0,
        init: function () {
          var self = this;
          this.$watch('$store.lightbox.open', function (v) { if (v) self.$nextTick(function () { self.$refs.close.focus(); }); });
        },
        swipeStart: function (e) { this.sx = e.clientX; this.sy = e.clientY; },
        swipeEnd: function (e) {
          var dx = e.clientX - this.sx, dy = e.clientY - this.sy;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? this.$store.lightbox.next() : this.$store.lightbox.prev();
        },
        trap: function (e) {
          var f = Array.prototype.filter.call(this.$refs.root.querySelectorAll('button, a[href]'), function (el) { return el.offsetParent !== null; });
          if (!f.length) return;
          var first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        },
      };
    });

    /* ── Header ────────────────────────────────────────── */
    Alpine.data('siteHeader', function () {
      return {
        state: 'top', hidden: false, lastY: 0,
        init: function () {
          var self = this;
          var nav = document.body.getAttribute('data-nav');
          document.querySelectorAll('[data-nav]').forEach(function (a) { if (a.tagName === 'A' && a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); });
          var onScroll = function () {
            var y = window.scrollY;
            var menu = Alpine.store('ui').menu;
            self.state = (y > 40 && !menu) ? 'solid' : 'top';
            self.hidden = !menu && y > 600 && y > self.lastY + 4 && !Alpine.store('lightbox').open;
            if (y < self.lastY - 4 || y < 600) self.hidden = false;
            self.lastY = y;
          };
          window.addEventListener('scroll', onScroll, { passive: true });
          this.$watch('$store.ui.menu', onScroll);
          onScroll();
        },
      };
    });

    /* ── WhatsApp widget ───────────────────────────────── */
    Alpine.data('waWidget', function () {
      return {
        open: false,
        toggle: function () { this.open = !this.open; },
        close: function () { this.open = false; },
        link: function (kind) { return waUrl(kind); },
      };
    });

    /* ── Gallery grid (filter + lightbox) ──────────────── */
    Alpine.data('galleryGrid', function () {
      return {
        filter: 'all',
        open: function (el) {
          var all = Array.prototype.slice.call(this.$root.querySelectorAll('.g-item')).filter(function (n) { return n.style.display !== 'none'; });
          var items = all.map(function (n) { return { src: n.dataset.src, alt: n.dataset.alt, caption: n.dataset.caption }; });
          this.$store.lightbox.show(items, Math.max(0, all.indexOf(el)));
        },
        init: function () {
          this.$watch('filter', function () { setTimeout(function () { window.ScrollTrigger && window.ScrollTrigger.refresh(); }, 600); });
        },
      };
    });

    /* ── Why rows: cursor-following preview ────────────── */
    Alpine.data('whyList', function () {
      return {
        active: null, x: 0, y: 0,
        move: function (e) {
          if (!window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
          var r = this.$root.getBoundingClientRect();
          this.x = e.clientX - r.left + 28; this.y = e.clientY - r.top - 160;
        },
      };
    });

    /* ── Product spotlight ─────────────────────────────── */
    Alpine.data('spotlight', function () {
      var list = DATA.products.filter(function (p) { return !p.pending; });
      return {
        // Opens on a styled shot (index 1): the studio shot is already used by the anatomy section above.
        list: list, current: 0, angle: 1, lang: LANG, ui: UI,
        devNotes: !!(DATA.site.flags && DATA.site.flags.showDevNotes),
        get product() { return this.list[this.current]; },
        select: function (i) { this.current = i; this.angle = this.list[i].gallery.length > 1 ? 1 : 0; },
        openLightbox: function () { this.$store.lightbox.show(productItems(this.product), this.angle); },
        prefill: function () { window.dispatchEvent(new CustomEvent('suppa:prefill', { detail: this.product.name[LANG] })); },
      };
    });

    /* ── Corporate inquiry form ────────────────────────── */
    Alpine.data('inquiryForm', function () {
      var t = UI.b2b || {};
      return {
        f: { name: '', company: '', sector: '', phone: '', email: '', products: [], message: '', consent: false },
        err: {}, status: '', message: '', sending: false,
        init: function () {
          var self = this;
          window.addEventListener('suppa:prefill', function (e) { if (self.f.products.indexOf(e.detail) < 0) self.f.products.push(e.detail); });
        },
        validate: function () {
          var e = {};
          if (!this.f.name.trim()) e.name = t.fRequired;
          if (!this.f.company.trim()) e.company = t.fRequired;
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.f.email.trim())) e.email = t.fRequired;
          if (!this.f.consent) e.consent = t.fRequired;
          this.err = e;
          return !Object.keys(e).length;
        },
        body: function () {
          var f = this.f;
          return [
            (t.fName || 'Name') + ': ' + f.name, (t.fCompany || 'Company') + ': ' + f.company, (t.fSector || 'Sector') + ': ' + (f.sector || '-'),
            (t.fEmail || 'Email') + ': ' + f.email, (t.fPhone || 'Phone') + ': ' + (f.phone || '-'),
            (t.fProducts || 'Products') + ': ' + (f.products.join(', ') || '-'), '', f.message,
          ].join('\n');
        },
        submit: function () {
          var self = this;
          if (!this.validate()) {
            this.status = 'error'; this.message = t.fError;
            this.$nextTick(function () { var el = self.$root.querySelector('[aria-invalid="true"]'); el && el.focus(); });
            return;
          }
          var site = DATA.site, endpoint = site.forms && site.forms.endpoint;
          if (endpoint) {
            this.sending = true;
            fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ lang: LANG }, this.f)) })
              .then(function (r) { if (!r.ok) throw new Error(r.status); self.status = 'ok'; self.message = t.fSuccess; })
              .catch(function () { self.status = 'error'; self.message = t.fError; })
              .finally(function () { self.sending = false; });
            return;
          }
          // No backend yet: hand the request to e-mail or WhatsApp.
          var to = (site.contact && (site.contact.salesEmail || site.contact.email)) || '';
          this.status = 'ok'; this.message = t.fSuccess + ' ' + t.fFallback;
          if (to) {
            window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('SUPPA CO — ' + (t.formTitle || 'Inquiry')) + '&body=' + encodeURIComponent(this.body());
          } else {
            var num = ((site.whatsapp && site.whatsapp.number) || '').replace(/\D/g, '');
            window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(this.body()), '_blank', 'noopener');
          }
        },
      };
    });
  });

  /* ── Plain DOM helpers ──────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-wa-link]').forEach(function (a) {
      a.setAttribute('href', waUrl(a.getAttribute('data-wa-link') === 'business' ? 'businessMessage' : 'message'));
      a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
    });
    document.querySelectorAll('[data-scroll-top]').forEach(function (b) {
      b.addEventListener('click', function () { var l = lenis(); l ? l.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: 'smooth' }); });
    });
    if (!(DATA.site.flags && DATA.site.flags.showDevNotes)) document.querySelectorAll('[data-dev], .dev-badge').forEach(function (n) { n.remove(); });
  });
})();
