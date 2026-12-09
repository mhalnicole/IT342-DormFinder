import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Lock, KeyRound, AlertCircle, CheckCircle2, ArrowRight, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [tokenStatus, setTokenStatus] = useState({ checking: false, verified: false, message: '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!token.trim()) {
      setTokenStatus({ checking: false, verified: false, message: 'This reset link is incomplete. Please open the link from your email again.' });
      return;
    }

    let isMounted = true;
    async function checkToken() {
      setTokenStatus({ checking: true, verified: false, message: 'Checking your reset link...' });
      try {
        const res = await api.get(`/auth/verify-reset-token?token=${encodeURIComponent(token.trim())}`);
        if (isMounted) {
          if (res && res.success) {
            setTokenStatus({ checking: false, verified: true, message: 'Reset link verified.' });
            setError('');
          } else {
            setTokenStatus({ checking: false, verified: false, message: 'This reset link is invalid, expired, or already used.' });
          }
        }
      } catch (err) {
        if (isMounted) {
          setTokenStatus({ checking: false, verified: false, message: 'This reset link is invalid, expired, or already used.' });
        }
      }
    }

    checkToken();
    return () => { isMounted = false; };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token.trim()) {
      setError('This reset link is incomplete. Please open the link from your email again.');
      return;
    }

    if (newPassword.length < 8) {
      setError('New password must contain at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/reset-password', {
        token: token.trim(),
        newPassword,
        confirmPassword,
      });

      if (response && response.success) {
        navigate('/login', {
          state: { message: 'Password reset successfully! You can now sign in with your new password.' },
        });
      } else {
        throw new Error((response && response.message) || 'Password reset failed.');
      }
    } catch (err) {
      setError(err.message || 'Failed to reset password. The reset link may have expired or been used.');
    } finally {
      setLoading(false);
    }
  };

  const isMinLength = newPassword.length >= 8;
  const isMatching = newPassword && confirmPassword && newPassword === confirmPassword;

  return (
    <div className="auth-page" style={{ minHeight: 'calc(100vh - 63px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'var(--page)' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ marginBottom: 24 }}>
          <Link
            to="/login"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600 }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--ink)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <ArrowLeft size={16} /> Return to Sign In
          </Link>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--maroon-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--maroon)', marginBottom: 16 }}>
            <KeyRound size={22} />
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 6 }}>
            Set New Password
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Create a secure new password for your DormFinder account.
          </p>
        </div>

        {error && (
          <div style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', color: 'var(--danger)', fontSize: 13 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <div className="card" style={{ padding: '28px 26px', background: 'var(--white)' }}>
          <form onSubmit={handleSubmit}>
            {tokenStatus.checking && (
              <p className="link-status">{tokenStatus.message}</p>
            )}
            {tokenStatus.verified && (
              <p className="link-status link-status-good"><ShieldCheck size={15} /> {tokenStatus.message}</p>
            )}
            {!tokenStatus.checking && !tokenStatus.verified && (
              <div className="link-status link-status-bad">
                <span>{tokenStatus.message}</span>
                <Link to="/forgot-password" className="btn-primary" style={{ padding: '8px 16px', fontSize: 13, textDecoration: 'none', display: 'inline-block', whiteSpace: 'nowrap' }}>Request a new link</Link>
              </div>
            )}

            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 }}>
                New Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="text-input text-input-icon"
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', padding: 8, display: 'flex', background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer' }}
                  aria-label="Show or hide password"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 }}>
                Confirm New Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)', pointerEvents: 'none' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="text-input text-input-icon"
                />
              </div>
            </div>

            <div style={{ background: 'var(--page)', border: '1px solid var(--line)', borderRadius: 8, padding: '10px 14px', marginBottom: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: isMinLength ? 'var(--maroon)' : 'var(--text-faint)', marginBottom: 4 }}>
                <CheckCircle2 size={13} style={{ opacity: isMinLength ? 1 : 0.4 }} />
                <span>At least 8 characters long</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: isMatching ? 'var(--maroon)' : 'var(--text-faint)' }}>
                <CheckCircle2 size={13} style={{ opacity: isMatching ? 1 : 0.4 }} />
                <span>Passwords match</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !tokenStatus.verified}
              className="btn-primary"
              style={{ width: '100%', padding: '12px 20px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: (loading || !tokenStatus.verified) ? 0.6 : 1 }}
            >
              {loading ? 'Updating Password...' : (
                <>
                  <span>Save New Password</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
