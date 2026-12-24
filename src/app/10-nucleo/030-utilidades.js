/* ================= UTILIDADES ================= */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const modDoValor = s => Math.floor((s - 10) / 2);
const comSinal = n => (n >= 0 ? '+' : '') + n;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const opcoesHTML = (obj, sel, lab = v => v.n) =>
  Object.entries(obj)
    .map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(lab(v))}</option>`)
    .join('');
const clone = o => JSON.parse(JSON.stringify(o));
