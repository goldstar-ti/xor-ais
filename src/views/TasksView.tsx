import React, { useMemo, useState } from 'react';
import { Check, Plus, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { TaskFocus, TaskItem, TaskPriority, TaskStatus } from '../types';
import { allowMinutes, formatDay, formatDuration, parseQuickTask, todayStr, uid } from '../utils/dates';

type TasksMode = 'list' | 'board' | 'table';

const PRIO_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  normal: 'Normal',
  low: 'Low',
};

const PRIO_COLOR: Record<TaskPriority, string> = {
  high: 'bg-prio-high',
  normal: 'bg-prio-normal',
  low: 'bg-prio-low',
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'Doing',
  done: 'Done',
};

export function TasksView() {
  const { state, saveTask, deleteTask, toggleTaskDone, toggleTaskToday, notify } = useStore();
  const today = todayStr();

  const [mode, setMode] = useState<TasksMode>('list');
  const [quickText, setQuickText] = useState('');
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [placeFilter, setPlaceFilter] = useState('');
  const [focusFilter, setFocusFilter] = useState<TaskFocus>('');
  const [showDone, setShowDone] = useState(false);

  const [editing, setEditing] = useState<TaskItem | null>(null);
  const [creating, setCreating] = useState(false);

  const parsedPreview = useMemo(() => {
    if (!quickText.trim()) return null;
    const parsed = parseQuickTask(quickText);
    const parts = [
      parsed.priority !== 'normal' ? `${PRIO_LABELS[parsed.priority]} priority` : '',
      parsed.due ? `due ${formatDay(parsed.due)}` : '',
      parsed.estMinutes ? `allow ${formatDuration(allowMinutes(parsed.estMinutes) || 0)}` : '',
    ].filter(Boolean);
    return parts.length ? parts.join(' · ') : null;
  }, [quickText]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseQuickTask(quickText);
    if (!parsed.title) return;
    saveTask({
      title: parsed.title,
      firstStep: '',
      priority: parsed.priority,
      status: 'todo',
      done: false,
      due: parsed.due,
      today: '',
      estMinutes: parsed.estMinutes,
      tags: tagFilter ? [tagFilter] : [],
      place: placeFilter || '',
      focus: focusFilter || '',
      court: false,
      subtasks: [],
      notes: '',
    });
    setQuickText('');
    notify('Task added', 'good');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (q && !`${t.title} ${t.firstStep} ${t.notes}`.toLowerCase().includes(q)) return false;
      if (tagFilter && !t.tags.includes(tagFilter)) return false;
      if (placeFilter && t.place !== placeFilter) return false;
      if (focusFilter && t.focus !== focusFilter) return false;
      return true;
    });
  }, [state.tasks, search, tagFilter, placeFilter, focusFilter]);

  const openTasks = useMemo(() => {
    const prioRank: Record<TaskPriority, number> = { high: 0, normal: 1, low: 2 };
    return filtered
      .filter((t) => !t.done)
      .sort((a, b) => {
        if (prioRank[a.priority] !== prioRank[b.priority]) return prioRank[a.priority] - prioRank[b.priority];
        if (a.due && b.due && a.due !== b.due) return a.due.localeCompare(b.due);
        if (a.due && !b.due) return -1;
        if (!a.due && b.due) return 1;
        return a.title.localeCompare(b.title);
      });
  }, [filtered]);

  const doneTasks = useMemo(() => filtered.filter((t) => t.done), [filtered]);
  const todaysThree = useMemo(() => state.tasks.filter((t) => t.today === today), [state.tasks, today]);

  const hasFilters = Boolean(search || tagFilter || placeFilter || focusFilter);

  const moveStatus = (task: TaskItem, status: TaskStatus) => {
    saveTask({ ...task, status, done: status === 'done' });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Tasks</h1>
          <p className="text-sm text-muted tabular-nums">
            {openTasks.length} open · {todaysThree.length} of 3 picked for today
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[var(--radius)] border border-line bg-surface p-0.5" role="group" aria-label="Show tasks as">
            {(['list', 'board', 'table'] as TasksMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`rounded-[calc(var(--radius)-2px)] px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mode === m ? 'bg-leaf text-leaf-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {m === 'list' ? 'List' : m === 'board' ? 'Board' : 'Table'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-leaf px-3.5 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New task</span>
          </button>
        </div>
      </header>

      {/* Quick-add bar */}
      <form onSubmit={handleQuickAdd} className="space-y-1.5">
        <div className="flex gap-2">
          <input
            type="text"
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            placeholder="Add a task. Try: Call the bank friday !high 20m"
            className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted"
          />
          <button
            type="submit"
            disabled={!quickText.trim()}
            className="rounded-[var(--radius)] border border-line bg-surface px-4 py-2.5 text-sm font-medium text-leaf hover:border-leaf disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Add
          </button>
        </div>
        {parsedPreview && <p className="text-xs text-muted tabular-nums">Reads as: {parsedPreview}</p>}
      </form>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter tasks..."
          aria-label="Filter tasks"
          className="w-44 rounded-[var(--radius)] border border-line bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-muted"
        />
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          aria-label="Filter by category"
          className="rounded-[var(--radius)] border border-line bg-surface px-2.5 py-1.5 text-xs text-ink"
        >
          <option value="">All categories</option>
          {state.settings.taskTags.map((tg) => (
            <option key={tg} value={tg}>{tg}</option>
          ))}
        </select>
        <select
          value={placeFilter}
          onChange={(e) => setPlaceFilter(e.target.value)}
          aria-label="Filter by place"
          className="rounded-[var(--radius)] border border-line bg-surface px-2.5 py-1.5 text-xs text-ink"
        >
          <option value="">Anywhere</option>
          {state.settings.taskPlaces.map((pl) => (
            <option key={pl} value={pl}>{pl}</option>
          ))}
        </select>
        <select
          value={focusFilter}
          onChange={(e) => setFocusFilter(e.target.value as TaskFocus)}
          aria-label="Filter by focus"
          className="rounded-[var(--radius)] border border-line bg-surface px-2.5 py-1.5 text-xs text-ink"
        >
          <option value="">Any focus</option>
          <option value="low">Low focus</option>
          <option value="medium">Some focus</option>
          <option value="high">Full focus</option>
        </select>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setTagFilter('');
              setPlaceFilter('');
              setFocusFilter('');
            }}
            className="text-leaf font-medium hover:underline px-1.5 cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* LIST VIEW */}
      {mode === 'list' && (
        <div className="space-y-6">
          {openTasks.length === 0 ? (
            <p className="text-sm text-muted py-6 border-t border-line">No open tasks match the current view.</p>
          ) : (
            <ul className="divide-y divide-line border-t border-b border-line">
              {openTasks.map((task) => {
                const allowed = allowMinutes(task.estMinutes);
                const isPicked = task.today === today;
                const doneSub = task.subtasks.filter((s) => s.done).length;
                return (
                  <li key={task.id} className="flex items-start gap-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      aria-label={`Done: ${task.title}`}
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-line bg-surface hover:border-leaf cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setEditing(task)}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-2 w-2 rounded-full shrink-0 ${PRIO_COLOR[task.priority]}`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-ink group-hover:text-leaf transition-colors">
                          {task.title}
                        </span>
                      </div>
                      {task.firstStep && (
                        <div className="mt-0.5 text-xs text-muted">Start with: {task.firstStep}</div>
                      )}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted tabular-nums">
                        <span>{PRIO_LABELS[task.priority]} priority</span>
                        {task.due && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className={task.due < today ? 'text-ochre font-medium' : ''}>
                              due {formatDay(task.due)}
                            </span>
                          </>
                        )}
                        {allowed && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>allow {formatDuration(allowed)}</span>
                          </>
                        )}
                        {task.tags.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{task.tags.join(', ')}</span>
                          </>
                        )}
                        {task.place && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{task.place}</span>
                          </>
                        )}
                        {task.subtasks.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {doneSub} of {task.subtasks.length} steps
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTaskToday(task.id)}
                      aria-pressed={isPicked}
                      title={isPicked ? 'Picked for today' : 'Pick for today'}
                      className={`inline-flex items-center gap-1 rounded-[var(--radius)] border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isPicked
                          ? 'border-leaf bg-leaf-soft text-leaf'
                          : 'border-line bg-surface text-muted hover:text-ink'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      <span>{isPicked ? 'Today' : 'Pick'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {doneTasks.length > 0 && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowDone((v) => !v)}
                className="text-xs font-medium text-muted hover:text-ink cursor-pointer"
              >
                {showDone ? 'Hide' : 'Show'} done ({doneTasks.length})
              </button>
              {showDone && (
                <ul className="divide-y divide-line border-t border-line">
                  {doneTasks.map((task) => (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleTaskDone(task.id)}
                          aria-label={`Reopen ${task.title}`}
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-leaf bg-leaf text-leaf-ink cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-sm line-through text-muted truncate">{task.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="text-muted hover:text-danger p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* BOARD VIEW */}
      {mode === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {(['todo', 'doing', 'done'] as TaskStatus[]).map((status) => {
            const col = filtered.filter((t) => (t.done ? 'done' : t.status) === status);
            return (
              <section key={status} className="rounded-[var(--radius)] border border-line bg-surface p-4 space-y-3">
                <div className="flex items-baseline justify-between border-b border-line pb-2">
                  <h2 className="text-sm font-semibold text-ink">{STATUS_LABELS[status]}</h2>
                  <span className="text-xs text-muted tabular-nums">{col.length}</span>
                </div>
                {col.length === 0 ? (
                  <p className="text-xs text-muted py-4">Nothing here.</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {col.map((task) => (
                      <li key={task.id} className="py-3 space-y-2">
                        <button
                          type="button"
                          onClick={() => setEditing(task)}
                          className="block w-full text-left cursor-pointer group"
                        >
                          <div className="text-sm font-medium text-ink group-hover:text-leaf">{task.title}</div>
                          <div className="mt-0.5 text-xs text-muted tabular-nums">
                            {PRIO_LABELS[task.priority]}
                            {task.due ? ` · due ${formatDay(task.due)}` : ''}
                            {allowMinutes(task.estMinutes) ? ` · allow ${formatDuration(allowMinutes(task.estMinutes)!)}` : ''}
                          </div>
                        </button>
                        <div className="flex flex-wrap gap-1.5">
                          {status === 'todo' && (
                            <button
                              type="button"
                              onClick={() => moveStatus(task, 'doing')}
                              className="rounded border border-line px-2 py-1 text-xs text-ink hover:border-leaf cursor-pointer"
                            >
                              Start
                            </button>
                          )}
                          {status !== 'done' && (
                            <button
                              type="button"
                              onClick={() => moveStatus(task, 'done')}
                              className="rounded border border-line px-2 py-1 text-xs text-leaf hover:border-leaf cursor-pointer"
                            >
                              Done
                            </button>
                          )}
                          {status !== 'todo' && (
                            <button
                              type="button"
                              onClick={() => moveStatus(task, 'todo')}
                              className="rounded border border-line px-2 py-1 text-xs text-muted hover:text-ink cursor-pointer"
                            >
                              Back to To do
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {mode === 'table' && (
        <div className="overflow-x-auto border border-line rounded-[var(--radius)] bg-surface">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-2.5 px-3 font-medium">Task</th>
                <th className="py-2.5 px-3 font-medium">Priority</th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 px-3 font-medium">Due</th>
                <th className="py-2.5 px-3 font-medium text-right">Allow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((task) => {
                const allowed = allowMinutes(task.estMinutes);
                return (
                  <tr
                    key={task.id}
                    onClick={() => setEditing(task)}
                    className="hover:bg-paper/70 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-medium text-ink">
                      <span className={task.done ? 'line-through text-muted' : ''}>{task.title}</span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted">{PRIO_LABELS[task.priority]}</td>
                    <td className="py-2.5 px-3 text-xs text-muted">{STATUS_LABELS[task.done ? 'done' : task.status]}</td>
                    <td className="py-2.5 px-3 text-xs text-muted tabular-nums">{task.due ? formatDay(task.due) : '-'}</td>
                    <td className="py-2.5 px-3 text-xs text-muted tabular-nums text-right">
                      {allowed ? formatDuration(allowed) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(editing || creating) && (
        <TaskModal
          task={editing}
          tags={state.settings.taskTags}
          places={state.settings.taskPlaces}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={(draft) => {
            saveTask(draft);
            setEditing(null);
            setCreating(false);
            notify(editing ? 'Task updated' : 'Task added', 'good');
          }}
          onDelete={
            editing
              ? () => {
                  deleteTask(editing.id);
                  setEditing(null);
                  notify('Task deleted');
                }
              : undefined
          }
        />
      )}
    </div>
  );
}

interface TaskModalProps {
  task: TaskItem | null;
  tags: string[];
  places: string[];
  onClose: () => void;
  onSave: (draft: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  onDelete?: () => void;
}

function TaskModal({ task, tags, places, onClose, onSave, onDelete }: TaskModalProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [firstStep, setFirstStep] = useState(task?.firstStep || '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || 'normal');
  const [status, setStatus] = useState<TaskStatus>(task?.status || 'todo');
  const [due, setDue] = useState(task?.due || '');
  const [est, setEst] = useState(task?.estMinutes ? String(task.estMinutes) : '');
  const [selectedTags, setSelectedTags] = useState<string[]>(task?.tags || []);
  const [place, setPlace] = useState(task?.place || '');
  const [focus, setFocus] = useState<TaskFocus>(task?.focus || '');
  const [court, setCourt] = useState(Boolean(task?.court));
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [newSub, setNewSub] = useState('');
  const [notes, setNotes] = useState(task?.notes || '');

  const estNum = est ? Number(est) : null;
  const allowed = allowMinutes(estNum);

  const toggleTag = (tg: string) => {
    setSelectedTags((prev) => (prev.includes(tg) ? prev.filter((x) => x !== tg) : [...prev, tg]));
  };

  const addSubtask = () => {
    if (!newSub.trim()) return;
    setSubtasks((prev) => [...prev, { id: uid('st'), title: newSub.trim(), done: false }]);
    setNewSub('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: task?.id,
      title: title.trim(),
      firstStep: firstStep.trim(),
      priority,
      status,
      done: status === 'done',
      due,
      today: task?.today || '',
      estMinutes: estNum && estNum > 0 ? estNum : null,
      tags: selectedTags,
      place,
      focus,
      court,
      subtasks,
      notes,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={task ? 'Edit task' : 'New task'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88dvh] overflow-y-auto rounded-[var(--radius)] border border-line bg-paper text-ink shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">{task ? 'Edit task' : 'New task'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius)] text-muted hover:bg-surface cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Task</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">First small step</span>
            <input
              type="text"
              value={firstStep}
              onChange={(e) => setFirstStep(e.target.value)}
              placeholder="What takes two minutes to start?"
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
              >
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
              >
                <option value="todo">To do</option>
                <option value="doing">Doing</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Due date</span>
              <input
                type="date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Time guess (minutes)</span>
              <input
                type="number"
                min={0}
                max={600}
                value={est}
                onChange={(e) => setEst(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink tabular-nums"
              />
              {allowed && (
                <span className="text-xs text-muted tabular-nums">XO allows {formatDuration(allowed)}</span>
              )}
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Where</span>
              <select
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
              >
                <option value="">Anywhere</option>
                {places.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-muted">Focus needed</span>
              <select
                value={focus}
                onChange={(e) => setFocus(e.target.value as TaskFocus)}
                className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
              >
                <option value="">Any</option>
                <option value="low">Low</option>
                <option value="medium">Some</option>
                <option value="high">Full</option>
              </select>
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted">Categories</span>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tg) => {
                const on = selectedTags.includes(tg);
                return (
                  <button
                    key={tg}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleTag(tg)}
                    className={`rounded-[var(--radius)] border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                      on ? 'border-leaf bg-leaf text-leaf-ink' : 'border-line bg-surface text-ink hover:border-leaf'
                    }`}
                  >
                    {tg}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={court} onChange={(e) => setCourt(e.target.checked)} className="h-4 w-4 accent-[var(--leaf)]" />
            <span className="text-xs text-ink">Show under Duties (court task)</span>
          </label>

          {/* Subtasks */}
          <div className="space-y-2 border-t border-line pt-3">
            <span className="text-xs font-medium text-muted">Subtasks</span>
            {subtasks.length > 0 && (
              <ul className="space-y-1.5">
                {subtasks.map((st) => (
                  <li key={st.id} className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={st.done}
                        onChange={() =>
                          setSubtasks((prev) =>
                            prev.map((x) => (x.id === st.id ? { ...x, done: !x.done } : x)),
                          )
                        }
                        className="accent-[var(--leaf)]"
                      />
                      <span className={st.done ? 'line-through text-muted' : 'text-ink'}>{st.title}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((x) => x.id !== st.id))}
                      className="text-xs text-muted hover:text-danger cursor-pointer"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
                placeholder="Add a step..."
                className="flex-1 rounded-[var(--radius)] border border-line bg-surface px-3 py-1.5 text-xs text-ink"
              />
              <button
                type="button"
                onClick={addSubtask}
                className="rounded-[var(--radius)] border border-line px-3 py-1.5 text-xs font-medium text-leaf hover:border-leaf cursor-pointer"
              >
                Add step
              </button>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted">Notes</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-ink"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="text-xs font-medium text-danger hover:underline cursor-pointer"
            >
              Delete task
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--radius)] border border-line px-3.5 py-2 text-xs font-medium text-ink hover:bg-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[var(--radius)] bg-leaf px-4 py-2 text-xs font-medium text-leaf-ink hover:opacity-90 cursor-pointer"
            >
              Save task
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
