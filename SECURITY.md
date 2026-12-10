# Sécurité

LERNIX est actuellement une application statique qui utilise localStorage. Cette architecture est adaptée à un prototype ou à une démonstration locale, mais pas à des données scolaires réelles ou à une production multi-utilisateurs.

Les secrets suivants ne doivent jamais être placés dans JavaScript, HTML, localStorage ou les fichiers publics :

- clés API Brevo
- clés Fedapay
- mots de passe
- secrets de webhook
- jetons administrateur
- chaînes de connexion à une base de données

Avant une mise en production, déplacer l’authentification, les paiements, les e-mails, les fichiers et les autorisations vers une API serveur. Conserver les mots de passe avec Argon2id ou bcrypt, utiliser des sessions HTTP sécurisées, vérifier les webhooks et maintenir une sauvegarde chiffrée de la base.

Pour signaler une vulnérabilité, ne publiez pas de secret dans une issue. Contactez le mainteneur directement et fournissez les étapes de reproduction ainsi que l’impact potentiel.
