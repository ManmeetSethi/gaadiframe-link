(function exposeRedirectBuilder(root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GaadiFrameRedirect = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createRedirectBuilder() {
  'use strict';

  var ALLOWED_SCREENS = Object.freeze(['open', 'home', 'paywall', 'recovery', 'renewal', 'settings']);
  var ALLOWED_REASONS = Object.freeze(['price', 'autopay', 'payment_failed', 'need_value', 'not_now', 'other']);
  var ALLOWED_INTENTS = Object.freeze(['monthly', 'one_time']);
  var SAFE_TEXT = /^[A-Za-z0-9._:-]+$/;
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  var EPOCH_MS = /^\d{10,13}$/;

  function firstSafe(params, names, maxLength) {
    for (var i = 0; i < names.length; i += 1) {
      var value = params.get(names[i]);
      if (value && value.length <= maxLength && SAFE_TEXT.test(value)) return value;
    }
    return '';
  }

  function buildDeepLink(search) {
    var params = new URLSearchParams(search || '');
    var requestedScreen = String(params.get('s') || 'open').toLowerCase();
    var screen = ALLOWED_SCREENS.indexOf(requestedScreen) >= 0 ? requestedScreen : 'open';
    var deepParams = new URLSearchParams();

    // Canonical attribution keys. Aliases are accepted at the HTTPS boundary but never forwarded
    // as additional fields, which keeps the app-side contract small and deterministic.
    var source = firstSafe(params, ['src', 'utm_source'], 64) || 'wa';
    var campaign = firstSafe(params, ['c', 'campaign', 'utm_campaign'], 128);
    deepParams.set('src', source);
    if (campaign) deepParams.set('c', campaign);

    var medium = firstSafe(params, ['utm_medium'], 64);
    var periodKey = firstSafe(params, ['period_key'], 192);
    var recoveryState = firstSafe(params, ['recovery_state'], 96);
    if (medium) deepParams.set('utm_medium', medium);
    if (periodKey) deepParams.set('period_key', periodKey);
    if (recoveryState) deepParams.set('recovery_state', recoveryState);

    // These are pointers only. The authenticated app/server remains authoritative for ownership,
    // offer validity, price, term, availability and expiry.
    var offerSet = params.get('offer_set') || '';
    var reason = params.get('reason') || '';
    var intent = params.get('intent') || '';
    var expiresAt = params.get('exp') || '';
    if (UUID.test(offerSet)) deepParams.set('offer_set', offerSet);
    if (ALLOWED_REASONS.indexOf(reason) >= 0) deepParams.set('reason', reason);
    if (ALLOWED_INTENTS.indexOf(intent) >= 0) deepParams.set('intent', intent);
    if (EPOCH_MS.test(expiresAt)) deepParams.set('exp', expiresAt);

    var query = deepParams.toString();
    return 'gaadiframe://' + screen + (query ? '?' + query : '');
  }

  return Object.freeze({
    ALLOWED_SCREENS: ALLOWED_SCREENS,
    ALLOWED_REASONS: ALLOWED_REASONS,
    ALLOWED_INTENTS: ALLOWED_INTENTS,
    buildDeepLink: buildDeepLink,
  });
});
