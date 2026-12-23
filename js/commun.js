const $ = (s, r = document) => r.querySelector(s);
async function api(action, data = {}) {
  const url = window.PF_CONFIG.API_URL;
  if (!url) throw new Error("L'application n'est pas encore reliée à Google Sheets (voir js/config.js).");
  let j;
  try {
    // text/plain évite la requête préalable CORS, non gérée par Apps Script.
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...data, action }) });
    j = await r.json();
  } catch { throw new Error('Connexion impossible. Vérifiez votre réseau puis réessayez.'); }
  if (!j.ok) throw new Error(j.erreur);
  return j.data;
}
// Construit un élément sans innerHTML : les saisies des utilisateurs restent du texte.
function el(tag, props = {}, ...enfants) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...enfants.filter(x => x !== null && x !== undefined));
  return e;
}
const dh = n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n) + ' DH';
const dateFr = s => new Date(s + 'T00:00:00Z').toLocaleDateString('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const plusJours = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const wa = (num, msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
const delaiTexte = j => j > 0 ? `${j} jour${j > 1 ? 's' : ''} restant${j > 1 ? 's' : ''}` : j === 0 ? "Échéance aujourd'hui" : `En retard de ${-j} jour${j < -1 ? 's' : ''}`;
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
