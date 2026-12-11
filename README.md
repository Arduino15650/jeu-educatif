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
2. Lancer en plein écran : `sh lancer-borne.sh` (Chromium en mode kiosque, mode léger activé).
   Pour quitter : `Alt + F4`.
3. Lancement automatique au démarrage de la borne : `sh installer-raspberry.sh` (une seule fois).
4. Mettre le jeu à jour plus tard : `git pull` dans le dossier `jeu-educatif`.

Facultatif : `sudo apt install unclutter` pour cacher le curseur de la souris.

Le **mode léger** (`index.html?lite`) retire les ombres floues et la pluie de mots de l'accueil, et
réduit les particules, pour que le jeu reste fluide sur le Pi.

### Sur un PC (pour tester)

- Double-cliquer sur `index.html` (il s'ouvre dans le navigateur).
- Plein écran sous Windows : `lancer-borne.bat` (Microsoft Edge en mode kiosque, `Alt + F4` pour quitter).

## Déroulement

Accueil → choix de la langue (FR / EN) → choix du thème → niveau (Débutant, Intermédiaire, Avancé, Expert) → partie
→ score total → révision des erreurs (bonne réponse + explication de la règle).

Étape 1 : seul le thème **Conjugaison (français)** est jouable. Orthographe, grammaire, syntaxe,
vocabulaire et les thèmes en anglais sont affichés « bientôt ».

## Commandes

| Action | Clavier | Borne / manette |
|---|---|---|
| Déplacer la pièce | ◀ ▶ | joystick |
| Changer la réponse | ▲, Z, Ctrl, Entrée | bouton A |
| Tourner la pièce | C, Espace, Maj | bouton C |
| Accélérer la chute | ▼ | joystick bas |
| Lâcher la pièce | X, Alt, Retour arrière | bouton B |
| Pause / Start | P, Échap, 1, 5 | Start |
| Couper le son | M | — |

Les touches se changent dans `js/config.js` (section `CONTROLS`) pour correspondre à
l'encodeur de la borne.

## Règles

- Une consigne apparaît : **sujet + verbe + temps** (ex. « que nous / finir / subjonctif présent »).
- Une pièce tombe. Elle a une forme variée (barre, crochet, chapeau, coupe, éclair…) et une barre
  qui affiche une réponse. Le bouton C la fait pivoter d'un quart de tour, dans tous les sens ;
  quand la barre est verticale, le texte se lit de bas en haut.
- Change la réponse jusqu'à la bonne forme, place la pièce et pose-la.
- **Bonne réponse** : points (× niveau, + bonus si tu lâches la pièce tôt, + bonus de série) ;
  la pièce se pose en couleur.
- **Erreur** : −50 points, la pièce se pose en pierre grise (la forme fautive reste barrée).
- **Ligne pleine** : elle disparaît, comme dans un jeu de blocs classique (100 / 300 / 500 / 800 × niveau
  pour 1 à 4 lignes), avec un bonus « ligne pure » si elle ne contient aucune pierre.
- La vitesse augmente tous les 4 bonnes réponses. La partie s'arrête après 30 questions ou
  quand la pile atteint le haut.

## Contenu : conjugaison

- 63 verbes : 1er groupe (dont -cer, -ger, -ier, appeler, jeter, acheter, envoyer…),
  2e groupe, et les principaux irréguliers du 3e groupe (être, avoir, aller, faire, pouvoir,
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

## Vérifier les conjugaisons

```
node tests/run-tests.js
```

Le test compare le moteur à des tableaux de référence écrits à la main et vérifie que chaque
question a une seule bonne réponse.

## Ajouter un thème ou une langue

Le moteur de jeu ne connaît rien à la conjugaison : il reçoit des questions d'un thème.

1. Créer `js/themes/<id>/theme.js` qui appelle `VB.Themes.register({ id, lang, label, available: true, levels, createGenerator })`
   (le format d'une question est décrit dans `js/themes/registry.js`).
2. Ajouter le script dans `index.html`, et retirer l'entrée « bientôt » correspondante dans `registry.js`.
3. Les textes de l'interface sont dans `js/i18n.js` (français et anglais).

## Structure

```
index.html                 écrans du jeu
css/style.css              apparence
js/config.js               touches et réglages (vitesse, points, nombre de questions)
js/i18n.js                 textes FR / EN
js/input.js                clavier + manette
js/audio.js                sons synthétisés
js/menu.js                 menus au joystick
js/game.js                 moteur du jeu (indépendant du thème)
js/app.js                  enchaînement des écrans
js/themes/registry.js      liste des thèmes
js/themes/fr-conjugaison/  verbes, moteur de conjugaison, questions et explications
tests/run-tests.js         vérification des conjugaisons
```
