import assert from 'node:assert/strict';
import test from 'node:test';
import { consumePasswordResetToken } from '../src/lib/password-reset-transaction.ts';

const now = new Date('2026-11-30T12:00:00.000Z');

 test('password reset signs out every session created before the reset (BOARDLY-5)', async () => {
  const sessions = [
    { id: 'device-1', userId: 'user-1' },
    { id: 'device-2', userId: 'user-1' },
  ];
  let tokenAvailable = true;

  const transaction = {
    passwordResetToken: {
      findUnique: async () =>
        tokenAvailable
          ? { id: 'reset-1', userId: 'user-1', expiresAt: new Date(now.getTime() + 60_000) }
          : null,
      deleteMany: async ({ where }) => {
        if (where.id) {
          if (!tokenAvailable) return { count: 0 };
          tokenAvailable = false;
          return { count: 1 };
        }
        return { count: 0 };
      },
    },
    user: {
      update: async () => undefined,
    },
    session: {
      deleteMany: async ({ where }) => {
        for (let index = sessions.length - 1; index >= 0; index -= 1) {
          if (sessions[index].userId === where.userId) sessions.splice(index, 1);
        }
        return { count: 2 };
      },
    },
  };

  assert.equal(await consumePasswordResetToken(transaction, 'reset-hash', 'new-password-hash', now), true);
  assert.deepEqual(sessions, []);
});