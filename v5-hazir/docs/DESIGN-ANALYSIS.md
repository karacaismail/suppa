# SUPPA CO Double Smoke — Design analysis & direction

## 1. Reference: freshdrink.com.tr (inspected in a live browser, 2026-12-04)

| Area | What the reference does |
|---|---|
| Visual language | Bold flat colour fields, one hero object per screen, playful but tightly art-directed. Bricolage Grotesque + Poppins. |
| Header | Logo left, three pill links right. Transparent over the opening, pale fill after scrolling. |
| Hero / opening | One very long pinned scene (~18,400 px): the object in the centre morphs flavour to flavour (fruit → can). Fixed tagline on the left, progress bar along the bottom. |
| Section transitions | The **whole background colour changes per product** while pinned; then sections alternate hard between dark (motto, ice) and light (anatomy, FAQ, contact). |
| Scroll interactions | Scrubbed pinning, big outlined product name behind the object, rising bubbles particles. |
| Product presentation | "Which one is yours?" picker: chips left, product centre, attributes right; colour follows the selection. |
| Light editorial | An "anatomy" section: the product on a light background with labelled callouts. |
| Other | Dark marquee band, three numbered cards, white FAQ accordion, mint contact form, big sign-off, floating WhatsApp circle. |
| Mobile | Same order, stacked; pinning kept short. |

**Patterns adapted (not copied):** product-driven atmosphere shifts · giant outlined product name · annotated anatomy on a light ground · strong dark/light alternation · picker-style product details · persistent floating WhatsApp.
**Not taken:** branding, copy, flat candy palette, bubbles, exact layouts.

## 2. SUPPA CO direction

Black dominates, but the page breathes through **four atmospheres**:

| Atmosphere | Token | Used in |
|---|---|---|
| Deep black `#080808` | default | Hero, story, gallery, B2B, final, footer |
| Charcoal `#141414` | `bg-bg-2` | Product details, why, testimonials |
| Smoked oak `#1A130E` | `.theme-wood` | Production & craftsmanship |
| Butcher paper `#EFE9DE` | `.theme-paper` | Brand intro, anatomy, food inspiration, FAQ |
| Product tones | `products.js → tone` | Collection: ember / oxblood / walnut / pepper |

Typography: Antonio (condensed display, uppercase) · Instrument Serif italic (emotional accents) · Manrope (body).
Accents: gold for interaction and numbering, brand red only for small signals (dots, rules, anatomy points).

## 3. Section map & motion

| # | Section | Atmosphere | Motion signature |
|---|---|---|---|
| 01 | Hero | black | Three.js layered scene (photo plane + procedural smoke + embers), pointer camera, scroll push-in; DOM fallback |
| 02 | Brand intro | paper | Scrubbed outline marquee, word-split headline, mask reveals, parallax pair |
| 03 | Collection | product tones | Horizontal pin, background tone + outlined name swap per product, inner parallax; snap carousel on touch |
| 04 | Double Smoke story | black | 7-step pinned "commercial": wipe → zoom → knife cut → smoke → circular reveal → logo |
| 04a | Anatomy | paper | Pill-to-frame clip reveal, staggered callout dots, linked list |
| 05 | Product details | charcoal | Tabs + angle thumbnails, clip-path image switching, lightbox |
| 06 | Gallery | black | Masonry, filters, hover zoom + caption, full-screen lightbox |
| 07 | Why SUPPA CO | charcoal | Editorial index, cursor-following photo preview |
| 08 | Production | wood | Sticky intro, offset grid, hover scale |
| 09 | Food inspiration | paper | Asymmetric collage, parallax lead image |
| 10 | Corporate | black | Full-bleed image, process steps, inquiry form |
| 11 | Experiences | charcoal | Fade/slide carousel, swipe |
| 12 | FAQ | paper | Alpine accordion |
| 13 | Final CTA | black | Scrubbed clip-path opening of the image |
| — | Footer | black | Image + CTA layer, 4 columns, legal |

Global: Lenis smooth scroll, header hide/show + gold page-progress line, `prefers-reduced-motion` → no pinning, everything static and readable.

## 4. Content honesty
- Only 4 products have photographs; slots 05–07 render as "Coming soon" (`site.flags.showPendingProducts`).
- Product descriptions and anatomy notes describe only what the photos show (`approved: false`).
- Production images are product details, labelled as such — no generated "factory" imagery.
- Testimonials are labelled development placeholders (`site.testimonials`, `sample: true`).
- Contact phone / e-mail / WhatsApp number are empty in `src/data/site.js` until confirmed.
