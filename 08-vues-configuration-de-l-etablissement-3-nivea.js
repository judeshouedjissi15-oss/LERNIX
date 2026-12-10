/* ÉTAPE 8 — Vues du noyau LERNIX : Configuration de l'établissement (3 niveaux). */
/* ================= Configuration de l'établissement (3 niveaux) ================= */
const CQT = [
  ['gen', 'Informations générales'],
  ['nat', 'Pays et système'],
  ['org', 'Organisation pédagogique'],
  ['per', 'Périodes et échéances'],
  ['ev', 'Évaluations et formules'],
  ['cal', 'Calendrier'],
  ['ex', 'Examens et décisions'],
  ['bull', 'Bulletins et documents'],
  ['staff', 'Personnel et fonctions'],
  ['fin', 'Finances et paiements'],
  ['log', 'Historique des configurations'],
];
let CQV = 'gen';
const cfTxt = (path, label, val, o) => {
  o = o || {};
  const attr = o.noauto
    ? ''
    : ` data-cf="${path}" ${o.ec ? 'data-ec="1"' : ''} ${o.num ? 'data-num="1"' : ''}`;
  return `<label>${label}${o.note ? ` <span class="mu" style="font-weight:400;font-size:12px">— ${o.note}</span>` : ''}<input ${o.id ? `id="${o.id}"` : attr} value="${esc(val == null ? '' : String(val))}" placeholder="${o.ph || ''}" ${o.type ? `type="${o.type}"` : ''} ${o.noauto ? o.on || '' : `onchange="cfSave(this)"`}></label>`;
};
const cfNum = (path, label, val, o) =>
  cfTxt(path, label, val, Object.assign({}, o, { num: 1, type: 'number' }));
const cfSel = (path, label, val, pairs, o) => {
  o = o || {};
  return `<label>${label}${o.note ? ` <span class="mu" style="font-weight:400;font-size:12px">— ${o.note}</span>` : ''}<select data-cf="${path}" ${o.ec ? 'data-ec="1"' : ''} onchange="cfSave(this)">${pairs.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
};
const cfChk = (path, label, val, o) =>
  `<label style="display:flex;gap:8px;align-items:center">${label}<input type="checkbox" data-cf="${path}" ${o && o.ec ? 'data-ec="1"' : ''} ${val !== false ? 'checked' : ''} onchange="cfSave(this,'chk')"></label>`;
const cfRow = (l, v) => `<span style="display:block">${l} : <b>${esc(String(v))}</b></span>`;
function cfSave(el, kind) {
  const path = el.dataset.cf,
    v =
      kind === 'chk'
        ? el.checked
        : el.dataset.num
          ? el.value === ''
            ? null
            : +el.value
          : el.value;
  confSet(path, v, 'Modification — ' + path.replace(/\./g, ' · '), !el.dataset.ec);
  go();
}
function cfSchool() {
  const v = $('#cfschool').value.trim();
  if (!v) return;
  const old = S.school;
  S.school = v;
  const a = curAcc();
  if (a) a.school = v;
  pAccs();
  S.conflog.unshift({
    dt: today(),
    yr: S.year,
    p: 'infos',
    note: 'Nom de l’établissement : ' + old + ' → ' + v,
    v: '',
  });
  save();
  go();
}
function cfSchoolG(k, v) {
  const g = ((S.conf = S.conf || {}).gen = S.conf.gen || {});
  g[k] = v;
  S.conflog.unshift({ dt: today(), yr: S.year, p: 'infos', note: k + ' : ' + v, v: '' });
  save();
  go();
}
function cfDevise() {
  const v = $('#cfdev').value.trim();
  if (!v) return;
  S.devise = v;
  CUR = v;
  S.conflog.unshift({
    dt: today(),
    yr: S.year,
    p: 'finances',
    note: 'Devise de l’établissement : ' + v,
    v: '',
  });
  save();
  cnRebuild();
  go();
}
function cfRetSave() {
  const c = $('#cfretc').value === '' ? 0 : +$('#cfretc').value,
    i = $('#cfreti').value === '' ? 0 : +$('#cfreti').value;
  S.ret.cnss = c;
  S.ret.its = i;
  S.conflog.unshift({
    dt: today(),
    yr: S.year,
    p: 'finances',
    note: 'Retenues enregistrées : cotisation ' + c + ' % · impôt ' + i + ' %',
    v: '',
  });
  save();
  go();
}
function cfCycNiv(k, v) {
  const cl = JSON.parse(JSON.stringify(CN.cl));
  cl[k] = v
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  confSet('cl', cl, 'Niveaux du cycle « ' + k + ' » mis à jour');
}
function cfCycAdd() {
  const n = $('#cycn').value.trim();
  if (!n) return;
  if (CN.cl[n]) {
    alertDlg('Cycle existant', 'Un cycle porte déjà ce nom.');
    return;
  }
  const cl = JSON.parse(JSON.stringify(CN.cl));
  cl[n] = ($('#cycv').value || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  confSet('cl', cl, 'Cycle « ' + n + ' » ajouté');
  go();
}
function cfCycDel(k) {
  if (S.classes.some((x) => x.cyc === k || x.name.includes(k))) {
    alertDlg(
      'Suppression impossible',
      'Des classes rattachées à ce cycle existent encore. Déplacez ou supprimez d’abord ces classes.',
    );
    return;
  }
  dlgConfirm(
    'Supprimer le cycle « ' + k + ' » ?',
    'Les frais et matières rattachés à ce cycle resteront dans la configuration ; vous pourrez les retirer manuellement.',
    () => {
      const cl = JSON.parse(JSON.stringify(CN.cl));
      delete cl[k];
      confSet('cl', cl, 'Cycle « ' + k + ' » supprimé');
      go();
    },
  );
}
function cfMats(k) {
  const M = ((S.confYears[S.year] = S.confYears[S.year] || {}).mats =
    S.confYears[S.year].mats || {});
  const cur = $('#cym' + k)
    .value.split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const p = l.split(';');
      return [p[0].trim(), +p[1] || 1];
    });
  confSet('mats.' + k, cur, 'Matières du cycle « ' + k + ' » définies (' + cur.length + ')');
}
function cfSrs(k, v) {
  const sr = JSON.parse(JSON.stringify(CN.sr));
  sr[k] = v
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  confSet('sr', sr, 'Séries « ' + (k === 'gen' ? 'générales' : 'techniques') + ' » mises à jour');
}
function cfPrcrs(v) {
  confSet(
    'prcrs',
    v
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
    'Parcours professionnels mis à jour',
  );
}
function cfEvUpd(i, f, v) {
  const sl = JSON.parse(JSON.stringify(cnSL()));
  if (f === 'pond') v = +v || 1;
  sl[i][f] = v;
  confSet('sl', sl, 'Évaluation « ' + sl[i].lbl + ' » modifiée');
}
function cfEvAdd() {
  const lbl = $('#evn').value.trim();
  if (!lbl) return;
  const sl = JSON.parse(JSON.stringify(cnSL()));
  sl.push({
    id:
      lbl
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 3) || 'E' + (sl.length + 1),
    lbl,
    pond: 1,
    cat: 'cont',
  });
  confSet('sl', sl, 'Évaluation « ' + lbl + ' » ajoutée');
  go();
}
function cfEvDel(i) {
  const sl = JSON.parse(JSON.stringify(cnSL())),
    nm = sl[i].lbl;
  sl.splice(i, 1);
  confSet('sl', sl, 'Évaluation « ' + nm + ' » retirée');
  go();
}
function cfPer() {
  const arr = $('#cfper')
    .value.split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!arr.length) return;
  if (!arr.includes(S.per)) S.per = arr[0];
  confSet('per', arr, 'Périodes scolaires : ' + arr.join(', '));
}
function cfEch() {
  const arr = $('#cfech')
    .value.split(';')
    .map((x) => x.trim())
    .filter(Boolean);
  S.ech = arr;
  S.conflog.unshift({
    dt: today(),
    yr: S.year,
    p: 'calendrier',
    note: 'Échéances de paiement : ' + arr.join(', '),
    v: '',
  });
  save();
  go();
}
function cfVacAdd() {
  const d = $('#cvd').value,
    l = $('#cvl').value.trim();
  if (!d) return;
  const cal = ((S.confYears[S.year] = S.confYears[S.year] || {}).cal =
    S.confYears[S.year].cal || {});
  const arr = cal.vac || [];
  arr.push({ d, lib: l });
  confSet('cal.vac', arr, 'Vacance ajoutée : ' + d);
  go();
}
function cfVacDel(i) {
  const arr = (CN.cal.vac || []).slice();
  const d = arr[i];
  arr.splice(i, 1);
  confSet('cal.vac', arr, 'Vacance retirée : ' + (d && d.d));
  go();
}
function cfFerAdd() {
  const d = $('#cfd').value,
    l = $('#cfl').value.trim();
  if (!d) return;
  const cal = ((S.confYears[S.year] = S.confYears[S.year] || {}).cal =
    S.confYears[S.year].cal || {});
  const arr = cal.fer || [];
  arr.push({ d, lib: l });
  confSet('cal.fer', arr, 'Férié ajouté : ' + d);
  go();
}
function cfFerDel(i) {
  const arr = (CN.cal.fer || []).slice();
  const d = arr[i];
  arr.splice(i, 1);
  confSet('cal.fer', arr, 'Férié retiré : ' + (d && d.d));
  go();
}
function cfExUpd(k, v) {
  const ex = JSON.parse(JSON.stringify(CN.exams || {}));
  if (v) ex[k] = v;
  else delete ex[k];
  confSet('exams', ex, 'Examens nationaux mis à jour (cycle ' + k + ')');
}
function cfFoncs() {
  const arr = $('#cffo')
    .value.split(';')
    .map((x) => x.trim())
    .filter(Boolean);
  confSet('foncs', arr, 'Fonctions du personnel : ' + arr.length + ' définies');
}
function cfModes() {
  const arr = $('#cfmp')
    .value.split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  confSet('mp', arr, 'Modes de paiement : ' + arr.join(', '));
}
function cfSim() {
  const g = (id) => {
    const el = $('#sim' + id);
    const v = el ? el.value : '';
    return v === '' ? null : parseFloat(v);
  };
  const notes = {};
  cnSL()
    .filter((t) => t.cat !== 'eb')
    .forEach((t) => {
      const v = g(t.id);
      if (v != null) notes[['__sim', '__m', '__p', t.id].join('|')] = v;
    });
  const bakN = S.notes;
  S.notes = notes;
  const r = cnMoy({ id: '__sim' }, '__m', '__p');
  S.notes = bakN;
  $('#simres').innerHTML =
    r == null
      ? '<b class="d">Éliminée ou sans note</b>'
      : '<b class="ok">' +
        cnArr(r) +
        ' / ' +
        cnBareme() +
        '</b>' +
        (CN.elim != null ? ' · note éliminatoire : ' + CN.elim : '') +
        ' · formule : ' +
        {
          std: 'standard (contrôles + composition sur 2)',
          simple: 'moyenne simple',
          weighted: 'moyenne pondérée',
        }[CN.formula];
}
function natChange() {
  const iso = $('#cnat').value;
  if (!NATS[iso] || iso === natISO()) return;
  const d = NATS[iso];
  dlgConfirm(
    'Changer le profil national ?',
    'L’établissement adopte le profil ' +
      d.n +
      ' : devise, examens nationaux proposés et modes de paiement compatibles sont mis à jour. Vos données, classes, notes et frais ne sont PAS modifiés — vérifiez vos frais et vos matières ensuite.',
    () => {
      S.nat = { iso, sys: (S.nat && S.nat.sys) || 'std', st: d.sy || 'à vérifier' };
      S.devise = d.dv;
      CUR = S.devise;
      S.conf.mp = d.mp.slice();
      S.conf.exams = d.ex ? JSON.parse(JSON.stringify(d.ex)) : {};
      S.conflog.unshift({
        dt: today(),
        yr: S.year,
        p: 'profil national',
        note: 'Changement de profil national : ' + d.n + ' — devise ' + d.dv,
        v: '',
      });
      save();
      cnRebuild();
      go();
    },
  );
}
function cfPin() {
  dlgConfirm(
    'Épingler la configuration de l’année ?',
    'Les réglages actuels de l’année ' +
      esc(S.year) +
      ' deviennent le profil de l’établissement : ils serviront de base aux prochaines années scolaires. L’historique est conservé.',
    () => {
      const y = S.confYears[S.year] || {};
      Object.keys(y).forEach((k) => {
        S.conf[k] = JSON.parse(JSON.stringify(y[k]));
      });
      S.conflog.unshift({
        dt: today(),
        yr: S.year,
        p: 'profil établissement',
        note: 'Configuration de l’année épinglée dans le profil de l’établissement',
        v: '',
      });
      save();
      cnRebuild();
      alertDlg('Réglage épinglé', 'Le profil de l’établissement est à jour.');
      go();
    },
  );
}
const VCONFIG_TOP = () =>
  `<div class="cd" style="border-left:5px solid var(--pr)"><h2>Configuration de l’établissement</h2><p class="mu">Profil national : <b>${natOf().n}</b> (${natISO()}) — devise ${esc(S.devise || CUR)} · système : <b>${natOf().sy}</b>. Réglez votre établissement librement : <b>niveau national</b> (proposé par LERNIX), <b>niveau établissement</b> (persiste) et <b>niveau année scolaire</b> (${esc(S.year)}) — chaque modification est historisée et rien n’est imposé.</p><div class="row" style="flex-wrap:wrap;gap:6px">${CQT.map(([k, l]) => `<button class="${CQV === k ? 'p' : ''}" onclick="CQV='${k}';go()">${l}</button>`).join('')}</div></div>`;
const CQGEN = () => {
  const g = (S.conf && S.conf.gen) || {};
  return `<div class="cd"><h3>Informations générales</h3><label>Nom de l’établissement<input id="cfschool" value="${esc(S.school)}" onchange="cfSchool()"></label><div class="row"><label>Ville / adresse<input value="${esc(g.ville || '')}" onchange="cfSchoolG('ville',this.value)"></label><label>Type d’établissement<input value="${esc(g.type || '')}" onchange="cfSchoolG('type',this.value)"></label></div><p class="mu">La langue de gestion et le format de date s’appliquent à tout l’espace.</p><div class="row">${cfSel('lang', 'Langue principale', CN.lang, Object.entries(LANGS), { ec: 1 })}${cfSel(
    'dfmt',
    'Format des dates',
    CN.dfmt || 'jj/mm/aaaa',
    [
      ['jj/mm/aaaa', 'jj/mm/aaaa'],
      ['jj/mm/aa', 'jj/mm/aa'],
      ['aaaa-mm-jj', 'aaaa-mm-jj'],
    ],
    { ec: 1 },
  )}</div></div>`;
};
const CQNAT = () => {
  const d = natOf(),
    pr = d.pr != null && d.pr >= 0 ? PORTALS[d.pr] : null;
  return `<div class="cd"><h3>Pays et système éducatif</h3><div class="row">${cfRow('Pays', d.n)}${cfRow('Devise nationale', d.dv)}${cfRow('Langues officielles', d.lg.join(', '))}${cfRow('Statut du système proposé', d.sy)}</div>${
    d.ex && Object.keys(d.ex).length
      ? `<p class="mu">Examens nationaux proposés (${d.exs}) : ${Object.entries(d.ex)
          .map(([k, v]) => k + ' — ' + v)
          .join(' · ')}. Ces sigles sont à confirmer avec l’administration de votre pays.</p>`
      : '<p class="mu">Examens nationaux : « à configurer » — renseignez les examens préparés dans votre système (onglet Examens).</p>'
  }${pr ? `<p class="mu">Portail de résultats connu : <a href="${pr.u}" target="_blank" rel="noopener">${pr.n}</a> (${pr.ex}).</p>` : ''}<label>Changer de profil national<select id="cnat" onchange="natChange()"><option value="">— choisir un pays —</option>${Object.entries(
    NATS,
  )
    .sort((a, b) => a[1].n.localeCompare(b[1].n))
    .map(([k, v]) => `<option value="${k}">${v.n}</option>`)
    .join(
      '',
    )}</select></label><p class="mu">Le changement met à jour devise, examens proposés et modes de paiement compatibles — jamais vos données.</p></div>`;
};
const CQORG = () => {
  const cyc = Object.keys(CN.cl || {}),
    matsC = (S.confYears[S.year] && S.confYears[S.year].mats) || (S.conf && S.conf.mats) || {};
  return `<div class="cd"><h3>Cycles et niveaux (organisation pédagogique)</h3>${cyc.map((k) => `<div style="border-top:1px solid var(--bd);padding-top:8px;margin-top:8px"><div class="row"><label style="flex:2">Niveaux du cycle « ${CYLBL[k] || k} » <span class="mu" style="font-weight:400;font-size:12px">— séparés par des virgules</span><input value="${esc((CN.cl[k] || []).join(', '))}" onchange="cfCycNiv('${k}',this.value)"></label><button onclick="cfCycDel('${k}')">Supprimer le cycle</button></div><p class="mu">${S.classes.some((x) => x.cyc === k) ? 'Des classes sont rattachées à ce cycle.' : 'Aucune classe rattachée à ce cycle.'}</p></div>`).join('')}<div class="row"><label>Nouveau cycle<input id="cycn" placeholder="Ex. Enseignement supérieur"></label><label>Niveaux<input id="cycv" placeholder="Ex. Licence 1, Licence 2"></label><button class="p" onclick="cfCycAdd()">Ajouter le cycle</button></div></div>
<div class="cd"><h3>Classes, séries et filières</h3><div class="row"><label>Séries du secondaire général <span class="mu" style="font-weight:400;font-size:12px">— virgules ; utilisées à la création des classes</span><input id="cfsrg" value="${esc(((CN.sr && CN.sr.gen) || []).join(', '))}"></label><button class="p" onclick="cfSrs('gen',$('#cfsrg').value)">Appliquer</button></div><div class="row"><label>Séries techniques <span class="mu" style="font-weight:400;font-size:12px">— virgules</span><input id="cfsrt" value="${esc(((CN.sr && CN.sr.tec) || []).join(', '))}"></label><button class="p" onclick="cfSrs('tec',$('#cfsrt').value)">Appliquer</button></div><div class="row"><label>Parcours professionnels <span class="mu" style="font-weight:400;font-size:12px">— virgules</span><input id="cfsrp" value="${esc((CN.prcrs || []).join(', '))}"></label><button class="p" onclick="cfPrcrs($('#cfsrp').value)">Appliquer</button></div><p class="mu">Filières techniques de la nomenclature : ${Object.keys(CN.fil || {}).join(', ') || '—'}. Les classes se créent dans le menu « Classes ».</p></div>
<div class="cd"><h3>Matières et coefficients (par cycle)</h3><p class="mu">Une matière par ligne au format « Nom;coefficient ». Ces listes s’appliquent aux classes du cycle qui n’ont pas de matières propres (voir « Matières »). Laissez vide pour garder le modèle national par défaut.</p>${cyc.map((k) => `<label>Matières du cycle « ${CYLBL[k] || k} » <span class="mu" style="font-weight:400;font-size:12px">— défaut : ${esc((matsC[k] || SUB[k] || []).map((x) => x[0] + '(' + x[1] + ')').join(', ') || 'aucune')}</span><textarea id="cym${esc(k)}" rows="2">${esc((matsC[k] || []).map((x) => x[0] + ';' + x[1]).join('\n'))}</textarea><button onclick="cfMats('${k}')">Enregistrer les matières de ce cycle</button>`).join('')}</div>`;
};
const CQPER =
  () => `<div class="cd"><h3>Périodes scolaires</h3><p class="mu">Période actuelle : <b>${esc(S.per)}</b>. Définissez vos périodes (trimestres T1,T2,T3 · semestres S1,S2 · séquences…) séparées par des virgules : elles alimentent la saisie des notes, les bulletins et les rapports.</p><label>Liste des périodes <span class="mu" style="font-weight:400;font-size:12px">— séparées par des virgules</span><input id="cfper" value="${esc(cnPer().join(', '))}"></label><button class="p" onclick="cfPer()">Appliquer les périodes</button></div>
<div class="cd"><h3>Échéances de paiement</h3><label>Dates des échéances <span class="mu" style="font-weight:400;font-size:12px">— séparées par des points-virgules, format aaaa-mm-jj</span><input id="cfech" value="${esc((S.ech || []).join('; '))}"></label><button class="p" onclick="cfEch()">Appliquer les échéances</button></div>`;
const CQEV =
  () => `<div class="cd"><h3>Types d’évaluations</h3><div class="w"><table><tr><th>Code<th>Libellé<th>Pondération<th>Catégorie<th></tr>${cnSL()
    .map(
      (t, i) =>
        `<tr><td><b>${esc(t.id)}</b><td><input value="${esc(t.lbl)}" onchange="cfEvUpd(${i},'lbl',this.value)"><td><input type="number" step="0.5" value="${t.pond || 1}" onchange="cfEvUpd(${i},'pond',this.value)"><td><select onchange="cfEvUpd(${i},'cat',this.value)">${[
          ['cont', 'Contrôle continu'],
          ['exam', 'Composition / examen'],
          ['eb', 'Hors calcul'],
        ]
          .map(([v, l]) => `<option value="${v}" ${t.cat === v ? 'selected' : ''}>${l}</option>`)
          .join('')}</select><td><button onclick="cfEvDel(${i})">Retirer</button></tr>`,
    )
    .join(
      '',
    )}</table></div><div class="row"><label>Nouvelle évaluation<input id="evn" placeholder="Ex. TP noté"></label><button class="p" onclick="cfEvAdd()">Ajouter</button></div><p class="mu">La pondération n’est utilisée que par la formule « moyenne pondérée ». « Composition / examen » désigne la note d’examen finale de la période ; « Hors calcul » ne compte pas dans la moyenne.</p></div>
<div class="cd"><h3>Barème, éliminatoire, seuil et arrondi</h3><div class="row">${cfNum('bareme', 'Barème maximal', cnBareme(), {})}${cfNum('elim', 'Note éliminatoire', CN.elim, { note: 'vide = aucune' })}${cfNum('seuil', 'Seuil de réussite', cnSeuil(), {})}</div><div class="row">${cfSel(
    'arrondi',
    'Arrondi',
    CN.arrondi,
    [
      ['none', 'Aucun'],
      ['int', 'À l’entier'],
      ['half', 'Au demi-point'],
      ['quarter', 'Au quart de point'],
    ],
    {},
  )}${cfSel(
    'formula',
    'Formule de moyenne',
    CN.formula,
    [
      ['std', 'Standard : (moyenne des contrôles + composition) / 2'],
      ['simple', 'Moyenne simple de toutes les notes'],
      ['weighted', 'Moyenne pondérée par évaluation'],
    ],
    {},
  )}</div><p class="mu">Ces réglages s’appliquent immédiatement à la saisie, aux moyennes, aux rangs et aux bulletins (aucune note saisie n’est réécrite).</p></div>
<div class="cd"><h3>Aperçu de la formule (simulateur)</h3><div class="row">${cnSL()
    .filter((t) => t.cat !== 'eb')
    .map(
      (t) =>
        `<label>${esc(t.lbl)}<input id="sim${esc(t.id)}" type="number" step="0.25" placeholder="sur ${cnBareme()}"></label>`,
    )
    .join(
      '',
    )}<button class="p" onclick="cfSim()">Calculer</button></div><p id="simres" class="mu">Résultat : —</p></div>`;
const CQCAL = () => {
  const vac = (CN.cal && CN.cal.vac) || [],
    fer = (CN.cal && CN.cal.fer) || [];
  return `<div class="cd"><h3>Vacances scolaires</h3>${vac.map((v, i) => `<div class="row"><span style="flex:1">${fd(v.d)} — ${esc(v.lib || '')}</span><button onclick="cfVacDel(${i})">Retirer</button></div>`).join('') || '<p class="mu">Aucune période de vacances configurée.</p>'}<div class="row"><label>Date<input id="cvd" type="date"></label><label>Libellé<input id="cvl" placeholder="Ex. Vacances de Noël"></label><button class="p" onclick="cfVacAdd()">Ajouter</button></div></div>
<div class="cd"><h3>Jours fériés</h3>${fer.map((v, i) => `<div class="row"><span style="flex:1">${fd(v.d)} — ${esc(v.lib || '')}</span><button onclick="cfFerDel(${i})">Retirer</button></div>`).join('') || '<p class="mu">Aucun jour férié configuré.</p>'}<div class="row"><label>Date<input id="cfd" type="date"></label><label>Libellé<input id="cfl" placeholder="Ex. Fête nationale"></label><button class="p" onclick="cfFerAdd()">Ajouter</button></div></div>
<div class="cd"><h3>Conseils de classe et journées pédagogiques</h3><p class="mu">Les conseils de classe sont fixés par l’administration avec les classes ; les échéances de paiement se règlent dans « Périodes et échéances ». Vacances et fériés configurés ici s’affichent aussi sur la page publique de l’école.</p></div>`;
};
const CQEX = () => {
  const ex = CN.exams || {},
    cyc = Object.keys(CN.cl || {}),
    exd = { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' };
  return `<div class="cd"><h3>Examens nationaux préparés (par cycle)</h3><p class="mu">Statut des sigles proposés par le profil : <b>${CN.exs}</b>. Renseignez les sigles exacts utilisés par votre pays — ils apparaissent sur les classes d’examen et les rapports.</p>${cyc.map((k) => cfTxt('exams.' + k, 'Examen du cycle « ' + (CYLBL[k] || k) + ' »', ex[k] || '', { ph: exd[k] || 'Ex. certificat d’études' })).join('')}<p class="mu">Les classes d’examen se cochent dans le menu « Classes » ; le suivi renforcé s’affiche automatiquement.</p></div>
<div class="cd"><h3>Décisions du conseil de classe</h3><div class="row">${cfNum('dec.pass', 'Seuil de passage', cnPass(), { note: 'moyenne générale minimale' })}${cfNum('dec.redo', 'Seuil de redoublement', cnRedo(), {})}</div><p class="mu">Ces seuils alimentent la « décision proposée » sur les bulletins : au-dessus de ${cnPass()} → admis(e) ; entre ${cnRedo()} et ${cnPass()} → à discuter ; en dessous de ${cnRedo()} → redoublement conseillé. La décision finale reste du ressort du conseil.</p></div>`;
};
const CQBULL = () => {
  const B = CN.bull || {};
  return `<div class="cd"><h3>Contenu des bulletins</h3><div class="row">${cfChk('bull.dec', 'Décision du conseil', B.dec, {})}${cfChk('bull.men', 'Mention', B.men, {})}${cfChk('bull.abs', 'Assiduité et discipline', B.abs, {})}</div><p class="mu">Moyennes, coefficients, rangs et appréciations automatiques sont toujours affichés ; mentions et décision proposée suivent vos seuils configurés.</p></div>
<div class="cd"><h3>Signatures et cachet</h3><div class="row">${cfTxt('bull.sign1', 'Signataire 1', B.sign1 || 'Le professeur principal', { ec: 1 })}${cfTxt('bull.sign2', 'Signataire 2', B.sign2 || 'Le chef d’établissement — visa du parent', { ec: 1 })}</div><p class="mu">Le logo et l’entête imprimés se règlent dans « Paramètres » (logo de l’école sur les imprimés).</p></div>`;
};
const CQSTAFF = () =>
  `<div class="cd"><h3>Fonctions du personnel</h3><p class="mu">Fonctions actuelles : <b>${esc(cnFoncs().join(' · '))}</b>. Adaptez les appellations à votre organisation (directeur des études, censeur, surveillant général, éducateur, comptable…), séparées par des points-virgules. Vide = liste par défaut.</p><label>Fonctions <span class="mu" style="font-weight:400;font-size:12px">— séparées par des points-virgules</span><input id="cffo" value="${esc(cnFoncs().join('; '))}"></label><button class="p" onclick="cfFoncs()">Appliquer les fonctions</button><p class="mu">Les responsabilités détaillées (permissions) sont prises en charge par les espaces dédiés : administration de l’école et espace professeur.</p></div>`;
const CQFIN = () => {
  const st = natOf();
  return `<div class="cd"><h3>Devise et modes de paiement</h3><label>Devise de l’établissement<input id="cfdev" value="${esc(S.devise || CUR)}"></label><button class="p" onclick="cfDevise()">Enregistrer la devise</button><label>Modes de paiement proposés <span class="mu" style="font-weight:400;font-size:12px">— séparés par des virgules ; registres de l’école</span><input id="cfmp" value="${esc(cnModes().join(', '))}"></label><button class="p" onclick="cfModes()">Appliquer les modes</button><p class="mu">Modes compatibles avec le profil ${st.n}, proposés automatiquement à la création ; seul le paiement en ligne réellement intégré encaisse des fonds.</p></div>
<div class="cd"><h3>Retenues et cotisations</h3><div class="row"><label>Cotisation sociale (CNSS ou équivalent, %)<input id="cfretc" type="number" step="0.1" value="${(S.ret && S.ret.cnss) || 0}"></label><label>Impôt sur traitement (ITS ou équivalent, %)<input id="cfreti" type="number" step="0.1" value="${(S.ret && S.ret.its) || 0}"></label><button class="p" onclick="cfRetSave()">Enregistrer</button></div><p class="mu">${st.sy === 'vérifié' ? 'Taux proposés par la nomenclature du profil — vérifiez-les auprès de votre administration.' : 'Taux non fournis par LERNIX pour ce pays : renseignez les pourcentages appliqués par votre administration.'} Les retenues s’appliquent aux paies du personnel.</p></div>
<div class="cd"><h3>Paiement en ligne (Fedapay)</h3><p class="mu">${FEDOK() ? '<b class="ok">Intégré et actif</b> : la scolarité et les produits digitaux sont encaissés en ligne (Mobile Money et cartes), avec reçu immédiat.' : 'Non connecté : les paiements s’enregistrent comme opérations hors ligne (espèces, mobile money, virement…). L’administration de LERNIX active l’encaissement en ligne via Fedapay.'}</p><p class="mu">Frais d’inscription, scolarité et APE : à définir par cycle dans « Finance ».</p></div>`;
};
const CQLOG = () =>
  `<div class="cd"><h3>Historique des configurations</h3><p class="mu">${S.conflog.length} modification(s) enregistrée(s). La configuration de chaque année scolaire est conservée séparément : changer un réglage ne réécrit jamais les bulletins déjà publiés.</p><button onclick="cfPin()">Épingler la configuration de ${esc(S.year)} dans le profil de l’établissement</button><div class="w"><table><tr><th>Date<th>Année<th>Réglage<th>Détail</tr>${
    S.conflog
      .slice(0, 80)
      .map(
        (l) =>
          `<tr><td>${fd(l.dt)}<td>${esc(l.yr || '')}<td>${esc(l.p || '')}<td>${esc(l.note || '')} ${l.v && l.v !== 'true' && l.v !== 'false' && l.v.length < 60 ? '<span class="mu">(' + esc(l.v) + ')</span>' : ''}</tr>`,
      )
      .join('') || '<tr><td colspan="4" class="mu">Aucune modification pour le moment.</tr>'
  }</table></div></div>`;
const CQFN = {
  gen: CQGEN,
  nat: CQNAT,
  org: CQORG,
  per: CQPER,
  ev: CQEV,
  cal: CQCAL,
  ex: CQEX,
  bull: CQBULL,
  staff: CQSTAFF,
  fin: CQFIN,
  log: CQLOG,
};
V.config = () => VCONFIG_TOP() + (CQFN[CQV] ? CQFN[CQV]() : '');
function siteAdm() {
  const id = curAcc().id;
  return (
    `<div class="cd" style="border-left:5px solid var(--pr)"><h2>Votre page publique</h2><p class="mu">Voici la page que voient les parents. Partagez son lien sur WhatsApp, Facebook ou vos affiches : elle présente l’école, vos frais et le formulaire d’inscription. Modifiez son contenu dans <a href="#parametres">Paramètres</a> → « Page d’accueil publique ».</p><div class="row"><a class="bt" target="_blank" rel="noopener" href="#ecole-${id}">Ouvrir la page publique</a><a class="bt" target="_blank" rel="noopener" href="#ecole-${id}/inscrire">Voir le formulaire d’inscription</a><button onclick="copL()">Copier le lien</button></div><p class="mu" id="cll"></p></div>
<div class="cd"><h2>Bannière et logo de votre page</h2><p class="mu">Personnalisez le haut de votre page publique : téléversez une image de bannière (photo du bâtiment, des classes, d’un événement…) et le logo de votre école. Les images sont compressées automatiquement. Sans image, un dégradé aux couleurs de votre thème est utilisé.</p><div class="row"><label>Image de bannière (large)<input type="file" accept="image/*" style="padding:6px" onchange="siteImg(this,'banner')"></label><label>Logo de l’école (carré)<input type="file" accept="image/*" style="padding:6px" onchange="siteImg(this,'logo')"></label></div>${S.site.banner ? `<p class="mu">Bannière personnalisée définie. <button onclick="S.site.banner='';save();go()">Retirer la bannière</button></p>` : ''}${S.site.logo ? `<p class="mu">Logo personnalisé défini. <button onclick="S.site.logo='';save();go()">Retirer le logo</button></p>` : ''}</div>` +
    siteBody()
  );
}
function siteImg(inp, what) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  if (!/^image\//.test(f.type)) {
    alertDlg('Fichier invalide', 'Choisissez une image (JPEG ou PNG).');
    return;
  }
  imgDown(
    f,
    (d) => {
      S.site[what] = d;
      save();
      go();
    },
    what === 'banner' ? 1600 : 300,
  );
}
V.site = () => siteAdm();
function copL() {
  const u = location.href.split('#')[0] + '#ecole-' + curAcc().id,
    fallback = () => {
      $('#cll').textContent = 'Copiez ce lien : ' + u;
    };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(u).then(() => {
      $('#cll').textContent = 'Lien copié : ' + u;
    }, fallback);
  } else fallback();
}
/* ================= Formulaire d’inscription du parent ================= */
V.inscrire = () => {
  const P = S.pub;
  return `<div class="cd"><h2>Inscrire mon enfant — ${esc(S.school)}</h2><h4>L’enfant</h4><div class="row"><label>Nom<input id="in"></label><label>Prénoms<input id="ip"></label></div><div class="row"><label>Sexe<select id="is"><option>F<option>M</select></label><label>Date de naissance<input id="id" type="date"></label><label>Classe souhaitée<select id="ic" onchange="fi()">${clsOpts()}</select></label></div><label>École précédente (facultatif)<input id="ie"></label><h4>Le parent ou tuteur</h4><div class="row"><label>Nom et prénoms<input id="ia"></label><label>Téléphone WhatsApp<input id="it" type="tel" placeholder="Ex. +229 0197000011"></label></div><h4>Frais d’inscription</h4><p>Montant à payer : <b id="im"></b></p><p class="mu">Le paiement des frais se fait <b>directement sur la plateforme LERNIX</b> : dès l’acceptation du dossier et l’attribution du matricule, le bouton « Payer en ligne » apparaît dans l’espace élèves &amp; parents (Fedapay — Mobile Money et cartes). Le secrétariat reste disponible pour un paiement en espèces.</p><div class="row"><label>Mode de paiement prévu<select id="ix" onchange="fi()"><option>En ligne via LERNIX (Fedapay)</option><option>Au secrétariat de l’école</option></select></label></div><p id="ie2" class="d"></p><button class="p" onclick="inscSend()">Envoyer ma demande</button><p class="mu" style="margin-top:10px"><a href="#ecole-${CTX.pub}">Retour à l’accueil de l’école</a></p></div>`;
};
function fi() {
  const c = $('#ic').value;
  $('#im').textContent = F(S.fees[lvl(c)].insc);
}
function inscSend() {
  const g = (i) => $('#' + i).value.trim(),
    n = g('in'),
    p = g('ip'),
    pa = g('ia'),
    t = g('it'),
    mo = g('ix');
  if (!n || !p || !g('id') || !pa || !t) {
    $('#ie2').textContent = 'Complétez tous les champs du formulaire.';
    return;
  }
  const cl = g('ic'),
    d = {
      c: 'INS-' + Date.now().toString(36).toUpperCase(),
      n,
      p,
      s: g('is'),
      d: g('id'),
      cl,
      e: g('ie'),
      pa,
      t,
      m: S.fees[lvl(cl)].insc,
      mo,
      dt: today(),
      st: 'À vérifier',
    };
  if (CTX.pub) {
    try {
      const j = JSON.parse(localStorage.getItem(dkey(CTX.pub)));
      j.dem = j.dem || [];
      j.dem.push(d);
      localStorage.setItem(dkey(CTX.pub), JSON.stringify(j));
    } catch (e) {}
  } else {
    S.dem.push(d);
    save();
  }
  const msg = `Demande d’inscription ${d.c}\nÉlève : ${p} ${n} (${d.s}), né(e) le ${fd(d.d)}\nClasse souhaitée : ${cl}\nParent : ${pa}, ${t}\nPaiement : ${off ? 'à l’école' : F(d.m) + ' par ' + mo + ', réf. ' + rf}\nDOSSIER:${btoa(unescape(encodeURIComponent(JSON.stringify(d))))}`;
  $('#app').innerHTML =
    `<div class="cd"><h2>Demande enregistrée</h2><p>Numéro de dossier : <b>${d.c}</b></p><p>Dernière étape : envoyez votre dossier à l’école par WhatsApp. Le secrétariat vérifie le paiement puis confirme l’inscription.</p>${S.pub.wa ? `<p><a class="bt" style="background:var(--pr);color:#fff;border-color:var(--pr)" target="_blank" rel="noopener" href="https://wa.me/${wa(S.pub.wa)}?text=${encodeURIComponent(msg)}">Envoyer le dossier par WhatsApp</a></p>` : '<p class="mu">Présentez ce numéro de dossier au secrétariat de l’école.</p>'}<p><a href="#ecole-${CTX.pub}">Retour à l’accueil</a></p></div>`;
}
/* ================= Annuaire des établissements ================= */
let EQ = '',
  EF = '',
  ES = '',
  EM = '',
  EP = '';
const dirData = () =>
    accs
      .filter((a) => !a.dis)
      .map((a) => {
        let x = null;
        try {
          x = JSON.parse(localStorage.getItem(dkey(a.id)));
        } catch (e) {}
        return x
          ? {
              id: a.id,
              name: x.school || a.school,
              sl: (x.site && x.site.slogan) || '',
              adr: ((x.site && x.site.adr) || '').split('\n')[0],
              tel: (x.site && x.site.tel) || '',
              st: x.students || [],
            }
          : null;
      })
      .filter(Boolean),
  dirCards = () => {
    const qq = EQ.toLowerCase(),
      cards = dirData()
        .filter(
          (d) =>
            (!qq ||
              (
                d.name +
                ' ' +
                d.adr +
                ' ' +
                d.sl +
                ' ' +
                [...new Set(d.st.map((s) => s.classe))].join(' ')
              )
                .toLowerCase()
                .includes(qq)) &&
            (!EF || d.st.some((s) => lvl(s.classe) === EF)),
        )
        .map((d) => {
          const cy = [...new Set(d.st.map((s) => lvl(s.classe)))].filter(Boolean),
            fl = [...new Set(d.st.map((s) => filOf(s.classe)).filter(Boolean))];
          return `<div class="fc0"><h3>${esc(d.name)}</h3><p class="mu">${esc(d.sl)}</p><p>${d.adr ? esc(d.adr) + ' · ' : ''}${d.st.length} élève(s)${d.tel ? ' · ' + esc(d.tel) : ''}</p><p>${cy.map((c) => `<span class="b t2" style="margin-right:4px">${CYLBL[c]}</span>`).join('')}</p>${fl.length ? `<p class="mu">Filières du 2nd cycle : ${fl.map((f) => '<b>' + esc(f) + '</b>').join(', ')}</p>` : ''}<div class="row" style="margin:8px 0 0"><a class="bt" href="#ecole-${d.id}">Voir l’école</a><a class="bt" style="background:var(--pr);color:#fff;border-color:var(--pr)" href="#ecole-${d.id}/inscrire">Inscrire mon enfant</a><a class="bt" href="#eleve-${d.id}">Suivi élève</a></div></div>`;
        })
        .join('');
    return (
      cards ||
      `<div class="fc0" style="text-align:center"><h3>${dirData().length ? 'Aucun établissement trouvé pour cette recherche' : 'L’annuaire attend sa première école'}</h3><p class="mu">${dirData().length ? 'Essayez un autre mot-clé, un autre cycle, ou parcourez tous les établissements.' : 'Les établissements créés sur LERNIX apparaissent ici automatiquement avec leur page publique : présentation, frais, annonces, résultats et inscriptions en ligne. Votre école peut être la première !'}</p><p><a class="bt" style="background:var(--pr);color:#fff;border-color:var(--pr)" href="#creer">Créer l’espace de mon école</a></p></div>`
    );
  };
V.ecoles = () =>
  `<h2 class="sec" style="margin-top:6px">Annuaire des établissements</h2><p class="mu">Tous les établissements présents sur LERNIX : recherchez par nom, ville, cycle ou filière, consultez leur page publique (présentation, frais, annonces, résultats) et inscrivez votre enfant en ligne.</p><div class="cd"><div class="row"><input id="eq" placeholder="Rechercher : nom d’école, ville, cycle, filière…" oninput="EQ=this.value;$('#dl').innerHTML=dirCards()"><select onchange="EF=this.value;$('#dl').innerHTML=dirCards()"><option value="">Tous les cycles</option>${Object.keys(
    CN.cl,
  )
    .map((k) => `<option value="${k}" ${EF === k ? 'selected' : ''}>${CYLBL[k]}</option>`)
    .join(
      '',
    )}</select></div><div id="dl">${dirCards()}</div></div><p class="mu">Votre école n’est pas encore dans l’annuaire ? <a href="#creer">Créez son espace LERNIX</a> : sa page publique y figurera automatiquement.</p>`;
/* ================= Espace élèves & parents (par matricule) ================= */
const withS = (id, fn) => {
  let x = null;
  try {
    x = JSON.parse(localStorage.getItem(dkey(id)));
  } catch (e) {}
  if (!x || !x.students) return null;
  const bak = window.S === undefined ? undefined : S,
    bc = CUR;
  S = x;
  CUR = x.devise || 'FCFA';
  const r = fn();
  S = bak;
  CUR = bc;
  return r;
};
const eleveSel = () =>
  dirData()
    .map((d) => `<option value="${d.id}" ${d.id === ES ? 'selected' : ''}>${esc(d.name)}</option>`)
    .join('');
V.eleve = () => {
  if (!ES) {
    const d0 = dirData()[0];
    ES = d0 ? d0.id : '';
  }
  const body = ES ? withS(ES, eleveBody) : null;
  return `<h2 class="sec" style="margin-top:6px">Espace élèves & parents</h2><p class="mu">Un seul numéro, le <b>matricule</b> : chaque élève en possède un, attribué par son établissement (il figure sur les reçus, les bulletins et les documents de l’école). Entrez-le avec le nom de l’établissement pour consulter les notes, moyennes, bulletins, contributions, assiduité et annonces de l’école.</p><div class="cd"><div class="row"><label>Établissement<select onchange="ES=this.value;go()">${eleveSel()}</select></label><label>Matricule de l’élève<input id="evm" value="${esc(EM)}" placeholder="Ex. EC26-0001" onkeydown="if(event.key==='Enter'){EM=this.value.trim();go()}"></label><button class="p" onclick="EM=$('#evm').value.trim();go()">Consulter</button>${FEDOK() ? '<button onclick="payOL(ES)">Payer en ligne</button>' : ''}</div>${!ES ? '<p class="mu">Aucun établissement disponible pour le moment : les écoles créées sur LERNIX apparaissent ici dès qu’elles ont leurs élèves. <a href="#creer">Créer l’espace d’une école</a></p>' : ''}</div>${body || ''}`;
};
function eleveBody() {
  if (!EM) return '';
  const s = S.students.find((y) => y.mat.toLowerCase() === EM.toLowerCase());
  if (!s)
    return `<div class="cd" style="border-left:5px solid var(--rd)"><h3>Matricule « ${esc(EM)} » introuvable</h3><p class="mu">Vérifiez le matricule auprès du secrétariat de l’établissement choisi : il figure sur les reçus de paiement et les bulletins.</p></div>`;
  const p = EP || S.per,
    L = lvl(s.classe),
    sb = sbFor(s.classe),
    g = mg(s, p),
    r = rk(s, p),
    ps = S.pay.filter((x) => x.sid === s.id),
    ab = [...S.abs.filter((a) => a.sid === s.id)].sort((a, b) => b.date.localeCompare(a.date)),
    ann = annL().slice(0, 4);
  return (
    `<div class="cd" style="border-left:5px solid var(--pr)"><h2>${esc(s.nom + ' ' + s.prenom)}</h2><p class="mu">${esc(s.mat)} · ${esc(s.classe)} — ${CYLBL[L]} · ${esc(S.school)}${s.dn ? ' · né(e) le ' + fd(s.dn) : ''}</p><p>${esc((S.site && S.site.slogan) || '')}</p></div>
<div class="cd"><div class="row"><h2 style="margin:0">Bulletin de notes</h2><select style="width:auto" onchange="EP=this.value;go()">${PER.map((x) => `<option ${x === p ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
${g != null ? `<p>Moyenne générale : <b>${D(g)}/20</b>${r ? ' · rang ' + r[0] + ' sur ' + r[1] : ''} · <b>${apr(g)}</b></p>` : ''}
${
  sb.length
    ? `<div class="w"><table><tr><th>Matière<th>Coef${cnSL()
        .map((t) => `<th>${esc(t.lbl)}`)
        .join('')}<th>Moyenne</tr>${sb
        .map(([m, k]) => {
          const v = mm(s, m, p);
          return `<tr><td>${m}<td>${k}${SL.map((t) => `<td>${nt(s, m, p, t) ?? '–'}`).join('')}<td class="${v != null && v < cnSeuil() ? 'd' : ''}"><b>${v == null ? '–' : D(v)}</b></tr>`;
        })
        .join(
          '',
        )}</table></div><p class="mu">Moyennes par période : ${PER.map((x) => x + ' ' + (mg(s, x) == null ? '–' : D(mg(s, x)))).join(' · ')}</p>`
    : '<p class="mu">Aucune note publiée pour ce niveau pour le moment.</p>'
}
<p class="mu">Résultats d’examens officiels (CEP, BEPC, BAC) : <a href="https://eresultats.bj" target="_blank" rel="noopener">eresultats.bj</a> et portails nationaux des autres pays.</p></div>
<div class="cd"><h2>Contributions scolaires</h2><p>Total dû : <b>${F(fee(s))}</b> · Versé : <b class="ok">${F(paid(s))}</b> · Reste à payer : <b class="${bal(s) > 0 ? 'd' : 'ok'}">${F(Math.max(0, bal(s)))}</b></p>${ps.length ? `<div class="w"><table><tr><th>Date<th>Motif<th>Mode<th class="r">Montant</tr>${ps.map((x) => `<tr><td>${fd(x.date)}<td>${x.motif}<td>${x.mode}<td class="r">${F(x.montant)}</tr>`).join('')}</table></div>` : '<p class="mu">Aucun versement enregistré pour le moment.</p>'}<p class="mu">Paiement auprès de l’économat ou par Mobile Money selon les modalités de l’école.</p></div>
<div class="cd"><h2>Assiduité et discipline</h2>${
      ab.length
        ? `<div class="w"><table><tr><th>Date<th>Nature<th>Cours<th>Motif</tr>${ab
            .slice(0, 10)
            .map(
              (a) =>
                `<tr><td>${fd(a.date)}<td>${a.type}<td>${esc(a.cours || '–')}<td>${esc(a.motif || '')}</tr>`,
            )
            .join('')}</table></div>`
        : '<p class="ok">Aucune absence ni retard signalé — bravo !</p>'
    }</div>
<div class="cd"><h2>Annonces de l’école</h2>${ann.length ? ann.map((x) => `<div style="border-top:1px solid var(--bd);padding:8px 0"><b>${esc(x.titre)}</b> <span class="b t${TYP.indexOf(x.type)}">${x.type}</span><br><small class="mu">${fd(x.dt)}</small><p class="mu" style="margin:4px 0 0">${esc(x.txt)}</p></div>`).join('') : '<p class="mu">Aucune annonce pour le moment.</p>'}</div>
<div class="cd"><h2>Contacter l’école</h2><p>${S.site && S.site.adr ? esc(S.site.adr) + '<br>' : ''}${S.site && S.site.tel ? 'Téléphone : ' + esc(S.site.tel) : ''}</p>${S.pub && S.pub.wa ? `<a class="bt" style="background:var(--pr);color:#fff;border-color:var(--pr)" target="_blank" rel="noopener" href="https://wa.me/${wa(S.pub.wa)}">Écrire sur WhatsApp</a>` : ''}</div>` +
    ctEleve(s)
  );
}
function goPortal() {
  const u = $('#portal').value;
  if (u) window.open(u, '_blank', 'noopener');
}
/* ================= Console de la plateforme (créateur — non reliée à l'interface publique) ================= */
function admStores() {
  return accs
    .map((a) => {
      let j = null;
      try {
        j = JSON.parse(localStorage.getItem(dkey(a.id)));
      } catch (e) {}
      return j && j.students ? { a, j } : null;
    })
    .filter(Boolean);
}
function admWdList() {
  const L = [];
  admStores().forEach((k) => (k.j.wd || []).forEach((w) => L.push({ a: k.a, j: k.j, w })));
  return L.sort((x, y) =>
    (y.w.d + (y.w.st === 'En attente' ? '0' : '1')).localeCompare(
      x.w.d + (x.w.st === 'En attente' ? '0' : '1'),
    ),
  );
}
function admWdB(w) {
  return w.st === 'Payée'
    ? '<span class="b b1">Payée — le ' + fd(w.payD) + '</span>'
    : w.st === 'Approuvée'
      ? '<span class="b b1" style="background:#e8f0fe;color:#1a4b8f">Approuvée — envoi le ' +
        fd(w.payD) +
        '</span>'
      : w.st === 'Refusée'
        ? '<span class="b b2" style="background:#fdecea;color:#a3281b">Refusée' +
          (w.motif ? ' : ' + esc(w.motif) : '') +
          '</span>'
        : '<span class="b b2">En attente</span>';
}
function admWdAct(id, ec, act) {
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(ec)));
  } catch (e) {}
  if (!j || !j.wd) return;
  const w = j.wd.find((x) => x.id === id);
  if (!w) return;
  if (act === 'ap') {
    w.st = 'Approuvée';
    w.payD = addD(today(), 3);
    lg(
      'admin',
      'retrait',
      'Demande de ' +
        j.school +
        ' approuvée : ' +
        F(w.mt) +
        ' FCFA — envoi sous 3 jours (le ' +
        fd(w.payD) +
        ')',
    );
  }
  if (act === 'pay') {
    w.st = 'Payée';
    w.payD = w.payD || today();
    lg('admin', 'retrait', 'Fonds envoyés à ' + j.school + ' : ' + F(w.mt) + ' FCFA');
  }
  if (act === 'ref') {
    w.st = 'Refusée';
    lg(
      'admin',
      'retrait',
      'Demande de ' + j.school + ' refusée : ' + F(w.mt) + ' FCFA remis à disposition de l’école',
    );
  }
  localStorage.setItem(dkey(ec), JSON.stringify(j));
  if (ses === ec) loadData();
  go();
}
function admWdRef(id, ec) {
  dlgConfirm(
    'Refuser cette demande de retrait ?',
    'Le montant redevient disponible pour l’école ; elle est informée du refus dans son espace « Finance ».',
    () => admWdAct(id, ec, 'ref'),
  );
}
function admFed(clear) {
  if (clear) {
    localStorage.removeItem('scolyra-fedapay');
    lg('admin', 'fedapay', 'Configuration Fedapay locale retirée');
  } else {
    lg(
      'admin',
      'fedapay',
      'Tentative bloquée : les clés Fedapay ne peuvent pas être stockées dans le navigateur',
    );
  }
  go();
}
function shellAdm() {
  return `<div class="top" data-notr><div style="display:flex;gap:11px;align-items:center;min-width:0"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block;flex:0 0 auto"><div style="min-width:0"><h1>Console plateforme</h1><small>Espace privé du créateur de LERNIX</small></div></div><div class="mn">${vcBtn()}<button class="wt" onclick="admOut()">Fermer la console</button></div></div><nav id="an"></nav>`;
}
function admOut() {
  localStorage.removeItem('scolyra-admin');
  sessionStorage.removeItem('lernix-admin-session');
  location.hash = 'accueil';
}
function trialOfD(a) {
  return Math.max(
    0,
    Math.ceil((new Date(a.trialEnd + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5),
  );
}
function admSt(a) {
  return a.dis ? 'Désactivée' : 'Active' + (a.com ? ' · commissions ' + F(a.com) : '');
}
V.admin = () => {
  const q = (window.__adq || '').toLowerCase(),
    L = accs
      .map((a) => {
        let j = null,
          raw = '';
        try {
          raw = localStorage.getItem(dkey(a.id)) || '';
          j = JSON.parse(raw);
        } catch (e) {}
        return {
          a,
          n: j && j.students ? j.students.length : 0,
          sz: Math.round(raw.length / 102.4) / 10,
        };
      })
      .filter((k) => !q || (k.a.school + ' ' + k.a.email).toLowerCase().includes(q));
  const tot = {
    ec: accs.length,
    el: L.reduce((s, k) => s + k.n, 0),
    tr: accs.filter((a) => a.plan !== 'premium' && a.trialEnd >= today()).length,
    pr: accs.filter((a) => a.plan === 'premium').length,
    ex: accs.filter((a) => a.plan !== 'premium' && (!a.trialEnd || a.trialEnd < today())).length,
  };
  const TOTC = accs.reduce(
      (o, a) => {
        o.c += a.com || 0;
        o.n += (a.comlog || []).length;
        return o;
      },
      { c: 0, n: 0 },
    ),
    WD = admWdList();
  return `<div data-notr><div class="kp"><div><b>${tot.ec}</b><span>Établissements inscrits</span></div><div><b>${tot.el}</b><span>Élèves suivis</span></div><div><b>${tot.tr}</b><span>Essais en cours</span></div><div><b class="ok">${tot.pr}</b><span>Activations Premium</span></div><div><b class="d">${tot.ex}</b><span>Essais terminés</span></div><div><b style="color:var(--rd)">${TCK().filter((x) => x.st === 'Ouvert').length}</b><span>Réclamations ouvertes</span></div></div>
${lgBlock()}
<div class="cd"><h2>Établissements (${accs.length})</h2><input id="adq" placeholder="Rechercher : nom d’école ou e-mail" value="${esc(window.__adq || '')}" oninput="window.__adq=this.value;go()"><div class="w"><table><tr><th>Établissement<th>Créé le<th>Fin d’essai<th>Statut<th>Élèves<th>Taille<th></tr>
${L.map((k) => `<tr><td><b>${esc(k.a.school)}</b><br><small class="mu">${esc(k.a.email)}</small><td>${fd(k.a.created)}<td>${k.a.trialEnd ? fd(k.a.trialEnd) : '–'}<td><span class="b ${k.a.dis ? 'b2' : k.a.plan === 'premium' ? 'b1' : ''}">${admSt(k.a)}</span><td>${k.n}<td>${k.sz} Ko<td class="r"><a class="bt" target="_blank" rel="noopener" href="#ecole-${k.a.id}">Page</a> <button onclick="admExt('${k.a.id}')">+15 j</button> <button onclick="admPrem('${k.a.id}')">${k.a.plan === 'premium' ? 'Retirer Premium' : 'Mettre Premium'}</button> <button onclick="admDis('${k.a.id}')">${k.a.dis ? 'Réactiver' : 'Désactiver'}</button> <button style="border-color:var(--rd);color:var(--rd)" onclick="admDel('${k.a.id}')">Supprimer</button></tr>`).join('') || '<tr><td colspan="7" class="mu">Aucun établissement.</tr>'}</table></div></div>
<div class="cd"><h2>Thème par défaut de la plateforme</h2><p class="mu">Couleur utilisée sur la page d’accueil et les pages qui n’ont pas choisi leur propre couleur. Chaque école choisit la sienne dans Paramètres → Apparence.</p><div class="row">${THS.map(([n, c], i) => `<button style="width:44px;height:44px;border-radius:12px;background:${c};border:3px solid ${(localStorage.getItem('scolyra-theme') || '1') === String(i + 1) ? 'var(--tx)' : 'transparent'}" onclick="admTheme(${i + 1})" aria-label="${n}"></button>`).join('')}</div></div>
<div class="cd"><h2>API Fedapay — paiement en ligne</h2><p class="mu"><b>Configuration bloquée côté navigateur.</b> Les clés Fedapay doivent être conservées sur un serveur et utilisées avec un webhook vérifié. Cette version locale ne collecte plus de clé privée et ne confirme aucun paiement automatiquement.</p><button onclick="admFed(1)">Retirer toute ancienne clé locale</button></div>
<div class="cd"><h2>Commissions LERNIX (1,5 % par transaction)</h2><div class="kp" style="margin:0"><div><b>${F(TOTC.c)}</b><span>Commissions cumulées</span></div><div><b>${TOTC.n}</b><span>Transactions facturées</span></div><div><b>${accs.filter((a) => (a.com || 0) > 0).length}</b><span>Écoles concernées</span></div></div></div>
<div class="cd"><h2>Demandes de retrait des écoles</h2><p class="mu">Chaque demande lancée depuis l’espace « Finance » d’une école arrive ici. Approuvez-la : l’école voit que l’argent part sous 3 jours. Marquez-la « payée » après l’envoi des fonds ; refusez-la si nécessaire, le montant redevient disponible.</p>${WD.length ? `<div class="w"><table><tr><th>École<th>Demande<th>Montant<th>Moyen<th>Destination<th>Statut<th></tr>${WD.map((k) => `<tr><td><b>${esc(k.j.school)}</b><td>${fd(k.w.d)}<td><b>${F(k.w.mt)}</b><td>${esc(k.w.moyen)}<td>${esc(k.w.dest)}<td>${admWdB(k.w)}<td class="r">${k.w.st === 'En attente' ? `<button onclick="admWdAct('${k.w.id}','${k.a.id}','ap')">Approuver</button> <button onclick="admWdRef('${k.w.id}','${k.a.id}')">Refuser</button>` : k.w.st === 'Approuvée' ? `<button class="p" onclick="admWdAct('${k.w.id}','${k.a.id}','pay')">Marquer payée</button>` : ''}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune demande de retrait.</p>'}</div>
<div class="cd"><h2>Codes d’abonnement Premium</h2><p class="mu">Chaque code s’utilise une seule fois : dès qu’une école l’active, il est épuisé. Vérifiez le paiement (capture reçue dans le chat), générez un code puis transmettez-le à l’école dans le chat.</p><button class="p" onclick="admCode()">Générer un code d’activation</button>${
    codes.length
      ? `<div class="w" style="margin-top:10px"><table><tr><th>Code<th>Créé le<th>Statut<th></tr>${[
          ...codes,
        ]
          .reverse()
          .map(
            (k) =>
              `<tr><td><b>${k.code}</b><td>${fd(k.created)}<td>${k.used ? `<span class="b b2">Épuisé — ${esc(k.usedSchool || '')} (${fd(k.usedAt)})</span>` : '<span class="b b1">Disponible</span>'}<td class="r">${k.used ? '' : '<button onclick="copierCode(\'' + k.code + '\',this)">Copier</button>'}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu" style="margin-top:10px">Aucun code généré pour l’instant.</p>'
  }</div>
<div class="cd"><h2>Notifications aux établissements</h2><p class="mu">Envoie une information à toutes les écoles ou à une seule. Les notifications sont conservées pour toujours : rien ne peut les supprimer.</p><div class="row"><label>Titre<input id="nti"></label><label>Destinataires<select id="ncib"><option value="all">Toutes les écoles</option>${accs.map((a) => `<option value="${a.id}">${esc(a.school)}</option>`).join('')}</select></label></div><label>Message<textarea id="nms" rows="2"></textarea></label><button class="p" onclick="admNotif()">Envoyer la notification</button>${
    notifs.length
      ? `<div class="w" style="margin-top:10px"><table><tr><th>Date<th>Destinataires<th>Notification</tr>${[
          ...notifs,
        ]
          .reverse()
          .map(
            (n) =>
              `<tr><td>${fd(n.dt)}<td>${n.cib === 'all' ? 'Toutes les écoles' : esc((accs.find((a) => a.id === n.cib) || {}).school || 'École retirée')}<td style="white-space:normal;min-width:220px"><b>${esc(n.titre)}</b><br><span class="mu">${esc(n.msg)}</span></tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu" style="margin-top:10px">Aucune notification envoyée pour l’instant.</p>'
  }</div>
<div class="cd"><h2>Réclamations des établissements</h2><p class="mu">Toutes les réclamations ouvertes depuis les espaces écoles (menu « Assistance »). Chaque réponse écrite est horodatée et visible par l’école ; le journal de la plateforme conserve tout le fil.</p>${
    TCK().length
      ? `<div class="w"><table><tr><th>Date<th>Établissement<th>Sujet<th>Statut<th></tr>${[...TCK()]
          .reverse()
          .map(
            (t) =>
              `<tr><td>${fd(t.dt)}<td><b>${esc(t.school)}</b><td style="white-space:normal;min-width:180px"><b>${esc(t.suj)}</b><br><small class="mu">${esc(t.cat)} · ${esc(t.msg).slice(0, 140)}${t.msg.length > 140 ? '…' : ''}</small><td><span class="b ${t.st === 'Ouvert' ? 'b2' : 'b1'}">${t.st}</span><td class="r"><button class="p" onclick="admTck('${t.id}')">Traiter</button></tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucune réclamation pour le moment.</p>'
  }</div>
<div class="cd"><h2>Chat avec les établissements</h2><p class="mu">Les écoles vous écrivent depuis leur menu « Assistance ». Chaque conversation est conservée : rien ne peut être supprimé. C’est ici que vous recevez les captures d’écran de paiement et où vous transmettez les codes d’activation.</p>${chatList()}</div>
<div class="cd"><h2>Export des données</h2><p class="mu">Fichier JSON contenant les comptes et les données de toutes les écoles enregistrées dans ce navigateur.</p><button onclick="admExport()">Exporter tout (.json)</button></div>
<div class="cd"><h2>Rappel</h2><p class="mu">Cette console n’est accessible que par la connexion dédiée et n’apparaît nulle part dans l’interface publique. Les écoles désactivées ne peuvent plus ouvrir leur espace ni publier leur page.</p></div><div class="cd"><h2>E-mail transactionnel (Brevo)</h2><p class="mu"><b>Configuration désactivée côté navigateur.</b> Les clés API Brevo ne doivent jamais être copiées dans le code ou dans localStorage. Utilisez un backend serveur avec un secret Brevo en variable d’environnement. Le mode hors-ligne doit uniquement servir au développement local.</p><button onclick="localStorage.removeItem('scolyra-brevo'); localStorage.removeItem('scolyra-brvt'); go()">Retirer toute ancienne configuration locale</button></div></div>`;
};
function admExt(id) {
  const a = accs.find((x) => x.id === id);
  a.trialEnd = addD(a.trialEnd && a.trialEnd >= today() ? a.trialEnd : today(), 15);
  lg('école', 'essai étendu', '+15 jours — nouvelle fin : ' + a.trialEnd, a.school);
  pAccs();
  go();
}
function admPrem(id) {
  const a = accs.find((x) => x.id === id);
  a.plan = a.plan === 'premium' ? 'decouverte' : 'premium';
  lg(
    'abonnement',
    a.plan === 'premium' ? 'activation premium' : 'retrait premium',
    '— ' + a.school,
    a.school,
  );
  pAccs();
  go();
}
function admDis(id) {
  const a = accs.find((x) => x.id === id);
  a.dis = !a.dis;
  lg('école', a.dis ? 'désactivation' : 'réactivation', '— ' + a.school, a.school);
  if (a.dis && ses === id) {
    ses = '';
    localStorage.removeItem(SESK);
  }
  pAccs();
  go();
}
function admDel(id) {
  const a = accs.find((x) => x.id === id);
  dlgConfirm(
    'Supprimer l’établissement ?',
    'Le compte ' +
      a.email +
      ' (« ' +
      a.school +
      ' ») et toutes ses données seront effacés de ce navigateur.',
    () => {
      lg('école', 'suppression', 'Compte et données effacés — ' + a.email, a.school);
      localStorage.removeItem(dkey(a.id));
      accs = accs.filter((x) => x.id !== id);
      if (ses === id) {
        ses = '';
        localStorage.removeItem(SESK);
      }
      pAccs();
      go();
    },
  );
}
function admExport() {
  const all = accs.map((a) => ({
    compte: a,
    donnees: JSON.parse(localStorage.getItem(dkey(a.id)) || 'null'),
  }));
  const b = new Blob([JSON.stringify(all, null, 1)], { type: 'application/json' }),
    el = document.createElement('a');
  el.href = URL.createObjectURL(b);
  el.download = 'scolyra-export-' + today() + '.json';
  document.body.appendChild(el);
  el.click();
  el.remove();
}
function admTheme(n) {
  localStorage.setItem('scolyra-theme', String(n));
  applyTheme(String(n));
  go();
}
/* ================= Codes, notifications, chat (console + espace école) ================= */
function copTxt(id) {
  const el = $('#' + id);
  if (el) {
    el.select && el.select();
    try {
      navigator.clipboard.writeText(el.value);
    } catch (e) {
      document.execCommand('copy');
    }
  }
}
function copierCode(c, b) {
  try {
    navigator.clipboard.writeText(c);
  } catch (e) {}
  if (b) b.textContent = 'Copié';
}
function admCode() {
  const dg = (n) => {
      let s = '';
      for (let i = 0; i < n; i++) s += '0123456789'[Math.floor(Math.random() * 10)];
      return s;
    },
    dl = (n) => {
      let s = '';
      for (let i = 0; i < n; i++) s += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)];
      return s;
    };
  let code,
    tries = 0;
  do {
    code = 'BLG-' + dg(8) + dl(2);
  } while (codes.some((k) => k.code === code) && ++tries < 80);
  codes.push({ code, created: today(), used: false });
  lg('abonnement', 'code généré', code);
  pCodes();
  $('#dlg').innerHTML =
    `<h3>Code d’activation généré</h3><p>Format officiel : <b>BLG-</b> suivi de 8 chiffres et 2 lettres (10 caractères). Transmettez ce code à l’école dans le chat, après vérification de sa capture de paiement. Un code sert une seule fois : il sera épuisé dès son utilisation, et aucun code non généré dans cette console ne peut activer un plan.</p><div class="row"><input id="ncode" value="${code}" readonly style="font-weight:700;letter-spacing:1px"><button onclick="copTxt('ncode')">Copier</button></div><div class="act"><button class="p" onclick="X();go()">Terminé</button></div>`;
  $('#dlg').showModal();
}
function admNotif() {
  const ti = $('#nti').value.trim(),
    ms = $('#nms').value.trim(),
    cib = $('#ncib').value;
  if (!ti || !ms) {
    alertDlg('Champs incomplets', 'Écrivez un titre et un message.');
    return;
  }
  notifs.push({ id: 'n' + Date.now(), dt: today(), ts: Date.now(), cib, titre: ti, msg: ms });
  lg(
    'système',
    'notification',
    ti +
      ' → ' +
      (cib === 'all'
        ? 'toutes les écoles'
        : (accs.find((a) => a.id === cib) || {}).school || 'école retirée'),
    'Plateforme',
  );
  pNotifs();
  alertDlg(
    'Notification envoyée',
    cib === 'all'
      ? 'Toutes les écoles la recevront dans leur espace.'
      : 'L’école la recevra dans son espace.',
  );
  go();
}
/* ================= E-mail transactionnel Brevo (console) ================= */
function brvMask() {
  const C = brvCfg();
  return (BRVS() ? 'Personnalisée' : 'Intégrée') + ' …' + String(C.key).slice(-6);
}
function brvSave() {
  const k = $('#bvkey').value.trim(),
    e = $('#bvsen').value.trim(),
    n = $('#bvsn').value.trim() || 'LERNIX';
  if (!k || !/.+@.+\..+/.test(e)) {
    alertDlg('Champs incomplets', 'Renseignez la clé API Brevo et un e-mail expéditeur valide.');
    return;
  }
  BRVSave({ key: k, sender: { name: n, email: e.toLowerCase() } });
  lg('système', 'brevo', 'Configuration Brevo enregistrée (expéditeur ' + e + ')', 'Console');
  alertDlg(
    'Configuration enregistrée',
    'La nouvelle clé API Brevo est utilisée pour tous les envois (codes de vérification, récupération de compte). Utilisez « Tester la clé » pour confirmer qu’elle fonctionne.',
  );
}
function brvTest1() {
  const b = $('#bvr');
  if (!b) return;
  b.textContent = 'Test en cours…';
  brvTest().then((r) => {
    const when = today() + ' ' + new Date().toTimeString().slice(0, 5);
    if (r.ok) {
      const sen = r.senFound
        ? r.senOk
          ? ' · expéditeur validé'
          : ' · ATTENTION : expéditeur NON validé dans Brevo'
        : ' · expéditeur absent de votre liste d’expéditeurs Brevo';
      localStorage.setItem('scolyra-brvt', when + ' — OK');
      go();
      const b2 = $('#bvr');
      if (b2)
        b2.textContent =
          '✓ Clé valide' +
          (r.j && r.j.company && r.j.company.name ? ' — compte ' + r.j.company.name : '') +
          '.' +
          sen +
          ' Vous pouvez envoyer un e-mail de test pour confirmer l’envoi réel.';
      lg('système', 'brevo', 'Test de clé Brevo : valide', 'Console');
    } else {
      const why = r.msg || r.code || r.err || 'erreur';
      localStorage.setItem('scolyra-brvt', when + ' — ÉCHEC');
      go();
      const b2 = $('#bvr');
      if (b2)
        b2.textContent =
          '✗ Échec du test (' +
          why +
          ').' +
          (/Key not found|unauthorized/i.test(why)
            ? ' La clé est invalide ou révoquée : créez une nouvelle clé API dans votre compte Brevo (SMTP & API → Clés API) et enregistrez-la ci-dessus.'
            : '');
      lg('système', 'brevo', 'Test de clé Brevo : échec (' + why + ')', 'Console');
    }
  });
}
function brvMail1() {
  const to = $('#bvtm').value.trim();
  if (!/.+@.+\..+/.test(to || '')) {
    alertDlg('Adresse requise', 'Renseignez l’e-mail qui recevra le test.');
    return;
  }
  const b = $('#bvr');
  if (!b) return;
  b.textContent = 'Envoi en cours…';
  brevoSend(
    to,
    'Test Brevo — LERNIX',
    '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e3e9e2;border-radius:14px;overflow:hidden"><div style="background:#1d4ed8;color:#fff;padding:22px 24px"><h2 style="margin:0;font-size:20px">LERNIX</h2><p style="margin:6px 0 0;opacity:.92">E-mail de test</p></div><div style="padding:22px 24px"><p>Brevo est opérationnel : les codes de vérification et la récupération de compte partiront bien par e-mail.</p></div></div>',
    'Test Brevo LERNIX',
  ).then((r) => {
    if (r.ok) {
      b.textContent =
        '✓ E-mail de test envoyé à ' +
        to +
        ' — vérifiez la boîte de réception (et le dossier « indésirables »).';
      lg('système', 'brevo', 'E-mail de test envoyé à ' + to, 'Console');
    } else {
      const why = (r.j && r.j.message) || r.code || r.err || 'erreur';
      b.textContent =
        '✗ Échec de l’envoi (' +
        why +
        ').' +
        (/Key not found|unauthorized/i.test(String(why))
          ? ' La clé API est invalide ou révoquée.'
          : '');
    }
  });
}

/* ================= Demandes de changement d'emploi du temps ================= */
function edtReqF(cl, j, hd, hf, mt) {
  const E = (S.edt || {})[cl] || [];
  $('#dlg').innerHTML =
    `<h3>Proposer un changement de créneau</h3><p class="mu">Créneau actuel : <b>${esc(mt || '')} — ${esc(j || '')} ${esc(hd || '')}–${esc(hf || '')}</b> (${esc(cl)}). Votre demande sera soumise à l’administration de l’établissement ; les parents des classes concernées seront informés après validation.</p>
<label>Jour<select id="erj">${EDJ.map((d) => `<option ${d === j ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
<label>Heure de début<input id="erhd" value="${esc(hd || '')}" placeholder="08h00"></label>
<label>Heure de fin<input id="erhf" value="${esc(hf || '')}" placeholder="09h00"></label>
<label>Salle<input id="ersl" placeholder="Aucune modification"></label>
<label>Motif / observation<textarea id="ermo" rows="2"></textarea></label>
<p id="ererr" class="d"></p><button class="p" style="width:100%" onclick="edtReqV('${esc(cl)}','${esc(j || '')}','${esc(hd || '')}','${esc(hf || '')}','${esc(mt || '')}')">Envoyer la demande</button>`;
  $('#dlg').showModal();
}
function edtReqV(cl, j, hd, hf, mt) {
  const nw = {
      j: $('#erj').value,
      hd: $('#erhd').value.trim(),
      hf: $('#erhf').value.trim(),
      mt: mt,
      sl: $('#ersl').value.trim(),
    },
    mo = $('#ermo').value.trim(),
    err = $('#ererr');
  if (!nw.hd || !nw.hf) {
    err.textContent = 'Renseignez les nouveaux horaires.';
    return;
  }
  if (nw.hd === hd && nw.hf === hf && nw.j === j && !nw.sl) {
    err.textContent = 'Aucune modification : ajustez au moins un champ.';
    return;
  }
  const t = prT();
  S.edtReq = S.edtReq || [];
  S.edtReq.unshift({
    id: 'er' + Date.now().toString(36),
    cl: cl,
    old: { j: j, hd: hd, hf: hf, mt: mt },
    nw: nw,
    motif: mo,
    pid: t.id,
    pname: t.nom + ' ' + t.prenom,
    dt: today(),
    st: 'attente',
  });
  save();
  lg(
    'classe',
    'demande edt',
    t.nom +
      ' ' +
      t.prenom +
      ' — ' +
      cl +
      ' : ' +
      (mt || '') +
      ' ' +
      (hd || '') +
      ' → ' +
      (nw.hd || '') +
      (mo ? ' · ' + mo : ''),
    S.school,
    t.id,
  );
  X();
  go();
}
function edtReqProfCard() {
  const t = prT(),
    L = (S.edtReq || []).filter((x) => x.pid === t.id);
  if (!L.length) return '';
  return `<div class="cd"><h2>Mes demandes de changement d’emploi du temps</h2>${L.slice(0, 8)
    .map(
      (x) =>
        `<div class="w" style="margin-bottom:6px;padding:8px 10px;border-radius:8px;border:1px solid var(--bd)"><b>${esc(x.cl)} — ${esc((x.old || {}).mt || '')}</b> · ${esc((x.old || {}).j || '')} ${esc((x.old || {}).hd || '')}–${esc((x.old || {}).hf || '')} → ${esc((x.nw || {}).j || '')} ${esc((x.nw || {}).hd || '')}–${esc((x.nw || {}).hf || '')}${x.motif ? ' · <span class="mu">' + esc(x.motif) + '</span>' : ''} <span class="mu">(${fd(x.dt)})</span> <b style="color:${x.st === 'attente' ? 'var(--wr)' : x.st === 'approuvé' ? 'var(--ok)' : 'var(--rd)'}">${x.st}</b></div>`,
    )
    .join('')}</div>`;
}
function edtReqCard() {
  const L = S.edtReq || [],
    AT = L.filter((x) => x.st === 'attente');
  if (!L.length) return '';
  return `<div class="cd"><h2>Demandes des professeurs ${AT.length ? '<span class="nb2">' + AT.length + ' en attente</span>' : ''}</h2><p class="mu">Approuvez ou refusez les changements proposés par les enseignants. Une demande approuvée modifie l’emploi du temps de référence, est historisée et notifie automatiquement les parents des classes concernées.</p>
${L.slice(0, 12)
  .map(
    (x) =>
      `<div class="w" style="margin-bottom:6px;padding:8px 10px;border-radius:8px;border:1px solid var(--bd)"><b>${esc(x.cl)}</b> · ${esc(x.pname || 'enseignant')} — <b>${esc((x.old || {}).mt || '')}</b> : ${esc((x.old || {}).j || '')} ${esc((x.old || {}).hd || '')}–${esc((x.old || {}).hf || '')} → <b>${esc((x.nw || {}).j || '')} ${esc((x.nw || {}).hd || '')}–${esc((x.nw || {}).hf || '')}</b>${(x.nw || {}).sl ? ' · salle ' + esc(x.nw.sl) : ''}${x.motif ? ' · <span class="mu">' + esc(x.motif) + '</span>' : ''} <span class="mu">(${fd(x.dt)})</span> ${x.st === 'attente' ? `<span style="margin-left:8px"><button class="p" onclick="edtReqApply('${x.id}',1)">Approuver</button> <button class="pbt" onclick="edtReqApply('${x.id}',0)">Refuser</button></span>` : `<b style="color:${x.st === 'approuvé' ? 'var(--ok)' : 'var(--rd)'};margin-left:8px">${x.st}</b>`}</div>`,
  )
  .join('')}</div>`;
}
function edtReqApply(id, ok) {
  const r = (S.edtReq || []).find((x) => x.id === id);
  if (!r || r.st !== 'attente') return;
  if (ok) {
    const E = (S.edt || {})[r.cl] || [];
    const ix = E.findIndex(
      (y) =>
        y.j === (r.old || {}).j &&
        y.hd === (r.old || {}).hd &&
        (y.mt || '') === ((r.old || {}).mt || ''),
    );
    if (ix >= 0) {
      const old2 = E[ix];
      E[ix] = { j: r.nw.j, hd: r.nw.hd, hf: r.nw.hf, mt: r.nw.mt, sl: r.nw.sl || old2.sl };
      S.edt[r.cl] = E;
      edtHistPush(
        r.cl,
        old2,
        E[ix],
        'modification validée (demande de ' + (r.pname || 'enseignant') + ')',
      );
      notifyParents(ses, {
        type: 'edt',
        cl: r.cl,
        sub: r.id,
        titre: 'Emploi du temps modifié — ' + r.cl,
        corps:
          ((r.old || {}).mt || 'Cours') +
          ' : ancien créneau ' +
          ((r.old || {}).j || '—') +
          ' ' +
          ((r.old || {}).hd || '') +
          '–' +
          ((r.old || {}).hf || '') +
          ' remplacé par ' +
          (r.nw.j || '—') +
          ' ' +
          (r.nw.hd || '') +
          '–' +
          (r.nw.hf || '') +
          (r.nw.sl ? ' · salle ' + r.nw.sl : '') +
          (r.motif ? ' · Motif : ' + r.motif : ''),
        lien: 'par',
      });
    }
    r.st = 'approuvé';
    lg(
      'classe',
      'emploi du temps',
      'Demande approuvée — ' +
        (r.pname || '') +
        ' (' +
        r.cl +
        ') : ' +
        (r.old || {}).hd +
        ' → ' +
        (r.nw || {}).hd,
      S.school,
      r.id,
    );
  } else {
    r.st = 'refusé';
    lg(
      'classe',
      'emploi du temps',
      'Demande refusée — ' + (r.pname || '') + ' (' + r.cl + ')',
      S.school,
      r.id,
    );
  }
  save();
  go();
}
