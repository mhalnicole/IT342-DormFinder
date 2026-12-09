import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, KeyRound, ArrowLeft, GraduationCap, Building, Shield } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSentMessage('');

    if (!email) {
      setError('Please provide your registered account email.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/forgot-password', { email });
      if (response && response.success) {
        setSentMessage(response.message);
      } else {
        throw new Error((response && response.message) || 'Password reset request failed.');
      }
    } catch (err) {
      setError(err.message || 'Unable to process reset request. Please check the email address.');
    } finally {
      setLoading(false);
    }
  };

  const demos = [
    { label: 'Student', icon: <GraduationCap size={13} />, email: 'student@cit.edu' },
    { label: 'Landlord', icon: <Building size={13} />, email: 'landlord@dormfinder.com' },
    { label: 'Admin', icon: <Shield size={13} />, email: 'admin@dormfinder.com' },
  ];

  return (
    <div style={{ minHeight: 'calc(100vh - 63px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'var(--page)' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ marginBottom: 24 }}>
          <Link
            to="/login"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600 }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--ink)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <ArrowLeft size={16} /> Back to Sign In
          </Link>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--maroon-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--maroon)', marginBottom: 16 }}>
            <KeyRound size={22} />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 6 }}>
            Reset your password
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Enter your registered DormFinder email address and we will email you a secure, single-use password reset link.
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 13 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {sentMessage ? (
          <div className="card" style={{ padding: '28px 24px', background: 'var(--white)', textAlign: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--maroon-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--maroon)' }}>
              <CheckCircle2 size={26} />
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>
              Check Your Email
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 20 }}>
              {sentMessage} The link expires in 15 minutes and can only be used once.
            </p>
            <Link
              to="/login"
              className="btn-primary"
              style={{ width: '100%', padding: '12px 20px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none' }}
            >
              <span>Back to Sign In</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="card" style={{ padding: '28px 26px', background: 'var(--white)' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 22 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 7 }}>
                  Registered Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g., student@cit.edu"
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
                {loading ? 'Sending Email...' : (
                  <>
                    <span>Send Reset Link</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div style={{ margin: '24px 0 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)' }}>Quick Test Accounts</span>
              <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              {demos.map(d => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => { setEmail(d.email); setError(''); }}
                  style={{
                    padding: '8px 6px', borderRadius: 8, background: 'var(--surface-soft)', border: '1px solid var(--line)',
                    color: 'var(--text-muted)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: 4, transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--maroon)'; e.currentTarget.style.color = 'var(--ink)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--line)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  {d.icon}
                  <span>{d.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
