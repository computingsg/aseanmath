// Writes teach/data/<country>.json, the topic lists that the topic finder (teach/finder.html) searches.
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
fs.mkdirSync(OUT, { recursive: true });
for (const code of Object.keys(COUNTRIES)) {
  const { TOPICS, units } = code === 'sg' ? sg : await site(code);
  const topics = [];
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
      ...(idea && { idea }),
    });
  }
  topics.sort((a, b) => a.lv - b.lv);
  const [country, name, year] = COUNTRIES[code];
  fs.writeFileSync(new URL(code + '.json', OUT), JSON.stringify({ code, country, name, year, made: new Date().toISOString().slice(0, 10), topics }) + '\n');
  const n = k => topics.filter(t => t[k]).length;
  console.log(`${code}: ${topics.length} pages, ${n('tags')} with labels, ${n('signs')} with possible signs, ${n('idea')} with an idea`);
}
