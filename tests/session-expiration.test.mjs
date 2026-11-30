import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const authSessionSource = readFileSync(join(here, '../src/lib/auth-session.ts'), 'utf8');

test('sessions remain valid for 30 days after login (BOARDLY-7)', () => {
  const expiryLine = authSessionSource
    .split('\n')
    .find((line) => line.includes('expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS)'));

  assert.equal(
    expiryLine?.trim(),
    'expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000),',
    'SESSION_TTL_SECONDS must be converted from seconds to milliseconds when persisting expiresAt'
  );
});

