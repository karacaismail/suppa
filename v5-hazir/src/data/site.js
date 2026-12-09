/**
 * SUPPA CO — global site configuration.
 * Everything a non-developer may need to edit lives here.
 * Values in [brackets] or empty strings are PLACEHOLDERS — do not publish them unverified.
 */
export const site = {
  name: 'SUPPA CO DOUBLE SMOKE',
  shortName: 'SUPPA CO',
  url: 'https://www.suppaco.com', // [placeholder] final production domain

  // Languages. Add 'ru' and 'ar' here once src/i18n/ru.js and ar.js exist.
  // The first entry is the default language and is served at the root ("/").
  languages: [
    { code: 'tr', label: 'TR', name: 'Türkçe', dir: 'ltr', locale: 'tr_TR', prefix: '' },
    { code: 'en', label: 'EN', name: 'English', dir: 'ltr', locale: 'en_US', prefix: '/en' },
    // { code: 'ru', label: 'RU', name: 'Русский', dir: 'ltr', locale: 'ru_RU', prefix: '/ru' },
    // { code: 'ar', label: 'AR', name: 'العربية', dir: 'rtl', locale: 'ar_AE', prefix: '/ar' },
  ],

  contact: {
    // Leave empty until confirmed. Empty values render as an "info pending" label.
    phone: '',            // e.g. '+90 212 000 00 00'
    email: '',            // e.g. 'info@suppaco.com'
    salesEmail: '',       // corporate inquiries
    address: { tr: '', en: '' },
    hours: { tr: '', en: '' },
    mapsUrl: '',
  },

  // WhatsApp: international format without "+" or spaces, e.g. '905321234567'.
  // While empty, the widget opens WhatsApp with the message and lets the user choose the contact.
  whatsapp: {
    number: '',
    message: {
      tr: 'Merhaba SUPPA CO, ürünleriniz hakkında bilgi almak istiyorum.',
      en: 'Hello SUPPA CO, I would like to learn more about your products.',
    },
    businessMessage: {
      tr: 'Merhaba SUPPA CO, işletmemiz için kurumsal teklif almak istiyoruz.',
      en: 'Hello SUPPA CO, we would like to request a corporate quotation for our business.',
    },
  },

  // Corporate inquiry form. When `endpoint` is empty the form composes an e-mail
  // (if contact.salesEmail/email is set) or a WhatsApp message instead of posting.
  forms: { endpoint: '' },

  social: [
    // { name: 'Instagram', icon: 'instagram-logo', url: 'https://instagram.com/...' },
    // { name: 'LinkedIn', icon: 'linkedin-logo', url: 'https://linkedin.com/company/...' },
  ],

  flags: {
    showPendingProducts: true,   // show reserved product slots 05–07
    showDevNotes: true,          // show "content pending / sample" markers
    testimonials: true,          // show the testimonials section (placeholders until real ones exist)
  },

  // Customer quotes. Must be REAL, with permission. `sample: true` entries are placeholders.
  testimonials: [
    { sample: true, quote: { tr: 'Gerçek müşteri yorumu onaylandığında burada yer alacak.', en: 'A real customer quote will appear here once approved.' }, name: { tr: 'Müşteri adı', en: 'Customer name' }, company: { tr: 'Firma (isteğe bağlı)', en: 'Company (optional)' }, rating: null },
    { sample: true, quote: { tr: 'Restoran ya da otel iş ortaklarından alınan onaylı geri bildirimler için ayrılmış alan.', en: 'Reserved for approved feedback from restaurant or hotel partners.' }, name: { tr: 'İş ortağı', en: 'Business partner' }, company: { tr: 'Sektör', en: 'Industry' }, rating: null },
    { sample: true, quote: { tr: 'Doğrulanmış bir puan varsa yıldızlarla gösterilir; yoksa gösterilmez.', en: 'A verified rating is shown with stars when available — otherwise it is hidden.' }, name: { tr: 'Müşteri adı', en: 'Customer name' }, company: { tr: '', en: '' }, rating: null },
  ],
};

export default site;
