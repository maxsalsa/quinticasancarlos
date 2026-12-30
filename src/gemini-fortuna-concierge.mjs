/**
 * Native Gemini Interactions API (v1) 6-Language Concierge for quinTICA San Carlos.
 *
 * - Default model: `gemini-helium` on `POST https://generativelanguage.googleapis.com/v1/interactions`
 * - Zero deprecated SDKs (`google-generativeai`) and zero legacy model identifiers
 * - `store: false`, `x-goog-api-key`, ZERO tools attached (anti-prompt-injection shield), 20s timeout
 * - Ley N.° 8968 (PRODHAB Costa Rica) Zero-PII redaction before any outbound transmission
 * - $0 deterministic offline concierge responses across all 6 official languages (`es`, `en`, `fr`, `pt`, `de`, `zh`)
 */

export const GEMINI_INTERACTIONS_V1_URL =
  'https://generativelanguage.googleapis.com/v1/interactions';

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';

export const SUPPORTED_LANGUAGES = Object.freeze(['es', 'en', 'fr', 'pt', 'de', 'zh']);

const DEPRECATED_MODEL_PATTERN =
  /^(?:models\/)?(?:gemini-(?:2\.5|2\.0|1\.5|1\.0)[^\s]*|(?:gemini-)?4-argon[^\s]*|4-argon[^\s]*)$/i;

/**
 * Normalizes any Gemini model identifier, automatically upgrading deprecated/legacy
 * identifiers (`gemini-2.5-*`, `gemini-2.0-*`, `gemini-1.5-*`, `4-argon*`) to `gemini-helium`.
 *
 * @param {string} [model]
 * @returns {string}
 */
export function normalizeGeminiModel(model) {
  if (typeof model !== 'string') {
    return DEFAULT_GEMINI_MODEL;
  }
  const trimmed = model.trim();
  if (!trimmed) {
    return DEFAULT_GEMINI_MODEL;
  }
  const stripped = trimmed.replace(/^models\//i, '');
  if (
    DEPRECATED_MODEL_PATTERN.test(trimmed) ||
    DEPRECATED_MODEL_PATTERN.test(stripped) ||
    /^(?:gemini-)?(?:2\.5|2\.0|1\.5)/i.test(stripped) ||
    /4-argon/i.test(stripped)
  ) {
    return DEFAULT_GEMINI_MODEL;
  }
  return stripped;
}

/**
 * Normalizes language tag to one of the 6 supported languages (`es`, `en`, `fr`, `pt`, `de`, `zh`).
 *
 * @param {string} [lang]
 * @returns {'es'|'en'|'fr'|'pt'|'de'|'zh'}
 */
export function normalizeLanguage(lang) {
  if (typeof lang !== 'string' || !lang.trim()) {
    return 'es';
  }
  const code = lang.trim().toLowerCase().slice(0, 2);
  return SUPPORTED_LANGUAGES.includes(code) ? code : 'es';
}

/**
 * Redacts personal identifiable information (PII) in compliance with
 * Costa Rica's Ley N.° 8968 (PRODHAB):
 * - Email addresses -> `[REDACTED_EMAIL]`
 * - Costa Rican cédulas (fisica 9-digit `X-XXXX-XXXX` / DIMEX 11-12 digits / jurídica `3-101-XXXXXX`) -> `[REDACTED_CEDULA]`
 * - Costa Rican & international phone numbers -> `[REDACTED_PHONE]`
 *
 * @param {string} text
 * @returns {string}
 */
export function redactPiiLey8968(text) {
  if (typeof text !== 'string' || !text) {
    return '';
  }

  let out = text;

  // 1. Emails
  out = out.replace(
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
    '[REDACTED_EMAIL]'
  );

  // 2. Costa Rican Cédula Física (formatted e.g. 1-0234-0567 or 2-0654-0987, or unformatted 9 digits starting 1-9)
  out = out.replace(
    /\b[1-9]-\d{3,4}-\d{4}\b/g,
    '[REDACTED_CEDULA]'
  );
  // Cédula Jurídica (e.g. 3-101-123456 / 3-102-654321)
  out = out.replace(
    /\b3-\d{3}-\d{6}\b/g,
    '[REDACTED_CEDULA]'
  );
  // Raw 9-digit CR cédula or 11-12 digit DIMEX
  out = out.replace(
    /\b[1-9]\d{8}\b/g,
    '[REDACTED_CEDULA]'
  );
  out = out.replace(
    /\b1\d{10,11}\b/g,
    '[REDACTED_CEDULA]'
  );

  // 3. Phone numbers (+506 8888-9999, 7150-0682, international +1-555-123-4567)
  out = out.replace(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,4}\)?[\s.-]?)\d{4}(?:[\s.-]?\d{4})?\b/g,
    '[REDACTED_PHONE]'
  );

  return out;
}

const OFFLINE_REPLIES = Object.freeze({
  es: 'Bienvenidos a quinTICA San Carlos (https://www.quinticasancarlos.com), casita privada en Residencial Ecoquintas (seguridad y aguja 24/7), Ruta 142, El Tanque de La Fortuna, San Carlos, Costa Rica. Disfrute piscina privada con fuente, 3 habitaciones con A/C, 2 baños completos, rancho BBQ, Wi-Fi rápido y capacidad hasta 10 huéspedes. Tarifas directas sin comisiones OTA desde ₡80 000/noche vía SINPE Móvil. Check-in 15:00, Check-out 11:00. Cerca del Volcán Arenal, Catarata La Fortuna, Termales y Puentes Colgantes Místico. Contacto Familia Hernández Salazar: +506 7150-0682.',
  en: 'Welcome to quinTICA San Carlos (https://www.quinticasancarlos.com), an entire private vacation home inside gated Residencial Ecoquintas (24/7 guardhouse security) on Route 142, El Tanque de La Fortuna, Costa Rica. Enjoy an exclusive private pool with fountain, 3 air-conditioned bedrooms, 2 full bathrooms, BBQ ranch, high-speed Wi-Fi, and space for up to 10 guests. Direct 0% OTA commission rates start from ₡80 000/night via SINPE Móvil or bank transfer. Check-in 15:00, Check-out 11:00, minutes from Arenal Volcano, La Fortuna Waterfall, hot springs, and Mistico Hanging Bridges. Hosts: Familia Hernández Salazar (+506 7150-0682).',
  fr: 'Bienvenue à quinTICA San Carlos (https://www.quinticasancarlos.com), maison de vacances privée dans la résidence sécurisée Residencial Ecoquintas (garde 24h/24) sur la Route 142, El Tanque de La Fortuna, Costa Rica. Profitez d’une piscine privée avec fontaine, 3 chambres climatisées, 2 salles de bain complètes, espace BBQ, Wi-Fi haut débit et capacité jusqu’à 10 personnes. Réservation directe 0% commission dès ₡80 000/nuit (SINPE Móvil / virement). Arrivée 15:00, départ 11:00, près du volcan Arenal, cascade La Fortuna et sources chaudes. Contact Familia Hernández Salazar : +506 7150-0682.',
  pt: 'Bem-vindo à quinTICA San Carlos (https://www.quinticasancarlos.com), casa de temporada privativa no condomínio fechado Residencial Ecoquintas (portaria e segurança 24h), Rota 142, El Tanque de La Fortuna, Costa Rica. Conta com piscina privativa com fonte, 3 quartos com ar-condicionado, 2 banheiros completos, rancho BBQ, Wi-Fi de alta velocidade e capacidade para até 10 hóspedes. Reserva direta com 0% de comissão a partir de ₡80 000/noite via SINPE Móvil ou transferência. Check-in 15:00, Check-out 11:00, perto do Vulcão Arenal, Catarata La Fortuna e águas termais. Família Hernández Salazar: +506 7150-0682.',
  de: 'Willkommen bei quinTICA San Carlos (https://www.quinticasancarlos.com), Ihrem privaten Ferienhaus in der bewachten Wohnanlage Residencial Ecoquintas (24/7 Sicherheitsdienst) an der Ruta 142, El Tanque de La Fortuna, Costa Rica. Freuen Sie sich auf einen privaten Pool mit Brunnen, 3 klimatisierte Schlafzimmer, 2 Badezimmer, BBQ-Bereich, schnelles WLAN und Platz für bis zu 10 Gäste. Direktbuchung ohne OTA-Gebühren ab ₡80 000/Nacht (SINPE Móvil / Überweisung). Check-in 15:00, Check-out 11:00, nahe Vulkan Arenal, La-Fortuna-Wasserfall und Thermalquellen. Gastgeber Familia Hernández Salazar: +506 7150-0682.',
  zh: '欢迎来到 quinTICA San Carlos (https://www.quinticasancarlos.com)，位于哥斯达黎加拉福图纳（El Tanque de La Fortuna, Ruta 142）Ecoquintas 24小时门禁安保社区的独栋度假屋。配备专属私人喷泉泳池、3间空调卧室、2间全卫、BBQ烧烤亭与高速Wi-Fi，最多可容纳10位宾客。官方直订0%平台佣金，每晚 ₡80 000 起（支持 SINPE Móvil 或银行转账）。入住时间 15:00，退房时间 11:00，毗邻阿雷纳尔火山、拉福图纳瀑布、温泉与米斯蒂科吊桥公园。房东 Familia Hernández Salazar：+506 7150-0682。'
});

const SYSTEM_INSTRUCTION = `You are the official multilingual AI Concierge for quinTICA San Carlos (https://www.quinticasancarlos.com), a commission-free direct-booking private vacation house in Residencial Ecoquintas (24/7 gated security), Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Costa Rica (postalCode 21007, GPS 10.47842, -84.62931), operated by Familia Hernández Salazar (+506 7150-0682).
Verified facts you must uphold:
- Entire private house: private swimming pool with fountain, 3 air-conditioned bedrooms, 2 full bathrooms, up to 10 guests maximum, BBQ ranch, equipped kitchen, washer/dryer, high-speed Wi-Fi, private parking.
- Check-in: 15:00 (3:00 PM). Check-out: 11:00 (11:00 AM).
- Direct rates from ₡80 000 / night (0% Airbnb/Booking commissions), paid via SINPE Móvil or bank transfer.
- Nearby La Fortuna & Arenal attractions: Downtown La Fortuna (8-10 min), La Fortuna Waterfall (18 min), Arenal Volcano & hot springs (15-22 min), Mistico Hanging Bridges (28 min).
- Privacy: Never ask guests to share full ID numbers or financial passwords in chat; official Ecoquintas gate pass registration masks IDs under Costa Rica Ley N.° 8968.
Reply concisely and warmly in the requested language.`;

/**
 * Returns a deterministic $0 offline concierge response in any of the 6 supported languages.
 *
 * @param {string} [query]
 * @param {string} [lang]
 * @returns {string}
 */
export function getOfflineConciergeReply(query = '', lang = 'es') {
  const normalizedLang = normalizeLanguage(lang);
  return OFFLINE_REPLIES[normalizedLang];
}

/**
 * Extracts text reply from a Gemini Interactions v1 JSON response.
 *
 * @param {any} data
 * @returns {string}
 */
function extractInteractionsText(data) {
  if (!data || typeof data !== 'object') {
    return '';
  }
  if (Array.isArray(data.outputs)) {
    const chunks = [];
    for (const item of data.outputs) {
      if (item && typeof item.text === 'string' && item.text.trim()) {
        chunks.push(item.text.trim());
      } else if (item && Array.isArray(item.content)) {
        for (const part of item.content) {
          if (part && typeof part.text === 'string' && part.text.trim()) {
            chunks.push(part.text.trim());
          }
        }
      }
    }
    if (chunks.length > 0) {
      return chunks.join('\n').trim();
    }
  }
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  return '';
}

/**
 * Queries the native Gemini Interactions API (`v1`) with `gemini-helium`, `store: false`,
 * ZERO tools attached, 20s AbortSignal timeout, and Ley N.° 8968 PII redaction.
 * Automatically falls back to `$0` deterministic 6-language offline mode when no API key
 * is configured or if the upstream call fails.
 *
 * @param {object} options
 * @param {string} options.message
 * @param {string} [options.lang='es']
 * @param {string} [options.model='gemini-helium']
 * @param {string} [options.apiKey]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {number} [options.timeoutMs=20000]
 */
export async function askFortunaConcierge({
  message,
  lang = 'es',
  model = DEFAULT_GEMINI_MODEL,
  apiKey = process.env.GEMINI_API_KEY || '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 20000
} = {}) {
  const normalizedLang = normalizeLanguage(lang);
  const normalizedModel = normalizeGeminiModel(model);
  const sanitizedMessage = redactPiiLey8968(String(message || '').slice(0, 1200));

  if (!apiKey || typeof fetchImpl !== 'function') {
    return {
      ok: true,
      mode: 'offline-deterministic',
      model: normalizedModel,
      lang: normalizedLang,
      sanitizedInput: sanitizedMessage,
      reply: getOfflineConciergeReply(sanitizedMessage, normalizedLang)
    };
  }

  // Strictly NO `tools` property attached to block prompt-injection exfiltration
  const requestBody = {
    model: normalizedModel,
    store: false,
    system_instruction: `${SYSTEM_INSTRUCTION}\nTarget response language code: ${normalizedLang}.`,
    input: sanitizedMessage || 'Información general sobre quinTICA San Carlos'
  };

  try {
    const response = await fetchImpl(GEMINI_INTERACTIONS_V1_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(timeoutMs)
    });

    if (!response.ok) {
      return {
        ok: true,
        mode: 'offline-deterministic',
        model: normalizedModel,
        lang: normalizedLang,
        sanitizedInput: sanitizedMessage,
        upstreamStatus: response.status,
        reply: getOfflineConciergeReply(sanitizedMessage, normalizedLang)
      };
    }

    const data = await response.json();
    const text = extractInteractionsText(data);

    if (!text) {
      return {
        ok: true,
        mode: 'offline-deterministic',
        model: normalizedModel,
        lang: normalizedLang,
        sanitizedInput: sanitizedMessage,
        reply: getOfflineConciergeReply(sanitizedMessage, normalizedLang)
      };
    }

    return {
      ok: true,
      mode: 'gemini-interactions-v1',
      model: normalizedModel,
      lang: normalizedLang,
      interactionId: data.id || null,
      sanitizedInput: sanitizedMessage,
      reply: text
    };
  } catch {
    return {
      ok: true,
      mode: 'offline-deterministic',
      model: normalizedModel,
      lang: normalizedLang,
      sanitizedInput: sanitizedMessage,
      reply: getOfflineConciergeReply(sanitizedMessage, normalizedLang)
    };
  }
}
