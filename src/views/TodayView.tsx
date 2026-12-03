import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { DAILY_LINES, PLAN_FIRST_ORDER, PLAN_SECTIONS } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { NavKey } from '../types';
import {
  addDays,
  allowMinutes,
  apptTimes,
  formatCurrency,
  formatDay,
  formatDuration,
  formatTime,
  greetingPeriod,
  toDateTime,
  todayStr,
} from '../utils/dates';

interface TodayViewProps {
  onNavigate: (nav: NavKey, sub?: string) => void;
}

export function TodayView({ onNavigate }: TodayViewProps) {
  const { state, isTicked, setTick, toggleTaskDone, markBillPaid } = useStore();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const today = todayStr(now);
  const weekAhead = addDays(today, 7);
  const period = greetingPeriod(now);
  const greeting =
    period === 'morning'
      ? `Morning, ${state.settings.name}.`
      : period === 'afternoon'
        ? `Afternoon, ${state.settings.name}.`
        : `Evening, ${state.settings.name}.`;

  // Deterministic daily line based on day of year
  const dailyLine = useMemo(() => {
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
    return DAILY_LINES[dayOfYear % DAILY_LINES.length];
  }, [now]);

  const todaysThree = useMemo(
    () => state.tasks.filter((t) => t.today === today),
    [state.tasks, today],
  );

  const totalThreeAllowed = useMemo(
    () =>
      todaysThree
        .filter((t) => !t.done)
        .reduce((acc, t) => acc + (allowMinutes(t.estMinutes) || 0), 0),
    [todaysThree],
  );

  // Build chronological timeline for today
  const timeline = useMemo(() => {
    type Entry =
      | { kind: 'routine'; id: string; time: string; label: string; ticked: boolean }
      | { kind: 'appt'; id: string; time: string; title: string; place: string; readyStr: string; leaveStr: string; court: boolean }
      | { kind: 'checkin'; id: string; time: string; label: string; checkinType: 'morning' | 'evening'; done: boolean };

    const entries: Entry[] = [];

    for (const r of state.routines) {
      if (!r.active) continue;
      entries.push({
        kind: 'routine',
        id: r.id,
        time: r.time,
        label: r.label,
        ticked: isTicked(r.id, today),
      });
    }

    for (const a of state.appointments) {
      if (a.date !== today) continue;
      const { ready, leave } = apptTimes(a);
      entries.push({
        kind: 'appt',
        id: a.id,
        time: a.time,
        title: a.title,
        place: a.place,
        readyStr: a.prep > 0 ? formatTime(ready) : '',
        leaveStr: a.travel > 0 ? formatTime(leave) : '',
        court: a.court,
      });
    }

    entries.push({
      kind: 'checkin',
      id: `checkin:morning:${today}`,
      time: state.settings.morningAt,
      label: 'Morning check-in',
      checkinType: 'morning',
      done: Boolean(state.checkins[`checkin:morning:${today}`]),
    });

    entries.push({
      kind: 'checkin',
      id: `checkin:evening:${today}`,
      time: state.settings.eveningAt,
      label: 'Evening check-in',
      checkinType: 'evening',
      done: Boolean(state.checkins[`checkin:evening:${today}`]),
    });

    entries.sort((a, b) => a.time.localeCompare(b.time));
    return entries;
  }, [state.routines, state.appointments, state.settings, state.checkins, isTicked, today]);

  // Compute "Next up" focus item
  const nextUp = useMemo(() => {
    const todayAppts = state.appointments
      .filter((a) => a.date === today)
      .sort((a, b) => a.time.localeCompare(b.time));

    for (const a of todayAppts) {
      const { start, leave, ready } = apptTimes(a);
      if (start > now) {
        let cue = `Starts in ${formatDuration((start.getTime() - now.getTime()) / 60000)}`;
        if (now >= leave) {
          cue = a.travel > 0 ? 'Leave now' : cue;
        } else if (now >= ready && a.travel > 0) {
          cue = `Leave in ${formatDuration((leave.getTime() - now.getTime()) / 60000)}`;
        } else if (a.prep > 0 && ready > now) {
          cue = `Get ready in ${formatDuration((ready.getTime() - now.getTime()) / 60000)}`;
        }
        return {
          title: a.title,
          cue,
          detail: [
            `at ${a.time}`,
            a.prep > 0 ? `get ready ${formatTime(ready)}` : '',
            a.travel > 0 ? `leave ${formatTime(leave)}` : '',
            a.place,
          ]
            .filter(Boolean)
            .join(' · '),
          actionLabel: 'Open diary',
          action: () => onNavigate('diary'),
        };
      }
    }

    const nextRoutine = state.routines
      .filter((r) => r.active && !isTicked(r.id, today))
      .sort((a, b) => a.time.localeCompare(b.time))
      .find((r) => toDateTime(today, r.time) >= now || true);

    if (nextRoutine) {
      return {
        title: nextRoutine.label,
        cue: `Routine at ${nextRoutine.time}`,
        detail: 'Tick it when done, or adjust times in Routine.',
        actionLabel: 'Tick done',
        action: () => setTick(nextRoutine.id, true, today),
      };
    }

    return {
      title: 'Nothing else timed today',
      cue: 'Clear run ahead',
      detail: 'Pick a small step from Today\u2019s three or rest.',
      actionLabel: 'Open tasks',
      action: () => onNavigate('tasks'),
    };
  }, [state.appointments, state.routines, isTicked, setTick, today, now, onNavigate]);

  // Upcoming 7 days
  const upcoming = useMemo(() => {
    type UpItem = {
      id: string;
      day: string;
      kindLabel: string;
      title: string;
      meta: string;
      billId?: string;
      nav: NavKey;
    };
    const list: UpItem[] = [];

    for (const a of state.appointments) {
      if (a.date > today && a.date <= weekAhead) {
        list.push({
          id: `up-a-${a.id}`,
          day: a.date,
          kindLabel: a.court ? 'Court' : 'Appointment',
          title: a.title,
          meta: [a.time, a.place].filter(Boolean).join(' · '),
          nav: a.court ? 'obligations' : 'diary',
        });
      }
    }

    for (const t of state.tasks) {
      if (!t.done && t.due && t.due >= today && t.due <= weekAhead) {
        list.push({
          id: `up-t-${t.id}`,
          day: t.due,
          kindLabel: 'Task due',
          title: t.title,
          meta: t.firstStep ? `Start with: ${t.firstStep}` : '',
          nav: 'tasks',
        });
      }
    }

    for (const b of state.bills) {
      if (!b.finished && b.due && b.due <= weekAhead) {
        list.push({
          id: `up-b-${b.id}`,
          day: b.due,
          kindLabel: b.autopay ? 'Expense, automatic' : 'Expense',
          title: b.name,
          meta: formatCurrency(b.amount),
          billId: b.id,
          nav: 'bills',
        });
      }
    }

    list.sort((a, b) => a.day.localeCompare(b.day));
    return list;
  }, [state.appointments, state.tasks, state.bills, today, weekAhead]);

  // Plan progress
  const planProgress = useMemo(() => {
    const variant = state.plan.variant || 'online';
    const sections = PLAN_SECTIONS[variant];
    const allBoxes = sections.flatMap((s) => s.boxes);
    const filled = allBoxes.filter((b) => (state.plan.answers[b.k] || '').trim().length > 0).length;
    const orderedKeys = [
      ...PLAN_FIRST_ORDER,
      ...allBoxes.map((b) => b.k).filter((k) => !PLAN_FIRST_ORDER.includes(k)),
    ];
    const nextKey = orderedKeys.find((k) => allBoxes.some((b) => b.k === k) && !(state.plan.answers[k] || '').trim());
    const nextBox = allBoxes.find((b) => b.k === nextKey);
    return { total: allBoxes.length, filled, nextBox };
  }, [state.plan]);

  const nowHHMM = formatTime(now);

  return (
    <div className="space-y-8">
      {/* Greeting & daily line */}
      <header className="space-y-2 border-b border-line pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">{greeting}</h1>
          <span className="text-sm text-muted tabular-nums">
            {now.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
        </div>
        <p className="text-sm text-muted max-w-2xl">{dailyLine}</p>
        {state.plan.answers.good_matters?.trim() && (
          <p className="pt-1 text-sm text-ink">
            <span className="text-muted">What matters most: </span>
            {state.plan.answers.good_matters}
          </p>
        )}
      </header>

      {/* Primary focus: Next up */}
      <section className="rounded-[var(--radius)] border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-leaf">{nextUp.cue}</div>
            <h2 className="text-xl font-semibold text-ink">{nextUp.title}</h2>
            <p className="text-sm text-muted tabular-nums">{nextUp.detail}</p>
          </div>
          <button
            type="button"
            onClick={nextUp.action}
            className="inline-flex items-center justify-center gap-2 rounded-[var(--radius)] bg-leaf px-4 py-2.5 text-sm font-medium text-leaf-ink hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{nextUp.actionLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Two-column workspace grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Today's three + Upcoming */}
        <div className="lg:col-span-6 space-y-8">
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
              <div>
                <h2 className="text-base font-semibold text-ink">Today&rsquo;s three</h2>
                {totalThreeAllowed > 0 && (
                  <p className="text-xs text-muted tabular-nums">
                    Needs about {formatDuration(totalThreeAllowed)} (with buffer)
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-leaf hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                All tasks
              </button>
            </div>

            {todaysThree.length === 0 ? (
              <p className="text-sm text-muted py-3">
                Nothing chosen yet.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="text-leaf font-medium hover:underline cursor-pointer"
                >
                  Choose up to three tasks
                </button>{' '}
                for today.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {todaysThree.map((task) => {
                  const allowed = allowMinutes(task.estMinutes);
                  return (
                    <li key={task.id} className="flex items-start gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        aria-label={`Done: ${task.title}`}
                        aria-pressed={task.done}
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                          task.done
                            ? 'border-leaf bg-leaf text-leaf-ink'
                            : 'border-line bg-surface hover:border-leaf'
                        }`}
                      >
                        {task.done && <Check className="h-3.5 w-3.5" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className={`text-sm font-medium ${task.done ? 'line-through text-muted' : 'text-ink'}`}>
                          {task.title}
                        </div>
                        {task.firstStep && !task.done && (
                          <div className="mt-0.5 text-xs text-muted">Start with: {task.firstStep}</div>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted tabular-nums">
                          <span>{task.priority === 'high' ? 'High priority' : task.priority === 'low' ? 'Low priority' : 'Normal priority'}</span>
                          {allowed && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>allow {formatDuration(allowed)}</span>
                            </>
                          )}
                          {task.place && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{task.place}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Upcoming 7 days */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
              <h2 className="text-base font-semibold text-ink">Upcoming</h2>
              <span className="text-xs text-muted">Next 7 days</span>
            </div>

            {upcoming.length === 0 ? (
              <p className="text-sm text-muted py-3">Nothing due in the next week.</p>
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(item.nav)}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <div className="text-sm font-medium text-ink group-hover:text-leaf transition-colors truncate">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-xs text-muted tabular-nums">
                        <span>{formatDay(item.day)}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.kindLabel}</span>
                        {item.meta && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{item.meta}</span>
                          </>
                        )}
                      </div>
                    </button>
                    {item.billId && (
                      <button
                        type="button"
                        onClick={() => markBillPaid(item.billId!)}
                        className="rounded-[var(--radius)] border border-line bg-surface px-3 py-1.5 text-xs font-medium text-leaf hover:border-leaf transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Paid
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right column: The day in time order + Plan nudge */}
        <div className="lg:col-span-6 space-y-8">
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
              <h2 className="text-base font-semibold text-ink">The day</h2>
              <button
                type="button"
                onClick={() => onNavigate('routine')}
                className="text-xs font-medium text-leaf hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Edit routine
              </button>
            </div>

            <ul className="divide-y divide-line">
              {timeline.map((entry, idx) => {
                const prevTime = idx > 0 ? timeline[idx - 1].time : '';
                const showNowBefore = prevTime < nowHHMM && entry.time >= nowHHMM;
                return (
                  <React.Fragment key={entry.id}>
                    {showNowBefore && (
                      <li className="flex items-center gap-3 py-2 text-xs font-semibold text-ochre tabular-nums">
                        <span className="w-14 shrink-0 font-mono">{nowHHMM}</span>
                        <span className="h-px flex-1 bg-ochre/50" />
                        <span>Now</span>
                      </li>
                    )}

                    {entry.kind === 'routine' && (
                      <li className="flex items-center gap-3 py-2.5">
                        <span className="w-14 shrink-0 font-mono text-xs text-muted tabular-nums">{entry.time}</span>
                        <button
                          type="button"
                          onClick={() => setTick(entry.id, !entry.ticked, today)}
                          aria-pressed={entry.ticked}
                          className="flex flex-1 items-center justify-between gap-3 text-left cursor-pointer"
                        >
                          <span className={`text-sm ${entry.ticked ? 'line-through text-muted' : 'text-ink'}`}>
                            {entry.label}
                          </span>
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              entry.ticked ? 'border-leaf bg-leaf text-leaf-ink' : 'border-line bg-surface'
                            }`}
                          >
                            {entry.ticked && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      </li>
                    )}

                    {entry.kind === 'appt' && (
                      <li className="flex items-start gap-3 py-3">
                        <span className="w-14 shrink-0 font-mono text-xs font-medium text-ink tabular-nums pt-0.5">
                          {entry.time}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-ink">
                            {entry.title}
                            {entry.court && <span className="ml-2 text-xs font-semibold text-ochre">Court</span>}
                          </div>
                          <div className="mt-0.5 text-xs text-muted tabular-nums">
                            {[
                              entry.readyStr ? `get ready ${entry.readyStr}` : '',
                              entry.leaveStr ? `leave ${entry.leaveStr}` : '',
                              entry.place,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        </div>
                      </li>
                    )}

                    {entry.kind === 'checkin' && (
                      <li className="flex items-center gap-3 py-2.5">
                        <span className="w-14 shrink-0 font-mono text-xs text-muted tabular-nums">{entry.time}</span>
                        <button
                          type="button"
                          onClick={() => onNavigate('checkin', entry.checkinType)}
                          className="flex flex-1 items-center justify-between gap-3 text-left cursor-pointer group"
                        >
                          <span className={`text-sm ${entry.done ? 'text-muted' : 'text-ink group-hover:text-leaf'}`}>
                            {entry.label}
                          </span>
                          <span className="text-xs font-medium text-leaf">
                            {entry.done ? 'Done' : 'Open'}
                          </span>
                        </button>
                      </li>
                    )}
                  </React.Fragment>
                );
              })}
            </ul>
          </section>

          {/* My plan progress nudge */}
          <section className="rounded-[var(--radius)] border border-line bg-leaf-soft/60 p-4 sm:p-5 space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-sm font-semibold text-ink">My plan</h2>
              <span className="text-xs text-muted tabular-nums">
                {planProgress.filled} of {planProgress.total} boxes written
              </span>
            </div>
            <p className="text-sm text-ink">
              {planProgress.filled === 0
                ? 'Begin my plan with just one box.'
                : planProgress.nextBox
                  ? `Next box: "${planProgress.nextBox.q}"`
                  : 'Every box has something in it. Review it when you are ready.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('plan')}
              className="text-xs font-semibold text-leaf hover:underline cursor-pointer"
            >
              Open my plan
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
