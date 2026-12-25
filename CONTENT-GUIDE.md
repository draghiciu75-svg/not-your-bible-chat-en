# Content Editing Guide — Let’s Talk About the Soul (English Edition)

Edit or add content in **two simple ways** without touching application code:

---

## Method 1 (Easiest): Admin Studio — Directly in Your Browser

Open the live content studio:
`https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1&tab=admin`

### What you can add, edit, or delete visually:
- **+ Lessons** — Bible lessons & interpretations (shown in *Explore* and fed into AI context)
- **+ Daily Reflections** — all 30 English daily reflections (click **Edit** on any item or add new ones)
- **+ Taboo Q&A** — questions & answers (shown on Landing *Questions*, in *Explore*, and in the mobile app)
- **+ Study Plans** — 1–3 day guided plans (shown on *Today* and in the mobile app)
- **+ Blog & Podcast** — edit the 6 built-in English articles/scripts or publish new ones (shown automatically on Landing *Blog*, `/blog/`, and `/podcast/`)
- **⚙️ AI & Billing** — extra AI instructions, Stripe payment links, and free scholarship codes

### Publish live with 1 click (GitHub Token — 60-second setup):
1. Open https://github.com/settings/personal-access-tokens/new
2. Under **Repository access**, select **Only select repositories** → `not-your-bible-chat-en`.
3. Under **Permissions → Contents**, select **Read and write** and click **Generate token**.
4. Paste the token (`github_pat_...`) into Admin Studio and click **Unlock Admin**.
5. Every save commits directly to `www/cloud-content.json` and deploys live in ~1–2 minutes.

*(Without a token, edits save locally for instant preview and can be downloaded via **⬇ Download cloud-content.json**.)*

---

## Method 2: Edit Directly on GitHub (No Token, No Build)

Edit `www/cloud-content.json` directly with the pencil icon on GitHub:
https://github.com/draghiciu75-svg/not-your-bible-chat-en/edit/main/www/cloud-content.json

Top-level sections:
- `"daily": [...]` — daily reflections
- `"notes": [...]` — lessons & interpretations
- `"qas": [...]` — Taboo Q&As
- `"plans": [...]` — guided study plans
- `"articles": [...]` — blog articles & podcast scripts

---

## Other Files in the Repository

| What you want to edit | File | Notes |
| --- | --- | --- |
| **Daily reflections, lessons, Q&As, plans, blog/podcast** | `www/cloud-content.json` *(or Admin Studio)* | No build needed — live in ~1–2 min |
| **Initial 6 blog articles & 6 podcast scripts** | `www/editorial-data.js` | Pretty-printed JSON; also editable from Admin Studio → `+ Blog & Podcast` |
| **App UI labels** | `www/content.js` | Run `npm run sync:surfaces` (syncs `mobile/js/content.js`) |
| **Landing page copy** | `www/index.html`, `www/landing-i18n.js`, `www/landing.js` | Commit + push to `main` |
| **12 English SEO question pages** | `www/questions/en/q01.html`–`q12.html` | Commit + push to `main` |
| **Privacy Policy & Terms (real business/GDPR details)** | `shared/privacy.html`, `shared/terms.html` | Run `npm run sync:surfaces` (copies to `www/`, `public/`, `mobile/`) |

---

## Local Verification
```bash
npm run check:content
npm run sync:surfaces:check
npm run check:store
npm test
npm run check:launch:strict
```
