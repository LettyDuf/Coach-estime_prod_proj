/**
 * Choisir la méthode selon la demande du projet et l'historique disponible.
 *
 * Fonction qui décide : chaque combinaison est couverte par un test.
 */

export type NatureDemande = "demande-isolee" | "lot-avec-date" | "part-equipe-durable";

export type HistoriqueDisponible =
  | "jp-par-demande"
  | "elements-par-semaine"
  | "les-deux"
  | "aucun";

export type Methode = "capacite" | "tailles" | "debit";

/** Mise en garde à afficher avec la recommandation. */
export type Prudence =
  | "tailles-non-etalonnees"
  | "somme-de-medianes"
  | "commencer-a-collecter";

export type Recommandation = {
  readonly methode: Methode;
  readonly complement: Methode | null;
  readonly prudence: Prudence | null;
};

function aJpParDemande(h: HistoriqueDisponible): boolean {
  return h === "jp-par-demande" || h === "les-deux";
}

function aDebit(h: HistoriqueDisponible): boolean {
  return h === "elements-par-semaine" || h === "les-deux";
}

export function recommanderMethode(demande: NatureDemande, historique: HistoriqueDisponible): Recommandation {
  switch (demande) {
    case "part-equipe-durable":
      return {
        methode: "capacite",
        complement: aDebit(historique) ? "debit" : null,
        prudence: historique === "aucun" ? "commencer-a-collecter" : null,
      };
    case "demande-isolee":
      return {
        methode: "tailles",
        complement: null,
        prudence: aJpParDemande(historique) ? null : "tailles-non-etalonnees",
      };
    case "lot-avec-date":
      if (aDebit(historique)) {
        return { methode: "debit", complement: "capacite", prudence: null };
      }
      if (aJpParDemande(historique)) {
        return { methode: "tailles", complement: "capacite", prudence: "somme-de-medianes" };
      }
      return { methode: "capacite", complement: null, prudence: "commencer-a-collecter" };
  }
}
