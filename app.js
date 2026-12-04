/* =====================================================================
   JEE COMMAND CENTER - app.js
   Local-first, no backend, no build step. All data in localStorage.
   ===================================================================== */
'use strict';

/* ----------------------------- Constants ---------------------------- */
const IST = 'Asia/Kolkata';
const EXAM_KEY = '2027-01-03';          // exam day
const EXAM_MOMENT = Date.UTC(2027, 0, 3, 3, 30); // 09:00 IST = 03:30 UTC
const START_KEY = '2026-12-04';         // Day 1
const LAST_PLAN_KEY = '2027-01-02';     // Day 30
const MAX_STUDY_MIN = 600;              // 10 h
const RANK = { '1': 1, '2': 2, '3': 3, 'X': 4 };
const RATING_LABEL = { 1: 'Strong', 2: 'Moderate', 3: 'Weak', 'X': 'Untouched' };
const SUBJECTS = ['Physics', 'Maths', 'Chemistry'];
const MISTAKE_CATS = ['Concept not understood', 'Formula forgotten', 'Calculation error',
  'Wrong approach', 'Silly mistake', 'Time management'];

/* Chapter database. subject, name, initial rating. */
const CH = [
  // Physics
  { id: 'P-units',  subject: 'Physics', name: 'Units & Dimensions, Basic Maths & Vectors', r: 1 },
  { id: 'P-kin1d',  subject: 'Physics', name: 'Kinematics 1D & Calculus', r: 1 },
  { id: 'P-kin2d',  subject: 'Physics', name: 'Kinematics 2D', r: 2 },
  { id: 'P-nlm',    subject: 'Physics', name: "Newton's Laws of Motion & Friction", r: 3 },
  { id: 'P-circ',   subject: 'Physics', name: 'Circular Motion', r: 2 },
  { id: 'P-wpe',    subject: 'Physics', name: 'Work, Power & Energy', r: 2 },
  { id: 'P-com',    subject: 'Physics', name: 'Centre of Mass, Momentum & Collision', r: 2 },
  { id: 'P-rot',    subject: 'Physics', name: 'Rotational Dynamics', r: 3 },
  { id: 'P-heat',   subject: 'Physics', name: 'Elasticity, Thermal Expansion, Calorimetry & Heat Transfer', r: 3 },
  { id: 'P-ktg',    subject: 'Physics', name: 'KTG & Thermodynamics', r: 2 },
  { id: 'P-fluid',  subject: 'Physics', name: 'Fluid Mechanics', r: 'X' },
  // Maths
  { id: 'M-set',    subject: 'Maths', name: 'Set Theory & Number System', r: 1 },
  { id: 'M-alg',    subject: 'Maths', name: 'Fundamentals of Algebra', r: 1 },
  { id: 'M-quad',   subject: 'Maths', name: 'Quadratic Equations', r: 2 },
  { id: 'M-log',    subject: 'Maths', name: 'Logarithm', r: 1 },
  { id: 'M-seq',    subject: 'Maths', name: 'Sequence & Progression', r: 2 },
  { id: 'M-trigr',  subject: 'Maths', name: 'Trigonometric Ratios & Identities', r: 1 },
  { id: 'M-trige',  subject: 'Maths', name: 'Trigonometric Equations', r: 1 },
  { id: 'M-geo',    subject: 'Maths', name: 'Fundamentals of Geometry', r: 1 },
  { id: 'M-soltri', subject: 'Maths', name: 'Solutions of Triangle', r: 1 },
  { id: 'M-det',    subject: 'Maths', name: 'Determinant', r: 1 },
  { id: 'M-line',   subject: 'Maths', name: 'Straight Line & Linear Inequality', r: 2 },
  { id: 'M-circle', subject: 'Maths', name: 'Circle', r: 2 },
  { id: 'M-parab',  subject: 'Maths', name: 'Parabola', r: 2 },
  { id: 'M-ellip',  subject: 'Maths', name: 'Ellipse', r: 2 },
  { id: 'M-hyper',  subject: 'Maths', name: 'Hyperbola', r: 2 },
  { id: 'M-binom',  subject: 'Maths', name: 'Binomial Theorem', r: 2 },
  { id: 'M-pc',     subject: 'Maths', name: 'Permutations & Combinations', r: 'X' },
  // Chemistry
  { id: 'C-quant',  subject: 'Chemistry', name: 'Quantum Numbers', r: 1 },
  { id: 'C-ptable', subject: 'Chemistry', name: 'Periodic Table', r: 1 },
  { id: 'C-bond',   subject: 'Chemistry', name: 'Chemical Bonding', r: 2 },
  { id: 'C-mole',   subject: 'Chemistry', name: 'Mole Concept', r: 1 },
  { id: 'C-conc',   subject: 'Chemistry', name: 'Concentration Terms', r: 1 },
  { id: 'C-redox',  subject: 'Chemistry', name: 'Redox Reactions', r: 2 },
  { id: 'C-igas',   subject: 'Chemistry', name: 'Ideal Gas', r: 2 },
  { id: 'C-rgas',   subject: 'Chemistry', name: 'Real Gas', r: 2 },
  { id: 'C-atom',   subject: 'Chemistry', name: 'Atomic Structure', r: 1 },
  { id: 'C-equil',  subject: 'Chemistry', name: 'Chemical Equilibrium', r: 'X' },
  { id: 'C-iupac',  subject: 'Chemistry', name: 'IUPAC', r: 1 },
  { id: 'C-goc',    subject: 'Chemistry', name: 'GOC', r: 3 },
  { id: 'C-purif',  subject: 'Chemistry', name: 'Purification of Organic Compounds', r: 2, note: 'handwriting unclear - rating editable' },
  { id: 'C-isom',   subject: 'Chemistry', name: 'Isomerism', r: 3 },
];
const CH_BY_ID = Object.fromEntries(CH.map(c => [c.id, c]));

/* 30-day plan: chapter ids per subject per day. */
const PLAN = {
  1:  { M: ['M-pc'] },
  2:  { M: ['M-pc'], P: ['P-kin2d'], C: ['C-goc'], rev: ['P-units', 'P-kin1d'] },
  3:  { M: ['M-pc'], P: ['P-kin2d'], C: ['C-goc'] },
  4:  { M: ['M-pc'], P: ['P-nlm'], C: ['C-isom'] },
  5:  { M: ['M-quad'], P: ['P-nlm'], C: ['C-isom'] },
  6:  { M: ['M-quad'], P: ['P-nlm'], C: ['C-isom'] },
  7:  { M: ['M-seq'], P: ['P-wpe'], C: ['C-equil'], test: true },
  8:  { M: ['M-seq'], P: ['P-wpe'], C: ['C-equil'] },
  9:  { M: ['M-binom'], P: ['P-com'], C: ['C-equil'] },
  10: { M: ['M-binom'], P: ['P-com'], C: ['C-equil'] },
  11: { M: ['M-line'], P: ['P-circ'], C: ['C-redox'] },
  12: { M: ['M-line'], P: ['P-circ'], C: ['C-redox'] },
  13: { M: ['M-circle'], P: ['P-rot'], C: ['C-igas'] },
  14: { M: ['M-circle'], P: ['P-rot'], C: ['C-igas'], test: true },
  15: { M: ['M-parab'], P: ['P-rot'], C: ['C-rgas'] },
  16: { M: ['M-parab'], P: ['P-rot'], C: ['C-rgas'] },
  17: { M: ['M-ellip'], P: ['P-heat'], C: ['C-bond'] },
  18: { M: ['M-ellip'], P: ['P-heat'], C: ['C-bond'] },
  19: { M: ['M-hyper'], P: ['P-heat'], C: ['C-purif'] },
  20: { M: ['M-hyper'], P: ['P-fluid'], C: ['C-purif'] },
  21: { M: ['M-set', 'M-alg'], P: ['P-fluid'], C: ['C-mole', 'C-conc'], test: true },
  22: { M: ['M-log', 'M-trigr'], P: ['P-fluid'], C: ['C-atom', 'C-quant'] },
  23: { M: ['M-trige', 'M-geo'], P: ['P-fluid'], C: ['C-ptable', 'C-iupac'] },
  24: { M: ['M-soltri', 'M-det'], P: ['P-ktg'], C: ['WEAK'] },
  25: { buffer: true },
  26: { special: 'reviseWeak' },
  27: { special: 'mock1' },
  28: { special: 'reviseMod' },
  29: { special: 'mock2' },
  30: { special: 'light' },
};

/* Default timetable (days 2-25). Times in minutes from IST midnight. */
const DEFAULT_TIMETABLE = [
  { s: 420, e: 600, subject: 'Maths', study: true, label: 'Maths' },
  { s: 600, e: 630, subject: null, study: false, label: 'Breakfast / break' },
  { s: 630, e: 810, subject: 'Physics', study: true, label: 'Physics' },
  { s: 810, e: 870, subject: null, study: false, label: 'Lunch and rest' },
  { s: 870, e: 1050, subject: 'Chemistry', study: true, label: 'Chemistry' },
  { s: 1050, e: 1080, subject: null, study: false, label: 'Break / walk' },
  { s: 1080, e: 1140, subject: 'Revision', study: true, label: 'Revision hour (or mixed test)' },
];

/* Strict-mode message bank. */
const STRICT = {
  sessionStart: (s, ch) => `Your ${s} session starts now. Open your notes and begin ${ch}. You have 3 hours. No unnecessary distractions.`,
  procrastinate: 'You are wasting your scheduled study time. Start the pending task now.',
  sessionEnd: 'Good. Record the number of questions solved and mark the mistakes. Do not move forward without reviewing your performance.',
  missed: 'You missed this session. It is still pending. Reschedule it instead of pretending it is completed.',
  targetMet: 'You completed your 10-hour study target. Record today\'s performance and prepare for tomorrow.',
  notStarted: (t) => `Your scheduled block "${t}" has started and the timer is not running. Begin now.`,
};

const DONT_LIST = [
  'No social media during study sessions.',
  "Don't spend the whole block watching lectures; solve questions.",
  "Don't skip question practice.",
  "Don't mark a chapter complete without testing yourself.",
  "Don't ignore incorrect questions.",
  "Don't keep changing the timetable to avoid difficult chapters.",
  "Don't sacrifice sleep to make up for poor planning.",
  "Don't count breaks as study hours.",
  "Don't carry forward unlimited unfinished work.",
];
const MUST_LIST = [
  'Start on time',
  'Finish the assigned chapter portion',
  'Solve the assigned questions',
  'Revise earlier chapters',
  'Update the error notebook',
  'Report actual study time',
  "Prepare tomorrow's tasks",
];

/* ----------------------------- Storage ------------------------------ */
const LS_KEY = 'jeecc_state_v1';
const DEFAULT_STATE = () => ({
  settings: {
    timetable: JSON.parse(JSON.stringify(DEFAULT_TIMETABLE)),
    lightsOut: '23:00',
    pomodoro: { on: false, work: 25, brk: 5 },
    notif: { pre10: true, blockStart: true, breakStart: true, revisionDue: true, missed: true, target: true, nightly: true },
    nightlyTime: '21:30',
    sound: true,
    totalMarks: 300,
    dark: false,
  },
  chapters: {},          // id -> {rating, flags:{...}, testScore, attempted, correct, minutes, studiedAt, mistakes}
  taskDone: {},          // dateKey -> { taskId -> {done, at, attempted, correct} }
  taskMoves: {},         // taskId -> {task, target}  (moved/rescheduled)
  extraTasks: [],        // tasks injected by "I am still weak"
  focus: {},             // dateKey -> {subject -> minutes}
  sessions: [],          // timer sessions
  practice: [],          // practice logs
  mistakes: [],          // mistake notebook
  mocks: [],             // mock tests
  examples: [],          // EXAMPLE data - never counted in real stats
  revisions: [],         // {id, chapterId, date, done, questions}
  mustDo: {},            // dateKey -> [indexes done]
  timer: { status: 'idle', startEpoch: 0, accumulatedMs: 0, lastSeen: 0, subject: 'Physics', chapter: '', taskId: '', taskMinutes: 90 },
  fired: {},             // firedKeys -> true (notification dedupe)
  reportSeen: {},        // dateKey -> true (daily report shown)
  ui: { route: 'dashboard' },
});

let S; // state
function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    S = raw ? migrate(JSON.parse(raw)) : DEFAULT_STATE();
  } catch (e) { console.warn('load failed', e); S = DEFAULT_STATE(); }
  for (const c of CH) if (!S.chapters[c.id]) {
    S.chapters[c.id] = { rating: c.r, flags: {}, testScore: null, attempted: 0, correct: 0, minutes: 0, studiedAt: null, mistakes: 0 };
  }
}
function migrate(s) {
  const d = DEFAULT_STATE();
  return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}), pomodoro: { ...d.settings.pomodoro, ...((s.settings || {}).pomodoro || {}) }, notif: { ...d.settings.notif, ...((s.settings || {}).notif || {}) }, timetable: (s.settings && s.settings.timetable && s.settings.timetable.length) ? s.settings.timetable : d.settings.timetable } };
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } }

/* ----------------------------- Date helpers ------------------------- */
const _fmt = new Intl.DateTimeFormat('en-GB', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
function istParts(d = new Date()) { const o = {}; _fmt.formatToParts(d).forEach(p => o[p.type] = p.value); return o; }
function dateKey(d = new Date()) { const p = istParts(d); return `${p.year}-${p.month}-${p.day}`; }
function nowMin(d = new Date()) { const p = istParts(d); return (+p.hour) * 60 + (+p.minute); }
function keyToMs(k) { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); }
function msToKey(ms) { const d = new Date(ms); return dateKey(new Date(d.getTime() + 5.5 * 3600 * 1000)); }
function addDays(k, n) { return msToKey(keyToMs(k) + n * 86400000); }
function dayNumber(k) { return Math.round((keyToMs(k) - keyToMs(START_KEY)) / 86400000) + 1; }
function dayKey(n) { return addDays(START_KEY, n - 1); }
function daysLeft(k) { return Math.round((keyToMs(EXAM_KEY) - keyToMs(k)) / 86400000); }
function keyDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function niceDate(k) { return keyDate(k).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); }
function hhmm(m) { return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function parseHM(str) { const [h, m] = (str || '0:0').split(':').map(Number); return h * 60 + (m || 0); }
function fmtHr(min) { const h = Math.floor(min / 60), m = min % 60; return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`; }

/* ----------------------------- Domain logic -------------------------- */
function chRating(id) { return S.chapters[id] ? S.chapters[id].rating : CH_BY_ID[id].r; }
function chRank(id) { return RANK[String(chRating(id))] || 4; }
function chName(id) { return CH_BY_ID[id] ? CH_BY_ID[id].name : id; }
function chSubject(id) { return CH_BY_ID[id] ? CH_BY_ID[id].subject : ''; }

function chStatus(id) {
  const c = S.chapters[id]; if (!c) return 'Untouched';
  const f = c.flags || {};
  if (c.rating === 1 && c.initialUpgraded) return 'Strong';
  if (f.test && f.review) return 'Testing';
  if (f.basic && f.jee) return 'Practising';
  if (f.concepts || f.notes || f.examples) return 'Learning';
  return 'Untouched';
}
function chAccuracy(id) { const c = S.chapters[id]; return c && c.attempted ? Math.round(100 * c.correct / c.attempted) : null; }
function chEvidence(id) {
  const c = S.chapters[id];
  if (c.testScore !== null && c.testScore !== undefined && c.testScore !== '') return { ok: +c.testScore >= 70, why: `chapter test score ${c.testScore}%` };
  if (c.attempted >= 20) { const a = 100 * c.correct / c.attempted; return { ok: a >= 75, why: `${c.attempted} questions at ${Math.round(a)}% accuracy` }; }
  return { ok: false, why: 'no chapter test score and fewer than 20 questions at 75%+ accuracy' };
}

/* Task templates per rating, for a 3-hour block. minutes + questions */
function templateFor(rank) {
  if (rank >= 3) return [ // 1.5h theory + examples, 1.5h problems = 180
    { kind: 'concepts', title: 'Learn concepts', min: 45, q: 0 },
    { kind: 'notes', title: 'Make short notes', min: 20, q: 0 },
    { kind: 'examples', title: 'Solved examples', min: 25, q: 0 },
    { kind: 'basic', title: 'Basic questions', min: 40, q: 14 },
    { kind: 'jee', title: 'JEE-level questions', min: 50, q: 16 },
  ];
  if (rank === 2) return [ // 30 min skim + 2.5h problems = 180
    { kind: 'notes', title: 'Theory skim + short notes', min: 30, q: 0 },
    { kind: 'basic', title: 'Basic questions', min: 60, q: 20 },
    { kind: 'jee', title: 'JEE-level questions', min: 90, q: 25 },
  ];
  return [
    { kind: 'basic', title: 'Mixed practice', min: 105, q: 30 },
    { kind: 'jee', title: 'JEE-level questions', min: 75, q: 25 },
  ];
}
const KINDDONE = { concepts: 'concepts', notes: 'notes', examples: 'examples', basic: 'basic', jee: 'jee', practice: 'basic', mixed: 'basic' };

function lastDayOf(chId) {
  let last = 0;
  for (let d = 1; d <= 25; d++) { const p = PLAN[d]; if (!p) continue; if ((p.M || []).includes(chId) || (p.P || []).includes(chId) || (p.C || []).includes(chId)) last = d; }
  return last;
}

function weakChapterIds(subject, minRank) {
  return CH.filter(c => c.subject === subject && chRank(c.id) >= minRank).sort((a, b) => chRank(b.id) - chRank(a.id)).map(c => c.id);
}

/* Schedule for a date. */
function getSchedule(k) {
  if (k >= EXAM_KEY) return null;
  const d = dayNumber(k);
  if (d < 1) return [];
  if (d === 1) return [{ s: 18 * 60, e: 21 * 60, subject: 'Maths', study: true, label: 'P&C (evening only)', chapters: ['M-pc'] }];
  if (d === 26) return [
    { s: 420, e: 630, subject: 'Maths', study: true, label: 'Revise weak chapters (Maths)', chapters: weakChapterIds('Maths', 3) },
    { s: 630, e: 840, subject: 'Physics', study: true, label: 'Revise weak chapters (Physics)', chapters: weakChapterIds('Physics', 3) },
    { s: 870, e: 1050, subject: 'Chemistry', study: true, label: 'Revise weak chapters (Chemistry)', chapters: weakChapterIds('Chemistry', 3) },
  ];
  if (d === 27 || d === 29) return [
    { s: 480, e: 660, subject: 'Mock', study: true, label: d === 27 ? 'Full Mock Test 1' : 'Full Mock Test 2', special: d === 27 ? 'mock1' : 'mock2' },
    { s: 690, e: 810, subject: 'Analysis', study: true, label: 'Mock analysis', special: d === 27 ? 'analyze1' : 'analyze2' },
    { s: 870, e: 1050, subject: 'Physics', study: true, label: 'Fix weak topics' },
    { s: 1080, e: 1200, subject: 'Maths', study: true, label: 'Fix weak topics (evening)' },
  ];
  if (d === 28) return [
    { s: 420, e: 600, subject: 'Maths', study: true, label: 'Revise moderate/weak Maths', chapters: weakChapterIds('Maths', 2) },
    { s: 630, e: 810, subject: 'Physics', study: true, label: 'Revise moderate/weak Physics', chapters: weakChapterIds('Physics', 2) },
    { s: 870, e: 1050, subject: 'Chemistry', study: true, label: 'Revise moderate/weak Chemistry', chapters: weakChapterIds('Chemistry', 2) },
    { s: 1080, e: 1140, subject: 'Revision', study: true, label: 'Formulas + error notebook' },
  ];
  if (d === 30) return [
    { s: 540, e: 780, subject: 'Revision', study: true, label: 'Formula sheets + error notebook', special: 'light1' },
    { s: 900, e: 1020, subject: 'Revision', study: true, label: 'Light PYQs', special: 'light2' },
  ];
  if (d === 25) return [
    { s: 420, e: 600, subject: 'Maths', study: true, label: 'Buffer: mixed Maths practice + backlog', special: 'bufM' },
    { s: 630, e: 810, subject: 'Physics', study: true, label: 'Buffer: Physics backlog', special: 'bufP' },
    { s: 870, e: 1050, subject: 'Chemistry', study: true, label: 'Buffer: Chemistry backlog', special: 'bufC' },
    { s: 1080, e: 1140, subject: 'Revision', study: true, label: 'Buffer revision / catch-up' },
  ];
  // days 2..24 : editable timetable
  const t = S.settings.timetable;
  const p = PLAN[d] || {};
  const chaptersFor = (subject) => {
    const key = subject === 'Maths' ? 'M' : subject === 'Physics' ? 'P' : subject === 'Chemistry' ? 'C' : null;
    if (!key) return [];
    let ids = p[key] || [];
    if (ids.includes('WEAK')) ids = weakChapterIds('Chemistry', 2).slice(0, 3);
    return ids;
  };
  return t.map(b => {
    const rev = b.subject === 'Revision';
    return {
      ...b, chapters: rev ? (p.rev || []) : chaptersFor(b.subject),
      test: rev && p.test ? 'Mixed test (25 questions)' : null,
    };
  });
}

/* Generate all tasks for a dateKey. Returns array of task objects:
   {id, day, dateKey, subject, chapterId, kind, title, minutes, questions} */
function genTasks(k) {
  const d = dayNumber(k);
  const out = [];
  const sched = getSchedule(k) || [];
  for (const b of sched) {
    if (!b.study) continue;
    if (b.special) {
      const specs = {
        mock1: [['Mock', '', 'mockrun', 'Full Mock Test 1 (3h)', 180, 75]],
        mock2: [['Mock', '', 'mockrun', 'Full Mock Test 2 (3h)', 180, 75]],
        analyze1: [['Analysis', '', 'analyze', 'Analyse Mock 1 paper', 120, 0]],
        analyze2: [['Analysis', '', 'analyze', 'Analyse Mock 2 paper', 120, 0]],
        light1: [['Revision', '', 'light', 'Formula sheets + error notebook', 240, 0]],
        light2: [['Revision', '', 'light', 'Light PYQs', 120, 15]],
        bufM: [['Maths', '', 'buffer', 'Mixed Maths practice + backlog', 180, 25]],
        bufP: [['Physics', '', 'buffer', 'Physics backlog', 180, 25]],
        bufC: [['Chemistry', '', 'buffer', 'Chemistry backlog', 180, 25]],
      }[b.special] || [];
      specs.forEach((sp, i) => out.push(mkTask(k, d, sp[0], sp[1], sp[2], sp[3], sp[4], sp[5], i)));
      continue;
    }
    if (b.subject === 'Revision') {
      if (b.test) {
        out.push(mkTask(k, d, 'Revision', '', 'mixedtest', b.test, 60, 25, 0));
        continue;
      }
      (b.chapters || []).forEach((cid, i) => out.push(mkTask(k, d, 'Revision', cid, 'revp', `Revision practice: ${chName(cid)}`, Math.round(60 / (b.chapters.length || 1)), 8, i)));
      if (!(b.chapters || []).length && d >= 2) out.push(mkTask(k, d, 'Revision', '', 'revgen', 'Revision: formulas + error notebook', 60, 0, 0));
      continue;
    }
    const ids = b.chapters && b.chapters.length ? b.chapters : [];
    const blockMin = b.e - b.s;
    if (!ids.length) {
      out.push(mkTask(k, d, b.subject, '', 'generic', b.label, blockMin, 20, 0));
      continue;
    }
    const per = blockMin / ids.length;
    ids.forEach((cid, ci) => {
      const tpl = templateFor(chRank(cid));
      const isLast = d === lastDayOf(cid);
      const avail = isLast ? Math.max(30, per - 60) : per; // leave room for test+review on the last day
      const scale = avail / 180;
      tpl.forEach(t => {
        out.push(mkTask(k, d, b.subject, cid, t.kind, `${t.title} (${chName(cid)})`, Math.round(t.min * scale), Math.round(t.q * scale), ci));
      });
      if (isLast) {
        out.push(mkTask(k, d, b.subject, cid, 'test', `Timed chapter test: ${chName(cid)}`, 30, 15, ci));
        out.push(mkTask(k, d, b.subject, cid, 'review', `Review mistakes: ${chName(cid)}`, 30, 0, ci));
      }
    });
  }
  return out;
}
function mkTask(k, d, subject, chapterId, kind, title, minutes, questions, ci) {
  return { id: `d${d}-${subject}-${chapterId || 'none'}-${kind}-${ci || 0}`, day: d, dateKey: k, subject, chapterId, kind, title, minutes, questions };
}

/* All tasks that "belong" to a date: generated minus moved-out, plus moved-in, plus extras. */
function tasksFor(k) {
  const gen = genTasks(k).filter(t => !S.taskMoves[t.id]);
  const movedIn = Object.values(S.taskMoves).filter(m => m.target === k).map(m => ({ ...m.task, dateKey: k, moved: true }));
  const extras = S.extraTasks.filter(t => t.date === k).map(t => ({ ...t, extra: true }));
  return [...gen, ...movedIn, ...extras];
}
function isTaskDone(k, id) { return !!(S.taskDone[k] && S.taskDone[k][id] && S.taskDone[k][id].done); }
function taskDoneInfo(k, id) { return (S.taskDone[k] && S.taskDone[k][id]) || null; }

function markTask(k, id, done) {
  if (!S.taskDone[k]) S.taskDone[k] = {};
  if (done) { if (!S.taskDone[k][id]) S.taskDone[k][id] = { done: true, at: Date.now() }; else S.taskDone[k][id].done = true; }
  else if (S.taskDone[k][id]) S.taskDone[k][id].done = false;
  save();
  const t = tasksFor(k).find(x => x.id === id);
  if (t && t.chapterId && t.kind) {
    const flag = KINDDONE[t.kind] || (t.kind === 'test' ? 'test' : t.kind === 'review' ? 'review' : t.kind);
    const c = S.chapters[t.chapterId];
    if (c) {
      c.flags = c.flags || {};
      if (done) c.flags[flag] = true; else c.flags[flag] = false;
      if (done && (t.kind === 'test')) { /* ask for score in chapter page */ }
    }
  }
}

function dayMinutes(k) { const f = S.focus[k] || {}; return Object.values(f).reduce((a, b) => a + b, 0); }
function sessionsFor(k, subject) { return S.sessions.filter(x => x.k === k && (!subject || x.subject === subject)); }

/* Missed / pending tasks: tasks from past blocks not done. */
function pendingTasks() {
  const k0 = dateKey(); const today = dayNumber(k0);
  const list = [];
  if (dayNumber(k0) >= 1 && k0 < EXAM_KEY) {
    const n = nowMin();
    for (const b of (getSchedule(k0) || [])) {
      if (!b.study || b.e >= n) continue;
      const sess = sessionsFor(k0, b.subject === 'Revision' ? null : b.subject);
      const matched = sess.some(s => s.subject === b.subject || (!b.chapters || !b.chapters.length));
      const blockTasks = tasksFor(k0).filter(t => t.subject === b.subject && !isTaskDone(k0, t.id));
      for (const t of blockTasks) list.push({ ...t, missedToday: !matched });
    }
  }
  for (let d = 1; d <= 30; d++) {
    const k = dayKey(d);
    if (k >= k0) break; // strictly past days
    if (k < '2026-12-04') continue;
    const dayTasks = tasksFor(k);
    const anySession = sessionsFor(k).length > 0;
    for (const t of dayTasks) if (!isTaskDone(k, t.id)) list.push({ ...t, missedDay: k, noSession: !anySession });
  }
  return list;
}

/* Streak: consecutive days ending today (or yesterday if today not yet qualified) with >= 60 focused minutes. */
function streak() {
  const k0 = dateKey(); let n = 0; let k = k0;
  if (dayMinutes(k0) >= 60) n++; else k = addDays(k0, -1);
  while (k >= START_KEY) { if (dayMinutes(k) >= 60) { n++; k = addDays(k, -1); } else break; }
  return n;
}

/* Revision scheduling */
function scheduleRevisions(chapterId, fromKey) {
  const offs = [1, 3, 7, 14];
  const ch = S.chapters[chapterId];
  ch.studiedAt = fromKey;
  let added = 0;
  for (const o of offs) {
    const k = addDays(fromKey, o);
    if (k > LAST_PLAN_KEY) continue; // dropped: would fall after 2 Jan
    if (S.revisions.some(r => r.chapterId === chapterId && r.date === k)) continue;
    S.revisions.push({ id: `rev-${chapterId}-${k}`, chapterId, date: k, done: false, questions: 0 });
    added++;
  }
  save(); return added;
}
function revisionsDue(k0 = dateKey()) {
  const weakFirst = (r) => {
    const rank = chRank(r.chapterId); const c = S.chapters[r.chapterId];
    const low = (c.testScore !== null && c.testScore !== undefined && c.testScore !== '' && +c.testScore < 60) ? 1 : 0;
    return rank * 10 + low;
  };
  return S.revisions.filter(r => !r.done && r.date <= k0 && r.date <= LAST_PLAN_KEY)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) || weakFirst(b) - weakFirst(a));
}
function upcomingRevisions(k0 = dateKey()) { return S.revisions.filter(r => !r.done && r.date > k0).sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 8); }

/* "What should I do now" resolution */
function nowContext() {
  const k = dateKey(); const d = dayNumber(k); const n = nowMin();
  if (k >= EXAM_KEY) return { examDay: true };
  if (d < 1) return { preStart: true, days: daysLeft(k) };
  if (d > 30) return { examDay: true };
  const sched = getSchedule(k) || [];
  const cur = sched.find(b => n >= b.s && n < b.e);
  if (cur && cur.study) {
    const dayT = tasksFor(k);
    const cand = dayT.filter(t => t.subject === cur.subject && !isTaskDone(k, t.id));
    let task = cand[0];
    if (!task && cur.subject !== 'Revision') {
      // any undone task today of any subject
      task = dayT.find(t => !isTaskDone(k, t.id));
    }
    return { k, block: cur, task, inBlock: true, remaining: cur.e - n };
  }
  // find next block today or tomorrow
  let next = sched.find(b => b.s > n);
  let nextK = k;
  if (!next) {
    for (let i = 1; i <= 8; i++) { const kk = addDays(k, i); const dd = dayNumber(kk); if (dd > 30 || kk >= EXAM_KEY) break; const sc = getSchedule(kk) || []; if (sc.length) { next = sc.find(b => b.study); nextK = kk; break; } }
    if (!next) return { k, noBlock: true };
  }
  return { k, next, nextK, countdownTo: nextK === k ? (next.s - n) * 60 : null, nextKDate: nextK };
}

/* =====================================================================
   UI LAYER — mobile-first rewrite
   ===================================================================== */

/* ── Helpers ── */
const $ = (s) => document.querySelector(s);
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtHr(min) {
  if (!min && min !== 0) return '—';
  min = Math.round(min);
  if (min <= 0) return '0m';
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}
function emptyState(msg) {
  return `<div class="text-center text-slate-400 text-sm py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">${msg}</div>`;
}

let audioCtx;
function beep() {
  if (!S.settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.frequency.value = 880; g.gain.setValueAtTime(0.1, audioCtx.currentTime);
    o.start(); o.stop(audioCtx.currentTime + 0.2);
  } catch (e) {}
}
function showBanner(title, body, ms = 7000) {
  const b = document.getElementById('banner');
  b.innerHTML = `<div class="toast"><b>${esc(title)}</b><div class="t-body">${esc(body)}</div></div>`;
  b.style.display = 'block';
  clearTimeout(b._t); b._t = setTimeout(() => b.style.display = 'none', ms);
}
function notify(key, title, body) {
  const fk = key + '|' + dateKey();
  if (S.fired[fk]) return; S.fired[fk] = true; save();
  showBanner(title, body); beep();
  if ('Notification' in window && Notification.permission === 'granted') {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(r =>
        r.showNotification(title, { body, icon: 'icons/icon.svg', tag: key, renotify: true })
      ).catch(() => { try { new Notification(title, { body }); } catch (e) {} });
    } else { try { new Notification(title, { body }); } catch (e) {} }
  }
}

/* ── Charts ── */
let charts = {};
function destroyCharts() {
  Object.values(charts).forEach(c => { try { c.destroy(); } catch (e) {} });
  charts = {};
}
function makeChart(id, cfg, emptyMsg, hasData) {
  const el = document.getElementById(id); if (!el) return;
  if (!hasData) {
    el.style.display = 'none';
    el.insertAdjacentHTML('afterend', emptyState(emptyMsg));
    return;
  }
  const dark = document.documentElement.classList.contains('dark');
  Chart.defaults.color = dark ? '#94a3b8' : '#475569';
  Chart.defaults.borderColor = dark ? '#334155' : '#e2e8f0';
  if (charts[id]) { try { charts[id].destroy(); } catch(e) {} }
  charts[id] = new Chart(el.getContext('2d'), cfg);
}

/* ── Router ── */
const ROUTES = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'today',     label: 'Today',     icon: '📌' },
  { id: 'plan',      label: '30-Day',    icon: '🗓' },
  { id: 'chapters',  label: 'Chapters',  icon: '📚' },
  { id: 'timer',     label: 'Timer',     icon: '⏱' },
  { id: 'practice',  label: 'Practice',  icon: '✍️' },
  { id: 'mocks',     label: 'Mocks',     icon: '📝' },
  { id: 'settings',  label: 'Settings',  icon: '⚙️' },
];
const BOT_NAV = ['dashboard','today','timer','chapters','plan','practice','mocks','settings'];

function route() {
  const h = location.hash.replace(/^#/, '') || 'dashboard';
  const base = h.split('/')[0].split('?')[0];
  return ROUTES.some(r => r.id === base) ? h : 'dashboard';
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', !!S.settings.dark);
  ['theme-toggle', 'theme-toggle-desk'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.textContent = S.settings.dark ? '☀️' : '🌙';
  });
  const mc = document.getElementById('theme-color-meta');
  if (mc) mc.content = S.settings.dark ? '#3730a3' : '#4f46e5';
}

function renderNav() {
  const cur = route().split('/')[0].split('?')[0];
  const nav = document.getElementById('nav');
  if (nav) nav.innerHTML = ROUTES.map(r =>
    `<a class="nav-link ${r.id === cur ? 'active' : ''}" href="#${r.id}">
       <span>${r.icon}</span><span>${r.label}</span>
     </a>`).join('');
  const bn = document.getElementById('bottomnav');
  if (bn) bn.innerHTML = BOT_NAV.map(id => {
    const r = ROUTES.find(x => x.id === id);
    const active = r.id === cur;
    return `<a href="#${r.id}" class="${active ? 'active' : ''}">
      <span class="nb-icon${active ? ' nb-icon-bg' : ''}">${r.icon}</span>
      <span>${r.label}</span>
    </a>`;
  }).join('');
  const k = dateKey(); const d = dayNumber(k); const dl = daysLeft(k);
  const meta = document.getElementById('tb-meta');
  if (meta) meta.textContent = (d >= 1 && d <= 30 ? `Day ${d}/30` : d > 30 ? 'Plan done' : 'Starts 4 Dec') + ` · ${Math.max(0, dl)}d left`;
  const sbDay = document.getElementById('sb-day');
  if (sbDay) sbDay.textContent = d >= 1 && d <= 30 ? `Day ${d} of 30` : d > 30 ? 'Plan complete' : 'Starts 4 Dec 2026';
  const sbCount = document.getElementById('sb-count');
  if (sbCount) sbCount.textContent = dl >= 0 ? `${dl} days to exam` : 'Exam over';
}

function render() {
  renderNav();
  destroyCharts();
  applyTheme();
  const r = route();
  const main = document.getElementById('main');
  if (r.startsWith('chapter/')) renderChapterDetail(main, r.split('/')[1]);
  else switch (r) {
    case 'dashboard': renderDashboard(main); break;
    case 'today':     renderToday(main);     break;
    case 'plan':      renderPlan(main);      break;
    case 'chapters':  renderChapters(main);  break;
    case 'timer':     renderTimer(main);     break;
    case 'practice':  renderPractice(main);  break;
    case 'mocks':     renderMocks(main);     break;
    case 'settings':  renderSettings(main);  break;
  }
}

/* ── Countdown helpers ── */
function examCountdownStr() {
  const ms = EXAM_MOMENT - Date.now();
  if (ms <= 0) return 'Exam over';
  const d = Math.floor(ms / 86400000),
        h = Math.floor(ms % 86400000 / 3600000),
        m = Math.floor(ms % 3600000 / 60000),
        s = Math.floor(ms % 60000 / 1000);
  return `${d}d ${h}h ${m}m ${s}s`;
}
function updateCountdowns() {
  document.querySelectorAll('[data-examcd]').forEach(el => el.textContent = examCountdownStr());
  const tb = document.getElementById('tb-cd');
  if (tb) tb.textContent = examCountdownStr();
  const sbCd = document.getElementById('sb-cd');
  if (sbCd) sbCd.textContent = examCountdownStr();
  document.querySelectorAll('[data-blockcd]').forEach(el => {
    const target = +el.dataset.blockcd;
    const diff = target - nowMin();
    el.textContent = diff > 0 ? `in ${fmtHr(diff)}` : 'starting now';
  });
}

/* ── Shared messages ── */
function strictMessage() {
  const k = dateKey(); const d = dayNumber(k);
  if (k >= EXAM_KEY) return 'Exam day. Trust your preparation. Admit card, ID, pens ready.';
  if (d < 1) return 'Plan starts 4 Dec 2026 (6 PM). Finish any pending reading till then.';
  if (d > 30) return 'Plan complete. Light revision only. Protect your sleep.';
  const ctx = nowContext(); const focus = dayMinutes(k);
  if (ctx.inBlock && ctx.task) return STRICT.sessionStart(ctx.block.subject, chName(ctx.task.chapterId) || ctx.task.title);
  if (ctx.inBlock && !ctx.task) return 'Block tasks done. Review mistakes or take a pending item.';
  if (focus >= MAX_STUDY_MIN) return STRICT.targetMet;
  if (pendingTasks().length > 3) return 'More than 3 pending tasks. Reschedule into free time or Day 25 buffer now.';
  return 'Stick to the timetable. Start each block on time and keep the timer running.';
}

/* ── Now card ── */
function nowCardHTML() {
  const ctx = nowContext();
  if (ctx.examDay) return `<div class="card gradient-card">
    <div class="now-label">Exam Day — 3 Jan 2027</div>
    <div class="hero-task mt-2">You prepared. Trust it.</div>
    <ul class="text-sm mt-3 space-y-1 opacity-90">
      <li>✅ Admit card</li><li>✅ Photo ID</li><li>✅ Pens + pencil</li><li>✅ Slept by 11 PM</li>
    </ul></div>`;
  if (ctx.preStart) return `<div class="card">
    <div class="section-title">What should I do now?</div>
    <div class="font-bold">Plan starts ${niceDate(START_KEY)} · 6:00 PM</div>
    <div class="text-sm text-slate-500 mt-1">${ctx.days} days to exam.</div></div>`;
  if (ctx.noBlock) return `<div class="card">
    <div class="section-title">What should I do now?</div>
    <div class="font-bold">No more blocks today</div>
    <div class="text-sm text-slate-500 mt-1">Light revision, formulas, error notebook. Do not sacrifice sleep.</div></div>`;
  if (ctx.inBlock) {
    const t = ctx.task;
    return `<div class="card gradient-card">
      <div class="now-label">What should I do now?</div>
      <div class="text-xs opacity-75 mt-0.5">${esc(ctx.block.label)} · ${hhmm(ctx.block.s)}–${hhmm(ctx.block.e)} · ${fmtHr(ctx.remaining)} left</div>
      ${t ? `<div class="hero-task">${esc(t.title)}</div>
        <div class="text-sm opacity-85">${esc(t.subject)}${t.chapterId ? ' · ' + esc(chName(t.chapterId)) : ''} · ${fmtHr(t.minutes)}${t.questions ? ` · ${t.questions} Qs` : ''}</div>
        <button class="btn btn-full mt-3 !bg-white !text-indigo-700 !font-extrabold"
          data-act="start-study"
          data-subject="${esc(t.subject)}"
          data-chapter="${esc(t.chapterId || '')}"
          data-task="${esc(t.id)}"
          data-min="${t.minutes}">▶ Start Study</button>`
      : `<div class="hero-task">Block tasks complete ✓</div>
         <div class="text-sm opacity-85 mt-1">Review mistakes, log questions, or pick a pending task.</div>`}
    </div>`;
  }
  const nextKey = ctx.nextK === ctx.k ? 'today' : niceDate(ctx.nextK);
  return `<div class="card">
    <div class="section-title">What should I do now? — Break</div>
    <div class="font-bold text-sm">Next: ${esc(ctx.next.label)}</div>
    <div class="text-xs text-slate-500">${nextKey} · ${hhmm(ctx.next.s)}–${hhmm(ctx.next.e)}</div>
    ${ctx.nextK === ctx.k ? `<div class="text-2xl font-extrabold text-indigo-600 exam-count mt-1" data-blockcd="${ctx.next.s}">—</div>` : ''}
    <div class="text-xs text-slate-500 mt-2">Revise formulas or update the error notebook.</div>
  </div>`;
}

/* ── Task row ── */
function taskRowHTML(t, k, opts) {
  opts = opts || {};
  const done = isTaskDone(k, t.id);
  const info = taskDoneInfo(k, t.id);
  return `<div class="task-row ${done ? 'task-done' : ''}">
    <input class="task-check" type="checkbox" data-act="task" data-k="${esc(k)}" data-id="${esc(t.id)}" ${done ? 'checked' : ''}>
    <div class="flex-1 min-w-0">
      <div class="task-title">${esc(t.title)}</div>
      <div class="task-meta">${esc(t.subject)}${t.chapterId ? ' · ' + esc(chName(t.chapterId)) : ''} · ${fmtHr(t.minutes)}${t.questions ? ` · ${t.questions} Qs` : ''}${info && info.attempted ? ` · ${info.attempted} done` : ''}${t.moved ? ' · moved' : ''}${t.extra ? ' · added' : ''}</div>
    </div>
    ${!done
      ? `<button class="btn btn-primary btn-sm flex-shrink-0" data-act="start-study"
           data-subject="${esc(t.subject)}" data-chapter="${esc(t.chapterId || '')}"
           data-task="${esc(t.id)}" data-min="${t.minutes}">▶</button>`
      : '<span class="text-green-500 text-lg flex-shrink-0 leading-none">✓</span>'}
  </div>`;
}

/* ── Dashboard ── */
function countsByRating() {
  const c = { '1': 0, '2': 0, '3': 0, 'X': 0 };
  CH.forEach(x => { const r = String(chRating(x.id)); c[r] = (c[r] || 0) + 1; });
  return c;
}
function subjectProgress() {
  const out = {};
  for (const s of SUBJECTS) {
    const chs = CH.filter(c => c.subject === s);
    const done = chs.filter(c => ['Testing','Strong'].includes(chStatus(c.id))).length;
    out[s] = { done, total: chs.length, pct: Math.round(100 * done / chs.length) };
  }
  return out;
}
function renderDashboard(main) {
  const k = dateKey(); const d = dayNumber(k); const dl = daysLeft(k);
  const cnt = countsByRating(); const sp = subjectProgress();
  const focus = dayMinutes(k);
  const dayT = tasksFor(k);
  const doneT = dayT.filter(t => isTaskDone(k, t.id)).length;
  const pend = pendingTasks();
  const due = revisionsDue(k);
  const streakN = streak();
  const strict = strictMessage();

  main.innerHTML = `
  <div class="space-y-3 max-w-2xl mx-auto">

    <div class="grid grid-cols-3 gap-2">
      <div class="card text-center !p-3">
        <div class="stat-label">Day</div>
        <div class="stat-num text-indigo-600">${d >= 1 && d <= 30 ? d : '—'}<span class="text-sm text-slate-400 font-normal">/30</span></div>
      </div>
      <div class="card text-center !p-3">
        <div class="stat-label">Days left</div>
        <div class="stat-num ${dl <= 7 ? 'text-red-500' : 'text-purple-600'}">${Math.max(0, dl)}</div>
      </div>
      <div class="card text-center !p-3">
        <div class="stat-label">Exam</div>
        <div class="text-xs font-extrabold text-indigo-600 mt-1 leading-tight exam-count" data-examcd>—</div>
      </div>
    </div>

    ${nowCardHTML()}

    <div class="card !bg-indigo-50 dark:!bg-indigo-900/30 !border-indigo-200 dark:!border-indigo-800">
      <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex gap-1.5 items-start">
        <span class="text-base flex-shrink-0">📣</span><span>${esc(strict)}</span>
      </div>
    </div>

    <div class="card">
      <div class="flex items-center justify-between mb-2">
        <div class="font-bold text-sm">Today's study</div>
        <div class="text-xs text-slate-500">target 10h</div>
      </div>
      <div class="flex items-end gap-2 mb-1.5">
        <div class="text-2xl font-extrabold text-indigo-600">${(focus/60).toFixed(1)}h</div>
        <div class="text-xs text-slate-500 mb-1">${fmtHr(Math.max(0, MAX_STUDY_MIN - focus))} left</div>
      </div>
      <div class="bar"><div style="width:${Math.min(100,100*focus/MAX_STUDY_MIN)}%;background:#4f46e5"></div></div>
      <div class="flex gap-3 mt-2 text-xs">
        ${SUBJECTS.map(s => `<span class="${s==='Physics'?'sub-ph':s==='Maths'?'sub-ma':'sub-ch'}">${s.slice(0,2)}: <b>${(S.focus[k]||{})[s]||0}m</b></span>`).join('')}
      </div>
      <div class="flex gap-3 mt-2 text-xs">
        <span>Tasks: <b class="text-green-600">${doneT} done</b> / ${dayT.length}</span>
        <span class="ml-auto">🔥 <b class="text-orange-500">${streakN}d</b></span>
      </div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Syllabus progress</div>
      <div class="space-y-2">
        ${SUBJECTS.map(s => {
          const col = s==='Physics'?'#0ea5e9':s==='Maths'?'#8b5cf6':'#10b981';
          return `<div>
            <div class="flex justify-between text-xs mb-0.5">
              <span class="font-semibold">${s}</span>
              <span class="text-slate-500">${sp[s].done}/${sp[s].total} · ${sp[s].pct}%</span>
            </div>
            <div class="bar"><div style="width:${sp[s].pct}%;background:${col}"></div></div>
          </div>`;
        }).join('')}
      </div>
      <div class="flex flex-wrap gap-1.5 mt-3">
        <span class="chip chip-1">Strong ${cnt['1']}</span>
        <span class="chip chip-2">Moderate ${cnt['2']}</span>
        <span class="chip chip-3">Weak ${cnt['3']}</span>
        <span class="chip chip-x">Untouched ${cnt['X']}</span>
      </div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Revisions due ${due.length ? `<span class="chip chip-3 ml-1">${due.length}</span>` : ''}</div>
      ${due.length ? `<div class="space-y-2">${due.slice(0,6).map(r => `
        <div class="flex items-center gap-2 flex-wrap p-2 rounded-lg text-xs ${r.date < k ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}">
          <span class="chip ${r.date < k ? 'chip-3' : 'chip-2'} flex-shrink-0">${r.date < k ? 'OVERDUE' : 'DUE'}</span>
          <span class="font-semibold flex-1 min-w-0 truncate">${esc(chName(r.chapterId))}</span>
          <input class="field !w-16 !p-1 !text-xs flex-shrink-0" type="number" inputmode="numeric" min="0" placeholder="Qs" data-revq="${r.id}">
          <button class="btn btn-green btn-sm flex-shrink-0" data-act="rev-done" data-id="${r.id}">Done</button>
        </div>`).join('')}</div>`
      : `<p class="text-sm text-slate-500">No revisions due now. ${upcomingRevisions().length ? 'Next: '+esc(niceDate(upcomingRevisions()[0].date)+' — '+chName(upcomingRevisions()[0].chapterId)) : 'All clear.'}</p>`}
    </div>

    ${pend.length ? `<div class="card">
      <div class="font-bold text-sm mb-1">Pending / missed <span class="chip ${pend.length>3?'chip-3':'chip-2'} ml-1">${pend.length}</span></div>
      ${pend.length > 3 ? `<div class="text-xs text-red-600 font-bold mb-2">More than 3 pending — reschedule into free time or Day 25.</div>` : ''}
      <div class="space-y-1">${pend.slice(0,6).map(t => `
        <div class="flex items-center gap-2 text-xs py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
          <span class="chip chip-3 flex-shrink-0">${t.noSession ? 'MISSED' : 'PENDING'}</span>
          <span class="flex-1 min-w-0 truncate font-semibold">${esc(t.title)}</span>
          <button class="btn btn-primary btn-sm flex-shrink-0" data-act="do-now" data-id="${esc(t.id)}" data-k="${esc(t.dateKey)}">Start</button>
        </div>`).join('')}
      </div>
    </div>` : ''}

  </div>`;
  updateCountdowns();
}

/* ── Today ── */
function renderToday(main) {
  const k = dateKey(); const d = dayNumber(k);
  const sched = getSchedule(k) || [];
  const n = nowMin();
  const dayT = tasksFor(k);
  const must = S.mustDo[k] || [];

  if (k >= EXAM_KEY) {
    main.innerHTML = `<div class="max-w-lg mx-auto space-y-3">
      <div class="card gradient-card"><h2 class="text-xl font-extrabold">Exam Day — 3 Jan 2027</h2>
      <ul class="mt-3 space-y-2 text-sm opacity-90">
        <li>☐ Admit card</li><li>☐ Photo ID</li><li>☐ Pens + pencil</li>
        <li>☐ Slept by 11 PM</li><li>☐ Reach centre early</li>
      </ul></div></div>`; return;
  }

  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">

    <div class="flex items-center justify-between gap-2">
      <div>
        <div class="font-extrabold text-base">Day ${d >= 1 && d <= 30 ? d : '?'}/30</div>
        <div class="text-xs text-slate-500">${niceDate(k)}</div>
      </div>
      <button class="btn btn-ghost btn-sm" data-act="daily-report">📊 Report</button>
    </div>

    ${nowCardHTML()}

    <div class="card">
      <div class="font-bold text-sm mb-2">Timetable</div>
      ${sched.length ? `<div>${sched.map(b => {
        const cur = n >= b.s && n < b.e;
        const past = b.e <= n;
        const sess = sessionsFor(k, b.subject);
        const missedBlock = past && b.study && !sess.some(s => s.subject === b.subject);
        return `<div class="tt-row-view ${cur ? 'bg-indigo-50 dark:bg-indigo-900/30 rounded-lg !px-2 font-semibold' : ''}">
          <span class="tt-time">${hhmm(b.s)}–${hhmm(b.e)}</span>
          <span class="flex-1 text-sm ${past && !cur ? 'opacity-55' : ''}">${esc(b.label)}</span>
          ${cur ? '<span class="chip chip-2 flex-shrink-0">NOW</span>' : ''}
          ${missedBlock ? '<span class="chip chip-3 flex-shrink-0">missed</span>' : ''}
          ${!b.study ? '<span class="text-xs text-slate-400 flex-shrink-0">break</span>' : ''}
        </div>`;
      }).join('')}</div>` : '<p class="text-sm text-slate-500">No blocks today.</p>'}
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-1">Tasks
        <span class="text-xs font-normal text-slate-500 ml-1">${dayT.filter(t=>isTaskDone(k,t.id)).length}/${dayT.length} done</span>
      </div>
      ${dayT.length ? `<div>${dayT.map(t => taskRowHTML(t, k)).join('')}</div>`
        : '<p class="text-sm text-slate-500">No tasks generated today.</p>'}
    </div>

    <details class="card">
      <summary class="font-bold text-sm text-red-600 dark:text-red-400 cursor-pointer list-none flex items-center gap-1.5">🚫 Daily DON'T list</summary>
      <ul class="mt-2 space-y-1.5 text-sm">
        ${DONT_LIST.map(x => `<li>• ${esc(x)}</li>`).join('')}
        <li class="text-xs text-slate-400">Lights-out target: <b>${esc(S.settings.lightsOut)}</b></li>
      </ul>
    </details>

    <details class="card" open>
      <summary class="font-bold text-sm text-green-600 dark:text-green-400 cursor-pointer list-none flex items-center gap-1.5">✅ Daily MUST DO</summary>
      <div class="mt-2 space-y-2">
        ${MUST_LIST.map((x, i) => `
          <label class="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" class="task-check" data-act="must" data-i="${i}" ${must.includes(i) ? 'checked' : ''}>
            <span class="${must.includes(i) ? 'line-through opacity-50' : ''}">${esc(x)}</span>
          </label>`).join('')}
      </div>
    </details>

  </div>`;
  updateCountdowns();
}

/* ── 30-Day Plan ── */
function renderPlan(main) {
  const k0 = dateKey(); const today = dayNumber(k0);
  let rows = '';
  for (let d = 1; d <= 30; d++) {
    const k = dayKey(d);
    const p = PLAN[d] || {};
    const dayT = tasksFor(k);
    const doneT = dayT.filter(t => isTaskDone(k, t.id)).length;
    const isToday = d === today;
    const isPast = k < k0;
    const missed = isPast && doneT < dayT.length;
    const all = dayT.length && doneT === dayT.length;
    const chips = [p.M, p.P, p.C].filter(Boolean).map((ids, i) => {
      const sub = ['Maths','Physics','Chemistry'][i];
      const col = sub==='Maths'?'sub-ma':sub==='Physics'?'sub-ph':'sub-ch';
      const names = ids.map(c => c === 'WEAK' ? 'weak practice' : chName(c)).join('+');
      return `<span class="${col} font-medium">${names}</span>`;
    }).join(' · ');
    const summary = p.buffer ? '🧺 Buffer — catch-up'
      : p.special === 'reviseWeak' ? 'Revise weak chapters'
      : p.special === 'mock1' ? '📝 Mock Test 1'
      : p.special === 'mock2' ? '📝 Mock Test 2'
      : p.special === 'reviseMod' ? 'Revise moderate/weak'
      : p.special === 'light' ? '🧘 Light day'
      : chips || 'Special';
    rows += `<details class="card !p-0 overflow-hidden" ${isToday ? 'open' : ''}>
      <summary class="cursor-pointer flex items-center gap-2 p-3 list-none select-none">
        <div class="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-extrabold flex-shrink-0
          ${all ? 'bg-green-100 text-green-700 dark:bg-green-900/50' : missed ? 'bg-red-100 text-red-700 dark:bg-red-900/50' : isToday ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}">${d}</div>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-bold ${isToday ? 'text-indigo-600' : 'text-slate-500'}">${niceDate(k)}${isToday ? ' · TODAY' : ''}</div>
          <div class="text-xs text-slate-500 truncate">${summary}</div>
        </div>
        <span class="chip flex-shrink-0 ${all ? 'chip-1' : missed ? 'chip-3' : 'chip-2'}">${doneT}/${dayT.length}</span>
      </summary>
      <div class="border-t border-slate-100 dark:border-slate-700">
        ${dayT.length ? dayT.map(t => taskRowHTML(t, k, { past: isPast })).join('')
          : `<p class="text-xs text-slate-500 p-3">Special day — see above summary.</p>`}
        ${p.test ? '<div class="text-xs text-purple-600 font-bold px-3 pb-2">Mixed test (25 Qs) in revision hour.</div>' : ''}
      </div>
    </details>`;
  }
  main.innerHTML = `<div class="space-y-2 max-w-2xl mx-auto">
    <div class="flex items-center justify-between flex-wrap gap-1">
      <h1 class="font-extrabold text-base">30-Day Plan</h1>
      <span class="text-xs text-slate-500">4 Dec → 2 Jan · Exam 3 Jan</span>
    </div>
    ${rows}
    <div class="card !bg-red-50 dark:!bg-red-900/20 !border-red-200 text-sm font-bold text-red-700">3 Jan 2027 — Exam Day</div>
  </div>`;
}

/* ── Chapters ── */
function renderChapters(main) {
  const groups = SUBJECTS.map(sub => {
    const chs = CH.filter(c => c.subject === sub);
    return `<div class="card !p-0 overflow-hidden">
      <div class="px-4 py-2.5 font-extrabold text-sm border-b border-slate-100 dark:border-slate-700
        ${sub==='Physics'?'text-sky-600':sub==='Maths'?'text-purple-600':'text-emerald-600'}">${sub}</div>
      <div>${chs.map(c => {
        const st = S.chapters[c.id];
        const acc = chAccuracy(c.id);
        const rStr = String(st.rating);
        return `<div class="ch-row px-3">
          <div class="flex-1 min-w-0">
            <div class="ch-name leading-tight">${esc(c.name)}</div>
            <div class="ch-sub mt-0.5">
              <span class="chip chip-${c.r==='X'?'x':c.r} !text-[.6rem]">init ${c.r}</span>
              ${chStatus(c.id)}${acc !== null ? ` · ${acc}%` : ''}
            </div>
          </div>
          <select data-act="rate" data-id="${c.id}"
            class="field !w-28 !py-1 !text-xs flex-shrink-0 ${rStr==='1'?'!border-green-400':rStr==='3'||rStr==='X'?'!border-red-400':'!border-amber-400'}">
            <option value="1" ${rStr==='1'?'selected':''}>1 Strong</option>
            <option value="2" ${rStr==='2'?'selected':''}>2 Moderate</option>
            <option value="3" ${rStr==='3'?'selected':''}>3 Weak</option>
            <option value="X" ${rStr==='X'?'selected':''}>X Untouched</option>
          </select>
          <a class="btn btn-ghost btn-sm flex-shrink-0 !px-2 ml-1" href="#chapter/${c.id}">›</a>
        </div>`;
      }).join('')}</div>
    </div>`;
  }).join('');
  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">
    <h1 class="font-extrabold text-base">Chapters</h1>
    <div class="card !py-2 text-xs text-slate-500">1 Strong · 2 Moderate · 3 Weak · X Untouched. Upgrading requires evidence (test ≥70% or ≥20 Qs at ≥75%).</div>
    ${groups}
  </div>`;
}

function renderChapterDetail(main, id) {
  const c = CH_BY_ID[id]; const st = S.chapters[id];
  if (!c) { main.innerHTML = '<p class="p-4">Unknown chapter.</p>'; return; }
  const flags = st.flags || {};
  const flagList = [
    ['concepts','Theory / concepts'],['notes','Short notes made'],['examples','Solved examples'],
    ['basic','Basic questions'],['jee','JEE-level questions'],['test','Timed chapter test'],['review','Mistakes reviewed'],
  ];
  const revs = S.revisions.filter(r => r.chapterId === id).sort((a,b) => a.date < b.date ? -1 : 1);
  const nextRev = revs.find(r => !r.done);
  const acc = chAccuracy(id);
  const ev = chEvidence(id);
  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">
    <div class="flex items-center gap-2">
      <a href="#chapters" class="btn btn-ghost btn-sm">← Back</a>
      <span class="text-xs text-slate-500">${esc(c.subject)}</span>
    </div>

    <div class="card">
      <div class="flex items-start justify-between gap-2">
        <div class="flex-1 min-w-0">
          <h1 class="font-extrabold text-base leading-tight">${esc(c.name)}</h1>
          ${c.note ? `<div class="text-xs text-amber-600 mt-0.5">⚠️ ${esc(c.note)}</div>` : ''}
        </div>
        <select data-act="rate" data-id="${id}" class="field !w-28 !py-1 !text-xs flex-shrink-0">
          <option value="1" ${String(st.rating)==='1'?'selected':''}>1 Strong</option>
          <option value="2" ${String(st.rating)==='2'?'selected':''}>2 Moderate</option>
          <option value="3" ${String(st.rating)==='3'?'selected':''}>3 Weak</option>
          <option value="X" ${String(st.rating)==='X'?'selected':''}>X Untouched</option>
        </select>
      </div>
      <div class="flex flex-wrap gap-1.5 mt-2">
        <span class="chip chip-${String(st.rating)==='X'?'x':st.rating}">${chStatus(id)}</span>
        ${st.studiedAt ? `<span class="chip chip-1">Studied ${niceDate(st.studiedAt)}</span>` : ''}
        ${nextRev ? `<span class="chip chip-2">Rev ${niceDate(nextRev.date)}</span>` : ''}
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2">
      <div class="card text-center !p-3"><div class="stat-label">Attempted</div><div class="stat-num">${st.attempted}</div></div>
      <div class="card text-center !p-3"><div class="stat-label">Accuracy</div>
        <div class="stat-num ${acc!==null?(acc>=75?'text-green-600':acc>=50?'text-orange-500':'text-red-500'):''}">
          ${acc !== null ? acc+'%' : '—'}</div></div>
      <div class="card text-center !p-3"><div class="stat-label">Time</div><div class="stat-num text-sm">${fmtHr(st.minutes||0)}</div></div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Chapter test score</div>
      <div class="flex items-center gap-2">
        <input class="field flex-1" type="number" inputmode="numeric" min="0" max="100"
          value="${st.testScore ?? ''}" placeholder="Enter % (0–100)"
          onchange="App.saveTestScore('${id}', this.value)">
        <span class="text-xs ${ev.ok?'text-green-600':'text-slate-400'} flex-shrink-0">${ev.ok ? '✓ evidenced' : 'need evidence'}</span>
      </div>
      <div class="text-xs text-slate-500 mt-1">${esc(ev.why)}</div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Progress checklist</div>
      <div class="space-y-2">
        ${flagList.map(([f, label]) => `
          <label class="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" class="task-check" data-act="flag" data-id="${id}" data-f="${f}" ${flags[f] ? 'checked' : ''}>
            <span>${label}</span>
          </label>`).join('')}
      </div>
      <p class="text-xs text-slate-400 mt-2">Theory alone never completes — test + review required.</p>
      <div class="flex flex-col gap-2 mt-3">
        <button class="btn btn-green btn-full" data-act="mark-studied" data-id="${id}">Mark studied → schedule revisions</button>
        <button class="btn btn-orange btn-full" data-act="still-weak" data-id="${id}">Still weak here → add practice task</button>
      </div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Revisions (+1, +3, +7, +14 · capped 2 Jan)</div>
      ${revs.length ? `<div class="space-y-2">${revs.map(r => `
        <div class="flex items-center gap-2 text-sm">
          <input type="checkbox" class="task-check" data-act="rev-check" data-id="${r.id}" ${r.done ? 'checked' : ''}>
          <span class="flex-1">${niceDate(r.date)}</span>
          <span class="${r.done ? 'text-green-600 font-bold' : 'text-slate-500'} text-xs">${r.done ? '✓ done' : 'pending'}</span>
        </div>`).join('')}</div>`
      : '<p class="text-sm text-slate-500">Mark chapter studied first.</p>'}
    </div>

    ${S.mistakes.filter(m=>m.chapterId===id).length ? `<div class="card">
      <div class="font-bold text-sm mb-2">Mistakes (${S.mistakes.filter(m=>m.chapterId===id).length})</div>
      ${S.mistakes.filter(m=>m.chapterId===id).slice(-5).reverse().map(m =>
        `<div class="text-xs p-2 mb-1.5 rounded-lg bg-red-50 dark:bg-red-900/20">
          <span class="chip chip-3">${esc(m.category)}</span>
          <span class="ml-1">${esc(m.note)}</span>
        </div>`).join('')}
    </div>` : ''}
  </div>`;
}

/* ── Timer ── */
let timerTick = null;
function renderTimer(main) {
  const t = S.timer;
  const taskList = tasksFor(dateKey());
  const chapterOpts = CH.map(c => `<option value="${c.id}" ${t.chapter===c.id?'selected':''}>${esc(c.subject[0])}: ${esc(c.name)}</option>`).join('');
  main.innerHTML = `<div class="space-y-3 max-w-lg mx-auto">
    <h1 class="font-extrabold text-base">Focus Timer</h1>

    <div class="card text-center !py-6">
      <div id="timer-display" class="timer-big text-5xl font-extrabold text-indigo-600">00:00:00</div>
      <div id="timer-remaining" class="text-xs text-slate-500 mt-1">remaining: —</div>
      <div id="timer-state" class="text-xs font-extrabold mt-1 ${t.status==='running'?'text-green-600':'text-slate-400'}">
        ${t.status==='running'?'● RUNNING':t.status==='paused'?'⏸ PAUSED':t.status==='pomo-break'?'☕ BREAK':'IDLE'}
      </div>
      <div class="flex flex-col gap-2 mt-4 px-2">
        ${t.status==='idle' ? '<button class="btn btn-primary btn-full" data-act="timer-start">▶ Start</button>' : ''}
        ${t.status==='running' ? '<button class="btn btn-ghost btn-full" data-act="timer-pause">⏸ Pause</button>' : ''}
        ${t.status==='paused' ? '<button class="btn btn-primary btn-full" data-act="timer-resume">▶ Resume</button>' : ''}
        ${t.status!=='idle' ? '<button class="btn btn-red btn-full" data-act="timer-end">■ End Session</button>' : ''}
      </div>
      <div class="text-xs text-slate-400 mt-3 px-4">Only running time counts as study. Paused time is never recorded.</div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-3">Session setup</div>
      <div class="space-y-2.5">
        <div><label class="section-title block mb-1">Subject</label>
          <select id="t-subject" class="field" ${t.status!=='idle'?'disabled':''}>
            ${SUBJECTS.map(s => `<option ${t.subject===s?'selected':''}>${s}</option>`).join('')}
          </select></div>
        <div><label class="section-title block mb-1">Chapter</label>
          <select id="t-chapter" class="field" ${t.status!=='idle'?'disabled':''}>
            <option value="">— select —</option>${chapterOpts}
          </select></div>
        <div><label class="section-title block mb-1">Task (today)</label>
          <select id="t-task" class="field" ${t.status!=='idle'?'disabled':''}>
            <option value="">— select task —</option>
            ${taskList.map(x => `<option value="${x.id}" ${t.taskId===x.id?'selected':''}>${esc(x.title)} · ${fmtHr(x.minutes)}</option>`).join('')}
          </select></div>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="section-title block mb-1">Minutes</label>
            <input id="t-min" type="number" inputmode="numeric" min="5" step="5" class="field" value="${t.taskMinutes||90}" ${t.status!=='idle'?'disabled':''}></div>
          <div class="flex items-end pb-1">
            <label class="flex items-center gap-2 text-sm cursor-pointer">
              <input id="t-pomo" type="checkbox" class="task-check" ${S.settings.pomodoro.on?'checked':''} ${t.status!=='idle'?'disabled':''}>
              Pomodoro (${S.settings.pomodoro.work}+${S.settings.pomodoro.brk}m)
            </label>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Sessions today</div>
      ${S.sessions.filter(x => x.k===dateKey()).length
        ? `<div class="space-y-1.5">${S.sessions.filter(x=>x.k===dateKey()).map(x => `
          <div class="flex items-center gap-2 text-xs py-1.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
            <span class="flex-1 font-semibold">${esc(x.subject)}${x.chapter?' · '+esc(chName(x.chapter)):''}</span>
            <span>${x.minutes}m · ${x.attempted||0} Qs · ${x.correct||0} ✓</span>
          </div>`).join('')}</div>`
        : '<p class="text-sm text-slate-500">No sessions today yet.</p>'}
    </div>
  </div>`;
  startTimerDisplay();
  updateTimerDisplay();
}

function timerElapsedMs() {
  const t = S.timer;
  return t.accumulatedMs + (t.status === 'running' ? Math.max(0, Date.now() - t.startEpoch) : 0);
}
function updateTimerDisplay() {
  const el = document.getElementById('timer-display'); if (!el) return;
  const ms = timerElapsedMs();
  const s = Math.floor(ms / 1000);
  el.textContent = `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const rem = document.getElementById('timer-remaining');
  const taskMin = S.timer.taskMinutes || 90;
  if (rem) rem.textContent = `remaining: ${fmtHr(Math.max(0, taskMin - Math.floor(ms/60000)))} of ${fmtHr(taskMin)}`;
  const st = document.getElementById('timer-state');
  if (st) {
    const status = S.timer.status;
    st.textContent = status==='running'?'● RUNNING':status==='paused'?'⏸ PAUSED':status==='pomo-break'?'☕ POMODORO BREAK':'IDLE';
    st.className = `text-xs font-extrabold mt-1 ${status==='running'?'text-green-600':'text-slate-400'}`;
  }
}
function startTimerDisplay() {
  if (timerTick) clearInterval(timerTick);
  timerTick = setInterval(() => {
    updateTimerDisplay();
    const t = S.timer;
    if (t.status === 'running') {
      if (Date.now() - (t._lastSave||0) > 10000) { t._lastSave = Date.now(); t.lastSeen = Date.now(); save(); }
      if (S.settings.pomodoro.on) {
        const workMs = S.settings.pomodoro.work*60000, brkMs = S.settings.pomodoro.brk*60000;
        const phase = ms => { const inCyc = ms % (workMs+brkMs); return inCyc < workMs ? 'work' : 'break'; };
        const cur = phase(t.accumulatedMs + (Date.now()-t.startEpoch));
        const prev = phase(t.accumulatedMs + (Date.now()-t.startEpoch) - 1000);
        if (cur !== prev && cur === 'break') {
          t.accumulatedMs += Date.now() - t.startEpoch;
          t.status = 'pomo-break'; t.breakEnd = Date.now() + brkMs; save();
          showBanner('Pomodoro break', `${S.settings.pomodoro.brk} min. Stand up. Auto-resumes.`);
        }
      }
    } else if (t.status === 'pomo-break' && Date.now() >= (t.breakEnd||0)) {
      t.status = 'running'; t.startEpoch = Date.now(); save();
      showBanner('Break over', 'Back to work.');
    }
  }, 1000);
}
function readTimerInputs() {
  if (S.timer.status !== 'idle') return;
  const sub = document.getElementById('t-subject');
  const chap = document.getElementById('t-chapter');
  const task = document.getElementById('t-task');
  const min = document.getElementById('t-min');
  const pomo = document.getElementById('t-pomo');
  if (sub) S.timer.subject = sub.value;
  S.timer.chapter = chap ? chap.value : '';
  S.timer.taskId = task ? task.value : '';
  S.timer.taskMinutes = min ? Math.max(5, +min.value||90) : 90;
  if (pomo) S.settings.pomodoro.on = pomo.checked;
  if (S.timer.taskId) {
    const tk = tasksFor(dateKey()).find(x => x.id === S.timer.taskId);
    if (tk) { S.timer.taskMinutes = tk.minutes; if (tk.chapterId) S.timer.chapter = tk.chapterId; if (tk.subject) S.timer.subject = tk.subject; }
  }
  save();
}
function openEndModal() {
  const ms = timerElapsedMs(); const minutes = Math.round(ms/60000);
  if (minutes < 1) { showBanner('Too short','Less than 1 minute. Session discarded.'); S.timer = {...S.timer, status:'idle', accumulatedMs:0, taskId:''}; save(); render(); return; }
  const t = S.timer;
  const tpl = `<div class="modal-bg" id="endmodal">
    <div class="modal-sheet">
      <div class="modal-handle"></div>
      <h3 class="font-bold text-base mb-0.5">End session — ${fmtHr(minutes)}</h3>
      <p class="text-xs text-slate-500 mb-3">${esc(t.subject)}${t.chapter?' · '+esc(chName(t.chapter)):''}</p>
      <div class="space-y-3">
        <div><label class="section-title block mb-1">Questions attempted</label><input id="m-att" type="number" inputmode="numeric" min="0" class="field"></div>
        <div><label class="section-title block mb-1">Correct</label><input id="m-cor" type="number" inputmode="numeric" min="0" class="field"></div>
        <div><label class="section-title block mb-1">Distractions / notes</label><input id="m-dis" class="field" placeholder="e.g. phone twice, 5 min"></div>
        <label class="flex items-center gap-2 text-sm cursor-pointer">
          <input id="m-done" type="checkbox" class="task-check">
          Mark task complete: "${esc(t.taskId ? (tasksFor(dateKey()).find(x=>x.id===t.taskId)||{}).title||'' : '—')}"
        </label>
      </div>
      <div class="flex gap-2 mt-4">
        <button class="btn btn-ghost flex-1" id="m-cancel">Cancel</button>
        <button class="btn btn-primary flex-1" id="m-save">Save session</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', tpl);
  document.getElementById('m-cancel').onclick = () => document.getElementById('endmodal').remove();
  document.getElementById('m-save').onclick = () => {
    const att = Math.max(0, +(document.getElementById('m-att').value||0));
    const cor = Math.min(att, Math.max(0, +(document.getElementById('m-cor').value||0)));
    const dis = document.getElementById('m-dis').value;
    const k = dateKey();
    S.focus[k] = S.focus[k] || {};
    S.focus[k][t.subject] = (S.focus[k][t.subject]||0) + minutes;
    if (t.chapter) { const c = S.chapters[t.chapter]; if (c) { c.minutes = (c.minutes||0)+minutes; c.attempted+=att; c.correct+=cor; } }
    S.sessions.push({ k, subject:t.subject, chapter:t.chapter, startMin:nowMin()-minutes, endMin:nowMin(), minutes, attempted:att, correct:cor, distractions:dis });
    if (att > 0) S.practice.push({ id:'p'+Date.now(), k, subject:t.subject, chapter:t.chapter, difficulty:'Mixed', attempted:att, correct:cor, incorrect:att-cor, skipped:0, minutes, example:false });
    if (t.taskId && document.getElementById('m-done').checked) markTask(k, t.taskId, true);
    S.timer = { status:'idle', startEpoch:0, accumulatedMs:0, lastSeen:0, subject:t.subject, chapter:t.chapter, taskId:'', taskMinutes:90 };
    save(); document.getElementById('endmodal').remove();
    showBanner('Session saved', STRICT.sessionEnd); render();
  };
}

/* ── Practice & Mistakes ── */
function renderPractice(main) {
  const chOpts = CH.map(c => `<option value="${c.id}">${esc(c.subject[0])}: ${esc(c.name)}</option>`).join('');
  const catCount = {}; S.mistakes.forEach(m => catCount[m.category] = (catCount[m.category]||0)+1);
  const topCat = Object.entries(catCount).sort((a,b)=>b[1]-a[1])[0];

  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">
    <h1 class="font-extrabold text-base">Practice & Mistakes</h1>

    <details class="card" open>
      <summary class="font-bold text-sm cursor-pointer list-none flex items-center gap-1.5">📊 Log practice session</summary>
      <div class="mt-3 space-y-2.5">
        <div class="grid grid-cols-2 gap-2">
          <div><label class="section-title block mb-1">Subject</label>
            <select id="q-subject" class="field">${SUBJECTS.map(s=>`<option>${s}</option>`).join('')}</select></div>
          <div><label class="section-title block mb-1">Difficulty</label>
            <select id="q-diff" class="field"><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
        </div>
        <div><label class="section-title block mb-1">Chapter (optional)</label>
          <select id="q-chapter" class="field"><option value="">— any —</option>${chOpts}</select></div>
        <div class="grid grid-cols-3 gap-2">
          <div><label class="section-title block mb-1">Attempted</label>
            <input id="q-att" type="number" inputmode="numeric" min="0" class="field"></div>
          <div><label class="section-title block mb-1">Correct</label>
            <input id="q-cor" type="number" inputmode="numeric" min="0" class="field"></div>
          <div><label class="section-title block mb-1">Time (m)</label>
            <input id="q-min" type="number" inputmode="numeric" min="0" class="field"></div>
        </div>
        <button class="btn btn-primary btn-full" data-act="add-practice">Add log</button>
      </div>
    </details>

    <details class="card">
      <summary class="font-bold text-sm cursor-pointer list-none flex items-center justify-between">
        <span class="flex items-center gap-1.5">📕 Mistake notebook</span>
        ${topCat ? `<span class="chip chip-3">${esc(topCat[0])} (${topCat[1]}×)</span>` : ''}
      </summary>
      <div class="mt-3 space-y-2.5">
        <div><label class="section-title block mb-1">Chapter</label>
          <select id="mk-chapter" class="field">${chOpts}</select></div>
        <div><label class="section-title block mb-1">Category</label>
          <select id="mk-cat" class="field">${MISTAKE_CATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
        <div><label class="section-title block mb-1">What went wrong</label>
          <textarea id="mk-note" class="field" rows="2" placeholder="Describe the question or concept..."></textarea></div>
        <button class="btn btn-primary btn-full" data-act="add-mistake">Add mistake</button>
      </div>
    </details>

    <div class="flex gap-2">
      <select id="f-chapter" class="field flex-1 !text-xs" onchange="renderLogRows();renderMistakeRows()">
        <option value="">All chapters</option>${chOpts}
      </select>
      <select id="f-cat" class="field flex-1 !text-xs" onchange="renderMistakeRows()">
        <option value="">All categories</option>${MISTAKE_CATS.map(c=>`<option>${c}</option>`).join('')}
      </select>
    </div>

    <div class="card !p-0 overflow-hidden">
      <div class="px-3 py-2 font-bold text-sm border-b border-slate-100 dark:border-slate-700">Practice log</div>
      <div id="log-body"></div>
    </div>

    <div class="card !p-0 overflow-hidden">
      <div class="px-3 py-2 font-bold text-sm border-b border-slate-100 dark:border-slate-700">Mistake notebook</div>
      <div id="mk-list" class="p-3 space-y-2"></div>
    </div>
  </div>`;
  renderLogRows();
  renderMistakeRows();
}
function renderLogRows() {
  const body = document.getElementById('log-body'); if (!body) return;
  const fc = (document.getElementById('f-chapter')||{}).value||'';
  const logs = S.practice.filter(x=>!x.example&&(!fc||x.chapter===fc)).slice(-20).reverse();
  if (!logs.length) { body.innerHTML = `<div class="p-3 text-sm text-slate-500">No logs yet.</div>`; return; }
  body.innerHTML = logs.map(l => {
    const acc = l.attempted ? Math.round(100*l.correct/l.attempted) : 0;
    return `<div class="flex items-center gap-2 px-3 py-2 border-b border-slate-100 dark:border-slate-700 last:border-0 text-xs">
      <div class="flex-1 min-w-0">
        <div class="font-semibold truncate">${esc(l.subject)}${l.chapter?' · '+esc(chName(l.chapter)):''}</div>
        <div class="text-slate-500">${l.k} · ${l.difficulty||''} · ${l.minutes}m</div>
      </div>
      <div class="text-right flex-shrink-0">
        <div class="font-bold ${acc>=75?'text-green-600':acc>=50?'text-orange-500':'text-red-500'}">${acc}%</div>
        <div class="text-slate-500">${l.attempted} Qs</div>
      </div>
    </div>`;
  }).join('');
}
function renderMistakeRows() {
  const el = document.getElementById('mk-list'); if (!el) return;
  const fc = (document.getElementById('f-chapter')||{}).value||'';
  const fcat = (document.getElementById('f-cat')||{}).value||'';
  const ms = S.mistakes.filter(m=>(!fc||m.chapterId===fc)&&(!fcat||m.category===fcat)).slice(-30).reverse();
  el.innerHTML = ms.length ? ms.map(m => `
    <div class="flex items-start gap-2 p-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-xs">
      <span class="chip chip-3 flex-shrink-0">${esc(m.category)}</span>
      <div class="flex-1 min-w-0">
        <div class="font-semibold">${esc(chName(m.chapterId))}</div>
        <div class="text-slate-600 dark:text-slate-300 mt-0.5 break-words">${esc(m.note)}</div>
        <div class="text-slate-400 mt-0.5">${m.k}</div>
      </div>
      <button class="btn btn-ghost btn-sm !px-1 flex-shrink-0" data-act="del-mistake" data-id="${m.id}">✕</button>
    </div>`).join('')
    : '<p class="text-sm text-slate-500">No mistakes logged yet (or none match the filters).</p>';
}

/* ── Mocks & Analytics ── */
function renderMocks(main) {
  const f = S.settings.totalMarks;
  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">
    <h1 class="font-extrabold text-base">Mock Tests & Analytics</h1>

    <details class="card" open>
      <summary class="font-bold text-sm cursor-pointer list-none">📝 Record a mock test</summary>
      <div class="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div><label class="section-title block mb-1">Date</label><input id="mo-date" type="date" class="field" value="${dateKey()}"></div>
        <div><label class="section-title block mb-1">Total marks</label><input id="mo-total" type="number" inputmode="numeric" class="field" value="${f}"></div>
        <div><label class="section-title block mb-1">Physics</label><input id="mo-p" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div><label class="section-title block mb-1">Chemistry</label><input id="mo-c" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div><label class="section-title block mb-1">Maths</label><input id="mo-m" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div><label class="section-title block mb-1">Correct</label><input id="mo-cor" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div><label class="section-title block mb-1">Incorrect</label><input id="mo-inc" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div><label class="section-title block mb-1">Unattempted</label><input id="mo-un" type="number" inputmode="numeric" class="field" placeholder="0"></div>
        <div class="col-span-2"><label class="section-title block mb-1">Time management notes</label><input id="mo-notes" class="field"></div>
        <div class="col-span-2"><label class="section-title block mb-1">Chapters that lost marks</label><input id="mo-lost" class="field" placeholder="e.g. Rotational Dynamics, GOC"></div>
      </div>
      <div class="flex gap-2 mt-3">
        <button class="btn btn-primary flex-1" data-act="add-mock">Save mock</button>
        <button class="btn btn-ghost flex-1" data-act="load-example">Load EXAMPLE</button>
      </div>
    </details>

    <div id="mock-reports" class="space-y-2"></div>

    <div class="card"><h3 class="font-bold text-sm mb-2">Score history</h3>
      <div style="position:relative"><canvas id="ch-mocks" height="180"></canvas></div></div>

    <h2 class="font-extrabold text-sm pt-1 pb-0">Analytics</h2>

    <div class="grid grid-cols-1 gap-3">
      <div class="card"><h3 class="font-bold text-sm mb-2">Daily focused hours</h3>
        <div style="position:relative"><canvas id="ch-hours" height="150"></canvas></div></div>
      <div class="card"><h3 class="font-bold text-sm mb-2">Subject hours</h3>
        <div style="position:relative"><canvas id="ch-subject" height="150"></canvas></div></div>
      <div class="card"><h3 class="font-bold text-sm mb-2">Questions per day</h3>
        <div style="position:relative"><canvas id="ch-qday" height="150"></canvas></div></div>
      <div class="card"><h3 class="font-bold text-sm mb-2">Accuracy trend</h3>
        <div style="position:relative"><canvas id="ch-acc" height="150"></canvas></div></div>
      <div class="card"><h3 class="font-bold text-sm mb-2">Chapter ratings</h3>
        <div style="position:relative"><canvas id="ch-sw" height="150"></canvas></div></div>
      <div class="card"><h3 class="font-bold text-sm mb-2">Missed sessions (last 14 days)</h3>
        <div id="missed-view" class="text-sm"></div></div>
    </div>
  </div>`;
  renderMockReports();
  renderAnalyticsCharts();
}
function renderMockReports() {
  const el = document.getElementById('mock-reports'); if (!el) return;
  const mocks = [...S.mocks.filter(m=>!m.example), ...S.examples.filter(m=>m.example)].sort((a,b)=>a.date<b.date?-1:1);
  if (!mocks.length) { el.innerHTML = emptyState('No mock tests yet. Enter your scores above.'); return; }
  el.innerHTML = mocks.map((m) => {
    const total = (+m.P||0)+(+m.C||0)+(+m.M||0);
    const pct = m.total ? Math.round(100*total/m.total) : 0;
    const per = m.total/3;
    const weak = ['Physics','Chemistry','Maths'].reduce((w,s) => (+m[s[0]]||0) < (+m[w[0]]||0) ? s : w, 'Physics');
    return `<div class="card ${m.example?'!border-amber-300 !bg-amber-50 dark:!bg-amber-900/20':''}">
      <div class="flex items-center gap-2 flex-wrap mb-2">
        ${m.example?'<span class="chip chip-2">EXAMPLE</span>':''}
        <span class="font-bold text-sm">${niceDate(m.date)}</span>
        <span class="font-extrabold text-lg ${pct>=60?'text-green-600':pct>=40?'text-orange-500':'text-red-500'}">${total}/${m.total}</span>
        <span class="text-xs text-slate-500">(${pct}%)</span>
        ${!m.example?`<button class="btn btn-ghost btn-sm ml-auto !px-2" data-act="del-mock" data-i="${S.mocks.indexOf(m)}">✕</button>`:''}
      </div>
      <div class="flex gap-3 text-xs mb-2">
        <span class="sub-ph">Phy ${m.P||0}</span>
        <span class="sub-ch">Che ${m.C||0}</span>
        <span class="sub-ma">Mat ${m.M||0}</span>
        <span class="text-slate-500 ml-auto">✓${m.correct||0} ✗${m.incorrect||0} —${m.unatt||0}</span>
      </div>
      <div class="text-xs bg-slate-50 dark:bg-slate-800 rounded-lg p-2 leading-relaxed">
        Weakest: <b>${weak}</b>. Accuracy: ${m.correct+m.incorrect?Math.round(100*m.correct/(m.correct+m.incorrect)):0}%.
        ${m.lost?` Lost marks: ${esc(m.lost)}.`:''}
        ${pct>=60?'On track.':pct>=40?'Below target — rework weakest subject before next mock.':'Serious gap — theory first, then re-test.'}
        ${m.notes?` Time note: ${esc(m.notes)}.`:''}
      </div>
    </div>`;
  }).join('');
  const ms = S.mocks.filter(m=>!m.example);
  makeChart('ch-mocks', {
    type:'line',
    data:{ labels:ms.map(m=>niceDate(m.date)), datasets:[
      {label:'Total',data:ms.map(m=>(+m.P||0)+(+m.C||0)+(+m.M||0)),borderColor:'#4f46e5',tension:.3},
      {label:'Physics',data:ms.map(m=>+m.P||0),borderColor:'#0ea5e9',tension:.3},
      {label:'Chemistry',data:ms.map(m=>+m.C||0),borderColor:'#10b981',tension:.3},
      {label:'Maths',data:ms.map(m=>+m.M||0),borderColor:'#8b5cf6',tension:.3}
    ]},
    options:{scales:{y:{beginAtZero:true}},plugins:{legend:{labels:{boxWidth:10,font:{size:10}}}}}
  }, 'No mock data yet.', ms.length>=1);
}
function renderAnalyticsCharts() {
  const k0 = dateKey();
  const days = []; for (let i=13;i>=0;i--) days.push(addDays(k0,-i));
  const hrs = days.map(k => +(dayMinutes(k)/60).toFixed(1));
  makeChart('ch-hours',{type:'bar',data:{labels:days.map(k=>k.slice(5)),datasets:[{label:'Hours',data:hrs,backgroundColor:'#6366f1'}]},options:{scales:{y:{beginAtZero:true,suggestedMax:10}}}},
    'No focused time recorded yet.', hrs.some(h=>h>0));
  const subTot = {}; SUBJECTS.forEach(s=>subTot[s]=0);
  Object.values(S.focus).forEach(d=>SUBJECTS.forEach(s=>subTot[s]+=(d[s]||0)));
  makeChart('ch-subject',{type:'bar',data:{labels:SUBJECTS,datasets:[{label:'Hours',data:SUBJECTS.map(s=>+(subTot[s]/60).toFixed(1)),backgroundColor:['#0ea5e9','#8b5cf6','#10b981']}]}},
    'No time recorded yet.', SUBJECTS.some(s=>subTot[s]>0));
  const pr = S.practice.filter(x=>!x.example);
  const qd = days.map(k=>pr.filter(x=>x.k===k).reduce((a,x)=>a+x.attempted,0));
  makeChart('ch-qday',{type:'bar',data:{labels:days.map(k=>k.slice(5)),datasets:[{label:'Questions',data:qd,backgroundColor:'#f59e0b'}]}},
    'No questions logged yet.', qd.some(v=>v>0));
  const accDays = days.filter(k=>pr.some(x=>x.k===k)).map(k=>{
    const l=pr.filter(x=>x.k===k);
    return {k,acc:Math.round(100*l.reduce((a,x)=>a+x.correct,0)/Math.max(1,l.reduce((a,x)=>a+x.attempted,0)))};
  });
  makeChart('ch-acc',{type:'line',data:{labels:accDays.map(a=>a.k.slice(5)),datasets:[{label:'Accuracy %',data:accDays.map(a=>a.acc),borderColor:'#10b981',tension:.3}]},options:{scales:{y:{min:0,max:100}}}},
    'No accuracy data yet.', accDays.length>=2);
  const cnt = countsByRating();
  makeChart('ch-sw',{type:'doughnut',data:{labels:['Strong','Moderate','Weak','Untouched'],datasets:[{data:[cnt['1'],cnt['2'],cnt['3'],cnt['X']],backgroundColor:['#10b981','#f59e0b','#ef4444','#94a3b8']}]},options:{plugins:{legend:{labels:{boxWidth:10,font:{size:10}}}}}},
    'No data.', true);
  const mv = document.getElementById('missed-view');
  if (mv) {
    let mc=0; const lines=[];
    for (let i=0;i<14;i++) {
      const k=addDays(k0,-i); if (k<START_KEY) break;
      const sched=getSchedule(k); if (!sched||!sched.length) continue;
      for (const b of sched) {
        if (!b.study) continue;
        if (!sessionsFor(k,b.subject).some(s=>s.subject===b.subject)) { mc++; if(lines.length<5) lines.push(`${niceDate(k)} · ${b.label}`); }
      }
    }
    mv.innerHTML = mc
      ? `<b class="text-red-600">${mc} missed</b><ul class="list-disc pl-4 mt-1 text-xs space-y-0.5">${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`
      : '<span class="text-green-600 font-bold">No missed sessions in the last 14 days.</span>';
  }
}

/* ── Settings ── */
function renderSettings(main) {
  const tt = S.settings.timetable;
  const n = S.settings.notif;
  main.innerHTML = `<div class="space-y-3 max-w-2xl mx-auto">
    <h1 class="font-extrabold text-base">Settings</h1>

    <div class="card">
      <div class="font-bold text-sm mb-1">Daily timetable (days 2–25)</div>
      <div class="text-xs text-slate-500 mb-3">Must total ≤ 10h study. Days 1 &amp; 26–30 have fixed schedules.</div>
      <div id="tt-rows" class="space-y-2">${tt.map((b,i) => ttRow(b,i)).join('')}</div>
      <button class="btn btn-ghost btn-sm mt-2" data-act="tt-add">+ Add row</button>
      <div id="tt-warn" class="text-xs mt-2"></div>
      <button class="btn btn-primary btn-full mt-3" data-act="tt-save">Save timetable</button>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-3">Study rules</div>
      <div class="grid grid-cols-2 gap-2 text-sm">
        <div><label class="section-title block mb-1">Lights-out</label><input id="s-lights" type="time" class="field" value="${esc(S.settings.lightsOut)}"></div>
        <div><label class="section-title block mb-1">Nightly reminder</label><input id="s-nightly" type="time" class="field" value="${esc(S.settings.nightlyTime)}"></div>
        <div><label class="section-title block mb-1">Pomodoro work (m)</label><input id="s-pwork" type="number" inputmode="numeric" min="10" class="field" value="${S.settings.pomodoro.work}"></div>
        <div><label class="section-title block mb-1">Pomodoro break (m)</label><input id="s-pbrk" type="number" inputmode="numeric" min="1" class="field" value="${S.settings.pomodoro.brk}"></div>
        <div><label class="section-title block mb-1">Mock total marks</label><input id="s-marks" type="number" inputmode="numeric" class="field" value="${S.settings.totalMarks}"></div>
        <div class="flex items-end pb-1">
          <label class="flex items-center gap-2 text-sm cursor-pointer">
            <input id="s-sound" type="checkbox" class="task-check" ${S.settings.sound?'checked':''}> Sound
          </label>
        </div>
      </div>
      <button class="btn btn-primary btn-full mt-3" data-act="save-rules">Save rules</button>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-2">Notifications</div>
      <button class="btn btn-primary btn-full" data-act="ask-notif">Enable browser notifications</button>
      <div class="text-xs mt-1 text-slate-500" id="perm-status">${'Notification' in window ? 'Permission: '+Notification.permission : 'Not supported in this browser'}</div>
      <div class="mt-3 space-y-2">
        ${[['pre10','10 min before block'],['blockStart','Block starts'],['breakStart','Break starts'],['revisionDue','Revision due'],['missed','Missed session alert'],['target','10h target reached'],['nightly','Nightly plan reminder']].map(([key,label]) => `
          <label class="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" class="task-check" data-act="notif-toggle" data-key="${key}" ${n[key]?'checked':''}> ${label}
          </label>`).join('')}
      </div>
      <div class="mt-3 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-xs text-amber-800 dark:text-amber-200">
        <b>Honest note:</b> Notifications fire while the app is open or installed as a PWA in the background. They <b>will not</b> fire if the browser is fully closed. Keep study blocks in Google Calendar for guaranteed phone alerts. A push backend can be added later.
      </div>
    </div>

    <div class="card">
      <div class="font-bold text-sm mb-3">Data</div>
      <div class="space-y-2">
        <button class="btn btn-ghost btn-full" data-act="export">⬇ Export progress (JSON)</button>
        <label class="btn btn-ghost btn-full cursor-pointer justify-center">⬆ Import JSON<input type="file" id="import-file" accept="application/json" class="hidden"></label>
        <button class="btn btn-red btn-full" data-act="reset">🗑 Reset everything</button>
      </div>
      <div class="text-xs text-slate-500 mt-2">All data lives in this browser's localStorage. Export regularly.</div>
    </div>

    <div class="card text-xs text-slate-500">
      <b>Future: Google Calendar sync</b> — the schedule and notification layers are separated so a GCal integration can be added later without touching the study logic.
    </div>
  </div>`;
}
function ttRow(b, i) {
  const subs = ['Maths','Physics','Chemistry','Revision','Break'];
  return `<div class="flex gap-1.5 items-center flex-wrap" data-i="${i}">
    <input class="field !w-20 !py-1.5 !text-xs" type="time" value="${hhmm(b.s)}" data-tt="s">
    <input class="field !w-20 !py-1.5 !text-xs" type="time" value="${hhmm(b.e)}" data-tt="e">
    <select class="field !w-28 !py-1.5 !text-xs" data-tt="subject">${subs.map(s=>`<option ${b.subject===s?'selected':''}>${s}</option>`).join('')}</select>
    <input class="field flex-1 !min-w-24 !py-1.5 !text-xs" value="${esc(b.label)}" data-tt="label">
    <button class="btn btn-ghost btn-sm !p-1.5" data-act="tt-del" data-i="${i}">✕</button>
  </div>`;
}

/* ── Daily report modal ── */
function showDailyReport() {
  const k = dateKey(); const focus = dayMinutes(k);
  const dayT = tasksFor(k);
  const doneT = dayT.filter(t=>isTaskDone(k,t.id));
  const pr = S.practice.filter(x=>!x.example&&x.k===k);
  const att = pr.reduce((a,x)=>a+x.attempted,0), cor = pr.reduce((a,x)=>a+x.correct,0);
  const revDone = S.revisions.filter(r=>r.done&&r.doneDate===k).length;
  const verdict = focus>=540 && doneT.length===dayT.length && dayT.length
    ? { txt:'Target achieved ✓', cls:'text-green-600' }
    : focus>=300 || doneT.length
    ? { txt:'Partially achieved', cls:'text-orange-500' }
    : { txt:'Not achieved', cls:'text-red-600' };
  const pending = pendingTasks();
  let planMin = 0; const plan = [];
  for (const t of pending.slice(0,5)) { if (planMin+t.minutes > MAX_STUDY_MIN) break; plan.push(t); planMin+=t.minutes; }
  const tk = addDays(k,1); const tmr = dayNumber(tk)<=30 ? tasksFor(tk) : [];
  for (const t of tmr) { if (planMin+t.minutes > MAX_STUDY_MIN) break; plan.push({...t,dateKey:tk,scheduled:true}); planMin+=t.minutes; }
  const tpl = `<div class="modal-bg" id="repmodal">
    <div class="modal-sheet">
      <div class="modal-handle"></div>
      <h3 class="font-bold text-base mb-3">Daily report — ${niceDate(k)}</h3>
      <div class="space-y-2 text-sm">
        <div class="flex justify-between"><span>Focused</span><b>${(focus/60).toFixed(1)}h / 10h</b></div>
        ${SUBJECTS.map(s=>`<div class="flex justify-between text-xs"><span>${s}</span><b>${fmtHr((S.focus[k]||{})[s]||0)}</b></div>`).join('')}
        <div class="flex justify-between"><span>Questions</span><b>${att} · ${cor} ✓${att?` (${Math.round(100*cor/att)}%)`:''}  </b></div>
        <div class="flex justify-between"><span>Tasks</span><b>${doneT.length}/${dayT.length} · ${revDone} revisions</b></div>
        <div class="flex justify-between items-center border-t border-slate-100 dark:border-slate-700 pt-2 mt-2">
          <span class="font-bold">Verdict</span><b class="${verdict.cls} text-base">${verdict.txt}</b>
        </div>
        <div class="p-2 rounded-lg text-xs ${verdict.txt.includes('achieved ✓')?'bg-green-50 dark:bg-green-900/20':'bg-amber-50 dark:bg-amber-900/20'}">
          ${esc(verdict.txt.includes('achieved ✓') ? STRICT.targetMet : STRICT.missed)}
        </div>
        <div class="font-bold">Tomorrow (${fmtHr(planMin)} total):</div>
        ${plan.length ? `<ul class="list-disc pl-4 space-y-0.5 text-xs">${plan.map(t=>`<li>${t.scheduled?'':'<b>Carry:</b> '}${esc(t.title)} · ${fmtHr(t.minutes)}</li>`).join('')}</ul>` : '<div class="text-xs text-slate-500">Full scheduled day, no carry-forward.</div>'}
      </div>
      <button class="btn btn-primary btn-full mt-4" id="rep-close">Close</button>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', tpl);
  document.getElementById('rep-close').onclick = () => document.getElementById('repmodal').remove();
  S.reportSeen[k] = true; save();
}

/* ── Reschedule modal ── */
function openReschedule(taskId) {
  const k0 = dateKey();
  let src = null;
  for (let d=1;d<=30;d++) { const k=dayKey(d); const t=tasksFor(k).find(x=>x.id===taskId); if (t) { src=t; break; } }
  if (!src) { showBanner('Not found','Task not in plan.'); return; }
  const opts = [];
  for (let d=Math.max(1,dayNumber(k0));d<=30;d++) {
    const k=dayKey(d); if (k<k0) continue;
    if (d===25) { opts.push({k,d,free:'BUFFER'}); continue; }
    let m=0; tasksFor(k).forEach(t=>{if(!isTaskDone(k,t.id))m+=t.minutes;});
    if (m+src.minutes<=MAX_STUDY_MIN) opts.push({k,d});
  }
  const tpl = `<div class="modal-bg" id="rsmodal">
    <div class="modal-sheet">
      <div class="modal-handle"></div>
      <h3 class="font-bold text-base mb-1">Reschedule task</h3>
      <p class="text-xs text-slate-500 mb-3">${esc(src.title)} · ${fmtHr(src.minutes)}. Progress not lost. Cannot exceed 10h/day.</p>
      <label class="section-title block mb-1">Move to</label>
      <select id="rs-target" class="field">${opts.map(o=>`<option value="${o.k}">Day ${o.d} — ${niceDate(o.k)}${o.free?' ('+o.free+')':''}</option>`).join('')}</select>
      <div class="flex gap-2 mt-4">
        <button class="btn btn-ghost flex-1" id="rs-cancel">Cancel</button>
        <button class="btn btn-primary flex-1" id="rs-save">Move</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', tpl);
  document.getElementById('rs-cancel').onclick = () => document.getElementById('rsmodal').remove();
  document.getElementById('rs-save').onclick = () => {
    const target = document.getElementById('rs-target').value;
    S.taskMoves[taskId] = { task:src, target }; save();
    document.getElementById('rsmodal').remove();
    showBanner('Rescheduled', `Moved to ${niceDate(target)}.`); render();
  };
}

/* ── Event wiring ── */
document.addEventListener('DOMContentLoaded', () => {
  load();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
  window.addEventListener('hashchange', render);
  ['theme-toggle','theme-toggle-desk'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => { S.settings.dark = !S.settings.dark; save(); render(); });
  });
  const main = document.getElementById('main');
  main.addEventListener('click', onClick);
  main.addEventListener('change', onChange);
  render();
  setInterval(remindLoop, 30000);
  setInterval(() => {
    const r = route();
    if (['dashboard','today'].includes(r)) updateCountdowns();
  }, 1000);
  setInterval(() => {
    const r = route();
    if (['dashboard','today'].includes(r) && !document.querySelector('.modal-bg')) render();
  }, 60000);
  setTimeout(remindLoop, 3000);
  setInterval(() => {
    const k = dateKey();
    if (nowMin()>=1145 && !S.reportSeen[k] && dayMinutes(k)>0 && dayNumber(k)>=1 && dayNumber(k)<=30)
      showDailyReport();
  }, 60000);
});

function onClick(e) {
  if (e.target.type === 'checkbox') return;
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act; const k = dateKey();
  switch (act) {
    case 'start-study': {
      readTimerInputs();
      S.timer.subject = el.dataset.subject || S.timer.subject;
      S.timer.chapter = el.dataset.chapter || '';
      S.timer.taskId = el.dataset.task || '';
      S.timer.taskMinutes = +el.dataset.min || 90;
      if (S.timer.taskId) {
        const t = tasksFor(k).find(x => x.id === S.timer.taskId);
        if (t) { S.timer.taskMinutes = t.minutes; if (t.chapterId) S.timer.chapter = t.chapterId; }
      }
      S.timer.status = 'idle'; S.timer.accumulatedMs = 0; save();
      location.hash = 'timer';
      showBanner('Ready', 'Press Start when you sit down.'); render(); break;
    }
    case 'timer-start': readTimerInputs(); S.timer.status='running'; S.timer.startEpoch=Date.now(); S.timer.accumulatedMs=0; S.timer.lastSeen=Date.now(); save(); render(); break;
    case 'timer-pause': S.timer.accumulatedMs=timerElapsedMs(); S.timer.status='paused'; save(); render(); break;
    case 'timer-resume': S.timer.status='running'; S.timer.startEpoch=Date.now(); S.timer.lastSeen=Date.now(); save(); render(); break;
    case 'timer-end': openEndModal(); break;
    case 'do-now': {
      const id=el.dataset.id; let src=null;
      for (let d=1;d<=30;d++) { const kk=dayKey(d); const t=tasksFor(kk).find(x=>x.id===id); if(t){src=t;break;} }
      if (src) { S.timer.subject=src.subject; S.timer.chapter=src.chapterId||''; S.timer.taskId=src.id; S.timer.taskMinutes=src.minutes; S.timer.status='idle'; S.timer.accumulatedMs=0; save(); location.hash='timer'; render(); }
      break;
    }
    case 'reschedule': openReschedule(el.dataset.id); break;
    case 'rev-done': {
      const r=S.revisions.find(x=>x.id===el.dataset.id);
      if (r) { const inp=document.querySelector(`[data-revq="${r.id}"]`); r.questions=+(inp&&inp.value)||0; r.done=true; r.doneDate=k; save(); render(); }
      break;
    }
    case 'mark-studied': {
      const id=el.dataset.id; const c=S.chapters[id];
      if (!(c.flags&&(c.flags.basic||c.flags.jee))) { showBanner('Not yet','Finish question tasks first.'); return; }
      const added=scheduleRevisions(id,k);
      showBanner('Studied',`${added} revisions scheduled.`); render(); break;
    }
    case 'still-weak': {
      const id=el.dataset.id;
      let target=null;
      for (let d=Math.max(1,dayNumber(k));d<=30;d++) {
        const kk=dayKey(d); let m=0; tasksFor(kk).forEach(t=>{if(!isTaskDone(kk,t.id))m+=t.minutes;});
        if (m+60<=MAX_STUDY_MIN) { target=kk; break; }
      }
      if (!target) target=dayKey(25);
      S.extraTasks.push({ id:`x-${id}-${Date.now()}`, date:target, subject:chSubject(id), chapterId:id, kind:'practice', title:`Extra practice: ${chName(id)}`, minutes:60, questions:15 });
      if (chRank(id)<3) S.chapters[id].rating=3; save();
      showBanner('Added',`Practice task added on ${niceDate(target)}.`); render(); break;
    }
    case 'add-practice': {
      const sub=document.getElementById('q-subject').value;
      const chap=document.getElementById('q-chapter').value||'';
      const att=+document.getElementById('q-att').value||0;
      const cor=Math.min(att,+document.getElementById('q-cor').value||0);
      const mins=+document.getElementById('q-min').value||0;
      if (!att) { showBanner('Nothing to log','Enter questions attempted.'); return; }
      S.practice.push({id:'p'+Date.now(),k,subject:sub,chapter:chap,difficulty:document.getElementById('q-diff').value,attempted:att,correct:cor,incorrect:att-cor,skipped:0,minutes:mins,example:false});
      if (chap) { const c=S.chapters[chap]; if(c){c.attempted+=att;c.correct+=cor;c.minutes+=mins;} }
      S.focus[k]=S.focus[k]||{}; S.focus[k][sub]=(S.focus[k][sub]||0)+mins;
      save(); renderPractice(document.getElementById('main'));
      showBanner('Logged','Practice session recorded.'); break;
    }
    case 'add-mistake': {
      const chap=document.getElementById('mk-chapter').value;
      const cat=document.getElementById('mk-cat').value;
      const note=document.getElementById('mk-note').value;
      if (!note) { showBanner('Empty','Describe what went wrong.'); return; }
      S.mistakes.push({id:'m'+Date.now(),k,chapterId:chap,category:cat,note});
      const c=S.chapters[chap]; if(c) c.mistakes=(c.mistakes||0)+1;
      save(); renderMistakeRows();
      const mn=document.getElementById('mk-note'); if(mn) mn.value='';
      showBanner('Mistake added','Review before the next chapter test.'); break;
    }
    case 'del-mistake': S.mistakes=S.mistakes.filter(m=>m.id!==el.dataset.id); save(); renderMistakeRows(); break;
    case 'add-mock': {
      const g=id=>document.getElementById(id).value;
      S.mocks.push({date:g('mo-date')||k,total:+g('mo-total')||300,P:+g('mo-p')||0,C:+g('mo-c')||0,M:+g('mo-m')||0,correct:+g('mo-cor')||0,incorrect:+g('mo-inc')||0,unatt:+g('mo-un')||0,notes:g('mo-notes'),lost:g('mo-lost'),example:false});
      save(); renderMocks(document.getElementById('main'));
      showBanner('Saved','Report generated from your entered numbers.'); break;
    }
    case 'del-mock': S.mocks.splice(+el.dataset.i,1); save(); renderMocks(document.getElementById('main')); break;
    case 'load-example': {
      S.examples=[{date:'2026-12-20',total:300,P:90,C:70,M:100,correct:45,incorrect:20,unatt:15,notes:'spent too long on Physics',lost:'Rotational Dynamics, GOC, P&C',example:true}];
      save(); renderMocks(document.getElementById('main'));
      showBanner('EXAMPLE loaded','Labelled EXAMPLE — not counted in real progress.'); break;
    }
    case 'daily-report': showDailyReport(); break;
    case 'tt-add': S.settings.timetable.push({s:1140,e:1200,subject:'Revision',study:true,label:'Extra block'}); save(); renderSettings(document.getElementById('main')); break;
    case 'tt-del': S.settings.timetable.splice(+el.dataset.i,1); save(); renderSettings(document.getElementById('main')); break;
    case 'tt-save': {
      const rows=[...document.querySelectorAll('#tt-rows>[div]')].map(div=>({
        s:parseHM(div.querySelector('[data-tt=s]').value), e:parseHM(div.querySelector('[data-tt=e]').value),
        subject:div.querySelector('[data-tt=subject]').value, label:div.querySelector('[data-tt=label]').value,
        study:div.querySelector('[data-tt=subject]').value!=='Break',
      })).sort((a,b)=>a.s-b.s);
      const studyMin=rows.filter(r=>r.study).reduce((a,r)=>a+Math.max(0,r.e-r.s),0);
      const warn=document.getElementById('tt-warn');
      if (studyMin>MAX_STUDY_MIN) {warn.innerHTML=`<span class="text-red-600 font-bold">Study blocks = ${fmtHr(studyMin)} — above 10h. Fix and re-save.</span>`;return;}
      warn.innerHTML=studyMin===MAX_STUDY_MIN?`<span class="text-green-600">Exactly 10h. Saved.</span>`:`<span class="text-orange-500">Saved — only ${fmtHr(studyMin)} of study. ${fmtHr(MAX_STUDY_MIN-studyMin)} unfilled.</span>`;
      S.settings.timetable=rows; save(); break;
    }
    case 'save-rules': {
      S.settings.lightsOut=document.getElementById('s-lights').value||'23:00';
      S.settings.nightlyTime=document.getElementById('s-nightly').value||'21:30';
      S.settings.pomodoro.work=Math.max(10,+document.getElementById('s-pwork').value||25);
      S.settings.pomodoro.brk=Math.max(1,+document.getElementById('s-pbrk').value||5);
      S.settings.totalMarks=+document.getElementById('s-marks').value||300;
      S.settings.sound=document.getElementById('s-sound').checked;
      save(); showBanner('Saved','Rules updated.'); break;
    }
    case 'ask-notif': {
      if (!('Notification' in window)) { showBanner('Unsupported','No Notification API.'); return; }
      Notification.requestPermission().then(p=>{
        const s=document.getElementById('perm-status'); if(s) s.textContent='Permission: '+p;
        if(p==='granted') try{new Notification('JEE Command Center',{body:'Reminders enabled.'});}catch(e){}
      }); break;
    }
    case 'export': {
      const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
      a.download=`jeecc-${k}.json`; a.click(); URL.revokeObjectURL(a.href); break;
    }
    case 'reset': {
      const tpl=`<div class="modal-bg" id="rsmodal">
        <div class="modal-sheet text-center">
          <div class="modal-handle"></div>
          <h3 class="font-bold text-base mb-2">Reset everything?</h3>
          <p class="text-sm text-slate-500 mb-3">Deletes all progress. Export first if you want a backup.</p>
          <input id="reset-confirm" class="field text-center mb-3" placeholder="Type RESET to confirm">
          <div class="flex gap-2">
            <button class="btn btn-ghost flex-1" id="reset-no">Cancel</button>
            <button class="btn btn-red flex-1" id="reset-yes">Delete all</button>
          </div>
        </div>
      </div>`;
      document.body.insertAdjacentHTML('beforeend', tpl);
      document.getElementById('reset-no').onclick=()=>document.getElementById('rsmodal').remove();
      document.getElementById('reset-yes').onclick=()=>{
        if(document.getElementById('reset-confirm').value!=='RESET'){showBanner('Confirm','Type RESET exactly.');return;}
        try{localStorage.removeItem(LS_KEY);}catch(e){}
        load(); document.getElementById('rsmodal').remove(); render();
        showBanner('Reset','All progress cleared. Starting from zero.');
      }; break;
    }
  }
}

function onChange(e) {
  if (e.target.id === 'import-file') { doImport(e); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const k = dateKey();
  switch (el.dataset.act) {
    case 'task': {
      markTask(el.dataset.k, el.dataset.id, el.checked);
      if (el.checked) showBanner('Done ✓','Log the questions solved. Review any mistakes.');
      render(); break;
    }
    case 'must': {
      const i=+el.dataset.i; S.mustDo[k]=S.mustDo[k]||[];
      if(el.checked){if(!S.mustDo[k].includes(i))S.mustDo[k].push(i);}else S.mustDo[k]=S.mustDo[k].filter(x=>x!==i);
      save(); break;
    }
    case 'rate': {
      const id=el.dataset.id, oldR=String(S.chapters[id].rating), newR=el.value;
      if (RANK[newR] < RANK[oldR]) {
        const ev=chEvidence(id);
        if (!ev.ok){showBanner('Evidence required',`Need test ≥70% or ≥20 Qs at ≥75%. Current: ${ev.why}.`);el.value=oldR;return;}
        S.chapters[id].rating=newR; if(newR==='1')S.chapters[id].initialUpgraded=true;
        save(); showBanner('Rating upgraded',`${oldR}→${newR}. ${ev.why}.`); render(); return;
      }
      S.chapters[id].rating=newR; save();
      showBanner('Rating set',`${esc(chName(id))} → ${newR}`);
      if (route().startsWith('chapter/')) render(); break;
    }
    case 'flag': {
      const id=el.dataset.id; const c=S.chapters[id]; c.flags=c.flags||{}; c.flags[el.dataset.f]=el.checked; save();
      showBanner(el.checked?'Noted':'Unchecked',el.checked?'Theory alone never completes — test + review required.':'Flag removed.'); break;
    }
    case 'rev-check': {
      const r=S.revisions.find(x=>x.id===el.dataset.id);
      if(r){r.done=el.checked;r.doneDate=el.checked?k:null;save();} break;
    }
    case 'notif-toggle': S.settings.notif[el.dataset.key]=el.checked; save(); break;
  }
}

function doImport(ev) {
  const f=ev.target.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    try {
      const data=JSON.parse(rd.result);
      if (!data||!data.chapters||!data.settings) throw new Error('invalid');
      S=migrate(data); save(); render(); showBanner('Imported','Progress restored from file.');
    } catch(err) { showBanner('Import failed','Not a valid JEE Command Center export.'); }
  };
  rd.readAsText(f);
}

/* ── Reminders ── */
function remindLoop() {
  const k=dateKey(); const d=dayNumber(k);
  if (k>=EXAM_KEY||d<1||d>30) return;
  const n=nowMin(); const sched=getSchedule(k)||[]; const nset=S.settings.notif; const t=S.timer;
  for (const b of sched) {
    const key=b.label+b.s;
    if(nset.pre10&&b.study&&n>=b.s-10&&n<b.s) notify('pre'+key,'Block in 10 min',`${b.label} starts at ${hhmm(b.s)}.`);
    if(nset.blockStart&&b.study&&n>=b.s&&n<b.s+2) notify('start'+key,'Block starting',STRICT.sessionStart(b.subject,(b.chapters||[]).map(chName).join(', ')||b.label));
    if(nset.breakStart&&!b.study&&n>=b.s&&n<b.s+2) notify('brk'+key,'Break',`${b.label} · ${fmtHr(b.e-b.s)}. Back at ${hhmm(b.e)}.`);
    if(nset.missed&&b.study&&b.e+5<=n){
      const sess=sessionsFor(k,b.subject).some(s=>s.subject===b.subject);
      const tasks=tasksFor(k).filter(x=>x.subject===b.subject&&!isTaskDone(k,x.id));
      if(!sess&&tasks.length) notify('miss'+key,'Session missed',STRICT.missed);
    }
    if(b.study&&n>=b.s+10&&n<b.e&&t.status!=='running'&&tasksFor(k).some(x=>x.subject===b.subject&&!isTaskDone(k,x.id)))
      notify('proc'+key,'Timer not running',STRICT.procrastinate);
  }
  if(nset.revisionDue) for(const r of revisionsDue(k)) notify('rev'+r.id,'Revision due',`${chName(r.chapterId)}`);
  if(nset.target&&dayMinutes(k)>=MAX_STUDY_MIN) notify('target','10h done!',STRICT.targetMet);
  if(nset.nightly){const nt=parseHM(S.settings.nightlyTime);if(n>=nt&&n<nt+2)notify('nightly','Plan tomorrow',`Lights out at ${S.settings.lightsOut}.`);}
}

/* ── Persist timer on close ── */
window.addEventListener('beforeunload', () => {
  if (S.timer.status==='running') { S.timer.accumulatedMs=timerElapsedMs(); S.timer.status='paused'; }
  S.timer.lastSeen=Date.now(); try{save();}catch(e){}
});
(function(){
  const h=()=>{
    if(S&&S.timer.status==='running'&&S.timer.lastSeen&&Date.now()-S.timer.lastSeen>5*60000){
      S.timer.accumulatedMs+=Math.min(5*60000,Date.now()-S.timer.startEpoch);
      S.timer.status='paused'; save();
      showBanner('Timer paused','Unaccounted time was not counted. Press Resume.');
    }
  };
  window.addEventListener('DOMContentLoaded',()=>setTimeout(h,1500));
})();

window.App = {
  saveTestScore: (id, v) => {
    const c=S.chapters[id]; if(!c) return;
    c.testScore=v===''?null:Math.max(0,Math.min(100,+v)); save();
    const ev=chEvidence(id);
    showBanner('Score saved',ev.ok?`Evidence: ${ev.why}. You can upgrade the rating.`:`Not enough yet: ${ev.why}.`);
    if(ev.ok){c.flags=c.flags||{};c.flags.test=true;}
    render();
  }
};
