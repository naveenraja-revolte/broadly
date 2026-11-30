import assert from 'node:assert/strict';
import test from 'node:test';
import { renameOwnedBoardList } from '../src/services/lists.ts';

test("rejects renaming a list that is not on the board in the URL (BOARDLY-2)", async () => {
  const records = [
    { id: 'list-owned-by-user-a', boardId: 'board-a', name: 'User A list' },
  ];
  const database = {
    board: {
      findFirst: async ({ where }) =>
        where.id === 'board-b' && where.ownerId === 'user-b' ? { id: 'board-b' } : null,
    },
    list: {
      updateMany: async ({ where, data }) => {
        const matching = records.filter((record) => record.id === where.id);
        for (const record of matching) record.name = data.name;
        return { count: matching.length };
      },
      findFirst: async ({ where }) =>
        records.find((record) => record.id === where.id && record.boardId === where.boardId) ?? null,
    },
  };

  const result = await renameOwnedBoardList(
    database,
    'user-b',
    'board-b',
    'list-owned-by-user-a',
    'Unauthorized rename'
  );

  assert.equal(result, null);
  assert.equal(records[0].name, 'User A list');
});