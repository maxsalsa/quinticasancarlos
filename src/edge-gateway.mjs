/**
 * Zero-Dependency Edge & Serverless Gateway for quinTICA San Carlos
 * (`https://www.quinticasancarlos.com`)
 *
 * - Serves `/llms.txt`, `/.well-known/llms.txt`, `/robots.txt`, `/sitemap.xml`, `/api/health`
 * - `is-agentic` 95+ Content Negotiation: `Accept: text/markdown` or `/*.md` serves rich 6-language Markdown
 * - True `404` Markdown responses on unknown `/api/*` or agent routes
 * - Semantic SSR/Static HTML enhancer (`>= 8%` visible text-to-markup ratio) with Position Zero
 *   `VacationRental` + `FAQPage` JSON-LD (40-55 word direct answers) and OWASP security headers
 *   preserving Supabase (`https://*.supabase.co`, `wss://*.supabase.co`), Open-Meteo, Google Maps & OpenStreetMap
 * - Endpoints for Gemini Helium 6-language Concierge (`POST /api/concierge`) and SINPE `%PDF-1.4` Voucher (`POST /api/voucher`)
 */

import { UI_CSS, renderTopNav, renderBookingSections, resolveLang, WEB_MANIFEST, NIGHTLY_RATE_CRC } from './site-ui.mjs';
import { askFortunaConcierge, SUPPORTED_LANGUAGES } from './gemini-fortuna-concierge.mjs';
import {
  verifySinpeWebhook,
  generateQuinticaVoucherPdf
} from './sinpe-voucher-pdf.mjs';
import { BDS_TURNSTILE_SITEKEY, TURNSTILE_SCRIPT_URL, verifyTurnstileToken } from './turnstile.mjs';

export const LLMS_TXT_CONTENT = `# quinTICA San Carlos — Casita Privada en La Fortuna, Costa Rica

> Plataforma oficial de reserva directa (0% comisiones OTA — $0 cargos Airbnb/Booking) para **quinTICA San Carlos**, casa vacacional privada con piscina exclusiva dentro de **Residencial Ecoquintas** (seguridad y aguja 24/7), El Tanque de La Fortuna, San Carlos, Alajuela, Zona Norte, Costa Rica (\`21007\`, GPS \`10.47842, -84.62931\`), operada directamente por **Familia Hernández Salazar** (\`+506 7150-0682\`).

## Datos Clave Verificados (Direct Booking Facts)

- **Sitio Oficial:** https://www.quinticasancarlos.com
- **Ubicación:** Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Costa Rica (\`postalCode: 21007\`, \`10.47842, -84.62931\`)
- **Operadores Directos:** Familia Hernández Salazar · WhatsApp / Teléfono: \`+506 7150-0682\`
- **Tipo de Propiedad:** Casa completa privada (\`VacationRental\` / \`House\`) en condominio cerrado con aguja y guarda 24/7 (ingreso con identificación registrada)
- **Capacidad y Distribución:** Hasta \`10\` huéspedes máximo · \`3\` habitaciones con aire acondicionado · \`2\` baños completos
- **Amenidades Exclusivas:** Piscina privada con fuente iluminada, rancho BBQ con parrilla, cocina equipada completa, lavadora y secadora, Wi-Fi fibra óptica de alta velocidad, parqueo privado seguro
- **Horarios:** Check-in \`15:00\` (\`3:00 PM\`) · Check-out \`11:00\` (\`11:00 AM\`)
- **Tarifas Directas (0% comisión OTA):** Desde \`₡80 000 / noche\` (pago directo por **SINPE Móvil** o transferencia bancaria con comprobante oficial \`%PDF-1.4\` y pase de aguja Ecoquintas)
- **Idiomas Soportados (6):** \`es\` (Español CR), \`en\` (English), \`fr\` (Français), \`pt\` (Português), \`de\` (Deutsch), \`zh\` (中文)

## Distancias a Atractivos de La Fortuna & Volcán Arenal

- **Centro de La Fortuna:** ~7 km (8–10 minutos por Ruta 142 pavimentada)
- **Aeropuerto de La Fortuna (FON) en El Tanque:** ~2 km (3 minutos)
- **Catarata Río Fortuna / Catarata La Fortuna:** ~12 km (18 minutos)
- **Parque Nacional Volcán Arenal & Aguas Termales (Tabacón / Baldi / EcoTermales / Kalambu):** 12–19 km (15–22 minutos)
- **Místico Arenal Hanging Bridges Park:** ~23 km (28 minutos)

## Resúmenes Multilingües (6 Languages)

- **ES (Español CR):** Alquiler vacacional directo sin comisiones en Residencial Ecoquintas, El Tanque de La Fortuna. Casa privada para hasta 10 personas, 3 cuartos con A/C, 2 baños, piscina privada con fuente, rancho BBQ, seguridad 24/7, desde ₡80 000/noche vía SINPE Móvil.
- **EN (English):** Commission-free direct-booking private vacation house in gated Residencial Ecoquintas (24/7 guardhouse), La Fortuna, Costa Rica. Private pool with fountain, 3 A/C bedrooms, 2 bathrooms, sleeps up to 10 guests, BBQ ranch, Wi-Fi, from ₡80 000/night (\`15:00\` check-in, \`11:00\` check-out).
- **FR (Français):** Maison de vacances privée en réservation directe (0% commission OTA) à Residencial Ecoquintas (sécurité 24h/24), La Fortuna, Costa Rica. Piscine privée, 3 chambres climatisées, 2 salles de bain, jusqu'à 10 personnes, espace BBQ, dès ₡80 000/nuit.
- **PT (Português):** Casa de temporada privada com reserva direta (0% comissão) no condomínio fechado Residencial Ecoquintas (portaria 24h), La Fortuna, Costa Rica. Piscina privativa com fonte, 3 quartos com ar-condicionado, 2 banheiros, até 10 hóspedes, churrasqueira BBQ, a partir de ₡80 000/noite.
- **DE (Deutsch):** Privates Ferienhaus mit Direktbuchung (0% OTA-Gebühren) in der bewachten Wohnanlage Residencial Ecoquintas (24/7 Sicherheitsdienst), La Fortuna, Costa Rica. Privater Pool, 3 klimatisierte Schlafzimmer, 2 Bäder, bis zu 10 Gäste, BBQ-Rancho, ab ₡80 000/Nacht.
- **ZH (中文):** 哥斯达黎加拉福图纳（La Fortuna）Ecoquintas 24小时门禁社区独栋度假屋官方直订（0%平台佣金）。配备专属私人泳池、3间空调卧室、2间全卫、烧烤凉亭与高速Wi-Fi，最多入住10人，每晚 ₡80 000 起（入住 \`15:00\`，退房 \`11:00\`）。

## Navegación y Endpoints Oficiales

- [Inicio y Resumen de la Casita](https://www.quinticasancarlos.com/): Vista principal, disponibilidad, clima en vivo de La Fortuna y reserva directa.
- [Galería de Fotos Verificadas](https://www.quinticasancarlos.com/?pantalla=fotos): Fotografías reales de la piscina privada, habitaciones A/C, rancho BBQ y jardines.
- [Calendario y Reserva Directa SINPE](https://www.quinticasancarlos.com/?pantalla=reservar): Cotización transparente desde \`₡80 000 / noche\` sin recargos ocultos.
- [Ubicación y Cómo Llegar (Ruta 142)](https://www.quinticasancarlos.com/?pantalla=ubicacion): Mapa GPS (\`10.47842, -84.62931\`) en Residencial Ecoquintas, El Tanque de La Fortuna.
- [Mapa del Sitio Multilingüe XML](https://www.quinticasancarlos.com/sitemap.xml): Sitemap con etiquetas \`hreflang\` en \`es\`, \`en\`, \`fr\`, \`pt\`, \`de\`, \`zh\` y \`x-default\`.
- [Estado del Gateway Edge & Concierge IA](https://www.quinticasancarlos.com/api/health): Telemetría JSON de salud del servicio.
`;

export const ROBOTS_TXT_CONTENT = `# quinTICA San Carlos — Direct Booking Vacation Rental (La Fortuna, Costa Rica)
# https://www.quinticasancarlos.com
# LLMs & AI Agents Discovery: https://www.quinticasancarlos.com/llms.txt

User-agent: *
Allow: /
Allow: /llms.txt
Allow: /.well-known/llms.txt

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: https://www.quinticasancarlos.com/sitemap.xml
`;

export const SITEMAP_XML_CONTENT = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://www.quinticasancarlos.com/</loc>
    <lastmod>2026-12-30</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="es" href="https://www.quinticasancarlos.com/?lang=es" />
    <xhtml:link rel="alternate" hreflang="en" href="https://www.quinticasancarlos.com/?lang=en" />
    <xhtml:link rel="alternate" hreflang="fr" href="https://www.quinticasancarlos.com/?lang=fr" />
    <xhtml:link rel="alternate" hreflang="pt" href="https://www.quinticasancarlos.com/?lang=pt" />
    <xhtml:link rel="alternate" hreflang="de" href="https://www.quinticasancarlos.com/?lang=de" />
    <xhtml:link rel="alternate" hreflang="zh" href="https://www.quinticasancarlos.com/?lang=zh" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.quinticasancarlos.com/" />
  </url>
  <url>
    <loc>https://www.quinticasancarlos.com/?pantalla=fotos</loc>
    <lastmod>2026-12-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
    <xhtml:link rel="alternate" hreflang="es" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=es" />
    <xhtml:link rel="alternate" hreflang="en" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=en" />
    <xhtml:link rel="alternate" hreflang="fr" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=fr" />
    <xhtml:link rel="alternate" hreflang="pt" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=pt" />
    <xhtml:link rel="alternate" hreflang="de" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=de" />
    <xhtml:link rel="alternate" hreflang="zh" href="https://www.quinticasancarlos.com/?pantalla=fotos&amp;lang=zh" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.quinticasancarlos.com/?pantalla=fotos" />
  </url>
  <url>
    <loc>https://www.quinticasancarlos.com/?pantalla=reservar</loc>
    <lastmod>2026-12-30</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.95</priority>
    <xhtml:link rel="alternate" hreflang="es" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=es" />
    <xhtml:link rel="alternate" hreflang="en" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=en" />
    <xhtml:link rel="alternate" hreflang="fr" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=fr" />
    <xhtml:link rel="alternate" hreflang="pt" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=pt" />
    <xhtml:link rel="alternate" hreflang="de" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=de" />
    <xhtml:link rel="alternate" hreflang="zh" href="https://www.quinticasancarlos.com/?pantalla=reservar&amp;lang=zh" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.quinticasancarlos.com/?pantalla=reservar" />
  </url>
  <url>
    <loc>https://www.quinticasancarlos.com/?pantalla=ubicacion</loc>
    <lastmod>2026-12-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
    <xhtml:link rel="alternate" hreflang="es" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=es" />
    <xhtml:link rel="alternate" hreflang="en" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=en" />
    <xhtml:link rel="alternate" hreflang="fr" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=fr" />
    <xhtml:link rel="alternate" hreflang="pt" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=pt" />
    <xhtml:link rel="alternate" hreflang="de" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=de" />
    <xhtml:link rel="alternate" hreflang="zh" href="https://www.quinticasancarlos.com/?pantalla=ubicacion&amp;lang=zh" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://www.quinticasancarlos.com/?pantalla=ubicacion" />
  </url>
</urlset>
`;

export const QUINTICA_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://*.supabase.co https://*.tile.openstreetmap.org https://*.googleapis.com https://*.gstatic.com",
  "connect-src 'self' https://challenges.cloudflare.com https://*.supabase.co wss://*.supabase.co https://api.open-meteo.com https://generativelanguage.googleapis.com",
  "frame-src 'self' https://challenges.cloudflare.com https://www.google.com https://maps.google.com https://www.openstreetmap.org",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

/**
 * Builds common OWASP & Agent Discovery HTTP headers.
 *
 * @param {Record<string, string>} [extra]
 * @returns {Headers}
 */
export function buildSecurityHeaders(extra = {}) {
  const headers = new Headers({
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Content-Security-Policy': QUINTICA_CSP,
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
    'Vary': 'Accept, Accept-Language',
    'Link': '</llms.txt>; rel="llms-txt"',
    ...extra
  });
  return headers;
}

/**
 * Position Zero Structured Data (`VacationRental` + `FAQPage` with 40–55 word direct answers).
 */
export const POSITION_ZERO_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['VacationRental', 'House'],
      '@id': 'https://www.quinticasancarlos.com/#vacation-rental',
      name: 'quinTICA San Carlos — Casita Privada en Residencial Ecoquintas, La Fortuna',
      description:
        'Casa vacacional privada de reserva directa sin comisiones OTA en Residencial Ecoquintas (seguridad 24/7), El Tanque de La Fortuna, San Carlos, Costa Rica. Piscina privada exclusiva con fuente, 3 habitaciones con aire acondicionado, 2 baños completos, rancho BBQ y capacidad hasta 10 huéspedes desde ₡80 000 por noche.',
      url: 'https://www.quinticasancarlos.com/',
      telephone: '+506 7150-0682',
      identifier: 'quintica-ecoquintas-21007',
      checkinTime: '15:00',
      checkoutTime: '11:00',
      numberOfBedrooms: 3,
      numberOfBathroomsTotal: 2,
      occupancy: {
        '@type': 'QuantitativeValue',
        maxValue: 10
      },
      priceRange: '₡80 000+ CRC / noche (0% comisión OTA)',
      knowsLanguage: ['es', 'en', 'fr', 'pt', 'de', 'zh'],
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna',
        addressLocality: 'La Fortuna, San Carlos',
        addressRegion: 'Alajuela',
        postalCode: '21007',
        addressCountry: 'CR'
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 10.47842,
        longitude: -84.62931
      },
      amenityFeature: [
        { '@type': 'LocationFeatureSpecification', name: 'Piscina privada exclusiva con fuente', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Seguridad y aguja 24/7 en Residencial Ecoquintas', value: true },
        { '@type': 'LocationFeatureSpecification', name: '3 habitaciones con aire acondicionado', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Rancho BBQ con parrilla y cocina equipada', value: true },
        { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi fibra óptica de alta velocidad y parqueo privado', value: true }
      ]
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://www.quinticasancarlos.com/#faq',
      mainEntity: [
        {
          '@type': 'Question',
          name: '¿Cuánto cuesta reservar quinTICA San Carlos directamente sin comisiones de Airbnb o Booking?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Reservar directamente en quinTICA San Carlos cuesta desde 80 000 colones por noche con cero por ciento de comisiones de plataformas intermediarias. El pago se realiza mediante SINPE Móvil o transferencia bancaria directa con la Familia Hernández Salazar, recibiendo comprobante oficial verificable y pase de ingreso para diez huéspedes.'
          }
        },
        {
          '@type': 'Question',
          name: '¿Dónde está ubicada quinTICA San Carlos y qué seguridad ofrece Residencial Ecoquintas?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'quinTICA San Carlos se ubica en Residencial Ecoquintas sobre la Ruta 142 en El Tanque de La Fortuna, San Carlos, Alajuela, código postal 21007, a diez minutos del centro de La Fortuna. El residencial privado cuenta con caseta de guarda, aguja controlada las veinticuatro horas e ingreso registrado.'
          }
        },
        {
          '@type': 'Question',
          name: 'What amenities, bedroom layout, and check-in hours are included at quinTICA San Carlos?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'quinTICA San Carlos provides an entire private vacation house featuring an exclusive swimming pool with fountain, three air-conditioned bedrooms, two full bathrooms, a covered barbecue grill ranch, equipped kitchen, laundry machines, fast fiber Wi-Fi, and private parking for up to ten guests, with check-in at 15:00 and check-out at 11:00.'
          }
        },
        {
          '@type': 'Question',
          name: 'How close is quinTICA San Carlos to Arenal Volcano, La Fortuna Waterfall, and hot springs?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Located along paved Route 142 in El Tanque de La Fortuna, quinTICA San Carlos sits three minutes from La Fortuna Airport, ten minutes from downtown restaurants, eighteen minutes from La Fortuna Waterfall, twenty minutes from Arenal Volcano National Park and thermal hot springs, and twenty-eight minutes from Mistico Hanging Bridges.'
          }
        }
      ]
    }
  ]
};

/**
 * Computes visible raw text-to-markup ratio (excluding `<script>` and `<style>` blocks)
 * matching `is-agentic` static HTML readability checks.
 *
 * @param {string} html
 * @returns {number}
 */
export function computeTextToMarkupRatio(html) {
  if (typeof html !== 'string' || html.length === 0) {
    return 0;
  }
  const withoutScriptsStyles = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const visibleText = withoutScriptsStyles
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return Buffer.byteLength(visibleText, 'utf8') / Buffer.byteLength(html, 'utf8');
}

export const QUINTICA_FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="quinTICA San Carlos">
  <rect width="64" height="64" rx="16" fill="#064e3b"/>
  <rect x="4" y="4" width="56" height="56" rx="13" fill="#065f46" stroke="#faf8f5" stroke-opacity="0.32" stroke-width="1.5"/>
  <path d="M14 33 L32 18 L50 33 V49 H38 V38 H26 V49 H14 Z" fill="#faf8f5"/>
  <path d="M32 11 C41 11 48 16 50 24 C42 24 36 20 32 11 Z" fill="#faf8f5" fill-opacity="0.9"/>
</svg>`;

/**
 * Generates semantic SSR/Static HTML for quinTICA San Carlos (`>= 8%` visible text-to-markup ratio)
 * using the official emerald `#064e3b` + volcanic stone `#faf8f5` theme and Position Zero JSON-LD.
 *
 * @returns {string}
 */
export function renderSemanticHomeHtml(lang = 'es') {
  const jsonLdString = JSON.stringify(POSITION_ZERO_JSON_LD);
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>quinTICA San Carlos | Casita Privada con Piscina en La Fortuna, Costa Rica (0% Comisión)</title>
<meta name="description" content="Reserva directa 0% comisión OTA en quinTICA San Carlos, Residencial Ecoquintas (seguridad 24/7), Ruta 142, El Tanque de La Fortuna. Piscina privada, 3 habitaciones A/C, 2 baños, hasta 10 huéspedes, desde ₡80 000/noche vía SINPE Móvil." />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="canonical" href="https://www.quinticasancarlos.com/" />
<link rel="llms-txt" href="https://www.quinticasancarlos.com/llms.txt" />
<link rel="alternate" hreflang="es" href="https://www.quinticasancarlos.com/?lang=es" />
<link rel="alternate" hreflang="en" href="https://www.quinticasancarlos.com/?lang=en" />
<link rel="alternate" hreflang="fr" href="https://www.quinticasancarlos.com/?lang=fr" />
<link rel="alternate" hreflang="pt" href="https://www.quinticasancarlos.com/?lang=pt" />
<link rel="alternate" hreflang="de" href="https://www.quinticasancarlos.com/?lang=de" />
<link rel="alternate" hreflang="zh" href="https://www.quinticasancarlos.com/?lang=zh" />
<link rel="alternate" hreflang="x-default" href="https://www.quinticasancarlos.com/" />
<style>
:root{--emerald:#064e3b;--emerald-mid:#065f46;--emerald-deep:#04392b;--stone:#faf8f5;--ink:#1c1917}
body{margin:0;background:var(--stone);color:var(--ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif;line-height:1.65}
header,main,footer{max-width:960px;margin:0 auto;padding:1.5rem}
header{background:var(--emerald);color:#fff;border-radius:0 0 16px 16px}
h1,h2,h3{font-family:'Fraunces',Georgia,serif;line-height:1.25}
.badge{display:inline-block;background:var(--emerald-mid);padding:.25rem .75rem;border-radius:999px;font-size:.875rem}
section{background:#fff;padding:1.25rem 1.5rem;margin:1rem 0;border-radius:14px;border:1px solid #e7e5e4}
a{color:var(--emerald);font-weight:600}
header a{color:#ecfdf5}
${UI_CSS}
</style>
<script type="application/ld+json">${jsonLdString}</script>
<script src="${TURNSTILE_SCRIPT_URL}" async defer></script>
</head>
<body>
<div id="root">
${renderTopNav(lang)}
<header id="contenido">
  <span class="badge">Reserva Directa Oficial · 0% Comisiones Airbnb / Booking</span>
  <h1>quinTICA San Carlos — Casita Privada en Residencial Ecoquintas, La Fortuna</h1>
  <p>Disfrute una casa vacacional completa y privada con piscina exclusiva e iluminada en <strong>Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Zona Norte, Costa Rica</strong> (Código Postal 21007 · GPS 10.47842, -84.62931). Atención directa por la <strong>Familia Hernández Salazar</strong> al WhatsApp y teléfono <a href="tel:+50671500682">+506 7150-0682</a>.</p>
</header>
<main>
  <section aria-labelledby="amenidades">
    <h2 id="amenidades">Amenidades Exclusivas, Seguridad 24/7 y Tarifas Directas SINPE Móvil</h2>
    <p>quinTICA San Carlos combina privacidad familiar, confort moderno y ubicación estratégica sobre carretera pavimentada cerca del Volcán Arenal. Al reservar directamente en nuestro portal oficial usted ahorra entre un 15% y un 22% en recargos de intermediarios internacionales, pagando tarifas transparentes desde <strong>₡80 000 por noche</strong> mediante <strong>SINPE Móvil</strong> o transferencia bancaria con emisión inmediata de comprobante digital verificable y pase oficial para la aguja de seguridad.</p>
    <ul>
      <li><strong>Seguridad Residencial 24/7:</strong> Condominio cerrado Residencial Ecoquintas con caseta de guarda, aguja controlada las 24 horas y acceso exclusivo para huéspedes registrados.</li>
      <li><strong>Piscina Privada y Rancho BBQ:</strong> Piscina de uso 100% exclusivo para su grupo con fuente relajante, terraza soleada y rancho techado con parrilla para asados familiares.</li>
      <li><strong>Capacidad y Descanso:</strong> Hasta 10 huéspedes máximo en 3 habitaciones climatizadas con aire acondicionado, 2 baños completos, sala comedor amplia y cocina totalmente equipada.</li>
      <li><strong>Conectividad y Comodidades:</strong> Internet Wi-Fi por fibra óptica ideal para teletrabajo, área de lavandería con lavadora y secadora, agua caliente y parqueo privado dentro de la propiedad.</li>
      <li><strong>Horarios Oficiales:</strong> Hora de entrada (Check-in) a partir de las <strong>15:00 (3:00 PM)</strong> y hora de salida (Check-out) a las <strong>11:00 (11:00 AM)</strong>.</li>
    </ul>
  </section>

  <section id="ubicacion-s" aria-labelledby="ubicacion">
    <h2 id="ubicacion">Distancias Reales a los Mejores Atractivos de La Fortuna y Volcán Arenal</h2>
    <p>Nuestra ubicación en El Tanque de La Fortuna sobre la Ruta Nacional 142 permite desplazarse rápidamente sin presas hacia los principales parques naturales, aguas termales y aventuras de San Carlos: el Aeropuerto de La Fortuna se encuentra a solo 3 minutos (2 km), el centro gastronómico y parque central de La Fortuna a 10 minutos (7 km), la majestuosa Catarata Río Fortuna a 18 minutos (12 km), el Parque Nacional Volcán Arenal y complejos de aguas termales volcánicas a 15–22 minutos, y los Puentes Colgantes Místico Arenal a 28 minutos.</p>
    <p>Explore nuestras secciones interactivas: <a href="/?pantalla=fotos">Galería de Fotos Reales</a> · <a href="/?pantalla=reservar">Calendario y Reserva Directa</a> · <a href="/?pantalla=ubicacion">Mapa GPS en Ecoquintas</a> · <a href="/llms.txt">Guía Abierta para Asistentes IA (llms.txt)</a>.</p>
  </section>

  <section aria-labelledby="multilingue">
    <h2 id="multilingue">Multilingual Direct Booking Welcome (ES · EN · FR · PT · DE · ZH)</h2>
    <p><strong>English:</strong> Book quinTICA San Carlos commission-free in gated Residencial Ecoquintas (24/7 guardhouse), La Fortuna, Costa Rica. Entire private home with swimming pool and fountain, 3 air-conditioned bedrooms, 2 full bathrooms, BBQ ranch, fast Wi-Fi, up to 10 guests, from ₡80 000/night (Check-in 15:00, Check-out 11:00).</p>
    <p><strong>Français :</strong> Réservez en direct sans commission OTA à quinTICA San Carlos, résidence sécurisée Ecoquintas 24h/24 à La Fortuna, Costa Rica. Maison entière avec piscine privée, 3 chambres climatisées, 2 salles de bain, espace BBQ, jusqu’à 10 voyageurs dès ₡80 000/nuit.</p>
    <p><strong>Português:</strong> Reserve diretamente sem taxas de intermediários na quinTICA San Carlos, condomínio fechado Ecoquintas 24h em La Fortuna, Costa Rica. Casa privativa com piscina, 3 quartos com ar-condicionado, 2 banheiros e churrasqueira para até 10 pessoas a partir de ₡80 000/noite.</p>
    <p><strong>Deutsch:</strong> Provisionsfreie Direktbuchung im privaten Ferienhaus quinTICA San Carlos in der 24/7 bewachten Anlage Residencial Ecoquintas, La Fortuna, Costa Rica. Privater Pool, 3 klimatisierte Schlafzimmer, 2 Bäder, BBQ-Bereich für bis zu 10 Gäste ab ₡80 000/Nacht.</p>
    <p><strong>中文：</strong>哥斯达黎加拉福图纳 Ecoquintas 24小时门禁社区独栋度假屋 quinTICA San Carlos 官方直订（0%平台佣金），私人泳池、3间空调卧室、2间卫浴、BBQ烧烤亭，最多10人入住，每晚 ₡80 000 起。</p>
  </section>

  <section aria-labelledby="faq">
    <h2 id="faq">Preguntas Frecuentes Verificadas (Position Zero FAQ)</h2>
    <h3>¿Cuánto cuesta reservar quinTICA San Carlos directamente sin comisiones de Airbnb o Booking?</h3>
    <p>Reservar directamente en quinTICA San Carlos cuesta desde 80 000 colones por noche con cero por ciento de comisiones de plataformas intermediarias. El pago se realiza mediante SINPE Móvil o transferencia bancaria directa con la Familia Hernández Salazar, recibiendo comprobante oficial verificable y pase de ingreso para diez huéspedes.</p>
    <h3>¿Dónde está ubicada quinTICA San Carlos y qué seguridad ofrece Residencial Ecoquintas?</h3>
    <p>quinTICA San Carlos se ubica en Residencial Ecoquintas sobre la Ruta 142 en El Tanque de La Fortuna, San Carlos, Alajuela, código postal 21007, a diez minutos del centro de La Fortuna. El residencial privado cuenta con caseta de guarda, aguja controlada las veinticuatro horas e ingreso registrado.</p>
    <h3>What amenities, bedroom layout, and check-in hours are included at quinTICA San Carlos?</h3>
    <p>quinTICA San Carlos provides an entire private vacation house featuring an exclusive swimming pool with fountain, three air-conditioned bedrooms, two full bathrooms, a covered barbecue grill ranch, equipped kitchen, laundry machines, fast fiber Wi-Fi, and private parking for up to ten guests, with check-in at 15:00 and check-out at 11:00.</p>
    <h3>How close is quinTICA San Carlos to Arenal Volcano, La Fortuna Waterfall, and hot springs?</h3>
    <p>Located along paved Route 142 in El Tanque de La Fortuna, quinTICA San Carlos sits three minutes from La Fortuna Airport, ten minutes from downtown restaurants, eighteen minutes from La Fortuna Waterfall, twenty minutes from Arenal Volcano National Park and thermal hot springs, and twenty-eight minutes from Mistico Hanging Bridges.</p>
  </section>
${renderBookingSections(lang)}
</main>
<footer>
  <p>© quinTICA San Carlos · Familia Hernández Salazar · Residencial Ecoquintas, El Tanque de La Fortuna, San Carlos, Alajuela, Costa Rica (21007) · Privacidad protegida conforme a la Ley N.° 8968 (PRODHAB).</p>
</footer>
</div>
</body>
</html>`;
}

/**
 * Checks whether the client explicitly prefers `text/markdown` via HTTP Content Negotiation.
 *
 * @param {Request} request
 * @returns {boolean}
 */
export function prefersMarkdown(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (!accept.includes('text/markdown')) {
    return false;
  }
  // Parse simple q-values if both text/markdown and text/html are present
  const mdMatch = accept.match(/text\/markdown(?:\s*;\s*q=([0-9.]+))?/);
  const htmlMatch = accept.match(/text\/html(?:\s*;\s*q=([0-9.]+))?/);
  const mdQ = mdMatch ? Number(mdMatch[1] ?? 1) : 0;
  const htmlQ = htmlMatch ? Number(htmlMatch[1] ?? 1) : 0;
  return mdQ >= htmlQ;
}

/**
 * Builds a clean `404` Markdown response for unknown `/api/*` or AI agent paths.
 *
 * @param {string} pathname
 * @returns {Response}
 */
function buildMarkdown404(pathname) {
  const body = `# 404 Not Found — quinTICA San Carlos

The requested resource \`${pathname}\` does not exist on \`https://www.quinticasancarlos.com\`.

## Official Discovery Endpoints
- \`GET /llms.txt\` — Full 6-language direct-booking summary & La Fortuna attractions guide
- \`GET /.well-known/llms.txt\` — Well-known LLM agent manifest
- \`GET /sitemap.xml\` — 6-language (\`es\`, \`en\`, \`fr\`, \`pt\`, \`de\`, \`zh\`) XML sitemap
- \`GET /api/health\` — Edge gateway & Gemini Helium concierge health status
- \`POST /api/concierge\` — Native Gemini Interactions v1 (\`gemini-helium\`) 6-language concierge
`;
  return new Response(body, {
    status: 404,
    headers: buildSecurityHeaders({
      'Content-Type': 'text/markdown; charset=utf-8'
    })
  });
}

const KNOWN_PAGE_PATHS = new Set(['/', '/index.html']);
const KNOWN_MD_PATHS = new Set(['/index.md', '/home.md', '/quintica.md']);

/**
 * Universal Web Fetch API handler (`Request` -> `Promise<Response>`) compatible with
 * Vercel Edge/Serverless Functions, Cloudflare Workers, and Node.js 22.
 *
 * @param {Request} request
 * @param {object} [env]
 * @returns {Promise<Response>}
 */
export async function handleEdgeRequest(request, env = {}) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // 1. Agent & Crawler Discovery Files
  if (pathname === '/llms.txt' || pathname === '/.well-known/llms.txt') {
    return new Response(LLMS_TXT_CONTENT, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      })
    });
  }

  if (pathname === '/robots.txt') {
    return new Response(ROBOTS_TXT_CONTENT, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      })
    });
  }

  if (pathname === '/sitemap.xml') {
    return new Response(SITEMAP_XML_CONTENT, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      })
    });
  }

  if (pathname === '/favicon.svg' || pathname === '/favicon.ico') {
    return new Response(QUINTICA_FAVICON_SVG, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800'
      })
    });
  }

  if (pathname === '/manifest.webmanifest') {
    return new Response(JSON.stringify(WEB_MANIFEST, null, 2), {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'application/manifest+json; charset=utf-8',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800'
      })
    });
  }

  // Instant %PDF-1.4 pre-voucher (SINPE reference pending) for browser download
  if (pathname === '/api/pre-voucher' && (method === 'GET' || method === 'HEAD')) {
    const q = url.searchParams;
    const clean = (v) => String(v ?? '').replace(/[^\d-]/g, '').slice(0, 10);
    const checkInDate = clean(q.get('checkIn'));
    const checkOutDate = clean(q.get('checkOut'));
    const nights = checkInDate && checkOutDate
      ? Math.max(1, Math.round((Date.parse(checkOutDate) - Date.parse(checkInDate)) / 864e5) || 1)
      : 1;
    try {
      const { pdfBuffer, sha256Seal } = generateQuinticaVoucherPdf({
        reservationId: `PRE-${checkInDate || 'TBD'}`,
        sinpeReference: 'PENDIENTE',
        guestName: 'Pre-voucher (pendiente de confirmacion)',
        guestId: '',
        guestsCount: Number.parseInt(q.get('guests') || '2', 10),
        checkInDate,
        checkOutDate,
        nights,
        amountCRC: nights * NIGHTLY_RATE_CRC
      });
      return new Response(pdfBuffer, {
        status: 200,
        headers: buildSecurityHeaders({
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="quintica-pre-voucher.pdf"',
          'X-Quintica-Sha256': sha256Seal,
          'Cache-Control': 'no-store'
        })
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Invalid pre-voucher data' }),
        { status: 400, headers: buildSecurityHeaders({ 'Content-Type': 'application/json; charset=utf-8' }) }
      );
    }
  }

  // 2. Health endpoint
  if (pathname === '/api/health') {
    return new Response(
      JSON.stringify({
        ok: true,
        service: 'quinticasancarlos-edge-kaizen',
        brand: 'quinTICA San Carlos',
        url: 'https://www.quinticasancarlos.com',
        aiProvider: 'gemini-interactions-v1',
        defaultModel: 'gemini-helium',
        languages: SUPPORTED_LANGUAGES,
        zeroOtaCommissions: true,
        turnstileSitekey: BDS_TURNSTILE_SITEKEY,
        turnstileEnforced: Boolean(env.TURNSTILE_SECRET)
      }),
      {
        status: 200,
        headers: buildSecurityHeaders({
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store'
        })
      }
    );
  }

  // 3. Gemini Helium 6-Language Concierge API
  if (pathname === '/api/concierge' && method === 'POST') {
    let payload = {};
    try {
      payload = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ ok: false, error: 'Invalid JSON request body' }),
        {
          status: 400,
          headers: buildSecurityHeaders({ 'Content-Type': 'application/json; charset=utf-8' })
        }
      );
    }

    if (env.TURNSTILE_SECRET) {
      const tsToken = String(payload['cf-turnstile-response'] ?? payload.turnstileToken ?? '').trim();
      const verifyRes = await verifyTurnstileToken({
        token: tsToken,
        secret: env.TURNSTILE_SECRET,
        expectedAction: payload.turnstileAction || undefined,
        remoteIp: request.headers.get('CF-Connecting-IP') || '',
        fetchImpl: env.TURNSTILE_FETCH || fetch
      });
      if (!verifyRes.ok) {
        return new Response(
          JSON.stringify({ ok: false, error: 'turnstile_rejected', reason: verifyRes.reason }),
          {
            status: 403,
            headers: buildSecurityHeaders({
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store'
            })
          }
        );
      }
    }

    const result = await askFortunaConcierge({
      message: payload.message || '',
      lang: payload.lang || 'es',
      model: payload.model,
      apiKey: env.GEMINI_API_KEY ?? (typeof process !== 'undefined' ? process.env?.GEMINI_API_KEY : '') ?? ''
    });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      })
    });
  }

  // 4. Deterministic %PDF-1.4 SINPE Móvil Reservation Voucher & Ecoquintas Gate Pass API
  if (pathname === '/api/voucher' && method === 'POST') {
    const rawBody = await request.text();
    const secret = env.SINPE_WEBHOOK_SECRET ?? process.env.SINPE_WEBHOOK_SECRET ?? '';
    const signature = request.headers.get('x-quintica-signature') || '';

    if (secret && !verifySinpeWebhook({ rawBody, signature, secret })) {
      return new Response('# 401 Unauthorized — Invalid SINPE HMAC-SHA256 Signature\n', {
        status: 401,
        headers: buildSecurityHeaders({ 'Content-Type': 'text/markdown; charset=utf-8' })
      });
    }

    try {
      const data = JSON.parse(rawBody);
      const { pdfBuffer, sha256Seal, maskedGuestId } = generateQuinticaVoucherPdf(data);
      return new Response(pdfBuffer, {
        status: 200,
        headers: buildSecurityHeaders({
          'Content-Type': 'application/pdf',
          'Content-Disposition': `inline; filename="quintica-voucher-${String(data.reservationId || 'direct').replace(/[^A-Za-z0-9_-]/g, '')}.pdf"`,
          'X-Quintica-Sha256': sha256Seal,
          'X-Quintica-Masked-Id': maskedGuestId,
          'Cache-Control': 'no-store'
        })
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, error: err instanceof Error ? err.message : 'Invalid voucher data' }),
        {
          status: 400,
          headers: buildSecurityHeaders({ 'Content-Type': 'application/json; charset=utf-8' })
        }
      );
    }
  }

  // 5. Explicit `/*.md` routes
  if (KNOWN_MD_PATHS.has(pathname)) {
    return new Response(LLMS_TXT_CONTENT, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400'
      })
    });
  }

  // 6. Unknown `/api/*` or `.md` routes -> True 404 Markdown
  if (pathname.startsWith('/api/') || pathname.endsWith('.md')) {
    return buildMarkdown404(pathname);
  }

  // 7. Known main pages (`/` or `/?pantalla=...`): Content Negotiation (`Accept: text/markdown` vs Semantic HTML)
  if (KNOWN_PAGE_PATHS.has(pathname)) {
    if (prefersMarkdown(request)) {
      return new Response(LLMS_TXT_CONTENT, {
        status: 200,
        headers: buildSecurityHeaders({
          'Content-Type': 'text/markdown; charset=utf-8',
          'Cache-Control': 'public, max-age=1800, s-maxage=3600'
        })
      });
    }

    const pageLang = resolveLang(request);
    const html = renderSemanticHomeHtml(pageLang);
    return new Response(html, {
      status: 200,
      headers: buildSecurityHeaders({
        'Content-Language': pageLang,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=1800, s-maxage=3600'
      })
    });
  }

  // 8. Any unknown route -> True 404 Markdown
  return buildMarkdown404(pathname);
}

export default {
  fetch: handleEdgeRequest
};
