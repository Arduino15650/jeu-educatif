/*
 * M Chute Libre — moteur de jeu (indépendant du thème).
 *
 * Des pièces de formes variées tombent sur le plateau. Chaque pièce porte une barre horizontale
 * (toujours lisible) qui affiche une des réponses proposées, plus quelques blocs accrochés.
 * Le joueur change la réponse (▲ / A), tourne la pièce (C), la déplace (◀ ▶) et la pose (▼ / B).
 *   - bonne réponse : points ; la pièce se pose en couleur ;
 *   - mauvaise réponse : points perdus ; la pièce se pose en pierre grise.
 * Comme dans les jeux de blocs classiques, une ligne pleine disparaît et rapporte des points
 * (bonus « ligne pure » si elle ne contient aucune pierre).
 * La partie s'arrête quand la pile atteint le haut ou après N questions.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var G = VB.CONFIG.GAME;
  var t = function (k, v) { return VB.I18n.t(k, v); };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /*
   * Pièces-réponses : une barre de texte de w cases (0..w-1, 0), toujours lisible, plus des blocs de
   * construction accrochés (dx, dy) ; dy < 0 au-dessus de la barre, dy > 0 en dessous.
   * La largeur w de la barre dépend du mot le plus long (cases plus petites = barres plus courtes).
   * Les formes sont décrites pour n'importe quelle largeur w (« m » = case du milieu, « e » = dernière case).
   */
  function answerShapes(w) {
    var m = Math.floor((w - 1) / 2), e = w - 1;
    return [
      { name: 'poutre', extra: [] },
      { name: 'équerre', extra: [[0, -1]] },
      { name: 'grue', extra: [[0, -1], [0, -2]] },
      { name: 'pignon', extra: [[m, -1]] },
      { name: 'cheminée', extra: [[m, -1], [m, -2]] },
      { name: 'créneau', extra: [[0, -1], [e, -1]] },
      { name: 'escalier', extra: [[e, -1], [e, -2], [e - 1, -2]] },
      { name: 'linteau', extra: [[0, -1], [1, -1]] },
      { name: 'contrefort', extra: [[e, 1]] }
    ];
  }

  /*
   * Blocs de construction (sans mot) : ils tombent entre deux questions et servent à boucher les trous
   * pour compléter des lignes. Quatre cases, formes classiques du genre, noms et couleurs propres au jeu.
   * « p » = pivot de rotation.
   */
  var BUILD_SHAPES = [
    { name: 'madrier', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], p: [1, 0] },
    { name: 'pavé', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], p: null },
    { name: 'tréteau', cells: [[0, 0], [1, 0], [2, 0], [1, -1]], p: [1, 0] },
    { name: 'équerre', cells: [[0, 0], [1, 0], [2, 0], [0, -1]], p: [1, 0] },
    { name: 'potence', cells: [[0, 0], [1, 0], [2, 0], [2, -1]], p: [1, 0] },
    { name: 'marche', cells: [[0, 0], [1, 0], [1, -1], [2, -1]], p: [1, 0] },
    { name: 'contremarche', cells: [[0, -1], [1, -1], [1, 0], [2, 0]], p: [1, 0] }
  ];
  var COLORS = ['gold', 'cyan', 'pink', 'green', 'orange', 'violet', 'blue'];
  var LINE_POINTS = [0, 100, 300, 500, 800];

  // Largeur de barre (en cases) pour que le mot le plus long tienne avec une police lisible.
  function barWidth(longest) {
    var px = longest * G.minFont * 0.6 + 14;
    return Math.max(2, Math.min(G.maxBar, Math.ceil(px / G.cell)));
  }

  function fontFor(text, w) {
    var avail = w * G.cell - 12;
    return Math.max(11, Math.min(G.maxFont, Math.floor(avail / (Math.max(text.length, 3) * 0.6))));
  }

  /*
   * Cases d'une pièce pour une rotation r (0 à 3 quarts de tour dans le sens des aiguilles d'une montre).
   * Pièce-réponse : les w premières cases sont la barre de texte ; p.mirror inverse la forme.
   * Bloc de construction : p.w = 0 et p.base donne les cases.
   */
  function shapeCells(p, r) {
    var out = [], px, py = 0;
    if (p.w) {
      for (var i = 0; i < p.w; i++) out.push([i, 0]);
      p.extra.forEach(function (c) { out.push([p.mirror ? p.w - 1 - c[0] : c[0], c[1]]); });
      px = Math.floor((p.w - 1) / 2);
    } else {
      out = p.base.map(function (c) { return [c[0], c[1]]; });
      if (!p.pivot) return out; // le pavé ne tourne pas
      px = p.pivot[0]; py = p.pivot[1];
    }
    for (var k = 0; k < r; k++) {
      out = out.map(function (c) { return [px - (c[1] - py), py + (c[0] - px)]; });
    }
    return out;
  }
  function barInfo(cells, w) {
    var bar = cells.slice(0, w);
    var minX = Math.min.apply(null, bar.map(function (c) { return c[0]; }));
    var minY = Math.min.apply(null, bar.map(function (c) { return c[1]; }));
    return { x: minX, y: minY, vertical: bar[0][0] === bar[w - 1][0] };
  }

  function Game(opts) {
    this.generator = opts.generator;
    this.onEnd = opts.onEnd;
    this.onPauseChange = opts.onPauseChange;
    this.cols = G.cols; this.rows = G.rows;
    this.grid = [];
    for (var r = 0; r < this.rows; r++) this.grid.push(new Array(this.cols).fill(null));
    this.stats = { score: 0, level: opts.startLevel || 1, good: 0, bad: 0, streak: 0, bestStreak: 0, count: 0, lines: 0, mistakes: [] };
    this.phase = 'idle';
    this.acc = 0;
    this.last = 0;
    this.repeat = { dir: 0, t: 0 };
    this.el = {
      board: $('board'), stones: $('stones'), brick: $('brick'), ghost: $('ghost'), fx: $('fx'),
      prompt: $('prompt'), choices: $('choices'), feedback: $('feedback'),
      score: $('hud-score'), level: $('hud-level'), streak: $('hud-streak'),
      good: $('hud-good'), bad: $('hud-bad'), count: $('hud-count'), lines: $('hud-lines')
    };
    this.el.board.style.setProperty('--cols', this.cols);
    this.el.board.style.setProperty('--rows', this.rows);
    this.el.board.style.setProperty('--cell', G.cell + 'px');
    this.el.feedback.className = '';
    this.el.fx.innerHTML = '';
    this._tick = this.tick.bind(this);
  }

  Game.prototype.start = function () {
    this.renderStones();
    this.nextPiece();
    this.updateHud();
    this.last = performance.now();
    this.running = true;
    root.requestAnimationFrame(this._tick);
  };

  Game.prototype.destroy = function () { this.running = false; };

  Game.prototype.interval = function () {
    return Math.max(G.minInterval, G.startInterval * Math.pow(G.speedFactor, this.stats.level - 1));
  };

  // ---------- Pièces ----------

  Game.prototype.cells = function (p, x, y, r) {
    return shapeCells(p, r).map(function (c) { return [x + c[0], y + c[1]]; });
  };

  Game.prototype.collides = function (x, y, o) {
    var cs = this.cells(this.piece, x, y, o === undefined ? this.piece.o : o);
    for (var i = 0; i < cs.length; i++) {
      var cx = cs[i][0], cy = cs[i][1];
      if (cx < 0 || cx >= this.cols || cy >= this.rows) return true;
      if (cy >= 0 && this.grid[cy][cx]) return true;
    }
    return false;
  };

  // Pièce suivante : en général une question, parfois un bloc de construction (voir G.buildEvery).
  Game.prototype.nextPiece = function () {
    this.sinceBuild = (this.sinceBuild || 0) + 1;
    if (G.buildEvery && this.stats.count > 0 && this.sinceBuild > G.buildEvery) {
      this.sinceBuild = 0;
      this.spawnBuild();
    } else {
      this.nextQuestion();
    }
  };

  Game.prototype.nextQuestion = function () {
    this.q = this.generator.next();
    var longest = this.q.choices.reduce(function (m, c) { return Math.max(m, c.length); }, 0);
    var w = barWidth(longest);
    var shapes = answerShapes(w);
    var shapeIdx = Math.random() < 0.2 ? 0 : Math.floor(Math.random() * shapes.length);
    var shape = shapes[shapeIdx];
    var idx = Math.floor(Math.random() * this.q.choices.length);
    if (idx === this.q.correctIndex && Math.random() < 0.75) idx = (idx + 1) % this.q.choices.length;
    this.spawn({
      w: w, extra: shape.extra, o: 0, mirror: Math.random() < 0.5,
      color: COLORS[(shapeIdx + w) % COLORS.length], choice: idx, dropBonus: 0
    });
  };

  Game.prototype.spawnBuild = function () {
    var i = Math.floor(Math.random() * BUILD_SHAPES.length), b = BUILD_SHAPES[i];
    this.spawn({ w: 0, build: true, base: b.cells, pivot: b.p, o: 0, color: COLORS[i % COLORS.length], dropBonus: 0 });
  };

  Game.prototype.spawn = function (p) {
    this.piece = p;
    var cs = shapeCells(p, 0);
    var minX = Math.min.apply(null, cs.map(function (c) { return c[0]; }));
    var maxX = Math.max.apply(null, cs.map(function (c) { return c[0]; }));
    var minDy = Math.min.apply(null, cs.map(function (c) { return c[1]; }));
    p.x = Math.floor((this.cols - (maxX - minX + 1)) / 2) - minX;
    p.y = -minDy;
    if (this.collides(p.x, p.y)) { this.renderBrick(true); this.finish('lose'); return; }
    this.acc = 0;
    this.phase = 'falling';
    this.renderPrompt();
    this.renderBrick(true);
  };

  Game.prototype.landingY = function () {
    var y = this.piece.y;
    while (!this.collides(this.piece.x, y + 1)) y++;
    return y;
  };

  Game.prototype.move = function (dx) {
    if (this.phase !== 'falling') return;
    if (!this.collides(this.piece.x + dx, this.piece.y)) {
      this.piece.x += dx;
      VB.Sound.move();
      this.renderBrick();
    }
  };

  // Quart de tour dans le sens des aiguilles d'une montre (dir = 1) ou dans l'autre sens (dir = -1).
  // Si la pièce touche un mur ou un bloc, on essaie de la décaler un peu (« wall kick »).
  Game.prototype.rotate = function (dir) {
    if (this.phase !== 'falling') return;
    var p = this.piece;
    var r = (p.o + (dir || 1) + 4) % 4;
    var kicks = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1], [-1, -1], [1, -1]];
    for (var j = 0; j < kicks.length; j++) {
      if (!this.collides(p.x + kicks[j][0], p.y + kicks[j][1], r)) {
        p.x += kicks[j][0]; p.y += kicks[j][1]; p.o = r;
        VB.Sound.cycle();
        this.renderBrick();
        return;
      }
    }
  };

  Game.prototype.cycle = function (dir) {
    if (this.phase !== 'falling') return;
    if (this.piece.build) { this.rotate(dir); return; } // pas de réponse sur un bloc : A tourne la pièce
    var n = this.q.choices.length;
    this.piece.choice = (this.piece.choice + dir + n) % n;
    VB.Sound.cycle();
    this.renderBrick();
    this.renderChoices();
    // Lecteurs d'écran : annonce la réponse affichée sur la pièce.
    var sr = $('sr-answer');
    if (sr) sr.textContent = this.q.choices[this.piece.choice];
  };

  Game.prototype.step = function () {
    if (this.collides(this.piece.x, this.piece.y + 1)) { this.lock(); return; }
    this.piece.y++;
    this.renderBrick();
  };

  Game.prototype.hardDrop = function () {
    if (this.phase !== 'falling') return;
    var ly = this.landingY();
    this.piece.dropBonus = (ly - this.piece.y) * G.dropBonusPerRow;
    this.piece.y = ly;
    this.renderBrick();
    this.lock();
  };

  // ---------- Résolution ----------

  Game.prototype.lock = function () {
    if (this.piece.build) { this.lockBuild(); return; }
    var p = this.piece, q = this.q, s = this.stats, self = this;
    var given = q.choices[p.choice];
    var ok = p.choice === q.correctIndex;
    this.phase = 'feedback';
    this.feedbackStart = performance.now();
    VB.Sound.land();

    // La pièce se pose : en couleur si c'est juste, en pierre si c'est faux.
    var overflow = false;
    var placed = this.cells(p, p.x, p.y, p.o);
    var bar = barInfo(placed, p.w);
    placed.forEach(function (c) {
      if (c[1] < 0) { overflow = true; return; }
      var anchor = c[0] === bar.x && c[1] === bar.y;
      self.grid[c[1]][c[0]] = {
        kind: ok ? 'block' : 'stone', color: p.color,
        text: anchor ? given : '', tw: p.w, vertical: bar.vertical
      };
    });

    var gained = 0, extra = '';
    if (ok) {
      s.good++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
      gained = G.pointsCorrect * s.level + p.dropBonus;
      if (s.streak >= 3) gained += G.streakBonus * Math.min(s.streak - 2, 5);
      this.burst(p.x + p.w / 2 - 0.5, p.y, 'gold', 12);
      VB.Sound.correct();
    } else {
      s.bad++; s.streak = 0;
      s.mistakes.push({
        prompt: q.prompt, given: given, givenFull: q.format ? q.format(given) : given,
        solution: q.solution, explanation: q.explanation
      });
      VB.Sound.wrong();
      this.el.board.classList.add('shake');
      var board = this.el.board;
      setTimeout(function () { board.classList.remove('shake'); }, 400);
    }

    var lines = this.findLines();
    gained += lines.points;
    extra = lines.html;

    if (ok && s.good % G.correctPerLevel === 0) {
      s.level++;
      extra += '<div class="fb-extra">' + t('levelUp', { n: s.level }) + '</div>';
      VB.Sound.levelUp();
    }

    if (ok) s.score += gained;
    else s.score = Math.max(0, s.score + G.pointsWrong + gained);

    var shownPts = ok ? gained : G.pointsWrong + gained;
    this.el.feedback.innerHTML =
      '<div class="fb-title">' + t(ok ? 'good' : 'bad') + '</div>' +
      '<div class="fb-answer">' + esc(q.solution) + '</div>' +
      '<div class="fb-points' + (shownPts < 0 ? ' minus' : '') + '">' + (shownPts > 0 ? '+' : '') + shownPts + '</div>' + extra;
    this.el.feedback.className = 'show ' + (ok ? 'good' : 'bad');
    s.count++;
    this.el.brick.style.display = 'none';
    this.el.ghost.innerHTML = '';
    this.renderStones();
    this.renderChoices(true);
    this.updateHud();
    if (overflow) this.toppedOut = true;
  };

  // Lignes pleines : points + message ; elles disparaissent à la fin du retour « juste / faux ».
  Game.prototype.findLines = function () {
    var s = this.stats, self = this, full = [];
    for (var r = 0; r < this.rows; r++) if (this.grid[r].every(Boolean)) full.push(r);
    if (!full.length) return { n: 0, points: 0, html: '' };
    var pure = full.filter(function (row) { return self.grid[row].every(function (c) { return c.kind === 'block'; }); }).length;
    var linePts = LINE_POINTS[Math.min(full.length, 4)] * s.level + pure * G.pureLineBonus;
    s.lines += full.length;
    this.flashRows = full;
    VB.Sound.combo();
    return {
      n: full.length, points: linePts,
      html: '<div class="fb-extra">' + t(full.length > 1 ? 'linesCleared' : 'lineCleared', { n: full.length }) +
        ' +' + linePts + (pure ? ' · ' + t('pureLine') : '') + '</div>'
    };
  };

  // Bloc de construction posé : pas de question, seulement les lignes éventuelles.
  Game.prototype.lockBuild = function () {
    var p = this.piece, s = this.stats, self = this, overflow = false;
    VB.Sound.land();
    this.cells(p, p.x, p.y, p.o).forEach(function (c) {
      if (c[1] < 0) { overflow = true; return; }
      self.grid[c[1]][c[0]] = { kind: 'block', build: true, color: p.color, text: '' };
    });
    if (overflow) this.toppedOut = true;
    this.el.brick.style.display = 'none';
    this.el.ghost.innerHTML = '';
    var lines = this.findLines();
    if (!lines.n) { this.renderStones(); this.endFeedback(); return; }
    s.score += lines.points + p.dropBonus;
    this.burst(p.x, p.y, 'gold', 10);
    this.phase = 'feedback';
    this.feedbackStart = performance.now();
    this.el.feedback.innerHTML = '<div class="fb-title">' + t('buildTitle') + '</div>' +
      '<div class="fb-points">+' + (lines.points + p.dropBonus) + '</div>' + lines.html;
    this.el.feedback.className = 'show good';
    this.renderStones();
    this.updateHud();
  };

  Game.prototype.clearLines = function () {
    var rows = this.flashRows || [];
    this.flashRows = null;
    if (!rows.length) return;
    var self = this;
    rows.forEach(function (r) { for (var c = 0; c < self.cols; c++) self.burst(c, r, self.grid[r][c].kind === 'block' ? 'gold' : 'stone', 1); });
    this.grid = this.grid.filter(function (row, i) { return rows.indexOf(i) < 0; });
    while (this.grid.length < this.rows) this.grid.unshift(new Array(this.cols).fill(null));
  };

  Game.prototype.endFeedback = function () {
    this.el.feedback.className = '';
    this.clearLines();
    this.renderStones();
    if (this.toppedOut) { this.finish('lose'); return; }
    if (G.questionsPerGame && this.stats.count >= G.questionsPerGame) { this.finish('win'); return; }
    this.nextPiece();
    this.updateHud();
  };

  Game.prototype.finish = function (reason) {
    this.phase = 'over';
    this.running = false;
    VB.Sound.over();
    var s = this.stats, self = this;
    setTimeout(function () {
      self.onEnd({
        reason: reason, score: s.score, good: s.good, bad: s.bad, level: s.level, lines: s.lines,
        bestStreak: s.bestStreak, count: s.count, mistakes: s.mistakes
      });
    }, reason === 'lose' ? 900 : 300);
  };

  // ---------- Pause ----------

  Game.prototype.pause = function () {
    if (this.phase !== 'falling' && this.phase !== 'feedback') return;
    this.prevPhase = this.phase;
    this.phase = 'paused';
    this.pausedAt = performance.now();
    if (this.onPauseChange) this.onPauseChange(true);
  };

  Game.prototype.resume = function () {
    if (this.phase !== 'paused') return;
    this.phase = this.prevPhase;
    if (this.feedbackStart) this.feedbackStart += performance.now() - this.pausedAt;
    this.last = performance.now();
    if (this.onPauseChange) this.onPauseChange(false);
  };

  // ---------- Entrées ----------

  Game.prototype.handle = function (action) {
    if (this.phase === 'paused') return false;
    if (this.phase === 'feedback') {
      if ((action === 'a' || action === 'b') && performance.now() - this.feedbackStart > 350) this.endFeedback();
      if (action === 'start') this.pause();
      return true;
    }
    if (this.phase !== 'falling') return false;
    switch (action) {
      case 'left': this.move(-1); this.repeat = { dir: -1, t: -G.repeatDelay }; break;
      case 'right': this.move(1); this.repeat = { dir: 1, t: -G.repeatDelay }; break;
      case 'up': case 'a': this.cycle(1); break;
      case 'c': this.rotate(1); break;
      case 'down': this.step(); this.acc = 0; break;
      case 'b': this.hardDrop(); break;
      case 'start': this.pause(); break;
      default: return false;
    }
    return true;
  };

  Game.prototype.tick = function (now) {
    if (!this.running) return;
    var dt = Math.min(100, now - this.last);
    this.last = now;
    if (this.phase === 'falling') {
      var dir = VB.Input.isHeld('left') ? -1 : VB.Input.isHeld('right') ? 1 : 0;
      if (dir && dir === this.repeat.dir) {
        this.repeat.t += dt;
        while (this.repeat.t >= G.repeatRate && this.phase === 'falling') { this.repeat.t -= G.repeatRate; this.move(dir); }
      } else {
        this.repeat = { dir: dir, t: -G.repeatDelay };
      }
      var iv = this.interval();
      if (VB.Input.isHeld('down')) iv = Math.min(iv, Math.max(30, iv / G.softDropFactor));
      this.acc += dt;
      while (this.acc >= iv && this.phase === 'falling') { this.acc -= iv; this.step(); }
    } else if (this.phase === 'feedback') {
      if (now - this.feedbackStart >= G.feedbackMs) this.endFeedback();
    }
    if (this.running) root.requestAnimationFrame(this._tick);
  };

  // ---------- Rendu ----------

  Game.prototype.renderPrompt = function () {
    var card = document.querySelector('.choices-card');
    if (card) card.classList.toggle('is-build', !!this.piece.build);
    if (this.piece.build) {
      this.el.prompt.innerHTML = '<div class="prompt-row build-note"><span class="prompt-label">' + esc(t('buildLabel')) + '</span>' +
        '<span class="prompt-text question">' + esc(t('buildText')) + '</span></div>';
      this.el.choices.innerHTML = '';
      return;
    }
    this.el.prompt.innerHTML = this.q.prompt.map(function (p) {
      return '<div class="prompt-row"><span class="prompt-label">' + esc(p.label) + '</span>' +
        '<span class="prompt-text' + (p.cls ? ' ' + p.cls : '') + '">' + esc(p.text) + '</span></div>';
    }).join('');
    this.renderChoices();
  };

  Game.prototype.renderChoices = function (reveal) {
    var p = this.piece, q = this.q;
    if (p.build) return;
    this.el.choices.innerHTML = q.choices.map(function (c, i) {
      var cls = i === p.choice ? 'current' : '';
      if (reveal && i === q.correctIndex) cls += ' right';
      if (reveal && i === p.choice && i !== q.correctIndex) cls += ' wrong';
      return '<li class="' + cls + '">' + esc(c) + '</li>';
    }).join('');
  };

  function pieceHTML(p, cells, withText, text) {
    var x0 = p.x, y0 = p.y, html = '';
    cells.forEach(function (c, i) {
      if (i < p.w) return;
      html += '<div class="pc' + (p.build ? ' build' : '') + '" style="--dx:' + (c[0] - x0) + ';--dy:' + (c[1] - y0) + '"></div>';
    });
    if (!p.w) return html;
    var b = barInfo(cells, p.w);
    html += '<div class="pc bar' + (b.vertical ? ' vertical' : '') + '" style="--dx:' + (b.x - x0) + ';--dy:' + (b.y - y0) + ';--w:' + p.w + '">' +
      (withText ? '<span style="font-size:' + fontFor(text, p.w) + 'px">' + esc(text) + '</span>' : '') + '</div>';
    return html;
  }

  Game.prototype.renderBrick = function (instant) {
    var p = this.piece, el = this.el.brick;
    var text = p.build ? '' : this.q.choices[p.choice];
    if (instant) el.style.transition = 'none';
    el.className = 'piece c-' + p.color;
    el.style.setProperty('--x', p.x);
    el.style.setProperty('--y', p.y);
    el.innerHTML = pieceHTML(p, this.cells(p, p.x, p.y, p.o), true, text);
    el.style.display = 'block';
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
    var g = this.el.ghost, ly = this.landingY();
    g.style.setProperty('--x', p.x);
    g.style.setProperty('--y', ly);
    g.innerHTML = pieceHTML({ x: p.x, y: ly, w: p.w, build: p.build }, this.cells(p, p.x, ly, p.o), false);
  };

  Game.prototype.renderStones = function () {
    var html = '';
    for (var r = 0; r < this.rows; r++) {
      var flash = this.flashRows && this.flashRows.indexOf(r) >= 0 ? ' flash' : '';
      for (var c = 0; c < this.cols; c++) {
        var s = this.grid[r][c];
        if (!s) continue;
        html += '<div class="cell ' + (s.kind === 'stone' ? 'stone' : 'block c-' + s.color) + (s.build ? ' build' : '') + flash + '" style="--x:' + c + ';--y:' + r + '"></div>';
      }
      for (var k = 0; k < this.cols; k++) {
        var cell = this.grid[r][k];
        if (cell && cell.text) {
          html += '<div class="cell-text ' + cell.kind + (cell.vertical ? ' vertical' : '') + '" style="--x:' + k + ';--y:' + r + ';--w:' + cell.tw + ';font-size:' + Math.min(15, fontFor(cell.text, cell.tw)) + 'px">' + esc(cell.text) + '</div>';
        }
      }
    }
    this.el.stones.innerHTML = html;
  };

  Game.prototype.burst = function (cx, cy, kind, n) {
    if (document.body.classList.contains('lite')) n = Math.ceil(n / 3);
    var fx = this.el.fx;
    n = n || 6;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('div');
      p.className = 'particle ' + kind;
      var ang = Math.random() * Math.PI * 2, dist = 30 + Math.random() * 90;
      p.style.setProperty('--x', cx + 0.5);
      p.style.setProperty('--y', cy + 0.5);
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', Math.sin(ang) * dist - 30 + 'px');
      fx.appendChild(p);
      setTimeout(function (el) { return function () { el.remove(); }; }(p), 800);
    }
  };

  Game.prototype.updateHud = function () {
    var s = this.stats;
    this.el.score.textContent = s.score;
    this.el.level.textContent = s.level;
    this.el.streak.textContent = s.streak;
    this.el.good.textContent = s.good;
    this.el.bad.textContent = s.bad;
    if (this.el.lines) this.el.lines.textContent = s.lines;
    var total = G.questionsPerGame;
    this.el.count.textContent = Math.min(s.count + (this.phase === 'falling' && !(this.piece && this.piece.build) ? 1 : 0), total || Infinity) + (total ? ' / ' + total : '');
  };

  VB.Game = Game;
  VB.Game.answerShapes = answerShapes;
  VB.Game.BUILD_SHAPES = BUILD_SHAPES;
  VB.Game.shapeCells = shapeCells;
  VB.Game.barWidth = barWidth;
})(typeof window !== 'undefined' ? window : globalThis);
