/*
 * Tests du moteur de jeu (js/game.js) : collisions, rotations, déplacements, limites du plateau,
 * empilement, lignes, victoire / défaite, nouvelle tentative, colonnes de l'activité « classer ».
 * Le moteur tourne ici sans navigateur (faux document minimal) : seule la logique est testée.
 * Lancer : node tests/test-moteur.js
 */
'use strict';
globalThis.window = globalThis;

// ---------- Faux navigateur ----------
function fakeEl() {
  var cls = {};
  return {
    style: { setProperty: function () {}, removeProperty: function () {} },
    classList: {
      add: function (c) { cls[c] = true; }, remove: function (c) { delete cls[c]; },
      toggle: function (c, on) { if (on === undefined ? !cls[c] : on) cls[c] = true; else delete cls[c]; },
      contains: function (c) { return !!cls[c]; }
    },
    innerHTML: '', className: '', textContent: '', children: [], offsetWidth: 0,
    appendChild: function () {}, remove: function () {}
  };
}
var els = {};
globalThis.document = {
  getElementById: function (id) { return els[id] || (els[id] = fakeEl()); },
  querySelector: function () { return null; },
  createElement: function () { return fakeEl(); },
  body: fakeEl()
};
globalThis.performance = { now: function () { return 1e6; } };
globalThis.requestAnimationFrame = function () {};
var later = [];
globalThis.setTimeout = function (f) { later.push(f); };

require('../js/config.js');
require('../js/i18n.js');
var VB = globalThis.VB;
VB.Sound = new Proxy({}, { get: function () { return function () {}; } });
VB.Input = { isHeld: function () { return false; } };
require('../data/contenu.js');
require('../js/content.js');
require('../js/themes/registry.js');
require('../js/themes/activites.js');
require('../js/themes/quiz.js');
require('../js/game.js');

var G = VB.CONFIG.GAME;
var fails = 0, checks = 0;
function ok(cond, label) { checks++; if (!cond) { fails++; console.log('ÉCHEC  ' + label); } }

// Générateur de test : questions fixes, réponse juste = « bon ».
function fixedGen(make) { return { next: make || function () { return { prompt: [], choices: ['bon', 'faux1', 'faux2', 'faux3'], correctIndex: 0, answer: 'bon', solution: 'bon', explanation: ['règle'] }; } }; }
function newGame(gen, opts) {
  var ended = null;
  var g = new VB.Game({ generator: gen || fixedGen(), startLevel: 1, onEnd: function (r) { ended = r; } });
  G.buildEvery = (opts && opts.build) || 0;
  g.start();
  g.ended = function () { later.splice(0).forEach(function (f) { f(); }); return ended; };
  return g;
}
function filled(g) { var n = 0; g.grid.forEach(function (r) { r.forEach(function (c) { if (c) n++; }); }); return n; }
function inside(g) {
  return g.cells(g.piece, g.piece.x, g.piece.y, g.piece.o).every(function (c) { return c[0] >= 0 && c[0] < g.cols && c[1] < g.rows; });
}

// ---------- Formes ----------
VB.Game.BUILD_SHAPES.forEach(function (b) {
  var p = { w: 0, base: b.cells, pivot: b.p };
  for (var r = 0; r < 4; r++) {
    var cs = VB.Game.shapeCells(p, r);
    // Rotation : même nombre de cases, toutes différentes, toujours reliées entre elles.
    var key = cs.map(function (c) { return c[0] + ',' + c[1]; });
    ok(cs.length === 4 && new Set(key).size === 4, b.name + ' rotation ' + r + ' : 4 cases distinctes');
    var seen = [key[0]], todo = [cs[0]];
    while (todo.length) {
      var c = todo.pop();
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var k = (c[0] + d[0]) + ',' + (c[1] + d[1]);
        if (key.indexOf(k) >= 0 && seen.indexOf(k) < 0) { seen.push(k); todo.push([c[0] + d[0], c[1] + d[1]]); }
      });
    }
    ok(seen.length === 4, b.name + ' rotation ' + r + ' : cases solidaires');
  }
  // Quatre quarts de tour ramènent la forme de départ.
  ok(JSON.stringify(VB.Game.shapeCells(p, 4)) === JSON.stringify(VB.Game.shapeCells(p, 0)), b.name + ' : 4 quarts de tour = départ');
});
[2, 4, 7].forEach(function (w) {
  VB.Game.answerShapes(w).forEach(function (s) {
    var p = { w: w, extra: s.extra };
    for (var r = 0; r < 4; r++) {
      var cs = VB.Game.shapeCells(p, r);
      var key = cs.map(function (c) { return c[0] + ',' + c[1]; });
      ok(new Set(key).size === cs.length, 'pièce ' + s.name + ' (' + w + ') rotation ' + r + ' : pas de case en double');
    }
  });
});

// ---------- Apparition, déplacements, limites ----------
var g = newGame();
ok(g.phase === 'falling' && inside(g), 'la pièce apparaît dans le plateau');
for (var i = 0; i < 30; i++) g.move(-1);
ok(inside(g) && g.cells(g.piece, g.piece.x, g.piece.y, g.piece.o).some(function (c) { return c[0] === 0; }), 'la pièce s’arrête au bord gauche');
for (i = 0; i < 30; i++) g.move(1);
ok(inside(g) && g.cells(g.piece, g.piece.x, g.piece.y, g.piece.o).some(function (c) { return c[0] === g.cols - 1; }), 'la pièce s’arrête au bord droit');
for (i = 0; i < 8; i++) { g.rotate(1); ok(inside(g) && !g.collides(g.piece.x, g.piece.y), 'rotation contre le mur : reste dans le plateau (' + i + ')'); }

// ---------- Pose, empilement, pièce verrouillée ----------
g = newGame();
var y0 = g.piece.y;
g.step();
ok(g.piece.y === y0 + 1, 'un pas de chute descend d’une case');
var land = g.landingY();
g.piece.choice = 0; // bonne réponse
g.hardDrop();
ok(g.phase === 'feedback', 'la pièce lâchée se pose');
var n1 = filled(g);
ok(n1 > 0, 'la pièce posée occupe des cases');
ok(g.grid[g.rows - 1].some(Boolean) || land < g.rows - 1, 'la pièce touche le fond ou une autre pièce');
ok(g.stats.good === 1 && g.stats.score > 0, 'bonne réponse : points gagnés');
var snapshot = JSON.stringify(g.grid);
g.move(1); g.rotate(1); g.hardDrop();
ok(JSON.stringify(g.grid) === snapshot, 'pendant le retour « juste / faux », plus rien ne bouge');
g.endFeedback();
ok(g.phase === 'falling', 'pièce suivante');
g.piece.choice = 0; g.hardDrop();
ok(filled(g) > n1, 'la 2e pièce s’empile');
ok(JSON.stringify(g.grid).length > snapshot.length, 'les pièces verrouillées restent en place');
// Aucune case de la pièce en cours ne traverse une case occupée.
g.endFeedback();
ok(!g.collides(g.piece.x, g.piece.y), 'la nouvelle pièce ne chevauche rien');
var ly = g.landingY();
ok(!g.collides(g.piece.x, ly) && g.collides(g.piece.x, ly + 1), 'point de chute : libre, et bloqué juste dessous');

// ---------- Lignes ----------
g = newGame();
for (var c = 0; c < g.cols; c++) if (c < g.cols - 2) g.grid[g.rows - 1][c] = { kind: 'block', color: 'gold' };
g.grid[g.rows - 2][0] = { kind: 'stone', color: 'gold' };
g.piece = { w: 0, build: true, base: [[0, 0], [1, 0]], pivot: null, o: 0, x: g.cols - 2, y: g.rows - 1, dropBonus: 0 };
g.lock();
ok(g.flashRows && g.flashRows.length === 1, 'une ligne pleine est repérée');
g.endFeedback();
ok(g.grid[g.rows - 1][0] && g.grid[g.rows - 1][0].kind === 'stone', 'après effacement, la ligne du dessus descend');
ok(g.stats.lines === 1, 'compteur de lignes');

// ---------- Mauvaise réponse : explication, nouvelle tentative, suivi ----------
g = newGame();
G.retryOnWrong = true;
g.piece.choice = 2; // « faux2 »
g.hardDrop();
ok(g.stats.bad === 1 && g.stats.mistakes.length === 1, 'erreur enregistrée');
ok(/règle/.test(els.feedback.innerHTML), 'l’explication est affichée');
ok(!/fb-answer/.test(els.feedback.innerHTML), 'la bonne réponse n’est pas donnée avant la nouvelle tentative');
ok(g.grid.some(function (r) { return r.some(function (x) { return x && x.kind === 'stone'; }); }), 'mauvaise réponse : la pièce devient une pierre');
g.endFeedback();
ok(g.q.isRetry && g.q.choices.length === 3 && g.q.choices.indexOf('faux2') < 0, 'nouvelle tentative sans la réponse déjà essayée');
ok(g.q.choices[g.q.correctIndex] === 'bon', 'nouvelle tentative : bonne réponse conservée');
var before = g.stats.score;
g.piece.choice = g.q.correctIndex; g.hardDrop();
ok(g.stats.mistakes[0].fixed === true, 'erreur marquée « corrigée à la 2e tentative »');
ok(g.stats.score - before === Math.round(G.pointsCorrect * g.stats.level * G.retryFactor) + g.piece.dropBonus,
  'nouvelle tentative réussie : moitié des points');
g.endFeedback();
ok(!g.q.isRetry, 'après la nouvelle tentative, question suivante');
// Deuxième échec : la bonne réponse est donnée, pas de 3e essai.
g.piece.choice = 1; g.hardDrop(); g.endFeedback();
g.piece.choice = (g.q.correctIndex + 1) % g.q.choices.length; g.hardDrop();
ok(/fb-answer/.test(els.feedback.innerHTML), 'après le 2e échec, la bonne réponse est affichée');
ok(g.stats.mistakes[1].retryFailed === true && g.stats.mistakes.length === 2, '2e échec noté sur la même erreur');
g.endFeedback();
ok(!g.q.isRetry, 'pas de 3e tentative');

// ---------- Classer : la colonne où l'on pose le mot donne la réponse ----------
function zonesGen() {
  return fixedGen(function () {
    return { mode: 'zones', zones: ['nom', 'verbe', 'adjectif'], zoneAnswer: 2, prompt: [], choices: ['joli'], correctIndex: 0,
      answer: 'adjectif', solution: 'joli → adjectif', explanation: ['règle'], format: function (z) { return 'joli → ' + z; } };
  });
}
g = newGame(zonesGen());
var b = g.zoneBounds(3);
ok(b.join(',') === '0,5,9,14', 'colonnes : limites entières (0, 5, 9, 14)');
g.cycle(1);
ok(g.piece.choice === 0, 'classer : A ne change pas le mot');
for (i = 0; i < 20; i++) g.move(1);
g.hardDrop();
ok(g.givenZone === 2 && g.stats.good === 1, 'mot posé dans la colonne de droite : juste');
g.endFeedback();
for (i = 0; i < 20; i++) g.move(-1);
g.hardDrop();
ok(g.givenZone === 0 && g.stats.bad === 1, 'mot posé dans la colonne de gauche : faux');
ok(g.stats.mistakes[0].givenFull === 'joli → nom', 'erreur notée avec la colonne choisie');
g.endFeedback();
ok(g.q.isRetry && g.q.mode === 'zones', 'classer : nouvelle tentative avec le même mot');

// ---------- Victoire et défaite ----------
var keep = G.questionsPerGame;
G.questionsPerGame = 3;
g = newGame();
for (i = 0; i < 3; i++) { g.piece.choice = 0; g.hardDrop(); g.endFeedback(); }
var r = g.ended();
ok(r && r.reason === 'win' && r.count === 3, 'victoire après N questions');
G.questionsPerGame = 0;
g = newGame();
for (i = 0; i < 400 && g.phase !== 'over'; i++) { g.piece.choice = 0; g.hardDrop(); if (g.phase === 'feedback') g.endFeedback(); }
r = g.ended();
ok(r && r.reason === 'lose', 'défaite quand la pile atteint le haut');
ok(filled(g) > 0 && g.grid.every(function (row) { return row.length === g.cols; }), 'le plateau garde sa taille');
G.questionsPerGame = keep;

// ---------- Rapidité ----------
g = newGame();
var t0 = Date.now();
for (i = 0; i < 20000; i++) { g.collides(g.piece.x, g.piece.y + (i % 5)); g.landingY(); }
ok(Date.now() - t0 < 1500, '20 000 tests de collision en moins de 1,5 s (' + (Date.now() - t0) + ' ms)');

console.log((fails ? '✗ ' : '✓ ') + (checks - fails) + '/' + checks + ' vérifications du moteur réussies');
process.exit(fails ? 1 : 0);
