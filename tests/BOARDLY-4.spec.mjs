import { expect, test } from '@playwright/test';
import { cleanupTestUsers, createTestEmail } from './playwright-test-support.mjs';

const password = 'Correct Horse Battery Staple 47!';

async function registerUser(request, email) {
  const response = await request.post('/api/v1/auth/register', {
    data: { fullName: 'Ada Lovelace', email, password, termsAccepted: true },
  });
  expect(response.status()).toBe(201);
}

async function responseData(response) {
  expect(response.ok()).toBeTruthy();
  return (await response.json()).data;
}

test.afterEach(async () => {
  await cleanupTestUsers();
});

test('editing a card keeps its due date on the selected day (BOARDLY-4)', async ({ request }) => {
  const email = createTestEmail();
  await registerUser(request, email);

  const { board } = await responseData(
    await request.post('/api/v1/boards', { data: { name: 'Due date regression board' } })
  );
  const { list } = await responseData(
    await request.post(`/api/v1/boards/${board.id}/lists`, { data: { name: 'Backlog' } })
  );
  const { card } = await responseData(
    await request.post(`/api/v1/boards/${board.id}/lists/${list.id}/cards`, {
      data: { title: 'Release task' },
    })
  );

  const updated = await responseData(
    await request.patch(`/api/v1/boards/${board.id}/lists/${list.id}/cards/${card.id}`, {
      data: { dueDate: '2026-03-15' },
    })
  );
  const readBack = await responseData(
    await request.get(`/api/v1/boards/${board.id}/lists/${list.id}/cards/${card.id}`)
  );

  expect(updated.card.dueDate).toMatch(/^2026-03-15/);
  expect(readBack.card.dueDate).toMatch(/^2026-03-15/);
});
