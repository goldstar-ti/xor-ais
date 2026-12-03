export type NavKey =
  | 'today'
  | 'tasks'
  | 'diary'
  | 'routine'
  | 'bills'
  | 'checkin'
  | 'plan'
  | 'notes'
  | 'obligations'
  | 'appearance'
  | 'settings';

export type TaskPriority = 'high' | 'normal' | 'low';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskFocus = '' | 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  firstStep: string;
  priority: TaskPriority;
  status: TaskStatus;
  done: boolean;
  due: string; // YYYY-MM-DD or ''
  today: string; // YYYY-MM-DD if picked for that day, else ''
  estMinutes: number | null;
  tags: string[];
  place: string;
  focus: TaskFocus;
  court: boolean;
  subtasks: Subtask[];
  notes: string;
  createdAt: string;
  updatedAt: string;
  demo?: boolean;
}

export interface AppointmentItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  place: string;
  travel: number; // minutes
  prep: number; // minutes
  court: boolean;
  notes: string;
  demo?: boolean;
}

export type RoutineType = 'meal' | 'water' | 'medication' | 'sleep' | 'other';

export interface RoutineItem {
  id: string;
  label: string;
  time: string; // HH:MM
  type: RoutineType;
  active: boolean;
  demo?: boolean;
}

export type BillRepeat = 'none' | 'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'yearly';

export interface BillItem {
  id: string;
  name: string;
  amount: number;
  due: string; // YYYY-MM-DD
  repeat: BillRepeat;
  autopay: boolean;
  finished: boolean;
  lastPaid: string;
  notes: string;
  demo?: boolean;
}

export type CheckinType = 'morning' | 'evening' | 'weekly';
export type SignsAnswer = '' | 'no' | 'yes' | 'not sure';

export interface CheckinEntry {
  id: string; // checkin:morning:YYYY-MM-DD etc.
  type: CheckinType;
  day: string; // YYYY-MM-DD
  sleep?: string;
  body?: string[];
  fuel?: string;
  goodLife?: string;
  did?: string[];
  signs?: SignsAnswer;
  signsAction?: string;
  wentOk?: string;
  firstTomorrow?: string;
  weeklyAnswers?: Record<string, string>;
  updatedAt: string;
  demo?: boolean;
}

export type PlanVariant = '' | 'online' | 'contact';

export interface PlanData {
  variant: PlanVariant;
  answers: Record<string, string>;
  updatedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  folder: string;
  body: string;
  pinned: boolean;
  updatedAt: string;
  demo?: boolean;
}

export type ObligationSchedule = 'none' | 'daily' | 'weekly';

export interface ObligationItem {
  id: string;
  text: string;
  schedule: ObligationSchedule;
  weekday: number; // 0 = Sun .. 6 = Sat
  time: string; // HH:MM
  demo?: boolean;
}

export interface ReportRecord {
  id: string;
  date: string; // YYYY-MM-DD
  who: string;
  summary: string;
  demo?: boolean;
}

export interface AppSettings {
  name: string;
  tz: string;
  morningAt: string;
  eveningAt: string;
  weeklyDay: number;
  weeklyAt: string;
  logSigns: boolean;
  showGuard: boolean;
  taskTags: string[];
  taskPlaces: string[];
}

export type SchemeMode = 'light' | 'dark' | 'system';
export type FontPairId = 'default' | 'hyperlegible' | 'editorial' | 'mono';
export type DensityPreset = 'compact' | 'regular' | 'comfortable' | 'large';

export interface LookPrefs {
  scheme: SchemeMode;
  themeId: string;
  fontPair: FontPairId;
  baseSize: number;
  density: DensityPreset;
  sideCollapsed: boolean;
  title: string;
}

export interface XOState {
  tasks: TaskItem[];
  appointments: AppointmentItem[];
  routines: RoutineItem[];
  ticks: Record<string, boolean>; // tick:<ref>:<YYYY-MM-DD> -> true
  bills: BillItem[];
  checkins: Record<string, CheckinEntry>; // id -> CheckinEntry
  plan: PlanData;
  notes: NoteItem[];
  obligations: ObligationItem[];
  reports: ReportRecord[];
  settings: AppSettings;
}
