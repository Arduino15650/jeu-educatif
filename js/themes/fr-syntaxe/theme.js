/*
 * M Chute Libre — thème « Syntaxe » (français) : phrases, propositions, liens logiques.
 */
(function (root) {
  'use strict';
  var VB = root.VB;
  var TYPE = 'Types de phrases';
  var FORME = 'Formes de phrases';
  var PONCT = 'Ponctuation';
  var LIEN = 'Mots de liaison';
  var PROP = 'Propositions';
  var SUB = 'Subordonnées';
  var DISC = 'Discours rapporté';
  var NEG = 'Négation';

  VB.QuizTheme.register({
    id: 'fr-syntaxe', lang: 'fr', order: 4,
    label: 'Syntaxe', description: 'Types de phrases, propositions, liens logiques',
    panelTitle: 'Syntaxe',
    items: [
      // ---------- Débutant ----------
      { lv: 1, k: TYPE, s: 'Ferme la porte.', q: 'Type de phrase ?', a: 'injonctive', d: ['déclarative', 'interrogative', 'exclamative'], e: 'Elle donne un ordre (verbe à l’impératif) : phrase injonctive.' },
      { lv: 1, k: TYPE, s: 'Quelle heure est-il ?', q: 'Type de phrase ?', a: 'interrogative', d: ['déclarative', 'injonctive', 'exclamative'], e: 'Elle pose une question et finit par un point d’interrogation : phrase interrogative.' },
      { lv: 1, k: TYPE, s: 'Il fait beau aujourd’hui.', q: 'Type de phrase ?', a: 'déclarative', d: ['interrogative', 'injonctive', 'exclamative'], e: 'Elle donne une information et finit par un point : phrase déclarative.' },
      { lv: 1, k: TYPE, s: 'Comme ce paysage est beau !', q: 'Type de phrase ?', a: 'exclamative', d: ['déclarative', 'interrogative', 'injonctive'], e: 'Elle exprime une émotion et finit par un point d’exclamation : phrase exclamative.' },
      { lv: 1, k: PONCT, s: 'Est-ce que tu viens ___', a: '?', d: ['.', '!', ','], e: 'Une question directe se termine par un point d’interrogation.' },
      { lv: 1, k: PONCT, s: 'J’ai acheté des pommes___ des poires et des bananes.', a: ',', d: ['.', ';', '?'], e: 'Dans une énumération, les éléments sont séparés par des virgules.' },
      { lv: 1, k: NEG, s: 'Il ___ mange pas de viande.', a: 'ne', d: ['n’', 'pas', 'non'], e: 'La négation encadre le verbe : ne … pas. Devant une consonne, on écrit ne.' },
      { lv: 1, k: NEG, s: 'Elle ___ aime pas les épinards.', a: 'n’', d: ['ne', 'pas', 'non'], e: 'Devant une voyelle, ne devient n’ : elle n’aime pas.' },
      { lv: 1, k: LIEN, s: 'Il pleut, ___ je prends mon parapluie.', a: 'donc', d: ['mais', 'car', 'ou'], e: 'Donc introduit une conséquence : il pleut → je prends mon parapluie.' },
      { lv: 1, k: LIEN, s: 'Je reste à la maison ___ je suis malade.', a: 'car', d: ['donc', 'mais', 'ou'], e: 'Car introduit une cause : je suis malade explique pourquoi je reste.' },
      { lv: 1, k: LIEN, s: 'Il est fatigué ___ il continue.', a: 'mais', d: ['donc', 'car', 'ni'], e: 'Mais introduit une opposition.' },
      { lv: 1, k: PROP, s: 'Le chien aboie et le chat s’enfuit.', q: 'Nombre de propositions ?', a: '2', d: ['1', '3', '4'], e: 'Il y a deux verbes conjugués (aboie, s’enfuit) : deux propositions.' },
      // ---------- Intermédiaire ----------
      { lv: 2, k: FORME, s: 'Il ne sort jamais le soir.', q: 'Forme de la phrase ?', a: 'négative', d: ['affirmative', 'passive', 'impersonnelle'], e: 'Ne … jamais : la phrase est à la forme négative.' },
      { lv: 2, k: FORME, s: 'Le repas est préparé par mon père.', q: 'Forme de la phrase ?', a: 'passive', d: ['active', 'négative', 'exclamative'], e: 'Être + participe passé + complément d’agent (par mon père) : forme passive.' },
      { lv: 2, k: FORME, s: 'C’est Julie qui a gagné.', q: 'Forme de la phrase ?', a: 'emphatique', d: ['passive', 'négative', 'impersonnelle'], e: 'C’est … qui met en valeur « Julie » : forme emphatique.' },
      { lv: 2, k: PROP, s: 'Je mange, je bois, je dors.', q: 'Les propositions sont…', a: 'juxtaposées', d: ['coordonnées', 'subordonnées', 'relatives'], e: 'Elles sont séparées par des virgules, sans mot de liaison : propositions juxtaposées.' },
      { lv: 2, k: PROP, s: 'Il chante et elle danse.', q: 'Les propositions sont…', a: 'coordonnées', d: ['juxtaposées', 'subordonnées', 'relatives'], e: 'Elles sont reliées par « et », une conjonction de coordination : propositions coordonnées.' },
      { lv: 2, k: PROP, s: 'Je pense qu’il viendra.', q: 'Les propositions sont…', a: 'subordonnées', d: ['juxtaposées', 'coordonnées', 'indépendantes'], e: '« qu’il viendra » dépend de « je pense » : une principale + une subordonnée.' },
      { lv: 2, k: PONCT, s: 'Il m’a dit ___ « Viens vite ! »', a: ':', d: [';', '.', '?'], e: 'Les deux-points annoncent des paroles rapportées entre guillemets.' },
      { lv: 2, k: LIEN, s: 'Il a révisé ; ___, il a réussi.', a: 'ainsi', d: ['pourtant', 'car', 'or'], e: 'Ainsi introduit la conséquence de ses révisions.' },
      { lv: 2, k: LIEN, s: 'Il a beaucoup révisé ; ___, il a échoué.', a: 'pourtant', d: ['donc', 'ainsi', 'car'], e: 'Pourtant marque une opposition entre l’effort et le résultat.' },
      { lv: 2, k: NEG, s: 'Je n’ai vu ___ dans la rue.', a: 'personne', d: ['pas', 'aucun', 'jamais'], e: 'Ne … personne : la négation porte sur une personne (« je n’ai vu personne »).' },
      { lv: 2, k: TYPE, s: 'Viens-tu avec nous ?', q: 'Type d’interrogation ?', a: 'totale', d: ['partielle', 'indirecte', 'rhétorique'], e: 'On peut répondre par oui ou non : interrogation totale.' },
      { lv: 2, k: TYPE, s: 'Où habites-tu ?', q: 'Type d’interrogation ?', a: 'partielle', d: ['totale', 'indirecte', 'exclamative'], e: 'On ne peut pas répondre par oui ou non (question sur le lieu) : interrogation partielle.' },
      // ---------- Avancé ----------
      { lv: 3, k: SUB, s: 'Le livre que tu m’as prêté est passionnant.', q: 'Sorte de subordonnée ?', a: 'relative', d: ['complétive', 'circonstancielle', 'interrogative'], e: 'Introduite par le pronom relatif « que », elle complète le nom livre : relative.' },
      { lv: 3, k: SUB, s: 'Je sais que tu mens.', q: 'Sorte de subordonnée ?', a: 'complétive', d: ['relative', 'circonstancielle', 'infinitive'], e: 'Introduite par la conjonction que, elle est COD de « sais » : complétive.' },
      { lv: 3, k: SUB, s: 'Je partirai quand il arrivera.', q: 'Sorte de subordonnée ?', a: 'circonstancielle', d: ['relative', 'complétive', 'interrogative'], e: 'Elle indique le moment (quand) : subordonnée circonstancielle de temps.' },
      { lv: 3, k: SUB, s: 'Je me demande s’il viendra.', q: 'Sorte de subordonnée ?', a: 'interrogative ind.', d: ['relative', 'circonstancielle', 'conditionnelle'], e: 'Une question rapportée sans point d’interrogation : interrogative indirecte.' },
      { lv: 3, k: SUB, s: 'Il est parti parce qu’il était en retard.', q: 'Rapport logique ?', a: 'cause', d: ['conséquence', 'but', 'opposition'], e: 'Parce que introduit la cause.' },
      { lv: 3, k: SUB, s: 'Il parle fort pour qu’on l’entende.', q: 'Rapport logique ?', a: 'but', d: ['cause', 'conséquence', 'condition'], e: 'Pour que (+ subjonctif) introduit le but.' },
      { lv: 3, k: SUB, s: 'Il a tant couru qu’il est épuisé.', q: 'Rapport logique ?', a: 'conséquence', d: ['cause', 'but', 'concession'], e: 'Tant … que introduit la conséquence.' },
      { lv: 3, k: SUB, s: 'Bien qu’il pleuve, nous sortons.', q: 'Rapport logique ?', a: 'concession', d: ['cause', 'condition', 'but'], e: 'Bien que (+ subjonctif) : on sort malgré la pluie, c’est une concession.' },
      { lv: 3, k: DISC, s: 'Il dit : « Je suis fatigué. » → Il dit qu’___ fatigué.', a: 'il est', d: ['je suis', 'il était', 'tu es'], e: 'Au discours indirect, « je » devient « il ». Le verbe introducteur est au présent : pas de changement de temps.' },
      { lv: 3, k: DISC, s: 'Elle a dit : « Je viendrai. » → Elle a dit qu’elle ___.', a: 'viendrait', d: ['viendra', 'vient', 'venait'], e: 'Verbe introducteur au passé : le futur devient conditionnel (concordance des temps).' },
      { lv: 3, k: PONCT, s: 'Il fait froid ___ prends ton manteau.', a: ';', d: ['?', '!', '…'], e: 'Le point-virgule sépare deux propositions liées par le sens.' },
      { lv: 3, k: LIEN, s: '___ la pluie, le match a eu lieu.', a: 'Malgré', d: ['Grâce à', 'À cause de', 'Afin de'], e: 'Malgré + nom exprime l’opposition / la concession.' },
      // ---------- Expert ----------
      { lv: 4, k: SUB, s: 'J’entends les oiseaux chanter.', q: 'Sorte de subordonnée ?', a: 'infinitive', d: ['relative', 'complétive', 'participiale'], e: 'L’infinitif « chanter » a son propre sujet (les oiseaux) : proposition infinitive.' },
      { lv: 4, k: SUB, s: 'Le soleil couché, ils rentrèrent.', q: 'Sorte de subordonnée ?', a: 'participiale', d: ['infinitive', 'relative', 'complétive'], e: 'Un participe avec son propre sujet (le soleil), sans mot subordonnant : participiale.' },
      { lv: 4, k: SUB, s: 'Pour peu qu’il fasse beau, nous sortirons.', q: 'Rapport logique ?', a: 'condition', d: ['but', 'cause', 'concession'], e: 'Pour peu que (+ subjonctif) = « si seulement » : condition.' },
      { lv: 4, k: SUB, s: 'Si riche qu’il soit, il reste modeste.', q: 'Rapport logique ?', a: 'concession', d: ['conséquence', 'condition', 'comparaison'], e: 'Si … que + subjonctif : « bien qu’il soit riche » → concession.' },
      { lv: 4, k: SUB, s: 'Il est d’autant plus fier qu’il a gagné seul.', q: 'Rapport logique ?', a: 'cause', d: ['but', 'condition', 'opposition'], e: 'D’autant plus … que introduit une cause qui renforce.' },
      { lv: 4, k: DISC, s: 'Il demanda : « Viendras-tu demain ? » → Il demanda si je ___ le lendemain.', a: 'viendrais', d: ['viendras', 'viens', 'viendrai'], e: 'Interrogation indirecte au passé : futur → conditionnel, demain → le lendemain.' },
      { lv: 4, k: DISC, s: 'Elle pensa : « Il est parti. » → Elle pensa qu’il ___.', a: 'était parti', d: ['est parti', 'partait', 'partira'], e: 'Concordance au passé : le passé composé devient plus-que-parfait.' },
      { lv: 4, k: 'Concordance des temps', s: 'Je voulais qu’il ___ (venir).', a: 'vienne', d: ['vient', 'viendrait', 'venait'], e: 'Vouloir que + subjonctif. En français courant, on emploie le subjonctif présent (vînt en langue soutenue).' },
      { lv: 4, k: 'Concordance des temps', s: 'S’il avait su, il ___ venu.', a: 'serait', d: ['sera', 'était', 'soit'], e: 'Si + plus-que-parfait → conditionnel passé : il serait venu.' },
      { lv: 4, k: NEG, s: 'Je crains qu’il ___ se perde.', a: 'ne', d: ['n’', 'pas', 'ne pas'], e: 'Après craindre que, on peut ajouter un « ne explétif » qui n’a pas de sens négatif.' },
      { lv: 4, k: FORME, s: 'Ce livre, je l’ai lu deux fois.', q: 'Procédé employé ?', a: 'dislocation', d: ['inversion', 'ellipse', 'passivation'], e: 'Le COD est détaché en tête et repris par « l’ » : phrase disloquée (forme emphatique).' }
    ]
  });
})(typeof window !== 'undefined' ? window : globalThis);
