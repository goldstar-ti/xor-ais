import React, { useEffect } from 'react';
import { Phone, X } from 'lucide-react';
import { SUPPORT_SERVICES } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { NavKey } from '../types';

interface PlanCardModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (nav: NavKey) => void;
}

export function PlanCardModal({ open, onClose, onNavigate }: PlanCardModalProps) {
  const { state } = useStore();
  const ans = state.plan.answers;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const blocks = [
    { label: 'My early warning signs', value: ans.signs },
    { label: 'What I do instead', value: ans.instead },
    { label: 'People I can call', value: ans.team },
    { label: 'If I have a slip: my first three steps', value: ans.slip },
    { label: 'What matters most to me', value: ans.good_matters },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 id="plan-card-title" className="text-lg font-semibold tracking-tight">
            My plan card
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('plan');
              }}
              className="rounded-[var(--radius)] border border-line px-3 py-1.5 text-sm font-medium text-leaf hover:bg-leaf-soft transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Edit my plan
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close plan card"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface hover:text-ink transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-line px-6 py-2">
          {blocks.map((b) => (
            <section key={b.label} className="py-4">
              <h3 className="text-xs font-semibold text-muted">{b.label}</h3>
              {b.value?.trim() ? (
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-ink">{b.value}</p>
              ) : (
                <p className="mt-1.5 text-sm text-muted">Not written yet.</p>
              )}
            </section>
          ))}

          <section className="py-4">
            <h3 className="text-xs font-semibold text-muted">Services</h3>
            <ul className="mt-2 divide-y divide-line">
              {SUPPORT_SERVICES.map((svc) => (
                <li key={svc.name} className="flex items-center justify-between gap-4 py-2.5">
                  <div>
                    <div className="text-sm font-medium text-ink">{svc.name}</div>
                    {svc.note && <div className="text-xs text-muted">{svc.note}</div>}
                  </div>
                  <a
                    href={`tel:${svc.number.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-leaf tabular-nums hover:underline whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {svc.number}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
