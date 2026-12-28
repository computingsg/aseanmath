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
