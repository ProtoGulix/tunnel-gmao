import { getMondayOf, todayIso } from '@/components/planning/planningUtils';

export function getISOWeekString(monday) {
  const d = new Date(monday);
  d.setHours(0, 0, 0, 0);
  const jan4 = new Date(d.getFullYear(), 0, 4);
  const startOfWeek1 = new Date(jan4);
  startOfWeek1.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7));
  const weekNum = Math.round((d - startOfWeek1) / (7 * 86400000)) + 1;
  const year = weekNum >= 52 && d.getMonth() === 0 ? d.getFullYear() - 1
    : weekNum === 1 && d.getMonth() === 11 ? d.getFullYear() + 1
    : d.getFullYear();
  return `${year}-W${String(weekNum).padStart(2, '0')}`;
}

export function mondayFromISOWeek(weekStr) {
  const m = weekStr.match(/^(\d{4})-W(\d{2})$/);
  if (!m) return getMondayOf(todayIso());
  const [, year, week] = m;
  const jan4 = new Date(Number(year), 0, 4);
  const startOfWeek1 = new Date(jan4);
  startOfWeek1.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7));
  const d = new Date(startOfWeek1);
  d.setDate(d.getDate() + (Number(week) - 1) * 7);
  return d.toISOString().slice(0, 10);
}

export function formatSubtitle(monday, friday) {
  const from = new Date(monday).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const to   = new Date(friday).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  return `Planning de la semaine · ${from} – ${to}`;
}

export function getDaysOpen(dateStr) {
  if (!dateStr) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000));
}
