import { expect, test } from '@playwright/test';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('description accepts a complete sentence when creating a board (BOARDLY-UI-5)', async ({ page }) => {
  const email = createTestEmail();

  await page.goto('/register');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByLabel('Full name').fill('Ada Lovelace');
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
  await page.getByRole('textbox', { name: 'Confirm password', exact: true }).fill(password);
  await page.getByRole('checkbox', { name: /terms and conditions/i }).check();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('heading', { name: 'Welcome to Boardly' })).toBeVisible();
  await page.getByRole('button', { name: 'Get Started' }).click();
  await page.getByRole('button', { name: 'Skip for now' }).click();

  await page.getByRole('button', { name: 'Create board' }).click();
  const dialog = page.getByRole('dialog', { name: 'Create a board' });
  await dialog.getByRole('textbox', { name: 'Board name' }).fill('Planning board');
  const description = 'Track the work we need to organize this week.';
  const descriptionBox = dialog.getByRole('textbox', { name: 'Description' });
  await descriptionBox.click();
  await page.keyboard.type(description);

  await expect(descriptionBox).toHaveValue(description);
});

