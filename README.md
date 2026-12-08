# Bol Ke Hisaab

**Voice-first khata, stock and business insights for kirana shops.** The owner speaks in Hinglish, Hindi or Marathi. The app reads the sentence, works out every amount from the shop's own price list, asks for one tap to confirm, and says the result back. Then it turns that same khata into decisions: today's profit, whose udhaar is oldest, what sells and what just sits on the shelf.

**Live demo:** https://bol-ke-hisaab-2026.web.app (open `/app` in Chrome; it installs to the home screen as an app)

**Watch it work (60 s, no mic needed):** https://bol-ke-hisaab-2026.web.app/app?tour — a hands-free guided demo types real sentences into the app, confirms them, asks a question, and walks through Insights, the order list and the loan report.

**See it working:** [docs/DEMO.md](docs/DEMO.md) is a screenshot walkthrough of one morning at a shop, captured and verified by an automated script.

**Demo video:** _link to be added_ (script: [docs/VIDEO_SCRIPT.md](docs/VIDEO_SCRIPT.md)).

<img src="docs/screenshots/03-credit-sale-card.jpg" width="190" alt="Voice entry confirmation card"> <img src="docs/screenshots/14-collect-first.jpg" width="190" alt="Call these first: ranked udhaar with reasons"> <img src="docs/screenshots/11-stock-outlook.jpg" width="190" alt="Order outlook explained"> <img src="docs/screenshots/15-business-report.jpg" width="190" alt="Business health report for a loan">

Built for **PromptWars — Campus & Industries | Build Smarter Ecosystems**. The full specification is in [docs/SRS.md](docs/SRS.md).

---

## The pitch

> **A kirana owner speaks. Bol Ke Hisaab keeps the books — and then tells them who to call for money, what to order before Diwali, and hands their bank a one-page report.**

The shop is the hub of a small local economy. Every entry spoken at the counter makes each link in that ecosystem work better:

```
          customers ── udhaar, reminders on WhatsApp, UPI pay link ──┐
                                                                    ▼
 supplier ◀── order list (weekday + festival aware) ──  KIRANA SHOP  (voice khata + stock)
                                                                    │
          bank / MUDRA lender ◀── business health report (sales, margin, recovery, records)
```

| Link | Today (paper) | With Bol Ke Hisaab |
| --- | --- | --- |
| Shop ↔ customer | Udhaar forgotten or chased at random | **"Call these first"** ranks who to ask, with the reason for every point, and opens a polite WhatsApp reminder with a UPI link |
| Shop ↔ supplier | Order from memory; run out before festivals | Order list learns the shop's busy weekdays and adds **festival demand** (Diwali, Holi, Ganesh, Sankranti) — with a one-line reason |
| Shop ↔ lender | No records, so no formal credit | A **printable business health report** from the shop's own daily entries: sales, margin, credit recovery, record-keeping consistency |

Why it is practical: no typing, no English, no login, no training — it works offline, in three languages, and every rupee is computed from the owner's own price list and confirmed with one tap.

## Problem

Most of India's millions of kirana stores still keep the **khata** (credit ledger) and stock on paper, or in their head.

- **Writing slows the counter.** During rush hour the owner is weighing, packing and taking cash at the same time, so entries get skipped or written later from memory.
- **Udhaar leaks money.** Credit given to regular customers is the shop's biggest hidden cost. Nobody knows how old each balance is, so the oldest (and riskiest) dues get collected last, or never.
- **No view of profit.** Owners know today's sales roughly, but not their margin, their best sellers, or how much cash is stuck in slow stock. Restocking is guesswork.
- **Existing apps don't fit.** Billing and accounting apps need typing in English, forms, logins and training. Most owners won't use them during business hours.
- **No records, no formal credit.** Without books, a shop cannot show a bank its turnover or repayment discipline, so working capital comes from expensive informal lenders.

## Chosen vertical

**Industries → Business (small retail).** The app covers four of the challenge's suggested areas for one underserved user, the kirana owner:

| Challenge area | In Bol Ke Hisaab |
| --- | --- |
| Workflow automation | Speak one sentence → priced, confirmed ledger entry, stock updated, balance spoken back |
| Inventory management | Live stock, reorder levels, "runs out in N days" forecast, an order list that learns busy weekdays and festival demand, shareable on WhatsApp |
| Business analytics | Insights: profit and margin, best sellers, slow movers, cash in vs udhaar out, monthly Excel report, a lender-ready business health report |
| Intelligent decision-making | "Call these first" (explainable 0–100 collection score), udhaar ageing, a "what to do now" list, voice questions like "Aaj ka munafa kitna hua?" |

## Solution

| Screen | What it does |
| --- | --- |
| **Home** | Today's sales vs yesterday at the same time, cash collected, and a **What to do now** list: restock, collect udhaar, promises due. Then total udhaar, low stock, **Call these first**, a 7-day chart and recent entries. First-run tips walk through the three steps and offer the guided demo. |
| **Call these first** | The customers most worth asking for money today, scored 0–100: oldest unpaid udhaar (40), amount (30), broken promise (20), no payment for 14+ days (10). Every point is shown as a reason chip, and one tap opens a WhatsApp reminder with a UPI link. The owner still decides and sends. |
| **Khata** | Customers sorted by balance, searchable in Latin and Devanagari. Each has their entries, any promise to pay, and a polite reminder (with a UPI pay link) to copy or share. |
| **Stock** | Every item with selling price, stock bar and days of cover. **This week's order** explains itself in one line, e.g. "Ravivar ko bikri aam din se 1.19× hoti hai" or "Diwali 4 din mein — tyohaar ka maal 70% tak zyada". Tap ✎ to set the **selling price and purchase cost**; the margin is shown live. |
| **Insights** | Sales, **gross profit and margin** for today, 7 or 30 days. Call these first, **udhaar ageing** in 0–30 / 31–60 / 61–90 / 90+ day buckets, best sellers with profit, **slow movers** (money tied up in stock), and a **cash in vs udhaar out** chart. |
| **Business health report** | From Insights: one printable page for a bank or MUDRA loan officer, in English: sales and daily average, gross profit and margin, month by month, cash share, credit given vs collected (recovery rate), share older than 90 days, stock value and days of inventory, top items, and **record-keeping consistency** (days with entries). "Print / Save as PDF" prints only the report, always on white paper. |
| **Guided demo** | `/app?tour` or "Watch it work" on the landing page: six captioned steps driven through the real command flow — no mic, stoppable at any time. It runs on a separate in-memory demo shop, so it never changes the visitor's saved khata. |
| **Settings** | Shop name, UPI ID, voice language, mute or quiet mode, **light, dark or follow-phone theme**, optional Telegram alerts, export to JSON (and **restore** from that backup) or a monthly Excel report (Summary, Daily, Transactions, Khata and Items with profit). |

### Try it in one minute

Fastest: open **[/app?tour](https://bol-ke-hisaab-2026.web.app/app?tour)** and watch. Or tap the mic and say one of these, or tap it under **Try saying**:

| Say | You get |
| --- | --- |
| Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya | Credit sale: Sugar 2 kg × ₹45 + Parle-G 1 × ₹10 = **₹100**. Ramesh: ₹240 → ₹340 |
| Sunita ne 200 rupaye diye | Payment ₹200. Sunita: ₹650 → ₹450 |
| 10 packet Maggi aaya | Stock in: Maggi 6 → 16 |
| 3 Maggi cash mein becha | Cash sale: 3 × ₹14 = **₹42** |
| Kiska udhaar sabse zyada hai? | Spoken answer: Sunita Jadhav, ₹650 |
| Mohan Sunday ko dega | Promise to pay, due next Sunday |
| Maggi ka rate 15 kar do | Price change, editable before you confirm |
| Aaj ka hisaab batao | Spoken day summary |
| Kya mangwana hai? | Order list with quantities |
| **Aaj ka munafa kitna hua?** | Today's gross profit and margin, from saved purchase costs |
| **Purana udhaar kiska hai?** | The customer whose unpaid udhaar is oldest, and for how many days |

The same sentences work in Devanagari, for example "आज का मुनाफा कितना हुआ?" or "रमेशने दोन किलो साखर उधार घेतली".

Every entry opens a **confirmation card**. You can change quantities, the customer or the type, or fix it by voice ("Nahi, teen Maggi"). Nothing is saved until you tap Confirm, and **Undo** stays up for 10 seconds. The card cannot be confirmed with a zero quantity, a missing customer or an amount over ₹1 crore, and the app only says "Ho gaya" for entries that were actually saved.

**Navigation:** each section has its own address (`/app?view=khata`), so the phone's Back button moves between sections and a refresh stays on the same screen.

**Keyboard:** Tab moves through every control, and a skip link jumps to the content. Space toggles the mic, Enter confirms a card, and Esc cancels it.

## Approach

```
UI (src/pages, src/features, src/components/ui)
        │  dispatches actions, reads selectors
        ▼
State (src/store)  — one React context + useReducer; every action validated; saved to localStorage
        │  calls
        ▼
Logic (src/lib)    — pure functions: parser, ledger, insights, forecast, validation, reports
```

- **The code calculates; it never guesses.** Prices and costs come only from the shop's catalogue. Each line is `round(qty × price)`. Profit uses the cost **saved on each sale line**, so changing a cost later never rewrites history. Sales with no known cost are reported as "uncosted", not estimated.
- **The parser is rule-based on purpose** (`src/lib/parser/`). It normalises Latin and Devanagari, reads number words in three languages ("dedh kilo" = 1.5), detects intent from keyword tables, and fuzzy-matches items and names ("chinni" → Sugar). It never throws. When unsure, it offers three suggestions.
- **Insights** (`src/lib/insights.js`) are pure functions over the same ledger:
  - profit and margin over a window
  - **FIFO udhaar ageing**: payments clear the oldest credit first, as a paper khata is settled
  - item performance with days of cover
  - slow movers ranked by money tied up
  - daily cash flow
- **Decision helpers are explainable, not black boxes:**
  - `src/lib/collection.js` — the collection score is a sum of four named reasons with fixed weights; the UI shows every reason and its points.
  - `src/lib/seasonality.js` — next week's demand = recent daily pace × the shop's **own weekday rhythm** (learned from the last 28 days, only once there are 14+ days of history) × a **festival factor** in the 7 days before Diwali, Holi, Ganesh Chaturthi or Sankranti. `weekOutlook` returns the single reason worth showing.
  - `src/lib/healthReport.js` — the lender report is plain sums over the ledger for up to the last 90 days.
- **Schema migrations:** saved data has a version. v1 data (before costs existed) is upgraded in place, not thrown away (`migrateState` in `src/store/persistence.js`).
- **Offline-first PWA:** a manifest, icons and a service worker. After the first visit the khata opens with no internet. Each route loads only its own code and fonts.

## Technology stack

| Layer | Choice |
| --- | --- |
| UI | React 19, Vite 8, Tailwind CSS v4 (design tokens in `src/styles/tokens.css`), framer-motion, recharts, lucide-react |
| Voice | Browser Web Speech API (`webkitSpeechRecognition`, `speechSynthesis`), falling back from the language's own voice to hi-IN, then en-IN, then text |
| Storage | `localStorage`, one versioned key |
| Optional backend | Firebase Hosting + Cloud Functions (Mumbai) + Firestore, used **only** for opt-in Telegram alerts ([docs/TELEGRAM_ALERTS.md](docs/TELEGRAM_ALERTS.md)) and the opt-in AI fallback. **Neither is switched on in the public demo deployment**: Settings shows "Telegram alerts is server par abhi set up nahi hain" and the AI card is hidden. The code, rules and tests are in the repo. |
| Optional AI | Gemini (`gemini-2.5-flash`) called **server-side** from the `suggestEntry` Cloud Function, with a strict JSON response schema. Off by default. |
| Quality | Vitest (unit + jsdom UI tests), React Testing Library, Playwright (E2E and live smoke test), Lighthouse, ESLint (react, hooks, jsx-a11y), Prettier, GitHub Actions CI |

No API key of any kind is in the client or the repo. The core app makes no AI call at all.

## Assumptions

- **One shop, one device.** The khata lives in that browser's storage; clearing site data clears it. Export to JSON for a backup and restore it from Settings → Data; Excel is a read-only report. If the app is open in two tabs, a change saved in one appears in the other, so neither overwrites the other.
- **Owner-entered costs.** The owner knows each item's purchase price. The demo catalogue ships with realistic costs (about 10–20% margin); real shops edit them in Stock.
- **Gross profit only.** Profit is selling price − purchase cost. Rent, wages and wastage are not modelled.
- **Chrome or Edge with internet for voice.** Typing, demo chips and every ledger feature work offline and in any modern browser.
- **Whole rupees.** Amounts are rounded to the rupee, as in a paper khata.
- **Fictional demo data.** Every name, price and balance is invented. The demo shop has four weeks of history (busier weekends, a few repaid udhaar) so the weekday rhythm, collection score and report have something real to work on. Opening balances carry a date, so ageing has history on day one.
- **Festival dates are a maintained table.** Hindu-calendar festivals move every year; `FESTIVALS` in `src/lib/seasonality.js` covers 2026–2027 and must be extended from a panchang. The demand multipliers are conservative starting points, not measured values.
- **The lender report is self-reported.** It says so on the page: figures come from the owner's own entries, are not audited, and should be checked against bank statements.

## Security, privacy and responsible AI

- **Data stays on the device.** No account and no phone numbers or addresses. Reminders are copied or shared by the owner, never sent automatically.
- **Input validation at every layer:**
  - Forms check names, prices, costs and UPI IDs.
  - The reducer re-validates every action before anything reaches storage (`src/lib/validate.js`): unknown settings are dropped, prices must be finite and in range, duplicate customer names are refused, and malformed transactions are ignored.
  - Corrupt or old saved data is migrated or safely reset, and never crashes the app.
- **Hosting headers** (`firebase.json`): a strict Content-Security-Policy (`script-src 'self'`, no framing), plus `X-Content-Type-Options`, `Referrer-Policy`, HSTS, COOP, and a `Permissions-Policy` that allows only the microphone.
- **Firestore rules** (`firestore.rules`): each phone signs in anonymously and can touch only its own shop summary. Writes must match the exact summary shape and size limits, and link codes are server-claimed one-time tokens. The Telegram bot token and webhook secret are Cloud Functions secrets, never in the client or repo.
- **Responsible AI by design:**
  - Understanding is deterministic and explainable: every parsed field is shown on an editable card.
  - Money is computed by code, never inferred, and nothing is saved without the owner's tap.
  - Every recommendation (who to call, how much to order, what the report says) shows its reason, and the owner acts on it. WhatsApp reminders are only opened for the owner to send. The one automatic message is the optional Telegram reminder, sent only to a customer who opened the shop's invite and tapped Start (and can send /stop at any time).
  - Without the AI fallback, the only data that leaves the device is the audio Chrome sends to its own speech service while the mic is on.
- **AI fallback — opt-in, suggestions only** (`functions/aiAssist.js`, `src/lib/aiAssist.js`):
  - Offered only when the deployer enables it (`GEMINI_API_KEY` secret + `VITE_AI_ASSIST=on`) **and** the owner switches it on in Settings. Off by default.
  - Runs only when the rule-based parser could not read a sentence **and** the owner taps "AI se samjhaiye". It sends the sentence plus item and customer **names** — never balances, prices or history.
  - The key lives in Firebase secrets; calls need a signed-in phone and are limited to 30 a day; the sentence is not stored or logged.
  - The prompt keeps the sentence separate from instructions and tells the model to treat it as data (prompt-injection defence). Output must match a JSON schema, then is validated twice — on the server and in the app — against the shop's own catalogue: unknown items, silly quantities and invented amounts are dropped.
  - The model **never prices a bill**; the card prices it from the owner's list. The result opens the normal confirmation card with an "AI suggestion — check carefully" banner and low-confidence highlighting, and nothing is saved until Confirm.

## Testing

| Command | What it runs |
| --- | --- |
| `npm test` | All Vitest projects: **unit** (Node, pure logic) and **ui** (jsdom + React Testing Library) |
| `npm run test:coverage` | The same, with V8 coverage; fails below 90% statements / 85% branches on the logic layer |
| `npm run test:ui` | Only the screen and workflow tests |
| `npx playwright test e2e/a11y.spec.js` | axe-core WCAG 2.2 A/AA audit of every screen and the confirmation card, light and dark, desktop and phone |
| `npm run test:e2e` | Playwright in Chromium, desktop and Pixel 7 sizes, against `vite preview` (run `npm run build` first) |
| `npm run test:smoke` | The same E2E checks against the **live deployed site** |
| `npm run demo:capture` | Re-records the [demo walkthrough](docs/DEMO.md) screenshots and video, asserting every step |
| `npm run typecheck` | TypeScript checks the JSDoc types of every file in `src` (logic, store and components) |
| `npm run check` | Lint + type check + coverage + build, as in CI |

What is covered:

- **Core logic:** parser (three languages and scripts), ledger, insights, forecasts (weekday rhythm, festival windows, before-Diwali order sizes), collection score, business health report, reminders, promises, month report, i18n parity, schema migration, Telegram alert logic, AI request/response validation.
- **Invalid and unexpected input:** NaN, negative or huge prices, empty or overlong names, duplicate customers, unknown settings, malformed transactions, corrupt or old saved data, gibberish commands, a shop with no entries, and hostile AI output (invented items, bill totals, unknown intents, non-JSON).
- **Key workflows in the UI:**
  - type → confirm → khata updates → Undo
  - Cancel saves nothing
  - add customer (duplicate blocked)
  - edit cost with live margin
  - invalid UPI blocked
  - dark theme saved
  - onboarding
  - Insights and its empty state
  - Call these first (ranking, reasons, WhatsApp link), the business report (figures, Print, Back), the stock outlook
  - the guided demo (starts from `?tour`, runs every step in order, can be stopped)
- **Deployed reliability:** E2E on desktop and phone, data surviving a reload, keyboard-only skip link, "Watch it work" from the landing page, the report from Insights, and the live smoke test. CI (`.github/workflows/ci.yml`) runs lint, coverage, build and E2E on every push.

Current numbers: **328 unit and UI tests** (98.7% statements, 93.9% branches) and **51 Playwright checks** across desktop and Pixel 7, including an automated axe-core WCAG 2.2 AA audit of every screen in both themes (zero violations).

### Lighthouse

Measured on 8 Dec 2026 against the **live site** with Lighthouse 12 (mobile emulation, simulated slow 4G). The app was run three times because the simulated performance score varies:

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Landing (`/`) | 94 | 100 | 100 | 100 |
| App (`/app`) | 72–80 (median 76) | 100 | 100 | 100 |

The app's first paint is about 1.4 s. Its score is held back by the simulated slow-4G load of the dashboard's JavaScript and the Devanagari and serif fonts the three languages need.

What moved the numbers:
- React was bundled into the chart chunk, so every page preloaded the chart library. Chunk priorities in `vite.config.js` fix that.
- Chart drawing loads only when the chart scrolls near the screen.
- A static shell paints before any JavaScript runs.
- App fonts use `display=optional`, so a late font never repaints the screen.
- Contrast, heading order, the meta description and `robots.txt` were fixed.

Re-run with `npx lighthouse https://bol-ke-hisaab-2026.web.app/app`.

## Accessibility and UX

- All text meets WCAG AA contrast in **both light and dark themes**. Form-control borders meet 3:1 (`--border-strong`).
- Visible focus rings, a skip link, labelled icon buttons, `aria-live` answers and toasts, and inline errors linked with `aria-describedby`.
- Charts include a text summary for screen readers.
- Touch targets are at least 44 px. The layout is responsive: a sidebar and voice panel on desktop, a tab bar and quick "speak or type" bar on phones.
- Reduced motion is respected. UI text and speech are available in Hinglish, Hindi and Marathi, with the page `lang` attribute set to match.

## Run it locally

You need **Node.js 22.12+** and **Chrome** (or Edge).

```bash
npm install
npm run dev        # http://localhost:5173  (landing at /, app at /app)
```

The app starts with demo data: a shop, 6 customers and four weeks of sales. No account, API key or `.env` is needed. To deploy: `npm run build && firebase deploy`. Telegram alerts are optional; see [docs/TELEGRAM_ALERTS.md](docs/TELEGRAM_ALERTS.md).

To turn on the optional AI fallback: `firebase functions:secrets:set GEMINI_API_KEY`, add `VITE_AI_ASSIST=on` (plus the Firebase keys from the Telegram guide) to `.env.local`, rebuild and deploy. Owners then switch it on under Settings → AI madad.

## Project layout

```
docs/                  SRS, demo walkthrough, field-test kit, video script, Telegram setup
src/app/               layout: sidebar, tab bar, voice panel, navigation
src/pages/             Landing, Home, Khata, Stock, Insights, Report, Settings
src/features/          voice, commands (confirmation card), dashboard, khata, stock, insights, settings, tour
src/components/ui/     shared UI components
src/lib/               pure logic: parser, ledger, insights, collection, seasonality, healthReport,
                       aiAssist, validate, queries, forecast, reminders, theme, reports
src/store/             context, reducer (validated), selectors, persistence + migration, theme
src/data/              catalogue (prices + costs), customers, deterministic four-week seed
src/i18n/              UI text and speech: hinglish.js, hi.js, mr.js, insights.js
functions/             optional Cloud Functions: Telegram alerts, AI fallback (suggestEntry)
tests/                 Vitest unit tests; tests/ui/ screen and workflow tests
e2e/                   Playwright end-to-end and live smoke tests
```

## Limitations

- Understanding covers the common sentence patterns in [SRS Section 9](docs/SRS.md#9-command-parser-specification). For unusual sentences, edit the card or type instead.
- Voice output depends on the voices installed on the device.
- There is no multi-device sync of the khata itself. The cloud holds only the small alert summary, and only when alerts are on.
- Festival dates are listed for 2026–2027 only, and festival multipliers are estimates until real shops' data refines them.
- Field results: [docs/FIELD_TEST.md](docs/FIELD_TEST.md) is a protocol for timing the app against a paper khata in real shops. Only measured numbers belong in its results table.
