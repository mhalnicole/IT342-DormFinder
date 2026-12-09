import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SearchX, ArrowLeft } from 'lucide-react';

function homeFor(isAuthenticated, role) {
  if (!isAuthenticated) return '/login';
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'LANDLORD') return '/landlord/dashboard';
  return '/student/dashboard';
}

export default function NotFound() {
  const { isAuthenticated, role } = useAuth();

  let buttonText = 'Go to Sign In';
  if (isAuthenticated) {
    buttonText = 'Back to Dashboard';
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'var(--page)' }}>
      <div className="card" style={{ textAlign: 'center', maxWidth: 440, padding: '44px 36px', background: 'var(--white)' }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--gold-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <SearchX size={30} color="var(--gold-dark)" />
        </div>
        <span className="badge badge-gold" style={{ marginBottom: 12 }}>Error 404</span>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--ink)', marginBottom: 8 }}>Page not found</h1>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 24 }}>
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to={homeFor(isAuthenticated, role)} className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 22px', fontSize: 14, textDecoration: 'none' }}>
          <ArrowLeft size={16} /> {buttonText}
        </Link>
      </div>
    </div>
  );
}
