/**
 * Résultat d'une opération du domaine : une valeur, ou la liste des
 * raisons pour lesquelles on ne peut pas la calculer.
 *
 * Le domaine ne lance pas d'exception pour une saisie invalide : une
 * personne qui se trompe de chiffre en atelier doit recevoir un message
 * qui l'aide, pas une page blanche.
 */
export type Resultat<T> =
  | { readonly ok: true; readonly valeur: T }
  | { readonly ok: false; readonly erreurs: readonly string[] };

export function reussite<T>(valeur: T): Resultat<T> {
  return { ok: true, valeur };
}

export function echec<T>(erreurs: readonly string[]): Resultat<T> {
  return { ok: false, erreurs };
}

/** Vrai si la valeur est un nombre fini (ni NaN, ni Infinity). */
export function estFini(valeur: number): boolean {
  return Number.isFinite(valeur);
}
