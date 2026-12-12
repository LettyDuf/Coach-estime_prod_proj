/**
 * Méthode 1 : l'achat de capacité.
 *
 * On n'estime pas le travail : on chiffre une part de l'équipe réservée
 * pendant un nombre de sprints. Le coût et la durée sont fixes, le
 * périmètre s'ajuste.
 */
import { COUT_PAR_JP_MAXIMUM } from "./bornes";
import { echec, estFini, reussite, type Resultat } from "./resultat";

export type ParametresCapacite = {
  /** Nombre de personnes dans l'équipe. */
  readonly personnes: number;
  /** Jours ouvrables par sprint et par personne, congés prévus retirés. */
  readonly joursParSprint: number;
  /** Part de la capacité réservée au projet, en pourcentage (1 à 100). */
  readonly partReserveePourcent: number;
  /** Nombre de sprints pendant lesquels la part est réservée. */
  readonly nombreSprints: number;
  /** Coût moyen d'un jour-personne, en dollars canadiens. */
  readonly coutParJP: number;
};

export type AchatCapacite = {
  readonly jpEquipeParSprint: number;
  readonly jpReservesParSprint: number;
  readonly jpTotal: number;
  readonly coutParSprint: number;
  readonly coutTotal: number;
};

export function validerParametresCapacite(p: ParametresCapacite): string[] {
  const erreurs: string[] = [];
  if (!estFini(p.personnes) || !Number.isInteger(p.personnes) || p.personnes < 1 || p.personnes > 50) {
    erreurs.push("Le nombre de personnes doit être un entier entre 1 et 50.");
  }
  if (!estFini(p.joursParSprint) || p.joursParSprint <= 0 || p.joursParSprint > 30) {
    erreurs.push("Les jours par sprint doivent être compris entre 0 (exclu) et 30.");
  }
  if (!estFini(p.partReserveePourcent) || p.partReserveePourcent <= 0 || p.partReserveePourcent > 100) {
    erreurs.push("La part réservée doit être comprise entre 0 % (exclu) et 100 %.");
  }
  if (!estFini(p.nombreSprints) || !Number.isInteger(p.nombreSprints) || p.nombreSprints < 1 || p.nombreSprints > 104) {
    erreurs.push("Le nombre de sprints doit être un entier entre 1 et 104.");
  }
  if (!estFini(p.coutParJP) || p.coutParJP < 0 || p.coutParJP > COUT_PAR_JP_MAXIMUM) {
    erreurs.push("Le coût par JP doit être compris entre 0 et 100 000 $.");
  }
  return erreurs;
}

export function calculerAchatCapacite(p: ParametresCapacite): Resultat<AchatCapacite> {
  const erreurs = validerParametresCapacite(p);
  if (erreurs.length > 0) return echec(erreurs);

  const jpEquipeParSprint = p.personnes * p.joursParSprint;
  const jpReservesParSprint = (jpEquipeParSprint * p.partReserveePourcent) / 100;
  const jpTotal = jpReservesParSprint * p.nombreSprints;
  return reussite({
    jpEquipeParSprint,
    jpReservesParSprint,
    jpTotal,
    coutParSprint: jpReservesParSprint * p.coutParJP,
    coutTotal: jpTotal * p.coutParJP,
  });
}
