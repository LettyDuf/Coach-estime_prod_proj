/**
 * Données d'exemple, entièrement fictives (« Coopérative Boréale »).
 * Ce sont les chiffres utilisés dans le cours : les résultats de l'outil
 * doivent correspondre à ceux des supports d'animation.
 */
export const HISTORIQUE_TAILLES_EXEMPLE = [
  "S 3", "S 4", "S 5", "S 5", "S 6", "S 9", "S 14", "S 16",
  "M 8", "M 10", "M 11", "M 12", "M 12", "M 14", "M 15", "M 18", "M 22", "M 30",
  "L 18", "L 21", "L 24", "L 26", "L 30", "L 33", "L 41", "L 55",
  "XL 40", "XL 52", "XL 60", "XL 85",
].join("\n");

export const DEBITS_EXEMPLE = "3 5 2 4 6 3 4 5";

export const VALEURS_CAPACITE_EXEMPLE = {
  personnes: "6",
  joursParSprint: "10",
  partReserveePourcent: "45",
  nombreSprints: "6",
  coutParJP: "600",
} as const;

export const VALEURS_DEBIT_EXEMPLE = {
  nombreElements: "20",
  nombreSimulations: "10000",
  jpParSemaine: "13,5",
  coutParJP: "600",
} as const;

/** Graine du premier tirage : mêmes chiffres à chaque ouverture de l'outil. */
export const GRAINE_INITIALE = 1;
