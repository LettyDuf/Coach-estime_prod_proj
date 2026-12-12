/** Petits utilitaires d'échelle pour les graphiques SVG faits main. */

/** Borne supérieure « ronde » (1, 2, 5 × 10^n) au-dessus de la valeur. */
export function borneRonde(valeur: number): number {
  if (!(valeur > 0)) return 1;
  const puissance = 10 ** Math.floor(Math.log10(valeur));
  const ratio = valeur / puissance;
  const pas = ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10;
  return pas * puissance;
}

/** Graduations régulières de 0 à la borne, en nombre raisonnable. */
export function graduations(borne: number, nombreVise = 5): number[] {
  const pasBrut = borne / nombreVise;
  const puissance = 10 ** Math.floor(Math.log10(pasBrut));
  const candidats = [1, 2, 2.5, 5, 10].map((c) => c * puissance);
  const pas = candidats.find((c) => c >= pasBrut) ?? pasBrut;
  const resultat: number[] = [];
  for (let v = 0; v <= borne + pas / 1000; v += pas) resultat.push(Math.round(v * 1000) / 1000);
  return resultat;
}
