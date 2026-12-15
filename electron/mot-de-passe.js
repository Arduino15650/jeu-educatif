/* M Chute Libre — fenêtre du mot de passe de l'éditeur (version Windows). */
'use strict';
(function () {
  var api = window.MCL_MDP;
  var $ = function (id) { return document.getElementById(id); };
  var creation = api.mode === 'creer';
  if (creation) {
    $('title').textContent = 'Choisir le mot de passe de l’éditeur';
    $('intro').textContent = 'L’éditeur permet de changer les questions et les réponses du jeu. ' +
      'Choisissez un mot de passe (au moins 4 caractères) : il sera demandé à chaque ouverture de l’éditeur.';
    $('label1').textContent = 'Nouveau mot de passe';
    $('confirm').hidden = false;
    $('mdp2').required = true;
    $('ok').textContent = 'Enregistrer et ouvrir';
  } else {
    $('intro').textContent = 'L’éditeur est réservé à l’enseignant.';
  }
  $('mdp1').focus();
  $('cancel').onclick = function () { api.annuler(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.annuler(); });
  $('form').onsubmit = function (e) {
    e.preventDefault();
    var a = $('mdp1').value, b = $('mdp2').value;
    if (creation) {
      if (a.length < 4) { $('error').textContent = 'Au moins 4 caractères.'; return; }
      if (a !== b) { $('error').textContent = 'Les deux mots de passe sont différents.'; return; }
    }
    api.valider(a).then(function (ok) {
      if (!ok) { $('error').textContent = 'Mot de passe incorrect.'; $('mdp1').select(); }
    });
  };
})();
