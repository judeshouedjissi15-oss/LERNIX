/* ÉTAPE 4 — Moteur E-LERNIX : cours, modules, leçons, quiz, inscriptions, progression, attestations, mise en forme (ELXfmt). */

/* ===================== E-LERNIX — cours & scolarité à distance ===================== */
/* Couche moteur ("serveur") : toutes les décisions passent par ELX.* — l'UI ne décide jamais. */
const ELXCFG = {
  COM: 0.2,
  TZ: 'Africa/Porto-Novo',
  FILEMAX: 1200000,
  DEVMAX: 1500000,
  ETATS: {
    brouillon: 'Brouillon',
    programme: 'Programmé',
    inscr_ouvertes: 'Inscriptions ouvertes',
    inscr_fermees: 'Inscriptions fermées',
    publie: 'Publié',
    accessible: 'Accessible',
    suspendu: 'Suspendu',
    expire: 'Expiré',
    archive: 'Archivé',
  },
};
const ELXBLANK = () => ({
  v: 1,
  courses: [],
  enroll: [],
  prog: {},
  devoirs: [],
  subm: [],
  seances: [],
  notes: [],
  sync: [],
  tx: [],
  prolong: [],
  notifs: [],
  audit: [],
  apprenants: [],
  flags: {},
  seq: 1,
  noteCfg: { scale: 20, formule: 'moyenne pondérée par coefficient' },
});
const ELXE = () => {
  if (!S.elx) S.elx = ELXBLANK();
  const E = S.elx;
  [
    'courses',
    'enroll',
    'devoirs',
    'subm',
    'seances',
    'notes',
    'sync',
    'tx',
    'prolong',
    'notifs',
    'audit',
    'apprenants',
    'msg',
    'atts',
  ].forEach((k) => {
    if (!Array.isArray(E[k])) E[k] = [];
  });
  if (!E.prog) E.prog = {};
  if (!E.flags) E.flags = {};
  if (!E.noteCfg) E.noteCfg = { scale: 20, formule: 'moyenne pondérée par coefficient' };
  E.apprenants.forEach((a) => {
    if (!a.idn) a.idn = 'ELX-' + String(a.id).replace(/\D/g, '').padStart(4, '0');
    if (!a.par) a.par = 'PAR-' + String(a.id).replace(/\D/g, '').padStart(4, '0');
  });
  if (!S.pedCfg)
    S.pedCfg = {
      scale: 20,
      seuil: 60,
      tentatives: 3,
      formule: 'moyenne pondérée par coefficient',
      payMode: 'miparcours',
      periods: [],
    };
  if (!S.pedCfg.bullCats)
    S.pedCfg.bullCats = [
      { id: 'i1', label: '1er interro', kind: 'int' },
      { id: 'i2', label: '2ème interro', kind: 'int' },
      { id: 'd1', label: '1er devoir', kind: 'dev' },
      { id: 'd2', label: '2ème devoir', kind: 'dev' },
    ];
  if (!S.pedCfg.bullW) S.pedCfg.bullW = { int: 50, dev: 50 };
  return E;
};
const ELXSAVE = () => {
  const a = curAcc() || accs.find((x) => x.id === (SEC || CTX.pub));
  if (!a) return;
  try {
    localStorage.setItem(dkey(a.id), JSON.stringify(S));
  } catch (e) {
    alertDlg(
      'Stockage plein',
      'Le navigateur est plein : réduisez la taille des fichiers déposés.',
    );
  }
};
const elts = () => Date.now(),
  eldts = (v) => (v ? new Date(v).getTime() : 0);
const ELXNOW = () => new Date();
const elxLid = () => {
  const s = ELS();
  return s ? (s.mat ? 'el' + s.ec + 'm' + s.mat : 'el' + s.ec + 'a' + s.app) : '';
};
/* ---- session apprenant ---- */
const ELSSK = 'scolapro-elx-ls';
const ELS = () => {
  try {
    const j = JSON.parse(localStorage.getItem(ELSSK));
    return j && j.ec ? j : null;
  } catch (e) {
    return null;
  }
};
const ELSSet = (v) => {
  if (v) localStorage.setItem(ELSSK, JSON.stringify(v));
  else localStorage.removeItem(ELSSK);
  location.reload();
};
const elxStudent = () => {
  const s = ELS();
  if (!s || !s.mat) return null;
  return (S.students || []).find((x) => x.mat === s.mat) || null;
};
const elxApp = () => {
  const s = ELS();
  if (!s || !s.app) return null;
  return ELXE().apprenants.find((x) => x.id === s.app) || null;
};
const elxWho = () => {
  const s = ELS();
  const st = elxStudent();
  if (st && s)
    return {
      id: 'el' + s.ec + 'm' + st.mat,
      nom: st.name,
      cl: st.cl,
      mat: st.mat,
      type: 'élève scolarisé',
    };
  const ap = elxApp();
  if (ap) return { id: ap.id, nom: ap.nom, cl: ap.cl || '', mat: '', type: 'apprenant à distance' };
  return null;
};
const elxWhoName = (id) => {
  if (!id) return '—';
  if (id.startsWith('el' + SEC + 'm')) {
    const st = (S.students || []).find((x) => x.mat === id.slice(('el' + SEC + 'm').length));
    return st ? st.name : id;
  }
  const ap = ELXE().apprenants.find((x) => x.id === id);
  return ap ? ap.nom : id;
};
/* ---- journal & notifications ---- */
const ELXA = (w, act, det) => {
  const E = ELXE();
  E.audit.unshift({ at: elts(), who: w || 'système', act, det: det || '' });
  if (E.audit.length > 400) E.audit.length = 400;
};
const ELXN = (to, type, txt) => {
  const E = ELXE();
  if (!to) return;
  E.notifs.unshift({ to, type, txt, at: elts(), read: 0 });
  if (E.notifs.length > 300) E.notifs.length = 300;
};
const elxFmt = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  return isNaN(d)
    ? '—'
    : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' ' +
        d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
};
const elxFc = (v) => F(Math.round(v));
/* ---- identité de l'enseignant courant ---- */
const elxTch = () => {
  const t = prCur();
  if (t)
    return {
      id: t.t.id,
      nom: t.t.name || t.t.nom || 'Staff ' + t.t.id,
      cl: (t.t.affs || []).map((x) => x.cl),
      mt: [...new Set((t.t.affs || []).map((x) => x.mt).filter(Boolean))],
    };
  if (typeof TA !== 'undefined' && TA.dir) {
    const Sc = (typeof S !== 'undefined' && S) || {};
    const cls = (Sc.classes || []).filter((c) => !c.off).map((c) => c.name);
    const mts = [
      ...new Set(
        Object.values(Sc.matCls || {})
          .flat()
          .map((x) => (Array.isArray(x) ? x[0] : x))
          .filter(Boolean),
      ),
    ];
    return {
      id: 'DIR-' + (SEC || Sc.id || 'x'),
      nom: 'ADMINISTRATION',
      prenom: Sc.school || 'Établissement',
      cl: cls,
      mt: mts,
    };
  }
  return null;
};
/* ===================== PARTIE D — états, visibilité, inscription, accès ===================== */
const ELXetat = (c) => {
  const n = elts();
  if (c.arch) return 'archive';
  if (!c.pub) return 'brouillon';
  if (c.susp) return 'suspendu';
  const T = c.T || {};
  if (T.pubFrom && n < eldts(T.pubFrom)) return 'programme';
  if (T.accTo && n > eldts(T.accTo)) return 'expire';
  const ro = T.regFrom ? n >= eldts(T.regFrom) : true,
    rf = T.regTo ? n <= eldts(T.regTo) : true;
  if (T.accFrom && n < eldts(T.accFrom)) return ro && rf ? 'inscr_ouvertes' : 'inscr_fermees';
  if (!(ro && rf)) return 'inscr_fermees';
  return T.accTo && n > eldts(T.accTo) ? 'expire' : 'accessible';
};
const ELXvis = (c) => {
  const n = elts(),
    T = c.T || {};
  if (c.arch || c.susp || !c.pub) return false;
  if (T.pubFrom && n < eldts(T.pubFrom)) return false;
  if (T.pubTo && n > eldts(T.pubTo)) return false;
  return true;
};
const ELXcanEnr = (c) => {
  if (!ELXvis(c)) return { ok: false, why: 'Cours non visible' };
  const E0 = ELXE(),
    w0 = elxLid();
  if (w0 && E0.blk && E0.blk[w0]) return { ok: false, why: 'Compte bloqué par l’administration' };
  const T = c.T || {},
    n = elts();
  if (T.regFrom && n < eldts(T.regFrom))
    return { ok: false, why: 'Inscriptions pas encore ouvertes (le ' + elxFmt(T.regFrom) + ')' };
  if (T.regTo && n > eldts(T.regTo))
    return { ok: false, why: 'Inscriptions fermées depuis le ' + elxFmt(T.regTo) };
  return { ok: true };
};
const ELXenrOf = (c, w) => ELXE().enroll.find((e) => e.c === c.id && e.w === w);
const ELXaccUntil = (c, e) => {
  let u = c.T && c.T.accTo ? eldts(c.T.accTo) : 0;
  if (e && e.dur) u = Math.max(u, e.at + e.dur * 864e5);
  const E = ELXE();
  (E.prolong || []).forEach((p) => {
    if (p.co === c.id && (p.w === e.w || p.all)) u = Math.max(u, eldts(p.until));
  });
  return u;
};
const ELXcanAcc = (c, e) => {
  if (!e) return { ok: false, why: 'Non inscrit' };
  const n = elts(),
    T = c.T || {};
  const E0 = ELXE();
  if (e.w && E0.blk && E0.blk[e.w]) return { ok: false, why: 'Compte bloqué par l’administration' };
  if (c.susp) return { ok: false, why: 'Cours suspendu par le responsable' };
  if (T.accFrom && n < eldts(T.accFrom))
    return { ok: false, why: 'Accès au contenu à partir du ' + elxFmt(T.accFrom) };
  const u = ELXaccUntil(c, e);
  if (u && n > u)
    return {
      ok: false,
      why: 'Accès expiré le ' + elxFmt(u) + ' — vos résultats restent conservés',
    };
  if (
    +c.prix > 0 &&
    e.mid &&
    !e.midwaiv &&
    !ELXE().tx.find((x) => x.w === e.w && x.co === c.id && x.statut === 'confirmé')
  )
    return {
      ok: false,
      why: 'Contribution à régler — la moitié du cours est atteinte (rubrique « Paiements ») ; vos notes et résultats restent conservés',
    };
  return { ok: true, until: u };
};
/* ===================== PARTIE E — progression & déverrouillage ===================== */
const ELXprog = (w) => {
  const E = ELXE();
  if (!E.prog[w]) E.prog[w] = { done: {}, qz: {}, finish: {} };
  return E.prog[w];
};
const ELXlessons = (c) =>
  (c.modules || []).flatMap((m, mi) =>
    (m.lecons || []).map((l, li) => ({ l, m: mi, i: li, mod: m })),
  );
const ELXunlock = (c, mi, li, w) => {
  const ls = ELXlessons(c);
  const flat = ls.findIndex((x) => x.m === mi && x.i === li);
  if (flat < 0) return { ok: false, why: 'Leçon introuvable' };
  const cur = ls[flat];
  if (cur.mod.rel && eldts(cur.mod.rel) > elts())
    return {
      ok: false,
      why: 'Module planifié : disponible le ' + elxFmt(cur.mod.rel) + ' (planification du cours)',
    };
  if (flat <= 0) return { ok: true };
  const prev = ls[flat - 1];
  if (!prev) return { ok: false, why: 'Leçon introuvable' };
  const p = ELXprog(w),
    qz = prev.l.qz;
  if (!qz || !qz.qs || !qz.qs.length) return { ok: true };
  const r = p.qz[c.id + ':' + prev.m + ':' + prev.i] || [];
  if (r.some((x) => x.pending))
    return {
      ok: false,
      why:
        'Quiz de la leçon précédente « ' +
        (prev.l.t || 'sans titre') +
        ' » en attente de correction par le formateur',
    };
  const best = r.length ? Math.max(...r.map((x) => x.score || 0)) : 0;
  if (best >= (qz.seuil || 60)) return { ok: true };
  return {
    ok: false,
    why:
      'Quiz de la leçon précédente « ' +
      (prev.l.t || 'sans titre') +
      ' » non réussi (score requis ' +
      (qz.seuil || 60) +
      ' %)',
  };
};
const ELXqzSubmit = (c, mi, li, w, ans) => {
  const ls = ELXlessons(c),
    it = ls.find((x) => x.m === mi && x.i === li);
  if (!it) return { err: 'Leçon introuvable' };
  const qz = it.l.qz;
  if (!qz || !qz.qs || !qz.qs.length) return { err: 'Aucun quiz sur cette leçon' };
  const E = ELXE(),
    p = ELXprog(w),
    k = c.id + ':' + mi + ':' + li,
    tries = (p.qz[k] || []).length;
  const maxT = qz.tentatives || 3;
  if (tries >= maxT && !p.done[k])
    return { err: 'Tentatives épuisées (' + maxT + ') — demandez une dérogation à l’enseignant' };
  const detail = [];
  let autoN = 0,
    autoOk = 0;
  const essays = [];
  qz.qs.forEach((q, qi) => {
    const ty = q.type || 'radio';
    if (ty === 'radio') {
      autoN++;
      const g = ans[qi] === q.rep;
      if (g) autoOk++;
      detail.push({ qi, t: 'radio', g });
    } else if (ty === 'check') {
      autoN++;
      const want = Array.isArray(q.rep)
        ? q.rep
            .slice()
            .sort((a, b) => a - b)
            .join(',')
        : '';
      const got = Array.isArray(ans[qi])
        ? ans[qi]
            .slice()
            .sort((a, b) => a - b)
            .join(',')
        : '';
      const g = want !== '' && want === got;
      if (g) autoOk++;
      detail.push({ qi, t: 'check', g });
    } else if (ty === 'short') {
      autoN++;
      const v = String(ans[qi] == null ? '' : ans[qi])
        .trim()
        .toLowerCase();
      const g = (q.reps || []).some((x) => String(x).trim().toLowerCase() === v);
      if (g) autoOk++;
      detail.push({ qi, t: 'short', g, v: v.slice(0, 200) });
    } else {
      essays.push({ qi, txt: String(ans[qi] == null ? '' : ans[qi]).slice(0, 4000) });
      detail.push({ qi, t: 'essay', g: null });
    }
  });
  if (essays.length) {
    const at = {
      at: elts(),
      score: null,
      pass: false,
      pending: true,
      detail,
      auto: autoN ? Math.round((autoOk * 100) / autoN) : 0,
      essays,
    };
    (p.qz[k] = p.qz[k] || []).push(at);
    ELXA(
      w,
      'quiz rédigé',
      c.titre + ' — ' + it.l.t + ' (rédaction soumise, en attente de correction)',
    );
    ELXN(
      c.tch || c.by,
      'quiz',
      'Rédaction à corriger : « ' + (it.l.t || '') + ' » — ' + elxWhoName(w),
    );
    ELXSAVE();
    return { pending: true, auto: at.auto, tries: tries + 1, maxT };
  }
  const score = autoN ? Math.round((autoOk * 100) / autoN) : 0,
    pass = score >= (qz.seuil || 60);
  (p.qz[k] = p.qz[k] || []).push({ at: elts(), score, pass, detail });
  if (pass) p.done[k] = { at: elts(), score };
  ELXA(
    w,
    'quiz',
    c.titre +
      ' — ' +
      it.l.t +
      ' : ' +
      score +
      ' % (' +
      (pass ? 'réussi' : 'échoué') +
      ', tentative ' +
      (tries + 1) +
      '/' +
      maxT +
      ')',
  );
  ELXN(
    w,
    'quiz',
    pass
      ? 'Quiz réussi : ' + it.l.t + ' (' + score + ' %). Leçon suivante déverrouillée.'
      : 'Quiz échoué : ' +
          it.l.t +
          ' (' +
          score +
          ' %). Reprise possible selon les tentatives restantes.',
  );
  ELXSAVE();
  return { score, pass, tries: tries + 1, maxT };
};
/* Correction manuelle d'un quiz (rédactions/textes) — le formateur note l'essai et laisse un commentaire expliqué. */
const ELXqzGrade = (c, mi, li, w, note, comm, by) => {
  const E = ELXE(),
    p = ELXprog(w),
    k = c.id + ':' + mi + ':' + li;
  const ls = ELXlessons(c),
    it = ls.find((x) => x.m === mi && x.i === li);
  if (!it) return { err: 'Leçon introuvable' };
  const arr = p.qz[k] || [];
  const at = arr[arr.length - 1];
  if (!at || at.pending !== true)
    return { err: 'Aucune rédaction en attente de correction pour cet apprenant' };
  const n = Math.round(+note);
  if (isNaN(n) || n < 0 || n > 100) return { err: 'Note attendue entre 0 et 100 (% du quiz)' };
  at.score = n;
  at.pass = n >= (it.l.qz.seuil || 60);
  at.gr = { note: n, comm: String(comm || '').slice(0, 1000), by, at: elts() };
  at.pending = false;
  if (at.pass) p.done[k] = { at: elts(), score: n };
  ELXN(
    w,
    'quiz',
    'Correction de « ' +
      (it.l.t || '') +
      ' » : ' +
      n +
      ' %' +
      (comm ? ' — ' + comm : '') +
      (at.pass ? ' — leçon validée ✓' : ' — sous le seuil requis'),
  );
  ELXA(by, 'correction quiz', c.titre + ' — ' + elxWhoName(w) + ' : ' + n + ' %');
  ELXSAVE();
  return { ok: 1, pass: at.pass };
};
/* ===================== PARTIE F — séances de validation ===================== */
const ELXseanceAdd = (o, w) => {
  const E = ELXE(),
    s = { id: 'se' + E.seq++, at: elts(), by: w, res: {}, pres: {}, reports: [], insc: [] };
  Object.assign(s, o);
  E.seances.push(s);
  ELXA(w, 'séance créée', o.titre + ' (' + o.type + ', le ' + o.date + ')');
  ELXSAVE();
  return s;
};
const ELXseanceOf = (id) => ELXE().seances.find((x) => x.id === id);
const ELXseanceInsc = (id, w) => {
  const s = ELXseanceOf(id);
  if (!s) return { err: 'Séance introuvable' };
  if (s.maxN && s.insc.length >= s.maxN && !s.insc.includes(w))
    return { err: 'Complet (' + s.maxN + ' participants max)' };
  if (!s.insc.includes(w)) {
    s.insc.push(w);
    ELXA(w, 'inscription séance', s.titre);
    ELXSAVE();
  }
  return { ok: 1 };
};
const ELXseanceRes = (id, res, by) => {
  const s = ELXseanceOf(id);
  if (!s) return { err: 'Séance introuvable' };
  s.res = res;
  s.res.by = by;
  s.res.at = elts();
  ELXA(
    by,
    'résultat séance',
    s.titre +
      ' → ' +
      (res.statut || '—') +
      (res.note != null && res.note !== '' ? ' / note ' + res.note : ''),
  );
  ELXSAVE();
  return { ok: 1 };
};
const ELXseanceReport = (id, newDate, by) => {
  const s = ELXseanceOf(id);
  if (!s) return { err: 'Séance introuvable' };
  s.reports.push({ from: s.date, to: newDate, at: elts(), by });
  s.date = newDate;
  s.insc.forEach((w) =>
    ELXN(w, 'séance', 'Séance reportée : « ' + s.titre + ' » → nouvelle date le ' + newDate),
  );
  ELXA(by, 'séance reportée', s.titre + ' → ' + newDate);
  ELXSAVE();
  return { ok: 1 };
};
const ELXobligMiss = (c, w) => {
  const E = ELXE();
  const obs = (E.seances || []).filter((s) => s.co === c.id && s.obl && s.obl !== 'fac');
  const done = obs.filter(
    (s) =>
      (s.ires && s.ires[w] && s.ires[w].statut === 'validé') ||
      (s.res && s.res.w === w && s.res.statut === 'validé'),
  );
  return obs.length - done.length;
};
/* Résultat INDIVIDUEL par participant (règle §8) : statut ∈ validé | non validé | absent | nouvelle séance — associé à l'apprenant, à la séance, au décideur et à la date. */
const ELXSEANST = ['validé', 'non validé', 'absent', 'nouvelle séance'];
const ELXseanceResOne = (id, w, statut, note, by) => {
  const s = ELXseanceOf(id);
  if (!s) return { err: 'Séance introuvable' };
  if (!ELXSEANST.includes(statut))
    return { err: 'Statut inconnu : ' + statut + ' (attendus : ' + ELXSEANST.join(', ') + ')' };
  s.ires = s.ires || {};
  s.ires[w] = { statut, note: note === '' || note == null ? null : +note, by, at: elts() };
  s.pres = s.pres || {};
  s.pres[w] = statut !== 'absent';
  ELXN(
    w,
    'séance',
    'Résultat de séance « ' +
      s.titre +
      ' » : ' +
      statut +
      (s.ires[w].note != null ? ' — note ' + s.ires[w].note : '') +
      ' (décision de l’encadrement)',
  );
  ELXA(
    by,
    'résultat individuel',
    'Séance « ' +
      s.titre +
      ' » — ' +
      elxWhoName(w) +
      ' : ' +
      statut +
      (s.ires[w].note != null ? ' / note ' + s.ires[w].note : ''),
  );
  ELXSAVE();
  return { ok: 1 };
};
const ELXseanceIres = (id) => {
  const s = ELXseanceOf(id);
  return s ? s.ires || {} : {};
};
/* Messagerie interne sécurisée (§12) — enveloppes stockées dans le store de l'établissement. */
const ELXmsgSend = (to, subj, body, by) => {
  const E = ELXE();
  if (!to || !Array.isArray(to) || !to.length) return { err: 'Destinataire manquant' };
  const m = {
    id: 'ms' + (E.seq || 0) + Math.floor(Math.random() * 1e4),
    from: by,
    to: to.slice(),
    subj: String(subj || '(sans objet)').slice(0, 140),
    body: String(body || '').slice(0, 6000),
    at: elts(),
    read: {},
  };
  E.msg = E.msg || [];
  E.msg.push(m);
  to.forEach((x) =>
    ELXN(x, 'message', 'Nouveau message : « ' + m.subj + ' » de ' + elxWhoName(by)),
  );
  ELXA(by, 'message envoyé', 'À ' + to.length + ' destinataire(s) — « ' + m.subj + ' »');
  ELXSAVE();
  return { ok: 1, id: m.id };
};
const ELXmsgRead = (id, by) => {
  const E = ELXE(),
    m = (E.msg || []).find((x) => x.id === id);
  if (!m) return { err: 'Message introuvable' };
  m.read[by] = elts();
  ELXSAVE();
  return { ok: 1 };
};
/* Attestations de suivi (§9) : délivrance contrôlée par le moteur, jamais par l'UI. */
/* Versements des revenus (§10) — anti double versement, traçable. */
const ELXverse = (txId, by, refMoyen) => {
  const E = ELXE(),
    t = E.tx.find((x) => x.id === txId);
  if (!t) return { err: 'Transaction introuvable' };
  if (t.statut && t.statut !== 'confirmé')
    return {
      err: 'Transaction non confirmée (' + (t.statut || 'en attente') + ') — versement impossible',
    };
  if (t.verse)
    return {
      err:
        'Versement déjà effectué le ' +
        new Date(t.verse.at).toLocaleString('fr-FR') +
        ' (réf. ' +
        (t.verse.ref || '—') +
        ') — double versement bloqué',
    };
  t.verse = { by, at: elts(), ref: String(refMoyen || '').slice(0, 60) };
  ELXA(
    by,
    'versement',
    'Transaction ' +
      t.ref +
      ' — bénéficiaire ' +
      t.beneT +
      ' : ' +
      (t.beneM || 0) +
      ' (' +
      (t.verse.ref || 'sans réf.') +
      ')',
  );
  ELXSAVE();
  return { ok: 1 };
};
const ELXattestIssue = (c, w, by) => {
  const E = ELXE();
  const chk = ELXcourseDone(c, w);
  if (!chk.ok) return { err: 'Cours non finalisable : ' + chk.why };
  E.atts = E.atts || [];
  const ex = E.atts.find((x) => x.c === c.id && x.w === w);
  if (ex) return { err: 'Attestation déjà délivrée (' + ex.id + ')' };
  const a = {
    id: 'at' + E.seq++,
    c: c.id,
    titre: c.titre,
    w,
    nom: elxWhoName(w),
    moy: ELXmoy(w),
    at: elts(),
    by,
  };
  E.atts.push(a);
  ELXN(w, 'attestation', 'Attestation délivrée : « ' + c.titre + ' »');
  ELXA(by, 'attestation délivrée', elxWhoName(w) + ' — ' + c.titre + ' (moyenne ' + a.moy + ')');
  ELXSAVE();
  return { ok: 1, id: a.id };
};
const ELXcourseDone = (c, w) => {
  const ls = ELXlessons(c),
    p = ELXprog(w);
  const notDone = ls.filter(
    (x) => x.l.qz && x.l.qz.qs && x.l.qz.qs.length && !p.done[c.id + ':' + x.m + ':' + x.i],
  );
  if (notDone.length)
    return { ok: false, why: notDone.length + ' leçon(s) avec quiz non réussie(s)' };
  const miss = ELXobligMiss(c, w);
  if (miss) return { ok: false, why: miss + ' séance(s) de validation obligatoire restante(s)' };
  return { ok: true };
};
/* ===================== PARTIE G — devoirs, interrogations, examens ===================== */
const ELXdevAdd = (o, w) => {
  const E = ELXE(),
    d = { id: 'dv' + E.seq++, at: elts(), by: w, versions: [] };
  Object.assign(d, o);
  E.devoirs.push(d);
  const who = o.cible || [];
  who.forEach((x) =>
    ELXN(
      x,
      'devoir',
      (o.type || 'Devoir') + ' publié : « ' + o.titre + ' » — à rendre avant le ' + o.deadline,
    ),
  );
  ELXA(
    w,
    'évaluation publiée',
    (o.type || 'Devoir') + ' : ' + o.titre + ' (échéance ' + o.deadline + ')',
  );
  ELXSAVE();
  return d;
};
const ELXdevOf = (id) => ELXE().devoirs.find((x) => x.id === id);
const ELXdevSubmit = (id, w, fname, fdata) => {
  const d = ELXdevOf(id);
  if (!d) return { err: 'Devoir introuvable' };
  if (eldts(d.deadline) < elts())
    return {
      err: 'Échéance dépassée (le ' + d.deadline + ') — demandez une reprise à l’enseignant',
    };
  if (!/\.(docx|xlsx|pdf)$/i.test(fname || ''))
    return { err: 'Format refusé : seuls DOCX, XLSX et PDF sont acceptés' };
  if ((fdata || '').length > ELXCFG.FILEMAX)
    return {
      err:
        'Fichier trop volumineux (max ' +
        Math.round(ELXCFG.FILEMAX / 1000) +
        ' Ko en dépôt direct)',
    };
  const E = ELXE();
  let sm = E.subm.find((x) => x.d === id && x.w === w);
  if (!sm) {
    sm = { d: id, w, vers: [], at: elts() };
    E.subm.push(sm);
  }
  if (d.reprise && sm.vers.length && !d.reprise.includes(w))
    return { err: 'Nouvelle soumission bloquée : l’enseignant demande d’abord une reprise' };
  sm.vers.push({ at: elts(), name: fname, data: fdata });
  sm.at = elts();
  delete sm.rejet;
  ELXA(w, 'devoir déposé', d.titre + ' — ' + fname);
  ELXN(d.by, 'devoir', 'Dépôt reçu : « ' + d.titre + ' » par ' + elxWhoName(w));
  ELXSAVE();
  return { ok: 1 };
};
const ELXdevGrade = (id, w, note, obs, by) => {
  const E = ELXE(),
    sm = E.subm.find((x) => x.d === id && x.w === w),
    d = ELXdevOf(id);
  if (!sm || !d) return { err: 'Soumission introuvable' };
  sm.gr = { note: +note, bareme: d.bareme || 20, obs: obs || '', by, at: elts() };
  ELXN(
    w,
    'note',
    'Correction disponible : « ' + d.titre + ' » — note ' + +note + '/' + (d.bareme || 20),
  );
  ELXA(by, 'correction', d.titre + ' — ' + elxWhoName(w) + ' : ' + +note + '/' + (d.bareme || 20));
  ELXSAVE();
  return { ok: 1 };
};
const ELXdevReprise = (id, w, by) => {
  const E = ELXE(),
    d = ELXdevOf(id);
  if (!d) return { err: 'Devoir introuvable' };
  d.reprise = d.reprise || [];
  if (!d.reprise.includes(w)) d.reprise.push(w);
  const sm = E.subm.find((x) => x.d === id && x.w === w);
  if (sm) sm.rejet = true;
  ELXN(w, 'devoir', 'Nouvelle soumission demandée : « ' + d.titre + ' »');
  ELXA(by, 'reprise demandée', d.titre + ' — ' + elxWhoName(w));
  ELXSAVE();
  return { ok: 1 };
};
/* ===================== PARTIE H — notes, moyennes, dossier scolaire ===================== */
const ELXnoteAdd = (w, mat, val, coef, type, periode, by, cat) => {
  const E = ELXE();
  const n = {
    id: 'n' + E.seq++,
    w,
    mat,
    val: +val,
    coef: +coef || 1,
    type: type || 'devoir',
    cat: cat || null,
    periode: periode || S.per || '',
    at: elts(),
    by,
    valid: false,
    vers: [],
  };
  n.vers.push({ val: +val, at: elts(), by });
  E.notes.push(n);
  ELXN(
    w,
    'note',
    'Nouvelle note : ' + mat + ' — ' + +val + ' (période ' + (periode || S.per || '—') + ')',
  );
  ELXA(by, 'note saisie', elxWhoName(w) + ' · ' + mat + ' : ' + +val);
  ELXSAVE();
  return n;
};
const ELXnoteMod = (nid, val, by, why) => {
  const E = ELXE(),
    n = E.notes.find((x) => x.id === nid);
  if (!n) return { err: 'Note introuvable' };
  if (n.valid)
    return {
      err: 'Note déjà validée (synchronisée) : non modifiable — passez par une nouvelle version officielle',
    };
  n.vers.push({ val: +val, at: elts(), by, why: why || '' });
  n.val = +val;
  n.by = by;
  ELXA(
    by,
    'note modifiée',
    elxWhoName(n.w) + ' · ' + n.mat + ' → ' + +val + (why ? ' (' + why + ')' : ''),
  );
  ELXSAVE();
  return { ok: 1 };
};

const ELXCOL = {
  bleu: '#1d4ed8',
  rouge: '#d32f2f',
  vert: '#15803d',
  orange: '#ea580c',
  jaune: '#b45309',
  violet: '#7c3aed',
};
const ELXfmt = (s) => {
  if (!s) return '';
  let h = esc(s);
  h = h.replace(
    /\{c:([a-z]+)\}([\s\S]*?)\{\/c\}/g,
    (m, c, x) =>
      '<span style="color:' + (ELXCOL[c] || '#1d4ed8') + ';font-weight:600">' + x + '</span>',
  );
  h = h.replace(/\{b\}([\s\S]*?)\{\/b\}/g, '<b>$1</b>');
  h = h.replace(/\{l:([^}|]+)\|([^{}]*?)\}\s*\{\/l\}/g, (m, u, x) => {
    const su = u.trim();
    if (!/^(https?:\/\/|mailto:)/i.test(su)) return x;
    return (
      '<a href="' +
      su +
      '" target="_blank" rel="noopener" style="color:#1d4ed8;font-weight:600;text-decoration:underline">' +
      (x || su) +
      '</a>'
    );
  });
  return h;
};
const ELXmoy = (w, periode) => {
  const E = ELXE();
  let sp = 0,
    sc = 0;
  E.notes
    .filter((n) => n.w === w && (!periode || n.periode === periode))
    .forEach((n) => {
      sp += n.val * n.coef;
      sc += n.coef;
    });
  return sc ? sp / sc : null;
};
const ELXmoyParMat = (w, periode) => {
  const E = ELXE(),
    o = {};
  E.notes
    .filter((n) => n.w === w && (!periode || n.periode === periode))
    .forEach((n) => {
      (o[n.mat] = o[n.mat] || []).push(n);
    });
  return Object.keys(o).map((m) => ({
    mat: m,
    moy: o[m].reduce((s, n) => s + n.val * n.coef, 0) / o[m].reduce((s, n) => s + n.coef, 0),
    coef: o[m][0].coef,
    n: o[m].length,
  }));
};
const ELXmoyCat = (w, periode) => {
  const E = ELXE(),
    cats = S.pedCfg.bullCats || [],
    W = S.pedCfg.bullW || { int: 50, dev: 50 };
  const byMat = {};
  E.notes
    .filter((n) => n.w === w && (!periode || n.periode === periode))
    .forEach((n) => {
      const m = byMat[n.mat] || (byMat[n.mat] = { cat: {}, coef: n.coef || 1 });
      (m.cat[n.cat || '_'] = m.cat[n.cat || '_'] || []).push(n);
    });
  return Object.keys(byMat).map((mat) => {
    const o = byMat[mat];
    const cavg = (k) => {
      const a = o.cat[k] || [];
      return a.length
        ? a.reduce((s, n) => s + n.val * n.coef, 0) / a.reduce((s, n) => s + n.coef, 0)
        : null;
    };
    const c = {};
    cats.forEach((ct) => {
      c[ct.id] = cavg(ct.id);
    });
    const kindAvg = (k) => {
      const arr = cats
        .filter((x) => x.kind === k)
        .map((x) => c[x.id])
        .filter((v) => v != null);
      return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : null;
    };
    const moyI = kindAvg('int'),
      moyD = kindAvg('dev');
    const oth = o.cat['_'] || [];
    const moyOth = oth.length
      ? oth.reduce((s, n) => s + n.val * n.coef, 0) / oth.reduce((s, n) => s + n.coef, 0)
      : null;
    let moyMat;
    if (moyI != null && moyD != null)
      moyMat = (moyI * (W.int || 50) + moyD * (W.dev || 50)) / ((W.int || 50) + (W.dev || 50));
    else moyMat = moyI != null ? moyI : moyD != null ? moyD : moyOth;
    return {
      mat,
      coef: o.coef,
      c,
      moyI,
      moyD,
      moyMat,
      n: Object.keys(o.cat).reduce((s, k) => s + o.cat[k].length, 0),
    };
  });
};
const ELXsyncCheck = (w) => {
  const E = ELXE();
  const mats = ELXmoyParMat(w);
  if (!mats.length) return { ok: false, why: 'Aucune note saisie' };
  const coursesEnr = E.enroll.filter((e) => e.w === w);
  const oblig = [];
  coursesEnr.forEach((e) => {
    const c = E.courses.find((x) => x.id === e.c);
    if (c && c.attest) oblig.push({ c, miss: ELXobligMiss(c, w) });
  });
  const miss = oblig.filter((o) => o.miss > 0);
  if (miss.length)
    return {
      ok: false,
      why:
        'Séances de validation obligatoires manquantes : ' + miss.map((o) => o.c.titre).join(', '),
    };
  return { ok: true, mats, anchors: mats.length };
};
const ELXsyncSubmit = (w, by) => {
  const E = ELXE(),
    chk = ELXsyncCheck(w);
  if (!chk.ok) return chk;
  const s = {
    id: 'sy' + E.seq++,
    w,
    ec: SEC || CTX.pub || (ELS() && ELS().ec) || '',
    at: elts(),
    by,
    statut: 'soumis',
    data: chk.mats.map((m) => ({ mat: m.mat, moy: Math.round(m.moy * 100) / 100, coef: m.coef })),
    moy: ELXmoy(w),
  };
  E.sync.push(s);
  ELXA(by, 'synchronisation soumise', elxWhoName(w) + ' — moyenne ' + s.moy);
  ELXSAVE();
  return { ok: 1, id: s.id };
};
const ELXsyncDecide = (sid, ok, by, comm) => {
  const E = ELXE(),
    s = E.sync.find((x) => x.id === sid);
  if (!s) return { err: 'Dossier introuvable' };
  if (s.statut !== 'soumis') return { err: 'Décision déjà enregistrée (' + s.statut + ')' };
  s.statut = ok ? 'appliqué' : 'refusé';
  s.dec = { by, at: elts(), comm: comm || '' };
  if (ok) {
    const ec = s.ec || SEC;
    const st = (S.students || []).find((x) => x.mat === s.w.slice(('el' + ec + 'm').length));
    if (st) {
      st.elxRes = st.elxRes || [];
      st.elxRes.push({
        periode: s.data.length ? s.data[0].periode : '',
        moy: s.moy,
        mats: s.data,
        at: elts(),
        by,
        sync: s.id,
      });
    }
    E.notes
      .filter((n) => n.w === s.w && !n.valid)
      .forEach((n) => {
        n.valid = true;
        n.vers.push({
          val: n.val,
          at: elts(),
          by: 'synchronisation dossier',
          why: 'validation officielle — note verrouillée',
        });
      });
  }
  ELXA(
    by,
    ok ? 'synchronisation appliquée' : 'synchronisation refusée',
    elxWhoName(s.w) + (comm ? ' — ' + comm : ''),
  );
  ELXN(
    s.w,
    'synchronisation',
    ok
      ? 'Vos résultats E-LERNIX ont été intégrés à votre dossier scolaire officiel.'
      : 'Synchronisation refusée : ' + (comm || 'voir l’administration'),
  );
  ELXSAVE();
  return { ok: 1 };
};
/* ===================== PARTIE I — paiements & commission 20 % ===================== */
const ELXtxOfRef = (ref) => ELXE().tx.find((x) => x.ref === ref);
const ELXpay = (w, c, ref) => {
  const E = ELXE();
  if (ELXtxOfRef(ref))
    return { err: 'Transaction déjà enregistrée (référence ' + ref + ') — double paiement bloqué' };
  const montant = +c.prix || 0;
  if (!(montant > 0)) return { err: 'Cours gratuit : inscription directe' };
  const bene = c.bene || 'etab';
  const t = {
    id: 'tx' + E.seq++,
    ref,
    at: elts(),
    w,
    co: c.id,
    lib: 'Cours : ' + c.titre,
    montant,
    com: Math.round(montant * ELXCFG.COM),
    beneM: montant - Math.round(montant * ELXCFG.COM),
    beneT: bene === 'tch' ? 'formateur' : 'établissement',
    beneN: bene === 'tch' ? c.tchN || '' : S.school || '',
    statut: 'en attente',
    methode: 'mobile money / dépôt',
  };
  E.tx.push(t);
  ELXA(
    w,
    'paiement déclaré',
    c.titre + ' — ' + elxFc(montant) + ' (commission LERNIX ' + elxFc(t.com) + ')',
  );
  ELXN(
    'adm',
    'paiement',
    'Paiement à confirmer : ' + c.titre + ' — ' + elxFc(montant) + ' par ' + elxWhoName(w),
  );
  ELXSAVE();
  return { ok: 1, id: t.id };
};
const ELXpayConfirm = (txId, by) => {
  const E = ELXE(),
    t = E.tx.find((x) => x.id === txId);
  if (!t) return { err: 'Transaction introuvable' };
  if (t.statut === 'confirmé') return { err: 'Déjà confirmée (double transaction bloquée)' };
  if (t.statut === 'remboursé') return { err: 'Transaction remboursée' };
  t.statut = 'confirmé';
  t.conf = { by, at: elts() };
  const c = E.courses.find((x) => x.id === t.co);
  const ex = E.enroll.find((e) => e.c === t.co && e.w === t.w);
  if (!ex && c)
    E.enroll.push({
      id: 'en' + E.seq++,
      c: c.id,
      w: t.w,
      at: elts(),
      dur: (c.T && c.T.durJ) || 0,
      pay: t.id,
    });
  ELXN(
    t.w,
    'paiement',
    'Paiement confirmé : « ' + (c ? c.title || c.titre : t.lib) + ' » — accès ouvert.',
  );
  ELXA(by, 'paiement confirmé', t.ref + ' — ' + elxFc(t.montant));
  ELXSAVE();
  return { ok: 1 };
};
const ELXrefund = (txId, by, why) => {
  const E = ELXE(),
    t = E.tx.find((x) => x.id === txId);
  if (!t) return { err: 'Transaction introuvable' };
  if (t.statut === 'remboursé') return { err: 'Déjà remboursée' };
  t.statut = 'remboursé';
  t.ref2 = { by, at: elts(), why: why || '' };
  E.enroll = E.enroll.filter((e) => !(e.pay === t.id));
  E.enroll
    .filter((e) => e.c === t.co && e.w === t.w)
    .forEach((e) => {
      e.mid = e.mid || elts();
      delete e.midwaiv;
    });
  ELXN(
    t.w,
    'paiement',
    'Paiement remboursé : ' +
      t.lib +
      (why ? ' — ' + why : '') +
      ' — l’accès au contenu est retiré (résultats et historique conservés).',
  );
  ELXA(by, 'remboursement', t.ref + ' — ' + elxFc(t.montant) + (why ? ' (' + why + ')' : ''));
  ELXSAVE();
  return { ok: 1 };
};
/* ===================== PARTIE D/E — prolongations, suspension, archivage ===================== */
const ELXprolong = (co, w, until, by, reason) => {
  const E = ELXE();
  const p = {
    id: 'pr' + E.seq++,
    co,
    w: w || '__all__',
    until,
    by,
    at: elts(),
    reason: reason || '',
  };
  E.prolong.push(p);
  const c = E.courses.find((x) => x.id === co);
  E.enroll
    .filter((e) => e.c === co && (w === '__all__' || e.w === w))
    .forEach((e) => {
      ELXN(
        e.w,
        'accès',
        'Accès prolongé jusqu’au ' + elxFmt(until) + ' : ' + (c ? c.titre : 'cours'),
      );
    });
  ELXA(
    by,
    'prolongation',
    (w === '__all__' ? 'toute la classe' : 'apprenant ' + elxWhoName(w)) +
      ' — ' +
      (c ? c.titre : co) +
      ' → jusqu’au ' +
      elxFmt(until) +
      (reason ? ' (' + reason + ')' : ''),
  );
  ELXSAVE();
  return { ok: 1 };
};
const ELXsetFlag = (co, flag, val, by) => {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === co);
  if (!c) return { err: 'Cours introuvable' };
  const old = c[flag];
  c[flag] = val;
  ELXA(
    by,
    'changement d’état',
    c.titre +
      ' : ' +
      (flag === 'susp'
        ? val
          ? 'suspendu'
          : 'réactivé'
        : flag === 'arch'
          ? val
            ? 'archivé'
            : 'désarchivé'
          : val
            ? 'publié'
            : 'dépublié') +
      ' (avant : ' +
      old +
      ')',
  );
  if (c.pub && !old && val === true) {
    E.enroll
      .filter((e) => e.c === co)
      .forEach((e) => ELXN(e.w, 'cours', 'Cours publié : « ' + c.titre + ' »'));
    (S.students || [])
      .filter((st) => c.cl && st.cl === c.cl)
      .forEach((st) => {
        const id = 'el' + (SEC || CTX.pub || '') + 'm' + st.mat;
        if (id.length > 5 && !E.enroll.some((x) => x.c === co && x.w === id))
          ELXN(
            id,
            'cours',
            'Nouveau cours publié pour votre classe : « ' +
              c.titre +
              ' » — inscrivez-vous depuis le catalogue.',
          );
      });
  }
  ELXSAVE();
  return { ok: 1 };
};
/* ---- apprenants distants : création / mot de passe / blocage (direction) ---- */
const ELXappCreate = (nom, email, cl, pw, by) => {
  const E = ELXE();
  if (!nom || !email || !pw || pw.length < 4)
    return { err: 'Nom, email et mot de passe (4+ caractères) requis' };
  if (E.apprenants.some((x) => x.email.toLowerCase() === String(email).toLowerCase()))
    return { err: 'Cet email a déjà un compte' };
  const a = {
    id: 'ela' + E.seq++,
    nom,
    email: String(email).toLowerCase(),
    pw: hsh('elx|' + pw),
    cl: cl || '',
    at: elts(),
    type: 'apprenant à distance',
  };
  const dig = String(a.id).replace(/\D/g, '').padStart(4, '0');
  a.idn = 'ELX-' + dig;
  a.par = 'PAR-' + dig;
  E.apprenants.push(a);
  ELXA(
    by,
    'compte apprenant créé',
    nom + ' (' + email + ') — identifiant ' + a.idn + ', code parents ' + a.par,
  );
  ELXN(
    a.id,
    'cours',
    'Bienvenue sur E-LERNIX ! Votre identifiant élève : ' +
      a.idn +
      ' — code parents (suivi et résultats) : ' +
      a.par +
      '. Conservez-les.',
  );
  ELXSAVE();
  return { ok: 1, id: a.id, idn: a.idn, par: a.par };
};
const ELXappReset = (id, pw, by) => {
  const E = ELXE(),
    a = E.apprenants.find((x) => x.id === id);
  if (!a) return { err: 'Compte introuvable' };
  if (!pw || pw.length < 4) return { err: 'Mot de passe trop court (4+ caractères)' };
  a.pw = hsh('elx|' + pw);
  ELXA(by, 'mot de passe apprenant réinitialisé', a.nom);
  ELXSAVE();
  return { ok: 1 };
};
const ELXappBlock = (id, reason, by) => {
  const E = ELXE(),
    a = E.apprenants.find((x) => x.id === id);
  if (!a) return { err: 'Compte introuvable' };
  E.blk = E.blk || {};
  E.blk['el' + (SEC || CTX.pub || '') + 'a' + a.id] = reason || '';
  ELXA(by, 'apprenant bloqué', a.nom + (reason ? ' — ' + reason : ''));
  ELXSAVE();
  return { ok: 1 };
};
const ELXappUnblock = (id, by) => {
  const E = ELXE(),
    a = E.apprenants.find((x) => x.id === id);
  if (!a) return { err: 'Compte introuvable' };
  if (E.blk) delete E.blk['el' + (SEC || CTX.pub || '') + 'a' + a.id];
  ELXA(by, 'apprenant débloqué', a.nom);
  ELXSAVE();
  return { ok: 1 };
};
/* ===================== expiration automatique & rappels ===================== */
/* Contribution à mi-parcours (règle : l'élève paie sa contribution une fois la moitié du cours atteinte). */
const ELXmidway = (c, w) => {
  const E = ELXE(),
    e = ELXenrOf(c, w);
  if (!e || !(+c.prix > 0)) return { due: false };
  if (E.tx.find((x) => x.w === w && x.co === c.id && x.statut === 'confirmé'))
    return { due: false, paid: true };
  const ls = ELXlessons(c),
    p = ELXprog(w);
  const dn = ls.filter((x) => p.done[c.id + ':' + x.m + ':' + x.i]).length;
  const pct = ls.length ? (dn * 100) / ls.length : 0;
  if (pct < 50) return { due: false, pct: Math.round(pct) };
  if (e.midwaiv) return { due: false, waived: true };
  if (!e.mid) {
    e.mid = elts();
    ELXN(
      w,
      'paiement',
      'Moitié de « ' +
        c.titre +
        ' » atteinte : votre contribution de ' +
        elxFc(c.prix) +
        ' est à régler (rubrique Paiements).',
    );
    ELXA(w, 'contribution due', '50 % du cours atteints — ' + c.titre);
    ELXSAVE();
    return { due: true, notified: true };
  }
  return { due: true };
};
/* Suivi et résultats — données du portail parents (lecture seule). */
const ELXparentView = (code) => {
  const E = ELXE(),
    a = E.apprenants.find(
      (x) =>
        (x.par || '').toUpperCase() ===
        String(code || '')
          .trim()
          .toUpperCase(),
    );
  if (!a)
    return {
      err: 'Code parents inconnu dans cet établissement — vérifiez le code auprès de l’établissement.',
    };
  const w = 'el' + (SEC || CTX.pub) + 'a' + a.id;
  const enr = E.enroll.filter((e) => e.w === w);
  const myCo = new Set(enr.map((e) => e.c));
  const crs = enr
    .map((e) => {
      const c = E.courses.find((x) => x.id === e.c);
      if (!c) return null;
      const ls = ELXlessons(c),
        p = ELXprog(w);
      const dn = ls.filter((x) => p.done[c.id + ':' + x.m + ':' + x.i]).length;
      return {
        c,
        pct: ls.length ? Math.round((dn * 100) / ls.length) : 0,
        fini: ELXcourseDone(c, w).ok,
      };
    })
    .filter(Boolean);
  let rates = 0;
  E.seances.forEach((s) => {
    if (!myCo.has(s.co)) return;
    const ir = (s.ires || {})[w];
    const past = s.date && eldts(s.date) < elts();
    if ((ir && ir.statut === 'absent') || (past && s.insc.includes(w) && !ir)) rates++;
  });
  const devs = E.devoirs.filter((d) => (d.cible || []).includes(w));
  const manq = devs.filter(
    (d) => eldts(d.deadline) < elts() && !E.subm.find((x) => x.d === d.id && x.w === w),
  ).length;
  return {
    a,
    w,
    crs,
    moyennes: ELXmoyParMat(w),
    moy: ELXmoy(w),
    rates,
    devs: devs.length,
    manq,
    tx: E.tx.filter((t) => t.w === w),
    act: E.audit
      .filter((x) => x.w === w)
      .slice(-12)
      .reverse(),
    ec: SEC || CTX.pub,
  };
};
const ELXsweep = () => {
  const E = ELXE(),
    n = elts(),
    w = elxLid();
  if (!w) return;
  const day = Math.floor(n / 864e5);
  E.enroll
    .filter((e) => e.w === w)
    .forEach((e) => {
      const c = E.courses.find((x) => x.id === e.c);
      if (!c) return;
      const u = ELXaccUntil(c, e);
      if (u && u > n && u - n < 7 * 864e5) {
        const k = 'exp7:' + e.id + ':' + day;
        if (!E.flags[k]) {
          E.flags[k] = 1;
          ELXN(w, 'expiration', 'Accès bientôt expiré : « ' + c.titre + ' » le ' + elxFmt(u));
        }
      }
      if (u && n > u) {
        const k = 'expd:' + e.id + ':' + day;
        if (!E.flags[k]) {
          E.flags[k] = 1;
          ELXN(
            w,
            'expiration',
            'Cours devenu inaccessible : « ' + c.titre + ' » (résultats conservés)',
          );
        }
      }
    });
};
/* ---- helper d'affichage d'état ---- */
const elxBadge = (et) =>
  '<span class="elxb elx-' + et + '">' + (ELXCFG.ETATS[et] || et) + '</span>';
/* ---- inscription (cours gratuit ou déjà payé) ---- */
const ELXenroll = (c, w) => {
  const E = ELXE(),
    chk = ELXcanEnr(c);
  if (!chk.ok) return chk;
  if (ELXenrOf(c, w)) return { ok: 1, already: 1 };
  if (
    (+c.prix || 0) > 0 &&
    (!S.pedCfg || S.pedCfg.payMode === 'avant') &&
    !E.tx.find((x) => x.co === c.id && x.w === w && x.statut === 'confirmé')
  )
    return { err: 'Paiement requis avant l’accès (' + elxFc(c.prix) + ')' };
  E.enroll.push({ id: 'en' + E.seq++, c: c.id, w, at: elts(), dur: (c.T && c.T.durJ) || 0 });
  ELXA(w, 'inscription', c.titre);
  ELXN(c.tch, 'inscription', 'Nouvelle inscription : ' + c.titre + ' — ' + elxWhoName(w));
  ELXSAVE();
  return { ok: 1 };
};
window.ELX = window.ELX || {
  etat: ELXetat,
  vis: ELXvis,
  canEnr: ELXcanEnr,
  canAcc: ELXcanAcc,
  unlock: ELXunlock,
  qz: ELXqzSubmit,
};
window.ELX.enroll = ELXenroll;
/* ===================== PARTIE J/K — espace apprenant ===================== */
const LX = {
  tab: 'acc',
  ci: null,
  mi: null,
  li: null,
  qq: null,
  tm: null,
  mc: '',
  f: '',
  prev: null,
};
const elxClOpt = (sel) => {
  const os = (S.classes || [])
    .map((c) => '<option ' + (c.name === sel ? 'selected' : '') + '>' + esc(c.name) + '</option>')
    .join('');
  return '<option value="">— classe —</option>' + os;
};
function elxLoginMat() {
  const m = $('#lxm').value.trim();
  const st = (S.students || []).find((x) => x.mat.toLowerCase() === m.toLowerCase());
  if (!st) {
    $('#lxerr').textContent = 'Matricule inconnu dans cet établissement.';
    return;
  }
  ELSSet({ ec: CTX.pub || SEC, mat: st.mat });
}
function elxLoginApp() {
  const em = $('#lxe').value.trim().toLowerCase(),
    pw = $('#lxp').value;
  const a = ELXE().apprenants.find(
    (x) => x.email.toLowerCase() === em && x.pw === hsh('elx|' + pw),
  );
  if (!a) {
    $('#lxerr').textContent = 'Email ou mot de passe incorrect.';
    return;
  }
  ELSSet({ ec: CTX.pub || SEC, app: a.id });
}
function elxCreerApp() {
  const nom = $('#cxn').value.trim(),
    em = $('#cxe').value.trim().toLowerCase(),
    pw = $('#cxp').value,
    cl = $('#cxc').value;
  if (!nom || !em || pw.length < 4) {
    $('#cxerr').textContent = 'Nom, email et mot de passe (4+ caractères) requis.';
    return;
  }
  const E = ELXE();
  if (E.apprenants.some((x) => x.email.toLowerCase() === em)) {
    $('#cxerr').textContent = 'Cet email a déjà un compte ici.';
    return;
  }
  const a = {
    id: 'ela' + E.seq++,
    nom,
    email: em,
    pw: hsh('elx|' + pw),
    cl,
    at: elts(),
    type: 'apprenant à distance',
  };
  const dig = String(a.id).replace(/\D/g, '').padStart(4, '0');
  a.idn = 'ELX-' + dig;
  a.par = 'PAR-' + dig;
  E.apprenants.push(a);
  ELXA(nom, 'compte apprenant créé', em + ' — identifiant ' + a.idn + ', code parents ' + a.par);
  ELXSAVE();
  const d = $('#dlg');
  d.innerHTML = `<h3>Votre compte E-LERNIX est créé ✓</h3>
 <p>Identifiant élève : <b>${a.idn}</b><br>Code parents (suivi et résultats) : <b>${a.par}</b></p>
 <p class="mu">Conservez ces codes : l'identifiant est demandé après la connexion (email + mot de passe) ; le code parents permet à vos parents de suivre vos résultats, vos séances ratées et vos paiements.</p>
 <div style="text-align:right"><button class="p" onclick="X();ELSSet({ec:(typeof CTX!=='undefined'&&CTX.pub)||SEC,app:'${a.id}'})">Entrer dans mon espace</button></div>`;
  d.showModal();
}
const lxPct = (c, w) => {
  const ls = ELXlessons(c);
  if (!ls.length) return 0;
  const p = ELXprog(w);
  const done = ls.filter((x) => p.done[c.id + ':' + x.m + ':' + x.i]).length;
  return Math.round((done * 100) / ls.length);
};
const lxDash = () => {
  const w = elxLid(),
    E = ELXE(),
    me = elxWho();
  ELXsweep();
  const enr = E.enroll.filter((e) => e.w === w);
  enr.forEach((e) => {
    const cc = E.courses.find((x) => x.id === e.c);
    if (cc && +cc.prix > 0) ELXmidway(cc, w);
  });
  const rows = enr
    .map((e) => {
      const c = E.courses.find((x) => x.id === e.c);
      if (!c) return null;
      return { c, e, et: ELXetat(c) };
    })
    .filter(Boolean);
  const toDo = (r) => {
    const ls = ELXlessons(r.c),
      p = ELXprog(w);
    const nx = ls.find(
      (x) => !p.done[r.c.id + ':' + x.m + ':' + x.i] && ELXunlock(r.c, x.m, x.i, w).ok,
    );
    return nx;
  };
  const devs = E.devoirs.filter((d) => {
    const tgt = d.cible || [];
    return tgt.includes(w) || (d.cls && d.cls === me.cl);
  });
  const pnd = devs.filter((d) => {
    const sm = E.subm.find((x) => x.d === d.id && x.w === w);
    return !sm && eldts(d.deadline) > elts();
  });
  const se = E.seances.filter((s) => s.insc.includes(w) || (s.res && s.res.w === w));
  const notifs = E.notifs.filter((n) => n.to === w),
    unread = notifs.filter((n) => !n.read).length;
  const mm = ELXmoyParMat(w);
  return `<div class="cd"><h3 class="sec">Bonjour ${esc(me ? me.nom : '—')}</h3>
 <p class="mu">${esc(me ? me.type : '')} · ${esc(S.school || '')} · Année ${esc(S.year || '')}</p>
 <div class="g3">
  <div><b>${rows.filter((r) => r.et === 'accessible').length}</b><span class="mu"> cours accessibles</span></div>
  <div><b>${pnd.length}</b><span class="mu"> devoirs en attente</span></div>
  <div><b>${unread}</b><span class="mu"> notifications</span></div>
 </div></div>
 <div class="cd"><h3 class="sec">Mes cours</h3>
 ${
   rows.length
     ? rows
         .map((r) => {
           const p = lxPct(r.c, w),
             nx = toDo(r);
           return `<div class="row" style="justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--bd);padding-top:10px;margin-top:10px">
    <div><b>${esc(r.c.titre)}</b> ${elxBadge(r.et)}<br><span class="mu">${esc(r.c.mt || '')} · progression ${p} %</span>${r.et === 'accessible' && nx ? '<br><span class="ok">Prochaine leçon : ' + esc(nx.l.t || '—') + '</span>' : ''}${r.et === 'expire' ? '<br><span class="mu">Contenu fermé — vos notes et résultats restent consultables.</span>' : ''}</div>
    <button class="bt" onclick="lxOpen('${r.c.id}')">Ouvrir</button></div>`;
         })
         .join('')
     : '<p class="mu">Aucun cours. Rendez-vous dans le catalogue pour vous inscrire.</p>'
 }
 </div>
 ${pnd.length ? `<div class="cd"><h3 class="sec">Devoirs en attente</h3>${pnd.map((d) => `<p>📌 <b>${esc(d.titre)}</b> — ${esc(d.type || 'devoir')} · échéance ${esc(d.deadline)} <button class="bt" onclick="LX.tab='dev';lxR()">Ouvrir</button></p>`).join('')}</div>` : ''}
 ${se.length ? `<div class="cd"><h3 class="sec">Séances de validation</h3>${se.map((s) => `<p>📅 <b>${esc(s.titre)}</b> — ${esc(s.type)} le ${esc(s.date)} ${s.res && s.res.w === w ? '· résultat : <b>' + esc(s.res.statut) + '</b>' : '· ' + (s.insc.includes(w) ? 'inscrit' : 'non inscrit') + ' <button class="bt" onclick="LX.tab=\'sea\';lxR()">Détails</button>'}</p>`).join('')}</div>` : ''}
 ${mm.length ? `<div class="cd"><h3 class="sec">Mes moyennes par matière</h3><div class="w"><table><tr><th>Matière<th>Moyenne<th>Coef<th>Notes</tr>${mm.map((m) => `<tr><td>${esc(m.mat)}</td><td><b>${Math.round(m.moy * 100) / 100}</b>${E.noteCfg.scale !== 20 ? '/' + E.noteCfg.scale : '/20'}</td><td>${m.coef}</td><td>${m.n}</td></tr>`).join('')}</table></div></div>` : ''}`;
};
const lxCat = () => {
  const w = elxLid(),
    E = ELXE(),
    me = elxWho();
  const cs = E.courses.filter((c) => ELXvis(c));
  const cats = cs
    .map((c) => {
      const en = ELXenrOf(c, w),
        ce = ELXcanEnr(c);
      return `<div class="row" style="justify-content:space-between;gap:10px;border-top:1px solid var(--bd);padding-top:10px;margin-top:10px">
  <div><b>${esc(c.titre)}</b> ${elxBadge(ELXetat(c))}<br><span class="mu">${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · ${esc(c.tchN || '')} · ${(c.modules || []).reduce((n, m) => n + (m.lecons || []).length, 0)} leçons · ${+c.prix > 0 ? '<b>' + elxFc(c.prix) + '</b>' : 'gratuit'}</span>
  ${c.desc ? '<br><span class="mu">' + esc(c.desc.slice(0, 140)) + '</span>' : ''}
  ${en ? '<br><span class="ok">Déjà inscrit' + (ELXcanAcc(c, en).ok ? ' — accès ouvert jusqu’au ' + elxFmt(ELXaccUntil(c, en)) : ' — accès : ' + esc(ELXcanAcc(c, en).why)) + '</span>' : ce.ok ? '<br><span class="ok">Inscriptions ouvertes</span>' : '<br><span class="mu">' + esc(ce.why) + '</span>'}</div>
  <div>${en ? '<button class="bt" onclick="lxOpen(\'' + c.id + '\')">Continuer</button>' : ce.ok ? (+c.prix > 0 ? '<button class="bt p" onclick="lxPay(\'' + c.id + '\')">Payer ' + elxFc(c.prix) + '</button>' : '<button class="bt p" onclick="lxEnroll(\'' + c.id + '\')">M’inscrire</button>') : '<button class="bt o" disabled>Indisponible</button>'}</div></div>`;
    })
    .join('');
  return `<div class="cd"><h3 class="sec">Catalogue E-LERNIX</h3><p class="mu">Cours en ligne de ${esc(S.school || 'cet établissement')} — visibilité, inscriptions et accès à durée limitée selon le calendrier fixé par l’enseignant.</p>${cats || '<p class="mu">Aucun cours visible actuellement.</p>'}</div>`;
};
function lxEnroll(cid) {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === cid),
    w = elxLid();
  const r = ELXenroll(c, w);
  alertDlg(
    r.ok ? 'Inscription confirmée' : 'Inscription refusée',
    r.ok
      ? 'Vous êtes inscrit : « ' + c.titre + ' ».'
      : ' ' + (r.err || r.why || 'Conditions non remplies'),
  );
  lxR();
}
function lxPay(cid) {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === cid),
    w = elxLid();
  const ref = 'ELX-' + cid + '-' + w.slice(-6);
  const r = ELXpay(w, c, ref);
  if (r.err) {
    alertDlg('Paiement', r.err);
    return;
  }
  const t = E.tx.find((x) => x.id === r.id);
  $('#app').insertAdjacentHTML(
    'beforeend',
    `<div class="cd" id="lxtx"><h3 class="sec">Paiement — ${esc(c.titre)}</h3>
 <p>Montant : <b>${elxFc(t.montant)}</b><br>Commission LERNIX (20 %) : ${elxFc(t.com)}<br>Part ${esc(t.beneT)} : ${elxFc(t.beneM)}</p>
 <p class="mu">Référence : <b>${esc(t.ref)}</b> — payez par Mobile Money / dépôt avec cette référence, puis l’administration confirme votre paiement : l’accès s’ouvre automatiquement après confirmation (aucun accès avant paiement confirmé).</p>
 <button class="bt p" onclick="document.getElementById('lxtx').remove()">Fermer</button></div>`,
  );
}
function lxOpen(cid) {
  LX.ci = cid;
  LX.tab = 'crs';
  LX.mi = null;
  LX.li = null;
  lxR();
}
const lxCrs = () => {
  const w = elxLid(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci);
  if (!c) return '<div class="cd">Cours introuvable.</div>';
  const prev = LX.prev === LX.ci;
  const e = ELXenrOf(c, w);
  if (!e && !prev) return '<div class="cd">Vous n’êtes pas inscrit à ce cours.</div>';
  const acc = prev ? { ok: true, until: c.T && c.T.accTo } : ELXcanAcc(c, e);
  const ls = ELXlessons(c),
    p = ELXprog(w);
  return `<div class="cd"><h3 class="sec">${esc(c.titre)}</h3><p class="mu">${esc(c.mt || '')} · ${esc(c.tchN || '')} ${elxBadge(ELXetat(c))} · progression ${lxPct(c, w)} %</p>
 ${c.desc ? '<p>' + esc(c.desc) + '</p>' : ''}${c.obj ? '<p class="mu"><b>Objectifs :</b> ' + esc(c.obj) + '</p>' : ''}
 ${!acc.ok ? '<p class="rd"><b>Accès restreint :</b> ' + esc(acc.why) + '</p><p class="mu">Vos notes, devoirs et résultats de ce cours restent consultables dans « Notes » et « Devoirs ».</p>' : ''}
 ${c.fin ? '<p class="mu">Fin d’accès prévue : ' + elxFmt(ELXaccUntil(c, e)) + '</p>' : ''}
 </div>
 ${ls
   .map((x) => {
     const k = c.id + ':' + x.m + ':' + x.i,
       done = p.done[k],
       un = prev ? { ok: true } : ELXunlock(c, x.m, x.i, w);
     return `<div class="cd row" style="justify-content:space-between;align-items:center;gap:10px">
   <div><b>${esc(x.mod.t || 'Module ' + (x.m + 1))}</b> · Leçon ${x.i + 1} : ${esc(x.l.t || 'sans titre')} ${done ? '<span class="ok">✔ terminée</span>' : ''}${x.l.qz && x.l.qz.qs && x.l.qz.qs.length ? ' · quiz (' + x.l.qz.qs.length + ' questions, seuil ' + (x.l.qz.seuil || 60) + ' %)' : ''}<br><span class="mu">${esc(x.l.d ? '' + x.l.d.slice(0, 120) + '…' : '')}</span></div>
   <div>${!acc.ok ? '<span class="mu">🔒</span>' : done ? '<button class="bt" onclick="lxLesson(' + x.m + ',' + x.i + ')">Revoir</button>' : un.ok ? '<button class="bt p" onclick="lxLesson(' + x.m + ',' + x.i + ')">Ouvrir</button>' : '<span class="mu">🔒 ' + esc(un.why) + '</span>'}</div></div>`;
   })
   .join('')}`;
};
function lxLesson(mi, li) {
  const w = elxLid(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci),
    e = ELXenrOf(c, w);
  const prev = LX.prev === LX.ci;
  const acc = prev ? { ok: true } : ELXcanAcc(c, e);
  if (!acc.ok) {
    alertDlg('Accès fermé', acc.why);
    return;
  }
  const un = prev ? { ok: true } : ELXunlock(c, mi, li, w);
  if (!un.ok) {
    alertDlg('Leçon verrouillée', un.why);
    return;
  }
  LX.mi = mi;
  LX.li = li;
  const ls = ELXlessons(c),
    it = ls.find((x) => x.m === mi && x.i === li);
  LX.qq = null;
  if (it.l.qz && it.l.qz.duree) {
    if (LX.tm) clearInterval(LX.tm);
    let rest = it.l.qz.duree * 60;
    LX.tm = setInterval(() => {
      rest--;
      const el = $('#lxtm');
      if (el) el.textContent = Math.floor(rest / 60) + ':' + ('0' + (rest % 60)).slice(-2);
      if (rest <= 0) {
        clearInterval(LX.tm);
        lxQzSubmit(true);
      }
    }, 1000);
  }
  LX.prev ? tcPrevR() : lxR();
}
const lxLessonView = () => {
  const w = elxLid(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci),
    ls = ELXlessons(c),
    it = ls.find((x) => x.m === LX.mi && x.i === LX.li);
  if (!it) return '<div class="cd">Leçon introuvable.</div>';
  const l = it.l;
  return `<div class="cd"><button class="bt o" onclick="LX.li=null;LX.prev?tcPrevR():lxR()">← Leçons</button>
 <h3 class="sec">${esc(l.t || 'Sans titre')}</h3>
 ${l.d ? '<div style="white-space:pre-line">' + esc(l.d) + '</div>' : '<p class="mu">Pas de contenu texte.</p>'}
 ${(l.res || [])
   .filter(Boolean)
   .map(
     (r) =>
       '<p>📎 <a href="' +
       esc(r.u) +
       '" target="_blank" rel="noopener">' +
       esc(r.t2 || r.k || r.u) +
       '</a> (' +
       esc(r.k || 'ressource') +
       ')</p>',
   )
   .join('')}
 ${l.qz && l.qz.qs && l.qz.qs.length ? lxQuizView(c, it) : '<p class="ok">✔ Leçon de lecture — marquez-la comme consultée.</p>'}
 ${!LX.prev && !(l.qz && l.qz.qs && l.qz.qs.length) ? '<button class="bt" onclick="lxMarkDone(' + LX.mi + ',' + LX.li + ')">Marquer la leçon comme terminée</button>' : ''}
 </div>`;
};
const lxQuizView = (c, it) => {
  const qz = it.l.qz;
  if (LX.prev === c.id)
    return `<h4>Quiz de la leçon ${it.i + 1} — ${qz.qs.length} question(s), seuil ${qz.seuil || 60} % (aperçu)</h4>
 ${qz.qs.map((q, qi) => `<div style="margin:10px 0"><b>${qi + 1}. ${esc(q.q)}</b><br>${q.ch.map((ch) => esc(ch)).join('<br>')}</div>`).join('')}
 <p class="mu">Aperçu « élève » : la soumission est désactivée.</p>`;
  const w = elxLid(),
    p = ELXprog(w),
    k = c.id + ':' + it.m + ':' + it.i,
    tries = (p.qz[k] || []).length;
  const maxT = qz.tentatives || 3,
    done = p.done[k];
  if (done)
    return (
      '<p class="ok">✔ Quiz réussi (meilleur score ' +
      Math.max(...p.qz[k].map((x) => x.score)) +
      ' %).</p>'
    );
  if (tries >= maxT)
    return (
      '<p class="rd">Tentatives épuisées (' +
      maxT +
      '/' +
      maxT +
      '). Demandez une dérogation à votre enseignant.</p>'
    );
  LX.qq = LX.qq || qz.qs.map(() => -1);
  return `<h4>Quiz de la leçon ${it.i + 1} — ${qz.qs.length} question(s), seuil ${qz.seuil || 60} %, tentatives ${tries + 1}/${maxT} ${qz.duree ? '· temps ' + qz.duree + ' min <b id="lxtm"></b>' : ''}</h4>
 ${qz.qs.map((q, qi) => `<div style="margin:10px 0"><b>${qi + 1}. ${esc(q.q)}</b><br>${q.ch.map((ch, ci) => `<label style="display:block"><input type="radio" name="lqq${qi}" onchange="LX.qq[${qi}]=${ci}"> ${esc(ch)}</label>`).join('')}</div>`).join('')}
 <button class="bt p" onclick="lxQzSubmit()">Soumettre le quiz</button>`;
};
function lxQzSubmit(to) {
  if (LX.prev) {
    alertDlg('Aperçu', 'Lecture seule : la soumission est désactivée.');
    return;
  }
  const w = elxLid(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci),
    ls = ELXlessons(c),
    it = ls.find((x) => x.m === LX.mi && x.i === LX.li);
  if (LX.tm) clearInterval(LX.tm);
  const ans = (LX.qq || []).map((x) => x);
  const r = ELXqzSubmit(c, LX.mi, LX.li, w, ans);
  if (r.err) {
    alertDlg('Quiz', r.err);
    lxR();
    return;
  }
  alertDlg(
    r.pass ? 'Quiz réussi' : 'Quiz échoué',
    'Score : ' +
      r.score +
      ' %' +
      (r.pass
        ? '. La leçon suivante est déverrouillée.'
        : '. Tentative ' +
          r.tries +
          '/' +
          r.maxT +
          ' — consultez la leçon précédente ou recommencez.'),
  );
  LX.qq = null;
  lxR();
}
function lxMarkDone(mi, li) {
  if (LX.prev) {
    alertDlg('Aperçu', 'Lecture seule.');
    return;
  }
  const w = elxLid(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci),
    ls = ELXlessons(c),
    it = ls.find((x) => x.m === mi && x.i === li);
  const acc = ELXcanAcc(c, ELXenrOf(c, w));
  if (!acc.ok) {
    alertDlg('Accès fermé', acc.why);
    return;
  }
  const p = ELXprog(w);
  if (it.l.qz && it.l.qz.qs && it.l.qz.qs.length) {
    alertDlg('Leçon', 'Réussissez d’abord le quiz pour terminer cette leçon.');
    return;
  }
  p.done[c.id + ':' + mi + ':' + li] = { at: elts() };
  ELXA(w, 'leçon terminée', c.titre + ' — ' + it.l.t);
  ELXSAVE();
  lxR();
}
const lxDev = () => {
  const w = elxLid(),
    E = ELXE(),
    me = elxWho();
  const ds = E.devoirs.filter((d) => {
    const tgt = d.cible || [];
    return tgt.includes(w) || (d.cls && d.cls === me.cl);
  });
  return `<div class="cd"><h3 class="sec">Mes devoirs, interrogations et examens</h3>
 ${
   ds.length
     ? ds
         .map((d) => {
           const sm = E.subm.find((x) => x.d === d.id && x.w === w);
           const late = eldts(d.deadline) < elts();
           return `<div class="row" style="justify-content:space-between;gap:10px;border-top:1px solid var(--bd);padding-top:10px;margin-top:10px">
  <div><b>${esc(d.titre)}</b> <span class="elxb elx-publie">${esc(d.type || 'Devoir')}</span><br>
  <span class="mu">${esc(d.mat || '')} · ${esc(d.coN || '')} · échéance ${esc(d.deadline)} ${late ? '<b class="rd">(dépassée)</b>' : ''} · barème /${d.bareme || 20}</span>
  ${d.consignes ? '<br><span class="mu">Consignes : ' + esc(d.consignes) + '</span>' : ''}
  ${sm ? '<br><span class="ok">Déposé le ' + elxFmt(sm.at) + ' — ' + sm.vers.length + ' version(s) : ' + sm.vers.map((v) => esc(v.name)).join(', ') + '</span>' : ''}
  ${sm && sm.gr ? '<br><b>Note : ' + sm.gr.note + '/' + sm.gr.bareme + '</b> — ' + esc(sm.gr.obs) + ' <span class="mu">(corrigé par ' + esc(sm.gr.by) + ', ' + elxFmt(sm.gr.at) + ')</span>' : ''}
  ${sm && sm.rejet ? '<br><span class="rd">Nouvelle soumission demandée par l’enseignant.</span>' : ''}
  </div>
  <div>${(!sm || sm.rejet) && !late ? '<label class="bt">Déposer DOCX/XLSX/PDF<input type="file" accept=".docx,.xlsx,.pdf" style="display:none" onchange="lxFile(\'' + d.id + '\',this)"></label>' : late && !sm ? '<span class="mu">Échéance dépassée</span>' : ''}</div></div>`;
         })
         .join('')
     : '<p class="mu">Aucune évaluation pour le moment.</p>'
 }</div>`;
};
function lxFile(did, inp) {
  const f = inp.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const r = ELXdevSubmit(did, elxLid(), f.name, rd.result);
    alertDlg(
      r.ok ? 'Dépôt enregistré' : 'Dépôt refusé',
      r.ok ? 'Votre fichier « ' + f.name + ' » a été transmis à l’enseignant.' : r.err || '',
    );
    lxR();
  };
  rd.readAsDataURL(f);
}
const lxSea = () => {
  const w = elxLid(),
    E = ELXE(),
    me = elxWho();
  const enr = E.enroll.filter((e) => e.w === w).map((e) => e.c);
  const ss = E.seances.filter((s) => {
    if (s.insc.includes(w) || (s.res && s.res.w === w)) return true;
    const c = E.courses.find((x) => x.id === s.co);
    return s.co && enr.includes(s.co);
  });
  return `<div class="cd"><h3 class="sec">Séances de validation</h3>
 ${
   ss.length
     ? ss
         .map((s) => {
           const c = E.courses.find((x) => x.id === s.co);
           return `<div class="row" style="justify-content:space-between;gap:10px;border-top:1px solid var(--bd);padding-top:10px;margin-top:10px">
  <div><b>${esc(s.titre)}</b> <span class="elxb elx-publie">${esc(s.type)}</span>${s.obl && s.obl !== 'fac' ? ' <span class="elxb elx-inscr_fermees">obligatoire</span>' : ''}<br>
  <span class="mu">${esc(c ? c.titre : '')} · ${esc(s.date)} ${s.hd ? s.hd + ' → ' + s.hf : ''} ${s.lieu ? '· ' + esc(s.lieu) : ''} ${s.tz ? '· ' + esc(s.tz) : ''}</span>
  ${s.desc ? '<br><span class="mu">' + esc(s.desc) + '</span>' : ''}
  ${s.crit ? '<br><span class="mu">Critères : ' + esc(s.crit) + '</span>' : ''}
  ${s.reports && s.reports.length ? '<br><span class="rd">Reportée(s) : ' + s.reports.map((r) => esc(r.from) + ' → ' + esc(r.to)).join(', ') + '</span>' : ''}
  ${s.res && s.res.w === w ? '<br><b>Résultat : ' + esc(s.res.statut) + '</b>' + (s.res.note ? ' · note ' + esc(s.res.note) : '') + (s.res.appr ? ' · ' + esc(s.res.appr) : '') + ' <span class="mu">(décidé par ' + esc(s.res.by) + ', ' + elxFmt(s.res.at) + ')</span>' : ''}
  ${s.res && s.res.w === w && s.res.statut === 'à reprendre' ? '<br><span class="rd">Une nouvelle séance vous sera proposée pour la reprise.</span>' : ''}
  </div>
  <div>${!s.insc.includes(w) && !(s.res && s.res.w === w) && (!s.dli || eldts(s.dli) > elts()) ? '<button class="bt p" onclick="lxSeaInsc(\'' + s.id + '\')">M’inscrire</button>' : ''}</div></div>`;
         })
         .join('')
     : '<p class="mu">Aucune séance programmée.</p>'
 }</div>`;
};
function lxSeaInsc(id) {
  const r = ELXseanceInsc(id, elxLid());
  alertDlg(
    r.ok ? 'Inscription confirmée' : 'Refusé',
    r.ok
      ? 'Vous êtes inscrit à la séance. Une convocation apparaît dans vos notifications.'
      : r.err || '',
  );
  lxR();
}
const lxNotes = () => {
  const w = elxLid(),
    E = ELXE();
  const mm = ELXmoyParMat(w);
  return `<div class="cd"><h3 class="sec">Mes notes et résultats</h3>
 <p class="mu">Barème : /${E.noteCfg.scale} · ${esc(E.noteCfg.formule)}. Les résultats sont conservés même après l’expiration d’un cours.</p>
 ${mm.length ? '<div class="w"><table><tr><th>Matière<th>Moyenne<th>Coef<th>Évaluations</tr>' + mm.map((m) => `<tr><td>${esc(m.mat)}</td><td><b>${Math.round(m.moy * 100) / 100}</b>/${E.noteCfg.scale}</td><td>${m.coef}</td><td>${m.n}</td></tr>`).join('') + '</table></div>' : '<p class="mu">Aucune note pour le moment.</p>'}
 ${(() => {
   const syn = E.sync.filter((s) => s.w === w);
   return syn.length
     ? '<h4>Synchronisations du dossier scolaire</h4>' +
         syn
           .map(
             (s) =>
               `<p>🔁 ${elxFmt(s.at)} — moyenne ${s.moy} · statut : <b>${esc(s.statut)}</b>${s.dec ? ' (décision : ' + esc(s.dec.by) + ', ' + elxFmt(s.dec.at) + ')' : ''}</p>`,
           )
           .join('')
     : '';
 })()}
 </div>`;
};
const lxAchat = () => {
  const w = elxLid(),
    E = ELXE();
  const tsx = E.tx.filter((x) => x.w === w);
  const enr = E.enroll.filter((e) => e.w === w);
  return `<div class="cd"><h3 class="sec">Mes achats et attestations</h3>
 <p class="mu">Commission LERNIX : 20 % de chaque transaction payante — le reste va au formateur ou à l’établissement. Aucun accès avant confirmation réelle du paiement.</p>
 ${tsx.length ? '<div class="w"><table><tr><th>Référence<th>Libellé<th>Montant<th>Commission LERNIX<th>Part bénéficiaire<th>Statut</tr>' + tsx.map((t) => `<tr><td>${esc(t.ref)}</td><td>${esc(t.lib)}</td><td>${elxFc(t.montant)}</td><td>${elxFc(t.com)}</td><td>${elxFc(t.beneM)}</td><td><b>${esc(t.statut)}</b></td></tr>`).join('') + '</table></div>' : '<p class="mu">Aucune transaction.</p>'}
 ${(() => {
   const done = enr
     .map((e) => E.courses.find((x) => x.id === e.c))
     .filter((c) => c && ELXcourseDone(c, w).ok);
   return done.length
     ? '<h4>Attestations disponibles</h4>' +
         done
           .map((c) => '<p>🏅 <b>' + esc(c.titre) + '</b> — cours terminé et validé.</p>')
           .join('')
     : '<p class="mu">Aucune attestation pour l’instant : terminez vos leçons et les séances obligatoires.</p>';
 })()}
 </div>`;
};
const lxNotif = () => {
  const w = elxLid(),
    E = ELXE();
  const ns = E.notifs.filter((n) => n.to === w);
  ns.forEach((n) => (n.read = 1));
  ELXSAVE();
  return `<div class="cd"><h3 class="sec">Notifications</h3>${ns.length ? ns.map((n) => `<p class="${n.type === 'expiration' ? 'rd' : ''}">• ${esc(n.txt)} <span class="mu">— ${elxFmt(n.at)}</span></p>`).join('') : '<p class="mu">Aucune notification.</p>'}</div>`;
};
function lxR() {
  const w = elxLid();
  if (!w || !elxWho()) {
    ELSSet(null);
    $('#app').innerHTML = V.elx();
    return '';
  }
  const tabs = [
    ['acc', 'Accueil'],
    ['cat', 'Catalogue'],
    ['crs', 'Mes cours'],
    ['dev', 'Devoirs'],
    ['sea', 'Séances'],
    ['notes', 'Notes'],
    ['pay', 'Achats'],
    ['notif', 'Notifications'],
  ];
  const me = elxWho(),
    E = ELXE();
  const unread = E.notifs.filter((n) => n.to === w && !n.read).length;
  const html = `<div class="wrap"><div class="pnav" style="flex-wrap:wrap">${tabs.map((t) => `<a ${LX.tab === t[0] ? 'class="on"' : ''} onclick="LX.tab='${t[0]}';LX.ci=null;lxR()">${t[1]}${t[0] === 'notif' && unread ? ' (' + unread + ')' : ''}</a>`).join('')}<a onclick="elxOpenNL()">E-LERNIX</a><a onclick="elxOpenNL()">E-LERNIX</a><a onclick="elxOut()">Quitter</a></div>
 <div style="max-width:1060px;margin:0 auto;padding:0 14px">
 ${LX.tab === 'acc' ? lxDash() : LX.tab === 'cat' ? lxCat() : LX.tab === 'crs' ? (LX.ci && LX.li != null ? lxLessonView() : LX.ci ? lxCrs() : lxDash()) : LX.tab === 'dev' ? lxDev() : LX.tab === 'sea' ? lxSea() : LX.tab === 'notes' ? lxNotes() : LX.tab === 'pay' ? lxAchat() : lxNotif()}
 </div></div>`;
  $('#app').innerHTML = html;
  return html;
}
function elxOut() {
  ELSSet(null);
}
function elxOpenNL() {
  let kind = 'ec',
    ec = '',
    ref = '';
  if (typeof ELS === 'function' && ELS()) {
    kind = 'el';
    ec = ELS().ec;
    ref = ELS().mat || 'a' + ELS().app;
  } else if (typeof PSES === 'function' && PSES()) {
    kind = 'pr';
    ec = PSES().ec;
    ref = PSES().pid;
  } else if (typeof ses !== 'undefined' && ses) {
    kind = 'ec';
    ec = ses;
    ref = '';
  } else {
    location.hash = 'elx';
    return;
  }
  try {
    localStorage.setItem('scolapro-elx-handoff', JSON.stringify({ ts: Date.now(), kind, ec, ref }));
  } catch (e) {}
  lg('système', 'e-lernix', 'Ouverture de E-LERNIX (intégré à LERNIX)', ec, ref);
  if (typeof SAmount === 'function') {
    SAmount();
  } else {
    if (typeof SAmount === 'function') {
      SAmount();
    } else {
      window.open('e-lernix.html', '_blank');
    }
  }
}
function elxOpenNL() {
  let kind = 'ec',
    ec = '',
    ref = '';
  if (typeof ELS === 'function' && ELS()) {
    kind = 'el';
    ec = ELS().ec;
    ref = ELS().mat || 'a' + ELS().app;
  } else if (typeof PSES === 'function' && PSES()) {
    kind = 'pr';
    ec = PSES().ec;
    ref = PSES().pid;
  } else if (typeof ses !== 'undefined' && ses) {
    kind = 'ec';
    ec = ses;
    ref = '';
  } else {
    location.hash = 'elx';
    return;
  }
  try {
    localStorage.setItem('scolapro-elx-handoff', JSON.stringify({ ts: Date.now(), kind, ec, ref }));
  } catch (e) {}
  lg('système', 'e-lernix', 'Ouverture de E-LERNIX (intégré à LERNIX)', ec, ref);
  if (typeof SAmount === 'function') {
    SAmount();
  } else {
    if (typeof SAmount === 'function') {
      SAmount();
    } else {
      window.open('e-lernix.html', '_blank');
    }
  }
}
V.elx = () => {
  const s = ELS();
  if (s && s.ec === (CTX.pub || SEC)) {
    const st = s.mat ? elxStudent() : s.app ? elxApp() : null;
    if (st) return lxR() || '';
    if (s.app && !elxApp()) {
      ELSSet(null);
    }
  }
  if (!s || s.ec !== (CTX.pub || SEC)) {
    LX.tab = 'acc';
    LX.ci = null;
    return `<div class="wrap" style="max-width:860px;margin:0 auto;padding:24px 14px">
  <h1 class="lhero-h" style="font-size:clamp(26px,5vw,40px)"><span class="grad">E-LERNIX</span> — cours et scolarité à distance</h1>
  <p class="mu">Suivez une formation indépendante ou une année scolaire complète à distance : leçons progressives, quiz, devoirs, interrogations, examens, séances de validation, notes et suivi pédagogique.</p>
  <p style="margin:14px 0"><button class="pbt" onclick="elxOpenNL()">E-LERNIX</button> <span class="mu">ouvre l'espace E-LERNIX intégré — vous quittez visuellement LERNIX et pouvez revenir à tout moment.</span></p>
  <p style="margin:14px 0"><button class="pbt" onclick="elxOpenNL()">E-LERNIX</button> <span class="mu">ouvre l'espace E-LERNIX intégré — vous quittez visuellement LERNIX et pouvez revenir à tout moment.</span></p>
  <div class="g3">
  <div class="cd"><h3>Je suis élève de l’établissement</h3><p class="mu">Connectez-vous avec votre matricule.</p>
   <input id="lxm" placeholder="Matricule"><button class="bt p" onclick="elxLoginMat()">Entrer</button></div>
  <div class="cd"><h3>J’ai un compte apprenant</h3><p class="mu">Apprenant à distance (indépendant).</p>
   <input id="lxe" placeholder="Email"><input id="lxp" type="password" placeholder="Mot de passe"><button class="bt p" onclick="elxLoginApp()">Se connecter</button></div>
  <div class="cd"><h3>Créer un compte apprenant</h3>
   <input id="cxn" placeholder="Nom complet"><input id="cxe" placeholder="Email"><input id="cxp" type="password" placeholder="Mot de passe (4+ car.)">${elxClOpt('') && '<select id="cxc">' + elxClOpt('') + '</select>'}
   <button class="bt p" onclick="elxCreerApp()">Créer mon compte</button></div>
  </div><p id="lxerr" class="rd"></p><p id="cxerr" class="rd"></p></div>`;
  }
  return lxR();
};
/* ===================== moteur enseignant ===================== */
const ELXcourseSave = (o, w) => {
  const E = ELXE();
  let c = E.courses.find((x) => x.id === o.id);
  if (!c) {
    c = { id: 'co' + E.seq++, at: elts(), tch: w.id, tchN: w.nom };
    E.courses.push(c);
  }
  const before = JSON.stringify({ pub: c.pub, susp: c.susp, arch: c.arch, T: c.T });
  delete o.id;
  Object.assign(c, o);
  c.T = c.T || {};
  ELXA(
    w.nom,
    'cours enregistré',
    c.titre + ' — leçons : ' + (c.modules || []).reduce((n, m) => n + (m.lecons || []).length, 0),
  );
  ELXSAVE();
  return c;
};
const ELXcourseDel = (id, w) => {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === id);
  if (!c) return { err: 'Cours introuvable' };
  if (c.pub && E.enroll.some((e) => e.c === id))
    return { err: 'Impossible : des apprenants sont inscrits — suspendez ou archivez le cours' };
  E.courses = E.courses.filter((x) => x.id !== id);
  ELXA(w.nom, 'cours supprimé (brouillon)', c.titre);
  ELXSAVE();
  return { ok: 1 };
};
/* ===================== PARTIE J — espace enseignant : cours ===================== */
const TC = { mode: 'list', o: null, mi: null, li: null };
const elxTchGuard = () => {
  const t = elxTch();
  if (!t)
    return '<div class="cd">Connectez-vous avec un profil enseignant, ou ouvrez E-LERNIX depuis l’espace administration (onglets « Cours E-LERNIX »).</div>';
  return null;
};
function tcNew() {
  TC.mode = 'form';
  TC.o = {
    titre: '',
    mt: '',
    cl: '',
    serie: '',
    desc: '',
    obj: '',
    prix: 0,
    cover: '',
    attest: false,
    T: { pubFrom: '', pubTo: '', regFrom: '', regTo: '', accFrom: '', accTo: '', durJ: 0 },
    seuil: 60,
    tent: 3,
    modules: [],
  };
  tcR();
}
function tcEdit(cid) {
  const t = elxTch();
  const c = ELXE().courses.find((x) => x.id === cid && x.tch === t.id);
  if (!c) return;
  TC.mode = 'form';
  TC.o = JSON.parse(JSON.stringify(c));
  tcR();
}
function tcSave() {
  const o = TC.o,
    t = elxTch();
  o.titre = $('#tct').value.trim();
  o.mt = $('#tcm').value;
  o.cl = $('#tcc').value;
  o.serie = $('#tcs').value.trim();
  o.desc = $('#tcd').value.trim();
  o.obj = $('#tco').value.trim();
  o.prix = +$('#tcp').value || 0;
  o.cover = $('#tcv').value.trim();
  o.attest = $('#tca').checked;
  const g = (k) => $('#' + k).value;
  o.T = {
    pubFrom: g('tf1'),
    pubTo: g('tf2'),
    regFrom: g('tf3'),
    regTo: g('tf4'),
    accFrom: g('tf5'),
    accTo: g('tf6'),
    durJ: +g('tf7') || 0,
  };
  o.seuil = +g('tf8') || 60;
  o.tent = +g('tf9') || 3;
  if (!o.titre) {
    $('#tcerr').textContent = 'Le titre est obligatoire.';
    return;
  }
  ELXcourseSave(o, t);
  TC.mode = 'list';
  tcR();
}
function tcDel(cid) {
  const t = elxTch();
  const r = ELXcourseDel(cid, t);
  alertDlg(r.ok ? 'Supprimé' : 'Refusé', r.ok ? 'Cours supprimé.' : r.err || '');
  tcR();
}
function tcFlag(cid, flag, val) {
  const t = elxTch();
  const r = ELXsetFlag(cid, flag, val, t.nom);
  alertDlg(r.ok ? 'État modifié' : 'Erreur', r.ok ? 'Modification journalisée.' : r.err || '');
  tcR();
}
function tcProlong(cid) {
  const t = elxTch();
  const c = ELXE().courses.find((x) => x.id === cid);
  $('#app').insertAdjacentHTML(
    'beforeend',
    `<div class="cd" id="tcpx"><h3 class="sec">Prolonger l’accès — ${esc(c.titre)}</h3>
 <p><label>Apprenant : <select id="tpw">${ELXE()
   .enroll.filter((e) => e.c === cid)
   .map((e) => '<option value="' + e.w + '">' + esc(elxWhoName(e.w)) + '</option>')
   .join('')}<option value="__all__">— Toute la classe —</option></select></label>
 <label>Jusqu’au : <input type="datetime-local" id="tpu"></label>
 <label>Motif : <input id="tpr" placeholder="raison (journalisée)"></label></p>
 <button class="bt p" onclick="tcProlongGo('${cid}')">Prolonger</button> <button class="bt" onclick="document.getElementById('tcpx').remove()">Fermer</button></div>`,
  );
}
function tcProlongGo(cid) {
  const t = elxTch(),
    u = $('#tpu').value,
    w = $('#tpw').value,
    r = $('#tpr').value.trim();
  if (!u) {
    alertDlg('Prolongation', 'Choisissez une date.');
    return;
  }
  const rr = ELXprolong(cid, w, u, t.nom, r);
  if (rr.ok) {
    document.getElementById('tcpx').remove();
    alertDlg('Prolongation', 'Accès prolongé et journalisé.');
    tcR();
  }
}
const tcList = () => {
  const t = elxTch(),
    E = ELXE();
  const cs = E.courses.filter((c) => c.tch === t.id);
  return `<div class="cd"><h3 class="sec">E-LERNIX — mes cours</h3>
 <p class="mu">Chaque cours gère séparément visibilité, inscriptions et accès à durée limitée. Toute modification d’état est journalisée.</p>
 <button class="bt p" onclick="tcNew()">+ Nouveau cours</button></div>
 ${
   cs
     .map((c) => {
       const n = E.enroll.filter((e) => e.c === c.id).length,
         et = ELXetat(c);
       return `<div class="cd row" style="justify-content:space-between;gap:10px"><div>
  <b>${esc(c.titre)}</b> ${elxBadge(et)}<br><span class="mu">${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · ${n} inscrit(s) · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'} · ${(c.modules || []).reduce((x, m) => x + (m.lecons || []).length, 0)} leçons</span><br>
  <span class="mu">Visibilité : ${elxFmt(c.T && c.T.pubFrom)} → ${elxFmt(c.T && c.T.pubTo)} · Inscriptions : ${elxFmt(c.T && c.T.regFrom)} → ${elxFmt(c.T && c.T.regTo)} · Accès : ${elxFmt(c.T && c.T.accFrom)} → ${elxFmt(c.T && c.T.accTo)}${c.T && c.T.durJ ? ' + ' + c.T.durJ + ' j/inscription' : ''}</span></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">
  <button class="bt" onclick="tcEdit('${c.id}')">Éditer</button>
  <button class="bt" onclick="tcFlag('${c.id}','pub',${c.pub ? 'false' : 'true'})">${c.pub ? 'Dépublier' : 'Publier'}</button>
  ${c.pub ? '<button class="bt" onclick="tcFlag(\'' + c.id + "','susp'," + (c.susp ? 'false' : 'true') + ')">' + (c.susp ? 'Réactiver' : 'Suspendre') + '</button>' : ''}
  <button class="bt" onclick="tcProlong('${c.id}')">Prolonger</button>
  <button class="bt" onclick="tcLearners('${c.id}')">Apprenants (${n})</button>
  <button class="bt" onclick="tcPreview('${c.id}')">Aperçu élève</button>
  <button class="bt" onclick="tcFlag('${c.id}','arch',${c.arch ? 'false' : 'true'})">${c.arch ? 'Désarchiver' : 'Archiver'}</button>
  ${!c.pub ? '<button class="bt o" onclick="tcDel(\'' + c.id + '\')">Supprimer</button>' : ''}
  </div></div>`;
     })
     .join('') || '<p class="mu">Aucun cours encore créé.</p>'
 }`;
};
function tcMove(mi, li, d) {
  const ls = TC.o.modules[mi].lecons;
  const j = li + d;
  if (j < 0 || j >= ls.length) return;
  const [x] = ls.splice(li, 1);
  ls.splice(j, 0, x);
  tcR();
}
function tcModNew() {
  const el = $('#tcnm'),
    tv = el ? el.value.trim() : '';
  if (!tv) {
    alertDlg('Module', 'Saisissez d’abord le titre du module.');
    if (el) el.focus();
    return;
  }
  TC.o.modules = TC.o.modules || [];
  TC.o.modules.push({ t: tv, lecons: [] });
  TC.mi = TC.o.modules.length - 1;
  TC.li = null;
  tcR();
}
function tcLeconNew() {
  TC.o.modules[TC.mi].lecons.push({
    t: '',
    d: '',
    res: [],
    qz: { seuil: TC.o.seuil || 60, tentatives: TC.o.tent || 3, duree: 0, qs: [] },
  });
  TC.li = TC.o.modules[TC.mi].lecons.length - 1;
  tcR();
}
const tcResRow = (k) => {
  const r = TC.o.modules[TC.mi].lecons[TC.li].res[k];
  return `<div class="row" style="gap:6px;margin:4px 0"><input placeholder="Type (vidéo/PDF/audio/image/document)" style="max-width:190px" value="${esc(r.k || r.t || '')}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].res[${k}].k=this.value"><input placeholder="Titre" value="${esc(r.t2 || '')}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].res[${k}].t2=this.value"><input placeholder="URL" value="${esc(r.u || '')}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].res[${k}].u=this.value"><button class="bt o" onclick="TC.o.modules[${TC.mi}].lecons[${TC.li}].res.splice(${k},1);tcR()">×</button></div>`;
};
const tcQzRow = (qi) => {
  const q = TC.o.modules[TC.mi].lecons[TC.li].qz.qs[qi];
  return `<div class="cd" style="padding:10px"><b>Question ${qi + 1}</b>
 <input placeholder="Question" value="${esc(q.q)}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.qs[${qi}].q=this.value">
 <div class="row" style="gap:6px;flex-wrap:wrap">${q.ch.map((ch, ci) => `<label style="flex:1;min-width:150px"><input type="radio" name="tcq${qi}" ${q.rep === ci ? 'checked' : ''} onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.qs[${qi}].rep=${ci}"> <input value="${esc(ch)}" placeholder="Choix ${ci + 1}" style="max-width:120px" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.qs[${qi}].ch[${ci}]=this.value"></label>`).join('')}</div>
 <button class="bt o" onclick="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.qs.splice(${qi},1);tcR()">Supprimer la question</button></div>`;
};
const tcLeconEdit = () => {
  const l = TC.o.modules[TC.mi].lecons[TC.li];
  return `<div class="cd"><h3 class="sec">Leçon ${TC.li + 1} — module ${TC.mi + 1}</h3>
 <label>Titre<input value="${esc(l.t)}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].t=this.value"></label>
 <label>Contenu (texte de la leçon)<textarea rows="6" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].d=this.value">${esc(l.d || '')}</textarea></label>
 <h4>Ressources (vidéos, PDF, audio, images, documents)</h4>
 ${(l.res || []).map((r, k) => tcResRow(k)).join('') || '<p class="mu">Aucune ressource.</p>'}
 <button class="bt" onclick="TC.o.modules[${TC.mi}].lecons[${TC.li}].res.push({k:'',t2:'',u:''});tcR()">+ Ressource</button>
 <h4>Quiz de fin de leçon</h4>
 <div class="row" style="gap:10px"><label>Seuil (%)<input type="number" value="${l.qz.seuil}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.seuil=+this.value"></label><label>Tentatives<input type="number" value="${l.qz.tentatives}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.tentatives=+this.value"></label><label>Durée (min, 0 = sans)<input type="number" value="${l.qz.duree || 0}" onchange="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.duree=+this.value"></label></div>
 ${(l.qz.qs || []).map((q, qi) => tcQzRow(qi)).join('')}
 <button class="bt" onclick="TC.o.modules[${TC.mi}].lecons[${TC.li}].qz.qs.push({q:'',ch:['','','',''],rep:0});tcR()">+ Question</button>
 <button class="bt" onclick="TC.mi=null;TC.li=null;tcR()">Fermer la leçon</button>
 </div>`;
};
const tcForm = () => {
  const o = TC.o,
    t = elxTch();
  const mod = o.modules || [];
  return `<div class="cd"><h3 class="sec">${o.id ? 'Éditer le cours' : 'Nouveau cours'}</h3>
 <div class="row" style="gap:10px;flex-wrap:wrap">
 <label>Titre*<input id="tct" value="${esc(o.titre)}"></label>
 <label>Matière<select id="tcm">${(t.mt || []).map((m) => '<option ' + (o.mt === m ? 'selected' : '') + '>' + esc(m) + '</option>').join('')}${o.mt && !t.mt.includes(o.mt) ? '<option selected>' + esc(o.mt) + '</option>' : ''}<option value="">—</option></select></label>
 <label>Classe<select id="tcc">${(t.cl || []).map((c) => '<option ' + (o.cl === c ? 'selected' : '') + '>' + esc(c) + '</option>').join('')}${o.cl && !t.cl.includes(o.cl) ? '<option selected>' + esc(o.cl) + '</option>' : ''}<option value="">Toutes</option></select></label>
 <label>Série / filière<input id="tcs" value="${esc(o.serie || '')}"></label>
 </div>
 <label>Description<input id="tcd" value="${esc(o.desc || '')}"></label>
 <label>Objectifs pédagogiques<input id="tco" value="${esc(o.obj || '')}"></label>
 <div class="row" style="gap:10px"><label>Prix FCFA (0 = gratuit)<input id="tcp" type="number" value="${o.prix || 0}"></label>
 <label>Couverture (URL image)<input id="tcv" value="${esc(o.cover || '')}"></label>
 <label style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="tca" ${o.attest ? 'checked' : ''}> Attestation après validation complète</label></div>
 <h4>Calendrier (fuseau : ${ELXCFG.TZ})</h4>
 <div class="row" style="gap:10px;flex-wrap:wrap">
 <label>Visibilité du<input id="tf1" type="datetime-local" value="${o.T.pubFrom || ''}"></label>
 <label>au<input id="tf2" type="datetime-local" value="${o.T.pubTo || ''}"></label>
 <label>Inscriptions du<input id="tf3" type="datetime-local" value="${o.T.regFrom || ''}"></label>
 <label>au<input id="tf4" type="datetime-local" value="${o.T.regTo || ''}"></label>
 <label>Accès du<input id="tf5" type="datetime-local" value="${o.T.accFrom || ''}"></label>
 <label>au<input id="tf6" type="datetime-local" value="${o.T.accTo || ''}"></label>
 <label>+ jours d’accès après inscription<input id="tf7" type="number" value="${o.T.durJ || 0}"></label>
 </div>
 <div class="row" style="gap:10px"><label>Score min. quiz (%)<input id="tf8" type="number" value="${o.seuil || 60}"></label><label>Tentatives autorisées<input id="tf9" type="number" value="${o.tent || 3}"></label></div>
 <p id="tcerr" class="rd"></p>
 <button class="bt p" onclick="tcSave()">💾 Enregistrer le cours</button> <button class="bt" onclick="TC.mode='list';tcR()">Annuler</button></div>
 <div class="cd"><h3 class="sec">Programme : modules et leçons</h3>
 ${mod
   .map(
     (
       m,
       mi,
     ) => `<div class="cd" style="margin:10px 0"><div class="row" style="justify-content:space-between"><b>Module ${mi + 1} : ${esc(m.t || '')}</b><label style="flex-direction:row;align-items:center;gap:6px;margin-right:8px">Mise en ligne planifiée : <input type="datetime-local" value="${m.rel || ''}" onchange="TC.o.modules[${mi}].rel=this.value"></label><div><button class="bt" onclick="TC.mi=${mi};tcLeconNew()">+ Leçon</button><button class="bt o" onclick="TC.o.modules.splice(${mi},1);TC.mi=null;tcR()">Supprimer</button></div></div>
 ${
   (m.lecons || [])
     .map(
       (
         l,
         li,
       ) => `<div class="cd" style="padding:10px;margin:8px 0"><div class="row" style="justify-content:space-between"><b>Leçon ${li + 1} : ${esc(l.t || 'sans titre')}</b><div>
 <button class="bt" onclick="TC.mi=${mi};TC.li=${li};tcR()">Éditer</button>
 <button class="bt" onclick="tcMove(${mi},${li},-1)">↑</button>
 <button class="bt" onclick="tcMove(${mi},${li},1)">↓</button>
 <button class="bt o" onclick="TC.o.modules[${mi}].lecons.splice(${li},1);tcR()">×</button></div></div></div>`,
     )
     .join('') || '<p class="mu">Aucune leçon.</p>'
 }
 </div>`,
   )
   .join('')}
 <div class="row" style="gap:6px;max-width:560px"><input id="tcnm" placeholder="Titre du nouveau module" onkeydown="if(event.key==='Enter')tcModNew()"><button class="bt p" onclick="tcModNew()">+ Ajouter le module</button></div>
 ${TC.mi != null && TC.li != null && mod[TC.mi] && mod[TC.mi].lecons && mod[TC.mi].lecons[TC.li] ? tcLeconEdit() : ''}
 </div>`;
};
function tcR() {
  const g = elxTchGuard();
  if (g) {
    $('#app').innerHTML = `<div class="wrap">${g}</div>`;
    return;
  }
  $('#app').innerHTML =
    `<div class="wrap"><div style="max-width:1060px;margin:0 auto;padding:0 14px">
 ${TC.mode === 'list' ? tcList() : tcForm()}</div></div>`;
}
function tcLearners(cid) {
  const t = elxTch(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === cid && x.tch === t.id);
  if (!c) return;
  const enr = E.enroll.filter((e) => e.c === cid);
  $('#app').insertAdjacentHTML(
    'beforeend',
    `<div class="cd" id="tclx"><h3 class="sec">Apprenants inscrits — ${esc(c.titre)}</h3>
 ${
   enr.length
     ? enr
         .map((e) => {
           const p = lxPct(c, e.w);
           let best = null;
           const pr = ELXprog(e.w);
           Object.keys(pr.qz || {}).forEach((k) => {
             if (!k.startsWith(c.id + ':')) return;
             (pr.qz[k] || []).forEach((a) => {
               if (best === null || a.score > best) best = a.score;
             });
           });
           return (
             '<div class="row" style="justify-content:space-between;gap:8px;border-top:1px solid var(--bd);padding-top:8px;margin-top:8px"><div><b>' +
             esc(elxWhoName(e.w)) +
             '</b><br><span class="mu">progression ' +
             p +
             ' %' +
             (best !== null ? ' · meilleur quiz ' + best + ' %' : '') +
             ' · inscrit le ' +
             elxFmt(e.at) +
             '</span></div><div><button class="bt" onclick="document.getElementById(\'tclx\').remove();tcProlong(\'' +
             cid +
             '\')">Prolonger l\'accès</button><button class="bt o" onclick="document.getElementById(\'tclx\').remove()">Fermer</button></div></div>'
           );
         })
         .join('')
     : '<p class="mu">Aucun inscrit pour le moment : publiez le cours et invitez la classe — le catalogue et les notifications informent les élèves.</p>'
 }
 </div>`,
  );
}
function tcPreview(cid) {
  const t = elxTch(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === cid && x.tch === t.id);
  if (!c) return;
  LX.prev = cid;
  LX.ci = cid;
  LX.mi = null;
  LX.li = null;
  tcPrevR();
}
function tcPrevR() {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === LX.ci);
  if (!c || LX.prev !== LX.ci) {
    LX.prev = null;
    TC.mode = 'list';
    tcR();
    return;
  }
  $('#app').innerHTML =
    `<div class="wrap"><div class="pnav" style="display:flex;flex-wrap:wrap;gap:8px"><a class="on" onclick="LX.prev=null;TC.mode='list';tcR()">← Quitter l’aperçu</a><span class="mu" style="align-self:center;padding-left:10px">Aperçu « élève » du cours — lecture seule, aucune donnée modifiée</span></div>
 <div style="max-width:1060px;margin:0 auto;padding:0 14px">${LX.li != null ? lxLessonView() : lxCrs()}</div></div>`;
}
V.elxc = () => {
  TA.dir = false;
  TC.mode = 'list';
  TC.mi = null;
  TC.li = null;
  const g = elxTchGuard();
  return g ? `<div class="wrap">${g}</div>` : tcList();
};
/* ===================== espace enseignant : évaluations & séances ===================== */
const TV = { tab: 'dev' };
const tvTargets = (d) => {
  const E = ELXE();
  let w = [];
  if (d.co) w = E.enroll.filter((e) => e.c === d.co).map((e) => e.w);
  if (d.cls)
    (S.students || [])
      .filter((st) => st.cl === d.cls)
      .forEach((st) => {
        const id = 'el' + SEC + 'm' + st.mat;
        if (!w.includes(id)) w.push(id);
      });
  return w;
};
const tvDevs = () => {
  const t = elxTch(),
    E = ELXE();
  return E.devoirs.filter((d) => d.by === t.id);
};
function tvDevAdd() {
  const t = elxTch(),
    E = ELXE(),
    tt = $('#tvtt').value.trim();
  if (!tt) {
    alertDlg('Évaluation', 'Titre obligatoire.');
    return;
  }
  const co = $('#tvc').value;
  const d = ELXdevAdd(
    {
      type: $('#tvt').value,
      mat: $('#tvm').value,
      co,
      coN: co ? (E.courses.find((x) => x.id === co) || {}).titre : '',
      cls: co ? '' : $('#tvcl').value || '',
      titre: tt,
      consignes: $('#tvcn').value.trim(),
      deadline: $('#tvd').value,
      bareme: +$('#tvb').value || 20,
      cible: [],
    },
    t.id,
  );
  d.cible = tvTargets(d);
  d.cible.forEach((x) =>
    ELXN(
      x,
      'devoir',
      (d.type || 'Devoir') + ' publié : « ' + tt + ' » — à rendre avant le ' + d.deadline,
    ),
  );
  ELXSAVE();
  alertDlg('Publié', tt + ' — ' + d.cible.length + ' apprenant(s) ciblé(s).');
  tvR();
}
function tvGrade(did, w) {
  const t = elxTch(),
    n = $('#gq' + w).value;
  const r = ELXdevGrade(did, w, n, $('#go' + w).value, t.nom);
  alertDlg(
    r.ok ? 'Enregistré' : 'Erreur',
    r.ok ? 'Note et observation enregistrées, apprenant notifié.' : r.err || '',
  );
  tvR();
}
function tvReprise(did, w) {
  const t = elxTch();
  const r = ELXdevReprise(did, w, t.nom);
  alertDlg(
    r.ok ? 'Demande envoyée' : 'Erreur',
    r.ok ? 'L’apprenant peut soumettre une nouvelle version.' : r.err || '',
  );
  tvR();
}
const tvSubs = (d) => {
  const E = ELXE();
  const ws = [
    ...new Set([...(d.cible || []), ...E.subm.filter((x) => x.d === d.id).map((x) => x.w)]),
  ];
  return (
    ws
      .map((w) => {
        const sm = E.subm.find((x) => x.d === d.id && x.w === w);
        return `<div class="cd" style="padding:10px;margin:8px 0"><b>${esc(elxWhoName(w))}</b>
  ${sm ? '<br><span class="mu">Déposé le ' + elxFmt(sm.at) + ' — versions : ' + sm.vers.map((v) => '<a href="' + esc(v.data) + '" download="' + esc(v.name) + '">' + esc(v.name) + '</a>').join(', ') + '</span>' : '<br><span class="mu">Rien déposé.</span>'}
  ${sm && sm.gr ? '<br><b>Note : ' + sm.gr.note + '/' + sm.gr.bareme + '</b> — ' + esc(sm.gr.obs || '') : ''}
  <div class="row" style="gap:6px;margin-top:6px"><input type="number" id="gq${w}" placeholder="Note" style="max-width:90px" value="${sm && sm.gr ? sm.gr.note : ''}"><input id="go${w}" placeholder="Observation" value="${sm && sm.gr ? esc(sm.gr.obs || '') : ''}"><button class="bt p" onclick="tvGrade(\'${d.id}\',\'${w}\')">Noter</button><button class="bt" onclick="tvReprise(\'${d.id}\',\'${w}\')">Demander reprise</button></div></div>`;
      })
      .join('') || '<p class="mu">Aucun apprenant ciblé pour le moment.</p>'
  );
};
const tvDevForm = () => {
  const t = elxTch(),
    E = ELXE();
  return `<div class="cd"><h3 class="sec">Publier une évaluation</h3>
 <div class="row" style="gap:10px;flex-wrap:wrap">
 <label>Type<select id="tvt"><option>Devoir</option><option>Interrogation</option><option>Contrôle</option><option>Examen</option></select></label>
 <label>Matière<select id="tvm">${(t.mt || []).map((m) => '<option>' + esc(m) + '</option>').join('')}<option value="">—</option></select></label>
 <label>Cours<select id="tvc"><option value="">— par classe —</option>${E.courses
   .filter((c) => c.tch === t.id)
   .map((c) => '<option value="' + c.id + '">' + esc(c.titre) + '</option>')
   .join('')}</select></label>
 <label>Classe (si hors cours)<select id="tvcl">${(t.cl || []).map((c) => '<option>' + esc(c) + '</option>').join('')}<option value="">—</option></select></label>
 <label>Échéance<input id="tvd" type="datetime-local"></label>
 <label>Barème<input id="tvb" type="number" value="20"></label></div>
 <label>Titre*<input id="tvtt"></label>
 <label>Consignes<textarea rows="3" id="tvcn"></textarea></label>
 <button class="bt p" onclick="tvDevAdd()">Publier</button></div>`;
};
function tvSeaAdd() {
  const t = elxTch(),
    tt = $('#svt').value.trim();
  if (!tt) {
    alertDlg('Séance', 'Titre obligatoire.');
    return;
  }
  const co = $('#svc').value;
  const s = ELXseanceAdd(
    {
      titre: tt,
      co,
      coT: co ? (ELXE().courses.find((x) => x.id === co) || {}).titre || '' : '',
      type: $('#svty').value,
      date: $('#svd').value,
      hd: $('#svh1').value,
      hf: $('#svh2').value,
      tz: ELXCFG.TZ,
      lieu: $('#svl').value.trim(),
      maxN: +$('#svm').value || 0,
      dli: $('#svdl').value,
      desc: $('#svde').value.trim(),
      prereq: $('#svp').value.trim(),
      crit: $('#svc2').value.trim(),
      obl: $('#svo').value,
    },
    t.id,
  );
  if (co)
    ELXE()
      .enroll.filter((e) => e.c === co)
      .forEach((e) =>
        ELXN(
          e.w,
          'séance',
          'Convocation : séance de validation « ' +
            tt +
            ' » le ' +
            s.date +
            (s.hd ? ' à ' + s.hd : '') +
            (s.lieu ? ' — ' + s.lieu : ''),
        ),
      );
  ELXSAVE();
  alertDlg('Séance programmée', 'Les inscrits du cours sont convoqués.');
  tvR();
}
function tvPres(sid, w, v) {
  const s = ELXseanceOf(sid);
  s.pres[w] = v;
  ELXA('enseignant', 'présence', s.titre + ' — ' + elxWhoName(w) + ' : ' + v);
  ELXSAVE();
  tvR();
}
function tvRes(sid, w, st) {
  const t = elxTch();
  const note = $('#rn' + w) ? $('#rn' + w).value : '';
  const appr = $('#ra' + w) ? $('#ra' + w).value : '';
  ELXseanceRes(sid, { w, statut: st, note, appr }, t.nom);
  tvR();
}
function tvReport(sid, d) {
  const t = elxTch();
  if (!d) return;
  ELXseanceReport(sid, d, t.nom);
  tvR();
}
function tvCancel(sid) {
  const s = ELXseanceOf(sid);
  s.cancel = true;
  s.insc.forEach((w) => ELXN(w, 'séance', 'Séance annulée : ' + s.titre));
  ELXA('enseignant', 'séance annulée', s.titre);
  ELXSAVE();
  tvR();
}
const tvSeas = () => {
  const t = elxTch(),
    E = ELXE();
  const ss = E.seances.filter(
    (s) => !s.cancel && (!s.co || E.courses.find((c) => c.id === s.co && c.tch === t.id)),
  );
  return `<div class="cd"><h3 class="sec">Séances de validation — gestion</h3>
 ${
   ss
     .map((s) => {
       const c = E.courses.find((x) => x.id === s.co);
       return `<div class="cd" style="margin:10px 0"><b>${esc(s.titre)}</b> <span class="elxb elx-publie">${esc(s.type)}</span>${s.obl !== 'fac' ? ' <span class="elxb elx-inscr_fermees">obligatoire</span>' : ''} ${s.reports && s.reports.length ? '<span class="elxb elx-programme">reportée</span>' : ''}<br>
  <span class="mu">${esc(c ? c.titre : 'général')} · ${esc(s.date)} ${s.hd ? s.hd + '→' + s.hf : ''} · ${esc(s.lieu || '')} · ${esc(s.tz || '')}</span>${s.desc ? '<br><span class="mu">' + esc(s.desc) + '</span>' : ''}
  <br><b>Inscrits (${(s.insc || []).length}${s.maxN ? '/' + s.maxN : ''}) :</b>
  ${
    (s.insc || [])
      .map((w) => {
        const pr = s.pres && s.pres[w],
          rs = s.res && s.res.w === w ? s.res : null;
        return `<div class="row" style="gap:6px;align-items:center;margin:4px 0;padding-left:10px">${esc(elxWhoName(w))}
   <button class="bt" onclick="tvPres('${s.id}','${w}','${pr === 'présent' ? 'absent' : 'présent'}')">${pr || 'marquer présent'}</button>
   <select onchange="tvRes('${s.id}','${w}',this.value)"><option ${rs && rs.statut === 'validé' ? 'selected' : ''}>validé</option><option ${rs && rs.statut === 'non validé' ? 'selected' : ''}>non validé</option><option ${rs && rs.statut === 'à reprendre' ? 'selected' : ''}>à reprendre</option></select>
   <input type="number" id="rn${w}" placeholder="note" style="max-width:80px" value="${rs && rs.note != null ? rs.note : ''}"><input id="ra${w}" placeholder="appréciation" value="${rs ? esc(rs.appr || '') : ''}">
   ${rs ? '<span class="ok">' + esc(rs.statut) + ' (' + esc(rs.by || '') + ')</span>' : ''}</div>`;
      })
      .join('') || '<span class="mu">personne</span>'
  }
  <div class="row" style="gap:6px;margin-top:8px">
  <label style="flex-direction:row;align-items:center;gap:6px">Reporter au <input type="date" onchange="tvReport('${s.id}',this.value)"></label>
  <button class="bt o" onclick="tvCancel('${s.id}')">Annuler la séance</button></div></div>`;
     })
     .join('') || '<p class="mu">Aucune séance.</p>'
 }</div>`;
};
const tvSeasForm = () => {
  const t = elxTch(),
    E = ELXE();
  return `<div class="cd"><h3 class="sec">Programmer une séance de validation</h3>
 <div class="row" style="gap:10px;flex-wrap:wrap">
 <label>Titre*<input id="svt"></label>
 <label>Cours<select id="svc"><option value="">— général —</option>${E.courses
   .filter((c) => c.tch === t.id)
   .map((c) => '<option value="' + c.id + '">' + esc(c.titre) + '</option>')
   .join('')}</select></label>
 <label>Type<select id="svty"><option>à distance</option><option>en présentiel</option><option>par évaluation</option></select></label>
 <label>Date<input id="svd" type="date"></label>
 <label>Début<input id="svh1" type="time"></label>
 <label>Fin<input id="svh2" type="time"></label>
 <label>Lieu ou lien sécurisé<input id="svl" placeholder="salle / lien visio"></label>
 <label>Max participants<input id="svm" type="number" value="0"></label>
 <label>Date limite d’inscription<input id="svdl" type="datetime-local"></label></div>
 <label>Description / consignes<textarea rows="2" id="svde"></textarea></label>
 <div class="row" style="gap:10px"><label>Prérequis<input id="svp"></label><label>Critères de réussite<input id="svc2"></label>
 <label>Caractère<select id="svo"><option value="fac">facultative</option><option value="mod">obligatoire pour valider un module</option><option value="cours">obligatoire pour terminer le cours</option><option value="att">obligatoire pour l’attestation</option></select></label></div>
 <button class="bt p" onclick="tvSeaAdd()">Programmer</button></div>`;
};
function tvR() {
  const g = elxTchGuard();
  if (g) {
    $('#app').innerHTML = `<div class="wrap">${g}</div>`;
    return;
  }
  $('#app').innerHTML = `<div class="wrap"><div class="pnav">${[
    ['dev', 'Évaluations'],
    ['sea', 'Séances de validation'],
  ]
    .map(
      (x) =>
        `<a ${TV.tab === x[0] ? 'class="on"' : ''} onclick="TV.tab='${x[0]}';tvR()">${x[1]}</a>`,
    )
    .join('')}</div>
 <div style="max-width:1060px;margin:0 auto;padding:0 14px">
 ${
   TV.tab === 'dev'
     ? tvDevForm() +
       tvDevs()
         .map(
           (d) =>
             `<div class="cd"><h3 class="sec">${esc(d.type)} : ${esc(d.titre)}${d.reprise && d.reprise.length ? ' <span class="elxb elx-programme">reprise demandée</span>' : ''}</h3><p class="mu">${esc(d.mat || '')} ${d.coN ? '· ' + esc(d.coN) : d.cls ? '· classe ' + esc(d.cls) : ''} · échéance ${esc(d.deadline)} · barème /${d.bareme}</p>${tvSubs(d)}</div>`,
         )
         .join('')
     : tvSeasForm() + tvSeas()
 }
 </div></div>`;
}
V.elxv = () => {
  TA.dir = false;
  TV.tab = 'dev';
  const g = elxTchGuard();
  return g
    ? `<div class="wrap">${g}</div>`
    : tvDevForm() +
        tvDevs()
          .map(
            (d) =>
              `<div class="cd"><h3 class="sec">${esc(d.type)} : ${esc(d.titre)}</h3><p class="mu">échéance ${esc(d.deadline)} · barème /${d.bareme}</p>${tvSubs(d)}</div>`,
          )
          .join('');
};
/* ===================== onglet planning (enseignant) ===================== */
const tpView = () => {
  const t = elxTch(),
    E = ELXE();
  const cs = E.courses.filter((c) => c.tch === t.id);
  const now = elts();
  const ev = [];
  cs.forEach((c) => {
    (c.modules || []).forEach((m, mi) => {
      if (m.rel)
        ev.push({
          d: m.rel,
          ty: 'diffusion',
          tx: 'Mise en ligne : ' + (m.t || 'Module ' + (mi + 1)),
          co: c.titre,
        });
    });
  });
  E.seances
    .filter((s) => !s.cancel && s.co && cs.some((c) => c.id === s.co))
    .forEach((s) =>
      ev.push({
        d: s.date + (s.hd ? 'T' + s.hd : ''),
        ty: 'séance',
        tx: s.titre + ' (' + s.type + ')',
        co: (E.courses.find((c) => c.id === s.co) || {}).titre || '',
      }),
    );
  E.devoirs
    .filter((d) => d.by === t.id)
    .forEach((d) =>
      ev.push({
        d: d.deadline,
        ty: 'échéance',
        tx: (d.type || 'Devoir') + ' : ' + d.titre,
        co: d.coN || d.cls || '',
      }),
    );
  ev.sort((a, b) => eldts(a.d) - eldts(b.d));
  return `<div class="cd"><h3 class="sec">E-LERNIX — planning des cours</h3>
 <p class="mu">Planifiez la mise en ligne de chaque module : tant que la date n’est pas passée, les leçons du module restent verrouillées pour les apprenants (« Module planifié : disponible le … »). Le calendrier chronologique réunit diffusions, séances de validation et échéances.</p></div>
 ${
   cs
     .map((c) => {
       const ms = c.modules || [];
       return `<div class="cd"><h3 class="sec">${esc(c.titre)} ${elxBadge(ELXetat(c))}</h3>
  ${
    ms.length
      ? '<div class="w"><table><tr><th>Module<th>Leçons<th>Mise en ligne planifiée<th>Statut</tr>' +
        ms
          .map((m, mi) => {
            const fut = m.rel && eldts(m.rel) > now;
            return (
              '<tr><td><b>' +
              esc(m.t || 'Module ' + (mi + 1)) +
              '</b></td><td>' +
              (m.lecons || []).length +
              '</td><td><input type="datetime-local" value="' +
              (m.rel || '') +
              '" onchange="tpRel(\'' +
              c.id +
              "'," +
              mi +
              ',this.value)"></td><td>' +
              (fut
                ? '<span class="elxb elx-programme">planifié</span>'
                : '<span class="elxb elx-accessible">en ligne</span>') +
              '</td></tr>'
            );
          })
          .join('') +
        '</table></div>'
      : '<p class="mu">Aucun module : créez le programme dans « E-LERNIX · Cours ».</p>'
  }
  </div>`;
     })
     .join('') || '<div class="cd">Aucun cours créé.</div>'
 }
 <div class="cd"><h3 class="sec">Calendrier chronologique (${ev.length} événement${ev.length > 1 ? 's' : ''})</h3>
 ${ev.length ? '<div class="w"><table><tr><th>Date<th>Type<th>Événement<th>Cours</tr>' + ev.map((x) => '<tr><td>' + elxFmt(x.d) + '</td><td><span class="elxb elx-' + (x.ty === 'diffusion' ? 'programme' : x.ty === 'séance' ? 'publie' : 'inscr_fermees') + '">' + x.ty + '</span></td><td>' + esc(x.tx) + '</td><td>' + esc(x.co) + '</td></tr>').join('') + '</table></div>' : '<p class="mu">Aucun événement planifié.</p>'}
 </div>`;
};
function tpRel(cid, mi, v) {
  const t = elxTch(),
    E = ELXE(),
    c = E.courses.find((x) => x.id === cid && x.tch === t.id);
  if (!c || !c.modules || !c.modules[mi]) return;
  c.modules[mi].rel = v;
  ELXA(
    t.nom,
    'planification de module',
    c.titre + ' — ' + (c.modules[mi].t || 'module ' + (mi + 1)) + ' → ' + (v || 'sans date'),
  );
  if (v)
    E.enroll
      .filter((e) => e.c === cid)
      .forEach((e) =>
        ELXN(
          e.w,
          'cours',
          'Cours « ' +
            c.titre +
            ' » : le module « ' +
            (c.modules[mi].t || '') +
            ' » sera disponible le ' +
            elxFmt(v),
        ),
      );
  ELXSAVE();
  alertDlg(
    'Planification enregistrée',
    v
      ? 'Les leçons de ce module resteront verrouillées jusqu’au ' +
          elxFmt(v) +
          '. Les inscrits sont notifiés.'
      : 'Date de mise en ligne retirée.',
  );
  tpR();
}
function tpR() {
  const g = elxTchGuard();
  if (g) {
    $('#app').innerHTML = `<div class="wrap">${g}</div>`;
    return;
  }
  $('#app').innerHTML =
    `<div class="wrap"><div style="max-width:1060px;margin:0 auto;padding:0 14px">${tpView()}</div></div>`;
}
V.elxp = () => {
  TA.dir = false;
  const g = elxTchGuard();
  return g ? `<div class="wrap">${g}</div>` : tpView();
};
/* ===================== espace administration (direction) ===================== */
const TA = { tab: 'syn' };
const taSyn = () => {
  const E = ELXE();
  const en = E.enroll.length,
    ap = E.apprenants.length,
    cps = E.courses.length,
    tx = E.tx.filter((x) => x.statut === 'confirmé');
  const tot = tx.reduce((s, t) => s + t.montant, 0),
    com = tx.reduce((s, t) => s + t.com, 0);
  const devNonC = E.devoirs.filter((d) =>
    (d.cible || []).some((w) => {
      const sm = E.subm.find((x) => x.d === d.id && x.w === w);
      return sm && !sm.gr;
    }),
  ).length;
  const syncP = E.sync.filter((s) => s.statut === 'soumis').length;
  return `<div class="cd"><h3 class="sec">E-LERNIX — synthèse</h3><div class="g3">
 <div><b>${cps}</b><span class="mu"> cours</span></div><div><b>${ap}</b><span class="mu"> apprenants distants</span></div>
 <div><b>${en}</b><span class="mu"> inscriptions</span></div><div><b>${devNonC}</b><span class="mu"> devoirs non corrigés</span></div>
 <div><b>${syncP}</b><span class="mu"> synchronisations en attente</span></div><div><b>${elxFc(com)}</b><span class="mu"> commissions LERNIX (20 %)</span></div>
 </div><p class="mu">Total encaissé confirmé : ${elxFc(tot)} — part bénéficiaires : ${elxFc(tot - com)}.</p></div>
 <div class="cd"><h3 class="sec">Cours à distance</h3>
 ${E.courses.map((c) => `<p><b>${esc(c.titre)}</b> ${elxBadge(ELXetat(c))} · ${esc(c.tchN || '')} · ${E.enroll.filter((e) => e.c === c.id).length} inscrit(s) · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'}</p>`).join('') || '<p class="mu">Aucun cours.</p>'}</div>`;
};
const taSync = () => {
  const E = ELXE();
  return `<div class="cd"><h3 class="sec">Résultats & synchronisation du dossier scolaire</h3>
 <p class="mu">Les résultats d’un apprenant à distance scolarisé ici peuvent être intégrés à son dossier officiel. Règles : résultat complet, séances obligatoires validées, décision de l’administration — un bulletin déjà validé n’est jamais remplacé silencieusement (versions conservées).</p>
 ${
   E.sync
     .map(
       (
         s,
       ) => `<div class="cd" style="margin:8px 0"><b>${esc(elxWhoName(s.w))}</b> — soumis le ${elxFmt(s.at)} par ${esc(s.by)} · moyenne ${s.moy}<br>
 <span class="mu">${(s.data || []).map((m) => esc(m.mat) + ' : ' + m.moy).join(' · ')}</span>
 ${s.statut === 'soumis' ? `<div class="row" style="gap:6px;margin-top:6px"><input id="syc${s.id}" placeholder="Commentaire"><button class="bt p" onclick="taSyncGo('${s.id}',1)">Valider et intégrer</button><button class="bt o" onclick="taSyncGo('${s.id}',0)">Refuser</button></div>` : `<br><b>${esc(s.statut)}</b>${s.dec ? ' — décision : ' + esc(s.dec.by) + ' (' + elxFmt(s.dec.at) + ')' + (s.dec.comm ? ' — ' + esc(s.dec.comm) : '') : ''}`}
 </div>`,
     )
     .join('') || '<p class="mu">Aucune demande de synchronisation.</p>'
 }</div>`;
};
function taSyncGo(sid, ok) {
  const c = $('#syc' + sid) ? $('#syc' + sid).value : '';
  const r = ELXsyncDecide(sid, ok, 'administration', c);
  alertDlg(
    r.ok ? 'Décision enregistrée' : 'Erreur',
    r.ok
      ? 'Dossier ' +
          (ok ? 'intégré au dossier scolaire officiel' : 'refusé') +
          ' — historique conservé.'
      : r.err || '',
  );
  taR();
}
const taPay = () => {
  const E = ELXE();
  return `<div class="cd"><h3 class="sec">Paiements & commissions (20 % LERNIX)</h3>
 <p class="mu">Commission appliquée à toutes les transactions payantes : cours, formations, frais collectés via LERNIX. Confirmez uniquement les paiements réellement reçus (Mobile Money, dépôt). Le journal comptable est conservé.</p>
 ${
   E.tx.length
     ? '<div class="w"><table><tr><th>Référence<th>Apprenant<th>Libellé<th>Montant<th>LERNIX 20 %<th>Bénéficiaire<th>Statut<th></tr>' +
       E.tx
         .map(
           (t) =>
             `<tr><td>${esc(t.ref)}</td><td>${esc(elxWhoName(t.w))}</td><td>${esc(t.lib)}</td><td>${elxFc(t.montant)}</td><td>${elxFc(t.com)}</td><td>${elxFc(t.beneM)} (${esc(t.beneT)})</td><td><b>${esc(t.statut)}</b></td><td>${t.statut === 'en attente' ? '<button class="bt p" onclick="taPayC(\'' + t.id + '\')">Confirmer</button>' : ''}${t.statut === 'confirmé' ? '<button class="bt o" onclick="taRefR(\'' + t.id + '\')">Rembourser</button>' : ''}</td></tr>`,
         )
         .join('') +
       '</table></div>'
     : '<p class="mu">Aucune transaction.</p>'
 }</div>`;
};
function taPayC(id) {
  const r = ELXpayConfirm(id, 'administration');
  alertDlg(r.ok ? 'Confirmé' : 'Erreur', r.ok ? 'Accès ouvert pour l’apprenant.' : r.err || '');
  taR();
}
function taRefR(id) {
  const why = prompt('Motif du remboursement (journalisé) :') || '';
  const r = ELXrefund(id, 'administration', why);
  alertDlg(
    r.ok ? 'Remboursé' : 'Erreur',
    r.ok ? 'Transaction remboursée, accès retiré.' : r.err || '',
  );
  taR();
}
const taAudit = () => {
  const E = ELXE();
  return `<div class="cd"><h3 class="sec">Journal des opérations sensibles</h3>
 <p class="mu">Toutes les modifications d’états, notes, prolongations, décisions de validation, paiements et remboursements sont tracées (auteur, date, avant/après).</p>
 <div class="w"><table><tr><th>Date<th>Auteur<th>Opération<th>Détail</tr>${E.audit
   .slice(0, 120)
   .map(
     (a) =>
       `<tr><td>${elxFmt(a.at)}</td><td>${esc(a.who)}</td><td>${esc(a.act)}</td><td>${esc(a.det)}</td></tr>`,
   )
   .join('')}</table></div>
 ${E.prolong.length ? '<h4>Prolongations</h4>' + E.prolong.map((p) => `<p>⏱ ${esc(elxWhoName(p.w === '__all__' ? '' : p.w))} — ${(E.courses.find((x) => x.id === p.co) || {}).titre || p.co} → jusqu’au ${elxFmt(p.until)} (par ${esc(p.by)}${p.reason ? ', ' + esc(p.reason) : ''})</p>`).join('') : ''}</div>`;
};
const taConf = () => {
  const E = ELXE(),
    nc = E.noteCfg;
  return `<div class="cd"><h3 class="sec">Configuration des notes</h3>
 <div class="row" style="gap:10px"><label>Barème<input type="number" id="ancs" value="${nc.scale}" onchange="ELXE().noteCfg.scale=+this.value;ELXSAVE()"></label>
 <label>Formule<input id="ancf" value="${esc(nc.formule)}" onchange="ELXE().noteCfg.formule=this.value;ELXSAVE()"></label></div>
 <p class="mu">Les coefficients sont définis par matière (par défaut 1) et s’appliquent aux moyennes E-LERNIX et aux synchronisations.</p>
 <div class="w"><table><tr><th>Matière<th>Coef</tr>${
   [...new Set(E.notes.map((n) => n.mat))]
     .map((m) => {
       const ex = (E.noteCfg.coefs || {})[m];
       return `<tr><td>${esc(m)}</td><td><input type="number" style="max-width:80px" value="${ex || 1}" onchange="ELXE().noteCfg.coefs=ELXE().noteCfg.coefs||{};ELXE().noteCfg.coefs['${esc(m)}']=+this.value;ELXSAVE()"></td></tr>`;
     })
     .join('') || '<tr><td colspan="2">Aucune matière notée.</td></tr>'
 }</table></div></div>`;
};
const taApp = () => {
  const E = ELXE();
  return `<div class="cd"><h3 class="sec">Créer un compte apprenant à distance</h3>
 <p class="mu">Préparez l'accès d'un apprenant : créez son compte et communiquez-lui le mot de passe provisoire. Il se connecte depuis la page publique de l'école, rubrique E-LERNIX.</p>
 <div class="row" style="gap:8px;flex-wrap:wrap"><input id="tan" placeholder="Nom complet" style="max-width:220px"><input id="tae" placeholder="Email" style="max-width:230px"><input id="tap2" type="password" placeholder="Mot de passe provisoire" style="max-width:210px"><select id="tac" style="max-width:170px">${(S.classes || []).map((c) => '<option>' + esc(c.name) + '</option>').join('')}<option value="">— sans classe —</option></select><button class="bt p" onclick="taAppNew()">Créer le compte</button></div></div>
 <div class="cd"><h3 class="sec">Apprenants à distance (${E.apprenants.length})</h3>
 ${
   E.apprenants
     .map((a) => {
       const n = E.enroll.filter((e) => e.w === a.id).length,
         blk = E.blk && E.blk['el' + (SEC || CTX.pub || '') + 'a' + a.id];
       return `<div class="row" style="justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--bd);padding-top:8px;margin-top:8px"><div><b>${esc(a.nom)}</b> ${blk ? '<span class="elxb elx-suspendu">bloqué</span>' : ''}<br><span class="mu">${esc(a.email)} ${a.cl ? '· ' + esc(a.cl) : ''} · ${n} inscription(s) · créé le ${elxFmt(a.at)}</span></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="bt" onclick="taAppDetail('${a.id}')">Détail</button><button class="bt" onclick="taAppPw('${a.id}')">Mot de passe</button>${blk ? '<button class="bt p" onclick="taAppBlk(\'' + a.id + '\',0)">Débloquer</button>' : '<button class="bt o" onclick="taAppBlk(\'' + a.id + '\',1)">Bloquer</button>'}</div></div>`;
     })
     .join('') || '<p class="mu">Aucun compte apprenant indépendant.</p>'
 }
 <h4>Élèves scolarisés inscrits à un cours E-LERNIX</h4>
 ${
   E.enroll
     .filter((e) => e.w.startsWith('el' + SEC + 'm'))
     .map((e) => {
       const c = E.courses.find((x) => x.id === e.c);
       return `<p>• <b>${esc(elxWhoName(e.w))}</b> — ${esc(c ? c.titre : '')} ${c ? '· progression ' + lxPct(c, e.w) + ' %' : ''}</p>`;
     })
     .join('') || '<p class="mu">Aucun.</p>'
 }</div>`;
};
function taAppNew() {
  const nom = $('#tan').value.trim(),
    em = $('#tae').value.trim(),
    pw = $('#tap2').value,
    cl = $('#tac').value;
  const r = ELXappCreate(nom, em, cl, pw, 'administration');
  alertDlg(
    r.ok ? 'Compte créé' : 'Refusé',
    r.ok ? nom + ' peut se connecter avec ' + em + ' et le mot de passe provisoire.' : r.err || '',
  );
  taR();
}
function taAppPw(id) {
  const pw = prompt('Nouveau mot de passe provisoire (4+ caractères) :');
  if (pw === null) return;
  const r = ELXappReset(id, pw, 'administration');
  alertDlg(
    r.ok ? 'Mot de passe réinitialisé' : 'Erreur',
    r.ok ? 'Communiquez le nouveau mot de passe à l’apprenant.' : r.err || '',
  );
}
function taAppBlk(id, on) {
  const E = ELXE(),
    a = E.apprenants.find((x) => x.id === id);
  const r = on
    ? ELXappBlock(id, 'décision direction', 'administration')
    : ELXappUnblock(id, 'administration');
  const msg = on
    ? (a ? a.nom : 'Apprenant') +
      ' ne peut plus s’inscrire ni accéder aux cours (journal mis à jour).'
    : 'Accès rétabli.';
  alertDlg(r.ok ? (on ? 'Compte bloqué' : 'Compte débloqué') : 'Erreur', r.ok ? msg : r.err || '');
  taR();
}
function taAppDetail(id) {
  const E = ELXE(),
    a = E.apprenants.find((x) => x.id === id);
  if (!a) return;
  const enr = E.enroll.filter((e) => e.w === id),
    tx = E.tx.filter((x) => x.w === id),
    ms = ELXmoyParMat(id);
  $('#app').insertAdjacentHTML(
    'beforeend',
    `<div class="cd" id="taad"><h3 class="sec">${esc(a.nom)} — dossier apprenant</h3>
 <p class="mu">${esc(a.email)} ${a.cl ? '· ' + esc(a.cl) : ''} · ${E.blk && E.blk['el' + (SEC || CTX.pub || '') + 'a' + id] ? '<b class="rd">bloqué</b>' : 'actif'} · créé le ${elxFmt(a.at)}</p>
 <h4>Inscriptions et progression</h4>
 ${
   enr
     .map((e) => {
       const c = E.courses.find((x) => x.id === e.c);
       return c
         ? '<p>• ' +
             esc(c.titre) +
             ' — ' +
             lxPct(c, id) +
             ' % · ' +
             (ELXcourseDone(c, id).ok ? '<span class="ok">terminé et validé</span>' : 'en cours') +
             '</p>'
         : '';
     })
     .join('') || '<p class="mu">Aucune inscription.</p>'
 }
 <h4>Moyennes</h4>
 ${ms.map((m) => '<p>• ' + esc(m.mat) + ' : ' + Math.round(m.moy * 100) / 100 + ' (coef ' + m.coef + ', ' + m.n + ' note(s))</p>').join('') || '<p class="mu">Aucune note.</p>'}
 <h4>Transactions (${tx.length})</h4>
 ${tx.map((x) => '<p>• ' + esc(x.lib) + ' — ' + elxFc(x.montant) + ' — <b>' + esc(x.statut) + '</b></p>').join('') || '<p class="mu">Aucune.</p>'}
 <button class="bt" onclick="document.getElementById('taad').remove()">Fermer</button></div>`,
  );
}
const taCours = () => {
  const E = ELXE();
  const q = (TA.fq || '').toLowerCase().trim();
  const cs = E.courses.filter(
    (c) =>
      !q || (c.titre || '').toLowerCase().includes(q) || (c.tchN || '').toLowerCase().includes(q),
  );
  const byt = {};
  cs.forEach((c) => {
    (byt[c.tchN || '—'] = byt[c.tchN || '—'] || []).push(c);
  });
  return `<div class="cd"><h3 class="sec">Cours publiés par les enseignants</h3>
 <p class="mu">Chaque cours, son enseignant, son état et ses résultats. Cliquez sur « Détail » pour le programme complet, les inscrits et les transactions. En tant que direction : suspendre, réactiver ou prolonger — chaque action est journalisée.</p>
 <div class="row" style="gap:8px;flex-wrap:wrap"><input id="tafq" placeholder="Rechercher un cours ou un enseignant" value="${esc(TA.fq || '')}" onchange="TA.fq=this.value;taR()" style="max-width:420px"><button class="bt" onclick="TA.fq=document.getElementById('tafq').value;taR()">Rechercher</button><span class="mu">${cs.length} cours · ${Object.keys(byt).length} enseignant(s)</span></div></div>
 ${
   Object.keys(byt)
     .sort()
     .map((tch) => {
       const cs2 = byt[tch];
       const tot = cs2.reduce(
         (s, c) =>
           s +
           E.tx
             .filter((x) => x.co === c.id && x.statut === 'confirmé')
             .reduce((u, x) => u + x.com, 0),
         0,
       );
       return `<div class="cd"><h3 class="sec">👩‍🏫 ${esc(tch)} <span class="mu">— ${cs2.length} cours · commissions LERNIX encaissées : ${elxFc(tot)}</span></h3>
  ${
    cs2
      .map((c) => {
        const n = E.enroll.filter((e) => e.c === c.id).length,
          ls = ELXlessons(c).length,
          et = ELXetat(c);
        return `<div class="row" style="justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--bd);padding-top:8px;margin-top:8px">
   <div><b>${esc(c.titre)}</b> ${elxBadge(et)}<br><span class="mu">${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · ${ls} leçon(s) · ${n} inscrit(s) · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'}</span></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="bt" onclick="taCourseDetail('${c.id}')">Détail</button>${c.susp ? '<button class="bt p" onclick="taCoursGo(\'' + c.id + '\',0)">Réactiver</button>' : '<button class="bt o" onclick="taCoursGo(\'' + c.id + '\',1)">Suspendre</button>'}${et === 'accessible' || et === 'inscr_ouvertes' ? '<button class="bt" onclick="taProlongAll(\'' + c.id + '\')">Prolonger la classe</button>' : ''}</div></div>`;
      })
      .join('') || '<p class="mu">Aucun cours.</p>'
  }</div>`;
     })
     .join('') ||
   '<div class="cd">Aucun cours : invitez vos enseignants à créer leurs cours dans leur espace E-LERNIX.</div>'
 }`;
};
function taCourseDetail(cid) {
  const E = ELXE(),
    c = E.courses.find((x) => x.id === cid);
  if (!c) return;
  const enr = E.enroll.filter((e) => e.c === cid),
    tx = E.tx.filter((x) => x.co === cid);
  $('#app').insertAdjacentHTML(
    'beforeend',
    `<div class="cd" id="tacd"><h3 class="sec">${esc(c.titre)} ${elxBadge(ELXetat(c))}</h3>
 <p class="mu">Enseignant : <b>${esc(c.tchN || '')}</b> · ${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · créé le ${elxFmt(c.at)} · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'}</p>
 ${c.desc ? '<p>' + esc(c.desc) + '</p>' : ''}
 <h4>Programme — ${(c.modules || []).length} module(s)</h4>
 ${(c.modules || []).map((m, mi) => '<p>• <b>' + esc(m.t || 'Module ' + (mi + 1)) + '</b> — ' + (m.lecons || []).length + ' leçon(s)' + (m.rel ? ' · mise en ligne le ' + elxFmt(m.rel) : '') + '</p>').join('') || '<p class="mu">Aucun module.</p>'}
 <h4>Inscrits (${enr.length})</h4>
 ${enr.map((e) => '<p>• ' + esc(elxWhoName(e.w)) + ' — progression ' + lxPct(c, e.w) + ' % · inscrit le ' + elxFmt(e.at) + '</p>').join('') || '<p class="mu">Aucun inscrit.</p>'}
 <h4>Transactions (${tx.length})</h4>
 ${tx.map((x) => '<p>• ' + esc(x.ref) + ' — ' + elxFc(x.montant) + ' (LERNIX ' + elxFc(x.com) + ') — <b>' + esc(x.statut) + '</b></p>').join('') || '<p class="mu">Aucune.</p>'}
 <button class="bt" onclick="document.getElementById('tacd').remove()">Fermer</button></div>`,
  );
}
function taCoursGo(cid, on) {
  const r = ELXsetFlag(cid, 'susp', !!on, 'administration');
  alertDlg(
    r.ok ? (on ? 'Cours suspendu' : 'Cours réactivé') : 'Erreur',
    r.ok ? 'Action journalisée ; les inscrits voient l’état à jour.' : r.err || '',
  );
  taR();
}
function taProlongAll(cid) {
  const u = prompt('Prolonger l’accès de toute la classe jusqu’au (format AAAA-MM-JJTHH:MM) :');
  if (!u) return;
  const r = ELXprolong(cid, '__all__', u, 'administration', 'décision de la direction');
  alertDlg(
    r.ok ? 'Classe prolongée' : 'Erreur',
    r.ok ? 'Accès prolongé et journalisé ; les inscrits sont notifiés.' : r.err || '',
  );
  taR();
}
const taElxc = () => {
  TA.dir = true;
  TC.mode = 'list';
  TC.mi = null;
  TC.li = null;
  return (
    `<p class="mu" style="margin:0 0 10px">E-LERNIX — vous créez, publiez et planifiez des cours <b>au nom de l’administration</b> (« ${esc(((typeof S !== 'undefined' && S) || {}).school || '')} ») avec exactement les mêmes outils que les enseignants. Les élèves les voient dans le catalogue et peuvent s’y inscrire.</p>` +
    tcList()
  );
};
const taElxv = () => {
  TA.dir = true;
  TV.tab = 'dev';
  return (
    `<p class="mu" style="margin:0 0 10px">E-LERNIX — évaluations et séances de validation de l’administration (mêmes outils que les enseignants).</p>` +
    tvDevForm() +
    tvDevs()
      .map(
        (d) =>
          `<div class="cd"><h3 class="sec">${esc(d.type)} : ${esc(d.titre)}</h3><p class="mu">échéance ${esc(d.deadline)} · barème /${d.bareme}</p>${tvSubs(d)}</div>`,
      )
      .join('')
  );
};
const taElxp = () => {
  TA.dir = true;
  return tpView();
};
const taShell = () => {
  const tabs = [
    ['syn', 'Synthèse'],
    ['app', 'Apprenants'],
    ['cours', 'Cours des enseignants'],
    ['elxc', 'Cours E-LERNIX'],
    ['elxv', 'Éval. E-LERNIX'],
    ['elxp', 'Planning E-LERNIX'],
    ['sync', 'Dossier scolaire'],
    ['pay', 'Paiements'],
    ['conf', 'Notes'],
    ['aud', 'Journal'],
  ];
  return `<div class="wrap"><div class="pnav" style="display:flex;flex-wrap:wrap;gap:8px">${tabs.map((t) => `<a ${TA.tab === t[0] ? 'class="on"' : ''} onclick="TA.tab='${t[0]}';taR()">${t[1]}</a>`).join('')}<a onclick="elxOpenNL()">E-LERNIX</a></div>
 <div style="max-width:1060px;margin:0 auto;padding:0 14px">
 ${TA.tab === 'syn' ? taSyn() : TA.tab === 'app' ? taApp() : TA.tab === 'cours' ? taCours() : TA.tab === 'elxc' ? taElxc() : TA.tab === 'elxv' ? taElxv() : TA.tab === 'elxp' ? taElxp() : TA.tab === 'sync' ? taSync() : TA.tab === 'pay' ? taPay() : TA.tab === 'conf' ? taConf() : taAudit()}
 </div></div>`;
};
function taR() {
  $('#app').innerHTML = taShell();
}
V.elxa = () => {
  TA.tab = 'syn';
  return taShell();
};
/* ===================== pages publiques E-LERNIX ===================== */
const ELXPUB = () => {
  const E = ELXE(),
    id = CTX.pub || SEC;
  const cs = E.courses.filter((c) => ELXvis(c));
  if (!cs.length) return '';
  return `<h3 class="sec">Cours en ligne — E-LERNIX</h3><div class="g3">${cs.map((c) => `<div class="pcard"><b>${esc(c.titre)}</b><br><span class="mu">${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'}</span><br><span class="mu">${esc((c.desc || '').slice(0, 110))}</span><br>${elxBadge(ELXetat(c))} <a class="bt" href="#elx-${id}">Suivre à distance</a></div>`).join('')}</div>`;
};
const pubElx = () => {
  const E = ELXE(),
    id = CTX.pub || SEC;
  const cs = E.courses.filter((c) => ELXvis(c));
  return `<div class="wrap" style="max-width:960px;margin:0 auto;padding:20px 14px"><h2 class="grad">E-LERNIX — cours à distance de ${esc(S.school || '')}</h2>
 <p class="mu">Inscriptions, leçons progressives, quiz, devoirs, séances de validation et suivi des notes — accès à durée limitée selon le calendrier de chaque cours.</p>
 ${
   cs
     .map((c) => {
       const ce = ELXcanEnr(c);
       return `<div class="cd row" style="justify-content:space-between;gap:10px"><div><b>${esc(c.titre)}</b> ${elxBadge(ELXetat(c))}<br>
 <span class="mu">${esc(c.mt || '')} ${c.cl ? '· ' + esc(c.cl) : ''} · ${esc(c.tchN || '')} · ${(c.modules || []).reduce((n, m) => n + (m.lecons || []).length, 0)} leçons · ${+c.prix > 0 ? elxFc(c.prix) : 'gratuit'}</span>
 ${c.desc ? '<br><span class="mu">' + esc(c.desc.slice(0, 160)) + '</span>' : ''}
 <br><span class="mu">Inscriptions : ${elxFmt(c.T.regFrom)} → ${elxFmt(c.T.regTo)}</span></div>
 <div>${ce.ok ? '<a class="bt p" href="#elx-' + id + '">M’inscrire</a>' : '<span class="mu">' + esc(ce.why) + '</span>'}</div></div>`;
     })
     .join('') || '<div class="cd">Aucun cours publié actuellement.</div>'
 }
 <p><a class="bt" href="#ecole-${id}">← Retour à la page de l’école</a></p></div>`;
};
