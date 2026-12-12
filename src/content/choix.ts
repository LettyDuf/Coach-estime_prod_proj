/** Libellés de l'aide au choix de méthode. */
import type { HistoriqueDisponible, NatureDemande, Prudence } from "@domain/index";

export const OPTIONS_DEMANDE: ReadonlyArray<{ valeur: NatureDemande; libelle: string; detail: string }> = [
  {
    valeur: "demande-isolee",
    libelle: "Une demande isolée",
    detail: "Le projet veut le coût d'une demande précise, souvent pour un cas d'affaires.",
  },
  {
    valeur: "lot-avec-date",
    libelle: "Un lot de demandes avec une date",
    detail: "Plusieurs éléments à livrer avant une échéance.",
  },
  {
    valeur: "part-equipe-durable",
    libelle: "Une part de l'équipe sur plusieurs mois",
    detail: "Un engagement durable, au périmètre encore flou.",
  },
];

export const OPTIONS_HISTORIQUE: ReadonlyArray<{ valeur: HistoriqueDisponible; libelle: string; detail: string }> = [
  {
    valeur: "jp-par-demande",
    libelle: "Les JP réels par demande terminée",
    detail: "Les heures saisies peuvent être rattachées à chaque demande.",
  },
  {
    valeur: "elements-par-semaine",
    libelle: "Le nombre d'éléments terminés par semaine",
    detail: "Un outil de suivi du travail permet de les compter.",
  },
  { valeur: "les-deux", libelle: "Les deux", detail: "JP par demande et éléments par semaine." },
  { valeur: "aucun", libelle: "Aucun historique exploitable", detail: "Équipe nouvelle ou données non rattachables." },
];

export const TEXTES_PRUDENCE: Record<Prudence, string> = {
  "tailles-non-etalonnees":
    "Sans JP réels par demande, la taille reste une opinion. Donnez une fourchette large, annoncez-la comme telle, et commencez dès maintenant à rattacher les heures aux demandes.",
  "somme-de-medianes":
    "Additionner les médianes de chaque demande tend à sous-estimer le total d'un lot. Présentez une fourchette, et dès que possible comptez les éléments terminés par semaine pour passer à la prévision par le débit.",
  "commencer-a-collecter":
    "Sans historique, proposez une part de capacité limitée dans le temps et commencez à collecter : éléments terminés par semaine et JP par demande. Dans huit semaines, vous aurez de quoi prévoir.",
};

export const TEXTE_COMPLEMENT = {
  capacite: "Complétez par l'achat de capacité pour transformer la durée obtenue en coût.",
  debit: "Complétez par la prévision par le débit pour savoir ce qui tient dans la part réservée.",
  tailles: "Complétez par les tailles étalonnées pour chiffrer une demande précise.",
} as const;
