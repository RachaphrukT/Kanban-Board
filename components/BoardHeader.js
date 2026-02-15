// components/BoardHeader.js
export default function BoardHeader({ boardName, onRename, onInvite, isOwner }) {
  return (
    <div style={{ 
      padding: '10px 20px', display: 'flex', alignItems: 'center', 
      gap: '20px', backgroundColor: 'rgba(0,0,0,0.05)', marginBottom: '20px' 
    }}>
      <h2 
        contentEditable={isOwner}
        onBlur={(e) => onRename(e.target.innerText)}
        style={{ margin: 0, fontSize: '20px', cursor: isOwner ? 'text' : 'default' }}
      >
        {boardName}
      </h2>
      
      <button 
        onClick={onInvite}
        style={{ 
          padding: '6px 12px', borderRadius: '4px', border: 'none', 
          backgroundColor: '#0070f3', color: '#fff', cursor: 'pointer' 
        }}
      >
        Invite Member
      </button>
    </div>
  );
}
