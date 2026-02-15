// components/KanbanColumn.js
export default function KanbanColumn({ column, tasks, onDragOver, onDrop, onDragStart, canEdit, onAddTask }) {
  const columnStyle = {
    background: '#f1f2f4',
    borderRadius: '12px',
    width: '300px',
    minHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
    padding: '12px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  };

  return (
    <div style={columnStyle} onDragOver={onDragOver} onDrop={(e) => onDrop(e, column.id)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#444' }}>{column.name}</h3>
        {canEdit && <span style={{ cursor: 'pointer' }}>...</span>}
      </div>

      <div style={{ flexGrow: 1 }}>
        {tasks.map((task) => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onDragStart={onDragStart} 
            columnId={column.id} 
            canEdit={canEdit} 
          />
        ))}
      </div>

      {canEdit && (
        <button 
          onClick={() => onAddTask(column.id)}
          style={{ 
            marginTop: '10px', padding: '8px', border: 'none', borderRadius: '8px',
            backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'left', color: '#5e6c84' 
          }}
        >
          + Add a card
        </button>
      )}
    </div>
  );
}
