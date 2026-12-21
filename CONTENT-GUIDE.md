# Ghid de editare și adăugare conținut — Not Your Bible Chat (English Edition)

Poți modifica sau adăuga conținut în **două moduri simple**, fără să atingi codul aplicației:

---

## Metoda 1 (cea mai ușoară): Admin Studio — direct din browser

Deschide direct panoul de editare:
`https://draghiciu75-svg.github.io/not-your-bible-chat-en/?app=1&tab=admin`

### Ce poți adăuga, modifica sau șterge vizual din Admin Studio:
- **+ Lessons** — lecții biblice & interpretări (apar în *Explore* și ghidează răspunsurile AI)
- **+ Daily Reflections** — reflecțiile zilnice (poți adăuga noi sau apăsa **Edit** pe oricare existentă)
- **+ Taboo Q&A** — întrebări și răspunsuri (apar pe Landing *Questions*, în *Explore* și în aplicația mobilă)
- **+ Study Plans** — planuri ghidate pe 1–3 zile (apar în *Today* și în aplicația mobilă)
- **+ Blog & Podcast** — articole de blog și scenarii de podcast (apar automat pe Landing *Blog*, în `/blog/` și în `/podcast/`, inclusiv editarea articolelor existente!)
- **⚙️ AI & Payments** — instrucțiuni suplimentare pentru AI, linkuri Stripe și coduri gratuite de susținător/bursă

### Cum publici live (2 opțiuni):
1. **Publicare automată cu 1 clic (GitHub Token — configurare de 60 de secunde):**
   - Intră pe https://github.com/settings/personal-access-tokens/new
   - La **Repository access**, alege **Only select repositories** → `not-your-bible-chat-en`.
   - La **Repository permissions → Contents**, alege **Read and write**.
   - Apasă **Generate token**, copiază token-ul (`github_pat_...`), lipește-l în Admin Studio și apasă **Unlock Admin**.
   - De acum încolo, orice salvezi sau modifici face commit automat în `www/cloud-content.json` și apare live pe site + mobil în ~1 minut.
2. **Fără token (preview local + descărcare JSON):**
   - Poți adăuga/modifica conținut direct în Admin Studio (se salvează local pentru preview instant).
   - Apasă **⬇ Download cloud-content.json** și înlocuiește fișierul `www/cloud-content.json` pe GitHub.

---

## Metoda 2: Editare directă pe GitHub (fără token, fără build)

Deschide cu creionul (Edit) pe GitHub:
https://github.com/draghiciu75-svg/not-your-bible-chat-en/edit/main/www/cloud-content.json

Structura fișierului `www/cloud-content.json`:
- `"daily": [...]` — reflecțiile zilnice (cele 30 existente + orice reflecție nouă pusă la începutul listei)
- `"notes": [...]` — lecții și interpretări
- `"qas": [...]` — întrebări Tabu Q&A
- `"plans": [...]` — planuri ghidate
- `"articles": [...]` — articole de blog și episoade podcast noi sau modificate

După ce apeși **Commit changes**, site-ul se actualizează automat în ~1 minut.

---

## Unde se află celelalte texte (dacă vrei să le modifici direct în repo)

| Ce vrei să modifici | Fișier | Note |
| --- | --- | --- |
| **Reflecții, lecții, Q&A, planuri, blog/podcast noi sau modificate** | `www/cloud-content.json` *(sau Admin Studio)* | Fără build — live în ~1 minut |
| **Cele 6 articole & 6 episoade podcast inițiale** | `www/editorial-data.js` | Formatat lizibil; poți edita și din Admin Studio → `+ Blog & Podcast` |
| **Texte UI (butoane, etichete aplicație)** | `www/content.js` | Rulează `npm run sync:surfaces` (copiază în `mobile/js/content.js`) |
| **Texte Landing Page (Hero, Features, Pricing, FAQ)** | `www/index.html` și `www/landing.js` | Commit + push pe `main` |
| **Pagini SEO întrebări (12 pagini EN)** | `www/questions/en/q01.html`–`q12.html` | Commit + push pe `main` |
| **Politica de confidențialitate & Termeni** | `shared/privacy.html`, `shared/terms.html` | Rulează `npm run sync:surfaces` (propagă în `www/`, `public/`, `mobile/`) |

---

## Verificare rapidă (opțional, local)

```bash
npm run check:content
npm run sync:surfaces:check
npm test
```
