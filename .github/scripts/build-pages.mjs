// Bu betik GitHub Pages yayın klasörünü hazırlar.
// v6 sürümü sitenin kökünde yayınlanır.
// v5 sürümü "/v5" alt klasöründe yayınlanır.
// v5 bağlantıları site kökünden başlar. Betik bu bağlantıların başına alt klasör yolunu ekler.
// Kullanım: node .github/scripts/build-pages.mjs <çıktı klasörü>
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '_site'));
const BASE = (process.env.PAGES_BASE || '/suppa').replace(/\/$/, '');
const V5_BASE = `${BASE}/v5`;
const V6_DIR = path.join(ROOT, 'v6 - hazir');
const V5_DIST = path.join(ROOT, 'v5-hazir', 'dist');

const skip = (src) => !/(^|[\\/])(\.claude|\.DS_Store)$/.test(src);

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(V6_DIR, OUT, { recursive: true, filter: skip });
fs.cpSync(V5_DIST, path.join(OUT, 'v5'), { recursive: true, filter: skip });

// v5 içindeki üst düzey adlar bilinen yol başlangıçlarıdır. Örneğin "/images" ve "/products".
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const names = fs.readdirSync(V5_DIST)
  .filter((n) => n !== 'index.html' && skip(n))
  .map((n) => escapeRe(n.replace(/\.html$/, '')));
const knownPath = new RegExp(`(["'\`(]|,\\s)/(${names.join('|')})(?=[/"'\`#?)\\s]|$)`, 'g');
const rootLink = /(\bhref=["']|"start_url":")\/(?=["'#?])/g;

const isText = (file) => /\.(html|css|webmanifest)$/.test(file)
  || (file.endsWith('.js') && !file.includes(`${path.sep}vendor${path.sep}`));

let changed = 0;
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!isText(file)) continue;
    const before = fs.readFileSync(file, 'utf8');
    const after = before
      .replace(knownPath, `$1${V5_BASE}/$2`)
      .replace(rootLink, `$1${V5_BASE}/`);
    if (after !== before) { fs.writeFileSync(file, after); changed += 1; }
  }
};
walk(path.join(OUT, 'v5'));

console.log(`Yayın klasörü hazır: ${OUT}`);
console.log(`v5 için düzeltilen dosya sayısı: ${changed}`);
