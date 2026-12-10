# Publier LERNIX sur GitHub — pas à pas

Le projet est un site statique : aucun build, aucune dépendance. Le dépôt contient tout.

## 1. Créer le dépôt local puis le pousser

```bash
# dans le dossier du projet (celui qui contient lernix.html)
git init
git add .
git commit -m "LERNIX : code source complet (E-LERNIX intégré)"
git branch -M main
git remote add origin https://github.com/<votre-compte>/lernix.git
git push -u origin main
```

Créez d'abord le dépôt vide `lernix` sur github.com (bouton **New repository**,
sans README ni licence — ils sont déjà dans le projet).

## 2. Mettre le site en ligne avec GitHub Pages

GitHub Pages sert le fichier `index.html`. Le point d'entrée du projet s'appelle
`lernix.html` ; renommez-le pour Pages :

```bash
git mv lernix.html index.html
git commit -m "Entrée : index.html pour GitHub Pages"
git push
```

Puis : **Settings → Pages → Source : Deploy from a branch → Branch : main / (root) → Save**.
Le site sera servi quelques minutes plus tard sur
`https://<votre-compte>.github.io/lernix/`.

> Pour travailler localement, vous pouvez renommer `index.html` en `lernix.html`
> ou l'ouvrir directement : tout est relatif (css/, js/, assets/).

## 3. Travailler dans VS Code

- **Fichier → Ouvrir le dossier…** → sélectionner le dossier du projet.
- Ouvrir `lernix.html` puis appuyer sur **F5** (configuration « Ouvrir LERNIX (Chrome) »
  fournie dans `.vscode/launch.json`), ou clic droit → *Open with Live Server*.
- Modifier un fichier `js/`, enregistrer, recharger la page : c'est tout.
- `docs/ARCHITECTURE.md` indexe chaque fonction avec sa ligne : recherche rapide.

## 4. Bonnes pratiques incluses

- `.gitignore` — fichiers à ne jamais versionner.
- `LICENSE` (MIT) — vous êtes l'auteur : HOUEDJISSI Judes.
- `package.json` — `npm start` sert le dossier sur http://localhost:8000.
- `.editorconfig` — indentation et encodage uniformes.
