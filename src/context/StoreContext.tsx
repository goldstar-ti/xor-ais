import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOOK,
  DEFAULT_ROUTINES,
  DEFAULT_SETTINGS,
  DENSITY_VALUES,
  FONT_PAIRS,
  THEMES,
} from '../data/content';
import type {
  AppointmentItem,
  AppSettings,
  BillItem,
  CheckinEntry,
  LookPrefs,
  NoteItem,
  ObligationItem,
  PlanData,
  ReportRecord,
  RoutineItem,
  TaskItem,
  XOState,
} from '../types';
import { addDays, nextBillDueDate, todayStr, uid } from '../utils/dates';

const DATA_KEY = 'xo-react-data-v1';
const LOOK_KEY = 'xo-react-look-v1';

function buildSampleState(): XOState {
  const t = todayStr();
  const nowIso = new Date().toISOString();
  const routines: RoutineItem[] = DEFAULT_ROUTINES.map((r, idx) => ({
    ...r,
    id: `routine-${idx + 1}`,
  }));

  const ticks: Record<string, boolean> = {};
  for (let offset = -5; offset <= -1; offset++) {
    const d = addDays(t, offset);
    ticks[`tick:routine-1:${d}`] = true;
    ticks[`tick:routine-2:${d}`] = true;
    ticks[`tick:routine-3:${d}`] = offset !== -3;
    ticks[`tick:routine-4:${d}`] = offset !== -2;
    ticks[`tick:routine-5:${d}`] = true;
    ticks[`tick:routine-6:${d}`] = offset % 2 === 0;
  }
  ticks[`tick:routine-1:${t}`] = true;

  const tasks: TaskItem[] = [
    {
      id: 'demo-task-1',
      title: 'Confirm GP appointment referral letter',
      firstStep: 'Open the desk folder and find the clinic number',
      priority: 'high',
      status: 'doing',
      done: false,
      due: addDays(t, 1),
      today: t,
      estMinutes: 20,
      tags: ['Health'],
      place: 'Phone',
      focus: 'low',
      court: false,
      subtasks: [
        { id: 'st-1', title: 'Check clinic opening hours', done: true },
        { id: 'st-2', title: 'Call reception to confirm', done: false },
      ],
      notes: 'Ask them to email a copy as well as posting it.',
      createdAt: nowIso,
      updatedAt: nowIso,
      demo: true,
    },
    {
      id: 'demo-task-2',
      title: 'Sort weekly groceries and meal prep list',
      firstStep: 'Check what is already in the fridge',
      priority: 'normal',
      status: 'todo',
      done: false,
      due: addDays(t, 2),
      today: t,
      estMinutes: 25,
      tags: ['Home'],
      place: 'Home',
      focus: 'low',
      court: false,
      subtasks: [],
      notes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
      demo: true,
    },
    {
      id: 'demo-task-3',
      title: 'Send updated payslips to legal aid',
      firstStep: 'Download the two PDF statements from online banking',
      priority: 'high',
      status: 'todo',
      done: false,
      due: addDays(t, 3),
      today: t,
      estMinutes: 30,
      tags: ['Admin', 'Money'],
      place: 'Computer',
      focus: 'medium',
      court: true,
      subtasks: [],
      notes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
      demo: true,
    },
    {
      id: 'demo-task-4',
      title: 'Walk along the river track with Sam',
      firstStep: 'Message Sam to pick a time',
      priority: 'low',
      status: 'todo',
      done: false,
      due: addDays(t, 4),
      today: '',
      estMinutes: 45,
      tags: ['People', 'Health'],
      place: 'Out',
      focus: 'low',
      court: false,
      subtasks: [],
      notes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
      demo: true,
    },
  ];

  const appointments: AppointmentItem[] = [
    {
      id: 'demo-appt-1',
      title: 'Psychologist session',
      date: t,
      time: '14:30',
      place: 'St Georges Terrace Clinic, Level 4',
      travel: 25,
      prep: 15,
      court: false,
      notes: 'Bring notes from this week\u2019s check-ins.',
      demo: true,
    },
    {
      id: 'demo-appt-2',
      title: 'Community supervision check-in',
      date: addDays(t, 3),
      time: '10:00',
      place: 'Perth Central Office',
      travel: 30,
      prep: 15,
      court: false,
      notes: '',
      demo: true,
    },
    {
      id: 'demo-appt-3',
      title: 'Magistrates Court mention',
      date: addDays(t, 9),
      time: '09:30',
      place: 'Central Law Courts, Room 31',
      travel: 35,
      prep: 30,
      court: true,
      notes: 'Meet duty lawyer 20 minutes before.',
      demo: true,
    },
  ];

  const bills: BillItem[] = [
    {
      id: 'demo-bill-1',
      name: 'Rent',
      amount: 460,
      due: addDays(t, 2),
      repeat: 'fortnightly',
      autopay: true,
      finished: false,
      lastPaid: addDays(t, -12),
      notes: 'Scheduled direct debit',
      demo: true,
    },
    {
      id: 'demo-bill-2',
      name: 'Electricity',
      amount: 148.5,
      due: addDays(t, 5),
      repeat: 'quarterly',
      autopay: false,
      finished: false,
      lastPaid: '',
      notes: 'BPAY reference on fridge magnet',
      demo: true,
    },
    {
      id: 'demo-bill-3',
      name: 'Mobile phone',
      amount: 45,
      due: addDays(t, 11),
      repeat: 'monthly',
      autopay: true,
      finished: false,
      lastPaid: addDays(t, -19),
      notes: '',
      demo: true,
    },
  ];

  const yesterday = addDays(t, -1);
  const checkins: Record<string, CheckinEntry> = {
    [`checkin:morning:${yesterday}`]: {
      id: `checkin:morning:${yesterday}`,
      type: 'morning',
      day: yesterday,
      sleep: '6 to 7',
      body: ['steady', 'quiet'],
      fuel: 'both',
      goodLife: 'Keep my afternoon calm and cook a proper dinner.',
      updatedAt: nowIso,
      demo: true,
    },
    [`checkin:evening:${yesterday}`]: {
      id: `checkin:evening:${yesterday}`,
      type: 'evening',
      day: yesterday,
      did: ['ate proper meals', 'drank enough water', 'moved my body or went for a walk', 'worked or studied'],
      body: ['settled', 'tired'],
      signs: 'no',
      wentOk: 'Finished work on time and had a quiet walk before dusk.',
      firstTomorrow: 'Eat breakfast and confirm the clinic referral.',
      updatedAt: nowIso,
      demo: true,
    },
  };

  const plan: PlanData = {
    variant: 'online',
    answers: {
      good_matters: 'Steady daily structure, honest friendships, meaningful work, and staying accountable.',
      good_ways: 'Keeping regular meal and sleep times, walking most mornings, and speaking up early when stressed.',
      strengths: 'Calm under routine, practical problem solving, and sticking to written checklists.',
      lean: 'Sam (brother), Dr Patel (psychologist), and Chris from the walking group.',
      signs: 'Staying up past 23:00 scrolling, skipping meals, ignoring messages for more than a day, feeling flat and isolated.',
      instead: 'Put the phone on the kitchen bench, make a cup of tea, and message Sam before 20:00.',
      team: 'Sam - 0400 123 456\nDr Patel Clinic - (08) 9000 1122',
      slip: '1. Step away from the device straight away.\n2. Call Sam or Lifeline if late at night.\n3. Write down what led up to it and bring it to my next session.',
    },
    updatedAt: nowIso,
  };

  const notes: NoteItem[] = [
    {
      id: 'demo-note-1',
      title: 'Questions for next session',
      folder: 'Appointments',
      body: '## Topics to cover\n\n- How the new evening wind-down routine is working\n- Strategies for handling quiet Sunday afternoons\n- Updating box 6 in **My plan**',
      pinned: true,
      updatedAt: nowIso,
      demo: true,
    },
    {
      id: 'demo-note-2',
      title: 'Simple weekday meals',
      folder: 'Home',
      body: '1. Oats with banana and peanut butter\n2. Toasted cheese and tomato sandwich\n3. Stir-fry vegetables with rice and tofu\n4. Pasta with tinned tomatoes and spinach',
      pinned: false,
      updatedAt: nowIso,
      demo: true,
    },
  ];

  const obligations: ObligationItem[] = [
    {
      id: 'demo-ob-1',
      text: 'Phone check-in with reporting officer',
      schedule: 'weekly',
      weekday: 3,
      time: '10:00',
      demo: true,
    },
    {
      id: 'demo-ob-2',
      text: 'Keep devices in shared living area after 22:00',
      schedule: 'daily',
      weekday: 0,
      time: '22:00',
      demo: true,
    },
  ];

  const reports: ReportRecord[] = [
    {
      id: 'demo-rep-1',
      date: addDays(t, -6),
      who: 'Case officer M. Taylor',
      summary: 'Confirmed weekly phone check-in and updated work shift hours.',
      demo: true,
    },
  ];

  return {
    tasks,
    appointments,
    routines,
    ticks,
    bills,
    checkins,
    plan,
    notes,
    obligations,
    reports,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function loadState(): XOState {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<XOState>;
      return {
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
        routines: Array.isArray(parsed.routines) ? parsed.routines : [],
        ticks: parsed.ticks && typeof parsed.ticks === 'object' ? parsed.ticks : {},
        bills: Array.isArray(parsed.bills) ? parsed.bills : [],
        checkins: parsed.checkins && typeof parsed.checkins === 'object' ? parsed.checkins : {},
        plan: parsed.plan && typeof parsed.plan === 'object'
          ? { variant: parsed.plan.variant || '', answers: parsed.plan.answers || {}, updatedAt: parsed.plan.updatedAt || '' }
          : { variant: '', answers: {}, updatedAt: '' },
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        obligations: Array.isArray(parsed.obligations) ? parsed.obligations : [],
        reports: Array.isArray(parsed.reports) ? parsed.reports : [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      };
    }
  } catch {
    // Fall back to sample state
  }
  return buildSampleState();
}

function loadLook(): LookPrefs {
  try {
    const raw = localStorage.getItem(LOOK_KEY);
    if (raw) return { ...DEFAULT_LOOK, ...JSON.parse(raw) };
  } catch {
    // Ignore storage error
  }
  return { ...DEFAULT_LOOK };
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'good' | 'neutral' | 'bad';
}

interface StoreContextValue {
  state: XOState;
  look: LookPrefs;
  resolvedScheme: 'light' | 'dark';
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'good' | 'neutral' | 'bad') => void;
  updateLook: (patch: Partial<LookPrefs>) => void;
  resetLook: () => void;
  // Tasks
  saveTask: (task: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => TaskItem;
  deleteTask: (id: string) => void;
  toggleTaskDone: (id: string) => void;
  toggleTaskToday: (id: string) => void;
  // Appointments
  saveAppointment: (appt: Omit<AppointmentItem, 'id'> & { id?: string }) => void;
  deleteAppointment: (id: string) => void;
  // Routine & ticks
  saveRoutine: (r: Omit<RoutineItem, 'id'> & { id?: string }) => void;
  deleteRoutine: (id: string) => void;
  isTicked: (ref: string, day?: string) => boolean;
  setTick: (ref: string, on: boolean, day?: string) => void;
  // Bills
  saveBill: (bill: Omit<BillItem, 'id'> & { id?: string }) => void;
  deleteBill: (id: string) => void;
  markBillPaid: (id: string) => void;
  // Check-ins
  saveCheckin: (entry: CheckinEntry) => void;
  // Plan
  updatePlan: (patch: Partial<PlanData>) => void;
  setPlanAnswer: (key: string, value: string) => void;
  // Notes
  saveNote: (note: Omit<NoteItem, 'id' | 'updatedAt'> & { id?: string }) => NoteItem;
  deleteNote: (id: string) => void;
  // Obligations & reports
  saveObligation: (ob: Omit<ObligationItem, 'id'> & { id?: string }) => void;
  deleteObligation: (id: string) => void;
  saveReport: (rep: Omit<ReportRecord, 'id'> & { id?: string }) => void;
  deleteReport: (id: string) => void;
  // Settings & data management
  updateSettings: (patch: Partial<AppSettings>) => void;
  loadDemoData: () => void;
  clearDemoData: () => void;
  importStateJson: (jsonText: string) => boolean;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<XOState>(loadState);
  const [look, setLook] = useState<LookPrefs>(loadLook);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedScheme: 'light' | 'dark' = look.scheme === 'system' ? (systemDark ? 'dark' : 'light') : look.scheme;

  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(LOOK_KEY, JSON.stringify(look));
    } catch {
      // Ignore storage quota errors
    }
    const root = document.documentElement;
    root.dataset.scheme = resolvedScheme;
    const theme = THEMES.find((t) => t.id === look.themeId) || THEMES[0];
    root.style.setProperty('--nh', String(theme.tokens.nh));
    root.style.setProperty('--nc', String(theme.tokens.nc));
    root.style.setProperty('--ah', String(theme.tokens.ah));
    root.style.setProperty('--ac', String(theme.tokens.ac));
    root.style.setProperty('--wh', String(theme.tokens.wh));
    root.style.setProperty('--al', String(theme.tokens.al));
    root.style.setProperty('--ad', String(theme.tokens.ad));
    root.style.setProperty('--pl', String(theme.tokens.pl));

    const pair = FONT_PAIRS[look.fontPair] || FONT_PAIRS.default;
    root.style.setProperty('--font-body', pair.body);
    root.style.setProperty('--font-head', pair.head);
    root.style.setProperty('--base-n', String(look.baseSize));
    root.style.setProperty('--d', String((DENSITY_VALUES[look.density] || DENSITY_VALUES.regular).value));
  }, [look, resolvedScheme]);

  const notify = useCallback((text: string, tone: 'good' | 'neutral' | 'bad' = 'neutral') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const updateLook = useCallback((patch: Partial<LookPrefs>) => {
    setLook((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetLook = useCallback(() => {
    setLook({ ...DEFAULT_LOOK });
    notify('Appearance reset to default');
  }, [notify]);

  const saveTask = useCallback(
    (input: Omit<TaskItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): TaskItem => {
      const now = new Date().toISOString();
      let saved!: TaskItem;
      setState((prev) => {
        const existing = input.id ? prev.tasks.find((t) => t.id === input.id) : undefined;
        saved = {
          ...input,
          id: existing?.id || input.id || uid('task'),
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        const tasks = existing
          ? prev.tasks.map((t) => (t.id === saved.id ? saved : t))
          : [saved, ...prev.tasks];
        return { ...prev, tasks };
      });
      return saved;
    },
    [],
  );

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const done = !t.done;
        return { ...t, done, status: done ? 'done' : 'todo', updatedAt: now };
      }),
    }));
  }, []);

  const toggleTaskToday = useCallback(
    (id: string) => {
      const tDay = todayStr();
      let blocked = false;
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        const isPicked = target.today === tDay;
        if (!isPicked) {
          const pickedCount = prev.tasks.filter((t) => t.today === tDay && !t.done).length;
          if (pickedCount >= 3) {
            blocked = true;
            return prev;
          }
        }
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id ? { ...t, today: isPicked ? '' : tDay, updatedAt: new Date().toISOString() } : t,
          ),
        };
      });
      if (blocked) {
        notify('Today already has three tasks picked. Unpick one first.', 'neutral');
      }
    },
    [notify],
  );

  const saveAppointment = useCallback((appt: Omit<AppointmentItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      const id = appt.id || uid('appt');
      const exists = prev.appointments.some((a) => a.id === id);
      const next: AppointmentItem = { ...appt, id };
      return {
        ...prev,
        appointments: exists ? prev.appointments.map((a) => (a.id === id ? next : a)) : [...prev.appointments, next],
      };
    });
  }, []);

  const deleteAppointment = useCallback((id: string) => {
    setState((prev) => ({ ...prev, appointments: prev.appointments.filter((a) => a.id !== id) }));
  }, []);

  const saveRoutine = useCallback((r: Omit<RoutineItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      const id = r.id || uid('routine');
      const exists = prev.routines.some((item) => item.id === id);
      const next: RoutineItem = { ...r, id };
      return {
        ...prev,
        routines: exists ? prev.routines.map((item) => (item.id === id ? next : item)) : [...prev.routines, next],
      };
    });
  }, []);

  const deleteRoutine = useCallback((id: string) => {
    setState((prev) => ({ ...prev, routines: prev.routines.filter((r) => r.id !== id) }));
  }, []);

  const isTicked = useCallback(
    (ref: string, day = todayStr()) => Boolean(state.ticks[`tick:${ref}:${day}`]),
    [state.ticks],
  );

  const setTick = useCallback((ref: string, on: boolean, day = todayStr()) => {
    const key = `tick:${ref}:${day}`;
    setState((prev) => {
      const nextTicks = { ...prev.ticks };
      if (on) nextTicks[key] = true;
      else delete nextTicks[key];
      return { ...prev, ticks: nextTicks };
    });
  }, []);

  const saveBill = useCallback((bill: Omit<BillItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      const id = bill.id || uid('bill');
      const exists = prev.bills.some((b) => b.id === id);
      const next: BillItem = { ...bill, id };
      return {
        ...prev,
        bills: exists ? prev.bills.map((b) => (b.id === id ? next : b)) : [...prev.bills, next],
      };
    });
  }, []);

  const deleteBill = useCallback((id: string) => {
    setState((prev) => ({ ...prev, bills: prev.bills.filter((b) => b.id !== id) }));
  }, []);

  const markBillPaid = useCallback(
    (id: string) => {
      const t = todayStr();
      let msg = 'Marked paid';
      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => {
          if (b.id !== id) return b;
          if (b.repeat === 'none') {
            msg = `${b.name} marked paid`;
            return { ...b, finished: true, lastPaid: t };
          }
          const nextDue = nextBillDueDate(b.due, b.repeat);
          msg = `${b.name} paid. Next due ${nextDue}`;
          return { ...b, due: nextDue, lastPaid: t };
        }),
      }));
      notify(msg, 'good');
    },
    [notify],
  );

  const saveCheckin = useCallback(
    (entry: CheckinEntry) => {
      setState((prev) => ({
        ...prev,
        checkins: { ...prev.checkins, [entry.id]: { ...entry, updatedAt: new Date().toISOString() } },
      }));
      notify('Check-in saved', 'good');
    },
    [notify],
  );

  const updatePlan = useCallback((patch: Partial<PlanData>) => {
    setState((prev) => ({
      ...prev,
      plan: { ...prev.plan, ...patch, updatedAt: new Date().toISOString() },
    }));
  }, []);

  const setPlanAnswer = useCallback((key: string, value: string) => {
    setState((prev) => ({
      ...prev,
      plan: {
        ...prev.plan,
        answers: { ...prev.plan.answers, [key]: value },
        updatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  const saveNote = useCallback((note: Omit<NoteItem, 'id' | 'updatedAt'> & { id?: string }): NoteItem => {
    const now = new Date().toISOString();
    let saved!: NoteItem;
    setState((prev) => {
      const id = note.id || uid('note');
      const exists = prev.notes.some((n) => n.id === id);
      saved = { ...note, id, updatedAt: now };
      return {
        ...prev,
        notes: exists ? prev.notes.map((n) => (n.id === id ? saved : n)) : [saved, ...prev.notes],
      };
    });
    return saved;
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }, []);

  const saveObligation = useCallback((ob: Omit<ObligationItem, 'id'> & { id?: string }) => {
    setState((prev) => {
      const id = ob.id || uid('ob');
      const exists = prev.obligations.some((o) => o.id === id);
      const next: ObligationItem = { ...ob, id };
      return {
        ...prev,
        obligations: exists ? prev.obligations.map((o) => (o.id === id ? next : o)) : [...prev.obligations, next],
      };
    });
  }, []);

  const deleteObligation = useCallback((id: string) => {
    setState((prev) => ({ ...prev, obligations: prev.obligations.filter((o) => o.id !== id) }));
  }, []);

  const saveReport = useCallback((rep: Omit<ReportRecord, 'id'> & { id?: string }) => {
    setState((prev) => {
      const id = rep.id || uid('rep');
      const exists = prev.reports.some((r) => r.id === id);
      const next: ReportRecord = { ...rep, id };
      return {
        ...prev,
        reports: exists ? prev.reports.map((r) => (r.id === id ? next : r)) : [next, ...prev.reports],
      };
    });
  }, []);

  const deleteReport = useCallback((id: string) => {
    setState((prev) => ({ ...prev, reports: prev.reports.filter((r) => r.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState(buildSampleState());
    notify('Sample data loaded', 'good');
  }, [notify]);

  const clearDemoData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !t.demo),
      appointments: prev.appointments.filter((a) => !a.demo),
      bills: prev.bills.filter((b) => !b.demo),
      notes: prev.notes.filter((n) => !n.demo),
      obligations: prev.obligations.filter((o) => !o.demo),
      reports: prev.reports.filter((r) => !r.demo),
      checkins: Object.fromEntries(Object.entries(prev.checkins).filter(([, v]) => !v.demo)),
    }));
    notify('Sample entries removed');
  }, [notify]);

  const importStateJson = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<XOState>;
        if (!parsed || typeof parsed !== 'object') return false;
        setState((prev) => ({
          ...prev,
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || prev.settings) },
        }));
        notify('Data imported', 'good');
        return true;
      } catch {
        notify('Could not read that JSON file', 'bad');
        return false;
      }
    },
    [notify],
  );

  const resetAllData = useCallback(() => {
    setState({
      tasks: [],
      appointments: [],
      routines: DEFAULT_ROUTINES.map((r, i) => ({ ...r, id: `routine-${i + 1}` })),
      ticks: {},
      bills: [],
      checkins: {},
      plan: { variant: '', answers: {}, updatedAt: '' },
      notes: [],
      obligations: [],
      reports: [],
      settings: { ...DEFAULT_SETTINGS },
    });
    notify('All entries cleared');
  }, [notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      look,
      resolvedScheme,
      toasts,
      notify,
      updateLook,
      resetLook,
      saveTask,
      deleteTask,
      toggleTaskDone,
      toggleTaskToday,
      saveAppointment,
      deleteAppointment,
      saveRoutine,
      deleteRoutine,
      isTicked,
      setTick,
      saveBill,
      deleteBill,
      markBillPaid,
      saveCheckin,
      updatePlan,
      setPlanAnswer,
      saveNote,
      deleteNote,
      saveObligation,
      deleteObligation,
      saveReport,
      deleteReport,
      updateSettings,
      loadDemoData,
      clearDemoData,
      importStateJson,
      resetAllData,
    }),
    [
      state,
      look,
      resolvedScheme,
      toasts,
      notify,
      updateLook,
      resetLook,
      saveTask,
      deleteTask,
      toggleTaskDone,
      toggleTaskToday,
      saveAppointment,
      deleteAppointment,
      saveRoutine,
      deleteRoutine,
      isTicked,
      setTick,
      saveBill,
      deleteBill,
      markBillPaid,
      saveCheckin,
      updatePlan,
      setPlanAnswer,
      saveNote,
      deleteNote,
      saveObligation,
      deleteObligation,
      saveReport,
      deleteReport,
      updateSettings,
      loadDemoData,
      clearDemoData,
      importStateJson,
      resetAllData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
