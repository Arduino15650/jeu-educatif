/*
 * Verbalanche — moteur de jeu (indépendant du thème).
 *
 * Une brique tombe sur le plateau. Elle affiche une des réponses proposées ;
 * le joueur la change (▲ / A), la déplace (◀ ▶) et la pose (▼ / B).
 *   - bonne réponse : points, la brique éclate et casse les pierres juste en dessous ;
 *     une série de bonnes réponses efface la ligne du bas (combo).
 *   - mauvaise réponse : points perdus, la brique devient une pierre.
 * La partie s'arrête quand la pile atteint le haut ou après N questions.
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var G = VB.CONFIG.GAME;
  var t = function (k, v) { return VB.I18n.t(k, v); };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function fontFor(text) {
    var n = text.length;
    if (n <= 7) return 28;
    if (n <= 10) return 24;
    if (n <= 13) return 20;
    if (n <= 16) return 17;
    return 15;
  }

  function Game(opts) {
    this.generator = opts.generator;
    this.onEnd = opts.onEnd;
    this.onPauseChange = opts.onPauseChange;
    this.cols = G.cols; this.rows = G.rows; this.w = G.brickWidth;
    this.grid = [];
    for (var r = 0; r < this.rows; r++) { this.grid.push(new Array(this.cols).fill(null)); }
    this.stats = { score: 0, level: opts.startLevel || 1, good: 0, bad: 0, streak: 0, bestStreak: 0, count: 0, mistakes: [] };
    this.phase = 'idle';
    this.acc = 0;
    this.last = 0;
    this.repeat = { dir: 0, t: 0 };
    this.el = {
      board: $('board'), stones: $('stones'), brick: $('brick'), ghost: $('ghost'), fx: $('fx'),
      prompt: $('prompt'), choices: $('choices'), feedback: $('feedback'),
      score: $('hud-score'), level: $('hud-level'), streak: $('hud-streak'),
      good: $('hud-good'), bad: $('hud-bad'), count: $('hud-count')
    };
    this.el.board.style.setProperty('--cols', this.cols);
    this.el.board.style.setProperty('--rows', this.rows);
    this.el.feedback.className = '';
    this.el.fx.innerHTML = '';
    this._tick = this.tick.bind(this);
  }

  Game.prototype.start = function () {
    this.renderStones();
    this.nextQuestion();
    this.updateHud();
    this.last = performance.now();
    this.running = true;
    root.requestAnimationFrame(this._tick);
  };

  Game.prototype.destroy = function () { this.running = false; };

  Game.prototype.interval = function () {
    return Math.max(G.minInterval, G.startInterval * Math.pow(G.speedFactor, this.stats.level - 1));
  };

  // ---------- Questions et briques ----------

  Game.prototype.nextQuestion = function () {
    this.q = this.generator.next();
    var x = Math.floor((this.cols - this.w) / 2);
    if (this.collides(x, 0)) { this.finish('lose'); return; }
    var idx = Math.floor(Math.random() * this.q.choices.length);
    if (idx === this.q.correctIndex && Math.random() < 0.75) idx = (idx + 1) % this.q.choices.length;
    this.brick = { x: x, y: 0, choice: idx, dropBonus: 0 };
    this.acc = 0;
    this.phase = 'falling';
    this.renderPrompt();
    this.renderBrick(true);
  };

  Game.prototype.collides = function (x, y) {
    if (x < 0 || x + this.w > this.cols || y >= this.rows) return true;
    for (var c = x; c < x + this.w; c++) if (this.grid[y][c]) return true;
    return false;
  };

  Game.prototype.landingY = function () {
    var y = this.brick.y;
    while (!this.collides(this.brick.x, y + 1)) y++;
    return y;
  };

  Game.prototype.move = function (dx) {
    if (this.phase !== 'falling') return;
    if (!this.collides(this.brick.x + dx, this.brick.y)) {
      this.brick.x += dx;
      VB.Sound.move();
      this.renderBrick();
    }
  };

  Game.prototype.cycle = function (dir) {
    if (this.phase !== 'falling') return;
    var n = this.q.choices.length;
    this.brick.choice = (this.brick.choice + dir + n) % n;
    VB.Sound.cycle();
    this.renderBrick();
    this.renderChoices();
  };

  Game.prototype.step = function () {
    if (this.collides(this.brick.x, this.brick.y + 1)) { this.lock(); return; }
    this.brick.y++;
    this.renderBrick();
  };

  Game.prototype.hardDrop = function () {
    if (this.phase !== 'falling') return;
    var ly = this.landingY();
    this.brick.dropBonus = (ly - this.brick.y) * G.dropBonusPerRow;
    this.brick.y = ly;
    this.renderBrick();
    this.lock();
  };

  // ---------- Résolution ----------

  Game.prototype.lock = function () {
    var b = this.brick, q = this.q, s = this.stats;
    var given = q.choices[b.choice];
    var ok = b.choice === q.correctIndex;
    this.phase = 'feedback';
    this.feedbackStart = performance.now();
    VB.Sound.land();

    var msg, cls, gained = 0, extra = '';
    if (ok) {
      s.good++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
      gained = G.pointsCorrect * s.level + b.dropBonus;
      // La brique casse les pierres juste en dessous d'elle.
      var below = b.y + 1;
      if (below < this.rows) {
        for (var c = b.x; c < b.x + this.w; c++) {
          if (this.grid[below][c]) { this.grid[below][c] = null; this.burst(c, below, 'stone'); }
        }
      }
      this.burst(b.x + this.w / 2 - 0.5, b.y, 'gold', 14);
      if (s.streak % G.streakForCombo === 0 && this.hasStones()) {
        this.clearBottomRow();
        gained += G.comboBonus;
        extra = '<div class="fb-extra">' + t('combo') + ' +' + G.comboBonus + '</div>';
        VB.Sound.combo();
      }
      if (s.good % G.correctPerLevel === 0) {
        s.level++;
        extra += '<div class="fb-extra">' + t('levelUp', { n: s.level }) + '</div>';
        VB.Sound.levelUp();
      }
      s.score += gained;
      VB.Sound.correct();
      msg = '<div class="fb-title">' + t('good') + '</div><div class="fb-answer">' + esc(q.solution) + '</div>' +
        '<div class="fb-points">+' + gained + '</div>' + extra;
      cls = 'good';
      this.el.brick.classList.add('shatter');
    } else {
      s.bad++; s.streak = 0;
      s.score = Math.max(0, s.score + G.pointsWrong);
      for (var k = b.x; k < b.x + this.w; k++) this.grid[b.y][k] = { text: k === b.x ? given : '' , w: this.w };
      s.mistakes.push({
        prompt: q.prompt, given: given, givenFull: q.format ? q.format(given) : given,
        solution: q.solution, explanation: q.explanation
      });
      VB.Sound.wrong();
      msg = '<div class="fb-title">' + t('bad') + '</div><div class="fb-answer">' + esc(q.solution) + '</div>' +
        '<div class="fb-points minus">' + G.pointsWrong + '</div>';
      cls = 'bad';
      this.el.brick.classList.add('petrify');
      this.el.board.classList.add('shake');
      var board = this.el.board;
      setTimeout(function () { board.classList.remove('shake'); }, 400);
    }
    s.count++;
    this.el.feedback.innerHTML = msg;
    this.el.feedback.className = 'show ' + cls;
    this.el.ghost.style.display = 'none';
    this.renderChoices(true);
    this.updateHud();
    var self = this;
    setTimeout(function () { self.renderStones(); }, ok ? 180 : 250);
  };

  Game.prototype.endFeedback = function () {
    this.el.feedback.className = '';
    this.el.brick.classList.remove('shatter', 'petrify');
    this.renderStones();
    if (G.questionsPerGame && this.stats.count >= G.questionsPerGame) { this.finish('win'); return; }
    this.nextQuestion();
    this.updateHud();
  };

  Game.prototype.hasStones = function () {
    for (var r = 0; r < this.rows; r++) for (var c = 0; c < this.cols; c++) if (this.grid[r][c]) return true;
    return false;
  };

  Game.prototype.clearBottomRow = function () {
    // Retire la ligne la plus basse qui contient des pierres, et fait descendre tout ce qui est au-dessus.
    var r = this.rows - 1;
    while (r >= 0 && !this.grid[r].some(Boolean)) r--;
    if (r < 0) return;
    for (var c = 0; c < this.cols; c++) if (this.grid[r][c]) this.burst(c, r, 'stone');
    this.grid.splice(r, 1);
    this.grid.unshift(new Array(this.cols).fill(null));
  };

  Game.prototype.finish = function (reason) {
    this.phase = 'over';
    this.running = false;
    VB.Sound.over();
    var s = this.stats;
    var self = this;
    setTimeout(function () {
      self.onEnd({
        reason: reason, score: s.score, good: s.good, bad: s.bad, level: s.level,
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
      // Répétition automatique gauche / droite.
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
    this.el.prompt.innerHTML = this.q.prompt.map(function (p) {
      return '<div class="prompt-row"><span class="prompt-label">' + esc(p.label) + '</span>' +
        '<span class="prompt-text">' + esc(p.text) + '</span></div>';
    }).join('');
    this.renderChoices();
  };

  Game.prototype.renderChoices = function (reveal) {
    var b = this.brick, q = this.q;
    this.el.choices.innerHTML = q.choices.map(function (c, i) {
      var cls = i === b.choice ? 'current' : '';
      if (reveal && i === q.correctIndex) cls += ' right';
      if (reveal && i === b.choice && i !== q.correctIndex) cls += ' wrong';
      return '<li class="' + cls + '">' + esc(c) + '</li>';
    }).join('');
  };

  Game.prototype.renderBrick = function (instant) {
    var b = this.brick, el = this.el.brick;
    var text = this.q.choices[b.choice];
    if (instant) { el.style.transition = 'none'; }
    el.style.setProperty('--x', b.x);
    el.style.setProperty('--y', b.y);
    el.style.setProperty('--w', this.w);
    var span = el.firstChild;
    span.textContent = text;
    span.style.fontSize = fontFor(text) + 'px';
    el.style.display = 'flex';
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
    // Fantôme : où la brique va tomber.
    var g = this.el.ghost;
    g.style.display = 'block';
    g.style.setProperty('--x', b.x);
    g.style.setProperty('--y', this.landingY());
    g.style.setProperty('--w', this.w);
  };

  Game.prototype.renderStones = function () {
    var html = '';
    for (var r = 0; r < this.rows; r++) {
      for (var c = 0; c < this.cols; c++) {
        var s = this.grid[r][c];
        if (!s) continue;
        html += '<div class="stone" style="--x:' + c + ';--y:' + r + '"></div>';
        if (s.text) html += '<div class="stone-text" style="--x:' + c + ';--y:' + r + ';--w:' + s.w + '">' + esc(s.text) + '</div>';
      }
    }
    this.el.stones.innerHTML = html;
    if (this.phase !== 'falling') this.el.brick.style.display = 'none';
  };

  Game.prototype.burst = function (cx, cy, kind, n) {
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
    var total = G.questionsPerGame;
    this.el.count.textContent = Math.min(s.count + (this.phase === 'falling' ? 1 : 0), total || Infinity) + (total ? ' / ' + total : '');
  };

  VB.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
