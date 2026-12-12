# Coach Estimation

Outil personnel pour apprendre, pratiquer et animer les trois façons de proposer des jours-personnes (JP) à un projet :

1. **Achat de capacité** : combien coûte une part de l'équipe pendant N sprints ?
2. **Tailles étalonnées** : combien coûte cette demande, d'après les demandes semblables déjà faites ?
3. **Prévision par le débit** : combien de temps pour livrer ce lot, et avec quelle probabilité (simulation de Monte-Carlo) ?

Aucune licence libre : tous droits réservés, voir [COPYRIGHT.md](COPYRIGHT.md).

## Lancer l'outil

**[Ouvrir Coach Estimation](https://lettyduf.github.io/Coach-estime_prod_proj/)**

L'outil fonctionne directement dans le navigateur, sans installation ni inscription. On peut aussi ouvrir `coach-estimation.html` d'un double-clic : le fichier est autonome et fonctionne hors ligne.

**Confidentialité.** Rien n'est envoyé sur Internet et rien n'est enregistré : les saisies restent d'un onglet à l'autre, mais disparaissent au rechargement ou à la fermeture de la page. Le fichier porte une politique de sécurité (Content-Security-Policy) qui interdit toute connexion sortante. Pour pratiquer avec des données réelles, n'utiliser que des chiffres et des codes, jamais de noms d'équipes, de projets ou de personnes.

## Ce que contient l'outil

- **Accueil** : les trois méthodes et la question à laquelle chacune répond.
- **Choisir sa méthode** : deux questions, une recommandation, les mises en garde.
- **1. Capacité, 2. Tailles, 3. Débit** : calculateurs sur données fictives (« Coopérative Boréale »), calcul posé ligne par ligne, formules Excel pour vérifier, phrase à dire au projet, pièges.
- **Animer un atelier** : déroulé de 90 minutes, matériel, cinq scénarios avec réponses défendables.
- **Repères et sources** : pièges communs, vocabulaire, références.

Les chiffres d'exemple correspondent à ceux du cours : médiane 13 JP et 85e centile 20,6 JP pour les demandes M, soit une fourchette de 13 à 21 JP (le 85e centile est arrondi à l'unité supérieure) et 7 800 $ à 12 600 $ ; 97 200 $ pour l'achat de capacité ; délai naïf de 5 semaines tenu environ une fois sur deux, 6 semaines à 85 %.

## Modifier l'outil

Prérequis : Node.js 22.12 ou plus.

```
npm ci            # installe exactement les versions du fichier package-lock.json
npm run dev       # version de travail dans le navigateur
npm run build     # régénère coach-estimation.html et docs/index.html (page en ligne)
npm test          # tous les tests, à lancer après le build
```

Utiliser `npm ci` et non `npm install` : sans le fichier de verrouillage, l'installation échoue avec npm 10 (erreur interne « edgesOut »).

## Architecture

Hexagonale :

- `src/domain/` : les calculs, en TypeScript pur. Aucune dépendance au navigateur ; le hasard est injecté par un port (`SourceHasard`).
- `src/content/` : toute la matière pédagogique (textes, scénarios, sources, données fictives). Modifier un texte ne touche pas au code.
- `src/adapters/` : interface React, lecture des saisies collées, sources de hasard (à graine pour retrouver les mêmes chiffres en atelier).
- `src/app/composition.ts` : le seul endroit où l'on branche les adaptateurs.

Garde-fous automatiques (`tests/`) :

- un test « canari » vérifie le sens des dépendances : le domaine ne dépend que de lui-même (ni navigateur, ni horloge, ni hasard non injecté), le contenu ne dépend que du domaine, les adaptateurs ne dépendent pas du point de composition ;
- un test de doctrine refuse tout tiret long et toute ressource chargée depuis Internet dans les sources ;
- un test sur le livrable vérifie la politique de sécurité et l'absence de tout moyen d'envoyer ou d'enregistrer des données ;
- les calculs sont vérifiés contre les valeurs Excel (MEDIANE, CENTILE.INCLUSE) et contre les chiffres du cours.

## Revue technique

Version 0.2.0 : revue standard du panel technique (architecte, artisan du code, sécurité et confidentialité, puis contradicteur) le 11 décembre 2026. Les correctifs retenus sont décrits dans le message du commit correspondant.

## Version

La version et la date du dernier commit s'affichent en pied de page. Version actuelle : 0.2.0.
