import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Lock, Mail, AlertCircle, ArrowRight, GraduationCap, Building, Shield, CheckCircle2, KeyRound } from 'lucide-react';

export default function Login() {
  const location = useLocation();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.message || '');
  const sessionExpired = new URLSearchParams(location.search).get('expired') === 'true';
  const [loading, setLoading]   = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    setLoading(true);
    try {
      const d = await login(email, password);
      if      (d.role === 'ADMIN')    navigate('/admin/dashboard');
      else if (d.role === 'LANDLORD') navigate('/landlord/dashboard');
      else                            navigate('/student/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fill = (e, p) => { setEmail(e); setPassword(p); setError(''); };

  const demos = [
    { label: 'Student',  icon: <GraduationCap size={14}/>, e: 'student@cit.edu',         p: 'Student@123',  c: 'var(--maroon)', bg: 'var(--maroon-soft)',  border: '#e3c3c8' },
    { label: 'Landlord', icon: <Building      size={14}/>, e: 'landlord@dormfinder.com', p: 'Landlord@123', c: 'var(--gold-dark)', bg: 'var(--gold-soft)',  border: '#ecd59a' },
    { label: 'Admin',    icon: <Shield        size={14}/>, e: 'admin@dormfinder.com',    p: 'Admin@123',    c: 'var(--info)', bg: 'var(--info-soft)',  border: '#bcd2e8' },
  ];

  return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', background: 'var(--page)' }}>
      <div className="hidden lg:flex" style={{
        flex: '0 0 44%', padding: '64px 52px', flexDirection: 'column', justifyContent: 'center',
        background: 'var(--maroon)', color: 'var(--white)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--maroon-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LogIn size={22} color="var(--gold-light)" />
          </div>
          <div>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--white)', letterSpacing: '-0.02em' }}>DormFinder</span>
            <span style={{ display: 'block', fontSize: 12, color: 'var(--gold-light)', fontWeight: 600 }}>Student housing near CIT-U</span>
          </div>
        </div>

        <h1 style={{ fontSize: 36, fontWeight: 800, color: 'var(--white)', lineHeight: 1.2, letterSpacing: '-0.03em', marginBottom: 16, maxWidth: 420 }}>
          Your room near CIT-U starts here.
        </h1>
        <p style={{ color: 'var(--maroon-soft)', fontSize: 15, lineHeight: 1.7, maxWidth: 400, marginBottom: 36 }}>
          Find a boarding house or dorm, then book a viewing with the landlord.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { title: 'Search and filter rooms', desc: 'By barangay, price, room type and amenities' },
            { title: 'Book a viewing', desc: 'Pick a date and time, then wait for the landlord to confirm' },
            { title: 'Manage your listings', desc: 'Landlords post rooms, set rates and update vacancies' },
          ].map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <CheckCircle2 size={18} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--white)' }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--gold-light)', marginTop: 2 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'var(--page)' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 6 }}>Sign in</h2>
            <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Access your role-based student or landlord portal</p>
          </div>

          {sessionExpired && !error && (
            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--gold-soft)', border: '1px solid #ecd59a', color: 'var(--gold-dark)', fontSize: 13 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Your session has expired. Please sign in again.</span>
            </div>
          )}

          {successMsg && (
            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--maroon-soft)', border: '1px solid #e3c3c8', color: 'var(--maroon)', fontSize: 13 }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 13 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="card" style={{ padding: '28px 26px', background: 'var(--white)' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 7 }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="student@cit.edu"
                    className="text-input text-input-icon"
                  />
                </div>
              </div>

              <div style={{ marginBottom: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 }}>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)' }}>
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    style={{ fontSize: 12, color: 'var(--maroon)', fontWeight: 600, textDecoration: 'none' }}
                    onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                    onMouseLeave={e => e.target.style.textDecoration = 'none'}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="text-input text-input-icon"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', padding: '12px 20px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: loading ? 0.6 : 1 }}
              >
                {loading ? 'Authenticating...' : <><span>Sign In to Account</span><ArrowRight size={16}/></>}
              </button>
            </form>

            <div style={{ margin: '24px 0 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)' }}>Quick Demo Accounts</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {demos.map(d => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => fill(d.e, d.p)}
                  style={{
                    padding: '10px 8px', borderRadius: 10, background: d.bg, border: `1px solid ${d.border}`,
                    color: d.c, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 6, transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform='translateY(0)'}
                >
                  {d.icon}
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-faint)' }}>
            Need an account?{' '}
            <Link to="/register" style={{ color: 'var(--maroon)', fontWeight: 700, textDecoration: 'none' }}
              onMouseEnter={e => e.target.style.textDecoration='underline'}
              onMouseLeave={e => e.target.style.textDecoration='none'}>
              Register here →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
