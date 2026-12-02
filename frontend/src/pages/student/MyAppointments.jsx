import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import { api } from '../../services/api';
import {
  appointmentStatusLabel, statusPillClass,
  pageStyle, errorStyle, successStyle, dangerButtonStyle,
} from '../../utils/labels';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
    setError('');
    setSuccess('');
    try {
      const res = await api.patch('/student/appointments/' + appointment.id + '/cancel', {});
      setSuccess(res.message);
      loadAppointments();
    } catch (err) {
      setError(err.message);
    }
  }

  function canCancel(appointment) {
    if (appointment.status === 'PENDING') return true;
    if (appointment.status === 'CONFIRMED') return true;
    return false;
  }

  if (loading) {
    return <div style={pageStyle}><p style={{ color: '#94a3b8' }}>Loading your viewings...</p></div>;
  }

  return (
    <div style={pageStyle}>
      <h1 style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc' }}>My Viewing Appointments</h1>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>Track the status of your room viewing requests.</p>

      {error && <div style={errorStyle}>{error}</div>}
      {success && <div style={successStyle}>{success}</div>}

      {appointments.length === 0 && (
        <div className="obsidian-card" style={{ padding: 32, textAlign: 'center', background: '#111726' }}>
          <CalendarCheck size={32} style={{ color: '#64748b', margin: '0 auto 10px' }} />
          <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 12 }}>You have not booked any viewings yet.</p>
          <Link to="/student/search" className="btn-emerald" style={{ padding: '9px 16px', fontSize: 13, textDecoration: 'none', display: 'inline-block' }}>Find a Room</Link>
        </div>
      )}

      {appointments.map(appointment => (
        <div key={appointment.id} className="obsidian-card" style={{ padding: 18, marginBottom: 12, background: '#111726', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, color: '#f8fafc', fontSize: 15 }}>{appointment.propertyName}</span>
              <span className={statusPillClass(appointment.status)}>{appointmentStatusLabel(appointment.status)}</span>
            </div>
            <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{appointment.roomName} | {appointment.address}</p>
            <p style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4 }}>{appointment.preferredDate} | {appointment.timeSlot}</p>
            <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 4 }}>Landlord: {appointment.landlordName} | {appointment.landlordPhone}</p>
          </div>
          {canCancel(appointment) && (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button style={dangerButtonStyle} onClick={() => handleCancel(appointment)}>Cancel</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
