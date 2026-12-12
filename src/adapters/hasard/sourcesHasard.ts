/**
 * Adaptateurs du port SourceHasard.
 *
 * - createSourceAGraine(graine) : générateur mulberry32 déterministe.
 *   Même graine, mêmes tirages : utile en atelier pour retrouver les
 *   chiffres de ses supports, et en test.
 * - createSourceNavigateur() : Math.random(), suffisant pour un exercice
 *   pédagogique (aucun usage cryptographique).
 */
import type { SourceHasard } from "@domain/index";

export function createSourceAGraine(graine: number): SourceHasard {
  let etat = graine >>> 0;
  const suivant = (): number => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    entier: (maximum) => (maximum <= 0 ? 0 : Math.floor(suivant() * maximum)),
  };
}

export function createSourceNavigateur(): SourceHasard {
  return {
    entier: (maximum) => (maximum <= 0 ? 0 : Math.floor(Math.random() * maximum)),
  };
}
