# Architecture & Single Source of Truth — LET'S TALK ABOUT THE SOUL

To prevent drift across the three client surfaces (`public/`, `www/`, `mobile/`), every shared layer has **one canonical owner** enforced in CI by `npm run sync:surfaces:check`:

| Layer | Canonical Source (Edit Here) | Synced Targets | Purpose |
|---|---|---|---|
| **Brand Tokens & Fonts CSS** | `shared/brand-tokens.css` | `public/brand-tokens.css`, `www/brand-tokens.css`, `mobile/css/brand-tokens.css` | Warm Ivory / Deep Navy / Muted Brass tokens + `@font-face` rules |
| **Self-Hosted `.woff2` Fonts** | `mobile/fonts/*.woff2` | `public/fonts/`, `www/fonts/` | `Fraunces` & `Plus Jakarta Sans` variable fonts (GDPR-friendly, offline-safe) |
| **Structured App Content** | `www/content.js` | `mobile/js/content.js` | Conversation prompts, mood check-ins, topics, journaling and localized UI |
| **Legacy Bible assets** | `public/bible/`, `public/bible-data.js`, `public/bible-books.js`, `public/media/` | Retained in the repository, not exposed in the current user interface | Preserved as legacy assets; the reader, verse finder, quiz and study features are not part of the current conversation experience |
| **Backend API, Auth, Quotas & Crisis Safety** | `lib/common.mjs`, `lib/safety.mjs`, `netlify/functions/*.mjs` | Consumed over HTTPS (`x-nybc-token`) by `public/`, `www/`, and `mobile/` | Single Netlify signed-token backend (Anthropic streaming, Stripe, Resend, Blobs sync & metrics) |

## Role of Each Surface
1. **`public/` (Netlify Flagship App — `https://not-your-bible-chat.netlify.app`)**
   - Primary authenticated PWA with 4-view conversation dashboard (`Home`, `Chat`, `Journal`, `Profile`), Stripe Checkout/Portal, Magic-Link & Restore Code access, and Premium Cloud Sync (`/api/sync`).
2. **`www/` (GitHub Pages Public Marketing & SEO Hub — `https://draghiciu75-svg.github.io/not-your-bible-chat-en/`)**
   - Public flagship landing page, interactive AI conversation preview, iOS/Android offers page (`offers.html`), 36 trilingual SEO question pages (`questions/{ro,en,de}/`), guides, blog & podcast, plus embedded web app connecting to the Netlify API.
3. **`mobile/` (Capacitor Native iOS & Android App)**
   - Store-compliant native shell (`appId: app.notyourchurch.biblechat.en`) using the Netlify signed-token API for chat, server quotas, restore codes, and Premium Cloud Sync.

## Workflow
After editing any canonical shared file:
```bash
npm run sync:surfaces
npm test
```
GitHub Actions runs `npm run sync:surfaces:check` on every push and pull request so surfaces cannot diverge silently.
