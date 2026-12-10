/* ÉTAPE 2 — Noyau : données et services (élèves, parents, professeurs, paie, messagerie). */

/* ================= Logique métier ================= */
/* Gabarit des documents officiels : en-tête école (logo, contacts) + titre/numéro, puis pied (signatures + empreinte LERNIX) */
function docShell(titre, num) {
  const st = S.site || {};
  return `<div class="doc"><div class="dh">${
    S.site && S.site.logo
      ? `<img src="${S.site.logo}" alt="">`
      : `<div style="width:58px;height:58px;border-radius:14px;background:#eaf4ec;color:#0a1d3d;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px;flex:0 0 auto;letter-spacing:1px">${esc(
          (
            (S.school || 'S')
              .split(/[\s’'-]+/)
              .filter((w) => w.length > 2)
              .map((w) => w[0])
              .slice(0, 2)
              .join('') || 'S'
          ).toUpperCase(),
        )}</div>`
  }<div style="flex:1;min-width:0"><h3>${esc(S.school)}</h3><small>${esc(st.slogan || '')}</small>${st.adr ? `<small>${esc(st.adr.split('\n')[0])}${st.tel ? ' · Tél. ' + esc(st.tel) : ''}${st.mail ? ' · ' + esc(st.mail) : ''}</small>` : st.tel ? `<small>Tél. ${esc(st.tel)}</small>` : ''}</div><div style="text-align:right;flex:0 0 auto"><b style="color:#0a1d3d;font-size:15px">${titre}</b><br><small>N° <b>${esc(num)}</b></small><br><small>Année scolaire ${esc(S.year)}</small></div></div><div class="dt">`;
}
function docFoot(sig1, sig2) {
  return `<div class="sign"><div>${sig1 || '&nbsp;'}</div><div>${sig2 || '&nbsp;'}</div></div></div><div class="df"><span>Document généré par LERNIX — plateforme de gestion scolaire</span><span>Émis le ${fd(today())} · ${esc(S.school)}</span></div>`;
}
const fee = (s) => {
    const f = S.fees[lvl(s.classe)];
    return f.insc + f.scol + f.ape;
  },
  paid = (s) =>
    S.pay
      .filter((p) => p.sid === s.id && CORE.includes(p.motif))
      .reduce((a, p) => a + p.montant, 0),
  bal = (s) => fee(s) - paid(s),
  past = () => S.ech.filter((d) => d <= today()),
  dueNow = (s) => {
    const f = S.fees[lvl(s.classe)];
    return f.insc + f.ape + (f.scol * past().length) / 3;
  },
  late = (s) => Math.max(0, dueNow(s) - paid(s)),
  nt = (s, m, p, t) => S.notes[[s.id, m, p, t].join('|')],
  mm = (s, m, p) => cnMoy(s, m, p),
  mg = (s, p) => {
    let t = 0,
      w = 0;
    (sbFor(s.classe) || []).forEach(([m, k]) => {
      const v = mm(s, m, p);
      if (v != null) {
        t += v * k;
        w += k;
      }
    });
    return w ? t / w : null;
  },
  rk = (s, p) => {
    const l = S.students
        .filter((x) => x.classe === s.classe)
        .map((x) => mg(x, p))
        .filter((x) => x != null)
        .sort((a, b) => b - a),
      v = mg(s, p);
    return v == null ? null : [l.indexOf(v) + 1, l.length];
  },
  apr = (v) =>
    v >= 16
      ? 'Très bien'
      : v >= 14
        ? 'Bien'
        : v >= 12
          ? 'Assez bien'
          : v >= 10
            ? 'Passable'
            : 'Insuffisant';
function alerts() {
  const A = [],
    t = today(),
    pi = PER.indexOf(S.per),
    X = examCls();
  S.students.forEach((s) => {
    const isX = X.has(s.classe),
      NC = isX ? 'Examens' : 'Notes';
    const l = late(s);
    if (l > 0) {
      const last = past().pop(),
        dd = last ? (new Date(t) - new Date(last)) / 864e5 : 0;
      A.push({
        k: s.id + 'F',
        s,
        cat: 'Contribution',
        sev: dd > 30 ? 2 : 1,
        msg:
          'Retard de paiement : ' + F(l) + (last ? ' (échéance du ' + fd(last) + ' dépassée)' : ''),
      });
    }
    const g = mg(s, S.per);
    if (g != null) {
      if (g < 10)
        A.push({
          k: s.id + 'N',
          s,
          cat: NC,
          sev: g < 8 ? 2 : 1,
          msg:
            (isX ? '[CLASSE D’EXAMEN] ' : '') +
            'Moyenne ' +
            S.per +
            ' : ' +
            D(g) +
            '/20, sous la moyenne',
        });
      const pg = pi > 0 ? mg(s, PER[pi - 1]) : null;
      if (pg != null && pg - g >= 2)
        A.push({
          k: s.id + 'B',
          s,
          cat: NC,
          sev: isX ? 2 : 1,
          msg: 'Baisse de ' + D(pg - g) + ' points depuis ' + PER[pi - 1],
        });
      const w = sbFor(s.classe)
        .filter(([m]) => {
          const v = mm(s, m, S.per);
          return v != null && v < 8;
        })
        .map((x) => x[0]);
      if (w.length)
        A.push({
          k: s.id + 'M',
          s,
          cat: NC,
          sev: isX && w.length >= 2 ? 2 : 1,
          msg: 'Matières en difficulté (moins de 8) : ' + w.join(', '),
        });
    }
    S.abs
      .filter((a) => a.sid === s.id && a.type === 'Absence' && !a.puni)
      .forEach((a) =>
        A.push({
          k: a.id + 'S',
          s,
          cat: 'Discipline',
          sev: (new Date(t) - new Date(a.date)) / 864e5 >= 2 ? 2 : 1,
          msg:
            'Absence au cours (' +
            (a.cours || 'non précisé') +
            ') du ' +
            fd(a.date) +
            ' : sanction non enregistrée',
          ab: a.id,
        }),
      );
    const n = S.abs.filter(
      (a) => a.sid === s.id && (new Date(t) - new Date(a.date)) / 864e5 <= 30,
    ).length;
    if (n >= 3)
      A.push({
        k: s.id + 'A',
        s,
        cat: 'Assiduité',
        sev: n >= 5 ? 2 : 1,
        msg: n + ' absences ou retards ces 30 derniers jours',
      });
  });
  return A.sort((a, b) => b.sev - a.sev);
}
const open = (A) => A.filter((a) => (S.suivi[a.k] || {}).st !== 'Résolu'),
  st = (k, v) => {
    S.suivi[k] = { st: v, date: today() };
    save();
    go();
  };
const aRow = (a) => {
  const u = S.suivi[a.k] || {},
    s = a.s,
    m =
      a.cat === 'Contribution'
        ? `Bonjour, concernant ${s.prenom} ${s.nom} (${s.classe}) : ${a.msg}. Merci de passer à l’économat. ${S.school}`
        : `Bonjour, le suivi de ${s.prenom} ${s.nom} (${s.classe}) signale : ${a.msg}. Merci de prendre contact avec l’école. ${S.school}`;
  return `<tr><td><span class="b b${a.sev}">${a.sev > 1 ? 'Urgent' : 'À suivre'}</span><td><button class="ln" onclick="fiche('${s.id}')">${esc(s.nom)} ${esc(s.prenom)}</button><br><small class="mu">${esc(s.classe)}</small><td>${a.cat}<td style="white-space:normal;min-width:200px">${esc(a.msg)}<td>${u.st || 'À traiter'}<td class="r"><a class="bt" target="_blank" rel="noopener" href="https://wa.me/${wa(s.tel)}?text=${encodeURIComponent(m)}">WhatsApp</a> <button onclick="st('${a.k}','En suivi')">Suivre</button> <button onclick="st('${a.k}','Résolu')">Résolu</button>${a.ab ? `<button class="p" onclick="puni('${a.ab}')">Puni</button>` : ''}</tr>`;
};
const aTable = (A) =>
  A.length
    ? `<div class="w"><table>${A.map(aRow).join('')}</table></div>`
    : '<p class="mu">Aucune alerte : tous les élèves sont à jour.</p>';
/* ================= État d’interface ================= */
let q = '',
  cf = '',
  fa = '',
  fst = '',
  nc = '',
  nm = '',
  np = '',
  curF = '',
  vd = today(),
  vp = '',
  vc = '',
  vm = '',
  vt = 'Absence',
  pmo = today().slice(0, 7),
  CTX = { pub: '' },
  newAcc = false,
  prePlan = 'decouverte';
const V = {};
/* ================= Vues publiques : landing et comptes ================= */
const sc = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};
/* Recherche réelle d'écoles depuis l'accueil + effets (compteurs, apparition) */
let LSQ = '';
const MQ = [
  'MTN MoMo',
  'Moov Money',
  'Orange Money',
  'Wave',
  'Airtel Money',
  'Virement bancaire',
  'Chèque & espèces',
  'WhatsApp parents',
  'Reçus imprimables',
  'Examens nationaux',
  'eresultats.bj',
  'Élèves & parents',
];
function lres() {
  const qq = LSQ.toLowerCase(),
    D = dirData(),
    L = D.filter(
      (d) =>
        !qq ||
        (
          d.name +
          ' ' +
          (d.sl || '') +
          ' ' +
          d.adr +
          ' ' +
          [...new Set(d.st.map((s) => s.classe))].join(' ')
        )
          .toLowerCase()
          .includes(qq),
    );
  return L.length
    ? `<div class="lres">${L.map((d) => {
        const cy = [...new Set(d.st.map((s) => lvl(s.classe)))].filter(Boolean),
          fl = [...new Set(d.st.map((s) => filOf(s.classe)).filter(Boolean))];
        return `<div class="lrc"><b>${esc(d.name)}</b><p class="mu">${d.adr ? esc(d.adr) + ' · ' : ''}${d.st.length} élève(s)${d.tel ? ' · ' + esc(d.tel) : ''}</p><p>${cy.map((c) => `<span class="chip2">${CYLBL[c]}</span>`).join('')}${fl.map((f) => `<span class="chip2" style="background:rgba(56,189,248,.14);color:#5eead4">${esc(f)}</span>`).join('')}</p><div class="row" style="margin:10px 0 0"><a class="lb2 p" href="#ecole-${d.id}">Voir l’école</a><a class="lb2" href="#ecole-${d.id}/inscrire">Inscrire</a><a class="lb2" href="#eleve-${d.id}">Suivi élève</a></div></div>`;
      }).join('')}</div>`
    : D.length
      ? `<p class="mu" style="text-align:center;padding:12px 0">Aucune école ne correspond à « ${esc(LSQ)} ». Essayez un autre mot-clé, ou ouvrez l’annuaire complet.</p>`
      : `<div class="lrc" style="text-align:center"><b>L’annuaire attend sa première école</b><p class="mu">Les établissements créés sur LERNIX apparaissent ici automatiquement avec leur page publique : présentation, frais, annonces et inscriptions en ligne. Votre école peut être la première !</p><a class="lb2 p" href="#creer">Créer l’espace de mon école</a></div>`;
}
function lsRender() {
  LSQ = ($('#lsq') || { value: LSQ }).value;
  const el = $('#lsres');
  if (el) el.innerHTML = lres();
}
function rvOn() {
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('vis');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll('.rv:not(.vis)').forEach((el) => io.observe(el));
  } else document.querySelectorAll('.rv:not(.vis)').forEach((el) => el.classList.add('vis'));
}
function runLandingFX() {
  lsRender();
  rvOn();
  document.querySelectorAll('[data-n]').forEach((el) => {
    const n = +el.dataset.n,
      s = el.dataset.s || '',
      t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1100),
        v = Math.round(n * (1 - Math.pow(1 - k, 3)));
      el.textContent = v + s;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
V.accueil = () => {
  const a = curAcc();
  return `<div class="land"><div class="aurora"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div><div class="lgrid"></div>
<section class="lhero"><img src="${LERNO}" alt="LERNIX" style="height:clamp(76px,12vw,124px);width:auto;display:block;margin:0 auto 12px" class="rv"><span class="chip rv">La plateforme scolaire pour l’Afrique — écoles, parents et élèves connectés</span><h1 class="rv">Toute votre école, vos résultats et vos inscriptions,<br><span class="grad">sur une seule plateforme.</span></h1><p class="sub rv">Annuaire des établissements, inscriptions en ligne, suivi par matricule, bulletins, vie scolaire et administration complète — multidevises (FCFA, Naira, Cedi…), Mobile Money, trimestres et examens nationaux (CEP · BEPC · BAC…).</p><div class="lcta rv">${a ? '<button class="lb p" onclick="location.hash=\'tab\'">Ouvrir mon espace</button>' : ''}<button class="lb p" onclick="sc('lsearch')">Trouver une école</button><button class="lb b" onclick="location.hash='eleve'">Suivi &amp; résultats</button>${a ? '' : '<button class="lb g" onclick="location.hash=\'creer\'">Créer un espace école</button>'}</div><div class="lsearch rv" id="lsearch"><div class="lsbar"><input id="lsq" placeholder="Rechercher une école : nom, ville, cycle ou filière…" oninput="lsRender()"><button class="lb p" onclick="lsRender()">Rechercher</button></div><div id="lsres"></div></div><div class="mq rv"><div class="mqt">${MQ.concat(
    MQ,
  )
    .map((x) => `<span>${x}</span>`)
    .join('')}</div></div></section>
<div class="stats lstats rv"><div><b data-n="4">0</b><span>cycles, de la maternelle au 2nd cycle</span></div><div><b data-n="9">0</b><span>séries et filières du lycée</span></div><div><b data-n="8">0</b><span>modules de gestion inclus</span></div><div><b data-n="9">0</b><span>modes de paiement suivis</span></div><div><b data-n="100" data-s=" %">0</b><span>données exportables</span></div></div>
<div class="lsec rv" id="cycles"><span class="kick">Cycles d’enseignement</span><h2 class="h2x">De la maternelle aux filières professionnelles</h2></div>
<div class="fg rv">${Object.keys(CN.cl || {})
    .map(
      (k) =>
        `<div class="fc0"><div class="ico">${ic({ Maternelle: 'blocks', Primaire: 'book', Collège: 'calc', Lycée: 'cap' }[k] || 'blocks')}</div><h3>${CYLBL[k] || k}</h3><p class="mu">${(CN.cl[k] || []).join(' · ')}</p>${k === 'Collège' ? '<p class="mu">Le secondaire se divise en deux parties : le 1er cycle (collège), puis le 2nd cycle (lycée).</p>' : ''}${k === 'Lycée' ? (natOf().sy === 'vérifié' ? '<p><b>2nd cycle :</b> séries générales (A1, A2, C, D, Sciences éco) et filières professionnelles — Industriel, Métiers d’art, Administratif, Informatique avancé… selon l’établissement.</p>' : '<p><b>2nd cycle :</b> séries et filières selon le système configuré — à définir dans Configuration de l’établissement si nécessaire.</p>') : ''}</div>`,
    )
    .join('')}</div>
<div class="lsec rv" id="fonctions"><span class="kick">Fonctionnalités</span><h2 class="h2x">Tout ce que LERNIX gère pour vous</h2></div>
<div class="fg rv">${[
    [
      'doc',
      'Inscriptions en ligne',
      'Les parents remplissent le dossier et paient les frais d’inscription par Mobile Money ; le secrétariat vérifie, valide, et l’élève est créé avec son matricule.',
    ],
    [
      'users',
      'Élèves et classes',
      'Maternelle, primaire, collège, lycée : matricules automatiques, recherche par nom, fiches complètes par élève.',
    ],
    [
      'wallet',
      'Contributions',
      'Suivi des versements par élève et par motif, reçus imprimables, échéances des tranches, retards calculés automatiquement.',
    ],
    [
      'chart',
      'Notes et bulletins',
      'Interrogations, devoirs, compositions ; moyennes pondérées par coefficient, rangs, appréciations, bulletins imprimables.',
    ],
    [
      'cal',
      'Vie scolaire',
      'Absences et retards déclarés chaque jour par les enseignants, sanctions suivies jusqu’à resolution, historique par élève.',
    ],
    [
      'bell',
      'Alertes automatiques',
      'Retards de paiement après chaque échéance, moyennes sous 10, absences répétées — avec relance WhatsApp au parent en un clic.',
    ],
    [
      'bag',
      'Personnel et salaires',
      'Salaires de base ou taux horaire pour les vacataires, retenues CNSS et impôt, avances, fiches de paie imprimables.',
    ],
    [
      'globe',
      'Page publique et annuaire',
      'Votre page publique rejoint l’annuaire LERNIX : les parents vous trouvent, consultent vos annonces et vos résultats, et inscrivent leurs enfants en ligne.',
    ],
  ]
    .map(
      ([i, t, d]) =>
        `<div class="fc0"><div class="ico">${ic(i)}</div><h3>${t}</h3><p class="mu" style="margin:6px 0 0">${d}</p></div>`,
    )
    .join('')}</div>
<div class="lsec rv" id="ecoles"><span class="kick">Annuaire national</span><h2 class="h2x">Les écoles réunies au même endroit</h2></div>
<div class="cd lpanel rv"><div style="flex:1;min-width:260px"><b>Recherchez et inscrivez-vous sans vous déplacer.</b> <span class="mu">Parcourez l’annuaire des établissements par nom, ville, cycle ou filière ; ouvrez la page publique de l’école, consultez ses annonces et ses résultats, puis inscrivez votre enfant en ligne — le tout depuis LERNIX.</span></div><a class="lb2 p" href="#ecoles">Ouvrir l’annuaire</a></div>
<div class="lsec rv" id="resultats"><span class="kick">Élèves & parents</span><h2 class="h2x">Résultats et suivi scolaire, pour tout le monde</h2></div>
<div class="fg rv"><div class="fc0"><div class="ico">${ic('id')}</div><h3>Suivi par numéro de matricule</h3><p class="mu">Chaque élève possède un matricule unique attribué par son établissement. Élève ou parent, entrez ce numéro et accédez à tout ce qui le concerne : notes, moyennes, rang, bulletins, contributions, absences et annonces de l’école.</p><button class="p" onclick="location.hash='eleve'">Consulter avec un matricule</button></div><div class="fc0"><div class="ico">${ic('bank')}</div><h3>Résultats des examens officiels</h3><p class="mu">Vérifiez les résultats des examens nationaux (CEP, BEPC, BAC…) sur les portails officiels de chaque pays, directement depuis LERNIX.</p><div class="row" style="margin:8px 0 0"><select id="portal">${PORTALS.map((p) => `<option value="${p.u}">${p.p} — ${p.n} (${p.ex})</option>`).join('')}</select><button class="p" onclick="goPortal()">Ouvrir le portail</button></div></div><div class="fc0"><div class="ico">${ic('globe')}</div><h3>S’inscrire avec EducMaster</h3><p class="mu">Vous êtes dans un autre pays d’Afrique francophone ? Inscrivez-vous via le portail officiel EducMaster (enseignement maternel, primaire et secondaire) et consultez vos résultats d’examens nationaux via eRésultats.</p><a class="bt p" style="text-align:center" target="_blank" rel="noopener" href="${EDUM}">Ouvrir EducMaster</a></div></div>
<div class="lsec rv" id="apercu"><span class="kick">Avant / Après</span><h2 class="h2x">Votre secrétariat, transformé</h2></div>
<div class="cmp rv"><div class="c0 avant"><h3 style="color:#a3281b;margin:0 0 8px">Aujourd’hui, sans outil</h3><ul><li>Registres papier et reçus manuscrits difficiles à retrouver</li><li>Impossible de savoir en un coup d’œil qui doit quoi</li><li>Parents informés des retards seulement en réunion</li><li>Moyennes et rangs recalculés à la main, bulletin par bulletin</li><li>Absences notées dans des cahiers, sanctions oubliées</li><li>Pas de page web pour recevoir les inscriptions</li></ul></div><div class="c0 apres"><h3 style="color:#0e2a66;margin:0 0 8px">Avec LERNIX</h3><ul><li>Chaque versement enregistré, reçu imprimable en un clic</li><li>Soldes, retards et échéances calculés automatiquement</li><li>Alerte dès l’échéance + relance WhatsApp au parent</li><li>Moyennes pondérées, rangs et bulletins automatiques</li><li>Absences déclarées chaque jour, sanctions suivies jusqu’à resolution</li><li>Page publique avec annonces, images et résultats d’examens</li></ul></div></div>
<div class="lsec rv"><span class="kick">Démarrage</span><h2 class="h2x">Comment ça marche</h2></div>
<div class="fg rv">${[
    [
      '1',
      'Créez votre espace',
      'Nom de l’école, e-mail, mot de passe : deux minutes, utilisation gratuite — la commission de 1,5 % par transaction est la seule condition.',
    ],
    [
      '2',
      'Configurez et ajoutez',
      'Frais par niveau, échéances, matières et coefficients, puis vos élèves — un à un, ou via les dossiers d’inscription envoyés par les parents.',
    ],
    [
      '3',
      'Exploitez au quotidien',
      'Inscriptions, versements, notes, absences, alertes… et votre page publique en ligne pour recevoir les dossiers.',
    ],
  ]
    .map(
      ([n, t, d]) =>
        `<div class="fc0"><div class="big">${n}</div><h3>${t}</h3><p class="mu" style="margin:6px 0 0">${d}</p></div>`,
    )
    .join('')}</div>
<div class="lsec rv" id="tarifs"><span class="kick">Tarifs</span><h2 class="h2x">Gratuit pour les écoles — commission de 1,5 % par transaction</h2></div>
<div class="pl rv"><div class="pc hi"><span class="b b1" style="align-self:flex-start">Modèle unique</span><div class="np">Gratuit — toutes les fonctionnalités</div><div class="px">0 FCFA <span class="mu" style="font-size:13px;font-weight:400">— sans abonnement ni activation</span></div><ul><li>Élèves, inscriptions en ligne, versements et reçus, notes et bulletins</li><li>Personnel, paie, annonces, page publique et chat d’assistance</li><li>Aucune limite d’élèves, aucune carte bancaire, usage jamais bloqué</li><li>Condition unique : commission de 1,5 % sur chaque transaction de scolarité enregistrée (ex. 45 000 FCFA versés → 675 FCFA de commission)</li></ul><button onclick="location.hash='creer'">Créer l’espace de mon école</button></div></div>
<p class="mu">Chaque établissement utilise LERNIX gratuitement : toutes les fonctionnalités sont débloquées, sans limite d’élèves et sans carte bancaire. La condition unique : la plateforme perçoit une commission de 1,5 % sur chaque transaction de scolarité enregistrée — l’usage n’est jamais bloqué. Une école = un espace.</p>
<div class="lsec rv" id="faq"><span class="kick">FAQ</span><h2 class="h2x">Questions fréquentes</h2></div>
<div class="cd rv"><details><summary>Combien coûte LERNIX ?</summary><p>LERNIX est gratuit : toutes les fonctionnalités, sans limite d’élèves et sans carte bancaire. La condition unique est une commission de 1,5 % sur chaque transaction de scolarité enregistrée (ex. 45 000 FCFA versés → 675 FCFA de commission), réglée à l’administration LERNIX par Mobile Money ou virement. L’usage n’est jamais bloqué.</p></details><details><summary>Comment les parents s’inscrivent-ils ?</summary><p>Votre page publique (menu « Site public ») présente l’école, les frais et le formulaire d’inscription. Le parent paie les frais d’inscription par Mobile Money, envoie son dossier par WhatsApp avec le numéro de transaction ; vous vérifiez, vous validez, l’élève est créé.</p></details><details><summary>La plateforme encaisse-t-elle l’argent de la scolarité ?</summary><p>Non. Les paiements restent entre votre établissement et les parents : Mobile Money, banque ou économat. LERNIX enregistre chaque versement pour contrôler la situation de chaque élève, calculer les retards et éditer les reçus, et calcule automatiquement la commission de 1,5 % due à la plateforme sur chaque transaction.</p></details><details><summary>Puis-je exporter mes données ?</summary><p>Oui. Dans Paramètres → Sauvegarde, générez une sauvegarde texte, copiez-la ou téléchargez-la en fichier JSON, et restaurez-la quand vous voulez — y compris sur un autre ordinateur.</p></details><details><summary>Combien d’écoles par compte ?</summary><p>Un compte gère un complexe scolaire. Pour un groupe scolaire multi-sites, la gestion multi-écoles est en préparation dans le plan Premium.</p></details><details><summary>Comment les élèves et les parents suivent-ils les résultats ?</summary><p>Chaque élève reçoit un matricule unique. Dans l’espace « Élèves & parents », entrez le matricule et le nom de l’établissement : notes, moyennes, rang, bulletins, contributions et absences s’affichent. Les résultats des examens officiels (CEP, BEPC, BAC) restent consultables sur le portail national, comme eresultats.bj au Bénin, men-deco.org en Côte d’Ivoire ou officedubac.sn au Sénégal.</p></details><details><summary>Comment le secondaire est-il organisé ?</summary><p>En deux cycles : le 1er cycle (collège, de la 6e à la 3e) et le 2nd cycle (lycée), qui couvre les séries générales (A1, A2, C, D, Sciences éco) et les filières professionnelles : Industriel, Métiers d’art, Administratif, Informatique avancé et d’autres selon l’établissement.</p></details><details><summary>Comment les parents paient-ils les frais d’inscription ?</summary><p>Depuis la page publique de l’école : par Mobile Money (MTN MoMo, Moov Money, Orange Money, Wave) avec le numéro de transaction, par le lien de paiement en ligne proposé par l’école, ou directement au secrétariat.</p></details></div>
<div class="lctaf rv"><h2>Prêt à rejoindre LERNIX ?</h2><p>Établissement : créez votre espace en deux minutes — c’est gratuit, toutes fonctions débloquées ; la commission de 1,5 % sur chaque transaction de scolarité enregistrée est la seule condition. Parent ou élève : trouvez votre école et suivez vos résultats avec votre matricule.</p><button class="lb g" onclick="location.hash='creer'">Créer l’espace de mon école</button> <button class="lb" onclick="location.hash='ecoles'">Trouver une école</button></div>
<footer class="ft" style="padding:22px 16px;margin-top:26px"><div class="ftg"><div><h4>LERNIX</h4><span>La plateforme scolaire qui connecte les établissements, les parents et les élèves : annuaire, inscriptions en ligne, suivi par matricule, administration complète.</span></div><div><h4>Explorer</h4><a href="#ecoles">Annuaire des écoles</a><a href="#eleve">Espace élèves & parents</a><a href="#resultats">Résultats officiels</a><a onclick="sc('fonctions')">Fonctionnalités</a></div><div><h4>Établissements</h4><a onclick="sc('tarifs')">Tarifs</a><a onclick="sc('apercu')">Avant / Après</a><a href="#creer">Créer un espace</a><a href="#connexion">Connexion</a><a onclick="sc('faq')">FAQ</a></div><div><h4>Afrique &amp; au-delà</h4><span>Multidevises : FCFA, Naira, Cedi…</span><span>Trimestres et cycles officiels</span><span>Examens nationaux</span><a href="https://eresultats.bj" target="_blank" rel="noopener">eresultats.bj — résultats officiels</a></div></div><div class="tflag" style="margin:14px auto 10px;max-width:220px"></div>© ${new Date().getFullYear()} LERNIX · Écoles, parents et élèves connectés<p style="margin:10px auto 0;max-width:580px;opacity:.92">LERNIX est conçue par <b>HOUEDJISSI Judes</b>, jeune développeur africain né à Cotonou, au Bénin.</p></footer></div>`;
};
function choosePlan(k) {
  if (curAcc()) {
    location.hash = 'abonnement';
  } else {
    prePlan = k;
    location.hash = 'creer';
  }
}
/* ===== Parcours de création : profil national ===== */
const NATPE = [
  'Maternelle',
  'Primaire',
  'Collège d’enseignement général',
  'Lycée',
  'Lycée technique',
  'Complexe scolaire (maternelle à lycée)',
  'Centre de formation professionnelle',
  'Autre',
];
const natSyOpts = (d) =>
  ['std', 'aut']
    .map(
      (k) =>
        `<option value="${k}" ${k === 'std' ? 'selected' : ''}>${k === 'std' ? 'Système standard LERNIX — profil ' + (d.sy || 'à vérifier') : SYSL[k]}</option>`,
    )
    .join('');
const natLgOpts = (d) =>
  d.lg
    .concat(Object.keys(LANGS).filter((x) => !d.lg.includes(x)))
    .map((l) => `<option value="${l}" ${l === d.lg[0] ? 'selected' : ''}>${LANGS[l] || l}</option>`)
    .join('');
const natStatTxt = (d) =>
  d.n +
  ' — système : ' +
  (d.sy === 'vérifié'
    ? 'nomenclature vérifiée'
    : '« à vérifier » : la structure standard LERNIX est proposée, à ajuster dans votre Configuration') +
  ' · examens : ' +
  d.exs +
  (d.ex && Object.keys(d.ex).length ? ' — ' + Object.values(d.ex).join(' · ') : '') +
  ' · modes de paiement proposés : ' +
  d.mp.slice(0, 5).join(', ') +
  (d.mp.length > 5 ? '…' : '');
function natFill() {
  const iso = ($('#npc') && $('#npc').value) || 'BJ',
    d = NATS[iso] || NATS.BJ;
  if ($('#nsy')) $('#nsy').innerHTML = natSyOpts(d);
  if ($('#nlg')) $('#nlg').innerHTML = natLgOpts(d);
  if ($('#ndv')) $('#ndv').value = d.dv;
  if ($('#nstat')) $('#nstat').textContent = natStatTxt(d);
}
const natForm = () => {
  const opts = Object.entries(NATS)
      .sort((a, b) => a[1].n.localeCompare(b[1].n))
      .map(([k, v]) => `<option value="${k}" ${k === 'BJ' ? 'selected' : ''}>${v.n}</option>`)
      .join(''),
    d = NATS.BJ;
  return `<label>Pays d’implantation<select id="npc" onchange="natFill()">${opts}</select></label><div class="row"><label>Ville / adresse<input id="nvc" placeholder="Ex. Abomey-Calavi, Fidjrossè"></label><label>Type d’établissement<select id="ntp">${NATPE.map((x) => `<option>${x}</option>`).join('')}</select></label></div><div class="row"><label>Système éducatif<select id="nsy">${natSyOpts(d)}</select></label><label>Langue principale de gestion<select id="nlg">${natLgOpts(d)}</select></label><label>Devise<input id="ndv" value="${d.dv}"></label></div><label>Année scolaire en cours<input id="nyr" value="2026-2027" placeholder="Ex. 2026-2027"></label><p class="mu" id="nstat">${natStatTxt(d)}</p>`;
};
function applyNat(o) {
  const d = NATS[o.iso] || NATS.BJ;
  S.nat = {
    iso: o.iso,
    sys: o.sys || 'std',
    st: o.sys === 'std' || !o.sys ? d.sy || 'à vérifier' : 'à configurer',
  };
  if (o.yr && /^\d{4}-\d{4}$/.test(o.yr)) S.year = o.yr;
  S.devise = o.dv || d.dv;
  CUR = S.devise;
  S.conf.gen = { ville: o.ville || '', type: o.tp || '', lang: o.lg || (d.lg && d.lg[0]) || 'fr' };
  S.conf.mp = d.mp.slice();
  S.conf.exams = d.ex ? JSON.parse(JSON.stringify(d.ex)) : {};
  if (o.iso !== 'BJ')
    S.fees = {
      Maternelle: { insc: 0, scol: 0, ape: 0 },
      Primaire: { insc: 0, scol: 0, ape: 0 },
      Collège: { insc: 0, scol: 0, ape: 0 },
      Lycée: { insc: 0, scol: 0, ape: 0 },
    };
  S.conflog.unshift({
    dt: today(),
    yr: S.year,
    p: 'profil national',
    note:
      o.iso +
      ' — ' +
      d.n +
      ' · ' +
      SYSL[o.sys || 'std'] +
      ' — système : ' +
      S.nat.st +
      ' — devise : ' +
      S.devise,
    v: '',
  });
  cnRebuild();
  sync();
}
V.creer = () =>
  `<div class="auth"><h2>Créer votre espace</h2><p class="mu">Utilisez LERNIX gratuitement : toutes les fonctionnalités sont débloquées, sans limite d’élèves et sans carte bancaire. La condition unique : la plateforme perçoit une commission de 1,5 % sur chaque transaction de scolarité enregistrée (inscriptions et versements). Une école par espace. Vos données restent dans ce navigateur et sont exportables à tout moment.</p><label>Nom du complexe scolaire<input id="cn"></label><label>E-mail de l’administrateur<input id="ce" type="email"></label>${natForm()}<div class="row"><label>Mot de passe (6 caractères minimum)${PW('cp')}</label><label>Confirmer le mot de passe${PW('cp2')}</label></div><label style="color:var(--tx);display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="cc" style="width:auto;margin-top:3px"> J’accepte que les données de mon école soient conservées dans cet espace, et je comprends que l’utilisation est gratuite moyennant une commission de 1,5 % sur chaque transaction de scolarité enregistrée.</label><p id="cer" class="d"></p><button class="p" style="width:100%" onclick="signup()">Créer mon espace</button><p class="mu" style="text-align:center">Déjà un compte ? <a href="#connexion">Se connecter</a></p></div>`;
function signup() {
  const g = (i) => $('#' + i).value.trim(),
    n = g('cn'),
    e = g('ce').toLowerCase(),
    p = $('#cp').value,
    p2 = $('#cp2').value;
  if (!n) {
    $('#cer').textContent = 'Indiquez le nom du complexe scolaire.';
    return;
  }
  if (!NATS[$('#npc').value]) {
    $('#cer').textContent = 'Choisissez le pays d’implantation de l’établissement.';
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) {
    $('#cer').textContent = 'E-mail invalide.';
    return;
  }
  if (p.length < 6) {
    $('#cer').textContent = 'Mot de passe trop court (6 caractères minimum).';
    return;
  }
  if (p !== p2) {
    $('#cer').textContent = 'Les deux mots de passe ne correspondent pas.';
    return;
  }
  if (!$('#cc').checked) {
    $('#cer').textContent = 'Cochez la case pour continuer.';
    return;
  }
  if (accs.some((a) => a.email === e)) {
    $('#cer').textContent = 'Un compte existe déjà avec cet e-mail. Connectez-vous.';
    return;
  }
  const a = {
    id: 'a' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10),
    school: n,
    email: e,
    ph: hsh(p),
    plan: 'decouverte',
    created: today(),
    trialEnd: addD(today(), 30),
    billing: [],
    ver: false,
  };
  accs.push(a);
  pAccs();
  blank(a);
  applyNat({
    iso: $('#npc').value,
    sys: $('#nsy') ? $('#nsy').value : 'std',
    ville: $('#nvc') ? $('#nvc').value.trim() : '',
    tp: $('#ntp') ? $('#ntp').value : '',
    lg: $('#nlg') ? $('#nlg').value : 'fr',
    dv: $('#ndv') ? $('#ndv').value.trim() : '',
    yr: $('#nyr') ? $('#nyr').value.trim() : '',
  });
  localStorage.setItem(dkey(a.id), JSON.stringify(S));
  lg(
    'école',
    'création',
    'Espace créé : ' + n + ' (' + e + ') — en attente de vérification de l’e-mail',
    n,
  );
  VCP = { kind: 'ec', uid: a.id, mail: e, nom: n, mode: 'crea' };
  vcdIssue();
  location.hash = 'vcode';
}
V.connexion =
  () => `<div class="auth"><div class="row" style="justify-content:center;gap:10px;margin-bottom:8px"><button id="cmec" class="p" onclick="connMode('ec')">Espace école</button><button id="cmpr" onclick="connMode('pr')">Espace professeur</button><button id="cmpa" onclick="connMode('pa')">Espace parent</button></div>
<div id="cxec"><h2>Connexion école</h2><label>E-mail<input id="le" type="email"></label><label>Mot de passe${PW('lp', null, "if(event.key==='Enter')login()")}</label><p id="ler" class="d"></p><button class="p" style="width:100%" onclick="login()">Se connecter</button><p class="mu" style="text-align:center">Pas encore d’espace ? <a href="#creer">Créer un compte</a> · <a href="#recup">Mot de passe oublié</a></p></div>
<div id="cxpr" style="display:none"><h2>Connexion professeur</h2><label>E-mail, identifiant ou matricule professeur<input id="pqu" placeholder="Ex. PRO26-0001, monpseudo ou nom@ecole.bj"></label><label>Mot de passe${PW('ppq', null, "if(event.key==='Enter')profLogin()")}</label><p id="per2" class="d"></p><button class="p" style="width:100%" onclick="profLogin()">Se connecter</button><p class="mu" style="text-align:center">Pas encore de compte ? <a href="#pcreer">Créer mon compte professeur</a> · <a href="#recup">Coordonnées oubliées</a></p></div><div id="cxpr2" style="display:none"></div><div id="cxpa" style="display:none"><h2>Espace parent</h2><label>Adresse e-mail du parent<input id="ple" type="email"></label><label>Mot de passe${PW('plp', null, "if(event.key==='Enter')parentLogin()")}</label><p id="pler" class="d"></p><button class="p" style="width:100%" onclick="parentLogin()">Se connecter</button><h3 style="margin-top:16px">Première fois ? Inscription avec un code d’association</h3><p class="mu">L’école de votre enfant vous a remis un code d’association (voir l’invitation). Renseignez d’abord votre e-mail et votre téléphone ci-dessous : ils identifient votre compte parent.</p><label>Code d’association<input id="prc" placeholder="Ex. LN-4821" style="text-transform:uppercase"></label><label>Nom<input id="prn"></label><label>Prénom<input id="prp"></label><label>Téléphone (WhatsApp)<input id="prt" placeholder="+229 01 97 …"></label><label>Mot de passe (6 caractères minimum)${PW('prpw', null)}</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="prcwa" checked><span>J’accepte de recevoir des messages WhatsApp de l’établissement de mon enfant</span></label><p id="prer" class="d"></p><button class="pbt" style="width:100%" onclick="parentReg()">Créer mon compte parent</button></div></div>`;
function connMode(t) {
  if (typeof profLoginBack === 'function') profLoginBack();
  $('#cxec').style.display = t === 'ec' ? '' : 'none';
  $('#cxpr').style.display = t === 'pr' ? '' : 'none';
  $('#cxpa').style.display = t === 'pa' ? '' : 'none';
  $('#cmec').className = t === 'ec' ? 'p' : '';
  $('#cmpr').className = t === 'pr' ? 'p' : '';
  $('#cmpa').className = t === 'pa' ? 'p' : '';
}
function profLogin() {
  const q = $('#pqu').value.trim(),
    p = $('#ppq').value;
  if (!q || !p) {
    $('#per2').textContent =
      'Renseignez votre e-mail (ou votre identifiant/matricule) et votre mot de passe.';
    return;
  }
  for (const a of accs) {
    if (a.dis) continue;
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(a.id)));
    } catch (e) {}
    const t = ((j && j.staff) || []).find(
      (x) =>
        x.login &&
        x.login.ph &&
        !x.login.off &&
        (x.login.em === q.toLowerCase() ||
          (x.pid || '').toUpperCase() === q.toUpperCase() ||
          (x.login.ui || '').toLowerCase() === q.toLowerCase()),
    );
    if (t && t.login.ph === hsh(p)) {
      if (!t.login.ver) {
        VCP = {
          kind: 'pr',
          ec: a.id,
          uid: t.id,
          mail: t.login.em || t.email || a.email,
          nom: t.nom + ' ' + t.prenom,
          mode: 'login',
        };
        vcdIssue();
        location.hash = 'vcode';
        return;
      }
      PLI = { ec: a.id, tid: t.id };
      $('#cxpr').style.display = 'none';
      const p2 = $('#cxpr2');
      p2.style.display = 'block';
      p2.innerHTML = `<h2>Vérification d’identité</h2><p class="mu">Vos identifiants sont confirmés, ${esc(t.prenom || '')} ${esc(t.nom)}. Dernière étape de sécurité : saisissez votre <b>numéro de professeur</b> (remis à l’enrôlement).</p><label>Numéro de professeur<input id="pqp2" placeholder="Ex. ${esc(t.pid || 'PRO26-0001')}" style="text-transform:uppercase"></label><p id="per3" class="d"></p><button class="p" style="width:100%" onclick="profLogin2()">Vérifier et entrer</button><p class="mu" style="text-align:center"><a onclick="profLoginBack()">← Retour à la connexion</a></p>`;
      const e = $('#pqp2');
      if (e) e.focus();
      return;
    }
  }
  $('#per2').textContent =
    'Compte professeur introuvable : vérifiez votre e-mail, votre identifiant ou votre matricule, et votre mot de passe.';
}
function profLogin2() {
  if (!PLI) {
    location.hash = 'connexion';
    return;
  }
  const q = $('#pqp2') ? $('#pqp2').value.trim().toUpperCase() : '';
  if (!q) {
    $('#per3').textContent =
      'Saisissez votre numéro de professeur (il vous a été remis à l’enrôlement).';
    return;
  }
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(PLI.ec)));
  } catch (e) {}
  const t = ((j && j.staff) || []).find((x) => x.id === PLI.tid);
  if (!t) {
    PLI = null;
    profLoginBack();
    return;
  }
  if ((t.pid || '').toUpperCase() !== q) {
    $('#per3').textContent =
      'Numéro de professeur incorrect : ce numéro ne correspond pas à votre compte.';
    return;
  }
  const a = accs.find((x) => x.id === PLI.ec);
  PSESSet({ ec: PLI.ec, pid: t.id });
  SEC = PLI.ec;
  PLI = null;
  profLoginBack();
  lg(
    'système',
    'connexion prof',
    'Connexion professeur vérifiée par n° prof — ' + t.nom + ' ' + t.prenom + ' (' + t.pid + ')',
    a ? a.school : '',
    t.id,
  );
  location.hash = 'proftab';
}
function profLoginBack() {
  PLI = null;
  const p2 = $('#cxpr2');
  if (p2) {
    p2.style.display = 'none';
    p2.innerHTML = '';
  }
  const p1 = $('#cxpr');
  if (p1) p1.style.display = 'block';
  const e = $('#per2');
  if (e) e.textContent = '';
}
let PLI = null;

function parentLogin() {
  const e = $('#ple').value.trim().toLowerCase(),
    p = $('#plp').value,
    err = $('#pler');
  err.className = 'd';
  err.textContent = '';
  if (!e || !p) {
    err.textContent = 'Renseignez votre adresse e-mail et votre mot de passe.';
    return;
  }
  const ms = parentMemberships(e);
  if (!ms.length) {
    err.textContent = 'Aucun compte parent n’est associé à cette adresse e-mail.';
    return;
  }
  let ok = false;
  ms.forEach((m) => {
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(m.ec)));
    } catch (x) {}
    const par = ((j && j.parents) || []).find(
      (x) =>
        String(x.email || '')
          .trim()
          .toLowerCase() === e,
    );
    if (par && par.pw === hsh(p)) ok = true;
  });
  if (!ok) {
    err.textContent = 'Mot de passe incorrect.';
    return;
  }
  ses = '';
  localStorage.removeItem(SESK);
  PSESSet(null);
  PKSSet({ mail: e, idx: 0, sel: {} });
  lg('système', 'connexion parent', 'Connexion espace parent — ' + e, 'Plateforme');
  location.hash = 'par';
  go();
}
function parentReg() {
  const code = $('#prc').value.trim().toUpperCase(),
    n = $('#prn').value.trim(),
    pr = $('#prp').value.trim(),
    tl = $('#prt').value.trim(),
    pw = $('#prpw').value;
  const err = $('#prer');
  err.className = 'd';
  err.textContent = '';
  if (!code || !n || !pr || !tl || !pw) {
    err.textContent =
      'Renseignez le code d’association, votre nom, prénom, téléphone et mot de passe.';
    return;
  }
  if (pw.length < 6) {
    err.textContent = 'Le mot de passe doit contenir au moins 6 caractères.';
    return;
  }
  const mail = $('#ple').value.trim().toLowerCase();
  if (!/.+@.+\..+/.test(mail)) {
    err.textContent =
      'Renseignez d’abord votre adresse e-mail dans le champ du haut (elle identifie votre compte parent).';
    return;
  }
  let found = null,
    fec = null;
  for (const a of accs) {
    if (a.dis) continue;
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(a.id)));
    } catch (x) {}
    if (!j || !j.students) continue;
    const cs = (j.parCodes || []).find(
      (c) =>
        c.code === code && (!c.exp || c.exp >= today()) && (c.usedBy || []).length < (c.max || 1),
    );
    if (cs) {
      found = cs;
      fec = a.id;
      break;
    }
  }
  if (!found) {
    err.textContent =
      'Code d’association invalide, expiré ou déjà utilisé au maximum. Demandez un nouveau code à l’école de votre enfant.';
    return;
  }
  let j0 = null;
  try {
    j0 = JSON.parse(localStorage.getItem(dkey(fec)));
  } catch (x) {}
  if (!j0) j0 = {};
  if (
    (j0.parents || []).some(
      (x) =>
        String(x.email || '')
          .trim()
          .toLowerCase() === mail,
    )
  ) {
    err.textContent =
      'Un compte parent existe déjà avec cette adresse dans cet établissement : connectez-vous directement.';
    return;
  }
  const stu = (j0.students || []).find((s) => s.id === found.sid);
  const par = {
    id: 'p' + Date.now().toString(36),
    nom: n,
    prenom: pr,
    email: mail,
    tel: tl,
    pw: hsh(pw),
    children: [{ sid: found.sid, rel: 'Parent' }],
    consent: { wa: !!$('#prcwa').checked },
    pref: { push: 0, wa: 1, email: 1, types: {} },
    created: today(),
    hist: [
      {
        dt: today(),
        act: 'création du compte',
        det:
          'Inscription avec le code ' +
          code +
          ' — élève associé : ' +
          (stu ? stu.prenom + ' ' + stu.nom : found.sid),
      },
    ],
  };
  j0.parents = (j0.parents || []).concat([par]);
  const cj0 = (j0.parCodes || []).find((c) => c.code === code);
  if (cj0) cj0.usedBy = (cj0.usedBy || []).concat([{ dt: today(), mail: mail }]);
  try {
    localStorage.setItem(dkey(fec), JSON.stringify(j0));
  } catch (x) {}
  lg(
    'système',
    'parent',
    'Compte parent créé — ' + mail + ' (enfant : ' + (stu ? stu.prenom + ' ' + stu.nom : '—') + ')',
    j0.school,
  );
  ses = '';
  localStorage.removeItem(SESK);
  PSESSet(null);
  PKSSet({ mail: mail, idx: 0, sel: {} });
  alertDlg(
    'Compte parent créé',
    'Bienvenue sur LERNIX ! Votre espace parent est prêt. Pour suivre un autre enfant, demandez son code d’association à son établissement.',
  );
  location.hash = 'par';
  go();
}
/* ================= Vérification e-mail par code à 6 chiffres (Brevo) + récupération de compte ================= */
let VCP = null,
  RCP = null;
const maskEm = (e) => {
  e = e || '';
  const i = e.indexOf('@');
  return i < 0 ? '…' : e.slice(0, Math.max(1, Math.min(3, i - 1))) + '***' + e.slice(i);
};
function vcdIssue() {
  if (!VCP) return;
  const code = genCode(),
    entry = {
      id: VCP.kind + '|' + VCP.uid,
      code,
      mail: VCP.mail,
      nom: VCP.nom,
      mode: VCP.mode,
      exp: Date.now() + 30 * 60000,
      tries: 0,
      last: Date.now(),
    };
  VCDSave(
    VCD()
      .filter((x) => x.id !== entry.id)
      .concat([entry]),
  );
  const st = $('#vcst'),
    hl = $('#vchlo');
  if (st) st.textContent = 'Envoi de votre code par e-mail à ' + VCP.mail + '…';
  brevoSend(
    VCP.mail,
    'Code LERNIX — ' + (VCP.nom || 'vérification'),
    VCDTPL(VCP.nom, code, VCP.mode),
    'Code LERNIX : ' + code + ' (valable 30 minutes)',
  ).then((r) => {
    const L2 = VCD(),
      e2 = L2.find((x) => x.id === entry.id);
    if (e2) {
      e2.send = !!r.ok;
      VCDSave(L2);
    }
    if (!VCP) return;
    const st2 = $('#vcst'),
      hl2 = $('#vchlo');
    if (r.ok) {
      lg(
        'système',
        'code envoyé',
        'Code de vérification (' + VCP.mode + ') envoyé à ' + VCP.mail,
        VCP.nom,
      );
      if (st2) {
        st2.className = 'ok';
        st2.textContent = 'E-mail envoyé à ' + VCP.mail + ' : saisissez le code à 6 chiffres reçu.';
      }
    } else {
      lg(
        'système',
        'code hors-ligne',
        'Envoi e-mail impossible (' +
          ((r.j && r.j.message) || r.code || r.err || 'erreur') +
          ') — code affiché hors-ligne pour ' +
          VCP.mail,
        VCP.nom,
      );
      if (st2) {
        st2.className = 'mu';
        st2.textContent =
          'L’e-mail n’a pas pu être envoyé (clé Brevo refusée ou réseau indisponible). Voici votre code ci-dessous.';
      }
      if (hl2) {
        hl2.style.display = '';
        hl2.innerHTML =
          'Mode hors-ligne — votre code de vérification : <b style="font-size:22px;letter-spacing:6px">' +
          code +
          '</b>';
      }
    }
  });
}
V.vcode = () => {
  if (!VCP) {
    location.hash = 'connexion';
    return '';
  }
  const back = VCP.kind === 'ec' ? '#creer' : '#pcreer',
    e0 = VCD().find((x) => x.id === VCP.kind + '|' + VCP.uid),
    sent = e0 ? e0.send : null;
  return `<div class="auth"><h2>${VCP.mode === 'recup' ? 'Récupération de votre compte' : 'Vérifiez votre e-mail'}</h2>
<p class="mu">${VCP.mode === 'crea' ? 'Dernière étape : un code à 6 chiffres est envoyé à <b>' + esc(VCP.mail) + '</b>. Votre compte est activé dès la validation du code.' : VCP.mode === 'login' ? 'Avant d’accéder à votre espace, vérifiez votre adresse <b>' + esc(VCP.mail) + '</b> : saisissez le code à 6 chiffres qui vous a été envoyé.' : 'Saisissez le code envoyé à <b>' + esc(VCP.mail) + '</b>, puis choisissez un nouveau mot de passe.'}</p>
<p id="vcst" class="${sent === true ? 'ok' : 'mu'}">${sent === true ? 'E-mail envoyé à ' + esc(VCP.mail) + ' : saisissez le code à 6 chiffres reçu.' : sent === false ? 'L’e-mail n’a pas pu être envoyé (clé Brevo refusée ou réseau indisponible). Voici votre code ci-dessous.' : 'Envoi du code…'}</p>${sent === false ? `<div id="vchlo" style="background:#fff8dc;border:1px solid #e6c94c;border-radius:10px;padding:10px 12px;color:#7a5b00">Mode hors-ligne — votre code de vérification : <b style="font-size:22px;letter-spacing:6px">${e0.code}</b></div>` : '<div id="vchlo" style="display:none;background:#fff8dc;border:1px solid #e6c94c;border-radius:10px;padding:10px 12px;color:#7a5b00"></div>'}
<label>Code à 6 chiffres<input id="vci" inputmode="numeric" maxlength="6" placeholder="Ex. 481302" onkeydown="if(event.key==='Enter')vcOk()"></label>
<p id="vce" class="d"></p><button class="p" style="width:100%" onclick="vcOk()">Valider le code</button>
<p class="mu" style="text-align:center"><button onclick="vcResend()">Renvoyer le code</button> · <a href="${back}">Changer d’adresse</a></p></div>`;
};
function vcOk() {
  if (!VCP) return;
  const code = $('#vci').value.trim(),
    e0 = VCD().find((x) => x.id === VCP.kind + '|' + VCP.uid);
  if (!e0) {
    $('#vce').textContent = 'Aucun code en attente : renvoyez un code.';
    return;
  }
  if (Date.now() > e0.exp) {
    $('#vce').textContent = 'Code expiré : renvoyez un nouveau code.';
    return;
  }
  if (e0.code !== code) {
    e0.tries++;
    VCDSave(VCD().map((x) => (x.id === e0.id ? e0 : x)));
    if (e0.tries >= 5) {
      VCDSave(VCD().filter((x) => x.id !== e0.id));
      vcdIssue();
      $('#vce').textContent = 'Trop d’essais : un nouveau code vient d’être envoyé.';
    } else $('#vce').textContent = 'Code incorrect : vérifiez les 6 chiffres.';
    return;
  }
  if (VCP.kind === 'ec') {
    const a = accs.find((x) => x.id === VCP.uid);
    if (!a) {
      $('#vce').textContent = 'Compte introuvable sur cet appareil.';
      return;
    }
    a.ver = { ok: 1, dt: today() };
    pAccs();
    ses = a.id;
    localStorage.setItem(SESK, ses);
    newAcc = VCP.mode === 'crea';
    const nm = a.school;
    VCP = null;
    lg('système', 'e-mail vérifié', 'E-mail vérifié — ' + nm, nm);
    location.hash = 'tab';
  } else {
    const a = accs.find((x) => x.id === VCP.ec),
      nm = VCP.nom,
      uid = VCP.uid;
    xcs(VCP.ec, (o) => {
      const t = (o.staff || []).find((x) => x.id === uid);
      if (t && t.login) t.login.ver = { ok: 1, dt: today() };
    });
    if (ses === VCP.ec) loadData();
    PSESSet({ ec: VCP.ec, pid: uid });
    SEC = VCP.ec;
    VCP = null;
    lg('système', 'e-mail vérifié', 'E-mail vérifié — professeur ' + nm, a ? a.school : '', uid);
    location.hash = 'proftab';
  }
}
function vcResend() {
  if (!VCP) {
    location.hash = 'connexion';
    return;
  }
  const e0 = VCD().find((x) => x.id === VCP.kind + '|' + VCP.uid),
    w = e0 ? 60000 - (Date.now() - e0.last) : 0;
  if (w > 0) {
    $('#vce').textContent = 'Attendez ' + Math.ceil(w / 1000) + ' s avant de renvoyer un code.';
    return;
  }
  vcdIssue();
  $('#vce').className = 'ok';
  $('#vce').textContent = 'Nouveau code envoyé.';
}
V.recup = () => {
  if (!RCP) RCP = { st: 1 };
  if (RCP.st === 1) {
    const profs = [];
    accs.forEach((a) => {
      try {
        const j = JSON.parse(localStorage.getItem(dkey(a.id)));
        ((j && j.staff) || []).forEach((t) => {
          if (t.login && (t.login.em || t.pid))
            profs.push({
              kind: 'pr',
              uid: t.id,
              ec: a.id,
              nom: t.nom + ' ' + t.prenom + ' — ' + a.school,
              mail: t.login.em || t.email || '',
              pid: t.pid || '',
            });
        });
      } catch (e) {}
    });
    return `<div class="auth"><h2>Récupérer mon compte</h2><p class="mu">Indiquez l’e-mail de votre compte (ou votre matricule professeur) : un code à 6 chiffres vous est envoyé, puis vous choisissez un nouveau mot de passe. Votre e-mail est ensuite marqué comme vérifié.</p>
<label>Je suis<select id="rck"><option value="ec">Une école — e-mail administrateur</option><option value="pr">Un professeur — e-mail ou matricule</option></select></label>
<label>E-mail ou matricule<input id="rcq" placeholder="Ex. nom@ecole.bj ou PRO26-0001"></label>
<p id="rce" class="d"></p><button class="p" style="width:100%" onclick="rcFind()">Envoyer le code de récupération</button>
<h3>Vos espaces enregistrés sur cet appareil</h3><p class="mu">Les e-mails sont partiellement masqués. Cliquez sur « Utiliser » pour préremplir le formulaire.</p>
${accs.map((a) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--bd);padding:6px 0"><span><b>${esc(a.school)}</b> <span class="mu">${esc(maskEm(a.email))}</span></span><button onclick="rcPre('ec','${a.id}',null,'${esc(a.email)}')">Utiliser</button></div>`).join('')}
${profs.map((x) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--bd);padding:6px 0"><span><b>${esc(x.nom)}</b> <span class="mu">${esc(x.pid)} · ${esc(maskEm(x.mail))}</span></span><button onclick="rcPre('pr','${x.uid}','${x.ec}','${esc(x.mail || x.pid)}')">Utiliser</button></div>`).join('') || '<p class="mu">Aucun compte professeur sur cet appareil.</p>'}
<p class="mu" style="text-align:center"><a href="#connexion">Retour à la connexion</a></p></div>`;
  }
  return `<div class="auth"><h2>Nouveau mot de passe</h2><p class="mu">Compte : <b>${esc(RCP.nom)}</b> — code envoyé à ${esc(RCP.mail)}. Valable 30 minutes.</p>
${(() => {
  const e1 = VCD().find((x) => x.id === VCP.kind + '|' + VCP.uid),
    s1 = e1 ? e1.send : null;
  return `<p id="vcst" class="${s1 === true ? 'ok' : 'mu'}">${s1 === true ? 'E-mail envoyé à ' + esc(RCP.mail) + ' : saisissez le code reçu.' : s1 === false ? 'L’e-mail n’a pas pu être envoyé (clé Brevo refusée ou réseau indisponible). Voici votre code ci-dessous.' : 'Envoi du code…'}</p>${s1 === false ? `<div id="vchlo" style="background:#fff8dc;border:1px solid #e6c94c;border-radius:10px;padding:10px 12px;color:#7a5b00">Mode hors-ligne — votre code de récupération : <b style="font-size:22px;letter-spacing:6px">${e1.code}</b></div>` : '<div id="vchlo" style="display:none;background:#fff8dc;border:1px solid #e6c94c;border-radius:10px;padding:10px 12px;color:#7a5b00"></div>'}`;
})()}
<label>Code à 6 chiffres reçu<input id="vci" inputmode="numeric" maxlength="6" placeholder="Ex. 481302" onkeydown="if(event.key==='Enter')rcOk()"></label>
<div class="row"><label>Nouveau mot de passe${PW('rcw', '6 caractères minimum')}</label><label>Confirmer${PW('rcw2')}</label></div>
<p id="rce2" class="d"></p><button class="p" style="width:100%" onclick="rcOk()">Réinitialiser mon mot de passe</button>
<p class="mu" style="text-align:center"><button onclick="RCP={st:1};go()">Recommencer</button> · <a href="#connexion">Retour à la connexion</a></p></div>`;
};
function rcPre(kind, uid, ec, q) {
  RCP = { st: 1 };
  $('#rck').value = kind;
  $('#rcq').value = q || '';
}
function rcFind() {
  const kind = $('#rck').value,
    q = $('#rcq').value.trim();
  if (!q) {
    $('#rce').textContent = 'Renseignez votre e-mail (ou votre matricule).';
    return;
  }
  if (kind === 'ec') {
    const a = accs.find((x) => x.email === q.toLowerCase());
    if (!a) {
      $('#rce').textContent = 'Aucun espace école avec cet e-mail sur cet appareil.';
      return;
    }
    rcGo({ kind: 'ec', uid: a.id, mail: a.email, nom: a.school });
    return;
  }
  const qq = q.toUpperCase();
  for (const a of accs) {
    if (a.dis) continue;
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(a.id)));
    } catch (e) {}
    const t = ((j && j.staff) || []).find(
      (x) => x.login && (x.login.em === q.toLowerCase() || (x.pid || '').toUpperCase() === qq),
    );
    if (t) {
      rcGo({
        kind: 'pr',
        uid: t.id,
        ec: a.id,
        mail: t.login.em || t.email || a.email,
        nom: t.nom + ' ' + t.prenom,
      });
      return;
    }
  }
  $('#rce').textContent =
    'Aucun compte professeur avec cet e-mail ou ce matricule sur cet appareil.';
}
function rcGo(c) {
  RCP = Object.assign({ st: 2 }, c);
  VCP = { kind: c.kind, uid: c.uid, ec: c.ec, mail: c.mail, nom: c.nom, mode: 'recup' };
  vcdIssue();
  go();
}
function rcOk() {
  if (!RCP || RCP.st !== 2) return;
  const code = $('#vci').value.trim(),
    w = $('#rcw').value,
    w2 = $('#rcw2').value,
    e0 = VCD().find((x) => x.id === VCP.kind + '|' + VCP.uid);
  if (!e0 || e0.code !== code) {
    $('#rce2').textContent = 'Code incorrect ou expiré : renvoyez un code.';
    return;
  }
  if (Date.now() > e0.exp) {
    $('#rce2').textContent = 'Code expiré : renvoyez un nouveau code.';
    return;
  }
  if (w.length < 6) {
    $('#rce2').textContent = 'Mot de passe trop court (6 caractères minimum).';
    return;
  }
  if (w !== w2) {
    $('#rce2').textContent = 'Les deux mots de passe ne correspondent pas.';
    return;
  }
  if (VCP.kind === 'ec') {
    const a = accs.find((x) => x.id === VCP.uid);
    a.ph = hsh(w);
    a.ver = { ok: 1, dt: today() };
    pAccs();
    lg('système', 'récupération', 'Mot de passe réinitialisé via e-mail — ' + a.school, a.school);
  } else {
    xcs(VCP.ec, (o) => {
      const t = (o.staff || []).find((x) => x.id === VCP.uid);
      if (t && t.login) {
        t.login.ph = hsh(w);
        t.login.ver = { ok: 1, dt: today() };
      }
    });
    if (ses === VCP.ec) loadData();
    lg(
      'système',
      'récupération',
      'Mot de passe professeur réinitialisé via e-mail — ' + VCP.nom,
      S.school,
      VCP.uid,
    );
  }
  RCP = null;
  VCP = null;
  alertDlg(
    'Mot de passe réinitialisé',
    'Connectez-vous avec votre nouveau mot de passe. Votre e-mail est désormais vérifié.',
  );
  location.hash = 'connexion';
}
function login() {
  const e = $('#le').value.trim().toLowerCase(),
    p = $('#lp').value;
  const a = accs.find((x) => x.email === e);
  if (!a || a.ph !== hsh(p)) {
    $('#ler').textContent = 'E-mail ou mot de passe incorrect.';
    return;
  }
  if (!a.ver) {
    VCP = { kind: 'ec', uid: a.id, mail: a.email, nom: a.school, mode: 'login' };
    vcdIssue();
    location.hash = 'vcode';
    return;
  }
  ses = a.id;
  localStorage.setItem(SESK, ses);
  newAcc = false;
  lg('système', 'connexion', 'Connexion — ' + a.school + ' (' + a.email + ')', a.school);
  if (location.hash === '#tab') go();
  else location.hash = 'tab';
}
function logout() {
  ses = '';
  localStorage.removeItem(SESK);
  location.hash = 'accueil';
}
/* ================= Comptes professeurs : création libre via le portail ================= */
const PCMT = () => {
    const s = new Set(
      Object.values(SUB || {})
        .flat()
        .map((x) => x[0]),
    );
    Object.values(SBRS || {})
      .flat()
      .forEach((x) => s.add(x[0]));
    if (typeof S !== 'undefined' && S && S.matCls)
      Object.values(S.matCls)
        .flat()
        .forEach((x) => s.add(x[0]));
    return [...s].filter(Boolean);
  },
  pcClsList = () => {
    const id = $('#pce') ? $('#pce').value : PSES() ? PSES().ec : curAcc() ? curAcc().id : '';
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(id)));
    } catch (e) {}
    const yr = (j && j.year) || (typeof S !== 'undefined' && S && S.year) || '2026-2027';
    return ((j && j.classes) || []).filter((x) => !x.off && x.yr === yr);
  },
  pcStore = () => {
    const id = $('#pce') ? $('#pce').value : PSES() ? PSES().ec : curAcc() ? curAcc().id : '';
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(id)));
    } catch (e) {}
    return j || {};
  },
  pcMats = (cl) => {
    const j = pcStore(),
      a = cl && j.matCls && j.matCls[cl];
    if (a && a.length) return a.map((x) => (Array.isArray(x) ? x[0] : x));
    const c = (j.classes || []).find((x) => x.name === cl);
    return (SUBX[cl] || SUB[(c && c.cyc) || lvl(cl)] || []).map((x) =>
      Array.isArray(x) ? x[0] : x,
    );
  },
  PCMTL = () =>
    `<datalist id="pcmtl">${PCMT()
      .map((m) => `<option value="${esc(m)}">`)
      .join('')}</datalist>`,
  pAffRow = (cl, mt, j, hd, hf) => {
    const L = pcClsList(),
      ops = L.length
        ? L.map((x) => `<option ${x.name === cl ? 'selected' : ''}>${esc(x.name)}</option>`).join(
            '',
          )
        : '<option value="">(aucune classe active)</option>';
    const mts = cl ? pcMats(cl) : [],
      mops = mts.length
        ? mts.map((m) => `<option ${m === mt ? 'selected' : ''}>${esc(m)}</option>`).join('')
        : '<option value="">(choisissez la classe)</option>';
    return `<div class="affrow"><div class="row"><label>Classe<select class="pa-cl" onchange="affMt(this)">${ops}</select></label><label>Matière<select class="pa-mt">${mops}</select></label></div><div class="row"><label>Jour<select class="pa-j">${EDJ.map((d) => `<option ${d === j ? 'selected' : ''}>${d}</option>`).join('')}</select></label><label>De<select class="pa-hd">${EDTH.map((h) => `<option ${h === (hd || '08h00') ? 'selected' : ''}>${h}</option>`).join('')}</select></label><label>À<select class="pa-hf">${EDTH.map((h) => `<option ${h === (hf || '09h00') ? 'selected' : ''}>${h}</option>`).join('')}</select></label><button type="button" onclick="this.closest('.affrow').remove()">✕</button></div></div>`;
  };
function affMt(sel) {
  const row = sel.closest('.affrow'),
    mts = row.querySelector('.pa-mt'),
    arr = pcMats(sel.value);
  mts.innerHTML = arr.length
    ? arr.map((m) => `<option>${esc(m)}</option>`).join('')
    : '<option value="">(aucune matière définie pour cette classe)</option>';
}
function pAffAdd() {
  $('#paffs').insertAdjacentHTML('beforeend', pAffRow(''));
}
function pcGenId() {
  const js = pcStore(),
    y = String(js.year || (typeof S !== 'undefined' && S.year) || '2026-2027');
  let mx = 0;
  (js.staff || []).forEach((x) => {
    const m = /^PRO\d{2}-(\d{4})$/.exec(x.pid || '');
    if (m) mx = Math.max(mx, +m[1]);
  });
  return 'PRO' + y.slice(2, 4) + '-' + String(mx + 1).padStart(4, '0');
}
function pcCls() {
  $('#paffs').innerHTML = '';
  pAffAdd();
  const q = $('#pcq');
  if (q) q.value = pcGenId();
}
V.pcreer = () => {
  const L = accs.filter((a) => !a.dis);
  return `<div class="auth"><h2>Créer mon compte professeur</h2>${PCMTL()}<p class="mu">Renseignez vos informations : votre administration vous voit immédiatement dans son espace « Personnel », avec votre matricule professeur. Depuis votre compte, vous gérez vos classes — notes, absences et suivi des élèves remontent automatiquement dans le compte de l’administration.</p>
<label>Établissement<select id="pce" onchange="pcCls()">${L.map((a) => `<option value="${a.id}">${esc(a.school)}</option>`).join('')}</select></label>
<div class="row"><label>Nom<input id="pcn"></label><label>Prénoms<input id="pcp"></label></div>
<div class="row"><label>Téléphone<input id="pct" placeholder="Ex. +229 97 00 00 00"></label><label>E-mail<input id="pce2" type="email"></label></div>
<label>Identifiant professeur (matricule) — généré automatiquement, il sert à votre connexion<input id="pcq" value="${esc(pcGenId())}" readonly style="font-weight:700;opacity:.8"></label>
<label>Identifiant de connexion (pseudo) — optionnel, à utiliser avec votre mot de passe<input id="pcu" placeholder="Ex. ksagbo"></label>
<h3>Mes cours : vos créneaux (jour, de … à …)</h3><p class="mu">Déclarez vos créneaux de cours : la classe, la matière prévue, le jour et l’horaire exact (de … à …). Vos créneaux doivent être conformes à l’emploi du temps créé par l’administration de l’école : toute demande hors emploi du temps, déjà occupée par un autre professeur ou incohérente est refusée. Vos heures/semaine sont calculées automatiquement.</p><div id="paffs"></div><p><button onclick="pAffAdd()">+ Ajouter un cours</button></p>
<div class="row"><label>Mot de passe (6 caractères min.)${PW('pcw')}</label><label>Confirmer le mot de passe${PW('pcw2')}</label></div>
<p id="pcer" class="d"></p><button class="p" style="width:100%" onclick="pReg()">Créer mon compte professeur</button><p class="mu" style="text-align:center">Déjà inscrit ? <a href="#connexion">Se connecter</a></p></div>`;
};
window.__pcin = 0;
function pReg() {
  const id = $('#pce').value,
    n = $('#pcn').value.trim(),
    p = $('#pcp').value.trim(),
    tel = $('#pct').value.trim(),
    em = $('#pce2').value.trim().toLowerCase(),
    q = $('#pcq').value.trim().toUpperCase(),
    w1 = $('#pcw').value,
    w2 = $('#pcw2').value,
    err = (m) => ($('#pcer').textContent = m);
  const ui = $('#pcu') ? $('#pcu').value.trim().toLowerCase() : '';
  if (ui && !/^[a-z0-9._-]{3,20}$/.test(ui)) {
    err('Identifiant de connexion invalide : 3 à 20 caractères (lettres, chiffres, point, tiret).');
    return;
  }
  if (!id) {
    err('Choisissez votre établissement.');
    return;
  }
  if (!n || !p) {
    err('Renseignez votre nom et vos prénoms.');
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
    err('E-mail invalide.');
    return;
  }
  if (w1.length < 6) {
    err('Mot de passe trop court (6 caractères minimum).');
    return;
  }
  if (w1 !== w2) {
    err('Les deux mots de passe ne correspondent pas.');
    return;
  }
  const affs = affsRead();
  if (!affs.length) {
    err('Ajoutez au moins un cours : classe, matière, jour et horaire.');
    return;
  }
  const js = pcStore(),
    mv = affsVerify(affs, js.edt, js.staff, '');
  if (mv) {
    err(mv);
    return;
  }
  const affs2 = affsW(affs);
  if (affs.some((x) => !x.mt)) {
    err('Renseignez la matière pour chaque classe.');
    return;
  }
  const a = accs.find((x) => x.id === id);
  if (!a || a.dis) {
    err('Établissement indisponible.');
    return;
  }
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(id)));
  } catch (e) {}
  if (!j || !j.students) {
    err('Établissement indisponible.');
    return;
  }
  if ((j.staff || []).some((x) => x.login && x.login.em === em)) {
    err('Un compte professeur existe déjà avec cet e-mail dans cette école.');
    return;
  }
  if (ui && (j.staff || []).some((x) => x.login && x.login.ui === ui)) {
    err('Cet identifiant de connexion est déjà utilisé dans cette école.');
    return;
  }
  let pid = q;
  if (!pid) {
    let mx = 0;
    (j.staff || []).forEach((x) => {
      const m = /^PRO\d{2}-(\d{4})$/.exec(x.pid || '');
      if (m) mx = Math.max(mx, +m[1]);
    });
    pid = 'PRO' + (j.year || '2026-2027').slice(2, 4) + '-' + String(mx + 1).padStart(4, '0');
  }
  if ((j.staff || []).some((x) => (x.pid || '').toUpperCase() === pid)) {
    err('Cet identifiant professeur existe déjà dans cette école.');
    return;
  }
  const tid = 't' + Date.now();
  j.staff = j.staff || [];
  j.staff.push({
    id: tid,
    pid,
    nom: n.toUpperCase(),
    prenom: p,
    fonction: 'Enseignant (secondaire)',
    poste: affs2[0].mt,
    tel,
    base: 0,
    prime: 0,
    type: 'Permanent',
    email: em,
    affs: affs2,
    login: { em, ui: ui || '', ph: hsh(w1), ver: false },
    src: 'prof',
    created: today(),
  });
  try {
    localStorage.setItem(dkey(id), JSON.stringify(j));
  } catch (e) {
    err('Stockage du navigateur saturé.');
    return;
  }
  if (ses === id) loadData();
  lg(
    'professeur',
    'compte créé',
    'Compte auto-créé par le professeur — ' +
      n +
      ' ' +
      p +
      ' (' +
      pid +
      ') · ' +
      affs2.length +
      ' cours, ' +
      affs2.reduce((s, x) => s + (+x.h || 0), 0) +
      ' h/semaine conformes à l’emploi du temps — en attente de vérification de l’e-mail',
    a.school,
    tid,
  );
  VCP = { kind: 'pr', ec: id, uid: tid, mail: em, nom: n + ' ' + p, mode: 'crea' };
  vcdIssue();
  location.hash = 'vcode';
}
/* ================= Tableau de bord ================= */
V.tab = () => {
  const E = S.students,
    A = open(alerts()),
    mode = {},
    L = lim(),
    a = curAcc();
  S.pay.forEach((p) => (mode[p.mode] = (mode[p.mode] || 0) + p.montant));
  return `${newAcc || E.length === 0 ? `<div class="cd" style="border-left:5px solid var(--pr)"><h2>Bienvenue dans votre espace ${esc(S.school)}</h2><p class="mu">Trois étapes pour démarrer :</p><ol><li>Vérifiez les <b>frais par niveau</b>, les <b>échéances</b> et le <b>calendrier</b> dans <a href="#parametres">Paramètres</a>.</li><li>Ajoutez vos <a href="#eleves">élèves</a> un à un, et recevez les dossiers des parents grâce à votre <a href="#site">page publique</a>.</li><li>Enregistrez les versements dans <a href="#paiements">Contributions</a> pour suivre les soldes et éditer les reçus.</li></ol><p class="mu">Astuce : activez le plan Premium (5 000 FCFA, paiement unique) dans <a href="#abonnement">Abonnement</a> pour les élèves illimités et la gestion du personnel.</p></div>` : ''}
${profCard()}<div class="kp"><div><b>${E.length}${L < Infinity ? ' <span class="mu" style="font-size:13px">/ ' + L + '</span>' : ''}</b><span>Élèves inscrits${L < Infinity ? ' (plan ' + PLANS[PL()].nom + ')' : ''}</span></div><div><b>${F(S.pay.reduce((a, p) => a + p.montant, 0))}</b><span>Total versé (enregistré)</span></div><div><b class="d">${F(E.reduce((a, s) => a + late(s), 0))}</b><span>Retards de paiement</span></div><div><b class="${A.length ? 'd' : 'ok'}">${A.length}</b><span>Alertes à traiter</span></div><div><b>${F(S.staff.reduce((a, t) => a + netp(t), 0))}</b><span>Masse salariale du mois</span></div></div>
<div class="cd"><h2>Alertes prioritaires</h2>${aTable(A.slice(0, 5))}${A.length > 5 ? '<p><a href="#alertes">Voir les ' + A.length + ' alertes</a></p>' : ''}</div>
<div class="cd"><h2>Recouvrement par niveau</h2><div class="w"><table><tr><th>Niveau<th>Élèves<th>Attendu à ce jour<th>Versé<th>Taux</tr>${Object.keys(
    CN.cl,
  )
    .map((l) => {
      const e = E.filter((s) => lvl(s.classe) === l),
        a = e.reduce((x, s) => x + dueNow(s), 0),
        c = e.reduce((x, s) => x + Math.min(paid(s), dueNow(s)), 0),
        t = a ? (c / a) * 100 : 0;
      return `<tr><td>${CYLBL[l]}<td>${e.length}<td>${F(a)}<td>${F(c)}<td style="min-width:120px">${Math.round(t)} %<div class="bar"><i style="width:${t}%"></i></div></tr>`;
    })
    .join('')}</table></div></div>
<div class="cd"><h2>Versements par mode</h2>${
    Object.entries(mode)
      .map(
        ([k, v]) =>
          `<div class="row" style="margin:0"><span>${k}</span><b class="r">${F(v)}</b></div>`,
      )
      .join('') || '<p class="mu">Aucun paiement pour le moment.</p>'
  }</div>`;
};
/* ================= Élèves ================= */
const rows = () =>
  S.students
    .filter(
      (s) =>
        (!cf || s.classe === cf) &&
        (!q || (s.nom + ' ' + s.prenom + ' ' + s.mat).toLowerCase().includes(q.toLowerCase())),
    )
    .map((s) => {
      const b = bal(s),
        g = mg(s, S.per);
      return `<tr><td>${esc(s.mat)}<td><button class="ln" onclick="fiche('${s.id}')">${esc(s.nom)} ${esc(s.prenom)}</button><td>${esc(s.classe)}<td>${g == null ? '–' : D(g)}<td class="${b > 0 ? 'd' : 'ok'}">${b > 0 ? F(b) : 'Soldé'}<td class="r"><button onclick="payF('${s.id}')">Versement</button> <button onclick="delF('${s.id}')">Supprimer</button></tr>`;
    })
    .join('') ||
  '<tr><td colspan="6" class="mu">Aucun élève trouvé. Ajoutez un élève pour commencer.</tr>';
/* Sélection hiérarchique des classes : Maternel > Primaire > Secondaire général (1er puis 2nd cycle) > Technique et professionnel > historique */
const CLBL = [
    'Enseignement maternel',
    'Enseignement primaire',
    'Secondaire général · 1er cycle',
    'Secondaire général · 2nd cycle',
    'Technique et professionnel',
    'Classes antérieures (historique)',
  ],
  clsBuckets = () => {
    const B = [[], [], [], [], [], []],
      seen = new Set(),
      push = (n, b) => {
        if (n && !seen.has(n)) {
          seen.add(n);
          B[b].push(n);
        }
      };
    (S.classes || []).forEach((x) => {
      if (x.off) return;
      push(
        x.name,
        LEGACY.includes(x.name)
          ? 5
          : x.ord === 'tec' || x.ens === 'tec' || x.ens === 'pro' || x.cyc === 'pro'
            ? 4
            : x.cyc === 'Maternelle'
              ? 0
              : x.cyc === 'Primaire'
                ? 1
                : x.cyc === 'Collège'
                  ? 2
                  : 3,
      );
    });
    Object.entries(CL).forEach(([k, cs]) =>
      cs.forEach((c) =>
        push(c, k === 'Maternelle' ? 0 : k === 'Primaire' ? 1 : k === 'Collège' ? 2 : 3),
      ),
    );
    B.forEach((a) => a.sort((x, y) => nivOf(x) - nivOf(y) || x.localeCompare(y, 'fr')));
    return B;
  },
  clsOpts = (sel, all) => {
    let h = all ? '<option value="">Toutes les classes</option>' : '';
    clsBuckets().forEach((a, i) => {
      if (a.length)
        h += `<optgroup label="${CLBL[i]}">${a.map((c) => `<option ${c === sel ? 'selected' : ''}>${esc(c)}</option>`).join('')}</optgroup>`;
    });
    return h;
  },
  clAll = () => clsBuckets().flat(),
  clExists = (n) =>
    Object.values(CL).flat().includes(n) || (S.classes || []).some((x) => x.name === n),
  filOf = (n) => (STEC.some((s) => (' ' + (n || '').toUpperCase()).endsWith(' ' + s)) ? n : null),
  examCls = () => new Set((S.classes || []).filter((x) => x.ex && !x.off).map((x) => x.name)),
  examDiff = () => {
    const pi = PER.indexOf(S.per),
      pp = pi > 0 ? PER[pi - 1] : null;
    return S.students
      .filter((s) => examCls().has(s.classe))
      .map((s) => {
        const g = mg(s, S.per),
          gi = pp ? mg(s, pp) : null,
          low = sbFor(s.classe)
            .filter(([m]) => {
              const v = mm(s, m, S.per);
              return v != null && v < 8;
            })
            .map((x) => x[0]),
          drop = gi != null && g != null && gi - g >= 2;
        if (g == null && !low.length && !drop) return null;
        return {
          s,
          g,
          gi,
          low,
          drop,
          risk: (g != null && g < 10) || drop || low.length >= 2 ? 'fort' : 'à suivre',
        };
      })
      .filter(Boolean)
      .sort((a, b) => (a.g == null ? 99 : a.g) - (b.g == null ? 99 : b.g));
  };
V.eleves = () =>
  `<div class="cd"><div class="row"><input placeholder="Rechercher un nom ou un matricule" value="${esc(q)}" oninput="q=this.value;$('#tb').innerHTML=rows()"><select onchange="cf=this.value;$('#tb').innerHTML=rows()">${clsOpts(cf, 1)}</select><button class="p" onclick="studF()">Nouvel élève</button></div><div class="w"><table><tr><th>Matricule<th>Élève<th>Classe<th>Moy. ${S.per}<th>Solde<th></tr><tbody id="tb">${rows()}</tbody></table></div></div>`;
/* Matricule automatique : attribué à chaque inscription, utilisé par les parents pour le suivi (« Suivi élève ») */
const peekMat = () => 'EC' + S.year.slice(2, 4) + '-' + String((+S.n || 0) + 1).padStart(4, '0'),
  nextMat = () => {
    const ex = new Set(S.students.map((s) => (s.mat || '').toLowerCase()));
    let m;
    do {
      m = 'EC' + S.year.slice(2, 4) + '-' + String(++S.n).padStart(4, '0');
    } while (ex.has(m.toLowerCase()));
    return m;
  };
function studF() {
  $('#dlg').innerHTML =
    `<h3>Nouvel élève</h3><label>Nom<input id="fn"></label><label>Prénoms<input id="fp"></label><div class="row"><label>Sexe<select id="fs"><option>F<option>M</select></label><label>Classe<select id="fc">${clsOpts()}</select></label></div><label>Parent ou tuteur<input id="fa"></label><label>Téléphone WhatsApp du parent<input id="ft" type="tel" placeholder="Ex. +229 0197000011"></label><label>Matricule (attribué automatiquement, modifiable)<input id="fm" value="${peekMat()}"></label><p class="mu">Ce numéro est l’identifiant de suivi : les parents l’utilisent dans « Suivi élève » pour consulter notes, moyennes, contributions et absences. Il figure sur les reçus et les bulletins.</p><p id="fe" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="saveS()">Enregistrer</button></div>`;
  $('#dlg').showModal();
}
function saveS() {
  const n = $('#fn').value.trim(),
    p = $('#fp').value.trim();
  if (!n || !p) {
    $('#fe').textContent = 'Renseignez le nom et les prénoms.';
    return;
  }
  if (S.students.length >= lim()) {
    $('#fe').textContent =
      'Limite du plan ' +
      PLANS[PL()].nom +
      ' atteinte (' +
      lim() +
      ' élèves). Activez Premium (5 000 FCFA, paiement unique) dans « Abonnement ».';
    return;
  }
  let m = $('#fm') ? $('#fm').value.trim() : '';
  if (!m || S.students.some((x) => (x.mat || '').toLowerCase() === m.toLowerCase())) m = nextMat();
  const s = {
    id: 's' + Date.now(),
    mat: m,
    nom: n.toUpperCase(),
    prenom: p,
    sexe: $('#fs').value,
    classe: $('#fc').value,
    parent: $('#fa').value.trim(),
    tel: $('#ft').value.trim(),
  };
  S.students.push(s);
  lg('élève', 'création', n + ' ' + p + ' (' + s.classe + ') — matricule ' + m);
  save();
  matDlg(s);
}
/* Confirmation d'inscription : le matricule est affiché au secrétariat et transmis au parent (suivi par matricule) */
function matMsg(s) {
  return `Inscription confirmée à ${S.school}.\nÉlève : ${s.nom} ${s.prenom} — classe ${s.classe}.\nMatricule : ${s.mat}\nConservez ce numéro : il permet de suivre les notes, moyennes, bulletins, contributions et absences de votre enfant dans l’espace « Suivi élève » de LERNIX. Il figure aussi sur vos reçus de paiement.`;
}
function matDlg(s) {
  $('#dlg').innerHTML =
    `<h3>${esc(s.nom + ' ' + s.prenom)} est inscrit(e)</h3><p>Le matricule a été attribué automatiquement :</p><p style="font-size:28px;font-weight:800;letter-spacing:1px;color:var(--pr);margin:6px 0">${esc(s.mat)}</p><p class="mu">Les parents utilisent ce numéro dans « <b>Suivi élève</b> » (accueil LERNIX) pour consulter les notes, moyennes, bulletins, contributions et absences de l’élève. Il figure également sur les reçus de paiement et les bulletins imprimés.</p><div class="act">${s.tel ? `<a class="bt" style="background:var(--pr);color:#fff;border-color:var(--pr)" target="_blank" rel="noopener" href="https://wa.me/${wa(s.tel)}?text=${encodeURIComponent(matMsg(s))}">Envoyer au parent par WhatsApp</a>` : '<p class="mu">Aucun téléphone renseigné : communiquez le matricule au parent à la remise du dossier.</p>'}<button onclick="fiche('${s.id}')">Fiche élève</button><button class="p" onclick="X();go()">Terminer</button></div>`;
  $('#dlg').showModal();
}
function delF(id) {
  const s = byId(id);
  $('#dlg').innerHTML =
    `<h3>Supprimer cet élève ?</h3><p>${esc(s.nom + ' ' + s.prenom)} sera retiré, avec ses paiements et ses notes.</p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="del('${id}')">Supprimer</button></div>`;
  $('#dlg').showModal();
}
function del(id) {
  const s = byId(id);
  lg('élève', 'suppression', s.nom + ' ' + s.prenom + ' — matricule ' + s.mat);
  S.students = S.students.filter((x) => x.id !== id);
  S.pay = S.pay.filter((p) => p.sid !== id);
  S.abs = S.abs.filter((a) => a.sid !== id);
  Object.keys(S.notes).forEach((k) => {
    if (k.startsWith(id + '|')) delete S.notes[k];
  });
  save();
  X();
  go();
}
/* ================= Contributions ================= */
const fs = () => S.students.find((x) => x.mat === $('#pe').value.split(' · ').pop());
function hint() {
  const s = fs();
  $('#ph').textContent = s ? 'Solde restant : ' + F(Math.max(0, bal(s))) : '';
  if (s && !$('#pa').value && bal(s) > 0) $('#pa').value = bal(s);
}
function payF(id) {
  const s = id && byId(id);
  $('#dlg').innerHTML =
    `<h3>Enregistrer un versement</h3><p class="mu">À utiliser pour un paiement déjà effectué hors de la plateforme (banque, Mobile Money, économat).</p><label>Élève<input id="pe" list="dl" value="${s ? esc(s.nom + ' ' + s.prenom + ' · ' + s.mat) : ''}" oninput="hint()"></label><datalist id="dl">${S.students.map((x) => `<option value="${esc(x.nom + ' ' + x.prenom + ' · ' + x.mat)}">`).join('')}</datalist><div id="ph" class="mu"></div><div class="row"><label>Motif<select id="pm">${MOTIFS.map((m) => `<option>${m}`).join('')}</select></label><label>Montant<input id="pa" type="number" min="0"></label></div><div class="row"><label>Mode de paiement<select id="pd">${cnModes()
      .map((m) => `<option>${m}`)
      .join(
        '',
      )}</select></label><label>Date<input id="pt" type="date" value="${today()}"></label></div><label>N° de transaction (Mobile Money, virement)<input id="pr"></label><p id="pg" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="savePay()">Enregistrer</button></div>`;
  $('#dlg').showModal();
  hint();
}
function savePay() {
  const s = fs(),
    m = +$('#pa').value;
  if (!s || !(m > 0)) {
    $('#pg').textContent = 'Choisissez un élève dans la liste et saisissez un montant.';
    return;
  }
  const p = {
    id: 'p' + Date.now(),
    sid: s.id,
    date: $('#pt').value,
    montant: m,
    motif: $('#pm').value,
    mode: $('#pd').value,
    ref: $('#pr').value.trim(),
    rc: 'R' + S.year.slice(2, 4) + '-' + String(++S.r).padStart(5, '0'),
  };
  S.pay.push(p);
  comFee(s.id, m, p.motif);
  lg(
    'paiement',
    'versement',
    F(m) + ' — ' + s.nom + ' ' + s.prenom + ' (' + s.classe + ') · reçu ' + (p.rc || '–'),
  );
  save();
  try {
    notifyParents(ses, {
      type: 'paiement',
      sid: s.id,
      sub: p.rc,
      titre: 'Paiement enregistré — ' + F(m) + ' ' + S.devise,
      corps:
        'Reçu ' +
        (p.rc || '—') +
        ' · ' +
        (s.prenom + ' ' + s.nom) +
        ' · Reste à payer : ' +
        F(bal(s)) +
        ' ' +
        S.devise,
      lien: 'par',
    });
  } catch (e) {}
  go();
  X();
}
function rc(id) {
  const p = S.pay.find((x) => x.id === id),
    s = byId(p.sid);
  $('#dlg').innerHTML =
    `${docShell('REÇU DE PAIEMENT', p.rc)}<div class="docmeta"><span>Élève : <b>${esc(s.nom + ' ' + s.prenom)} (${esc(s.mat)})</b></span><span>Classe : <b>${esc(s.classe)}</b></span></div><table><tr><th>Nature du versement<td>${p.motif}<tr><th>Date du versement<td>${fd(p.date)}<tr><th>Mode de paiement<td>${p.mode}${p.ref ? ' — réf. ' + esc(p.ref) : ''}<tr><th>Montant reçu<td><b style="font-size:15px">${F(p.montant)}</b><tr><th>Solde restant de l’élève<td>${F(Math.max(0, bal(s)))}</table><p style="font-size:13px;color:#3d4c43">Le présent reçu atteste du versement ci-dessus au profit de l’établissement ${esc(S.school)} pour l’année scolaire ${esc(S.year)}. À conserver par le parent ou le tuteur ; il pourra être présenté à toute demande de l’administration.</p>${docFoot('Signature et cachet de l’économat', 'Cachet de l’établissement')}<div class="act no"><button onclick="X()">Fermer</button><button class="p" onclick="print()">Imprimer</button></div>`;
  $('#dlg').showModal();
}
V.paiements = () =>
  `<div class="cd"><div class="row"><button class="p" onclick="payF()">Enregistrer un versement</button></div><p class="mu">Les paiements de scolarité sont encaissés <b>directement par la plateforme LERNIX</b> : les parents paient en ligne (Fedapay) depuis la page publique de l’école ou l’espace élèves &amp; parents. La commission LERNIX de 1,5 % est déduite automatiquement et le net est disponible dans l’espace « Finance ». Les versements reçus en espèces ou hors plateforme restent enregistrables ici pour la traçabilité.</p><div class="w"><table><tr><th>Date<th>Réf.<th>Élève<th>Motif<th>Mode<th class="r">Montant<th class="r">Commission LERNIX (1,5 %)<th></tr>${
    [...S.pay]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 200)
      .map((p) => {
        const s = byId(p.sid);
        return `<tr><td>${fd(p.date)}<td>${esc(p.ref) || '–'}<td>${s ? esc(s.nom + ' ' + s.prenom) : '—'}<td>${p.motif}<td>${p.mode}<td class="r">${F(p.montant)}<td class="r">${F(comOf(p.montant))}</td><td><button onclick="rc('${p.id}')">Reçu</button></td></tr>`;
      })
      .join('') || '<tr><td colspan="8" class="mu">Aucun paiement enregistré.</tr>'
  }</table></div></div>`;
/* ================= Matières personnalisées par classe ================= */
let MC = '';
function matModels(cls) {
  const cc = (S.classes || []).find((x) => x.name === cls) || {},
    L = [];
  L.push([
    'Défaut : ' +
      (cc.ord === 'mat' || cc.ens === 'mat'
        ? 'maternelle'
        : cc.ens === 'tec' && cc.fil
          ? 'filière ' + cc.fil
          : cc.ord === 'sec' && cc.cyc === 'Lycée' && cc.sr
            ? 'série ' + cc.sr
            : lvl(cls) || 'collège'),
    defMats(cls),
  ]);
  const MCFG = Object.assign(
    {},
    (S && S.conf && S.conf.mats) || {},
    (S && S.confYears && S.confYears[S.year] && S.confYears[S.year].mats) || {},
  );
  Object.keys(MCFG).forEach((k) => L.push(['Cycle ' + k + ' — matières configurées', MCFG[k]]));
  Object.entries(SUB || {}).forEach(([k, v]) => L.push(['Modèle ' + k, v]));
  Object.entries(SBRS || {}).forEach(([k, v]) => L.push(['Modèle série ' + k + ' (lycée)', v]));
  Object.entries(SUBX || {}).forEach(([k, v]) =>
    L.push(['Modèle filière ' + k + ' (technique)', v]),
  );
  return L;
}
const matBody = (cls) => {
  const cur = (S.matCls || {})[cls] || [],
    mds = matModels(cls);
  return `<p class="mu"><b>${esc(cls)}</b> — ${cur.length ? 'matières définies par votre administration' : 'aucune matière personnalisée pour le moment : le modèle proposé par défaut (' + esc(mds[0][0]) + ") s'applique selon l'ordre d'enseignement, la filière ou la série"} ; ces matières alimentent les notes, les bulletins, les créneaux de cours et les programmes de cette classe.</p>
<div class="w"><table><tr><th>Matière<th class="r">Coefficient<th></tr>${cur.map((x, i) => `<tr><td>${esc(x[0])}<td class="r">${x[1]}<td class="r"><button onclick="matDel(${i})">Retirer</button></tr>`).join('') || '<tr><td colspan="3" class="mu">Aucune matière personnalisée — le modèle par défaut s\'applique.</tr>'}</table></div>
<div class="row"><label>Nouvelle matière<input id="mnm" placeholder="Ex. Éducation civique"></label><label>Coefficient<input id="mck" type="number" min="1" value="1"></label><button class="p" onclick="matAdd()">Ajouter à ${esc(cls)}</button></div>
<div class="row"><label>Appliquer un modèle complet<select id="mmd">${mds.map((m, i) => `<option value="${i}">${esc(m[0])}</option>`).join('')}</select></label><button onclick="matApply()">Appliquer</button><button onclick="matCopy()">Copier vers les classes similaires</button></div>`;
};
function matAdd() {
  const n = $('#mnm').value.trim(),
    k = Math.max(1, Math.round(+$('#mck').value || 1));
  if (!n) return;
  S.matCls = S.matCls || {};
  const cur = S.matCls[MC] || (S.matCls[MC] = []);
  if (cur.some((x) => x[0] === n)) return;
  cur.push([n, k]);
  lg('matieres', 'matière ajoutée', n + ' (coef. ' + k + ') pour ' + MC);
  save();
  go();
}
function matDel(i) {
  const cur = S.matCls[MC] || [],
    nm = cur[i] && cur[i][0];
  S.matCls[MC] = cur.filter((x, j) => j !== i);
  if (!S.matCls[MC].length) delete S.matCls[MC];
  lg('matieres', 'matière retirée', nm + ' pour ' + MC);
  save();
  go();
}
function matApply() {
  const m = matModels(MC)[+$('#mmd').value || 0];
  if (!m) return;
  S.matCls = S.matCls || {};
  S.matCls[MC] = m[1].map((x) => [x[0], x[1]]);
  lg('matieres', 'modèle appliqué', m[0] + ' → ' + MC);
  save();
  go();
}
function matCopy() {
  const cur = S.matCls[MC];
  if (!cur || !cur.length) {
    alertDlg('Rien à copier', "Définissez d'abord des matières personnalisées pour cette classe.");
    return;
  }
  const cc = (S.classes || []).find((x) => x.name === MC) || {};
  const L = (S.classes || [])
    .filter(
      (x) =>
        x.name !== MC &&
        x.ord === cc.ord &&
        x.ens === cc.ens &&
        (cc.ens === 'tec' && cc.fil ? x.fil === cc.fil : cc.sr ? x.sr === cc.sr : x.lvl === cc.lvl),
    )
    .map((x) => x.name);
  if (!L.length) {
    alertDlg(
      'Aucune classe similaire',
      "Aucune autre classe ne partage l'ordre d'enseignement" +
        (cc.ens === 'tec' && cc.fil ? ', la filière' : cc.sr ? ', la série' : ', le niveau') +
        ' de ' +
        MC +
        '.',
    );
    return;
  }
  dlgConfirm(
    'Copier les matières ?',
    'Appliquer les ' + cur.length + ' matières de ' + MC + ' à : ' + L.join(', ') + ' ?',
    () => {
      L.forEach((c) => {
        S.matCls = S.matCls || {};
        S.matCls[c] = cur.map((x) => [x[0], x[1]]);
      });
      lg('matieres', 'copie', MC + ' → ' + L.join(', '));
      save();
      X();
      go();
    },
  );
}
V.matieres = () => {
  MC = MC && (S.classes || []).some((x) => x.name === MC) ? MC : (S.classes[0] || {}).name || '';
  return `<div class="cd"><h2>Matières par classe</h2><p class="mu">Chaque classe a ses propres matières : définissez-les selon l\'ordre d\'enseignement, la filière ou la série. Le modèle par défaut est proposé automatiquement ; vos personnalisations s\'appliquent aux notes, aux bulletins, aux créneaux de cours et aux programmes.</p><div class="row"><label>Classe<select id="mcl" onchange="MC=this.value;go()">${(S.classes || []).map((x) => `<option ${x.name === MC ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><a class="bt" href="#classes">Ajouter des classes</a></div>${MC ? matBody(MC) : '<p class="mu">Créez d\'abord vos classes (menu « Classes ») pour définir leurs matières.</p>'}</div>`;
};
/* ================= Finance : commission 1,5 %, solde, retraits, Fedapay ================= */
const finSal = () =>
  Object.entries(S.paie || {}).reduce((s, [k, rec]) => {
    const t = (S.staff || []).find((x) => x.id === k.split('|')[0]);
    if (t && rec && rec.st === 'Payé') {
      const b = (t.type === 'Vacataire' ? t.base * (rec.h || 0) : t.base) + (t.prime || 0);
      s += Math.max(0, b - (b * (S.ret.cnss + S.ret.its)) / 100 - (rec.av || 0));
    }
    return s;
  }, 0);
const finTot = () => {
  const inc = S.pay.reduce((a, p) => a + (+p.montant || 0), 0),
    com = S.pay.reduce((a, p) => a + comOf(p.montant), 0),
    mkt = (S.mktSale || []).reduce((a, x) => a + x.mt, 0),
    mktCom = (S.mktSale || []).reduce((a, x) => a + x.com, 0),
    wd = S.wd || [],
    wdOut = wd.filter((w) => w.st === 'Payée').reduce((a, w) => a + w.mt, 0),
    wdOutCom = wd
      .filter((w) => w.st === 'Payée')
      .reduce((a, w) => a + (w.com != null ? w.com : Math.round(w.mt * COMT)), 0),
    wdPend = wd
      .filter((w) => w.st === 'En attente' || w.st === 'Approuvée')
      .reduce((a, w) => a + w.mt, 0),
    wdPendCom = wd
      .filter((w) => w.st === 'En attente' || w.st === 'Approuvée')
      .reduce((a, w) => a + (w.com != null ? w.com : Math.round(w.mt * COMT)), 0);
  let sal = 0,
    salCom = 0;
  Object.entries(S.paie || {}).forEach(([k, rec]) => {
    const t = (S.staff || []).find((x) => x.id === k.split('|')[0]);
    if (t && rec && rec.st === 'Payé') {
      const b = (t.type === 'Vacataire' ? t.base * (rec.h || 0) : t.base) + (t.prime || 0),
        n = Math.max(0, b - (b * (S.ret.cnss + S.ret.its)) / 100 - (rec.av || 0));
      sal += n;
      salCom += rec.com != null ? rec.com : Math.round(n * COMT);
    }
  });
  const net = inc - com + mkt - mktCom,
    dispo = net - sal - salCom - wdOut - wdOutCom - wdPend - wdPendCom;
  return {
    inc,
    com,
    mkt,
    mktCom,
    sal,
    salCom,
    wd,
    wdOut,
    wdOutCom,
    wdPend,
    wdPendCom,
    net,
    dispo: Math.max(0, dispo),
  };
};
function wdBadge(w) {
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
        : '<span class="b b2">En attente — traitement par LERNIX</span>';
}
function wdF() {
  const t = finTot();
  $('#dlg').innerHTML =
    `<h3>Demander un retrait</h3><p class="mu">Solde disponible : <b>${F(t.dispo)}</b>. Votre demande est traitée par l’administration LERNIX ; après son approbation, l’argent est envoyé sur votre compte sous <b>3 jours</b>. Comme toute transaction sortante, la commission de <b>1,5 %</b> s’ajoute au montant demandé (ex. retrait de 100 000 FCFA : débit total 101 500 FCFA).</p><div class="row"><label>Montant (FCFA)<input id="wdm" type="number" min="1" value="${t.dispo}"></label><label>Moyen de réception<select id="wdmoy"><option>Mobile Money MTN</option><option>Mobile Money Moov</option><option>Virement bancaire</option></select></label></div><label>Numéro Mobile Money ou IBAN<input id="wdd" placeholder="Ex. +229 97 00 00 00"></label><p id="wde" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="wdGo()">Envoyer la demande</button></div>`;
  $('#dlg').showModal();
}
function wdGo() {
  const m = Math.round(+$('#wdm').value || 0),
    d = $('#wdd').value.trim(),
    t = finTot(),
    moy = $('#wdmoy').value;
  if (!(m > 0)) {
    $('#wde').textContent = 'Indiquez un montant.';
    return;
  }
  const c = Math.round(m * COMT);
  if (m + c > t.dispo) {
    $('#wde').textContent =
      'Montant supérieur au solde disponible : avec la commission de 1,5 % (' +
      F(c) +
      '), le débit total serait ' +
      F(m + c) +
      ' pour un solde de ' +
      F(t.dispo) +
      '.';
    return;
  }
  if (!d) {
    $('#wde').textContent = 'Indiquez le numéro Mobile Money ou l’IBAN de réception.';
    return;
  }
  (S.wd = S.wd || []).unshift({
    id: 'w' + Date.now(),
    d: today(),
    mt: m,
    moyen: moy,
    dest: d,
    st: 'En attente',
    com: c,
  });
  lg(
    'finance',
    'demande de retrait',
    F(m) +
      ' FCFA via ' +
      moy +
      ' — commission 1,5 % : ' +
      F(c) +
      ' (débit total ' +
      F(m + c) +
      ') — en attente de traitement LERNIX',
  );
  save();
  X();
  go();
}
function wdCancel(id) {
  const w = (S.wd || []).find((x) => x.id === id);
  if (!w) return;
  dlgConfirm(
    'Annuler cette demande de retrait ?',
    'Le montant de ' + F(w.mt) + ' FCFA redevient immédiatement disponible.',
    () => {
      lg('finance', 'retrait annulé', F(w.mt) + ' FCFA');
      S.wd = S.wd.filter((x) => x.id !== id);
      save();
      go();
    },
  );
}
function payOL(ecoId) {
  if (!FEDOK()) {
    alertDlg(
      'Paiement en ligne pas encore actif',
      'L’administration LERNIX connecte l’API Fedapay. Dès l’activation, vous paierez ici directement par Mobile Money ou carte, avec un reçu immédiat ; l’école constate le versement instantanément.',
    );
    return;
  }
  const st = (() => {
    const id = ecoId || ES || '';
    if (!id) return S && S.students ? S : null;
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(id)));
    } catch (e) {}
    return j && j.students ? j : null;
  })();
  if (!st) {
    alertDlg(
      'Choisissez votre établissement',
      "Choisissez d'abord votre établissement dans la liste, puis payez avec le matricule de l'élève.",
    );
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Paiement en ligne — LERNIX (Fedapay)</h3><p class="mu">Le paiement est encaissé directement par la plateforme LERNIX. La commission de 1,5 % est déduite ; le net est mis à disposition de l\'école, visible dans son espace Finance. Un reçu avec référence Fedapay est généré immédiatement.</p><label>Matricule de l\'élève<input id="omt" placeholder="Ex. EC26-0001"></label><div class="row"><label>Motif<select id="omm">${MOTIFS.map((m) => `<option>${m}</option>`).join('')}</select></label><label>Montant (FCFA)<input id="omA" type="number" min="1"></label></div><label>Numéro Mobile Money du payeur<input id="opn" placeholder="Ex. +229 97 00 00 00"></label><p id="oe" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="payOLGo('${ecoId || ES || ''}')">Payer maintenant</button></div>`;
  $('#dlg').showModal();
}
function payOLGo(ecoId) {
  const st = (() => {
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(ecoId)));
    } catch (e) {}
    return j && j.students ? j : null;
  })();
  if (!st) return;
  const mt = ($('#omt') ? $('#omt').value : '').trim().toUpperCase(),
    m = $('#omm').value,
    a = Math.round(+$('#omA').value || 0),
    ph = $('#opn').value.trim();
  const s = (st.students || []).find((x) => (x.mat || '').toUpperCase() === mt);
  if (!s) {
    $('#oe').textContent = 'Matricule introuvable dans cet établissement.';
    return;
  }
  if (!(a > 0)) {
    $('#oe').textContent = 'Indiquez le montant à payer.';
    return;
  }
  if (!ph) {
    $('#oe').textContent = 'Indiquez votre numéro Mobile Money.';
    return;
  }
  const com = Math.round(a * COMT),
    ref = 'FEDA-' + Date.now().toString(36).toUpperCase();
  st.pay = st.pay || [];
  st.pay.unshift({
    id: 'p' + Date.now(),
    sid: s.id,
    date: today(),
    ref,
    motif: m,
    mode: 'En ligne — Fedapay',
    montant: a,
    fed: 1,
    ph,
  });
  localStorage.setItem(dkey(ecoId), JSON.stringify(st));
  const acc = accs.find((x) => x.id === ecoId);
  if (acc) {
    acc.com = (acc.com || 0) + com;
    acc.comlog = acc.comlog || [];
    acc.comlog.unshift({ dt: today(), m: a, c: com, motif: m + ' (en ligne)' });
    pAccs();
  }
  if (ses === ecoId || SEC === ecoId) loadData();
  lg(
    'paiement en ligne',
    'transaction Fedapay',
    F(a) +
      ' FCFA — ' +
      s.nom +
      ' ' +
      s.prenom +
      ' (' +
      s.mat +
      ') · ' +
      m +
      ' — réf. ' +
      ref +
      ' · commission ' +
      F(com) +
      ' FCFA · net école ' +
      F(a - com) +
      ' FCFA',
    ecoId,
  );
  X();
  go();
  alertDlg(
    'Paiement accepté',
    'Référence Fedapay : ' +
      ref +
      ' — Montant : ' +
      F(a) +
      ' (' +
      m +
      ') — Commission LERNIX (1,5 %) : ' +
      F(com) +
      " FCFA — Net mis à disposition de l'école : " +
      F(a - com) +
      ". Le reçu est visible auprès de l'école.",
  );
}
V.finance = () => {
  const t = finTot(),
    fda = FEDOK();
  const mov = [
    ...S.pay.map((p) => {
      const s = byId(p.sid);
      return {
        d: p.date,
        lib:
          (p.fed ? 'Paiement en ligne (Fedapay)' : 'Versement enregistré') +
          ' — ' +
          p.motif +
          ' · ' +
          (s ? esc(s.nom + ' ' + s.prenom) : ''),
        ref: p.ref || '—',
        cr: (+p.montant || 0) - comOf(p.montant),
        db: 0,
      };
    }),
    ...(S.mktSale || []).map((x) => {
      const p = (S.mkt || []).find((q) => q.id === x.pid) || {};
      return {
        d: x.d,
        lib: 'Vente digitale (5 %) — ' + esc(p.titre || '') + ' · ' + esc(x.ach),
        ref: x.ref,
        cr: x.mt - x.com,
        db: 0,
      };
    }),
    ...(S.wd || []).map((w) => {
      const c = w.com != null ? w.com : Math.round(w.mt * COMT);
      return {
        d: w.d,
        lib:
          'Retrait des fonds — ' +
          esc(w.moyen) +
          (w.st === 'Refusée'
            ? ' (refusé)'
            : w.st === 'Payée'
              ? ' (payé)'
              : w.st === 'Approuvée'
                ? ' (en cours)'
                : ' (en attente)') +
          ' — commission 1,5 % : ' +
          F(c) +
          ' incluse',
        ref: w.id.slice(-6).toUpperCase(),
        cr: 0,
        db: w.st === 'Refusée' ? 0 : w.mt + c,
      };
    }),
    ...Object.entries(S.paie || {})
      .map(([k, r]) => {
        const id = k.split('|')[0],
          mo = k.split('|')[1],
          t = (S.staff || []).find((x) => x.id === id);
        if (!t || !r || r.st !== 'Payé') return null;
        const b = (t.type === 'Vacataire' ? t.base * (r.h || 0) : t.base) + (t.prime || 0),
          net = Math.max(0, b - (b * (S.ret.cnss + S.ret.its)) / 100 - (r.av || 0)),
          c = r.com != null ? r.com : Math.round(net * COMT);
        return {
          d: r.payD || r.date || mo + '-01',
          lib:
            'Salaire viré — ' +
            esc(t.nom + ' ' + t.prenom) +
            ' · ' +
            mo +
            ' — commission 1,5 % : ' +
            F(c) +
            ' incluse',
          ref: r.payRef || '—',
          cr: 0,
          db: net + c,
        };
      })
      .filter(Boolean),
  ].sort((a, b) => ('' + b.d).localeCompare('' + a.d));
  const TC = mov.reduce((a, m) => a + m.cr, 0),
    TD = mov.reduce((a, m) => a + m.db, 0),
    CTOT = t.com + t.mktCom + t.salCom + t.wdOutCom + t.wdPendCom;
  return `<div class="cd"><h2>Comment fonctionne votre argent</h2><ol style="padding-left:18px;margin:0"><li>Les parents paient en ligne (Fedapay) : les fonds arrivent directement sur la plateforme LERNIX.</li><li>LERNIX prélève sa commission : <b>5 % sur chaque vente de produit digital</b> (resources) et <b>1,5 % sur toutes les autres transactions</b> — versements, virements de salaires, retraits : tout entrant et tout sortant. Le net apparaît immédiatement dans votre solde.</li><li>Vous payez les salaires depuis ce solde : chaque virement vers le compte du professeur est tracé (compte, référence, commission incluse).</li><li>Le reste est retirable : la demande est traitée par LERNIX et l'argent part sous 3 jours.</li></ol></div>
<div class="kp"><div><b>${F(t.inc + t.mkt)}</b><span>Encaissé (versements + ventes digitales)</span></div><div><b>${F(CTOT)}</b><span>Commissions LERNIX (1,5 % + 5 % ventes)</span></div><div><b>${F(t.net)}</b><span>Net de l'école</span></div><div><b>${F(t.mkt)}</b><span>Ventes digitales (net 95 %)</span></div><div><b>${F(t.sal)}</b><span>Salaires payés (virements)</span></div><div><b class="ok">${F(t.dispo)}</b><span>Disponible au retrait</span></div><div><b>${t.wdPend ? F(t.wdPend + t.wdPendCom) : '–'}</b><span>Retraits en cours</span></div><div><b>${F(t.wdOut + t.wdOutCom)}</b><span>Retraits payés</span></div></div>
<div class="cd"><h2>Livre de compte — tout est tracé</h2>${mov.length ? `<div class="w"><table><tr><th>Date<th>Opération<th>Réf.<th class="r">Crédit (net)<th class="r">Débit</tr>${mov.map((m) => `<tr><td>${fd(m.d)}<td>${m.lib}<td>${esc(m.ref)}<td class="r" style="color:#1c7a3d">${m.cr ? '+' + F(m.cr) : '—'}<td class="r" style="color:#b3261e">${m.db ? '−' + F(m.db) : '—'}</tr>`).join('')}<tr><td colspan="3"><b>Total</b><td class="r"><b>+${F(TC)}</b><td class="r"><b>−${F(TD)}</b></tr></table></div><p class="mu">Vérification : crédits − débits = <b>${F(TC - TD)}</b>, soit exactement le solde disponible au retrait affiché ci-dessus. Un même chiffre partout : le compte est incontestable.</p>` : '<p class="mu">Aucune opération pour le moment : le livre se remplit dès le premier paiement en ligne, vente digitale ou versement enregistré.</p>'}</div>
<div class="cd"><h2>Retrait des fonds</h2><p class="mu">Vous lancez ici une demande de retrait ; l'administration LERNIX la traite, puis l'argent est envoyé sur votre compte Mobile Money ou bancaire <b>sous 3 jours après l'approbation</b>. Comme pour toute transaction sortante, la commission de <b>1,5 %</b> s'ajoute au montant viré (demandez 100 000 FCFA : le débit total est 101 500 FCFA).</p><button class="p" onclick="wdF()">Demander un retrait</button>${t.wd.length ? `<div class="w" style="margin-top:10px"><table><tr><th>Date de demande<th>Montant<th>Moyen<th>Destination<th>Statut<th></tr>${t.wd.map((w) => `<tr><td>${fd(w.d)}<td><b>${F(w.mt)}</b><td>${esc(w.moyen)}<td>${esc(w.dest)}<td>${wdBadge(w)}<td class="r">${w.st === 'En attente' ? '<button onclick="wdCancel(\'' + w.id + '\')">Annuler</button>' : ''}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune demande de retrait pour le moment.</p>'}</div>
<div class="cd"><h2>Paiement en ligne — géré par LERNIX</h2>${fda ? `<p class="mu"><b style="color:var(--gn,#0a1d3d)">✓ Connecté</b> — les parents paient directement sur la plateforme (page publique de votre école et espace élèves &amp; parents) via Fedapay : chaque transaction est créditée automatiquement, la commission de 1,5 % est déduite et le net alimente votre solde au retrait. Vous ne fournissez aucun moyen de paiement.</p>` : `<p class="mu"><b>L'API Fedapay n'est pas encore connectée.</b> L'administration LERNIX connecte l'API de paiement : les parents paieront alors directement sur la plateforme (Mobile Money et cartes). En attendant, enregistrez les versements reçus dans « Contributions » — chaque transaction porte déjà sa commission de 1,5 % et alimente votre solde de retrait, et tout basculera automatiquement dès la connexion.</p>`}</div>
<div class="cd"><h2>Autres volets financiers</h2><div class="row"><a class="bt" href="#paiements">Contributions & versements</a><a class="bt" href="#personnel">Paie du personnel (virements)</a><a class="bt" href="#market">Resources (ventes digitales — 5 %)</a><a class="bt" href="#abonnement">Abonnement & commission</a></div></div>`;
};
/* ================= Resources : produits digitaux ================= */
const MKTYPES = [
    'Cours en ligne',
    'TD (travaux dirigés)',
    'Sujet d’examen',
    'Épreuve',
    'Annale corrigée',
    'Support de cours',
    'Autre',
  ],
  MKTFMT = ['PDF', 'Document Word', 'Vidéo', 'Audio', 'Image', 'Archive ZIP', 'Autre'];
function mktFile(id) {
  let j = null;
  try {
    j = localStorage.getItem('scolyra-mkt-' + id);
  } catch (e) {}
  return j || '';
}
function mktBy(p) {
  if (p.by === 'ecole') return esc(S.school);
  const t = (S.staff || []).find((x) => x.id === p.by);
  return t ? esc(t.nom + ' ' + t.prenom) : '—';
}
const mktCard = (p) =>
  `<div class="cd" style="min-width:0"><h4 style="margin:0 0 4px">${esc(p.titre)}</h4><p class="mu" style="margin:0">${esc(p.type)} · ${esc(p.fmt)} · vendeur : ${mktBy(p)}</p>${p.desc ? `<p style="margin:6px 0 0">${esc(p.desc)}</p>` : ''}<div class="row" style="margin-top:8px;align-items:center"><b>${F(p.prix)}</b><span class="mu">dont 5 % plateforme : ${F(Math.round(p.prix * 0.05))}</span><span style="flex:1"></span><button class="p" onclick="buyF('${p.id}')">Acheter</button></div></div>`;
V.market = () => {
  return `<div class="cd"><h2>Resources — produits digitaux</h2><p class="mu">Vendez ici des cours en ligne, TD, sujets d'examens, épreuves et tout autre produit digital (PDF, vidéo, document, audio…). La publication est ouverte à l'école, aux professeurs et aux membres de l'administration. Sur chaque vente, la plateforme prélève <b>5 %</b> ; le net (95 %) est crédité au solde de l'école et apparaît dans le livre de compte.</p><button class="p" onclick="pubF('ecole')">Publier un produit digital</button> <a class="bt" href="#ecole-${curAcc().id}/resources">Voir la page publique</a></div>
<div class="cd"><h2>Produits publiés</h2>${(S.mkt || []).length ? `<div class="g2" style="gap:10px">${S.mkt.map((p) => mktCard(p)).join('')}</div>` : '<p class="mu">Aucun produit pour le moment : cliquez sur « Publier un produit digital » (cours, TD, sujets, épreuves…).</p>'}</div>
<div class="cd"><h2>Ventes réalisées</h2>${
    (S.mktSale || []).length
      ? `<div class="w"><table><tr><th>Date<th>Produit<th>Acheteur<th class="r">Prix<th class="r">Commission (5 %)<th class="r">Net vendeur<th>Réf.</tr>${S.mktSale
          .map((x) => {
            const p = (S.mkt || []).find((q) => q.id === x.pid) || {};
            return `<tr><td>${fd(x.d)}<td>${esc(p.titre || '')}<td>${esc(x.ach)}<td class="r">${F(x.mt)}<td class="r">${F(x.com)}<td class="r" style="color:#1c7a3d">${F(x.mt - x.com)}<td>${esc(x.ref)}</tr>`;
          })
          .join('')}</table></div>`
      : '<p class="mu">Aucune vente pour le moment : chaque vente porte la référence de la transaction Fedapay et son net apparaît dans « Finance ».</p>'
  }</div>`;
};
function pubF(by) {
  const me = by && by !== 'ecole' ? (S.staff || []).find((x) => x.id === by) : null;
  $('#dlg').innerHTML =
    `<h3>Publier un produit digital</h3>${me ? `<p class="mu">Vendeur : <b>${esc(me.nom + ' ' + me.prenom)}</b> — le net de chaque vente (95 %, après la commission de 5 %) est crédité à l'école et tracé à votre nom.</p>` : `<label>Vendeur<select id="pk"><option value="ecole">L’école</option>${(S.staff || []).map((t) => `<option value="${esc(t.id)}">${esc(t.nom + ' ' + t.prenom)} — ${esc(t.fonction)}</option>`).join('')}</select></label>`}
<div class="row"><label>Type de produit<select id="pky">${MKTYPES.map((t) => `<option>${t}</option>`).join('')}</select></label><label>Format du fichier<select id="pkf">${MKTFMT.map((t) => `<option>${t}</option>`).join('')}</select></label></div><label>Titre<input id="pkt" placeholder="Ex. Série d’exercices corrigés — BEPC mathématiques"></label><label>Description<input id="pkd"></label><div class="row"><label>Prix (FCFA)<input id="pkp" type="number" min="0"></label><label>Fichier<input id="pkfile" type="file"></label></div><p id="pke" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="pubGo('${me ? me.id : 'ecole'}')">Publier</button></div>`;
  $('#dlg').showModal();
}
function pubGo(by) {
  const t = $('#pkt').value.trim();
  if (!t) {
    $('#pke').textContent = 'Indiquez le titre du produit.';
    return;
  }
  const f = $('#pkfile').files[0];
  if (!f) {
    $('#pke').textContent = 'Choisissez le fichier à vendre (PDF, vidéo, document…).';
    return;
  }
  if (f.size > 2500000) {
    $('#pke').textContent = 'Fichier trop volumineux (max 2,5 Mo) : compressez-le puis republiez.';
    return;
  }
  const rd = new FileReader();
  rd.onload = (e) => {
    const p = {
      id: 'k' + Date.now(),
      titre: t,
      type: $('#pky').value,
      fmt: $('#pkf').value,
      desc: $('#pkd').value.trim(),
      prix: Math.max(0, Math.round(+$('#pkp').value || 0)),
      by,
    };
    try {
      localStorage.setItem('scolyra-mkt-' + p.id, e.target.result);
    } catch (err) {
      $('#pke').textContent = 'Stockage du navigateur plein : réduisez le fichier puis republiez.';
      return;
    }
    (S.mkt = S.mkt || []).unshift(p);
    lg(
      'marketplace',
      'publication',
      t + ' (' + p.type + ') — ' + F(p.prix) + ' — vendeur ' + (by === 'ecole' ? S.school : by),
    );
    save();
    X();
    go();
    alertDlg(
      'Produit publié',
      '« ' +
        t +
        " » est en vente dans les resources de votre école : il apparaît sur votre page publique et dans l'espace élèves & parents.",
    );
  };
  rd.readAsDataURL(f);
}
function buyF(pid) {
  const p = (S.mkt || []).find((x) => x.id === pid);
  if (!p) return;
  if (!FEDOK()) {
    alertDlg(
      'Paiement en ligne pas encore actif',
      'Le paiement en ligne (Mobile Money et cartes) sera encaissé directement par la plateforme LERNIX dès la connexion de l’API. Contactez le secrétariat de l’école en attendant.',
    );
    return;
  }
  $('#dlg').innerHTML =
    `<h3>Acheter — ${esc(p.titre)}</h3><p class="mu">${esc(p.type)} · ${esc(p.fmt)}</p>${p.desc ? `<p>${esc(p.desc)}</p>` : ''}<p>Prix : <b>${F(p.prix)}</b> — paiement sécurisé par LERNIX (Mobile Money et cartes), téléchargement immédiat après confirmation.</p><label>Nom complet<input id="bkn"></label><label>Téléphone ou e-mail<input id="bkc"></label><p id="bke" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="buyGo('${pid}')">Payer ${F(p.prix)}</button></div>`;
  $('#dlg').showModal();
}
function buyGo(pid) {
  const p = (S.mkt || []).find((x) => x.id === pid),
    n = $('#bkn').value.trim(),
    c = $('#bkc').value.trim();
  if (!n || !c) {
    $('#bke').textContent = 'Renseignez votre nom et un contact.';
    return;
  }
  const a = curAcc() || accs.find((x) => x.id === SEC) || accs.find((x) => x.id === CTX.pub),
    mt = p.prix,
    com = Math.round(mt * 0.05),
    ref = 'FEDA-MKT-' + Date.now().toString(36).toUpperCase();
  (S.mktSale = S.mktSale || []).unshift({ pid, d: today(), ach: n + ' (' + c + ')', mt, com, ref });
  if (a) {
    a.com = (a.com || 0) + com;
    a.comlog = a.comlog || [];
    a.comlog.unshift({ dt: today(), m: mt, c: com, motif: 'Vente digitale — ' + p.titre });
    pAccs();
  }
  lg(
    'marketplace',
    'vente',
    p.titre +
      ' — ' +
      F(mt) +
      ' à ' +
      n +
      ' — commission 5 % ' +
      F(com) +
      ' — net vendeur ' +
      F(mt - com),
    CTX.pub || SEC || curAcc().id,
  );
  if (CTX.pub) localStorage.setItem(dkey(CTX.pub), JSON.stringify(S));
  else save();
  X();
  go();
  const file = mktFile(p.id);
  if (file) {
    const dl = document.createElement('a');
    dl.href = file;
    dl.download = p.titre;
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  }
  alertDlg(
    'Paiement confirmé',
    'Merci pour votre achat ! Référence : ' +
      ref +
      '. Votre fichier « ' +
      p.titre +
      ' » est en cours de téléchargement.',
  );
}
/* ================= Réseau d'écoles : recherche, invitations, discussion ================= */
let NRQ = '',
  NTO = '';
function adr2(a) {
  let adr = '';
  try {
    const j = JSON.parse(localStorage.getItem(dkey(a.id)));
    adr = (j && j.site && j.site.adr) || '';
  } catch (e) {}
  return adr || '—';
}
V.reseau = () => {
  const me = curAcc() || {},
    q = (NRQ || '').toLowerCase().trim();
  const res = q
    ? accs.filter((a) => a.id !== me.id && (a.school || '').toLowerCase().includes(q))
    : [];
  const sent = (S.net && S.net.sent) || [],
    req = (S.net && S.net.req) || [],
    msgs = (S.net && S.net.msgs) || [];
  const linked = [
    ...sent.filter((x) => x.st === 'Acceptée').map((x) => x.to),
    ...req.filter((x) => x.st === 'Acceptée').map((x) => x.from),
  ];
  NTO = NTO && linked.includes(NTO) ? NTO : linked[0] || '';
  const th = msgs.filter(
    (m) => (m.from === NTO && m.to === me.id) || (m.to === NTO && m.from === me.id),
  );
  const nmOf = (id) => {
    const a = accs.find((x) => x.id === id);
    if (a) return a.school;
    const r = req.find((x) => x.from === id);
    if (r) return r.fromName;
    const s2 = sent.find((x) => x.to === id);
    return s2 ? s2.toName : '—';
  };
  return `<div class="cd"><h2>Réseau d'écoles</h2><p class="mu">Recherchez les établissements présents sur la plateforme, envoyez-leur une invitation et discutez directement entre écoles : projets communs, échanges de professeurs, compétitions scolaires… Tapez une partie du nom : toutes les écoles au nom semblable apparaissent.</p><div class="row"><label>Rechercher une école<input id="nq" value="${esc(NRQ)}" oninput="NRQ=this.value;go()" placeholder="Ex. Moderne"></label></div>${q ? (res.length ? `<div class="w"><table><tr><th>École<th>Localité<th></tr>${res.map((a) => `<tr><td><b>${esc(a.school)}</b>${sent.some((x) => x.to === a.id) ? ' <span class="b b2">invitation envoyée</span>' : ''}<td>${adr2(a)}<td class="r">${sent.some((x) => x.to === a.id) ? '' : '<button class="p" onclick="netInv(\'' + a.id + '\')">Envoyer une invitation</button>'}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune école ne correspond à « ' + esc(NRQ) + ' ».</p>') : '<p class="mu">Votre recherche affichera toutes les écoles au nom semblable.</p>'}</div>
<div class="cd"><h2>Invitations reçues</h2>${req.length ? `<div class="w"><table><tr><th>École<th>Date<th>Statut<th></tr>${req.map((r, i) => `<tr><td><b>${esc(r.fromName)}</b><td>${fd(r.d)}<td>${r.st === 'Acceptée' ? '<span class="b b1">Acceptée</span>' : r.st === 'Refusée' ? '<span class="b b2">Refusée</span>' : '<span class="b b2">En attente</span>'}<td class="r">${r.st === 'En attente' ? `<button class="p" onclick="netRsp(${i},1)">Accepter</button> <button onclick="netRsp(${i},0)">Refuser</button>` : ''}</tr>`).join('')}</table></div>` : '<p class="mu">Aucune invitation reçue pour le moment.</p>'}</div>
<div class="cd"><h2>Discussion entre écoles</h2>${linked.length ? `<div class="row"><label>École partenaire<select onchange="NTO=this.value;go()">${linked.map((id) => `<option value="${id}" ${id === NTO ? 'selected' : ''}>${esc(nmOf(id))}</option>`).join('')}</select></label></div><div class="w" style="max-height:280px;overflow:auto">${th.length ? th.map((m) => `<div style="margin:6px 0;text-align:${m.from === me.id ? 'right' : 'left'}"><span style="display:inline-block;background:${m.from === me.id ? 'var(--pr)' : '#eef3ee'};color:${m.from === me.id ? '#fff' : '#12241a'};padding:7px 11px;border-radius:12px;max-width:80%">${esc(m.text)}<br><small style="opacity:.75">${fd(m.d)}${m.from === me.id ? '' : ' · ' + esc(nmOf(m.from))}</small></span></div>`).join('') : '<p class="mu">Aucun message avec cette école : écrivez le premier.</p>'}</div><div class="row"><input id="nmt" placeholder="Votre message…" onkeydown="if(event.key==='Enter')netMsg()"><button class="p" onclick="netMsg()">Envoyer</button></div>` : '<p class="mu">Aucun partenariat pour le moment : acceptez une invitation reçue ou invitez une école pour ouvrir la discussion.</p>'}</div>`;
};
function netInv(id) {
  const a = accs.find((x) => x.id === id),
    me = curAcc() || {};
  if (!a || !me.id) return;
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(id)));
  } catch (e) {}
  if (!j || !j.students) {
    alertDlg(
      'École non disponible',
      'Les données de cette école ne sont pas accessibles depuis ce navigateur.',
    );
    return;
  }
  j.net = j.net || { req: [], sent: [], msgs: [] };
  j.net.req = j.net.req || [];
  if (j.net.req.some((x) => x.from === me.id)) {
    alertDlg('Déjà envoyée', 'Une invitation a déjà été envoyée à ' + a.school + '.');
    return;
  }
  j.net.req.unshift({ from: me.id, fromName: me.school || S.school, d: today(), st: 'En attente' });
  localStorage.setItem(dkey(id), JSON.stringify(j));
  S.net = S.net || { req: [], sent: [], msgs: [] };
  S.net.sent = S.net.sent || [];
  if (!S.net.sent.some((x) => x.to === id))
    S.net.sent.unshift({ to: id, toName: a.school, d: today(), st: 'En attente' });
  lg('reseau', 'invitation', 'Invitation envoyée à ' + a.school);
  save();
  go();
  alertDlg(
    'Invitation envoyée',
    'Votre invitation à ' +
      a.school +
      ' a été transmise : dès son acceptation, vos deux écoles pourront discuter directement.',
  );
}
function netRsp(i, ok) {
  S.net = S.net || { req: [], sent: [], msgs: [] };
  const r = (S.net.req || [])[i];
  if (!r) return;
  const me = curAcc() || {};
  S.net.req[i].st = ok ? 'Acceptée' : 'Refusée';
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(r.from)));
  } catch (e) {}
  if (j && j.net && j.net.sent) {
    const s2 = j.net.sent.find((x) => x.to === me.id);
    if (s2) s2.st = ok ? 'Acceptée' : 'Refusée';
    localStorage.setItem(dkey(r.from), JSON.stringify(j));
  }
  lg('reseau', ok ? 'lien accepté' : 'invitation refusée', r.fromName);
  save();
  go();
}
function netMsg() {
  const me = curAcc() || {},
    tx = $('#nmt').value.trim();
  if (!tx || !NTO) return;
  S.net = S.net || { req: [], sent: [], msgs: [] };
  S.net.msgs = S.net.msgs || [];
  S.net.msgs.push({ from: me.id, to: NTO, text: tx, d: today() });
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(NTO)));
  } catch (e) {}
  if (j && j.students) {
    j.net = j.net || { req: [], sent: [], msgs: [] };
    j.net.msgs = j.net.msgs || [];
    j.net.msgs.push({ from: me.id, to: NTO, text: tx, d: today() });
    localStorage.setItem(dkey(NTO), JSON.stringify(j));
  }
  save();
  go();
}
/* ================= Notes ================= */
V.notes = () => {
  const cl = clAll().filter((c) => lvl(c) !== 'Maternelle');
  if (!cl.includes(nc))
    nc = (S.students.find((s) => lvl(s.classe) !== 'Maternelle') || { classe: cl[0] }).classe;
  const sb = sbFor(nc) || [];
  if (!sb.some((x) => x[0] === nm)) nm = (sb[0] || [''])[0];
  np = np || S.per;
  return `<div class="cd"><div class="row"><select onchange="nc=this.value;go()">${clsOpts(nc).replace(/<optgroup label="Enseignement maternel">.*?<\/optgroup>/, '')}</select><select onchange="nm=this.value;go()">${sb.map((x) => `<option ${x[0] === nm ? 'selected' : ''}>${x[0]}</option>`).join('')}</select><select onchange="np=this.value;go()">${PER.map((p) => `<option ${p === np ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
<p class="mu">Notes sur 20. I = interrogations, D = devoirs, C = composition. Moyenne de la matière = moyenne de (I et D), puis moyenne avec la composition. Enregistrement automatique.</p>
<div class="w"><table><tr><th>Élève${cnSL()
    .map((t) => `<th>${esc(t.lbl)}`)
    .join('')}<th>Moyenne</tr>${
    S.students
      .filter((s) => s.classe === nc)
      .map(
        (s) =>
          `<tr><td>${esc(s.nom + ' ' + s.prenom)}${SL.map((t) => `<td><input type="number" min="0" max="${cnBareme()}" step="0.25" value="${nt(s, nm, np, t) ?? ''}" onchange="setN('${s.id}','${t}',this.value)">`).join('')}<td id="mv${s.id}"><b>${mm(s, nm, np) == null ? '–' : D(mm(s, nm, np))}</b></tr>`,
      )
      .join('') || '<tr><td class="mu">Aucun élève dans cette classe.</tr>'
  }</table></div></div>`;
};
function setN(id, t, v) {
  const k = [id, nm, np, t].join('|');
  if (v === '' || +v < 0 || +v > 20) delete S.notes[k];
  else S.notes[k] = +v;
  save();
  const s = byId(id),
    m = mm(s, nm, np);
  $('#mv' + id).innerHTML = '<b>' + (m == null ? '–' : D(m)) + '</b>';
  nb();
}
/* ================= Alertes ================= */
V.alertes = () => {
  const A = alerts().filter(
    (a) => (!fa || a.cat === fa) && (fst || (S.suivi[a.k] || {}).st !== 'Résolu'),
  );
  return `<div class="cd"><div class="row"><select onchange="fa=this.value;go()"><option value="">Toutes les catégories</option>${['Contribution', 'Notes', 'Assiduité', 'Discipline'].map((c) => `<option ${fa === c ? 'selected' : ''}>${c}</option>`).join('')}</select><select onchange="fst=this.value;go()"><option value="">À traiter et en suivi</option><option value="1" ${fst ? 'selected' : ''}>Inclure les alertes résolues</option></select></div><p class="mu">Alertes calculées automatiquement : retard de paiement après chaque échéance, moyenne sous 10, baisse de 2 points ou plus, matière sous 8, 3 absences ou plus en 30 jours, absence en cours sans sanction enregistrée.</p>${aTable(A)}</div>`;
};
/* ================= Annonces, actualités et résultats ================= */
let annImgData = '',
  annMediaData = '',
  annMediaType = '';
function imgDown(file, cb, max = 1000) {
  const r = new FileReader();
  r.onload = (e) => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / im.width),
        c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    im.src = e.target.result;
  };
  r.readAsDataURL(file);
}
const annL = () => [...(S.ann || [])].sort((a, b) => b.dt.localeCompare(a.dt)),
  uneA = () => (S.ann || []).find((x) => x.une);
V.annonces = () => {
  const L = annL();
  return `<div class="cd"><div class="row"><button class="p" onclick="annF()">Nouvelle publication</button></div><p class="mu">Publiez des annonces, actualités, événements et résultats d’examens sur la page publique de votre école. Chaque publication reste en ligne aussi longtemps que vous le souhaitez : vous en ajoutez d’autres quand vous voulez et vous les supprimez une par une. Marquez une publication « À la une » pour l’afficher dans la barre rouge en haut de votre page.</p>${L.length ? `<div class="w"><table><tr><th>Date<th>Type<th>Publication<th>À la une<th></tr>${L.map((x) => `<tr><td>${fd(x.dt)}<td><span class="b t${TYP.indexOf(x.type)}">${x.type}</span><td style="white-space:normal;min-width:260px"><b>${esc(x.titre)}</b>${x.mtype === 'vid' ? `<video class="annrow" src="${esc(x.media || x.img)}" muted preload="metadata"></video>` : x.img ? `<img class="annrow" src="${esc(x.img)}" alt="">` : ''}<br><span class="mu">${esc(x.txt).slice(0, 140)}${(x.txt || '').length > 140 ? '…' : ''}</span><td>${x.une ? '<span class="b t1">Oui</span>' : ''}<td class="r"><button onclick="annF('${x.id}')">Modifier</button> <button class="dngr" onclick="annDel('${x.id}')">Supprimer</button></tr>`).join('')}</table></div>` : '<p class="mu">Aucune publication pour le moment. Cliquez sur « Nouvelle publication » pour commencer.</p>'}</div>`;
};
function annF(id) {
  const x = S.ann.find((v) => v.id === id) || {};
  annImgData = '';
  annMediaData = '';
  annMediaType = '';
  window.__annCur = { img: x.img || '', media: x.media || '', mtype: x.mtype || '' };
  const isVid = x.mtype === 'vid';
  $('#dlg').innerHTML =
    `<h3>${id ? 'Modifier la' : 'Nouvelle'} publication</h3><div class="row"><label>Type de publication<select id="at">${TYP.map((t) => `<option ${t === x.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Date<input id="ad" type="date" value="${x.dt || today()}"></label></div><label>Titre<input id="at2" value="${esc(x.titre || '')}"></label><label>Texte<textarea id="ax" rows="4">${esc(x.txt || '')}</textarea></label><label>Média (facultatif) — image ou vidéo<input id="ai" type="file" accept="image/*,video/*" style="padding:6px" onchange="annUp(this)"><input id="au" placeholder="https://… (adresse d’une image)" value="${esc(x.media ? '' : x.img && !String(x.img).startsWith('data:') ? x.img : '')}" onchange="annUrl(this.value)"></label><div id="afitrow" style="display:${x.img && !isVid ? 'block' : 'none'};margin:6px 0"><span class="mu">Affichage de l’image :</span> <label style="display:inline-flex;gap:6px;align-items:center;margin:0"><input type="radio" name="afit" value="contain" ${x.fit !== 'cover' ? 'checked' : ''} style="width:auto"> Afficher l’image en entier</label> <label style="display:inline-flex;gap:6px;align-items:center;margin:0"><input type="radio" name="afit" value="cover" ${x.fit === 'cover' ? 'checked' : ''} style="width:auto"> Remplir le cadre (recadrée)</label></div><p id="apvw">${isVid ? `<video id="apv" src="${esc(x.media)}" controls style="display:block;max-width:100%;max-height:150px;border-radius:8px;margin:6px 0"></video>` : x.img ? `<img id="apv" src="${esc(x.img)}" alt="" style="display:block;max-width:100%;max-height:150px;border-radius:8px;margin:6px 0">` : ''}</p><label style="color:var(--tx);display:flex;gap:8px;align-items:center"><input type="checkbox" id="au2" style="width:auto" ${x.une ? 'checked' : ''}> À la une (affichée dans la barre rouge en haut de la page publique)</label><p id="ae" class="d"></p><div class="act"><button onclick="X()">Annuler</button><button class="p" onclick="saveAnn('${id || ''}')">Publier</button></div>`;
  $('#dlg').showModal();
}
function annPrev(u, vid) {
  const p = $('#apvw');
  if (p)
    p.innerHTML = vid
      ? `<video id="apv" src="${u}" controls style="display:block;max-width:100%;max-height:150px;border-radius:8px;margin:6px 0"></video>`
      : `<img id="apv" src="${u}" alt="" style="display:block;max-width:100%;max-height:150px;border-radius:8px;margin:6px 0">`;
  const fr = $('#afitrow');
  if (fr) fr.style.display = vid ? 'none' : 'block';
}
function annUrl(u) {
  const p = $('#apvw');
  if (p)
    p.innerHTML = u
      ? `<img id="apv" src="${esc(u)}" alt="" style="display:block;max-width:100%;max-height:150px;border-radius:8px;margin:6px 0">`
      : '';
  const fr = $('#afitrow');
  if (fr) fr.style.display = u ? 'block' : 'none';
  if (u) {
    annImgData = '';
    annMediaData = '';
    annMediaType = '';
  }
}
function annUp(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  $('#ae').textContent = '';
  if (/^video\//.test(f.type)) {
    if (f.size > 4e6) {
      $('#ae').textContent = 'Vidéo trop lourde (4 Mo maximum). Préférez une vidéo plus courte.';
      inp.value = '';
      return;
    }
    annMediaType = 'vid';
    annImgData = '';
    const r = new FileReader();
    r.onload = () => {
      annMediaData = r.result;
      annPrev(r.result, true);
    };
    r.readAsDataURL(f);
    return;
  }
  if (!/^image\//.test(f.type)) {
    $('#ae').textContent = 'Choisissez un fichier image ou vidéo.';
    return;
  }
  annMediaType = 'img';
  annMediaData = '';
  imgDown(f, (d) => {
    annImgData = d;
    annMediaData = d;
    annPrev(d, false);
  });
}
function saveAnn(id) {
  const t = $('#at2').value.trim();
  if (!t) {
    $('#ae').textContent = 'Le titre est obligatoire.';
    return;
  }
  const fit = (document.querySelector('input[name=afit]:checked') || {}).value || 'contain',
    url = $('#au').value.trim(),
    o = {
      id: id || 'n' + Date.now().toString(36),
      dt: $('#ad').value || today(),
      type: $('#at').value,
      titre: t,
      txt: $('#ax').value.trim(),
      une: $('#au2').checked,
      fit,
    };
  if (annMediaData) {
    if (annMediaType === 'vid') {
      o.media = annMediaData;
      o.mtype = 'vid';
      o.img = '';
    } else {
      o.img = annMediaData;
      o.media = '';
      o.mtype = 'img';
    }
  } else {
    const c = window.__annCur || {};
    if (url) {
      o.img = url;
      o.media = '';
      o.mtype = '';
    } else {
      o.img = c.img;
      o.media = c.media;
      o.mtype = c.mtype;
    }
  }
  if (o.une)
    S.ann.forEach((x) => {
      x.une = false;
    });
  if (id) {
    const i = S.ann.findIndex((x) => x.id === id);
    S.ann[i] = Object.assign(S.ann[i], o);
  } else S.ann.unshift(o);
  save();
  X();
  go();
  try {
    notifyParents(ses, {
      type: 'annonce',
      titre: 'Nouvelle annonce — ' + (o.type || 'publication'),
      corps: o.titre + (o.txt ? ' : ' + o.txt.slice(0, 180) : ''),
      lien: 'par',
    });
  } catch (e) {}
}
function annDel(id) {
  dlgConfirm(
    'Supprimer cette publication ?',
    'Elle disparaîtra de la page publique de votre école. Les autres publications sont conservées.',
    () => {
      S.ann = S.ann.filter((x) => x.id !== id);
      save();
      go();
    },
  );
}
