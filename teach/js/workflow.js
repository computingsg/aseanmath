// The lesson workflow: pick a Singapore question, assess it against the nine parts of the emerging 21st century
// competencies, make it 21CC-enabled if it is not, build a lesson plan on the approved activities, then a cascade plan.
// Gemini drafts at each step and the teacher judges: approve, send back with feedback, or reject. The page keeps a record
// of who did what. Gemini is used by copy and paste: the teacher copies a prompt, and pastes the reply back for the page to read.
// The worked example is a separate tour of ten screens to read, near the end of this file.
import { GROUPS, KINDS, PARTS, PART_OF, COUNTRIES } from './kinds.js?v=2';
import { h, copy } from './widgets.js';
import { get, set } from './store.js';
import { DIFFICULTY, LEADERS, matchPrompt, assessPrompt, ideasPrompt, taskPrompt, lessonPrompt, cascadePrompt, revisePrompt, urlOf } from './wfprompts.js?v=2';
import { EXAMPLE } from './wfexample.js?v=3';

const $ = id => document.getElementById(id);
const SG = { code: 'sg', country: 'Singapore', name: 'SG Maths Thinkers', year: 'Primary' };
const VERDICT = { y: 'Yes', p: 'Partly', n: 'No' };
const STEPS = [['pick', 'Aim and pick'], ['assess', 'Assess it'], ['enable', 'Enable it'], ['lesson', 'Lesson plan'], ['cascade', 'Cascade plan'], ['pack', 'Final pack']];
// step → [what Gemini does, what the teacher does and answers for]
const WHO = {
  pick: ['If you ask, matches the parts that no question builds yet to the questions of your topic. The topics, questions and syllabus tags come from SG Maths Thinkers.', 'Choose the parts that the lesson should develop, the topic from your scheme of work, and the question.'],
  assess: ['Gives a second opinion on each of the nine parts, with the words of the question that it relied on.', 'Judge the question first, weigh Gemini\'s opinion, and decide whether the question is 21CC-enabled.'],
  enable: ['Brainstorms three ideas with you. Then writes the idea you chose as a task, with the working and a second check.', 'Set the target, choose an idea, work out the maths yourself, and approve the task, send it back or reject it.'],
  lesson: ['Drafts the learning outcomes, the activities and the assessments from the activities you approved.', 'Describe your class, check that every outcome is taught and assessed, edit the draft, and approve it. Then teach it.'],
  cascade: ['Adapts the approved lesson for the pupils and the leaders that you describe.', 'Describe the pupils and the leaders, check the fit and the safeguards, approve it, brief the leaders and follow up.'],
  pack: ['Nothing.', 'Sign the plan and share it. You answer for pupils\' learning, safety and data, and for what is taught and by whom.'],
};

const now = () => new Date().toISOString();
const day = iso => new Date(iso).toLocaleString('en-SG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const blank = () => ({ v: 1, step: 'pick', who: '', targets: Object.keys(PARTS), match: null, pick: null, acts: [], lesson: null, cascade: null, log: [] });
const product = () => ({ drafts: [], pending: null });
const cur = p => p.drafts[p.drafts.length - 1];
let S = { ...blank(), ...get('wf', {}) };
if (S.example) S = blank(); // a plan left over from the earlier worked example, which filled in the teacher's own plan
if (!Array.isArray(S.targets)) S.targets = Object.keys(PARTS);
let saveSoon, trial = false; // trial: a saved file is being tried out, so nothing may be kept
const save = () => { if (trial) return; clearTimeout(saveSoon); S.savedAt = now(); set('wf', S); showSaved(); };
/** Says when the plan was last kept, or warns that this browser does not keep it (private mode, or storage is full). */
function showSaved() {
  const el = $('saved'), any = !!(S.pick || S.acts.length); if (!el) return;
  $('keep').hidden = !any; el.hidden = !any || !S.savedAt; if (el.hidden) return;
  let kept = false; try { kept = (localStorage.getItem('aseanmath-teach:v1') || '').includes(S.savedAt); } catch { /* storage is off */ }
  el.className = kept ? 'small' : 'say no';
  el.textContent = kept ? `Last kept in this browser: ${day(S.savedAt)}.` : 'This browser is not keeping your plan. Save it as a file before you close the page.';
}
const note = (by, step, text) => S.log.push({ at: now(), by, step, text });
const names = keys => { const a = keys.map(k => PARTS[k][1].toLowerCase()); return a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`; };
const partTags = keys => h('span', { class: 'tags' }, keys.map(k => h('span', { class: 'tag ' + PARTS[k][0] }, PARTS[k][1])));
/** Like append, but leaves out the nothing that a condition gives. */
const add = (el, ...kids) => el.append(...kids.flat().filter(x => x != null && x !== false));
const tell = (out, kind, text) => { out.className = 'say ' + kind; out.textContent = text; out.hidden = false; };

/* ---------- reading what Gemini wrote ---------- */
const NOT_READ = 'This page could not read that reply. Ask Gemini: “Give your last answer again as one JSON code block, with nothing else.” Then paste the new reply here.';
const str = v => (v == null ? '' : Array.isArray(v) ? v.map(str).join('; ') : typeof v === 'object' ? Object.values(v).map(str).join('; ') : String(v)).trim();
const arr = v => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]);
const num = v => { const n = parseFloat(str(v)); return Number.isFinite(n) ? n : 0; };
const none = s => (/^(none|no|n\/a|nil|-)?\.?$/i.test(str(s)) ? '' : str(s));
const partKey = v => { const s = str(v).toLowerCase().replace(/[^a-z]/g, ''); return Object.keys(PARTS).find(k => s.startsWith(k)) || (s.startsWith('info') ? 'information' : s.startsWith('cross') ? 'crosscultural' : ''); };
const partKeys = v => [...new Set(arr(v).map(partKey).filter(Boolean))];
const ids = v => arr(typeof v === 'string' ? v.split(/[,;]\s*|\s+and\s+/) : v).map(x => str(x).toUpperCase().replace(/\s+/g, '')).filter(Boolean);

function readJSON(text) {
  let s = String(text).trim();
  if (!s) throw new Error('Paste Gemini\'s reply into the box first.');
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1];
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error(NOT_READ);
  s = s.slice(a, b + 1);
  for (const fix of [x => x, x => x.replace(/[“”]/g, '"').replace(/,\s*([}\]])/g, '$1')]) { try { return JSON.parse(fix(s)); } catch { /* try the next repair */ } }
  throw new Error(NOT_READ);
}
const READ = {
  match(o, qs, missing) {
    const one = m => ({ part: partKey(m.part), n: num(m.question), how: str(m.how), why: str(m.why) });
    const matches = arr(o.matches).filter(m => m && typeof m === 'object').map(one).filter(m => missing.includes(m.part) && qs.some(q => q.n === m.n));
    const no_match = arr(o.no_match).filter(m => m && typeof m === 'object').map(one).filter(m => m.part);
    if (!matches.length && !no_match.length) throw new Error('The reply matches no part to a question of this page. Ask Gemini to answer again in the format of the prompt.');
    return { matches, no_match };
  },
  assess(o) {
    const src = o.parts || o.assessment?.parts || o, parts = {};
    for (const [k, v] of Object.entries(src)) {
      const key = partKey(k); if (!key || typeof v !== 'object') continue;
      const w = str(v.verdict).toLowerCase();
      if (!/^(yes|no|partly|partial)/.test(w)) throw new Error(`Gemini's verdict on ${PARTS[key][1].toLowerCase()} is “${str(v.verdict) || 'empty'}”. It must be yes, partly or no. Ask Gemini to answer again, then paste the new reply.`);
      parts[key] = { verdict: w.startsWith('y') ? 'y' : w.startsWith('p') ? 'p' : 'n', evidence: none(v.evidence), reason: str(v.reason) };
    }
    if (Object.keys(parts).length < Object.keys(PARTS).length) throw new Error('The reply does not have a verdict for all nine parts. Ask Gemini to answer again with all nine, then paste the new reply.');
    return { parts, easiest_to_add: partKeys(o.easiest_to_add), cannot_tell: none(o.cannot_tell) };
  },
  ideas(o) {
    const ideas = arr(o.ideas).filter(i => i && typeof i === 'object').map(i => ({ title: str(i.title), parts: partKeys(i.parts), change: str(i.change), pupils_do: str(i.pupils_do), needed_because: str(i.needed_because), watch_out: none(i.watch_out) })).filter(i => i.change);
    if (!ideas.length) throw new Error('The reply has no ideas in it. Ask Gemini to answer again in the format of the prompt.');
    return { ideas };
  },
  task(o) {
    const t = o.task || o;
    if (!str(t.for_pupils)) throw new Error('The reply has no task for pupils in it. Ask Gemini to answer again in the format of the prompt.');
    const open = arr(t.good_answer_has).some(x => str(x)), gone = [!str(t.answer) && 'the answer (or a model answer)', !open && !arr(t.working).some(x => str(x)) && 'the working', !open && !str(t.second_check) && 'the second check'].filter(Boolean);
    if (gone.length) throw new Error(`The task came without ${gone.join(' and ')}. Ask Gemini to answer again with every part of the format filled in, then paste the new reply.`);
    return { task: { title: str(t.title), parts: partKeys(t.parts), for_pupils: str(t.for_pupils), answer: str(t.answer), working: arr(t.working).map(str), second_check: str(t.second_check), good_answer_has: arr(t.good_answer_has).map(str).filter(Boolean), needed_because: str(t.needed_because), listen_for: str(t.listen_for), follow_up: str(t.follow_up), unsure: none(t.unsure) } };
  },
  outcomes: v => arr(v).filter(x => x && typeof x === 'object').map((x, i) => ({ id: ids(x.id)[0] || 'LO' + (i + 1), text: str(x.text), kind: /ai/i.test(str(x.kind)) ? 'ai' : /21|cc|comp/i.test(str(x.kind)) ? '21cc' : 'maths', parts: partKeys(x.parts) })),
  assessments: v => arr(v).filter(x => x && typeof x === 'object').map((x, i) => ({ id: ids(x.id)[0] || 'AS' + (i + 1), outcome: ids(x.outcome).join(', '), when: str(x.when), task: str(x.task), attained_if: str(x.attained_if), ...('collected_by' in x && { collected_by: str(x.collected_by) }), if_not: str(x.if_not) })),
  lesson(o) {
    const l = o.lesson || o, outcomes = READ.outcomes(l.outcomes), activities = arr(l.activities).filter(x => x && typeof x === 'object');
    if (!outcomes.length || !activities.length) throw new Error('The reply is not a lesson plan with outcomes and activities. Ask Gemini to answer again in the format of the prompt.');
    return { lesson: { title: str(l.title), outcomes,
      activities: activities.map((x, i) => ({ id: ids(x.id)[0] || 'A' + (i + 1), title: str(x.title), minutes: num(x.minutes), uses: none(x.uses).toUpperCase(), grouping: str(x.grouping), teacher_does: str(x.teacher_does), pupils_do: str(x.pupils_do), outcomes: ids(x.outcomes), ai_use: none(x.ai_use), optional: x.optional === true || /^(true|yes)/i.test(str(x.optional)) })),
      assessments: READ.assessments(l.assessments), materials: arr(l.materials).map(str), support: str(l.support), stretch: str(l.stretch), unsure: none(l.unsure) } };
  },
  cascade(o) {
    const c = o.cascade || o, outcomes = READ.outcomes(c.outcomes), sessions = arr(c.sessions).filter(x => x && typeof x === 'object'), b = c.leader_brief || {};
    if (!outcomes.length || !sessions.length) throw new Error('The reply is not a cascade plan with outcomes and sessions. Ask Gemini to answer again in the format of the prompt.');
    return { cascade: { title: str(c.title), for_whom: str(c.for_whom),
      adaptations: arr(c.adaptations).map(x => (typeof x === 'object' ? { change: str(x.change), why: str(x.why) } : { change: str(x), why: '' })), outcomes,
      leader_brief: { minutes: num(b.minutes), steps: arr(b.steps).map(str), ready_when: arr(b.ready_when).map(str) },
      sessions: sessions.map((x, i) => ({ id: ids(x.id)[0] || 'S' + (i + 1), title: str(x.title), minutes: num(x.minutes), led_by: str(x.led_by), steps: arr(x.steps).map(y => (typeof y === 'object' ? { minutes: num(y.minutes), leader_does: str(y.leader_does), pupils_do: str(y.pupils_do) } : { minutes: 0, leader_does: str(y), pupils_do: '' })), outcomes: ids(x.outcomes), ai_use: none(x.ai_use) })),
      assessments: READ.assessments(c.assessments), rollout: arr(c.rollout).map(x => (typeof x === 'object' ? { when: str(x.when), what: str(x.what), who: str(x.who) } : { when: '', what: str(x), who: '' })),
      safeguards: arr(c.safeguards).map(str), unsure: none(c.unsure) } };
  },
};

/* ---------- pieces that every step uses ---------- */
const lane = (who, title, ...kids) => h('section', { class: 'lane ' + who },
  h('p', { class: 'lane-who' }, who === 'ai' ? 'Gemini drafts' : TOUR ? 'The teacher judges and decides' : 'You judge and decide'), title && h('h3', {}, title), ...kids);

/** Copy a prompt, paste the reply back. `read` turns the reply into the page's own shape, or throws a message for the teacher. */
function aiBox({ prompt, draftNo = 1, read, done }) {
  const out = h('p', { class: 'say', hidden: true, role: 'alert' });
  const box = h('textarea', { rows: 5, 'aria-label': 'Gemini\'s reply', placeholder: 'Paste Gemini\'s whole reply here' });
  const go = text => {
    try { const raw = readJSON(text); done(read(raw), arr(raw.changes).map(str).filter(Boolean)); } catch (e) { tell(out, 'no', e.message); }
  };
  return h('div', { class: 'aibox' },
    h('ol', { class: 'ai-steps' },
      h('li', {}, h('b', {}, draftNo > 1 ? `Copy the prompt for draft ${draftNo}` : 'Copy the prompt'), ' and paste it into Gemini. It carries everything Gemini needs', draftNo > 1 ? ', with the earlier draft and your feedback.' : '.',
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small', type: 'button', onclick: e => copy(prompt, e.target) }, 'Copy the prompt'),
          h('a', { href: 'https://gemini.google.com/app', target: '_blank', rel: 'noopener' }, 'Open Gemini in a new tab')),
        h('details', { class: 'peek' }, h('summary', {}, 'Read the prompt'), h('pre', { class: 'prompt', tabindex: '0' }, prompt))),
      h('li', {}, h('b', {}, 'Paste Gemini\'s reply here.'), ' Use the copy button under its answer. The reply is in a format for this page, which lays it out for you to judge.', box,
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => go(box.value) }, 'Read the reply')))),
    out);
}

/** The teacher's decision on a draft: the checks they answer for, then approve, send back or reject. */
function judgeBox({ checks, blockers = () => [], approveText, hint, onApprove, onBack, onReject, rejectText = 'Reject it' }) {
  const ticks = checks.map(c => h('input', { type: 'checkbox' }));
  const name = h('input', { type: 'text', id: 'who', value: S.who, autocomplete: 'off', placeholder: 'For example: Mdm Tan, or TSL', oninput: e => { S.who = e.target.value.trim(); clearTimeout(saveSoon); saveSoon = setTimeout(save, 400); } });
  const fb = h('textarea', { rows: 3, id: 'fb', placeholder: hint || 'Say what to change, point by point. Gemini is asked to act on every point and to change nothing else.' });
  const out = h('p', { class: 'say', hidden: true, role: 'alert' });
  const box = h('div', { class: 'judge' },
    h('p', {}, h('b', {}, 'Before you approve, tick what you have checked.'), ' These are the things that you answer for.'),
    h('ul', { class: 'ticks-list' }, checks.map((c, i) => h('li', {}, h('label', {}, ticks[i], h('span', {}, c))))),
    h('div', { class: 'field' }, h('label', { for: 'who' }, 'Your name or initials (printed on the plan, kept in this browser only)'), name),
    h('div', { class: 'field' }, h('label', { for: 'fb' }, 'Feedback for Gemini, or your reason for rejecting'), fb),
    h('div', { class: 'tool-row' },
      h('button', { class: 'btn', type: 'button', onclick: () => {
        const stop = blockers(); // checked now, on the draft as it stands
        if (stop.length) return tell(out, 'no', `This draft cannot be approved yet. ${stop.join(' ')} Correct it in the draft, or send it back with feedback.`);
        if (ticks.some(t => !t.checked)) return tell(out, 'tip', 'Tick each check first. If one of them is not true, send the draft back or reject it.');
        if (!name.value.trim()) return tell(out, 'tip', 'Add your name or initials. The plan records who approved it.');
        S.who = name.value.trim(); onApprove();
      } }, approveText),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => (fb.value.trim() ? onBack(fb.value.trim()) : tell(out, 'tip', 'Write your feedback in the box first.')) }, 'Send it back with my feedback'),
      h('button', { class: 'btn ghost danger', type: 'button', onclick: () => (fb.value.trim() ? onReject(fb.value.trim()) : tell(out, 'tip', 'Write your reason in the box first. It goes into the record.')) }, rejectText)),
    out);
  /** After an edit the ticks no longer hold, so they are cleared. The feedback stays. */
  box.edited = () => { const had = ticks.some(t => t.checked); ticks.forEach(t => { t.checked = false; }); if (had) tell(out, 'tip', 'You changed the draft, so tick the checks again.'); else out.hidden = true; };
  return box;
}

/** A piece of a draft that the teacher can change by typing in it. `draft` is null when the text can no longer change. */
const ed = (obj, key, draft, tag = 'span') => (!draft ? h(tag, {}, String(obj[key] ?? '')) : h(tag, { class: 'ed', contenteditable: 'plaintext-only', spellcheck: 'true', oninput: e => {
  obj[key] = typeof obj[key] === 'number' ? num(e.target.textContent) : e.target.textContent; draft.edited = true; clearTimeout(saveSoon); saveSoon = setTimeout(save, 400);
} }, String(obj[key] ?? '')));
const edList = (list, draft, tag = 'ul') => h(tag, {}, list.map((_, i) => ed(list, i, draft, 'li')));
const cells = (row, keys, draft) => keys.map(k => ed(row, k, draft, 'td'));
const table = (heads, rows) => h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map(x => h('th', {}, x)))), h('tbody', {}, rows)));
const draftHead = (p, what) => h('p', { class: 'draft-head' }, h('b', {}, `Draft ${p.drafts.length} of ${what}`), ` · written by Gemini, ${day(cur(p).at)}`, cur(p).edited ? ' · edited by you' : '');
const changesNote = p => cur(p).changes?.length ? h('div', { class: 'changes' }, h('b', {}, 'What Gemini says it changed'), h('ul', {}, cur(p).changes.map(c => h('li', {}, c)))) : null;

function questionCard(t, q, full) {
  const label = q.think && KINDS[q.think];
  return h('div', { class: 'qcard' },
    h('p', { class: 'q-meta' }, h('b', {}, `Question ${q.n}`), ` · ${DIFFICULTY[q.lv]}`, full && ' · ', full && h('a', { href: `../../mathsg/#/t/${t.id}`, target: '_blank', rel: 'noopener' }, `${t.title}, Primary ${t.lv}`)),
    h('p', { class: 'q-text' }, q.text),
    q.art && h('p', { class: 'small' }, h('b', {}, 'Drawing on the page: '), q.art),
    q.opts && h('ol', { class: 'q-opts', type: 'A' }, q.opts.map(o => h('li', {}, o))),
    label && h('p', { class: 'small' }, h('b', {}, 'Label on the site: '), `“${label[2]}”, which builds ${label[1].toLowerCase()}. It is a first pass written with AI, and a teacher has not checked it.`),
    full && h('details', { class: 'peek' }, h('summary', {}, 'Answer and worked solution on the site'), q.ans && h('p', {}, h('b', {}, 'Answer: '), q.ans), h('ol', {}, q.sol.map(s => h('li', {}, s))),
      q.list && h('p', { class: 'small' }, h('b', {}, 'Pupils check their own answer against: '), q.list.join('; '))));
}

/** One approved activity in the parts that a colleague needs: what pupils get, and what only the teacher gets. The pack and its text copy both use it. */
function taskOf(a) {
  const q = a.q, own = a.how === 'enabled', t = a.task, has = x => (x ? arr(x).map(str).filter(Boolean) : []);
  return {
    title: own ? t.title : `Question ${q.n} of “${a.title}”`, url: urlOf('sg', a.id),
    text: own ? t.for_pupils : q.text, art: q.art || '', opts: own ? [] : q.opts || [], // a rewritten task may still use the drawing of its question
    from: own ? { text: q.text, opts: q.opts || [] } : null,
    key: [['Answer', has(own ? t.answer : q.ans)], ['Working', has(own ? t.working : q.sol)], ['Checked a second way', has(own && t.second_check)], ['A good answer has', has(own ? t.good_answer_has : q.list)], ['Listen for', has(own && t.listen_for)], ['Follow-up question', has(own && t.follow_up)]].filter(([, v]) => v.length),
  };
}
const ABC = 'ABCDEFGH';

/* ---------- step 1: choose the parts to develop, the topic and a question ---------- */
let D = null;
const Q = {};
const F = { lv: 0, strand: '', q: '', show: 'all', open: null };
const loadTopics = () => (D ? Promise.resolve(D) : fetch('data/sg.json?v=3').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => (D = d)));
const loadQuestions = lv => (Q[lv] ||= fetch(`data/q/sg-${lv}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete Q[lv]; throw e; }));
const OTHER = 'Enrichment (not in the primary syllabus)';
const strands = t => { const s = (t.syl || []).filter(x => x[0] === 'Pri').map(x => x[2].split(', ')[1].replace(/ \d+$/, '')); return s.length ? [...new Set(s)] : [OTHER]; };
const actKey = (t, q) => `${t.id}:${q.id}`;
const newPick = (t, q, hint) => ({ t: { id: t.id, title: t.title, unit: t.unit, lv: t.lv, link: t.link, syl: t.syl }, q, hint: hint || null, mine: {}, before: null, ai: null, asked: false, decided: null, en: null });
/** part → what builds it in the plan so far: the approved activities, and the optional "next door" activity. */
function coverage(plan = S) {
  const got = {}, n = plan.lesson?.setup.nd;
  plan.acts.forEach((a, i) => a.parts.forEach(k => (got[k] ||= []).push('Q' + (i + 1))));
  if (n?.on && n.twin && !n.twin.none) (got.global ||= []).push('next door');
  return got;
}
const uncovered = () => { const got = coverage(); return S.targets.filter(k => !got[k]); };
/** The nine parts as a grid: which ones the lesson aims at, and which the approved activities build so far. */
function coverageView(plan = S) {
  const got = coverage(plan);
  return h('div', { class: 'cover9', role: 'group', 'aria-label': 'The nine parts and what builds them so far' }, Object.entries(PARTS).map(([k, v]) => {
    const want = plan.targets.includes(k), state = got[k] ? 'got' : want ? 'want' : 'off';
    return h('div', { class: `c9 ${v[0]} ${state}` }, h('b', {}, v[1]), h('span', {}, got[k] ? `✓ ${got[k].join(', ')}` : want ? 'not yet' : 'not aimed at'));
  }));
}

function stepPick(stage) {
  const bar = h('form', { class: 'wf-bar', role: 'search', onsubmit: e => e.preventDefault() }), count = h('p', { class: 'count', role: 'status' }), rows = h('ul', { class: 'rows' });
  const aim = h('div'), cover = h('div');
  let draw = () => {};
  const drawAim = () => {
    aim.innerHTML = '';
    aim.append(h('div', { class: 'snap', role: 'group', 'aria-label': 'Parts that the lesson should develop' }, Object.entries(PARTS).map(([k, v]) => h('button', { type: 'button', class: 'p' + v[0], title: v[2], 'aria-pressed': String(S.targets.includes(k)), onclick: () => {
      const next = Object.keys(PARTS).filter(x => (x === k) !== S.targets.includes(x)); if (!next.length) return; S.targets = next; save(); drawAim(); draw();
    } }, v[1]))),
    h('p', { class: 'small' }, S.targets.length === 9 ? 'All nine parts are chosen. ' : `${S.targets.length} of 9 parts chosen. `, S.targets.length < 9 && h('button', { class: 'linkish', type: 'button', onclick: () => { S.targets = Object.keys(PARTS); save(); drawAim(); draw(); } }, 'Choose all nine')));
    cover.innerHTML = ''; if (S.acts.length) cover.append(h('p', { class: 'small' }, h('b', {}, 'Your lesson so far: ')), coverageView());
  };
  stage.append(
    lane('me', '1 · Which parts should this lesson develop?', h('p', {}, 'A lesson can aim at all nine parts of the emerging 21st century competencies, and that is the start here. Tap a part to leave it out if you want a lesson that aims at fewer.'), aim, cover),
    h('h3', { class: 'sub' }, '2 · Choose the topic you are teaching'),
    h('p', {}, 'Filter Singapore\'s primary topics by level and by strand of the MOE syllabus. When you open a topic, the page sorts its questions: those that already build a part you chose, and those that do not yet.'),
    bar, count, rows);
  drawAim();
  loadTopics().then(d => {
    const all = [...new Set(d.topics.flatMap(strands))].sort((a, b) => (a === OTHER) - (b === OTHER) || a.localeCompare(b));
    const level = h('div', { class: 'chips', role: 'group', 'aria-label': 'Level' }), show = h('div', { class: 'chips', role: 'group', 'aria-label': 'Show' }), strand = h('select', { id: 'strand' }, h('option', { value: '' }, 'All strands'), all.map(s => h('option', { value: s }, s)));
    const search = h('input', { type: 'search', id: 'q', value: F.q, placeholder: 'fractions, area, time, hawker …', autocomplete: 'off' });
    strand.value = F.strand;
    draw = () => {
      level.innerHTML = ''; level.append(h('span', {}, 'Primary'), ...[0, 1, 2, 3, 4, 5, 6].map(n => h('button', { type: 'button', 'aria-pressed': String(F.lv === n), onclick: () => { F.lv = n; F.open = null; draw(); } }, n ? String(n) : 'All')));
      show.innerHTML = ''; show.append(h('span', {}, 'Show'), ...[['all', 'All topics'], ['has', 'A question already builds a part I chose'], ['none', 'No question does yet']].map(([v, text]) => h('button', { type: 'button', 'aria-pressed': String(F.show === v), onclick: () => { F.show = v; F.open = null; draw(); } }, text)));
      const words = F.q.toLowerCase().split(/\s+/).filter(Boolean), found = t => [...new Set(Object.keys(t.tags || {}).map(k => PART_OF[k]))].filter(k => S.targets.includes(k));
      const list = d.topics.filter(t => (!F.lv || t.lv === F.lv) && (!F.strand || strands(t).includes(F.strand)) && (F.show === 'all' || (F.show === 'has') === found(t).length > 0)
        && words.every(w => `${t.title} ${t.unit} ${t.story} ${t.link} ${t.ask.join(' ')} ${(t.syl || []).map(s => s[1]).join(' ')}`.toLowerCase().includes(w)));
      count.textContent = `${list.length} of ${d.topics.length} topics on SG Maths Thinkers`;
      rows.innerHTML = '';
      for (const t of list) {
        const row = h('button', { class: 'row', type: 'button', 'aria-expanded': String(F.open === t.id), id: 'row-' + t.id },
          h('span', { class: 'lv' }, `Primary ${t.lv}`), h('span', { class: 't' }, t.title, h('span', { class: 'u' }, `${t.unit} · ${strands(t).join(', ')} · ${t.n} questions`)),
          h('span', { class: 'tags' }, found(t).length ? found(t).map(k => h('span', { class: 'tag ' + PARTS[k][0], title: 'A question on this page is labelled with it' }, PARTS[k][1])) : h('span', { class: 'tag plain' }, 'None of your parts yet')));
        row.addEventListener('click', () => { F.open = F.open === t.id ? null : t.id; draw(); });
        const li = h('li', {}, row);
        if (F.open === t.id) li.append(topicPanel(t, draw));
        rows.append(li);
      }
      if (!list.length) rows.append(h('li', { class: 'note-box' }, 'No topic matches. Try fewer words, another level or all strands.'));
    };
    strand.addEventListener('change', () => { F.strand = strand.value; F.open = null; draw(); });
    let wait; search.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { F.q = search.value; F.open = null; draw(); }, 150); });
    bar.append(h('div', { class: 'field' }, h('label', { for: 'strand' }, 'Strand of the MOE primary syllabus'), strand), h('div', { class: 'field' }, h('label', { for: 'q' }, 'Search topics, stories and syllabus notes'), search), level, show);
    draw();
    if (F.open) requestAnimationFrame(() => $('row-' + F.open)?.scrollIntoView({ block: 'start' }));
  }).catch(() => { count.textContent = 'The topic list did not load. Check the connection and reload the page.'; });
}

function topicPanel(t, redraw) {
  const list = h('div', { class: 'qlist' }, h('p', { class: 'small' }, 'Loading the questions …'));
  const box = h('div', { class: 'panel' },
    h('p', { class: 'story' }, t.story),
    t.syl?.length ? h('p', { class: 'small syl' }, h('b', {}, 'MOE syllabus: '), t.syl.map(s => h('span', { class: 'tag plain' + (s[3] ? ' maybe' : ''), title: s[3] ? 'The page covers part of this topic, or a simpler form of it' : 'The page practises this topic' }, `${s[0]} · ${s[1]} (${s[2]}${s[3] ? ', in part' : ''})`)))
      : h('p', { class: 'small' }, h('b', {}, 'MOE syllabus: '), 'this page is enrichment and is in none of the syllabuses.'),
    t.link && h('p', { class: 'small' }, h('b', {}, 'Syllabus note on the page: '), t.link),
    h('p', { class: 'small' }, h('a', { href: `../../mathsg/#/t/${t.id}`, target: '_blank', rel: 'noopener' }, 'Open the page on SG Maths Thinkers'), ' to see the drawings and try the questions.'), list);
  loadQuestions(t.lv).then(pages => {
    const qs = pages[t.id] || [], partOf = q => (q.think && S.targets.includes(PART_OF[q.think]) ? PART_OF[q.think] : null), got = coverage();
    const has = qs.filter(partOf), notYet = qs.filter(q => !partOf(q)), here = [...new Set(has.map(partOf))], missing = S.targets.filter(k => !here.includes(k) && !got[k]);
    const match = S.match?.id === t.id ? S.match : null;
    const card = q => {
      const inPlan = S.acts.some(a => a.key === actKey(t, q)), busy = S.pick && (S.pick.asked || S.pick.en) && actKey(S.pick.t, S.pick.q) !== actKey(t, q), hints = (match?.matches || []).filter(m => m.n === q.n);
      let armed = false;
      const go = h('button', { class: 'btn small', type: 'button', onclick: () => {
        if (busy && !armed) { armed = true; go.textContent = 'Tap again to leave the question you are working on'; return; }
        if (!S.pick || actKey(S.pick.t, S.pick.q) !== actKey(t, q)) { S.pick = newPick(t, q, hints[0]); note('me', 'pick', `You chose question ${q.n} of “${t.title}” (Primary ${t.lv}).`); }
        S.step = 'assess'; save(); render(true);
      } }, partOf(q) ? 'Assess it, then keep or strengthen it' : 'Assess it, then enable it');
      return h('div', { class: 'qrow' }, h('div', {}, questionCard(t, q, false),
        hints.map(m => h('p', { class: 'ai-view' }, h('b', {}, `Gemini suggests it for ${PARTS[m.part][1].toLowerCase()}: `), m.how, m.why && h('span', { class: 'small block' }, m.why)))), inPlan ? h('p', { class: 'in-plan' }, '✓ In your lesson plan') : go);
    };
    list.innerHTML = '';
    if (!qs.length) return list.append(h('p', { class: 'small' }, 'This page has no practice questions.'));
    list.append(
      h('div', { class: 'sorted yes' }, h('h4', {}, `Already builds a part you chose: ${has.length} of ${qs.length} questions`),
        h('p', { class: 'small' }, has.length ? ['By the labels on the site, these build ', partTags(here), '. Assess one to confirm it, then keep it as it is, or strengthen and adapt it with Gemini.'] : 'By the labels on the site, no question of this page builds a part you chose yet.'), has.map(card)),
      h('div', { class: 'sorted no' }, h('h4', {}, `Not yet, but on your topic: ${notYet.length} questions to enable`),
        h('p', { class: 'small' }, missing.length ? ['Nothing on this page or in your plan builds ', partTags(missing), ' yet. Because this is the topic you are teaching, these questions are the place to add them, with Gemini as your partner.'] : 'Every part you chose is built by a question here or in your plan. You can still enable one of these questions.'),
        missing.length && notYet.length ? lane('ai', 'Which question suits which missing part?', match
          ? h('p', {}, `Gemini matched ${match.matches.length} of the missing parts to questions, shown on the questions below. `, match.no_match.length ? ['It found no natural match for: ', match.no_match.map(m => `${PARTS[m.part][1].toLowerCase()} (${m.why})`).join('; '), ' '] : null,
            h('button', { class: 'linkish', type: 'button', onclick: () => { S.match = null; save(); redraw(); } }, 'Ask again'))
          : h('details', { class: 'peek' }, h('summary', {}, 'Ask Gemini to match them (optional)'), aiBox({ prompt: matchPrompt(SG, t, qs, S.targets, missing), read: o => READ.match(o, qs, missing),
            done: data => { S.match = { id: t.id, ...data }; note('ai', 'pick', `Gemini matched the missing parts to the questions of “${t.title}”.`); save(); redraw(); } }))) : null,
        notYet.map(card)));
  }).catch(() => { list.innerHTML = ''; list.append(h('p', { class: 'say no' }, 'The questions did not load. Check the connection and open the topic again.')); });
  return box;
}

/* ---------- step 2: assess the question against the nine parts ---------- */
function nineGrid(p, redraw) {
  const ai = p.ai?.parts, site = p.q.think && PART_OF[p.q.think];
  return h('div', { class: 'nine' }, Object.entries(GROUPS).map(([g, group]) => h('div', { class: 'nine-col ' + g }, h('h4', {}, group[0]),
    Object.entries(PARTS).filter(([, v]) => v[0] === g).map(([k, v]) => {
      const differs = ai && p.mine[k] && ai[k].verdict !== p.mine[k];
      return h('div', { class: 'part' + (differs ? ' differs' : '') }, h('b', {}, v[1]), h('p', { class: 'small' }, v[2]),
        site === k && h('p', { class: 'small' }, `Site label: “${KINDS[p.q.think][2]}”`),
        ai && h('p', { class: 'ai-view' }, h('b', {}, `Gemini: ${VERDICT[ai[k].verdict]}. `), ai[k].evidence && h('q', {}, ai[k].evidence), ' ', ai[k].reason, differs && h('em', {}, ' You differ. Whose reason is better?')),
        h('div', { class: 'mine', role: 'group', 'aria-label': `My judgement: ${v[1]}` }, Object.entries(VERDICT).map(([val, text]) => h('button', { type: 'button', 'aria-pressed': String(p.mine[k] === val), onclick: () => { p.mine[k] = val; save(); redraw(); } }, text))));
    }))));
}

function stepAssess(stage) {
  const p = S.pick;
  const grid = h('div'), decide = h('div');
  const draw = () => {
    grid.innerHTML = ''; grid.append(nineGrid(p, draw));
    const left = Object.keys(PARTS).filter(k => !p.mine[k]), yes = Object.keys(PARTS).filter(k => p.mine[k] === 'y'), partly = Object.keys(PARTS).filter(k => p.mine[k] === 'p');
    decide.innerHTML = '';
    if (left.length) {
      decide.append(h('p', {}, `${9 - left.length} of 9 parts judged. Judge the rest to decide.`),
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => { left.forEach(k => { p.mine[k] = 'n'; }); save(); draw(); } }, `Set the other ${left.length} to No`));
      return;
    }
    const agree = p.ai && Object.keys(PARTS).filter(k => p.ai.parts[k].verdict === p.mine[k]).length;
    const record = () => { p.decided = yes.length ? 'yes' : 'no'; note('me', 'assess', `You judged question ${p.q.n} of “${p.t.title}”: ${yes.length ? `it builds ${names(yes)}` : 'it builds none of the nine parts as it is'}${partly.length ? `; partly ${names(partly)}` : ''}. ${p.ai ? `Gemini agreed on ${agree} of 9 parts.` : 'You decided without Gemini\'s opinion.'}`); };
    const toEnable = () => { record(); p.en = { targets: (p.hint ? [p.hint.part] : p.ai?.easiest_to_add.length ? p.ai.easiest_to_add.slice(0, 2) : [uncovered()[0] || partly[0] || 'communication']).filter(k => p.mine[k] !== 'y'), note: p.hint ? `Start from this suggestion: ${p.hint.how}` : '', ideas: product(), idea: null, task: product() }; S.step = 'enable'; save(); render(true); };
    decide.append(
      p.ai ? h('p', {}, `You and Gemini agree on ${agree} of 9 parts. Where you differ, your judgement stands.`) : h('p', { class: 'small' }, 'You have not read Gemini\'s opinion. You may still decide, and the record will say that you decided without it.'),
      yes.length
        ? h('div', { class: 'verdict-box yes' }, h('p', {}, h('b', {}, 'Your decision: this question is 21CC-enabled. '), 'A pupil has to use: ', partTags(yes)),
          h('div', { class: 'tool-row' }, h('button', { class: 'btn', type: 'button', onclick: () => { record(); addActivity(p, 'as-is', yes); } }, 'Add it to the lesson plan as it is'),
            h('button', { class: 'btn ghost', type: 'button', onclick: toEnable }, 'Strengthen it with Gemini first')))
        : h('div', { class: 'verdict-box no' }, h('p', {}, h('b', {}, 'Your decision: not yet 21CC-enabled. '), partly.length ? ['A pupil can answer without the part that it touches: ', partTags(partly)] : 'A pupil can answer it without any of the nine parts.'),
          h('div', { class: 'tool-row' }, h('button', { class: 'btn', type: 'button', onclick: toEnable }, 'Enable it with Gemini'),
            h('button', { class: 'btn ghost', type: 'button', onclick: () => { S.step = 'pick'; save(); render(true); } }, 'Choose another question'))));
  };
  stage.append(
    questionCard(p.t, p.q, true),
    lane('me', '1 · Your judgement first', h('p', {}, 'For each part, ask: does the pupil ', h('b', {}, 'have to'), ' use it to answer? “Partly” means it is there, but a pupil can answer without it. A festival, a place or a name in the background does not count.'), grid),
    lane('ai', '2 · Gemini\'s second opinion', p.ai
      ? h('p', {}, `Gemini's verdicts are now beside yours in the grid above. ${p.ai.cannot_tell ? `It could not tell: ${p.ai.cannot_tell}` : ''}`, p.ai.easiest_to_add.length ? ['Easiest to add, in its view: ', partTags(p.ai.easiest_to_add)] : null)
      : aiBox({ prompt: assessPrompt(SG, p.t, p.q), read: READ.assess, done: data => { p.before = { ...p.mine }; p.ai = data; p.asked = true; note('ai', 'assess', `Gemini gave its opinion on question ${p.q.n} of “${p.t.title}”.`); save(); render(); } })),
    lane('me', '3 · Decide', decide));
  draw();
}

function addActivity(p, how, parts, task) {
  S.acts.push({ key: actKey(p.t, p.q), id: p.t.id, title: p.t.title, unit: p.t.unit, lv: p.t.lv, year: SG.year, q: p.q, how, parts, ...(task && { task }), by: S.who, at: now(), asked: !!p.ai });
  note('me', how === 'enabled' ? 'enable' : 'assess', how === 'enabled' ? `You approved the task “${task.title}” and added it to the lesson plan.` : `You added question ${p.q.n} of “${p.t.title}” to the lesson plan as it is.`);
  if (S.lesson?.status === 'approved') { S.lesson.status = null; if (S.cascade) { S.cascade.status = null; S.cascade.stale = true; } note('me', 'lesson', 'The lesson plan was reopened, because an activity was added after it was approved.'); }
  S.pick = null; S.step = 'lesson'; save(); render(true);
}

/* ---------- step 3: make the question 21CC-enabled ---------- */
function stepEnable(stage) {
  const p = S.pick, en = p.en;
  const ctx = () => ({ final: p.mine, targets: en.targets, note: en.note, idea: en.idea });
  stage.append(questionCard(p.t, p.q, true));

  // 1 · the target
  const chips = h('div', { class: 'snap', role: 'group', 'aria-label': 'Parts to add' }), missing = uncovered();
  const drawChips = () => { chips.innerHTML = ''; chips.append(...Object.entries(PARTS).map(([k, v]) => h('button', { type: 'button', 'aria-pressed': String(en.targets.includes(k)), disabled: p.mine[k] === 'y', title: p.mine[k] === 'y' ? 'You judged that the question already builds this' : v[2], onclick: () => {
    en.targets = en.targets.includes(k) ? en.targets.filter(x => x !== k) : [...en.targets, k].slice(-2); save(); drawChips();
  } }, v[1], p.ai?.easiest_to_add.includes(k) || p.hint?.part === k ? ' · Gemini suggests' : '', missing.includes(k) ? ' · your lesson lacks it' : ''))); };
  drawChips();
  const locked = en.ideas.drafts.length > 0;
  const about = h('textarea', { rows: 2, id: 'about', placeholder: 'For example: they like to argue, many read below level, we have just done bar models. No names.', oninput: e => { en.note = e.target.value; clearTimeout(saveSoon); saveSoon = setTimeout(save, 400); } }, en.note);
  stage.append(lane('me', '1 · Set the target', h('p', {}, 'Which part should pupils have to use? Choose one or two. Parts that the question already builds are greyed out.', missing.length ? ` Of the parts you chose for the lesson, ${missing.length} ${missing.length > 1 ? 'are' : 'is'} not built by anything in your plan yet.` : ''), chips,
    h('div', { class: 'field' }, h('label', { for: 'about' }, 'About your class, or an idea of your own (optional)'), about),
    locked && h('p', { class: 'small' }, 'A change here goes into the next prompt that you copy.')));

  // 2 and 3 · brainstorm, then choose
  const ideasBrief = () => ideasPrompt(SG, p.t, p.q, ctx());
  if (!en.ideas.drafts.length || en.ideas.pending) {
    const live = h('div');
    const draw = () => { live.innerHTML = ''; live.append(!en.targets.length ? h('p', { class: 'say tip' }, 'Choose at least one part in step 1 first.') : aiBox({ prompt: en.ideas.pending ? revisePrompt(ideasBrief(), cur(en.ideas).data, en.ideas.pending.feedback) : ideasBrief(), draftNo: en.ideas.drafts.length + 1, read: READ.ideas,
      done: (data, changes) => { en.ideas.drafts.push({ data, at: now(), changes }); en.ideas.pending = null; note('ai', 'enable', `Gemini brainstormed ${data.ideas.length} ideas (set ${en.ideas.drafts.length}).`); save(); render(); } })); };
    chips.addEventListener('click', draw); about.addEventListener('input', draw); draw();
    return stage.append(lane('ai', '2 · Brainstorm with Gemini', h('p', {}, `Gemini suggests three ways to make pupils use the target. It does not write the task yet.`), live));
  }
  const ideas = cur(en.ideas).data.ideas;
  stage.append(lane('ai', '2 · Gemini\'s ideas', draftHead(en.ideas, 'the ideas'), changesNote(en.ideas),
    h('div', { class: 'ideas' }, ideas.map((idea, i) => h('div', { class: 'idea-card' + (en.idea && en.idea.n === i ? ' chosen' : '') },
      h('h4', {}, `${i + 1} · ${idea.title}`), partTags(idea.parts),
      h('p', {}, h('b', {}, 'Change: '), idea.change), h('p', {}, h('b', {}, 'Pupils: '), idea.pupils_do), h('p', {}, h('b', {}, 'Why the part is needed: '), idea.needed_because),
      idea.watch_out && h('p', { class: 'small' }, h('b', {}, 'Watch out: '), idea.watch_out),
      !en.idea && h('button', { class: 'btn small', type: 'button', onclick: () => choose({ ...idea, n: i }) }, 'Choose this idea'))))));
  const choose = idea => { en.idea = idea; en.task = product(); if (idea.parts?.length) en.targets = idea.parts.slice(0, 3); note('me', 'enable', idea.n === 'own' ? `You chose your own idea: “${idea.change}”` : `You chose idea ${idea.n + 1}, “${idea.title}”.`); save(); render(); };
  if (!en.idea) {
    const fb = h('textarea', { rows: 2, id: 'ideas-fb', placeholder: 'For example: too long for one period. Give ideas that pupils can do in pairs in ten minutes.' });
    const own = h('textarea', { rows: 2, id: 'own', placeholder: 'For example: pupils plan the queue for our canteen stall and explain the rule to Primary 2.' });
    const out = h('p', { class: 'say', hidden: true, role: 'alert' });
    return stage.append(lane('me', '3 · Choose an idea', h('p', {}, 'Choose one of Gemini\'s ideas above. If none is good enough, ask for others or use your own. An idea is good only if a pupil cannot answer without the part.'),
      h('div', { class: 'grid g2' },
        h('div', { class: 'field' }, h('label', { for: 'ideas-fb' }, 'Ask for other ideas: say what was wrong with these'), fb,
          h('button', { class: 'btn small ghost', type: 'button', onclick: () => { if (!fb.value.trim()) return tell(out, 'tip', 'Say what was wrong with the ideas first.'); en.ideas.pending = { feedback: fb.value.trim() }; note('me', 'enable', `You asked for other ideas: “${fb.value.trim()}”`); save(); render(); } }, 'Ask Gemini for other ideas')),
        h('div', { class: 'field' }, h('label', { for: 'own' }, 'Or use your own idea'), own,
          h('button', { class: 'btn small ghost', type: 'button', onclick: () => { if (!own.value.trim()) return tell(out, 'tip', 'Write your idea first.'); choose({ n: 'own', title: '', change: own.value.trim(), pupils_do: '', parts: en.targets }); } }, 'Use my idea'))), out));
  }
  stage.append(lane('me', '3 · Your choice', h('p', {}, en.idea.n === 'own' ? h('b', {}, 'Your own idea: ') : h('b', {}, `Idea ${en.idea.n + 1}, “${en.idea.title}”: `), en.idea.change, ' It should make pupils use: ', partTags(en.targets)),
    !en.task.drafts.length && h('button', { class: 'btn small ghost', type: 'button', onclick: () => { en.idea = null; save(); render(); } }, 'Choose a different idea')));

  // 4 and 5 · Gemini writes the task, the teacher judges it
  const taskBrief = () => taskPrompt(SG, p.t, p.q, ctx());
  if (!en.task.drafts.length || en.task.pending) {
    return stage.append(lane('ai', '4 · Gemini writes the task', en.task.pending && h('p', {}, h('b', {}, 'Your feedback: '), en.task.pending.feedback),
      aiBox({ prompt: en.task.pending ? revisePrompt(taskBrief(), cur(en.task).data, en.task.pending.feedback) : taskBrief(), draftNo: en.task.drafts.length + 1, read: READ.task,
        done: (data, changes) => { en.task.drafts.push({ data, at: now(), changes }); en.task.pending = null; note('ai', 'enable', `Gemini wrote draft ${en.task.drafts.length} of the task “${data.task.title}”.`); save(); render(); } })));
  }
  const d = cur(en.task), t = d.data.task;
  const sheet = lane('ai', '4 · Gemini\'s draft of the task', draftHead(en.task, 'the task'), changesNote(en.task),
    h('p', { class: 'small' }, 'You can type in any part of the draft to change it.'),
    h('div', { class: 'sheet task' }, ed(t, 'title', d, 'h4'), partTags(t.parts),
      h('h5', {}, 'For pupils'), ed(t, 'for_pupils', d, 'p'), h('h5', {}, 'Answer'), ed(t, 'answer', d, 'p'),
      h('h5', {}, 'Working'), edList(t.working, d, 'ol'), h('h5', {}, 'Checked a second way'), ed(t, 'second_check', d, 'p'),
      t.good_answer_has.length ? h('h5', {}, 'A good answer has') : null, t.good_answer_has.length ? edList(t.good_answer_has, d) : null,
      h('h5', {}, 'Why the part is needed'), ed(t, 'needed_because', d, 'p'), h('h5', {}, 'Listen for'), ed(t, 'listen_for', d, 'p'), h('h5', {}, 'Follow-up question'), ed(t, 'follow_up', d, 'p'),
      t.unsure && h('p', { class: 'unsure' }, h('b', {}, 'Gemini is not sure about: '), t.unsure)));
  stage.append(sheet);
  const judge = judgeBox({ approveText: 'Approve it and add it to the lesson plan',
      blockers: () => [!t.for_pupils.trim() && 'The task for pupils is empty.', !t.answer.trim() && 'The answer is empty.'].filter(Boolean),
      checks: ['I worked out the answer myself, and it matches.', `A pupil cannot answer it without ${names(t.parts.length ? t.parts : en.targets)}.`, `The words, the numbers and the method suit Primary ${p.t.lv}.`, 'The local details are true, and nothing in it names or describes a real pupil.'],
      onApprove: () => { if (d.edited) note('me', 'enable', 'You edited Gemini\'s draft of the task before approving it.'); addActivity(p, 'enabled', t.parts.length ? t.parts : en.targets, t); },
      onBack: fb => { en.task.pending = { feedback: fb }; note('me', 'enable', `You sent draft ${en.task.drafts.length} of the task back: “${fb}”`); save(); render(); },
      onReject: why => { note('me', 'enable', `You rejected the task “${t.title}”: “${why}”`); en.idea = null; en.task = product(); save(); render(); }, rejectText: 'Reject it and choose another idea' });
  sheet.addEventListener('input', judge.edited);
  stage.append(lane('me', '5 · Judge the draft', judge));
}

/* ---------- checks that the page runs on a plan ---------- */
const VAGUE = /\b(understand|know|learn|appreciate|be aware|become aware|familiar)\b/i;
/** [ok, hard, text]: a hard check that fails stops the approval. `units` are the activities of a lesson or the sessions of a cascade plan. */
function planChecks(plan, units, word, extra) {
  const out = [], los = plan.outcomes.map(o => o.id);
  const untaught = los.filter(id => !units.some(u => u.outcomes.includes(id))), untested = los.filter(id => !plan.assessments.some(a => ids(a.outcome).includes(id)));
  const vague = plan.outcomes.filter(o => !/^pupils can\b/i.test(o.text) || VAGUE.test(o.text)).map(o => o.id), blind = plan.assessments.filter(a => !a.attained_if.trim() || !a.task.trim()).map(a => a.id);
  const all = [...los, ...units.map(u => u.id), ...plan.assessments.map(a => a.id)], twice = [...new Set(all.filter((id, i) => all.indexOf(id) !== i))];
  const badTime = units.flatMap(u => (u.steps ? u.steps.map(y => y.minutes) : [u.minutes]).some(m => !(m > 0)) ? [u.id] : []), empty = plan.outcomes.filter(o => !o.text.trim()).map(o => o.id);
  const strays = [...new Set([...units.flatMap(u => u.outcomes), ...plan.assessments.flatMap(a => ids(a.outcome))])].filter(id => !los.includes(id));
  out.push([!untaught.length, true, untaught.length ? `No ${word} works towards ${untaught.join(', ')}.` : `Every learning outcome has at least one ${word}.`]);
  out.push([!untested.length, true, untested.length ? `No assessment confirms ${untested.join(', ')}.` : 'Every learning outcome has at least one assessment.']);
  out.push([!blind.length, true, blind.length ? `${blind.join(', ')} does not say what pupils do or what shows that the outcome is attained.` : 'Every assessment says what pupils do and what shows that the outcome is attained.']);
  out.push([!vague.length, false, vague.length ? `${vague.join(', ')} may not be something you can see or hear. An outcome should start with “Pupils can” and avoid words such as understand, know and appreciate.` : 'Every outcome starts with “Pupils can” and names something that can be seen or heard.']);
  out.push([!twice.length, true, twice.length ? `${twice.join(', ')} is used for more than one thing. Every outcome, ${word} and assessment needs its own number.` : `Every outcome, ${word} and assessment has its own number.`]);
  out.push([!badTime.length, true, badTime.length ? `${badTime.join(', ')} has a time that is not a number of minutes above 0.` : 'Every time is a number of minutes above 0.']);
  if (empty.length) out.push([false, true, `${empty.join(', ')} has no words.`]);
  if (strays.length) out.push([false, true, `${strays.join(', ')} is named in the plan but is not in the list of outcomes.`]);
  return [...out, ...extra];
}
const lessonChecks = (L, s, acts) => {
  const core = L.activities.filter(a => !a.optional), extra = L.activities.filter(a => a.optional), nd = s.nd?.on && s.nd.twin && !s.nd.twin.none && s.nd.twin, place = nd && (s.nd.pos === 'first' ? L.activities[0] : L.activities.at(-1));
  const total = core.reduce((n, a) => n + a.minutes, 0), unused = acts.map((_, i) => 'Q' + (i + 1)).filter(q => !core.some(a => a.uses.split(/[^A-Z0-9]+/).includes(q)));
  const nextLO = L.outcomes.filter(o => (o.parts.includes('global') || o.parts.includes('crosscultural')) && extra.some(a => a.outcomes.includes(o.id)) && L.assessments.some(a => ids(a.outcome).includes(o.id)));
  const parts = [...new Set(acts.flatMap(a => a.parts))], missing = parts.filter(k => !L.outcomes.some(o => o.parts.includes(k))), ai = L.activities.filter(a => a.ai_use).map(a => a.id);
  return planChecks(L, L.activities, 'activity', [
    [total === s.min, false, total === s.min ? `The activities add up to ${s.min} minutes${extra.length ? ', without the optional one' : ''}.` : `The activities add up to ${total} minutes${extra.length ? ' without the optional one' : ''}, and your lesson has ${s.min}.`],
    ...(nd ? [[extra.length === 1 && place.optional, false, extra.length === 1 && place.optional ? `The optional activity about ${nd.country} is there, and it comes ${s.nd.pos}.` : `The plan should have one optional activity about ${nd.country}, placed ${s.nd.pos}.`],
      [nextLO.length > 0, false, nextLO.length ? 'The optional activity has its own outcome for global or cross-cultural literacy, with an assessment.' : 'The optional activity does not work towards an outcome for global or cross-cultural literacy that is also assessed.']] : []),
    [!unused.length, true, unused.length ? `The lesson does not use ${unused.join(', ')}, which you approved. An optional activity does not count, because the lesson must work without it.` : 'Every approved activity is used in the lesson itself.'],
    [!missing.length, false, missing.length ? `No outcome is tagged with ${names(missing)}, which the approved activities build.` : 'Every part that the approved activities build has an outcome.'],
    ...(s.aiGoal ? [[L.outcomes.some(o => o.kind === 'ai'), false, L.outcomes.some(o => o.kind === 'ai') ? 'There is a learning outcome about AI, as you asked.' : 'You asked for a learning outcome about AI, and there is none.']] : []),
    ...(s.ai === 'none' ? [[!ai.length, false, ai.length ? `${ai.join(', ')} uses an AI tool, but you chose a lesson without AI.` : 'No activity uses an AI tool, as you chose.']] : []),
  ]);
};
const cascadeChecks = (C, s) => {
  const off = C.sessions.filter(x => x.steps.reduce((n, y) => n + y.minutes, 0) !== x.minutes || x.minutes !== s.min).map(x => x.id), noLead = C.sessions.filter(x => !x.led_by.trim()).map(x => x.id), ai = C.sessions.filter(x => x.ai_use).map(x => x.id);
  const some = list => list.some(x => x.trim()), keeper = C.assessments.filter(a => !(a.collected_by || '').trim()).map(a => a.id), weeks = C.rollout.some(r => r.what.trim() && r.who.trim());
  return planChecks(C, C.sessions, 'session', [
    [!off.length, false, off.length ? `The steps of ${off.join(', ')} do not add up to a session of ${s.min} minutes.` : `The steps of every session add up to ${s.min} minutes.`],
    [!noLead.length, true, noLead.length ? `${noLead.join(', ')} does not say who leads it.` : 'Every session says who leads it.'],
    [some(C.leader_brief.steps) && some(C.leader_brief.ready_when), true, some(C.leader_brief.steps) && some(C.leader_brief.ready_when) ? 'The leaders\' briefing says what happens and when a leader is ready.' : 'The leaders\' briefing is missing, or does not say when a leader is ready.'],
    [some(C.safeguards), true, some(C.safeguards) ? 'The plan has safeguards.' : 'The plan has no safeguards: what leaders must not do, and when they call a teacher.'],
    ...(some(C.safeguards) ? [[C.safeguards.some(x => /teacher|adult/i.test(x)), false, C.safeguards.some(x => /teacher|adult/i.test(x)) ? 'The safeguards mention a teacher. Check that they say when to call one.' : 'No safeguard says when a leader calls a teacher.']] : []),
    [weeks, true, weeks ? 'The rollout says what happens and who does it.' : 'The rollout is missing, or does not say who does what.'],
    [!keeper.length, true, keeper.length ? `${keeper.join(', ')} does not say who keeps the evidence.` : 'Every assessment says who keeps the evidence.'],
    [C.adaptations.length > 0, false, C.adaptations.length ? `Gemini lists ${C.adaptations.length} changes that it made for these pupils.` : 'Gemini lists no change from the approved lesson. Is the plan tailored at all?'],
    ...(s.ai === 'none' ? [[!ai.length, false, ai.length ? `${ai.join(', ')} uses an AI tool, but you chose sessions without AI.` : 'No session uses an AI tool, as you chose.']] : []),
  ]);
};
const checksView = (checks, plan, units, word, short) => h('div', { class: 'checks' },
  short && checks.every(c => c[0]) ? h('p', { class: 'ok' }, h('b', {}, `✓ All ${checks.length} checks of the structure pass. `), 'Every learning outcome has an activity and an assessment. Whether they fit each other is for the teacher to judge:') : h('ul', {}, checks.map(([ok, hard, text]) => h('li', { class: ok ? 'ok' : hard ? 'bad' : 'warn' }, h('b', {}, ok ? '✓ ' : hard ? '✗ ' : '! '), text, !ok && hard ? ' This must be put right before you can approve.' : ''))),
  !short && checks.every(c => c[0]) && h('p', {}, h('b', {}, 'The structure is complete. '), 'Now compare what pupils do in each assessment with its “Attained if”. The page cannot tell whether the two fit.'),
  table(['Learning outcome', word[0].toUpperCase() + word.slice(1), 'Assessment'], plan.outcomes.map(o => {
    const u = units.filter(x => x.outcomes.includes(o.id)).map(x => x.id), a = plan.assessments.filter(x => ids(x.outcome).includes(o.id)).map(x => x.id);
    return h('tr', {}, h('th', {}, o.id), h('td', { class: u.length ? '' : 'gap' }, u.join(', ') || '✗ none'), h('td', { class: a.length ? '' : 'gap' }, a.join(', ') || '✗ none'));
  })));

/* ---------- how a lesson plan and a cascade plan look ---------- */
const KIND = { maths: 'Maths', '21cc': '21CC', ai: 'About AI' };
const outcomesView = (plan, d) => h('ol', { class: 'outs' }, plan.outcomes.map(o => h('li', {}, h('span', { class: 'id' }, o.id), ed(o, 'text', d), ' ', h('span', { class: 'tag plain' }, KIND[o.kind]), ' ', partTags(o.parts))));
const assessView = (plan, d) => table(['', 'Confirms', 'When', 'Pupils show it by', 'Attained if', ...(plan.assessments.some(a => 'collected_by' in a) ? ['Evidence kept by'] : []), 'If not yet'],
  plan.assessments.map(a => h('tr', {}, h('th', {}, a.id), h('td', {}, a.outcome), ...cells(a, ['when', 'task', 'attained_if', ...('collected_by' in a ? ['collected_by'] : []), 'if_not'], d))));
const source = (a, acts) => { const i = +(a.uses.match(/^Q(\d+)/) || [])[1] - 1, act = acts[i]; return a.optional ? 'optional, on top of the lesson' : act ? `${a.uses}: ${act.how === 'enabled' ? `“${act.task.title}”` : `question ${act.q.n} of “${act.title}”`}` : ''; };

function lessonView(L, d, acts) {
  return h('div', { class: 'sheet plan' }, ed(L, 'title', d, 'h3'),
    h('h4', {}, 'Learning outcomes'), outcomesView(L, d),
    h('h4', {}, 'Learning activities'), table(['', 'Min', 'Activity', 'You do', 'Pupils do', 'Towards', 'AI'], L.activities.map(a => h('tr', {}, h('th', {}, a.id), ed(a, 'minutes', d, 'td'),
      h('td', {}, ed(a, 'title', d, 'b'), a.optional && h('span', { class: 'tag plain' }, 'Optional'), h('span', { class: 'small block' }, [a.grouping, source(a, acts)].filter(Boolean).join(' · '))), ...cells(a, ['teacher_does', 'pupils_do'], d), h('td', {}, a.outcomes.join(', ')), h('td', {}, a.ai_use || 'None')))),
    h('h4', {}, 'Assessments'), assessView(L, d),
    h('h4', {}, 'Prepare'), edList(L.materials, d),
    h('p', {}, h('b', {}, 'Support: '), ed(L, 'support', d)), h('p', {}, h('b', {}, 'Stretch: '), ed(L, 'stretch', d)),
    L.unsure && h('p', { class: 'unsure' }, h('b', {}, 'Gemini is not sure about: '), L.unsure));
}
function cascadeView(C, d) {
  return h('div', { class: 'sheet plan' }, ed(C, 'title', d, 'h3'), ed(C, 'for_whom', d, 'p'),
    h('h4', {}, 'What changed from the approved lesson'), table(['Change', 'Why it suits these pupils and leaders'], C.adaptations.map(a => h('tr', {}, ...cells(a, ['change', 'why'], d)))),
    h('h4', {}, 'Learning outcomes'), outcomesView(C, d),
    h('h4', {}, `Briefing for the leaders${C.leader_brief.minutes ? ` (${C.leader_brief.minutes} minutes)` : ''}`), edList(C.leader_brief.steps, d, 'ol'), h('p', {}, h('b', {}, 'A leader is ready when:')), edList(C.leader_brief.ready_when, d),
    h('h4', {}, 'Sessions'), C.sessions.map(x => h('div', { class: 'session' },
      h('h5', {}, `${x.id} · `, ed(x, 'title', d), ` · ${x.minutes} minutes`), h('p', { class: 'small' }, h('b', {}, 'Led by: '), ed(x, 'led_by', d), ` · Towards ${x.outcomes.join(', ')} · AI: ${x.ai_use || 'none'}`),
      table(['Min', 'The leader does', 'Pupils do'], x.steps.map(y => h('tr', {}, ...cells(y, ['minutes', 'leader_does', 'pupils_do'], d)))))),
    h('h4', {}, 'Assessments'), assessView(C, d),
    h('h4', {}, 'Rollout'), table(['When', 'What happens', 'Who'], C.rollout.map(r => h('tr', {}, ...cells(r, ['when', 'what', 'who'], d)))),
    h('h4', {}, 'Safeguards'), edList(C.safeguards, d),
    C.unsure && h('p', { class: 'unsure' }, h('b', {}, 'Gemini is not sure about: '), C.unsure));
}

/* ---------- steps 4 and 5: the lesson plan and the cascade plan share one shape ---------- */
const field = (label, el) => h('div', { class: 'field' }, h('label', { for: el.id }, label), el);
function input(obj, key, attrs, after) {
  const el = attrs.options ? h('select', { id: 'f-' + key }, attrs.options.map(([v, text]) => h('option', { value: v }, text))) : attrs.rows ? h('textarea', { id: 'f-' + key, rows: attrs.rows, placeholder: attrs.placeholder }, obj[key]) : h('input', { id: 'f-' + key, type: attrs.type || 'text', value: obj[key], placeholder: attrs.placeholder, min: attrs.min, max: attrs.max });
  if (attrs.options) el.value = String(obj[key]);
  el.addEventListener('input', () => { obj[key] = attrs.type === 'number' || attrs.number ? num(el.value) : el.value; clearTimeout(saveSoon); saveSoon = setTimeout(save, 400); after?.(); });
  return el;
}
const AI_CHOICE = [['none', 'No AI tool in front of pupils'], ['screen', 'I show an AI tool on the class screen, and only I type']];
const aiRule = lv => h('p', { class: 'small' }, lv <= 3 ? 'Primary 1 to 3: MOE does not give these pupils work that needs them to use AI, so the default is no AI tool. ' : 'Primary 4 to 6: MOE allows AI tools made for education, with a teacher supervising. Here you type, and pupils judge. ',
  h('a', { href: 'https://www.moe.gov.sg/news/parliamentary-replies/20260506-ai-usage-in-schools', target: '_blank', rel: 'noopener' }, 'MOE\'s reply in Parliament, 6 May 2026'), '. Your school\'s rules come first.');

/** When the level changes, the rule shown changes with it, and Primary 1 to 3 goes back to no AI tool. The teacher can still choose otherwise. */
function fixAi(s, rule, lv, step) {
  rule.replaceChildren(aiRule(lv));
  if (lv > 3 || s.ai === 'none') return;
  s.ai = 'none'; $('f-ai').value = 'none'; note('me', step, `The ${step} plan now reaches Primary ${lv}, so the page set it to no AI tool.`); save();
  rule.append(h('p', { class: 'say tip' }, 'The use of AI was set to “No AI tool”, because the plan now reaches Primary 1 to 3.'));
}

function planStep(stage, o) {
  const P = o.plan, live = h('div');
  if (P.status === 'approved') {
    return stage.append(h('div', { class: 'verdict-box yes' }, h('p', {}, h('b', {}, `Approved by ${P.by}, ${day(P.at)}. `), o.approvedNote),
      h('div', { class: 'tool-row' }, h('button', { class: 'btn', type: 'button', onclick: () => { S.step = o.next; save(); render(true); } }, o.nextText), reopenButton(o))), o.view(null));
  }
  stage.append(o.intro, lane('me', `1 · ${o.setupTitle}`, o.setup(() => drawLive())));
  const drawLive = () => {
    live.innerHTML = '';
    const stop = o.ready?.();
    if (stop) return live.append(lane('ai', `2 · Gemini drafts the ${o.what}`, h('p', {}, stop)));
    if (!P.drafts.length || P.pending) {
      return live.append(lane('ai', `2 · Gemini drafts the ${o.what}`, P.pending && h('p', {}, h('b', {}, 'Your feedback: '), P.pending.feedback),
        aiBox({ prompt: P.pending ? revisePrompt(o.brief(), { [o.key]: cur(P).data }, P.pending.feedback) : o.brief(), draftNo: P.drafts.length + 1, read: READ[o.key],
          done: (data, changes) => { P.drafts.push({ data: data[o.key], at: now(), changes }); P.pending = null; o.onDraft?.(); note('ai', o.step, `Gemini wrote draft ${P.drafts.length} of the ${o.what}.`); save(); render(); } })));
    }
    const d = cur(P), old = o.stale?.() || '', panel = h('div'), view = h('div', {}, o.view(d)), checks = () => o.checks(d.data), failed = () => checks().filter(c => !c[0]);
    const judge = judgeBox({ approveText: `Approve the ${o.what}`, checks: o.humanChecks, blockers: () => [old, ...failed().filter(c => c[1]).map(c => c[2])].filter(Boolean),
      hint: 'Say what to change, point by point. Gemini is asked to act on every point and to change nothing else.',
      onApprove: () => { if (d.edited) note('me', o.step, `You edited draft ${P.drafts.length} of the ${o.what} before approving it.`); P.status = 'approved'; o.onApprove?.(); P.by = S.who; P.at = now(); note('me', o.step, `You approved the ${o.what} “${d.data.title}” (draft ${P.drafts.length}).`); save(); render(true); },
      onBack: fb => { P.pending = { feedback: fb }; note('me', o.step, `You sent draft ${P.drafts.length} of the ${o.what} back: “${fb}”`); save(); render(); },
      onReject: why => { note('me', o.step, `You rejected the ${o.what} after ${P.drafts.length} draft${P.drafts.length > 1 ? 's' : ''}: “${why}”`); P.drafts = []; P.pending = null; save(); render(true); }, rejectText: 'Reject it and start again' });
    // The checks follow the draft while the teacher types, without redrawing the draft itself.
    const drawPanel = () => { panel.innerHTML = ''; add(panel, checksView(checks(), d.data, o.units(d.data), o.unitWord), failed().length ? h('button', { class: 'btn small ghost', type: 'button', onclick: () => { const fb = judge.querySelector('#fb'); fb.value = [fb.value.trim(), ...failed().map(c => c[2])].filter(Boolean).join('\n'); fb.focus(); } }, 'Put the failed checks into my feedback') : null); };
    drawPanel(); view.addEventListener('input', () => { drawPanel(); judge.edited(); });
    live.append(
      lane('ai', `2 · Gemini's draft of the ${o.what}`, draftHead(P, `the ${o.what}`), changesNote(P), old && h('p', { class: 'say tip' }, old, ' ', o.staleFix?.() && h('button', { class: 'btn small', type: 'button', onclick: () => { const fb = o.staleFix(); P.pending = { feedback: fb }; note('me', o.step, `You sent draft ${P.drafts.length} of the ${o.what} back: “${fb}”`); save(); render(); } }, 'Ask Gemini to change only that')),
        h('p', { class: 'small' }, 'You can type in the draft to change its words. To change its structure, send it back with feedback.'), view),
      lane('me', '3 · Checks that this page ran', h('p', {}, 'The page checks the structure of the draft. It cannot check the maths or the fit to your pupils, and those are yours to judge.'), panel),
      lane('me', '4 · Judge the draft', judge));
  };
  stage.append(live);
  drawLive();
}
function reopenButton(o) {
  let armed = false;
  const b = h('button', { class: 'btn ghost', type: 'button', onclick: () => {
    if (o.reopenWarn && !armed) { armed = true; b.textContent = o.reopenWarn; return; }
    o.plan.status = null; o.onReopen?.(); note('me', o.step, `You reopened the ${o.what}.`); save(); render(true);
  } }, 'Reopen it to change it');
  return b;
}

/* The optional "next door" activity: the same question as pupils in another ASEAN country meet it, from that country's own site. */
const SITES = {};
const loadSite = c => (SITES[c] ||= fetch(`data/${c}.json?v=3`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete SITES[c]; throw e; }));
async function twinOf(c, act) {
  const d = await loadSite(c), t = d.topics.find(x => x.id === act.id);
  if (!t) return { c, country: d.country, site: d.name, none: true };
  const pages = await fetch(`data/q/${c}-${t.lv}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const q = (pages[t.id] || []).find(x => x.id === act.q.id) || null;
  return { c, country: d.country, site: d.name, url: urlOf(c, t.id), title: t.title, story: t.story, q: q && { n: q.n, text: q.text, ...(q.art && { art: q.art }), ...(q.opts && { opts: q.opts }) }, same: !!q && q.text === act.q.text };
}
function nextDoor(s, redo) {
  const n = s.nd, act = S.acts[n.act] || S.acts[0], card = h('div', { class: 'twin-card' });
  const pick = (key, options) => { const el = h('select', { id: 'nd-' + key }, options.map(([v, text]) => h('option', { value: v }, text))); el.value = String(n[key]); el.addEventListener('change', () => { n[key] = key === 'act' ? +el.value : el.value; if (key !== 'pos') n.twin = null; save(); redo(); }); return el; };
  const show = () => {
    const t = n.twin; card.innerHTML = '';
    if (t.none) return card.append(h('p', { class: 'say tip' }, `${t.site} has no page on this topic. Choose another country.`));
    add(card, h('p', { class: 'small' }, h('b', {}, `${t.country}: `), h('a', { href: `../../math${t.c}/#/t/${act.id}`, target: '_blank', rel: 'noopener' }, `“${t.title}” on ${t.site}`)), h('p', {}, t.story),
      t.q && h('p', { class: 'q-text' }, h('b', {}, `Question ${t.q.n}: `), t.q.text), t.q?.opts && h('ol', { class: 'q-opts', type: 'A' }, t.q.opts.map(o => h('li', {}, o))),
      t.same && h('p', { class: 'say tip' }, `On ${t.site} this question is word for word the same as Singapore's, so there is little to compare. Try another country.`),
      h('p', { class: 'small' }, 'This question comes from that country\'s page on the Maths Thinkers sites. Gemini did not write it for this plan. Switch the country as often as you like.'));
  };
  const box = h('fieldset', { class: 'nextdoor' }, h('legend', {}, 'Optional: a “next door” activity'),
    h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: n.on, onchange: e => { n.on = e.target.checked; save(); redo(); } }), h('span', {}, 'Add one optional activity, first or last, on how pupils in another ASEAN country meet the same maths, for cultural appreciation')));
  if (!n.on) return box;
  box.append(h('div', { class: 'grid g3 tight' }, field('Country', pick('c', Object.entries(COUNTRIES).filter(([k]) => k !== 'sg'))), field('Place it', pick('pos', [['first', 'First, to open the lesson'], ['last', 'Last, to close the lesson']])),
    S.acts.length > 1 ? field('Compare with', pick('act', S.acts.map((a, i) => [i, `Q${i + 1} · ${a.how === 'enabled' ? a.task.title : `question ${a.q.n} of ${a.title}`}`]))) : null), card);
  if (n.twin && n.twin.c === n.c) show();
  else { card.append(h('p', { class: 'small' }, 'Loading the page from that country …')); twinOf(n.c, act).then(t => { n.twin = t; save(); redo(); }).catch(() => { card.innerHTML = ''; card.append(h('p', { class: 'say no' }, 'That country\'s page did not load. Check the connection and choose the country again.')); }); }
  return box;
}
const ndKey = n => (n.on && n.twin && !n.twin.none ? `${n.c}:${n.pos}:${n.act}` : '');

function stepLesson(stage) {
  const lv = S.acts[0].lv;
  S.lesson ||= { ...product(), status: null, setup: { lv, cls: '', min: 40, know: '', ai: lv <= 3 ? 'none' : 'screen', aiGoal: true, nd: { on: false, c: 'my', pos: 'last', act: 0, twin: null } } };
  const P = S.lesson, s = P.setup, key = S.acts.map(a => a.key + a.at).join();
  s.nd ||= { on: false, c: 'my', pos: 'last', act: 0, twin: null };
  if (s.nd.act >= S.acts.length) { s.nd.act = 0; s.nd.twin = null; }
  const rule = h('div', {}, aiRule(s.lv)), madeFor = () => `${s.lv} ${s.ai} ${s.aiGoal}`;
  const nd = () => (s.nd.on && s.nd.twin && !s.nd.twin.none ? s.nd.twin : null);
  const basket = () => h('ol', { class: 'basket' }, S.acts.map((a, i) => h('li', {},
    h('div', {}, h('b', {}, `Q${i + 1} · ${a.how === 'enabled' ? `“${a.task.title}”` : `Question ${a.q.n} of “${a.title}”`}`), h('span', { class: 'small block' }, a.how === 'enabled' ? `Enabled with Gemini from question ${a.q.n} of “${a.title}” (Primary ${a.lv}), approved by ${a.by}` : `Primary ${a.lv}, used as it is, judged by you${a.asked ? ' with Gemini\'s opinion' : ''}`), partTags(a.parts)),
    P.status !== 'approved' && h('button', { class: 'btn small ghost', type: 'button', 'aria-label': `Remove Q${i + 1}`, onclick: () => { note('me', 'lesson', `You removed Q${i + 1} from the lesson plan.`); S.acts.splice(i, 1); if (s.nd.act === i) { s.nd.act = 0; s.nd.twin = null; } else if (s.nd.act > i) s.nd.act--; if (!S.acts.length) { S.lesson = null; S.step = 'pick'; } save(); render(true); } }, 'Remove'))));
  planStep(stage, { plan: P, key: 'lesson', step: 'lesson', what: 'lesson plan', unitWord: 'activity', next: 'cascade', nextText: 'Go on to the cascade plan',
    approvedNote: 'This is the lesson for your own class. The cascade plan takes it to more pupils.', reopenWarn: S.cascade?.drafts.length ? 'Tap again: the cascade plan will need a new draft' : '', onReopen: () => { if (S.cascade) { S.cascade.status = null; S.cascade.stale = true; } },
    intro: h('div', {}, h('h3', {}, 'The activities you approved'), basket(), h('p', { class: 'small' }, h('b', {}, 'The nine parts in this lesson: '), uncovered().length ? `${uncovered().length} of the parts you chose are not built yet. Add a question for them, or go on with a lesson that aims at fewer.` : 'every part you chose is built.'), coverageView(),
      P.status !== 'approved' && h('button', { class: 'btn small ghost', type: 'button', onclick: () => { S.step = 'pick'; save(); render(true); } }, 'Add another question')),
    setupTitle: 'Describe your class', setup: redraw => h('div', {}, h('div', { class: 'grid g3 tight' },
      field('Level', input(s, 'lv', { number: true, options: [1, 2, 3, 4, 5, 6].map(n => [n, 'Primary ' + n]) }, () => { fixAi(s, rule, s.lv, 'lesson'); redraw(); })), field('Class (no pupils\' names)', input(s, 'cls', { placeholder: 'For example: 4 Kindness' }, redraw)), field('Minutes', input(s, 'min', { type: 'number', min: 15, max: 120 }, redraw))),
      field('What pupils already know, and what they find hard (optional)', input(s, 'know', { rows: 2, placeholder: 'For example: they can add durations, but many stop after the first step.' }, redraw)),
      field('AI in the lesson', input(s, 'ai', { options: AI_CHOICE }, redraw)), rule,
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.aiGoal, onchange: e => { s.aiGoal = e.target.checked; save(); redraw(); } }), h('span', {}, 'Include one learning outcome about AI, towards the AI Ready ASEAN outcomes')),
      nextDoor(s, () => render())),
    ready: () => (s.min < 15 ? 'Give the length of the lesson in minutes first.' : s.nd.on && !nd() ? 'Choose a country that has this page for the “next door” activity, or untick the activity.' : ''),
    brief: () => lessonPrompt(SG, S.acts, { ...s, nd: nd() ? s.nd : null }), onDraft: () => { P.actsKey = key; P.ndKey = ndKey(s.nd); P.madeFor = madeFor(); }, onApprove: () => { P.targets = [...S.targets]; },
    stale: () => (P.actsKey && P.actsKey !== key ? 'The approved activities changed after this draft was written. It needs a new draft.'
      : P.madeFor && P.madeFor !== madeFor() ? 'The level or the use of AI changed after this draft was written. It needs a new draft.'
      : (P.ndKey ?? '') !== ndKey(s.nd) ? `The “next door” activity ${ndKey(s.nd) ? `is now about ${s.nd.twin.country}, placed ${s.nd.pos}` : 'was taken out'}, and this draft was written before that.` : ''),
    staleFix: () => (P.actsKey && P.actsKey !== key ? 'The approved activities changed. Use exactly the activities listed in the brief above, with their numbers there, and rewrite whatever used the earlier ones.' : P.madeFor && P.madeFor !== madeFor() ? `The lesson is now for Primary ${s.lv}. Follow the level and the rule on AI in the brief above, and change whatever does not fit them.` : (P.ndKey ?? '') === ndKey(s.nd) ? '' : ndKey(s.nd) ? `Change the optional “next door” activity, with its outcome and its assessment. It is now about ${s.nd.twin.country}, as described in the brief above, and it is placed ${s.nd.pos}. If the draft has no such activity, add it.` : 'Take out the optional “next door” activity, with its outcome and its assessment.'),
    view: d => lessonView(cur(P).data, d, S.acts), units: L => L.activities, checks: L => lessonChecks(L, s, S.acts),
    humanChecks: ['Each outcome is something I can see or hear from my pupils in this lesson.', 'The activities fit my pupils and the time, and the approved tasks and their answers are unchanged.', 'Each assessment will tell me who has attained the outcome and who has not.', 'The use of AI follows MOE\'s rule for this level and my school\'s rules. No pupil\'s name, work or mark goes into an AI tool.',
      ...(nd() ? [`What the plan says about ${nd().country} comes from its page, or I have checked it with a source or a person from there.`] : [])] });
}

function stepCascade(stage) {
  const L = cur(S.lesson).data, lv = S.lesson.setup.lv;
  S.cascade ||= { ...product(), status: null, setup: { who: 'teachers', levels: [lv], size: '', profile: '', min: 30, where: 'maths periods', weeks: 4, ai: lv <= 3 ? 'none' : 'screen' } };
  const P = S.cascade, s = P.setup;
  s.taught ||= 'no'; s.saw ??= '';
  const low = () => Math.min(...(s.levels.length ? s.levels : [lv])), rule = h('div', {}, aiRule(low())), madeFor = () => `${s.levels.join()} ${s.ai} ${s.who}`;
  const L0 = S.lesson.setup.nd, twin = L0?.on && L0.twin?.q && L.activities.some(a => a.optional) ? L0.twin : null;
  planStep(stage, { plan: P, key: 'cascade', step: 'cascade', what: 'cascade plan', unitWord: 'session', next: 'pack', nextText: 'Go on to the final pack',
    approvedNote: 'The final pack puts both plans, the tasks with their answers, and the record of who did what into one pack.',
    intro: h('div', {}, h('p', { class: 'lead' }, 'The lesson plan was for your own class. The cascade plan is for teacher leaders and student leaders to take it to the rest of the pupils. Gemini adapts the approved lesson to the pupils and leaders you describe.'),
      h('details', { class: 'peek' }, h('summary', {}, `The approved lesson plan: “${L.title}”`), lessonView(L, null, S.acts))),
    setupTitle: 'Describe who leads and who it must reach', setup: redraw => h('div', {},
      field('Have you taught the lesson yet?', input(s, 'taught', { options: [['no', 'Not yet. This is a proposed rollout'], ['yes', 'Yes, to one class']] }, redraw)),
      field('What you saw when you taught it (optional, no names)', input(s, 'saw', { rows: 2, placeholder: 'For example: 25 of 38 exit tickets were right, many added only the copying times, and the pair work took 5 minutes longer.' }, redraw)),
      field('Who leads the sessions', input(s, 'who', { options: Object.entries(LEADERS).map(([k, v]) => [k, v]) }, redraw)),
      h('div', { class: 'field' }, h('span', {}, 'Levels it must reach'), h('div', { class: 'snap', role: 'group', 'aria-label': 'Levels it must reach' }, [1, 2, 3, 4, 5, 6].map(n => h('button', { type: 'button', 'aria-pressed': String(s.levels.includes(n)), onclick: e => {
        s.levels = s.levels.includes(n) ? s.levels.filter(x => x !== n) : [...s.levels, n].sort(); e.target.setAttribute('aria-pressed', String(s.levels.includes(n))); fixAi(s, rule, low(), 'cascade'); save(); redraw();
      } }, 'Primary ' + n)))),
      h('div', { class: 'grid g3 tight' }, field('How many classes or pupils', input(s, 'size', { placeholder: 'For example: 6 classes, about 230 pupils' }, redraw)), field('Minutes for each session', input(s, 'min', { type: 'number', min: 10, max: 120 }, redraw)), field('Finish within (weeks)', input(s, 'weeks', { type: 'number', min: 1, max: 40 }, redraw))),
      field('Where and when', input(s, 'where', { placeholder: 'For example: maths periods, assembly, a recess maths corner' }, redraw)),
      field('What these pupils are like (no names)', input(s, 'profile', { rows: 2, placeholder: 'For example: mixed readiness, a few read below level, some classes have had no lesson on queues.' }, redraw)),
      field('AI in the sessions', input(s, 'ai', { options: AI_CHOICE }, redraw)), rule, h('p', { class: 'small' }, 'Student leaders never operate an AI tool. The prompt tells Gemini so.')),
    ready: () => (!s.levels.length ? 'Choose at least one level that the plan must reach.' : s.min >= 10 ? '' : 'Give the length of a session in minutes first.'),
    brief: () => cascadePrompt(SG, L, s, S.acts, twin), onDraft: () => { P.stale = false; P.madeFor = madeFor(); },
    stale: () => (P.stale ? 'The lesson plan was reopened after this draft was written. It needs a new draft.' : P.madeFor && P.madeFor !== madeFor() ? 'The levels, the leaders or the use of AI changed after this draft was written. It needs a new draft.' : ''),
    staleFix: () => (P.stale ? 'The approved lesson plan changed. Follow the lesson plan and the approved tasks in the brief above, and change whatever no longer fits them.' : 'The levels, the leaders or the use of AI changed. Follow the brief above, and change whatever does not fit it.'),
    view: d => cascadeView(cur(P).data, d), units: C => C.sessions, checks: C => cascadeChecks(C, s),
    humanChecks: ['The plan fits the pupils that I described, and it is not a copy of my lesson.', 'A leader could run each session after the briefing, and I know who is ready to lead.', 'Each assessment is light enough for a leader to run, and someone keeps the evidence.', 'A teacher is in charge of every session. The safeguards and the use of AI follow MOE\'s and my school\'s rules.', 'My head of department or level head knows about the plan.'] });
}

/* ---------- step 6: the final pack ---------- */
const whoTable = (steps = STEPS) => table(['Step', 'Gemini (AI) did', 'The teacher does, and answers for'], steps.map(([k, name], i) => h('tr', {}, h('th', {}, `${i + 1} · ${name}`), h('td', {}, WHO[k][0]), h('td', {}, WHO[k][1]))));
function packText() {
  const L = cur(S.lesson).data, C = S.cascade?.status === 'approved' && cur(S.cascade).data, out = [], aims = S.lesson.targets || S.targets;
  const outs = p => p.outcomes.map(o => `${o.id}. ${o.text} [${KIND[o.kind]}${o.parts.length ? ': ' + names(o.parts) : ''}]`);
  const tests = p => p.assessments.map(a => `${a.id} confirms ${a.outcome} (${a.when}). Pupils: ${a.task} Attained if: ${a.attained_if}${a.collected_by ? ` Evidence kept by: ${a.collected_by}` : ''} If not yet: ${a.if_not}`);
  out.push(`LESSON PLAN: ${L.title}`, `Primary ${S.lesson.setup.lv}${S.lesson.setup.cls ? ', ' + S.lesson.setup.cls : ''} · ${S.lesson.setup.min} minutes · approved by ${S.lesson.by}, ${day(S.lesson.at)}`, '', 'Learning outcomes', ...outs(L), '', 'Learning activities',
    ...L.activities.map(a => `${a.id} (${a.minutes} min, ${a.grouping}${a.optional ? ', optional' : ''}) ${a.title}${!a.optional && source(a, S.acts) ? ` [${source(a, S.acts)}]` : ''}. You: ${a.teacher_does} Pupils: ${a.pupils_do} Towards ${a.outcomes.join(', ')}. AI: ${a.ai_use || 'none'}.`), '', 'Assessments', ...tests(L), '', 'Prepare', ...L.materials.map(m => '- ' + m), `Support: ${L.support}`, `Stretch: ${L.stretch}`, '',
    'TASKS FOR PUPILS', ...S.acts.flatMap((a, i) => { const t = taskOf(a); return [`Q${i + 1}. ${t.title}`, t.text, ...(t.art ? [`Drawing${t.from ? ' of the question it grew from' : ''}: ${t.art}`] : []), ...t.opts.map((x, n) => `${ABC[n]}. ${x}`), t.url, '']; }),
    'ANSWERS AND WORKING, FOR THE TEACHER', ...S.acts.flatMap((a, i) => { const t = taskOf(a); return [`Q${i + 1}. ${t.title}. Builds: ${names(a.parts)}.${a.how === 'enabled' ? ` Enabled with Gemini from question ${a.q.n} of “${a.title}”, approved by ${a.by}.` : ' Used as it is.'}`, ...t.key.map(([k, v]) => `${k}:${v.length > 1 ? '\n' + v.map(x => '- ' + x).join('\n') : ' ' + v[0]}`), ...(t.from ? [`The question it grew from: ${t.from.text}${t.from.opts.length ? `\nChoices: ${t.from.opts.map((x, n) => `${ABC[n]}. ${x}`).join(' ')}` : ''}`] : []), '']; }));
  out.push('', `The nine parts. Aimed at: ${names(aims)}. Built: ${Object.entries(coverage()).map(([k, v]) => `${PARTS[k][1].toLowerCase()} (${v.join(', ')})`).join('; ')}. Not built in this lesson: ${names(aims.filter(k => !coverage()[k])) || 'none'}.`);
  const n = S.lesson.setup.nd;
  if (n?.on && n.twin?.q && L.activities.some(a => a.optional)) out.push(`For the optional activity, the same question in ${n.twin.country} (${n.twin.url}): ${n.twin.q.text.replace(/\n/g, ' ')}${n.twin.q.opts ? ` Choices: ${n.twin.q.opts.join(' / ')}.` : ''}`);
  if (C) out.push('', '', `CASCADE PLAN: ${C.title}`, `${C.for_whom} · approved by ${S.cascade.by}, ${day(S.cascade.at)}`, '', 'What changed from the approved lesson', ...C.adaptations.map(a => `- ${a.change} Why: ${a.why}`), '', 'Learning outcomes', ...outs(C), '',
    `Briefing for the leaders (${C.leader_brief.minutes} minutes)`, ...C.leader_brief.steps.map((x, i) => `${i + 1}. ${x}`), 'A leader is ready when:', ...C.leader_brief.ready_when.map(x => '- ' + x), '',
    ...C.sessions.flatMap(x => [`${x.id} · ${x.title} · ${x.minutes} minutes · led by ${x.led_by} · towards ${x.outcomes.join(', ')}`, ...x.steps.map(y => `  ${y.minutes} min. Leader: ${y.leader_does} Pupils: ${y.pupils_do}`), '']),
    'Assessments', ...tests(C), '', 'Rollout', ...C.rollout.map(r => `${r.when}: ${r.what} (${r.who})`), '', 'Safeguards', ...C.safeguards.map(x => '- ' + x));
  out.push('', '', 'WHO DID WHAT', ...STEPS.filter(([k]) => C || k !== 'cascade').map(([k, name], i) => `${i + 1}. ${name}. Gemini (AI): ${WHO[k][0]} Teacher: ${WHO[k][1]}`), '', 'Record', ...S.log.map(l => `${day(l.at)} · ${l.by === 'ai' ? 'Gemini' : 'Teacher'} · ${l.text}`));
  return out.join('\n');
}
function stepPack(stage) {
  const n = S.lesson.setup.nd, twin = n?.on && n.twin && !n.twin.none && cur(S.lesson).data.activities.some(a => a.optional) ? n.twin : null;
  const L = cur(S.lesson).data, C = S.cascade?.status === 'approved' && cur(S.cascade).data;
  add(stage,
    h('div', { class: 'tool-row no-print' }, h('button', { class: 'btn', type: 'button', onclick: () => print() }, 'Print or save as PDF'), h('button', { class: 'btn ghost', type: 'button', onclick: e => copy(packText(), e.target) }, 'Copy as text'),
      h('p', { class: 'small' }, 'To keep a copy that you can open again, use “Save my plan as a file” at the top of the page. That file also holds your working history, so share the PDF or the text with colleagues instead.')),
    !C && h('p', { class: 'note-box no-print' }, 'The cascade plan is not approved yet, so the pack has the lesson plan only. ', h('button', { class: 'linkish', type: 'button', onclick: () => { S.step = 'cascade'; save(); render(true); } }, 'Go to the cascade plan')),
    h('article', { class: 'pack' },
      h('p', { class: 'eyebrow dark' }, `Primary ${S.lesson.setup.lv}${S.lesson.setup.cls ? ' · ' + S.lesson.setup.cls : ''} · ${S.lesson.setup.min} minutes · Singapore`),
      h('h2', {}, 'Lesson plan'), h('p', { class: 'stamp' }, `Drafted by Gemini (draft ${S.lesson.drafts.length}${cur(S.lesson).edited ? ', edited by the teacher' : ''}). Approved by ${S.lesson.by}, ${day(S.lesson.at)}.`), lessonView(L, null, S.acts),
      h('h3', {}, 'The nine parts in this lesson'), coverageView({ ...S, targets: S.lesson.targets || S.targets }),
      h('h3', { class: 'page-break' }, 'Tasks for pupils'), h('p', { class: 'small' }, 'There are no answers in this part, so it can be copied for pupils. A drawing is given in words here: open the page to see or print the drawing itself.'),
      h('ol', { class: 'basket print' }, S.acts.map((a, i) => { const t = taskOf(a); return h('li', {}, h('div', {}, h('b', {}, `Q${i + 1} · ${t.title}`), h('p', {}, t.text),
        t.art && h('p', {}, h('b', {}, t.from ? 'Drawing of the question it grew from: ' : 'Drawing: '), t.art), t.opts.length ? h('ol', { class: 'q-opts', type: 'A' }, t.opts.map(x => h('li', {}, x))) : null,
        h('p', { class: 'small' }, h('a', { href: t.url }, t.url)))); })),
      h('h3', { class: 'page-break' }, 'Answers and working, for the teacher'), h('ol', { class: 'basket print' }, S.acts.map((a, i) => { const t = taskOf(a); return h('li', {}, h('div', {},
        h('b', {}, `Q${i + 1} · ${t.title}`), ' ', partTags(a.parts), t.key.map(([k, v]) => [h('p', {}, h('b', {}, k + ': '), v.length === 1 ? v[0] : ''), v.length > 1 ? bullets(v) : null]).flat(),
        t.from && h('p', { class: 'small' }, h('b', {}, 'The question it grew from: '), t.from.text, t.from.opts.length ? ` Choices: ${t.from.opts.map((x, n) => `${ABC[n]}. ${x}`).join(' ')}` : ''),
        h('p', { class: 'small' }, a.how === 'enabled' ? `Written by Gemini from question ${a.q.n} of “${a.title}”. Checked and approved by ${a.by}, ${day(a.at)}.` : `From SG Maths Thinkers, used as it is. Judged 21CC-enabled by ${a.by || 'the teacher'}, ${day(a.at)}${a.asked ? ', with Gemini\'s second opinion' : ', without Gemini\'s opinion'}.`))); })),
      twin && h('div', { class: 'twin-card' }, h('p', {}, h('b', {}, `For the optional activity: the same question in ${twin.country}. `), h('a', { href: twin.url }, `“${twin.title}” on ${twin.site}`)), h('p', {}, twin.story), twin.q && h('p', { class: 'q-text' }, h('b', {}, `Question ${twin.q.n}: `), twin.q.text), twin.q?.opts && h('ol', { class: 'q-opts', type: 'A' }, twin.q.opts.map(o => h('li', {}, o)))),
      C && h('h2', { class: 'page-break' }, 'Cascade plan'), C && h('p', { class: 'stamp' }, `Adapted by Gemini from the approved lesson (draft ${S.cascade.drafts.length}${cur(S.cascade).edited ? ', edited by the teacher' : ''}). Approved by ${S.cascade.by}, ${day(S.cascade.at)}.`), C && cascadeView(C, null),
      h('h2', { class: 'page-break' }, 'Who did what'), h('p', {}, 'Gemini drafted. The teacher judged every draft, and answers for the plan.'), whoTable(STEPS.filter(([k]) => C || k !== 'cascade')),
      h('h3', {}, 'The record'), table(['When', 'Who', 'What'], S.log.map(l => h('tr', { class: l.by }, h('td', {}, day(l.at)), h('th', {}, l.by === 'ai' ? 'Gemini' : 'Teacher'), h('td', {}, l.text)))),
      h('div', { class: 'sign' }, h('p', {}, `Teacher: ${S.lesson.by}`, h('span', {}, 'Signature and date')), h('p', {}, 'Head of department or level head', h('span', {}, 'Signature and date')))));
}

/* ---------- the worked example: ten screens to read, with Next and Previous ---------- */
// Every choice in it is already made, so there is nothing to paste, tick or type. It is drawn from wfexample.js and
// from the real pages of the two countries, and it never touches the teacher's own plan.
let TOUR = null;
const decides = text => h('p', { class: 'tour-choice' }, h('b', {}, 'The teacher decides: '), text);
const brief = text => { const one = text.split('\n')[0]; return one.length > 120 ? one.slice(0, 120).replace(/\s+\S*$/, '') + ' …' : one; };
const bullets = (items, tag = 'ul') => h(tag, {}, items.map(x => h('li', {}, x)));
const SCREENS = [
  { step: 'pick', title: 'Choose what the lesson should develop, and the topic',
    say: 'A lesson can aim at all nine parts of the emerging 21st century competencies. The teacher keeps all nine, and picks this week\'s topic from Singapore\'s primary topics.',
    draw: T => [lane('me', 'The nine parts, three for each competency', Object.entries(GROUPS).map(([g, group]) => h('p', {}, h('b', {}, group[0] + ' '), partTags(Object.keys(PARTS).filter(k => PARTS[k][0] === g))))),
      lane('me', 'The topic', h('p', {}, h('b', {}, `Primary ${T.t.lv} · ${T.t.title}`), h('span', { class: 'small block' }, `${T.t.unit} · ${strands(T.t).join(', ')} · ${T.qs.length} questions on SG Maths Thinkers`)), h('p', {}, T.t.story))],
    decides: T => `all nine parts, and the Primary ${T.t.lv} topic “${T.t.title}”.` },
  { step: 'pick', title: 'The page sorts the questions of the topic',
    say: T => `By the labels on the site, ${T.has.length} of the ${T.qs.length} questions already build one of the nine parts. The other ${T.qs.length - T.has.length} do not yet. They are on the topic that the class is doing, so they are the ones to enable with Gemini.`,
    draw: T => { const row = q => h('li', { class: q === T.q ? 'picked' : '' }, h('b', {}, `Question ${q.n} `), q === T.q && h('span', { class: 'tag plain' }, 'The teacher picks this one'), PART_OF[q.think] && partTags([PART_OF[q.think]]), h('span', { class: 'block' }, brief(q.text)));
      return [h('div', { class: 'sorted yes' }, h('h4', {}, `Already builds a part: ${T.has.length} questions`), h('ul', { class: 'tour-qs' }, T.has.map(row))),
        h('div', { class: 'sorted no' }, h('h4', {}, `Not yet, but on the topic: ${T.qs.length - T.has.length} questions to enable`), h('ul', { class: 'tour-qs' }, T.qs.filter(q => !T.has.includes(q)).map(row)))]; },
    decides: T => `question ${T.q.n}, about three teachers at one photocopier. It builds none of the nine parts yet.` },
  { step: 'assess', title: 'The teacher judges the question, then reads Gemini\'s opinion',
    say: 'For each part the teacher asks: does a pupil have to use it to answer? Then Gemini gives a second opinion, with its reasons.',
    draw: T => [questionCard(T.t, T.q, false),
      lane('ai', 'Gemini\'s second opinion, beside the teacher\'s judgement', table(['Part', 'Teacher', 'Gemini', 'Gemini\'s reason'], Object.entries(PARTS).map(([k, v]) => h('tr', { class: T.mine[k] === 'n' ? '' : 'some' }, h('th', {}, v[1]), h('td', {}, VERDICT[T.mine[k]]), h('td', {}, VERDICT[T.assess.parts[k].verdict]), h('td', {}, T.assess.parts[k].reason)))))],
    decides: () => 'the question is not yet 21CC-enabled. A pupil can pick the right choice without giving any reason. Gemini agrees on all nine parts, but the decision is the teacher\'s.' },
  { step: 'enable', title: 'Gemini brainstorms three ideas',
    say: T => `The teacher sets the target: pupils should have to use ${names(EXAMPLE.targets)}. Gemini suggests three ways to change the question. It does not write the task yet.`,
    draw: T => [lane('ai', 'Gemini\'s three ideas', h('div', { class: 'ideas' }, T.ideas.map((idea, i) => h('div', { class: 'idea-card' + (i ? '' : ' chosen') }, h('h4', {}, `${i + 1} · ${idea.title}`), partTags(idea.parts), h('p', {}, idea.change), h('p', { class: 'small' }, h('b', {}, 'Pupils: '), idea.pupils_do)))))],
    decides: T => `idea 1, “${T.ideas[0].title}”. A pupil cannot answer Mrs Pillai with a number alone.` },
  { step: 'enable', title: 'Gemini writes the task, and the teacher checks the maths',
    say: 'Gemini writes idea 1 as a task for pupils, with its working. The teacher works the answer out before trusting it, and finds a slip.',
    draw: T => { const t = T.tasks[0], slip = w => /6 \+ 8 \+ 12 = 24/.test(w);
      return [lane('ai', 'Gemini\'s draft 1 of the task', h('div', { class: 'sheet task' }, h('h4', {}, t.title), partTags(t.parts), h('h5', {}, 'For pupils'), h('p', {}, t.for_pupils), h('h5', {}, 'Working'), h('ol', {}, t.working.map(w => h('li', { class: slip(w) ? 'slip' : '' }, w, slip(w) && h('b', {}, ' ✗ The teacher gets 26.')))))),
        lane('me', 'The teacher\'s own working', h('p', {}, '6 + 8 + 12 is 26, not 24. So the saving is wrong too. A draft with wrong maths cannot go to pupils.'))]; },
    decides: () => `send the draft back to Gemini with this feedback: “${EXAMPLE.feedback}”` },
  { step: 'enable', title: 'Gemini corrects the task, and the teacher approves it',
    say: 'Gemini acts on the feedback and says what it changed. The teacher checks again before approving.',
    draw: T => { const t = T.tasks[1];
      return [lane('ai', 'Gemini\'s draft 2 of the task', h('div', { class: 'changes' }, h('b', {}, 'What Gemini says it changed'), bullets(EXAMPLE.task[1].changes)),
        h('div', { class: 'sheet task' }, h('h5', {}, 'Answer'), h('p', {}, t.answer), h('h5', {}, 'Working'), bullets(t.working, 'ol'), h('h5', {}, 'Checked a second way'), h('p', {}, t.second_check))),
        lane('me', 'What the teacher checked', h('ul', { class: 'done-list' }, ['The answer, worked out by hand, matches.', `A pupil cannot answer without ${names(t.parts)}.`, `The words, the numbers and the method suit Primary ${T.t.lv}.`, 'The details are true, and no real pupil is named.'].map(x => h('li', {}, x))))]; },
    decides: () => 'approve the task. It goes into the lesson plan as an activity.' },
  { step: 'lesson', title: 'The teacher describes the class, and adds a look next door',
    say: 'Gemini needs to know the class before it drafts a lesson. The teacher may also add one optional activity, first or last, on how pupils in another ASEAN country meet the same question.',
    draw: T => { const s = T.ls, w = s.nd.twin;
      return [lane('me', 'The class', bullets([`Primary ${s.lv}, one lesson of ${s.min} minutes.`, `What pupils know: ${s.know}`, 'AI in the lesson: the teacher shows an AI tool on the class screen, and only the teacher types.'])),
        lane('me', `Optional activity: the same question in ${w.country}`, h('div', { class: 'twin-card' }, h('p', { class: 'small' }, h('a', { href: `../../math${w.c}/#/t/${T.t.id}`, target: '_blank', rel: 'noopener' }, `“${w.title}” on ${w.site}`)), h('p', { class: 'q-text' }, h('b', {}, `Question ${w.q.n}: `), w.q.text)),
          h('p', { class: 'small' }, 'This question comes from that country\'s page on the Maths Thinkers sites. Gemini did not write it for this plan. The teacher can switch to any other ASEAN country, as often as they like.'))]; },
    decides: T => `a ${T.ls.min}-minute lesson for Primary ${T.ls.lv}, with the optional activity about ${T.ls.nd.twin.country} placed last.` },
  { step: 'lesson', main: true, title: 'The lesson plan: Gemini drafts it, and the page checks it',
    say: 'This is the lesson plan for the teacher\'s own class. It has learning outcomes, activities that reach them, and assessments that confirm them. Under the plan, the page checks that every outcome has both.',
    draw: T => { const st = { targets: Object.keys(PARTS), acts: T.acts, lesson: { setup: T.ls } }, n = Object.keys(coverage(st)).length;
      return [lane('ai', 'Gemini\'s draft of the lesson plan', lessonView(T.L, null, T.acts)),
        lane('me', 'Checks that the page ran', checksView(lessonChecks(T.L, T.ls, T.acts), T.L, T.L.activities, 'activity', true),
          h('p', { class: 'small' }, h('b', {}, `This lesson builds ${n} of the nine parts. `), 'The teacher can add more questions from the topic for the others.'), coverageView(st))]; },
    decides: () => 'approve the lesson plan, after checking that each outcome is something to see or hear from pupils in the lesson.' },
  { step: 'cascade', title: 'The cascade plan: Gemini adapts the lesson for the other classes',
    say: T => `The lesson plan was for the teacher's own class. The cascade plan is for teacher leaders and student leaders to take it to the rest of the pupils: here ${T.cs.size}, in sessions of ${T.cs.min} minutes, within ${T.cs.weeks} weeks.`,
    draw: T => [lane('ai', 'Gemini\'s draft of the cascade plan', cascadeView(T.C, null)),
      lane('me', 'Checks that the page ran', checksView(cascadeChecks(T.C, T.cs), T.C, T.C.sessions, 'session', true))],
    decides: () => 'approve the cascade plan, after checking that a leader could run each session and that a teacher is in charge of every one.' },
  { step: 'pack', title: 'The final pack, and who did what',
    say: 'The pack puts both plans, and the tasks with their answers, together to print and sign, with a dated record of every draft and every decision. Gemini drafted. The teacher judged every draft, and answers for the plan.',
    draw: () => [h('div', { class: 'tool-row' }, h('button', { class: 'btn small ghost', type: 'button', onclick: () => jump('lesson') }, 'See the lesson plan again'), h('button', { class: 'btn small ghost', type: 'button', onclick: () => jump('cascade') }, 'See the cascade plan again')), whoTable()],
    decides: () => 'sign the pack, share it with the head of department, and teach the lesson.' },
];
/** A tap on one of the six steps opens that step's screen: for the lesson plan, the screen with the plan on it. */
const jump = k => { TOUR.i = Math.max(SCREENS.findIndex(s => s.step === k && s.main), SCREENS.findIndex(s => s.step === k)); renderTour(true); };
function renderTour(top, focus) {
  const T = TOUR, sc = SCREENS[T.i], steps = $('steps'), stage = $('stage'), at = STEPS.findIndex(s => s[0] === sc.step), last = T.i === SCREENS.length - 1, text = x => (typeof x === 'function' ? x(T) : x);
  const go = (i, from) => { T.i = i; renderTour(true, from); };
  steps.innerHTML = '';
  steps.append(...STEPS.map(([k, name], n) => h('li', {}, h('button', { type: 'button', 'aria-current': n === at ? 'step' : null, class: n < at ? 'done' : '', onclick: () => jump(k) },
    h('span', { class: 'n' }, n < at ? '✓' : String(n + 1)), h('span', {}, name, k === 'enable' ? h('small', {}, 'if it is not yet') : null)))));
  stage.innerHTML = '';
  add(stage, h('header', { class: 'stage-head' }, h('p', { class: 'eyebrow dark' }, `Worked example · screen ${T.i + 1} of ${SCREENS.length} · step ${at + 1}, ${STEPS[at][1]}`), h('h2', {}, sc.title), h('p', { class: 'lead' }, text(sc.say))),
    sc.draw(T), decides(sc.decides(T)),
    h('nav', { class: 'tour-nav', 'aria-label': 'Worked example' },
      h('button', { class: 'btn ghost', type: 'button', id: 'tour-prev', disabled: T.i === 0, onclick: () => go(T.i - 1, 'tour-prev') }, '← Previous'),
      h('span', {}, `${T.i + 1} of ${SCREENS.length}`),
      last ? h('button', { class: 'btn', type: 'button', id: 'tour-next', onclick: endTour }, S.pick || S.acts.length ? 'Go back to my plan' : 'Start my own plan') : h('button', { class: 'btn', type: 'button', id: 'tour-next', onclick: () => go(T.i + 1, 'tour-next') }, 'Next →')));
  centre(steps);
  if (top) requestAnimationFrame(() => { steps.scrollIntoView({ block: 'start' }); const b = focus && $(focus); (b && !b.disabled ? b : focus && $('tour-next'))?.focus({ preventScroll: true }); });
}
async function startTour() {
  try {
    const d = await loadTopics(), t = d.topics.find(x => x.id === EXAMPLE.topic), qs = (await loadQuestions(t.lv))[t.id], q = qs.find(x => x.id === EXAMPLE.question);
    const tasks = EXAMPLE.task.map(x => READ.task(x).task), assess = READ.assess(EXAMPLE.assess);
    const act = { key: actKey(t, q), id: t.id, title: t.title, unit: t.unit, lv: t.lv, year: SG.year, q, how: 'enabled', parts: tasks[1].parts, task: tasks[1], by: 'the teacher', at: now(), asked: true };
    const twin = await twinOf(EXAMPLE.lessonSetup.nd.c, act);
    TOUR = { i: 0, t, qs, q, has: qs.filter(x => PART_OF[x.think]), assess, mine: { ...Object.fromEntries(Object.keys(PARTS).map(k => [k, 'n'])), ...EXAMPLE.mine }, ideas: READ.ideas(EXAMPLE.ideas).ideas, tasks,
      L: READ.lesson(EXAMPLE.lesson).lesson, C: READ.cascade(EXAMPLE.cascade).cascade, acts: [act], ls: { ...EXAMPLE.lessonSetup, nd: { ...EXAMPLE.lessonSetup.nd, twin } }, cs: EXAMPLE.cascadeSetup };
    $('start-out').hidden = true; render(true);
  } catch { tell($('start-out'), 'no', 'The example did not load. Check the connection and try again.'); }
}
function endTour() {
  TOUR = null;
  const u = new URL(location.href); if (u.searchParams.has('example')) { u.searchParams.delete('example'); history.replaceState(null, '', u); }
  render(true);
}

/* ---------- the page ---------- */
const open = k => ({ pick: true, assess: !!S.pick, enable: !!S.pick?.en, lesson: S.acts.length > 0, cascade: S.lesson?.status === 'approved', pack: S.lesson?.status === 'approved' })[k];
const doneStep = k => ({ pick: !!S.pick || S.acts.length > 0, assess: !!S.pick?.decided || S.acts.length > 0, enable: S.acts.some(a => a.how === 'enabled'), lesson: S.lesson?.status === 'approved', cascade: S.cascade?.status === 'approved', pack: false })[k];
/** Reads a saved plan without touching the current one. It draws every step of it out of sight first, so a file with a missing piece is refused. */
function readPlan(text) {
  const got = JSON.parse(text), obj = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!obj(got) || got.v !== 1 || !Array.isArray(got.acts) || !Array.isArray(got.log ?? []) || !Array.isArray(got.targets ?? [])) throw new Error('not a plan');
  const next = { ...blank(), ...got }, twin = next.lesson?.setup?.nd?.twin;
  next.targets = next.targets.filter(k => PARTS[k]); if (!next.targets.length) next.targets = Object.keys(PARTS);
  if (!STEPS.some(([k]) => k === next.step) || !next.log.every(l => obj(l) && !Number.isNaN(Date.parse(l.at)))) throw new Error('not a plan');
  if (!next.acts.every(a => obj(a) && obj(a.q) && a.q.text && a.id && a.lv && Array.isArray(a.parts) && a.parts.every(k => PARTS[k]) && (a.how !== 'enabled' || a.task?.for_pupils))) throw new Error('an activity is not complete');
  if (twin?.url && !/^https:\/\/computing\.sg\//.test(twin.url)) throw new Error('a link does not belong here');
  const now_ = S, copyOf = JSON.stringify(next);
  try { S = JSON.parse(copyOf); trial = true; for (const [k] of STEPS) if (k !== 'pick' && open(k)) DRAW[k](h('div')); if (open('pack')) packText(); } finally { S = now_; trial = false; }
  return JSON.parse(copyOf);
}
const DRAW = { pick: stepPick, assess: stepAssess, enable: stepEnable, lesson: stepLesson, cascade: stepCascade, pack: stepPack };

/** On a phone the six steps scroll sideways, so bring the current one into view. */
const centre = steps => { const c = steps.querySelector('[aria-current]'); if (c) steps.scrollLeft = c.offsetLeft - (steps.clientWidth - c.offsetWidth) / 2; };
function render(top) {
  $('example-on').hidden = !TOUR; showSaved();
  if (TOUR) return renderTour(top);
  if (!open(S.step)) S.step = 'pick';
  const steps = $('steps'), stage = $('stage'), i = STEPS.findIndex(s => s[0] === S.step);
  steps.innerHTML = '';
  steps.append(...STEPS.map(([k, name], n) => h('li', {}, h('button', { type: 'button', disabled: !open(k), 'aria-current': k === S.step ? 'step' : null, class: doneStep(k) ? 'done' : '', onclick: () => { S.step = k; save(); render(true); } },
    h('span', { class: 'n' }, doneStep(k) ? '✓' : String(n + 1)), h('span', {}, name, k === 'enable' ? h('small', {}, 'if it is not yet') : null)))));
  stage.innerHTML = '';
  stage.append(h('header', { class: 'stage-head' }, h('h2', {}, `${i + 1} · ${STEPS[i][1] === 'Enable it' ? 'Make it 21CC-enabled' : STEPS[i][1]}`),
    h('div', { class: 'duo' }, h('p', { class: 'ai' }, h('b', {}, 'Gemini (AI): '), WHO[S.step][0]), h('p', { class: 'me' }, h('b', {}, 'You: '), WHO[S.step][1]))));
  DRAW[S.step](stage);
  centre(steps);
  if (top) requestAnimationFrame(() => steps.scrollIntoView({ block: 'start' }));
}

function armed(btn, warn, act) {
  let on = false; const text = btn.textContent;
  btn.addEventListener('click', () => { if (!on && (S.pick || S.acts.length)) { on = true; btn.textContent = warn; setTimeout(() => { on = false; btn.textContent = text; }, 4000); return; } on = false; btn.textContent = text; act(); });
}
$('example').addEventListener('click', startTour);
$('leave').addEventListener('click', endTour);
$('keep').addEventListener('click', () => { save(); const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: 'lesson-and-cascade-plan.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
$('open').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async e => {
  const file = e.target.files[0], out = $('start-out'); if (!file) return;
  try {
    const next = readPlan(await file.text()), old = S, had = !!(old.pick || old.acts.length);
    TOUR = null; S = next; save(); render(true);
    tell(out, 'ok', had ? 'The saved plan is open. The plan you had here was put aside. ' : 'The saved plan is open. ');
    if (had) out.append(h('button', { class: 'linkish', type: 'button', onclick: () => { S = old; save(); render(true); out.hidden = true; } }, 'Go back to the plan I had'));
  } catch { tell(out, 'no', 'That file is not a complete plan saved from this page, so it was not opened. Your plan here has not changed.'); }
  e.target.value = '';
});
armed($('fresh'), 'Tap again: this clears the plan you have started', () => { TOUR = null; S = blank(); save(); render(true); });
addEventListener('keydown', e => {
  if (!TOUR || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable], .scroll')) return;
  if (e.key === 'ArrowRight') $('tour-next')?.click(); else if (e.key === 'ArrowLeft') $('tour-prev')?.click();
});
$('who-table').append(whoTable());

const url = new URL(location.href);
if (url.searchParams.get('t')) { F.open = url.searchParams.get('t'); S.step = 'pick'; }
render();
if (url.searchParams.has('example')) startTour();
