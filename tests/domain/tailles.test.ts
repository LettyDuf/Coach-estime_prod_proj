import { etalonnerTailles, SEUIL_ECHANTILLON, type MesureHistorique } from "@domain/index";

function demandes(taille: string, jp: number[]): MesureHistorique[] {
  return jp.map((v) => ({ taille, jp: v }));
}

describe("étalonnage des tailles", () => {
  it("calcule médiane et 85e centile par taille, comme dans Excel", () => {
    const r = etalonnerTailles(demandes("M", [8, 10, 11, 12, 12, 14, 15, 18, 22, 30]));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const m = r.valeur.tailles[0]!;
    expect(m.taille).toBe("M");
    expect(m.effectif).toBe(10);
    expect(m.mediane).toBe(13);
    expect(m.centile85).toBeCloseTo(20.6, 10);
    expect(m.minimum).toBe(8);
    expect(m.maximum).toBe(30);
    expect(m.echantillonInsuffisant).toBe(false);
  });

  it("range les tailles dans l'ordre naturel, quelle que soit la saisie", () => {
    const r = etalonnerTailles([...demandes("XL", [50]), ...demandes("s", [3]), ...demandes("M", [10])]);
    expect(r.ok && r.valeur.tailles.map((t) => t.taille)).toEqual(["S", "M", "XL"]);
  });

  it("place les tailles inconnues après les connues, par médiane croissante", () => {
    const r = etalonnerTailles([...demandes("Géant", [90]), ...demandes("Moyen", [12]), ...demandes("S", [3])]);
    expect(r.ok && r.valeur.tailles.map((t) => t.taille)).toEqual(["S", "MOYEN", "GÉANT"]);
  });

  it(`signale un échantillon de moins de ${SEUIL_ECHANTILLON} demandes`, () => {
    const r = etalonnerTailles(demandes("XL", [40, 52, 60, 85]));
    expect(r.ok && r.valeur.tailles[0]!.echantillonInsuffisant).toBe(true);
  });

  it("détecte un recouvrement quand le 85e centile de la petite taille dépasse la médiane de la grande", () => {
    const r = etalonnerTailles([...demandes("S", [3, 4, 5, 20, 25]), ...demandes("M", [8, 10, 12, 14, 16])]);
    expect(r.ok && r.valeur.recouvrements).toEqual([{ tailleInferieure: "S", tailleSuperieure: "M" }]);
  });

  it("ne signale pas de recouvrement quand les tailles sont bien séparées", () => {
    const r = etalonnerTailles([...demandes("S", [3, 4, 5, 6, 7]), ...demandes("M", [10, 12, 13, 14, 16])]);
    expect(r.ok && r.valeur.recouvrements).toEqual([]);
  });

  it("refuse un historique vide", () => {
    expect(etalonnerTailles([]).ok).toBe(false);
  });

  it("refuse des JP nuls, négatifs ou non finis, en citant la ligne", () => {
    const r = etalonnerTailles([
      { taille: "M", jp: 0 },
      { taille: "M", jp: -2 },
      { taille: "M", jp: Number.NaN },
      { taille: " ", jp: 3 },
    ]);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.erreurs).toHaveLength(4);
    expect(r.erreurs[0]).toContain("Ligne 1");
  });
});
