/**
 * Port de sortie : source de hasard injectée dans le domaine.
 *
 * Le domaine n'appelle jamais Math.random() directement. En atelier comme
 * en test, une source à graine fixe rend la simulation reproductible :
 * l'animatrice retrouve les mêmes chiffres que sur ses supports.
 */
export type SourceHasard = {
  /** Entier uniforme dans [0, maximum). */
  entier(maximum: number): number;
};
