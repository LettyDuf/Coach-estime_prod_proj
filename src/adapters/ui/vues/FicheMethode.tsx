import type { Methode } from "@domain/index";
import { FICHES_METHODES } from "@content/methodes";

/** Bas de page commun aux trois méthodes : quand l'utiliser, limites, origine. */
export function RepereMethode({ methode }: { readonly methode: Methode }) {
  const fiche = FICHES_METHODES[methode];
  return (
    <section aria-label={`Repères sur la méthode ${fiche.nom}`}>
      <h2>Quand l'utiliser, et ses limites</h2>
      <div className="grille-3">
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>Quand l'utiliser</h3>
          <ul>
            {fiche.quandUtiliser.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>Ses limites</h3>
          <ul>
            {fiche.limites.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>D'où elle vient</h3>
          <p>{fiche.origine}</p>
        </div>
      </div>
    </section>
  );
}
