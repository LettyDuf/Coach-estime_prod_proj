import { lireHistorique, lireNombres } from "@adapters/saisie/lireSaisie";
import { createSourceAGraine } from "@adapters/hasard/sourcesHasard";

describe("lecture des nombres collés", () => {
  it("accepte espaces, tabulations, points-virgules et retours à la ligne", () => {
    expect(lireNombres("3 5\t2;4\n6").nombres).toEqual([3, 5, 2, 4, 6]);
  });

  it("lit la virgule et le point comme séparateur décimal", () => {
    expect(lireNombres("8,5 7.25").nombres).toEqual([8.5, 7.25]);
  });

  it("signale ce qui n'est pas un nombre, sans planter", () => {
    expect(lireNombres("3 abc 4 1e9 <b>")).toEqual({ nombres: [3, 4], illisibles: ["abc", "1e9", "<b>"] });
  });

  it("ignore un texte vide", () => {
    expect(lireNombres("   \n ")).toEqual({ nombres: [], illisibles: [] });
  });
});

describe("lecture d'un historique taille / JP", () => {
  it("lit une ligne par demande, collée depuis Excel ou tapée", () => {
    expect(lireHistorique("M 12\nS;4\nL\t26,5").mesures).toEqual([
      { taille: "M", jp: 12, ligne: 1 },
      { taille: "S", jp: 4, ligne: 2 },
      { taille: "L", jp: 26.5, ligne: 3 },
    ]);
  });

  it("ignore les lignes vides et numérote les lignes comme dans la zone de saisie", () => {
    const r = lireHistorique("M 12\n\nM\n12 M\nM 12 13\nS 4");
    expect(r.mesures.map((m) => m.ligne)).toEqual([1, 6]);
    expect(r.lignesIllisibles).toEqual([3, 4, 5]);
  });

  it("refuse une taille qui est un nombre", () => {
    expect(lireHistorique("12 13").lignesIllisibles).toEqual([1]);
  });

  it("transmet au domaine le vrai numéro de ligne d'une valeur refusée", async () => {
    const { etalonnerTailles } = await import("@domain/index");
    const lecture = lireHistorique("M 10\nligne illisible\nM 0");
    expect(lecture.lignesIllisibles).toEqual([2]);
    const r = etalonnerTailles(lecture.mesures);
    expect(!r.ok && r.erreurs).toEqual(["Ligne 3 : les JP doivent être un nombre positif."]);
  });
});

describe("source de hasard à graine", () => {
  it("rend des entiers dans [0, maximum) et répète la même suite pour la même graine", () => {
    const a = createSourceAGraine(3);
    const b = createSourceAGraine(3);
    const tirages = Array.from({ length: 1000 }, () => a.entier(8));
    expect(tirages.every((t) => t >= 0 && t < 8 && Number.isInteger(t))).toBe(true);
    expect(Array.from({ length: 1000 }, () => b.entier(8))).toEqual(tirages);
    expect(new Set(tirages).size).toBe(8);
  });
});
