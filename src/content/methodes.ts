/**
 * Matière pédagogique des trois méthodes. Aucun code applicatif ici :
 * modifier un texte ne doit jamais demander de toucher à l'interface.
 */
import type { Methode } from "@domain/index";

export type FicheMethode = {
  readonly id: Methode;
  readonly numero: 1 | 2 | 3;
  readonly nom: string;
  readonly question: string;
  readonly principe: string;
  readonly quandUtiliser: readonly string[];
  readonly limites: readonly string[];
  readonly origine: string;
};

export const FICHES_METHODES: Record<Methode, FicheMethode> = {
  capacite: {
    id: "capacite",
    numero: 1,
    nom: "Achat de capacité",
    question: "Combien coûte une part de l'équipe pendant N sprints ?",
    principe:
      "On n'estime pas le travail : on chiffre du temps d'équipe réservé, comme on loue une salle. Le coût et la durée sont fixes ; le projet priorise lui-même ce qui entre dans sa part, et c'est le périmètre qui s'ajuste.",
    quandUtiliser: [
      "Un engagement durable sur plusieurs mois.",
      "Un périmètre encore flou ou appelé à bouger.",
      "Pour transformer en coût une durée obtenue par la prévision par le débit.",
    ],
    limites: [
      "La méthode ne dit pas ce qui sera livré pour ce prix.",
      "Plus on découpe l'équipe entre projets, plus on perd en changements de contexte : au-delà de deux ou trois projets en parallèle, le modèle se dégrade.",
      "Mal adaptée à une petite demande isolée.",
    ],
    origine:
      "Financer des flux de valeur plutôt que des projets : idée au cœur des budgets Lean de la gestion de portefeuille Lean (Lean Portfolio Management) de SAFe.",
  },
  tailles: {
    id: "tailles",
    numero: 2,
    nom: "Tailles étalonnées",
    question: "Combien coûte cette demande, d'après les demandes semblables déjà faites ?",
    principe:
      "On classe la demande dans une taille (S, M, L...), puis on regarde les JP réellement consommés par les demandes de cette taille déjà terminées. Une taille non étalonnée n'est qu'une opinion ; étalonnée, elle devient une fourchette défendable.",
    quandUtiliser: [
      "Une demande isolée, tôt dans la réflexion.",
      "Un cas d'affaires qui a besoin d'un ordre de grandeur.",
      "Quand on dispose des JP réels par demande terminée.",
    ],
    limites: [
      "Ne vaut que ce que vaut l'historique : il faut les JP réels par demande, pas seulement par projet.",
      "Moins de cinq demandes par taille : la fourchette n'est pas fiable.",
      "Additionner des médianes pour chiffrer un lot tend à sous-estimer le total.",
    ],
    origine:
      "Estimation relative en tailles de t-shirt, pratique agile sans auteur fondateur unique, appuyée ici sur la prévision par classe de référence (Kahneman et Tversky, 1979 ; Flyvbjerg, 2006).",
  },
  debit: {
    id: "debit",
    numero: 3,
    nom: "Prévision par le débit",
    question: "Combien de temps pour livrer ce lot de demandes, et avec quelle probabilité ?",
    principe:
      "On n'estime plus chaque demande : on compte les éléments que l'équipe termine chaque semaine, puis on rejoue ces semaines au hasard des milliers de fois (simulation de Monte-Carlo). On obtient une probabilité de finir dans chaque délai, au lieu d'une date unique.",
    quandUtiliser: [
      "Un lot de demandes avec une date à tenir.",
      "Quand on sait compter les éléments terminés par semaine.",
      "Pour montrer qu'un délai calculé sur la moyenne n'est tenu qu'environ une fois sur deux.",
    ],
    limites: [
      "Suppose que l'avenir ressemble au passé : une équipe recomposée ou renforcée rend l'historique moins fiable.",
      "Les éléments comptés doivent être de taille comparable d'une période à l'autre.",
      "Moins de huit semaines d'historique : prudence sur les résultats.",
    ],
    origine:
      "Daniel S. Vacanti, « Actionable Agile Metrics for Predictability » (2015) et « When Will It Be Done? » (2020) ; outils de prévision de Troy Magennis.",
  },
};

export const ORDRE_METHODES: readonly Methode[] = ["capacite", "tailles", "debit"];
