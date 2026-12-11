/*
 * Écrit data/contenu.js à partir d'un objet de contenu.
 * Utilisé par l'éditeur (même format) et par les tests.
 * Usage en ligne de commande : node tools/exporter-contenu.js  (réécrit le fichier proprement mis en forme)
 */
'use strict';

function serialize(content) {
  // Mise en forme lisible : une question ou un verbe par ligne.
  function line(o) { return JSON.stringify(o); }
  function list(arr, indent) {
    if (!arr.length) return '[]';
    return '[\n' + arr.map(function (x) { return indent + '  ' + line(x); }).join(',\n') + '\n' + indent + ']';
  }
  function block(obj, indent, listKeys) {
    var keys = Object.keys(obj);
    return '{\n' + keys.map(function (k) {
      var v = obj[k];
      var out;
      if (listKeys.indexOf(k) >= 0 && Array.isArray(v)) out = list(v, indent + '  ');
      else out = JSON.stringify(v);
      return indent + '  ' + JSON.stringify(k) + ': ' + out;
    }).join(',\n') + '\n' + indent + '}';
  }
  var c = content;
  var conj = {};
  Object.keys(c.conjugaison).forEach(function (lang) {
    var t = c.conjugaison[lang];
    var levels = {};
    Object.keys(t.levels).forEach(function (id) { levels[id] = t.levels[id]; });
    conj[lang] = t;
  });
  var parts = [];
  parts.push('  "version": ' + JSON.stringify(c.version || 1));
  parts.push('  "updated": ' + JSON.stringify(c.updated || new Date().toISOString()));
  parts.push('  "conjugaison": {\n' + Object.keys(conj).map(function (lang) {
    var t = conj[lang];
    var head = Object.keys(t).filter(function (k) { return k !== 'verbs' && k !== 'levels'; })
      .map(function (k) { return '      ' + JSON.stringify(k) + ': ' + JSON.stringify(t[k]); });
    var lv = '      "levels": {\n' + Object.keys(t.levels).map(function (id) {
      return '        ' + JSON.stringify(id) + ': ' + JSON.stringify(t.levels[id]);
    }).join(',\n') + '\n      }';
    var verbs = '      "verbs": ' + list(t.verbs, '      ');
    return '    ' + JSON.stringify(lang) + ': {\n' + head.concat([lv, verbs]).join(',\n') + '\n    }';
  }).join(',\n') + '\n  }');
  parts.push('  "quiz": [\n' + c.quiz.map(function (th) {
    return '    ' + block(th, '    ', ['items']);
  }).join(',\n') + '\n  ]');
  return '/*\n' +
    ' * M Chute Libre — CONTENU DU JEU (questions, verbes, niveaux).\n' +
    ' * Ce fichier se modifie avec l’éditeur : ouvrir editeur.html dans le navigateur.\n' +
    ' * On peut aussi le modifier à la main (format JSON), puis lancer « node tests/run-tests.js ».\n' +
    ' */\n' +
    'window.MCL_CONTENU = {\n' + parts.join(',\n') + '\n};\n';
}

if (typeof module !== 'undefined') module.exports = { serialize: serialize };
if (typeof window !== 'undefined') window.MCLSerialize = serialize;

if (typeof require !== 'undefined' && require.main === module) {
  var fs = require('fs'), path = require('path');
  globalThis.window = globalThis;
  var file = path.join(__dirname, '..', 'data', 'contenu.js');
  require(file);
  fs.writeFileSync(file, serialize(globalThis.MCL_CONTENU), 'utf8');
  console.log('Réécrit : ' + file);
}
