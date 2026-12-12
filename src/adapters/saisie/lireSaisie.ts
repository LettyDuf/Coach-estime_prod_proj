/**
 * Adaptateur d'entrée : transforme le texte collé par la personne
 * (depuis Excel, un courriel, une note) en données pour le domaine.
 *
 * Règles de lecture, affichées dans l'interface :
 * - séparateurs : espaces, tabulations, points-virgules, retours à la ligne ;
 * - la virgule sert aux décimales (8,5), le point est aussi accepté (8.5).
 */
import type { MesureHistorique } from "@domain/index";

export type LectureNombres = {
  readonly nombres: number[];
  /** Morceaux de texte qui ne sont pas des nombres, pour les signaler. */
  readonly illisibles: string[];
};

export type LectureHistorique = {
  readonly mesures: MesureHistorique[];
  /** Numéros des lignes ignorées (1 = première ligne non vide). */
  readonly lignesIllisibles: number[];
};

const SEPARATEURS = /[\s;]+/;
const NOMBRE = /^-?\d+(?:[.,]\d+)?$/;

export function lireNombre(morceau: string): number | null {
  const propre = morceau.trim().replace(/ | /g, "");
  if (!NOMBRE.test(propre)) return null;
  return Number(propre.replace(",", "."));
}

export function lireNombres(texte: string): LectureNombres {
  const nombres: number[] = [];
  const illisibles: string[] = [];
  for (const morceau of texte.split(SEPARATEURS)) {
    if (morceau === "") continue;
    const nombre = lireNombre(morceau);
    if (nombre === null) illisibles.push(morceau);
    else nombres.push(nombre);
  }
  return { nombres, illisibles };
}

/** Une ligne par demande terminée : « M 12 », « M;12 » ou « M<tab>12 ». */
export function lireHistorique(texte: string): LectureHistorique {
  const mesures: MesureHistorique[] = [];
  const lignesIllisibles: number[] = [];
  const lignes = texte.split(/\r?\n/).filter((ligne) => ligne.trim() !== "");
  lignes.forEach((ligne, index) => {
    const morceaux = ligne.trim().split(SEPARATEURS);
    const jp = morceaux.length === 2 ? lireNombre(morceaux[1]!) : null;
    if (jp === null || morceaux[0] === undefined || lireNombre(morceaux[0]) !== null) {
      lignesIllisibles.push(index + 1);
      return;
    }
    mesures.push({ taille: morceaux[0], jp });
  });
  return { mesures, lignesIllisibles };
}
