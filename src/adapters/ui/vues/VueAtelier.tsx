import { DEROULE_90_MINUTES, MATERIEL_ATELIER, SCENARIOS } from "@content/atelier";
import { FICHES_METHODES } from "@content/methodes";
import { Encart } from "../communs/Encarts";
import { estIdVue, type AllerA } from "./types";

export function VueAtelier({ allerA }: { readonly allerA: AllerA }) {
  return (
    <>
      <p className="chapeau">
        Un atelier de 90 minutes pour faire vivre les trois méthodes. Toutes les données sont fictives : vous pouvez projeter sans crainte.
      </p>
      <h2>Déroulé type</h2>
      <div className="tableau-conteneur">
        <table>
          <caption className="sr-only">Déroulé de l'atelier de 90 minutes</caption>
          <thead>
            <tr>
              <th scope="col">Minutes</th>
              <th scope="col">Séquence</th>
              <th scope="col">Comment l'animer</th>
            </tr>
          </thead>
          <tbody>
            {DEROULE_90_MINUTES.map((e) => {
              const vue = e.vue !== null && e.vue !== "atelier" && estIdVue(e.vue) ? e.vue : null;
              return (
              <tr key={e.titre}>
                <td className="nombre">
                  {e.debut} à {e.fin}
                </td>
                <th scope="row">{e.titre}</th>
                <td>
                  {e.deroule}
                  {vue ? (
                    <>
                      {" "}
                      <button type="button" className="bouton secondaire" style={{ minHeight: 36, padding: "2px 10px" }} onClick={() => allerA(vue)}>
                        Ouvrir l'onglet
                      </button>
                    </>
                  ) : null}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h3>Matériel</h3>
      <ul>
        {MATERIEL_ATELIER.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>

      <h2>Scénarios</h2>
      <p>Chaque sous-groupe choisit la méthode, fait le calcul et prépare la phrase exacte qu'il dirait au projet. Révélez la réponse après la restitution.</p>
      {SCENARIOS.map((s, i) => (
        <details key={s.id} className="scenario">
          <summary>
            Scénario {i + 1} : {s.titre}
          </summary>
          <p>{s.situation}</p>
          <p>
            <strong>Question au groupe :</strong> {s.question}
          </p>
          <details className="reponse">
            <summary>Voir une réponse défendable</summary>
            <p>
              <strong>{s.methode === "plusieurs" ? "Plusieurs méthodes possibles" : `Méthode ${FICHES_METHODES[s.methode].numero} : ${FICHES_METHODES[s.methode].nom}`}.</strong>{" "}
              {s.reponse}
            </p>
            <Encart genre="piege">
              <p>{s.piege}</p>
            </Encart>
          </details>
        </details>
      ))}
    </>
  );
}
