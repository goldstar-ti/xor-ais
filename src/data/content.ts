import type { AppSettings, DensityPreset, FontPairId, LookPrefs, PlanVariant, RoutineItem } from '../types';

export const DAILY_LINES: string[] = [
  'One thing at a time. The next thing is enough.',
  'You do not have to catch the first link. Catching any link early still steers you back.',
  'Eat something before you decide anything.',
  'Showing up to today\u2019s appointments counts.',
  'Call or message someone early, before things build up.',
  'Done roughly is still done.',
  'Do the small version.',
  'You have kept going through harder days than this one.',
  'Let someone you trust hear from you today.',
  'Rest counts as doing something.',
  'The plan works when it is used, even badly.',
  'Notice what is happening first. Then pick your next step.',
  'Better late than never. Go anyway.',
  'Today only needs three things from you.',
  'Drink some water. Then look at the list.',
  'After a rough hour, check what your body needs first.',
  'A missed day is a reason to restart today, from here.',
  'You can do the first two minutes of almost anything.',
  'Saying it awkwardly is better than not saying it.',
  'A low number is not a verdict on you.',
  'Notice it sooner, and come back to your plan.',
  'Ask instead of guessing.',
];

export const PLAN_GUARD =
  'For your protection, do not describe your offending behaviour or the child anywhere in this app. Write about needs, feelings and decisions.';

export const SUPPORT_SERVICES = [
  { name: 'Lifeline', number: '13 11 14', note: 'Crisis support, 24 hours' },
  { name: 'Stop It Now! Australia', number: '1800 01 1800', note: 'Anonymous helpline with limited hours' },
  { name: 'Emergency', number: '000', note: '' },
];

export interface PlanBoxDef {
  k: string;
  q: string;
  eg?: string;
}

export interface PlanSectionDef {
  n: number;
  title: string;
  note?: string;
  guard?: boolean;
  boxes: PlanBoxDef[];
}

export const PLAN_FIRST_ORDER = ['good_matters', 'good_ways', 'strengths', 'lean', 'team'];

export const PLAN_VARIANTS: Record<Exclude<PlanVariant, ''>, string> = {
  online: 'Plan with internet and device sections',
  contact: 'Plan with situational safety sections',
};

export const PLAN_SECTIONS: Record<Exclude<PlanVariant, ''>, PlanSectionDef[]> = {
  online: [
    {
      n: 1,
      title: 'My good life',
      note: 'The short version, the part you carry.',
      boxes: [
        { k: 'good_matters', q: 'What is most important to me in the life I want?' },
        {
          k: 'good_ways',
          q: 'What are healthy ways I can work towards those things?',
          eg: 'time with people I trust, steady work or study, keeping busy with things I enjoy.',
        },
      ],
    },
    {
      n: 2,
      title: 'My strengths and supports',
      boxes: [
        { k: 'strengths', q: 'What am I good at, and what helps me feel steady?' },
        { k: 'lean', q: 'Who are the people I can lean on?' },
      ],
    },
    {
      n: 3,
      title: 'Understanding my offending',
      note: 'Write about the need you were trying to meet and how you were feeling, not the details of what happened.',
      guard: true,
      boxes: [
        { k: 'around', q: 'What was going on in my life around that time?' },
        { k: 'feeling', q: 'What was I feeling, and what was I trying to find or get away from?' },
        { k: 'online_part', q: 'What part did going online play for me?' },
      ],
    },
    {
      n: 4,
      title: 'My high-risk feelings and times',
      boxes: [
        {
          k: 'risk',
          q: 'Which feelings or situations make things harder for me?',
          eg: 'feeling low or alone, being bored, being stressed, being awake and alone online late at night, using a screen to switch off from everything.',
        },
      ],
    },
    {
      n: 5,
      title: 'My internet and device plan',
      boxes: [
        {
          k: 'device_plan',
          q: 'How will I set up my devices so they support me, and who helps me keep to this?',
          eg: 'agreed filters or monitoring, devices used in shared spaces, set times away from screens, someone I check in with.',
        },
      ],
    },
    {
      n: 6,
      title: 'My early warning signs',
      note: 'Write each one as something you could check.',
      boxes: [
        {
          k: 'signs',
          q: 'What are the first signs that I am drifting off track?',
          eg: 'pulling away from people, more time alone online, telling myself little lies about it, feeling flat.',
        },
      ],
    },
    {
      n: 7,
      title: 'What I do instead',
      note: 'Give a person\u2019s name, not "someone".',
      boxes: [{ k: 'instead', q: 'When I notice those signs, what will I do, and who will I contact?' }],
    },
    {
      n: 8,
      title: 'Remembering the harm',
      note: 'Keep this in your own words.',
      boxes: [{ k: 'harm', q: 'Why does it matter to me that these images involve real children being harmed?' }],
    },
    {
      n: 9,
      title: 'My support team',
      note: 'People around you who are not offending, and at least one adult you can be honest with. Put each person on their own line with their number.',
      boxes: [{ k: 'team', q: 'Names and numbers of people I can call.' }],
    },
    {
      n: 10,
      title: 'My conditions',
      boxes: [{ k: 'conditions', q: 'What reporting or supervision conditions do I follow, and who is my contact?' }],
    },
    {
      n: 11,
      title: 'If I have a slip',
      boxes: [{ k: 'slip', q: 'What are my first three steps, and who do I tell straight away?' }],
    },
    {
      n: 12,
      title: 'My online life',
      note: 'What a screen was doing for you, and what has taken its place since. Do not score yourself against how things used to be.',
      boxes: [
        { k: 'online_before', q: 'What did a typical week online look like for me before?' },
        { k: 'online_now', q: 'What does a typical week look like for me now?' },
        { k: 'online_gave', q: 'What was going online giving me that I was not getting anywhere else?' },
        { k: 'online_avoid', q: 'What was it letting me avoid or switch off from?' },
        { k: 'online_filled', q: 'What has filled that gap since?' },
        { k: 'online_unfilled', q: 'What has not been filled yet?' },
        {
          k: 'online_add',
          q: 'One thing I will add this month.',
          eg: 'joining a local group or class, a regular catch-up with a friend, a physical hobby with a fixed weekly time.',
        },
      ],
    },
    {
      n: 13,
      title: 'My commitment',
      note: 'This plan is mine. I will keep it close, use it, and update it at every review.',
      boxes: [{ k: 'signed', q: 'Signed and dated' }],
    },
  ],
  contact: [
    {
      n: 1,
      title: 'My good life',
      note: 'The short version, the part you carry.',
      boxes: [
        { k: 'good_matters', q: 'What is most important to me in the life I want?' },
        {
          k: 'good_ways',
          q: 'What are healthy ways I can work towards those things?',
          eg: 'time with adults I trust, steady work or study, keeping busy with things I enjoy.',
        },
      ],
    },
    {
      n: 2,
      title: 'My strengths and supports',
      boxes: [
        { k: 'strengths', q: 'What am I good at, and what helps me feel steady?' },
        { k: 'lean', q: 'Who are the people I can lean on?' },
      ],
    },
    {
      n: 3,
      title: 'Understanding my offending',
      note: 'Write about the need you were trying to meet and how you were feeling, not the details of what happened.',
      guard: true,
      boxes: [
        { k: 'around', q: 'What was going on in my life around that time?' },
        { k: 'feeling', q: 'What was I feeling, and what need was I trying to meet in a harmful way?' },
      ],
    },
    {
      n: 4,
      title: 'My high-risk situations',
      boxes: [
        {
          k: 'risk',
          q: 'Which situations do I need to plan around to keep everyone safe?',
          eg: 'being alone with a child, unstructured time, times I feel low or rejected, alcohol or other substances.',
        },
      ],
    },
    {
      n: 5,
      title: 'My situational safety plan',
      boxes: [
        {
          k: 'safety_plan',
          q: 'How will I make sure I am not alone with a child, and who knows my plan?',
          eg: 'staying where other trusted adults are present, being open with the people around me, keeping away from roles that put me alone with children.',
        },
      ],
    },
    {
      n: 6,
      title: 'My early warning signs',
      note: 'Write each one as something you could check.',
      boxes: [
        {
          k: 'signs',
          q: 'What are the first signs that I am drifting off track?',
          eg: 'pulling away from people, dwelling on grievances, feeling low, keeping things secret.',
        },
      ],
    },
    {
      n: 7,
      title: 'What I do instead',
      note: 'Give a person\u2019s name, not "someone".',
      boxes: [{ k: 'instead', q: 'When I notice those signs, what will I do, and who will I contact?' }],
    },
    {
      n: 8,
      title: 'Remembering the harm',
      note: 'Keep this in your own words.',
      boxes: [{ k: 'harm', q: 'Why does it matter to me to keep children safe from harm?' }],
    },
    {
      n: 9,
      title: 'My support team',
      note: 'People around you who are not offending, and at least one adult you can be honest with. Put each person on their own line with their number.',
      boxes: [{ k: 'team', q: 'Names and numbers of people I can call.' }],
    },
    {
      n: 10,
      title: 'My conditions',
      boxes: [{ k: 'conditions', q: 'What reporting or supervision conditions do I follow, and who is my contact?' }],
    },
    {
      n: 11,
      title: 'Warning signs or a slip',
      boxes: [{ k: 'slip', q: 'What are my first three steps, and who do I tell straight away?' }],
    },
    {
      n: 13,
      title: 'My commitment',
      note: 'This plan is mine. I will keep it close, use it, and update it at every review.',
      boxes: [{ k: 'signed', q: 'Signed and dated' }],
    },
  ],
};

export const SLEEP_CHIPS = ['under 4 hours', '4 to 5', '6 to 7', '8 or more'];
export const FUEL_CHIPS = ['both', 'one of them', 'neither yet'];
export const SIGNS_CHIPS: Array<{ value: 'no' | 'yes' | 'not sure'; label: string }> = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
  { value: 'not sure', label: 'Not sure' },
];

export const BODY_CHIPS = {
  positive: ['calm', 'rested', 'loose', 'warm', 'clear headed', 'light', 'grounded', 'energised', 'settled', 'comfortable', 'steady'],
  neutral: ['okay', 'quiet', 'slow', 'sleepy', 'tired', 'hungry', 'full', 'thirsty', 'cold', 'hot', 'buzzing', 'unfocused', 'foggy'],
  negative: ['tight', 'tense', 'heavy', 'jittery', 'wired', 'restless', 'drained', 'flat', 'numb', 'sore', 'aching', 'headache', 'shallow breathing', 'clenched jaw', 'on edge', 'wound up', 'thoughts racing'],
};

export const DAY_CHIPS = {
  positive: [
    'moved my body or went for a walk',
    'went outside',
    'ate proper meals',
    'drank enough water',
    'got something off my list',
    'finished something',
    'kept an appointment',
    'spoke with someone in person or by phone',
    'helped someone out',
    'asked for help when I needed it',
    'took a break before burning out',
    'slept reasonably well last night',
    'spent time on a hobby',
    'tidied or organised my space',
    'laughed or enjoyed a moment',
    'stuck to a boundary',
  ],
  neutral: [
    'worked or studied',
    'ran errands or did chores',
    'stayed home all day',
    'was alone most of the day',
    'rested or napped',
    'watched something or read',
    'scrolled for a while',
    'had a quiet day',
    'went through the motions',
    'changed plans',
  ],
  negative: [
    'slept poorly or stayed up too late',
    'was online late with nothing to do',
    'missed my medication',
    'forgot to drink water',
    'skipped a meal',
    'sat in front of a screen all day',
    'put off something important',
    'cancelled or avoided something',
    'snapped at someone or had an argument',
    'felt overwhelmed and shut down',
    'spent too much time in my head',
    'ignored messages or calls',
  ],
};

export const WEEKLY_QUESTIONS = [
  { k: 'working', q: 'What has been working since last time.' },
  { k: 'slipping', q: 'What has been slipping.' },
  { k: 'changed', q: 'What has changed in my life that my plan does not cover yet.' },
  { k: 'signs', q: 'Which warning signs turned up, and what I did about them.' },
  { k: 'change', q: 'What is the one thing I am changing before the next review.' },
];

export const DEFAULT_ROUTINES: Omit<RoutineItem, 'id'>[] = [
  { label: 'Breakfast', time: '08:30', type: 'meal', active: true },
  { label: 'Water', time: '10:30', type: 'water', active: true },
  { label: 'Lunch', time: '12:30', type: 'meal', active: true },
  { label: 'Water', time: '15:00', type: 'water', active: true },
  { label: 'Dinner', time: '18:30', type: 'meal', active: true },
  { label: 'Wind down for sleep', time: '23:00', type: 'sleep', active: true },
];

export const DEFAULT_SETTINGS: AppSettings = {
  name: 'Captain',
  tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Australia/Perth',
  morningAt: '09:00',
  eveningAt: '21:30',
  weeklyDay: 0,
  weeklyAt: '17:00',
  logSigns: true,
  showGuard: true,
  taskTags: ['Home', 'Money', 'Health', 'Admin', 'People'],
  taskPlaces: ['Home', 'Out', 'Phone', 'Computer'],
};

export interface ThemeDef {
  id: string;
  name: string;
  note: string;
  tokens: {
    nh: number;
    nc: number;
    ah: number;
    ac: number;
    wh: number;
    al: number;
    ad: number;
    pl: number;
  };
  swatch: string;
}

export const THEMES: ThemeDef[] = [
  {
    id: 'foliage',
    name: 'Foliage',
    note: 'Calm eucalyptus paper with deep moss accent',
    tokens: { nh: 150, nc: 0.006, ah: 165, ac: 0.075, wh: 75, al: 0.42, ad: 0.8, pl: 0.965 },
    swatch: 'oklch(0.42 0.075 165)',
  },
  {
    id: 'harbour',
    name: 'Harbour',
    note: 'Cool sea slate with maritime blue accent',
    tokens: { nh: 230, nc: 0.007, ah: 245, ac: 0.095, wh: 65, al: 0.44, ad: 0.78, pl: 0.968 },
    swatch: 'oklch(0.44 0.095 245)',
  },
  {
    id: 'eucalypt',
    name: 'Eucalypt',
    note: 'Soft grey-green with teal accent',
    tokens: { nh: 185, nc: 0.008, ah: 195, ac: 0.085, wh: 70, al: 0.43, ad: 0.79, pl: 0.964 },
    swatch: 'oklch(0.43 0.085 195)',
  },
  {
    id: 'sandstone',
    name: 'Sandstone',
    note: 'Warm limestone paper with deep olive accent',
    tokens: { nh: 85, nc: 0.009, ah: 135, ac: 0.08, wh: 55, al: 0.42, ad: 0.79, pl: 0.962 },
    swatch: 'oklch(0.42 0.08 135)',
  },
  {
    id: 'slate',
    name: 'Slate',
    note: 'Neutral graphite paper with crisp ink accent',
    tokens: { nh: 255, nc: 0.004, ah: 255, ac: 0.055, wh: 72, al: 0.36, ad: 0.82, pl: 0.972 },
    swatch: 'oklch(0.36 0.055 255)',
  },
  {
    id: 'dusk',
    name: 'Dusk',
    note: 'Quiet plum tint with muted indigo accent',
    tokens: { nh: 285, nc: 0.007, ah: 278, ac: 0.085, wh: 70, al: 0.44, ad: 0.8, pl: 0.966 },
    swatch: 'oklch(0.44 0.085 278)',
  },
];

export const FONT_PAIRS: Record<FontPairId, { label: string; body: string; head: string }> = {
  default: {
    label: 'Google Sans Flex and Inter Tight',
    body: '"Google Sans Flex", system-ui, sans-serif',
    head: '"Inter Tight", system-ui, sans-serif',
  },
  hyperlegible: {
    label: 'Atkinson Hyperlegible Next',
    body: '"Atkinson Hyperlegible Next", system-ui, sans-serif',
    head: '"Atkinson Hyperlegible Next", system-ui, sans-serif',
  },
  editorial: {
    label: 'Fraunces and Lexend',
    body: '"Lexend", system-ui, sans-serif',
    head: '"Fraunces", Georgia, serif',
  },
  mono: {
    label: 'JetBrains Mono',
    body: '"JetBrains Mono", ui-monospace, monospace',
    head: '"JetBrains Mono", ui-monospace, monospace',
  },
};

export const DENSITY_VALUES: Record<DensityPreset, { label: string; value: number }> = {
  compact: { label: 'Compact', value: 0.78 },
  regular: { label: 'Regular', value: 0.9 },
  comfortable: { label: 'Comfortable', value: 1.05 },
  large: { label: 'Large', value: 1.2 },
};

export const DEFAULT_LOOK: LookPrefs = {
  scheme: 'light',
  themeId: 'foliage',
  fontPair: 'default',
  baseSize: 14,
  density: 'regular',
  sideCollapsed: false,
  title: 'XO',
};

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
