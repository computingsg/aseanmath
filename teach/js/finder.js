// The topic finder: search one country's pages, see the 21CC check, judge it and copy a prompt.
import { GROUPS, KINDS, COUNTRIES } from './kinds.js';
import { h, copy } from './widgets.js';
import { get, set, plan, inPlan, togglePlan, markDone } from './store.js';
import { checkPrompt, strengthenPrompt, swapPrompt, tutorPrompt } from './prompts.js';

const $ = id => document.getElementById(id);
const url = new URL(location.href);
const state = { c: COUNTRIES[url.searchParams.get('c')] ? url.searchParams.get('c') : get('country', 'sg'), lv: 0, g: '', show: 'all', q: url.searchParams.get('q') || '', open: url.searchParams.get('t') };
const cache = {};
const load = c => (cache[c] ||= fetch(`data/${c}.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete cache[c]; throw e; }));

/** 'yes', 'maybe' or 'no' for each of A, B and C, with the kinds found. */
function check(t) {
  const out = { A: { v: 'no', yes: [], maybe: [] }, B: { v: 'no', yes: [], maybe: [] }, C: { v: 'no', yes: [], maybe: [] } };
  for (const [k, n] of Object.entries(t.signs || {})) { const g = out[KINDS[k][0]]; g.maybe.push([k, n]); g.v = 'maybe'; }
  for (const [k, n] of Object.entries(t.tags || {})) { const g = out[KINDS[k][0]]; g.yes.push([k, n]); g.v = 'yes'; }
  return out;
}
const qs = n => (n.length ? `question${n.length > 1 ? 's' : ''} ${n.join(', ')}` : 'the whole page');
const weakest = t => { const c = check(t); return ['C', 'B', 'A'].find(g => c[g].v === 'no') || ['C', 'B', 'A'].find(g => c[g].v === 'maybe') || 'C'; };

function chips(box, label, items, key) {
  box.innerHTML = '';
  box.append(h('span', {}, label), ...items.map(([v, text, title]) => h('button', { type: 'button', title, 'aria-pressed': String(state[key] === v), onclick: () => { state[key] = v; state.open = null; draw(); } }, text)));
}

function panel(d, t) {
  const c = check(t), mine = get(`j:${d.code}:${t.id}`, {});
  const box = h('div', { class: 'panel' });
  const verdict = g => {
    const r = c[g], words = { yes: 'Practised', maybe: 'Possible', no: 'Not found' }[r.v];
    const proof = [...r.yes.map(([k, n]) => `<b>${KINDS[k][2]}</b> (${KINDS[k][1].toLowerCase()}) in ${qs(n)}.`), ...r.maybe.map(([k, n]) => `Possible: ${KINDS[k][1].toLowerCase()} in ${qs(n)}. Open the page and check.`)];
    const buttons = h('div', { class: 'mine', role: 'group', 'aria-label': `My judgement for ${GROUPS[g][0]}` }, [['y', 'Yes'], ['p', 'Partly'], ['n', 'No']].map(([v, text]) => h('button', { type: 'button', 'aria-pressed': String(mine[g] === v), onclick: e => {
      mine[g] = mine[g] === v ? undefined : v; set(`j:${d.code}:${t.id}`, mine); markDone('judged');
      [...e.target.parentNode.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.target && !!mine[g])));
    } }, text)));
    return h('div', { class: 'verdict ' + g }, h('span', { class: 'v' }, `${g} · ${words}`), h('b', {}, GROUPS[g][0]),
      h('p', { class: 'small', html: proof.join(' ') || 'No question was labelled, and the word search found nothing.' }), h('p', { class: 'small', style: 'margin-top:8px' }, 'My judgement:'), buttons);
  };
  const tabs = h('div', { class: 'tabs', role: 'tablist' }), tool = h('div', { class: 'tool-row' }), pre = h('pre', { class: 'prompt', tabindex: '0' });
  const kind = h('select', { 'aria-label': 'Kind of thinking to add' }, Object.entries(KINDS).map(([k, v]) => h('option', { value: k }, `${v[0]} · ${v[2]} (${v[1].toLowerCase()})`)));
  kind.value = t.idea ? t.idea[0] : { A: 'sure', B: 'explain', C: 'home' }[weakest(t)];
  const to = h('select', { 'aria-label': 'Country to set it in' }, Object.entries(COUNTRIES).filter(([k]) => k !== d.code).map(([k, v]) => h('option', { value: k }, v)));
  const who = h('select', { 'aria-label': 'Who answers the tutor' }, h('option', { value: 'class' }, 'My class answers, and I type'), h('option', { value: 'me' }, 'I practise as a pupil'));
  const MODES = {
    check: ['1 · Check it', [], () => checkPrompt(d, t), 'Ask Gemini for a second opinion, then compare it with your own judgement above.'],
    strengthen: ['2 · Strengthen it', [kind], () => strengthenPrompt(d, t, kind.value), 'Choose the kind of thinking to add. Check the maths in what comes back before pupils see it.'],
    tutor: ['3 · Tutor it', [who], () => tutorPrompt(d, t, who.value), 'A Socratic tutor for this page, adapted from Jane Street\'s skill. With pupils, you type and the class answers.'],
    swap: ['4 · Set it in another country', [to], () => swapPrompt(d, t, to.value), 'The same maths in a neighbour\'s setting. Check every local detail before you use it.'],
  };
  let mode = 'check';
  const hint = h('p', { class: 'small' });
  const show = () => {
    [...tabs.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.m === mode)));
    tool.innerHTML = ''; tool.append(...MODES[mode][1], h('button', { class: 'btn small', type: 'button', onclick: e => { copy(pre.textContent, e.target); markDone('prompt-' + mode); } }, 'Copy the prompt'),
      h('a', { href: 'https://gemini.google.com/app', target: '_blank', rel: 'noopener' }, 'Open Gemini'));
    pre.textContent = MODES[mode][2](); hint.textContent = MODES[mode][3];
  };
  for (const [m, v] of Object.entries(MODES)) tabs.append(h('button', { type: 'button', role: 'tab', 'data-m': m, onclick: () => { mode = m; show(); } }, v[0]));
  [kind, to, who].forEach(s => s.addEventListener('change', show));

  const twin = h('div', { class: 'twin', hidden: true });
  const other = h('select', { 'aria-label': 'Compare with the same page in' }, h('option', { value: '' }, 'Choose a country'), Object.entries(COUNTRIES).filter(([k]) => k !== d.code).map(([k, v]) => h('option', { value: k }, v)));
  other.addEventListener('change', async () => {
    if (!other.value) { twin.hidden = true; return; }
    twin.hidden = false; twin.textContent = 'Loading …';
    try {
      const d2 = await load(other.value), t2 = d2.topics.find(x => x.id === t.id);
      twin.innerHTML = '';
      twin.append(h('div', {}, h('b', {}, d.country), h('p', {}, t.story)),
        t2 ? h('div', {}, h('b', {}, d2.country), h('p', {}, t2.story), h('p', { class: 'small', style: 'margin-top:8px' }, h('a', { href: `../../math${d2.code}/#/t/${t2.id}`, target: '_blank', rel: 'noopener' }, `Open “${t2.title}” on ${d2.name}`)))
          : h('div', {}, h('b', {}, d2.country), h('p', {}, `${d2.name} has no page with this number. Its own pages are worth a look: search for the topic there.`)));
      markDone('compared');
    } catch { twin.textContent = 'That list did not load. Check the connection and choose the country again.'; }
  });
  const planBtn = h('button', { class: 'btn small ghost', type: 'button', onclick: () => { togglePlan({ c: d.code, id: t.id, title: t.title, lv: t.lv }); paintPlan(); } });
  const paintPlan = () => { planBtn.textContent = inPlan(d.code, t.id) ? '✓ On my plan (tap to remove)' : 'Add to my plan'; planbar(); };
  paintPlan();

  box.append(
    h('p', { class: 'story' }, t.story),
    h('div', { class: 'tool-row' }, h('a', { class: 'btn small', href: `../../math${d.code}/#/t/${t.id}`, target: '_blank', rel: 'noopener' }, `Open the page on ${d.name}`), planBtn, d.code === 'sg' && h('a', { class: 'btn small ghost', href: `workflow.html?t=${t.id}` }, 'Assess its questions in the lesson workflow'), h('span', { class: 'small' }, `${t.n} questions`)),
    t.link && h('p', { class: 'small' }, h('b', {}, 'Syllabus note: '), t.link),
    h('h4', {}, 'Does it practise the three competencies?'), h('div', { class: 'verdicts' }, ['A', 'B', 'C'].map(verdict)),
    t.idea && h('h4', {}, 'One way to strengthen it'),
    t.idea && h('p', { class: 'idea' }, h('span', { class: 'tag ' + KINDS[t.idea[0]][0] }, `${KINDS[t.idea[0]][0]} · ${KINDS[t.idea[0]][1]}`), ' ', t.idea[1], d.code !== 'sg' ? ' (Written for the Singapore page with the same questions. Change the names and places.)' : ''),
    h('h4', {}, 'Work on it with Gemini'), tabs, hint, tool, pre,
    h('h4', {}, 'The same page in another country'), h('div', { class: 'tool-row' }, other), twin,
  );
  show();
  return box;
}

function planbar() {
  const p = plan(), bar = $('planbar');
  bar.hidden = !p.length;
  bar.innerHTML = `<span>${p.length} page${p.length > 1 ? 's' : ''} on your plan</span><a href="class.html#planner">Build the class plan →</a>`;
}

async function draw() {
  set('country', state.c);
  chips($('levels'), 'Level', [[0, 'All'], ...[1, 2, 3, 4, 5, 6].map(n => [n, String(n)])], 'lv');
  chips($('groups'), 'Competency', [['', 'Any'], ...Object.entries(GROUPS).map(([k, g]) => [k, `${k} · ${g[1]}`, g[0]])], 'g');
  chips($('status'), 'Show', [['all', 'All pages'], ['yes', 'Practised'], ['maybe', 'Possible'], ['no', 'Not yet']], 'show');
  const rows = $('rows'), count = $('count');
  let d;
  try { d = await load(state.c); } catch { rows.innerHTML = ''; count.textContent = 'The topic list did not load. Check the connection and reload the page.'; return; }
  if (d.code !== state.c) return; // another country was chosen while this one loaded
  $('levels').firstChild.textContent = d.year;
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = d.topics.filter(t => {
    if (state.lv && t.lv !== state.lv) return false;
    const c = check(t), vs = state.g ? [c[state.g].v] : ['A', 'B', 'C'].map(g => c[g].v);
    if (state.show === 'yes' && !vs.includes('yes')) return false;
    if (state.show === 'maybe' && (vs.includes('yes') || !vs.includes('maybe'))) return false;
    if (state.show === 'no' && vs.some(v => v !== 'no')) return false;
    if (!words.length) return true;
    const hay = `${t.title} ${t.unit} ${t.story} ${t.link} ${t.ask.join(' ')}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });
  $('cover').innerHTML = Object.entries(GROUPS).map(([g, v]) => {
    const n = { yes: 0, maybe: 0, no: 0 }; list.forEach(t => n[check(t)[g].v]++);
    const pct = k => (list.length ? n[k] / list.length * 100 : 0);
    return `<div class="${g}"><b>${g} · ${v[0]}</b><div class="meter" role="img" aria-label="${n.yes} practised, ${n.maybe} possible, ${n.no} not found"><i class="yes" style="width:${pct('yes')}%"></i><i class="maybe" style="width:${pct('maybe')}%"></i></div><small>${n.yes} practised · ${n.maybe} possible · ${n.no} not yet</small></div>`;
  }).join('');
  count.textContent = `${list.length} of ${d.topics.length} pages on ${d.name}`;
  rows.innerHTML = '';
  for (const t of list) {
    const c = check(t), li = h('li');
    const row = h('button', { class: 'row', type: 'button', 'aria-expanded': 'false', id: 'row-' + t.id },
      h('span', { class: 'lv' }, `${d.year} ${t.lv}`), h('span', { class: 't' }, t.title, h('span', { class: 'u' }, t.unit)),
      h('span', { class: 'marks' }, ['A', 'B', 'C'].map(g => h('span', { class: `mark ${c[g].v} ${g}`, title: `${GROUPS[g][0]}: ${{ yes: 'practised', maybe: 'possible', no: 'not found' }[c[g].v]}` }, g, h('span', { class: 'vh' }, ` ${{ yes: 'practised', maybe: 'possible', no: 'not found' }[c[g].v]}`)))));
    const toggle = on => {
      row.setAttribute('aria-expanded', String(on)); li.querySelector('.panel')?.remove();
      if (on) { li.append(panel(d, t)); state.open = t.id; }
    };
    row.addEventListener('click', () => {
      const on = row.getAttribute('aria-expanded') !== 'true';
      rows.querySelectorAll('.row[aria-expanded=true]').forEach(r => r.click());
      toggle(on);
    });
    li.append(row); rows.append(li);
    if (state.open === t.id) { toggle(true); requestAnimationFrame(() => row.scrollIntoView({ block: 'start' })); }
  }
  if (!list.length) rows.append(h('li', { class: 'note-box' }, 'No page matches. Try fewer words, another level, or "All pages".'));
  planbar();
}

const sel = $('country');
sel.append(...Object.entries(COUNTRIES).map(([k, v]) => h('option', { value: k }, v)));
sel.value = state.c;
sel.addEventListener('change', () => { state.c = sel.value; state.open = null; draw(); });
$('q').value = state.q;
let wait;
$('q').addEventListener('input', e => { clearTimeout(wait); wait = setTimeout(() => { state.q = e.target.value; state.open = null; draw(); }, 150); });
$('bar').addEventListener('submit', e => e.preventDefault());
draw();
