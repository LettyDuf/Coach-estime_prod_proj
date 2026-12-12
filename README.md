# Coach Estimation

Outil personnel pour apprendre, pratiquer et animer les trois façons de proposer des jours-personnes (JP) à un projet :

1. **Achat de capacité** : combien coûte une part de l'équipe pendant N sprints ?
2. **Tailles étalonnées** : combien coûte cette demande, d'après les demandes semblables déjà faites ?
3. **Prévision par le débit** : combien de temps pour livrer ce lot, et avec quelle probabilité (simulation de Monte-Carlo) ?

Dépôt privé, usage personnel. Aucune licence libre : voir [COPYRIGHT.md](COPYRIGHT.md).

## Utiliser l'outil

Ouvrir `coach-estimation.html` d'un double-clic. Le fichier est autonome : il fonctionne hors ligne, sans installation.

**Confidentialité.** Rien n'est envoyé sur Internet et rien n'est enregistré : les saisies disparaissent au rechargement de la page. Pour pratiquer avec des données réelles, n'utiliser que des chiffres et des codes, jamais de noms d'équipes, de projets ou de personnes.

## Ce que contient l'outil

- **Accueil** : les trois méthodes et la question à laquelle chacune répond.
- **Choisir sa méthode** : deux questions, une recommandation, les mises en garde.
- **1. Capacité, 2. Tailles, 3. Débit** : calculateurs sur données fictives (« Coopérative Boréale »), calcul posé ligne par ligne, formules Excel pour vérifier, phrase à dire au projet, pièges.
- **Animer un atelier** : déroulé de 90 minutes, matériel, cinq scénarios avec réponses défendables.
- **Repères et sources** : pièges communs, vocabulaire, références.

Les chiffres d'exemple correspondent à ceux du cours : médiane 13 JP et 85e centile 20,6 JP pour les demandes M ; 97 200 $ pour l'achat de capacité ; délai naïf de 5 semaines tenu environ une fois sur deux, 6 semaines à 85 %.

## Modifier l'outil

Prérequis : Node.js 20 ou plus.

```
npm install
npm test          # tous les tests
npm run dev       # version de travail dans le navigateur
npm run build     # régénère coach-estimation.html
```

## Architecture

Hexagonale :

- `src/domain/` : les calculs, en TypeScript pur. Aucune dépendance au navigateur ; le hasard est injecté par un port (`SourceHasard`).
- `src/content/` : toute la matière pédagogique (textes, scénarios, sources, données fictives). Modifier un texte ne touche pas au code.
- `src/adapters/` : interface React, lecture des saisies collées, sources de hasard (à graine pour retrouver les mêmes chiffres en atelier).
- `src/app/composition.ts` : le seul endroit où l'on branche les adaptateurs.

Garde-fous automatiques (`tests/`) : un test « canari » vérifie que le domaine n'importe rien hors de lui-même ; un test de doctrine refuse tout tiret long et toute ressource chargée depuis Internet ; les calculs sont vérifiés contre les valeurs Excel (MEDIANE, CENTILE.INCLUSE).

## Version

La version et la date de construction s'affichent en pied de page. Version actuelle : 0.1.0.
