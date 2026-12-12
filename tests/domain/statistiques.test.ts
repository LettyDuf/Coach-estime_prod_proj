import { centile, mediane, moyenne } from "@domain/index";

/** Valeurs de l'exemple pédagogique, vérifiables dans Excel. */
const DEMANDES_M = [8, 10, 11, 12, 12, 14, 15, 18, 22, 30];

describe("statistiques, alignées sur Excel", () => {
  it("la moyenne vaut =MOYENNE(...)", () => {
    expect(moyenne(DEMANDES_M)).toBeCloseTo(15.2, 10);
  });

  it("la médiane vaut =MEDIANE(...), nombre pair de valeurs", () => {
    expect(mediane(DEMANDES_M)).toBe(13);
  });

  it("la médiane d'un nombre impair de valeurs est la valeur du milieu", () => {
    expect(mediane([5, 1, 9])).toBe(5);
  });

  it("le 85e centile vaut =CENTILE.INCLUSE(...;0,85)", () => {
    expect(centile(DEMANDES_M, 0.85)).toBeCloseTo(20.6, 10);
  });

  it("le centile ne dépend pas de l'ordre de saisie", () => {
    expect(centile([30, 8, 22, 10, 18, 11, 15, 12, 14, 12], 0.85)).toBeCloseTo(20.6, 10);
  });

  it("les bornes 0 et 1 donnent le minimum et le maximum", () => {
    expect(centile(DEMANDES_M, 0)).toBe(8);
    expect(centile(DEMANDES_M, 1)).toBe(30);
  });

  it("une seule valeur donne cette valeur pour tout centile", () => {
    expect(centile([7], 0.85)).toBe(7);
  });

  it("refuse une liste vide plutôt que de rendre NaN", () => {
    expect(() => moyenne([])).toThrow(RangeError);
    expect(() => centile([], 0.5)).toThrow(RangeError);
  });

  it("refuse un p hors de [0, 1]", () => {
    expect(() => centile([1, 2], 1.5)).toThrow(RangeError);
    expect(() => centile([1, 2], Number.NaN)).toThrow(RangeError);
  });
});
