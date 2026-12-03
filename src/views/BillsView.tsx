import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BillItem, BillRepeat } from '../types';
import { addDays, formatCurrency, formatDay, todayStr } from '../utils/dates';

const REPEAT_LABELS: Record<BillRepeat, string> = {
  none: 'Once',
  weekly: 'Weekly',
  fortnightly: 'Fortnightly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

export function BillsView() {
  const { state, saveBill, deleteBill, markBillPaid, notify } = useStore();
  const today = todayStr();
  const in30Days = addDays(today, 30);

  const [editing, setEditing] = useState<BillItem | null>(null);
  const [creating, setCreating] = useState(false);

  const activeBills = useMemo(
    () => state.bills.filter((b) => !b.finished).sort((a, b) => a.due.localeCompare(b.due)),
    [state.bills],
  );

  const finishedBills = useMemo(() => state.bills.filter((b) => b.finished), [state.bills]);

  const total30 = useMemo(
    () => activeBills.filter((b) => b.due <= in30Days).reduce((sum, b) => sum + (b.amount || 0), 0),
    [activeBills, in30Days],
  );

  const hand30 = useMemo(
    () =>
      activeBills
        .filter((b) => b.due <= in30Days && !b.autopay)
        .reduce((sum, b) => sum + (b.amount || 0), 0),
    [activeBills, in30Days],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Expenses</h1>
          <p className="text-sm text-muted">Due dates, repeats, and a Paid button that sets the next one.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add expense</span>
        </button>
      </header>

      {/* Summary figures */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-[var(--radius)] border border-line bg-surface p-4">
          <div className="text-xs text-muted">Due in the next 30 days</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
            {formatCurrency(total30)}
          </div>
        </div>
        <div className="rounded-[var(--radius)] border border-line bg-surface p-4">
          <div className="text-xs text-muted">To pay by hand in the next 30 days</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-ink tabular-nums">
            {formatCurrency(hand30)}
          </div>
        </div>
      </div>

      {activeBills.length === 0 ? (
        <p className="text-sm text-muted py-6">
          No expenses yet. Add the next one that arrives, with its due date.
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-b border-line">
          {activeBills.map((bill) => {
            const overdue = bill.due < today;
            return (
              <li key={bill.id} className="flex items-center justify-between gap-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setEditing(bill)}
                  className="min-w-0 flex-1 text-left cursor-pointer group"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-ink group-hover:text-leaf transition-colors">
                      {bill.name}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums shrink-0">
                      {formatCurrency(bill.amount)}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-muted tabular-nums">
                    <span className={overdue ? 'text-ochre font-medium' : ''}>
                      {overdue ? `Overdue since ${formatDay(bill.due)}` : `Due ${formatDay(bill.due)}`}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{REPEAT_LABELS[bill.repeat]}</span>
                    {bill.autopay && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>paid automatically</span>
                      </>
                    )}
                    {bill.notes && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{bill.notes}</span>
                      </>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => markBillPaid(bill.id)}
                  aria-label={`Mark ${bill.name} paid`}
                  className="rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2 text-xs font-medium text-leaf hover:border-leaf transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Paid
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {finishedBills.length > 0 && (
        <section className="space-y-2 pt-2">
          <h2 className="text-xs font-semibold text-muted">Paid one-off expenses</h2>
          <ul className="divide-y divide-line border-t border-line">
            {finishedBills.map((bill) => (
              <li key={bill.id} className="flex items-center justify-between gap-3 py-2.5 text-sm text-muted">
                <button type="button" onClick={() => setEditing(bill)} className="text-left hover:text-ink cursor-pointer">
                  {bill.name} · paid {bill.lastPaid ? formatDay(bill.lastPaid) : ''}
                </button>
                <span className="font-mono text-xs tabular-nums">{formatCurrency(bill.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(editing || creating) && (
        <BillModal
          bill={editing}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={(draft) => {
            saveBill(draft);
            setEditing(null);
            setCreating(false);
            notify(editing ? 'Expense updated' : 'Expense added', 'good');
          }}
          onDelete={
            editing
              ? () => {
                  deleteBill(editing.id);
                  setEditing(null);
                  notify('Expense deleted');
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

interface BillModalProps {
  bill: BillItem | null;
  onClose: () => void;
  onSave: (draft: Omit<BillItem, 'id'> & { id?: string }) => void;
  onDelete?: () => void;
}

function BillModal({ bill, onClose, onSave, onDelete }: BillModalProps) {
  const [name, setName] = useState(bill?.name || '');
  const [amount, setAmount] = useState(bill ? String(bill.amount) : '');
  const [due, setDue] = useState(bill?.due || todayStr());
  const [repeat, setRepeat] = useState<BillRepeat>(bill?.repeat || 'monthly');
  const [autopay, setAutopay] = useState(Boolean(bill?.autopay));
  const [notes, setNotes] = useState(bill?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !due) return;
    onSave({
      id: bill?.id,
      name: name.trim(),
      amount: Math.max(0, Number(amount) || 0),
      due,
      repeat,
      autopay,
      finished: bill?.finished || false,
      lastPaid: bill?.lastPaid || '',
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={bill ? 'Edit expense' : 'Add expense'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{bill ? 'Edit expense' : 'Add expense'}</h2>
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Amount (AUD)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Due date</span>
              <input
                type="date"
                required
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Repeats</span>
            <select
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as BillRepeat)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            >
              {Object.entries(REPEAT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} className="h-4 w-4 accent-[var(--leaf)]" />
            <span className="text-xs text-ink">Paid automatically (direct debit)</span>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Notes</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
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
