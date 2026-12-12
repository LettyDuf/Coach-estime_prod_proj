/**
 * Passage d'une durée à des JP et à un coût.
 *
 * La méthode 3 donne une durée ; la méthode 1 la transforme en coût. Ce
 * module est le pont entre les deux.
 */
import { echec, estFini, reussite, type Resultat } from "./resultat";
import { COUT_PAR_JP_MAXIMUM } from "./bornes";

export type CoutDelai = {
  readonly jp: number;
  readonly cout: number;
};

export function convertirDelai(semaines: number, jpParSemaine: number, coutParJP: number): Resultat<CoutDelai> {
  const erreurs: string[] = [];
  if (!estFini(semaines) || semaines < 0) erreurs.push("Le délai doit être un nombre de semaines positif.");
  if (!estFini(jpParSemaine) || jpParSemaine <= 0 || jpParSemaine > 1000) {
    erreurs.push("Les JP par semaine doivent être compris entre 0 (exclu) et 1 000.");
  }
  if (!estFini(coutParJP) || coutParJP < 0 || coutParJP > COUT_PAR_JP_MAXIMUM) {
    erreurs.push("Le coût par JP doit être compris entre 0 et 100 000 $.");
  }
  if (erreurs.length > 0) return echec(erreurs);
  const jp = semaines * jpParSemaine;
  return reussite({ jp, cout: jp * coutParJP });
}
