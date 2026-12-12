import { useEffect, useRef, useState } from "react";
import { CITATION } from "@content/reperes";
import type { Dependances } from "./dependances";
import { VueAccueil } from "./vues/VueAccueil";
import { VueAtelier } from "./vues/VueAtelier";
import { VueCapacite } from "./vues/VueCapacite";
import { VueChoisir } from "./vues/VueChoisir";
import { VueDebit } from "./vues/VueDebit";
import { VueReperes } from "./vues/VueReperes";
import { VueTailles } from "./vues/VueTailles";
import { estIdVue, VUES, type IdVue } from "./vues/types";

const TITRES: Record<IdVue, string> = {
  accueil: "Proposer des JP défendables à un projet",
  choisir: "Quelle méthode pour cette demande ?",
  capacite: "Méthode 1 : l'achat de capacité",
  tailles: "Méthode 2 : les tailles étalonnées",
  debit: "Méthode 3 : la prévision par le débit",
  atelier: "Animer un atelier",
  reperes: "Repères et sources",
};

function vueDepuisAdresse(): IdVue {
  const ancre = window.location.hash.replace("#", "");
  return estIdVue(ancre) ? ancre : "accueil";
}

/**
 * Coquille de l'application : navigation par onglets synchronisée avec
 * l'ancre de l'adresse (#debit...), pour qu'une animatrice puisse ouvrir
 * directement le bon onglet.
 */
export function App({ dependances }: { readonly dependances: Dependances }) {
  const [vue, setVue] = useState<IdVue>(vueDepuisAdresse);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  useEffect(() => {
    const surAncre = () => setVue(vueDepuisAdresse());
    window.addEventListener("hashchange", surAncre);
    return () => window.removeEventListener("hashchange", surAncre);
  }, []);

  useEffect(() => {
    document.title = `${TITRES[vue]} · Coach Estimation`;
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titreRef.current?.focus();
    window.scrollTo?.(0, 0);
  }, [vue]);

  const allerA = (cible: IdVue) => {
    setVue(cible);
    if (window.location.hash !== `#${cible}`) {
      window.history.pushState(null, "", `#${cible}`);
    }
  };

  return (
    <div className="coquille">
      <div className="filet-haut" aria-hidden="true" />
      <header className="entete">
        <p className="mission">Chiffrer / Expliquer / S'engager</p>
        <p className="nom-outil">Coach Estimation</p>
        <nav className="navigation" aria-label="Sections de l'outil">
          <ul>
            {VUES.map((v) => (
              <li key={v.id}>
                <button type="button" aria-current={vue === v.id ? "page" : undefined} onClick={() => allerA(v.id)}>
                  {v.libelle}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <h1 tabIndex={-1} ref={titreRef}>
          {TITRES[vue]}
        </h1>
        {/*
          Toutes les vues restent montées et seule la vue active est visible :
          une saisie survit à un changement d'onglet ou au bouton Précédent.
          Sans cela, la vue rechargeait l'exemple fictif et l'animatrice pouvait
          présenter ces chiffres en croyant présenter les siens. Rien n'est
          pour autant enregistré : tout disparaît au rechargement de la page.
        */}
        <div hidden={vue !== "accueil"}>
          <VueAccueil allerA={allerA} />
        </div>
        <div hidden={vue !== "choisir"}>
          <VueChoisir allerA={allerA} />
        </div>
        <div hidden={vue !== "capacite"}>
          <VueCapacite />
        </div>
        <div hidden={vue !== "tailles"}>
          <VueTailles />
        </div>
        <div hidden={vue !== "debit"}>
          <VueDebit dependances={dependances} />
        </div>
        <div hidden={vue !== "atelier"}>
          <VueAtelier allerA={allerA} />
        </div>
        <div hidden={vue !== "reperes"}>
          <VueReperes />
        </div>
      </main>
      <footer className="pied">
        <div className="pied-contenu">
          <blockquote>
            « {CITATION.texte} »<br />
            <span style={{ fontStyle: "normal", fontSize: "var(--taille-xs)", color: "var(--encre-douce)" }}>{CITATION.auteur}</span>
          </blockquote>
          <p>Rien n'est enregistré ni envoyé : vos saisies disparaissent quand vous rechargez ou fermez la page.</p>
          <p>
            Coach Estimation, version {__VERSION_OUTIL__} du {__DATE_CONSTRUCTION__}. © 2026 Lætitia Dufour. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
