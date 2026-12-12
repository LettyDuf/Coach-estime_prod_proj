/**
 * Méthode 3 : la prévision par le débit, avec simulation de Monte-Carlo.
 *
 * On ne réestime pas chaque demande : on rejoue au hasard les semaines
 * passées de l'équipe jusqu'à atteindre le nombre d'éléments à livrer,
 * et on recommence des milliers de fois. On obtient une probabilité de
 * finir dans chaque délai, au lieu d'une date unique.
 *
 * Référence : Daniel S. Vacanti, « When Will It Be Done? » (2020).
 */
import type { SourceHasard } from "./ports/SourceHasard";
import { echec, estFini, reussite, type Resultat } from "./resultat";
import { moyenne } from "./statistiques";

export type ParametresPrevision = {
  /** Nombre d'éléments terminés chaque semaine, semaines passées. */
  readonly debitsHebdomadaires: readonly number[];
  /** Nombre d'éléments à livrer. */
  readonly nombreElements: number;
  /** Nombre de tirages simulés. */
  readonly nombreSimulations: number;
};

export type FrequenceDelai = {
  readonly semaines: number;
  readonly simulations: number;
  /** Part des simulations qui finissent exactement en ce nombre de semaines. */
  readonly part: number;
  /** Part des simulations qui finissent en ce nombre de semaines ou moins. */
  readonly partCumulee: number;
};

export type PrevisionDebit = {
  readonly debitMoyen: number;
  /** Nombre d'éléments ÷ débit moyen, arrondi à la semaine supérieure. */
  readonly delaiNaif: number;
  /** Probabilité de finir dans le délai naïf : souvent proche d'une chance sur deux. */
  readonly probabiliteDelaiNaif: number;
  readonly frequences: readonly FrequenceDelai[];
  readonly delai50: number;
  readonly delai85: number;
  readonly delai95: number;
  /** Simulations arrêtées au plafond sans avoir atteint le nombre d'éléments. */
  readonly simulationsPlafonnees: number;
  /** Moins de SEMAINES_HISTORIQUE_CONSEILLEES semaines d'historique. */
  readonly historiqueCourt: boolean;
  /**
   * Faux quand le délai à 85 % touche le plafond : moins de 85 % des
   * simulations aboutissent, et aucun chiffre ne doit être annoncé au projet.
   */
  readonly delai85Atteignable: boolean;
};

export const PLAFOND_SEMAINES = 520;
export const SEMAINES_HISTORIQUE_MINIMUM = 3;
export const SEMAINES_HISTORIQUE_CONSEILLEES = 8;

export function validerParametresPrevision(p: ParametresPrevision): string[] {
  const erreurs: string[] = [];
  const debits = p.debitsHebdomadaires;
  if (debits.length < SEMAINES_HISTORIQUE_MINIMUM) {
    erreurs.push(`Il faut au moins ${SEMAINES_HISTORIQUE_MINIMUM} semaines d'historique.`);
  }
  if (debits.some((d) => !estFini(d) || d < 0 || !Number.isInteger(d))) {
    erreurs.push("Chaque semaine doit être un nombre entier d'éléments terminés, 0 ou plus.");
  } else if (debits.length > 0 && debits.every((d) => d === 0)) {
    erreurs.push("Toutes les semaines sont à 0 : impossible de prévoir un délai.");
  }
  if (!estFini(p.nombreElements) || !Number.isInteger(p.nombreElements) || p.nombreElements < 1 || p.nombreElements > 10000) {
    erreurs.push("Le nombre d'éléments à livrer doit être un entier entre 1 et 10 000.");
  }
  if (!estFini(p.nombreSimulations) || !Number.isInteger(p.nombreSimulations) || p.nombreSimulations < 100 || p.nombreSimulations > 100000) {
    erreurs.push("Le nombre de simulations doit être un entier entre 100 et 100 000.");
  }
  return erreurs;
}

/** Une simulation : nombre de semaines tirées au hasard pour atteindre l'objectif. */
function simulerUneFois(debits: readonly number[], objectif: number, hasard: SourceHasard): number {
  let livres = 0;
  let semaines = 0;
  while (livres < objectif && semaines < PLAFOND_SEMAINES) {
    livres += debits[hasard.entier(debits.length)]!;
    semaines++;
  }
  return semaines;
}

/** Plus petit délai dont la part cumulée atteint la probabilité demandée. */
function delaiPourProbabilite(frequences: readonly FrequenceDelai[], probabilite: number): number {
  const trouve = frequences.find((f) => f.partCumulee >= probabilite - 1e-12);
  return (trouve ?? frequences[frequences.length - 1]!).semaines;
}

export function prevoirParDebit(p: ParametresPrevision, hasard: SourceHasard): Resultat<PrevisionDebit> {
  const erreurs = validerParametresPrevision(p);
  if (erreurs.length > 0) return echec(erreurs);

  const comptes = new Map<number, number>();
  let simulationsPlafonnees = 0;
  for (let i = 0; i < p.nombreSimulations; i++) {
    const semaines = simulerUneFois(p.debitsHebdomadaires, p.nombreElements, hasard);
    if (semaines >= PLAFOND_SEMAINES) simulationsPlafonnees++;
    comptes.set(semaines, (comptes.get(semaines) ?? 0) + 1);
  }

  let cumul = 0;
  const frequences: FrequenceDelai[] = [...comptes.entries()]
    .sort(([a], [b]) => a - b)
    .map(([semaines, simulations]) => {
      cumul += simulations;
      return {
        semaines,
        simulations,
        part: simulations / p.nombreSimulations,
        partCumulee: cumul / p.nombreSimulations,
      };
    });

  const debitMoyen = moyenne(p.debitsHebdomadaires);
  const delaiNaif = Math.ceil(p.nombreElements / debitMoyen);
  const probabiliteDelaiNaif = frequences
    .filter((f) => f.semaines <= delaiNaif)
    .reduce((somme, f) => somme + f.part, 0);

  return reussite({
    debitMoyen,
    delaiNaif,
    probabiliteDelaiNaif,
    frequences,
    delai50: delaiPourProbabilite(frequences, 0.5),
    delai85: delaiPourProbabilite(frequences, 0.85),
    delai95: delaiPourProbabilite(frequences, 0.95),
    simulationsPlafonnees,
    historiqueCourt: p.debitsHebdomadaires.length < SEMAINES_HISTORIQUE_CONSEILLEES,
    delai85Atteignable: delaiPourProbabilite(frequences, 0.85) < PLAFOND_SEMAINES,
  });
}
