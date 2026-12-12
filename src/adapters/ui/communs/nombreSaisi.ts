import { lireNombre } from "@adapters/saisie/lireSaisie";

/** Texte saisi vers nombre ; NaN si illisible, pour que le domaine le signale. */
export function nombreSaisi(texte: string): number {
  return lireNombre(texte) ?? Number.NaN;
}
