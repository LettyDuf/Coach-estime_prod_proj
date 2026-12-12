import { FICHES_METHODES, ORDRE_METHODES } from "@content/methodes";
import { CONFIDENTIALITE } from "@content/reperes";
import { IconeCadenas } from "../communs/Encarts";
import type { AllerA } from "./types";

const COULEUR = { capacite: "var(--methode-capacite)", tailles: "var(--methode-tailles)", debit: "var(--methode-debit)" } as const;

export function VueAccueil({ allerA }: { readonly allerA: AllerA }) {
  return (
    <>
      <p className="chapeau">
        Un projet vous demande « combien de JP ? ». Il existe trois façons de répondre. Chacune répond à une question différente,
        et c'est ce qui permet de choisir la bonne.
      </p>
      <div className="grille-3">
        {ORDRE_METHODES.map((id) => {
          const fiche = FICHES_METHODES[id];
          return (
            <article key={id} className="carte carte-methode" style={{ ["--couleur-methode" as string]: COULEUR[id] }}>
              <h2 style={{ marginTop: 0, fontSize: "var(--taille-m)" }}>
                <span className="pastille" aria-hidden="true" />
                {fiche.numero}. {fiche.nom}
              </h2>
              <p className="question">{fiche.question}</p>
              <p>{fiche.principe}</p>
              <p className="action">
                <button type="button" className="bouton secondaire" onClick={() => allerA(id)}>
                  Explorer la méthode {fiche.numero}
                </button>
              </p>
            </article>
          );
        })}
      </div>

      <h2>Par où commencer ?</h2>
      <div className="grille-3">
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>Apprendre</h3>
          <p>Ouvrez les méthodes dans l'ordre. Chaque calcul est posé ligne par ligne, avec la formule Excel pour le vérifier.</p>
        </div>
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>Pratiquer</h3>
          <p>Répondez à deux questions pour savoir quelle méthode convient à une demande réelle.</p>
          <button type="button" className="bouton" onClick={() => allerA("choisir")}>
            Choisir ma méthode
          </button>
        </div>
        <div className="carte">
          <h3 style={{ marginTop: 0 }}>Animer</h3>
          <p>Un déroulé de 90 minutes, cinq scénarios et leurs réponses défendables, à projeter.</p>
          <button type="button" className="bouton secondaire" onClick={() => allerA("atelier")}>
            Préparer un atelier
          </button>
        </div>
      </div>

      <div className="bandeau-confidentialite">
        <IconeCadenas />
        <p>{CONFIDENTIALITE[0]}</p>
      </div>
    </>
  );
}
