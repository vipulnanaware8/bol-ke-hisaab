# Demo: a morning at Sharma General Store

This walkthrough follows one real-world morning at a kirana counter. Every screenshot was taken by an automated script ([e2e/demo.spec.js](../e2e/demo.spec.js)) on a phone-sized screen (Pixel 7). The script also **asserts each result**: balances, totals, margins and answers. If the app stopped doing any step shown here, the script would fail.

Re-create it yourself: `npm run build && npm run demo:capture`. The screenshots land in `docs/screenshots/`, and a screen recording in `test-results/`.

> **Try it live:** https://bol-ke-hisaab-2026.web.app/app. Type any sentence below into the bar at the bottom, or tap the mic in Chrome.
>
> **No time?** https://bol-ke-hisaab-2026.web.app/app?tour runs a 60-second hands-free version of this walkthrough (see section 10).

---

## 1. First open: no setup, no account

The app opens with a demo shop and three first-run tips. **Abhi try kariye** ("try it now") runs a real entry, so a new owner learns by doing.

<img src="screenshots/01-landing.jpg" width="260" alt="Landing page"> <img src="screenshots/02-home-first-run.jpg" width="260" alt="Home with first-run tips">

## 2. 9:05 — Ramesh takes sugar and biscuits on credit

The owner says: **"Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya"**.

The card shows what was understood ("heard: cheeni" → Sugar) and **prices from the shop's own list**: 2 × ₹45 + 1 × ₹10 = **₹100**. It also shows the balance change before saving: ₹240 → ₹340. One tap on **Confirm** saves it, and the app says the new balance aloud. **Undo** stays up for 10 seconds.

<img src="screenshots/03-credit-sale-card.jpg" width="260" alt="Confirmation card for a credit sale"> <img src="screenshots/04-credit-sale-saved.jpg" width="260" alt="Saved, with spoken confirmation and Undo">

**Effort:** one sentence and one tap, while both hands keep serving. A paper khata needs the book, a pen, the customer's page, mental arithmetic and a running total.

## 3. 9:40 — The same, in Hindi

**"मोहन ने तीन मैगी उधार ली"** works the same way: Devanagari input, number words ("तीन" = 3), and the Hindi item name ("मैगी" → Maggi). Marathi works too.

<img src="screenshots/05-hindi-entry-card.jpg" width="260" alt="Hindi sentence parsed into a credit sale">

## 4. 10:00 — Ask instead of flipping pages

- **"Kya mangwana hai?"** ("what do I need to order?") gives the order list from stock levels and the last 7 days of sales, ready to WhatsApp to the supplier.
- **"Aaj ka munafa kitna hua?"** ("what's today's profit?") gives today's gross profit and margin, from each item's saved purchase cost.

<img src="screenshots/06-order-list-answer.jpg" width="260" alt="Order list answer"> <img src="screenshots/07-profit-answer.jpg" width="260" alt="Profit answer">

## 5. Everything is already up to date

Home, Khata and Stock reflect every sentence spoken this morning, with no separate data entry. Sunita's account has a polite reminder in her language, with the shop's UPI pay link when a UPI ID is set. It is **copied or shared by the owner, never sent automatically**.

<img src="screenshots/08-home-after-morning.jpg" width="260" alt="Home after the morning"> <img src="screenshots/09-khata.jpg" width="260" alt="Khata sorted by balance"> <img src="screenshots/10-customer-reminder.jpg" width="260" alt="Customer with reminder">

## 6. Stock: an order list that explains itself, and the real margin

The order list multiplies recent daily sales by the shop's **own weekday rhythm**, learned from four weeks of entries, plus **festival demand** in the week before Diwali, Holi, Ganesh Chaturthi or Sankranti. The Stock screen says why in one line. This Monday it reads: "Ravivar ko bikri aam din se 1.19× hoti hai — order mein jod diya" ("Sunday sales are 1.19× an average day, so that's added to the order"). Before Diwali it would read "Diwali 4 din mein — tyohaar ka maal 70% tak zyada bikta hai" ("Diwali in 4 days: festival goods sell up to 70% more"), listing the items.

Then the owner enters what Maggi costs from the wholesaler (₹11). The margin is shown as they type (21.4%). Invalid amounts are blocked with a clear message.

<img src="screenshots/11-stock-outlook.jpg" width="260" alt="Week outlook on the Stock screen"> <img src="screenshots/12-stock-cost.jpg" width="260" alt="Editing selling price and purchase cost">

## 7. Insights: what to do next

- **Profit and margin** for today, 7 days or 30 days.
- **Call these first:** a 0–100 score per customer, with every point explained: old udhaar (up to 40), amount (up to 30), a broken promise (20), and no payment for 14+ days (10). After her ₹200 this morning, Sunita still tops the list at 59, but Mohan (58) and Anil (57, unpaid for 96 days) are close behind. The green button opens WhatsApp with a polite reminder and UPI link. The owner chooses and sends.
- **How old the udhaar is**, in 0–30 / 31–60 / 61–90 / 90+ day buckets.
- **Best sellers with profit**, **slow movers** (cash stuck on the shelf), and **cash in vs udhaar out**.

<img src="screenshots/13-insights.jpg" width="260" alt="Insights: profit and best sellers"> <img src="screenshots/14-collect-first.jpg" width="260" alt="Call these first, with reasons">

## 8. A page for the bank

**Loan ke liye business report** turns four weeks of spoken entries into what a MUDRA or bank loan officer asks for. It shows:
- sales and the daily average, gross profit and margin, month by month;
- the cash share of sales, and credit given vs collected (recovery rate);
- the share of udhaar older than 90 days;
- stock value and days of inventory, and the top items;
- **record-keeping consistency** (28 of 28 days with entries).

It is in English for the lender, says plainly that the figures are self-reported, and **Print / Save as PDF** prints just the report on white paper.

<img src="screenshots/15-business-report.jpg" width="260" alt="Business health report">

## 9. Evening: dark mode for the late counter

<img src="screenshots/16-home-dark.jpg" width="260" alt="Home in dark mode">

## 10. Judge mode: watch it work without a mic

**Watch it work** on the landing page opens `/app?tour`. It runs six captioned steps through the real command flow: speak an entry, confirm it, ask for today's profit, then Insights, the Stock outlook and the report. It can be stopped at any time, and every entry it makes can be undone.

<img src="screenshots/17-guided-demo.jpg" width="260" alt="Guided demo, step 1">

---

## Why it is practical for a real shop

| Real constraint at the counter | How the app handles it |
| --- | --- |
| Hands are busy | Voice first. One sentence and one tap per entry. Typing and demo chips always work too. |
| Owner thinks in Hinglish, Hindi or Marathi | All three languages and both scripts; reminders and spoken replies in the chosen language |
| Mistakes cost money | Prices come only from the shop's list; nothing is saved without Confirm; Undo; fix by voice ("Nahi, teen Maggi") |
| Patchy internet | Installable PWA. The khata, stock and insights work offline; only speech recognition needs internet. |
| Customers' privacy | No phone numbers or addresses stored; data stays on the phone |
| Cheap Android phones | About 5 kB entry script; each screen loads only its own code and fonts |
| Not a computer person | No login and no forms to learn; first-run tips; big touch targets; plain-language answers |

## Verified, not just shown

| Check | Command |
| --- | --- |
| This walkthrough (with assertions) | `npm run demo:capture` |
| Key workflows on desktop and phone | `npm run test:e2e` |
| The same checks against the live site | `npm run test:smoke` |
| 275 unit and UI tests, about 98.7% coverage of the logic | `npm run test:coverage` |
