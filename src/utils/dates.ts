import { Marked, Renderer } from 'marked';
import type { AppointmentItem, BillRepeat, TaskPriority } from '../types';

export function uid(prefix = ''): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 12)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return prefix ? `${prefix}-${rand}` : rand;
}

export function todayStr(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return todayStr(dt);
}

export function toDateTime(day: string, time: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  const [hh, mm] = (time || '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
}

export function addMinutes(dt: Date, mins: number): Date {
  return new Date(dt.getTime() + mins * 60000);
}

export function formatTime(timeOrDate: string | Date): string {
  if (timeOrDate instanceof Date) {
    return `${String(timeOrDate.getHours()).padStart(2, '0')}:${String(timeOrDate.getMinutes()).padStart(2, '0')}`;
  }
  return timeOrDate || '';
}

export function formatDay(day: string): string {
  if (!day) return '';
  const t = todayStr();
  if (day === t) return 'Today';
  if (day === addDays(t, 1)) return 'Tomorrow';
  if (day === addDays(t, -1)) return 'Yesterday';
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDuration(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h} h ${rem} min` : `${h} h`;
}

// XO allows half again (1.5x) on every task time guess.
export function allowMinutes(estMinutes: number | null): number | null {
  if (!estMinutes || estMinutes <= 0) return null;
  return Math.ceil(estMinutes * 1.5);
}

export function apptTimes(appt: Pick<AppointmentItem, 'date' | 'time' | 'travel' | 'prep'>) {
  const start = toDateTime(appt.date, appt.time);
  const leave = addMinutes(start, -(Number(appt.travel) || 0));
  const ready = addMinutes(leave, -(Number(appt.prep) || 0));
  return { start, leave, ready };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

export function nextBillDueDate(due: string, repeat: BillRepeat): string {
  if (!due || repeat === 'none') return due;
  const [y, m, d] = due.split('-').map(Number);
  if (repeat === 'weekly') return addDays(due, 7);
  if (repeat === 'fortnightly') return addDays(due, 14);
  if (repeat === 'monthly') return todayStr(new Date(y, m, d));
  if (repeat === 'quarterly') return todayStr(new Date(y, m + 2, d));
  if (repeat === 'yearly') return todayStr(new Date(y + 1, m - 1, d));
  return due;
}

export function greetingPeriod(now = new Date()): 'morning' | 'afternoon' | 'evening' {
  const h = now.getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}

export function googleCalendarUrl(appt: AppointmentItem): string {
  const start = toDateTime(appt.date, appt.time);
  const end = addMinutes(start, 60);
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: appt.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: appt.place || '',
    details: appt.notes || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// Parses XO quick-add strings like "Call the bank friday !high 20m"
export function parseQuickTask(raw: string): {
  title: string;
  priority: TaskPriority;
  estMinutes: number | null;
  due: string;
} {
  let text = raw.trim();
  let priority: TaskPriority = 'normal';
  let estMinutes: number | null = null;
  let due = '';

  const prioMatch = text.match(/(?:^|\s)!(high|normal|low)\b/i);
  if (prioMatch) {
    priority = prioMatch[1].toLowerCase() as TaskPriority;
    text = text.replace(prioMatch[0], ' ');
  }

  const durMatch = text.match(/(?:^|\s)(\d+)\s*(m|min|mins|h|hr|hrs)\b/i);
  if (durMatch) {
    const val = Number(durMatch[1]);
    const unit = durMatch[2].toLowerCase();
    estMinutes = unit.startsWith('h') ? val * 60 : val;
    text = text.replace(durMatch[0], ' ');
  }

  const today = todayStr();
  const dayWords: Array<[RegExp, () => string]> = [
    [/(?:^|\s)today\b/i, () => today],
    [/(?:^|\s)tomorrow\b/i, () => addDays(today, 1)],
    [/(?:^|\s)(sun|sunday)\b/i, () => nextWeekday(today, 0)],
    [/(?:^|\s)(mon|monday)\b/i, () => nextWeekday(today, 1)],
    [/(?:^|\s)(tue|tues|tuesday)\b/i, () => nextWeekday(today, 2)],
    [/(?:^|\s)(wed|wednesday)\b/i, () => nextWeekday(today, 3)],
    [/(?:^|\s)(thu|thur|thurs|thursday)\b/i, () => nextWeekday(today, 4)],
    [/(?:^|\s)(fri|friday)\b/i, () => nextWeekday(today, 5)],
    [/(?:^|\s)(sat|saturday)\b/i, () => nextWeekday(today, 6)],
  ];
  for (const [re, resolver] of dayWords) {
    const m = text.match(re);
    if (m) {
      due = resolver();
      text = text.replace(m[0], ' ');
      break;
    }
  }

  return {
    title: text.replace(/\s+/g, ' ').trim(),
    priority,
    estMinutes,
    due,
  };
}

function nextWeekday(fromDay: string, targetDow: number): string {
  for (let i = 1; i <= 7; i++) {
    const candidate = addDays(fromDay, i);
    const [y, m, d] = candidate.split('-').map(Number);
    if (new Date(y, m - 1, d).getDay() === targetDow) return candidate;
  }
  return addDays(fromDay, 1);
}

// Safe Markdown renderer matching XO's static/js/markdown.js (raw HTML escaped, images shown as links)
const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;

const markedInstance = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html({ text }) {
      return esc(text);
    },
    image({ href, title, text }) {
      const label = esc(text || href || '');
      if (!SAFE_URL.test(href || '')) return label;
      return `<a href="${esc(href || '')}"${title ? ` title="${esc(title)}"` : ''} target="_blank" rel="noopener noreferrer">${label}</a>`;
    },
    link(token) {
      if (!SAFE_URL.test(token.href || '')) return esc(token.text || token.href || '');
      const html = Renderer.prototype.link.call(this, token);
      return html.replace(/^<a /, '<a target="_blank" rel="noopener noreferrer" ');
    },
  },
});

export function renderMarkdownHtml(md: string): string {
  return markedInstance.parse(String(md ?? ''), { async: false }) as string;
}
