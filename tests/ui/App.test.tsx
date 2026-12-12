import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "@adapters/ui/App";
import { composerDependances } from "@app/composition";

/** Intl fr-CA utilise des espaces insécables : on les normalise pour comparer. */
const texte = (el: HTMLElement) => (el.textContent ?? "").replace(/[  ]/g, " ");

function ouvrir() {
  const utilisateur = userEvent.setup();
  render(<App dependances={composerDependances()} />);
  const aller = (libelle: RegExp) =>
    utilisateur.click(within(screen.getByRole("navigation", { name: /sections/i })).getByRole("button", { name: libelle }));
  return { utilisateur, aller };
}

describe("Coach Estimation : parcours principaux", () => {
  it("s'ouvre sur l'accueil avec les trois méthodes", () => {
    ouvrir();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Proposer des JP défendables");
    expect(screen.getByRole("heading", { name: /1\. Achat de capacité/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /2\. Tailles étalonnées/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /3\. Prévision par le débit/ })).toBeInTheDocument();
  });

  it("calcule l'achat de capacité de l'exemple et pose le calcul", async () => {
    const { aller } = ouvrir();
    await aller(/1\. Capacité/);
    const resultat = screen.getByRole("region", { name: "Résultat" });
    expect(texte(resultat)).toContain("97 200 $");
    expect(texte(resultat)).toContain("60 JP × 45 % = 27 JP");
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });

  it("explique une saisie invalide au lieu d'afficher NaN", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/1\. Capacité/);
    const champ = screen.getByLabelText(/Personnes dans l'équipe/);
    await utilisateur.clear(champ);
    await utilisateur.type(champ, "six");
    expect(screen.getByRole("alert")).toHaveTextContent("entier entre 1 et 50");
    expect(document.body.textContent).not.toContain("NaN");
  });

  it("accepte la virgule décimale", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/1\. Capacité/);
    const champ = screen.getByLabelText(/Jours ouvrables/);
    await utilisateur.clear(champ);
    await utilisateur.type(champ, "9,5");
    expect(texte(screen.getByRole("region", { name: "Résultat" }))).toContain("6 pers. × 9,5 j = 57 JP");
  });

  it("étalonne les tailles de l'exemple et signale les pièges", async () => {
    const { aller } = ouvrir();
    await aller(/2\. Tailles/);
    const tableau = screen.getByRole("table", { name: /étalonnage par taille/i });
    const ligneM = within(tableau).getByRole("row", { name: /^M\b/ });
    expect(texte(ligneM)).toContain("13 JP");
    expect(texte(ligneM)).toContain("20,6 JP");
    expect(screen.getByText("Échantillon trop petit")).toBeInTheDocument();
    expect(screen.getByText("Tailles qui se recouvrent")).toBeInTheDocument();
    expect(texte(document.body)).toContain("soit 7 800 $ à 12 600 $");
  });

  it("signale une ligne d'historique illisible sans planter", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/2\. Tailles/);
    const champ = screen.getByLabelText(/Demandes terminées/);
    await utilisateur.clear(champ);
    await utilisateur.type(champ, "M 12{enter}n'importe quoi{enter}M 14");
    expect(screen.getByText(/Lignes ignorées car illisibles : 2/)).toBeInTheDocument();
  });

  it("prévoit par le débit : délai naïf de 5 semaines, 6 semaines à 85 %", async () => {
    const { aller } = ouvrir();
    await aller(/3\. Débit/);
    const prevision = screen.getByRole("region", { name: "Prévision" });
    expect(texte(prevision)).toContain("5 sem.");
    expect(texte(prevision)).toMatch(/6 sem\.\s*85 % de confiance/);
    expect(texte(prevision)).toContain("81 JP et 48 600 $");
  });

  it("recommande une méthode après les deux questions", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/Choisir/);
    await utilisateur.click(screen.getByRole("radio", { name: /Un lot de demandes avec une date/ }));
    await utilisateur.click(screen.getByRole("radio", { name: /nombre d'éléments terminés par semaine/ }));
    expect(screen.getByRole("heading", { name: /3\. Prévision par le débit/ })).toBeInTheDocument();
    await utilisateur.click(screen.getByRole("button", { name: /Ouvrir la méthode 3/ }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Méthode 3");
  });

  it("garde la saisie après un aller-retour d'onglet, au lieu de revenir à l'exemple fictif", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/2\. Tailles/);
    const champ = screen.getByLabelText(/Demandes terminées/);
    await utilisateur.clear(champ);
    await utilisateur.type(champ, "M 77");
    await aller(/Animer un atelier/);
    await aller(/2\. Tailles/);
    expect(screen.getByLabelText(/Demandes terminées/)).toHaveValue("M 77");
  });

  it("signale un historique court et un lot hors d'atteinte, sans annoncer de coût", async () => {
    const { aller, utilisateur } = ouvrir();
    await aller(/3\. Débit/);
    const debits = screen.getByLabelText(/Éléments terminés chaque semaine/);
    await utilisateur.clear(debits);
    await utilisateur.type(debits, "0 0 1");
    const elements = screen.getByLabelText(/Éléments à livrer/);
    await utilisateur.clear(elements);
    await utilisateur.type(elements, "500");
    const prevision = screen.getByRole("region", { name: "Prévision" });
    expect(within(prevision).getByText("Historique court")).toBeInTheDocument();
    expect(within(prevision).getByText("Délai hors d'atteinte")).toBeInTheDocument();
    expect(texte(prevision)).not.toContain("Avec 85 % de confiance");
    expect(texte(prevision)).toContain("plus de 520 sem.");
  });

  it("ouvre directement l'onglet indiqué dans l'adresse", () => {
    window.location.hash = "#atelier";
    render(<App dependances={composerDependances()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Animer un atelier");
    expect(screen.getAllByText(/Scénario \d/)).toHaveLength(5);
  });
});
