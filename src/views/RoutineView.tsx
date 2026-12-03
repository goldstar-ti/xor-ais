import React, { useMemo, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { RoutineItem, RoutineType } from '../types';
import { addDays, todayStr } from '../utils/dates';

const TYPE_LABELS: Record<RoutineType, string> = {
  meal: 'Meal',
  water: 'Water',
  medication: 'Medication',
  sleep: 'Sleep',
  other: 'Other',
};

export function RoutineView() {
  const { state, isTicked, setTick, saveRoutine, deleteRoutine, notify } = useStore();
  const today = todayStr();

  const [editing, setEditing] = useState<RoutineItem | null>(null);
  const [creating, setCreating] = useState(false);

  const lastSevenDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)),
    [today],
  );

  const sorted = useMemo(
    () => [...state.routines].sort((a, b) => a.time.localeCompare(b.time)),
    [state.routines],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Routine</h1>
          <p className="text-sm text-muted">
            Each item waits on Today for a tick. The dots show the last seven days.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add item</span>
        </button>
      </header>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted py-6">No routine yet. Add meals first.</p>
      ) : (
        <ul className="divide-y divide-line border-t border-b border-line">
          {sorted.map((item) => {
            const tickedToday = isTicked(item.id, today);
            const count7 = lastSevenDays.filter((d) => isTicked(item.id, d)).length;
            return (
              <li key={item.id} className="flex items-center gap-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setTick(item.id, !tickedToday, today)}
                  aria-label={`Tick ${item.label} for today`}
                  aria-pressed={tickedToday}
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                    tickedToday ? 'border-leaf bg-leaf text-leaf-ink' : 'border-line bg-surface hover:border-leaf'
                  }`}
                >
                  {tickedToday && <Check className="h-3.5 w-3.5" />}
                </button>

                <span className="w-14 shrink-0 font-mono text-xs text-muted tabular-nums">{item.time}</span>

                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="min-w-0 flex-1 text-left cursor-pointer group"
                >
                  <div className="text-sm font-medium text-ink group-hover:text-leaf transition-colors">
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-xs text-muted tabular-nums">
                    {TYPE_LABELS[item.type]}
                    {!item.active ? ' · Reminder off' : ''}
                    <span> · Ticked {count7} of the last 7 days</span>
                  </div>
                </button>

                <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-label={`Ticked ${count7} of 7 days`}>
                  {lastSevenDays.map((day) => {
                    const hit = isTicked(item.id, day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setTick(item.id, !hit, day)}
                        title={`${day}: ${hit ? 'Ticked' : 'Not ticked'}`}
                        aria-label={`${item.label} on ${day}: ${hit ? 'ticked' : 'not ticked'}`}
                        className={`h-3 w-3 rounded-full border transition-colors cursor-pointer ${
                          hit ? 'border-leaf bg-leaf' : 'border-line bg-surface hover:border-leaf'
                        }`}
                      />
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {(editing || creating) && (
        <RoutineModal
          item={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={(draft) => {
            saveRoutine(draft);
            setEditing(null);
            setCreating(false);
            notify(editing ? 'Routine updated' : 'Routine item added', 'good');
          }}
          onDelete={
            editing
              ? () => {
                  deleteRoutine(editing.id);
                  setEditing(null);
                  notify('Routine item deleted');
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

interface RoutineModalProps {
  item: RoutineItem | null;
  onClose: () => void;
  onSave: (draft: Omit<RoutineItem, 'id'> & { id?: string }) => void;
  onDelete?: () => void;
}

function RoutineModal({ item, onClose, onSave, onDelete }: RoutineModalProps) {
  const [label, setLabel] = useState(item?.label || '');
  const [time, setTime] = useState(item?.time || '09:00');
  const [type, setType] = useState<RoutineType>(item?.type || 'meal');
  const [active, setActive] = useState(item?.active ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !time) return;
    onSave({ id: item?.id, label: label.trim(), time, type, active });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={item ? 'Edit routine item' : 'Add routine item'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{item ? 'Edit routine item' : 'Add routine item'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-ink p-1 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 p-5 text-sm">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Name</span>
            <input
              type="text"
              required
              autoFocus
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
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
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Kind</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as RoutineType)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
              >
                <option value="meal">Meal</option>
                <option value="water">Water</option>
                <option value="medication">Medication</option>
                <option value="sleep">Sleep</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-[var(--leaf)]" />
            <span className="text-xs text-ink">Show on Today&rsquo;s timeline</span>
          </label>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5">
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
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
