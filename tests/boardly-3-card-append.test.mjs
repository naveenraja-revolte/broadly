import assert from 'node:assert/strict';
import test from 'node:test';
import { createOwnedListCard } from '../src/services/cards.ts';

const ownerId = 'owner-ada';
const boardId = 'board-website';
const listId = 'list-backlog';

function createDatabase() {
  const cards = [
    { id: 'card-a', listId, position: 0, title: 'Existing one' },
    { id: 'card-b', listId, position: 1, title: 'Existing two' },
    { id: 'card-c', listId, position: 2, title: 'Existing three' },
  ];

  const database = {
    cards,
    board: {
      findFirst: async () => ({ id: boardId }),
    },
    list: {
      findFirst: async () => ({ id: listId }),
    },
    card: {
      findFirst: async ({ where, orderBy }) => {
        const matching = cards.filter((card) => card.listId === where.listId);
        if (orderBy?.position === 'desc') {
          return [...matching].sort((left, right) => right.position - left.position)[0] ?? null;
        }
        return matching.find((card) => card.id === where.id) ?? null;
      },
      create: async ({ data }) => {
        const created = { id: `new-${cards.length}`, ...data };
        cards.push(created);
        return created;
      },
    },
    $transaction: async (callback) => callback(database),
  };

  return database;
}

test('adds each new card to the bottom with a unique position (BOARDLY-3)', async () => {
  const database = createDatabase();

  await createOwnedListCard(database, ownerId, boardId, listId, { title: 'New one' });
  await createOwnedListCard(database, ownerId, boardId, listId, { title: 'New two' });
  await createOwnedListCard(database, ownerId, boardId, listId, { title: 'New three' });

  assert.deepEqual(
    database.cards
      .sort((left, right) => left.position - right.position)
      .map(({ title, position }) => [title, position]),
    [
      ['Existing one', 0],
      ['Existing two', 1],
      ['Existing three', 2],
      ['New one', 3],
      ['New two', 4],
      ['New three', 5],
    ]
  );
});

