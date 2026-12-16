/*
 * M Chute Libre — suivi pédagogique.
 *
 * Garde dans le navigateur (localStorage « mcl.suivi ») les parties jouées et les erreurs commises,
 * pour montrer à l'élève les notions à retravailler. Rien n'est envoyé ailleurs.
 *   sessions : { date, theme, level, score, good, bad }        (les 200 dernières)
 *   errors   : { date, theme, notion, given, solution, fixed } (les 500 dernières)
 */
(function (root) {
  'use strict';
  var VB = (root.VB = root.VB || {});
  var KEY = 'mcl.suivi';

  function read() {
    try {
      var d = JSON.parse(root.localStorage.getItem(KEY));
      if (d && Array.isArray(d.sessions) && Array.isArray(d.errors)) return d;
    } catch (e) { /* stockage absent ou illisible */ }
    return { sessions: [], errors: [] };
  }
  function write(d) { try { root.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* stockage plein ou indisponible */ } }

  // Notion d'une erreur : celle de la question, sinon la dernière ligne de la consigne (ex. le temps de conjugaison).
  function notionOf(m) {
    if (m.notion) return m.notion;
    var p = m.prompt || [];
    return p.length ? String(p[p.length - 1].text) : '';
  }

  VB.Suivi = {
    KEY: KEY,
    read: read,
    notionOf: notionOf,
    record: function (themeId, level, result) {
      var d = read(), now = new Date().toISOString();
      d.sessions.push({ date: now, theme: themeId, level: level, score: result.score, good: result.good, bad: result.bad });
      (result.mistakes || []).forEach(function (m) {
        d.errors.push({ date: now, theme: themeId, notion: notionOf(m), given: m.givenFull, solution: m.solution, fixed: !!m.fixed });
      });
      d.sessions = d.sessions.slice(-200);
      d.errors = d.errors.slice(-500);
      write(d);
    },
    // Notions les plus ratées pour un thème (sur les 100 dernières erreurs de ce thème).
    weakNotions: function (themeId, max) {
      var count = {};
      read().errors.filter(function (e) { return e.theme === themeId && e.notion; }).slice(-100)
        .forEach(function (e) { count[e.notion] = (count[e.notion] || 0) + (e.fixed ? 0.5 : 1); });
      return Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, max || 4)
        .map(function (k) { return { notion: k, n: Math.ceil(count[k]) }; });
    },
    clear: function () { try { root.localStorage.removeItem(KEY); } catch (e) { /* rien */ } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
