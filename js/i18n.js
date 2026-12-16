/*
 * M Chute Libre — textes de l'interface (français / anglais).
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  var STRINGS = {
    fr: {
      tagline: 'Fais tomber la bonne forme !',
      pressStart: 'Appuie sur A ou START',
      quitApp: 'Quitter',
      best: 'Record : {score}',
      chooseLang: 'Choisis ta langue',
      chooseTheme: 'Choisis un thème',
      chooseLevel: 'Choisis ton niveau',
      menuHint: '◀ ▶ ▲ ▼ pour choisir · A pour valider · B pour revenir',
      soon: 'Bientôt',
      soonToast: 'Ce thème arrive bientôt !',
      conjugate: 'Conjugue',
      answers: 'Réponses',
      cycleHint: '▲ ou A : changer de réponse',
      score: 'Score',
      level: 'Niveau',
      streak: 'Série',
      correct: 'Justes',
      wrong: 'Fautes',
      question: 'Question',
      ctlMove: 'déplacer',
      ctlCycle: 'changer la réponse',
      ctlSoft: 'accélérer',
      ctlDrop: 'lâcher',
      ctlPause: 'pause',
      readyTitle: 'Comment jouer',
      readyText1: 'Une consigne apparaît à gauche : sujet, verbe et temps.',
      readyText2: 'Une pièce tombe. Change la réponse (▲ ou A) jusqu’à la bonne forme, fais-la pivoter (C), place-la et pose-la (▼ ou B).',
      readyText3: 'Juste : la pièce se pose en couleur. Faux : elle devient une pierre. Entre deux questions, un bloc de construction sans mot t’aide à compléter des lignes pour les effacer. Ne laisse pas la pile atteindre le haut !',
      ctlRotate: 'tourner',
      lines: 'Lignes',
      lineCleared: 'Ligne effacée !',
      buildTitle: 'Bien construit !',
      buildLabel: 'Bloc de construction',
      buildText: 'Pas de question : place ce bloc pour boucher un trou et compléter une ligne. A ou C : tourner.',
      linesCleared: '{n} lignes effacées !',
      pureLine: 'ligne pure',
      statsLines: 'Lignes',
      pause: 'Pause',
      resume: 'Continuer',
      quit: 'Quitter la partie',
      good: 'Bravo !',
      bad: 'Raté ! C’était :',
      badRetry: 'Raté ! Réessaie',
      goodRetry: 'Bravo, corrigé !',
      retryLabel: 'Nouvelle tentative',
      retryText: 'Relis l’explication et retente ta chance.',
      zonesLabel: 'Colonnes',
      zonesHint: '◀ ▶ : pose le mot dans la bonne colonne',
      notionLabel: 'Notion',
      fixedTag: 'corrigé à la 2e tentative',
      toWork: 'À retravailler (tes dernières parties) :',
      combo: 'Combo ! Ligne effacée',
      levelUp: 'Niveau {n} !',
      overTitleWin: 'Manche terminée !',
      overTitleLose: 'La pile a débordé !',
      finalScore: 'Score total',
      newRecord: 'Nouveau record !',
      statsCorrect: 'Bonnes réponses',
      statsWrong: 'Erreurs',
      statsAccuracy: 'Précision',
      statsLevel: 'Niveau atteint',
      statsStreak: 'Meilleure série',
      reviewBtn: 'Revoir mes erreurs',
      replay: 'Rejouer',
      menu: 'Menu',
      reviewTitle: 'Révision des erreurs',
      reviewHint: '▲ ▼ pour faire défiler · B pour revenir',
      noMistakes: 'Aucune erreur : parfait !',
      yourAnswer: 'Ta réponse',
      rightAnswer: 'Bonne réponse',
      rule: 'La règle',
      muted: 'Son coupé (M)'
    },
    en: {
      tagline: 'Drop the right form!',
      pressStart: 'Press A or START',
      quitApp: 'Quit',
      best: 'High score: {score}',
      chooseLang: 'Choose your language',
      chooseTheme: 'Choose a topic',
      chooseLevel: 'Choose your level',
      menuHint: '◀ ▶ ▲ ▼ to choose · A to confirm · B to go back',
      soon: 'Coming soon',
      soonToast: 'This topic is coming soon!',
      conjugate: 'Conjugate',
      answers: 'Answers',
      cycleHint: '▲ or A: change answer',
      score: 'Score',
      level: 'Level',
      streak: 'Streak',
      correct: 'Right',
      wrong: 'Wrong',
      question: 'Question',
      ctlMove: 'move',
      ctlCycle: 'change answer',
      ctlSoft: 'speed up',
      ctlDrop: 'drop',
      ctlPause: 'pause',
      readyTitle: 'How to play',
      readyText1: 'A prompt appears on the left.',
      readyText2: 'A piece falls. Change its answer (▲ or A), rotate it (C), place it and drop it (▼ or B).',
      readyText3: 'Right: the piece lands in colour. Wrong: it turns to stone. Between questions, a word-free building block helps you fill rows to clear them. Don’t let the pile reach the top!',
      ctlRotate: 'rotate',
      lines: 'Lines',
      lineCleared: 'Row cleared!',
      buildTitle: 'Nice build!',
      buildLabel: 'Building block',
      buildText: 'No question: use this block to fill a gap and complete a row. A or C: rotate.',
      linesCleared: '{n} rows cleared!',
      pureLine: 'pure row',
      statsLines: 'Rows',
      pause: 'Paused',
      resume: 'Resume',
      quit: 'Quit game',
      good: 'Well done!',
      bad: 'Missed! It was:',
      badRetry: 'Missed! Try again',
      goodRetry: 'Well done, fixed!',
      retryLabel: 'Second try',
      retryText: 'Read the explanation and try again.',
      zonesLabel: 'Columns',
      zonesHint: '◀ ▶: drop the word in the right column',
      notionLabel: 'Topic',
      fixedTag: 'fixed on the 2nd try',
      toWork: 'To practise (your last games):',
      combo: 'Combo! Row cleared',
      levelUp: 'Level {n}!',
      overTitleWin: 'Round complete!',
      overTitleLose: 'The pile overflowed!',
      finalScore: 'Total score',
      newRecord: 'New high score!',
      statsCorrect: 'Right answers',
      statsWrong: 'Mistakes',
      statsAccuracy: 'Accuracy',
      statsLevel: 'Level reached',
      statsStreak: 'Best streak',
      reviewBtn: 'Review my mistakes',
      replay: 'Play again',
      menu: 'Menu',
      reviewTitle: 'Mistake review',
      reviewHint: '▲ ▼ to scroll · B to go back',
      noMistakes: 'No mistakes: perfect!',
      yourAnswer: 'Your answer',
      rightAnswer: 'Right answer',
      rule: 'The rule',
      muted: 'Sound off (M)'
    }
  };

  /*
   * Textes propres au clavier d'un ordinateur : sur un clavier, « A » et « B » ne sont pas des touches de validation
   * (A déplace la pièce à gauche). Sur la borne et à la manette, on garde les noms des boutons (A, B, C, START).
   */
  var KEYBOARD = {
    fr: {
      pressStart: 'Appuie sur Entrée',
      menuHint: '◀ ▶ ▲ ▼ pour choisir · Entrée pour valider · Retour arrière pour revenir',
      cycleHint: '▲ : changer de réponse',
      readyText2: 'Une pièce tombe. Change la réponse (▲) jusqu’à la bonne forme, fais-la pivoter (C), place-la et pose-la (▼ ou X).',
      buildText: 'Pas de question : place ce bloc pour boucher un trou et compléter une ligne. ▲ ou C : tourner.',
      reviewHint: '▲ ▼ pour faire défiler · Entrée pour revenir',
      keyCycle: '▲', keyDrop: 'X', keyRotate: 'C', keyPause: 'P'
    },
    en: {
      pressStart: 'Press Enter',
      menuHint: '◀ ▶ ▲ ▼ to choose · Enter to confirm · Backspace to go back',
      cycleHint: '▲: change answer',
      readyText2: 'A piece falls. Change its answer (▲), rotate it (C), place it and drop it (▼ or X).',
      buildText: 'No question: use this block to fill a gap and complete a row. ▲ or C: rotate.',
      reviewHint: '▲ ▼ to scroll · Enter to go back',
      keyCycle: '▲', keyDrop: 'X', keyRotate: 'C', keyPause: 'P'
    }
  };
  var ARCADE = { keyCycle: '▲ A', keyDrop: 'B', keyRotate: 'C', keyPause: 'START' };

  // Borne d'arcade (lanceur du Pi : ?lite, ou ?borne) : noms des boutons ; ailleurs : touches du clavier.
  var mode = (typeof location !== 'undefined' && /[?&](borne|lite)\b/.test(location.search)) ? 'borne' : 'clavier';

  var current = 'fr';

  VB.I18n = {
    LANGS: [
      { id: 'fr', label: 'Français', flag: 'FR' },
      { id: 'en', label: 'English', flag: 'EN' }
    ],
    set: function (lang) {
      current = STRINGS[lang] ? lang : 'fr';
      if (typeof document !== 'undefined') {
        document.documentElement.lang = current;
        VB.I18n.apply(document);
      }
    },
    get lang() { return current; },
    get mode() { return mode; },
    // 'clavier' ou 'borne' ; passe en 'borne' dès qu'une manette est utilisée (voir input.js).
    setMode: function (m) {
      if (m === mode || (m !== 'clavier' && m !== 'borne')) return;
      mode = m;
      if (typeof document !== 'undefined') VB.I18n.apply(document);
    },
    t: function (key, vars) {
      var s = (mode === 'clavier' && KEYBOARD[current] && KEYBOARD[current][key]) ||
        (mode === 'borne' && ARCADE[key]) ||
        (STRINGS[current] && STRINGS[current][key]) || STRINGS.fr[key] || key;
      if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
      return s;
    },
    apply: function (scope) {
      var els = scope.querySelectorAll('[data-i18n]');
      for (var i = 0; i < els.length; i++) els[i].textContent = VB.I18n.t(els[i].getAttribute('data-i18n'));
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
