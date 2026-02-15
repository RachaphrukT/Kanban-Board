import { db } from '@/lib/db';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');

  try {
    const [rows] = await db.execute(`
      SELECT 
        b.*, 
        (
          SELECT JSON_ARRAYAGG(
            JSON_OBJECT('content', t.content, 'done', t.done)
          )
          FROM (
            SELECT tasks.content, tasks.done 
            FROM tasks
            JOIN \`columns\` ON tasks.column_id = \`columns\`.id
            WHERE \`columns\`.board_id = b.id
            ORDER BY tasks.position ASC 
            LIMIT 3
          ) as t
        ) as task_list
      FROM boards b
      WHERE b.owner_id = ?
    `, [userId]);

    return Response.json(rows);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  
}
export async function PUT(req) {
  try {
    const { id, done } = await req.json();
    
    const status = done ? 1 : 0;

    await db.execute(
      'UPDATE tasks SET done = ? WHERE id = ?',
      [status, id]
    );

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}