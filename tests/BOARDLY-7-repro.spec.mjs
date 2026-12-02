import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Client } from 'pg';
import { expect, test } from '@playwright/test';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';
const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('keeps a signed-in session for 30 days (BOARDLY-7)', async ({ request }) => {
  const email = createTestEmail();
  const registration = await request.post('/api/v1/auth/register', {
    data: { fullName: 'Ada Lovelace', email, password, termsAccepted: true },
  });
  expect(registration.status()).toBe(201);

  // Sign in through the affected path rather than relying on registration's session.
  const login = await request.post('/api/v1/auth/login', { data: { email, password } });
  expect(login.status()).toBe(200);

  const sessionCookie = (await request.storageState()).cookies.find(
    (cookie) => cookie.name === 'boardly_session'
  );
  assert.ok(sessionCookie?.value, 'login should create a session cookie');

  const database = new Client({ connectionString: process.env.TEST_DATABASE_URL, ssl: false });
  await database.connect();
  try {
    const result = await database.query(
      'SELECT "createdAt", "expiresAt" FROM "Session" WHERE "tokenHash" = $1',
      [hashSessionToken(sessionCookie.value)]
    );
    expect(result.rows).toHaveLength(1);
    const lifetime =
      new Date(result.rows[0].expiresAt).getTime() - new Date(result.rows[0].createdAt).getTime();
    expect(lifetime).toBeGreaterThanOrEqual(29 * 24 * 60 * 60 * 1000);
    expect(lifetime).toBeLessThanOrEqual(thirtyDaysMs + 60_000);
  } finally {
    await database.end();
  }
});

