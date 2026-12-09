/**
 * Build-time renderers — real HTML for SEO, driven by src/data/products.js and site.js.
 * Each export receives ctx: { lang, t, base, site, products, product, icon, esc, img, get }.
 */

const live = (ctx) => ctx.products.filter((p) => !p.pending);
const pending = (ctx) => ctx.products.filter((p) => p.pending);
const pad = (n) => String(n).padStart(2, '0');
const fileOf = (g) => g.src.split('/').pop().replace('.webp', '');

// Which photographs the editorial showcase uses (index into gallery). Falls back gracefully.
const SHOWCASE = {
  'product-01': { main: 5, detail: 2 },
  'product-02': { main: 1, detail: 2 },
  'product-03': { main: 1, detail: 0 },
  'product-04': { main: 3, detail: 2 },
};

/* ── Product collection (section 03) ─────────────────────────────────── */
export function productShowcase(ctx) {
  const { t, lang, base, icon, esc, site } = ctx;
  const items = live(ctx);
  const waiting = site.flags.showPendingProducts ? pending(ctx) : [];
  const total = items.length;

  const panels = items.map((p, i) => {
    const cfg = SHOWCASE[p.id] || { main: 0, detail: 2 };
    const main = p.gallery[cfg.main] || p.gallery[0];
    const detail = p.gallery[cfg.detail] || p.gallery[1];
    const v = i % 3; // composition variant
    const textOrder = v === 1 ? 'lg:order-first lg:justify-start lg:pt-2' : 'lg:justify-end lg:pb-2';
    const frameW = v === 2 ? 'lg:aspect-[4/5]' : 'lg:aspect-[3/4]';
    const detailPos = v === 1 ? 'lg:-left-[16%] lg:top-[10%]' : 'lg:-right-[12%] lg:bottom-[6%]';
    return `
      <article class="panel relative lg:flex lg:h-full lg:shrink-0 lg:items-stretch lg:gap-[3.4vw] lg:pr-[8vw]" data-panel data-tone="${p.tone || '#080808'}" data-word="${esc(p.name[lang])}" aria-labelledby="pn-${p.id}">
        <div class="relative lg:h-full ${frameW}">
          <button type="button" class="img-frame group/frame block aspect-[4/5] w-full cursor-zoom-in lg:aspect-auto lg:h-full" @click="$store.lightbox.openProduct('${p.id}')" aria-label="${esc(t.collection.gallery)}: ${esc(p.name[lang])}">
            <span class="absolute inset-y-0 -inset-x-[10%] block" data-panel-parallax>
              ${ctx.img(fileOf(main), 'h-full w-full object-cover transition-transform duration-[1.6s] ease-out-expo group-hover/frame:scale-[1.04]', '(min-width: 1024px) 34vw, 84vw')}
            </span>
            <span class="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-coal-900/75 px-3 py-2 text-[10px] font-semibold uppercase tracking-wideish text-cream backdrop-blur">${icon('images')} ${p.gallery.length} ${esc(t.collection.photos)}</span>
          </button>
          <div class="img-frame absolute hidden aspect-[3/4] w-[40%] border-[8px] border-bg shadow-2xl shadow-black/40 lg:block ${detailPos}" data-panel-detail aria-hidden="true">
            ${ctx.img(fileOf(detail), 'h-full w-full object-cover', '16vw')}
          </div>
        </div>
        <div class="relative z-10 mt-6 flex flex-col lg:mt-0 lg:w-[clamp(300px,24vw,420px)] ${v === 1 ? '' : 'lg:pl-[6%]'} ${textOrder}" data-panel-text>
          <span class="font-display text-sm text-gold lg:hidden">${pad(i + 1)} / ${pad(total)}</span>
          <span class="panel-index hidden font-display font-bold text-outline-gold lg:block" aria-hidden="true">${pad(i + 1)}</span>
          <h3 id="pn-${p.id}" class="display mt-2 text-[clamp(2.3rem,3.6vw,3.6rem)]"><a href="${base}/products/${p.slug}" class="transition-colors hover:text-gold">${esc(p.name[lang])}</a></h3>
          <p class="mt-2 text-[11px] font-semibold uppercase tracking-wideish text-gold">${esc(p.subtitle[lang])}</p>
          <p class="mt-5 text-ink-2 max-lg:line-clamp-3">${esc(p.description[lang])}</p>
          <ul class="mt-6 hidden flex-wrap gap-2 lg:flex">${p.characteristics.map((c) => `<li class="border border-ink/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wideish text-ink-2">${esc(c[lang])}</li>`).join('')}</ul>
          <div class="mt-7 flex flex-wrap gap-2">
            <a href="${base}/products/${p.slug}" class="btn btn-gold btn-sm">${esc(t.collection.details)} ${icon('arrow-right')}</a>
            <button type="button" class="btn btn-ghost btn-sm" @click="$store.lightbox.openProduct('${p.id}')">${icon('images')} ${esc(t.collection.gallery)}</button>
          </div>
        </div>
      </article>`;
  }).join('');

  const pendingPanel = waiting.length ? `
      <article class="panel relative lg:flex lg:h-full lg:shrink-0 lg:items-stretch lg:pr-[10vw]" data-panel data-tone="#0c0c0c" data-word="${esc(t.collection.pending)}">
        <div class="relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden border border-dashed border-ink/20 p-8 lg:aspect-auto lg:h-full lg:w-[30vw]">
          <img src="/images/hero/smoke-trail.webp" alt="" aria-hidden="true" loading="lazy" class="smoke-layer absolute inset-0 h-full w-full object-cover opacity-20 [[data-theme=light]_&]:opacity-0">
          <p class="relative font-display text-[clamp(3rem,6vw,6rem)] leading-none text-outline-gold">${waiting.map((p) => p.id.slice(-2)).join(' · ')}</p>
          <div class="relative">
            <p class="display text-4xl">${esc(t.collection.pending)}</p>
            <p class="mt-3 max-w-xs text-sm text-ink-2">${esc(waiting[0].description[lang])}</p>
            ${site.flags.showDevNotes ? `<span class="dev-badge mt-5">${icon('camera')} ${esc(t.common.devNote)}</span>` : ''}
          </div>
        </div>
      </article>` : '';

  return `
  <section id="collection" class="theme-dark showcase-atmo relative overflow-hidden pb-20 pt-28 lg:p-0" style="background-color:${items[0] ? items[0].tone : '#080808'}" aria-labelledby="collection-title" data-showcase>
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_70%_60%,rgba(220,165,44,0.10),transparent_70%)]"></div>
    <div class="showcase-pin relative lg:flex lg:flex-col" data-showcase-pin>
      <p aria-hidden="true" class="showcase-word pointer-events-none absolute inset-x-0 top-[8vh] select-none whitespace-nowrap text-center font-display text-[clamp(4rem,13vw,15rem)] font-bold uppercase leading-none max-lg:top-4" data-showcase-word>${items[0] ? esc(items[0].name[lang]) : ''}</p>
      <div class="container-site flex flex-col gap-6 pb-10 lg:flex-row lg:items-end lg:justify-between lg:pb-[4vh] lg:pt-[15vh]">
        <div>
          <p class="eyebrow" data-reveal="up">${esc(t.collection.eyebrow)}</p>
          <h2 id="collection-title" class="display h-md mt-6" data-split>${t.collection.titleHtml}</h2>
        </div>
        <div class="flex flex-col gap-5 lg:max-w-sm lg:items-end lg:text-right">
          <p class="text-ink-2" data-reveal="up">${esc(t.collection.intro)}</p>
          <div class="hidden w-full items-center gap-4 lg:flex" aria-hidden="true">
            <span class="font-display text-sm text-gold" data-showcase-count>01</span>
            <span class="relative h-px flex-1 bg-ink/15"><span class="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-gold" data-showcase-progress></span></span>
            <span class="font-display text-sm text-ink-2">${pad(total)}</span>
          </div>
          <a href="${base}/products" class="hidden text-[11px] font-semibold uppercase tracking-wideish text-ink-2 transition-colors hover:text-gold lg:inline-flex lg:items-center lg:gap-2">${esc(t.collection.all)} ${icon('arrow-up-right')}</a>
        </div>
      </div>
      <div class="showcase-track lg:min-h-0 lg:flex-1 lg:pb-[7vh] lg:pl-[clamp(20px,4.2vw,72px)]" data-showcase-track>
        ${panels}
        ${pendingPanel}
      </div>
      <p class="container-site mt-6 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wideish text-ink-2 lg:hidden">${icon('hand-swipe-right')} ${esc(t.collection.hint)}</p>
    </div>
  </section>`;
}

/* ── Gallery (section 06) ─────────────────────────────────────────────── */
const GALLERY_PICKS = [
  ['dana-antrikot-fume-01', 'aspect-[3/4]'], ['dana-fume-salam-04', 'aspect-[4/5]'], ['karabiberli-roastbeef-fume-07', 'aspect-[9/14]'],
  ['dana-kontrafile-kuru-et-03', 'aspect-square'], ['dana-antrikot-fume-04', 'aspect-[9/14]'], ['dana-fume-salam-01', 'aspect-[3/4]'],
  ['karabiberli-roastbeef-fume-02', 'aspect-[4/5]'], ['dana-kontrafile-kuru-et-06', 'aspect-[3/4]'], ['dana-antrikot-fume-06', 'aspect-square'],
  ['dana-fume-salam-02', 'aspect-[9/14]'], ['dana-kontrafile-kuru-et-01', 'aspect-[4/5]'], ['karabiberli-roastbeef-fume-01', 'aspect-[3/4]'],
];

export function homeGallery(ctx) {
  const { t, lang, icon, esc } = ctx;
  const byFile = new Map();
  for (const p of live(ctx)) for (const g of p.gallery) byFile.set(fileOf(g), { g, p });
  const items = GALLERY_PICKS.filter(([f]) => byFile.has(f)).map(([f, aspect], i) => {
    const { g, p } = byFile.get(f);
    return `
        <button type="button" class="g-item group img-frame relative block w-full ${aspect}" data-product="${p.id}" data-src="${g.src}" data-alt="${esc(g.alt[lang])}" data-caption="${esc(p.name[lang])} — ${esc(g.alt[lang])}"
                x-show="filter === 'all' || filter === '${p.id}'" x-transition.opacity.duration.500ms @click="open($el)" aria-label="${esc(t.gallery.open)}: ${esc(g.alt[lang])}">
          ${ctx.img(f, 'absolute inset-0 h-full w-full object-cover', '(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 50vw')}
          <span class="g-cap absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 to-transparent p-4 pt-14 text-left text-cream">
            <span><span class="block font-display text-xs text-gold-light">${pad(i + 1)}</span><span class="block text-sm font-semibold">${esc(p.name[lang])}</span></span>
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream/40">${icon('plus')}</span>
          </span>
        </button>`;
  }).join('');
  const chips = [`<button type="button" class="chip" :aria-pressed="filter === 'all'" @click="filter = 'all'">${esc(t.gallery.all)}</button>`,
    ...live(ctx).map((p) => `<button type="button" class="chip" :aria-pressed="filter === '${p.id}'" @click="filter = '${p.id}'">${esc(p.name[lang])}</button>`)].join('');
  return `
  <section id="gallery" class="relative py-28 lg:py-40" aria-labelledby="gallery-title" x-data="galleryGrid">
    <div class="container-site">
      <div class="mb-14 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div class="lg:col-span-6">
          <p class="eyebrow" data-reveal="up">${esc(t.gallery.eyebrow)}</p>
          <h2 id="gallery-title" class="display h-lg mt-8" data-split>${t.gallery.titleHtml}</h2>
        </div>
        <div class="lg:col-span-6 lg:text-right" data-reveal="up">
          <p class="text-ink-2 lg:ml-auto lg:max-w-sm">${esc(t.gallery.intro)}</p>
          <div class="mt-6 flex flex-wrap gap-2 lg:justify-end" role="group" aria-label="${esc(t.gallery.eyebrow)}">${chips}</div>
        </div>
      </div>
      <div class="masonry" data-reveal="up">${items}
      </div>
      <div class="mt-14 text-center"><a href="${ctx.base}/gallery" class="btn btn-ghost">${esc(t.gallery.viewAll)} ${icon('arrow-right')}</a></div>
    </div>
  </section>`;
}

/* ── Testimonials (section 11) ────────────────────────────────────────── */
export function testimonials(ctx) {
  const { t, lang, icon, esc, site } = ctx;
  if (!site.flags.testimonials || !site.testimonials.length) return '';
  const list = site.testimonials;
  const slides = list.map((q, i) => `
        <figure class="col-start-1 row-start-1 transition-all duration-700 ease-out-expo" :class="i === ${i} ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-6'" ${i ? 'style="opacity:0"' : ''} :aria-hidden="i !== ${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${list.length}">
          ${q.sample && site.flags.showDevNotes ? `<span class="dev-badge mb-8">${icon('flask')} ${esc(t.testimonials.sample)}</span>` : ''}
          <blockquote class="font-serif text-[clamp(1.9rem,4.2vw,3.6rem)] italic leading-[1.12] text-ink">“${esc(q.quote[lang])}”</blockquote>
          <figcaption class="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span class="h-px w-10 bg-gold"></span>
            <span class="font-semibold">${esc(q.name[lang])}</span>
            ${q.company && q.company[lang] ? `<span class="text-sm text-ink-2">${esc(q.company[lang])}</span>` : ''}
            ${q.rating ? `<span class="flex text-gold" aria-label="${q.rating}/5">${icon('star', 'fill').repeat(q.rating)}</span>` : ''}
          </figcaption>
        </figure>`).join('');
  return `
  <section id="testimonials" class="relative overflow-hidden bg-bg-2 py-28 lg:py-40" aria-labelledby="testi-title" aria-roledescription="carousel"
           x-data="{ i: 0, n: ${list.length}, sx: 0, go(d) { this.i = (this.i + d + this.n) % this.n } }"
           @pointerdown="sx = $event.clientX" @pointerup="Math.abs($event.clientX - sx) > 50 && go($event.clientX < sx ? 1 : -1)">
    <span aria-hidden="true" class="pointer-events-none absolute -top-10 right-[4vw] select-none font-serif text-[28rem] leading-none text-gold/10">“</span>
    <div class="container-site relative grid gap-14 lg:grid-cols-12">
      <div class="lg:col-span-4">
        <p class="eyebrow" data-reveal="up">${esc(t.testimonials.eyebrow)}</p>
        <h2 id="testi-title" class="display h-md mt-8" data-split>${t.testimonials.titleHtml}</h2>
        <div class="mt-10 flex items-center gap-3">
          <button type="button" class="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-gold hover:text-gold" @click="go(-1)" aria-label="${esc(t.testimonials.prev)}">${icon('arrow-left')}</button>
          <button type="button" class="grid h-12 w-12 place-items-center rounded-full border border-ink/20 transition-colors hover:border-gold hover:text-gold" @click="go(1)" aria-label="${esc(t.testimonials.next)}">${icon('arrow-right')}</button>
          <span class="ml-3 font-display text-ink-2" aria-live="polite"><span class="text-ink" x-text="String(i + 1).padStart(2,'0')">01</span> / ${pad(list.length)}</span>
        </div>
      </div>
      <div class="grid lg:col-span-8">${slides}
      </div>
    </div>
    ${list.some((q) => q.sample) && site.flags.showDevNotes ? `<p class="container-site relative mt-14 text-xs text-ink-2">${icon('info')} ${esc(t.testimonials.sampleNotice)}</p>` : ''}
  </section>`;
}

/* ── Anatomy of a cut (light editorial, section 05a) ──────────────────── */
export function productAnatomy(ctx) {
  const { t, lang, base, icon, esc } = ctx;
  const p = live(ctx).find((x) => x.anatomy && x.anatomy.length);
  if (!p) return '';
  const pts = p.anatomy;
  const photo = p.gallery[0];
  const item = (a, i) => `
          <li class="anat-item" :data-active="active === ${i}" @mouseenter="active = ${i}" @focusin="active = ${i}" data-anat-item>
            <button type="button" class="anat-card flex w-full gap-5 border-t border-ink/15 py-6 text-left transition-colors" @click="active = ${i}" :aria-pressed="active === ${i}">
              <span class="anat-num grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/25 font-display text-sm transition-colors">${i + 1}</span>
              <span><span class="display block text-[clamp(1.6rem,2.2vw,2.2rem)]">${esc(a.label[lang])}</span><span class="mt-2 block text-sm text-ink-2">${esc(a.text[lang])}</span></span>
            </button>
          </li>`;
  const half = Math.ceil(pts.length / 2);
  return `
  <section id="anatomy" class="theme-paper relative overflow-hidden py-28 lg:py-36" aria-labelledby="anat-title" x-data="{ active: 0 }" data-anatomy>
    <div class="container-site">
      <div class="grid gap-8 text-center">
        <p class="eyebrow justify-center" data-reveal="up">${esc(t.anatomy.eyebrow)}</p>
        <h2 id="anat-title" class="display h-lg mx-auto max-w-[16ch]" data-split>${t.anatomy.titleHtml}</h2>
        <p class="lead mx-auto max-w-xl" data-reveal="up">${esc(t.anatomy.intro)}</p>
      </div>
      <div class="mt-16 grid items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-8">
        <ol class="order-2 lg:order-1 lg:col-span-3" data-anat-list>${pts.slice(0, half).map((a, i) => item(a, i)).join('')}</ol>
        <figure class="relative order-1 mx-auto w-full max-w-[460px] lg:order-2 lg:col-span-6" data-anat-figure>
          <div class="relative aspect-[768/1376] max-h-[86vh] w-full">
            ${ctx.img(fileOf(photo), 'absolute inset-0 h-full w-full object-cover', '(min-width: 1024px) 460px, 90vw')}
            ${pts.map((a, i) => `<button type="button" class="absolute -translate-x-1/2 -translate-y-1/2 p-2" style="left:${a.x}%;top:${a.y}%" @click="active = ${i}" aria-label="${i + 1}. ${esc(a.label[lang])}" data-anat-dot>
              <span class="anat-dot relative block transition-transform duration-500" :class="active === ${i} ? 'scale-125' : 'scale-90 opacity-80'"></span>
              <span class="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap bg-coal-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wideish text-cream transition-all duration-500" :class="active === ${i} ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'">${esc(a.label[lang])}</span>
            </button>`).join('')}
          </div>
          <figcaption class="mt-4 text-center text-[11px] uppercase tracking-wideish text-ink-2">${esc(p.name[lang])} — ${esc(t.anatomy.caption)}</figcaption>
        </figure>
        <ol class="order-3 lg:col-span-3" data-anat-list>${pts.slice(half).map((a, i) => item(a, i + half)).join('')}</ol>
      </div>
      <div class="mt-14 flex justify-center"><a href="${base}/products/${p.slug}" class="btn btn-gold">${esc(t.collection.details)} ${icon('arrow-right')}</a></div>
    </div>
  </section>`;
}

/* ── Small pieces ─────────────────────────────────────────────────────── */
export function productOptions(ctx) {
  const { lang, esc } = ctx;
  return `<div class="mt-2 flex flex-wrap gap-2">${live(ctx).map((p) => `
                <label class="cursor-pointer">
                  <input type="checkbox" class="peer sr-only" value="${esc(p.name[lang])}" x-model="f.products">
                  <span class="chip peer-checked:border-gold peer-checked:bg-gold peer-checked:text-coal-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-gold">${esc(p.name[lang])}</span>
                </label>`).join('')}</div>`;
}

export function footerProducts(ctx) {
  const { lang, base, esc } = ctx;
  return `<ul class="space-y-3 text-sm">${live(ctx).map((p) => `<li><a class="text-ink-2 transition-colors hover:text-ink" href="${base}/products/${p.slug}">${esc(p.name[lang])}</a></li>`).join('')}</ul>`;
}

export function contactList(ctx) {
  const { t, lang, icon, esc, site } = ctx;
  const c = site.contact;
  const pendingTxt = `<span class="text-ink-2/60 italic">${esc(t.footer.pending)}</span>`;
  const row = (ic, label, val) => `<li class="flex gap-3"><span class="mt-0.5 text-gold">${icon(ic)}</span><span><span class="block text-[10px] font-semibold uppercase tracking-wideish text-ink-2">${esc(label)}</span>${val}</span></li>`;
  return `<ul class="space-y-5 text-sm">
        ${row('phone', t.footer.phone, c.phone ? `<a href="tel:${esc(c.phone.replace(/\s/g, ''))}" class="hover:text-gold">${esc(c.phone)}</a>` : pendingTxt)}
        ${row('envelope-simple', t.footer.email, c.email ? `<a href="mailto:${esc(c.email)}" class="hover:text-gold">${esc(c.email)}</a>` : pendingTxt)}
        ${row('map-pin', t.footer.address, c.address[lang] ? `<span>${esc(c.address[lang])}</span>` : pendingTxt)}
        ${row('whatsapp-logo', 'WhatsApp', `<a href="#" data-wa-link class="hover:text-gold">${site.whatsapp.number ? '+' + esc(site.whatsapp.number) : esc(t.wa.tooltip)}</a>`)}
      </ul>`;
}

export function socialLinks(ctx) {
  const { icon, esc, site } = ctx;
  if (!site.social.length) return '';
  return `<ul class="mt-6 flex gap-2">${site.social.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}" class="grid h-10 w-10 place-items-center rounded-full border border-cream/15 text-lg transition-colors hover:border-gold hover:text-gold">${icon(s.icon)}</a></li>`).join('')}</ul>`;
}

/* ── Structured data ──────────────────────────────────────────────────── */
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\{\{productList\}\}/g, '');
export function jsonLd(ctx) {
  const { t, lang, site } = ctx;
  const items = live(ctx);
  const graph = [
    { '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/images/suppa-logo.webp`,
      ...(site.contact.email ? { email: site.contact.email } : {}), ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
      sameAs: site.social.map((s) => s.url) },
    { '@type': 'WebSite', '@id': `${site.url}/#site`, url: site.url, name: site.name, inLanguage: lang, publisher: { '@id': `${site.url}/#org` } },
    { '@type': 'ItemList', name: t.collection.eyebrow, itemListElement: items.map((p, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': 'Product', name: p.name[lang], description: p.description[lang], image: site.url + p.mainImage.src,
        brand: { '@type': 'Brand', name: 'SUPPA CO' }, url: `${site.url}${ctx.base}/products/${p.slug}` } })) },
    { '@type': 'FAQPage', mainEntity: [1, 2, 3, 4, 5].map((n) => ({ '@type': 'Question', name: t.faq[`q${n}`],
      acceptedAnswer: { '@type': 'Answer', text: strip(t.faq[`a${n}Html`]).replace(/\s+/g, ' ').trim() + (n === 1 ? ' ' + items.map((p) => p.name[lang]).join(', ') : '') } })) },
  ];
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

/* ── Inner pages (prepared architecture) ──────────────────────────────── */
export function pageHero(ctx) {
  const { t, esc, page, product, lang } = ctx;
  const title = product ? product.name[lang] : ctx.get(t, `pages.${page.key}.title`);
  const eyebrow = product ? product.subtitle[lang] : ctx.get(t, `pages.${page.key}.eyebrow`);
  const intro = product ? product.description[lang] : ctx.get(t, `pages.${page.key}.intro`);
  return `
  <section class="theme-dark relative overflow-hidden bg-coal-900 pb-20 pt-44 lg:pb-28 lg:pt-56">
    <img src="/images/hero/smoke-trail.webp" alt="" aria-hidden="true" class="smoke-layer animate-drift absolute inset-0 h-full w-full object-cover opacity-25">
    <div class="container-site relative">
      <p class="eyebrow" data-reveal="up">${esc(eyebrow)}</p>
      <h1 class="display h-xl mt-8 max-w-[14ch] text-cream" data-split>${esc(title)}</h1>
      <p class="lead mt-8 max-w-xl" data-reveal="up">${esc(intro)}</p>
    </div>
  </section>`;
}

export function productsIndex(ctx) {
  const { t, lang, base, icon, esc } = ctx;
  return `<div class="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">${live(ctx).map((p, i) => `
      <article data-reveal="up">
        <a href="${base}/products/${p.slug}" class="group block">
          <div class="img-frame aspect-[3/4]">${ctx.img(fileOf(p.gallery[SHOWCASE[p.id]?.main ?? 0]), 'h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105', '(min-width: 1024px) 24vw, 50vw')}</div>
          <p class="mt-5 font-display text-sm text-gold">${pad(i + 1)}</p>
          <h2 class="display mt-1 text-3xl transition-colors group-hover:text-gold">${esc(p.name[lang])}</h2>
          <p class="mt-2 text-sm text-ink-2">${esc(p.subtitle[lang])}</p>
          <span class="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wideish">${esc(t.collection.details)} ${icon('arrow-right')}</span>
        </a>
      </article>`).join('')}</div>`;
}

export function productDetail(ctx) {
  const { t, lang, base, icon, esc, product: p, site } = ctx;
  const others = live(ctx).filter((x) => x.id !== p.id);
  const attrs = p.attributes.map((a) => `<div class="flex justify-between gap-6 py-3 text-sm"><dt class="text-ink-2">${esc(a.label[lang])}</dt><dd class="${a.value ? '' : 'italic text-ink-2/70'}">${esc(a.value ? a.value[lang] : t.spotlight.pendingValue)}</dd></div>`).join('');
  const gallery = p.gallery.map((g, i) => `
          <button type="button" class="g-item img-frame relative block w-full ${i === 0 ? 'aspect-[4/5] sm:col-span-2' : 'aspect-[3/4]'}" @click="$store.lightbox.openProduct('${p.id}', ${i})" aria-label="${esc(t.gallery.open)}: ${esc(g.alt[lang])}">
            ${ctx.img(fileOf(g), 'absolute inset-0 h-full w-full object-cover', i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw', i === 0)}
          </button>`).join('');
  return `
  <section class="py-20 lg:py-28">
    <div class="container-site grid gap-14 lg:grid-cols-12">
      <div class="grid gap-4 sm:grid-cols-2 lg:col-span-7" aria-label="${esc(t.pages.product.gallery)}">${gallery}
      </div>
      <aside class="lg:col-span-4 lg:col-start-9">
        <div class="lg:sticky lg:top-28">
          ${site.flags.showDevNotes && !p.approved ? `<span class="dev-badge">${icon('info')} ${esc(t.common.devNote)}</span>` : ''}
          <h2 class="mt-6 text-[11px] font-semibold uppercase tracking-eyebrow text-gold">${esc(t.pages.product.characteristics)}</h2>
          <ul class="mt-4 flex flex-wrap gap-2">${p.characteristics.map((c) => `<li class="chip">${esc(c[lang])}</li>`).join('')}</ul>
          <h2 class="mt-10 text-[11px] font-semibold uppercase tracking-eyebrow text-gold">${esc(t.pages.product.attributes)}</h2>
          <dl class="mt-3 divide-y divide-ink/10 border-y border-ink/10">${attrs}</dl>
          <div class="mt-10 flex flex-wrap gap-3">
            <a href="${base}/#inquiry" class="btn btn-gold">${esc(t.pages.product.inquire)} ${icon('arrow-right')}</a>
            <a href="#" data-wa-link class="btn btn-ghost">${icon('whatsapp-logo')} WhatsApp</a>
          </div>
          <a href="${base}/products" class="mt-10 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wideish text-ink-2 hover:text-gold">${icon('arrow-left')} ${esc(t.pages.product.back)}</a>
        </div>
      </aside>
    </div>
  </section>
  <section class="border-t border-ink/10 py-20 lg:py-28">
    <div class="container-site">
      <h2 class="display h-md">${esc(t.pages.product.others)}</h2>
      <div class="mt-12 grid gap-8 sm:grid-cols-3">${others.map((o) => `
        <a href="${base}/products/${o.slug}" class="group block">
          <div class="img-frame aspect-[4/5]">${ctx.img(fileOf(o.gallery[SHOWCASE[o.id]?.main ?? 0]), 'h-full w-full object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105', '(min-width: 640px) 32vw, 100vw')}</div>
          <h3 class="display mt-5 text-2xl transition-colors group-hover:text-gold">${esc(o.name[lang])}</h3>
        </a>`).join('')}</div>
    </div>
  </section>
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name[lang], description: p.description[lang],
    image: p.gallery.map((g) => site.url + g.src), brand: { '@type': 'Brand', name: 'SUPPA CO' }, category: p.subtitle[lang] }).replace(/</g, '\\u003c')}</script>`;
}
