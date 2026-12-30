import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import {
  handleEdgeRequest,
  computeTextToMarkupRatio
} from '../src/edge-gateway.mjs';

import {
  normalizeGeminiModel,
  redactPiiLey8968,
  askFortunaConcierge,
  getOfflineConciergeReply,
  SUPPORTED_LANGUAGES
} from '../src/gemini-fortuna-concierge.mjs';

import {
  signSinpePayload,
  verifySinpeWebhook,
  maskGuestIdLey8968,
  generateQuinticaVoucherPdf,
  appendQuinticaLedgerCsv
} from '../src/sinpe-voucher-pdf.mjs';

const BASE_URL = 'https://www.quinticasancarlos.com';

test('Static & Edge discovery: /llms.txt and /.well-known/llms.txt serve 200 text/markdown with Vary & Link headers', async () => {
  for (const endpoint of ['/llms.txt', '/.well-known/llms.txt']) {
    const res = await handleEdgeRequest(new Request(`${BASE_URL}${endpoint}`));
    assert.equal(res.status, 200, `${endpoint} should return 200`);
    const ct = res.headers.get('content-type') || '';
    assert.match(ct, /text\/markdown/i);
    assert.match(res.headers.get('vary') || '', /Accept/i);
    assert.match(res.headers.get('link') || '', /<\/llms\.txt>;\s*rel="llms-txt"/);

    const body = await res.text();
    assert.match(body, /quinTICA San Carlos/);
    assert.match(body, /Residencial Ecoquintas/);
    assert.match(body, /80[\s\u00a0]?000/);
    assert.match(body, /\+506 7150-0682/);
    assert.match(body, /15:00/);
    assert.match(body, /11:00/);
  }

  const diskLlms = await fs.readFile(new URL('../public/llms.txt', import.meta.url), 'utf8');
  const diskWellKnown = await fs.readFile(new URL('../public/.well-known/llms.txt', import.meta.url), 'utf8');
  assert.equal(diskLlms, diskWellKnown);
  assert.match(diskLlms, /quinTICA San Carlos/);
});

test('Static & Edge discovery: /robots.txt allows AI agents and points to sitemap.xml & llms.txt', async () => {
  const res = await handleEdgeRequest(new Request(`${BASE_URL}/robots.txt`));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/plain/i);
  const text = await res.text();
  assert.match(text, /User-agent:\s*\*/i);
  assert.match(text, /Sitemap:\s*https:\/\/www\.quinticasancarlos\.com\/sitemap\.xml/i);
  assert.match(text, /llms\.txt/i);
});

test('Static & Edge discovery: /sitemap.xml includes all 6 hreflang languages (es, en, fr, pt, de, zh) + x-default and core screens', async () => {
  const res = await handleEdgeRequest(new Request(`${BASE_URL}/sitemap.xml`));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /application\/xml|text\/xml/i);
  const xml = await res.text();

  for (const lang of ['es', 'en', 'fr', 'pt', 'de', 'zh', 'x-default']) {
    assert.match(xml, new RegExp(`hreflang="${lang}"`), `Missing hreflang="${lang}"`);
  }
  assert.match(xml, /https:\/\/www\.quinticasancarlos\.com\//);
  assert.match(xml, /\?pantalla=fotos/);
  assert.match(xml, /\?pantalla=reservar/);
  assert.match(xml, /\?pantalla=ubicacion/);
});

test('Static & Edge UX polish: GET /favicon.svg and GET /favicon.ico return 200 image/svg+xml emerald tropical leaf/villa emblem', async () => {
  for (const iconPath of ['/favicon.svg', '/favicon.ico']) {
    const res = await handleEdgeRequest(new Request(`${BASE_URL}${iconPath}`));
    assert.equal(res.status, 200, `${iconPath} must return 200 to prevent browser console 404`);
    assert.match(res.headers.get('content-type') || '', /image\/svg\+xml/i);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    const svg = await res.text();
    assert.match(svg, /^<svg[\s>]/);
    assert.match(svg, /#064e3b/i);
    assert.match(svg, /#065f46/i);
    assert.match(svg, /#faf8f5/i);
  }
});

test('is-agentic 95+ Content Negotiation: Accept: text/markdown and /*.md return 6-language Markdown overview with Vary: Accept', async () => {
  const resHeader = await handleEdgeRequest(
    new Request(`${BASE_URL}/`, {
      headers: { Accept: 'text/markdown, text/html;q=0.8' }
    })
  );
  assert.equal(resHeader.status, 200);
  assert.match(resHeader.headers.get('content-type') || '', /text\/markdown;\s*charset=utf-8/i);
  assert.match(resHeader.headers.get('vary') || '', /Accept/i);
  assert.match(resHeader.headers.get('link') || '', /<\/llms\.txt>;\s*rel="llms-txt"/);

  const md = await resHeader.text();
  assert.match(md, /quinTICA San Carlos/);
  assert.match(md, /80[\s\u00a0]?000/);
  assert.match(md, /Residencial Ecoquintas/);
  assert.match(md, /Volc[aá]n Arenal/i);
  assert.match(md, /Catarata La Fortuna/i);
  assert.match(md, /Termales/i);
  assert.match(md, /M[ií]stico/i);
  assert.match(md, /SINPE/i);
  // Check all 6 language sections/summaries exist
  assert.match(md, /Espa[ñn]ol/i);
  assert.match(md, /English/i);
  assert.match(md, /Fran[çc]ais/i);
  assert.match(md, /Portugu[êe]s/i);
  assert.match(md, /Deutsch/i);
  assert.match(md, /中文/);

  const resDotMd = await handleEdgeRequest(new Request(`${BASE_URL}/index.md`));
  assert.equal(resDotMd.status, 200);
  assert.match(resDotMd.headers.get('content-type') || '', /text\/markdown/i);
});

test('True 404 Markdown responses on unknown /api/* or agent routes', async () => {
  const resApi404 = await handleEdgeRequest(new Request(`${BASE_URL}/api/non-existent-endpoint`));
  assert.equal(resApi404.status, 404);
  assert.match(resApi404.headers.get('content-type') || '', /text\/markdown/i);
  const body = await resApi404.text();
  assert.match(body, /404/);
  assert.match(body, /\/llms\.txt/);

  const resAgent404 = await handleEdgeRequest(
    new Request(`${BASE_URL}/unknown-agent-route`, {
      headers: { Accept: 'text/markdown' }
    })
  );
  assert.equal(resAgent404.status, 404);
  assert.match(resAgent404.headers.get('content-type') || '', /text\/markdown/i);
});

test('Semantic SSR/Static HTML enhancer achieves >= 8% visible text-to-markup ratio, Position Zero VacationRental + FAQPage JSON-LD, and OWASP + Supabase/Open-Meteo CSP headers', async () => {
  const res = await handleEdgeRequest(
    new Request(`${BASE_URL}/`, {
      headers: { Accept: 'text/html,application/xhtml+xml' }
    })
  );
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /text\/html;\s*charset=utf-8/i);

  // OWASP & Agent discovery headers
  assert.match(res.headers.get('strict-transport-security') || '', /max-age=63072000/i);
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('vary') || '', /Accept/i);
  assert.match(res.headers.get('link') || '', /<\/llms\.txt>;\s*rel="llms-txt"/);

  const csp = res.headers.get('content-security-policy') || '';
  assert.match(csp, /https:\/\/\*\.supabase\.co/);
  assert.match(csp, /wss:\/\/\*\.supabase\.co/);
  assert.match(csp, /https:\/\/api\.open-meteo\.com/);
  assert.match(csp, /openstreetmap\.org/);
  assert.match(csp, /google\.com/);

  const html = await res.text();
  const ratio = computeTextToMarkupRatio(html);
  assert.ok(
    ratio >= 0.08,
    `Expected visible raw text-to-markup ratio >= 0.08 (8%), got ${(ratio * 100).toFixed(2)}%`
  );

  // Extract JSON-LD blocks
  const jsonLdMatches = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(jsonLdMatches.length >= 1, 'Should contain JSON-LD structured data');

  const parsedGraphs = jsonLdMatches.flatMap((m) => {
    const data = JSON.parse(m[1]);
    return Array.isArray(data['@graph']) ? data['@graph'] : [data];
  });

  const rental = parsedGraphs.find((node) =>
    Array.isArray(node['@type'])
      ? node['@type'].includes('VacationRental')
      : node['@type'] === 'VacationRental'
  );
  assert.ok(rental, 'VacationRental JSON-LD node must exist');
  assert.equal(rental.numberOfBedrooms, 3);
  assert.equal(rental.numberOfBathroomsTotal, 2);
  assert.equal(rental.address.postalCode, '21007');
  assert.equal(Number(rental.geo.latitude), 10.47842);
  assert.equal(Number(rental.geo.longitude), -84.62931);

  const faq = parsedGraphs.find((node) => node['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage JSON-LD node must exist');
  assert.ok(Array.isArray(faq.mainEntity) && faq.mainEntity.length >= 4);

  for (const item of faq.mainEntity) {
    const words = item.acceptedAnswer.text.trim().split(/\s+/).length;
    assert.ok(
      words >= 40 && words <= 55,
      `Position Zero FAQ answer must be 40-55 words, got ${words}: "${item.acceptedAnswer.text}"`
    );
  }
});

test('Gemini Fortuna Concierge: normalizeGeminiModel upgrades legacy/deprecated identifiers to gemini-helium', () => {
  assert.equal(normalizeGeminiModel(), 'gemini-helium');
  assert.equal(normalizeGeminiModel(''), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-2.5-flash'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-2.5-pro'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-2.0-flash-exp'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-1.5-pro'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-4-argon'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('models/4-argon-preview'), 'gemini-helium');
  assert.equal(normalizeGeminiModel('gemini-helium'), 'gemini-helium');
});

test('Gemini Fortuna Concierge: Ley N. 8968 Zero-PII redaction masks CR cedulas, phones, and emails', () => {
  const raw =
    'Hola soy Juan cédula 2-0654-0987, mi correo es juan.perez@example.com y mi celular +506 8888-9999 o 112340567.';
  const clean = redactPiiLey8968(raw);
  assert.doesNotMatch(clean, /2-0654-0987/);
  assert.doesNotMatch(clean, /juan\.perez@example\.com/);
  assert.doesNotMatch(clean, /8888-9999/);
  assert.doesNotMatch(clean, /112340567/);
  assert.match(clean, /\[REDACTED_(CEDULA|EMAIL|PHONE)\]/);
});

test('Gemini Fortuna Concierge: calls native v1/interactions with gemini-helium, store: false, x-goog-api-key, zero tools, and PII redaction', async () => {
  let capturedUrl = '';
  let capturedInit = null;

  const fakeFetch = async (url, init) => {
    capturedUrl = String(url);
    capturedInit = init;
    return new Response(
      JSON.stringify({
        id: 'inter_123',
        outputs: [
          {
            type: 'text',
            text: 'Bienvenidos a quinTICA San Carlos en Residencial Ecoquintas, a 10 minutos de La Fortuna.'
          }
        ]
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const result = await askFortunaConcierge({
    message: 'Hola mi correo es turista@correo.cr y cédula 1-1111-2222, ¿a qué hora es el check-in?',
    lang: 'es',
    model: 'gemini-2.5-flash',
    apiKey: 'test-gemini-key-000',
    fetchImpl: fakeFetch
  });

  assert.equal(capturedUrl, 'https://generativelanguage.googleapis.com/v1/interactions');
  assert.equal(capturedInit.method, 'POST');
  assert.equal(capturedInit.headers['x-goog-api-key'], 'test-gemini-key-000');

  const payload = JSON.parse(capturedInit.body);
  assert.equal(payload.model, 'gemini-helium');
  assert.equal(payload.store, false);
  assert.equal(payload.tools, undefined, 'ZERO tools may be attached to external prompt path');
  assert.doesNotMatch(JSON.stringify(payload), /turista@correo\.cr/);
  assert.doesNotMatch(JSON.stringify(payload), /1-1111-2222/);
  assert.equal(result.model, 'gemini-helium');
  assert.equal(result.mode, 'gemini-interactions-v1');
  assert.match(result.reply, /quinTICA San Carlos/);
});

test('Gemini Fortuna Concierge: $0 deterministic offline fallback works in all 6 languages (es, en, fr, pt, de, zh)', async () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ['es', 'en', 'fr', 'pt', 'de', 'zh']);
  for (const lang of SUPPORTED_LANGUAGES) {
    const res = await askFortunaConcierge({
      message: 'Pool, check-in, Arenal volcano and SINPE rates?',
      lang,
      apiKey: ''
    });
    assert.equal(res.mode, 'offline-deterministic');
    assert.equal(res.lang, lang);
    assert.ok(res.reply.length > 60, `Offline reply for ${lang} should be substantive`);
    assert.match(res.reply, /15:00/);
    assert.match(res.reply, /11:00/);
    assert.match(res.reply, /80[\s\u00a0,]?000/);

    const direct = getOfflineConciergeReply('wifi & check-in', lang);
    assert.ok(direct.includes('quinTICA San Carlos'));
  }
});

test('SINPE Voucher & Ecoquintas Gate Pass: HMAC-SHA256 webhook verification accepts valid signatures and rejects tampered payloads', () => {
  const secret = 'quintica-sinpe-secret-2026';
  const rawBody = JSON.stringify({
    reference: 'SINPE-20261230-001',
    amountCRC: 160000,
    guestName: 'María Rodríguez',
    guests: 6
  });

  const validSig = signSinpePayload(rawBody, secret);
  assert.equal(verifySinpeWebhook({ rawBody, signature: validSig, secret }), true);
  assert.equal(verifySinpeWebhook({ rawBody, signature: `sha256=${validSig}`, secret }), true);
  assert.equal(verifySinpeWebhook({ rawBody: rawBody + ' ', signature: validSig, secret }), false);
  assert.equal(verifySinpeWebhook({ rawBody, signature: 'deadbeef', secret }), false);
});

test('SINPE Voucher & Ecoquintas Gate Pass: deterministic %PDF-1.4 generation enforces occupancy <= 10, masks ID per Ley 8968, and embeds SHA-256 seal', () => {
  const masked = maskGuestIdLey8968('2-0741-0852');
  assert.doesNotMatch(masked, /0741/);
  assert.match(masked, /\*+0852$/);

  const voucherInput = {
    reservationId: 'QTC-2026-0091',
    sinpeReference: 'SINPE-99887766',
    guestName: 'Familia Vargas Mora',
    guestId: '2-0741-0852',
    guestsCount: 8,
    checkInDate: '2027-01-15',
    checkOutDate: '2027-01-18',
    nights: 3,
    amountCRC: 240000
  };

  const { pdfBuffer, sha256Seal, maskedGuestId } = generateQuinticaVoucherPdf(voucherInput);
  const { pdfBuffer: pdfBuffer2, sha256Seal: sha256Seal2 } = generateQuinticaVoucherPdf(voucherInput);

  // Deterministic output check
  assert.deepEqual(pdfBuffer, pdfBuffer2);
  assert.equal(sha256Seal, sha256Seal2);
  assert.equal(sha256Seal.length, 64);

  const pdfText = pdfBuffer.toString('latin1');
  assert.ok(pdfText.startsWith('%PDF-1.4\n'), 'Must start with %PDF-1.4 header');
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'), 'Must end with %%EOF trailer');
  assert.match(pdfText, /xref/);
  assert.match(pdfText, /quinTICA San Carlos/);
  assert.match(pdfText, /Residencial Ecoquintas/);
  assert.match(pdfText, /15:00/);
  assert.match(pdfText, /11:00/);
  assert.match(pdfText, /QTC-2026-0091/);
  assert.ok(pdfText.includes(maskedGuestId));
  assert.ok(!pdfText.includes('2-0741-0852'), 'Unmasked cedula must NEVER appear in PDF');
  assert.ok(pdfText.includes(sha256Seal.slice(0, 24)));

  // Occupancy validation: > 10 guests must throw
  assert.throws(
    () =>
      generateQuinticaVoucherPdf({
        ...voucherInput,
        guestsCount: 11
      }),
    /maximum occupancy is 10|10 guests/i
  );

  assert.throws(
    () =>
      generateQuinticaVoucherPdf({
        ...voucherInput,
        guestsCount: 0
      }),
    /guestsCount/i
  );
});

test('SINPE Voucher & Ecoquintas Gate Pass: idempotent deduplicated CSV ledger prevents duplicate SINPE references', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'quintica-ledger-'));
  const csvPath = path.join(tmpDir, 'quintica-sinpe-ledger.csv');

  const entry = {
    reservationId: 'QTC-2026-0091',
    sinpeReference: 'SINPE-99887766',
    guestName: 'Familia Vargas Mora',
    guestId: '2-0741-0852',
    guestsCount: 8,
    checkInDate: '2027-01-15',
    checkOutDate: '2027-01-18',
    amountCRC: 240000
  };

  const first = await appendQuinticaLedgerCsv(csvPath, entry);
  assert.equal(first.appended, true);
  assert.equal(first.duplicate, false);

  const second = await appendQuinticaLedgerCsv(csvPath, entry);
  assert.equal(second.appended, false);
  assert.equal(second.duplicate, true);

  const third = await appendQuinticaLedgerCsv(csvPath, {
    ...entry,
    reservationId: 'QTC-2026-0092',
    sinpeReference: 'SINPE-99887799',
    amountCRC: 160000
  });
  assert.equal(third.appended, true);

  const csvContent = await fs.readFile(csvPath, 'utf8');
  const lines = csvContent.trim().split('\n');
  assert.equal(lines.length, 3, 'Header + 2 unique SINPE rows');
  assert.doesNotMatch(csvContent, /2-0741-0852/, 'Unmasked guest ID must not be persisted in CSV ledger');

  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('Edge API routes & Vercel entrypoint: /api/health, POST /api/concierge, POST /api/voucher, and api/index.mjs GET/POST handlers', async () => {
  const { GET, POST } = await import('../api/index.mjs');

  const healthRes = await GET(new Request(`${BASE_URL}/api/health`));
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.defaultModel, 'gemini-helium');
  assert.equal(health.zeroOtaCommissions, true);

  const conciergeRes = await POST(
    new Request(`${BASE_URL}/api/concierge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '¿Tienen piscina privada?', lang: 'es' })
    })
  );
  assert.equal(conciergeRes.status, 200);
  const conciergeJson = await conciergeRes.json();
  assert.equal(conciergeJson.ok, true);
  assert.equal(conciergeJson.model, 'gemini-helium');
  assert.match(conciergeJson.reply, /quinTICA San Carlos/);

  const voucherPayload = JSON.stringify({
    reservationId: 'QTC-2026-0100',
    sinpeReference: 'SINPE-100200',
    guestName: 'Carlos Jiménez',
    guestId: '1-0999-0888',
    guestsCount: 5,
    checkInDate: '2027-02-01',
    checkOutDate: '2027-02-03',
    nights: 2,
    amountCRC: 160000
  });
  const sig = signSinpePayload(voucherPayload, 'edge-secret');

  const unauthorizedRes = await handleEdgeRequest(
    new Request(`${BASE_URL}/api/voucher`, {
      method: 'POST',
      headers: { 'x-quintica-signature': 'invalid' },
      body: voucherPayload
    }),
    { SINPE_WEBHOOK_SECRET: 'edge-secret' }
  );
  assert.equal(unauthorizedRes.status, 401);
  assert.match(unauthorizedRes.headers.get('content-type') || '', /text\/markdown/i);

  const voucherRes = await handleEdgeRequest(
    new Request(`${BASE_URL}/api/voucher`, {
      method: 'POST',
      headers: { 'x-quintica-signature': `sha256=${sig}` },
      body: voucherPayload
    }),
    { SINPE_WEBHOOK_SECRET: 'edge-secret' }
  );
  assert.equal(voucherRes.status, 200);
  assert.equal(voucherRes.headers.get('content-type'), 'application/pdf');
  assert.equal(voucherRes.headers.get('x-quintica-masked-id'), '*****0888');
  const pdfBytes = Buffer.from(await voucherRes.arrayBuffer()).toString('latin1');
  assert.ok(pdfBytes.startsWith('%PDF-1.4\n'));
});


import { WEB_MANIFEST, UI_LANGS } from '../src/site-ui.mjs';

const hdr = (accept, lang) => ({ Accept: accept, ...(lang ? { 'Accept-Language': lang } : {}) });

test('/manifest.webmanifest is served natively with exact PWA brand fields and matches public/ copy', async () => {
  const res = await handleEdgeRequest(new Request(`${BASE_URL}/manifest.webmanifest`));
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /application\/manifest\+json/);
  const m = await res.json();
  assert.equal(m.theme_color, '#065F46');
  assert.equal(m.background_color, '#04392B');
  assert.equal(m.lang, 'es-CR');
  assert.equal(m.start_url, '/?source=pwa');
  const file = JSON.parse(await fs.readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.deepEqual(file, WEB_MANIFEST);
});

test('Home has 6-language switcher, localized nav via ?lang= and Accept-Language, calculator, B2B ACOT and is-agentic headers', async () => {
  assert.deepEqual([...UI_LANGS], ['es', 'en', 'fr', 'pt', 'de', 'zh']);
  const res = await handleEdgeRequest(new Request(`${BASE_URL}/`, { headers: hdr('text/html') }));
  const html = await res.text();
  for (const l of UI_LANGS) assert.ok(html.includes(`>${l.toUpperCase()}</a>`), l);
  assert.match(html, /id="calc"/);
  assert.match(html, /ACOT/);
  assert.match(html, /\+506 7150-0682/);
  assert.match(html, /max="10"/);
  assert.match(html, /piscina privada exclusiva con cascada en piedra verde/i);
  assert.match(html, /5 min del aeropuerto FON/);
  assert.match(res.headers.get('link') || '', /llms-txt/);
  assert.match(res.headers.get('vary') || '', /Accept-Language/);
  const zh = await handleEdgeRequest(new Request(`${BASE_URL}/?lang=zh`, { headers: hdr('text/html') }));
  assert.match(await zh.text(), /<html lang="zh">[\s\S]*直接预订/);
  const de = await handleEdgeRequest(new Request(`${BASE_URL}/`, { headers: hdr('text/html', 'de-DE,de;q=0.9,en;q=0.4') }));
  assert.equal(de.headers.get('content-language'), 'de');
  assert.match(await de.text(), /<html lang="de">[\s\S]*Direkt buchen/);
});

test('/api/pre-voucher returns a %PDF-1.4 download and rejects > 10 guests', async () => {
  const ok = await handleEdgeRequest(new Request(`${BASE_URL}/api/pre-voucher?checkIn=2027-02-01&checkOut=2027-02-04&guests=6`));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('content-type'), 'application/pdf');
  const buf = Buffer.from(await ok.arrayBuffer());
  assert.equal(buf.subarray(0, 8).toString(), '%PDF-1.4');
  assert.match(buf.toString('latin1'), /%%EOF\s*$/);
  const bad = await handleEdgeRequest(new Request(`${BASE_URL}/api/pre-voucher?guests=11`));
  assert.equal(bad.status, 400);
});
