import React, { useMemo } from 'react';
import { LifeBuoy } from 'lucide-react';
import { PLAN_FIRST_ORDER, PLAN_GUARD, PLAN_SECTIONS, PLAN_VARIANTS } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { PlanVariant } from '../types';
import { formatTime } from '../utils/dates';

interface PlanViewProps {
  onOpenPlanCard: () => void;
}

export function PlanView({ onOpenPlanCard }: PlanViewProps) {
  const { state, updatePlan, setPlanAnswer } = useStore();
  const variant = state.plan.variant;
  const answers = state.plan.answers;

  const sections = useMemo(() => (variant ? PLAN_SECTIONS[variant] : []), [variant]);
  const allBoxes = useMemo(() => sections.flatMap((s) => s.boxes), [sections]);
  const filledCount = useMemo(
    () => allBoxes.filter((b) => (answers[b.k] || '').trim().length > 0).length,
    [allBoxes, answers],
  );

  const nextBoxKey = useMemo(() => {
    const ordered = [
      ...PLAN_FIRST_ORDER,
      ...allBoxes.map((b) => b.k).filter((k) => !PLAN_FIRST_ORDER.includes(k)),
    ];
    return ordered.find((k) => allBoxes.some((b) => b.k === k) && !(answers[k] || '').trim()) || null;
  }, [allBoxes, answers]);

  const nextBox = allBoxes.find((b) => b.k === nextBoxKey);

  const savedLabel = state.plan.updatedAt
    ? `Saved as you type. Last saved ${formatTime(new Date(state.plan.updatedAt))}`
    : 'Saved as you type.';

  const jumpToBox = (key: string) => {
    const el = document.getElementById(`plan-box-${key}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
    }
  };

  if (!variant) {
    return (
      <div className="space-y-6 max-w-2xl">
        <header className="border-b border-line pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">My plan</h1>
          <p className="mt-1 text-sm text-muted">
            The Relapse Prevention Plan comes in two versions. Choose the one you are working from. You can switch later
            and nothing you have written is lost.
          </p>
        </header>

        {state.settings.showGuard && (
          <div className="rounded-[var(--radius)] border border-ochre/40 bg-ochre-soft px-4 py-3 text-sm text-ink">
            {PLAN_GUARD}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(['online', 'contact'] as Exclude<PlanVariant, ''>[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => updatePlan({ variant: v })}
              className="rounded-[var(--radius)] border border-line bg-surface p-5 text-left hover:border-leaf transition-colors cursor-pointer space-y-2"
            >
              <div className="text-base font-semibold text-ink">{PLAN_VARIANTS[v]}</div>
              <div className="text-xs font-medium text-leaf">Start with this version</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const pct = allBoxes.length ? Math.round((filledCount / allBoxes.length) * 100) : 0;

  return (
    <div className="space-y-8 max-w-3xl">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">My plan</h1>
          <p className="text-xs text-muted">{savedLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updatePlan({ variant: variant === 'online' ? 'contact' : 'online' })}
            className="rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-xs font-medium text-ink hover:border-leaf whitespace-nowrap cursor-pointer"
          >
            Switch plan version
          </button>
          <button
            type="button"
            onClick={onOpenPlanCard}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            <span>Plan card</span>
          </button>
        </div>
      </header>

      {state.settings.showGuard && (
        <div className="rounded-[var(--radius)] border border-ochre/40 bg-ochre-soft px-4 py-3 text-sm text-ink">
          {PLAN_GUARD}
        </div>
      )}

      {/* Progress & next box */}
      <section className="rounded-[var(--radius)] border border-line bg-surface p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm font-medium text-ink">{PLAN_VARIANTS[variant]}</span>
          <span className="text-xs text-muted tabular-nums">
            {filledCount} of {allBoxes.length} boxes
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-paper overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-leaf transition-[width] duration-200" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-muted">
          Fill in the good life and support sections before the risk sections. One box in a sitting is enough.
        </p>
        {nextBox && (
          <button
            type="button"
            onClick={() => jumpToBox(nextBox.k)}
            className="text-xs font-semibold text-leaf hover:underline cursor-pointer text-left"
          >
            Next box: {nextBox.q}
          </button>
        )}
      </section>

      {/* Sections */}
      <div className="space-y-8">
        {sections.map((section) => (
          <section key={section.n} className="space-y-4 border-t border-line pt-6">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-ink">
                {section.n}. {section.title}
              </h2>
              {section.note && <p className="text-xs text-muted">{section.note}</p>}
            </div>

            <div className="space-y-5">
              {section.boxes.map((box) => (
                <div key={box.k} className="space-y-1.5">
                  <label htmlFor={`plan-box-${box.k}`} className="block text-sm font-medium text-ink">
                    {box.q}
                  </label>
                  {box.eg && <p className="text-xs text-muted">Example: {box.eg}</p>}
                  <textarea
                    id={`plan-box-${box.k}`}
                    rows={3}
                    value={answers[box.k] || ''}
                    onChange={(e) => setPlanAnswer(box.k, e.target.value)}
                    className="w-full rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="border-t border-line pt-4 text-xs text-muted">
        Review and update it regularly, with your psychologist.
      </p>
    </div>
  );
}
