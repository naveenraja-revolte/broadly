import assert from 'node:assert/strict';
import test from 'node:test';
import { AUTH_ATTEMPT_LIMIT, isAuthAttemptAllowed } from '../src/lib/auth-attempt-policy.ts';

test('allows the fifth wrong login attempt before locking the account (BOARDLY-6)', () => {
  assert.equal(isAuthAttemptAllowed(AUTH_ATTEMPT_LIMIT), true);
  assert.equal(isAuthAttemptAllowed(AUTH_ATTEMPT_LIMIT + 1), false);
});
