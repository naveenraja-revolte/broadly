import { expect, test } from '@playwright/test';

test('Escape closes an open dialog (BOARDLY-UI-2)', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Open details' }).click();
  const dialog = page.getByRole('dialog', { name: 'A little more detail' });
  await expect(dialog).toBeVisible();

  await page.keyboard.press('Escape');

  await expect(dialog).toBeHidden();
});
