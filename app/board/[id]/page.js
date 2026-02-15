"use client";
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

export default function BoardDetail({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const boardId = params.id;
  const [tasks, setTasks] = useState([]);
  const [boardName, setBoardName] = useState("Loading...");
  const [newTaskContent, setNewTaskContent] = useState("");
  const [firstColId, setFirstColId] = useState(null);
  const [userId, setUserId] = useState(null);
  const [canEdit, setCanEdit] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedId = localStorage.getItem('userId');
    setUserId(storedId);
    if (boardId) fetchBoardContent(storedId);
  }, [boardId]);

  const fetchBoardContent = async (uid) => {
    try {
      const res = await fetch(`/api/boards/detail?id=${boardId}&userId=${uid}`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();

      setBoardName(data.name);

      const isOwner = String(data.owner_id) === String(uid);
      const hasEditPerm = data.can_edit === 1;
      setCanEdit(isOwner || hasEditPerm);

      if (data.columns && data.columns.length > 0) {
        setFirstColId(data.columns[0].id);
        const allTasks = data.columns.flatMap(col =>
          col.tasks.map(t => ({ ...t, colId: col.id }))
        );
        setTasks(allTasks);
      }
    } catch (err) { console.error(err); }
  };

  const onDragStart = (e, taskId) => {
    if (!canEdit) return e.preventDefault();
    e.dataTransfer.setData("taskId", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e) => {
    e.preventDefault(); 
    if (canEdit) e.dataTransfer.dropEffect = "move";
  };

  const onDrop = async (e, targetPosition) => {
    e.preventDefault();
    if (!canEdit) return;
    const taskId = e.dataTransfer.getData("taskId");
    if (!taskId || !firstColId) return;

    try {
      const res = await fetch('/api/tasks/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          taskId: parseInt(taskId), 
          toColId: firstColId,
          newPosition: targetPosition,
          requesterId: userId 
        })
      });
      if (res.ok) fetchBoardContent(userId);
    } catch (err) { console.error("Move failed:", err); }
  };

  const handleAddTask = async () => {
    if (!canEdit) return alert("คุณไม่มีสิทธิ์แก้ไข");
    if (!newTaskContent || !firstColId) return;
    const maxPosition = tasks.length > 0 ? Math.max(...tasks.map(t => t.position)) : -1;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column_id: firstColId, content: newTaskContent, position: maxPosition + 1, requesterId: userId })
    });
    if (res.ok) { setNewTaskContent(""); fetchBoardContent(userId); }
  };

  const toggleTask = async (taskId, currentStatus) => {
    if (!canEdit) return alert("คุณไม่มีสิทธิ์แก้ไข");
    const res = await fetch('/api/tasks/status', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId, done: currentStatus == 1 ? false : true, requesterId: userId })
    });
    if (res.ok) fetchBoardContent(userId);
  };

  const deleteTask = async (id) => {
    if (!canEdit) return alert("คุณไม่มีสิทธิ์แก้ไข");
    if (!confirm("ลบงานนี้ใช่หรือไม่?")) return;
    await fetch(`/api/tasks?id=${id}&requesterId=${userId}`, { method: 'DELETE' });
    fetchBoardContent(userId);
  };

  const handleRenameContent = async (e, id, oldContent) => {
    e.stopPropagation();
    if (!canEdit) return alert("คุณไม่มีสิทธิ์แก้ไข");
    const newContent = prompt("เปลี่ยนชื่อ Task เป็น:", oldContent);
    if (!newContent || newContent === oldContent) return;
    const res = await fetch('/api/tasks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, content: newContent, requesterId: userId })
    });
    if (res.ok) fetchBoardContent(userId);
  };

  return (
    <div className="board-container">
      <button className='btn-backdash' onClick={() => router.push('/dashboard')}>Back</button>
      <h1 className="board-title">Tasks List {!canEdit && "(Read Only)"}</h1>

      <div className="input-group">
        <input
          className="task-input"
          value={newTaskContent}
          onChange={(e) => setNewTaskContent(e.target.value)}
          placeholder={canEdit ? "Add new task" : "คุณไม่มีสิทธิ์เพิ่มงาน..."}
          disabled={!canEdit}
          onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
        />
        <button className="add-button" onClick={handleAddTask} disabled={!canEdit}>Add</button>
      </div>

      <div className="task-list" onDragOver={onDragOver} onDrop={(e) => onDrop(e, tasks.length)}>
        {([...tasks])
          .sort((a, b) => (a.position || 0) - (b.position || 0))
          .map((task) => {
            const isDone = task.done === 1 || task.done === true;
            return (
              <div
                key={task.id}
                className="task-item"
                draggable={canEdit}
                onDragStart={(e) => onDragStart(e, task.id)}
                onDragOver={onDragOver}
                onDrop={(e) => { e.stopPropagation(); onDrop(e, task.position); }}
              >
                <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggleTask(task.id, task.done)}
                      disabled={!canEdit}
                    />
                    <span className={`task-text ${isDone ? 'done' : ''}`}>{task.content}</span>
                  </div>
                  {canEdit && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button className='btn-edit' onClick={(e) => handleRenameContent(e, task.id, task.content)}>Edit</button>
                      <button className="delete-button" onClick={() => deleteTask(task.id)}>Delete</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
