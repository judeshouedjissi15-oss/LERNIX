/* ÉTAPE 7 — Vues du noyau LERNIX : Cahier de texte — direction (censeur / directeur). */
/* ================= Cahier de texte — direction (censeur / directeur) ================= */
let CTAB = 'c',
  CTFL = { pr: '', cl: '', mt: '', et: '', de: '', a: '' };
function ctF(k, v) {
  CTFL[k] = v;
  go();
}
V.cahier = () => {
  const de = CTFL.de || ctPstart(),
    a = CTFL.a || today();
  const L = S.ct
    .filter(
      (x) =>
        (!CTFL.pr || x.prof === CTFL.pr) &&
        (!CTFL.cl || x.cl === CTFL.cl) &&
        (!CTFL.mt || x.mt === CTFL.mt) &&
        (!CTFL.et || x.etat === CTFL.et) &&
        x.d >= de &&
        x.d <= a,
    )
    .sort((x, y) => y.d.localeCompare(x.d) || y.hd.localeCompare(x.hd));
  const per = [
    ...Array(
      Math.max(1, Math.round((new Date(a + 'T12:00:00') - new Date(de + 'T12:00:00')) / 864e5)) + 1,
    ),
  ]
    .map((_, i) => addD(de, i))
    .filter((d) => d <= today());
  let prog = 0,
    dis = 0,
    nd = 0;
  const manq = [];
  per.forEach((d) =>
    ctSlots(d).forEach((sl) => {
      prog++;
      const x = ctFind(sl.cl, sl.mt, d, sl.hd);
      if (x) {
        x.st === 'd' ? dis++ : nd++;
      } else if (
        d >= addD(today(), -30) &&
        (!CTFL.pr || (ctProfOf(sl.cl, sl.mt, sl.j, sl.hd, sl.hf) || {}).id === CTFL.pr) &&
        (!CTFL.cl || sl.cl === CTFL.cl) &&
        (!CTFL.mt || sl.mt === CTFL.mt)
      ) {
        const p = ctProfOf(sl.cl, sl.mt, sl.j, sl.hd, sl.hf);
        manq.push({ d, sl, pr: p ? p.nom + ' ' + p.prenom : '—' });
      }
    }),
  );
  const av = S.ct.filter((x) => x.etat === 'av').length,
    clsL = (S.classes || []).filter((x) => !x.off && x.yr === S.year),
    profs = (S.staff || []).filter((t) => (t.affs || []).length);
  return `<h2 class="sec" style="margin-top:6px">Cahier de texte numérique</h2><p class="mu">Contrôle pédagogique des cours dispensés, connecté à l’emploi du temps de l’école : chaque compte rendu d’enseignant arrive ici « à valider », avec l’historique complet des modifications.</p>
<div class="row" style="gap:8px"><button class="${CTAB === 'c' ? 'p' : ''}" onclick="CTAB='c';go()">Contrôle des cours</button><button class="${CTAB === 's' ? 'p' : ''}" onclick="CTAB='s';go()">Supervision (direction)</button></div>
${
  CTAB === 'c'
    ? `
<div class="kp"><div><b class="${av ? 'd' : 'ok'}">${av}</b><span>À valider</span></div><div><b>${dis}</b><span>Dispensés (période)</span></div><div><b>${nd}</b><span>Non dispensés / reportés</span></div><div><b class="${manq.length ? 'd' : ''}">${manq.length}</b><span>Non renseignés (30 derniers jours)</span></div><div><b>${S.ct.length}</b><span>Compte rendus au total</span></div></div>
<div class="cd"><div class="row"><label>Du<input type="date" value="${de}" onchange="ctF('de',this.value)"></label><label>Au<input type="date" value="${a}" onchange="ctF('a',this.value)"></label><label>Enseignant<select onchange="ctF('pr',this.value)"><option value="">Tous</option>${profs.map((t) => `<option value="${t.id}" ${CTFL.pr === t.id ? 'selected' : ''}>${esc(t.nom + ' ' + t.prenom)}</option>`).join('')}</select></label><label>Classe<select onchange="ctF('cl',this.value)"><option value="">Toutes</option>${clsL.map((c) => `<option ${CTFL.cl === c.name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>Matière<select onchange="ctF('mt',this.value)"><option value="">Toutes</option>${[
        ...new Set(S.ct.map((x) => x.mt)),
      ]
        .sort()
        .map((m) => `<option ${CTFL.mt === m ? 'selected' : ''}>${esc(m)}</option>`)
        .join(
          '',
        )}</select></label><label>État<select onchange="ctF('et',this.value)"><option value="">Tous</option><option value="av" ${CTFL.et === 'av' ? 'selected' : ''}>À valider</option><option value="va" ${CTFL.et === 'va' ? 'selected' : ''}>Validé</option><option value="co" ${CTFL.et === 'co' ? 'selected' : ''}>Correction demandée</option></select></label></div>
${L.length ? `<div class="w"><table><tr><th>Date<th>Horaire<th>Classe<th>Matière<th>Enseignant<th>Statut<th>État<th>Devoirs<th></tr>${L.map((x) => `<tr><td>${fd(x.d)}<td>${x.hd}–${x.hf}<td>${esc(x.cl)}<td>${esc(x.mt)}<td>${esc(x.profNom || ctProfName(x.prof))}<td>${ctStB(x)}<td>${ctEtatB(x.etat)}<td>${(x.dv || []).length || '—'}${(x.pj || []).length ? ' · ' + x.pj.length + ' doc(s)' : ''}<td class="r"><button onclick="ctOpen({id:'${x.id}',mode:'a'})">Ouvrir</button></tr>`).join('')}</table></div>` : '<p class="mu">Aucun compte rendu pour ces filtres.</p>'}</div>
<div class="cd"><h2>Cours non renseignés (programmés mais sans compte rendu)</h2>${
        manq.length
          ? `<div class="w"><table><tr><th>Date<th>Horaire<th>Classe<th>Matière<th>Enseignant<th></tr>${manq
              .slice(0, 60)
              .map(
                (m) =>
                  `<tr><td>${fd(m.d)}<td>${m.sl.hd}–${m.sl.hf}<td>${esc(m.sl.cl)}<td>${esc(m.sl.mt)}<td>${esc(m.pr)}<td class="r"><span class="b b2">À faire suivre</span></tr>`,
              )
              .join(
                '',
              )}${manq.length > 60 ? `<tr><td colspan="6" class="mu">… ${manq.length - 60} autres</tr>` : ''}</table></div><p><button onclick="ctRelance()">Relancer les enseignants concernés</button></p><p class="mu">La relance est enregistrée au journal de la plateforme ; les enseignants voient l’alerte dans leur espace « Cahier de texte ».</p>`
          : '<p class="mu">Aucun cours non renseigné : tous les cours programmés de la période ont leur compte rendu.</p>'
      }</div>
<div class="cd"><h2>Impression et exportation</h2><div class="row"><button onclick="ctDocPick('cl')">Imprimer par classe</button><button onclick="ctDocPick('mt')">Imprimer par matière</button><button onclick="ctDocPick('pr')">Imprimer par enseignant</button></div><p class="mu">Le document s’imprime (ou s’enregistre en PDF depuis l’impression du navigateur) avec l’en-tête de l’école, la période choisie et les signatures. L’archivage est assuré par année scolaire : chaque année garde ses données dans son espace.</p></div>`
    : `<div class="cd"><h2>Supervision générale — ${fd(de)} au ${fd(a)}</h2><div class="row"><label>Du<input type="date" value="${de}" onchange="ctF('de',this.value)"></label><label>Au<input type="date" value="${a}" onchange="ctF('a',this.value)"></label></div><div class="kp"><div><b>${prog}</b><span>Cours programmés</span></div><div><b>${dis}</b><span>Dispensés</span></div><div><b>${nd}</b><span>Non dispensés / reportés</span></div><div><b class="${manq.length ? 'd' : ''}">${manq.length}</b><span>Non renseignés</span></div><div><b class="${av ? 'd' : ''}">${av}</b><span>À valider</span></div></div>
<div style="overflow-x:auto"><table class="ctw"><tr><th>Classe</th>${[...new Set((S.classes || []).flatMap((c) => Object.keys((S.prog || {})[c.name] || {})))].map((mt) => `<th>${esc(mt)}</th>`).join('')}</tr>${
        clsL
          .map((c) => {
            const mts = Object.keys((S.prog || {})[c.name] || {});
            if (!mts.length) return '';
            return `<tr><td><b>${esc(c.name)}</b></td>${[
              ...new Set(
                (S.classes || []).flatMap((c2) => Object.keys((S.prog || {})[c2.name] || {})),
              ),
            ]
              .map((mt) => {
                const p = ctProgPct(c.name, mt);
                return `<td>${p ? `<div class="bar"><span style="width:${p.pct}%"></span></div><small class="mu">${p.done}/${p.tot} · ${p.pct} %</small>` : '<span class="mu">—</span>'}</td>`;
              })
              .join('')}</tr>`;
          })
          .join('') ||
        '<tr><td colspan="2" class="mu">Aucun programme configuré : voir la page « Programmes ».</td></tr>'
      }</table></div><p class="mu">Progression = chapitres validés par le censeur / chapitres du programme officiel configuré par l’établissement.</p></div>
<div class="cd"><h2>Activités pédagogiques des enseignants</h2>${
        profs.length
          ? `<div class="w"><table><tr><th>Enseignant<th>Cours renseignés (période)<th>Validés<th>À valider<th>Corrections demandées<th>Devoirs donnés<th>Dernière saisie</tr>${profs
              .map((t) => {
                const l = S.ct.filter((x) => x.prof === t.id && x.d >= de && x.d <= a);
                return `<tr><td>${esc(t.nom + ' ' + t.prenom)}<td>${l.length}<td>${l.filter((x) => x.etat === 'va').length}<td>${l.filter((x) => x.etat === 'av').length}<td>${l.filter((x) => x.etat === 'co').length}<td>${l.reduce((s, x) => s + (x.dv || []).length, 0)}<td>${
                  l.length
                    ? fd(
                        l
                          .map((x) => x.d)
                          .sort()
                          .slice(-1)[0],
                      )
                    : '—'
                }</tr>`;
              })
              .join('')}</table></div>`
          : '<p class="mu">Aucun enseignant avec des cours affectés.</p>'
      }</div>`
}`;
};

function ctRelance() {
  const profs = {};
  for (let i = 1; i <= 30; i++) {
    const d = addD(today(), -i);
    ctSlots(d).forEach((sl) => {
      if (!ctFind(sl.cl, sl.mt, d, sl.hd)) {
        const p = ctProfOf(sl.cl, sl.mt, sl.j, sl.hd, sl.hf);
        if (p) profs[p.id] = { nom: p.nom + ' ' + p.prenom, n: (profs[p.id] || { n: 0 }).n + 1 };
      }
    });
  }
  const K = Object.keys(profs);
  K.forEach((id) =>
    lg(
      'cahier de texte',
      'relance',
      'Rappel envoyé à ' +
        profs[id].nom +
        ' : ' +
        profs[id].n +
        ' cours non renseigné(s) (30 derniers jours)',
      S.school,
      id,
    ),
  );
  X();
  alertDlg(
    'Relance enregistrée',
    K.length
      ? 'Les enseignants concernés (' +
          K.length +
          ') verront l’alerte dans leur espace « Cahier de texte » : cours non renseignés ces 14 derniers jours. Chaque rappel est au journal de la plateforme.'
      : 'Aucun enseignant concerné : tous les cours des 30 derniers jours sont renseignés.',
  );
}

function ctObsPrompt(id, co) {
  const x = S.ct.find((y) => y.id === id);
  if (!x) return;
  $('#dlg').innerHTML =
    `<h3>${co ? 'Demander une correction' : 'Observation du censeur'}</h3><p class="mu">${esc(x.cl)} · ${esc(x.mt)} — ${fd(x.d)} · enseignant : ${esc(x.profNom || ctProfName(x.prof))}</p><label>${co ? 'Correction attendue (précisez ce qui doit être corrigé — l’enseignant en sera notifié)' : 'Observation (visible par l’enseignant)'}<textarea id="obtx" rows="3"></textarea></label><p id="obe" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="ctObsAdd('${id}',${!!co})">${co ? 'Envoyer la demande' : 'Ajouter l’observation'}</button></div>`;
  $('#dlg').showModal();
}
function ctObsAdd(id, co) {
  const x = S.ct.find((y) => y.id === id),
    tx = $('#obtx').value.trim();
  if (!tx) {
    $('#obe').textContent = 'Saisissez le texte de l’observation.';
    return;
  }
  const now = new Date(),
    stamp = {
      dt: today(),
      hh: now.toTimeString().slice(0, 5),
      par: 'Administration de l’école',
      tx,
    };
  x.obs = x.obs || [];
  x.obs.push(stamp);
  if (co) {
    x.etat = 'co';
    x.au = x.au || [];
    x.au.push({ dt: stamp.dt, hh: stamp.hh, par: stamp.par, det: 'correction demandée' });
  }
  save();
  lg(
    'cahier de texte',
    co ? 'correction demandée' : 'observation',
    (co ? 'Correction demandée — ' : 'Observation — ') + x.cl + ' · ' + x.mt + ' (' + fd(x.d) + ')',
    S.school,
    id,
  );
  X();
  go();
}
function ctVal(id) {
  const x = S.ct.find((y) => y.id === id),
    now = new Date();
  x.etat = 'va';
  x.au = x.au || [];
  x.au.push({
    dt: today(),
    hh: now.toTimeString().slice(0, 5),
    par: 'Administration de l’école',
    det: 'compte rendu validé',
  });
  save();
  try {
    const dvs2 = x.dvs || x.dv || [];
    if (dvs2.length)
      notifyParents(ses, {
        type: 'devoir',
        cl: x.cl,
        sub: x.id,
        titre: 'Nouveau(x) devoir(s) — ' + (x.mt || ''),
        corps:
          dvs2
            .map(function (d2) {
              return d2.desc + (d2.lim ? ' (à rendre pour le ' + d2.lim + ')' : '');
            })
            .join(' · ') +
          ' — classe ' +
          x.cl,
        lien: 'par',
      });
  } catch (e) {}
  lg(
    'cahier de texte',
    'validation',
    'Compte rendu validé — ' +
      x.cl +
      ' · ' +
      x.mt +
      ' (' +
      fd(x.d) +
      ') — enseignant ' +
      esc(x.profNom || ''),
    S.school,
    id,
  );
  X();
  go();
}

function ctMtOpts(cl) {
  const s = new Set();
  ((S.edt || {})[cl] || []).forEach((x) => x.mt && s.add(x.mt));
  (S.ct || []).filter((x) => x.cl === cl).forEach((x) => x.mt && s.add(x.mt));
  if (!s.size) {
    ((S.matCls && S.matCls[cl]) || []).forEach((x) => s.add(Array.isArray(x) ? x[0] : x));
  }
  return (
    [...s]
      .sort()
      .map((m) => `<option>${esc(m)}</option>`)
      .join('') || '<option value="">(aucune matière dispensée dans cette classe)</option>'
  );
}
function ctMtSel(cl) {
  $('#dok').innerHTML = ctMtOpts(cl);
}
function ctDocPick(kind) {
  const clsL = (S.classes || []).filter((x) => !x.off && x.yr === S.year),
    profs = (S.staff || []).filter((t) => (t.affs || []).length);
  const opts =
    kind === 'cl'
      ? clsL.map((c) => `<option>${esc(c.name)}</option>`).join('')
      : kind === 'mt'
        ? ''
        : profs
            .map((t) => `<option value="${t.id}">${esc(t.nom + ' ' + t.prenom)}</option>`)
            .join('');
  $('#dlg').innerHTML =
    `<h3>Imprimer le cahier de texte</h3>${kind === 'mt' ? `<label>Classe — toutes les classes de l’école apparaissent, sélectionnez-en une<select id="dokcl" onchange="ctMtSel(this.value)">${clsL.map((c) => `<option>${esc(c.name)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label><label>Matière — seules les matières dispensées dans cette classe apparaissent (emploi du temps et compte rendus)<select id="dok">${ctMtOpts(clsL.length ? clsL[0].name : '')}</select></label>` : `<label>${kind === 'cl' ? 'Classe' : 'Enseignant'}<select id="dok">${opts || '<option value="">(aucune donnée)</option>'}</select></label>`}<div class="row"><label>Du<input id="dode" type="date" value="${ctPstart()}"></label><label>Au<input id="doa" type="date" value="${today()}"></label></div><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="ctDocAdmin('${kind}')">Préparer le document</button></div>`;
  $('#dlg').showModal();
}
function ctDocAdmin(kind) {
  const cl = kind === 'mt' ? $('#dokcl').value : '',
    mt = kind === 'mt' ? $('#dok').value : '',
    key = kind === 'mt' ? cl + ' · ' + mt : $('#dok').value,
    de = $('#dode').value,
    a = $('#doa').value;
  const L = S.ct
    .filter(
      (x) =>
        x.d >= de &&
        x.d <= a &&
        (kind === 'cl'
          ? x.cl === key
          : kind === 'mt'
            ? x.cl === cl && x.mt === mt
            : x.prof === key),
    )
    .sort((x, y) => x.d.localeCompare(y.d) || x.hd.localeCompare(y.hd));
  const ttl =
    'CAHIER DE TEXTE — ' +
    (kind === 'cl' ? 'CLASSE ' : kind === 'mt' ? 'MATIÈRE ' : '') +
    key.toUpperCase();
  $('#dlg').innerHTML = `${docShell(
    ttl,
    'CT-' +
      key
        .replace(/[^\w]+/g, '-')
        .toUpperCase()
        .slice(0, 14),
  )}<p style="font-size:13px">Période : ${fd(de)} au ${fd(a)} · Année scolaire ${esc(S.year)} · Établissement : ${esc(S.school)}${kind === 'mt' ? ' · Classe ' + esc(cl) : ''}</p><table class="ctdoc"><tr><th>Date<th>Horaire<th>Classe<th>Matière<th>Enseignant<th>Chapitre / leçon<th>Contenu<th>Devoirs<th>Statut</tr>${L.length ? L.map((x) => `<tr><td>${fd(x.d)}<td>${x.hd}–${x.hf}<td>${esc(x.cl)}<td>${esc(x.mt)}<td>${esc(x.profNom || ctProfName(x.prof))}<td>${esc(x.ch || '—')}${x.titre ? '<br><b>' + esc(x.titre) + '</b>' : ''}<td>${esc((x.cont || '').slice(0, 160))}${x.pg ? '<br><i>Manuel : p. ' + esc(x.pg) + '</i>' : ''}<td>${(x.dv || []).map((y) => esc(y.desc) + '<br><i>limite : ' + fd(y.lim) + '</i>').join('<br>') || '–'}<td>${x.st === 'd' ? 'Dispensé' : x.st === 'n' ? 'Non dispensé' + (x.mnm ? ' (' + esc(x.mnm) + ')' : '') : 'Reporté'} · ${x.etat === 'va' ? 'validé' : x.etat === 'co' ? 'à corriger' : 'à valider'}</tr>`).join('') : '<tr><td colspan="9">Aucune leçon enregistrée sur cette période.</tr>'}</table>${docFoot('Le censeur', 'Le chef d’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer / PDF</button></div>`;
  $('#dlg').showModal();
}

/* ================= Programmes officiels et progression ================= */
let PROGCL = '';
V.prog = () => {
  const clsL = (S.classes || []).filter((x) => !x.off && x.yr === S.year);
  if (!PROGCL || !clsL.some((c) => c.name === PROGCL)) PROGCL = (clsL[0] || {}).name || '';
  const c = clsL.find((x) => x.name === PROGCL),
    mts = c
      ? S.matCls && S.matCls[c.name] && S.matCls[c.name].length
        ? S.matCls[c.name].map((x) => (Array.isArray(x) ? x[0] : x))
        : sbFor(c.name).map((x) => (Array.isArray(x) ? x[0] : x))
      : [];
  const att = Math.round(ctYearFrac() * 100);
  return `<h2 class="sec" style="margin-top:6px">Programmes et progression pédagogique</h2><p class="mu">Configurez le programme officiel de chaque matière (chapitres prévus et heures associées). Ne sont jamais inventés par la plateforme : le programme est saisi ou importé par l’établissement. La progression se calcule sur les chapitres validés dans le cahier de texte.</p>
<div class="cd"><div class="row"><label>Classe<select onchange="PROGCL=this.value;go()">${clsL.map((x) => `<option ${x.name === PROGCL ? 'selected' : ''}>${esc(x.name)}</option>`).join('') || '<option value="">(aucune classe)</option>'}</select></label><button onclick="$('#progf').click()">Importer un programme (JSON)</button><input type="file" id="progf" accept=".json,application/json" style="display:none" onchange="progImp(this)"></div>
<p class="mu">Progression attendue à ce jour (proportion de l’année écoulée, du 1<sup>er</sup> septembre au 30 juin) : <b>${att} %</b>. Un chapitre enseigné doit avoir un compte rendu <b>validé</b> par le censeur pour compter.</p>
${
  c
    ? mts
        .map((mt) => {
          const P = ctProgOf(c.name, mt),
            p = ctProgPct(c.name, mt);
          return `<div style="border:1px solid var(--bd);border-radius:10px;padding:10px;margin:10px 0"><div class="row" style="justify-content:space-between"><b>${esc(mt)}</b>${p ? `<span><div class="bar"><span style="width:${p.pct}%"></span></div><small class="mu">${p.done}/${p.tot} chapitres · ${p.pct} %${p.pct < att - 15 ? ' — <span class="b b2">retard</span>' : ''}</small></span>` : '<span class="mu">Programme non configuré</span>'}</div>
<label style="margin-top:6px">Chapitres du programme (une ligne par chapitre — format « Titre | heures »)<textarea id="pg_${esc(mt).replace(/[^\w]/g, '_')}" rows="4" placeholder="Chapitre 1 : Les nombres décimaux | 8&#10;Chapitre 2 : Les fractions | 6">${esc(P.map((x) => x.t + (x.h ? ' | ' + x.h : '')).join('\n'))}</textarea></label><p><button onclick="progSave('${esc(c.name)}','${esc(mt)}')">Enregistrer le programme de ${esc(mt)}</button></p></div>`;
        })
        .join('') ||
      '<p class="mu">Aucune matière définie pour cette classe : configurez les matières dans « Classes ».</p>'
    : '<p class="mu">Créez d’abord des classes.</p>'
}</div>
<div class="cd"><h2>Comparaison de la progression des classes</h2><div style="overflow-x:auto"><table class="ctw"><tr><th>Matière</th>${clsL
    .filter((c) => Object.keys((S.prog || {})[c.name] || {}).length)
    .map((c) => `<th>${esc(c.name)}</th>`)
    .join('')}</tr>${
    [...new Set(clsL.flatMap((c) => Object.keys((S.prog || {})[c.name] || {})))]
      .map(
        (mt) =>
          `<tr><td><b>${esc(mt)}</b></td>${clsL
            .filter((c) => Object.keys((S.prog || {})[c.name] || {}).length)
            .map((c) => {
              const p = ctProgPct(c.name, mt);
              return `<td>${p ? `<div class="bar"><span style="width:${p.pct}%"></span></div><small class="mu">${p.pct} %${p.pct < att - 15 ? ' <span class="b b2">retard</span>' : ''}</small>` : '<span class="mu">—</span>'}</td>`;
            })
            .join('')}</tr>`,
      )
      .join('') ||
    '<tr><td colspan="2" class="mu">Aucun programme configuré pour le moment.</td></tr>'
  }</table></div><p class="mu">Seules les classes disposant d’un programme configuré apparaissent. Le marqueur « retard » s’allume quand la progression validée est inférieure de plus de 15 points à la proportion d’année écoulée (${att} %).</p></div>`;
};
function progSave(cl, mt) {
  const ta = $('#pg_' + mt.replace(/[^\w]/g, '_')),
    v = ta.value.trim();
  const arr = v
    ? v
        .split('\n')
        .map((l) => {
          const p = l.split('|');
          return { t: p[0].trim(), h: p[1] ? +p[1].trim() || 0 : 0 };
        })
        .filter((x) => x.t)
    : [];
  S.prog[cl] = S.prog[cl] || {};
  if (arr.length) S.prog[cl][mt] = arr;
  else {
    delete S.prog[cl][mt];
    if (!Object.keys(S.prog[cl]).length) delete S.prog[cl];
  }
  save();
  lg(
    'programmes',
    'configuration',
    'Programme de ' + cl + ' · ' + mt + ' : ' + arr.length + ' chapitre(s)',
    S.school,
  );
  go();
  alertDlg(
    'Programme enregistré',
    mt + ' — ' + cl + ' : ' + arr.length + ' chapitre(s) configuré(s).',
  );
}
function progImp(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const o = JSON.parse(rd.result);
      let n = 0,
        k = 0;
      Object.keys(o).forEach((cl) => {
        Object.keys(o[cl] || {}).forEach((mt) => {
          const arr = (Array.isArray(o[cl][mt]) ? o[cl][mt] : []).filter((x) => x && x.t);
          if (arr.length) {
            S.prog[cl] = S.prog[cl] || {};
            S.prog[cl][mt] = arr.map((x) => ({ t: String(x.t), h: +x.h || 0 }));
            n++;
            k += arr.length;
          }
        });
      });
      save();
      lg(
        'programmes',
        'import',
        'Import de programmes : ' + n + ' matière(s), ' + k + ' chapitre(s)',
        S.school,
      );
      alertDlg(
        'Import terminé',
        n
          ? 'Programmes importés pour ' + n + ' matière(s) : ' + k + ' chapitres.'
          : 'Aucun programme valide trouvé (format attendu : {"6ème":{"Mathématiques":[{"t":"Chapitre 1 : …","h":8}]}}).',
      );
      go();
    } catch (e) {
      alertDlg('Import impossible', 'Le fichier n’est pas un JSON valide.');
    }
  };
  rd.readAsText(f);
}

/* ================= Cahier de texte — espace élève et parent (lecture seule) ================= */
function ctEleve(s) {
  const lecs = S.ct
      .filter((x) => x.cl === s.classe && x.st === 'd')
      .sort((a, b) => b.d.localeCompare(a.d)),
    dvs = [];
  lecs.forEach((x) =>
    (x.dv || []).forEach((y) => {
      if (y.st !== 'fait') dvs.push({ mt: x.mt, desc: y.desc, lim: y.lim, pj: x.pj || [] });
    }),
  );
  dvs.sort((a, b) => a.lim.localeCompare(b.lim));
  const absd = [
      ...new Set(
        S.abs.filter((a2) => a2.sid === s.id && a2.type === 'Absence').map((a2) => a2.date),
      ),
    ],
    manq = lecs.filter((x) => absd.includes(x.d)).slice(0, 10),
    docs = lecs.flatMap((x) => (x.pj || []).map((f) => ({ ...f, x }))).slice(0, 10),
    ann = lecs.filter((x) => x.st !== 'd').slice(0, 6);
  return `<div class="cd"><h2>Cahier de texte — ${esc(s.classe)}</h2>
<h3>Devoirs à faire</h3>${
    dvs.length
      ? `<div class="w"><table><tr><th>Matière<th>Devoir<th>Date limite<th>Statut<th>Documents</tr>${dvs
          .slice(0, 20)
          .map(
            (y) =>
              `<tr><td>${esc(y.mt)}<td>${esc(y.desc)}<td>${fd(y.lim)}<td>${ctStDv(y)}<td>${y.pj.length ? '<span class="b b5">voir la leçon</span>' : '—'}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucun devoir à faire pour le moment.</p>'
  }
<h3>Leçons déjà étudiées</h3>${
    lecs.length
      ? `<div class="w"><table><tr><th>Date<th>Matière<th>Chapitre / leçon<th>Contenu travaillé</tr>${lecs
          .slice(0, 15)
          .map(
            (x) =>
              `<tr><td>${fd(x.d)}<td>${esc(x.mt)}<td>${esc(x.ch || '—')}${x.titre ? ' — <b>' + esc(x.titre) + '</b>' : ''}<td>${esc((x.cont || '').slice(0, 120))}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucune leçon enregistrée pour cette classe.</p>'
  }
<h3>Documents et supports autorisés</h3>${docs.length ? `<div class="row">${docs.map((f) => `<a class="bt" href="${f.dat}" download="${esc(f.nm)}">⬇ ${esc(f.nm)}</a>`).join('')}</div>` : '<p class="mu">Aucun document publié pour cette classe.</p>'}
<h3>Cours manqués par l’élève (contenus à rattraper)</h3>${manq.length ? `<div class="w"><table><tr><th>Date<th>Matière<th>Leçon<th>Contenu</tr>${manq.map((x) => `<tr><td>${fd(x.d)}<td>${esc(x.mt)}<td>${esc(x.ch || '—')}${x.titre ? ' — ' + esc(x.titre) : ''}<td>${esc((x.cont || '').slice(0, 120))}</tr>`).join('')}</table></div>` : '<p class="ok">Aucun cours manqué : l’assiduité de l’élève correspond aux leçons dispensées.</p>'}
${ann.length ? `<h3>Cours non dispensés ou reportés dans la classe</h3><p>${ann.map((x) => `${fd(x.d)} · ${esc(x.mt)} — ${x.st === 'n' ? 'non dispensé' + (x.mnm ? ' (' + esc(x.mnm) + ')' : '') : 'reporté' + (x.rd ? ' au ' + fd(x.rd) : '')}`).join('<br>')}</p>` : ''}
<p class="mu">Consultation en lecture seule : seuls les enseignants et l’administration de l’école peuvent modifier le cahier de texte.</p></div>`;
}

/* ================= Abonnement ================= */
V.abonnement = () => {
  const a = curAcc(),
    cl = a.comlog || [];
  return `<div class="kp"><div><b>Gratuit</b><span>Utilisation</span></div><div><b>${F(a.com || 0)}</b><span>Commissions générées</span></div><div><b>${cl.length}</b><span>Transactions</span></div><div><b class="ok">Actif</b><span>Statut</span></div></div>
<div class="cd" style="border-left:5px solid var(--pr)"><h2>Utilisation gratuite — 1,5 % sur chaque transaction, 5 % sur les ventes digitales</h2><p>LERNIX est <b>gratuit</b> pour votre établissement : aucune activation, aucun abonnement, aucune limite d’élèves, aucun blocage. Les commissions de la plateforme : <b>5 % sur chaque vente de produit digital</b> (resources : cours en ligne, TD, sujets, épreuves…) et <b>1,5 % sur toutes les autres transactions</b> — versements de scolarité, virements de salaires, retraits : tout entrant et tout sortant. Exemple : un versement de 45 000 FCFA génère 675 FCFA de commission, réglée à l’administration LERNIX selon les modalités convenues dans le chat d’assistance. Les commissions sont calculées automatiquement à chaque enregistrement de versement dans « Contributions ».</p></div>
<div class="cd"><h2>Détail des commissions</h2>${cl.length ? `<div class="w"><table><tr><th>Date<th>Objet<th class="r">Transaction<th class="r">Commission (1,5 %)</tr>${cl.map((x) => `<tr><td>${fd(x.dt)}<td>${esc(x.motif)}<td class="r">${F(x.m)}</td><td class="r">${F(x.c)}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune transaction enregistrée pour le moment : les commissions apparaissent ici dès le premier versement (menu « Contributions » → « Enregistrer un versement »).</p>'}</div>
<div class="cd"><h2>Questions fréquentes</h2><p><b>La plateforme encaisse-t-elle la scolarité ?</b> Non : les paiements restent entre votre établissement et les parents (banque, Mobile Money, économat). LERNIX enregistre chaque versement, édite les reçus et calcule automatiquement la commission de 1,5 % due à la plateforme.</p><p><b>Comment régler les commissions ?</b> Contactez l’administration LERNIX dans le chat d’assistance : le total est consolidé et réglé par Mobile Money ou virement, avec reçu. Aucune commission n’est prélevée directement sur l’argent de l’école.</p></div>`;
};
function actCode() {
  const c = $('#acode').value.trim().toUpperCase(),
    a = curAcc();
  if (!c) {
    $('#ace').textContent = 'Saisissez le code reçu de l’administration LERNIX.';
    return;
  }
  if (!/^BLG-\d{8}[A-Z]{2}$/.test(c)) {
    $('#ace').textContent =
      'Format invalide : un code d’activation commence par BLG- suivi de 10 caractères (8 chiffres et 2 lettres), exemple BLG-01234567AB. Aucun code inventé au hasard ne fonctionne.';
    return;
  }
  const k = codes.find((x) => x.code === c);
  if (!k) {
    $('#ace').textContent =
      'Ce code n’est pas reconnu par le système : seul un code généré par l’administration LERNIX est accepté. Vérifiez la saisie ou demandez votre code dans le chat.';
    return;
  }
  if (k.used) {
    $('#ace').textContent =
      'Ce code a déjà été utilisé et est épuisé : chaque code ne sert qu’une seule fois.';
    return;
  }
  k.used = true;
  k.usedBy = a.id;
  k.usedSchool = a.school;
  k.usedAt = today();
  pCodes();
  a.plan = 'premium';
  lg('abonnement', 'activation premium', 'Code ' + c + ' activé — plan Premium', a.school);
  a.billing = a.billing || [];
  a.billing.unshift({
    d: today(),
    lib: 'Activation Premium — code unique',
    m: 5000,
    mo: 'Code d’activation',
    ref: c,
    st: 'Payé',
  });
  pAccs();
  alertDlg(
    'Plan Premium activé',
    'Félicitations ! Élèves illimités, gestion du personnel et des salaires et badge « École Premium » sont maintenant actifs dans votre espace.',
  );
  go();
}
function resil() {
  dlgConfirm(
    'Revenir au plan Découverte ?',
    'Votre espace repassera au plan Découverte (' +
      PLANS.decouverte.lim +
      ' élèves maximum). Vos données sont conservées.',
    () => {
      const a = curAcc();
      a.plan = 'decouverte';
      a.billing = a.billing || [];
      a.billing.unshift({
        d: today(),
        lib: 'Retour au plan Découverte',
        m: 0,
        mo: '',
        ref: '',
        st: 'Effectué',
      });
      pAccs();
      go();
    },
  );
}
/* ================= Paramètres ================= */
V.parametres = () => {
  const a = curAcc();
  return `<div class="cd"><h2>Logo de l’école sur les imprimés</h2><p class="mu">Ce logo est celui de votre établissement, pas celui de la plateforme : il remplace le logo LERNIX en tête de tous les documents imprimés (reçus de paiement, bulletins, listes d’élèves, emplois du temps, cahier de texte, rapports d’examens). Il apparaît aussi sur votre page publique. Sans logo, les imprimés affichent les initiales de l’école. L’image est compressée automatiquement ; une image carrée est recommandée.</p><div class="row"><label>Téléverser le logo de l’école<input type="file" accept="image/*" style="padding:6px" onchange="siteImg(this,'logo')"></label>${S.site && S.site.logo ? `<img src="${S.site.logo}" alt="Logo de l’école" style="width:56px;height:56px;border-radius:12px;object-fit:cover;border:1px solid var(--bd)"><button onclick="S.site.logo='';save();lg('paramètres','modification','Logo de l’école retiré des imprimés');go()">Retirer le logo</button>` : '<span class="mu">Aucun logo défini pour le moment.</span>'}</div></div><div class="cd"><h2>Mon compte</h2><div class="row"><label>E-mail de connexion<input value="${esc(a.email)}" disabled style="opacity:.6"></label><label>Plan actuel<input value="${PLANS[PL()].nom}" disabled style="opacity:.6"></label></div><p class="mu">Compte créé le ${fd(a.created)} · Les données de cet espace sont stockées dans ce navigateur.</p><div class="row"><a class="bt" href="#abonnement">Abonnement &amp; commission</a><button onclick="logout()">Se déconnecter</button></div><h4>Changer le mot de passe</h4><div class="row"><label>Nouveau mot de passe${PW('npw')}</label><button onclick="chpass()">Mettre à jour</button></div></div>
<div class="cd"><h2>Apparence</h2><p class="mu">Couleur de votre espace et de votre page publique. Cinq thèmes disponibles.</p><div class="row">${THS.map(([n, c], i) => `<button style="width:44px;height:44px;border-radius:12px;background:${c};border:3px solid ${String(S.theme || '1') === String(i + 1) ? 'var(--tx)' : 'transparent'}" onclick="S.theme='${i + 1}';save();applyTheme('${i + 1}');go()" aria-label="${n}" title="${n}"></button>`).join('')}</div></div>
<div class="cd"><h2>Établissement</h2><div class="row"><label>Nom<input value="${esc(S.school)}" onchange="S.school=this.value;save();go()"></label><label>Année scolaire<input value="${esc(S.year)}" onchange="S.year=this.value;save()"></label><label>Période en cours<select onchange="S.per=this.value;np='';save();go()">${PER.map((p) => `<option ${p === S.per ? 'selected' : ''}>${p}</option>`).join('')}</select></label><label>Devise<select onchange="S.devise=this.value;save();go()">${[
    ['FCFA', 'FCFA (XOF)'],
    ['XAF', 'FCFA (XAF)'],
    ['₦', 'Naira (₦)'],
    ['GH₵', 'Cedi (GH₵)'],
    ['MAD', 'Dirham (MAD)'],
    ['TND', 'Dinar (TND)'],
    ['KES', 'Shilling (KES)'],
    ['ZAR', 'Rand (ZAR)'],
    ['$', 'Dollar ($)'],
    ['€', 'Euro (€)'],
  ]
    .map(([v, l]) => `<option value="${v}" ${S.devise === v ? 'selected' : ''}>${l}</option>`)
    .join('')}</select></label></div>
<h2>Frais par niveau</h2><div class="w"><table><tr><th>Niveau<th>Inscription<th>Scolarité annuelle<th>APE</tr>${Object.keys(
    CN.cl,
  )
    .map(
      (l) =>
        `<tr><td>${CYLBL[l]}${['insc', 'scol', 'ape'].map((k) => `<td><input type="number" value="${S.fees[l][k]}" onchange="S.fees['${l}'].${k}=+this.value;save()">`).join('')}</tr>`,
    )
    .join('')}</table></div>
<h2>Échéances des tranches de scolarité</h2><div class="row">${S.ech.map((d, i) => `<label>Tranche ${i + 1}<input type="date" value="${d}" onchange="S.ech[${i}]=this.value;save()"></label>`).join('')}</div>
<h2>Page d’accueil publique</h2><p class="mu">Ces textes s’affichent sur la page publique de votre école (menu « Site public »). Une ligne par élément ; séparez les parties par le signe |.</p>${sf('slogan', 'Slogan')}${sf('about', 'Présentation de l’établissement', 4)}${sf('mission', 'Mission', 2)}<div class="row">${sf('adr', 'Adresse')}${sf('tel', 'Téléphone')}${sf('mail', 'E-mail')}</div>${sf('hor', 'Horaires')}${sf('chiffres', 'Chiffres clés (valeur | libellé)', 3)}${sf('atouts', 'Atouts (titre | texte)', 5)}${sf('pieces', 'Pièces à fournir pour l’inscription', 4)}<h2>Inscription en ligne</h2><p class="mu">Ces informations s’affichent sur la page publique d’inscription.</p><div class="row"><label>WhatsApp de l’école (reçoit les dossiers)<input value="${esc(S.pub.wa)}" onchange="S.pub.wa=this.value;save()"></label></div><p class="mu"><b>Paiement en ligne géré par LERNIX</b> : les parents paient directement sur la plateforme via Fedapay (Mobile Money et cartes) — vous ne fournissez aucun numéro de paiement ni lien. La commission de 1,5 % est déduite et votre net est disponible dans l’espace « Finance » ; vous y lancez vos retraits (traités sous 3 jours).</p><h2>Matières et coefficients</h2><p class="mu">Ces matières servent à la saisie des notes et au calcul des moyennes de chaque niveau.</p>${['Primaire', 'Collège', 'Lycée'].map((l) => `<h4>${l}</h4>${SUB[l].map(([m, k], i) => `<div class="row" style="margin-bottom:4px"><span style="flex:3;padding:7px 0">${esc(m)}</span><input type="number" min="1" value="${k}" onchange="SUB['${l}'][${i}][1]=+this.value||1;save()"><button onclick="subDel('${l}',${i})">Retirer</button></div>`).join('')}<div class="row"><input id="sn${l}" placeholder="Nouvelle matière"><input id="sk${l}" type="number" min="1" value="1"><button onclick="subAdd('${l}')">Ajouter</button></div>`).join('')}<h2>Retenues sur salaires (%)</h2><div class="row"><label>CNSS (part salariale)<input type="number" min="0" step="0.1" value="${S.ret.cnss}" onchange="S.ret.cnss=+this.value;save()"></label><label>Impôt sur salaire<input type="number" min="0" step="0.1" value="${S.ret.its}" onchange="S.ret.its=+this.value;save()"></label></div><p class="mu">Saisissez les taux officiels en vigueur (CNSS, impôts).</p></div>
<div class="cd"><h2>Sauvegarde</h2><p class="mu">Les données sont gardées dans ce navigateur. Copiez la sauvegarde ou téléchargez-la en fichier pour la conserver ailleurs ou la restaurer.</p><textarea id="bk" rows="4"></textarea><div class="act" style="justify-content:flex-start"><button onclick="$('#bk').value=JSON.stringify(S)">Générer la sauvegarde</button><button onclick="expFile()">Télécharger (.json)</button><button onclick="rest()">Restaurer depuis le texte</button></div><p id="bm" class="mu"></p></div>
<div class="cd" style="border-color:var(--rd)"><h2>Zone de danger</h2><p class="mu">La suppression efface définitivement le compte et toutes les données de cet espace dans ce navigateur. Cette action est irréversible.</p><button style="border-color:var(--rd);color:var(--rd)" onclick="delAcc()">Supprimer mon compte et mes données</button></div>`;
};
function rest() {
  try {
    const j = JSON.parse($('#bk').value);
    if (!j.students) throw 0;
    S = j;
    save();
    go();
  } catch (e) {
    $('#bm').textContent = 'Texte de sauvegarde invalide.';
  }
}
function expFile() {
  const b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }),
    el = document.createElement('a');
  el.href = URL.createObjectURL(b);
  el.download =
    'sauvegarde-' +
    (S.school || 'ecole').toLowerCase().replace(/[^a-z0-9]+/g, '-') +
    '-' +
    today() +
    '.json';
  document.body.appendChild(el);
  el.click();
  el.remove();
}
function chpass() {
  const p = $('#npw').value;
  if (p.length < 6) {
    alertDlg('Mot de passe trop court', 'Choisissez au moins 6 caractères.');
    return;
  }
  curAcc().ph = hsh(p);
  pAccs();
  alertDlg(
    'Mot de passe mis à jour',
    'Votre nouveau mot de passe est actif pour les prochaines connexions.',
  );
}
function delAcc() {
  const a = curAcc();
  dlgConfirm(
    'Supprimer définitivement ?',
    'Le compte ' +
      a.email +
      ' et toutes les données de « ' +
      S.school +
      ' » seront effacés de ce navigateur.',
    () => {
      lg('école', 'suppression', 'Suppression volontaire du compte — ' + a.email, S.school);
      localStorage.removeItem(dkey(a.id));
      accs = accs.filter((x) => x.id !== a.id);
      pAccs();
      ses = '';
      localStorage.removeItem(SESK);
      location.hash = 'accueil';
    },
  );
}
function dlgConfirm(t, m, ok) {
  $('#dlg').innerHTML =
    `<h3>${esc(t)}</h3><p>${esc(m)}</p><div class="act"><button onclick="X()">Annuler</button><button class="p" id="dok">Confirmer</button></div>`;
  $('#dok').onclick = () => {
    X();
    ok();
  };
  $('#dlg').showModal();
}

/* ================= Profil de l'école : photo (avec historique) + informations ================= */
const PAVS = 320;
let PCX = 0;
function picSq(file, cb) {
  const r = new FileReader();
  r.onload = (e) => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(im.width, im.height),
        sx = (im.width - s) / 2,
        sy = (im.height - s) / 2;
      const c = document.createElement('canvas');
      c.width = PAVS;
      c.height = PAVS;
      c.getContext('2d').drawImage(im, sx, sy, s, s, 0, 0, PAVS, PAVS);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    im.src = e.target.result;
  };
  r.readAsDataURL(file);
}
function profCard() {
  const a = curAcc() || {},
    p = S.profile,
    g = (S.conf && S.conf.gen) || {};
  const av = p.ph
    ? `<img src="${p.ph}" alt="Photo de profil">`
    : `<span>${esc((S.school || 'E').trim().charAt(0).toUpperCase() || 'E')}</span>`;
  return `<div class="cd pcard"><button type="button" class="pav" onclick="pcOpen()" title="Voir les photos de profil">${av}</button>
<div class="pinf"><h2>${esc(S.school)}</h2><p class="mu">${esc(a.email || '')}${a.created ? ' — compte créé le ' + esc(a.created) : ''}</p>
<p class="mu">${p.resp ? '<b>Responsable :</b> ' + esc(p.resp) : ''}${p.tel ? (p.resp ? ' — ' : '') + '<b>Tél.</b> ' + esc(p.tel) : ''}${g.ville ? (p.resp || p.tel ? ' — ' : '') + '<b>Ville :</b> ' + esc(g.ville) : ''}</p>
<p class="mu">${g.type ? esc(g.type) + ' — ' : ''}${esc(String(S.year))} — ${planLabel()}${p.bio ? ' — ' + esc(p.bio) : ''}</p></div>
<div class="pact"><button class="pbt" onclick="pcPick()">Changer la photo</button><button class="pbt" onclick="pcEdit()">Modifier le profil</button></div></div>`;
}
function pcPick() {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = 'image/*';
  i.onchange = () => {
    const f = i.files && i.files[0];
    if (!f) return;
    picSq(f, (d) => {
      const p = S.profile;
      p.hist = p.hist || [];
      if (p.ph) p.hist.unshift(p.ph);
      if (p.hist.length > 6) p.hist.length = 6;
      p.ph = d;
      save();
      PCX = 0;
      go();
    });
  };
  i.click();
}
function pcEdit() {
  const p = S.profile;
  $('#dlg').innerHTML =
    `<h3>Modifier le profil</h3><label>Responsable<input id="pfresp" value="${esc(p.resp || '')}"></label>
<label>Téléphone<input id="pftel" value="${esc(p.tel || '')}"></label><label>Description / devise<input id="pfbio" value="${esc(p.bio || '')}"></label>
<div class="act"><button class="pbt" onclick="XK()">Annuler</button><b class="p" onclick="pcSave()">Enregistrer</b></div>`;
  $('#dlg').showModal();
}
function pcSave() {
  const p = S.profile;
  p.resp = $('#pfresp').value.trim();
  p.tel = $('#pftel').value.trim();
  p.bio = $('#pfbio').value.trim();
  save();
  XK();
  go();
}
function pcList() {
  const p = S.profile;
  return (p.ph ? [p.ph] : []).concat(p.hist || []);
}
function pcOpen() {
  PCX = 0;
  if (!pcList().length) {
    $('#dlg').innerHTML =
      `<h3>Photo de profil</h3><p class="mu">Aucune photo pour le moment — cliquez sur « Changer la photo » pour en ajouter une.</p><div class="act"><button class="pbt" onclick="XK()">Fermer</button><b class="p" onclick="pcPick()">Changer la photo</b></div>`;
    $('#dlg').showModal();
    return;
  }
  pcDraw();
  $('#dlg').showModal();
}
function pcDraw() {
  const L = pcList(),
    p = S.profile;
  if (!L.length) return;
  const i = Math.min(PCX, L.length - 1);
  $('#dlg').innerHTML =
    `<h3>Photo de profil</h3><div class="pcv"><div class="pcvI" id="pcvI"><img src="${L[i]}" alt="Photo de profil ${i + 1}" draggable="false"></div>
<div class="pcvN"><button type="button" class="pbt" onclick="pcNav(-1)" ${L.length < 2 ? 'disabled' : ''}>‹</button><span class="mu">${i + 1} / ${L.length}${i > 0 ? ' — photo précédente' : ''}</span><button type="button" class="pbt" onclick="pcNav(1)" ${L.length < 2 ? 'disabled' : ''}>›</button></div>
<div class="pcvD">${L.map((_, k) => `<button type="button" class="${k === i ? 'on' : ''}" onclick="pcGo(${k})" aria-label="Photo ${k + 1}"></button>`).join('')}</div>
<div class="act"><button class="pbt" onclick="XK()">Fermer</button>${i > 0 ? '<b class="p" onclick="pcUse()">Utiliser cette photo</b>' : '<b class="p" onclick="pcPick()">Changer la photo</b>'}</div></div>`;
  pcSwipe();
}
function pcNav(d) {
  const L = pcList();
  if (L.length < 2) return;
  PCX = (PCX + d + L.length) % L.length;
  pcDraw();
}
function pcGo(k) {
  PCX = k;
  pcDraw();
}
function pcUse() {
  const p = S.profile,
    L = pcList(),
    pick = L[PCX],
    old = p.ph;
  if (!pick) return;
  p.hist = (p.hist || []).filter((x) => x !== pick);
  p.ph = pick;
  if (old && old !== pick) p.hist.unshift(old);
  if (p.hist.length > 6) p.hist.length = 6;
  save();
  PCX = 0;
  pcDraw();
  go();
}
function pcSwipe() {
  const el = $('#pcvI');
  if (!el) return;
  let x0 = null;
  el.onpointerdown = (e) => {
    x0 = e.clientX;
  };
  el.onpointermove = (e) => {
    if (x0 != null && e.buttons) {
      if (el.setPointerCapture)
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
    }
  };
  el.onpointerup = (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 36) pcNav(dx < 0 ? 1 : -1);
  };
  el.onpointercancel = () => {
    x0 = null;
  };
  el.style.touchAction = 'pan-y';
}

function alertDlg(t, m) {
  $('#dlg').innerHTML =
    `<h3>${esc(t)}</h3><p>${esc(m)}</p><div class="act"><button class="p" onclick="X()">Fermer</button></div>`;
  $('#dlg').showModal();
}
/* ================= Site public de l’école ================= */
const sf = (k, l, r) =>
    `<label>${l}${r ? `<textarea rows="${r}" onchange="S.site.${k}=this.value;save()">${esc(S.site[k])}</textarea>` : `<input value="${esc(S.site[k])}" onchange="S.site.${k}=this.value;save()">`}</label>`,
  L2 = (k) =>
    String(S.site[k] || '')
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => x.split('|').map((y) => y.trim())),
  inscHref = () =>
    CTX.pub ? '#ecole-' + CTX.pub + '/inscrire' : '#ecole-' + curAcc().id + '/inscrire';
/* ===== Pages publiques de l'école : accueil épuré + pages dédiées ===== */
const PBAN = () => {
  const T = S.site || {},
    PRM = (() => {
      const ax = accs.find((x) => x.id === CTX.pub) || {};
      return ax.plan === 'premium' || (ax.trialEnd && ax.trialEnd >= today());
    })();
  return `<div class="pbanner">${T.banner ? `<img class="pbimg" src="${T.banner}" alt="">` : ''}<div class="pb-in">${T.logo ? `<img class="plg" src="${T.logo}" alt="">` : ''}<h2>${esc(S.school)}</h2><p><b>${esc(T.slogan)}</b></p>${PRM ? '<p><span class="b b1">École Premium LERNIX</span></p>' : ''}<p>Inscriptions ouvertes pour l’année scolaire ${esc(S.year)}</p><div class="row" style="justify-content:center"><a class="bt" style="background:#fcd116;border-color:#fcd116;color:#0a1d3d;font-weight:700" href="#ecole-${CTX.pub}/inscrire">Inscrire mon enfant</a><a class="bt o" href="#eleve-${CTX.pub}">Suivi par matricule</a></div></div></div>`;
};
const PNAV = (on) => {
  const mk = (s, l) => `<a href="#ecole-${CTX.pub}${s}" ${on === s ? 'class="on"' : ''}>${l}</a>`;
  return `<div class="pnav">${mk('', 'Accueil')}${mk('/ecole', `L’école`)}${mk('/annonces', `Annonces`)}${mk('/elx', `Cours en ligne`)}${(S.mkt || []).length ? mk('/resources', `Resources`) : ''}${mk('/inscrire', `S’inscrire`)}</div>`;
};
const PUBFT = () =>
  `<div class="ft">© ${new Date().getFullYear()} ${esc(S.school)} · Année scolaire ${esc(S.year)}<br>${curAcc() ? `<a href="#tab">Retour à mon espace</a>` : `<a href="#accueil">Créer l’espace en ligne de votre école avec LERNIX</a>`}<br><span style="opacity:.85">Propulsé par LERNIX — plateforme conçue par HOUEDJISSI Judes, jeune Africain né à Cotonou (Bénin).</span></div>`;
const PUBCONTACT = () => {
  const T = S.site || {},
    P = S.pub || {},
    ct = T.adr || T.tel || T.mail || P.wa,
    PB = 'background:var(--pr);color:#fff;border-color:var(--pr)';
  return `<h3 class="sec" id="contact">Nous contacter</h3><div class="cd">${ct ? `${T.adr ? `<p>Adresse : ${esc(T.adr)}</p>` : ''}${T.tel ? `<p>Téléphone : <a href="tel:${esc(T.tel.replace(/[^+\d]/g, ''))}">${esc(T.tel)}</a></p>` : ''}${T.mail ? `<p>E-mail : ${esc(T.mail)}</p>` : ''}${P.wa ? `<p><a class="bt" style="${PB}" target="_blank" rel="noopener" href="https://wa.me/${wa(P.wa)}">Écrire sur WhatsApp</a></p>` : ''}` : '<p class="mu">Les coordonnées de l’école seront bientôt disponibles.</p>'}<p class="mu">${esc(T.hor)}</p></div>`;
};
const MONO = {
  'Cours en ligne': 'CO',
  'TD (travaux dirigés)': 'TD',
  'Sujet d’examen': 'SE',
  Épreuve: 'EP',
  'Annale corrigée': 'AC',
  'Support de cours': 'SC',
  Autre: '★',
};
const pubP = (p) =>
  `<div class="pcard rv"><div class="pcov">${MONO[p.type] || '★'}</div><div class="pcb"><div><span class="fmt">${esc(p.type)}</span> <span class="fmt">${esc(p.fmt)}</span></div><h3 style="margin:0;font-size:17px">${esc(p.titre)}</h3>${p.desc ? `<p class="mu" style="margin:0">${esc(p.desc)}</p>` : ''}<div class="prow"><span class="price">${F(p.prix)}</span><span style="flex:1"></span><button class="p" onclick="buyF('${p.id}')">Acheter</button></div></div></div>`;
const siteBody = () => {
  return `${PBAN()}${PNAV('')}
${
  L2('chiffres').length
    ? `<div class="g3">${L2('chiffres')
        .map(
          (x) =>
            `<div style="text-align:center"><div class="big">${esc(x[0])}</div><span class="mu">${esc(x[1] || '')}</span></div>`,
        )
        .join('')}</div>`
    : ''
}
<h3 class="sec">Dernières actualités</h3>${(() => {
    const L = annL().slice(0, 3);
    return L.length
      ? `<div class="news">${L.map((x) => `<div class="nc">${MED(x)}<div class="nb"><div><span class="b t${TYP.indexOf(x.type)}">${x.type}</span> <span class="nd">· ${fd(x.dt)}</span>${x.une ? ' <span class="b t1">À la une</span>' : ''}</div><h3>${esc(x.titre)}</h3><p>${esc(x.txt)}</p></div></div>`).join('')}</div><p style="text-align:center"><a class="bt" href="#ecole-${CTX.pub}/annonces">Toutes les annonces</a></p>`
      : '<p class="mu">Aucune publication pour le moment.</p>';
  })()}
<h3 class="sec">Questions fréquentes</h3><div class="cd"><details><summary>Comment inscrire mon enfant ?</summary><p>Remplissez le formulaire en ligne, payez les frais d’inscription par Mobile Money, puis envoyez le dossier à l’école par WhatsApp. Le secrétariat vérifie le paiement et confirme l’inscription.</p></details><details><summary>Puis-je payer directement à l’école ?</summary><p>Oui. Choisissez « Je paierai à l’école » dans le formulaire et présentez-vous au secrétariat avec votre numéro de dossier.</p></details><details><summary>Comment suivre les résultats de mon enfant ?</summary><p>Les notes, moyennes et bulletins sont suivis chaque trimestre. L’école vous contacte par WhatsApp en cas de retard de paiement, de baisse de résultats, d’absence ou de sanction.</p></details><details><summary>Que se passe-t-il en cas d’absence en cours ?</summary><p>Les absences sont déclarées au secrétariat par les enseignants chaque jour. Une absence en cours est sanctionnée, et la famille est prévenue.</p></details></div>
${ELXPUB()}
${PUBCONTACT()}
${PUBFT()}`;
};
const pubEcole = () => {
  const T = S.site || {},
    ex = {
      Maternelle: 'Éveil et socialisation',
      Primaire: 'Préparation au CEP',
      Collège: 'Préparation au BEPC',
      Lycée: 'Préparation au BAC',
    };
  return `${PBAN()}${PNAV('/ecole')}
<h3 class="sec">Notre établissement</h3><div class="cd"><p>${esc(T.about)}</p><p><b>Notre mission :</b> ${esc(T.mission)}</p></div>
<h3 class="sec">Nos cycles d’enseignement</h3><div class="g3">${Object.keys(CN.cl)
    .map((l) => {
      const f = S.fees[l];
      return `<div><h3>${CYLBL[l]}</h3><p class="mu">${CL[l].join(', ')}</p><p>${ex[l]}</p>${SUB[l] ? `<p class="mu">Matières : ${SUB[l].map((x) => esc(x[0])).join(', ')}</p>` : ''}<p>Inscription : <b>${F(f.insc)}</b><br>Scolarité annuelle : <b>${F(f.scol)}</b><br>APE : <b>${F(f.ape)}</b></p></div>`;
    })
    .join('')}</div>
<h3 class="sec">Calendrier de l’année ${esc(S.year)}</h3>${((CN.cal && CN.cal.vac) || []).length || ((CN.cal && CN.cal.fer) || []).length ? `<div class="g3">${((CN.cal && CN.cal.vac) || []).length ? `<div><h3>Vacances scolaires</h3>${CN.cal.vac.map((v) => `<p><b>${fd(v.d)}</b> — ${esc(v.lib || '')}</p>`).join('')}</div>` : ''}${((CN.cal && CN.cal.fer) || []).length ? `<div><h3>Jours fériés</h3>${CN.cal.fer.map((v) => `<p><b>${fd(v.d)}</b> — ${esc(v.lib || '')}</p>`).join('')}</div>` : ''}</div>` : ''}
<h3 class="sec">Calendrier et modalités de paiement</h3><div class="g3"><div><h3>Scolarité en trois tranches</h3><table>${S.ech.map((d, i) => `<tr><td>Tranche ${i + 1}<td>avant le ${fd(d)}</tr>`).join('')}</table><p class="mu">Chaque tranche représente un tiers de la scolarité annuelle.</p></div><div><h3>Payer en ligne — LERNIX</h3>${FEDOK() ? `<p class="mu">Payez la scolarité directement en ligne (Mobile Money et cartes), avec reçu immédiat à référence Fedapay ; l’école constate le versement instantanément.</p><button class="p" onclick="payOL(CTX.pub)">Payer en ligne maintenant</button>` : `<p class="mu">Le paiement en ligne (Mobile Money et cartes) sera actif dès la connexion de l’API par la plateforme LERNIX. En attendant, contactez le secrétariat de l’école.</p>`}</div><div><h3>Pièces à fournir</h3><ul style="margin:0;padding-left:18px">${L2(
    'pieces',
  )
    .map((x) => `<li>${esc(x[0])}</li>`)
    .join('')}</ul></div></div>
${(() => {
  const PF = (S.staff || []).filter((t) => t.pid && t.affs && t.affs.length);
  return PF.length
    ? `<h3 class="sec">Nos enseignants</h3><div class="g3">${PF.map((t) => `<div><h3>${esc(t.nom + ' ' + t.prenom)}</h3><p class="mu">${esc(t.fonction)}</p><p>${t.affs.map((a) => esc(a.cl + (a.mat ? ' — ' + a.mat : ''))).join(' · ')}</p></div>`).join('')}</div>`
    : '';
})()}
<h3 class="sec">Pourquoi nous choisir</h3><div class="g3">${L2('atouts')
    .map(
      (x) =>
        `<div><b>${esc(x[0])}</b><p class="mu" style="margin:6px 0 0">${esc(x[1] || '')}</p></div>`,
    )
    .join('')}</div>
${(S.anx || []).length ? `<h3 class="sec">Nos annexes</h3><div class="g3">${S.anx.map((a) => `<div><h3>${esc(a.nom)}</h3>${a.lieu ? `<p class="mu">${esc(a.lieu)}</p>` : ''}${a.tel ? `<p>Téléphone : <a href="tel:${esc(a.tel.replace(/[^+\d]/g, ''))}">${esc(a.tel)}</a></p>` : ''}</div>`).join('')}</div>` : ''}
${PUBFT()}`;
};
const pubNews = () => {
  return `${PBAN()}${PNAV('/annonces')}
<h3 class="sec">Actualités, annonces et résultats</h3>${(() => {
    const L = annL();
    return L.length
      ? `<div class="news">${L.map((x) => `<div class="nc">${MED(x)}<div class="nb"><div><span class="b t${TYP.indexOf(x.type)}">${x.type}</span> <span class="nd">· ${fd(x.dt)}</span>${x.une ? ' <span class="b t1">À la une</span>' : ''}</div><h3>${esc(x.titre)}</h3><p>${esc(x.txt)}</p></div></div>`).join('')}</div>`
      : '<p class="mu">Aucune publication pour le moment.</p>';
  })()}
${PUBFT()}`;
};
let MFILT = '';
const pubMarket = () => {
  const L = (S.mkt || []).filter((p) => !MFILT || p.type === MFILT);
  const ch = (k, l) =>
    `<button class="mfil ${MFILT === k ? 'on' : ''}" onclick="MFILT='${k}';pMarket()">${l}</button>`;
  return `${PBAN()}${PNAV('/market')}
<h3 class="sec">Resources de ${esc(S.school)}</h3><p class="mu">Ressources numériques officielles de l’école : paiement sécurisé par LERNIX, téléchargement immédiat.</p>
<div class="mbar">${ch('', 'Tout')}${MKTYPES.slice(0, 6)
    .map((t) => ch(t, t.split(' (')[0]))
    .join('')}</div>
${L.length ? `<div class="g3">${L.map(pubP).join('')}</div>` : '<div class="cd" style="text-align:center;padding:28px"><p class="mu">Aucun produit dans cette catégorie pour le moment.</p></div>'}
${PUBFT()}`;
};
function pMarket() {
  $('#app').innerHTML = pubMarket();
  rvOn();
}
