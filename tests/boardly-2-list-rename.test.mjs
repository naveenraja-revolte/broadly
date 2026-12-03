import assert from 'node:assert/strict';
import test from 'node:test';
import { renameOwnedBoardList } from '../src/services/lists.ts';

function createDatabase() {
  const list = {
    id: 'list-owned-by-user-a',
    boardId: 'board-user-a',
    name: 'Original name',
  };

  return {
    board: {
      findFirst: async ({ where }) =>
        where.id === 'board-user-b' && where.ownerId === 'user-b' ? { id: where.id } : null,
    },
    list: {
      updateMany: async ({ where, data }) => {
        const matches =
          list.id === where.id &&
          (where.boardId === undefined || list.boardId === where.boardId);
        if (matches) list.name = data.name;
        return { count: matches ? 1 : 0 };
      },
      findFirst: async ({ where }) =>
        list.id === where.id && list.boardId === where.boardId ? { ...list } : null,
    },
    getList: () => ({ ...list }),
  };
}

test('rejects renaming a list that is not on the board in the URL (BOARDLY-2)', async () => {
  const database = createDatabase();

  const result = await renameOwnedBoardList(
    database,
    'user-b',
    'board-user-b',
    'list-owned-by-user-a',
    'Tampered name'
  );

  assert.equal(result, null);
  assert.equal(database.getList().name, 'Original name');
});
