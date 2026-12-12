/**
 * Répartition des JP réels par taille : un point par demande terminée,
 * un trait plein pour la médiane, un trait pointillé pour le 85e centile.
 * Montre d'un coup d'œil la dispersion et les recouvrements entre tailles.
 * Le tableau voisin donne les mêmes chiffres (vue tabulaire).
 */
import type { StatistiquesTaille } from "@domain/index";
import { formaterNombre } from "../communs/format";
import { borneRonde, graduations } from "./echelle";

const LARGEUR = 680;
const MARGE = { gauche: 52, droite: 20, haut: 12, bas: 44 };
const HAUTEUR_LIGNE = 46;

export function BandeTailles({ tailles }: { readonly tailles: readonly StatistiquesTaille[] }) {
  const maximum = borneRonde(Math.max(...tailles.map((t) => t.maximum)));
  const hauteur = MARGE.haut + tailles.length * HAUTEUR_LIGNE + MARGE.bas;
  const largeurUtile = LARGEUR - MARGE.gauche - MARGE.droite;
  const x = (v: number) => MARGE.gauche + (v / maximum) * largeurUtile;
  const basAxe = MARGE.haut + tailles.length * HAUTEUR_LIGNE;
  const resume = tailles.map((t) => `${t.taille} : médiane ${formaterNombre(t.mediane)} JP, 85e centile ${formaterNombre(t.centile85)} JP`).join(" ; ");

  return (
    <figure style={{ margin: 0 }}>
      <ul className="legende-graphique" aria-hidden="true">
        <li>
          <svg width="12" height="12"><circle cx="6" cy="6" r="4.5" fill="var(--methode-tailles)" /></svg>
          une demande terminée
        </li>
        <li>
          <svg width="14" height="14"><line x1="7" y1="0" x2="7" y2="14" stroke="var(--encre)" strokeWidth="2.5" /></svg>
          médiane
        </li>
        <li>
          <svg width="14" height="14"><line x1="7" y1="0" x2="7" y2="14" stroke="var(--encre)" strokeWidth="1.5" strokeDasharray="3 2" /></svg>
          85e centile
        </li>
      </ul>
      <div className="defilement-graphique">
      <svg className="graphique" viewBox={`0 0 ${LARGEUR} ${hauteur}`} role="img" aria-label={`Répartition des JP réels par taille. ${resume}.`}>
        {graduations(maximum).map((g) => (
          <g key={g}>
            <line x1={x(g)} x2={x(g)} y1={MARGE.haut} y2={basAxe} stroke="var(--filet)" strokeWidth="1" />
            <text x={x(g)} y={basAxe + 18} textAnchor="middle" fontSize="12">
              {formaterNombre(g)}
            </text>
          </g>
        ))}
        <text x={MARGE.gauche + largeurUtile / 2} y={hauteur - 6} textAnchor="middle" fontSize="12">
          JP réellement consommés
        </text>
        {tailles.map((t, rang) => {
          const centre = MARGE.haut + rang * HAUTEUR_LIGNE + HAUTEUR_LIGNE / 2;
          const dejaVus = new Map<number, number>();
          return (
            <g key={t.taille}>
              <text x={MARGE.gauche - 12} y={centre + 5} textAnchor="end" fontSize="14" className="etiquette-forte">
                {t.taille}
              </text>
              {t.valeurs.map((v, i) => {
                const occurrence = dejaVus.get(v) ?? 0;
                dejaVus.set(v, occurrence + 1);
                const decalage = occurrence === 0 ? 0 : (occurrence % 2 === 1 ? -1 : 1) * Math.ceil(occurrence / 2) * 9;
                return (
                  <circle key={`${v}-${i}`} cx={x(v)} cy={centre + decalage} r="4.5" fill="var(--methode-tailles)" stroke="var(--surface)" strokeWidth="2">
                    <title>{`${t.taille} : ${formaterNombre(v)} JP`}</title>
                  </circle>
                );
              })}
              <line x1={x(t.mediane)} x2={x(t.mediane)} y1={centre - 16} y2={centre + 16} stroke="var(--encre)" strokeWidth="2.5" strokeLinecap="round">
                <title>{`${t.taille} : médiane ${formaterNombre(t.mediane)} JP`}</title>
              </line>
              <line x1={x(t.centile85)} x2={x(t.centile85)} y1={centre - 16} y2={centre + 16} stroke="var(--encre)" strokeWidth="1.5" strokeDasharray="3 2">
                <title>{`${t.taille} : 85e centile ${formaterNombre(t.centile85)} JP`}</title>
              </line>
            </g>
          );
        })}
      </svg>
      </div>
    </figure>
  );
}
