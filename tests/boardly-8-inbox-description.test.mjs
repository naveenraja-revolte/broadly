import assert from 'node:assert/strict';
import test from 'node:test';
import { moveOwnedInboxTask } from '../src/services/inbox.ts';

const ownerId = 'user-ada';
const taskId = 'task-1';
const boardId = 'board-project';
const listId = 'list-backlog';

test('moving an Inbox task preserves its description on the board card (BOARDLY-8)', async () => {
  const task = {
    id: taskId,
    title: 'Prepare demo',
    description: 'Book the room and prepare the slides.',
    userId: ownerId,
  };
  const cards = [];
  let inboxTaskPresent = true;

  const database = {
    inboxTask: {
      findFirst: async () => (inboxTaskPresent ? task : null),
      deleteMany: async () => {
        if (!inboxTaskPresent) return { count: 0 };
        inboxTaskPresent = false;
        return { count: 1 };
      },
    },
    board: {
      findFirst: async () => ({ id: boardId }),
    },
    list: {
      findFirst: async () => ({ id: listId }),
    },
    card: {
      findFirst: async () => (cards.length ? cards.at(-1) : null),
      create: async ({ data }) => {
        const card = {
          id: 'card-1',
          ...data,
          priority: data.priority ?? null,
          dueDate: data.dueDate ?? null,
        };
        cards.push(card);
        return card;
      },
    },
    $transaction: async (callback) => callback(database),
  };

  const card = await moveOwnedInboxTask(database, ownerId, taskId, boardId, listId);

  assert.equal(card.title, task.title);
  assert.equal(card.description, task.description);
});
