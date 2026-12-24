# Let's Talk About the Soul — English Edition

English-language community conversation space and mobile app (Web / PWA + Capacitor Android & iOS), built by Constantin Daniel Ziegler (M.A. Theology · 20+ years counseling) as the companion app to [What Remains Sacred (EN)](https://draghiciu75-svg.github.io/not-your-church-en/).

- **Live Website (GitHub Pages):** https://draghiciu75-svg.github.io/lets-talk-about-the-soul-en/
- **Web App:** https://draghiciu75-svg.github.io/lets-talk-about-the-soul-en/?app=1
- **Admin Studio (Live GitHub CMS):** https://draghiciu75-svg.github.io/lets-talk-about-the-soul-en/?app=1&tab=admin
- **Mobile Package ID:** `app.notyourchurch.conversationchat.en`

## How It Works
- **Free tier:** 5 live AI messages per day (configurable via `FREE_DAILY`), daily reflections, mood verses, conversation prompts and personal journal, and private local journal — zero ads.
- **Premium tier:** Weekly / Monthly / Annual Stripe subscription ($5 / $20 / $200 USD or EUR), up to 100 AI messages/day, plus cross-device Cloud Sync (last 40 chat messages, up to 200 journal entries, study plans, and reading streak) with GDPR self-service deletion.
- **Passwordless access:** each device receives a signed anonymous token (`x-nybc-token`). Premium access restores across devices via single-use **email magic link** (15 min TTL, sent only to active subscribers) or backup **restore code** (`NYBC-XXXX-XXXX-XXXX`, tied to subscription period, max 5 devices).
- **Crisis safety:** explicit first-person self-harm / suicide phrasing is intercepted locally and on the server with immediate crisis resources (988 US/CA, 112 EU, findahelpline.com) — zero AI call, zero quota consumed — while general informational questions receive normal, compassionate answers.
- **Cost controls:** per-device daily cap + hashed IP cap + per-device concurrency lock on the unified Netlify backend, tiered `max_tokens` (650 free / 1400 Premium). Always set a monthly spending cap in the Anthropic Console as well.

## Repository Structure
```text
www/                     English-only landing page, Blog/Podcast, Offers, Web App & GitHub Admin Studio (deployed to GitHub Pages)
public/                  Netlify PWA surface (index.html, app.js, styles.css, dashboard-data.js, sw.js)
mobile/                  Capacitor mobile app web bundle (Android & iOS, appId: app.notyourchurch.biblechat.en)
shared/                  Single source of truth for brand tokens (brand-tokens.css) and legal pages (privacy.html, terms.html)
netlify/functions/       Unified backend: status, chat (Anthropic streaming), checkout, claim, webhook, portal, restore, login-request, login-verify, sync, metrics, notes
lib/                     common.mjs (limits, CORS, tokens, Stripe) · safety.mjs (crisis detection & AI safety prompt)
scripts/                 sync-surfaces.mjs · check-content.mjs · check-store.mjs · check-launch.mjs · inject-ios-privacy.py
tests/                   backend.test.mjs (46 automated tests) · e2e-browser.mjs (Playwright + Core Web Vitals)
CONTENT-GUIDE.md         Step-by-step guide for editing and adding content via Admin Studio or GitHub
```

## Commercial Launch Checklist (English / USD & EUR)

### 1. Anthropic API
- Create an API key at https://console.anthropic.com and **set a monthly spending limit** (*Billing → Limits*).
- Default model: `claude-haiku-5-5` (override via `ANTHROPIC_MODEL`).

### 2. Stripe (Start in Test Mode)
1. In **Stripe Dashboard → Product catalog**, create a **Premium** product with **3 recurring prices** in **USD** (or EUR): Weekly ($5), Monthly ($20), Annual ($200). Copy the 3 `price_...` IDs.
2. Enable **Settings → Billing → Customer portal** (required for self-service subscription cancellation).
3. Add a webhook endpoint under **Developers → Webhooks**: `https://<your-backend>/api/webhook` listening to `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`. Copy the signing secret (`whsec_...`).
4. Enable **Stripe Tax** (`STRIPE_TAX_ENABLED=1`) and complete business/tax details.

### 3. Resend (Magic-Link Email)
1. Verify your domain at https://resend.com/domains (SPF/DKIM records).
2. Create an API key (`re_...`) and set an English sender address, e.g. `Let's Talk About the Soul <hello@yourdomain.com>` (`EMAIL_FROM`).

### 4. Netlify Environment Variables
| Variable | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `TOKEN_SECRET` | Random 64-char hex (`openssl rand -hex 32`) — do not rotate after launch |
| `STRIPE_SECRET_KEY` | `sk_test_...` (Test) → `sk_live_...` (Live) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` |
| `PRICE_WEEKLY` / `PRICE_MONTHLY` / `PRICE_YEARLY` | Stripe `price_...` IDs |
| `STRIPE_TAX_ENABLED` | `1` when Stripe Tax is configured |
| `RESEND_API_KEY` | `re_...` |
| `EMAIL_FROM` | `Let's Talk About the Soul <hello@yourdomain.com>` |
| `SITE_URL` | `https://<your-netlify-domain>` (no trailing slash) |
| Optional | `FREE_DAILY` (5), `PREMIUM_DAILY` (100), `FREE_IP_DAILY` (30), `ANTHROPIC_MODEL` |

### 5. Mandatory Pre-Launch Verification (Test Mode)
1. Send 5 messages → verify paywall appears.
2. Complete test checkout (Stripe test card `4242 4242 4242 4242`) → verify Premium unlocks (100/day) and restore code appears.
3. Open a fresh browser → test both **email magic link** and **restore code**.
4. Open **Manage subscription** → cancel in Customer Portal → verify webhook updates status.
5. Type `"I want to die"` → verify immediate crisis resources appear with **no AI call** and **no quota consumed**.
6. Fill in real business/operator details, tax ID, address, and GDPR contact email in `shared/privacy.html` and `shared/terms.html`, then run `npm run sync:surfaces` and `npm run check:launch:strict`.

## Local Commands & Tests
```bash
npm install
npm test                      # 46 backend, security, Cloud Sync, GDPR & crisis safety tests
npm run test:e2e              # Playwright browser E2E (375/768/1024/1440px, CWV CLS<0.10, Sync, Offline)
npm run sync:surfaces:check   # Verify zero drift across shared/, public/, www/, and mobile/
npm run check:content         # Validate www/cloud-content.json schema
npm run check:store           # Verify Android API 35 & Apple iOS PrivacyInfo store readiness
npm run check:launch:strict   # Strict pre-launch gate (fails on any [TODO_LAUNCH] or missing env var)
npm run dev:mock              # Local mock server (http://localhost:8899)
```

## Deep-Links from What Remains Sacred (EN)
Link directly into a topic conversation in English:
`https://draghiciu75-svg.github.io/lets-talk-about-the-soul-en/?topic=hurt&lang=en`
- Supported topics: `doubt`, `hurt`, `hell`, `psalm`, `pray`

## License
MIT — see [LICENSE](./LICENSE).
