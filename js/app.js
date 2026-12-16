/*
 * M Chute Libre — enchaînement des écrans :
 * accueil → langue → thème → niveau → partie → score → révision des erreurs.
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var t = function (k, v) { return VB.I18n.t(k, v); };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var state = { screen: null, lang: 'fr', theme: null, level: null, game: null, result: null, menu: null, handler: null };

  // ---------- Mise à l'échelle 1280×720 ----------
  function fit() {
    var s = Math.min(root.innerWidth / 1280, root.innerHeight / 720);
    $('stage').style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  root.addEventListener('resize', fit);

  // ---------- Écrans ----------
  function show(id, handler) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.toggle('active', screens[i].id === 'screen-' + id);
    state.screen = id;
    state.handler = handler;
  }

  function bestKey() { return 'mcl.best.' + (state.theme ? state.theme.id : '') + '.' + (state.level || ''); }
  function readBest(key) { try { return parseInt(localStorage.getItem(key), 10) || 0; } catch (e) { return 0; } }
  function writeBest(key, v) { try { localStorage.setItem(key, String(v)); } catch (e) { /* stockage indisponible */ } }
  function overallBest() {
    var best = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mcl.best.') === 0) best = Math.max(best, readBest(k));
      }
    } catch (e) { /* ignore */ }
    return best;
  }

  // Version Windows installée : bouton « Quitter » sur l'accueil (absent dans un navigateur et sur le Pi).
  // Version Windows installée : numéro de version en bas de l'accueil.
  if (window.MCL_APP && window.MCL_APP.version && $('app-version')) {
    $('app-version').textContent = 'v' + window.MCL_APP.version;
    $('app-version').hidden = false;
  }
  if (window.MCL_APP && $('btn-quit')) {
    $('btn-quit').hidden = false;
    $('btn-quit').addEventListener('click', function () { window.MCL_APP.quitter(); });
  }

  function goHome() {
    VB.I18n.set(state.lang);
    var best = overallBest();
    $('home-best').textContent = best ? t('best', { score: best }) : '';
    show('home', function (a) {
      if (a === 'a' || a === 'start') { VB.Sound.select(); goLang(); }
    });
  }

  function menuScreen(id, menu) {
    state.menu = menu;
    show(id, function (a) { return menu.handle(a); });
  }

  function goLang() {
    var items = VB.I18n.LANGS.map(function (l) {
      return {
        icon: l.flag, label: l.label, className: 'lang-' + l.id,
        onSelect: function () { state.lang = l.id; VB.I18n.set(l.id); goTheme(); }
      };
    });
    var m = new VB.Menu($('menu-lang'), items, { cols: 2, onBack: goHome });
    m.focus(state.lang === 'en' ? 1 : 0, true);
    menuScreen('lang', m);
  }

  function goTheme() {
    VB.I18n.set(state.lang);
    var toast = $('theme-toast');
    toast.textContent = '';
    var items = VB.Themes.list(state.lang).map(function (th) {
      return {
        label: th.label, sub: th.description,
        badge: th.available ? '' : t('soon'),
        disabled: !th.available,
        onDisabled: function () {
          toast.textContent = t('soonToast');
          toast.classList.remove('pop'); void toast.offsetWidth; toast.classList.add('pop');
        },
        onSelect: function () { state.theme = th; goLevel(); }
      };
    });
    menuScreen('theme', new VB.Menu($('menu-theme'), items, { cols: 3, onBack: goLang }));
  }

  function goLevel() {
    var th = state.theme;
    if (!th.levels || !th.levels.length) { state.level = null; goGame(); return; }
    var items = th.levels.map(function (lv) {
      return { label: lv.label, sub: lv.description, onSelect: function () { state.level = lv.id; state.startLevel = lv.startLevel || 1; goGame(); } };
    });
    var m = new VB.Menu($('menu-level'), items, { cols: items.length, onBack: goTheme });
    var prev = th.levels.map(function (l) { return l.id; }).indexOf(state.level);
    if (prev >= 0) m.focus(prev, true);
    menuScreen('level', m);
  }

  function goGame() {
    if (state.game) state.game.destroy();
    var gen = state.theme.createGenerator({ level: state.level });
    var game = new VB.Game({
      generator: gen,
      startLevel: state.startLevel || 1,
      onEnd: function (result) { state.result = result; goOver(); },
      onPauseChange: function (paused) { if (paused) openPause(); else closePause(); }
    });
    state.game = game;
    VB.currentGame = game; // utile pour le débogage dans la console
    $('overlay-pause').classList.remove('show');
    $('overlay-ready').classList.add('show');
    $('stones').innerHTML = ''; $('brick').style.display = 'none'; $('ghost').innerHTML = '';
    $('prompt').innerHTML = ''; $('choices').innerHTML = ''; $('feedback').className = '';
    document.querySelector('.prompt-title').textContent = state.theme.panelTitle || t('conjugate');
    var started = false;
    show('game', function (a) {
      if (!started) {
        if (a === 'a' || a === 'start') {
          started = true;
          VB.Sound.select();
          $('overlay-ready').classList.remove('show');
          game.start();
        } else if (a === 'b') { VB.Sound.back(); goLevel(); }
        return true;
      }
      if (game.phase === 'paused') return state.menu ? state.menu.handle(a) : true;
      return game.handle(a);
    });
  }

  function openPause() {
    $('overlay-pause').classList.add('show');
    state.menu = new VB.Menu($('menu-pause'), [
      { label: t('resume'), onSelect: function () { state.game.resume(); } },
      { label: t('quit'), onSelect: function () { state.game.destroy(); $('overlay-pause').classList.remove('show'); goHome(); } }
    ], { cols: 1, onBack: function () { state.game.resume(); } });
  }
  function closePause() { $('overlay-pause').classList.remove('show'); state.menu = null; }

  function goOver() {
    var r = state.result;
    var key = bestKey();
    var prev = readBest(key);
    var record = r.score > prev && r.score > 0;
    if (record) writeBest(key, r.score);
    if (!r.recorded && VB.Suivi) { VB.Suivi.record(state.theme.id, state.level, r); r.recorded = true; }
    $('over-title').textContent = r.reason === 'win' ? t('overTitleWin') : t('overTitleLose');
    $('over-score').textContent = r.score;
    $('over-record').textContent = record ? t('newRecord') : (prev ? t('best', { score: prev }) : '');
    $('over-record').classList.toggle('new', record);
    var answered = r.good + r.bad;
    var acc = answered ? Math.round((100 * r.good) / answered) : 0;
    $('over-stats').innerHTML = [
      [t('statsCorrect'), r.good, 'good'], [t('statsWrong'), r.bad, 'bad'], [t('statsAccuracy'), acc + ' %', ''],
      [t('statsLevel'), r.level, ''], [t('statsLines'), r.lines || 0, ''], [t('statsStreak'), r.bestStreak, '']
    ].map(function (x) {
      return '<div class="over-stat ' + x[2] + '"><span>' + x[0] + '</span><strong>' + x[1] + '</strong></div>';
    }).join('');
    var items = [
      { label: t('reviewBtn') + ' (' + r.mistakes.length + ')', onSelect: goReview },
      { label: t('replay'), onSelect: goGame },
      { label: t('menu'), onSelect: goHome }
    ];
    var m = new VB.Menu($('menu-over'), items, { cols: 3, onBack: goHome });
    if (!r.mistakes.length) m.focus(1, true);
    menuScreen('over', m);
  }

  function goReview() {
    var list = $('review-list');
    var r = state.result;
    if (!r.mistakes.length) {
      list.innerHTML = '<div class="review-empty">' + t('noMistakes') + '</div>';
    } else {
      list.innerHTML = r.mistakes.map(function (m, i) {
        return '<article class="review-item">' +
          '<div class="review-num">' + (i + 1) + '</div>' +
          '<div class="review-body">' +
          '<div class="review-prompt">' + m.prompt.map(function (p) { return '<span>' + esc(p.text) + '</span>'; }).join('<i>·</i>') + '</div>' +
          ((m.notion || m.fixed) ? '<div class="review-tags">' + (m.notion ? '<span class="review-tag">' + esc(t('notionLabel')) + ' : ' + esc(m.notion) + '</span>' : '') +
            (m.fixed ? '<span class="review-tag fixed">✓ ' + esc(t('fixedTag')) + '</span>' : '') + '</div>' : '') +
          '<div class="review-answers">' +
          '<div class="ra bad"><span>' + t('yourAnswer') + '</span><s>' + esc(m.givenFull) + '</s></div>' +
          '<div class="ra good"><span>' + t('rightAnswer') + '</span><strong>' + esc(m.solution) + '</strong></div>' +
          '</div>' +
          '<div class="review-rule"><span>' + t('rule') + '</span><ul>' +
          m.explanation.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' +
          '</div></article>';
      }).join('');
    }
    var weak = VB.Suivi ? VB.Suivi.weakNotions(state.theme.id, 4) : [];
    $('review-summary').innerHTML = weak.length ? esc(t('toWork')) + ' ' + weak.map(function (w) {
      return '<b>' + esc(w.notion) + '</b> (' + w.n + ')';
    }).join(' · ') : '';
    list.scrollTop = 0;
    show('review', function (a) {
      if (a === 'up') { list.scrollBy({ top: -160, behavior: 'smooth' }); return true; }
      if (a === 'down') { list.scrollBy({ top: 160, behavior: 'smooth' }); return true; }
      if (a === 'b' || a === 'a' || a === 'start') { VB.Sound.back(); goOver(); return true; }
    });
    // Défilement continu quand le joystick reste maintenu.
    (function scrollLoop() {
      if (state.screen !== 'review') return;
      if (VB.Input.isHeld('up')) list.scrollTop -= 6;
      if (VB.Input.isHeld('down')) list.scrollTop += 6;
      root.requestAnimationFrame(scrollLoop);
    })();
  }

  // ---------- Décor de l'accueil ----------
  function homeRain() {
    var words = ['finissions', 'irai', 'fûmes', 'sois', 'prendrais', 'vînmes', 'avons pris', 'aille', 'buvions',
      'sont allées', 'eut', 'voudrait', 'sachions', 'verrons', 'faites', 'étiez', 'mangeâmes', 'reçut'];
    var box = document.querySelector('.home-rain');
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w;
      s.style.left = (3 + (i * 97) % 92) + '%';
      s.style.animationDelay = (-i * 1.7) + 's';
      s.style.animationDuration = (9 + (i % 5) * 2) + 's';
      box.appendChild(s);
    });
  }

  // ---------- Souris et toucher ----------
  // « Appuie sur Start » (accueil) et « Comment jouer » répondent aussi au clic ou au toucher.
  function tapAsA(e) {
    if (e.target.closest && e.target.closest('button')) return;
    if (VB.Sound) VB.Sound.unlock();
    if (state.handler) state.handler('a');
  }
  $('screen-home').addEventListener('click', tapAsA);
  $('overlay-ready').addEventListener('click', tapAsA);

  // ---------- Pause automatique ----------
  // Fenêtre quittée (autre onglet, notification, Alt+Tab) : la partie se met en pause toute seule.
  function autoPause() {
    var g = state.game;
    if (state.screen === 'game' && g && g.running) g.pause();
  }
  root.addEventListener('blur', autoPause);
  document.addEventListener('visibilitychange', function () { if (document.hidden) autoPause(); });

  // ---------- Démarrage ----------
  VB.Input.on(function (action) {
    if (action === 'mute') {
      var muted = VB.Sound.toggle();
      $('mute-indicator').hidden = !muted; // indicateur visible tant que le son est coupé
      return true;
    }
    return state.handler ? state.handler(action) : false;
  });

  // Mode léger pour le Raspberry Pi : index.html?lite (le lanceur lancer-borne.sh l'ajoute tout seul).
  if (/[?&]lite\b/.test(location.search) || /aarch64|armv7|armv8/i.test(navigator.userAgent)) {
    document.body.classList.add('lite');
  }
  fit();
  homeRain();
  goHome();
})(window);
