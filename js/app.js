let R = { min: 100, max: 5000, delai: 10, aujourdhui: new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Casablanca' }) };
const f = $('#demande');

function appliquerRegles() {
  f.montant.min = R.min; f.montant.max = R.max;
  f.date_pret.min = R.aujourdhui;
  if (!f.date_pret.value) f.date_pret.value = R.aujourdhui;
  $('#regles').textContent = `De ${dh(R.min)} à ${dh(R.max)}, à rendre en ${R.delai} jours maximum.`;
  calculer();
}
function calculer() {
  const d = f.date_pret.value, m = Number(f.montant.value);
  if (d) { f.date_retour.min = plusJours(d, 1); f.date_retour.max = plusJours(d, R.delai); }
  const r = f.date_retour.value, jours = d && r ? (Date.parse(r) - Date.parse(d)) / 864e5 : 0;
  const ok = m >= R.min && m <= R.max && jours >= 1 && jours <= R.delai;
  $('#calcul').textContent = ok
    ? `Vous recevez ${dh(m)} et vous rendez ${dh(m)}, au plus tard le ${dateFr(r)} (${jours} jour${jours > 1 ? 's' : ''}).`
    : 'Indiquez un montant et une date de remboursement pour voir le récapitulatif.';
}
f.addEventListener('input', calculer);

f.addEventListener('submit', async ev => {
  ev.preventDefault();
  const b = $('button', f), erreur = $('#erreur');
  const q = Object.fromEntries(new FormData(f));
  q.consentement = f.consentement.checked;
  erreur.textContent = ''; b.disabled = true; b.textContent = 'Envoi en cours…';
  try {
    const x = await api('demander', q);
    const msg = `Bonjour, je souhaite un prêt sans intérêt.\nDemande : ${x.id}\nNom : ${q.nom}\nTéléphone : ${q.telephone}\nMontant : ${dh(Number(q.montant))}\nDate du prêt souhaitée : ${dateFr(q.date_pret)}\nRemboursement proposé : ${dateFr(q.date_retour)}`;
    $('#resultat').replaceChildren(
      el('h2', { textContent: 'Demande enregistrée' }),
      el('p', { textContent: 'Elle est en attente : aucun prêt n\'est promis à ce stade.' }),
      el('p', {}, 'Votre code de suivi : ', el('strong', { className: 'code', textContent: x.code })),
      el('p', { textContent: 'Notez-le ou faites une capture d\'écran. Il ne sera plus affiché.' }),
      el('a', { className: 'bouton whatsapp', href: wa(x.whatsapp, msg), target: '_blank', rel: 'noopener', textContent: 'Envoyer ma demande sur WhatsApp' }));
    f.hidden = true; $('#resultat').hidden = false;
    $('#resultat').scrollIntoView({ block: 'center' });
  } catch (e) { erreur.textContent = e.message; }
  finally { b.disabled = false; b.textContent = 'Envoyer ma demande'; }
});

$('#suivi').addEventListener('submit', async ev => {
  ev.preventDefault();
  const zone = $('#dossier');
  zone.textContent = 'Recherche…';
  try {
    const x = await api('suivre', Object.fromEntries(new FormData(ev.target)));
    const p = x.pret;
    const lignes = [el('h3', { textContent: `Dossier ${x.id}` })];
    if (p && p.statut === 'REMBOURSE') lignes.push(el('p', { className: 'compteur', textContent: 'Prêt remboursé. Merci !' }));
    else if (p) lignes.push(
      el('p', { className: 'compteur' + (p.jours < 0 ? ' retard' : ''), textContent: delaiTexte(p.jours) }),
      el('p', { textContent: `Reste à rendre : ${dh(p.reste)} sur ${dh(p.montant)}. Échéance : ${dateFr(p.echeance)}.` }),
      el('a', { className: 'bouton whatsapp', target: '_blank', rel: 'noopener', textContent: 'Demander une modification',
        href: wa(x.whatsapp, `Bonjour, je souhaite demander une modification pour mon dossier ${x.id}.`) }));
    else lignes.push(el('p', { textContent: x.statut === 'REFUSEE' ? 'Cette demande n\'a pas été acceptée.' : `Demande de ${dh(x.montant)} en attente de réponse.` }));
    zone.replaceChildren(...lignes);
  } catch (e) { zone.textContent = e.message; }
});

appliquerRegles();
if (window.PF_CONFIG.API_URL) api('regles').then(r => { R = r; appliquerRegles(); }).catch(() => {});

let invite;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; $('#installer').hidden = false; });
$('#installer').addEventListener('click', () => { invite.prompt(); $('#installer').hidden = true; });
