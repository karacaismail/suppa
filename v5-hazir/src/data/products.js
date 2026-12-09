/**
 * SUPPA CO — central product data (single source of truth).
 *
 * Used by: the build (product showcase, spotlight, gallery, FAQ, JSON-LD, /products/[slug]
 * pages) and, serialized, by the browser (lightbox, spotlight, product galleries).
 *
 * RULES
 *  - Product names come from the original photo file names supplied by SUPPA CO.
 *  - Descriptions only describe what the photographs show. They are marked
 *    `approved: false` until SUPPA CO confirms the copy. Do NOT add production methods,
 *    ingredients, weights, certifications or claims that SUPPA CO has not verified.
 *  - `attributes` with value `null` are hidden on the site. Fill them when confirmed.
 *  - Products 05–07 are reserved slots (`pending: true`): photographs are missing.
 *    See docs/IMAGE-CHECKLIST.md. Hide them with site.flags.showPendingProducts = false.
 *
 * Every text field is { tr, en } — add `ru`, `ar` later without changing the structure.
 */

const IMG = (folder, file) => ({
  src: `/images/products/${folder}/${file}.webp`,
  srcSm: `/images/products/${folder}/${file}-sm.webp`,
  width: 768,
  height: 1376,
});

const photo = (folder, prefix, n, kind, tr, en) => ({ ...IMG(folder, `${prefix}-0${n}`), kind, alt: { tr, en } });

export const products = [
  {
    id: 'product-01',
    slug: 'dana-antrikot-fume',
    order: 1,
    featured: true,
    pending: false,
    name: { tr: 'Dana Antrikot Füme', en: 'Smoked Beef Ribeye' },
    subtitle: { tr: 'Antrikot · Füme', en: 'Ribeye · Smoked' },
    description: {
      tr: 'Belirgin mermerlenmesi ve altın tonlu füme yüzeyiyle; bütün hâlde de, ince dilimlerde de sofrada iddialı bir duruş.',
      en: 'Defined marbling and a golden smoked surface — confident on the table, whole or in thin slices.',
    },
    approved: false,
    characteristics: [
      { tr: 'Dana eti', en: 'Beef' },
      { tr: 'Antrikot', en: 'Ribeye cut' },
      { tr: 'Füme', en: 'Smoked' },
    ],
    attributes: [
      { key: 'cut', label: { tr: 'Kesim', en: 'Cut' }, value: { tr: 'Antrikot', en: 'Ribeye' } },
      { key: 'process', label: { tr: 'İşlem', en: 'Process' }, value: { tr: 'Füme', en: 'Smoked' } },
      { key: 'format', label: { tr: 'Ambalaj / Gramaj', en: 'Pack / Weight' }, value: null },
      { key: 'storage', label: { tr: 'Saklama', en: 'Storage' }, value: null },
    ],
    accent: 'gold',
    // Collection atmosphere: background tone while this product is on stage.
    tone: '#2a1409',
    // "Anatomy" callouts — only what is visible in the studio photograph (gallery[0]).
    // x / y are percentages of the photo frame. Edit freely; keep them observational.
    anatomy: [
      { x: 14, y: 44, label: { tr: 'Füme yüzey', en: 'Smoked surface' }, text: { tr: 'Dumanın altın ve amber tonlarına boyadığı dış yüzey.', en: 'An outer surface coloured gold and amber by smoke.' } },
      { x: 46, y: 34, label: { tr: 'File deseni', en: 'Net pattern' }, text: { tr: 'Yüzeyde görülen karakteristik file izi.', en: 'The characteristic netting pattern on the surface.' } },
      { x: 83, y: 45, label: { tr: 'Mermerlenme', en: 'Marbling' }, text: { tr: 'Antrikot kesitinde beliren ince yağ damarları.', en: 'Fine veins of fat across the ribeye cut face.' } },
      { x: 62, y: 60, label: { tr: 'Kesit', en: 'Cut face' }, text: { tr: 'Koyu ve derin renkli, temiz kesit yüzeyi.', en: 'A clean cut face with a deep, dark colour.' } },
    ],
    mainImage: IMG('product-01', 'dana-antrikot-fume-01'),
    heroImage: IMG('product-01', 'dana-antrikot-fume-02'),
    gallery: [
      photo('product-01', 'dana-antrikot-fume', 1, 'studio', 'Dana antrikot füme, stüdyo çekimi', 'Smoked beef ribeye, studio shot'),
      photo('product-01', 'dana-antrikot-fume', 2, 'styled', 'Ahşap kesme tahtasında dilimlenmiş dana antrikot füme', 'Sliced smoked beef ribeye on a wooden board'),
      photo('product-01', 'dana-antrikot-fume', 3, 'macro', 'Dana antrikot füme kesit yüzeyinde mermerlenme detayı', 'Marbling detail on the cut face of smoked beef ribeye'),
      photo('product-01', 'dana-antrikot-fume', 4, 'styled', 'Arduvaz zemin üzerinde dana antrikot füme dilimleri', 'Smoked beef ribeye slices on slate'),
      photo('product-01', 'dana-antrikot-fume', 5, 'serving', 'Dana antrikot füme ile hazırlanmış kızarmış ekmek sunumu', 'Toast serving idea with smoked beef ribeye'),
      photo('product-01', 'dana-antrikot-fume', 6, 'styled', 'Koyu ahşap üzerinde dilimlenmiş dana antrikot füme', 'Sliced smoked beef ribeye on dark wood'),
    ],
  },
  {
    id: 'product-02',
    slug: 'dana-fume-salam',
    order: 2,
    featured: true,
    pending: false,
    name: { tr: 'Dana Füme Salam', en: 'Smoked Beef Salami' },
    subtitle: { tr: 'Salam · Füme', en: 'Salami · Smoked' },
    description: {
      tr: 'Dumanın renk verdiği kabuğu ve karakterli kesitiyle; kahvaltıdan sandviçe, paylaşım tabağından mutfağa.',
      en: 'A smoke-coloured casing and a characterful cut — from breakfast and sandwiches to sharing boards.',
    },
    approved: false,
    characteristics: [
      { tr: 'Dana eti', en: 'Beef' },
      { tr: 'Salam', en: 'Salami' },
      { tr: 'Füme', en: 'Smoked' },
    ],
    attributes: [
      { key: 'type', label: { tr: 'Tür', en: 'Type' }, value: { tr: 'Salam', en: 'Salami' } },
      { key: 'process', label: { tr: 'İşlem', en: 'Process' }, value: { tr: 'Füme', en: 'Smoked' } },
      { key: 'format', label: { tr: 'Ambalaj / Gramaj', en: 'Pack / Weight' }, value: null },
      { key: 'storage', label: { tr: 'Saklama', en: 'Storage' }, value: null },
    ],
    accent: 'red',
    tone: '#320b0e',
    mainImage: IMG('product-02', 'dana-fume-salam-01'),
    heroImage: IMG('product-02', 'dana-fume-salam-03'),
    gallery: [
      photo('product-02', 'dana-fume-salam', 1, 'studio', 'Dana füme salam, stüdyo çekimi', 'Smoked beef salami, studio shot'),
      photo('product-02', 'dana-fume-salam', 2, 'styled', 'Ahşap tahtada dilimlenmiş dana füme salam', 'Sliced smoked beef salami on a wooden board'),
      photo('product-02', 'dana-fume-salam', 3, 'macro', 'Dana füme salam kesit detayı', 'Cut-face detail of smoked beef salami'),
      photo('product-02', 'dana-fume-salam', 4, 'serving', 'Ekmek, peynir ve sebzelerle dana füme salam sunumu', 'Smoked beef salami served with bread, cheese and vegetables'),
      photo('product-02', 'dana-fume-salam', 5, 'serving', 'Dana füme salamlı sandviç', 'Sandwich with smoked beef salami'),
      photo('product-02', 'dana-fume-salam', 6, 'chef', 'Profesyonel mutfakta dana füme salam dilimlenirken', 'Smoked beef salami being sliced in a professional kitchen'),
    ],
  },
  {
    id: 'product-03',
    slug: 'dana-kontrafile-kuru-et',
    order: 3,
    featured: true,
    pending: false,
    name: { tr: 'Dana Kontrafile Kuru Et', en: 'Dried Beef Striploin' },
    subtitle: { tr: 'Kontrafile · Kuru Et', en: 'Striploin · Dried' },
    description: {
      tr: 'Koyu, derin rengi ve ince yağ çizgisiyle; paylaşım tabaklarının ve zarif sunumların sessiz yıldızı.',
      en: 'Deep colour and a fine line of fat — the quiet star of sharing boards and refined plates.',
    },
    approved: false,
    characteristics: [
      { tr: 'Dana eti', en: 'Beef' },
      { tr: 'Kontrafile', en: 'Striploin cut' },
      { tr: 'Kuru et', en: 'Dried meat' },
    ],
    attributes: [
      { key: 'cut', label: { tr: 'Kesim', en: 'Cut' }, value: { tr: 'Kontrafile', en: 'Striploin' } },
      { key: 'process', label: { tr: 'İşlem', en: 'Process' }, value: { tr: 'Kuru et', en: 'Dried' } },
      { key: 'format', label: { tr: 'Ambalaj / Gramaj', en: 'Pack / Weight' }, value: null },
      { key: 'storage', label: { tr: 'Saklama', en: 'Storage' }, value: null },
    ],
    accent: 'gold',
    tone: '#1f1710',
    mainImage: IMG('product-03', 'dana-kontrafile-kuru-et-01'),
    heroImage: IMG('product-03', 'dana-kontrafile-kuru-et-02'),
    gallery: [
      photo('product-03', 'dana-kontrafile-kuru-et', 1, 'studio', 'Dana kontrafile kuru et, stüdyo çekimi', 'Dried beef striploin, studio shot'),
      photo('product-03', 'dana-kontrafile-kuru-et', 2, 'styled', 'Arduvaz zeminde dilimlenmiş dana kontrafile kuru et', 'Sliced dried beef striploin on slate'),
      photo('product-03', 'dana-kontrafile-kuru-et', 3, 'macro', 'Dana kontrafile kuru et yakın plan', 'Dried beef striploin close-up'),
      photo('product-03', 'dana-kontrafile-kuru-et', 4, 'serving', 'Zeytin, incir ve peynirle paylaşım tabağı', 'Sharing board with olives, figs and cheese'),
      photo('product-03', 'dana-kontrafile-kuru-et', 5, 'serving', 'Çay ve yumurta ile kahvaltı sunumu', 'Breakfast serving idea with tea and eggs'),
      photo('product-03', 'dana-kontrafile-kuru-et', 6, 'styled', 'Kâğıt üzerinde dilimlenmiş dana kontrafile kuru et', 'Sliced dried beef striploin on paper'),
    ],
  },
  {
    id: 'product-04',
    slug: 'karabiberli-roastbeef-fume',
    order: 4,
    featured: true,
    pending: false,
    name: { tr: 'Karabiberli Roastbeef Füme', en: 'Peppered Smoked Roast Beef' },
    subtitle: { tr: 'Roastbeef · Karabiber · Füme', en: 'Roast Beef · Black Pepper · Smoked' },
    description: {
      tr: 'Karabiber kaplı dış yüzeyi ve yumuşak pembe kesitiyle; sandviçlerde ve restoran tabaklarında güçlü bir karakter.',
      en: 'A black-pepper crust and a soft pink cut — a strong character in sandwiches and on restaurant plates.',
    },
    approved: false,
    characteristics: [
      { tr: 'Dana eti', en: 'Beef' },
      { tr: 'Karabiber', en: 'Black pepper' },
      { tr: 'Füme', en: 'Smoked' },
    ],
    attributes: [
      { key: 'type', label: { tr: 'Tür', en: 'Type' }, value: { tr: 'Roastbeef', en: 'Roast beef' } },
      { key: 'coating', label: { tr: 'Kaplama', en: 'Coating' }, value: { tr: 'Karabiber', en: 'Black pepper' } },
      { key: 'process', label: { tr: 'İşlem', en: 'Process' }, value: { tr: 'Füme', en: 'Smoked' } },
      { key: 'format', label: { tr: 'Ambalaj / Gramaj', en: 'Pack / Weight' }, value: null },
    ],
    accent: 'gold',
    tone: '#121110',
    mainImage: IMG('product-04', 'karabiberli-roastbeef-fume-01'),
    heroImage: IMG('product-04', 'karabiberli-roastbeef-fume-02'),
    gallery: [
      photo('product-04', 'karabiberli-roastbeef-fume', 1, 'studio', 'Karabiberli roastbeef füme, koyu stüdyo çekimi', 'Peppered smoked roast beef, dark studio shot'),
      photo('product-04', 'karabiberli-roastbeef-fume', 2, 'styled', 'Arduvaz zeminde dilimlenmiş karabiberli roastbeef füme', 'Sliced peppered smoked roast beef on slate'),
      photo('product-04', 'karabiberli-roastbeef-fume', 3, 'macro', 'Karabiber kaplamanın yakın plan detayı', 'Close-up of the black pepper crust'),
      photo('product-04', 'karabiberli-roastbeef-fume', 4, 'styled', 'Baharatlarla karabiberli roastbeef füme dilimleri', 'Peppered smoked roast beef slices with spices'),
      photo('product-04', 'karabiberli-roastbeef-fume', 5, 'serving', 'Karabiberli roastbeef füme ile açık sandviç sunumu', 'Open sandwich serving idea with peppered smoked roast beef'),
      photo('product-04', 'karabiberli-roastbeef-fume', 6, 'chef', 'Profesyonel mutfakta karabiberli roastbeef füme dilimlenirken', 'Peppered smoked roast beef being sliced in a professional kitchen'),
      photo('product-04', 'karabiberli-roastbeef-fume', 7, 'styled', 'Havan ve bıçakla karabiberli roastbeef füme', 'Peppered smoked roast beef with mortar and knife'),
    ],
  },
  // ── Reserved slots: photographs and verified information are pending ──────────
  ...[5, 6, 7].map((n) => ({
    id: `product-0${n}`,
    slug: `product-0${n}`,
    order: n,
    featured: false,
    pending: true,
    name: { tr: `Ürün 0${n}`, en: `Product 0${n}` },
    subtitle: { tr: 'Bilgi ve fotoğraf bekleniyor', en: 'Details and photography pending' },
    description: {
      tr: 'Bu ürünün adı, açıklaması ve fotoğrafları SUPPA CO tarafından onaylandığında yayınlanacak.',
      en: 'Name, description and photographs will be published once confirmed by SUPPA CO.',
    },
    approved: false,
    characteristics: [],
    attributes: [],
    accent: 'gold',
    tone: '#0c0c0c',
    mainImage: null,
    heroImage: null,
    gallery: [],
  })),
];

export default products;
