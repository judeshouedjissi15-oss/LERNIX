/* ÉTAPE 1 — Noyau : état global, établissements, matières/coefficients, style de données (SUBX/SUB/CL), primitives de base. */

/* ================= LERNIX : couche produit (comptes, plans) ================= */
const PK = 'scolapro-v1',
  ACCK = 'scolapro-accounts',
  SESK = 'scolapro-session',
  COK = 'scolyra-codes',
  CNTK = 'scolyra-notifs',
  CHTK = 'scolyra-chat',
  MODES = [
    'Espèces',
    'MTN MoMo',
    'Moov Money',
    'Orange Money',
    'Wave',
    'Airtel Money',
    'Celtiis Cash',
    'Virement',
    'Chèque',
  ],
  CORE = ['Inscription', 'Scolarité', 'APE'],
  MOTIFS = [...CORE, 'Cantine', 'Uniforme', 'Fournitures', 'Autre'],
  /* Hiérarchie stricte : Ordre d'enseignement > Cycle > Niveau > Série > Classe/groupe. Les séries ne sont jamais des classes indépendantes */
  CL = {
    Maternelle: ['Petite section', 'Moyenne section', 'Grande section'],
    Primaire: ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'],
    Collège: ['6e', '5e', '4e', '3e'],
    Lycée: [
      '2nde A1',
      '2nde A2',
      '2nde B',
      '2nde C',
      '2nde D',
      '1ère A1',
      '1ère A2',
      '1ère B',
      '1ère C',
      '1ère D',
      'Tle A1',
      'Tle A2',
      'Tle B',
      'Tle C',
      'Tle D',
    ],
  },
  CYLBL = {
    Maternelle: 'Enseignement maternel',
    Primaire: 'Enseignement primaire',
    Collège: 'Secondaire général · 1er cycle',
    Lycée: 'Secondaire général · 2nd cycle',
  },
  /* Anciennes valeurs du lycée (séries seules) : conservées pour l'historique, plus jamais proposées aux nouvelles sélections */
  LEGACY = [
    'A1',
    'A2',
    'C',
    'D',
    'Sciences éco',
    'Industriel',
    'Métiers d’art',
    'Administratif',
    'Informatique avancé',
  ],
  ORDL = {
    mat: 'Enseignement maternel',
    pri: 'Enseignement primaire',
    sec: 'Enseignement secondaire général',
    tec: 'Enseignement technique et professionnel',
  },
  ORDN = { mat: 0, pri: 1, sec: 2, tec: 3 },
  NIVORD = {
    'Petite section': 0,
    'Moyenne section': 1,
    'Grande section': 2,
    CI: 3,
    CP: 4,
    CE1: 5,
    CE2: 6,
    CM1: 7,
    CM2: 8,
    '6e': 9,
    '5e': 10,
    '4e': 11,
    '3e': 12,
    '2nde': 13,
    '1ère': 14,
    Tle: 15,
    CAP: 16,
    DT: 17,
    BT: 18,
  },
  /* Examen officiel préparé par un niveau : cochage manuel par l'administration (aucune détection imposée) */
  nivOf = (n) => {
    const x =
      typeof S !== 'undefined' && S && Array.isArray(S.classes)
        ? S.classes.find((x) => x.name === n)
        : null;
    if (x && NIVORD[x.lvl] != null) return NIVORD[x.lvl];
    const c = (n || '').toLowerCase();
    if (/petite|(^|\s)ps(\s|$)/.test(c)) return 0;
    if (/moyenne|(^|\s)ms(\s|$)/.test(c)) return 1;
    if (/grande|(^|\s)gs(\s|$)/.test(c)) return 2;
    if (/(^|\s)ci\b/.test(c)) return 3;
    if (/(^|\s)cp\b/.test(c)) return 4;
    if (/ce1/.test(c)) return 5;
    if (/ce2/.test(c)) return 6;
    if (/cm1/.test(c)) return 7;
    if (/cm2/.test(c)) return 8;
    if (/(^|\s)6e\b/.test(c)) return 9;
    if (/(^|\s)5e\b/.test(c)) return 10;
    if (/(^|\s)4e\b/.test(c)) return 11;
    if (/(^|\s)3e\b/.test(c)) return 12;
    if (/2nde/.test(c)) return 13;
    if (/1ère|1ere/.test(c)) return 14;
    if (/tle|terminale/.test(c)) return 15;
    if (/cap/.test(c)) return 16;
    if (/(^|\s)dt\b/.test(c)) return 17;
    if (/(^|\s)bt\b/.test(c)) return 18;
    return 99;
  },
  /* Nomenclature du système éducatif béninois : types d'enseignement, séries du secondaire général et technique, domaines professionnels */
  ENS = {
    gen: 'Enseignement général',
    tec: 'Enseignement technique',
    pro: 'Formation professionnelle',
  },
  LVC = {
    Maternelle: 'Maternelle',
    Primaire: 'Primaire',
    Collège: 'Premier cycle (collège)',
    Lycée: 'Second cycle (lycée)',
    pro: 'Formation professionnelle',
  },
  STEC = ['E', 'EA', 'F1', 'F2', 'F3', 'F4', 'G1', 'G2', 'G3'],
  GENSR = ['A1', 'A2', 'B', 'C', 'D'],
  FILS = {
    STI: 'STI — Sciences et Techniques Industrielles',
    STAG: 'STAG — Sciences et Techniques Administratives et de Gestion',
    STA: 'STA — Sciences et Techniques Agricoles',
    STMS: 'STMS — Sciences et Techniques Médico-Sociales',
    STEFS: 'STEFS — Sciences et Techniques de l’Économie Familiale et Sociale',
    STHRT: 'STHRT — Sciences et Techniques de l’Hôtellerie, de la Restauration et du Tourisme',
    STMA: 'STMA — Sciences et Techniques des Métiers d’Arts',
  },
  SPEC = {
    STI: [
      'Électrotechnique',
      'Mécanique automobile',
      'Maintenance industrielle',
      'Froid et climatisation',
      'Construction métallique',
      'Soudage',
      'Électronique appliquée',
      'Génie civil',
    ],
    STAG: [
      'Secrétariat bureautique',
      'Comptabilité',
      'Gestion commerciale',
      'Assistant de direction',
      'Finances publiques',
      'Logistique et transport',
      'Banque et microfinance',
    ],
    STA: [
      'Agropastoral',
      'Productions animales',
      'Productions végétales',
      'Techniques agricoles',
      'Élevage',
      'Horticulture et foresterie',
    ],
    STMS: ['Soins infirmiers', 'Puériculture', 'Travaux sociaux', 'Assistance médico-sociale'],
    STEFS: [
      'Économie familiale et sociale',
      'Art culinaire',
      'Confection et couture',
      'Maintenance domestique',
    ],
    STHRT: ['Hôtellerie', 'Restauration', 'Tourisme', 'Art culinaire et pâtisserie'],
    STMA: [
      'Artisanat et métiers d’art',
      'Décoration et design',
      'Céramique',
      'Cuir, textile et mode',
    ],
  },
  PRCRS = ['CAP', 'DT', 'BT', 'Autre formation'],
  SUB = {
    Maternelle: [
      ['Motricité', 2],
      ['Éveil au langage', 2],
      ['Découverte du monde', 2],
      ['Graphisme', 1],
      ['Éveil musical', 1],
    ],
    Primaire: [
      ['Français', 4],
      ['Mathématiques', 4],
      ['Éveil scientifique', 2],
      ['Éducation sociale', 1],
      ['EPS', 1],
    ],
    Collège: [
      ['Français', 3],
      ['Mathématiques', 3],
      ['Anglais', 2],
      ['SVT', 2],
      ['PCT', 2],
      ['Histoire-Géo', 2],
      ['EPS', 1],
    ],
    Lycée: [
      ['Français', 3],
      ['Mathématiques', 4],
      ['Anglais', 2],
      ['SVT', 2],
      ['PCT', 3],
      ['Histoire-Géo', 2],
      ['Philosophie', 2],
      ['EPS', 1],
    ],
  },
  SUBX = {
    'Sciences éco': [
      ['Français', 3],
      ['Mathématiques', 3],
      ['Anglais', 2],
      ['Économie', 3],
      ['Comptabilité', 2],
      ['Histoire-Géo', 2],
      ['Informatique de gestion', 2],
      ['EPS', 1],
    ],
    Industriel: [
      ['Français', 3],
      ['Mathématiques', 4],
      ['Anglais', 2],
      ['PCT', 3],
      ['Technologie', 3],
      ['Dessin industriel', 2],
      ['Atelier pratique', 3],
      ['EPS', 1],
    ],
    'Métiers d’art': [
      ['Français', 3],
      ['Anglais', 2],
      ['Histoire de l’art', 2],
      ['Dessin d’art', 4],
      ['Atelier artistique', 4],
      ['Design', 2],
      ['EPS', 1],
    ],
    Administratif: [
      ['Français', 3],
      ['Mathématiques', 3],
      ['Anglais', 2],
      ['Économie-gestion', 3],
      ['Comptabilité', 4],
      ['Droit', 2],
      ['Informatique de gestion', 2],
      ['EPS', 1],
    ],
    'Informatique avancé': [
      ['Français', 3],
      ['Mathématiques', 4],
      ['Anglais', 2],
      ['Algorithmique', 3],
      ['Programmation', 4],
      ['Bases de données', 3],
      ['Réseaux', 2],
      ['EPS', 1],
    ],
  },
  SBRS = {
    A1: [
      ['Français', 4],
      ['Anglais', 2],
      ['Mathématiques', 2],
      ['Histoire-Géo', 2],
      ['Philosophie', 2],
      ['Éducation civique', 1],
      ['EPS', 1],
    ],
    A2: [
      ['Français', 4],
      ['Anglais', 2],
      ['Mathématiques', 2],
      ['Histoire-Géo', 2],
      ['Philosophie', 2],
      ['EPS', 1],
    ],
    B: [
      ['Mathématiques', 4],
      ['SVT', 3],
      ['PCT', 3],
      ['Français', 2],
      ['Anglais', 2],
      ['Philosophie', 1],
      ['EPS', 1],
    ],
    C: [
      ['Mathématiques', 5],
      ['PCT', 4],
      ['SVT', 2],
      ['Français', 2],
      ['Anglais', 2],
      ['Philosophie', 1],
      ['EPS', 1],
    ],
    D: [
      ['Mathématiques', 4],
      ['SVT', 4],
      ['PCT', 3],
      ['Français', 2],
      ['Anglais', 2],
      ['Philosophie', 1],
      ['EPS', 1],
    ],
  },
  defMats = (cl) => {
    const cc =
      ((typeof S !== 'undefined' && S && S.classes) || []).find((x) => x.name === cl) || {};
    if (cc.ord === 'mat' || cc.ens === 'mat') return SUB.Maternelle;
    if (cc.ens === 'tec' && cc.fil) return SUBX[cc.fil] || SUB.Lycée;
    if (cc.ens === 'gen' && cc.ord === 'sec' && cc.cyc === 'Lycée' && cc.sr && SBRS[cc.sr])
      return SBRS[cc.sr];
    const MC = Object.assign(
      {},
      (typeof S !== 'undefined' && S && S.conf && S.conf.mats) || {},
      (S && S.confYears && S.confYears[S.year] && S.confYears[S.year].mats) || {},
    );
    return (
      SUBX[cl] || SUBX[cc.fil] || MC[lvl(cl)] || SUB[lvl(cl)] || MC.Collège || SUB.Collège || []
    );
  },
  sbFor = (cl) => {
    if (typeof S !== 'undefined' && S && S.matCls && S.matCls[cl] && S.matCls[cl].length)
      return S.matCls[cl];
    return defMats(cl);
  },
  SL = ['I1', 'I2', 'D1', 'D2', 'C', 'EB'],
  PER = ['T1', 'T2', 'T3'],
  PLANS = {
    decouverte: {
      nom: 'Essai gratuit',
      prix: 0,
      lim: 150,
      pts: [
        'Essai gratuit de 30 jours',
        'Toutes les fonctionnalités débloquées',
        'Élèves illimités pendant l’essai',
        'Sans carte bancaire',
      ],
    },
    premium: {
      nom: 'Premium',
      prix: 5000,
      lim: Infinity,
      pts: [
        'Élèves illimités',
        'Gestion du personnel et des salaires',
        'Badge « École Premium » sur votre page publique',
        'Toutes les fonctions de l’essai',
        'Requis après l’essai — paiement unique',
      ],
    },
  },
  TYP = ['Annonce', 'Résultats', 'Événement', 'Actualité'],
  FEDAPAY =
    'https://process.fedapay.com/eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjExNDU3MjE3MSwiZXhwIjoxNzk2NDA5NDIwfQ.Gte_l5RQr30rxXnZA1m2wxkxNctHO4r2u3Vmg22DsbM',
  PORTALS = [
    { p: 'Bénin', n: 'eRésultats', u: 'https://eresultats.bj', ex: 'CEP · BEPC · BAC' },
    { p: 'Sénégal', n: 'Office du Bac', u: 'https://officedubac.sn', ex: 'BAC' },
    {
      p: 'Côte d’Ivoire',
      n: 'DECO — MENA',
      u: 'https://www.men-deco.org',
      ex: 'CEPE · BEPC · BAC',
    },
    { p: 'Cameroun', n: 'MINESEC / OBC', u: 'https://www.minesec.gov.cm', ex: 'BEPC · BAC' },
    {
      p: 'Burkina Faso',
      n: 'SIGEC',
      u: 'https://www.resultats.examens.gov.bf',
      ex: 'CEP · BEPC · BAC',
    },
    {
      p: 'Togo',
      n: 'Service public',
      u: 'https://resultats.service-public.gouv.tg',
      ex: 'CEP · BEPC · BAC',
    },
  ],
  EDUM = 'https://educmaster.bj',
  PAYLINK = '',
  LOGO = 'assets/lernix-icon.png';
LERNO = 'assets/lernix-logo.png';
/* ================= Couche d'adaptation nationale — 54 pays africains reconnus =================
   Niveau 1 : profils nationaux NATS (devise, langues officielles, modes de paiement dominants,
   examens nationaux largement connus, portails de résultats). Les paramètres pédagogiques
   détaillés ne sont marqués « vérifié » que lorsque la nomenclature est déjà celle du code
   (Bénin) ; partout ailleurs le profil standard LERNIX est proposé avec le statut
   « à vérifier » / « à configurer » : la plateforme n'invente jamais une règle officielle. */
(SLBL = {
  I1: 'Interrogation 1',
  I2: 'Interrogation 2',
  D1: 'Devoir 1',
  D2: 'Devoir 2',
  C: 'Composition',
  EB: 'Ex. blanc',
}),
  (SLDF = () =>
    SL.map((k) => ({
      id: k,
      lbl: SLBL[k] || k,
      pond: 1,
      cat: k === 'C' ? 'exam' : k === 'EB' ? 'eb' : 'cont',
    }))),
  (SYSL = {
    std: 'Système standard LERNIX (préscolaire, primaire, secondaire général)',
    tec: 'Système général + technique et professionnel',
    ara: 'Système arabophone (à configurer)',
    bri: 'Système britannique (à configurer)',
    por: 'Système lusophone (à configurer)',
    aut: 'Autre système — à configurer',
  }),
  (GENMP = ['Espèces', 'Virement', 'Chèque']),
  (NATS = {
    BJ: {
      n: 'Bénin',
      dv: 'FCFA',
      lg: ['fr'],
      mp: [
        'Espèces',
        'MTN MoMo',
        'Moov Money',
        'Celtiis Cash',
        'Orange Money',
        'Wave',
        'Virement',
        'Chèque',
      ],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'vérifié',
      pr: 0,
      sy: 'vérifié',
    },
    TG: {
      n: 'Togo',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'T-Money', 'Flooz', 'Wave', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEPD', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: 5,
      sy: 'à vérifier',
    },
    BF: {
      n: 'Burkina Faso',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'Moov Money', 'Wave', 'Coris Money', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: 4,
      sy: 'à vérifier',
    },
    CI: {
      n: 'Côte d’Ivoire',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Wave', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEPE', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: 2,
      sy: 'à vérifier',
    },
    ML: {
      n: 'Mali',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'Moov Money', 'Wave', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    NE: {
      n: 'Niger',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Airtel Money', 'Moov Money', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    SN: {
      n: 'Sénégal',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'Wave', 'Free Money', 'Wizall', 'Virement', 'Chèque'],
      ex: { Primaire: 'CFEE', Collège: 'BFEM', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: 1,
      sy: 'à vérifier',
    },
    GN: {
      n: 'Guinée',
      dv: 'FGN',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'MTN MoMo', 'Virement', 'Chèque'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    GW: {
      n: 'Guinée-Bissau',
      dv: 'FCFA',
      lg: ['pt'],
      mp: ['Espèces', 'Orange Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    GM: {
      n: 'Gambie',
      dv: 'GMD',
      lg: ['en'],
      mp: ['Espèces', 'Afrimoney', 'Transfert bancaire', 'Virement'],
      ex: { Collège: 'BECE', Lycée: 'WASSCE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    SL: {
      n: 'Sierra Leone',
      dv: 'SLE',
      lg: ['en'],
      mp: ['Espèces', 'Orange Money', 'Afrimoney', 'Qmoney', 'Virement'],
      ex: { Collège: 'BECE', Lycée: 'WASSCE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    LR: {
      n: 'Libéria',
      dv: 'LRD',
      lg: ['en'],
      mp: ['Espèces', 'MTN MoMo', 'Orange Money', 'Lonestar Money', 'Virement'],
      ex: { Lycée: 'WASSCE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    GH: {
      n: 'Ghana',
      dv: 'GHS',
      lg: ['en'],
      mp: ['Espèces', 'MTN MoMo', 'Telecel Cash', 'AirtelTigo Money', 'Virement'],
      ex: { Collège: 'BECE', Lycée: 'WASSCE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    NG: {
      n: 'Nigeria',
      dv: 'NGN',
      lg: ['en'],
      mp: ['Espèces', 'Transfert bancaire', 'Opay', 'Moniepoint', 'USSD', 'Virement'],
      ex: { Collège: 'BECE', Lycée: 'WASSCE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    TD: {
      n: 'Tchad',
      dv: 'FCFA',
      lg: ['fr', 'ar'],
      mp: ['Espèces', 'Airtel Money', 'Moov Money', 'Virement'],
      ex: { Primaire: 'CEPD', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    CM: {
      n: 'Cameroun',
      dv: 'FCFA',
      lg: ['fr', 'en'],
      mp: ['Espèces', 'MTN MoMo', 'Orange Money', 'Virement', 'Chèque'],
      ex: { Collège: 'BEPC', Lycée: 'Probatoire · BAC' },
      exs: 'à vérifier',
      pr: 3,
      sy: 'à vérifier',
    },
    CF: {
      n: 'République centrafricaine',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Orange Money', 'Telecel Money', 'Virement'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    GQ: {
      n: 'Guinée équatoriale',
      dv: 'FCFA',
      lg: ['es', 'fr'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    CG: {
      n: 'Congo',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'MTN MoMo', 'Airtel Money', 'Virement'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    GA: {
      n: 'Gabon',
      dv: 'FCFA',
      lg: ['fr'],
      mp: ['Espèces', 'Airtel Money', 'Moov Money', 'Virement'],
      ex: { Primaire: 'CEP', Collège: 'BEPC', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à vérifier',
    },
    CV: {
      n: 'Cabo Verde',
      dv: 'CVE',
      lg: ['pt'],
      mp: ['Espèces', 'Virement', 'Carte'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    ST: {
      n: 'Sao Tomé-et-Principe',
      dv: 'STN',
      lg: ['pt'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    AO: {
      n: 'Angola',
      dv: 'AOA',
      lg: ['pt'],
      mp: ['Espèces', 'Unitel Money', 'Afrimoney', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    CD: {
      n: 'RD Congo',
      dv: 'CDF',
      lg: ['fr'],
      mp: ['Espèces', 'M-Pesa', 'Orange Money', 'Airtel Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    SC: {
      n: 'Seychelles',
      dv: 'SCR',
      lg: ['en', 'fr'],
      mp: ['Espèces', 'Virement', 'Carte'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    MU: {
      n: 'Maurice',
      dv: 'MUR',
      lg: ['en', 'fr'],
      mp: ['Espèces', 'Juice', 'MyT Money', 'Virement', 'Carte'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    MG: {
      n: 'Madagascar',
      dv: 'MGA',
      lg: ['fr', 'mg'],
      mp: ['Espèces', 'MVola', 'Orange Money', 'Airtel Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    KM: {
      n: 'Comores',
      dv: 'KMF',
      lg: ['fr', 'ar'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    MZ: {
      n: 'Mozambique',
      dv: 'MZN',
      lg: ['pt'],
      mp: ['Espèces', 'M-Pesa', 'e-Mola', 'Airtel Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    TZ: {
      n: 'Tanzanie',
      dv: 'TZS',
      lg: ['sw', 'en'],
      mp: ['Espèces', 'M-Pesa', 'Mixx by Yas', 'Airtel Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    KE: {
      n: 'Kenya',
      dv: 'KES',
      lg: ['sw', 'en'],
      mp: ['Espèces', 'M-Pesa', 'Airtel Money', 'Virement'],
      ex: { Primaire: 'KPSEA', Collège: 'KJSEA', Lycée: 'KCSE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    UG: {
      n: 'Ouganda',
      dv: 'UGX',
      lg: ['en', 'sw'],
      mp: ['Espèces', 'MTN MoMo', 'Airtel Money', 'Virement'],
      ex: { Collège: 'UCE', Lycée: 'UACE' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    RW: {
      n: 'Rwanda',
      dv: 'RWF',
      lg: ['fr', 'en', 'rw'],
      mp: ['Espèces', 'MTN MoMo', 'Airtel Money', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    BI: {
      n: 'Burundi',
      dv: 'BIF',
      lg: ['fr', 'rn'],
      mp: ['Espèces', 'Lumicash', 'Ecocash', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    ET: {
      n: 'Éthiopie',
      dv: 'ETB',
      lg: ['am', 'en'],
      mp: ['Espèces', 'Telebirr', 'M-Birr', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    ER: {
      n: 'Érythrée',
      dv: 'ERN',
      lg: ['ti', 'ar', 'en'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    DJ: {
      n: 'Djibouti',
      dv: 'DJF',
      lg: ['fr', 'ar'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    SO: {
      n: 'Somalie',
      dv: 'SOS',
      lg: ['so', 'ar'],
      mp: ['Espèces', 'eDahab', 'Zaad', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    SD: {
      n: 'Soudan',
      dv: 'SDG',
      lg: ['ar', 'en'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    SS: {
      n: 'Soudan du Sud',
      dv: 'SSP',
      lg: ['en'],
      mp: ['Espèces', 'MTN MoMo', 'm-Gurush', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    EG: {
      n: 'Égypte',
      dv: 'EGP',
      lg: ['ar'],
      mp: ['Espèces', 'Vodafone Cash', 'Fawry', 'InstaPay', 'Virement'],
      ex: { Lycée: 'Thanaweya Amma' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    LY: {
      n: 'Libye',
      dv: 'LYD',
      lg: ['ar'],
      mp: GENMP,
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    DZ: {
      n: 'Algérie',
      dv: 'DZD',
      lg: ['ar', 'fr'],
      mp: ['Espèces', 'Carte CIB', 'Edahabia', 'Virement'],
      ex: { Collège: 'BEM', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    MA: {
      n: 'Maroc',
      dv: 'MAD',
      lg: ['ar', 'fr'],
      mp: ['Espèces', 'Cash Plus', 'Wafacash', 'Orange Money', 'Virement'],
      ex: { Collège: 'Brevet', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    TN: {
      n: 'Tunisie',
      dv: 'TND',
      lg: ['ar', 'fr'],
      mp: ['Espèces', 'D17', 'Flouci', 'Virement'],
      ex: { Primaire: 'CEPD', Collège: 'Concours 9e', Lycée: 'BAC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    LS: {
      n: 'Lesotho',
      dv: 'LSL',
      lg: ['st', 'en'],
      mp: ['Espèces', 'M-Pesa', 'EcoCash', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    SZ: {
      n: 'Eswatini',
      dv: 'SZL',
      lg: ['ss', 'en'],
      mp: ['Espèces', 'MTN MoMo', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    ZA: {
      n: 'Afrique du Sud',
      dv: 'ZAR',
      lg: ['en', 'af', 'zu'],
      mp: ['Espèces', 'Virement', 'Carte', 'E-wallet'],
      ex: { Lycée: 'NSC' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    BW: {
      n: 'Botswana',
      dv: 'BWP',
      lg: ['en', 'tn'],
      mp: ['Espèces', 'Orange Money', 'MyZaka', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    NA: {
      n: 'Namibie',
      dv: 'NAD',
      lg: ['en', 'af'],
      mp: ['Espèces', 'BlueWallet', 'Virement'],
      ex: { Lycée: 'NSSCO' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    ZM: {
      n: 'Zambie',
      dv: 'ZMW',
      lg: ['en'],
      mp: ['Espèces', 'MTN MoMo', 'Airtel Money', 'Zamtel Kwacha', 'Virement'],
      ex: { Collège: 'Grade 9', Lycée: 'Grade 12' },
      exs: 'à vérifier',
      pr: -1,
      sy: 'à configurer',
    },
    MW: {
      n: 'Malawi',
      dv: 'MWK',
      lg: ['en', 'ny'],
      mp: ['Espèces', 'Airtel Money', 'TNM Mpamba', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
    ZW: {
      n: 'Zimbabwe',
      dv: 'ZWG',
      lg: ['en', 'sn'],
      mp: ['Espèces', 'EcoCash', 'Virement'],
      ex: {},
      exs: 'à configurer',
      pr: -1,
      sy: 'à configurer',
    },
  }),
  (natISO = () => (typeof S !== 'undefined' && S && S.nat && S.nat.iso) || 'BJ'),
  (natOf = () => NATS[natISO()] || NATS.BJ),
  (natSy = () => {
    const o = (S && S.nat && S.nat.sys) || 'std';
    return [{ id: o, lbl: SYSL[o] || o, st: o === 'std' ? natOf().sy : 'à configurer' }];
  }),
  (CN = {}),
  (cnRebuild = () => {
    const p = (typeof S !== 'undefined' && S) || {},
      n = p.conf || {},
      y = (p.confYears && p.confYears[p.year]) || {},
      d = natOf(),
      f = (a, b, c) => (a != null ? a : b != null ? b : c);
    /* Blindage anti-écran-vide : les stores créés par d'anciennes versions peuvent contenir
   conf/confYears dans un format obsolète. Chaque champ est validé avant d'entrer dans CN,
   sinon repli sur la valeur par défaut — le rendu ne doit jamais planter. */
    const sA = (x) =>
      Array.isArray(x) && x.length && x.every((v) => typeof v === 'string' && v) ? x.slice() : null;
    const slA = (x) =>
      Array.isArray(x) &&
      x.length &&
      x.every((v) => v && typeof v === 'object' && typeof v.id === 'string' && v.id)
        ? x.map((v) => ({
            id: v.id,
            lbl: String(v.lbl || SLBL[v.id] || v.id),
            pond: +v.pond || 1,
            cat: typeof v.cat === 'string' && v.cat ? v.cat : 'cont',
          }))
        : null;
    const clO = (x) => {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
      const ks = Object.keys(x);
      return ks.length &&
        ks.every(
          (k) =>
            Array.isArray(x[k]) && x[k].length && x[k].every((v) => typeof v === 'string' && v),
        )
        ? JSON.parse(JSON.stringify(x))
        : null;
    };
    const lblO = (x) => {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
      const ks = Object.keys(x);
      return ks.length && ks.every((k) => typeof x[k] === 'string' && x[k])
        ? Object.assign({}, x)
        : null;
    };
    const specO = (x) => {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
      const ks = Object.keys(x);
      return ks.length && ks.every((k) => Array.isArray(x[k]))
        ? JSON.parse(JSON.stringify(x))
        : null;
    };
    const srO = (x) =>
      x && typeof x === 'object' && !Array.isArray(x)
        ? { gen: sA(x.gen) || GENSR.slice(), tec: sA(x.tec) || STEC.slice() }
        : null;
    const ob = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
    const nu = (x) => (x != null && x !== '' && isFinite(+x) ? +x : null);
    CN.per = sA(y.per) || sA(n.per) || PER.slice();
    CN.sl = slA(y.sl) || slA(n.sl) || SLDF();
    CN.mp = sA(y.mp) || sA(n.mp) || sA(d.mp) || MODES.slice();
    CN.cl = clO(y.cl) || clO(n.cl) || JSON.parse(JSON.stringify(CL));
    CN.sr = srO(y.sr) || srO(n.sr) || { gen: GENSR.slice(), tec: STEC.slice() };
    CN.fil = lblO(y.fil) || lblO(n.fil) || FILS;
    CN.spec = specO(y.spec) || specO(n.spec) || SPEC;
    CN.prcrs = sA(y.prcrs) || sA(n.prcrs) || PRCRS.slice();
    CN.bareme = nu(y.bareme) != null ? nu(y.bareme) : nu(n.bareme) != null ? nu(n.bareme) : 20;
    CN.elim = nu(y.elim) != null ? nu(y.elim) : nu(n.elim) != null ? nu(n.elim) : null;
    CN.seuil = nu(y.seuil) != null ? nu(y.seuil) : nu(n.seuil) != null ? nu(n.seuil) : 10;
    CN.arrondi =
      (typeof y.arrondi === 'string' && y.arrondi) ||
      (typeof n.arrondi === 'string' && n.arrondi) ||
      'none';
    CN.formula =
      (typeof y.formula === 'string' &&
        ['std', 'simple', 'weighted'].includes(y.formula) &&
        y.formula) ||
      (typeof n.formula === 'string' &&
        ['std', 'simple', 'weighted'].includes(n.formula) &&
        n.formula) ||
      'std';
    CN.bull = ob(y.bull) || ob(n.bull) || {};
    CN.cal = ob(y.cal) || ob(n.cal) || {};
    CN.foncs = sA(y.foncs) || sA(n.foncs) || [];
    CN.exams = ob(y.exams) || ob(n.exams) || ob(d.ex) || {};
    CN.exs = d.exs;
    CN.lang =
      (typeof y.lang === 'string' && y.lang) ||
      (typeof n.lang === 'string' && n.lang) ||
      (d.lg && d.lg[0]) ||
      'fr';
    CN.dfmt =
      (typeof y.dfmt === 'string' && y.dfmt) ||
      (typeof n.dfmt === 'string' && n.dfmt) ||
      'jj/mm/aaaa';
    CN.gen = ob(y.gen) || ob(n.gen) || {};
    CN.dec = ob(y.dec) || ob(n.dec) || {};
    CN.nly = sA(y.nly) || sA(n.nly) || ['2nde', '1ère', 'Tle'];
    SL.length = 0;
    SL.push(...CN.sl.map((x) => x.id));
    PER.length = 0;
    PER.push(...CN.per);
  }),
  (natYearRoll = (nx, prev) => {
    const pv = prev || String(S.year);
    const snap = {
      per: CN.per.slice(),
      sl: JSON.parse(JSON.stringify(CN.sl)),
      mp: CN.mp.slice(),
      cl: JSON.parse(JSON.stringify(CN.cl)),
      sr: JSON.parse(JSON.stringify(CN.sr)),
      fil: JSON.parse(JSON.stringify(CN.fil)),
      spec: JSON.parse(JSON.stringify(CN.spec)),
      prcrs: CN.prcrs.slice(),
      bareme: CN.bareme,
      elim: CN.elim,
      seuil: CN.seuil,
      arrondi: CN.arrondi,
      formula: CN.formula,
      bull: JSON.parse(JSON.stringify(CN.bull)),
      cal: JSON.parse(JSON.stringify(CN.cal)),
      foncs: JSON.parse(JSON.stringify(CN.foncs)),
      exams: JSON.parse(JSON.stringify(CN.exams)),
      lang: CN.lang,
      dfmt: CN.dfmt,
      gen: JSON.parse(JSON.stringify(CN.gen)),
      dec: JSON.parse(JSON.stringify(CN.dec)),
      nly: CN.nly.slice(),
    };
    S.confYears[nx] = snap;
    S.conflog.unshift({
      dt: today(),
      yr: nx,
      p: 'année',
      note: 'Nouvelle année — configuration de ' + pv + ' reprise',
      v: nx,
    });
  }),
  (cnPer = () => CN.per || PER),
  (cnSL = () => CN.sl || SLDF()),
  (cnModes = () => CN.mp || MODES),
  (cnBareme = () => CN.bareme || 20),
  (cnSeuil = () => (CN.seuil != null ? CN.seuil : 10)),
  (cnArr = (v) => {
    if (v == null) return null;
    const a = CN.arrondi;
    if (a === 'int') return Math.round(v);
    if (a === 'half') return Math.round(v * 2) / 2;
    if (a === 'quarter') return Math.round(v * 4) / 4;
    return v;
  }),
  (cnMoy = (s, m, p) => {
    const recs = cnSL()
      .map((t) => ({ id: t.id, v: nt(s, m, p, t.id), cat: t.cat }))
      .filter((x) => x.v != null && x.cat !== 'eb');
    if (CN.elim != null && recs.some((x) => x.v < CN.elim)) return null;
    const co = recs.filter((x) => x.cat === 'cont'),
      ex = recs.filter((x) => x.cat === 'exam');
    if (!co.length && !ex.length) return null;
    let r;
    if (CN.formula === 'simple') {
      const all = [...co, ...ex];
      r = all.reduce((a, b) => a + b.v, 0) / all.length;
    } else if (CN.formula === 'weighted') {
      let sw = 0,
        sm = 0;
      cnSL().forEach((t) => {
        const x = recs.find((y) => y.id === t.id);
        if (x) {
          const wd = +t.pond || 1;
          sw += wd;
          sm += x.v * wd;
        }
      });
      r = sw ? sm / sw : null;
    } else {
      const c = ex.length ? ex[0].v : null,
        a = co.length ? co.reduce((x, y) => x + y.v, 0) / co.length : c;
      r = co.length && c != null ? (a + c) / 2 : a;
    }
    return cnArr(r);
  }),
  (confSet = (path, val, note, year) => {
    const tgt = year ? (S.confYears[S.year] = S.confYears[S.year] || {}) : (S.conf = S.conf || {});
    const lv = path.split('.');
    let o = tgt;
    for (let i = 0; i < lv.length - 1; i++) {
      if (!o[lv[i]]) o[lv[i]] = {};
      o = o[lv[i]];
    }
    o[lv[lv.length - 1]] = val;
    S.conflog = S.conflog || [];
    S.conflog.unshift({
      dt: today(),
      yr: S.year,
      p: path,
      note: note || '',
      v: JSON.stringify(val).slice(0, 140),
    });
    if (S.conflog.length > 400) S.conflog.length = 400;
    save();
    cnRebuild();
  }),
  (cnPass = () => (CN.dec && CN.dec.pass != null ? CN.dec.pass : 10)),
  (cnRedo = () => (CN.dec && CN.dec.redo != null ? CN.dec.redo : 8)),
  (cnFoncs = () => (CN.foncs && CN.foncs.length ? CN.foncs.slice() : FN.slice())),
  (natMigrate = () => {
    if (!S.nat) S.nat = { iso: 'BJ', sys: 'std', st: 'vérifié' };
    if (!S.conf) S.conf = {};
    if (!S.confYears) S.confYears = {};
    if (!S.conflog) S.conflog = [];
    cnRebuild();
  });
/* Initialisation nationale au démarrage : sans elle, CN reste vide et la page d'accueil
   plante (écran noir) tant qu'aucun espace n'a chargé son store. S peut être indéfini
   ici : cnRebuild retombe alors sur les profils par défaut. */
try {
  if (typeof S !== 'undefined' && S && S.conf) natMigrate();
  else cnRebuild();
} catch (e) {}
/* Moyenne paramétrable : la config par défaut reproduit exactement la règle historique
   (moyenne des contrôles présents + Compo, sur 2) ; l'école peut changer la formule,
   le barème, la note éliminatoire, le seuil et l'arrondi dans sa Configuration. */
let accs = (() => {
  try {
    const j = JSON.parse(localStorage.getItem(ACCK));
    return Array.isArray(j) ? j : [];
  } catch (e) {
    return [];
  }
})();
let ses = localStorage.getItem(SESK) || '',
  SEC = '';
const curAcc = () => accs.find((a) => a.id === ses),
  pAccs = () => localStorage.setItem(ACCK, JSON.stringify(accs)),
  dkey = (id) => PK + '-' + id,
  codes = (() => {
    try {
      const j = JSON.parse(localStorage.getItem(COK));
      return Array.isArray(j) ? j : [];
    } catch (e) {
      return [];
    }
  })(),
  pCodes = () => localStorage.setItem(COK, JSON.stringify(codes)),
  notifs = (() => {
    try {
      const j = JSON.parse(localStorage.getItem(CNTK));
      return Array.isArray(j) ? j : [];
    } catch (e) {
      return [];
    }
  })(),
  pNotifs = () => localStorage.setItem(CNTK, JSON.stringify(notifs)),
  chat = (() => {
    try {
      const j = JSON.parse(localStorage.getItem(CHTK));
      return Array.isArray(j) ? j : [];
    } catch (e) {
      return [];
    }
  })(),
  pChat = () => localStorage.setItem(CHTK, JSON.stringify(chat)),
  PR = { decouverte: 0, premium: 1 },
  $ = (s) => document.querySelector(s);
function hsh(s) {
  let a = 0x811c9dc5,
    b = 0x1505;
  const t = 'sp|' + s;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619) >>> 0;
    b = Math.imul(b + c, 2654435761) >>> 0;
    b = ((b << 13) | (b >>> 19)) >>> 0;
  }
  return a.toString(36) + '.' + b.toString(36);
}
const PL = () => {
    const a = curAcc();
    return a && a.plan === 'premium' ? 'premium' : 'decouverte';
  },
  addD = (iso, n) => {
    const d = iso ? new Date(iso + 'T12:00:00') : new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  },
  planOf = (a) =>
    a && a.plan === 'premium'
      ? 'premium'
      : a && a.trialEnd && a.trialEnd >= today()
        ? 'trial'
        : 'expired',
  planOk = () => 'ok',
  trialDays = () => {
    const a = curAcc();
    return a && a.trialEnd && a.trialEnd >= today()
      ? Math.max(
          1,
          Math.ceil((new Date(a.trialEnd + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5),
        )
      : 0;
  },
  lim = () => Infinity,
  THS = [
    ['Émeraude', '#1d4ed8'],
    ['Indigo', '#4f46e5'],
    ['Océan', '#0369a1'],
    ['Bordeaux', '#9f1239'],
    ['Ambre', '#b45309'],
  ];
/* Aucune démonstration : purge des comptes de démonstration des anciennes versions, puis normalisation des plans */
(() => {
  try {
    localStorage.removeItem('scolyra-fedapay');
    localStorage.removeItem('scolyra-brevo');
  } catch (e) {}
  const d = accs.filter((a) => a.demo);
  if (d.length) {
    d.forEach((a) => {
      try {
        localStorage.removeItem(dkey(a.id));
      } catch (e) {}
    });
    accs = accs.filter((a) => !a.demo);
  }
  let ch = false;
  accs.forEach((a) => {
    if (a.plan === 'standard') {
      a.plan = 'premium';
      ch = true;
    } else if (a.plan !== 'premium' && a.plan !== 'decouverte') {
      a.plan = 'decouverte';
      ch = true;
    }
    if (!a.trialEnd) {
      a.trialEnd = addD(a.created || '', 30);
      ch = true;
    }
  });
  if (ch || d.length) pAccs();
})();
/* ================= Références scolaires ================= */
let CUR = 'FCFA';
const lvl = (c) => {
    if (typeof S !== 'undefined' && S && Array.isArray(S.classes)) {
      const k = S.classes.find((x) => x.name === c);
      if (k && k.cyc) return k.cyc;
    }
    return (
      Object.keys(CL).find((k) => CL[k].includes(c)) ||
      (LEGACY.includes(c)
        ? 'Lycée'
        : /(^|\s)(6e|5e|4e|3e)(\s|$)/.test(c || '')
          ? 'Collège'
          : /2nde|1ère|1ere|tle/i.test(c || '')
            ? 'Lycée'
            : /^(CI|CP|CE|CM|PS|MS|GS|Petite|Moyenne|Grande)/.test(c || '')
              ? 'Primaire'
              : 'Collège')
    );
  },
  esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    ),
  F = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(n || 0)) + ' ' + CUR,
  D = (n) => (Math.round(n * 100) / 100).toString().replace('.', ','),
  today = () => new Date().toISOString().slice(0, 10),
  fd = (d) => {
    const f = (typeof CN !== 'undefined' && CN && CN.dfmt) || 'jj/mm/aaaa';
    if (!d) return d;
    if (f === 'aaaa-mm-jj') return d;
    if (f === 'jj/mm/aa') {
      const p = d.split('-');
      return p[2] + '/' + p[1] + '/' + p[0].slice(2);
    }
    return d.split('-').reverse().join('/');
  },
  byId = (id) => S.students.find((s) => s.id === id),
  wa = (t) => {
    let d = (t || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    return d;
  };
/* ================= Stores globaux plateforme : transferts inter-écoles, réclamations, journal d'activité ================= */
const GS = (k) => {
    try {
      const j = JSON.parse(localStorage.getItem(k));
      return Array.isArray(j) ? j : [];
    } catch (e) {
      return [];
    }
  },
  GSv = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
  TFS = () => GS('scolyra-tfs'),
  TFSave = (v) => GSv('scolyra-tfs', v),
  TCK = () => GS('scolyra-tcks'),
  TCKSave = (v) => GSv('scolyra-tcks', v),
  LGS = () => GS('scolyra-log'),
  LGSave = (v) => GSv('scolyra-log', v.length > 1600 ? v.slice(-1600) : v),
  lg = (cat, act, txt, sc, ref) => {
    const L = LGS();
    L.push({
      ts: Date.now(),
      dt: today(),
      cat,
      act,
      txt: String(txt || '').slice(0, 300),
      sc: sc || (typeof S !== 'undefined' && S && S.school ? S.school : 'Plateforme'),
      acc:
        typeof PSES === 'function' && PSES()
          ? PSES().ec
          : typeof ses !== 'undefined' && ses
            ? ses
            : '',
      ref: ref || '',
    });
    LGSave(L);
  },
  xcs = (id, fn) => {
    try {
      const k = dkey(id),
        o = JSON.parse(localStorage.getItem(k));
      if (!o) return false;
      fn(o);
      localStorage.setItem(k, JSON.stringify(o));
      return true;
    } catch (e) {
      return false;
    }
  },
  PSES = () => {
    try {
      const j = JSON.parse(localStorage.getItem('scolyra-pses'));
      return j && j.ec && j.pid ? j : null;
    } catch (e) {
      return null;
    }
  },
  PSESSet = (v) => {
    try {
      v
        ? localStorage.setItem('scolyra-pses', JSON.stringify(v))
        : localStorage.removeItem('scolyra-pses');
    } catch (e) {}
  },
  VCD = () => GS('scolyra-vcd'),
  VCDSave = (v) => GSv('scolyra-vcd', v),
  /* Codes de vérification e-mail via l'API Brevo — aucune clé n'est intégrée au code source */
  BREVO = {
    key: '',
    sender: { name: 'LERNIX', email: '' },
    url: 'https://api.brevo.com/v3/smtp/email',
  },
  BRVS = () => {
    try {
      const j = JSON.parse(localStorage.getItem('scolyra-brevo'));
      return j && j.key ? j : null;
    } catch (e) {
      return null;
    }
  },
  BRVSave = (v) => {
    try {
      v
        ? localStorage.setItem('scolyra-brevo', JSON.stringify(v))
        : localStorage.removeItem('scolyra-brevo');
    } catch (e) {}
  },
  brvCfg = () => {
    const o = BRVS();
    return o ? { key: o.key, sender: o.sender && o.sender.email ? o.sender : BREVO.sender } : BREVO;
  },
  brevoSend = async (to, subject, html, txt) => {
    const C = brvCfg();
    if (!C.key) {
      return { ok: false, code: 0, j: { message: 'Configuration e-mail Brevo absente. Configurez-la depuis un backend autorisé.' } };
    }
    if (!C.sender.email) {
      return { ok: false, code: 0, j: { message: 'Adresse expéditeur Brevo absente.' } };
    }
    try {
      const r = await fetch(BREVO.url, {
        method: 'POST',
        headers: {
          'api-key': C.key,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: C.sender,
          to: [{ email: to }],
          subject: subject,
          htmlContent: html,
          textContent: txt,
        }),
      });
      let j = {};
      try {
        j = await r.json();
      } catch (e) {}
      return { ok: r.ok, code: r.status, j: j };
    } catch (e) {
      return { ok: false, err: String((e && e.message) || e) };
    }
  },
  brvTest = async () => {
    const C = brvCfg();
    try {
      const r = await fetch('https://api.brevo.com/v3/account', {
        headers: { 'api-key': C.key, accept: 'application/json' },
      });
      let j = {};
      try {
        j = await r.json();
      } catch (e) {}
      if (!r.ok) return { ok: false, code: r.status, msg: (j && j.message) || 'HTTP ' + r.status };
      let senFound = false,
        senOk = false;
      try {
        const r2 = await fetch('https://api.brevo.com/v3/senders', {
          headers: { 'api-key': C.key, accept: 'application/json' },
        });
        const j2 = await r2.json();
        const em = (C.sender.email || '').toLowerCase();
        const s = ((j2 && j2.senders) || []).find((x) => (x.email || '').toLowerCase() === em);
        if (s) {
          senFound = true;
          senOk = s.validated !== false && s.active !== false;
        }
      } catch (e) {}
      return { ok: true, j: j, senFound: senFound, senOk: senOk };
    } catch (e) {
      return { ok: false, err: String((e && e.message) || e) };
    }
  },
  /* ================= Parents, notifications multicanales ================= */
  PKS = () => {
    try {
      const j = JSON.parse(localStorage.getItem('scolyra-pses-parent'));
      return j && j.mail ? j : null;
    } catch (e) {
      return null;
    }
  },
  PKSSet = (v) => {
    try {
      v
        ? localStorage.setItem('scolyra-pses-parent', JSON.stringify(v))
        : localStorage.removeItem('scolyra-pses-parent');
    } catch (e) {}
  },
  PNT = () => {
    try {
      return JSON.parse(localStorage.getItem('scolyra-pnotifs')) || [];
    } catch (e) {
      return [];
    }
  },
  PNTSave = (L) => {
    try {
      localStorage.setItem('scolyra-pnotifs', JSON.stringify(L.slice(-900)));
    } catch (e) {}
  },
  PARNV = ['par', 'parnotif', 'parprefs'],
  PARNNAV = [
    ['par', 'Tableau de bord'],
    ['parnotif', 'Notifications'],
    ['parprefs', 'Mes notifications'],
  ],
  parentMemberships = (mail) => {
    mail = String(mail || '')
      .trim()
      .toLowerCase();
    const out = [];
    (accs || []).forEach((a) => {
      if (a.dis) return;
      let j = null;
      try {
        j = JSON.parse(localStorage.getItem(dkey(a.id)));
      } catch (e) {}
      if (!j || !j.students) return;
      const p = (j.parents || []).find(
        (x) =>
          String(x.email || '')
            .trim()
            .toLowerCase() === mail,
      );
      if (p) out.push({ ec: a.id, pid: p.id, school: a.school });
    });
    return out;
  },
  loadStoreAs = (ec) => {
    const a = accs.find((x) => x.id === ec);
    if (!a) return false;
    let j = null;
    try {
      j = JSON.parse(localStorage.getItem(dkey(ec)));
    } catch (e) {}
    S = Object.assign(blank(a), j && j.students ? j : {});
    natMigrate();
    sync();
    return true;
  },
  waLink = (tel, txt) =>
    'https://wa.me/' +
    String(tel || '').replace(/[^0-9]/g, '') +
    (txt ? '?text=' + encodeURIComponent(txt) : ''),
  PNTT = {
    annonce: 'Annonce',
    absence: 'Absence',
    retard: 'Retard',
    note: 'Nouvelle note',
    devoir: 'Devoir',
    edt: 'Emploi du temps',
    paiement: 'Paiement',
    bulletin: 'Bulletin',
  },
  ntQuiet = (p) => {
    const q = (p.pref || {}).quiet;
    if (!q || !q.on) return false;
    const h = new Date().getHours() + new Date().getMinutes() / 60,
      hh = (s) => {
        const v = String(s || '').split(':');
        return (+v[0] || 0) + (+v[1] || 0) / 60;
      },
      f = hh(q.f || '22:00'),
      t2 = hh(q.t || '07:00');
    return f > t2 ? h >= f || h < t2 : h >= f && h < t2;
  },
  ntMailTPL = (titre, corps, school) =>
    '<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;border:1px solid #e3e9e2;border-radius:14px;overflow:hidden"><div style="background:#1d4ed8;color:#fff;padding:20px 22px"><h2 style="margin:0;font-size:19px">LERNIX</h2><p style="margin:5px 0 0;opacity:.92">' +
    esc(school || 'Établissement') +
    '</p></div><div style="padding:20px 22px"><h3 style="margin:0 0 8px;font-size:16px">' +
    esc(titre) +
    '</h3><p style="margin:0;color:#333;line-height:1.55">' +
    corps +
    '</p><p style="margin:14px 0 0;color:#667;font-size:13px">Connectez-vous à votre espace parent LERNIX pour consulter les détails.</p></div></div>',
  notifyParents = async (ec, ev) => {
    try {
      const a = accs.find((x) => x.id === ec);
      if (!a) return 0;
      let j = null;
      try {
        j = JSON.parse(localStorage.getItem(dkey(ec)));
      } catch (e) {}
      if (!j || !j.students) return 0;
      const cfg = j.notifCfg || {};
      if (cfg[ev.type] === 0) return 0;
      const st = j.students || [],
        prs = j.parents || [];
      const seld = ev.sid
        ? [ev.sid]
        : ev.cl
          ? st.filter((s) => s.classe === ev.cl && !s.off).map((s) => s.id)
          : st.filter((s) => !s.off).map((s) => s.id);
      if (!seld.length) return 0;
      const recs = prs.filter((p) => (p.children || []).some((c) => seld.indexOf(c.sid) >= 0));
      if (!recs.length) return 0;
      const L = PNT(),
        now = Date.now();
      let made = 0;
      const dk = ev.type + '|' + (ev.sid || ev.cl || '') + '|' + (ev.sub || '');
      recs.forEach((p) => {
        const pf = p.pref || {},
          ty = pf.types || {};
        if (ty[ev.type] === 0) return;
        if (L.some((x) => x.mail === p.email && x.dk === dk && now - x.ts < 30 * 60000)) return;
        const stu = st.find((s) => s.id === ev.sid),
          enf = stu ? stu.prenom + ' ' + stu.nom : '';
        const q = ntQuiet(p) && !ev.urgent;
        const e = {
          id: 'n' + now.toString(36) + Math.random().toString(36).slice(2, 6),
          mail: p.email,
          ec: ec,
          school: a.school,
          sid: ev.sid || '',
          type: ev.type,
          titre: ev.titre,
          corps: ev.corps,
          dt: today(),
          ts: now,
          lu: 0,
          lien: ev.lien || 'par',
          dk: dk,
          enf: enf,
          ch: {},
        };
        e.ch.wa =
          (p.consent || {}).wa && pf.wa !== 0 && p.tel
            ? q
              ? 'reporté (nuit)'
              : 'lien prêt'
            : 'désactivé';
        if (e.ch.wa === 'lien prêt')
          e.walink = waLink(
            p.tel,
            'LERNIX — ' + e.titre + '. ' + e.corps + (enf ? ' (concerné : ' + enf + ')' : ''),
          );
        if (pf.email !== 0 && p.email && !q) {
          e.ch.em = 'envoi…';
          brevoSend(
            p.email,
            'LERNIX — ' + e.titre,
            ntMailTPL(
              e.titre,
              (enf ? '<b>Élève concerné :</b> ' + esc(enf) + '<br>' : '') + esc(ev.corps),
              a.school,
            ),
            e.titre + '. ' + ev.corps,
          )
            .then((r) => {
              const L2 = PNT(),
                x2 = L2.find((y) => y.id === e.id);
              if (x2) {
                x2.ch.em = r.ok
                  ? 'envoyé'
                  : 'échec' + (r.j && r.j.message ? ' (' + r.j.message + ')' : '');
                PNTSave(L2);
              }
            })
            .catch(() => {
              const L2 = PNT(),
                x2 = L2.find((y) => y.id === e.id);
              if (x2) {
                x2.ch.em = 'échec (réseau)';
                PNTSave(L2);
              }
            });
        } else e.ch.em = q ? 'reporté (nuit)' : pf.email === 0 ? 'désactivé' : 'non configuré';
        if (pf.push === 1 && typeof Notification !== 'undefined' && !q) {
          if (Notification.permission === 'granted') {
            try {
              new Notification('LERNIX — ' + e.titre, { body: ev.corps });
              e.ch.pu = 'envoyé';
            } catch (x) {
              e.ch.pu = 'indisponible';
            }
          } else e.ch.pu = Notification.permission === 'denied' ? 'refusé' : 'non accordé';
        } else
          e.ch.pu = q
            ? 'reporté (nuit)'
            : typeof Notification === 'undefined'
              ? 'non supporté'
              : 'désactivé';
        L.push(e);
        made++;
      });
      PNTSave(L);
      return made;
    } catch (e) {
      return 0;
    }
  },
  NTQ = {},
  ntNote = (sid, mat, k) => {
    const key = sid + '|' + mat + '|' + k;
    if (NTQ[key]) clearTimeout(NTQ[key]);
    NTQ[key] = setTimeout(() => {
      delete NTQ[key];
      const s = byId(sid);
      if (!s) return;
      const kk = [sid, mat, typeof pnp !== 'undefined' && pnp ? pnp : 'T1', k].join('|'),
        v = S.notes[kk];
      if (v == null) return;
      const KL = { I: 'Interrogation', D: 'Devoir', C: 'Composition' };
      notifyParents(ses, {
        type: 'note',
        sid: sid,
        sub: key,
        titre: 'Nouvelle note — ' + (mat || ''),
        corps:
          s.prenom +
          ' ' +
          s.nom +
          ' · ' +
          (KL[k] || k) +
          ' en ' +
          (mat || '') +
          ' : ' +
          v +
          '/20' +
          (typeof pnp !== 'undefined' && pnp ? ' · ' + pnp : ''),
        lien: 'par',
      });
    }, 3500);
  },
  edtHistPush = (cl, old, nw, kind) => {
    try {
      S.edtHist = S.edtHist || [];
      S.edtHist.unshift({
        dt: today(),
        cl: cl || '',
        kind: kind || '',
        old: old || null,
        nw: nw || null,
        who:
          typeof PSES === 'function' && PSES() && prT()
            ? prT().nom + ' ' + prT().prenom
            : 'Administration',
      });
      if (S.edtHist.length > 200) S.edtHist.length = 200;
      save();
    } catch (e) {}
  },
  VCDTPL = (nom, code, mode) =>
    `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e3e9e2;border-radius:14px;overflow:hidden"><div style="background:#1d4ed8;color:#fff;padding:22px 24px"><h2 style="margin:0;font-size:20px">LERNIX</h2><p style="margin:6px 0 0;opacity:.92">${mode === 'recup' ? 'Récupération de votre compte' : 'Vérification de votre e-mail'}</p></div><div style="padding:24px"><p style="font-size:15px;color:#1b2620">Bonjour${nom ? ' ' + nom : ''},</p><p style="font-size:15px;color:#1b2620">${mode === 'recup' ? 'Voici le code pour récupérer votre compte' : 'Voici le code à 6 chiffres pour activer votre compte'} LERNIX. Il est valable 30 minutes.</p><div style="background:#f4f6f2;border-radius:12px;text-align:center;padding:18px;margin:16px 0"><span style="font-size:34px;letter-spacing:10px;font-weight:800;color:#1d4ed8">${code}</span></div><p style="font-size:13px;color:#66726b">Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail. Ne transmettez jamais ce code.</p></div><div style="background:#f4f6f2;padding:14px 24px;font-size:12px;color:#66726b">LERNIX — la plateforme scolaire qui connecte les établissements, les parents et les élèves.</div></div>`,
  genCode = () => String(Math.floor(100000 + Math.random() * 900000)),
  peye = (id) => {
    const el = $('#' + id);
    if (el) el.type = el.type === 'password' ? 'text' : 'password';
  },
  PW = (id, ph, onk) =>
    `<div class="pw"><input id="${id}" type="password"${ph ? ` placeholder="${ph}"` : ''}${onk ? ` onkeydown="${onk}"` : ''}><button type="button" class="eye" onclick="peye('${id}')" title="Afficher ou masquer le mot de passe">👁</button></div>`,
  /* Modèle de financement : usage gratuit, commission de 1,5 % sur chaque transaction de scolarité enregistrée */
  COMT = 0.015,
  comFee = (sid, montant, motif) => {
    const a = curAcc() || accs.find((x) => x.id === SEC) || accs.find((x) => x.id === CTX.pub);
    if (!a || !(montant > 0)) return;
    const com = Math.round(montant * COMT);
    if (!com) return;
    a.com = (a.com || 0) + com;
    a.comlog = a.comlog || [];
    a.comlog.unshift({ dt: today(), m: montant, c: com, motif: String(motif || '').slice(0, 60) });
    if (a.comlog.length > 300) a.comlog.length = 300;
    pAccs();
    lg(
      'abonnement',
      'commission',
      'Commission ' + F(com) + ' (1,5 %) sur ' + F(montant) + ' — ' + motif,
      a.school,
    );
  },
  comOf = (m) => Math.round((+m || 0) * COMT),
  FEDOK = () => !!localStorage.getItem('scolyra-fedapay'),
  /* Emplois du temps structurés : S.edt={classe:[{j:'Lundi',hd:'08h00',hf:'09h00',mt:'Français'}]} */
  EDTH = (() => {
    const a = [];
    for (let h = 6; h <= 19; h++) {
      a.push(String(h).padStart(2, '0') + 'h00');
      if (h < 19) a.push(String(h).padStart(2, '0') + 'h30');
    }
    return a;
  })(),
  hmMin = (t) => {
    const p = (t || '0h00').split('h');
    return +p[0] * 60 + (+p[1] || 0);
  },
  affsRead = () =>
    [...document.querySelectorAll('#paffs .affrow')]
      .filter((r) => !(r.closest('#dlg') && !$('#dlg').open))
      .map((r) => ({
        cl: r.querySelector('.pa-cl').value,
        mt: r.querySelector('.pa-mt').value,
        j: r.querySelector('.pa-j').value,
        hd: r.querySelector('.pa-hd').value,
        hf: r.querySelector('.pa-hf').value,
      }))
      .filter((x) => x.cl && x.mt),
  affsVerify = (affs, edt, staff, selfId) => {
    for (const x of affs) {
      const m = edtCheckAff(edt, staff, x.cl, x.mt, x.j, x.hd, x.hf, selfId);
      if (m) return m;
    }
    for (let i = 0; i < affs.length; i++)
      for (let k = i + 1; k < affs.length; k++) {
        const a = affs[i],
          b = affs[k];
        if (a.j === b.j && a.hd < b.hf && b.hd < a.hf)
          return (
            'Deux cours se chevauchent : « ' +
            a.cl +
            ' » et « ' +
            b.cl +
            ' » le ' +
            a.j.toLowerCase() +
            ' (' +
            a.hd +
            '–' +
            a.hf +
            ' / ' +
            b.hd +
            '–' +
            b.hf +
            ') — un professeur ne peut pas être dans deux classes en même temps.'
          );
      }
    return '';
  },
  affsW = (affs) => affs.map((x) => ({ ...x, h: +((hmMin(x.hf) - hmMin(x.hd)) / 60).toFixed(1) })),
  edtCheckAff = (edt, staffList, cl, mt, jd, hd, hf, selfId) => {
    if (!edt || !Array.isArray(edt[cl]) || !edt[cl].length)
      return (
        'L’administration n’a pas encore créé l’emploi du temps de « ' +
        cl +
        ' » : impossible de déclarer un cours pour cette classe.'
      );
    if (hf <= hd)
      return (
        'L’heure de fin (' +
        hf +
        ') doit être postérieure à l’heure de début (' +
        hd +
        ') pour « ' +
        cl +
        ' · ' +
        mt +
        ' ».'
      );
    const c = (edt[cl] || []).find((x) => x.j === jd && x.mt === mt && x.hd <= hd && x.hf >= hf);
    if (!c) {
      const mts = [...new Set((edt[cl] || []).filter((x) => x.j === jd).map((x) => x.mt))];
      return (
        'Non conforme à l’emploi du temps de « ' +
        cl +
        ' » : le ' +
        jd.toLowerCase() +
        ', aucun cours de « ' +
        mt +
        ' » couvrant ' +
        hd +
        '–' +
        hf +
        ' n’est prévu.' +
        (mts.length ? ' Cours prévus ce jour : ' + mts.join(', ') + '.' : ' Aucun cours ce jour.')
      );
    }
    const ov = (staffList || [])
      .filter((t) => t.id !== selfId)
      .flatMap((t) =>
        (t.affs || [])
          .filter((a) => a.cl === cl && a.j === jd && a.hd && hf > a.hd && hd < a.hf)
          .map((a) => t.nom + ' ' + t.prenom + ' (' + a.hd + '–' + a.hf + ')'),
      );
    if (ov.length)
      return (
        'Créneau déjà occupé : ' +
        cl +
        ' · ' +
        mt +
        ' le ' +
        jd.toLowerCase() +
        ' ' +
        hd +
        '–' +
        hf +
        ' est déjà pris par ' +
        ov[0] +
        '.'
      );
    return '';
  };
function blank(a) {
  S = {
    school: a.school,
    year: '2026-2027',
    per: 'T1',
    devise: 'FCFA',
    fees: {
      Maternelle: { insc: 10000, scol: 45000, ape: 5000 },
      Primaire: { insc: 10000, scol: 60000, ape: 5000 },
      Collège: { insc: 15000, scol: 90000, ape: 7500 },
      Lycée: { insc: 20000, scol: 120000, ape: 10000 },
    },
    ech: ['2026-10-31', '2027-01-31', '2027-03-31'],
    students: [],
    pay: [],
    notes: {},
    abs: [],
    suivi: {},
    ann: [],
    dem: [],
    staff: [],
    paie: {},
    ret: { cnss: 0, its: 0 },
    parents: [],
    parCodes: [],
    edtHist: [],
    edtReq: [],
    notifCfg: {},
    n: 0,
    r: 0,
  };
  natMigrate();
  sync();
  return S;
}
function loadData() {
  const a = curAcc();
  if (!a) return;
  let j = null;
  try {
    j = JSON.parse(localStorage.getItem(dkey(a.id)));
  } catch (e) {}
  S = Object.assign(blank(a), j && j.students ? j : {});
  natMigrate();
  sync();
  applyTheme(S.theme);
}
const save = () => {
    const a = curAcc() || accs.find((x) => x.id === SEC);
    if (!a) return;
    if (!SEC && planOk() === 'expired') {
      lockDlg();
      return;
    }
    try {
      localStorage.setItem(dkey(a.id), JSON.stringify(S));
    } catch (e) {
      alertDlg(
        'Stockage du navigateur plein',
        'L’espace disponible dans ce navigateur est saturé (les images et vidéos publiées occupent beaucoup de place). Supprimez d’anciennes publications avec média, puis réessayez.',
      );
    }
  },
  X = () => {
    const d = $('#dlg');
    if (d.open && d.dataset.lock) return;
    d.close();
  };
function applyTheme(t) {
  if (t && +t > 1 && +t < 6) document.documentElement.dataset.th = String(+t);
  else document.documentElement.removeAttribute('data-th');
}
/* ================= Sélecteur de couleur visiteur (10 palettes) ================= */
const VC = [
  ['Émeraude', '#1d4ed8'],
  ['Indigo', '#4f46e5'],
  ['Océan', '#0369a1'],
  ['Bordeaux', '#9f1239'],
  ['Ambre', '#b45309'],
  ['Turquoise', '#1e40af'],
  ['Rose', '#db2777'],
  ['Violet', '#7c3aed'],
  ['Azur', '#0284c7'],
  ['Olive', '#65a30d'],
];
let VCC = parseInt(localStorage.getItem('scolapro-vc') || '0', 10) || 0;
if (!(VCC >= 0 && VCC <= 10)) VCC = 0;
const VCT = {
  fr: 'Couleur d’affichage de la plateforme',
  en: 'Platform display colour',
  es: 'Color de la plataforma',
  pt: 'Cor da plataforma',
};
function vcApply() {
  const r = document.documentElement;
  if (VCC >= 2 && VCC <= 10) r.dataset.vc = String(VCC);
  else if ('vc' in r.dataset) delete r.dataset.vc;
}
function vcPaint() {
  const p = $('#vcpop');
  if (!p) return;
  p.querySelectorAll('.vcsw').forEach((b) => b.classList.toggle('on', +b.dataset.vc === VCC));
}
function vcSet(i) {
  VCC = i === VCC ? 0 : i;
  try {
    localStorage.setItem('scolapro-vc', String(VCC));
  } catch (e) {}
  vcApply();
  vcPaint();
}
function vcToggle(ev) {
  if (ev) ev.stopPropagation();
  const p = $('#vcpop');
  if (!p) return;
  p.classList.toggle('open');
  if (p.classList.contains('open')) vcPaint();
}
function vcBtn() {
  const lbl = VCT[LANG] || VCT.fr;
  return `<div class="vcw"><button type="button" class="vcbtn" onclick="vcToggle(event)" aria-label="${lbl}" title="${lbl}">${ic('palette')}</button><div class="vcpop" id="vcpop" role="menu" aria-label="${lbl}">${VC.map((c, i) => `<button type="button" class="vcsw" role="menuitem" data-vc="${i + 1}" title="${c[0]}" onclick="vcSet(${i + 1})"><i style="background:${c[1]}"></i></button>`).join('')}</div></div>`;
}
document.addEventListener(
  'click',
  (e) => {
    const w = e.target && e.target.closest ? e.target.closest('.vcw') : null;
    const p = $('#vcpop');
    if (p && p.classList.contains('open') && !w) p.classList.remove('open');
  },
  true,
);
vcApply();
const PTH = () => localStorage.getItem('scolyra-theme') || '1';
/* Médias de publication : image (entière ou recadrée, choisi avant publication) ou vidéo (toujours entière) */
const MED = (x) => {
  const src = x.media || x.img;
  if (!src) return '';
  if (x.mtype === 'vid' || /\.(mp4|webm|ogg)(\?|$)/i.test(src))
    return `<div class="med fit-contain"><video controls preload="metadata" src="${esc(src)}"></video></div>`;
  return `<div class="med fit-${x.fit === 'cover' ? 'cover' : 'contain'}"><img src="${esc(src)}" alt="${esc(x.titre || '')}"></div>`;
};
function sync() {
  S.profile = S.profile || { ph: '', hist: [], resp: '', tel: '', bio: '' };
  if (!Array.isArray(S.profile.hist)) S.profile.hist = [];
  S.abs.forEach((a, i) => {
    a.id = a.id || 'a' + i + 'x';
    if (a.puni === undefined) a.puni = false;
  });
  /* Migration des anciennes classes de lycée vers les nouvelles séries du 2nd cycle */
  const MIG = {
    '2nde A': 'A1',
    '2nde C': 'C',
    '2nde D': 'D',
    '1ère A': 'A1',
    '1ère C': 'C',
    '1ère D': 'D',
    'Tle A': 'A1',
    'Tle C': 'C',
    'Tle D': 'D',
  };
  (S.students || []).forEach((s) => {
    if (MIG[s.classe]) s.classe = MIG[s.classe];
  });
  (S.dem || []).forEach((d) => {
    if (MIG[d.cl]) d.cl = MIG[d.cl];
  });
  if (S.sub && S.sub !== SUB) Object.keys(SUB).forEach((k) => (SUB[k] = S.sub[k] || SUB[k]));
  S.sub = SUB;
  CUR = S.devise = S.devise || 'FCFA';
  /* Migration module classes : reconstruction des classes existantes en objets (aucune perte, les élèves gardent leur classe par nom) */
  if (!Array.isArray(S.classes)) S.classes = [];
  S.matCls = S.matCls || {};
  const __y0 = S.year || '2026-2027';
  const __enC = (n) => {
    if (!n || S.classes.some((x) => x.name === n && x.yr === __y0)) return;
    const c = lvl(n);
    S.classes.push({
      id: 'c' + Date.now() + '-' + S.classes.length,
      name: n,
      ens: 'gen',
      cyc: c || 'Lycée',
      lvl:
        n.indexOf('nde') >= 0
          ? '2nde'
          : n.indexOf('ère') >= 0
            ? '1ère'
            : n.indexOf('Tle') >= 0
              ? 'Tle'
              : n,
      sr: '',
      fil: '',
      spec: '',
      yr: __y0,
      cap: 0,
      off: false,
    });
  };
  (S.students || []).forEach((s) => __enC(s.classe));
  (S.dem || []).forEach((d) => __enC(d.cl));
  /* Normalisation hiérarchique des classes existantes : ordre d'enseignement, groupe ; classe d'examen cochée par l'administration */
  S.classes.forEach((x) => {
    if (!x.ord)
      x.ord =
        x.ens === 'tec' || x.ens === 'pro'
          ? 'tec'
          : x.cyc === 'Maternelle'
            ? 'mat'
            : x.cyc === 'Primaire'
              ? 'pri'
              : 'sec';
    if (x.grp == null) x.grp = '';
    if (x.ex == null) x.ex = '';
    if (x.exObj == null) x.exObj = 0;
  });
  if (S.edt && Object.keys(S.edt).length && !Array.isArray(Object.values(S.edt)[0])) {
    S.edtTxt = S.edt;
    S.edt = {};
  }
  S.edt = S.edt || {};
  /* Cahier de texte numérique : S.ct (leçons) + S.prog (programmes officiels par classe/matière) */
  S.ct = Array.isArray(S.ct) ? S.ct : [];
  S.prog = S.prog || {};
  S.arch = S.arch || {};
  S.n = S.n || S.students.length;
  S.r = S.r || S.pay.length;
  S.anx = S.anx || [];
  S.pasts = S.pasts || [];
  S.nmeta = S.nmeta || {};
  S.site = S.site || {
    slogan: 'Éduquer, instruire, accompagner chaque enfant',
    about:
      'Notre complexe scolaire accueille les enfants de la maternelle à la terminale dans un cadre sûr et structuré. Nous associons exigence académique, discipline et suivi personnalisé pour accompagner chaque élève vers la réussite aux examens (CEP, BEPC, BAC) et dans sa vie future.',
    mission:
      'Offrir un enseignement de qualité, adapté au contexte local, en travaillant main dans la main avec les parents.',
    adr: '',
    tel: '',
    mail: '',
    hor: 'Du lundi au vendredi, de 7 h 30 à 17 h 30',
    chiffres: [
      '4 | cycles, de la maternelle à la terminale',
      '3 | trimestres par année scolaire',
      '3 | examens préparés : CEP, BEPC et BAC',
    ].join('\n'),
    atouts: [
      'Suivi de chaque élève | Notes, moyennes, assiduité et discipline contrôlées en continu.',
      'Parents informés | En cas de retard de paiement, de baisse de résultats ou d’absence, la famille est prévenue rapidement.',
      'Discipline et assiduité | Les absences en cours sont déclarées chaque jour et sanctionnées.',
      'Préparation aux examens | Accompagnement vers le CEP, le BEPC et le BAC.',
      'Paiement simple | Inscription et scolarité réglées par Mobile Money.',
      'Cadre adapté | Programmes et calendrier conformes au calendrier officiel de votre pays.',
    ].join('\n'),
    pieces: [
      'Extrait d’acte de naissance de l’enfant',
      'Bulletins ou attestation de l’école précédente',
      'Deux photos d’identité',
      'Carnet de vaccination',
      'Pièce d’identité du parent ou tuteur',
    ].join('\n'),
  };
  S.suivi = S.suivi || {};
  S.ann = S.ann || [];
  S.subx = S.subx || SUBX;
  S.dem = S.dem || [];
  S.pub = S.pub || { wa: '', nom: '', momo: '', moov: '', celt: '', orange: '', pay: '' };
  S.paie = S.paie || {};
  S.ret = S.ret || { cnss: 0, its: 0 };
  S.staff = S.staff || [];
  S.theme = S.theme || '1';
}
