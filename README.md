# Verbalanche

Jeu d'arcade éducatif : des briques tombent, chacune porte une forme verbale. Choisis la bonne
réponse, pose la brique… et ne laisse pas la pile de pierres atteindre le haut !

Fait pour une **borne d'arcade** (joystick + boutons branchés comme un clavier ou une manette),
mais fonctionne aussi sur n'importe quel PC avec un navigateur récent. Aucune installation,
aucun accès Internet nécessaire.

## Lancer le jeu

- **Sur un PC** : double-cliquer sur `index.html` (il s'ouvre dans le navigateur).
- **Sur la borne, en plein écran** : double-cliquer sur `lancer-borne.bat` (ouvre Microsoft Edge en mode kiosque).
  Pour quitter le mode kiosque : `Alt + F4`.

## Déroulement

Accueil → choix de la langue (FR / EN) → choix du thème → niveau (Débutant, Intermédiaire, Avancé, Expert) → partie
→ score total → révision des erreurs (bonne réponse + explication de la règle).

Étape 1 : seul le thème **Conjugaison (français)** est jouable. Orthographe, grammaire, syntaxe,
vocabulaire et les thèmes en anglais sont affichés « bientôt ».

## Commandes

| Action | Clavier | Borne / manette |
|---|---|---|
| Déplacer la brique | ◀ ▶ | joystick |
| Changer la réponse | ▲, Z, Espace, Ctrl, Entrée | bouton A |
| Accélérer la chute | ▼ | joystick bas |
| Lâcher la brique | X, Alt, Maj, Retour arrière | bouton B |
| Pause / Start | P, Échap, 1, 5 | Start |
| Couper le son | M | — |

Les touches se changent dans `js/config.js` (section `CONTROLS`) pour correspondre à
l'encodeur de la borne.

## Règles

- Une consigne apparaît : **sujet + verbe + temps** (ex. « que nous / finir / subjonctif présent »).
- Une brique tombe avec une réponse ; change-la jusqu'à la bonne forme puis pose-la.
- **Bonne réponse** : points (× niveau, + bonus si tu lâches la brique tôt), la brique casse les
  pierres juste en dessous. 3 bonnes réponses d'affilée effacent la ligne du bas.
- **Erreur** : −50 points, la brique devient une pierre.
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
