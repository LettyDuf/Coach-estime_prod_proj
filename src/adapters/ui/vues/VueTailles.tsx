import { useState } from "react";
import { chiffrerFourchette, etalonnerTailles, SEUIL_ECHANTILLON, tailleDeReference, type StatistiquesTaille } from "@domain/index";
import { FICHES_METHODES } from "@content/methodes";
import { HISTORIQUE_TAILLES_EXEMPLE } from "@content/donneesFictives";
import { lireHistorique } from "@adapters/saisie/lireSaisie";
import { Champ } from "../communs/Champ";
import { Encart, Erreurs } from "../communs/Encarts";
import { formaterArgent, formaterNombre } from "../communs/format";
import { nombreSaisi } from "../communs/nombreSaisi";
import { BandeTailles } from "../graphiques/BandeTailles";
import { RepereMethode } from "./FicheMethode";

export function VueTailles() {
  const [texte, setTexte] = useState(HISTORIQUE_TAILLES_EXEMPLE);
  const [cout, setCout] = useState("600");
  const lecture = lireHistorique(texte);
  const resultat = etalonnerTailles(lecture.mesures);
  const coutParJP = nombreSaisi(cout);
  const fourchette = (stat: StatistiquesTaille) => chiffrerFourchette(stat, coutParJP);
  const coutValide = resultat.ok && resultat.valeur.tailles.length > 0 ? fourchette(resultat.valeur.tailles[0]!).ok : true;
  const fiche = FICHES_METHODES.tailles;
  const reference = resultat.ok ? tailleDeReference(resultat.valeur) : undefined;
  const fourchetteReference = reference ? fourchette(reference) : null;

  return (
    <>
      <p className="chapeau">{fiche.principe}</p>
      <div className="grille-2">
        <section className="carte" aria-label="Historique">
          <h2 style={{ marginTop: 0, fontSize: "var(--taille-m)" }}>Votre historique</h2>
          <Champ
            libelle="Demandes terminées : une ligne « taille JP »"
            aide="Collez depuis Excel (deux colonnes) ou tapez « M 12 ». Séparez par un espace, une tabulation ou un point-virgule ; la virgule sert aux décimales."
            valeur={texte}
            surChangement={setTexte}
            multiligne
            invalide={lecture.lignesIllisibles.length > 0}
          />
          {lecture.lignesIllisibles.length > 0 ? (
            <p className="aide" role="status">
              Lignes ignorées car illisibles : {lecture.lignesIllisibles.join(", ")}.
            </p>
          ) : null}
          <Champ libelle="Coût moyen d'un JP" suffixe="$ CA" valeur={cout} surChangement={setCout} invalide={!coutValide} />
          <div className="actions">
            <button type="button" className="bouton secondaire" onClick={() => setTexte(HISTORIQUE_TAILLES_EXEMPLE)}>
              Recharger l'exemple
            </button>
            <button type="button" className="bouton secondaire" onClick={() => setTexte("")}>
              Vider
            </button>
          </div>
        </section>

        <section aria-live="polite" aria-label="Étalonnage">
          {resultat.ok ? (
            <>
              <div className="tableau-conteneur">
                <table>
                  <caption>Étalonnage par taille</caption>
                  <thead>
                    <tr>
                      <th scope="col">Taille</th>
                      <th scope="col" className="nombre">Demandes</th>
                      <th scope="col" className="nombre">Médiane</th>
                      <th scope="col" className="nombre">85e centile</th>
                      <th scope="col" className="nombre">Moyenne</th>
                      <th scope="col" className="nombre">Min à max</th>
                      {coutValide ? <th scope="col" className="nombre">Fourchette en $</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {resultat.valeur.tailles.map((t) => (
                      <tr key={t.taille}>
                        <th scope="row">
                          {t.taille}
                          {t.echantillonInsuffisant ? <span className="aide"> (échantillon trop petit)</span> : null}
                        </th>
                        <td className="nombre">{t.effectif}</td>
                        <td className="nombre">{formaterNombre(t.mediane)} JP</td>
                        <td className="nombre">{formaterNombre(t.centile85)} JP</td>
                        <td className="nombre">{formaterNombre(t.moyenne)} JP</td>
                        <td className="nombre">
                          {formaterNombre(t.minimum)} à {formaterNombre(t.maximum)}
                        </td>
                        {coutValide ? (
                          <td className="nombre">
                            {(() => {
                              const f = fourchette(t);
                              return f.ok ? `${formaterArgent(f.valeur.coutBas)} à ${formaterArgent(f.valeur.coutHaut)}` : "";
                            })()}
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <BandeTailles tailles={resultat.valeur.tailles} />

              {resultat.valeur.tailles.some((t) => t.echantillonInsuffisant) ? (
                <Encart genre="piege" titre="Échantillon trop petit">
                  <p>
                    Moins de {SEUIL_ECHANTILLON} demandes pour{" "}
                    {resultat.valeur.tailles
                      .filter((t) => t.echantillonInsuffisant)
                      .map((t) => t.taille)
                      .join(", ")}
                    : la fourchette n'est pas fiable. Dites-le, et élargissez-la.
                  </p>
                </Encart>
              ) : null}
              {resultat.valeur.recouvrements.map((r) => (
                <Encart key={`${r.tailleInferieure}-${r.tailleSuperieure}`} genre="piege" titre="Tailles qui se recouvrent">
                  <p>
                    Le 85e centile des {r.tailleInferieure} dépasse la médiane des {r.tailleSuperieure} : la taille ne distingue plus vraiment
                    les demandes. Regardez les points isolés : demande mal classée, ou mal découpée ?
                  </p>
                </Encart>
              ))}
              {reference && fourchetteReference?.ok ? (
                <Encart genre="phrase">
                  <p>
                    « Une demande {reference.taille}, c'est {formaterNombre(fourchetteReference.valeur.jpBas)} JP en valeur probable, et{" "}
                    {formaterNombre(fourchetteReference.valeur.jpHaut)} JP pour être confiants à 85 %, soit{" "}
                    {formaterArgent(fourchetteReference.valeur.coutBas)} à {formaterArgent(fourchetteReference.valeur.coutHaut)}. Nous réviserons ce
                    chiffre après la découverte. »
                  </p>
                </Encart>
              ) : null}
              {!coutValide ? <Erreurs erreurs={["Le coût par JP doit être compris entre 0 et 100 000 $."]} /> : null}
              <Encart genre="retenir" titre="Vérifier dans Excel">
                <ul>
                  <li>Médiane : =MEDIANE(plage)</li>
                  <li>85e centile : =CENTILE.INCLUSE(plage;0,85). Dans la fourchette, il est arrondi à l'unité supérieure (=PLAFOND.MATH(...)) : on ne s'engage pas sur 20,6 JP, et arrondir vers le bas passerait sous les 85 %.</li>
                  <li>Moyenne : =MOYENNE(plage), donnée pour comparaison seulement : une valeur extrême la tire vers le haut.</li>
                </ul>
              </Encart>
            </>
          ) : (
            <Erreurs erreurs={resultat.erreurs} />
          )}
        </section>
      </div>
      <RepereMethode methode="tailles" />
    </>
  );
}
