/**
 * Ce dont l'interface a besoin, fourni par le point de composition.
 * L'interface ne choisit jamais elle-même ses adaptateurs.
 */
import type { SourceHasard } from "@domain/index";

export type Dependances = {
  readonly hasardPourGraine: (graine: number) => SourceHasard;
};
