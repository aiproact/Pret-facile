# Prêt Facile
Application web installable de suivi de prêts **sans intérêt** entre proches.

## Mise en service
### 1. Base de données (Google Sheets)
1. Créez une feuille Google vide, **privée** (ne la partagez pas par lien).
2. Extensions > Apps Script : collez le contenu de `apps-script/Code.gs`.
3. Paramètres du projet : fuseau `Africa/Casablanca`.
4. Choisissez la fonction `installer`, exécutez-la et autorisez l'accès. Les onglets sont créés.
5. La **clé gestionnaire** s'affiche dans le journal d'exécution. Gardez-la secrète (aussi visible dans Propriétés du script).
6. Onglet CONFIG : remplacez `WHATSAPP` (ex. `212612345678`, sans +), vérifiez `EMAIL_GESTIONNAIRE`, notez `CODE_INVITATION`.
7. Déployer > Nouveau déploiement > Application Web. Exécuter en tant que : **moi**. Accès : **tout le monde**. Copiez l'URL `/exec`.

### 2. Site (GitHub Pages)
1. Collez l'URL `/exec` dans `js/config.js`.
2. Déposez **le contenu** de ce dossier dans un dépôt GitHub.
3. Settings > Pages > Deploy from a branch > `main`, dossier racine.

### 3. Installation sur téléphone
Android (Chrome) : menu > Installer l'application. iPhone (Safari) : Partager > Sur l'écran d'accueil.

Vous transmettez le lien et le code d'invitation uniquement aux personnes que vous connaissez.

## Mises à jour
Après modification de `Code.gs` : Déployer > Gérer les déploiements > Modifier > Nouvelle version (l'URL reste la même).

## Sauvegarde et restauration
Chaque mois : Fichier > Créer une copie de la feuille. Pour restaurer : Fichier > Historique des versions.

## Suppression d'un dossier
Supprimez les lignes correspondantes dans DEMANDES, PRETS et REMBOURSEMENTS.


EF875275BB2A433B97E675922F833197

F63C7977

https://script.google.com/macros/s/AKfycbwHztqtkvFbiBbpYK4CbSPU1xO3JTE2QXiMTRYtIKGlbCl57IYXR5xPmtFR96JVEjI/exec