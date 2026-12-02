import React, { useState, useEffect } from 'react';
import { CalendarCheck } from 'lucide-react';
import { api } from '../../services/api';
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
    setError('');
    setSuccess('');
    try {
      const res = await api.patch('/landlord/appointments/' + appointment.id + '/' + action, {});
      setSuccess(res.message);
      loadAppointments();
    } catch (err) {
      setError(err.message);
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
      return { ...smallButtonStyle, borderColor: '#10b981', color: '#f8fafc' };
    }
    return smallButtonStyle;
  }

  const shown = [];
  for (const appointment of appointments) {
    if (filter === 'ALL' || appointment.status === filter) {
      shown.push(appointment);
    }
  }

  if (loading) {
    return <div style={pageStyle}><p style={{ color: '#94a3b8' }}>Loading viewing requests...</p></div>;
  }

  return (
    <div style={pageStyle}>
      <h1 style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc' }}>Viewing Requests</h1>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>Review student requests to visit your rooms. Confirm or decline pending requests.</p>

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
        <div className="obsidian-card" style={{ padding: 32, textAlign: 'center', background: '#111726' }}>
          <CalendarCheck size={32} style={{ color: '#64748b', margin: '0 auto 10px' }} />
          <p style={{ color: '#94a3b8', fontSize: 14 }}>No viewing requests here yet.</p>
        </div>
      )}

      {shown.map(appointment => (
        <div key={appointment.id} className="obsidian-card" style={{ padding: 18, marginBottom: 12, background: '#111726', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, color: '#f8fafc', fontSize: 15 }}>{appointment.studentName}</span>
              <span className={statusPillClass(appointment.status)}>{appointmentStatusLabel(appointment.status)}</span>
            </div>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{appointment.propertyName} | {appointment.roomName}</p>
            <p style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4 }}>{appointment.preferredDate} | {appointment.timeSlot}</p>
            <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 4 }}>Contact: {appointment.studentEmail} | {appointment.studentPhone}</p>
            {appointment.notes && <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 4 }}>Note: {appointment.notes}</p>}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {appointment.status === 'PENDING' && (
              <>
                <button className="btn-emerald" style={{ padding: '7px 14px', fontSize: 12 }} onClick={() => handleConfirm(appointment)}>Confirm</button>
                <button style={dangerButtonStyle} onClick={() => handleDecline(appointment)}>Decline</button>
              </>
            )}
            {appointment.status === 'CONFIRMED' && (
              <button style={smallButtonStyle} onClick={() => handleComplete(appointment)}>Mark Completed</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
