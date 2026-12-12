import { formaterArgent, formaterProbabilite } from "@adapters/ui/communs/format";

const net = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");

describe("mise en forme des probabilités et des montants", () => {
  it("n'affiche jamais 100 % pour une probabilité qui n'est pas certaine", () => {
    expect(net(formaterProbabilite(0.997))).toBe("plus de 99 %");
    expect(net(formaterProbabilite(1))).toBe("100 %");
  });

  it("n'affiche jamais 0 % pour une probabilité qui n'est pas nulle", () => {
    expect(net(formaterProbabilite(0.001))).toBe("moins de 1 %");
    expect(net(formaterProbabilite(0))).toBe("0 %");
  });

  it("arrondit les probabilités ordinaires au pour cent", () => {
    expect(net(formaterProbabilite(0.934))).toBe("93 %");
  });

  it("formate les montants en dollars canadiens, sans décimales", () => {
    expect(net(formaterArgent(97200))).toBe("97 200 $");
  });
});
