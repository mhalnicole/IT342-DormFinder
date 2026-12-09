import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertCircle, ArrowRight, CheckCircle2, KeyRound, Search, MapPin, CalendarCheck } from 'lucide-react';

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
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 63px)', display: 'flex', background: 'var(--page)' }}>
      <div className="hidden lg:flex login-side">
        <img src="/login-bg.jpg" alt="" className="login-photo" />
        <div className="login-shade"></div>

        <div className="login-side-content">
          <h1 className="login-title rise-in">Your room near CIT-U starts here.</h1>
          <p className="login-lead rise-in delay-1">Find a boarding house or dorm, then book a viewing with the landlord.</p>

          <div className="login-points rise-in delay-2">
            <div className="login-point"><Search size={17} /> Search and filter rooms</div>
            <div className="login-point"><MapPin size={17} /> See every place on the map</div>
            <div className="login-point"><CalendarCheck size={17} /> Book a viewing</div>
          </div>
        </div>
      </div>

      <div className="auth-page" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'var(--page)' }}>
        <div className="rise-in" style={{ width: '100%', maxWidth: 400 }}>

          <div className="lg:hidden login-banner">
            <img src="/login-bg.jpg" alt="" className="login-photo" />
            <div className="login-shade"></div>
            <div className="login-banner-content">
              <h1 className="login-title">Your room near CIT-U starts here.</h1>
              <p className="login-lead">Find a boarding house or dorm, then book a viewing with the landlord.</p>
              <div className="login-points">
                <div className="login-point"><Search size={15} /> Search and filter rooms</div>
                <div className="login-point"><MapPin size={15} /> See every place on the map</div>
                <div className="login-point"><CalendarCheck size={15} /> Book a viewing</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 6 }}>Sign in</h2>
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
                    placeholder="Enter email"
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
                {loading ? 'Signing in...' : <><span>Sign In to Account</span><ArrowRight size={16}/></>}
              </button>
            </form>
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
