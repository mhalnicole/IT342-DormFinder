import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, LogOut, User, Menu, X } from 'lucide-react';

function dashboardPath(role) {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'LANDLORD') return '/landlord/dashboard';
  return '/student/dashboard';
}

function roleLinks(role) {
  if (role === 'STUDENT') {
    return [
      { to: '/student/dashboard', label: 'Dashboard' },
      { to: '/student/search', label: 'Find Rooms' },
      { to: '/student/appointments', label: 'My Viewings' },
    ];
  }
  if (role === 'LANDLORD') {
    return [
      { to: '/landlord/dashboard', label: 'Dashboard' },
      { to: '/landlord/listings', label: 'My Listings' },
      { to: '/landlord/appointments', label: 'Viewing Requests' },
    ];
  }
  if (role === 'ADMIN') {
    return [{ to: '/admin/dashboard', label: 'Dashboard' }];
  }
  return [];
}

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  }

  function toggleMenu() {
    setMenuOpen(!menuOpen);
  }

  function mobileLinkStyle(path) {
    const style = {
      display: 'block',
      padding: '12px 14px',
      borderRadius: 10,
      fontSize: 14.5,
      fontWeight: 600,
      textDecoration: 'none',
      color: 'var(--ink-soft)',
    };
    if (location.pathname === path) {
      style.background = 'var(--maroon-soft)';
      style.color = 'var(--maroon)';
    }
    return style;
  }

  function linkStyle(path) {
    const style = {
      padding: '8px 4px',
      margin: '0 8px',
      fontSize: 13.5,
      fontWeight: 600,
      textDecoration: 'none',
      color: 'var(--ink-soft)',
      borderBottom: '2px solid transparent',
    };
    if (location.pathname === path) {
      style.color = 'var(--maroon)';
      style.borderBottom = '2px solid var(--gold)';
    }
    return style;
  }

  let homePath = '/login';
  if (isAuthenticated) {
    homePath = dashboardPath(role);
  }

  return (
    <header style={{ background: 'var(--white)', borderBottom: '1px solid var(--line)' }} className="sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6" style={{ minHeight: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Link to={homePath} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--maroon)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Building2 size={18} color="var(--gold-light)" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: 'var(--maroon)', letterSpacing: '-0.02em' }}>DormFinder</span>
          <span className="hidden sm:inline" style={{ fontSize: 10.5, fontWeight: 800, padding: '2px 7px', borderRadius: 4, background: 'var(--gold-soft)', color: 'var(--gold-dark)' }}>CIT-U</span>
        </Link>

        {isAuthenticated && (
          <button
            type="button"
            onClick={toggleMenu}
            className="btn-secondary flex items-center md:hidden"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            style={{ gap: 6, padding: '7px 14px', fontSize: 13 }}
          >
            {menuOpen && <X size={16} />}
            {!menuOpen && <Menu size={16} />}
            Menu
          </button>
        )}

        {isAuthenticated && (
          <div className="hidden md:flex" style={{ alignItems: 'center', gap: 6 }}>
            <nav style={{ display: 'flex', alignItems: 'center' }}>
              {roleLinks(role).map(link => (
                <Link key={link.to} to={link.to} style={linkStyle(link.to)}>{link.label}</Link>
              ))}
            </nav>

            <Link
              to="/profile"
              title="My profile"
              style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', padding: '6px 12px 6px 6px', borderRadius: 999, background: 'var(--maroon)', color: 'var(--white)', marginLeft: 6 }}
            >
              <span style={{ width: 24, height: 24, borderRadius: 999, background: 'var(--maroon-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <User size={14} color="var(--gold-light)" />
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>{user?.firstName}</span>
            </Link>

            <button
              onClick={handleLogout}
              className="btn-secondary"
              aria-label="Logout"
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', fontSize: 12.5 }}
            >
              <LogOut size={14} />Logout
            </button>
          </div>
        )}

        {!isAuthenticated && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link to="/login" style={{ padding: '8px 14px', color: 'var(--ink-soft)', fontSize: 13.5, fontWeight: 600, textDecoration: 'none' }}>
              Sign In
            </Link>
            <Link to="/register" className="btn-primary" style={{ padding: '8px 18px', fontSize: 13, textDecoration: 'none', display: 'inline-block' }}>
              Register
            </Link>
          </div>
        )}
      </div>

      {isAuthenticated && menuOpen && (
        <div className="md:hidden" style={{ borderTop: '1px solid var(--line)', background: 'var(--white)', padding: '10px 16px 16px' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {roleLinks(role).map(link => (
              <Link key={link.to} to={link.to} style={mobileLinkStyle(link.to)}>{link.label}</Link>
            ))}
            <Link to="/profile" style={mobileLinkStyle('/profile')}>My Profile ({user?.firstName})</Link>
          </nav>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary"
            style={{ marginTop: 10, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 14px', fontSize: 13.5 }}
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      )}
    </header>
  );
}
