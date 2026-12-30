# quinTICA San Carlos — Casita Privada en La Fortuna, Costa Rica (`Kaizen Edge & Gemini Helium $0 Suite`)

Plataforma oficial de reserva directa (`0%` comisiones OTA — `$0` cargos de intermediarios Airbnb/Booking) y kit de mejora continua (`$0/mes`, cero dependencias externas, Node.js 22 + Vercel Edge/Serverless + Cloudflare Workers) para **quinTICA San Carlos**, ubicada en **Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Zona Norte, Costa Rica** (`postalCode: 21007` · GPS `10.47842, -84.62931`), operada directamente por **Familia Hernández Salazar** (`+506 7150-0682`).

- **Sitio en producción:** https://www.quinticasancarlos.com
- **Amenidades verificadas:** Casa completa privada (`VacationRental` / `House`) dentro de **Residencial Ecoquintas** (aguja y seguridad 24/7 con identificación), piscina privada exclusiva con fuente, `3` habitaciones con aire acondicionado, `2` baños completos, hasta `10` huéspedes máximo, rancho BBQ con parrilla, lavadora/secadora, Wi-Fi fibra óptica, cocina equipada y parqueo privado.
- **Horarios y tarifas:** Check-in `15:00` (`3:00 PM`) · Check-out `11:00` (`11:00 AM`) · Tarifas directas desde `₡80 000 / noche` vía **SINPE Móvil** y transferencia bancaria.
- **Multilingüe (6 idiomas):** `es` (Español CR), `en` (English), `fr` (Français), `pt` (Português), `de` (Deutsch), `zh` (中文).
- **Identidad visual:** Bosque tropical esmeralda (`#064e3b` / `#065f46` / `#04392b`) + piedra volcánica cálida (`#faf8f5` / `#1c1917`), tipografías `Fraunces` + `Plus Jakarta Sans`.

---

## Arquitectura del Paquete Kaizen (`$0/mes` · Cero Dependencias)

| Módulo / Archivo | Propósito Técnico |
| --- | --- |
| `public/llms.txt` & `public/.well-known/llms.txt` | Manifiesto oficial para agentes IA en 6 idiomas, tarifas directas desde `₡80 000/noche` y distancias a Volcán Arenal, Catarata La Fortuna, Termales y Místico. |
| `public/robots.txt` & `public/sitemap.xml` | Indexación abierta para buscadores y agentes IA + mapa XML con `hreflang` en `es`, `en`, `fr`, `pt`, `de`, `zh` y `x-default` (`/`, `/?pantalla=fotos`, `/?pantalla=reservar`, `/?pantalla=ubicacion`). |
| `src/edge-gateway.mjs` & `api/index.mjs` & `vercel.json` | Gateway Edge (`is-agentic` 95+): negociación `Accept: text/markdown` con `Vary: Accept` y `Link: </llms.txt>; rel="llms-txt"`, errores `404` reales en Markdown, HTML semántico SSR (`> 40%` texto visible/marcado, superando el umbral `>= 8%`), JSON-LD Position Zero (`VacationRental` + `FAQPage` de 40–55 palabras) y cabeceras OWASP (`HSTS`, `CSP` compatible con Supabase, Open-Meteo, Google Maps y OpenStreetMap). |
| `src/gemini-fortuna-concierge.mjs` | Concierge multilingüe (6 idiomas) sobre **Gemini Interactions API (`v1`)** (`POST https://generativelanguage.googleapis.com/v1/interactions`) con `gemini-helium`, `store: false`, cero herramientas adjuntas, timeout 20s, redacción Zero-PII (Ley N.° 8968 PRODHAB) y fallback offline determinístico `$0`. |
| `src/sinpe-voucher-pdf.mjs` | Verificador HMAC-SHA256 de pagos SINPE Móvil (`verifySinpeWebhook`), generador determinístico **`%PDF-1.4`** de Comprobante de Reserva + Pase de Aguja 24/7 para Residencial Ecoquintas (`generateQuinticaVoucherPdf`, aforo `<= 10`, cédula enmascarada Ley 8968, sello SHA-256) y bitácora CSV idempotente (`appendQuinticaLedgerCsv`). |
| `GEMINI.md`, `.agents/rules/quintica-bds.md`, `.agents/themes/quintica-fortuna-emerald.json` | Configuración nativa y preset `/theme` oficial para Google Antigravity. |

---

## Ejecución de Pruebas (Node.js 22+ Nativo)

```bash
node --test
```
