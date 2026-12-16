# Leon’s World (`geosuite.site`)

Bilingual (Chinese / English) studio portfolio, interactive template gallery, package pricing, online inquiry intake, and PayPal checkout deployed on Cloudflare Pages + D1.

## Architecture

- **Static frontend**: `index.html`, `world.css`, `world.js`, `tide-glass.js`, `demo.html`, `demo.css`, `demo.js`, `packages.html`, `packages-en.html`, `pay.html`, and legal pages (`privacy*`, `refund*`, `terms*`).
- **Cloudflare Pages Functions**:
  - `functions/api/inquiry.js` — stores website briefs in D1 (`inquiries` table) with origin check and honeypot spam protection.
  - `functions/api/paypal.js` — PayPal Orders v2 create/capture + webhook verification backed by D1 (`orders`, `events`, `customers`).
- **Caching & security headers**: `_headers` sets immutable 1-year caching for `/assets/*` and standard security headers.

## Local Preview

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`.

## Deployment

Cloudflare Pages project `geo-site` deploys directly from the repository root of `yun-coder/geo-site` (`main` branch) with no build step.
