import { useMemo, useState } from "react";
import { convertirDelai, PLAFOND_SEMAINES, prevoirParDebit, SEMAINES_HISTORIQUE_CONSEILLEES } from "@domain/index";
import { FICHES_METHODES } from "@content/methodes";
import { DEBITS_EXEMPLE, GRAINE_INITIALE, VALEURS_DEBIT_EXEMPLE } from "@content/donneesFictives";
import { lireNombres } from "@adapters/saisie/lireSaisie";
import type { Dependances } from "../dependances";
import { Champ } from "../communs/Champ";
import { ChiffreCle, Calcul, Encart, Erreurs } from "../communs/Encarts";
import { formaterArgent, formaterNombre, formaterProbabilite, pluriel } from "../communs/format";
import { nombreSaisi } from "../communs/nombreSaisi";
import { HistogrammeDelais } from "../graphiques/HistogrammeDelais";
import { RepereMethode } from "./FicheMethode";

export function VueDebit({ dependances }: { readonly dependances: Dependances }) {
  const [texteDebits, setTexteDebits] = useState(DEBITS_EXEMPLE);
  const [saisie, setSaisie] = useState<Record<keyof typeof VALEURS_DEBIT_EXEMPLE, string>>({ ...VALEURS_DEBIT_EXEMPLE });
  const [tirage, setTirage] = useState(GRAINE_INITIALE);
  const modifier = (cle: keyof typeof saisie) => (valeur: string) => setSaisie((s) => ({ ...s, [cle]: valeur }));

  const lecture = lireNombres(texteDebits);
  const nombreElements = nombreSaisi(saisie.nombreElements);
  const nombreSimulations = nombreSaisi(saisie.nombreSimulations);
  const cleDebits = lecture.nombres.join(" ");

  const resultat = useMemo(
    () =>
      prevoirParDebit(
        { debitsHebdomadaires: cleDebits === "" ? [] : cleDebits.split(" ").map(Number), nombreElements, nombreSimulations },
        dependances.hasardPourGraine(tirage),
      ),
    [cleDebits, nombreElements, nombreSimulations, tirage, dependances],
  );

  const jpParSemaine = nombreSaisi(saisie.jpParSemaine);
  const coutParJP = nombreSaisi(saisie.coutParJP);
  // Aucun coût n'est annoncé quand le délai à 85 % touche le plafond de simulation.
  const conversion = resultat.ok && resultat.valeur.delai85Atteignable ? convertirDelai(resultat.valeur.delai85, jpParSemaine, coutParJP) : null;
  const libelleDelai = (semaines: number) => (semaines >= PLAFOND_SEMAINES ? `plus de ${PLAFOND_SEMAINES} sem.` : `${semaines} sem.`);
  const fiche = FICHES_METHODES.debit;

  return (
    <>
      <p className="chapeau">{fiche.principe}</p>
      <div className="grille-2">
        <section className="carte" aria-label="Paramètres de la prévision">
          <h2 style={{ marginTop: 0, fontSize: "var(--taille-m)" }}>Votre historique</h2>
          <Champ
            libelle="Éléments terminés chaque semaine"
            aide={`Une valeur par semaine passée, par exemple « 3 5 2 4 ». ${SEMAINES_HISTORIQUE_CONSEILLEES} semaines ou plus de préférence.`}
            valeur={texteDebits}
            surChangement={setTexteDebits}
            multiligne
            invalide={lecture.illisibles.length > 0}
          />
          {lecture.illisibles.length > 0 ? (
            <p className="aide" role="status">
              Ignoré car illisible : {lecture.illisibles.slice(0, 5).join(", ")}
              {lecture.illisibles.length > 5 ? "..." : ""}
            </p>
          ) : null}
          <Champ libelle="Éléments à livrer" valeur={saisie.nombreElements} surChangement={modifier("nombreElements")} />
          <Champ
            libelle="Nombre de simulations"
            aide="10 000 suffisent : au-delà, les pourcentages ne bougent presque plus."
            valeur={saisie.nombreSimulations}
            surChangement={modifier("nombreSimulations")}
          />
          <h3>Pour passer au coût</h3>
          <Champ
            libelle="JP consacrés au lot par semaine"
            aide="Exemple : 27 JP par sprint de 2 semaines, soit 13,5 JP par semaine."
            valeur={saisie.jpParSemaine}
            surChangement={modifier("jpParSemaine")}
          />
          <Champ libelle="Coût moyen d'un JP" suffixe="$ CA" valeur={saisie.coutParJP} surChangement={modifier("coutParJP")} />
          <div className="actions">
          <button type="button" className="bouton" onClick={() => setTirage((t) => t + 1)}>
            Relancer un autre tirage
          </button>
          <button
            type="button"
            className="bouton secondaire"
            onClick={() => {
              setTexteDebits(DEBITS_EXEMPLE);
              setSaisie({ ...VALEURS_DEBIT_EXEMPLE });
              setTirage(GRAINE_INITIALE);
            }}
          >
            Revenir à l'exemple
          </button>
          </div>
          <p className="aide">
            Tirage n° {tirage}. Le tirage n° {GRAINE_INITIALE} redonne toujours les mêmes chiffres : pratique pour retrouver ceux de vos supports.
          </p>
        </section>

        <section aria-live="polite" aria-label="Prévision">
          {resultat.ok ? (
            <>
              <div className="chiffres-cles">
                <ChiffreCle
                  valeur={`${resultat.valeur.delaiNaif} sem.`}
                  legende={`délai naïf (${formaterNombre(nombreElements)} ÷ ${formaterNombre(resultat.valeur.debitMoyen)}) : tenu dans ${formaterProbabilite(resultat.valeur.probabiliteDelaiNaif)} des cas`}
                />
                <ChiffreCle valeur={libelleDelai(resultat.valeur.delai50)} legende="une chance sur deux" />
                <ChiffreCle valeur={libelleDelai(resultat.valeur.delai85)} legende="85 % de confiance" misEnAvant />
                <ChiffreCle valeur={libelleDelai(resultat.valeur.delai95)} legende="95 % de confiance" />
              </div>
              <HistogrammeDelais
                frequences={resultat.valeur.frequences}
                delaiNaif={resultat.valeur.delaiNaif}
                probabiliteDelaiNaif={resultat.valeur.probabiliteDelaiNaif}
                delai85={resultat.valeur.delai85}
                delai85Atteignable={resultat.valeur.delai85Atteignable}
              />
              {resultat.valeur.historiqueCourt ? (
                <Encart genre="piege" titre="Historique court">
                  <p>
                    Moins de {SEMAINES_HISTORIQUE_CONSEILLEES} semaines d'historique : les pourcentages sont fragiles. Présentez-les comme un
                    premier ordre de grandeur.
                  </p>
                </Encart>
              ) : null}
              {resultat.valeur.simulationsPlafonnees > 0 ? (
                <Encart genre="piege" titre="Délai hors d'atteinte">
                  <p>
                    {pluriel(resultat.valeur.simulationsPlafonnees, "simulation")} sur {formaterNombre(nombreSimulations)}{" "}
                    {resultat.valeur.simulationsPlafonnees >= 2 ? "n'ont pas abouti" : "n'a pas abouti"} en {PLAFOND_SEMAINES} semaines simulées
                    : le lot est démesuré par rapport au débit.
                    {resultat.valeur.delai85Atteignable ? "" : " Aucun délai ni coût ne peut être annoncé avec 85 % de confiance."}
                  </p>
                </Encart>
              ) : null}
              {conversion?.ok ? (
                <>
                  <Calcul
                    titre="De la durée au coût, au délai à 85 %"
                    lignes={[
                      {
                        libelle: "JP consommés",
                        operation: `${resultat.valeur.delai85} sem. × ${formaterNombre(jpParSemaine)} JP = ${formaterNombre(conversion.valeur.jp)} JP`,
                      },
                      {
                        libelle: "Coût",
                        operation: `${formaterNombre(conversion.valeur.jp)} JP × ${formaterArgent(coutParJP)} = ${formaterArgent(conversion.valeur.cout)}`,
                        total: true,
                      },
                    ]}
                  />
                  <Encart genre="phrase">
                    <p>
                      « Avec 85 % de confiance, nous livrons ces {formaterNombre(nombreElements)} éléments en {resultat.valeur.delai85} semaines, soit{" "}
                      {formaterNombre(conversion.valeur.jp)} JP et {formaterArgent(conversion.valeur.cout)}. En {resultat.valeur.delaiNaif} semaines,
                      ce serait {formaterProbabilite(resultat.valeur.probabiliteDelaiNaif)} de chances. »
                    </p>
                  </Encart>
                </>
              ) : conversion ? (
                <Erreurs erreurs={conversion.erreurs} />
              ) : null}
              <div className="tableau-conteneur">
                <table>
                  <caption>Probabilité de tout livrer dans un délai donné</caption>
                  <thead>
                    <tr>
                      <th scope="col">En ... semaines ou moins</th>
                      <th scope="col" className="nombre">Probabilité</th>
                      <th scope="col" className="nombre">Simulations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultat.valeur.frequences.map((f) => (
                      <tr key={f.semaines}>
                        <th scope="row">{f.semaines}</th>
                        <td className="nombre">{formaterProbabilite(f.partCumulee)}</td>
                        <td className="nombre">{formaterNombre(f.simulations)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <Erreurs erreurs={resultat.erreurs} />
          )}
          <Encart genre="retenir" titre="La simulation, expliquée avec un chapeau">
            <ol>
              <li>Écrivez chaque semaine passée sur un papier, mettez les papiers dans un chapeau.</li>
              <li>Tirez un papier, notez le chiffre, remettez le papier. Recommencez jusqu'à atteindre le nombre d'éléments à livrer.</li>
              <li>Notez le nombre de semaines qu'il a fallu.</li>
              <li>Refaites l'exercice des milliers de fois : l'outil s'en charge.</li>
            </ol>
          </Encart>
        </section>
      </div>
      <RepereMethode methode="debit" />
    </>
  );
}
