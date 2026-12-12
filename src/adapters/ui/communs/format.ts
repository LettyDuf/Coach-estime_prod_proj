/** Mise en forme française (Canada) des nombres, montants et pourcentages. */

const nombre1 = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 1 });
const argent = new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const pourcent = new Intl.NumberFormat("fr-CA", { style: "percent", maximumFractionDigits: 0 });
const pourcent1 = new Intl.NumberFormat("fr-CA", { style: "percent", maximumFractionDigits: 1 });

export const formaterNombre = (valeur: number): string => nombre1.format(valeur);
export const formaterArgent = (valeur: number): string => argent.format(valeur);
export const formaterPourcent = (part: number): string => pourcent.format(part);
export const formaterPourcentPrecis = (part: number): string => pourcent1.format(part);
/** Une part entre 0,995 et 1 (exclu) vaudrait 100 % à l'arrondi : on affiche « plus de 99 % ». */
export function formaterProbabilite(part: number): string {
  if (part < 1 && part > 0.995) return "plus de 99 %";
  if (part > 0 && part < 0.005) return "moins de 1 %";
  return formaterPourcent(part);
}
export function pluriel(n: number, singulier: string, plurielForme = `${singulier}s`): string {
  return `${formaterNombre(n)} ${n >= 2 ? plurielForme : singulier}`;
}
