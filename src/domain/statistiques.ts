/**
 * Statistiques descriptives, écrites pour être vérifiables dans Excel.
 *
 * Le centile suit exactement la règle de CENTILE.INCLUSE (PERCENTILE.INC) :
 * rang = p × (n − 1), interpolation linéaire entre les deux valeurs
 * encadrantes. Une personne qui refait le calcul dans Excel doit trouver
 * le même chiffre que l'outil.
 */

function exigerNonVide(valeurs: readonly number[], nomFonction: string): void {
  if (valeurs.length === 0) {
    throw new RangeError(`${nomFonction} : la liste de valeurs est vide.`);
  }
}

export function trierCroissant(valeurs: readonly number[]): number[] {
  return [...valeurs].sort((a, b) => a - b);
}

export function moyenne(valeurs: readonly number[]): number {
  exigerNonVide(valeurs, "moyenne");
  return valeurs.reduce((somme, v) => somme + v, 0) / valeurs.length;
}

/** Équivalent de CENTILE.INCLUSE(valeurs ; p) avec p entre 0 et 1. */
export function centile(valeurs: readonly number[], p: number): number {
  exigerNonVide(valeurs, "centile");
  if (!(p >= 0 && p <= 1)) {
    throw new RangeError(`centile : p doit être entre 0 et 1 (reçu ${p}).`);
  }
  const tries = trierCroissant(valeurs);
  const rang = p * (tries.length - 1);
  const bas = Math.floor(rang);
  const haut = Math.ceil(rang);
  const valeurBasse = tries[bas]!;
  const valeurHaute = tries[haut]!;
  return valeurBasse + (rang - bas) * (valeurHaute - valeurBasse);
}

/** Équivalent de MEDIANE(valeurs). */
export function mediane(valeurs: readonly number[]): number {
  return centile(valeurs, 0.5);
}
