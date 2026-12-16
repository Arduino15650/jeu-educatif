# M Chute Libre

*MCL : Mots Chute Libre*

Jeu d'arcade éducatif de blocs qui tombent : chaque pièce porte une forme verbale. Choisis la bonne
réponse, place la pièce, complète des lignes… et ne laisse pas la pile atteindre le haut !

Fait pour une **borne d'arcade** (joystick + boutons branchés comme un clavier ou une manette),
mais fonctionne aussi sur n'importe quel PC avec un navigateur récent. Aucune installation,
aucun accès Internet nécessaire.

## Lancer le jeu

### Sur la borne (Raspberry Pi)

Le jeu est prévu pour un Raspberry Pi (Raspberry Pi OS avec bureau, Pi 4 ou Pi 5 conseillé).

1. Récupérer le jeu dans un terminal :
   ```sh
   git clone https://github.com/Arduino15650/jeu-educatif.git
   cd jeu-educatif
   ```
2. Installer (une seule fois) : `sh installer-raspberry.sh`. Le script :
   - installe Node.js si besoin et demande un **mot de passe pour l'éditeur** ;
   - installe le **serveur du jeu** (service `m-chute-libre`, port 8080), qui démarre tout seul avec le Pi ;
   - lance le jeu en plein écran à chaque démarrage.
3. Lancer le jeu tout de suite : `sh lancer-borne.sh` (Chromium en mode kiosque, mode léger). Pour quitter : `Alt + F4`.
4. Mettre le jeu à jour plus tard : `git pull` dans le dossier `jeu-educatif`, puis `sudo systemctl restart m-chute-libre`.

### Le serveur du Pi

Le serveur (`serveur/serveur.js`, sans dépendance) sert le jeu et l'éditeur à tout le réseau local :

- jeu : `http://<adresse-du-pi>:8080/`
- éditeur : `http://<adresse-du-pi>:8080/editeur.html`, depuis le Pi ou depuis un PC, une tablette, un téléphone du même réseau
  (l'adresse s'affiche à la fin de l'installation, ou avec `hostname -I`).

Dans l'éditeur, **Enregistrer** écrit directement `data/contenu.js` sur le Pi ; la borne l'utilise dès la partie suivante.
Le mot de passe est demandé au premier enregistrement. Chaque version précédente est gardée dans `data/sauvegardes/`
(les 50 dernières) ; « Plus ▾ → Sauvegardes du serveur » permet d'en recharger une.

- état : `systemctl status m-chute-libre` · journal : `journalctl -u m-chute-libre -f`
- changer le mot de passe ou le port : `serveur/config.json`, puis `sudo systemctl restart m-chute-libre`
- sans mot de passe, l'enregistrement n'est possible que depuis le Pi lui-même.

Le contenu modifié sur le Pi n'est pas envoyé sur GitHub. Avant un `git pull` qui toucherait aussi `data/contenu.js`,
le garder avec `git stash` puis `git stash pop`, ou faire un commit depuis le Pi.

Facultatif : `sudo apt install unclutter` pour cacher le curseur de la souris.

Le **mode léger** (`index.html?lite`) retire les ombres floues et la pluie de mots de l'accueil, et
réduit les particules, pour que le jeu reste fluide sur le Pi.

### Sur un PC Windows : l'application installable (.exe)

1. Télécharger `M-Chute-Libre-Setup-x.y.z.exe` dans les
   [Releases](https://github.com/Arduino15650/jeu-educatif/releases/latest) et le lancer.
   Windows peut afficher « Windows a protégé votre ordinateur » (l'installateur n'est pas signé) :
   cliquer sur **Informations complémentaires → Exécuter quand même**.
2. Une icône **M Chute Libre** apparaît sur le bureau. Le jeu s'ouvre en plein écran, sans navigateur.

Pour quitter : bouton **Quitter** en haut à droite de l'écran d'accueil, ou `Alt + F4`, ou `Ctrl + Q`.
Raccourcis : `F11` plein écran / fenêtre · `Ctrl + E` éditeur du contenu · `Ctrl + R` recharger · `Ctrl + Q` ou `Alt + F4` quitter.
La touche `Alt` affiche le menu (dossier du contenu, recherche de mise à jour, numéro de version).

- **Mot de passe de l'éditeur** : à la première ouverture de l'éditeur (`Ctrl + E`), le jeu demande de choisir un mot de passe
  (au moins 4 caractères) ; il est ensuite demandé à chaque ouverture de l'éditeur et du dossier du contenu, pour que les
  élèves ne puissent pas changer les réponses. Mot de passe oublié : supprimer `%APPDATA%\M Chute Libre\donnees\editeur.json`
  (le jeu en redemandera un nouveau).
- **Contenu** : l'éditeur (`Ctrl + E`) enregistre directement sur le PC, dans `%APPDATA%\M Chute Libre\donnees\contenu.js`
  (sauvegardes dans `sauvegardes\`). Ce fichier n'est jamais écrasé par une mise à jour. Si une nouvelle version apporte
  un nouveau contenu alors que vous avez modifié le vôtre, le jeu demande lequel garder.
- **Mises à jour** : à chaque lancement (avec Internet), le jeu regarde s'il existe une version plus récente dans les
  Releases, la télécharge et propose de redémarrer pour l'installer.

#### Publier une nouvelle version

1. Modifier le jeu dans le dossier `jeu-educatif` du PC.
2. Double-cliquer sur **`publier-version.bat`**, taper le nouveau numéro (par ex. `1.0.1`, toujours plus grand que le
   précédent) et une phrase qui dit ce qui change. Le script envoie tout sur GitHub et pose l'étiquette `v1.0.1`.
   (À la main : `git push`, puis `git tag v1.0.1` et `git push origin v1.0.1`.)
3. GitHub fabrique l'installateur tout seul (environ 10 minutes, à suivre dans l'onglet
   [Actions](https://github.com/Arduino15650/jeu-educatif/actions)) et le publie dans les Releases.
4. Les PC où le jeu est installé se mettent à jour à leur prochain lancement.

Pour les développeurs : `npm install` puis `npm start` lance l'application sans l'installer ;
la fabrication est décrite dans `.github/workflows/installateur-windows.yml` et la section `build` de `package.json`.
Le code propre à Windows est dans `electron/main.js` ; il réutilise le serveur du Pi (`serveur/serveur.js`).

### Sur un PC (pour tester)

- Double-cliquer sur `index.html` (il s'ouvre dans le navigateur).
- Plein écran sous Windows : `lancer-borne.bat` (Microsoft Edge en mode kiosque, `Alt + F4` pour quitter).

## Déroulement

Accueil → choix de la langue (FR / EN) → choix du thème → niveau (Débutant, Intermédiaire, Avancé, Expert) → partie
→ score total → révision des erreurs (bonne réponse + explication de la règle).

La langue choisie sert à la fois pour l'interface et pour la matière étudiée. Tous les thèmes
sont jouables, chacun avec 4 niveaux :

| Français | Anglais |
|---|---|
| Conjugaison (1 200 verbes, 11 temps) | Verb tenses (1 200 verbes, 12 temps) |
| Orthographe (homophones, pluriels, accords) | Spelling (homophones, plurals, tricky words) |
| Grammaire (natures, fonctions, temps et modes) | Grammar (articles, prepositions, conditionals, passive…) |
| Syntaxe (types de phrases, propositions, liens logiques) | Vocabulary (phrasal verbs, false friends, idioms) |
| Vocabulaire (synonymes, familles, expressions) | Word order (remettre la phrase dans l'ordre) |
| Phrases en désordre (remettre la phrase dans l'ordre) | Sort the words (classer) |
| Classer les mots (nature, temps, genre, registre, fonction, figures, modes) | Odd one out (trouver l'intrus) |
| Trouver l'intrus | |

### Les activités

| Activité | Ce que fait le joueur | Comment la réponse est validée |
|---|---|---|
| Compléter la phrase (thèmes classiques) | change le mot affiché sur la pièce (▲ / A) | le mot posé est la bonne réponse |
| Phrases en désordre / Word order | pose les morceaux de la phrase un par un, dans l'ordre ; la phrase se construit à gauche | le morceau posé est celui qui vient ensuite (le dernier se place tout seul) |
| Classer / Sort the words | déplace le mot vers une des 2 ou 3 **colonnes** du plateau (nom, verbe, adjectif…) | la colonne où tombe le centre du mot est la bonne catégorie |
| Trouver l'intrus / Odd one out | choisit, parmi 4 mots, celui qui ne va pas avec les autres | le mot posé est l'intrus |

**En cas d'erreur** (toutes les activités) : l'explication de la règle s'affiche, la bonne réponse n'est pas encore donnée
et la **même question revient une fois** sans la réponse déjà essayée (moitié des points si c'est juste). Au 2e échec,
la bonne réponse est affichée. Toutes les erreurs vont dans la révision de fin de partie, avec la notion travaillée
et la mention « corrigé à la 2e tentative ». Elles sont aussi gardées dans le navigateur (`mcl.suivi`, 500 dernières) :
la révision rappelle les **notions à retravailler** sur les dernières parties du thème.
Réglages : `retryOnWrong`, `retryFactor`, `feedbackWrongMs` dans `js/config.js`.

## Commandes

| Action | Clavier | Borne / manette |
|---|---|---|
| Déplacer la pièce | ◀ ▶ | joystick |
| Changer la réponse | ▲, Z, Ctrl, Entrée | bouton A |
| Tourner la pièce | C, Espace, Maj | bouton C |
| Accélérer la chute | ▼ | joystick bas |
| Lâcher la pièce | X, Alt, Retour arrière | bouton B |
| Pause / Start | P, Échap, 1, 5 | Start |
| Couper le son | M (un badge « Son coupé » reste affiché) | — |

Les aides affichées à l'écran s'adaptent : sur un ordinateur, elles nomment les touches du clavier (Entrée, Retour arrière,
▲, C, X, P) ; sur la borne (lanceur du Pi, `index.html?lite` ou `index.html?borne`) ou dès qu'une manette sert, elles
nomment les boutons (A, B, C, START).

Accessibilité : si l'ordinateur demande de réduire les animations, le clignotement et la pluie de mots s'arrêtent ;
la consigne, la réponse affichée sur la pièce et le résultat sont annoncés aux lecteurs d'écran.

Les touches se changent dans `js/config.js` (section `CONTROLS`) pour correspondre à
l'encodeur de la borne.

## Règles

- Une consigne apparaît : **sujet + verbe + temps** pour la conjugaison (ex. « que nous / finir / subjonctif présent »),
  ou une **phrase à compléter / une question** pour les autres thèmes (ex. « Mon frère ___ un vélo rouge. »).
- Le plateau fait 14 × 22 petites cases : la barre-réponse s'allonge selon le mot (2 à 7 cases),
  ce qui laisse de la place pour beaucoup plus de mots empilés.
- Une pièce tombe. Elle a une forme de construction (poutre, équerre, grue, pignon, cheminée, créneau,
  escalier, linteau, contrefort) et une barre qui affiche une réponse. Le bouton C la fait pivoter d'un quart de tour, dans tous les sens ;
  quand la barre est verticale, le texte se lit de bas en haut.
- Change la réponse jusqu'à la bonne forme, place la pièce et pose-la.
- **Blocs de construction** : toutes les 3 questions, un bloc de 4 cases sans mot (madrier, pavé, tréteau,
  équerre, potence, marche, contremarche) tombe pour aider à boucher les trous et compléter des lignes.
  Il ne compte pas comme une question. Réglage : `buildEvery` dans `js/config.js` (0 = désactivé).
- **Bonne réponse** : points (× niveau, + bonus si tu lâches la pièce tôt, + bonus de série) ;
  la pièce se pose en couleur.
- **Erreur** : −50 points, la pièce se pose en pierre grise (la forme fautive reste barrée) ; l'explication s'affiche
  et la question revient une fois (voir « Les activités »).
- **Ligne pleine** : elle disparaît, comme dans un jeu de blocs classique (100 / 300 / 500 / 800 × niveau
  pour 1 à 4 lignes), avec un bonus « ligne pure » si elle ne contient aucune pierre.
- La vitesse augmente toutes les 5 bonnes réponses (réglage `correctPerLevel` dans `js/config.js`). La partie s'arrête
  après 30 questions ou quand la pile atteint le haut.
- La partie se met en pause toute seule quand la fenêtre perd le focus (autre onglet, notification, Alt + Tab).

## Contenu : conjugaison

- 1 200 verbes, répartis sur les niveaux : 1er groupe (dont -cer, -ger, -ier, appeler, jeter, acheter, envoyer…),
  2e groupe, et les irréguliers du 3e groupe (être, avoir, aller, faire, pouvoir,
  vouloir, savoir, venir, prendre, voir, naître, mourir…).
- 11 temps : présent, imparfait, passé simple, futur simple, conditionnel présent,
  subjonctif présent, passé composé, plus-que-parfait, futur antérieur, conditionnel passé,
  subjonctif passé.
- 4 niveaux :
  - **Débutant** : présent, imparfait, futur, passé composé ; verbes courants (1er et 2e groupes, être, avoir, aller, faire).
  - **Intermédiaire** : + conditionnel présent, plus-que-parfait, passé simple (il/ils) ; + verbes en -cer, -ger, -ier et irréguliers fréquents. Départ plus rapide.
  - **Avancé** : + subjonctif présent, futur antérieur, passé simple à toutes les personnes ; tous les verbes.
  - **Expert** : les 11 temps, 70 % de verbes irréguliers ou piégeux, départ rapide (et plus de points).
- Accord du participe passé avec être (« elles sont allées »).
- Les fausses réponses reprennent les erreurs fréquentes : oubli de la cédille, « nous étudions »
  pour « étudiions », futur/conditionnel, « il a finit », « je voirai », mauvais auxiliaire…
- Orthographe traditionnelle, celle des manuels (connaître, il naît) ; les verbes à double forme admise
  (payer, préférer…) ne sont pas proposés.

## Modifier le contenu (éditeur)

Tout le contenu du jeu est rangé dans un seul fichier : `data/contenu.js` (questions, verbes, niveaux,
titres). Pour l'enrichir sans toucher au code, ouvrir **`editeur.html`** dans le navigateur
(par exemple http://127.0.0.1:8765/editeur.html, ou en double-cliquant sur le fichier) :

- à gauche, choisir une rubrique : un thème à questions, les verbes ou les niveaux de la conjugaison ;
- **ajouter, modifier, dupliquer ou supprimer** une question ou un verbe, sur tous les champs
  (phrase, question, notion, bonne réponse, 3 mauvaises réponses, explication, niveau) ;
- changer le nom, la description, le titre du panneau, l'ordre et la langue d'un thème, ou **créer un nouveau thème** ;
- pour la conjugaison : réglages de chaque niveau (temps proposés, verbes utilisés, vitesse, part de verbes difficiles),
  et bouton « Aperçu » qui affiche toutes les formes d'un verbe ;
- les questions qui posent un problème (réponse trop longue, réponses identiques, champ vide) sont encadrées en rouge.

Ouvert depuis le serveur du Pi, l'éditeur enregistre directement sur le Pi (voir plus haut). Ouvert comme simple fichier :
**Enregistrer** (ou Ctrl + S) garde le travail dans le navigateur, ce qui suffit pour que le jeu l'utilise tout de
suite sur cet appareil, et écrit le fichier `data/contenu.js` (la première fois, choisir ce fichier dans le dossier du jeu).
Si le navigateur ne sait pas écrire de fichier, il le télécharge : remplacer alors `data/contenu.js` par celui-ci.
Pour envoyer le contenu sur le Raspberry Pi : commit + `git pull`, ou copier `contenu.js` dans `data/` sur le Pi.
« Importer… » recharge un `contenu.js` (sauvegarde ou autre appareil).
## Vérifier le contenu

```
node tests/run-tests.js
node tests/test-moteur.js     (ou : npm test, qui lance les deux)
```

`tests/test-moteur.js` fait tourner le moteur sans navigateur et vérifie ses règles : formes solidaires à chaque rotation,
limites du plateau, rotation contre un mur, pose et empilement, pièces verrouillées, lignes effacées, nouvelle tentative,
colonnes de l'activité « classer », victoire (fin des questions), défaite (pile au sommet) et rapidité des collisions.

Le test compare les moteurs de conjugaison (français et anglais) à des tableaux de référence écrits
à la main, vérifie chaque question des banques (3 fausses réponses différentes, au moins 10 questions
par niveau, réponses assez courtes pour tenir sur une pièce) et génère des milliers de questions par
thème et par niveau pour s'assurer qu'il y a toujours une seule bonne réponse.

## Ajouter un thème ou une langue

Le moteur de jeu ne connaît rien à la conjugaison : il reçoit des questions d'un thème.

- **Activité sans code** : dans l'éditeur, « + Nouveau thème ou activité », puis choisir l'activité
  (compléter la phrase, remettre dans l'ordre, classer, trouver l'intrus). Formats des questions (`js/themes/activites.js`) :
  - ordre : `{ lv, k, s: 'Hier soir / nous / sommes allés / au cinéma.', e }` (« / » sépare les morceaux, 3 à 8) ;
  - classer : `{ lv, k, w: 'leur', s: 'Je leur parle.', c: ['déterminant', 'pronom', 'préposition'], a: 'pronom', e }` ;
  - intrus : `{ lv, k, a: 'beauté', d: ['chanter', 'danser', 'courir'], e }`.
- **Thème à questions** (le plus simple) : créer `js/themes/<id>/theme.js` avec
  `VB.QuizTheme.register({ id, lang, label, description, panelTitle, items: [...] })`. Chaque item :
  `{ lv: 1-4, k: 'notion', s: 'phrase avec ___', a: 'bonne réponse', d: ['faux 1', 'faux 2', 'faux 3'], e: 'explication' }`
  (voir `js/themes/quiz.js`).
- **Thème avec un générateur** (comme la conjugaison) : `VB.Themes.register({ id, lang, label, available: true, levels, createGenerator })`,
  le format d'une question est décrit dans `js/themes/registry.js`.
- Ajouter ensuite le script dans `index.html` et lancer `node tests/run-tests.js`.
- Les textes de l'interface sont dans `js/i18n.js` (français et anglais).

## Structure

```
index.html                 écrans du jeu
editeur.html               éditeur du contenu
data/contenu.js            TOUT le contenu (questions, verbes, niveaux)
css/style.css              apparence
js/config.js               touches et réglages (vitesse, points, nombre de questions)
js/i18n.js                 textes FR / EN
js/input.js                clavier + manette
js/audio.js                sons synthétisés
js/menu.js                 menus au joystick
js/game.js                 moteur du jeu (indépendant du thème)
js/app.js                  enchaînement des écrans
js/themes/registry.js      liste des thèmes
js/themes/quiz.js          moteur commun des thèmes à questions
js/themes/activites.js     activités : remettre dans l'ordre, classer, trouver l'intrus
js/suivi.js                suivi des erreurs (notions à retravailler)
js/themes/fr-conjugaison/  verbes, moteur de conjugaison, questions et explications
js/themes/en-tenses/       moteur de conjugaison anglaise (12 temps)
serveur/serveur.js         serveur du Pi (jeu, éditeur, enregistrement, sauvegardes)
js/content.js              charge le contenu (fichier ou copie de l'éditeur)
js/editor.js, css/editor.css  l'éditeur
tests/run-tests.js         vérification de tout le contenu
tests/test-moteur.js       règles du moteur (collisions, rotations, lignes, victoire, défaite…)
```
