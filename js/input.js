/*
 * M Chute Libre — entrées : clavier (borne d'arcade) et manette.
 * Tout est converti en actions : left, right, up, down, a, b, start, mute.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var CFG = VB.CONFIG;

  var keyToAction = {};
  Object.keys(CFG.CONTROLS).forEach(function (action) {
    CFG.CONTROLS[action].forEach(function (code) { keyToAction[code] = action; });
  });

  var held = {};        // action -> nombre de sources qui la maintiennent
  var listeners = [];
  var padPrev = {};

  function press(action) {
    for (var i = listeners.length - 1; i >= 0; i--) {
      if (listeners[i](action) === true) break; // un écouteur peut consommer l'action
    }
  }

  root.addEventListener('keydown', function (e) {
    var action = keyToAction[e.code];
    if (!action) return;
    e.preventDefault();
    if (e.repeat) return;
    held[action] = true;
    if (VB.Sound) VB.Sound.unlock();
    press(action);
  });
  root.addEventListener('keyup', function (e) {
    var action = keyToAction[e.code];
    if (!action) return;
    e.preventDefault();
    held[action] = false;
  });
  root.addEventListener('blur', function () { held = {}; });

  function pollGamepads() {
    var pads = root.navigator && root.navigator.getGamepads ? root.navigator.getGamepads() : [];
    var now = {};
    for (var i = 0; i < pads.length; i++) {
      var p = pads[i];
      if (!p) continue;
      var G = CFG.GAMEPAD;
      ['a', 'b', 'c', 'start', 'up', 'down', 'left', 'right'].forEach(function (action) {
        (G[action] || []).forEach(function (bi) {
          if (p.buttons[bi] && p.buttons[bi].pressed) now[action] = true;
        });
      });
      var ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (ax < -G.axisThreshold) now.left = true;
      if (ax > G.axisThreshold) now.right = true;
      if (ay < -G.axisThreshold) now.up = true;
      if (ay > G.axisThreshold) now.down = true;
    }
    Object.keys(now).forEach(function (a) { if (!padPrev[a]) press(a); });
    // Une manette sert : on affiche les noms des boutons (A, B, C, START) plutôt que les touches du clavier.
    if (Object.keys(now).length && VB.I18n && VB.I18n.mode !== 'borne') VB.I18n.setMode('borne');
    ['a', 'b', 'c', 'start', 'up', 'down', 'left', 'right'].forEach(function (a) {
      if (padPrev[a] && !now[a]) held['pad_' + a] = false;
      if (now[a]) held['pad_' + a] = true;
    });
    padPrev = now;
  }

  function loop() {
    pollGamepads();
    root.requestAnimationFrame(loop);
  }
  if (root.requestAnimationFrame) root.requestAnimationFrame(loop);

  VB.Input = {
    // Ajoute un écouteur d'actions ; renvoie une fonction pour le retirer.
    on: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (l) { return l !== fn; }); };
    },
    isHeld: function (action) { return !!(held[action] || held['pad_' + action]); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
