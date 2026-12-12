/**
 * Distribution des délais simulés : une barre par nombre de semaines,
 * hauteur = part des simulations. Deux repères annotés : le délai naïf
 * (calculé sur la moyenne) et le délai à 85 % de confiance.
 * Le tableau voisin donne les parts cumulées (vue tabulaire).
 */
import type { FrequenceDelai } from "@domain/index";
import { formaterPourcent, formaterProbabilite } from "../communs/format";
import { borneRonde, graduations } from "./echelle";

const LARGEUR = 680;
const MARGE = { gauche: 48, droite: 16, haut: 52, bas: 48 };
const HAUTEUR_TRACE = 220;

type Proprietes = {
  readonly frequences: readonly FrequenceDelai[];
  readonly delaiNaif: number;
  readonly probabiliteDelaiNaif: number;
  readonly delai85: number;
  readonly delai85Atteignable: boolean;
};

function completer(frequences: readonly FrequenceDelai[]): FrequenceDelai[] {
  const premier = frequences[0]!.semaines;
  const dernier = frequences[frequences.length - 1]!.semaines;
  const parSemaine = new Map(frequences.map((f) => [f.semaines, f]));
  const resultat: FrequenceDelai[] = [];
  let cumul = 0;
  for (let s = premier; s <= dernier; s++) {
    const f = parSemaine.get(s);
    if (f) cumul = f.partCumulee;
    resultat.push(f ?? { semaines: s, simulations: 0, part: 0, partCumulee: cumul });
  }
  return resultat;
}

export function HistogrammeDelais({ frequences, delaiNaif, probabiliteDelaiNaif, delai85, delai85Atteignable }: Proprietes) {
  const barres = completer(frequences);
  const hauteur = MARGE.haut + HAUTEUR_TRACE + MARGE.bas;
  const largeurUtile = LARGEUR - MARGE.gauche - MARGE.droite;
  const pas = largeurUtile / barres.length;
  const largeurBarre = Math.max(4, Math.min(56, pas - 2));
  const maximum = borneRonde(Math.max(...barres.map((b) => b.part)));
  const y = (part: number) => MARGE.haut + HAUTEUR_TRACE - (part / maximum) * HAUTEUR_TRACE;
  const centre = (s: number) => MARGE.gauche + (s - barres[0]!.semaines) * pas + pas / 2;
  const base = MARGE.haut + HAUTEUR_TRACE;
  const etiquetteToutesLes = Math.ceil(barres.length / 14);
  const naifVisible = barres.some((b) => b.semaines === delaiNaif);

  type Repere = { semaines: number; texte: string; rangee: number; pointille: boolean; cote: "gauche" | "droite" | "centre" };
  const texteNaif = `Délai naïf : ${delaiNaif} sem. (${formaterProbabilite(probabiliteDelaiNaif)} de chances)`;
  const texte85 = delai85Atteignable ? `85 % de confiance : ${delai85} sem.` : "85 % de confiance : hors d'atteinte";
  const reperes: Repere[] = !naifVisible
    ? [{ semaines: delai85, texte: texte85, rangee: 0, pointille: false, cote: "centre" }]
    : delai85 === delaiNaif
      ? [{ semaines: delai85, texte: `${texteNaif}, égal au délai à 85 %`, rangee: 0, pointille: false, cote: "centre" }]
      : [
          { semaines: delaiNaif, texte: texteNaif, rangee: 0, pointille: true, cote: delaiNaif < delai85 ? "gauche" : "droite" },
          { semaines: delai85, texte: texte85, rangee: 1, pointille: false, cote: delaiNaif < delai85 ? "droite" : "gauche" },
        ];

  return (
    <figure style={{ margin: 0 }}>
      <div className="defilement-graphique">
      <svg
        className="graphique"
        viewBox={`0 0 ${LARGEUR} ${hauteur}`}
        role="img"
        aria-label={`Distribution des délais simulés. Délai naïf ${delaiNaif} semaines, tenu dans ${formaterProbabilite(probabiliteDelaiNaif)} des simulations. Délai à 85 % de confiance : ${delai85} semaines.`}
      >
        {graduations(maximum, 4).map((g) => (
          <g key={g}>
            <line x1={MARGE.gauche} x2={LARGEUR - MARGE.droite} y1={y(g)} y2={y(g)} stroke="var(--filet)" strokeWidth="1" />
            <text x={MARGE.gauche - 8} y={y(g) + 4} textAnchor="end" fontSize="12">
              {formaterPourcent(g)}
            </text>
          </g>
        ))}
        {barres.map((b, i) => {
          const hauteurBarre = base - y(b.part);
          const gauche = centre(b.semaines) - largeurBarre / 2;
          const rayon = Math.min(4, hauteurBarre, largeurBarre / 2);
          const chemin =
            hauteurBarre <= 0
              ? ""
              : `M${gauche},${base} V${base - hauteurBarre + rayon} Q${gauche},${base - hauteurBarre} ${gauche + rayon},${base - hauteurBarre} H${gauche + largeurBarre - rayon} Q${gauche + largeurBarre},${base - hauteurBarre} ${gauche + largeurBarre},${base - hauteurBarre + rayon} V${base} Z`;
          const infobulle = `${b.semaines} semaines : ${formaterProbabilite(b.part)} des simulations. ${formaterProbabilite(b.partCumulee)} finissent en ${b.semaines} semaines ou moins.`;
          return (
            <g key={b.semaines}>
              {chemin ? <path d={chemin} fill="var(--methode-debit)" /> : null}
              <rect x={centre(b.semaines) - pas / 2} y={MARGE.haut} width={pas} height={HAUTEUR_TRACE} fill="transparent">
                <title>{infobulle}</title>
              </rect>
              {i % etiquetteToutesLes === 0 ? (
                <text x={centre(b.semaines)} y={base + 18} textAnchor="middle" fontSize="12">
                  {b.semaines}
                </text>
              ) : null}
            </g>
          );
        })}
        <line x1={MARGE.gauche} x2={LARGEUR - MARGE.droite} y1={base} y2={base} stroke="var(--filet-fort)" strokeWidth="1" />
        <text x={MARGE.gauche + largeurUtile / 2} y={hauteur - 8} textAnchor="middle" fontSize="12">
          Semaines nécessaires pour tout livrer
        </text>
        {reperes.map((r) => {
          const cx = centre(r.semaines);
          const yTexte = 14 + r.rangee * 18;
          const barre = barres.find((b) => b.semaines === r.semaines);
          const sommet = barre ? y(barre.part) : base;
          const ancre = r.cote === "gauche" ? "end" : r.cote === "droite" ? "start" : "middle";
          // Largeur estimée du texte (13 px) pour ne jamais sortir du cadre.
          const largeurTexte = r.texte.length * 6.8;
          const xTexte =
            r.cote === "gauche"
              ? Math.max(cx - 6, largeurTexte + 4)
              : r.cote === "droite"
                ? Math.min(cx + 6, LARGEUR - 4 - largeurTexte)
                : Math.min(Math.max(cx, largeurTexte / 2 + 4), LARGEUR - 4 - largeurTexte / 2);
          return (
            <g key={r.texte}>
              <line x1={cx} x2={cx} y1={yTexte + 4} y2={sommet - 2} stroke="var(--encre)" strokeWidth="1.5" strokeDasharray={r.pointille ? "4 3" : undefined} />
              <text x={xTexte} y={yTexte} textAnchor={ancre} fontSize="13" className="etiquette-forte">
                {r.texte}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
    </figure>
  );
}
