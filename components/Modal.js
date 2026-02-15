export default function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center'
    }}>
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', minWidth: '300px' }}>
        <h3>{title}</h3>
        {children}
        <button onClick={onClose} style={{ marginTop: '10px' }}>Close</button>
      </div>

      {showInviteModal && (
    <div className="modal-overlay" style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
        <div className="modal-content" style={{ backgroundColor: '#222', padding: '20px', borderRadius: '10px', textAlign: 'center', width: '300px' }}>
            <h3 style={{ color: '#fff' }}>เชิญเพื่อนเข้าร่วมบอร์ด</h3>
            <input 
                type="text" 
                placeholder="พิมพ์ชื่อ User..." 
                value={inviteTargetName}
                onChange={(e) => setInviteTargetName(e.target.value)}
                style={{ padding: '10px', width: '100%', marginBottom: '15px', borderRadius: '5px', border: 'none' }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleInviteMember} style={{ flex: 1, padding: '10px', backgroundColor: '#159fee', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>ตกลง</button>
                <button onClick={() => setShowInviteModal(false)} style={{ flex: 1, padding: '10px', backgroundColor: '#444', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>ยกเลิก</button>
            </div>
        </div>
    </div>
)}

    </div>
  );
}
