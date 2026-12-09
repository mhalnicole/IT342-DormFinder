import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { api } from '../../services/api';
import PageHero from '../../components/PageHero';
import {
  appointmentStatusLabel, statusPillClass,
  pageStyle, errorStyle, successStyle, dangerButtonStyle,
} from '../../utils/labels';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      const res = await api.get('/student/appointments');
      setAppointments(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(appointment) {
    const ok = window.confirm('Cancel your viewing at ' + appointment.propertyName + '?');
    if (!ok) {
      return;
    }
    if (busyId !== null) {
      return;
    }
    setBusyId(appointment.id);
    setError('');
    setSuccess('');
    try {
      const res = await api.patch('/student/appointments/' + appointment.id + '/cancel', {});
      setSuccess(res.message);
      loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function canCancel(appointment) {
    if (appointment.status === 'PENDING') return true;
    if (appointment.status === 'CONFIRMED') return true;
    return false;
  }

  if (loading) {
    return <div style={pageStyle}><p style={{ color: 'var(--text-muted)' }}>Loading your viewings...</p></div>;
  }

  return (
    <>
      <PageHero title="My viewings" subtitle="Track your room viewing requests and their status.">
        <Link to="/student/search" className="btn-gold" style={{ padding: '10px 20px', fontSize: 13.5, textDecoration: 'none', display: 'inline-block' }}>Find a Room</Link>
      </PageHero>
      <div style={pageStyle}>
        {error && <div style={errorStyle}>{error}</div>}
        {success && <div style={successStyle}>{success}</div>}

        {appointments.length === 0 && (
          <div className="card" style={{ padding: 32, textAlign: 'center', background: 'var(--white)' }}>
            <CalendarCheck size={32} style={{ color: 'var(--text-faint)', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 12 }}>You have not booked any viewings yet.</p>
            <Link to="/student/search" className="btn-primary" style={{ padding: '9px 16px', fontSize: 13, textDecoration: 'none', display: 'inline-block' }}>Find a Room</Link>
          </div>
        )}

        {appointments.map(appointment => (
          <div key={appointment.id} className="card" style={{ padding: 18, marginBottom: 12, background: 'var(--white)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 800, color: 'var(--ink)', fontSize: 15 }}>{appointment.propertyName}</span>
                <span className={statusPillClass(appointment.status)}>{appointmentStatusLabel(appointment.status)}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{appointment.roomName} | {appointment.address}</p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{appointment.preferredDate} | {appointment.timeSlot}</p>
              <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>Landlord: {appointment.landlordName} | {appointment.landlordPhone}</p>
            </div>
            {canCancel(appointment) && (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <button style={dangerButtonStyle} disabled={busyId === appointment.id} onClick={() => handleCancel(appointment)}>Cancel</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
