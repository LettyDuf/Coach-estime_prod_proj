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
      { taille: "M", jp: 12 },
      { taille: "S", jp: 4 },
      { taille: "L", jp: 26.5 },
    ]);
  });

  it("ignore les lignes vides et signale les lignes illisibles", () => {
    const r = lireHistorique("M 12\n\nM\n12 M\nM 12 13\nS 4");
    expect(r.mesures).toHaveLength(2);
    expect(r.lignesIllisibles).toEqual([2, 3, 4]);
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
