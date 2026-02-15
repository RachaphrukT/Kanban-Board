import { db } from '@/lib/db';

export async function POST(req) {
  try {
    const { taskId, toColId, newPosition } = await req.json();

    const [currentTask] = await db.execute('SELECT position FROM tasks WHERE id = ?', [taskId]);
    const oldPosition = currentTask[0].position;

    if (oldPosition < newPosition) {

      await db.execute(
        'UPDATE tasks SET position = position - 1 WHERE column_id = ? AND position > ? AND position <= ?',
        [toColId, oldPosition, newPosition]
      );
    } else if (oldPosition > newPosition) {

      await db.execute(
        'UPDATE tasks SET position = position + 1 WHERE column_id = ? AND position >= ? AND position < ?',
        [toColId, newPosition, oldPosition]
      );
    }

    await db.execute(
      'UPDATE tasks SET column_id = ?, position = ? WHERE id = ?',
      [toColId, newPosition, taskId]
    );

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
