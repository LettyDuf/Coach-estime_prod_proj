import { recommanderMethode, type HistoriqueDisponible, type NatureDemande, type Recommandation } from "@domain/index";

/** Table de décision complète : 3 natures de demande × 4 historiques. */
const TABLE: Array<[NatureDemande, HistoriqueDisponible, Recommandation]> = [
  ["demande-isolee", "jp-par-demande", { methode: "tailles", complement: null, prudence: null }],
  ["demande-isolee", "les-deux", { methode: "tailles", complement: null, prudence: null }],
  ["demande-isolee", "elements-par-semaine", { methode: "tailles", complement: null, prudence: "tailles-non-etalonnees" }],
  ["demande-isolee", "aucun", { methode: "tailles", complement: null, prudence: "tailles-non-etalonnees" }],
  ["lot-avec-date", "elements-par-semaine", { methode: "debit", complement: "capacite", prudence: null }],
  ["lot-avec-date", "les-deux", { methode: "debit", complement: "capacite", prudence: null }],
  ["lot-avec-date", "jp-par-demande", { methode: "tailles", complement: "capacite", prudence: "somme-de-medianes" }],
  ["lot-avec-date", "aucun", { methode: "capacite", complement: null, prudence: "commencer-a-collecter" }],
  ["part-equipe-durable", "elements-par-semaine", { methode: "capacite", complement: "debit", prudence: null }],
  ["part-equipe-durable", "les-deux", { methode: "capacite", complement: "debit", prudence: null }],
  ["part-equipe-durable", "jp-par-demande", { methode: "capacite", complement: null, prudence: null }],
  ["part-equipe-durable", "aucun", { methode: "capacite", complement: null, prudence: "commencer-a-collecter" }],
];

describe("choix de la méthode", () => {
  it.each(TABLE)("%s + %s", (demande, historique, attendu) => {
    expect(recommanderMethode(demande, historique)).toEqual(attendu);
  });
});
