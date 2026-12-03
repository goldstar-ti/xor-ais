import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { BODY_CHIPS, DAY_CHIPS, FUEL_CHIPS, SIGNS_CHIPS, SLEEP_CHIPS, WEEKLY_QUESTIONS } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { CheckinEntry, CheckinType, NavKey, SignsAnswer } from '../types';
import { addDays, formatDay, todayStr } from '../utils/dates';

interface CheckinViewProps {
  initialSub?: string;
  onNavigate: (nav: NavKey) => void;
  onOpenPlanCard: () => void;
}

export function CheckinView({ initialSub, onNavigate, onOpenPlanCard }: CheckinViewProps) {
  const { state, isTicked, saveCheckin } = useStore();
  const today = todayStr();

  const [activeType, setActiveType] = useState<CheckinType | null>(() =>
    initialSub === 'morning' || initialSub === 'evening' || initialSub === 'weekly' ? initialSub : null,
  );
  const [selectedDay, setSelectedDay] = useState(today);

  useEffect(() => {
    if (initialSub === 'morning' || initialSub === 'evening' || initialSub === 'weekly') {
      setActiveType(initialSub);
      setSelectedDay(today);
    }
  }, [initialSub, today]);

  const last10Days = useMemo(() => Array.from({ length: 10 }, (_, i) => addDays(today, -i)), [today]);

  const openForm = (type: CheckinType, day = today) => {
    setSelectedDay(day);
    setActiveType(type);
  };

  if (activeType) {
    const id = `checkin:${activeType}:${selectedDay}`;
    const existing = state.checkins[id];
    return (
      <CheckinForm
        type={activeType}
        day={selectedDay}
        existing={existing}
        routineCount={{
          done: state.routines.filter((r) => r.active && isTicked(r.id, selectedDay)).length,
          total: state.routines.filter((r) => r.active).length,
        }}
        threeCount={{
          done: state.tasks.filter((t) => t.today === selectedDay && t.done).length,
          total: state.tasks.filter((t) => t.today === selectedDay).length,
        }}
        onBack={() => setActiveType(null)}
        onSave={(entry) => {
          saveCheckin(entry);
          setActiveType(null);
        }}
        onNavigate={onNavigate}
        onOpenPlanCard={onOpenPlanCard}
      />
    );
  }

  return (
    <div className="space-y-8">
      <header className="border-b border-line pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Check-ins</h1>
        <p className="text-sm text-muted">Morning, evening, and a weekly review. Concrete choices, no scoring.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(
          [
            {
              type: 'morning' as CheckinType,
              title: 'Morning check-in',
              desc: 'Sleep, body check, food and water, and one thing for the life you want.',
              done: Boolean(state.checkins[`checkin:morning:${today}`]),
            },
            {
              type: 'evening' as CheckinType,
              title: 'Evening check-in',
              desc: 'What happened today, body state, early warning signs, and tomorrow\u2019s first step.',
              done: Boolean(state.checkins[`checkin:evening:${today}`]),
            },
            {
              type: 'weekly' as CheckinType,
              title: 'Weekly review',
              desc: 'Five Concept 17 questions to see what is working and what needs adjusting.',
              done: Boolean(state.checkins[`checkin:weekly:${today}`]),
            },
          ]
        ).map((card) => (
          <button
            key={card.type}
            type="button"
            onClick={() => openForm(card.type, today)}
            className="flex flex-col justify-between gap-4 rounded-[var(--radius)] border border-line bg-surface p-5 text-left hover:border-leaf transition-colors cursor-pointer"
          >
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">{card.title}</h2>
                {card.done && <span className="text-xs font-medium text-leaf">Done</span>}
              </div>
              <p className="text-xs text-muted leading-relaxed">{card.desc}</p>
            </div>
            <span className="text-xs font-semibold text-leaf">
              {card.done ? 'Open or edit' : 'Start'}
            </span>
          </button>
        ))}
      </div>

      {/* Last 10 days table */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Last 10 days</h2>
        <div className="overflow-x-auto rounded-[var(--radius)] border border-line bg-surface">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-2.5 px-4 font-medium">Day</th>
                <th className="py-2.5 px-4 font-medium">Morning</th>
                <th className="py-2.5 px-4 font-medium">Evening</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {last10Days.map((day) => {
                const mDone = Boolean(state.checkins[`checkin:morning:${day}`]);
                const eDone = Boolean(state.checkins[`checkin:evening:${day}`]);
                return (
                  <tr key={day} className="hover:bg-paper/60 transition-colors">
                    <td className="py-2.5 px-4 text-sm text-ink tabular-nums">{formatDay(day)}</td>
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => openForm('morning', day)}
                        className={`text-xs font-medium hover:underline cursor-pointer ${
                          mDone ? 'text-leaf' : 'text-muted'
                        }`}
                      >
                        {mDone ? 'Done' : 'Open'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => openForm('evening', day)}
                        className={`text-xs font-medium hover:underline cursor-pointer ${
                          eDone ? 'text-leaf' : 'text-muted'
                        }`}
                      >
                        {eDone ? 'Done' : 'Open'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

interface CheckinFormProps {
  type: CheckinType;
  day: string;
  existing?: CheckinEntry;
  routineCount: { done: number; total: number };
  threeCount: { done: number; total: number };
  onBack: () => void;
  onSave: (entry: CheckinEntry) => void;
  onNavigate: (nav: NavKey) => void;
  onOpenPlanCard: () => void;
}

function CheckinForm({
  type,
  day,
  existing,
  routineCount,
  threeCount,
  onBack,
  onSave,
  onNavigate,
  onOpenPlanCard,
}: CheckinFormProps) {
  const { state } = useStore();
  const [sleep, setSleep] = useState(existing?.sleep || '');
  const [body, setBody] = useState<string[]>(existing?.body || []);
  const [fuel, setFuel] = useState(existing?.fuel || '');
  const [goodLife, setGoodLife] = useState(existing?.goodLife || '');
  const [did, setDid] = useState<string[]>(existing?.did || []);
  const [signs, setSigns] = useState<SignsAnswer>(existing?.signs || '');
  const [signsAction, setSignsAction] = useState(existing?.signsAction || '');
  const [wentOk, setWentOk] = useState(existing?.wentOk || '');
  const [firstTomorrow, setFirstTomorrow] = useState(existing?.firstTomorrow || '');
  const [weeklyAnswers, setWeeklyAnswers] = useState<Record<string, string>>(existing?.weeklyAnswers || {});

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: `checkin:${type}:${day}`,
      type,
      day,
      sleep,
      body,
      fuel,
      goodLife: goodLife.trim(),
      did,
      signs,
      signsAction: signsAction.trim(),
      wentOk: wentOk.trim(),
      firstTomorrow: firstTomorrow.trim(),
      weeklyAnswers,
      updatedAt: new Date().toISOString(),
    });
  };

  const title = type === 'morning' ? 'Morning check-in' : type === 'evening' ? 'Evening check-in' : 'Weekly review';

  // Weekly 7-day summary
  const weeklySummary = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(day, -i));
    let done = 0;
    let flagged = 0;
    for (const d of days) {
      const ev = state.checkins[`checkin:evening:${d}`];
      if (ev) {
        done++;
        if (ev.signs === 'yes' || ev.signs === 'not sure') flagged++;
      }
    }
    return { done, flagged };
  }, [state.checkins, day]);

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      <header className="space-y-2 border-b border-line pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All check-ins</span>
        </button>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <span className="text-xs text-muted tabular-nums">
            {formatDay(day)}
            {existing ? ' · already saved, you can change it' : ''}
          </span>
        </div>
      </header>

      {type === 'morning' && (
        <div className="space-y-7">
          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-ink">About how much sleep did you get?</h2>
            <div className="flex flex-wrap gap-2">
              {SLEEP_CHIPS.map((opt) => (
                <ToggleChoice key={opt} label={opt} pressed={sleep === opt} onClick={() => setSleep(opt)} />
              ))}
            </div>
          </section>

          <GroupedChoices
            heading="What is your body doing right now?"
            hint="Pick any that fit. No need to name a feeling."
            groups={BODY_CHIPS}
            selected={body}
            onToggle={(val) => toggleItem(body, setBody, val)}
          />

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-ink">Have you eaten or had water yet?</h2>
            <p className="text-xs text-muted">If not, do that before the next thing.</p>
            <div className="flex flex-wrap gap-2">
              {FUEL_CHIPS.map((opt) => (
                <ToggleChoice key={opt} label={opt} pressed={fuel === opt} onClick={() => setFuel(opt)} />
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <label htmlFor="ci-goodlife" className="block text-sm font-semibold text-ink">
              One thing I am doing today that belongs to the life I want
            </label>
            {state.plan.answers.good_matters?.trim() && (
              <p className="text-xs text-muted">From your plan: {state.plan.answers.good_matters}</p>
            )}
            <textarea
              id="ci-goodlife"
              rows={2}
              value={goodLife}
              onChange={(e) => setGoodLife(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink"
            />
          </section>
        </div>
      )}

      {type === 'evening' && (
        <div className="space-y-7">
          <div className="flex flex-wrap gap-4 text-xs text-muted tabular-nums rounded-[var(--radius)] border border-line bg-surface px-4 py-3">
            <span>Routine: {routineCount.done} of {routineCount.total} ticked</span>
            <span aria-hidden="true">·</span>
            <span>Today&rsquo;s three: {threeCount.done} of {threeCount.total} done</span>
          </div>

          <GroupedChoices
            heading="Today I\u2026"
            hint="Pick everything that happened. No scoring."
            groups={DAY_CHIPS}
            selected={did}
            onToggle={(val) => toggleItem(did, setDid, val)}
          />

          <GroupedChoices
            heading="What is your body doing right now?"
            hint="Pick any that fit."
            groups={BODY_CHIPS}
            selected={body}
            onToggle={(val) => toggleItem(body, setBody, val)}
          />

          {state.settings.logSigns && (
            <section className="space-y-3 rounded-[var(--radius)] border border-line bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink">Early warning signs</h2>
              {state.plan.answers.signs?.trim() ? (
                <p className="text-xs text-muted whitespace-pre-line">{state.plan.answers.signs}</p>
              ) : (
                <p className="text-xs text-muted">
                  Your early warning signs are not written yet. That is box 6 of your plan.{' '}
                  <button type="button" onClick={() => onNavigate('plan')} className="text-leaf hover:underline cursor-pointer">
                    Open my plan
                  </button>
                </p>
              )}
              <p className="text-sm text-ink">Did any of your early warning signs turn up today?</p>
              <div className="flex flex-wrap gap-2">
                {SIGNS_CHIPS.map((opt) => (
                  <ToggleChoice
                    key={opt.value}
                    label={opt.label}
                    pressed={signs === opt.value}
                    onClick={() => setSigns(opt.value)}
                  />
                ))}
              </div>

              {(signs === 'yes' || signs === 'not sure') && (
                <div className="mt-4 space-y-3 border-t border-line pt-4">
                  <div>
                    <div className="text-xs font-semibold text-muted">What I do instead</div>
                    <p className="mt-1 text-sm text-ink whitespace-pre-line">
                      {state.plan.answers.instead?.trim() || 'Not written yet. That is box 7 of your plan.'}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-muted">People I can call</div>
                    <p className="mt-1 text-sm text-ink whitespace-pre-line">
                      {state.plan.answers.team?.trim() || 'Not written yet. That is box 9 of your plan.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenPlanCard}
                    className="rounded-[var(--radius)] border border-line bg-paper px-3 py-1.5 text-xs font-medium text-leaf hover:border-leaf cursor-pointer"
                  >
                    Open my plan card
                  </button>
                  <label className="block space-y-1 pt-1">
                    <span className="text-xs font-medium text-muted">What I did, or will do, about it</span>
                    <textarea
                      rows={2}
                      value={signsAction}
                      onChange={(e) => setSignsAction(e.target.value)}
                      className="w-full rounded-[var(--radius)] border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </label>
                </div>
              )}
            </section>
          )}

          <label className="block space-y-1">
            <span className="text-sm font-semibold text-ink">One thing that went all right today</span>
            <span className="block text-xs text-muted">A small thing is fine.</span>
            <textarea
              rows={2}
              value={wentOk}
              onChange={(e) => setWentOk(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-semibold text-ink">The first thing I will do tomorrow</span>
            <input
              type="text"
              value={firstTomorrow}
              onChange={(e) => setFirstTomorrow(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink"
            />
          </label>
        </div>
      )}

      {type === 'weekly' && (
        <div className="space-y-6">
          <p className="rounded-[var(--radius)] border border-line bg-surface px-4 py-3 text-sm text-muted tabular-nums">
            This week: {weeklySummary.done} of 7 evening check-ins done. Warning signs noted on {weeklySummary.flagged}{' '}
            {weeklySummary.flagged === 1 ? 'day' : 'days'}.
          </p>
          {WEEKLY_QUESTIONS.map((item, idx) => (
            <label key={item.k} className="block space-y-1.5">
              <span className="text-sm font-semibold text-ink">
                {idx + 1}. {item.q}
              </span>
              <textarea
                rows={3}
                value={weeklyAnswers[item.k] || ''}
                onChange={(e) => setWeeklyAnswers((prev) => ({ ...prev, [item.k]: e.target.value }))}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink"
              />
            </label>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 border-t border-line pt-4">
        <button
          type="submit"
          className="rounded-[var(--radius)] bg-leaf px-5 py-2.5 text-sm font-medium text-leaf-ink hover:opacity-90 cursor-pointer"
        >
          Save check-in
        </button>
        <button
          type="button"
          onClick={onBack}
          className="rounded-[var(--radius)] border border-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function ToggleChoice({
  label,
  pressed,
  tone,
  onClick,
}: {
  label: string;
  pressed: boolean;
  tone?: 'good' | 'mid' | 'bad';
  onClick: () => void;
}) {
  const toneStyles = pressed
    ? 'border-leaf bg-leaf text-leaf-ink'
    : tone === 'good'
      ? 'border-line bg-tone-good/55 text-ink hover:border-leaf'
      : tone === 'mid'
        ? 'border-line bg-tone-mid/55 text-ink hover:border-leaf'
        : tone === 'bad'
          ? 'border-line bg-tone-bad/55 text-ink hover:border-leaf'
          : 'border-line bg-surface text-ink hover:border-leaf';

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius)] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${toneStyles}`}
    >
      {pressed && <Check className="h-3 w-3 shrink-0" />}
      <span>{label}</span>
    </button>
  );
}

function GroupedChoices({
  heading,
  hint,
  groups,
  selected,
  onToggle,
}: {
  heading: string;
  hint: string;
  groups: { positive: string[]; neutral: string[]; negative: string[] };
  selected: string[];
  onToggle: (val: string) => void;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-ink">{heading}</h2>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {(
        [
          { key: 'positive', label: 'Positive', tone: 'good' as const, items: groups.positive },
          { key: 'neutral', label: 'Neutral', tone: 'mid' as const, items: groups.neutral },
          { key: 'negative', label: 'Negative', tone: 'bad' as const, items: groups.negative },
        ]
      ).map((group) => (
        <div key={group.key} className="space-y-1.5">
          <div className="text-xs font-medium text-muted">{group.label}</div>
          <div className="flex flex-wrap gap-1.5">
            {group.items.map((choice) => (
              <ToggleChoice
                key={choice}
                label={choice}
                tone={group.tone}
                pressed={selected.includes(choice)}
                onClick={() => onToggle(choice)}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
