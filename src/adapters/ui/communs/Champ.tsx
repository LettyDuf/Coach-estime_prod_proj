import { useId } from "react";

type Proprietes = {
  readonly libelle: string;
  readonly valeur: string;
  readonly surChangement: (valeur: string) => void;
  readonly aide?: string;
  readonly suffixe?: string;
  readonly invalide?: boolean;
  readonly multiligne?: boolean;
};

/**
 * Champ de saisie libellé. Texte libre plutôt que type="number" : on
 * accepte la virgule décimale française, que type="number" refuse selon
 * les navigateurs.
 */
export function Champ({ libelle, valeur, surChangement, aide, suffixe, invalide = false, multiligne = false }: Proprietes) {
  const id = useId();
  const idAide = `${id}-aide`;
  const communs = {
    id,
    value: valeur,
    "aria-invalid": invalide,
    "aria-describedby": aide ? idAide : undefined,
    spellCheck: false,
  };
  return (
    <div className="champ">
      <label htmlFor={id}>
        {libelle}
        {suffixe ? <span className="aide"> ({suffixe})</span> : null}
      </label>
      {multiligne ? (
        <textarea {...communs} onChange={(e) => surChangement(e.target.value)} />
      ) : (
        <input {...communs} type="text" inputMode="decimal" onChange={(e) => surChangement(e.target.value)} />
      )}
      {aide ? (
        <span className="aide" id={idAide}>
          {aide}
        </span>
      ) : null}
    </div>
  );
}
