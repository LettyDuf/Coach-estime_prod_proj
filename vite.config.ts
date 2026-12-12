import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const paquet = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf8")) as {
  version: string;
};

/**
 * Date affichée en pied de page : celle du dernier commit, pour que deux
 * constructions du même code donnent exactement le même fichier.
 */
function dateDuCode(): string {
  try {
    return execSync("git log -1 --format=%cs", { cwd: import.meta.dirname, encoding: "utf8" }).trim() || "inconnue";
  } catch {
    return "inconnue";
  }
}

/**
 * Politique de sécurité du contenu, injectée dans le livrable uniquement
 * (en mode développement elle bloquerait les scripts servis par Vite).
 * Elle interdit toute connexion sortante : même une future dépendance ne
 * pourrait pas envoyer de données.
 */
export const POLITIQUE_SECURITE =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";

function politiqueDeSecuriteAuBuild(): Plugin {
  return {
    name: "politique-securite-au-build",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        "<meta charset=\"UTF-8\" />",
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${POLITIQUE_SECURITE}" />`,
      );
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile(), politiqueDeSecuriteAuBuild()],
  define: {
    __VERSION_OUTIL__: JSON.stringify(paquet.version),
    __DATE_CONSTRUCTION__: JSON.stringify(dateDuCode()),
  },
  resolve: {
    alias: {
      "@domain": path.resolve(import.meta.dirname, "src/domain"),
      "@content": path.resolve(import.meta.dirname, "src/content"),
      "@adapters": path.resolve(import.meta.dirname, "src/adapters"),
      "@app": path.resolve(import.meta.dirname, "src/app"),
    },
  },
  build: {
    target: "es2022",
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
  },
});
