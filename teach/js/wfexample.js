// Three worked examples of the lesson builder (workflow.html), one for each starting point. Each takes one Singapore
// question through every step, with replies that were written in advance in the shape that Gemini is asked for.
// The page plays an example on its own screens, read-only, with Back and Next. It never touches the teacher's plan.
// In the first example the first draft of the task has a slip in its working on purpose, so that its teacher sends
// it back once. If a question changes on the site (mathsg: t09 c, p5L4 j, p2t20 b), check the numbers here again.
// The plans were repaired after a review on 30 December 2026: the Primary 2 clues are on two cut-apart cards, the
// Primary 4 class tests all six orders, and each example has pupils check an AI answer that may be right or wrong.
const FIRST = {
  topic: 't09', question: 'c',
  targets: ['communication', 'critical'],
  first: { pick: 'critical' }, // the teacher's own view, tapped before Gemini is asked: critical thinking fits best
  mine: { critical: 'p' }, // her judgement after Gemini's reply: she reads its reason and settles on "partly"
  feedback: '6 + 8 + 12 is 26, not 24. Correct the total and the saving, and check both totals a second way.',
  slip: '6 + 8 + 12 = 24', // the wrong line in the first draft, which the example points at
  lessonSetup: { lv: 4, cls: '4 Example', min: 40, know: 'They can add durations. Many add up the three copying times and stop there.', ai: 'screen', aiGoal: true, nd: { on: true, c: 'tl', pos: 'last', act: 0, twin: null } },
  cascadeSetup: { who: 'both', levels: [4], size: '6 classes, about 230 pupils', profile: 'Mixed readiness. In each class a few pupils read below their level.', min: 30, where: 'maths periods', weeks: 4, ai: 'card' },

  assess: {
    parts: {
      critical: { verdict: 'partly', evidence: 'Which order makes the total time of all three teachers the least?', reason: 'The pupil compares orders, but can pick the right choice with the rule shortest job first and gives no reason.' },
      adaptive: { verdict: 'no', evidence: 'none', reason: 'Nothing in the situation changes.' },
      inventive: { verdict: 'no', evidence: 'none', reason: 'The pupil chooses from four given orders and makes nothing new.' },
      communication: { verdict: 'no', evidence: 'none', reason: 'The pupil only marks one choice.' },
      collaboration: { verdict: 'no', evidence: 'none', reason: 'One pupil can answer alone.' },
      information: { verdict: 'no', evidence: 'none', reason: 'All three times are given, and none has to be found or weighed.' },
      civic: { verdict: 'no', evidence: 'staff-room photocopier', reason: 'The school setting is in the background. The pupil decides nothing about school life.' },
      global: { verdict: 'no', evidence: 'none', reason: 'No other country or world issue comes into it.' },
      crosscultural: { verdict: 'no', evidence: 'none', reason: 'The names are from several communities, but no practice of a culture is needed to answer.' },
    },
    easiest_to_add: ['communication', 'critical'],
    cannot_tell: 'none',
  },

  ideas: {
    ideas: [
      { title: 'Convince Mrs Pillai', parts: ['communication', 'critical'], change: 'Add a claim. Mrs Pillai wants to go first and says that the total time is the same in any order.', pupils_do: 'Work out the total time for her order and for the best order, then tell her in three sentences what they found.', needed_because: 'A number alone does not answer her. Pupils must judge her claim and explain it so that she can follow.', watch_out: 'Her order has to be stated in full, or pupils cannot work out her total.' },
      { title: 'Two tables, one talk', parts: ['communication'], change: 'Take away the four choices. Each pair gets two orders and a table of waiting, copying and finishing times to fill in for each.', pupils_do: 'One pupil explains a table while the partner checks it. Then they swap.', needed_because: 'With no choices to pick from, the pair has to show each teacher\'s time and say which order is better.', watch_out: 'It takes longer than the question does now. Allow ten minutes.' },
      { title: 'A queue rule for our canteen', parts: ['critical', 'communication', 'civic'], change: 'Move the question to one canteen stall at recess, where three pupils need 6, 2 and 4 minutes. Ask whether shortest order first would be a fair rule for the school.', pupils_do: 'Work out the totals, argue for or against the rule, and write a queue rule for the canteen.', needed_because: 'Pupils must weigh the time saved against the pupil who always waits longest, and give reasons.', watch_out: 'Six minutes at a stall is long. Check that the numbers feel real to your pupils.' },
    ],
  },

  task: [
    {
      task: {
        title: 'Convince Mrs Pillai', parts: ['communication', 'critical'],
        for_pupils: 'Three teachers reach the photocopier at the same time. Mrs Pillai needs 6 min, Mr Rahman needs 2 min and Ms Goh needs 4 min. Each teacher\'s time is the waiting time plus the copying time. Mrs Pillai says: Let me go first, then Mr Rahman, then Ms Goh. The total time is the same in any order. Is she right? Work out the total time for her order, and for the order Mr Rahman, Ms Goh, Mrs Pillai. Then tell Mrs Pillai what you found, in three sentences, with your numbers.',
        answer: 'She is not right. Her order takes 24 min in total, and the other order takes 20 min. Model answer: Mrs Pillai, in your order the three of you spend 24 minutes altogether. If the shortest job goes first, it is only 20 minutes. You wait longer, but Mr Rahman and Ms Goh both wait less.',
        working: ['Mrs Pillai\'s order: she finishes at 6 min, Mr Rahman at 6 + 2 = 8 min, and Ms Goh at 8 + 4 = 12 min.', 'Total = 6 + 8 + 12 = 24 min.', 'Shortest job first: Mr Rahman finishes at 2 min, Ms Goh at 2 + 4 = 6 min, and Mrs Pillai at 6 + 6 = 12 min.', 'Total = 2 + 6 + 12 = 20 min.', '24 − 20 = 4 min are saved, so the total time is not the same.'],
        second_check: 'Only the waiting changes. The copying is 6 + 2 + 4 = 12 min in both orders.',
        good_answer_has: ['both totals, with the working', 'a clear yes or no to Mrs Pillai\'s claim', 'who waits longer and who waits less'],
        needed_because: 'The answer is a judgement of a claim, with reasons that another person must be able to follow. A number alone does not answer it.',
        listen_for: 'Do pupils use their numbers to answer her, or only say that she is wrong? Can a partner retell the reason?',
        follow_up: 'Is the order with the least total time also the fairest one? Who might disagree?',
        unsure: 'Whether your pupils read total time as waiting plus copying. I kept the sentence from the page that explains it.',
      },
    },
    {
      task: {
        title: 'Convince Mrs Pillai', parts: ['communication', 'critical'],
        for_pupils: 'Three teachers reach the photocopier at the same time. Mrs Pillai needs 6 min, Mr Rahman needs 2 min and Ms Goh needs 4 min. Each teacher\'s time is the waiting time plus the copying time. Mrs Pillai says: Let me go first, then Mr Rahman, then Ms Goh. The total time is the same in any order. Is she right? Work out the total time for her order, and for the order Mr Rahman, Ms Goh, Mrs Pillai. Then tell Mrs Pillai what you found, in three sentences, with your numbers.',
        answer: 'She is not right. Her order takes 26 min in total, and the other order takes 20 min. Model answer: Mrs Pillai, in your order the three of you spend 26 minutes altogether. If the shortest job goes first, it is only 20 minutes. You wait 6 minutes longer, but Mr Rahman and Ms Goh each save 6 minutes.',
        working: ['Mrs Pillai\'s order: she finishes at 6 min, Mr Rahman at 6 + 2 = 8 min, and Ms Goh at 8 + 4 = 12 min.', 'Total = 6 + 8 + 12 = 26 min.', 'Shortest job first: Mr Rahman finishes at 2 min, Ms Goh at 2 + 4 = 6 min, and Mrs Pillai at 6 + 6 = 12 min.', 'Total = 2 + 6 + 12 = 20 min.', '26 − 20 = 6 min are saved, so the total time is not the same.'],
        second_check: 'Add up the waiting only. In her order the three teachers wait 0, 6 and 8 min, which is 14 min. With the shortest job first they wait 0, 2 and 6 min, which is 8 min. The copying is 12 min in both orders, so the totals are 14 + 12 = 26 min and 8 + 12 = 20 min.',
        good_answer_has: ['both totals, with the working', 'a clear yes or no to Mrs Pillai\'s claim', 'who waits longer and who waits less'],
        needed_because: 'The answer is a judgement of a claim, with reasons that another person must be able to follow. A number alone does not answer it.',
        listen_for: 'Do pupils use their numbers to answer her, or only say that she is wrong? Can a partner retell the reason?',
        follow_up: 'Is the order with the least total time also the fairest one? Who might disagree?',
        unsure: 'Whether your pupils read total time as waiting plus copying. I kept the sentence from the page that explains it.',
      },
      changes: ['The total for Mrs Pillai\'s order is now 26 min, not 24 min, and the saving is 6 min, not 4 min.', 'The second check now adds up the waiting times and reaches both totals again.'],
    },
  ],

  lesson: {
    lesson: {
      title: 'Who goes first at the photocopier?',
      outcomes: [
        { id: 'LO1', text: 'Pupils can find the order of three jobs that gives the least total time, and show each person\'s waiting time and finishing time in a table.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can decide whether a claim about a queue is right, and give the two totals that show it.', kind: '21cc', parts: ['critical'] },
        { id: 'LO3', text: 'Pupils can explain in three sentences, with numbers, why the shortest job goes first, so that a partner can retell it.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can check an answer from an AI tool against their own table, say which question it has answered, and write a clearer question.', kind: 'ai', parts: [] },
        { id: 'LO5', text: 'Pupils can name one thing that is the same and one thing that differs between our queue question and the one from Timor-Leste, and write one question for a pupil there.', kind: '21cc', parts: ['global'] },
      ],
      activities: [
        { id: 'A1', title: 'Three teachers, one photocopier', minutes: 5, uses: 'none', grouping: 'class', teacher_does: 'Show the three times: 6, 2 and 4 min. Ask who should go first so that the three teachers spend the least time altogether. Take a vote. Do not say who is right.', pupils_do: 'Vote for an order and tell a partner why.', outcomes: ['LO1'], ai_use: 'none' },
        { id: 'A2', title: 'Six orders, one board', minutes: 10, uses: 'none', grouping: 'pairs', teacher_does: 'There are six orders for the three teachers. Give each pair one order card and a table with the columns teacher, waits, copies and finishes. Model the first row of Mrs Pillai\'s order. Write each total on the board. Then ask why the shortest job goes first: all three teachers wait for the first job, two for the second, and one for the last.', pupils_do: 'Fill in the table for their order and add up the total time. The board shows 26, 28, 22, 20, 26 and 22 min, so the least is 20 min, for Mr Rahman, Ms Goh, Mrs Pillai.', outcomes: ['LO1'], ai_use: 'none' },
        { id: 'A3', title: 'Convince Mrs Pillai', minutes: 12, uses: 'Q1', grouping: 'pairs', teacher_does: 'Read Mrs Pillai\'s claim aloud. Walk round and listen while pairs prepare. Choose two pairs to speak to the class, and answer them as Mrs Pillai.', pupils_do: 'Decide whether she is right, write three sentences with their numbers, say them to another pair, and retell what the other pair said.', outcomes: ['LO2', 'LO3'], ai_use: 'none' },
        { id: 'A4', title: 'Ask the AI, then ask it better', minutes: 8, uses: 'Q1', grouping: 'class', teacher_does: 'Type into the school\'s approved AI tool on the class screen: Three teachers need 6, 2 and 4 min at one photocopier. How long does it take if the 6 min job goes first, and if the 2 min job goes first? Read the answer aloud. If it says 12 min for both, ask: which question has it answered correctly? Then type the best question that pupils write.', pupils_do: 'Check the answer against the board. Say that 12 min is when the photocopier is free, and not the time of all three teachers. Write the question again so that it asks about all three teachers\' time, and check the new answer against 26 min and 20 min.', outcomes: ['LO2', 'LO4'], ai_use: 'I type on the class screen. Pupils judge the answer and write a clearer question.' },
        { id: 'A5', title: 'Exit ticket', minutes: 5, uses: 'none', grouping: 'alone', teacher_does: 'Give three new times: 5, 1 and 3 min. Collect the tickets.', pupils_do: 'Write the best order, the total time, and one sentence that says why.', outcomes: ['LO1', 'LO3'], ai_use: 'none' },
        { id: 'A6', title: 'Next door: coffee farmers in Timor-Leste', minutes: 7, uses: 'next door', grouping: 'class', optional: true, teacher_does: 'Show the same question from TL Maths Thinkers: three coffee farmers near Letefoho reach the village\'s pulping machine at the same time, and their coffee needs 6, 2 and 4 min. Find Timor-Leste on a map. Ask what is the same as our question and what is different.', pupils_do: 'Say what is the same (the three times, and the best order of 2, 4, then 6 min) and what differs (farmers and not teachers, a machine that takes the skin off coffee cherries, one machine shared by a village). Each pupil writes one question to ask a pupil in Letefoho.', outcomes: ['LO5'], ai_use: 'none' },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end, in A5', task: 'The exit ticket with the times 5, 1 and 3 min.', attained_if: 'The order 1, 3 and 5 min, with the finishing times 1, 4 and 9 min and a total of 14 min.', if_not: 'Tomorrow, act the queue out with three pupils and a timer, then fill the table together.' },
        { id: 'AS2', outcome: 'LO2', when: 'during A3', task: 'Pairs answer Mrs Pillai\'s claim.', attained_if: 'They say that she is not right and give both totals, 26 min and 20 min.', if_not: 'Ask the pair to point to the rows of the two tables where the times differ.' },
        { id: 'AS3', outcome: 'LO3', when: 'during A3 and in A5', task: 'A partner retells the pair\'s three sentences.', attained_if: 'The retelling names who waits longer, who waits less and the two totals.', if_not: 'Give the sentence starters: In your order ... If the shortest job goes first ... So ...' },
        { id: 'AS4', outcome: 'LO4', when: 'during A4', task: 'Pupils say which question the AI answered, and write a clearer one.', attained_if: 'Pupils point to the board as the reason, say that 12 min is when the photocopier is free, and write a question that asks for the time of all three teachers.', if_not: 'Ask: whose time does 12 min tell us? How could we check this without the AI?' },
        { id: 'AS5', outcome: 'LO5', when: 'in A6, if you run it', task: 'Pupils tell a partner one thing that is the same and one that differs, and hand in their question.', attained_if: 'The same thing is about the maths, such as the times or the order. The different thing is a detail of the Timor-Leste question, such as the coffee or the shared machine. The question asks about life there, not about the answer.', if_not: 'Read the two questions side by side and underline what changed.' },
      ],
      materials: ['A table for each pair: teacher, waits, copies, finishes', 'Order cards for the six orders, one card for each pair', 'The task Convince Mrs Pillai, on the screen', 'Exit tickets', 'The school\'s approved AI tool on the class screen', 'A back-up card that I print, headed Pretend AI answer: Both orders take 12 minutes.'],
      support: 'Give three name cards and counters for the minutes, so that pupils can act the queue out before they fill the table.',
      stretch: 'A fourth teacher needs 1 min. Where does she go, and what is the new total? (Order 1, 2, 4, 6 min: they finish at 1, 3, 7 and 13 min, a total of 24 min.)',
      unsure: 'I do not know which AI tool your school has approved, or what it will answer. Try the question in it before the lesson. If it gives 26 min and 20 min at once, show the back-up card and ask which question that card has answered. In the Timor-Leste question the names come with Tia, Tiu and Mana. I think these are ways to address people there, but please check before you explain them.',
    },
  },

  cascade: {
    cascade: {
      title: 'Who goes first? For all of Primary 4',
      for_whom: 'All six Primary 4 classes, about 230 pupils of mixed readiness, taught by their own maths teachers, with Primary 5 maths leaders at the tables.',
      adaptations: [
        { change: 'The 40-minute lesson becomes two sessions of 30 minutes.', why: 'A maths period has 30 minutes, and the table work needs more time for pupils who read below their level.' },
        { change: 'Every group acts out two of the six orders with name cards and counters, so that the class covers all six. In the lesson the name cards were only the support.', why: 'Pupils who read below their level can join in, student leaders have something clear to run, and all six totals show which order is the least.' },
        { change: 'The AI step becomes a printed card that the teacher wrote, headed Pretend AI answer: Both orders take 12 minutes.', why: 'No AI tool is used in these sessions. Pupils still check a claim that sounds sure, and say which question it has answered.' },
        { change: 'The optional activity about Timor-Leste stays optional. A class that has time runs it after session 2, led by the teacher.', why: 'Some classes need all 30 minutes for the three sentences, and what is said about Timor-Leste should come from the teacher.' },
        { change: 'Student leaders ask from a card of three questions and never give the answer.', why: 'Primary 5 leaders know the maths, but they have not learnt to explain it. Asking is safer than telling.' },
      ],
      outcomes: [
        { id: 'LO1', text: 'Pupils can find the order of three jobs that gives the least total time, and show each person\'s waiting time and finishing time in a table.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can decide whether a claim about a queue is right, and give the two totals that show it.', kind: '21cc', parts: ['critical'] },
        { id: 'LO3', text: 'Pupils can explain in three sentences, with numbers, why the shortest job goes first, so that another pair can retell it.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can check a printed AI answer against their own table, and say which question it has answered and which it has left out.', kind: 'ai', parts: [] },
      ],
      leader_brief: {
        minutes: 40,
        steps: ['Leaders do the lesson as pupils: the vote, two orders with the name cards, and Convince Mrs Pillai (15 min).', 'Teachers read the approved lesson plan and mark where the two sessions split (5 min).', 'Student leaders practise with the three question cards: How do you know? Show me in the table. Who waits longer now? One of them plays a pupil who has a total of 24 min (15 min).', 'Agree who collects the exit tickets, and when a student leader calls the teacher (5 min).'],
        ready_when: ['A leader can fill the table for any order, and reach 26 min for Mrs Pillai\'s order and 20 min for the shortest job first.', 'A student leader can help a group for three minutes with questions only.', 'A teacher leader can say what to listen for in Convince Mrs Pillai, and which question the printed card has answered.'],
      },
      sessions: [
        { id: 'S1', title: 'Act it out and fill the table', minutes: 30, led_by: 'The class\'s maths teacher, with four Primary 5 leaders, one at each group of tables', outcomes: ['LO1'], ai_use: 'none', steps: [
          { minutes: 5, leader_does: 'The teacher shows the three times and takes a vote on who goes first.', pupils_do: 'Vote and tell a partner why.' },
          { minutes: 10, leader_does: 'Student leaders hand out name cards, counters and two order cards. Each group acts out its two orders.', pupils_do: 'Move the cards, count the minutes that each teacher waits, and say the finishing times.' },
          { minutes: 10, leader_does: 'The teacher models one row of the table. Student leaders ask: Show me in the table. The teacher writes each group\'s totals on the board.', pupils_do: 'Fill in the tables for their two orders in pairs and add up the totals. The board shows 26, 28, 22, 20, 26 and 22 min.' },
          { minutes: 5, leader_does: 'The teacher asks which order is the least, and why the shortest job goes first.', pupils_do: 'Vote again and say what changed their mind.' },
        ] },
        { id: 'S2', title: 'Convince Mrs Pillai', minutes: 30, led_by: 'The class\'s maths teacher, with the same four Primary 5 leaders', outcomes: ['LO2', 'LO3', 'LO4'], ai_use: 'printed card', steps: [
          { minutes: 5, leader_does: 'The teacher reads Mrs Pillai\'s claim. Student leaders give out the sentence starters.', pupils_do: 'Decide in pairs whether she is right.' },
          { minutes: 12, leader_does: 'Student leaders ask: How do you know? Who waits longer now?', pupils_do: 'Write three sentences with their numbers and say them to another pair, who retell them.' },
          { minutes: 8, leader_does: 'The teacher shows the printed card and says that she wrote it: Pretend AI answer. Both orders take 12 minutes.', pupils_do: 'Check the card against their table. Say which question it has answered (when the photocopier is free) and which it has left out (the time of all three teachers).' },
          { minutes: 5, leader_does: 'The teacher gives the exit ticket with 5, 1 and 3 min. Student leaders collect it.', pupils_do: 'Write the best order, the total time and one sentence that says why.' },
        ] },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end of S2', task: 'The exit ticket with the times 5, 1 and 3 min.', attained_if: 'The order 1, 3 and 5 min and a total of 14 min.', collected_by: 'Student leaders collect the tickets. The class teacher sorts them into got it and not yet.', if_not: 'The teacher runs the name cards again with those pupils in the next maths period.' },
        { id: 'AS2', outcome: 'LO2', when: 'in S2', task: 'Pairs answer Mrs Pillai\'s claim.', attained_if: 'They say that she is not right and give 26 min and 20 min.', collected_by: 'The class teacher, on a tally sheet for the class', if_not: 'The teacher asks the pair to compare the two tables row by row.' },
        { id: 'AS3', outcome: 'LO3', when: 'in S2', task: 'Another pair retells the three sentences.', attained_if: 'The retelling has both totals and says who waits longer.', collected_by: 'Student leaders tick could retell for their group. The teacher checks two groups.', if_not: 'The pair uses the sentence starters and tries again.' },
        { id: 'AS4', outcome: 'LO4', when: 'in S2', task: 'Pupils answer the printed AI card.', attained_if: 'Pupils say that the copying ends at 12 min in any order, that the time of all three teachers is 26 min or 20 min, and point to their table.', collected_by: 'The class teacher', if_not: 'Ask: what does each teacher do before copying?' },
      ],
      rollout: [
        { when: 'Week 1', what: 'A 40-minute briefing for the six maths teachers and the 24 Primary 5 leaders.', who: 'Me, with the level head' },
        { when: 'Week 2', what: 'Session 1 in all six classes.', who: 'Class maths teachers and student leaders' },
        { when: 'Week 3', what: 'Session 2 in all six classes. Exit tickets are collected.', who: 'Class maths teachers and student leaders' },
        { when: 'Week 4', what: 'Teachers bring the sorted exit tickets and one pair\'s three sentences to the level meeting. We decide what to change.', who: 'Me and the six teachers' },
      ],
      safeguards: ['Student leaders ask the three questions. They do not give answers and do not mark work.', 'A student leader calls the teacher if a pupil is upset, or if a group is stuck for more than three minutes.', 'No pupil uses an AI tool. The teacher wrote the printed card, and says so.', 'Exit tickets carry no names when they leave the classroom.', 'A teacher is in the room at all times.'],
      unsure: 'I assumed four student leaders for each class. That takes 24 Primary 5 pupils out of their own lessons twice, so check it with their teachers.',
    },
  },
};

const SECOND = {
  entry: 'goal', teacher: 'Mr Faizal', goal: ['information'], topic: 'p5L4', question: 'j', route: 'asis', first: { information: 'y' },
  check: {
    parts: {
      critical: { verdict: 'partly', evidence: 'check one number on the receipt', reason: 'The pupil checks a printed number, but need not say what follows if it does not match.' },
      adaptive: { verdict: 'no', evidence: 'none', reason: 'Nothing changes once the pupil has the receipt.' },
      inventive: { verdict: 'no', evidence: 'none', reason: 'The pupil makes nothing new.' },
      communication: { verdict: 'yes', evidence: 'explain what you did', reason: 'The pupil must explain the steps so that someone else can follow them.' },
      collaboration: { verdict: 'no', evidence: 'none', reason: 'One pupil can do it alone.' },
      information: { verdict: 'yes', evidence: 'Look for the total and the GST. Is the GST already inside the total, or added at the end?', reason: 'The pupil must find a real receipt, read it, and decide what its numbers mean before any calculation.' },
      civic: { verdict: 'partly', evidence: 'the GST', reason: 'GST is part of life in Singapore, but the pupil decides nothing about it.' },
      global: { verdict: 'no', evidence: 'none', reason: 'No other country comes into it.' },
      crosscultural: { verdict: 'no', evidence: 'none', reason: 'No practice of a culture is needed to answer.' },
    },
    easiest_to_add: ['critical'],
    cannot_tell: 'I cannot see the receipts that pupils will bring. Some small shops do not charge GST, so some receipts will have none to check.',
    ideas: [
      { title: 'Two receipts side by side', parts: ['information'], change: 'Give each pair two receipts, one with the GST inside the total and one with the GST added at the end.', pupils_do: 'Mark the line on each receipt that tells them where the GST is.', needed_because: 'The answer is on the receipt and not in a formula, so pupils must read before they calculate.', watch_out: 'Use receipts with no names or card numbers on them.' },
      { title: 'The receipt with no GST', parts: ['information', 'civic'], change: 'Add a receipt from a hawker stall that shows no GST, and ask why.', pupils_do: 'Say what they can tell from it and what they cannot.', needed_because: 'Pupils must weigh what the receipt does not say.', watch_out: 'A small business need not charge GST. Check the rule before you explain it.' },
      { title: 'Can we trust this total?', parts: ['information', 'critical'], change: 'Give one receipt on which you have changed one number.', pupils_do: 'Find the number that cannot be right, and say how they know.', needed_because: 'Pupils must decide which printed numbers to trust, and give a reason.', watch_out: 'Tell pupils afterwards that you changed the number yourself.' },
    ],
  },
  lessonSetup: { lv: 5, cls: '', min: 60, know: 'They can find 9% of an amount. A total with the GST already inside is new to them.', ai: 'screen', aiGoal: true, nd: { on: false, c: 'my', pos: 'last', act: 0, twin: null } },
  cascadeSetup: { who: 'teachers', levels: [5], size: '5 classes, about 190 pupils', profile: 'Mixed readiness. Two classes have not yet worked out percentages of dollars and cents.', min: 30, where: 'maths periods', weeks: 3, ai: 'screen' },
  lesson: {
    lesson: {
      title: 'Receipt detectives',
      outcomes: [
        { id: 'LO1', text: 'Pupils can check the GST on a receipt by saying which amount is the 100%, finding 9% of it, and showing the calculation.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can find on a receipt the price before GST, the GST and the total, say which of them are printed and which must be worked out, and point to the lines.', kind: '21cc', parts: ['information'] },
        { id: 'LO3', text: 'Pupils can explain their check in steps, so that another pair can repeat it on a different receipt.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can test an answer from an AI tool against the receipt, and keep it or correct it with a check that shows which amount is the 100%.', kind: 'ai', parts: [] },
      ],
      activities: [
        { id: 'A1', title: 'What is on a receipt?', minutes: 8, uses: 'none', grouping: 'class', teacher_does: 'Show receipt B on the screen: $30.00, then GST 9% $2.70, then a total of $32.70. Ask what each line tells us, and which amount is the 100%.', pupils_do: 'Name the price before GST, the GST and the total. Say that the 100% is $30.00, the price before GST.', outcomes: ['LO2'], ai_use: 'none' },
        { id: 'A2', title: 'Printed, or to be worked out?', minutes: 12, uses: 'none', grouping: 'pairs', teacher_does: 'Give each pair receipts A, B and C. Receipt A shows a total of $21.80, with the line GST 9% included $1.80. Receipt C is from a hawker stall and shows only $5.50.', pupils_do: 'On each receipt, mark the lines for the price before GST, the GST and the total, and write worked out beside any that is not printed. For receipt C, say what cannot be told from what is printed.', outcomes: ['LO2'], ai_use: 'none' },
        { id: 'A3', title: 'Receipt detective', minutes: 20, uses: 'Q1', grouping: 'pairs', teacher_does: 'Set the task as it is written. Pairs use receipt A or B, which were made up for this lesson, or a receipt from home. Walk round and ask each pair which amount is the 100%.', pupils_do: 'Check one number with a percentage and write the steps. Receipt B: 9% of $30.00 is $2.70, and $30.00 + $2.70 = $32.70. Receipt A: $21.80 − $1.80 = $20.00, 9% of $20.00 is $1.80, and $20.00 + $1.80 = $21.80.', outcomes: ['LO1', 'LO3'], ai_use: 'none' },
        { id: 'A4', title: 'Swap and repeat', minutes: 10, uses: 'none', grouping: 'pairs', teacher_does: 'Pair the pairs. Each gives its written steps to the other, with a different receipt.', pupils_do: 'Follow the other pair\'s steps on the new receipt, and say which step was not clear.', outcomes: ['LO3'], ai_use: 'none' },
        { id: 'A5', title: 'Ask the AI, then check it', minutes: 10, uses: 'none', grouping: 'class', teacher_does: 'Type into the school\'s approved AI tool on the class screen: A receipt shows a total of $21.80 with 9% GST included. How much is the GST? Read the answer aloud. Ask: which amount is the 100%? What would convince you that the printed GST and the AI\'s answer are each right?', pupils_do: 'Check the answer against receipt A. If the tool says $1.80, show why it is right: 9% of $20.00 is $1.80, and $20.00 + $1.80 = $21.80. If it says $1.96, say that it took 9% of $21.80, which already has the GST inside. Write keep or correct, with the check.', outcomes: ['LO1', 'LO4'], ai_use: 'I type one question on the class screen. Pupils judge the answer.' },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'during A3', task: 'Each pair\'s written check of one receipt.', attained_if: 'They name the price before GST as the 100%, find 9% of it, and it matches the GST that is printed: $2.70 on receipt B, or $1.80 on receipt A.', if_not: 'Ask which amount is the 100%. Then find 10% and 1% first.' },
        { id: 'AS2', outcome: 'LO2', when: 'during A2', task: 'Pairs mark the lines on the three receipts.', attained_if: 'On B all three amounts are printed. On A the total and the GST are printed, and the price before GST is worked out as $20.00. For C they say that the GST cannot be told from what is printed.', if_not: 'Read receipt B line by line together, and ask which line comes just before the total.' },
        { id: 'AS3', outcome: 'LO3', when: 'during A4', task: 'Another pair repeats the steps on a different receipt.', attained_if: 'The other pair reaches the right GST without asking a question.', if_not: 'The pair writes the unclear step again, with its number and its unit.' },
        { id: 'AS4', outcome: 'LO4', when: 'during A5', task: 'Pupils write keep or correct for the AI\'s answer, with their check.', attained_if: 'The check names $20.00 as the 100%. A right answer is kept and a wrong one is corrected, and the reason is the calculation, not how sure the AI sounds.', if_not: 'Ask: which amount is the 100%? How can we check this without the AI?' },
      ],
      materials: ['Receipts A, B and C for each pair, made up for this lesson', 'A note home: a receipt from home is welcome but not needed, with names and card numbers covered', 'The task Receipt detective, on the screen', 'The school\'s approved AI tool on the class screen'],
      support: 'Start from receipt B, where the price before GST is printed. Find 10%, then 1%, then 9%.',
      stretch: 'A restaurant bill shows $40.00 for food, then a 10% service charge, then 9% GST. What is the total? ($40.00 + $4.00 = $44.00. The GST is 9% of $44.00 = $3.96. The total is $47.96.)',
      unsure: 'I do not know what the AI tool will answer. Try the question before the lesson. If it gives $1.80, pupils show why it is right, so that they do not learn to say that the AI is always wrong. Receipt C shows no GST line. That alone does not tell us whether GST is inside its price, so accept the answer: I cannot tell from what is printed. Please check how you want to explain which businesses charge GST.',
    },
  },
  cascade: {
    cascade: {
      title: 'Receipt detectives for all of Primary 5',
      for_whom: 'All five Primary 5 classes, about 190 pupils of mixed readiness, taught by their own maths teachers.',
      adaptations: [
        { change: 'The 60-minute lesson becomes two sessions of 30 minutes.', why: 'A maths period has 30 minutes.' },
        { change: 'Every class uses the same three printed receipts, which are made up. Receipts from home are a bonus.', why: 'Teachers need not collect receipts, classes can compare their answers, and no family\'s spending comes to school.' },
        { change: 'Session 1 stays on receipt B, and pupils find 10%, then 1%, then 9%. Receipt A, where the price before GST must be worked out, waits for session 2.', why: 'Two classes have not yet worked out percentages of dollars and cents, and receipt B prints the price before GST.' },
        { change: 'The exit slip gives a printed AI answer to keep or correct.', why: 'Every pupil checks an AI answer alone, and every class gets the same one.' },
        { change: 'Teachers keep a picture of the AI tool\'s answer as a back-up.', why: 'Every class sees the same thing, even if the tool is slow or answers differently on the day.' },
      ],
      outcomes: [
        { id: 'LO1', text: 'Pupils can check the GST on a receipt by saying which amount is the 100%, finding 9% of it, and showing the calculation.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can find on a receipt the price before GST, the GST and the total, say which of them are printed and which must be worked out, and point to the lines.', kind: '21cc', parts: ['information'] },
        { id: 'LO3', text: 'Pupils can explain their check in steps, so that another pair can repeat it on a different receipt.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can test an AI answer against the receipt, and keep it or correct it with a check that shows which amount is the 100%.', kind: 'ai', parts: [] },
      ],
      leader_brief: {
        minutes: 30,
        steps: ['Teachers do Receipt detective as pupils, with receipts B and A (10 min).', 'I show the work of two pairs from my class, and what I listened for (10 min).', 'We try the AI question together, and agree what to do if the tool answers $1.80 or $1.96 (5 min).', 'We agree the dates, and what each teacher brings to the level meeting (5 min).'],
        ready_when: ['A teacher can check receipts B and A and reach $2.70 and $1.80.', 'A teacher can say which amount is the 100% on each receipt, and why 9% of $21.80 is not the GST on receipt A.', 'A teacher can say what to listen for when a pair explains its steps.'],
      },
      sessions: [
        { id: 'S1', title: 'Read the receipt', minutes: 30, led_by: 'The class\'s maths teacher', outcomes: ['LO1', 'LO2'], ai_use: 'none', steps: [
          { minutes: 5, leader_does: 'Show receipt B and ask what each line tells us, and which amount is the 100%.', pupils_do: 'Name the price before GST, the GST and the total.' },
          { minutes: 10, leader_does: 'Give out receipts A, B and C.', pupils_do: 'Mark the lines for the price before GST, the GST and the total, and write worked out beside any that is not printed. For receipt C, say what cannot be told.' },
          { minutes: 12, leader_does: 'Set Receipt detective on receipt B. Model 10% of $30.00 for the classes that need it.', pupils_do: 'Find 9% of $30.00, compare it with the $2.70 that is printed, and write the steps.' },
          { minutes: 3, leader_does: 'Ask which amount was the 100%, and how they knew.', pupils_do: 'Tell a partner.' },
        ] },
        { id: 'S2', title: 'Check it and explain it', minutes: 30, led_by: 'The class\'s maths teacher', outcomes: ['LO1', 'LO3', 'LO4'], ai_use: 'The teacher types one question on the class screen. Pupils judge the answer.', steps: [
          { minutes: 10, leader_does: 'Set Receipt detective on receipt A, where the GST is inside the total.', pupils_do: 'Take the GST off the total, find 9% of $20.00, and write the steps.' },
          { minutes: 7, leader_does: 'Pair the pairs, and have them swap their written steps.', pupils_do: 'Follow the other pair\'s steps on receipt B, and say which step was not clear.' },
          { minutes: 8, leader_does: 'Type the AI question on the class screen and read the answer aloud. Ask which amount is the 100%.', pupils_do: 'Check it against receipt A, and write keep or correct with the check.' },
          { minutes: 5, leader_does: 'Give the exit slip: The price before GST is $50.00. The receipt says GST $4.50 and a total of $54.50. A printed AI answer says: The GST is $4.91, because 9% of $54.50 is $4.91. What would you keep or correct?', pupils_do: 'Show the check, and write a clearer question for the AI.' },
        ] },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end of S2', task: 'The exit slip.', attained_if: 'They name $50.00 as the 100%, show that 9% of $50.00 is $4.50, and keep the GST on the receipt.', collected_by: 'The class teacher sorts the slips into got it and not yet.', if_not: 'The teacher works through 10%, 1% and 9% with those pupils in the next period.' },
        { id: 'AS2', outcome: 'LO2', when: 'in S1', task: 'Pairs mark the lines on the three receipts.', attained_if: 'On B all three amounts are printed. On A the price before GST is worked out as $20.00. For C they say that the GST cannot be told from what is printed.', collected_by: 'The class teacher, on a tally sheet', if_not: 'Read receipt B line by line, and ask which line comes just before the total.' },
        { id: 'AS3', outcome: 'LO3', when: 'in S2', task: 'Another pair repeats the steps on receipt B.', attained_if: 'The other pair reaches $2.70 without asking a question.', collected_by: 'Each pair ticks could follow on the other pair\'s sheet.', if_not: 'The pair writes the unclear step again, with its number and its unit.' },
        { id: 'AS4', outcome: 'LO4', when: 'in S2, and on the exit slip', task: 'Pupils write keep or correct for an AI answer, with their check.', attained_if: 'On the exit slip they say that the AI took 9% of $54.50, which already has the GST inside, and write a clearer question, such as: The price before GST is $50.00. What is 9% of that price?', collected_by: 'The class teacher', if_not: 'Ask: which amount is the 100%?' },
      ],
      rollout: [
        { when: 'Week 1', what: 'A 30-minute briefing for the five maths teachers. The receipts are printed.', who: 'Me, with the level head' },
        { when: 'Week 2', what: 'Sessions 1 and 2 in all five classes.', who: 'Class maths teachers' },
        { when: 'Week 3', what: 'Teachers bring the sorted exit slips and one pair\'s steps to the level meeting. We decide what to change.', who: 'Me and the five teachers' },
      ],
      safeguards: ['Receipts A, B and C are made up. A receipt from home has names, card numbers and addresses covered before it comes to school.', 'Only the teacher types into the AI tool. No pupil\'s name, work or mark is typed in.', 'No pupil is asked what the family spends or where it shops.', 'A teacher who has missed the briefing does not run the sessions.'],
      unsure: 'I assumed that a maths period has 30 minutes, and that all five teachers can use the same AI tool. Please check both. The AI answer on the exit slip is wrong. Use a right one the next time, so that pupils do not learn to reject every AI answer.',
    },
  },
  says: {
    goal: 'Mr Faizal teaches Primary 5. He wants his pupils to get better at reading and weighing information, so he starts from that E21CC.',
    topic: 'He chooses his level. The page puts the topics with a question that is ready for his goal first. His class is doing percentage, so he picks this one.',
    question: 'Two questions here are ready for information skills, by the site\'s labels. He picks question 10.',
    'check-first': 'The labels on the site were written with AI and no teacher has checked them. So he gives his own view first, with one tap: yes, a pupil has to read and weigh the receipt to answer.',
    'check-ai': 'Then Gemini checks the question. He copies the prompt into Gemini and pastes its reply back.',
    'check-me': 'Gemini also says yes for information skills, so his first view and Gemini\'s agree. He reads the other reasons. No draft from Gemini follows on this route, so he works the question out himself, ticks that he did, and uses it as it is.',
    class: 'The question goes into his lesson unchanged. He tells Gemini about his class. Primary 5 may watch the teacher use an AI tool on the class screen.',
    'lesson-me': 'Gemini drafted the lesson plan around the question. The page checked that every outcome has an activity and an assessment. He reads it and approves.',
    reach: 'Now the cascade plan, for the other four Primary 5 classes. Their own teachers will lead it.',
    'cascade-me': 'Gemini turned his 60-minute lesson into two shorter sessions, and says what it changed and why. The page checked that no outcome of his lesson was lost. He checks it and approves.',
    pack: 'Both plans are ready, and marked as proposals until the lesson has been taught, with a record of what Gemini did and what he decided. He can copy them into a Google Doc or Word for his last changes. Try the buttons.',
  },
};

const THIRD = {
  entry: 'need', teacher: 'Ms Devi', goal: ['collaboration'], topic: 'p2t20', question: 'b', route: 'improve', idea: 0, first: { collaboration: 'n' }, mine: { civic: 'n' },
  check: {
    parts: {
      critical: { verdict: 'no', evidence: 'none', reason: 'The pupil works out one number and judges nothing.' },
      adaptive: { verdict: 'no', evidence: 'none', reason: 'Nothing in the situation changes.' },
      inventive: { verdict: 'no', evidence: 'none', reason: 'The pupil makes nothing new.' },
      communication: { verdict: 'no', evidence: 'none', reason: 'The pupil writes one number.' },
      collaboration: { verdict: 'no', evidence: 'none', reason: 'One pupil has both numbers and can answer alone.' },
      information: { verdict: 'no', evidence: 'none', reason: 'Both numbers are given.' },
      civic: { verdict: 'partly', evidence: 'queuing for a train at the MRT station', reason: 'Queuing at the MRT is part of life in Singapore.' },
      global: { verdict: 'no', evidence: 'none', reason: 'No other country comes into it.' },
      crosscultural: { verdict: 'no', evidence: 'none', reason: 'No practice of a culture is needed to answer.' },
    },
    easiest_to_add: ['collaboration', 'communication'],
    cannot_tell: 'none',
    ideas: [
      { title: 'Two clue cards', parts: ['collaboration', 'communication'], change: 'Split the question into two cards. Card A says that 4 people are in front of Aisyah. Card B says that 5 people are behind her. Partners read their card aloud and do not show it.', pupils_do: 'Tell each other the clue, draw the queue together, and find how many people are in it.', needed_because: 'Each partner holds one number, so neither can answer alone.', watch_out: 'Pupils may forget to count Aisyah. Let the drawing show it.' },
      { title: 'Be the queue', parts: ['collaboration'], change: 'Groups of ten act the queue out. One pupil is Aisyah, and two pupils hold the clue cards and place the others.', pupils_do: 'Line up, check both clues, and count the queue.', needed_because: 'The queue is only there when the whole group stands in it.', watch_out: 'It needs space, and in a group of ten some pupils have little to do.' },
      { title: 'A riddle for the next pair', parts: ['collaboration', 'inventive'], change: 'After the question, each pair writes its own queue riddle on two clue cards for another pair.', pupils_do: 'Agree on a queue, write one clue each, and check the answer of the pair that solves it.', needed_because: 'One partner writes the clue for the front and the other for the back, and both must agree on the answer.', watch_out: 'Check that every riddle has one answer before it is passed on.' },
    ],
  },
  task: [{
    task: {
      title: 'Two clue cards', parts: ['collaboration', 'communication'],
      for_pupils: 'Work with your partner. You each have one clue card about the queue at the MRT station. Keep your card hidden. Say your clue. Tell your partner what you heard. Together, draw the queue. Point to Aisyah. How many people are in the queue?',
      cards: [{ for: 'Partner A', text: 'There are 4 people in front of Aisyah.' }, { for: 'Partner B', text: 'There are 5 people behind Aisyah.' }],
      answer: '10 people.',
      working: ['Draw Aisyah as one dot.', 'Draw 4 dots in front of her and 5 dots behind her.', 'Count all the dots: 4 + 1 + 5 = 10.'],
      second_check: 'Aisyah is 5th from the front and 6th from the back. 5 + 6 − 1 = 10, because she is counted twice.',
      good_answer_has: [],
      needed_because: 'Each partner holds one clue, on a card that the other does not see. The queue cannot be drawn until both clues are said aloud.',
      listen_for: 'Does each partner say the clue in a full sentence, and say back the clue that they heard? Does the pair count Aisyah?',
      follow_up: 'What changes if one more person joins behind Aisyah?',
      unsure: 'Some Primary 2 pupils may not read the words in front of and behind with ease. Read a card quietly with the pupil who holds it. If you read both cards to the class, every pupil has both clues.',
    },
  }],
  lessonSetup: { lv: 2, cls: '', min: 30, know: 'They can say 1st to 10th. Many forget to count the person in the middle.', ai: 'card', aiGoal: true, nd: { on: true, c: 'vn', pos: 'last', act: 0, twin: null } },
  cascadeSetup: { who: 'students', levels: [2], size: '7 classes, about 210 pupils', profile: 'Many are still learning to read. They like to move.', min: 30, where: 'maths periods', weeks: 4, ai: 'card' },
  lesson: {
    lesson: {
      title: 'Two clues, one queue',
      outcomes: [
        { id: 'LO1', text: 'Pupils can find how many people are in a queue from the number in front of and behind one person, and show it with a drawing.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can solve a queue problem with a partner when each holds one clue, by saying their clue and drawing one queue together.', kind: '21cc', parts: ['collaboration'] },
        { id: 'LO3', text: 'Pupils can say their clue in a full sentence, and say back the clue that they heard.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can check a printed AI answer against their own drawing, and show what it missed or why it is right.', kind: 'ai', parts: [] },
        { id: 'LO5', text: 'Pupils can say one thing that is the same and one thing that differs between Aisyah\'s queue and Mai\'s queue in Vietnam, and ask one question about Mai\'s journey.', kind: '21cc', parts: ['global'] },
      ],
      activities: [
        { id: 'A1', title: 'Stand in a queue', minutes: 5, uses: 'none', grouping: 'class', teacher_does: 'Call 6 pupils to queue at the door. Point to one of them, and ask how many are in front and how many are behind.', pupils_do: 'Count aloud and say the sentence: There are ... in front of ... and ... behind.', outcomes: ['LO1', 'LO3'], ai_use: 'none' },
        { id: 'A2', title: 'Two clue cards', minutes: 10, uses: 'Q1', grouping: 'pairs', teacher_does: 'Give each partner one card, face down. Say the rule: keep it hidden, say your clue, and say back what you heard. Walk round and listen.', pupils_do: 'Say their clue, say back the partner\'s clue, draw the queue together with dots, point to Aisyah, and write how many people are in it: 10.', outcomes: ['LO1', 'LO2', 'LO3'], ai_use: 'none' },
        { id: 'A3', title: 'The pretend AI answer', minutes: 4, uses: 'Q1', grouping: 'class', teacher_does: 'Show the printed card, and say that you wrote it yourself: Pretend AI answer. There are nine people. I added four and five. Ask: what did it miss? Show how you checked.', pupils_do: 'Point to Aisyah in their drawing, and say that she is counted once: 4 + 1 + 5 = 10.', outcomes: ['LO4'], ai_use: 'printed card' },
        { id: 'A4', title: 'Swap the clues', minutes: 6, uses: 'none', grouping: 'pairs', teacher_does: 'Give a second pair of cards: 2 people are in front of Wei Ming, and 6 people are behind him. Partners swap roles.', pupils_do: 'Say the clues, draw the queue and count: 2 + 1 + 6 = 9.', outcomes: ['LO1', 'LO2'], ai_use: 'none' },
        { id: 'A5', title: 'Exit drawing', minutes: 5, uses: 'none', grouping: 'alone', teacher_does: 'Say aloud: 3 people are in front of Arjun, and 4 people are behind him. Then show the second printed card: Pretend AI answer. There are eight people. Collect the drawings.', pupils_do: 'Draw the queue, mark Arjun, and write whether the card is right: yes, because 3 + 1 + 4 = 8.', outcomes: ['LO1', 'LO4'], ai_use: 'printed card' },
        { id: 'A6', title: 'Next door: Mai waits for the ferry in Vietnam', minutes: 6, uses: 'next door', grouping: 'class', optional: true, teacher_does: 'Read the question from VN Maths Thinkers: Mai is queuing for the ferry across the Hậu River, with 4 people in front of her and 5 behind. Find Vietnam on a map. Ask what is the same as Aisyah\'s queue and what is different, and what the two stories do not tell us about how children travel.', pupils_do: 'Say what is the same (4 in front, 5 behind, 10 people) and what differs (a ferry across a river, not a train), and ask one question about Mai\'s journey.', outcomes: ['LO5'], ai_use: 'none' },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end, in A5', task: 'The exit drawing, for 3 in front and 4 behind.', attained_if: 'A drawing of 8 people with Arjun marked, and 3 + 1 + 4 or the number 8.', if_not: 'Build the line around a named counter, and try again with new numbers.' },
        { id: 'AS2', outcome: 'LO2', when: 'during A2 and A4', task: 'Pairs solve with one clue each.', attained_if: 'Both partners say a clue, and both draw on the one sheet. No one shows a card or turns the partner\'s card over.', if_not: 'Give the pair one pencil to share, and ask the quiet partner to draw what they hear.' },
        { id: 'AS3', outcome: 'LO3', when: 'during A2', task: 'Each pupil says the clue, and says back the partner\'s clue.', attained_if: 'A full sentence with the number and the words in front of or behind, and the partner\'s clue said back correctly.', if_not: 'Give the sentence frame: There are ... people ... Aisyah.' },
        { id: 'AS4', outcome: 'LO4', when: 'in A3 and A5', task: 'Pupils check the two printed AI answers.', attained_if: 'In A3 the pupil points to Aisyah and says that she was not counted. In A5 the pupil accepts 8 and shows 3 + 1 + 4. Saying only that the AI is wrong is not enough.', if_not: 'Ask: show me how you checked. Who is in the middle?' },
        { id: 'AS5', outcome: 'LO5', when: 'in A6, if you run it', task: 'Pupils tell a partner one thing that is the same and one that differs.', attained_if: 'The same thing is about the numbers or the queue. The different thing is the ferry or the river. The question asks about Mai\'s journey.', if_not: 'Read the two questions one after the other, and ask what changed.' },
      ],
      materials: ['Clue cards A and B for each pair, cut apart, and a second pair of cards with 2 in front and 6 behind', 'Pretend AI answer card: There are nine people. I added four and five.', 'Pretend AI answer card, for the exit drawing: There are eight people.', 'One sheet of paper and one pencil for each pair', 'A map that shows Singapore and Vietnam', 'Paper for the exit drawing'],
      support: 'Give ten counters and a paper figure for Aisyah, so that the pair can build the queue before they draw it.',
      stretch: 'Aisyah is 5th from the front. What is her place from the back? (6th, because 5 people are behind her.)',
      unsure: 'The first printed card is wrong and the second is right, so that pupils check each one and do not only say that the AI is wrong. The question from Vietnam names the Hậu River and a ferry. I have added nothing else about Vietnam. If pupils ask where the river is, please check a map first.',
    },
  },
  cascade: {
    cascade: {
      title: 'Two clues, one queue: for all of Primary 2',
      for_whom: 'All seven Primary 2 classes, about 210 pupils. Primary 5 maths leaders lead small groups, and the class teacher is in the room.',
      adaptations: [
        { change: 'Each Primary 5 leader sits with two pairs, and reads a clue card quietly with a pupil who needs it.', why: 'Many Primary 2 pupils are still learning to read, and each clue must stay with one partner until it is said.' },
        { change: 'Pairs build the queue with counters before they draw it.', why: 'These pupils like to move, and counters make it easy to see that Aisyah is counted once.' },
        { change: 'Leaders follow a card with three things to say: Keep your card hidden. Say what you heard. Did you count Aisyah?', why: 'Primary 5 leaders should ask, and not tell the answer.' },
        { change: 'The class teacher shows both printed AI answer cards. Leaders do not.', why: 'What pupils hear about AI should come from the teacher.' },
        { change: 'The class teacher collects the exit drawings.', why: 'Leaders do not mark work.' },
        { change: 'The optional look at Vietnam stays optional and comes last, and the teacher leads it.', why: 'What is said about another country should come from the teacher, and the Vietnam question has the same numbers.' },
      ],
      outcomes: [
        { id: 'LO1', text: 'Pupils can find how many people are in a queue from the number in front of and behind one person, and show it with a drawing.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can solve a queue problem with a partner when each holds one clue, by saying their clue and building one queue together.', kind: '21cc', parts: ['collaboration'] },
        { id: 'LO3', text: 'Pupils can say their clue in a full sentence, and say back the clue that they heard.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can check a printed AI answer against their own queue, and show what it missed or why it is right.', kind: 'ai', parts: [] },
      ],
      leader_brief: {
        minutes: 30,
        steps: ['Leaders solve Two clue cards in pairs, as pupils would, with the cards hidden (8 min).', 'I show the leader card with its three things to say. Leaders practise on each other, and one plays a pupil who forgets to count Aisyah (12 min).', 'We agree what a leader never does: give the answer, show a card to the other partner, take the pencil or mark the work (5 min).', 'Leaders get their class and their dates (5 min).'],
        ready_when: ['A leader can help a pair for three minutes with only the three sentences on the card.', 'A leader can say why the two cards stay hidden.', 'A leader can say when to call the teacher.'],
      },
      sessions: [
        { id: 'S1', title: 'Two clue cards', minutes: 30, led_by: 'The class teacher, with eight Primary 5 leaders who each sit with two pairs', outcomes: ['LO1', 'LO2', 'LO3', 'LO4'], ai_use: 'printed card', steps: [
          { minutes: 5, leader_does: 'The teacher lines up 6 pupils at the door, and asks how many are in front of and behind one of them.', pupils_do: 'Count aloud and say the sentence.' },
          { minutes: 10, leader_does: 'Leaders give one clue card to each partner, face down, and say: Keep your card hidden. Say your clue. Say what you heard.', pupils_do: 'Say their clue, say back the partner\'s clue, build the queue with counters, draw it and write 10.' },
          { minutes: 4, leader_does: 'The teacher shows the printed card and says that she wrote it: Pretend AI answer. There are nine people. I added four and five.', pupils_do: 'Point to Aisyah\'s counter, and say that she is counted once: 4 + 1 + 5 = 10.' },
          { minutes: 6, leader_does: 'Leaders give the second pair of cards: 2 in front and 6 behind. Partners swap roles.', pupils_do: 'Say the clues, build and draw the queue, and count 9.' },
          { minutes: 5, leader_does: 'The teacher says the exit question aloud: 3 in front of Arjun and 4 behind. She shows the second card: Pretend AI answer. There are eight people. The teacher collects the drawings.', pupils_do: 'Draw the queue alone, mark Arjun, and write whether the card is right.' },
        ] },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end of S1', task: 'The exit drawing.', attained_if: 'A drawing of 8 people with Arjun marked, and 3 + 1 + 4 or the number 8.', collected_by: 'The class teacher', if_not: 'The next day, the teacher builds the line around a named counter with that child, with new numbers.' },
        { id: 'AS2', outcome: 'LO2', when: 'in S1', task: 'Pairs solve with one clue each.', attained_if: 'Both partners say a clue, and both put counters down. No one shows a card.', collected_by: 'Leaders tick both joined in for each pair. The teacher watches two pairs.', if_not: 'The leader gives the counters to the quiet partner.' },
        { id: 'AS3', outcome: 'LO3', when: 'in S1', task: 'Each pupil says the clue, and says back the partner\'s clue.', attained_if: 'A full sentence with the number and the words in front of or behind, and the partner\'s clue said back correctly.', collected_by: 'Leaders tick said the clue and said it back.', if_not: 'The leader says the sentence frame, and the pupil repeats it.' },
        { id: 'AS4', outcome: 'LO4', when: 'in S1', task: 'Pupils check the two printed AI answers.', attained_if: 'For the first card the pupil points to Aisyah and says that she was not counted. For the second the pupil accepts 8 and shows 3 + 1 + 4.', collected_by: 'The class teacher, by listening and from the exit drawings', if_not: 'The teacher asks: show me how you checked. Who is in the middle?' },
      ],
      rollout: [
        { when: 'Week 1', what: 'A 30-minute briefing for the Primary 5 leaders, and a 10-minute walk-through for the seven Primary 2 teachers.', who: 'Me, with the Primary 5 maths teachers' },
        { when: 'Weeks 2 and 3', what: 'The session in all seven classes, at times when the leaders are free.', who: 'Class teachers and Primary 5 leaders' },
        { when: 'Week 4', what: 'Teachers bring the exit drawings to the level meeting. Two leaders tell us what was hard.', who: 'Me, the teachers and two leaders' },
      ],
      safeguards: ['Leaders say the three sentences on their card. They do not give the answer, show a card to the other partner, take the pencil or mark work.', 'A leader calls the teacher if a pupil is upset, or if a pair is stuck for more than three minutes.', 'No AI tool is used. The teacher wrote the two printed cards, and says so.', 'Exit drawings carry no names when they leave the classroom.', 'The class teacher is in the room at all times.'],
      unsure: 'Eight leaders for each class means that Primary 5 pupils miss part of a lesson of their own. Please check the times with their teachers.',
    },
  },
  says: {
    need: 'Ms Devi teaches Primary 2. In group work, one child often does everything. She starts from that, and the page tells her which E21CC it is about.',
    topic: 'She chooses her level and this week\'s topic. No question of the topic is ready for collaboration yet, so one will be improved.',
    question: 'She picks question 2. It is short, and a child can answer it alone. That is what she wants to change.',
    'check-first': 'Before she asks Gemini, she gives her own view with one tap: no, a pupil can answer this question alone.',
    'check-ai': 'Now she copies the prompt into Gemini and pastes its reply back. In this example the reply is already in.',
    'check-me': 'Gemini also says no for collaboration, so her first view and Gemini\'s agree. But Gemini says the question partly builds civic literacy, because of the MRT. She disagrees: the MRT is only the setting. She changes that line to No. The judgement is hers. Then she chooses to improve the question.',
    idea: 'Gemini suggested three ideas for collaboration. She picks the first: each partner gets one clue, so neither can answer alone.',
    'task-me': 'Gemini wrote the idea as a task, with one card for each partner, so that no pupil sees both clues. She works out the answer herself: 4 + 1 + 5 = 10. It matches, so she approves.',
    class: 'The task goes into her lesson. She tells Gemini about her class. In Primary 1 to 3 no AI tool is used with pupils, so the page offers a printed “AI answer” card. She keeps it, with one outcome about AI.',
    nextdoor: 'She adds the optional look next door and puts it last, so that it does not give the numbers away: in Vietnam the same question is about a ferry across a river.',
    'lesson-me': 'Gemini drafted the lesson plan, with two printed AI answers for pupils to check: one wrong and one right. The page checked that every outcome has an activity and an assessment. She reads it and approves.',
    reach: 'Now the cascade plan, for all seven Primary 2 classes. Primary 5 maths leaders will lead small groups, with a teacher in the room.',
    'cascade-me': 'Gemini adapted the lesson for young pupils and student leaders, and says what it changed and why. She checks it and approves.',
    pack: 'Both plans are ready, and marked as proposals until the lesson has been taught, with a record of what Gemini did and what she decided. She can copy them into a Google Doc or Word for her last changes. Try the buttons.',
  },
};

export const EXAMPLES = [
  { ...FIRST, entry: 'topic', teacher: 'Mdm Tan', goal: [], route: 'improve', idea: 0, check: { ...FIRST.assess, ideas: FIRST.ideas.ideas },
    says: {
      topic: 'Mdm Tan teaches Primary 4. Next week her class does this topic, so she starts from the maths.',
      question: 'The page sorts the nine questions. Two already build an E21CC, by the site\'s labels. She picks question 3, which builds none yet.',
      'check-first': 'Before she asks Gemini, she gives her own view with one tap. She thinks the question builds critical thinking most, because pupils compare orders.',
      'check-ai': 'Now she copies the prompt into Gemini and pastes its reply back. In this example the reply is already in.',
      'check-me': 'Gemini says critical thinking is only partly there: a pupil can pick the right choice by a rule, and gives no reason. That differs from her first view, so the page asks her to decide. She reads the reason and agrees with Gemini. She chooses to improve the question.',
      idea: 'Gemini suggested three ideas for communication and critical thinking. She picks the first.',
      'task-me': ['Gemini wrote the idea as a task. She works out the answer herself and finds a slip: 6 + 8 + 12 is 26, not 24. She sends the draft back.', 'Gemini corrected the task and says what it changed. She checks the totals again. They match, so she approves.'],
      class: 'The task goes into her lesson. She tells Gemini about her class. Primary 4 may watch the teacher use an AI tool on the class screen, and she keeps one outcome about AI.',
      nextdoor: 'She adds the optional look next door and puts it last: in Timor-Leste the same question is about coffee farmers.',
      'lesson-me': 'Gemini drafted the lesson plan. The page checked that every outcome has an activity and an assessment. She reads it and approves.',
      reach: 'Now the cascade plan, for all six Primary 4 classes. Their teachers will lead, with Primary 5 maths leaders at the tables. There pupils meet AI on a printed card, with no screen. She has not taught the lesson yet, and says so.',
      'cascade-me': 'Gemini adapted the lesson into two shorter sessions, and says what it changed and why. The page checked that no outcome of her lesson was lost. She checks it and approves.',
      pack: 'Both plans are ready, and marked as proposals until the lesson has been taught, with a record of what Gemini did and what she decided. She can copy them into a Google Doc or Word for her last changes. Try the buttons.',
    } },
  SECOND, THIRD,
];
