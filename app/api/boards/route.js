import { db } from '@/lib/db';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    const query = `
      SELECT b.*, bm.can_edit,
      (SELECT GROUP_CONCAT(
                JSON_OBJECT('content', t.content, 'done', t.done)
                ORDER BY t.position ASC
              )
       FROM tasks t JOIN columns c ON t.column_id = c.id
       WHERE c.board_id = b.id) as task_list
      FROM boards b
      LEFT JOIN board_members bm ON b.id = bm.board_id AND bm.user_id = ?
      WHERE b.owner_id = ? OR (bm.user_id = ? AND bm.status = 'accepted')
      GROUP BY b.id
    `;

    const [rows] = await db.execute(query, [userId, userId, userId]);
    return Response.json(rows);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}


export async function POST(req) {
  try {
    const { name, owner_id } = await req.json();
    const [boardResult] = await db.execute(
      'INSERT INTO boards (name, owner_id) VALUES (?, ?)',
      [name, owner_id]
    );
    const newBoardId = boardResult.insertId;


    await db.execute(
      'INSERT INTO columns (board_id, name, position) VALUES (?, ?, ?)',
      [newBoardId, 'Main List', 1]
    );

    return Response.json({ id: newBoardId }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
    try {
        const { id, name, requesterId } = await req.json();

        
        const [rows] = await db.execute(`
            SELECT b.id 
            FROM boards b
            LEFT JOIN board_members bm ON b.id = bm.board_id AND bm.user_id = ?
            WHERE b.id = ? 
            AND (b.owner_id = ? OR (bm.user_id = ? AND bm.can_edit = 1 AND bm.status = 'accepted'))
        `, [requesterId, id, requesterId, requesterId]);

        if (rows.length === 0) {
            return Response.json({ error: 'คุณไม่มีสิทธิการเข้าถึง' }, { status: 403 });
        }
        
        await db.execute('UPDATE boards SET name = ? WHERE id = ?', [name, id]);
        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
        
    }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const requesterId = searchParams.get('requesterId'); 

    if (!id) return Response.json({ error: "Missing ID" }, { status: 400 });

    const [boards] = await db.execute('SELECT owner_id FROM boards WHERE id = ?', [id]);
    if (boards.length === 0 || String(boards[0].owner_id) !== String(requesterId)) {
        return Response.json({ error: "คุณไม่มีสิทธิ์ลบบอร์ดนี้" }, { status: 403 });
    }

    await db.execute('DELETE FROM board_members WHERE board_id = ?', [id]); 
    await db.execute('DELETE FROM tasks WHERE column_id IN (SELECT id FROM columns WHERE board_id = ?)', [id]);
    await db.execute('DELETE FROM columns WHERE board_id = ?', [id]);
    await db.execute('DELETE FROM boards WHERE id = ?', [id]);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
