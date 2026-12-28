// What a teacher has done is kept in this browser only (localStorage). Nothing is sent anywhere.
const KEY = 'aseanmath-teach:v1';
let data;
try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { data = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode: kept until the page closes */ } };

export const get = (k, fallback) => (k in data ? data[k] : fallback);
export const set = (k, v) => { data[k] = v; save(); document.dispatchEvent(new CustomEvent('teach:saved', { detail: k })); };
export const done = id => !!get('done', {})[id];
export const markDone = id => { if (!done(id)) set('done', { ...get('done', {}), [id]: 1 }); };
/** The pages a teacher has put on their plan: [{ c: country code, id, title, lv }] */
export const plan = () => get('plan', []);
export const inPlan = (c, id) => plan().some(p => p.c === c && p.id === id);
export const togglePlan = p => set('plan', inPlan(p.c, p.id) ? plan().filter(x => !(x.c === p.c && x.id === p.id)) : [...plan(), p]);
export const clearAll = () => { data = {}; save(); };
