# gaadiframe-link

Tiny GitHub Pages redirect bridge for GaadiFrame WhatsApp/CRM links.

## URL

`https://manmeetsethi.github.io/gaadiframe-link/?s=paywall&src=wa&c=unpaid_reason&reason=price`

## Behavior

1. Validate the destination and forward only the app's recovery/attribution allowlist.
2. Try to open `gaadiframe://<s>?<safe-params>`.
3. If the app does not open after ~1.5s, fall back to the Play Store:
   `https://play.google.com/store/apps/details?id=com.gaadiframe.app`.

Allowed destinations: `open`, `home`, `paywall`, `recovery`, `renewal`, `settings`.

Allowed parameters: `src`/`utm_source`, `c`/`campaign`/`utm_campaign`, `utm_medium`, `period_key`,
`recovery_state`, UUID `offer_set`, enumerated `reason`, navigation-only `intent` (`monthly` or `one_time`),
and epoch-millisecond `exp`. Source and campaign aliases are canonicalized to `src` and `c`. Price, plan, SKU,
user/owner/phone identifiers, payment identifiers, tokens, arbitrary intent values, and all unknown fields are
discarded. The bridge never grants or prices an offer; the authenticated app and server validate every forwarded
pointer.

## Test

```bash
node --test test/redirect.test.cjs
```

The current GaadiFrame build does not have verified Android App Links, so WhatsApp buttons must use this HTTPS
bridge instead of raw `intent://` or `gaadiframe://` links.
