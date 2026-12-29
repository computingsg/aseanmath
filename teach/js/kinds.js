// The three emerging 21st century competencies (MOE Singapore) and the kinds of thinking that the finder labels.
// The labels match the country sites (THINK in their js/engine.js and BUILDS in mathsg/js/content/competencies.js).
export const GROUPS = {
  A: ['Critical, adaptive and inventive thinking', 'Thinking', '●'],
  B: ['Communication, collaboration and information skills', 'Communicating', '▲'],
  C: ['Civic, global and cross-cultural literacy', 'Citizenship', '■'],
};
// label → [group, part of the competency, what the pupil does, a question to ask]
export const KINDS = {
  error: ['A', 'Critical thinking', 'Spot the error', 'What went wrong here, and how do you know?'],
  check: ['A', 'Critical thinking', 'Does it make sense?', 'Does that answer make sense?'],
  compare: ['A', 'Critical thinking', 'Compare methods', 'Which way would you choose, and why?'],
  sure: ['A', 'Critical thinking', 'Can you be sure?', 'How can you be sure?'],
  adapt: ['A', 'Adaptive thinking', 'What if it changes?', 'What changed, and what must change in your plan?'],
  create: ['A', 'Inventive thinking', 'Invent your own', 'How did you come up with it? How did you test it?'],
  explain: ['B', 'Communication', 'Explain your thinking', 'Can you explain it so that a younger child could follow?'],
  team: ['B', 'Collaboration', 'Work it out together', 'What did your partner know that you did not?'],
  data: ['B', 'Information skills', 'Read the data', 'What does this tell us, and what does it not tell us?'],
  home: ['C', 'Civic literacy', 'Life in this country', 'How does this help people who live here?'],
  world: ['C', 'Global literacy', 'Around the world', 'What is different there, and what is the same?'],
  culture: ['C', 'Cross-cultural literacy', 'Our many cultures', 'What did you learn about this tradition? What would you ask someone who keeps it?'],
};
export const COUNTRIES = { sg: 'Singapore', bn: 'Brunei', kh: 'Cambodia', id: 'Indonesia', la: 'Laos', my: 'Malaysia', mm: 'Myanmar', ph: 'Philippines', th: 'Thailand', tl: 'Timor-Leste', vn: 'Vietnam' };

// Each competency splits into three parts, which gives the nine that the lesson workflow (workflow.html) checks a question against.
// MOE's page names the three competencies and does not define the parts, so the look-fors are this site's working definitions.
// part → [group, name, what to look for in a maths question]
export const PARTS = {
  critical: ['A', 'Critical thinking', 'The pupil must judge a claim, an answer or a method, and give a reason.'],
  adaptive: ['A', 'Adaptive thinking', 'Something in the situation changes, and the pupil must change the plan, not only the numbers.'],
  inventive: ['A', 'Inventive thinking', 'The pupil must make something new, such as a question, a method or a design, and test that it works.'],
  communication: ['B', 'Communication', 'The pupil must explain or show the thinking so that another person can follow it.'],
  collaboration: ['B', 'Collaboration', 'The task cannot be finished alone. Each partner holds something that the other needs.'],
  information: ['B', 'Information skills', 'The pupil must find, read or weigh information, and decide what can be used or trusted.'],
  civic: ['C', 'Civic literacy', 'The pupil uses the maths to understand or decide something about life in their own community or country.'],
  global: ['C', 'Global literacy', 'The pupil must compare with another country or a world issue, and say what is the same and what differs.'],
  crosscultural: ['C', 'Cross-cultural literacy', 'The pupil must learn something true about a culture\'s practice, and use it to answer.'],
};
// The label that a country site puts on a question → the part it builds.
export const PART_OF = { error: 'critical', check: 'critical', compare: 'critical', sure: 'critical', adapt: 'adaptive', create: 'inventive', explain: 'communication', team: 'collaboration', data: 'information', home: 'civic', world: 'global', culture: 'crosscultural' };
