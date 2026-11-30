import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const componentPath = fileURLToPath(new URL('../src/components/board-cards.tsx', import.meta.url));

async function loadFormatDueDate() {
  const source = await readFile(componentPath, 'utf8');
  const match = source.match(
    /function formatDueDate\(dueDate: string\): string \{[\s\S]*?\n\}\n\nfunction isOverdue/
  );
  assert.ok(match, 'formatDueDate implementation should exist');
  const implementation = match[0]
    .replace(/\n\nfunction isOverdue$/, '')
    .replace('function formatDueDate(dueDate: string): string', 'function formatDueDate(dueDate)');
  return new Function(`${implementation}; return formatDueDate;`)();
}

test('shows the picked due-date day in US time zones behind UTC (BOARDLY-10)', async () => {
  process.env.TZ = 'America/Los_Angeles';
  const formatDueDate = await loadFormatDueDate();

  assert.equal(formatDueDate('2026-03-15'), 'Mar 15');
});

process.env.TZ = 'UTC';

process.on('exit', () => {
  delete process.env.TZ;
});
