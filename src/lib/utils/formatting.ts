export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(price);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatOrderNumber(orderNumber: string): string {
  return orderNumber;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getDayName(dayIndex: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayIndex] ?? '';
}

export function isStoreOpen(
  hours: Array<{ day_of_week: number; type: string; open_time: string; close_time: string; is_closed: boolean }>,
  type: 'collection' | 'delivery'
): boolean {
  const now = new Date();
  const dayIndex = now.getDay();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const todayHours = hours.filter((h) => h.day_of_week === dayIndex && h.type === type);

  for (const h of todayHours) {
    if (h.is_closed) continue;
    const [openH, openM] = h.open_time.split(':').map(Number);
    const [closeH, closeM] = h.close_time.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    let closeMinutes = closeH * 60 + closeM;
    // Handle overnight hours (close after midnight)
    if (closeMinutes <= openMinutes) closeMinutes += 24 * 60;

    if (currentTime >= openMinutes && currentTime < closeMinutes) return true;
  }

  return false;
}
