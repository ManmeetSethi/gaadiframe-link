# gaadiframe-link

Tiny GitHub Pages redirect bridge for GaadiFrame WhatsApp/CRM links.

## URL

`https://manmeetsethi.github.io/gaadiframe-link/?s=open&src=wa&c=sample_poster_ready`

## Behavior

1. Try to open `gaadiframe://<s>?src=<src>&c=<c>`.
2. If the app does not open after ~1.5s, fall back to the Play Store:
   `https://play.google.com/store/apps/details?id=com.gaadiframe.app`.

The current GaadiFrame build does not have verified Android App Links, so WhatsApp buttons must use this HTTPS
bridge instead of raw `intent://` or `gaadiframe://` links.
