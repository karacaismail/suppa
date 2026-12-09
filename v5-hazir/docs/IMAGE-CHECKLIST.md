# Missing assets checklist

Drop originals into `../ürünler/hazir` (name: `<slug>_01.jpg … _06.jpg`), add the folder mapping in
`scripts/images.mjs → PRODUCT_MAP`, run `npm run images`, then fill the product in `src/data/products.js`.

| Item | Needed | Notes |
|---|---|---|
| Product 05 | Name, short description, 6 photos (1 studio on neutral background, 1 macro, 2 styled, 2 serving) | Same lighting language as current set |
| Product 06 | Same as above | |
| Product 07 | Same as above | |
| Packaging | 2–3 photos of real packs / labels | Fills "Ambalaj" in section 08 (currently a placeholder tile) |
| Production facility | 4–6 real photos: preparation, smoking, slicing, quality control | Must be SUPPA CO's own facility — never generated |
| Team / hands | 1–2 photos of staff at work (optional) | |
| Testimonials | Real quotes with written permission; name/company optional | Replace `sample: true` entries |
| Contact data | Phone, e-mail, sales e-mail, address, WhatsApp number | `src/data/site.js` |
| Product facts | Pack sizes, weights, storage | `attributes` with `value: null` in `products.js` |
| Legal texts | Privacy, KVKK, cookies, legal notice | Prepared routes exist |
