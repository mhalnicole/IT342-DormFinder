export const ROOM_TYPES = ['SINGLE', 'SHARED', 'BEDSPACE'];
export const GENDERS = ['MALE', 'FEMALE', 'COED'];
export const ROOM_STATUSES = ['AVAILABLE', 'FULLY_OCCUPIED', 'UNDER_MAINTENANCE'];
export const CLASSIFICATIONS = ['Boarding House', 'Dormitory', 'Bedspace', 'Apartment'];

export function roomTypeLabel(type) {
  if (type === 'SINGLE') return 'Single';
  if (type === 'SHARED') return 'Shared';
  if (type === 'BEDSPACE') return 'Bedspace';
  return type;
}

export function genderLabel(gender) {
  if (gender === 'MALE') return 'Male only';
  if (gender === 'FEMALE') return 'Female only';
  if (gender === 'COED') return 'Co-Ed';
  return gender;
}

export function roomStatusLabel(status) {
  if (status === 'AVAILABLE') return 'Available';
  if (status === 'FULLY_OCCUPIED') return 'Fully Occupied';
  if (status === 'UNDER_MAINTENANCE') return 'Under Maintenance';
  return status;
}

export function appointmentStatusLabel(status) {
  if (status === 'PENDING') return 'Pending';
  if (status === 'CONFIRMED') return 'Confirmed';
  if (status === 'CANCELLED') return 'Cancelled';
  if (status === 'COMPLETED') return 'Completed';
  return status;
}

export function statusPillClass(status) {
  if (status === 'AVAILABLE' || status === 'CONFIRMED') return 'pill-badge pill-emerald';
  if (status === 'PENDING' || status === 'UNDER_MAINTENANCE') return 'pill-badge pill-amber';
  if (status === 'COMPLETED') return 'pill-badge pill-blue';
  return 'pill-badge pill-coral';
}

export function formatPeso(amount) {
  return 'PHP ' + Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}

export function amenityList(room) {
  const list = [];
  if (room.wifi) list.push('Wi-Fi');
  if (room.aircon) list.push('Aircon');
  if (room.privateBathroom) list.push('Private Bathroom');
  if (room.kitchenAccess) list.push('Kitchen Access');
  return list;
}

export const pageStyle = { maxWidth: 1100, margin: '0 auto', padding: '32px 20px' };
export const labelStyle = { display: 'block', fontSize: 11, fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 };
export const errorStyle = { marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', fontSize: 13 };
export const successStyle = { marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', fontSize: 13 };
export const smallButtonStyle = { padding: '6px 12px', borderRadius: 8, background: '#182238', border: '1px solid #273656', color: '#cbd5e1', fontSize: 12, fontWeight: 600, cursor: 'pointer' };
export const dangerButtonStyle = { padding: '6px 12px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.35)', color: '#f87171', fontSize: 12, fontWeight: 600, cursor: 'pointer' };
