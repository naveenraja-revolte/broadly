import assert from 'node:assert/strict';
import test from 'node:test';
import { listOwnedInboxTasks } from '../src/services/inbox.ts';

const userId = 'user-ada';

function task(id, createdAt) {
  return {
    id,
    title: id,
    description: null,
    userId,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
  };
}

function makeDatabase(tasks) {
  return {
    inboxTask: {
      findFirst: async ({ where }) =>
        tasks.find((item) => item.id === where.id && item.userId === where.userId) ?? null,
      findMany: async ({ where, orderBy, cursor, skip, take }) => {
        const scoped = tasks.filter((item) => item.userId === where.userId);
        const ordered = [...scoped].sort((left, right) => {
          for (const ordering of orderBy) {
            const [field, direction] = Object.entries(ordering)[0];
            const comparison =
              field === 'createdAt'
                ? left.createdAt.getTime() - right.createdAt.getTime()
                : left.id.localeCompare(right.id);
            if (comparison !== 0) return direction === 'asc' ? comparison : -comparison;
          }
          return 0;
        });
        const cursorIndex = cursor ? ordered.findIndex((item) => item.id === cursor.id) : -1;
        const start = cursor ? cursorIndex + (skip ?? 0) : 0;
        return ordered.slice(start, start + take);
      },
    },
  };
}

test('Inbox pages continue newest-first order (BOARDLY-9)', async () => {
  const database = makeDatabase([
    task('task-oldest', '2026-11-01T12:00:00.000Z'),
    task('task-middle', '2026-11-02T12:00:00.000Z'),
    task('task-newest', '2026-11-03T12:00:00.000Z'),
  ]);

  const firstPage = await listOwnedInboxTasks(database, userId, 2);
  const secondPage = await listOwnedInboxTasks(database, userId, 2, firstPage.nextCursor);

  assert.deepEqual(firstPage.tasks.map(({ id }) => id), ['task-newest', 'task-middle']);
  assert.equal(firstPage.nextCursor, 'task-middle');
  assert.deepEqual(secondPage.tasks.map(({ id }) => id), ['task-oldest']);
  assert.equal(secondPage.nextCursor, null);
});

// The mock intentionally applies the orderBy supplied by the service, as Prisma does.
// This catches a service query whose ordering disagrees with the Inbox contract.
void 0;
