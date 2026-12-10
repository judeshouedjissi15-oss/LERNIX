/* ÉTAPE 10 — Vues du noyau LERNIX : Espace parent : helpers + vues. */
/* ================= Espace parent : helpers + vues ================= */
function parM() {
  const ps = PKS();
  if (!ps) return null;
  const ms = typeof PMLIST !== 'undefined' && PMLIST.length ? PMLIST : parentMemberships(ps.mail);
  if (!ms.length) return null;
  const i = Math.min(ps.idx || 0, Math.max(0, ms.length - 1));
  return { m: ms[i], idx: i, ms: ms };
}
function parKid() {
  const pm = parM();
  if (!pm) return null;
  const par = (S.parents || []).find((x) => x.id === pm.m.pid);
  const kids = ((par && par.children) || [])
    .map((c) => ({ rel: c.rel, st: byId(c.sid) }))
    .filter((k) => k.st && !k.st.off);
  if (!kids.length) return null;
  const ps = PKS(),
    sel = (ps.sel || {})[pm.m.ec];
  const k = kids.find((x) => x.st.id === sel) || kids[0];
  return { par: par, kids: kids, k: k };
}
function parSetChild(sid) {
  const ps = PKS();
  ps.sel = ps.sel || {};
  ps.sel[PSEC] = sid;
  PKSSet(ps);
  go();
}
function parSetSchool(i) {
  const ps = PKS();
  ps.idx = i;
  ps.sel = ps.sel || {};
  delete ps.sel[PSEC];
  PKSSet(ps);
  go();
}
function parMats(sid) {
  const per = S.per || 'T1',
    o = {};
  Object.keys(S.notes || {}).forEach((k) => {
    const p = k.split('|');
    if (p[0] === sid && p[2] === per && S.notes[k] != null && p[1]) o[p[1]] = 1;
  });
  return Object.keys(o);
}
function parMoy(sid, mat) {
  const per = S.per || 'T1',
    vs = [];
  Object.keys(S.notes || {}).forEach((k) => {
    const p = k.split('|');
    if (p[0] === sid && p[1] === mat && p[2] === per && S.notes[k] != null) vs.push(+S.notes[k]);
  });
  return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
}
const PARIT = [
  ['annonce', 'Annonces et événements'],
  ['absence', 'Absences'],
  ['retard', 'Retards'],
  ['note', 'Nouvelles notes'],
  ['devoir', 'Devoirs'],
  ['edt', "Changements d'emploi du temps"],
  ['paiement', 'Paiements et échéances'],
  ['bulletin', 'Bulletins'],
];
V.par = () => {
  const pm = parM();
  if (!pm)
    return '<div class="cd"><p class="mu">Aucun établissement lié à ce compte parent.</p></div>';
  const K = parKid();
  if (!K)
    return `<div class="cd"><h2>Bienvenue dans votre espace parent</h2><p class="mu">Aucun enfant n'est encore associé à votre compte dans ${esc(pm.m.school || 'cet établissement')}. Demandez à l'école un code d'association, puis ajoutez-le via la page de connexion (bouton « Espace parent » → inscription avec un code).</p></div>`;
  const s = K.k.st,
    cl = s.classe || '',
    per = S.per || 'T1';
  const mats = parMats(s.id),
    moys = mats.map((m) => ({ m: m, v: parMoy(s.id, m) })).filter((x) => x.v != null);
  const gen = moys.length ? moys.reduce((a, b) => a + b.v, 0) / moys.length : null;
  const dv = [];
  (S.ct || []).forEach((x) => {
    if (x.cl !== cl || x.etat !== 'va') return;
    (x.dv || []).forEach((d) => {
      if (d.desc && (!d.lim || d.lim >= today()))
        dv.push({ mt: x.mt, desc: d.desc, lim: d.lim, d: x.d });
    });
  });
  dv.sort((a, b) => String(a.lim || '').localeCompare(String(b.lim || '')));
  const lec = (S.ct || [])
    .filter((x) => x.cl === cl && x.etat === 'va')
    .sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')))
    .slice(0, 5);
  const abs = S.abs
    .filter((x) => x.sid === s.id)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const nAbs = abs.filter(
      (x) =>
        String(x.type || '')
          .toLowerCase()
          .indexOf('retard') < 0,
    ).length,
    nRet = abs.length - nAbs;
  const E = (S.edt || {})[cl] || [],
    hist = (S.edtHist || []).filter((x) => x.cl === cl).slice(0, 5);
  const ann = (S.ann || []).slice(0, 6);
  const fe = fee(s),
    pd = paid(s),
    bl = bal(s),
    pays = S.pay
      .filter((x) => x.sid === s.id)
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
      .slice(0, 8);
  const obs = abs.filter((x) => x.puni || x.motif);
  const nlu = PNT().filter((x) => x.mail === PKS().mail && !x.lu).length;
  return `<div class="cd"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Tableau de bord parent</h2><a class="pbt" href="#parnotif">🔔 Notifications${nlu ? ' <span class="nb2">' + nlu + '</span>' : ''}</a></div>
${pm.ms.length > 1 ? `<div class="row" style="flex-wrap:wrap;margin-top:8px"><b>Établissements :</b> ${pm.ms.map((m, i) => `<button class="${i === pm.idx ? 'p' : 'pbt'}" onclick="parSetSchool(${i})">${esc(m.school)}</button>`).join('')}</div>` : ''}
${K.kids.length > 1 ? `<div class="row" style="flex-wrap:wrap"><b>Mes enfants :</b> ${K.kids.map((x) => `<button class="${x.st.id === s.id ? 'p' : 'pbt'}" onclick="parSetChild('${x.st.id}')">${esc(x.st.prenom + ' ' + x.st.nom)}${x.rel ? ' <span class="mu">(' + esc(x.rel) + ')</span>' : ''}</button>`).join('')}</div>` : ''}
<div class="kp" style="margin-top:10px"><div><b>${esc(s.prenom + ' ' + s.nom)}</b><span>${esc(cl || '—')} · Mat. ${esc(s.mat || '—')}</span></div><div><b>${gen == null ? '—' : D(gen)}</b><span>Moyenne générale (${esc(per)})</span></div><div><b>${nAbs} / ${nRet}</b><span>Absences / retards</span></div><div><b class="${bl > 0 ? 'd' : 'ok'}">${F(Math.max(0, bl))}</b><span>Reste à payer (${esc(S.devise || '')})</span></div></div></div>
<div class="cd"><h2>Résultats scolaires — ${esc(per)}</h2>${
    moys.length
      ? `<div class="w"><table><tr><th>Matière<th>Moyenne<th class="r">Détail I / D / C</tr>${moys
          .map((x) => {
            const det = { I: [], D: [], C: [] };
            Object.keys(S.notes || {}).forEach((k) => {
              const p = k.split('|');
              if (p[0] === s.id && p[1] === x.m && p[2] === per && S.notes[k] != null)
                det[p[3]] && det[p[3]].push(+S.notes[k]);
            });
            const fm = (a) => (a.length ? a.map((v) => D(v)).join(' · ') : '—');
            return `<tr><td><b>${esc(x.m)}</b><td><b>${D(x.v)}</b><td class="r mu">${fm(det.I)} / ${fm(det.D)} / ${fm(det.C)}</tr>`;
          })
          .join(
            '',
          )}</table></div><p class="mu">Notes sur 20 · I = interrogation, D = devoir, C = composition. Moyennes calculées sur la période ${esc(per)}.</p>`
      : '<p class="mu">Aucune note publiée pour le moment pour cette période.</p>'
  }</div>
<div class="cd"><h2>Devoirs à faire</h2>${
    dv.length
      ? `<div class="w"><table><tr><th>À rendre pour<th>Matière<th>Devoir</tr>${dv
          .slice(0, 12)
          .map(
            (d) =>
              `<tr><td><b>${d.lim ? fd(d.lim) : '—'}</b><td>${esc(d.mt || '—')}<td style="white-space:normal;min-width:200px">${esc(d.desc)}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucun devoir en attente. Les devoirs apparaissent ici dès que le cahier de texte est validé par l\'administration.</p>'
  }
${lec.length ? `<h3 style="margin-top:10px">Leçons étudiées récemment</h3><table><tr><th>Date<th>Matière<th>Leçon</tr>${lec.map((x) => `<tr><td>${fd(x.d || '')}<td>${esc(x.mt || '—')}<td>${esc(x.titre || '—')}</tr>`).join('')}</table>` : ''}</div>
<div class="cd"><h2>Absences, retards & observations</h2>${
    abs.length
      ? `<div class="w"><table><tr><th>Date<th>Type<th>Cours<th>Motif / observation</tr>${abs
          .slice(0, 15)
          .map(
            (x) =>
              `<tr><td>${fd(x.date || '')}<td><b>${esc(x.type || '—')}</b>${x.puni ? ' <span class="b b2">signalé</span>' : ''}<td>${esc(x.cours || '—')}<td>${esc(x.motif || '—')}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Aucune absence ni retard enregistré. 👏</p>'
  }</div>
<div class="cd"><h2>Emploi du temps — ${esc(cl || '')}</h2>${
    E.length
      ? `<div class="w"><table><tr><th>Jour<th>Horaires<th>Matière<th>Salle</tr>${[...E]
          .sort(
            (a, b) =>
              (EDJ.indexOf(a.j) + 1 || 9) - (EDJ.indexOf(b.j) + 1 || 9) ||
              String(a.hd).localeCompare(b.hd),
          )
          .map(
            (x) =>
              `<tr><td>${esc(x.j || '—')}<td>${esc((x.hd || '') + ' – ' + (x.hf || ''))}<td>${esc(x.mt || '—')}<td>${esc(x.sl || '—')}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu">Emploi du temps pas encore publié pour cette classe.</p>'
  }
${hist.length ? `<h3 style="margin-top:10px">Derniers changements</h3>${hist.map((h2) => `<p class="mu" style="margin:4px 0">📅 ${fd(h2.dt)} — ${esc(h2.kind || '')}${h2.nw ? ' : ' + (h2.nw.mt || '') + ' ' + (h2.nw.j || '') + ' ' + (h2.nw.hd || '') + '–' + (h2.nw.hf || '') : ''}${h2.old ? ' (remplace ' + (h2.old.j || '') + ' ' + (h2.old.hd || '') + '–' + (h2.old.hf || '') + ')' : ''} · ${esc(h2.who || '')}</p>`).join('')}` : ''}</div>
<div class="cd"><h2>Annonces de l'établissement</h2>${ann.length ? ann.map((x) => `<div class="w" style="margin-bottom:6px;padding:8px 10px;border-radius:8px;border:1px solid var(--bd)"><b>${esc(x.titre || '')}</b> <span class="mu">· ${esc(x.type || '')} · ${fd(x.dt || '')}</span>${x.txt ? `<p class="mu" style="margin:6px 0 0;white-space:normal">${esc(String(x.txt).slice(0, 220))}</p>` : ''}</div>`).join('') : '<p class="mu">Aucune annonce publiée pour le moment.</p>'}</div>
<div class="cd"><h2>Scolarité & paiements</h2><div class="kp"><div><b>${F(fe)}</b><span>Frais de la classe</span></div><div><b>${F(pd)}</b><span>Déjà payé</span></div><div><b class="${bl > 0 ? 'd' : 'ok'}">${F(Math.max(0, bl))}</b><span>Reste à payer</span></div></div>
${S.ech && S.ech.length ? `<p class="mu">Échéances de l'année : ${S.ech.map((e) => fd(e)).join(' · ')}. Un paiement enregistré vous est notifié automatiquement avec son reçu.</p>` : ''}
${pays.length ? `<div class="w"><table><tr><th>Date<th>Montant<th>Mode<th>Reçu</tr>${pays.map((x) => `<tr><td>${fd(x.date || '')}<td><b>${F(x.montant)}</b><td>${esc(x.mode || '—')}<td class="mu">${esc(x.rc || '—')}</tr>`).join('')}</table></div>` : '<p class="mu">Aucun versement enregistré pour le moment.</p>'}</div>
<div class="cd"><h2>Bulletins & documents</h2><p class="mu">Les bulletins publiés par l'établissement et les documents officiels de vos enfants apparaîtront dans cette section dès leur mise en ligne par l'administration.</p></div>`;
};
V.parnotif = () => {
  const ps = PKS(),
    L = PNT()
      .filter((x) => x.mail === ps.mail)
      .sort((a, b) => b.ts - a.ts);
  const NU = L.filter((x) => !x.lu).length;
  return `<div class="cd"><h2>Centre de notifications ${NU ? '<span class="nb2">' + NU + ' non lue(s)</span>' : ''}</h2><p class="mu">Toutes les informations de vos enfants : annonces, absences, notes, devoirs, changements d'emploi du temps, paiements. Le résultat de chaque canal est indiqué (e-mail, WhatsApp, notifications du téléphone).</p>
<div class="row">${L.length ? '<button class="pbt" onclick="parReadAll()">Tout marquer comme lu</button>' : ''}</div>
${
  L.length
    ? L.slice(0, 60)
        .map(
          (x) =>
            `<div class="w" style="margin-bottom:8px;padding:10px 12px;border-radius:10px;border:1px solid ${x.lu ? 'var(--bd)' : 'var(--pr)'};${x.lu ? '' : 'background:var(--prT)'}"><div class="row" style="justify-content:space-between"><b>${esc(x.titre)}</b><span class="mu">${fd(x.dt || '')} · ${esc(x.school || '')}</span></div><p style="margin:6px 0;white-space:normal">${esc(x.corps || '')}${x.enf ? ' — <b>' + esc(x.enf) + '</b>' : ''}</p><p class="mu" style="margin:4px 0">Canal e-mail : ${esc((x.ch || {}).em || '—')} · Canal WhatsApp : ${esc((x.ch || {}).wa || '—')} · Canal push : ${esc((x.ch || {}).pu || '—')}</p><div class="row">${x.lu ? '' : '<button class="pbt" onclick="parRead(\'' + x.id + '\')">Marquer comme lu</button>'}${x.walink ? `<button class="pbt" onclick="waOpen('${x.id}')">Message WhatsApp</button>` : ''}<a class="pbt" href="#${esc(x.lien || 'par')}">Ouvrir dans mon espace</a></div></div>`,
        )
        .join('')
    : '<p class="mu">Aucune notification pour le moment.</p>'
}</div>`;
};
function waOpen(id) {
  const L = PNT(),
    x = L.find((y) => y.id === id);
  if (x && x.walink) window.open(x.walink, '_blank');
}
function parRead(id) {
  const L = PNT(),
    x = L.find((y) => y.id === id);
  if (x) {
    x.lu = 1;
    PNTSave(L);
    go();
  }
}
function parReadAll() {
  const ps = PKS(),
    L = PNT();
  L.forEach((x) => {
    if (x.mail === ps.mail) x.lu = 1;
  });
  PNTSave(L);
  go();
}
V.parprefs = () => {
  const pm = parM();
  if (!pm) return '<div class="cd"><p class="mu">Session expirée.</p></div>';
  const p = (S.parents || []).find((x) => x.id === pm.m.pid) || {},
    pf = p.pref || {},
    ty = pf.types || {},
    q = pf.quiet || {};
  const pu = typeof Notification !== 'undefined' ? Notification.permission : 'indisponible';
  return `<div class="cd"><h2>Mes notifications</h2><p class="mu">Choisissez comment vous être informé. Les alertes essentielles restent toujours dans votre centre de notifications, même si un canal est désactivé. Vos préférences s'appliquent à tous vos établissements.</p>
<h3>Canaux</h3>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfe1" ${pf.email !== 0 ? 'checked' : ''}><span>E-mail (${esc(p.email || '')}) — envoyé via Brevo</span></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfw1" ${pf.wa !== 0 ? 'checked' : ''}><span>WhatsApp (${esc(p.tel || 'numéro non renseigné')})</span></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfc1" ${(p.consent || {}).wa ? 'checked' : ''}><span>Je consens à recevoir des messages WhatsApp de l'établissement</span></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfu1" ${pf.push === 1 ? 'checked' : ''}><span>Notifications sur cet appareil — permission : ${esc(String(pu))}</span></label>
${pu !== 'granted' ? `<button class="pbt" onclick="parPush()">Autoriser les notifications sur cet appareil</button><p class="mu">Les notifications du téléphone nécessitent un navigateur compatible (et HTTPS sur la version en ligne). Sinon, les autres canaux prennent automatiquement le relais.</p>` : ''}
<h3>Types d'informations à recevoir</h3>
${PARIT.map(([k, l]) => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pt_${k}" ${ty[k] !== 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}
<h3>Horaires de tranquillité</h3>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfq1" ${q.on ? 'checked' : ''}><span>Reporter les notifications non urgentes la nuit (les alertes urgentes — absences, annulations — passent toujours)</span></label>
<div class="row"><label>De<input id="pfqf" type="time" value="${esc(q.f || '22:00')}"></label><label>À<input id="pfqt" type="time" value="${esc(q.t || '07:00')}"></label></div>
<h3>Récapitulatifs</h3>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfd1" ${pf.daily ? 'checked' : ''}><span>Récapitulatif du jour affiché sur mon tableau de bord</span></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfw2" ${pf.weekly ? 'checked' : ''}><span>Récapitulatif de la semaine affiché sur mon tableau de bord</span></label>
<button class="p" style="width:100%;margin-top:10px" onclick="parPrefSave()">Enregistrer mes préférences</button></div>`;
};
function parAllStores(fn) {
  const ps = PKS();
  if (!ps) return;
  parentMemberships(ps.mail).forEach((m) => {
    try {
      const j = JSON.parse(localStorage.getItem(dkey(m.ec)));
      const p = ((j && j.parents) || []).find((x) => x.id === m.pid);
      if (p) {
        fn(p);
        localStorage.setItem(dkey(m.ec), JSON.stringify(j));
      }
    } catch (e) {}
  });
}
function parPush() {
  if (typeof Notification === 'undefined') {
    alertDlg('Non supporté', 'Ce navigateur ne prend pas en charge les notifications Web.');
    return;
  }
  Notification.requestPermission().then((r) => {
    if (r === 'granted') {
      parAllStores((p) => {
        p.pref = p.pref || {};
        p.pref.push = 1;
      });
      try {
        new Notification('LERNIX', { body: 'Les notifications de cet appareil sont activées ✓' });
      } catch (e) {}
      lg(
        'système',
        'notifications',
        "Notifications de l'appareil autorisées — " + (PKS() || {}).mail,
        'Plateforme',
      );
      go();
      alertDlg(
        'Notifications activées',
        'Cet appareil affichera les alertes de vos enfants (selon les types choisis).',
      );
    } else {
      go();
      alertDlg(
        'Autorisation non accordée',
        'Vous pouvez la modifier dans les réglages du navigateur. Les canaux e-mail et WhatsApp restent actifs.',
      );
    }
  });
}
function parPrefSave() {
  const pf = {
    email: $('#pfe1').checked ? 1 : 0,
    wa: $('#pfw1').checked ? 1 : 0,
    push:
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted' &&
      $('#pfu1').checked
        ? 1
        : 0,
    types: {},
    daily: $('#pfd1').checked ? 1 : 0,
    weekly: $('#pfw2').checked ? 1 : 0,
    quiet: {
      on: $('#pfq1').checked ? 1 : 0,
      f: $('#pfqf').value || '22:00',
      t: $('#pfqt').value || '07:00',
    },
  };
  PARIT.forEach(([k]) => {
    pf.types[k] = $('#pt_' + k).checked ? 1 : 0;
  });
  const waConsent = $('#pfc1').checked;
  parAllStores((p) => {
    p.pref = pf;
    p.consent = { wa: waConsent };
    p.hist = (p.hist || []).concat([
      { dt: today(), act: 'préférences de notification', det: 'Canaux et types mis à jour' },
    ]);
  });
  lg(
    'système',
    'notifications',
    'Préférences parent mises à jour — ' + ((PKS() || {}).mail || ''),
    'Plateforme',
  );
  go();
  alertDlg(
    'Préférences enregistrées',
    'Vos canaux et types de notifications sont appliqués à tous vos établissements.',
  );
}
function shellPar(h) {
  const ps = PKS() || { mail: '', idx: 0 },
    ms = parentMemberships(ps.mail),
    cur = ms[Math.min(ps.idx || 0, Math.max(0, ms.length - 1))] || {};
  return `<div class="top"><button type="button" class="sbtg2" onclick="sbToggle()" aria-label="Menu">${ic('menu')}</button><div style="display:flex;gap:11px;align-items:center;min-width:0"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block;flex:0 0 auto"><div style="min-width:0"><h1>Espace parent</h1><small>${esc(ps.mail)} · ${esc(cur.school || '')}</small></div></div><div class="mn">${langSel()}<a class="wt" href="#accueil">Accueil LERNIX</a><button class="wt" onclick="parOut()">Déconnexion</button></div></div>`;
}
function parOut() {
  PKSSet(null);
  location.hash = 'accueil';
  go();
}
function shellApp(h) {
  const a = curAcc();
  return `<div class="top"><button type="button" class="sbtg2" onclick="sbToggle()" aria-label="Menu">${ic('menu')}</button><div style="display:flex;gap:11px;align-items:center;min-width:0"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block;flex:0 0 auto"><div style="min-width:0"><h1>${esc(S.school)}</h1><small>${esc(a.email)} · ${planLabel()}</small></div></div><div class="mn">${vcBtn()}${langSel()}<a class="wt" href="#accueil">Accueil LERNIX</a><button class="wt" onclick="logout()">Déconnexion</button></div></div>
${planOk() === 'expired' ? `<div class="strip" style="border-color:var(--rd);color:var(--rd)">Essai terminé — l’abonnement Premium est requis pour enregistrer de nouvelles données. <a href="#abonnement">Voir l’abonnement</a></div>` : ''}`;
}
function planLabel() {
  return 'Gratuit · commission 1,5 %';
}
function lockDlg() {
  const d = $('#dlg');
  d.dataset.lock = '1';
  d.innerHTML = `<h3>Essai terminé</h3><p>Votre essai gratuit d’un mois est terminé. Abonnez-vous au plan Premium pour continuer à enregistrer des données. Vos données existantes restent consultables.</p><div class="act"><button onclick="XK()">Fermer</button><button class="p" onclick="XK();location.hash='abonnement'">Passer à l’abonnement</button></div>`;
  if (!d.open) d.showModal();
}
function XK() {
  const d = $('#dlg');
  delete d.dataset.lock;
  d.close();
}
function shellPub(name, sub) {
  const u = uneA();
  return `<div class="top"><div style="display:flex;gap:11px;align-items:center;min-width:0"><a href="#accueil" style="display:flex;flex:0 0 auto"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block"></a><div style="min-width:0"><h1>${esc(name)}</h1><small>${esc((S.site && S.site.slogan) || '')} · Page publique LERNIX</small></div></div><nav class="mn">${vcBtn()}${langSel()}${CTX.pub ? `<a class="wt" href="#ecole-${CTX.pub}">Accueil</a><a class="wt" href="#ecole-${CTX.pub}/ecole">L’école</a><a class="wt" href="#ecole-${CTX.pub}/annonces">Annonces</a>${(S.mkt || []).length ? `<a class="wt" href="#ecole-${CTX.pub}/resources">Resources</a>` : ''}<a class="wt" href="#eleve-${CTX.pub}">Suivi élève</a><a class="wt yt" href="#ecole-${CTX.pub}/inscrire">Inscrire mon enfant</a>` : ''}<a class="wt" href="#accueil">LERNIX</a></nav></div>${u ? `<div class="une"><span class="b">À la une</span><span style="flex:1">${esc(u.titre)} — ${fd(u.dt)}</span></div>` : ''}`;
}
function locked(f) {
  return `<div class="cd" style="max-width:520px;margin:30px auto;text-align:center"><h2>Fonction réservée au plan ${PLANS[f].nom}</h2><p class="mu">Votre plan actuel (${PLANS[PL()].nom}) n’inclut pas cette fonctionnalité. Passez au plan ${PLANS[f].nom} pour l’activer.</p><button class="p" onclick="location.hash='abonnement'">Voir les plans</button></div>`;
}
function renderPublic(spec) {
  const i = spec.indexOf('/'),
    id = i < 0 ? spec : spec.slice(0, i),
    sub = i < 0 ? '' : spec.slice(i + 1);
  document.body.classList.add('pub');
  const a = accs.find((x) => x.id === id);
  let raw = null;
  try {
    raw = localStorage.getItem(dkey(id));
  } catch (e) {}
  if (!a || !raw || a.dis) {
    $('#hd').innerHTML = shellLanding();
    $('#app').innerHTML =
      `<div class="cd" style="text-align:center;padding:30px"><h2>Page non disponible</h2><p class="mu">Cette école n’a pas encore de page publique sur LERNIX.</p><p><a class="bt" href="#accueil">Découvrir LERNIX</a></p></div>`;
    return;
  }
  let _pj = null;
  try {
    _pj = JSON.parse(raw);
  } catch (e) {}
  _pj = _pj && _pj.students ? _pj : null;
  S = Object.assign(blank(a), _pj || {});
  S.school = S.school || a.school;
  sync();
  applyTheme(S.theme);
  CTX.pub = id;
  $('#hd').innerHTML = shellPub(S.school, sub);
  if (sub === 'inscrire') {
    $('#app').innerHTML = V.inscrire();
    fi();
  } else if (sub === 'resources' || sub === 'market') {
    MFILT = '';
    $('#app').innerHTML = pubMarket();
  } else if (sub === 'annonces') {
    $('#app').innerHTML = pubNews();
  } else if (sub === 'elx') {
    $('#app').innerHTML = pubElx();
  } else if (sub === 'ecole') {
    $('#app').innerHTML = pubEcole();
  } else $('#app').innerHTML = siteBody();
  wmSet();
  ['h3.sec', '.cd', '.g3', '.news', '.ft', '.pcard'].forEach((s) =>
    document.querySelectorAll('#app ' + s).forEach((el) => el.classList.add('rv')),
  );
  rvOn();
}
function wmClear() {
  const w = $('#wm');
  if (w) w.style.backgroundImage = '';
  document.body.classList.remove('wm');
}
function wmSet() {
  const l = (S && S.site && S.site.logo) || '';
  let w = $('#wm');
  if (!w) {
    w = document.createElement('div');
    w.id = 'wm';
    document.body.insertBefore(w, document.body.firstChild);
  }
  w.style.backgroundImage = l ? 'url(' + l + ')' : '';
  document.body.classList.toggle('wm', !!l);
}
function go() {
  CTX.pub = '';
  document.body.classList.remove('pub', 'adm', 'sbm');
  wmClear();
  const h = location.hash.slice(1) || 'accueil';
  if (h === 'admin') {
    if (sessionStorage.getItem('lernix-admin-session') !== '1') {
      localStorage.removeItem('scolyra-admin');
      location.hash = 'accueil';
      return;
    }
    document.body.classList.remove('pub');
    document.body.classList.add('adm');
    applyTheme(PTH());
    $('#hd').innerHTML = shellAdm();
    $('#app').innerHTML = V.admin();
    return;
  }
  if (PSES()) {
    const __pc = prCur();
    if (!__pc) {
      PSESSet(null);
      location.hash = 'accueil';
      return;
    }
    if (h === 'pcreer' || h === 'connexion' || h === 'creer' || h === 'vcode' || h === 'recup') {
      location.hash = 'proftab';
      return;
    }
    if (PROFV.includes(h)) {
      S = __pc.j;
      sync();
      applyTheme(__pc.j.theme || PTH());
      SEC = __pc.a.id;
      $('#hd').innerHTML = shellProf(h);
      document.body.classList.add('sbm');
      $('#app').innerHTML = sbWrap(h, V[h]());
      wmSet();
      return;
    }
    if (APPV.includes(h) && !curAcc()) {
      location.hash = 'proftab';
      return;
    }
  }
  if (PARNV.includes(h) && !PKS()) {
    location.hash = 'connexion';
    return;
  }
  if (PKS() && PARNV.includes(h)) {
    const ms = parentMemberships(PKS().mail);
    if (!ms.length) {
      PKSSet(null);
      location.hash = 'accueil';
      return;
    }
    const __pi = Math.min(PKS().idx || 0, ms.length - 1),
      __pm = ms[__pi];
    if (!loadStoreAs(__pm.ec)) {
      PKSSet(null);
      location.hash = 'accueil';
      return;
    }
    PSEC = __pm.ec;
    PMLIST = ms;
    applyTheme(PTH());
    $('#hd').innerHTML = shellPar(h);
    document.body.classList.add('sbm');
    $('#app').innerHTML = sbWrap(h, V[h]());
    return;
  }
  if (h.startsWith('ecole-')) {
    renderPublic(h.slice(6));
    return;
  }
  if (h === 'eleve' || h.startsWith('eleve-')) {
    if (h.length > 6) ES = h.slice(6);
    document.body.classList.add('pub');
    applyTheme(PTH());
    $('#hd').innerHTML = shellLanding();
    $('#app').innerHTML = V.eleve();
    ['h3.sec', '.cd', '.g3', '.news', '.ft'].forEach((s) =>
      document.querySelectorAll('#app ' + s).forEach((el) => el.classList.add('rv')),
    );
    rvOn();
    return;
  }
  if (
    h === 'accueil' ||
    h === 'ecoles' ||
    h === 'connexion' ||
    h === 'creer' ||
    h === 'pcreer' ||
    h === 'vcode' ||
    h === 'recup'
  ) {
    document.body.classList.add('pub');
    applyTheme(PTH());
    $('#hd').innerHTML = shellLanding();
    $('#app').innerHTML = V[h]();
    if (h === 'pcreer') pcCls();
    if (h === 'accueil') runLandingFX();
    return;
  }
  if (h === 'elx' || h.startsWith('elx-')) {
    const id = h === 'elx' ? (ELS() && ELS().ec) || '' : h.slice(4);
    document.body.classList.add('pub');
    applyTheme(PTH());
    $('#hd').innerHTML = shellLanding();
    if (!id || !loadStoreAs(id)) {
      $('#app').innerHTML =
        '<div class="cd" style="max-width:760px;margin:30px auto">Établissement introuvable. Ouvrez E-LERNIX depuis la page d’une école.</div>';
      rvOn();
      return;
    }
    CTX.pub = id;
    $('#app').innerHTML = V.elx();
    document.querySelectorAll('#app .cd').forEach((el) => el.classList.add('rv'));
    rvOn();
    return;
  }
  if (!curAcc()) {
    location.hash = 'accueil';
    return;
  }
  if (curAcc().dis) {
    ses = '';
    localStorage.removeItem(SESK);
    location.hash = 'accueil';
    alertDlg(
      'Espace désactivé',
      'Cet espace a été désactivé. Contactez l’administration de la plateforme pour le réactiver.',
    );
    return;
  }
  loadData();
  SEC = '';
  if (h === 'chat') {
    chat.filter((m) => m.th === ses && m.from === 'adm').forEach((m) => (m.r = 1));
    pChat();
  }
  if (!APPV.includes(h)) {
    location.hash = 'tab';
    return;
  }
  $('#hd').innerHTML = shellApp(h);
  document.body.classList.add('sbm');
  $('#app').innerHTML = sbWrap(h, V[h]());
  nb();
  wmSet();
  if (h === 'chat')
    setTimeout(() => {
      const v = $('#chv');
      if (v) v.scrollTop = v.scrollHeight;
    }, 80);
}
function nb() {
  const el = $('#nb');
  if (el) {
    const n = open(alerts()).length;
    el.textContent = n || '';
    el.style.display = n ? '' : 'none';
  }
  const tf = curAcc()
      ? TFS().filter((x) => x.to === curAcc().id && x.st === 'En attente').length
      : 0,
    nt2 = $('#ntf');
  if (nt2) {
    nt2.textContent = tf || '';
    nt2.style.display = tf ? '' : 'none';
  }
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
/* Filet anti-écran-vide : si un rendu plante (store d'une ancienne version), on purge les
   champs de configuration au format obsolète, on retente, sinon message propre. */
const _goSafe = go;
go = () => {
  try {
    _goSafe();
    return;
  } catch (e) {
    window.__lerr = String((e && e.stack) || e).slice(0, 600);
    console.error('LERNIX — erreur de rendu', e);
    try {
      if (typeof S !== 'undefined' && S) {
        [
          'cl',
          'per',
          'sl',
          'mp',
          'sr',
          'fil',
          'spec',
          'prcrs',
          'exams',
          'foncs',
          'dec',
          'gen',
          'bull',
          'cal',
          'nly',
        ].forEach((k) => {
          if (S.conf) delete S.conf[k];
          if (S.confYears)
            Object.keys(S.confYears).forEach((y) => {
              if (S.confYears[y]) delete S.confYears[y][k];
            });
        });
        if (typeof natMigrate === 'function') natMigrate();
      }
      _goSafe();
      return;
    } catch (e2) {
      window.__lerr2 = String((e2 && e2.stack) || e2).slice(0, 600);
    }
  }
  try {
    applyTheme(PTH());
    $('#hd').innerHTML = shellLanding();
    $('#app').innerHTML =
      '<div class="cd" style="text-align:center;padding:30px"><h2>Écran indisponible</h2><p class="mu">Des données d’une ancienne version ont été détectées et réparées en partie. <a href="#accueil">Retour à l’accueil</a> ou rechargez la page (F5).</p></div>';
  } catch (e3) {
    window.__lerr3 = String((e3 && e3.stack) || e3).slice(0, 600);
  }
};
/* ===================== collage au routeur & menus (littéraux déjà étendus par impl_elx) ===================== */
Object.assign(SBICO, { elxc: 'book', elxv: 'pen', elxa: 'chart', elxp: 'cal' });
addEventListener('hashchange', go);
go();
