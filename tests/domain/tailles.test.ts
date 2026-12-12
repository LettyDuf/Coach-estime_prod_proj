import { chiffrerFourchette, etalonnerTailles, SEUIL_ECHANTILLON, tailleDeReference, type MesureHistorique } from "@domain/index";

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

describe("bornes et règles de décision de l'étalonnage", () => {
  it(`considère ${SEUIL_ECHANTILLON} demandes comme suffisantes, et ${SEUIL_ECHANTILLON - 1} comme insuffisantes`, () => {
    const cinq = etalonnerTailles(demandes("M", [1, 2, 3, 4, 5]));
    const quatre = etalonnerTailles(demandes("M", [1, 2, 3, 4]));
    expect(cinq.ok && cinq.valeur.tailles[0]!.echantillonInsuffisant).toBe(false);
    expect(quatre.ok && quatre.valeur.tailles[0]!.echantillonInsuffisant).toBe(true);
  });

  it("ne signale pas de recouvrement quand le 85e centile égale exactement la médiane suivante", () => {
    // S : [1,1,1,1,1,1,1,10,10,10] donne un 85e centile de 10 ; M a une médiane de 10.
    const r = etalonnerTailles([...demandes("S", [1, 1, 1, 1, 1, 1, 1, 10, 10, 10]), ...demandes("M", [9, 10, 11])]);
    expect(r.ok && r.valeur.tailles[0]!.centile85).toBe(10);
    expect(r.ok && r.valeur.recouvrements).toEqual([]);
  });

  it("place une taille connue avant une taille inconnue, même si l'inconnue a une plus petite médiane", () => {
    const r = etalonnerTailles([...demandes("Mini", [1]), ...demandes("S", [5])]);
    expect(r.ok && r.valeur.tailles.map((t) => t.taille)).toEqual(["S", "MINI"]);
  });
});

describe("fourchette en JP et en dollars", () => {
  const m = () => {
    const r = etalonnerTailles(demandes("M", [8, 10, 11, 12, 12, 14, 15, 18, 22, 30]));
    if (!r.ok) throw new Error("étalonnage attendu");
    return r.valeur;
  };

  it("reproduit les chiffres du cours : 13 à 21 JP, 7 800 $ à 12 600 $", () => {
    expect(chiffrerFourchette(m().tailles[0]!, 600)).toEqual({
      ok: true,
      valeur: { jpBas: 13, jpHaut: 21, coutBas: 7800, coutHaut: 12600 },
    });
  });

  it("arrondit le haut de la fourchette à l'unité supérieure, jamais en dessous du 85e centile", () => {
    const r = etalonnerTailles(demandes("L", [20, 20, 20, 20, 20, 20, 20, 20, 21, 24]));
    if (!r.ok) throw new Error("étalonnage attendu");
    const stat = r.valeur.tailles[0]!;
    const f = chiffrerFourchette(stat, 1);
    expect(f.ok && f.valeur.jpHaut).toBeGreaterThanOrEqual(stat.centile85);
    expect(f.ok && f.valeur.jpHaut).toBe(Math.ceil(stat.centile85));
  });

  it("refuse un coût négatif, non fini ou au-delà de 100 000 $", () => {
    const stat = m().tailles[0]!;
    expect(chiffrerFourchette(stat, -1).ok).toBe(false);
    expect(chiffrerFourchette(stat, Number.NaN).ok).toBe(false);
    expect(chiffrerFourchette(stat, 100001).ok).toBe(false);
  });

  it("prend M comme taille de référence, sinon la première taille", () => {
    expect(tailleDeReference(m())!.taille).toBe("M");
    const r = etalonnerTailles(demandes("L", [20]));
    expect(r.ok && tailleDeReference(r.valeur)!.taille).toBe("L");
  });
});
