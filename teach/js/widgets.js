// The activity kit for the teacher course. Each activity is a plain object in the course file; mount() draws it.
//   sort    put cards into bins          spot   tap the lines that are wrong      guess  predict with a slider, then see
//   order   put steps in order           match  join pairs                        redact tap the words to remove
//   dial    slide through the levels     role   a conversation with choices       map    rate yourself from 0 to 5
// Every activity works with a mouse, a finger or the keyboard, and says its result in words, not only in colour.
import { markDone, done, get, set } from './store.js';

export const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'html') el.innerHTML = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(x => x != null && x !== false));
  return el;
};
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const say = (box, ok, html) => { box.className = 'say ' + (ok ? 'ok' : 'no'); box.innerHTML = `<b>${ok ? '✓' : '✗'}</b> ${html}`; box.hidden = false; };
const finish = (a, root) => { markDone(a.id); root.classList.add('is-done'); document.dispatchEvent(new CustomEvent('teach:done', { detail: a.id })); };

const KIT = {
  /* cards: [text, bin index, why] · bins: [names] */
  sort(a, root) {
    const state = new Map(); // card → bin index, or undefined while it is in the pile
    let held = null;
    const pile = h('div', { class: 'pile', 'aria-label': 'Cards to place' });
    const out = h('p', { class: 'say', hidden: true, role: 'status' });
    const bins = a.bins.map((name, i) => {
      const drop = h('div', { class: 'bin-cards' });
      const bin = h('div', { class: 'bin', 'data-bin': i }, h('button', { class: 'bin-name', type: 'button', onclick: () => place(i) }, name), drop);
      return { bin, drop };
    });
    const cards = shuffle(a.cards.map((c, n) => ({ c, n }))).map(({ c, n }) => {
      const el = h('button', { class: 'chip-card', type: 'button', 'aria-pressed': 'false', html: c[0] });
      el.addEventListener('click', () => hold(held === el ? null : el));
      el.dataset.n = n;
      return el;
    });
    const hold = el => {
      held = el;
      cards.forEach(c => c.setAttribute('aria-pressed', String(c === el)));
      root.classList.toggle('holding', !!el);
    };
    const place = i => {
      if (!held) { out.className = 'say tip'; out.textContent = 'Choose a card first, then a box.'; out.hidden = false; return; }
      state.set(held, i); bins[i].drop.append(held); held.classList.remove('right', 'wrong'); held.querySelector('.why')?.remove(); hold(null);
      out.hidden = true;
    };
    pile.append(...cards);
    const check = h('button', { class: 'btn', type: 'button', onclick: () => {
      if (state.size < cards.length) { out.className = 'say tip'; out.textContent = `Place all ${cards.length} cards first. ${cards.length - state.size} to go.`; out.hidden = false; return; }
      let right = 0;
      for (const el of cards) {
        const [, bin, why] = a.cards[el.dataset.n], ok = state.get(el) === bin;
        right += ok; el.classList.toggle('right', ok); el.classList.toggle('wrong', !ok);
        el.querySelector('.why')?.remove();
        el.append(h('span', { class: 'why', html: `${ok ? '✓' : '✗ Belongs in “' + a.bins[bin] + '”.'} ${why || ''}` }));
      }
      say(out, right === cards.length, right === cards.length ? (a.done || 'All placed well.') : `${right} of ${cards.length} are where we would put them. Read the notes on the others, move them if you agree, and check again.`);
      finish(a, root);
    } }, 'Check my sorting');
    root.append(h('p', { class: 'how' }, 'Tap a card, then tap the box it belongs in.'), pile, h('div', { class: 'bins n' + a.bins.length }, bins.map(b => b.bin)), check, out);
  },

  /* lines: [text, wrong?, note] · multi: several lines can be wrong · none: "nothing is wrong" is a possible answer */
  spot(a, root) {
    const out = h('p', { class: 'say', hidden: true, role: 'status' });
    const picked = new Set();
    const rows = a.lines.map((l, i) => {
      const b = h('button', { class: 'line', type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'line-n' }, String(i + 1)), h('span', { html: l[0] }));
      b.addEventListener('click', () => {
        if (a.multi) { picked.has(i) ? picked.delete(i) : picked.add(i); } else { picked.clear(); picked.add(i); clean.setAttribute('aria-pressed', 'false'); }
        rows.forEach((r, j) => r.setAttribute('aria-pressed', String(picked.has(j))));
      });
      return b;
    });
    const clean = h('button', { class: 'line none', type: 'button', 'aria-pressed': 'false', hidden: !a.none, onclick: () => { picked.clear(); rows.forEach(r => r.setAttribute('aria-pressed', 'false')); clean.setAttribute('aria-pressed', 'true'); } }, 'Every line is right');
    const wrong = a.lines.map((l, i) => (l[1] ? i : -1)).filter(i => i >= 0);
    const check = h('button', { class: 'btn', type: 'button', onclick: () => {
      const noSlip = clean.getAttribute('aria-pressed') === 'true';
      if (!picked.size && !noSlip) { out.className = 'say tip'; out.textContent = a.multi ? 'Tap every line with a problem.' : 'Tap the first line that goes wrong.'; out.hidden = false; return; }
      const ok = wrong.length === picked.size && wrong.every(i => picked.has(i));
      rows.forEach((r, i) => {
        r.classList.toggle('bad', wrong.includes(i)); r.querySelector('.note')?.remove();
        if (a.lines[i][2]) r.append(h('span', { class: 'note', html: a.lines[i][2] }));
      });
      say(out, ok, (ok ? '' : (wrong.length ? `Look at line${wrong.length > 1 ? 's' : ''} ${wrong.map(i => i + 1).join(', ')}. ` : 'Nothing was wrong this time. ')) + a.done);
      finish(a, root);
    } }, 'Check');
    root.append(h('div', { class: 'ai-says' }, h('p', { class: 'ai-tag' }, a.from || 'An AI chatbot answered:'), ...rows), clean, check, out);
  },

  /* min, max, step, start, unit, answer, ask, reveal(html) */
  guess(a, root) {
    const val = h('output', {}, a.start + a.unit);
    const input = h('input', { type: 'range', min: a.min, max: a.max, step: a.step || 1, value: a.start, 'aria-label': a.ask });
    input.addEventListener('input', () => { val.textContent = (input.value > 0 ? '+' : '') + input.value + a.unit; });
    const out = h('div', { class: 'reveal', hidden: true });
    const bar = (label, v, cls) => `<div class="bar-row"><span>${label}</span><span class="bar-track"><i class="bar ${cls} ${v < 0 ? 'neg' : ''}" style="--w:${Math.abs(v) / Math.max(Math.abs(a.min), a.max) * 50}%"></i></span><b>${v > 0 ? '+' : ''}${v}${a.unit}</b></div>`;
    const btn = h('button', { class: 'btn', type: 'button', onclick: () => {
      out.innerHTML = bar('Your guess', +input.value, 'you') + bar('What the study found', a.answer, 'real') + `<p>${a.reveal}</p>`;
      out.hidden = false; input.disabled = true; btn.hidden = true; finish(a, root);
    } }, 'Lock in my guess');
    root.append(h('p', { class: 'ask', html: a.ask }), h('div', { class: 'slide' }, h('span', {}, a.min + a.unit), input, h('span', {}, '+' + a.max + a.unit)), h('p', { class: 'big-val' }, val), btn, out);
  },

  /* items: [text, note] in the right order */
  order(a, root) {
    const list = h('ol', { class: 'order' });
    const out = h('p', { class: 'say', hidden: true, role: 'status' });
    const move = (li, d) => {
      const other = d < 0 ? li.previousElementSibling : li.nextElementSibling;
      if (!other) return;
      d < 0 ? list.insertBefore(li, other) : list.insertBefore(other, li);
      li.querySelector(d < 0 ? '.up' : '.down').focus();
      list.querySelectorAll('li').forEach(x => { x.classList.remove('right', 'wrong'); x.querySelector('.note')?.remove(); });
    };
    let items = shuffle(a.items.map((it, n) => n));
    if (items.every((n, i) => n === i)) items.reverse();
    for (const n of items) {
      const li = h('li', { 'data-n': n }, h('span', { class: 'order-text', html: a.items[n][0] }),
        h('span', { class: 'order-btns' }, h('button', { class: 'up', type: 'button', 'aria-label': 'Move up', onclick: e => move(e.target.closest('li'), -1) }, '↑'),
          h('button', { class: 'down', type: 'button', 'aria-label': 'Move down', onclick: e => move(e.target.closest('li'), 1) }, '↓')));
      list.append(li);
    }
    const check = h('button', { class: 'btn', type: 'button', onclick: () => {
      let right = 0;
      [...list.children].forEach((li, i) => {
        const ok = +li.dataset.n === i; right += ok; li.classList.toggle('right', ok); li.classList.toggle('wrong', !ok);
        li.querySelector('.note')?.remove();
        if (a.items[li.dataset.n][1]) li.querySelector('.order-text').append(h('span', { class: 'note', html: a.items[li.dataset.n][1] }));
      });
      say(out, right === a.items.length, right === a.items.length ? a.done : `${right} of ${a.items.length} are in the place we would put them. The notes say why. Move them and check again.`);
      finish(a, root);
    } }, 'Check the order');
    root.append(h('p', { class: 'how' }, a.how || 'Use the arrows to put these in order.'), h('p', { class: 'ends' }, h('span', {}, a.top || 'First'), h('span', {}, '↓')), list, h('p', { class: 'ends' }, h('span', {}, a.bottom || 'Last')), check, out);
  },

  /* pairs: [left, right, why] */
  match(a, root) {
    const out = h('p', { class: 'say', hidden: true, role: 'status' });
    const joined = new Map(); // left index → right index
    let held = null;
    const tint = ['t1', 't2', 't3', 't4', 't5', 't6'];
    const lefts = a.pairs.map((p, i) => h('button', { class: 'pair-l', type: 'button', 'aria-pressed': 'false', 'data-i': i, html: p[0] }));
    const order = shuffle(a.pairs.map((p, i) => i));
    const rights = order.map(i => h('button', { class: 'pair-r', type: 'button', 'data-i': i, html: a.pairs[i][1] }));
    const paint = () => {
      rights.forEach(r => { r.className = 'pair-r'; r.querySelector('.note')?.remove(); });
      lefts.forEach((l, i) => {
        l.className = 'pair-l' + (joined.has(i) ? ' ' + tint[i % 6] : ''); l.setAttribute('aria-pressed', String(held === i));
        if (joined.has(i)) rights.find(r => +r.dataset.i === joined.get(i)).classList.add(tint[i % 6]);
      });
    };
    lefts.forEach((l, i) => l.addEventListener('click', () => { held = held === i ? null : i; paint(); }));
    rights.forEach(r => r.addEventListener('click', () => {
      if (held == null) { out.className = 'say tip'; out.textContent = 'Choose a card on the left first.'; out.hidden = false; return; }
      for (const [k, v] of joined) if (v === +r.dataset.i) joined.delete(k);
      joined.set(held, +r.dataset.i); held = null; out.hidden = true; paint();
    }));
    const check = h('button', { class: 'btn', type: 'button', onclick: () => {
      if (joined.size < a.pairs.length) { out.className = 'say tip'; out.textContent = 'Join every card on the left to one on the right.'; out.hidden = false; return; }
      let right = 0;
      rights.forEach(r => {
        const i = +r.dataset.i, ok = joined.get(i) === i; right += ok;
        r.querySelector('.note')?.remove();
        r.append(h('span', { class: 'note', html: `${ok ? '✓' : '✗ This goes with “' + a.pairs[i][0] + '”.'} ${a.pairs[i][2] || ''}` }));
      });
      say(out, right === a.pairs.length, right === a.pairs.length ? a.done : `${right} of ${a.pairs.length} pairs match ours. Read the notes, then join them again if you agree.`);
      finish(a, root);
    } }, 'Check my pairs');
    root.append(h('p', { class: 'how' }, 'Tap a card on the left, then its partner on the right. Joined cards share a colour and a border.'), h('div', { class: 'pairs' }, h('div', {}, lefts), h('div', {}, rights)), check, out);
    paint();
  },

  /* text with [[words to remove|why]] and plain words · better: a cleaner prompt */
  redact(a, root) {
    const out = h('div', { class: 'reveal', hidden: true });
    const box = h('p', { class: 'redact' });
    const tokens = [];
    a.text.split(/(\[\[.*?\]\])/).forEach(part => {
      const m = part.match(/^\[\[(.*?)\|(.*)\]\]$/);
      const words = m ? [m[1]] : part.split(/(\s+)/);
      for (const w of words) {
        if (!w.trim()) { box.append(w); continue; }
        const b = h('button', { type: 'button', class: 'word', 'aria-pressed': 'false' }, w);
        b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')));
        tokens.push({ b, why: m?.[2] }); box.append(b);
      }
    });
    const check = h('button', { class: 'btn', type: 'button', onclick: () => {
      const secret = tokens.filter(t => t.why), found = secret.filter(t => t.b.getAttribute('aria-pressed') === 'true');
      const extra = tokens.filter(t => !t.why && t.b.getAttribute('aria-pressed') === 'true').length;
      secret.forEach(t => t.b.classList.add(t.b.getAttribute('aria-pressed') === 'true' ? 'found' : 'missed'));
      out.innerHTML = `<p class="say ${found.length === secret.length ? 'ok' : 'no'}"><b>${found.length === secret.length ? '✓' : '✗'}</b> You removed ${found.length} of the ${secret.length} details that point to a real child${extra ? `, and ${extra} word${extra > 1 ? 's' : ''} that could have stayed` : ''}.</p>
        <ul>${secret.map(t => `<li><b>${t.b.textContent}</b>: ${t.why}</li>`).join('')}</ul><p><b>A prompt that gets the same help:</b></p><blockquote>${a.better}</blockquote>`;
      out.hidden = false; finish(a, root);
    } }, 'Check what I removed');
    root.append(h('p', { class: 'how' }, 'Tap every word or phrase that should not be typed into an AI tool.'), box, check, out);
  },

  /* stops: [label, title, html] */
  dial(a, root) {
    const title = h('h4', {}), body = h('div', { class: 'dial-body' });
    const input = h('input', { type: 'range', min: 0, max: a.stops.length - 1, step: 1, value: a.start || 0, 'aria-label': a.label });
    const ticks = h('div', { class: 'ticks' }, a.stops.map((s, i) => h('button', { type: 'button', onclick: () => { input.value = i; show(); } }, s[0])));
    const seen = new Set();
    const show = () => {
      const s = a.stops[input.value]; title.textContent = s[1]; body.innerHTML = s[2];
      [...ticks.children].forEach((t, i) => t.classList.toggle('on', i === +input.value));
      root.dataset.stop = input.value; seen.add(+input.value);
      if (seen.size === a.stops.length) finish(a, root);
    };
    input.addEventListener('input', show);
    root.append(h('p', { class: 'how' }, a.how || 'Slide through every level.'), h('div', { class: 'dial' }, input, ticks), h('div', { class: 'dial-card', 'aria-live': 'polite' }, title, body));
    show();
  },

  /* nodes: { id: { who, says, options: [{ t, reply, gain, tell, why, next }] } } · start · meter names */
  role(a, root) {
    const log = h('div', { class: 'talk', 'aria-live': 'polite' }), choices = h('div', { class: 'choices' });
    const meter = h('div', { class: 'meters' });
    let think = 0, tells = 0;
    const draw = () => {
      meter.innerHTML = `<div><span>${a.pupil}'s own thinking</span><span class="blocks" role="img" aria-label="${think} of ${a.max}">${'█'.repeat(think)}${'░'.repeat(a.max - think)}</span></div><div><span>Times you gave the answer</span><b>${tells}</b></div>`;
    };
    const bubble = (who, text, cls) => { const b = h('div', { class: 'bubble ' + cls }, h('b', {}, who), h('span', { html: text })); log.append(b); return b; };
    const go = id => {
      const node = a.nodes[id];
      choices.innerHTML = '';
      if (node.says) bubble(a.pupil, node.says, 'pupil');
      if (!node.options) {
        const best = think >= a.max - 1 && !tells;
        choices.append(h('div', { class: 'role-end' }, h('p', { class: 'say ' + (best ? 'ok' : 'tip'), html: `<b>${a.pupil} did ${think} of ${a.max} steps of the thinking, and you gave the answer ${tells === 1 ? 'once' : tells + ' times'}.</b> ${best ? a.best : a.other}` }),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { log.innerHTML = ''; think = tells = 0; draw(); go(a.start); } }, 'Try other replies')));
        finish(a, root); return;
      }
      choices.append(h('p', { class: 'how' }, 'What do you say?'), ...shuffle(node.options).map(o => h('button', { class: 'choice', type: 'button', onclick: () => {
        bubble('You', o.t, 'you');
        think = Math.min(a.max, think + (o.gain || 0)); tells += o.tell || 0; draw();
        if (o.why) log.append(h('p', { class: 'coach', html: o.why }));
        go(o.next);
        log.lastElementChild.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } }, o.t)));
    };
    root.append(h('p', { class: 'scene', html: a.scene }), meter, log, choices);
    draw(); go(a.start);
  },

  /* skills: [name, what it looks like] · key: where the ratings are kept · compare: key of an earlier map */
  map(a, root) {
    const LV = ['unaware', 'heard of it', 'can follow along', 'can do with help', 'can do on my own', 'can teach it'];
    const saved = get(a.key, {}), before = a.compare ? get(a.compare, null) : null;
    const total = h('p', { class: 'map-total' });
    const sum = () => {
      const v = a.skills.map((s, i) => saved[i] ?? 0), pct = Math.round(v.reduce((x, y) => x + y, 0) / (5 * v.length) * 100);
      const b = before && Math.round(a.skills.map((s, i) => before[i] ?? 0).reduce((x, y) => x + y, 0) / (5 * a.skills.length) * 100);
      total.innerHTML = `Overall <span class="blocks">${'█'.repeat(Math.round(pct / 10))}${'░'.repeat(10 - Math.round(pct / 10))}</span> <b>${pct}%</b>${before ? ` <span class="was">at the start: ${b}%</span>` : ''}`;
    };
    const rows = a.skills.map((s, i) => {
      const lab = h('span', { class: 'map-lv' });
      const input = h('input', { type: 'range', min: 0, max: 5, step: 1, value: saved[i] ?? 0, 'aria-label': s[0] });
      const paint = () => { lab.innerHTML = `<span class="blocks">${'█'.repeat(+input.value)}${'░'.repeat(5 - input.value)}</span> ${input.value}/5 · ${LV[input.value]}${before ? ` <span class="was">was ${before[i] ?? 0}</span>` : ''}`; };
      input.addEventListener('input', () => { saved[i] = +input.value; set(a.key, saved); paint(); sum(); if (Object.keys(saved).length === a.skills.length) finish(a, root); });
      paint();
      return h('div', { class: 'map-row' }, h('div', {}, h('b', {}, s[0]), h('small', {}, s[1])), input, lab);
    });
    if (a.compare && !before) root.append(h('p', { class: 'say tip' }, 'You have not filled in the map in Session 0 on this device, so there is nothing to compare with yet.'));
    root.append(h('p', { class: 'how' }, 'Slide each bar to where you are today. Be strict: a level is earned by doing it, not by having seen it.'), ...rows, total);
    sum();
  },
};

/** Draws one activity. `extra` adds kinds that only one page uses. */
export function mount(a, extra = {}) {
  const root = h('section', { class: `act act-${a.kind}${done(a.id) ? ' is-done' : ''}`, id: 'act-' + a.id, 'aria-labelledby': 'h-' + a.id },
    h('header', {}, h('span', { class: 'act-kind' }, a.label), h('h3', { id: 'h-' + a.id }, a.title), a.intro && h('p', { class: 'act-intro', html: a.intro })));
  (KIT[a.kind] || extra[a.kind])(a, root);
  if (a.after) root.append(h('p', { class: 'act-after', html: a.after }));
  return root;
}

export async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = h('textarea', {}, text); document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
  }
  const old = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(() => { btn.textContent = old; }, 1600);
}
