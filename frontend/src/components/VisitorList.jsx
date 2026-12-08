import React, {useState, useEffect} from 'react';
import api from '../../../frontend/src/api';

export default function VisitorList({user}) {
  const [visitors, setVisitors] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  
  // NEW: Filter State ('all', 'checked_in', 'departed')
  const [filterStatus, setFilterStatus] = useState('all');

  // --- CONFIGURATION ---
  const roleConfig = {
    admin: {
      title: "Master Command Center",
      subtitle: "Full System Access & Reporting",
      color1: "#667eea", color2: "#764ba2",
      showDelete: true, showExport: true, showCheckout: true, showPass: true,
      formTitle: "Register Any Visitor"
    },
    security: {
      title: "Security Gate Console",
      subtitle: "Active Entry/Exit Management",
      color1: "#11998e", color2: "#38ef7d",
      showDelete: false, showExport: false, showCheckout: true, showPass: true,
      formTitle: "Quick Check-In"
    },
    resident: {
      title: "My Guest List",
      subtitle: "Pre-register your expected visitors",
      color1: "#ff9966", color2: "#ff5e62",
      showDelete: false, showExport: false, showCheckout: false, showPass: true,
      formTitle: "Pre-register a Guest"
    }
  };

  const theme = roleConfig[user.role] || roleConfig.resident;

  // --- LOGIC ---
  const fetch = async () => {
    try {
      const res = await api.get('/api/visitors/');
      setVisitors(res.data);
    } catch (error) { console.error("Failed to fetch"); }
  };

  useEffect(()=>{ fetch(); }, []);

  const createVisitor = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/visitors/', {
        name, phone, purpose, host_resident_id: user.id, check_in: new Date().toISOString()
      });
      setName(''); setPhone(''); setPurpose('');
      fetch();
    } catch (error) { alert("Error adding visitor"); } 
    finally { setLoading(false); }
  };

  const handleCheckOut = async (id) => {
    try { await api.put(`/api/visitors/${id}/checkout`); fetch(); } 
    catch (error) { alert("Error checking out"); }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Delete record?")) return;
    try { await api.delete(`/api/visitors/${id}`); fetch(); } 
    catch (error) { alert("Error deleting"); }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/api/visitors/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url; link.setAttribute('download', 'report.csv');
      document.body.appendChild(link); link.click(); link.remove();
    } catch (error) { alert("Failed export"); }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // --- FILTER LOGIC ---
  const activeVisitors = visitors.filter(v => v.status === 'checked_in').length;
  const totalVisitors = visitors.length;

  const filteredVisitors = visitors
    // 1. Search Filter
    .filter(v => v.name.toLowerCase().includes(searchTerm.toLowerCase()))
    // 2. Status Filter (Tabs)
    .filter(v => {
      if (filterStatus === 'all') return true;
      return v.status === filterStatus;
    })
    .sort((a, b) => new Date(b.check_in) - new Date(a.check_in));

  return (
    <div style={styles.container}>
      <div style={{...styles.shapeOne, background: `linear-gradient(135deg, ${theme.color1}, ${theme.color2})`}}></div>
      <div style={{...styles.shapeTwo, background: `linear-gradient(135deg, ${theme.color2}, ${theme.color1})`}}></div>

      <div style={styles.dashboardCard}>
        
        {/* HEADER - NOW SHOWS USERNAME */}
        <div style={styles.headerRow}>
          <div>
            <h2 style={styles.title}>{theme.title}</h2>
            <div style={styles.userWelcome}>
              Welcome back, <span style={{fontWeight: 'bold', color: theme.color1}}>{user.username}</span>!
            </div>
            <span style={{...styles.roleBadge, backgroundColor: theme.color1}}>
              Role: {user.role.toUpperCase()}
            </span>
          </div>
          {theme.showExport && (
            <button onClick={handleExport} style={styles.exportButton}>📥 Export CSV</button>
          )}
        </div>

        {/* STATS */}
        <div style={styles.statsGrid}>
          <div style={{...styles.statCard, background: `linear-gradient(135deg, ${theme.color1} 0%, ${theme.color2} 100%)`}}>
            <div style={styles.statLabel}>Active Guests</div>
            <div style={styles.statValue}>{activeVisitors}</div>
          </div>
          {user.role !== 'resident' && (
             <div style={{...styles.statCard, background: 'linear-gradient(135deg, #6b7280 0%, #374151 100%)'}}>
               <div style={styles.statLabel}>Total Today</div>
               <div style={styles.statValue}>{totalVisitors}</div>
             </div>
          )}
        </div>

        {/* FORM */}
        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>{theme.formTitle}</h3>
          <form onSubmit={createVisitor} style={styles.formRow}>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder='Guest Name' required style={styles.input}/>
            <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder='Phone' style={styles.input}/>
            <input value={purpose} onChange={e=>setPurpose(e.target.value)} placeholder='Purpose' style={styles.input}/>
            <button type='submit' style={{...styles.primaryButton, background: theme.color1}} disabled={loading}>
              {loading ? '...' : '+ Add'}
            </button>
          </form>
        </div>

        {/* LIST SECTION */}
        <div style={styles.listSection}>
          
          <div style={{display: 'flex', gap: '15px', marginBottom: '15px', flexWrap: 'wrap'}}>
            <input 
              type="text" 
              placeholder="🔍 Search visitors..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              style={styles.searchInput}
            />
            
            {/* NEW: FILTER TABS */}
            <div style={styles.filterTabs}>
              <button 
                onClick={() => setFilterStatus('all')}
                style={filterStatus === 'all' ? {...styles.tab, ...styles.activeTab, backgroundColor: theme.color1} : styles.tab}
              >
                All
              </button>
              <button 
                onClick={() => setFilterStatus('checked_in')}
                style={filterStatus === 'checked_in' ? {...styles.tab, ...styles.activeTab, backgroundColor: '#10b981'} : styles.tab}
              >
                Active
              </button>
              <button 
                onClick={() => setFilterStatus('departed')}
                style={filterStatus === 'departed' ? {...styles.tab, ...styles.activeTab, backgroundColor: '#6b7280'} : styles.tab}
              >
                Left
              </button>
            </div>
          </div>

          <div style={styles.listContainer}>
            {filteredVisitors.map(v => (
              <div key={v.id} style={styles.listItem}>
                <div>
                  <div style={styles.visitorName}>{v.name}</div>
                  <div style={styles.visitorMeta}>
                    {v.purpose} • <span style={{color: theme.color1, fontWeight: 'bold'}}>{formatDate(v.check_in)}</span>
                  </div>
                  {/* NEW: SHOW WHO ADDED THE VISITOR */}
                  <div style={{fontSize: '12px', color: '#94a3b8', marginTop: '4px'}}>
                    Added by: <strong>{v.host_name}</strong>
                  </div>
                </div>

                <div style={styles.actions}>
                  <span style={{
                    ...styles.statusBadge,
                    background: v.status === 'checked_in' ? '#d1fae5' : '#f3f4f6',
                    color: v.status === 'checked_in' ? '#065f46' : '#6b7280',
                  }}>
                    {v.status === 'checked_in' ? 'ACTIVE' : 'LEFT'}
                  </span>

                  {theme.showPass && v.status === 'checked_in' && (
                    <button onClick={() => setSelectedVisitor(v)} style={styles.passButton}>🆔 Pass</button>
                  )}
                  {theme.showCheckout && v.status === 'checked_in' && (
                    <button onClick={() => handleCheckOut(v.id)} style={styles.checkoutButton}>Out</button>
                  )}
                  {theme.showDelete && (
                    <button onClick={() => handleDelete(v.id)} style={styles.deleteButton} title="Delete">🗑️</button>
                  )}
                </div>
              </div>
            ))}
            {filteredVisitors.length === 0 && <div style={styles.emptyState}>No visitors found for this filter.</div>}
          </div>
        </div>
      </div>

      {selectedVisitor && (
        <div style={styles.modalOverlay} onClick={() => setSelectedVisitor(null)}>
          <div style={styles.badgeCard} onClick={e => e.stopPropagation()}>
            <div style={{...styles.badgeHeader, background: theme.color1}}>VISITOR PASS</div>
            <div style={styles.badgeBody}>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=NexusCare-${selectedVisitor.id}`} alt="QR" style={styles.qrCode}/>
              <h2 style={styles.badgeName}>{selectedVisitor.name}</h2>
              <div style={styles.badgeMeta}>HOST: {selectedVisitor.host_name.toUpperCase()}</div>
              <div style={styles.badgeMeta}>VALID: {new Date().toLocaleDateString()}</div>
              <div style={styles.verifiedStamp}>VERIFIED</div>
            </div>
            <button style={styles.closeBadgeBtn} onClick={() => setSelectedVisitor(null)}>Close</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0% { transform: translate(0px, 0px); } 50% { transform: translate(10px, 20px); } 100% { transform: translate(0px, 0px); } }
        @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  );
}

// --- STYLES ---
const styles = {
  container: { minHeight: '100vh', display: 'flex', justifyContent: 'center', padding: '40px 20px', background: '#f8fafc', position: 'relative', overflow: 'hidden', fontFamily: "'Segoe UI', Roboto, sans-serif" },
  shapeOne: { position: 'absolute', top: '-10%', left: '-10%', width: '600px', height: '600px', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.6, animation: 'float 10s infinite ease-in-out' },
  shapeTwo: { position: 'absolute', bottom: '-10%', right: '-5%', width: '500px', height: '500px', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.5 },
  dashboardCard: { background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(15px)', borderRadius: '24px', boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)', padding: '40px', width: '100%', maxWidth: '1000px', zIndex: 10, border: '1px solid rgba(255, 255, 255, 0.4)' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  title: { margin: 0, color: '#1e293b', fontSize: '28px', fontWeight: '800' },
  userWelcome: { fontSize: '15px', color: '#64748b', margin: '4px 0' }, // New style
  roleBadge: { display: 'inline-block', marginTop: '4px', padding: '4px 8px', borderRadius: '4px', color: 'white', fontSize: '11px', fontWeight: 'bold' },
  exportButton: { background: 'white', color: '#334155', border: '1px solid #cbd5e1', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  statsGrid: { display: 'flex', gap: '20px', marginBottom: '40px', flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: '200px', padding: '24px', borderRadius: '16px', color: 'white', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' },
  statLabel: { fontSize: '14px', fontWeight: '600', opacity: 0.9, textTransform: 'uppercase' },
  statValue: { fontSize: '42px', fontWeight: '800', marginTop: '5px' },
  formSection: { background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '30px' },
  sectionTitle: { margin: '0 0 15px 0', fontSize: '16px', fontWeight: '700', color: '#475569' },
  formRow: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  input: { flex: 1, minWidth: '200px', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', background: '#f8fafc', outline: 'none' },
  primaryButton: { padding: '12px 24px', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', minWidth: '120px' },
  searchInput: { flex: 1, padding: '12px 20px', borderRadius: '12px', border: 'none', fontSize: '16px', background: 'white', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', outline: 'none', minWidth: '200px' },
  filterTabs: { display: 'flex', background: 'white', padding: '4px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }, // New Style
  tab: { padding: '8px 16px', border: 'none', background: 'transparent', borderRadius: '8px', cursor: 'pointer', color: '#64748b', fontWeight: '600' }, // New Style
  activeTab: { color: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }, // New Style
  listContainer: { display: 'flex', flexDirection: 'column', gap: '12px' },
  listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' },
  visitorName: { fontSize: '18px', fontWeight: '700', color: '#1e293b' },
  visitorMeta: { fontSize: '14px', color: '#64748b', marginTop: '4px' },
  actions: { display: 'flex', alignItems: 'center', gap: '12px' },
  statusBadge: { padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '800' },
  checkoutButton: { padding: '8px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' },
  passButton: { padding: '8px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' },
  deleteButton: { background: 'none', border: '1px solid #e2e8f0', padding: '8px', borderRadius: '6px', cursor: 'pointer', opacity: 0.6 },
  
  // MODAL STYLES
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
  badgeCard: { width: '300px', background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', animation: 'popIn 0.3s ease-out', position: 'relative' },
  badgeHeader: { padding: '15px', color: 'white', textAlign: 'center', fontWeight: '800', letterSpacing: '2px' },
  badgeBody: { padding: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', borderBottom: '1px dashed #e2e8f0' },
  qrCode: { marginBottom: '20px', mixBlendMode: 'multiply' },
  badgeName: { margin: '0 0 10px 0', fontSize: '22px', textAlign: 'center', color: '#1e293b' },
  badgeMeta: { fontSize: '12px', color: '#64748b', fontWeight: '600' },
  closeBadgeBtn: { width: '100%', padding: '15px', border: 'none', background: '#f8fafc', color: '#64748b', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', transition: 'background 0.2s' },
  verifiedStamp: { position: 'absolute', bottom: '80px', right: '20px', border: '3px solid #10b981', color: '#10b981', padding: '5px 10px', borderRadius: '8px', fontWeight: '900', transform: 'rotate(-15deg)', opacity: 0.6 },
  emptyState: { textAlign: 'center', padding: '40px', color: '#94a3b8', fontStyle: 'italic' }
};