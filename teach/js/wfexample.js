// The worked example of the lesson workflow: one Singapore question taken through every step, with replies that were
// written in advance in the shape that Gemini is asked for. The page shows it as a tour to read, with Next and Previous.
// The first draft of the task has a slip in its working on purpose, so that the teacher in the example sends it back once.
// If the question changes on the site (mathsg, page t09, question c), check the numbers here again.
export const EXAMPLE = {
  topic: 't09', question: 'c',
  targets: ['communication', 'critical'],
  mine: { critical: 'p' }, // the teacher's own judgement of the nine parts: "partly" here, and "no" for the rest
  feedback: '6 + 8 + 12 is 26, not 24. Correct the total and the saving, and check both totals a second way.',
  lessonSetup: { lv: 4, cls: '4 Example', min: 40, know: 'They can add durations. Many add up the three copying times and stop there.', ai: 'screen', aiGoal: true, nd: { on: true, c: 'tl', pos: 'last', act: 0, twin: null } },
  cascadeSetup: { who: 'both', levels: [4], size: '6 classes, about 230 pupils', profile: 'Mixed readiness. In each class a few pupils read below their level.', min: 30, where: 'maths periods', weeks: 4, ai: 'none' },

  match: {
    matches: [
      { part: 'communication', question: 3, how: 'Add a teacher who says that the total time is the same in any order, and have pupils convince her with their numbers.', why: 'The four choices already hold two orders that are worth comparing aloud.' },
      { part: 'collaboration', question: 6, how: 'Give one partner the times of the jobs and the other the rules about which job comes first, so that neither can plan alone.', why: 'The question has seven jobs and two rules, which is enough to share between two pupils.' },
      { part: 'inventive', question: 2, how: 'Pupils make up their own pan question with another number of prata, work it out, and test it on a partner.', why: 'The rule is simple enough for pupils to change and to check.' },
      { part: 'information', question: 1, how: 'Leave out the washing time and give a list of the machine\'s programmes with their times, so that pupils must find the right one first.', why: 'The whole plan depends on one time that can be looked up.' },
      { part: 'civic', question: 4, how: 'Ask whether shortest haircut first would be a fair rule for a neighbourhood barber, and what rule pupils would put on his door.', why: 'A queue at a neighbourhood shop is a rule that people live with.' },
    ],
    no_match: [
      { part: 'global', why: 'no question compares with another country; the optional next door activity of the lesson plan can do this' },
      { part: 'crosscultural', why: 'prata and nasi lemak are in the background only, and a task about them would leave the topic of planning time' },
    ],
  },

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
        { id: 'LO4', text: 'Pupils can check an answer from an AI tool against their own table, and say whether they trust it.', kind: 'ai', parts: [] },
        { id: 'LO5', text: 'Pupils can name one thing that is the same and one thing that differs between our queue question and the one from Timor-Leste, and write one question for a pupil there.', kind: '21cc', parts: ['global'] },
      ],
      activities: [
        { id: 'A1', title: 'Three teachers, one photocopier', minutes: 6, uses: 'none', grouping: 'class', teacher_does: 'Show the three times: 6, 2 and 4 min. Ask who should go first so that the three teachers spend the least time altogether. Take a vote. Do not say who is right.', pupils_do: 'Vote for an order and tell a partner why.', outcomes: ['LO1'], ai_use: 'none' },
        { id: 'A2', title: 'Fill the table', minutes: 10, uses: 'none', grouping: 'pairs', teacher_does: 'Give each pair a table with the columns teacher, waits, copies and finishes. Model the first row of Mrs Pillai\'s order. Pairs finish it, then do the order Mr Rahman, Ms Goh, Mrs Pillai.', pupils_do: 'Fill in both tables and add up the total time for each order: 26 min and 20 min.', outcomes: ['LO1'], ai_use: 'none' },
        { id: 'A3', title: 'Convince Mrs Pillai', minutes: 12, uses: 'Q1', grouping: 'pairs', teacher_does: 'Read Mrs Pillai\'s claim aloud. Walk round and listen while pairs prepare. Choose two pairs to speak to the class, and answer them as Mrs Pillai.', pupils_do: 'Decide whether she is right, write three sentences with their numbers, say them to another pair, and retell what the other pair said.', outcomes: ['LO2', 'LO3'], ai_use: 'none' },
        { id: 'A4', title: 'Ask the AI, then check it', minutes: 7, uses: 'Q1', grouping: 'class', teacher_does: 'Type the question with Mrs Pillai\'s claim into the school\'s approved AI tool on the class screen. Read its answer aloud, one line at a time.', pupils_do: 'Show thumbs up or down for each line, check it against their table, and say which line they would not trust and why.', outcomes: ['LO2', 'LO4'], ai_use: 'I type the question on the class screen. Pupils judge the answer.' },
        { id: 'A5', title: 'Exit ticket', minutes: 5, uses: 'none', grouping: 'alone', teacher_does: 'Give three new times: 5, 1 and 3 min. Collect the tickets.', pupils_do: 'Write the best order, the total time, and one sentence that says why.', outcomes: ['LO1', 'LO3'], ai_use: 'none' },
        { id: 'A6', title: 'Next door: coffee farmers in Timor-Leste', minutes: 7, uses: 'next door', grouping: 'class', optional: true, teacher_does: 'Show the same question from TL Maths Thinkers: three coffee farmers near Letefoho reach the village\'s pulping machine at the same time, and their coffee needs 6, 2 and 4 min. Find Timor-Leste on a map. Ask what is the same as our question and what is different.', pupils_do: 'Say what is the same (the three times, and the best order of 2, 4, then 6 min) and what differs (farmers and not teachers, a machine that takes the skin off coffee cherries, one machine shared by a village). Each pupil writes one question to ask a pupil in Letefoho.', outcomes: ['LO5'], ai_use: 'none' },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end, in A5', task: 'The exit ticket with the times 5, 1 and 3 min.', attained_if: 'The order 1, 3 and 5 min, with the finishing times 1, 4 and 9 min and a total of 14 min.', if_not: 'Tomorrow, act the queue out with three pupils and a timer, then fill the table together.' },
        { id: 'AS2', outcome: 'LO2', when: 'during A3', task: 'Pairs answer Mrs Pillai\'s claim.', attained_if: 'They say that she is not right and give both totals, 26 min and 20 min.', if_not: 'Ask the pair to point to the rows of the two tables where the times differ.' },
        { id: 'AS3', outcome: 'LO3', when: 'during A3 and in A5', task: 'A partner retells the pair\'s three sentences.', attained_if: 'The retelling names who waits longer, who waits less and the two totals.', if_not: 'Give the sentence starters: In your order ... If the shortest job goes first ... So ...' },
        { id: 'AS4', outcome: 'LO4', when: 'during A4', task: 'Pupils show thumbs for each line of the AI\'s answer and give a reason.', attained_if: 'Pupils point to their own table as the reason, not to how sure the AI sounds.', if_not: 'Ask: how could we check this line without the AI?' },
        { id: 'AS5', outcome: 'LO5', when: 'in A6, if you run it', task: 'Pupils tell a partner one thing that is the same and one that differs, and hand in their question.', attained_if: 'The same thing is about the maths, such as the times or the order. The different thing is a detail of the Timor-Leste question, such as the coffee or the shared machine. The question asks about life there, not about the answer.', if_not: 'Read the two questions side by side and underline what changed.' },
      ],
      materials: ['A table for each pair: teacher, waits, copies, finishes', 'The task Convince Mrs Pillai, on the screen', 'Exit tickets', 'The school\'s approved AI tool on the class screen'],
      support: 'Give three name cards and counters for the minutes, so that pupils can act the queue out before they fill the table.',
      stretch: 'A fourth teacher needs 1 min. Where does she go, and what is the new total? (Order 1, 2, 4, 6 min: they finish at 1, 3, 7 and 13 min, a total of 24 min.)',
      unsure: 'I do not know which AI tool your school has approved, or whether its answer will have a slip. Try the question in it before the lesson. In the Timor-Leste question the names come with Tia, Tiu and Mana. I think these are ways to address people there, but please check before you explain them.',
    },
  },

  cascade: {
    cascade: {
      title: 'Who goes first? For all of Primary 4',
      for_whom: 'All six Primary 4 classes, about 230 pupils of mixed readiness, taught by their own maths teachers, with Primary 5 maths leaders at the tables.',
      adaptations: [
        { change: 'The 40-minute lesson becomes two sessions of 30 minutes.', why: 'A maths period has 30 minutes, and the table work needs more time for pupils who read below their level.' },
        { change: 'Every group acts the queue out with name cards and counters. In the lesson this was only the support.', why: 'Pupils who read below their level can join in, and student leaders have something clear to run.' },
        { change: 'The AI step becomes a card that says: The robot says the total is the same in any order, because 6 + 2 + 4 is always 12.', why: 'No AI tool is used in these sessions. Pupils still practise checking a claim that sounds sure.' },
        { change: 'The optional activity about Timor-Leste stays optional. A class that has time runs it after session 2, led by the teacher.', why: 'Some classes need all 30 minutes for the three sentences, and what is said about Timor-Leste should come from the teacher.' },
        { change: 'Student leaders ask from a card of three questions and never give the answer.', why: 'Primary 5 leaders know the maths, but they have not learnt to explain it. Asking is safer than telling.' },
      ],
      outcomes: [
        { id: 'LO1', text: 'Pupils can find the order of three jobs that gives the least total time, and show each person\'s waiting time and finishing time in a table.', kind: 'maths', parts: [] },
        { id: 'LO2', text: 'Pupils can decide whether a claim about a queue is right, and give the two totals that show it.', kind: '21cc', parts: ['critical'] },
        { id: 'LO3', text: 'Pupils can explain in three sentences, with numbers, why the shortest job goes first, so that another pair can retell it.', kind: '21cc', parts: ['communication'] },
        { id: 'LO4', text: 'Pupils can check a claim that sounds sure against their own table, and say whether they trust it.', kind: 'ai', parts: [] },
      ],
      leader_brief: {
        minutes: 40,
        steps: ['Leaders do the lesson as pupils: the vote, the two tables and Convince Mrs Pillai (15 min).', 'Teachers read the approved lesson plan and mark where the two sessions split (5 min).', 'Student leaders practise with the three question cards: How do you know? Show me in the table. Who waits longer now? One of them plays a pupil who has a total of 24 min (15 min).', 'Agree who collects the exit tickets, and when a student leader calls the teacher (5 min).'],
        ready_when: ['A leader can fill both tables and reach 26 min and 20 min without help.', 'A student leader can help a group for three minutes with questions only.', 'A teacher leader can say what to listen for in Convince Mrs Pillai.'],
      },
      sessions: [
        { id: 'S1', title: 'Act it out and fill the table', minutes: 30, led_by: 'The class\'s maths teacher, with four Primary 5 leaders, one at each group of tables', outcomes: ['LO1'], ai_use: 'none', steps: [
          { minutes: 5, leader_does: 'The teacher shows the three times and takes a vote on who goes first.', pupils_do: 'Vote and tell a partner why.' },
          { minutes: 10, leader_does: 'Student leaders hand out name cards and counters. Each group acts out Mrs Pillai\'s order, then the shortest job first.', pupils_do: 'Move the cards, count the minutes that each teacher waits, and say the finishing times.' },
          { minutes: 10, leader_does: 'The teacher models one row of the table. Student leaders ask: Show me in the table.', pupils_do: 'Fill in both tables in pairs and add up the totals: 26 min and 20 min.' },
          { minutes: 5, leader_does: 'The teacher asks which order they would choose now.', pupils_do: 'Vote again and say what changed their mind.' },
        ] },
        { id: 'S2', title: 'Convince Mrs Pillai', minutes: 30, led_by: 'The class\'s maths teacher, with the same four Primary 5 leaders', outcomes: ['LO2', 'LO3', 'LO4'], ai_use: 'none', steps: [
          { minutes: 5, leader_does: 'The teacher reads Mrs Pillai\'s claim. Student leaders give out the sentence starters.', pupils_do: 'Decide in pairs whether she is right.' },
          { minutes: 12, leader_does: 'Student leaders ask: How do you know? Who waits longer now?', pupils_do: 'Write three sentences with their numbers and say them to another pair, who retell them.' },
          { minutes: 8, leader_does: 'The teacher shows the robot card.', pupils_do: 'Check the robot\'s claim against their table and say what it left out.' },
          { minutes: 5, leader_does: 'The teacher gives the exit ticket with 5, 1 and 3 min. Student leaders collect it.', pupils_do: 'Write the best order, the total time and one sentence that says why.' },
        ] },
      ],
      assessments: [
        { id: 'AS1', outcome: 'LO1', when: 'at the end of S2', task: 'The exit ticket with the times 5, 1 and 3 min.', attained_if: 'The order 1, 3 and 5 min and a total of 14 min.', collected_by: 'Student leaders collect the tickets. The class teacher sorts them into got it and not yet.', if_not: 'The teacher runs the name cards again with those pupils in the next maths period.' },
        { id: 'AS2', outcome: 'LO2', when: 'in S2', task: 'Pairs answer Mrs Pillai\'s claim.', attained_if: 'They say that she is not right and give 26 min and 20 min.', collected_by: 'The class teacher, on a tally sheet for the class', if_not: 'The teacher asks the pair to compare the two tables row by row.' },
        { id: 'AS3', outcome: 'LO3', when: 'in S2', task: 'Another pair retells the three sentences.', attained_if: 'The retelling has both totals and says who waits longer.', collected_by: 'Student leaders tick could retell for their group. The teacher checks two groups.', if_not: 'The pair uses the sentence starters and tries again.' },
        { id: 'AS4', outcome: 'LO4', when: 'in S2', task: 'Pupils answer the robot card.', attained_if: 'Pupils say that the copying is 12 min in any order but the waiting is left out, and point to their table.', collected_by: 'The class teacher', if_not: 'Ask: what does each teacher do before copying?' },
      ],
      rollout: [
        { when: 'Week 1', what: 'A 40-minute briefing for the six maths teachers and the 24 Primary 5 leaders.', who: 'Me, with the level head' },
        { when: 'Week 2', what: 'Session 1 in all six classes.', who: 'Class maths teachers and student leaders' },
        { when: 'Week 3', what: 'Session 2 in all six classes. Exit tickets are collected.', who: 'Class maths teachers and student leaders' },
        { when: 'Week 4', what: 'Teachers bring the sorted exit tickets and one pair\'s three sentences to the level meeting. We decide what to change.', who: 'Me and the six teachers' },
      ],
      safeguards: ['Student leaders ask the three questions. They do not give answers and do not mark work.', 'A student leader calls the teacher if a pupil is upset, or if a group is stuck for more than three minutes.', 'No pupil uses an AI tool. Exit tickets carry no names when they leave the classroom.', 'A teacher is in the room at all times.'],
      unsure: 'I assumed four student leaders for each class. That takes 24 Primary 5 pupils out of their own lessons twice, so check it with their teachers.',
    },
  },
};
