import { db } from '@/lib/db';

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const targetId = searchParams.get('targetId');

        const [rows] = await db.execute(`
            SELECT bm.board_id, b.name as board_name, u.username as owner_name 
            FROM board_members bm
            JOIN boards b ON bm.board_id = b.id
            JOIN users u ON b.owner_id = u.id
            WHERE bm.user_id = ? AND bm.status = 'pending'
        `, [targetId]);

        return Response.json(rows);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}


export async function POST(req) {
    try {
        const { boardId, username } = await req.json();
        const [users] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
        
        if (!users || users.length === 0) {
            return Response.json({ error: "ไม่พบชื่อผู้ใช้" }, { status: 404 });
        }

        const targetUserId = users[0].id;

        await db.execute(
            'INSERT INTO board_members (board_id, user_id, can_edit, status) VALUES (?, ?, 0, "pending") ON DUPLICATE KEY UPDATE status="pending"',
            [boardId, targetUserId]
        );

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const { userId, boardId, action } = await req.json();
        
        if (action === 'accepted') {
            await db.execute('UPDATE board_members SET status = "accepted" WHERE board_id = ? AND user_id = ?', [boardId, userId]);
        } else {
            await db.execute('DELETE FROM board_members WHERE board_id = ? AND user_id = ?', [boardId, userId]);
        }
        
        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
