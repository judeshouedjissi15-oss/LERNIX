/* ÉTAPE 12 — E-LERNIX : administration (cours, bulletins personnalisés, programme, paiements) + vues apprenant communes. */

/* ===================== ESPACE ENSEIGNANT / FORMATEUR ===================== */
const SAPR = {};
const myT = () => prT();
const myTid = () => {
  const t = myT();
  return t ? t.id : '';
};
const myTch = (c) => c.tch === myTid();
const myTcourses = () => ELXE().courses.filter(myTch);
const dirTchPro = () => ({
  id: 'DIR-' + SEC,
  nom: 'ADMINISTRATION',
  prenom: S.school || '',
  cl: pcClsList().map((c) => c.name),
  mt: [...new Set(pcClsList().flatMap((c) => pcMats(c.name)))],
});
/* p1. Accueil */
SAPR.pacc = () => {
  const E = ELXE(),
    t = myT(),
    w = myTid();
  const mc = myTcourses(),
    app = new Set(E.enroll.filter((e) => mc.some((c) => c.id === e.c)).map((e) => e.w));
  const toGr = E.subm.filter((sm) => {
    const d = E.devoirs.find((x) => x.id === sm.d);
    return d && myTch(d) && !sm.gr;
  });
  const seas = E.seances
    .filter((s) => mc.some((c) => c.id === s.co) && s.date >= today())
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, 4);
  const rev = E.tx
    .filter((x) => mc.some((c) => c.id === x.co) && x.statut === 'confirmé')
    .reduce((s, x) => s + (x.beneM || 0), 0);
  const nts = E.notifs.filter((n) => n.to === w && !n.read);
  return `<h1>Bonjour <span class="gr">${esc(t ? (t.prenom ? t.nom + ' ' + t.prenom : t.name || t.nom) : '')}</span></h1>
 <p class="mu">${t ? esc(t.pid || '') + ' · ' + esc(t.fonction || 'Formateur') + ' · ' + esc(S.school) : ''}</p>
 ${SArub('pr')}
 <div class="g4">${SAkpi(mc.length, 'Mes cours')}${SAkpi(app.size, 'Apprenants inscrits')}${SAkpi(toGr.length, 'Copies à corriger')}${SAkpi(F(rev), 'Revenus confirmés (80 %)')}</div>
 ${(() => {
   const dues = [];
   E.enroll.forEach((e) => {
     const c = E.courses.find((x) => x.id === e.c);
     if (
       c &&
       myTch(c) &&
       +c.prix > 0 &&
       e.mid &&
       !e.midwaiv &&
       !E.tx.find((t2) => t2.w === e.w && t2.co === c.id && t2.statut === 'confirmé')
     )
       dues.push({ e, c });
   });
   return dues.length
     ? `<div class="cd" style="border-left:4px solid var(--eg-wn)"><b>Contributions à recouvrer (mi-parcours atteint)</b>
  ${dues.map(({ e, c }) => `<div class="cd tight"><b>${esc(elxWhoName(e.w))}</b> — ${esc(c.titre)} · ${F(c.prix)} <button class="sm" onclick="SAwaiv('${c.id}','${esc(e.w)}')">Accorder une dérogation</button></div>`).join('')}</div>`
     : '';
 })()}
 ${
   nts.length
     ? `<div class="cd"><h3>Notifications (${nts.length})</h3>${nts
         .slice(-5)
         .reverse()
         .map(
           (n) =>
             `<div class="msg"><b>${esc(n.type)}</b> <span class="mu">${new Date(n.at).toLocaleString('fr-FR')}</span><div>${esc(n.txt)}</div></div>`,
         )
         .join('')}</div>`
     : ''
 }
 <div class="g2"><div class="cd"><h3>Copies à corriger</h3>${
   toGr
     .slice(0, 5)
     .map((sm) => {
       const d = E.devoirs.find((x) => x.id === sm.d);
       return `<div class="cd tight"><b>${esc(d ? d.titre : '—')}</b> — ${esc(elxWhoName(sm.w))} <button class="sm p" onclick="SAgo('pcorr')">Corriger</button></div>`;
     })
     .join('') || '<p class="mu">Rien à corriger 🎉</p>'
 }</div>
 <div class="cd"><h3>Séances à venir</h3>${seas.map((s) => `<div class="cd tight"><b data-notr>${esc(s.titre)}</b><div class="mu">le ${esc(s.date.replace('T', ' à '))} · ${esc(s.lieu || '')}</div></div>`).join('') || '<p class="mu">Aucune séance programmée.</p>'}</div></div>`;
};
/* p2. Mon profil */
SAPR.pprofil = () => {
  const t = myT();
  if (!t) return '<div class="cd">Session enseignant introuvable.</div>';
  return `<h1>Mon profil</h1><div class="g2">
 <div class="cd"><h3>Mes informations</h3>
  <label>Nom<input value="${esc(t.nom || t.name || '')}" readonly></label><label>Prénoms<input value="${esc(t.prenom || '')}" readonly></label>
  <label>Numéro de professeur<input value="${esc(t.pid || '—')}" readonly></label>
  <label>Téléphone<input id="ptel" value="${esc(t.tel || '')}"></label>
  <label>E-mail<input id="pem" value="${esc((t.login && t.login.em) || t.email || '')}"></label>
  <label>Identifiant de connexion<input id="pui" value="${esc((t.login && t.login.ui) || '')}" placeholder="ex. ksagbo"></label>
  <label>Nouveau mot de passe (laisser vide pour conserver)${PW('ppw')}</label>
  <p class="mu" id="ppe"></p><button class="p" onclick="SAprofSave()">Enregistrer</button></div>
 <div class="cd"><h3>Mes créneaux (cours en présentiel)</h3>${SAtbl(
   ['Classe', 'Matière', 'Jour', 'Horaire'],
   (t.affs || []).map(
     (a) =>
       `<tr><td>${esc(a.cl)}</td><td>${esc(a.mt)}</td><td>${esc(a.j)}</td><td>${esc(a.hd)}–${esc(a.hf)}</td></tr>`,
   ),
 )}</div></div>`;
};
function SAprofSave() {
  const t = myT();
  if (!t) return;
  const em = $('#pem').value.trim().toLowerCase(),
    tel = $('#ptel').value.trim(),
    ui = $('#pui').value.trim().toLowerCase(),
    w = $('#ppw').value;
  if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
    $('#ppe').className = 'err';
    $('#ppe').textContent = 'E-mail invalide.';
    return;
  }
  if (ui && !/^[a-z0-9._-]{3,20}$/.test(ui)) {
    $('#ppe').className = 'err';
    $('#ppe').textContent = 'Identifiant invalide (3 à 20 caractères : lettres, chiffres, . _ -).';
    return;
  }
  if ((S.staff || []).some((x) => x.id !== t.id && x.login && x.login.ui && x.login.ui === ui)) {
    $('#ppe').className = 'err';
    $('#ppe').textContent = 'Cet identifiant est déjà utilisé.';
    return;
  }
  if ((S.staff || []).some((x) => x.id !== t.id && x.login && x.login.em === em)) {
    $('#ppe').className = 'err';
    $('#ppe').textContent = 'Cet e-mail est déjà utilisé.';
    return;
  }
  t.tel = tel;
  t.email = em;
  t.login = t.login || {};
  t.login.em = em;
  t.login.ui = ui;
  if (w) {
    if (w.length < 6) {
      $('#ppe').className = 'err';
      $('#ppe').textContent = 'Mot de passe : 6 caractères minimum.';
      return;
    }
    t.login.ph = hsh(w);
  }
  save();
  lg('professeur', 'profil modifié', 'Coordonnées mises à jour depuis E-LERNIX', S.school, t.id);
  toast('Profil mis à jour');
  SAr();
}
/* p3. Mes classes */
SAPR.pcls = () => {
  const t = myT(),
    cls = prCls();
  return `<h1>Mes classes</h1>${
    cls
      .map((cl) => {
        const eff = (S.students || []).filter((x) => (x.classe || x.cl) === cl),
          edt = (S.edt || {})[cl] || [];
        return `<div class="cd"><b>${esc(cl)}</b> <span class="badge in">${eff.length} élèves</span><div class="g2" style="margin-top:10px">
  <div><h4>Matières que j'enseigne</h4>${
    prMats(cl)
      .map((m) => `<span class="tag">${esc(m)} · coef ${coefOf(cl, m)}</span>`)
      .join('') || '<span class="mu">—</span>'
  }</div>
  <div><h4>Emploi du temps</h4>${
    edt.length
      ? SAtbl(
          ['Jour', 'Heure', 'Matière'],
          edt
            .slice()
            .sort((a, b) => hmMin(a.hd) - hmMin(b.hd))
            .map(
              (e) =>
                `<tr><td>${esc(e.j)}</td><td>${esc(e.hd)}–${esc(e.hf)}</td><td>${esc(e.mt)}</td></tr>`,
            ),
        )
      : '<span class="mu">—</span>'
  }</div></div></div>`;
      })
      .join('') ||
    '<p class="mu">Aucune classe confiée — vos créneaux sont définis par l\'administration.</p>'
  }`;
};
/* p4. Mes apprenants */
SAPR.papp = () => {
  const E = ELXE(),
    mc = myTcourses();
  const rows = mc.map((c) => {
    const enr = E.enroll.filter((e) => e.c === c.id);
    return `<tr><td><b data-notr>${esc(c.titre)}</b></td><td>${enr.length}</td><td>${enr
      .slice(0, 8)
      .map(
        (e) => `<div class="mu">${esc(elxWhoName(e.w))} — ${Math.round(SAlidPct(c, e.w))} %</div>`,
      )
      .join(
        '',
      )}${enr.length > 8 ? `<span class="mu">+ ${enr.length - 8} autres</span>` : ''}</td></tr>`;
  });
  return `<h1>Mes apprenants</h1>${SAtbl(['Cours', 'Inscrits', 'Apprenants et progression'], rows)}`;
};
const SAlidPct = (c, w) => {
  const ls = ELXlessons(c),
    p = ELXprog(w);
  const k = ls.filter((x) => p.done[c.id + ':' + x.m + ':' + x.i]).length;
  return ls.length ? (k * 100) / ls.length : 0;
};
/* p5. Mes cours */
SAPR.pcrs = () => {
  const E = ELXE(),
    mc = myTcourses();
  return `<h1>Mes cours</h1><button class="p" onclick="SAgo('pnew')">+ Créer un cours</button><div style="height:10px"></div>
 ${
   mc
     .map((c) => {
       const enr = E.enroll.filter((e) => e.c === c.id).length;
       return `<div class="cd"><b data-notr>${esc(c.titre)}</b> ${SAbadge(ELXetat(c))} <span class="tag">${enr} inscrit(s)</span> <span class="tag">${+c.prix > 0 ? F(c.prix) + ' · 80 % pour vous' : 'gratuit'}</span>${c.attest ? ' <span class="badge ok">attestation</span>' : ''}
  <div class="mu">${esc(c.mt || '')} · ${esc(c.cl || 'libre')} · ${(c.modules || []).reduce((s, m) => s + (m.lecons || []).length, 0)} leçons · ${(c.modules || []).length} modules</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
   <button class="sm" onclick="SAgo('pnew','${c.id}')">Modifier</button>
   <button class="sm" onclick="SAflag('${c.id}','pub',${!c.pub})">${c.pub ? 'Dépublier' : 'Publier'}</button>
   <button class="sm" onclick="SAflag('${c.id}','susp',${!c.susp})">${c.susp ? 'Réactiver' : 'Suspendre'}</button>
   <button class="sm" onclick="SAflag('${c.id}','arch',${!c.arch})">${c.arch ? 'Désarchiver' : 'Archiver'}</button>
   <button class="sm rd" onclick="SAdelCourse('${c.id}')">Supprimer</button></div></div>`;
     })
     .join('') || '<p class="mu">Aucun cours créé.</p>'
 }`;
};
function SAflag(cid, flag, val) {
  const r = ELXsetFlag(cid, flag, val, myTid());
  if (r.err) {
    alertDlg('Action refusée', r.err);
    return;
  }
  toast('État mis à jour');
  SAr();
}
function SAdelCourse(cid) {
  const d = $('#dlg');
  d.innerHTML = `<h3>Supprimer ce cours ?</h3><p class="mu">Les notes, résultats, paiements et attestations des apprenants restent conservés dans le dossier scolaire — ils ne sont jamais supprimés.</p><div style="text-align:right;margin-top:10px"><button onclick="X()">Annuler</button> <button class="rd" onclick="SAdelGo('${cid}')">Supprimer définitivement</button></div>`;
  d.showModal();
}
function SAdelGo(cid) {
  const r = ELXcourseDel(cid, myTid());
  if (r.err) {
    alertDlg('Suppression', r.err);
    return;
  }
  X();
  toast('Cours supprimé');
  SAr();
}
/* p6. Créer / modifier un cours (formulaire complet) */
SAPR.pnew = () => {
  const E = ELXE(),
    c = SA.ci ? E.courses.find((x) => x.id === SA.ci) : null,
    o = c || {};
  const T = o.T || {};
  const cls = pcClsList().map((x) => x.name);
  return `<h1>${c ? 'Modifier le cours' : 'Créer un cours'}</h1>
 <div class="cd"><h3>Présentation</h3>
 <label>Titre du cours<input id="ct" value="${esc(o.titre || '')}" placeholder="Ex. Mathématiques — Théorème de Thalès"></label>
 <div class="row"><label>Matière<select id="cm">${pcClsList()
   .flatMap((x) => pcMats(x.name))
   .filter((v, i, a) => a.indexOf(v) === i)
   .map((m) => `<option ${m === (o.mt || '') ? 'selected' : ''}>${esc(m)}</option>`)
   .join('')}</select></label>
 <label>Classe concernée<select id="cc"><option value="">(tous publics)</option>${cls.map((x) => `<option ${x === o.cl ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label></div>
 <label>Description<textarea id="cd">${esc(o.desc || '')}</textarea></label>
 <label>Objectifs pédagogiques (une ligne par objectif)<textarea id="co">${esc(o.obj || '')}</textarea></label>
 <div class="row3"><label>Prix (0 = gratuit)<input id="cp" type="number" min="0" value="${+o.prix || 0}"></label>
 <label>Bénéficiaire du paiement<select id="cb"><option value="tch" ${o.bene === 'tch' ? 'selected' : ''}>Formateur (80 % / 20 % plateforme)</option><option value="etab" ${o.bene !== 'tch' ? 'selected' : ''}>Établissement</option></select></label>
 <label>Attestation en fin de cours<select id="ca"><option value="1" ${o.attest ? 'selected' : ''}>Oui — sous conditions validées</option><option value="" ${!o.attest ? 'selected' : ''}>Non</option></select></label></div>
 <label>Image de couverture (URL ou dépôt direct)${SAfile('SAcovFile', Math.round(ELXCFG.FILEMAX / 1000))}<input id="cv" value="${esc(o.cover || '')}" placeholder="https://… ou vide (dégradé de marque)"></label>
 </div>
 <div class="cd"><h3>Calendriers indépendants (A : visibilité · B : inscriptions · C : accès)</h3>
 <div class="row3"><label>A — Début d'affichage<input id="t1" type="datetime-local" value="${esc(T.pubFrom || '')}"></label><label>A — Fin d'affichage<input id="t2" type="datetime-local" value="${esc(T.pubTo || '')}"></label><span></span></div>
 <div class="row3"><label>B — Ouverture inscriptions<input id="t3" type="datetime-local" value="${esc(T.regFrom || '')}"></label><label>B — Fermeture inscriptions<input id="t4" type="datetime-local" value="${esc(T.regTo || '')}"></label><label>B — Quota d'inscrits (0 = illimité)<input id="cq" type="number" min="0" value="${+o.quota || 0}"></label></div>
 <div class="row3"><label>C — Début d'accès<input id="t5" type="datetime-local" value="${esc(T.accFrom || '')}"></label><label>C — Fin d'accès<input id="t6" type="datetime-local" value="${esc(T.accTo || '')}"></label><span></span></div></div>
 <div class="cd"><h3>Programme : modules, leçons, ressources, quiz</h3><div id="mods">${(o.modules || []).map((m, mi) => SAmodRow(m, mi)).join('') || SAmodRow(null, 0)}</div>
 <button class="sm" onclick="SAaddMod()">+ Ajouter un module</button></div>
 <div class="cd"><h3>Conditions de progression (contrôlées par la plateforme)</h3><p class="mu">Chaque leçon se débloque après la précédente ; les quiz obligatoires exigent le score minimum configuré, avec le nombre de tentatives défini. Ces règles sont vérifiées par le moteur, pas dans le navigateur.</p></div>
 <p id="cpe" class="err"></p><div style="display:flex;gap:8px"><button class="p" onclick="SAcourseSave()">${c ? 'Enregistrer les modifications' : 'Créer le cours'}</button> <button onclick="SAgo('pcrs')">Annuler</button></div>`;
};
const SAmodRow = (m, mi) => `<div class="msg" id="mod${mi}"><b>Module ${mi + 1}</b>
 <label>Titre du module<input class="mt" value="${esc(m ? m.t : '')}"></label>
 <label>Disponible à partir de (planification, vide = immédiat)<input class="mrel" type="datetime-local" value="${esc((m && m.rel) || '')}"></label>
 <div id="les${mi}">${m ? (m.lecons || []).map((l, li) => SAlesRow(l, mi, li)).join('') : SAlesRow(null, mi, 0)}</div>
 <button class="sm" onclick="SAaddLes(${mi})">+ Leçon</button></div>`;
function ELXta(b) {
  return b.closest('label').querySelector('textarea.ld');
}
function ELXmfa(btn, tag, col) {
  const ta = ELXta(btn);
  const s = ta.selectionStart,
    e = ta.selectionEnd,
    v = ta.value;
  const sel = v.slice(s, e) || 'votre texte';
  const mk = tag === 'b' ? '{b}' + sel + '{/b}' : '{c:' + col + '}' + sel + '{/c}';
  ta.value = v.slice(0, s) + mk + v.slice(e);
  ta.selectionStart = s;
  ta.selectionEnd = s + mk.length;
  ta.focus();
}
function ELXmfl(btn) {
  const ta = ELXta(btn);
  const s = ta.selectionStart,
    e = ta.selectionEnd,
    v = ta.value;
  const sel = v.slice(s, e) || 'texte du lien';
  const url = prompt('URL du lien (https://… ou mailto:…):');
  if (!url) return;
  const mk = '{l:' + url + '|' + sel + '}{/l}';
  ta.value = v.slice(0, s) + mk + v.slice(e);
  ta.selectionStart = s;
  ta.selectionEnd = s + mk.length;
  ta.focus();
}
function ELXprev(btn) {
  const box = btn.nextElementSibling;
  const ta = ELXta(btn);
  if (box.style.display === 'none') {
    box.innerHTML = ELXfmt(ta.value) || '<span class="mu">(vide)</span>';
    box.style.display = 'block';
    btn.textContent = "Masquer l'aperçu";
  } else {
    box.style.display = 'none';
    btn.textContent = 'Aperçu du contenu';
  }
}
const SAlesRow = (l, mi, li) => `<div class="msg me" id="les${mi}_${li}"><b>Leçon ${li + 1}</b>
 <label>Titre<input class="lt" value="${esc(l ? l.t : '')}"></label>
 <label>Contenu — couleurs et liens cliquables
 <div class="elxtb"><span class="mu">Mise en forme :</span>
  <button type="button" class="sw" style="background:#1d4ed8" title="Bleu" onclick="ELXmfa(this,'c','bleu')"></button>
  <button type="button" class="sw" style="background:#d32f2f" title="Rouge" onclick="ELXmfa(this,'c','rouge')"></button>
  <button type="button" class="sw" style="background:#15803d" title="Vert" onclick="ELXmfa(this,'c','vert')"></button>
  <button type="button" class="sw" style="background:#ea580c" title="Orange" onclick="ELXmfa(this,'c','orange')"></button>
  <button type="button" class="sw" style="background:#f59e0b" title="Jaune" onclick="ELXmfa(this,'c','jaune')"></button>
  <button type="button" class="sw" style="background:#7c3aed" title="Violet" onclick="ELXmfa(this,'c','violet')"></button>
  <button type="button" class="sw swb" title="Gras" onclick="ELXmfa(this,'b')">B</button>
  <button type="button" class="sw swl" title="Lien cliquable" onclick="ELXmfl(this)">Lien</button>
  <span class="mu">Sélectionnez du texte puis cliquez une couleur ; « Lien » ajoute une URL cliquable.</span></div>
 <textarea class="ld">${esc(l ? l.d : '')}</textarea>
 <div class="ldpv"><button type="button" class="sm" onclick="ELXprev(this)">Aperçu du contenu</button><div class="pvbox" style="display:none"></div></div></label>
 <label>Ressource (PDF, image, audio, vidéo — dépôt direct)${SAfile('SAresFile(this,' + mi + ',' + li + ')', Math.round(ELXCFG.FILEMAX / 1000))}</label>
 <div class="resl">${l ? (l.res || []).map((r) => `<span class="tag">${esc(r.n)}</span>`).join('') : ''}</div>
 <label><input type="checkbox" class="lqz" style="width:auto" ${l && l.qz && l.qz.qs && l.qz.qs.length ? 'checked' : ''} onchange="this.closest('.msg.me').querySelector('.qzb').style.display=this.checked?'block':'none';SArenum()"> Quiz obligatoire</label>
 <div class="qzb" style="display:${l && l.qz && l.qz.qs && l.qz.qs.length ? 'block' : 'none'}">
  <div class="row"><label>Score minimum (%)<input class="qzS" type="number" min="1" max="100" value="${l && l.qz ? l.qz.seuil || 60 : 60}"></label><label>Tentatives autorisées<input class="qzT" type="number" min="1" max="10" value="${l && l.qz ? l.qz.tentatives || 3 : 3}"></label></div>
  <div class="qqs">${l && l.qz ? (l.qz.qs || []).map((q) => SAqRow(q)).join('') : ''}</div>
  <button class="sm" onclick="SAaddQ(this)">+ Question</button></div></div>`;
const SAqRow = (q) => {
  const ty = q.type || 'radio';
  return `<div class="msg qq"><label>Type de question<select class="qq-ty" onchange="SAqty(this)">
  <option value="radio" ${ty === 'radio' ? 'selected' : ''}>à sélectionner (choix unique)</option>
  <option value="check" ${ty === 'check' ? 'selected' : ''}>à cocher (plusieurs réponses)</option>
  <option value="short" ${ty === 'short' ? 'selected' : ''}>à écrire (réponse courte)</option>
  <option value="essay" ${ty === 'essay' ? 'selected' : ''}>à rédiger (correction manuelle)</option></select></label>
 <label>Question<input class="qq-t" value="${esc(q.q)}"></label>
 <div class="qq-body">${SAqBody(q, ty)}</div></div>`;
};
const SAqBody = (q, ty) => {
  if (ty === 'radio' || ty === 'check') {
    const multi = ty === 'check';
    const raw = (q.c || []).map((c, i) => {
      const on = multi ? (q.rep || []).includes(i) : q.rep === i;
      return (on ? '*' : '') + c.t;
    });
    return `<label>Choix (un par ligne ; préfixer ${multi ? 'toutes les bonnes réponses' : 'la bonne réponse'} d'un astérisque *)<textarea class="qq-c">${esc(raw.join('\n'))}</textarea></label>`;
  }
  if (ty === 'short')
    return `<label>Réponses acceptées (une par ligne — majuscules/minuscules ignorées)<textarea class="qq-r">${esc((q.reps || []).join('\n'))}</textarea></label>`;
  return `<p class="mu">À rédiger : l'élève écrit une réponse longue ; vous la corrigerez dans « Évaluations » avec une note et un commentaire.</p>`;
};
function SAqty(sel) {
  const dv = sel.closest('.qq');
  dv.querySelector('.qq-body').innerHTML = SAqBody(
    { q: dv.querySelector('.qq-t').value },
    sel.value,
  );
}
function SArenum() {}
function SAaddMod() {
  $('#mods').insertAdjacentHTML('beforeend', SAmodRow(null, $$('#mods .msg[id^=mod]').length));
  renumMods();
}
function SAaddLes(mi) {
  const box = document.getElementById('les' + mi);
  box.insertAdjacentHTML('beforeend', SAlesRow(null, mi, box.children.length));
}
function SAaddQ(btn) {
  btn
    .closest('.qzb')
    .querySelector('.qqs')
    .insertAdjacentHTML('beforeend', SAqRow({ q: '', c: [], rep: 0 }));
}
const $$ = (s) => [...document.querySelectorAll(s)];
function SAresFile(inp, mi, li) {
  SAreadFile(inp, (n, b) => {
    const box = document.querySelector(`#les${mi}_${li} .resl`);
    box.insertAdjacentHTML(
      'beforeend',
      `<span class="tag" data-n="${esc(n)}" data-d="${esc(b)}">${esc(n)}</span>`,
    );
    inp.value = '';
  });
}
function SAcovFile(inp) {
  SAreadFile(inp, (n, b) => {
    $('#cv').value = 'data:image/jpeg;base64,' + b;
    toast('Couverture chargée');
  });
}
function renumMods() {}
function SAcourseSave() {
  const mods = $$('#mods > .msg[id^=mod]')
    .map((dv, mi) => {
      const t = dv.querySelector('.mt').value.trim();
      const rel = dv.querySelector('.mrel').value;
      const les = $$('#les' + mi + ' > .msg.me')
        .map((lv, li) => {
          const l = {
            t: lv.querySelector('.lt').value.trim(),
            d: lv.querySelector('.ld').value,
            res: [...lv.querySelectorAll('.resl .tag')].map((s) => ({
              n: s.dataset.n,
              d: s.dataset.d,
            })),
          };
          const qc = lv.querySelector('.lqz');
          if (qc && qc.checked) {
            const qs = $$('#les' + mi + '_' + li + ' .qqs .qq').map((qd) => {
              const txt = qd.querySelector('.qq-t').value.trim();
              const ty = qd.querySelector('.qq-ty') ? qd.querySelector('.qq-ty').value : 'radio';
              if (ty === 'short') {
                const reps = qd.querySelector('.qq-r')
                  ? qd
                      .querySelector('.qq-r')
                      .value.split('\n')
                      .map((x) => x.trim())
                      .filter(Boolean)
                  : [];
                return { q: txt, type: 'short', reps };
              }
              if (ty === 'essay') return { q: txt, type: 'essay' };
              const raw = qd
                .querySelector('.qq-c')
                .value.split('\n')
                .map((x) => x.trim())
                .filter(Boolean);
              const reps = [];
              const c = raw.map((x, i) => {
                if (x.startsWith('*')) reps.push(i);
                return { t: x.replace(/^\*\s*/, ''), i };
              });
              const q = { q: txt, type: ty === 'check' ? 'check' : 'radio', c };
              q.rep = ty === 'check' ? reps : reps.length ? reps[0] : 0;
              return q;
            });
            const qz = {
              qs: qs.filter(
                (q) => q.q && (q.type === 'essay' || q.type === 'short' || (q.c && q.c.length > 1)),
              ),
              seuil: +lv.querySelector('.qzS').value || S.pedCfg.seuil,
              tentatives: +lv.querySelector('.qzT').value || S.pedCfg.tentatives,
            };
            if (qz.qs.length) l.qz = qz;
          }
          return l;
        })
        .filter((l) => l.t);
      return { t, rel, lecons: les };
    })
    .filter((m) => m.t && m.lecons.length);
  const o = {
    titre: $('#ct').value.trim(),
    mt: $('#cm').value,
    cl: $('#cc').value,
    desc: $('#cd').value.trim(),
    obj: $('#co').value.trim(),
    prix: +$('#cp').value || 0,
    bene: $('#cb').value,
    attest: !!$('#ca').value,
    cover: $('#cv').value.trim(),
    quota: +$('#cq').value || 0,
    serie: '',
    T: {
      pubFrom: $('#t1').value,
      pubTo: $('#t2').value,
      regFrom: $('#t3').value,
      regTo: $('#t4').value,
      accFrom: $('#t5').value,
      accTo: $('#t6').value,
      durJ: 0,
    },
    modules: mods,
  };
  if (!o.titre) {
    $('#cpe').textContent = 'Le titre est obligatoire.';
    return;
  }
  if (!mods.length) {
    $('#cpe').textContent = 'Ajoutez au moins un module avec une leçon.';
    return;
  }
  const upd = SA.ci ? ELXE().courses.find((x) => x.id === SA.ci) : null;
  const r = ELXcourseSave(o, upd ? { ...upd } : dirTchPro());
  if (r.err) {
    $('#cpe').textContent = r.err;
    return;
  }
  toast(
    upd ? 'Cours mis à jour' : 'Cours créé — il est en brouillon, publiez-le quand vous voulez',
  );
  SA.ci = null;
  SAgo('pcrs');
}
/* p7. Programmes pédagogiques */
SAPR.pprog = () => {
  const cls = prCls();
  return `<h1>Programmes pédagogiques</h1><p class="mu">Programme officiel par classe : matières, volumes horaires et objectifs par période — utilisé dans « Ma classe et mon programme » côté apprenant.</p>
 ${
   cls
     .map(
       (cl) => `<div class="cd"><b>${esc(cl)}</b>
 ${
   S.prg[cl] && Object.keys(S.prg[cl]).length
     ? Object.keys(S.prg[cl])
         .map(
           (
             mt,
           ) => `<div class="cd tight"><b>${esc(mt)}</b> <span class="tag">${S.prg[cl][mt].vol || 0} h</span>
  ${(S.prg[cl][mt].obj || []).map((o) => `<span class="tag">${esc(o)}</span>`).join('')}</div>`,
         )
         .join('')
     : '<p class="mu">Programme non encore défini.</p>'
 }
 <button class="sm" onclick="SAprgEdit('${esc(cl)}')">Définir / modifier</button></div>`,
     )
     .join('') || '<p class="mu">Aucune classe confiée.</p>'
 }`;
};
function SAprgEdit(cl) {
  const d = $('#dlg'),
    cur = S.prg[cl] || {};
  d.innerHTML = `<h3>Programme — ${esc(cl)}</h3><p class="mu">Une ligne par matière : « Matière | volume horaire | objectif 1 ; objectif 2 »</p>
 <textarea id="pgr" style="min-height:150px">${esc(
   Object.keys(cur)
     .map((m) => m + ' | ' + (cur[m].vol || 0) + ' | ' + (cur[m].obj || []).join(' ; '))
     .join('\n'),
 )}</textarea>
 <div style="text-align:right;margin-top:10px"><button onclick="X()">Annuler</button> <button class="p" onclick="SAprgGo('${esc(cl)}')">Enregistrer</button></div>`;
  d.showModal();
}
function SAprgGo(cl) {
  S.prg[cl] = {};
  $('#pgr')
    .value.split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((l) => {
      const p = l.split('|').map((x) => x.trim());
      if (p[0])
        S.prg[cl][p[0]] = {
          vol: +p[1] || 0,
          obj: p[2]
            ? p[2]
                .split(';')
                .map((x) => x.trim())
                .filter(Boolean)
            : [],
        };
    });
  save();
  lg('professeur', 'programme pédagogique', 'Programme mis à jour — ' + cl, S.school, myTid());
  X();
  toast('Programme enregistré');
  SAr();
}
/* p8. Devoirs */
SAPR.pdev = () => {
  const E = ELXE(),
    mc = myTcourses();
  const dv = E.devoirs.filter((d) => myTch(d) || mc.some((c) => c.id === d.co));
  return `<h1>Devoirs et travaux</h1><button class="p" onclick="SAdevNew()">+ Publier un devoir</button><div style="height:10px"></div>
 ${
   dv
     .map((d) => {
       const subs = E.subm.filter((s) => s.d === d.id);
       return `<div class="cd"><b data-notr>${esc(d.titre)}</b> <span class="badge in">${esc(d.type || 'Devoir')}</span> <span class="mu">échéance ${esc(d.deadline ? d.deadline.replace('T', ' ') : '—')} · barème /${d.bareme || 20}</span>
  <div class="mu">Cible : ${(d.cible || []).length} apprenant(s)${d.cl ? ' · classe ' + esc(d.cl) : ''}</div>
  <div>${
    subs
      .map(
        (
          sm,
        ) => `<div class="msg"><b>${esc(elxWhoName(sm.w))}</b> — ${esc(sm.vers[sm.vers.length - 1].name)}
   ${
     sm.gr
       ? `<span class="okm">✓ ${sm.gr.note}/${sm.gr.bareme} — ${esc(sm.gr.obs || '')}</span>`
       : `<label>Note<input id="gn_${sm.d}_${btoa(unescape(encodeURIComponent(sm.w))).replace(/[^a-z0-9]/gi, '')}" type="number" style="width:90px" min="0" max="${d.bareme || 20}"></label>
   <label>Observation<input id="go_${sm.d}_${btoa(unescape(encodeURIComponent(sm.w))).replace(/[^a-z0-9]/gi, '')}" placeholder="Appréciation"></label>
   <button class="sm p" onclick="SAgrade('${sm.d}','${esc(sm.w)}','${d.bareme || 20}')">Noter</button>`
   }
   ${sm.gr ? `<button class="sm" onclick="SAreprise('${sm.d}','${esc(sm.w)}')">Demander une reprise</button>` : ''}</div>`,
      )
      .join('') || '<span class="mu">Aucun dépôt.</span>'
  }</div></div>`;
     })
     .join('') || '<p class="mu">Aucun devoir publié.</p>'
 }`;
};
function SAdevNew() {
  const E = ELXE(),
    mc = myTcourses();
  const cible = [
    ...new Set(mc.flatMap((c) => E.enroll.filter((e) => e.c === c.id).map((e) => e.w))),
  ];
  const d = $('#dlg');
  d.innerHTML = `<h3>Publier un devoir / une évaluation</h3>
 <label>Titre<input id="dt"></label>
 <div class="row"><label>Type<select id="dy">${['Devoir', 'Exercice', 'Interrogation', 'Travaux pratiques', 'Examen', 'Évaluation finale'].map((x) => `<option>${x}</option>`).join('')}</select></label>
 <label>Barème<input id="db" type="number" value="20" min="1"></label></div>
 <div class="row"><label>Échéance<input id="dd" type="datetime-local"></label><label>Classe (optionnel)<select id="dc"><option value="">—</option>${pcClsList()
   .map((x) => `<option>${esc(x.name)}</option>`)
   .join('')}</select></label></div>
 <label>Consignes<textarea id="dx"></textarea></label>
 <p class="mu">${cible.length} apprenant(s) de mes cours seront notifiés ; les élèves de la classe choisie reçoivent aussi la convocation.</p>
 <p class="err" id="dte"></p>
 <div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAdevGo()">Publier</button></div>`;
  d.showModal();
}
function SAdevGo() {
  const o = {
    titre: $('#dt').value.trim(),
    type: $('#dy').value,
    bareme: +$('#db').value || 20,
    deadline: $('#dd').value,
    desc: $('#dx').value.trim(),
    cl: $('#dc').value,
    mt: ((myT() && myT().affs) || [])[0] ? myT().affs[0].mt : '',
    co: myTcourses()[0] ? myTcourses()[0].id : '',
  };
  if (!o.titre || !o.deadline) {
    $('#dte').textContent = 'Titre et échéance obligatoires.';
    return;
  }
  const E = ELXE(),
    cible = [
      ...new Set(E.enroll.filter((e) => myTcourses().some((c) => c.id === e.c)).map((e) => e.w)),
    ];
  if ($('#dc').value)
    cible.push(
      ...(S.students || [])
        .filter((s) => s.classe === $('#dc').value)
        .map((s) => 'el' + SEC + 'm' + s.mat),
    );
  o.cible = [...new Set(cible)];
  ELXdevAdd(o, myTid());
  X();
  toast('Devoir publié — apprenants notifiés');
  SAr();
}
function SAgrade(did, wid, bareme) {
  const key = btoa(unescape(encodeURIComponent(wid))).replace(/[^a-z0-9]/gi, '');
  const note = $('#gn_' + did + '_' + key).value,
    obs = $('#go_' + did + '_' + key).value;
  if (note === '') return;
  const r = ELXdevGrade(did, wid, note, obs, myTid());
  if (r.err) {
    alertDlg('Correction', r.err);
    return;
  }
  toast('Correction enregistrée — apprenant notifié');
  SAr();
}
function SAreprise(did, wid) {
  const r = ELXdevReprise(did, wid, myTid());
  if (r.err) {
    alertDlg('Reprise', r.err);
    return;
  }
  toast('Reprise demandée');
  SAr();
}
/* p9. Évaluations (quiz) */
SAPR.pevals = () => {
  const E = ELXE();
  const rows = myTcourses().flatMap((c) =>
    ELXlessons(c)
      .filter((it) => it.l.qz && it.l.qz.qs && it.l.qz.qs.length)
      .map((it) => ({ c, it })),
  );
  return `<h1>Évaluations — quiz</h1>${
    rows
      .map(({ c, it }) => {
        const k = c.id + ':' + it.m + ':' + it.i;
        const att = E.enroll
          .filter((e) => e.c === c.id)
          .map((e) => ({ w: e.w, r: ELXprog(e.w).qz[k] || [] }))
          .filter((x) => x.r.length);
        return `<div class="cd"><b data-notr>${esc(c.titre)}</b> — leçon « ${esc(it.l.t)} » <span class="tag">seuil ${it.l.qz.seuil || S.pedCfg.seuil} % · ${it.l.qz.tentatives || S.pedCfg.tentatives} tentative(s)</span>
  ${SAtbl(
    ['Apprenant', 'Tentatives', 'Meilleur score', 'Réussite'],
    att.map((x) => {
      const best = Math.max(...x.r.map((y) => y.score));
      return `<tr><td>${esc(elxWhoName(x.w))}</td><td>${x.r.length}</td><td>${best} %</td><td>${best >= (it.l.qz.seuil || S.pedCfg.seuil) ? '✓' : 'à retenter'}</td></tr>`;
    }),
  )}</div>
  ${(() => {
    const pend = E.enroll
      .filter((e) => e.c === c.id)
      .map((e) => ({ e, r: ELXprog(e.w).qz[k] || [] }))
      .filter((x) => x.r.length && x.r[x.r.length - 1].pending);
    return pend
      .map((x) => {
        const at = x.r[x.r.length - 1];
        return `<div class="msg"><b>${esc(elxWhoName(x.e.w))}</b> — rédaction à corriger <span class="tag">partie auto : ${at.auto || 0} %</span>
    ${(at.essays || []).map((es) => `<div class="mu">Question ${es.qi + 1} : « ${esc((es.txt || '').slice(0, 220))} »</div>`).join('')}
    <div class="row"><label>Note finale du quiz (%)<input id="qgn_${k}_${saKey(x.e.w)}" type="number" min="0" max="100" value="${at.auto || 0}"></label>
    <label>Commentaire (ce qui a manqué, pourquoi cette note)<input id="qgc_${k}_${saKey(x.e.w)}" placeholder="Ex. bonnes réponses auto, rédaction sans justification…"></label></div>
    <button class="sm p" onclick="SAqzGradeGo('${c.id}',${it.m},${it.i},'${esc(x.e.w)}')">Enregistrer la correction et notifier</button></div>`;
      })
      .join('');
  })()}
 </div>`;
      })
      .join('') ||
    '<p class="mu">Aucun quiz configuré dans vos cours — ajoutez-en depuis « Créer un cours ».</p>'
  }`;
};
/* p10. Séances de validation */
SAPR.psea = () => {
  const E = ELXE(),
    mc = myTcourses();
  const ss = E.seances
    .filter((s) => mc.some((c) => c.id === s.co))
    .sort((a, b) => ((a.date || '') < (b.date || '') ? -1 : 1));
  return `<h1>Séances de validation</h1><button class="p" onclick="SAseaNew()">+ Programmer une séance</button><div style="height:10px"></div>
 ${
   ss
     .map((s) => {
       const irs = ELXseanceIres(s.id),
         c = E.courses.find((x) => x.id === s.co);
       return `<div class="cd"><b data-notr>${esc(s.titre)}</b> ${s.obl && s.obl !== 'fac' ? '<span class="badge rd">obligatoire</span>' : ''} ${s.ann ? '<span class="badge rd">annulée</span>' : ''}
  <div class="mu">${esc(c ? c.titre : '')} — le ${esc((s.date || '').replace('T', ' à '))} (${esc(s.tz || 'heure locale')}) · ${esc(s.type || '')} · ${esc(s.lieu || '')} ${s.maxN ? '· max ' + s.maxN : ''}</div>
  <p class="mu">${esc(s.desc || '')}</p>
  <div>${
    (s.insc || [])
      .map((w) => {
        const ir = irs[w];
        return `<div class="msg"><b>${esc(elxWhoName(w))}</b> — ${ir ? SAbadge(ir.statut) + (ir.note != null ? ' · note ' + ir.note : '') + ` <span class="mu">(par ${esc(elxWhoName(ir.by))}, le ${new Date(ir.at).toLocaleDateString('fr-FR')})</span>` : '<span class="mu">résultat non enregistré</span>'}
   ${
     ir
       ? ''
       : `<select id="ss_${s.id}_${saKey(w)}">${ELXSEANST.map((x) => `<option>${x}</option>`).join('')}</select>
   <input id="sn_${s.id}_${saKey(w)}" type="number" placeholder="note (optionnel)" style="width:150px">
   <button class="sm p" onclick="SAseaRes('${s.id}','${esc(w)}')">Enregistrer le résultat</button>`
   }
   ${ir ? `<button class="sm" onclick="SAseaRes('${s.id}','${esc(w)}')">Modifier</button>` : ''}</div>`;
      })
      .join('') || '<span class="mu">Personne n\'est inscrit.</span>'
  }</div>
  <div style="display:flex;gap:6px;margin-top:6px"><button class="sm" onclick="SAseaReport('${s.id}')">Reporter</button>${s.ann ? '' : `<button class="sm rd" onclick="SAseaCancel('${s.id}')">Annuler la séance</button>`}</div></div>`;
     })
     .join('') || '<p class="mu">Aucune séance.</p>'
 }`;
};
const saKey = (w) => btoa(unescape(encodeURIComponent(w))).replace(/[^a-z0-9]/gi, '');
function SAseaNew() {
  const mc = myTcourses(),
    d = $('#dlg');
  d.innerHTML = `<h3>Programmer une séance de validation</h3>
 <label>Titre<input id="sst"></label>
 <div class="row"><label>Cours concerné<select id="ssc">${mc.map((c) => `<option value="${c.id}">${esc(c.titre)}</option>`).join('')}</select></label>
 <label>Type<select id="ssy"><option>distanciel</option><option>presentiel</option></select></label></div>
 <div class="row"><label>Date et heure<input id="ssd" type="datetime-local"></label><label>Fuseau horaire<input id="ssz" value="${ELXCFG.TZ}"></label></div>
 <div class="row"><label>Lieu ou lien de connexion<input id="ssl" placeholder="Salle 2 ou https://visio…"></label><label>Capacité maximale (0 = illimité)<input id="ssm" type="number" min="0" value="0"></label></div>
 <label>Présence<select id="sso"><option value="obligatoire">obligatoire (bloque la finalisation du cours)</option><option value="fac">facultative</option></select></label>
 <label>Documents nécessaires / consignes<textarea id="ssx"></textarea></label>
 <p class="err" id="sse"></p><div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAseaGo()">Programmer</button></div>`;
  d.showModal();
}
function SAseaGo() {
  const o = {
    titre: $('#sst').value.trim(),
    co: $('#ssc').value,
    type: $('#ssy').value,
    date: $('#ssd').value,
    tz: $('#ssz').value,
    lieu: $('#ssl').value.trim(),
    maxN: +$('#ssm').value || 0,
    obl: $('#sso').value,
    desc: $('#ssx').value.trim(),
  };
  if (!o.titre || !o.date) {
    $('#sse').textContent = 'Titre et date obligatoires.';
    return;
  }
  const s = ELXseanceAdd(o, myTid());
  const E = ELXE(),
    c = E.courses.find((x) => x.id === o.co);
  E.enroll
    .filter((e) => e.c === o.co)
    .map((e) => e.w)
    .forEach((w) =>
      ELXN(
        w,
        'séance',
        'Séance de validation programmée : « ' + o.titre + ' » le ' + o.date.replace('T', ' à '),
      ),
    );
  X();
  toast('Séance programmée — participants convoqués');
  SAr();
}
function SAseaRes(sid, wid) {
  const key = saKey(wid),
    st = $('#ss_' + sid + '_' + key) ? $('#ss_' + sid + '_' + key).value : 'validé';
  const note = $('#sn_' + sid + '_' + key) ? $('#sn_' + sid + '_' + key).value : '';
  const r = ELXseanceResOne(sid, wid, st, note, myTid());
  if (r.err) {
    alertDlg('Résultat', r.err);
    return;
  }
  toast('Résultat individuel enregistré');
  SAr();
}
function SAseaReport(sid) {
  const d = $('#dlg');
  d.innerHTML = `<h3>Reporter la séance</h3><label>Nouvelle date<input id="srd" type="datetime-local"></label><p class="err" id="sre"></p><div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAseaRepGo('${sid}')">Reporter</button></div>`;
  d.showModal();
}
function SAseaRepGo(sid) {
  const nd = $('#srd').value;
  if (!nd) {
    $('#sre').textContent = 'Choisissez une date.';
    return;
  }
  const r = ELXseanceReport(sid, nd, myTid());
  if (r.err) {
    $('#sre').textContent = r.err;
    return;
  }
  X();
  toast('Séance reportée — participants notifiés');
  SAr();
}
function SAseaCancel(sid) {
  const s = ELXseanceOf(sid);
  s.ann = true;
  ELXA(myTid(), 'séance annulée', s.titre);
  (s.insc || []).forEach((w) =>
    ELXN(w, 'séance', 'Séance annulée : « ' + s.titre + ' » — une nouvelle séance sera programmée'),
  );
  ELXSAVE();
  SAr();
}
/* p11. Planning enseignant */
SAPR.pplan = () => {
  const E = ELXE(),
    m = SA.mon ? new Date(SA.mon) : new Date(),
    evs = [];
  myTcourses().forEach((c) => {
    E.seances
      .filter((s) => s.co === c.id)
      .forEach((s) =>
        evs.push({ d: (s.date || '').slice(0, 10), k: 'sea', t: 'Séance : ' + s.titre }),
      );
    ELXdevOf2(c).forEach((d) =>
      evs.push({ d: (d.deadline || '').slice(0, 10), k: 'dev', t: 'Échéance : ' + d.titre }),
    );
  });
  return `<h1>Planning</h1><div class="tabs2"><a onclick="SA.shift(-1)">◀</a><a class="on">${m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</a><a onclick="SA.shift(1)">▶</a></div>${SAmonth(m.getFullYear(), m.getMonth(), evs)}`;
};
const ELXdevOf2 = (c) => ELXE().devoirs.filter((d) => d.co === c.id);
/* p12. Corrections et notes */
SAPR.pcorr = () => {
  const E = ELXE();
  const pend = E.subm.filter((sm) => {
    const d = E.devoirs.find((x) => x.id === sm.d);
    return d && myTch(d) && !sm.gr;
  });
  const t = myT(),
    mats = [...new Set((t.affs || []).map((a) => a.mt))],
    cls = prCls();
  return `<h1>Corrections et notes</h1>
 <div class="cd"><h3>Copies en attente (${pend.length})</h3>${
   pend
     .map((sm) => {
       const d = E.devoirs.find((x) => x.id === sm.d);
       return `<div class="msg"><b>${esc(elxWhoName(sm.w))}</b> — ${esc(d ? d.titre : '')}
  <button class="sm" onclick="SAdl('${esc(sm.vers[sm.vers.length - 1].name)}','${esc(sm.vers[sm.vers.length - 1].data)}')">Télécharger la copie</button>
  <label>Note<input id="cn_${sm.d}_${saKey(sm.w)}" type="number" min="0" max="${d.bareme || 20}" style="width:100px"></label>
  <label>Appréciation<input id="co_${sm.d}_${saKey(sm.w)}"></label>
  <button class="sm p" onclick="SAgrade('${sm.d}','${esc(sm.w)}','${d.bareme || 20}')">Noter</button></div>`;
     })
     .join('') || '<p class="mu">Aucune copie en attente.</p>'
 }</div>
 <div class="cd"><h3>Saisir une note officielle (dossier scolaire)</h3>
 <div class="row"><label>Classe<select id="ncl">${cls.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
 <label>Matière<select id="nmt">${mats.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label></div>
 <div class="row3"><label>Élève<select id="nel">${(S.students || []).map((s) => `<option value="${esc(s.mat)}">${esc(s.name)} (${esc(s.mat)})</option>`).join('')}</select></label>
 <label>Note / ${S.pedCfg.scale}<input id="nv" type="number" min="0" max="${S.pedCfg.scale}"></label>
 <label>Catégorie (bulletin)<select id="ncat">${(S.pedCfg.bullCats || []).map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}<option value="_">— autre / hors catégorie</option></select></label></div>
 <p class="err" id="nne"></p><button class="p" onclick="SAnoteGo()">Enregistrer la note</button></div>`;
};
function SAnoteGo() {
  const mat = $('#nel').value;
  if (!mat) {
    $('#nne').textContent = 'Choisissez un élève.';
    return;
  }
  const w = 'el' + SEC + 'm' + mat,
    per = S.per || 'T1',
    cl = $('#ncl').value;
  const cat = $('#ncat').value === '_' ? null : $('#ncat').value;
  const cc = (S.pedCfg.bullCats || []).find((c) => c.id === cat);
  const r = ELXnoteAdd(
    w,
    $('#nmt').value,
    +$('#nv').value,
    coefOf(cl, $('#nmt').value),
    cc ? (cc.kind === 'int' ? 'interrogation' : 'devoir') : 'devoir',
    per,
    myTid(),
    cat,
  );
  if (r.err) {
    $('#nne').textContent = r.err;
    return;
  }
  toast("Note enregistrée — visible par l'élève et l'administration");
  SAr();
}
/* p13. Messagerie */
SAPR.pmsg = () => {
  const E = ELXE(),
    w = myTid();
  const inbox = E.msg
    .filter((m) => m.to.includes(w))
    .slice()
    .reverse();
  const sent = E.msg
    .filter((m) => m.from === w)
    .slice()
    .reverse();
  const mc = myTcourses(),
    cible = [...new Set(E.enroll.filter((e) => mc.some((c) => c.id === e.c)).map((e) => e.w))];
  return `<h1>Messagerie interne</h1>
 <div class="cd"><h3>Nouveau message</h3><label>Destinataires<select id="mto" multiple style="min-height:110px">${cible.map((x) => `<option value="${esc(x)}">${esc(elxWhoName(x))}</option>`).join('')}<option value="DIR-${esc(SEC)}">ADMINISTRATION — ${esc(S.school)}</option></select></label>
 <label>Objet<input id="msu"></label><label>Message<textarea id="mbo"></textarea></label><p class="err" id="mse"></p>
 <button class="p" onclick="SAmsgGo()">Envoyer</button></div>
 <div class="g2"><div class="cd"><h3>Boîte de réception (${inbox.length})</h3>${inbox.map((m) => `<div class="msg ${m.read[w] ? '' : 'me'}"><b>${esc(m.subj)}</b> <span class="mu">de ${esc(elxWhoName(m.from))} · ${new Date(m.at).toLocaleString('fr-FR')}</span><div>${esc(m.body)}</div>${m.read[w] ? '' : `<button class="sm" onclick="SAmsgReadGo('${m.id}')">Marquer lu</button>`}</div>`).join('') || '<p class="mu">Aucun message reçu.</p>'}</div>
 <div class="cd"><h3>Messages envoyés (${sent.length})</h3>${sent.map((m) => `<div class="msg"><b>${esc(m.subj)}</b> <span class="mu">à ${m.to.map((x) => esc(elxWhoName(x))).join(', ')} · ${new Date(m.at).toLocaleString('fr-FR')}</span></div>`).join('') || '<p class="mu">Aucun message envoyé.</p>'}</div></div>`;
};
function SAmsgGo() {
  const to = [...$('#mto').selectedOptions].map((o) => o.value);
  if (!to.length) {
    $('#mse').textContent = 'Choisissez au moins un destinataire.';
    return;
  }
  const r = ELXmsgSend(to, $('#msu').value, $('#mbo').value, myTid());
  if (r.err) {
    $('#mse').textContent = r.err;
    return;
  }
  toast('Message envoyé');
  SAr();
}
function SAmsgReadGo(id) {
  ELXmsgRead(id, myTid());
  SAr();
}
/* p14. Revenus et paiements */
SAPR.prev = () => {
  const E = ELXE(),
    mc = myTcourses();
  const tx = E.tx
    .filter((t) => mc.some((c) => c.id === t.co))
    .slice()
    .reverse();
  const conf = tx.filter((t) => t.statut === 'confirmé');
  return `<h1>Revenus et paiements</h1><p class="mu">Règle commerciale : <b>20 % LERNIX · 80 % bénéficiaire</b>. Aucun versement sans transaction « confirmé » ; le double versement est bloqué par le moteur.</p>
 ${SAtbl(
   [
     'Date',
     'Apprenant',
     'Cours',
     'Brut',
     'Commission 20 %',
     'Ma part (80 %)',
     'Statut',
     'Versement',
   ],
   tx.map(
     (t) =>
       `<tr><td>${new Date(t.at).toLocaleDateString('fr-FR')}</td><td>${esc(elxWhoName(t.w))}</td><td>${esc(t.lib)}</td><td>${F(t.montant)}</td><td class="mu">${F(t.com)}</td><td><b>${F(t.beneM)}</b></td><td>${SAbadge(t.statut || 'en attente')}</td><td>${t.verse ? '✓ ' + esc(t.verse.ref || 'versé') : t.statut === 'confirmé' ? `<button class="sm p" onclick="SAverseGo('${t.id}')">Demander le versement</button>` : '—'}</td></tr>`,
   ),
 )}
 <div class="g3" style="margin-top:12px">${SAkpi(F(tx.reduce((s, t) => s + t.montant, 0)), 'Volume brut')}${SAkpi(F(conf.reduce((s, t) => s + t.beneM, 0)), 'Ma part confirmée')}${SAkpi(tx.filter((t) => t.verse).length, 'Versements réalisés')}</div>`;
};
function SAverseGo(txId) {
  const d = $('#dlg');
  d.innerHTML = `<h3>Enregistrer le versement</h3><p class="mu">Référence du transfert (MoMo, virement…) — le versement est traçable et un second versement sur la même transaction est bloqué.</p><label>Référence<input id="vr"></label><p class="err" id="vre"></p><div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAverseGo2('${txId}')">Confirmer le versement</button></div>`;
  d.showModal();
}
function SAverseGo2(txId) {
  const r = ELXverse(txId, myTid(), $('#vr').value.trim());
  if (r.err) {
    $('#vre').textContent = r.err;
    return;
  }
  X();
  toast('Versement enregistré');
  SAr();
}
/* p15. Statistiques */
SAPR.pstats = () => {
  const E = ELXE(),
    mc = myTcourses();
  return `<h1>Statistiques</h1>
 <div class="cd"><h3>Inscriptions par cours</h3>${SAchart(mc.map((c) => ({ l: c.titre.slice(0, 14), v: E.enroll.filter((e) => e.c === c.id).length, max: Math.max(1, ...mc.map((x) => E.enroll.filter((e) => e.c === x.id).length)) })))}</div>
 <div class="cd"><h3>Progression moyenne par cours</h3>${SAchart(mc.map((c) => ({ l: c.titre.slice(0, 14), v: Math.round(E.enroll.filter((e) => e.c === c.id).reduce((s, e) => s + SAlidPct(c, e.w), 0) / (E.enroll.filter((e) => e.c === c.id).length || 1)), max: 100 })))}</div>
 <div class="cd"><h3>Quiz réussis / tentatives</h3>${(() => {
   let ok = 0,
     tot = 0;
   mc.forEach((c) =>
     ELXlessons(c).forEach((it) => {
       if (it.l.qz && it.l.qz.qs && it.l.qz.qs.length) {
         const k = c.id + ':' + it.m + ':' + it.i;
         E.enroll
           .filter((e) => e.c === c.id)
           .forEach((e) => {
             (ELXprog(e.w).qz[k] || []).forEach((r) => {
               tot++;
               if (r.score >= (it.l.qz.seuil || S.pedCfg.seuil)) ok++;
             });
           });
       }
     }),
   );
   return `<p class="mu">${ok} réussite(s) sur ${tot} tentative(s) — taux de réussite : <b>${tot ? Math.round((ok * 100) / tot) : 0} %</b></p>`;
 })()}</div>`;
};
/* ===================== ESPACE ADMINISTRATION ===================== */
const SAEC = {};
/* a1. Tableau de bord */
SAEC.adash = () => {
  const E = ELXE();
  const cs = E.courses,
    en = E.enroll,
    tx = E.tx;
  const rev = tx.filter((t) => t.statut === 'confirmé').reduce((s, t) => s + t.com, 0);
  const syncP = E.sync.filter((s) => s.statut === 'soumis').length;
  const exp = cs.filter((c) => {
    const u = c.T.accTo;
    return u && eldts(u) > elts() && eldts(u) - elts() < 15 * 864e5;
  }).length;
  return `<h1>Tableau de bord E-LERNIX</h1><p class="mu">${esc(S.school)} — supervision complète de l'activité E-LERNIX de votre établissement (données strictement isolées).</p>
 ${SArub('ec')}
 <div class="g4">${SAkpi(cs.length, 'Cours')}${SAkpi(en.length, 'Inscriptions')}${SAkpi(E.apprenants.length, 'Apprenants à distance')}${SAkpi(F(rev), 'Commissions (20 %)')}${SAkpi(syncP, 'Dossiers à valider')}${SAkpi(exp, 'Cours expirant < 15 j')}</div>
 ${(() => {
   const dues = [];
   en.forEach((e) => {
     const c = cs.find((x) => x.id === e.c);
     if (
       c &&
       +c.prix > 0 &&
       e.mid &&
       !e.midwaiv &&
       !E.tx.find((t2) => t2.w === e.w && t2.co === c.id && t2.statut === 'confirmé')
     )
       dues.push({ e, c });
   });
   return dues.length
     ? `<div class="cd" style="border-left:4px solid var(--eg-wn)"><b>Contributions à recouvrer (mi-parcours atteint)</b>
  ${dues.map(({ e, c }) => `<div class="cd tight"><b>${esc(elxWhoName(e.w))}</b> — ${esc(c.titre)} · ${F(c.prix)} <button class="sm" onclick="SAwaiv('${c.id}','${esc(e.w)}')">Dérogation</button></div>`).join('')}</div>`
     : '';
 })()}
 <div class="g2"><div class="cd"><h3>Dossiers de synchronisation en attente</h3>${
   syncP
     ? E.sync
         .filter((s) => s.statut === 'soumis')
         .map(
           (s) =>
             `<div class="cd tight"><b>${esc(elxWhoName(s.w))}</b> — moyenne ${D(s.moy)}/${S.pedCfg.scale} <button class="sm p" onclick="SAgo('ados')">Examiner</button></div>`,
         )
         .join('')
     : '<p class="mu">Aucun dossier en attente.</p>'
 }</div>
 <div class="cd"><h3>Dernières activités</h3>${E.audit
   .slice(-8)
   .reverse()
   .map(
     (a) =>
       `<div class="mu">${new Date(a.at).toLocaleString('fr-FR')} — <b>${esc(a.act)}</b> : ${esc((a.det || '').slice(0, 60))}</div>`,
   )
   .join('')}</div></div>`;
};
/* a2. Apprenants */
SAEC.aapp = () => {
  const E = ELXE();
  return `<h1>Apprenants</h1>
 <div class="cd"><h3>Élèves scolarisés (${(S.students || []).length})</h3>${SAtbl(
   ['Matricule', 'Élève', 'Classe', 'Cours E-LERNIX', 'Moyenne'],
   (S.students || []).slice(0, 50).map((s) => {
     const w = 'el' + SEC + 'm' + s.mat;
     const n = E.enroll.filter((e) => e.w === w).length;
     return `<tr><td>${esc(s.mat)}</td><td>${esc(s.name)}</td><td>${esc(s.classe || '')}</td><td>${n}</td><td>${D(ELXmoy(w))}</td></tr>`;
   }),
 )}</div>
 <div class="cd"><h3>Apprenants à distance (${E.apprenants.length})</h3><button class="sm p" onclick="SAappNew()">+ Créer un compte apprenant</button><div style="height:8px"></div>
 ${SAtbl(
   ['Nom', 'E-mail', 'Niveau', 'Inscriptions', 'Statut', 'Actions'],
   E.apprenants.map((a) => {
     const w = 'el' + SEC + 'a' + a.id;
     return `<tr><td>${esc(a.nom)}</td><td>${esc(a.email)}</td><td>${esc(a.cl || '—')}</td><td>${E.enroll.filter((e) => e.w === w).length}</td><td>${a.blk ? SAbadge('suspendu') : '<span class="badge ok">actif</span>'}</td>
  <td><button class="sm" onclick="SAappReset('${a.id}')">Réinitialiser l'accès</button> ${a.blk ? `<button class="sm" onclick="SAappUnb('${a.id}')">Débloquer</button>` : `<button class="sm rd" onclick="SAappBlk('${a.id}')">Bloquer</button>`}</td></tr>`;
   }),
 )}</div>`;
};
function SAappNew() {
  const d = $('#dlg');
  d.innerHTML = `<h3>Créer un compte apprenant à distance</h3>
 <label>Nom complet<input id="aan"></label><label>E-mail<input id="aae" type="email"></label>
 <label>Niveau / formation<input id="aac" placeholder="Ex. Terminale D, Formation bureautique"></label>
 <label>Mot de passe initial (6 caractères min.)${PW('aap')}</label><p class="err" id="aae2"></p>
 <div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAappNewGo()">Créer</button></div>`;
  d.showModal();
}
function SAappNewGo() {
  const pw = $('#aap').value;
  if (pw.length < 6) {
    $('#aae2').textContent = '6 caractères minimum.';
    return;
  }
  const r = ELXappCreate(
    $('#aan').value.trim(),
    $('#aae').value.trim().toLowerCase(),
    $('#aac').value.trim(),
    pw,
    'DIR-' + SEC,
  );
  if (r.err) {
    $('#aae2').textContent = r.err;
    return;
  }
  X();
  toast('Compte créé');
  SAr();
}
function SAappReset(id) {
  const pw = prompt('Nouveau mot de passe (6 caractères min.) :');
  if (!pw) return;
  const r = ELXappReset(id, pw, 'DIR-' + SEC);
  if (r.err) {
    alertDlg('Réinitialisation', r.err);
    return;
  }
  toast('Accès réinitialisé');
  SAr();
}
function SAappBlk(id) {
  const reason = prompt('Motif du blocage :') || '';
  const r = ELXappBlock(id, reason, 'DIR-' + SEC);
  if (r.err) {
    alertDlg('Blocage', r.err);
    return;
  }
  toast('Apprenant bloqué');
  SAr();
}
function SAappUnb(id) {
  ELXappUnblock(id, 'DIR-' + SEC);
  toast('Apprenant débloqué');
  SAr();
}
/* a3. Enseignants */
SAEC.aens = () => {
  const E = ELXE();
  return `<h1>Enseignants</h1>${SAtbl(
    ['Matricule', 'Enseignant', 'Téléphone', 'Cours E-LERNIX', 'Apprenants', 'Compte'],
    (S.staff || []).map((t) => {
      const mc = E.courses.filter((c) => c.tch === t.id);
      const en = mc.reduce((s, c) => s + E.enroll.filter((e) => e.c === c.id).length, 0);
      return `<tr><td>${esc(t.pid || '—')}</td><td>${esc(t.prenom ? t.nom + ' ' + t.prenom : t.name || t.nom)}</td><td>${esc(t.tel || '—')}</td><td>${mc.map((c) => esc(c.titre)).join(', ') || '—'}</td><td>${en}</td><td>${t.login && t.login.ph ? (t.login.ui ? esc(t.login.ui) : esc(t.login.em || '')) : 'sans compte'}</td></tr>`;
    }),
  )}`;
};
/* a4. Classes et filières */
SAEC.acls = () => {
  return `<h1>Classes et filières</h1>${SAtbl(
    ['Classe', 'Cycle', 'Effectif', 'Matières', 'Cours E-LERNIX'],
    pcClsList().map((c) => {
      const cl = c.name;
      return `<tr><td><b>${esc(cl)}</b></td><td>${esc(c.cyc || '—')}</td><td>${(S.students || []).filter((s) => (s.classe || s.cl) === cl).length}</td><td>${pcMats(
        cl,
      )
        .map((m) => `<span class="tag">${esc(m)}</span>`)
        .join('')}</td><td>${ELXE().courses.filter((x) => x.cl === cl).length}</td></tr>`;
    }),
  )}`;
};
/* a5. Programmes pédagogiques */
SAEC.aprog = () => {
  return `<h1>Programmes pédagogiques</h1>${pcClsList()
    .map((c) => {
      const cl = c.name,
        prg = S.prg[cl] || {};
      return `<div class="cd"><b>${esc(cl)}</b> ${
        Object.keys(prg).length
          ? Object.keys(prg)
              .map(
                (m) =>
                  `<div class="cd tight"><b>${esc(m)}</b> <span class="tag">${prg[m].vol || 0} h</span> ${(prg[m].obj || []).map((o) => `<span class="tag">${esc(o)}</span>`).join('')}</div>`,
              )
              .join('')
          : '<span class="mu">programme à définir</span>'
      }
 <button class="sm" onclick="SAprgEdit('${esc(cl)}')">Définir</button></div>`;
    })
    .join('')}`;
};
/* a6. Cours E-LERNIX */
SAEC.acrs = () => {
  const E = ELXE();
  return `<h1>Cours E-LERNIX</h1><p class="mu">Tous les cours de l'établissement — y compris ceux créés par l'administration elle-même (profil ADMINISTRATION) — avec leurs trois calendriers.</p>
 <button class="p" onclick="SAgo('anew')">+ Créer un cours (administration)</button><div style="height:10px"></div>
 ${
   E.courses
     .slice()
     .reverse()
     .map((c) => {
       const enr = E.enroll.filter((e) => e.c === c.id);
       return `<div class="cd"><b data-notr>${esc(c.titre)}</b> ${SAbadge(ELXetat(c))} <span class="tag">${esc(c.tchN || '')}</span> <span class="tag">${enr.length} inscrit(s)</span> <span class="tag">${+c.prix > 0 ? F(c.prix) : 'gratuit'}</span>
  <div class="mu">Visibilité : ${c.T.pubFrom ? esc(fd(c.T.pubFrom.slice(0, 10))) : '—'} → ${c.T.pubTo ? esc(fd(c.T.pubTo.slice(0, 10))) : '—'} · Inscriptions : ${c.T.regFrom ? esc(fd(c.T.regFrom.slice(0, 10))) : 'ouvertes'} → ${c.T.regTo ? esc(fd(c.T.regTo.slice(0, 10))) : 'ouvertes'} · Accès : ${c.T.accFrom ? esc(fd(c.T.accFrom.slice(0, 10))) : '—'} → ${c.T.accTo ? esc(fd(c.T.accTo.slice(0, 10))) : '—'}${c.T.durJ ? ' + ' + c.T.durJ + ' j après inscription' : ''}</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
   <button class="sm" onclick="SAflagA('${c.id}','pub',${!c.pub})">${c.pub ? 'Dépublier' : 'Publier'}</button>
   <button class="sm" onclick="SAflagA('${c.id}','susp',${!c.susp})">${c.susp ? 'Réactiver' : 'Suspendre'}</button>
   <button class="sm" onclick="SAflagA('${c.id}','arch',${!c.arch})">${c.arch ? 'Désarchiver' : 'Archiver'}</button>
   <button class="sm" onclick="SAprolongGo('${c.id}')">Prolonger l'accès</button>
   <button class="sm rd" onclick="SAdelCourse('${c.id}')">Supprimer</button></div></div>`;
     })
     .join('') || '<p class="mu">Aucun cours.</p>'
 }`;
};
function SAflagA(cid, flag, val) {
  const r = ELXsetFlag(cid, flag, val, 'DIR-' + SEC);
  if (r.err) {
    alertDlg('Action', r.err);
    return;
  }
  toast('État mis à jour');
  SAr();
}
function SAprolongGo(cid) {
  const d = $('#dlg');
  d.innerHTML = `<h3>Prolonger l'accès</h3><label>Nouvelle date de fin d'accès<input id="prd" type="datetime-local"></label><label>Motif<input id="prr" placeholder="Ex. rattrapage, reconfinement…"></label><p class="err" id="pre"></p><div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAprolongGo2('${cid}')">Prolonger</button></div>`;
  d.showModal();
}
function SAprolongGo2(cid) {
  const u = $('#prd').value;
  if (!u) {
    $('#pre').textContent = 'Choisissez une date.';
    return;
  }
  const r = ELXprolong(cid, 'ALL', u, 'DIR-' + SEC, $('#prr').value.trim());
  if (r.err) {
    $('#pre').textContent = r.err;
    return;
  }
  X();
  toast('Accès prolongé — apprenants notifiés');
  SAr();
}
/* a6bis création côté administration : même formulaire complet, profil ADMINISTRATION */
SAEC.anew = () => {
  SA.ci = null;
  return SAPR.pnew();
};
/* a7. Évaluations */
SAEC.aev = () => {
  const E = ELXE();
  return `<h1>Évaluations</h1>
 <div class="cd"><h3>Devoirs et évaluations (${E.devoirs.length})</h3>${SAtbl(
   ['Titre', 'Type', 'Par', 'Échéance', 'Dépôts', 'Corrigées'],
   E.devoirs
     .slice()
     .reverse()
     .map((d) => {
       const subs = E.subm.filter((s) => s.d === d.id);
       return `<tr><td>${esc(d.titre)}</td><td>${esc(d.type || '')}</td><td>${esc(elxWhoName(d.by))}</td><td>${esc(d.deadline ? d.deadline.replace('T', ' ') : '—')}</td><td>${subs.length}</td><td>${subs.filter((s) => s.gr).length}</td></tr>`;
     }),
 )}</div>
 <div class="cd"><h3>Quiz</h3>${SAtbl(
   ['Cours', 'Leçon', 'Seuil', 'Tentatives'],
   E.courses.flatMap((c) =>
     ELXlessons(c)
       .filter((it) => it.l.qz && it.l.qz.qs && it.l.qz.qs.length)
       .map(
         (it) =>
           `<tr><td>${esc(c.titre)}</td><td>${esc(it.l.t)}</td><td>${it.l.qz.seuil || S.pedCfg.seuil} %</td><td>${it.l.qz.tentatives || S.pedCfg.tentatives}</td></tr>`,
       ),
   ),
 )}</div>`;
};
/* a8. Séances */
SAEC.asea = () => {
  const E = ELXE();
  return `<h1>Séances de validation</h1>${SAtbl(
    ['Séance', 'Cours', 'Date', 'Type', 'Obligatoire', 'Inscrits', 'Résultats individuels'],
    E.seances
      .slice()
      .reverse()
      .map((s) => {
        const c = E.courses.find((x) => x.id === s.co),
          irs = ELXseanceIres(s.id);
        return `<tr><td>${esc(s.titre)}${s.ann ? ' (annulée)' : ''}</td><td>${esc(c ? c.titre : '—')}</td><td>${esc((s.date || '').replace('T', ' '))}</td><td>${esc(s.type || '')}</td><td>${s.obl && s.obl !== 'fac' ? 'oui' : 'non'}</td><td>${(s.insc || []).length}</td><td>${
          Object.keys(irs).length
            ? Object.keys(irs)
                .map((w) => esc(elxWhoName(w)) + ' : ' + irs[w].statut)
                .join(' · ')
            : '—'
        }</td></tr>`;
      }),
  )}`;
};
/* a9. Planning général */
SAEC.aplan = () => {
  const E = ELXE(),
    m = SA.mon ? new Date(SA.mon) : new Date(),
    evs = [];
  E.seances.forEach((s) =>
    evs.push({ d: (s.date || '').slice(0, 10), k: 'sea', t: 'Séance : ' + s.titre }),
  );
  E.devoirs.forEach((d) =>
    evs.push({ d: (d.deadline || '').slice(0, 10), k: 'dev', t: 'Échéance : ' + d.titre }),
  );
  E.courses.forEach((c) => {
    if (c.T.pubTo)
      evs.push({ d: c.T.pubTo.slice(0, 10), k: 'rel', t: "Fin d'affichage : " + c.titre });
  });
  return `<h1>Planning général</h1><div class="tabs2"><a onclick="SA.shift(-1)">◀</a><a class="on">${m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</a><a onclick="SA.shift(1)">▶</a></div>${SAmonth(m.getFullYear(), m.getMonth(), evs)}`;
};
/* a10. Dossiers scolaires (synchronisation) */
SAEC.ados = () => {
  const E = ELXE();
  return `<h1>Dossiers scolaires</h1><p class="mu">Aucun résultat n'entre dans un bulletin officiel sans examen par un responsable habilité — chaque décision est journalisée.</p>
 ${
   E.sync
     .slice()
     .reverse()
     .map(
       (
         s,
       ) => `<div class="cd"><b>${esc(elxWhoName(s.w))}</b> ${SAbadge(s.statut)} <span class="mu">soumis le ${new Date(s.at).toLocaleString('fr-FR')}</span>
 <div>${s.data.map((d) => `<span class="tag">${esc(d.mat)} : ${D(d.moy)} (coef ${d.coef})</span>`).join('')}</div>
 <div class="mu">Moyenne générale proposée : <b>${D(s.moy)}</b>/${S.pedCfg.scale}</div>
 ${
   s.statut === 'soumis'
     ? `<div style="margin-top:8px"><button class="sm p" onclick="SAsyncDec('${s.id}',1)">Accepter et intégrer au bulletin</button> <button class="sm rd" onclick="SAsyncDec('${s.id}',0)">Refuser</button></div>`
     : s.dec
       ? `<div class="mu">Décision par ${esc(s.dec.by)} le ${new Date(s.dec.at).toLocaleString('fr-FR')} — ${esc(s.dec.comm || '')}</div>`
       : ''
 }</div>`,
     )
     .join('') || '<p class="mu">Aucun dossier soumis.</p>'
 }`;
};
function SAsyncDec(sid, ok) {
  const comm = ok ? '' : prompt('Motif du refus (journalisé) :') || '';
  const r = ELXsyncDecide(sid, ok, 'DIR-' + SEC, comm);
  if (r.err) {
    alertDlg('Décision', r.err);
    return;
  }
  toast(
    ok
      ? 'Résultats intégrés au bulletin officiel (version historisée)'
      : 'Dossier refusé — décision journalisée',
  );
  SAr();
}
/* a11. Notes et bulletins */
SAEC.abull = () => {
  const E = ELXE(),
    per = $('#aper') ? $('#aper').value : S.per || 'T1';
  const cls = pcClsList();
  return `<h1>Notes et bulletins</h1><div class="tabs2">${(S.pedCfg.periods || []).map((p) => `<a class="${per === p.id ? 'on' : ''}" onclick="SA.bullPer='${p.id}';SAgo('abull')">${esc(p.nom)}</a>`).join('')}</div>
 ${cls
   .map((c) => {
     const cl = c.name,
       eff = (S.students || []).filter((s) => (s.classe || s.cl) === cl);
     const rows = eff
       .map((s) => {
         const w = 'el' + SEC + 'm' + s.mat,
           mats = ELXmoyParMat(w, per);
         const moy = mats.length
           ? mats.reduce((x, m) => x + m.moy * coefOf(cl, m.mat), 0) /
             mats.reduce((x, m) => x + coefOf(cl, m.mat), 0)
           : 0;
         return { s, mats, moy };
       })
       .filter((r) => r.mats.length)
       .sort((a, b) => b.moy - a.moy);
     return `<div class="cd"><b>${esc(cl)}</b> — ${esc((S.pedCfg.periods || []).find((p) => p.id === per) || {}).nom || per} <span class="mu">(${rows.length} élèves notés · barème /${S.pedCfg.scale} · ${esc(S.pedCfg.formule)})</span>
  ${
    rows.length
      ? SAtbl(
          [
            'Rang',
            'Élève',
            ...pcMats(cl).map((m) => esc(m)),
            `Moyenne /${S.pedCfg.scale}`,
            'Mention',
            'Saisie',
          ],
          rows.map(
            (r, i) =>
              `<tr><td>${i + 1}</td><td>${esc(r.s.name)}</td>${pcMats(cl)
                .map((m) => {
                  const mm = r.mats.find((x) => x.mat === m);
                  return `<td>${mm ? D(mm.moy) : '—'}</td>`;
                })
                .join(
                  '',
                )}<td><b>${D(r.moy)}</b></td><td>${SAmention(r.moy)}</td><td><button class="sm" onclick="SAcatRow('${esc(cl)}','${per}','${esc(r.s.mat)}',this)">Catégories & appréciations</button></td></tr>`,
          ),
        )
      : '<p class="mu">Aucune note pour cette période.</p>'
  }
  ${rows.length ? `<button class="sm p" onclick="SAbullSave('${esc(cl)}','${per}')">Valider et archiver la version du bulletin</button>` : ''}</div>`;
   })
   .join('')}
 <div class="cd"><h3>Versions archivées (immuables)</h3>${SAtbl(
   ['Date', 'Classe', 'Période', 'Moyenne classe', 'Par'],
   (E.bulls || [])
     .slice()
     .reverse()
     .map(
       (b) =>
         `<tr><td>${new Date(b.at).toLocaleString('fr-FR')}</td><td>${esc(b.cl)}</td><td>${esc(b.per)}</td><td>${D(b.moy)}</td><td>${esc(b.by)}</td></tr>`,
     ),
 )}</div>`;
};
const SAmention = (m) => {
  const s = S.pedCfg.scale;
  const p = (m / s) * 100;
  return p >= 80
    ? '<span class="badge ok">Excellent</span>'
    : p >= 70
      ? '<span class="badge ok">Très bien</span>'
      : p >= 60
        ? '<span class="badge wn">Bien</span>'
        : p >= 50
          ? '<span class="badge wn">Assez bien</span>'
          : '<span class="badge rd">Insuffisant</span>';
};
function SAbullSave(cl, per) {
  const E = ELXE(),
    eff = (S.students || []).filter((s) => (s.classe || s.cl) === cl);
  const data = eff
    .map((s) => ({ mat: s.mat, name: s.name, moy: ELXmoy('el' + SEC + 'm' + s.mat, per) }))
    .filter((x) => x.moy > 0);
  if (!data.length) {
    alertDlg('Bulletin', 'Aucune note.');
    return;
  }
  const moy = data.reduce((s, x) => s + x.moy, 0) / data.length;
  E.bulls = E.bulls || [];
  E.bulls.push({ id: 'bl' + E.seq++, cl, per, at: elts(), by: 'DIR-' + SEC, moy, data });
  ELXA(
    'DIR-' + SEC,
    'bulletin archivé',
    'Version immuable — ' + cl + ' (' + per + ') — moyenne classe ' + Math.round(moy * 10) / 10,
  );
  ELXSAVE();
  toast('Version du bulletin archivée (traçable)');
  SAr();
}
function SAcatRow(cl, per, mat, btn) {
  const E = ELXE(),
    tr = btn.closest('tr'),
    pan = document.getElementById('catpan');
  if (pan) pan.remove();
  const row = document.createElement('tr');
  row.id = 'catpan';
  row.innerHTML = `<td colspan="9" style="background:#f2f6ff">
  <b>Saisie par catégories — ${esc(((S.students || []).find((s) => s.mat === mat) || {}).name || '')}</b> <span class="mu">(moyennes recalculées au réaffichage)</span>
  ${pcMats(cl)
    .map((m) => {
      const w = 'el' + SEC + 'm' + mat;
      const mk = 'el' + SEC + 'm' + mat + '|' + per + '|' + m;
      return `<div style="margin:8px 0 4px"><b>${esc(m)}</b> <span class="mu">coef ${coefOf(cl, m)}</span></div>
   <div class="row3">${(S.pedCfg.bullCats || [])
     .map((c) => {
       const ex = E.notes.find(
         (n) => n.w === w && n.mat === m && n.cat === c.id && n.periode === per,
       );
       return `<label>${esc(c.label)}<input type="number" min="0" max="${S.pedCfg.scale}" value="${ex ? ex.val : ''}" onchange="SAcatNote('${esc(mat)}','${esc(m)}','${c.id}',this.value,'${per}','${esc(cl)}')"></label>`;
     })
     .join('')}
   <label>Appréciation<input value="${esc((S.apprs || {})[mk] || '')}" onchange="SAappr('${esc(mat)}','${esc(m)}',this.value,'${per}')"></label></div>`;
    })
    .join('')}
  <div style="text-align:right"><button class="sm" onclick="this.closest('tr').remove()">Fermer</button></div></td>`;
  tr.after(row);
}
function SAcatNote(mat, m, cat, val, per, cl) {
  const E = ELXE(),
    w = 'el' + SEC + 'm' + mat;
  const cc = (S.pedCfg.bullCats || []).find((c) => c.id === cat);
  const n = E.notes.find((n) => n.w === w && n.mat === m && n.cat === cat && n.periode === per);
  if (val === '') {
    if (n) E.notes.splice(E.notes.indexOf(n), 1);
    ELXSAVE();
    toast('Enregistré');
    return;
  }
  if (n) ELXnoteMod(n.id, +val, 'DIR-' + SEC, 'ajustement catégorie');
  else
    ELXnoteAdd(
      w,
      m,
      +val,
      coefOf(cl, m),
      cc ? (cc.kind === 'int' ? 'interrogation' : 'devoir') : 'devoir',
      per,
      'DIR-' + SEC,
      cat,
    );
  ELXSAVE();
  toast('Enregistré');
}
function SAappr(mat, m, val, per) {
  S.apprs = S.apprs || {};
  S.apprs['el' + SEC + 'm' + mat + '|' + per + '|' + m] = val;
  save();
  toast('Enregistré');
}
/* a12. Paiements et commissions */
SAEC.apay = () => {
  const E = ELXE(),
    tx = E.tx.slice().reverse();
  const conf = tx.filter((t) => t.statut === 'confirmé');
  return `<h1>Paiements et commissions</h1><p class="mu">Commission plateforme : <b>20 %</b> sur les transactions payantes · répartition 80/20 pour les cours de formateurs. Un paiement déclaré n'est pas un paiement prouvé : seul le statut « confirmé » (vérification par l'établissement, webhook à configurer côté serveur) engage le système.</p>
 ${SAtbl(
   [
     'Référence',
     'Date',
     'Apprenant',
     'Objet',
     'Brut',
     'Commission 20 %',
     'Bénéficiaire (80 % / étab.)',
     'Statut',
     'Actions',
   ],
   tx.map(
     (
       t,
     ) => `<tr><td>${esc(t.ref)}</td><td>${new Date(t.at).toLocaleString('fr-FR')}</td><td>${esc(elxWhoName(t.w))}</td><td>${esc(t.lib)}</td><td>${F(t.montant)}</td><td>${F(t.com)}</td><td>${F(t.beneM)} (${esc(t.beneT)})</td><td>${SAbadge(t.statut || 'en attente')}</td>
 <td>${t.statut !== 'confirmé' ? `<button class="sm p" onclick="SAconfTx('${t.id}')">Confirmer</button> <button class="sm rd" onclick="SArefTx('${t.id}')">Rembourser</button>` : t.verse ? 'versé ✓' : `<button class="sm" onclick="SAverseGo('${t.id}')">Verser</button>`}</td></tr>`,
   ),
 )}
 <div class="g3" style="margin-top:12px">${SAkpi(F(tx.reduce((s, t) => s + t.montant, 0)), 'Volume brut')}${SAkpi(F(conf.reduce((s, t) => s + t.com, 0)), 'Commission LERNIX (20 %)')}${SAkpi(tx.filter((t) => t.verse).length, 'Versements traçables')}</div>`;
};
function SAconfTx(id) {
  const r = ELXpayConfirm(id, 'DIR-' + SEC);
  if (r.err) {
    alertDlg('Confirmation', r.err);
    return;
  }
  toast('Paiement confirmé — inscription activée, reçu disponible');
  SAr();
}
function SArefTx(id) {
  const why = prompt('Motif du remboursement (journalisé) :') || '';
  const r = ELXrefund(id, 'DIR-' + SEC, why);
  if (r.err) {
    alertDlg('Remboursement', r.err);
    return;
  }
  toast('Remboursement enregistré');
  SAr();
}
/* a13. Statistiques */
SAEC.astats = () => {
  const E = ELXE(),
    cs = E.courses;
  return `<h1>Statistiques</h1>
 <div class="cd"><h3>Inscriptions par cours</h3>${SAchart(cs.map((c) => ({ l: c.titre.slice(0, 12), v: E.enroll.filter((e) => e.c === c.id).length, max: Math.max(1, ...cs.map((x) => E.enroll.filter((e) => e.c === x.id).length)) })))}</div>
 <div class="cd"><h3>Revenus par cours (brut)</h3>${SAchart(cs.map((c) => ({ l: c.titre.slice(0, 12), v: E.tx.filter((t) => t.co === c.id && t.statut === 'confirmé').reduce((s, t) => s + t.montant, 0), max: Math.max(1, ...cs.map((x) => E.tx.filter((t) => t.co === x.id && t.statut === 'confirmé').reduce((s, t) => s + t.montant, 0))) })))}</div>
 <div class="cd"><h3>Apprenants par classe</h3>${SAchart(pcClsList().map((c) => ({ l: c.name, v: (S.students || []).filter((s) => (s.classe || s.cl) === c.name).length, max: Math.max(1, ...pcClsList().map((x) => (S.students || []).filter((s) => (s.classe || s.cl) === x.name).length)) })))}</div>`;
};
/* a14. Notifications (diffusion) */
SAEC.anotif = () => {
  const E = ELXE();
  return `<h1>Notifications</h1>
 <div class="cd"><h3>Diffuser une annonce</h3>
 <label>Cible<select id="bnc"><option value="tous">Tous les apprenants</option>${pcClsList()
   .map((c) => `<option value="cl:${esc(c.name)}">Classe ${esc(c.name)}</option>`)
   .join(
     '',
   )}${E.courses.map((c) => `<option value="co:${c.id}">Inscrits — ${esc(c.titre)}</option>`).join('')}</select></label>
 <label>Message<textarea id="bnx" placeholder="Ex. Le cours X ouvre ses inscriptions vendredi…"></textarea></label>
 <p class="err" id="bne"></p><button class="p" onclick="SAbroadcast()">Diffuser</button></div>
 <div class="cd"><h3>Dernières notifications (${E.notifs.length})</h3>${E.notifs
   .slice(-15)
   .reverse()
   .map(
     (n) =>
       `<div class="mu">${new Date(n.at).toLocaleString('fr-FR')} → ${esc(elxWhoName(n.to))} : ${esc((n.txt || '').slice(0, 80))}</div>`,
   )
   .join('')}</div>`;
};
function SAbroadcast() {
  const c = $('#bnc').value,
    txt = $('#bnx').value.trim();
  if (!txt) {
    $('#bne').textContent = 'Écrivez le message.';
    return;
  }
  const E = ELXE();
  let to = [];
  if (c === 'tous')
    to = [
      ...new Set(E.enroll.map((e) => e.w).concat(E.apprenants.map((a) => 'el' + SEC + 'a' + a.id))),
    ];
  else if (c.startsWith('cl:'))
    to = (S.students || [])
      .filter((s) => (s.classe || s.cl) === c.slice(3))
      .map((s) => 'el' + SEC + 'm' + s.mat);
  else if (c.startsWith('co:')) to = E.enroll.filter((e) => e.c === c.slice(3)).map((e) => e.w);
  if (!to.length) {
    $('#bne').textContent = 'Aucun destinataire pour cette cible.';
    return;
  }
  to.forEach((w) => ELXN(w, 'annonce', txt));
  ELXA('DIR-' + SEC, 'diffusion', txt + ' (' + to.length + ' destinataires)');
  toast('Diffusé à ' + to.length + ' apprenant(s)');
  SAr();
}
/* a15. Journal */
SAEC.aaud = () => {
  const E = ELXE(),
    rows = [
      ...E.audit.map((a) => ({ t: a.at, who: elxWhoName(a.w), act: a.act, det: a.det })),
      ...LGS().map((l) => ({ t: l.ts, who: l.cat, act: l.act, det: l.txt })),
    ]
      .sort((a, b) => b.t - a.t)
      .slice(0, 120);
  return `<h1>Journal des activités</h1>${SAtbl(
    ['Horodatage', 'Acteur', 'Action', 'Détail'],
    rows.map(
      (r) =>
        `<tr><td>${new Date(r.t).toLocaleString('fr-FR')}</td><td>${esc(r.who)}</td><td>${esc(r.act)}</td><td class="mu">${esc((r.det || '').slice(0, 110))}</td></tr>`,
    ),
  )}`;
};
/* a16. Paramètres */
SAEC.aparam = () => {
  const pc = S.pedCfg;
  return `<h1>Paramètres E-LERNIX</h1><p class="mu">Normes scolaires configurables par l'établissement (périodes, coefficients, barème, seuils) — aucune valeur n'est figée en dur : elles s'adaptent à votre pays et à votre système.</p>
 <div class="cd"><h3>Périodes scolaires (${esc(S.year || '')})</h3>${(pc.periods || []).map((p, i) => `<div class="row"><label>Nom<input value="${esc(p.nom)}" onchange="SAper(${i},'nom',this.value)"></label><label>Id<input value="${esc(p.id)}" readonly></label></div>`).join('')}
 <button class="sm" onclick="SAperAdd()">+ Ajouter une période</button></div>
 <div class="cd"><h3>Modalité de paiement des cours payants</h3>
 <label>Le paiement est exigé…<select id="ppm"><option value="miparcours" ${S.pedCfg.payMode !== 'avant' ? 'selected' : ''}>À la moitié du cours atteinte (règle E-LERNIX)</option><option value="avant" ${S.pedCfg.payMode === 'avant' ? 'selected' : ''}>Avant l'inscription au cours</option></select></label>
 <button class="sm" style="margin-top:6px" onclick="S.pedCfg.payMode=$('#ppm').value;save();lg('administration','paramètres','Modalité de paiement : '+S.pedCfg.payMode,S.school);toast('Modalité enregistrée');SAr()">Enregistrer</button></div>
 <div class="cd"><h3>Catégories du bulletin (interrogations, devoirs…)</h3><p class="mu">Personnalisez les colonnes du bulletin : libellés, nombre de catégories et poids. « Moyenne interro » et « Moyenne devoir » sont calculées automatiquement, puis la moyenne de la matière.</p>
 ${(pc.bullCats || []).map((c, i) => `<div class="row"><label>Libellé<input value="${esc(c.label)}" onchange="S.pedCfg.bullCats[${i}].label=this.value;save();toast('Paramètres enregistrés')"></label><label>Type<select onchange="S.pedCfg.bullCats[${i}].kind=this.value;save()"><option value="int" ${c.kind === 'int' ? 'selected' : ''}>Interrogation</option><option value="dev" ${c.kind === 'dev' ? 'selected' : ''}>Devoir</option></select></label><button class="sm" onclick="S.pedCfg.bullCats.splice(${i},1);save();SAr()">Retirer</button></div>`).join('')}
 <div class="row"><input id="bcl" placeholder="Nouvelle catégorie (ex. 3ème interro)"><select id="bck"><option value="int">Interrogation</option><option value="dev">Devoir</option></select><button class="sm" onclick="S.pedCfg.bullCats.push({id:'c'+Date.now().toString(36),label:$('#bcl').value||'Catégorie',kind:$('#bck').value});save();SAr()">Ajouter</button></div>
 <div class="row3"><label>Poids interrogations (%)<input type="number" value="${pc.bullW.int}" min="0" max="100" onchange="S.pedCfg.bullW.int=+this.value||50;S.pedCfg.bullW.dev=100-S.pedCfg.bullW.int;save();toast('Paramètres enregistrés')"></label><label>Poids devoirs (%)<input type="number" value="${pc.bullW.dev}" min="0" max="100" onchange="S.pedCfg.bullW.dev=+this.value||50;S.pedCfg.bullW.int=100-S.pedCfg.bullW.dev;save();toast('Paramètres enregistrés')"></label><span></span></div></div>
 <div class="cd"><h3>Barème, formule et seuils par défaut</h3>
 <div class="row3"><label>Barème / <input id="psc" type="number" value="${pc.scale}" min="5" max="100"></label>
 <label>Seuil quiz (%)<input id="pse" type="number" value="${pc.seuil}" min="1" max="100"></label>
 <label>Tentatives quiz<input id="pte" type="number" value="${pc.tentatives}" min="1" max="10"></label></div>
 <label>Formule de calcul des moyennes<input id="pfo" value="${esc(pc.formule)}"></label>
 <button class="p" style="margin-top:8px" onclick="SAparamSave()">Enregistrer les paramètres</button></div>
 <div class="cd"><h3>Coefficients par classe et matière</h3>${pcClsList()
   .map((c) => {
     const cl = c.name;
     return `<div class="cd tight"><b>${esc(cl)}</b>${pcMats(cl)
       .map(
         (m) =>
           `<label style="display:inline-flex;gap:6px;margin:4px 8px">${esc(m)} <input style="width:70px" type="number" step="0.5" min="0.5" value="${coefOf(cl, m)}" onchange="SAcoef('${esc(cl)}','${esc(m)}',this.value)"></label>`,
       )
       .join('')}</div>`;
   })
   .join('')}</div>
 <div class="cd"><h3>Sauvegarde des données</h3><p class="mu">Export complet du dossier E-LERNIX de l'établissement (JSON) — recommandé régulièrement ; en production, la même donnée vivra dans la base serveur.</p>
 <button class="sm p" onclick="SAexport()">Exporter mes données (JSON)</button>
 <label>Restaurer depuis un export<input type="file" accept=".json" onchange="SAimport(this)"></label></div>
 <div class="cd"><h3>Finance</h3><p class="mu">Commission plateforme : <b>20 %</b> (règle commerciale du projet) · Prestataire de paiement : FEDAPAY — l'intégration réelle (API + webhook vérifié côté serveur) requiert une configuration externe ; en attendant, chaque paiement reste « en attente » jusqu'à confirmation manuelle traçable par l'établissement.</p></div>`;
};
function SAper(i, k, v) {
  S.pedCfg.periods[i][k] = v;
  save();
}
function SAperAdd() {
  S.pedCfg.periods.push({
    id: 'P' + (S.pedCfg.periods.length + 1),
    nom: 'Nouvelle période',
    from: '',
    to: '',
  });
  save();
  SAr();
}
function SAcoef(cl, mt, v) {
  S.pedCfg.coefs[cl] = S.pedCfg.coefs[cl] || {};
  S.pedCfg.coefs[cl][mt] = +v || 1;
  save();
}
function SAparamSave() {
  S.pedCfg.scale = +$('#psc').value || 20;
  S.pedCfg.seuil = +$('#pse').value || 60;
  S.pedCfg.tentatives = +$('#pte').value || 3;
  S.pedCfg.formule = $('#pfo').value;
  save();
  lg(
    'administration',
    'paramètres',
    'Paramètres pédagogiques mis à jour (barème ' +
      S.pedCfg.scale +
      ', seuil ' +
      S.pedCfg.seuil +
      ' %)',
    S.school,
  );
  toast('Paramètres enregistrés');
  SAr();
}
function SAexport() {
  const b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = 'elernix-' + SEC + '-' + today() + '.json';
  a.click();
}
function SAimport(inp) {
  const f = inp.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const j = JSON.parse(String(rd.result));
      if (!j.students) throw 0;
      j.elx = j.elx || {};
      localStorage.setItem(dkey(SEC), JSON.stringify(j));
      SALoad(SEC);
      toast('Données restaurées');
      SAr();
    } catch (e) {
      alertDlg('Import impossible', 'Fichier invalide.');
    }
  };
  rd.readAsText(f);
}
/* ===================== CONNEXION + DÉMARRAGE ===================== */
function SAlanding() {
  let cls = 0,
    crs = 0,
    ens = 0;
  try {
    if (S && SEC) {
      const E2 = ELXE();
      cls = (S.classes || []).length;
      crs = (E2.courses || []).filter((c) => c.pub).length;
      ens = (S.staff || []).length;
    }
  } catch (e) {}
  (document.getElementById('elxsa-app') || document.getElementById('app')).innerHTML =
    `<div class="eland">
 <div class="eland-hero">
  <span class="eland-chip">Portail d'apprentissage en ligne</span>
  <h1><span class="gr">E-LERNIX</span> — la classe à distance de votre établissement</h1>
  <p>Suivez vos leçons dans l'ordre, réussissez les quiz, rendez vos devoirs, validez en séance — vos résultats rejoignent votre dossier scolaire officiel.</p>
  <div class="eland-btns"><button class="p" onclick="SAlogin()">Se connecter</button><button class="p o" onclick="document.getElementById('elx-how').scrollIntoView({behavior:'smooth'})">Comment ça marche</button></div>
  ${cls || crs || ens ? `<div class="eland-stats"><span><b>${cls}</b> classe(s)</span><span><b>${crs}</b> cours en ligne</span><span><b>${ens}</b> enseignant(s)</span></div>` : ''}
 </div>
 <div id="elx-how" class="eland-how">
  <h2>Comment ça marche — 4 étapes</h2>
  <div class="ehow">
   <div class="ehow-s"><i style="background:#1d4ed8">1</i><b>Cours du catalogue</b><span>Choisissez un cours ouvert par votre établissement et inscrivez-vous.</span></div>
   <div class="ehow-s"><i style="background:#d32f2f">2</i><b>Leçons contrôlées par quiz</b><span>Suivez les leçons dans l'ordre : chaque quiz obligatoire valide votre progression.</span></div>
   <div class="ehow-s"><i style="background:#ea580c">3</i><b>Devoirs corrigés</b><span>Rendez vos devoirs à temps et recevez la correction avec un commentaire.</span></div>
   <div class="ehow-s"><i style="background:#15803d">4</i><b>Bulletin mis à jour</b><span>Les séances de validation et vos résultats alimentent votre bulletin officiel.</span></div>
  </div>
 </div>
 <div class="eland-cta">
  <b>Déjà inscrit ? Connectez-vous.</b>
  <p class="mu">Les parents suivent les résultats et les paiements avec leur code parents. Votre identifiant E-LERNIX est créé automatiquement à votre première connexion.</p>
  <button class="p" onclick="SAlogin()">Se connecter</button>
 </div>
 <div style="text-align:center;padding:14px 0 4px"><span class="mu">intégré à LERNIX · Tchos Academy</span> ${ELXlangSel()}</div>
 </div>`;
  SAnavPub();
}
function SAnavPub() {
  const n = document.getElementById('elxsa-topnav') || document.getElementById('topnav');
  if (!n) return;
  n.innerHTML = `<div class="trow"><span class="brand"><img src="${SALGO}" alt="">E-LERNIX</span><span class="tsp"></span><span class="tright">${ELXlangSel()}<button class="sm" onclick="SAgoLernix()" title="Revenir à l'application LERNIX">← LERNIX</button></span></div>`;
  const s = document.getElementById('elxsa-side');
  if (s) {
    s.classList.remove('has');
    s.innerHTML = '';
  }
}
function SAlogin() {
  SA.tab = 'login';
  (document.getElementById('elxsa-app') || document.getElementById('app')).innerHTML =
    `<div class="center">
 <h2><span class="gr">E-LERNIX</span> — plateforme d'apprentissage à distance</h2>
 <p class="mu" style="text-align:center">Leçons progressives contrôlées, devoirs, évaluations, séances de validation, notes, paiements et dossier scolaire — relié à votre établissement LERNIX.</p>
 <div style="display:flex;justify-content:space-between;align-items:center;margin:-4px 0 6px"><span class="mu">Langue / Language / Idioma</span>${ELXlangSel()}</div>
 <div class="tabs2"><a class="on" id="lt-el" onclick="SAlt('el')">Élève scolarisé</a><a id="lt-ap" onclick="SAlt('ap')">Apprenant à distance</a><a id="lt-pr" onclick="SAlt('pr')">Formateur</a><a id="lt-ec" onclick="SAlt('ec')">Administration</a><a id="lt-par" onclick="SAlt('par')">Suivi parents</a></div>
 <div class="cd" id="lbox">${SAloginForm()}</div>
 <p class="mu" style="text-align:center">Votre établissement n'est pas listé ? Il se présente d'abord sur LERNIX — <a onclick="SAgoLernix()">ouvrir LERNIX</a>.</p></div>`;
  SAlt(SA.lk || 'el');
}
function SAlt(k) {
  SA.lk = k;
  ['el', 'ap', 'pr', 'ec', 'par'].forEach((x) => {
    const b = $('#lt-' + x);
    if (b) b.className = x === k ? 'on' : '';
  });
  $('#lbox').innerHTML = SAloginForm(k);
}
function SAloginForm(k) {
  k = k || SA.lk || 'el';
  const opts = accs
    .filter((a) => !a.dis)
    .map((a) => `<option value="${esc(a.id)}">${esc(a.school)}</option>`)
    .join('');
  if (k === 'el')
    return `<h3>Élève scolarisé</h3><p class="mu">Étape 1 sur 2 — vos informations de connexion : le matricule remis par l'établissement. À la première connexion, votre identifiant E-LERNIX est créé automatiquement.</p>
  <label>Établissement<select id="lec">${opts}</select></label><label>Matricule<input id="lmat" placeholder="Ex. GE26-001"></label><p class="err" id="ler"></p>
  <button class="p" style="width:100%" onclick="SAlEl()">Continuer</button>
  <p class="mu" style="margin-top:8px"><a onclick="SAlanding()">← Présentation</a></p>`;
  if (k === 'ap')
    return `<h3>Apprenant à distance</h3>
  <label>Établissement<select id="lec2">${opts}</select></label><label>E-mail<input id="lem" type="email"></label><label>Mot de passe${PW('lpw', '6 caractères minimum', "if(event.key==='Enter')SAlAp()")}</label><p class="err" id="ler2"></p>
  <button class="p" style="width:100%" onclick="SAlAp()">Se connecter</button>
  <p class="mu" style="text-align:center">Pas encore de compte ? L'administration de votre établissement peut en créer un, ou <a onclick="SAappSelf()">créer le vôtre</a> si votre école autorise l'inscription libre.</p>`;
  if (k === 'pr')
    return `<h3>Formateur — 2 étapes</h3><p class="mu">Étape 1 : identifiant (e-mail, pseudo ou matricule) + mot de passe. Étape 2 : votre numéro de professeur vérifie votre identité.</p>
  <label>Établissement<select id="lec3">${opts}</select></label>
  <label>Identifiant<input id="lqu" placeholder="Ex. PRO26-0001, monpseudo ou nom@ecole.bj"></label>
  <label>Mot de passe${PW('lpp', null, "if(event.key==='Enter')SAlPr()")}</label><p class="err" id="ler3"></p>
  <div id="lstep2"></div>
  <button class="p" style="width:100%" onclick="SAlPr()">Étape 1 — vérifier</button>`;
  if (k === 'par')
    return `<h3>Suivi et résultats — espace parents</h3><p class="mu">Saisissez le code parents remis à l'inscription de votre enfant (format PAR-XXXX) : vous suivez ses cours, ses résultats, ses séances ratées, ses devoirs et ses paiements.</p>
  <label>Établissement<select id="lec5">${opts}</select></label>
  <label>Code parents<input id="lpar" placeholder="Ex. PAR-0012" style="text-transform:uppercase" onkeydown="if(event.key==='Enter')SAlPar()"></label>
  <p class="err" id="ler7"></p>
  <button class="p" style="width:100%" onclick="SAlPar()">Suivre mon enfant</button>`;
  return `<h3>Administration de l'établissement</h3>
  <label>Établissement<select id="lec4">${opts}</select></label><label>E-mail administrateur<input id="lce" type="email"></label><label>Mot de passe${PW('lcp', null, "if(event.key==='Enter')SAlEc()")}</label><p class="err" id="ler4"></p>
  <button class="p" style="width:100%" onclick="SAlEc()">Ouvrir la supervision E-LERNIX</button>`;
}
function SAlEl() {
  const ec = $('#lec').value,
    mat = $('#lmat').value.trim();
  SALoad(ec)
    ? 0
    : (() => {
        $('#ler').textContent = 'Établissement indisponible.';
        return;
      })();
  const st = (S.students || []).find((x) => x.mat.toLowerCase() === mat.toLowerCase());
  if (!st) {
    $('#ler').textContent = 'Matricule inconnu dans cet établissement.';
    return;
  }
  const E = ELXE();
  if (!E.ids) E.ids = {};
  let idn = E.ids[st.mat],
    fresh = false;
  if (!idn) {
    const base = (String(st.id || '').match(/\d+/g) || ['1']).join('').slice(-4).padStart(4, '0');
    let d = +base;
    while (E.ids['ELX-' + String(d).padStart(4, '0')] !== undefined) d++;
    idn = 'ELX-' + String(d).padStart(4, '0');
    E.ids[st.mat] = idn;
    fresh = true;
    ELXN(
      'el' + ec + 'm' + st.mat,
      'cours',
      'Votre identifiant E-LERNIX : ' +
        idn +
        ' — il vous sera demandé après vos informations de connexion. Conservez-le.',
    );
    ELXA(st.name, 'identifiant créé', 'identifiant E-LERNIX ' + idn + ' attribué à ' + st.name);
    ELXSAVE();
  }
  SA.lec = ec;
  SA.lmat = st.mat;
  SA.lname = st.name;
  SA.lidn = idn;
  SA.lfresh = fresh;
  $('#lbox').innerHTML = `<h3>Étape 2 — votre identifiant E-LERNIX</h3>
  ${
    fresh
      ? `<p class="eokmsg">Identifiant créé automatiquement : <b>${idn}</b> — notez-le : il vous sera demandé à chaque connexion. Il se trouve aussi dans vos notifications.</p>`
      : `<p class="mu">Saisissez l'identifiant remis à votre première connexion (affiché aussi dans vos notifications).</p>`
  }
  <label>Identifiant<input id="lidn" placeholder="Ex. ELX-0012" style="text-transform:uppercase"></label><p class="err" id="ler2"></p>
  <button class="p" style="width:100%" onclick="SAlEl2()">Accéder à mon espace</button>`;
}
function SAlEl2() {
  const v = ($('#lidn').value || '').trim().toUpperCase();
  if (v !== SA.lidn) {
    $('#ler2').textContent =
      'Identifiant incorrect — vérifiez le format ELX-XXXX (il est dans vos notifications).';
    return;
  }
  ELSSet({ ec: SA.lec, mat: SA.lmat });
  SA.lidn = null;
  toast('Bienvenue ' + SA.lname + ' !');
}
let SAAP = null;
function SAlAp() {
  const ec = $('#lec2').value,
    em = $('#lem').value.trim().toLowerCase(),
    pw = $('#lpw').value;
  if (!SALoad(ec)) {
    $('#ler2').textContent = 'Établissement indisponible.';
    return;
  }
  const E = ELXE(),
    ap = E.apprenants.find((x) => x.email === em);
  if (!ap || ap.pw !== hsh('elx|' + pw)) {
    $('#ler2').textContent = 'E-mail ou mot de passe incorrect.';
    return;
  }
  if (ap.blk) {
    $('#ler2').textContent = 'Compte bloqué : ' + (ap.blkR || 'contactez votre établissement');
    return;
  }
  if (ap.idn) {
    SAAP = { ec, app: ap.id };
    $('#ler2').textContent = '';
    document.getElementById('elxsa-topnav') || document.getElementById('topnav');
    $('#lbox').innerHTML = `<h3>Étape 2 — votre identifiant E-LERNIX</h3>
  <p class="mu">Vos identifiants sont confirmés, ${esc(ap.nom)}. Saisissez votre identifiant élève pour accéder à votre espace de cours.</p>
  <label>Identifiant élève<input id="lidn" placeholder="Ex. ${esc(ap.idn)}" style="text-transform:uppercase" onkeydown="if(event.key==='Enter')SAlAp2()"></label>
  <p class="err" id="ler6"></p>
  <button class="p" style="width:100%" onclick="SAlAp2()">Accéder à mon espace</button>`;
    return;
  }
  ELSSet({ ec, app: ap.id });
  toast('Bienvenue ' + ap.nom + ' !');
}
function SAlAp2() {
  if (!SAAP) {
    SAlAp();
    return;
  }
  const q = $('#lidn') ? $('#lidn').value.trim().toUpperCase() : '';
  if (!q) {
    $('#ler6').textContent = 'Saisissez votre identifiant élève.';
    return;
  }
  if (!SALoad(SAAP.ec)) {
    $('#ler6').textContent = 'Établissement indisponible.';
    return;
  }
  const E = ELXE(),
    ap = E.apprenants.find((x) => x.id === SAAP.app);
  if (!ap || (ap.idn || '').toUpperCase() !== q) {
    $('#ler6').textContent =
      "Identifiant incorrect — il vous a été remis à l'inscription (format ELX-XXXX).";
    return;
  }
  ELSSet({ ec: SAAP.ec, app: ap.id });
  toast('Bienvenue ' + ap.nom + ' !');
}
function SAappSelf() {
  const d = $('#dlg');
  d.innerHTML = `<h3>Créer mon compte apprenant</h3><label>Établissement<select id="sc5">${accs
    .filter((a) => !a.dis)
    .map((a) => `<option value="${esc(a.id)}">${esc(a.school)}</option>`)
    .join('')}</select></label>
 <label>Nom complet<input id="scn"></label><label>E-mail<input id="sce" type="email"></label>
 <label>Mot de passe (6 caractères min.)${PW('scp')}</label><p class="err" id="sce2"></p>
 <div style="text-align:right"><button onclick="X()">Annuler</button> <button class="p" onclick="SAappSelfGo()">Créer mon compte</button></div>`;
  d.showModal();
}
function SAappSelfGo() {
  const ec = $('#sc5').value;
  if (!SALoad(ec)) {
    $('#sce2').textContent = 'Établissement indisponible.';
    return;
  }
  const r = ELXappCreate(
    $('#scn').value.trim(),
    $('#sce').value.trim().toLowerCase(),
    '',
    $('#scp').value,
    'self',
  );
  if (r.err) {
    $('#sce2').textContent = r.err;
    return;
  }
  const E = ELXE(),
    ap = E.apprenants.find((x) => x.email === $('#sce').value.trim().toLowerCase());
  ELSSet({ ec, app: ap.id });
  X();
  toast('Compte créé — bienvenue !');
}
let SA2 = null;
function SAlPr() {
  const ec = $('#lec3').value,
    q = $('#lqu').value.trim(),
    p = $('#lpp').value;
  if (!q || !p) {
    $('#ler3').textContent = 'Renseignez votre identifiant et votre mot de passe.';
    return;
  }
  if (!SALoad(ec)) {
    $('#ler3').textContent = 'Établissement indisponible.';
    return;
  }
  const t = (S.staff || []).find(
    (x) =>
      x.login &&
      x.login.ph &&
      !x.login.off &&
      ((x.login.em || '').toLowerCase() === q.toLowerCase() ||
        (x.pid || '').toUpperCase() === q.toUpperCase() ||
        (x.login.ui || '').toLowerCase() === q.toLowerCase()),
  );
  if (!t || t.login.ph !== hsh(p)) {
    $('#ler3').textContent = 'Identifiants incorrects.';
    return;
  }
  if (t.login.ver === false) {
    $('#ler3').textContent =
      "Votre e-mail n'est pas encore vérifié : finalisez la vérification depuis le portail LERNIX (connexion professeur), puis revenez ici.";
    return;
  }
  SA2 = { ec, tid: t.id };
  $('#ler3').textContent = '';
  $('#lstep2').innerHTML =
    `<h3 style="margin-top:12px">Étape 2 — vérification d'identité</h3><p class="mu">Vos identifiants sont confirmés, ${esc(t.prenom || '')} ${esc(t.nom || '')}. Dernière étape de sécurité : votre numéro de professeur.</p>
 <label>Numéro de professeur<input id="lpn" placeholder="Ex. ${esc(t.pid || 'PRO26-0001')}" style="text-transform:uppercase" onkeydown="if(event.key==='Enter')SAlPr2()"></label><p class="err" id="ler5"></p>
 <button class="p" style="width:100%" onclick="SAlPr2()">Vérifier et entrer</button>`;
}
function SAlPr2() {
  if (!SA2) {
    SAlPr();
    return;
  }
  const q = $('#lpn') ? $('#lpn').value.trim().toUpperCase() : '';
  if (!q) {
    $('#ler5').textContent = 'Saisissez votre numéro de professeur.';
    return;
  }
  const t = (S.staff || []).find((x) => x.id === SA2.tid);
  if (!t || (t.pid || '').toUpperCase() !== q) {
    $('#ler5').textContent =
      "Numéro de professeur incorrect — vérifiez le numéro remis à l'enrôlement.";
    return;
  }
  PSESSet({ ec: SA2.ec, pid: t.id });
  SEC = '';
  S = null;
  SA2 = null;
  toast('Connexion vérifiée ✓');
}
function SAlPar() {
  const ec = $('#lec5').value,
    code = $('#lpar').value.trim();
  if (!SALoad(ec)) {
    $('#ler7').textContent = 'Établissement indisponible.';
    return;
  }
  const v = ELXparentView(code);
  if (v.err) {
    $('#ler7').textContent = v.err;
    return;
  }
  SA.parent = { ec, data: v };
  SAr();
}
function SAlEc() {
  const ec = $('#lec4').value,
    em = $('#lce').value.trim().toLowerCase(),
    p = $('#lcp').value;
  const a = accs.find((x) => x.id === ec);
  if (!a || a.email.toLowerCase() !== em) {
    $('#ler4').textContent = 'E-mail administrateur inconnu pour cet établissement.';
    return;
  }
  if (a.ph && a.ph !== hsh(p) && (!a.pw || a.pw !== p)) {
    $('#ler4').textContent = 'Mot de passe incorrect.';
    return;
  }
  SESSet(ec);
  toast('Supervision ouverte');
}
/* démarrage : reprise de session (handoff de LERNIX ou sessions existantes) — jamais de secret dans l'URL */
function SAboot() {
  try {
    const h = JSON.parse(localStorage.getItem('scolapro-elx-handoff') || 'null');
    if (h && h.ec && Date.now() - h.ts < 60000) {
      if (h.kind === 'el')
        localStorage.setItem(
          'scolapro-elx-ls',
          JSON.stringify({
            ec: h.ec,
            mat: h.ref && !h.ref.startsWith('a') ? h.ref : undefined,
            app: h.ref && h.ref.startsWith('a') ? h.ref.slice(1) : undefined,
          }),
        );
      else if (h.kind === 'pr')
        localStorage.setItem('scolyra-pses', JSON.stringify({ ec: h.ec, pid: h.ref }));
      else localStorage.setItem(SESK, h.ec);
      localStorage.removeItem('scolapro-elx-handoff');
    }
  } catch (e) {}
  const r = SAroute();
  if (r && SALoad(r === 'ec' ? SESGet() : r === 'pr' ? PSES().ec : ELS().ec)) {
    SAr();
    return;
  }
  SAr();
}
if (typeof SA_STANDALONE !== 'undefined') SAboot();

/* ---- dérogation de contribution (formateur / administration) ---- */
function SAwaiv(cid, w) {
  const E = ELXE(),
    e = ELXenrOf(
      E.courses.find((x) => x.id === cid),
      w,
    );
  if (!e) return;
  e.midwaiv = 1;
  ELXA(
    myTid() || 'DIR-' + SEC,
    'dérogation',
    'Contribution mi-parcours — accès maintenu pour ' +
      elxWhoName(w) +
      ' (' +
      E.courses.find((x) => x.id === cid).titre +
      ')',
  );
  ELXN(
    w,
    'paiement',
    "Dérogation accordée : votre accès continue sans paiement immédiat (décision de l'encadrement).",
  );
  ELXSAVE();
  toast('Dérogation accordée');
  SAr();
}
/* ---- correction manuelle d'une rédaction (formateur) ---- */
function SAqzGradeGo(cid, mi, li, w) {
  const key = cid + ':' + mi + ':' + li + '_' + saKey(w);
  const n = $('#qgn_' + key) ? $('#qgn_' + key).value : '',
    cm = $('#qgc_' + key) ? $('#qgc_' + key).value : '';
  const c = ELXE().courses.find((x) => x.id === cid);
  const r = ELXqzGrade(c, mi, li, w, n, cm, myTid() || 'DIR-' + SEC);
  if (r.err) {
    alertDlg('Correction', r.err);
    return;
  }
  toast("Correction enregistrée — l'élève reçoit sa note et votre commentaire");
  SAr();
}
