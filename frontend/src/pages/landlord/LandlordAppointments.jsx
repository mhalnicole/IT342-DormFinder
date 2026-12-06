import React, { useState, useEffect } from 'react';
import { CalendarCheck } from 'lucide-react';
import { api } from '../../services/api';
import PageHero from '../../components/PageHero';
import {
  appointmentStatusLabel, statusPillClass,
  pageStyle, errorStyle, successStyle, smallButtonStyle, dangerButtonStyle,
} from '../../utils/labels';

export default function LandlordAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      const res = await api.get('/landlord/appointments');
      setAppointments(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateAppointment(appointment, action) {
    if (busyId !== null) {
      return;
    }
    setBusyId(appointment.id);
    setError('');
    setSuccess('');
    try {
      const res = await api.patch('/landlord/appointments/' + appointment.id + '/' + action, {});
      setSuccess(res.message);
      loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function handleConfirm(appointment) {
    updateAppointment(appointment, 'confirm');
  }

  function handleDecline(appointment) {
    const ok = window.confirm('Decline the viewing request from ' + appointment.studentName + '?');
    if (ok) {
      updateAppointment(appointment, 'decline');
    }
  }

  function handleComplete(appointment) {
    updateAppointment(appointment, 'complete');
  }

  function filterButtonStyle(value) {
    if (filter === value) {
      return { ...smallButtonStyle, borderColor: 'var(--maroon)', color: 'var(--ink)' };
    }
    return smallButtonStyle;
  }

  const shown = [];
  let pendingCount = 0;
  for (const appointment of appointments) {
    if (filter === 'ALL' || appointment.status === filter) {
      shown.push(appointment);
    }
    if (appointment.status === 'PENDING') {
      pendingCount = pendingCount + 1;
    }
  }

  let pendingText = 'No requests waiting for your reply.';
  if (pendingCount === 1) {
    pendingText = '1 request waiting for your reply.';
  }
  if (pendingCount > 1) {
    pendingText = pendingCount + ' requests waiting for your reply.';
  }

  if (loading) {
    return <div style={pageStyle}><p style={{ color: 'var(--text-muted)' }}>Loading viewing requests...</p></div>;
  }

  return (
    <>
      <PageHero title="Viewing requests" subtitle={pendingText} />
      <div style={pageStyle}>
        {error && <div style={errorStyle}>{error}</div>}
        {success && <div style={successStyle}>{success}</div>}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map(value => (
            <button key={value} style={filterButtonStyle(value)} onClick={() => setFilter(value)}>
              {value === 'ALL' && 'All'}
              {value !== 'ALL' && appointmentStatusLabel(value)}
            </button>
          ))}
        </div>

        {shown.length === 0 && (
          <div className="card" style={{ padding: 32, textAlign: 'center', background: 'var(--white)' }}>
            <CalendarCheck size={32} style={{ color: 'var(--text-faint)', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No viewing requests here yet.</p>
          </div>
        )}

        {shown.map(appointment => (
          <div key={appointment.id} className="card" style={{ padding: 18, marginBottom: 12, background: 'var(--white)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 800, color: 'var(--ink)', fontSize: 15 }}>{appointment.studentName}</span>
                <span className={statusPillClass(appointment.status)}>{appointmentStatusLabel(appointment.status)}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{appointment.propertyName} | {appointment.roomName}</p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 4 }}>{appointment.preferredDate} | {appointment.timeSlot}</p>
              <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>Contact: {appointment.studentEmail} | {appointment.studentPhone}</p>
              {appointment.notes && <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>Note: {appointment.notes}</p>}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {appointment.status === 'PENDING' && (
                <>
                  <button className="btn-primary" style={{ padding: '7px 14px', fontSize: 12 }} disabled={busyId === appointment.id} onClick={() => handleConfirm(appointment)}>Confirm</button>
                  <button style={dangerButtonStyle} disabled={busyId === appointment.id} onClick={() => handleDecline(appointment)}>Decline</button>
                </>
              )}
              {appointment.status === 'CONFIRMED' && (
                <button style={smallButtonStyle} disabled={busyId === appointment.id} onClick={() => handleComplete(appointment)}>Mark Completed</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
