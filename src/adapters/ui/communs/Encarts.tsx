import type { ReactNode } from "react";

export function Erreurs({ erreurs }: { readonly erreurs: readonly string[] }) {
  if (erreurs.length === 0) return null;
  return (
    <div className="erreurs" role="alert">
      <p>Le calcul attend une correction :</p>
      <ul>
        {erreurs.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

type Genre = "retenir" | "piege" | "phrase" | "neutre";
const ETIQUETTES: Record<Genre, string> = {
  retenir: "À retenir",
  piege: "Piège",
  phrase: "Ce que vous dites au projet",
  neutre: "",
};

export function Encart({ genre, titre, children }: { readonly genre: Genre; readonly titre?: string; readonly children: ReactNode }) {
  const etiquette = titre ?? ETIQUETTES[genre];
  return (
    <div className={`encart ${genre}`}>
      {etiquette ? <p className="etiquette">{etiquette}</p> : null}
      {children}
    </div>
  );
}

export type LigneCalcul = { readonly libelle: string; readonly operation: string; readonly total?: boolean };

/** Calcul posé ligne par ligne, pour qu'un débutant puisse le refaire à la main. */
export function Calcul({ lignes, titre }: { readonly lignes: readonly LigneCalcul[]; readonly titre: string }) {
  return (
    <section aria-label={titre}>
      <h3>{titre}</h3>
      <ol className="calcul">
        {lignes.map((l) => (
          <li key={l.libelle} className={l.total ? "total" : undefined}>
            <span className="libelle">{l.libelle}</span>
            <span className="operation">{l.operation}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ChiffreCle({ valeur, legende, misEnAvant = false }: { readonly valeur: string; readonly legende: string; readonly misEnAvant?: boolean }) {
  return (
    <div className={`chiffre-cle${misEnAvant ? " mis-en-avant" : ""}`}>
      <span className="valeur">{valeur}</span>
      <span className="legende">{legende}</span>
    </div>
  );
}

export function IconeCadenas() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
