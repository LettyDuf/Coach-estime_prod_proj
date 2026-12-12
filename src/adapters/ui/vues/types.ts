export type IdVue = "accueil" | "choisir" | "capacite" | "tailles" | "debit" | "atelier" | "reperes";

export const VUES: ReadonlyArray<{ id: IdVue; libelle: string }> = [
  { id: "accueil", libelle: "Accueil" },
  { id: "choisir", libelle: "Choisir sa méthode" },
  { id: "capacite", libelle: "1. Capacité" },
  { id: "tailles", libelle: "2. Tailles" },
  { id: "debit", libelle: "3. Débit" },
  { id: "atelier", libelle: "Animer un atelier" },
  { id: "reperes", libelle: "Repères et sources" },
];

export function estIdVue(valeur: string): valeur is IdVue {
  return VUES.some((v) => v.id === valeur);
}

export type AllerA = (vue: IdVue) => void;
