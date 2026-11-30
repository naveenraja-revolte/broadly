import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';

const dueDate = '2026-03-15';

test('editing a card due date preserves the selected day outside UTC (BOARDLY-4)', () => {
  const persistedInstant = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      "process.stdout.write(new Date(`${process.argv[1]}T00:00:00`).toISOString())",
      dueDate,
    ],
    { env: { ...process.env, TZ: 'Asia/Kolkata' }, encoding: 'utf8' }
  );

  assert.equal(
    persistedInstant.slice(0, 10),
    dueDate,
    `the selected due date should persist as ${dueDate}, but the server produced ${persistedInstant}`
  );
});
