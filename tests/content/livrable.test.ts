/**
 * Garde-fou sur le fichier réellement ouvert : coach-estimation.html.
 * Il doit porter la politique de sécurité qui bloque toute connexion
 * sortante, et ne contenir aucun moyen d'envoyer ou d'enregistrer des données.
 *
 * Ce test lit le fichier construit : après une modification du code,
 * lancer « npm run build » avant « npm test ».
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const LIVRABLE = path.resolve(import.meta.dirname, "../../coach-estimation.html");

describe("livrable coach-estimation.html", () => {
  const contenu = existsSync(LIVRABLE) ? readFileSync(LIVRABLE, "utf8") : "";

  it("existe", () => {
    expect(contenu.length).toBeGreaterThan(10000);
  });

  it("porte une politique de sécurité qui interdit toute connexion sortante", () => {
    expect(contenu).toMatch(/<meta http-equiv="Content-Security-Policy" content="default-src 'none';/);
  });

  it("ne contient aucun moyen d'envoyer ou d'enregistrer des données", () => {
    expect(contenu).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|document\.cookie/);
  });

  it("est identique à la page en ligne docs/index.html", () => {
    const enLigne = path.resolve(import.meta.dirname, "../../docs/index.html");
    expect(existsSync(enLigne) && readFileSync(enLigne, "utf8") === contenu).toBe(true);
  });

  it("ne charge aucune ressource externe", () => {
    expect(contenu).not.toMatch(/<link\b|<script[^>]+src=|@import|url\(/);
  });
});
