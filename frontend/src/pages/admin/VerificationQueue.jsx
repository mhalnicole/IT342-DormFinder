import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileX, CheckCircle, XCircle, RotateCcw, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import PhotoViewer from '../../components/PhotoViewer';
import { genderLabel, countLabel, verificationLabel, verificationPillClass, errorStyle, successStyle } from '../../utils/labels';

const filters = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'NEEDS_RESUBMISSION', label: 'Needs resubmission' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'APPROVED', label: 'Verified' },
];

export default function VerificationQueue({ onDecision }) {
  const [status, setStatus] = useState('PENDING');
  const [properties, setProperties] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewedPhoto, setViewedPhoto] = useState(null);

  useEffect(() => {
    loadProperties(status);
  }, [status]);

  async function loadProperties(currentStatus) {
    setLoading(true);
    try {
      const res = await api.get('/admin/properties?status=' + currentStatus);
      setProperties(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleNoteChange(propertyId, value) {
    setNotes({ ...notes, [propertyId]: value });
  }

  async function handleDecision(property, decision) {
    setError('');
    setSuccess('');
    setSavingId(property.id);
    try {
      let note = notes[property.id];
      if (!note) {
        note = '';
      }
      const res = await api.patch('/admin/properties/' + property.id + '/verification', { status: decision, note: note });
      setSuccess(res.message);
      setNotes({ ...notes, [property.id]: '' });
      loadProperties(status);
      if (onDecision) {
        onDecision();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  function openPermit(property) {
    setViewedPhoto({ photos: [property.permitPhotoUrl], startIndex: 0, title: property.name + ' | Permit document' });
  }

  function closePermit() {
    setViewedPhoto(null);
  }

  function filterButtonClass(value) {
    if (value === status) {
      return 'filter-chip filter-chip-active';
    }
    return 'filter-chip';
  }

  function emptyText() {
    if (status === 'PENDING') {
      return 'No places are waiting for review.';
    }
    return 'No places in this list.';
  }

  return (
    <div className="card" style={{ overflow: 'hidden', marginBottom: 26 }}>
      <div style={{ padding: '20px 26px', borderBottom: '1px solid var(--line)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={18} color="var(--maroon)" /> Property verification
        </h2>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {filters.map(filter => (
            <button key={filter.value} type="button" className={filterButtonClass(filter.value)} onClick={() => setStatus(filter.value)}>
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '18px 26px' }}>
        {error && <div style={errorStyle}>{error}</div>}
        {success && <div style={successStyle}>{success}</div>}

        {loading && <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Loading...</p>}

        {!loading && properties.length === 0 && (
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', padding: '10px 0' }}>{emptyText()}</p>
        )}

        {!loading && properties.map(property => (
          <div key={property.id} className="review-item rise-in">
            <div className="review-permit">
              {property.permitPhotoUrl && (
                <button type="button" className="photo-button" onClick={() => openPermit(property)} aria-label={'View permit of ' + property.name}>
                  <img src={property.permitPhotoUrl} alt={property.name + ' permit'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              )}
              {!property.permitPhotoUrl && (
                <div style={{ textAlign: 'center', color: 'var(--text-faint)', fontSize: 12 }}>
                  <FileX size={22} style={{ margin: '0 auto 4px' }} />
                  No permit yet
                </div>
              )}
            </div>

            <div style={{ flex: 1, minWidth: 240 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 15.5, fontWeight: 800, color: 'var(--ink)' }}>{property.name}</h3>
                <span className={verificationPillClass(property.verificationStatus)}>{verificationLabel(property.verificationStatus)}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                <MapPin size={12} /> {property.address}, {property.barangay}
              </p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 6 }}>
                {property.classification} | {genderLabel(property.genderRestriction)} | {countLabel(property.rooms.length, 'room', 'rooms')}
              </p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 3 }}>
                Landlord: {property.landlordName} ({property.landlordEmail}) | Permit No.: {property.businessPermitNo || 'None given'}
              </p>
              {property.verificationNote && (
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>Last note: {property.verificationNote}</p>
              )}

              <textarea
                className="text-input"
                rows={2}
                maxLength={300}
                style={{ marginTop: 10, fontSize: 13 }}
                placeholder="Reason for the landlord (needed to reject or request resubmission)"
                value={notes[property.id] || ''}
                onChange={e => handleNoteChange(property.id, e.target.value)}
              />

              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn-primary" disabled={savingId === property.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }} onClick={() => handleDecision(property, 'APPROVED')}>
                  <CheckCircle size={14} /> Approve
                </button>
                <button type="button" className="btn-secondary" disabled={savingId === property.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }} onClick={() => handleDecision(property, 'NEEDS_RESUBMISSION')}>
                  <RotateCcw size={14} /> Request Resubmission
                </button>
                <button type="button" className="btn-secondary btn-danger-outline" disabled={savingId === property.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', fontSize: 13 }} onClick={() => handleDecision(property, 'REJECTED')}>
                  <XCircle size={14} /> Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <PhotoViewer gallery={viewedPhoto} onClose={closePermit} />
    </div>
  );
}
