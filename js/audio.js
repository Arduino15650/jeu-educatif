/*
 * Mots Chute Libre — petits sons synthétisés (aucun fichier audio nécessaire).
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var ctx = null;
  var muted = false;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  VB.Sound = {
    unlock: ensure,
    toggle: function () { muted = !muted; return muted; },
    move: function () { tone(220, 0.04, 'square', 0.03); },
    cycle: function () { tone(660, 0.05, 'triangle', 0.06); },
    select: function () { tone(520, 0.06, 'triangle', 0.06); tone(780, 0.08, 'triangle', 0.05, 0.05); },
    back: function () { tone(330, 0.08, 'triangle', 0.05); },
    land: function () { tone(110, 0.08, 'sine', 0.1); },
    correct: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, 'square', 0.05, i * 0.07); }); },
    wrong: function () { tone(150, 0.25, 'sawtooth', 0.06); tone(110, 0.3, 'sawtooth', 0.05, 0.12); },
    combo: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.1, 'triangle', 0.06, i * 0.05); }); },
    levelUp: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.1, 'square', 0.05, i * 0.06); }); },
    over: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.07, i * 0.18); }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
