/**
 * SUPPA CO static build — zero runtime framework, real HTML for every language.
 *
 *   npm run build        one-off build into dist/
 *   npm run dev          build + watch src/ and public/
 *
 * Template syntax (src/pages/*.html, src/partials/*.html):
 *   <!-- @include header -->      insert src/partials/header.html (the masterpage pieces)
 *   {{t:hero.cta1}}               escaped text from src/i18n/<lang>.js
 *   {{h:hero.titleHtml}}          raw HTML from the dictionary
 *   {{icon:arrow-right}}          inline Phosphor icon (regular)   {{icon:whatsapp-logo:fill}}
 *   {{img:dana-antrikot-fume-03|classes|sizes|eager}}   product photo with srcset + alt from products.js
 *   {{render:name}}               renderer from scripts/renderers.mjs
 *   {{base}} {{lang}} {{dir}} {{year}} {{path}} {{page.title}} …
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const NM = path.join(ROOT, 'node_modules');
const WATCH = process.argv.includes('--watch');

const fresh = async (p) => (await import(pathToFileURL(p).href + '?v=' + Date.now())).default;

// ── Pages ──────────────────────────────────────────────────────────────────
// route → template. Product detail pages are generated from products.js.
const PAGES = [
  { route: '/', template: 'index', key: 'home', nav: 'home' },
  { route: '/about', template: 'stub', key: 'about', nav: 'about' },
  { route: '/products', template: 'products', key: 'products', nav: 'products' },
  { route: '/gallery', template: 'stub', key: 'gallery', nav: 'gallery' },
  { route: '/contact', template: 'stub', key: 'contact', nav: 'contact' },
  { route: '/privacy', template: 'stub', key: 'privacy' },
  { route: '/kvkk', template: 'stub', key: 'kvkk' },
  { route: '/cookies', template: 'stub', key: 'cookies' },
  { route: '/legal', template: 'stub', key: 'legal' },
  { route: '/404', template: 'stub', key: 'notFound', noindex: true },
];

// ── Helpers ────────────────────────────────────────────────────────────────
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const get = (obj, key) => key.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

const iconCache = new Map();
function icon(name, weight = 'regular', cls = '') {
  const k = `${name}:${weight}`;
  if (!iconCache.has(k)) {
    const file = path.join(NM, '@phosphor-icons', 'core', 'assets', weight, weight === 'regular' ? `${name}.svg` : `${name}-${weight}.svg`);
    if (!fs.existsSync(file)) throw new Error(`Unknown icon: ${name} (${weight})`);
    iconCache.set(k, fs.readFileSync(file, 'utf8').replace(/<svg /, '<svg aria-hidden="true" focusable="false" '));
  }
  return iconCache.get(k).replace('<svg ', `<svg class="ph-i ${cls}" `);
}

function copyDir(from, to, filter = () => true) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b, filter);
    else if (filter(a)) fs.copyFileSync(a, b);
  }
}
const write = (file, content) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, content); };

// ── Build ──────────────────────────────────────────────────────────────────
async function build() {
  const t0 = Date.now();
  const site = await fresh(path.join(SRC, 'data', 'site.js'));
  const products = (await fresh(path.join(SRC, 'data', 'products.js'))).slice().sort((a, b) => a.order - b.order);
  const renderers = await import(pathToFileURL(path.join(ROOT, 'scripts', 'renderers.mjs')).href + '?v=' + Date.now());
  const dicts = {};
  for (const l of site.languages) dicts[l.code] = await fresh(path.join(SRC, 'i18n', `${l.code}.js`));

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  // Static assets
  copyDir(path.join(ROOT, 'public'), DIST);
  copyDir(path.join(SRC, 'js'), path.join(DIST, 'assets', 'js'));
  const vendor = {
    'alpine.min.js': 'alpinejs/dist/cdn.min.js',
    'gsap.min.js': 'gsap/dist/gsap.min.js',
    'ScrollTrigger.min.js': 'gsap/dist/ScrollTrigger.min.js',
    'lenis.min.js': 'lenis/dist/lenis.min.js',
    'three.module.min.js': 'three/build/three.module.min.js',
    'flowbite.min.js': 'flowbite/dist/flowbite.min.js',
  };
  for (const [out, from] of Object.entries(vendor)) write(path.join(DIST, 'assets', 'vendor', out), fs.readFileSync(path.join(NM, from)));
  const fonts = [
    ['@fontsource-variable/antonio', ['antonio-latin-wght-normal.woff2', 'antonio-latin-ext-wght-normal.woff2']],
    ['@fontsource-variable/manrope', ['manrope-latin-wght-normal.woff2', 'manrope-latin-ext-wght-normal.woff2']],
    ['@fontsource/instrument-serif', ['instrument-serif-latin-400-italic.woff2', 'instrument-serif-latin-ext-400-italic.woff2', 'instrument-serif-latin-400-normal.woff2']],
  ];
  for (const [pkg, files] of fonts) for (const f of files) write(path.join(DIST, 'assets', 'fonts', f), fs.readFileSync(path.join(NM, pkg, 'files', f)));

  // Client data (shared by all pages, cached once)
  const clientSite = { name: site.name, whatsapp: site.whatsapp, contact: site.contact, forms: site.forms, flags: site.flags, testimonials: site.testimonials };
  write(path.join(DIST, 'assets', 'js', 'data.js'),
    `/* generated from src/data — do not edit */\nwindow.SUPPA=${JSON.stringify({ products, site: clientSite })};\n`);

  // Image lookup for {{img:...}}
  const imgIndex = new Map();
  for (const p of products) for (const g of p.gallery) imgIndex.set(path.basename(g.src, '.webp'), g);

  const readTpl = (f) => fs.readFileSync(f, 'utf8').replace(/^﻿/, '');
  const partials = {};
  for (const f of fs.readdirSync(path.join(SRC, 'partials'))) partials[path.basename(f, '.html')] = readTpl(path.join(SRC, 'partials', f));
  const templates = {};
  for (const f of fs.readdirSync(path.join(SRC, 'pages'))) templates[path.basename(f, '.html')] = readTpl(path.join(SRC, 'pages', f));

  const allPages = [
    ...PAGES,
    ...products.filter((p) => !p.pending).map((p) => ({ route: `/products/${p.slug}`, template: 'product', key: 'product', nav: 'products', product: p })),
  ];

  const sitemap = [];
  const defaultLang = site.languages[0];

  for (const L of site.languages) {
    const t = dicts[L.code];
    for (const page of allPages) {
      const base = L.prefix;
      const p = page.product;
      const pageTitle = p ? `${p.name[L.code]} — SUPPA CO Double Smoke`
        : page.key === 'home' ? t.meta.title : `${get(t, `pages.${page.key}.title`)} — SUPPA CO Double Smoke`;
      const pageDesc = p ? p.description[L.code] : page.key === 'home' ? t.meta.description : get(t, `pages.${page.key}.intro`);
      const routePath = page.route === '/' ? '' : page.route;
      const urlFor = (lang) => `${lang.prefix}${routePath}` || '/';
      const ogImage = p ? p.heroImage.src : '/images/og/og-default.jpg';

      const ctx = {
        lang: L.code, L, t, base, site, products, page, product: p, icon, esc, get,
        img: (name, cls = '', sizes = '(min-width: 1024px) 40vw, 90vw', eager = false) => {
          const g = imgIndex.get(name);
          if (!g) throw new Error('Unknown image ' + name);
          return `<img src="${g.src}" srcset="${g.srcSm} 440w, ${g.src} 768w" sizes="${sizes}" width="${g.width}" height="${g.height}" alt="${esc(g.alt[L.code])}" class="${cls}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
        },
      };

      const vars = {
        base, lang: L.code, dir: L.dir, locale: L.locale, year: String(new Date().getFullYear()),
        path: routePath || '/', canonical: site.url + urlFor(L),
        'page.title': pageTitle, 'page.description': pageDesc, 'page.ogImage': site.url + ogImage,
        'page.key': page.key, 'page.nav': page.nav || '', 'page.robots': page.noindex ? 'noindex, follow' : 'index, follow',
        hreflang: site.languages.map((x) => `<link rel="alternate" hreflang="${x.code}" href="${site.url}${urlFor(x)}">`).join('\n  ')
          + `\n  <link rel="alternate" hreflang="x-default" href="${site.url}${urlFor(defaultLang)}">`,
        langSwitch: site.languages.map((x) => `<a href="${urlFor(x)}" hreflang="${x.code}" lang="${x.code}" class="${x.code === L.code ? 'text-ink' : 'text-ink/45 hover:text-ink'} transition-colors" ${x.code === L.code ? 'aria-current="true"' : ''}>${x.label}</a>`).join('<span class="text-ink/25" aria-hidden="true">/</span>'),
        uiJson: JSON.stringify({ lightbox: t.lightbox, wa: t.wa, b2b: t.b2b, spotlight: t.spotlight, collection: t.collection, common: t.common, nav: t.nav, testimonials: t.testimonials }).replace(/</g, '\\u003c').replace(/\{\{base\}\}/g, base),
      };

      let html = templates[page.template];
      if (!html) throw new Error('Missing template ' + page.template);
      // includes (nested)
      for (let i = 0; i < 5 && html.includes('<!-- @include'); i++) {
        html = html.replace(/<!-- @include ([\w-]+) -->/g, (_, n) => {
          if (!(n in partials)) throw new Error('Missing partial ' + n);
          return partials[n];
        });
      }
      // renderers
      html = html.replace(/\{\{render:([\w-]+)\}\}/g, (_, n) => {
        if (!renderers[n]) throw new Error('Missing renderer ' + n);
        return renderers[n](ctx);
      });
      // raw html strings (may contain {{base}} etc.)
      html = html.replace(/\{\{h:([\w.]+)\}\}/g, (_, k) => {
        const v = get(t, k);
        if (v == null) throw new Error(`Missing i18n key ${L.code}:${k}`);
        return v;
      });
      html = html.replace(/\{\{productList\}\}/g, products.filter((x) => !x.pending).map((x) => `<a href="${base}/products/${x.slug}" class="link">${esc(x.name[L.code])}</a>`).join(', '));
      html = html.replace(/\{\{t:([\w.]+)\}\}/g, (_, k) => {
        const v = get(t, k);
        if (v == null) throw new Error(`Missing i18n key ${L.code}:${k}`);
        return esc(v);
      });
      html = html.replace(/\{\{icon:([\w-]+)(?::(\w+))?\}\}/g, (_, n, w) => icon(n, w || 'regular'));
      html = html.replace(/\{\{img:([^}|]+)(?:\|([^}|]*))?(?:\|([^}|]*))?(?:\|(eager))?\}\}/g, (_, n, c, s, e) => ctx.img(n.trim(), c || '', s || undefined, !!e));
      html = html.replace(/\{\{([\w.]+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
      const leftover = html.match(/\{\{[^}]+\}\}/);
      if (leftover) throw new Error(`Unresolved token ${leftover[0]} in ${page.template} (${L.code})`);

      const outRoute = page.route === '/404' ? null : page.route;
      const file = page.route === '/404'
        ? path.join(DIST, base.replace(/^\//, ''), '404.html')
        : path.join(DIST, base.replace(/^\//, ''), outRoute === '/' ? '' : outRoute.slice(1), 'index.html');
      write(file, html);
      if (!page.noindex) sitemap.push({ loc: site.url + urlFor(L), alts: site.languages.map((x) => ({ l: x.code, href: site.url + urlFor(x) })) });
    }
  }

  // SEO files
  write(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap.map((u) => `  <url><loc>${u.loc}</loc>${u.alts.map((a) => `<xhtml:link rel="alternate" hreflang="${a.l}" href="${a.href}"/>`).join('')}</url>`).join('\n')}
</urlset>\n`);
  write(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
  write(path.join(DIST, 'site.webmanifest'), JSON.stringify({ name: site.name, short_name: site.shortName, start_url: '/', display: 'standalone', background_color: '#080808', theme_color: '#080808', icons: [{ src: '/images/logo/icon-512.png', sizes: '512x512', type: 'image/png' }] }));

  // CSS (Tailwind CLI, compiled — no Play CDN in production)
  const tw = spawnSync(process.execPath, [path.join(NM, 'tailwindcss', 'lib', 'cli.js'), '-c', 'tailwind.config.cjs', '-i', 'src/styles/main.css', '-o', 'dist/assets/css/main.css', '--minify'], { cwd: ROOT, encoding: 'utf8' });
  if (tw.status !== 0) { console.error(tw.stderr); throw new Error('Tailwind failed'); }

  console.log(`✓ built ${allPages.length} routes × ${site.languages.length} languages in ${Date.now() - t0} ms`);
}

async function safeBuild() {
  try { await build(); } catch (e) { console.error('✗ build failed:', e.message); if (!WATCH) process.exit(1); }
}

await safeBuild();

if (WATCH) {
  let timer;
  const trigger = () => { clearTimeout(timer); timer = setTimeout(safeBuild, 150); };
  for (const d of ['src', 'public', 'scripts']) fs.watch(path.join(ROOT, d), { recursive: true }, trigger);
  console.log('watching src/, public/, scripts/ …');
}
