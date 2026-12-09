import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Users, GraduationCap, Building, Database, RefreshCw, CheckCircle, XCircle, Search } from 'lucide-react';
import PageHero from '../../components/PageHero';
import Pagination from '../../components/Pagination';

const StatCard = ({ icon, label, value, sub, subColor, iconBg, iconColor }) => (
  <div className="card card-hover" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{ width: 44, height: 44, borderRadius: 12, background: iconBg, color: iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <span style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 3 }}>{label}</span>
      <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--ink)', lineHeight: 1 }}>{value}</div>
      <span style={{ fontSize: 11.5, color: subColor || 'var(--text-muted)', marginTop: 3, display: 'block', fontWeight: 600 }}>{sub}</span>
    </div>
  </div>
);

const rolePills = {
  ADMIN:    { cls: 'badge-blue',    label: 'ADMIN' },
  LANDLORD: { cls: 'badge-gold',   label: 'LANDLORD' },
  STUDENT:  { cls: 'badge-green', label: 'STUDENT' },
};

export default function AdminDashboard() {
  const { user }  = useAuth();
  const [metrics, setMetrics]         = useState({ totalUsers:0, totalStudents:0, totalLandlords:0 });
  const [usersList, setUsersList]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [actionMsg, setActionMsg]     = useState('');
  const [searchTerm, setSearchTerm]   = useState('');
  const [page, setPage]               = useState(0);
  const [totalPages, setTotalPages]   = useState(0);
  const [loadError, setLoadError]     = useState('');
  const [busyId, setBusyId]           = useState(null);

  async function loadMetrics() {
    try {
      const response = await api.get('/admin/dashboard');
      setMetrics(response.data);
    } catch (e) {
      setLoadError(e.message);
    }
  }

  async function loadUsers(keyword, pageNumber) {
    setLoading(true);
    setLoadError('');
    try {
      const params = new URLSearchParams();
      if (keyword.trim() !== '') {
        params.append('keyword', keyword.trim());
      }
      params.append('page', pageNumber);
      const response = await api.get('/admin/users?' + params.toString());
      setUsersList(response.data.content);
      setPage(response.data.page);
      setTotalPages(response.data.totalPages);
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function load() {
    setActionMsg('');
    loadMetrics();
    loadUsers(searchTerm, page);
  }

  useEffect(() => {
    loadMetrics();
  }, []);

  useEffect(() => {
    loadUsers(searchTerm, 0);
  }, [searchTerm]);

  function handlePageChange(newPage) {
    loadUsers(searchTerm, newPage);
  }

  const toggle = async (id, active) => {
    if (busyId !== null) {
      return;
    }
    setBusyId(id);
    try {
      const r = await api.patch(`/admin/users/${id}/toggle-status`);
      if (r?.success) {
        setActionMsg(`User #${id} has been ${active ? 'deactivated' : 'reactivated'} successfully.`);
        load();
      }
    } catch(e){ setLoadError(e.message || 'Failed to update user status.'); }
    finally { setBusyId(null); }
  };

  const filtered = usersList;

  return (
    <>
      <PageHero title="Housing administration" subtitle="Manage student, landlord and admin accounts.">
        <button onClick={load} className="btn-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 13.5 }}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/> Refresh Records
        </button>
      </PageHero>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px 48px' }}>
        {loadError && (
          <div style={{ marginBottom: 20, padding: '12px 18px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 13.5 }}>
            {loadError}
          </div>
        )}

        {actionMsg && (
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderRadius: 10, background: 'var(--success-soft)', border: '1px solid #cfe3c4', color: 'var(--success)', fontSize: 13.5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckCircle size={16}/>{actionMsg}</div>
            <button onClick={() => setActionMsg('')} style={{ background: 'none', border: 'none', color: 'var(--success)', cursor: 'pointer', fontWeight: 800 }}>✕</button>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, marginBottom: 26 }}>
          <StatCard
            icon={<Users size={22}/>}
            iconBg="var(--info-soft)"
            iconColor="var(--info)"
            label="Total User Accounts"
            value={metrics.totalUsers}
            sub="Database persistent"
          />
          <StatCard
            icon={<GraduationCap size={22}/>}
            iconBg="var(--maroon-soft)"
            iconColor="var(--maroon)"
            label="Student Accounts"
            value={metrics.totalStudents}
            sub="Role: STUDENT"
            subColor="var(--maroon)"
          />
          <StatCard
            icon={<Building size={22}/>}
            iconBg="var(--gold-soft)"
            iconColor="var(--gold-dark)"
            label="Landlord Accounts"
            value={metrics.totalLandlords}
            sub="Role: LANDLORD"
            subColor="var(--gold-dark)"
          />
          <StatCard
            icon={<Database size={22}/>}
            iconBg="var(--maroon-soft)"
            iconColor="var(--maroon)"
            label="Database Link"
            value="MariaDB 10.4"
            sub="localhost:3306"
            subColor="var(--maroon)"
          />
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
        
          <div style={{ padding: '20px 26px', borderBottom: '1px solid var(--line)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)', marginBottom: 2 }}>User Accounts Governance</h2>
              <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>Live persistent directory of all registered accounts stored in MariaDB</p>
            </div>
            <div style={{ position: 'relative', width: 280 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }}/>
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="text-input text-input-icon"
                style={{ fontSize: 13, padding: '9px 12px 9px 36px' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: 'var(--page)', borderBottom: '1px solid var(--line)' }}>
                <tr>
                  {['ID', 'User Details', 'Contact', 'Role', 'Profile Info', 'Status', 'Action'].map((h, i) => (
                    <th key={h} style={{ padding: '12px 20px', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', textAlign: i === 6 ? 'right' : 'left' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? filtered.map((u, idx) => {
                  const p = rolePills[u.role] || rolePills.STUDENT;
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--line)', background: idx % 2 === 0 ? 'transparent' : 'transparent' }}>
                      <td style={{ padding: '14px 20px', fontFamily: 'JetBrains Mono, monospace', fontSize: 12, fontWeight: 700, color: 'var(--text-faint)' }}>#{u.id}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--ink)', fontSize: 13.5, marginBottom: 2 }}>{u.firstName} {u.lastName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-faint)' }}>{u.email}</div>
                      </td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontSize: 12.5 }}>{u.phoneNumber || '—'}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span className={`badge ${p.cls}`}>{p.label}</span>
                      </td>
                      <td style={{ padding: '14px 20px', color: 'var(--text-faint)', fontSize: 12.5, maxWidth: 200 }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{u.additionalInfo || '—'}</span>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        {u.active
                          ? <span className="badge badge-green"><CheckCircle size={11}/> Active</span>
                          : <span className="badge badge-red"><XCircle size={11}/> Disabled</span>}
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        {u.role !== 'ADMIN' ? (
                          <button
                            onClick={() => toggle(u.id, u.active)}
                            disabled={busyId === u.id}
                            style={{
                              padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s ease',
                              ...(u.active
                                ? { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #f3c4bf' }
                                : { background: 'var(--maroon-soft)', color: 'var(--maroon)', border: '1px solid #e3c3c8' })
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity='0.75'}
                            onMouseLeave={e => e.currentTarget.style.opacity='1'}
                          >
                            {u.active ? 'Deactivate' : 'Reactivate'}
                          </button>
                        ) : (
                          <span style={{ fontSize: 11.5, color: 'var(--text-faint)', fontStyle: 'italic' }}>Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-faint)', fontSize: 13 }}>
                      {loading ? 'Loading user directory from MariaDB...' : 'No accounts matching search criteria.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ paddingBottom: 18 }}>
            <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
          </div>
        </div>

      </div>
    </>
  );
}
