import { useState } from "react";
import { recommanderMethode, type HistoriqueDisponible, type NatureDemande } from "@domain/index";
import { OPTIONS_DEMANDE, OPTIONS_HISTORIQUE, TEXTE_COMPLEMENT, TEXTES_PRUDENCE } from "@content/choix";
import { FICHES_METHODES } from "@content/methodes";
import { Encart } from "../communs/Encarts";
import type { AllerA } from "./types";

function GroupeRadio<T extends string>({
  legende,
  nom,
  options,
  valeur,
  surChoix,
}: {
  readonly legende: string;
  readonly nom: string;
  readonly options: ReadonlyArray<{ valeur: T; libelle: string; detail: string }>;
  readonly valeur: T | null;
  readonly surChoix: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend>{legende}</legend>
      {options.map((o) => (
        <label key={o.valeur} className="option-radio">
          <input type="radio" name={nom} value={o.valeur} checked={valeur === o.valeur} onChange={() => surChoix(o.valeur)} />
          <span>
            {o.libelle}
            <span className="detail">{o.detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function VueChoisir({ allerA }: { readonly allerA: AllerA }) {
  const [demande, setDemande] = useState<NatureDemande | null>(null);
  const [historique, setHistorique] = useState<HistoriqueDisponible | null>(null);
  const recommandation = demande && historique ? recommanderMethode(demande, historique) : null;

  return (
    <>
      <p className="chapeau">Deux questions suffisent pour choisir. La méthode dépend de ce que le projet demande et des données dont vous disposez.</p>
      <div className="grille-2">
        <div>
          <GroupeRadio legende="1. Que demande le projet ?" nom="demande" options={OPTIONS_DEMANDE} valeur={demande} surChoix={setDemande} />
          <GroupeRadio
            legende="2. Quel historique avez-vous ?"
            nom="historique"
            options={OPTIONS_HISTORIQUE}
            valeur={historique}
            surChoix={setHistorique}
          />
        </div>
        <div aria-live="polite">
          {recommandation ? (
            <div className="carte">
              <p className="etiquette" style={{ margin: 0, fontSize: "var(--taille-xs)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--indigo)", fontWeight: 700 }}>
                Méthode recommandée
              </p>
              <h2 style={{ marginTop: "var(--e2)" }}>
                {FICHES_METHODES[recommandation.methode].numero}. {FICHES_METHODES[recommandation.methode].nom}
              </h2>
              <p className="question" style={{ fontFamily: "var(--police-titre)", fontStyle: "italic" }}>
                {FICHES_METHODES[recommandation.methode].question}
              </p>
              {recommandation.complement ? <p>{TEXTE_COMPLEMENT[recommandation.complement]}</p> : null}
              {recommandation.prudence ? <Encart genre="piege" titre="Prudence">{<p>{TEXTES_PRUDENCE[recommandation.prudence]}</p>}</Encart> : null}
              <button type="button" className="bouton" onClick={() => allerA(recommandation.methode)}>
                Ouvrir la méthode {FICHES_METHODES[recommandation.methode].numero}
              </button>
            </div>
          ) : (
            <div className="carte">
              <p style={{ margin: 0 }}>Répondez aux deux questions : la recommandation s'affichera ici.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
