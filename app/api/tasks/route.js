import { db } from '@/lib/db';


export async function POST(req) {
  try {
    const { column_id, content, position } = await req.json(); 

    if (!column_id || !content) {
      return Response.json({ error: "Missing data" }, { status: 400 });
    }

    const taskPosition = position || 0;

    const [result] = await db.execute(
      'INSERT INTO tasks (column_id, content, done, position) VALUES (?, ?, ?, ?)',
      [column_id, content, false, taskPosition] 
    );

    return Response.json({ id: result.insertId, message: "Task created" }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ error: "Missing task ID" }, { status: 400 });
    }

    await db.execute('DELETE FROM tasks WHERE id = ?', [id]);
    
    return Response.json({ message: "Task deleted successfully" });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
export async function PUT(req) {
  try {
    const { id, content } = await req.json();

    if (!id || !content) {
      return Response.json({ error: "Missing data (id or content)" }, { status: 400 });
    }

    await db.execute(
      'UPDATE tasks SET content = ? WHERE id = ?',
      [content, id]
    );

    return Response.json({ message: "Task updated successfully" });
  } catch (error) {
    console.error("Database Update Error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}