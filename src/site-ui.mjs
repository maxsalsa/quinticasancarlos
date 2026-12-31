/**
 * Zero-dependency UI pieces for quinTICA San Carlos: 6-language nav/switcher, stay calculator,
 * B2B ACOT block, and PWA manifest.
 */
import { BDS_TURNSTILE_SITEKEY } from './turnstile.mjs';

export const UI_LANGS = Object.freeze(['es', 'en', 'fr', 'pt', 'de', 'zh']);
export const LANG_LABELS = Object.freeze({ es: 'Español', en: 'English', fr: 'Français', pt: 'Português', de: 'Deutsch', zh: '中文' });
export const WHATSAPP_NUMBER = '50671500682';
export const NIGHTLY_RATE_CRC = 80000;

export const WEB_MANIFEST = Object.freeze({
  name: 'quinTICA San Carlos',
  short_name: 'quinTICA',
  description: 'Reserva directa 0% comisión — casa privada con piscina en Ecoquintas, La Fortuna.',
  lang: 'es-CR',
  start_url: '/?source=pwa',
  scope: '/',
  display: 'standalone',
  theme_color: '#065F46',
  background_color: '#04392B',
  icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
});

const T = {
  es: { nav: 'Principal', lang: 'Idioma', links: ['Amenidades', 'Ubicación', 'Reservar', 'Agencias'], cta: 'Reservar directo · 0% comisión', skip: 'Ir al contenido', calc: 'Calculadora de estancia (hasta 10 huéspedes)', cin: 'Entrada (desde 15:00)', cout: 'Salida (hasta 11:00)', g: 'Huéspedes (máx. 10)', n: 'Noches', tot: 'Total estimado (₡)', pdf: 'Descargar pre-voucher PDF (SINPE)', wa: 'Confirmar por WhatsApp', b2b: 'Tarifas netas B2B para agencias receptivas (ACOT)', b2bt: 'Agencias receptivas: solicite tarifas netas por WhatsApp +506 7150-0682 con su código ACOT, sin comisión de intermediarios.' },
  en: { nav: 'Main', lang: 'Language', links: ['Amenities', 'Location', 'Book', 'Agencies'], cta: 'Book direct · 0% commission', skip: 'Skip to content', calc: 'Stay calculator (up to 10 guests)', cin: 'Check-in (from 15:00)', cout: 'Check-out (until 11:00)', g: 'Guests (max 10)', n: 'Nights', tot: 'Estimated total (₡)', pdf: 'Download PDF pre-voucher (SINPE)', wa: 'Confirm on WhatsApp', b2b: 'B2B net rates for receptive agencies (ACOT)', b2bt: 'Receptive agencies: request net rates via WhatsApp +506 7150-0682 with your ACOT code, no middleman commission.' },
  fr: { nav: 'Principal', lang: 'Langue', links: ['Équipements', 'Emplacement', 'Réserver', 'Agences'], cta: 'Réserver en direct · 0% commission', skip: 'Aller au contenu', calc: 'Calculateur de séjour (10 voyageurs max.)', cin: 'Arrivée (dès 15:00)', cout: 'Départ (avant 11:00)', g: 'Voyageurs (max. 10)', n: 'Nuits', tot: 'Total estimé (₡)', pdf: 'Télécharger le pré-voucher PDF (SINPE)', wa: 'Confirmer sur WhatsApp', b2b: 'Tarifs nets B2B pour agences réceptives (ACOT)', b2bt: 'Agences réceptives : demandez les tarifs nets par WhatsApp +506 7150-0682 avec votre code ACOT, sans commission.' },
  pt: { nav: 'Principal', lang: 'Idioma', links: ['Comodidades', 'Localização', 'Reservar', 'Agências'], cta: 'Reservar direto · 0% comissão', skip: 'Ir para o conteúdo', calc: 'Calculadora de estadia (até 10 hóspedes)', cin: 'Entrada (a partir de 15:00)', cout: 'Saída (até 11:00)', g: 'Hóspedes (máx. 10)', n: 'Noites', tot: 'Total estimado (₡)', pdf: 'Baixar pré-voucher PDF (SINPE)', wa: 'Confirmar no WhatsApp', b2b: 'Tarifas líquidas B2B para agências receptivas (ACOT)', b2bt: 'Agências receptivas: solicite tarifas líquidas por WhatsApp +506 7150-0682 com seu código ACOT, sem comissão.' },
  de: { nav: 'Hauptmenü', lang: 'Sprache', links: ['Ausstattung', 'Lage', 'Buchen', 'Agenturen'], cta: 'Direkt buchen · 0% Provision', skip: 'Zum Inhalt', calc: 'Aufenthaltsrechner (bis 10 Gäste)', cin: 'Anreise (ab 15:00)', cout: 'Abreise (bis 11:00)', g: 'Gäste (max. 10)', n: 'Nächte', tot: 'Geschätzter Gesamtpreis (₡)', pdf: 'PDF-Vorab-Voucher laden (SINPE)', wa: 'Per WhatsApp bestätigen', b2b: 'B2B-Nettoraten für Incoming-Agenturen (ACOT)', b2bt: 'Incoming-Agenturen: Nettoraten per WhatsApp +506 7150-0682 mit ACOT-Code anfragen, ohne Provision.' },
  zh: { nav: '主导航', lang: '语言', links: ['设施', '位置', '预订', '旅行社'], cta: '直接预订 · 0%佣金', skip: '跳到内容', calc: '住宿计算器（最多10位客人）', cin: '入住（15:00起）', cout: '退房（11:00前）', g: '客人（最多10位）', n: '晚数', tot: '预计总价（₡）', pdf: '下载PDF预订凭证（SINPE）', wa: '通过WhatsApp确认', b2b: '接待旅行社B2B净价（ACOT）', b2bt: '接待旅行社：请通过WhatsApp +506 7150-0682 提供ACOT编号索取净价，无中间佣金。' }
};

export function normalizeUiLang(raw) {
  const base = String(raw || '').trim().toLowerCase().slice(0, 2);
  return UI_LANGS.includes(base) ? base : null;
}

export function langFromAcceptLanguage(header = '') {
  const items = String(header).split(',').map((p) => {
    const [tag, ...params] = p.trim().split(';');
    const q = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
    return { base: normalizeUiLang(tag), q: q ? Number.parseFloat(q.slice(2)) : 1 };
  }).filter((x) => x.base && x.q > 0).sort((a, b) => b.q - a.q);
  return items.length ? items[0].base : null;
}

export function resolveLang(request) {
  const url = new URL(request.url);
  return normalizeUiLang(url.searchParams.get('lang')) || langFromAcceptLanguage(request.headers.get('accept-language') || '') || 'es';
}

export const UI_CSS = `.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;background:#fff;color:#000;padding:.5rem;z-index:9}
.topnav{background:#04392b;color:#fff;display:flex;flex-wrap:wrap;gap:1rem;align-items:center;justify-content:space-between;padding:.75rem 1.5rem}
.topnav ul{display:flex;flex-wrap:wrap;gap:1rem;list-style:none;margin:0;padding:0}.topnav a{color:#fff;display:inline-block;padding:.5rem .25rem}
.topnav a:focus-visible,.calc a:focus-visible,.calc input:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.topnav a.cta,.calc a.cta{background:#fbbf24;color:#1c1917;text-decoration:none;border-radius:999px;padding:.6rem 1.1rem;font-weight:700}
.topnav [aria-current]{text-decoration:underline;text-underline-offset:4px}
.calc label{display:block;font-weight:600}.calc input{font:inherit;padding:.5rem;margin:.25rem 0 .75rem;display:block}.calc a.cta{display:inline-block;margin:.25rem .5rem .25rem 0}.calc a.cta.alt{background:#064e3b;color:#fff}`;

export function renderTopNav(lang = 'es') {
  const t = T[lang] || T.es;
  const ids = ['amenidades', 'ubicacion', 'reservar', 'agencias'];
  const links = t.links.map((l, i) => `<li><a href="#${ids[i]}">${l}</a></li>`).join('');
  const sw = UI_LANGS.map((l) => `<li><a href="/?lang=${l}" hreflang="${l}" lang="${l}" aria-label="${LANG_LABELS[l]}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a></li>`).join('');
  return `<a class="skip" href="#contenido">${t.skip}</a>
<nav class="topnav" aria-label="${t.nav}"><ul>${links}</ul><a class="cta" href="#reservar">${t.cta}</a></nav>
<nav class="topnav" aria-label="${t.lang}"><ul>${sw}</ul></nav>`;
}

export function renderBookingSections(lang = 'es') {
  const t = T[lang] || T.es;
  const f = (id, label, attrs) => `<label for="${id}">${label}</label><input id="${id}" name="${id}" ${attrs} />`;
  const diff = `<section aria-labelledby="dif-h"><h2 id="dif-h">quinTICA San Carlos</h2><p lang="es">Piscina privada exclusiva con cascada en piedra verde y cabaña privada de madera en Residencial Ecoquintas, El Tanque de La Fortuna, a 15 min de aguas termales, Catarata Río La Fortuna y Volcán Arenal, a 5 min del aeropuerto FON. Hasta 10 huéspedes, 3 hab. A/C, 2 baños, rancho BBQ, desde ₡80,000/noche.</p></section>\n`;
  return diff + `<section id="reservar" class="calc" aria-labelledby="calc-h"><h2 id="calc-h">${t.calc}</h2>
<form id="calc" onsubmit="return false">${f('cin', t.cin, 'type="date" required')}${f('cout', t.cout, 'type="date" required')}${f('guests', t.g, 'type="number" min="1" max="10" value="2"')}<div class="cf-turnstile" data-sitekey="${BDS_TURNSTILE_SITEKEY}" data-action="quintica_reservation" data-theme="light"></div></form>
<p role="status" aria-live="polite">${t.n}: <strong id="o-n">0</strong> · ${t.tot}: <strong id="o-t">0</strong></p>
<p><a class="cta" id="pdf" href="/api/pre-voucher">${t.pdf}</a><a class="cta alt" id="wa" href="https://wa.me/${WHATSAPP_NUMBER}">${t.wa}</a></p>
<script>(function(){var R=${NIGHTLY_RATE_CRC},W="${WHATSAPP_NUMBER}",g=function(i){return document.getElementById(i)};function u(){var a=new Date(g("cin").value),b=new Date(g("cout").value),n=Math.max(0,Math.round((b-a)/864e5))||0,p=Math.min(10,Math.max(1,+g("guests").value||1));g("o-n").textContent=n;g("o-t").textContent=(n*R).toLocaleString("es-CR");g("pdf").href="/api/pre-voucher?checkIn="+encodeURIComponent(g("cin").value)+"&checkOut="+encodeURIComponent(g("cout").value)+"&guests="+p;g("wa").href="https://wa.me/"+W+"?text="+encodeURIComponent("quinTICA San Carlos: "+g("cin").value+" -> "+g("cout").value+", "+p)}g("calc").addEventListener("input",u);u()})();</script></section>
<section id="agencias" aria-labelledby="b2b-h"><h2 id="b2b-h">${t.b2b}</h2><p>${t.b2bt}</p></section>`;
}
