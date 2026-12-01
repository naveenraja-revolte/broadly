import { expect, test } from '@playwright/test';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('choosing Edit details from a board actions menu opens the dialog (BOARDLY-UI-1)', async ({ page }) => {
  const email = createTestEmail();
  const boardName = `Actions board ${Date.now()}`;

  await page.goto('/register');
  await page.locator('input[name="fullName"]').fill('Ada Lovelace');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="confirmPassword"]').fill(password);
  await page.locator('input[name="termsAccepted"]').check();
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByRole('heading', { name: 'Welcome to Boardly' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await expect(page.getByRole('button', { name: 'Create board' })).toBeVisible();

  await page.getByRole('button', { name: 'Create board' }).click();
  const createDialog = page.getByRole('dialog', { name: 'Create a board' });
  await createDialog.locator('input[name="name"]').fill(boardName);
  await createDialog.getByRole('button', { name: 'Create board' }).click();
  await expect(page.getByRole('heading', { name: boardName })).toBeVisible();

  await page.getByRole('button', { name: 'Board actions' }).click();
  await page.getByRole('menuitem', { name: 'Edit board details' }).click();

  await expect(page.getByRole('dialog', { name: 'Edit board details' })).toBeVisible();
});

// Keep this spec focused on the browser interaction; all other action menus use the same component.
