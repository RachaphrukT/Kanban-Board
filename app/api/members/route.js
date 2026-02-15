import { db } from '@/lib/db';

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const ownerId = searchParams.get('ownerId');

        if (!ownerId) {
            return Response.json({ error: 'ไม่พบ Owner ID' }, { status: 400 });
        }

        const [rows] = await db.execute(`
            SELECT bm.*, u.username, b.name as board_name 
            FROM board_members bm
            JOIN users u ON bm.user_id = u.id
            JOIN boards b ON bm.board_id = b.id
            WHERE b.owner_id = ? AND bm.status = 'accepted'
            ORDER BY b.name ASC, u.username ASC
        `, [ownerId]);

        return Response.json(rows);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const { boardId, userId, canEdit, action, requesterId } = await req.json();

        const [boards] = await db.execute('SELECT owner_id FROM boards WHERE id = ?', [boardId]);
        const board = boards[0]; // ดึง Object แรกออกมา

        if (!board) {
            return Response.json({ error: 'ไม่พบข้อมูลบอร์ดนี้ในระบบ' }, { status: 404 });
        }

        const isOwner = String(board.owner_id) === String(requesterId);

        if (!isOwner) {
            return Response.json({ error: 'คุณไม่มีสิทธิการเข้าถึง (เฉพาะเจ้าของบอร์ดเท่านั้นที่จัดการสมาชิกได้)' }, { status: 403 });
        }

        if (action === 'kick') {

            await db.execute(
                'DELETE FROM board_members WHERE board_id = ? AND user_id = ?', 
                [boardId, userId]
            );
        } else {
           
            const updateValue = canEdit ? 1 : 0;
            
            await db.execute(
                'UPDATE board_members SET can_edit = ? WHERE board_id = ? AND user_id = ?', 
                [updateValue, boardId, userId]
            );
        }

        return Response.json({ success: true });

    } catch (error) {
        console.error('API Member Error:', error);
        return Response.json({ error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' }, { status: 500 });
    }
}
