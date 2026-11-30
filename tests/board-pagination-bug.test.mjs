import assert from 'node:assert/strict';
import test from 'node:test';
import { listOwnedBoards } from '../src/services/boards.ts';

test('returns a next cursor when the owner has more than 50 boards (BOARDLY-1)', async () => {
  const boards = Array.from({ length: 60 }, (_, index) => ({
    id: `board-${index}`,
    ownerId: 'owner-ada',
  }));
  let query;
  const database = {
    board: {
      findMany: async (input) => {
        query = input;
        return boards.slice(0, input.take);
      },
    },
  };

  const result = await listOwnedBoards(database, 'owner-ada', 50);

  assert.equal(result.boards.length, 50);
  assert.equal(result.nextCursor, 'board-49');
  assert.equal(query.take, 51);
});
