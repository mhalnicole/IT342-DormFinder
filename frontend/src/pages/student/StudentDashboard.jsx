import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import PageHero from '../../components/PageHero';
import { studentGenderLabel } from '../../utils/labels';
import {
  Calendar, Search, Clock, ShieldCheck,
  User, Compass, Edit3, Save, X, KeyRound, Lock, CheckCircle2, AlertCircle, Phone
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

function findNextViewing(appointments) {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = now.getFullYear() + '-' + month + '-' + day;
  let next = null;
  for (const appointment of appointments) {
    if (appointment.status !== 'CONFIRMED') continue;
    if (appointment.preferredDate < today) continue;
    if (next === null || appointment.preferredDate < next.preferredDate) {
      next = appointment;
    }
  }
  return next;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading]         = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab]     = useState('overview');
  const [stats, setStats]             = useState(null);
  const [nextViewing, setNextViewing] = useState(null);
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNumber: user?.phoneNumber || '',
    course: user?.profile?.course || '',
    yearLevel: user?.profile?.yearLevel || 1,
    gender: user?.profile?.gender || '',
    emergencyContact: user?.profile?.emergencyContact || '',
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
        const dashboardRes = await api.get('/student/dashboard');
        setStats(dashboardRes.data);
        const appointmentsRes = await api.get('/student/appointments');
        setNextViewing(findNextViewing(appointmentsRes.data));
        const profileRes = await api.get('/users/profile');
        if (profileRes && profileRes.success && profileRes.data) {
          const d = profileRes.data;
          setProfileForm({
            firstName: d.firstName || '',
            lastName: d.lastName || '',
            phoneNumber: d.phoneNumber || '',
            course: d.profileDetails?.course || '',
            yearLevel: d.profileDetails?.yearLevel || 1,
            gender: d.profileDetails?.gender || '',
            emergencyContact: d.profileDetails?.emergencyContact || '',
          });
        }
      } catch (err) {
        console.error('Failed loading student data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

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
        course: profileForm.course.trim(),
        yearLevel: Number(profileForm.yearLevel),
        gender: profileForm.gender || null,
        emergencyContact: profileForm.emergencyContact.trim(),
      };
      const res = await api.put('/users/profile', payload);
      if (res && res.success) {
        setProfileSuccess('Student profile updated successfully!');
        setIsEditing(false);
      } else {
        throw new Error((res && res.message) || 'Failed to update profile.');
      }
    } catch (err) {
      setProfileError(err.message || 'Error saving profile modifications.');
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
        setPasswordSuccess('Password successfully updated! Your old password is no longer valid.');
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

  const tabs = [
    { key: 'overview', icon: <Compass size={15}/>, label: 'Overview' },
    { key: 'profile',  icon: <User    size={15}/>, label: 'Profile & Security' },
  ];
  const nearby = ['Sambag 1', 'Sambag 2', 'Punta Princesa', 'Basak San Nicolas'];

  function goToSearch(keyword) {
    navigate('/student/search', { state: { keyword: keyword.trim() } });
  }

  function handleSearch(e) {
    e.preventDefault();
    goToSearch(searchQuery);
  }

  let viewingCount = 0;
  let verificationText = 'Not Verified';
  let verificationSub = 'School ID not yet verified';
  let verificationColor = 'var(--gold-dark)';
  if (stats) {
    viewingCount = stats.activeViewingRequests;
    if (stats.verifiedEnrollment) {
      verificationText = 'Verified';
      verificationSub = 'Enrollment verified';
      verificationColor = 'var(--success)';
    }
  }

  let heroSubtitle = 'You have no active viewing requests yet.';
  if (viewingCount === 1) {
    heroSubtitle = 'You have 1 active viewing request.';
  }
  if (viewingCount > 1) {
    heroSubtitle = 'You have ' + viewingCount + ' active viewing requests.';
  }

  let nextViewingText = 'None yet';
  let nextViewingSub = 'Book a viewing from Find Rooms';
  if (nextViewing) {
    nextViewingText = nextViewing.preferredDate;
    nextViewingSub = nextViewing.timeSlot + ' | ' + nextViewing.propertyName;
  }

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

  return (
    <>
      <PageHero centered title={'Welcome back, ' + (profileForm.firstName || user?.firstName)} subtitle={heroSubtitle}>
        <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', gap: 6, maxWidth: 560, margin: '0 auto', background: 'var(--white)', borderRadius: 999, padding: 6 }}>
          <Search size={18} style={{ marginLeft: 12, color: 'var(--text-faint)', flexShrink: 0 }} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Barangay, street or boarding house name"
            aria-label="Search rooms"
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 14.5, padding: '8px 4px', background: 'transparent', color: 'var(--ink)', fontFamily: 'inherit' }}
          />
          <button type="submit" className="btn-gold" style={{ padding: '10px 22px', fontSize: 14 }}>Search</button>
        </form>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' }}>
          {nearby.map(n => (
            <button
              key={n}
              type="button"
              onClick={() => goToSearch(n)}
              style={{ padding: '5px 14px', borderRadius: 999, background: 'var(--maroon-dark)', border: '1px solid rgba(245, 217, 140, 0.35)', color: 'var(--gold-light)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}
            >
              {n}
            </button>
          ))}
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
                icon={<Calendar size={22}/>}
                iconBg="var(--maroon-soft)"
                iconColor="var(--maroon)"
                label="Active viewings"
                value={String(viewingCount)}
                sub="Pending or confirmed"
              />
              <StatCard
                icon={<Clock size={22}/>}
                iconBg="var(--gold-soft)"
                iconColor="var(--gold-dark)"
                label="Next viewing"
                value={nextViewingText}
                sub={nextViewingSub}
              />
              <StatCard
                icon={<ShieldCheck size={22}/>}
                iconBg="var(--success-soft)"
                iconColor={verificationColor}
                label="Account"
                value={verificationText}
                sub={verificationSub}
                subColor={verificationColor}
              />
            </div>

            <div className="card" style={{ padding: '24px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)', marginBottom: 4 }}>Room viewing appointments</h2>
                <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>See the status of your requests or cancel one you no longer need.</p>
              </div>
              <Link to="/student/appointments" className="btn-primary" style={{ padding: '10px 20px', fontSize: 13.5, textDecoration: 'none', display: 'inline-block' }}>
                View My Viewings
              </Link>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: 24 }}>
            <div className="card" style={{ padding: '32px 30px', background: 'var(--white)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid var(--line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--maroon-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--maroon)' }}>
                    <User size={22} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Student Profile</h2>
                    <p style={{ fontSize: 12, color: 'var(--text-faint)' }}>View and modify enrollment data</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setIsEditing(!isEditing); setProfileSuccess(''); setProfileError(''); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8,
                    background: isEditing ? 'var(--line)' : 'var(--maroon-soft)',
                    color: isEditing ? 'var(--text-muted)' : 'var(--maroon)',
                    border: isEditing ? '1px solid var(--line-strong)' : '1px solid #e3c3c8',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  {isEditing ? <><X size={14}/> Cancel</> : <><Edit3 size={14}/> Edit Profile</>}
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

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 14 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Academic Program</label>
                      <input
                        type="text"
                        value={profileForm.course}
                        onChange={e => setProfileForm({ ...profileForm, course: e.target.value })}
                        className="text-input"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Year Level</label>
                      <select
                        value={profileForm.yearLevel}
                        onChange={e => setProfileForm({ ...profileForm, yearLevel: Number(e.target.value) })}
                        className="text-input"
                      >
                        {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
                      </select>
                    </div>
                  </div>

                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Gender</label>
                    <select
                      value={profileForm.gender}
                      onChange={e => setProfileForm({ ...profileForm, gender: e.target.value })}
                      className="text-input"
                    >
                      <option value="">Not set</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 5 }}>Emergency Contact</label>
                    <input
                      type="text"
                      value={profileForm.emergencyContact}
                      onChange={e => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                      className="text-input"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary"
                    style={{ width: '100%', padding: '10px 16px', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                  >
                    <Save size={15} />
                    <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
                  </button>
                </form>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    { l: 'Full Name',         v: `${profileForm.firstName} ${profileForm.lastName}` },
                    { l: 'Email Address',     v: user?.email },
                    { l: 'Student ID Number', v: user?.profile?.studentIdNumber || 'Not provided', mono: true, vc: 'var(--maroon)' },
                    { l: 'Mobile Contact',    v: profileForm.phoneNumber || '+63 928 333 4444' },
                    { l: 'Academic Program',  v: profileForm.course || 'BS Information Technology' },
                    { l: 'Year Level',        v: `Year ${profileForm.yearLevel || 3}` },
                    { l: 'Gender',            v: studentGenderLabel(profileForm.gender) },
                    { l: 'Emergency Contact', v: profileForm.emergencyContact || 'Not provided' },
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
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--maroon-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--maroon)' }}>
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
                  className="btn-primary"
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
