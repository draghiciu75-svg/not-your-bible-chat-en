# Let's Talk About the Soul — English Edition

English-language community conversation space and mobile app (Web / PWA + Capacitor Android & iOS), built by Constantin Daniel Ziegler (M.A. Theology · 20+ years counseling) as the companion app to [What Remains Sacred (EN)](https://draghiciu75-svg.github.io/not-your-church/).

- **Live Website (GitHub Pages):** [https://draghiciu75-svg.github.io/not-your-bible-chat-en/](https://draghiciu75-svg.github.io/not-your-bible-chat-en/)
- **Web App:** [https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1](https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1)
- **Admin Studio (Live GitHub CMS):** [https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1&tab=admin](https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1&tab=admin)
- **Mobile Package ID:** `app.notyourchurch.biblechat.en`

## How It Works
- **Conversation model:** Private contact form → Formspree → Constantin's inbox → personal email reply. No AI chat, no automated replies, no public posting, no visitor-to-visitor messaging.
- **What visitors get:** Daily reflections, themed verses, guided plans, private local journal, Bible/Doctrine lessons, and the ability to write directly to Constantin and receive a personal reply.
- **Crisis safety:** Explicit first-person self-harm / suicide phrasing is intercepted with immediate crisis resources (988 US/CA, 112 EU, findahelpline.com). This is not an emergency service.
- **Legacy code:** Older AI chat endpoints, Anthropic configuration, Stripe billing and cloud-sync functions remain in the repository for technical history only.

## Repository Structure
```text
www/                     English-only landing page, Blog/Podcast, Offers, Web App & GitHub Admin Studio (deployed to GitHub Pages)
public/                  Netlify PWA surface (index.html, app.js, styles.css, dashboard-data.js, sw.js)
mobile/                  Capacitor mobile app web bundle (Android & iOS)
shared/                  Single source of truth for brand tokens and legal pages
netlify/functions/       Preserved backend (legacy only)
lib/                     Shared helpers (legacy only)
scripts/                 sync-surfaces.mjs · check-content.mjs · check-store.mjs · check-launch.mjs · inject-ios-privacy.py
tests/                   Automated tests
CONTENT-GUIDE.md         How to edit content via Admin Studio or GitHub
```
