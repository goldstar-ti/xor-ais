import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { WEEKDAYS } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { ObligationSchedule } from '../types';
import { apptTimes, formatDay, formatTime, todayStr } from '../utils/dates';

export function DutiesView() {
  const {
    state,
    saveAppointment,
    saveTask,
    toggleTaskDone,
    saveObligation,
    deleteObligation,
    saveReport,
    deleteReport,
    isTicked,
    setTick,
    notify,
  } = useStore();
  const today = todayStr();

  const [courtTaskInput, setCourtTaskInput] = useState('');
  const [modal, setModal] = useState<'court' | 'condition' | 'report' | null>(null);

  const courtDates = useMemo(
    () =>
      state.appointments
        .filter((a) => a.court && a.date >= today)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [state.appointments, today],
  );

  const courtTasks = useMemo(() => state.tasks.filter((t) => t.court), [state.tasks]);

  const handleAddCourtTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courtTaskInput.trim()) return;
    saveTask({
      title: courtTaskInput.trim(),
      firstStep: '',
      priority: 'high',
      status: 'todo',
      done: false,
      due: '',
      today: '',
      estMinutes: null,
      tags: ['Admin'],
      place: '',
      focus: '',
      court: true,
      subtasks: [],
      notes: '',
    });
    setCourtTaskInput('');
    notify('Court task added', 'good');
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-line pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Duties</h1>
        <p className="text-sm text-muted">
          These are your own notes. Your bail undertaking, your reporting contact and your lawyer are the authority on
          what applies. When unsure, ask before you act.
        </p>
      </header>

      {/* Court dates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-2">
          <h2 className="text-base font-semibold text-ink">Court dates</h2>
          <button
            type="button"
            onClick={() => setModal('court')}
            className="inline-flex items-center gap-1 text-xs font-medium text-leaf hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add court date</span>
          </button>
        </div>
        {courtDates.length === 0 ? (
          <p className="text-sm text-muted py-2">
            No court dates entered. Add the next one with the court, the time and what to bring.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {courtDates.map((appt) => {
              const { ready, leave } = apptTimes(appt);
              return (
                <li key={appt.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-ink">{appt.title}</span>
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {formatDay(appt.date)} · {appt.time}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted tabular-nums">
                    {[
                      appt.prep > 0 ? `get ready ${formatTime(ready)}` : '',
                      appt.travel > 0 ? `leave ${formatTime(leave)}` : '',
                      appt.place,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {appt.notes && <p className="mt-1 text-xs text-muted">{appt.notes}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Court tasks */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink border-b border-line pb-2">To do for court</h2>
        <form onSubmit={handleAddCourtTask} className="flex gap-2">
          <input
            type="text"
            value={courtTaskInput}
            onChange={(e) => setCourtTaskInput(e.target.value)}
            placeholder="Add a court task..."
            className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={!courtTaskInput.trim()}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2 text-xs font-medium text-leaf hover:border-leaf disabled:opacity-40 cursor-pointer"
          >
            Add
          </button>
        </form>
        {courtTasks.length === 0 ? (
          <p className="text-sm text-muted py-2">
            Nothing outstanding. Add anything your lawyer asks you for the moment they ask.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {courtTasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-2.5">
                <button
                  type="button"
                  onClick={() => toggleTaskDone(t.id)}
                  aria-pressed={t.done}
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer ${
                    t.done ? 'border-leaf bg-leaf text-leaf-ink' : 'border-line bg-surface hover:border-leaf'
                  }`}
                >
                  {t.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <span className={`text-sm ${t.done ? 'line-through text-muted' : 'text-ink'}`}>{t.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Conditions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-2">
          <h2 className="text-base font-semibold text-ink">My conditions</h2>
          <button
            type="button"
            onClick={() => setModal('condition')}
            className="inline-flex items-center gap-1 text-xs font-medium text-leaf hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add condition</span>
          </button>
        </div>
        {state.obligations.length === 0 ? (
          <p className="text-sm text-muted py-2">
            Copy each condition from your paperwork, one per entry, in words you would use yourself.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {state.obligations.map((ob) => {
              const ticked = isTicked(ob.id, today);
              const sched =
                ob.schedule === 'daily'
                  ? `Every day, ${ob.time}`
                  : ob.schedule === 'weekly'
                    ? `Every ${WEEKDAYS[ob.weekday]}, ${ob.time}`
                    : '';
              return (
                <li key={ob.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {ob.schedule === 'daily' && (
                      <button
                        type="button"
                        onClick={() => setTick(ob.id, !ticked, today)}
                        aria-label={`Tick ${ob.text} for today`}
                        aria-pressed={ticked}
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer ${
                          ticked ? 'border-leaf bg-leaf text-leaf-ink' : 'border-line bg-surface hover:border-leaf'
                        }`}
                      >
                        {ticked && <Check className="h-3.5 w-3.5" />}
                      </button>
                    )}
                    <div>
                      <div className="text-sm text-ink">{ob.text}</div>
                      {sched && <div className="mt-0.5 text-xs text-muted tabular-nums">{sched}</div>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteObligation(ob.id)}
                    aria-label="Delete condition"
                    className="text-muted hover:text-danger p-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Reporting record */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-2">
          <h2 className="text-base font-semibold text-ink">Reporting record</h2>
          <button
            type="button"
            onClick={() => setModal('report')}
            className="inline-flex items-center gap-1 text-xs font-medium text-leaf hover:underline cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add record</span>
          </button>
        </div>
        {state.reports.length === 0 ? (
          <p className="text-sm text-muted py-2">Nothing recorded yet. Add a line each time you report something.</p>
        ) : (
          <ul className="divide-y divide-line">
            {state.reports.map((rep) => (
              <li key={rep.id} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <div className="text-xs text-muted tabular-nums">
                    {formatDay(rep.date)} · Told: {rep.who}
                  </div>
                  <p className="mt-1 text-sm text-ink">{rep.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteReport(rep.id)}
                  aria-label="Delete record"
                  className="text-muted hover:text-danger p-1 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {modal === 'court' && (
        <SimpleModal title="Add court date" onClose={() => setModal(null)}>
          <CourtDateForm
            onCancel={() => setModal(null)}
            onSave={(data) => {
              saveAppointment({ ...data, court: true });
              setModal(null);
              notify('Court date added', 'good');
            }}
          />
        </SimpleModal>
      )}
      {modal === 'condition' && (
        <SimpleModal title="Add condition" onClose={() => setModal(null)}>
          <ConditionForm
            onCancel={() => setModal(null)}
            onSave={(data) => {
              saveObligation(data);
              setModal(null);
              notify('Condition added', 'good');
            }}
          />
        </SimpleModal>
      )}
      {modal === 'report' && (
        <SimpleModal title="Add reporting record" onClose={() => setModal(null)}>
          <ReportForm
            onCancel={() => setModal(null)}
            onSave={(data) => {
              saveReport(data);
              setModal(null);
              notify('Record added', 'good');
            }}
          />
        </SimpleModal>
      )}
    </div>
  );
}

function SimpleModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-ink p-1 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function CourtDateForm({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (d: { title: string; date: string; time: string; place: string; travel: number; prep: number; notes: string }) => void;
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState('09:30');
  const [place, setPlace] = useState('');
  const [notes, setNotes] = useState('');
  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onSave({ title: title.trim(), date, time, place: place.trim(), travel: 30, prep: 30, notes: notes.trim() });
      }}
    >
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">Court and matter</span>
        <input required autoFocus value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted">Date</span>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 tabular-nums" />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted">Time</span>
          <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 tabular-nums" />
        </label>
      </div>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">Where</span>
        <input value={place} onChange={(e) => setPlace(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">What to bring</span>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-[var(--radius)] border border-line px-3.5 py-2 text-xs cursor-pointer">Cancel</button>
        <button type="submit" className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink cursor-pointer">Save</button>
      </div>
    </form>
  );
}

function ConditionForm({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (d: { text: string; schedule: ObligationSchedule; weekday: number; time: string }) => void;
}) {
  const [text, setText] = useState('');
  const [schedule, setSchedule] = useState<ObligationSchedule>('none');
  const [weekday, setWeekday] = useState(1);
  const [time, setTime] = useState('10:00');
  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSave({ text: text.trim(), schedule, weekday, time });
      }}
    >
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">Condition</span>
        <textarea required autoFocus rows={2} value={text} onChange={(e) => setText(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
      </label>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">Reminder schedule</span>
        <select value={schedule} onChange={(e) => setSchedule(e.target.value as ObligationSchedule)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2">
          <option value="none">No schedule</option>
          <option value="daily">Every day</option>
          <option value="weekly">Every week</option>
        </select>
      </label>
      {schedule !== 'none' && (
        <div className="grid grid-cols-2 gap-3">
          {schedule === 'weekly' && (
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Weekday</span>
              <select value={weekday} onChange={(e) => setWeekday(Number(e.target.value))} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2">
                {WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>)}
              </select>
            </label>
          )}
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Time</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 tabular-nums" />
          </label>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-[var(--radius)] border border-line px-3.5 py-2 text-xs cursor-pointer">Cancel</button>
        <button type="submit" className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink cursor-pointer">Save</button>
      </div>
    </form>
  );
}

function ReportForm({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (d: { date: string; who: string; summary: string }) => void;
}) {
  const [date, setDate] = useState(todayStr());
  const [who, setWho] = useState('');
  const [summary, setSummary] = useState('');
  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!who.trim() || !summary.trim()) return;
        onSave({ date, who: who.trim(), summary: summary.trim() });
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted">Date</span>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 tabular-nums" />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted">Who you told</span>
          <input required autoFocus value={who} onChange={(e) => setWho(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
        </label>
      </div>
      <label className="block space-y-1">
        <span className="text-xs font-medium text-muted">What you reported</span>
        <textarea required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2" />
      </label>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-[var(--radius)] border border-line px-3.5 py-2 text-xs cursor-pointer">Cancel</button>
        <button type="submit" className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink cursor-pointer">Save</button>
      </div>
    </form>
  );
}
