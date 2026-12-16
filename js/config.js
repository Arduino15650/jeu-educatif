/*
 * M Chute Libre — réglages.
 * Les touches sont des codes KeyboardEvent.code (https://developer.mozilla.org/docs/Web/API/KeyboardEvent/code).
 * Adapter CONTROLS aux touches envoyées par l'encodeur de la borne d'arcade.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});

  VB.CONFIG = {
    // Clavier : action -> liste de touches.
    // Valeurs par défaut compatibles avec les encodeurs d'arcade courants (type MAME : Ctrl, Alt, Espace, 1, 5).
    CONTROLS: {
      left: ['ArrowLeft', 'KeyA', 'KeyQ'],
      right: ['ArrowRight', 'KeyD'],
      up: ['ArrowUp', 'KeyW'],
      down: ['ArrowDown', 'KeyS'],
      // Bouton A : changer de réponse dans la pièce / valider dans les menus
      a: ['KeyZ', 'ControlLeft', 'ControlRight', 'Enter', 'NumpadEnter'],
      // Bouton B : lâcher la pièce / retour dans les menus
      b: ['KeyX', 'AltLeft', 'AltRight', 'Backspace'],
      // Bouton C : tourner la pièce (le texte reste toujours horizontal)
      c: ['KeyC', 'Space', 'ShiftLeft', 'ShiftRight'],
      // Start : commencer / pause
      start: ['Digit1', 'KeyP', 'Escape', 'Digit5'],
      mute: ['KeyM']
    },

    // Manette (Gamepad API) : numéros de boutons « standard mapping ».
    GAMEPAD: {
      a: [0],
      b: [1],
      c: [2, 3],
      start: [9, 8],
      up: [12], down: [13], left: [14], right: [15],
      axisThreshold: 0.5
    },

    GAME: {
      cols: 14,               // largeur du plateau (cases)
      rows: 22,               // hauteur du plateau (cases)
      cell: 30,               // taille d'une case en pixels (rows × cell ≤ 672, cols × cell ≤ 440)
      minFont: 15,            // taille de police minimale visée sur les pièces (px) : fixe la longueur des barres
      maxFont: 20,            // taille de police maximale sur les pièces
      maxBar: 7,              // longueur maximale d'une barre-réponse (cases)
      buildEvery: 3,          // un bloc de construction (sans mot) toutes les N questions (0 = jamais)
      questionsPerGame: 30,   // la partie s'arrête après ce nombre de questions (0 = illimité)
      startInterval: 1400,    // ms entre deux pas de chute au niveau 1 (plus grand = plus lent)
      speedFactor: 0.92,      // multiplicateur de l'intervalle à chaque niveau
      minInterval: 250,
      correctPerLevel: 5,     // bonnes réponses pour passer au niveau suivant
      softDropFactor: 10,     // ▼ fait tomber la brique N fois plus vite
      pointsCorrect: 100,     // × niveau
      pointsWrong: -50,
      dropBonusPerRow: 3,     // bonus par case quand on lâche la pièce (B)
      streakBonus: 25,        // bonus par bonne réponse d'affilée à partir de 3 (plafonné)
      pureLineBonus: 150,     // bonus par ligne effacée sans aucune pierre
      feedbackMs: 1100,       // durée de l'affichage « juste »
      feedbackWrongMs: 3200,  // durée de l'affichage « faux » (le temps de lire l'explication ; A ou B pour passer)
      retryOnWrong: true,     // après une erreur, la même question revient une fois (sans la mauvaise réponse)
      retryFactor: 0.5,       // points d'une bonne réponse à la nouvelle tentative (× points normaux)
      repeatDelay: 170,       // répétition automatique ◀ ▶ (ms)
      repeatRate: 55
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
