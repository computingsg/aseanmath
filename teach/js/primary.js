// The course for primary maths teachers in Singapore: 8 hours in 8 parts. Each part is data, drawn by widgets.js.
import { h, mount, copy } from './widgets.js';
import { KINDS, GROUPS } from './kinds.js';
import { done, plan, markDone, get } from './store.js';
import { tutorPrompt } from './prompts.js';

const SKILLS = [
  ['How AI gets maths right and wrong', 'I can say why a chatbot writes a fluent solution with a wrong step.'],
  ['Writing a prompt for a maths task', 'My prompt gives the level, the topic, the task and what to keep.'],
  ['Checking a page for the three competencies', 'I can tell a question that needs the competency from one that only mentions it.'],
  ['Strengthening a task with AI', 'I get a usable task and I check its maths before pupils see it.'],
  ['Socratic tutoring', 'I ask a smaller question instead of giving the answer, and I can set an AI tutor to do the same.'],
  ['Safe and fair use with primary pupils', 'I know what each level may do, and I keep pupils\' details out of AI tools.'],
  ['Leading my pupils and colleagues', 'I can run the four class lessons and show a colleague how.'],
];
const src = (text, url) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const MOE = 'https://www.moe.gov.sg/news/parliamentary-replies/20260506-ai-usage-in-schools';

const PARTS = [
  { title: 'Set off', mode: 'Online, live', min: 30, tags: ['AI fundamentals'],
    lead: 'Meet the group, see where you are starting from, and choose the maths you will work on.',
    read: `<h3>What this course is</h3>
      <p>Most AI courses for teachers teach the tool. This one teaches the tool on the maths you teach next week. In every part you work on a real page from <a href="../../mathsg/" target="_blank" rel="noopener">SG Maths Thinkers</a>, and you leave with four class lessons that you can run.</p>
      <p>The whole course is one loop, done several times: <b>find</b> a page, <b>check</b> it against the three emerging 21st century competencies, <b>strengthen</b> it with AI, and <b>tutor</b> it with questions. At the end you move the same page to another ASEAN country.</p>
      <h3>What you need</h3>
      <ul><li>A laptop, and a Google account that can open Gemini. Your school account is best, because Google does not use what you type there to train its models.</li>
      <li>The scheme of work for one class you teach next term.</li><li>A colleague to pair with. Every workshop part has a task for two.</li></ul>`,
    acts: [{ id: 'map0', kind: 'map', label: 'Rate yourself', title: 'Your skill map at the start', key: 'map0', skills: SKILLS,
      intro: 'The tutor you will meet in Part 5 keeps a map like this for its learner. Start with your own. You will fill it in again at the end.' }],
    todo: ['Before Part 1', `Open the <a href="finder.html?c=sg">topic finder</a>, choose your level, and put two pages on your plan: one that you will teach in the next month, and one that your pupils usually find hard.`] },

  { title: 'What AI does with a maths question', mode: 'Online, on your own', min: 60, tags: ['AI fundamentals'],
    lead: 'A chatbot can write a solution that reads well and is wrong. See where that happens, and what it does to learning.',
    read: `<h3>It predicts words</h3>
      <p>A chatbot writes the words that are likely to come next, given everything it has read. On a common type of question that is usually right. On a question with a twist, such as counting gaps and not posts, the likely words can be the wrong ones, and the tone stays just as sure.</p>
      <p>Newer tools check sums better than older ones, and some run a calculator behind the scenes. They still slip on conditions, drawings, units and "one more or one less". So the habit to teach is the one maths already has: check the answer another way.</p>`,
    acts: [
      { id: 'spot-stairs', kind: 'spot', label: 'Spot the slip', title: 'Climbing stairs (Primary 2)', from: 'A chatbot answered this question from the Climbing Stairs page:',
        intro: '<b>Wei Ming walks up from level 1 to level 4 in 6 minutes. At the same speed, how long will he take from level 1 to level 7?</b> Tap the first line that goes wrong.',
        lines: [['He takes 6 minutes to reach level 4.', 0, 'True. It is given.'], ['So one level takes 6 ÷ 4 = 1.5 minutes.', 1, 'From level 1 to level 4 he climbs 3 flights, not 4. One flight takes 6 ÷ 3 = 2 minutes.'], ['Level 7 is 7 levels up, so he takes 7 × 1.5 minutes.', 0, 'The same slip again, but it started in line 2.'], ['He takes 10.5 minutes.', 0, 'The answer is 6 flights × 2 minutes = 12 minutes.']],
        done: 'The chatbot counted levels. The pupil has to count the climbs between them. This is the commonest slip on the page, and the sure tone hides it.' },
      { id: 'spot-log', kind: 'spot', none: true, label: 'Spot the slip', title: 'Cutting logs (Primary 2)', from: 'A chatbot answered this question from the Cutting Logs page:',
        intro: '<b>A scout leader saws a log into 4 pieces. Each cut takes 3 minutes. How long does she take?</b> Tap the first line that goes wrong, or say that every line is right.',
        lines: [['4 pieces need 3 cuts, because the last cut makes two pieces.', 0], ['Each cut takes 3 minutes.', 0], ['3 cuts × 3 minutes = 9 minutes.', 0]],
        done: 'Every line is right this time. Checking means reading each step, not expecting a mistake. Pupils who learn that "the robot is always wrong" have learnt the wrong thing.' },
      { id: 'guess-exam', kind: 'guess', label: 'Predict, then see', title: 'What happens when the AI is taken away?', min: -30, max: 30, start: 0, unit: '%', answer: -17,
        ask: 'In a study of nearly 1,000 secondary school pupils, one group practised maths with an ordinary chatbot. In practice they did 48% better than pupils with no AI. Then everyone sat an exam without AI. How did the chatbot group do, compared with pupils who had never used it?',
        reveal: `They did <b>17% worse</b>. Many had asked for the answer and copied it. A second group used a chatbot that was told to give hints and not answers. They did 127% better in practice and the same as the others in the exam, so the harm had gone. The pupils were older than yours and the study was in Turkey, so read it as a warning and not as a measurement of your class. ${src('Bastani and others, PNAS, 2025', 'https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education')}` },
      { id: 'order-who', kind: 'order', label: 'Put in order', title: 'Who is doing the thinking?', top: 'The AI does the thinking', bottom: 'The pupil does the thinking',
        how: 'Four ways to use AI on the same question. Put them in order.',
        items: [['The pupil types the question and copies the answer.', 'Nothing is asked of the pupil.'], ['The pupil reads the AI\'s worked solution, then tries a similar question.', 'The method came from the AI. The pupil repeats it.'], ['The pupil tries twice, then gets one hint from the AI.', 'The pupil has already struggled with it, so the hint lands on something.'], ['The pupil solves it alone. Then the AI asks "How do you know?" and the pupil defends the answer.', 'The AI adds a demand. It takes none away.']],
        done: 'That is the order we would give. The rest of the course stays at the bottom of this list.' },
    ],
    todo: ['Try it in Gemini', 'Open one page from your plan and type its first ★★★ question into Gemini. Read the answer line by line, as you did above. Was it right? Then ask, "Check your answer in a different way." Note what you saw for the workshop.'] },

  { title: 'Safe and fair in a primary school', mode: 'Online, on your own', min: 45, tags: ['AI ethics, privacy and security'],
    lead: 'What pupils may do at each level, what never goes into an AI tool, and how MOE\'s four principles look in a maths lesson.',
    read: `<h3>The rule changes at Primary 4</h3>
      <p>MOE told Parliament in May 2026 that pupils in Primary 1 to 3 will not be given work that requires them to use AI directly, and that pupils in Primary 4 to 6 use only AI tools designed for education, with a teacher supervising. ${src('MOE reply, 6 May 2026', MOE)}</p>
      <p>Gemini is a general tool, so in this course <b>you</b> use it: to prepare, and from Primary 4 on the class screen, with you typing. The learning assistants inside the Student Learning Space are MOE's own tools for pupils, and they come first. If your school has other rules, they win.</p>`,
    acts: [
      { id: 'dial-levels', kind: 'dial', label: 'Slide and read', title: 'What may my pupils do?', label2: 'Level', how: 'Slide from Primary 1 to Primary 6. Each stop gives the rule and one activity from this course.',
        stops: [
          ['P1', 'Primary 1 · no AI in pupils\' hands', '<p>Pupils learn what a machine can get wrong, with no screen. <b>Robot Says:</b> a card reads "Arjun has 12 sweets and his sister has 6. Robot says: give her 6." Pupils test it with counters.</p>'],
          ['P2', 'Primary 2 · no AI in pupils\' hands', '<p><b>Robot Says</b> with the stairs question from Part 1. Pupils walk it on a number line on the floor and find the flight that the robot counted twice.</p>'],
          ['P3', 'Primary 3 · no AI in pupils\' hands', '<p><b>Question partners:</b> pairs tutor each other with three question cards and may not give the answer. A robot card says that 18.6 is smaller than 18.59 because 6 is smaller than 59.</p>'],
          ['P4', 'Primary 4 · you lead, on the class screen', '<p>You type a chickens-and-rabbits question into the AI tool on the screen. Pupils solve it first by supposition, then check the tool\'s working line by line. No pupil logs in.</p>'],
          ['P5', 'Primary 5 · you lead, on the class screen', '<p>The class answers a Socratic tutor together. Pairs agree on an answer before you type it, and the class decides when the tutor is wrong.</p>'],
          ['P6', 'Primary 6 · you lead, on the class screen', '<p>The class judges a question that the AI rewrote, using the must-do rule from Part 3. Pupils say where AI was used, which is the habit that secondary school will ask of them.</p>'],
        ] },
      { id: 'redact', kind: 'redact', label: 'Tap to remove', title: 'Clean the prompt',
        intro: 'A teacher is about to send this to a chatbot. The request is fine. Some of the details are not.',
        text: 'My pupil [[Tan Wei Jie|a name]] from [[4 Kindness|a class, which narrows it to a few children]] at [[Harmony Primary School|a school]] scored [[12 out of 40|a mark that belongs to a named child]] on the fractions quiz and [[has dyslexia|health information]] . His mother\'s number is [[9000 0000|a phone number]] . Write three practice questions on equivalent fractions for him.',
        better: 'A Primary 4 pupil finds equivalent fractions hard and reads slowly. Write three practice questions with short sentences and one picture each.',
        after: `MOE requires schools to check that nothing that identifies a person goes into a commercial AI tool. ${src('MOE reply, 6 May 2026', MOE)} Describe the need, never the child.` },
      { id: 'match-principles', kind: 'match', label: 'Join the pairs', title: 'MOE\'s four principles in a maths lesson',
        intro: `MOE's framework for AI in education has four principles. Join each one to the classroom moment that shows it. ${src('AI in Education framework', 'https://www.learning.moe.edu.sg/about/ai-in-sls/responsible-ai/ai-in-education-framework/')}`,
        pairs: [['Agency', 'You read the AI\'s new question and decide not to use it. Pupils still choose their own method.', 'People keep the choice and the control.'], ['Inclusivity', 'The strengthened task also works for a pupil who reads slowly and for one with no device at home.', 'Nobody is left behind by the tool.'], ['Fairness', 'You tell the class that the robot card was written by AI, and you have checked its answer yourself.', 'Open about where AI was used, and accurate.'], ['Safety', 'No names, marks or photos of pupils are typed into the tool.', 'Privacy and well-being come first.']],
        done: 'All four joined. Agency is the one this course leans on most: the AI proposes, and you decide.' },
    ],
    todo: ['Before the workshop', 'Ask your head of department or ICT head which AI tools your school has approved for teachers, and whether Gemini is on in your school Google account. Bring the answer.'] },

  { title: 'Find and check', mode: 'Workshop, in person', min: 75, tags: ['Teaching about AI', 'AI usage'],
    lead: 'Learn the three competencies well enough to argue about them, then check a real page yourself before you ask the AI.',
    read: `<h3>Three competencies, nine parts</h3>
      <p>MOE's emerging 21st century competencies are <b>A</b> critical, adaptive and inventive thinking, <b>B</b> communication, collaboration and information skills, and <b>C</b> civic, global and cross-cultural literacy. ${src('MOE, 21st Century Competencies', 'https://www.moe.gov.sg/education-in-sg/21st-century-competencies')} The country sites label a question with one of twelve kinds of task, such as "Spot the error" or "What if it changes?", and each kind builds one part of A, B or C.</p>
      <h3>The must-do rule</h3>
      <p>A competency counts only if the pupil has to use it to answer. Beads for Racial Harmony Day are not cross-cultural if any beads would do. "Explain your answer" after 6 × 7 is not communication, because there is nothing to explain. This rule is what you will hold the AI to.</p>`,
    acts: [
      { id: 'sort-nine', kind: 'sort', label: 'Sort the cards', title: 'Nine questions, three competencies', bins: ['A · Thinking', 'B · Communicating', 'C · Citizenship'],
        intro: 'Nine questions from SG Maths Thinkers. Each was labelled with one competency. Where would you put it?',
        cards: [
          ['Wei Ming adds three odd numbers. Can his answer be 20? <small>P2</small>', 0, 'Critical thinking: can you be sure?'],
          ['What if the last buyer pays less? This time Uncle sells the robot for only $38. <small>P2</small>', 0, 'Adaptive thinking: the condition changes.'],
          ['Invent two different rules that both make 2 ☆ 3 = 10. <small>P5</small>', 0, 'Inventive thinking.'],
          ['Uncle Ravi still thinks he earned $15. Write or draw it so that he can follow. <small>P2</small>', 1, 'Communication: there is a listener to convince.'],
          ['Find the date of the picnic. Each partner opens only their own clues. <small>P3</small>', 1, 'Collaboration: neither set of clues is enough alone.'],
          ['The Green Club\'s graph shows the days with rain. How many more in November than in September? <small>P3</small>', 1, 'Information skills: reading data.'],
          ['Many elderly residents live in Block D. Where would you put the bench, and why? <small>P4</small>', 2, 'Civic literacy: a decision for people who live here.'],
          ['Thailand counts its years in the Buddhist Era, 543 more than ours. What is 2026 there? <small>P3</small>', 2, 'Global literacy.'],
          ['Wei Ming\'s family chooses only even amounts for a red packet. Which amounts can they use? <small>P2</small>', 2, 'Cross-cultural literacy: the custom is the rule of the question.'],
        ], done: 'All nine match the labels on the site. If you disagreed with one on the way, say why to your partner. The labels are a first pass, and a teacher\'s reason beats them.' },
      { id: 'sort-mustdo', kind: 'sort', label: 'Sort the cards', title: 'Has to, or only in the background?', bins: ['The pupil has to use it', 'Only in the background'],
        intro: 'Each question claims a competency. Apply the must-do rule.',
        cards: [
          ['<b>Cross-cultural:</b> Chloe makes a bracelet for Racial Harmony Day: red, blue, blue, red, blue, blue … What colour is the 20th bead?', 1, 'Any beads would do. The day is decoration.'],
          ['<b>Cross-cultural:</b> Arjun wants his kolam grid to be symmetrical about both lines. What is the smallest number of squares he must colour?', 0, 'The symmetry of the kolam is the maths, and the page says what a kolam is.'],
          ['<b>Civic:</b> At the hawker centre, Aunty buys 8 packets of chicken rice at $4.25 each. How much does she pay?', 1, 'A local setting. Nothing about living here is decided or learnt.'],
          ['<b>Global:</b> Classes in Singapore, Yangon, Jakarta and Tokyo want one video call. When are all four in school?', 0, 'The pupil has to work with the other countries\' clocks.'],
          ['<b>Communication:</b> What is 6 × 7? Explain your answer.', 1, 'There is nothing to explain, and nobody to explain it to.'],
          ['<b>Critical thinking:</b> Two pupils work out 438 + 98 in different ways. Which way would you choose, and why?', 0, 'The pupil has to weigh two methods and give a reason.'],
        ], done: 'You have the rule. Most AI-written "21st century" questions fail it in the first three ways.' },
    ],
    todo: ['With your partner (40 minutes)', `<ol><li>Open one page from your plan in the <a href="finder.html">topic finder</a>. Read the page itself, all of its questions.</li><li>Each of you records "My judgement" for A, B and C <b>before</b> looking at the other's.</li><li>Copy the prompt under <b>1 · Check it</b> into Gemini. Where does it disagree with you? Who is right? Quote the question that settles it.</li><li>Tell the room one place where the AI was too generous.</li></ol>`] },

  { title: 'Strengthen and adapt', mode: 'Workshop, in person', min: 90, tags: ['AI usage and implementation'],
    lead: 'Get the AI to add one task that needs a competency, check what comes back, then move the page to another country.',
    read: `<h3>A good prompt is a good brief</h3>
      <p>Tell the AI what you would tell a new colleague: the level, the page, the one thing to add, what must stay the same, and what to hand back. Ask for the working and a second check, because you will mark its maths before any pupil sees it. Ask it to say what it is unsure of. It will not always know, but when it does say so, it saves you time.</p>`,
    acts: [
      { id: 'order-ladder', kind: 'order', label: 'Put in order', title: 'Four ways to "improve" one question', top: 'Adds least', bottom: 'Adds most',
        how: 'The page: trees are planted every 5 m along a 20 m path, with a tree at both ends. An AI offers four changes. Order them by how much adaptive thinking they add.',
        items: [['Set the story at Chinese New Year and plant kumquat trees.', 'New decoration. The thinking is the same.'], ['Make the path 40 m long and the gap 8 m.', 'More practice of the same rule. Useful, but nothing has to be rethought.'], ['"What if there is no tree at either end? Say more or fewer before you work it out."', 'The condition changes, and the pupil predicts first.'], ['"Change one thing about the path yourself. Tell your partner which rule still works, and why."', 'The pupil chooses the change and has to explain what carries over.']],
        done: 'Yes. The first two are what you get from a lazy prompt. The last two are what the must-do rule asks for.' },
      { id: 'build', kind: 'build', label: 'Build it', title: 'Build your prompt, block by block',
        intro: 'Choose the page and the thinking to add, then snap on the guards. The prompt on the right changes as you build. The finder writes a fuller one for a page on your plan. Here you learn what goes into it.' },
      { id: 'spot-output', kind: 'spot', multi: true, label: 'Mark the draft', title: 'The AI hands back a task. Would you use it?', from: 'You asked for one "Explain your thinking" task for the Climbing Stairs page (Primary 2). The AI wrote:',
        intro: 'Tap every line that you would not let through.',
        lines: [
          ['Task: Mei walks up from level 1 to level 5 in 8 minutes. How long will she take from level 1 to level 10?', 0, 'Same idea, new numbers, and they work out: 4 flights, 2 minutes each.'],
          ['Explain to your partner why the answer is not 16 minutes.', 0, 'This is the task you asked for. It names the tempting wrong answer and gives the pupil a listener.'],
          ['Answer: 20 minutes, because level 10 is 10 flights and each flight takes 2 minutes.', 1, 'Level 1 to level 10 is 9 flights, so 18 minutes. The AI made the slip that the page is about.'],
          ['In your explanation, use the term "proportional reasoning".', 1, 'Not a Primary 2 word, and not needed.'],
          ['Marking: 2 marks for a clear explanation, 1 mark for a partial one.', 1, 'The sites never score a competency. Stars are for the maths. Use a checklist the pupil can tick.'],
          ['Listen for: does the pupil count the flights, or the levels?', 0, 'Exactly what to listen for.'],
        ],
        done: 'Three lines had to go: a wrong answer, a word that is too hard, and marks for a competency. The task itself was good. That is typical: keep the idea, and redo the answer yourself.' },
      { id: 'spot-swap', kind: 'spot', multi: true, label: 'Mark the draft', title: 'The page moves to Timor-Leste', from: 'You asked the AI to set Chickens and Rabbits (10 heads, 28 legs, on a farm in Kranji) in Timor-Leste. It changed these things:',
        intro: 'Tap every change that you would not accept.',
        lines: [
          ['The farm in Kranji becomes a grandmother\'s yard near Lospalos.', 0, 'A real town in the east of Timor-Leste. The country\'s own site uses it.'],
          ['The rabbits become goats.', 0, 'Goats are common there, and they still have 4 legs, so the maths holds.'],
          ['The rabbits become ducks, which more families keep.', 1, 'Ducks have 2 legs like chickens, so the puzzle falls apart.'],
          ['Arjun and Chloe become Tomás and Zélia.', 0, 'Names the Timor-Leste site uses.'],
          ['The class is on a trip to see Komodo dragons on the island.', 1, 'Komodo dragons live in Indonesia. The AI made up a local detail, with full confidence.'],
          ['There are now 10 heads and 27 legs, to make it new.', 1, 'Chickens and goats can never have an odd number of legs between them.'],
        ],
        done: `Three had to go. One broke the maths, one broke the numbers, and one was a made-up fact about a neighbour. The first two you can check alone. For the third, look at <a href="../../mathtl/#/t/t21" target="_blank" rel="noopener">the page on TL Maths Thinkers</a>, or ask someone from there.` },
    ],
    todo: ['With your partner (40 minutes)', `<ol><li>In the <a href="finder.html">finder</a>, open your page and copy <b>2 · Strengthen it</b> into Gemini, for the competency you judged weakest.</li><li>Mark the draft as you did above: redo the maths, apply the must-do rule, read it as your weakest reader would.</li><li>Then copy <b>4 · Set it in another country</b>. Compare what Gemini wrote with the real page of that country under "The same page in another country". What did the AI get wrong about your neighbour?</li><li>Keep the task that survived. It goes into your class plan in Part 6.</li></ol>`] },

  { title: 'Tutor with questions', mode: 'Workshop, in person', min: 90, tags: ['Teaching about AI', 'AI usage'],
    lead: 'Learn the moves of a Socratic tutor by making them yourself, then set an AI tutor to make the same moves on your topic.',
    read: `<h3>A tutor that will not give the answer</h3>
      <p>In November 2026 the trading firm Jane Street published the tutoring prompt that its own staff use, as a free "skill" for AI tools. ${src('Jane Street agent skills, MIT licence', 'https://github.com/janestreet/agent_skills')} It starts with a short diagnostic, keeps a map of small skills at levels 0 to 5, asks one question at a time, answers a wrong reply with a smaller question, and raises a level only after two separate checks.</p>
      <p>It was written for adults who teach themselves, and it is blunt on purpose. For primary pupils we have rewritten it: a teacher is always in charge, questions are short and use real objects, a hint comes after two wrong tries, praise is warm but honest, and it never asks for a personal detail. That version is <a href="skills/primary-maths-tutor/SKILL.md" target="_blank" rel="noopener">primary-maths-tutor</a>.</p>`,
    acts: [
      { id: 'role-arjun', kind: 'role', label: 'Role play', title: 'You are the tutor', pupil: 'Arjun', max: 5, start: 'a',
        scene: '<b>Arjun, Primary 2,</b> has just read: "Wei Ming walks up from level 1 to level 4 in 6 minutes. How long will he take from level 1 to level 7?" Choose what you say. Watch how much of the thinking stays with him.',
        nodes: {
          a: { says: 'Level 4 took 6 minutes, so one level is 6 ÷ 4. Level 7 is 7 of those. Ten and a half minutes!', options: [
            { t: 'Not quite. There are only 3 flights to level 4, so each takes 2 minutes. The answer is 12.', tell: 1, why: 'You gave the answer. Watch what happens when the numbers change.', next: 'told' },
            { t: 'Good try, Arjun! You are so close. Have another go.', why: 'Kind, but it tells him nothing about where to look.', next: 'guess' },
            { t: 'Stand on level 1. How many flights of stairs do you climb to get to level 2?', gain: 1, why: 'A smaller question that he can answer, and that points at the slip.', next: 'b' }] },
          told: { says: 'Oh. OK, 12.', options: [
            { t: 'Good. Next question.', why: 'He has the number, not the idea. Nothing was checked.', next: 'end' },
            { t: 'Try this one. How long from level 1 to level 10?', gain: 0, why: 'Testing the same idea with new numbers shows what he really has.', next: 'told2' }] },
          told2: { says: 'Um … 10 times 2. Twenty minutes?', options: [
            { t: 'No, it is 18. Remember, take away one.', tell: 1, why: 'A rule to memorise. It will be gone by next week.', next: 'end' },
            { t: 'Let us go back. Stand on level 1. How many flights do you climb to get to level 2?', gain: 1, why: 'Back to a question he can answer himself.', next: 'b' }] },
          guess: { says: 'Is it 10? Or 11?', options: [
            { t: 'It is 12. Let me show you why.', tell: 1, why: 'He was guessing, and now he is listening. Neither is thinking.', next: 'told' },
            { t: 'Stand on level 1. How many flights of stairs do you climb to get to level 2?', gain: 1, why: 'A smaller question that points at the slip.', next: 'b' }] },
          b: { says: 'One.', options: [
            { t: 'And from level 1 to level 4?', gain: 1, why: 'One step at a time, and you waited.', next: 'c' },
            { t: 'Right! So you see, the flights are always one fewer than the level. Level 4 means 3 flights.', tell: 1, why: 'He was one question away from saying this himself.', next: 'c2' }] },
          c: { says: 'One, two, three. Three! Not four! So 6 minutes is for 3 flights … 2 minutes each.', options: [
            { t: 'Yes. So how long to level 7?', gain: 1, why: 'He corrected himself. Now he applies it.', next: 'd' },
            { t: 'Are you sure? Your first way gave 1.5 minutes. Why is that one wrong?', gain: 2, why: 'You made him defend the right answer. He has to say what was wrong with the old one.', next: 'c3' }] },
          c2: { says: 'OK. Three flights. So 2 minutes each.', options: [
            { t: 'So how long to level 7?', gain: 1, why: 'He can apply what you told him.', next: 'd' }] },
          c3: { says: 'Because I counted level 1 like a climb. But I was already there!', options: [
            { t: 'So how long to level 7?', gain: 0, why: 'In his own words. That is the idea of the whole page.', next: 'd' }] },
          d: { says: 'Level 7 is 6 flights. 6 times 2 is 12 minutes.', options: [
            { t: 'Well done! You have mastered this.', why: 'One right answer, straight after help, is not yet mastery. The tutor\'s rule is two separate checks.', next: 'end' },
            { t: 'Here is a different one. A saw cuts a log into 4 pieces. How many cuts?', gain: 1, why: 'The same idea in a new setting. This is the second check.', next: 'e' }] },
          e: { says: 'Four … no, wait. Three! It is like the stairs.', next: 'end', options: [{ t: 'What is the same about them?', gain: 0, why: 'He made the link himself. Now he names it.', next: 'f' }] },
          f: { says: 'You count the gaps, not the things.' },
          end: {},
        },
        best: 'Arjun found the slip, said why his first way was wrong, and carried the idea to a new problem. You asked, and you waited.',
        other: 'Try again and see how far he gets when every reply of yours is a question that he can answer.' },
      { id: 'order-loop', kind: 'order', label: 'Put in order', title: 'What the AI tutor does, in order', top: 'Start of the lesson', bottom: 'End of the lesson',
        items: [['Asks three quick questions, from easy to hard, and teaches nothing yet.', 'The diagnostic comes first, so that it starts where the learner is.'], ['Shows the skill map and says where it will start.', 'The learner and the teacher can see the plan and change it.'], ['Asks one question and waits.', 'One question. No hint after it.'], ['Answers a wrong reply with a smaller question.', 'It points at the slip without naming it.'], ['After two wrong tries gives a hint, then asks again with new numbers.', 'Help comes late, and is checked straight away.'], ['Raises the level after a second right answer, later in the lesson.', 'Levels are earned on two checks, not one.'], ['Gives the teacher the final map and the mistakes it saw.', 'The summary is for you. It is tomorrow\'s lesson.']],
        done: 'That is the loop in primary-maths-tutor. You made most of these moves with Arjun.' },
      { id: 'tutor', kind: 'tutor', label: 'Build it', title: 'Set up the tutor for your topic',
        intro: 'Choose a page from your plan, or type a topic. Copy the prompt into a new Gemini chat and answer as one of your pupils would, slips included.',
        after: 'Gems, the saved custom chatbots in Gemini, are being replaced by "skills". In December 2026 skills needed an adult\'s personal Google account, and school accounts keep Gems until June 2027 at the earliest. Pasting the prompt into a chat works in every account, so that is what this course uses.' },
    ],
    todo: ['With your partner (35 minutes)', `<ol><li>One of you is the pupil, with the page open. The other types for the "class". Run the tutor for ten minutes.</li><li>Stop it once when its maths is wrong or its question is too long, and say so in the chat. Does it recover?</li><li>Type <b>stop</b>. Read the map and the mistakes it lists. Would you agree with its levels?</li><li>Swap roles on the second page.</li></ol>`] },

  { title: 'Plan the class lessons', mode: 'Workshop, in person', min: 60, tags: ['Teaching about AI'],
    lead: 'Turn what you made into four lessons for your own class, and one hour for your department.',
    read: `<h3>What you take back</h3>
      <p>AI Ready ASEAN asks every teacher to leave its courses with a lesson plan and a plan for training pupils. Yours is four short lessons on maths you were going to teach anyway: <b>Robot Says</b> (find the slip), <b>Question Partners</b> (tutor with questions), <b>What If?</b> (strengthen a question) and <b>Next Door</b> (the same maths in another ASEAN country). The <a href="class.html">class kit</a> has each lesson for Primary 1 to 3, with no AI in pupils' hands, and for Primary 4 to 6, with you leading on the class screen.</p>`,
    acts: [
      { id: 'sort-bands', kind: 'sort', label: 'Sort the cards', title: 'Which classes can do this?', bins: ['Any primary class', 'Primary 4 to 6, with me leading', 'Not in primary school'],
        cards: [
          ['Pupils find the slip in a robot\'s answer that is printed on a card.', 0, 'No AI is used in the room. You prepared the card.'],
          ['Pairs tutor each other using only three question cards.', 0, 'The Socratic moves, with no screen.'],
          ['I type the class\'s answers to an AI tutor on the big screen.', 1, 'You lead and supervise. Check that your school has approved the tool.'],
          ['The class marks an AI-written question on the screen with the must-do rule.', 1, 'Pupils judge the AI. They do not operate it.'],
          ['Pupils log in to a chatbot at home to get help with homework.', 2, 'Unsupervised use of a general tool. It is also the pattern that hurt exam results in the study.'],
          ['I paste a pupil\'s name and marks into a chatbot to draft a report comment.', 2, 'Personal data in a commercial tool.'],
        ], done: 'Agreed on all six.' },
    ],
    todo: ['Build your plan (40 minutes)', `<ol><li>Open the <a href="class.html#planner">planner in the class kit</a>. Your pages from the finder are already there.</li><li>Give each of the four lessons a page and a week. Print the plan or save it as a PDF.</li><li>Swap plans with your partner. Each of you teaches lesson 1 within two weeks, and the other watches or reads the pupils' work.</li><li>Book one hour at a department meeting. Run Part 1's "Spot the slip" and Part 5's role play with your colleagues, then show your plan.</li></ol>`] },

  { title: 'Look back', mode: 'Online, live', min: 30, tags: ['AI fundamentals', 'Teaching about AI'],
    lead: 'After your first class lessons: what moved, what you will change, and what you will pass on.',
    read: `<h3>Bring to the call</h3>
      <ul><li>One piece of pupil work from a class lesson, with no name on it.</li><li>One thing the AI got wrong that a pupil caught.</li><li>One question for the group.</li></ul>
      <h3>Keep going</h3>
      <p>The next step in AI Ready ASEAN is its course <a href="https://aireadyasean.aisingapore.org/course/generative-ai-specialist-for-educators/" target="_blank" rel="noopener">Generative AI Specialist for Educators</a>, which prepares for Google's Gemini educator certificate. You now have a portfolio of maths work to bring to it.</p>`,
    acts: [{ id: 'map7', kind: 'map', label: 'Rate yourself', title: 'Your skill map now', key: 'map7', compare: 'map0', skills: SKILLS,
      intro: 'Be as strict as the tutor: raise a level only for something you have done twice, one of them without help.' }],
    todo: ['Pass it on', 'Each teacher who finishes shows one colleague the finder and runs "Spot the slip" with them. That is how the course reaches the rest of the department without another workshop day.'] },
];

const BAG = [['map0', 'Skill map at the start'], ['judged', 'A page judged in the finder'], ['build', 'A prompt you built'], ['role-arjun', 'The tutor role play'], ['planned', 'Your class plan'], ['map7', 'Skill map at the end']];

/* Two activities that only this page has. */
const EXTRA = {
  build(a, root) {
    const GUARDS = [['level', 'Keep the level and the method', '- Keep the same maths topic and level. Do not use methods from later years.'], ['read', 'Words a pupil can read alone', '- Use words and sentences that a pupil of this level can read alone.'], ['work', 'Show the working and check it', '- Give the answer with every step, then check it a second way and show the check.'], ['must', 'The must-do rule', '- The pupil must have to use this kind of thinking to answer. A festival or a place in the background does not count.'], ['marks', 'No marks for the competency', '- Do not give marks for the competency. Give three things that a good answer has.'], ['unsure', 'Say what you are unsure of', '- Tell me anything you are not sure about.']];
    const on = new Set(['level']);
    const pages = plan();
    const page = h('select', { id: 'b-page' }, pages.map((p, i) => h('option', { value: i }, `P${p.lv} · ${p.title}`)), h('option', { value: 'x' }, 'Another topic (type it below)'));
    const topic = h('input', { type: 'text', id: 'b-topic', placeholder: 'For example: Planting trees in a row' });
    const level = h('select', { id: 'b-level' }, [1, 2, 3, 4, 5, 6].map(n => h('option', { value: n }, 'Primary ' + n)));
    const kind = h('select', { id: 'b-kind' }, Object.entries(KINDS).map(([k, v]) => h('option', { value: k }, `${v[2]} (${v[1].toLowerCase()})`)));
    kind.value = 'adapt';
    const pre = h('pre', { class: 'prompt', tabindex: '0' }), strength = h('p', { class: 'strength', role: 'status' });
    const snaps = h('div', { class: 'snap', role: 'group', 'aria-label': 'Guards' }, GUARDS.map(([k, name]) => h('button', { type: 'button', 'aria-pressed': String(on.has(k)), onclick: e => { on.has(k) ? on.delete(k) : on.add(k); e.target.setAttribute('aria-pressed', String(on.has(k))); draw(); } }, name)));
    const draw = () => {
      const typed = page.value === 'x', p = typed ? null : pages[page.value];
      topic.parentNode.hidden = level.parentNode.hidden = !typed;
      const k = KINDS[kind.value], name = typed ? (topic.value.trim() || '[your topic]') : p.title, lv = typed ? level.value : p.lv;
      pre.textContent = `You are helping a primary school maths teacher in Singapore. I will check everything you write before pupils see it.\n\nPage: "${name}", Primary ${lv}.\n\nWrite ONE new task for this page that makes pupils practise ${k[1].toLowerCase()} (${GROUPS[k[0]][0]}). We call this kind of task "${k[2]}".${on.size ? '\n\nRules:\n' + GUARDS.filter(g => on.has(g[0])).map(g => g[2]).join('\n') : ''}`;
      const missing = GUARDS.filter(g => !on.has(g[0])).map(g => g[1].toLowerCase());
      strength.innerHTML = `<span class="blocks">${'█'.repeat(on.size)}${'░'.repeat(GUARDS.length - on.size)}</span> ${on.size} of ${GUARDS.length} guards on. ${missing.length ? 'Without the rest, expect: ' + { level: 'methods from later years', read: 'words that are too hard', work: 'an answer that you cannot check quickly', must: 'a festival pasted onto the same question', marks: 'marks for "collaboration"', unsure: 'made-up details stated as facts' }[GUARDS.find(g => !on.has(g[0]))[0]] + '.' : 'This is the brief you would give a colleague.'}`;
      if (on.size === GUARDS.length) { markDone('build'); root.classList.add('is-done'); document.dispatchEvent(new CustomEvent('teach:done')); }
    };
    [page, topic, level, kind].forEach(el => el.addEventListener('input', draw));
    const field = (label, el) => h('div', { class: 'field' }, h('label', { for: el.id }, label), el);
    root.append(h('div', { class: 'builder' },
      h('div', {}, field('Page', page), field('Topic', topic), field('Level', level), field('Thinking to add', kind), h('div', { class: 'field' }, h('span', {}, 'Guards: tap to snap them on'), snaps)),
      h('div', {}, strength, pre, h('button', { class: 'btn small', type: 'button', onclick: e => copy(pre.textContent, e.target) }, 'Copy the prompt'))));
    draw();
  },
  tutor(a, root) {
    const pages = plan();
    const page = h('select', { id: 't-page' }, pages.map((p, i) => h('option', { value: i }, `P${p.lv} · ${p.title}`)), h('option', { value: 'x' }, 'Another topic (type it below)'));
    const topic = h('input', { type: 'text', id: 't-topic', placeholder: 'For example: Making tens' });
    const level = h('select', { id: 't-level' }, [1, 2, 3, 4, 5, 6].map(n => h('option', { value: n }, 'Primary ' + n)));
    const who = h('select', { id: 't-who' }, h('option', { value: 'me' }, 'I practise as a pupil'), h('option', { value: 'class' }, 'My class answers, and I type'));
    const pre = h('pre', { class: 'prompt', tabindex: '0' });
    const draw = async () => {
      const typed = page.value === 'x';
      topic.parentNode.hidden = level.parentNode.hidden = !typed;
      const d = { code: 'sg', country: 'Singapore', year: 'Primary' };
      let t = { title: topic.value.trim() || '[your topic]', lv: level.value, story: '[paste the opening story or a typical question here]', ask: ['[paste one or two questions from your worksheet]'] };
      if (!typed) {
        const p = pages[page.value];
        try { const data = await (await fetch(`data/${p.c}.json?v=1`)).json(); t = data.topics.find(x => x.id === p.id) || t; d.code = data.code; d.country = data.country; d.year = data.year; } catch { /* the typed form still works */ }
      }
      pre.textContent = tutorPrompt(d, t, who.value);
    };
    [page, topic, level, who].forEach(el => el.addEventListener('input', draw));
    const field = (label, el) => h('div', { class: 'field' }, h('label', { for: el.id }, label), el);
    root.append(h('div', { class: 'builder' },
      h('div', {}, field('Page', page), field('Topic', topic), field('Level', level), field('Who answers', who),
        h('p', { class: 'small' }, 'To put a page here, add it to your plan in the ', h('a', { href: 'finder.html' }, 'topic finder'), '.')),
      h('div', {}, pre, h('div', { class: 'tool-row' }, h('button', { class: 'btn small', type: 'button', onclick: e => { copy(pre.textContent, e.target); markDone('tutor'); root.classList.add('is-done'); } }, 'Copy the prompt'), h('a', { href: 'https://gemini.google.com/app', target: '_blank', rel: 'noopener' }, 'Open Gemini')))));
    draw();
  },
};

const main = document.getElementById('part'), legs = document.getElementById('legs'), bag = document.getElementById('bag');
const current = () => Math.min(PARTS.length - 1, Math.max(0, +(location.hash.match(/^#part-(\d)$/)?.[1] ?? get('part', 0))));

function nav() {
  const at = current();
  legs.innerHTML = '';
  PARTS.forEach((p, i) => {
    const full = p.acts.every(a => done(a.id));
    legs.append(h('li', { class: full ? 'full' : '' }, h('a', { href: '#part-' + i, 'aria-current': i === at ? 'step' : null },
      h('span', { class: 'n' }, full ? '✓' : String(i)), h('span', {}, p.title, h('small', {}, p.mode)), h('span', { class: 'min' }, p.min + ' min'))));
  });
  bag.innerHTML = '<b>Your portfolio</b><ul>' + BAG.map(([id, name]) => `<li class="${done(id) ? 'got' : ''}">${name}</li>`).join('') + '</ul>';
}

function show() {
  const i = current(), p = PARTS[i];
  try { localStorage.setItem('aseanmath-teach:part', i); } catch { /* fine */ }
  main.innerHTML = '';
  main.append(
    h('header', { class: 'leg-head' }, h('p', { class: 'act-kind' }, `Part ${i} of ${PARTS.length - 1}`), h('h2', { id: 'part-title', tabindex: '-1' }, p.title),
      h('div', { class: 'leg-meta' }, h('span', { class: 'tag plain' }, p.mode), h('span', { class: 'tag plain' }, p.min + ' minutes'), p.tags.map(t => h('span', { class: 'tag B' }, t))), h('p', { class: 'lead' }, p.lead)),
    h('div', { class: 'read', html: p.read }),
    ...p.acts.map(a => mount(a, EXTRA)),
    h('div', { class: 'do' }, h('h3', {}, p.todo[0]), h('div', { html: p.todo[1] })),
    h('div', { class: 'next' }, i > 0 ? h('a', { class: 'btn ghost', href: '#part-' + (i - 1) }, `← Part ${i - 1}`) : h('span'), i < PARTS.length - 1 ? h('a', { class: 'btn', href: '#part-' + (i + 1) }, `Part ${i + 1}: ${PARTS[i + 1].title} →`) : h('a', { class: 'btn', href: 'class.html' }, 'Open the class kit →')),
  );
  nav();
}
addEventListener('hashchange', () => { show(); scrollTo(0, 0); document.getElementById('part-title').focus({ preventScroll: true }); });
document.addEventListener('teach:done', nav);
show();
