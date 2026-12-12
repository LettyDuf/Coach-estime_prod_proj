import { PLAFOND_SEMAINES, prevoirParDebit, SEMAINES_HISTORIQUE_CONSEILLEES, type ParametresPrevision } from "@domain/index";
import { createSourceAGraine } from "@adapters/hasard/sourcesHasard";

const EXEMPLE: ParametresPrevision = {
  debitsHebdomadaires: [3, 5, 2, 4, 6, 3, 4, 5],
  nombreElements: 20,
  nombreSimulations: 10000,
};

describe("prévision par le débit (Monte-Carlo)", () => {
  it("donne un délai naïf de 5 semaines pour 20 éléments à 4 par semaine", () => {
    const r = prevoirParDebit(EXEMPLE, createSourceAGraine(1));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valeur.debitMoyen).toBe(4);
    expect(r.valeur.delaiNaif).toBe(5);
  });

  it("montre que le délai naïf n'est tenu qu'environ une fois sur deux", () => {
    const r = prevoirParDebit(EXEMPLE, createSourceAGraine(1));
    if (!r.ok) throw new Error("prévision attendue");
    // Valeur de référence du cours : 56 % sur 10 000 simulations.
    expect(r.valeur.probabiliteDelaiNaif).toBeGreaterThan(0.52);
    expect(r.valeur.probabiliteDelaiNaif).toBeLessThan(0.6);
    expect(r.valeur.delai85).toBe(6);
    expect(r.valeur.delai95).toBe(7);
  });

  it("produit des parts cumulées croissantes qui finissent à 100 %", () => {
    const r = prevoirParDebit(EXEMPLE, createSourceAGraine(42));
    if (!r.ok) throw new Error("prévision attendue");
    const cumuls = r.valeur.frequences.map((f) => f.partCumulee);
    expect([...cumuls].sort((a, b) => a - b)).toEqual(cumuls);
    expect(cumuls[cumuls.length - 1]).toBeCloseTo(1, 12);
    const total = r.valeur.frequences.reduce((s, f) => s + f.simulations, 0);
    expect(total).toBe(10000);
  });

  it("est reproductible avec la même graine", () => {
    const a = prevoirParDebit(EXEMPLE, createSourceAGraine(7));
    const b = prevoirParDebit(EXEMPLE, createSourceAGraine(7));
    expect(a).toEqual(b);
  });

  it("donne un délai certain quand le débit est constant", () => {
    const r = prevoirParDebit({ ...EXEMPLE, debitsHebdomadaires: [4, 4, 4] }, createSourceAGraine(1));
    if (!r.ok) throw new Error("prévision attendue");
    expect(r.valeur.frequences).toEqual([{ semaines: 5, simulations: 10000, part: 1, partCumulee: 1 }]);
    expect(r.valeur.probabiliteDelaiNaif).toBe(1);
    expect(r.valeur.historiqueCourt).toBe(true);
  });

  it("s'arrête au plafond au lieu de boucler sans fin", () => {
    const r = prevoirParDebit(
      { debitsHebdomadaires: [0, 0, 1], nombreElements: 10000, nombreSimulations: 100 },
      createSourceAGraine(1),
    );
    if (!r.ok) throw new Error("prévision attendue");
    expect(r.valeur.simulationsPlafonnees).toBe(100);
    expect(r.valeur.delai50).toBe(PLAFOND_SEMAINES);
    expect(r.valeur.delai85Atteignable).toBe(false);
  });

  it("refuse d'annoncer un délai à 85 % quand une partie seulement des simulations est plafonnée", () => {
    // Cas reproduit par le panel : environ la moitié des simulations n'aboutit pas.
    const r = prevoirParDebit(
      { debitsHebdomadaires: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1], nombreElements: 52, nombreSimulations: 2000 },
      createSourceAGraine(1),
    );
    if (!r.ok) throw new Error("prévision attendue");
    expect(r.valeur.simulationsPlafonnees).toBeGreaterThan(0);
    expect(r.valeur.simulationsPlafonnees).toBeLessThan(2000);
    expect(r.valeur.delai85Atteignable).toBe(false);
  });

  it("annonce le délai à 85 % dans le cas du cours", () => {
    const r = prevoirParDebit(EXEMPLE, createSourceAGraine(1));
    expect(r.ok && r.valeur.delai85Atteignable).toBe(true);
  });

  it(`considère l'historique comme court sous ${SEMAINES_HISTORIQUE_CONSEILLEES} semaines seulement`, () => {
    const sept = prevoirParDebit({ ...EXEMPLE, debitsHebdomadaires: [3, 5, 2, 4, 6, 3, 4] }, createSourceAGraine(1));
    const huit = prevoirParDebit(EXEMPLE, createSourceAGraine(1));
    expect(sept.ok && sept.valeur.historiqueCourt).toBe(true);
    expect(huit.ok && huit.valeur.historiqueCourt).toBe(false);
  });

  it.each([
    ["moins de 3 semaines", { debitsHebdomadaires: [4, 5] }],
    ["un débit négatif", { debitsHebdomadaires: [4, -1, 5] }],
    ["un débit décimal", { debitsHebdomadaires: [4, 2.5, 5] }],
    ["toutes les semaines à zéro", { debitsHebdomadaires: [0, 0, 0] }],
    ["zéro élément", { nombreElements: 0 }],
    ["plus de 10 000 éléments", { nombreElements: 10001 }],
    ["plus de 100 000 simulations", { nombreSimulations: 100001 }],
    ["trop peu de simulations", { nombreSimulations: 10 }],
  ])("refuse %s", (_nom, modification) => {
    expect(prevoirParDebit({ ...EXEMPLE, ...modification }, createSourceAGraine(1)).ok).toBe(false);
  });
});
