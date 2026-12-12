/**
 * Méthode 2 : les tailles étalonnées.
 *
 * Une taille (S, M, L...) n'a de sens que si elle est reliée aux JP
 * réellement consommés par les demandes de cette taille déjà terminées.
 * L'étalonnage transforme une opinion en fourchette défendable.
 */
import { echec, estFini, reussite, type Resultat } from "./resultat";
import { COUT_PAR_JP_MAXIMUM } from "./bornes";
import { centile, mediane, moyenne, trierCroissant } from "./statistiques";

export type MesureHistorique = {
  readonly taille: string;
  readonly jp: number;
  /** Numéro de la ligne saisie, pour que les messages désignent la bonne ligne. */
  readonly ligne?: number;
};

export type StatistiquesTaille = {
  readonly taille: string;
  readonly effectif: number;
  readonly valeurs: readonly number[];
  readonly minimum: number;
  readonly maximum: number;
  readonly moyenne: number;
  readonly mediane: number;
  readonly centile85: number;
  /** Moins de SEUIL_ECHANTILLON demandes : la fourchette n'est pas fiable. */
  readonly echantillonInsuffisant: boolean;
};

/**
 * Deux tailles voisines se recouvrent quand le 85e centile de la plus
 * petite dépasse la médiane de la plus grande : la taille ne distingue
 * alors plus vraiment les demandes.
 */
export type Recouvrement = {
  readonly tailleInferieure: string;
  readonly tailleSuperieure: string;
};

export type Etalonnage = {
  readonly tailles: readonly StatistiquesTaille[];
  readonly recouvrements: readonly Recouvrement[];
};

export const SEUIL_ECHANTILLON = 5;
export const ORDRE_TAILLES_CONNU: readonly string[] = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

function normaliserTaille(taille: string): string {
  return taille.trim().toUpperCase();
}

function statistiquesDe(taille: string, jp: readonly number[]): StatistiquesTaille {
  const valeurs = trierCroissant(jp);
  return {
    taille,
    effectif: valeurs.length,
    valeurs,
    minimum: valeurs[0]!,
    maximum: valeurs[valeurs.length - 1]!,
    moyenne: moyenne(valeurs),
    mediane: mediane(valeurs),
    centile85: centile(valeurs, 0.85),
    echantillonInsuffisant: valeurs.length < SEUIL_ECHANTILLON,
  };
}

/** Les tailles connues dans leur ordre naturel, les autres ensuite par médiane croissante. */
function ordonner(stats: StatistiquesTaille[]): StatistiquesTaille[] {
  return [...stats].sort((a, b) => {
    const rangA = ORDRE_TAILLES_CONNU.indexOf(a.taille);
    const rangB = ORDRE_TAILLES_CONNU.indexOf(b.taille);
    if (rangA !== -1 && rangB !== -1) return rangA - rangB;
    if (rangA !== -1) return -1;
    if (rangB !== -1) return 1;
    return a.mediane - b.mediane;
  });
}

export function etalonnerTailles(historique: readonly MesureHistorique[]): Resultat<Etalonnage> {
  if (historique.length === 0) {
    return echec(["Aucune demande terminée : saisissez au moins une ligne « taille JP »."]);
  }
  const erreurs: string[] = [];
  const parTaille = new Map<string, number[]>();
  historique.forEach((mesure, index) => {
    const ligne = mesure.ligne ?? index + 1;
    const taille = normaliserTaille(mesure.taille);
    if (taille.length === 0) {
      erreurs.push(`Ligne ${ligne} : la taille est vide.`);
      return;
    }
    if (!estFini(mesure.jp) || mesure.jp <= 0) {
      erreurs.push(`Ligne ${ligne} : les JP doivent être un nombre positif.`);
      return;
    }
    const liste = parTaille.get(taille) ?? [];
    liste.push(mesure.jp);
    parTaille.set(taille, liste);
  });
  if (erreurs.length > 0) return echec(erreurs);

  const tailles = ordonner([...parTaille.entries()].map(([taille, jp]) => statistiquesDe(taille, jp)));
  const recouvrements: Recouvrement[] = [];
  for (let i = 0; i + 1 < tailles.length; i++) {
    const petite = tailles[i]!;
    const grande = tailles[i + 1]!;
    if (petite.centile85 > grande.mediane) {
      recouvrements.push({ tailleInferieure: petite.taille, tailleSuperieure: grande.taille });
    }
  }
  return reussite({ tailles, recouvrements });
}

/**
 * Fourchette d'une taille en JP et en dollars.
 *
 * Choix pédagogique : le haut de la fourchette est le 85e centile arrondi à
 * l'unité SUPÉRIEURE. On ne s'engage pas sur 20,6 JP, et arrondir vers le
 * bas ferait passer sous le niveau de confiance annoncé. La médiane reste
 * telle quelle. Sur les données du cours : M donne 13 à 21 JP, soit
 * 7 800 $ à 12 600 $ à 600 $ le JP.
 */
export type Fourchette = {
  readonly jpBas: number;
  readonly jpHaut: number;
  readonly coutBas: number;
  readonly coutHaut: number;
};


export function chiffrerFourchette(stat: StatistiquesTaille, coutParJP: number): Resultat<Fourchette> {
  if (!estFini(coutParJP) || coutParJP < 0 || coutParJP > COUT_PAR_JP_MAXIMUM) {
    return echec(["Le coût par JP doit être compris entre 0 et 100 000 $."]);
  }
  const jpBas = stat.mediane;
  const jpHaut = Math.ceil(stat.centile85);
  return reussite({ jpBas, jpHaut, coutBas: jpBas * coutParJP, coutHaut: jpHaut * coutParJP });
}

/** La taille utilisée dans la phrase d'exemple : M si elle existe, sinon la première. */
export function tailleDeReference(etalonnage: Etalonnage, preferee = "M"): StatistiquesTaille | undefined {
  return etalonnage.tailles.find((t) => t.taille === preferee) ?? etalonnage.tailles[0];
}
