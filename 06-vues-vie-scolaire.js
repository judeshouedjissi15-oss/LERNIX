/* ÉTAPE 6 — Vues du noyau LERNIX : Vie scolaire. */
/* ================= Vie scolaire ================= */
const absTable = (L) =>
  L.length
    ? `<div class="w"><table><tr><th>Date<th>Élève<th>Nature<th>Cours<th>Déclaré par<th>Motif<th>Sanction</tr>${L.map(
        (a) => {
          const s = byId(a.sid),
            t = S.staff.find((x) => x.id === a.prof);
          return `<tr><td>${fd(a.date)}<td>${s ? `<button class="ln" onclick="fiche('${s.id}')">${esc(s.nom + ' ' + s.prenom)}</button><br><small class="mu">${esc(s.classe)}</small>` : '—'}<td>${a.type}<td>${esc(a.cours || '–')}<td>${t ? esc(t.nom + ' ' + t.prenom) : '–'}<td>${esc(a.motif || '')}<td>${a.type === 'Absence' ? `<label style="margin:0;color:var(--tx)"><input type="checkbox" style="width:auto" ${a.puni ? 'checked' : ''} onchange="puni('${a.id}',this.checked)"> Puni</label>` : '<span class="mu">–</span>'}</tr>`;
        },
      ).join('')}</table></div>`
    : '<p class="mu">Rien à afficher.</p>';
V.vie = () => {
  const cl = clAll();
  if (!cl.includes(vc)) vc = (S.students[0] || { classe: cl[0] }).classe;
  const ms = sbFor(vc)
      .map((x) => x[0])
      .concat(['Autre']),
    T = S.staff.filter((t) => /Ma[iî]tre|Enseignant/.test(t.fonction)),
    todo = S.abs.filter((a) => a.type === 'Absence' && !a.puni);
  if (!ms.includes(vm)) vm = ms[0];
  return `<div class="cd"><h2>Déclarer les absences</h2><p class="mu">Après les cours, chaque enseignant ou maître passe au secrétariat, avant de rentrer, déclarer les absences et incidents de la journée. Une absence en cours doit être punie : tant que la sanction n’est pas cochée, le système lance une alerte.</p>
<div class="row"><label>Date<input type="date" value="${vd}" onchange="vd=this.value||vd"></label><label>Déclaré par<select onchange="vp=this.value"><option value="">Choisir…</option>${T.map((t) => `<option value="${t.id}" ${t.id === vp ? 'selected' : ''}>${esc(t.nom + ' ' + t.prenom)}</option>`).join('')}</select></label></div>
<div class="row"><label>Classe<select onchange="vc=this.value;go()">${clsOpts(vc)}</select></label><label>Cours<select onchange="vm=this.value">${ms.map((m) => `<option ${m === vm ? 'selected' : ''}>${m}`).join('')}</select></label><label>Nature<select onchange="vt=this.value">${['Absence', 'Retard', 'Autre'].map((m) => `<option ${m === vt ? 'selected' : ''}>${m}`).join('')}</select></label></div>
<div class="w"><table>${
    S.students
      .filter((s) => s.classe === vc)
      .map(
        (s) =>
          `<tr><td><label style="margin:0;color:var(--tx)"><input type="checkbox" class="vk" value="${s.id}" style="width:auto"> ${esc(s.nom + ' ' + s.prenom)}</label></tr>`,
      )
      .join('') || '<tr><td class="mu">Aucun élève dans cette classe.</tr>'
  }</table></div>
<label>Motif ou observation (facultatif)<input id="vo"></label><p id="ve" class="d"></p><button class="p" onclick="vSave()">Enregistrer</button></div>
<div class="cd"><h2>Sanctions en attente (${todo.length})</h2>${absTable(todo)}</div><div class="cd"><h2>Historique récent</h2>${absTable([...S.abs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40))}</div>`;
};
function vSave() {
  const ids = [...document.querySelectorAll('.vk:checked')].map((x) => x.value);
  if (!vp) {
    $('#ve').textContent = 'Choisissez l’enseignant ou le maître qui déclare.';
    return;
  }
  if (!ids.length) {
    $('#ve').textContent = 'Cochez au moins un élève.';
    return;
  }
  ids.forEach((id, i) =>
    S.abs.push({
      id: 'a' + Date.now() + i,
      sid: id,
      date: vd,
      type: vt,
      cours: vm,
      prof: vp,
      motif: $('#vo').value.trim(),
      puni: false,
    }),
  );
  save();
  try {
    ids.forEach(function (id) {
      const ab2 = S.abs.filter(function (x) {
        return x.sid === id && x.date === vd && x.type === vt;
      });
      const a2 = ab2[ab2.length - 1];
      if (a2)
        notifyParents(ses, {
          type:
            String(vt || '')
              .toLowerCase()
              .indexOf('retard') >= 0
              ? 'retard'
              : 'absence',
          sid: id,
          sub: a2.id,
          urgent: true,
          titre:
            (String(vt || '')
              .toLowerCase()
              .indexOf('retard') >= 0
              ? 'Retard signalé'
              : 'Absence signalée') +
            ' — ' +
            (vm || ''),
          corps:
            'Le ' +
            vd +
            ' · Cours : ' +
            (vm || '—') +
            ($('#vo').value.trim() ? " · Motif communiqué par l'établissement" : ''),
          lien: 'par',
        });
    });
  } catch (e) {}
  go();
  $('#ve').className = 'ok';
  $('#ve').textContent = ids.length + ' déclaration(s) enregistrée(s).';
}
function puni(id, v) {
  const a = S.abs.find((x) => x.id === id);
  a.puni = v !== false;
  save();
  go();
  if ($('#dlg').open && curF) fiche(curF);
}
/* ================= Inscriptions (validation des dossiers) ================= */
V.inscriptions = () =>
  `<div class="cd"><h2>Dossiers reçus par WhatsApp</h2><p class="mu">Collez ici le message reçu d’un parent : il contient une ligne DOSSIER suivie d’un code. Les dossiers envoyés depuis votre page publique arrivent aussi directement dans ce tableau.</p><textarea id="imp" rows="3"></textarea><div class="act" style="justify-content:flex-start"><button class="p" onclick="impD()">Ajouter le dossier</button></div><p id="im3" class="mu"></p></div><div class="cd"><h2>Demandes d’inscription (${S.dem.filter((x) => x.st === 'À vérifier').length} à vérifier)</h2>${
    S.dem.length
      ? `<div class="w"><table><tr><th>Dossier<th>Élève<th>Classe<th>Parent<th>Paiement<th>Statut<th></tr>${[
          ...S.dem,
        ]
          .reverse()
          .map(
            (d) =>
              `<tr><td>${esc(d.c)}<br><small class="mu">${fd(d.dt)}</small><td>${esc(d.n)} ${esc(d.p)}<td>${esc(d.cl)}<td>${esc(d.pa)}<br><small class="mu">${esc(d.t)}</small><td>${d.m ? F(d.m) + '<br><small class="mu">' + esc(d.mo) + ' · ' + esc(d.rf) + '</small>' : 'À l’école'}<td>${d.st}<td class="r">${d.st === 'À vérifier' ? `<button class="p" onclick="valid('${d.c}')">${d.m ? 'Paiement reçu, valider' : 'Valider'}</button> <button onclick="refus('${d.c}')">Refuser</button>` : ''}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucune demande pour le moment.</p>'
  }</div>`;
function impD() {
  if (planOk() === 'expired') {
    lockDlg();
    return;
  }
  try {
    const t = $('#imp').value,
      i = t.indexOf('DOSSIER:'),
      d = JSON.parse(
        decodeURIComponent(
          escape(
            atob(
              t
                .slice(i + 8)
                .trim()
                .split('\n')[0]
                .trim(),
            ),
          ),
        ),
      );
    if (i < 0 || !d.c || !d.n || !d.p || !clExists(d.cl)) throw 0;
    if (S.dem.some((x) => x.c === d.c)) {
      $('#im3').textContent = 'Ce dossier est déjà enregistré.';
      return;
    }
    d.m = +d.m || 0;
    d.st = 'À vérifier';
    d.dt = d.dt || today();
    S.dem.push(d);
    save();
    go();
  } catch (e) {
    $('#im3').textContent = 'Dossier illisible : copiez le message complet reçu du parent.';
  }
}
function valid(c) {
  if (planOk() === 'expired') {
    lockDlg();
    return;
  }
  if (S.students.length >= lim()) {
    alertDlg(
      'Limite du plan atteinte',
      'Le plan Découverte autorise ' +
        lim() +
        ' élèves. Activez Premium (5 000 FCFA, paiement unique) dans « Abonnement » pour valider ce dossier.',
    );
    return;
  }
  const d = S.dem.find((x) => x.c === c),
    s = {
      id: 's' + Date.now(),
      mat: nextMat(),
      nom: d.n.toUpperCase(),
      prenom: d.p,
      sexe: d.s,
      classe: d.cl,
      parent: d.pa,
      tel: d.t,
      dn: d.d,
    };
  S.students.push(s);
  d.st = 'Validée';
  d.sid = s.id;
  save();
  lg(
    'inscription',
    'validation',
    'Dossier ' +
      d.c +
      ' — ' +
      d.n +
      ' ' +
      d.p +
      ' (' +
      d.cl +
      ') validé : le parent peut payer les frais d’inscription en ligne (matricule attribué) ou au secrétariat',
  );
  matDlg(s);
}
function refus(c) {
  S.dem.find((x) => x.c === c).st = 'Refusée';
  save();
  lg('inscription', 'refus', 'Dossier ' + c);
  go();
}
/* ================= Transferts d'élèves entre établissements (par matricule, validés par l'école d'accueil) ================= */
const tfIn = () => TFS().filter((x) => x.to === curAcc().id),
  tfOut = () => TFS().filter((x) => x.from === curAcc().id);
function tfF(id) {
  const s = byId(id),
    D = dirData().filter((x) => x.id !== curAcc().id);
  if (!D.length) {
    alertDlg(
      'Aucune autre école',
      'Aucun autre établissement actif n’est enregistré sur LERNIX dans ce navigateur. Le transfert exige que l’école d’accueil dispose de son espace LERNIX.',
    );
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Transférer ${esc(s.nom + ' ' + s.prenom)}</h3><p class="mu">Le matricule <b>${esc(s.mat)}</b> accompagne l’élève : le parent conserve le même numéro de suivi. Le transfert ne prend effet qu’après validation par l’école d’accueil, dans son onglet « Transferts ». Les versements déjà enregistrés restent dans les comptes de cette école.</p><label>Établissement d’accueil<select id="tf2" onchange="tfCls()">${D.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><label>Classe d’accueil demandée<select id="tfc"></select></label><label>Message à l’école d’accueil<textarea id="tfm" rows="2" placeholder="Ex. la famille déménage près de votre établissement…"></textarea></label><p id="tfe" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="tfSend('${id}')">Envoyer la demande</button></div>`;
  $('#dlg').showModal();
  tfCls();
}
function tfCls() {
  const id = $('#tf2').value;
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(id)));
  } catch (e) {}
  const yr = (j && j.year) || S.year,
    L = ((j && j.classes) || []).filter((x) => !x.off && x.yr === yr);
  $('#tfc').innerHTML = L.length
    ? L.map((x) => `<option value="${esc(x.name)}">${esc(x.name)}</option>`).join('')
    : '<option value="">(aucune classe active connue — l’école d’accueil choisira)</option>';
}
function tfSend(id) {
  const s = byId(id),
    to = $('#tf2').value,
    c = $('#tfc').value || '',
    m = $('#tfm').value.trim(),
    B = accs.find((x) => x.id === to);
  if (TFS().some((x) => x.sid === id && x.st === 'En attente')) {
    $('#tfe').textContent = 'Une demande de transfert est déjà en attente pour cet élève.';
    return;
  }
  TFSave([
    ...TFS(),
    {
      id: 't' + Date.now(),
      sid: id,
      mat: s.mat,
      nom: s.nom,
      prenom: s.prenom,
      sexe: s.sexe || '',
      dn: s.dn || '',
      from: curAcc().id,
      fromName: S.school,
      to,
      toName: B ? B.school : '',
      cls: c,
      msg: m,
      st: 'En attente',
      dt: today(),
    },
  ]);
  lg(
    'transfert',
    'demande envoyée',
    'Élève ' +
      s.nom +
      ' ' +
      s.prenom +
      ' (' +
      s.mat +
      ') vers ' +
      B.school +
      (c ? ' — classe d’accueil demandée : ' + c : ''),
  );
  X();
  go();
  alertDlg(
    'Demande envoyée',
    B.school +
      ' a reçu la demande de transfert de ' +
      s.nom +
      ' ' +
      s.prenom +
      ' (matricule ' +
      s.mat +
      '). Le transfert sera effectif après sa validation, dans son onglet « Transferts ».',
  );
}
function tfOk(tid) {
  const t = TFS().find((x) => x.id === tid);
  if (!t || t.st !== 'En attente') return;
  if (S.students.length >= lim()) {
    alertDlg(
      'Limite du plan atteinte',
      'Le plan Découverte autorise ' +
        lim() +
        ' élèves. Activez Premium (5 000 FCFA, paiement unique) dans « Abonnement » pour accueillir ce transfert.',
    );
    return;
  }
  const cls = $('#tfc-' + tid) ? $('#tfc-' + tid).value : t.cls || '';
  dlgConfirm(
    'Accepter le transfert ?',
    'Élève ' +
      t.nom +
      ' ' +
      t.prenom +
      ' (matricule ' +
      t.mat +
      '), venant de « ' +
      t.fromName +
      ' ». Il entrera dans la classe « ' +
      (cls || 'à préciser') +
      ' » avec son matricule d’origine : les listes de l’école d’origine seront mises à jour et l’opération enregistrée au journal de la plateforme.',
    () => {
      let nom = '',
        ok = true;
      if (ses === t.from) {
        const s = byId(t.sid);
        if (!s) ok = false;
        else {
          nom = s.nom + ' ' + s.prenom + ' (' + s.mat + ')';
          s.out = { ecole: t.toName, dt: today(), tf: t.id };
          S.pasts = S.pasts || [];
          S.pasts.push(s);
          S.students = S.students.filter((x) => x.id !== t.sid);
        }
      } else {
        ok = xcs(t.from, (o) => {
          const s = o.students.find((y) => y.id === t.sid);
          if (!s) {
            ok = false;
            return;
          }
          nom = s.nom + ' ' + s.prenom + ' (' + s.mat + ')';
          o.pasts = o.pasts || [];
          s.out = { ecole: t.toName, dt: today(), tf: t.id };
          o.pasts.push(s);
          o.students = o.students.filter((y) => y.id !== t.sid);
        });
      }
      if (!ok || !nom) {
        X();
        alertDlg(
          'Transfert impossible',
          'L’élève n’a plus été trouvé dans l’école d’origine (demande déjà traitée ?).',
        );
        return;
      }
      let mat = t.mat;
      if (S.students.some((y) => (y.mat || '').toLowerCase() === mat.toLowerCase()))
        mat = nextMat();
      S.students.push({
        id: 's' + Date.now(),
        mat,
        nom: t.nom,
        prenom: t.prenom,
        sexe: t.sexe || '',
        dn: t.dn || '',
        classe: cls || t.cls || '',
        parent: '',
        tel: '',
        tfIn: { ecole: t.fromName, dt: today() },
      });
      TFSave(
        TFS().map((x) =>
          x.id === tid ? { ...x, st: 'Acceptée', dtOk: today(), okCls: cls || t.cls || '' } : x,
        ),
      );
      save();
      lg(
        'transfert',
        'accepté',
        nom +
          ' accueilli depuis ' +
          t.fromName +
          ' — classe ' +
          (cls || t.cls || '–') +
          ' · matricule ' +
          mat,
      );
      X();
      go();
      alertDlg(
        'Transfert accepté',
        nom +
          ' est inscrit(e) chez vous avec le matricule ' +
          mat +
          '. L’école d’origine a été mise à jour automatiquement.',
      );
    },
  );
}
function tfNo(tid) {
  const t = TFS().find((x) => x.id === tid);
  if (!t) return;
  $('#dlg').innerHTML =
    `<h3>Refuser la demande de transfert</h3><p class="mu">Demande de « ${esc(t.fromName)} » pour ${esc(t.nom + ' ' + t.prenom)} (${esc(t.mat)}). L’élève reste inscrit dans son école d’origine ; votre motif lui sera transmis.</p><label>Motif du refus<textarea id="tfm2" rows="2" placeholder="Ex. classe complète pour ce niveau"></textarea></label><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="tfNo2('${tid}')">Refuser</button></div>`;
  $('#dlg').showModal();
}
function tfNo2(tid) {
  const m = $('#tfm2').value.trim(),
    L = TFS(),
    t = L.find((x) => x.id === tid);
  if (!t) return;
  t.st = 'Refusée';
  t.motif = m;
  TFSave(L);
  lg(
    'transfert',
    'refusé',
    'Demande pour ' + t.nom + ' ' + t.prenom + ' (' + t.mat + ') — ' + (m || 'sans motif'),
  );
  X();
  go();
}
function tfCancel(tid) {
  const L = TFS(),
    t = L.find((x) => x.id === tid);
  if (!t) return;
  dlgConfirm(
    'Annuler la demande ?',
    'La demande de transfert de ' +
      t.nom +
      ' ' +
      t.prenom +
      ' vers « ' +
      t.toName +
      ' » sera annulée. L’élève reste inscrit chez vous.',
    () => {
      t.st = 'Annulée';
      TFSave(L);
      lg('transfert', 'annulé', 'Demande pour ' + t.nom + ' ' + t.prenom + ' vers ' + t.toName);
      go();
    },
  );
}
V.transferts = () => {
  const IN = tfIn(),
    OU = tfOut(),
    att = IN.filter((x) => x.st === 'En attente'),
    past = S.pasts || [],
    hi = IN.filter((x) => x.st !== 'En attente');
  return `<div class="kp"><div><b>${att.length}</b><span>Demandes à valider</span></div><div><b>${IN.filter((x) => x.st === 'Acceptée').length}</b><span>Élèves accueillis</span></div><div><b>${OU.filter((x) => x.st === 'En attente').length}</b><span>Demandes envoyées</span></div><div><b>${past.length}</b><span>Élèves partis par transfert</span></div></div>
<div class="cd"><h2>Demandes reçues d’autres établissements</h2><p class="mu">Un transfert n’est effectif qu’après votre validation : l’élève entre avec son matricule d’origine — le parent garde le même numéro de suivi — dans la classe d’accueil que vous confirmez. Les versements restent dans les comptes de l’école d’origine.</p>${att.length ? att.map((t) => `<div class="row" style="border:1px solid var(--bd);border-radius:10px;padding:10px 12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:230px"><b>${esc(t.nom + ' ' + t.prenom)}</b> <span class="b b1">${esc(t.mat)}</span><br><small class="mu">Venant de ${esc(t.fromName)}${t.cls ? ' · classe demandée : ' + esc(t.cls) : ''} · ${fd(t.dt)}${t.sexe ? ' · ' + esc(t.sexe) : ''}${t.dn ? ' · né(e) le ' + fd(t.dn) : ''}</small>${t.msg ? `<br><small style="color:var(--tx)">${esc(t.msg)}</small>` : ''}</div><select id="tfc-${t.id}" style="width:auto">${clsOpts(t.cls)}</select><button class="p" onclick="tfOk('${t.id}')">Accepter</button> <button style="border-color:var(--rd);color:var(--rd)" onclick="tfNo('${t.id}')">Refuser</button></div>`).join('') : '<p class="mu">Aucune demande en attente : les transferts envoyés par d’autres écoles apparaîtront ici avec un badge sur l’onglet.</p>'}
${
  hi.length
    ? `<div class="w" style="margin-top:10px"><table><tr><th>Élève<th>Matricule<th>Venant de<th>Décision<th>Date</tr>${hi
        .slice()
        .reverse()
        .map(
          (t) =>
            `<tr><td>${esc(t.nom + ' ' + t.prenom)}<td>${esc(t.mat)}<td>${esc(t.fromName)}<td><span class="b ${t.st === 'Acceptée' ? 'b1' : 'b2'}">${t.st}${t.motif ? ' — ' + esc(t.motif) : ''}</span><td>${fd(t.dtOk || t.dt)}</tr>`,
        )
        .join('')}</table></div>`
    : ''
}</div>
<div class="cd"><h2>Demandes envoyées par votre école</h2>${
    OU.length
      ? `<div class="w"><table><tr><th>Élève<th>Matricule<th>Vers<th>Décision<th>Date<th></tr>${OU.slice()
          .reverse()
          .map(
            (t) =>
              `<tr><td>${esc(t.nom + ' ' + t.prenom)}<td>${esc(t.mat)}<td>${esc(t.toName)}<td><span class="b ${t.st === 'Acceptée' ? 'b1' : t.st === 'En attente' ? 't2' : 'b2'}">${t.st}${t.motif ? ' — ' + esc(t.motif) : ''}</span><td>${fd(t.dt)}<td class="r">${t.st === 'En attente' ? `<button onclick="tfCancel('${t.id}')">Annuler</button>` : ''}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucune demande envoyée : ouvrez la fiche d’un élève (Élèves) puis « Transférer ».</p>'
  }</div>
<div class="cd"><h2>Élèves partis par transfert</h2>${
    past.length
      ? `<div class="w"><table><tr><th>Élève<th>Matricule à l’époque<th>Établissement d’accueil<th>Date</tr>${past
          .slice()
          .reverse()
          .map(
            (s) =>
              `<tr><td>${esc(s.nom + ' ' + s.prenom)}<td>${esc(s.mat)}<td>${esc((s.out || {}).ecole || '')}<td>${fd((s.out || {}).dt || '')}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucun départ pour le moment. L’historique des élèves transférés vers d’autres établissements est conservé ici.</p>'
  }</div>`;
};
/* ================= Espace professeur : compte personnel, notes, vie de classe, suivi ================= */
const PROFV = [
    'proftab',
    'profnotes',
    'profabs',
    'profels',
    'profedt',
    'profct',
    'proffin',
    'profmoi',
    'elxc',
    'elxv',
    'elxp',
  ],
  PROFNAV = [
    ['proftab', 'Mon tableau'],
    ['profnotes', 'Notes'],
    ['profabs', 'Vie de classe'],
    ['profels', 'Mes élèves'],
    ['profedt', 'Emploi du temps'],
    ['profct', 'Cahier de texte'],
    ['proffin', 'Ma paie'],
    ['profmoi', 'Mon profil'],
    ['elxc', 'E-LERNIX · Cours'],
    ['elxv', 'E-LERNIX · Éval. & séances'],
    ['elxp', 'E-LERNIX · Planning'],
  ];
let pnc = '',
  pnm = '',
  pnp = '',
  pnc2 = '';
function prCur() {
  const ps = PSES();
  if (!ps) return null;
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(ps.ec)));
  } catch (e) {}
  if (!j || !j.students) return null;
  const t = (j.staff || []).find((x) => x.id === ps.pid);
  if (!t) return null;
  const a = accs.find((x) => x.id === ps.ec);
  if (!a || a.dis) {
    PSESSet(null);
    return null;
  }
  j.school = j.school || a.school;
  return { j, t, a };
}
const prT = () => {
  const ps = PSES();
  return ps ? (S.staff || []).find((x) => x.id === ps.pid) || null : null;
};
const prCls = () =>
    [...new Set(((prT() || { affs: [] }).affs || []).map((x) => x.cl))].filter((c) =>
      (S.classes || []).some((x) => x.name === c && !x.off),
    ),
  prMats = (cl) =>
    ((prT() || { affs: [] }).affs || [])
      .filter((x) => x.cl === cl)
      .map((x) => x.mt)
      .filter(Boolean);
function profOut() {
  PSESSet(null);
  SEC = '';
  location.hash = 'accueil';
}
function profLost() {
  return `<div class="cd" style="text-align:center"><h2>Séance expirée</h2><p class="mu">Votre profil professeur n’est plus accessible (compte modifié ou supprimé par l’administration). Reconnectez-vous.</p><button class="p" onclick="profOut()">Retour à l’accueil</button></div>`;
}
function shellProf(h) {
  const t = prT(),
    a = accs.find((x) => x.id === PSES().ec);
  return `<div class="top"><button type="button" class="sbtg2" onclick="sbToggle()" aria-label="Menu">${ic('menu')}</button><div style="display:flex;gap:11px;align-items:center;min-width:0"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block;flex:0 0 auto"><div style="min-width:0"><h1>Espace professeur</h1><small>${t ? esc(t.nom + ' ' + t.prenom) + ' · ' + esc(t.pid) + ' · ' : ''}${esc(a ? a.school : '')}</small></div></div><div class="mn">${vcBtn()}<a class="wt" href="#accueil">Accueil LERNIX</a><button class="wt" onclick="profOut()">Déconnexion</button></div></div>`;
}
V.proftab = () => {
  const t = prT();
  if (!t) return profLost();
  const affs = t.affs || [],
    hs = affs.reduce((s, x) => s + (+x.h || 0), 0),
    cls = prCls(),
    els = S.students.filter((s) => cls.includes(s.classe)),
    abs = S.abs.filter((a) => a.type === 'Absence' && !a.puni && els.some((s) => s.id === a.sid));
  return `<div class="kp"><div><b>${esc(t.pid || '—')}</b><span>Matricule professeur</span></div><div><b>${affs.length}</b><span>Classes occupées</span></div><div><b>${hs} h</b><span>Cours / semaine</span></div><div><b>${els.length}</b><span>Élèves de mes classes</span></div><div><b class="${abs.length ? 'd' : ''}">${abs.length}</b><span>Absences en attente</span></div></div>
<div class="cd"><h2>Aujourd’hui — cahier de texte</h2><p class="mu">${ctMySlots(t, today()).length ? ctMySlots(t, today()).length + ' cours prévu(s) aujourd’hui dans votre emploi du temps · ' + ctMySlots(t, today()).filter((x) => !ctFind(x.cl, x.mt, today(), x.hd)).length + ' à renseigner.' : 'Aucun cours prévu aujourd’hui.'}${ctNotifsProf(t).length ? ' ' + ctNotifsProf(t).length + ' notification(s) pédagogique(s).' : ''}</p><p><a class="bt p" href="#profct">Ouvrir le cahier de texte</a></p></div>
<div class="cd"><h2>Mes cours animés</h2>${
    affs.length
      ? `<div class="w"><table><tr><th>Classe<th>Matière<th>Heures / semaine<th>Effectif<th></tr>${affs
          .map((x) => {
            const n = S.students.filter((s) => s.classe === x.cl).length;
            return `<tr><td><b>${esc(x.cl)}</b><td>${esc(x.mt || '—')}<td>${x.h} h<td>${n}<td class="r"><a class="bt" href="#profnotes">Notes</a></tr>`;
          })
          .join('')}</table></div>`
      : '<p class="mu">Aucune classe déclarée : ajoutez vos cours dans « Mon profil », ou demandez à l’administration de l’école.</p>'
  }</div>
<div class="cd"><h2>Vie de classe — à traiter</h2><p class="mu">Chaque note saisie et chaque absence déclarée depuis votre compte remonte automatiquement dans le compte de l’administration (secrétariat et direction), avec votre nom et votre matricule.</p>${
    abs.length
      ? `<div class="w"><table><tr><th>Élève<th>Classe<th>Date<th>Motif</tr>${abs
          .slice(0, 8)
          .map((a) => {
            const s = S.students.find((y) => y.id === a.sid) || {};
            return `<tr><td>${esc((s.nom || '—') + ' ' + (s.prenom || ''))}<td>${esc(s.classe || '')}<td>${fd(a.date)}<td>${esc(a.motif || '—')}</tr>`;
          })
          .join('')}</table></div><p><a class="bt" href="#profabs">Déclarer une absence</a></p>`
      : '<p class="mu">Aucune absence en attente dans vos classes.</p>'
  }</div>`;
};
V.profnotes = () => {
  const t = prT();
  if (!t) return profLost();
  const cls = prCls();
  if (!cls.includes(pnc)) pnc = cls[0] || '';
  const mats = pnc ? prMats(pnc) : [];
  if (!mats.includes(pnm)) pnm = mats[0] || '';
  pnp = pnp || S.per;
  return `<div class="cd"><div class="row"><label>Classe<select onchange="pnc=this.value;pnm='';go()">${cls.map((c) => `<option ${c === pnc ? 'selected' : ''}>${esc(c)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label><label>Matière<select onchange="pnm=this.value;go()">${mats.map((m) => `<option ${m === pnm ? 'selected' : ''}>${esc(m)}</option>`).join('') || '<option value="">(aucune matière)</option>'}</select></label><label>Période<select onchange="pnp=this.value;go()">${PER.map((x) => `<option ${x === pnp ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
<p class="mu">Notes sur 20 pour vos classes et vos matières seulement. I = interrogations, D = devoirs, C = composition. Enregistrement automatique : chaque note remonte dans le compte de l’administration.</p>
${
  pnc && pnm
    ? `<div class="w"><table><tr><th>Élève${cnSL()
        .map((t) => `<th>${esc(t.lbl)}`)
        .join('')}<th>Moyenne</tr>${
        S.students
          .filter((s) => s.classe === pnc)
          .map(
            (s) =>
              `<tr><td>${esc(s.nom + ' ' + s.prenom)}<br><small class="mu">${esc(s.mat)}</small>${SL.map((k) => `<td><input type="number" min="0" max="${cnBareme()}" step="0.25" value="${S.notes[[s.id, pnm, pnp, k].join('|')] ?? ''}" onchange="pnSet('${s.id}','${k}',this.value)">`).join('')}<td id="pmv${s.id}"><b>${mm(s, pnm, pnp) == null ? '–' : D(mm(s, pnm, pnp))}</b></tr>`,
          )
          .join('') || '<tr><td class="mu">Aucun élève dans cette classe.</tr>'
      }</table></div>`
    : '<p class="mu">Choisissez une classe et une matière que vous occupez.</p>'
}</div>`;
};
function pnSet(id, k, v) {
  const k0 = [id, pnm, pnp, k].join('|');
  if (v === '' || +v < 0 || +v > 20) delete S.notes[k0];
  else S.notes[k0] = +v;
  S.nmeta[k0] = { by: PSES().pid, dt: today(), ts: Date.now() };
  save();
  const s = byId(id),
    m = mm(s, pnm, pnp),
    el = $('#pmv' + id);
  if (el) el.innerHTML = '<b>' + (m == null ? '–' : D(m)) + '</b>';
  try {
    if (v !== '' && +v >= 0 && +v <= 20) ntNote(id, pnm, k);
  } catch (e) {}
}
V.profabs = () => {
  const t = prT();
  if (!t) return profLost();
  const cls = prCls();
  if (!cls.includes(pnc2)) pnc2 = cls[0] || '';
  const mats = pnc2 ? prMats(pnc2) : [];
  if (!mats.includes(pnm)) pnm = mats[0] || '';
  const els = S.students.filter((s) => s.classe === pnc2),
    dt = new Date().toISOString().slice(0, 10);
  return `<div class="cd"><div class="row"><label>Classe<select onchange="pnc2=this.value;go()">${cls.map((c) => `<option ${c === pnc2 ? 'selected' : ''}>${esc(c)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label><label>Matière<select onchange="pnm=this.value;go()">${mats.map((m) => `<option ${m === pnm ? 'selected' : ''}>${esc(m)}</option>`).join('') || '<option value="">(aucune matière)</option>'}</select></label><label>Date<input type="date" id="pad" value="${dt}"></label><label>Type<select id="pat"><option>Absence<option>Retard</select></label></div>
<label>Motif / remarque<textarea id="pao" rows="2" placeholder="Ex. absence non justifiée, retour après récréation…"></textarea></label>
<div class="w" style="margin-top:8px"><table><tr><th>Coche<th>Élève<th>Matricule<th>Parent</tr>${els.map((s) => `<tr><td><input type="checkbox" class="pak" value="${s.id}" style="width:auto"></td><td>${esc(s.nom + ' ' + s.prenom)}<td>${esc(s.mat)}<td>${esc(s.parent || '—')} ${esc(s.tel || '')}</tr>`).join('') || '<tr><td colspan="4" class="mu">Aucun élève dans cette classe.</tr>'}</table></div>
<p><button class="p" onclick="paSave()">Enregistrer la déclaration</button> <span id="pae" class="ok"></span></p>
<h3>Déclarations récentes de mes classes</h3><div class="w"><table><tr><th>Date<th>Élève<th>Type<th>Matière<th>Déclaré par</tr>${
    S.abs
      .slice()
      .reverse()
      .filter((a) => els.some((s) => s.id === a.sid))
      .slice(0, 12)
      .map((a) => {
        const s = S.students.find((y) => y.id === a.sid) || {};
        return `<tr><td>${fd(a.date)}<td>${esc((s.nom || '—') + ' ' + (s.prenom || ''))}<td>${esc(a.type)}${a.puni ? ' <span class="b b2">punie</span>' : ''}<td>${esc(a.cours || '—')}<td>${esc(a.prof || '—')}</tr>`;
      })
      .join('') || '<tr><td colspan="5" class="mu">Aucune déclaration.</tr>'
  }</table></div></div>`;
};
function paSave() {
  const t = prT();
  if (!t) return;
  const ids = [...document.querySelectorAll('.pak:checked')].map((x) => x.value),
    d = $('#pad').value || today(),
    ty = $('#pat').value,
    mot = $('#pao').value.trim();
  if (!ids.length) {
    $('#pae').className = 'd';
    $('#pae').textContent = 'Cochez au moins un élève.';
    return;
  }
  ids.forEach((id, i) =>
    S.abs.push({
      id: 'a' + Date.now() + i,
      sid: id,
      date: d,
      type: ty,
      cours: pnm,
      prof: t.nom + ' ' + t.prenom,
      motif: mot,
      puni: false,
    }),
  );
  save();
  lg(
    'professeur',
    ty === 'Absence' ? 'absence déclarée' : 'retard déclaré',
    t.nom +
      ' ' +
      t.prenom +
      ' — ' +
      ids.length +
      ' élève(s) en ' +
      pnm +
      ' (' +
      pnc2 +
      ')' +
      (mot ? ' · ' + mot : ''),
    S.school,
    t.id,
  );
  try {
    ids.forEach(function (id) {
      notifyParents(SEC, {
        type:
          String(ty || '')
            .toLowerCase()
            .indexOf('retard') >= 0
            ? 'retard'
            : 'absence',
        sid: id,
        sub: 'pa' + d + id,
        urgent: true,
        titre: (ty === 'Retard' ? 'Retard signalé' : 'Absence signalée') + ' — ' + (pnm || ''),
        corps:
          'Le ' +
          d +
          ' · Cours : ' +
          (pnm || '—') +
          ' · Déclaré par ' +
          (t ? t.nom + ' ' + t.prenom : "l'enseignant") +
          (mot ? ' · Motif : ' + mot : ''),
        lien: 'par',
      });
    });
  } catch (e) {}
  go();
  $('#pae').textContent =
    ids.length + ' déclaration(s) enregistrée(s) — visible immédiatement par l’administration.';
}
V.profels = () => {
  const t = prT();
  if (!t) return profLost();
  const cls = prCls();
  if (!cls.includes(pnc)) pnc = cls[0] || '';
  return `<div class="cd"><div class="row"><label>Classe<select onchange="pnc=this.value;go()">${cls.map((c) => `<option ${c === pnc ? 'selected' : ''}>${esc(c)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label></div>
${
  pnc
    ? `<div class="w"><table><tr><th>Élève<th>Matricule<th>Parent<th>Téléphone<th>Absences</tr>${
        S.students
          .filter((s) => s.classe === pnc)
          .map(
            (s) =>
              `<tr><td><button class="ln" onclick="profE('${s.id}')">${esc(s.nom + ' ' + s.prenom)}</button><td>${esc(s.mat)}<td>${esc(s.parent || '—')}<td><a href="tel:${esc((s.tel || '').replace(/[^+\d]/g, ''))}">${esc(s.tel || '')}</a><td>${S.abs.filter((a) => a.sid === s.id).length}</tr>`,
          )
          .join('') || '<tr><td colspan="5" class="mu">Aucun élève.</tr>'
      }</table></div>`
    : ''
}</div>`;
};
function profE(id) {
  const s = byId(id),
    t = prT(),
    mats = t ? t.affs.filter((x) => x.cl === s.classe).map((x) => x.mt) : [];
  $('#dlg').innerHTML =
    `<h3>${esc(s.nom + ' ' + s.prenom)}</h3><div class="mu">${esc(s.mat)} · ${esc(s.classe)} · ${esc(s.parent || '—')} ${esc(s.tel || '')}</div>
<h4>Moyennes dans mes matières (${esc(s.classe)})</h4>${
      mats.length
        ? mats
            .map((m) => {
              const g = mm(s, m, S.per);
              return `<p>${esc(m)} : <b>${g == null ? '–' : D(g) + '/20'}</b> ${g != null ? '(' + apr(g) + ')' : ''}</p>`;
            })
            .join('')
        : '<p class="mu">Aucune matière déclarée pour cette classe.</p>'
    }
<h4>Assiduité</h4>${
      S.abs.filter((a) => a.sid === id).length
        ? S.abs
            .filter((a) => a.sid === id)
            .slice()
            .reverse()
            .map(
              (a) =>
                `<div>${fd(a.date)} · ${a.type}${a.cours ? ' · ' + esc(a.cours) : ''}${a.motif ? ' · ' + esc(a.motif) : ''}</div>`,
            )
            .join('')
        : '<p class="mu">Aucune absence.</p>'
    }
<div class="act"><button onclick="X()">Fermer</button><button class="p" onclick="X();location.hash='profnotes'">Saisir des notes</button></div>`;
  $('#dlg').showModal();
}
V.profedt = () => {
  const t = prT();
  if (!t) return profLost();
  const affs = t.affs || [];
  return `${edtReqProfCard()}<div class="cd"><h2>Mon emploi du temps — mes créneaux</h2>${
    affs.length
      ? `<div class="w"><table><tr><th>Jour<th>Horaires<th>Classe<th>Matière<th class="r">Durée<th></tr>${[
          ...affs,
        ]
          .sort(
            (a, b) =>
              (EDJ.indexOf(a.j) + 1 || 9) - (EDJ.indexOf(b.j) + 1 || 9) || a.hd.localeCompare(b.hd),
          )
          .map(
            (x) =>
              `<tr><td><b>${esc(x.j || '—')}</b><td>${x.hd ? esc(x.hd + ' – ' + x.hf) : '—'}<td>${esc(x.cl)}<td>${esc(x.mt || '—')}<td class="r">${x.h} h<td class="r"><button class="pbt" onclick="edtReqF('${esc(x.cl)}','${esc(x.j || '')}','${esc(x.hd || '')}','${esc(x.hf || '')}','${esc(x.mt || '')}')" title="Proposer un changement de créneau">Proposer un changement</button></tr>`,
          )
          .join(
            '',
          )}<tr><td colspan="5"><b>Total</b><td class="r"><b>${affs.reduce((s, x) => s + (+x.h || 0), 0)} h / semaine</b><td></tr></table></div><p class="mu">Vos créneaux sont validés automatiquement à la déclaration : conformes à l’emploi du temps de l’école et sans conflit avec les autres professeurs.</p>`
      : '<p class="mu">Aucun cours déclaré : ajoutez vos créneaux dans « Mon profil ».</p>'
  }</div>
${[...new Set(affs.map((x) => x.cl))]
  .map((cl) => {
    const E = (S.edt || {})[cl] || [];
    if (!E.length) return '';
    return `<div class="cd"><h2>Emploi du temps de ${esc(cl)}</h2><div class="w"><table><tr><th>Jour<th>Créneaux (horaire · matière)</tr>${EDJ.map(
      (j) => {
        const LX = E.filter((x) => x.j === j).sort((a, b) => a.hd.localeCompare(b.hd));
        return `<tr><td><b>${j}</b><td>${LX.length ? LX.map((x) => esc(x.hd + '–' + x.hf + ' · ' + x.mt)).join('<br>') : '–'}</tr>`;
      },
    ).join(
      '',
    )}</table></div><p class="mu">Emploi du temps géré par l’administration de l’école.</p></div>`;
  })
  .join('')}`;
};
V.proffin = () => {
  const t = prT();
  if (!t) return profLost();
  const K = t.id + '|',
    L = Object.keys(S.paie || {})
      .filter((k) => k.startsWith(K))
      .sort()
      .reverse()
      .map((k) => {
        const mo = k.slice(K.length),
          r = S.paie[k] || {},
          b = (t.type === 'Vacataire' ? t.base * (r.h || 0) : t.base) + (t.prime || 0),
          net = Math.max(0, b - (b * (S.ret.cnss + S.ret.its)) / 100 - (r.av || 0));
        return { mo, r, b, net };
      });
  return `<div class="kp"><div><b>${L.length}</b><span>Fiches de paie enregistrées</span></div><div><b>${L.length ? F(L[0].net) : '–'}</b><span>Dernier net calculé</span></div><div><b>${t.base ? F(t.base) : '–'}</b><span>Salaire de base${t.type === 'Vacataire' ? ' (par heure)' : ''}</span></div><div><b>${esc(t.type || '—')}</b><span>Statut</span></div></div>
<div class="cd"><h2>Mes produits digitaux (resources)</h2><p class="mu">Publiez vos cours, TD, sujets d’examens et épreuves dans les Resources de votre école — vous êtes le vendeur. La plateforme prélève 5 % sur chaque vente ; le net (95 %) est crédité au solde de l’école et vos ventes sont tracées à votre nom.</p><button class="p" onclick="pubF('${esc(t.id)}')">Publier un produit</button>${
    (S.mkt || []).some((x) => x.by === t.id)
      ? `<div class="w" style="margin-top:8px"><table><tr><th>Produit<th>Type<th class="r">Prix<th class="r">Ventes</tr>${(
          S.mkt || []
        )
          .filter((x) => x.by === t.id)
          .map((p) => {
            const vs = (S.mktSale || []).filter((y) => y.pid === p.id);
            return `<tr><td>${esc(p.titre)}<td>${esc(p.type)}<td class="r">${F(p.prix)}<td class="r">${vs.length} (${F(vs.reduce((a, y) => a + y.mt - y.com, 0))} net)</tr>`;
          })
          .join('')}</table></div>`
      : ''
  }</div>
<div class="cd"><h2>Mes fiches de paie</h2><p class="mu">Tout ce qui concerne votre rémunération est géré ici : ces fiches sont établies par l’administration de votre école (son espace « Personnel ») ; le net tient compte des retenues CNSS/ITS paramétrées par l’école. Contactez l’administration pour toute correction.</p>${L.length ? `<div class="w"><table><tr><th>Mois<th>Heures<th>Brut<th>Net à payer<th>Statut</tr>${L.map((x) => `<tr><td><b>${esc(x.mo)}</b><td>${t.type === 'Vacataire' ? x.r.h || 0 : '—'}<td>${F(x.b)}<td><b>${F(x.net)}</b><td>${x.r.st === 'Payé' ? '<span class="b b1">Payé — viré le ' + fd(x.r.payD || x.r.date) + ' · réf. ' + esc(x.r.payRef || '—') + '</span>' : '<span class="b b2">En préparation</span>'}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune fiche de paie pour le moment : elles apparaissent dès que l’administration de votre école en établit dans son espace « Personnel ».</p>'}</div>`;
};
V.profmoi = () => {
  const t = prT();
  if (!t) return profLost();
  return (
    PCMTL() +
    `<div class="cd"><h2>Mon profil professeur</h2><p class="mu">Votre matricule est attribué par le système : <b>${esc(t.pid || '—')}</b>. Vous pouvez modifier vos coordonnées, votre mot de passe et vos cours (créneaux jour, de … à …, conformes à l’emploi du temps de l’école) ; chaque modification est immédiatement visible par l’administration et enregistrée au journal de la plateforme.</p>
<div class="row"><label>Nom<input id="pmn" value="${esc(t.nom)}"></label><label>Prénoms<input id="pmp" value="${esc(t.prenom)}"></label></div>
<div class="row"><label>Téléphone<input id="pmt" value="${esc(t.tel || '')}"></label><label>E-mail<input id="pme" value="${esc((t.login && t.login.em) || t.email || '')}"></label><label>Identifiant de connexion<input id="pmu" value="${esc((t.login && t.login.ui) || '')}" placeholder="Ex. ksagbo"></label></div>
<h3>Mes cours : vos créneaux (jour, de … à …)</h3><div id="paffs">${(t.affs || []).map((x) => pAffRow(x.cl, x.mt, x.j, x.hd, x.hf)).join('')}</div><p><button onclick="pAffAdd()">+ Ajouter un cours</button></p>
<label>Nouveau mot de passe (laisser vide pour conserver)${PW('pmw', '6 caractères minimum')}</label>
<p id="pme2" class="d"></p><button class="p" onclick="pMoSave()">Enregistrer mes modifications</button></div>
<div class="cd"><h2>Mes informations d’origine</h2><p class="mu">Compte ${t.src === 'prof' ? 'créé par vous-même via le portail' : 'créé par l’administration de l’école'}${t.created ? ' le ' + fd(t.created) : ''}. En cas d’erreur sur votre matricule ou vos cours officiels, contactez l’administration : elle peut corriger votre profil.</p></div>`
  );
};
function pMoSave() {
  const t = prT();
  if (!t) return;
  const n = $('#pmn').value.trim(),
    p = $('#pmp').value.trim(),
    tel = $('#pmt').value.trim(),
    em = $('#pme').value.trim().toLowerCase(),
    w = $('#pmw').value,
    ui = $('#pmu') ? $('#pmu').value.trim().toLowerCase() : '',
    err = (m) => ($('#pme2').textContent = m);
  if (!n || !p) {
    err('Nom et prénoms requis.');
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
    err('E-mail invalide.');
    return;
  }
  if ((S.staff || []).some((x) => x.id !== t.id && x.login && x.login.em === em)) {
    err('Cet e-mail est déjà utilisé par un autre professeur de l’école.');
    return;
  }
  if (ui && (S.staff || []).some((x) => x.id !== t.id && x.login && x.login.ui === ui)) {
    err('Cet identifiant de connexion est déjà utilisé par un autre professeur de l’école.');
    return;
  }
  const affs = affsRead();
  if (!affs.length) {
    err('Ajoutez au moins un cours : classe, matière, jour et horaire.');
    return;
  }
  const mv = affsVerify(affs, S.edt, S.staff, t.id);
  if (mv) {
    err(mv);
    return;
  }
  const affs2 = affsW(affs);
  const oldEm = (t.login && t.login.em) || t.email || '';
  t.nom = n.toUpperCase();
  t.prenom = p;
  t.tel = tel;
  t.email = em;
  t.affs = affs2;
  t.poste = affs2.length ? affs2[0].mt : t.poste;
  t.login = t.login || {};
  t.login.ui = ui || t.login.ui || '';
  if (em !== oldEm && t.login) {
    t.login.em = em;
    t.login.ver = false;
  }
  if (w) {
    if (w.length < 6) {
      err('Mot de passe trop court (6 caractères minimum).');
      return;
    }
    t.login = t.login || {};
    t.login.em = em;
    t.login.ph = hsh(w);
  }
  save();
  lg(
    'professeur',
    'profil modifié',
    t.nom +
      ' ' +
      t.prenom +
      ' — coordonnées et cours mis à jour (' +
      affs.length +
      ' classe(s), ' +
      affs.reduce((s, x) => s + (+x.h || 0), 0) +
      ' h/semaine)',
    S.school,
    t.id,
  );
  go();
  alertDlg(
    'Profil mis à jour',
    'Vos modifications sont visibles immédiatement par l’administration de l’école.',
  );
}
/* ================= Cahier de texte numérique (connecté à l’emploi du temps) ================= */
const CDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  dayOf = (d) => CDAYS[new Date(d + 'T12:00:00').getDay()],
  ctPstart = () => {
    const y = (S.year || '').slice(0, 4),
      pi = cnPer().indexOf(S.per);
    if (pi > 0) return addD((S.ech || [])[pi - 1] || addD(y + '-10-31', (pi - 1) * 90), 1);
    return y + '-09-01';
  },
  ctProfOf = (cl, mt, j, hd, hf) =>
    (S.staff || []).find((t) =>
      (t.affs || []).some(
        (a) => a.cl === cl && a.mt === mt && a.j === j && a.hd <= hd && a.hf >= hf,
      ),
    ),
  ctFind = (cl, mt, d, hd) =>
    S.ct.find((x) => x.cl === cl && x.mt === mt && x.d === d && x.hd === hd),
  ctSlots = (d) =>
    Object.keys(S.edt || {}).flatMap((cl) =>
      (S.edt[cl] || [])
        .filter((x) => x.j === dayOf(d))
        .map((x) => ({ cl, j: x.j, hd: x.hd, hf: x.hf, mt: x.mt, sl: x.sl })),
    ),
  ctMySlots = (t, d) =>
    ctSlots(d).filter((sl) => {
      const p = ctProfOf(sl.cl, sl.mt, sl.j, sl.hd, sl.hf);
      return p && p.id === t.id;
    }),
  ctProgOf = (cl, mt) => ((S.prog || {})[cl] || {})[mt] || [],
  ctProgPct = (cl, mt) => {
    const P = ctProgOf(cl, mt);
    if (!P.length) return null;
    const u = [
      ...new Set(
        S.ct
          .filter(
            (x) =>
              x.cl === cl &&
              x.mt === mt &&
              x.st === 'd' &&
              x.etat === 'va' &&
              P.some((p) => p.t === x.ch),
          )
          .map((x) => x.ch),
      ),
    ];
    return { pct: Math.round((u.length / P.length) * 100), done: u.length, tot: P.length };
  },
  ctYearFrac = () => {
    const y = (S.year || '').slice(0, 4);
    const a = new Date(y + '-09-01T12:00:00'),
      b = new Date(+y + 1 + '-06-30T12:00:00'),
      t = new Date(today() + 'T12:00:00');
    return Math.max(0, Math.min(1, (t - a) / (b - a)));
  },
  ctEtatB = (e) =>
    e === 'va'
      ? '<span class="b b1">Validé</span>'
      : e === 'co'
        ? '<span class="b b2">Correction demandée</span>'
        : '<span class="b b3">À valider</span>',
  ctStB = (x) =>
    x.st === 'd'
      ? '<span class="b b1">Dispensé</span>'
      : x.st === 'n'
        ? '<span class="b b2">Non dispensé</span>'
        : '<span class="b b4">Reporté' + (x.rd ? ' au ' + fd(x.rd) : '') + '</span>',
  ctStDv = (dv) =>
    dv.st === 'fait'
      ? '<span class="b b1">Terminé</span>'
      : dv.lim < today()
        ? '<span class="b b2">Expiré</span>'
        : dv.lim <= addD(today(), 2)
          ? '<span class="b b3">Date limite proche</span>'
          : '<span class="b b5">À faire</span>',
  ctAud = (x) =>
    (x.au || [])
      .map((a2) => esc(a2.dt + ' ' + a2.hh + ' — ' + a2.par + ' : ' + a2.det))
      .join('<br>') || '—',
  ctManq14 = (t) => {
    const L = [];
    for (let i = 14; i >= 1; i--) {
      const d = addD(today(), -i);
      ctMySlots(t, d).forEach((sl) => {
        if (!ctFind(sl.cl, sl.mt, d, sl.hd)) L.push({ d, ...sl });
      });
    }
    return L;
  },
  ctNotifsProf = (t) => {
    const N = [],
      man = ctManq14(t),
      co = S.ct.filter((x) => x.prof === t.id && x.etat === 'co'),
      obs = S.ct.filter(
        (x) =>
          x.prof === t.id &&
          (x.obs || []).length &&
          (x.obs[x.obs.length - 1].dt || '') >= addD(today(), -30),
      ),
      dvNear = S.ct.filter(
        (x) =>
          x.prof === t.id &&
          (x.dv || []).some(
            (d) => d.st !== 'fait' && d.lim >= today() && d.lim <= addD(today(), 2),
          ),
      );
    if (co.length)
      N.push({
        b: 'b2',
        tx:
          co.length +
          ' compte rendu(s) à corriger — ' +
          (co[0].cl || '') +
          ' ' +
          (co[0].mt || '') +
          ' (' +
          fd(co[0].d) +
          ')',
      });
    if (man.length)
      N.push({
        b: 'b3',
        tx:
          man.length +
          ' cours non renseigné(s) ces 14 derniers jours (dont le ' +
          fd(man[0].d) +
          ')',
      });
    if (dvNear.length)
      N.push({ b: 'b3', tx: dvNear.length + ' devoir(s) avec date limite dans 2 jours ou moins' });
    if (obs.length)
      N.push({ b: 'b1', tx: 'Nouvelle(s) observation(s) du censeur sur vos compte rendus' });
    return N;
  },
  ctProfName = (id) => {
    const t = (S.staff || []).find((x) => x.id === id);
    return t ? t.nom + ' ' + t.prenom : '—';
  };

V.profct = () => {
  const t = prT();
  if (!t) return profLost();
  const auj = today(),
    off = (new Date(auj + 'T12:00:00').getDay() + 6) % 7,
    wk = [...Array(6)].map((_, i) => addD(auj, i - off));
  const aujSlots = ctMySlots(t, auj),
    N = ctNotifsProf(t),
    de = window.__cde || ctPstart(),
    a = window.__ca || auj;
  const mes = S.ct
    .filter((x) => x.prof === t.id && x.d >= de && x.d <= a)
    .sort((x, y) => y.d.localeCompare(x.d) || y.hd.localeCompare(x.hd));
  return `<h2 class="sec" style="margin-top:6px">Cahier de texte</h2><p class="mu">Vos cours proviennent automatiquement de l’emploi du temps de l’école : ouvrez un cours prévu pour renseigner la leçon dispensée, les devoirs et les supports. L’administration contrôle chaque compte rendu.</p>
<div class="kp"><div><b>${aujSlots.length}</b><span>Cours aujourd’hui</span></div><div><b class="${aujSlots.filter((x) => !ctFind(x.cl, x.mt, auj, x.hd)).length ? 'd' : 'ok'}">${aujSlots.filter((x) => !ctFind(x.cl, x.mt, auj, x.hd)).length}</b><span>À renseigner aujourd’hui</span></div><div><b>${mes.length}</b><span>Leçons enregistrées</span></div><div><b class="${S.ct.filter((x) => x.prof === t.id && x.etat === 'co').length ? 'd' : 'ok'}">${S.ct.filter((x) => x.prof === t.id && x.etat === 'co').length}</b><span>Corrections demandées</span></div></div>
${N.length ? `<div class="cd" style="border-left:5px solid #f4a83a"><h2>Notifications</h2>${N.map((n) => `<p><span class="b ${n.b}">!</span> ${esc(n.tx)}</p>`).join('')}</div>` : ''}
<div class="cd"><h2>Aujourd’hui — ${fd(auj)} (${dayOf(auj)})</h2>${
    aujSlots.length
      ? `<div class="w"><table><tr><th>Horaire<th>Classe<th>Matière<th>Salle<th>État<th></tr>${aujSlots
          .map((sl) => {
            const x = ctFind(sl.cl, sl.mt, auj, sl.hd),
              ro = x && x.etat === 'va';
            return `<tr><td><b>${sl.hd} – ${sl.hf}</b><td>${esc(sl.cl)}<td>${esc(sl.mt)}<td>${esc(sl.sl || '—')}${x ? `<td>${ctStB(x)} ${ctEtatB(x.etat)}<td class="r"><button onclick="ctOpen({id:'${x.id}',mode:'p'})">${ro ? 'Voir' : x.etat === 'co' ? 'Corriger' : 'Modifier'}</button>` : `<td><span class="b b5">Prévu — à renseigner</span><td class="r"><button class="p" onclick="ctOpen({mode:'p',new:{cl:'${esc(sl.cl)}',mt:'${esc(sl.mt)}',d:'${auj}',hd:'${sl.hd}',hf:'${sl.hf}',sl:'${esc(sl.sl || '')}'}})">Renseigner</button> <button onclick="ctOpen({mode:'p',new:{cl:'${esc(sl.cl)}',mt:'${esc(sl.mt)}',d:'${auj}',hd:'${sl.hd}',hf:'${sl.hf}',sl:'${esc(sl.sl || '')}',st:'n'}})">Non dispensé</button>`}`;
          })
          .join(
            '',
          )}</table></div><p class="mu">La salle et l’horaire proviennent de l’emploi du temps ; aucune double saisie : un même cours ne peut être renseigné qu’une seule fois, l’ouverture recharge le compte rendu existant.</p>`
      : '<p class="mu">Aucun cours prévu aujourd’hui dans votre emploi du temps.</p>'
  }</div>
<div class="cd"><h2>Ma semaine</h2><div style="overflow-x:auto"><table class="ctw"><tr>${wk.map((d) => `<th>${fd(d)}<br>${dayOf(d)}</th>`).join('')}</tr><tr>${wk
    .map((d) => {
      const sls = ctMySlots(t, d);
      return `<td>${
        sls.length
          ? sls
              .map((sl) => {
                const x = ctFind(sl.cl, sl.mt, d, sl.hd);
                const lab = x
                  ? ctStB(x) + ' ' + ctEtatB(x.etat)
                  : d < auj
                    ? '<span class="b b2">Non renseigné</span>'
                    : '<span class="b b5">À venir</span>';
                return `<div style="border:1px solid var(--bd);border-radius:8px;padding:6px;margin:3px 0;font-size:12.5px"><b>${sl.hd}–${sl.hf}</b> · ${esc(sl.cl)}<br>${esc(sl.mt)}${sl.sl ? ' · ' + esc(sl.sl) : ''}<br>${lab}${d >= auj && !x ? `<br><button style="margin-top:4px" onclick="ctOpen({mode:'p',new:{cl:'${esc(sl.cl)}',mt:'${esc(sl.mt)}',d:'${d}',hd:'${sl.hd}',hf:'${sl.hf}',sl:'${esc(sl.sl || '')}'}})">Renseigner</button>` : x ? `<br><button style="margin-top:4px" onclick="ctOpen({id:'${x.id}',mode:'p'})">${x.etat === 'va' ? 'Voir' : x.etat === 'co' ? 'Corriger' : 'Modifier'}</button>` : ''}</div>`;
              })
              .join('')
          : '<span class="mu" style="font-size:12px">—</span>'
      }</td>`;
    })
    .join('')}</tr></table></div></div>
<div class="cd"><h2>Historique de mes cours</h2><div class="row"><label>Du<input id="ctde" type="date" value="${de}" onchange="window.__cde=this.value;go()"></label><label>Au<input id="cta" type="date" value="${a}" onchange="window.__ca=this.value;go()"></label><button onclick="ctProfDoc(window.__cde||ctPstart(),window.__ca||today())">Imprimer mon cahier</button></div>
${mes.length ? `<div class="w"><table><tr><th>Date<th>Horaire<th>Classe<th>Matière<th>Chapitre / leçon<th>Statut<th>État<th></tr>${mes.map((x) => `<tr><td>${fd(x.d)}<td>${x.hd}–${x.hf}<td>${esc(x.cl)}<td>${esc(x.mt)}<td>${esc(x.ch || '—')}${x.titre ? ' — <b>' + esc(x.titre) + '</b>' : ''}<td>${ctStB(x)}<td>${ctEtatB(x.etat)}<td class="r"><button onclick="ctOpen({id:'${x.id}',mode:'p'})">${x.etat === 'va' ? 'Voir' : x.etat === 'co' ? 'Corriger' : 'Modifier'}</button></tr>`).join('')}</table></div>` : '<p class="mu">Aucune leçon enregistrée sur cette période.</p>'}</div>`;
};

function ctOpen(cfg) {
  window.__ct = cfg;
  const mode = cfg.mode,
    x = cfg.id ? S.ct.find((y) => y.id === cfg.id) : null,
    nw = x ? null : cfg.new || {};
  const cl = x ? x.cl : nw.cl,
    mt = x ? x.mt : nw.mt,
    d = x ? x.d : nw.d,
    hd = x ? x.hd : nw.hd,
    hf = x ? x.hf : nw.hf,
    sl = x ? x.sl : nw.sl || '',
    st0 = x ? x.st : nw.st || 'd';
  const P = ctProgOf(cl, mt),
    ro = !!x && mode === 'p' && x.etat === 'va',
    isAdm = mode === 'a';
  const dv = x ? x.dv || [] : [{ desc: '', lim: '' }];
  window.__ctpj = x ? [...(x.pj || [])] : [];
  $('#dlg').innerHTML =
    `<h3>Cahier de texte — ${esc(cl)} · ${esc(mt)}</h3><p class="mu">${fd(d)} (${dayOf(d)}) · ${hd} – ${hf}${sl ? ' · salle ' + esc(sl) : ''} · ${x ? esc(x.profNom || ctProfName(x.prof)) : 'cours prévu — enseignant : ' + esc(ctProfName((ctProfOf(cl, mt, dayOf(d), hd, hf) || {}).id))}${x ? ' · enregistré le ' + fd(x.cr) : ''}</p>
${isAdm && x ? `<p><span class="b ${x.st === 'd' ? 'b1' : 'b2'}">${x.st === 'd' ? 'Cours dispensé' : 'Cours non dispensé'}</span> ${ctEtatB(x.etat)}</p>` : ''}
${isAdm ? '' : `<div class="row"><label>Statut du cours<select id="ctst" ${ro ? 'disabled' : ''}><option value="d" ${st0 === 'd' ? 'selected' : ''}>Dispensé</option><option value="n" ${st0 === 'n' ? 'selected' : ''}>Non dispensé (motif)</option><option value="r" ${st0 === 'r' ? 'selected' : ''}>Reporté</option></select></label><label>Motif si non dispensé<input id="ctmnm" value="${esc(x ? x.mnm || '' : '')}" ${ro ? 'disabled' : ''} placeholder="Ex. jour férié, absence autorisée…"></label><label>Reporté au<input id="ctrd" type="date" value="${x ? x.rd || '' : ''}" ${ro ? 'disabled' : ''}></label></div>`}
<div class="row">${P.length ? `<label>Chapitre du programme<select id="ctsel" ${ro ? 'disabled' : ''}><option value="">— choisir un chapitre —</option>${P.map((c) => `<option ${x && x.ch === c.t ? 'selected' : ''}>${esc(c.t)}</option>`).join('')}</select></label>` : ''}<label>Chapitre (texte libre si hors programme)<input id="ctch" value="${esc(x && x.ch && !P.some((c) => c.t === x.ch) ? x.ch : '')}" ${ro ? 'disabled' : ''}></label></div>
<label>Titre de la leçon<input id="cttit" value="${esc(x ? x.titre || '' : '')}" ${ro ? 'disabled' : ''}></label>
<label>Contenu réellement enseigné<textarea id="ctcont" rows="4" ${ro ? 'disabled' : ''}>${esc(x ? x.cont || '' : '')}</textarea></label>
<div class="row"><label>Objectifs pédagogiques<textarea id="ctobj" rows="2" ${ro ? 'disabled' : ''}>${esc(x ? x.obj || '' : '')}</textarea></label><label>Pages du manuel étudiées<input id="ctpg" value="${esc(x ? x.pg || '' : '')}" ${ro ? 'disabled' : ''} placeholder="Ex. 45 à 48"></label></div>
<label>Exercices réalisés en classe<textarea id="ctex" rows="2" ${ro ? 'disabled' : ''}>${esc(x ? x.ex || '' : '')}</textarea></label>
<h4>Devoirs à faire à la maison</h4><div id="ctdv">${dv.map((y) => ctDvRow(y, ro)).join('')}</div><p><button type="button" onclick="ctDvAdd()" ${ro ? 'disabled' : ''}>+ Ajouter un devoir</button></p>
<h4>Documents et supports de cours (PDF, images — 1,5 Mo max.)</h4><div id="ctpjl">${(x ? x.pj || [] : []).map((f, i) => ctPjRow(f, i, ro)).join('')}</div><p><input type="file" id="ctf" accept=".pdf,image/*" style="max-width:280px" onchange="ctFileAdd(this)" ${ro ? 'disabled' : ''}></p>
${x ? `<p class="mu" style="font-size:12.5px"><b>Historique et traçabilité</b><br>${ctAud(x)}${(x.obs || []).length ? `<br><b>Observations du censeur</b><br>` + x.obs.map((o) => esc(o.dt + ' ' + o.hh + ' — ' + o.par + ' : ' + o.tx)).join('<br>') : ''}</p>` : ''}
<p id="cte" class="d"></p>
<div class="act">${ro || isAdm ? '' : `<button class="p" onclick="ctSave()">Enregistrer</button>`}${isAdm ? `<button onclick="ctObsPrompt('${x.id}')">Ajouter une observation</button>${x.etat !== 'va' ? `<button class="p" onclick="ctVal('${x.id}')">Valider le compte rendu</button> <button onclick="ctCorr('${x.id}')">Demander une correction</button>` : `<button onclick="ctCorr('${x.id}')">Redemander une correction</button>`}` : ''}<button onclick="X()">Fermer</button></div>`;
  $('#dlg').showModal();
}

function ctDvRow(y, ro) {
  return `<div class="row ctdvrow"><label>Devoir à faire<input class="dv-d" value="${esc(y.desc || '')}" ${ro ? 'disabled' : ''}></label><label>Date limite<input class="dv-l" type="date" value="${y.lim || ''}" ${ro ? 'disabled' : ''}></label><button type="button" onclick="this.closest('.ctdvrow').remove()" ${ro ? 'disabled' : ''}>✕</button></div>`;
}
function ctDvAdd() {
  $('#ctdv').insertAdjacentHTML('beforeend', ctDvRow({ desc: '', lim: '' }));
}
function ctPjRow(f, i, ro) {
  return `<div class="row"><span style="flex:1">${esc(f.nm)} <span class="mu" style="font-size:12px">(${Math.round((f.sz || 0) / 1024)} Ko)</span></span><a class="bt" href="${f.dat}" download="${esc(f.nm)}">Télécharger</a>${ro ? '' : `<button type="button" onclick="ctPjDel(${i})">✕</button>`}</div>`;
}
function ctPjDel(i) {
  window.__ctpj.splice(i, 1);
  renderCtPj();
}
function renderCtPj() {
  $('#ctpjl').innerHTML = (window.__ctpj || []).map((f, i) => ctPjRow(f, i)).join('');
}
function ctFileAdd(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  if (f.size > 1500000) {
    $('#cte').textContent = 'Fichier trop volumineux (maximum 1,5 Mo).';
    inp.value = '';
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    (window.__ctpj = window.__ctpj || []).push({
      nm: f.name,
      ty: f.type,
      dat: rd.result,
      sz: f.size,
    });
    renderCtPj();
  };
  rd.readAsDataURL(f);
}

function ctSave() {
  const c = window.__ct || {},
    x = c.id ? S.ct.find((y) => y.id === c.id) : null;
  if (!x && !c.new) return;
  const st = $('#ctst').value,
    mnm = $('#ctmnm').value.trim(),
    rd = $('#ctrd').value,
    ch = $('#ctsel') ? $('#ctsel').value : '',
    ch2 = $('#ctch').value.trim(),
    ti = $('#cttit').value.trim(),
    co = $('#ctcont').value.trim(),
    ob = $('#ctobj').value.trim(),
    pg = $('#ctpg').value.trim(),
    ex = $('#ctex').value.trim(),
    err = $('#cte');
  if (st === 'd' && (!ti || !co)) {
    err.textContent =
      'Renseignez au minimum le titre de la leçon et le contenu réellement enseigné.';
    return;
  }
  if (st === 'n' && !mnm) {
    err.textContent = 'Précisez le motif du cours non dispensé.';
    return;
  }
  if (st === 'r' && (!rd || rd < (x || c.new).d)) {
    err.textContent = 'La date de report doit être postérieure ou égale à la date du cours.';
    return;
  }
  const dvs = [...document.querySelectorAll('#ctdv .ctdvrow')]
    .map((r) => ({
      desc: r.querySelector('.dv-d').value.trim(),
      lim: r.querySelector('.dv-l').value,
    }))
    .filter((y) => y.desc);
  if (dvs.some((y) => !y.lim)) {
    err.textContent = 'Chaque devoir doit avoir une date limite.';
    return;
  }
  const t = prT(),
    now = new Date(),
    stamp = { dt: today(), hh: now.toTimeString().slice(0, 5) };
  if (x) {
    const det = st !== (x.st || 'd') ? 'statut et contenu mis à jour' : 'contenu mis à jour';
    Object.assign(x, {
      st,
      mnm,
      rd: st === 'r' ? rd : '',
      ch: ch || ch2,
      titre: ti,
      cont: co,
      obj: ob,
      pg,
      ex,
      dv: dvs,
      pj: [...(window.__ctpj || [])],
    });
    if (x.etat === 'co') x.etat = 'av';
    x.au = x.au || [];
    x.au.push({ ...stamp, par: t.nom + ' ' + t.prenom + ' (' + (t.pid || '') + ')', det });
    x.by = t.id;
    x.profNom = t.nom + ' ' + t.prenom;
    lg(
      'cahier de texte',
      'modification',
      (ti || 'compte rendu') + ' — ' + x.cl + ' · ' + x.mt + ' (' + fd(x.d) + ')',
      S.school,
      x.id,
    );
  } else {
    const nw = c.new,
      pro = ctProfOf(nw.cl, nw.mt, dayOf(nw.d), nw.hd, nw.hf) || t;
    const y = {
      id: 'c' + Date.now(),
      cl: nw.cl,
      mt: nw.mt,
      d: nw.d,
      j: dayOf(nw.d),
      hd: nw.hd,
      hf: nw.hf,
      sl: nw.sl,
      prof: pro.id,
      profNom: pro.nom + ' ' + pro.prenom,
      st,
      mnm,
      rd: st === 'r' ? rd : '',
      ch: ch || ch2,
      titre: ti,
      cont: co,
      obj: ob,
      pg,
      ex,
      dv: dvs,
      pj: [...(window.__ctpj || [])],
      etat: 'av',
      obs: [],
      au: [
        {
          ...stamp,
          par: t.nom + ' ' + t.prenom + ' (' + (t.pid || '') + ')',
          det: 'compte rendu créé',
        },
      ],
      cr: today(),
      by: t.id,
    };
    S.ct.push(y);
    lg(
      'cahier de texte',
      'enregistrement',
      (st === 'd' ? ti || 'leçon' : 'cours non dispensé') +
        ' — ' +
        nw.cl +
        ' · ' +
        nw.mt +
        ' (' +
        fd(nw.d) +
        ' ' +
        nw.hd +
        '–' +
        nw.hf +
        ')' +
        (dvs.length ? ' · ' + dvs.length + ' devoir(s)' : '') +
        ' — en attente de validation',
      S.school,
      y.id,
    );
  }
  save();
  X();
  go();
}

function ctProfDoc(de, a) {
  const t = prT(),
    L = S.ct
      .filter((x) => x.prof === t.id && x.d >= de && x.d <= a)
      .sort((x, y) => x.d.localeCompare(y.d) || x.hd.localeCompare(y.hd));
  $('#dlg').innerHTML =
    `${docShell('CAHIER DE TEXTE — ' + t.nom + ' ' + t.prenom, 'CT-' + (t.pid || '').replace(/[^\w]+/g, '-').toUpperCase())}<p style="font-size:13px">Période : ${fd(de)} au ${fd(a)} · Année scolaire ${esc(S.year)} · Matricule ${esc(t.pid || '—')}</p><table class="ctdoc"><tr><th>Date<th>Horaire<th>Classe<th>Matière<th>Chapitre / leçon<th>Contenu<th>Devoirs<th>Statut</tr>${L.length ? L.map((x) => `<tr><td>${fd(x.d)}<td>${x.hd}–${x.hf}<td>${esc(x.cl)}<td>${esc(x.mt)}<td>${esc(x.ch || '—')}${x.titre ? '<br><b>' + esc(x.titre) + '</b>' : ''}<td>${esc((x.cont || '').slice(0, 180))}${x.obj ? '<br><i>Objectifs : ' + esc(x.obj.slice(0, 90)) + '</i>' : ''}${x.pg ? '<br><i>Manuel : p. ' + esc(x.pg) + '</i>' : ''}<td>${(x.dv || []).map((y) => esc(y.desc) + '<br><i>limite : ' + fd(y.lim) + '</i>').join('<br>') || '–'}<td>${x.st === 'd' ? 'Dispensé' : x.st === 'n' ? 'Non dispensé' : 'Reporté'} · ${x.etat === 'va' ? 'validé' : x.etat === 'co' ? 'à corriger' : 'à valider'}</tr>`).join('') : '<tr><td colspan="8">Aucune leçon enregistrée sur cette période.</tr>'}</table>${docFoot('L’enseignant', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer / PDF</button></div>`;
  $('#dlg').showModal();
}
