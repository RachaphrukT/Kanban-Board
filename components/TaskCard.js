// components/TaskCard.js
export default function TaskCard({ task, onDragStart, columnId, canEdit }) {
  const cardStyle = {
    background: '#fff',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
    cursor: canEdit ? 'grab' : 'default',
    fontSize: '14px',
    color: '#172b4d',
    border: '1px solid #ddd'
  };

  return (
    <div
      draggable={canEdit}
      onDragStart={(e) => onDragStart(e, task.id, columnId)}
      style={cardStyle}
    >
      {task.content}
    </div>
  );
}
