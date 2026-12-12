/**
 * CANARI D'ISOLEMENT HEXAGONAL.
 *
 * Vérifie le sens des dépendances entre couches :
 * - src/domain ne dépend que de lui-même, et n'utilise ni API du navigateur,
 *   ni horloge, ni hasard non injecté ;
 * - src/content ne dépend que du domaine ;
 * - src/adapters ne dépend jamais de src/app (le point de composition).
 *
 * Tous les imports sont vus : « from "x" », « import "x" », « import("x") »
 * et « export ... from "x" ». Les chemins relatifs sont résolus : sortir du
 * domaine par « ../ » est détecté comme le reste.
 *
 * S'il casse : on corrige le code, on ne contourne pas le test.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const SRC = path.resolve(import.meta.dirname, "../../src");
const ALIAS: Record<string, string> = {
  "@domain": "domain",
  "@content": "content",
  "@adapters": "adapters",
  "@app": "app",
};

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = path.join(dossier, nom);
    return statSync(chemin).isDirectory() ? fichiers(chemin) : /\.(ts|tsx)$/.test(chemin) ? [chemin] : [];
  });
}

/** Tous les modules importés par un fichier, chemins relatifs et alias résolus en couche. */
function dependances(fichier: string): string[] {
  const source = readFileSync(fichier, "utf8");
  const motifs = [/\bfrom\s+["']([^"']+)["']/g, /\bimport\s+["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']/g];
  const brutes = motifs.flatMap((m) => [...source.matchAll(m)].map((r) => r[1]!));
  return brutes.map((cible) => {
    if (cible.startsWith(".")) return path.relative(SRC, path.resolve(path.dirname(fichier), cible)).split(path.sep)[0]!;
    const alias = Object.keys(ALIAS).find((a) => cible === a || cible.startsWith(`${a}/`));
    return alias ? ALIAS[alias]! : `paquet:${cible}`;
  });
}

const sansCommentaires = (code: string) => code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
const nom = (f: string) => path.relative(SRC, f);

describe("canari : sens des dépendances entre couches", () => {
  const domaine = fichiers(path.join(SRC, "domain"));
  const contenu = fichiers(path.join(SRC, "content"));
  const adaptateurs = fichiers(path.join(SRC, "adapters"));

  it("surveille bien des fichiers dans chaque couche", () => {
    expect(domaine.length).toBeGreaterThan(5);
    expect(contenu.length).toBeGreaterThan(3);
    expect(adaptateurs.length).toBeGreaterThan(5);
  });

  it.each(domaine.map((f) => [nom(f), f]))("%s ne dépend que du domaine", (_n, f) => {
    expect(dependances(f).filter((c) => c !== "domain")).toEqual([]);
  });

  it.each(domaine.map((f) => [nom(f), f]))("%s n'utilise ni navigateur, ni horloge, ni hasard non injecté", (_n, f) => {
    expect(sansCommentaires(readFileSync(f, "utf8"))).not.toMatch(
      /\b(window|document|localStorage|sessionStorage|fetch|navigator|crypto|performance|globalThis)\b|Math\.random|Date\.now|new Date\(/,
    );
  });

  it.each(contenu.map((f) => [nom(f), f]))("%s ne dépend que du domaine et du contenu", (_n, f) => {
    expect(dependances(f).filter((c) => c !== "domain" && c !== "content")).toEqual([]);
  });

  it.each(adaptateurs.map((f) => [nom(f), f]))("%s ne dépend pas du point de composition", (_n, f) => {
    expect(dependances(f)).not.toContain("app");
  });

  it("détecte bien une sortie du domaine par chemin relatif (contrôle du canari lui-même)", () => {
    const faux = path.join(SRC, "domain", "faux.ts");
    const resolu = path.relative(SRC, path.resolve(path.dirname(faux), "../adapters/ui/App")).split(path.sep)[0];
    expect(resolu).toBe("adapters");
  });
});
