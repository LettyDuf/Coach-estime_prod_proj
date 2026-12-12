import { calculerAchatCapacite, type ParametresCapacite } from "@domain/index";

const EXEMPLE: ParametresCapacite = {
  personnes: 6,
  joursParSprint: 10,
  partReserveePourcent: 45,
  nombreSprints: 6,
  coutParJP: 600,
};

describe("achat de capacité", () => {
  it("reproduit l'exemple du cours : 27 JP par sprint, 16 200 $ par sprint, 97 200 $ au total", () => {
    const r = calculerAchatCapacite(EXEMPLE);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.valeur.jpEquipeParSprint).toBe(60);
    expect(r.valeur.jpReservesParSprint).toBe(27);
    expect(r.valeur.jpTotal).toBe(162);
    expect(r.valeur.coutParSprint).toBe(16200);
    expect(r.valeur.coutTotal).toBe(97200);
  });

  it("accepte une part de 100 % et un coût nul", () => {
    const r = calculerAchatCapacite({ ...EXEMPLE, partReserveePourcent: 100, coutParJP: 0 });
    expect(r.ok && r.valeur.jpReservesParSprint).toBe(60);
    expect(r.ok && r.valeur.coutTotal).toBe(0);
  });

  it.each([
    ["personnes à 0", { personnes: 0 }],
    ["plus de 50 personnes", { personnes: 51 }],
    ["coût au-delà de 100 000 $", { coutParJP: 100001 }],
    ["personnes non entières", { personnes: 2.5 }],
    ["jours à 0", { joursParSprint: 0 }],
    ["part à 0 %", { partReserveePourcent: 0 }],
    ["part au-delà de 100 %", { partReserveePourcent: 120 }],
    ["sprints non entiers", { nombreSprints: 1.5 }],
    ["coût négatif", { coutParJP: -1 }],
    ["valeur NaN", { personnes: Number.NaN }],
    ["valeur infinie", { coutParJP: Number.POSITIVE_INFINITY }],
  ])("refuse %s avec un message", (_nom, modification) => {
    const r = calculerAchatCapacite({ ...EXEMPLE, ...modification });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.erreurs.length).toBe(1);
  });

  it("cumule les erreurs pour tout signaler d'un coup", () => {
    const r = calculerAchatCapacite({ ...EXEMPLE, personnes: 0, nombreSprints: 0 });
    expect(!r.ok && r.erreurs.length).toBe(2);
  });
});
