// The prompts of the lesson workflow (workflow.html). Each one asks Google Gemini for ONE JSON object, so that the page
// can read the reply that the teacher pastes back and lay it out for judging. A chatbot cannot open the country sites,
// so every prompt carries the question itself. Change a reply's keys here and in the reader of workflow.js together.
import { PARTS, GROUPS } from './kinds.js?v=2';

export const DIFFICULTY = ['', 'Warm-up', 'Practice', 'Challenge'];
export const urlOf = (code, id) => `https://computing.sg/math${code}/#/t/${id}`;
const list = a => a.map((x, i) => `${i + 1}. ${x}`).join('\n');
const names = keys => { const a = keys.map(k => PARTS[k][1].toLowerCase()); return a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`; };

const ROLE = d => `You are helping a primary school maths teacher in ${d.country}. I am the teacher. You draft. I check, change and approve everything, and I answer for what reaches my pupils.`;

/** One question of a page, with what a chatbot needs in order to judge it. */
export const questionBlock = (d, t, q) => `QUESTION
From the page "${t.title}" (${d.year} ${t.lv}, ${d.country}; unit: ${t.unit}) on ${d.name}: ${urlOf(d.code, t.id)}
${t.syl?.length ? `Syllabus: ${t.syl.map(s => `${s[1]} (${s[0]}: ${s[2]}${s[3] ? ', in part' : ''})`).join('; ')}\n` : t.link ? `Syllabus note on the page: ${t.link}\n` : ''}Question ${q.n} (${DIFFICULTY[q.lv]}):
${q.text}${q.art ? `\nDrawing shown with the question: ${q.art}` : ''}${q.opts ? `\nChoices:\n${q.opts.map((o, i) => `${'ABCDEFGH'[i]}. ${o}`).join('\n')}` : ''}${q.type === 'proof' ? '\nPupils answer in their own words or with a drawing.' : ''}
${q.ans ? `Answer on the site: ${q.ans}\n` : ''}${q.sol?.length ? `Worked solution on the site:\n${list(q.sol)}` : ''}${q.list?.length ? `\nPupils check their own answer against: ${q.list.join('; ')}` : ''}`;

const NINE = `THE NINE PARTS
Singapore's Ministry of Education names three emerging 21st century competencies. We split each one into three parts:
${Object.entries(PARTS).map(([k, p]) => `- ${k} (${p[1]}, in "${GROUPS[p[0]][0]}"): ${p[2]}`).join('\n')}
The parts overlap, and one question can build several.
THE RULE: a part counts only if the pupil has to use it to answer. A festival, a place or a name in the background does not count.`;

const JSON_ONLY = `REPLY FORMAT
Reply with one JSON object in a code block and nothing else, so that my planning page can read it. Use exactly the keys shown. Write every value in plain English that a teacher can read. Inside the values use no Markdown, no line breaks and no double quotation marks. Write maths in plain text, such as 3/4, 2 × 5 and 40 min.`;

/** One round trip for step 2: Gemini judges the question against the nine parts, and suggests three ways to improve it. */
export const checkPrompt = (d, t, q, goal) => `${ROLE(d)}

${questionBlock(d, t, q)}

${NINE}

TASK 1: JUDGE THE QUESTION
Judge this one question, as it is written, against each of the nine parts. Do not rewrite it.
- "yes": the pupil has to use the part to answer.
- "partly": the part is there, but a pupil can get the answer without it.
- "no": the part is not there.
Quote the exact words of the question that are your evidence. If there are none, write "none".
You see the question as text. If a drawing or the rest of the page could change your verdict, say so in "cannot_tell".

TASK 2: SUGGEST THREE IDEAS
${goal.length ? `I want my pupils to build ${names(goal)}.` : 'Choose the one or two parts that this question could gain most naturally without changing its maths, and name them in "easiest_to_add".'} Give three different ideas for changing or extending the question so that pupils have to use ${goal.length ? names(goal) : 'those parts'} to answer it. If the question already makes pupils use them, give ideas that make it stronger.
- Idea 1 is a small change, such as one follow-up question.
- Idea 2 changes what pupils do with the question.
- Idea 3 is bolder, and still fits one lesson.
Keep the same maths topic and the same level (${d.year} ${t.lv}). Use nothing from later years. Set every idea in ${d.country}, with details that are true there.
Do not write the full task yet. I will judge your verdicts first. Then I will choose one idea, or ask for others.

${JSON_ONLY}
{
  "parts": {
${Object.keys(PARTS).map(k => `    "${k}": { "verdict": "yes, partly or no", "evidence": "words quoted from the question, or none", "reason": "one sentence" }`).join(',\n')}
  },
  "easiest_to_add": ["one or two part names that this question could gain without changing its maths"],
  "cannot_tell": "what you could not judge, or none",
  "ideas": [
    { "title": "a short name", "parts": ["part names it builds"], "change": "what changes in the question, in one or two sentences", "pupils_do": "what pupils do or say", "needed_because": "why a pupil cannot answer without this part", "watch_out": "one risk, or one thing I should check" }
  ]
}`;

const judged = final => {
  const got = Object.entries(final).filter(([, v]) => v === 'y' || v === 'p').map(([k, v]) => `${PARTS[k][1].toLowerCase()} (${v === 'y' ? 'yes' : 'partly'})`);
  return got.length ? `My judgement of the question as it is: ${got.join(', ')}. Every other part: no.` : 'My judgement: as it is, the question builds none of the nine parts.';
};

export const ideasPrompt = (d, t, q, x) => `${ROLE(d)}

${questionBlock(d, t, q)}

${NINE}

${judged(x.final)}

TASK
Brainstorm with me. Give three different ideas for changing or extending this question so that pupils have to use ${names(x.targets)} to answer it.
- Idea 1 is a small change, such as one follow-up question.
- Idea 2 changes what pupils do with the question.
- Idea 3 is bolder, and still fits one lesson.
Keep the same maths topic and the same level (${d.year} ${t.lv}). Use nothing from later years. Set every idea in ${d.country}, with details that are true there.
Do not write the full task yet. I will choose one idea, or ask for others.${x.note ? `\nAbout my class, and my own thoughts: ${x.note}` : ''}

${JSON_ONLY}
{
  "ideas": [
    { "title": "a short name", "parts": ["part names it builds"], "change": "what changes in the question, in one or two sentences", "pupils_do": "what pupils do or say", "needed_because": "why a pupil cannot answer without this part", "watch_out": "one risk, or one thing I should check" }
  ]
}`;

export const taskPrompt = (d, t, q, x) => `${ROLE(d)}

${questionBlock(d, t, q)}

${NINE}

THE IDEA I CHOSE
${x.idea.title ? `${x.idea.title}: ` : ''}${x.idea.change}${x.idea.pupils_do ? `\nPupils: ${x.idea.pupils_do}` : ''}
It must make pupils use ${names(x.targets)}.

TASK
Write this idea out as one task that is ready for my class.
- Keep the maths topic and the level: ${d.year} ${t.lv}. Use no method from later years.
- Use words and sentences that a ${d.year} ${t.lv} pupil can read alone. Set it in ${d.country}, with details that are true there.
- Choose numbers that work out cleanly.
- If pupils must hold different information, such as one clue for each partner, do not print that information in "for_pupils", or every pupil could answer alone. Put only the instructions that all pupils share in "for_pupils", and put each pupil's own information in "cards", one card for each. Otherwise leave "cards" empty.
- Work out the answer step by step. Then check it in a second, different way, and show that check.
- If there is no single right answer, give a model answer in "answer" and list what a good answer has.
- Do not give marks for the competency. Say what I should listen for instead.

${JSON_ONLY}
{
  "task": {
    "title": "a short name",
    "parts": ["part names that a pupil has to use"],
    "for_pupils": "the task, exactly as pupils will read it",
    "cards": [{ "for": "who gets this card, such as Partner A", "text": "what only this pupil reads" }],
    "answer": "the answer, or a model answer",
    "working": ["each step of the working"],
    "second_check": "the answer checked in a different way",
    "good_answer_has": ["for an open task: what a good answer has. Otherwise leave the list empty"],
    "needed_because": "why a pupil cannot answer without the part or parts",
    "listen_for": "what I should listen for while pupils work",
    "follow_up": "one question I can ask",
    "unsure": "anything you are not sure about, such as a local detail or a hard word, or none"
  }
}`;

/** A second or later draft: the same brief, the draft so far and the teacher's feedback. It also works in a new chat. */
export const revisePrompt = (brief, draft, feedback) => {
  const at = brief.indexOf('REPLY FORMAT');
  return `${brief.slice(0, at)}YOUR EARLIER DRAFT
${JSON.stringify(draft)}

MY FEEDBACK AS THE TEACHER
${feedback}

Write the draft again and act on every point of my feedback. Change nothing else. In "changes", list what you changed.

${brief.slice(at).replace(/\n\}$/, ',\n  "changes": ["what you changed, one item for each point of my feedback"]\n}')}`;
};

const AI_RULE = {
  none: 'No AI is used or talked about with pupils.',
  card: 'No AI tool and no screen. Pupils meet AI on a printed card that the teacher prepares, headed "Pretend AI answer". The card gives an answer that an AI tool might give, in one or two short sentences that sound sure. Pupils check it against their own working and say what they would keep or correct, and why. Write the exact words of each card. Use one card with a wrong answer that comes from a likely mistake, and where there is a second card or an exit task, make that one right, so that pupils cannot succeed by always saying that the AI is wrong. Say plainly that the teacher wrote the card.',
  screen: 'I may show an AI tool on the class screen and type myself. No pupil logs in or types, and no pupil\'s name, work or mark is typed in.',
};
const activityBlock = (a, i) => `Q${i + 1}. ${a.how === 'enabled' ? `A task that I approved, built on question ${a.q.n} of "${a.title}"` : `Question ${a.q.n} of "${a.title}", used as it is`} (${a.year} ${a.lv}). It builds: ${names(a.parts)}.
${a.how === 'enabled' ? `Task for pupils: ${a.task.for_pupils}${a.task.cards?.length ? `\nCards, cut apart, so that each pupil sees only their own: ${a.task.cards.map(c => `[${c.for}] ${c.text}`).join(' ')}` : ''}\nAnswer: ${a.task.answer}${a.task.working?.length ? `\nWorking: ${a.task.working.join(' ')}` : ''}${a.task.good_answer_has?.length ? `\nA good answer has: ${a.task.good_answer_has.join('; ')}` : ''}${a.task.listen_for ? `\nListen for: ${a.task.listen_for}` : ''}\nThe question it grew from: ${a.q.text.replace(/\n/g, ' ')}${a.q.art ? ` (Drawing: ${a.q.art})` : ''}` : `Question: ${a.q.text.replace(/\n/g, ' ')}${a.q.art ? ` (Drawing: ${a.q.art})` : ''}${a.q.opts ? ` Choices: ${a.q.opts.join(' / ')}.` : ''}\nAnswer: ${a.q.ans || a.q.sol.join(' ')}${a.q.list?.length ? `\nA good answer has: ${a.q.list.join('; ')}` : ''}`}`;

const OUTCOME_RULES = `- Learning outcomes: three to five. Each starts with "Pupils can", then a verb for something I can see or hear (such as explain, show, compare, check, decide, justify, make), then the maths, then how. Do not use understand, know, learn, appreciate or be aware of. Write at least one outcome for the maths and one for`;
const PLAN_KEYS = `"outcomes": [{ "id": "LO1", "text": "Pupils can ...", "kind": "maths, 21cc or ai", "parts": ["part names, for a 21cc outcome"] }]`;

/** The optional activity that shows the same question as pupils in another ASEAN country meet it. `n.twin` comes from that country's site. */
const nextDoor = (n, s) => `

THE OPTIONAL "NEXT DOOR" ACTIVITY
Add one more activity and place it ${n.pos === 'first' ? 'first, before the other activities' : 'last, after the other activities'}. Give it "optional": true and 5 to 10 minutes on top of the ${s.min} minutes, because the lesson must also work without it. It lets pupils see how the same maths is met in ${n.twin.country}, so that they come to appreciate a neighbour's way of life.
This is ${n.twin.q ? `the same question as Q${n.act + 1}` : `the page on the same topic as Q${n.act + 1}`}, as pupils in ${n.twin.country} meet it on ${n.twin.site} (${n.twin.url}):
${n.twin.story ? `The page opens with: ${n.twin.story}\n` : ''}${n.twin.q ? `Question ${n.twin.q.n}: ${n.twin.q.text.replace(/\n/g, ' ')}${n.twin.q.art ? ` (Drawing: ${n.twin.q.art})` : ''}${n.twin.q.opts ? ` Choices: ${n.twin.q.opts.join(' / ')}.` : ''}` : ''}
In the activity, pupils compare it with Q${n.act + 1}: what is the same (the maths) and what differs (such as names, food, money, places and work). They learn one true thing about life in ${n.twin.country} from it, and each pupil writes one question to ask a pupil there.
Use only details about ${n.twin.country} that are in the text above. If you add any other detail, name it in "unsure" and ask me to check it. No stereotypes, and do not invent customs.
Write one learning outcome for this activity (kind "21cc", with the part global or crosscultural) and one assessment. In "uses", write "next door".`;

export const lessonPrompt = (d, acts, s) => `${ROLE(d)}

TASK
Draft one lesson plan for my class. Build it on the activities below, which I have judged and approved. Use every one of them, with its wording and its answer unchanged.

MY CLASS
Class: ${d.year} ${s.lv}${s.cls ? `, ${s.cls}` : ''}, ${d.country}. Length of the lesson: ${s.min} minutes.${s.know ? `\nWhat pupils already know, and what they find hard: ${s.know}` : ''}
AI in the lesson: ${AI_RULE[s.ai]}${s.aiGoal && s.ai !== 'none' ? '\nInclude one learning outcome about AI that fits this rule (kind "ai"). It names something that pupils do, such as check a claim, say which question an answer really answers, or make a question clearer. A main activity must work towards it, not only an optional one.' : ''}${s.ai === 'card' ? '\nIn "materials", put one item for each card. It starts with the words Pretend AI answer card, followed by the words on the card.' : ''}

THE APPROVED ACTIVITIES
${acts.map(activityBlock).join('\n\n')}

WHAT THE PLAN MUST HAVE
${OUTCOME_RULES} each of these parts: ${names([...new Set(acts.flatMap(a => a.parts))])}.
- Learning activities: each one says what I do and what pupils do, how long it takes and which outcomes it works towards. Every outcome needs at least one activity. The minutes must add up to ${s.min}. In "uses", name the approved activity (Q1, Q2 ...) or write "none".
- Assessments: at least one for every outcome. Each says what pupils do to show the outcome, what I will see or hear if they have attained it, and what I do next if they have not. No marks for a competency.
- Support for pupils who are stuck, and a stretch for pupils who finish early.${s.nd?.on && s.nd.twin ? nextDoor(s.nd, s) : ''}

${JSON_ONLY}
{
  "lesson": {
    "title": "a short name for the lesson",
    ${PLAN_KEYS},
    "activities": [{ "id": "A1", "title": "a short name", "minutes": 10, "uses": "Q1 or none", "grouping": "class, groups, pairs or alone", "teacher_does": "what I do and say", "pupils_do": "what pupils do", "outcomes": ["LO1"], "ai_use": "${s.ai === 'screen' ? 'none, or what I show on the class screen' : s.ai === 'card' ? 'printed card, or none' : 'none'}", "optional": false }],
    "assessments": [{ "id": "AS1", "outcome": "LO1", "when": "during A2, or at the end", "task": "what pupils do to show it", "attained_if": "what I see or hear", "if_not": "what I do next" }],
    "materials": ["what I need to prepare"],
    "support": "for pupils who are stuck",
    "stretch": "for pupils who finish early",
    "unsure": "anything I should check, or none"
  }
}`;

export const LEADERS = {
  teachers: 'Teacher leaders: colleagues who teach these classes. I brief them.',
  students: 'Student leaders: older pupils, such as Primary 5 and 6 maths leaders, who lead small groups. A teacher is in the room.',
  both: 'Teacher leaders run each session, and student leaders lead the small groups in it.',
};
/** `acts` are the approved activities, which the lesson plan names only as Q1, Q2 and so on. `twin` is the question of the optional activity. */
export const cascadePrompt = (d, lesson, s, acts, twin) => `${ROLE(d)}

TASK
Adapt the lesson plan below into a cascade plan. ${s.taught === 'yes' ? 'The lesson is approved, and I have taught it to one class.' : 'The lesson is approved for planning, but I have not taught it yet. Do not write as if I had. In "unsure", list what I should check when I teach it first.'} Leaders will then take it to many more pupils. Tailor it to those pupils. Do not only copy it.

THE APPROVED LESSON PLAN
${JSON.stringify(lesson)}

THE APPROVED TASKS, WITH THEIR ANSWERS
The lesson plan names them as Q1, Q2 and so on.
${acts.map(activityBlock).join('\n\n')}${twin ? `\n\nThe question of the optional activity, from ${twin.site} (${twin.country}): ${twin.q.text.replace(/\n/g, ' ')}${twin.q.art ? ` (Drawing: ${twin.q.art})` : ''}${twin.q.opts ? ` Choices: ${twin.q.opts.join(' / ')}.` : ''}` : ''}
${s.taught === 'yes' && s.saw ? `\nWHAT I SAW WHEN I TAUGHT IT\n${s.saw}\n` : ''}
WHO LEADS
${LEADERS[s.who]}

THE PUPILS IT MUST REACH
Levels: ${s.levels.map(l => `${d.year} ${l}`).join(', ')}. About ${s.size || 'the whole level'}.
What these pupils are like: ${s.profile || 'mixed readiness; say what you assumed in "unsure"'}
Each session lasts ${s.min} minutes. Where and when: ${s.where}. To finish within: ${s.weeks} weeks.
AI in the sessions: ${AI_RULE[s.ai]} Student leaders never operate an AI tool.${s.ai === 'none' ? ' Leave out any outcome about AI.' : ''}

WHAT THE PLAN MUST HAVE
- If the approved lesson has an optional activity about another country, keep it optional, and keep what it says about that country unchanged.
- "adaptations": what you changed from the approved lesson for these pupils and these leaders, and why. If you change a task, name it (Q1, Q2 ...). Keep the approved tasks and their answers correct. If you change a number for a younger or older level, work out the new answer and say so.
- A briefing for the leaders: what happens in it, and what a leader can do at the end of it, so that I know who is ready to lead.
${OUTCOME_RULES} every part that the approved lesson builds.
- Keep every learning outcome that the lesson itself works towards: the maths, each 21cc part${s.ai === 'none' ? '' : ', and the outcome about AI if the lesson has one'}. Keep its "kind" and its "parts". You may make its words simpler for these pupils, but do not drop it. An outcome of the optional activity may be left out.
- Sessions: each one says who leads it, and what the leader does and what pupils do, step by step, with minutes that add up to the session. Every outcome needs at least one session.
- Assessments: at least one for every outcome, light enough for a leader to run. Each says what pupils do, what shows the outcome is attained, who collects the evidence, and what happens if it is not attained.
- A week-by-week rollout that names who does what.
- Safeguards: what leaders must not do, and when they call a teacher.

${JSON_ONLY}
{
  "cascade": {
    "title": "a short name",
    "for_whom": "one sentence on the pupils it reaches and who leads",
    "adaptations": [{ "change": "what you changed", "why": "why it suits these pupils or leaders" }],
    ${PLAN_KEYS},
    "leader_brief": { "minutes": 30, "steps": ["what happens in the briefing"], "ready_when": ["what a leader can do at the end of it"] },
    "sessions": [{ "id": "S1", "title": "a short name", "minutes": ${s.min}, "led_by": "who leads", "steps": [{ "minutes": 5, "leader_does": "what the leader does and says", "pupils_do": "what pupils do" }], "outcomes": ["LO1"], "ai_use": "${s.ai === 'screen' ? 'none, or what a teacher shows' : s.ai === 'card' ? 'printed card, or none' : 'none'}" }],
    "assessments": [{ "id": "AS1", "outcome": "LO1", "when": "in S1, or after", "task": "what pupils do to show it", "attained_if": "what the leader sees or hears", "collected_by": "who keeps the evidence", "if_not": "what happens next" }],
    "rollout": [{ "when": "Week 1", "what": "what happens", "who": "who does it" }],
    "safeguards": ["what leaders must not do, and when they call a teacher"],
    "unsure": "anything I should check, or none"
  }
}`;
