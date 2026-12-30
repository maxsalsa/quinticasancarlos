# Reglas de Ingeniería — quinTICA San Carlos × BDS `<devs>`

1. **Cero Dependencias (`$0/mes`):** Todo el código de runtime y pruebas usa módulos nativos de Node.js 22 (`node:crypto`, `node:fs/promises`, `node:test`, `node:assert/strict`) y Web Fetch API (`Request`, `Response`, `Headers`, `URL`) compatibles con Vercel Serverless/Edge y Cloudflare Workers.
2. **Fidelidad de Datos Oficiales:**
   - Dirección: Residencial Ecoquintas, Ruta 142, El Tanque de La Fortuna, San Carlos, Alajuela, Costa Rica (`21007`), GPS `10.47842, -84.62931`.
   - Operador: Familia Hernández Salazar (`+506 7150-0682`).
   - Capacidad máxima estricta: `<= 10` huéspedes, `3` habitaciones A/C, `2` baños completos, piscina privada con fuente, check-in `15:00`, check-out `11:00`, tarifas desde `₡80 000 / noche` (`0%` comisión OTA).
3. **Seguridad OWASP & Compatibilidad Frontend:**
   - Mantener `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, y `Content-Security-Policy` preservando `https://*.supabase.co`, `wss://*.supabase.co`, `https://api.open-meteo.com`, Google Maps y OpenStreetMap.
4. **Protección de Datos (Ley N.° 8968 Costa Rica):**
   - Nunca almacenar ni transmitir PII sin enmascarar en logs, CSV o prompts hacia LLMs.
5. **Comprobantes `%PDF-1.4` Determinísticos:**
   - Todo voucher SINPE Móvil y pase de aguja 24/7 para Residencial Ecoquintas debe verificar firma HMAC-SHA256, validar ocupación `1..10` e incluir sello criptográfico SHA-256 verificable.
