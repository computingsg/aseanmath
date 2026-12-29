// Writes teach/data/<country>.json, the topic lists that the topic finder and the lesson workflow search,
// and teach/data/q/<country>-<level>.json, every question of those pages as plain text (for teach/workflow.html).
// Usage: node tools/topics.mjs   with the 11 country repositories cloned beside this one (../mathsg, ../mathmy, ...)
// Run it again after a country site adds, renames or retags a topic. It reads each site's own content files.
import fs from 'fs';
import { pathToFileURL } from 'url';
import { IDEAS } from './ideas.mjs';

const ROOT = new URL('../../', import.meta.url);
const OUT = new URL('../teach/data/', import.meta.url);
// code → [country, name of the site, word for a school year]
export const COUNTRIES = {
  sg: ['Singapore', 'SG Maths Thinkers', 'Primary'], bn: ['Brunei', 'BN Maths Thinkers', 'Year'], kh: ['Cambodia', 'KH Maths Thinkers', 'Grade'],
  id: ['Indonesia', 'ID Maths Thinkers', 'Grade'], la: ['Laos', 'Lao Maths Thinkers', 'Grade'], my: ['Malaysia', 'MY Maths Thinkers', 'Year'],
  mm: ['Myanmar', 'MM Maths Thinkers', 'Grade'], ph: ['Philippines', 'PH Math Thinkers', 'Grade'], th: ['Thailand', 'TH Maths Thinkers', 'Prathom'],
  tl: ['Timor-Leste', 'TL Maths Thinkers', 'Grade'], vn: ['Vietnam', 'VN Maths Thinkers', 'Grade'],
};
// The lesson workflow picks from Singapore's pages only (Gi, 29 December 2026). The other countries' questions are
// written too, because the optional "next door" activity of a lesson plan shows the same question in another country.
const WITH_QUESTIONS = Object.keys(COUNTRIES);
// Labels that depend on where the page is set, so a Singapore label is not carried to another country.
const LOCAL = new Set(['home', 'culture', 'world']);
// Words in a question that suggest a kind of thinking. A word search can be wrong, so the finder calls these "possible".
const SIGNS = {
  error: /\b(mistakes?|wrongly|by mistake|what went wrong|who is (right|correct)|is (he|she|it|this|that) (right|correct))\b/i,
  explain: /\b(explain|in your own words|tell (a|your) (friend|partner))\b/i,
  compare: /\b(which (way|method|plan|deal|shop|offer)|better (buy|deal|value)|compare the (two|three))\b/i,
  sure: /\b(can you be sure|how do you know|can't tell|cannot tell|is it possible|must (always|there) be|always true)\b/i,
  adapt: /\b(what if|this time|suppose (now|instead))\b/i,
  create: /\b(make up your own|your own (puzzle|question|pattern|rule|design)|invent|design (a|your))\b/i,
  data: /\b(bar graph|line graph|picture graph|pie chart|pictogra(ph|m)|tally|survey)\b/i,
  team: /\b(with a partner|your partner|in pairs|take turns)\b/i,
};

const text = s => String(s ?? '')
  .replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<details[\s\S]*?<\/details>/g, ' ')
  .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2')
  .replace(/\[\[[fmr]:([^\]]+)\]\]/g, '$1').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/\{[fm]?:?[\d,]*\}/g, '___').replace(/\s+/g, ' ').trim();
// A question as plain text that a chatbot can read: a drawing becomes its description, a table becomes rows, a line break stays.
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const plain = s => String(s ?? '')
  .replace(/<svg[^>]*?aria-label="([^"]*)"[\s\S]*?<\/svg>/g, ' [Drawing: $1] ').replace(/<svg[\s\S]*?<\/svg>/g, ' [Drawing] ')
  .replace(/<span class="frac"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2')
  .replace(/\[\[[fmr]:([^\]]+)\]\]/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/<sup>(\d+)<\/sup>/g, (_, d) => [...d].map(c => SUP[c]).join('')).replace(/<sup>(.*?)<\/sup>/g, '^$1')
  .replace(/<\/(th|td)>\s*<(th|td)[^>]*>/g, ' | ').replace(/<\/(tr|li|p|summary|div)>|<br\s*\/?>|<(ul|table)[^>]*>/g, '\n').replace(/<li[^>]*>/g, '• ')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
const show = v => (Array.isArray(v) ? v.map(show).join(' or ') : plain(v));
/** The answer of a question in words, so that a teacher and a chatbot both see what counts as right. */
function answerOf(q) {
  if (q.type === 'mcq') return [].concat(q.answer).map(i => plain(q.options?.[i])).join('; ');
  if (q.type === 'compare') return (q.pairs || []).map(([a, b, sign]) => `${plain(a)} ${sign} ${plain(b)}`).join('; ');
  if (q.type === 'proof') return '';
  const b = q.blanks || [], val = i => (b[i] ? show(b[i].answer) : '?');
  const filled = plain(q.template).replace(/\{m:(\d+),(\d+),(\d+)\}/g, (_, w, n, d) => `${val(w)} ${val(n)}/${val(d)}`).replace(/\{f:(\d+),(\d+)\}/g, (_, n, d) => `${val(n)}/${val(d)}`).replace(/\{(\d+)\}/g, (_, i) => val(i));
  return filled || b.map((x, i) => val(i)).join(', ');
}
const gaps = t => plain(t).replace(/\{m:[\d,]+\}/g, '___ ___/___').replace(/\{f:[\d,]+\}/g, '___/___').replace(/\{\d+\}/g, '___');
function question(q, i, label) {
  const art = typeof q.art === 'function' ? q.art() : q.art;
  const text = [plain(q.prompt), q.type === 'compare' && (q.pairs || []).map(([a, b]) => `${plain(a)} ___ ${plain(b)}`).join('\n'), q.type === 'blanks' && q.template && gaps(q.template)].filter(Boolean).join('\n');
  return {
    id: q.id, n: i + 1, lv: q.level || 1, type: q.type, text, ...(art && { art: plain(art).replace(/\] ?Read this graph as a table\n(\| )?/g, '\nAs a table: ').replace(/\]\s*\[Drawing: /g, '\n').replace(/^\[Drawing: |\]$/g, '') }),
    ...(q.options && { opts: q.options.map(plain) }), ans: answerOf(q), sol: [].concat(q.solution || []).map(plain),
    ...(q.checklist && { list: q.checklist.map(plain) }), ...(label && { think: label }),
  };
}

const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:]$/, '') + ' …');
const key = q => JSON.stringify([q.type, q.answer ?? null, (q.blanks || []).map(b => b.answer)]);
const level = id => +(id.match(/^p(\d)/)?.[1] ?? 4);

async function site(code) {
  const base = new URL(`math${code}/js/content/`, ROOT);
  const { TOPICS } = await import(new URL('index.js', base));
  const units = {};
  for (const dir of ['', 'p1/', 'p2/', 'p3/', 'p5/', 'p6/']) {
    const { UNITS } = await import(new URL(dir + 'catalog.js', base));
    for (const u of UNITS) for (const t of u.topics) units[t.id] = [text(u.title), text(t.title)];
  }
  return { TOPICS, units };
}

const sg = await site('sg');
// Where each Singapore page sits in MOE's syllabuses, from the syllabus map of that site (mathsg/align.html).
const MAP = await import(new URL('mathsg/js/content/align.js', ROOT));
function syllabus(id) {
  const out = [];
  for (const { key, part } of MAP.PAGES[id]?.topics || []) {
    const t = MAP.TOPICS[key]; if (!t) continue;
    const [s, at] = t.in.P ? ['P', t.in.P] : Object.entries(t.in)[0];
    const where = at.map(([lv, code]) => (s === 'P' ? `Primary ${lv}, ${code}` : `${lv ? 'Sec ' + lv + ', ' : ''}${code}`)).join('; ');
    out.push([MAP.SYLLABUSES[s].tag, t.label, where, ...(part ? [1] : [])]);
  }
  return out;
}
fs.mkdirSync(new URL('q/', OUT), { recursive: true });
for (const code of Object.keys(COUNTRIES)) {
  const { TOPICS, units } = code === 'sg' ? sg : await site(code);
  const topics = [], asked = {};
  for (const [id, t] of Object.entries(TOPICS)) {
    if (/^s\d/.test(id) || !units[id]) continue; // primary pages that the site lists
    const qs = t.practice || [], home = sg.TOPICS[id];
    const same = home ? new Map(home.practice.map(q => [q.id, q])) : new Map();
    const tags = {}, signs = {};
    let shared = 0;
    qs.forEach((q, i) => {
      const twin = same.get(q.id), match = twin && key(twin) === key(q);
      if (match) shared++;
      const label = q.think || (code !== 'sg' && match && twin.think && !LOCAL.has(twin.think) ? twin.think : null);
      ((asked[level(id)] ??= {})[id] ??= []).push(question(q, i, label));
      if (label) { (tags[label] ??= []).push(i + 1); return; }
      const words = text(q.prompt) + ' ' + text(q.template);
      for (const [k, re] of Object.entries(SIGNS)) if (re.test(words) || (k === 'explain' && q.type === 'proof')) (signs[k] ??= []).push(i + 1);
    });
    if (/L\d$/.test(id) && !tags.home && !tags.culture && !tags.world) signs.home = []; // a "Maths in Life" page: the whole page may count
    const pick = [1, 2, 3].map(lv => qs.find(q => (q.level || 1) === lv && q.type !== 'proof')).filter(Boolean);
    const adult = text(String(t.adult || '').split(/<br\s*\/?>/)[0]).replace(/^[^:]{3,30}:\s*/, '');
    const idea = IDEAS[id] && (code === 'sg' || (qs.length && shared / qs.length >= 0.5)) ? IDEAS[id] : null;
    topics.push({
      id, lv: level(id), unit: units[id][0], title: units[id][1].replace(/^Maths? (Story|in Life): /, ''),
      story: cut(text(t.explore?.setup || t.intro), 260), link: cut(adult, 220), n: qs.length,
      ...(Object.keys(tags).length && { tags }), ...(Object.keys(signs).length && { signs }),
      ask: pick.map(q => cut(text(q.prompt) + (q.options ? ' (' + q.options.map(text).join(' / ') + ')' : ''), 240)),
      ...(idea && { idea }), ...(code === 'sg' && syllabus(id).length && { syl: syllabus(id) }),
    });
  }
  topics.sort((a, b) => a.lv - b.lv);
  const [country, name, year] = COUNTRIES[code];
  fs.writeFileSync(new URL(code + '.json', OUT), JSON.stringify({ code, country, name, year, made: new Date().toISOString().slice(0, 10), topics }) + '\n');
  if (WITH_QUESTIONS.includes(code)) for (const [lv, pages] of Object.entries(asked)) fs.writeFileSync(new URL(`q/${code}-${lv}.json`, OUT), JSON.stringify(pages) + '\n');
  const n = k => topics.filter(t => t[k]).length;
  console.log(`${code}: ${topics.length} pages, ${n('tags')} with labels, ${n('signs')} with possible signs, ${n('idea')} with an idea`);
}
