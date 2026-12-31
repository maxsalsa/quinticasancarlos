/**
 * $0 Zero-Dependency SINPE Móvil Reservation Webhook Verifier, Deterministic %PDF-1.4
 * Reservation Voucher & Residencial Ecoquintas 24/7 Gate Pass Generator, and Idempotent
 * Deduplicated CSV Ledger for quinTICA San Carlos (https://www.quinticasancarlos.com).
 */

import crypto from 'node:crypto';

export const MAX_GUEST_OCCUPANCY = 10;
export const OFFICIAL_CHECK_IN_TIME = '15:00 (3:00 PM)';
export const OFFICIAL_CHECK_OUT_TIME = '11:00 (11:00 AM)';

/**
 * Computes hex HMAC-SHA256 signature for a SINPE Móvil / reservation webhook payload.
 *
 * @param {string|Buffer} rawBody
 * @param {string} secret
 * @returns {string}
 */
export function signSinpePayload(rawBody, secret) {
  if (!secret || typeof secret !== 'string') {
    throw new Error('Webhook HMAC secret is required');
  }
  const buf = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody ?? ''), 'utf8');
  return crypto.createHmac('sha256', secret).update(buf).digest('hex');
}

/**
 * Timing-safe HMAC-SHA256 verifier for SINPE Móvil / direct booking notifications.
 * Supports raw hex or `sha256=<hex>` header format.
 *
 * @param {object} params
 * @param {string|Buffer} params.rawBody
 * @param {string} params.signature
 * @param {string} params.secret
 * @returns {boolean}
 */
export function verifySinpeWebhook({ rawBody, signature, secret } = {}) {
  if (!secret || typeof secret !== 'string' || typeof signature !== 'string' || !signature) {
    return false;
  }
  const cleanedSig = signature.trim().replace(/^sha256=/i, '');
  if (!/^[a-f0-9]{64}$/i.test(cleanedSig)) {
    return false;
  }
  const expectedHex = signSinpePayload(rawBody, secret);
  const actualBuf = Buffer.from(cleanedSig.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHex.toLowerCase(), 'hex');
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Masks guest national ID / passport per Costa Rica Ley N.° 8968 (PRODHAB),
 * preserving only the last 4 alphanumeric characters for 24/7 guardhouse check.
 *
 * @param {string} guestId
 * @returns {string}
 */
export function maskGuestIdLey8968(guestId) {
  const alphanumeric = String(guestId ?? '')
    .trim()
    .replace(/[^A-Za-z0-9]/g, '');
  if (!alphanumeric) {
    return '****0000';
  }
  if (alphanumeric.length <= 4) {
    return `****${alphanumeric}`;
  }
  const visible = alphanumeric.slice(-4);
  const maskedCount = Math.max(4, alphanumeric.length - 4);
  return `${'*'.repeat(maskedCount)}${visible}`;
}

/**
 * Converts UTF-8 accents to WinAnsi/Latin-1 safe characters and escapes PDF string literals.
 *
 * @param {string} value
 * @returns {string}
 */
function escapePdfText(value) {
  const str = String(value ?? '')
    .replace(/₡/g, 'CRC ')
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const ch = str[i];
    if (ch === '\\' || ch === '(' || ch === ')') {
      out += `\\${ch}`;
    } else if (code >= 32 && code <= 255) {
      out += ch;
    } else {
      out += '?';
    }
  }
  return out;
}

/**
 * Formats colones amount deterministically without locale drift.
 *
 * @param {number} amountCRC
 * @returns {string}
 */
function formatCRC(amountCRC) {
  const n = Math.round(Number(amountCRC) || 0);
  return `CRC ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;
}

/**
 * Generates a deterministic zero-dependency `%PDF-1.4` SINPE Móvil Reservation Voucher
 * & Residencial Ecoquintas 24/7 Guardhouse Gate Pass.
 *
 * @param {object} input
 * @param {string} input.reservationId
 * @param {string} input.sinpeReference
 * @param {string} input.guestName
 * @param {string} input.guestId
 * @param {number} input.guestsCount
 * @param {string} input.checkInDate
 * @param {string} input.checkOutDate
 * @param {number} [input.nights=1]
 * @param {number} input.amountCRC
 */
export function generateQuinticaVoucherPdf(input = {}) {
  const {
    reservationId,
    sinpeReference,
    guestName,
    guestId,
    guestsCount,
    checkInDate,
    checkOutDate,
    nights = 1,
    amountCRC
  } = input;

  if (!reservationId || !sinpeReference || !guestName) {
    throw new Error('reservationId, sinpeReference, and guestName are required');
  }

  const parsedGuests = Number(guestsCount);
  if (!Number.isInteger(parsedGuests) || parsedGuests < 1) {
    throw new Error('guestsCount must be an integer >= 1');
  }
  if (parsedGuests > MAX_GUEST_OCCUPANCY) {
    throw new Error(
      `quinTICA San Carlos maximum occupancy is ${MAX_GUEST_OCCUPANCY} guests (received ${parsedGuests})`
    );
  }

  const maskedGuestId = maskGuestIdLey8968(guestId);
  const formattedAmount = formatCRC(amountCRC);
  const parsedNights = Math.max(1, Number(nights) || 1);

  const canonicalPayload = [
    'QUINTICA-VOUCHER-V1',
    String(reservationId).trim(),
    String(sinpeReference).trim(),
    String(guestName).trim(),
    maskedGuestId,
    String(parsedGuests),
    String(checkInDate || '').trim(),
    String(checkOutDate || '').trim(),
    String(parsedNights),
    String(Math.round(Number(amountCRC) || 0))
  ].join('|');

  const sha256Seal = crypto.createHash('sha256').update(canonicalPayload, 'utf8').digest('hex');

  const lines = [
    { font: '/F2', size: 17, x: 48, y: 742, text: 'quinTICA San Carlos - Comprobante Oficial & Pase Ecoquintas' },
    { font: '/F1', size: 10, x: 48, y: 724, text: 'Reserva Directa 0% Comision OTA | https://www.quinticasancarlos.com' },
    { font: '/F1', size: 10, x: 48, y: 708, text: 'Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, CR (21007)' },
    { font: '/F1', size: 10, x: 48, y: 692, text: 'Operado por Familia Hernandez Salazar | WhatsApp / Tel: +506 7150-0682' },
    { font: '/F2', size: 12, x: 48, y: 662, text: '1. DETALLE DE RESERVA Y PAGO DIRECTO SINPE MOVIL' },
    { font: '/F1', size: 11, x: 48, y: 642, text: `Codigo de Reserva: ${reservationId}` },
    { font: '/F1', size: 11, x: 48, y: 625, text: `Referencia SINPE / Transferencia: ${sinpeReference}` },
    { font: '/F1', size: 11, x: 48, y: 608, text: `Huesped Titular: ${guestName}` },
    { font: '/F1', size: 11, x: 48, y: 591, text: `Identificacion Protegida (Ley N. 8968): ${maskedGuestId}` },
    { font: '/F1', size: 11, x: 48, y: 574, text: `Ocupacion Autorizada: ${parsedGuests} de ${MAX_GUEST_OCCUPANCY} huespedes maximos` },
    { font: '/F1', size: 11, x: 48, y: 557, text: `Check-in: ${checkInDate} a las ${OFFICIAL_CHECK_IN_TIME}` },
    { font: '/F1', size: 11, x: 48, y: 540, text: `Check-out: ${checkOutDate} a las ${OFFICIAL_CHECK_OUT_TIME} (${parsedNights} noches)` },
    { font: '/F2', size: 12, x: 48, y: 520, text: `Monto Verificado Directo: ${formattedAmount} (0% cargos OTA)` },
    { font: '/F2', size: 12, x: 48, y: 486, text: '2. PASE DE AGUJA 24/7 - RESIDENCIAL ECOQUINTAS (GPS 10.47842, -84.62931)' },
    { font: '/F1', size: 10, x: 48, y: 468, text: '- Presentar este pase junto con documento de identidad coincidente con los 4 digitos finales.' },
    { font: '/F1', size: 10, x: 48, y: 453, text: '- Casa completa privada: Piscina con fuente, 3 hab. A/C, 2 banos, Rancho BBQ, Wi-Fi.' },
    { font: '/F1', size: 10, x: 48, y: 438, text: '- Prohibido superar el aforo maximo registrado (10 personas).' },
    { font: '/F2', size: 10, x: 48, y: 406, text: '3. SELLO CRIPTOGRAFICO DETERMINISTICO SHA-256' },
    { font: '/F1', size: 9, x: 48, y: 390, text: `SHA-256: ${sha256Seal}` }
  ];

  const streamCommands = [
    '0.024 0.306 0.231 rg',
    '48 762 516 6 re f',
    '0.110 0.098 0.090 rg'
  ];

  for (const item of lines) {
    streamCommands.push(
      `BT ${item.font} ${item.size} Tf 1 0 0 1 ${item.x} ${item.y} Tm (${escapePdfText(item.text)}) Tj ET`
    );
  }

  const contentStream = streamCommands.join('\n') + '\n';
  const streamByteLength = Buffer.byteLength(contentStream, 'latin1');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${contentStream}endstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return {
    pdfBuffer: Buffer.from(pdf, 'latin1'),
    sha256Seal,
    maskedGuestId
  };
}

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula injection.
 *
 * @param {unknown} val
 * @returns {string}
 */
function escapeCsvCell(val) {
  let str = String(val ?? '').replace(/\r?\n/g, ' ').trim();
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const CSV_HEADER =
  'reservation_id,sinpe_reference,guest_name,masked_guest_id,guests_count,check_in,check_out,amount_crc,sha256_seal';

/**
 * Appends a verified SINPE Móvil reservation to a CSV ledger idempotently,
 * deduplicating by `sinpeReference` and `reservationId`, while persisting ONLY
 * the Ley 8968 masked guest ID.
 *
 * @param {string} csvPath
 * @param {object} entry
 */
export async function appendQuinticaLedgerCsv(csvPath, entry = {}) {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { sha256Seal, maskedGuestId } = generateQuinticaVoucherPdf(entry);
  const sinpeRef = String(entry.sinpeReference).trim();
  const resId = String(entry.reservationId).trim();

  await fs.mkdir(path.dirname(csvPath), { recursive: true });

  let existing = '';
  try {
    existing = await fs.readFile(csvPath, 'utf8');
  } catch (err) {
    if (err && err.code !== 'ENOENT') {
      throw err;
    }
  }

  if (existing) {
    const rows = existing.trim().split('\n').slice(1);
    for (const row of rows) {
      const cols = row.split(',');
      const existingResId = (cols[0] || '').replace(/^"|"$/g, '');
      const existingSinpe = (cols[1] || '').replace(/^"|"$/g, '');
      if (existingSinpe === sinpeRef || existingResId === resId) {
        return {
          appended: false,
          duplicate: true,
          sha256Seal,
          maskedGuestId
        };
      }
    }
  }

  const rowValues = [
    resId,
    sinpeRef,
    entry.guestName,
    maskedGuestId,
    Number(entry.guestsCount),
    entry.checkInDate,
    entry.checkOutDate,
    Math.round(Number(entry.amountCRC) || 0),
    sha256Seal
  ].map(escapeCsvCell);

  const prefix = existing ? (existing.endsWith('\n') ? '' : '\n') : `${CSV_HEADER}\n`;
  await fs.appendFile(csvPath, `${prefix}${rowValues.join(',')}\n`, 'utf8');

  return {
    appended: true,
    duplicate: false,
    sha256Seal,
    maskedGuestId
  };
}
