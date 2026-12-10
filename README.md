# LERNIX — Code source complet (E-LERNIX intégré)

Dépôt du code source de la plateforme **LERNIX**, dans laquelle **E-LERNIX est intégré** :
une seule application. **Aucune donnée de démonstration** — la plateforme démarre vide,
et tout ce que l'établissement enregistre est **restauré** à chaque ouverture.

> Projet 100 % statique : **aucun build, aucune dépendance**. On édite, on recharge, c'est tout.

## Ouvrir et utiliser

1. **VS Code → Fichier → Ouvrir le dossier…** (ce dossier).
2. Ouvrir `lernix.html` puis **F5** (Chrome — configuration fournie dans `.vscode/launch.json`),
   ou clic droit → *Open with Live Server*, ou double-clic sur le fichier.
3. Première visite : créer le compte de votre établissement — les visites suivantes
   retrouvent tout (élèves, notes, cours, paiements…).

## Commandes locales

```bash
npm start
npm run check
npm run build
```

- `npm start` lance un serveur local compatible Windows sur `http://127.0.0.1:8000/`
- `npm run check` vérifie les fichiers requis, les références HTML, la syntaxe JavaScript et l’absence de motifs secrets connus
- `npm run build` crée `dist/lernix.html`, une copie autonome des styles et modules JavaScript

Pour la communication serveur, les déploiements Docker et GitHub Pages, consulter :

- [docs/COMMUNICATION.md](/C:/Users/USER/Downloads/ler%20Nix/docs/COMMUNICATION.md)
- [docs/DEPLOYMENT.md](/C:/Users/USER/Downloads/ler%20Nix/docs/DEPLOYMENT.md)

GitHub Pages utilise `index.html`, qui redirige vers `lernix.html`.

## Structure

| Fichier | Rôle |
|---|---|
| `lernix.html` | **Entrée** — charge les styles puis les scripts dans l'ordre significatif |
| `GUIDE-VS-CODE.md` · `GUIDE-GITHUB.md` | Guides pas-à-pas : ouvrir/éditer dans VS Code, publier sur GitHub |
| `css/01-lernix-base.css` | Style de base LERNIX |
| `css/02-e-lernix.css` | Style des espaces E-LERNIX |
| `js/01-noyau-base.js` | État global, établissements, matières et coefficients, primitives |
| `js/02-noyau-donnees.js` | Élèves, parents, professeurs, paie, messagerie, services |
| `js/03-noyau-langues.js` | Traductions FR / EN / ES / PT du noyau |
| `js/04-moteur-e-lernix.js` | Moteur E-LERNIX : cours, leçons, quiz, attestations, mise en forme |
| `js/05-vues-vues-generalites.js` | Vues du noyau — Fiche élève |
| `js/06-vues-vie-scolaire.js` | Vues du noyau — Vie scolaire |
| `js/07-vues-cahier-de-texte-direction-censeur-direct.js` | Vues du noyau — Cahier de texte — direction (censeur / directeur) |
| `js/08-vues-configuration-de-l-etablissement-3-nivea.js` | Vues du noyau — Configuration de l'établissement (3 niveaux) |
| `js/09-vues-module-parents-suivi-parental-espace-eco.js` | Vues du noyau — Module Parents & suivi parental (espace école) |
| `js/10-vues-espace-parent-helpers-vues.js` | Vues du noyau — Espace parent : helpers + vues |
| `js/11-admin-code-source.js` | Administration générale : export du code source de la plateforme (ZIP) |
| `js/12-pont-integration.js` | Pont d'intégration : montage de E-LERNIX DANS la page |
| `js/13-e-lernix-espaces.js` | E-LERNIX : espaces apprenant et formateur |
| `js/14-e-lernix-administration.js` | E-LERNIX : administration (cours, bulletins, programme) |
| `js/15-e-lernix-langues.js` | E-LERNIX : traductions spécifiques |
| `assets/` | Logo, icône, favicon |
| `docs/ARCHITECTURE.md` | **Index détaillé** : chaque fonction, son module et sa ligne |
| `docs/rapport-modernisation.md` · `docs/plan-integration.md` | Historique et conception |
| `tests/` | Campagnes automatisées (jamais chargées par l'application) |
| `outils/` | Script optionnel : version « fichier unique » |
| `.vscode/`, `.editorconfig`, `package.json`, `.gitignore`, `LICENSE` | Confort VS Code et dépôt |

## Modifier le code

- Chaque module commence par un commentaire **« ÉTAPE n »** qui dit son rôle.
- `docs/ARCHITECTURE.md` donne la ligne de chaque fonction : recherche instantanée
  (Ctrl+F) ou via l'aperçu VS Code (Ctrl+Shift+O).
- Enregistrer puis recharger la page (F5) — aucune compilation.

## Données et sauvegarde

Stockage local du navigateur, une clé par établissement (`scolapro-v1-<id>`).
La fonction de sauvegarde/restauration de l'application (Paramètres) permet d'archiver.

## Tests (développeurs)

Voir `tests/README.md` : fixtures factices + suites console (portail et intégré).
Ces fichiers ne sont **jamais** chargés par l'application.

## Publier sur GitHub / GitHub Pages

Pas-à-pas complet dans **[GUIDE-GITHUB.md](GUIDE-GITHUB.md)** (init, push, Pages).

## Licence

MIT — © 2026 HOUEDJISSI Judes, auteur de la plateforme.
