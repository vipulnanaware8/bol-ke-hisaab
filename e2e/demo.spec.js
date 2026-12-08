// Demo walkthrough: one realistic morning at Sharma General Store, captured as screenshots
// (docs/screenshots/) and a screen recording (test-results/). It also asserts every outcome,
// so the demo can never show something the app doesn't actually do.
//
//   npm run build && npm run demo:capture
//
// Skipped in the normal E2E run (npm run test:e2e).
import { expect, test } from '@playwright/test';

const capture = process.env.npm_lifecycle_event === 'demo:capture';
test.skip(!capture, 'demo capture runs only with npm run demo:capture');
test.use({ video: { mode: 'on', size: { width: 412, height: 915 } } });

const SHOTS = 'docs/screenshots';
let step = 0;
async function shot(page, name) {
  step += 1;
  await page.waitForTimeout(450); // let the sheet / toast settle
  await page.screenshot({
    path: `${SHOTS}/${String(step).padStart(2, '0')}-${name}.jpg`,
    type: 'jpeg',
    quality: 80,
    scale: 'css',
  });
}

const input = (page) =>
  page.getByRole('textbox', { name: 'Command likhiye' }).locator('visible=true').first();
const nav = (page, name) =>
  page
    .getByRole('navigation', { name: 'Main menu' })
    .locator('visible=true')
    .getByRole('button', { name })
    .first();

async function say(page, sentence) {
  await input(page).fill(sentence);
  await input(page).press('Enter');
}

/** Wait out the 10 s Undo toast so it doesn't cover the next screenshot. */
async function settle(page) {
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0, { timeout: 15_000 });
}

async function closeSheet(page) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

test('a morning at the shop', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the demo is recorded on a phone, where the owner uses it');
  test.setTimeout(180_000);

  await page.goto('/');
  await shot(page, 'landing');

  await page.goto('/app');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Teen kadam mein hisaab' })).toBeVisible();
  await shot(page, 'home-first-run');
  await page.getByRole('button', { name: 'Samajh gaya' }).first().click();

  // 9:05 — Ramesh takes sugar and biscuits on credit. One sentence, one tap.
  await say(page, 'Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya');
  await expect(page.getByRole('button', { name: 'Confirm ₹100' })).toBeVisible();
  await shot(page, 'credit-sale-card');
  await page.getByRole('button', { name: 'Confirm ₹100' }).click();
  await expect(page.getByText(/340 rupaye/).first()).toBeVisible();
  await shot(page, 'credit-sale-saved');
  await settle(page);

  // 9:20 — Sunita pays back part of her udhaar.
  await say(page, 'Sunita ne 200 rupaye diye');
  await page.getByRole('button', { name: /Confirm/ }).click();
  await expect(page.getByText(/450 rupaye/).first()).toBeVisible();
  await settle(page);

  // 9:40 — Hindi works the same way (Devanagari input).
  await say(page, 'मोहन ने तीन मैगी उधार ली');
  await expect(page.getByRole('button', { name: 'Confirm ₹42' })).toBeVisible();
  await shot(page, 'hindi-entry-card');
  await page.getByRole('button', { name: 'Confirm ₹42' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await settle(page);

  // 10:00 — The owner asks questions instead of flipping pages.
  await say(page, 'Kya mangwana hai?');
  await expect(page.getByRole('dialog').getByText(/Mangwana hai:/)).toBeVisible();
  await shot(page, 'order-list-answer');
  await closeSheet(page);

  await say(page, 'Aaj ka munafa kitna hua?');
  await expect(
    page
      .getByText(/munafa hua/)
      .locator('visible=true')
      .first(),
  ).toBeVisible();
  await shot(page, 'profit-answer');
  await closeSheet(page);

  // Home now reflects everything said this morning.
  await nav(page, 'Home').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'home-after-morning');

  // Khata: Sunita's account with a polite reminder ready to copy or share.
  await nav(page, 'Khata').click();
  await shot(page, 'khata');
  await page.getByRole('button', { name: /Sunita Jadhav ka khata kholiye/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await shot(page, 'customer-reminder');
  await closeSheet(page);

  // Stock: why this week's order is bigger (busy weekday / festival), then set a purchase cost.
  await nav(page, 'Stock').click();
  await expect(page.getByRole('region', { name: 'Is hafte ka order' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'stock-outlook');
  await page.getByRole('button', { name: 'Maggi ka daam badlein' }).click();
  const cost = page.getByRole('textbox', { name: 'Khareed daam (₹)' });
  await cost.fill('11');
  await expect(page.getByText('Margin 21.4%')).toBeVisible();
  await shot(page, 'stock-cost');
  await page.getByRole('button', { name: 'Save karein' }).click();

  // Insights: profit, who to call first, what sells.
  await expect(page.getByText('Maggi ka daam save ho gaya')).toHaveCount(0, { timeout: 15_000 });
  await nav(page, 'Insights').click();
  await expect(page.getByRole('heading', { name: 'Udhaar kitna purana hai' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'insights');
  await page.getByRole('heading', { name: 'Aaj inse paise maangiye' }).scrollIntoViewIfNeeded();
  await shot(page, 'collect-first');

  // One-page business health report for a bank / MUDRA loan.
  await page.getByRole('button', { name: /Loan ke liye business report/ }).click();
  await expect(page.getByRole('article', { name: 'Sharma General Store' })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'business-report');

  // Evening: dark mode for the late counter.
  await nav(page, 'Settings').click();
  await page.getByRole('button', { name: 'Dark' }).click();
  await nav(page, 'Home').click();
  await shot(page, 'home-dark');

  // Judge mode: the hands-free guided demo from the landing page's "Watch it work".
  await page.goto('/app?tour');
  await expect(page.getByRole('button', { name: /Confirm/ })).toBeVisible();
  await shot(page, 'guided-demo');
});
