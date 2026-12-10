# GUIDE VS CODE — LERNIX

Ce projet est un **site statique 100 % code source** : aucun build, aucune dépendance.
On édite un fichier, on enregistre, on recharge la page (F5) — c'est tout.

## 1. Ouvrir le projet

1. **VS Code → Fichier → Ouvrir le dossier…** → sélectionner ce dossier
   (celui qui contient `lernix.html`, `js/`, `css/`…).
2. VS Code proposera d'installer les extensions recommandées
   (**Live Server** + **Prettier** — voir `.vscode/extensions.json`) : acceptez.

## 2. Lancer l'application (3 façons)

| Méthode | Comment faire |
|---|---|
| **F5 (recommandé)** | Ouvrir `lernix.html` puis appuyer sur **F5** — Chrome s'ouvre sur l'application (configuration `.vscode/launch.json`) |
| **Live Server** | Clic droit sur `lernix.html` → *Open with Live Server* (rechargement automatique à chaque sauvegarde) |
| **Simple** | Double-clic sur `lernix.html` dans l'explorateur de fichiers |

Avec `npm start` (Node installé) : le dossier est servi sur http://localhost:8000.

## 3. Comprendre le code

- **`lernix.html`** : le point d'entrée. Il charge `css/` puis les **15 modules `js/`**
  dans un ordre significatif (chaque étape s'appuie sur les précédentes).
- **`docs/ARCHITECTURE.md`** : l'index des **758 fonctions** — module, section, **ligne**.
  Pour retrouver une fonction : Ctrl+F dans ce fichier, ou **Ctrl+Shift+O** dans VS Code
  (aperçu des symboles du fichier ouvert).
- Chaque module commence par un commentaire **« ÉTAPE n »** qui dit son rôle :

| Module | Rôle |
|---|---|
| `01-noyau-base.js` | État global, établissements, matières, primitives |
| `02-noyau-donnees.js` | Élèves, parents, professeurs, paie, messagerie |
| `03-noyau-langues.js` | Traductions FR/EN/ES/PT du noyau |
| `04-moteur-e-lernix.js` | Moteur E-LERNIX : cours, leçons, quiz, attestations |
| `05…10-vues-*.js` | Vues du noyau (tableaux de bord, inscriptions, élèves…) |
| `11-admin-code-source.js` | Administration : export du code source de la plateforme (ZIP) |
| `12-pont-integration.js` | Montage de E-LERNIX DANS la page LERNIX |
| `13…15-e-lernix-*.js` | Espaces E-LERNIX, administration, langues |

## 4. Modifier — cas courants

| Vous voulez… | Regardez… |
|---|---|
| Changer les couleurs / le style | `css/01-lernix-base.css` (variables en tête de fichier) |
| Ajouter un champ dans un formulaire | le module `05…10-vues-…` concerné (voir ARCHITECTURE.md) |
| Changer un texte affiché | `03-noyau-langues.js` (ou `15-e-lernix-langues.js`) |
| Changer le logo / l'icône | `assets/` (référencé dans `lernix.html`) |
| Ajuster le bulletin ou les coefficients | `02-noyau-donnees.js` + vues `06`/`07` |

**Important** : ne modifiez pas `version-fichier-unique/lernix.html` (hors dépôt) —
le travail se fait ici, fichier par fichier.

## 5. Données

Stockage local du navigateur (`localStorage`), une clé par établissement.
Première visite : **départ vide** (aucune démonstration). La fonction de sauvegarde/
restauration de l'application (Paramètres) permet d'archiver un fichier `.json`.

## 6. Tester vos modifications

Les suites de tests sont dans `tests/` (jamais chargées par l'application) —
voir `tests/README.md` : fixtures factices + suites console (portail et intégré).

Vous pouvez aussi lancer les vérifications reproductibles sans navigateur :

```bash
npm run check
npm run build
```

## 7. Publier sur GitHub

Pas-à-pas complet (init, push, GitHub Pages) : **[GUIDE-GITHUB.md](GUIDE-GITHUB.md)**.

---
© 2026 HOUEDJISSI Judes — Licence MIT.
