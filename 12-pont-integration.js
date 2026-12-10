/* ÉTAPE 10 — Pont d'intégration : E-LERNIX se monte À L'INTÉRIEUR de LERNIX (SAmount / elxOpenNL), sans fichier ni onglet séparé. */

/* ===================== E-LERNIX intégré à LERNIX — prélude + montage plein écran ===================== */
/* Convention LERNIX : S est une propriété globale (window.S), initialisée au chargement d'un établissement. */
if (typeof window.S === 'undefined') window.S = null;
/* Ce prélude fournit à l'interface E-LERNIX (shell partagé) les primitives déjà présentes dans
   LERNIX (p1/p3) et monte l'espace E-LERNIX en plein écran dans la page : le bouton « E-LERNIX »
   ouvre UNIQUEMENT E-LERNIX ; le bouton « ← LERNIX » de sa barre ramène vers l'application. */
const SALGO = typeof LOGO !== 'undefined' ? LOGO : '';
const SESGet = () => {
  try {
    return localStorage.getItem(SESK) || '';
  } catch (e) {
    return '';
  }
};
const SESSet = (v) => {
  try {
    v ? localStorage.setItem(SESK, v) : localStorage.removeItem(SESK);
  } catch (e) {}
};
const SAmig = (j) => {
  const E = typeof ELXE === 'function' ? ELXE() : null;
  if (!j.pedCfg) j.pedCfg = {};
  const pc = j.pedCfg;
  if (!Array.isArray(pc.periods) || !pc.periods.length)
    pc.periods = [
      { id: 'T1', nom: 'Trimestre 1', from: '', to: '' },
      { id: 'T2', nom: 'Trimestre 2', from: '', to: '' },
      { id: 'T3', nom: 'Trimestre 3', from: '', to: '' },
    ];
  if (!pc.coefs) pc.coefs = {};
  if (!pc.scale) pc.scale = 20;
  if (!pc.seuil) pc.seuil = 60;
  if (!pc.tentatives) pc.tentatives = 3;
  if (!pc.formule) pc.formule = 'moyenne pondérée par coefficient';
  if (!pc.payMode) pc.payMode = 'miparcours';
  if (!j.prg) j.prg = {};
  if (E) {
    E.bulls = E.bulls || [];
  }
};
const SALoad = (ec) => {
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(ec)));
  } catch (e) {}
  if (!j || !j.students) return false;
  S = j;
  SEC = ec;
  ses = ec;
  CTX.pub = ec;
  SAmig(S);
  return true;
};
const SAme = () => {
  const k = SAroute();
  if (k === 'el') {
    const st = elxStudent() || elxApp();
    return st
      ? st.name || st.nom + ' ' + (st.prenom || '') || st.email || 'apprenant'
      : 'apprenant';
  }
  if (k === 'pr') {
    const t = prT();
    return t ? (t.prenom ? t.nom + ' ' + t.prenom : t.name || t.nom) : 'enseignant';
  }
  if (k === 'ec') {
    const a = curAcc();
    return a ? a.school : 'administration';
  }
  return '';
};
const SAroute = () => {
  if (typeof ELS === 'function' && ELS()) return 'el';
  if (PSES()) return 'pr';
  if (SESGet()) return 'ec';
  return '';
};
const SAgoLernix = () => {
  SUnmount();
};
function toast(m) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = m;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
/* prT/prCls/prMats/pcMats sont fournis par LERNIX (p2/p3) avec les mêmes sémantiques */
const coefOf = (cl, mt) => {
  const a = (S && S.matCls && S.matCls[cl]) || [];
  const f = a.find((x) => (Array.isArray(x) ? x[0] : x) === mt);
  if (f && Array.isArray(f)) return +f[1] || 1;
  const c = ((S && S.classes) || []).find((x) => x.name === cl),
    cyc = (c && c.cyc) || cl;
  if (SUBX[cyc]) {
    const g = SUBX[cyc].find((x) => x[0] === mt);
    if (g) return +g[1] || 1;
  }
  if (SUBX[cl]) {
    const g2 = SUBX[cl].find((x) => x[0] === mt);
    if (g2) return +g2[1] || 1;
  }
  const pc = (S && S.pedCfg && S.pedCfg.coefs[cl]) || {};
  return +pc[mt] || 1;
};
/* montage plein écran */
function SAmount() {
  let r = document.getElementById('elxsa-root');
  if (!r) {
    r = document.createElement('div');
    r.id = 'elxsa-root';
    r.className = 'elxsa';
    r.innerHTML =
      '<div class="etopnav" id="elxsa-topnav"></div><div class="eapp" id="elxsa-app"><div class="spin"></div></div>';
    document.body.appendChild(r);
  }
  try {
    sessionStorage.setItem('elx-open', '1');
  } catch (e) {}
  /* la traduction automatique de LERNIX est suspendue sur ses vues « adm » : pas dans E-LERNIX */
  if (document.body.classList.contains('adm')) {
    document.body.dataset.elxAdm = '1';
    document.body.classList.remove('adm');
  }
  document.body.classList.add('elxsa-open');
  SAr();
  setTimeout(() => {
    if (typeof applyLang === 'function') applyLang();
  }, 60);
}
function SUnmount() {
  const r = document.getElementById('elxsa-root');
  if (r) r.remove();
  document.body.classList.remove('elxsa-open');
  if (document.body.dataset.elxAdm) {
    document.body.classList.add('adm');
    delete document.body.dataset.elxAdm;
  }
  try {
    sessionStorage.removeItem('elx-open');
  } catch (e) {}
  SA.parent = null;
}
/* le bouton « E-LERNIX » ouvre le système E-LERNIX intégré : plein écran par état,
   sans navigation par hash (LERNIX reste inchangé dessous, le bouton « ← LERNIX » démonte l'espace) */
function elxOpenNL() {
  SAmount();
}
if (location.hash === '#elxsa') {
  SAmount();
} else {
  let eo = '';
  try {
    eo = sessionStorage.getItem('elx-open') || '';
  } catch (e) {}
  if (eo === '1') setTimeout(SAmount, 80);
}
