import { db } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const boardId = searchParams.get('id');
  const userId = searchParams.get('userId');

  try {
    const [boards] = await db.execute(`
      SELECT b.name, b.owner_id, bm.can_edit
      FROM boards b
      LEFT JOIN board_members bm ON b.id = bm.board_id AND bm.user_id = ?
      WHERE b.id = ?
    `, [userId, boardId]);

    if (boards.length === 0) return Response.json({ error: "Board not found" }, { status: 404 });

    const boardData = boards[0];

    const [columns] = await db.execute('SELECT * FROM columns WHERE board_id = ? ORDER BY position ASC', [boardId]);

    const columnsWithTasks = await Promise.all(columns.map(async (col) => {
      const [tasks] = await db.execute('SELECT * FROM tasks WHERE column_id = ? ORDER BY position ASC', [col.id]);
      return { ...col, tasks };
    }));

    return Response.json({
      name: boardData.name,
      owner_id: boardData.owner_id,
      can_edit: boardData.can_edit,
      columns: columnsWithTasks
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
