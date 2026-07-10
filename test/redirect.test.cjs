const assert = require('node:assert/strict');
const test = require('node:test');

const { buildDeepLink } = require('../redirect.js');

function parsed(search) {
  const url = buildDeepLink(search);
  const query = url.includes('?') ? url.slice(url.indexOf('?') + 1) : '';
  return { url, params: new URLSearchParams(query) };
}

test('defaults to the open route with WhatsApp attribution', () => {
  assert.equal(buildDeepLink(''), 'gaadiframe://open?src=wa');
});

test('forwards the complete validated recovery pointer allowlist', () => {
  const offerSet = '4c7f7422-8614-4f77-a6c0-1d349abe4e71';
  const result = parsed(
    `?s=paywall&src=whatsapp&c=unpaid_reason&utm_medium=quick_reply&period_key=unpaid:owner:2026-07-10` +
    `&recovery_state=checkout_abandoned&offer_set=${offerSet}&reason=price&intent=one_time&exp=1783684800000`,
  );
  assert.equal(result.url.split('?')[0], 'gaadiframe://paywall');
  assert.deepEqual(Object.fromEntries(result.params), {
    src: 'whatsapp',
    c: 'unpaid_reason',
    utm_medium: 'quick_reply',
    period_key: 'unpaid:owner:2026-07-10',
    recovery_state: 'checkout_abandoned',
    offer_set: offerSet,
    reason: 'price',
    intent: 'one_time',
    exp: '1783684800000',
  });
});

test('canonicalizes source and campaign aliases', () => {
  assert.equal(
    buildDeepLink('?s=renewal&utm_source=wa&utm_campaign=cancel_confirm'),
    'gaadiframe://renewal?src=wa&c=cancel_confirm',
  );
});

test('drops price, product, identity, payment, token and arbitrary fields', () => {
  const result = parsed(
    '?s=recovery&src=wa&reason=autopay&price=1&amount_paise=1&plan=free&sku=free' +
    '&intent=free_recurring&owner=user-1&user_id=user-1&phone=919999999999&payment_id=pay_1&token=secret&redirect=https://evil.test',
  );
  assert.deepEqual(Object.fromEntries(result.params), { src: 'wa', reason: 'autopay' });
});

test('accepts only the two non-pricing navigation intents', () => {
  assert.equal(parsed('?intent=monthly').params.get('intent'), 'monthly');
  assert.equal(parsed('?intent=one_time').params.get('intent'), 'one_time');
  assert.equal(parsed('?intent=annual').params.has('intent'), false);
  assert.equal(parsed('?intent=free_recurring').params.has('intent'), false);
});

test('rejects malformed constrained values and falls back from an unknown route', () => {
  const result = parsed(
    '?s=https://evil.test&src=wa%26owner%3D1&reason=free&offer_set=not-a-uuid&exp=tomorrow' +
    '&period_key=%3Cscript%3E&recovery_state=active%20now',
  );
  assert.equal(result.url, 'gaadiframe://open?src=wa');
});

test('accepts every app-supported recovery reason and rejects case drift', () => {
  for (const reason of ['price', 'autopay', 'payment_failed', 'need_value', 'not_now', 'other']) {
    assert.equal(parsed(`?reason=${reason}`).params.get('reason'), reason);
  }
  assert.equal(parsed('?reason=PRICE').params.has('reason'), false);
});
