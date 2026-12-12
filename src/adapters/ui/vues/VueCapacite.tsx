import { useState } from "react";
import { calculerAchatCapacite } from "@domain/index";
import { FICHES_METHODES } from "@content/methodes";
import { VALEURS_CAPACITE_EXEMPLE } from "@content/donneesFictives";
import { Champ } from "../communs/Champ";
import { Calcul, ChiffreCle, Encart, Erreurs } from "../communs/Encarts";
import { formaterArgent, formaterNombre } from "../communs/format";
import { nombreSaisi } from "../communs/nombreSaisi";
import { RepereMethode } from "./FicheMethode";

export function VueCapacite() {
  const [saisie, setSaisie] = useState<Record<keyof typeof VALEURS_CAPACITE_EXEMPLE, string>>({ ...VALEURS_CAPACITE_EXEMPLE });
  const modifier = (cle: keyof typeof saisie) => (valeur: string) => setSaisie((s) => ({ ...s, [cle]: valeur }));

  const parametres = {
    personnes: nombreSaisi(saisie.personnes),
    joursParSprint: nombreSaisi(saisie.joursParSprint),
    partReserveePourcent: nombreSaisi(saisie.partReserveePourcent),
    nombreSprints: nombreSaisi(saisie.nombreSprints),
    coutParJP: nombreSaisi(saisie.coutParJP),
  };
  const resultat = calculerAchatCapacite(parametres);
  const fiche = FICHES_METHODES.capacite;

  return (
    <>
      <p className="chapeau">{fiche.principe}</p>
      <div className="grille-2">
        <section className="carte" aria-label="Paramètres">
          <h2 style={{ marginTop: 0, fontSize: "var(--taille-m)" }}>Vos paramètres</h2>
          <Champ libelle="Personnes dans l'équipe" valeur={saisie.personnes} surChangement={modifier("personnes")} />
          <Champ
            libelle="Jours ouvrables par sprint"
            suffixe="par personne"
            aide="Sprint de 2 semaines : 10 jours, moins les congés et formations prévus."
            valeur={saisie.joursParSprint}
            surChangement={modifier("joursParSprint")}
          />
          <Champ libelle="Part réservée au projet" suffixe="%" valeur={saisie.partReserveePourcent} surChangement={modifier("partReserveePourcent")} />
          <Champ libelle="Nombre de sprints" valeur={saisie.nombreSprints} surChangement={modifier("nombreSprints")} />
          <Champ
            libelle="Coût moyen d'un JP"
            suffixe="$ CA"
            aide="Selon la grille de coûts par profil, jamais par salaire individuel."
            valeur={saisie.coutParJP}
            surChangement={modifier("coutParJP")}
          />
          <button type="button" className="bouton secondaire" onClick={() => setSaisie({ ...VALEURS_CAPACITE_EXEMPLE })}>
            Revenir à l'exemple
          </button>
        </section>

        <section aria-live="polite" aria-label="Résultat">
          {resultat.ok ? (
            <>
              <div className="chiffres-cles">
                <ChiffreCle valeur={`${formaterNombre(resultat.valeur.jpReservesParSprint)} JP`} legende="réservés par sprint" />
                <ChiffreCle valeur={formaterArgent(resultat.valeur.coutParSprint)} legende="par sprint" />
                <ChiffreCle valeur={formaterArgent(resultat.valeur.coutTotal)} legende={`au total (${formaterNombre(resultat.valeur.jpTotal)} JP)`} misEnAvant />
              </div>
              <Calcul
                titre="Le calcul, ligne par ligne"
                lignes={[
                  {
                    libelle: "Capacité de l'équipe par sprint",
                    operation: `${formaterNombre(parametres.personnes)} pers. × ${formaterNombre(parametres.joursParSprint)} j = ${formaterNombre(resultat.valeur.jpEquipeParSprint)} JP`,
                  },
                  {
                    libelle: "Part réservée au projet",
                    operation: `${formaterNombre(resultat.valeur.jpEquipeParSprint)} JP × ${formaterNombre(parametres.partReserveePourcent)} % = ${formaterNombre(resultat.valeur.jpReservesParSprint)} JP`,
                  },
                  {
                    libelle: "Coût par sprint",
                    operation: `${formaterNombre(resultat.valeur.jpReservesParSprint)} JP × ${formaterArgent(parametres.coutParJP)} = ${formaterArgent(resultat.valeur.coutParSprint)}`,
                  },
                  {
                    libelle: "Coût total",
                    operation: `${formaterArgent(resultat.valeur.coutParSprint)} × ${formaterNombre(parametres.nombreSprints)} sprints = ${formaterArgent(resultat.valeur.coutTotal)}`,
                    total: true,
                  },
                ]}
              />
              <Encart genre="phrase">
                <p>
                  « Nous vous réservons {formaterNombre(resultat.valeur.jpReservesParSprint)} JP par sprint pendant{" "}
                  {formaterNombre(parametres.nombreSprints)} sprints, soit {formaterArgent(resultat.valeur.coutTotal)}. Vous priorisez ce qui entre
                  dans cette part : le périmètre s'ajuste, pas le coût ni la durée. »
                </p>
              </Encart>
            </>
          ) : (
            <Erreurs erreurs={resultat.erreurs} />
          )}
          <Encart genre="piege">
            <p>
              Laisser croire que le prix achète un périmètre précis. Et découper l'équipe entre trop de projets : au-delà de deux ou trois en
              parallèle, les changements de contexte mangent la capacité achetée.
            </p>
          </Encart>
        </section>
      </div>
      <RepereMethode methode="capacite" />
    </>
  );
}
