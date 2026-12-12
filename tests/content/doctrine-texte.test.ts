/**
 * Doctrine éditoriale : aucun tiret long ni tiret moyen dans le texte
 * produit par l'outil, et aucune ressource chargée depuis Internet.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "../../src");

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = path.join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : /\.(ts|tsx|css)$/.test(chemin) ? [chemin] : [];
  });
}

describe("doctrine éditoriale et confidentialité", () => {
  it.each(fichiers(RACINE).map((f) => [path.relative(RACINE, f), f]))("%s ne contient ni tiret long ni tiret moyen", (_n, f) => {
    expect(readFileSync(f, "utf8")).not.toMatch(/[–—]/);
  });

  it.each(fichiers(RACINE).map((f) => [path.relative(RACINE, f), f]))("%s ne charge rien depuis Internet", (_n, f) => {
    expect(readFileSync(f, "utf8")).not.toMatch(/https?:\/\/|fetch\(|XMLHttpRequest|localStorage|sessionStorage/);
  });
});
