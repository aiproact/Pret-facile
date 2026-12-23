let cle = '';
try { cle = sessionStorage.getItem('pf_cle') || ''; } catch {}
const message = t => { $('#message').textContent = t; };

async function agir(action, data) {
  message('');
  try { await api(action, { ...data, cle }); await charger(); }
  catch (e) { message(e.message); }
}
function champ(nom, type, valeur) { return el('label', {}, nom, el('input', { type, value: valeur ?? '', required: true, step: type === 'number' ? '0.01' : '' })); }

function carteDemande(d, auj) {
  const m = champ('Montant remis (DH)', 'number', d.montant), v = champ('Date de remise', 'date', auj), e = champ('Échéance', 'date', d.date_retour);
  const form = el('form', {}, m, v, e,
    el('button', { className: 'bouton', textContent: 'Argent remis : activer le prêt' }),
    el('button', { type: 'button', className: 'bouton secondaire', textContent: 'Refuser', onclick: () => confirm(`Refuser la demande de ${d.nom} ?`) && agir('refuser', { id: d.id }) }));
  form.onsubmit = ev => { ev.preventDefault(); agir('accepter', { id: d.id, montant: $('input', m).value, date_versement: $('input', v).value, echeance: $('input', e).value }); };
  return el('article', { className: 'carte' },
    el('h3', { textContent: `${d.nom} : ${dh(d.montant)}` }),
    el('p', { textContent: `${d.id} · +${d.telephone} · souhaité du ${dateFr(d.date_pret)} au ${dateFr(d.date_retour)}` }),
    d.mot ? el('p', { textContent: `« ${d.mot} »` }) : null, form);
}

function cartePret(p) {
  const corps = [
    el('h3', { textContent: `${p.nom} : reste ${dh(p.reste)} sur ${dh(p.montant)}` }),
    el('p', { className: p.statut === 'EN_COURS' && p.jours < 0 ? 'retard' : '', textContent: `${p.id} · échéance ${dateFr(p.echeance)} · ${p.statut === 'REMBOURSE' ? 'Remboursé' : delaiTexte(p.jours)}` })];
  p.versements.forEach(r => corps.push(el('p', { className: r.annule ? 'annule' : '' }, `${dateFr(r.date)} : ${dh(r.montant)} `,
    r.annule ? `(annulé : ${r.annule})` : el('button', { className: 'lien', textContent: 'Annuler', onclick: () => { const motif = prompt('Motif de l\'annulation :'); if (motif) agir('annuler', { id: r.id, motif }); } }))));
  if (p.statut === 'EN_COURS') {
    const m = champ('Remboursement reçu (DH)', 'number');
    const form = el('form', {}, m, el('button', { className: 'bouton', textContent: 'Enregistrer' }));
    form.onsubmit = ev => { ev.preventDefault(); agir('rembourser', { id: p.id, montant: $('input', m).value }); };
    const n = champ('Nouvelle échéance', 'date'), motif = champ('Motif', 'text');
    const report = el('form', {}, n, motif, el('button', { className: 'bouton secondaire', textContent: 'Reporter' }));
    report.onsubmit = ev => { ev.preventDefault(); agir('reporter', { id: p.id, echeance: $('input', n).value, motif: $('input', motif).value }); };
    corps.push(form, el('details', {}, el('summary', { textContent: 'Reporter l\'échéance' }), report),
      el('a', { className: 'bouton whatsapp', target: '_blank', rel: 'noopener', textContent: 'Relancer sur WhatsApp',
        href: wa(p.telephone, `Bonjour ${p.nom}, petit rappel : il reste ${dh(p.reste)} à rembourser, échéance le ${dateFr(p.echeance)}. Merci, et contactez-moi en cas de difficulté.`) }));
  }
  return el('article', { className: 'carte' }, ...corps);
}

function exporter(prets) {
  // Export sans nom ni téléphone. Point-virgule pour Excel en français.
  const csv = '\ufeff' + [['pret', 'montant', 'rembourse', 'reste', 'versement', 'echeance', 'statut'],
    ...prets.map(p => [p.id, p.montant, p.paye, p.reste, p.date_versement, p.echeance, p.statut])].map(l => l.join(';')).join('\n');
  el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'prets.csv' }).click();
}

async function charger() {
  const t = await api('tableau', { cle });
  $('#connexion').hidden = true; $('#espace').hidden = false;
  const cours = t.prets.filter(p => p.statut === 'EN_COURS').sort((a, b) => a.jours - b.jours);
  const somme = (l, k) => l.reduce((s, p) => s + p[k], 0);
  $('#chiffres').replaceChildren(...[
    ['Demandes', t.demandes.length], ['En cours', cours.length],
    ['Échéance sous 3 jours', cours.filter(p => p.jours >= 0 && p.jours <= 3).length],
    ['En retard', cours.filter(p => p.jours < 0).length], ['Remboursés', t.prets.length - cours.length],
    ['Total prêté', dh(somme(t.prets, 'montant'))], ['Reste à recevoir', dh(somme(cours, 'reste'))]
  ].map(([n, v]) => el('div', {}, el('strong', { textContent: v }), el('span', { textContent: n }))));
  $('#demandes').replaceChildren(...(t.demandes.length ? t.demandes.map(d => carteDemande(d, t.aujourdhui)) : [el('p', { textContent: 'Aucune demande en attente.' })]));
  const liste = [...cours, ...t.prets.filter(p => p.statut === 'REMBOURSE')];
  const afficher = () => {
    const q = $('#recherche').value.toLowerCase();
    const vus = liste.filter(p => `${p.nom} ${p.id} ${p.telephone}`.toLowerCase().includes(q));
    $('#prets').replaceChildren(...(vus.length ? vus.map(cartePret) : [el('p', { textContent: 'Aucun prêt.' })]));
  };
  $('#recherche').oninput = afficher; afficher();
  $('#exporter').onclick = () => exporter(t.prets);
}

$('#connexion').addEventListener('submit', async ev => {
  ev.preventDefault();
  cle = ev.target.cle.value.trim(); message('Connexion…');
  try { await charger(); message(''); try { sessionStorage.setItem('pf_cle', cle); } catch {} }
  catch (e) { message(e.message); }
});
$('#quitter').onclick = () => { try { sessionStorage.removeItem('pf_cle'); } catch {} location.reload(); };
if (cle) charger().catch(e => message(e.message));
