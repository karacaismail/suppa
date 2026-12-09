/**
 * Image pipeline — converts the original SUPPA CO assets into optimized WebP.
 *
 *   npm run images
 *
 * Source folders (override with env vars):
 *   SUPPA_PRODUCTS_SRC  default ../ürünler/hazir
 *   SUPPA_LOGOS_SRC     default ../logolar
 *   SUPPA_STOCK_SRC     default ../v2/assets/images/atmosphere  (Pexels smoke textures, see docs/IMAGE-CREDITS.md)
 *
 * Product photos are only re-encoded and resized. Logos are re-encoded with their
 * alpha channel untouched — never recoloured, cropped or distorted (the favicon is the
 * only derivative: the circular "CO" emblem, scaled into a square canvas).
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'images');
const PRODUCTS_SRC = process.env.SUPPA_PRODUCTS_SRC || path.resolve(ROOT, '..', 'ürünler', 'hazir');
const LOGOS_SRC = process.env.SUPPA_LOGOS_SRC || path.resolve(ROOT, '..', 'logolar');
const STOCK_SRC = process.env.SUPPA_STOCK_SRC || path.resolve(ROOT, '..', 'v2', 'assets', 'images', 'atmosphere');

// product folder  <-  original file prefix
const PRODUCT_MAP = {
  'product-01': 'dana-antrikot-fume',
  'product-02': 'dana-fume-salam',
  'product-03': 'dana-kontrafile-kuru-et',
  'product-04': 'karabiberli-roastbeef-fume',
};

const mk = (p) => fs.mkdirSync(p, { recursive: true });
for (const d of ['logo', 'hero', 'story', 'production', 'gallery', 'og', 'products',
  ...Array.from({ length: 7 }, (_, i) => `products/product-0${i + 1}`)]) mk(path.join(OUT, d));

const log = (...a) => console.log('  ', ...a);

async function products() {
  const files = fs.readdirSync(PRODUCTS_SRC).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  for (const [folder, prefix] of Object.entries(PRODUCT_MAP)) {
    const mine = files.filter((f) => f.startsWith(prefix + '_'));
    for (const f of mine) {
      const n = f.match(/_(\d+)\./)[1];
      const base = path.join(OUT, 'products', folder, `${prefix}-${n}`);
      const src = path.join(PRODUCTS_SRC, f);
      await sharp(src).resize({ width: 768, withoutEnlargement: true }).webp({ quality: 82, effort: 6 }).toFile(base + '.webp');
      await sharp(src).resize({ width: 440 }).webp({ quality: 76, effort: 6 }).toFile(base + '-sm.webp');
      log(folder, path.basename(base));
    }
  }
}

async function logos() {
  const L = (n) => path.join(LOGOS_SRC, `suppa-logo_0${n}.png`);
  const enc = (n, out, width = 1200) =>
    sharp(L(n)).resize({ width }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(out);
  await enc(1, path.join(OUT, 'suppa-logo.webp'));             // spec location (primary, gold — for dark backgrounds)
  await enc(1, path.join(OUT, 'logo', 'suppa-logo-gold.webp'));
  await enc(1, path.join(OUT, 'logo', 'suppa-logo-gold-sm.webp'), 520);
  await enc(3, path.join(OUT, 'logo', 'suppa-logo-mono-dark.webp'));  // for light backgrounds
  await enc(3, path.join(OUT, 'logo', 'suppa-logo-mono-dark-sm.webp'), 520);
  await enc(2, path.join(OUT, 'logo', 'suppa-logo-outline.webp'));
  await enc(4, path.join(OUT, 'logo', 'suppa-logo-flat.webp'));
  // Favicon: the circular CO emblem of the original logo, unaltered, centred on a square.
  const meta = await sharp(L(1)).metadata();
  const s = meta.width / 2576; // the emblem sits at x≈1305–1955, full height, in a 2576-wide frame
  const ew = Math.round(660 * s), eh = meta.height;
  const r = Math.round(326 * s);
  const circle = Buffer.from(`<svg width="${ew}" height="${eh}"><circle cx="${Math.round(330 * s)}" cy="${Math.round(eh / 2)}" r="${r}" fill="#fff"/></svg>`);
  const emblem = await sharp(L(1)).extract({ left: Math.round(1300 * s), top: 0, width: ew, height: eh })
    .composite([{ input: circle, blend: 'dest-in' }]).png().toBuffer();
  const sq = Math.max(ew, eh);
  const square = await sharp({ create: { width: sq, height: sq, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: emblem, gravity: 'center' }]).png().toBuffer();
  await sharp(square).resize(512, 512).png().toFile(path.join(OUT, 'logo', 'icon-512.png'));
  await sharp(square).resize(180, 180).flatten({ background: '#080808' }).png().toFile(path.join(OUT, 'logo', 'apple-touch-icon.png'));
  await sharp(square).resize(48, 48).png().toFile(path.join(OUT, 'logo', 'favicon-48.png'));
  log('logos + favicon');
}

async function stock() {
  // Licensed Pexels smoke textures (black background, used with screen blending).
  for (const n of ['smoke-white', 'smoke-trail', 'smoke-gold']) {
    const src = path.join(STOCK_SRC, `${n}.webp`);
    if (!fs.existsSync(src)) { log('skip (missing)', n); continue; }
    await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(OUT, 'hero', `${n}.webp`));
    log('stock', n);
  }
}

async function og() {
  // Open Graph card: original logo + original product photo on brand black.
  const photo = await sharp(path.join(PRODUCTS_SRC, 'karabiberli-roastbeef-fume_01.jpg'))
    .resize(420, 630, { fit: 'cover' }).toBuffer();
  const logo = await sharp(path.join(LOGOS_SRC, 'suppa-logo_01.png')).resize({ width: 620 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#080808' } })
    .composite([{ input: photo, left: 780, top: 0 }, { input: logo, left: 80, top: 240 }])
    .jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, 'og', 'og-default.jpg'));
  log('og image');
}

console.log('SUPPA CO image pipeline');
await products();
await logos();
await stock();
await og();
console.log('done →', path.relative(ROOT, OUT));
