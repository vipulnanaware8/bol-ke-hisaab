// Automated accessibility audit (axe-core, WCAG 2.2 A and AA rules) of every screen, in light
// and dark themes, on desktop and phone sizes. Any violation fails the build.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Run axe on the current page and list violations readably on failure. */
async function expectNoViolations(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
  expect(summary).toEqual([]);
}

const SCREENS = [
  { name: 'landing', path: '/' },
  { name: 'home', path: '/app' },
  { name: 'khata', path: '/app?view=khata' },
  { name: 'stock', path: '/app?view=stock' },
  { name: 'insights', path: '/app?view=insights' },
  { name: 'report', path: '/app?view=report' },
  { name: 'settings', path: '/app?view=settings' },
];

for (const colorScheme of ['light', 'dark']) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const { name, path } of SCREENS) {
      test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(path);
        await page.locator('#main, main, h1').first().waitFor();
        await page.getByRole('heading', { level: 1 }).waitFor();
        await expectNoViolations(page);
      });
    }

    test('confirmation card has no WCAG A/AA violations', async ({ page }) => {
      await page.goto('/app');
      const input = page.getByRole('textbox', { name: 'Command likhiye' }).locator('visible=true');
      await input.first().fill('Ramesh ne 2 kilo cheeni aur 1 Parle-G udhaar liya');
      await input.first().press('Enter');
      await page.getByRole('button', { name: 'Confirm ₹100' }).waitFor();
      await expectNoViolations(page);
    });
  });
}
