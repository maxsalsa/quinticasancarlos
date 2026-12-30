# GEMINI.md — quinTICA San Carlos × BDS `<devs>` (Google Antigravity & Gemini Helium $0 Edition)

> **Arquitectura:** Costo **$0.00/mes** · Cero Dependencias Externas · `is-agentic` 95+ · Ley N.° 8968 PRODHAB Costa Rica

## Identidad Oficial de Producción (`https://www.quinticasancarlos.com`)

- **Marca:** **quinTICA San Carlos** — Casita Privada de Reserva Directa (`0%` comisiones OTA — `$0` cargos de intermediarios Airbnb/Booking).
- **Ubicación Exacta:** **Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Zona Norte, Costa Rica** (`postalCode: 21007`, coordenadas GPS `10.47842, -84.62931`).
- **Operación Directa:** **Familia Hernández Salazar** (`+506 7150-0682`).
- **Especificaciones (`VacationRental` / `House`):**
  - Casa privada exclusiva dentro de **Residencial Ecoquintas** (seguridad y aguja 24/7 con registro de identificación).
  - Piscina privada exclusiva con fuente, `3` habitaciones con aire acondicionado (`numberOfBedrooms: 3`), `2` baños completos (`numberOfBathroomsTotal: 2`), capacidad máxima de hasta `10` huéspedes.
  - Rancho BBQ / parrilla, lavadora y secadora, Wi-Fi de alta velocidad, cocina equipada y parqueo privado.
  - **Check-in:** `15:00` (`3:00 PM`) · **Check-out:** `11:00` (`11:00 AM`).
  - **Tarifas:** Desde `₡80 000 / noche` con pago directo vía **SINPE Móvil** y transferencia bancaria.
- **Soporte Multilingüe (6 idiomas):** `es` (Español CR), `en` (English), `fr` (Français), `pt` (Português), `de` (Deutsch), `zh` (中文).
- **Identidad Visual:** Bosque tropical esmeralda (`#064e3b`, `#065f46`, `#04392b`) + piedra volcánica cálida (`#faf8f5`, `#1c1917`), tipografías `Fraunces` (serif display) + `Plus Jakarta Sans` (cuerpo).

## Reglas Inquebrantables en Google Antigravity

1. **IA Nativa sobre Gemini Interactions API (`v1`):**
   - Usar exclusivamente `POST https://generativelanguage.googleapis.com/v1/interactions` con modelo `gemini-helium`, cabecera `x-goog-api-key`, `store: false` y **cero herramientas adjuntas** en rutas expuestas a usuarios externos.
   - Prohibido usar modelos deprecados (`gemini-2.5-*`, `gemini-2.0-*`, `gemini-1.5-*`, `4-argon*`); `normalizeGeminiModel` migra automáticamente cualquier identificador heredado a `gemini-helium`.
2. **Privacidad Ley N.° 8968 (PRODHAB Costa Rica):**
   - Redactar cédulas, teléfonos y correos antes de cualquier llamada externa (`redactPiiLey8968`) y enmascarar la identificación del huésped en comprobantes PDF y bitácoras CSV (`maskGuestIdLey8968`).
3. **Estándar `is-agentic` 95+ y Position Zero SEO:**
   - Servir `/llms.txt` y `/.well-known/llms.txt`, negociación `Accept: text/markdown` con `Vary: Accept` y `Link: </llms.txt>; rel="llms-txt"`, errores `404` reales en Markdown para agentes, HTML SSR/estático con proporción texto/marcado `>= 8%` y JSON-LD `VacationRental` + `FAQPage` (respuestas directas de 40 a 55 palabras).
4. **Verificación Obligatoria (TDD):**
   ```bash
   node --test
   ```
