export function formatDate(date) {
  if (!date) return '-';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date) {
  if (!date) return '-';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(time) {
  if (!time) return '-';
  if (typeof time === 'string') {
    const parts = time.split(':');
    if (parts.length >= 2) {
      const date = new Date();
      date.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10));
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return time;
  }
  return String(time);
}

const BADGE_MAP = {
  PENDING: 'badge-warning',
  APPROVED: 'badge-success',
  REJECTED: 'badge-danger',
  CANCELLED: 'badge-info',
  PRESENT: 'badge-success',
  ABSENT: 'badge-danger',
  LEAVE: 'badge-warning',
  ACTIVE: 'badge-success',
  INACTIVE: 'badge-danger',
  ON_LEAVE: 'badge-warning',
  ASSIGNED: 'badge-info',
};

export function getStatusBadge(status) {
  return BADGE_MAP[status] || 'badge-info';
}

export function exportToCSV(data, filename) {
  if (!data || data.length === 0) return false;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

export function initials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}
