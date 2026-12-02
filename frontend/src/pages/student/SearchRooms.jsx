import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, MapPin, BedDouble, X } from 'lucide-react';
import { api } from '../../services/api';
import {
  ROOM_TYPES, GENDERS,
  roomTypeLabel, genderLabel, formatPeso, amenityList,
  pageStyle, labelStyle, errorStyle, successStyle, smallButtonStyle,
} from '../../utils/labels';

const emptyFilters = {
  keyword: '',
  minPrice: '',
  maxPrice: '',
  roomType: '',
  gender: '',
  wifi: false,
  aircon: false,
  privateBathroom: false,
  kitchenAccess: false,
  sort: 'priceLow',
};

function tomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

function startingFilters(location) {
  if (location.state && location.state.keyword) {
    return { ...emptyFilters, keyword: location.state.keyword };
  }
  return emptyFilters;
}

export default function SearchRooms() {
  const location = useLocation();
  const [filters, setFilters] = useState(startingFilters(location));
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [booking, setBooking] = useState({ preferredDate: '', timeSlot: '', notes: '' });
  const [bookingError, setBookingError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    searchRooms(filters);
    loadTimeSlots();
  }, []);

  async function loadTimeSlots() {
    try {
      const res = await api.get('/student/appointments/time-slots');
      setTimeSlots(res.data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function searchRooms(currentFilters) {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (currentFilters.keyword.trim() !== '') params.append('keyword', currentFilters.keyword.trim());
    if (currentFilters.minPrice !== '') params.append('minPrice', currentFilters.minPrice);
    if (currentFilters.maxPrice !== '') params.append('maxPrice', currentFilters.maxPrice);
    if (currentFilters.roomType !== '') params.append('roomType', currentFilters.roomType);
    if (currentFilters.gender !== '') params.append('gender', currentFilters.gender);
    if (currentFilters.wifi) params.append('wifi', 'true');
    if (currentFilters.aircon) params.append('aircon', 'true');
    if (currentFilters.privateBathroom) params.append('privateBathroom', 'true');
    if (currentFilters.kitchenAccess) params.append('kitchenAccess', 'true');
    params.append('sort', currentFilters.sort);

    try {
      const res = await api.get('/student/rooms?' + params.toString());
      setRooms(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(e) {
    if (e.target.type === 'checkbox') {
      setFilters({ ...filters, [e.target.name]: e.target.checked });
    } else {
      setFilters({ ...filters, [e.target.name]: e.target.value });
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    if (filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.minPrice) > Number(filters.maxPrice)) {
      setError('Minimum price cannot be higher than maximum price.');
      return;
    }
    searchRooms(filters);
  }

  function handleClear() {
    setFilters(emptyFilters);
    searchRooms(emptyFilters);
  }

  function openBooking(room) {
    setSelectedRoom(room);
    setBooking({ preferredDate: tomorrowDate(), timeSlot: timeSlots[0] || '', notes: '' });
    setBookingError('');
    setSuccess('');
  }

  function closeBooking() {
    setSelectedRoom(null);
  }

  function handleBookingChange(e) {
    setBooking({ ...booking, [e.target.name]: e.target.value });
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    setBookingError('');
    setSending(true);
    try {
      const res = await api.post('/student/appointments', {
        roomId: selectedRoom.id,
        preferredDate: booking.preferredDate,
        timeSlot: booking.timeSlot,
        notes: booking.notes,
      });
      setSuccess(res.message);
      setSelectedRoom(null);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSending(false);
    }
  }

  let resultText = rooms.length + ' rooms found';
  if (rooms.length === 1) {
    resultText = '1 room found';
  }

  return (
    <div style={pageStyle}>
      <h1 style={{ fontSize: 24, fontWeight: 900, color: '#f8fafc' }}>Find a Room</h1>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>Search available rooms near CIT-U and book a viewing.</p>

      {error && <div style={errorStyle}>{error}</div>}
      {success && (
        <div style={successStyle}>
          {success} <Link to="/student/appointments" style={{ color: '#34d399', fontWeight: 700 }}>View my appointments</Link>
        </div>
      )}

      <form onSubmit={handleSearch} className="obsidian-card" style={{ padding: 20, marginBottom: 22, background: '#111726' }}>
        <div style={{ position: 'relative', marginBottom: 14 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input className="slate-input slate-input-icon" name="keyword" value={filters.keyword} onChange={handleFilterChange} placeholder="Search by property name, street address or barangay" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Min Price</label>
            <input className="slate-input" type="number" min="0" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} />
          </div>
          <div>
            <label style={labelStyle}>Max Price</label>
            <input className="slate-input" type="number" min="0" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} />
          </div>
          <div>
            <label style={labelStyle}>Room Type</label>
            <select className="slate-input" name="roomType" value={filters.roomType} onChange={handleFilterChange}>
              <option value="">Any</option>
              {ROOM_TYPES.map(t => <option key={t} value={t}>{roomTypeLabel(t)}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Gender</label>
            <select className="slate-input" name="gender" value={filters.gender} onChange={handleFilterChange}>
              <option value="">Any</option>
              {GENDERS.map(g => <option key={g} value={g}>{genderLabel(g)}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Sort By</label>
            <select className="slate-input" name="sort" value={filters.sort} onChange={handleFilterChange}>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 14, fontSize: 13, color: '#cbd5e1' }}>
          <label><input type="checkbox" name="wifi" checked={filters.wifi} onChange={handleFilterChange} /> Wi-Fi</label>
          <label><input type="checkbox" name="aircon" checked={filters.aircon} onChange={handleFilterChange} /> Aircon</label>
          <label><input type="checkbox" name="privateBathroom" checked={filters.privateBathroom} onChange={handleFilterChange} /> Private Bathroom</label>
          <label><input type="checkbox" name="kitchenAccess" checked={filters.kitchenAccess} onChange={handleFilterChange} /> Kitchen Access</label>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button type="submit" className="btn-emerald" style={{ padding: '10px 18px', fontSize: 13 }}>Search</button>
          <button type="button" style={smallButtonStyle} onClick={handleClear}>Clear Filters</button>
        </div>
      </form>

      {selectedRoom && (
        <form onSubmit={handleBookingSubmit} className="obsidian-card" style={{ padding: 20, marginBottom: 22, background: '#111726', border: '1px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: '#f8fafc' }}>Book a Viewing: {selectedRoom.propertyName} | {selectedRoom.roomName}</h2>
            <button type="button" style={smallButtonStyle} onClick={closeBooking}><X size={14} /></button>
          </div>
          {bookingError && <div style={errorStyle}>{bookingError}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div>
              <label style={labelStyle}>Preferred Date</label>
              <input className="slate-input" type="date" name="preferredDate" min={tomorrowDate()} value={booking.preferredDate} onChange={handleBookingChange} required />
            </div>
            <div>
              <label style={labelStyle}>Time Slot</label>
              <select className="slate-input" name="timeSlot" value={booking.timeSlot} onChange={handleBookingChange} required>
                {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle}>Notes for the Landlord (optional)</label>
            <textarea className="slate-input" name="notes" rows={2} maxLength={500} value={booking.notes} onChange={handleBookingChange} placeholder="e.g., I will come with my parent." />
          </div>
          <button type="submit" disabled={sending} className="btn-emerald" style={{ padding: '10px 18px', fontSize: 13, marginTop: 14 }}>
            {sending && 'Sending...'}
            {!sending && 'Send Viewing Request'}
          </button>
        </form>
      )}

      {loading && <p style={{ color: '#94a3b8' }}>Searching rooms...</p>}

      {!loading && (
        <>
          <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 12 }}>{resultText}</p>
          {rooms.length === 0 && (
            <div className="obsidian-card" style={{ padding: 32, textAlign: 'center', background: '#111726' }}>
              <p style={{ color: '#94a3b8', fontSize: 14 }}>No available rooms match your search. Try removing some filters.</p>
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {rooms.map(room => (
              <div key={room.id} className="obsidian-card" style={{ padding: 18, background: '#111726', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: '#f8fafc' }}>{room.propertyName}</h3>
                  <span className="pill-badge pill-emerald">{genderLabel(room.genderRestriction)}</span>
                </div>
                <p style={{ fontSize: 12.5, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {room.address}, {room.barangay}</p>
                <p style={{ fontSize: 13, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 4 }}><BedDouble size={14} /> {room.roomName} | {roomTypeLabel(room.roomType)} | {room.vacantSlots} of {room.capacity} slots vacant</p>
                <p style={{ fontSize: 18, fontWeight: 900, color: '#10b981' }}>{formatPeso(room.monthlyRate)} <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>/ month</span></p>
                <p style={{ fontSize: 12, color: '#64748b' }}>Deposit: {formatPeso(room.securityDeposit)} | Curfew: {room.curfewPolicy || 'None'}</p>
                <p style={{ fontSize: 12, color: '#64748b' }}>{amenityList(room).join(', ') || 'No amenities listed'}</p>
                {room.description && <p style={{ fontSize: 12.5, color: '#94a3b8' }}>{room.description}</p>}
                {room.houseRules && <p style={{ fontSize: 12, color: '#64748b' }}>Rules: {room.houseRules}</p>}
                <p style={{ fontSize: 12, color: '#64748b' }}>Landlord: {room.landlordName} | {room.landlordPhone}</p>
                <button className="btn-emerald" style={{ padding: '9px 14px', fontSize: 13, marginTop: 6 }} onClick={() => openBooking(room)}>Book a Viewing</button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
