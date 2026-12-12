/** Kit d'animation : déroulé type et scénarios fictifs. */

export type EtapeDeroule = {
  readonly debut: number;
  readonly fin: number;
  readonly titre: string;
  readonly deroule: string;
  readonly vue: string | null;
};

export const DEROULE_90_MINUTES: readonly EtapeDeroule[] = [
  {
    debut: 0,
    fin: 10,
    titre: "Ouverture : pile ou face",
    deroule:
      "Demandez à la salle : « 20 éléments, l'équipe en termine 4 par semaine en moyenne. Combien de semaines ? » Presque tout le monde répond 5. Révélez dans l'onglet Débit que ce délai n'est tenu qu'environ une fois sur deux.",
    vue: "debit",
  },
  {
    debut: 10,
    fin: 30,
    titre: "Tailles étalonnées",
    deroule:
      "Distribuez les 10 demandes M de l'exemple. Faites calculer la médiane et le 85e centile à la main ou dans Excel, puis comparez avec l'outil. Faites repérer les XL (échantillon trop petit) et le recouvrement S et M (deux demandes S à 14 et 16 JP : mal classées ou mal découpées ?).",
    vue: "tailles",
  },
  {
    debut: 30,
    fin: 50,
    titre: "Débit et Monte-Carlo à la main",
    deroule:
      "Écrivez les 8 semaines sur 8 papiers dans un chapeau. Chaque binôme tire, note et remet le papier jusqu'à atteindre 20 éléments, trois fois de suite. Rassemblez les résultats au tableau, puis lancez les 10 000 simulations de l'outil : la forme de la distribution apparaît.",
    vue: "debit",
  },
  {
    debut: 50,
    fin: 65,
    titre: "De la durée au coût",
    deroule:
      "Avec l'onglet Capacité, transformez le délai à 85 % en JP et en dollars. Insistez : la part réservée et la durée sont fixes, c'est le périmètre qui s'ajuste.",
    vue: "capacite",
  },
  {
    debut: 65,
    fin: 85,
    titre: "Scénarios en sous-groupes",
    deroule:
      "Un scénario par sous-groupe. Chaque groupe choisit la méthode, fait le calcul et prépare la phrase exacte qu'il dirait au projet. Restitution : deux minutes par groupe, puis on révèle la réponse défendable.",
    vue: "atelier",
  },
  {
    debut: 85,
    fin: 90,
    titre: "Clôture",
    deroule: "Chaque personne écrit la phrase qu'elle retient pour sa prochaine demande d'estimation.",
    vue: null,
  },
];

export const MATERIEL_ATELIER: readonly string[] = [
  "Un projecteur avec l'outil ouvert (aucune connexion nécessaire).",
  "8 petits papiers et un chapeau, ou un sac.",
  "Calculatrices, ou Excel pour vérifier les médianes et les centiles.",
  "Les scénarios imprimés, un par sous-groupe.",
];

export type Scenario = {
  readonly id: string;
  readonly titre: string;
  readonly situation: string;
  readonly question: string;
  readonly reponse: string;
  readonly piege: string;
  readonly methode: "capacite" | "tailles" | "debit" | "plusieurs";
};

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "chiffre-demain",
    titre: "Le chiffre pour demain matin",
    situation:
      "Le chef du projet Portail membres dépose son cas d'affaires vendredi. Il demande à l'équipe Paiements combien coûtera l'ajout d'un mode de paiement. L'équipe le classe en M. Elle a terminé 10 demandes M (voir l'onglet Tailles).",
    question: "Quel chiffre donnez-vous, et comment le formulez-vous ?",
    reponse:
      "Tailles étalonnées : « Une demande M, c'est 13 JP en valeur probable et 21 JP pour être confiants à 85 %, soit 7 800 $ à 12 600 $. Nous réviserons ce chiffre après la découverte. »",
    piege: "Donner la moyenne (15,2 JP) ou un chiffre unique sans fourchette ni date de révision.",
    methode: "tailles",
  },
  {
    id: "vingt-elements",
    titre: "Vingt éléments et une date",
    situation:
      "Le projet Conformité doit livrer 20 éléments avant une échéance réglementaire dans 6 semaines. Débit des 8 dernières semaines : 3, 5, 2, 4, 6, 3, 4, 5 éléments.",
    question: "Pouvez-vous vous engager sur la date ?",
    reponse:
      "Débit et Monte-Carlo : environ 93 % de chances de finir en 6 semaines ou moins. On peut s'engager sur 6 semaines, pas sur 5, en nommant le risque restant et en préparant dès maintenant ce qui sortirait du périmètre si la trajectoire glisse.",
    piege: "Répondre « 5 semaines, ça passe » : c'est jouer l'engagement à pile ou face.",
    methode: "debit",
  },
  {
    id: "grand-projet",
    titre: "Le grand projet de l'année",
    situation:
      "Un programme veut l'équipe (6 personnes, 10 jours par sprint) pendant 6 mois, soit 13 sprints, sans périmètre détaillé. Coût moyen : 600 $ par JP.",
    question: "Comment chiffrer sans estimer chaque demande ?",
    reponse:
      "Achat de capacité : par exemple 45 % de 60 JP, soit 27 JP par sprint et 16 200 $ par sprint, donc 210 600 $ sur 13 sprints. Le programme priorise ce qui entre dans sa part ; le périmètre s'ajuste, pas le coût ni la durée.",
    piege: "Laisser croire que ce prix achète un périmètre précis.",
    methode: "capacite",
  },
  {
    id: "renfort",
    titre: "On ajoute deux personnes",
    situation:
      "À mi-parcours, la direction ajoute deux personnes à l'équipe pour tenir la date. Vos prévisions par le débit reposent sur l'historique de l'ancienne équipe de six.",
    question: "Que deviennent vos prévisions ?",
    reponse:
      "L'historique n'est plus représentatif. Les premiers mois, le renfort apporte peu de capacité, voire en retire, parce que les anciens forment les nouveaux (loi de Brooks). On continue à prévoir avec l'ancien débit, par prudence, puis on recalibre après six à huit semaines de nouveau débit.",
    piege: "Multiplier le débit par 8/6 dès l'arrivée des renforts.",
    methode: "debit",
  },
  {
    id: "sans-historique",
    titre: "Pas d'historique",
    situation:
      "Une équipe toute neuve, aucune donnée. Un projet veut le coût d'une demande pour la semaine prochaine.",
    question: "Que proposez-vous ?",
    reponse:
      "Une taille non étalonnée reste une opinion : donnez une fourchette large et dites-le (par exemple « entre 10 et 40 JP »), ou proposez une part de capacité limitée dans le temps pour une découverte. Et commencez dès maintenant à collecter les JP par demande et les éléments terminés par semaine.",
    piege: "Donner un chiffre précis qui sera pris pour un engagement.",
    methode: "plusieurs",
  },
];
