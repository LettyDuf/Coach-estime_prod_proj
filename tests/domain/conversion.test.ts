import { convertirDelai } from "@domain/index";

describe("conversion d'un délai en JP et en coût", () => {
  it("reproduit l'exemple du cours : 6 semaines × 13,5 JP = 81 JP, soit 48 600 $", () => {
    const r = convertirDelai(6, 13.5, 600);
    expect(r).toEqual({ ok: true, valeur: { jp: 81, cout: 48600 } });
  });

  it("refuse des JP par semaine nuls et un coût négatif", () => {
    const r = convertirDelai(6, 0, -5);
    expect(!r.ok && r.erreurs.length).toBe(2);
  });
});
