/**
 * CANARI D'ISOLEMENT HEXAGONAL.
 *
 * Le domaine doit rester utilisable sans navigateur et sans interface.
 * S'il casse, un fichier de src/domain a importé hors du domaine ou
 * utilise une API du navigateur. On corrige le domaine, on ne contourne
 * pas le test.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const RACINE_DOMAINE = path.resolve(import.meta.dirname, "../../src/domain");

function fichiersTs(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = path.join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiersTs(chemin) : chemin.endsWith(".ts") ? [chemin] : [];
  });
}

describe("canari : le domaine reste pur", () => {
  const fichiers = fichiersTs(RACINE_DOMAINE);

  it("contient des fichiers à surveiller", () => {
    expect(fichiers.length).toBeGreaterThan(5);
  });

  it.each(fichiers.map((f) => [path.relative(RACINE_DOMAINE, f), f]))(
    "%s n'importe que du domaine",
    (_nom, fichier) => {
      const source = readFileSync(fichier, "utf8");
      const imports = [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]!);
      expect(imports.filter((chemin) => !chemin.startsWith("."))).toEqual([]);
    },
  );

  it.each(fichiers.map((f) => [path.relative(RACINE_DOMAINE, f), f]))(
    "%s n'utilise aucune API du navigateur ni Math.random",
    (_nom, fichier) => {
      const code = readFileSync(fichier, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(code).not.toMatch(/\b(window|document|localStorage|sessionStorage|fetch)\b|Math\.random/);
    },
  );
});
