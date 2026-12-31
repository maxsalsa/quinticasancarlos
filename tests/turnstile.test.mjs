import test from 'node:test';
import assert from 'node:assert/strict';
import gateway from '../src/edge-gateway.mjs';
import {
  BDS_TURNSTILE_SITEKEY,
  QUINTICA_PRODUCTION_HOSTNAMES,
  createReplayGuard,
  verifyTurnstileToken,
} from '../src/turnstile.mjs';

test('quinTICA Turnstile configuration excludes localhost and uses official BDS sitekey', () => {
  assert.equal(BDS_TURNSTILE_SITEKEY, '0x4AAAAAAHKns41bx5gaMih9');
  assert.equal(QUINTICA_PRODUCTION_HOSTNAMES.includes('localhost'), false);
  assert.equal(QUINTICA_PRODUCTION_HOSTNAMES.includes('127.0.0.1'), false);
  assert.equal(QUINTICA_PRODUCTION_HOSTNAMES.includes('www.quinticasancarlos.com'), true);
});

test('quinTICA SSR home renders Turnstile script + widget and POST /api/concierge enforces single-use token verification', async () => {
  const html = await (await gateway.fetch(new Request('https://www.quinticasancarlos.com/'))).text();
  assert.match(html, /challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/);
  assert.match(html, /0x4AAAAAAHKns41bx5gaMih9/);

  // Missing token rejected when TURNSTILE_SECRET is set
  const rej = await gateway.fetch(
    new Request('https://www.quinticasancarlos.com/api/concierge', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Hola, tienen fechas?', lang: 'es' }),
    }),
    { TURNSTILE_SECRET: 'unit-test-placeholder' },
  );
  assert.equal(rej.status, 403);

  // Valid token accepted once, replayed token rejected
  const guard = createReplayGuard();
  const mockFetch = async () =>
    new Response(
      JSON.stringify({
        success: true,
        action: 'quintica_concierge',
        hostname: 'www.quinticasancarlos.com',
      }),
      { status: 200 },
    );

  const ok1 = await verifyTurnstileToken({
    token: 'tok-quintica-once',
    secret: 'unit-test-placeholder',
    expectedAction: 'quintica_concierge',
    replayGuard: guard,
    fetchImpl: mockFetch,
  });
  assert.equal(ok1.ok, true);

  const replay = await verifyTurnstileToken({
    token: 'tok-quintica-once',
    secret: 'unit-test-placeholder',
    expectedAction: 'quintica_concierge',
    replayGuard: guard,
    fetchImpl: mockFetch,
  });
  assert.equal(replay.ok, false);
  assert.equal(replay.reason, 'token_replayed');
});
