import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Client } from 'pg';
import { expect, test } from '@playwright/test';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('keeps a newly signed-in session for 30 days (BOARDLY-7)', async ({ request }) => {
  const email = createTestEmail();
  const registeredAt = Date.now();
  const response = await request.post('/api/v1/auth/register', {
    data: {
      fullName: 'Ada Lovelace',
      email,
      password,
      termsAccepted: true,
    },
  });

  expect(response.status()).toBe(201);

  const sessionCookie = (await request.storageState()).cookies.find(
    (cookie) => cookie.name === 'boardly_session'
  );
  assert.ok(sessionCookie?.value, 'registration should create a session cookie');

  const database = new Client({
    connectionString: process.env.TEST_DATABASE_URL,
    ssl: false,
  });
  await database.connect();
  try {
    const result = await database.query(
      'SELECT "expiresAt" FROM "Session" WHERE "tokenHash" = $1',
      [hashSessionToken(sessionCookie.value)]
    );
    expect(result.rows).toHaveLength(1);

    const expiresAt = new Date(result.rows[0].expiresAt).getTime();
    const minimumExpectedLifetime = 29 * 24 * 60 * 60 * 1000;
    expect(expiresAt - registeredAt).toBeGreaterThanOrEqual(minimumExpectedLifetime);
  } finally {
    await database.end();
  }
});

EOF
source /tmp/revolte-bug/browser.env && npx playwright install chromium