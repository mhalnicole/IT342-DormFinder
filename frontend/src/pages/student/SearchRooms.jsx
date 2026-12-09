import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, MapPin, BedDouble, X, ShieldCheck, Images, Map as MapIcon } from 'lucide-react';
import { api } from '../../services/api';
import Pagination from '../../components/Pagination';
import PageHero from '../../components/PageHero';
import PropertyMap from '../../components/PropertyMap';
import PhotoViewer from '../../components/PhotoViewer';
import {
  ROOM_TYPES, GENDERS,
  roomTypeLabel, genderLabel, formatPeso, amenityList, roomPhotoUrls,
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

function cardDelay(index) {
  let position = index;
  if (position > 8) {
    position = 8;
  }
  return (position * 45) + 'ms';
}

export default function SearchRooms() {
  const location = useLocation();
  const [filters, setFilters] = useState(startingFilters(location));
  const [rooms, setRooms] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState(startingFilters(location));
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRooms, setTotalRooms] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [timeSlots, setTimeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [booking, setBooking] = useState({ preferredDate: '', timeSlot: '', notes: '' });
  const [bookingError, setBookingError] = useState('');
  const [viewedPhoto, setViewedPhoto] = useState(null);
  const bookingFormRef = useRef(null);
  const [sending, setSending] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [mapRooms, setMapRooms] = useState([]);

  useEffect(() => {
    searchRooms(filters, 0);
  }, []);

  useEffect(() => {
    if (selectedRoom && bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedRoom]);

  function openPhoto(room) {
    setViewedPhoto({ photos: roomPhotoUrls(room), startIndex: 0, title: room.propertyName + ' | ' + room.roomName });
  }

  function closePhoto() {
    setViewedPhoto(null);
  }

  async function loadFreeSlots(roomId, date) {
    setTimeSlots([]);
    setLoadingSlots(true);
    try {
      const res = await api.get('/student/appointments/time-slots?roomId=' + roomId + '&date=' + date);
      setTimeSlots(res.data);
      let firstSlot = '';
      if (res.data.length > 0) {
        firstSlot = res.data[0];
      }
      setBooking(current => ({ ...current, preferredDate: date, timeSlot: firstSlot }));
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setLoadingSlots(false);
    }
  }

  function buildParams(currentFilters) {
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
    return params;
  }

  async function searchRooms(currentFilters, pageNumber) {
    setLoading(true);
    setError('');
    setAppliedFilters(currentFilters);
    const params = buildParams(currentFilters);
    params.append('page', pageNumber);
    const mapParams = buildParams(currentFilters);
    mapParams.append('page', 0);
    mapParams.append('size', 50);

    try {
      const res = await api.get('/student/rooms?' + params.toString());
      const mapRes = await api.get('/student/rooms?' + mapParams.toString());
      setMapRooms(mapRes.data.content);
      setRooms(res.data.content);
      setPage(res.data.page);
      setTotalPages(res.data.totalPages);
      setTotalRooms(res.data.totalElements);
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
    searchRooms(filters, 0);
  }

  function handleClear() {
    setFilters(emptyFilters);
    searchRooms(emptyFilters, 0);
  }

  function handlePageChange(newPage) {
    searchRooms(appliedFilters, newPage);
    window.scrollTo(0, 0);
  }

  function openBooking(room) {
    setSelectedRoom(room);
    setBooking({ preferredDate: tomorrowDate(), timeSlot: '', notes: '' });
    setBookingError('');
    setSuccess('');
    loadFreeSlots(room.id, tomorrowDate());
  }

  function closeBooking() {
    setSelectedRoom(null);
  }

  function handleBookingChange(e) {
    setBooking({ ...booking, [e.target.name]: e.target.value });
    if (e.target.name === 'preferredDate' && e.target.value) {
      setBookingError('');
      loadFreeSlots(selectedRoom.id, e.target.value);
    }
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

  function hasPin(room) {
    return room.latitude !== null && room.latitude !== undefined && room.longitude !== null && room.longitude !== undefined;
  }

  function resultPoints() {
    const points = [];
    const seenProperties = [];
    for (const room of mapRooms) {
      if (hasPin(room) && !seenProperties.includes(room.propertyId)) {
        seenProperties.push(room.propertyId);
        points.push({ id: room.propertyId, latitude: room.latitude, longitude: room.longitude, label: room.propertyName });
      }
    }
    return points;
  }

  function resultMapKey() {
    return mapRooms.map(room => room.id).join('-');
  }

  function selectedRoomPoints() {
    if (!selectedRoom || !hasPin(selectedRoom)) {
      return [];
    }
    return [{ id: selectedRoom.propertyId, latitude: selectedRoom.latitude, longitude: selectedRoom.longitude, label: selectedRoom.propertyName }];
  }

  function toggleMap() {
    setShowMap(!showMap);
  }

  function mapButtonLabel() {
    if (showMap) {
      return 'Hide Map';
    }
    return 'Show Map';
  }

  let resultText = totalRooms + ' rooms found';
  if (totalRooms === 1) {
    resultText = '1 room found';
  }

  return (
    <>
      <form onSubmit={handleSearch}>
        <PageHero centered title="Find your room near CIT-U">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, maxWidth: 560, margin: '0 auto', background: 'var(--white)', borderRadius: 999, padding: 6 }}>
            <Search size={18} style={{ marginLeft: 12, color: 'var(--text-faint)', flexShrink: 0 }} />
            <input
              name="keyword"
              value={filters.keyword}
              onChange={handleFilterChange}
              placeholder="e.g. Sambag, Tisa"
              aria-label="Search rooms"
              style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontSize: 14.5, padding: '8px 4px', background: 'transparent', color: 'var(--ink)', fontFamily: 'inherit' }}
            />
            <button type="submit" className="btn-gold" style={{ padding: '10px 22px', fontSize: 14 }}>Search</button>
          </div>
        </PageHero>

        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 24px 0' }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
              <div>
                <label style={labelStyle}>Min price</label>
                <input className="text-input" type="number" min="0" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} placeholder="0" />
              </div>
              <div>
                <label style={labelStyle}>Max price</label>
                <input className="text-input" type="number" min="0" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} placeholder="5000" />
              </div>
              <div>
                <label style={labelStyle}>Room type</label>
                <select className="text-input" name="roomType" value={filters.roomType} onChange={handleFilterChange}>
                  <option value="">Any</option>
                  {ROOM_TYPES.map(t => <option key={t} value={t}>{roomTypeLabel(t)}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Gender</label>
                <select className="text-input" name="gender" value={filters.gender} onChange={handleFilterChange}>
                  <option value="">Any</option>
                  {GENDERS.map(g => <option key={g} value={g}>{genderLabel(g)}</option>)}
                </select>
              </div>
              <div className="filter-wide">
                <label style={labelStyle}>Sort by</label>
                <select className="text-input" name="sort" value={filters.sort} onChange={handleFilterChange}>
                  <option value="priceLow">Lowest price first</option>
                  <option value="priceHigh">Highest price first</option>
                  <option value="nearest">Nearest to CIT-U</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13.5, color: 'var(--ink-soft)' }}>
                <label><input type="checkbox" name="wifi" checked={filters.wifi} onChange={handleFilterChange} /> Wi-Fi</label>
                <label><input type="checkbox" name="aircon" checked={filters.aircon} onChange={handleFilterChange} /> Aircon</label>
                <label><input type="checkbox" name="privateBathroom" checked={filters.privateBathroom} onChange={handleFilterChange} /> Private Bathroom</label>
                <label><input type="checkbox" name="kitchenAccess" checked={filters.kitchenAccess} onChange={handleFilterChange} /> Kitchen Access</label>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" style={smallButtonStyle} onClick={handleClear}>Clear Filters</button>
                <button type="submit" className="btn-primary" style={{ padding: '8px 18px', fontSize: 13 }}>Apply Filters</button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <div style={pageStyle}>
        {error && <div style={errorStyle}>{error}</div>}
        {success && (
          <div style={successStyle}>
            {success} <Link to="/student/appointments" style={{ color: 'var(--success)', fontWeight: 700 }}>View my appointments</Link>
          </div>
        )}

        {selectedRoom && (
          <form ref={bookingFormRef} onSubmit={handleBookingSubmit} className="card rise-in" style={{ padding: 22, marginBottom: 22, border: '1px solid var(--maroon)', scrollMarginTop: 90 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink)' }}>Book a viewing: {selectedRoom.propertyName} | {selectedRoom.roomName}</h2>
              <button type="button" style={smallButtonStyle} onClick={closeBooking} aria-label="Close booking form"><X size={14} /></button>
            </div>
            {bookingError && <div style={errorStyle}>{bookingError}</div>}
            {hasPin(selectedRoom) && (
              <div style={{ marginBottom: 14 }}>
                <PropertyMap key={selectedRoom.id} points={selectedRoomPoints()} height={220} />
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>{selectedRoom.address}, {selectedRoom.barangay} | {selectedRoom.distanceKm} km from CIT-U</p>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
              <div>
                <label style={labelStyle}>Preferred date</label>
                <input className="text-input" type="date" name="preferredDate" min={tomorrowDate()} value={booking.preferredDate} onChange={handleBookingChange} required />
              </div>
              <div>
                <label style={labelStyle}>Time slot</label>
                <select className="text-input" name="timeSlot" value={booking.timeSlot} onChange={handleBookingChange} required>
                  {timeSlots.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </div>
            </div>
            {!loadingSlots && timeSlots.length === 0 && booking.preferredDate && (
              <p style={{ fontSize: 13, color: 'var(--danger)', marginTop: 10 }}>
                All time slots on this date are already booked. Please choose another date.
              </p>
            )}
            <div style={{ marginTop: 12 }}>
              <label style={labelStyle}>Notes for the landlord (optional)</label>
              <textarea className="text-input" name="notes" rows={2} maxLength={500} value={booking.notes} onChange={handleBookingChange} placeholder="I will come with my parent." />
            </div>
            <button type="submit" disabled={sending || loadingSlots || timeSlots.length === 0} className="btn-primary" style={{ padding: '10px 20px', fontSize: 13.5, marginTop: 14 }}>
              {sending && 'Sending...'}
              {!sending && 'Send Viewing Request'}
            </button>
          </form>
        )}

        {loading && <p style={{ color: 'var(--text-muted)' }}>Searching rooms...</p>}

        {!loading && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-soft)' }}>{resultText}</p>
              {rooms.length > 0 && (
                <button type="button" style={smallButtonStyle} onClick={toggleMap}><MapIcon size={13} /> {mapButtonLabel()}</button>
              )}
            </div>
            {showMap && rooms.length > 0 && (
              <div className="map-reveal" style={{ marginBottom: 18 }}>
                <PropertyMap key={resultMapKey()} points={resultPoints()} height={340} />
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>Maroon dots are all the places that match your search. The gold dot is CIT-U.</p>
              </div>
            )}
            {rooms.length === 0 && (
              <div className="card" style={{ padding: 36, textAlign: 'center' }}>
                <p style={{ color: 'var(--ink-soft)', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>No rooms match your search</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>Try a nearby barangay or remove some filters.</p>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
              {rooms.map((room, index) => (
                <div key={room.id} className="card card-hover rise-in" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', animationDelay: cardDelay(index) }}>
                  <div style={{ height: 160, background: 'var(--surface-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    {room.photoUrl && (
                      <button type="button" className="photo-button" onClick={() => openPhoto(room)} aria-label={'View photo of ' + room.roomName}>
                        <img src={room.photoUrl} alt={room.roomName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    )}
                    {!room.photoUrl && <BedDouble size={34} color="var(--line-strong)" />}
                    {roomPhotoUrls(room).length > 1 && (
                      <span className="photo-count"><Images size={12} /> {roomPhotoUrls(room).length} photos</span>
                    )}
                    <span className="badge badge-gold" style={{ position: 'absolute', top: 12, left: 12 }}>{genderLabel(room.genderRestriction)}</span>
                    <span className="badge badge-green" style={{ position: 'absolute', top: 12, right: 12, pointerEvents: 'none' }}><ShieldCheck size={12} /> Verified</span>
                  </div>
                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <h3 style={{ fontSize: 16.5, fontWeight: 800, color: 'var(--ink)' }}>{room.propertyName}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} /> {room.address}, {room.barangay}</p>
                    {hasPin(room) && <span className="badge badge-gold" style={{ alignSelf: 'flex-start' }}>{room.distanceKm} km from CIT-U</span>}
                    <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{room.roomName} | {roomTypeLabel(room.roomType)} | {room.vacantSlots} of {room.capacity} slots vacant</p>
                    <p style={{ fontSize: 20, fontWeight: 800, color: 'var(--maroon)', marginTop: 4 }}>{formatPeso(room.monthlyRate)} <span style={{ fontSize: 12.5, color: 'var(--text-faint)', fontWeight: 600 }}>/ month</span></p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>Deposit: {formatPeso(room.securityDeposit)} | Curfew: {room.curfewPolicy || 'None'}</p>
                    <p style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>{amenityList(room).join(', ') || 'No amenities listed'}</p>
                    {room.description && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{room.description}</p>}
                    {room.houseRules && <p style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>Rules: {room.houseRules}</p>}
                    <p style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>Landlord: {room.landlordName} | {room.landlordPhone}</p>
                    <button className="btn-primary" style={{ padding: '10px 14px', fontSize: 13.5, marginTop: 'auto' }} onClick={() => openBooking(room)}>Book a Viewing</button>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
          </>
        )}
      </div>
      <PhotoViewer gallery={viewedPhoto} onClose={closePhoto} />
    </>
  );
}
