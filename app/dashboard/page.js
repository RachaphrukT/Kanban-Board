"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
    const [boards, setBoards] = useState([]);
    const [userId, setUserId] = useState(null);
    const router = useRouter();

    // --- State สำหรับระบบ Invite ---
    const [invites, setInvites] = useState([]);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [targetBoardId, setTargetBoardId] = useState(null);
    const [searchUser, setSearchUser] = useState("");

    // --- State สำหรับระบบจัดการสมาชิก (Manage Members) ---
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [allMembers, setAllMembers] = useState([]);

    useEffect(() => {
        const storedId = localStorage.getItem('userId');
        if (!storedId) return router.push('/login');
        setUserId(storedId);
        fetchBoards(storedId);
        fetchInvites(storedId);
    }, []);

    const fetchBoards = async (uid) => {
        const res = await fetch(`/api/boards?userId=${uid}`);
        if (res.ok) {
            const data = await res.json();
            setBoards(data);
        }
    };

    const fetchInvites = async (uid) => {
        const res = await fetch(`/api/invite?targetId=${uid}`);
        if (res.ok) {
            const data = await res.json();
            setInvites(data);
        }
    };

    // --- ฟังก์ชันดึงรายชื่อสมาชิกที่ตอบรับแล้ว (เฉพาะบอร์ดที่เราเป็นเจ้าของ) ---
    const fetchMembers = async () => {
        const res = await fetch(`/api/members?ownerId=${userId}`);
        if (res.ok) {
            const data = await res.json();
            setAllMembers(data);
        }
    };

    const handleInviteMember = async () => {
        if (!searchUser) return;
        const res = await fetch('/api/invite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ boardId: targetBoardId, username: searchUser })
        });

        if (res.status === 404) {
            alert("ไม่พบชื่อผู้ใช้");
        } else if (res.ok) {
            alert("ส่งคำเชิญเรียบร้อยแล้ว! (เริ่มต้นสิทธิ์: ดูได้อย่างเดียว)");
            setShowInviteModal(false);
            setSearchUser("");
        }
    };

    const handleResponseInvite = async (boardId, action) => {
        await fetch('/api/invite', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, boardId, action })
        });
        fetchInvites(userId);
        fetchBoards(userId);
    };


    const handleMemberAction = async (boardId, targetUid, currentCanEdit, action) => {
        // กำหนดค่าใหม่ที่จะส่งไป
        const newCanEdit = action === 'kick' ? 0 : (currentCanEdit === 1 ? 0 : 1);

        const res = await fetch('/api/members', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                boardId: boardId,
                userId: targetUid,
                canEdit: newCanEdit,
                action: action,
                requesterId: userId // <--- ต้องส่ง userId จาก localStorage ไปด้วย
            })
        });

        if (res.ok) {
            fetchMembers();
        } else {
            const errorData = await res.json();
            alert(errorData.error);
        }
    };

    const handleCreateBoard = async () => {
        const name = prompt("ชื่อ Todo List ใหม่:");
        if (!name) return;
        await fetch('/api/boards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, owner_id: userId })
        });
        fetchBoards(userId);
    };

    const handleRenameBoard = async (e, board) => {
        e.stopPropagation();

        const isOwner = String(board.owner_id) === String(userId);
        const canEdit = board.can_edit === 1 || board.can_edit === true;


        if (!isOwner && !canEdit) {
            alert("คุณไม่มีสิทธิการเข้าถึง");
            return;
        }

        const newName = prompt("เปลี่ยนชื่อ Board เป็น:", board.name);
        if (!newName || newName === board.name) return;

        const res = await fetch('/api/boards', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: board.id,
                name: newName,
                requesterId: userId
            })
        });

        if (!res.ok) {
            const data = await res.json();
            alert(data.error);
        } else {
            fetchBoards(userId);
        }
    };

    const handleDeleteBoard = async (e, id) => {
        e.stopPropagation();
        if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบ Board นี้?")) return;


        const res = await fetch(`/api/boards?id=${id}&requesterId=${userId}`, { method: 'DELETE' });

        if (!res.ok) {
            const data = await res.json();
            alert(data.error);
        } else {
            fetchBoards(userId);
        }
    };


    return (
        <div className="dashboard-container">
            <div className="top-actions" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <button className='btn-logout' onClick={() => router.push('/login')}>Logout</button>
                <button className='btn-manage-members' onClick={() => { fetchMembers(); setShowMemberModal(true); }}>จัดการสมาชิก</button>
            </div>

            <h1 className="dashboard-title">Kanban Board</h1>


            {invites.length > 0 && (
                <div className="invite-notification-area">
                    {invites.map(inv => (
                        <div key={inv.board_id} className="invite-item">
                            <span>🔔 {inv.owner_name} เชิญคุณเข้าบอร์ด "{inv.board_name}"</span>
                            <div className="invite-btns">
                                <button className="btn-confirm" onClick={() => handleResponseInvite(inv.board_id, 'accepted')}>ตกลง</button>
                                <button className="btn-cancel" onClick={() => handleResponseInvite(inv.board_id, 'rejected')}>ปฏิเสธ</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="board-grid">
                {boards.map((board) => {
                    let allTasks = [];
                    let previewTasks = [];
                    if (board.task_list) {
                        try {
                            const jsonString = `[${board.task_list}]`;
                            allTasks = JSON.parse(jsonString);
                            previewTasks = allTasks.slice(0, 3);
                        } catch (e) { console.error(e); }
                    }
                    const remainingCount = allTasks.length - previewTasks.length;

                    return (
                        <div key={board.id} className="board-card" onClick={() => {    
                                const canEdit = (String(board.owner_id) === String(userId) || board.can_edit === 1) ? '1' : '0';
                                router.push(`/board/${board.id}?canEdit=${canEdit}`);
                            }}
                        >
                            <h2>{board.name}</h2>
                            <div className="task-preview-container">
                                {previewTasks.map((task, idx) => (
                                    <div key={idx} className="task-preview-item">
                                        <span style={{ color: task.done == 1 ? '#ffa4a4' : '#fff', textDecoration: task.done == 1 ? 'line-through' : 'none' }}>
                                            {task.content}
                                        </span>
                                    </div>
                                ))}
                                {remainingCount > 0 && <div className="remaining">และอีก {remainingCount} รายการ...</div>}
                            </div>

                            <div className="card-actions">

                                <button className="btn-edit" onClick={(e) => handleRenameBoard(e, board)}>แก้ไข</button>

                                {String(board.owner_id) === String(userId) && (
                                    <>
                                        <button className="btn-invite" onClick={(e) => {
                                            e.stopPropagation();
                                            setTargetBoardId(board.id);
                                            setShowInviteModal(true);
                                        }}>Invite</button>
                                        <button className="btn-delete" onClick={(e) => handleDeleteBoard(e, board.id)}>ลบ</button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}

                <button className="btn-add-board" onClick={handleCreateBoard}>
                    <span>+ เพิ่ม Board ใหม่</span>
                </button>
            </div>

            {showInviteModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>เชิญสมาชิก (เริ่มต้น: อ่านอย่างเดียว)</h3>
                        <input type="text" placeholder="ชื่อผู้ใช้..." value={searchUser} onChange={(e) => setSearchUser(e.target.value)} />
                        <div className="modal-actions">
                            <button className="btn-confirm" onClick={handleInviteMember}>ส่งคำเชิญ</button>
                            <button className="btn-cancel" onClick={() => setShowInviteModal(false)}>ปิด</button>
                        </div>
                    </div>
                </div>
            )}

            {showMemberModal && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ width: '450px' }}>
                        <h3> จัดการสมาชิกใน Board ของคุณ</h3>
                        <div className="member-list-container" style={{ maxHeight: '400px', overflowY: 'auto', marginTop: '15px' }}>
                            {allMembers.length > 0 ? allMembers.map((m) => (
                                <div key={`${m.board_id}-${m.user_id}`} className="member-item">
                                    <div style={{ textAlign: 'left' }}>
                                        <div className="member-name">{m.username}</div>
                                        <div className="board-tag">บอร์ด: {m.board_name}</div>

                                        <div style={{ marginTop: '5px' }}>
                                            {m.can_edit === 1
                                                ? <span className="badge badge-editor">แก้ไขได้</span>
                                                : <span className="badge badge-viewer">ดูเท่านั้น</span>
                                            }
                                        </div>
                                    </div>
                                    <div className="action-group">
                                        <button
                                            className={`btn-action ${m.can_edit === 1 ? 'btn-to-viewer' : 'btn-to-editor'}`}
                                            onClick={() => handleMemberAction(m.board_id, m.user_id, m.can_edit, 'toggle')}
                                        >
                                            {m.can_edit === 1 ? 'เปลี่ยนเป็น: ดูเท่านั้น' : 'เปลี่ยนเป็น: แก้ไขได้'}
                                        </button>
                                        <button
                                            className="btn-action btn-kick"
                                            onClick={() => handleMemberAction(m.board_id, m.user_id, 0, 'kick')}
                                        >
                                            เตะออก
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div style={{ padding: '40px', color: '#888', textAlign: 'center' }}>
                                    ยังไม่มีสมาชิกที่ตอบรับคำเชิญ
                                </div>
                            )}
                        </div>
                        <button className="btn-cancel" style={{ marginTop: '20px', width: '100%' }} onClick={() => setShowMemberModal(false)}>
                            ปิดหน้าต่าง
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
