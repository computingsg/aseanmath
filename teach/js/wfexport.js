// Takes the final pack of the lesson builder out of the page for the teacher's last changes: as rich text that
// Google Docs and Word keep (headings, lists, tables), and as a Word file. Nothing is sent anywhere: the copy goes
// to the clipboard and the file is made in the browser.

/** The pack as plain HTML with no classes: h1 for each plan, h2 and h3 under it, real tables and lists. */
export function packHTML(pack) {
  const doc = pack.cloneNode(true), el = (tag, text) => { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; };
  doc.querySelectorAll('.no-print, [hidden], button, input, textarea, select').forEach(e => e.remove());
  // the nine E21CC become a list: "Critical thinking: ✓ Q1"
  doc.querySelectorAll('.cover9').forEach(c => { const ul = el('ul'); for (const d of c.children) ul.append(el('li', [...d.children].map(x => x.textContent.trim()).join(': '))); c.replaceWith(ul); });
  // lists that carry their own numbers (LO1, Q1) become paragraphs, so that a word processor does not number them twice
  doc.querySelectorAll('ol.outs, ol.basket').forEach(o => o.replaceWith(...[...o.children].flatMap(li => { const inner = li.children.length === 1 && li.firstElementChild.tagName === 'DIV' ? li.firstElementChild : li; const first = el('p'); const rest = [];
    for (const n of [...inner.childNodes]) (rest.length || (n.nodeType === 1 && /^(P|OL|UL|TABLE|DIV)$/.test(n.tagName)) ? rest : first.childNodes.length || n.nodeType !== 3 || n.textContent.trim() ? { push: x => first.append(x) } : { push: () => {} }).push(n);
    return [first, ...rest]; })));
  // cards that are cut apart become one row of a table, with a cell for each card
  doc.querySelectorAll('.cut-row').forEach(r => { const t = el('table'), tr = el('tr'); for (const c of [...r.children]) { const td = el('td'); td.append(...c.childNodes); tr.append(td); } t.append(tr); r.replaceWith(t); });
  doc.querySelectorAll('.block').forEach(x => x.before(el('br')));
  doc.querySelectorAll('.tag').forEach(t => t.replaceWith(t.textContent.trim() ? ` [${t.textContent.trim()}]` : ''));
  doc.querySelectorAll('span.id').forEach(s => { const b = el('b', s.textContent.trim()); s.replaceWith(b, ' '); });
  doc.querySelectorAll('.sign p').forEach(p => { const s = p.querySelector('span'); if (s) s.replaceWith(` ____________________ (${s.textContent.trim().toLowerCase()})`); });
  doc.querySelectorAll('.scroll, .tags').forEach(d => d.replaceWith(...d.childNodes));
  doc.querySelectorAll('a[href]').forEach(a => a.setAttribute('href', a.href));
  doc.querySelectorAll('table').forEach(t => { t.setAttribute('border', '1'); t.setAttribute('cellpadding', '6'); t.setAttribute('cellspacing', '0'); t.setAttribute('style', 'border-collapse:collapse;width:100%'); });
  doc.querySelectorAll('th, td').forEach(c => c.setAttribute('style', `vertical-align:top;text-align:left${c.tagName === 'TH' ? ';background:#e8f1f3' : ''}`));
  const breaks = new Set(doc.querySelectorAll('h2.page-break'));
  for (const [from, to] of [['h2', 'h1'], ['h3', 'h2'], ['h4', 'h3']]) doc.querySelectorAll(from).forEach(x => { const y = el(to); y.append(...x.childNodes); if (breaks.has(x)) y.setAttribute('style', 'page-break-before:always'); x.replaceWith(y); });
  doc.querySelectorAll('*').forEach(e => { for (const a of [...e.attributes]) if (!['href', 'style', 'border', 'cellpadding', 'cellspacing', 'colspan', 'rowspan', 'type', 'start'].includes(a.name)) e.removeAttribute(a.name); });
  doc.querySelectorAll('span').forEach(s => s.replaceWith(...s.childNodes));
  return doc.innerHTML;
}

/** Puts the pack on the clipboard as rich text, with the plain text beside it for boxes that take only text. */
export async function copyRich(html, text) {
  if (navigator.clipboard?.write && window.ClipboardItem) {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
    return;
  }
  // older browsers: select a copy of it that sits off the screen
  const box = document.createElement('div'); box.setAttribute('style', 'position:fixed;left:-9999px;top:0;width:800px;background:#fff;color:#000'); box.innerHTML = html; document.body.append(box);
  const range = document.createRange(), sel = getSelection(); range.selectNodeContents(box); sel.removeAllRanges(); sel.addRange(range);
  const ok = document.execCommand('copy'); sel.removeAllRanges(); box.remove();
  if (!ok) throw new Error('copy refused');
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** A file that Word, Google Docs (File, Open, Upload), Pages and LibreOffice all open and can edit. */
export function wordFile(html, title) {
  return new Blob(['\ufeff', `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>@page{size:A4;margin:2cm}body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.35}h1{font-size:20pt;margin:18pt 0 6pt}h2{font-size:14pt;margin:14pt 0 4pt}h3{font-size:12pt;margin:10pt 0 3pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #888;padding:4pt 6pt;vertical-align:top;text-align:left}th{background:#e8f1f3}</style></head><body>${html}</body></html>`], { type: 'application/msword' });
}
export const fileName = title => `${(title || 'lesson plan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'lesson-plan'}.doc`;
