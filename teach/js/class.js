// The class kit: four lessons in two versions, two tools for the class screen, and the planner.
import { h } from './widgets.js';
import { plan, get, set, markDone } from './store.js';
import { COUNTRIES } from './kinds.js';

// [title, competency tags, what pupils learn about AI, { low: P1 to P3, high: P4 to P6 }]
const LESSONS = [
  ['Robot Says', ['A · Critical thinking'], 'A machine can sound sure and be wrong. People check.', {
    low: { min: 25, need: 'Robot cards from the deck below (on the screen or printed), counters or paper.', steps: [[5, 'Show one robot card. Pupils show thumbs: is the robot right?'], [8, 'Pairs test the robot\'s answer with counters, a drawing or a number line.'], [7, 'Two pairs show the class where the robot went wrong, starting with "The robot counted …".'], [5, 'Show a card where the robot is right. Agree on the class rule: "Check it another way."']], listen: 'Do pupils test the answer, or do they vote with the loudest voice? Do they say what the robot did, not only that it is wrong?', exit: 'The robot says a log cut 5 times makes 6 pieces. Is it right? How do you know?' },
    high: { min: 35, need: 'The page from your plan, the school\'s approved AI tool on the class screen, journals.', steps: [[8, 'Pupils solve the page\'s opening question on paper. Collect two different answers.'], [10, 'Type the question into the AI tool. Read its working aloud, one line at a time. Pupils put thumbs up or down for each line.'], [7, 'Type: "Check your answer in a different way." Does it find its own slip? Pairs decide which check they trust.'], [5, 'Pairs write the explanation that the AI should have given.'], [5, 'Journals: "Today the AI was used for … We checked it by …"']], listen: 'Do pupils judge each line, or only the last one? Can they name a check that does not depend on the AI?', exit: 'When would you believe an AI\'s answer without checking? Give one example and one risk.' } }],
  ['Question Partners', ['B · Communication', 'B · Collaboration'], 'A good helper asks questions and waits. That is how we want an AI tutor to behave too.', {
    low: { min: 30, need: 'Three question cards for each pair: "How do you know?", "Show me with a drawing.", "What if the number changes?"', steps: [[5, 'Model it with one pupil: you may only ask the three questions. The class counts how many times you nearly gave the answer.'], [10, 'Pairs: one solves a question from the page, the helper uses only the cards. Then they swap.'], [10, 'A second question. This time the solver gives a wrong answer on purpose, and the helper has to find it with questions.'], [5, 'Class: which question helped most? Why is it hard not to tell?']], listen: 'Does the helper wait? Does the solver explain, or only repeat the answer louder?', exit: 'Tell your partner one thing they said that made you change your mind.' },
    high: { min: 40, need: 'The tutor prompt for your page (topic finder, "3 · Tutor it", "My class answers"), the AI tool on the class screen, mini whiteboards.', steps: [[5, 'Tell the class the rules: the tutor may only ask. Pairs agree on an answer on a whiteboard before you type.'], [20, 'Run the tutor. For every question: think, pair, show boards, then you type the most common answer, including wrong ones.'], [5, 'If the tutor\'s maths is wrong or its question is unclear, stop. Let a pupil say what to type back.'], [5, 'Type "stop". Read the skill map. Does the class agree with its levels?'], [5, 'Journals: one question the tutor asked that made me think, and one that I would ask better.']], listen: 'Do pairs argue about the maths before they show the board? Do pupils notice when the tutor accepts a half-right answer?', exit: 'Write one question you would ask a friend who is stuck on this page. It must not give the answer away.' } }],
  ['What If?', ['A · Adaptive thinking', 'A · Inventive thinking'], 'An AI can suggest a hundred changes to a question. People choose the ones that make us think.', {
    low: { min: 30, need: 'The "one way to strengthen it" task for your page, or the task you made in Part 4.', steps: [[8, 'Solve the page\'s opening question together.'], [7, 'Change one thing ("What if there is no tree at the ends?"). Pupils say more, fewer or the same before anyone works it out.'], [10, 'Pairs work it out, then change one thing themselves and trade with another pair.'], [5, 'Class: which changes made a new puzzle, and which were the same puzzle in new clothes?']], listen: 'Do pupils predict before they calculate? Can they say what stayed the same?', exit: 'Change one number or one rule in today\'s question. Does the answer go up or down? Why?' },
    high: { min: 40, need: 'Two versions of one question that the AI wrote for you: one that only changes the story, one that changes the thinking.', steps: [[8, 'Solve the original question.'], [10, 'Show both AI versions. Pairs decide which one really needs new thinking, and give a reason.'], [5, 'Give the class the rule that teachers use: the thinking counts only if you have to do it to answer.'], [12, 'Pairs write their own "what if" for the page, with the answer and a check. Another pair tries to break it.'], [5, 'Journals: the AI\'s better version, our version, and which one we would keep.']], listen: 'Can pupils tell decoration from a real change? Do they check their own question before they hand it over?', exit: 'An AI adds "at the night market" to a question. Has the maths changed? What would you add to make it change?' } }],
  ['Next Door', ['C · Global literacy', 'C · Cross-cultural literacy'], 'An AI can make up facts about a place. To learn about a neighbour, ask people and sources from there.', {
    low: { min: 30, need: 'The same page on another country\'s site (topic finder, "The same page in another country"), on the class screen.', steps: [[5, 'Find the country on the map of the ASEAN page. Who has been there or has family there?'], [10, 'Read the neighbour\'s story aloud. Pupils list what is different (names, food, places) and what is the same (the numbers, the method).'], [10, 'Solve one of the neighbour\'s questions. Is the answer the same as ours?'], [5, 'Each pupil writes one question they would ask a child in that country.']], listen: 'Do pupils see that the maths did not change? Are their questions curious and kind?', exit: 'Name one thing that is different there and one thing that is the same.' },
    high: { min: 40, need: 'The AI\'s version of your page set in another country (finder, "4 · Set it in another country"), and the real page from that country\'s site.', steps: [[5, 'Show the AI\'s version. Do not say yet that an AI wrote it.'], [12, 'Pairs compare it with the real page of that country. Which details match? Which could the AI have made up?'], [8, 'Check two details together on the country\'s site. Talk about why the AI sounded so sure.'], [10, 'Pairs write one question on today\'s maths for pupils in that country, set in Singapore, and explain one local word in it.'], [5, 'Journals: what I learnt about the country, and how I know it is true.']], listen: 'Do pupils ask "How do we know?" about facts as well as about sums? Do they avoid stereotypes in their own question?', exit: 'What is one thing you now know about that country, and where did it come from?' } }],
];
// [level, what the robot says, is it right?, what really happens]
const ROBOT = [
  [1, 'Arjun has 12 sweets and his sister has 6. Give her 6 and they will have the same.', false, 'Then she has 12 and he has 6. He gives half of the extra: 3. Both have 9.'],
  [1, '7 + 5 is more than 11.', true, '7 + 5 = 12, and 12 is more than 11.'],
  [2, 'An odd number plus an odd number is always odd.', false, '3 + 5 = 8. Two odd numbers always make an even number.'],
  [2, 'A log that is cut 5 times makes 6 pieces.', true, 'Each cut makes one more piece: 1 piece, then 2, 3, 4, 5, 6.'],
  [3, '18.6 is smaller than 18.59, because 6 is smaller than 59.', false, '18.6 is 18.60, and 60 hundredths is more than 59 hundredths.'],
  [3, 'One sixth of a cake is bigger than one eighth of the same cake.', true, 'Fewer slices means bigger slices.'],
  [4, 'The average of 2, 4 and 9 is 4, because 4 is in the middle.', false, '2 + 4 + 9 = 15, and 15 ÷ 3 = 5.'],
  [4, '10 heads and 28 legs: there are 4 rabbits and 6 chickens.', true, '4 × 4 + 6 × 2 = 16 + 12 = 28 legs, and 4 + 6 = 10 heads.'],
  [5, 'All odd numbers are prime numbers.', false, '9 is odd, and 9 = 3 × 3.'],
  [5, 'Mr Hamid paints a wall in 6 days. Mdm Lim paints it in 3 days. Together they take 9 days.', false, 'Working together cannot be slower than working alone. In one day they paint 1/6 + 1/3 = 1/2 of the wall, so they take 2 days.'],
  [6, 'A price goes up by 20%, then down by 20%. It is back where it started.', false, '$100 becomes $120, then $96. The second 20% is taken from a bigger amount.'],
  [6, 'One 30 cm pizza is bigger than two 20 cm pizzas.', true, 'Areas go with radius × radius: 15 × 15 = 225 against 2 × 10 × 10 = 200.'],
];
const ASKS = ['How do you know?', 'Can you show me with a drawing?', 'What if the number were bigger?', 'Is there another way?', 'What stays the same?', 'What would a wrong answer look like?', 'Does everyone agree? Who can say why?', 'Can you explain it to a younger child?', 'What did you try first?', 'Where could a mistake hide?'];

let band = get('band', 'low');
const $ = id => document.getElementById(id);

function lessons() {
  const box = $('lessons'); box.innerHTML = '';
  LESSONS.forEach(([title, tags, idea, v], i) => {
    const l = v[band];
    box.append(h('details', { class: 'lesson', open: i === 0 },
      h('summary', {}, h('span', { class: 'n' }, String(i + 1)), h('span', {}, h('b', {}, title), h('span', { class: 'small' }, `${l.min} minutes · ${tags.join(' · ')}`))),
      h('div', { class: 'in' },
        h('h4', {}, 'What pupils learn about AI'), h('p', {}, idea),
        h('h4', {}, 'You need'), h('p', {}, l.need),
        h('h4', {}, 'Steps'), h('ol', { class: 'steps' }, l.steps.map(([m, s]) => h('li', {}, h('b', {}, m + ' min'), h('span', {}, s)))),
        h('h4', {}, 'Listen for'), h('p', {}, l.listen),
        h('h4', {}, 'Exit question'), h('p', {}, l.exit))));
  });
  document.querySelectorAll('.band-tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.band === band)));
  $('rule').innerHTML = band === 'low'
    ? '<b>Primary 1 to 3:</b> pupils do not use AI. You prepare with it, and the lessons use cards, counters and talk. If you show an AI tool at all, it is for a minute, to make a point.'
    : '<b>Primary 4 to 6:</b> you type, on the class screen, in a tool that your school has approved. Pupils judge what the AI writes. No pupil logs in, and no name or mark is typed.';
  robot(true);
}

let cards = [], at = 0;
function robot(fresh) {
  if (fresh) { cards = ROBOT.filter(c => (band === 'low' ? c[0] <= 3 : c[0] >= 4)); at = 0; }
  const c = cards[at % cards.length], face = $('robot-face'), vote = $('robot-vote');
  face.innerHTML = ''; face.append(h('span', {}, `Robot says: “${c[1]}”`, h('small', {}, `Primary ${c[0]} · card ${at % cards.length + 1} of ${cards.length}`)));
  vote.innerHTML = '';
  const reveal = said => {
    face.innerHTML = ''; face.append(h('span', {}, c[2] ? 'The robot is right.' : 'The robot is wrong.', h('small', {}, c[3]), h('small', {}, said === c[2] ? 'The class was right. How did you check?' : 'Check it together with counters or a drawing.')));
    vote.innerHTML = ''; vote.append(h('button', { class: 'btn', type: 'button', onclick: () => { at++; robot(); } }, 'Next card'));
  };
  vote.append(h('button', { class: 'btn', type: 'button', onclick: () => reveal(true) }, '👍 Most of us say right'), h('button', { class: 'btn', type: 'button', onclick: () => reveal(false) }, '👎 Most of us say wrong'));
}
function ask() {
  const face = $('ask-face'); let last = -1;
  const draw = () => { let i; do { i = Math.floor(Math.random() * ASKS.length); } while (i === last); last = i; face.textContent = ASKS[i]; };
  $('ask-next').addEventListener('click', draw); draw();
}

function planner() {
  const pages = plan(), saved = get('classplan', { name: '', start: '', picks: [] });
  const sheet = $('sheet'), form = $('plan-form');
  form.innerHTML = '';
  const name = h('input', { type: 'text', id: 'pl-name', value: saved.name, placeholder: 'For example: 4 Kindness (no pupils\' names)' });
  const start = h('input', { type: 'date', id: 'pl-start', value: saved.start });
  const picks = LESSONS.map((l, i) => h('select', { id: 'pl-' + i }, h('option', { value: '' }, pages.length ? 'Choose a page' : 'No pages on your plan yet'), pages.map((p, j) => h('option', { value: j, selected: saved.picks[i] === `${p.c}:${p.id}` }, `P${p.lv} · ${p.title} (${COUNTRIES[p.c]})`))));
  const field = (label, el) => h('div', { class: 'field' }, h('label', { for: el.id }, label), el);
  form.append(field('Class', name), field('Week of lesson 1', start), ...LESSONS.map((l, i) => field(`Lesson ${i + 1} · ${l[0]}`, picks[i])),
    h('p', { class: 'small' }, pages.length ? `${pages.length} page${pages.length > 1 ? 's' : ''} on your plan. ` : '', h('a', { href: 'finder.html' }, 'Add pages in the topic finder')),
    h('button', { class: 'btn', type: 'button', onclick: () => print() }, 'Print or save as PDF'));
  const draw = () => {
    const chosen = picks.map(s => (s.value === '' ? null : pages[s.value]));
    set('classplan', { name: name.value, start: start.value, picks: chosen.map(p => (p ? `${p.c}:${p.id}` : null)) });
    const week = i => { if (!start.value) return `Week ${i + 1}`; const d = new Date(start.value + 'T00:00'); d.setDate(d.getDate() + 7 * i); return d.toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }); };
    const lv = chosen.find(Boolean)?.lv, b = lv ? (lv <= 3 ? 'low' : 'high') : band;
    sheet.innerHTML = `<h3>Class plan: AI and maths thinking${name.value ? ' · ' + name.value.replace(/[<>&]/g, '') : ''}</h3>
      <p class="small">${b === 'low' ? 'Primary 1 to 3: pupils do not use AI. The teacher prepares with it.' : 'Primary 4 to 6: the teacher leads on the class screen, in a tool the school has approved.'}</p>
      <table><thead><tr><th>When</th><th>Lesson</th><th>Maths page</th><th>Competency</th><th>Keep as evidence</th></tr></thead><tbody>${LESSONS.map((l, i) => {
        const p = chosen[i];
        return `<tr><td>${week(i)}</td><th>${i + 1}. ${l[0]}<br><span class="small">${l[3][b].min} min</span></th><td>${p ? `<a href="https://computing.sg/math${p.c}/#/t/${p.id}">${p.title}</a><br><span class="small">${COUNTRIES[p.c]}, level ${p.lv}</span>` : '<span class="small">Choose a page</span>'}</td><td>${l[1].join('<br>')}</td><td>${['A robot card with the pupils\' check', 'Three questions that pupils asked', 'One pupil-made "what if"', 'One question written for a neighbour'][i]}</td></tr>`;
      }).join('')}</tbody></table>
      <p style="margin-top:14px"><b>What pupils learn about AI:</b> ${LESSONS.map(l => l[2]).join(' ')}</p>
      <p><b>After lesson 4:</b> show a colleague the topic finder and run "Robot Says" with them. Bring one piece of pupil work, with no name on it, to the last call of the course.</p>`;
    if (chosen.filter(Boolean).length === 4) markDone('planned');
  };
  [name, start, ...picks].forEach(el => el.addEventListener('input', draw));
  draw();
}

document.querySelectorAll('.band-tabs button').forEach(b => b.addEventListener('click', () => { band = b.dataset.band; set('band', band); lessons(); }));
lessons(); ask(); planner();
