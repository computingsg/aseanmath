// The lesson builder: one maths lesson that builds the emerging 21st century competencies (E21CC), made from one
// Singapore question. It is one screen at a time, with Back and Next. A teacher starts from a maths topic, from an
// E21CC, or from something they notice in their pupils. Then: check the question, improve it if needed, a lesson
// plan, a cascade plan. In every step the teacher chooses, Gemini drafts, and the teacher judges: approve, send back
// or reject. Gemini is used by copy and paste: the teacher copies a prompt and pastes the reply back for the page to read.
// The three worked examples (wfexample.js) play on these same screens, read-only, and never touch the teacher's plan.
import { GROUPS, KINDS, PARTS, PART_OF, COUNTRIES } from './kinds.js?v=2';
import { h, copy } from './widgets.js';
import { get, set } from './store.js';
import { DIFFICULTY, LEADERS, checkPrompt, ideasPrompt, taskPrompt, lessonPrompt, cascadePrompt, revisePrompt, urlOf } from './wfprompts.js?v=4';
import { EXAMPLES } from './wfexample.js?v=6';
import { packHTML, copyRich, wordFile, fileName } from './wfexport.js?v=2';

const $ = id => document.getElementById(id);
const SG = { code: 'sg', country: 'Singapore', name: 'SG Maths Thinkers', year: 'Primary' };
const VERDICT = { y: 'Yes', p: 'Partly', n: 'No' };
const STEPS = [['choose', 'Choose'], ['check', 'Check'], ['improve', 'Improve'], ['lesson', 'Lesson plan'], ['cascade', 'Cascade plan']];
// step → [what Gemini does, what the teacher does and answers for]
const WHO = {
  choose: ['Nothing yet. The topics, the questions and the syllabus tags come from SG Maths Thinkers.', 'Choose where to start, the topic and one question.'],
  check: ['Judges the question against the nine E21CC, with a reason for each, and suggests three ways to improve it.', 'Give your own view first. Then weigh Gemini\'s opinion, change what is wrong, and decide: use the question as it is, or improve it.'],
  improve: ['Writes the idea that the teacher chose as a task for pupils, with the working and a second check.', 'Choose the idea, work out the maths, and approve the task, send it back or reject it.'],
  lesson: ['Drafts the learning outcomes, the activities and the assessments.', 'Describe the class, choose how pupils meet AI, check the plan, and approve it, send it back or reject it. Then teach it.'],
  cascade: ['Adapts the approved lesson for the other classes and their leaders.', 'Describe the pupils and the leaders, check the fit and the safeguards, approve it, and brief the leaders.'],
};
// The nine parts in a teacher's words: what pupils do, and what a teacher may notice when it is missing.
const PLAIN = {
  critical: 'Pupils judge an answer or a claim, and say why.', adaptive: 'Pupils change their plan when the situation changes.', inventive: 'Pupils make something new, and test that it works.',
  communication: 'Pupils explain their thinking so that others can follow.', collaboration: 'Pupils need one another to finish the task.', information: 'Pupils find and weigh information before they use it.',
  civic: 'Pupils use maths to decide something about life in Singapore.', global: 'Pupils compare with another country: what is the same, and what differs.', crosscultural: 'Pupils learn something true about a culture, and use it.',
};
const NEEDS = {
  critical: 'They accept any answer, even a wrong one, without checking.', adaptive: 'They get stuck when a question looks a little different.', inventive: 'They wait to be shown the method, and use only that one.',
  communication: 'They get the answer, but cannot explain how.', collaboration: 'In group work, one pupil does everything.', information: 'They use every number they see, or believe whatever they read.',
  civic: 'They do not see what maths has to do with life around them.', global: 'They know little about how children in other countries live.', crosscultural: 'They know little about the ways of other cultures.',
};
// The three ways in: [key, name, what the teacher says, the example that goes with it]
const ENTRIES = [
  ['topic', 'Start from a maths topic', 'I know what I am teaching next. Help me bring E21CC into it.', 'Example: Mdm Tan, Primary 4, Planning Time Wisely'],
  ['goal', 'Start from an E21CC', 'I want my pupils to build one, such as information skills. Find me the maths for it.', 'Example: Mr Faizal, Primary 5, information skills'],
  ['need', 'Start from my pupils', 'I noticed something in class, such as one pupil doing all the group work. Start from that.', 'Example: Ms Devi, Primary 2, group work'],
];
// The narrated video of each example. The files are teach/video/example-1.mp4 to example-3.mp4
const VIDEOS = ['3 min 32 s', '3 min 18 s', '3 min 34 s'];
const videoLink = i => h('button', { class: 'linkish watch', type: 'button', 'aria-label': `Watch the video, ${ENTRIES[i][1]}, ${VIDEOS[i]}`, onclick: () => openVideo(i) }, h('span', { 'aria-hidden': 'true' }, '▶'), ` Watch the video · ${VIDEOS[i]}`);
function openVideo(i) {
  const src = `video/example-${i + 1}`, box = h('dialog', { class: 'video', 'aria-label': `Video: ${ENTRIES[i][1]}`, onclose: () => box.remove(), onclick: e => { if (e.target === box) box.close(); } },
    h('div', { class: 'video-in' }, h('div', { class: 'video-top' }, h('b', {}, ENTRIES[i][1]), h('button', { class: 'btn ghost small', type: 'button', onclick: () => box.close() }, 'Close')),
      h('video', { src: `${src}.mp4?v=2`, poster: `${src}.jpg?v=2`, controls: true, autoplay: true, playsinline: true, preload: 'metadata' }),
      h('p', { class: 'small' }, 'The words are on the screen too. The voice was made by a computer.')));
  document.body.append(box); box.showModal();
}
// screen → [step, whose turn, title]
const SCREENS = {
  goal: ['choose', 'me', 'Which E21CC do you want your pupils to build?'],
  need: ['choose', 'me', 'What have you noticed in your class?'],
  topic: ['choose', 'me', 'Which topic are you teaching?'],
  question: ['choose', 'me', 'Choose one question to build the lesson on'],
  'check-first': ['check', 'me', 'First, your own view of the question'],
  'check-ai': ['check', 'ai', 'Ask Gemini to check the question'],
  'check-me': ['check', 'me', 'Is Gemini right? You decide'],
  idea: ['improve', 'me', 'Choose one idea to improve the question'],
  'task-ai': ['improve', 'ai', 'Ask Gemini to write the task'],
  'task-me': ['improve', 'me', 'Check the task. Approve it or send it back'],
  class: ['lesson', 'me', 'Tell Gemini about your class'],
  nextdoor: ['lesson', 'me', 'Optional: add a look at a neighbour country'],
  'lesson-ai': ['lesson', 'ai', 'Ask Gemini to draft the lesson plan'],
  'lesson-me': ['lesson', 'me', 'Check the lesson plan. Approve it or send it back'],
  reach: ['cascade', 'me', 'Who takes the lesson to the other classes?'],
  'cascade-ai': ['cascade', 'ai', 'Ask Gemini to adapt the lesson for them'],
  'cascade-me': ['cascade', 'me', 'Check the cascade plan. Approve it or send it back'],
  pack: ['cascade', 'me', 'Your plans are ready'],
};

const now = () => new Date().toISOString();
const day = iso => new Date(iso).toLocaleString('en-SG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const blank = () => ({ v: 2, entry: null, at: 'topic', goal: [], need: null, lv: 0, topic: null, pick: null, acts: [], lesson: null, cascade: null, log: [], who: '' });
const product = () => ({ drafts: [], pending: null });
const cur = p => p.drafts[p.drafts.length - 1];
const kept = get('wf', {});
let S = kept.v === 2 ? { ...blank(), ...kept } : blank();
let HOME = true;   // the start page is showing
let DEMO = null;   // a worked example is playing: { n, i, list, mine }
let V = {};        // what the example fixes on its current screen, such as which draft and which decision
let saveSoon, trial = false; // trial: a saved file is being tried out, so nothing may be kept
const save = () => { if (trial || DEMO) return; clearTimeout(saveSoon); S.savedAt = now(); set('wf', S); showSaved(); };
/** Warns when this browser does not keep the plan (private mode, or storage is full). It says nothing when all is well. */
function showSaved() {
  const el = $('saved'); if (!el) return;
  let kept = true; try { kept = !S.savedAt || (localStorage.getItem('aseanmath-teach:v1') || '').includes(S.savedAt); } catch { kept = false; }
  el.hidden = kept || DEMO || HOME || !(S.topic || S.goal.length);
}
const saveFile = () => { save(); const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: 'lesson-and-cascade-plan.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const later = () => { clearTimeout(saveSoon); saveSoon = setTimeout(save, 400); };
const note = (by, step, text) => S.log.push({ at: now(), by, step, text });
const names = keys => { const a = keys.map(k => PARTS[k][1].toLowerCase()); return a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`; };
const partTags = keys => h('span', { class: 'tags' }, keys.map(k => h('span', { class: 'tag ' + PARTS[k][0] }, PARTS[k][1])));
/** Like append, but leaves out the nothing that a condition gives. */
const add = (el, ...kids) => el.append(...kids.flat(3).filter(x => x != null && x !== false));
const tell = (out, kind, text) => { out.className = 'say ' + kind; out.textContent = text; out.hidden = false; };

/* ---------- reading what Gemini wrote ---------- */
const NOT_READ = 'This page could not read that reply. Check that you used the copy button under Gemini\'s answer. If you did, ask Gemini: “Give your last answer again as one JSON code block, with nothing else.” Then paste the new reply here.';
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
  /** Step 2 in one reply: the verdicts on the nine parts, and three ideas. */
  check(o) { return { ...READ.assess(o), ideas: READ.ideas(o).ideas }; },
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
    return { task: { title: str(t.title), parts: partKeys(t.parts), for_pupils: str(t.for_pupils), cards: arr(t.cards).filter(c => c && typeof c === 'object').map(c => ({ for: str(c.for || c.who || c.name), text: str(c.text) })).filter(c => c.text), answer: str(t.answer), working: arr(t.working).map(str), second_check: str(t.second_check), good_answer_has: arr(t.good_answer_has).map(str).filter(Boolean), needed_because: str(t.needed_because), listen_for: str(t.listen_for), follow_up: str(t.follow_up), unsure: none(t.unsure) } };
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

/* ---------- pieces that every screen uses ---------- */
const badge = who => h('span', { class: 'badge ' + who }, who === 'ai' ? 'AI' : 'YOU');
/** What Gemini does on this screen, beside what the teacher does. */
const jobs = (ai, me) => h('div', { class: 'duo' }, h('p', { class: 'ai' }, badge('ai'), h('b', {}, 'Gemini drafts. '), ai), h('p', { class: 'me' }, badge('me'), h('b', {}, 'You decide. '), me));
const lane = (who, title, ...kids) => h('section', { class: 'lane ' + who },
  h('p', { class: 'lane-who' }, who === 'page' ? 'The page checked' : [badge(who), who === 'ai' ? 'Gemini wrote this' : DEMO ? 'The teacher decides' : 'You decide']), title && h('h3', {}, title), ...kids);
/** One of a few choices, as a card to tap. */
const card = (on, pick, title, text, extra) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(!!on), onclick: pick }, h('b', {}, title), text && h('span', {}, text), extra);
const bullets = (items, tag = 'ul') => h(tag, {}, items.map(x => h('li', {}, x)));

/** Copy a prompt, paste the reply back. `read` turns the reply into the page's own shape, or throws a message for the teacher. */
/** What the real Gemini looks like at each step. The pictures were taken signed out, on 30 December 2026. */
const inGemini = open => h('details', { class: 'peek gem', open: !!open }, h('summary', {}, 'New to Gemini? See what to expect'),
  h('ol', { class: 'gem-steps' }, [
    ['Click the “Ask Gemini” box and paste the prompt.', 'Press Ctrl and V. On a Mac, press ⌘ and V. On a tablet, press and hold, then tap Paste.', 'The start page of Gemini, with the “Ask Gemini” box marked'],
    ['Press the arrow to send it.', 'The prompt is long and ends with some code. That is fine.', 'The prompt pasted into Gemini, with the blue arrow button marked'],
    ['Wait up to a minute. The reply looks like computer code.', 'That is right. It is written for this page to read, and the page turns it into plain words for you.', 'A reply from Gemini, which looks like computer code'],
    ['Go to the end and press the copy button under the answer.', 'Gemini says “Copied to clipboard”. Do not use “Copy path” inside the code, because it copies only one line.', 'The end of the reply, with the copy button under it marked'],
  ].map(([what, more, alt], i) => h('li', {}, h('img', { src: `img/gemini-${i + 1}.jpg?v=1`, alt, loading: 'lazy', width: 900, height: i ? [467, 446, 467][i - 1] : 450 }), h('b', {}, what), ' ', more))),
  h('p', { class: 'gem-if' }, h('b', {}, 'Then come back to this page, '), 'paste the reply and press “Read the reply”. If the page cannot read it, it tells you what to ask Gemini.'),
  h('p', { class: 'small' }, 'These are pictures of the real Gemini, used without signing in. Yours may look a little different.'));
function aiBox({ prompt, draftNo = 1, read, done, how }) {
  const out = h('p', { class: 'say', hidden: true, role: 'alert' });
  const box = h('textarea', { rows: 5, 'aria-label': 'Gemini\'s reply', placeholder: 'Paste Gemini\'s whole reply here' });
  const go = () => { try { const raw = readJSON(box.value); done(read(raw), arr(raw.changes).map(str).filter(Boolean)); } catch (e) { tell(out, 'no', e.message); } };
  return h('div', { class: 'aibox' },
    h('ol', { class: 'ai-steps' },
      h('li', {}, h('b', {}, draftNo > 1 ? `Copy the prompt for draft ${draftNo}. ` : 'Copy the prompt. '), draftNo > 1 ? 'It carries the earlier draft and your feedback.' : 'It carries everything that Gemini needs.',
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small', type: 'button', onclick: e => copy(prompt, e.target) }, 'Copy the prompt')),
        h('details', { class: 'peek' }, h('summary', {}, 'Read the prompt'), h('pre', { class: 'prompt', tabindex: '0' }, prompt))),
      h('li', {}, h('b', {}, 'Paste it into Gemini and send it. '), h('a', { href: 'https://gemini.google.com/app', target: '_blank', rel: 'noopener' }, 'Open Gemini in a new tab')),
      h('li', {}, h('b', {}, 'Copy Gemini\'s reply and paste it here. '), 'It looks like computer code, and that is fine. Use the copy button under the answer.', box,
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small', type: 'button', onclick: go }, 'Read the reply')))),
    out, inGemini(how));
}

/** The teacher's decision on a draft: tick what they checked, then approve, send back or reject. An example shows the decision its teacher took. */
function judge({ ticks, blockers = () => [], gaps = () => '', approveText, onApprove, onBack, onReject, rejectText = 'Reject it' }) {
  if (V.decision) {
    const [how, text] = V.decision;
    return h('div', { class: 'judge' }, how === 'approve' ? h('ul', { class: 'done-list' }, ticks.map(t => h('li', {}, t))) : null,
      h('p', { class: 'decision ' + how }, h('b', {}, how === 'approve' ? '✓ Approved.' : how === 'back' ? 'Sent back to Gemini with this feedback: ' : 'Rejected: '), text ? `“${text}”` : ' It goes into the plan.'));
  }
  const boxes = ticks.map(() => h('input', { type: 'checkbox' })), out = h('p', { class: 'say', hidden: true, role: 'alert' }), stop = h('p', { class: 'say no', hidden: true });
  const fb = h('textarea', { rows: 3, id: 'fb' }), label = h('label', { for: 'fb' }), send = h('button', { class: 'btn', type: 'button' });
  const more = h('div', { class: 'field', hidden: true }, label, fb, h('div', { class: 'tool-row' }, send));
  const ask = (text, button, act, start) => {
    label.textContent = text; send.textContent = button; if (start && !fb.value.trim()) fb.value = start; more.hidden = false; fb.focus();
    send.onclick = () => (fb.value.trim() ? act(fb.value.trim()) : tell(out, 'tip', 'Write a few words in the box first.'));
  };
  const showStop = () => { const s = blockers(); stop.hidden = !s.length; stop.replaceChildren(h('b', {}, 'This draft cannot be approved yet. '), s.join(' '), ' Correct it in the draft, or ask Gemini to change it: the gaps are written into your feedback for you.'); return s; };
  showStop();
  const box = h('div', { class: 'judge' },
    h('p', {}, h('b', {}, 'Tick what you have checked. '), 'These are the things that you answer for.'),
    h('ul', { class: 'ticks-list' }, ticks.map((c, i) => h('li', {}, h('label', {}, boxes[i], h('span', {}, c))))), stop,
    h('div', { class: 'tool-row' },
      h('button', { class: 'btn', type: 'button', onclick: () => {
        if (showStop().length) return tell(out, 'no', 'Put right what is listed above first.'); // checked now, on the draft as it stands
        if (boxes.some(b => !b.checked)) return tell(out, 'tip', 'Tick each check first. If one of them is not true, ask Gemini to change the draft, or reject it.');
        onApprove();
      } }, approveText),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => ask('What should Gemini change? Say it point by point.', 'Send it back to Gemini', onBack, gaps()) }, 'Ask Gemini to change it'),
      h('button', { class: 'btn ghost danger', type: 'button', onclick: () => ask('Why do you reject it? Your reason goes into the record.', rejectText, onReject) }, 'Reject it')),
    more, out);
  /** After an edit the ticks no longer hold, so they are cleared. The feedback stays. */
  box.edited = () => { const had = boxes.some(b => b.checked); boxes.forEach(b => { b.checked = false; }); showStop(); if (had) tell(out, 'tip', 'You changed the draft, so tick the checks again.'); else out.hidden = true; };
  return box;
}
const changesOf = d => (d.changes?.length ? h('div', { class: 'changes' }, h('b', {}, 'What Gemini says it changed'), bullets(d.changes)) : null);

/** A piece of a draft that the teacher can change by typing in it. `draft` is null when the text can no longer change. */
const ed = (obj, key, draft, tag = 'span') => (!draft ? h(tag, {}, String(obj[key] ?? '')) : h(tag, { class: 'ed', contenteditable: 'plaintext-only', spellcheck: 'true', oninput: e => {
  obj[key] = typeof obj[key] === 'number' ? num(e.target.textContent) : e.target.textContent; draft.edited = true; later();
} }, String(obj[key] ?? '')));
const aiEd = (obj, draft, tag) => { const el = ed(obj, 'ai_use', draft, tag); el.classList.add('ai-ed'); if (!obj.ai_use) el.textContent = 'None'; return el; };
const edList = (list, draft, tag = 'ul') => h(tag, {}, list.map((_, i) => ed(list, i, draft, 'li')));
const cells = (row, keys, draft) => keys.map(k => ed(row, k, draft, 'td'));
const table = (heads, rows) => h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map(x => h('th', {}, x)))), h('tbody', {}, rows)));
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

/* ---------- the topics, the questions, and what a lesson builds so far ---------- */
let D = null;
const Q = {};
const F = { q: '' };
const loadTopics = () => (D ? Promise.resolve(D) : fetch('data/sg.json?v=3').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => (D = d)));
const loadQuestions = lv => (Q[lv] ||= fetch(`data/q/sg-${lv}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete Q[lv]; throw e; }));
const OTHER = 'Enrichment';
const strands = t => { const s = (t.syl || []).filter(x => x[0] === 'Pri').map(x => x[2].split(', ')[1].replace(/ \d+$/, '')); return s.length ? [...new Set(s)] : [OTHER]; };
const actKey = (t, q) => `${t.id}:${q.id}`;
const slim = t => ({ id: t.id, title: t.title, unit: t.unit, lv: t.lv, link: t.link, syl: t.syl, story: t.story });
const newPick = q => ({ q, ai: null, mine: {}, route: null, en: null, judged: '' });
const brief = text => { const one = text.split('\n')[0]; return one.length > 130 ? one.slice(0, 130).replace(/\s+\S*$/, '') + ' …' : one; };
/** The part that the site's label says a question builds, and whether that is what this teacher is after. */
const builds = q => (q.think && PART_OF[q.think]) || null;
const wanted = q => (S.goal.length ? S.goal.includes(builds(q)) : !!builds(q));
const yes = p => Object.keys(PARTS).filter(k => p.mine[k] === 'y');
/** The parts that an improvement goes for: the teacher's goal, or else the ones Gemini found easiest to add. */
const aims = p => (S.goal.length ? S.goal : p.ai.easiest_to_add.length ? p.ai.easiest_to_add : ['communication']).slice(0, 3);
/** The teacher's own view, given with one tap before Gemini is asked: a verdict on each goal, or the one part that fits best. */
const firstDone = p => !!p.first && (S.goal.length ? S.goal.every(k => p.first[k]) : !!p.first.pick);
const firstParts = p => (!p.first ? [] : S.goal.length ? S.goal.filter(k => p.first[k]) : p.first.pick && p.first.pick !== 'none' ? [p.first.pick] : []);
/** The parts on which that view and Gemini's verdict differ. The teacher settles each of these by hand. */
const firstDiffers = p => (!p.first || !p.ai ? [] : S.goal.length ? S.goal.filter(k => p.first[k] && p.first[k] !== p.ai.parts[k].verdict)
  : p.first.pick === 'none' ? Object.keys(PARTS).filter(k => p.ai.parts[k].verdict === 'y') : p.first.pick && p.ai.parts[p.first.pick].verdict !== 'y' ? [p.first.pick] : []);
const firstText = p => `Before asking Gemini, you gave your own view of question ${p.q.n} of “${S.topic.title}”: ${S.goal.length ? S.goal.map(k => `${PARTS[k][1].toLowerCase()}, ${VERDICT[p.first[k]].toLowerCase()}`).join('; ') : p.first.pick === 'none' ? 'it builds none of the nine E21CC yet' : `it builds ${PARTS[p.first.pick][1].toLowerCase()} most`}.`;
const undecided = p => Object.keys(PARTS).filter(k => !p.mine[k]);
const suggested = p => ((S.goal.length ? S.goal.every(k => p.mine[k] === 'y') : yes(p).length > 0) ? 'asis' : 'improve');
/** part → what builds it in the plan so far: the approved activities, and the optional "next door" activity. */
function coverage(plan = S) {
  const got = {};
  plan.acts.forEach((a, i) => a.parts.forEach(k => (got[k] ||= []).push('Q' + (i + 1))));
  return got;
}
/** The parts that only the optional "next door" activity works on. They are shown apart, because the lesson must work without it. */
function optionalParts(plan = S) {
  const n = plan.lesson?.setup.nd, got = coverage(plan); if (!(n?.on && n.twin && !n.twin.none)) return [];
  const L = plan.lesson.drafts.length ? cur(plan.lesson).data : null, extra = L ? L.activities.filter(a => a.optional) : [];
  const parts = L ? L.outcomes.filter(o => extra.some(a => a.outcomes.includes(o.id))).flatMap(o => o.parts) : [];
  return [...new Set(parts.length ? parts : ['global'])].filter(k => !got[k]);
}
const uncovered = () => { const got = coverage(); return S.goal.filter(k => !got[k]); };
const coverageView = (plan = S) => { const got = coverage(plan), opt = optionalParts(plan); return h('div', { class: 'cover9', role: 'group', 'aria-label': 'The nine E21CC, and what builds them in this lesson' }, Object.entries(PARTS).map(([k, v]) =>
  h('div', { class: `c9 ${v[0]} ${got[k] ? 'got' : opt.includes(k) ? 'opt' : plan.goal.includes(k) ? 'want' : 'off'}` }, h('b', {}, v[1]), h('span', {}, got[k] ? `✓ ${got[k].join(', ')}` : opt.includes(k) ? 'only in the optional activity' : plan.goal.includes(k) ? 'your goal, not yet' : 'not in this lesson')))); };
const ndKey = n => (n.on && n.twin && !n.twin.none ? `${n.c}:${n.pos}:${n.act}` : '');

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
/** The outcomes that the lesson itself works towards, without its optional activity. */
const coreOf = L => { const core = L.activities.filter(a => !a.optional); return L.outcomes.filter(o => core.some(a => a.outcomes.includes(o.id))); };
/** The activities or sessions whose use of AI goes against the teacher's choice: none at all, or a printed card and no screen. */
const aiClash = (units, mode) => units.filter(u => { const use = none(u.ai_use); return use && !(mode === 'card' && /card|print|paper/i.test(use)); }).map(u => u.id);
const cardWords = L => L.materials.some(m => /ai answer|card.*\bai\b|\bai\b.*card/i.test(m));
const lessonChecks = (L, s, acts) => {
  const core = L.activities.filter(a => !a.optional), extra = L.activities.filter(a => a.optional), nd = s.nd?.on && s.nd.twin && !s.nd.twin.none && s.nd.twin, place = nd && (s.nd.pos === 'first' ? L.activities[0] : L.activities.at(-1));
  const total = core.reduce((n, a) => n + a.minutes, 0), unused = acts.map((_, i) => 'Q' + (i + 1)).filter(q => !core.some(a => a.uses.split(/[^A-Z0-9]+/).includes(q)));
  const nextLO = L.outcomes.filter(o => (o.parts.includes('global') || o.parts.includes('crosscultural')) && extra.some(a => a.outcomes.includes(o.id)) && L.assessments.some(a => ids(a.outcome).includes(o.id)));
  const coreLO = coreOf(L), far = o => o.parts.includes('global') || o.parts.includes('crosscultural');
  const leaning = L.outcomes.filter(o => !coreLO.includes(o) && extra.some(a => a.outcomes.includes(o.id)) && !far(o)).map(o => o.id);
  const parts = [...new Set(acts.flatMap(a => a.parts))], missing = parts.filter(k => !coreLO.some(o => o.parts.includes(k))), ai = aiClash(L.activities, s.ai), hasAi = coreLO.some(o => o.kind === 'ai');
  return planChecks(L, L.activities, 'activity', [
    [total === s.min, false, total === s.min ? `The activities add up to ${s.min} minutes${extra.length ? ', without the optional one' : ''}.` : `The activities add up to ${total} minutes${extra.length ? ' without the optional one' : ''}, and your lesson has ${s.min}.`],
    ...(nd ? [[extra.length === 1 && place.optional, false, extra.length === 1 && place.optional ? `The optional activity about ${nd.country} is there, and it comes ${s.nd.pos}.` : `The plan should have one optional activity about ${nd.country}, placed ${s.nd.pos}.`],
      [nextLO.length > 0, false, nextLO.length ? 'The optional activity has its own outcome for global or cross-cultural literacy, with an assessment.' : 'The optional activity does not work towards an outcome for global or cross-cultural literacy that is also assessed.']] : []),
    [!unused.length, true, unused.length ? `The lesson does not use ${unused.join(', ')}, which you approved. An optional activity does not count, because the lesson must work without it.` : 'Every approved activity is used in the lesson itself.'],
    ...(leaning.length ? [[false, true, `${leaning.join(', ')} is taught only in the optional activity. The lesson must work without that activity, so a main activity has to work towards it too.`]] : []),
    [!missing.length, false, missing.length ? `No outcome of the lesson itself is tagged with ${names(missing)}, which the approved activities build.` : 'Every part that the approved activities build has an outcome in the lesson itself.'],
    ...(s.aiGoal ? [[hasAi, true, hasAi ? 'There is a learning outcome about AI, as you asked.' : 'You asked for a learning outcome about AI, and the lesson itself has none. An outcome that only the optional activity works towards does not count.']] : []),
    ...(s.ai !== 'screen' ? [[!ai.length, true, ai.length ? `${ai.join(', ')} names a use of AI, but you chose ${s.ai === 'card' ? 'a printed card and no screen. In its AI column, write “printed card” or “none”' : 'a lesson without AI. Clear its AI column, or change the activity'}.` : s.ai === 'card' ? 'No activity uses an AI tool on a screen, as you chose.' : 'No activity uses AI, as you chose.']] : []),
    ...(s.ai === 'card' ? [[cardWords(L), false, cardWords(L) ? 'The plan gives the words of the printed “AI answer” card under Prepare.' : 'The plan does not give the words of the printed “AI answer” card. Ask Gemini for them, or write them under Prepare.']] : []),
  ]);
};
const MADE = { size: 'the number of classes or pupils', profile: 'what the pupils are like', where: 'where and when', weeks: 'the number of weeks', saw: 'what you saw when you taught it' };
/** `L` is the approved lesson, and `made` holds what the teacher had typed about the pupils when this draft was asked for. */
const cascadeChecks = (C, s, L, made) => {
  const sum = x => x.steps.reduce((n, y) => n + y.minutes, 0), off = C.sessions.filter(x => sum(x) !== x.minutes), other = C.sessions.filter(x => x.minutes !== s.min).map(x => x.id), noLead = C.sessions.filter(x => !x.led_by.trim()).map(x => x.id), ai = aiClash(C.sessions, s.ai);
  const keep = L ? coreOf(L) : [], has = f => C.outcomes.some(f), noAi = s.ai === 'none' && keep.some(o => o.kind === 'ai');
  const lostParts = [...new Set(keep.flatMap(o => o.parts))].filter(k => !has(o => o.parts.includes(k)));
  const lostKinds = [...new Set(keep.map(o => o.kind))].filter(k => !has(o => o.kind === k) && !(k === 'ai' && noAi) && !(k === '21cc' && lostParts.length));
  const lost = [...lostKinds.map(k => ({ maths: 'a maths outcome', '21cc': 'an E21CC outcome', ai: 'an outcome about AI' })[k]), lostParts.length && `an outcome for ${names(lostParts)}`].filter(Boolean);
  const from = keep.filter(o => lostKinds.includes(o.kind) || o.parts.some(k => lostParts.includes(k))).map(o => o.id);
  const changed = made ? Object.keys(MADE).filter(k => String(made[k] ?? '') !== String(s[k] ?? '')) : [];
  const some = list => list.some(x => x.trim()), keeper = C.assessments.filter(a => !(a.collected_by || '').trim()).map(a => a.id), weeks = C.rollout.some(r => r.what.trim() && r.who.trim());
  return planChecks(C, C.sessions, 'session', [
    ...(L ? [[!lost.length, true, lost.length ? `The cascade plan has lost ${lost.join(' and ')}, which the lesson that you approved has (${from.join(', ')} there). An outcome may be made simpler for these pupils, but not dropped.${lostKinds.includes('ai') && s.ai === 'card' ? ' With a printed card, pupils can still check an “AI answer”.' : ''}` : 'The plan keeps the maths, the E21CC and the AI outcomes of the lesson that you approved.']] : []),
    ...(noAi ? [[true, false, 'You chose sessions without AI, so the lesson\'s outcome about AI is left out of this plan.']] : []),
    [!off.length, true, off.length ? off.map(x => `The steps of ${x.id} add up to ${sum(x)} minutes, but the session has ${x.minutes}.`).join(' ') + ' Change the minutes of a step.' : 'The steps of every session add up to its length.'],
    [!other.length, false, other.length ? `${other.join(', ')} does not last the ${s.min} minutes that you gave for a session.` : `Every session lasts ${s.min} minutes, as you asked.`],
    ...(changed.length ? [[false, false, `You changed ${changed.map(k => MADE[k]).join(' and ')} after this draft was written. Check that the plan still fits, or ask Gemini to change it.`]] : []),
    [!noLead.length, true, noLead.length ? `${noLead.join(', ')} does not say who leads it.` : 'Every session says who leads it.'],
    [some(C.leader_brief.steps) && some(C.leader_brief.ready_when), true, some(C.leader_brief.steps) && some(C.leader_brief.ready_when) ? 'The leaders\' briefing says what happens and when a leader is ready.' : 'The leaders\' briefing is missing, or does not say when a leader is ready.'],
    [some(C.safeguards), true, some(C.safeguards) ? 'The plan has safeguards.' : 'The plan has no safeguards: what leaders must not do, and when they call a teacher.'],
    ...(some(C.safeguards) ? [[C.safeguards.some(x => /teacher|adult/i.test(x)), false, C.safeguards.some(x => /teacher|adult/i.test(x)) ? 'The safeguards mention a teacher. Check that they say when to call one.' : 'No safeguard says when a leader calls a teacher.']] : []),
    [weeks, true, weeks ? 'The rollout says what happens and who does it.' : 'The rollout is missing, or does not say who does what.'],
    [!keeper.length, true, keeper.length ? `${keeper.join(', ')} does not say who keeps the evidence.` : 'Every assessment says who keeps the evidence.'],
    [C.adaptations.length > 0, false, C.adaptations.length ? `Gemini lists ${C.adaptations.length} changes that it made for these pupils.` : 'Gemini lists no change from the approved lesson. Is the plan tailored at all?'],
    ...(s.ai !== 'screen' ? [[!ai.length, true, ai.length ? `${ai.join(', ')} names a use of AI, but you chose ${s.ai === 'card' ? 'a printed card and no screen. In its AI line, write “printed card” or “none”' : 'sessions without AI. Clear its AI line, or change the session'}.` : s.ai === 'card' ? 'No session uses an AI tool on a screen, as you chose.' : 'No session uses AI, as you chose.']] : []),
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
      h('td', {}, ed(a, 'title', d, 'b'), a.optional && h('span', { class: 'tag plain' }, 'Optional'), h('span', { class: 'small block' }, [a.grouping, source(a, acts)].filter(Boolean).join(' · '))), ...cells(a, ['teacher_does', 'pupils_do'], d), h('td', {}, a.outcomes.join(', ')), d ? aiEd(a, d, 'td') : h('td', {}, a.ai_use || 'None')))),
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
      h('h5', {}, `${x.id} · `, ed(x, 'title', d), ` · ${x.minutes} minutes`), h('p', { class: 'small' }, h('b', {}, 'Led by: '), ed(x, 'led_by', d), ` · Towards ${x.outcomes.join(', ')} · AI: `, d ? aiEd(x, d) : x.ai_use || 'None'),
      table(['Min', 'The leader does', 'Pupils do'], x.steps.map(y => h('tr', {}, ...cells(y, ['minutes', 'leader_does', 'pupils_do'], d)))))),
    h('h4', {}, 'Assessments'), assessView(C, d),
    h('h4', {}, 'Rollout'), table(['When', 'What happens', 'Who'], C.rollout.map(r => h('tr', {}, ...cells(r, ['when', 'what', 'who'], d)))),
    h('h4', {}, 'Safeguards'), edList(C.safeguards, d),
    C.unsure && h('p', { class: 'unsure' }, h('b', {}, 'Gemini is not sure about: '), C.unsure));
}

/* ---------- small pieces for the forms ---------- */
const field = (label, el) => h('div', { class: 'field' }, h('label', { for: el.id }, label), el);
function input(obj, key, attrs, after) {
  const el = attrs.options ? h('select', { id: 'f-' + key }, attrs.options.map(([v, text]) => h('option', { value: v }, text))) : attrs.rows ? h('textarea', { id: 'f-' + key, rows: attrs.rows, placeholder: attrs.placeholder }, obj[key]) : h('input', { id: 'f-' + key, type: attrs.type || 'text', value: obj[key], placeholder: attrs.placeholder, min: attrs.min, max: attrs.max });
  if (attrs.options) el.value = String(obj[key]);
  el.addEventListener('input', () => { obj[key] = attrs.type === 'number' || attrs.number ? num(el.value) : el.value; later(); after?.(); });
  return el;
}
const AI_CHOICE = [['card', 'A printed “AI answer” card', 'No screen. You prepare a card with an answer that an AI might give, and pupils check it against their own work.'],
  ['screen', 'An AI tool on the class screen', 'Only you type. Pupils watch and judge the answer. No pupil logs in.'], ['none', 'No AI in this lesson', 'Pupils do not meet AI, and the plan has no outcome about it.']];
const aiPicks = (s, lead, after) => h('div', { class: 'picks c3' }, AI_CHOICE.map(([v, title, text]) => card(s.ai === v, () => { s.ai = v; s.aiFixed = false; after?.(v); save(); render(); }, title, lead ? text.replace('You prepare', 'A teacher prepares').replace('Only you type', 'Only a teacher types').replace('in this lesson', 'in these sessions') : text)));
const aiRule = lv => h('p', { class: 'small' }, lv <= 3 ? 'Primary 1 to 3: MOE does not give these pupils work that needs them to use AI, so no AI tool is used. A printed card still lets them check an “AI answer”. ' : 'Primary 4 to 6: MOE allows AI tools made for education, with a teacher supervising. Here you type and pupils judge, or you use a printed card. ',
  h('a', { href: 'https://www.moe.gov.sg/news/parliamentary-replies/20260506-ai-usage-in-schools', target: '_blank', rel: 'noopener' }, 'MOE\'s reply in Parliament, 6 May 2026'), '. Your school\'s rules come first.');


/* ---------- the same page on another country's site, for the optional "next door" activity ---------- */
const SITES = {};
const loadSite = c => (SITES[c] ||= fetch(`data/${c}.json?v=3`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete SITES[c]; throw e; }));
async function twinOf(c, act) {
  const d = await loadSite(c), t = d.topics.find(x => x.id === act.id);
  if (!t) return { c, country: d.country, site: d.name, none: true };
  const pages = await fetch(`data/q/${c}-${t.lv}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const q = (pages[t.id] || []).find(x => x.id === act.q.id) || null;
  return { c, country: d.country, site: d.name, url: urlOf(c, t.id), title: t.title, story: t.story, q: q && { n: q.n, text: q.text, ...(q.art && { art: q.art }), ...(q.opts && { opts: q.opts }) }, same: !!q && q.text === act.q.text };
}

/* ---------- step 1, Choose: where to start, the topic and one question ---------- */
const goalLine = () => (S.goal.length ? h('p', { class: 'goal-line' }, h('b', {}, 'Your goal: '), partTags(S.goal)) : null);
/** After the page has filled a list that it had to load, an example locks it again. */
const settle = () => { if (DEMO) freeze($('stage')); };
function freeze(el) {
  el.querySelectorAll('button, input, select, textarea').forEach(x => { if (!x.hasAttribute('data-live')) x.disabled = true; });
  el.querySelectorAll('[contenteditable]').forEach(x => x.removeAttribute('contenteditable'));
}

function drawGoal(stage) {
  const toggle = k => { S.goal = S.goal.includes(k) ? S.goal.filter(x => x !== k) : [...S.goal, k].slice(-2); save(); render(); };
  add(stage, h('p', { class: 'lead' }, 'Pick one or two. MOE names three emerging 21st century competencies. Each has three parts, so there are nine to pick from.'),
    Object.entries(GROUPS).map(([g, group]) => h('div', { class: 'group' }, h('h3', {}, group[0]),
      h('div', { class: 'picks c3' }, Object.entries(PARTS).filter(([, v]) => v[0] === g).map(([k, v]) => card(S.goal.includes(k), () => toggle(k), v[1], PLAIN[k]))))));
}
function drawNeed(stage) {
  add(stage, h('p', { class: 'lead' }, 'Pick the one that is most true of your class now.'),
    h('div', { class: 'picks c3' }, Object.keys(PARTS).map(k => card(S.need === k, () => { S.need = k; S.goal = [k]; save(); render(); }, `“${NEEDS[k]}”`))),
    S.need && h('p', { class: 'say ok' }, h('b', {}, 'This is about '), partTags([S.need]), ' ', PLAIN[S.need], ' Next, the page looks for maths questions that build it.'));
}
function drawTopic(stage) {
  const list = h('div', { class: 'picks topics' }), count = h('p', { class: 'count', role: 'status' });
  const search = h('input', { type: 'search', id: 'q', value: F.q, placeholder: 'fractions, area, time, money …', autocomplete: 'off' });
  add(stage, goalLine(),
    h('div', { class: 'chips big', role: 'group', 'aria-label': 'Level' }, [1, 2, 3, 4, 5, 6].map(n => h('button', { type: 'button', 'aria-pressed': String(S.lv === n), onclick: () => { if (S.lv !== n) { S.lv = n; F.q = ''; } save(); render(); } }, 'Primary ' + n))),
    S.lv ? [h('div', { class: 'field' }, h('label', { for: 'q' }, `Search the Primary ${S.lv} topics`), search), count, list]
      : h('p', { class: 'say tip' }, 'Choose your level first. The topics are from SG Maths Thinkers, and each one shows where it sits in the MOE syllabus.'));
  if (!S.lv) return;
  loadTopics().then(d => {
    const n = t => Object.entries(t.tags || {}).filter(([k]) => S.goal.includes(PART_OF[k])).reduce((sum, [, v]) => sum + v.length, 0);
    const labelled = t => [...new Set(Object.keys(t.tags || {}).map(k => PART_OF[k]))];
    const draw = () => {
      const words = F.q.toLowerCase().split(/\s+/).filter(Boolean);
      let ts = d.topics.filter(t => t.lv === S.lv && words.every(w => `${t.title} ${t.unit} ${t.story} ${(t.syl || []).map(s => s[1]).join(' ')}`.toLowerCase().includes(w)));
      if (S.goal.length) ts = [...ts.filter(n), ...ts.filter(t => !n(t))];
      if (DEMO) ts = [...ts.filter(t => t.id === S.topic.id), ...ts.filter(t => t.id !== S.topic.id).slice(0, 3)];
      count.textContent = DEMO ? 'The first few topics of the level are shown here.' : `${ts.length} topics${S.goal.length ? `. Those with a question that is ready for ${names(S.goal)} come first.` : ''}`;
      list.innerHTML = '';
      add(list, ts.map(t => { const on = S.topic?.id === t.id; return card(on, () => { if (!on) { S.topic = slim(t); S.pick = null; } save(); render(); }, t.title, `${t.unit} · MOE syllabus: ${t.syl?.length ? t.syl.map(s => s[1]).join('; ') : 'enrichment, in none of the syllabuses'}`,
        [S.goal.length ? h('span', { class: n(t) ? 'ready' : 'notyet' }, n(t) ? `${n(t)} question${n(t) > 1 ? 's' : ''} ready for ${names(S.goal)}` : 'None ready yet. One can be improved.') : labelled(t).length ? partTags(labelled(t)) : null, on && h('span', { class: 'story' }, t.story)]); }),
      !ts.length && h('p', { class: 'note-box' }, 'No topic matches. Try fewer words.'));
      settle();
    };
    let wait; search.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { F.q = search.value; draw(); }, 150); });
    draw();
  }).catch(() => { count.textContent = 'The topics did not load. Check the connection and reload the page.'; });
}
function drawQuestion(stage) {
  const t = S.topic, box = h('div', {}, h('p', { class: 'small' }, 'Loading the questions …'));
  add(stage, h('p', {}, h('b', {}, `Primary ${t.lv} · ${t.title}. `), h('a', { href: `../../mathsg/#/t/${t.id}`, target: '_blank', rel: 'noopener' }, 'Open the page on SG Maths Thinkers'), ' to see its drawings.'), goalLine(), box);
  loadQuestions(t.lv).then(pages => {
    const qs = pages[t.id] || [], has = qs.filter(wanted), rest = qs.filter(q => !wanted(q));
    const one = q => {
      const on = S.pick?.q.id === q.id, used = !DEMO && S.acts.some(a => a.key === actKey(t, q));
      return h('div', { class: 'qpick' + (on ? ' on' : '') }, h('p', { class: 'q-meta' }, h('b', {}, `Question ${q.n}`), ` · ${DIFFICULTY[q.lv]} `, builds(q) && partTags([builds(q)])),
        h('p', { class: 'q-text' }, on ? q.text : brief(q.text)), on && q.art && h('p', { class: 'small' }, h('b', {}, 'Drawing on the page: '), q.art), on && q.opts && h('ol', { class: 'q-opts', type: 'A' }, q.opts.map(o => h('li', {}, o))),
        used ? h('p', { class: 'in-plan' }, '✓ In your lesson') : h('button', { class: on ? 'btn small' : 'btn small ghost', type: 'button', 'aria-pressed': String(on), onclick: () => { if (!on) S.pick = newPick(q); save(); render(); } }, on ? '✓ Chosen' : `Choose question ${q.n}`));
    };
    box.innerHTML = '';
    if (!qs.length) return box.append(h('p', { class: 'say tip' }, 'This page has no practice questions. Go back and choose another topic.'));
    add(box,
      h('div', { class: 'sorted yes' }, h('h3', {}, `Ready: ${has.length} of ${qs.length} already build ${S.goal.length ? names(S.goal) : 'an E21CC'}`),
        h('p', { class: 'small' }, has.length ? 'This is by the labels on the site. They were written with AI and no teacher has checked them, so Gemini and you check the question next.' : 'By the labels on the site, none does yet.'), has.map(one)),
      h('div', { class: 'sorted no' }, h('h3', {}, `Not yet: ${rest.length} that Gemini can help you improve`),
        h('p', { class: 'small' }, 'They are on your topic, so they are good places to bring an E21CC in.'), rest.map(one)));
    settle();
  }).catch(() => { box.innerHTML = ''; box.append(h('p', { class: 'say no' }, 'The questions did not load. Check the connection, go back and choose the topic again.')); });
}

/* ---------- step 2, Check: Gemini judges the question, then the teacher does ---------- */
const FIRST_HINT = { y: 'A pupil cannot answer without it.', p: 'It helps, but a pupil can answer without it.', n: 'A pupil can answer without it.' };
function drawCheckFirst(stage) {
  const p = S.pick, f = p.first || {}, fixed = !!p.ai && !DEMO;
  const tap = (k, v) => { p.first = { ...f, [k]: v }; save(); render(); };
  add(stage, questionCard(S.topic, p.q, true),
    h('p', { class: 'lead' }, 'Gemini has not seen the question yet. Say what you think first, with one tap. Your view is kept beside Gemini\'s verdict, and there is no wrong answer here.'),
    S.goal.length ? S.goal.map(k => h('div', { class: 'field' }, h('span', {}, h('b', {}, PARTS[k][1]), `. ${PLAIN[k]} Does a pupil have to do this to answer the question?`),
      h('div', { class: 'picks c3' }, Object.entries(VERDICT).map(([v, text]) => card(f[k] === v, () => tap(k, v), text, FIRST_HINT[v])))))
      : h('div', { class: 'field' }, h('span', {}, 'Which one of the nine E21CC does a pupil have to use most to answer this question?'),
        h('div', { class: 'picks c3' }, Object.entries(PARTS).map(([k, v]) => card(f.pick === k, () => tap('pick', k), v[1], PLAIN[k])), card(f.pick === 'none', () => tap('pick', 'none'), 'None of them yet', 'A pupil can answer with the maths alone.'))),
    fixed && h('p', { class: 'say tip' }, 'Gemini\'s reply is in, so your first view can no longer change. You settle any difference on the next screens.'));
  if (fixed) freeze(stage);
}
function drawCheckAi(stage) {
  const p = S.pick;
  add(stage, questionCard(S.topic, p.q, true),
    jobs('It judges the question against the nine E21CC, with a reason for each, and suggests three ways to improve it.', 'You carry the prompt to Gemini and bring its reply back. On the next screen you set it beside your own view and judge it.'),
    p.ai && h('p', { class: 'say ok' }, h('b', {}, 'Gemini\'s reply is in. '), DEMO ? 'In this example it was written in advance.' : 'Press Next to judge it. To use another reply, paste it below.'),
    aiBox({ prompt: checkPrompt(SG, S.topic, p.q, S.goal), how: DEMO, read: READ.check, done: data => {
      p.ai = data; const differ = firstDiffers(p); p.mine = Object.fromEntries(Object.keys(PARTS).filter(k => !differ.includes(k)).map(k => [k, data.parts[k].verdict])); p.route = differ.length ? null : suggested(p); p.en = null; p.judged = ''; p.solved = false;
      note('ai', 'check', `Gemini judged question ${p.q.n} of “${S.topic.title}” against the nine E21CC, and suggested ${data.ideas.length} ideas.`); go('check-me');
    } }));
}
function drawCheckMe(stage) {
  const p = S.pick, ai = p.ai.parts, order = [...S.goal, ...Object.keys(PARTS).filter(k => !S.goal.includes(k))], y = yes(p);
  const set = (k, v) => { p.mine[k] = v; if (!undecided(p).length && !p.route) p.route = suggested(p); if (!yes(p).length && p.route === 'asis') p.route = 'improve'; save(); render(); };
  const mine = firstParts(p), differ = firstDiffers(p), open = undecided(p), who = DEMO ? 'The teacher' : 'You', whose = DEMO ? 'the teacher\'s' : 'your';
  const firstOf = k => (S.goal.length ? VERDICT[p.first[k]] : 'Yes, it fits best');
  const asis = card(p.route === 'asis', () => { p.route = 'asis'; save(); render(); }, 'Use it as it is', y.length ? 'It goes into your lesson unchanged.' : 'Not open: by your judgement it builds no E21CC yet.');
  asis.disabled = !y.length || open.length > 0;
  const better = card(p.route === 'improve', () => { p.route = 'improve'; save(); render(); }, y.length ? 'Make it stronger with Gemini' : 'Improve it with Gemini', `Gemini has three ideas for ${names(aims(p))}.`);
  better.disabled = open.length > 0;
  add(stage, questionCard(S.topic, p.q, true),
    p.first && (differ.length ? h('p', { class: 'say tip' }, h('b', {}, `${who} and Gemini differ on ${names(differ)}. `), DEMO ? 'The teacher reads Gemini\'s reason for it, and then decides.' : open.length ? 'Read Gemini\'s reason for it below, then tap your decision. Either of you may be right.' : 'You have decided. Your decision stands.')
      : h('p', { class: 'say ok' }, h('b', {}, p.first.pick === 'none' ? `${who} thought it builds none of the nine yet, and Gemini finds none that it builds fully. ` : `${DEMO ? 'The teacher\'s' : 'Your'} first view and Gemini's verdict agree on ${names(mine)}. `), 'Read the other lines too, and change any that is wrong.')),
    h('div', { class: 'vtable' },
      h('div', { class: 'vhead' }, h('p', { class: 'ai' }, badge('ai'), 'Gemini says'), h('p', { class: 'me' }, badge('me'), DEMO ? 'The teacher says' : 'You say')),
      order.map(k => h('div', { class: 'vrow' + (S.goal.includes(k) ? ' goal' : '') },
        h('div', { class: 'v-ai' }, h('b', {}, PARTS[k][1]), S.goal.includes(k) && h('span', { class: 'tag plain' }, DEMO ? 'the goal' : 'your goal'), h('span', { class: 'block' }, h('span', { class: 'badge ai narrow' }, 'AI'), h('b', {}, `${VERDICT[ai[k].verdict]}. `), ai[k].reason)),
        h('div', { class: 'vmine' + (p.mine[k] ? '' : ' open'), role: 'group', 'aria-label': `Your judgement: ${PARTS[k][1]}` }, h('span', { class: 'badge me narrow' }, 'YOU'), Object.entries(VERDICT).map(([v, text]) => h('button', { type: 'button', 'aria-pressed': String(p.mine[k] === v), onclick: () => set(k, v) }, text)),
          (mine.includes(k) || differ.includes(k)) && h('span', { class: 'small block' }, differ.includes(k) && p.first.pick === 'none' ? `${whose[0].toUpperCase() + whose.slice(1)} first view: none of the nine.` : `${whose[0].toUpperCase() + whose.slice(1)} first view: ${firstOf(k)}.`, !p.mine[k] && ' Decide now.'),
          p.mine[k] && p.mine[k] !== ai[k].verdict && h('span', { class: 'small block' }, `Changed from ${VERDICT[ai[k].verdict]}.`))))),
    h('p', { class: 'small' }, 'A part counts only if a pupil has to use it to answer. A place, a name or a festival in the background does not count. Where you and Gemini differ, your judgement stands.',
      p.ai.cannot_tell ? ` Gemini could not tell: ${p.ai.cannot_tell}` : ''),
    lane('me', y.length ? ['By this judgement, the question builds ', partTags(y)] : 'By this judgement, the question builds none of the nine yet',
      h('div', { class: 'picks c2' }, asis, better),
      p.route === 'asis' && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!p.solved, onchange: e => { p.solved = e.target.checked; save(); render(); } }),
        h('span', {}, 'I worked the question out myself, and the answer on the site holds. ', h('span', { class: 'small' }, 'The answer is under the question above. No draft from Gemini follows on this route, so this check is yours.')))));
}

function activity(t, q, how, parts, task, asked) { return { key: actKey(t, q), id: t.id, title: t.title, unit: t.unit, lv: t.lv, year: SG.year, q, how, parts, ...(task && { task }), by: S.who || 'the teacher', at: now(), asked }; }
function ensureLesson() {
  const lv = S.acts[0].lv;
  S.lesson ||= { ...product(), status: null, setup: { lv, cls: '', min: 60, know: '', ai: lv <= 3 ? 'card' : 'screen', aiGoal: true, nd: { on: false, c: 'my', pos: 'last', act: 0, twin: null } } };
  if (S.lesson.setup.nd.act >= S.acts.length) { S.lesson.setup.nd.act = 0; S.lesson.setup.nd.twin = null; }
}
function addActivity(p, how, parts, task) {
  S.acts.push(activity(S.topic, p.q, how, parts, task, true));
  note('me', how === 'enabled' ? 'improve' : 'check', how === 'enabled' ? `You approved the task “${task.title}”. It went into the lesson.` : `You put question ${p.q.n} of “${S.topic.title}” into the lesson as it is.`);
  if (S.lesson?.status === 'approved') { S.lesson.status = null; if (S.cascade) { S.cascade.status = null; S.cascade.stale = true; } note('me', 'lesson', 'The lesson plan was reopened, because a question was added after it was approved.'); }
  S.pick = null; ensureLesson(); go('class');
}

/* ---------- step 3, Improve: the teacher picks an idea, Gemini writes the task, the teacher judges it ---------- */
function drawIdea(stage) {
  const p = S.pick, en = p.en, ideas = en.sets.length ? en.sets.at(-1) : p.ai.ideas, same = i => en.idea && en.idea.n === i;
  const choose = idea => { en.idea = idea; en.task = product(); if (idea.parts?.length) en.targets = idea.parts.slice(0, 3); note('me', 'improve', idea.n === 'own' ? `You chose your own idea: “${idea.change}”` : `You chose the idea “${idea.title}”.`); save(); render(); };
  const own = h('textarea', { rows: 2, id: 'own', placeholder: 'For example: pupils plan the queue for our canteen stall, and explain the rule to Primary 2.' });
  const wrong = h('textarea', { rows: 2, id: 'wrong', placeholder: 'For example: too long for one period. Give ideas that pairs can do in ten minutes.' });
  const out = h('p', { class: 'say', hidden: true, role: 'alert' }), slot = h('div');
  add(stage, questionCard(S.topic, p.q, false),
    lane('ai', `Gemini's three ideas${en.sets.length ? ` (set ${en.sets.length + 1})` : ''}`, h('p', { class: 'small' }, 'They aim at ', partTags(en.targets), '. Gemini has not written the task yet.'),
      h('div', { class: 'ideas' }, ideas.map((idea, i) => h('div', { class: 'idea-card' + (same(i) ? ' chosen' : '') }, h('h4', {}, `${i + 1} · ${idea.title}`), partTags(idea.parts), h('p', {}, idea.change),
        h('p', { class: 'small' }, h('b', {}, 'Pupils: '), idea.pupils_do), idea.watch_out && h('p', { class: 'small' }, h('b', {}, 'Watch out: '), idea.watch_out),
        h('button', { class: same(i) ? 'btn small' : 'btn small ghost', type: 'button', 'aria-pressed': String(!!same(i)), onclick: () => { if (!same(i)) choose({ ...idea, n: i }); } }, same(i) ? '✓ Chosen' : `Choose idea ${i + 1}`))))),
    en.idea?.n === 'own' && h('p', { class: 'say ok' }, h('b', {}, 'Your own idea is chosen: '), en.idea.change),
    !DEMO && h('details', { class: 'peek' }, h('summary', {}, 'None of these fit? Use your own idea, or ask Gemini for others'),
      h('div', { class: 'field' }, h('label', { for: 'own' }, 'Your own idea'), own,
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small ghost', type: 'button', onclick: () => (own.value.trim() ? choose({ n: 'own', title: '', change: own.value.trim(), pupils_do: '', parts: en.targets }) : tell(out, 'tip', 'Write your idea first.')) }, 'Use my idea'))),
      h('div', { class: 'field' }, h('label', { for: 'wrong' }, 'Or say what was wrong with these ideas, and ask Gemini for three others'), wrong,
        h('div', { class: 'tool-row' }, h('button', { class: 'btn small ghost', type: 'button', onclick: () => {
          if (!wrong.value.trim()) return tell(out, 'tip', 'Say what was wrong with the ideas first.');
          out.hidden = true; slot.innerHTML = '';
          slot.append(aiBox({ prompt: ideasPrompt(SG, S.topic, p.q, { final: p.mine, targets: en.targets, note: `What was wrong with your earlier ideas: ${wrong.value.trim()}` }), read: READ.ideas,
            done: data => { en.sets.push(data.ideas); en.idea = null; en.task = product(); note('me', 'improve', `You asked for other ideas: “${wrong.value.trim()}”`); note('ai', 'improve', `Gemini suggested ${data.ideas.length} other ideas.`); save(); render(true); } }));
        } }, 'Make the prompt for other ideas'))), slot, out));
}
/** Cards that are cut apart, so that each pupil holds only their own piece of the task. */
const cardsView = (cards, d) => (cards?.length ? h('div', { class: 'cut' }, h('p', { class: 'small' }, h('b', {}, 'Cards to cut apart. '), 'Each pupil gets one card and keeps it hidden. No pupil sees both.'),
  h('div', { class: 'cut-row' }, cards.map(c => h('div', { class: 'cut-card' }, h('b', {}, 'Only for ', ed(c, 'for', d)), ed(c, 'text', d, 'p'))))) : null);
const sheet = (t, d) => h('div', { class: 'sheet task' }, ed(t, 'title', d, 'h4'), partTags(t.parts),
  h('h5', {}, 'For pupils'), ed(t, 'for_pupils', d, 'p'), cardsView(t.cards, d), h('h5', {}, 'Answer'), ed(t, 'answer', d, 'p'),
  h('h5', {}, 'Working'), h('ol', {}, t.working.map((w, i) => { const li = ed(t.working, i, d, 'li'); if (V.slip && w.includes(V.slip)) { li.className = 'slip'; li.append(h('b', {}, ' ✗ This is the slip.')); } return li; })),
  h('h5', {}, 'Checked a second way'), ed(t, 'second_check', d, 'p'),
  t.good_answer_has.length ? [h('h5', {}, 'A good answer has'), edList(t.good_answer_has, d)] : null,
  h('h5', {}, 'Listen for'), ed(t, 'listen_for', d, 'p'), h('h5', {}, 'Follow-up question'), ed(t, 'follow_up', d, 'p'),
  t.unsure && h('p', { class: 'unsure' }, h('b', {}, 'Gemini is not sure about: '), t.unsure));
function drawTaskMe(stage) {
  const p = S.pick, en = p.en, P = en.task, n = V.draft ?? P.drafts.length - 1, d = P.drafts[n], t = d.data.task, parts = t.parts.length ? t.parts : en.targets;
  const paper = sheet(t, DEMO ? null : d);
  const box = judge({ approveText: 'Approve the task', rejectText: 'Reject it and choose another idea',
    ticks: ['I worked out the answer myself, and it matches.', `A pupil cannot answer it without ${names(parts)}.`, `The words and the numbers suit Primary ${S.topic.lv}, and no real pupil is named.`],
    blockers: () => [!t.for_pupils.trim() && 'The task for pupils is empty.', !t.answer.trim() && 'The answer is empty.'].filter(Boolean),
    onApprove: () => { if (d.edited) note('me', 'improve', 'You edited Gemini\'s draft of the task before approving it.'); addActivity(p, 'enabled', parts, t); },
    onBack: fb => { P.pending = { feedback: fb }; note('me', 'improve', `You sent draft ${P.drafts.length} of the task back: “${fb}”`); go('task-ai'); },
    onReject: why => { note('me', 'improve', `You rejected the task “${t.title}”: “${why}”`); en.idea = null; en.task = product(); go('idea'); } });
  paper.addEventListener?.('input', () => box.edited?.());
  add(stage, lane('ai', `Gemini's draft ${n + 1} of the task`, changesOf(d), !DEMO && h('p', { class: 'small' }, 'You can type in the draft to change its words.'), paper), lane('me', null, box));
}

/* ---------- a draft from Gemini, for the task, the lesson plan and the cascade plan ---------- */
const reachSig = () => { const s = S.cascade.setup; return [s.who, s.levels.join(), s.min, s.ai, s.taught].join('|'); };
const sig = () => { const s = S.lesson.setup; return [S.acts.map(a => a.key + a.at).join(), ndKey(s.nd), s.lv, s.min, s.ai, s.aiGoal].join('|'); };
const DRAFT = {
  task: () => { const p = S.pick, en = p.en, brief = () => taskPrompt(SG, S.topic, p.q, { idea: en.idea, targets: en.targets }); return { P: en.task, step: 'improve', what: 'task', to: 'task-me', top: questionCard(S.topic, p.q, false),
    ai: 'It writes the idea you chose as a task for pupils, with the answer, the working and a second check.', me: 'You carry the prompt over and bring the reply back. Then you work out the maths yourself and judge the task.',
    brief, earlier: () => cur(en.task).data, read: READ.task, keep: data => data, name: data => `“${data.task.title}”` }; },
  lesson: () => { const P = S.lesson, s = P.setup, nd = s.nd.on && s.nd.twin && !s.nd.twin.none; return { P, step: 'lesson', what: 'lesson plan', to: 'lesson-me',
    ai: 'It drafts the learning outcomes, the activities and the assessments around your question.', me: 'You carry the prompt over and bring the reply back. Then you judge the plan.',
    brief: () => lessonPrompt(SG, S.acts, { ...s, nd: nd ? s.nd : null }), earlier: () => ({ lesson: cur(P).data }), read: READ.lesson, keep: data => data.lesson, name: data => `“${data.lesson.title}”`,
    stale: () => (P.sig && P.sig !== sig() ? 'You changed the class or the questions after this draft was written, so it needs a new draft.' : ''), onDraft: () => { P.sig = sig(); } }; },
  cascade: () => { const P = S.cascade, s = P.setup, L = cur(S.lesson).data, n0 = S.lesson.setup.nd, twin = n0?.on && n0.twin?.q && L.activities.some(a => a.optional) ? n0.twin : null; return { P, step: 'cascade', what: 'cascade plan', to: 'cascade-me',
    ai: 'It adapts your approved lesson for the pupils and the leaders that you described.', me: 'You carry the prompt over and bring the reply back. Then you judge the plan.',
    brief: () => cascadePrompt(SG, L, s, S.acts, twin), earlier: () => ({ cascade: cur(P).data }), read: READ.cascade, keep: data => data.cascade, name: data => `“${data.cascade.title}”`,
    stale: () => (P.stale ? 'The lesson plan was reopened after this draft was written, so it needs a new draft.' : P.madeFor && P.madeFor !== reachSig() ? 'You changed the leaders, the levels or the use of AI after this draft was written, so it needs a new draft.' : ''), onDraft: () => { P.stale = false; P.madeFor = reachSig(); P.madeWith = Object.fromEntries(Object.keys(MADE).map(k => [k, s[k]])); } }; },
};
function drawDraftAi(stage, o) {
  if (DEMO) { const n = V.draft ?? 0;
    return void add(stage, o.top, jobs(o.ai, o.me), V.fb && h('p', { class: 'say tip' }, h('b', {}, 'The feedback goes with the prompt: '), V.fb),
      h('p', { class: 'say ok' }, h('b', {}, `Gemini's reply is in. `), 'It is on the next screen.'), aiBox({ prompt: n ? revisePrompt(o.brief(), o.P.drafts[n - 1].data, V.fb) : o.brief(), draftNo: n + 1, read: o.read, done: () => {} })); }
  const P = o.P, redo = P.pending, stale = o.stale?.() || '', have = P.drafts.length > 0 && !redo;
  add(stage, o.top, jobs(o.ai, o.me),
    redo && h('p', { class: 'say tip' }, h('b', {}, 'Your feedback goes with the prompt: '), redo.feedback),
    have && (stale ? h('p', { class: 'say tip' }, stale) : h('p', { class: 'say ok' }, h('b', {}, `Draft ${P.drafts.length} is in. `), 'Press Next to judge it. To change it, ask Gemini on the next screen.')),
    (!have || stale) && aiBox({ prompt: redo ? revisePrompt(o.brief(), o.earlier(), redo.feedback) : o.brief(), draftNo: redo ? P.drafts.length + 1 : 1, read: o.read, done: (data, changes) => {
      P.drafts.push({ data: o.keep(data), at: now(), changes }); P.pending = null; o.onDraft?.(); note('ai', o.step, `Gemini wrote draft ${P.drafts.length} of the ${o.what} ${o.name(data)}.`); go(o.to);
    } }));
}

/* ---------- step 4, Lesson plan ---------- */
/** When the level changes, Primary 1 to 3 goes from an AI tool on the screen to a printed card. The teacher can still choose otherwise. */
function fixAi(s, lv, step) {
  s.aiFixed = false; if (lv > 3 || s.ai !== 'screen') return;
  s.ai = 'card'; s.aiFixed = true; note('me', step, `The ${step} plan now reaches Primary ${lv}, so the page changed the AI tool on the screen to a printed “AI answer” card.`);
}
const fixedNote = s => s.aiFixed && s.ai === 'card' && h('p', { class: 'say tip' }, 'The AI tool on the screen was changed to a printed “AI answer” card, because the plan now reaches Primary 1 to 3.');
function drawClass(stage) {
  ensureLesson();
  const P = S.lesson, s = P.setup, locked = P.status === 'approved';
  add(stage, locked && !DEMO && h('p', { class: 'say tip' }, 'The lesson plan is approved. To change these details, go on to the lesson plan and reopen it.'),
    h('h3', {}, S.acts.length > 1 ? 'The lesson is built on these questions' : 'The lesson is built on this question'),
    h('ol', { class: 'basket' }, S.acts.map((a, i) => h('li', {}, h('div', {}, h('b', {}, `Q${i + 1} · ${a.how === 'enabled' ? `“${a.task.title}”` : `Question ${a.q.n} of “${a.title}”`}`),
      h('span', { class: 'small block' }, a.how === 'enabled' ? `Improved with Gemini from question ${a.q.n} of “${a.title}”, and approved by ${DEMO ? 'the teacher' : 'you'}` : `Used as it is, after Gemini's check and ${DEMO ? 'the teacher\'s' : 'your'} judgement`), partTags(a.parts)),
      !locked && !DEMO && h('button', { class: 'btn small ghost', type: 'button', 'aria-label': `Remove Q${i + 1}`, onclick: () => { note('me', 'lesson', `You took Q${i + 1} out of the lesson.`); S.acts.splice(i, 1); if (s.nd.act === i) { s.nd.act = 0; s.nd.twin = null; } else if (s.nd.act > i) s.nd.act--; if (!S.acts.length) { S.lesson = null; S.cascade = null; return go('question'); } ensureLesson(); save(); render(); } }, 'Remove')))),
    !locked && !DEMO && h('p', { class: 'small' }, h('button', { class: 'linkish', type: 'button', onclick: () => go('question') }, 'Add another question'), ' if you want the same lesson to build more of the nine E21CC.'),
    h('div', { class: 'grid g2 tight' }, field('Level', input(s, 'lv', { number: true, options: [1, 2, 3, 4, 5, 6].map(n => [n, 'Primary ' + n]) }, () => { fixAi(s, s.lv, 'lesson'); save(); render(); })), field('Length of the lesson, in minutes', input(s, 'min', { type: 'number', min: 15, max: 120 }))),
    field('What your pupils already know, and what they find hard (optional, no names)', input(s, 'know', { rows: 2, placeholder: 'For example: they can add durations, but many stop after the first step.' })),
    h('div', { class: 'field' }, h('span', {}, 'How pupils meet AI in the lesson'), aiPicks(s, false, v => { s.aiGoal = v !== 'none'; })), aiRule(s.lv), fixedNote(s),
    s.ai !== 'none' && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: s.aiGoal, onchange: e => { s.aiGoal = e.target.checked; save(); } }), h('span', {}, 'Include one learning outcome about AI, such as checking an answer that sounds sure')));
  if (locked) freeze(stage);
}
function drawNextdoor(stage) {
  const s = S.lesson.setup, n = s.nd, act = S.acts[n.act] || S.acts[0], box = h('div', { class: 'twin-card' }), locked = S.lesson.status === 'approved';
  const set = (k, v) => { if (n[k] === v) return; n[k] = v; if (k !== 'pos') n.twin = null; save(); render(); };
  const chips = (label, k, options) => h('div', { class: 'chips', role: 'group', 'aria-label': label }, h('span', {}, label), options.map(([v, text]) => h('button', { type: 'button', 'aria-pressed': String(n[k] === v), onclick: () => set(k, v) }, text)));
  add(stage, h('p', { class: 'lead' }, 'Pupils in the other ASEAN countries meet the same maths in their own setting. One short activity, first or last, lets your pupils see how. The lesson also works without it.'),
    h('div', { class: 'picks c2' }, card(!n.on, () => set('on', false), 'Not this time', 'The lesson has no such activity.'), card(n.on, () => set('on', true), 'Yes, add it', 'It takes 5 to 10 minutes and builds global literacy.')),
    n.on && [chips('Country', 'c', Object.entries(COUNTRIES).filter(([k]) => k !== 'sg')), chips('Place it', 'pos', [['first', 'First, to open the lesson'], ['last', 'Last, to close the lesson']]),
      S.acts.length > 1 && chips('Compare with', 'act', S.acts.map((a, i) => [i, `Q${i + 1}`])), box]);
  if (locked) freeze(stage);
  if (!n.on) return;
  const show = t => {
    box.innerHTML = '';
    if (t.none) return box.append(h('p', { class: 'say tip' }, `${t.site} has no page on this topic. Choose another country.`));
    add(box, h('p', { class: 'small' }, h('b', {}, `${t.country}: `), h('a', { href: `../../math${t.c}/#/t/${act.id}`, target: '_blank', rel: 'noopener' }, `“${t.title}” on ${t.site}`)),
      t.q ? h('p', { class: 'q-text' }, h('b', {}, `Question ${t.q.n}: `), t.q.text) : h('p', {}, t.story), t.q?.opts && h('ol', { class: 'q-opts', type: 'A' }, t.q.opts.map(o => h('li', {}, o))),
      t.same && h('p', { class: 'say tip' }, `On ${t.site} this question is word for word the same as Singapore's, so there is little to compare. Try another country.`),
      h('p', { class: 'small' }, 'This question comes from that country\'s page on the Maths Thinkers sites. Gemini did not write it for this plan. You can switch the country as often as you like.'));
  };
  if (n.twin && n.twin.c === n.c) return show(n.twin);
  box.append(h('p', { class: 'small' }, 'Loading the page from that country …'));
  twinOf(n.c, act).then(t => { n.twin = t; save(); if (!DEMO && !HOME && S.at === 'nextdoor') render(); }).catch(() => { box.innerHTML = ''; box.append(h('p', { class: 'say no' }, 'That country\'s page did not load. Check the connection and choose the country again.')); });
}
/** The screen on which the teacher judges a plan. `o` says which plan, how to show it and what the page checks. */
function drawPlanMe(stage, o) {
  const P = o.P, n = V.draft ?? P.drafts.length - 1, d = P.drafts[n], done = P.status === 'approved' && !DEMO, live = !DEMO && !done;
  const old = (!DEMO && o.stale?.()) || '', checks = () => o.checks(d.data), failed = () => checks().filter(c => !c[0]);
  const view = h('div', {}, o.view(d.data, live ? d : null)), panel = h('div');
  const drawPanel = () => { panel.innerHTML = ''; add(panel, checksView(checks(), d.data, o.units(d.data), o.unitWord, true)); };
  const box = !done && judge({ approveText: `Approve the ${o.what}`, rejectText: 'Reject it and start again', ticks: o.ticks,
    blockers: () => [old, ...failed().filter(c => c[1]).map(c => c[2])].filter(Boolean), gaps: () => failed().map(c => c[2]).join('\n'),
    onApprove: () => { if (d.edited) note('me', o.step, `You edited draft ${P.drafts.length} of the ${o.what} before approving it.`); P.status = 'approved'; P.by = S.who || 'the teacher'; P.at = now(); note('me', o.step, `You approved the ${o.what} “${d.data.title}” (draft ${P.drafts.length}).`); o.onApprove?.(); go(o.next); },
    onBack: fb => { P.pending = { feedback: fb }; note('me', o.step, `You sent draft ${P.drafts.length} of the ${o.what} back: “${fb}”`); go(o.step + '-ai'); },
    onReject: why => { note('me', o.step, `You rejected the ${o.what} after ${P.drafts.length} draft${P.drafts.length > 1 ? 's' : ''}: “${why}”`); P.drafts = []; P.pending = null; go(o.step + '-ai'); } });
  drawPanel(); view.addEventListener('input', () => { drawPanel(); box?.edited?.(); });
  let armed = false;
  add(stage, done && h('div', { class: 'verdict-box yes' }, h('p', {}, h('b', {}, `✓ You approved this ${o.what}, ${day(P.at)}. `), 'Press Next to go on.'),
    h('button', { class: 'btn small ghost', type: 'button', onclick: e => { if (o.reopenWarn?.() && !armed) { armed = true; e.target.textContent = o.reopenWarn(); return; } P.status = null; o.onReopen?.(); note('me', o.step, `You reopened the ${o.what}.`); save(); render(); } }, 'Reopen it to change it')),
    lane('ai', `Gemini's draft ${n + 1} of the ${o.what}`, changesOf(d), live && h('p', { class: 'small' }, 'You can type in the draft to change its words. To change more, ask Gemini.'), view),
    lane('page', `Does every learning outcome have ${o.unitWord === 'activity' ? 'an activity' : 'a session'} and an assessment?`, panel,
      h('p', { class: 'small' }, 'The page checks the structure only. It cannot check the maths, the fit to pupils, or whether an assessment really shows its outcome. Those are for the teacher to judge.'), o.extra?.()),
    box && lane('me', null, box));
}
function ensureCascade() {
  const lv = S.lesson.setup.lv, ai = S.lesson.setup.ai;
  S.cascade ||= { ...product(), status: null, setup: { who: 'teachers', levels: [lv], size: '', profile: '', min: 30, where: 'maths periods', weeks: 4, ai: lv <= 3 && ai === 'screen' ? 'card' : ai, taught: 'no', saw: '' } };
  S.cascade.setup.taught ||= 'no'; S.cascade.setup.saw ??= '';
}
const JUDGE = {
  lesson: () => { const P = S.lesson, s = P.setup, nd = s.nd.on && s.nd.twin && !s.nd.twin.none ? s.nd.twin : null, got = Object.keys(coverage()).length; return { P, step: 'lesson', what: 'lesson plan', unitWord: 'activity', next: 'reach',
    view: (L, d) => lessonView(L, d, S.acts), units: L => L.activities, checks: L => lessonChecks(L, s, S.acts), onApprove: ensureCascade,
    extra: () => [h('p', { class: 'small' }, h('b', {}, `This lesson builds ${got} of the nine E21CC. `), optionalParts().length ? `The optional activity adds ${names(optionalParts())}, which is shown apart because the lesson must work without it. ` : '', 'Another question from the topic can add more.'), coverageView()],
    reopenWarn: () => (S.cascade?.drafts.length ? 'Tap again: the cascade plan will need a new draft' : ''), onReopen: () => { if (S.cascade) { S.cascade.status = null; if (S.cascade.drafts.length) S.cascade.stale = true; } },
    ticks: ['Each outcome is something I can see or hear from my pupils in this lesson.', 'The activities fit my pupils and the time, and the question and its answer are unchanged.', 'The use of AI follows MOE\'s rule for this level and my school\'s rules. No pupil\'s name, work or mark goes into an AI tool.',
      ...(nd ? [`What the plan says about ${nd.country} comes from its page, or I have checked it.`] : [])] }; },
  cascade: () => { const P = S.cascade, s = P.setup; return { P, step: 'cascade', what: 'cascade plan', unitWord: 'session', next: 'pack',
    view: (C, d) => cascadeView(C, d), units: C => C.sessions, checks: C => cascadeChecks(C, s, cur(S.lesson).data, P.madeWith),
    ticks: ['The plan fits the pupils that I described. It is not a copy of my lesson.', 'A leader could run each session after the briefing, and a teacher is in charge of every session.', 'My head of department or level head knows about the plan.'] }; },
};

/* ---------- step 5, Cascade plan, and the pack to print ---------- */
const LEAD = { teachers: ['Teacher leaders', 'Colleagues who teach these classes. You brief them.'], students: ['Student leaders', 'Older pupils lead small groups. A teacher is in the room.'], both: ['Both', 'Teachers run each session, and student leaders lead the small groups.'] };
function drawReach(stage) {
  ensureCascade();
  const P = S.cascade, s = P.setup, locked = P.status === 'approved', low = () => Math.min(...(s.levels.length ? s.levels : [S.lesson.setup.lv]));
  s.taught ||= 'no'; s.saw ??= '';
  add(stage, h('p', { class: 'lead' }, 'Your lesson plan is for your own class. A cascade plan takes it to the other classes, led by teacher leaders, student leaders or both. Gemini adapts the lesson to the pupils that you describe here.'),
    locked && !DEMO && h('p', { class: 'say tip' }, 'The cascade plan is approved. To change these details, go on to the cascade plan and reopen it.'),
    h('div', { class: 'field' }, h('span', {}, 'Who leads the sessions'), h('div', { class: 'picks c3' }, Object.entries(LEAD).map(([k, [title, text]]) => card(s.who === k, () => { s.who = k; save(); render(); }, title, text)))),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Levels it must reach' }, h('span', {}, 'Levels it must reach'), [1, 2, 3, 4, 5, 6].map(n => h('button', { type: 'button', 'aria-pressed': String(s.levels.includes(n)), onclick: () => { s.levels = s.levels.includes(n) ? s.levels.filter(x => x !== n) : [...s.levels, n].sort(); fixAi(s, low(), 'cascade'); save(); render(); } }, 'Primary ' + n))),
    h('div', { class: 'grid g3 tight' }, field('How many classes or pupils', input(s, 'size', { placeholder: 'For example: 6 classes, about 230 pupils' })), field('Minutes for each session', input(s, 'min', { type: 'number', min: 10, max: 120 })), field('Finish within (weeks)', input(s, 'weeks', { type: 'number', min: 1, max: 40 }))),
    field('What these pupils are like (optional, no names)', input(s, 'profile', { rows: 2, placeholder: 'For example: mixed readiness, and a few read below their level.' })),
    h('div', { class: 'field' }, h('span', {}, 'How pupils meet AI in the sessions'), aiPicks(s, true)),
    s.ai === 'none' && coreOf(cur(S.lesson).data).some(o => o.kind === 'ai') && h('p', { class: 'say tip' }, 'Your lesson has an outcome about AI. With this choice the other classes do not get it. A printed card keeps it, with no screen.'),
    aiRule(low()), fixedNote(s), h('p', { class: 'small' }, 'Student leaders never use an AI tool. The prompt tells Gemini so.'),
    h('div', { class: 'field' }, h('span', {}, 'Have you taught the lesson yet?'), h('div', { class: 'picks c2' }, card(s.taught !== 'yes', () => { s.taught = 'no'; save(); render(); }, 'Not yet', 'The cascade plan is a proposal. Gemini is told not to write as if the lesson had been taught.'), card(s.taught === 'yes', () => { s.taught = 'yes'; save(); render(); }, 'Yes, to one class', 'You can tell Gemini what you saw.'))),
    s.taught === 'yes' && field('What you saw when you taught it (optional, no names)', input(s, 'saw', { rows: 2, placeholder: 'For example: 25 of 38 exit tickets were right, and the pair work took 5 minutes longer.' })),
    !locked && !DEMO && h('p', { class: 'small' }, h('button', { class: 'linkish', type: 'button', onclick: () => go('pack') }, 'Skip the cascade plan'), ' and print the lesson plan only.'));
  if (locked) freeze(stage);
}

/* ---------- who did what, and the plan as text ---------- */
const whoTable = (steps = STEPS) => table(['Step', 'Gemini (AI) did', 'The teacher does, and answers for'], steps.map(([k, name], i) => h('tr', {}, h('th', {}, `${i + 1} · ${name}`), h('td', {}, WHO[k][0]), h('td', {}, WHO[k][1]))));
/** One approved activity in the parts that a colleague needs: what pupils get, and what only the teacher gets. The pack and its text copy both use it. */
function taskOf(a) {
  const q = a.q, own = a.how === 'enabled', t = a.task, has = x => (x ? arr(x).map(str).filter(Boolean) : []);
  return {
    title: own ? t.title : `Question ${q.n} of “${a.title}”`, url: urlOf('sg', a.id),
    text: own ? t.for_pupils : q.text, cards: (own && t.cards) || [], art: q.art || '', opts: own ? [] : q.opts || [], // a rewritten task may still use the drawing of its question
    from: own ? { text: q.text, opts: q.opts || [] } : null,
    key: [['Answer', has(own ? t.answer : q.ans)], ['Working', has(own ? t.working : q.sol)], ['Checked a second way', has(own && t.second_check)], ['A good answer has', has(own ? t.good_answer_has : q.list)], ['Listen for', has(own && t.listen_for)], ['Follow-up question', has(own && t.follow_up)]].filter(([, v]) => v.length),
  };
}
const ABC = 'ABCDEFGH';

/** Where the plan stands: a proposal until the teacher says that the lesson has been taught. */
function standing() {
  const s = S.cascade?.setup, taught = s?.taught === 'yes';
  return { taught, lesson: taught ? 'Status: Piloted. The teacher has taught this lesson to one class.' : 'Status: Proposed. Approved for planning, and not yet marked as taught to a class.',
    cascade: taught ? `Status: Written after the pilot.${s.saw ? ` What the teacher saw in the first class: ${s.saw}` : ' The teacher gave no notes from the first class.'}` : 'Status: Proposed. Written before the lesson was taught. Teach the lesson once, then come back and say what you saw.',
    example: DEMO ? 'Worked example. The teacher, the class and Gemini\'s replies were written for this example. Nothing here was taught, and nothing was sent to Gemini.' : '' };
}
function packText() {
  const L = cur(S.lesson).data, C = S.cascade?.status === 'approved' && cur(S.cascade).data, out = [], st = standing();
  if (st.example) out.push(st.example, '');
  const outs = p => p.outcomes.map(o => `${o.id}. ${o.text} [${KIND[o.kind]}${o.parts.length ? ': ' + names(o.parts) : ''}]`);
  const tests = p => p.assessments.map(a => `${a.id} confirms ${a.outcome} (${a.when}). Pupils: ${a.task} Attained if: ${a.attained_if}${a.collected_by ? ` Evidence kept by: ${a.collected_by}` : ''} If not yet: ${a.if_not}`);
  out.push(`LESSON PLAN: ${L.title}`, `Primary ${S.lesson.setup.lv}${S.lesson.setup.cls ? ', ' + S.lesson.setup.cls : ''} · ${S.lesson.setup.min} minutes · approved by ${S.lesson.by}, ${day(S.lesson.at)}`, st.lesson, '', 'Learning outcomes', ...outs(L), '', 'Learning activities',
    ...L.activities.map(a => `${a.id} (${a.minutes} min, ${a.grouping}${a.optional ? ', optional' : ''}) ${a.title}${!a.optional && source(a, S.acts) ? ` [${source(a, S.acts)}]` : ''}. You: ${a.teacher_does} Pupils: ${a.pupils_do} Towards ${a.outcomes.join(', ')}. AI: ${a.ai_use || 'none'}.`), '', 'Assessments', ...tests(L), '', 'Prepare', ...L.materials.map(m => '- ' + m), `Support: ${L.support}`, `Stretch: ${L.stretch}`, '',
    'TASKS FOR PUPILS', ...S.acts.flatMap((a, i) => { const t = taskOf(a); return [`Q${i + 1}. ${t.title}`, t.text, ...t.cards.map(c => `Card to cut apart, only for ${c.for}: ${c.text}`), ...(t.art ? [`Drawing${t.from ? ' of the question it grew from' : ''}: ${t.art}`] : []), ...t.opts.map((x, n) => `${ABC[n]}. ${x}`), t.url, '']; }),
    'ANSWERS AND WORKING, FOR THE TEACHER', ...S.acts.flatMap((a, i) => { const t = taskOf(a); return [`Q${i + 1}. ${t.title}. Builds: ${names(a.parts)}.${a.how === 'enabled' ? ` Enabled with Gemini from question ${a.q.n} of “${a.title}”, approved by ${a.by}.` : ' Used as it is.'}`, ...t.key.map(([k, v]) => `${k}:${v.length > 1 ? '\n' + v.map(x => '- ' + x).join('\n') : ' ' + v[0]}`), ...(t.from ? [`The question it grew from: ${t.from.text}${t.from.opts.length ? `\nChoices: ${t.from.opts.map((x, n) => `${ABC[n]}. ${x}`).join(' ')}` : ''}`] : []), '']; }));
  out.push('', `The nine E21CC. ${S.goal.length ? `Goal: ${names(S.goal)}. ` : ''}Built: ${Object.entries(coverage()).map(([k, v]) => `${PARTS[k][1].toLowerCase()} (${v.join(', ')})`).join('; ') || 'none'}. ${optionalParts().length ? `Only in the optional activity: ${names(optionalParts())}. ` : ''}${uncovered().length ? `Not built yet: ${names(uncovered())}.` : ''}`);
  const n = S.lesson.setup.nd;
  if (n?.on && n.twin?.q && L.activities.some(a => a.optional)) out.push(`For the optional activity, the same question in ${n.twin.country} (${n.twin.url}): ${n.twin.q.text.replace(/\n/g, ' ')}${n.twin.q.opts ? ` Choices: ${n.twin.q.opts.join(' / ')}.` : ''}`);
  if (C) out.push('', '', `CASCADE PLAN: ${C.title}`, `${C.for_whom} · approved by ${S.cascade.by}, ${day(S.cascade.at)}`, st.cascade, '', 'What changed from the approved lesson', ...C.adaptations.map(a => `- ${a.change} Why: ${a.why}`), '', 'Learning outcomes', ...outs(C), '',
    `Briefing for the leaders (${C.leader_brief.minutes} minutes)`, ...C.leader_brief.steps.map((x, i) => `${i + 1}. ${x}`), 'A leader is ready when:', ...C.leader_brief.ready_when.map(x => '- ' + x), '',
    ...C.sessions.flatMap(x => [`${x.id} · ${x.title} · ${x.minutes} minutes · led by ${x.led_by} · towards ${x.outcomes.join(', ')}`, ...x.steps.map(y => `  ${y.minutes} min. Leader: ${y.leader_does} Pupils: ${y.pupils_do}`), '']),
    'Assessments', ...tests(C), '', 'Rollout', ...C.rollout.map(r => `${r.when}: ${r.what} (${r.who})`), '', 'Safeguards', ...C.safeguards.map(x => '- ' + x));
  out.push('', '', 'WHO DID WHAT', ...STEPS.filter(([k]) => C || k !== 'cascade').map(([k, name], i) => `${i + 1}. ${name}. Gemini (AI): ${WHO[k][0]} Teacher: ${WHO[k][1]}`), '', 'Record', ...S.log.map(l => `${day(l.at)} · ${l.by === 'ai' ? 'Gemini' : 'Teacher'} · ${l.text}`));
  return out.join('\n');
}
/** Reads a saved plan without touching the current one. It draws every screen of it out of sight first, so a file with a missing piece is refused. */
function readPlan(text) {
  const got = JSON.parse(text), obj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(got) || got.v !== 2 || !Array.isArray(got.acts) || !Array.isArray(got.log ?? []) || !Array.isArray(got.goal ?? [])) throw new Error('not a plan');
  const next = { ...blank(), ...got }, twin = next.lesson?.setup?.nd?.twin;
  next.goal = next.goal.filter(k => PARTS[k]); if (next.need && !PARTS[next.need]) next.need = null;
  if (!ENTRIES.some(([k]) => k === next.entry) || !SCREENS[next.at] || !next.log.every(l => obj(l) && !Number.isNaN(Date.parse(l.at)))) throw new Error('not a plan');
  if (!next.acts.every(a => obj(a) && obj(a.q) && a.q.text && a.id && a.lv && Array.isArray(a.parts) && a.parts.every(k => PARTS[k]) && (a.how !== 'enabled' || a.task?.for_pupils))) throw new Error('an activity is not complete');
  if (twin?.url && !/^https:\/\/computing\.sg\//.test(twin.url)) throw new Error('a link does not belong here');
  const mine = S, copyOf = JSON.stringify(next);
  try { S = JSON.parse(copyOf); trial = true; for (const at of flow()) { V = {}; DRAW[at](h('div')); } if (flow().includes('pack')) packText(); } finally { S = mine; trial = false; }
  return JSON.parse(copyOf);
}
/** Opens a saved plan from a file. The plan that was here is put aside, and one tap brings it back. */
function openFile(out) {
  const pick = h('input', { type: 'file', accept: '.json,application/json' });
  pick.addEventListener('change', async () => {
    const file = pick.files[0]; if (!file) return;
    try {
      const next = readPlan(await file.text()), old = S, had = !!(old.topic || old.goal.length);
      S = next; HOME = false; save(); render(true);
      const say = $('opened'); say.hidden = false; say.replaceChildren(had ? 'The saved plan is open. The plan you had here was put aside. ' : 'The saved plan is open. ',
        had ? h('button', { class: 'linkish', type: 'button', onclick: () => { S = old; save(); say.hidden = true; render(true); } }, 'Go back to the plan I had') : '');
    } catch { tell(out, 'no', 'That file is not a complete plan saved from this page, so it was not opened. Your plan here has not changed.'); }
  });
  pick.click();
}
function drawPack(stage) {
  const n = S.lesson.setup.nd, L = cur(S.lesson).data, C = S.cascade?.status === 'approved' && cur(S.cascade).data, who = S.who || 'the teacher';
  const twin = n?.on && n.twin && !n.twin.none && L.activities.some(a => a.optional) ? n.twin : null;
  const out = h('p', { class: 'say', hidden: true, role: 'status' }), st = standing();
  const took = h('p', { class: 'say ok', hidden: true, role: 'status' });
  const sign = name => { S.who = name; for (const v of [S.lesson, S.cascade, ...S.acts]) if (v?.by) v.by = name || 'the teacher'; save(); render(); };
  let armed = false;
  add(stage,
    h('div', { class: 'no-print' }, h('div', { class: 'field' }, h('label', { for: 'who' }, 'Your name, for the printed plan (kept in this browser only)'), h('input', { type: 'text', id: 'who', value: S.who, autocomplete: 'off', placeholder: 'For example: Mdm Tan', onchange: e => sign(e.target.value.trim()) })),
      h('h3', {}, 'Take the plans away for your last changes'),
      h('div', { class: 'tool-row' },
        h('button', { class: 'btn', type: 'button', 'data-live': '', onclick: async () => {
          try { await copyRich(packHTML(stage.querySelector('.pack')), packText()); took.hidden = false; took.replaceChildren(h('b', {}, '✓ Copied, with its headings and tables. '), 'Now ', h('a', { href: 'https://docs.google.com/document/create', target: '_blank', rel: 'noopener' }, 'open a new Google Doc'), ' and paste (Ctrl+V, or ⌘V on a Mac). It also pastes into Word.'); }
          catch { tell(out, 'no', 'This browser did not allow the copy. Use “Download for Word” instead: Google Docs opens that file too.'); }
        } }, 'Copy for Google Docs'),
        h('button', { class: 'btn ghost', type: 'button', 'data-live': '', onclick: () => { const a = h('a', { href: URL.createObjectURL(wordFile(packHTML(stage.querySelector('.pack')), L.title)), download: fileName(L.title) }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          took.hidden = false; took.replaceChildren(h('b', {}, '✓ Downloaded. '), 'Open the file in Word. In Google Docs, choose File, then Open, then Upload.'); } }, 'Download for Word'),
        h('button', { class: 'btn ghost', type: 'button', 'data-live': '', onclick: () => print() }, 'Print or save as PDF')),
      took, h('p', { class: 'small' }, 'In Google Docs or Word the plan is yours to change. This page does not see those changes, so the record at the end describes the plan as you approved it here.'),
      h('details', { class: 'peek' }, h('summary', {}, 'More: plain text, keep the plan to continue later, start again'), h('div', { class: 'tool-row' },
        h('button', { class: 'btn small ghost', type: 'button', 'data-live': '', onclick: e => copy(packText(), e.target) }, 'Copy as text'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: saveFile }, 'Save the plan as a file'), h('button', { class: 'btn small ghost', type: 'button', onclick: () => openFile(out) }, 'Open a saved plan'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: e => { if (!armed) { armed = true; e.target.textContent = 'Tap again: this clears the plan'; return; } S = blank(); HOME = true; save(); render(true); } }, 'Start a new plan'))), out,
      !C && h('p', { class: 'note-box' }, 'There is no approved cascade plan, so the pack has the lesson plan only. ', !DEMO && h('button', { class: 'linkish', type: 'button', onclick: () => go('reach') }, 'Go to the cascade plan'))),
    h('article', { class: 'pack' },
      h('p', { class: 'eyebrow dark' }, `Primary ${S.lesson.setup.lv} · ${S.lesson.setup.min} minutes · Singapore`),
      st.example && h('p', { class: 'standing eg' }, st.example),
      h('h2', {}, 'Lesson plan'), h('p', { class: 'stamp' }, `Drafted by Gemini (draft ${S.lesson.drafts.length}${cur(S.lesson).edited ? ', edited by the teacher' : ''}). Checked and approved by ${who}, ${day(S.lesson.at)}.`), h('p', { class: 'standing' }, st.lesson), lessonView(L, null, S.acts),
      h('h3', {}, 'The nine E21CC in this lesson'), coverageView(),
      h('h3', { class: 'page-break' }, 'Tasks for pupils'), h('p', { class: 'small' }, 'There are no answers in this part, so it can be copied for pupils. A drawing is given in words here: open the page to see or print the drawing itself.'),
      h('ol', { class: 'basket print' }, S.acts.map((a, i) => { const t = taskOf(a); return h('li', {}, h('div', {}, h('b', {}, `Q${i + 1} · ${t.title}`), h('p', {}, t.text), cardsView(t.cards, null),
        t.art && h('p', {}, h('b', {}, t.from ? 'Drawing of the question it grew from: ' : 'Drawing: '), t.art), t.opts.length ? h('ol', { class: 'q-opts', type: 'A' }, t.opts.map(o => h('li', {}, o))) : null,
        h('p', { class: 'small' }, h('a', { href: t.url }, t.url)))); })),
      h('h3', { class: 'page-break' }, 'Answers and working, for the teacher'), h('ol', { class: 'basket print' }, S.acts.map((a, i) => { const t = taskOf(a); return h('li', {}, h('div', {},
        h('b', {}, `Q${i + 1} · ${t.title}`), ' ', partTags(a.parts), t.key.map(([k, v]) => [h('p', {}, h('b', {}, k + ': '), v.length === 1 ? v[0] : ''), v.length > 1 ? bullets(v) : null]).flat(),
        t.from && h('p', { class: 'small' }, h('b', {}, 'The question it grew from: '), t.from.text, t.from.opts.length ? ` Choices: ${t.from.opts.map((o, n) => `${ABC[n]}. ${o}`).join(' ')}` : ''),
        h('p', { class: 'small' }, a.how === 'enabled' ? `Written by Gemini from question ${a.q.n} of “${a.title}” on SG Maths Thinkers. Checked and approved by ${who}.` : `From SG Maths Thinkers, used as it is. Checked by Gemini and judged by ${who}.`))); })),
      twin && h('div', { class: 'twin-card' }, h('p', {}, h('b', {}, `For the optional activity: the same question in ${twin.country}. `), h('a', { href: twin.url }, `“${twin.title}” on ${twin.site}`)), twin.q ? h('p', { class: 'q-text' }, h('b', {}, `Question ${twin.q.n}: `), twin.q.text) : h('p', {}, twin.story), twin.q?.opts && h('ol', { class: 'q-opts', type: 'A' }, twin.q.opts.map(o => h('li', {}, o)))),
      C && h('h2', { class: 'page-break' }, 'Cascade plan'), C && h('p', { class: 'stamp' }, `Adapted by Gemini from the approved lesson (draft ${S.cascade.drafts.length}${cur(S.cascade).edited ? ', edited by the teacher' : ''}). Checked and approved by ${who}, ${day(S.cascade.at)}.`), C && h('p', { class: 'standing' }, st.cascade), C && cascadeView(C, null),
      h('h2', { class: 'page-break' }, 'Who did what'), h('p', {}, 'Gemini drafted. The teacher judged every draft, and answers for the plan.'), whoTable(STEPS.filter(([k]) => C || k !== 'cascade')),
      h('h3', {}, 'The record'), table(['When', 'Who', 'What'], S.log.map(l => h('tr', { class: l.by }, h('td', {}, day(l.at)), h('th', {}, l.by === 'ai' ? 'Gemini' : 'Teacher'), h('td', {}, l.text)))),
      h('div', { class: 'sign' }, h('p', {}, `Teacher: ${S.who}`, h('span', {}, 'Signature and date')), h('p', {}, 'Head of department or level head', h('span', {}, 'Signature and date')))));
}

/* ---------- the page: which screen comes next, and how a screen is drawn ---------- */
const DRAW = {
  goal: drawGoal, need: drawNeed, topic: drawTopic, question: drawQuestion, 'check-first': drawCheckFirst, 'check-ai': drawCheckAi, 'check-me': drawCheckMe, idea: drawIdea,
  'task-ai': s => drawDraftAi(s, DRAFT.task()), 'task-me': drawTaskMe, class: drawClass, nextdoor: drawNextdoor,
  'lesson-ai': s => drawDraftAi(s, DRAFT.lesson()), 'lesson-me': s => drawPlanMe(s, JUDGE.lesson()), reach: drawReach,
  'cascade-ai': s => drawDraftAi(s, DRAFT.cascade()), 'cascade-me': s => drawPlanMe(s, JUDGE.cascade()), pack: drawPack,
};
const inHand = P => P && P.drafts.length > 0 && !P.pending;
/** The screens that this plan can open now, in order. */
function flow() {
  const a = [], p = S.pick, L = S.lesson, C = S.cascade;
  if (S.entry === 'goal') a.push('goal'); if (S.entry === 'need') a.push('need');
  a.push('topic'); if (S.topic) a.push('question');
  if (p) { a.push('check-first'); if (firstDone(p) || p.ai) a.push('check-ai'); if (p.ai) a.push('check-me'); if (p.en) { a.push('idea'); if (p.en.idea) a.push('task-ai'); if (inHand(p.en.task)) a.push('task-me'); } }
  if (S.acts.length) {
    a.push('class', 'nextdoor', 'lesson-ai'); if (inHand(L)) a.push('lesson-me');
    if (L?.status === 'approved') { a.push('reach', 'cascade-ai'); if (inHand(C)) a.push('cascade-me'); a.push('pack'); }
  }
  return a;
}
/** Why Next is not open yet on a screen, or nothing if it is. */
const WAIT = {
  goal: () => (S.goal.length ? '' : 'Pick one or two to go on.'), need: () => (S.need ? '' : 'Pick one to go on.'),
  topic: () => (S.topic ? '' : S.lv ? 'Pick a topic to go on.' : 'Choose your level to go on.'), question: () => (S.pick || S.acts.length ? '' : 'Choose a question to go on.'),
  'check-first': () => (firstDone(S.pick) || S.pick.ai ? '' : S.goal.length > 1 ? 'Tap your view of each to go on.' : 'Tap your view to go on.'),
  'check-ai': () => (S.pick.ai ? '' : 'Paste Gemini\'s reply to go on.'),
  'check-me': () => (undecided(S.pick).length ? 'Decide where you and Gemini differ to go on.' : !S.pick.route ? 'Decide to go on.' : S.pick.route === 'asis' && !S.pick.solved ? 'Tick that you worked it out to go on.' : ''), idea: () => (S.pick.en.idea ? '' : 'Choose an idea to go on.'),
  'task-ai': () => (inHand(S.pick.en.task) ? '' : 'Paste Gemini\'s reply to go on.'), 'task-me': () => 'Approve the task to go on.',
  class: () => (S.lesson.setup.min >= 15 ? '' : 'Give the length of the lesson to go on.'),
  nextdoor: () => { const n = S.lesson.setup.nd; return !n.on || (n.twin && !n.twin.none) ? '' : 'Choose a country that has this page, or “Not this time”.'; },
  'lesson-ai': () => (inHand(S.lesson) && !DRAFT.lesson().stale() ? '' : 'Paste Gemini\'s reply to go on.'), 'lesson-me': () => (S.lesson.status === 'approved' ? '' : 'Approve the lesson plan to go on.'),
  reach: () => (!S.cascade.setup.levels.length ? 'Choose at least one level to go on.' : S.cascade.setup.min >= 10 ? '' : 'Give the length of a session to go on.'),
  'cascade-ai': () => (inHand(S.cascade) && !DRAFT.cascade().stale() ? '' : 'Paste Gemini\'s reply to go on.'), 'cascade-me': () => (S.cascade.status === 'approved' ? '' : 'Approve the cascade plan to go on.'),
};
function go(at) { S.at = at; HOME = false; $('opened').hidden = true; save(); render(true); }
const judgedText = p => { const y = yes(p), partly = Object.keys(PARTS).filter(k => p.mine[k] === 'p'), differ = Object.keys(PARTS).filter(k => p.mine[k] !== p.ai.parts[k].verdict);
  return `You judged question ${p.q.n} of “${S.topic.title}”: ${y.length ? `it builds ${names(y)}` : 'it builds none of the nine E21CC as it is'}${partly.length ? `; partly ${names(partly)}` : ''}. ${differ.length ? `You changed Gemini's verdict on ${names(differ)}.` : 'You agreed with Gemini on all nine.'} You chose to ${p.route === 'asis' ? 'use it as it is, after working it out yourself' : 'improve it'}.`; };
function next() {
  const p = S.pick;
  if (S.at === 'check-first' && !p.ai && p.firstNoted !== JSON.stringify(p.first)) { p.firstNoted = JSON.stringify(p.first); note('me', 'check', firstText(p)); }
  if (S.at === 'check-me') {   // Next settles the teacher's judgement of the question
    const y = yes(p), partly = Object.keys(PARTS).filter(k => p.mine[k] === 'p'), differ = Object.keys(PARTS).filter(k => p.mine[k] !== p.ai.parts[k].verdict), mark = p.route + JSON.stringify(p.mine);
    if (p.judged !== mark) { p.judged = mark; note('me', 'check', judgedText(p)); }
    if (p.route === 'asis') return addActivity(p, 'as-is', y);
    p.en ||= { targets: aims(p), sets: [], idea: null, task: product() };
  }
  if (S.at === 'class') ensureLesson();
  const a = flow(), i = a.indexOf(S.at);
  if (i >= 0 && i < a.length - 1) go(a[i + 1]);
}
function back() { const a = flow(), i = a.indexOf(S.at); if (i > 0) go(a[i - 1]); else { HOME = true; render(true); } }

function render(top) {
  const home = HOME && !DEMO, flowEl = $('flow');
  V = DEMO ? DEMO.list[DEMO.i] : {};
  document.body.classList.toggle('in-flow', !home);
  $('start').hidden = !home; flowEl.hidden = home;
  showSaved();
  if (home) { drawStart(); if (top) scrollTo({ top: 0, behavior: 'instant' }); return; }
  if (!DEMO && !flow().includes(S.at)) S.at = flow().at(-1);
  const at = DEMO ? V.at : S.at, [step, who, title] = SCREENS[at], si = STEPS.findIndex(s => s[0] === step), beat = who === 'ai' ? 1 : /-me$|^pack$/.test(at) ? 2 : 0, stage = $('stage'), nav = $('nav');
  $('flow-what').textContent = DEMO ? `Example ${DEMO.n + 1} of 3 · ${ENTRIES[DEMO.n][1]}` : `Your plan · ${ENTRIES.find(e => e[0] === S.entry)[1]}`;
  if (DEMO) $('flow-what').append(' ', videoLink(DEMO.n));
  const steps = $('steps'); steps.innerHTML = '';
  steps.append(...STEPS.map(([, name], n) => h('li', { class: n < si ? 'done' : '', 'aria-current': n === si ? 'step' : null }, h('span', { class: 'n' }, n < si ? '✓' : String(n + 1)), h('span', {}, name))));
  const beats = $('beats'); beats.innerHTML = '';
  beats.append(...[['me', 'choose'], ['ai', 'drafts'], ['me', 'judge']].map(([w, verb], n) => h('span', { class: `${w}${n === beat ? ' on' : ''}` }, badge(w), w === 'ai' ? `Gemini ${verb}` : `${DEMO ? 'The teacher' : 'You'} ${verb}${DEMO ? 's' : ''}`)));
  stage.innerHTML = '';
  add(stage, h('header', { class: 'turn ' + who }, h('p', { class: 'turn-who' }, badge(who), who === 'ai' ? 'Gemini\'s turn to draft' : `${DEMO ? 'The teacher\'s' : 'Your'} turn to ${beat === 2 ? 'judge' : 'choose'}`), h('h2', {}, title)),
    DEMO && h('p', { class: 'coach' }, h('b', {}, 'In this example: '), V.say));
  DRAW[at](stage);
  if (DEMO) freeze(stage);
  nav.innerHTML = '';
  if (DEMO) {
    const last = DEMO.i === DEMO.list.length - 1, move = (i, id) => { DEMO.i = i; render(true); requestAnimationFrame(() => { const b = $(id); (b && !b.disabled ? b : $('nav-next'))?.focus({ preventScroll: true }); }); };
    add(nav, h('button', { class: 'btn ghost', type: 'button', id: 'nav-back', disabled: DEMO.i === 0, onclick: () => move(DEMO.i - 1, 'nav-back') }, '← Back'), h('span', {}, `Example · ${DEMO.i + 1} of ${DEMO.list.length}`),
      last ? h('button', { class: 'btn', type: 'button', id: 'nav-next', onclick: () => { const k = ENTRIES[DEMO.n][0]; endDemo(); if (!S.topic && !S.goal.length) begin(k); } }, 'Now start my own') : h('button', { class: 'btn', type: 'button', id: 'nav-next', onclick: () => move(DEMO.i + 1, 'nav-next') }, 'Next →'));
  } else {
    const wait = WAIT[at]?.() ?? '';
    add(nav, h('button', { class: 'btn ghost', type: 'button', id: 'nav-back', onclick: back }, '← Back'), h('span', {}, wait),
      at === 'pack' ? h('span') : h('button', { class: 'btn', type: 'button', id: 'nav-next', disabled: !!wait, onclick: next }, 'Next →'));
  }
  if (top) requestAnimationFrame(() => flowEl.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

/* ---------- the start page: three ways in, each with a worked example ---------- */
function begin(k, warn) {
  if ((S.pick || S.acts.length) && warn && !warn.dataset.armed) { warn.dataset.armed = '1'; warn.textContent = 'Tap again: this replaces your plan'; return; }
  S = { ...blank(), entry: k, at: k === 'topic' ? 'topic' : k }; F.q = ''; go(S.at);
}
function drawStart() {
  const box = $('start'), under = S.entry && (S.topic || S.goal.length);
  box.innerHTML = '';
  add(box,
    under && h('div', { class: 'resume' }, h('p', {}, h('b', {}, 'You have a plan under way. '), [S.topic && `Primary ${S.topic.lv}, ${S.topic.title}`, S.goal.length && names(S.goal)].filter(Boolean).join(' · '), '.'), h('button', { class: 'btn', type: 'button', onclick: () => go(S.at) }, 'Continue my plan')),
    h('h2', {}, 'Where do you want to start?'),
    h('div', { class: 'entries' }, ENTRIES.map(([k, name, text, eg], i) => h('div', { class: 'entry' }, h('span', { class: 'n' }, String(i + 1)), h('h3', {}, name), h('p', {}, `“${text}”`),
      h('div', { class: 'tool-row' }, h('button', { class: 'btn', type: 'button', onclick: e => begin(k, e.target) }, 'Start'), h('button', { class: 'btn ghost', type: 'button', onclick: () => startDemo(i) }, 'Watch an example')), h('p', { class: 'small' }, eg), videoLink(i)))),
    h('p', { class: 'small' }, h('button', { class: 'linkish', type: 'button', onclick: () => openFile($('start-out')) }, 'Open a plan that you saved as a file')),
    h('p', { class: 'say', id: 'start-out', hidden: true, role: 'alert' }),
    h('h2', {}, 'Every step has the same three beats'),
    h('div', { class: 'beats big' }, h('span', { class: 'me on' }, badge('me'), 'You choose'), h('span', { class: 'ai on' }, badge('ai'), 'Gemini drafts'), h('span', { class: 'me on' }, badge('me'), 'You judge')),
    h('div', { class: 'duo' }, h('p', { class: 'ai' }, badge('ai'), h('b', {}, 'Gemini (AI) drafts. '), 'It checks a question, suggests ideas, writes the task and drafts both plans. The page does not connect to Gemini: you copy a prompt into it and paste its reply back, so you see everything that is sent.'),
      h('p', { class: 'me' }, badge('me'), h('b', {}, 'You decide, and you answer for it. '), 'You choose, check the maths, and approve each draft, send it back or reject it. Nothing goes into a plan until you approve it.')),
    h('h2', {}, 'The five steps'), whoTable());
}

/* ---------- a worked example: the same screens, already filled in, with Back and Next ---------- */
async function startDemo(n) {
  try {
    const E = EXAMPLES[n], d = await loadTopics(), t = d.topics.find(x => x.id === E.topic), q = (await loadQuestions(t.lv))[t.id].find(x => x.id === E.question), at = now(), mine = S;
    const st = { ...blank(), entry: E.entry, goal: [...E.goal], need: E.entry === 'need' ? E.goal[0] : null, lv: t.lv, topic: slim(t), who: E.teacher }, p = newPick(q), log = [];
    const rec = (by, step, text) => log.push({ at, by, step, text });
    S = st;   // the helpers below read the plan in hand
    try {
      p.first = E.first; p.ai = READ.check(E.check); p.mine = { ...Object.fromEntries(Object.keys(PARTS).map(k => [k, p.ai.parts[k].verdict])), ...E.mine }; p.route = E.route; p.solved = E.route === 'asis';
      rec('me', 'check', firstText(p)); rec('ai', 'check', `Gemini judged question ${q.n} of “${t.title}” against the nine E21CC, and suggested ${p.ai.ideas.length} ideas.`); rec('me', 'check', judgedText(p));
      let act;
      if (E.route === 'improve') {
        const drafts = E.task.map(x => ({ data: READ.task(x), at, changes: arr(x.changes).map(str) })), idea = { ...p.ai.ideas[E.idea], n: E.idea }, task = drafts.at(-1).data.task;
        p.en = { targets: idea.parts, sets: [], idea, task: { drafts, pending: null } };
        rec('me', 'improve', `You chose the idea “${idea.title}”.`);
        drafts.forEach((x, i) => { rec('ai', 'improve', `Gemini wrote draft ${i + 1} of the task “${x.data.task.title}”.`); rec('me', 'improve', i < drafts.length - 1 ? `You sent draft ${i + 1} of the task back: “${E.feedback}”` : `You approved the task “${task.title}”. It went into the lesson.`); });
        act = activity(st.topic, q, 'enabled', task.parts, task, true);
      } else { act = activity(st.topic, q, 'as-is', yes(p), null, true); rec('me', 'check', `You put question ${q.n} of “${t.title}” into the lesson as it is.`); }
      st.pick = p; st.acts = [act];
      const nd = E.lessonSetup.nd, twin = nd.on ? await twinOf(nd.c, act) : null;
      st.lesson = { drafts: [{ data: READ.lesson(E.lesson).lesson, at, changes: [] }], pending: null, status: 'approved', by: E.teacher, at, setup: { ...E.lessonSetup, nd: { ...nd, twin } } };
      st.cascade = { drafts: [{ data: READ.cascade(E.cascade).cascade, at, changes: [] }], pending: null, status: 'approved', by: E.teacher, at, setup: { ...E.cascadeSetup } };
      for (const [k, what] of [['lesson', 'lesson plan'], ['cascade', 'cascade plan']]) { const title = st[k].drafts[0].data.title; rec('ai', k, `Gemini wrote draft 1 of the ${what} “${title}”.`); rec('me', k, `You approved the ${what} “${title}” (draft 1).`); }
      st.log = log;
      const improve = E.route === 'improve' ? ['idea', ...E.task.flatMap((x, i) => [{ at: 'task-ai', draft: i, fb: i ? E.feedback : null }, { at: 'task-me', draft: i, decision: i < E.task.length - 1 ? ['back', E.feedback] : ['approve'], slip: i < E.task.length - 1 ? E.slip : null }])] : [];
      const who = E.teacher, more = { 'task-ai': [`${who} copies the next prompt into Gemini. It carries the idea that was chosen, and Gemini writes it as a task for pupils.`, 'The prompt for draft 2 carries the feedback. Gemini writes the task again, and says what it changed.'],
        'lesson-ai': `${who} copies the next prompt into Gemini. It carries the question and the details of the class, and Gemini drafts the lesson plan.`, 'cascade-ai': `${who} copies the last prompt into Gemini. It carries the approved lesson and the details of the other classes, and Gemini adapts the lesson for them.`,
        nextdoor: `${who} leaves the optional look at a neighbour country out this time. The lesson works without it.` };
      const seen = {};
      const list = [E.entry !== 'topic' && E.entry, 'topic', 'question', 'check-first', 'check-ai', 'check-me', ...improve, 'class', 'nextdoor', { at: 'lesson-ai', draft: 0 }, { at: 'lesson-me', draft: 0, decision: ['approve'] }, 'reach', { at: 'cascade-ai', draft: 0 }, { at: 'cascade-me', draft: 0, decision: ['approve'] }, 'pack']
        .filter(Boolean).map(x => (typeof x === 'string' ? { at: x } : x)).map(x => { const s = E.says[x.at] ?? more[x.at], i = seen[x.at] = (seen[x.at] ?? -1) + 1; return { ...x, say: Array.isArray(s) ? s[i] : s }; });
      DEMO = { n, i: 0, list, mine };
    } catch (e) { S = mine; throw e; }
    render(true);
  } catch { const out = $('start-out'); if (out) tell(out, 'no', 'The example did not load. Check the connection and try again.'); }
}
function endDemo() {
  if (!DEMO) return;
  S = DEMO.mine; DEMO = null; HOME = true;
  const u = new URL(location.href); if (u.searchParams.has('example')) { u.searchParams.delete('example'); history.replaceState(null, '', u); }
  render(true);
}

$('home').addEventListener('click', () => { if (DEMO) endDemo(); else { HOME = true; render(true); } });
addEventListener('keydown', e => {
  if (!DEMO || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea, select, [contenteditable], .scroll, pre')) return;
  if (e.key === 'ArrowRight') $('nav-next')?.click(); else if (e.key === 'ArrowLeft') $('nav-back')?.click();
});
render();
const url = new URL(location.href);
if (url.searchParams.has('example')) startDemo(Math.min(2, Math.max(0, (+url.searchParams.get('example') || 1) - 1)));
else if (url.searchParams.get('t') && !S.pick && !S.acts.length) {   // the topic finder links here with a topic
  loadTopics().then(d => { const t = d.topics.find(x => x.id === url.searchParams.get('t')); if (!t) return; S = { ...blank(), entry: 'topic', lv: t.lv, topic: slim(t) }; go('question'); }).catch(() => {});
}
if (/^[123]$/.test(url.searchParams.get('video') ?? '')) openVideo(url.searchParams.get('video') - 1);   // a link straight to one video
