/**
 * Point de composition : le seul endroit où l'on branche les adaptateurs
 * concrets. Remplacer la source de hasard, ou plus tard ajouter un
 * enregistrement local, se fait ici et nulle part ailleurs.
 *
 * Choix assumé : aucune persistance. L'outil sert en atelier et sur des
 * postes partagés ; rien de ce qui est saisi ne doit survivre à la page.
 */
import { createSourceAGraine } from "@adapters/hasard/sourcesHasard";
import type { Dependances } from "@adapters/ui/dependances";

export function composerDependances(): Dependances {
  return { hasardPourGraine: createSourceAGraine };
}
