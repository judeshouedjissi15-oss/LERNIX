/* ÉTAPE 11 — E-LERNIX : espace apprenant + espace formateur (catalogue, leçons, devoirs, notes). */

/* ===================== E-LERNIX autonome — navigation, kit UI, espace Apprenant ===================== */
const SA = { tab: 'acc', ci: null, mon: null, parent: null };
const ELXICO = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  school: '<path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4h6v4"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  pen: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  map: '<path d="M14.1 6 8 3l-5 3v14l5-3 6 3 5-3V3z"/><path d="M8 3v14"/><path d="M14 6v14"/>',
  hand: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  wallet:
    '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2H5"/><circle cx="16" cy="13" r="1"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v-4"/><path d="M12 15V7"/><path d="M17 15v-7"/>',
  folder:
    '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6"/><path d="M9 17h4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  scroll:
    '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3a2 2 0 0 0 2 2h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.9 4.9l2.1 2.1"/><path d="M17 17l2.1 2.1"/><path d="M4.9 19.1 7 17"/><path d="M17 7l2.1-2.1"/>',
  menu: '<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
  dash: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="12" width="8" height="9" rx="1"/><rect x="3" y="15" width="8" height="6" rx="1"/>',
};
const ELXI = (n) => {
  const s = ELXICO[n] || ELXICO.book;
  return (
    '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    s +
    '</svg>'
  );
};
const RUBICO = {
  acc: 'home',
  profil: 'user',
  classe: 'school',
  cat: 'compass',
  crs: 'book',
  dev: 'pen',
  evals: 'check',
  plan: 'cal',
  sea: 'hand',
  dossier: 'folder',
  notes: 'chart',
  pay: 'wallet',
  notif: 'bell',
  docs: 'scroll',
  pacc: 'home',
  pprofil: 'user',
  pcls: 'school',
  papp: 'users',
  pcrs: 'book',
  pnew: 'plus',
  pprog: 'map',
  pdev: 'pen',
  pevals: 'check',
  psea: 'hand',
  pplan: 'cal',
  pcorr: 'pen',
  pmsg: 'mail',
  prev: 'wallet',
  pstats: 'chart',
  adash: 'dash',
  aapp: 'users',
  aens: 'user',
  acls: 'school',
  aprog: 'map',
  acrs: 'book',
  anew: 'plus',
  aev: 'check',
  asea: 'hand',
  aplan: 'cal',
  ados: 'folder',
  abull: 'note',
  apay: 'wallet',
  astats: 'chart',
  anotif: 'bell',
  aaud: 'scroll',
  aparam: 'gear',
};
function elxToRub() {
  const h = document.getElementById('elx-rub');
  if (!h) return;
  h.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const g = (h.parentElement && h.parentElement.querySelector('.rub')) || h;
  g.classList.remove('eflash');
  void g.offsetWidth;
  g.classList.add('eflash');
  setTimeout(() => g.classList.remove('eflash'), 1800);
}
const SArub = (r) => {
  const menus = NAVS[r] || [];
  return menus.length
    ? `<h3 class="mu" style="text-transform:uppercase;letter-spacing:1px;margin-top:4px" id="elx-rub">Rubriques — accédez à chaque module</h3><div class="rub">${menus.map((m) => `<a onclick="SAgo('${m[0]}')"><i>${ELXI(RUBICO[m[0]] || 'book')}</i><span>${m[1]}</span></a>`).join('')}</div>`
    : '';
};
const NAVS = {
  el: [
    ['acc', 'Accueil'],
    ['profil', 'Mon profil'],
    ['classe', 'Ma classe et mon programme'],
    ['cat', 'Catalogue des cours'],
    ['crs', 'Mes cours'],
    ['dev', 'Devoirs'],
    ['evals', 'Évaluations'],
    ['plan', 'Planning'],
    ['sea', 'Séances de validation'],
    ['dossier', 'Dossier scolaire'],
    ['notes', 'Notes et résultats'],
    ['pay', 'Paiements'],
    ['notif', 'Notifications'],
    ['docs', 'Documents et attestations'],
  ],
  pr: [
    ['pacc', 'Accueil'],
    ['pprofil', 'Mon profil'],
    ['pcls', 'Mes classes'],
    ['papp', 'Mes apprenants'],
    ['pcrs', 'Mes cours'],
    ['pnew', 'Créer un cours'],
    ['pprog', 'Programmes pédagogiques'],
    ['pdev', 'Devoirs'],
    ['pevals', 'Évaluations'],
    ['psea', 'Séances de validation'],
    ['pplan', 'Planning'],
    ['pcorr', 'Corrections et notes'],
    ['pmsg', 'Messagerie'],
    ['prev', 'Revenus et paiements'],
    ['pstats', 'Statistiques'],
  ],
  ec: [
    ['adash', 'Tableau de bord'],
    ['aapp', 'Apprenants'],
    ['aens', 'Enseignants'],
    ['acls', 'Classes et filières'],
    ['aprog', 'Programmes pédagogiques'],
    ['acrs', 'Cours E-LERNIX'],
    ['aev', 'Évaluations'],
    ['asea', 'Séances de validation'],
    ['aplan', 'Planning général'],
    ['ados', 'Dossiers scolaires'],
    ['abull', 'Notes et bulletins'],
    ['apay', 'Paiements et commissions'],
    ['astats', 'Statistiques'],
    ['anotif', 'Notifications'],
    ['aaud', 'Journal des activités'],
    ['aparam', 'Paramètres'],
  ],
};
/* SAroute est fournie par la couche hôte (compat autonome / prélude intégré) */
const SAnav = () => {
  const r = SAroute();
  let unread = 0;
  if (r && typeof S !== 'undefined' && S) {
    try {
      unread = ELXE().notifs.filter((n) => n.to === elxLid() && !n.read).length;
    } catch (e) {
      unread = 0;
    }
  }
  const menus = NAVS[r] || [];
  const role = r === 'el' ? 'Espace apprenant' : r === 'pr' ? 'Espace formateur' : 'Administration';
  const appEl = document.getElementById('elxsa-app') || document.getElementById('app');
  let side = document.getElementById('elxsa-side');
  if (side === null && appEl && appEl.parentElement) {
    const lay = document.createElement('div');
    lay.id = 'elxsa-layout';
    lay.className = 'elayout';
    appEl.parentElement.insertBefore(lay, appEl);
    side = document.createElement('aside');
    side.id = 'elxsa-side';
    side.className = 'eside';
    lay.appendChild(side);
    lay.appendChild(appEl);
    const ov = document.createElement('div');
    ov.id = 'elxsa-ov';
    ov.className = 'eside-ov';
    ov.onclick = SAsideClose;
    lay.appendChild(ov);
  }
  if (side) {
    side.innerHTML = menus.length
      ? `<div class="sh">${role}</div><nav id="menus" class="esmenus">${menus.map((m) => `<a class="${SA.tab === m[0] ? 'on' : ''}" onclick="SAgo('${m[0]}');SAsideClose()">${ELXI(RUBICO[m[0]] || 'book')}<span>${m[1]}</span></a>`).join('')}</nav>`
      : '';
    side.classList.toggle('has', menus.length > 0);
  }
  (document.getElementById('elxsa-topnav') || document.getElementById('topnav')).innerHTML =
    `<div class="trow">
  <span class="brand"><img src="${SALGO}" alt="">E-LERNIX</span>
  ${r ? `<span class="chip">${r === 'el' ? 'Apprenant' : r === 'pr' ? 'Formateur' : 'Administration'}</span>` : ''}
  <span class="tsp"></span>
  <div class="tright">
   ${ELXlangSel()}
   ${r === 'el' ? `<a class="nb" data-n="${unread}" onclick="SAgo('notif')" title="Notifications">${ELXI('bell')}</a>` : ''}
   ${r ? `<span class="mu" style="max-width:180px;overflow:hidden;text-overflow:ellipsis">${r && S ? esc(SAme()) : ''}</span><button class="sm" onclick="SAout()">Quitter</button>` : ''}
   <button class="sm" onclick="SAgoLernix()" title="Revenir à l'application LERNIX">← LERNIX</button>
   ${menus.length ? `<button class="eburger" onclick="SAsideToggle()" title="Rubriques">${ELXI('menu')}</button>` : ''}
  </div></div>`;
};
function SAsideToggle() {
  const s = document.getElementById('elxsa-side'),
    o = document.getElementById('elxsa-ov');
  if (!s) return;
  const on = !s.classList.contains('open');
  s.classList.toggle('open', on);
  if (o) o.classList.toggle('open', on);
}
function SAsideClose() {
  const s = document.getElementById('elxsa-side'),
    o = document.getElementById('elxsa-ov');
  if (s) s.classList.remove('open');
  if (o) o.classList.remove('open');
}
/* itération 6 — le moteur de mise en forme (ELXfmt/ELXCOL) est fourni par la couche moteur ;
   shell1 n'ajoute que la résolution du nom du formateur (staff) pour l'affichage « Enseigné par ». */
const ELXtchName = (c) => {
  const t = ((S && S.staff) || []).find((x) => x.id === c.tch);
  return t ? (t.prenom ? t.nom + ' ' + t.prenom : t.name || t.nom) : c.tchN || '—';
};
function SAgo(tab, ci) {
  SA.tab = tab;
  SA.ci = ci === undefined ? null : ci;
  SAr();
}
function SAr() {
  SAnav();
  const r = SAroute();
  if (SA.parent) {
    const apx = document.getElementById('elxsa-app') || document.getElementById('app');
    apx.innerHTML = `<div class="wrap">${SApView()}</div>`;
    window.scrollTo(0, 0);
    return;
  }
  if (!r) {
    SAlanding();
    return;
  }
  if (!S || SEC !== (r === 'ec' ? SESGet() : r === 'pr' ? PSES().ec : ELS().ec)) {
    if (!SALoad(r === 'ec' ? SESGet() : r === 'pr' ? PSES().ec : ELS().ec)) {
      SAout();
      return;
    }
  }
  const f =
    (r === 'el' ? SAEL : r === 'pr' ? SAPR : SAEC)[SA.tab] ||
    (r === 'el' ? SAEL : r === 'pr' ? SAPR : SAEC)[
      r === 'el' ? 'acc' : r === 'pr' ? 'pacc' : 'adash'
    ];
  const ap = document.getElementById('elxsa-app') || document.getElementById('app');
  ap.innerHTML = `<div class="wrap">${f() || ''}</div>`;
  window.scrollTo(0, 0);
}
function SAout() {
  const r = SAroute();
  if (r === 'el') ELSSet(null);
  else if (r === 'pr') PSESSet(null);
  else SESSet('');
  SA.tab = 'acc';
  SAr();
}
function SAgoLernix2() {} /* réservé */
/* ---------- kit UI ---------- */
const SAkpi = (v, l) =>
  `<div class="kpi"><div class="v">${v}</div><div class="l">${esc(l)}</div></div>`;
const SApbar = (p) =>
  `<div class="pbar"><i style="width:${Math.max(0, Math.min(100, Math.round(p || 0)))}%"></i></div>`;
const SAbadge = (s) => {
  const m = {
    brouillon: 'wn',
    programme: 'in',
    inscr_ouvertes: 'ok',
    inscr_fermees: 'wn',
    publie: 'ok',
    accessible: 'ok',
    suspendu: 'rd',
    expire: 'rd',
    archive: '',
    soumis: 'in',
    appliqué: 'ok',
    refusé: 'rd',
    validé: 'ok',
    'non validé': 'rd',
    absent: 'wn',
    'nouvelle séance': 'in',
    'en attente': 'wn',
    confirmé: 'ok',
    remboursé: 'rd',
    gratuit: 'ok',
  };
  return `<span class="badge ${m[s] || ''}">${esc(s || '—')}</span>`;
};
const SAtbl = (heads, rows) =>
  `<div class="tw"><table><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.join('') || '<tr><td colspan="9" class="mu">Aucune donnée pour le moment.</td></tr>'}</table></div>`;
const SAchart = (data, unit) =>
  `<div class="barch">${data.map((d) => `<div class="bar"><b>${d.v}${unit || ''}</b><i style="height:${Math.max(2, Math.round((d.v / (d.max || 100)) * 140))}px"></i><span>${esc(d.l)}</span></div>`).join('')}</div>`;
const SAmonth = (y, m, evs) => {
  const first = new Date(y, m, 1),
    off = (first.getDay() + 6) % 7,
    dim = new Date(y, m + 1, 0).getDate(),
    tm = today();
  let h =
    '<div class="cal">' +
    ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
      .map((x) => `<div class="h">${x}</div>`)
      .join('');
  for (let i = 0; i < off; i++) h += '<div class="d"></div>';
  for (let d = 1; d <= dim; d++) {
    const iso = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const ev = (evs || [])
      .filter((e) => e.d === iso)
      .map((e) => `<div class="ev ${e.k}" title="${esc(e.t)}">${esc(e.t)}</div>`)
      .join('');
    h += `<div class="d ${iso === tm ? 'today' : ''}"><b>${d}</b>${ev}</div>`;
  }
  return h + '</div>';
};
const SAfile = (
  cb,
  maxKo,
) => `<input type="file" accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg,.mp3,.mp4" onchange="${cb}(this)" title="Formats pédagogiques autorisés — max ${maxKo} Ko">
<div class="mu">DOCX, XLSX, PDF, images, audio, vidéo — dépôt direct limité à ${maxKo} Ko (au-delà : lien de partage ou support papier remis à l'établissement).</div>`;
function SAreadFile(inp, cb) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    if (f.size > ELXCFG.DEVMAX) {
      alertDlg(
        'Fichier trop volumineux',
        'Dépôt direct limité à ' +
          Math.round(ELXCFG.DEVMAX / 1000) +
          " Ko. Déposez un lien ou remettez le support à l'établissement.",
      );
      inp.value = '';
      return;
    }
    cb(f.name, String(rd.result).split(',')[1] || '');
  };
  rd.readAsDataURL(f);
}
const SAdl = (name, b64) => {
  const a = document.createElement('a');
  a.href = 'data:application/octet-stream;base64,' + b64;
  a.download = name;
  a.click();
};
/* ===================== ESPACE APPRENANT ===================== */
const SAEL = {};
const meW = () => elxLid();
const myEnr = () => ELXE().enroll.filter((e) => e.w === meW());
const myCourses = () =>
  myEnr()
    .map((e) => ({ e, c: ELXE().courses.find((x) => x.id === e.c) }))
    .filter((x) => x.c);
const myProgPct = (c) => {
  const ls = ELXlessons(c),
    p = ELXprog(meW());
  const k = ls.filter((x) => p.done[c.id + ':' + x.m + ':' + x.i]).length;
  return ls.length ? Math.round((k * 100) / ls.length) : 0;
};
/* 1. Accueil */
SAEL.acc = () => {
  const E = ELXE(),
    w = meW(),
    st = elxStudent(),
    ap = elxApp();
  const myName = (st && (st.name || st.nom + ' ' + (st.prenom || ''))) || (ap && ap.nom) || '';
  const near = myCourses()
    .map((x) => x.c)
    .map((c) => {
      const ls = ELXlessons(c),
        p = ELXprog(w);
      const nxt = ls.find(
        (x) => ELXunlock(c, x.m, x.i, w).ok && !p.done[c.id + ':' + x.m + ':' + x.i],
      );
      return nxt ? { c, nxt } : null;
    })
    .filter(Boolean)
    .slice(0, 3);
  const seas = E.seances
    .filter((s) => myCourses().some((x) => x.c.id === s.co) && s.date >= today())
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, 3);
  const devs = E.devoirs
    .filter((d) => (d.cible || []).includes(w) && eldts(d.deadline) >= elts())
    .sort((a, b) => eldts(a.deadline) - eldts(b.deadline))
    .slice(0, 3);
  return `<h1>Bonjour <span class="gr">${esc(myName)}</span> 👋</h1>
 <p class="mu">${st ? `Élève de l'établissement « ${esc(S.school)} » — classe ${esc(st.classe || st.cl || '—')} · année ${esc(S.year || '')}` : ap ? `Apprenant indépendant — ${esc(ap.cl || 'formation libre')}` : ''}</p>
 <div class="ehow ehow-acc">
  <div class="ehow-s"><i style="background:#1d4ed8">1</i><b>Cours du catalogue</b><span>Inscrivez-vous aux cours ouverts par l'établissement.</span></div>
  <div class="ehow-s"><i style="background:#d32f2f">2</i><b>Leçons contrôlées par quiz</b><span>Chaque quiz obligatoire débloque la leçon suivante.</span></div>
  <div class="ehow-s"><i style="background:#ea580c">3</i><b>Devoirs corrigés</b><span>Rendez à temps, recevez note et commentaire.</span></div>
  <div class="ehow-s"><i style="background:#15803d">4</i><b>Bulletin mis à jour</b><span>Séances de validation et résultats alimentent votre bulletin.</span></div>
 </div>
 <div class="ecta"><div><b>Accéder aux cours</b><span class="mu"> — toutes vos rubriques et votre dossier, au même endroit.</span></div><button class="p" onclick="elxToRub()">Accéder aux cours</button></div>
 ${SArub('el')}
 <div class="g4">${SAkpi(myCourses().length, 'Cours suivis')}${SAkpi(Math.round(myCourses().reduce((s, x) => s + myProgPct(x.c), 0) / (myCourses().length || 1)) + ' %', 'Progression moyenne')}${SAkpi(E.notifs.filter((n) => n.to === w && !n.read).length, 'Notifications non lues')}${SAkpi(devs.length, 'Devoirs à rendre')}</div>
 ${(() => {
   const dues = myCourses().filter(({ c }) => ELXmidway(c, meW()).due);
   return dues.length
     ? `<div class="cd" style="border-left:4px solid var(--eg-wn)"><b>${ELXI('wallet')} Contribution à régler — moitié du cours atteinte</b>
  <p class="mu">Conformément à la règle de l'établissement, votre contribution est exigée à partir de la moitié des cours. Vos résultats restent conservés.</p>
  ${dues.map(({ c }) => `<div class="cd tight"><b data-notr>${esc(c.titre)}</b> — ${F(c.prix)} <button class="sm p" onclick="SApayForm(ELXE().courses.find(x=>x.id==='${c.id}'))">Payer maintenant</button></div>`).join('')}</div>`
     : '';
 })()}
 <div class="g2" style="margin-top:14px">
  <div class="cd"><h3>Continuer l'apprentissage</h3>${near.map((x) => `<div class="cd tight"><b>${esc(x.c.titre)}</b>${SApbar(myProgPct(x.c))}<div class="mu">Prochaine leçon : ${esc(x.nxt.l.t)}</div><button class="sm p" style="margin-top:6px" onclick="SAgo('crs','${x.c.id}')">Reprendre ▶</button></div>`).join('') || `<p class="mu">Aucun cours en cours — explorez le catalogue.</p><button class="p" onclick="SAgo('cat')">Voir le catalogue</button>`}</div>
  <div class="cd"><h3>Échéances et séances</h3>${devs.map((d) => `<div class="cd tight"><b data-notr>${esc(d.titre)}</b><div class="mu">${esc(d.type || 'Devoir')} — à rendre avant le ${esc(fd(d.deadline.slice(0, 10)))}</div><button class="sm" style="margin-top:6px" onclick="SAgo('dev')">Ouvrir les devoirs</button></div>`).join('')}${seas.map((s) => `<div class="cd tight"><b data-notr>${esc(s.titre)}</b><div class="mu">Séance de validation — le ${esc(s.date.replace('T', ' à '))}</div></div>`).join('') || (!devs.length ? '<p class="mu">Rien d\'imminent. Bonne continuation !</p>' : '')}</div>
 </div>`;
};
/* 2. Mon profil */
SAEL.profil = () => {
  const w = meW(),
    st = elxStudent(),
    ap = elxApp(),
    E = ELXE();
  const hist = E.audit
    .filter((a) => a.w === w)
    .slice(-12)
    .reverse();
  return `<h1>Mon profil</h1><div class="g2">
 <div class="cd"><h3>Informations personnelles</h3>
  <div style="display:flex;gap:14px;align-items:center"><div style="width:58px;height:58px;border-radius:50%;background:var(--prg);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800">${esc(((st && st.name) || (ap && ap.nom) || '?').slice(0, 1).toUpperCase())}</div>
  <div><b>${esc((st && (st.name || st.nom + ' ' + (st.prenom || ''))) || (ap && ap.nom) || '—')}</b><div class="mu">${st ? `Matricule ${esc(st.mat)} · classe ${esc(st.classe || st.cl)}` : `${esc((ap && ap.email) || '')} · apprenant à distance`}</div></div></div>
  <label>Établissement associé<input value="${esc(S.school)}" readonly></label>
  <label>Pays<input value="${esc((ap && ap.pays) || 'Bénin')}" readonly></label>
  <label>Année scolaire<input value="${esc(S.year || '—')}" readonly></label>
  ${st ? `<label>Classe et filière<input value="${esc(st.classe || st.cl || '—')}${st.serie ? ' · ' + esc(st.serie) : ''}" readonly></label><label>Matricule<input value="${esc(st.mat)}" readonly></label>` : `<label>Niveau / formation<input value="${esc((ap && ap.cl) || '—')}" readonly></label>`}
 </div>
 <div class="cd"><h3>Historique d'activité (extrait)</h3>${SAtbl(
   ['Date', 'Action', 'Détail'],
   hist.map(
     (a) =>
       `<tr><td>${new Date(a.at).toLocaleDateString('fr-FR')}</td><td>${esc(a.act)}</td><td class="mu">${esc((a.det || '').slice(0, 70))}</td></tr>`,
   ),
 )}
 ${ap ? `<h3 style="margin-top:14px">Mon accès</h3><button onclick="SAappPw()">Changer mon mot de passe</button>` : ''}</div></div>`;
};
function SAappPw() {
  const d = $('#dlg');
  d.innerHTML = `<h3>Nouveau mot de passe</h3><label>Nouveau mot de passe (6 caractères min.)${PW('apw')}</label><p class="err" id="ape"></p><div style="text-align:right;margin-top:12px"><button onclick="X()">Annuler</button> <button class="p" onclick="SAappPwGo()">Enregistrer</button></div>`;
  d.showModal();
}
function SAappPwGo() {
  const w = $('#apw').value,
    E = ELXE(),
    ap = elxApp();
  if (w.length < 6) {
    $('#ape').textContent = '6 caractères minimum.';
    return;
  }
  if (ap) {
    ap.pw = hsh('elx|' + w);
    ELXA(meW(), 'mot de passe changé', 'Apprenant distant — mot de passe mis à jour');
    ELXSAVE();
    X();
    toast('Mot de passe mis à jour');
  }
}
/* 3. Ma classe et mon programme */
SAEL.classe = () => {
  const st = elxStudent();
  if (!st)
    return `<h1>Ma classe et mon programme</h1><div class="cd"><p class="mu">Vous êtes apprenant indépendant : cette section présente le programme des cours auxquels vous êtes inscrit (voir « Mes cours »).</p><button class="p" onclick="SAgo('crs')">Voir mes cours</button></div>`;
  const cl = st.classe || st.cl,
    edt = (S.edt && S.edt[cl]) || [],
    mats = pcMats(cl);
  const prg = (S.prg && S.prg[cl]) || {};
  return `<h1>Ma classe <span class="gr">${esc(cl)}</span></h1><p class="mu">Année ${esc(S.year || '—')} · périodes : ${(S.pedCfg.periods || []).map((p) => esc(p.nom)).join(' · ')}</p>
 <div class="g2"><div class="cd"><h3>Matières et coefficients</h3>${SAtbl(
   ['Matière', 'Coefficient'],
   mats.map((m) => `<tr><td>${esc(m)}</td><td>${coefOf(cl, m)}</td></tr>`),
 )}</div>
 <div class="cd"><h3>Emploi du temps de la classe</h3>${
   edt.length
     ? SAtbl(
         ['Jour', 'Heure', 'Matière'],
         edt
           .slice()
           .sort((a, b) => hmMin(a.hd) - hmMin(b.hd))
           .map(
             (e) =>
               `<tr><td>${esc(e.j)}</td><td>${esc(e.hd)} – ${esc(e.hf)}</td><td>${esc(e.mt)}</td></tr>`,
           ),
       )
     : '<p class="mu">Emploi du temps pas encore publié par l\'administration.</p>'
 }</div></div>
 <div class="cd"><h3>Programme pédagogique prévu</h3>${
   Object.keys(prg).length
     ? Object.keys(prg)
         .map(
           (mt) =>
             `<div class="cd tight"><b>${esc(mt)}</b>${(prg[mt].obj || []).map((o) => `<span class="tag">${esc(o)}</span>`).join('') || '<span class="mu">objectifs à venir</span>'}${prg[mt].vol ? `<div class="mu">Volume : ${prg[mt].vol} h</div>` : ''}</div>`,
         )
         .join('')
     : '<p class="mu">Programme en préparation par l\'administration et les enseignants.</p>'
 }</div>`;
};
/* 4. Catalogue */
SAEL.cat = () => {
  const E = ELXE(),
    w = meW(),
    q = (SA.q || '').toLowerCase();
  const cs = E.courses.filter(
    (c) =>
      (ELXvis(c) && !q) || (ELXvis(c) && (c.titre + ' ' + (c.mt || '')).toLowerCase().includes(q)),
  );
  return `<h1>Catalogue des cours</h1><p class="mu">Visibilité, inscriptions et accès suivent trois calendriers indépendants définis par chaque cours.</p>
 <label>Rechercher<input value="${esc(SA.q || '')}" oninput="SA.q=this.value;SAr()" placeholder="Titre ou matière…"></label>
 <div class="g3" style="margin-top:12px">${
   cs
     .map((c) => {
       const enr = ELXenrOf(c, w),
         ce = ELXcanEnr(c),
         et = ELXetat(c);
       return `<div class="ccard"><div class="cov"><b data-notr>${esc(c.titre)}</b></div><div class="bd">
  <div>${SAbadge(et)} ${+c.prix > 0 ? `<span class="badge in">${F(c.prix)}</span>` : '<span class="badge ok">Gratuit</span>'} ${c.tchN || c.tch ? `<span class="tag">${esc(ELXtchName(c))}</span>` : ''}</div>
  <p class="mu">${esc((c.desc || '').slice(0, 110)) || '—'}</p>
  <div class="mu">Classe : ${esc(c.cl || 'libre')} · Matière : ${esc(c.mt || '—')} · ${(c.modules || []).reduce((s, m) => s + (m.lecons || []).length, 0)} leçons</div>
  <div class="mu">Inscriptions : ${c.T.regFrom ? esc(fd(c.T.regFrom.slice(0, 10))) : 'ouvertes'} → ${c.T.regTo ? esc(fd(c.T.regTo.slice(0, 10))) : 'ouvert'}${c.quota ? ' · quota ' + c.quota : ''}</div>
  ${
    enr
      ? `<button class="sm p" style="margin-top:8px" onclick="SAgo('crs','${c.id}')">Déjà inscrit — ouvrir</button>`
      : ce.ok
        ? `<button class="sm p" style="margin-top:8px" onclick="SAenr('${c.id}')">${+c.prix > 0 ? "S'inscrire — " + F(c.prix) : "S'inscrire gratuitement"}</button>`
        : `<p class="mu" style="margin-top:8px">Inscription indisponible : ${esc(ce.why)}</p>`
  }
  </div></div>`;
     })
     .join('') || '<p class="mu">Aucun cours visible actuellement.</p>'
 }</div>`;
};
function SAenr(cid) {
  const c = ELXE().courses.find((x) => x.id === cid);
  if (!c) return;
  const r = ELXcanEnr(c);
  if (!r.ok) {
    alertDlg('Inscription refusée', r.why);
    return;
  }
  if (+c.prix > 0) {
    SApayForm(c);
    return;
  }
  const w = meW(),
    rr = ELXenroll(c, w);
  if (rr && rr.err) {
    alertDlg('Inscription impossible', rr.err);
    return;
  }
  toast('Inscription confirmée ✓');
  SAr();
}
function SApayForm(c) {
  const d = $('#dlg');
  d.innerHTML = `<h3>Paiement — ${esc(c.titre)}</h3><p class="mu">Montant : <b>${F(c.prix)}</b>. Le paiement n'est réputé effectif qu'après confirmation par l'établissement (statut « confirmé ») — un reçu est alors disponible dans « Paiements ».</p>
 <label>Moyen de paiement<select id="pym">${['MTN MoMo', 'Moov Money', 'Orange Money', 'Wave', 'Airtel Money', 'Celtiis Cash', 'Virement', 'Espèces'].map((m) => `<option>${m}</option>`).join('')}</select></label>
 <label>Référence de la transaction (ID de l'opérateur)<input id="pyr" placeholder="Ex. MP2612.1234.A5678"></label>
 <p class="err" id="pye"></p><div style="text-align:right;margin-top:12px"><button onclick="X()">Annuler</button> <button class="p" onclick="SApayGo('${c.id}')">Enregistrer le paiement</button></div>`;
  d.showModal();
}
function SApayGo(cid) {
  const c = ELXE().courses.find((x) => x.id === cid),
    ref = $('#pyr').value.trim();
  if (!ref) {
    $('#pye').textContent = 'La référence de transaction est obligatoire (preuve de paiement).';
    return;
  }
  const w = meW(),
    r = ELXpay(w, c, ref);
  if (r.err) {
    $('#pye').textContent = r.err;
    return;
  }
  toast('Paiement enregistré — en attente de confirmation');
  X();
  SAr();
}
/* 5. Mes cours (+ lecteur) */
SAEL.crs = () => {
  if (SA.ci) return SAplayer();
  const mc = myCourses();
  return `<h1>Mes cours</h1><div class="g3">${
    mc
      .map(
        ({
          e,
          c,
        }) => `<div class="ccard"><div class="cov"><b data-notr>${esc(c.titre)}</b></div><div class="bd">
  ${SApbar(myProgPct(c))}<div class="mu">${myProgPct(c)} % terminé · accès ${SAbadge(ELXcanAcc(c, e).ok ? 'accessible' : 'fermé')}</div>
  <button class="sm p" style="margin-top:8px" onclick="SAgo('crs','${c.id}')">Continuer</button></div></div>`,
      )
      .join('') ||
    '<p class="mu">Vous n\'êtes inscrit à aucun cours. <a onclick="SAgo(\'cat\')">Voir le catalogue</a>.</p>'
  }</div>`;
};
const SAplayer = () => {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === SA.ci),
    w = meW();
  if (!c) return '<div class="cd">Cours introuvable.</div>';
  const e = ELXenrOf(c, w);
  if (!e) return '<div class="cd">Vous n\'êtes pas inscrit à ce cours.</div>';
  const acc = ELXcanAcc(c, e);
  if (!acc.ok)
    return `<div class="cd"><h2>${esc(c.titre)}</h2><p class="mu">Accès au contenu fermé : ${esc(acc.why)}. Votre accès reste ${SAbadge('expire')} sans perte de vos notes et résultats.</p><button onclick="SAgo('crs')">← Mes cours</button></div>`;
  const ls = ELXlessons(c),
    p = ELXprog(w);
  if (SA.li !== null && SA.li !== undefined) {
    return SAlesson(c, ls[SA.li], ls);
  }
  return `<h2>${esc(c.titre)}</h2><p class="mu">Enseigné par <b>${esc(ELXtchName(c))}</b>${c.obj ? ' — ' + esc(String(c.obj).split('\n')[0].slice(0, 150)) : ''}</p>${SApbar(myProgPct(c))}<p class="mu">${myProgPct(c)} % — progression contrôlée par la plateforme : chaque leçon se débloque après la précédente (quiz obligatoires inclus).</p>
 ${c.modules
   .map(
     (
       m,
       mi,
     ) => `<div class="cd"><h3>${esc(m.t)}${m.rel ? ` <span class="badge in">disponible le ${esc(fd(m.rel.slice(0, 10)))}</span>` : ''}</h3>
  ${(m.lecons || [])
    .map((l, li) => {
      const gl = ls.findIndex((x) => x.m === mi && x.i === li);
      const un = ELXunlock(c, mi, li, w).ok,
        dn = p.done[c.id + ':' + mi + ':' + li];
      return `<div class="msg">${un ? `<a class="b" onclick="SA.li=${gl};SAr()">▶ ${esc(l.t || 'Leçon ' + (li + 1))}</a>` : `<span class="mu">🔒 ${esc(l.t || 'Leçon')}</span>`}
   ${dn ? ' <span class="badge ok">terminée</span>' : ''}${l.qz && l.qz.qs && l.qz.qs.length ? ` <span class="badge wn">quiz requis ${l.qz.seuil || S.pedCfg.seuil} %</span>` : ''}
   ${(l.res || []).length ? ' <div style="margin-top:6px">' + l.res.map((r) => `<button class="sm" onclick="SAdl('${esc(r.n)}','${esc(r.d)}')">📄 ${esc(r.n)}</button>`).join('') + '</div>' : ''}</div>`;
    })
    .join('')}</div>`,
   )
   .join('')}
 <div class="cd"><h3>Finalisation du cours</h3>${(() => {
   const cd = ELXcourseDone(c, w);
   return cd.ok
     ? `<p class="okm">✓ Conditions réunies (leçons + séances obligatoires).</p>${c.attest ? '<button class="p" onclick="SAfinish(\'' + c.id + '\')">Finaliser et demander mon attestation</button>' : '<p class="mu">Cours finalisable — sans attestation.</p>'}`
     : `<p class="mu">Reste à faire : ${esc(cd.why)}</p>`;
 })()}</div>
 <p><button onclick="SA.ci=null;SAr()">← Mes cours</button></p>`;
};
function SAfinish(cid) {
  const c = ELXE().courses.find((x) => x.id === cid),
    r = ELXattestIssue(c, meW(), meW());
  if (r.err) {
    alertDlg('Attestation', r.err);
    return;
  }
  toast('Attestation délivrée ✓');
  SAgo('docs');
}
const SAlesson = (c, it, ls) => {
  const w = meW(),
    p = ELXprog(w),
    l = it.l,
    k = c.id + ':' + it.m + ':' + it.i;
  const qzr = p.qz[k] || [],
    best = qzr.length ? Math.max(...qzr.map((x) => x.score || 0)) : null;
  const last = qzr[qzr.length - 1],
    pend = last && last.pending;
  return `<h2>${esc(l.t)}</h2><p class="mu">${esc(c.titre)} · Enseigné par <b>${esc(ELXtchName(c))}</b></p>
 <div class="cd"><div>${(l.d || '—')
   .split('\n')
   .map((x) => `<p>${ELXfmt(x)}</p>`)
   .join('')}</div></div>
 ${
   l.qz && l.qz.qs && l.qz.qs.length
     ? `<div class="cd"><h3>Quiz obligatoire — score requis ${l.qz.seuil || S.pedCfg.seuil} % · ${l.qz.tentatives || S.pedCfg.tentatives} tentative(s)</h3>
 ${
   pend
     ? `<div class="okm">Rédaction envoyée ✓ (partie automatique : ${last.auto || 0} %) — en attente de correction par le formateur. Vous serez notifié de la note et du commentaire explicatif.</div>`
     : last && last.gr
       ? `<div class="okm">Corrigé : ${last.gr.note} % ${last.pass ? '— leçon validée ✓' : '— sous le seuil requis'}${last.gr.comm ? `<div class="mu">Commentaire du formateur : ${esc(last.gr.comm)}</div>` : ''}</div>`
       : SA.qzDone === k
         ? `<div class="mu">Dernier score : ${best} % ${best >= (l.qz.seuil || S.pedCfg.seuil) ? '— réussi ✓' : '— à retenter (' + ((l.qz.tentatives || S.pedCfg.tentatives) - qzr.length) + ' tentative(s) restante(s))'}</div>`
         : ''
 }
 ${qzr.length < (l.qz.tentatives || S.pedCfg.tentatives) && !pend && best < (l.qz.seuil || S.pedCfg.seuil) ? l.qz.qs.map((q, qi) => SAqField(q, qi)).join('') + '<button class="p" style="margin-top:10px" onclick="SAqzGo(\'' + c.id + "'," + it.m + ',' + it.i + ')">Soumettre mes réponses</button>' : best >= (l.qz.seuil || S.pedCfg.seuil) ? '<div class="okm">Quiz réussi ✓ — leçon terminée</div>' : ''}</div>`
     : ''
 }
 <div style="display:flex;gap:8px;flex-wrap:wrap">
  ${SA.li > 0 ? `<button onclick="SA.li--;SAr()">← Leçon précédente</button>` : ''}
  <button class="p" onclick="SAmDone('${c.id}',${it.m},${it.i})">${p.done[k] ? '✓ Leçon terminée' : 'Marquer comme terminée'}</button>
  ${SA.li < ls.length - 1 ? `<button onclick="SA.li++;SAr()">Leçon suivante →</button>` : ''}
 </div>
 <p><button onclick="SA.li=null;SAr()">← Programme du cours</button></p>`;
};
function SAmDone(cid, mi, li) {
  const c = ELXE().courses.find((x) => x.id === cid),
    w = meW(),
    k = cid + ':' + mi + ':' + li;
  const l = ELXlessons(c).find((x) => x.m === mi && x.i === li).l;
  if (l.qz && l.qz.qs && l.qz.qs.length) {
    const p = ELXprog(w),
      r = p.qz[k] || [];
    const best = r.length ? Math.max(...r.map((x) => x.score)) : 0;
    if (best < (l.qz.seuil || S.pedCfg.seuil)) {
      alertDlg(
        'Leçon non validée',
        'Le quiz obligatoire doit être réussi (score requis ' +
          (l.qz.seuil || S.pedCfg.seuil) +
          ' %) avant de terminer la leçon.',
      );
      return;
    }
  }
  const p2 = ELXprog(w);
  p2.done[k] = elts();
  ELXA(w, 'leçon terminée', c.titre + ' — ' + (l.t || ''));
  ELXSAVE();
  SAr();
}
function SAqzGo(cid, mi, li) {
  const c = ELXE().courses.find((x) => x.id === cid),
    ls = ELXlessons(c),
    it = ls.find((x) => x.m === mi && x.i === li);
  const ans = it.l.qz.qs.map((q, qi) => {
    const ty = q.type || 'radio';
    if (ty === 'check')
      return [...document.querySelectorAll('input[name="qz' + qi + '"]:checked')].map(
        (x) => +x.value,
      );
    const el = document.querySelector('[name="qz' + qi + '"]');
    if (ty === 'short' || ty === 'essay') return el ? el.value : '';
    return el ? +el.value : -1;
  });
  const w = meW(),
    r = ELXqzSubmit(c, mi, li, w, ans);
  if (r.err) {
    alertDlg('Quiz', r.err);
    return;
  }
  if (r.pending) {
    SA.qzDone = null;
    toast('Rédaction soumise — le formateur va corriger et vous laissera un commentaire');
    SAr();
    return;
  }
  SA.qzDone = cid + ':' + mi + ':' + li;
  toast('Score : ' + r.score + ' %' + (r.pass ? ' — réussi ✓' : ' — à retenter'));
  SAr();
}
/* 6. Devoirs */
SAEL.dev = () => {
  const E = ELXE(),
    w = meW(),
    st = elxStudent();
  const ds = E.devoirs.filter((d) => (d.cible || []).includes(w) || (st && d.cl === st.classe));
  return `<h1>Devoirs</h1><p class="mu">Dépôt sécurisé : DOCX, XLSX, PDF — chaque dépôt est versionné et horodaté ; la correction reste visible.</p>
 ${
   ds
     .map((d) => {
       const sm = E.subm.find((x) => x.d === d.id && x.w === w),
         late = eldts(d.deadline) < elts();
       return `<div class="cd"><b data-notr>${esc(d.titre)}</b> <span class="badge ${late ? 'rd' : 'in'}">${esc(d.type || 'Devoir')}</span> <span class="mu">${esc(d.mt || '')} · barème /${d.bareme || 20} · échéance ${esc(d.deadline ? d.deadline.replace('T', ' ') : '—')}</span>
  <p class="mu">${esc(d.desc || '')}</p>
  ${
    sm
      ? `<div class="msg me">Déposé : ${sm.vers.map((v) => esc(v.name)).join(', ')} <button class="sm" onclick="SAdl('${esc(sm.vers[sm.vers.length - 1].name)}','${esc(sm.vers[sm.vers.length - 1].data)}')">Télécharger</button>
   ${sm.gr ? `<div class="okm">✓ Correction : ${sm.gr.note}/${sm.gr.bareme} — ${esc(sm.gr.obs || '')}${sm.gr.by ? " (par l'encadrement)" : ''}</div>` : '<div class="mu">En attente de correction.</div>'}</div>`
      : `<div style="margin-top:8px">${SAfile("SAdevFile(this,'" + d.id + "')", Math.round(ELXCFG.DEVMAX / 1000))}</div>`
  }
  </div>`;
     })
     .join('') || '<p class="mu">Aucun devoir pour le moment.</p>'
 }`;
};
function SAdevFile(inp, did) {
  SAreadFile(inp, (name, b64) => {
    const r = ELXdevSubmit(did, meW(), name, b64);
    if (r.err) {
      alertDlg('Dépôt refusé', r.err);
      return;
    }
    toast('Devoir déposé ✓');
    SAr();
  });
}
/* 7. Évaluations */
SAEL.evals = () => {
  const E = ELXE(),
    w = meW(),
    p = ELXprog(w);
  const qzs = myCourses().flatMap(({ c }) =>
    ELXlessons(c)
      .map((it) => ({ c, it, k: c.id + ':' + it.m + ':' + it.i }))
      .filter((x) => x.it.l.qz && x.it.l.qz.qs && x.it.l.qz.qs.length),
  );
  const devs = E.devoirs.filter(
    (d) =>
      ['interrogation', 'examen', 'évaluation'].includes((d.type || '').toLowerCase()) &&
      ((d.cible || []).includes(w) || (elxStudent() && d.cl === elxStudent().classe)),
  );
  return `<h1>Évaluations</h1>
 <div class="cd"><h3>Quiz des leçons</h3>${SAtbl(
   ['Cours', 'Leçon', 'Tentatives', 'Meilleur score', 'Seuil'],
   qzs.map((x) => {
     const r = p.qz[x.k] || [];
     const best = r.length ? Math.max(...r.map((y) => y.score)) : '—';
     return `<tr><td>${esc(x.c.titre)}</td><td>${esc(x.it.l.t)}</td><td>${r.length}/${x.it.l.qz.tentatives || S.pedCfg.tentatives}</td><td>${best}${best !== '—' ? ' %' : ''}</td><td>${x.it.l.qz.seuil || S.pedCfg.seuil} %</td></tr>`;
   }),
 )}</div>
 <div class="cd"><h3>Interrogations et examens</h3>${
   SAtbl(
     ['Titre', 'Type', 'Échéance', 'Statut'],
     devs.map((d) => {
       const sm = E.subm.find((x) => x.d === d.id && x.w === w);
       return `<tr><td>${esc(d.titre)}</td><td>${esc(d.type)}</td><td>${esc(d.deadline ? d.deadline.replace('T', ' ') : '—')}</td><td>${sm ? (sm.gr ? SAbadge('validé') + ' ' + sm.gr.note + '/' + sm.gr.bareme : 'soumis') : SAbadge('en attente')}</td></tr>`;
     }),
   ) || ''
 }</div>`;
};
/* 8. Planning */
SAEL.plan = () => {
  const E = ELXE(),
    w = meW(),
    m = SA.mon ? new Date(SA.mon) : new Date();
  const evs = [];
  myCourses().forEach(({ c }) => {
    ELXlessons(c).forEach((it) => {
      if (it.mod.rel) evs.push({ d: it.mod.rel.slice(0, 10), k: 'rel', t: 'Sortie : ' + it.l.t });
    });
    const e = ELXenrOf(c, w);
    const u = ELXaccUntil(c, e);
    if (u) evs.push({ d: u.slice(0, 10), k: 'dev', t: "Fin d'accès : " + c.titre });
  });
  E.seances
    .filter((s) => myCourses().some((x) => x.c.id === s.co))
    .forEach((s) =>
      evs.push({ d: (s.date || '').slice(0, 10), k: 'sea', t: 'Séance : ' + s.titre }),
    );
  E.devoirs
    .filter((d) => (d.cible || []).includes(w))
    .forEach((d) =>
      evs.push({ d: (d.deadline || '').slice(0, 10), k: 'dev', t: 'Échéance : ' + d.titre }),
    );
  return `<h1>Planning</h1><div class="tabs2"><a onclick="SA.shift(-1)">◀</a><a class="on">${m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</a><a onclick="SA.shift(1)">▶</a></div>
 ${SAmonth(m.getFullYear(), m.getMonth(), evs)}
 <div class="mu" style="margin-top:10px"><span class="ev sea">séance</span> <span class="ev dev">échéance / accès</span> <span class="ev rel">sortie de leçon</span></div>`;
};
SA.shift = (n) => {
  const d = SA.mon ? new Date(SA.mon) : new Date();
  d.setMonth(d.getMonth() + n);
  SA.mon = d.toISOString().slice(0, 10);
  SAr();
};
/* 9. Séances de validation */
SAEL.sea = () => {
  const E = ELXE(),
    w = meW();
  const ss = E.seances
    .filter((s) => myCourses().some((x) => x.c.id === s.co))
    .sort((a, b) => ((a.date || '') < (b.date || '') ? -1 : 1));
  return `<h1>Séances de validation</h1><p class="mu">À distance ou en présentiel — chaque participant reçoit son propre résultat : validé, non validé, absent, ou nouvelle séance nécessaire. Un résultat global de séance n'est jamais utilisé.</p>
 ${
   ss
     .map((s) => {
       const c = E.courses.find((x) => x.id === s.co),
         insc = s.insc.includes(w),
         ir = (s.ires || {})[w];
       return `<div class="cd"><b data-notr>${esc(s.titre)}</b> ${s.obl && s.obl !== 'fac' ? '<span class="badge rd">obligatoire</span>' : '<span class="badge">facultative</span>'}
  <div class="mu">${esc(c ? c.titre : '')} — le ${esc((s.date || '').replace('T', ' à '))} · ${esc(s.type || '')} · ${esc(s.lieu || '')} ${s.tz ? '(' + esc(s.tz) + ')' : ''} ${s.maxN ? '· capacité ' + s.maxN : ''}</div>
  <p class="mu">${esc(s.desc || '')}</p>
  ${
    ir
      ? `<div class="${ir.statut === 'validé' ? 'okm' : 'mu'}">Votre résultat : ${SAbadge(ir.statut)}${ir.note != null ? ' — note ' + ir.note : ''} <span class="mu">(décision enregistrée le ${new Date(ir.at).toLocaleDateString('fr-FR')})</span></div>`
      : insc
        ? '<div class="mu">Inscrit — en attente du résultat.</div>'
        : `<button class="sm p" onclick="SAsInsc('${s.id}')">M'inscrire à cette séance</button>`
  }
  ${s.reports && s.reports.length ? `<div class="mu">Reportée ${s.reports.length} fois — dernière date ${esc(s.reports[s.reports.length - 1].to)}</div>` : ''}</div>`;
     })
     .join('') || '<p class="mu">Aucune séance programmée.</p>'
 }`;
};
function SAsInsc(id) {
  const r = ELXseanceInsc(id, meW());
  if (r.err) {
    alertDlg('Inscription séance', r.err);
    return;
  }
  toast('Inscription enregistrée');
  SAr();
}
/* 10. Dossier scolaire */
SAEL.dossier = () => {
  const w = meW(),
    st = elxStudent(),
    E = ELXE();
  if (!st) {
    const ats = E.atts.filter((a) => a.w === w);
    return `<h1>Mon dossier de formation</h1><div class="cd"><h3>Cours suivis</h3>${SAtbl(
      ['Cours', 'Progression', 'Statut'],
      myCourses().map(
        ({ c }) =>
          `<tr><td>${esc(c.titre)}</td><td>${myProgPct(c)} %</td><td>${SAbadge(ELXcourseDone(c, w).ok ? 'validé' : 'en cours')}</td></tr>`,
      ),
    )}</div>
  <div class="cd"><h3>Bulletins de fin de trimestre</h3>${
    (S.pedCfg.periods || [])
      .map((p) => {
        const mts = ELXmoyParMat(w, p.id);
        return `<div class="cd tight"> <b>${esc(p.nom)}</b> ${mts.length ? `<span class="mu">moyenne ${D(ELXmoy(w, p.id))}/${S.pedCfg.scale}</span> <button class="sm p" onclick="SAbullPrint('${p.id}')">Voir / imprimer mon bulletin</button>` : '<span class="mu">aucune note</span>'}</div>`;
      })
      .join('') || '<p class="mu">Périodes non configurées.</p>'
  }</div>
 <div class="cd"><h3>Attestations</h3>${ats.map((a) => `<div class="msg">📜 <b>${esc(a.titre)}</b> — délivrée le ${new Date(a.at).toLocaleDateString('fr-FR')} <button class="sm p" onclick="SAattPrint('${a.id}')">Imprimer</button></div>`).join('') || '<p class="mu">Aucune attestation pour l\'instant.</p>'}</div>`;
  }
  const w2 = w,
    sync = E.sync.filter((s) => s.w === w2);
  const chk = ELXsyncCheck(w2),
    per = S.per || 'T1';
  return `<h1>Mon dossier scolaire officiel</h1><p class="mu">Établissement ${esc(S.school)} · année ${esc(S.year || '')} · élève ${esc(st.name)} (${esc(st.mat)})</p>
 <div class="cd"><h3>Moyennes par matière (période ${esc(per)})</h3>${
   SAtbl(
     ['Matière', 'Moyenne', 'Coefficient', 'Notes'],
     ELXmoyParMat(w2, per).map(
       (m) =>
         `<tr><td data-notr>${esc(m.mat)}</td><td><b>${D(m.moy)}</b>/${S.pedCfg.scale}</td><td>${m.coef}</td><td>${m.n}</td></tr>`,
     ),
   ) || '<p class="mu">Aucune note saisie pour cette période.</p>'
 }
 <div class="mu">Moyenne générale : <b>${D(ELXmoy(w2, per))}</b>/${S.pedCfg.scale} — ${esc(S.pedCfg.formule || 'moyenne pondérée par coefficient')}</div></div>
 <div class="cd"><h3>Bulletins de fin de trimestre</h3>${(() => {
   const E3 = ELXE();
   return (
     (S.pedCfg.periods || [])
       .map((p) => {
         const closed = p.to && p.to < today();
         const mts = ELXmoyParMat(w2, p.id);
         if (mts.length && !E3.flags['bull-notif-' + w2 + '-' + p.id]) {
           E3.flags['bull-notif-' + w2 + '-' + p.id] = elts();
           ELXN(
             w2,
             'bulletin',
             'Bulletin de ' + p.nom + ' disponible — rubrique « Dossier scolaire ».',
           );
           ELXA('DIR-' + SEC, 'bulletin publié', 'Période ' + p.nom + ' — ' + elxWhoName(w2));
           ELXSAVE();
         }
         return `<div class="cd tight">${closed ? '<span class="badge ok">clôturé</span>' : '<span class="badge in">en cours</span>'} <b>${esc(p.nom)}</b> ${mts.length ? `<span class="mu">moyenne ${D(ELXmoy(w2, p.id))}/${S.pedCfg.scale}</span> <button class="sm p" onclick="SAbullPrint('${p.id}')">Voir / imprimer mon bulletin</button>` : '<span class="mu">aucune note pour l\'instant</span>'}</div>`;
       })
       .join('') || '<p class="mu">Périodes non encore configurées.</p>'
   );
 })()}</div>
 <div class="cd"><h3>Synchronisation vers le bulletin officiel</h3>
 ${
   sync.length
     ? SAtbl(
         ['Soumis le', 'Statut', 'Décision'],
         sync.map(
           (s) =>
             `<tr><td>${new Date(s.at).toLocaleString('fr-FR')}</td><td>${SAbadge(s.statut)}</td><td class="mu">${s.dec ? esc(s.dec.comm || s.dec.by || '') : '—'}</td></tr>`,
         ),
       )
     : chk.ok
       ? `<p class="mu">Toutes les conditions sont réunies (notes + séances obligatoires validées). Vous pouvez soumettre votre dossier à l'administration ; un responsable l'examine avant intégration au bulletin officiel.</p><button class="p" onclick="SAsyncGo()">Soumettre mon dossier de synchronisation</button>`
       : `<p class="mu">Synchronisation indisponible : ${esc(chk.why)}</p>`
 }</div>`;
};
function SAsyncGo() {
  const r = ELXsyncSubmit(meW(), meW());
  if (r.err) {
    alertDlg('Synchronisation', r.err);
    return;
  }
  toast("Dossier soumis à l'administration");
  SAr();
}
/* 11. Notes et résultats */
SAEL.notes = () => {
  const w = meW(),
    E = ELXE(),
    ns = E.notes
      .filter((n) => n.w === w)
      .slice()
      .sort((a, b) => b.at - a.at);
  const mats = ELXmoyParMat(w);
  const per = S.per || 'T1';
  return `<h1>Notes et résultats</h1>
 <div class="cd"><h3>Graphique — moyennes par matière</h3>${mats.length ? SAchart(mats.map((m) => ({ l: m.mat, v: Math.round(m.moy), max: S.pedCfg.scale }))) : '<p class="mu">Aucune note encore saisie.</p>'}</div>
 <div class="cd"><h3>Détail des notes</h3>${SAtbl(
   ['Date', 'Matière', 'Note', 'Coef', 'Type', 'Période', 'Validée'],
   ns.map(
     (n) =>
       `<tr><td>${new Date(n.at).toLocaleDateString('fr-FR')}</td><td>${esc(n.mat)}</td><td><b>${D(n.val)}</b>/${S.pedCfg.scale}</td><td>${n.coef}</td><td>${esc(n.type)}</td><td>${esc(n.periode)}</td><td>${n.valid ? '✓' : '—'}</td></tr>`,
   ),
 )}</div>
 <div class="cd"><h3>Classement (période ${esc(per)})</h3>${(() => {
   const st = elxStudent();
   if (!st) return '<p class="mu">Réservé aux élèves scolarisés.</p>';
   const cl = st.classe,
     peers = (S.students || [])
       .filter((x) => x.classe === cl)
       .map((x) => ({ x, m: ELXmoy('el' + SEC + 'm' + x.mat, per) }))
       .filter((p) => p.m > 0)
       .sort((a, b) => b.m - a.m);
   const i = peers.findIndex((p) => p.x.mat === st.mat);
   return `<p class="mu">${i >= 0 ? `Votre moyenne : <b>${D(ELXmoy(w, per))}</b>/${S.pedCfg.scale} — rang <b>${i + 1}</b> / ${peers.length} (classe ${esc(cl)})` : 'Aucune note de classe disponible.'}</p>`;
 })()}</div>`;
};
/* 12. Paiements */
SAEL.pay = () => {
  const w = meW(),
    E = ELXE(),
    tx = E.tx
      .filter((t) => t.w === w)
      .slice()
      .reverse();
  return `<h1>Paiements</h1><div class="cd"><h3>Mes transactions</h3>${SAtbl(
    ['Date', 'Cours', 'Montant', 'Commission', 'Statut', 'Reçu'],
    tx.map(
      (t) =>
        `<tr><td>${new Date(t.at).toLocaleDateString('fr-FR')}</td><td>${esc(t.lib)}</td><td>${F(t.montant)}</td><td class="mu">${F(t.com)} (20 %)</td><td>${SAbadge(t.statut || 'en attente')}</td><td>${t.statut === 'confirmé' ? `<button class="sm" onclick="SArecu('${t.id}')">Reçu</button>` : '—'}</td></tr>`,
    ),
  )}</div>
 <div class="cd"><h3>Inscriptions gratuites</h3>${
   myCourses()
     .filter(({ c }) => !(+c.prix > 0))
     .map(({ c }) => `<span class="tag">${esc(c.titre)}</span>`)
     .join('') || '<span class="mu">Aucune.</span>'
 }</div>`;
};
function SArecu(txId) {
  const t = ELXE().tx.find((x) => x.id === txId);
  if (!t || t.statut !== 'confirmé') return;
  const w = window.open('', '_blank');
  w.document
    .write(`<html><head><title>Reçu ${esc(t.ref)}</title></head><body style="font-family:sans-serif;max-width:640px;margin:40px auto">
 <h2>Reçu de paiement</h2><p>Référence : <b>${esc(t.ref)}</b><br>Date : ${new Date(t.at).toLocaleString('fr-FR')}<br>Apprenant : ${esc(elxWhoName(t.w))}<br>Objet : ${esc(t.lib)}</p>
 <p>Montant payé : <b>${F(t.montant)}</b><br>Dont commission plateforme (20 %) : ${F(t.com)}<br>Part bénéficiaire (${esc(t.beneT)}) : ${F(t.beneM)}</p>
 <p class="mu">Ce reçu est généré après confirmation du paiement par l'établissement. Conservation : votre historique financier est conservé même après l'expiration d'un cours.</p></body></html>`);
  w.document.close();
  w.print();
}
/* 13. Notifications */
SAEL.notif = () => {
  const w = meW(),
    E = ELXE(),
    ns = E.notifs
      .filter((n) => n.to === w)
      .slice()
      .reverse();
  ns.forEach((n) => {
    if (!n.read) n.read = elts();
  });
  ELXSAVE();
  return `<h1>Notifications</h1>${ns.map((n) => `<div class="msg ${n.read ? '' : 'me'}"><b>${esc(n.type || 'info')}</b> <span class="mu">${new Date(n.at).toLocaleString('fr-FR')}</span><div>${esc(n.txt || '')}</div></div>`).join('') || '<p class="mu">Aucune notification.</p>'}`;
};
/* 14. Documents et attestations */
SAEL.docs = () => {
  const w = meW(),
    E = ELXE();
  const files = myCourses().flatMap(({ c }) =>
    ELXlessons(c).flatMap((it) => (it.l.res || []).map((r) => ({ c, r }))),
  );
  const subs = E.subm.filter((s) => s.w === w);
  const ats = E.atts.filter((a) => a.w === w);
  return `<h1>Documents et attestations</h1>
 <div class="cd"><h3>Attestations (${ats.length})</h3>${
   ats
     .map(
       (
         a,
       ) => `<div class="msg">📜 <b>${esc(a.titre)}</b> — délivrée le ${new Date(a.at).toLocaleDateString('fr-FR')} · moyenne ${D(a.moy)}/${S.pedCfg.scale}
  <button class="sm p" onclick="SAattPrint('${a.id}')">Imprimer / PDF</button></div>`,
     )
     .join('') ||
   '<p class="mu">Les attestations apparaissent ici après la finalisation validée de vos cours (quiz + séances obligatoires).</p>'
 }</div>
 <div class="cd"><h3>Ressources pédagogiques de mes cours</h3>${SAtbl(
   ['Cours', 'Fichier'],
   files.map(
     ({ c, r }) =>
       `<tr><td>${esc(c.titre)}</td><td><button class="sm" onclick="SAdl('${esc(r.n)}','${esc(r.d)}')">📄 ${esc(r.n)}</button></td></tr>`,
   ),
 )}</div>
 <div class="cd"><h3>Mes dépôts (copies rendues)</h3>${SAtbl(
   ['Devoir', 'Fichier'],
   subs.map((sm) => {
     const d = E.devoirs.find((x) => x.id === sm.d);
     const v = sm.vers[sm.vers.length - 1];
     return `<tr><td>${esc(d ? d.titre : sm.d)}</td><td><button class="sm" onclick="SAdl('${esc(v.name)}','${esc(v.data)}')">📄 ${esc(v.name)}</button></td></tr>`;
   }),
 )}</div>`;
};
function SAattPrint(id) {
  const a = ELXE().atts.find((x) => x.id === id);
  if (!a) return;
  const w = window.open('', '_blank');
  w.document.write(`<html><head><title>Attestation ${esc(a.id)}</title></head>
 <body style="font-family:Georgia,serif;max-width:720px;margin:50px auto;color:#111;text-align:center">
 <div style="border:4px double #1d4ed8;padding:40px;border-radius:12px">
 <h1 style="margin:0">ATTESTATION DE SUIVI</h1><p style="letter-spacing:2px">E-LERNIX — plateforme d'apprentissage à distance</p>
 <p style="margin-top:26px">La plateforme atteste que</p><h2 style="margin:4px 0">${esc(a.nom)}</h2>
 <p>a suivi et validé l'intégralité du cours</p><h3 style="margin:4px 0">« ${esc(a.titre)} »</h3>
 <p>au sein de l'établissement <b>${esc(S.school)}</b> — année ${esc(S.year || '')}</p>
 <p>Moyenne obtenue : <b>${D(a.moy)}/${S.pedCfg.scale}</b> (${esc(S.pedCfg.formule || 'moyenne pondérée')})</p>
 <p style="margin-top:30px">Délivrée le ${new Date(a.at).toLocaleDateString('fr-FR')} — référence ${esc(a.id)}</p></div></body></html>`);
  w.document.close();
  w.print();
}

/* ---- questions de quiz multi-types (côté apprenant) ---- */
const SAqField = (q, qi) => {
  const ty = q.type || 'radio';
  let f = '';
  if (ty === 'radio')
    f = (q.c || [])
      .map(
        (ch) =>
          `<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="radio" name="qz${qi}" value="${ch.i}" style="width:auto"> ${esc(ch.t)}</label>`,
      )
      .join('');
  else if (ty === 'check')
    f = (q.c || [])
      .map(
        (ch) =>
          `<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" name="qz${qi}" value="${ch.i}" style="width:auto"> ${esc(ch.t)}</label>`,
      )
      .join('');
  else if (ty === 'short') f = `<input name="qz${qi}" placeholder="Votre réponse…">`;
  else
    f = `<textarea name="qz${qi}" placeholder="Rédigez votre réponse (2 à 10 lignes)…"></textarea>`;
  return `<div style="margin:12px 0"><b>${qi + 1}. ${esc(q.q)}</b> <span class="tag">${ty === 'radio' ? 'à sélectionner' : ty === 'check' ? 'à cocher' : ty === 'short' ? 'à écrire' : 'à rédiger'}</span><div style="margin-top:6px">${f}</div></div>`;
};
/* ---- bulletin de trimestre (apprenant) — imprimable ---- */
function SAbullPrint(per) {
  const w = meW(),
    st = elxStudent(),
    cats = ELXmoyCat(w, per);
  const perO = (S.pedCfg.periods || []).find((x) => x.id === per) || { nom: per };
  const bc = S.pedCfg.bullCats || [],
    sc = S.pedCfg.scale;
  const moyP =
    cats.length && cats.reduce((s, m) => s + m.coef, 0) > 0
      ? cats.reduce((s, m) => s + (m.moyMat || 0) * m.coef, 0) /
        cats.reduce((s, m) => s + m.coef, 0)
      : ELXmoy(w, per);
  const peers = st
    ? (S.students || [])
        .filter((x) => (x.classe || x.cl) === st.classe)
        .map((x) => ({ mat: x.mat, name: x.name, m: ELXmoy('el' + SEC + 'm' + x.mat, per) }))
        .filter((p) => p.m > 0)
        .sort((a, b) => b.m - a.m)
    : [];
  const rang = st && peers.length ? peers.findIndex((p) => p.mat === st.mat) + 1 : null;
  const wn = window.open('', '_blank');
  wn.document
    .write(`<html><head><meta charset="utf-8"><title>Bulletin — ${esc(perO.nom)}</title></head>
 <body style="font-family:Georgia,serif;max-width:780px;margin:40px auto;color:#101d3d">
 <div style="border:3px solid #1d4ed8;border-radius:12px;padding:26px">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1d4ed8;padding-bottom:10px;gap:10px">
   <div style="display:flex;gap:10px;align-items:center"><img src="${SALGO}" style="width:40px;height:40px;object-fit:contain"><div><h2 style="margin:0;color:#14307c">${esc(S.school)}</h2><div style="font-size:12px;color:#5b6b85">E-LERNIX — plateforme d'apprentissage à distance · année ${esc(S.year || '')}</div></div></div>
   <div style="text-align:right;font-size:13px">${st ? `<b>${esc(st.name)}</b><br>Matricule ${esc(st.mat)}<br>Classe ${esc(st.classe || st.cl || '—')}` : `<b>${esc(elxWhoName(w))}</b><br>Apprenant à distance`}</div></div>
  <h3 style="text-align:center;margin:16px 0 6px">BULLETIN DE NOTES — ${esc(perO.nom)}</h3>
  <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:10px">
   <tr style="background:#14307c;color:#fff"><th style="padding:6px;text-align:left">Matière</th>${bc.map((c) => `<th style="padding:6px">${esc(c.label)}</th>`).join('')}<th style="padding:6px">Moy. interro</th><th style="padding:6px">Moy. devoir</th><th style="padding:6px">Moyenne /${sc}</th><th style="padding:6px">Coef</th><th style="padding:6px">Points</th><th style="padding:6px;text-align:left">Appréciation</th></tr>
   ${
     cats
       .map((m) => {
         const ap = (S.apprs || {})[w + '|' + per + '|' + m.mat] || '';
         return `<tr><td style="padding:6px;border-bottom:1px solid #d7e1f5">${esc(m.mat)}</td>${bc.map((c) => `<td style="text-align:center;border-bottom:1px solid #d7e1f5">${m.c[c.id] != null ? D(m.c[c.id]) : '—'}</td>`).join('')}<td style="text-align:center;border-bottom:1px solid #d7e1f5">${m.moyI != null ? D(m.moyI) : '—'}</td><td style="text-align:center;border-bottom:1px solid #d7e1f5">${m.moyD != null ? D(m.moyD) : '—'}</td><td style="text-align:center;border-bottom:1px solid #d7e1f5"><b>${m.moyMat != null ? D(m.moyMat) : '—'}</b></td><td style="text-align:center;border-bottom:1px solid #d7e1f5">${m.coef}</td><td style="text-align:center;border-bottom:1px solid #d7e1f5">${m.moyMat != null ? D(m.moyMat * m.coef) : '—'}</td><td style="padding:6px;border-bottom:1px solid #d7e1f5;font-size:11.5px">${esc(ap)}</td></tr>`;
       })
       .join('') ||
     '<tr><td colspan="9" style="padding:10px;text-align:center;color:#5b6b85">Aucune note pour cette période.</td></tr>'
   }
  </table>
  <div style="display:flex;justify-content:space-between;margin-top:16px;font-size:15px">
  <div>Moyenne générale : <b style="color:#1d4ed8">${D(moyP)}/${sc}</b><br><span style="font-size:12px;color:#5b6b85">${esc(S.pedCfg.formule || '')} — moyenne interro à ${S.pedCfg.bullW.int || 50} % · devoirs à ${S.pedCfg.bullW.dev || 50} %</span></div>
  <div style="text-align:right">${SAmention(moyP)}<br>${rang ? `<span style="font-size:12px;color:#5b6b85">Rang : ${rang} / ${peers.length}</span>` : ''}</div></div>
  <div style="margin-top:14px;font-size:11px;color:#5b6b85">Bulletin généré par E-LERNIX le ${new Date().toLocaleDateString('fr-FR')} — document de suivi pédagogique ; seuls les bulletins archivés par l'administration font foi.</div>
 </div></body></html>`);
  wn.print();
}
/* ---- portail parents : suivi et résultats ---- */
function SApView() {
  const P = SA.parent;
  if (!P) return '<div class="cd">Suivi indisponible.</div>';
  const v = P.data;
  if (!v || v.err)
    return `<div class="cd"><b>${esc((v && v.err) || 'Code inconnu.')}</b><div style="margin-top:10px"><button onclick="SA.parent=null;SAr()">← Changer de code</button></div></div>`;
  const a = v.a;
  return `<div class="tabs2"><a onclick="SA.parent=null;SAr()">← Changer de code</a></div>
 <h1>Suivi et résultats — <span class="gr">${esc(a.nom)}</span></h1>
 <p class="mu">Code parents ${esc(a.par)} · identifiant élève ${esc(a.idn || '—')} · ${esc(a.cl || 'formation à distance')}</p>
 <div class="g4">${SAkpi(D(v.moy || 0) + '/' + S.pedCfg.scale, 'Moyenne générale')}${SAkpi(v.crs.length, 'Cours suivis')}${SAkpi(v.rates, 'Séances ratées')}${SAkpi(v.manq, 'Devoirs manqués')}</div>
 <div class="g2"><div class="cd"><h3>Cours et progression</h3>${v.crs.map((c) => `<div class="cd tight"><b>${esc(c.c.titre)}</b>${SApbar(c.pct)}<div class="mu">${c.pct} % ${c.fini ? '· <span class="badge ok">finalisé ✓</span>' : ''}</div></div>`).join('') || '<p class="mu">Aucun cours pour le moment.</p>'}</div>
 <div class="cd"><h3>Résultats par matière</h3>${v.moyennes.length ? v.moyennes.map((m) => `<div class="cd tight"><b>${esc(m.mat)}</b> — moyenne ${D(m.moy)}/${S.pedCfg.scale} <span class="mu">(coef ${m.coef}, ${m.n} note(s))</span></div>`).join('') : '<p class="mu">Aucune note encore publiée.</p>'}</div></div>
 <div class="g2"><div class="cd"><h3>Paiements</h3>${v.tx.length ? v.tx.map((t) => `<div class="cd tight">${esc(t.lib)} — ${F(t.montant)} ${SAbadge(t.statut || 'en attente')}</div>`).join('') : '<p class="mu">Aucun paiement enregistré.</p>'}</div>
 <div class="cd"><h3>Activité récente en ligne</h3>${v.act.map((a2) => `<div class="mu">${new Date(a2.at).toLocaleString('fr-FR')} — <b>${esc(a2.act)}</b> : ${esc((a2.det || '').slice(0, 60))}</div>`).join('') || '<p class="mu">—</p>'}</div></div>`;
}
