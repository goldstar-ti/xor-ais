import React, { useMemo, useState } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { AppointmentItem } from '../types';
import { apptTimes, formatDay, formatTime, googleCalendarUrl, todayStr } from '../utils/dates';

export function DiaryView() {
  const { state, saveAppointment, deleteAppointment, notify } = useStore();
  const today = todayStr();

  const [editing, setEditing] = useState<AppointmentItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [showPast, setShowPast] = useState(false);

  const upcoming = useMemo(
    () =>
      state.appointments
        .filter((a) => a.date >= today)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [state.appointments, today],
  );

  const past = useMemo(
    () =>
      state.appointments
        .filter((a) => a.date < today)
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)),
    [state.appointments, today],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Diary</h1>
          <p className="text-sm text-muted">Appointments with get-ready and leave buffer times.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add appointment</span>
        </button>
      </header>

      {upcoming.length === 0 ? (
        <p className="text-sm text-muted py-6">
          No appointments ahead. Add the next one as soon as it is booked.
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-b border-line">
          {upcoming.map((appt) => {
            const { ready, leave } = apptTimes(appt);
            return (
              <li key={appt.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
                <button
                  type="button"
                  onClick={() => setEditing(appt)}
                  className="min-w-0 flex-1 text-left cursor-pointer group"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-medium text-ink tabular-nums shrink-0">
                      {formatDay(appt.date)} · {appt.time}
                    </span>
                    <span className="text-sm font-semibold text-ink group-hover:text-leaf transition-colors">
                      {appt.title}
                    </span>
                    {appt.court && <span className="text-xs font-semibold text-ochre">Court</span>}
                  </div>
                  <div className="mt-1 text-xs text-muted tabular-nums">
                    {[
                      appt.prep > 0 ? `get ready ${formatTime(ready)}` : '',
                      appt.travel > 0 ? `leave ${formatTime(leave)}` : '',
                      appt.place,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {appt.notes && <p className="mt-1 text-xs text-muted">{appt.notes}</p>}
                </button>
                <a
                  href={googleCalendarUrl(appt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-leaf hover:underline whitespace-nowrap shrink-0"
                >
                  <span>To calendar</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {past.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowPast((v) => !v)}
            className="text-xs font-medium text-muted hover:text-ink cursor-pointer"
          >
            {showPast ? 'Hide' : 'Show'} past appointments ({past.length})
          </button>
          {showPast && (
            <ul className="divide-y divide-line border-t border-line">
              {past.map((appt) => (
                <li key={appt.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => setEditing(appt)}
                    className="flex w-full items-baseline justify-between gap-3 text-left text-sm text-muted hover:text-ink cursor-pointer"
                  >
                    <span>{appt.title}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {appt.date} · {appt.time}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {(editing || creating) && (
        <AppointmentModal
          appt={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={(draft) => {
            saveAppointment(draft);
            setEditing(null);
            setCreating(false);
            notify(editing ? 'Appointment updated' : 'Appointment added', 'good');
          }}
          onDelete={
            editing
              ? () => {
                  deleteAppointment(editing.id);
                  setEditing(null);
                  notify('Appointment deleted');
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

interface AppointmentModalProps {
  appt: AppointmentItem | null;
  onClose: () => void;
  onSave: (draft: Omit<AppointmentItem, 'id'> & { id?: string }) => void;
  onDelete?: () => void;
}

function AppointmentModal({ appt, onClose, onSave, onDelete }: AppointmentModalProps) {
  const [title, setTitle] = useState(appt?.title || '');
  const [date, setDate] = useState(appt?.date || todayStr());
  const [time, setTime] = useState(appt?.time || '10:00');
  const [place, setPlace] = useState(appt?.place || '');
  const [travel, setTravel] = useState(String(appt?.travel ?? 20));
  const [prep, setPrep] = useState(String(appt?.prep ?? 15));
  const [court, setCourt] = useState(Boolean(appt?.court));
  const [notes, setNotes] = useState(appt?.notes || '');

  const preview = useMemo(() => {
    if (!date || !time) return null;
    return apptTimes({ date, time, travel: Number(travel) || 0, prep: Number(prep) || 0 });
  }, [date, time, travel, prep]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !time) return;
    onSave({
      id: appt?.id,
      title: title.trim(),
      date,
      time,
      place: place.trim(),
      travel: Math.max(0, Number(travel) || 0),
      prep: Math.max(0, Number(prep) || 0),
      court,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={appt ? 'Edit appointment' : 'Add appointment'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{appt ? 'Edit appointment' : 'Add appointment'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-ink p-1 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">What</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Date</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Time</span>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Where</span>
            <input
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Get ready (min)</span>
              <input
                type="number"
                min={0}
                max={240}
                value={prep}
                onChange={(e) => setPrep(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Travel (min)</span>
              <input
                type="number"
                min={0}
                max={240}
                value={travel}
                onChange={(e) => setTravel(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
          </div>

          {preview && (Number(prep) > 0 || Number(travel) > 0) && (
            <p className="text-xs text-muted tabular-nums">
              Get ready at {formatTime(preview.ready)} · Leave at {formatTime(preview.leave)}
            </p>
          )}

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={court} onChange={(e) => setCourt(e.target.checked)} className="h-4 w-4 accent-[var(--leaf)]" />
            <span className="text-xs text-ink">Court date (also shown under Duties)</span>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          {onDelete ? (
            <button type="button" onClick={onDelete} className="text-xs font-medium text-danger hover:underline cursor-pointer">
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="rounded-[var(--radius)] border border-line px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 cursor-pointer">
              Save appointment
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
