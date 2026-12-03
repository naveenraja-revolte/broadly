import { expect, test } from '@playwright/test';
import { Client } from 'pg';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('keeps a signed-in session valid for 30 days (BOARDLY-7)', async ({ request }) => {
  const email = createTestEmail();
  const registration = await request.post('/api/v1/auth/register', {
    data: {
      fullName: 'Ada Lovelace',
      email,
      password,
      termsAccepted: true,
    },
  });

  expect(registration.status()).toBe(201);
  await request.post('/api/v1/auth/logout');
  const login = await request.post('/api/v1/auth/login', {
    data: { email, password },
  });
  expect(login.status()).toBe(200);

  const client = new Client({
    connectionString: process.env.TEST_DATABASE_URL,
    ssl: false,
  });

  try {
    await client.connect();
    const result = await client.query(
      'SELECT s."expiresAt" FROM "Session" s JOIN "User" u ON u.id = s."userId" WHERE u.email = $1',
      [email]
    );

    expect(result.rowCount).toBe(1);
    const expiresAt = new Date(result.rows[0].expiresAt).getTime();
    expect(expiresAt).toBeGreaterThanOrEqual(Date.now() + 29 * 24 * 60 * 60 * 1000);
  } finally {
    await client.end();
  }
});