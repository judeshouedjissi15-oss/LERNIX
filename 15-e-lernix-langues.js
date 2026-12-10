/* ÉTAPE 13 — E-LERNIX : traductions spécifiques (FR/EN). */

/* ===================== E-LERNIX — dictionnaire EN / ES (mécanisme de traduction LERNIX) ===================== */
/* Dans le build intégré : fusionne ces clés dans TRD/TRP de la plateforme (p4) puis relance initTR()+applyLang().
   Dans le build autonome : installe le même mécanisme en miniature (mêmes noms, même clé « scolyra-lang »). */
var ELXTRD = {
  en: {
    /* navigation apprenant */
    Accueil: 'Home',
    'Mon profil': 'My profile',
    'Ma classe et mon programme': 'My class & programme',
    'Catalogue des cours': 'Course catalogue',
    'Mes cours': 'My courses',
    Devoirs: 'Homework',
    Évaluations: 'Assessments',
    Planning: 'Timetable',
    'Séances de validation': 'Validation sessions',
    'Dossier scolaire': 'School file',
    'Notes et résultats': 'Grades & results',
    Paiements: 'Payments',
    Notifications: 'Notifications',
    'Documents et attestations': 'Documents & certificates',
    /* navigation formateur */
    'Mes classes': 'My classes',
    'Mes apprenants': 'My learners',
    'Créer un cours': 'Create a course',
    'Programmes pédagogiques': 'Programmes & syllabi',
    'Corrections et notes': 'Corrections & grading',
    Messagerie: 'Messaging',
    'Revenus et paiements': 'Earnings & payments',
    Statistiques: 'Statistics',
    /* navigation administration */
    'Tableau de bord': 'Dashboard',
    Apprenants: 'Learners',
    Enseignants: 'Teachers',
    'Classes et filières': 'Classes & streams',
    'Cours E-LERNIX': 'E-LERNIX courses',
    'Planning général': 'General timetable',
    'Dossiers scolaires': 'Student files',
    'Notes et bulletins': 'Grades & report cards',
    'Paiements et commissions': 'Payments & commissions',
    'Journal des activités': 'Activity log',
    Paramètres: 'Settings',
    'Rubriques — accédez à chaque module': 'Sections — open each module',
    'Aucun cours en cours — explorez le catalogue.':
      'No course in progress — explore the catalogue.',
    'Aucun cours pour le moment.': 'No course yet.',
    'Aucun cours visible actuellement.': 'No course visible at the moment.',
    'Aucun devoir pour le moment.': 'No homework yet.',
    'Notifications non lues': 'Unread notifications',
    'Progression moyenne': 'Average progress',
    'Échéances et séances': 'Deadlines & sessions',
    'Voir le catalogue': 'View the catalogue',
    "Rien d'imminent. Bonne continuation !": 'Nothing imminent. Keep it up!',
    'Aucun cours créé.': 'No course created.',
    'Aucun cours.': 'No courses.',
    'Aucun devoir publié.': 'No homework posted.',
    "— supervision complète de l'activité E-LERNIX de votre établissement (données strictement isolées).":
      "— full oversight of your school's E-LERNIX activity (strictly isolated data).",
    /* connexion */
    "E-LERNIX — plateforme d'apprentissage à distance": 'E-LERNIX — distance-learning platform',
    'Leçons progressives contrôlées, devoirs, évaluations, séances de validation':
      'Progressive, check-pointed lessons, homework, assessments and validation sessions',
    'Élève scolarisé': 'Enrolled student',
    'Apprenant à distance': 'Distance learner',
    Formateur: 'Instructor',
    Administration: 'Administration',
    'Suivi parents': 'Parents’ tracking',
    Établissement: 'School',
    'Mot de passe': 'Password',
    'Mot de passe : 6 caractères minimum.': 'Password: 6 characters minimum.',
    'E-mail': 'Email',
    'Se connecter': 'Sign in',
    'Créer mon compte apprenant': 'Create my learner account',
    'Nom complet': 'Full name',
    'Classe (optionnel)': 'Class (optional)',
    "Administration de l'établissement": 'School administration',
    'Suivi et résultats — espace parents': 'Tracking & results — parents’ area',
    'Code parents': 'Parent code',
    'Suivre mon enfant': 'Track my child',
    'Étape 2 — votre identifiant E-LERNIX': 'Step 2 — your E-LERNIX ID',
    'Identifiant élève': 'Student ID',
    'Accéder à mon espace': 'Enter my space',
    'Établissement indisponible.': 'School unavailable.',
    'Saisissez votre identifiant élève.': 'Enter your student ID.',
    'Saisissez votre numéro de professeur.': 'Enter your instructor number.',
    "Identifiant incorrect — il vous a été remis à l'inscription (format ELX-XXXX).":
      'Wrong ID — it was given to you at enrolment (format ELX-XXXX).',
    "Numéro de professeur incorrect — vérifiez le numéro remis à l'enrôlement.":
      'Wrong instructor number — check the number given at onboarding.',
    'Cet e-mail est déjà utilisé.': 'This email is already in use.',
    'Cet identifiant est déjà utilisé.': 'This ID is already in use.',
    'Identifiant invalide (3 à 20 caractères : lettres, chiffres, . _ -).':
      'Invalid ID (3 to 20 characters: letters, digits, . _ -).',
    'Mot de passe : 6 caractères minimum': 'Password: 6 characters minimum',
    'Compte créé — bienvenue !': 'Account created — welcome!',
    'Cet email a déjà un compte ici.': 'This email already has an account here.',
    'Nom, email et mot de passe (4+ caractères) requis.':
      'Name, email and password (4+ characters) required.',
    'Choisissez un élève.': 'Choose a student.',
    /* accueil apprenant */
    Bonjour: 'Hello',
    "Élève de l'établissement «": 'Student at “',
    "Apprenant à distance de l'établissement «": 'Distance learner at “',
    '» — classe': '” — class',
    "Continuer l'apprentissage": 'Continue learning',
    'Prochaine leçon :': 'Next lesson:',
    'Contribution à régler — moitié du cours atteinte': 'Payment due — half of the course reached',
    "Conformément à la règle de l'établissement, votre contribution est exigée à partir de la moitié des cours. Vos résultats restent conservés.":
      'Per the school’s rule, your contribution is due once half of the course is reached. Your results remain safe.',
    'Payer maintenant': 'Pay now',
    'Cours suivis': 'Courses taken',
    'Cours finalisés': 'Completed courses',
    'Devoirs à rendre': 'Homework to submit',
    'Séances ratées': 'Missed sessions',
    'Devoirs manqués': 'Missed homework',
    'Mes résultats': 'My results',
    'À faire cette semaine': 'Due this week',
    'Dernières notifications': 'Latest notifications',
    /* catalogue & lecteur de cours */
    "S'inscrire": 'Enrol',
    'Inscription confirmée ✓': 'Enrolment confirmed ✓',
    'Accès ouvert': 'Open access',
    'Accès à partir du': 'Access from',
    'Commencer le cours': 'Start the course',
    Continuer: 'Continue',
    Reprendre: 'Resume',
    'Programme du cours': 'Course programme',
    Module: 'Module',
    Leçon: 'Lesson',
    'Leçon ': 'Lesson ',
    'Quiz obligatoire — score requis': 'Required quiz — required score',
    'tentative(s)': 'attempt(s)',
    'Soumettre mes réponses': 'Submit my answers',
    'Marquer la leçon comme terminée': 'Mark lesson as completed',
    '✓ Leçon terminée': '✓ Lesson completed',
    'leçon terminée': 'lesson completed',
    'Quiz réussi ✓ — leçon terminée': 'Quiz passed ✓ — lesson completed',
    'Meilleur score': 'Best score',
    'Dernier score :': 'Latest score:',
    'réussi ✓': 'passed ✓',
    '— réussi ✓': '— passed ✓',
    'à retenter': 'retry',
    '— à retenter': '— retry',
    'tentative(s) restante(s)': 'attempt(s) left',
    'Rédaction envoyée ✓ (partie automatique :': 'Essay submitted ✓ (auto part:',
    'en attente de correction par le formateur': 'awaiting instructor grading',
    'Commentaire du formateur :': 'Instructor’s comment:',
    'Corrigé :': 'Graded:',
    '— leçon validée ✓': '— lesson validated ✓',
    '— sous le seuil requis': '— below the required threshold',
    'à sélectionner': 'single choice',
    'à cocher': 'checkboxes',
    'à écrire': 'short answer',
    'à rédiger': 'essay',
    'Votre réponse…': 'Your answer…',
    'Rédigez votre réponse (2 à 10 lignes)…': 'Write your answer (2 to 10 lines)…',
    'Le quiz obligatoire doit être réussi (score requis':
      'The required quiz must be passed (required score',
    '%) avant de terminer la leçon.': '%) before completing the lesson.',
    '— consultez la leçon précédente ou recommencez.': '— review the previous lesson or try again.',
    'Demandez une dérogation à votre enseignant.': 'Ask your instructor for an override.',
    /* devoirs */
    'Devoir déposé ✓': 'Homework submitted ✓',
    'Déposer mon devoir': 'Submit my homework',
    Déposer: 'Submit',
    'Échéance :': 'Deadline:',
    Échéance: 'Deadline',
    'à rendre avant le': 'to submit before',
    'Copie déposée le': 'Submitted on',
    'En retard': 'Late',
    'À faire': 'To do',
    Corrigée: 'Graded',
    Corrigées: 'Graded',
    'Copies à corriger': 'Scripts to grade',
    Rendu: 'Submitted',
    'Non rendu': 'Not submitted',
    'Dépôt refusé': 'Submission rejected',
    Dépôts: 'Submissions',
    'Titre et échéance obligatoires.': 'Title and deadline required.',
    'Écrivez le message.': 'Write the message.',
    'Message envoyé': 'Message sent',
    'apprenant(s) ciblé(s).': 'targeted learner(s).',
    /* dossier scolaire & bulletins */
    'Bulletins de fin de trimestre': 'End-of-term report cards',
    'Voir / imprimer mon bulletin': 'View / print my report card',
    clôturé: 'closed',
    'en cours': 'in progress',
    "aucune note pour l'instant": 'no grades yet',
    'aucune note': 'no grades',
    'Synchronisation vers le bulletin officiel': 'Sync to the official report card',
    Attestations: 'Certificates',
    'Attestation délivrée ✓': 'Certificate issued ✓',
    'Moyennes par matière': 'Averages by subject',
    'Moyenne classe': 'Class average',
    'Moyenne générale': 'Overall average',
    Rang: 'Rank',
    Matière: 'Subject',
    Matières: 'Subjects',
    Coefficient: 'Coefficient',
    Coef: 'Coef',
    'Évaluations (I · D · C)': 'Assessments (Q · H · E)',
    'Résultat individuel enregistré': 'Individual result saved',
    'Résultats individuels': 'Individual results',
    'Résultats intégrés au bulletin officiel (version historisée)':
      'Results merged into the official report card (versioned)',
    'Version du bulletin archivée (traçable)': 'Report card version archived (traceable)',
    'bulletin publié': 'report card published',
    'bulletin archivé': 'report card archived',
    'Bulletin de': 'Report card for',
    'disponible — rubrique « Dossier scolaire ».': 'available — see “School file”.',
    'moyenne pondérée par coefficient': 'weighted average by coefficient',
    'moyenne pondérée': 'weighted average',
    'aucune note saisie pour cette période': 'no grades entered for this term',
    'Aucune note de classe disponible.': 'No class grades available.',
    /* paiements */
    'Historique des paiements': 'Payment history',
    Référence: 'Reference',
    Libellé: 'Label',
    Montant: 'Amount',
    Statut: 'Status',
    'en attente': 'pending',
    confirmé: 'confirmed',
    remboursé: 'refunded',
    'Payer un cours': 'Pay for a course',
    'Preuve de paiement (référence Mobile Money ou virement)':
      'Payment proof (Mobile Money reference or transfer)',
    'Envoyer la preuve': 'Send proof',
    'Paiement enregistré — en attente de confirmation': 'Payment saved — awaiting confirmation',
    'Paiement confirmé — inscription activée, reçu disponible':
      'Payment confirmed — enrolment active, receipt available',
    Reçu: 'Receipt',
    'Reçu imprimable': 'Printable receipt',
    'Ma part confirmée': 'My share confirmed',
    'Commission LERNIX': 'LERNIX commission',
    'Part bénéficaire': 'Beneficiary share',
    'Part bénéficiaire': 'Beneficiary share',
    'Versements réalisés': 'Payouts made',
    'Versements traçables': 'Traceable payouts',
    'Versement enregistré': 'Payout saved',
    'versé ✓': 'paid out ✓',
    Espèces: 'Cash',
    'La référence de transaction est obligatoire (preuve de paiement).':
      'The transaction reference is required (proof of payment).',
    'Contribution mi-parcours': 'Mid-course contribution',
    'contribution due': 'payment due',
    'Contribution à régler': 'Payment due',
    'Moitié du cours atteinte': 'Half of the course reached',
    'Moitié de «': 'Half of “',
    '» atteinte : votre contribution de': '” reached: your contribution of',
    'est à régler (rubrique Paiements).': 'must be paid (Payments section).',
    'Dérogation accordée': 'Override granted',
    "Dérogation accordée : votre accès continue sans paiement immédiat (décision de l'encadrement).":
      'Override granted: your access continues without immediate payment (management decision).',
    'Accordez une dérogation': 'Grant an override',
    dérogation: 'override',
    'Accordez une dérogation': 'Grant override',
    /* parents */
    'Suivi et résultats —': 'Tracking & results —',
    'Cours et progression': 'Courses & progress',
    'Résultats par matière': 'Results by subject',
    'Activité récente en ligne': 'Recent online activity',
    '← Changer de code': '← Change code',
    'Code parents inconnu dans cet établissement': 'Unknown parent code at this school',
    'finalisé ✓': 'completed ✓',
    'Séances ratées': 'Missed sessions',
    /* formateur */
    'Créer le cours': 'Create the course',
    'Modifier le cours': 'Edit the course',
    'Cours créé — il est en brouillon, publiez-le quand vous voulez':
      'Course created — it is a draft, publish it whenever you like',
    'Cours mis à jour': 'Course updated',
    'Cours supprimé': 'Course deleted',
    Publier: 'Publish',
    Dépublier: 'Unpublish',
    Suspendre: 'Suspend',
    Réactiver: 'Reactivate',
    Archiver: 'Archive',
    Désarchiver: 'Unarchive',
    'Ajoutez au moins un module avec une leçon.': 'Add at least one module with one lesson.',
    'Programme mis à jour —': 'Programme updated —',
    'programme pédagogique': 'syllabus',
    'Programme enregistré': 'Programme saved',
    'Type de question': 'Question type',
    'à sélectionner (choix unique)': 'single choice',
    'à cocher (plusieurs réponses)': 'multiple answers (checkboxes)',
    'à écrire (réponse courte)': 'short answer',
    'à rédiger (correction manuelle)': 'essay (manual grading)',
    "Choix (un par ligne ; préfixer la bonne réponse d'un astérisque *)":
      'Choices (one per line; prefix the correct answer with an asterisk *)',
    'toutes les bonnes réponses': 'all correct answers',
    'la bonne réponse': 'the correct answer',
    'Réponses acceptées (une par ligne — majuscules/minuscules ignorées)':
      'Accepted answers (one per line — case ignored)',
    'Score minimum (%)': 'Minimum score (%)',
    'Tentatives autorisées': 'Allowed attempts',
    '+ Question': '+ Question',
    'rédaction à corriger': 'essay to grade',
    'partie auto :': 'auto part:',
    'Note finale du quiz (%)': 'Final quiz score (%)',
    'Commentaire (ce qui a manqué, pourquoi cette note)':
      'Comment (what was missing, why this grade)',
    'Enregistrer la correction et notifier': 'Save the correction & notify',
    'Correction enregistrée — apprenant notifié': 'Correction saved — learner notified',
    "Correction enregistrée — l'élève reçoit sa note et votre commentaire":
      'Correction saved — the student receives the grade and your comment',
    'Rédaction soumise — le formateur va corriger et vous laissera un commentaire':
      'Essay submitted — the instructor will grade it and leave you a comment',
    'Rédaction à corriger :': 'Essay to grade:',
    'quiz rédigé': 'essay submitted',
    'correction quiz': 'quiz grading',
    'Copies à corriger': 'Scripts to grade',
    'Rendez le devoir': 'Grade the homework',
    'Note sur 20': 'Grade out of 20',
    Appréciation: 'Remark',
    Corriger: 'Grade',
    'Corriger la copie de': 'Grade the script of',
    'Obs.': 'Remark',
    /* séances & planning */
    'Séance :': 'Session:',
    Séance: 'Session',
    séance: 'session',
    'nouvelle séance': 'new session',
    'Séance annulée : «': 'Session cancelled: “',
    'Séance reportée — participants notifiés': 'Session rescheduled — participants notified',
    'Séance programmée — participants convoqués': 'Session scheduled — participants invited',
    'Séance de validation programmée : «': 'Validation session scheduled: “',
    'séance créée': 'session created',
    'séance annulée': 'session cancelled',
    'séance reportée': 'session rescheduled',
    'Inscription séance': 'Session sign-up',
    'Report demandé': 'Reschedule requested',
    'reprise demandée': 'reschedule requested',
    '» → nouvelle date le': '” → new date on',
    '(planification du cours)': '(course scheduling)',
    "Demandez une reprise à l'enseignant": 'Ask the instructor for a reschedule',
    'Aucune séance programmée': 'No session scheduled',
    /* administration */
    'Inscription enregistrée': 'Enrolment saved',
    'Inscription refusée': 'Enrolment rejected',
    'Inscription confirmée': 'Enrolment confirmed',
    "Dossier soumis à l'administration": 'File submitted to the administration',
    'Dossier refusé — décision journalisée': 'File rejected — logged decision',
    'Dossiers à valider': 'Files to approve',
    'Motif du refus (journalisé) :': 'Rejection reason (logged):',
    'Motif du remboursement (journalisé) :': 'Refund reason (logged):',
    'Remboursement enregistré': 'Refund saved',
    'Apprenant bloqué': 'Learner blocked',
    'Apprenant débloqué': 'Learner unblocked',
    'Compte bloqué :': 'Account blocked:',
    Débloquer: 'Unblock',
    Bloquer: 'Block',
    'Accès réinitialisé': 'Access reset',
    'Accès prolongé — apprenants notifiés': 'Access extended — learners notified',
    Réinitialisation: 'Reset',
    'mot de passe changé': 'password changed',
    'Apprenant distant — mot de passe mis à jour': 'Distance learner — password updated',
    'Nouveau mot de passe (6 caractères min.) :': 'New password (6 characters min.):',
    'Coordonnées mises à jour depuis E-LERNIX': 'Contact details updated from E-LERNIX',
    'Profil mis à jour': 'Profile updated',
    'profil modifié': 'profile updated',
    'Données restaurées': 'Data restored',
    paramètres: 'settings',
    'Paramètres enregistrés': 'Settings saved',
    'Modalité enregistrée': 'Setting saved',
    'Modalité de paiement :': 'Payment mode:',
    'Nouvelle période': 'New term',
    Période: 'Term',
    'Période ': 'Term ',
    'Étab.': 'School',
    '— bénéficiaire': '— beneficiary',
    'Écrivez le message.': 'Write the message.',
    /* moteur & notifications */
    'Quiz réussi :': 'Quiz passed:',
    'Quiz échoué :': 'Quiz failed:',
    'Leçon suivante déverrouillée.': 'Next lesson unlocked.',
    'Reprise possible selon les tentatives restantes.': 'You can retry with the attempts left.',
    'Tentatives épuisées': 'Attempts exhausted',
    'demandez une dérogation à l’enseignant': 'ask your instructor for an override',
    '» en attente de correction par le formateur': '” awaiting instructor grading',
    'non réussi (score requis': 'failed (required score',
    'Bienvenue sur E-LERNIX ! Votre identifiant élève :': 'Welcome to E-LERNIX! Your student ID:',
    'code parents (suivi et résultats) :': 'parent code (tracking & results):',
    'Conservez-les.': 'Keep them safe.',
    'Votre compte E-LERNIX est créé ✓': 'Your E-LERNIX account is created ✓',
    'Entrer dans mon espace': 'Enter my space',
    inscription: 'enrolment',
    paiement: 'payment',
    'devoir publié': 'homework posted',
    quiz: 'quiz',
    'formation à distance': 'distance learning',
    'leçon(s)': 'lesson(s)',
    'leçon(s) avec quiz non réussie(s)': 'lesson(s) with a failed quiz',
    'séance(s) de validation obligatoire restante(s)': 'mandatory validation session(s) left',
    /* divers */
    'Ma classe': 'My class',
    'Ma classe ': 'My class ',
    Classe: 'Class',
    classe: 'class',
    'Classe ': 'Class ',
    'Eff.:': 'Size:',
    capacité: 'capacity',
    '· classe': '· class',
    Moyenne: 'Average',
    'Revenus confirmés (80 %)': 'Confirmed earnings (80 %)',
    'État mis à jour': 'Status updated',
    'Action refusée': 'Action refused',
    Élève: 'Student',
    élève: 'student',
    Élèves: 'Students',
    Validée: 'Validated',
    validé: 'validated',
    validés: 'validated',
    'non validé': 'not validated',
    'Leçon non validée': 'Lesson not validated',
    'Corriger le devoir': 'Grade the homework',
    Détail: 'Details',
    Décision: 'Decision',
    Téléphone: 'Phone',
    Réinitialiser: 'Reset',
    Enregistrer: 'Save',
    Annuler: 'Cancel',
    Fermer: 'Close',
    Envoyer: 'Send',
    Recherche: 'Search',
    Rechercher: 'Search',
    'Aucun résultat': 'No result',
    'Voir tout': 'View all',
    'Tout marquer comme lu': 'Mark all as read',
    'Marquer comme lu': 'Mark as read',
    Deconnexion: 'Sign out',
    Déconnexion: 'Sign out',
    "Portail d'apprentissage en ligne": 'Online learning portal',
    '— la classe à distance de votre établissement': '— your school’s distance classroom',
    "Suivez vos leçons dans l'ordre, réussissez les quiz, rendez vos devoirs, validez en séance — vos résultats rejoignent votre dossier scolaire officiel.":
      'Follow your lessons in order, pass the quizzes, submit your homework, validate in a session — your results feed your official school file.',
    'Comment ça marche': 'How it works',
    'Comment ça marche — 4 étapes': 'How it works — 4 steps',
    'classe(s)': 'class(es)',
    'cours en ligne': 'online courses',
    'enseignant(s)': 'teacher(s)',
    'Cours du catalogue': 'Course from the catalogue',
    'Choisissez un cours ouvert par votre établissement et inscrivez-vous.':
      'Choose a course opened by your school and enrol.',
    'Leçons contrôlées par quiz': 'Quiz-checkpointed lessons',
    "Suivez les leçons dans l'ordre : chaque quiz obligatoire valide votre progression.":
      'Follow lessons in order: each required quiz validates your progress.',
    'Devoirs corrigés': 'Graded homework',
    'Rendez vos devoirs à temps et recevez la correction avec un commentaire.':
      'Submit on time and get the correction with a comment.',
    'Bulletin mis à jour': 'Updated report card',
    'Les séances de validation et vos résultats alimentent votre bulletin officiel.':
      'Validation sessions and results feed your official report card.',
    'Déjà inscrit ? Connectez-vous.': 'Already enrolled? Sign in.',
    'Les parents suivent les résultats et les paiements avec leur code parents. Votre identifiant E-LERNIX est créé automatiquement à votre première connexion.':
      'Parents follow results and payments with their parent code. Your E-LERNIX ID is created automatically at your first sign-in.',
    'intégré à LERNIX · Tchos Academy': 'integrated into LERNIX · Tchos Academy',
    "Inscrivez-vous aux cours ouverts par l'établissement.":
      'Enrol in the courses opened by your school.',
    'Chaque quiz obligatoire débloque la leçon suivante.':
      'Each required quiz unlocks the next lesson.',
    'Rendez à temps, recevez note et commentaire.': 'Submit on time, get a grade and a comment.',
    'Séances de validation et résultats alimentent votre bulletin.':
      'Validation sessions and results feed your report card.',
    'Accéder aux cours': 'Open the courses',
    ' — toutes vos rubriques et votre dossier, au même endroit.':
      ' — all your sections and your file, in one place.',
    "Étape 1 sur 2 — vos informations de connexion : le matricule remis par l'établissement. À la première connexion, votre identifiant E-LERNIX est créé automatiquement.":
      'Step 1 of 2 — your sign-in details: the ID number given by your school. At your first sign-in, your E-LERNIX ID is created automatically.',
    '← Présentation': '← Presentation',
    'Identifiant créé automatiquement : ': 'ID created automatically: ',
    ' — notez-le : il vous sera demandé à chaque connexion. Il se trouve aussi dans vos notifications.':
      ' — keep it safe: it will be asked at every sign-in. It is also in your notifications.',
    "Saisissez l'identifiant remis à votre première connexion (affiché aussi dans vos notifications).":
      'Enter the ID given at your first sign-in (also shown in your notifications).',
    Identifiant: 'ID',
    'Identifiant incorrect — vérifiez le format ELX-XXXX (il est dans vos notifications).':
      'Wrong ID — check the ELX-XXXX format (it is in your notifications).',
    'Votre identifiant E-LERNIX : ': 'Your E-LERNIX ID: ',
    ' — il vous sera demandé après vos informations de connexion. Conservez-le.':
      ' — it will be asked after your sign-in details. Keep it safe.',
    'Catégories du bulletin (interrogations, devoirs…)':
      'Report card categories (quizzes, homework…)',
    'Personnalisez les colonnes du bulletin : libellés, nombre de catégories et poids. « Moyenne interro » et « Moyenne devoir » sont calculées automatiquement, puis la moyenne de la matière.':
      'Customize the report card columns: labels, number of categories and weights. “Quiz average” and “Homework average” are computed automatically, then the subject average.',
    Interrogation: 'Quiz',
    Retirer: 'Remove',
    'Nouvelle catégorie (ex. 3ème interro)': 'New category (e.g. 3rd quiz)',
    'Poids interrogations (%)': 'Quiz weight (%)',
    'Poids devoirs (%)': 'Homework weight (%)',
    '— autre / hors catégorie': '— other / uncategorized',
    'Catégorie (bulletin)': 'Category (report card)',
    'Catégories & appréciations': 'Categories & remarks',
    Saisie: 'Entry',
    'Saisie par catégories —': 'Entry by categories —',
    '(moyennes recalculées au réaffichage)': '(averages recomputed on next display)',
    Enregistré: 'Saved',
    Appréciation: 'Remark',
    'Contenu — couleurs et liens cliquables': 'Content — colors and clickable links',
    'Sélectionnez du texte puis cliquez une couleur ; « Lien » ajoute une URL cliquable.':
      'Select some text then click a color; “Lien” adds a clickable URL.',
    Lien: 'Link',
    'Aperçu du contenu': 'Preview content',
    "Masquer l'aperçu": 'Hide preview',
    'URL du lien (https://… ou mailto:…):': 'Link URL (https://… or mailto:…):',
    'votre texte': 'your text',
    'texte du lien': 'link text',
    Bleu: 'Blue',
    Rouge: 'Red',
    Vert: 'Green',
    Orange: 'Orange',
    Jaune: 'Yellow',
    Violet: 'Purple',
    'ajustement catégorie': 'category adjustment',
    'Moy. interro': 'Quiz avg',
    'Moy. devoir': 'Homework avg',
    Points: 'Points',
    Coef: 'Coef',
    '← LERNIX': '← LERNIX',
    'Ouvrir E-LERNIX': 'Open E-LERNIX',
    'E-LERNIX': 'E-LERNIX',
  },
  es: {
    /* navigation apprenant */
    Accueil: 'Inicio',
    'Mon profil': 'Mi perfil',
    'Ma classe et mon programme': 'Mi clase y mi programa',
    'Catalogue des cours': 'Catálogo de cursos',
    'Mes cours': 'Mis cursos',
    Devoirs: 'Tareas',
    Évaluations: 'Evaluaciones',
    Planning: 'Horario',
    'Séances de validation': 'Sesiones de validación',
    'Dossier scolaire': 'Expediente escolar',
    'Notes et résultats': 'Notas y resultados',
    Paiements: 'Pagos',
    Notifications: 'Notificaciones',
    'Documents et attestations': 'Documentos y certificados',
    /* navigation formateur */
    'Mes classes': 'Mis clases',
    'Mes apprenants': 'Mis alumnos',
    'Créer un cours': 'Crear un curso',
    'Programmes pédagogiques': 'Programas pedagógicos',
    'Corrections et notes': 'Correcciones y notas',
    Messagerie: 'Mensajería',
    'Revenus et paiements': 'Ingresos y pagos',
    Statistiques: 'Estadísticas',
    /* navigation administration */
    'Tableau de bord': 'Panel de control',
    Apprenants: 'Alumnos',
    Enseignants: 'Profesores',
    'Classes et filières': 'Clases y especialidades',
    'Cours E-LERNIX': 'Cursos E-LERNIX',
    'Planning général': 'Horario general',
    'Dossiers scolaires': 'Expedientes escolares',
    'Notes et bulletins': 'Notas y boletines',
    'Paiements et commissions': 'Pagos y comisiones',
    'Journal des activités': 'Registro de actividades',
    Paramètres: 'Ajustes',
    'Rubriques — accédez à chaque module': 'Secciones — acceda a cada módulo',
    'Aucun cours en cours — explorez le catalogue.': 'Ningún curso en curso — explore el catálogo.',
    'Aucun cours pour le moment.': 'Aún sin cursos.',
    'Aucun cours visible actuellement.': 'Ningún curso visible por ahora.',
    'Aucun devoir pour le moment.': 'Aún sin tareas.',
    'Notifications non lues': 'Notificaciones sin leer',
    'Progression moyenne': 'Progreso promedio',
    'Échéances et séances': 'Vencimientos y sesiones',
    'Voir le catalogue': 'Ver el catálogo',
    "Rien d'imminent. Bonne continuation !": 'Nada inminente. ¡Buen trabajo!',
    'Aucun cours créé.': 'Ningún curso creado.',
    'Aucun cours.': 'Sin cursos.',
    'Aucun devoir publié.': 'Ninguna tarea publicada.',
    "— supervision complète de l'activité E-LERNIX de votre établissement (données strictement isolées).":
      '— supervisión completa de la actividad E-LERNIX de su centro (datos estrictamente aislados).',
    /* connexion */
    "E-LERNIX — plateforme d'apprentissage à distance":
      'E-LERNIX — plataforma de aprendizaje a distancia',
    'Leçons progressives contrôlées, devoirs, évaluations, séances de validation':
      'Lecciones progresivas con control, tareas, evaluaciones y sesiones de validación',
    'Élève scolarisé': 'Alumno inscrito',
    'Apprenant à distance': 'Alumno a distancia',
    Formateur: 'Docente',
    Administration: 'Administración',
    'Suivi parents': 'Seguimiento para padres',
    Établissement: 'Centro educativo',
    'Mot de passe': 'Contraseña',
    'Mot de passe : 6 caractères minimum.': 'Contraseña: 6 caracteres como mínimo.',
    'E-mail': 'Correo electrónico',
    'Se connecter': 'Iniciar sesión',
    'Créer mon compte apprenant': 'Crear mi cuenta de alumno',
    'Nom complet': 'Nombre completo',
    'Classe (optionnel)': 'Clase (opcional)',
    "Administration de l'établissement": 'Administración del centro',
    'Suivi et résultats — espace parents': 'Seguimiento y resultados — espacio para padres',
    'Code parents': 'Código de padres',
    'Suivre mon enfant': 'Seguir a mi hijo/a',
    'Étape 2 — votre identifiant E-LERNIX': 'Paso 2 — su identificador E-LERNIX',
    'Identifiant élève': 'Identificador del alumno',
    'Accéder à mon espace': 'Acceder a mi espacio',
    'Établissement indisponible.': 'Centro no disponible.',
    'Saisissez votre identifiant élève.': 'Introduzca su identificador de alumno.',
    'Saisissez votre numéro de professeur.': 'Introduzca su número de docente.',
    "Identifiant incorrect — il vous a été remis à l'inscription (format ELX-XXXX).":
      'Identificador incorrecto — se le entregó en la inscripción (formato ELX-XXXX).',
    "Numéro de professeur incorrect — vérifiez le numéro remis à l'enrôlement.":
      'Número de docente incorrecto — verifique el número entregado en el alta.',
    'Cet e-mail est déjà utilisé.': 'Este correo ya está en uso.',
    'Cet identifiant est déjà utilisé.': 'Este identificador ya está en uso.',
    'Identifiant invalide (3 à 20 caractères : lettres, chiffres, . _ -).':
      'Identificador no válido (3 a 20 caracteres: letras, dígitos, . _ -).',
    'Mot de passe : 6 caractères minimum': 'Contraseña: 6 caracteres como mínimo',
    'Compte créé — bienvenue !': 'Cuenta creada — ¡bienvenido/a!',
    'Cet email a déjà un compte ici.': 'Este correo ya tiene una cuenta aquí.',
    'Nom, email et mot de passe (4+ caractères) requis.':
      'Nombre, correo y contraseña (4+ caracteres) obligatorios.',
    'Choisissez un élève.': 'Elija un alumno.',
    /* accueil apprenant */
    Bonjour: 'Hola',
    "Élève de l'établissement «": 'Alumno del centro «',
    "Apprenant à distance de l'établissement «": 'Alumno a distancia del centro «',
    '» — classe': '» — clase',
    "Continuer l'apprentissage": 'Continuar el aprendizaje',
    'Prochaine leçon :': 'Próxima lección:',
    'Contribution à régler — moitié du cours atteinte':
      'Cuota pendiente — mitad del curso alcanzada',
    "Conformément à la règle de l'établissement, votre contribution est exigée à partir de la moitié des cours. Vos résultats restent conservés.":
      'Según la norma del centro, su cuota se exige al alcanzar la mitad del curso. Sus resultados quedan conservados.',
    'Payer maintenant': 'Pagar ahora',
    'Cours suivis': 'Cursos seguidos',
    'Cours finalisés': 'Cursos finalizados',
    'Devoirs à rendre': 'Tareas por entregar',
    'Séances ratées': 'Sesiones perdidas',
    'Devoirs manqués': 'Tareas pendientes',
    'Mes résultats': 'Mis resultados',
    'À faire cette semaine': 'Para hacer esta semana',
    'Dernières notifications': 'Últimas notificaciones',
    /* catalogue & lecteur de cours */
    "S'inscrire": 'Inscribirse',
    'Inscription confirmée ✓': 'Inscripción confirmada ✓',
    'Accès ouvert': 'Acceso abierto',
    'Accès à partir du': 'Acceso desde',
    'Commencer le cours': 'Empezar el curso',
    Continuer: 'Continuar',
    Reprendre: 'Reanudar',
    'Programme du cours': 'Programa del curso',
    Module: 'Módulo',
    Leçon: 'Lección',
    'Leçon ': 'Lección ',
    'Quiz obligatoire — score requis': 'Cuestionario obligatorio — puntuación requerida',
    'tentative(s)': 'intento(s)',
    'Soumettre mes réponses': 'Enviar mis respuestas',
    'Marquer la leçon comme terminée': 'Marcar la lección como completada',
    '✓ Leçon terminée': '✓ Lección completada',
    'leçon terminée': 'lección completada',
    'Quiz réussi ✓ — leçon terminée': 'Cuestionario aprobado ✓ — lección completada',
    'Meilleur score': 'Mejor puntuación',
    'Dernier score :': 'Última puntuación:',
    'réussi ✓': 'aprobado ✓',
    '— réussi ✓': '— aprobado ✓',
    'à retenter': 'reintentar',
    '— à retenter': '— reintentar',
    'tentative(s) restante(s)': 'intento(s) restante(s)',
    'Rédaction envoyée ✓ (partie automatique :': 'Redacción enviada ✓ (parte automática:',
    'en attente de correction par le formateur': 'pendiente de corrección del docente',
    'Commentaire du formateur :': 'Comentario del docente:',
    'Corrigé :': 'Corregido:',
    '— leçon validée ✓': '— lección validada ✓',
    '— sous le seuil requis': '— por debajo del umbral',
    'à sélectionner': 'selección única',
    'à cocher': 'casillas',
    'à écrire': 'respuesta corta',
    'à rédiger': 'redacción',
    'Votre réponse…': 'Su respuesta…',
    'Rédigez votre réponse (2 à 10 lignes)…': 'Redacte su respuesta (2 a 10 líneas)…',
    'Le quiz obligatoire doit être réussi (score requis':
      'El cuestionario obligatorio debe aprobarse (puntuación requerida',
    '%) avant de terminer la leçon.': '%) antes de completar la lección.',
    '— consultez la leçon précédente ou recommencez.':
      '— consulte la lección anterior o vuelva a intentarlo.',
    'Demandez une dérogation à votre enseignant.': 'Solicite una excepción a su docente.',
    /* devoirs */
    'Devoir déposé ✓': 'Tarea entregada ✓',
    'Déposer mon devoir': 'Entregar mi tarea',
    Déposer: 'Entregar',
    'Échéance :': 'Fecha límite:',
    Échéance: 'Fecha límite',
    'à rendre avant le': 'por entregar antes del',
    'Copie déposée le': 'Entregado el',
    'En retard': 'Con retraso',
    'À faire': 'Por hacer',
    Corrigée: 'Corregida',
    Corrigées: 'Corregidas',
    'Copies à corriger': 'Copias por corregir',
    Rendu: 'Entregado',
    'Non rendu': 'No entregado',
    'Dépôt refusé': 'Entrega rechazada',
    Dépôts: 'Entregas',
    'Titre et échéance obligatoires.': 'Título y fecha límite obligatorios.',
    'Écrivez le message.': 'Escriba el mensaje.',
    'Message envoyé': 'Mensaje enviado',
    'apprenant(s) ciblé(s).': 'alumno(s) destinatario(s).',
    /* dossier scolaire & bulletins */
    'Bulletins de fin de trimestre': 'Boletines de fin de trimestre',
    'Voir / imprimer mon bulletin': 'Ver / imprimir mi boletín',
    clôturé: 'cerrado',
    'en cours': 'en curso',
    "aucune note pour l'instant": 'aún sin notas',
    'aucune note': 'sin notas',
    'Synchronisation vers le bulletin officiel': 'Sincronización al boletín oficial',
    Attestations: 'Certificados',
    'Attestation délivrée ✓': 'Certificado emitido ✓',
    'Moyennes par matière': 'Promedios por materia',
    'Moyenne classe': 'Promedio de la clase',
    'Moyenne générale': 'Promedio general',
    Rang: 'Puesto',
    Matière: 'Asignatura',
    Matières: 'Asignaturas',
    Coefficient: 'Coeficiente',
    Coef: 'Coef',
    'Évaluations (I · D · C)': 'Evaluaciones (P · T · E)',
    'Résultat individuel enregistré': 'Resultado individual guardado',
    'Résultats individuels': 'Resultados individuales',
    'Résultats intégrés au bulletin officiel (version historisée)':
      'Resultados integrados al boletín oficial (versión histórica)',
    'Version du bulletin archivée (traçable)': 'Versión del boletín archivada (trazable)',
    'bulletin publié': 'boletín publicado',
    'bulletin archivé': 'boletín archivado',
    'Bulletin de': 'Boletín de',
    'disponible — rubrique « Dossier scolaire ».': 'disponible — sección «Expediente escolar».',
    'moyenne pondérée par coefficient': 'promedio ponderado por coeficiente',
    'moyenne pondérée': 'promedio ponderado',
    'aucune note saisie pour cette période': 'sin notas registradas para este periodo',
    'Aucune note de classe disponible.': 'Sin notas de clase disponibles.',
    /* paiements */
    'Historique des paiements': 'Historial de pagos',
    Référence: 'Referencia',
    Libellé: 'Concepto',
    Montant: 'Importe',
    Statut: 'Estado',
    'en attente': 'pendiente',
    confirmé: 'confirmado',
    remboursé: 'reembolsado',
    'Payer un cours': 'Pagar un curso',
    'Preuve de paiement (référence Mobile Money ou virement)':
      'Justificante de pago (referencia Mobile Money o transferencia)',
    'Envoyer la preuve': 'Enviar el justificante',
    'Paiement enregistré — en attente de confirmation':
      'Pago registrado — pendiente de confirmación',
    'Paiement confirmé — inscription activée, reçu disponible':
      'Pago confirmado — inscripción activada, recibo disponible',
    Reçu: 'Recibo',
    'Reçu imprimable': 'Recibo imprimible',
    'Ma part confirmée': 'Mi parte confirmada',
    'Commission LERNIX': 'Comisión de LERNIX',
    'Part bénéficiaire': 'Parte del beneficiario',
    'Versements réalisés': 'Pagos realizados',
    'Versements traçables': 'Pagos trazables',
    'Versement enregistré': 'Pago registrado',
    'versé ✓': 'pagado ✓',
    Espèces: 'Efectivo',
    'La référence de transaction est obligatoire (preuve de paiement).':
      'La referencia de la transacción es obligatoria (justificante de pago).',
    'Contribution mi-parcours': 'Cuota a mitad de curso',
    'contribution due': 'cuota pendiente',
    'Contribution à régler': 'Cuota pendiente',
    'Moitié du cours atteinte': 'Mitad del curso alcanzada',
    'Moitié de «': 'Mitad de «',
    '» atteinte : votre contribution de': '» alcanzada: su cuota de',
    'est à régler (rubrique Paiements).': 'debe pagarse (sección Pagos).',
    'Dérogation accordée': 'Excepción concedida',
    "Dérogation accordée : votre accès continue sans paiement immédiat (décision de l'encadrement).":
      'Excepción concedida: su acceso continúa sin pago inmediato (decisión de la dirección).',
    'Accordez une dérogation': 'Conceder una excepción',
    dérogation: 'excepción',
    /* parents */
    'Suivi et résultats —': 'Seguimiento y resultados —',
    'Cours et progression': 'Cursos y progreso',
    'Résultats par matière': 'Resultados por materia',
    'Activité récente en ligne': 'Actividad reciente en línea',
    '← Changer de code': '← Cambiar código',
    'Code parents inconnu dans cet établissement': 'Código de padres desconocido en este centro',
    'finalisé ✓': 'finalizado ✓',
    'Séances ratées': 'Sesiones perdidas',
    /* formateur */
    'Créer le cours': 'Crear el curso',
    'Modifier le cours': 'Editar el curso',
    'Cours créé — il est en brouillon, publiez-le quand vous voulez':
      'Curso creado — está en borrador, publíquelo cuando quiera',
    'Cours mis à jour': 'Curso actualizado',
    'Cours supprimé': 'Curso eliminado',
    Publier: 'Publicar',
    Dépublier: 'Despublicar',
    Suspendre: 'Suspender',
    Réactiver: 'Reactivar',
    Archiver: 'Archivar',
    Désarchiver: 'Desarchivar',
    'Ajoutez au moins un module avec une leçon.': 'Añada al menos un módulo con una lección.',
    'Programme mis à jour —': 'Programa actualizado —',
    'programme pédagogique': 'programa pedagógico',
    'Programme enregistré': 'Programa guardado',
    'Type de question': 'Tipo de pregunta',
    'à sélectionner (choix unique)': 'selección única',
    'à cocher (plusieurs réponses)': 'varias respuestas (casillas)',
    'à écrire (réponse courte)': 'respuesta corta',
    'à rédiger (correction manuelle)': 'redacción (corrección manual)',
    "Choix (un par ligne ; préfixer la bonne réponse d'un astérisque *)":
      'Opciones (una por línea; marque con un asterisco * la respuesta correcta)',
    'toutes les bonnes réponses': 'todas las respuestas correctas',
    'la bonne réponse': 'la respuesta correcta',
    'Réponses acceptées (une par ligne — majuscules/minuscules ignorées)':
      'Respuestas aceptadas (una por línea — se ignoran mayúsculas/minúsculas)',
    'Score minimum (%)': 'Puntuación mínima (%)',
    'Tentatives autorisées': 'Intentos permitidos',
    '+ Question': '+ Pregunta',
    'rédaction à corriger': 'redacción por corregir',
    'partie auto :': 'parte automática:',
    'Note finale du quiz (%)': 'Nota final del cuestionario (%)',
    'Commentaire (ce qui a manqué, pourquoi cette note)':
      'Comentario (qué faltó, por qué esta nota)',
    'Enregistrer la correction et notifier': 'Guardar la corrección y notificar',
    'Correction enregistrée — apprenant notifié': 'Corrección guardada — alumno notificado',
    "Correction enregistrée — l'élève reçoit sa note et votre commentaire":
      'Corrección guardada — el alumno recibe su nota y su comentario',
    'Rédaction soumise — le formateur va corriger et vous laissera un commentaire':
      'Redacción enviada — el docente la corregirá y le dejará un comentario',
    'Rédaction à corriger :': 'Redacción por corregir:',
    'quiz rédigé': 'redacción enviada',
    'correction quiz': 'corrección de cuestionario',
    'Copies à corriger': 'Copias por corregir',
    'Rendez le devoir': 'Corregir la tarea',
    'Note sur 20': 'Nota sobre 20',
    Appréciation: 'Observación',
    Corriger: 'Corregir',
    'Corriger la copie de': 'Corregir la copia de',
    'Obs.': 'Obs.',
    /* séances & planning */
    'Séance :': 'Sesión:',
    Séance: 'Sesión',
    séance: 'sesión',
    'nouvelle séance': 'nueva sesión',
    'Séance annulée : «': 'Sesión cancelada: «',
    'Séance reportée — participants notifiés': 'Sesión reprogramada — participantes notificados',
    'Séance programmée — participants convoqués': 'Sesión programada — participantes convocados',
    'Séance de validation programmée : «': 'Sesión de validación programada: «',
    'séance créée': 'sesión creada',
    'séance annulée': 'sesión cancelada',
    'séance reportée': 'sesión reprogramada',
    'Inscription séance': 'Inscripción a la sesión',
    'Report demandé': 'Cambio solicitado',
    'reprise demandée': 'reprogramación solicitada',
    '» → nouvelle date le': '» → nueva fecha el',
    '(planification du cours)': '(planificación del curso)',
    "Demandez une reprise à l'enseignant": 'Solicite una reprogramación al docente',
    'Aucune séance programmée': 'Sin sesiones programadas',
    /* administration */
    'Inscription enregistrée': 'Inscripción registrada',
    'Inscription refusée': 'Inscripción rechazada',
    'Inscription confirmée': 'Inscripción confirmada',
    "Dossier soumis à l'administration": 'Expediente enviado a la administración',
    'Dossier refusé — décision journalisée': 'Expediente rechazado — decisión registrada',
    'Dossiers à valider': 'Expedientes por aprobar',
    'Motif du refus (journalisé) :': 'Motivo del rechazo (registrado):',
    'Motif du remboursement (journalisé) :': 'Motivo del reembolso (registrado):',
    'Remboursement enregistré': 'Reembolso registrado',
    'Apprenant bloqué': 'Alumno bloqueado',
    'Apprenant débloqué': 'Alumno desbloqueado',
    'Compte bloqué :': 'Cuenta bloqueada:',
    Débloquer: 'Desbloquear',
    Bloquer: 'Bloquear',
    'Accès réinitialisé': 'Acceso restablecido',
    'Accès prolongé — apprenants notifiés': 'Acceso prorrogado — alumnos notificados',
    Réinitialisation: 'Restablecimiento',
    'mot de passe changé': 'contraseña cambiada',
    'Apprenant distant — mot de passe mis à jour': 'Alumno a distancia — contraseña actualizada',
    'Nouveau mot de passe (6 caractères min.) :': 'Nueva contraseña (6 caracteres mín.):',
    'Coordonnées mises à jour depuis E-LERNIX': 'Datos de contacto actualizados desde E-LERNIX',
    'Profil mis à jour': 'Perfil actualizado',
    'profil modifié': 'perfil actualizado',
    'Données restaurées': 'Datos restaurados',
    paramètres: 'ajustes',
    'Paramètres enregistrés': 'Ajustes guardados',
    'Modalité enregistrée': 'Modalidad guardada',
    'Modalité de paiement :': 'Modalidad de pago:',
    'Nouvelle période': 'Nuevo periodo',
    Période: 'Periodo',
    'Période ': 'Periodo ',
    'Étab.': 'Centro',
    '— bénéficiaire': '— beneficiario',
    'Écrivez le message.': 'Escriba el mensaje.',
    /* moteur & notifications */
    'Quiz réussi :': 'Cuestionario aprobado:',
    'Quiz échoué :': 'Cuestionario suspendido:',
    'Leçon suivante déverrouillée.': 'Siguiente lección desbloqueada.',
    'Reprise possible selon les tentatives restantes.':
      'Puede reintentar con los intentos restantes.',
    'Tentatives épuisées': 'Intentos agotados',
    'demandez une dérogation à l’enseignant': 'solicite una excepción al docente',
    '» en attente de correction par le formateur': '» pendiente de corrección del docente',
    'non réussi (score requis': 'suspendido (puntuación requerida',
    'Bienvenue sur E-LERNIX ! Votre identifiant élève :':
      '¡Bienvenido a E-LERNIX! Su identificador de alumno:',
    'code parents (suivi et résultats) :': 'código de padres (seguimiento y resultados):',
    'Conservez-les.': 'Consérvelos.',
    'Votre compte E-LERNIX est créé ✓': 'Su cuenta E-LERNIX está creada ✓',
    'Entrer dans mon espace': 'Entrar a mi espacio',
    inscription: 'inscripción',
    paiement: 'pago',
    'devoir publié': 'tarea publicada',
    quiz: 'cuestionario',
    'formation à distance': 'enseñanza a distancia',
    'leçon(s)': 'lección(es)',
    'leçon(s) avec quiz non réussie(s)': 'lección(es) con cuestionario suspendido',
    'séance(s) de validation obligatoire restante(s)':
      'sesión(es) de validación obligatoria pendiente(s)',
    /* divers */
    'Ma classe': 'Mi clase',
    'Ma classe ': 'Mi clase ',
    Classe: 'Clase',
    classe: 'clase',
    'Classe ': 'Clase ',
    'Eff.:': 'Ef.:',
    capacité: 'capacidad',
    '· classe': '· clase',
    Moyenne: 'Promedio',
    'Revenus confirmés (80 %)': 'Ingresos confirmados (80 %)',
    'État mis à jour': 'Estado actualizado',
    'Action refusée': 'Acción rechazada',
    Élève: 'Alumno',
    élève: 'alumno',
    Élèves: 'Alumnos',
    Validée: 'Validada',
    validé: 'validado',
    validés: 'validados',
    'non validé': 'no validado',
    'Leçon non validée': 'Lección no validada',
    'Corriger le devoir': 'Corregir la tarea',
    Détail: 'Detalle',
    Décision: 'Decisión',
    Téléphone: 'Teléfono',
    Réinitialiser: 'Restablecer',
    Enregistrer: 'Guardar',
    Annuler: 'Cancelar',
    Fermer: 'Cerrar',
    Envoyer: 'Enviar',
    Recherche: 'Búsqueda',
    Rechercher: 'Buscar',
    'Aucun résultat': 'Sin resultados',
    'Voir tout': 'Ver todo',
    'Tout marquer comme lu': 'Marcar todo como leído',
    'Marquer comme lu': 'Marcar como leído',
    "Portail d'apprentissage en línea": 'Portal de aprendizaje en línea',
    "Portail d'apprentissage en ligne": 'Portal de aprendizaje en línea',
    '— la classe à distance de votre établissement': '— la clase a distancia de su centro',
    "Suivez vos leçons dans l'ordre, réussissez les quiz, rendez vos devoirs, validez en séance — vos résultats rejoignent votre dossier scolaire officiel.":
      'Siga sus lecciones en orden, apruebe los cuestionarios, entregue sus tareas, valide en sesión — sus resultados alimentan su expediente escolar oficial.',
    'Comment ça marche': 'Cómo funciona',
    'Comment ça marche — 4 étapes': 'Cómo funciona — 4 pasos',
    'classe(s)': 'clase(s)',
    'cours en ligne': 'cursos en línea',
    'enseignant(s)': 'docente(s)',
    'Cours du catalogue': 'Curso del catálogo',
    'Choisissez un cours ouvert par votre établissement et inscrivez-vous.':
      'Elija un curso abierto por su centro e inscríbase.',
    'Leçons contrôlées par quiz': 'Lecciones con control de cuestionario',
    "Suivez les leçons dans l'ordre : chaque quiz obligatoire valide votre progression.":
      'Siga las lecciones en orden: cada cuestionario obligatorio valida su progreso.',
    'Devoirs corrigés': 'Tareas corregidas',
    'Rendez vos devoirs à temps et recevez la correction avec un commentaire.':
      'Entregue a tiempo y reciba la corrección con un comentario.',
    'Bulletin mis à jour': 'Boletín actualizado',
    'Les séances de validation et vos résultats alimentent votre bulletin officiel.':
      'Las sesiones de validación y sus resultados alimentan su boletín oficial.',
    'Déjà inscrit ? Connectez-vous.': '¿Ya inscrito? Inicie sesión.',
    'Les parents suivent les résultats et les paiements avec leur code parents. Votre identifiant E-LERNIX est créé automatiquement à votre première connexion.':
      'Los padres siguen los resultados y los pagos con su código de padres. Su identificador E-LERNIX se crea automáticamente en su primer inicio de sesión.',
    'intégré à LERNIX · Tchos Academy': 'integrado en LERNIX · Tchos Academy',
    "Inscrivez-vous aux cours ouverts par l'établissement.":
      'Inscríbase en los cursos abiertos por el centro.',
    'Chaque quiz obligatoire débloque la leçon suivante.':
      'Cada cuestionario obligatorio desbloquea la siguiente lección.',
    'Rendez à temps, recevez note et commentaire.': 'Entregue a tiempo, reciba nota y comentario.',
    'Séances de validation et résultats alimentent votre bulletin.':
      'Las sesiones de validación y los resultados alimentan su boletín.',
    'Accéder aux cours': 'Acceder a los cursos',
    ' — toutes vos rubriques et votre dossier, au même endroit.':
      ' — todas sus secciones y su expediente, en un solo lugar.',
    "Étape 1 sur 2 — vos informations de connexion : le matricule remis par l'établissement. À la première connexion, votre identifiant E-LERNIX est créé automatiquement.":
      'Paso 1 de 2 — sus datos de acceso: la matrícula entregada por el centro. En su primer inicio de sesión, su identificador E-LERNIX se crea automáticamente.',
    '← Présentation': '← Presentación',
    'Identifiant créé automatiquement : ': 'Identificador creado automáticamente: ',
    ' — notez-le : il vous sera demandé à chaque connexion. Il se trouve aussi dans vos notifications.':
      ' — consérvelo: se le pedirá en cada inicio de sesión. También está en sus notificaciones.',
    "Saisissez l'identifiant remis à votre première connexion (affiché aussi dans vos notifications).":
      'Introduzca el identificador entregado en su primer inicio de sesión (también se muestra en sus notificaciones).',
    Identifiant: 'Identificador',
    'Identifiant incorrect — vérifiez le format ELX-XXXX (il est dans vos notifications).':
      'Identificador incorrecto — verifique el formato ELX-XXXX (está en sus notificaciones).',
    'Votre identifiant E-LERNIX : ': 'Su identificador E-LERNIX: ',
    ' — il vous sera demandé après vos informations de connexion. Conservez-le.':
      ' — se le pedirá después de sus datos de acceso. Consérvelo.',
    'Catégories du bulletin (interrogations, devoirs…)':
      'Categorías del boletín (interrogaciones, tareas…)',
    'Personnalisez les colonnes du bulletin : libellés, nombre de catégories et poids. « Moyenne interro » et « Moyenne devoir » sont calculées automatiquement, puis la moyenne de la matière.':
      'Personalice las columnas del boletín: etiquetas, número de categorías y pesos. « Promedio de interrogaciones » y « Promedio de tareas » se calculan automáticamente, luego el promedio de la asignatura.',
    Interrogation: 'Interrogación',
    Retirer: 'Quitar',
    'Nouvelle catégorie (ex. 3ème interro)': 'Nueva categoría (p. ej. 3ª interrogación)',
    'Poids interrogations (%)': 'Peso interrogaciones (%)',
    'Poids devoirs (%)': 'Peso tareas (%)',
    '— autre / hors catégorie': '— otra / sin categoría',
    'Catégorie (bulletin)': 'Categoría (boletín)',
    'Catégories & appréciations': 'Categorías y observaciones',
    Saisie: 'Registro',
    'Saisie par catégories —': 'Registro por categorías —',
    '(moyennes recalculées au réaffichage)': '(promedios recalculados al volver a mostrar)',
    Enregistré: 'Guardado',
    Appréciation: 'Observación',
    'Contenu — couleurs et liens cliquables': 'Contenido — colores y enlaces clicables',
    'Sélectionnez du texte puis cliquez une couleur ; « Lien » ajoute une URL cliquable.':
      'Seleccione texto y pulse un color; « Lien » añade una URL clicable.',
    Lien: 'Enlace',
    'Aperçu du contenu': 'Vista previa',
    "Masquer l'aperçu": 'Ocultar la vista previa',
    'URL du lien (https://… ou mailto:…):': 'URL del enlace (https://… o mailto:…):',
    'votre texte': 'su texto',
    'texte du lien': 'texto del enlace',
    Bleu: 'Azul',
    Rouge: 'Rojo',
    Vert: 'Verde',
    Orange: 'Naranja',
    Jaune: 'Amarillo',
    Violet: 'Morado',
    'ajustement categoría': 'ajuste de categoría',
    'Moy. interro': 'Prom. interrog.',
    'Moy. devoir': 'Prom. tareas',
    Points: 'Puntos',
    Coef: 'Coef',
    Déconnexion: 'Cerrar sesión',
    '← LERNIX': '← LERNIX',
    'Ouvrir E-LERNIX': 'Abrir E-LERNIX',
    'E-LERNIX': 'E-LERNIX',
  },
};
var ELXTRP = {
  en: {
    'Votre réponse…': 'Your answer…',
    'Rédigez votre réponse (2 à 10 lignes)…': 'Write your answer (2 to 10 lines)…',
    'Ex. PAR-0012': 'e.g. PAR-0012',
    'Ex. ELX-0012': 'e.g. ELX-0012',
    'Ex. ELX-…': 'e.g. ELX-…',
    'Ce qui a manqué, pourquoi cette note': 'What was missing, why this grade',
    'Nom complet': 'Full name',
    'E-mail': 'Email',
    'Mot de passe': 'Password',
    'Classe (optionnel)': 'Class (optional)',
    'Rechercher un apprenant…': 'Search a learner…',
    'Écrire un message…': 'Write a message…',
    'Nouvelle catégorie (ex. 3ème interro)': 'New category (e.g. 3rd quiz)',
  },
  es: {
    'Votre réponse…': 'Su respuesta…',
    'Rédigez votre réponse (2 à 10 lignes)…': 'Redacte su respuesta (2 a 10 líneas)…',
    'Ex. PAR-0012': 'p. ej. PAR-0012',
    'Ex. ELX-0012': 'p. ej. ELX-0012',
    'Ex. ELX-…': 'p. ej. ELX-…',
    'Ce qui a manqué, pourquoi cette note': 'Qué faltó, por qué esta nota',
    'Nom complet': 'Nombre completo',
    'E-mail': 'Correo electrónico',
    'Mot de passe': 'Contraseña',
    'Classe (optionnel)': 'Clase (opcional)',
    'Rechercher un apprenant…': 'Buscar un alumno…',
    'Écrire un message…': 'Escriba un mensaje…',
    'Nouvelle catégorie (ex. 3ème interro)': 'Nueva categoría (p. ej. 3ª interrogación)',
  },
};
if (typeof TRD !== 'undefined' && TRD && typeof LANG !== 'undefined') {
  /* build intégré : fusion dans le dictionnaire de la plateforme, puis relance de la traduction */
  Object.assign(TRD.en, ELXTRD.en);
  Object.assign(TRD.es, ELXTRD.es);
  if (TRD.pt)
    Object.keys(ELXTRD.en).forEach((k) => {
      if (TRD.pt[k] === undefined) TRD.pt[k] = ELXTRD.en[k];
    });
  if (typeof TRP !== 'undefined' && TRP) {
    Object.assign(TRP.en, ELXTRP.en);
    Object.assign(TRP.es, ELXTRP.es);
  }
  if (typeof initTR === 'function') initTR();
  if (typeof applyLang === 'function') setTimeout(applyLang, 40);
} else {
  /* build autonome : mini-mécanisme identique à p4 (mêmes noms, même clé de stockage),
    posé en propriétés window.* pour ne jamais entrer en collision avec un hôte */
  window.LANG = localStorage.getItem('scolyra-lang') || 'fr';
  if (!{ fr: 1, en: 1, es: 1, pt: 1 }[window.LANG]) window.LANG = 'fr';
  window.TRD = {};
  window.TRP = {};
  window.TRD.en = Object.assign({}, ELXTRD.en);
  window.TRD.es = Object.assign({}, ELXTRD.es);
  window.TRD.pt = Object.assign({}, ELXTRD.en);
  window.TRP.en = Object.assign({}, ELXTRP.en);
  window.TRP.es = Object.assign({}, ELXTRP.es);
  window.TRl = null;
  window.initTR = function () {
    window.TRl =
      window.LANG === 'fr'
        ? null
        : Object.entries(window.TRD[window.LANG] || {}).sort((a, b) => b[0].length - a[0].length);
  };
  window.trNode = function (n) {
    if (!window.TRl || !n || n.nodeType !== 3 || !n.nodeValue || n.__tl === window.LANG) return;
    if (document.body && document.body.classList.contains('adm')) {
      n.__tl = window.LANG;
      return;
    }
    let p = n.parentElement;
    while (p) {
      if (p.getAttribute && p.getAttribute('data-notr') !== null) {
        n.__tl = window.LANG;
        return;
      }
      p = p.parentElement;
    }
    const s = n.nodeValue,
      t = s.trim();
    if (t.length >= 2) {
      let out = null;
      if (window.TRD[window.LANG][t] !== undefined) out = s.replace(t, window.TRD[window.LANG][t]);
      else if (t.length > 3 && t.length < 420) {
        let o = s,
          ch = false;
        for (let i = 0; i < window.TRl.length; i++) {
          const f = window.TRl[i][0];
          if (f.length > t.length) continue;
          if (o.indexOf(f) >= 0) {
            o = o.split(f).join(window.TRl[i][1]);
            ch = true;
            if (!o.trim()) break;
          }
        }
        if (ch) out = o;
      }
      if (out != null) n.nodeValue = out;
    }
    n.__tl = window.LANG;
  };
  window.trTree = function (root) {
    if (!window.TRl || !root) return;
    if (document.body && document.body.classList.contains('adm')) return;
    if (root.nodeType === 3) {
      window.trNode(root);
      return;
    }
    if (root.closest && root.closest('[data-notr]')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (x) => {
        const p = x.parentElement;
        return p && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      },
    });
    const ns = [];
    while (w.nextNode()) ns.push(w.currentNode);
    for (let i = 0; i < ns.length; i++) window.trNode(ns[i]);
    root.querySelectorAll &&
      root.querySelectorAll('[placeholder]').forEach((el) => {
        if (el.closest('[data-notr]')) return;
        const k = el.placeholder;
        if (k && window.TRP[window.LANG] && window.TRP[window.LANG][k])
          el.placeholder = window.TRP[window.LANG][k];
      });
  };
  window.applyLang = function () {
    window.trTree(document.body);
  };
  window.setLang = function (v) {
    localStorage.setItem('scolyra-lang', v);
    location.reload();
  };
  window.langSel = function () {
    return `<select class="lgsel" onchange="window.setLang(this.value)" aria-label="Language">${Object.entries(
      { fr: 'FR', en: 'EN', es: 'ES', pt: 'PT' },
    )
      .map(([k, n]) => `<option value="${k}" ${k === window.LANG ? 'selected' : ''}>${n}</option>`)
      .join('')}</select>`;
  };
  const trMO = new MutationObserver((ms) => {
    if (!window.TRl) return;
    for (const m of ms) {
      if (m.type === 'characterData') {
        window.trNode(m.target);
        continue;
      }
      for (const n of m.addedNodes) {
        if (n.nodeType === 3) window.trNode(n);
        else if (n.nodeType === 1) window.trTree(n);
      }
    }
  });
  trMO.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  window.initTR();
  setTimeout(() => window.applyLang(), 40);
}
/* Sélecteur E-LERNIX : change la langue ET, en mode intégré, rouvre E-LERNIX après le rechargement */
function ELXsetLang(v) {
  try {
    sessionStorage.setItem('elx-open', '1');
  } catch (e) {}
  if (typeof setLang === 'function') setLang(v);
}
function ELXlangSel() {
  const cur = typeof LANG !== 'undefined' && LANG ? LANG : 'fr';
  return `<select class="lgsel elxl" aria-label="Language" onchange="ELXsetLang(this.value)">${[
    ['fr', 'FR'],
    ['en', 'EN'],
    ['es', 'ES'],
    ['pt', 'PT'],
  ]
    .map(([k, n]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${n}</option>`)
    .join('')}</select>`;
}
