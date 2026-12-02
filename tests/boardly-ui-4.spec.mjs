import { expect, test } from '@playwright/test';

test("shows the 'Forgot password?' link on a phone-sized login page (BOARDLY-UI-4)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Forgot password?' })).toBeVisible();
});
