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

export function studentGenderLabel(gender) {
  if (gender === 'MALE') return 'Male';
  if (gender === 'FEMALE') return 'Female';
  return 'Not set';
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
  if (status === 'AVAILABLE' || status === 'CONFIRMED') return 'badge badge-green';
  if (status === 'PENDING' || status === 'UNDER_MAINTENANCE') return 'badge badge-gold';
  if (status === 'COMPLETED') return 'badge badge-blue';
  return 'badge badge-red';
}

export function verificationLabel(status) {
  if (status === 'APPROVED') return 'Verified';
  if (status === 'REJECTED') return 'Rejected';
  if (status === 'NEEDS_RESUBMISSION') return 'Needs resubmission';
  return 'Pending review';
}

export function verificationPillClass(status) {
  if (status === 'APPROVED') return 'badge badge-green';
  if (status === 'REJECTED') return 'badge badge-red';
  if (status === 'NEEDS_RESUBMISSION') return 'badge badge-blue';
  return 'badge badge-gold';
}

export function roomPhotoUrls(room) {
  const urls = [];
  for (const photo of room.photos || []) {
    urls.push(photo.url);
  }
  if (urls.length === 0 && room.photoUrl) {
    urls.push(room.photoUrl);
  }
  return urls;
}

export function countLabel(count, singular, plural) {
  if (count === 1) {
    return count + ' ' + singular;
  }
  return count + ' ' + plural;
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

export const pageStyle = { maxWidth: 1100, margin: '0 auto', padding: '28px 24px 48px' };
export const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 6 };
export const errorStyle = { marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid rgba(180, 35, 24, 0.25)', color: 'var(--danger)', fontSize: 13.5 };
export const successStyle = { marginBottom: 16, padding: '12px 14px', borderRadius: 10, background: 'var(--success-soft)', border: '1px solid rgba(47, 107, 26, 0.25)', color: 'var(--success)', fontSize: 13.5 };
export const smallButtonStyle = { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 999, background: 'var(--white)', border: '1px solid var(--line-strong)', color: 'var(--ink-soft)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' };
export const dangerButtonStyle = { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '7px 14px', borderRadius: 999, background: 'var(--white)', border: '1px solid rgba(180, 35, 24, 0.35)', color: 'var(--danger)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' };
