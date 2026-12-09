import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

export default function Unauthorized() {
  const { role } = useAuth();
  const dash = role === 'ADMIN' ? '/admin/dashboard' : role === 'LANDLORD' ? '/landlord/dashboard' : '/student/dashboard';

  return (
    <div style={{ minHeight: 'calc(100vh - 63px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'var(--page)' }}>
      <div className="card" style={{ textAlign: 'center', maxWidth: 440, padding: '44px 36px', background: 'var(--white)' }}>
        
        <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--danger-soft)', border: '1px solid #f3c4bf', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <ShieldAlert size={36} color="var(--danger)"/>
        </div>

        <span className="badge badge-red" style={{ marginBottom: 14 }}>
          HTTP 403 Forbidden
        </span>

        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Access Restricted
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: 28 }}>
          Your account does not have access to this page.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            to={dash}
            className="btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', fontSize: 13.5, textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            <ArrowLeft size={16}/> Return to Dashboard
          </Link>
          <Link
            to="/login"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', fontSize: 13.5, fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap',
              background: 'var(--surface-soft)', border: '1px solid var(--line)', color: 'var(--text-muted)', borderRadius: 10
            }}
          >
            <Home size={16}/> Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
