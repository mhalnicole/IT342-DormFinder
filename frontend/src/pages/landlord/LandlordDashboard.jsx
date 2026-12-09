import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import PageHero from '../../components/PageHero';
import {
  Building, PlusCircle, CheckCircle2, AlertTriangle, BedDouble, Calendar,
  User, Phone, MapPin, Edit3, Save, X, KeyRound, Lock, AlertCircle
} from 'lucide-react';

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

export default function LandlordDashboard() {
  const { user } = useAuth();
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats]         = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNumber: user?.phoneNumber || '',
    businessPermitNo: user?.profile?.businessPermitNo || '',
    officeAddress: user?.profile?.officeAddress || '',
  });
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const dashboardRes = await api.get('/landlord/dashboard');
        setStats(dashboardRes.data);
        const profileRes = await api.get('/users/profile');
        if (profileRes && profileRes.success && profileRes.data) {
          const d = profileRes.data;
          setProfileForm({
            firstName: d.firstName || '',
            lastName: d.lastName || '',
            phoneNumber: d.phoneNumber || '',
            businessPermitNo: d.profileDetails?.businessPermitNo || '',
            officeAddress: d.profileDetails?.officeAddress || '',
          });
        }
      } catch (err) {
        console.error('Failed loading landlord data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  let propertyCount = 0;
  let roomCount = 0;
  let pendingCount = 0;
  if (stats) {
    propertyCount = stats.totalProperties;
    roomCount = stats.totalRooms;
    pendingCount = stats.pendingViewingAppointments;
  }

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!profileForm.firstName.trim() || !profileForm.lastName.trim() || !profileForm.phoneNumber.trim()) {
      setProfileError('First name, last name, and phone number are required.');
      return;
    }

    setSavingProfile(true);
    try {
      const payload = {
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        phoneNumber: profileForm.phoneNumber.trim(),
        businessPermitNo: profileForm.businessPermitNo.trim(),
        officeAddress: profileForm.officeAddress.trim(),
      };
      const res = await api.put('/users/profile', payload);
      if (res && res.success) {
        setProfileSuccess('Landlord profile and credentials updated successfully!');
        setIsEditing(false);
      } else {
        throw new Error((res && res.message) || 'Failed to update credentials.');
      }
    } catch (err) {
      setProfileError(err.message || 'Error saving landlord details.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation password do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/users/change-password', passwordForm);
      if (res && res.success) {
        setPasswordSuccess('Password successfully changed! Your previous password has been revoked.');
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        throw new Error((res && res.message) || 'Failed to update password.');
      }
    } catch (err) {
      setPasswordError(err.message || 'Error changing password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const verified = user?.profile?.verificationStatus === 'VERIFIED';
  const tabs = [
    { key: 'overview', icon: <Building size={15}/>, label: 'Overview' },
    { key: 'profile',  icon: <User     size={15}/>, label: 'Profile & Security' },
  ];

  function tabStyle(key) {
    const style = {
      display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px', borderRadius: 999,
      fontSize: 13, fontWeight: 700, cursor: 'pointer', border: '1px solid var(--line-strong)',
      background: 'var(--white)', color: 'var(--ink-soft)',
    };
    if (activeTab === key) {
      style.background = 'var(--maroon)';
      style.color = 'var(--white)';
      style.border = '1px solid var(--maroon)';
    }
    return style;
  }

  let statusText = 'Pending review';
  if (verified) {
    statusText = 'Verified landlord';
  }

  return (
    <>
      <PageHero
        title={'Welcome back, ' + (profileForm.firstName || user?.firstName)}
        subtitle={'You have ' + pendingCount + ' viewing request(s) waiting for your reply.'}
      >
        <div style={{ background: 'var(--maroon-dark)', border: '1px solid rgba(245, 217, 140, 0.3)', borderRadius: 14, padding: '12px 18px', textAlign: 'right' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, color: 'var(--gold-light)', fontWeight: 700, fontSize: 14 }}>
            {verified && <CheckCircle2 size={16}/>}
            {!verified && <AlertTriangle size={16}/>}
            {statusText}
          </span>
          <div className="font-mono" style={{ fontSize: 12, color: 'var(--maroon-soft)', marginTop: 4 }}>
            {profileForm.businessPermitNo || 'No permit number yet'}
          </div>
        </div>
      </PageHero>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px 48px' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} style={tabStyle(t.key)}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
              <StatCard
                icon={<Building size={22}/>}
                iconBg="var(--gold-soft)"
                iconColor="var(--gold-dark)"
                label="Listed Properties"
                value={String(propertyCount)}
                sub="Registered buildings"
              />
              <StatCard
                icon={<BedDouble size={22}/>}
                iconBg="var(--info-soft)"
                iconColor="var(--info)"
                label="Room Listings"
                value={String(roomCount)}
                sub="Across all properties"
              />
              <StatCard
                icon={<Calendar size={22}/>}
                iconBg="var(--maroon-soft)"
                iconColor="var(--maroon)"
                label="Viewing Requests"
                value={String(pendingCount)}
                sub="Waiting for your reply"
                subColor="var(--maroon)"
              />
            </div>

            <div className="card" style={{ padding: '28px 28px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                    Property &amp; Room Inventory
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    You have {propertyCount} property(ies) with {roomCount} room listing(s).
                  </p>
                </div>
                <Link to="/landlord/listings" className="btn-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 13.5, textDecoration: 'none' }}>
                  <PlusCircle size={16}/> Manage Listings
                </Link>
              </div>
            </div>

            <div className="card" style={{ padding: '28px 28px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>
                    Student Viewing Requests
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {pendingCount} request(s) waiting for you to confirm or decline.
                  </p>
                </div>
                <Link to="/landlord/appointments" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontSize: 13.5, textDecoration: 'none' }}>
                  <Calendar size={16}/> View Requests
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 24 }}>
            <div className="card" style={{ padding: '32px 30px', background: 'var(--white)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--gold-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-dark)' }}>
                    <User size={22} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Landlord Credentials</h2>
                    <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>Office location and permit details</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setIsEditing(!isEditing); setProfileSuccess(''); setProfileError(''); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8,
                    background: isEditing ? 'var(--line)' : 'var(--gold-soft)',
                    color: isEditing ? 'var(--text-muted)' : 'var(--gold-dark)',
                    border: isEditing ? '1px solid var(--line-strong)' : '1px solid #ecd59a',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  {isEditing ? <><X size={14}/> Cancel</> : <><Edit3 size={14}/> Edit Info</>}
                </button>
              </div>

              {profileSuccess && (
                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'var(--maroon-soft)', border: '1px solid #e3c3c8', color: 'var(--maroon)', fontSize: 12.5 }}>
                  <CheckCircle2 size={15} /> <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 12.5 }}>
                  <AlertCircle size={15} /> <span>{profileError}</span>
                </div>
              )}

              {isEditing ? (
                <form onSubmit={handleProfileSave}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>First Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.firstName}
                        onChange={e => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="text-input"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Last Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.lastName}
                        onChange={e => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="text-input"
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Mobile Contact</label>
                    <input
                      type="text"
                      required
                      value={profileForm.phoneNumber}
                      onChange={e => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                      className="text-input"
                    />
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Business Permit Number</label>
                    <input
                      type="text"
                      value={profileForm.businessPermitNo}
                      onChange={e => setProfileForm({ ...profileForm, businessPermitNo: e.target.value })}
                      className="text-input font-mono"
                    />
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Office / Management Address</label>
                    <input
                      type="text"
                      value={profileForm.officeAddress}
                      onChange={e => setProfileForm({ ...profileForm, officeAddress: e.target.value })}
                      className="text-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-gold"
                    style={{ width: '100%', padding: '10px 16px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <Save size={15} />
                    <span>{savingProfile ? 'Saving...' : 'Save Credential Updates'}</span>
                  </button>
                </form>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    { l: 'Landlord Name',        v: `${profileForm.firstName} ${profileForm.lastName}` },
                    { l: 'Email Address',        v: user?.email },
                    { l: 'Business Permit No.', v: profileForm.businessPermitNo || 'No permit number yet', mono: true, vc: 'var(--gold-dark)' },
                    { l: 'Mobile Contact',       v: profileForm.phoneNumber || '+63 939 777 8888' },
                    { l: 'Office Address',       v: profileForm.officeAddress || '142 N. Bacalso Ave, Sambag 1, Cebu City' },
                  ].map((r, i, arr) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--surface-soft)' : 'none' }}>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)' }}>{r.l}</span>
                      <span className={r.mono ? 'font-mono' : ''} style={{ fontSize: 13, fontWeight: 700, color: r.vc || 'var(--ink)' }}>{r.v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: '32px 30px', background: 'var(--white)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid var(--line)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--gold-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-dark)' }}>
                  <KeyRound size={22} />
                </div>
                <div>
                  <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Change Password</h2>
                  <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>Update account access password</p>
                </div>
              </div>

              {passwordSuccess && (
                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'var(--maroon-soft)', border: '1px solid #e3c3c8', color: 'var(--maroon)', fontSize: 12.5 }}>
                  <CheckCircle2 size={15} /> <span>{passwordSuccess}</span>
                </div>
              )}

              {passwordError && (
                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 12.5 }}>
                  <AlertCircle size={15} /> <span>{passwordError}</span>
                </div>
              )}

              <form onSubmit={handlePasswordChange}>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                    <input
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className="text-input text-input-icon"
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Min. 8 characters"
                      className="text-input text-input-icon"
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
                    <input
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Repeat new password"
                      className="text-input text-input-icon"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn-gold"
                  style={{ width: '100%', padding: '10px 16px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                >
                  <KeyRound size={15} />
                  <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
