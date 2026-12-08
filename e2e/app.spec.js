// Key workflows in a real browser, on a desktop and a phone-sized screen. The same file is the
// deployed smoke test (npm run test:smoke), so it only uses what every visitor sees.
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Every test starts from the demo shop.
  await page.goto('/app');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

/** The visible "speak or type" input (desktop voice panel or the phone's quick bar). */
const commandInput = (page) =>
  page.getByRole('textbox', { name: 'Command likhiye' }).locator('visible=true').first();

/** Sidebar on desktop, tab bar on phones. */
const nav = (page, name) =>
  page
    .getByRole('navigation', { name: 'Main menu' })
    .locator('visible=true')
    .getByRole('button', { name })
    .first();

test('landing page loads and links to the app', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('a[href="/app"]').first()).toBeVisible();
});

test('type a credit sale, confirm, see the khata update, then undo', async ({ page }) => {
  await commandInput(page).fill('Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya');
  await commandInput(page).press('Enter');
  await page.getByRole('button', { name: 'Confirm ₹100' }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();

  await nav(page, 'Khata').click();
  const ramesh = page.getByRole('button', { name: /Ramesh Patil/ }).first();
  await expect(ramesh).toContainText('₹340');

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(ramesh).toContainText('₹240');
});

test('entries survive a reload (saved on the device)', async ({ page }) => {
  await commandInput(page).fill('Sunita ne 200 rupaye diye');
  await commandInput(page).press('Enter');
  await page.getByRole('button', { name: /Confirm/ }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  await page.reload();
  await nav(page, 'Khata').click();
  await expect(page.getByRole('button', { name: /Sunita Jadhav/ }).first()).toContainText('₹450');
});

test('Insights shows profit and udhaar ageing', async ({ page }) => {
  await nav(page, 'Insights').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Insights' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Udhaar kitna purana hai' })).toBeVisible();
  await expect(page.getByText('Munafa', { exact: true }).first()).toBeVisible();
});

test('a profit question is answered', async ({ page }) => {
  await commandInput(page).fill('Aaj ka munafa kitna hua?');
  await commandInput(page).press('Enter');
  await expect(
    page
      .getByText(/munafa hua/)
      .locator('visible=true')
      .first(),
  ).toBeVisible();
});

test('keyboard only: skip link and focusable navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation is a desktop check');
  const skip = page.getByRole('link', { name: 'Seedha content par jaayein' });
  await skip.waitFor({ state: 'attached' }); // the app chunk loads lazily
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('judge mode: "Watch it work" runs a hands-free demo that can be stopped', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Watch it work/ }).click();
  await expect(page).toHaveURL(/\/app\?tour/);
  await expect(page.getByRole('status').filter({ hasText: 'Kadam 1 / 6' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Confirm/ })).toBeVisible();
  await page.getByRole('button', { name: 'Demo band karein' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Kadam' })).toHaveCount(0);
});

test('business report opens from Insights for a loan officer', async ({ page }) => {
  await nav(page, 'Insights').click();
  await page.getByRole('button', { name: /Loan ke liye business report/ }).click();
  const report = page.getByRole('article', { name: 'Sharma General Store' });
  await expect(report).toBeVisible();
  await expect(report.getByText('Credit recovery')).toBeVisible();
  await expect(page.getByRole('button', { name: /Print/ })).toBeVisible();
});

test('Back moves between sections and stays in the app', async ({ page }) => {
  await nav(page, 'Khata').click();
  await expect(page).toHaveURL(/view=khata/);
  await page.goBack();
  await expect(page).toHaveURL(/\/app$/);
});

test('a zero quantity cannot be confirmed', async ({ page }) => {
  await commandInput(page).fill('0 Maggi becha');
  await commandInput(page).press('Enter');
  await expect(page.getByRole('button', { name: 'Confirm ₹0' })).toBeDisabled();
});
