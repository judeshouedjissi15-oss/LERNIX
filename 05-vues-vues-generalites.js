/* ÉTAPE 5 — Vues du noyau LERNIX : Vues — généralités. */
/* ÉTAPE 5 — Noyau : vues et interface (tableaux de bord, inscriptions, élèves, professeurs, parents, paramètres). */

/* ================= Fiche élève ================= */
function fiche(id, pp) {
  curF = id;
  const s = byId(id),
    L = lvl(s.classe),
    p = pp || S.per,
    g = mg(s, p),
    r = rk(s, p),
    A = open(alerts()).filter((a) => a.s.id === id),
    na = S.abs.filter(
      (a) => a.sid === id && (new Date(today()) - new Date(a.date)) / 864e5 <= 30,
    ).length;
  $('#dlg').innerHTML =
    `<h3>${esc(s.nom + ' ' + s.prenom)}</h3><div class="mu">${esc(s.mat)} · ${esc(s.classe)} · ${esc(s.parent)} ${esc(s.tel)}</div>${
      examCls().has(s.classe)
        ? `<p style="margin:4px 0 0"><span class="b b1">Classe d’examen — suivi renforcé${(() => {
            const c = (S.classes || []).find((x) => x.name === s.classe);
            return c && c.ex ? ' : ' + esc(c.ex) : '';
          })()}</span></p>`
        : ''
    }
${s.tfIn ? `<p style="margin:4px 0 0"><span class="b b2">Élève accueilli par transfert depuis ${esc(s.tfIn.ecole)} — ${fd(s.tfIn.dt)}</span></p>` : ''}
${A.map((a) => `<div class="b b${a.sev}" style="display:block;margin:6px 0">${a.cat} : ${esc(a.msg)}</div>`).join('')}
<h4>Bulletin <select style="width:auto" onchange="fiche('${id}',this.value)">${PER.map((x) => `<option ${x === p ? 'selected' : ''}>${x}</option>`).join('')}</select>${g != null ? ' : moyenne ' + D(g) + '/' + cnBareme() + ', ' + apr(g) + (r ? ', rang ' + r[0] + ' sur ' + r[1] : '') : ''}</h4>
${
  sbFor(s.classe).length
    ? `<div class="w"><table><tr><th>Matière<th>Coef${cnSL()
        .map((t) => `<th>${esc(t.lbl)}`)
        .join('')}<th>Moy.</tr>${sbFor(s.classe)
        .map(([m, k]) => {
          const v = mm(s, m, p);
          return `<tr><td>${m}<td>${k}${SL.map((t) => `<td>${nt(s, m, p, t) ?? '–'}`).join('')}<td class="${v != null && v < cnSeuil() ? 'd' : ''}"><b>${v == null ? '–' : D(v)}</b></tr>`;
        })
        .join(
          '',
        )}</table></div><p class="mu">Moyennes par période : ${PER.map((x) => x + ' ' + (mg(s, x) == null ? '–' : D(mg(s, x)))).join(' · ')}</p>`
    : '<p class="mu">Pas de notes chiffrées en maternelle.</p>'
}
<h4>Contributions</h4><p>Total dû ${F(fee(s))} · payé ${F(paid(s))} · solde <b class="${bal(s) > 0 ? 'd' : 'ok'}">${F(Math.max(0, bal(s)))}</b></p>
${S.pay
  .filter((x) => x.sid === id)
  .map((x) => `<div>${fd(x.date)} · ${x.motif} · ${F(x.montant)} · ${x.mode}</div>`)
  .join('')}
<h4>Assiduité et discipline</h4><p class="mu">${na} absence(s) ou retard(s) sur 30 jours · ${S.abs.filter((a) => a.sid === id && a.type === 'Absence' && !a.puni).length} sanction(s) en attente</p>${
      [...S.abs.filter((a) => a.sid === id)]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(
          (a) =>
            `<div>${fd(a.date)} · ${a.type}${a.cours ? ' · ' + esc(a.cours) : ''}${a.motif ? ' · ' + esc(a.motif) : ''} ${a.type === 'Absence' ? `<label style="display:inline;margin:0;color:var(--tx)"><input type="checkbox" style="width:auto" ${a.puni ? 'checked' : ''} onchange="puni('${a.id}',this.checked)"> Puni</label>` : ''}</div>`,
        )
        .join('') || '<p class="mu">Aucune absence enregistrée.</p>'
    }<p><button onclick="X();location.hash='#vie'">Déclarer une absence</button></p>
<div class="act no"><a class="bt" target="_blank" rel="noopener" href="https://wa.me/${wa(s.tel)}">Contacter le parent</a><button onclick="payF('${id}')">Versement</button><button onclick="factDoc('${id}')">État des frais</button><button onclick="chgCls('${id}')">Changer de classe</button><button onclick="tfF('${id}')">Transférer</button><button onclick="bullDoc('${id}','${p}')">Bulletin</button><button class="p" onclick="X()">Fermer</button></div>`;
  $('#dlg').showModal();
}
function subAdd(l) {
  const n = $('#sn' + l).value.trim();
  if (!n) return;
  const A = ((S.confYears[S.year] = S.confYears[S.year] || {}).mats =
    S.confYears[S.year].mats || {});
  const cur = A[l] || (SUB[l] || []).map((x) => x.slice());
  if (!cur.some((x) => x[0] === n)) {
    cur.push([n, +$('#sk' + l).value || 1]);
    confSet('mats.' + l, cur, 'Ajout de la matière « ' + n + ' » au cycle ' + l);
    go();
  }
}
function subDel(l, i) {
  const A = ((S.confYears[S.year] = S.confYears[S.year] || {}).mats =
    S.confYears[S.year].mats || {});
  const cur = A[l] || (SUB[l] || []).map((x) => x.slice());
  if (i >= cur.length) return;
  const nm = cur[i][0];
  cur.splice(i, 1);
  confSet('mats.' + l, cur, 'Retrait de la matière « ' + nm + ' » du cycle ' + l);
  go();
}
/* ================= Documents officiels : bulletin et état des frais ================= */
function bullDoc(id, pp) {
  const s = byId(id),
    p = pp || S.per,
    g = mg(s, p),
    r = rk(s, p);
  const cls = S.students.filter((x) => x.classe === s.classe),
    cgs = cls.map((x) => mg(x, p)).filter((x) => x != null),
    cm = cgs.length ? cgs.reduce((a, b) => a + b, 0) / cgs.length : null;
  $('#dlg').innerHTML =
    `${docShell('BULLETIN DE NOTES — ' + p, 'BU-' + p + '-' + esc(s.mat).replace(/[^\w]+/g, ''))}<div class="docmeta"><span>Élève : <b>${esc(s.nom + ' ' + s.prenom)}</b> (${esc(s.mat)})</span><span>Classe : <b>${esc(s.classe)}</b></span><span>Effectif : <b>${cls.length}</b> élèves</span></div>
${
  sbFor(s.classe).length
    ? `<table><tr><th>Matière<th>Coef${cnSL()
        .map((t) => `<th>${esc(t.lbl)}`)
        .join('')}<th>Moyenne<th>Coef × Moy.</tr>${sbFor(s.classe)
        .map(([m, k]) => {
          const v = mm(s, m, p);
          return `<tr><td>${m}<td>${k}${SL.map((t) => `<td>${nt(s, m, p, t) ?? '–'}`).join('')}<td><b>${v == null ? '–' : D(v)}</b><td>${v == null ? '–' : D(v * k)}</tr>`;
        })
        .join('')}</table>
<div class="docmeta" style="margin-top:10px"><span>Moyenne générale : <b style="font-size:15px">${g == null ? '—' : D(g) + '/' + cnBareme()}</b>${g != null ? ' (' + apr(g) + ')' : ''}</span>${cm != null ? `<span>Moyenne de la classe : <b>${D(cm)}/${cnBareme()}</b></span>` : ''}${r ? `<span>Rang : <b>${r[0]}<sup>e</sup> sur ${r[1]}</b></span>` : ''}</div>
<p style="font-size:13px;color:#3d4c43">Moyennes par période : ${PER.map((x) => x + ' ' + (mg(s, x) == null ? '–' : D(mg(s, x)))).join(' · ')}.</p>`
    : `<p style="font-size:13.5px;color:#3d4c43">Évaluation qualitative : aucune note chiffrée n’est requise à ce niveau. Le suivi se fait par les appréciations de la maîtresse et l’assiduité de l’enfant.</p>`
}
${CN.bull && CN.bull.abs !== false ? `<h4>Assiduité et discipline</h4><p style="font-size:13px;color:#3d4c43">${S.abs.filter((a) => a.sid === id).length} absence(s) ou retard(s) enregistré(s) dans l’année · ${S.abs.filter((a) => a.sid === id && a.type === 'Absence' && !a.puni).length} sanction(s) en attente de justification.</p>` : ''}
${(() => {
  const B = CN.bull || {};
  const dec =
    B.dec !== false && g != null
      ? `<div class="docmeta" style="margin-top:8px"><span>Décision proposée : <b>${g >= cnPass() ? 'Admis(e) en classe supérieure' : g >= cnRedo() ? 'À discuter au conseil de classe' : 'Redoublement conseillé'}</b></span>${B.men !== false ? `<span>Mention : <b>${apr(g)}</b></span>` : ''}</div>`
      : '';
  return dec;
})()}${docFoot((CN.bull && CN.bull.sign1) || 'Le professeur principal', (CN.bull && CN.bull.sign2) || 'Le chef d’établissement — visa du parent')}<div class="act no"><button onclick="X()">Fermer</button><button onclick="fiche('${id}','${p}')">Retour à la fiche</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
function factDoc(id) {
  const s = byId(id),
    f = S.fees[lvl(s.classe)];
  const rows = CORE.map((m) => {
      const dd = m === 'Scolarité' ? f.scol : m === 'Inscription' ? f.insc : f.ape,
        pd2 = S.pay.filter((p) => p.sid === id && p.motif === m).reduce((a, p) => a + p.montant, 0);
      return { m, dd, pd2 };
    }),
    exc = rows.reduce((a, r) => a + Math.max(0, r.pd2 - r.dd), 0);
  $('#dlg').innerHTML =
    `${docShell('ÉTAT DES FRAIS SCOLAIRES', 'FA-' + esc(s.mat).replace(/[^\w]+/g, ''))}<div class="docmeta"><span>Élève : <b>${esc(s.nom + ' ' + s.prenom)}</b> (${esc(s.mat)})</span><span>Classe : <b>${esc(s.classe)}</b></span><span>Année scolaire ${esc(S.year)}</span></div><table><tr><th>Rubrique<th>Montant dû<th>Versé<th>Solde</tr>${rows.map((r) => `<tr><td>${r.m}<td>${F(r.dd)}<td>${F(r.pd2)}<td style="color:${r.dd - r.pd2 > 0 ? '#b3261e' : '#1c7a3d'}">${F(Math.max(0, r.dd - r.pd2))}</tr>`).join('')}<tr><td><b>Total</b><td><b>${F(fee(s))}</b><td><b>${F(paid(s))}</b><td style="color:${bal(s) > 0 ? '#b3261e' : '#1c7a3d'}"><b>${F(Math.max(0, bal(s)))}</b></tr></table>${exc > 0 ? `<p style="font-size:13px;color:#1c7a3d">Excédent de versement imputable sur les échéances à venir : <b>${F(exc)}</b>.</p>` : ''}<p style="font-size:13px;color:#3d4c43">Échéances retenues : ${S.ech.map(fd).join(' · ')}. Le solde est calculé hors cantine, uniforme et autres motifs annexes enregistrés en Contributions.</p>${docFoot('L’intendant', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button onclick="fiche('${id}')">Retour à la fiche</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
/* ================= Personnel et salaires ================= */
const tp = (t) => S.paie[t.id + '|' + pmo] || {},
  brut = (t) => (t.type === 'Vacataire' ? t.base * (tp(t).h || 0) : t.base) + (t.prime || 0),
  rete = (t) => (brut(t) * (S.ret.cnss + S.ret.its)) / 100,
  netp = (t) => Math.max(0, brut(t) - rete(t) - (tp(t).av || 0)),
  FN = ['Maître (primaire)', 'Enseignant (secondaire)', 'Administration', 'Personnel d’appui'];
V.personnel = () => {
  const T = S.staff,
    tot = T.reduce((a, t) => a + netp(t), 0),
    pd = T.filter((t) => tp(t).st === 'Payé').reduce((a, t) => a + netp(t), 0);
  return `<div class="kp"><div><b>${T.length}</b><span>Membres du personnel</span></div><div><b>${F(tot)}</b><span>Masse salariale nette du mois</span></div><div><b class="ok">${F(pd)}</b><span>Salaires marqués payés</span></div><div><b class="d">${F(tot - pd)}</b><span>Reste à payer</span></div></div>
<div class="cd"><h2>Enseignants & comptes professeurs</h2><div class="row"><input id="pfq" placeholder="Rechercher un enseignant par matricule (ex. PRO26-0001)" onkeydown="if(event.key==='Enter')profSearch()"><button class="p" onclick="profSearch()">Rechercher</button></div><p id="pfr" class="d"></p><div class="row"><button class="p" onclick="profF('')">Nouveau professeur</button><span class="mu" style="align-self:center">Chaque professeur reçoit un matricule du système : recherchez-le ci-dessus pour voir son emploi du temps, son téléphone et les cours qu’il anime. Les comptes créés par les professeurs eux-mêmes depuis le portail apparaissent ici immédiatement, avec toutes leurs actions.</span></div><div class="w" style="margin-top:8px"><table><tr><th>Matricule<th>Enseignant<th>Téléphone<th>E-mail<th>Cours<th>Compte<th></tr>${
    T.filter((t) => t.pid)
      .map((t) => {
        const a = t.affs || [],
          h = a.reduce((s, x) => s + (+x.h || 0), 0),
          st = t.login
            ? t.login.off
              ? 'Désactivé'
              : !t.login.ver
                ? 'En attente de vérification'
                : t.login.ph
                  ? 'Actif'
                  : 'Sans mot de passe'
            : 'Sans compte';
        return `<tr><td><b>${esc(t.pid)}</b><td>${esc(t.nom + ' ' + t.prenom)}${t.src === 'prof' ? ' <span class="b b2">auto</span>' : ''}<td>${esc(t.tel || '—')}<td>${esc(t.email || '—')}<td>${a.length ? esc(a.map((x) => x.cl).join(', ')) + ' · ' + h + ' h' : '—'}<td>${st}<td class="r"><button class="p" onclick="profVue('${t.id}')">Profil & emploi du temps</button> <button onclick="profF('${t.id}')">Modifier</button> <button onclick="staffF('${t.id}')">Paie</button> <button style="border-color:var(--rd);color:var(--rd)" onclick="delProf('${t.id}')">Supprimer</button></tr>`;
      })
      .join('') ||
    '<tr><td colspan="7" class="mu">Aucun professeur enregistré. Créez un professeur (il recevra un matricule) ou laissez vos enseignants créer leur compte depuis le portail.</tr>'
  }</table></div></div>
<div class="cd"><div class="row"><label>Mois<input type="month" value="${pmo}" onchange="pmo=this.value||pmo;go()"></label><button onclick="staffF()">Nouveau membre (paie)</button></div><p class="mu">La plateforme calcule et suit les salaires des maîtres et des enseignants, sans effectuer de paiement. Une fois le salaire versé (banque, Mobile Money, caisse), marquez-le comme payé. Pour un vacataire, saisissez les heures du mois dans sa fiche de paie.</p><div class="w"><table><tr><th>Nom<th>Fonction<th>Brut<th>Retenues<th>Avance<th>Net<th>Statut<th></tr>${
    T.map((t) => {
      const r = tp(t);
      return `<tr><td><button class="ln" onclick="slip('${t.id}')">${esc(t.nom + ' ' + t.prenom)}</button><br><small class="mu">${esc(t.poste)}${t.type === 'Vacataire' ? ' · vacataire' : ''}</small><td>${t.fonction}<td>${F(brut(t))}<td>${F(rete(t))}<td>${F(r.av)}<td><b>${F(netp(t))}</b><td class="${r.st === 'Payé' ? 'ok' : 'd'}">${r.st === 'Payé' ? 'Payé le ' + fd(r.date) : 'À payer'}<td class="r"><button onclick="slip('${t.id}')">Fiche de paie</button> <button onclick="staffF('${t.id}')">Modifier</button></tr>`;
    }).join('') || '<tr><td colspan="8" class="mu">Aucun membre du personnel enregistré.</tr>'
  }</table></div></div>`;
};
function setP(id, o) {
  const t = S.staff.find((x) => x.id === id);
  S.paie[id + '|' + pmo] = Object.assign({}, tp(t), o);
  save();
  go();
  slip(id);
}
function slip(id) {
  const t = S.staff.find((x) => x.id === id),
    r = tp(t),
    v = t.type === 'Vacataire';
  $('#dlg').innerHTML =
    `${docShell('FICHE DE PAIE', 'PA-' + pmo + '-' + esc(t.id).slice(-4))}<div class="docmeta"><span>Employé : <b>${esc(t.nom + ' ' + t.prenom)}</b></span><span>Fonction : <b>${esc(t.fonction)}</b>${t.poste ? ' — ' + esc(t.poste) : ''}</span><span>Période : <b>${pmo}</b></span></div><table><tr><th>Rubrique<td>Montant<tr><th>${v ? 'Taux horaire × heures' : 'Salaire de base'}<td>${v ? F(t.base) + ' × ' + (r.h || 0) + ' h' : F(t.base)}<tr><th>Primes<td>${F(t.prime)}<tr><th>Salaire brut<td>${F(brut(t))}<tr><th>Retenues (CNSS ${S.ret.cnss} % · impôt ${S.ret.its} %)<td>− ${F(rete(t))}<tr><th>Avance sur salaire<td>− ${F(r.av)}<tr><th><b>Net à payer</b><td><b style="font-size:15px">${F(netp(t))}</b></table><p style="font-size:13px;color:#3d4c43">${r.st === 'Payé' ? 'Salaire payé le ' + fd(r.payD || r.date) + ' — virement ' + esc(r.payVia || r.mode || '') + ' vers ' + (r.payAcc ? esc(r.payAcc) + (r.payName ? ' (' + esc(r.payName) + ')' : '') : 'compte enregistré') + (r.payRef ? ' · réf. ' + esc(r.payRef) : '') + (r.com != null ? ' — commission plateforme 1,5 % : ' + F(r.com) + ' (débitée à l’école)' : '') + '.' : 'Salaire non encore réglé à la date d’édition de cette fiche.'}</p>${docFoot('Signature et cachet de l’établissement', 'Reçu par l’employé')}<div class="row no">${v ? `<label>Heures du mois<input type="number" min="0" value="${r.h || ''}" onchange="setP('${id}',{h:+this.value})"></label>` : ''}<label>Avance sur salaire<input type="number" min="0" value="${r.av || ''}" onchange="setP('${id}',{av:+this.value})"></label></div><div class="act no"><button onclick="X()">Fermer</button><button onclick="print()">Imprimer</button>${r.st === 'Payé' ? `<button onclick="setP('${id}',{st:'',date:''})">Remettre à payer</button>` : `<button class="p" onclick="payT('${id}')">Payer par virement</button>`}</div>`;
  $('#dlg').showModal();
}
function staffF(id) {
  const t = S.staff.find((x) => x.id === id) || {};
  $('#dlg').innerHTML =
    `<h3>${id ? 'Modifier' : 'Nouveau'} membre du personnel</h3><div class="row"><label>Nom<input id="tn" value="${esc(t.nom)}"></label><label>Prénoms<input id="tpn" value="${esc(t.prenom)}"></label></div><div class="row"><label>Fonction<select id="tf">${FN.map((f) => `<option ${f === t.fonction ? 'selected' : ''}>${f}`).join('')}</select></label><label>Matière ou classe<input id="tpo" value="${esc(t.poste)}"></label></div><div class="row"><label>Contrat<select id="ty"><option ${t.type !== 'Vacataire' ? 'selected' : ''}>Permanent<option ${t.type === 'Vacataire' ? 'selected' : ''}>Vacataire</select></label><label>Salaire mensuel ou taux horaire<input id="tb" type="number" min="0" value="${t.base ?? ''}"></label><label>Primes mensuelles<input id="tpr" type="number" min="0" value="${t.prime ?? ''}"></label></div><label>Téléphone<input id="tt" value="${esc(t.tel)}"></label><h4>Coordonnées de paiement (fournies par l’école)</h4><div class="row"><label>Moyen de réception<select id="tvia"><option value="">— choisir —</option><option ${t.payVia === 'Mobile Money MTN' ? 'selected' : ''}>Mobile Money MTN</option><option ${t.payVia === 'Mobile Money Moov' ? 'selected' : ''}>Mobile Money Moov</option><option ${t.payVia === 'Virement bancaire' ? 'selected' : ''}>Virement bancaire</option></select></label><label>Numéro Mobile Money ou RIB / IBAN<input id="tacc" value="${esc(t.payAcc || '')}" placeholder="Ex. +229 97 00 00 00 ou BJ066…"></label></div><label>Titulaire du compte<input id="tna" value="${esc(t.payName || '')}"></label><p id="te" class="d"></p><div class="act">${id ? `<button onclick="delT('${id}')">Supprimer</button>` : ''}<button onclick="X()">Annuler</button><button class="p" onclick="saveT('${id || ''}')">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function saveT(id) {
  const n = $('#tn').value.trim(),
    p = $('#tpn').value.trim();
  if (!n || !p) {
    $('#te').textContent = 'Renseignez le nom et les prénoms.';
    return;
  }
  const o = {
    nom: n.toUpperCase(),
    prenom: p,
    fonction: $('#tf').value,
    poste: $('#tpo').value.trim(),
    type: $('#ty').value,
    base: +$('#tb').value || 0,
    prime: +$('#tpr').value || 0,
    tel: $('#tt').value.trim(),
    payVia: $('#tvia').value,
    payAcc: $('#tacc').value.trim(),
    payName: $('#tna').value.trim(),
  };
  if (id)
    Object.assign(
      S.staff.find((x) => x.id === id),
      o,
    );
  else S.staff.push({ id: 't' + Date.now(), ...o });
  save();
  X();
  go();
}
function payT(id) {
  const t = S.staff.find((x) => x.id === id),
    r = tp(t),
    net = netp(t);
  if (!t.payVia || !t.payAcc) {
    alertDlg(
      'Coordonnées de paiement manquantes',
      "Renseignez d'abord les coordonnées de réception de " +
        esc(t.nom + ' ' + t.prenom) +
        " dans sa fiche (menu « Personnel » → « Modifier ») : l'école fournit le numéro Mobile Money ou le RIB bancaire du professeur pour le virement.",
    );
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Payer le salaire de ${esc(t.nom + ' ' + t.prenom)} — ${esc(pmo)}</h3><p class="mu">Le net de <b>${F(net)}</b> est viré sur le compte fourni par l’école : <b>${esc(t.payName || '—')}</b> — ${esc(t.payVia)} ${esc(t.payAcc)}. La commission de 1,5 % (${F(Math.round(net * COMT))}) est débitée du solde de l’école. ${FEDOK() ? 'Le virement est exécuté automatiquement par la plateforme (Fedapay).' : 'Le virement est enregistré puis exécuté ; sa référence apparaît sur la fiche de paie et dans le livre de compte de l’école.'}</p><div class="row"><label>Référence du virement<input id="pvf" value="VIR-${esc(pmo)}-${esc(t.id).slice(-4)}"></label><label>Date d’exécution<input id="pvd" type="date" value="${today()}"></label></div><p id="pve" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="payGo('${id}')">Confirmer le virement</button></div>`;
  $('#dlg').showModal();
}
function payGo(id) {
  const t = S.staff.find((x) => x.id === id),
    d = $('#pvd').value,
    rf = $('#pvf').value.trim();
  if (!rf) {
    $('#pve').textContent = 'Indiquez la référence du virement.';
    return;
  }
  S.paie[id + '|' + pmo] = Object.assign({}, tp(t), {
    st: 'Payé',
    date: d || today(),
    payD: d || today(),
    payVia: t.payVia,
    payAcc: t.payAcc,
    payName: t.payName,
    payRef: rf,
    mode: t.payVia,
    com: Math.round(netp(t) * COMT),
  });
  lg(
    'paie',
    'virement du salaire',
    F(netp(t)) +
      ' FCFA à ' +
      t.nom +
      ' ' +
      t.prenom +
      ' — ' +
      t.payVia +
      ' ' +
      t.payAcc +
      (t.payName ? ' (' + t.payName + ')' : '') +
      ' — réf. ' +
      rf +
      ' — commission 1,5 % : ' +
      F(Math.round(netp(t) * COMT)),
  );
  save();
  X();
  go();
  slip(id);
}
function delT(id) {
  S.staff = S.staff.filter((x) => x.id !== id);
  save();
  X();
  go();
}
/* ================= Professeurs : profil, matricule, emploi du temps, comptes ================= */
function nextPid() {
  let mx = 0;
  (S.staff || []).forEach((x) => {
    const m = /^PRO\d{2}-(\d{4})$/.exec(x.pid || '');
    if (m) mx = Math.max(mx, +m[1]);
  });
  return 'PRO' + (S.year || '2026-2027').slice(2, 4) + '-' + String(mx + 1).padStart(4, '0');
}
function profSearch() {
  const q = $('#pfq').value.trim().toUpperCase();
  if (!q) {
    $('#pfr').className = 'd';
    $('#pfr').textContent = 'Saisissez un matricule professeur.';
    return;
  }
  const t =
    S.staff.find((x) => (x.pid || '').toUpperCase() === q) ||
    S.staff.find((x) => (x.pid || '').toUpperCase().startsWith(q));
  if (!t) {
    $('#pfr').className = 'd';
    $('#pfr').textContent =
      'Aucun enseignant avec le matricule « ' +
      q +
      ' ». Les matricules ressemblent à PRO26-0001 (voir la liste ci-dessous).';
    return;
  }
  $('#pfr').className = 'ok';
  $('#pfr').textContent = 'Enseignant trouvé : ' + t.nom + ' ' + t.prenom + ' (' + t.pid + ').';
  profVue(t.id);
}
function profVue(id) {
  const t = S.staff.find((x) => x.id === id);
  if (!t) return;
  const affs = t.affs || [],
    hs = affs.reduce((s, x) => s + (+x.h || 0), 0);
  const hist = LGS()
      .filter((x) => x.ref === t.id)
      .slice(-10)
      .reverse(),
    notes = Object.entries(S.nmeta || {})
      .filter(([k, v]) => v.by === t.id)
      .sort((a, b) => b[1].ts - a[1].ts)
      .slice(0, 8);
  $('#dlg').innerHTML =
    `${PCMTL()}<h3>${esc(t.nom + ' ' + t.prenom)} — ${esc(t.pid)}</h3><div class="mu">${esc(t.fonction)}${t.poste ? ' · ' + esc(t.poste) : ''}${t.src === 'prof' ? ' · compte créé par le professeur via le portail' : ' · profil créé par l’administration'}</div>
<div class="docmeta" style="margin:8px 0"><span>Téléphone : <b>${esc(t.tel || '—')}</b></span><span>E-mail : <b>${esc((t.login && t.login.em) || t.email || '—')}</b></span><span>Compte : <b>${t.login ? (t.login.off ? 'désactivé' : !t.login.ver ? 'en attente de vérification' : 'actif') : 'sans compte'}</b></span></div>
<h4>Cours animés et emploi du temps</h4>${affs.length ? `<div class="w"><table><tr><th>Classe<th>Matière<th>Heures / semaine<th>Effectif</tr>${affs.map((x) => `<tr><td><b>${esc(x.cl)}</b><td>${esc(x.mt || '—')}<td>${x.h} h<td>${S.students.filter((s) => s.classe === x.cl).length}</tr>`).join('')}<tr><td><b>Total hebdomadaire</b><td><td colspan="2"><b>${hs} h / semaine</b></tr></table></div>` : '<p class="mu">Aucune classe déclarée.</p>'}
${[...new Set(affs.map((x) => x.cl))]
  .map((cl) => {
    const E = (S.edt || {})[cl] || [];
    if (!E.length) return '';
    return `<h4>Emploi du temps de ${esc(cl)}</h4><div class="w"><table><tr><th>Jour<th>Créneaux (horaire · matière)</tr>${EDJ.map(
      (j) => {
        const LX = E.filter((x) => x.j === j).sort((a, b) => a.hd.localeCompare(b.hd));
        return `<tr><td><b>${j}</b><td>${LX.length ? LX.map((x) => esc(x.hd + '–' + x.hf + ' · ' + x.mt)).join('<br>') : '–'}</tr>`;
      },
    ).join('')}</table></div>`;
  })
  .join('')}
${
  notes.length
    ? `<h4>Dernières notes saisies par le professeur</h4>${notes
        .map(([k, v]) => {
          const p = k.split('|'),
            s = byId(p[0]);
          return `<div class="mu">${fd(v.dt)} · ${esc(s ? s.nom + ' ' + s.prenom : 'élève retiré')} (${esc(p[1])} · ${esc(p[2])} · ${esc(p[3])})</div>`;
        })
        .join('')}`
    : ''
}
${hist.length ? `<h4>Historique d’activité (journal de la plateforme)</h4>${hist.map((e) => `<div class="mu">${fd(e.dt)} ${hh(e.ts)} — <b>${esc(e.act)}</b> : ${esc(e.txt)}</div>`).join('')}` : ''}
<div class="act"><button onclick="X()">Fermer</button><button onclick="profF('${id}')">Modifier</button><button onclick="staffF('${id}')">Paie</button>${t.login ? (t.login.off ? `<button onclick="profOff('${id}')">Réactiver le compte</button>` : `<button onclick="profOff('${id}')">Désactiver le compte</button><button onclick="profPwd('${id}')">Réinitialiser le mot de passe</button>`) : `<button class="p" onclick="profF('${id}')">Créer le compte (mot de passe)</button>`}</div>`;
  $('#dlg').showModal();
}
function profF(id) {
  const t = S.staff.find((x) => x.id === id) || {};
  $('#dlg').innerHTML =
    `${PCMTL()}<h3>${id ? 'Profil professeur' : 'Nouveau professeur'}</h3>${id ? '' : '<p class="mu">Enrôlement : le professeur se présente avec ses dossiers (CV, diplômes, pièce d’identité) ; vous l’enregistrez ici et son <b>numéro de professeur</b> est créé immédiatement. Le mot de passe initial est à communiquer au professeur ; à sa première connexion, le système lui demandera ce numéro pour vérifier son identité. Il pourra tout modifier dans son espace « Mon profil ».</p>'}
<div class="row"><label>Matricule professeur<input id="qf" value="${esc(t.pid || '')}" placeholder="${nextPid()}"></label><label>Fonction<select id="qff">${FN.map((f) => `<option ${f === (t.fonction || 'Enseignant (secondaire)') ? 'selected' : ''}>${f}</option>`).join('')}</select></label></div>
<div class="row"><label>Nom<input id="qfn" value="${esc(t.nom || '')}"></label><label>Prénoms<input id="qfp" value="${esc(t.prenom || '')}"></label></div>
<div class="row"><label>Téléphone<input id="qft" value="${esc(t.tel || '')}"></label><label>E-mail<input id="qfe" type="email" value="${esc((t.login && t.login.em) || t.email || '')}"></label><label>Identifiant de connexion<input id="qfu" value="${esc((t.login && t.login.ui) || '')}" placeholder="Ex. ksagbo"></label></div>
<h3>Mes cours : créneaux (jour, de … à …)</h3><p class="mu">Les créneaux doivent être conformes à l’emploi du temps créé par l’administration (page « Emplois du temps ») : toute demande hors emploi du temps, déjà occupée ou incohérente est refusée.</p><div id="paffs">${t.affs && t.affs.length ? t.affs.map((x) => pAffRow(x.cl, x.mt, x.j, x.hd, x.hf)).join('') : pAffRow('')}</div><p><button onclick="pAffAdd()">+ Ajouter un cours</button></p>
<label>${id && t.login ? 'Nouveau mot de passe (laisser vide pour conserver)' : 'Mot de passe initial (à communiquer au professeur)'}${PW('qfw')}</label>
<p id="qfe2" class="d"></p><div class="act">${id ? `<button onclick="delProf('${id}')">Supprimer</button>` : ''}<button onclick="X()">Annuler</button><button class="p" onclick="saveProf('${id || ''}')">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function saveProf(id) {
  const t = S.staff.find((x) => x.id === id) || {},
    n = $('#qfn').value.trim(),
    p = $('#qfp').value.trim(),
    tel = $('#qft').value.trim(),
    em = $('#qfe').value.trim().toLowerCase(),
    pid0 = $('#qf').value.trim().toUpperCase(),
    ui = $('#qfu') ? $('#qfu').value.trim().toLowerCase() : '',
    fon = $('#qff').value,
    w = $('#qfw').value,
    err = (m) => ($('#qfe2').textContent = m);
  if (!n || !p) {
    err('Renseignez le nom et les prénoms.');
    return;
  }
  const pidF = pid0 || nextPid();
  if ((S.staff || []).some((x) => x.id !== id && (x.pid || '').toUpperCase() === pidF)) {
    err('Ce matricule existe déjà.');
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
    err('E-mail invalide.');
    return;
  }
  if ((S.staff || []).some((x) => x.id !== id && x.login && x.login.em === em)) {
    err('Cet e-mail est déjà utilisé par un autre professeur.');
    return;
  }
  if (ui && (S.staff || []).some((x) => x.id !== id && x.login && x.login.ui === ui)) {
    err('Cet identifiant de connexion est déjà utilisé par un autre professeur.');
    return;
  }
  const affs = affsRead();
  if (!affs.length) {
    err('Ajoutez au moins un cours : classe, matière, jour et horaire.');
    return;
  }
  const mv = affsVerify(affs, S.edt, S.staff, id || '');
  if (mv) {
    err(mv);
    return;
  }
  const affs2 = affsW(affs);
  if ((!id && !w) || (w && w.length < 6)) {
    err('Mot de passe requis (6 caractères minimum).');
    return;
  }
  t.pid = pidF;
  t.nom = n.toUpperCase();
  t.prenom = p;
  t.fonction = fon;
  t.tel = tel;
  t.email = em;
  t.affs = affs2;
  t.poste = affs2[0].mt;
  if (w) {
    t.login = t.login || {};
    t.login.em = em;
    t.login.ph = hsh(w);
    t.login.off = false;
  } else if (!t.login) {
    t.login = { em, ph: '' };
  }
  t.login = t.login || {};
  t.login.ui = ui || t.login.ui || '';
  if (!id) {
    t.id = 't' + Date.now();
    t.created = today();
    t.type = 'Permanent';
    t.base = 0;
    t.prime = 0;
    S.staff.push(t);
  }
  if (id)
    lg(
      'professeur',
      'profil modifié',
      t.nom +
        ' ' +
        t.prenom +
        ' (' +
        pidF +
        ') — ' +
        affs2.length +
        ' cours, ' +
        affs2.reduce((s, x) => s + (+x.h || 0), 0) +
        ' h/semaine conformes à l’emploi du temps',
      S.school,
      id,
    );
  else
    lg(
      'professeur',
      'création',
      'Profil créé par l’administration — ' +
        t.nom +
        ' ' +
        t.prenom +
        ' (' +
        pidF +
        ') · ' +
        affs2.length +
        ' cours, ' +
        affs2.reduce((s, x) => s + (+x.h || 0), 0) +
        ' h/semaine conformes à l’emploi du temps',
      S.school,
      t.id,
    );
  save();
  X();
  go();
}
function delProf(id) {
  const t = S.staff.find((x) => x.id === id);
  dlgConfirm(
    'Supprimer le profil de ' + t.nom + ' ' + t.prenom + ' ?',
    'Le matricule ' +
      t.pid +
      ', le compte et les affectations seront supprimés. Les notes et absences déjà saisies restent dans le système, conservées avec le nom du professeur.',
    () => {
      lg('professeur', 'suppression', t.nom + ' ' + t.prenom + ' (' + t.pid + ')', S.school, id);
      S.staff = S.staff.filter((x) => x.id !== id);
      save();
      X();
      go();
    },
  );
}
function profOff(id) {
  const t = S.staff.find((x) => x.id === id);
  t.login = t.login || {};
  t.login.off = !t.login.off;
  lg(
    'professeur',
    t.login.off ? 'compte désactivé' : 'compte réactivé',
    t.nom + ' ' + t.prenom + ' (' + t.pid + ')',
    S.school,
    id,
  );
  save();
  X();
  go();
}
function profPwd(id) {
  const t = S.staff.find((x) => x.id === id);
  $('#dlg').innerHTML =
    `<h3>Réinitialiser le mot de passe</h3><p class="mu">Professeur : <b>${esc(t.nom + ' ' + t.prenom)}</b> (${esc(t.pid)}). Communiquez le nouveau mot de passe au professeur : il pourra le changer dans son espace « Mon profil ».</p><label>Nouveau mot de passe${PW('qfw2')}</label><p id="qfe3" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="profPwd2('${id}')">Valider</button></div>`;
  $('#dlg').showModal();
}
function profPwd2(id) {
  const t = S.staff.find((x) => x.id === id),
    w = $('#qfw2').value;
  if (w.length < 6) {
    $('#qfe3').textContent = '6 caractères minimum.';
    return;
  }
  t.login = t.login || { em: t.email || '' };
  t.login.ph = hsh(w);
  t.login.off = false;
  lg(
    'professeur',
    'mot de passe réinitialisé',
    t.nom + ' ' + t.prenom + ' (' + t.pid + ')',
    S.school,
    id,
  );
  save();
  X();
  go();
  alertDlg('Mot de passe réinitialisé', 'Communiquez le nouveau mot de passe au professeur.');
}
/* ================= Classes — hiérarchie du système éducatif béninois ================= */
let CQF = { ord: '', cyc: '', niv: '', sr: '', yr: '', an: '' };
const clYears = () => {
    const ys = [...new Set((S.classes || []).map((x) => x.yr))];
    if (!ys.includes(S.year)) ys.unshift(S.year);
    return ys;
  },
  clName = (f) =>
    f.ord === 'tec' && f.parc === 'pro'
      ? f.lvl === 'Autre formation'
        ? f.an || ''
        : f.lvl + (f.an ? ' — ' + f.an : '') + (f.grp ? ' ' + f.grp : '')
      : (f.lvl || '') + (f.sr ? ' ' + f.sr : '') + (f.grp ? ' ' + f.grp : ''),
  clSort = (a, b) =>
    (ORDN[a.ord || 'sec'] ?? 2) - (ORDN[b.ord || 'sec'] ?? 2) ||
    nivOf(a.name) - nivOf(b.name) ||
    a.name.localeCompare(b.name, 'fr');
function clRe(id) {
  $('#clbody').innerHTML = clBody(id);
}
function clBody(id) {
  const f = window.__cf,
    c = id ? (S.classes || []).find((x) => x.id === id) || {} : {},
    nm = clName(f) || c.name || '';
  const nivs =
    f.ord === 'mat'
      ? CN.cl.Maternelle
      : f.ord === 'pri'
        ? CN.cl.Primaire
        : f.ord === 'sec'
          ? f.cyc === 'Lycée'
            ? CN.nly
            : ['6e', '5e', '4e', '3e']
          : f.parc === 'pro'
            ? CN.prcrs
            : CN.nly;
  const srs =
    f.ord === 'sec' && f.cyc === 'Lycée'
      ? ['A1', 'A2', 'B', 'C', 'D']
      : f.ord === 'tec' && f.parc === 'tec'
        ? CN.sr.tec
        : [];
  const ex = f.ex || '';
  const mtxt =
    id || c.name
      ? (S.matCls[c.name] || sbFor(c.name)).map(([m, k]) => m + ' | ' + k).join('\n')
      : '';
  return `<div class="row"><label>Ordre d’enseignement<select onchange="__cf.ord=this.value;__cf.parc='tec';__cf.cyc=this.value==='mat'?'Maternelle':this.value==='pri'?'Primaire':this.value==='sec'?'Collège':'Lycée';__cf.lvl=this.value==='mat'?'Petite section':this.value==='pri'?'CI':this.value==='sec'?'6e':'2nde';__cf.sr='';__cf.grp='';__cf.fil='';__cf.spec='';__cf.an='';clRe('${id}')">${Object.entries(
    ORDL,
  )
    .map(([k, v]) => `<option value="${k}" ${f.ord === k ? 'selected' : ''}>${v}</option>`)
    .join(
      '',
    )}</select></label>${f.ord === 'sec' ? `<label>Cycle<select onchange="__cf.cyc=this.value;__cf.lvl=this.value==='Collège'?'6e':'2nde';__cf.sr='';clRe('${id}')"><option value="Collège" ${f.cyc === 'Collège' ? 'selected' : ''}>Premier cycle (6e à 3e)</option><option value="Lycée" ${f.cyc === 'Lycée' ? 'selected' : ''}>Second cycle (2nde à Tle)</option></select></label>` : f.ord === 'tec' ? `<label>Parcours<select onchange="__cf.parc=this.value==='pro'?'pro':'tec';__cf.lvl=this.value==='pro'?'CAP':'2nde';__cf.sr='';__cf.an='';clRe('${id}')"><option value="tec" ${f.parc !== 'pro' ? 'selected' : ''}>Technique menant au Baccalauréat</option><option value="pro" ${f.parc === 'pro' ? 'selected' : ''}>Formation professionnelle (CAP, DT, BT)</option></select></label>` : ''}</div>
<div class="row"><label>Niveau<select onchange="__cf.lvl=this.value;__cf.sr='';clRe('${id}')">${nivs.map((k) => `<option ${f.lvl === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>${srs.length ? `<label>Série<select onchange="__cf.sr=this.value;clRe('${id}')">${srs.map((k) => `<option ${f.sr === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : ''}${
    f.ord === 'tec' && f.parc === 'tec'
      ? `<label>Domaine / Filière<select onchange="__cf.fil=this.value;__cf.spec='';clRe('${id}')"><option value="">—</option>${Object.entries(
          CN.fil,
        )
          .map(([k, v]) => `<option value="${k}" ${f.fil === k ? 'selected' : ''}>${v}</option>`)
          .join('')}</select></label>`
      : ''
  }</div>
${f.ord === 'tec' && f.parc === 'tec' && f.fil && CN.spec[f.fil] ? `<label>Spécialité<select onchange="__cf.spec=this.value;clRe('${id}')"><option value="">—</option>${CN.spec[f.fil].map((k) => `<option ${f.spec === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : ''}
${f.ord === 'tec' && f.parc === 'pro' && f.lvl === 'Autre formation' ? `<label>Intitulé exact de la formation<input value="${esc(f.an || '')}" oninput="__cf.an=this.value;$('#cnc').value=this.value"></label>` : ''}
${f.ord === 'tec' && f.parc === 'pro' && f.lvl !== 'Autre formation' ? `<label>Année de formation (paramétrable selon votre cursus)<input value="${esc(f.an || '')}" placeholder="Ex. 1re année" oninput="__cf.an=this.value;$('#cnc').value=clName(window.__cf)"></label>` : ''}
<div class="row"><label>Groupe / division — permet plusieurs groupes par niveau (ex. A, B)<input value="${esc(f.grp || '')}" placeholder="Ex. A (optionnel)" oninput="__cf.grp=this.value;$('#cnc').value=clName(window.__cf)"></label>${(S.anx || []).length ? `<label>Annexe / site d’hébergement de la classe<select onchange="__cf.an=this.value"><option value="">Siège (site principal)</option>${S.anx.map((a) => `<option value="${a.id}" ${f.an === a.id ? 'selected' : ''}>${esc(a.nom)}</option>`).join('')}</select></label>` : ''}</div>
<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" ${ex ? 'checked' : ''} onchange="clExC('${id || ''}',this.checked)"><b>Classe d’examen — cochée par l’administration</b></label>
${ex ? `<div class="row"><label>Examen préparé<select onchange="clEx('${id || ''}',this.value)">${['CEP', 'BEPC', 'BAC', 'BAC technique', 'CAP', 'DT', 'BT'].map((k) => `<option ${ex === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>Objectif de réussite à l’examen (%) — suivi comparatif dans « Examens »<input type="number" min="0" max="100" value="${f.exObj || ''}" onchange="__cf.exObj=+this.value||0" placeholder="Ex. 90"></label></div>` : ''}
<label>Nom de la classe (généré automatiquement : niveau + série + groupe)<input id="cnc" value="${esc(nm)}" readonly style="font-weight:700;opacity:.75"></label>
<label>Matières et coefficients de la classe — une par ligne : Matière | coefficient (laisser vide pour appliquer les matières standard du cycle ou de la série)<textarea id="cmats" rows="4">${esc(mtxt)}</textarea></label>`;
}
function clsF(id) {
  const c = id ? (S.classes || []).find((x) => x.id === id) || {} : {};
  window.__cf = {
    ens: c.ens || 'gen',
    ord: c.ord || 'sec',
    parc: c.parc || 'tec',
    cyc: c.cyc || 'Collège',
    lvl: c.lvl || { mat: 'Petite section', pri: 'CI', sec: '6e', tec: '2nde' }[c.ord || 'sec'],
    sr: c.sr || '',
    grp: c.grp || '',
    fil: c.fil || '',
    spec: c.spec || '',
    an: c.an || '',
    ex: c.ex || '',
    exObj: c.exObj || 0,
  };
  $('#dlg').innerHTML =
    `<h3>${id ? 'Modifier la classe' : 'Ajouter une classe'}</h3><div id="clbody">${clBody(id)}</div><div class="row"><label>Année scolaire<input id="cyr" value="${esc(c.yr || S.year)}" list="cyls"><datalist id="cyls">${clYears()
      .map((y) => `<option value="${esc(y)}">`)
      .join(
        '',
      )}</datalist></label><label>Capacité maximale d’accueil<input id="ccap" type="number" min="0" value="${c.cap || ''}" placeholder="Ex. 45"></label></div><p id="ce" class="d"></p><div class="act">${id ? `<button style="border-color:var(--rd);color:var(--rd)" onclick="delCls('${id}')">Supprimer</button>` : ''}<button onclick="X()">Annuler</button><button class="p" onclick="saveCls('${id || ''}')">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function saveCls(id) {
  const f = window.__cf,
    name = (clName(f) || '').trim(),
    yr = $('#cyr').value.trim() || S.year,
    cap = +$('#ccap').value || 0;
  if (!name) {
    $('#ce').textContent =
      'Le nom de la classe est vide : choisissez un niveau et une série, ou un parcours avec son année de formation.';
    return;
  }
  if ((S.classes || []).some((x) => x.name === name && x.yr === yr && x.id !== id)) {
    $('#ce').textContent =
      'Une classe « ' +
      name +
      ' » existe déjà pour l’année ' +
      yr +
      '. Les doublons de classes pour une même année scolaire sont interdits : modifiez-la plutôt.';
    return;
  }
  const o = {
    ens: f.ord === 'tec' ? 'tec' : 'gen',
    ord: f.ord,
    parc: f.parc,
    cyc:
      f.ord === 'mat'
        ? 'Maternelle'
        : f.ord === 'pri'
          ? 'Primaire'
          : f.ord === 'sec'
            ? f.cyc || 'Collège'
            : 'Lycée',
    lvl: f.lvl,
    sr: f.sr,
    grp: (f.grp || '').trim(),
    fil: f.fil,
    spec: f.spec,
    an: f.an || '',
    ex: f.ex || '',
    exObj: +f.exObj || 0,
    yr,
    cap,
  };
  if (id) {
    const x = S.classes.find((x) => x.id === id),
      old = x.name;
    Object.assign(x, o, { name });
    if (old !== name && S.matCls[old]) {
      S.matCls[name] = S.matCls[old];
      delete S.matCls[old];
    }
  } else S.classes.push({ id: 'c' + Date.now(), name, ...o, off: false });
  lg(
    'classe',
    id ? 'modification' : 'création',
    name + ' — année ' + yr + (o.ex ? ' · classe d’examen cochée : ' + o.ex : ''),
  );
  const mt = (($('#cmats') && $('#cmats').value) || '').trim();
  if (mt) {
    const arr = mt
      .split('\n')
      .map((l) => l.split('|'))
      .map((p) => [p[0].trim(), +p[1] || 1])
      .filter((p) => p[0]);
    if (arr.length) S.matCls[name] = arr;
    else delete S.matCls[name];
  } else delete S.matCls[name];
  save();
  X();
  go();
}
/* Cochage manuel de la classe d'examen par l'administration */
function clExC(id, on) {
  __cf.ex = on ? __cf.ex || 'CEP' : '';
  clRe(id || '');
}
function clEx(id, v) {
  __cf.ex = v;
  clRe(id || '');
}
/* Annexes : sites secondaires gérés par l\'établissement ; chaque classe est rattachée à son site d'hébergement */
const anNom = (id) => {
  const a = (S.anx || []).find((a) => a.id === id);
  return a ? 'Annexe · ' + a.nom : '';
};
function anxF() {
  $('#dlg').innerHTML =
    `<h3>Annexes de l’établissement</h3><p class="mu">L’école peut disposer de plusieurs sites : le siège et ses annexes. Rattachez chaque classe à son site d’hébergement dans le formulaire de la classe (« Annexe / site ») ; les annexes apparaissent aussi sur la page publique de l’école.</p><div id="alx">${(S.anx || []).map((a) => `<div class="row" style="border:1px solid var(--bd);border-radius:8px;padding:8px 10px;align-items:center"><div style="flex:1;min-width:0"><b>${esc(a.nom)}</b>${a.lieu ? '<br><small class="mu">' + esc(a.lieu) + (a.tel ? ' · ' + esc(a.tel) : '') + '</small>' : a.tel ? '<br><small class="mu">' + esc(a.tel) + '</small>' : ''}</div><button onclick="anxEd('${a.id}')">Modifier</button> <button style="border-color:var(--rd);color:var(--rd)" onclick="anxDel('${a.id}')">Retirer</button></div>`).join('') || '<p class="mu">Aucune annexe enregistrée : toutes les classes sont rattachées au siège.</p>'}</div><h4 style="margin:10px 0 4px">Ajouter une annexe</h4><div class="row"><label>Nom de l’annexe<input id="axn" placeholder="Ex. Annexe Aplahoué"></label><label>Lieu / quartier<input id="axl" placeholder="Ex. quartier Djègbadji"></label><label>Téléphone<input id="axt" placeholder="Ex. +229 0197000011"></label></div><p id="axe" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="anxAdd()">Ajouter l’annexe</button></div>`;
  $('#dlg').showModal();
}
function anxAdd() {
  const n = $('#axn').value.trim();
  if (!n) {
    $('#axe').textContent = 'Indiquez le nom de l’annexe.';
    return;
  }
  if ((S.anx || []).some((a) => a.nom.toLowerCase() === n.toLowerCase())) {
    $('#axe').textContent = 'Une annexe porte déjà ce nom.';
    return;
  }
  (S.anx = S.anx || []).push({
    id: 'x' + Date.now(),
    nom: n,
    lieu: $('#axl').value.trim(),
    tel: $('#axt').value.trim(),
  });
  lg('annexe', 'création', n);
  save();
  anxF();
}
function anxEd(id) {
  const a = (S.anx || []).find((x) => x.id === id);
  if (!a) return;
  $('#dlg').innerHTML =
    `<h3>Modifier l’annexe</h3><label>Nom<input id="axn" value="${esc(a.nom)}"></label><label>Lieu / quartier<input id="axl" value="${esc(a.lieu || '')}"></label><label>Téléphone<input id="axt" value="${esc(a.tel || '')}"></label><div class="act"><button onclick="anxF()">Annuler</button><button class="p" onclick="anxUp('${id}')">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function anxUp(id) {
  const a = (S.anx || []).find((x) => x.id === id),
    n = $('#axn').value.trim();
  if (!a || !n) return;
  a.nom = n;
  a.lieu = $('#axl').value.trim();
  a.tel = $('#axt').value.trim();
  lg('annexe', 'modification', a.nom);
  save();
  anxF();
}
function anxDel(id) {
  const a = (S.anx || []).find((x) => x.id === id);
  dlgConfirm(
    'Retirer l’annexe « ' + a.nom + ' » ?',
    'Les classes rattachées à cette annexe repassent sur le siège. Aucune classe ni donnée n’est supprimée.',
    () => {
      lg('annexe', 'suppression', a.nom);
      S.anx = S.anx.filter((x) => x.id !== id);
      S.classes.forEach((x) => {
        if (x.an === id) x.an = '';
      });
      save();
      X();
      go();
    },
  );
}
function delCls(id) {
  const x = S.classes.find((x) => x.id === id);
  dlgConfirm(
    'Supprimer la classe ' + x.name + ' ?',
    'Les élèves déjà placés conservent leur classe enregistrée (notes, paiements et bulletins ne sont pas touchés). La classe ne sera simplement plus proposée aux nouvelles inscriptions.',
    () => {
      lg('classe', 'suppression', x.name + ' — année ' + x.yr);
      S.classes = S.classes.filter((y) => y.id !== id);
      delete S.matCls[x.name];
      save();
      X();
      go();
    },
  );
}
function toggleCls(id) {
  const x = S.classes.find((x) => x.id === id);
  x.off = !x.off;
  save();
  go();
}
function nextYear() {
  const y = S.year,
    yv = +y.slice(0, 4);
  if (!yv) {
    alertDlg(
      'Année invalide',
      'Modifiez l’année scolaire dans Paramètres avant de passer à l’année suivante.',
    );
    return;
  }
  dlgConfirm(
    'Nouvelle année scolaire',
    'Les classes actives de ' +
      y +
      ' seront copiées vers ' +
      (yv + 1) +
      '-' +
      (yv + 2) +
      ' (mêmes niveaux, séries, groupes et examens). Les classes et données de ' +
      y +
      ' restent consultables via le filtre par année : aucun historique n’est perdu. Les élèves montent ensuite de classe via la fiche élève (« Changer de classe »).',
    () => {
      const nx = yv + 1 + '-' + (yv + 2);
      let k = 0;
      (S.classes || [])
        .filter(
          (x) => x.yr === y && !x.off && !S.classes.some((z) => z.name === x.name && z.yr === nx),
        )
        .forEach((x) => S.classes.push({ ...x, id: 'c' + Date.now() + '-' + ++k, yr: nx }));
      S.year = nx;
      S.per = cnPer()[0];
      natYearRoll(nx, y);
      save();
      lg('système', 'nouvelle année', y + ' → ' + nx);
      alertDlg(
        'Année ' + nx + ' prête',
        'Les classes ont été créées. Réaffectez les élèves qui montent de classe via la fiche élève (bouton « Changer de classe »).',
      );
      go();
    },
  );
}
function impStd(kind) {
  const y = S.year,
    def =
      kind === 'col'
        ? ['6e', '5e', '4e', '3e'].map((n) => ({
            name: n,
            ens: 'gen',
            ord: 'sec',
            cyc: 'Collège',
            lvl: n,
            sr: '',
          }))
        : kind === 'pri'
          ? CN.cl.Primaire.map((n) => ({
              name: n,
              ens: 'gen',
              ord: 'pri',
              cyc: 'Primaire',
              lvl: n,
              sr: '',
            }))
          : kind === 'lyg'
            ? CN.nly.flatMap((n) =>
                ['A1', 'A2', 'B', 'C', 'D'].map((s) => ({
                  name: n + ' ' + s,
                  ens: 'gen',
                  ord: 'sec',
                  cyc: 'Lycée',
                  lvl: n,
                  sr: s,
                })),
              )
            : CN.nly.flatMap((n) =>
                CN.sr.tec.map((s) => ({
                  name: n + ' ' + s,
                  ens: 'tec',
                  ord: 'tec',
                  parc: 'tec',
                  cyc: 'Lycée',
                  lvl: n,
                  sr: s,
                })),
              );
  let add = 0,
    dup = 0;
  def.forEach((o) => {
    if (S.classes.some((x) => x.name === o.name && x.yr === y)) dup++;
    else
      S.classes.push({
        id: 'c' + Date.now() + '-' + ++add,
        ...o,
        grp: '',
        fil: '',
        spec: '',
        ex: '',
        exObj: 0,
        yr: y,
        cap: 0,
        off: false,
      });
  });
  save();
  alertDlg(
    'Importation terminée',
    add +
      ' classe(s) ajoutée(s) pour l’année ' +
      y +
      (dup ? ' — ' + dup + ' déjà présente(s), ignorée(s) pour éviter les doublons.' : '.'),
  );
  go();
}
function impTxt() {
  const y = S.year,
    lines = $('#itxt')
      .value.split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  let add = 0,
    dup = 0;
  lines.forEach((l) => {
    const p = l.split('|'),
      nm = p[0].trim(),
      cp = +p[1] || 0;
    if (!nm) return;
    if (S.classes.some((x) => x.name === nm && x.yr === y)) {
      dup++;
      return;
    }
    const m6 = /^(6e|5e|4e|3e)\b/i.test(nm),
      m2 = /^(2nde|1ère|1ere|Tle|Terminale)/i.test(nm),
      mt = CN.sr.tec.some((s) => nm.toUpperCase().endsWith(' ' + s)),
      m1 = /^(CI|CP|CE1|CE2|CM1|CM2)\b/i.test(nm),
      mm2 = /^(PS|MS|GS|Petite|Moyenne|Grande)/i.test(nm);
    S.classes.push({
      id: 'c' + Date.now() + '-' + ++add,
      name: nm,
      ens: mt ? 'tec' : 'gen',
      ord: mm2 ? 'mat' : m1 ? 'pri' : 'sec',
      cyc: m6 ? 'Collège' : m2 || mt ? 'Lycée' : mm2 ? 'Maternelle' : m1 ? 'Primaire' : 'Lycée',
      lvl: m2 ? nm.slice(0, nm.lastIndexOf(' ')) : nm,
      sr: m2 ? nm.slice(nm.lastIndexOf(' ') + 1) : '',
      grp: '',
      fil: '',
      spec: '',
      ex: '',
      exObj: 0,
      yr: y,
      cap: cp,
      off: false,
    });
  });
  save();
  alertDlg(
    'Importation terminée',
    add + ' classe(s) créée(s)' + (dup ? ' — ' + dup + ' doublon(s) ignoré(s).' : '.'),
  );
  go();
}
function impCls() {
  $('#dlg').innerHTML =
    `<h3>Importer des classes</h3><p class="mu">Importez la nomenclature officielle en un clic, ou collez vos propres classes (une par ligne, capacité en option : « 2nde D | 45 »). Les doublons pour l’année scolaire en cours sont ignorés.</p><div class="row"><button onclick="impStd('mat')">Maternelle — PS à GS</button><button onclick="impStd('pri')">Primaire — CI à CM2</button><button onclick="impStd('col')">Collège — 6e à 3e</button><button onclick="impStd('lyg')">Lycée général — 2nde à Tle (A1-D)</button><button onclick="impStd('tec')">Lycée technique — 2nde à Tle (E à G3)</button></div><label>Classe par ligne<textarea id="itxt" rows="5" placeholder="GS A&#10;CI B&#10;6e&#10;1ère A1&#10;2nde F4 | 45&#10;CAP — 1re année"></textarea></label><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="impTxt()">Importer la liste</button></div>`;
  $('#dlg').showModal();
}
function clList(name) {
  const L = S.students.filter((s) => s.classe === name).sort((a, b) => a.nom.localeCompare(b.nom));
  $('#dlg').innerHTML =
    `${docShell('LISTE DES ÉLÈVES — ' + name.toUpperCase(), 'CL-' + name.replace(/[^\w]+/g, '-').toUpperCase())}<div class="docmeta"><span>Classe : <b>${esc(name)}</b></span><span>Effectif : <b>${L.length}</b> élève(s)</span><span>Année scolaire ${esc(S.year)}</span></div><table><tr><th>N°<th>Matricule<th>Nom et prénoms<th>Sexe<th>Parent ou tuteur<th>Téléphone</tr>${L.map((s, i) => `<tr><td>${i + 1}<td>${esc(s.mat)}<td><b>${esc(s.nom + ' ' + s.prenom)}</b><td>${esc(s.sexe || '')}<td>${esc(s.parent || '')}<td>${esc(s.tel || '')}</tr>`).join('') || '<tr><td colspan="6">Aucun élève dans cette classe.</tr>'}</table>${docFoot('Le professeur principal', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
const EDJ = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
let EDTPRE = '';
function edtF(name) {
  EDTPRE = name;
  location.hash = 'edt';
  go();
}
function edtDoc(name) {
  const E = (S.edt || {})[name] || [],
    tot = E.reduce((s, x) => s + (hmMin(x.hf) - hmMin(x.hd)) / 60, 0);
  $('#dlg').innerHTML =
    `${docShell('EMPLOI DU TEMPS — ' + name.toUpperCase(), 'ED-' + name.replace(/[^\w]+/g, '-').toUpperCase())}<table><tr><th>Jour<th>Créneaux (horaire · matière)</tr>${EDJ.map(
      (j) => {
        const L = E.filter((x) => x.j === j).sort((a, b) => a.hd.localeCompare(b.hd));
        return `<tr><th>${j}</th><td>${L.length ? L.map((x) => esc(x.hd + ' – ' + x.hf + ' · ' + x.mt)).join('<br>') : '–'}</td></tr>`;
      },
    ).join(
      '',
    )}</table><p style="font-size:13px;color:#3d4c43">Total : ${tot} h de cours par semaine. Emploi du temps défini par l’administration : les créneaux déclarés par les professeurs doivent s’y conformer.</p>${docFoot('Le professeur principal', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
function edtCl() {
  return window.__edtcl || (S.classes.filter((x) => !x.off && x.yr === S.year)[0] || {}).name || '';
}
V.edt = () => {
  const L = S.classes.filter((x) => !x.off && x.yr === S.year);
  if (EDTPRE) {
    window.__edtcl = EDTPRE;
    EDTPRE = '';
  }
  if (window.__edtcl && !L.some((x) => x.name === window.__edtcl)) window.__edtcl = '';
  const cl = edtCl(),
    c0 = S.classes.find((x) => x.name === cl) || {},
    E = (S.edt || {})[cl] || [];
  const els = S.students.filter((s) => s.classe === cl).length,
    mts =
      S.matCls && S.matCls[cl] && S.matCls[cl].length
        ? S.matCls[cl].map((x) => (Array.isArray(x) ? x[0] : x))
        : sbFor(cl).map((x) => (Array.isArray(x) ? x[0] : x));
  const HRS = [];
  for (let h = 7; h <= 18; h++) HRS.push(String(h).padStart(2, '0') + 'h00');
  return `${edtReqCard()}<h2 class="sec" style="margin-top:6px">Emplois du temps</h2><p class="mu">Créez l’emploi du temps de chaque classe : les professeurs ne pourront déclarer que des créneaux « de … à … » conformes à ces emplois du temps — toute demande hors emploi du temps ou déjà occupée est refusée automatiquement.</p>
<div class="cd"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div class="row" style="gap:8px"><label style="min-width:200px">Classe<select id="edtcl" onchange="window.__edtcl=this.value;go()">${L.map((x) => `<option ${x.name === cl ? 'selected' : ''}>${esc(x.name)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label><button onclick="edtDoc('${esc(cl)}')" ${cl ? '' : 'disabled'}>Imprimer</button></div><div class="row" style="gap:8px"><button onclick="edtCopyF()">Copier depuis…</button><button onclick="edtAddF()">+ Ajouter un cours</button><button onclick="$('#edtf').click()">Importer</button><input type="file" id="edtf" accept=".json,application/json" style="display:none" onchange="edtImp(this)"></div></div>
<div class="mu" style="display:flex;gap:16px;flex-wrap:wrap;margin:8px 0"><span>👥 ${els} élève(s)</span><span>📚 ${E.length} cours</span><span>Niveau : ${esc(c0.cyc || '—')}</span><span>Année : ${esc(S.year)}</span></div>
${
  !cl
    ? '<p class="mu">Créez d’abord vos classes dans « Classes » : leurs emplois du temps apparaîtront ici.</p>'
    : E.length
      ? `<div style="overflow-x:auto"><table class="edtg"><tr><th style="width:56px"></th>${EDJ.map((j) => `<th>${j}</th>`).join('')}</tr>${HRS.map(
          (h) =>
            `<tr><td class="mu" style="font-size:12px">${h}</td>${EDJ.map((j) => {
              const cs = E.map((x, i) => ({ x, i })).filter(
                (o) => o.x.j === j && o.x.hd.slice(0, 2) === h.slice(0, 2),
              );
              return `<td>${cs.map((o) => `<div class="edtc" onclick="delEdt(${o.i})" title="Cliquer pour retirer ce cours"><b>${esc(o.x.mt)}</b><small>${o.x.hd}–${o.x.hf}</small></div>`).join('')}</td>`;
            }).join('')}</tr>`,
        ).join('')}</table></div>`
      : '<p class="mu">Aucun cours pour cette classe : cliquez sur « + Ajouter un cours » pour créer l’emploi du temps (jour, heure de début, heure de fin, matière).</p>'
}</div>`;
};
function edtAddF() {
  const cl = edtCl();
  if (!cl) {
    alertDlg('Emploi du temps', 'Créez d’abord une classe.');
    return;
  }
  const mts =
    S.matCls && S.matCls[cl] && S.matCls[cl].length
      ? S.matCls[cl].map((x) => (Array.isArray(x) ? x[0] : x))
      : sbFor(cl).map((x) => (Array.isArray(x) ? x[0] : x));
  if (!mts.length) {
    alertDlg(
      'Emploi du temps',
      'Aucune matière définie pour cette classe : ajoutez les matières de la classe dans « Classes », puis revenez.',
    );
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Ajouter un cours — ${esc(cl)}</h3><label>Jour<select id="edj">${EDJ.map((j) => `<option>${j}</option>`).join('')}</select></label><div class="row"><label>Heure de début<select id="edhd">${EDTH.map((h) => `<option ${h === '08h00' ? 'selected' : ''}>${h}</option>`).join('')}</select></label><label>Heure de fin<select id="edhf">${EDTH.map((h) => `<option ${h === '09h00' ? 'selected' : ''}>${h}</option>`).join('')}</select></label><label>Salle (optionnel)<input id="edsl" placeholder="Ex. A12"></label></div><label>Matière<select id="edmt">${mts.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label><p id="ede" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="edtAddV()">Ajouter</button></div>`;
  $('#dlg').showModal();
}
function edtAddV() {
  const cl = edtCl(),
    j = $('#edj').value,
    hd = $('#edhd').value,
    hf = $('#edhf').value,
    mt = $('#edmt').value,
    E = (S.edt || {})[cl] || [],
    err = (m) => ($('#ede').textContent = m);
  if (hf <= hd) {
    err('L’heure de fin doit être après l’heure de début.');
    return;
  }
  if ((E || []).some((x) => x.j === j && hf > x.hd && hd < x.hf)) {
    err('Ce créneau chevauche déjà un autre cours de la classe le ' + j.toLowerCase() + '.');
    return;
  }
  S.edt[cl] = S.edt[cl] || [];
  S.edt[cl].push({ j, hd, hf, mt, sl: $('#edsl').value.trim() });
  save();
  edtHistPush(
    cl,
    null,
    { j: j, hd: hd, hf: hf, mt: mt, sl: $('#edsl').value.trim() },
    'ajout de cours',
  );
  try {
    notifyParents(ses, {
      type: 'edt',
      cl: cl,
      sub: 'e' + Date.now(),
      titre: 'Emploi du temps modifié — ' + cl,
      corps:
        'Nouveau cours ajouté : ' +
        (mt || '') +
        ' le ' +
        (j || '') +
        ' de ' +
        (hd || '') +
        ' à ' +
        (hf || '') +
        ($('#edsl').value.trim() ? ' · Salle : ' + $('#edsl').value.trim() : ''),
      lien: 'par',
    });
  } catch (e) {}
  lg(
    'classe',
    'emploi du temps',
    'Cours ajouté — ' + cl + ' : ' + mt + ' le ' + j + ' ' + hd + '–' + hf,
    S.school,
  );
  X();
  go();
}
function delEdt(i) {
  const cl = edtCl(),
    E = S.edt[cl] || [],
    x = E[i];
  if (!x) return;
  S.edt[cl] = E.filter((_, k) => k !== i);
  if (!S.edt[cl].length) delete S.edt[cl];
  save();
  edtHistPush(cl, x, null, 'annulation de cours');
  try {
    notifyParents(ses, {
      type: 'edt',
      cl: cl,
      sub: 'd' + Date.now(),
      urgent: true,
      titre: 'Cours annulé — ' + (x.mt || '') + ' (' + cl + ')',
      corps:
        'Le cours de ' +
        (x.mt || '') +
        ' du ' +
        (x.j || '') +
        ' ' +
        (x.hd || '') +
        '–' +
        (x.hf || '') +
        ' est annulé' +
        (x.sl ? ' (salle ' + (x.sl || '') + ')' : '') +
        '.',
      lien: 'par',
    });
  } catch (e) {}
  lg(
    'classe',
    'emploi du temps',
    'Cours retiré — ' +
      cl +
      ' : ' +
      (x.mt || '') +
      ' le ' +
      (x.j || '') +
      ' ' +
      (x.hd || '') +
      '–' +
      (x.hf || ''),
    S.school,
  );
  go();
}
function edtCopyF() {
  const cl = edtCl();
  if (!cl) {
    alertDlg('Emploi du temps', 'Créez d’abord une classe.');
    return;
  }
  const srcs = S.classes.filter(
    (x) => !x.off && x.yr === S.year && x.name !== cl && (S.edt[x.name] || []).length,
  );
  if (!srcs.length) {
    alertDlg('Copier depuis…', 'Aucune autre classe n’a d’emploi du temps à copier.');
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Copier l’emploi du temps</h3><p class="mu">Copie les créneaux d’une autre classe vers <b>${esc(cl)}</b> (remplace l’emploi du temps actuel de cette classe).</p><label>Classe source<select id="edsrc">${srcs.map((x) => `<option>${esc(x.name)}</option>`).join('')}</select></label><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="edtCopyV()">Copier et remplacer</button></div>`;
  $('#dlg').showModal();
}
function edtCopyV() {
  const cl = edtCl(),
    src = $('#edsrc').value;
  S.edt[cl] = (S.edt[src] || []).map((x) => ({ ...x }));
  save();
  lg(
    'classe',
    'emploi du temps',
    'Emploi du temps copié de « ' + src + ' » vers « ' + cl + ' » (' + S.edt[cl].length + ' cours)',
    S.school,
  );
  X();
  go();
}
function edtImp(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const o = JSON.parse(rd.result);
      let n = 0,
        k = 0;
      Object.keys(o).forEach((cl) => {
        const arr = (Array.isArray(o[cl]) ? o[cl] : []).filter(
          (x) => x && EDJ.includes(x.j) && x.hd && x.hf && x.mt && hmMin(x.hf) > hmMin(x.hd),
        );
        if (arr.length) {
          S.edt[cl] = arr;
          n++;
          k += arr.length;
        }
      });
      save();
      lg('classe', 'emploi du temps', 'Import : ' + n + ' classe(s), ' + k + ' cours', S.school);
      alertDlg(
        'Import terminé',
        n
          ? 'Emplois du temps importés pour ' + n + ' classe(s) : ' + k + ' cours.'
          : 'Aucun emploi du temps valide trouvé dans le fichier (format attendu : {"Nom de classe":[{"j":"Lundi","hd":"08h00","hf":"09h00","mt":"Français"}]}).',
      );
      go();
    } catch (e) {
      alertDlg('Import impossible', 'Le fichier n’est pas un JSON valide.');
    }
  };
  rd.readAsText(f);
}
function chgCls(id) {
  const s = byId(id);
  $('#dlg').innerHTML =
    `<h3>Changer de classe — ${esc(s.nom + ' ' + s.prenom)}</h3><p class="mu">Classe actuelle : ${esc(s.classe)}. Les notes, versements et absences de l’élève sont conservés ; utile lors du passage à l’année suivante.</p><label>Nouvelle classe<select id="ccn">${clsOpts(s.classe)}</select></label><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="saveChg('${id}')">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function saveChg(id) {
  const s = byId(id),
    v = $('#ccn').value;
  if (!v) return;
  s.classe = v;
  save();
  X();
  go();
}
V.classes = () => {
  const cs = (S.classes || [])
      .filter(
        (x) =>
          (!CQF.ord || x.ord === CQF.ord) &&
          (!CQF.cyc || x.cyc === CQF.cyc) &&
          (!CQF.niv || x.lvl === CQF.niv) &&
          (!CQF.sr || x.sr === CQF.sr) &&
          (!CQF.yr || x.yr === CQF.yr) &&
          (!CQF.an || x.an === CQF.an),
      )
      .sort(clSort),
    T = cs.reduce((a, x) => a + S.students.filter((s) => s.classe === x.name).length, 0),
    CAP = cs.reduce((a, x) => a + (x.cap || 0), 0),
    NE = cs.filter((x) => x.ex).length,
    nivs =
      CQF.ord === 'mat'
        ? CN.cl.Maternelle
        : CQF.ord === 'pri'
          ? CN.cl.Primaire
          : CQF.ord === 'sec'
            ? CQF.cyc === 'Collège'
              ? CN.cl.Collège
              : CQF.cyc === 'Lycée'
                ? CN.nly
                : [...CN.cl.Collège, '2nde', '1ère', 'Tle']
            : CQF.ord === 'tec'
              ? [...CN.nly, ...CN.prcrs]
              : [
                  ...CN.cl.Maternelle,
                  ...CN.cl.Primaire,
                  ...CN.cl.Collège,
                  '2nde',
                  '1ère',
                  'Tle',
                  ...CN.prcrs,
                ],
    srs =
      CQF.ord === 'sec'
        ? CQF.cyc === 'Collège'
          ? []
          : CN.sr.gen
        : CQF.ord === 'tec'
          ? CN.sr.tec
          : [...CN.sr.gen, ...CN.sr.tec];
  return `<div class="kp"><div><b>${cs.length}</b><span>Classes ${CQF.ord || CQF.cyc || CQF.yr ? '(filtrées)' : 'enregistrées'}</span></div><div><b>${T}</b><span>Élèves placés</span></div><div><b>${NE}</b><span>Classes d’examen</span></div><div><b>${CAP ? Math.max(0, CAP - T) : '–'}</b><span>Places restantes</span></div></div>
<div class="cd"><div class="row"><select onchange="CQF.ord=this.value;CQF.cyc='';CQF.niv='';CQF.sr='';go()"><option value="">Tous les ordres</option>${Object.entries(
    ORDL,
  )
    .map(([k, v]) => `<option value="${k}" ${CQF.ord === k ? 'selected' : ''}>${v}</option>`)
    .join(
      '',
    )}</select>${CQF.ord === 'sec' ? `<select onchange="CQF.cyc=this.value;CQF.niv='';CQF.sr='';go()"><option value="">Tous les cycles</option><option value="Collège" ${CQF.cyc === 'Collège' ? 'selected' : ''}>1er cycle (6e à 3e)</option><option value="Lycée" ${CQF.cyc === 'Lycée' ? 'selected' : ''}>2nd cycle (2nde à Tle)</option></select>` : ''}<select onchange="CQF.niv=this.value;go()"><option value="">Tous les niveaux</option>${nivs.map((k) => `<option ${CQF.niv === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>${srs.length ? `<select onchange="CQF.sr=this.value;go()"><option value="">Toutes les séries</option>${srs.map((k) => `<option ${CQF.sr === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>` : ''}<select onchange="CQF.an=this.value;go()"><option value="">Tous les sites</option>${(S.anx || []).map((a) => `<option value="${a.id}" ${CQF.an === a.id ? 'selected' : ''}>${esc(a.nom)}</option>`).join('')}</select><select onchange="CQF.yr=this.value;go()"><option value="">Toutes les années</option>${clYears()
    .map((y) => `<option ${CQF.yr === y ? 'selected' : ''}>${esc(y)}</option>`)
    .join(
      '',
    )}</select><button class="p" onclick="clsF()">Ajouter une classe</button><button onclick="anxF()">Annexes</button><button onclick="impCls()">Importer</button><button onclick="nextYear()">Nouvelle année</button></div>
<p class="mu">Hiérarchie stricte : ordre d’enseignement (maternel, primaire, secondaire général, technique et professionnel) → cycle → niveau → série → groupe. Les séries A1-D ne sont proposées qu’au second cycle général, les séries techniques E à G3 qu’aux niveaux techniques ; une série n’apparaît jamais comme classe indépendante. Les classes d’examen (CEP, BEPC, BAC, CAP, DT, BT) ne sont pas devinées : c’est l’administration qui coche la case « Classe d’examen » dans le formulaire de la classe et choisit l’examen préparé ; elles sont ensuite suivies dans l’onglet « Examens ». Les écoles multi-sites créent leurs annexes via le bouton « Annexes » et rattachent chaque classe à son site d’hébergement. Chaque établissement n’active que les classes qu’il propose ; les doublons pour une même année scolaire sont bloqués.</p>
<div class="w"><table><tr><th>Classe<th>Ordre<th>Cycle<th>Niveau<th>Série<th>Groupe<th>Filière / spécialité<th>Examen<th>Année<th>Effectif<th>Capacité<th></tr>
${
  cs
    .map((x) => {
      const n = S.students.filter((s) => s.classe === x.name).length;
      return `<tr ${x.off ? 'style="opacity:.55"' : ''}><td><b>${esc(x.name)}</b>${x.off ? ' <span class="b b2">Désactivée</span>' : ''}${x.ex && !x.off ? ' <span class="b b1">Classe d’examen</span>' : ''}${x.an && !x.off ? ` <span class="b b2">${esc(anNom(x.an))}</span>` : ''}<td>${ORDL[x.ord] || '—'}<td>${x.ord === 'tec' ? (x.parc === 'pro' ? 'Formation professionnelle' : 'Technique (Bac)') : LVC[x.cyc] || x.cyc}<td>${esc(x.lvl)}<td>${x.sr || '–'}<td>${x.grp || '–'}<td>${x.fil ? esc(CN.fil[x.fil] || x.fil) + (x.spec ? ' · ' + esc(x.spec) : '') : '–'}<td>${x.ex ? esc(x.ex) + (x.exObj ? ' · obj. ' + x.exObj + ' %' : '') : '–'}<td>${esc(x.yr)}<td><b>${n}</b><td>${x.cap || '–'}<td class="r"><button onclick="cf='${esc(x.name)}';location.hash='eleves'">Élèves</button> <button onclick="clList('${esc(x.name)}')">Liste</button> <button onclick="edtF('${esc(x.name)}')">Emploi du temps</button> <button onclick="clsF('${x.id}')">Modifier</button> <button onclick="toggleCls('${x.id}')">${x.off ? 'Activer' : 'Désactiver'}</button></tr>`;
    })
    .join('') ||
  '<tr><td colspan="12" class="mu">Aucune classe pour ces filtres. Créez vos classes ou importez la nomenclature officielle.</tr>'
}</table></div></div>`;
};
/* ================= Suivi des classes d’examen ================= */
function rapportDoc(name) {
  const c = (S.classes || []).find((x) => x.name === name),
    pi = PER.indexOf(S.per),
    EL = S.students.filter((s) => s.classe === name),
    wm = EL.filter((s) => mg(s, S.per) != null),
    cm = wm.length ? wm.reduce((a, s) => a + mg(s, S.per), 0) / wm.length : null,
    sat = wm.filter((s) => mg(s, S.per) >= 10).length,
    pc = wm.length ? Math.round((sat / wm.length) * 100) : 0;
  const mats = sbFor(name)
    .map(([mt, k]) => {
      const vs = EL.map((s) => mm(s, mt, S.per)).filter((v) => v != null);
      return [mt, vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null];
    })
    .filter((p) => p[1] != null)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 6);
  $('#dlg').innerHTML =
    `${docShell('RAPPORT DE CLASSE D’EXAMEN — ' + name.toUpperCase(), 'EX-' + name.replace(/[^\w]+/g, '-').toUpperCase())}<div class="docmeta"><span>Examen préparé : <b>${esc((c && c.ex) || '—')}</b></span><span>Effectif : <b>${EL.length}</b> élèves</span><span>Objectif de réussite : <b>${c && c.exObj ? c.exObj + ' %' : 'non fixé'}</b></span></div><table><tr><th>Indicateur<th>Valeur</tr><tr><th>Moyenne générale de la classe (${S.per})<td>${cm == null ? '—' : D(cm) + '/20'}</tr><tr><th>Élèves à 10/20 et plus<td>${sat} sur ${wm.length} (${pc} %)</tr><tr><th>Élèves en difficulté (sous 10/20)<td>${wm.length - sat}</tr><tr><th>Performance actuelle comparée à l’objectif<td>${c && c.exObj ? (pc >= c.exObj ? 'Atteint — ' + pc + ' % pour ' + c.exObj + ' % visés' : 'En cours — ' + pc + ' % pour ' + c.exObj + ' % visés') : 'objectif non fixé'}</tr></table><h4>Matières les moins maîtrisées</h4>${mats.length ? `<table><tr><th>Matière<th>Moyenne de classe</tr>${mats.map(([mt, v]) => `<tr><td>${mt}<td style="color:${v < 8 ? '#b3261e' : '#111'}">${D(v)}/20</tr>`).join('')}</table>` : '<p style="font-size:13px;color:#3d4c43">Aucune matière sous la moyenne pour le moment.</p>'}<h4>Situation par élève</h4><table><tr><th>Élève<th>${S.per}<th>${pi > 0 ? PER[pi - 1] : '—'}<th>Évolution<th>Matières sous 8/20</tr>${
      EL.map((s) => {
        const g = mg(s, S.per),
          gi = pi > 0 ? mg(s, PER[pi - 1]) : null,
          low = sbFor(name)
            .filter(([mt]) => {
              const v = mm(s, mt, S.per);
              return v != null && v < 8;
            })
            .map((x) => x[0]);
        return `<tr><td>${esc(s.nom + ' ' + s.prenom)}<td><b>${g == null ? '—' : D(g)}</b><td>${gi == null ? '—' : D(gi)}<td>${g == null || gi == null ? '—' : g > gi ? '+' + D(g - gi) + ' pts' : g < gi ? '−' + D(gi - g) + ' pts' : 'stable'}<td style="color:${low.length ? '#b3261e' : '#1c7a3d'}">${low.length ? esc(low.join(', ')) : 'aucune'}</tr>`;
      }).join('') || '<tr><td colspan="5">Aucun élève.</tr>'
    }</table><p style="font-size:12.5px;color:#51665a">Le présent rapport suit la progression pédagogique ; il ne préjuge d’aucune décision d’admission à l’examen, qui relève des instances officielles.</p>${docFoot('Le responsable pédagogique', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
V.examens = () => {
  const E = (S.classes || []).filter((x) => x.ex && !x.off).sort(clSort),
    X = new Set(E.map((x) => x.name)),
    EL = S.students.filter((s) => X.has(s.classe)),
    pi = PER.indexOf(S.per),
    pp = pi > 0 ? PER[pi - 1] : null,
    DIF = examDiff();
  const cmg = (c) => {
    const L = EL.filter((s) => s.classe === c && mg(s, S.per) != null);
    return L.length ? L.reduce((a, s) => a + mg(s, S.per), 0) / L.length : null;
  };
  const sat = EL.filter((s) => mg(s, S.per) != null && mg(s, S.per) >= 10).length,
    dif = EL.filter((s) => mg(s, S.per) != null && mg(s, S.per) < 10).length;
  const prog =
    pp != null
      ? (() => {
          const a = EL.map((s) => mg(s, S.per)).filter((x) => x != null),
            b = EL.map((s) => mg(s, pp)).filter((x) => x != null);
          return a.length && b.length
            ? a.reduce((x, y) => x + y, 0) / a.length - b.reduce((x, y) => x + y, 0) / b.length
            : null;
        })()
      : null;
  return `<div class="kp"><div><b>${E.length}</b><span>Classes d’examen</span></div><div><b>${EL.length}</b><span>Élèves inscrits</span></div><div><b class="ok">${sat}</b><span>Résultats satisfaisants (≥ 10/20)</span></div><div><b class="d">${dif}</b><span>Élèves en difficulté</span></div><div><b>${prog == null ? '–' : (prog >= 0 ? '+' : '−') + D(Math.abs(prog))}</b><span>Progression ${pp ? 'depuis ' + pp : '—'}</span></div></div>
<div class="cd"><h2>SUIVI DES CLASSES D’EXAMEN</h2><p class="mu">Ces classes préparent un examen officiel : CEP (CM2), BEPC (3e), Baccalauréat (Terminale), diplômes techniques et professionnels (CAP, DT, BT). L’administration coche elle-même ses classes d’examen dans Classes → Ajouter ou Modifier (case « Classe d’examen ») et y fixe l’examen préparé et l’objectif de réussite. Le système suit la progression pédagogique et signale les élèves en difficulté ; aucune décision d’admission n’est prononcée automatiquement — seules les décisions officielles des examens font foi.</p>
${
  E.map((x) => {
    const n = EL.filter((s) => s.classe === x.name).length,
      m = cmg(x.name),
      wm = EL.filter((s) => s.classe === x.name && mg(s, S.per) != null),
      pc = wm.length
        ? Math.round((wm.filter((s) => mg(s, S.per) >= 10).length / wm.length) * 100)
        : null,
      obj = x.exObj || 0;
    const mats = sbFor(x.name)
      .map(([mt, k]) => {
        const vs = wm.map((s) => mm(s, mt, S.per)).filter((v) => v != null);
        return [mt, vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null];
      })
      .filter((p) => p[1] != null && p[1] < 10)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3);
    const difx = examDiff().filter((d) => d.s.classe === x.name);
    return `<div class="fc0"><h3>${esc(x.name)} <span class="b b1">Examen : ${esc(x.ex)}</span>${obj ? ` <span class="b t2">Objectif : ${obj} %</span>` : ''}</h3><p>${n} élève(s) · moyenne de classe : <b>${m == null ? '—' : D(m) + '/20'}</b>${pc != null ? ' · <b>' + pc + ' %</b> des élèves à 10/20 et plus' : ''}${pp != null ? ` · comparé à ${pp} : objectif de réussite ${obj ? obj + ' %' : 'non fixé'}` : ''}</p>${obj && pc != null ? `<p class="mu">Performance actuelle : ${pc} % — ${pc >= obj ? 'objectif en voie d’être atteint, poursuivre le rythme' : 'écart de ' + (obj - pc) + ' points avec l’objectif : renforcer le soutien'}</p>` : ''}${mats.length ? `<p class="mu">Matières à renforcer : ${mats.map(([mt, v]) => '<b>' + esc(mt) + '</b> (' + D(v) + '/20)').join(' · ')}</p>` : ''}${
      difx.length
        ? `<p class="mu" style="color:var(--rd)">${difx.length} élève(s) en difficulté : ${difx
            .slice(0, 4)
            .map((d) => esc(d.s.nom + ' ' + d.s.prenom))
            .join(
              ', ',
            )}${difx.length > 4 ? '…' : ''} — soutien recommandé${difx.some((d) => d.low.length) ? ' en ' + esc([...new Set(difx.flatMap((d) => d.low))].slice(0, 3).join(', ')) : ''}.</p>`
        : ''
    }<div class="row" style="margin:8px 0 0"><button class="p" onclick="rapportDoc('${esc(x.name)}')">Rapport ${S.per}</button><button onclick="cf='${esc(x.name)}';location.hash='eleves'">Voir les élèves</button><button onclick="edtDoc('${esc(x.name)}')">Emploi du temps</button></div></div>`;
  }).join('') ||
  `<p class="mu">Aucune classe d’examen pour le moment. C’est l’administration qui coche ses classes d’examen : Classes → Ajouter une classe (ou Modifier) → case « Classe d’examen », puis examen préparé et objectif de réussite.</p>`
}</div>
<div class="cd"><h2>Élèves en difficulté — détection automatique (${DIF.length})</h2><p class="mu">Analyse régulière : moyennes sous 10/20, baisse d’au moins 2 points depuis la période précédente, ou deux matières et plus sous 8/20. Les enseignants et responsables pédagogiques sont alertés dans l’onglet « Alertes » ; le parent peut être contacté depuis la fiche élève.</p><div class="w"><table><tr><th>Élève<th>Classe<th>${S.per}<th>${pp || '—'}<th>Évolution<th>Matières sous 8/20<th>Risque<th></tr>
${DIF.map((d) => `<tr><td><button class="ln" onclick="fiche('${d.s.id}')">${esc(d.s.nom + ' ' + d.s.prenom)}</button><td>${esc(d.s.classe)}<td><b class="${d.g != null && d.g < 10 ? 'd' : ''}">${d.g == null ? '—' : D(d.g)}</b><td>${d.gi == null ? '—' : D(d.gi)}<td>${d.drop ? '<span class="b b2">Baisse</span>' : d.g != null && d.gi != null && d.g > d.gi ? 'En progrès' : '—'}<td style="color:${d.low.length ? 'var(--rd)' : 'inherit'}">${d.low.length ? esc(d.low.join(', ')) : '—'}<td><span class="b ${d.risk === 'fort' ? 'b2' : 't2'}">${d.risk}</span><td class="r"><a class="bt" target="_blank" rel="noopener" href="https://wa.me/${wa(d.s.tel)}">Parent</a></tr>`).join('') || '<tr><td colspan="8" class="mu">Aucun élève en difficulté détecté dans les classes d’examen.</tr>'}</table></div></div>`;
};
