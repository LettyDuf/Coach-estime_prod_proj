/** Sources, glossaire, pièges transverses et confidentialité. */

export type Source = { readonly reference: string; readonly apport: string };

export const SOURCES: readonly Source[] = [
  {
    reference: "Kahneman, D. et Tversky, A. (1979). « Intuitive prediction: Biases and corrective procedures ». TIMS Studies in Management Science, 12.",
    apport: "Le biais de planification et la correction par la vue extérieure : partir de ce qu'ont réellement coûté des cas semblables.",
  },
  {
    reference: "Flyvbjerg, B. (2006). « From Nobel Prize to Project Management: Getting Risks Right ». Project Management Journal, 37(3).",
    apport: "La prévision par classe de référence appliquée aux projets : socle de l'étalonnage des tailles.",
  },
  {
    reference: "Flyvbjerg, B. et Gardner, D. (2023). How Big Things Get Done. Currency.",
    apport: "Version grand public de la classe de référence, avec de nombreux cas de grands projets.",
  },
  {
    reference: "Vacanti, D. S. (2015). Actionable Agile Metrics for Predictability. ActionableAgile Press.",
    apport: "Mesurer le flux (débit, temps de cycle) plutôt qu'estimer chaque élément.",
  },
  {
    reference: "Vacanti, D. S. (2020). When Will It Be Done? ActionableAgile Press.",
    apport: "La simulation de Monte-Carlo sur le débit, expliquée pas à pas.",
  },
  {
    reference: "Duarte, V. (2015). NoEstimates: How to Measure Project Progress Without Estimating. Oikosofy.",
    apport: "Compter les éléments terminés au lieu de les estimer.",
  },
  {
    reference: "Brooks, F. P. (1975). The Mythical Man-Month. Addison-Wesley.",
    apport: "Ajouter des personnes à un projet en retard le retarde davantage, au moins au début.",
  },
  {
    reference: "Scaled Agile, Inc. Lean Portfolio Management, budgets Lean (framework SAFe).",
    apport: "Financer des flux de valeur plutôt que des projets : l'idée derrière l'achat de capacité.",
  },
];

export const GLOSSAIRE: ReadonlyArray<{ terme: string; definition: string }> = [
  { terme: "JP (jour-personne)", definition: "Une journée de travail d'une personne. Dix JP peuvent être une personne pendant dix jours ou dix personnes pendant un jour." },
  { terme: "Médiane", definition: "La valeur du milieu quand on range les valeurs dans l'ordre. Une valeur extrême ne la déplace pas, contrairement à la moyenne. Excel : =MEDIANE(plage)." },
  { terme: "85e centile", definition: "La valeur sous laquelle se trouvent 85 % des cas. C'est une marge de sécurité calculée plutôt qu'une marge gonflée au jugé. Excel : =CENTILE.INCLUSE(plage;0,85)." },
  { terme: "Fourchette", definition: "Une estimation donnée en deux chiffres, par exemple la médiane et le 85e centile. Elle dit à la fois l'ordre de grandeur et l'incertitude." },
  { terme: "Débit", definition: "Le nombre d'éléments que l'équipe termine par période, par exemple par semaine." },
  { terme: "Simulation de Monte-Carlo", definition: "Rejouer des milliers de fois le passé au hasard pour obtenir la probabilité de chaque résultat, au lieu d'un chiffre unique." },
  { terme: "Classe de référence", definition: "Un ensemble de cas passés semblables à celui qu'on estime. On part de ce qu'ils ont réellement coûté, pas de ce qu'on imagine." },
];

export const PIEGES_TRANSVERSES: ReadonlyArray<{ piege: string; pourquoi: string }> = [
  {
    piege: "Convertir des points d'effort en JP",
    pourquoi: "Les points mesurent un effort relatif propre à une équipe. Les convertir crée une fausse précision et détruit leur utilité.",
  },
  {
    piege: "Donner un chiffre unique, sans fourchette ni date de révision",
    pourquoi: "Le chiffre devient un engagement. Dites toujours « entre X et Y, revu à telle étape ».",
  },
  {
    piege: "Refacturer sur l'estimé plutôt que sur le réel",
    pourquoi: "L'équipe gonfle ses estimations pour se protéger et le projet les écrase pour économiser. Refacturer sur les heures réellement saisies enlève cet enjeu.",
  },
  {
    piege: "Lire des écarts quand le taux de saisie des heures est faible",
    pourquoi: "Si une part importante du temps n'est pas saisie, l'historique est faux, et tous les calculs qui en découlent aussi.",
  },
  {
    piege: "Garder l'historique après un changement d'équipe",
    pourquoi: "Un renfort ou un départ change le débit. On recalibre après six à huit semaines.",
  },
];

export const CONFIDENTIALITE: readonly string[] = [
  "L'outil fonctionne entièrement dans votre navigateur. Aucune donnée n'est envoyée sur Internet, et rien n'est enregistré : tout disparaît quand vous rechargez ou fermez la page.",
  "Pour pratiquer avec des données réelles, utilisez des chiffres seuls (JP, nombres d'éléments) et des codes plutôt que des noms d'équipes, de projets ou de personnes.",
  "En atelier, projetez de préférence les données fictives de l'outil : elles suffisent à faire comprendre chaque méthode.",
];

export const CITATION = {
  texte: "Mieux vaut avoir vaguement raison que précisément tort.",
  auteur: "Carveth Read, Logic: Deductive and Inductive (1898), phrase souvent attribuée à tort à Keynes",
} as const;
