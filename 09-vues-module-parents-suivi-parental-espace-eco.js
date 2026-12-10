/* ÉTAPE 9 — Vues du noyau LERNIX : Module Parents & suivi parental (espace école). */
/* ================= Module Parents & suivi parental (espace école) ================= */
const PARRELS = ['Père', 'Mère', 'Tuteur légal', 'Tutrice légale', 'Autre'];
function parKidRow(c) {
  c = c || {};
  return `<div class="row" style="gap:6px;margin-bottom:6px"><select class="pksid" style="flex:2">${S.students
    .filter((s) => !s.off)
    .map(
      (s) =>
        `<option value="${s.id}" ${s.id === c.sid ? 'selected' : ''}>${esc(s.prenom + ' ' + s.nom)} — ${esc(s.classe || '')}</option>`,
    )
    .join(
      '',
    )}</select><select class="pkrel" style="flex:1">${PARRELS.map((r) => `<option ${r === (c.rel || '') ? 'selected' : ''}>${r}</option>`).join('')}</select><button class="pbt" onclick="this.parentNode.remove()" title="Retirer cette association">✕</button></div>`;
}
function parKidAdd() {
  const el = $('#pfk');
  if (el) el.insertAdjacentHTML('beforeend', parKidRow());
}
function parF(id) {
  const x = (S.parents || []).find((p) => p.id === id) || {};
  $('#dlg').innerHTML = `<h3>${id ? 'Modifier le' : 'Nouveau'} parent</h3>
<label>Nom<input id="pfn" value="${esc(x.nom || '')}"></label><label>Prénom<input id="pfp" value="${esc(x.prenom || '')}"></label>
<label>Adresse e-mail (identifiant du compte parent)<input id="pfe" type="email" value="${esc(x.email || '')}"></label>
${id ? '' : `<label>Mot de passe provisoire (min. 6, à communiquer au parent)${PW('pfw', null)}</label>`}
<label>Téléphone WhatsApp<input id="pft" value="${esc(x.tel || '')}" placeholder="+229 01 97 …"></label>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pfcwa" ${(x.consent || {}).wa !== false ? 'checked' : ''}><span>Consentement WhatsApp reçu</span></label>
<h4>Enfants associés</h4><div id="pfk">${(x.children || []).map((c) => parKidRow(c)).join('')}</div><button class="pbt" onclick="parKidAdd()">+ Associer un enfant</button>
<p id="pfe2" class="d"></p><button class="p" style="width:100%;margin-top:8px" onclick="parSave('${id || ''}')">Enregistrer</button>`;
  $('#dlg').showModal();
}
function parSave(id) {
  const n = $('#pfn').value.trim(),
    pr = $('#pfp').value.trim(),
    e = $('#pfe').value.trim().toLowerCase(),
    tl = $('#pft').value.trim(),
    err = $('#pfe2');
  if (!n || !pr || !/.+@.+\..+/.test(e)) {
    err.textContent = 'Renseignez le nom, le prénom et un e-mail valide.';
    return;
  }
  const L = (S.parents = S.parents || []);
  if (L.some((p) => String(p.email || '').toLowerCase() === e && p.id !== id)) {
    err.textContent = 'Un compte parent utilise déjà cet e-mail dans cet établissement.';
    return;
  }
  const kids = [...document.querySelectorAll('#pfk .row')]
    .map((r) => ({ sid: r.querySelector('.pksid').value, rel: r.querySelector('.pkrel').value }))
    .filter((k) => k.sid);
  const uniq = {};
  kids.forEach((k) => {
    uniq[k.sid] = k;
  });
  const ch = Object.values(uniq);
  const nm = (sid) => {
    const s2 = byId(sid);
    return s2 ? s2.prenom + ' ' + s2.nom : sid;
  };
  if (id) {
    const x = L.find((p) => p.id === id);
    if (!x) return;
    const prev = (x.children || []).map((c) => c.sid);
    const add = ch.filter((k) => prev.indexOf(k.sid) < 0),
      rem = prev.filter((sid) => !ch.some((k) => k.sid === sid));
    x.nom = n;
    x.prenom = pr;
    x.email = e;
    x.tel = tl;
    x.consent = { wa: !!$('#pfcwa').checked };
    x.children = ch;
    x.hist = (x.hist || []).concat([
      {
        dt: today(),
        act: 'modification de la fiche',
        det:
          (add.length
            ? 'Associations ajoutées : ' + add.map((k) => nm(k.sid)).join(', ') + '. '
            : '') +
          (rem.length ? 'Associations retirées : ' + rem.map(nm).join(', ') + '. ' : '') +
          'Fiche enregistrée.',
      },
    ]);
    lg(
      'parent',
      'fiche',
      'Fiche parent mise à jour — ' +
        pr +
        ' ' +
        n +
        ' (' +
        e +
        ') · ' +
        ch.length +
        ' enfant(s) associé(s)',
      S.school,
      id,
    );
  } else {
    const pw = $('#pfw') ? $('#pfw').value : '';
    if (pw.length < 6) {
      err.textContent =
        'Le mot de passe provisoire doit contenir au moins 6 caractères (à communiquer au parent).';
      return;
    }
    const p = {
      id: 'p' + Date.now().toString(36),
      nom: n,
      prenom: pr,
      email: e,
      tel: tl,
      pw: hsh(pw),
      children: ch,
      consent: { wa: !!$('#pfcwa').checked },
      pref: { push: 0, wa: 1, email: 1, types: {} },
      created: today(),
      hist: [
        {
          dt: today(),
          act: 'création du compte',
          det:
            "Compte créé par l'établissement — " +
            ch.length +
            ' enfant(s) : ' +
            ch.map((k) => nm(k.sid)).join(', '),
        },
      ],
    };
    L.push(p);
    lg(
      'parent',
      'création',
      'Compte parent créé — ' + pr + ' ' + n + ' (' + e + ') · mot de passe provisoire communiqué',
      S.school,
      p.id,
    );
  }
  save();
  X();
  go();
}
function parDel(id) {
  const p = (S.parents || []).find((x) => x.id === id);
  if (!p) return;
  dlgConfirm(
    'Supprimer ce compte parent ?',
    'Le compte ' +
      (p.prenom + ' ' + p.nom) +
      ' (' +
      p.email +
      ") perdra l'accès à l'espace parent. Vous pourrez le recréer ensuite.",
    () => {
      S.parents = (S.parents || []).filter((x) => x.id !== id);
      lg('parent', 'suppression', 'Compte parent supprimé — ' + p.email, S.school, id);
      save();
      go();
    },
  );
}
function parCodeF() {
  $('#dlg').innerHTML =
    `<h3>Générer un code d\'association</h3><p class="mu">Remettez ce code au représentant légal : il crée son compte parent depuis la page « Connexion » de LERNIX (bouton Espace parent) avec ce code et l\'e-mail de son choix.</p>
<label>Élève<select id="pcsid">${S.students
      .filter((s) => !s.off)
      .map(
        (s) =>
          `<option value="${s.id}">${esc(s.prenom + ' ' + s.nom)} — ${esc(s.classe || '')}</option>`,
      )
      .join('')}</select></label>
<label>Utilisations maximum<select id="pcmax"><option value="1" selected>1 seul représentant</option><option value="2">2 représentants</option><option value="3">3 représentants</option></select></label>
<label>Expire le<input id="pcexp" type="date" value="${addD(today(), 21)}"></label>
<p id="pcerr" class="d"></p><button class="p" style="width:100%" onclick="parCodeV()">Générer le code</button>`;
  $('#dlg').showModal();
}
function parCodeV() {
  const sid = $('#pcsid').value,
    max = +$('#pcmax').value,
    exp = $('#pcexp').value,
    err = $('#pcerr');
  if (!sid) {
    err.textContent = 'Choisissez un élève.';
    return;
  }
  let code;
  do {
    code = 'LN-' + String(Math.floor(100000 + Math.random() * 900000));
  } while ((S.parCodes || []).some((c) => c.code === code));
  S.parCodes = (S.parCodes || []).concat([
    { code: code, sid: sid, max: max, exp: exp, usedBy: [], created: today() },
  ]);
  const s = byId(sid);
  save();
  lg(
    'parent',
    'code',
    "Code d'association généré — " + code + ' pour ' + (s ? s.prenom + ' ' + s.nom : ''),
    S.school,
    code,
  );
  $('#dlg').innerHTML =
    `<h3>Code d\'association généré</h3><div class="w" style="padding:14px;text-align:center"><b style="font-size:24px;letter-spacing:2px">${code}</b><p class="mu">À remettre au représentant de ${esc(s ? s.prenom + ' ' + s.nom : '')} — valable jusqu\'au ${fd(exp)} · ${max} utilisation(s)</p></div><button class="pbt" style="width:100%" onclick="copierCode('${code}',this)">Copier le code</button>`;
}
function notifCfgF() {
  const c = S.notifCfg || {};
  const ITS = [
    ['annonce', 'Annonces et événements'],
    ['absence', 'Absences'],
    ['retard', 'Retards'],
    ['note', 'Nouvelles notes'],
    ['devoir', 'Devoirs (après validation du cahier de texte)'],
    ['edt', "Changements d'emploi du temps"],
    ['paiement', 'Paiements et reçus'],
    ['bulletin', 'Bulletins disponibles'],
  ];
  $('#dlg').innerHTML =
    `<h3>Événements qui déclenchent une notification</h3><p class="mu">Choisissez les événements réels de la plateforme qui informent automatiquement les parents concernés. Chaque parent reste maître de ses canaux ; les alertes essentielles restent toujours visibles dans son centre de notifications.</p>
${ITS.map(([k, l]) => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="nc_${k}" ${c[k] !== 0 ? 'checked' : ''}><span>${l}</span></label>`).join('')}
<button class="p" style="width:100%;margin-top:10px" onclick="notifCfgSave()">Enregistrer</button>`;
  $('#dlg').showModal();
}
function notifCfgSave() {
  const ITS = ['annonce', 'absence', 'retard', 'note', 'devoir', 'edt', 'paiement', 'bulletin'];
  S.notifCfg = {};
  ITS.forEach((k) => {
    S.notifCfg[k] = $('#nc_' + k).checked ? 1 : 0;
  });
  save();
  lg(
    'système',
    'notifications',
    'Configuration des déclencheurs de notifications mise à jour',
    S.school,
  );
  X();
  go();
}
function waQueueF() {
  const L = PNT().filter((x) => x.ec === ses && x.walink && (x.ch || {}).wa === 'lien prêt');
  $('#dlg').innerHTML =
    `<h3>File d\'envoi WhatsApp</h3><p class="mu">Messages prêts pour les parents ayant consenti à WhatsApp. Chaque bouton ouvre WhatsApp avec le message prérempli au numéro du parent. L\'envoi entièrement automatique (API WhatsApp Business) demandera une configuration serveur — ce canal reste ici réellement utilisable.</p>
${
  L.length
    ? L.slice(0, 30)
        .map(
          (x) =>
            `<div class="w" style="margin-bottom:6px;padding:8px 10px;border-radius:8px;border:1px solid var(--bd)"><b>${esc(x.titre)}</b> · ${esc(x.enf || '')} <span class="mu">(${fd(x.dt)})</span><br><span class="mu">${esc(x.corps).slice(0, 130)}</span><br><button class="pbt" style="margin-top:6px" onclick="waSend('${x.id}')">Envoyer sur WhatsApp</button></div>`,
        )
        .join('')
    : '<p class="mu">Aucun message en attente. Les messages se préparent automatiquement quand un parent a consenti à WhatsApp et qu\'un événement notifiable survient.</p>'
}`;
  $('#dlg').showModal();
}
function waSend(id) {
  const L = PNT(),
    x = L.find((y) => y.id === id);
  if (!x || !x.walink) return;
  window.open(x.walink, '_blank');
  x.ch.wa = 'envoyé manuellement';
  PNTSave(L);
  lg(
    'système',
    'whatsapp',
    'Message WhatsApp envoyé manuellement — ' + x.mail + ' (' + x.titre + ')',
    S.school,
    id,
  );
  go();
}
V.parents = () => {
  const ps = S.parents || [],
    cs = S.parCodes || [];
  const tot = {
    p: ps.length,
    li: ps.reduce((s, x) => s + (x.children || []).length, 0),
    co: cs.filter((c) => (!c.exp || c.exp >= today()) && (c.usedBy || []).length < (c.max || 1))
      .length,
  };
  return `<div class="cd"><h2>Parents & suivi parental</h2><p class="mu">Associez les représentants légaux aux élèves : chaque parent crée son compte avec un code d\'association et suit la scolarité de ses enfants depuis son espace personnel. Les notifications automatiques partent selon la configuration ci-dessous, les préférences de chaque parent et la disponibilité des canaux (e-mail Brevo, WhatsApp, notifications du téléphone).</p>
<div class="kp"><div><b>${tot.p}</b><span>Comptes parents</span></div><div><b>${tot.li}</b><span>Associations enfant ↔ parent</span></div><div><b>${tot.co}</b><span>Codes actifs</span></div></div>
<div class="row" style="margin-top:10px"><button class="p" onclick="parF()">Ajouter un parent</button><button class="pbt" onclick="parCodeF()">Générer un code d\'association</button><button class="pbt" onclick="notifCfgF()">Événements notifiés</button><button class="pbt" onclick="waQueueF()">File d\'envoi WhatsApp</button></div>
${
  ps.length
    ? `<h3 style="margin-top:14px">Comptes parents</h3><div class="w"><table><tr><th>Parent<th>Contact<th>Enfants associés<th>Canaux<th class="r">Action</tr>${[
        ...ps,
      ]
        .reverse()
        .map(
          (p) =>
            `<tr><td><b>${esc((p.prenom || '') + ' ' + (p.nom || ''))}</b><td>${esc(p.email || '')}<br><span class="mu">${esc(p.tel || '—')}</span><td>${
              (p.children || [])
                .map((c) => {
                  const s = byId(c.sid);
                  return s
                    ? esc(
                        (s.prenom || '') +
                          ' ' +
                          (s.nom || '') +
                          ' (' +
                          (s.classe || '') +
                          (c.rel ? ' · ' + (c.rel || '') : '') +
                          ')',
                      )
                    : '<span class="mu">élève retiré</span>';
                })
                .join('<br>') || '<span class="mu">aucun</span>'
            }<td>${[p.pref && p.pref.email !== 0 ? 'e-mail' : null, (p.consent || {}).wa && p.pref && p.pref.wa !== 0 ? 'WhatsApp' : null, (p.pref || {}).push === 1 ? 'Push' : null].filter(Boolean).join(', ') || '<span class="mu">centre uniquement</span>'}<td class="r"><button class="pbt" onclick="parF('${p.id}')">Modifier</button> <button class="pbt" onclick="parDel('${p.id}')">Supprimer</button></tr>`,
        )
        .join('')}</table></div>`
    : '<p class="mu" style="margin-top:10px">Aucun parent enregistré : créez un compte parent directement (bouton « Ajouter un parent ») ou générez un code d\'association à remettre au représentant légal.</p>'
}
${
  cs.length
    ? `<h3 style="margin-top:14px">Codes d\'association</h3><div class="w"><table><tr><th>Code<th>Élève<th>Utilisations<th>Expiration<th class="r">Action</tr>${[
        ...cs,
      ]
        .reverse()
        .slice(0, 30)
        .map((c) => {
          const s = byId(c.sid),
            u = (c.usedBy || []).length,
            act = (!c.exp || c.exp >= today()) && u < (c.max || 1);
          return `<tr><td><b>${esc(c.code)}</b><td>${s ? esc((s.prenom || '') + ' ' + (s.nom || '') + ' (' + (s.classe || '') + ')') : '—'}<td>${u}/${c.max || 1}${(c.usedBy || []).length ? ' <span class="mu">(' + c.usedBy.map((x) => esc(x.mail)).join(', ') + ')</span>' : ''}<td>${c.exp ? fd(c.exp) : '—'}<td class="r">${act ? `<button class="pbt" onclick="copierCode('${esc(c.code)}',this)">Copier</button>` : '<span class="mu">inactif</span>'}</tr>`;
        })
        .join('')}</table></div>`
    : ''
}</div>`;
};
/* ================= Réclamations (console) + Journal d'activité futuriste ================= */
function admTck(id) {
  const t = TCK().find((x) => x.id === id);
  if (!t) return;
  $('#dlg').innerHTML =
    `<h3>Réclamation — ${esc(t.school)}</h3><div class="mu">${fd(t.dt)} · ${esc(t.cat)} · statut : ${t.st}</div><p><b>${esc(t.suj)}</b></p><p>${esc(t.msg)}</p>${t.rep && t.rep.length ? `<h4>Réponses envoyées</h4>${t.rep.map((r) => `<div class="b b1" style="display:block;margin:6px 0;white-space:normal"><b>${fd(r.dt)}</b><br>${esc(r.txt)}</div>`).join('')}` : ''}<label>Votre réponse / solution<textarea id="tkr" rows="3" placeholder="Ex. un nouveau code d’activation vous a été transmis dans le chat ; vérifiez et confirmez…"></textarea></label><div class="act"><button onclick="X()">Fermer</button><button onclick="admTckRep('${id}',false)">Répondre (maintenir ouverte)</button><button class="p" onclick="admTckRep('${id}',true)">Répondre et résoudre</button></div>`;
  $('#dlg').showModal();
}
function admTckRep(id, close) {
  const L = TCK(),
    t = L.find((x) => x.id === id),
    tx = $('#tkr').value.trim();
  if (!t) return;
  if (!tx) {
    alertDlg('Réponse vide', 'Écrivez la solution proposée à l’école.');
    return;
  }
  t.rep = t.rep || [];
  t.rep.push({ dt: today(), txt: tx });
  t.st = close ? 'Traité' : 'Ouvert';
  TCKSave(L);
  lg('réclamation', close ? 'résolue' : 'réponse', '« ' + t.suj + ' » — ' + t.school);
  X();
  go();
}
let LGF = { ec: '', cat: '', d1: '', d2: '', q: '', n: 300 };
const LGCOL = (cat) =>
  ({
    élève: '#22d3ee',
    professeur: '#2dd4bf',
    classe: '#a78bfa',
    paiement: '#fbbf24',
    transfert: '#f472b6',
    réclamation: '#fb923c',
    inscription: '#60a5fa',
    annexe: '#c084fc',
    école: '#4ade80',
    abonnement: '#e879f9',
    système: '#94a3b8',
  })[cat] || '#94a3b8';
function lgBlock() {
  const f = LGF,
    AL = LGS(),
    d7 = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const FL = AL.filter(
    (x) =>
      (!f.ec || (f.ec === 'plat' ? !x.acc : x.acc === f.ec)) &&
      (!f.cat || x.cat === f.cat) &&
      (!f.d1 || x.dt >= f.d1) &&
      (!f.d2 || x.dt <= f.d2) &&
      (!f.q || (x.txt + ' ' + x.act + ' ' + x.sc).toLowerCase().includes(f.q.toLowerCase())),
  );
  const days = [];
  FL.slice(-f.n).forEach((x) => {
    const d = days[days.length - 1];
    if (d && d[0] === x.dt) d[1].push(x);
    else days.push([x.dt, [x]]);
  });
  const cats = [...new Set(AL.map((x) => x.cat))];
  return `<div style="background:#0d1b3e;border:1px solid #1c2c50;border-radius:16px;padding:16px 14px;margin:14px 0;color:#dbe7ff;box-shadow:0 0 40px rgba(34,211,238,.06) inset">
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h2 style="margin:0;color:#eaf6ff;letter-spacing:.5px">Journal d’activité — registre complet de la plateforme</h2><span class="b" style="background:#10233f;border:1px solid #24406e;color:#6ee7ff">tout est enregistré</span></div>
<p class="mu" style="color:#7d93b8;margin:6px 0 10px">Chaque création, modification, suppression, validation, connexion, transfert et réclamation de toutes les écoles est horodaté ici, de la plus récente à la plus ancienne (${AL.length} derniers événements conservés automatiquement). Rien ne peut être effacé depuis l’interface : c’est votre preuve en cas de réclamation.</p>
<div class="kp" style="background:#0f1830;border-color:#1c2c50"><div><b style="color:#22d3ee">${AL.length}</b><span style="color:#7d93b8">Événements enregistrés</span></div><div><b style="color:#4ade80">${AL.filter((x) => x.dt === today()).length}</b><span style="color:#7d93b8">Aujourd’hui</span></div><div><b style="color:#a78bfa">${AL.filter((x) => x.dt >= d7).length}</b><span style="color:#7d93b8">7 derniers jours</span></div><div><b style="color:#f472b6">${AL.filter((x) => x.cat === 'transfert').length}</b><span style="color:#7d93b8">Transferts</span></div><div><b style="color:#fb923c">${TCK().filter((x) => x.st === 'Ouvert').length}</b><span style="color:#7d93b8">Réclamations ouvertes</span></div></div>
<div class="row"><input style="background:#0f1830;border-color:#24365e;color:#dbe7ff" placeholder="Rechercher dans le journal…" value="${esc(f.q)}" oninput="LGF.q=this.value;go()"><select style="background:#0f1830;border-color:#24365e;color:#dbe7ff" onchange="LGF.ec=this.value;go()"><option value="">Toutes les sources</option><option value="plat" ${f.ec === 'plat' ? 'selected' : ''}>Console plateforme</option>${accs.map((a) => `<option value="${a.id}" ${f.ec === a.id ? 'selected' : ''}>${esc(a.school)}</option>`).join('')}</select><select style="background:#0f1830;border-color:#24365e;color:#dbe7ff" onchange="LGF.cat=this.value;go()"><option value="">Toutes les catégories</option>${cats.map((c) => `<option ${f.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><label style="color:#7d93b8">Du<input type="date" style="background:#0f1830;border-color:#24365e;color:#dbe7ff" value="${f.d1}" onchange="LGF.d1=this.value;go()"></label><label style="color:#7d93b8">Au<input type="date" style="background:#0f1830;border-color:#24365e;color:#dbe7ff" value="${f.d2}" onchange="LGF.d2=this.value;go()"></label>${f.cat || f.ec || f.d1 || f.d2 || f.q ? `<button onclick="LGF={ec:'',cat:'',d1:'',d2:'',q:'',n:300};go()">Réinitialiser</button>` : ''}</div>
${
  days.length
    ? days
        .map(
          ([d, evs]) =>
            `<div style="margin-top:14px"><div style="font-weight:800;color:#8be9fd;text-transform:uppercase;letter-spacing:1px;font-size:12.5px;border-bottom:1px solid #1c2c50;padding-bottom:6px">${fd(d)} <span style="color:#51688f">· ${evs.length} événement(s)</span></div>${evs
              .slice()
              .reverse()
              .map(
                (e) =>
                  `<div style="display:flex;gap:10px;padding:7px 0 7px 12px;border-left:2px solid ${LGCOL(e.cat)};margin-left:6px;align-items:baseline"><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#6ee7ff;font-size:12.5px;flex:0 0 auto">${hh(e.ts)}</span><span style="color:${LGCOL(e.cat)};font-weight:700;font-size:12px;flex:0 0 105px;text-shadow:0 0 9px ${LGCOL(e.cat)}66">${esc(e.cat)}</span><div style="flex:1;min-width:0"><b style="color:#eaf6ff">${esc(e.act)}</b> <span style="color:#9db2d9;font-size:13px">${esc(e.txt)}</span>${e.sc && e.sc !== 'Plateforme' ? ` <span style="color:#51688f;font-size:12.5px">· ${esc(e.sc)}</span>` : ''}</div></div>`,
              )
              .join('')}</div>`,
        )
        .join('')
    : `<p class="mu" style="color:#7d93b8">Aucun événement pour ces filtres.</p>`
}
${FL.length > f.n ? `<p style="text-align:center;margin:10px 0 0"><button onclick="LGF.n+=300;go()" style="background:#0f1830;border-color:#24365e;color:#6ee7ff">Afficher plus (${FL.length - f.n} restant(s))</button></p>` : ''}</div>`;
}
function chRender(t) {
  const ms = chat.filter((m) => m.th === t);
  return (
    ms
      .map(
        (m) =>
          `<div class="chd">${fd(m.dt)} · ${hh(m.ts)}</div><div class="chb ${m.from === 'adm' ? 'me' : 'adm'}">${m.img ? `<img src="${m.img}" alt="">` : ''}${esc(m.txt || '')}</div>`,
      )
      .join('') || '<p class="mu">Conversation vide — écrivez le premier message.</p>'
  );
}
function hh(ts) {
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
function chatList() {
  const ths = [...new Set(chat.map((m) => m.th))];
  if (!ths.length) return '<p class="mu" style="margin-top:10px">Aucun message pour l’instant.</p>';
  return `<div class="w" style="margin-top:10px"><table><tr><th>Établissement<th>Dernier message<th></tr>${ths
    .map((t) => {
      const a = accs.find((x) => x.id === t) || {},
        ms = chat.filter((m) => m.th === t),
        last = ms[ms.length - 1],
        un = ms.filter((m) => m.from === 'ecole' && !m.r).length;
      return `<tr><td><b>${esc(a.school || 'École retirée')}</b>${un ? ' <span class="b b1">' + un + '</span>' : ''}<td style="white-space:normal;max-width:360px"><span class="mu">${last.from === 'adm' ? 'Vous : ' : ''}${esc(last.txt || '(image)').slice(0, 90)}</span><td class="r"><button onclick="admChat('${t}')">Ouvrir</button></tr>`;
    })
    .join('')}</table></div>`;
}
let __ecimg = '';
function admChat(t) {
  chat.filter((m) => m.th === t && m.from === 'ecole').forEach((m) => (m.r = 1));
  pChat();
  $('#dlg').innerHTML =
    `<h3>${esc((accs.find((x) => x.id === t) || {}).school || 'École')}</h3><div id="chv" style="max-height:330px;overflow-y:auto;padding:4px 2px">${chRender(t)}</div><div class="row" style="margin-top:8px"><input id="chx" placeholder="Votre réponse…" onkeydown="if(event.key==='Enter')admSend('${t}')"><button class="p" onclick="admSend('${t}')">Envoyer</button></div><label class="cfil">Image<input type="file" accept="image/*" style="padding:5px" onchange="admImg(this,'${t}')"></label><div class="act"><button onclick="X();go()">Fermer</button></div>`;
  $('#dlg').showModal();
  const v = $('#chv');
  if (v) v.scrollTop = v.scrollHeight;
}
function admSend(t) {
  const tx = $('#chx').value.trim();
  if (!tx && !__ecimg) return;
  chat.push({
    id: 'm' + Date.now(),
    th: t,
    from: 'adm',
    dt: today(),
    ts: Date.now(),
    txt: tx,
    img: __ecimg,
  });
  __ecimg = '';
  pChat();
  $('#chx').value = '';
  const v = $('#chv');
  if (v) {
    v.innerHTML = chRender(t);
    v.scrollTop = v.scrollHeight;
  }
}
function admImg(inp, t) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  imgDown(f, (d) => {
    __ecimg = d;
    admSend(t);
  });
}
const chUnread = () => chat.filter((m) => m.from === 'adm' && m.th === ses && !m.r).length,
  nUnread = () => {
    const rd = +(localStorage.getItem('scolyra-nread-' + ses) || 0);
    return notifs.filter((n) => (n.cib === 'all' || n.cib === ses) && n.ts > rd).length;
  };
function notifOpen() {
  const L = notifs.filter((n) => n.cib === 'all' || n.cib === ses).sort((a, b) => b.ts - a.ts);
  localStorage.setItem('scolyra-nread-' + ses, Date.now());
  $('#dlg').innerHTML =
    `<h3>Notifications de la plateforme</h3>${L.length ? L.map((n) => `<div class="b b2" style="display:block;margin:8px 0;white-space:normal"><b>${esc(n.titre)}</b><br><span class="mu">${fd(n.dt)}</span><br>${esc(n.msg)}</div>`).join('') : '<p class="mu">Aucune notification pour l’instant.</p>'}<div class="act"><button class="p" onclick="X()">Fermer</button></div>`;
  $('#dlg').showModal();
  go();
}
const myTck = () => TCK().filter((x) => x.acc === curAcc().id);
function tckBloc() {
  const L = myTck();
  return `<div class="cd"><h2>Réclamations et demandes d’assistance</h2><p class="mu">Au-delà du chat : ouvrez une réclamation formelle (paiement, activation Premium, transfert d’élève, données, technique). Chaque réclamation est enregistrée au journal de la plateforme et reçoit une réponse écrite de l’administration — consultable ici en permanence.</p><div class="row"><button class="p" onclick="tckF()">Ouvrir une réclamation</button></div>${
    L.length
      ? `<div class="w" style="margin-top:10px"><table><tr><th>Date<th>Sujet<th>Statut<th>Réponses de l’administration<th></tr>${L.slice()
          .reverse()
          .map(
            (t) =>
              `<tr><td>${fd(t.dt)}<td style="white-space:normal;min-width:170px"><b>${esc(t.suj)}</b><br><small class="mu">${esc(t.cat)} · ${esc(t.msg).slice(0, 110)}${t.msg.length > 110 ? '…' : ''}</small><td><span class="b ${t.st === 'Ouvert' ? 'b2' : 'b1'}">${t.st}</span><td style="white-space:normal;min-width:170px">${t.rep && t.rep.length ? t.rep.map((r) => `<div style="margin:2px 0"><b>${fd(r.dt)} :</b> ${esc(r.txt)}</div>`).join('') : '<span class="mu">en attente…</span>'}<td class="r">${t.st === 'Traité' ? `<button onclick="tckRe('${t.id}')">Rouvrir</button>` : ''}</tr>`,
          )
          .join('')}</table></div>`
      : '<p class="mu" style="margin-top:8px">Aucune réclamation pour le moment.</p>'
  }</div>`;
}
function tckF() {
  $('#dlg').innerHTML =
    `<h3>Nouvelle réclamation</h3><p class="mu">Décrivez le problème : l’administration générale de la plateforme vous répond par écrit et le suivi reste visible dans votre espace.</p><div class="row"><label>Catégorie<select id="tkc">${['Paiement', 'Activation Premium', 'Transfert d’élève', 'Données / perte', 'Technique', 'Autre'].map((k) => `<option>${k}</option>`).join('')}</select></label><label>Sujet<input id="tks" placeholder="Ex. code Premium non reçu"></label></div><label>Message<textarea id="tkm" rows="3" placeholder="Décrivez précisément la situation, avec les références utiles (code de dossier, numéro de transaction…)"></textarea></label><p id="tke" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="tckSend()">Envoyer la réclamation</button></div>`;
  $('#dlg').showModal();
}
function tckSend() {
  const s = $('#tks').value.trim(),
    m = $('#tkm').value.trim();
  if (!s || !m) {
    $('#tke').textContent = 'Renseignez le sujet et le message.';
    return;
  }
  const a = curAcc();
  TCKSave([
    ...TCK(),
    {
      id: 'k' + Date.now(),
      acc: a.id,
      school: a.school,
      dt: today(),
      ts: Date.now(),
      cat: $('#tkc').value,
      suj: s,
      msg: m,
      st: 'Ouvert',
      rep: [],
    },
  ]);
  lg('réclamation', 'ouverture', '« ' + s + ' » — ' + $('#tkc').value);
  X();
  go();
}
function tckRe(id) {
  const L = TCK(),
    t = L.find((x) => x.id === id);
  if (!t) return;
  t.st = 'Ouvert';
  TCKSave(L);
  lg('réclamation', 'réouverture', '« ' + t.suj + ' »');
  go();
}
V.chat = () => {
  const id = curAcc().id;
  if (!localStorage.getItem(CHTK + '-i-' + id)) {
    chat.push({
      id: 'm' + Date.now(),
      th: id,
      from: 'adm',
      dt: today(),
      ts: Date.now(),
      txt: 'Bienvenue sur le chat officiel de LERNIX. Écrivez ici à l’administration générale de la plateforme : questions, demandes d’activation Premium avec votre capture d’écran de paiement, ou tout autre sujet. Nous vous répondons rapidement.',
    });
    pChat();
    localStorage.setItem(CHTK + '-i-' + id, '1');
  }
  chat.filter((m) => m.th === id && m.from === 'adm').forEach((m) => (m.r = 1));
  pChat();
  return (
    tckBloc() +
    `<div class="cd"><div style="display:flex;gap:12px;align-items:center;border-bottom:1px solid var(--bd);padding-bottom:10px;margin-bottom:10px"><div style="width:42px;height:42px;border-radius:12px;background:var(--gP1);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 auto">S</div><div><b>LERNIX</b><span class="mu" style="display:block;font-size:12.5px">Administration générale de la plateforme · répond généralement sous 24 heures</span></div></div><div id="chv" style="max-height:430px;overflow-y:auto;padding:4px 2px">${chRender(id)}</div><div class="row" style="margin-top:10px"><input id="chx" placeholder="Écrire à l’administration…" onkeydown="if(event.key==='Enter')ecoSend()"><button class="p" onclick="ecoSend()">Envoyer</button></div><label class="cfil">Capture / image<input type="file" accept="image/*" style="padding:5px" onchange="ecoImg(this)"></label><p class="mu" style="margin:0">La conversation est conservée : rien ne peut être supprimé. Pour l’activation Premium, envoyez ici la capture d’écran du message de confirmation de votre paiement.</p></div>`
  );
};
function ecoSend() {
  const t = $('#chx').value.trim(),
    id = curAcc().id;
  if (!t && !__ecimg) return;
  chat.push({
    id: 'm' + Date.now(),
    th: id,
    from: 'ecole',
    dt: today(),
    ts: Date.now(),
    txt: t,
    img: __ecimg,
  });
  __ecimg = '';
  pChat();
  $('#chx').value = '';
  const v = $('#chv');
  if (v) {
    v.innerHTML = chRender(id);
    v.scrollTop = v.scrollHeight;
  }
}
function ecoImg(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  imgDown(f, (d) => {
    __ecimg = d;
    ecoSend();
  });
}
/* ================= Coquilles, routage ================= */
const NAV = [
    ['tab', 'Tableau de bord'],
    ['inscriptions', 'Inscriptions'],
    ['eleves', 'Élèves'],
    ['parents', 'Parents'],
    ['transferts', 'Transferts<span id="ntf"></span>'],
    ['classes', 'Classes'],
    ['matieres', 'Matières'],
    ['config', 'Configuration'],
    ['edt', 'Emplois du temps'],
    ['cahier', 'Cahier de texte'],
    ['prog', 'Programmes'],
    ['examens', 'Examens'],
    ['elxa', 'E-LERNIX'],
    ['paiements', 'Contributions'],
    ['finance', 'Finance'],
    ['market', 'Resources'],
    ['reseau', 'Réseau d’écoles'],
    ['notes', 'Notes'],
    ['vie', 'Vie scolaire'],
    ['alertes', 'Alertes<span id="nb"></span>'],
    ['personnel', 'Personnel'],
    ['annonces', 'Annonces'],
    ['chat', 'Assistance'],
    ['site', 'Site public'],
    ['abonnement', 'Abonnement & commission'],
    ['parametres', 'Paramètres'],
  ],
  APPV = [
    'tab',
    'inscriptions',
    'eleves',
    'parents',
    'transferts',
    'classes',
    'matieres',
    'config',
    'edt',
    'cahier',
    'prog',
    'examens',
    'paiements',
    'finance',
    'market',
    'reseau',
    'notes',
    'vie',
    'alertes',
    'personnel',
    'annonces',
    'chat',
    'site',
    'abonnement',
    'parametres',
    'elxa',
  ],
  LOCK = {};
function shellLanding() {
  const a = curAcc();
  return `<div class="top"><a class="brand" href="#accueil"><img src="${LOGO}" alt="LERNIX" style="width:34px;height:34px;object-fit:contain;display:block"></a><nav class="mn">${vcBtn()}${langSel()}<a onclick="sc2('ecoles')">Écoles</a><a onclick="sc2('cycles')">Cycles</a><a onclick="sc2('fonctions')">Fonctions</a><a onclick="sc2('resultats')">Résultats</a><a onclick="sc2('tarifs')">Tarifs</a><a onclick="sc2('faq')">FAQ</a>${a ? '<a class="wt" href="#tab">Mon espace</a>' : PSES() ? '<a class="wt" href="#proftab">Mon espace prof</a>' : '<a class="wt" href="#eleve">Élèves & parents</a><a class="wt" href="#pcreer">Espace professeur</a><a class="wt" href="#connexion">Connexion</a><a class="wt yt" href="#creer">Espace école</a>'}</nav></div><div class="tflag"></div>`;
}
function sc2(id) {
  if (location.hash.slice(1) !== 'accueil') location.hash = 'accueil';
  setTimeout(() => sc(id), location.hash === '#accueil' ? 0 : 160);
}

/* ================= Barre latérale verticale (ouvrable/fermable) ================= */
let SBC = false;
try {
  SBC = localStorage.getItem('scolapro-sb') === '1';
} catch (e) {}
const SBICO = {
  parents: 'users',
  par: 'home',
  parnotif: 'bell',
  parprefs: 'gear',
  tab: 'chart',
  inscriptions: 'doc',
  eleves: 'users',
  transferts: 'swap',
  classes: 'blocks',
  matieres: 'book',
  config: 'sliders',
  edt: 'cal',
  cahier: 'pen',
  prog: 'list',
  examens: 'cap',
  paiements: 'wallet',
  finance: 'bank',
  market: 'bag',
  reseau: 'globe',
  notes: 'doc',
  vie: 'heart',
  alertes: 'bell',
  personnel: 'id',
  annonces: 'mega',
  chat: 'msg',
  site: 'globe',
  abonnement: 'card',
  parametres: 'gear',
  proftab: 'chart',
  profnotes: 'doc',
  profabs: 'heart',
  profels: 'users',
  profedt: 'cal',
  profct: 'pen',
  proffin: 'wallet',
  profmoi: 'id',
};
function sbItems(h) {
  const prof = PROFV.includes(h),
    L = prof ? PROFNAV : PARNV.includes(h) ? PARNNAV : NAV;
  const it = L.map(([k, l]) => {
    const lbl = String(l).replace(/<[^>]+>/g, '');
    return `<a href="#${k}" ${h === k ? 'class="on"' : ''} title="${lbl}">${ic(SBICO[k] || 'doc')}<span>${l}</span></a>`;
  }).join('');
  if (prof)
    return (
      it +
      `<a onclick="elxOpenNL()" style="cursor:pointer" title="Ouvrir E-LERNIX (intégré)">${ic('cap')}<span>E-LERNIX</span></a>`
    );
  return PARNV.includes(h)
    ? it
    : it +
        `<a onclick="elxOpenNL()" style="cursor:pointer" title="Ouvrir E-LERNIX (intégré)">${ic('cap')}<span>E-LERNIX</span></a>` +
        `<a onclick="notifOpen()" style="cursor:pointer" title="Notifications">${ic('bell')}<span>Notifications${nUnread() ? '<span class="nb2">' + nUnread() + '</span>' : ''}</span></a>`;
}
function sbWrap(h, html) {
  return `<div class="sbwrap${SBC ? ' closed' : ''}"><nav id="an" class="sb">${sbItems(h)}<div class="sbt"><button type="button" class="sbtg" onclick="sbToggle()" title="Fermer ou ouvrir le menu">${ic('chev')}<span>${SBC ? 'Ouvrir le menu' : 'Fermer le menu'}</span></button></div></nav><div class="sbback" onclick="sbToggle()"></div><div class="sbmain">${html}</div></div>`;
}
function sbToggle() {
  const w = document.querySelector('.sbwrap');
  if (!w) return;
  if (window.matchMedia('(max-width:900px)').matches) {
    w.classList.toggle('open');
    return;
  }
  SBC = !SBC;
  try {
    localStorage.setItem('scolapro-sb', SBC ? '1' : '0');
  } catch (e) {}
  w.classList.toggle('closed', SBC);
  const sbt = w.querySelector('.sbtg span');
  if (sbt) sbt.textContent = SBC ? 'Ouvrir le menu' : 'Fermer le menu';
}
