import React, { useState, useEffect } from 'react';
import { Building, Plus, Pencil, Trash2, BedDouble, ImagePlus, MapPin, FileCheck, Eye, Star, X } from 'lucide-react';
import { api } from '../../services/api';
import PageHero from '../../components/PageHero';
import PropertyMap from '../../components/PropertyMap';
import PhotoViewer from '../../components/PhotoViewer';
import {
  ROOM_TYPES, GENDERS, ROOM_STATUSES, CLASSIFICATIONS,
  roomTypeLabel, genderLabel, roomStatusLabel, statusPillClass, formatPeso, amenityList,
  verificationLabel, verificationPillClass, roomPhotoUrls, countLabel,
  pageStyle, labelStyle, errorStyle, successStyle, smallButtonStyle, dangerButtonStyle,
} from '../../utils/labels';

const emptyProperty = {
  name: '',
  classification: 'Boarding House',
  address: '',
  barangay: '',
  genderRestriction: 'COED',
  curfewPolicy: '',
  houseRules: '',
  latitude: null,
  longitude: null,
};

const emptyRoom = {
  roomName: '',
  roomType: 'SHARED',
  capacity: 2,
  vacantSlots: 2,
  monthlyRate: '',
  securityDeposit: '',
  description: '',
  wifi: false,
  aircon: false,
  privateBathroom: false,
  kitchenAccess: false,
};

export default function MyListings() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewedPhoto, setViewedPhoto] = useState(null);

  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [propertyForm, setPropertyForm] = useState(emptyProperty);
  const [editingPropertyId, setEditingPropertyId] = useState(null);

  const [roomPropertyId, setRoomPropertyId] = useState(null);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingRoomId, setUploadingRoomId] = useState(null);
  const [uploadingPermitId, setUploadingPermitId] = useState(null);

  function openPhoto(property, room, startIndex) {
    setViewedPhoto({ photos: roomPhotoUrls(room), startIndex: startIndex, title: property.name + ' | ' + room.roomName });
  }

  function closePhoto() {
    setViewedPhoto(null);
  }

  useEffect(() => {
    loadProperties();
  }, []);

  async function loadProperties() {
    try {
      const res = await api.get('/landlord/properties');
      setProperties(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function showMessage(message) {
    setError('');
    setSuccess(message);
  }

  function showError(message) {
    setSuccess('');
    setError(message);
  }

  function startAddProperty() {
    setPropertyForm(emptyProperty);
    setEditingPropertyId(null);
    setShowPropertyForm(true);
  }

  function startEditProperty(property) {
    setPropertyForm({
      name: property.name,
      classification: property.classification,
      address: property.address,
      barangay: property.barangay,
      genderRestriction: property.genderRestriction,
      curfewPolicy: property.curfewPolicy || '',
      houseRules: property.houseRules || '',
      latitude: property.latitude,
      longitude: property.longitude,
    });
    setEditingPropertyId(property.id);
    setShowPropertyForm(true);
  }

  function cancelPropertyForm() {
    setShowPropertyForm(false);
    setEditingPropertyId(null);
  }

  function handleMapPick(latitude, longitude) {
    const roundedLatitude = Math.round(latitude * 1000000) / 1000000;
    const roundedLongitude = Math.round(longitude * 1000000) / 1000000;
    setPropertyForm({ ...propertyForm, latitude: roundedLatitude, longitude: roundedLongitude });
  }

  function clearMapPin() {
    setPropertyForm({ ...propertyForm, latitude: null, longitude: null });
  }

  function hasPin(item) {
    return item.latitude !== null && item.latitude !== undefined && item.longitude !== null && item.longitude !== undefined;
  }

  function formPinPoints() {
    if (!hasPin(propertyForm)) {
      return [];
    }
    let label = 'Your property';
    if (propertyForm.name) {
      label = propertyForm.name;
    }
    return [{ id: 'pin', latitude: propertyForm.latitude, longitude: propertyForm.longitude, label: label }];
  }

  function formPinText() {
    if (!hasPin(propertyForm)) {
      return 'Click the map to drop a pin on your property. The gold dot is CIT-U.';
    }
    return 'Pin set at ' + propertyForm.latitude + ', ' + propertyForm.longitude + '. Click again to move it.';
  }

  function propertyPinText(property) {
    if (hasPin(property)) {
      return 'Pinned on the map';
    }
    return 'No map pin yet. Click Edit to add one.';
  }

  function handlePropertyChange(e) {
    setPropertyForm({ ...propertyForm, [e.target.name]: e.target.value });
  }

  async function handlePropertySubmit(e) {
    e.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      if (editingPropertyId) {
        await api.put('/landlord/properties/' + editingPropertyId, propertyForm);
        showMessage('Property updated.');
      } else {
        await api.post('/landlord/properties', propertyForm);
        showMessage('Property created. You can now add rooms to it.');
      }
      cancelPropertyForm();
      loadProperties();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProperty(property) {
    const ok = window.confirm('Delete ' + property.name + ' and all of its rooms?');
    if (!ok) {
      return;
    }
    try {
      await api.delete('/landlord/properties/' + property.id);
      showMessage('Property deleted.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    }
  }

  function startAddRoom(propertyId) {
    setRoomForm(emptyRoom);
    setEditingRoomId(null);
    setRoomPropertyId(propertyId);
  }

  function startEditRoom(propertyId, room) {
    setRoomForm({
      roomName: room.roomName,
      roomType: room.roomType,
      capacity: room.capacity,
      vacantSlots: room.vacantSlots,
      monthlyRate: room.monthlyRate,
      securityDeposit: room.securityDeposit,
      description: room.description || '',
      wifi: room.wifi,
      aircon: room.aircon,
      privateBathroom: room.privateBathroom,
      kitchenAccess: room.kitchenAccess,
    });
    setEditingRoomId(room.id);
    setRoomPropertyId(propertyId);
  }

  function cancelRoomForm() {
    setRoomPropertyId(null);
    setEditingRoomId(null);
  }

  function handleRoomChange(e) {
    if (e.target.type === 'checkbox') {
      setRoomForm({ ...roomForm, [e.target.name]: e.target.checked });
    } else {
      setRoomForm({ ...roomForm, [e.target.name]: e.target.value });
    }
  }

  async function handleRoomSubmit(e) {
    e.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      if (editingRoomId) {
        await api.put('/landlord/rooms/' + editingRoomId, roomForm);
        showMessage('Room updated.');
      } else {
        await api.post('/landlord/properties/' + roomPropertyId + '/rooms', roomForm);
        showMessage('Room added.');
      }
      cancelRoomForm();
      loadProperties();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function saveLabel(normalLabel) {
    if (saving) {
      return 'Saving...';
    }
    return normalLabel;
  }

  async function handleStatusChange(room, newStatus) {
    try {
      await api.patch('/landlord/rooms/' + room.id + '/status', { status: newStatus });
      showMessage(room.roomName + ' is now ' + roomStatusLabel(newStatus) + '.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    }
  }

  async function handlePhotoChange(room, e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError('The photo is too large. Please upload an image up to 5 MB.');
      return;
    }
    if (uploadingRoomId !== null) {
      return;
    }
    setUploadingRoomId(room.id);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await api.upload('/landlord/rooms/' + room.id + '/photo', formData);
      showMessage('Photo uploaded for ' + room.roomName + '.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    } finally {
      setUploadingRoomId(null);
    }
  }

  async function handlePermitChange(property, e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) {
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError('The file is too large. Please upload an image up to 5 MB.');
      return;
    }
    if (uploadingPermitId !== null) {
      return;
    }
    setUploadingPermitId(property.id);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.upload('/landlord/properties/' + property.id + '/permit', formData);
      showMessage(res.message);
      loadProperties();
    } catch (err) {
      showError(err.message);
    } finally {
      setUploadingPermitId(null);
    }
  }

  function permitButtonLabel(property) {
    if (uploadingPermitId === property.id) {
      return 'Uploading...';
    }
    if (property.permitPhotoUrl) {
      return 'Replace Permit';
    }
    return 'Upload Permit';
  }

  function verificationMessage(property) {
    const status = property.verificationStatus;
    if (status === 'APPROVED') {
      return 'Students can see and book this place.';
    }
    if (status === 'REJECTED') {
      return 'Rejected by the admin: ' + property.verificationNote + ' Edit the details or upload a new permit to send it back for review.';
    }
    if (status === 'NEEDS_RESUBMISSION') {
      return 'The admin asked for changes: ' + property.verificationNote;
    }
    if (property.permitPhotoUrl) {
      return 'Waiting for the admin to review. Students will see this place once it is verified.';
    }
    return 'Upload your business permit or barangay clearance so the admin can verify this place.';
  }

  function openPermit(property) {
    setViewedPhoto({ photos: [property.permitPhotoUrl], startIndex: 0, title: property.name + ' | Permit document' });
  }

  function photoButtonLabel(room) {
    if (uploadingRoomId === room.id) {
      return 'Uploading...';
    }
    if (room.photos.length >= 6) {
      return '6 of 6 photos';
    }
    return 'Add Photo';
  }

  async function handleSetCover(room, photo) {
    try {
      await api.patch('/landlord/rooms/' + room.id + '/photos/' + photo.id + '/cover');
      showMessage('Cover photo updated for ' + room.roomName + '.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    }
  }

  async function handleDeletePhoto(room, photo) {
    const ok = window.confirm('Delete this photo of ' + room.roomName + '?');
    if (!ok) {
      return;
    }
    try {
      await api.delete('/landlord/rooms/' + room.id + '/photos/' + photo.id);
      showMessage('Photo deleted.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    }
  }

  async function handleDeleteRoom(room) {
    const ok = window.confirm('Delete ' + room.roomName + '?');
    if (!ok) {
      return;
    }
    try {
      await api.delete('/landlord/rooms/' + room.id);
      showMessage('Room deleted.');
      loadProperties();
    } catch (err) {
      showError(err.message);
    }
  }

  let propertyFormTitle = 'New Property';
  if (editingPropertyId) {
    propertyFormTitle = 'Edit Property';
  }

  let roomFormTitle = 'New Room';
  if (editingRoomId) {
    roomFormTitle = 'Edit Room';
  }

  let roomCount = 0;
  let availableCount = 0;
  for (const property of properties) {
    for (const room of property.rooms) {
      roomCount = roomCount + 1;
      if (room.status === 'AVAILABLE') {
        availableCount = availableCount + 1;
      }
    }
  }
  const summaryText = countLabel(properties.length, 'property', 'properties') + ', ' + countLabel(roomCount, 'room', 'rooms') + ', ' + availableCount + ' available';

  if (loading) {
    return <div style={pageStyle}><p style={{ color: 'var(--text-muted)' }}>Loading your listings...</p></div>;
  }

  return (
    <>
      <PageHero title="My listings" subtitle={summaryText}>
        <button className="btn-gold" style={{ padding: '10px 20px', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }} onClick={startAddProperty}>
          <Plus size={16} /> Add Property
        </button>
      </PageHero>
      <div style={pageStyle}>
        {error && <div style={errorStyle}>{error}</div>}
        {success && <div style={successStyle}>{success}</div>}

        {showPropertyForm && (
          <form onSubmit={handlePropertySubmit} className="card" style={{ padding: 22, marginBottom: 24, background: 'var(--white)' }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)', marginBottom: 16 }}>{propertyFormTitle}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div>
                <label style={labelStyle}>Property Name</label>
                <input className="text-input" name="name" value={propertyForm.name} onChange={handlePropertyChange} required />
              </div>
              <div>
                <label style={labelStyle}>Classification</label>
                <select className="text-input" name="classification" value={propertyForm.classification} onChange={handlePropertyChange}>
                  {CLASSIFICATIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Complete Address</label>
                <input className="text-input" name="address" value={propertyForm.address} onChange={handlePropertyChange} required />
              </div>
              <div>
                <label style={labelStyle}>Barangay</label>
                <input className="text-input" name="barangay" value={propertyForm.barangay} onChange={handlePropertyChange} placeholder="e.g., Sambag 2" required />
              </div>
              <div>
                <label style={labelStyle}>Gender Restriction</label>
                <select className="text-input" name="genderRestriction" value={propertyForm.genderRestriction} onChange={handlePropertyChange}>
                  {GENDERS.map(g => <option key={g} value={g}>{genderLabel(g)}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Curfew Policy</label>
                <input className="text-input" name="curfewPolicy" value={propertyForm.curfewPolicy} onChange={handlePropertyChange} placeholder="e.g., 10:00 PM" />
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <label style={labelStyle}>House Rules</label>
              <textarea className="text-input" name="houseRules" rows={3} value={propertyForm.houseRules} onChange={handlePropertyChange} />
            </div>
            <div style={{ marginTop: 14 }}>
              <label style={labelStyle}>Location on Map</label>
              <PropertyMap points={formPinPoints()} onPick={handleMapPick} height={280} />
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{formPinText()}</span>
                {hasPin(propertyForm) && <button type="button" style={smallButtonStyle} onClick={clearMapPin}>Remove Pin</button>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '10px 18px', fontSize: 13 }}>{saveLabel('Save Property')}</button>
              <button type="button" style={smallButtonStyle} onClick={cancelPropertyForm}>Cancel</button>
            </div>
          </form>
        )}

        {properties.length === 0 && !showPropertyForm && (
          <div className="card" style={{ padding: 32, textAlign: 'center', background: 'var(--white)' }}>
            <Building size={32} style={{ color: 'var(--text-faint)', margin: '0 auto 10px' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>You have no properties yet. Click Add Property to post your first listing.</p>
          </div>
        )}

        {properties.map(property => (
          <div key={property.id} className="card" style={{ padding: 22, marginBottom: 20, background: 'var(--white)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>{property.name}</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{property.classification} | {property.address}, {property.barangay}</p>
                <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>
                  {genderLabel(property.genderRestriction)} | Curfew: {property.curfewPolicy || 'None'}
                </p>
                {property.houseRules && <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4 }}>Rules: {property.houseRules}</p>}
                <p style={{ fontSize: 12.5, color: 'var(--text-faint)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {propertyPinText(property)}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <button style={smallButtonStyle} onClick={() => startAddRoom(property.id)}><Plus size={12} /> Add Room</button>
                <button style={smallButtonStyle} onClick={() => startEditProperty(property)}><Pencil size={12} /> Edit</button>
                <button style={dangerButtonStyle} onClick={() => handleDeleteProperty(property)}><Trash2 size={12} /> Delete</button>
              </div>
            </div>

            <div className="verify-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <span className={verificationPillClass(property.verificationStatus)}>{verificationLabel(property.verificationStatus)}</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {property.permitPhotoUrl && (
                    <button type="button" style={smallButtonStyle} onClick={() => openPermit(property)}><Eye size={12} /> View Permit</button>
                  )}
                  <label style={{ ...smallButtonStyle, cursor: 'pointer' }}>
                    <FileCheck size={12} /> {permitButtonLabel(property)}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => handlePermitChange(property, e)} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 8, lineHeight: 1.5 }}>{verificationMessage(property)}</p>
            </div>

            {roomPropertyId === property.id && (
              <form onSubmit={handleRoomSubmit} style={{ marginTop: 18, padding: 18, borderRadius: 10, background: 'var(--page)', border: '1px solid var(--line)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)', marginBottom: 12 }}>{roomFormTitle}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Room Name / No.</label>
                    <input className="text-input" name="roomName" value={roomForm.roomName} onChange={handleRoomChange} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Room Type</label>
                    <select className="text-input" name="roomType" value={roomForm.roomType} onChange={handleRoomChange}>
                      {ROOM_TYPES.map(t => <option key={t} value={t}>{roomTypeLabel(t)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Capacity</label>
                    <input className="text-input" type="number" min="1" max="20" name="capacity" value={roomForm.capacity} onChange={handleRoomChange} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Vacant Slots</label>
                    <input className="text-input" type="number" min="0" name="vacantSlots" value={roomForm.vacantSlots} onChange={handleRoomChange} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Monthly Rate (PHP)</label>
                    <input className="text-input" type="number" min="1" step="0.01" name="monthlyRate" value={roomForm.monthlyRate} onChange={handleRoomChange} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Security Deposit (PHP)</label>
                    <input className="text-input" type="number" min="0" step="0.01" name="securityDeposit" value={roomForm.securityDeposit} onChange={handleRoomChange} required />
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <label style={labelStyle}>Description</label>
                  <textarea className="text-input" name="description" rows={2} value={roomForm.description} onChange={handleRoomChange} />
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12, fontSize: 13, color: 'var(--ink-soft)' }}>
                  <label><input type="checkbox" name="wifi" checked={roomForm.wifi} onChange={handleRoomChange} /> Wi-Fi</label>
                  <label><input type="checkbox" name="aircon" checked={roomForm.aircon} onChange={handleRoomChange} /> Aircon</label>
                  <label><input type="checkbox" name="privateBathroom" checked={roomForm.privateBathroom} onChange={handleRoomChange} /> Private Bathroom</label>
                  <label><input type="checkbox" name="kitchenAccess" checked={roomForm.kitchenAccess} onChange={handleRoomChange} /> Kitchen Access</label>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button type="submit" disabled={saving} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>{saveLabel('Save Room')}</button>
                  <button type="button" style={smallButtonStyle} onClick={cancelRoomForm}>Cancel</button>
                </div>
              </form>
            )}

            <div style={{ marginTop: 16 }}>
              {property.rooms.length === 0 && <p style={{ fontSize: 13, color: 'var(--text-faint)' }}>No rooms yet. Add a room so students can find this property.</p>}
              {property.rooms.map(room => (
                <div key={room.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: '12px 14px', borderRadius: 10, background: 'var(--page)', border: '1px solid var(--surface-soft)', marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BedDouble size={15} style={{ color: 'var(--maroon)' }} />
                      <span style={{ fontWeight: 700, color: 'var(--ink)', fontSize: 14 }}>{room.roomName}</span>
                      <span className={statusPillClass(room.status)}>{roomStatusLabel(room.status)}</span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {roomTypeLabel(room.roomType)} | {room.vacantSlots} of {room.capacity} slots vacant | {formatPeso(room.monthlyRate)} / month | Deposit {formatPeso(room.securityDeposit)}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-faint)', marginTop: 2 }}>{amenityList(room).join(', ') || 'No amenities listed'}</p>
                  </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label style={{ ...smallButtonStyle, cursor: 'pointer' }}>
                      <ImagePlus size={12} /> {photoButtonLabel(room)}
                      <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} disabled={uploadingRoomId !== null || room.photos.length >= 6} onChange={e => handlePhotoChange(room, e)} />
                    </label>
                    <select className="text-input" style={{ width: 150, padding: '6px 10px', fontSize: 12 }} value={room.status} onChange={e => handleStatusChange(room, e.target.value)}>
                      {ROOM_STATUSES.map(s => <option key={s} value={s}>{roomStatusLabel(s)}</option>)}
                    </select>
                    <button style={smallButtonStyle} onClick={() => startEditRoom(property.id, room)} aria-label="Edit room"><Pencil size={12} /></button>
                    <button style={dangerButtonStyle} onClick={() => handleDeleteRoom(room)} aria-label="Delete room"><Trash2 size={12} /></button>
                  </div>
                  {room.photos.length > 0 && (
                    <div className="photo-strip">
                      {room.photos.map((photo, position) => (
                        <div key={photo.id} className="strip-photo">
                          <button type="button" className="photo-button" onClick={() => openPhoto(property, room, position)} aria-label={'View photo ' + (position + 1) + ' of ' + room.roomName}>
                            <img src={photo.url} alt={room.roomName + ' photo ' + (position + 1)} />
                          </button>
                          {position === 0 && <span className="strip-cover">Cover</span>}
                          <div className="strip-actions">
                            {position > 0 && (
                              <button type="button" onClick={() => handleSetCover(room, photo)} aria-label="Make this the cover photo" title="Make cover"><Star size={12} /></button>
                            )}
                            <button type="button" onClick={() => handleDeletePhoto(room, photo)} aria-label="Delete this photo" title="Delete photo"><X size={12} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <PhotoViewer gallery={viewedPhoto} onClose={closePhoto} />
    </>
  );
}
